import { GoogleGenAI } from "@google/genai";
import { StoryboardBatchResponseSchema, type StoryboardBatchResponse, type SupportedComicLanguage } from "../schemas";
import {
  anonymizeTextForExternalLLM,
  redactSecrets,
  restoreHeroPlaceholder,
  type UserPiiProfile,
} from "../security/piiScrubber";
import { isLocalhostUrl, safeProviderFetch } from "../security/safeFetch";
import {
  classifyProviderFailure,
  isProviderCircuitOpen,
  recordProviderSuccess,
  tripProviderCircuit,
} from "./circuitBreaker";
import { generateOpenSourceStoryboardBatch } from "./openStudioStoryboardFallback";
import type { AstrologyDataJSON } from "../schemas";

export type StoryProviderId =
  | "gemini:free-text"
  | "groq:free"
  | "openrouter:free"
  | "cloudflare:text-free"
  | "local:ollama"
  | "internal:open-storyboard";

const GEMINI_FREE_TEXT_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-3.8-flash",
] as const;

let cachedWorkingGeminiModel: string | null = null;

const GROQ_FREE_MODELS = [
  "llama-3.3-70b-versatile",
  "qwen/qwen3-32b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
] as const;

const OPENROUTER_FREE_MODELS = [
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
] as const;

const CLOUDFLARE_TEXT_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/google/gemma-4-26b-a4b-it",
] as const;

export interface StoryBatchRequest {
  systemInstruction: string;
  prompt: string;
  expectedChapters: number[];
  lang: SupportedComicLanguage;
  heroFirstName: string;
  userPiiProfile?: UserPiiProfile;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  astrology?: AstrologyDataJSON;
  sessionEntropySeed?: string;
}

export interface StoryBatchResult {
  data: StoryboardBatchResponse;
  providerId: StoryProviderId;
  modelUsed: string;
  failoverTrace: string[];
}

export interface ValidatedJsonRequest<T> {
  schema: { parse: (v: unknown) => T };
  normalizeRaw?: (rawObj: unknown) => unknown;
  systemInstruction: string;
  prompt: string;
  expectedLabel: string;
  lang: SupportedComicLanguage;
  heroFirstName: string;
  userPiiProfile?: UserPiiProfile;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  fallbackFn?: (trace: string[]) => ValidatedJsonResult<T> | null;
  onOutboundAnonymized?: (info: {
    providerId: StoryProviderId;
    systemPrompt: string;
    userPrompt: string;
  }) => void;
}

export interface ValidatedJsonResult<T> {
  data: T;
  providerId: StoryProviderId;
  modelUsed: string;
  failoverTrace: string[];
}

function extractJsonObjectString(raw: string): string {
  const cleaned = String(raw || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return cleaned;
  return cleaned.slice(start, end + 1);
}

function extractStatusFromError(err: unknown): number | undefined {
  if (err && typeof err === "object" && "status" in err && typeof (err as { status: unknown }).status === "number") {
    return (err as { status: number }).status;
  }
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/\b(400|401|402|403|404|408|429|500|502|503|504)\b/);
  return match ? Number.parseInt(match[1]!, 10) : undefined;
}

function restorePlaceholdersDeep<T>(value: T, heroFirstName: string): T {
  if (typeof value === "string") {
    return restoreHeroPlaceholder(value, heroFirstName) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => restorePlaceholdersDeep(item, heroFirstName)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = restorePlaceholdersDeep(v, heroFirstName);
    }
    return out as T;
  }
  return value;
}

