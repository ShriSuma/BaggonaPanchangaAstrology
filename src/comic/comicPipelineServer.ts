import crypto from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import type { BuildAstrologyDataInput } from "./astrologyEngineWrapper";
import { buildCharacterDNA } from "./characterDna";
import { generateMasterReferenceSheets } from "./characterSheetService";
import { buildLocalizedInkingProgressMessage } from "./cosmicAstroVisualsEngine";
import { deriveKundaliHeroIdentity } from "./heroIdentityService";
import { auditScriptPurity7L, sanitizeScriptLocalization7L } from "./localizationGuard";
import { auditChoreographerCompliance } from "./panelChoreographer";
import { generateAllComicPanelImages } from "./panelImageService";
import {
  attachQrCodeToScript,
  exportComicBookPdfAndShareCard,
  isPlaywrightBrowserAvailable,
} from "./pdfExportService";
import { AstrologyDataJSONSchema, resolveComicEditionPages, type AstrologyDataJSON, type ComicBookScript, type ComicEditionPages } from "./schemas";
import {
  readVerifiedSignedArtifact,
  saveSignedArtifact,
  type CachedComicArtifactPayload,
} from "./security/artifactCache";
import { anonymousRunFingerprint, redactSecrets, sanitizeFreeTextInput } from "./security/piiScrubber";
import { getCircuitBreakerSnapshot } from "./providers/circuitBreaker";
import { generatePartialSmokeTestScript, generateStoryboardScript } from "./storyboardService";

export interface ComicPdfRequestPayload {
  action?: "generate_pdf" | "preview_cover" | "download_cached" | "quota_status";
  stream?: boolean;
  astrology?: AstrologyDataJSON;
  input?: BuildAstrologyDataInput["input"];
  kundli?: BuildAstrologyDataInput["kundli"];
  language?: string;
  birthPlace?: string;
  ayanamsaModel?: BuildAstrologyDataInput["ayanamsaModel"];
  appBaseUrl?: string;
  referralHeroId?: string;
  pageFilter?: number[];
  editionPages?: ComicEditionPages;
  fastSmokeMode?: boolean;
  artifactId?: string;
  downloadToken?: string;
}

const SanitizedInputSchema = z
  .object({
    name: z.string().max(120).optional(),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    birthTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    gender: z.enum(["Male", "Female", "Other", "male", "female", "other"]).optional(),
    birthPlace: z.string().max(120).optional(),
    place: z.string().max(120).optional(),
    maritalStatus: z.string().max(40).optional(),
    childrenStatus: z.string().max(40).optional(),
  })
  .passthrough();

const ComicRequestEnvelopeSchema = z.object({
  action: z.enum(["generate_pdf", "preview_cover", "download_cached", "quota_status"]).optional(),
  stream: z.boolean().optional(),
  astrology: AstrologyDataJSONSchema.optional(),
  input: SanitizedInputSchema.optional(),
  kundli: z.unknown().optional(),
  language: z.enum(["kn", "hi", "en", "ta", "te", "ml", "mr"]).optional(),
  birthPlace: z.string().max(120).optional(),
  ayanamsaModel: z.enum(["lahiri", "raman", "kp", "yukteswar", "bhasin", "true_citra"]).optional(),
  appBaseUrl: z.string().max(260).optional(),
  referralHeroId: z.string().max(64).optional(),
  pageFilter: z.array(z.number().int().min(1).max(37)).max(37).optional(),
  editionPages: z.union([z.literal(24), z.literal(37)]).optional(),
  fastSmokeMode: z.boolean().optional(),
  artifactId: z.string().max(64).optional(),
  downloadToken: z.string().max(160).optional(),
});

// Per-IP Sliding-Window Rate Limiter
const ipGenerationHits = new Map<string, number[]>();

// Server in-memory daily complete comic book tracker keyed by UTC YYYY-MM-DD
let serverComicStatsState: {
  utcDate: string;
  serverBooksToday: number;
  booksByImageProvider: Record<string, number>;
  booksByStoryProvider: Record<string, number>;
} = {
  utcDate: new Date().toISOString().slice(0, 10),
  serverBooksToday: 0,
  booksByImageProvider: {},
  booksByStoryProvider: {},
};

