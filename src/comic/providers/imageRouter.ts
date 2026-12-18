import crypto from "node:crypto";
import { GoogleGenAI } from "@google/genai";
import { LOCKED_MASTER_ART_STYLE_PROMPT } from "../characterDna";
import type { CharacterDNA } from "../schemas";
import { redactSecrets, scrubPIIForImagePrompt, type UserPiiProfile } from "../security/piiScrubber";
import {
  isLocalhostUrl,
  readBoundedResponseBuffer,
  safeProviderFetch,
  sanitizeUntrustedImageBuffer,
} from "../security/safeFetch";
import {
  classifyProviderFailure,
  isProviderCircuitOpen,
  recordProviderSuccess,
  tripProviderCircuit,
} from "./circuitBreaker";
import {
  renderOpenStudioComicPanel,
  type OpenStudioFallbackContext,
} from "./openStudioFallbackRenderer";

export type ImageProviderId =
  | "local:image-api"
  | "cloudflare:flux-1-schnell"
  | "cloudflare:lucid-origin"
  | "gemini:image"
  | "huggingface:flux-1-schnell"
  | "aihorde:community"
  | "internal:open-studio";

export interface ImageGenerationRequest {
  prompt: string;
  targetWidth: number;
  targetHeight: number;
  aspectRatio?: "1:1" | "3:4" | "4:3" | "16:9" | "9:16";
  seedOffset?: number;
  characterDna?: CharacterDNA;
  userPiiProfile?: UserPiiProfile;
  referenceImages?: Array<{ buffer: Buffer; mimeType: string }>;
  apiKey?: string;
  hfToken?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
  pollIntervalMs?: number;
  maxHordeWaitMs?: number;
  preferGeminiFirst?: boolean;
  skipExternalProviders?: boolean;
  deadlineAtMs?: number;
  fallbackContext?: OpenStudioFallbackContext;
}

export interface ImageGenerationResult {
  buffer: Buffer;
  providerId: ImageProviderId;
  modelUsed: string;
  failoverTrace: string[];
}

function stableHashInt(text: string): number {
  const hex = crypto.createHash("sha256").update(text).digest("hex").slice(0, 8);
  return Number.parseInt(hex, 16) % 2_000_000_000;
}

/**
 * Generates a deterministic character visual continuity lock block strictly from `age` & `gender`
 * so text-to-image models (FLUX.1-schnell / SDXL / AI Horde) maintain visual identity across all 37 pages
 * without attaching reference image bytes or leaking PII.
 */
export function buildLockedCharacterVisualBlock(
  dna: CharacterDNA,
  options?: { includeGuruji?: boolean }
): string {
  const baseSeed = stableHashInt(`${dna.sessionEntropySeed}|${dna.ageBracket}|${dna.gender}`);
  const includeGuruji = options?.includeGuruji ?? true;
  const parts = [
    `Hero visual DNA (Seed #${baseSeed}): ${dna.heroVisualDescription} Key traits: ${dna.facialFeatures}. Fixed wardrobe: ${dna.wardrobeSpec}.`,
  ];
  if (includeGuruji) {
    parts.push(`Mentor Guruji visual DNA: ${dna.gurujiVisualDescription}`);
  }
  parts.push(`Style lock: ${LOCKED_MASTER_ART_STYLE_PROMPT}`);
  return parts.join(" ");
}

function extractStatusFromError(err: unknown): number | undefined {
  if (err && typeof err === "object" && "status" in err && typeof (err as { status: unknown }).status === "number") {
    return (err as { status: number }).status;
  }
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/\b(400|401|402|403|404|408|429|500|502|503|504)\b/);
  return match ? Number.parseInt(match[1]!, 10) : undefined;
}

