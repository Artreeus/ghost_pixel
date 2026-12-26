import type { PasswordStrength } from '@/types';

export const PBKDF2_MIN_ITERATIONS = 310_000;
export const PBKDF2_MAX_ITERATIONS = 5_000_000;
export const SALT_BYTE_LENGTH = 16;
export const AES_KEY_BIT_LENGTH = 256;

function getSubtleCrypto(): SubtleCrypto {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error('Web Crypto API is unavailable in this environment.');
  }
  return globalThis.crypto.subtle;
}

export function generateRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

export function generateSalt(): Uint8Array {
  return generateRandomBytes(SALT_BYTE_LENGTH);
}

/**
 * Derive a non-extractable AES-256-GCM key from a user password and salt via PBKDF2-SHA256.
 */
export async function deriveAesKey(
  password: string,
  salt: Uint8Array,
  iterations: number = PBKDF2_MIN_ITERATIONS
): Promise<CryptoKey> {
  if (!password || password.length === 0) {
    throw new Error('Password must not be empty.');
  }
  if (salt.byteLength !== SALT_BYTE_LENGTH) {
    throw new Error(`Salt must be exactly ${SALT_BYTE_LENGTH} bytes.`);
  }
  if (
    !Number.isInteger(iterations) ||
    iterations < PBKDF2_MIN_ITERATIONS ||
    iterations > PBKDF2_MAX_ITERATIONS
  ) {
    throw new Error(
      `PBKDF2 iterations must be between ${PBKDF2_MIN_ITERATIONS} and ${PBKDF2_MAX_ITERATIONS}.`
    );
  }

  const subtle = getSubtleCrypto();
  const encoder = new TextEncoder();
  const passwordBytes = encoder.encode(password);

  const keyMaterial = await subtle.importKey(
    'raw',
    passwordBytes,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  // Copy salt into an ArrayBuffer-backed Uint8Array to satisfy strict BufferSource typing
  const saltBuffer = new Uint8Array(salt.byteLength);
  saltBuffer.set(salt);

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: AES_KEY_BIT_LENGTH,
    },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Cryptographically secure password generator using unbiased rejection sampling.
 */
export function generateSecurePassword(length: number = 20): string {
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  const symbols = '!@#$%^&*()-_=+[]{}';
  const all = lower + upper + digits + symbols;

  const targetLength = Math.max(12, Math.min(64, length));

  const randomIndex = (max: number): number => {
    const limit = Math.floor(256 / max) * max;
    const buf = new Uint8Array(1);
    while (true) {
      globalThis.crypto.getRandomValues(buf);
      if (buf[0] < limit) {
        return buf[0] % max;
      }
    }
  };

  // Guarantee at least one character from each character class
  const chars: string[] = [
    lower[randomIndex(lower.length)],
    upper[randomIndex(upper.length)],
    digits[randomIndex(digits.length)],
    symbols[randomIndex(symbols.length)],
  ];

  while (chars.length < targetLength) {
    chars.push(all[randomIndex(all.length)]);
  }

  // Fisher-Yates shuffle with CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: 'Very weak',
      entropyBits: 0,
      feedback: 'Enter a passphrase to protect your hidden payload.',
    };
  }

  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;

  const entropyBits = Math.round(
    password.length * Math.log2(Math.max(charsetSize, 1))
  );

  // Penalize repetitive characters
  const uniqueRatio = new Set(password).size / password.length;
  const adjustedEntropy = Math.round(entropyBits * Math.min(1, uniqueRatio + 0.35));

  if (password.length < 8 || adjustedEntropy < 32) {
    return {
      score: 0,
      label: 'Very weak',
      entropyBits: adjustedEntropy,
      feedback: 'Use at least 12 characters with mixed cases, numbers, and symbols.',
    };
  }
  if (adjustedEntropy < 48) {
    return {
      score: 1,
      label: 'Weak',
      entropyBits: adjustedEntropy,
      feedback: 'Add length or additional character classes to resist brute-force attempts.',
    };
  }
  if (adjustedEntropy < 68) {
    return {
      score: 2,
      label: 'Fair',
      entropyBits: adjustedEntropy,
      feedback: 'Acceptable baseline; 16+ characters or a random passphrase is stronger.',
    };
  }
  if (adjustedEntropy < 90) {
    return {
      score: 3,
      label: 'Strong',
      entropyBits: adjustedEntropy,
      feedback: 'Strong resistance paired with 310,000 PBKDF2-SHA256 iterations.',
    };
  }
  return {
    score: 4,
    label: 'Very strong',
    entropyBits: adjustedEntropy,
    feedback: 'High-entropy passphrase suitable for sensitive payloads.',
  };
}