function recordServerCompletedComicBook(imageModelUsed: string, storyProviderUsed: string): void {
  const utcDate = new Date().toISOString().slice(0, 10);
  if (serverComicStatsState.utcDate !== utcDate) {
    serverComicStatsState = {
      utcDate,
      serverBooksToday: 0,
      booksByImageProvider: {},
      booksByStoryProvider: {},
    };
  }
  const lowerImg = String(imageModelUsed || "").toLowerCase();
  const imgKey = lowerImg.includes("lucid-origin")
    ? "cloudflare:lucid-origin"
    : lowerImg.includes("cloudflare") || lowerImg.includes("@cf/black-forest-labs")
      ? "cloudflare:flux-1-schnell"
      : lowerImg.includes("gemini")
        ? "gemini:image"
        : lowerImg.includes("huggingface") || lowerImg.includes("black-forest-labs/flux")
          ? "huggingface:flux-1-schnell"
          : lowerImg.includes("aihorde") || lowerImg.includes("horde")
            ? "aihorde:community"
            : "internal:open-studio";

  const lowerStory = String(storyProviderUsed || "").toLowerCase();
  const storyKey = lowerStory.includes("groq")
    ? "groq:free"
    : lowerStory.includes("openrouter")
      ? "openrouter:free"
      : lowerStory.includes("cloudflare")
        ? "cloudflare:text-free"
        : lowerStory.includes("internal") || lowerStory.includes("open-storyboard")
          ? "internal:open-storyboard"
          : "gemini:free-text";

  serverComicStatsState.serverBooksToday += 1;
  serverComicStatsState.booksByImageProvider[imgKey] = (serverComicStatsState.booksByImageProvider[imgKey] || 0) + 1;
  serverComicStatsState.booksByStoryProvider[storyKey] = (serverComicStatsState.booksByStoryProvider[storyKey] || 0) + 1;
}

function buildSafeServerQuotaStatusPayload() {
  const now = new Date();
  const utcDate = now.toISOString().slice(0, 10);
  if (serverComicStatsState.utcDate !== utcDate) {
    serverComicStatsState = {
      utcDate,
      serverBooksToday: 0,
      booksByImageProvider: {},
      booksByStoryProvider: {},
    };
  }
  const nextUtcResetIso = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0)
  ).toISOString();
  const cfOk = Boolean(process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim());
  const geminiOk = Boolean((process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim().length >= 10);
  const geminiImgOn = process.env.GEMINI_IMAGE_ENABLED === "true" && geminiOk;
  const hfOk = Boolean((process.env.HF_TOKEN || process.env.VITE_HF_API_KEY || "").trim().length >= 10);
  const groqOk = Boolean((process.env.GROQ_API_KEY || "").trim().length >= 10);
  const orOk = Boolean((process.env.OPENROUTER_API_KEY || "").trim().length >= 10);

  return {
    utcDate,
    nextUtcResetIso,
    providersConfigured: {
      cloudflare: cfOk,
      geminiText: geminiOk,
      geminiImageEnabled: geminiImgOn,
      huggingface: hfOk,
      groq: groqOk,
      openrouter: orOk,
      aiHorde: true,
      openStudio: process.env.DISABLE_INTERNAL_FALLBACK !== "true",
    },
    models: {
      geminiText: "gemini-3.5-flash-lite",
      geminiImage: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-lite-image",
      hfImage: process.env.HF_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell",
      cloudflareFlux: "@cf/black-forest-labs/flux-1-schnell",
      cloudflareLucid: "@cf/leonardo/lucid-origin",
      groqText: "llama-3.3-70b-versatile",
      openrouterText: "google/gemma-4-31b-it:free",
    },
    openCircuitBreakers: getCircuitBreakerSnapshot(now.getTime()).map((b) => ({
      providerId: b.providerId,
      reason: b.reason,
      remainingMs: b.remainingMs,
      autoResetDailyUtc: b.autoResetDailyUtc,
    })),
    serverBooksToday: serverComicStatsState.serverBooksToday,
    booksByImageProvider: { ...serverComicStatsState.booksByImageProvider },
    booksByStoryProvider: { ...serverComicStatsState.booksByStoryProvider },
  };
}

export function resetComicRateLimiter(): void {
  ipGenerationHits.clear();
}

export function extractClientIp(req: IncomingMessage): string {
  const fwd = req.headers["x-forwarded-for"];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(",")[0]!.trim().slice(0, 64);
  }
  return req.socket?.remoteAddress?.slice(0, 64) || "unknown";
}

