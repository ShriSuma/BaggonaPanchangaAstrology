/**
 * Baggona Panchanga — Reels Bonus 2-Question Firestore Database Service
 *
 * STRICT CONSISTENCY GUARANTEE:
 * - Stores every Reels link's bonus question count & Q&A entries in Cloud Firestore
 *   (`reels_bonus_questions/{reelId}`).
 * - ALWAYS checks the database before allowing a question and atomically validates
 *   `questionsAsked < 2` inside `runTransaction()` before committing each answer.
 * - Falls back gracefully to localStorage ONLY when Firestore is unreachable/offline
 *   (e.g., offline mobile or Vitest unit tests), never silently bypassing a known limit.
 */

import { doc, getDoc, runTransaction } from "firebase/firestore";
import { firestore } from "../../services/firebase";
import type { ReelsLang } from "./bhavishyaReelsToken";

export const REELS_BONUS_COLLECTION = "reels_bonus_questions";
export const MAX_REELS_BONUS_QUESTIONS = 2;
const LOCAL_PREFIX = "bgn_reels_bonus_v1_";

export interface ReelsBonusChartBasis {
  lagna: string;
  moonSign: string;
  nakshatra: string;
  pada?: number;
  currentDasha: string;
  shaniTransit?: string;
  guruTransit?: string;
}

export interface ReelsBonusQuestionEntry {
  index: number; // 1 or 2
  question: string;
  answer: string;
  paragraphs: string[];
  chartBasis?: ReelsBonusChartBasis;
  askedAt: string;
}

export interface ReelsBonusRecord {
  reelId: string;
  devoteeName: string;
  dob: string;
  timeHm: string;
  place: string;
  lang: ReelsLang;
  priestName: string;
  questionsAsked: number; // Strictly 0, 1, or 2
  maxQuestions: number; // Always 2
  entries: ReelsBonusQuestionEntry[];
  source: "firestore" | "local";
  createdAt: string;
  updatedAt: string;
}

export interface ReelsBonusMeta {
  reelId: string;
  devoteeName: string;
  dob: string;
  timeHm: string;
  place: string;
  lang: ReelsLang;
  priestName: string;
}

function emptyRecord(reelId: string, source: "firestore" | "local"): ReelsBonusRecord {
  const now = new Date().toISOString();
  return {
    reelId,
    devoteeName: "",
    dob: "",
    timeHm: "",
    place: "",
    lang: "en",
    priestName: "",
    questionsAsked: 0,
    maxQuestions: MAX_REELS_BONUS_QUESTIONS,
    entries: [],
    source,
    createdAt: now,
    updatedAt: now
  };
}

function readLocal(reelId: string): ReelsBonusRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${LOCAL_PREFIX}${reelId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReelsBonusRecord>;
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries.slice(0, MAX_REELS_BONUS_QUESTIONS)
      : [];
    const count = Math.min(
      MAX_REELS_BONUS_QUESTIONS,
      Math.max(0, Number(parsed.questionsAsked ?? entries.length) || 0)
    );
    return {
      reelId,
      devoteeName: String(parsed.devoteeName || ""),
      dob: String(parsed.dob || ""),
      timeHm: String(parsed.timeHm || ""),
      place: String(parsed.place || ""),
      lang: (parsed.lang as ReelsLang) || "en",
      priestName: String(parsed.priestName || ""),
      questionsAsked: count,
      maxQuestions: MAX_REELS_BONUS_QUESTIONS,
      entries,
      source: "local",
      createdAt: String(parsed.createdAt || new Date().toISOString()),
      updatedAt: String(parsed.updatedAt || new Date().toISOString())
    };
  } catch {
    return null;
  }
}

