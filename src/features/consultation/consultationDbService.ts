/**
 * Baggona Panchanga - Consultation Firestore Database Service
 * Manages 20-minute timed consultation sessions, start triggers, auto-expiry,
 * contact profile updates, 1-minute bonus extension, database purging,
 * and cryptographic tamper-proof URL token encoding.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit
} from "firebase/firestore";
import { firestore } from "../../services/firebase";
import type {
  ConsultationSession,
  CreateConsultationInput,
  ConsultationChatMessage,
  ConsultationQuestionRecord,
  ConsultationReview,
  DevoteeQuestionGroup,
  ConsultationTelemetry,
  ConsultationRulingRecord,
  ConsultationGender,
  ConsultationPackageTier,
  ConsultationPaymentStatus
} from "./consultationTypes";
import {
  getInitialPriestGreeting,
  normalizeConsultationGender
} from "./consultationTypes";

const SESSIONS_COL = "consultation_sessions";
const QUESTIONS_COL = "consultation_questions";
const REVIEWS_COL = "consultation_reviews";
const LOCAL_STORAGE_PREFIX = "bgn_consultation_";
const LOCAL_CHAT_BACKUP_PREFIX = "bgn_consultation_chat_history_";
const LOCAL_RECENT_INDEX_KEY = "bgn_consultation_recent_ids";
const LOCAL_QUESTIONS_KEY = "bgn_consultation_questions_list";
const LOCAL_REVIEWS_KEY = "bgn_consultation_reviews_list";
const READ_ONLY_PDF_GRACE_MINUTES = 360; // 6 hours after 20-min Q&A ends
const CIPHER_SALT = "BAGGONA_GOKARNA_VEDIC_CONSULTATION_2026";

/**
 * Generates an URL-safe unique session token (e.g., bgn_9f8a2b3c4d)
 */
export function generateSessionToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let rand = "";
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    const bytes = new Uint8Array(10);
    cryptoObj.getRandomValues(bytes);
    for (let i = 0; i < 10; i++) {
      rand += chars.charAt(bytes[i] % chars.length);
    }
  } else {
    for (let i = 0; i < 10; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }
  return `bgn_${rand}`;
}

/**
 * Computes a deterministic rolling checksum for tamper detection
 */
export function computeTokenChecksum(str: string): string {
  let hash = 5381;
  const full = `${str}_${CIPHER_SALT}`;
  for (let i = 0; i < full.length; i++) {
    hash = ((hash << 5) + hash) + full.charCodeAt(i);
    hash = hash & 0x7FFFFFFF;
  }
  return hash.toString(36);
}

export interface SecureTokenMeta {
  gender?: ConsultationGender;
  packageTier?: ConsultationPackageTier;
}

/**
 * Obfuscates and encodes a session token with an integrity checksum.
 * Optional metadata (gender / packageTier) is encoded backward-compatibly:
 * 1-arg calls produce the exact compact sessionId token as before.
 */
