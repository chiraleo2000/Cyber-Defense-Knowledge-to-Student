import { EDIT_SOFTWARE_HINTS } from './lexicon';

export type ExifAsciiField = 'make' | 'model' | 'software';
export type ExifAsciiTags = Partial<Record<ExifAsciiField, string>>;

/**
 * Minimal JPEG EXIF reader (IFD0 ASCII Make/Model/Software) — pure TypeScript,
 * runs 100% on-device on iOS, Android, and Jest without Node Buffer dependency.
 */
export interface ExifSummary {
  make?: string;
  model?: string;
  software?: string;
  isJpeg: boolean;
  parseFailed: boolean;
}

const EXIF_ASCII_NAMES: Record<number, ExifAsciiField> = {
  0x010f: 'make',
  0x0110: 'model',
  0x0131: 'software',
};

const BASE64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const BASE64_LOOKUP = (() => {
  const lookup = new Int16Array(256).fill(-1);
  for (let i = 0; i < BASE64_CHARS.length; i++) {
    const code = BASE64_CHARS.codePointAt(i);
    if (code !== undefined) {
      lookup[code] = i;
    }
  }
  return lookup;
})();

export function hasEditSoftwareHint(summary: ExifSummary): boolean {
  const sw = summary.software?.toLowerCase() ?? '';
  if (!sw) return false;
  return EDIT_SOFTWARE_HINTS.some((hint) => sw.includes(hint));
}

export function hasAnyExifTag(summary: ExifSummary): boolean {
  return Boolean(
    (summary.make && summary.make.length > 0) ||
      (summary.model && summary.model.length > 0) ||
      (summary.software && summary.software.length > 0)
  );
}

function base64Padding(cleaned: string): number {
  if (cleaned.endsWith('==')) return 2;
  if (cleaned.endsWith('=')) return 1;
  return 0;
}

function decodeBase64Manual(cleaned: string): Uint8Array {
  const len = cleaned.length;
  const padding = base64Padding(cleaned);
  const out = new Uint8Array(Math.floor((len * 3) / 4) - padding);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const a = BASE64_LOOKUP[cleaned.codePointAt(i) ?? 0];
    const b = BASE64_LOOKUP[cleaned.codePointAt(i + 1) ?? 0];
    const c = Math.max(0, BASE64_LOOKUP[cleaned.codePointAt(i + 2) ?? 0]);
    const d = Math.max(0, BASE64_LOOKUP[cleaned.codePointAt(i + 3) ?? 0]);
    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    if (p < out.length) out[p++] = (triple >> 16) & 0xff;
    if (p < out.length) out[p++] = (triple >> 8) & 0xff;
    if (p < out.length) out[p++] = triple & 0xff;
  }
  return out;
}

/**
 * Decodes a base64 string into Uint8Array across React Native (Hermes/JSC) and Node.
 */
export function base64ToBytes(b64: string): Uint8Array {
  const cleaned = b64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  if (typeof globalThis.atob === 'function') {
    const bin = globalThis.atob(cleaned);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.codePointAt(i) ?? 0;
    }
    return out;
  }
  return decodeBase64Manual(cleaned);
}

function readAscii(view: DataView, offset: number, count: number): string {
  let out = '';
  const limit = Math.max(0, count - 1);
  for (let c = 0; c < limit; c++) {
    if (offset + c >= view.byteLength) break;
    const ch = view.getUint8(offset + c);
    if (ch === 0) break;
    out += String.fromCodePoint(ch);
  }
  return out;
}

function parseTiffIfd0(view: DataView, tiffStart: number): ExifAsciiTags {
  if (tiffStart + 8 > view.byteLength) return {};
  const little = view.getUint16(tiffStart, false) === 0x4949;
  const ifd0Rel = view.getUint32(tiffStart + 4, little);
  const ifd0 = tiffStart + ifd0Rel;
  if (ifd0 + 2 > view.byteLength) return {};

  const entryCount = view.getUint16(ifd0, little);
  const tags: ExifAsciiTags = {};

  for (let i = 0; i < entryCount; i++) {
    const eo = ifd0 + 2 + i * 12;
    if (eo + 12 > view.byteLength) break;
    const tag = view.getUint16(eo, little);
    const type = view.getUint16(eo + 2, little);
    const count = view.getUint32(eo + 4, little);
    const name = EXIF_ASCII_NAMES[tag];
    if (!name || type !== 2) continue;

    const vOff =
      count <= 4 ? eo + 8 : tiffStart + view.getUint32(eo + 8, little);
    tags[name] = readAscii(view, vOff, count);
  }

  return tags;
}

function parseExifApp1(
  view: DataView,
  segStart: number
): ExifAsciiTags | null {
  if (segStart + 6 > view.byteLength) return null;
  if (view.getUint32(segStart, false) !== 0x45786966) return null;
  if (view.getUint16(segStart + 4, false) !== 0x0000) return null;
  return parseTiffIfd0(view, segStart + 6);
}

export function parseJpegExif(bytes: Uint8Array): ExifSummary {
  try {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.byteLength < 4) {
      return { isJpeg: false, parseFailed: true };
    }
    if (view.getUint16(0, false) !== 0xffd8) {
      return { isJpeg: false, parseFailed: false };
    }

    let offset = 2;
    const len = view.byteLength;
    while (offset < len - 4) {
      const marker = view.getUint16(offset, false);
      if ((marker & 0xff00) !== 0xff00) break;
      const segLen = view.getUint16(offset + 2, false);
      if (segLen < 2) break;
      if (marker === 0xffe1) {
        const tags = parseExifApp1(view, offset + 4);
        if (tags !== null) {
          return {
            isJpeg: true,
            parseFailed: false,
            make: tags.make,
            model: tags.model,
            software: tags.software,
          };
        }
      }
      offset += 2 + segLen;
    }

    return { isJpeg: true, parseFailed: false };
  } catch {
    return { isJpeg: false, parseFailed: true };
  }
}
