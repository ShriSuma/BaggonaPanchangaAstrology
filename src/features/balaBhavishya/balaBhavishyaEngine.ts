/**
 * Baggona Child & Youth Destiny + 100-Day Interactive Quest Engine
 * Covers Ages 1 Month to 20 Years (with graceful Blueprint mode for 20+).
 *
 * 100% Mathematical Vedic Astrology + Age-Stratified Indian Developmental Psychology:
 * - Natal Lagna, Moon Rashi, Nakshatra Pada, House Lords (1st, 4th, 5th, 9th, 10th)
 * - Mercury (Buddhi/Memory), Jupiter (Guru/Wisdom), Moon (Mind), Mars (Vitality)
 * - Yogi / Avayogi (Seshadri Iyer System) + Balarishta Protection Check
 * - Next 5-Year Dasha-Bhukti Child/Youth Growth Roadmap
 * - Deterministic 100-Day Gamified Mantra & Life-Habit Quests + Token + 100-Day Google/ICS Calendar
 */

import { PlanetName, type KundliInput, type KundliOutput, type PlanetPosition } from "../../core/AstroTypes";
import { calculateKundli } from "../../core/KundliEngine";
import { generateDashaTimeline, findBhuktiAtAge } from "../../core/DashaBhuktiEngine";
import { calculateComprehensiveDoshas, type ComprehensiveDoshaReport } from "../../core/ComprehensiveDoshaEngine";
import { ageDecimalYearsAt } from "../../core/birthTime";
import {
  calculateSecretAccuracyProfile,
  RASHI_DISPOSITORS
} from "../../engine/secretAccuracyEngine";
import { normalizePlanetName, type RashiIndex } from "../../engine/jyotishPrecisionGates";
import {
  calculateDeterministicRhythmDay,
  getSafeProductionOrigin
} from "../seva/icsCalendarGenerator";
import { getLocalizedPanditName } from "../seva/sevaPresentation";
import { resolvePlaceDisplayName } from "../../services/sampoornaMaster25BookletEngine";
import {
  RASHI_7L,
  GRAHA_7L,
  NAKSHATRA_7L,
  WEEKDAY_7L,
  toNativeDigits7L,
  normalizeSevenLang,
  type SevenLang
} from "../../services/sampoornaMaster25Locale7L";
import { resolveDevoteeDisplayName } from "../../utils/transliterator";
import {
  AGE_BRACKET_SPECS,
  BALA_CHARACTER_LABELS,
  BALA_UI_LABELS,
  VEDIC_MANTRAS_BANK,
  WEEKDAY_GRAHA_VIRTUES,
  normalizeBalaLang,
  type AgeBracketPsychologySpec,
  type BalaAgeBracketId,
  type BalaCharacterUiLabels,
  type BalaLang,
  type LocalizedMantraEntry
} from "./balaBhavishyaLocale";

export type { BalaAgeBracketId, BalaLang };

export interface ChildAgeMetrics {
  ageMonths: number;
  ageYearsDecimal: number;
  wholeYears: number;
  remainingMonths: number;
  bracket: BalaAgeBracketId;
  bracketIndex: number;
  displayLabel: string;
}

export interface BalaQuestMission {
  id: string;
  icon: string;
  title: string;
  detail: string;
  xp: number;
}

export interface BalaQuestDay {
  dayNumber: number;
  ymd: string;
  weekdayLabel: string;
  vibeBand: "high" | "moderate" | "caution";
  vibeLabel: string;
  arcTitle: string;
  title: string;
  mantraId: string;
  mantraTitle: string;
  mantraScript: string;
  mantraPhonetic: string;
  mantraMeaning: string;
  ttsSpeakText: string;
  missions: [BalaQuestMission, BalaQuestMission, BalaQuestMission];
  choiceQuests: [BalaQuestMission, BalaQuestMission];
  planetVirtueTag: string;
  rulerPlanetKey: "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn";
  rulerNatalHouse: number;
  roughSpeechExample: string;
  smoothSpeechExample: string;
  coopFamilyMove: string;
  parentTip: string;
  storyOrWisdom: string;
  focusDurationMinutes: number;
  badgeReward?: string;
  totalDayXp: number;
}

export interface BalaChapterItem {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  summaryHighlight: string;
  paragraphs: string[];
  actionPoints: string[];
}

export interface BalaYearMilestone {
  yearNumber: number;
  calendarYear: number;
  ageLabel: string;
  activeDashaLabel: string;
  focusTheme: string;
  milestoneSummary: string;
  parentAction: string;
}

export interface BalaQuestSeed {
  n: string;
  d: string;
  t: string;
  g: "M" | "F";
  l: BalaLang;
  lt: number;
  lg: number;
  p: string;
  pr: string;
  pp: string;
  sd: string;
}

export interface BalaBhavishyaPayload {
  childName: string;
  gender: "Male" | "Female";
  birthDate: string;
  birthTime: string;
  placeLabel: string;
  latitude: number;
  longitude: number;
  lang: BalaLang;
  panditName: string;
  panditPhone: string;
  ageMetrics: ChildAgeMetrics;
  ageSpec: AgeBracketPsychologySpec;
  ui: (typeof BALA_UI_LABELS)[BalaLang];
  charUi: BalaCharacterUiLabels;
  seed: BalaQuestSeed;
  portalUrl: string;
  googleCalQrUrl: string;
  googleCalRichUrl: string;
  astroProfile: {
    lagnaIndex: number;
    lagnaName: string;
    lagnaLordName: string;
    moonRashiIndex: number;
    moonSignName: string;
    nakshatraIndex: number;
    moonNakshatraName: string;
    moonPada: number;
    currentMahadasha: string;
    currentBhukti: string;
    yogiPlanet: string;
    avayogiPlanet: string;
    budhaHouse: number;
    guruHouse: number;
    marsHouse: number;
    saturnHouse: number;
    fifthLordName: string;
    fifthLordHouse: number;
    fourthLordName: string;
    fourthLordHouse: number;
    dominantElement: "Fire" | "Earth" | "Air" | "Water";
    dominantElementLabel: string;
    balarishtaShieldText: string;
    doshaNote: string;
    pillarScores: {
      emotionalCalm: number;
      focusMemory: number;
      wisdomValues: number;
      vitalityAction: number;
    };
  };
  chapters: BalaChapterItem[];
  fiveYearMilestones: BalaYearMilestone[];
  featuredMantras: LocalizedMantraEntry[];
  questDays: BalaQuestDay[];
}

function getAsciiSafeBaseName(rawName: string): string {
  const cleaned = String(rawName || "Child")
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/[^a-zA-Z0-9 ]+/g, " ")
    .trim();
  return cleaned.slice(0, 22) || "Child";
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === "function"
      ? b64EncodeNodeOrBrowser(binary)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64EncodeNodeOrBrowser(binaryStr: string): string {
  if (typeof btoa === "function") return btoa(binaryStr);
  return Buffer.from(binaryStr, "binary").toString("base64");
}

function base64UrlToBytes(b64u: string): Uint8Array {
  let padded = b64u.replace(/-/g, "+").replace(/_/g, "/");
  while (padded.length % 4 !== 0) padded += "=";
  if (typeof atob === "function") {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }
  return new Uint8Array(Buffer.from(padded, "base64"));
}

