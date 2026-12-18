import { createRequire } from "node:module";
import path from "node:path";
import zlib from "node:zlib";

export type SharpModule = typeof import("sharp")["default"];

let cachedSharp: SharpModule | null | undefined;

/**
 * Lazily loads `sharp` at runtime so serverless platforms (e.g. Vercel Lambda)
 * never fail during function startup if native libvips/sharp binaries are absent.
 */
export async function loadOptionalSharp(): Promise<SharpModule | null> {
  if (cachedSharp !== undefined) return cachedSharp;
  try {
    const pkgName = "sharp";
    const mod = (await import(/* @vite-ignore */ pkgName)) as { default?: SharpModule };
    const candidate = (mod?.default || mod) as SharpModule;
    if (typeof candidate === "function") {
      cachedSharp = candidate;
      return cachedSharp;
    }
  } catch {
    // Fallback to CWD-scoped require() for bundled CJS serverless environments
  }
  try {
    const cwdReq = createRequire(path.join(process.cwd(), "package.json"));
    const mod = cwdReq("sharp") as { default?: SharpModule } | SharpModule;
    const candidate = ((mod as { default?: SharpModule })?.default || mod) as SharpModule;
    if (typeof candidate === "function") {
      cachedSharp = candidate;
      return cachedSharp;
    }
  } catch {
    // Graceful fallback when native sharp cannot be loaded in current runtime
  }
  cachedSharp = null;
  return null;
}

export interface PureRasterInfo {
  format: "jpeg" | "png" | "webp";
  width: number;
  height: number;
}

function parsePngInfo(buf: Buffer): PureRasterInfo | null {
  if (buf.length < 24) return null;
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < sig.length; i += 1) {
    if (buf[i] !== sig[i]) return null;
  }
  if (buf.subarray(12, 16).toString("ascii") !== "IHDR") return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { format: "png", width, height };
}

function parseJpegInfo(buf: Buffer): PureRasterInfo | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buf.length && buf[offset] === 0xff) offset += 1;
    if (offset >= buf.length) break;
    const marker = buf[offset]!;
    offset += 1;
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      continue;
    }
    if (offset + 2 > buf.length) break;
    const segLen = buf.readUInt16BE(offset);
    if (segLen < 2 || offset + segLen > buf.length) break;
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (isSof && segLen >= 7 && offset + 7 <= buf.length) {
      const height = buf.readUInt16BE(offset + 3);
      const width = buf.readUInt16BE(offset + 5);
      return { format: "jpeg", width, height };
    }
    offset += segLen;
  }
  return null;
}

function parseWebpInfo(buf: Buffer): PureRasterInfo | null {
  if (buf.length < 30) return null;
  if (buf.subarray(0, 4).toString("ascii") !== "RIFF" || buf.subarray(8, 12).toString("ascii") !== "WEBP") {
    return null;
  }
  const chunk = buf.subarray(12, 16).toString("ascii");
  if (chunk === "VP8 " && buf.length >= 30 && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { format: "webp", width, height };
  }
  if (chunk === "VP8L" && buf.length >= 25 && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { format: "webp", width, height };
  }
  if (chunk === "VP8X" && buf.length >= 30) {
    const width = 1 + (buf[24]! | (buf[25]! << 8) | (buf[26]! << 16));
    const height = 1 + (buf[27]! | (buf[28]! << 8) | (buf[29]! << 16));
    return { format: "webp", width, height };
  }
  return null;
}

/**
 * Pure-Node magic-byte + header dimension validator for JPEG/PNG/WebP buffers.
 */