function writeLocal(record: ReelsBonusRecord): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${LOCAL_PREFIX}${record.reelId}`, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeCloudDoc(reelId: string, data: Record<string, unknown>): ReelsBonusRecord {
  const entriesRaw = Array.isArray(data.entries) ? data.entries : [];
  const entries: ReelsBonusQuestionEntry[] = entriesRaw
    .slice(0, MAX_REELS_BONUS_QUESTIONS)
    .map((e, i) => {
      const item = (e || {}) as Partial<ReelsBonusQuestionEntry>;
      return {
        index: typeof item.index === "number" ? item.index : i + 1,
        question: String(item.question || ""),
        answer: String(item.answer || ""),
        paragraphs: Array.isArray(item.paragraphs) ? item.paragraphs.map(String) : [String(item.answer || "")],
        chartBasis: item.chartBasis,
        askedAt: String(item.askedAt || new Date().toISOString())
      };
    });
  const count = Math.min(
    MAX_REELS_BONUS_QUESTIONS,
    Math.max(0, Number(data.questionsAsked ?? entries.length) || entries.length)
  );
  return {
    reelId,
    devoteeName: String(data.devoteeName || ""),
    dob: String(data.dob || ""),
    timeHm: String(data.timeHm || ""),
    place: String(data.place || ""),
    lang: (data.lang as ReelsLang) || "en",
    priestName: String(data.priestName || ""),
    questionsAsked: count,
    maxQuestions: MAX_REELS_BONUS_QUESTIONS,
    entries,
    source: "firestore",
    createdAt: String(data.createdAt || new Date().toISOString()),
    updatedAt: String(data.updatedAt || new Date().toISOString())
  };
}

/**
 * Fetches the authoritative bonus question count & saved Q&A history for a given Reel link ID.
 * Always queries Cloud Firestore first; mirrors result locally for offline resilience.
 */
export async function getReelsBonusState(reelId: string): Promise<ReelsBonusRecord> {
  const cleanId = (reelId || "").trim();
  if (!cleanId) return emptyRecord("default", "local");

  if (firestore) {
    try {
      const ref = doc(firestore, REELS_BONUS_COLLECTION, cleanId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const rec = normalizeCloudDoc(cleanId, snap.data() as Record<string, unknown>);
        writeLocal(rec);
        return rec;
      }
      // Firestore answered authoritatively that 0 questions have been asked for this link
      const local = readLocal(cleanId);
      if (local && local.questionsAsked > 0) {
        return local;
      }
      return emptyRecord(cleanId, "firestore");
    } catch (err) {
      console.warn("[ReelsBonusDB] Firestore read unavailable, using local fallback:", err);
    }
  }

  return readLocal(cleanId) || emptyRecord(cleanId, "local");
}

/**
 * Pre-flight database validation before triggering AI narration so completed links
 * NEVER waste an API call or bypass the 2-question cap.
 */
export async function checkCanAskReelsBonusQuestion(reelId: string): Promise<{
  allowed: boolean;
  remaining: number;
  state: ReelsBonusRecord;
}> {
  const state = await getReelsBonusState(reelId);
  const remaining = Math.max(0, MAX_REELS_BONUS_QUESTIONS - state.questionsAsked);
  return {
    allowed: state.questionsAsked < MAX_REELS_BONUS_QUESTIONS,
    remaining,
    state
  };
}

export type CommitBonusResult =
  | { ok: true; state: ReelsBonusRecord; remaining: number }
  | { ok: false; reason: "limit_reached" | "error"; state: ReelsBonusRecord; remaining: number };

/**
 * Atomically verifies `questionsAsked < 2` inside a Firestore transaction and records
 * the newly answered question so concurrent tabs/clicks can NEVER exceed 2 questions.
 */
export async function commitReelsBonusAnswer(
  meta: ReelsBonusMeta,
  entryInput: Omit<ReelsBonusQuestionEntry, "index" | "askedAt">
): Promise<CommitBonusResult> {
  const cleanId = (meta.reelId || "").trim();
  const now = new Date().toISOString();

  if (firestore) {
    try {
      const ref = doc(firestore, REELS_BONUS_COLLECTION, cleanId);
      const txResult = await runTransaction(firestore, async (tx) => {
        const snap = await tx.get(ref);
        const current = snap.exists()
          ? normalizeCloudDoc(cleanId, snap.data() as Record<string, unknown>)
          : {
              ...emptyRecord(cleanId, "firestore"),
              devoteeName: meta.devoteeName,
              dob: meta.dob,
              timeHm: meta.timeHm,
              place: meta.place,
              lang: meta.lang,
              priestName: meta.priestName,
              createdAt: now
            };

        if (current.questionsAsked >= MAX_REELS_BONUS_QUESTIONS) {
          return { ok: false as const, state: current };
        }

        const nextIndex = current.questionsAsked + 1;
        const newEntry: ReelsBonusQuestionEntry = {
          ...entryInput,
          index: nextIndex,
          askedAt: now
        };
        const updated: ReelsBonusRecord = {
          ...current,
          devoteeName: meta.devoteeName || current.devoteeName,
          dob: meta.dob || current.dob,
          timeHm: meta.timeHm || current.timeHm,
          place: meta.place || current.place,
          lang: meta.lang || current.lang,
          priestName: meta.priestName || current.priestName,
          questionsAsked: nextIndex,
          maxQuestions: MAX_REELS_BONUS_QUESTIONS,
          entries: [...current.entries, newEntry].slice(0, MAX_REELS_BONUS_QUESTIONS),
          source: "firestore",
          updatedAt: now
        };

        tx.set(ref, {
          reelId: updated.reelId,
          devoteeName: updated.devoteeName,
          dob: updated.dob,
          timeHm: updated.timeHm,
          place: updated.place,
          lang: updated.lang,
          priestName: updated.priestName,
          questionsAsked: updated.questionsAsked,
          maxQuestions: updated.maxQuestions,
          entries: updated.entries,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt
        });

        return { ok: true as const, state: updated };
      });

      writeLocal(txResult.state);
      const remaining = Math.max(0, MAX_REELS_BONUS_QUESTIONS - txResult.state.questionsAsked);
      return txResult.ok
        ? { ok: true, state: txResult.state, remaining }
        : { ok: false, reason: "limit_reached", state: txResult.state, remaining };
    } catch (err) {
      console.warn("[ReelsBonusDB] Transaction unavailable, falling back to local enforcement:", err);
    }
  }

  // Local fallback enforcement (offline / unit tests)
  const localCurrent = readLocal(cleanId) || {
    ...emptyRecord(cleanId, "local"),
    devoteeName: meta.devoteeName,
    dob: meta.dob,
    timeHm: meta.timeHm,
    place: meta.place,
    lang: meta.lang,
    priestName: meta.priestName,
    createdAt: now
  };

  if (localCurrent.questionsAsked >= MAX_REELS_BONUS_QUESTIONS) {
    return {
      ok: false,
      reason: "limit_reached",
      state: localCurrent,
      remaining: 0
    };
  }

  const nextIndex = localCurrent.questionsAsked + 1;
  const newEntry: ReelsBonusQuestionEntry = {
    ...entryInput,
    index: nextIndex,
    askedAt: now
  };
  const updated: ReelsBonusRecord = {
    ...localCurrent,
    questionsAsked: nextIndex,
    entries: [...localCurrent.entries, newEntry].slice(0, MAX_REELS_BONUS_QUESTIONS),
    source: "local",
    updatedAt: now
  };
  writeLocal(updated);
  return {
    ok: true,
    state: updated,
    remaining: Math.max(0, MAX_REELS_BONUS_QUESTIONS - updated.questionsAsked)
  };
}
