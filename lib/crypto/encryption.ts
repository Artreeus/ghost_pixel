import {
  deriveAesKey,
  generateRandomBytes,
  generateSalt,
  PBKDF2_MIN_ITERATIONS,
} from './key-derivation';

export const AES_GCM_IV_LENGTH = 12;
export const AES_GCM_TAG_LENGTH_BYTES = 16;
export const AES_GCM_TAG_LENGTH_BITS = 128;

export interface EncryptedPayloadBundle {
  salt: Uint8Array;
  iv: Uint8Array;
  iterations: number;
  ciphertext: Uint8Array;
}

export class DecryptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DecryptionError';
  }
}

/**
 * Encrypts plaintext bytes using AES-256-GCM with a freshly generated
 * 16-byte random salt and 12-byte random IV on every invocation.
 */
export async function encryptPayload(
  plaintext: Uint8Array,
  password: string,
  iterations: number = PBKDF2_MIN_ITERATIONS
): Promise<EncryptedPayloadBundle> {
  const salt = generateSalt();
  const iv = generateRandomBytes(AES_GCM_IV_LENGTH);
  const key = await deriveAesKey(password, salt, iterations);

  const ivCopy = new Uint8Array(iv.byteLength);
  ivCopy.set(iv);

  const plaintextCopy = new Uint8Array(plaintext.byteLength);
  plaintextCopy.set(plaintext);

  const encryptedBuffer = await globalThis.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: ivCopy,
      tagLength: AES_GCM_TAG_LENGTH_BITS,
    },
    key,
    plaintextCopy
  );

  return {
    salt,
    iv,
    iterations,
    ciphertext: new Uint8Array(encryptedBuffer),
  };
}

/**
 * Decrypts AES-256-GCM ciphertext and verifies the 128-bit authentication tag.
 * Throws DecryptionError on authentication mismatch (wrong password or tampered ciphertext).
 */
export async function decryptPayload(
  ciphertext: Uint8Array,
  password: string,
  salt: Uint8Array,
  iv: Uint8Array,
  iterations: number
): Promise<Uint8Array> {
  if (iv.byteLength !== AES_GCM_IV_LENGTH) {
    throw new DecryptionError('Invalid IV length.');
  }
  if (ciphertext.byteLength < AES_GCM_TAG_LENGTH_BYTES) {
    throw new DecryptionError('Ciphertext is truncated.');
  }

  const key = await deriveAesKey(password, salt, iterations);

  const ivCopy = new Uint8Array(iv.byteLength);
  ivCopy.set(iv);

  const cipherCopy = new Uint8Array(ciphertext.byteLength);
  cipherCopy.set(ciphertext);

  try {
    const decryptedBuffer = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: ivCopy,
        tagLength: AES_GCM_TAG_LENGTH_BITS,
      },
      key,
      cipherCopy
    );
    return new Uint8Array(decryptedBuffer);
  } catch {
    // Deliberately opaque error so callers do not expose cryptographic internals
    throw new DecryptionError('Authentication failed.');
  }
}