async function generateViaLocalEndpoint(params: {
  prompt: string;
  targetWidth: number;
  targetHeight: number;
  seed: number;
  fetchImpl?: typeof fetch;
}): Promise<Buffer> {
  if (process.env.ALLOW_LOCAL_AI !== "true") {
    throw new Error("Local AI endpoint disabled (ALLOW_LOCAL_AI !== 'true')");
  }
  const baseUrlRaw = (process.env.LOCAL_IMAGE_API_URL || "").trim();
  if (!baseUrlRaw) {
    throw new Error("LOCAL_IMAGE_API_URL not configured");
  }
  const parsed = new URL(baseUrlRaw);
  if (!isLocalhostUrl(parsed)) {
    throw new Error("SSRF Guard: LOCAL_IMAGE_API_URL must strictly target 127.0.0.1 or localhost");
  }

  const endpoint = `${baseUrlRaw.replace(/\/+$/, "")}/sdapi/v1/txt2img`;
  const res = await safeProviderFetch(endpoint, {
    method: "POST",
    allowLocalAi: true,
    timeoutMs: 30_000,
    fetchImpl: params.fetchImpl,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: params.prompt.slice(0, 1400),
      width: 512,
      height: 512,
      steps: 8,
      seed: params.seed,
    }),
  });

  if (!res.ok) {
    throw Object.assign(new Error(`Local image HTTP ${res.status}`), { status: res.status });
  }
  const payload = (await res.json()) as { images?: string[]; image?: string; data?: Array<{ b64_json?: string }> };
  const b64 = payload.images?.[0] || payload.image || payload.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("Local image endpoint returned no base64 image");
  }
  const rawBuf = Buffer.from(b64.replace(/^data:image\/[^;]+;base64,/, ""), "base64");
  return sanitizeUntrustedImageBuffer({
    rawBuffer: rawBuf,
    targetWidth: params.targetWidth,
    targetHeight: params.targetHeight,
  });
}