async function generateTextWithGeminiTier(params: {
  systemInstruction: string;
  prompt: string;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  timeoutMs: number;
}): Promise<{ rawText: string; modelUsed: string }> {
  const key = (params.apiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
  const ai = params.geminiClientOverride !== undefined
    ? params.geminiClientOverride
    : key.length > 10
      ? new GoogleGenAI({ apiKey: key })
      : null;

  if (!ai) {
    throw Object.assign(new Error("GEMINI_API_KEY not configured"), { status: 401 });
  }

  const orderedModels =
    params.geminiClientOverride === undefined && cachedWorkingGeminiModel
      ? [
          cachedWorkingGeminiModel,
          ...GEMINI_FREE_TEXT_MODELS.filter((m) => m !== cachedWorkingGeminiModel),
        ]
      : [...GEMINI_FREE_TEXT_MODELS];

  let lastErr: unknown;
  for (const model of orderedModels) {
    if (model.includes("image")) continue; // Strictly never call *-image models here
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const resp = await Promise.race([
        ai.models.generateContent({
          model,
          contents: params.prompt,
          config: {
            systemInstruction: params.systemInstruction,
            temperature: 0.9,
            topP: 0.95,
            responseMimeType: "application/json",
          },
        }),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(
            () => reject(Object.assign(new Error(`Gemini ${model} timed out`), { status: 408 })),
            params.timeoutMs
          );
        }),
      ]);
      const rawText = resp.text || "";
      if (!rawText.trim()) throw new Error(`Gemini ${model} returned empty text`);
      if (params.geminiClientOverride === undefined) {
        cachedWorkingGeminiModel = model;
      }
      return { rawText, modelUsed: model };
    } catch (err) {
      lastErr = err;
      const status = extractStatusFromError(err);
      const cls = classifyProviderFailure(status, err instanceof Error ? err.message : String(err));
      if (cls.classification === "limit_zero_21h" || status === 401 || status === 402 || status === 403) {
        throw Object.assign(new Error(redactSecrets(err instanceof Error ? err.message : String(err))), {
          status: status || 429,
        });
      }
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Gemini free text models failed");
}

