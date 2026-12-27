import { encryptPayload } from '@/lib/crypto/encryption';
import { PBKDF2_MIN_ITERATIONS } from '@/lib/crypto/key-derivation';
import { embedBytesIntoRgbaLsb } from './bit-utils';
import { evaluateCapacity } from './capacity';
import { serializeContainer } from './container-format';

export interface StegoEncodeInput {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  payloadBytes: Uint8Array;
  password: string;
  iterations?: number;
  onProgress?: (stage: 'checking_capacity' | 'encrypting' | 'embedding', percent: number) => void;
}

export interface StegoEncodeOutput {
  encodedRgba: Uint8ClampedArray;
  width: number;
  height: number;
  containerBytes: number;
  ciphertextBytes: number;
  salt: Uint8Array;
  iv: Uint8Array;
}

export class CapacityExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CapacityExceededError';
  }
}

/**
 * Full steganography encoding pipeline operating on raw RGBA pixels:
 * 1. Validate dimensions & capacity
 * 2. Encrypt serialized payload with AES-256-GCM + fresh salt & IV
 * 3. Assemble versioned GHOSTPIX binary container
 * 4. Clone pixel buffer & embed container into RGB LSBs (preserving Alpha)
 */
export async function encodePayloadIntoRgba(
  input: StegoEncodeInput
): Promise<StegoEncodeOutput> {
  const {
    rgba,
    width,
    height,
    payloadBytes,
    password,
    iterations = PBKDF2_MIN_ITERATIONS,
    onProgress,
  } = input;

  if (rgba.length !== width * height * 4) {
    throw new Error('RGBA buffer length does not match width × height × 4.');
  }

  onProgress?.('checking_capacity', 15);
  const report = evaluateCapacity(width, height, payloadBytes.byteLength);
  if (!report.fits) {
    throw new CapacityExceededError(
      `Payload (${payloadBytes.byteLength} bytes) exceeds image hiding capacity (${report.maxPlaintextBytes} bytes).`
    );
  }

  onProgress?.('encrypting', 40);
  const encrypted = await encryptPayload(payloadBytes, password, iterations);

  const container = serializeContainer({
    salt: encrypted.salt,
    iv: encrypted.iv,
    iterations: encrypted.iterations,
    ciphertext: encrypted.ciphertext,
  });

  if (container.byteLength > report.totalRawBytes) {
    throw new CapacityExceededError(
      `Assembled container (${container.byteLength} bytes) exceeds image capacity (${report.totalRawBytes} bytes).`
    );
  }

  // Clone input pixel buffer so original carrier pixels remain unmodified
  const encodedRgba = new Uint8ClampedArray(rgba);

  onProgress?.('embedding', 65);
  embedBytesIntoRgbaLsb(encodedRgba, container, (fraction) => {
    onProgress?.('embedding', Math.round(65 + fraction * 25));
  });

  return {
    encodedRgba,
    width,
    height,
    containerBytes: container.byteLength,
    ciphertextBytes: encrypted.ciphertext.byteLength,
    salt: encrypted.salt,
    iv: encrypted.iv,
  };
}
