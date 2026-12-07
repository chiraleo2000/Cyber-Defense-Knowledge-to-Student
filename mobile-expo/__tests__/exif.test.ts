import {
  base64ToBytes,
  hasEditSoftwareHint,
  parseJpegExif,
} from '@/core/exif';

function buildSyntheticJpegWithSoftware(software: string): Uint8Array {
  // Build minimal JPEG SOI + APP1 Exif (big-endian TIFF "MM") with 1 IFD0 entry (0x0131 Software)
  const swBytes = Array.from(software, (ch) => ch.charCodeAt(0));
  swBytes.push(0); // null terminator
  const count = swBytes.length;

  // TIFF header (8) + IFD0 count (2) + 1 entry (12) + nextIFD (4) = 26 -> value offset = 26
  const valueOffset = 26;
  const tiffLen = valueOffset + count;
  const app1PayloadLen = 6 + tiffLen; // "Exif\0\0" + TIFF
  const segLen = 2 + app1PayloadLen;

  const buf = new Uint8Array(2 + 2 + segLen);
  const view = new DataView(buf.buffer);

  // SOI
  view.setUint16(0, 0xffd8, false);
  // APP1 marker + length
  view.setUint16(2, 0xffe1, false);
  view.setUint16(4, segLen, false);

  // "Exif\0\0"
  buf[6] = 0x45;
  buf[7] = 0x78;
  buf[8] = 0x69;
  buf[9] = 0x66;
  buf[10] = 0x00;
  buf[11] = 0x00;

  const tiffStart = 12;
  // "MM" + 0x002A + IFD0 offset (8)
  view.setUint16(tiffStart, 0x4d4d, false);
  view.setUint16(tiffStart + 2, 0x002a, false);
  view.setUint32(tiffStart + 4, 8, false);

  // IFD0: 1 entry
  const ifd0 = tiffStart + 8;
  view.setUint16(ifd0, 1, false);
  // Entry: tag 0x0131, type 2 (ASCII), count, offset
  view.setUint16(ifd0 + 2, 0x0131, false);
  view.setUint16(ifd0 + 4, 2, false);
  view.setUint32(ifd0 + 6, count, false);
  view.setUint32(ifd0 + 10, valueOffset, false);
  // Next IFD = 0
  view.setUint32(ifd0 + 14, 0, false);

  for (let i = 0; i < count; i++) {
    buf[tiffStart + valueOffset + i] = swBytes[i];
  }
  return buf;
}

describe('JPEG EXIF parser', () => {
  test('extracts Software tag and flags edit software hints', () => {
    const jpeg = buildSyntheticJpegWithSoftware('Adobe Photoshop 2026');
    const summary = parseJpegExif(jpeg);
    expect(summary.isJpeg).toBe(true);
    expect(summary.parseFailed).toBe(false);
    expect(summary.software).toBe('Adobe Photoshop 2026');
    expect(hasEditSoftwareHint(summary)).toBe(true);
  });

  test('identifies non-JPEG bytes cleanly', () => {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    const summary = parseJpegExif(pngHeader);
    expect(summary.isJpeg).toBe(false);
    expect(summary.parseFailed).toBe(false);
  });

  test('handles empty/tiny buffers cleanly', () => {
    const summary = parseJpegExif(new Uint8Array([0xff]));
    expect(summary.parseFailed).toBe(true);
  });

  test('decodes base64 cleanly without Buffer', () => {
    const bytes = base64ToBytes('SGVsbG8=');
    expect(Array.from(bytes)).toEqual([72, 101, 108, 108, 111]);
  });
});
