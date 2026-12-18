import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { firestore } from "../../services/firebase";
import { DEFAULT_DAILY_AI_LIMIT } from "./aiTelemetryService";

export type ComicEditionSize = 24 | 37;

export interface DailyComicQuotaDoc {
  utcDate: string; // YYYY-MM-DD in UTC (Cloudflare / Gemini / Groq daily quota boundary)
  istDate: string; // YYYY-MM-DD in IST for display reference
  totalCompleteBooksToday: number;
  books24PageToday: number;
  books37PageToday: number;
  customDailyBookLimit: number | null;
  booksByImageProvider: Record<string, number>;
  booksByStoryProvider: Record<string, number>;
  lastGeneratedAt: string;
  updatedAt: string;
}

export interface ServerComicProvidersConfigured {
  cloudflare: boolean;
  geminiText: boolean;
  geminiImageEnabled: boolean;
  huggingface: boolean;
  groq: boolean;
  openrouter: boolean;
  aiHorde: boolean;
  openStudio: boolean;
}

export interface ServerOpenCircuitBreaker {
  providerId: string;
  reason: string;
  remainingMs: number;
  autoResetDailyUtc: boolean;
}

export interface ServerComicQuotaStatus {
  utcDate: string;
  nextUtcResetIso: string;
  providersConfigured: ServerComicProvidersConfigured;
  models: {
    geminiText: string;
    geminiImage: string;
    hfImage: string;
    cloudflareFlux: string;
    cloudflareLucid: string;
    groqText: string;
    openrouterText: string;
  };
  openCircuitBreakers: ServerOpenCircuitBreaker[];
  serverBooksToday: number;
  booksByImageProvider: Record<string, number>;
  booksByStoryProvider: Record<string, number>;
  fetchedAtMs: number;
}

export interface ModelCompleteBookQuotaRow {
  providerId: string;
  category: "artwork" | "story";
  displayName: string;
  modelId: string;
  roleLabel: string;
  tierOrder: number;
  configured: boolean;
  sharesPoolWith?: string;
  circuitOpen: boolean;
  circuitRemainingMinutes: number;
  /** Daily Complete Comic Book limit for the selected edition (`null` = Unlimited failsafe) */
  dailyCompleteBooksCap: number | null;
  /** How many Complete Comic Books have already been generated on this model today */
  usedCompleteBooksToday: number;
  /** Exact Complete Comic Books remaining today (`null` = Unlimited failsafe) */
  remainingCompleteBooksToday: number | null;
  quotaBasisNote: string;
}

export interface ComicDailyCapacitySummary {
  editionPages: ComicEditionSize;
  /** Combined daily cap achievable on Primary Cloud-AI tier for complete comic books */
  primaryCompleteBooksCap: number;
  primaryCompleteBooksUsed: number;
  primaryCompleteBooksRemaining: number;
  /** Combined daily cap achievable when including all configured independent Cloud Backups */
  withBackupsCompleteBooksCap: number;
  withBackupsCompleteBooksUsed: number;
  withBackupsCompleteBooksRemaining: number;
  /** Super Admin configurable override if non-null */
  customDailyBookLimit: number | null;
  /** Effective daily cap honoring Super Admin custom limit if lower or upgraded */
  effectiveAllowedBooksToday: number;
  effectiveRemainingBooksToday: number;
  totalGeneratedToday: number;
  bottleneckStage: "artwork" | "story" | "failsafe";
  unlimitedFailsafeReady: boolean;
  artworkModels: ModelCompleteBookQuotaRow[];
  storyModels: ModelCompleteBookQuotaRow[];
}

export interface ComicQuotaResetCountdown {
  utcDateKey: string;
  nextUtcResetIso: string;
  hh: string;
  mm: string;
  ss: string;
  formatted: string;
  totalSecondsLeft: number;
  utcResetLabel: string;
  istResetLabel: string;
}

const COMIC_QUOTA_COL = "comicQuotaUsage";