export function detectRasterFormatAndDimensions(buf: Buffer): PureRasterInfo | null {
  return parsePngInfo(buf) || parseJpegInfo(buf) || parseWebpInfo(buf);
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ buf[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

/**
 * Generates a pure-Node gradient RGBA PNG buffer without native bindings (last-resort fallback).
 */
export function generatePureNodeGradientPng(params: {
  width: number;
  height: number;
  topRgb: [number, number, number];
  bottomRgb: [number, number, number];
  accentRgb: [number, number, number];
  seed?: number;
}): Buffer {
  const w = Math.max(64, Math.min(400, Math.round(params.width)));
  const h = Math.max(64, Math.min(400, Math.round(params.height)));
  const seed = params.seed ?? 0;
  const rowStride = 1 + w * 4;
  const raw = Buffer.alloc(rowStride * h);
  const cx = w * (0.25 + ((seed * 17) % 50) / 100);
  const cy = h * (0.3 + ((seed * 13) % 40) / 100);
  const radius = Math.max(24, Math.min(w, h) * 0.45);

  for (let y = 0; y < h; y += 1) {
    const ty = y / Math.max(1, h - 1);
    const rowOff = y * rowStride;
    raw[rowOff] = 0;
    for (let x = 0; x < w; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const glow = Math.max(0, 1 - dist / radius) * 0.48;
      const rBase = params.topRgb[0] * (1 - ty) + params.bottomRgb[0] * ty;
      const gBase = params.topRgb[1] * (1 - ty) + params.bottomRgb[1] * ty;
      const bBase = params.topRgb[2] * (1 - ty) + params.bottomRgb[2] * ty;
      const px = rowOff + 1 + x * 4;
      raw[px] = Math.min(255, Math.round(rBase * (1 - glow) + params.accentRgb[0] * glow));
      raw[px + 1] = Math.min(255, Math.round(gBase * (1 - glow) + params.accentRgb[1] * glow));
      raw[px + 2] = Math.min(255, Math.round(bBase * (1 - glow) + params.accentRgb[2] * glow));
      raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

/**
 * Stamps a spec-compliant non-visual metadata/padding chunk into a PNG, JPEG, or WebP buffer
 * so pure-Node fallback panels remain valid decodable images while guaranteeing unique SHA-256 hashes.
 */
export function stampUniqueRasterChunk(buf: Buffer, uniqueTag: string): Buffer {
  const safeTag = uniqueTag.replace(/[^\x20-\x7e]/g, "_").slice(0, 96) || "panel";
  const info = detectRasterFormatAndDimensions(buf);
  if (!info) return buf;

  if (info.format === "webp" && buf.length >= 12) {
    // Ensure RIFF size matches existing buffer or append a trailing RIFF JUNK chunk.
    const declaredRiffEnd = Math.min(buf.length, 8 + buf.readUInt32LE(4));
    const base = buf.length % 2 === 1 && declaredRiffEnd >= buf.length ? Buffer.concat([buf, Buffer.from([0])]) : buf.subarray(0, buf.length);
    const payload = Buffer.from(`Baggona:${safeTag}`, "ascii");
    const pad = payload.length % 2 === 1 ? Buffer.from([0]) : Buffer.alloc(0);
    const junkHeader = Buffer.alloc(8);
    junkHeader.write("JUNK", 0, "ascii");
    junkHeader.writeUInt32LE(payload.length, 4);
    const out = Buffer.concat([base, junkHeader, payload, pad]);
    out.writeUInt32LE(out.length - 8, 4);
    return out;
  }

  if (info.format === "png" && buf.length >= 33) {
    const iendOffset = buf.lastIndexOf(Buffer.from([0x49, 0x45, 0x4e, 0x44])); // "IEND"
    if (iendOffset >= 12) {
      const chunkStart = iendOffset - 4;
      const textChunk = pngChunk("tEXt", Buffer.from(`Baggona\0${safeTag}`, "latin1"));
      return Buffer.concat([buf.subarray(0, chunkStart), textChunk, buf.subarray(chunkStart)]);
    }
  }

  if (info.format === "jpeg" && buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    const payload = Buffer.from(`Baggona:${safeTag}`, "ascii");
    const comLen = 2 + payload.length;
    const comHeader = Buffer.from([0xff, 0xfe, (comLen >> 8) & 0xff, comLen & 0xff]);
    return Buffer.concat([buf.subarray(0, 2), comHeader, payload, buf.subarray(2)]);
  }

  return buf;
}
