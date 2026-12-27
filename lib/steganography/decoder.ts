import type { ContainerHeader, ScanResult } from '@/types';
import { decryptPayload, DecryptionError } from '@/lib/crypto/encryption';
import { extractBytesFromRgbaLsb } from './bit-utils';
import { calculateImageCapacity } from './capacity';
import { CONTAINER_HEADER_SIZE, parseContainerHeader } from './container-format';

/**
 * Scans an RGBA pixel buffer for a valid GhostPixel binary container header
 * and extracts the declared encrypted ciphertext without attempting decryption.
 */
export function scanRgbaForPayload(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): ScanResult {
  if (width <= 0 || height <= 0 || rgba.length !== width * height * 4) {
    return {
      status: 'corrupted',
      reason: 'Invalid image dimensions or pixel buffer.',
    };
  }

  const { totalRawBytes } = calculateImageCapacity(width, height);
  if (totalRawBytes < CONTAINER_HEADER_SIZE) {
    return {
      status: 'no_payload',
      reason: 'Image is too small to hold a hidden container.',
    };
  }

  let headerBytes: Uint8Array;
  try {
    headerBytes = extractBytesFromRgbaLsb(rgba, 0, CONTAINER_HEADER_SIZE);
  } catch {
    return {
      status: 'corrupted',
      reason: 'Failed to read pixel channels.',
    };
  }

  const parsed = parseContainerHeader(headerBytes, totalRawBytes);
  if (!parsed.ok) {
    return {
      status: parsed.kind,
      reason: parsed.reason,
    };
  }

  let ciphertext: Uint8Array;
  try {
    ciphertext = extractBytesFromRgbaLsb(
      rgba,
      CONTAINER_HEADER_SIZE,
      parsed.header.ciphertextLength
    );
  } catch {
    return {
      status: 'corrupted',
      reason: 'Payload ciphertext could not be extracted safely.',
    };
  }

  return {
    status: 'detected',
    header: parsed.header,
    ciphertext,
  };
}

/**
 * Decrypts previously extracted ciphertext using header KDF parameters and user password.
 */
export async function decryptExtractedContainer(
  header: ContainerHeader,
  ciphertext: Uint8Array,
  password: string
): Promise<Uint8Array> {
  if (!password) {
    throw new DecryptionError('Password is required.');
  }
  return decryptPayload(
    ciphertext,
    password,
    header.salt,
    header.iv,
    header.iterations
  );
}
