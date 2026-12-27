import type { ContainerHeader } from '@/types';
import { AES_GCM_IV_LENGTH, AES_GCM_TAG_LENGTH_BYTES } from '@/lib/crypto/encryption';
import {
  PBKDF2_MAX_ITERATIONS,
  PBKDF2_MIN_ITERATIONS,
  SALT_BYTE_LENGTH,
} from '@/lib/crypto/key-derivation';

/**
 * GhostPixel Binary Container Format v1 (Big-Endian)
 *
 * Offset | Size | Field
 * -------|------|---------------------------------------
 * 0      | 8    | Magic signature ASCII "GHOSTPIX"
 * 8      | 1    | Format version (uint8 = 1)
 * 9      | 1    | Encryption algorithm ID (1 = AES-256-GCM)
 * 10     | 1    | KDF ID (1 = PBKDF2-SHA256)
 * 11     | 1    | Flags / Reserved (0)
 * 12     | 4    | PBKDF2 iteration count (uint32 BE)
 * 16     | 16   | Random salt
 * 32     | 12   | Random IV
 * 44     | 4    | Ciphertext byte length (uint32 BE, includes 16B GCM tag)
 * 48     | 2    | Header CRC-16/CCITT checksum over bytes 0..47 (uint16 BE)
 * 50     | N    | Encrypted ciphertext bytes
 */

export const CONTAINER_MAGIC = 'GHOSTPIX';
export const CONTAINER_MAGIC_BYTES = new Uint8Array([
  0x47, 0x48, 0x4f, 0x53, 0x54, 0x50, 0x49, 0x58,
]);
export const CONTAINER_VERSION = 1;
export const ENCRYPTION_ALG_AES_256_GCM = 1;
export const KDF_ALG_PBKDF2_SHA256 = 1;
export const CONTAINER_HEADER_SIZE = 50;

export function computeCrc16Ccitt(bytes: Uint8Array, length: number = bytes.length): number {
  let crc = 0xffff;
  for (let i = 0; i < length; i++) {
    crc ^= bytes[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc;
}

export function serializeContainer(params: {
  salt: Uint8Array;
  iv: Uint8Array;
  iterations: number;
  ciphertext: Uint8Array;
}): Uint8Array {
  const { salt, iv, iterations, ciphertext } = params;

  if (salt.byteLength !== SALT_BYTE_LENGTH) {
    throw new Error(`Invalid salt length: expected ${SALT_BYTE_LENGTH} bytes.`);
  }
  if (iv.byteLength !== AES_GCM_IV_LENGTH) {
    throw new Error(`Invalid IV length: expected ${AES_GCM_IV_LENGTH} bytes.`);
  }
  if (ciphertext.byteLength < AES_GCM_TAG_LENGTH_BYTES) {
    throw new Error('Ciphertext length is smaller than AES-GCM authentication tag.');
  }

  const totalSize = CONTAINER_HEADER_SIZE + ciphertext.byteLength;
  const container = new Uint8Array(totalSize);
  const view = new DataView(container.buffer, container.byteOffset, container.byteLength);

  // 0..7: Magic
  container.set(CONTAINER_MAGIC_BYTES, 0);
  // 8: Version
  view.setUint8(8, CONTAINER_VERSION);
  // 9: Encryption algorithm ID
  view.setUint8(9, ENCRYPTION_ALG_AES_256_GCM);
  // 10: KDF ID
  view.setUint8(10, KDF_ALG_PBKDF2_SHA256);
  // 11: Flags
  view.setUint8(11, 0);
  // 12..15: Iterations (uint32 BE)
  view.setUint32(12, iterations, false);
  // 16..31: Salt
  container.set(salt, 16);
  // 32..43: IV
  container.set(iv, 32);
  // 44..47: Ciphertext length (uint32 BE)
  view.setUint32(44, ciphertext.byteLength, false);
  // 48..49: CRC-16 over bytes 0..47
  const crc = computeCrc16Ccitt(container, 48);
  view.setUint16(48, crc, false);
  // 50..end: Ciphertext
  container.set(ciphertext, CONTAINER_HEADER_SIZE);

  return container;
}

export type HeaderParseResult =
  | { ok: true; header: ContainerHeader }
  | { ok: false; kind: 'no_payload' | 'corrupted'; reason: string };

export function parseContainerHeader(
  headerBytes: Uint8Array,
  maxAvailableBytes: number
): HeaderParseResult {
  if (headerBytes.byteLength < CONTAINER_HEADER_SIZE) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Image does not contain enough pixels for a valid header.',
    };
  }

  // Verify magic signature first
  for (let i = 0; i < CONTAINER_MAGIC_BYTES.length; i++) {
    if (headerBytes[i] !== CONTAINER_MAGIC_BYTES[i]) {
      return {
        ok: false,
        kind: 'no_payload',
        reason: 'Magic signature not present.',
      };
    }
  }

  const view = new DataView(
    headerBytes.buffer,
    headerBytes.byteOffset,
    headerBytes.byteLength
  );

  const version = view.getUint8(8);
  const encryptionAlgorithmId = view.getUint8(9);
  const kdfId = view.getUint8(10);
  const flags = view.getUint8(11);
  const iterations = view.getUint32(12, false);
  const salt = headerBytes.slice(16, 32);
  const iv = headerBytes.slice(32, 44);
  const ciphertextLength = view.getUint32(44, false);
  const storedCrc = view.getUint16(48, false);
  const computedCrc = computeCrc16Ccitt(headerBytes, 48);

  if (storedCrc !== computedCrc) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Container header integrity check failed.',
    };
  }

  if (version !== CONTAINER_VERSION) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: `Unsupported container version (${version}).`,
    };
  }

  if (encryptionAlgorithmId !== ENCRYPTION_ALG_AES_256_GCM) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Unsupported encryption algorithm identifier.',
    };
  }

  if (kdfId !== KDF_ALG_PBKDF2_SHA256) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Unsupported key derivation identifier.',
    };
  }

  if (iterations < PBKDF2_MIN_ITERATIONS || iterations > PBKDF2_MAX_ITERATIONS) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Iteration count outside safe bounds.',
    };
  }

  if (ciphertextLength < AES_GCM_TAG_LENGTH_BYTES) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Declared payload length is invalid.',
    };
  }

  if (CONTAINER_HEADER_SIZE + ciphertextLength > maxAvailableBytes) {
    return {
      ok: false,
      kind: 'corrupted',
      reason: 'Declared payload length exceeds available image pixel capacity.',
    };
  }

  return {
    ok: true,
    header: {
      magic: CONTAINER_MAGIC,
      version,
      encryptionAlgorithmId,
      kdfId,
      flags,
      iterations,
      salt,
      iv,
      ciphertextLength,
      headerCrc: storedCrc,
    },
  };
}
