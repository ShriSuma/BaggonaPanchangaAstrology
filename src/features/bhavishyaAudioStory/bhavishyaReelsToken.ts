/**
 * Baggona Panchanga — Bhavishya Reels Token Codec & Optional Birth-Time Precision Helper
 *
 * Full 7-Language Support: kn, hi, te, ta, ml, mr, en
 * Optional Birth Time Support: exact, morning, afternoon, evening, night, date_only
 * Compact UTF-8 Base64URL tokens (`bgn_rl_...`) matching repo's `bgn_bq_` convention.
 */

export type BirthTimePrecision =
  | "exact"
  | "morning"
  | "afternoon"
  | "evening"
  | "night"
  | "date_only";

export type ReelsLang = "kn" | "hi" | "te" | "ta" | "ml" | "mr" | "en";

export const ALL_REELS_LANGS: Array<{ code: ReelsLang; nativeLabel: string }> = [
  { code: "kn", nativeLabel: "ಕನ್ನಡ (KN)" },
  { code: "hi", nativeLabel: "हिन्दी (HI)" },
  { code: "te", nativeLabel: "తెలుగు (TE)" },
  { code: "ta", nativeLabel: "தமிழ் (TA)" },
  { code: "ml", nativeLabel: "മലയാളം (ML)" },
  { code: "mr", nativeLabel: "मराठी (MR)" },
  { code: "en", nativeLabel: "English (EN)" }
];

export interface BirthTimeBandMeta {
  id: BirthTimePrecision;
  anchorTime: string;
  rangeLabel: string;
  isApproximate: boolean;
  labels: Record<ReelsLang, string>;
  accuracyNote: Record<ReelsLang, string>;
}

