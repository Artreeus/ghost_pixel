import type { CapacityReport } from '@/types';
import { AES_GCM_TAG_LENGTH_BYTES } from '@/lib/crypto/encryption';
import { CONTAINER_HEADER_SIZE } from './container-format';

export function calculateImageCapacity(width: number, height: number): {
  pixelCount: number;
  availableRgbChannels: number;
  availableBits: number;
  totalRawBytes: number;
  usablePayloadBytes: number;
} {
  const safeW = Math.max(0, Math.floor(width));
  const safeH = Math.max(0, Math.floor(height));
  const pixelCount = safeW * safeH;
  const availableRgbChannels = pixelCount * 3;
  const availableBits = availableRgbChannels;
  const totalRawBytes = Math.floor(availableBits / 8);
  const overhead = CONTAINER_HEADER_SIZE + AES_GCM_TAG_LENGTH_BYTES;
  const usablePayloadBytes = Math.max(0, totalRawBytes - overhead);

  return {
    pixelCount,
    availableRgbChannels,
    availableBits,
    totalRawBytes,
    usablePayloadBytes,
  };
}

export function evaluateCapacity(
  width: number,
  height: number,
  currentPayloadBytes: number
): CapacityReport {
  const { totalRawBytes, usablePayloadBytes } = calculateImageCapacity(width, height);
  const safePayload = Math.max(0, currentPayloadBytes);
  const remainingBytes = usablePayloadBytes - safePayload;
  const utilizationPercent =
    usablePayloadBytes > 0
      ? Math.min(999, (safePayload / usablePayloadBytes) * 100)
      : safePayload > 0
      ? 100
      : 0;

  return {
    totalRawBytes,
    headerOverheadBytes: CONTAINER_HEADER_SIZE,
    authTagOverheadBytes: AES_GCM_TAG_LENGTH_BYTES,
    maxPlaintextBytes: usablePayloadBytes,
    currentPayloadBytes: safePayload,
    remainingBytes,
    utilizationPercent,
    fits: usablePayloadBytes > 0 && safePayload <= usablePayloadBytes,
  };
}
