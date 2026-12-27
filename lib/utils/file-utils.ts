import type { ContentBlock, DecodedPayload } from '@/types';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, exp);
  return `${val >= 100 || exp === 0 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)} ${units[exp]}`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function buildEncodedPngFilename(originalFilename: string): string {
  const base = originalFilename.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_');
  const cleanBase = base.length > 0 ? base : 'ghostpixel_carrier';
  return `${cleanBase}-ghostpixel.png`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function triggerTextDownload(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, filename);
}

export function triggerBinaryDownload(
  bytes: Uint8Array,
  filename: string,
  mimeType: string = 'application/octet-stream'
): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: mimeType });
  triggerBlobDownload(blob, filename);
}

export function readFileAsUint8Array(file: File): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result));
      } else {
        reject(new Error('Failed to read file bytes.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsArrayBuffer(file);
  });
}

export function isPngSignature(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 8) return false;
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return sig.every((b, idx) => bytes[idx] === b);
}

export function formatBlockAsPlainText(block: ContentBlock): string {
  const lines: string[] = [];
  lines.push(`[${block.type.toUpperCase()}] ${block.title || 'Untitled'}`);
  if (block.description) lines.push(`Description: ${block.description}`);

  switch (block.type) {
    case 'text':
    case 'note':
      if (block.text) lines.push(block.text);
      break;
    case 'url':
      if (block.url) lines.push(block.url);
      break;
    case 'email':
      if (block.email) lines.push(block.email);
      break;
    case 'phone':
      if (block.phone) lines.push(block.phone);
      break;
    case 'contact':
      if (block.contact) {
        if (block.contact.name) lines.push(`Name: ${block.contact.name}`);
        if (block.contact.organization) lines.push(`Organization: ${block.contact.organization}`);
        if (block.contact.email) lines.push(`Email: ${block.contact.email}`);
        if (block.contact.phone) lines.push(`Phone: ${block.contact.phone}`);
        if (block.contact.address) lines.push(`Address: ${block.contact.address}`);
        if (block.contact.notes) lines.push(`Notes: ${block.contact.notes}`);
      }
      break;
    case 'file':
      if (block.attachment) {
        lines.push(
          `Attachment: ${block.attachment.filename} (${block.attachment.mimeType}, ${formatBytes(block.attachment.size)})`
        );
      }
      break;
  }
  return lines.join('\n');
}

export function formatDecodedPayloadSummary(payload: DecodedPayload): string {
  const header = `GhostPixel Recovered Payload\nEncoded: ${payload.createdAt}\nBlocks: ${payload.blocks.length}\n${'='.repeat(48)}\n`;
  return header + payload.blocks.map(formatBlockAsPlainText).join('\n\n---\n\n');
}