export function encodeSecureConsultationToken(
  sessionId: string,
  meta?: SecureTokenMeta
): string {
  const normalizedGender = meta?.gender ? normalizeConsultationGender(meta.gender) : undefined;
  const metaSuffixParts: string[] = [];
  if (normalizedGender && normalizedGender !== "unspecified") {
    metaSuffixParts.push(`g=${normalizedGender}`);
  }
  if (meta?.packageTier) {
    metaSuffixParts.push(`t=${meta.packageTier}`);
  }
  const plainPayload =
    metaSuffixParts.length > 0 ? `${sessionId}|${metaSuffixParts.join("|")}` : sessionId;

  const key = CIPHER_SALT;
  const chars: string[] = [];
  for (let i = 0; i < plainPayload.length; i++) {
    const code = plainPayload.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    chars.push(String.fromCharCode(code));
  }
  const rawObfuscated = chars.join("");

  // Convert to Base64URL
  let encodedPayload = "";
  try {
    if (typeof Buffer !== "undefined") {
      encodedPayload = Buffer.from(rawObfuscated, "binary").toString("base64url");
    } else {
      encodedPayload = btoa(rawObfuscated).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
  } catch {
    encodedPayload = btoa(unescape(encodeURIComponent(rawObfuscated)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  const checksum = computeTokenChecksum(encodedPayload);
  return `bgn_cst_${encodedPayload}.${checksum}`;
}

/**
 * Decodes and verifies the integrity of an encoded consultation token.
 * Supports both legacy 1-arg session tokens and new tokens carrying optional gender/packageTier metadata.
 * If modified, tampered, or corrupted, returns isValid: false.
 */
export function decodeSecureConsultationToken(rawToken: string): {
  isValid: boolean;
  sessionId: string | null;
  gender?: ConsultationGender;
  packageTier?: ConsultationPackageTier;
  error?: string;
} {
  if (!rawToken || typeof rawToken !== "string") {
    return { isValid: false, sessionId: null, error: "Empty token" };
  }

  let trimmed = rawToken.trim();
  try {
    trimmed = decodeURIComponent(trimmed);
  } catch {
    // Keep trimmed
  }

  // Strip query param prefixes if passed (e.g. "id=bgn_cst_..." or "session=bgn_...")
  trimmed = trimmed.replace(/^(id|session|token)=/, "");

  // Encrypted secure token format: bgn_cst_<payload>.<checksum>
  if (trimmed.startsWith("bgn_cst_")) {
    const parts = trimmed.slice("bgn_cst_".length).split(".");
    if (parts.length !== 2) {
      return { isValid: false, sessionId: null, error: "Invalid token structure" };
    }
    const [payload, expectedChecksum] = parts;
    const actualChecksum = computeTokenChecksum(payload);
    if (actualChecksum !== expectedChecksum) {
      return { isValid: false, sessionId: null, error: "Tampered token checksum mismatch" };
    }

    try {
      let binaryStr = "";
      if (typeof Buffer !== "undefined") {
        binaryStr = Buffer.from(payload, "base64url").toString("binary");
      } else {
        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const pad = base64.length % 4 ? "=".repeat(4 - (base64.length % 4)) : "";
        binaryStr = atob(base64 + pad);
      }

      // Reverse XOR with CIPHER_SALT
      const key = CIPHER_SALT;
      const chars: string[] = [];
      for (let i = 0; i < binaryStr.length; i++) {
        const code = binaryStr.charCodeAt(i) ^ key.charCodeAt(i % key.length);
        chars.push(String.fromCharCode(code));
      }
      const decrypted = chars.join("");
      const segments = decrypted.split("|");
      const sessionId = segments[0];
      if (!sessionId || !sessionId.startsWith("bgn_")) {
        return { isValid: false, sessionId: null, error: "Decrypted session ID invalid" };
      }

      let gender: ConsultationGender | undefined;
      let packageTier: ConsultationPackageTier | undefined;
      for (let i = 1; i < segments.length; i++) {
        const seg = segments[i];
        if (seg.startsWith("g=")) {
          gender = normalizeConsultationGender(seg.slice(2));
        } else if (seg.startsWith("t=")) {
          const t = seg.slice(2) as ConsultationPackageTier;
          if (
            t === "trial" ||
            t === "standard" ||
            t === "extension" ||
            t === "family" ||
            t === "vip" ||
            t === "karma"
          ) {
            packageTier = t;
          }
        }
      }

      return {
        isValid: true,
        sessionId,
        ...(gender ? { gender } : {}),
        ...(packageTier ? { packageTier } : {})
      };
    } catch {
      return { isValid: false, sessionId: null, error: "Failed to decode token" };
    }
  }

  // Fallback for raw session tokens e.g. bgn_abcdef123 or session=bgn_... (strictly when not bgn_cst_)
  if (trimmed.startsWith("bgn_") && !trimmed.includes(".")) {
    const cleanId = trimmed.toLowerCase();
    if (/^bgn_[a-z0-9]{8,15}$/.test(cleanId)) {
      return { isValid: true, sessionId: cleanId };
    }
  }

  return { isValid: false, sessionId: null, error: "Unrecognized token format" };
}

/**
 * Strict Phone Number Validator:
 * Accepts 10-digit Indian numbers (with optional +91 or 0 prefix) or international E.164 (7-15 digits)
 */
export function isValidPhoneNumber(phone: string): boolean {
  if (!phone) return false;
  const clean = phone.trim().replace(/[\s\-()]/g, "");
  const indianRegex = /^(?:\+?91|0)?[6-9]\d{9}$/;
  const internationalRegex = /^\+?[1-9]\d{6,14}$/;
  return indianRegex.test(clean) || internationalRegex.test(clean);
}

/**
 * Strict Email Address Validator:
 * RFC 5322 compliant regex for standard email addresses
 */
export function isValidEmailAddress(email: string): boolean {
  if (!email) return false;
  const clean = email.trim();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(clean);
}

/**
 * Sanitizes object data before writing to Firestore
 */
function sanitize<T extends Record<string, any>>(obj: T): T {
  return JSON.parse(JSON.stringify(obj, (_, v) => (v === undefined ? null : v)));
}

/**
 * Stores session in local storage and session storage for resilient offline caching
 */
function saveLocalSession(session: ConsultationSession): void {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(LOCAL_STORAGE_PREFIX + session.id, JSON.stringify(session));
    }
  } catch {
    // Ignore error
  }
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(LOCAL_STORAGE_PREFIX + session.id, JSON.stringify(session));
      const rawIndex = localStorage.getItem(LOCAL_RECENT_INDEX_KEY);
      let ids: string[] = rawIndex ? JSON.parse(rawIndex) : [];
      if (!ids.includes(session.id)) {
        ids.unshift(session.id);
        if (ids.length > 50) ids = ids.slice(0, 50);
        localStorage.setItem(LOCAL_RECENT_INDEX_KEY, JSON.stringify(ids));
      }
    }
  } catch (err) {
    console.warn("[consultationDb] LocalStorage cache write failed:", err);
  }
}

/**
 * Retrieves session from session storage or local storage cache
 */