function isLoopbackOrDevLanAddress(ip: string): boolean {
  const clean = ip.trim().toLowerCase().replace(/^::ffff:/, "");
  if (
    clean === "127.0.0.1" ||
    clean === "::1" ||
    clean === "localhost"
  ) {
    return true;
  }
  if (process.env.NODE_ENV !== "production") {
    if (
      clean.startsWith("192.168.") ||
      clean.startsWith("10.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(clean)
    ) {
      return true;
    }
  }
  return false;
}

export function checkComicRateLimit(ip: string, nowMs = Date.now()): { allowed: boolean; retryAfterSec: number } {
  // Never lock out local developer browser traffic on loopback or dev LAN unless explicitly forced
  if (isLoopbackOrDevLanAddress(ip) && process.env.COMIC_RATE_LIMIT_LOCALHOST !== "true") {
    return { allowed: true, retryAfterSec: 0 };
  }
  const maxReqs = Math.max(1, Number.parseInt(process.env.COMIC_RATE_LIMIT_MAX || "5", 10) || 5);
  const windowMs = Math.max(60_000, Number.parseInt(process.env.COMIC_RATE_LIMIT_WINDOW_MS || String(60 * 60 * 1000), 10) || 3_600_000);

  const history = (ipGenerationHits.get(ip) || []).filter((ts) => nowMs - ts < windowMs);
  if (history.length >= maxReqs) {
    const oldest = history[0]!;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (nowMs - oldest)) / 1000));
    ipGenerationHits.set(ip, history);
    return { allowed: false, retryAfterSec };
  }
  history.push(nowMs);
  ipGenerationHits.set(ip, history);
  return { allowed: true, retryAfterSec: 0 };
}

function getAllowedCorsOrigins(): Set<string> {
  const defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "https://baggonapanchanga.com",
    "https://www.baggonapanchanga.com",
  ];
  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .map((h) => String(h || "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, ""))
    .filter(Boolean)
    .map((h) => `https://${h}`);

  const fromEnv = (process.env.COMIC_ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set([...defaults, ...vercelHosts, ...fromEnv]);
}

export function applySecurityHeaders(req: IncomingMessage, res: ServerResponse): boolean {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-XSS-Protection", "0");

  const origin = req.headers.origin;
  if (typeof origin === "string" && origin.trim()) {
    const allowed = getAllowedCorsOrigins();
    if (!allowed.has(origin.trim())) {
      return false;
    }
    res.setHeader("Access-Control-Allow-Origin", origin.trim());
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  }
  return true;
}

export function sanitizeErrorMessageForClient(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  if (/invalid json|invalid astrology|required|too large|must match/i.test(raw)) {
    return "Invalid comic request parameters. Please verify birth details and try again.";
  }
  if (/rate limit|too many requests/i.test(raw)) {
    return "Too many comic requests from this network. Please wait before trying again.";
  }
  // Never leak upstream JSON quotas, URLs, provider keys, or stack details to browser
  return "Comic generation engine is temporarily busy across cloud providers. Please retry shortly.";
}

function readRequestJsonBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === "object") {
    return Promise.resolve(req.body as Record<string, unknown>);
  }
  if (typeof req.body === "string" && req.body.trim()) {
    return Promise.resolve(JSON.parse(req.body) as Record<string, unknown>);
  }
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk: Buffer | string) => {
      raw += typeof chunk === "string" ? chunk : chunk.toString("utf-8");
      if (raw.length > 15_000_000) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw.trim() ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sanitizeSafeAppBaseUrl(raw?: string): string {
  const candidate = (raw || "").trim();
  if (!candidate) return "https://baggonapanchanga.com";
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === "https:" ||
      ((parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") && parsed.protocol === "http:")
    ) {
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "");
    }
  } catch {
    // Fallback below
  }
  return "https://baggonapanchanga.com";
}

async function resolveAstrologyPayload(payload: ComicPdfRequestPayload): Promise<AstrologyDataJSON> {
  if (payload.astrology) {
    const sanitized: AstrologyDataJSON = {
      ...payload.astrology,
      user: {
        ...payload.astrology.user,
        name: sanitizeFreeTextInput(payload.astrology.user.name, 80) || "Hero",
        rawName: sanitizeFreeTextInput(payload.astrology.user.rawName, 80) || "Hero",
        birthPlace: sanitizeFreeTextInput(payload.astrology.user.birthPlace, 100) || "India",
      },
    };
    return AstrologyDataJSONSchema.parse(sanitized);
  }
  if (payload.input) {
    const { buildAstrologyDataJSON } = await import("./astrologyEngineWrapper");
    const cleanInput: BuildAstrologyDataInput["input"] = {
      ...payload.input,
      name: sanitizeFreeTextInput(payload.input.name, 80) || "Hero",
    };
    const rawInputMeta = payload.input as { birthPlace?: string; place?: string };
    return buildAstrologyDataJSON({
      input: cleanInput,
      kundli: payload.kundli,
      language: payload.language || "en",
      birthPlace: sanitizeFreeTextInput(payload.birthPlace || rawInputMeta.birthPlace || rawInputMeta.place, 100),
      ayanamsaModel: payload.ayanamsaModel,
    });
  }
  throw new Error("Either astrology (AstrologyDataJSON) or input (KundliInput) is required.");
}

