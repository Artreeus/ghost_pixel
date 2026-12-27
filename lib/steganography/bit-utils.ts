/**
 * Pure bit-level conversion utilities for LSB steganography.
 * Uses MSB-first bit ordering per byte (bit 7 down to bit 0).
 */

export function bytesToBits(bytes: Uint8Array): Uint8Array {
  const bits = new Uint8Array(bytes.length * 8);
  let bitIdx = 0;
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];
    bits[bitIdx++] = (byte >> 7) & 1;
    bits[bitIdx++] = (byte >> 6) & 1;
    bits[bitIdx++] = (byte >> 5) & 1;
    bits[bitIdx++] = (byte >> 4) & 1;
    bits[bitIdx++] = (byte >> 3) & 1;
    bits[bitIdx++] = (byte >> 2) & 1;
    bits[bitIdx++] = (byte >> 1) & 1;
    bits[bitIdx++] = byte & 1;
  }
  return bits;
}

export function bitsToBytes(bits: Uint8Array): Uint8Array {
  const byteCount = Math.floor(bits.length / 8);
  const bytes = new Uint8Array(byteCount);
  let bitIdx = 0;
  for (let i = 0; i < byteCount; i++) {
    bytes[i] =
      ((bits[bitIdx++] & 1) << 7) |
      ((bits[bitIdx++] & 1) << 6) |
      ((bits[bitIdx++] & 1) << 5) |
      ((bits[bitIdx++] & 1) << 4) |
      ((bits[bitIdx++] & 1) << 3) |
      ((bits[bitIdx++] & 1) << 2) |
      ((bits[bitIdx++] & 1) << 1) |
      (bits[bitIdx++] & 1);
  }
  return bytes;
}

/**
 * Extracts `byteCount` bytes starting at `byteOffset` directly from RGBA pixels' RGB LSBs.
 * Strictly ignores the Alpha channel (every 4th byte).
 */
export function extractBytesFromRgbaLsb(
  rgba: Uint8ClampedArray,
  byteOffset: number,
  byteCount: number
): Uint8Array {
  const totalPixels = Math.floor(rgba.length / 4);
  const totalAvailableChannels = totalPixels * 3;
  const startBit = byteOffset * 8;
  const requiredBits = byteCount * 8;

  if (byteOffset < 0 || byteCount < 0) {
    throw new RangeError('Byte offset and byte count must be non-negative.');
  }
  if (startBit + requiredBits > totalAvailableChannels) {
    throw new RangeError('Requested byte range exceeds RGBA channel capacity.');
  }

  const output = new Uint8Array(byteCount);
  let bitCursor = startBit;

  for (let b = 0; b < byteCount; b++) {
    let value = 0;
    for (let bit = 0; bit < 8; bit++) {
      const pixelIndex = Math.floor(bitCursor / 3);
      const channelOffset = bitCursor % 3; // 0 = R, 1 = G, 2 = B (never 3 = A)
      const lsb = rgba[pixelIndex * 4 + channelOffset] & 1;
      value = (value << 1) | lsb;
      bitCursor++;
    }
    output[b] = value;
  }

  return output;
}

/**
 * Embeds `data` bytes into the least significant bits of RGB channels in `targetRgba`.
 * Alpha channel values are untouched. Never writes outside the buffer.
 */
export function embedBytesIntoRgbaLsb(
  targetRgba: Uint8ClampedArray,
  data: Uint8Array,
  onProgress?: (fraction: number) => void
): void {
  const totalPixels = Math.floor(targetRgba.length / 4);
  const totalAvailableChannels = totalPixels * 3;
  const requiredBits = data.length * 8;

  if (requiredBits > totalAvailableChannels) {
    throw new RangeError(
      `Payload requires ${requiredBits} bits, but image only provides ${totalAvailableChannels} RGB channels.`
    );
  }

  let bitCursor = 0;
  const reportInterval = Math.max(1, Math.floor(data.length / 25));

  for (let i = 0; i < data.length; i++) {
    const byte = data[i];
    for (let shift = 7; shift >= 0; shift--) {
      const bit = (byte >> shift) & 1;
      const pixelIndex = Math.floor(bitCursor / 3);
      const channelOffset = bitCursor % 3; // 0 = R, 1 = G, 2 = B
      const rgbaIdx = pixelIndex * 4 + channelOffset;
      targetRgba[rgbaIdx] = (targetRgba[rgbaIdx] & 0xfe) | bit;
      bitCursor++;
    }
    if (onProgress && (i % reportInterval === 0 || i === data.length - 1)) {
      onProgress((i + 1) / data.length);
    }
  }
}
