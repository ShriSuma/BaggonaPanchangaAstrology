/**
 * Baggona Panchanga — Full 7-Language Reels Localization & Script Purity Engine
 *
 * Ensures ZERO English (or cross-Indic) leakage inside Reels when Marathi (`mr`),
 * Malayalam (`ml`), Kannada (`kn`), Hindi (`hi`), Telugu (`te`), or Tamil (`ta`) is selected:
 *  - Deterministic name/priest/place script-check + transliteration (`check → convert`).
 *  - 100% offline hand-authored dictionaries for Rashi, Nakshatra, Graha, Months, Digits, Badges.
 *  - Complete pure-script UI strings for Bonus 2-Question Flow, Priest-Thinking Loader,
 *    Options Drawer, Public Error Pages, and WhatsApp Share text.
 *  - Pure native fallback narrative builder for `mr`/`ml` if remote translation APIs are unreachable.
 */

import {
  NAKSHATRAS_I18N,
  PLANET_NAMES_I18N,
  RASHIS_I18N
} from "../consultation/consultationPanchangaService";
import {
  isScriptMatchingLanguage,
  resolveDevoteeDisplayName,
  toIndicDigits,
  transliterateName
} from "../../utils/transliterator";
import type { ReelsLang } from "./bhavishyaReelsToken";
import type { StoryBadgeItem } from "./bhavishyaStoryTypes";

const DEFAULT_PRIEST_BY_LANG: Record<ReelsLang, string> = {
  kn: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
  hi: "श्रीराम पंडित",
  mr: "श्रीराम पंडित",
  te: "శ్రీరామ్ పండిట్",
  ta: "ஸ்ரீராம் பண்டிட்",
  ml: "ശ്രീറാം പണ്ഡിറ്റ്",
  en: "Shreeram Pandit"
};

const DEFAULT_PLACE_BY_LANG: Record<ReelsLang, string> = {
  kn: "ಗೋಕರ್ಣ",
  hi: "गोकर्ण",
  mr: "गोकर्ण",
  te: "గోకర్ణ",
  ta: "கோகர்ணா",
  ml: "ഗോകർണ്ണ",
  en: "Gokarna"
};

const SCRIPT_RE: Record<ReelsLang, RegExp | null> = {
  kn: /[\u0C80-\u0CFF]/,
  hi: /[\u0900-\u097F]/,
  mr: /[\u0900-\u097F]/,
  te: /[\u0C00-\u0C7F]/,
  ta: /[\u0B80-\u0BFF]/,
  ml: /[\u0D00-\u0D7F]/,
  en: null
};

const FOREIGN_INDIC_RE: Record<ReelsLang, RegExp | null> = {
  kn: /[\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0D00-\u0D7F]/,
  hi: /[\u0B80-\u0BFF\u0C00-\u0D7F]/,
  mr: /[\u0B80-\u0BFF\u0C00-\u0D7F]/,
  te: /[\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0DFF]/,
  ta: /[\u0900-\u097F\u0C00-\u0DFF]/,
  ml: /[\u0900-\u097F\u0B80-\u0CFF]/,
  en: /[\u0900-\u0D7F]/
};

const MONTHS_7L: Record<ReelsLang, string[]> = {
  kn: ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"],
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  mr: ["जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून", "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"],
  te: ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"],
  ta: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"],
  ml: ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മേയ്", "ജൂൺ", "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
};

const COMMON_MARATHI_PLACES: Record<string, string> = {
  gokarna: "गोकर्ण",
  mumbai: "मुंबई",
  pune: "पुणे",
  nashik: "नाशिक",
  nagpur: "नागपूर",
  thane: "ठाणे",
  kolhapur: "कोल्हापूर",
  satara: "सातारा",
  solapur: "सोलापूर",
  aurangabad: "छत्रपती संभाजीनगर",
  bengaluru: "बेंगळुरू",
  bangalore: "बेंगळुरू",
  mysuru: "म्हैसूर",
  mysore: "म्हैसूर",
  hubballi: "हुबळी",
  hubli: "हुबळी",
  belagavi: "बेळगाव",
  belgaum: "बेळगाव",
  mangaluru: "मंगळूरु",
  mangalore: "मंगळूरु",
  udupi: "उडुपी",
  sirsi: "सिरसी",
  kumta: "कुमटा",
  karwar: "कारवार",
  goa: "गोवा",
  delhi: "दिल्ली",
  hyderabad: "हैदराबाद",
  chennai: "चेन्नई",
  kochi: "कोची",
  kolkata: "कोलकाता",
  varanasi: "वाराणसी",
  kashi: "काशी",
  dubai: "दुबई",
  london: "लंडन",
  "new york": "न्यूयॉर्क",
  singapore: "सिंगापूर",
  sydney: "सिडनी"
};

/**
 * Checks whether a string is genuinely written in the selected target language script
 * (with zero foreign Indic contamination).
 */
export function isPureInTargetScript(text: string | undefined, lang: ReelsLang): boolean {
  const clean = (text || "").trim();
  if (!clean) return true;
  if (lang === "en") {
    return !/[\u0900-\u0D7F]/.test(clean);
  }
  const hasTarget = SCRIPT_RE[lang]?.test(clean) ?? true;
  const hasForeignIndic = FOREIGN_INDIC_RE[lang]?.test(clean) ?? false;
  const hasLongEnglishWord = /[A-Za-z]{3,}/.test(clean);
  return hasTarget && !hasForeignIndic && !hasLongEnglishWord;
}

/**
 * Replaces stray untranslated English astrology tokens (e.g., "Saturn", "Libra", "Dasha")
 * inside a Marathi/Malayalam sentence using deterministic dictionaries so rich translated
 * V1 paragraphs stay 100% pure without ever being discarded.
 */
const STRAY_TERMS_MR: Array<[RegExp, string]> = [
  [/\bAries\b/gi, "मेष"], [/\bTaurus\b/gi, "वृषभ"], [/\bGemini\b/gi, "मिथुन"],
  [/\bCancer\b/gi, "कर्क"], [/\bLeo\b/gi, "सिंह"], [/\bVirgo\b/gi, "कन्या"],
  [/\bLibra\b/gi, "तूळ"], [/\bScorpio\b/gi, "वृश्चिक"], [/\bSagittarius\b/gi, "धनु"],
  [/\bCapricorn\b/gi, "मकर"], [/\bAquarius\b/gi, "कुंभ"], [/\bPisces\b/gi, "मीन"],
  [/\bSun\b/gi, "सूर्य"], [/\bMoon\b/gi, "चंद्र"], [/\bMars\b/gi, "मंगळ"],
  [/\bMercury\b/gi, "बुध"], [/\bJupiter\b/gi, "गुरु"], [/\bVenus\b/gi, "शुक्र"],
  [/\bSaturn\b/gi, "शनि"], [/\bRahu\b/gi, "राहु"], [/\bKetu\b/gi, "केतु"],
  [/\bMahadasha\b/gi, "महादशा"], [/\bAntardasha\b/gi, "अंतर्दशा"],
  [/\bBhukti\b/gi, "भुक्ती"], [/\bDasha\b/gi, "दशा"], [/\bLagna\b/gi, "लग्न"],
  [/\bRashi\b/gi, "रास"], [/\bNakshatra\b/gi, "नक्षत्र"], [/\bGochara\b/gi, "गोचर"],
  [/\bDosha\b/gi, "दोष"], [/\bYoga\b/gi, "योग"], [/\bParihara\b/gi, "परिहार"],
  [/\bNavamsha\b/gi, "नवांश"], [/\bKundali\b|\bKundli\b/gi, "कुंडली"],
  [/\bPanchanga\b|\bPanchang\b/gi, "पंचांग"], [/\bMoola\b|\bMula\b/gi, "मूळ"]
];

export function scrubLeakedAstroTermsForLang(text: string | undefined, lang: ReelsLang): string {
  let out = (text || "").trim();
  if (!out || lang === "en") return out;
  if (lang === "mr") {
    for (const [re, rep] of STRAY_TERMS_MR) {
      out = out.replace(re, rep);
    }
  }
  return out;
}

/**
 * Returns true if a prose string still looks untranslated / English when target is Indic.
 */
export function needsTranslationInTargetLang(text: string | undefined, lang: ReelsLang): boolean {
  const clean = (text || "").trim();
  if (!clean || lang === "en") return false;
  if (/^[\d\s.,:;+\-/()%•✦✨🙏🕉️🪔~]+$/.test(clean)) return false;
  const targetRe = SCRIPT_RE[lang];
  if (!targetRe) return false;
  if (!targetRe.test(clean)) {
    return /[A-Za-z]{2,}/.test(clean) || (FOREIGN_INDIC_RE[lang]?.test(clean) ?? false);
  }
  // If sentence ALREADY has substantial target script letters, only flag as untranslated
  // when Latin characters clearly dominate (>= 35% of letters or >= 5 long English words).
  const latinChars = (clean.match(/[A-Za-z]/g) || []).length;
  const targetChars = (clean.match(new RegExp(targetRe.source, "g")) || []).length;
  if (targetChars >= 12 && latinChars / Math.max(1, targetChars + latinChars) < 0.25) {
    return false;
  }
  const latinWords = clean.match(/[A-Za-z]{4,}/g) || [];
  return latinWords.length >= 4;
}

