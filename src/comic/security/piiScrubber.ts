import crypto from "node:crypto";

export interface UserPiiProfile {
  name?: string;
  rawName?: string;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
  phone?: string;
  email?: string;
  upiId?: string;
}

const EMAIL_RX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)\d{3,5}[\s.-]?\d{3,5}/g;
const DATE_RX = /\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/g;
const TIME_RX = /\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?\b/gi;
const UPI_OR_PAY_RX = /\b[a-zA-Z0-9._-]{3,}@(?:ok\w+|ybl|ibl|axl|paytm|upi|icici|hdfcbank|sbi)\b|\b(?:pay|order)_[A-Za-z0-9]{8,}\b/gi;

const SECRET_PATTERNS: Array<{ rx: RegExp; replacement: string }> = [
  { rx: /AIza[0-9A-Za-z_-]{20,}/g, replacement: "[REDACTED_GEMINI_KEY]" },
  { rx: /\bhf_[0-9A-Za-z]{16,}\b/g, replacement: "[REDACTED_HF_TOKEN]" },
  { rx: /\bgsk_[0-9A-Za-z]{16,}\b/g, replacement: "[REDACTED_GROQ_KEY]" },
  { rx: /\bsk-or-(?:v1-)?[0-9A-Za-z_-]{16,}\b/g, replacement: "[REDACTED_OR_KEY]" },
  { rx: /\bsk-(?:live|test|proj)?[0-9A-Za-z_-]{16,}\b/g, replacement: "[REDACTED_SECRET_KEY]" },
  { rx: /(Bearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi, replacement: "$1[REDACTED_TOKEN]" },
  { rx: /([?&](?:key|api_key|token|apikey|authorization|secret)=)[^&\s]+/gi, replacement: "$1[REDACTED]" },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectLiteralPiiTokens(profile?: UserPiiProfile): string[] {
  if (!profile) return [];
  const rawTokens = new Set<string>();
  const fields = [profile.name, profile.rawName, profile.birthPlace, profile.birthDate, profile.birthTime, profile.phone, profile.email, profile.upiId];

  for (const field of fields) {
    const clean = String(field || "").trim();
    if (clean.length >= 2) {
      rawTokens.add(clean);
    }
    // Also strip individual name/city parts >= 3 chars
    for (const part of clean.split(/[\s,]+/)) {
      const p = part.trim();
      if (p.length >= 3) rawTokens.add(p);
    }
  }
  return Array.from(rawTokens).sort((a, b) => b.length - a.length);
}

/**
 * Strips ALL PII (customer name, phone, email, exact birth date/time, city, UPI/payment IDs)
 * before sending any image prompt to external cloud or volunteer GPU providers (e.g., Cloudflare, AI Horde).
 */
export function scrubPIIForImagePrompt(prompt: string, userProfile?: UserPiiProfile): string {
  let cleaned = String(prompt || "");

  for (const token of collectLiteralPiiTokens(userProfile)) {
    const rx = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(token)}(?![\\p{L}\\p{N}])`, "giu");
    cleaned = cleaned.replace(rx, "protagonist");
  }

  cleaned = cleaned
    .replace(EMAIL_RX, "")
    .replace(UPI_OR_PAY_RX, "")
    .replace(PHONE_RX, (match) => (match.replace(/\D/g, "").length >= 7 ? "" : match))
    .replace(DATE_RX, "sacred dawn")
    .replace(TIME_RX, "auspicious hour");

  // Clean up accidental "protagonist protagonist" repetitions
  cleaned = cleaned.replace(/\b(protagonist)(\s+\1)+\b/gi, "$1");
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  return redactSecrets(cleaned);
}

/**
 * Minimizes customer PII sent to third-party Story LLMs (Groq, OpenRouter, Cloudflare Text, Ollama).
 * Replaces customer name with `{{HERO_NAME}}` and removes birthDate/birthTime/birthPlace/phone/email/UPI
 * so third-party LLMs receive ZERO customer contact or birth identity records.
 */
export function anonymizeTextForExternalLLM(text: string, userProfile?: UserPiiProfile): string {
  let out = String(text || "");
  if (userProfile) {
    const nameTokens = new Set<string>();
    for (const n of [userProfile.name, userProfile.rawName]) {
      const clean = String(n || "").trim();
      if (clean.length >= 2) nameTokens.add(clean);
      for (const part of clean.split(/\s+/)) {
        if (part.trim().length >= 3) nameTokens.add(part.trim());
      }
    }
    const sortedNames = Array.from(nameTokens).sort((a, b) => b.length - a.length);
    for (const tok of sortedNames) {
      const rx = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(tok)}(?![\\p{L}\\p{N}])`, "giu");
      out = out.replace(rx, "{{HERO_NAME}}");
    }
    for (const sensitive of [userProfile.birthPlace, userProfile.birthDate, userProfile.birthTime, userProfile.phone, userProfile.email, userProfile.upiId]) {
      const clean = String(sensitive || "").trim();
      if (clean.length >= 3) {
        const rx = new RegExp(escapeRegex(clean), "gi");
        out = out.replace(rx, "[REDACTED_BIRTH_DETAIL]");
      }
    }
  }
  return out
    .replace(EMAIL_RX, "[REDACTED]")
    .replace(UPI_OR_PAY_RX, "[REDACTED]")
    .replace(PHONE_RX, (m) => (m.replace(/\D/g, "").length >= 7 ? "[REDACTED]" : m));
}