async function generateViaCloudflareModel(params: {
  model: "@cf/black-forest-labs/flux-1-schnell" | "@cf/leonardo/lucid-origin";
  prompt: string;
  aspectRatio?: "1:1" | "3:4" | "4:3" | "16:9" | "9:16";
  targetWidth: number;
  targetHeight: number;
  seed: number;
  fetchImpl?: typeof fetch;
}): Promise<Buffer> {
  const accountId = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  const token = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
  if (!accountId || !token) {
    throw Object.assign(new Error("Cloudflare Workers AI credentials not configured"), { status: 401 });
  }

  const aspectCue =
    params.aspectRatio === "16:9"
      ? "Wide 16:9 cinematic panel framing. "
      : params.aspectRatio === "3:4" || params.aspectRatio === "9:16"
        ? "Vertical portrait panel framing. "
        : "";
  const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${params.model}`;
  const isFlux = params.model.includes("flux-1-schnell");
  // Workers AI `@cf/black-forest-labs/flux-1-schnell` rejects extra properties (`num_steps`, `width`, `height`, `seed`).
  const cfPrompt = `${aspectCue}${params.prompt}`.slice(0, 1850);
  const payload = isFlux
    ? {
        prompt: cfPrompt,
        steps: 4,
      }
    : {
        prompt: cfPrompt,
        steps: 10,
      };

  const res = await safeProviderFetch(url, {
    method: "POST",
    timeoutMs: 28_000,
    fetchImpl: params.fetchImpl,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw Object.assign(new Error(`Cloudflare ${params.model} HTTP ${res.status}: ${redactSecrets(errText).slice(0, 180)}`), {
      status: res.status,
    });
  }

  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  let rawBuf: Buffer;
  if (contentType.includes("application/json")) {
    const json = (await res.json()) as { result?: { image?: string }; success?: boolean; errors?: unknown[] };
    const b64 = json.result?.image;
    if (!b64) {
      throw new Error(`Cloudflare ${params.model} returned empty result.image`);
    }
    rawBuf = Buffer.from(b64, "base64");
  } else {
    rawBuf = await readBoundedResponseBuffer(res);
  }

  return sanitizeUntrustedImageBuffer({
    rawBuffer: rawBuf,
    targetWidth: params.targetWidth,
    targetHeight: params.targetHeight,
    format: "jpeg",
    quality: 85,
    sharpen: true,
  });
}

async function generateViaGeminiImage(params: {
  prompt: string;
  aspectRatio?: "1:1" | "3:4" | "4:3" | "16:9" | "9:16";
  targetWidth: number;
  targetHeight: number;
  referenceImages?: Array<{ buffer: Buffer; mimeType: string }>;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
}): Promise<{ buffer: Buffer; modelUsed: string }> {
  const activeKey = (params.apiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
  const ai = params.geminiClientOverride !== undefined
    ? params.geminiClientOverride
    : activeKey.length > 10
      ? new GoogleGenAI({ apiKey: activeKey })
      : null;

  if (!ai) {
    throw Object.assign(new Error("GEMINI_API_KEY not configured for Gemini Image"), { status: 401 });
  }

  const models = Array.from(
    new Set(
      [
        process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-lite-image",
        "gemini-3-pro-image",
      ].filter(Boolean)
    )
  );

  let lastErr: unknown;
  for (const model of models) {
    try {
      const contents: Array<string | { inlineData: { data: string; mimeType: string } }> = [];
      if (params.referenceImages && params.referenceImages.length > 0) {
        for (const ref of params.referenceImages) {
          contents.push({
            inlineData: {
              data: ref.buffer.toString("base64"),
              mimeType: ref.mimeType,
            },
          });
        }
      }
      contents.push(params.prompt);

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseModalities: ["IMAGE"],
          ...(params.aspectRatio ? { imageConfig: { aspectRatio: params.aspectRatio } } : {}),
        },
      });
      const parts = response.candidates?.[0]?.content?.parts || [];
      const imagePart = parts.find((p) => p.inlineData?.data);
      if (!imagePart?.inlineData?.data) {
        throw new Error(`Gemini ${model} returned no inlineData image`);
      }
      const rawBuf = Buffer.from(imagePart.inlineData.data, "base64");
      const cleanBuf = await sanitizeUntrustedImageBuffer({
        rawBuffer: rawBuf,
        targetWidth: params.targetWidth,
        targetHeight: params.targetHeight,
        format: "jpeg",
        quality: 86,
        sharpen: false,
      });
      return { buffer: cleanBuf, modelUsed: model };
    } catch (err) {
      lastErr = err;
      const status = extractStatusFromError(err);
      const cls = classifyProviderFailure(status, err instanceof Error ? err.message : String(err));
      if (cls.classification === "limit_zero_21h" || status === 401 || status === 402 || status === 403) {
        // Trip immediately—zero retry loop on limit: 0
        throw Object.assign(new Error(redactSecrets(err instanceof Error ? err.message : String(err))), {
          status: status || 429,
        });
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Gemini image generation failed");
}

async function generateViaHuggingFaceRouter(params: {
  prompt: string;
  targetWidth: number;
  targetHeight: number;
  hfToken?: string;
  fetchImpl?: typeof fetch;
}): Promise<{ buffer: Buffer; modelUsed: string }> {
  const token = (params.hfToken || process.env.HF_TOKEN || process.env.VITE_HF_API_KEY || "").trim();
  if (token.length < 10) {
    throw Object.assign(new Error("HF_TOKEN not configured"), { status: 401 });
  }
  const model = process.env.HF_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell";
  const url = `https://router.huggingface.co/hf-inference/models/${model}`;

  const res = await safeProviderFetch(url, {
    method: "POST",
    timeoutMs: 28_000,
    fetchImpl: params.fetchImpl,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ inputs: params.prompt.slice(0, 950) }),
  });

  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    throw Object.assign(new Error(`Hugging Face Router HTTP ${res.status}: ${redactSecrets(errTxt).slice(0, 180)}`), {
      status: res.status,
    });
  }

  const rawBuf = await readBoundedResponseBuffer(res);
  const buffer = await sanitizeUntrustedImageBuffer({
    rawBuffer: rawBuf,
    targetWidth: params.targetWidth,
    targetHeight: params.targetHeight,
    format: "jpeg",
    quality: 85,
    sharpen: true,
  });
  return { buffer, modelUsed: model };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateViaAiHorde(params: {
  prompt: string;
  targetWidth: number;
  targetHeight: number;
  fetchImpl?: typeof fetch;
  pollIntervalMs?: number;
  maxHordeWaitMs?: number;
}): Promise<{ buffer: Buffer; modelUsed: string }> {
  const apiKey = (process.env.AI_HORDE_API_KEY || "0000000000").trim() || "0000000000";
  const pollInterval = params.pollIntervalMs ?? 2500;
  const maxWaitMs = params.maxHordeWaitMs ?? 45_000;
  const headers = {
    "Content-Type": "application/json",
    apikey: apiKey,
    "Client-Agent": "BaggonaComicEngine:1.0:server",
  };

  const submitRes = await safeProviderFetch("https://aihorde.net/api/v2/generate/async", {
    method: "POST",
    timeoutMs: 25_000,
    fetchImpl: params.fetchImpl,
    headers,
    body: JSON.stringify({
      prompt: params.prompt.slice(0, 950),
      params: {
        width: 512,
        height: 512,
        steps: 4,
        n: 1,
        sampler_name: "k_euler",
        cfg_scale: 1,
      },
      models: ["Flat-2D Animerge", "Rev Animated", "SDXL 1.0", "Flux.1-Schnell fp8 (Compact)"],
      nsfw: false,
      censor_nsfw: true,
      r2: true,
    }),
  });

  if (!submitRes.ok) {
    const errText = await submitRes.text().catch(() => "");
    throw Object.assign(new Error(`AI Horde submit HTTP ${submitRes.status}: ${redactSecrets(errText).slice(0, 160)}`), {
      status: submitRes.status,
    });
  }

  const submitted = (await submitRes.json()) as { id?: string };
  const jobId = submitted.id;
  if (!jobId) {
    throw new Error("AI Horde returned no async job ID");
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < maxWaitMs) {
    const checkRes = await safeProviderFetch(`https://aihorde.net/api/v2/generate/check/${encodeURIComponent(jobId)}`, {
      method: "GET",
      timeoutMs: 15_000,
      fetchImpl: params.fetchImpl,
      headers: { "Client-Agent": "BaggonaComicEngine:1.0:server" },
    });
    if (!checkRes.ok) {
      throw Object.assign(new Error(`AI Horde check HTTP ${checkRes.status}`), { status: checkRes.status });
    }
    const statusJson = (await checkRes.json()) as {
      done?: boolean;
      faulted?: boolean;
      wait_time?: number;
      is_possible?: boolean;
    };
    if (statusJson.faulted) {
      throw new Error("AI Horde generation faulted");
    }
    if (statusJson.is_possible === false) {
      throw new Error("AI Horde generation impossible with current workers");
    }
    if (typeof statusJson.wait_time === "number" && statusJson.wait_time > 90 && Date.now() - startedAt >= 1500) {
      throw new Error(`AI Horde queue wait time (${statusJson.wait_time}s) exceeds interactive threshold`);
    }
    if (statusJson.done) {
      break;
    }
    await sleep(pollInterval);
  }

  const finalRes = await safeProviderFetch(`https://aihorde.net/api/v2/generate/status/${encodeURIComponent(jobId)}`, {
    method: "GET",
    timeoutMs: 25_000,
    fetchImpl: params.fetchImpl,
    headers: { "Client-Agent": "BaggonaComicEngine:1.0:server" },
  });
  if (!finalRes.ok) {
    throw Object.assign(new Error(`AI Horde status HTTP ${finalRes.status}`), { status: finalRes.status });
  }
  const finalJson = (await finalRes.json()) as {
    done?: boolean;
    generations?: Array<{ img?: string; model?: string; censored?: boolean }>;
  };
  const gen = finalJson.generations?.[0];
  if (!finalJson.done || !gen?.img || gen.censored) {
    throw new Error("AI Horde did not complete valid image generation within 45s timeout");
  }

  let rawBuf: Buffer;
  if (gen.img.startsWith("https://")) {
    const imgRes = await safeProviderFetch(gen.img, {
      method: "GET",
      allowR2Download: true,
      timeoutMs: 25_000,
      fetchImpl: params.fetchImpl,
    });
    if (!imgRes.ok) {
      throw Object.assign(new Error(`AI Horde R2 download HTTP ${imgRes.status}`), { status: imgRes.status });
    }
    rawBuf = await readBoundedResponseBuffer(imgRes);
  } else {
    rawBuf = Buffer.from(gen.img.replace(/^data:image\/[^;]+;base64,/, ""), "base64");
  }

  const buffer = await sanitizeUntrustedImageBuffer({
    rawBuffer: rawBuf,
    targetWidth: params.targetWidth,
    targetHeight: params.targetHeight,
    format: "jpeg",
    quality: 85,
    sharpen: true,
  });
  return { buffer, modelUsed: gen.model || "Flux.1-Schnell fp8 (Compact)" };
}