async function callOpenAiCompatibleJson(params: {
  url: string;
  headers: Record<string, string>;
  model: string;
  systemInstruction: string;
  prompt: string;
  timeoutMs: number;
  allowLocalAi?: boolean;
  useResponseFormat?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<string> {
  const res = await safeProviderFetch(params.url, {
    method: "POST",
    timeoutMs: params.timeoutMs,
    allowLocalAi: params.allowLocalAi,
    fetchImpl: params.fetchImpl,
    headers: {
      "Content-Type": "application/json",
      ...params.headers,
    },
    body: JSON.stringify({
      model: params.model,
      temperature: 0.88,
      ...(params.useResponseFormat !== false ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: params.systemInstruction },
        { role: "user", content: params.prompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw Object.assign(
      new Error(`LLM HTTP ${res.status} (${params.model}): ${redactSecrets(errText).slice(0, 180)}`),
      { status: res.status }
    );
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content || "";
  if (!content.trim()) {
    throw new Error(`Empty choice content from ${params.model}`);
  }
  return content;
}

async function generateTextViaGroq(params: {
  systemInstruction: string;
  prompt: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}): Promise<{ rawText: string; modelUsed: string }> {
  const key = (process.env.GROQ_API_KEY || "").trim();
  if (key.length < 10) {
    throw Object.assign(new Error("GROQ_API_KEY not configured"), { status: 401 });
  }
  let lastErr: unknown;
  for (const model of GROQ_FREE_MODELS) {
    try {
      const rawText = await callOpenAiCompatibleJson({
        url: "https://api.groq.com/openai/v1/chat/completions",
        headers: { Authorization: `Bearer ${key}` },
        model,
        systemInstruction: params.systemInstruction,
        prompt: params.prompt,
        timeoutMs: params.timeoutMs,
        useResponseFormat: !model.includes("gpt-oss") && !model.includes("qwen"),
        fetchImpl: params.fetchImpl,
      });
      return { rawText, modelUsed: model };
    } catch (err) {
      lastErr = err;
      const status = extractStatusFromError(err);
      if (status === 401 || status === 402 || status === 403 || status === 429) throw err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Groq free models failed");
}

async function generateTextViaOpenRouter(params: {
  systemInstruction: string;
  prompt: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}): Promise<{ rawText: string; modelUsed: string }> {
  const key = (process.env.OPENROUTER_API_KEY || "").trim();
  if (key.length < 10) {
    throw Object.assign(new Error("OPENROUTER_API_KEY not configured"), { status: 401 });
  }
  let lastErr: unknown;
  for (const model of OPENROUTER_FREE_MODELS) {
    try {
      const rawText = await callOpenAiCompatibleJson({
        url: "https://openrouter.ai/api/v1/chat/completions",
        headers: {
          Authorization: `Bearer ${key}`,
          "HTTP-Referer": "https://baggonapanchanga.com",
          "X-Title": "Baggona Panchanga Graphic Novel",
        },
        model,
        systemInstruction: params.systemInstruction,
        prompt: params.prompt,
        timeoutMs: params.timeoutMs,
        useResponseFormat: false,
        fetchImpl: params.fetchImpl,
      });
      return { rawText, modelUsed: model };
    } catch (err) {
      lastErr = err;
      const status = extractStatusFromError(err);
      if (status === 401 || status === 402 || status === 403 || status === 429) throw err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("OpenRouter free models failed");
}

async function generateTextViaCloudflare(params: {
  systemInstruction: string;
  prompt: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}): Promise<{ rawText: string; modelUsed: string }> {
  const accountId = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  const token = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
  if (!accountId || !token) {
    throw Object.assign(new Error("Cloudflare text credentials not configured"), { status: 401 });
  }

  let lastErr: unknown;
  for (const model of CLOUDFLARE_TEXT_MODELS) {
    try {
      const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${model}`;
      const res = await safeProviderFetch(url, {
        method: "POST",
        timeoutMs: params.timeoutMs,
        fetchImpl: params.fetchImpl,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: params.systemInstruction },
            { role: "user", content: params.prompt },
          ],
          max_tokens: 7500,
          temperature: 0.85,
        }),
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        throw Object.assign(new Error(`CF Text HTTP ${res.status}: ${redactSecrets(errTxt).slice(0, 160)}`), {
          status: res.status,
        });
      }
      const json = (await res.json()) as {
        result?:
          | {
              response?: string;
              choices?: Array<{ message?: { content?: string } }>;
            }
          | string;
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawText =
        typeof json.result === "string"
          ? json.result
          : json.result?.choices?.[0]?.message?.content ||
            json.result?.response ||
            json.choices?.[0]?.message?.content ||
            "";
      if (!rawText.trim()) throw new Error(`Cloudflare ${model} returned empty response`);
      return { rawText, modelUsed: model };
    } catch (err) {
      lastErr = err;
      const status = extractStatusFromError(err);
      if (status === 401 || status === 402 || status === 403 || status === 429) throw err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Cloudflare free text models failed");
}

async function generateTextViaLocalOllama(params: {
  systemInstruction: string;
  prompt: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}): Promise<{ rawText: string; modelUsed: string }> {
  if (process.env.ALLOW_LOCAL_AI !== "true") {
    throw new Error("Local Ollama disabled");
  }
  const baseUrl = (process.env.LOCAL_LLM_API_URL || "http://127.0.0.1:11434/v1").trim();
  const parsed = new URL(baseUrl);
  if (!isLocalhostUrl(parsed)) {
    throw new Error("SSRF Guard: LOCAL_LLM_API_URL must strictly point to localhost/127.0.0.1");
  }
  const model = process.env.LOCAL_LLM_MODEL || "qwen2.5:14b";
  const endpoint = baseUrl.endsWith("/chat/completions") ? baseUrl : `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const rawText = await callOpenAiCompatibleJson({
    url: endpoint,
    headers: {},
    model,
    systemInstruction: params.systemInstruction,
    prompt: params.prompt,
    timeoutMs: params.timeoutMs,
    allowLocalAi: true,
    useResponseFormat: false,
    fetchImpl: params.fetchImpl,
  });
  return { rawText, modelUsed: model };
}

/**
 * Generic Resilient 5-Tier + Internal Fallback JSON LLM Router:
 * Tier 1: Gemini Free Text -> Tier 2: Groq Free -> Tier 3: OpenRouter Free ->
 * Tier 4: Cloudflare Workers AI Text -> Tier 5: Local Ollama -> Internal fallback.
 * Strips full PII before ALL external/cloud LLMs and restores `{{HERO_NAME}}` locally after Zod validation.
 */
export async function generateValidatedJsonWithFailover<T>(
  req: ValidatedJsonRequest<T>
): Promise<ValidatedJsonResult<T>> {
  const timeoutMs = req.timeoutMs ?? 45_000;
  const anonymizedSys = anonymizeTextForExternalLLM(req.systemInstruction, req.userPiiProfile);
  const anonymizedPrompt = anonymizeTextForExternalLLM(req.prompt, req.userPiiProfile);

  const trace: string[] = [];
  const tiers: StoryProviderId[] = [
    "gemini:free-text",
    "groq:free",
    "openrouter:free",
    "cloudflare:text-free",
    "local:ollama",
    "internal:open-storyboard",
  ];

  const parseAndValidate = (rawText: string): T => {
    const rawParsed = JSON.parse(extractJsonObjectString(rawText));
    const normalized = req.normalizeRaw ? req.normalizeRaw(rawParsed) : rawParsed;
    const validated = req.schema.parse(normalized);
    return restorePlaceholdersDeep(validated, req.heroFirstName);
  };

  for (const providerId of tiers) {
    if (providerId === "gemini:free-text") {
      if (
        !(
          (req.apiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim().length >= 10 ||
          req.geminiClientOverride
        )
      ) {
        trace.push(`${providerId}:unconfigured`);
        continue;
      }
    }
    if (providerId === "groq:free" && !((process.env.GROQ_API_KEY || "").trim().length >= 10)) {
      trace.push(`${providerId}:unconfigured`);
      continue;
    }
    if (providerId === "openrouter:free" && !((process.env.OPENROUTER_API_KEY || "").trim().length >= 10)) {
      trace.push(`${providerId}:unconfigured`);
      continue;
    }
    if (
      providerId === "cloudflare:text-free" &&
      (!process.env.CLOUDFLARE_ACCOUNT_ID?.trim() || !process.env.CLOUDFLARE_API_TOKEN?.trim())
    ) {
      trace.push(`${providerId}:unconfigured`);
      continue;
    }
    if (providerId === "local:ollama" && process.env.ALLOW_LOCAL_AI !== "true") {
      trace.push(`${providerId}:disabled`);
      continue;
    }

    if (providerId === "internal:open-storyboard") {
      if (process.env.DISABLE_INTERNAL_FALLBACK === "true" || !req.fallbackFn) {
        trace.push(`${providerId}:${!req.fallbackFn ? "no_fallback" : "disabled"}`);
        continue;
      }
      const fb = req.fallbackFn(trace);
      if (fb) {
        return fb;
      }
      trace.push(`${providerId}:skipped`);
      continue;
    }

    if (isProviderCircuitOpen(providerId)) {
      trace.push(`${providerId}:circuit_open`);
      continue;
    }

    const invokeProvider = async (sys: string, prm: string) => {
      req.onOutboundAnonymized?.({
        providerId,
        systemPrompt: sys,
        userPrompt: prm,
      });
      if (providerId === "gemini:free-text") {
        return generateTextWithGeminiTier({
          systemInstruction: sys,
          prompt: prm,
          apiKey: req.apiKey,
          geminiClientOverride: req.geminiClientOverride,
          timeoutMs,
        });
      }
      if (providerId === "groq:free") {
        return generateTextViaGroq({ systemInstruction: sys, prompt: prm, timeoutMs, fetchImpl: req.fetchImpl });
      }
      if (providerId === "openrouter:free") {
        return generateTextViaOpenRouter({ systemInstruction: sys, prompt: prm, timeoutMs, fetchImpl: req.fetchImpl });
      }
      if (providerId === "cloudflare:text-free") {
        return generateTextViaCloudflare({ systemInstruction: sys, prompt: prm, timeoutMs, fetchImpl: req.fetchImpl });
      }
      return generateTextViaLocalOllama({ systemInstruction: sys, prompt: prm, timeoutMs, fetchImpl: req.fetchImpl });
    };

    try {
      const out = await invokeProvider(anonymizedSys, anonymizedPrompt);
      try {
        const data = parseAndValidate(out.rawText);
        recordProviderSuccess(providerId);
        return { data, providerId, modelUsed: out.modelUsed, failoverTrace: [...trace, `${providerId}:ok`] };
      } catch (schemaErr) {
        // Automatic 1x schema-repair retry on same healthy provider
        const repairPrompt = `Fix and return ONLY valid JSON matching the exact schema for ${req.expectedLabel} in language "${req.lang}".
Validation issue: ${(schemaErr instanceof Error ? schemaErr.message : String(schemaErr)).slice(0, 300)}
Broken JSON:
${out.rawText.slice(0, 14000)}`;
        const repaired = await invokeProvider(anonymizedSys, repairPrompt);
        const data = parseAndValidate(repaired.rawText);
        recordProviderSuccess(providerId);
        return { data, providerId, modelUsed: repaired.modelUsed, failoverTrace: [...trace, `${providerId}:repaired_ok`] };
      }
    } catch (err) {
      const status = extractStatusFromError(err);
      const safeMsg = redactSecrets(err instanceof Error ? err.message : String(err));
      const cls = classifyProviderFailure(status, safeMsg);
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
    `All configured free Story LLM providers exhausted or in cooldown (${trace.join(" -> ")}).`
  );
}

/**
 * Resilient 5-Tier Storyboard LLM Router:
 * Tier 1: Gemini Free Text -> Tier 2: Groq Free -> Tier 3: OpenRouter Free ->
 * Tier 4: Cloudflare Workers AI Text -> Tier 5: Local Ollama (if ALLOW_LOCAL_AI=true).
 * Strips full PII before third-party LLMs and restores `{{HERO_NAME}}` locally after Zod validation.
 */
export async function generateStoryboardBatchWithFailover(
  req: StoryBatchRequest
): Promise<StoryBatchResult> {
  const normalizeBatchPayload = (rawObj: unknown): unknown => {
    if (!rawObj || typeof rawObj !== "object") return rawObj;
    const obj = { ...(rawObj as Record<string, unknown>) };
    if (Array.isArray(obj.chapters)) {
      obj.chapters = obj.chapters.map((item, idx) => {
        if (!item || typeof item !== "object") return item;
        const ch = { ...(item as Record<string, unknown>) };
        if (ch.chapterNumber === undefined && req.expectedChapters[idx] !== undefined) {
          ch.chapterNumber = req.expectedChapters[idx];
        }
        if (Array.isArray(ch.visualScenes)) {
          ch.visualScenes = ch.visualScenes.map((sc) => {
            if (!sc || typeof sc !== "object") return sc;
            const s = { ...(sc as Record<string, unknown>) };
            if (typeof s.visualPrompt !== "string" || s.visualPrompt.trim().length < 8) {
              s.visualPrompt =
                "Sunlit ancient temple courtyard in golden light with expressive comic composition. NO TEXT IN IMAGE.";
            }
            return s;
          });
        } else {
          ch.visualScenes = [
            { storyBeat: "hook", visualPrompt: "Sunlit ancient courtyard establishing shot. NO TEXT IN IMAGE." },
            { storyBeat: "twist", visualPrompt: "Guruji gesturing toward glowing golden sky orbs. NO TEXT IN IMAGE." },
            { storyBeat: "parable", visualPrompt: "Serene banyan tree garden parable backdrop. NO TEXT IN IMAGE." },
            { storyBeat: "resolution", visualPrompt: "Hero striding confidently along sunlit path. NO TEXT IN IMAGE." },
          ];
        }
        return ch;
      });
    }
    return obj;
  };

  return generateValidatedJsonWithFailover<StoryboardBatchResponse>({
    schema: StoryboardBatchResponseSchema,
    normalizeRaw: normalizeBatchPayload,
    systemInstruction: req.systemInstruction,
    prompt: req.prompt,
    expectedLabel: `chapters ${req.expectedChapters.join(", ")}`,
    lang: req.lang,
    heroFirstName: req.heroFirstName,
    userPiiProfile: req.userPiiProfile,
    apiKey: req.apiKey,
    geminiClientOverride: req.geminiClientOverride,
    fetchImpl: req.fetchImpl,
    timeoutMs: req.timeoutMs,
    fallbackFn: req.astrology
      ? (trace) => {
          const openData = generateOpenSourceStoryboardBatch({
            expectedChapters: req.expectedChapters,
            lang: req.lang,
            astrology: req.astrology!,
            heroFirstName: req.heroFirstName,
            sessionEntropySeed: req.sessionEntropySeed,
          });
          return {
            data: openData,
            providerId: "internal:open-storyboard",
            modelUsed: "open-source:inkjs+tracery+parables-7l",
            failoverTrace: [...trace, "internal:open-storyboard:ok"],
          };
        }
      : undefined,
  });
}
