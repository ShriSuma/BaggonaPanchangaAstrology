import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ARTIFACT_TTL_MS = 15 * 60 * 1000; // 15 minutes strict TTL
const CACHE_DIR = path.join(os.tmpdir(), "baggona_comic_artifacts");

// Ephemeral fallback CSPRNG secret per server process if env secret not provided
const RUNTIME_SIGNING_SECRET =
  (process.env.COMIC_ARTIFACT_SECRET || "").trim() || crypto.randomBytes(32).toString("hex");

export interface CachedComicArtifactPayload {
  stage: "complete";
  renderMode?: "server_playwright" | "client_dom_pdf";
  pdfBase64: string;
  pdfSizeBytes: number;
  shareCardBase64: string;
  shareCardSizeBytes: number;
  qrTargetUrl: string;
  qrDataUrl: string;
  pageCount: number;
  generationMs: number;
  imageModelUsed: string;
  uniquenessAudit?: unknown;
  choreographyAudit?: unknown;
  purityAudit?: unknown;
  layoutGuard?: unknown;
  scriptMetadata: Record<string, unknown>;
}

interface StoredArtifactEnvelope {
  artifactId: string;
  expiresAtMs: number;
  payload: CachedComicArtifactPayload;
}

function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true, mode: 0o700 });
  }
}

export function purgeExpiredArtifacts(nowMs = Date.now()): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) return;
    for (const file of fs.readdirSync(CACHE_DIR)) {
      if (!file.endsWith(".json")) continue;
      const fullPath = path.join(CACHE_DIR, file);
      try {
        const stat = fs.statSync(fullPath);
        if (nowMs - stat.mtimeMs > ARTIFACT_TTL_MS) {
          fs.unlinkSync(fullPath);
        }
      } catch {
        // Best-effort purge
      }
    }
  } catch {
    // Non-fatal
  }
}

function signArtifactToken(artifactId: string, expiresAtMs: number): string {
  const data = `${artifactId}.${expiresAtMs}`;
  const sig = crypto.createHmac("sha256", RUNTIME_SIGNING_SECRET).update(data).digest("base64url");
  return `${expiresAtMs}.${sig}`;
}

export function saveSignedArtifact(
  payload: CachedComicArtifactPayload,
  nowMs = Date.now()
): { artifactId: string; downloadToken: string; expiresAtMs: number } {
  ensureCacheDir();
  purgeExpiredArtifacts(nowMs);

  const artifactId = crypto.randomBytes(16).toString("hex");
  const expiresAtMs = nowMs + ARTIFACT_TTL_MS;
  const envelope: StoredArtifactEnvelope = { artifactId, expiresAtMs, payload };
  const filePath = path.join(CACHE_DIR, `${artifactId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(envelope), { mode: 0o600 });

  return {
    artifactId,
    downloadToken: signArtifactToken(artifactId, expiresAtMs),
    expiresAtMs,
  };
}

export function readVerifiedSignedArtifact(
  artifactId: string,
  downloadToken: string,
  nowMs = Date.now()
): CachedComicArtifactPayload | null {
  if (!/^[a-f0-9]{32}$/.test(artifactId)) return null;
  const parts = String(downloadToken || "").split(".");
  if (parts.length !== 2) return null;

  const expiresAtMs = Number.parseInt(parts[0]!, 10);
  if (!Number.isFinite(expiresAtMs) || nowMs > expiresAtMs) {
    purgeExpiredArtifacts(nowMs);
    return null;
  }

  const expectedToken = signArtifactToken(artifactId, expiresAtMs);
  const a = Buffer.from(downloadToken, "utf8");
  const b = Buffer.from(expectedToken, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  const filePath = path.join(CACHE_DIR, `${artifactId}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as StoredArtifactEnvelope;
    if (parsed.artifactId !== artifactId || nowMs > parsed.expiresAtMs) {
      fs.unlinkSync(filePath);
      return null;
    }
    return parsed.payload;
  } catch {
    return null;
  }
}