function getLocalSession(id: string): ConsultationSession | null {
  try {
    if (typeof sessionStorage !== "undefined") {
      const rawSession = sessionStorage.getItem(LOCAL_STORAGE_PREFIX + id);
      if (rawSession) return JSON.parse(rawSession);
    }
  } catch {
    // Ignore error
  }
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(LOCAL_STORAGE_PREFIX + id);
      if (raw) return JSON.parse(raw);
    }
  } catch {
    // Ignore error
  }
  return null;
}

/**
 * Removes session from local storage cache
 */
function removeLocalSession(id: string): void {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(LOCAL_STORAGE_PREFIX + id);
      sessionStorage.removeItem(LOCAL_CHAT_BACKUP_PREFIX + id);
    }
  } catch {
    // Ignore error
  }
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(LOCAL_STORAGE_PREFIX + id);
      localStorage.removeItem(LOCAL_CHAT_BACKUP_PREFIX + id);
      const rawIndex = localStorage.getItem(LOCAL_RECENT_INDEX_KEY);
      if (rawIndex) {
        let ids: string[] = JSON.parse(rawIndex);
        ids = ids.filter((item) => item !== id);
        localStorage.setItem(LOCAL_RECENT_INDEX_KEY, JSON.stringify(ids));
      }
    }
  } catch {
    // Ignore error
  }
}

/**
 * Evaluates session lifecycle timings:
 * - Pending sessions are NEVER expired or deleted
 * - If now >= expiresAt (20m or 21m), sets status = expired (blocks new Q&A) while keeping answers readable/PDF-downloadable for 6 hours
 * - If now >= deleteAt (6h after Q&A expiry), deletes permanently from Firestore and local cache
 */
export async function processSessionLifecycle(session: ConsultationSession): Promise<ConsultationSession> {
  // CRITICAL GUARD: Pending sessions MUST NEVER be expired or deleted!
  if (session.status === "pending") {
    return session;
  }

  if (session.status === "deleted") {
    removeLocalSession(session.id);
    return {
      ...session,
      status: "deleted",
      messages: [],
      rulingsLedger: []
    };
  }

  const now = Date.now();
  const expiresAtMs = session.expiresAt ? new Date(session.expiresAt).getTime() : null;
  const fallbackDeleteAtMs = expiresAtMs
    ? expiresAtMs + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000
    : null;
  const deleteAtMs = session.deleteAt ? new Date(session.deleteAt).getTime() : fallbackDeleteAtMs;

  // 1. Check if 6-hour read/PDF grace period after 20-minute Q&A has elapsed -> Auto-delete!
  if (deleteAtMs && now >= deleteAtMs) {
    try {
      if (firestore) {
        await deleteDoc(doc(firestore, SESSIONS_COL, session.id));
      }
    } catch (e) {
      console.warn("[consultationDb] Firestore auto-delete error:", e);
    }
    removeLocalSession(session.id);
    return {
      ...session,
      status: "deleted",
      messages: [],
      rulingsLedger: []
    };
  }

  // 2. Check if 20 minutes (or 21 minutes if bonus claimed) have elapsed -> Disable Q&A, keep answers & PDF available for 6 hours!
  if (session.status === "active" && expiresAtMs && now >= expiresAtMs) {
    session.status = "expired";
    session.rulingsLedger = [];
    session.graceDeleteMinutes = READ_ONLY_PDF_GRACE_MINUTES;
    if (!session.deleteAt) {
      session.deleteAt = new Date(expiresAtMs + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000).toISOString();
    }
    try {
      if (firestore) {
        await setDoc(
          doc(firestore, SESSIONS_COL, session.id),
          {
            status: "expired",
            rulingsLedger: [],
            deleteAt: session.deleteAt,
            graceDeleteMinutes: READ_ONLY_PDF_GRACE_MINUTES
          },
          { merge: true }
        );
      }
    } catch (e) {
      console.warn("[consultationDb] Firestore expire status update error:", e);
    }
    saveLocalSession(session);
    return session;
  }

  // 3. If session is already marked expired within the 6-hour read/PDF window, retain messages & ensure deleteAt exists
  if (session.status === "expired") {
    let changed = false;
    if (session.rulingsLedger && session.rulingsLedger.length > 0) {
      session.rulingsLedger = [];
      changed = true;
    }
    if (!session.deleteAt) {
      const baseMs = expiresAtMs || now;
      session.deleteAt = new Date(baseMs + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000).toISOString();
      session.graceDeleteMinutes = READ_ONLY_PDF_GRACE_MINUTES;
      changed = true;
    }
    if (changed) {
      saveLocalSession(session);
    }
    return session;
  }

  return session;
}

/**
 * Creates a brand new 20-minute Consultation Session
 */