function stripPanelArtForClientTransport(script: ComicBookScript): ComicBookScript {
  return {
    ...script,
    pages: script.pages.map((page) => ({
      ...page,
      panels: page.panels.map((panel) => {
        const { artImageDataUrl: _omit, ...rest } = panel;
        return rest;
      }),
    })),
  };
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

function writeSseEvent(res: ServerResponse, eventName: string, data: unknown): void {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${eventName}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

async function maybeProxyToWorker(params: {
  rawBody: Record<string, unknown>;
  req: IncomingMessage;
  res: ServerResponse;
}): Promise<boolean> {
  const workerUrl = process.env.COMIC_PDF_WORKER_URL?.trim();
  if (!workerUrl) return false;

  const parsedWorker = new URL(workerUrl);
  const isLocal = parsedWorker.hostname === "127.0.0.1" || parsedWorker.hostname === "localhost";
  if (!isLocal && parsedWorker.protocol !== "https:") {
    throw new Error("SSRF Guard: COMIC_PDF_WORKER_URL must use HTTPS");
  }

  const targetUrl = workerUrl.endsWith("/api/generate-comic-pdf")
    ? workerUrl
    : `${workerUrl.replace(/\/$/, "")}/api/generate-comic-pdf`;

  const workerToken = process.env.COMIC_PDF_WORKER_TOKEN?.trim();
  const safeForwardBody = { ...params.rawBody };
  delete (safeForwardBody as Record<string, unknown>).apiKey;

  const upstream = await fetch(targetUrl, {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Accept: String(params.req.headers.accept || "application/json"),
      ...(workerToken ? { Authorization: `Bearer ${workerToken}` } : {}),
    },
    body: JSON.stringify(safeForwardBody),
  });

  params.res.statusCode = upstream.status;
  const contentType = upstream.headers.get("content-type") || "application/json; charset=utf-8";
  params.res.setHeader("Content-Type", contentType);
  if (contentType.includes("text/event-stream")) {
    params.res.setHeader("Cache-Control", "no-cache, no-transform");
    params.res.setHeader("Connection", "keep-alive");
  }

  if (upstream.body) {
    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) params.res.write(Buffer.from(value));
    }
    params.res.end();
  } else {
    const txt = await upstream.text();
    params.res.end(txt);
  }
  return true;
}

/**
 * Unified, Hardened `/api/generate-comic-pdf` server request handler shared by both
 * Vercel Serverless Functions (`api/generate-comic-pdf.ts`) and Vite Dev Server.
 */
