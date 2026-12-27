import {
  ALLOWED_ATTACHMENT_EXTENSIONS,
  ALLOWED_CARRIER_MIME_TYPES,
  MAX_ATTACHMENT_FILE_SIZE_BYTES,
  MAX_CARRIER_FILE_SIZE_BYTES,
} from '@/lib/payload/validator';
import { formatBytes } from './file-utils';

export function validateCarrierImageFile(file: File): string | null {
  const ext = `.${(file.name.split('.').pop() || '').toLowerCase()}`;
  const validExt = ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.webp';
  const validMime = ALLOWED_CARRIER_MIME_TYPES.has(file.type.toLowerCase());

  if (!validMime && !validExt) {
    return 'Unsupported image format. Please upload a PNG, JPEG, or WebP photograph.';
  }

  if (file.size === 0) {
    return 'The selected image file is empty.';
  }

  if (file.size > MAX_CARRIER_FILE_SIZE_BYTES) {
    return `Image exceeds the ${formatBytes(MAX_CARRIER_FILE_SIZE_BYTES)} local processing limit.`;
  }

  return null;
}

export function validateAttachmentFile(file: File): string | null {
  const ext = `.${(file.name.split('.').pop() || '').toLowerCase()}`;
  if (!ALLOWED_ATTACHMENT_EXTENSIONS.has(ext)) {
    return 'Unsupported attachment type. Allowed: PDF, TXT, DOCX, ZIP, PNG, JPG.';
  }

  if (file.size === 0) {
    return 'Cannot attach an empty file.';
  }

  if (file.size > MAX_ATTACHMENT_FILE_SIZE_BYTES) {
    return `Attachment exceeds the ${formatBytes(MAX_ATTACHMENT_FILE_SIZE_BYTES)} limit.`;
  }

  return null;
}

export function createBlockId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
