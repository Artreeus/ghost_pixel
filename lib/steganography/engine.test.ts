import test from 'node:test';
import assert from 'node:assert/strict';
import { encodePayloadIntoRgba, CapacityExceededError } from './encoder';
import { scanRgbaForPayload, decryptExtractedContainer } from './decoder';
import { serializeContentBlocks, deserializeContentBlocks } from '../payload/serializer';
import { DecryptionError } from '../crypto/encryption';
import { calculateImageCapacity } from './capacity';

function createRgba(w: number, h: number): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = (i * 29) & 0xff;
    buf[i * 4 + 1] = (i * 53) & 0xff;
    buf[i * 4 + 2] = (i * 97) & 0xff;
    buf[i * 4 + 3] = i % 3 === 0 ? 200 : 255;
  }
  return buf;
}

test('round-trips text + binary attachment byte-for-byte while preserving alpha', async () => {
  const w = 240;
  const h = 180;
  const rgba = createRgba(w, h);
  const rawPdf = new Uint8Array(2048);
  rawPdf.set([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37], 0);
  for (let i = 8; i < rawPdf.length; i++) rawPdf[i] = (i * 41) & 0xff;

  const payload = serializeContentBlocks([
    { id: 't1', type: 'text', title: 'Note', description: 'Private', text: 'Zero-server stego works.' },
    {
      id: 'f1',
      type: 'file',
      title: 'PDF',
      description: '',
      attachment: { filename: 'doc.pdf', mimeType: 'application/pdf', size: rawPdf.length, data: rawPdf },
    },
  ]);

  const encoded = await encodePayloadIntoRgba({
    rgba,
    width: w,
    height: h,
    payloadBytes: payload,
    password: 'StrongPassword!42',
  });

  for (let i = 0; i < w * h; i++) {
    assert.equal(encoded.encodedRgba[i * 4 + 3], rgba[i * 4 + 3]);
  }

  const scan = scanRgbaForPayload(encoded.encodedRgba, w, h);
  assert.equal(scan.status, 'detected');

  const recoveredBytes = await decryptExtractedContainer(scan.header!, scan.ciphertext!, 'StrongPassword!42');
  const decoded = deserializeContentBlocks(recoveredBytes);
  assert.equal(decoded.blocks.length, 2);
  assert.equal(decoded.blocks[0].text, 'Zero-server stego works.');
  assert.deepEqual(decoded.blocks[1].attachment?.data, rawPdf);
});

test('rejects wrong password, ordinary images, and oversized payloads', async () => {
  const rgba = createRgba(100, 100);
  assert.equal(scanRgbaForPayload(rgba, 100, 100).status, 'no_payload');

  const cap = calculateImageCapacity(100, 100);
  await assert.rejects(
    () =>
      encodePayloadIntoRgba({
        rgba,
        width: 100,
        height: 100,
        payloadBytes: new Uint8Array(cap.usablePayloadBytes + 10),
        password: 'StrongPassword!42',
      }),
    CapacityExceededError
  );

  const encoded = await encodePayloadIntoRgba({
    rgba,
    width: 100,
    height: 100,
    payloadBytes: serializeContentBlocks([
      { id: '1', type: 'text', title: 'Msg', description: '', text: 'Secret' },
    ]),
    password: 'StrongPassword!42',
  });
  const scan = scanRgbaForPayload(encoded.encodedRgba, 100, 100);
  await assert.rejects(
    () => decryptExtractedContainer(scan.header!, scan.ciphertext!, 'BadPassword!99'),
    DecryptionError
  );
});