export async function handleGenerateComicPdfRequest(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  const originOk = applySecurityHeaders(req, res);
  if (!originOk) {
    sendJson(res, 403, { error: "Origin not permitted" });
    return;
  }

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = await readRequestJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { error: sanitizeErrorMessageForClient(err) });
    return;
  }

  // Strip any unexpected client-passed apiKey field before parsing
  delete rawBody.apiKey;

  const validatedEnvelope = ComicRequestEnvelopeSchema.safeParse(rawBody);
  if (!validatedEnvelope.success) {
    sendJson(res, 400, { error: "Invalid request parameters" });
    return;
  }

  const body = rawBody as ComicPdfRequestPayload;
  const action = validatedEnvelope.data.action || "generate_pdf";

  // 0. Fast read-only server AI provider & complete-comic quota telemetry for Super Admin (never reveals secrets)
  if (action === "quota_status") {
    sendJson(res, 200, buildSafeServerQuotaStatusPayload());
    return;
  }

  // 1. Fast signed artifact re-download if browser disconnected during PDF transfer (zero AI quota burned)
  if (action === "download_cached") {
    const cached = readVerifiedSignedArtifact(
      validatedEnvelope.data.artifactId || "",
      validatedEnvelope.data.downloadToken || ""
    );
    if (!cached) {
      sendJson(res, 404, { error: "Download artifact expired or invalid signature. Please generate a fresh copy." });
      return;
    }
    sendJson(res, 200, cached);
    return;
  }

  // 2. Per-IP Rate Limiting on full comic PDF generation (preview_cover & cached downloads never exhaust PDF quota)
  if (action === "generate_pdf") {
    const clientIp = extractClientIp(req);
    const rateCheck = checkComicRateLimit(clientIp);
    if (!rateCheck.allowed) {
      res.setHeader("Retry-After", String(rateCheck.retryAfterSec));
      sendJson(res, 429, { error: sanitizeErrorMessageForClient(new Error("Too many requests (rate limit)")) });
      return;
    }
  }

  // Optional offload to dedicated Playwright Chromium worker container
  try {
    const proxied = await maybeProxyToWorker({ rawBody, req, res });
    if (proxied) return;
  } catch (proxyErr) {
    console.error("[api/generate-comic-pdf] Worker proxy error:", redactSecrets(proxyErr));
    sendJson(res, 502, { error: sanitizeErrorMessageForClient(proxyErr) });
    return;
  }

  let astrology: AstrologyDataJSON;
  try {
    astrology = await resolveAstrologyPayload(body);
  } catch (err) {
    sendJson(res, 400, { error: sanitizeErrorMessageForClient(err) });
    return;
  }

  const appBaseUrl = sanitizeSafeAppBaseUrl(validatedEnvelope.data.appBaseUrl);
  const referralHeroId =
    sanitizeFreeTextInput(validatedEnvelope.data.referralHeroId, 48).replace(/[^A-Za-z0-9_-]/g, "") ||
    crypto.randomUUID().slice(0, 12);

  const piiProfile = {
    name: astrology.user.name,
    rawName: astrology.user.rawName,
    birthDate: astrology.user.birthDate,
    birthTime: astrology.user.birthTime,
    birthPlace: astrology.user.birthPlace,
  };

  // Fast 2-page interactive preview flip (Page 1 Cover + blurred Page 2 teaser)
  if (action === "preview_cover") {
    try {
      const entropySeed = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
      const heroIdentity = deriveKundaliHeroIdentity(astrology);
      const dna = buildCharacterDNA({
        astrology,
        heroTitle: heroIdentity.heroAlias,
        sessionEntropySeed: entropySeed,
      });

      const [refs, previewScript] = await Promise.all([
        generateMasterReferenceSheets({
          dna,
          userPiiProfile: piiProfile,
        }),
        generatePartialSmokeTestScript({
          astrology,
          appBaseUrl,
          userPiiProfile: piiProfile,
        }),
      ]);

      await generateAllComicPanelImages({
        script: previewScript,
        refs,
        userPiiProfile: piiProfile,
        pageFilter: [1, 2],
      });

      const page1 = previewScript.pages.find((p) => p.pageNumber === 1);
      const page2 = previewScript.pages.find((p) => p.pageNumber === 2);
      const playwrightReady = await isPlaywrightBrowserAvailable();

      if (playwrightReady) {
        const exported = await exportComicBookPdfAndShareCard({
          script: previewScript,
          astrology,
          pageFilter: [1, 2],
          capturePageScreenshots: [1, 2],
        });

        const p1Shot = exported.pageScreenshots?.find((s) => s.pageNumber === 1)?.pngBuffer;
        const p2Shot = exported.pageScreenshots?.find((s) => s.pageNumber === 2)?.pngBuffer;

        sendJson(res, 200, {
          astrology,
          heroAvatarDataUrl: refs.heroRef.dataUrl,
          gurujiAvatarDataUrl: refs.guruRef.dataUrl,
          characterDNA: previewScript.characterDNA,
          heroTitle: previewScript.heroTitle,
          seriesTitle: previewScript.seriesTitle,
          page1CoverDataUrl: p1Shot
            ? `data:image/png;base64,${p1Shot.toString("base64")}`
            : exported.shareCardBase64,
          page2PreviewDataUrl: p2Shot ? `data:image/png;base64,${p2Shot.toString("base64")}` : "",
          page2TeaserLines: [
            page2?.chapterTitle || "",
            page2?.panels[0]?.narrationBox?.text || "",
            page2?.panels[0]?.dialogues[0]?.text || "",
            page2?.pageTurnHook || "",
          ].filter(Boolean),
          qrTargetUrl: exported.qrTargetUrl,
        });
      } else {
        sanitizeScriptLocalization7L(previewScript, astrology);
        const { qrTargetUrl } = await attachQrCodeToScript(previewScript);
        sendJson(res, 200, {
          astrology,
          heroAvatarDataUrl: refs.heroRef.dataUrl,
          gurujiAvatarDataUrl: refs.guruRef.dataUrl,
          characterDNA: previewScript.characterDNA,
          heroTitle: previewScript.heroTitle,
          seriesTitle: previewScript.seriesTitle,
          page1CoverDataUrl: page1?.panels[0]?.artImageDataUrl || refs.heroRef.dataUrl,
          page2PreviewDataUrl: page2?.panels[0]?.artImageDataUrl || refs.guruRef.dataUrl,
          page2TeaserLines: [
            page2?.chapterTitle || "",
            page2?.panels[0]?.narrationBox?.text || "",
            page2?.panels[0]?.dialogues[0]?.text || "",
            page2?.pageTurnHook || "",
          ].filter(Boolean),
          qrTargetUrl,
        });
      }
    } catch (err) {
      const fp = anonymousRunFingerprint(`${Date.now()}`);
      console.error(`[api/generate-comic-pdf] preview_cover failed (run=${fp}):`, redactSecrets(err));
      sendJson(res, 503, { error: sanitizeErrorMessageForClient(err) });
    }
    return;
  }

  // Full 37-page generation & PDF/WhatsApp export (SSE stream by default)
  const useSse = body.stream !== false && !String(req.headers.accept || "").includes("application/json+nosse");

  if (useSse) {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    (res as ServerResponse & { flushHeaders?: () => void }).flushHeaders?.();
  }

  const emit = (stage: string, payload: Record<string, unknown>) => {
    if (useSse) {
      writeSseEvent(res, stage === "complete" ? "complete" : stage === "error" ? "error" : "stage", {
        stage,
        ...payload,
      });
    }
  };

  const requestStartedAt = Date.now();
  const isServerlessRuntime = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

  try {
    const peakYear = [...astrology.analysis.fiveYearForecast].sort((a, b) => b.score - a.score)[0];

    emit("astrology", {
      lagna: astrology.kundali.lagna,
      rashi: astrology.kundali.chandraRashi,
      nakshatra: astrology.kundali.nakshatra,
      activeDasha: `${astrology.timing.dashaTimeline.currentMahadasha.localizedPlanet} • ${astrology.timing.dashaTimeline.currentBhukti.localizedPlanet}`,
      peakYearScore: peakYear ? `${peakYear.year} (${peakYear.score}%)` : "85%",
      message: `${astrology.kundali.lagna} • ${astrology.kundali.nakshatra}`,
    });

    const initialSeed = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
    const heroIdentity = deriveKundaliHeroIdentity(astrology);
    const dna = buildCharacterDNA({
      astrology,
      heroTitle: heroIdentity.heroAlias,
      sessionEntropySeed: initialSeed,
    });

    const refs = await generateMasterReferenceSheets({
      dna,
      userPiiProfile: piiProfile,
    });

    emit("avatar", {
      heroAvatarDataUrl: refs.heroRef.dataUrl,
      gurujiAvatarDataUrl: refs.guruRef.dataUrl,
      characterDNA: dna,
      heroTitle: heroIdentity.combinedDisplay,
      message: "Forging Hero Visual DNA...",
    });

    const collectedQuestions: string[] = [];
    const collectedHooks: string[] = [];
    let activeStoryProviderId = "gemini:free-text";

    const targetEditionPages = resolveComicEditionPages(body.editionPages, body.pageFilter);
    const totalExpectedChapters = targetEditionPages === 24 ? 11 : 18;
    const script = body.fastSmokeMode
      ? await generatePartialSmokeTestScript({
          astrology,
          appBaseUrl,
          userPiiProfile: piiProfile,
          editionPages: targetEditionPages,
          pageFilter: body.pageFilter,
        })
      : await generateStoryboardScript({
          astrology,
          appBaseUrl,
          referralHeroId,
          userPiiProfile: piiProfile,
          editionPages: targetEditionPages,
          pageFilter: body.pageFilter,
          onStoryBibleReady: (bibleInfo) => {
            if (bibleInfo.providerId) activeStoryProviderId = bibleInfo.providerId;
            emit("story_bible", {
              ...bibleInfo,
              message: bibleInfo.logline,
            });
          },
          onActScreenplayComplete: (actInfo) => {
            emit("screenplay", {
              ...actInfo,
              message: `Directing ${actInfo.actTitle} (${actInfo.scenesWritten}/${actInfo.totalScenes} scenes)...`,
            });
          },
          onBatchComplete: (batch) => {
            for (const ch of batch.chapters) {
              if (ch.heroQuestion) collectedQuestions.push(ch.heroQuestion);
              if (ch.pageTurnHook) collectedHooks.push(ch.pageTurnHook);
            }
            emit("storyboard", {
              completedChapters: collectedQuestions.length,
              totalChapters: totalExpectedChapters,
              batchNumber: batch.batchNumber,
              totalBatches: batch.totalBatches,
              heroQuestions: batch.chapters.map((c) => c.heroQuestion),
              cliffhangers: batch.chapters.map((c) => c.pageTurnHook),
              chapterTitles: batch.chapters.map((c) => c.chapterTitle),
              message: `Scripting Scene ${collectedQuestions.length}/${totalExpectedChapters} in native idiom...`,
            });
          },
        });

    if (body.fastSmokeMode) {
      const p2 = script.pages.find((p) => p.pageNumber === 2);
      emit("storyboard", {
        completedChapters: totalExpectedChapters,
        totalChapters: totalExpectedChapters,
        batchNumber: 1,
        totalBatches: 1,
        heroQuestions: [p2?.panels[0]?.dialogues[0]?.text || ""].filter(Boolean),
        cliffhangers: [p2?.pageTurnHook || ""].filter(Boolean),
        chapterTitles: [p2?.chapterTitle || ""].filter(Boolean),
        message: "Animating Active Planetary Transits...",
      });
    }

    const panelSummary = await generateAllComicPanelImages({
      script,
      refs,
      userPiiProfile: piiProfile,
      pageFilter: body.pageFilter,
      maxHordeWaitMs: isServerlessRuntime ? 8_000 : undefined,
      deadlineAtMs: isServerlessRuntime ? requestStartedAt + 210_000 : undefined,
      onPanelComplete: (progress) => {
        const totalTargetPages = body.pageFilter ? body.pageFilter.length : script.pages.length;
        emit("inking", {
          completedPanels: progress.completedPanels,
          totalPanels: progress.totalPanels,
          currentPageNumber: progress.currentPageNumber,
          panelId: progress.panelId,
          previewDataUrl: progress.previewDataUrl,
          activeGraha: progress.activeGraha || null,
          storyBeat: progress.storyBeat || "",
          message: buildLocalizedInkingProgressMessage({
            lang: astrology.user.language,
            pageNumber: progress.currentPageNumber,
            totalPages: totalTargetPages,
            activeGraha: progress.activeGraha,
            storyBeat: progress.storyBeat,
          }),
        });
      },
    });

    const playwrightReady = await isPlaywrightBrowserAvailable();
    const bindingMsg = playwrightReady
      ? `Running Zero-Overlap Layout Guard & exporting 300-DPI A4 Collector's PDF (${astrology.user.language.toUpperCase()})...`
      : `Preparing ${script.pages.length}-Page Illustrated Collector's Edition & QR Bundle (${astrology.user.language.toUpperCase()})...`;
    emit("binding", { message: bindingMsg });
    emit("packaging", { message: bindingMsg });

    const choreographyAudit = auditChoreographerCompliance(script.pages);
    const purityAudit = auditScriptPurity7L(script);

    if (playwrightReady) {
      const exported = await exportComicBookPdfAndShareCard({
        script,
        astrology,
        pageFilter: body.pageFilter,
        capturePageScreenshots: [1, 2],
      });

      const p1Shot = exported.pageScreenshots?.find((s) => s.pageNumber === 1)?.pngBuffer;
      const p2Shot = exported.pageScreenshots?.find((s) => s.pageNumber === 2)?.pngBuffer;
      const page2 = script.pages.find((p) => p.pageNumber === 2);

      const basePayload: CachedComicArtifactPayload = {
        stage: "complete",
        renderMode: "server_playwright",
        pdfBase64: exported.pdfBuffer.toString("base64"),
        pdfSizeBytes: exported.pdfSizeBytes,
        shareCardBase64: exported.shareCardBase64,
        shareCardSizeBytes: exported.shareCardSizeBytes,
        qrTargetUrl: exported.qrTargetUrl,
        qrDataUrl: exported.qrDataUrl,
        pageCount: exported.pageCount,
        generationMs: exported.generationMs,
        imageModelUsed: panelSummary.imageModelUsed,
        uniquenessAudit: panelSummary.uniquenessAudit,
        choreographyAudit,
        purityAudit,
        layoutGuard: exported.layoutGuard,
        scriptMetadata: {
          scriptId: script.scriptId,
          seriesTitle: script.seriesTitle,
          heroTitle: script.heroTitle,
          heroName: script.heroName,
          language: script.language,
          coverAvatarDataUrl: refs.heroRef.dataUrl,
          gurujiAvatarDataUrl: refs.guruRef.dataUrl,
          page1CoverDataUrl: p1Shot
            ? `data:image/png;base64,${p1Shot.toString("base64")}`
            : exported.shareCardBase64,
          page2PreviewDataUrl: p2Shot ? `data:image/png;base64,${p2Shot.toString("base64")}` : "",
          page2TeaserLines: [
            page2?.chapterTitle || "",
            page2?.panels[0]?.narrationBox?.text || "",
            page2?.pageTurnHook || "",
          ].filter(Boolean),
        },
      };

      const artifactGrant = saveSignedArtifact(basePayload);
      if (!body.fastSmokeMode && !body.pageFilter?.length) {
        recordServerCompletedComicBook(panelSummary.imageModelUsed, activeStoryProviderId);
      }
      const completionPayload = {
        ...basePayload,
        artifactId: artifactGrant.artifactId,
        downloadToken: artifactGrant.downloadToken,
      };

      if (useSse) {
        writeSseEvent(res, "complete", completionPayload);
        res.end();
      } else {
        sendJson(res, 200, completionPayload);
      }
      return;
    }

    // Serverless fallback when Playwright Chromium is not installed (e.g., Vercel Hobby/Pro without worker):
    // Send lightweight script JSON + QR DataURL so the user's browser renders the exact 37-page A4 PDF
    // using the panel images already streamed in `inking` SSE events.
    sanitizeScriptLocalization7L(script, astrology);
    const { scriptWithQr, qrTargetUrl, qrDataUrl } = await attachQrCodeToScript(script);
    const page1 = scriptWithQr.pages.find((p) => p.pageNumber === 1);
    const page2 = scriptWithQr.pages.find((p) => p.pageNumber === 2);
    const renderedPageCount =
      body.pageFilter && body.pageFilter.length > 0
        ? scriptWithQr.pages.filter((p) => body.pageFilter!.includes(p.pageNumber)).length
        : scriptWithQr.pages.length;

    const clientRenderPayload = {
      stage: "complete" as const,
      renderMode: "client_dom_pdf" as const,
      pdfBase64: "",
      pdfSizeBytes: 0,
      shareCardBase64: page1?.panels[0]?.artImageDataUrl || refs.heroRef.dataUrl,
      shareCardSizeBytes: 0,
      qrTargetUrl,
      qrDataUrl,
      pageCount: renderedPageCount,
      generationMs: Date.now() - requestStartedAt,
      imageModelUsed: panelSummary.imageModelUsed,
      uniquenessAudit: panelSummary.uniquenessAudit,
      choreographyAudit,
      purityAudit,
      clientRenderScript: useSse ? stripPanelArtForClientTransport(scriptWithQr) : scriptWithQr,
      clientRenderAstrology: astrology,
      scriptMetadata: {
        scriptId: scriptWithQr.scriptId,
        seriesTitle: scriptWithQr.seriesTitle,
        heroTitle: scriptWithQr.heroTitle,
        heroName: scriptWithQr.heroName,
        language: scriptWithQr.language,
        coverAvatarDataUrl: refs.heroRef.dataUrl,
        gurujiAvatarDataUrl: refs.guruRef.dataUrl,
        page1CoverDataUrl: page1?.panels[0]?.artImageDataUrl || refs.heroRef.dataUrl,
        page2PreviewDataUrl: page2?.panels[0]?.artImageDataUrl || refs.guruRef.dataUrl,
        page2TeaserLines: [
          page2?.chapterTitle || "",
          page2?.panels[0]?.narrationBox?.text || "",
          page2?.pageTurnHook || "",
        ].filter(Boolean),
      },
    };

    if (!body.fastSmokeMode && !body.pageFilter?.length) {
      recordServerCompletedComicBook(panelSummary.imageModelUsed, activeStoryProviderId);
    }

    if (useSse) {
      writeSseEvent(res, "complete", clientRenderPayload);
      res.end();
    } else {
      sendJson(res, 200, clientRenderPayload);
    }
  } catch (err) {
    const fp = anonymousRunFingerprint(`${Date.now()}`);
    console.error(`[api/generate-comic-pdf] Pipeline error (run=${fp}):`, redactSecrets(err));
    const safeError = sanitizeErrorMessageForClient(err);
    if (useSse) {
      writeSseEvent(res, "error", { stage: "error", error: safeError });
      res.end();
    } else {
      sendJson(res, 503, { error: safeError });
    }
  }
}