export function getUtcDateStr(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function getIstDateStr(nowMs = Date.now()): string {
  const istOffsetMs = 330 * 60 * 1000;
  return new Date(nowMs + istOffsetMs).toISOString().slice(0, 10);
}

/**
 * Exact live countdown until next daily API reset at 00:00 UTC (= 05:30 AM IST),
 * which governs Cloudflare Workers AI (10,000 Neurons), Google Gemini RPD, Groq RPD, and OpenRouter free quotas.
 */
export function getComicQuotaResetCountdown(nowMs = Date.now()): ComicQuotaResetCountdown {
  const d = new Date(nowMs);
  const nextResetMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  const totalSecondsLeft = Math.max(0, Math.floor((nextResetMs - nowMs) / 1000));
  const hours = Math.floor(totalSecondsLeft / 3600);
  const minutes = Math.floor((totalSecondsLeft % 3600) / 60);
  const seconds = totalSecondsLeft % 60;
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return {
    utcDateKey: d.toISOString().slice(0, 10),
    nextUtcResetIso: new Date(nextResetMs).toISOString(),
    hh,
    mm,
    ss,
    formatted: `${hh}:${mm}:${ss}`,
    totalSecondsLeft,
    utcResetLabel: "00:00 UTC",
    istResetLabel: "05:30 AM IST (12:00 UTC+0)",
  };
}

function localComicCacheKey(utcDateStr: string): string {
  return `baggona_comic_quota_${utcDateStr}`;
}

export function getInitialDailyComicQuota(
  utcDate = getUtcDateStr(),
  customDailyBookLimit: number | null = null
): DailyComicQuotaDoc {
  return {
    utcDate,
    istDate: getIstDateStr(),
    totalCompleteBooksToday: 0,
    books24PageToday: 0,
    books37PageToday: 0,
    customDailyBookLimit,
    booksByImageProvider: {},
    booksByStoryProvider: {},
    lastGeneratedAt: "",
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeImageProviderKey(imageModelUsed: string | undefined): string {
  const lower = String(imageModelUsed || "").toLowerCase();
  if (lower.includes("lucid-origin")) return "cloudflare:lucid-origin";
  if (lower.includes("cloudflare") || lower.includes("@cf/black-forest-labs")) return "cloudflare:flux-1-schnell";
  if (lower.includes("gemini")) return "gemini:image";
  if (lower.includes("huggingface") || lower.includes("black-forest-labs/flux")) return "huggingface:flux-1-schnell";
  if (lower.includes("aihorde") || lower.includes("horde")) return "aihorde:community";
  return "internal:open-studio";
}

export function normalizeStoryProviderKey(storyProviderUsed: string | undefined): string {
  const lower = String(storyProviderUsed || "").toLowerCase();
  if (lower.includes("groq")) return "groq:free";
  if (lower.includes("openrouter")) return "openrouter:free";
  if (lower.includes("cloudflare")) return "cloudflare:text-free";
  if (lower.includes("internal") || lower.includes("open-storyboard") || lower.includes("inkjs")) {
    return "internal:open-storyboard";
  }
  return "gemini:free-text";
}

export async function getTodayComicQuotaUsage(): Promise<DailyComicQuotaDoc> {
  const utcDate = getUtcDateStr();

  try {
    if (firestore) {
      const snap = await getDoc(doc(firestore, COMIC_QUOTA_COL, utcDate));
      if (snap.exists()) {
        const data = snap.data() as DailyComicQuotaDoc;
        if (typeof window !== "undefined") {
          localStorage.setItem(localComicCacheKey(utcDate), JSON.stringify(data));
        }
        return data;
      }
    }
  } catch (err) {
    console.warn("[ComicQuota] Firestore read fallback to local:", err);
  }

  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(localComicCacheKey(utcDate));
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as DailyComicQuotaDoc;
        if (parsed.utcDate === utcDate) return parsed;
      } catch {
        // ignore corrupt cache
      }
    }
  }

  return getInitialDailyComicQuota(utcDate);
}

/**
 * Records 1 completed Comic Book generation against today's UTC cycle.
 */
