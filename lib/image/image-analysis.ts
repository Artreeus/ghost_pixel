import type { ImageMetadata } from '@/types';
import { calculateImageCapacity } from '@/lib/steganography/capacity';

export function detectImageFormatLabel(mimeType: string, filename: string): string {
  const normalizedMime = mimeType.toLowerCase();
  if (normalizedMime === 'image/png') return 'PNG';
  if (normalizedMime === 'image/jpeg' || normalizedMime === 'image/jpg') return 'JPEG';
  if (normalizedMime === 'image/webp') return 'WebP';

  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'PNG';
  if (ext === 'jpg' || ext === 'jpeg') return 'JPEG';
  if (ext === 'webp') return 'WebP';
  return 'Image';
}

export function buildImageMetadata(params: {
  filename: string;
  mimeType: string;
  fileSize: number;
  width: number;
  height: number;
}): ImageMetadata {
  const capacity = calculateImageCapacity(params.width, params.height);
  return {
    filename: params.filename,
    format: detectImageFormatLabel(params.mimeType, params.filename),
    mimeType: params.mimeType,
    fileSize: params.fileSize,
    width: params.width,
    height: params.height,
    pixelCount: capacity.pixelCount,
    availableRgbChannels: capacity.availableRgbChannels,
    availableBits: capacity.availableBits,
    totalRawBytes: capacity.totalRawBytes,
    usablePayloadBytes: capacity.usablePayloadBytes,
  };
}
