import { describe, expect, it } from 'vitest';
import type { ContentBlock } from '@/types';
import { DecryptionError } from '@/lib/crypto/encryption';
import {
  evaluatePasswordStrength,
  generateSecurePassword,
  PBKDF2_MIN_ITERATIONS,
} from '@/lib/crypto/key-derivation';
import {
  deserializeContentBlocks,
  serializeContentBlocks,
} from '@/lib/payload/serializer';
import { isSafeHttpUrl, normalizeSafeUrl } from '@/lib/payload/validator';
import {
  bitsToBytes,
  bytesToBits,
  embedBytesIntoRgbaLsb,
} from '@/lib/steganography/bit-utils';
import { calculateImageCapacity, evaluateCapacity } from '@/lib/steganography/capacity';
import {
  CONTAINER_HEADER_SIZE,
  CONTAINER_MAGIC_BYTES,
  parseContainerHeader,
} from '@/lib/steganography/container-format';
import {
  decryptExtractedContainer,
  scanRgbaForPayload,
} from '@/lib/steganography/decoder';
import {
  CapacityExceededError,
  encodePayloadIntoRgba,
} from '@/lib/steganography/encoder';

function makeSyntheticRgba(width: number, height: number): Uint8ClampedArray {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    rgba[idx] = (i * 37) & 0xff;
    rgba[idx + 1] = (i * 73 + 11) & 0xff;
    rgba[idx + 2] = (i * 19 + 5) & 0xff;
    // Varied alpha values (including transparency) to prove alpha is never modified
    rgba[idx + 3] = i % 5 === 0 ? 128 : i % 7 === 0 ? 0 : 255;
  }
  return rgba;
}

function makeBinaryFixture(header: number[], totalLength: number): Uint8Array {
  const out = new Uint8Array(totalLength);
  out.set(header, 0);
  for (let i = header.length; i < totalLength; i++) {
    out[i] = (i * 131 + 17) & 0xff;
  }
  return out;
}