export const BIRTH_TIME_BANDS: BirthTimeBandMeta[] = [
  {
    id: "exact",
    anchorTime: "09:00",
    rangeLabel: "HH:mm",
    isApproximate: false,
    labels: {
      kn: "ನಿಖರ ಸಮಯ",
      hi: "सटीक समय",
      te: "ఖచ్చిత సమయం",
      ta: "துல்லிய நேரம்",
      ml: "കൃത്യമായ സമയം",
      mr: "अचूक वेळ",
      en: "Exact Time"
    },
    accuracyNote: {
      kn: "ಲಗ್ನ, ರಾಶಿ, ನಕ್ಷತ್ರ ಮತ್ತು ದಶಾ ಸಂಪೂರ್ಣ ನಿಖರವಾಗಿವೆ.",
      hi: "लग्न, राशि, नक्षत्र और दशा पूर्णतः सटीक हैं।",
      te: "లగ్నం, రాశి, నక్షత్రం & దశ పూర్తిగా ఖచ్చితమైనవి.",
      ta: "லக்னம், ராசி, நட்சத்திரம் & தசை துல்லியமானவை.",
      ml: "ലഗ്നം, രാശി, നക്ഷത്രം, ദശ എന്നിവ കൃത്യമാണ്.",
      mr: "लग्न, रास, नक्षत्र आणि दशा अचूक आहेत.",
      en: "Lagna, Moon Rashi, Nakshatra & Dasha are exact."
    }
  },
  {
    id: "morning",
    anchorTime: "09:00",
    rangeLabel: "6 AM – 12 PM",
    isApproximate: true,
    labels: {
      kn: "ಬೆಳಿಗ್ಗೆ (6–12)",
      hi: "सुबह (6–12)",
      te: "ఉదయం (6–12)",
      ta: "காலை (6–12)",
      ml: "രാവിലെ (6–12)",
      mr: "सकाळी (6–12)",
      en: "Morning (6–12)"
    },
    accuracyNote: {
      kn: "ಅಂದಾಜು ಬೆಳಿಗ್ಗೆ 9:00 — ರಾಶಿ, ನಕ್ಷತ್ರ & ದಶಾ ನಿಖರ; ಲಗ್ನ ಅಂದಾಜು.",
      hi: "अनुमानित प्रातः 9:00 — राशि, नक्षत्र & दशा सटीक; लग्न अनुमानित।",
      te: "సుమారు ఉదయం 9:00 — రాశి, నక్షత్రం & దశ ఖచ్చితం; లగ్నం సుమారు.",
      ta: "தோராய காலை 9:00 — ராசி, நட்சத்திரம் & தசை துல்லியம்; லக்னம் தோராயம்.",
      ml: "ഏകദേശം രാവിലെ 9:00 — രാശി, നക്ഷത്രം, ദശ കൃത്യം; ലഗ്നം ഏകദേശം.",
      mr: "अंदाजे सकाळी 9:00 — रास, नक्षत्र व दशा अचूक; लग्न अंदाजे.",
      en: "Anchored at 09:00 AM — Moon Rashi, Nakshatra & Dasha accurate; Lagna approximate."
    }
  },
  {
    id: "afternoon",
    anchorTime: "14:00",
    rangeLabel: "12 PM – 5 PM",
    isApproximate: true,
    labels: {
      kn: "ಮಧ್ಯಾಹ್ನ (12–5)",
      hi: "दोपहर (12–5)",
      te: "మధ్యాహ్నం (12–5)",
      ta: "மதியம் (12–5)",
      ml: "ഉച്ചയ്ക്ക് (12–5)",
      mr: "दुपारी (12–5)",
      en: "Afternoon (12–5)"
    },
    accuracyNote: {
      kn: "ಅಂದಾಜು ಮಧ್ಯಾಹ್ನ 2:00 — ರಾಶಿ, ನಕ್ಷತ್ರ & ದಶಾ ನಿಖರ; ಲಗ್ನ ಅಂದಾಜು.",
      hi: "अनुमानित दोपहर 2:00 — राशि, नक्षत्र & दशा सटीक; लग्न अनुमानित।",
      te: "సుమారు మధ్యాహ్నం 2:00 — రాశి, నక్షత్రం & దశ ఖచ్చితం; లగ్నం సుమారు.",
      ta: "தோராய மதியம் 2:00 — ராசி, நட்சத்திரம் & தசை துல்லியம்; லக்னம் தோராயம்.",
      ml: "ഏകദേശം ഉച്ചയ്ക്ക് 2:00 — രാശി, നക്ഷത്രം, ദശ കൃത്യം; ലഗ്നം ഏകദേശം.",
      mr: "अंदाजे दुपारी 2:00 — रास, नक्षत्र व दशा अचूक; लग्न अंदाजे.",
      en: "Anchored at 02:00 PM — Moon Rashi, Nakshatra & Dasha accurate; Lagna approximate."
    }
  },
  {
    id: "evening",
    anchorTime: "18:30",
    rangeLabel: "5 PM – 9 PM",
    isApproximate: true,
    labels: {
      kn: "ಸಂಜೆ (5–9)",
      hi: "शाम (5–9)",
      te: "సాయంత్రం (5–9)",
      ta: "மாலை (5–9)",
      ml: "വൈകുന്നേരം (5–9)",
      mr: "संध्याकाळी (5–9)",
      en: "Evening (5–9)"
    },
    accuracyNote: {
      kn: "ಅಂದಾಜು ಸಂಜೆ 6:30 — ರಾಶಿ, ನಕ್ಷತ್ರ & ದಶಾ ನಿಖರ; ಲಗ್ನ ಅಂದಾಜು.",
      hi: "अनुमानित शाम 6:30 — राशि, नक्षत्र & दशा सटीक; लग्न अनुमानित।",
      te: "సుమారు సాయంత్రం 6:30 — రాశి, నక్షత్రం & దశ ఖచ్చితం; లగ్నం సుమారు.",
      ta: "தோராய மாலை 6:30 — ராசி, நட்சத்திரம் & தசை துல்லியம்; லக்னம் தோராயம்.",
      ml: "ഏകദേശം വൈകുന്നേരം 6:30 — രാശി, നക്ഷത്രം, ദശ കൃത്യം; ലഗ്നം ഏകദേശം.",
      mr: "अंदाजे संध्याकाळी 6:30 — रास, नक्षत्र व दशा अचूक; लग्न अंदाजे.",
      en: "Anchored at 06:30 PM — Moon Rashi, Nakshatra & Dasha accurate; Lagna approximate."
    }
  },
  {
    id: "night",
    anchorTime: "23:00",
    rangeLabel: "9 PM – 6 AM",
    isApproximate: true,
    labels: {
      kn: "ರಾತ್ರಿ (9–6)",
      hi: "रात (9–6)",
      te: "రాత్రి (9–6)",
      ta: "இரவு (9–6)",
      ml: "രാത്രി (9–6)",
      mr: "रात्री (9–6)",
      en: "Night (9–6)"
    },
    accuracyNote: {
      kn: "ಅಂದಾಜು ರಾತ್ರಿ 11:00 — ರಾಶಿ, ನಕ್ಷತ್ರ & ದಶಾ ನಿಖರ; ಲಗ್ನ ಅಂದಾಜು.",
      hi: "अनुमानित रात 11:00 — राशि, नक्षत्र & दशा सटीक; लग्न अनुमानित।",
      te: "సుమారు రాత్రి 11:00 — రాశి, నక్షత్రం & దశ ఖచ్చితం; లగ్నం సుమారు.",
      ta: "தோராய இரவு 11:00 — ராசி, நட்சத்திரம் & தசை துல்லியம்; லக்னம் தோராயம்.",
      ml: "ഏകദേശം രാത്രി 11:00 — രാശി, നക്ഷത്രം, ദശ കൃത്യം; ലഗ്നം ഏകദേശം.",
      mr: "अंदाजे रात्री 11:00 — रास, नक्षत्र व दशा अचूक; लग्न अंदाजे.",
      en: "Anchored at 11:00 PM — Moon Rashi, Nakshatra & Dasha accurate; Lagna approximate."
    }
  },
  {
    id: "date_only",
    anchorTime: "12:00",
    rangeLabel: "No Time",
    isApproximate: true,
    labels: {
      kn: "ದಿನಾಂಕ ಮಾತ್ರ",
      hi: "केवल तिथि",
      te: "తేదీ మాత్రమే",
      ta: "தேதி மட்டும்",
      ml: "തീയതി മാത്രം",
      mr: "फक्त तारीख",
      en: "Date Only"
    },
    accuracyNote: {
      kn: "ಚಂದ್ರ ಕುಂಡಲಿ ಮೋಡ್ (ಮಧ್ಯಾಹ್ನ 12:00) — ಸಮಯವಿಲ್ಲದ ಕಾರಣ ಲಗ್ನ ಅಂದಾಜಾಗಿರುತ್ತದೆ.",
      hi: "चंद्र कुंडली मोड (दोपहर 12:00) — समय अज्ञात होने से लग्न अनुमानित है।",
      te: "చంద్ర కుండలి మోడ్ (మధ్యాహ్నం 12:00) — సమయం లేనందున లగ్నం సుమారుగా ఉంటుంది.",
      ta: "சந்திர ஜாதக முறை (மதியம் 12:00) — நேரம் இல்லாததால் லக்னம் தோராயமானது.",
      ml: "ചന്ദ്ര കുണ്ഡലി മോഡ് (ഉച്ചയ്ക്ക് 12:00) — സമയം ഇല്ലാത്തതിനാൽ ലഗ്നം ഏകദേശമാണ്.",
      mr: "चंद्र कुंडली मोड (दुपारी 12:00) — वेळ नसल्यामुळे लग्न अंदाजे आहे.",
      en: "Chandra Kundali mode (noon anchor) — since exact birth time is unknown, Lagna is marked approximate."
    }
  }
];