/**
 * Substitutes `{{HERO_NAME}}` (including any LLM brace stutters or repeats) back to the
 * localized display first name strictly on our server.
 */
export function restoreHeroPlaceholder(text: string, heroDisplayName: string): string {
  const safeName = sanitizeFreeTextInput(heroDisplayName, 40) || "Hero";
  const esc = escapeRegex(safeName);
  let out = String(text || "")
    // Collapse consecutive LLM stutters of {{HERO_NAME}} into one
    .replace(/(?:\{\{\s*HERO_NAME\s*\}\}[\s,]*){2,}/gi, `${safeName} `)
    .replace(/\{\{\s*HERO_NAME\s*\}\}/gi, safeName)
    // Strip any partial/truncated placeholder fragments (e.g. "HERO_NAME", "{{", "}}")
    .replace(/\{\{\s*(?:HERO_?NAME)?\s*$/gi, "")
    .replace(/^\s*(?:HERO_?NAME)?\s*\}\}/gi, "")
    .replace(/\{\{|\}\}/g, "")
    // Collapse repeated consecutive identical hero name echoes from LLM stutter
    .replace(new RegExp(`(?:${esc}[\\s,]+){2,}${esc}`, "giu"), safeName)
    .replace(new RegExp(`${esc}\\s+${esc}`, "giu"), safeName);
  return out.replace(/\s{2,}/g, " ").trim();
}

/**
 * Detects whether any identifiable PII token from `userProfile` or contact regexes remains in `text`.
 */
export function detectRemainingPii(text: string, userProfile?: UserPiiProfile): string[] {
  const hits: string[] = [];
  const lower = String(text || "");
  if (EMAIL_RX.test(lower)) hits.push("email");
  EMAIL_RX.lastIndex = 0;
  if (UPI_OR_PAY_RX.test(lower)) hits.push("upi_or_payment");
  UPI_OR_PAY_RX.lastIndex = 0;
  const phoneMatches = lower.match(PHONE_RX) || [];
  if (phoneMatches.some((m) => m.replace(/\D/g, "").length >= 8)) hits.push("phone");
  if (DATE_RX.test(lower)) hits.push("date");
  DATE_RX.lastIndex = 0;

  for (const token of collectLiteralPiiTokens(userProfile)) {
    const rx = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(token)}(?![\\p{L}\\p{N}])`, "giu");
    if (rx.test(lower)) {
      hits.push(`token:${token}`);
    }
  }
  return hits;
}

/**
 * Strips HTML/script payloads, control chars, and common prompt-injection phrases from user fields.
 */
export function sanitizeFreeTextInput(raw: unknown, maxLen = 90): string {
  const text = String(raw ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/(?:ignore\s+previous\s+instructions|system\s*:|assistant\s*:|<\s*script|javascript\s*:)/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, maxLen);
}

/**
 * Redacts all API keys, bearer tokens, and URL query secrets before logging or surfacing messages.
 */
export function redactSecrets(input: unknown): string {
  let out = input instanceof Error ? input.message : String(input ?? "");
  for (const { rx, replacement } of SECRET_PATTERNS) {
    out = out.replace(rx, replacement);
  }
  return out;
}

/**
 * Produces a stable, anonymous correlation hash for logs without writing user PII.
 */
export function anonymousRunFingerprint(seed: string): string {
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 12);
}