/**
 * Multi-Provider Image Failover Router with instant Circuit Breakers (<50ms skip on OPEN breakers):
 * Tier 1: Local Zero-Cost (if ALLOW_LOCAL_AI=true)
 * Tier 2: Cloudflare Workers AI Free (@cf/black-forest-labs/flux-1-schnell -> SDXL)
 * Tier 3: Optional Gemini Image (if GEMINI_IMAGE_ENABLED=true) -> HF Inference Router
 * Tier 4: AI Horde Open Volunteer GPU Network (strictly PII-scrubbed)
 */
let _loggedImageDiag = false;

export function getImageProviderStartupDiagnostics(): {
  cloudflareConfigured: boolean;
  huggingfaceConfigured: boolean;
  geminiImageEnabled: boolean;
  missingPrimaryVars: string[];
  warningMessage: string | null;
} {
  const missingPrimaryVars: string[] = [];
  if (!process.env.CLOUDFLARE_ACCOUNT_ID?.trim()) missingPrimaryVars.push("CLOUDFLARE_ACCOUNT_ID");
  if (!process.env.CLOUDFLARE_API_TOKEN?.trim()) missingPrimaryVars.push("CLOUDFLARE_API_TOKEN");

  const cloudflareConfigured = missingPrimaryVars.length === 0;
  const huggingfaceConfigured =
    Boolean((process.env.HF_TOKEN || process.env.VITE_HF_API_KEY || "").trim().length >= 10);
  const geminiImageEnabled = process.env.GEMINI_IMAGE_ENABLED === "true";

  const warningMessage = !cloudflareConfigured
    ? `[imageRouter] PRIMARY FREE AI IMAGE PROVIDER UNCONFIGURED — missing env var(s): ${missingPrimaryVars.join(", ")}. ${
        huggingfaceConfigured
          ? "Using backup HF/AI Horde providers; configure Cloudflare Workers AI (10k free Neurons/day) for fastest unified comic generation."
          : "Configure CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (or HF_TOKEN) so panels render fresh AI artwork instead of offline painted fallback."
      }`
    : null;

  return {
    cloudflareConfigured,
    huggingfaceConfigured,
    geminiImageEnabled,
    missingPrimaryVars,
    warningMessage,
  };
}