export function getTimeBandMeta(id: BirthTimePrecision): BirthTimeBandMeta {
  return BIRTH_TIME_BANDS.find((b) => b.id === id) || BIRTH_TIME_BANDS[0]!;
}

export function resolveEffectiveBirthTime(
  precision: BirthTimePrecision,
  exactTime?: string
): { timeHm: string; isApproximate: boolean } {
  if (precision === "exact" && exactTime && /^\d{2}:\d{2}$/.test(exactTime.trim())) {
    return { timeHm: exactTime.trim(), isApproximate: false };
  }
  const meta = getTimeBandMeta(precision);
  return { timeHm: meta.anchorTime, isApproximate: true };
}

export function formatTimeDisplayForBand(
  precision: BirthTimePrecision,
  exactTime: string,
  lang: ReelsLang
): string {
  if (precision === "exact") {
    return exactTime || "09:00";
  }
  const meta = getTimeBandMeta(precision);
  return `~${meta.labels[lang] || meta.labels.en}`;
}

export interface BhavishyaReelsSeed {
  reelId?: string;
  name: string;
  priestName?: string;
  dob: string;
  timeHm: string;
  timePrecision: BirthTimePrecision;
  gender: "M" | "F";
  lang: ReelsLang;
  lat: number;
  lng: number;
  place: string;
  voiceId: string;
  maritalStatus?: string;
  childrenStatus?: string;
}

