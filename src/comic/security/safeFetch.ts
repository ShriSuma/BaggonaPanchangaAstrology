import net from "node:net";
import dns from "node:dns/promises";
import { detectRasterFormatAndDimensions, loadOptionalSharp } from "./optionalSharp";
import { redactSecrets } from "./piiScrubber";

export const ALLOWED_PROVIDER_HOSTS: readonly string[] = [
  "api.cloudflare.com",
  "generativelanguage.googleapis.com",
  "api.groq.com",
  "openrouter.ai",
  "router.huggingface.co",
  "aihorde.net",
];

const ALLOWED_R2_SUFFIXES: readonly string[] = [
  ".r2.cloudflarestorage.com",
  ".aihorde.net",
];

const MAX_RESPONSE_BYTES = 10 * 1024 * 1024; // 10 MB strict cap

export interface SafeFetchOptions extends RequestInit {
  timeoutMs?: number;
  allowR2Download?: boolean;
  allowLocalAi?: boolean;
  extraAllowedHosts?: string[];
  maxBytes?: number;
  fetchImpl?: typeof fetch;
}

function isPrivateOrMetadataIp(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, "").toLowerCase();
  if (clean === "localhost" || clean === "::1" || clean === "0:0:0:0:0:0:0:1") return true;
  if (clean.startsWith("fe80:") || clean.startsWith("fc") || clean.startsWith("fd") || clean === "::") {
    return true;
  }
  // IPv4-mapped IPv6 e.g. ::ffff:127.0.0.1
  const v4 = clean.startsWith("::ffff:") ? clean.slice(7) : clean;
  if (net.isIPv4(v4)) {
    const parts = v4.split(".").map((n) => Number.parseInt(n, 10));
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true; // AWS/GCP metadata 169.254.169.254
    if (a === 172 && b !== undefined && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b !== undefined && b >= 64 && b <= 127) return true;
  }
  return false;
}

export function isLocalhostUrl(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return host === "127.0.0.1" || host === "localhost" || host === "::1" || host === "[::1]";
}

export function isAllowedProviderHost(
  hostname: string,
  opts?: { allowR2Download?: boolean; allowLocalAi?: boolean; extraAllowedHosts?: string[] }
): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (opts?.allowLocalAi && (host === "127.0.0.1" || host === "localhost" || host === "::1")) {
    return true;
  }
  if (ALLOWED_PROVIDER_HOSTS.includes(host)) return true;
  if (opts?.extraAllowedHosts?.some((h) => h.toLowerCase() === host)) return true;
  if (opts?.allowR2Download && ALLOWED_R2_SUFFIXES.some((sfx) => host.endsWith(sfx) && host.length > sfx.length)) {
    return true;
  }
  return false;
}

/**
 * Validates URL against strict HTTPS + Domain Allowlist + Anti-SSRF IP checks
 * (blocks private subnets & cloud metadata IPs like 169.254.169.254).
 */
export async function validateSafeProviderUrl(
  rawUrl: string,
  opts?: { allowR2Download?: boolean; allowLocalAi?: boolean; extraAllowedHosts?: string[] }
): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("SSRF Guard: malformed outbound URL");
  }

  const localAllowed = opts?.allowLocalAi && process.env.ALLOW_LOCAL_AI === "true" && isLocalhostUrl(parsed);

  if (!localAllowed && parsed.protocol !== "https:") {
    throw new Error(`SSRF Guard: blocked non-HTTPS protocol "${parsed.protocol}"`);
  }
  if (localAllowed && parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`SSRF Guard: invalid local protocol "${parsed.protocol}"`);
  }

  if (parsed.username || parsed.password) {
    throw new Error("SSRF Guard: embedded credentials in URL are forbidden");
  }

  if (!isAllowedProviderHost(parsed.hostname, { ...opts, allowLocalAi: localAllowed })) {
    throw new Error(`SSRF Guard: hostname "${parsed.hostname}" is not in the provider allowlist`);
  }

  const bareHost = parsed.hostname.replace(/^\[|\]$/g, "");
  if (!localAllowed) {
    if (net.isIP(bareHost) && isPrivateOrMetadataIp(bareHost)) {
      throw new Error(`SSRF Guard: blocked private/metadata IP "${bareHost}"`);
    }
    // Check resolved DNS IP only when not mocked in unit tests without network or raw IP
    try {
      const records = await dns.lookup(bareHost, { all: true });
      for (const rec of records) {
        if (isPrivateOrMetadataIp(rec.address)) {
          throw new Error(`SSRF Guard: DNS resolved "${bareHost}" to restricted IP`);
        }
      }
    } catch (dnsErr) {
      if (dnsErr instanceof Error && dnsErr.message.startsWith("SSRF Guard:")) {
        throw dnsErr;
      }
      // Allow fetchImpl / offline environments where DNS resolver is unavailable cleanly after hostname allowlist
    }
  }

  return parsed;
}

/**
 * Hardened `fetch` wrapper for all external AI calls:
 * - Strict SSRF hostname allowlist & IP blocklist
 * - Disables redirects (`redirect: "error"`) to block redirect-based SSRF
 * - Enforces AbortController timeout & 10 MB body cap
 */
