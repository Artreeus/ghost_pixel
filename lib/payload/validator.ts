import { z } from 'zod';
import type { ContentBlock, ContentBlockType } from '@/types';

export const ALLOWED_URL_SCHEMES = new Set(['http:', 'https:']);

export const ALLOWED_CARRIER_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export const ALLOWED_ATTACHMENT_EXTENSIONS = new Set([
  '.pdf',
  '.txt',
  '.docx',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
]);

export const ALLOWED_ATTACHMENT_MIME_TYPES = new Set([
  'application/pdf',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
  'application/octet-stream',
]);

export const MAX_CARRIER_FILE_SIZE_BYTES = 35 * 1024 * 1024; // 35 MB
export const MAX_ATTACHMENT_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_URL_SCHEMES.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

export function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (isSafeHttpUrl(trimmed)) return trimmed;
  // Only auto-prepend https:// if user entered a bare hostname without any scheme
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && trimmed.includes('.')) {
    const candidate = `https://${trimmed}`;
    if (isSafeHttpUrl(candidate)) return candidate;
  }
  return null;
}

export const contactDataSchema = z.object({
  name: z.string().max(200).default(''),
  email: z.string().max(254).default(''),
  phone: z.string().max(64).default(''),
  organization: z.string().max(200).default(''),
  address: z.string().max(400).default(''),
  notes: z.string().max(1000).default(''),
});

export const serializedAttachmentMetaSchema = z.object({
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(1).max(160),
  size: z.number().int().nonnegative(),
  binaryIndex: z.number().int().nonnegative(),
});

export const serializedBlockSchema = z.object({
  id: z.string().min(1).max(128),
  type: z.enum(['text', 'note', 'url', 'email', 'phone', 'contact', 'file']),
  title: z.string().max(200),
  description: z.string().max(500).default(''),
  text: z.string().max(2_000_000).optional(),
  url: z.string().max(4096).optional(),
  email: z.string().max(254).optional(),
  phone: z.string().max(64).optional(),
  contact: contactDataSchema.optional(),
  attachment: serializedAttachmentMetaSchema.optional(),
});

export const serializedPayloadMetaSchema = z.object({
  version: z.literal(1),
  createdAt: z.string().min(1).max(64),
  blocks: z.array(serializedBlockSchema).min(1).max(200),
});

export type SerializedPayloadMeta = z.infer<typeof serializedPayloadMetaSchema>;

export function validateContentBlockForEncoding(block: ContentBlock): string | null {
  const label = block.title.trim() || blockTypeLabel(block.type);

  switch (block.type) {
    case 'text':
    case 'note':
      if (!block.text || block.text.trim().length === 0) {
        return `"${label}" cannot be empty.`;
      }
      return null;
    case 'url':
      if (!block.url || block.url.trim().length === 0) {
        return `"${label}" requires a URL.`;
      }
      if (!normalizeSafeUrl(block.url)) {
        return `"${label}" must use a valid http:// or https:// URL.`;
      }
      return null;
    case 'email':
      if (!block.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(block.email.trim())) {
        return `"${label}" requires a valid email address.`;
      }
      return null;
    case 'phone':
      if (!block.phone || block.phone.trim().length < 3) {
        return `"${label}" requires a phone number.`;
      }
      return null;
    case 'contact': {
      const c = block.contact;
      if (
        !c ||
        (!c.name.trim() &&
          !c.email.trim() &&
          !c.phone.trim() &&
          !c.organization.trim() &&
          !c.address.trim())
      ) {
        return `"${label}" requires at least one contact field.`;
      }
      return null;
    }
    case 'file':
      if (!block.attachment || block.attachment.data.byteLength === 0) {
        return `"${label}" requires an attached file.`;
      }
      return null;
    default:
      return 'Unsupported content block type.';
  }
}

export function blockTypeLabel(type: ContentBlockType): string {
  switch (type) {
    case 'text':
      return 'Text message';
    case 'note':
      return 'Private note';
    case 'url':
      return 'Website URL';
    case 'email':
      return 'Email address';
    case 'phone':
      return 'Phone number';
    case 'contact':
      return 'Contact card';
    case 'file':
      return 'File attachment';
  }
}