export function logImageProviderDiagnosticsOnce(): void {
  if (_loggedImageDiag) return;
  _loggedImageDiag = true;
  const diag = getImageProviderStartupDiagnostics();
  if (diag.warningMessage && process.env.NODE_ENV !== "test" && !process.env.VITEST) {
    console.warn(diag.warningMessage);
  }
}

export function redactImageRouterWarningForTest(): void {
  _loggedImageDiag = false;
}

export async function generateImageWithFailover(req: ImageGenerationRequest): Promise<ImageGenerationResult> {
  if (!req.skipExternalProviders) {
    logImageProviderDiagnosticsOnce();
  }
  const includeGuruji =
    Boolean(req.referenceImages && req.referenceImages.length > 1) ||
    /\b(guruji|guru|sage|mentor|acharya|seer)\b/i.test(req.prompt);
  const comicFramingLead =
    "2D Indian graphic novel comic book illustration, clean dark ink linework and warm cel-shaded watercolor coloring, medium-wide shot with characters strictly in the lower 65% and open atmospheric sky in upper 35% negative space (never close-up photography).";
  const dnaSuffix = req.characterDna
    ? ` ${buildLockedCharacterVisualBlock(req.characterDna, { includeGuruji })}`
    : "";
  const sanitizedPrompt = scrubPIIForImagePrompt(`${comicFramingLead} ${req.prompt}${dnaSuffix}`, req.userPiiProfile);
  const seedBase = req.characterDna
    ? stableHashInt(`${req.characterDna.sessionEntropySeed}|${req.characterDna.gender}`)
    : stableHashInt(sanitizedPrompt);
  const seed = Math.abs((seedBase + (req.seedOffset || 0) * 97) % 2_000_000_000);

  const trace: string[] = [];

  const attemptOrder: ImageProviderId[] = req.preferGeminiFirst
    ? [
        "local:image-api",
        "gemini:image",
        "cloudflare:flux-1-schnell",
        "cloudflare:lucid-origin",
        "huggingface:flux-1-schnell",
        "aihorde:community",
        "internal:open-studio",
      ]
    : [
        "local:image-api",
        "cloudflare:flux-1-schnell",
        "cloudflare:lucid-origin",
        "gemini:image",
        "huggingface:flux-1-schnell",
        "aihorde:community",
        "internal:open-studio",
      ];

  for (const providerId of attemptOrder) {
    const deadlineExceeded = Boolean(req.deadlineAtMs && Date.now() >= req.deadlineAtMs);
    if ((req.skipExternalProviders || deadlineExceeded) && providerId !== "internal:open-studio") {
      trace.push(`${providerId}:deadline_skip`);
      continue;
    }
    // Tier configuration gates (skip cleanly without error noise when unconfigured)
    if (providerId === "local:image-api") {
      if (process.env.ALLOW_LOCAL_AI !== "true" || !process.env.LOCAL_IMAGE_API_URL?.trim()) {
        trace.push(`${providerId}:unconfigured`);
        continue;
      }
    }
    if (providerId.startsWith("cloudflare:")) {
      if (!process.env.CLOUDFLARE_ACCOUNT_ID?.trim() || !process.env.CLOUDFLARE_API_TOKEN?.trim()) {
        trace.push(`${providerId}:unconfigured`);
        continue;
      }
    }
    if (providerId === "gemini:image") {
      const enabled = process.env.GEMINI_IMAGE_ENABLED === "true" || Boolean(req.geminiClientOverride);
      const hasKey =
        Boolean((req.apiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim()) ||
        Boolean(req.geminiClientOverride);
      if (!enabled || !hasKey) {
        trace.push(`${providerId}:disabled`);
        continue;
      }
    }
    if (providerId === "huggingface:flux-1-schnell") {
      if (!((req.hfToken || process.env.HF_TOKEN || process.env.VITE_HF_API_KEY || "").trim().length >= 10)) {
        trace.push(`${providerId}:unconfigured`);
        continue;
      }
    }

    if (providerId === "internal:open-studio") {
      if (process.env.DISABLE_INTERNAL_FALLBACK === "true") {
        trace.push(`${providerId}:disabled`);
        continue;
      }
      const rendered = await renderOpenStudioComicPanel({
        targetWidth: req.targetWidth,
        targetHeight: req.targetHeight,
        seedOffset: req.seedOffset,
        fallbackContext: {
          ageYears: req.characterDna?.ageYears,
          gender: req.characterDna?.gender,
          sessionEntropySeed: req.characterDna?.sessionEntropySeed,
          seedOffset: req.seedOffset,
          ...req.fallbackContext,
        },
      });
      return {
        buffer: rendered.buffer,
        providerId,
        modelUsed: rendered.modelUsed,
        failoverTrace: [...trace, `${providerId}:ok`],
      };
    }

    if (isProviderCircuitOpen(providerId)) {
      trace.push(`${providerId}:circuit_open`);
      continue;
    }

    const executeProviderAttempt = async (): Promise<ImageGenerationResult> => {
      if (providerId === "local:image-api") {
        const buffer = await generateViaLocalEndpoint({
          prompt: sanitizedPrompt,
          targetWidth: req.targetWidth,
          targetHeight: req.targetHeight,
          seed,
          fetchImpl: req.fetchImpl,
        });
        return { buffer, providerId, modelUsed: "local-sd", failoverTrace: [...trace, `${providerId}:ok`] };
      }

      if (providerId === "cloudflare:flux-1-schnell" || providerId === "cloudflare:lucid-origin") {
        const model =
          providerId === "cloudflare:flux-1-schnell"
            ? "@cf/black-forest-labs/flux-1-schnell"
            : "@cf/leonardo/lucid-origin";
        const buffer = await generateViaCloudflareModel({
          model,
          prompt: sanitizedPrompt,
          aspectRatio: req.aspectRatio,
          targetWidth: req.targetWidth,
          targetHeight: req.targetHeight,
          seed,
          fetchImpl: req.fetchImpl,
        });
        return { buffer, providerId, modelUsed: model, failoverTrace: [...trace, `${providerId}:ok`] };
      }

      if (providerId === "gemini:image") {
        const gen = await generateViaGeminiImage({
          prompt: sanitizedPrompt,
          aspectRatio: req.aspectRatio,
          targetWidth: req.targetWidth,
          targetHeight: req.targetHeight,
          referenceImages: req.referenceImages,
          apiKey: req.apiKey,
          geminiClientOverride: req.geminiClientOverride,
        });
        return { buffer: gen.buffer, providerId, modelUsed: gen.modelUsed, failoverTrace: [...trace, `${providerId}:ok`] };
      }

      if (providerId === "huggingface:flux-1-schnell") {
        const gen = await generateViaHuggingFaceRouter({
          prompt: sanitizedPrompt,
          targetWidth: req.targetWidth,
          targetHeight: req.targetHeight,
          hfToken: req.hfToken,
          fetchImpl: req.fetchImpl,
        });
        return { buffer: gen.buffer, providerId, modelUsed: gen.modelUsed, failoverTrace: [...trace, `${providerId}:ok`] };
      }

      const gen = await generateViaAiHorde({
        prompt: sanitizedPrompt,
        targetWidth: req.targetWidth,
        targetHeight: req.targetHeight,
        fetchImpl: req.fetchImpl,
        pollIntervalMs: req.pollIntervalMs,
        maxHordeWaitMs: req.maxHordeWaitMs,
      });
      return { buffer: gen.buffer, providerId, modelUsed: gen.modelUsed, failoverTrace: [...trace, `${providerId}:ok`] };
    };

    try {
      const success = await executeProviderAttempt();
      recordProviderSuccess(providerId);
      return success;
    } catch (err) {
      const status = extractStatusFromError(err);
      const rawMsg = err instanceof Error ? err.message : String(err);
      const safeMsg = redactSecrets(rawMsg);
      const cls = classifyProviderFailure(status, safeMsg);
      const canRetryOnce =
        cls.classification === "transient_15m" &&
        status !== 400 &&
        status !== 410 &&
        providerId !== "gemini:image" &&
        providerId !== "aihorde:community";

      if (canRetryOnce) {
        await sleep(550);
        try {
          const retried = await executeProviderAttempt();
          recordProviderSuccess(providerId);
          return retried;
        } catch (retryErr) {
          const rStatus = extractStatusFromError(retryErr);
          const rMsg = redactSecrets(retryErr instanceof Error ? retryErr.message : String(retryErr));
          const rCls = classifyProviderFailure(rStatus, rMsg);
          tripProviderCircuit({
            providerId,
            durationMs: rCls.tripDurationMs,
            minimumLockMs: rCls.minimumLockMs,
            autoResetDailyUtc: rCls.autoResetDailyUtc,
            reason: rMsg,
          });
          trace.push(`${providerId}:failed(${rStatus ?? rCls.classification})`);
          continue;
        }
      }

      tripProviderCircuit({
        providerId,
        durationMs: cls.tripDurationMs,
        minimumLockMs: cls.minimumLockMs,
        autoResetDailyUtc: cls.autoResetDailyUtc,
        reason: safeMsg,
      });
      trace.push(`${providerId}:failed(${status ?? cls.classification})`);
    }
  }

  throw new Error(
    `All configured free/cloud AI image providers exhausted or in cooldown (${trace.join(" -> ")}). Configure CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (free 10k Neurons/day) or verify AI Horde connectivity.`
  );
}
