import type { ContentBlock, DecodedPayload } from '@/types';
import { normalizeSafeUrl, serializedPayloadMetaSchema } from './validator';

/**
 * GhostPixel Inner Binary Payload Format (before AES-256-GCM encryption)
 *
 * Offset       | Size     | Field
 * -------------|----------|-------------------------------------------------
 * 0..3         | 4        | Magic ASCII "GPPL" (0x47, 0x50, 0x50, 0x4C)
 * 4            | 1        | Payload schema version (uint8 = 1)
 * 5..8         | 4        | UTF-8 JSON metadata byte length (uint32 BE)
 * 9..9+M-1     | M        | UTF-8 JSON metadata (blocks, titles, text, attachment descriptors)
 * 9+M..end     | variable | Concatenated binary blobs: [uint32 BE length][raw bytes] per attachment
 */

const PAYLOAD_MAGIC = new Uint8Array([0x47, 0x50, 0x50, 0x4c]); // "GPPL"
const PAYLOAD_VERSION = 1;
const PAYLOAD_PREFIX_SIZE = 9;

export class PayloadFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PayloadFormatError';
  }
}

export function serializeContentBlocks(blocks: ContentBlock[]): Uint8Array {
  if (!blocks || blocks.length === 0) {
    throw new PayloadFormatError('At least one content block is required.');
  }

  const binaries: Uint8Array[] = [];
  const metaBlocks = blocks.map((block) => {
    if (block.type === 'file' && block.attachment) {
      const binaryIndex = binaries.length;
      binaries.push(block.attachment.data);
      return {
        id: block.id,
        type: block.type,
        title: block.title,
        description: block.description,
        attachment: {
          filename: block.attachment.filename,
          mimeType: block.attachment.mimeType || 'application/octet-stream',
          size: block.attachment.data.byteLength,
          binaryIndex,
        },
      };
    }

    if (block.type === 'url') {
      const safe = block.url ? normalizeSafeUrl(block.url) ?? block.url.trim() : '';
      return {
        id: block.id,
        type: block.type,
        title: block.title,
        description: block.description,
        url: safe,
      };
    }

    return {
      id: block.id,
      type: block.type,
      title: block.title,
      description: block.description,
      ...(block.text !== undefined ? { text: block.text } : {}),
      ...(block.email !== undefined ? { email: block.email } : {}),
      ...(block.phone !== undefined ? { phone: block.phone } : {}),
      ...(block.contact !== undefined ? { contact: block.contact } : {}),
    };
  });

  const metaObject = {
    version: PAYLOAD_VERSION as 1,
    createdAt: new Date().toISOString(),
    blocks: metaBlocks,
  };

  const encoder = new TextEncoder();
  const metaBytes = encoder.encode(JSON.stringify(metaObject));

  let binarySectionLength = 0;
  for (const bin of binaries) {
    binarySectionLength += 4 + bin.byteLength;
  }

  const totalLength = PAYLOAD_PREFIX_SIZE + metaBytes.byteLength + binarySectionLength;
  const output = new Uint8Array(totalLength);
  const view = new DataView(output.buffer, output.byteOffset, output.byteLength);

  output.set(PAYLOAD_MAGIC, 0);
  view.setUint8(4, PAYLOAD_VERSION);
  view.setUint32(5, metaBytes.byteLength, false);
  output.set(metaBytes, PAYLOAD_PREFIX_SIZE);

  let cursor = PAYLOAD_PREFIX_SIZE + metaBytes.byteLength;
  for (const bin of binaries) {
    view.setUint32(cursor, bin.byteLength, false);
    cursor += 4;
    output.set(bin, cursor);
    cursor += bin.byteLength;
  }

  return output;
}

/**
 * Fast estimator for live capacity meter while editing content blocks.
 */
export function estimateSerializedPayloadSize(blocks: ContentBlock[]): number {
  if (blocks.length === 0) return 0;
  try {
    return serializeContentBlocks(blocks).byteLength;
  } catch {
    return 0;
  }
}

export function deserializeContentBlocks(payloadBytes: Uint8Array): DecodedPayload {
  if (payloadBytes.byteLength < PAYLOAD_PREFIX_SIZE) {
    throw new PayloadFormatError('Payload buffer is too short.');
  }

  for (let i = 0; i < PAYLOAD_MAGIC.length; i++) {
    if (payloadBytes[i] !== PAYLOAD_MAGIC[i]) {
      throw new PayloadFormatError('Invalid inner payload signature.');
    }
  }

  const view = new DataView(
    payloadBytes.buffer,
    payloadBytes.byteOffset,
    payloadBytes.byteLength
  );

  const version = view.getUint8(4);
  if (version !== PAYLOAD_VERSION) {
    throw new PayloadFormatError(`Unsupported payload version (${version}).`);
  }

  const metaLength = view.getUint32(5, false);
  if (
    metaLength === 0 ||
    PAYLOAD_PREFIX_SIZE + metaLength > payloadBytes.byteLength
  ) {
    throw new PayloadFormatError('Metadata length exceeds payload bounds.');
  }

  const metaSlice = payloadBytes.subarray(
    PAYLOAD_PREFIX_SIZE,
    PAYLOAD_PREFIX_SIZE + metaLength
  );

  let parsedJson: unknown;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    parsedJson = JSON.parse(decoder.decode(metaSlice));
  } catch {
    throw new PayloadFormatError('Malformed UTF-8 metadata JSON.');
  }

  const validated = serializedPayloadMetaSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new PayloadFormatError('Decoded metadata failed schema validation.');
  }

  // Extract binary attachments sequentially
  const binaries: Uint8Array[] = [];
  let cursor = PAYLOAD_PREFIX_SIZE + metaLength;
  while (cursor < payloadBytes.byteLength) {
    if (cursor + 4 > payloadBytes.byteLength) {
      throw new PayloadFormatError('Truncated attachment length header.');
    }
    const blobLen = view.getUint32(cursor, false);
    cursor += 4;
    if (cursor + blobLen > payloadBytes.byteLength) {
      throw new PayloadFormatError('Truncated attachment binary data.');
    }
    // Copy into an independent Uint8Array so slices stay cleanly owned
    const blobData = payloadBytes.slice(cursor, cursor + blobLen);
    binaries.push(blobData);
    cursor += blobLen;
  }

  const blocks: ContentBlock[] = validated.data.blocks.map((b) => {
    if (b.type === 'file' && b.attachment) {
      const bin = binaries[b.attachment.binaryIndex];
      if (!bin || bin.byteLength !== b.attachment.size) {
        throw new PayloadFormatError(
          `Attachment "${b.attachment.filename}" binary data is missing or mismatched.`
        );
      }
      return {
        id: b.id,
        type: 'file',
        title: b.title,
        description: b.description,
        attachment: {
          filename: b.attachment.filename,
          mimeType: b.attachment.mimeType,
          size: bin.byteLength,
          data: bin,
        },
      };
    }

    return {
      id: b.id,
      type: b.type,
      title: b.title,
      description: b.description,
      ...(b.text !== undefined ? { text: b.text } : {}),
      ...(b.url !== undefined ? { url: b.url } : {}),
      ...(b.email !== undefined ? { email: b.email } : {}),
      ...(b.phone !== undefined ? { phone: b.phone } : {}),
      ...(b.contact !== undefined ? { contact: b.contact } : {}),
    };
  });

  return {
    version: validated.data.version,
    createdAt: validated.data.createdAt,
    blocks,
  };
}