export async function recordComicBookGenerationCompleted(params: {
  editionPages?: number;
  imageModelUsed?: string;
  storyProviderUsed?: string;
}): Promise<DailyComicQuotaDoc> {
  const utcDate = getUtcDateStr();
  let current = await getTodayComicQuotaUsage();
  if (current.utcDate !== utcDate) {
    current = getInitialDailyComicQuota(utcDate, current.customDailyBookLimit ?? null);
  }

  const is37 = Number(params.editionPages) > 24;
  const imgKey = normalizeImageProviderKey(params.imageModelUsed);
  const storyKey = normalizeStoryProviderKey(params.storyProviderUsed);
  const nowIso = new Date().toISOString();

  const updated: DailyComicQuotaDoc = {
    utcDate,
    istDate: getIstDateStr(),
    totalCompleteBooksToday: (current.totalCompleteBooksToday || 0) + 1,
    books24PageToday: (current.books24PageToday || 0) + (is37 ? 0 : 1),
    books37PageToday: (current.books37PageToday || 0) + (is37 ? 1 : 0),
    customDailyBookLimit: current.customDailyBookLimit ?? null,
    booksByImageProvider: {
      ...(current.booksByImageProvider || {}),
      [imgKey]: ((current.booksByImageProvider && current.booksByImageProvider[imgKey]) || 0) + 1,
    },
    booksByStoryProvider: {
      ...(current.booksByStoryProvider || {}),
      [storyKey]: ((current.booksByStoryProvider && current.booksByStoryProvider[storyKey]) || 0) + 1,
    },
    lastGeneratedAt: nowIso,
    updatedAt: nowIso,
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(localComicCacheKey(utcDate), JSON.stringify(updated));
  }

  try {
    if (firestore) {
      await setDoc(doc(firestore, COMIC_QUOTA_COL, utcDate), updated, { merge: true });
    }
  } catch (err) {
    console.warn("[ComicQuota] Failed to persist comic usage in Firestore:", err);
  }

  return updated;
}

/**
 * Super Admin: Sets (or clears with null/0) a custom daily Complete Comic Book cap.
 */
export async function updateDailyComicBookLimit(newBookLimit: number | null): Promise<boolean> {
  try {
    const utcDate = getUtcDateStr();
    const current = await getTodayComicQuotaUsage();
    const cleanLimit =
      newBookLimit === null || !Number.isFinite(newBookLimit) || newBookLimit <= 0
        ? null
        : Math.max(1, Math.round(newBookLimit));

    const updated: DailyComicQuotaDoc = {
      ...current,
      utcDate,
      istDate: getIstDateStr(),
      customDailyBookLimit: cleanLimit,
      updatedAt: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      localStorage.setItem(localComicCacheKey(utcDate), JSON.stringify(updated));
    }
    if (firestore) {
      await setDoc(doc(firestore, COMIC_QUOTA_COL, utcDate), updated, { merge: true });
    }
    return true;
  } catch (err) {
    console.error("[ComicQuota] Failed to update comic daily book limit:", err);
    return false;
  }
}

export function subscribeTodayComicQuota(callback: (quota: DailyComicQuotaDoc) => void): () => void {
  const utcDate = getUtcDateStr();
  void getTodayComicQuotaUsage().then(callback);

  if (!firestore) return () => {};

  try {
    return onSnapshot(
      doc(firestore, COMIC_QUOTA_COL, utcDate),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as DailyComicQuotaDoc;
          if (typeof window !== "undefined") {
            localStorage.setItem(localComicCacheKey(utcDate), JSON.stringify(data));
          }
          callback(data);
        }
      },
      (err) => {
        console.warn("[ComicQuota] onSnapshot warning:", err);
      }
    );
  } catch {
    return () => {};
  }
}

export async function fetchComicServerQuotaStatus(): Promise<ServerComicQuotaStatus | null> {
  try {
    const res = await fetch("/api/generate-comic-pdf", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ action: "quota_status" }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Omit<ServerComicQuotaStatus, "fetchedAtMs">;
    return {
      ...json,
      fetchedAtMs: Date.now(),
    };
  } catch {
    return null;
  }
}

/**
 * Computes exact COMPLETE COMIC BOOK daily limits across Primary & every Backup model,
 * strictly avoiding misleading "per-request" limits.
 */