export function encodeBalaQuestToken(seed: BalaQuestSeed): string {
  const compact = {
    n: (seed.n || "Child").slice(0, 32),
    d: seed.d,
    t: seed.t,
    g: seed.g,
    l: seed.l,
    lt: Number(seed.lt.toFixed(2)),
    lg: Number(seed.lg.toFixed(2)),
    p: (seed.p || "Gokarna").slice(0, 28),
    pr: (seed.pr || "Shreeram Pandit").slice(0, 28),
    pp: (seed.pp || "9972339362").slice(0, 16),
    sd: seed.sd
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return `bgn_bq_${bytesToBase64Url(bytes)}`;
}

export function decodeBalaQuestToken(token: string): BalaQuestSeed | null {
  try {
    if (!token || typeof token !== "string") return null;
    const raw = token.trim().startsWith("bgn_bq_")
      ? token.trim().slice(7)
      : token.trim();
    if (!raw || raw.length < 8) return null;
    const bytes = base64UrlToBytes(raw);
    const jsonStr = new TextDecoder("utf-8").decode(bytes);
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object" || !parsed.d) return null;
    return {
      n: String(parsed.n || "Child"),
      d: String(parsed.d),
      t: String(parsed.t || "08:00"),
      g: parsed.g === "F" ? "F" : "M",
      l: normalizeBalaLang(parsed.l),
      lt: typeof parsed.lt === "number" ? parsed.lt : 14.5479,
      lg: typeof parsed.lg === "number" ? parsed.lg : 74.3188,
      p: String(parsed.p || "Gokarna"),
      pr: String(parsed.pr || "Shreeram Pandit"),
      pp: String(parsed.pp || "9972339362"),
      sd: String(parsed.sd || new Date().toISOString().slice(0, 10))
    };
  } catch {
    return null;
  }
}

export function buildBalaQuestPortalUrl(seed: BalaQuestSeed, baseUrl?: string): string {
  const origin = getSafeProductionOrigin(baseUrl);
  const token = encodeBalaQuestToken(seed);
  return `${origin}/bala-quest?cq=${encodeURIComponent(token)}`;
}

function toYmdCompact(ymd: string): string {
  return String(ymd || new Date().toISOString().slice(0, 10)).replace(/-/g, "").slice(0, 8);
}

/**
 * Generates an ASCII-only Google Calendar 100-Day Daily Reminder URL under 600 chars
 * obeying baggona-qr-code-guard strictly (zero emojis, RRULE:FREQ=DAILY;COUNT=100).
 */
export function generateBalaQuestGoogleCalQrUrl(seed: BalaQuestSeed, portalUrl: string): string {
  const safeAsciiName = getAsciiSafeBaseName(seed.n);
  const ymdCompact = toYmdCompact(seed.sd);
  const dtStart = `${ymdCompact}T073000`;
  const dtEnd = `${ymdCompact}T074500`;
  const title = `Baggona 100-Day Quest - ${safeAsciiName}`;
  const cleanDetails = `Daily Mantra & Gamified Mission (100 Days): ${portalUrl}`;

  const fullCandidate =
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${dtStart}/${dtEnd}` +
    `&recur=${encodeURIComponent("RRULE:FREQ=DAILY;COUNT=100")}` +
    `&details=${encodeURIComponent(cleanDetails)}` +
    `&ctz=Asia/Kolkata`;

  if (fullCandidate.length <= 595) return fullCandidate;

  // Compact fallback ensuring QR remains scannable well under 600 characters
  const minimalDetails = `Quest: ${portalUrl}`;
  const compactCandidate =
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(`100-Day Quest: ${safeAsciiName.slice(0, 14)}`)}` +
    `&dates=${dtStart}/${dtEnd}` +
    `&recur=${encodeURIComponent("RRULE:FREQ=DAILY;COUNT=100")}` +
    `&details=${encodeURIComponent(minimalDetails)}`;

  return compactCandidate.slice(0, 595);
}

export function generateBalaQuestGoogleCalRichUrl(payload: BalaBhavishyaPayload): string {
  const ymdCompact = toYmdCompact(payload.seed.sd);
  const dtStart = `${ymdCompact}T073000`;
  const dtEnd = `${ymdCompact}T074500`;
  const safeAsciiName = getAsciiSafeBaseName(payload.childName);
  const text = `Baggona 100-Day Child Quest & Mantra (${safeAsciiName})`;
  const details = [
    `Child / Youth: ${safeAsciiName} (${payload.ageMetrics.bracket})`,
    `Daily 5-15 Min Gamified Vedic Mantra (Voice TTS) + Focus Quest + Good Habit Streak.`,
    `Open Today's Quest & Listen Mantra: ${payload.portalUrl}`,
    `Guidance: Shreeram Pandit (+91 ${payload.panditPhone || "9972339362"})`
  ].join("\n\n");

  return (
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(text)}` +
    `&dates=${dtStart}/${dtEnd}` +
    `&recur=${encodeURIComponent("RRULE:FREQ=DAILY;COUNT=100")}` +
    `&details=${encodeURIComponent(details)}` +
    `&ctz=Asia/Kolkata`
  );
}

function escapeIcsText(val: string): string {
  return String(val || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Generates a bespoke 100-Day .ics Calendar file where EVERY single day (Day 1..100)
 * has its own unique daily VEVENT carrying that day's Mantra, 3 Quests, Panchanga vibe & direct Quest link!
 */
export function generateBalaQuest100DayIcs(payload: BalaBhavishyaPayload): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Baggona Panchanga//Bala Quest 100-Day EN//IN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`${payload.childName} - 100-Day Bala Quest`)}`,
    "X-WR-TIMEZONE:Asia/Kolkata"
  ];

  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

  for (const day of payload.questDays) {
    const ymdCompact = toYmdCompact(day.ymd);
    const dayUrl = `${payload.portalUrl}&day=${day.dayNumber}`;
    const summary = `Day ${day.dayNumber}/100: ${day.mantraTitle} (${day.title})`;
    const description = [
      `Daily Interactive Audio Quest: ${dayUrl}`,
      ``,
      `Mantra (${day.mantraTitle}):`,
      `${day.mantraScript}`,
      `Phonetic: ${day.mantraPhonetic}`,
      ``,
      `Today's 3 Quests (+${day.totalDayXp} XP):`,
      `1. ${day.missions[0].title} - ${day.missions[0].detail}`,
      `2. ${day.missions[1].title} - ${day.missions[1].detail}`,
      `3. ${day.missions[2].title} - ${day.missions[2].detail}`,
      ``,
      `Parent/Coach Note: ${day.parentTip}`,
      day.badgeReward ? `Milestone Unlocked: ${day.badgeReward}` : ``
    ]
      .filter(Boolean)
      .join("\n");

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:baggona-bala-day-${day.dayNumber}-${ymdCompact}-${toYmdCompact(payload.birthDate)}@baggonapanchanga.com`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;TZID=Asia/Kolkata:${ymdCompact}T073000`);
    lines.push(`DTEND;TZID=Asia/Kolkata:${ymdCompact}T074500`);
    lines.push(`SUMMARY:${escapeIcsText(summary)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
    lines.push(`URL:${dayUrl}`);
    lines.push("BEGIN:VALARM");
    lines.push("TRIGGER:-PT5M");
    lines.push("ACTION:DISPLAY");
    lines.push(`DESCRIPTION:${escapeIcsText(`Baggona Day ${day.dayNumber} Mantra & Quest Ready`)}`);
    lines.push("END:VALARM");
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function computeChildAgeMetrics(
  birthDateYmd: string,
  lang: BalaLang = "kn",
  referenceDate: Date = new Date(),
  birthTime: string = "08:00",
  latitude: number = 14.5479,
  longitude: number = 74.3188
): ChildAgeMetrics {
  const safeLang = normalizeBalaLang(lang);
  const parts = String(birthDateYmd || "").split("-").map((x) => parseInt(x, 10));
  const y = parts[0] || referenceDate.getFullYear();
  const m = (parts[1] || 1) - 1;
  const d = parts[2] || 1;
  const dob = new Date(Date.UTC(y, m, d));
  const ref = new Date(Date.UTC(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()));

  let diffMonths = (ref.getUTCFullYear() - dob.getUTCFullYear()) * 12 + (ref.getUTCMonth() - dob.getUTCMonth());
  if (ref.getUTCDate() < dob.getUTCDate()) {
    diffMonths -= 1;
  }
  const safeMonths = Math.max(1, diffMonths);
  const decimalYears = Math.max(0.08, ageDecimalYearsAt(birthDateYmd, birthTime, latitude, longitude, referenceDate));
  const wholeYears = Math.floor(safeMonths / 12);
  const remainingMonths = safeMonths % 12;

  let bracket: BalaAgeBracketId;
  if (safeMonths <= 12) {
    bracket = "infant_1_12m";
  } else if (safeMonths < 36) {
    bracket = "toddler_1_3y";
  } else if (safeMonths < 72) {
    bracket = "preschool_3_5y";
  } else if (safeMonths < 132) {
    bracket = "explorer_6_10y";
  } else if (safeMonths < 192) {
    bracket = "warrior_11_15y";
  } else if (safeMonths <= 246) {
    bracket = "yogi_16_20y";
  } else {
    bracket = "mentor_20_plus";
  }

  const spec = AGE_BRACKET_SPECS[bracket];
  const yrWord: Record<BalaLang, string> = {
    kn: "ವರ್ಷ",
    hi: "वर्ष",
    mr: "वर्षे",
    te: "సం.",
    ta: "வயது",
    ml: "വയസ്സ്",
    en: "Yrs"
  };
  const moWord: Record<BalaLang, string> = {
    kn: "ತಿಂಗಳು",
    hi: "माह",
    mr: "महिने",
    te: "నెలలు",
    ta: "மாதம்",
    ml: "മാസം",
    en: "Mos"
  };

  let displayLabel: string;
  if (safeMonths < 12) {
    displayLabel = `${toNativeDigits7L(safeMonths, safeLang)} ${moWord[safeLang]}`;
  } else if (safeMonths < 36 && remainingMonths > 0) {
    displayLabel = `${toNativeDigits7L(wholeYears, safeLang)} ${yrWord[safeLang]} ${toNativeDigits7L(remainingMonths, safeLang)} ${moWord[safeLang]}`;
  } else {
    displayLabel = `${toNativeDigits7L(wholeYears, safeLang)} ${yrWord[safeLang]}`;
  }

  return {
    ageMonths: safeMonths,
    ageYearsDecimal: decimalYears,
    wholeYears,
    remainingMonths,
    bracket,
    bracketIndex: spec.bracketIndex,
    displayLabel
  };
}

function getElementFromRashiIndex(rashiIdx: number): "Fire" | "Earth" | "Air" | "Water" {
  const m = ((rashiIdx % 4) + 4) % 4;
  if (m === 0) return "Fire";
  if (m === 1) return "Earth";
  if (m === 2) return "Air";
  return "Water";
}

const ELEMENT_LABELS_7L: Record<"Fire" | "Earth" | "Air" | "Water", Record<BalaLang, string>> = {
  Fire: {
    kn: "ಅಗ್ನಿ ತತ್ವ (ಚುರುಕು ಮತ್ತು ನಾಯಕತ್ವದ ಸ್ವಭಾವ)",
    hi: "अग्नि तत्व (तेजस्वी एवं नेतृत्वशील स्वभाव)",
    mr: "अग्नी तत्व (तेजस्वी आणि नेतृत्वशील स्वभाव)",
    te: "అగ్ని తత్వం (చురుకుదనం మరియు నాయకత్వ స్వభావం)",
    ta: "நெருப்புத் தத்துவம் (சுறுசுறுப்பு & தலைமைப் பண்பு)",
    ml: "അഗ്നി തത്വം (ചുറുചുറുക്കും നേതൃത്വഗുണവും)",
    en: "Fire Element (High Initiative & Courage)"
  },
  Earth: {
    kn: "ಪೃಥ್ವಿ ತತ್ವ (ಸ್ಥಿರತೆ, ತಾಳ್ಮೆ ಮತ್ತು ಪ್ರಾಯೋಗಿಕ ಬುದ್ಧಿ)",
    hi: "पृथ्वी तत्व (स्थिरता, धैर्य एवं व्यावहारिक बुद्धि)",
    mr: "पृथ्वी तत्व (स्थैर्य, संयम आणि व्यावहारिक बुद्धी)",
    te: "పృథ్వీ తత్వం (స్థిరత్వం, ఓర్పు మరియు ఆచరణాత్మక బుద్ధి)",
    ta: "நிலத் தத்துவம் (நிலைத்தன்மை, பொறுமை & செயல் திறன்)",
    ml: "ഭൂമി തത്വം (സ്ഥിരതയും ക്ഷമയും പ്രായോഗിക ബുദ്ധിയും)",
    en: "Earth Element (Hands-On Builder & Patient Focus)"
  },
  Air: {
    kn: "ವಾಯು ತತ್ವ (ವೇಗದ ಚಿಂತನೆ, ಮಾತು ಮತ್ತು ಕುತೂಹಲ)",
    hi: "वायु तत्व (तीव्र विचार, वाक्पटुता एवं जिज्ञासा)",
    mr: "वायू तत्व (तीव्र विचारशक्ती, संभाषण आणि कुतूहल)",
    te: "వాయు తత్వం (వేగవంతమైన ఆలోచన, వాక్చాతుర్యం & కుతూహలం)",
    ta: "காற்றுத் தத்துவம் (வேகமான சிந்தனை, பேச்சு & ஆர்வம்)",
    ml: "വായു തത്വം (വേഗത്തിലുള്ള ചിന്തയും സംഭാഷണ ചാതുര്യവും)",
    en: "Air Element (Fast Thinker, Verbal & Curious)"
  },
  Water: {
    kn: "ಜಲ ತತ್ವ (ಸೂಕ್ಷ್ಮ ಭಾವನೆ, ಕರುಣೆ ಮತ್ತು ಕಲಾತ್ಮಕ ನೆನಪು)",
    hi: "जल तत्व (संवेदनशील हृदय, करुणा एवं गहरी स्मृति)",
    mr: "जल तत्व (संवेदनशील मन, करुणा आणि कलात्मक स्मरणशक्ती)",
    te: "జల తత్వం (సున్నితమైన భావాలు, కరుణ మరియు కళాత్మక జ్ఞాపకశక్తి)",
    ta: "நீர்த் தத்துவம் (நுண்ணிய உணர்வு, கருணை & கலை நினைவாற்றல்)",
    ml: "ജല തത്വം (ലോലമായ വികാരങ്ങളും കലാപരമായ ഓർമ്മശക്തിയും)",
    en: "Water Element (Deep Empathy & Artistic Recall)"
  }
};

function computeHousePlacementBonus(house: number, isExalted?: boolean, isDebilitated?: boolean): number {
  let score = 66;
  if ([1, 4, 5, 9, 10, 11].includes(house)) score += 12;
  else if ([2, 3, 7].includes(house)) score += 7;
  else if ([6, 8, 12].includes(house)) score -= 4;
  if (isExalted) score += 14;
  if (isDebilitated) score -= 7;
  return Math.max(48, Math.min(96, score));
}

function addDaysYmd(startYmd: string, offsetDays: number): string {
  const parts = String(startYmd || "").split("-").map((x) => parseInt(x, 10));
  const dt = new Date(Date.UTC(parts[0] || 2026, (parts[1] || 1) - 1, (parts[2] || 1) + offsetDays));
  return dt.toISOString().slice(0, 10);
}

const TEN_DAY_ARC_TITLES: Array<Record<BalaLang, string>> = [
  { kn: "ಪ್ರಾತಃ ಪ್ರಕಾಶ ಮತ್ತು ಸ್ನೇಹ ಬಂಧನ", hi: "प्रातः प्रकाश एवं स्नेह बंधन", mr: "सकाळचा प्रकाश आणि प्रेमबंध", te: "ఉదయపు కాంతి & ప్రేమ బంధం", ta: "காலை ஒளி & அன்புப் பிணைப்பு", ml: "പ്രഭാത വെളിച്ചവും സ്നേഹബന്ധവും", en: "Days 1-10: Morning Light & Safety" },
  { kn: "ವಾಕ್ ಶುದ್ಧಿ ಮತ್ತು ಕುತೂಹಲ ಜಾಗೃತಿ", hi: "वाणी शुद्धता एवं जिज्ञासा जागरण", mr: "वाचा शुद्धी आणि कुतूहल जागरण", te: "వాక్ శుద్ధి & జిజ్ఞాస జాగరణ", ta: "பேச்சுத் தெளிவு & ஆர்வம் வளர்த்தல்", ml: "വാക് ശുദ്ധിയും കൗതുക ഉണർവും", en: "Days 11-20: Crisp Voice & Wonder" },
  { kn: "ಶಾಂತ ಹೃದಯ ಮತ್ತು ಭಾವನಾ ಸ್ಥಿರತೆ", hi: "शांत हृदय एवं भावनात्मक स्थिरता", mr: "शांत मन आणि भावनिक स्थैर्य", te: "శాంత హృదయం & భావోద్వేగ స్థిరత్వం", ta: "அமைதியான மனம் & உணர்வு சமநிலை", ml: "ശാന്തമായ മനസ്സും ഭാവനാ സ്ഥിരതയും", en: "Days 21-30: Calm Heart & Habits" },
  { kn: "ಬುದ್ಧಿ ವಿಕಸನ ಮತ್ತು ಗಮನದ ಕಲೆ", hi: "बुद्धि विकास एवं एकाग्रता कला", mr: "बुद्धी विकास आणि एकाग्रतेची कला", te: "బుద్ధి వికాసం & ఏకాగ్రతా కళ", ta: "அறிவு வளர்ச்சி & கவனக் கலை", ml: "ബുദ്ധി വികാസവും ഏകാഗ്രതാ കലയും", en: "Days 31-40: Focus & Memory Forge" },
  { kn: "ದೈಹಿಕ ಚೈತನ್ಯ ಮತ್ತು ಪ್ರಕೃತಿ ಸ್ಪರ್ಶ", hi: "शारीरिक स्फूर्ति एवं प्रकृति स्पर्श", mr: "शारीरिक उत्साह आणि निसर्ग सहवास", te: "శారీరక చైతన్యం & ప్రకృతి స్పర్శ", ta: "உடல் ஆற்றல் & இயற்கை இணைப்பு", ml: "ശാരീരിക ഉന്മേഷവും പ്രകൃതി സ്പർശവും", en: "Days 41-50: Green Play & Vitality" },
  { kn: "ಧೈರ್ಯ, ಸತ್ಯ ಮತ್ತು ಸದ್ಗುಣ ಶಕ್ತಿ", hi: "साहस, सत्य एवं सद्गुण शक्ति", mr: "धैर्य, सत्य आणि सद्गुण बळ", te: "ధైర్యం, సత్యం & సద్గుణ శక్తి", ta: "துணிச்சல், உண்மை & நற்பண்பு", ml: "ധൈര്യവും സത്യസന്ധതയും", en: "Days 51-60: Courage & Character" },
  { kn: "ಸ್ಕ್ರೀನ್ ನಿಯಂತ್ರಣ ಮತ್ತು ಸೃಜನಶೀಲತೆ", hi: "स्क्रीन संयम एवं सृजनात्मकता", mr: "स्क्रीन संयम आणि सर्जनशीलता", te: "స్క్రీన్ నియంత్రణ & సృజనాత్మకత", ta: "திரைக் கட்டுப்பாடு & படைப்பாற்றல்", ml: "സ്ക്രീൻ നിയന്ത്രണവും സർഗ്ഗാത്മകതയും", en: "Days 61-70: Screen Shield & Creativity" },
  { kn: "ವಿದ್ಯಾ ವಿನಯ ಮತ್ತು ಗುರು ಗೌರವ", hi: "विद्या विनय एवं गुरु-जन सम्मान", mr: "विद्या विनय आणि वडीलधाऱ्यांचा आदर", te: "విద్యా వినయం & పెద్దల గౌరవం", ta: "கல்விப் பணிவு & பெரியோர் மதிப்பு", ml: "വിദ്യാ വിനയവും മുതിർന്നവരോടുള്ള ആദരവും", en: "Days 71-80: Humility & Mentorship" },
  { kn: "ಅಚಲ ಸಂಕಲ್ಪ ಮತ್ತು ನಿರ್ಭಯ ಪ್ರಯತ್ನ", hi: "अटल संकल्प एवं निर्भय प्रयास", mr: "अढळ संकल्प आणि निर्भय प्रयत्न", te: "అచల సంకల్పం & నిర్భయ కృషి", ta: "உறுதியான சங்கல்பம் & அச்சமற்ற முயற்சி", ml: "ഉറച്ച സങ്കല്പവും നിർഭയ പ്രയത്നവും", en: "Days 81-90: Unshakeable Flow" },
  { kn: "೧೦೦ ದಿನ ಪೂರ್ಣತೆ — ತೇಜಸ್ವಿ ಸಂಸ್ಕಾರ", hi: "१०० दिवसीय पूर्णता — तेजस्वी संस्कार", mr: "१०० दिवस पूर्तता — तेजस्वी संस्कार", te: "100 రోజుల పూర్ణత్వం — తేజస్వి సంస్కారం", ta: "100 நாள் நிறைவு — ஒளிமயப் பண்பாடு", ml: "100-ദിന പൂർണ്ണത — തേജസ്വി സംസ്കാരം", en: "Days 91-100: Radiant Mastery" }
];

const MILESTONE_BADGES: Record<number, Record<BalaLang, string>> = {
  1: { kn: "ಪ್ರಥಮ ಪ್ರಣವ ಬೀಜ", hi: "प्रथम प्रणव बीज", mr: "प्रथम प्रणव बीज", te: "ప్రథమ ప్రణవ బీజం", ta: "முதல் பிரணவ விதை", ml: "പ്രഥമ പ്രണവ ബീജം", en: "Seed of Light (Day 1)" },
  7: { kn: "ಸಪ್ತಋಷಿ ವಾರದ ತಾರೆ", hi: "सप्तर्षि साप्ताहिक तारा", mr: "सप्तर्षी साप्ताहिक तारा", te: "సప్తర్షి వారపు తార", ta: "சப்தரிஷி வார நட்சத்திரம்", ml: "സപ്തർഷി വാരതാരം", en: "7-Day Spark Champion" },
  14: { kn: "ಶಾಂತ ಮನಸ್ಸಿನ ನದಿ", hi: "शांत मन सरिता", mr: "शांत मन सरिता", te: "శాంత మనో నది", ta: "அமைதி நதி வெற்றியாளர்", ml: "ശാന്ത നദി വിജയി", en: "14-Day Calm River" },
  21: { kn: "೨೧-ದಿನ ಅಭ್ಯಾಸ ವೀರ", hi: "२१-दिवस अभ्यास वीर", mr: "२१-दिवस सवय वीर", te: "21 రోజుల అలవాటు వీరుడు", ta: "21 நாள் பழக்க வீரர்", ml: "21-ദിന ശീല വീരൻ", en: "21-Day Habit Rewire Hero" },
  30: { kn: "ಚಂದ್ರಮಂಡಲ ಮಾಸ ವಿಜೇತ", hi: "चंद्रमण्डल मास विजेता", mr: "चंद्रमंडळ मास विजेता", te: "చంద్రమండల మాస విజేత", ta: "சந்திரமண்டல மாத வெற்றியாளர்", ml: "ചന്ദ്രമണ്ഡല മാസ വിജയി", en: "30-Day Lunar Explorer" },
  50: { kn: "ಸ್ವರ್ಣ ದೀಪ ಅರ್ಧಶತಕ", hi: "स्वर्ण दीप अर्धशतक", mr: "सुवर्ण दीप अर्धशतक", te: "స్వర్ణ దీప అర్ధశతకం", ta: "பொன் தீப அரைச்சதம்", ml: "സുവർണ്ണ ദീപം 50", en: "50-Day Golden Lamp" },
  75: { kn: "ವಿದ್ಯಾ ರತ್ನ ಸಾಧಕ", hi: "विद्या रत्न साधक", mr: "विद्या रत्न साधक", te: "విద్యా రత్న సాధకుడు", ta: "வித்யா ரத்ன சாதனையாளர்", ml: "വിദ്യാ രത്ന സാധകൻ", en: "75-Day Vidya Champion" },
  100: { kn: "ಬಗ್ಗೋಣ ಸಂಸ್ಕಾರ ಚಕ್ರವರ್ತಿ 👑", hi: "बग्गोण संस्कार चक्रवर्ती 👑", mr: "बग्गोण संस्कार सम्राट 👑", te: "బగ్గోణ సంస్కార చక్రవర్తి 👑", ta: "பக்கோண பண்பாட்டுச் சக்கரவர்த்தி 👑", ml: "ബഗ്ഗോണ സംസ്കാര ചക്രവർത്തി 👑", en: "100-Day Baggona Royal Crown 👑" }
};

function buildMissionsForDay(
  dayNumber: number,
  bracket: BalaAgeBracketId,
  lang: BalaLang,
  dominantElement: "Fire" | "Earth" | "Air" | "Water",
  mantra: LocalizedMantraEntry,
  childDisplayName: string
): {
  missions: [BalaQuestMission, BalaQuestMission, BalaQuestMission];
  parentTip: string;
  storyOrWisdom: string;
} {
  const vibeIdx = (dayNumber - 1) % 3;
  const focusMin = AGE_BRACKET_SPECS[bracket].focusTimerMins;
  const safeName = childDisplayName;

  if (bracket === "infant_1_12m") {
    const tactile: Record<BalaLang, [string, string]> = {
      kn: ["ಬೆಚ್ಚಗಿನ ಅಭ್ಯಂಗ & ಲೋರಿ", "ಸ್ನಾನಕ್ಕೆ ಮುನ್ನ ೫ ನಿಮಿಷ ಮೃದು ಎಣ್ಣೆ ಮಸಾಜ್ ಮಾಡುತ್ತಾ ಶಾಂತವಾಗಿ ಹಾಡಿ."],
      hi: ["कोमल तेल मालिश व लोरी", "स्नान से पहले ५ मिनट गुनगुने तेल की मालिश संग शांत लोरी सुनाएं।"],
      mr: ["कोमट तेलाची मालिश व अंगाई", "अंघोळीपूर्वी ५ मिनिटे हळुवार मालिश करताना अंगाई गीत गा."],
      te: ["గోరువెచ్చని నూనె మర్దన & లాలి", "స్నానానికి ముందు 5 నిమిషాలు మృదువుగా మర్దన చేస్తూ పాడండి."],
      ta: ["இதமான எண்ணெய் மசாஜ் & தாலாட்டு", "குளியலுக்கு முன் 5 நிமிடம் மசாஜ் செய்து இனிமையாகப் பாடுங்கள்."],
      ml: ["ഇളം ചൂടുള്ള എണ്ണ തേപ്പും താരാട്ടും", "കുളിക്ക് മുമ്പ് 5 മിനിറ്റ് സ്നേഹത്തോടെ തടവി പാട്ട് പാടുക."],
      en: ["Warm Oil Massage & Touch", "5 minutes of gentle Abhyanga oil massage paired with calm smiling singing."]
    };
    const voiceM: Record<BalaLang, [string, string]> = {
      kn: ["ಆಡಿಯೋ ಮಂತ್ರ ಶ್ರವಣ (ಸ್ಕ್ರೀನ್ ದೂರ)", `ಫೋನ್ ಪರದೆ ತೋರಿಸದೆ ದೂರವಿಟ್ಟು ${safeName}ಗೆ ಮೃದು ಧ್ವನಿಯಲ್ಲಿ ಮಂತ್ರ ಕೇಳಿಸಿ.`],
      hi: ["स्क्रीन-रहित मंत्र श्रवण", `फोन दूर रखकर ${safeName} को कोमल ध्वनि में आज का मंत्र सुनाएं।`],
      mr: ["स्क्रीनशिवाय मंत्र श्रवण", `फोन दूर ठेवून ${safeName} ला आजचा शांत मंत्र ऐकवा.`],
      te: ["స్క్రీన్ లేకుండా మంత్ర శ్రవణం", `ఫోన్ దూరంగా ఉంచి ${safeName}కు మృదువుగా నేటి మంత్రాన్ని వినిపించండి.`],
      ta: ["திரையின்றி மந்திர ஒலிப்பு", `தொலைபேசியைத் தள்ளி வைத்து ${safeName}க்கு இன்றைய மந்திரத்தைக் கேட்கச் செய்யுங்கள்.`],
      ml: ["സ്ക്രീൻ ഇല്ലാതെ മന്ത്ര ശ്രവണം", `ഫോൺ അകലെ വെച്ച് ${safeName}-ന് ഇന്നത്തെ മന്ത്രം കേൾപ്പിക്കുക.`],
      en: ["Screen-Free Mantra Bath", `Place phone face-down 2 feet away and let ${safeName} soak in calm voice vibrations.`]
    };
    const gazeM: Record<BalaLang, [string, string]> = {
      kn: ["ಕಣ್ಣಿನ ಸಂಪರ್ಕ & ನಗುವಿನ ಆಟ", "೩ ನಿಮಿಷ ಕಿರುಗೆಜ್ಜೆ/ಹೂವು ತೋರಿಸಿ ಮಗುವಿನ ನಗು ಮತ್ತು ಶಬ್ದಗಳಿಗೆ ಪ್ರತಿಕ್ರಿಯಿಸಿ."],
      hi: ["नेत्र संपर्क एवं मुस्कान खेल", "३ मिनट रंगीन कपड़ा/घुंघरू दिखाकर शिशु की किलकारी पर मुस्कराकर जवाब दें।"],
      mr: ["नजरेचा संवाद व हास्य खेळ", "३ मिनिटे खुळखुळा/फूल दाखवून बाळाच्या आवाजावर प्रेमाने प्रतिसाद द्या."],
      te: ["కంటి చూపు & చిరునవ్వు ఆట", "3 నిమిషాలు రంగుల బొమ్మ చూపించి పాప/బాబు నవ్వులకు స్పందించండి."],
      ta: ["கண் பார்வை & புன்னகை ஆட்டம்", "3 நிமிடம் கிலுகிலுப்பை காட்டி குழந்தையின் சத்தத்திற்கு அன்பாய் பதில் கொடுங்கள்."],
      ml: ["കണ്ണുകളിലെ സ്നേഹ സംവാദം", "3 മിനിറ്റ് നിറമുള്ള പന്ത് കാണിച്ച് കുഞ്ഞിന്റെ ചിരിയോട് പ്രതികരിക്കുക."],
      en: ["Eye-Contact & Nature Gaze", "Share 3 minutes of smiling face-to-face cooing or watching green tree leaves together."]
    };
    return {
      missions: [
        { id: "m1", icon: "🫧", title: tactile[lang][0], detail: tactile[lang][1], xp: 20 },
        { id: "m2", icon: "🔊", title: voiceM[lang][0], detail: voiceM[lang][1], xp: 15 },
        { id: "m3", icon: "🌻", title: gazeM[lang][0], detail: gazeM[lang][1], xp: 15 }
      ],
      parentTip: mantra.ttsIntro[lang],
      storyOrWisdom: mantra.meaning[lang]
    };
  }

  if (bracket === "toddler_1_3y" || bracket === "preschool_3_5y") {
    const clapPlay = bracket === "toddler_1_3y";
    const m1Title: Record<BalaLang, string> = {
      kn: clapPlay ? "ಚಪ್ಪಾಳೆ ಮಂತ್ರ ಪಠಣ" : "ಸರಸ್ವತಿ/ಗಣೇಶ ಸ್ವರ ಪಠಣ",
      hi: clapPlay ? "ताली बजाकर मंत्र गान" : "सरस्वती-गणेश मधुर उच्चारण",
      mr: clapPlay ? "टाळी वाजवून मंत्र गान" : "सरस्वती-गणेश गोड उच्चार",
      te: clapPlay ? "చప్పట్ల మంత్ర గానం" : "సరస్వతి-గణేశ శ్లోక పఠనం",
      ta: clapPlay ? "கைதட்டி மந்திரப் பாடல்" : "சரஸ்வதி-கணேச இசைப் பாடல்",
      ml: clapPlay ? "കൈകൊട്ടി മന്ത്ര ഗാനം" : "സരസ്വതി-ഗണേശ ശ്ലോക ആലാപനം",
      en: clapPlay ? "Clap-Along Audio Mantra" : "Chant & Echo Morning Shloka"
    };
    const m1Det: Record<BalaLang, string> = {
      kn: "ಆಡಿಯೋ ಬಟನ್ ಒತ್ತಿ ಪೋಷಕರೊಂದಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತಾ ಮಂತ್ರವನ್ನು ಜತೆಗೆ ಹೇಳಿ.",
      hi: "प्ले बटन दबाकर माता-पिता के साथ ताली बजाते हुए मंत्र दोहराएं।",
      mr: "प्ले बटन दाबून पालकांसोबत टाळ्या वाजवत मंत्र पुन्हा म्हणा.",
      te: "ప్లే నొక్కి అమ్మ/నాన్నతో కలిసి చప్పట్లు కొడుతూ మంత్రం చెప్పండి.",
      ta: "பிளே பொத்தானை அழுத்தி பெற்றோருடன் கைதட்டி மந்திரத்தைச் சொல்லுங்கள்.",
      ml: "പ്ലേ ബട്ടൺ അമർത്തി മാതാപിതാക്കളോടൊപ്പം കൈകൊട്ടി മന്ത്രം ചൊല്ലൂ.",
      en: "Tap Play Audio, clap gently in rhythm with your parent, and echo the verse twice!"
    };
    const m2Title: Record<BalaLang, string> = {
      kn: "ಸ್ಕ್ರೀನ್-ಮುಕ್ತ ಸ್ಪರ್ಶ/ರಂಗೋಲಿ ಆಟ",
      hi: "स्क्रीन-मुक्त खिलौना/रंगोली खेल",
      mr: "स्क्रीन-मुक्त खेळणी/रांगोळी खेळ",
      te: "ఫోన్ లేని బొమ్మలు/ముగ్గు ఆట",
      ta: "போன் இல்லா பொம்மை/கோல விளையாட்டு",
      ml: "ഫോൺ ഇല്ലാത്ത കളിപ്പാട്ട/കോലം കളി",
      en: `${focusMin}-Min Hands-On Play Mission`
    };
    const m2Det: Record<BalaLang, string> = {
      kn: `${toNativeDigits7L(focusMin, lang)} ನಿಮಿಷ ಮರದ ಬ್ಲಾಕ್ ಜೋಡಿಸಿ, ಚಿತ್ರ ಬರೆಯಿರಿ ಅಥವಾ ತಟ್ಟೆ ಅಕ್ಕಿಯಲ್ಲಿ ಅಕ್ಷರ ಬರೆಯಿರಿ.`,
      hi: `${toNativeDigits7L(focusMin, lang)} मिनट ब्लॉक जोड़ें, चित्र बनाएं या चावल की थाली पर अक्षर लिखें।`,
      mr: `${toNativeDigits7L(focusMin, lang)} मिनिटे ठोकळे रचा, चित्र काढा किंवा ताटात बोटाने अक्षरे गिरवा.`,
      te: `${toNativeDigits7L(focusMin, lang)} నిమిషాలు బొమ్మలు సర్దడం, రంగులు వేయడం లేదా బియ్యంలో అక్షరాలు రాయడం చేయండి.`,
      ta: `${toNativeDigits7L(focusMin, lang)} நிமிடம் கட்டைகள் அடுக்கவும், படம் வரையவும் அல்லது அரிசியில் எழுதவும்.`,
      ml: `${toNativeDigits7L(focusMin, lang)} മിനിറ്റ് ബ്ലോക്കുകൾ അടുക്കുകയോ ചിത്രം വരയ്ക്കുകയോ ചെയ്യുക.`,
      en: `Spend ${focusMin} joyful minutes with wooden blocks, rangoli dots, clay, or animal hopping—zero cartoons!`
    };
    const m3Title: Record<BalaLang, string> = {
      kn: "ಪುಟ್ಟ ಸೇವಾ ಮತ್ತು ಪ್ರಾಣಿ ನಡಿಗೆ",
      hi: "नन्हा सहयोग एवं पशु-चाल खेल",
      mr: "छोटी मदत आणि प्राणी-चाल खेळ",
      te: "చిన్నారి సాయం & జంతు నడక ఆట",
      ta: "சிறு உதவி & விலங்கு நடை ஆட்டம்",
      ml: "കുഞ്ഞിസഹായവും മൃഗനടത്ത കളിയും",
      en: "Kind Helper + Bedtime Tale"
    };
    const m3Det: Record<BalaLang, string> = {
      kn: "ಆಟಿಕೆ ಎತ್ತಿಟ್ಟು ಅಮ್ಮ/ಅಪ್ಪನಿಗೆ ಸಹಾಯ ಮಾಡಿ ಮತ್ತು ಮಲಗುವಾಗ ೧ ಪಂಚತಂತ್ರ/ಹನುಮಂತ ಕಥೆ ಕೇಳಿ.",
      hi: "खिलौने समेटकर मदद करें और सोते समय १ पंचतंत्र या बाल हनुमान कहानी सुनें।",
      mr: "खेळणी जागच्या जागी ठेवा आणि झोपताना १ छानशी गोष्ट ऐका.",
      te: "బొమ్మలు సర్ది సహాయం చేసి రాత్రి పడుకునేటప్పుడు ఒక చిన్న కథ వినండి.",
      ta: "பொம்மைகளை எடுத்து வைத்து உதவி செய்து தூங்கும்போது ஒரு கதை கேளுங்கள்.",
      ml: "കളിപ്പാട്ടങ്ങൾ അടുക്കി വെച്ച് ഉറങ്ങുമ്പോൾ ഒരു ചെറിയ കഥ കേൾക്കൂ.",
      en: "Tidy your toys back into the basket like a helper hero, and pick tonight's bedtime story."
    };
    return {
      missions: [
        { id: "m1", icon: "🎵", title: m1Title[lang], detail: m1Det[lang], xp: 20 },
        { id: "m2", icon: "🧩", title: m2Title[lang], detail: m2Det[lang], xp: 20 },
        { id: "m3", icon: "🌟", title: m3Title[lang], detail: m3Det[lang], xp: 20 }
      ],
      parentTip: AGE_BRACKET_SPECS[bracket].howParentsTreat[lang][vibeIdx % AGE_BRACKET_SPECS[bracket].howParentsTreat[lang].length],
      storyOrWisdom: mantra.meaning[lang]
    };
  }

  // Ages 6–10, 11–15, 16–20, 20+: Focus Quest + Audio Mantra + Real-World Action
  const elementHabit: Record<"Fire" | "Earth" | "Air" | "Water", Record<BalaLang, string>> = {
    Fire: {
      kn: "೩-೫ ಸೂರ್ಯ ನಮಸ್ಕಾರ ಅಥವಾ ೧೫ ನಿಮಿಷ ಹೊರಾಂಗಣ ಓಟ/ಆಟ",
      hi: "३-५ सूर्य नमस्कार या १५ मिनट मैदानी दौड़/खेल",
      mr: "३-५ सूर्य नमस्कार किंवा १५ मिनिटे मैदानी खेळ",
      te: "3-5 సూర్య నమస్కారాలు లేదా 15 నిమిషాల అవుట్‌డోర్ ఆట",
      ta: "3-5 சூரிய நமஸ்காரம் அல்லது 15 நிமிட வெளி விளையாட்டு",
      ml: "3-5 സൂര്യനമസ്കാരം അല്ലെങ്കിൽ 15 മിനിറ്റ് ഔട്ട്‌ഡോർ കളി",
      en: "3–5 brisk Surya Namaskars or 15 mins outdoor sprint/badminton"
    },
    Earth: {
      kn: "ನಿಮ್ಮ ಓದುವ ಮೇಜನ್ನು ಸ್ವಚ್ಛವಾಗಿ ಜೋಡಿಸಿ ೧ ಪ್ರಾಯೋಗಿಕ ಕೌಶಲ್ಯ ಅಭ್ಯಾಸ ಮಾಡಿ",
      hi: "अपनी स्टडी टेबल व्यवस्थित कर १ रचनात्मक या हस्त-कौशल अभ्यास करें",
      mr: "अभ्यासाचे टेबल आवरून १ व्यावहारिक कौशल्य सराव करा",
      te: "చదువుకునే బల్ల సర్దుకొని 1 ప్రాక్టికల్ నైపుణ్యాన్ని అభ్యసించండి",
      ta: "படிப்பு மேசையைச் சீராக்கி 1 கைத்தொழில்/கணக்குப் பயிற்சி செய்யுங்கள்",
      ml: "പഠനമേശ അടുക്കി വെച്ച് 1 പ്രായോഗിക കഴിവ് പരിശീലിക്കുക",
      en: "Organize your study desk neatly & complete 1 hands-on craft/coding/chess puzzle"
    },
    Air: {
      kn: "ಇಂದು ಕಲಿತ ೧ ಮುಖ್ಯ ವಿಷಯವನ್ನು ನಿಮ್ಮ ಸ್ವಂತ ಮಾತುಗಳಲ್ಲಿ ಪೋಷಕರಿಗೆ ಅಥವಾ ಡೈರಿಯಲ್ಲಿ ವಿವರಿಸಿ",
      hi: "आज सीखे गए १ मुख्य विषय को अपने शब्दों में लिखें या माता-पिता को समझाएं",
      mr: "आज शिकलेला १ विषय स्वतःच्या शब्दांत लिहा किंवा पालकांना समजावून सांगा",
      te: "ఈరోజు నేర్చుకున్న 1 ముఖ్యమైన అంశాన్ని మీ సొంత మాటల్లో వివరించండి",
      ta: "இன்று கற்ற 1 முக்கியப் பாடத்தை உங்கள் சொந்த வார்த்தைகளில் எழுதி/சொல்லிக் காட்டுங்கள்",
      ml: "ഇന്ന് പഠിച്ച 1 കാര്യം സ്വന്തം വാക്കുകളിൽ വിവരിക്കുക",
      en: "Explain 1 concept you learned today out loud in your own words (Feynman technique)"
    },
    Water: {
      kn: "೫ ನಿಮಿಷ ಶಾಂತ ಉಸಿರಾಟ (ಪ್ರಾಣಾಯಾಮ) ಮತ್ತು ಇಂದಿನ ಕೃತಜ್ಞತೆ/ಚಿತ್ರ ಬರೆಯಿರಿ",
      hi: "५ मिनट शांत नाड़ीशोधन प्राणायाम और आज के ३ अच्छे पल डायरी में लिखें",
      mr: "५ मिनिटे शांत प्राणायाम आणि आजचे ३ चांगले अनुभव लिहा",
      te: "5 నిమిషాల ప్రశాంత ప్రాణాయామం మరియు నేటి కృతజ్ఞతా నోట్ రాయండి",
      ta: "5 நிமிட அமைதி பிராணாயாமம் செய்து இன்றைய நன்றிப் பதிவை எழுதுங்கள்",
      ml: "5 മിനിറ്റ് പ്രാണായാമം ചെയ്ത് ഇന്നത്തെ നന്ദി കുറിപ്പ് എഴുതുക",
      en: "5 mins calm Pranayama breathing + write 1 creative sketch or gratitude line"
    }
  };

  const m1Title: Record<BalaLang, string> = {
    kn: "ಮಂತ್ರ ಶ್ರವಣ ಮತ್ತು ಸ್ಪಷ್ಟ ಉಚ್ಚಾರ",
    hi: "ऑडियो मंत्र श्रवण व शुद्ध उच्चारण",
    mr: "ऑडिओ मंत्र श्रवण आणि स्पष्ट उच्चार",
    te: "ఆడియో మంత్ర శ్రవణం & ఉచ్చారణ",
    ta: "ஒலி மந்திரம் கேட்டல் & உச்சரித்தல்",
    ml: "ഓഡിയോ മന്ത്ര ശ്രവണവും ഉച്ചാരണവും",
    en: "Listen & Chant Today's Power Verse"
  };
  const m1Det: Record<BalaLang, string> = {
    kn: `ಬಟನ್ ಒತ್ತಿ '${mantra.title.kn}' ಆಡಿಯೋ ಕೇಳಿ, ೩ ಬಾರಿ ಸ್ಪಷ್ಟವಾಗಿ ಪುನರುಚ್ಚರಿಸಿ.`,
    hi: `प्ले बटन दबाकर '${mantra.title.hi}' सुनें और ३ बार शुद्ध उच्चारण दोहराएं।`,
    mr: `बटण दाबून '${mantra.title.mr}' ऐका आणि ३ वेळा स्पष्टपणे म्हणा.`,
    te: `బటన్ నొక్కి '${mantra.title.te}' విని 3 సార్లు స్పష్టంగా ఉచ్చరించండి.`,
    ta: `பொத்தானை அழுத்தி '${mantra.title.ta}' கேட்டு 3 முறை தெளிவாகச் சொல்லுங்கள்.`,
    ml: `ബട്ടൺ അമർത്തി '${mantra.title.ml}' കേട്ട് 3 തവണ വ്യക്തമായി ചൊല്ലുക.`,
    en: `Tap Play Voice Audio and chant '${mantra.title.en}' aloud cleanly 3 times.`
  };

  const m2Title: Record<BalaLang, string> = {
    kn: `${toNativeDigits7L(focusMin, lang)} ನಿಮಿಷ ಡೀಪ್-ಫೋಕಸ್ ಬಾಸ್ ಟೈಮರ್`,
    hi: `${toNativeDigits7L(focusMin, lang)} मिनट डीप-फोकस बॉस टाइमर`,
    mr: `${toNativeDigits7L(focusMin, lang)} मिनिटे डीप-फोकस बॉस टायमर`,
    te: `${toNativeDigits7L(focusMin, lang)} నిమిషాల డీప్-ఫోకస్ బాస్ టైమర్`,
    ta: `${toNativeDigits7L(focusMin, lang)} நிமிட ஆழ்ந்த கவன பாஸ் டைமர்`,
    ml: `${toNativeDigits7L(focusMin, lang)} മിനിറ്റ് ഡീപ്-ഫോക്കസ് ടൈമർ`,
    en: `${focusMin}-Min Reels-Free Focus Boss Quest`
  };
  const m2Det: Record<BalaLang, string> = {
    kn: `ರೀಲ್ಸ್/ನೋಟಿಫಿಕೇಶನ್ ಆಫ್ ಮಾಡಿ ಪೋರ್ಟಲ್ ಟೈಮರ್ ಮೂಲಕ ${toNativeDigits7L(focusMin, lang)} ನಿಮಿಷ ಒಂದೇ ಪಾಠ/ಕೌಶಲ್ಯ ಮುಗಿಸಿ.`,
    hi: `शॉर्ट्स/नोटिफिकेशन बंद रखकर ${toNativeDigits7L(focusMin, lang)} मिनट के इस टाइमर में एक विषय पूरा करें।`,
    mr: `रील्स व मेसेज बंद ठेवून ${toNativeDigits7L(focusMin, lang)} मिनिटांच्या टायमरमध्ये एक विषय पूर्ण करा.`,
    te: `రీల్స్/నోటిఫికేషన్లు ఆపి ${toNativeDigits7L(focusMin, lang)} నిమిషాల టైమర్‌లో ఒక అధ్యాయాన్ని పూర్తి చేయండి.`,
    ta: `ரீல்ஸ் இன்றி ${toNativeDigits7L(focusMin, lang)} நிமிட டைமரில் ஒரு பாடத்தை முழுமையாக முடிக்கவும்.`,
    ml: `റീൽസ് മാറ്റിവെച്ച് ${toNativeDigits7L(focusMin, lang)} മിനിറ്റ് ടൈമറിൽ ഒരു പാഠം പൂർത്തിയാക്കൂ.`,
    en: `Activate the ${focusMin}-min quest timer below with Notifications OFF and complete 1 deep study or skill block.`
  };

  const m3Title: Record<BalaLang, string> = {
    kn: "ನಿಜಜೀವನದ ದೇಹ-ಬುದ್ಧಿ ಸವಾಲು",
    hi: "वास्तविक जीवन शक्ति व सद्गुण कार्य",
    mr: "वास्तविक जीवन शक्ती व सद्गुण कार्य",
    te: "నిజజీవిత శక్తి & సద్గుణ సవాల్",
    ta: "நிஜ வாழ்க்கை ஆற்றல் & நற்செயல் சவால்",
    ml: "യഥാർത്ഥ ജീവിത ശക്തിയും സദ്ഗുണ ദൗത്യവും",
    en: `${dominantElement} Element Real-World Quest`
  };

  return {
    missions: [
      { id: "m1", icon: "🕉️", title: m1Title[lang], detail: m1Det[lang], xp: 20 },
      { id: "m2", icon: "⏱️", title: m2Title[lang], detail: m2Det[lang], xp: 35 },
      { id: "m3", icon: "⚡", title: m3Title[lang], detail: elementHabit[dominantElement][lang], xp: 25 }
    ],
    parentTip: AGE_BRACKET_SPECS[bracket].howParentsTreat[lang][vibeIdx % AGE_BRACKET_SPECS[bracket].howParentsTreat[lang].length],
    storyOrWisdom: mantra.meaning[lang]
  };
}

export function buildBalaBhavishyaPayload(options: {
  kundli?: KundliOutput;
  input: KundliInput;
  lang?: string;
  placeLabel?: string;
  panditName?: string;
  panditPhone?: string;
  questStartYmd?: string;
  baseUrl?: string;
}): BalaBhavishyaPayload {
  const lang = normalizeBalaLang(options.lang);
  const sevenLang: SevenLang = normalizeSevenLang(lang);
  const ui = BALA_UI_LABELS[lang];
  const birthDate = options.input.birthDate || "2018-01-01";
  const birthTime = options.input.birthTime || "08:00";
  const latitude = typeof options.input.latitude === "number" ? options.input.latitude : 14.5479;
  const longitude = typeof options.input.longitude === "number" ? options.input.longitude : 74.3188;

  const kundli = options.kundli || calculateKundli(
    {
      name: options.input.name || "Child",
      birthDate,
      birthTime,
      latitude,
      longitude,
      gender: options.input.gender === "Female" ? "Female" : "Male"
    },
    { ayanamsaModel: "lahiri" }
  );

  const rawName = (options.input.name || "Child").trim();
  const childName = resolveDevoteeDisplayName(rawName, sevenLang) || rawName;
  const gender: "Male" | "Female" = options.input.gender === "Female" ? "Female" : "Male";
  const rawPlace = (options.placeLabel || (options.input as any).place || "Gokarna").trim();
  const placeLabel = resolvePlaceDisplayName(rawPlace, sevenLang) || rawPlace;
  const rawPandit = (options.panditName || "Shreeram Pandit").trim();
  const panditName =
    rawPandit.toLowerCase().includes("shreeram") || rawPandit.includes("ಶ್ರೀರಾಮ್") || rawPandit.includes("श्रीराम")
      ? getLocalizedPanditName(rawPandit, sevenLang)
      : resolveDevoteeDisplayName(rawPandit, sevenLang);
  const panditPhone = (options.panditPhone || "9972339362").trim();
  const questStartYmd = options.questStartYmd || new Date().toISOString().slice(0, 10);

  const ageMetrics = computeChildAgeMetrics(birthDate, lang, new Date(), birthTime, latitude, longitude);
  const ageSpec = AGE_BRACKET_SPECS[ageMetrics.bracket];

  const lagnaIndex = kundli.lagnaRashi?.index ?? 0;
  const moonRashiIndex = kundli.moonSign?.index ?? 0;
  const moonPlanet = kundli.planets.find((p) => p.name === PlanetName.Moon);
  const sunPlanet = kundli.planets.find((p) => p.name === PlanetName.Sun);
  const rahuPlanet = kundli.planets.find((p) => p.name === PlanetName.Rahu);
  const budhaPlanet = kundli.planets.find((p) => p.name === PlanetName.Mercury);
  const guruPlanet = kundli.planets.find((p) => p.name === PlanetName.Jupiter);
  const marsPlanet = kundli.planets.find((p) => p.name === PlanetName.Mars);
  const saturnPlanet = kundli.planets.find((p) => p.name === PlanetName.Saturn);

  const nakshatraIndex = moonPlanet?.nakshatra?.index ?? 0;
  const moonPada = kundli.moonPada ?? 1;

  const lagnaLordKey = RASHI_DISPOSITORS[(lagnaIndex % 12) as RashiIndex];
  const fifthRashiIdx = ((lagnaIndex + 4) % 12) as RashiIndex;
  const fourthRashiIdx = ((lagnaIndex + 3) % 12) as RashiIndex;
  const fifthLordKey = RASHI_DISPOSITORS[fifthRashiIdx];
  const fourthLordKey = RASHI_DISPOSITORS[fourthRashiIdx];

  const findHouseByLord = (lordKey: string): number => {
    const p = kundli.planets.find((x) => normalizePlanetName(String(x.name)) === lordKey);
    return p?.house ?? 1;
  };
  const fifthLordHouse = findHouseByLord(fifthLordKey);
  const fourthLordHouse = findHouseByLord(fourthLordKey);

  const lagnaName = RASHI_7L[lagnaIndex]?.[sevenLang] || kundli.lagnaRashi?.english || "Mesha";
  const moonSignName = RASHI_7L[moonRashiIndex]?.[sevenLang] || kundli.moonSign?.english || "Mesha";
  const moonNakshatraName = NAKSHATRA_7L[nakshatraIndex]?.[sevenLang] || moonPlanet?.nakshatra?.english || "Ashwini";

  const locGraha = (key: string): string => {
    const k = normalizePlanetName(key);
    return GRAHA_7L[k]?.[sevenLang] || key;
  };

  const dashaTimeline = generateDashaTimeline(kundli);
  const activeBhuktiInfo = findBhuktiAtAge(kundli, ageMetrics.ageYearsDecimal);
  const currentMahaKey = String(activeBhuktiInfo?.maha.planet || dashaTimeline[0]?.planet || "Moon");
  const currentBhuktiKey = String(activeBhuktiInfo?.bhukti || currentMahaKey);
  const currentMahadasha = locGraha(currentMahaKey);
  const currentBhukti = locGraha(currentBhuktiKey);

  const gatePlanets = kundli.planets.map((p: PlanetPosition) => ({
    planet: normalizePlanetName(String(p.name)),
    longitude: p.degree,
    rashi: (p.rashi?.index ?? 0) as RashiIndex,
    degreeInSign: p.degree % 30,
    rashiHouse: p.house,
    isRetrograde: Boolean(p.isRetrograde)
  }));
  const secretProfile = calculateSecretAccuracyProfile(
    sunPlanet?.degree ?? 0,
    moonPlanet?.degree ?? 15,
    rahuPlanet?.degree ?? 90,
    gatePlanets
  );
  const yogiPlanet = locGraha(secretProfile.yogiPlanet);
  const avayogiPlanet = locGraha(secretProfile.avayogiPlanet);

  const dominantElement = getElementFromRashiIndex(moonRashiIndex);
  const dominantElementLabel = ELEMENT_LABELS_7L[dominantElement][lang];

  const doshaReport: ComprehensiveDoshaReport = calculateComprehensiveDoshas(
    kundli,
    {
      name: rawName,
      birthDate,
      birthTime,
      latitude,
      longitude,
      gender
    },
    new Date()
  );
  const activeDoshaCount = doshaReport.summary?.totalActive ?? 0;

  const budhaHouse = budhaPlanet?.house ?? 1;
  const guruHouse = guruPlanet?.house ?? 5;
  const marsHouse = marsPlanet?.house ?? 3;
  const saturnHouse = saturnPlanet?.house ?? 6;
  const lagnaLordPlanet = kundli.planets.find((p) => normalizePlanetName(String(p.name)) === lagnaLordKey);

  const emotionalCalm = computeHousePlacementBonus(moonPlanet?.house ?? 1, moonPlanet?.isExalted, moonPlanet?.isDebilitated);
  const focusMemory = computeHousePlacementBonus(budhaHouse, budhaPlanet?.isExalted, budhaPlanet?.isDebilitated);
  const wisdomValues = computeHousePlacementBonus(guruHouse, guruPlanet?.isExalted, guruPlanet?.isDebilitated);
  const vitalityAction = computeHousePlacementBonus(lagnaLordPlanet?.house ?? marsHouse, lagnaLordPlanet?.isExalted, lagnaLordPlanet?.isDebilitated);

  const padaStr = toNativeDigits7L(moonPada, lang);
  const guruHouseStr = toNativeDigits7L(guruHouse, lang);
  const doshaCountStr = toNativeDigits7L(activeDoshaCount, lang);
  const lagnaLordLoc = locGraha(lagnaLordKey);

  const balarishtaMapInfant: Record<BalaLang, string> = {
    kn: `${moonSignName} ಚಂದ್ರ (${moonNakshatraName}, ಪಾದ ${padaStr}) ಮತ್ತು ಲಗ್ನಾಧಿಪತಿ ${lagnaLordLoc} ಬಲದಿಂದ ಬಾಲಾರಿಷ್ಟ ಭೀತಿ ಇರುವುದಿಲ್ಲ. ನಿಯಮಿತ ರಕ್ಷಾ ತಿಲಕ, ತಾಯಿಯ ಬೆಚ್ಚನೆಯ ಸ್ಪರ್ಶ ಮತ್ತು ದೈನಂದಿನ ೫ ನಿಮಿಷ ಮಂತ್ರ ಶ್ರವಣ ರೋಗನಿರೋಧಕ ಕವಚವಾಗುತ್ತದೆ.`,
    hi: `${moonSignName} चंद्र (${moonNakshatraName}, पाद ${padaStr}) व लग्नेश ${lagnaLordLoc} की स्थिति से शिशु-बाल सुरक्षा मजबूत है। स्नेह-स्पर्श, संतुलित आहार और ५ मिनट का मंत्र-श्रवण रक्षा कवच बनता है।`,
    mr: `${moonSignName} चंद्र (${moonNakshatraName}, पाद ${padaStr}) आणि लग्नेश ${lagnaLordLoc} यांच्या बलामुळे बालसुरक्षा मजबूत आहे. स्नेहस्पर्श व ५ मिनिटांचे मंत्रश्रवण आरोग्यरक्षण करते.`,
    te: `${moonSignName} చంద్రుడు (${moonNakshatraName}, పాదం ${padaStr}) మరియు లగ్నాధిపతి ${lagnaLordLoc} బలంతో శిశు రక్షణ బాగుంది. నిత్య ఆడియో మంత్ర శ్రవణం మరియు ప్రేమపూర్వక స్పర్శ ఆరోగ్య కవచంగా పనిచేస్తాయి.`,
    ta: `${moonSignName} சந்திரன் (${moonNakshatraName}, பாதம் ${padaStr}) மற்றும் லக்னாதிபதி ${lagnaLordLoc} பலத்தால் குழந்தை பாதுகாப்பு சிறப்பாக உள்ளது. அன்பான பராமரிப்பும் 5 நிமிட மந்திர ஒலிப்பும் நோய் எதிர்ப்பு கவசமாகும்.`,
    ml: `${moonSignName} ചന്ദ്രൻ (${moonNakshatraName}, പാദം ${padaStr}), ലഗ്നാധിപൻ ${lagnaLordLoc} എന്നിവയുടെ ബലത്താൽ ബാലസംരക്ഷണം ഭദ്രമാണ്. സ്നേഹസ്പർശവും 5 മിനിറ്റ് മന്ത്രശ്രവണവും ആരോഗ്യ കവചമാകുന്നു.`,
    en: `${childName}'s Moon in ${moonSignName} (${moonNakshatraName} Pada ${moonPada}) with Lagna lord ${lagnaLordLoc} provides steady childhood vitality. Daily warmth, regular sleep, and 5-minute mantra sound calm the nervous system naturally.`
  };

  const balarishtaMapOlder: Record<BalaLang, string> = {
    kn: `${lagnaLordLoc} (ಲಗ್ನಾಧಿಪತಿ) ಮತ್ತು ${guruHouseStr}ನೇ ಭಾವದ ಗುರು ಕರುಣೆಯಿಂದ ದೈಹಿಕ ಹಾಗೂ ಮಾನಸಿಕ ಸ್ಥಿರತೆ ಸದೃಢವಾಗಿದೆ. ಪ್ರಾಣಾಯಾಮ, ನಿಯಮಿತ ನಿದ್ರೆ ಮತ್ತು ಯೋಗಿ ಗ್ರಹ ${yogiPlanet} ಆರಾಧನೆ ದೀರ್ಘಾಯುಷ್ಯ ನೀಡುತ್ತದೆ.`,
    hi: `लग्नेश ${lagnaLordLoc} और ${guruHouseStr}वें भाव के गुरु से आरोग्य और मानसिक बल सुरक्षित है। समय पर निद्रा, प्राणायाम और योगी ग्रह ${yogiPlanet} की सात्विक साधना जीवन ऊर्जा बढ़ाती है।`,
    mr: `लग्नेश ${lagnaLordLoc} व ${guruHouseStr}व्या स्थानातील गुरूमुळे आरोग्य व मानसिक स्थैर्य उत्तम आहे. वेळेवर झोप, प्राणायाम आणि योगी ग्रह ${yogiPlanet} यांची उपासना तेज वाढवते.`,
    te: `లగ్నాధిపతి ${lagnaLordLoc} మరియు ${guruHouseStr}వ భావంలోని గురు అనుగ్రహంతో ఆరోగ్యం, మానసిక బలం బాగుంటాయి. నియమిత నిద్ర, ప్రాణాయామం మరియు యోగి గ్రహం ${yogiPlanet} స్మరణ శక్తిని ఇస్తాయి.`,
    ta: `லக்னாதிபதி ${lagnaLordLoc} மற்றும் ${guruHouseStr}ம் பாவ குரு அருளால் உடல் நலமும் மன உறுதியும் பலமாக உள்ளன. சரியான தூக்கம், பிராணாயாமம் மற்றும் யோகி கிரகம் ${yogiPlanet} ஆற்றலைத் தரும்.`,
    ml: `ലഗ്നാധിപൻ ${lagnaLordLoc}, ${guruHouseStr}-ാം ഭാവത്തിലെ ഗുരു എന്നിവയാൽ ആരോഗ്യവും മനഃശക്തിയും സുരക്ഷിതമാണ്. കൃത്യമായ ഉറക്കവും പ്രാണായാമവും യോഗി ഗ്രഹമായ ${yogiPlanet}-ന്റെ സാധനയും ഉന്മേഷം നൽകും.`,
    en: `Lagna Lord ${lagnaLordLoc} alongside Jupiter in House ${guruHouse} protects vitality and stress resilience. Consistent sleep before 10 PM and Yogi (${yogiPlanet}) discipline sustain peak stamina.`
  };

  const balarishtaShieldText: string =
    ageMetrics.bracketIndex <= 3 ? balarishtaMapInfant[lang] : balarishtaMapOlder[lang];

  const doshaZeroMap: Record<BalaLang, string> = {
    kn: "ಜಾತಕದಲ್ಲಿ ಯಾವುದೇ ತೀವ್ರ ದೋಷ ಬಾಧೆ ಕಾಣುತ್ತಿಲ್ಲ; ದೈನಂದಿನ ಸಂಸ್ಕಾರವೇ ಶ್ರೀರಕ್ಷೆ.",
    hi: "कुंडली में कोई गंभीर दोष बाधा नहीं है; नित्य संस्कार ही श्रेष्ठ रक्षा है।",
    mr: "कुंडलीत कोणताही तीव्र दोष नाही; दैनंदिन सुसंस्कार हेच उत्तम संरक्षण आहे.",
    te: "జాతకంలో తీవ్రమైన దోష బాధ లేదు; రోజువారీ సత్సంస్కారమే శ్రీరక్ష.",
    ta: "ஜாதகத்தில் கடுமையான தோஷம் இல்லை; தினசரி நற்பண்புகளே சிறந்த கவசம்.",
    ml: "ജാതകത്തിൽ കഠിനമായ ദോഷങ്ങളൊന്നുമില്ല; നിത്യമുള്ള നല്ല ശീലങ്ങൾ തന്നെ രക്ഷ.",
    en: "No major dosha obstruction detected; joyful daily routine acts as a complete shield."
  };

  const doshaSomeMap: Record<BalaLang, string> = {
    kn: `ಜಾತಕದಲ್ಲಿ ${doshaCountStr} ಸೂಕ್ಷ್ಮ ದೋಷ ಯೋಗಗಳಿದ್ದು, ೧೦೦ ದಿನಗಳ ಸರಳ ಮಂತ್ರ ಶ್ರವಣ ಮತ್ತು ಯೋಗಿ ಗ್ರಹ (${yogiPlanet}) ಸ್ಮರಣೆಯಿಂದ ಪೂರ್ಣ ಶಾಂತಿ ಲಭಿಸುತ್ತದೆ.`,
    hi: `कुंडली में ${doshaCountStr} सूक्ष्म योग हैं, जिनकी शांति १०० दिवसीय सरल मंत्र श्रवण एवं योगी ग्रह (${yogiPlanet}) के सकारात्मक अभ्यास से सहज हो जाती है।`,
    mr: `कुंडलीत ${doshaCountStr} सूक्ष्म ग्रहसंवेदनशीलता असून, १०० दिवसांच्या सोप्या मंत्रश्रवणाने आणि योगी ग्रह (${yogiPlanet}) स्मरणाने पूर्ण शांती मिळते.`,
    te: `జాతకంలో ${doshaCountStr} సూక్ష్మ దోషాలు గుర్తించబడ్డాయి; 100 రోజుల మంత్ర శ్రవణం మరియు యోగి గ్రహం (${yogiPlanet}) స్మరణతో పూర్తి శాంతి లభిస్తుంది.`,
    ta: `ஜாதகத்தில் ${doshaCountStr} நுண்ணிய கிரக நிலைகள் உள்ளன; 100 நாள் மந்திர ஒலிப்பு மற்றும் யோகி கிரக (${yogiPlanet}) வழிபாட்டால் முழு அமைதி கிட்டும்.`,
    ml: `ജാതകത്തിൽ ${doshaCountStr} സൂക്ഷ്മ ഗ്രഹാവസ്ഥകളുണ്ട്; 100 ദിവസത്തെ മന്ത്രശ്രവണത്തിലൂടെയും യോഗി ഗ്രഹ (${yogiPlanet}) സ്മരണയിലൂടെയും പൂർണ്ണ ശാന്തി ലഭിക്കും.`,
    en: `${activeDoshaCount} subtle planetary sensitivity note(s) identified—gently harmonized through the 100-Day Daily Mantra Habit & Yogi Planet (${yogiPlanet}) alignment.`
  };

  const doshaNote: string = activeDoshaCount === 0 ? doshaZeroMap[lang] : doshaSomeMap[lang];

  const seed: BalaQuestSeed = {
    n: rawName.slice(0, 32),
    d: birthDate,
    t: birthTime,
    g: gender === "Female" ? "F" : "M",
    l: lang,
    lt: latitude,
    lg: longitude,
    p: placeLabel.slice(0, 28),
    pr: panditName.slice(0, 28),
    pp: panditPhone.slice(0, 16),
    sd: questStartYmd
  };

  const portalUrl = buildBalaQuestPortalUrl(seed, options.baseUrl);
  const googleCalQrUrl = generateBalaQuestGoogleCalQrUrl(seed, portalUrl);

  // Filter mantras valid for child's age bracket (include lower/equal gently and age-matched core)
  const bracketIdx = ageMetrics.bracketIndex;
  const ageMantras = VEDIC_MANTRAS_BANK.filter(
    (m) => bracketIdx >= m.minBracketIndex && bracketIdx <= m.maxBracketIndex
  );
  const featuredMantras = ageMantras.length > 0 ? ageMantras : VEDIC_MANTRAS_BANK.slice(0, 3);

  // Build 100-Day Quest Array anchored deterministically on natal Nakshatra & Rashi + start date
  const questDays: BalaQuestDay[] = [];
  const totalXPPerDay = ageMetrics.bracketIndex === 0 ? 50 : ageMetrics.bracketIndex <= 2 ? 60 : 80;
  for (let dayNum = 1; dayNum <= 100; dayNum++) {
    const ymd = addDaysYmd(questStartYmd, dayNum - 1);
    const rhythm = calculateDeterministicRhythmDay(ymd, nakshatraIndex, moonRashiIndex);
    const dtParts = ymd.split("-").map((x) => parseInt(x, 10));
    const dtObj = new Date(Date.UTC(dtParts[0] || 2026, (dtParts[1] || 1) - 1, dtParts[2] || 1));
    const wdIdx = dtObj.getUTCDay();
    const weekdayLabel = WEEKDAY_7L[wdIdx]?.[sevenLang] || WEEKDAY_7L[wdIdx]?.en || "Day";

    const mantra = featuredMantras[(dayNum - 1) % featuredMantras.length]!;
    const arcIdx = Math.min(9, Math.floor((dayNum - 1) / 10));
    const arcTitle = TEN_DAY_ARC_TITLES[arcIdx][lang];

    const vibeBand: "high" | "moderate" | "caution" =
      rhythm.band === "high" ? "high" : rhythm.band === "rest" ? "caution" : "moderate";
    const vibeHighLabel: Record<BalaLang, string> = {
      kn: "ಉತ್ತಮ ತೇಜಸ್ಸು ದಿನ",
      hi: "उत्तम तेज दिन",
      mr: "उत्तम तेजस्वी दिवस",
      te: "ఉత్తమ తేజస్సు రోజు",
      ta: "சிறந்த பிரகாச நாள்",
      ml: "ശുഭോർജ്ജ ദിനം",
      en: "Golden Focus Energy"
    };
    const vibeCautionLabel: Record<BalaLang, string> = {
      kn: "ಶಾಂತ ತಾಳ್ಮೆ ದಿನ",
      hi: "शांत धैर्य दिन",
      mr: "शांत संयम दिवस",
      te: "శాంత ఓర్పు రోజు",
      ta: "அமைதி பொறுமை நாள்",
      ml: "ശാന്ത ക്ഷമാ ദിനം",
      en: "Calm Patience Day"
    };
    const vibeModerateLabel: Record<BalaLang, string> = {
      kn: "ಸಮತೋಲನ ದಿನ",
      hi: "संतुलन दिन",
      mr: "संतुलित दिवस",
      te: "సమతుల్య రోజు",
      ta: "சமநிலை நாள்",
      ml: "സന്തുലിത ദിനം",
      en: "Steady Rhythm Day"
    };
    const vibeLabel =
      vibeBand === "high"
        ? vibeHighLabel[lang]
        : vibeBand === "caution"
        ? vibeCautionLabel[lang]
        : vibeModerateLabel[lang];

    const { missions, parentTip, storyOrWisdom } = buildMissionsForDay(
      dayNum,
      ageMetrics.bracket,
      lang,
      dominantElement,
      mantra,
      childName
    );

    const badgeEntry = MILESTONE_BADGES[dayNum];
    const ttsSpeakText = `${mantra.ttsIntro[lang]} ... ${mantra.script[lang]}`;

    const wdVirtue = WEEKDAY_GRAHA_VIRTUES[wdIdx % 7]!;
    const natalRulerPlanet = kundli.planets.find(
      (p) => normalizePlanetName(String(p.name)) === wdVirtue.planetKey
    );
    const rulerNatalHouse = natalRulerPlanet?.house ?? 1;
    const choiceQuests: [BalaQuestMission, BalaQuestMission] = [
      {
        id: "cq_a",
        icon: "🤝",
        title: wdVirtue.choiceQuestA.title[lang],
        detail: wdVirtue.choiceQuestA.detail[lang],
        xp: 25
      },
      {
        id: "cq_b",
        icon: "💛",
        title: wdVirtue.choiceQuestB.title[lang],
        detail: wdVirtue.choiceQuestB.detail[lang],
        xp: 25
      }
    ];

    questDays.push({
      dayNumber: dayNum,
      ymd,
      weekdayLabel,
      vibeBand,
      vibeLabel,
      arcTitle,
      title: `${mantra.deity} · ${weekdayLabel}`,
      mantraId: mantra.id,
      mantraTitle: mantra.title[lang],
      mantraScript: mantra.script[lang],
      mantraPhonetic: mantra.phonetic,
      mantraMeaning: mantra.meaning[lang],
      ttsSpeakText,
      missions,
      choiceQuests,
      planetVirtueTag: wdVirtue.virtueTag[lang],
      rulerPlanetKey: wdVirtue.planetKey,
      rulerNatalHouse,
      roughSpeechExample: wdVirtue.roughExample[lang],
      smoothSpeechExample: wdVirtue.smoothExample[lang],
      coopFamilyMove: wdVirtue.coopFamilyMove[lang],
      parentTip,
      storyOrWisdom,
      focusDurationMinutes: ageSpec.focusTimerMins,
      badgeReward: badgeEntry ? badgeEntry[lang] : undefined,
      totalDayXp: totalXPPerDay
    });
  }

  // Next 5 Years Learning, Behavior & Growth Roadmap (age-matched!)
  const baseYear = new Date().getFullYear();
  const fiveYearMilestones: BalaYearMilestone[] = [];
  for (let offset = 0; offset < 5; offset++) {
    const calYear = baseYear + offset;
    const yrAgeMetrics = computeChildAgeMetrics(birthDate, lang, new Date(calYear, 6, 1));
    const yrSpec = AGE_BRACKET_SPECS[yrAgeMetrics.bracket];
    const bhuktiAtYr = findBhuktiAtAge(kundli, Math.max(0.1, yrAgeMetrics.ageYearsDecimal));
    const mahaName = locGraha(String(bhuktiAtYr?.maha.planet || currentMahaKey));
    const bhuktiName = locGraha(String(bhuktiAtYr?.bhukti || currentBhuktiKey));

    fiveYearMilestones.push({
      yearNumber: offset + 1,
      calendarYear: calYear,
      ageLabel: yrAgeMetrics.displayLabel,
      activeDashaLabel: `${mahaName} – ${bhuktiName}`,
      focusTheme: yrSpec.sanskritStageTitle[lang],
      milestoneSummary: yrSpec.innerWorldDesc[lang],
      parentAction: yrSpec.howParentsTreat[lang][offset % yrSpec.howParentsTreat[lang].length]
    });
  }

  // Build 7 Rich Structured Chapters in child's age bracket & target language
  const c1BirthSentenceMap: Record<BalaLang, string> = {
    kn: `${childName} (${ageMetrics.displayLabel}) ${lagnaName} ಲಗ್ನ ಮತ್ತು ${moonSignName} ರಾಶಿ (${moonNakshatraName} ನಕ್ಷತ್ರ, ಪಾದ ${padaStr}) ಯಲ್ಲಿ ಜನಿಸಿರುವುದರಿಂದ ವಿಶಿಷ್ಟ ಆಂತರಿಕ ಸ್ವಭಾವ ಹೊಂದಿದ್ದಾರೆ.`,
    hi: `${childName} (${ageMetrics.displayLabel}) का जन्म ${lagnaName} लग्न और ${moonSignName} चंद्र राशि (${moonNakshatraName} नक्षत्र, पाद ${padaStr}) में हुआ है, जो उनकी मानसिक संरचना को विशेष बनाता है।`,
    mr: `${childName} (${ageMetrics.displayLabel}) यांचा जन्म ${lagnaName} लग्न आणि ${moonSignName} चंद्र राशी (${moonNakshatraName} नक्षत्र, पाद ${padaStr}) मध्ये झाला असून त्यांची भावनिक व बौद्धिक रचना अत्यंत खास आहे.`,
    te: `${childName} (${ageMetrics.displayLabel}) ${lagnaName} లగ్నం మరియు ${moonSignName} చంద్ర రాశి (${moonNakshatraName} నక్షత్రం, పాదం ${padaStr}) లో జన్మించడం వల్ల ప్రత్యేకమైన మానసిక స్వభావాన్ని కలిగి ఉంటారు.`,
    ta: `${childName} (${ageMetrics.displayLabel}) ${lagnaName} லக்னம் மற்றும் ${moonSignName} சந்திர ராசி (${moonNakshatraName} நட்சத்திரம், பாதம் ${padaStr}) இல் பிறந்ததால் தனித்துவமான மன இயல்பைக் கொண்டுள்ளார்.`,
    ml: `${childName} (${ageMetrics.displayLabel}) ${lagnaName} ലഗ്നത്തിലും ${moonSignName} ചന്ദ്രരാശിയിലും (${moonNakshatraName} നക്ഷത്രം, പാദം ${padaStr}) ജനിച്ചതിനാൽ സവിശേഷമായ മാനസിക ഘടനയുണ്ട്.`,
    en: `${childName} (${ageMetrics.displayLabel}) is born under ${lagnaName} Ascendant and ${moonSignName} Moon (${moonNakshatraName} Nakshatra Pada ${moonPada}). This natal signature shapes how they absorb love, focus, and new challenges.`
  };

  const c1: BalaChapterItem = {
    id: "ch1-essence",
    numberLabel: lang === "en" ? "Chapter 1" : `${toNativeDigits7L(1, lang)}`,
    title: ui.birthSummaryTitle,
    subtitle: `${lagnaName} · ${moonSignName} (${moonNakshatraName})`,
    summaryHighlight: `${dominantElementLabel}`,
    paragraphs: [c1BirthSentenceMap[lang], ageSpec.innerWorldDesc[lang]],
    actionPoints: [
      `${ui.attentionSpanLabel}: ~${toNativeDigits7L(ageSpec.attentionSpanMins, lang)} min`,
      `${ui.yogiLabel}: ${yogiPlanet} · ${ui.avayogiLabel}: ${avayogiPlanet}`
    ]
  };

  const characterAstroParagraph: Record<BalaLang, string> = {
    kn: `ವಾಕ್-ಬುದ್ಧಿ ಕಾರಕ ಬುಧ (${toNativeDigits7L(budhaHouse, lang)}ನೇ ಭಾವ) ಮತ್ತು ಚಂದ್ರ (${moonSignName}) ಬಲದಿಂದ ಮಗುವು ಎದುರುತ್ತರ/ಕೋಪದ ಬದಲು 'ಮಧುರ ವಾಣಿ' (Smooth Speech) ರೂಢಿಸಿಕೊಂಡರೆ ಸಮಾಜದಲ್ಲಿ ಗೌರವ ಗಳಿಸುತ್ತದೆ. ಶನಿ (${toNativeDigits7L(saturnHouse, lang)}ನೇ ಭಾವ) ಮನೆಯ ಸಣ್ಣ ಕೆಲಸಗಳಲ್ಲಿ ಭಾಗಿಯಾಗುವ ಮೂಲಕ ಅಹಂಕಾರ ರಹಿತ 'ಸೇವಾ ಗುಣ' ಬೆಳೆಸುತ್ತದೆ.`,
    hi: `वाणी के कारक बुध (${toNativeDigits7L(budhaHouse, lang)}वें भाव) व चंद्र (${moonSignName}) के प्रभाव से बच्चे में तीखे जवाब या व्यंग्य के बजाय 'मधुर वाणी व सहानुभूति' का विकास आवश्यक है। शनि (${toNativeDigits7L(saturnHouse, lang)}वें भाव) सिखाते हैं कि घर के छोटे सहयोग से अहंकार समाप्त होकर विनम्र नेतृत्व जागता है।`,
    mr: `वाणीचा कारक बुध (${toNativeDigits7L(budhaHouse, lang)}वे स्थान) व चंद्र (${moonSignName}) यांमुळे उलट बोलण्याऐवजी 'मृदू आणि नम्र संभाषण' शिकणे अत्यंत फलदायी ठरते. शनि (${toNativeDigits7L(saturnHouse, lang)}वे स्थान) घरातील जबाबदाऱ्या वाटून घेण्यास प्रेरित करतो.`,
    te: `వాక్కుకు అధిపతి బుధుడు (${toNativeDigits7L(budhaHouse, lang)}వ భావం) మరియు చంద్రుడు (${moonSignName}) ప్రభావంతో కోపం/వెక్కిరింపు లేని 'మధుర సంభాషణ' అలవాటు చేయాలి. శని (${toNativeDigits7L(saturnHouse, lang)}వ భావం) ఇంట్లో సహాయం చేసే గుణాన్ని పెంచుతుంది.`,
    ta: `பேச்சுக்கு அதிபதி புதன் (${toNativeDigits7L(budhaHouse, lang)}ம் பாவம்) மற்றும் சந்திரன் (${moonSignName}) அமைப்பால் எதிர்த்துப் பேசாமல் 'இனிய, பண்பான பேச்சு' வளரும். சனி (${toNativeDigits7L(saturnHouse, lang)}ம் பாவம்) வீட்டுப் பொறுப்புகளில் உதவும் குணத்தைத் தரும்.`,
    ml: `സംസാരകാരകനായ ബുധൻ (${toNativeDigits7L(budhaHouse, lang)}-ാം ഭാവം), ചന്ദ്രൻ (${moonSignName}) എന്നിവയാൽ ദേഷ്യം ഒഴിവാക്കി സൗമ്യമായ സംസാരം ശീലിക്കേണ്ടതുണ്ട്. ശനി (${toNativeDigits7L(saturnHouse, lang)}-ാം ഭാവം) വീട്ടിലെ സഹായമനസ്കത വളർത്തുന്നു.`,
    en: `Astrological Character Tune-Up: With Mercury (speech) in House ${budhaHouse}, Mars (energy) in House ${marsHouse}, and Saturn (duty) in House ${saturnHouse}, practicing the '5-Second Calm Rewind' turns impulsive Gen-Z comebacks into smooth, respectful communication and quiet helping habits.`
  };

  const c2: BalaChapterItem = {
    id: "ch2-parenting",
    numberLabel: lang === "en" ? "Chapter 2" : `${toNativeDigits7L(2, lang)}`,
    title: ui.parentingRuleTitle,
    subtitle: ageSpec.ageRangeLabel[lang],
    summaryHighlight: ageSpec.roleMode[lang],
    paragraphs: [...ageSpec.howParentsTreat[lang], characterAstroParagraph[lang]],
    actionPoints: [
      ...ageSpec.avoidPitfalls[lang],
      WEEKDAY_GRAHA_VIRTUES[3]!.smoothExample[lang]
    ]
  };

  const c3: BalaChapterItem = {
    id: "ch3-screens",
    numberLabel: lang === "en" ? "Chapter 3" : `${toNativeDigits7L(3, lang)}`,
    title: ui.screenShieldLabel,
    subtitle: ageSpec.gameMechanicTitle[lang],
    summaryHighlight: ageSpec.screenAntidote[lang],
    paragraphs: [ageSpec.screenAntidote[lang]],
    actionPoints: ageSpec.recommendedActivities[lang]
  };

  const budhaStr = toNativeDigits7L(budhaHouse, lang);
  const fifthHStr = toNativeDigits7L(fifthLordHouse, lang);
  const fourthHStr = toNativeDigits7L(fourthLordHouse, lang);
  const fifthLordLoc = locGraha(fifthLordKey);
  const fourthLordLoc = locGraha(fourthLordKey);

  const c4Para1Map: Record<BalaLang, string> = {
    kn: `ಬುದ್ಧಿ ಮತ್ತು ಮಾತಿನ ಕಾರಕ ಬುಧ ಗ್ರಹವು ಜಾತಕದ ${budhaStr}ನೇ ಭಾವದಲ್ಲಿದ್ದು, ೫ನೇ ವಿದ್ಯಾ ಸ್ಥಾನದ ಅಧಿಪತಿ ${fifthLordLoc} (${fifthHStr}ನೇ ಭಾವ) ಜತೆಗೂಡಿ ಮಗುವಿನ ಕಲಿಕಾ ಶೈಲಿಯನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ.`,
    hi: `वाणी और स्मरण शक्ति के कारक बुध ग्रह कुंडली के ${budhaStr}वें भाव में हैं तथा पंचम विद्या भाव के स्वामी ${fifthLordLoc} (${fifthHStr}वें भाव) से बच्चे की सीखने की विशिष्ट शैली बनती है।`,
    mr: `बुद्धी व वाणीचा कारक बुध ${budhaStr}व्या स्थानी असून पंचम विद्या स्थानाचा स्वामी ${fifthLordLoc} (${fifthHStr}व्या स्थानी) मुलाची शिकण्याची नैसर्गिक शैली ठरवतो.`,
    te: `బుద్ధి మరియు వాక్కు కారకుడైన బుధుడు ${budhaStr}వ భావంలో, పంచమ విద్యా స్థానాధిపతి ${fifthLordLoc} (${fifthHStr}వ భావం) తో కలిసి పిల్లల అభ్యసన శైలిని నిర్దేశిస్తాయి.`,
    ta: `அறிவு மற்றும் பேச்சுக்கு அதிபதி புதன் ${budhaStr}ம் பாவத்திலும், 5ம் வித்யா ஸ்தானாதிபதி ${fifthLordLoc} (${fifthHStr}ம் பாவம்) அமைப்பும் கற்கும் திறனை வடிவமைக்கின்றன.`,
    ml: `ബുദ്ധി-വാക് കാരകനായ ബുധൻ ${budhaStr}-ാം ഭാവത്തിലും 5-ാം വിദ്യാസ്ഥാനാധിപനായ ${fifthLordLoc} (${fifthHStr}-ാം ഭാവം) ചേർന്ന് കുട്ടിയുടെ പഠനശൈലി രൂപപ്പെടുത്തുന്നു.`,
    en: `Mercury (memory & articulation) sits in House ${budhaHouse}, while 5th-House Creativity Lord ${fifthLordLoc} resides in House ${fifthLordHouse} and 4th-House Comfort Lord ${fourthLordLoc} sits in House ${fourthLordHouse}.`
  };
  const c4Para2Map: Record<BalaLang, string> = {
    kn: `ಗುರು ಗ್ರಹವು ${guruHouseStr}ನೇ ಭಾವದಲ್ಲಿ ಸದ್ವಿವೇಕ ಮತ್ತು ಗುರುಗಳ ಮಾರ್ಗದರ್ಶನದ ದಿಕ್ಕು ತೋರುತ್ತಿದೆ.`,
    hi: `गुरु ग्रह ${guruHouseStr}वें भाव में रहकर उत्तम संस्कार, नैतिक बोध और योग्य शिक्षकों का सहयोग दिलाते हैं।`,
    mr: `गुरू ग्रह ${guruHouseStr}व्या स्थानी राहून उत्तम संस्कार, विवेक आणि योग्य मार्गदर्शकांचे सहकार्य देतो.`,
    te: `గురు గ్రహం ${guruHouseStr}వ భావంలో ఉండి సద్వివేకం మరియు మంచి గురువుల మార్గదర్శనాన్ని అందిస్తుంది.`,
    ta: `குரு பகவான் ${guruHouseStr}ம் பாவத்தில் இருந்து நல்லொழுக்கம் மற்றும் தகுந்த வழிகாட்டிகளின் துணையைத் தருகிறார்.`,
    ml: `ഗുരു ${guruHouseStr}-ാം ഭാവത്തിൽ നിന്ന് സദ്‌വിവേകവും നല്ല ഗുരുക്കന്മാരുടെ അനുഗ്രഹവും നൽകുന്നു.`,
    en: `Jupiter in House ${guruHouse} anchors values, mentor respect, and steady ethical confidence as the years unfold.`
  };

  const c4: BalaChapterItem = {
    id: "ch4-vidya",
    numberLabel: lang === "en" ? "Chapter 4" : `${toNativeDigits7L(4, lang)}`,
    title: ui.brainProfileTitle,
    subtitle: `${GRAHA_7L.Mercury[sevenLang]} (H${budhaStr}) · ${GRAHA_7L.Jupiter[sevenLang]} (H${guruHouseStr})`,
    summaryHighlight: `${fifthLordLoc} → H${fifthHStr} · ${fourthLordLoc} → H${fourthHStr}`,
    paragraphs: [c4Para1Map[lang], c4Para2Map[lang]],
    actionPoints: [
      `${ui.emotionalCalmLabel}: ${toNativeDigits7L(emotionalCalm, lang)}%`,
      `${ui.focusMemoryLabel}: ${toNativeDigits7L(focusMemory, lang)}%`,
      `${ui.wisdomValuesLabel}: ${toNativeDigits7L(wisdomValues, lang)}%`,
      `${ui.vitalityActionLabel}: ${toNativeDigits7L(vitalityAction, lang)}%`
    ]
  };

  const c5: BalaChapterItem = {
    id: "ch5-shield",
    numberLabel: lang === "en" ? "Chapter 5" : `${toNativeDigits7L(5, lang)}`,
    title: ui.balarishtaTitle,
    subtitle: ageSpec.vedicSamskara[lang],
    summaryHighlight: ageSpec.vedicSamskara[lang],
    paragraphs: [balarishtaShieldText, doshaNote],
    actionPoints: featuredMantras.map((m) => `${m.title[lang]}: ${m.script[lang]}`)
  };

  const c6: BalaChapterItem = {
    id: "ch6-roadmap",
    numberLabel: lang === "en" ? "Chapter 6" : `${toNativeDigits7L(6, lang)}`,
    title: ui.dashaRoadmapTitle,
    subtitle: `${ui.dashaLabel}: ${currentMahadasha} – ${currentBhukti}`,
    summaryHighlight: `${fiveYearMilestones[0]?.calendarYear} – ${fiveYearMilestones[4]?.calendarYear}`,
    paragraphs: fiveYearMilestones.map(
      (yr) => `${toNativeDigits7L(yr.calendarYear, lang)} (${yr.ageLabel} · ${yr.activeDashaLabel}): ${yr.milestoneSummary} ${yr.parentAction}`
    ),
    actionPoints: fiveYearMilestones.map((yr) => `${toNativeDigits7L(yr.calendarYear, lang)}: ${yr.focusTheme}`)
  };

  const c7ParaMap: Record<BalaLang, string> = {
    kn: `ಈ ೧೦೦ ದಿನಗಳ ಆಟವನ್ನು ವಿಶೇಷವಾಗಿ ${ageSpec.ageRangeLabel.kn} ವಯಸ್ಸಿನವರಿಗೆ ರೂಪಿಸಲಾಗಿದೆ. ಮೊಬೈಲ್ ರೀಲ್ಸ್‌ಗೆ ಬದಲಾಗಿ ಪ್ರತಿದಿನ ಕೇವಲ ${toNativeDigits7L(ageSpec.focusTimerMins, lang)} ನಿಮಿಷ ಆಡಿಯೋ ಮಂತ್ರ ಕೇಳಿ, ೩ ಸರಳ ಸಾಹಸ & ಸದ್ಗುಣ ಕ್ವೆಸ್ಟ್ ಪೂರ್ಣಗೊಳಿಸುವುದರಿಂದ ಮಧುರ ವಾಣಿ, ಸಹಾಯ ಗುಣ ಮತ್ತು ಏಕಾಗ್ರತೆ ಬೆಳೆಯುತ್ತದೆ.`,
    hi: `यह १००-दिवसीय संवादात्मक खेल विशेष रूप से ${ageSpec.ageRangeLabel.hi} आयु वर्ग के लिए बनाया गया है। रील्स की जगह रोज़ केवल ${toNativeDigits7L(ageSpec.focusTimerMins, lang)} मिनट ऑडियो मंत्र सुनकर सद्गुण क्वेस्ट पूरे करने से मधुर वाणी, सेवा भाव और एकाग्रता बढ़ती है।`,
    mr: `हा १०० दिवसांचा संवाद खेळ खास ${ageSpec.ageRangeLabel.mr} वयोगटासाठी बनवला आहे. रील्सऐवजी रोज ${toNativeDigits7L(ageSpec.focusTimerMins, lang)} मिनिटे ऑडिओ मंत्र ऐकून सद्गुण कार्य पूर्ण केल्याने गोड बोलणे, मदत वृत्ती व एकाग्रता वाढते.`,
    te: `ఈ 100 రోజుల ఇంటరాక్టివ్ గేమ్ ప్రత్యేకంగా ${ageSpec.ageRangeLabel.te} వయసు వారికోసం రూపొందించబడింది. రోజుకు కేవలం ${toNativeDigits7L(ageSpec.focusTimerMins, lang)} నిమిషాలు ఆడియో మంత్రం విని మంచి పనులు పూర్తి చేయడం ద్వారా మధుర సంభాషణ మరియు ఏకాగ్రత పెరుగుతాయి.`,
    ta: `இந்த 100 நாள் விளையாட்டு ${ageSpec.ageRangeLabel.ta} வயதினருக்காக சிறப்பாக உருவாக்கப்பட்டது. தினமும் ${toNativeDigits7L(ageSpec.focusTimerMins, lang)} நிமிடம் மந்திரம் கேட்டு நற்பண்புப் பணிகளை முடிப்பதால் இனிய பேச்சும் கவனமும் வளரும்.`,
    ml: `ഈ 100 ദിവസത്തെ ഗെയിം പ്രത്യേകിച്ച് ${ageSpec.ageRangeLabel.ml} പ്രായക്കാർക്കായി രൂപകൽപ്പന ചെയ്തതാണ്. ദിവസവും ${toNativeDigits7L(ageSpec.focusTimerMins, lang)} മിനിറ്റ് മന്ത്രം കേട്ട് സദ്ഗുണ ദൗത്യങ്ങൾ പൂർത്തിയാക്കുന്നത് സൗമ്യമായ സംസാരവും ഏകാഗ്രതയും വളർത്തും.`,
    en: `Designed specifically as an uplifting game for ${ageSpec.ageRangeLabel.en}: just ${ageSpec.focusTimerMins} minutes a day listening to the Voice Mantra, choosing a kindness/smooth-speech quest, earning XP, and guarding the daily streak builds gentle manners and focus without lecture fatigue.`
  };

  const c7: BalaChapterItem = {
    id: "ch7-100days",
    numberLabel: lang === "en" ? "Chapter 7" : `${toNativeDigits7L(7, lang)}`,
    title: ui.quest100Title,
    subtitle: ui.quest100Sub,
    summaryHighlight: ui.openPortalBtn,
    paragraphs: [c7ParaMap[lang]],
    actionPoints: TEN_DAY_ARC_TITLES.map((arc, idx) => `${toNativeDigits7L(idx * 10 + 1, lang)}–${toNativeDigits7L((idx + 1) * 10, lang)}: ${arc[lang]}`)
  };

  const partialPayload: BalaBhavishyaPayload = {
    childName,
    gender,
    birthDate,
    birthTime,
    placeLabel,
    latitude,
    longitude,
    lang,
    panditName,
    panditPhone,
    ageMetrics,
    ageSpec,
    ui,
    charUi: BALA_CHARACTER_LABELS[lang],
    seed,
    portalUrl,
    googleCalQrUrl,
    googleCalRichUrl: "",
    astroProfile: {
      lagnaIndex,
      lagnaName,
      lagnaLordName: locGraha(lagnaLordKey),
      moonRashiIndex,
      moonSignName,
      nakshatraIndex,
      moonNakshatraName,
      moonPada,
      currentMahadasha,
      currentBhukti,
      yogiPlanet,
      avayogiPlanet,
      budhaHouse,
      guruHouse,
      marsHouse,
      saturnHouse,
      fifthLordName: locGraha(fifthLordKey),
      fifthLordHouse,
      fourthLordName: locGraha(fourthLordKey),
      fourthLordHouse,
      dominantElement,
      dominantElementLabel,
      balarishtaShieldText,
      doshaNote,
      pillarScores: {
        emotionalCalm,
        focusMemory,
        wisdomValues,
        vitalityAction
      }
    },
    chapters: [c1, c2, c3, c4, c5, c6, c7],
    fiveYearMilestones,
    featuredMantras,
    questDays
  };

  partialPayload.googleCalRichUrl = generateBalaQuestGoogleCalRichUrl(partialPayload);
  return partialPayload;
}