export async function createConsultationSession(input: CreateConsultationInput): Promise<ConsultationSession> {
  const id = generateSessionToken();
  const normalizedGender =
    input.gender !== undefined ? normalizeConsultationGender(input.gender) : undefined;
  const session: ConsultationSession = {
    id,
    name: input.name.trim() || "ಭಕ್ತರು",
    dob: input.dob,
    tob: input.tob,
    place: input.place.trim() || "Gokarna",
    lat: input.lat !== undefined ? input.lat : 14.5479,
    lng: input.lng !== undefined ? input.lng : 74.3188,
    timezone: input.timezone !== undefined ? input.timezone : 5.5,
    language: input.language,
    ...(normalizedGender ? { gender: normalizedGender } : {}),
    ...(input.paymentStatus ? { paymentStatus: input.paymentStatus } : {}),
    ...(input.amountInr !== undefined ? { amountInr: input.amountInr } : {}),
    ...(input.packageTier ? { packageTier: input.packageTier } : {}),
    ...(input.razorpayOrderId ? { razorpayOrderId: input.razorpayOrderId } : {}),
    ...(input.paidExtensionsCount !== undefined
      ? { paidExtensionsCount: input.paidExtensionsCount }
      : input.paymentStatus === "paid"
        ? { paidExtensionsCount: 0 }
        : {}),
    createdAt: new Date().toISOString(),
    status: "pending",
    startedAt: null,
    expiresAt: null,
    deleteAt: null,
    userPhone: undefined,
    userEmail: undefined,
    hasProvidedContact: false,
    bonusMinuteClaimed: false,
    messages: [],
    durationMinutes: 20,
    graceDeleteMinutes: READ_ONLY_PDF_GRACE_MINUTES,
    priestName: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
    priestPhone: "9972339362"
  };

  // 1. Write to Firestore
  try {
    if (firestore) {
      const docRef = doc(firestore, SESSIONS_COL, id);
      await setDoc(docRef, sanitize(session));
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore write notice, falling back to local storage:", err);
  }

  // 2. Cache in localStorage
  saveLocalSession(session);

  return session;
}

/**
 * Fetches consultation session by token/ID with lifecycle verification
 */
export async function getConsultationSession(id: string): Promise<ConsultationSession | null> {
  if (!id) return null;

  let session: ConsultationSession | null = null;

  // 1. Try reading from Firestore
  try {
    if (firestore) {
      const docRef = doc(firestore, SESSIONS_COL, id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        session = snap.data() as ConsultationSession;
        saveLocalSession(session);
      }
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore read failed, checking local cache:", err);
  }

  // 2. Fallback to LocalStorage
  if (!session) {
    session = getLocalSession(id);
  }

  if (!session) return null;

  // 3. Process lifecycle (20-min expiry & 40-min auto-delete)
  return await processSessionLifecycle(session);
}

/**
 * Updates Devotee Contact Information (Mobile, Email, and optional Gender)
 */
export async function updateDevoteeContact(
  id: string,
  contact: { phone?: string; email?: string; gender?: ConsultationGender | string }
): Promise<ConsultationSession> {
  const current = await getConsultationSession(id);
  if (!current) {
    throw new Error("Consultation session not found.");
  }
  if (contact.phone) current.userPhone = contact.phone.trim();
  if (contact.email) current.userEmail = contact.email.trim();
  if (contact.gender !== undefined) {
    current.gender = normalizeConsultationGender(contact.gender);
  }
  const hasContactDetails = Boolean(contact.phone || contact.email || current.hasProvidedContact);
  if (hasContactDetails) {
    current.hasProvidedContact = true;
  }

  try {
    if (firestore) {
      const docRef = doc(firestore, SESSIONS_COL, id);
      await setDoc(
        docRef,
        sanitize({
          userPhone: current.userPhone || null,
          userEmail: current.userEmail || null,
          gender: current.gender || null,
          hasProvidedContact: current.hasProvidedContact || false
        }),
        { merge: true }
      );
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore contact update notice:", err);
  }

  saveLocalSession(current);
  return current;
}

function estimateAgeYearsFromDob(dob?: string): number | undefined {
  if (!dob || typeof dob !== "string") return undefined;
  const parsed = new Date(`${dob.trim()}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return undefined;
  const age = (Date.now() - parsed.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  if (!Number.isFinite(age) || age < 0) return undefined;
  return Math.floor(age);
}

/**
 * User clicks "Start Timer" popup -> Activates the 20-minute countdown!
 */
export async function startConsultationTimer(id: string): Promise<ConsultationSession> {
  const current = await getConsultationSession(id);
  if (!current) {
    throw new Error("Consultation session not found.");
  }

  if (current.status === "active") {
    return current; // already started
  }

  if (current.status === "expired" || current.status === "deleted") {
    throw new Error("Cannot start an expired or deleted session.");
  }

  const startedAtDate = new Date();
  const expiresAtDate = new Date(startedAtDate.getTime() + 20 * 60 * 1000); // +20 minutes Q&A
  const deleteAtDate = new Date(expiresAtDate.getTime() + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000); // +6 hours read/PDF window after Q&A ends

  current.startedAt = startedAtDate.toISOString();
  current.expiresAt = expiresAtDate.toISOString();
  current.deleteAt = deleteAtDate.toISOString();
  current.graceDeleteMinutes = READ_ONLY_PDF_GRACE_MINUTES;
  current.status = "active";

  // Automatically insert the personalized priest welcome greeting if empty
  if (!current.messages || current.messages.length === 0) {
    const snap = current.kundliSnapshot;
    const greetingText = getInitialPriestGreeting(
      current.language,
      current.name,
      snap
        ? {
            lagna: snap.lagnaRashi,
            moonRashi: snap.moonRashi,
            nakshatra: snap.nakshatra,
            currentDasha: snap.currentDasha,
            ageYears: estimateAgeYearsFromDob(current.dob),
            gender: current.gender
          }
        : undefined
    );
    const welcomeMsg: ConsultationChatMessage = {
      id: `welcome_${Date.now()}`,
      sender: "astrologer",
      text: greetingText,
      timestamp: startedAtDate.toISOString()
    };
    current.messages = [welcomeMsg];
  }

  try {
    if (firestore) {
      const docRef = doc(firestore, SESSIONS_COL, id);
      await setDoc(
        docRef,
        sanitize({
          startedAt: current.startedAt,
          expiresAt: current.expiresAt,
          deleteAt: current.deleteAt,
          status: "active",
          messages: current.messages
        }),
        { merge: true }
      );
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore start update failed:", err);
  }

  saveLocalSession(current);
  return current;
}

/**
 * Claims a 1-Minute Bonus Extension (Maximum 1 bonus allowed, extending duration from 20m to 21m)
 */
export async function claimBonusMinute(id: string): Promise<ConsultationSession> {
  const current = await getConsultationSession(id);
  if (!current) {
    throw new Error("Consultation session not found.");
  }
  if (current.status !== "active") {
    throw new Error("Cannot add bonus time to an inactive or expired session.");
  }
  if (current.bonusMinuteClaimed) {
    return current; // already claimed
  }

  const currentExpiry = current.expiresAt ? new Date(current.expiresAt).getTime() : Date.now();
  const newExpiry = new Date(currentExpiry + 60 * 1000); // +1 minute (60,000ms)
  const newDeleteAt = new Date(newExpiry.getTime() + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000); // Keep full 6-hour read/PDF grace after Q&A ends
  const nextDurationMinutes = (current.durationMinutes || 20) + 1;
  current.expiresAt = newExpiry.toISOString();
  current.deleteAt = newDeleteAt.toISOString();
  current.durationMinutes = nextDurationMinutes;
  current.graceDeleteMinutes = READ_ONLY_PDF_GRACE_MINUTES;
  current.bonusMinuteClaimed = true;

  try {
    if (firestore) {
      const docRef = doc(firestore, SESSIONS_COL, id);
      await setDoc(
        docRef,
        sanitize({
          expiresAt: current.expiresAt,
          deleteAt: current.deleteAt,
          durationMinutes: nextDurationMinutes,
          graceDeleteMinutes: READ_ONLY_PDF_GRACE_MINUTES,
          bonusMinuteClaimed: true
        }),
        { merge: true }
      );
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore bonus update notice:", err);
  }

  saveLocalSession(current);
  return current;
}

/**
 * Canonical alias for 1-minute last-minute grace extension alongside paid extensions.
 */
export const grantLastMinuteGraceExtension = claimBonusMinute;

/**
 * Extends an active or recently expired consultation session by paid minutes (e.g. +10 min Razorpay top-up)
 * while maintaining the full 6-hour read & downloadable PDF window afterward.
 */
export async function extendConsultationPaidMinutes(
  sessionId: string,
  additionalMinutes: number = 10,
  paymentMeta?: {
    amountInr?: number;
    razorpayOrderId?: string;
    packageTier?: ConsultationPackageTier;
    paymentStatus?: ConsultationPaymentStatus;
  }
): Promise<ConsultationSession> {
  if (!Number.isFinite(additionalMinutes) || additionalMinutes <= 0) {
    throw new Error("Additional minutes must be a positive number.");
  }
  const current = await getConsultationSession(sessionId);
  if (!current) {
    throw new Error("Consultation session not found.");
  }
  if (current.status === "deleted") {
    throw new Error("Cannot extend a permanently deleted consultation session.");
  }

  const now = Date.now();
  const existingExpiryMs = current.expiresAt ? new Date(current.expiresAt).getTime() : now;
  const baseMs =
    current.status === "active" && Number.isFinite(existingExpiryMs) && existingExpiryMs > now
      ? existingExpiryMs
      : now;

  const newExpiry = new Date(baseMs + additionalMinutes * 60 * 1000);
  const newDeleteAt = new Date(newExpiry.getTime() + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000);

  current.startedAt = current.startedAt || new Date(now).toISOString();
  current.expiresAt = newExpiry.toISOString();
  current.deleteAt = newDeleteAt.toISOString();
  current.graceDeleteMinutes = READ_ONLY_PDF_GRACE_MINUTES;
  current.durationMinutes = (current.durationMinutes || 20) + additionalMinutes;
  current.status = "active";
  current.paidExtensionsCount = (current.paidExtensionsCount || 0) + 1;
  current.paymentStatus = paymentMeta?.paymentStatus || "paid";

  if (paymentMeta?.amountInr !== undefined) {
    current.amountInr = (current.amountInr || 0) + paymentMeta.amountInr;
  }
  if (paymentMeta?.razorpayOrderId) {
    current.razorpayOrderId = paymentMeta.razorpayOrderId;
  }
  if (paymentMeta?.packageTier) {
    current.packageTier = paymentMeta.packageTier;
  }

  try {
    if (firestore) {
      const docRef = doc(firestore, SESSIONS_COL, sessionId);
      await setDoc(
        docRef,
        sanitize({
          startedAt: current.startedAt,
          expiresAt: current.expiresAt,
          deleteAt: current.deleteAt,
          graceDeleteMinutes: current.graceDeleteMinutes,
          durationMinutes: current.durationMinutes,
          status: "active",
          paidExtensionsCount: current.paidExtensionsCount,
          paymentStatus: current.paymentStatus,
          amountInr: current.amountInr,
          razorpayOrderId: current.razorpayOrderId,
          packageTier: current.packageTier
        }),
        { merge: true }
      );
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore paid extension update notice:", err);
  }

  saveLocalSession(current);
  return current;
}

const sessionWriteQueues = new Map<string, Promise<unknown>>();

function enqueueSessionWrite<T>(sessionId: string, op: () => Promise<T>): Promise<T> {
  const prev = sessionWriteQueues.get(sessionId) ?? Promise.resolve();
  const next = prev.then(op, op);
  const tracked = next
    .catch(() => undefined)
    .finally(() => {
      if (sessionWriteQueues.get(sessionId) === tracked) {
        sessionWriteQueues.delete(sessionId);
      }
    });
  sessionWriteQueues.set(sessionId, tracked);
  return next;
}

/**
 * Appends a message to the consultation conversation and atomically updates the rulings ledger
 */
export async function addConsultationMessage(
  id: string,
  message: ConsultationChatMessage,
  updatedLedger?: ConsultationRulingRecord[],
  options?: { allowGraceForInFlightReply?: boolean }
): Promise<void> {
  return enqueueSessionWrite(id, async () => {
    const current = await getConsultationSession(id);
    if (!current) {
      throw new Error(`Consultation session not found: ${id}`);
    }

    // Reconcile any locally cached messages that haven't replicated to Firestore yet
    const localCopy = getLocalSession(id);
    const mergedById = new Map<string, ConsultationChatMessage>();
    if (localCopy && Array.isArray(localCopy.messages) && localCopy.status !== "deleted") {
      for (const m of localCopy.messages) {
        if (m && m.id) mergedById.set(m.id, m);
      }
    }
    if (Array.isArray(current.messages)) {
      for (const m of current.messages) {
        if (m && m.id) mergedById.set(m.id, m);
      }
    }
    current.messages = Array.from(mergedById.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Strict Security Sandbox: Expired or deleted sessions cannot accept new messages,
    // except an in-flight astrologer answer completing within 45s of expiry for an already-accepted question.
    const nowMs = Date.now();
    const expiryMs = current.expiresAt ? new Date(current.expiresAt).getTime() : 0;
    const deleteMs = current.deleteAt ? new Date(current.deleteAt).getTime() : 0;
    const isDeleted = current.status === "deleted" || (deleteMs > 0 && nowMs >= deleteMs);
    const isExpired = current.status === "expired" || (expiryMs > 0 && nowMs >= expiryMs);
    const lastMsg = current.messages[current.messages.length - 1];
    const canSaveInFlightReply =
      Boolean(options?.allowGraceForInFlightReply) &&
      !isDeleted &&
      message.sender === "astrologer" &&
      lastMsg?.sender === "user" &&
      (expiryMs === 0 || nowMs - expiryMs <= 45000);

    if (isDeleted || (isExpired && !canSaveInFlightReply)) {
      console.warn(`[consultationDb] Security Guard: Rejected message append for expired/deleted session ${id}`);
      throw new Error(`Consultation session has expired. New messages are strictly rejected.`);
    }

    if (!current.messages.some((m) => m.id === message.id)) {
      current.messages.push(message);
    }
    if (updatedLedger && updatedLedger.length > 0) {
      current.rulingsLedger = updatedLedger;
    }
    saveLocalSession(current);

    try {
      if (firestore) {
        const docRef = doc(firestore, SESSIONS_COL, id);
        const payload: Record<string, any> = {
          messages: current.messages
        };
        if (current.rulingsLedger && current.rulingsLedger.length > 0) {
          payload.rulingsLedger = current.rulingsLedger;
        }
        await setDoc(docRef, sanitize(payload), { merge: true });
      }
    } catch (err) {
      console.warn("[consultationDb] Firestore add message failed:", err);
    }
  });
}

/**
 * Persists updated Astrological Rulings Ledger in the database
 */
export async function saveConsultationRulingsLedger(
  id: string,
  rulingsLedger: ConsultationRulingRecord[]
): Promise<void> {
  return enqueueSessionWrite(id, async () => {
    const current = await getConsultationSession(id);
    if (!current) return;
    current.rulingsLedger = rulingsLedger;
    saveLocalSession(current);
    try {
      if (firestore) {
        const docRef = doc(firestore, SESSIONS_COL, id);
        await setDoc(docRef, sanitize({ rulingsLedger }), { merge: true });
      }
    } catch (err) {
      console.warn("[consultationDb] Firestore rulings ledger save notice:", err);
    }
  });
}

/**
 * Purges all ephemeral historical conversation data (messages & rulings) for an expired session
 */
export async function purgeExpiredConsultationSession(id: string): Promise<void> {
  try {
    if (firestore) {
      await setDoc(
        doc(firestore, SESSIONS_COL, id),
        {
          status: "expired",
          messages: [],
          rulingsLedger: []
        },
        { merge: true }
      );
    }
  } catch (e) {
    console.warn("[consultationDb] Firestore purge expired session notice:", e);
  }
  const local = getLocalSession(id);
  if (local) {
    local.status = "expired";
    local.messages = [];
    local.rulingsLedger = [];
    saveLocalSession(local);
  }
}

/**
 * Marks a session as Q&A-expired while preserving answers for the 6-hour read/PDF window.
 */
export async function expireConsultationSession(id: string): Promise<void> {
  const now = Date.now();
  const existing = getLocalSession(id);
  const expiresAtIso =
    existing?.expiresAt && new Date(existing.expiresAt).getTime() <= now
      ? existing.expiresAt
      : new Date(now).toISOString();
  const deleteAtIso =
    existing?.deleteAt && new Date(existing.deleteAt).getTime() > now + 60 * 60 * 1000
      ? existing.deleteAt
      : new Date(now + READ_ONLY_PDF_GRACE_MINUTES * 60 * 1000).toISOString();

  try {
    if (firestore) {
      await setDoc(
        doc(firestore, SESSIONS_COL, id),
        {
          status: "expired",
          expiresAt: expiresAtIso,
          deleteAt: deleteAtIso,
          graceDeleteMinutes: READ_ONLY_PDF_GRACE_MINUTES,
          rulingsLedger: []
        },
        { merge: true }
      );
    }
  } catch (e) {
    console.warn("[consultationDb] Firestore expire notice:", e);
  }
  if (existing) {
    existing.status = "expired";
    existing.expiresAt = expiresAtIso;
    existing.deleteAt = deleteAtIso;
    existing.graceDeleteMinutes = READ_ONLY_PDF_GRACE_MINUTES;
    existing.rulingsLedger = [];
    saveLocalSession(existing);
  }
}

/**
 * Manually deletes a consultation session
 */
export async function deleteConsultationSession(id: string): Promise<void> {
  try {
    if (firestore) {
      await deleteDoc(doc(firestore, SESSIONS_COL, id));
    }
  } catch (e) {
    console.warn("[consultationDb] Firestore delete notice:", e);
  }
  removeLocalSession(id);
}

/**
 * Lists recent consultation sessions for the admin / priest management dashboard
 */
export async function listRecentConsultationSessions(): Promise<ConsultationSession[]> {
  const results: ConsultationSession[] = [];
  const visitedIds = new Set<string>();

  // 1. Fetch from Firestore if available
  try {
    if (firestore) {
      const q = query(collection(firestore, SESSIONS_COL), orderBy("createdAt", "desc"), limit(120));
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        const item = d.data() as ConsultationSession;
        const processed = await processSessionLifecycle(item);
        if (processed.status !== "deleted") {
          results.push(processed);
          visitedIds.add(processed.id);
        }
      }
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore list error, relying on local storage:", err);
  }

  // 2. Merge local storage index
  try {
    const rawIndex = localStorage.getItem(LOCAL_RECENT_INDEX_KEY);
    if (rawIndex) {
      const ids: string[] = JSON.parse(rawIndex);
      for (const id of ids) {
        if (!visitedIds.has(id)) {
          const localItem = getLocalSession(id);
          if (localItem) {
            const processed = await processSessionLifecycle(localItem);
            if (processed.status !== "deleted") {
              results.push(processed);
              visitedIds.add(processed.id);
            }
          }
        }
      }
    }
  } catch {
    // Ignore error
  }

  // Sort by createdAt descending
  return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Records every devotee question in Firestore and localStorage
 */
export async function recordConsultationQuestion(
  record: ConsultationQuestionRecord
): Promise<void> {
  // 1. Save to local storage for instant offline access
  try {
    const raw = localStorage.getItem(LOCAL_QUESTIONS_KEY);
    let list: ConsultationQuestionRecord[] = raw ? JSON.parse(raw) : [];
    // Prepend, prevent duplicate id, limit to 500 items
    list = [record, ...list.filter((q) => q.id !== record.id)].slice(0, 500);
    localStorage.setItem(LOCAL_QUESTIONS_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn("[consultationDb] Local question save notice:", e);
  }

  // 2. Persist in Firestore collection "consultation_questions"
  try {
    if (firestore) {
      const docRef = doc(firestore, QUESTIONS_COL, record.id);
      await setDoc(docRef, sanitize(record), { merge: true });
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore question save error:", err);
  }
}

/**
 * Fetches all logged devotee questions from Firestore and localStorage
 */
export async function listAllConsultationQuestions(): Promise<ConsultationQuestionRecord[]> {
  const map = new Map<string, ConsultationQuestionRecord>();

  // 1. Fetch from Firestore
  try {
    if (firestore) {
      const q = query(collection(firestore, QUESTIONS_COL), orderBy("timestamp", "desc"), limit(200));
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        const item = d.data() as ConsultationQuestionRecord;
        map.set(item.id, item);
      }
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore list questions notice:", err);
  }

  // 2. Merge local storage
  try {
    const raw = localStorage.getItem(LOCAL_QUESTIONS_KEY);
    if (raw) {
      const list: ConsultationQuestionRecord[] = JSON.parse(raw);
      for (const item of list) {
        if (!map.has(item.id)) {
          map.set(item.id, item);
        }
      }
    }
  } catch {
    // Ignore error
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/**
 * Submits a 5-Star Rating and Feedback review for a consultation session
 */
export async function submitConsultationReview(
  review: ConsultationReview
): Promise<void> {
  // 1. Save locally and flag as submitted
  try {
    localStorage.setItem(`bgn_review_${review.sessionId}`, JSON.stringify(review));
    localStorage.setItem(`bgn_review_submitted_${review.sessionId}`, "true");

    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    let list: ConsultationReview[] = raw ? JSON.parse(raw) : [];
    list = [review, ...list.filter((r) => r.id !== review.id)].slice(0, 300);
    localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn("[consultationDb] Local review save notice:", e);
  }

  // 2. Persist in Firestore collection "consultation_reviews"
  try {
    if (firestore) {
      const docRef = doc(firestore, REVIEWS_COL, review.id);
      await setDoc(docRef, sanitize(review), { merge: true });
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore review save error:", err);
  }
}

/**
 * Lists all consultation reviews from Firestore and localStorage
 */
export async function listAllConsultationReviews(): Promise<ConsultationReview[]> {
  const map = new Map<string, ConsultationReview>();

  // 1. Fetch from Firestore
  try {
    if (firestore) {
      const q = query(collection(firestore, REVIEWS_COL), orderBy("timestamp", "desc"), limit(100));
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        const item = d.data() as ConsultationReview;
        map.set(item.id, item);
      }
    }
  } catch (err) {
    console.warn("[consultationDb] Firestore list reviews notice:", err);
  }

  // 2. Merge local storage
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    if (raw) {
      const list: ConsultationReview[] = JSON.parse(raw);
      for (const item of list) {
        if (!map.has(item.id)) {
          map.set(item.id, item);
        }
      }
    }
  } catch {
    // Ignore error
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/**
 * Checks whether the user has already submitted or dismissed the review modal for this session
 */
export function hasUserReviewedOrDismissedSession(sessionId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const submitted = localStorage.getItem(`bgn_review_submitted_${sessionId}`) === "true";
    const dismissed = localStorage.getItem(`bgn_review_dismissed_${sessionId}`) === "true";
    return submitted || dismissed;
  } catch {
    return false;
  }
}

/**
 * Flags that the user has dismissed/skipped the review modal so they are never prompted again
 */
export function markSessionReviewDismissed(sessionId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`bgn_review_dismissed_${sessionId}`, "true");
  } catch {
    // Ignore error
  }
}

/**
 * Aggregates complete consultation telemetry for Super Admin & Priest dashboard
 */
export async function getConsultationTelemetry(): Promise<ConsultationTelemetry> {
  const [sessions, allQuestions, allReviews] = await Promise.all([
    listRecentConsultationSessions(),
    listAllConsultationQuestions(),
    listAllConsultationReviews()
  ]);

  const userMap = new Map<string, DevoteeQuestionGroup>();

  for (const q of allQuestions) {
    const key = q.userId || q.userPhone || q.userName || "unknown";
    let group = userMap.get(key);
    if (!group) {
      group = {
        userId: key,
        userName: q.userName || "ಭಕ್ತರು (Devotee)",
        userPhone: q.userPhone || "",
        userEmail: q.userEmail || "",
        totalQuestions: 0,
        lastActive: q.timestamp,
        questions: []
      };
      userMap.set(key, group);
    }
    group.totalQuestions += 1;
    group.questions.push(q);
    if (new Date(q.timestamp).getTime() > new Date(group.lastActive).getTime()) {
      group.lastActive = q.timestamp;
    }
  }

  // Also integrate sessions that haven't asked questions yet into user stats
  for (const s of sessions) {
    const key = s.userPhone || s.name || s.id;
    if (!userMap.has(key)) {
      userMap.set(key, {
        userId: key,
        userName: s.name,
        userPhone: s.userPhone || "",
        userEmail: s.userEmail || "",
        totalQuestions: 0,
        lastActive: s.createdAt,
        questions: []
      });
    }
  }

  const questionsByDevotee = Array.from(userMap.values()).sort(
    (a, b) => b.totalQuestions - a.totalQuestions
  );

  const totalReviews = allReviews.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (allReviews.reduce((sum, r) => sum + (r.rating || 5), 0) / totalReviews).toFixed(1)
        )
      : 5.0;

  return {
    totalSessions: sessions.length,
    totalQuestions: allQuestions.length,
    totalUniqueUsers: userMap.size,
    averageRating,
    totalReviews,
    questionsByDevotee,
    allQuestions,
    allReviews
  };
}