export function computeComicDailyCapacitySummary(params: {
  editionPages: ComicEditionSize;
  serverStatus: ServerComicQuotaStatus | null;
  quotaUsage: DailyComicQuotaDoc | null;
  geminiCallsToday?: number;
  geminiDailyLimit?: number;
}): ComicDailyCapacitySummary {
  const { editionPages, serverStatus, quotaUsage } = params;
  const is37 = editionPages === 37;

  // Measured full-book footprints from ComicBookScript + Master Reference bundle:
  // 24-page Collector's Edition = 64 panels + 2 refs = 66 image generations; 4 LLM calls (~18k tokens)
  // 37-page Deluxe Edition      = 110 panels + 2 refs = 112 image generations; 5 LLM calls (~26k tokens)
  const storyCallsPerBook = is37 ? 5 : 4;

  const cfg: ServerComicProvidersConfigured = serverStatus?.providersConfigured || {
    cloudflare: true,
    geminiText: true,
    geminiImageEnabled: false,
    huggingface: false,
    groq: false,
    openrouter: false,
    aiHorde: true,
    openStudio: true,
  };

  const breakers = new Map<string, ServerOpenCircuitBreaker>();
  for (const b of serverStatus?.openCircuitBreakers || []) {
    breakers.set(b.providerId, b);
  }

  const clientImgUsed = quotaUsage?.booksByImageProvider || {};
  const serverImgUsed = serverStatus?.booksByImageProvider || {};
  const usedForImg = (id: string) => Math.max(clientImgUsed[id] || 0, serverImgUsed[id] || 0);

  const clientStoryUsed = quotaUsage?.booksByStoryProvider || {};
  const serverStoryUsed = serverStatus?.booksByStoryProvider || {};
  const usedForStory = (id: string) => Math.max(clientStoryUsed[id] || 0, serverStoryUsed[id] || 0);

  // Per-model complete-book daily caps for Free Tier allowances:
  // 1) Cloudflare Workers AI Free Tier: 10,000 Neurons/day (~43.2 Neurons per Flux 512x512 4-step panel -> ~231 panels/day)
  //    24p = floor(231 / 66) = 3 complete books; 37p = floor(231 / 112) = 2 complete books
  const cfFluxCap = cfg.cloudflare ? (is37 ? 2 : 3) : 0;
  // Cloudflare Lucid Origin shares the exact same 10,000 Neurons pool (~75 Neurons/panel -> ~133 panels/day -> 2x 24p / 1x 37p if used solo)
  const cfLucidCap = cfg.cloudflare ? (is37 ? 1 : 2) : 0;
  // Gemini Image: 0 books on Free Tier (`limit: 0`) unless GEMINI_IMAGE_ENABLED=true (Paid Tier 1 ~500 RPD -> ~7x 24p / 4x 37p)
  const geminiImageCap = cfg.geminiImageEnabled && cfg.geminiText ? (is37 ? 4 : 7) : 0;
  // Hugging Face Router Free Inference credits (~120–140 burst panels/day) -> 2x 24p / 1x 37p
  const hfCap = cfg.huggingface ? (is37 ? 1 : 2) : 0;
  // AI Horde community volunteer cluster (always available backup, practical throughput ~2x 24p / 1x 37p/day)
  const hordeCap = cfg.aiHorde ? (is37 ? 1 : 2) : 0;

  const cfFluxUsed = usedForImg("cloudflare:flux-1-schnell");
  const cfLucidUsed = usedForImg("cloudflare:lucid-origin");
  const cfCombinedUsed = cfFluxUsed + cfLucidUsed;
  const geminiImgUsed = usedForImg("gemini:image");
  const hfUsed = usedForImg("huggingface:flux-1-schnell");
  const hordeUsed = usedForImg("aihorde:community");
  const studioUsed = usedForImg("internal:open-studio");

  const mkBreakerInfo = (providerId: string) => {
    const b = breakers.get(providerId);
    return {
      circuitOpen: Boolean(b),
      circuitRemainingMinutes: b ? Math.max(1, Math.ceil(b.remainingMs / 60_000)) : 0,
    };
  };

  const cfFluxRem =
    mkBreakerInfo("cloudflare:flux-1-schnell").circuitOpen || !cfg.cloudflare
      ? 0
      : Math.max(0, cfFluxCap - cfCombinedUsed);

  const cfLucidRem =
    mkBreakerInfo("cloudflare:lucid-origin").circuitOpen || !cfg.cloudflare
      ? 0
      : Math.max(0, Math.min(cfLucidCap, cfFluxCap - cfCombinedUsed));

  const geminiImgRem =
    mkBreakerInfo("gemini:image").circuitOpen || geminiImageCap === 0
      ? 0
      : Math.max(0, geminiImageCap - geminiImgUsed);

  const hfRem =
    mkBreakerInfo("huggingface:flux-1-schnell").circuitOpen || !cfg.huggingface
      ? 0
      : Math.max(0, hfCap - hfUsed);

  const hordeRem =
    mkBreakerInfo("aihorde:community").circuitOpen || !cfg.aiHorde
      ? 0
      : Math.max(0, hordeCap - hordeUsed);

  const artworkModels: ModelCompleteBookQuotaRow[] = [
    {
      providerId: "cloudflare:flux-1-schnell",
      category: "artwork",
      displayName: "Cloudflare FLUX.1-schnell",
      modelId: serverStatus?.models.cloudflareFlux || "@cf/black-forest-labs/flux-1-schnell",
      roleLabel: "Primary Artwork",
      tierOrder: 1,
      configured: cfg.cloudflare,
      ...mkBreakerInfo("cloudflare:flux-1-schnell"),
      dailyCompleteBooksCap: cfFluxCap,
      usedCompleteBooksToday: cfCombinedUsed,
      remainingCompleteBooksToday: cfFluxRem,
      quotaBasisNote: is37
        ? "10,000 Neurons/day (~112 panels per 37p book)"
        : "10,000 Neurons/day (~66 panels per 24p book)",
    },
    {
      providerId: "cloudflare:lucid-origin",
      category: "artwork",
      displayName: "Cloudflare Lucid Origin",
      modelId: serverStatus?.models.cloudflareLucid || "@cf/leonardo/lucid-origin",
      roleLabel: "Backup #1 (Shared CF Pool)",
      tierOrder: 2,
      configured: cfg.cloudflare,
      sharesPoolWith: "cloudflare:flux-1-schnell",
      ...mkBreakerInfo("cloudflare:lucid-origin"),
      dailyCompleteBooksCap: cfLucidCap,
      usedCompleteBooksToday: cfLucidUsed,
      remainingCompleteBooksToday: cfLucidRem,
      quotaBasisNote: "Shares same 10,000 CF Neurons/day pool as FLUX.1-schnell",
    },
    {
      providerId: "gemini:image",
      category: "artwork",
      displayName: "Gemini Image Generation",
      modelId: serverStatus?.models.geminiImage || "gemini-3.1-flash-lite-image",
      roleLabel: "Backup #2",
      tierOrder: 3,
      configured: cfg.geminiImageEnabled && cfg.geminiText,
      ...mkBreakerInfo("gemini:image"),
      dailyCompleteBooksCap: geminiImageCap,
      usedCompleteBooksToday: geminiImgUsed,
      remainingCompleteBooksToday: geminiImgRem,
      quotaBasisNote: cfg.geminiImageEnabled
        ? "Enabled via GEMINI_IMAGE_ENABLED=true"
        : "Disabled on Free Tier (set GEMINI_IMAGE_ENABLED=true with billing)",
    },
    {
      providerId: "huggingface:flux-1-schnell",
      category: "artwork",
      displayName: "Hugging Face FLUX.1-schnell",
      modelId: serverStatus?.models.hfImage || "black-forest-labs/FLUX.1-schnell",
      roleLabel: "Backup #3",
      tierOrder: 4,
      configured: cfg.huggingface,
      ...mkBreakerInfo("huggingface:flux-1-schnell"),
      dailyCompleteBooksCap: hfCap,
      usedCompleteBooksToday: hfUsed,
      remainingCompleteBooksToday: hfRem,
      quotaBasisNote: cfg.huggingface
        ? "HF Router free burst allocation backup"
        : "Requires HF_TOKEN in environment",
    },
    {
      providerId: "aihorde:community",
      category: "artwork",
      displayName: "AI Horde Volunteer GPU",
      modelId: "Flux.1-Schnell fp8 / SDXL",
      roleLabel: "Backup #4",
      tierOrder: 5,
      configured: cfg.aiHorde,
      ...mkBreakerInfo("aihorde:community"),
      dailyCompleteBooksCap: hordeCap,
      usedCompleteBooksToday: hordeUsed,
      remainingCompleteBooksToday: hordeRem,
      quotaBasisNote: "Public volunteer crowd queue (no paid key needed)",
    },
    {
      providerId: "internal:open-studio",
      category: "artwork",
      displayName: "Open-Studio Manga Composer",
      modelId: "Built-in Illustrated Engine",
      roleLabel: "Always-On Failsafe",
      tierOrder: 6,
      configured: cfg.openStudio,
      circuitOpen: false,
      circuitRemainingMinutes: 0,
      dailyCompleteBooksCap: null,
      usedCompleteBooksToday: studioUsed,
      remainingCompleteBooksToday: null,
      quotaBasisNote: "Built-in offline engine — never runs out of comic books",
    },
  ];

  // Story LLM models (all complete-book capacities based on 4 calls [24p] or 5 calls [37p])
  const geminiLimitCalls = params.geminiDailyLimit ?? DEFAULT_DAILY_AI_LIMIT;
  const geminiCallsConsumed = params.geminiCallsToday ?? 0;
  const geminiTotalBooksCap = cfg.geminiText ? Math.floor(geminiLimitCalls / storyCallsPerBook) : 0;
  const geminiUsedBooksEq =
    usedForStory("gemini:free-text") || Math.floor(geminiCallsConsumed / storyCallsPerBook);
  const geminiRemBooks =
    mkBreakerInfo("gemini:free-text").circuitOpen || !cfg.geminiText
      ? 0
      : Math.max(0, Math.floor((geminiLimitCalls - geminiCallsConsumed) / storyCallsPerBook));

  // Groq Free: 100K TPD / ~18k-26k tokens per screenplay -> 5x 24p / 3x 37p books/day
  const groqCap = cfg.groq ? (is37 ? 3 : 5) : 0;
  const groqUsed = usedForStory("groq:free");
  const groqRem = mkBreakerInfo("groq:free").circuitOpen || !cfg.groq ? 0 : Math.max(0, groqCap - groqUsed);

  // OpenRouter Free: 50 RPD -> 12x 24p / 10x 37p books/day
  const openRouterCap = cfg.openrouter ? (is37 ? 10 : 12) : 0;
  const openRouterUsed = usedForStory("openrouter:free");
  const openRouterRem =
    mkBreakerInfo("openrouter:free").circuitOpen || !cfg.openrouter
      ? 0
      : Math.max(0, openRouterCap - openRouterUsed);

  // Cloudflare Llama 3.3 70B text (~300 Neurons/story) — shares CF pool
  const cfTextCap = cfg.cloudflare ? (is37 ? 20 : 30) : 0;
  const cfTextUsed = usedForStory("cloudflare:text-free");
  const cfTextRem =
    mkBreakerInfo("cloudflare:text-free").circuitOpen || !cfg.cloudflare
      ? 0
      : Math.max(0, cfTextCap - cfTextUsed);

  const storyModels: ModelCompleteBookQuotaRow[] = [
    {
      providerId: "gemini:free-text",
      category: "story",
      displayName: "Gemini 3.5 Flash-Lite",
      modelId: serverStatus?.models.geminiText || "gemini-3.5-flash-lite",
      roleLabel: "Primary Story Writer",
      tierOrder: 1,
      configured: cfg.geminiText,
      ...mkBreakerInfo("gemini:free-text"),
      dailyCompleteBooksCap: geminiTotalBooksCap,
      usedCompleteBooksToday: usedForStory("gemini:free-text"),
      remainingCompleteBooksToday: geminiRemBooks,
      quotaBasisNote: `${geminiLimitCalls.toLocaleString()} shared RPD ÷ ${storyCallsPerBook} screenplay passes/book (${geminiUsedBooksEq} eq. used app-wide)`,
    },
    {
      providerId: "groq:free",
      category: "story",
      displayName: "Groq Llama 3.3 70B Versatile",
      modelId: serverStatus?.models.groqText || "llama-3.3-70b-versatile",
      roleLabel: "Backup #1 Story",
      tierOrder: 2,
      configured: cfg.groq,
      ...mkBreakerInfo("groq:free"),
      dailyCompleteBooksCap: groqCap,
      usedCompleteBooksToday: groqUsed,
      remainingCompleteBooksToday: groqRem,
      quotaBasisNote: cfg.groq ? "100K free tokens/day (~18K–26K tokens/book)" : "Requires GROQ_API_KEY",
    },
    {
      providerId: "openrouter:free",
      category: "story",
      displayName: "OpenRouter Gemma 4 31B Free",
      modelId: serverStatus?.models.openrouterText || "google/gemma-4-31b-it:free",
      roleLabel: "Backup #2 Story",
      tierOrder: 3,
      configured: cfg.openrouter,
      ...mkBreakerInfo("openrouter:free"),
      dailyCompleteBooksCap: openRouterCap,
      usedCompleteBooksToday: openRouterUsed,
      remainingCompleteBooksToday: openRouterRem,
      quotaBasisNote: cfg.openrouter ? "50 free requests/day (~4 calls/book)" : "Requires OPENROUTER_API_KEY",
    },
    {
      providerId: "cloudflare:text-free",
      category: "story",
      displayName: "Cloudflare Llama 3.3 70B",
      modelId: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      roleLabel: "Backup #3 (Shared CF Pool)",
      tierOrder: 4,
      configured: cfg.cloudflare,
      sharesPoolWith: "cloudflare:flux-1-schnell",
      ...mkBreakerInfo("cloudflare:text-free"),
      dailyCompleteBooksCap: cfTextCap,
      usedCompleteBooksToday: cfTextUsed,
      remainingCompleteBooksToday: cfTextRem,
      quotaBasisNote: "Shares same 10,000 CF Neurons/day pool (~300 Neurons/story)",
    },
    {
      providerId: "internal:open-storyboard",
      category: "story",
      displayName: "Open-Source Screenplay Engine",
      modelId: "inkjs + tracery + 7L Vedic Rules",
      roleLabel: "Always-On Failsafe",
      tierOrder: 5,
      configured: true,
      circuitOpen: false,
      circuitRemainingMinutes: 0,
      dailyCompleteBooksCap: null,
      usedCompleteBooksToday: usedForStory("internal:open-storyboard"),
      remainingCompleteBooksToday: null,
      quotaBasisNote: "Deterministic Vedic screenplay — never hits any API limit",
    },
  ];

  // Combine independent pools accurately (NEVER double-count Cloudflare shared pool!)
  const totalCloudArtworkCap = cfFluxCap + geminiImageCap + hfCap + hordeCap;
  const totalCloudArtworkRem = cfFluxRem + geminiImgRem + hfRem + hordeRem;
  const totalCloudArtworkUsed = cfCombinedUsed + geminiImgUsed + hfUsed + hordeUsed;

  const totalCloudStoryCap = geminiTotalBooksCap + groqCap + openRouterCap;
  const totalCloudStoryRem = geminiRemBooks + groqRem + openRouterRem;

  // Primary complete comic book bottleneck = min(primaryArtworkCap, totalStoryBooksAvailable)
  const primaryBooksCap = Math.min(cfFluxCap, totalCloudStoryCap || cfFluxCap);
  const primaryBooksRemaining = Math.min(cfFluxRem, totalCloudStoryRem || cfFluxRem);
  const primaryBooksUsed = Math.max(0, primaryBooksCap - primaryBooksRemaining);

  // Combined With All Cloud Backups = min(allIndependentCloudArtwork, allIndependentCloudStory)
  const withBackupsCap = Math.min(totalCloudArtworkCap, totalCloudStoryCap || totalCloudArtworkCap);
  const withBackupsRemaining = Math.min(totalCloudArtworkRem, totalCloudStoryRem || totalCloudArtworkRem);

  const totalGeneratedToday = Math.max(
    quotaUsage?.totalCompleteBooksToday || 0,
    serverStatus?.serverBooksToday || 0
  );

  const customCap = quotaUsage?.customDailyBookLimit ?? null;
  const effectiveAllowed = customCap !== null ? customCap : withBackupsCap;
  const effectiveRemaining =
    customCap !== null
      ? Math.max(0, customCap - totalGeneratedToday)
      : withBackupsRemaining;

  const bottleneckStage: "artwork" | "story" | "failsafe" =
    totalCloudArtworkCap === 0
      ? "failsafe"
      : totalCloudArtworkCap <= totalCloudStoryCap
        ? "artwork"
        : "story";

  return {
    editionPages,
    primaryCompleteBooksCap: primaryBooksCap,
    primaryCompleteBooksUsed: primaryBooksUsed,
    primaryCompleteBooksRemaining: primaryBooksRemaining,
    withBackupsCompleteBooksCap: withBackupsCap,
    withBackupsCompleteBooksUsed: totalCloudArtworkUsed,
    withBackupsCompleteBooksRemaining: withBackupsRemaining,
    customDailyBookLimit: customCap,
    effectiveAllowedBooksToday: effectiveAllowed,
    effectiveRemainingBooksToday: effectiveRemaining,
    totalGeneratedToday,
    bottleneckStage,
    unlimitedFailsafeReady: true,
    artworkModels,
    storyModels,
  };
}