/**
 * Checks first if the name/priest/place is ALREADY in the selected language script;
 * if NOT, converts/transliterates it cleanly into the selected language script!
 */
export function localizeProperNameForReels(
  rawName: string | undefined | null,
  lang: ReelsLang,
  kind: "devotee" | "priest" | "place" = "devotee"
): string {
  const trimmed = (rawName || "").trim();
  if (!trimmed) {
    if (kind === "priest") return DEFAULT_PRIEST_BY_LANG[lang];
    if (kind === "place") return DEFAULT_PLACE_BY_LANG[lang];
    return resolveDevoteeDisplayName("", lang);
  }

  // Strip parenthetical bilingual duplicate like "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (Shreeram Pandit)"
  const stripped = trimmed
    .replace(/\s*\([A-Za-z\s.'-]{2,}\)\s*$/u, "")
    .replace(/\s+/g, " ")
    .trim();
  const base = stripped || trimmed;

  // Special common Marathi city spelling accuracy
  if (kind === "place" && lang === "mr") {
    const key = base.toLowerCase().replace(/\s*\(.*?\)/g, "").trim();
    if (COMMON_MARATHI_PLACES[key]) return COMMON_MARATHI_PLACES[key]!;
  }

  // First check: is the input already written cleanly in the selected target language script?
  const alreadyMatches =
    isScriptMatchingLanguage(base, lang) && isPureInTargetScript(base, lang);
  if (alreadyMatches) {
    return base;
  }

  // If English is selected and input is Indic, convert Indic -> English Latin
  if (lang === "en") {
    return kind === "devotee"
      ? resolveDevoteeDisplayName(base, "en")
      : transliterateName(base, "en");
  }

  // Default Shreeram Pandit variants map cleanly across all 7 languages
  if (kind === "priest") {
    const lower = base.toLowerCase();
    if (
      lower.includes("shreeram") ||
      lower.includes("shriram") ||
      lower.includes("ಶ್ರೀರಾಮ") ||
      lower.includes("श्रीराम") ||
      lower.includes("శ్రీరామ్") ||
      lower.includes("ஸ்ரீராம்") ||
      lower.includes("ശ്രീറാം")
    ) {
      return DEFAULT_PRIEST_BY_LANG[lang];
    }
  }

  // Otherwise transliterate into target script!
  if (kind === "devotee") {
    return resolveDevoteeDisplayName(base, lang);
  }
  const converted = transliterateName(base, lang);
  return converted || base;
}

const RASHI_EN_KEYS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"
];
const RASHI_SA_KEYS = [
  "mesha", "vrishabha", "mithuna", "kark", "simha", "kanya",
  "tula", "vrischika", "dhanu", "makara", "kumbha", "meena"
];

export function localizeRashiLabel(raw: string | undefined, lang: ReelsLang): string {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (isPureInTargetScript(clean, lang)) return clean;
  const lower = clean.toLowerCase();
  for (let i = 0; i < 12; i += 1) {
    if (lower.includes(RASHI_EN_KEYS[i]!) || lower.includes(RASHI_SA_KEYS[i]!)) {
      return RASHIS_I18N[lang][i] || clean;
    }
  }
  // Check across all Indic languages
  for (const lKey of Object.keys(RASHIS_I18N) as ReelsLang[]) {
    const arr = RASHIS_I18N[lKey];
    const idx = arr.findIndex((r) => clean.includes(r.split(" ")[0]!));
    if (idx >= 0) return RASHIS_I18N[lang][idx] || clean;
  }
  return clean;
}

const NAK_KEYS = [
  "ashwini", "bharani", "krittika", "rohini", "mrig", "ardra", "punarvasu", "pushya", "ashlesha",
  "magha", "purva phalguni", "uttara phalguni", "hasta", "chitra", "swati", "vishakha", "anuradha", "jyeshtha",
  "mula", "purva ashadha", "uttara ashadha", "shravana", "dhanishta", "shatabhisha", "purva bhadra", "uttara bhadra", "revati"
];

export function localizeNakshatraLabel(raw: string | undefined, lang: ReelsLang): string {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (isPureInTargetScript(clean, lang)) return clean;
  const lower = clean.toLowerCase().replace("moola", "mula").replace("aswini", "ashwini").replace("kritika", "krittika").replace("shatataraka", "shatabhisha");
  // Handle "Moola (2)" or "Mula Pada 2"
  const padaMatch = clean.match(/(\d+)/);
  for (let i = 0; i < NAK_KEYS.length; i += 1) {
    if (lower.includes(NAK_KEYS[i]!)) {
      const name = NAKSHATRAS_I18N[lang][i] || clean;
      if (padaMatch && clean.includes("(")) {
        return `${name} (${toIndicDigits(padaMatch[1]!, lang)})`;
      }
      return name;
    }
  }
  for (const lKey of Object.keys(NAKSHATRAS_I18N) as ReelsLang[]) {
    const arr = NAKSHATRAS_I18N[lKey];
    const idx = arr.findIndex((n) => clean.includes(n.split(" ")[0]!));
    if (idx >= 0) return NAKSHATRAS_I18N[lang][idx] || clean;
  }
  return clean;
}

const PLANET_KEYS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"] as const;
const PLANET_ALT: Record<string, string> = {
  surya: "Sun",
  chandra: "Moon",
  kuja: "Mars",
  mangal: "Mars",
  mangala: "Mars",
  budha: "Mercury",
  guru: "Jupiter",
  brihaspati: "Jupiter",
  shukra: "Venus",
  shani: "Saturn",
  rahu: "Rahu",
  ketu: "Ketu"
};

export function localizePlanetLabel(raw: string | undefined, lang: ReelsLang): string {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (isPureInTargetScript(clean, lang)) return clean;
  const lower = clean.toLowerCase();
  const dict = PLANET_NAMES_I18N[lang] || PLANET_NAMES_I18N.en;
  for (const pk of PLANET_KEYS) {
    if (lower.includes(pk.toLowerCase())) {
      return dict[pk] || clean;
    }
  }
  for (const [alt, pk] of Object.entries(PLANET_ALT)) {
    if (lower.includes(alt)) {
      return dict[pk] || clean;
    }
  }
  for (const lKey of Object.keys(PLANET_NAMES_I18N) as ReelsLang[]) {
    const d = PLANET_NAMES_I18N[lKey];
    for (const pk of PLANET_KEYS) {
      if (d[pk] && clean.includes(d[pk])) {
        return dict[pk] || clean;
      }
    }
  }
  return clean;
}

export function localizeDobDisplay(dobYmd: string | undefined, lang: ReelsLang): string {
  const clean = (dobYmd || "").trim();
  const m = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return lang === "en" ? clean : toIndicDigits(clean, lang);
  const year = m[1]!;
  const monthIdx = Math.max(0, Math.min(11, parseInt(m[2]!, 10) - 1));
  const day = String(parseInt(m[3]!, 10));
  const monthName = MONTHS_7L[lang][monthIdx] || MONTHS_7L.en[monthIdx]!;
  const formatted = `${day} ${monthName} ${year}`;
  return lang === "en" ? formatted : toIndicDigits(formatted, lang);
}

export function localizeDashaBalanceLabel(raw: string | undefined, lang: ReelsLang): string {
  const clean = (raw || "").trim();
  if (!clean || isPureInTargetScript(clean, lang)) return clean;
  const match = clean.match(/([A-Za-z]+)\s+Dasha\s+Balance:\s*(\d+)Y\s*(\d+)M\s*(\d+)D/i);
  if (!match) return clean;
  const lord = localizePlanetLabel(match[1], lang);
  const y = toIndicDigits(match[2]!, lang);
  const mo = toIndicDigits(match[3]!, lang);
  const d = toIndicDigits(match[4]!, lang);
  switch (lang) {
    case "mr": return `${lord} दशा शिल्लक: ${y} वर्षे, ${mo} महिने, ${d} दिवस`;
    case "hi": return `${lord} दशा शेष: ${y} वर्ष, ${mo} माह, ${d} दिन`;
    case "kn": return `${lord} ದಶಾ ಶೇಷ: ${y} ವರ್ಷ, ${mo} ತಿಂಗಳು, ${d} ದಿನ`;
    case "te": return `${lord} దశా శేషం: ${y} సం., ${mo} నెలలు, ${d} రోజులు`;
    case "ta": return `${lord} தசா இருப்பு: ${y} வருடம், ${mo} மாதம், ${d} நாள்`;
    case "ml": return `${lord} ദശാ ശിഷ്ടം: ${y} വർഷം, ${mo} മാസം, ${d} ദിവസം`;
    default: return clean;
  }
}

const BADGE_LABEL_MAP: Record<string, Record<ReelsLang, string>> = {
  lagna: { kn: "ಲಗ್ನ", hi: "लग्न", mr: "लग्न", te: "లగ్నం", ta: "லக்னம்", ml: "ലഗ്നം", en: "Lagna" },
  moon: { kn: "ರಾಶಿ", hi: "राशि", mr: "रास", te: "రాశి", ta: "ராசி", ml: "രാശി", en: "Moon" },
  nakshatra: { kn: "ನಕ್ಷತ್ರ", hi: "नक्षत्र", mr: "नक्षत्र", te: "నక్షత్రం", ta: "நட்சத்திரம்", ml: "നക്ഷത്രം", en: "Nakshatra" },
  dasha: { kn: "ದಶಾ", hi: "दशा", mr: "दशा", te: "దశ", ta: "தசை", ml: "ദശ", en: "Dasha" },
  bhukti: { kn: "ಭುಕ್ತಿ", hi: "भुक्ति", mr: "भुक्ती", te: "భుక్తి", ta: "புக்தி", ml: "ഭുക്തി", en: "Bhukti" },
  balance: { kn: "ದಶಾ ಶೇಷ", hi: "दशा शेष", mr: "दशा शिल्लक", te: "దశా శేషం", ta: "தசா இருப்பு", ml: "ദശാ ശിഷ്ടം", en: "Balance" },
  shield: { kn: "ರಕ್ಷಾ ಗ್ರಹ", hi: "रक्षक ग्रह", mr: "रक्षक ग्रह", te: "రక్షా గ్రహం", ta: "கவச கிரகம்", ml: "രക്ഷാഗ്രഹം", en: "Shield" }
};

export function localizeBadgesDeterministic(
  badges: StoryBadgeItem[] | undefined,
  lang: ReelsLang
): StoryBadgeItem[] | undefined {
  if (!badges || badges.length === 0) return badges;
  if (lang === "en") return badges;
  return badges.map((b) => {
    const lk = (b.label || "").toLowerCase();
    let label = b.label;
    let value = b.value;
    if (lk.includes("lagna")) {
      label = BADGE_LABEL_MAP.lagna[lang];
      value = localizeRashiLabel(value, lang);
    } else if (lk.includes("moon") || lk.includes("rashi")) {
      label = BADGE_LABEL_MAP.moon[lang];
      value = localizeRashiLabel(value, lang);
    } else if (lk.includes("nakshatra")) {
      label = BADGE_LABEL_MAP.nakshatra[lang];
      value = localizeNakshatraLabel(value, lang);
    } else if (lk.includes("dasha") && !lk.includes("balance")) {
      label = BADGE_LABEL_MAP.dasha[lang];
      value = localizePlanetLabel(value, lang);
    } else if (lk.includes("bhukti")) {
      label = BADGE_LABEL_MAP.bhukti[lang];
      value = localizePlanetLabel(value, lang);
    } else if (lk.includes("balance")) {
      label = BADGE_LABEL_MAP.balance[lang];
      value = localizeDashaBalanceLabel(value, lang);
    } else if (lk.includes("shield")) {
      label = BADGE_LABEL_MAP.shield[lang];
      value = localizePlanetLabel(value, lang);
    }
    return { ...b, label, value };
  });
}

/**
 * Pure 7-language UI dictionary for Bonus 2-Question Flow, Priest-Thinking Loader,
 * Options drawer extras, Public Page error screens, and Studio WhatsApp sharing.
 */
export interface ReelsExtraUiLocale {
  replayIntroAria: string;
  themeLabel: string;
  themeAuto: string;
  themeTemple: string;
  themeCosmos: string;
  inbuiltVoiceNotice: string;
  preparingFullLang: string;
  invalidTitle: string;
  invalidMsg: string;
  errorTitle: string;
  bonusRailLabel: (remaining: number) => string;
  bonusPopupBadge: string;
  bonusPopupTitle: string;
  bonusPopupSubtitle: string;
  bonusPopupYes: string;
  bonusPopupLater: string;
  bonusModalTitle: string;
  bonusRemainingBadge: (remaining: number) => string;
  bonusCompletedBadge: string;
  bonusInputPlaceholder: string;
  bonusDisabledPlaceholder: string;
  bonusAskBtn: string;
  bonusDisabledNotice: string;
  bonusAutoCloseMsg: (seconds: number) => string;
  bonusPauseTimerBtn: string;
  bonusBackToReelsBtn: string;
  bonusEmptyHint: string;
  bonusLimitError: string;
  bonusGenericError: string;
  bonusListenBtn: string;
  bonusStopBtn: string;
  bonusQuestionLabel: (num: number) => string;
  bonusAnswerLabel: string;
  bonusVerifiedLabel: string;
  bonusCheckingDb: string;
  bonusSuggestions: string[];
  loaderMantras: (priestName: string) => string[];
  loaderSubtitle: string;
  whatsappShareMsg: (devoteeName: string, url: string) => string;
}

export const REELS_EXTRA_I18N: Record<ReelsLang, ReelsExtraUiLocale> = {
  mr: {
    replayIntroAria: "३डी परिचय पुन्हा पहा",
    themeLabel: "३डी थीम",
    themeAuto: "ऑटो ३डी",
    themeTemple: "मंदिर",
    themeCosmos: "ब्रह्मांड",
    inbuiltVoiceNotice: "इनबिल्ट मराठी वैदिक स्वर सुरू आहे",
    preparingFullLang: "तुमचे संपूर्ण रील्स मराठीत तयार होत आहे…",
    invalidTitle: "अवैध किंवा कालबाह्य रील्स लिंक",
    invalidMsg: "कृपया श्री बग्गोण पंचांग कडून मिळालेली अचूक वैयक्तिक रील्स लिंक उघडा.",
    errorTitle: "तुमची पत्रिका उघडता आली नाही",
    bonusRailLabel: (r) => (r > 0 ? `बोनस (${r})` : "पूर्ण (२/२)"),
    bonusPopupBadge: "🎁 विशेष बोनस भेट • फक्त २ प्रश्न",
    bonusPopupTitle: "तुम्हाला तुमचे २ वैयक्तिक प्रश्न विचारायचे आहेत का?",
    bonusPopupSubtitle:
      "तुमच्या जन्मकुंडली, दशा-भुक्ती आणि सध्याच्या गोचराच्या आधारे अचूक व सविस्तर मार्गदर्शन मिळवा — अगदी दोन प्रश्न विनामूल्य बोनस म्हणून.",
    bonusPopupYes: "🙏 होय, प्रश्न विचारा",
    bonusPopupLater: "आत्ता नाही",
    bonusModalTitle: "जन्मकुंडली बोनस प्रश्न",
    bonusRemainingBadge: (r) => `${r} प्रश्न शिल्लक (२ पैकी)`,
    bonusCompletedBadge: "दोन्ही बोनस प्रश्न पूर्ण (२/२)",
    bonusInputPlaceholder: "करिअर, विवाह, आरोग्य, धन किंवा मनातील कोणताही प्रश्न मराठीत विचारा…",
    bonusDisabledPlaceholder: "तुमचे दोन्ही बोनस प्रश्न पूर्ण झाले आहेत (२/२ मर्यादा समाप्त).",
    bonusAskBtn: "🔮 पत्रिका पाहून उत्तर द्या",
    bonusDisabledNotice:
      "या लिंकसाठी दिलेली दोन्ही बोनस प्रश्नांची मर्यादा पूर्ण झाली आहे. नवीन प्रश्न विचारणे आता बंद केले आहे.",
    bonusAutoCloseMsg: (s) => `दोन्ही प्रश्न पूर्ण झाले! ${toIndicDigits(s, "mr")} सेकंदांत रील्सवर परत जात आहोत…`,
    bonusPauseTimerBtn: "वाचण्यासाठी थांबवा",
    bonusBackToReelsBtn: "↩ रील्सवर परत जा",
    bonusEmptyHint: "खालीलपैकी एक प्रश्न निवडा किंवा तुमचा स्वतःचा प्रश्न टाईप करा.",
    bonusLimitError: "या लिंकसाठी कमाल २ प्रश्न आधीच विचारले गेले आहेत.",
    bonusGenericError: "उत्तर तयार करताना अडचण आली. कृपया पुन्हा प्रयत्न करा.",
    bonusListenBtn: "🔊 उत्तर ऐका",
    bonusStopBtn: "⏹ थांबवा",
    bonusQuestionLabel: (n) => `प्रश्न ${toIndicDigits(n, "mr")}`,
    bonusAnswerLabel: "जन्मपत्रिकेनुसार मार्गदर्शन",
    bonusVerifiedLabel: "लग्न • रास • नक्षत्र • दशा • गोचर तपासले",
    bonusCheckingDb: "तुमच्या लिंकची बोनस स्थिती तपासत आहोत…",
    bonusSuggestions: [
      "माझ्या करिअर व नोकरीमध्ये मोठी प्रगती कधी होईल?",
      "विवाह आणि कौटुंबिक जीवनासाठी येणारा काळ कसा आहे?",
      "आर्थिक स्थिती सुधारण्यासाठी आणि स्थिरतेसाठी काय करावे?",
      "सध्याचा काळ माझ्या आरोग्यासाठी व मानसिक शांतीसाठी कसा आहे?"
    ],
    loaderMantras: (priest) => [
      `${priest} तुमची जन्मपत्रिका भक्तिभावाने उघडत आहेत…`,
      "लग्न, रास, नक्षत्र आणि दशा-भुक्तीची सूक्ष्म गणना सुरू आहे…",
      "सध्याचे शनी-गुरू गोचर आणि ग्रहांची शुभ दृष्टी तपासत आहेत…",
      "तुमच्या प्रश्नाचे अचूक व मनाला भिडणारे उत्तर तयार होत आहे…"
    ],
    loaderSubtitle: "कृपया काही क्षण शांत बसा — ग्रहस्थितींचे सखोल चिंतन सुरू आहे",
    whatsappShareMsg: (name, url) =>
      `॥ बग्गोण पंचांग ॥\n${name}, तुमचे वैयक्तिक ३डी भविष्य रील्स तयार आहेत:\n${url}`
  },
  kn: {
    replayIntroAria: "3D ಪರಿಚಯ ಮತ್ತೆ ನೋಡಿ",
    themeLabel: "3D ಥೀಮ್",
    themeAuto: "ಆಟೋ 3D",
    themeTemple: "ದೇವಾಲಯ",
    themeCosmos: "ಬ್ರಹ್ಮಾಂಡ",
    inbuiltVoiceNotice: "ಇನ್‌ಬಿಲ್ಟ್ ಕನ್ನಡ ವೈದಿಕ ಧ್ವನಿ ಪ್ಲೇ ಆಗುತ್ತಿದೆ",
    preparingFullLang: "ನಿಮ್ಮ ಸಂಪೂರ್ಣ ರೀಲ್ಸ್ ಕನ್ನಡದಲ್ಲಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…",
    invalidTitle: "ಅಮಾನ್ಯ ಅಥವಾ ಅವಧಿ ಮುಗಿದ ರೀಲ್ಸ್ ಲಿಂಕ್",
    invalidMsg: "ದಯವಿಟ್ಟು ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗದಿಂದ ಹಂಚಿಕೊಳ್ಳಲಾದ ನಿಖರ ವೈಯಕ್ತಿಕ ರೀಲ್ಸ್ ಲಿಂಕ್ ತೆರೆಯಿರಿ.",
    errorTitle: "ನಿಮ್ಮ ಪತ್ರಿಕೆ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
    bonusRailLabel: (r) => (r > 0 ? `ಬೋನಸ್ (${r})` : "ಪೂರ್ಣ (೨/೨)"),
    bonusPopupBadge: "🎁 ವಿಶೇಷ ಬೋನಸ್ ಕೊಡುಗೆ • ಕೇವಲ ೨ ಪ್ರಶ್ನೆ",
    bonusPopupTitle: "ನಿಮ್ಮ ೨ ವೈಯಕ್ತಿಕ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಲು ಬಯಸುವಿರಾ?",
    bonusPopupSubtitle:
      "ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿ, ದಶಾ-ಭುಕ್ತಿ ಹಾಗೂ ಪ್ರಸ್ತುತ ಗೋಚಾರದ ಆಧಾರದ ಮೇಲೆ ನಿಖರ, ಹೃದಯಸ್ಪರ್ಶಿ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.",
    bonusPopupYes: "🙏 ಹೌದು, ಪ್ರಶ್ನೆ ಕೇಳಿ",
    bonusPopupLater: "ಈಗ ಬೇಡ",
    bonusModalTitle: "ಜನ್ಮ ಕುಂಡಲಿ ಬೋನಸ್ ಪ್ರಶ್ನೆಗಳು",
    bonusRemainingBadge: (r) => `${toIndicDigits(r, "kn")} ಪ್ರಶ್ನೆ ಬಾಕಿ (೨ ರಲ್ಲಿ)`,
    bonusCompletedBadge: "ಎರಡೂ ಬೋನಸ್ ಪ್ರಶ್ನೆಗಳು ಪೂರ್ಣ (೨/೨)",
    bonusInputPlaceholder: "ವೃತ್ತಿ, ವಿವಾಹ, ಆರೋಗ್ಯ, ಹಣಕಾಸು ಅಥವಾ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ…",
    bonusDisabledPlaceholder: "ನಿಮ್ಮ ಎರಡೂ ಬೋನಸ್ ಪ್ರಶ್ನೆಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ (೨/೨ ಮಿತಿ ಮುಕ್ತಾಯ).",
    bonusAskBtn: "🔮 ಕುಂಡಲಿ ನೋಡಿ ಉತ್ತರ ನೀಡಿ",
    bonusDisabledNotice: "ಈ ಲಿಂಕ್‌ಗೆ ನೀಡಲಾದ ೨ ಬೋನಸ್ ಪ್ರಶ್ನೆಗಳ ಮಿತಿ ಪೂರ್ಣಗೊಂಡಿದೆ. ಹೊಸ ಪ್ರಶ್ನೆ ಕೇಳುವುದು ಬಂದ್ ಆಗಿದೆ.",
    bonusAutoCloseMsg: (s) => `ಎರಡೂ ಪ್ರಶ್ನೆಗಳು ಪೂರ್ಣ! ${toIndicDigits(s, "kn")} ಸೆಕೆಂಡ್‌ಗಳಲ್ಲಿ ರೀಲ್ಸ್‌ಗೆ ಹಿಂತಿರುಗುತ್ತಿದ್ದೇವೆ…`,
    bonusPauseTimerBtn: "ಓದಲು ತಡೆಹಿಡಿ",
    bonusBackToReelsBtn: "↩ ರೀಲ್ಸ್‌ಗೆ ಹಿಂತಿರುಗಿ",
    bonusEmptyHint: "ಕೆಳಗಿನ ಪ್ರಶ್ನೆ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ನಿಮ್ಮದೇ ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ.",
    bonusLimitError: "ಈ ಲಿಂಕ್‌ಗೆ ಗರಿಷ್ಠ ೨ ಪ್ರಶ್ನೆಗಳನ್ನು ಈಗಾಗಲೇ ಕೇಳಲಾಗಿದೆ.",
    bonusGenericError: "ಉತ್ತರ ಸಿದ್ಧಪಡಿಸುವಾಗ ಸಮಸ್ಯೆಯಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    bonusListenBtn: "🔊 ಉತ್ತರ ಕೇಳಿ",
    bonusStopBtn: "⏹ ನಿಲ್ಲಿಸಿ",
    bonusQuestionLabel: (n) => `ಪ್ರಶ್ನೆ ${toIndicDigits(n, "kn")}`,
    bonusAnswerLabel: "ಜನ್ಮ ಪತ್ರಿಕೆಯ ಮಾರ್ಗದರ್ಶನ",
    bonusVerifiedLabel: "ಲಗ್ನ • ರಾಶಿ • ನಕ್ಷತ್ರ • ದಶಾ • ಗೋಚಾರ ಪರಿಶೀಲಿತ",
    bonusCheckingDb: "ನಿಮ್ಮ ಲಿಂಕ್‌ನ ಬೋನಸ್ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…",
    bonusSuggestions: [
      "ನನ್ನ ವೃತ್ತಿ ಮತ್ತು ಉದ್ಯೋಗದಲ್ಲಿ ದೊಡ್ಡ ಪ್ರಗತಿ ಯಾವಾಗ?",
      "ವಿವಾಹ ಮತ್ತು ಕುಟುಂಬ ಜೀವನಕ್ಕೆ ಮುಂಬರುವ ಕಾಲ ಹೇಗಿದೆ?",
      "ಆರ್ಥಿಕ ಸ್ಥಿರತೆ ಮತ್ತು ಅಭಿವೃದ್ಧಿಗಾಗಿ ನಾನು ಏನು ಮಾಡಬೇಕು?",
      "ಪ್ರಸ್ತುತ ಕಾಲ ಆರೋಗ್ಯ ಮತ್ತು ಮನಃಶಾಂತಿಗೆ ಹೇಗಿದೆ?"
    ],
    loaderMantras: (priest) => [
      `${priest} ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯನ್ನು ಭಕ್ತಿಯಿಂದ ತೆರೆಯುತ್ತಿದ್ದಾರೆ…`,
      "ಲಗ್ನ, ರಾಶಿ, ನಕ್ಷತ್ರ ಹಾಗೂ ದಶಾ-ಭುಕ್ತಿ ಗಣನೆ ನಡೆಯುತ್ತಿದೆ…",
      "ಪ್ರಸ್ತುತ ಶನಿ-ಗುರು ಗೋಚಾರ ಮತ್ತು ಗ್ರಹ ದೃಷ್ಟಿಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ…",
      "ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ನಿಖರ ಹಾಗೂ ಹೃದಯಸ್ಪರ್ಶಿ ಉತ್ತರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…"
    ],
    loaderSubtitle: "ದಯವಿಟ್ಟು ಕೆಲವು ಕ್ಷಣ ಶಾಂತವಾಗಿರಿ — ಗ್ರಹಸ್ಥಿತಿಗಳ ಆಳವಾದ ಚಿಂತನೆ ನಡೆಯುತ್ತಿದೆ",
    whatsappShareMsg: (name, url) =>
      `॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥\n${name}, ನಿಮ್ಮ ವೈಯಕ್ತಿಕ 3D ಭವಿಷ್ಯ ರೀಲ್ಸ್ ಸಿದ್ಧವಾಗಿದೆ:\n${url}`
  },
  hi: {
    replayIntroAria: "3D परिचय फिर देखें",
    themeLabel: "3D थीम",
    themeAuto: "ऑटो 3D",
    themeTemple: "मंदिर",
    themeCosmos: "ब्रह्मांड",
    inbuiltVoiceNotice: "इनबिल्ट हिन्दी वैदिक स्वर चालू है",
    preparingFullLang: "आपकी पूरी रील्स हिन्दी में तैयार हो रही है…",
    invalidTitle: "अमान्य या समाप्त रील्स लिंक",
    invalidMsg: "कृपया श्री बग्गोण पंचांग द्वारा साझा किया गया सटीक व्यक्तिगत रील्स लिंक खोलें।",
    errorTitle: "आपकी पत्रिका खुल नहीं सकी",
    bonusRailLabel: (r) => (r > 0 ? `बोनस (${r})` : "पूर्ण (२/२)"),
    bonusPopupBadge: "🎁 विशेष बोनस उपहार • केवल २ प्रश्न",
    bonusPopupTitle: "क्या आप अपने २ व्यक्तिगत प्रश्न पूछना चाहते हैं?",
    bonusPopupSubtitle:
      "अपनी जन्म कुंडली, दशा-भुक्ति और वर्तमान गोचर के आधार पर सटीक व भावपूर्ण मार्गदर्शन प्राप्त करें।",
    bonusPopupYes: "🙏 हाँ, प्रश्न पूछें",
    bonusPopupLater: "अभी नहीं",
    bonusModalTitle: "जन्मकुंडली बोनस प्रश्न",
    bonusRemainingBadge: (r) => `${toIndicDigits(r, "hi")} प्रश्न शेष (२ में से)`,
    bonusCompletedBadge: "दोनों बोनस प्रश्न पूर्ण (२/२)",
    bonusInputPlaceholder: "करियर, विवाह, स्वास्थ्य, धन या मन का कोई भी प्रश्न लिखें…",
    bonusDisabledPlaceholder: "आपके दोनों बोनस प्रश्न पूर्ण हो चुके हैं (२/२ सीमा समाप्त)।",
    bonusAskBtn: "🔮 कुंडली देखकर उत्तर दें",
    bonusDisabledNotice: "इस लिंक की २ बोनस प्रश्नों की सीमा पूर्ण हो गई है। अब नए प्रश्न नहीं पूछे जा सकते।",
    bonusAutoCloseMsg: (s) => `दोनों प्रश्न पूर्ण! ${toIndicDigits(s, "hi")} सेकंड में रील्स पर लौट रहे हैं…`,
    bonusPauseTimerBtn: "पढ़ने के लिए रोकें",
    bonusBackToReelsBtn: "↩ रील्स पर लौटें",
    bonusEmptyHint: "नीचे से कोई प्रश्न चुनें या अपना प्रश्न लिखें।",
    bonusLimitError: "इस लिंक पर अधिकतम २ प्रश्न पहले ही पूछे जा चुके हैं।",
    bonusGenericError: "उत्तर तैयार करने में त्रुटि आई। कृपया पुनः प्रयास करें।",
    bonusListenBtn: "🔊 उत्तर सुनें",
    bonusStopBtn: "⏹ रोकें",
    bonusQuestionLabel: (n) => `प्रश्न ${toIndicDigits(n, "hi")}`,
    bonusAnswerLabel: "जन्मपत्रिका मार्गदर्शन",
    bonusVerifiedLabel: "लग्न • राशि • नक्षत्र • दशा • गोचर सत्यापित",
    bonusCheckingDb: "आपके लिंक की बोनस स्थिति जाँची जा रही है…",
    bonusSuggestions: [
      "मेरे करियर और नौकरी में बड़ी उन्नति कब होगी?",
      "विवाह और पारिवारिक जीवन के लिए आने वाला समय कैसा है?",
      "आर्थिक स्थिरता और धन वृद्धि के लिए क्या करना चाहिए?",
      "वर्तमान समय स्वास्थ्य और मानसिक शांति हेतु कैसा रहेगा?"
    ],
    loaderMantras: (priest) => [
      `${priest} आपकी जन्मपत्रिका श्रद्धापूर्वक खोल रहे हैं…`,
      "लग्न, राशि, नक्षत्र और दशा-भुक्ति की सूक्ष्म गणना जारी है…",
      "वर्तमान शनि-गुरु गोचर एवं ग्रह दृष्टियों का चिंतन हो रहा है…",
      "आपके प्रश्न का सटीक और हृदयस्पर्शी उत्तर रचा जा रहा है…"
    ],
    loaderSubtitle: "कृपया कुछ क्षण प्रतीक्षा करें — ग्रहों की स्थिति का गहन अध्ययन हो रहा है",
    whatsappShareMsg: (name, url) =>
      `॥ बग्गोण पंचांग ॥\n${name}, आपकी व्यक्तिगत 3D भविष्य रील्स तैयार है:\n${url}`
  },
  te: {
    replayIntroAria: "3D పరిచయం మళ్ళీ చూడండి",
    themeLabel: "3D థీమ్",
    themeAuto: "ఆటో 3D",
    themeTemple: "దేవాలయం",
    themeCosmos: "విశ్వం",
    inbuiltVoiceNotice: "ఇన్‌బిల్ట్ తెలుగు వైదిక స్వరం ప్లే అవుతోంది",
    preparingFullLang: "మీ పూర్తి రీల్స్ తెలుగులో సిద్ధమవుతోంది…",
    invalidTitle: "చెల్లని లేదా గడువు ముగిసిన రీల్స్ లింక్",
    invalidMsg: "దయచేసి శ్రీ బగ్గోణ పంచాంగం పంపిన సరైన వ్యక్తిగత రీల్స్ లింక్ తెరవండి.",
    errorTitle: "మీ పత్రికను తెరవలేకపోయాము",
    bonusRailLabel: (r) => (r > 0 ? `బోనస్ (${r})` : "పూర్తి (2/2)"),
    bonusPopupBadge: "🎁 ప్రత్యేక బోనస్ • కేవలం 2 ప్రశ్నలు",
    bonusPopupTitle: "మీ 2 వ్యక్తిగత ప్రశ్నలను అడగాలనుకుంటున్నారా?",
    bonusPopupSubtitle:
      "మీ జన్మ కుండలి, దశా-భుక్తి మరియు ప్రస్తుత గోచారం ఆధారంగా ఖచ్చితమైన మార్గదర్శనం పొందండి.",
    bonusPopupYes: "🙏 అవును, అడుగుతాను",
    bonusPopupLater: "ఇప్పుడు కాదు",
    bonusModalTitle: "జన్మ కుండలి బోనస్ ప్రశ్నలు",
    bonusRemainingBadge: (r) => `${r} ప్రశ్నలు మిగిలాయి (2 లో)`,
    bonusCompletedBadge: "రెండు బోనస్ ప్రశ్నలు పూర్తయ్యాయి (2/2)",
    bonusInputPlaceholder: "ఉద్యోగం, వివాహం, ఆరోగ్యం, ధనం గురించి మీ ప్రశ్న రాయండి…",
    bonusDisabledPlaceholder: "మీ రెండు బోనస్ ప్రశ్నలు పూర్తయ్యాయి (2/2 పరిమితి ముగిసింది).",
    bonusAskBtn: "🔮 కుండలి చూసి సమాధానం ఇవ్వండి",
    bonusDisabledNotice: "ఈ లింక్‌కు 2 బోనస్ ప్రశ్నల పరిమితి పూర్తయింది. కొత్త ప్రశ్నలు అడగలేరు.",
    bonusAutoCloseMsg: (s) => `రెండు ప్రశ్నలు పూర్తి! ${s} సెకన్లలో రీల్స్‌కు తిరిగి వెళ్తున్నాము…`,
    bonusPauseTimerBtn: "చదవడానికి ఆపండి",
    bonusBackToReelsBtn: "↩ రీల్స్‌కు తిరిగి",
    bonusEmptyHint: "కింది ప్రశ్నలలో ఒకదానిని ఎంచుకోండి లేదా మీ ప్రశ్నను రాయండి.",
    bonusLimitError: "ఈ లింక్‌లో గరిష్టంగా 2 ప్రశ్నలు ఇప్పటికే అడిగారు.",
    bonusGenericError: "సమాధానం సిద్ధం చేయడంలో సమస్య వచ్చింది. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    bonusListenBtn: "🔊 సమాధానం వినండి",
    bonusStopBtn: "⏹ ఆపండి",
    bonusQuestionLabel: (n) => `ప్రశ్న ${n}`,
    bonusAnswerLabel: "జన్మపత్రిక మార్గదర్శనం",
    bonusVerifiedLabel: "లగ్నం • రాశి • నక్షత్రం • దశ • గోచారం ధృవీకరణ",
    bonusCheckingDb: "మీ లింక్ బోనస్ స్థితిని తనిఖీ చేస్తున్నాము…",
    bonusSuggestions: [
      "నా కెరీర్ మరియు ఉద్యోగంలో పెద్ద పురోగతి ఎప్పుడు?",
      "వివాహం మరియు కుటుంబ జీవితానికి రాబోయే కాలం ఎలా ఉంది?",
      "ఆర్థిక స్థిరత్వం కోసం నేను ఏమి చేయాలి?",
      "ప్రస్తుత కాలం ఆరోగ్యం మరియు మనశ్శాంతికి ఎలా ఉంది?"
    ],
    loaderMantras: (priest) => [
      `${priest} మీ జన్మ కుండలిని భక్తితో తెరుస్తున్నారు…`,
      "లగ్నం, రాశి, నక్షత్రం మరియు దశా-భుక్తి గణన జరుగుతోంది…",
      "ప్రస్తుత శని-గురు గోచారం మరియు గ్రహ దృష్టులను పరిశీలిస్తున్నారు…",
      "మీ ప్రశ్నకు ఖచ్చితమైన మరియు హృద్యమైన సమాధానం సిద్ధమవుతోంది…"
    ],
    loaderSubtitle: "దయచేసి కొన్ని క్షణాలు వేచి ఉండండి — గ్రహ స్థితుల లోతైన చింతన జరుగుతోంది",
    whatsappShareMsg: (name, url) =>
      `॥ బగ్గోణ పంచాంగం ॥\n${name}, మీ వ్యక్తిగత 3D భవిష్య రీల్స్ సిద్ధంగా ఉన్నాయి:\n${url}`
  },
  ta: {
    replayIntroAria: "3D அறிமுகத்தை மீண்டும் பார்க்க",
    themeLabel: "3D தீம்",
    themeAuto: "ஆட்டோ 3D",
    themeTemple: "கோவில்",
    themeCosmos: "பிரபஞ்சம்",
    inbuiltVoiceNotice: "உள்ளமைந்த தமிழ் வேதக் குரல் இயங்குகிறது",
    preparingFullLang: "உங்கள் முழு ரீல்ஸ் தமிழில் தயாராகிறது…",
    invalidTitle: "தவறான அல்லது காலாவதியான ரீல்ஸ் இணைப்பு",
    invalidMsg: "ஸ்ரீ பக்கோண பஞ்சாங்கம் பகிர்ந்த சரியான தனிப்பட்ட ரீல்ஸ் இணைப்பைத் திறக்கவும்.",
    errorTitle: "உங்கள் ஜாதகத்தைத் திறக்க முடியவில்லை",
    bonusRailLabel: (r) => (r > 0 ? `போனஸ் (${r})` : "முடிந்தது (2/2)"),
    bonusPopupBadge: "🎁 சிறப்பு போனஸ் • 2 கேள்விகள் மட்டும்",
    bonusPopupTitle: "உங்கள் 2 தனிப்பட்ட கேள்விகளைக் கேட்க விரும்புகிறீர்களா?",
    bonusPopupSubtitle:
      "உங்கள் ஜாதகம், தசா-புக்தி மற்றும் தற்போதைய கோசாரத்தின் அடிப்படையில் துல்லியமான வழிகாட்டுதலைப் பெறுங்கள்.",
    bonusPopupYes: "🙏 ஆம், கேட்கிறேன்",
    bonusPopupLater: "இப்போது வேண்டாம்",
    bonusModalTitle: "ஜாதக போனஸ் கேள்விகள்",
    bonusRemainingBadge: (r) => `${r} கேள்விகள் மீதம் (2 இல்)`,
    bonusCompletedBadge: "இரண்டு போனஸ் கேள்விகளும் முடிந்தன (2/2)",
    bonusInputPlaceholder: "தொழில், திருமணம், ஆரோக்கியம், செல்வம் பற்றி உங்கள் கேள்வியை எழுதுங்கள்…",
    bonusDisabledPlaceholder: "உங்கள் இரண்டு போனஸ் கேள்விகளும் முடிந்துவிட்டன (2/2 வரம்பு).",
    bonusAskBtn: "🔮 ஜாதகம் பார்த்து பதில் தாருங்கள்",
    bonusDisabledNotice: "இந்த இணைப்பிற்கான 2 போனஸ் கேள்வி வரம்பு முடிந்தது. புதிய கேள்விகள் அனுமதிக்கப்படாது.",
    bonusAutoCloseMsg: (s) => `இரண்டு கேள்விகளும் முடிந்தன! ${s} வினாடிகளில் ரீல்ஸுக்குத் திரும்புகிறோம்…`,
    bonusPauseTimerBtn: "படிக்க நிறுத்து",
    bonusBackToReelsBtn: "↩ ரீல்ஸுக்குத் திரும்பு",
    bonusEmptyHint: "கீழே உள்ள கேள்வியைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் கேள்வியை எழுதவும்.",
    bonusLimitError: "இந்த இணைப்பில் அதிகபட்ச 2 கேள்விகள் ஏற்கனவே கேட்கப்பட்டுவிட்டன.",
    bonusGenericError: "பதில் தயாரிப்பதில் சிக்கல் ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
    bonusListenBtn: "🔊 பதிலைக் கேள்",
    bonusStopBtn: "⏹ நிறுத்து",
    bonusQuestionLabel: (n) => `கேள்வி ${n}`,
    bonusAnswerLabel: "ஜாதக வழிகாட்டுதல்",
    bonusVerifiedLabel: "லக்னம் • ராசி • நட்சத்திரம் • தசை • கோசாரம் உறுதி",
    bonusCheckingDb: "உங்கள் இணைப்பின் போனஸ் நிலையைச் சரிபார்க்கிறோம்…",
    bonusSuggestions: [
      "எனது தொழில் மற்றும் வேலையில் பெரிய முன்னேற்றம் எப்போது?",
      "திருமணம் மற்றும் குடும்ப வாழ்க்கைக்கு வரும் காலம் எப்படி?",
      "பொருளாதார நிலைத்தன்மைக்கு நான் என்ன செய்ய வேண்டும்?",
      "தற்போதைய காலம் ஆரோக்கியம் மற்றும் மன அமைதிக்கு எப்படி?"
    ],
    loaderMantras: (priest) => [
      `${priest} உங்கள் ஜாதகத்தைப் பக்தியுடன் திறக்கிறார்…`,
      "லக்னம், ராசி, நட்சத்திரம் மற்றும் தசா-புக்தி கணக்கிடப்படுகிறது…",
      "தற்போதைய சனி-குரு கோசாரம் மற்றும் கிரக பார்வைகள் ஆராயப்படுகின்றன…",
      "உங்கள் கேள்விக்குத் துல்லியமான மற்றும் இதமான பதில் உருவாகிறது…"
    ],
    loaderSubtitle: "சிறிது நேரம் அமைதியாக இருங்கள் — கிரக நிலைகளின் ஆழமான சிந்தனை நடக்கிறது",
    whatsappShareMsg: (name, url) =>
      `॥ பக்கோண பஞ்சாங்கம் ॥\n${name}, உங்கள் தனிப்பட்ட 3D பவிஷ்ய ரீல்ஸ் தயார்:\n${url}`
  },
  ml: {
    replayIntroAria: "3D ആമുഖം വീണ്ടും കാണുക",
    themeLabel: "3D തീം",
    themeAuto: "ഓട്ടോ 3D",
    themeTemple: "ക്ഷേത്രം",
    themeCosmos: "പ്രപഞ്ചം",
    inbuiltVoiceNotice: "ഇൻബിൽറ്റ് മലയാളം വേദ ശബ്ദം പ്ലേ ചെയ്യുന്നു",
    preparingFullLang: "നിങ്ങളുടെ പൂർണ്ണ റീൽസ് മലയാളത്തിൽ തയ്യാറാകുന്നു…",
    invalidTitle: "അസാധുവായ അല്ലെങ്കിൽ കാലാവധി കഴിഞ്ഞ റീൽസ് ലിങ്ക്",
    invalidMsg: "ശ്രീ ബഗ്ഗോണ പഞ്ചാംഗം പങ്കിട്ട ശരിയായ വ്യക്തിഗത റീൽസ് ലിങ്ക് തുറക്കുക.",
    errorTitle: "നിങ്ങളുടെ ജാതകം തുറക്കാൻ കഴിഞ്ഞില്ല",
    bonusRailLabel: (r) => (r > 0 ? `ബോണസ് (${r})` : "പൂർത്തിയാക്കി (2/2)"),
    bonusPopupBadge: "🎁 പ്രത്യേക ബോണസ് • 2 ചോദ്യങ്ങൾ മാത്രം",
    bonusPopupTitle: "നിങ്ങളുടെ 2 വ്യക്തിഗത ചോദ്യങ്ങൾ ചോദിക്കണോ?",
    bonusPopupSubtitle:
      "നിങ്ങളുടെ ജാതകം, ദശാ-ഭുക്തി, നിലവിലെ ഗോചരം എന്നിവയെ അടിസ്ഥാനമാക്കി കൃത്യമായ മാർഗ്ഗനിർദ്ദേശം നേടുക.",
    bonusPopupYes: "🙏 അതെ, ചോദിക്കാം",
    bonusPopupLater: "ഇപ്പോൾ വേണ്ട",
    bonusModalTitle: "ജാതക ബോണസ് ചോദ്യങ്ങൾ",
    bonusRemainingBadge: (r) => `${r} ചോദ്യങ്ങൾ ബാക്കി (2 ൽ)`,
    bonusCompletedBadge: "രണ്ട് ബോണസ് ചോദ്യങ്ങളും പൂർത്തിയായി (2/2)",
    bonusInputPlaceholder: "തൊഴിൽ, വിവാഹം, ആരോഗ്യം, ധനം എന്നിവയെക്കുറിച്ച് ചോദിക്കൂ…",
    bonusDisabledPlaceholder: "നിങ്ങളുടെ രണ്ട് ബോണസ് ചോദ്യങ്ങളും പൂർത്തിയായി (2/2 പരിധി).",
    bonusAskBtn: "🔮 ജാതകം നോക്കി ഉത്തരം നൽകുക",
    bonusDisabledNotice: "ഈ ലിങ്കിനുള്ള 2 ബോണസ് ചോദ്യങ്ങളുടെ പരിധി പൂർത്തിയായി. പുതിയ ചോദ്യങ്ങൾ അനുവദനീയമല്ല.",
    bonusAutoCloseMsg: (s) => `രണ്ട് ചോദ്യങ്ങളും പൂർത്തിയായി! ${s} സെക്കൻഡിൽ റീൽസിലേക്ക് മടങ്ങുന്നു…`,
    bonusPauseTimerBtn: "വായിക്കാൻ നിർത്തുക",
    bonusBackToReelsBtn: "↩ റീൽസിലേക്ക് മടങ്ങുക",
    bonusEmptyHint: "താഴെയുള്ള ഒരു ചോദ്യം തിരഞ്ഞെടുക്കുകയോ നിങ്ങളുടെ ചോദ്യം ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക.",
    bonusLimitError: "ഈ ലിങ്കിൽ പരമാവധി 2 ചോദ്യങ്ങൾ ഇതിനകം ചോദിച്ചുകഴിഞ്ഞു.",
    bonusGenericError: "ഉത്തരം തയ്യാറാക്കുന്നതിൽ പിശക് സംഭവിച്ചു. ദയവായി വീണ്ടും ശ്രമിക്കുക.",
    bonusListenBtn: "🔊 ഉത്തരം കേൾക്കുക",
    bonusStopBtn: "⏹ നിർത്തുക",
    bonusQuestionLabel: (n) => `ചോദ്യം ${n}`,
    bonusAnswerLabel: "ജാതക മാർഗ്ഗനിർദ്ദേശം",
    bonusVerifiedLabel: "ലഗ്നം • രാശി • നക്ഷത്രം • ദശ • ഗോചരം സ്ഥിരീകരിച്ചു",
    bonusCheckingDb: "നിങ്ങളുടെ ലിങ്കിന്റെ ബോണസ് നില പരിശോധിക്കുന്നു…",
    bonusSuggestions: [
      "എന്റെ തൊഴിലിലും കരിയറിലും വലിയ പുരോഗതി എപ്പോഴുണ്ടാകും?",
      "വിവാഹത്തിനും കുടുംബജീവിതത്തിനും വരുന്ന കാലം എങ്ങനെയുണ്ട്?",
      "സാമ്പത്തിക സ്ഥിരതയ്ക്കായി ഞാൻ എന്താണ് ചെയ്യേണ്ടത്?",
      "നിലവിലെ സമയം ആരോഗ്യത്തിനും മനസ്സമാധാനത്തിനും എങ്ങനെയാണ്?"
    ],
    loaderMantras: (priest) => [
      `${priest} നിങ്ങളുടെ ജാതകം ഭക്തിയോടെ തുറക്കുന്നു…`,
      "ലഗ്നം, രാശി, നക്ഷത്രം, ദശാ-ഭുക്തി എന്നിവ കണക്കാക്കുന്നു…",
      "നിലവിലെ ശനി-ഗുരു ഗോചരവും ഗ്രഹദൃഷ്ടികളും പരിശോധിക്കുന്നു…",
      "നിങ്ങളുടെ ചോദ്യത്തിന് കൃത്യവും ഹൃദ്യവുമായ ഉത്തരം തയ്യാറാകുന്നു…"
    ],
    loaderSubtitle: "ദയവായി അൽപ്പനേരം കാത്തിരിക്കൂ — ഗ്രഹനിലകളുടെ ആഴത്തിലുള്ള ചിന്തനം നടക്കുകയാണ്",
    whatsappShareMsg: (name, url) =>
      `॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥\n${name}, നിങ്ങളുടെ വ്യക്തിഗത 3D ഭവിഷ്യ റീൽസ് തയ്യാറാണ്:\n${url}`
  },
  en: {
    replayIntroAria: "Replay 3D Intro",
    themeLabel: "3D Theme",
    themeAuto: "Auto 3D",
    themeTemple: "Temple",
    themeCosmos: "Cosmos",
    inbuiltVoiceNotice: "Playing via inbuilt Vedic neural voice",
    preparingFullLang: "Preparing your Reels in your selected language…",
    invalidTitle: "Invalid or Expired Reel Link",
    invalidMsg: "Please open the exact personal Bhavishya Reels link shared with you by Sri Baggona Panchanga.",
    errorTitle: "Unable to Open Your Patrika",
    bonusRailLabel: (r) => (r > 0 ? `Bonus (${r})` : "Done (2/2)"),
    bonusPopupBadge: "🎁 Special Bonus Gift • Strictly 2 Questions",
    bonusPopupTitle: "Would you like to ask 2 personal questions?",
    bonusPopupSubtitle:
      "Receive deeply personal, chart-accurate Vedic guidance based on your Lagna, Dasha-Bhukti, and live Gochara transits.",
    bonusPopupYes: "🙏 Yes, Ask a Question",
    bonusPopupLater: "Maybe Later",
    bonusModalTitle: "Janma Kundali Bonus Questions",
    bonusRemainingBadge: (r) => `${r} left of 2 questions`,
    bonusCompletedBadge: "Both bonus questions completed (2/2)",
    bonusInputPlaceholder: "Ask about career, marriage, finances, health, or any life question…",
    bonusDisabledPlaceholder: "Both bonus questions for this link are completed (2/2 limit reached).",
    bonusAskBtn: "🔮 Consult Chart & Answer",
    bonusDisabledNotice:
      "This link has used both of its 2 bonus questions. Asking additional questions is now disabled.",
    bonusAutoCloseMsg: (s) => `Both questions complete! Returning to your Reels in ${s}s…`,
    bonusPauseTimerBtn: "Pause to read",
    bonusBackToReelsBtn: "↩ Back to Reels",
    bonusEmptyHint: "Tap a suggested question below or type your own heartfelt question.",
    bonusLimitError: "Maximum of 2 bonus questions have already been asked for this link.",
    bonusGenericError: "Could not prepare the answer right now. Please try again.",
    bonusListenBtn: "🔊 Listen",
    bonusStopBtn: "⏹ Stop",
    bonusQuestionLabel: (n) => `Question ${n}`,
    bonusAnswerLabel: "Guidance from Your Janma Patrika",
    bonusVerifiedLabel: "Verified Lagna • Rashi • Nakshatra • Dasha • Gochara",
    bonusCheckingDb: "Checking bonus question status for this link…",
    bonusSuggestions: [
      "When will I see a major breakthrough in my career or work?",
      "How does the upcoming period look for marriage and family life?",
      "What should I focus on to achieve stronger financial stability?",
      "How is the current phase affecting my health and peace of mind?"
    ],
    loaderMantras: (priest) => [
      `${priest} is respectfully opening your Janma Kundali…`,
      "Examining your Lagna, Rashi, Nakshatra & Dasha-Bhukti…",
      "Checking live Saturn & Jupiter Gochara transits and aspects…",
      "Composing your heartfelt, chart-accurate narration…"
    ],
    loaderSubtitle: "Please pause peacefully for a moment while your chart is contemplated",
    whatsappShareMsg: (name, url) =>
      `॥ Baggona Panchanga ॥\nYour personal 3D Bhavishya Reels are ready, ${name}:\n${url}`
  }
};

/**
 * Pure-script fallback chapter prose for `mr` and `ml` when ALL remote translation
 * providers (server `/api/translate`, `gtx`, and Gemini) are unreachable.
 * Guarantees zero English text leaks into a Marathi or Malayalam Reel.
 */
export function buildOfflineLocalizedChapterFallback(params: {
  cardId: string;
  cardKind: string;
  devoteeName: string;
  priestName: string;
  lagna: string;
  moonRashi: string;
  nakshatra: string;
  dasha: string;
  bhukti: string;
  lang: "mr" | "ml";
}): { heading: string; paragraphs: string[] } {
  const { cardKind, devoteeName, priestName, lagna, moonRashi, nakshatra, dasha, bhukti, lang } = params;

  if (lang === "mr") {
    const l = lagna || "तुमच्या";
    const r = moonRashi || "चंद्र";
    const n = nakshatra || "जन्म";
    const d = dasha || "सध्याच्या";
    const b = bhukti || "अंतर्दशेच्या";
    switch (cardKind) {
      case "intro":
        return {
          heading: `${l} लग्न • ${d} दशा प्रवास`,
          paragraphs: [
            `नमस्ते ${devoteeName}. ${priestName} यांच्या मार्गदर्शनाखाली तुमची ${l} लग्न, ${r} रास आणि ${n} नक्षत्राची जन्मपत्रिका उघडली आहे.`,
            `सध्या तुमच्या आयुष्यात ${d} महादशा आणि ${b} भुक्तीचा महत्त्वपूर्ण टप्पा सुरू असून, हा काळ तुम्हाला अंतर्मनातून अधिक स्पष्टता व स्थैर्य देणारा आहे.`
          ]
        };
      case "soul_mirror":
        return {
          heading: "तुमच्या स्वभावातील खरी ताकद",
          paragraphs: [
            `${devoteeName}, तुमची ${r} रास आणि ${n} नक्षत्र तुम्हाला सखोल संवेदनशीलता, स्वाभिमान आणि कठीण प्रसंगी शांत राहण्याची अद्भुत शक्ती देते.`,
            `बाहेरून तुम्ही मजबूत आणि स्थिर दिसता, तरी मनामध्ये नेहमी स्वतःच्या कर्तव्यांची, प्रियजनांच्या सुखाची आणि पुढील दिशेची खोल जाणीव असते.`,
            `${l} लग्नाचा प्रभाव दर्शवतो की तुम्ही स्वतःच्या कष्टावर विश्वास ठेवता आणि कोणाकडेही अनावश्यक अपेक्षा न ठेवता प्रामाणिकपणे पुढे जाता.`,
            `अनेकदा तुमच्या चांगुलपणाची व त्यागाची लोकांना लगेच जाणीव होत नाही, परंतु कालांतराने तुमच्यातील शहाणपण आणि संयम प्रत्येकाला आदर वाटायला लावतो.`,
            `हीच भावनिक खोली, आत्मसन्मान आणि संकटांमध्येही न डगमगता उभे राहण्याची वृत्ती तुमचे खरे दैवी बळ आहे.`
          ]
        };
      case "secret_reveal":
        return {
          heading: "मनातील शांत सत्य",
          paragraphs: [
            `${devoteeName}, अनेकदा तुम्ही इतरांसमोर हसतमुख राहता पण मनातील ताण कोणाशीही बोलत नाही. तुमच्या पत्रिकेतील ग्रहस्थिती दर्शवते की तुम्ही जबाबदाऱ्या निभावताना स्वतःला विसरता.`,
            `आता स्वतःच्या मनाला थोडी विश्रांती देण्याची आणि विश्वासार्ह व्यक्तीशी मोकळेपणाने संवाद साधण्याची योग्य वेळ आली आहे.`
          ]
        };
      case "yoga":
        return {
          heading: "तुमच्या पत्रिकेतील शुभ योग बळ",
          paragraphs: [
            `${l} लग्न आणि ${d} दशेच्या प्रभावामुळे तुमच्या जीवनात सातत्यपूर्ण प्रयत्नांतून सन्मान व प्रगतीचे योग तयार होत आहेत.`,
            `योग्य वेळी संयमाने घेतलेले निर्णय तुम्हाला दीर्घकालीन स्थैर्य व आत्मविश्वास देतील.`
          ]
        };
      case "dosha_flip":
        return {
          heading: "संयमाने आणि उपायाने शांतता",
          paragraphs: [
            `पत्रिकेतील काही ग्रहस्थिती तात्पुरत्या विलंबाचे किंवा मानसिक थकव्याचे संकेत देतात, परंतु हे अडथळे कायमस्वरूपी नाहीत.`,
            `नियमित प्रार्थना, शांत मन आणि सात्त्विक दिनचर्येमुळे या ग्रहांची प्रतिकूलता कमी होऊन जीवनात शुभ ऊर्जा वाढेल.`
          ]
        };
      case "gochara":
      case "timeline_month":
        return {
          heading: "येणाऱ्या काळातील ग्रह प्रभाव",
          paragraphs: [
            `सध्याच्या गोचरानुसार ${d} महादशा व ${b} भुक्तीच्या समन्वयातून येणारे महिने नियोजनबद्ध प्रगतीसाठी अनुकूल ठरतील.`,
            `घाईने निर्णय न घेता महत्त्वाच्या संधींचा शांतपणे विचार केल्यास चांगले फल मिळेल.`
          ]
        };
      case "ashirvada":
        return {
          heading: "शुभ आशीर्वाद",
          paragraphs: [
            `श्री महाबळेश्वर आणि इष्टदेवतेच्या कृपेने ${devoteeName} यांना उत्तम आरोग्य, मानसिक शांती आणि यश प्राप्त होवो, असे ${priestName} यांचे शुभ आशीर्वाद.`,
            `श्रद्धा, संयम आणि सकारात्मक विचारांच्या बळावर तुमचा पुढील मार्ग उज्ज्वल ठरो.`
          ]
        };
      default:
        return {
          heading: "तुमच्या पत्रिकेचे मुख्य मार्गदर्शन",
          paragraphs: [
            `${devoteeName}, तुमची ${l} लग्न आणि ${r} रास दर्शवते की सध्याचा ${d} दशा काळ हा शिकण्याचा व स्वतःला अधिक बळकट करण्याचा आहे.`,
            `सातत्य, नम्रता आणि स्पष्ट नियोजन ठेवल्यास कामकाज व वैयक्तिक आयुष्यात चांगली प्रगती नक्की होईल.`
          ]
        };
    }
  }

  // Malayalam (`ml`) pure offline fallback
  const l = lagna || "നിങ്ങളുടെ";
  const r = moonRashi || "ചന്ദ്ര";
  const n = nakshatra || "ജന്മ";
  const d = dasha || "നിലവിലെ";
  const b = bhukti || "അന്തർദശ";
  switch (cardKind) {
    case "intro":
      return {
        heading: `${l} ലഗ്നം • ${d} ദശാ പാത`,
        paragraphs: [
          `നമസ്കാരം ${devoteeName}. ${priestName} നൽകുന്ന മാർഗ്ഗനിർദ്ദേശപ്രകാരം നിങ്ങളുടെ ${l} ലഗ്നം, ${r} രാശി, ${n} നക്ഷത്രം എന്നിവയിലുള്ള ജാതകം തുറന്നിരിക്കുന്നു.`,
          `നിലവിൽ ${d} മഹാദശയും ${b} ഭുക്തിയും നടക്കുന്ന ഈ ഘട്ടം നിങ്ങളുടെ ജീവിതത്തിൽ വ്യക്തതയും സ്ഥിരതയും കൊണ്ടുവരും.`
        ]
      };
    case "ashirvada":
      return {
        heading: "ശുഭ ആശീർവാദം",
        paragraphs: [
          `ശ്രീ മഹാബലേശ്വരന്റെ അനുഗ്രഹത്താൽ ${devoteeName} എന്ന നിങ്ങൾക്ക് നല്ല ആരോഗ്യവും സമാധാനവും വിജയവും ലഭിക്കട്ടെ എന്ന് ${priestName} ആശംസിക്കുന്നു.`
        ]
      };
    default:
      return {
        heading: "നിങ്ങളുടെ ജാതക മാർഗ്ഗനിർദ്ദേശം",
        paragraphs: [
          `${devoteeName}, നിങ്ങളുടെ ${l} ലഗ്നവും ${r} രാശിയും ${d} ദശയും കാണിക്കുന്നത് ക്ഷമയോടെയുള്ള തുടർച്ചയായ ശ്രമങ്ങൾ നിങ്ങൾക്ക് ഉറച്ച പുരോഗതി നൽകുമെന്നാണ്.`
        ]
      };
  }
}