describe('GhostPixel Steganography & Encryption Engine', () => {
  it('converts bytes to bits and back losslessly', () => {
    const sample = new Uint8Array([0x00, 0xff, 0xa5, 0x5a, 0x47, 0x48]);
    const bits = bytesToBits(sample);
    expect(bits.length).toBe(sample.length * 8);
    expect(bitsToBytes(bits)).toEqual(sample);
  });

  it('calculates exact RGB LSB capacity excluding header and AES-GCM tag', () => {
    const cap = calculateImageCapacity(400, 300);
    expect(cap.pixelCount).toBe(120_000);
    expect(cap.availableRgbChannels).toBe(360_000);
    expect(cap.totalRawBytes).toBe(45_000);
    expect(cap.usablePayloadBytes).toBe(45_000 - CONTAINER_HEADER_SIZE - 16);

    const report = evaluateCapacity(400, 300, 1000);
    expect(report.fits).toBe(true);
    expect(report.remainingBytes).toBe(cap.usablePayloadBytes - 1000);
  });

  it('encodes and decodes a text message with exact equality and untouched alpha/dimensions', async () => {
    const width = 200;
    const height = 150;
    const rgba = makeSyntheticRgba(width, height);
    const password = 'Correct-Horse-Battery-Staple-99!';

    const blocks: ContentBlock[] = [
      {
        id: 'b1',
        type: 'text',
        title: 'Rendezvous Coordinates',
        description: 'Deliver before 0600 UTC',
        text: 'Meet at Pier 14 North Gate. Passcode: OBSIDIAN-774.\nUnicode check: Ω≈ç√∫˜µ≤≥÷',
      },
    ];

    const serialized = serializeContentBlocks(blocks);
    const encoded = await encodePayloadIntoRgba({
      rgba,
      width,
      height,
      payloadBytes: serialized,
      password,
      iterations: PBKDF2_MIN_ITERATIONS,
    });

    // Dimensions unchanged
    expect(encoded.width).toBe(width);
    expect(encoded.height).toBe(height);
    expect(encoded.encodedRgba.length).toBe(rgba.length);

    // Alpha channel strictly untouched on every single pixel
    for (let p = 0; p < width * height; p++) {
      expect(encoded.encodedRgba[p * 4 + 3]).toBe(rgba[p * 4 + 3]);
    }

    // Scan and decrypt
    const scan = scanRgbaForPayload(encoded.encodedRgba, width, height);
    expect(scan.status).toBe('detected');
    expect(scan.header?.magic).toBe('GHOSTPIX');
    expect(scan.header?.iterations).toBe(PBKDF2_MIN_ITERATIONS);

    const decryptedBytes = await decryptExtractedContainer(
      scan.header!,
      scan.ciphertext!,
      password
    );
    const recovered = deserializeContentBlocks(decryptedBytes);
    expect(recovered.blocks.length).toBe(1);
    expect(recovered.blocks[0].text).toBe(blocks[0].text);
    expect(recovered.blocks[0].title).toBe(blocks[0].title);
    expect(recovered.blocks[0].description).toBe(blocks[0].description);
  });

  it('encodes and decodes multiple content blocks including URLs, contacts, PDF, and ZIP byte-for-byte', async () => {
    const width = 400;
    const height = 300;
    const rgba = makeSyntheticRgba(width, height);
    const password = generateSecurePassword(24);

    // Realistic PDF header (%PDF-1.7\n) and ZIP header (PK\x03\x04)
    const pdfBytes = makeBinaryFixture([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a], 4096);
    const zipBytes = makeBinaryFixture([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00], 3500);

    const blocks: ContentBlock[] = [
      {
        id: 'u1',
        type: 'url',
        title: 'Private Drop Link',
        description: 'Expires in 24h',
        url: 'https://vault.example.org/drop/9f82a?token=alpha',
      },
      {
        id: 'c1',
        type: 'contact',
        title: 'Field Contact',
        description: 'Emergency relay',
        contact: {
          name: 'Elena Vance',
          email: 'elena.vance@example.org',
          phone: '+41 44 555 0198',
          organization: 'Helvetia Audit',
          address: 'Bahnhofstrasse 12, Zurich',
          notes: 'Signal only',
        },
      },
      {
        id: 'f-pdf',
        type: 'file',
        title: 'Briefing Document',
        description: 'Signed PDF',
        attachment: {
          filename: 'briefing-2026.pdf',
          mimeType: 'application/pdf',
          size: pdfBytes.byteLength,
          data: pdfBytes,
        },
      },
      {
        id: 'f-zip',
        type: 'file',
        title: 'Archive Bundle',
        description: 'Encrypted archive',
        attachment: {
          filename: 'evidence-bundle.zip',
          mimeType: 'application/zip',
          size: zipBytes.byteLength,
          data: zipBytes,
        },
      },
    ];

    const encoded = await encodePayloadIntoRgba({
      rgba,
      width,
      height,
      payloadBytes: serializeContentBlocks(blocks),
      password,
    });

    const scan = scanRgbaForPayload(encoded.encodedRgba, width, height);
    expect(scan.status).toBe('detected');

    const plaintext = await decryptExtractedContainer(
      scan.header!,
      scan.ciphertext!,
      password
    );
    const recovered = deserializeContentBlocks(plaintext);

    expect(recovered.blocks.length).toBe(4);
    expect(recovered.blocks[0].url).toBe('https://vault.example.org/drop/9f82a?token=alpha');
    expect(recovered.blocks[1].contact?.name).toBe('Elena Vance');

    const recoveredPdf = recovered.blocks[2].attachment!;
    expect(recoveredPdf.filename).toBe('briefing-2026.pdf');
    expect(recoveredPdf.mimeType).toBe('application/pdf');
    expect(recoveredPdf.size).toBe(pdfBytes.byteLength);
    expect(recoveredPdf.data).toEqual(pdfBytes);

    const recoveredZip = recovered.blocks[3].attachment!;
    expect(recoveredZip.filename).toBe('evidence-bundle.zip');
    expect(recoveredZip.mimeType).toBe('application/zip');
    expect(recoveredZip.size).toBe(zipBytes.byteLength);
    expect(recoveredZip.data).toEqual(zipBytes);
  });

  it('rejects incorrect passwords with DecryptionError', async () => {
    const rgba = makeSyntheticRgba(120, 120);
    const encoded = await encodePayloadIntoRgba({
      rgba,
      width: 120,
      height: 120,
      payloadBytes: serializeContentBlocks([
        { id: '1', type: 'note', title: 'Secret', description: '', text: 'Classified' },
      ]),
      password: 'RightPassword#2026',
    });

    const scan = scanRgbaForPayload(encoded.encodedRgba, 120, 120);
    expect(scan.status).toBe('detected');

    await expect(
      decryptExtractedContainer(scan.header!, scan.ciphertext!, 'WrongPassword#2026')
    ).rejects.toBeInstanceOf(DecryptionError);
  });

  it('detects ordinary unencoded images cleanly without crashing', () => {
    const rgba = makeSyntheticRgba(160, 120);
    const scan = scanRgbaForPayload(rgba, 160, 120);
    expect(scan.status).toBe('no_payload');
  });

  it('rejects corrupted ciphertext and corrupted headers safely', async () => {
    const width = 150;
    const height = 120;
    const rgba = makeSyntheticRgba(width, height);
    const password = 'IntegrityCheckPassword#1';

    const encoded = await encodePayloadIntoRgba({
      rgba,
      width,
      height,
      payloadBytes: serializeContentBlocks([
        { id: '1', type: 'text', title: 'Test', description: '', text: 'Tamper test' },
      ]),
      password,
    });

    // 1. Flip a bit inside embedded ciphertext (after byte 50 -> channel 400+)
    const tamperedCipher = new Uint8ClampedArray(encoded.encodedRgba);
    const targetChannel = 450;
    const pIdx = Math.floor(targetChannel / 3);
    const ch = targetChannel % 3;
    tamperedCipher[pIdx * 4 + ch] ^= 1;

    const scanCipher = scanRgbaForPayload(tamperedCipher, width, height);
    expect(scanCipher.status).toBe('detected');
    await expect(
      decryptExtractedContainer(scanCipher.header!, scanCipher.ciphertext!, password)
    ).rejects.toBeInstanceOf(DecryptionError);

    // 2. Flip a bit inside header (version byte offset 8 -> bit 64+) while keeping magic intact
    const tamperedHeader = new Uint8ClampedArray(encoded.encodedRgba);
    const headerChannel = 70;
    const hpIdx = Math.floor(headerChannel / 3);
    const hCh = headerChannel % 3;
    tamperedHeader[hpIdx * 4 + hCh] ^= 1;

    const scanHeader = scanRgbaForPayload(tamperedHeader, width, height);
    expect(scanHeader.status).toBe('corrupted');
  });

  it('rejects malformed headers with excessive ciphertext length or bad version', () => {
    const fakeHeader = new Uint8Array(CONTAINER_HEADER_SIZE);
    fakeHeader.set(CONTAINER_MAGIC_BYTES, 0);
    fakeHeader[8] = 99; // invalid version
    const res = parseContainerHeader(fakeHeader, 5000);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.kind).toBe('corrupted');
    }

    // Embed malformed header into synthetic image
    const rgba = makeSyntheticRgba(80, 80);
    embedBytesIntoRgbaLsb(rgba, fakeHeader);
    const scan = scanRgbaForPayload(rgba, 80, 80);
    expect(scan.status).toBe('corrupted');
  });

  it('rejects oversized payloads before embedding', async () => {
    const rgba = makeSyntheticRgba(40, 40); // 1600 pixels -> 600 raw bytes
    const hugePayload = new Uint8Array(2000).fill(0x41);

    await expect(
      encodePayloadIntoRgba({
        rgba,
        width: 40,
        height: 40,
        payloadBytes: hugePayload,
        password: 'ValidPassword#123',
      })
    ).rejects.toBeInstanceOf(CapacityExceededError);
  });

  it('generates fresh random salts and IVs on every encode', async () => {
    const rgba = makeSyntheticRgba(120, 120);
    const payload = serializeContentBlocks([
      { id: '1', type: 'text', title: 'Same', description: '', text: 'Identical content' },
    ]);
    const password = 'SamePasswordEveryTime#99';

    const first = await encodePayloadIntoRgba({
      rgba,
      width: 120,
      height: 120,
      payloadBytes: payload,
      password,
    });
    const second = await encodePayloadIntoRgba({
      rgba,
      width: 120,
      height: 120,
      payloadBytes: payload,
      password,
    });

    expect(first.salt).not.toEqual(second.salt);
    expect(first.iv).not.toEqual(second.iv);
  });

  it('validates safe URL schemes and evaluates password strength', () => {
    expect(isSafeHttpUrl('https://example.com/path')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:3000')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(normalizeSafeUrl('example.org/docs')).toBe('https://example.org/docs');
    expect(normalizeSafeUrl('javascript:void(0)')).toBeNull();

    expect(evaluatePasswordStrength('1234').score).toBe(0);
    expect(evaluatePasswordStrength(generateSecurePassword(22)).score).toBeGreaterThanOrEqual(3);
  });

  it('handles large Full-HD (1920x1080) image with 64KB attachment cleanly', async () => {
    const width = 1920;
    const height = 1080;
    const rgba = makeSyntheticRgba(width, height);
    const blob = makeBinaryFixture([0x25, 0x50, 0x44, 0x46], 65_536);

    const blocks: ContentBlock[] = [
      {
        id: 'large-1',
        type: 'file',
        title: 'Large Spec',
        description: '',
        attachment: {
          filename: 'spec-64kb.pdf',
          mimeType: 'application/pdf',
          size: blob.byteLength,
          data: blob,
        },
      },
    ];

    const encoded = await encodePayloadIntoRgba({
      rgba,
      width,
      height,
      payloadBytes: serializeContentBlocks(blocks),
      password: 'LargeImageTestPassword!2026',
    });

    const scan = scanRgbaForPayload(encoded.encodedRgba, width, height);
    expect(scan.status).toBe('detected');
    const decrypted = await decryptExtractedContainer(
      scan.header!,
      scan.ciphertext!,
      'LargeImageTestPassword!2026'
    );
    const recovered = deserializeContentBlocks(decrypted);
    expect(recovered.blocks[0].attachment?.data).toEqual(blob);
  });
});