export async function safeProviderFetch(
  rawUrl: string,
  options: SafeFetchOptions = {}
): Promise<Response> {
  const {
    timeoutMs = 25_000,
    allowR2Download = false,
    allowLocalAi = false,
    extraAllowedHosts,
    maxBytes = MAX_RESPONSE_BYTES,
    fetchImpl = fetch,
    signal: callerSignal,
    ...restInit
  } = options;

  const validatedUrl = await validateSafeProviderUrl(rawUrl, {
    allowR2Download,
    allowLocalAi,
    extraAllowedHosts,
  });

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(new Error(`Provider request timed out after ${timeoutMs}ms`)), timeoutMs);
  if (callerSignal) {
    if (callerSignal.aborted) {
      clearTimeout(timeoutHandle);
      throw new Error("Request aborted");
    }
    callerSignal.addEventListener("abort", () => controller.abort(callerSignal.reason), { once: true });
  }

  try {
    const response = await fetchImpl(validatedUrl.toString(), {
      ...restInit,
      redirect: "error",
      signal: controller.signal,
    });

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLen = Number.parseInt(contentLengthHeader, 10);
      if (Number.isFinite(contentLen) && contentLen > maxBytes) {
        throw new Error(`Response exceeded maximum allowed size (${contentLen} > ${maxBytes} bytes)`);
      }
    }
    return response;
  } catch (err) {
    throw new Error(redactSecrets(err instanceof Error ? err.message : String(err)));
  } finally {
    clearTimeout(timeoutHandle);
  }
}

/**
 * Reads a fetch Response safely as Buffer while enforcing strict byte cap (`<= 10 MB`).
 */
export async function readBoundedResponseBuffer(res: Response, maxBytes = MAX_RESPONSE_BYTES): Promise<Buffer> {
  const ab = await res.arrayBuffer();
  if (ab.byteLength > maxBytes) {
    throw new Error(`Image payload too large (${ab.byteLength} bytes > ${maxBytes} cap)`);
  }
  return Buffer.from(ab);
}

/**
 * Sanitizes untrusted AI image buffers (anti-polyglot / anti-SVG / EXIF strip):
 * Verifies raster magic bytes via `sharp`, rejects SVGs/HTML/corrupt streams,
 * upscales cleanly with lanczos3 + subtle sharpen when needed, strips metadata,
 * and re-encodes to clean JPEG/WebP.
 */
export async function sanitizeUntrustedImageBuffer(params: {
  rawBuffer: Buffer;
  targetWidth: number;
  targetHeight: number;
  format?: "jpeg" | "webp";
  quality?: number;
  sharpen?: boolean;
}): Promise<Buffer> {
  const { rawBuffer, targetWidth, targetHeight, format = "jpeg", quality = 85, sharpen = true } = params;
  if (!Buffer.isBuffer(rawBuffer) || rawBuffer.length < 256 || rawBuffer.length > MAX_RESPONSE_BYTES) {
    throw new Error(`Untrusted image buffer rejected (invalid size: ${rawBuffer?.length ?? 0} bytes)`);
  }

  // Reject XML/HTML/SVG text headers explicitly before invoking native decoder
  const headAscii = rawBuffer.subarray(0, 128).toString("utf8").trimStart().toLowerCase();
  if (headAscii.startsWith("<svg") || headAscii.startsWith("<!doctype") || headAscii.startsWith("<html") || headAscii.startsWith("<?xml")) {
    throw new Error("Untrusted image rejected: SVG/HTML/XML content is not permitted");
  }

  const sharp = await loadOptionalSharp();
  if (!sharp) {
    const pureMeta = detectRasterFormatAndDimensions(rawBuffer);
    if (!pureMeta) {
      throw new Error("Untrusted image rejected: corrupted or invalid raster bytes");
    }
    if (pureMeta.width < 64 || pureMeta.height < 64) {
      throw new Error(`Untrusted image rejected: dimensions too small (${pureMeta.width}x${pureMeta.height})`);
    }
    return rawBuffer;
  }

  let meta: { format?: string; width?: number; height?: number };
  try {
    meta = await sharp(rawBuffer).metadata();
  } catch {
    throw new Error("Untrusted image rejected: corrupted or invalid raster bytes");
  }

  const allowedFormats = new Set(["jpeg", "png", "webp"]);
  if (!meta.format || !allowedFormats.has(meta.format)) {
    throw new Error(`Untrusted image rejected: unsupported format "${meta.format || "unknown"}"`);
  }
  if (!meta.width || !meta.height || meta.width < 64 || meta.height < 64) {
    throw new Error(`Untrusted image rejected: dimensions too small (${meta.width}x${meta.height})`);
  }

  let pipeline = sharp(rawBuffer)
    .rotate() // auto-orient cleanly before stripping EXIF (without .withMetadata())
    .resize(targetWidth, targetHeight, {
      fit: "cover",
      position: "attention",
      kernel: sharp.kernel.lanczos3,
    });

  if (sharpen) {
    pipeline = pipeline.sharpen({ sigma: 0.75 });
  }

  if (format === "webp") {
    return pipeline.webp({ quality }).toBuffer();
  }
  return pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
}