/**
 * Generates a unique, URL-safe ID for each newly created Reels link so its
 * 2-question bonus quota is isolated and persisted consistently in Firestore.
 */
export function generateReelId(): string {
  const ts = Date.now().toString(36);
  let rand = "";
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    const bytes = new Uint8Array(5);
    cryptoObj.getRandomValues(bytes);
    rand = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 8);
  } else {
    rand = Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  }
  return `rl_${ts}_${rand}`;
}

/**
 * Produces a deterministic fallback Reel ID for legacy tokens created before `reelId` existed
 * so opening the same link on any device always maps to the exact same Firestore document.
 */
export function deriveStableReelId(seed: Pick<BhavishyaReelsSeed, "reelId" | "name" | "dob" | "timeHm" | "place" | "lat" | "lng" | "lang">): string {
  if (seed.reelId && /^[a-zA-Z0-9_-]{4,48}$/.test(seed.reelId.trim())) {
    return seed.reelId.trim();
  }
  const canonical = `${seed.name.trim().toLowerCase()}|${seed.dob}|${seed.timeHm}|${seed.place.trim().toLowerCase()}|${Number(seed.lat || 0).toFixed(3)}|${Number(seed.lng || 0).toFixed(3)}|${seed.lang}`;
  let h1 = 0x811c9dc5;
  let h2 = 5381;
  for (let i = 0; i < canonical.length; i += 1) {
    const c = canonical.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = ((h2 << 5) + h2 + c) >>> 0;
  }
  return `rl_leg_${h1.toString(36)}${h2.toString(36)}`;
}

export const CITY_COORDINATE_PRESETS: Array<{ name: string; lat: number; lng: number }> = [
  { name: "Gokarna", lat: 14.5479, lng: 74.3188 },
  { name: "Kumta", lat: 14.4285, lng: 74.4184 },
  { name: "Karwar", lat: 14.8136, lng: 74.1292 },
  { name: "Sirsi", lat: 14.6196, lng: 74.8442 },
  { name: "Udupi", lat: 13.3409, lng: 74.7421 },
  { name: "Mangaluru", lat: 12.9141, lng: 74.856 },
  { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { name: "Mysuru", lat: 12.2958, lng: 76.6394 },
  { name: "Hubballi", lat: 15.3647, lng: 75.124 },
  { name: "Goa", lat: 15.4909, lng: 73.8278 },
  { name: "Mumbai", lat: 19.076, lng: 72.8777 },
  { name: "Pune", lat: 18.5204, lng: 73.8567 },
  { name: "Delhi", lat: 28.6139, lng: 77.209 },
  { name: "Hyderabad", lat: 17.385, lng: 78.4867 },
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Kochi", lat: 9.9312, lng: 76.2673 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { name: "Varanasi (Kashi)", lat: 25.3176, lng: 82.9739 },
  { name: "Dubai", lat: 25.2048, lng: 55.2708 },
  { name: "London", lat: 51.5072, lng: -0.1276 },
  { name: "New York", lat: 40.7128, lng: -74.006 },
  { name: "Singapore", lat: 1.3521, lng: 103.8198 },
  { name: "Sydney", lat: -33.8688, lng: 151.2093 }
];

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]!);
  }
  const b64 = typeof btoa === "function" ? btoa(bin) : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const norm = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = norm + "=".repeat((4 - (norm.length % 4)) % 4);
  if (typeof atob === "function") {
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(padded, "base64"));
}

const TOKEN_PREFIX = "bgn_rl_";

const VALID_PRECISIONS: BirthTimePrecision[] = [
  "exact",
  "morning",
  "afternoon",
  "evening",
  "night",
  "date_only"
];

const VALID_LANGS: ReelsLang[] = ["kn", "hi", "te", "ta", "ml", "mr", "en"];

export function normalizeReelsLang(lang?: string): ReelsLang {
  const base = (lang || "en").toLowerCase().split("-")[0];
  return VALID_LANGS.includes(base as ReelsLang) ? (base as ReelsLang) : "en";
}

export function encodeBhavishyaReelsToken(seed: BhavishyaReelsSeed): string {
  const compact: Record<string, unknown> = {
    n: (seed.name || "Devotee").trim().slice(0, 48),
    d: seed.dob,
    t: seed.timeHm,
    tp: seed.timePrecision,
    g: seed.gender,
    l: seed.lang,
    lt: Number((seed.lat || 14.55).toFixed(3)),
    lg: Number((seed.lng || 74.32).toFixed(3)),
    p: (seed.place || "Gokarna").trim().slice(0, 40),
    v: (seed.voiceId || "voice_sriram_pandit").trim().slice(0, 48),
    ms: seed.maritalStatus ? seed.maritalStatus.slice(0, 20) : undefined,
    cs: seed.childrenStatus ? seed.childrenStatus.slice(0, 20) : undefined
  };
  if (seed.priestName && seed.priestName.trim()) {
    compact.pn = seed.priestName.trim().slice(0, 48);
  }
  if (seed.reelId && seed.reelId.trim()) {
    compact.id = seed.reelId.trim().slice(0, 40);
  }
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return `${TOKEN_PREFIX}${bytesToBase64Url(bytes)}`;
}

export function decodeBhavishyaReelsToken(rawToken: string): BhavishyaReelsSeed | null {
  try {
    if (!rawToken || typeof rawToken !== "string") return null;
    const trimmed = rawToken.trim();
    const payload = trimmed.startsWith(TOKEN_PREFIX)
      ? trimmed.slice(TOKEN_PREFIX.length)
      : trimmed;
    if (!payload || payload.length < 8) return null;

    const bytes = base64UrlToBytes(payload);
    const json = new TextDecoder("utf-8").decode(bytes);
    const p = JSON.parse(json) as Record<string, unknown>;
    if (!p || typeof p.d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(p.d)) {
      return null;
    }

    const tp = VALID_PRECISIONS.includes(p.tp as BirthTimePrecision)
      ? (p.tp as BirthTimePrecision)
      : "exact";
    const resolved = resolveEffectiveBirthTime(tp, typeof p.t === "string" ? p.t : undefined);
    const lang = VALID_LANGS.includes(p.l as ReelsLang) ? (p.l as ReelsLang) : "kn";

    return {
      reelId: typeof p.id === "string" && p.id.trim() ? p.id.trim().slice(0, 40) : undefined,
      name: String(p.n || "Devotee").slice(0, 48),
      priestName: typeof p.pn === "string" && p.pn.trim() ? p.pn.trim().slice(0, 48) : undefined,
      dob: p.d,
      timeHm: resolved.timeHm,
      timePrecision: tp,
      gender: p.g === "F" ? "F" : "M",
      lang,
      lat: typeof p.lt === "number" && Number.isFinite(p.lt) ? p.lt : 14.5479,
      lng: typeof p.lg === "number" && Number.isFinite(p.lg) ? p.lg : 74.3188,
      place: String(p.p || "Gokarna").slice(0, 40),
      voiceId: String(p.v || "voice_sriram_pandit").slice(0, 48),
      maritalStatus: typeof p.ms === "string" ? p.ms : undefined,
      childrenStatus: typeof p.cs === "string" ? p.cs : undefined
    };
  } catch {
    return null;
  }
}

export function extractReelsTokenFromUrl(loc?: { pathname: string; search: string; hash: string }): string | null {
  const target = loc ?? (typeof window !== "undefined" ? window.location : null);
  if (!target) return null;
  try {
    const params = new URLSearchParams(target.search || "");
    const q = params.get("t") || params.get("token") || params.get("rt");
    if (q && q.length >= 8) return q;
    const match = (target.pathname || "").match(/\/bhavishya-reels\/([^/?#]+)/i);
    if (match?.[1]) return decodeURIComponent(match[1]);
    const hMatch = (target.hash || "").match(/[?&](?:t|token)=([^&]+)/i);
    if (hMatch?.[1]) return decodeURIComponent(hMatch[1]);
  } catch {
    return null;
  }
  return null;
}

export function buildBhavishyaReelsUrl(seed: BhavishyaReelsSeed, origin?: string): string {
  const baseOrigin =
    origin || (typeof window !== "undefined" ? window.location.origin : "https://baggonapanchanga.com");
  const token = encodeBhavishyaReelsToken(seed);
  return `${baseOrigin}/bhavishya-reels?t=${encodeURIComponent(token)}`;
}
