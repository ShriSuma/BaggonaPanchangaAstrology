import type { GoogleGenAI } from "@google/genai";
import { pick7, toNativeDigits7L, type SevenLang } from "../../services/sampoornaMaster25Locale7L";
import {
  sanitizeIndicString,
  validateAndRepairHeroName,
  normalizeIndicHeroInflections,
  BROKEN_INDIC_FRAGMENT_RX,
} from "../localizationGuard";
import { auditSentenceAstrologyAccuracy, buildStrictHouseAndRetrogradeTables } from "../../astrology/predictionRules";
import {
  countFearMongeringTerms,
  enforceCanonicalGrahaMantras,
  sanitizeFearMongeringText,
} from "../../astrology/sacredTables7L";
import { type AstrologyDataJSON, type SupportedComicLanguage } from "../schemas";
import type { UserPiiProfile } from "../security/piiScrubber";
import { regenerateSingleScreenplayScene, type FeatureScreenplayJSON, type ScreenplayScene } from "./screenplayWriter";
import { resolveCinemaDirectingTone, type AstrologyFactLedger, type CinemaStoryBible } from "./storyBibleEngine";

export const HERO_LECTURING_GURUJI_RX =
  /(?:ನಿನ್ನ\s+(?:ಜಾತಕ|ಭವಿಷ್ಯ|ಯಶಸ್ಸು|ದಶೆ|ದಶಾ|ವೃತ್ತಿ|ಸಂಪತ್ತು|ಪಿತೃ|ಅದೃಷ್ಟ|ಯೋಗ|ಗ್ರಹ|ರಾಶಿ|ಲಗ್ನ|ಕುಂಡಲಿ|ನಕ್ಷತ್ರ|ಶನಿ|ಗುರು|ರಾಹು|ಕೇತು|ಮನೆ|೯ನೇ|೧೦ನೇ|೧೧ನೇ|\d+ನೇ)|आपके\s+(?:९वें|१०वें|११वें|कुंडली|करियर|भविष्य|दशा|ग्रह|योग)|your\s+(?:[1-9]|1[0-2])(?:st|nd|rd|th)\s+house|your\s+(?:202\d|dasha|chart|horoscope|future\s+success|pitru|career\s+rise|karma|planet|nakshatra|saturn|shani|rahu|ketu|remedy))/i;

const FIRST_PERSON_NARRATION_RX =
  /(?:^|[^\p{L}])(?:ನಾನು|ನನ್ನ|ನನಗೆ|ನನ್ನಿಂದ|ನಮ್ಮ|I|I'm|I've|my|me|mine|मैं|मेरा|मेरी|मुझे|मैंने|हमारा)(?=$|[^\p{L}])/iu;

export interface ScreenplayAuditReport {
  factCoveragePercent: number;
  missingFactIds: string[];
  missingFacts: number;
  contradictions: number;
  contradictionDetails: string[];
  wrongHouseReferenceCount: number;
  retrogradeMismatchCount: number;
  fearMongeringTermCount: number;
  wrongHeroNameLeakCount: number;
  speakerRoleDirectionViolations: number;
  narrationCopiedIntoDialogueCount: number;
  narrationFirstPersonLeaks: number;
  crossPageDuplicateDialogues: number;
  brokenIndicFragmentCount: number;
  pageABDuplicateDialogueCount: number;
  formulaicQAOpeningsDetected: number;
  cliffhangerMismatchCount: number;
  motifProgressionVerified: boolean;
  emotionPolarityIssues: number;
  speakerPresenceIssues: number;
  foreignScriptLeaks: number;
  unlocalizedEnglishLeaks: number;
  scenesAutoRepaired: number[];
  passed: boolean;
}

const PANIC_EMOTIONS = new Set(["overwhelmed_storm", "shocked_revelation", "quiet_tears_vulnerability"]);
const POSITIVE_LINE_HINTS_RX =
  /(thank|courage|smile|bright|joy|ready|understand|proud|peace|shine|strong|ధైర్య|ఆనంద|సంతోష|ಸಂತೋಷ|ಧೈರ್ಯ|ಖುಷಿ|ನಗು|ಭರವಸೆ|खुशी|साहस|मुस्कान|उम्मीद|धैर्य|धैर्यं|आनंद|धैर्य|மகிழ்|தைரிய|சந்தோஷ|സന്തോഷം|ധൈര്യം)/i;

const FORMULAIC_QA_RX =
  /(?:^(?:guruji|ಗುರೂಜಿ|गुरुजी|குருஜி|గురూజీ|ഗുരുജി)[,:\s]+.{0,60}(?:tell me|explain|what about|doubt|question|ಬಗ್ಗೆ\s*ಹೇಳಿ|ತಿಳಿಸಿ|ಸಂದೇಹಕ್ಕೆ\s*ಉತ್ತರವೇನು|बताइए|बताओ|सांगा|पற்றிச்\s*சொல்லுங்கள்|గురించి\s*చెప్పండి|കുറിച്ച്\s*പറയൂ)|ಮನಸ್ಸಿನಲ್ಲಿರುವ\s*ಸಂದೇಹಕ್ಕೆ\s*ಉತ್ತರವೇನು)/i;

function normalizeDigitsToAscii(raw: string): string {
  const digitBlocks: Array<[number, number]> = [
    [0x0ce6, 0x0cef], // Kannada
    [0x0966, 0x096f], // Devanagari
    [0x0be6, 0x0bef], // Tamil
    [0x0c66, 0x0c6f], // Telugu
    [0x0d66, 0x0d6f], // Malayalam
  ];
  let out = "";
  for (const ch of String(raw || "")) {
    const code = ch.charCodeAt(0);
    let mapped: string | null = null;
    for (const [lo, hi] of digitBlocks) {
      if (code >= lo && code <= hi) {
        mapped = String(code - lo);
        break;
      }
    }
    out += mapped ?? ch;
  }
  return out;
}

function collectSceneText(sc: ScreenplayScene): string {
  return [
    sc.sceneTitle,
    sc.actBannerLabel,
    sc.motifAppearance || "",
    sc.pageA.openingNarration,
    sc.pageA.heroOpeningLine,
    sc.pageA.gurujiRevelationLine,
    sc.pageA.twistReactionLine,
    sc.pageA.bridgeCaption,
    sc.pageB.deepeningLine,
    sc.pageB.parableTitle,
    sc.pageB.parableNarration,
    sc.pageB.gurujiParableDialogue,
    sc.pageB.actionStepNarration,
    sc.pageB.gurujiActionDialogue,
    sc.pageB.closingTakeawayLine,
    sc.pageB.sceneCliffhanger,
  ].join(" ");
}

function collectFullScreenplayText(screenplay: FeatureScreenplayJSON): string {
  return [
    screenplay.logline,
    screenplay.centralDramaticQuestion,
    screenplay.scenes.map((s) => collectSceneText(s)).join("\n"),
  ].join("\n");
}

function tokenMatchesCorpus(token: string, normalizedCorpusLower: string): boolean {
  const clean = normalizeDigitsToAscii(token).toLowerCase().trim();
  if (!clean) return true;
  if (normalizedCorpusLower.includes(clean)) return true;

  // Handle Indic inflectional endings (keep stem >= 3 chars for Indic words)
  const nonAscii = /[^\x00-\x7F]/.test(clean);
  if (nonAscii && clean.length >= 4) {
    const stem = clean.slice(0, Math.max(3, clean.length - 1));
    if (normalizedCorpusLower.includes(stem)) return true;
  }
  return false;
}

function textNgramOverlap(a: string, b: string): number {
  const norm = (s: string) =>
    normalizeDigitsToAscii(s)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  const s1 = norm(a);
  const s2 = norm(b);
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1;

  const shingles = (s: string) => {
    const set = new Set<string>();
    const compact = s.replace(/\s+/g, "");
    for (let i = 0; i <= compact.length - 4; i += 1) {
      set.add(compact.slice(i, i + 4));
    }
    return set;
  };

  const g1 = shingles(s1);
  const g2 = shingles(s2);
  if (g1.size === 0 || g2.size === 0) return 0;
  let inter = 0;
  for (const k of g1) {
    if (g2.has(k)) inter += 1;
  }
  const union = g1.size + g2.size - inter;
  return union > 0 ? inter / union : 0;
}

function hasForeignScript(text: string, lang: SupportedComicLanguage): boolean {
  if (lang === "en") {
    return /[\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/.test(text);
  }
  const ranges: Record<Exclude<SupportedComicLanguage, "en">, Array<[number, number]>> = {
    hi: [[0x0b80, 0x0bff], [0x0c00, 0x0c7f], [0x0c80, 0x0cff], [0x0d00, 0x0d7f]],
    mr: [[0x0b80, 0x0bff], [0x0c00, 0x0c7f], [0x0c80, 0x0cff], [0x0d00, 0x0d7f]],
    ta: [[0x0900, 0x097f], [0x0c00, 0x0c7f], [0x0c80, 0x0cff], [0x0d00, 0x0d7f]],
    te: [[0x0900, 0x097f], [0x0b80, 0x0bff], [0x0c80, 0x0cff], [0x0d00, 0x0d7f]],
    kn: [[0x0900, 0x097f], [0x0b80, 0x0bff], [0x0c00, 0x0c7f], [0x0d00, 0x0d7f]],
    ml: [[0x0900, 0x097f], [0x0b80, 0x0bff], [0x0c00, 0x0c7f], [0x0c80, 0x0cff]],
  };
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code === 0x0950) continue; // sacred Om allowed in mantra contexts
    for (const [lo, hi] of ranges[lang]) {
      if (code >= lo && code <= hi) return true;
    }
  }
  return false;
}

function hasUnlocalizedEnglishWords(text: string, lang: SupportedComicLanguage): boolean {
  if (lang === "en") return false;
  const cleaned = text.replace(/\{\{\s*HERO_NAME\s*\}\}/gi, "");
  return /\b[A-Za-z]{2,}\b/.test(cleaned);
}

const STOP_TITLE_WORDS = new Set([
  "ಮತ್ತು", "ಹಾಗೂ", "ನಿಮ್ಮ", "ಮುಂದಿನ", "ಅಧ್ಯಾಯ", "ದೃಶ್ಯ", "ಬಲ", "ಮಾರ್ಗ",
  "and", "the", "your", "next", "with", "into", "from", "for", "scene", "chapter",
]);

function checkCliffhangerLinksNextScene(cliffhanger: string, nextScene: ScreenplayScene): boolean {
  const cNorm = normalizeDigitsToAscii(cliffhanger).toLowerCase();
  const titleWords = normalizeDigitsToAscii(nextScene.sceneTitle)
    .toLowerCase()
    .split(/[\s,•&:()/-]+/)
    .filter((w) => w.length >= 4 && !STOP_TITLE_WORDS.has(w));
  const checkWords =
    titleWords.length > 0
      ? titleWords
      : normalizeDigitsToAscii(nextScene.sceneTitle)
          .toLowerCase()
          .split(/[\s,•&:()/-]+/)
          .filter((w) => w.length >= 3);
  return checkWords.some((w) => cNorm.includes(w.slice(0, Math.max(3, w.length - 1))));
}

function sentenceWordSimilarity(a: string, b: string): number {
  const norm = (s: string) =>
    normalizeDigitsToAscii(s)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2);
  const wa = new Set(norm(a));
  const wb = new Set(norm(b));
  if (wa.size === 0 || wb.size === 0) return 0;
  let inter = 0;
  for (const w of wa) if (wb.has(w)) inter += 1;
  return inter / (wa.size + wb.size - inter);
}

function convertNarrationToThirdPerson(
  text: string,
  heroFirstName: string,
  lang: SupportedComicLanguage
): string {
  let out = String(text || "").trim();
  if (!out) return out;
  if (lang === "kn") {
    const dative = heroFirstName.endsWith("\u0CCD") ? `${heroFirstName}\u200Cಗೆ` : `${heroFirstName}ಗೆ`;
    const genitive = heroFirstName.endsWith("\u0CCD") ? `${heroFirstName}\u200Cನ` : `${heroFirstName}ರ`;
    out = out
      .replace(/(^|\s)ನಾನು(?=\s|$|[.,!?;:—])/g, `$1${heroFirstName}`)
      .replace(/(^|\s)ನನ್ನ(?=\s|$|[.,!?;:—])/g, `$1${genitive}`)
      .replace(/(^|\s)ನನಗೆ(?=\s|$|[.,!?;:—])/g, `$1${dative}`)
      .replace(/(^|\s)ನನ್ನಿಂದ(?=\s|$|[.,!?;:—])/g, `$1${heroFirstName}ರಿಂದ`);
  } else if (lang === "en") {
    out = out
      .replace(/\b(I'm|I've|I)\b/g, heroFirstName)
      .replace(/\bmy\b/gi, `${heroFirstName}'s`)
      .replace(/\bme\b/gi, heroFirstName);
  } else if (lang === "hi" || lang === "mr") {
    out = out
      .replace(/(^|\s)(?:मैं|मैंने)(?=\s|$|[.,!?;:—])/g, `$1${heroFirstName}`)
      .replace(/(^|\s)(?:मेरा|मेरी|मुझे)(?=\s|$|[.,!?;:—])/g, `$1${heroFirstName} का`);
  }
  return out.replace(/\s{2,}/g, " ").trim();
}

function checkMissingFactIds(
  screenplay: FeatureScreenplayJSON,
  ledger: AstrologyFactLedger
): string[] {
  const corpus = normalizeDigitsToAscii(collectFullScreenplayText(screenplay)).toLowerCase();
  const missing: string[] = [];
  for (const fact of ledger.facts) {
    const anyHit = fact.verificationTokens.some((tok) => tokenMatchesCorpus(tok, corpus));
    if (!anyHit) {
      missing.push(fact.factId);
    }
  }
  return missing;
}

function detectContradictions(
  screenplay: FeatureScreenplayJSON,
  ledger: AstrologyFactLedger
): string[] {
  const contradictions: string[] = [];
  const allText = collectFullScreenplayText(screenplay);
  // 1. Verify no planet placement contradicts another planet's sign in the same explicit house statement
  for (const placement of ledger.birthSky.planetPlacements) {
    const pName = placement.localizedPlanet.toLowerCase();
    const sName = placement.localizedSign.toLowerCase();
    const expectedHouse = placement.house;
    const rx = new RegExp(`${pName}[^.!?\\n]{0,36}\\bH(1[0-2]|[1-9])\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = rx.exec(allText)) !== null) {
      const statedHouse = Number(m[1]);
      if (statedHouse !== expectedHouse) {
        contradictions.push(
          `Planet ${pName} stated in H${statedHouse}, expected H${expectedHouse} (${sName})`
        );
      }
    }
  }
  // 2. Verify no wrong forecast percentage on a valid year
  const normalizedText = normalizeDigitsToAscii(allText);
  for (const yr of ledger.futureHorizon.fiveYearForecast) {
    const rx = new RegExp(`\\b${yr.year}\\b[^\\d%\\n]{0,12}(\\d{2,3})\\s*%`, "g");
    let m: RegExpExecArray | null;
    while ((m = rx.exec(normalizedText)) !== null) {
      const pct = Number(m[1]);
      if (pct !== yr.score) {
        contradictions.push(`Year ${yr.year} score mismatch: found ${pct}%, expected ${yr.score}%`);
      }
    }
  }
  return contradictions;
}

function heroCueName(lang: SupportedComicLanguage): string {
  return pick7(
    {
      kn: "ಇಂದಿನ ಪಯಣ",
      hi: "आज का सफर",
      mr: "आजचा प्रवास",
      ta: "இன்றைய பயணம்",
      te: "నేటి పయనం",
      ml: "ഇന്നത്തെ യാത്ര",
      en: "Dawn's Threshold",
    },
    lang
  );
}

/**
 * Deterministically weaves any omitted immutable Ledger facts or motif progression into
 * target scenes in pure native language so 100% astrological fact fidelity holds even under fallback/noisy LLMs.
 */
function ensureSceneIntegrity7L(params: {
  screenplay: FeatureScreenplayJSON;
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  lang: SupportedComicLanguage;
  heroFirstName: string;
  rawHeroName?: string;
}): void {
  const { screenplay, ledger, bible, lang, heroFirstName, rawHeroName } = params;
  const beatSheet = bible.sceneBeatSheet;
  const scenes = screenplay.scenes;
  const tables = buildStrictHouseAndRetrogradeTables({ astrology: {
    user: { name: heroFirstName, rawName: rawHeroName || heroFirstName, age: ledger.identity.age, gender: "male", language: lang, birthDate: "1990-01-01", birthTime: "06:00", birthPlace: "India" },
    kundali: { houses: Array.from({ length: 12 }, (_, i) => ({ houseNumber: i + 1, rashiIndex: (ledger.birthSky.lagnaIndex + i) % 12, rashiName: "", lordName: "", occupantPlanets: [] })), planets: ledger.birthSky.planetPlacements.map((p) => ({ name: p.planet, localizedName: p.localizedPlanet, degreeInSign: p.degree, absoluteDegree: p.degree, rashiIndex: (ledger.birthSky.lagnaIndex + p.house - 1) % 12, rashiName: p.localizedSign, nakshatraIndex: 0, nakshatraName: ledger.birthSky.nakshatra, nakshatraPada: ledger.birthSky.pada, house: p.house, isRetrograde: p.retrograde, isExalted: false, isDebilitated: false })), lagna: ledger.birthSky.lagna, lagnaIndex: ledger.birthSky.lagnaIndex, chandraRashi: ledger.birthSky.chandraRashi, chandraRashiIndex: ledger.birthSky.chandraRashiIndex, nakshatra: ledger.birthSky.nakshatra, nakshatraIndex: 0, pada: ledger.birthSky.pada },
    panchanga: ledger.birthSky.panchanga,
    timing: { dashaTimeline: { past: ledger.timeArc.pastMahadashas.map((p) => ({ ...p, startDate: "", endDate: "" })), currentMahadasha: ledger.timeArc.currentMahadasha, currentBhukti: ledger.timeArc.currentBhukti, currentAntardasha: ledger.timeArc.currentAntardasha }, gochara: ledger.timeArc.activeGochara.map((g) => ({ planet: g.planet, localizedPlanet: g.localizedPlanet, currentRashiIndex: (ledger.birthSky.chandraRashiIndex + g.houseFromMoon - 1) % 12, currentRashiName: g.transitSign, houseFromMoon: g.houseFromMoon, status: "neutral", statusLabel: g.effect, effectSummary: g.summary })) },
    analysis: { yogas: [], doshas: [], fiveYearForecast: ledger.futureHorizon.fiveYearForecast.map((f) => ({ ...f, samvatsara: "" })), muhurtha: ledger.futureHorizon.shubhaMuhurtha, pilgrimage: ledger.futureHorizon.pilgrimage, yogiPlanet: ledger.powersAndTests.yogiPlanet, avayogiPlanet: ledger.powersAndTests.avayogiPlanet, luckyColor: ledger.powersAndTests.luckyColor, luckyColorHex: "#FACC15", luckyDirection: ledger.powersAndTests.luckyDirection, luckyDay: ledger.powersAndTests.luckyDay, nakshatraTree: ledger.powersAndTests.nakshatraTree, dailyMantra: ledger.powersAndTests.dailyMantra },
  } });

  // 1. Motif appearance guarantee across Act I (first scene), Act II (midpoint scene), Act III (last scene)
  const motif = bible.recurringVisualMotif.symbolName;
  const motifPrefix = motif.split(/\s+/)[0] || motif;
  const midIdx = Math.max(1, Math.min(scenes.length - 2, Math.floor(scenes.length / 2) - 1));
  const lastIdx = scenes.length - 1;
  const s1Text = collectSceneText(scenes[0]!);
  if (!s1Text.toLowerCase().includes(motifPrefix.toLowerCase())) {
    scenes[0]!.motifAppearance = `${motif}: ${bible.recurringVisualMotif.act1State}`;
    scenes[0]!.pageA.openingNarration = sanitizeIndicForLang(
      `${motif} — ${scenes[0]!.pageA.openingNarration}`,
      lang
    );
  }
  const sMidText = collectSceneText(scenes[midIdx]!);
  if (!sMidText.toLowerCase().includes(motifPrefix.toLowerCase())) {
    scenes[midIdx]!.motifAppearance = `${motif}: ${bible.recurringVisualMotif.act2MidpointState}`;
    scenes[midIdx]!.pageA.bridgeCaption = sanitizeIndicForLang(
      `${motif}: ${scenes[midIdx]!.pageA.bridgeCaption}`,
      lang
    );
  }
  const sEndText = collectSceneText(scenes[lastIdx]!);
  if (!sEndText.toLowerCase().includes(motifPrefix.toLowerCase())) {
    scenes[lastIdx]!.motifAppearance = `${motif}: ${bible.recurringVisualMotif.act3ClimaxState}`;
    scenes[lastIdx]!.pageB.closingTakeawayLine = sanitizeIndicForLang(
      `${scenes[lastIdx]!.pageB.closingTakeawayLine} (${motif})`,
      lang
    );
  }

  // 2. Eliminate cross-page duplicate dialogues, Page A/B duplicates & formulaic Q&A openings deterministically
  const seenOpeningStems = new Set<string>();
  const globalDialoguePool: string[] = [];
  const globalNarrationPool: string[] = [];
  const fiveYearIdx = scenes.findIndex((s) => /(?:5|೫|५)\s*(?:ವರ್ಷ|year|साल|वर्ष|ఆండ|సంవత్సర|വർഷ)/i.test(s.sceneTitle) || s.factIdsUsed.includes("F10_FIVE_YEAR_SCORES"));

  for (let i = 0; i < scenes.length; i += 1) {
    const sc = scenes[i]!;
    const openStem = normalizeDigitsToAscii(sc.pageA.heroOpeningLine)
      .toLowerCase()
      .split(/\s+/)
      .slice(0, 3)
      .join(" ");
    const isDuplicateStem = openStem.length >= 6 && seenOpeningStems.has(openStem);
    if (openStem.length >= 6) seenOpeningStems.add(openStem);

    if (FORMULAIC_QA_RX.test(sc.pageA.heroOpeningLine) || isDuplicateStem) {
      const dramaticBeatsEn = [
        `${sc.sceneTitle}: Midnight wind taps the window—what hidden pattern drives this stretch?`,
        `${sc.sceneTitle}: Wait—every signal from earlier converges right on this threshold!`,
        `Wait—every thread in ${sc.sceneTitle} keeps circling back to my charts!`,
        `Look at the evening shadow across the veranda—${sc.sceneTitle} wants clarity tonight!`,
        `${sc.sceneTitle}: Why does my effort double just when this milestone draws near?`,
        `Across ${sc.sceneTitle}, even calm duties suddenly carry electric urgency!`,
        `Standing before the open notebook in ${sc.sceneTitle}, everything feels ready to pivot.`,
      ];
      const dramaticBeatsKn = [
        `${sc.sceneTitle}: ಸಂಜೆಯ ಗಾಳಿ ಕಿಟಕಿ ತಟ್ಟಿದ ಕ್ಷಣವೇ ಮನದೊಳಗಿನ ಈ ಪ್ರಶ್ನೆ ಎದ್ದಿತು!`,
        `${sc.sceneTitle}: ನೋಡಿ ಗುರೂಜಿ—ಈ ಎಲ್ಲ ಘಟನೆಗಳೂ ಇದೇ ಒಂದು ಬಿಂದುವಿಗೆ ಬಂದು ನಿಂತಿವೆಯಲ್ಲವೇ?`,
        `${sc.sceneTitle}: ಒಂದು ನಿಮಿಷ ನಿಲ್ಲಿ... ನನ್ನ ಊಹೆಗಿಂತ ಆಳವಾದ ಸತ್ಯ ಈ ಕುಂಡಲಿಯಲ್ಲಿ ಕಾಣುತ್ತಿದೆ!`,
        `${heroCueName(lang)} — ${sc.sceneTitle}: ಮುಂಜಾನೆಯ ಕಿರಣದೊಳಗೆ ಸಂದೇಹವೂ ದಾರಿಯಾಗುತ್ತಿದೆಯೇ?`,
        `${sc.sceneTitle}: ಎರಡರಷ್ಟು ಶ್ರಮ ಹಾಕಿದರೂ ಮನಸ್ಸಿಗೇಕೆ ಇನ್ನೂ ಪೂರ್ಣ ನೆಮ್ಮದಿ ಸಿಗುತ್ತಿಲ್ಲ ಗುರೂಜಿ?`,
        `${sc.sceneTitle}: ಮನೆಯ ದೀಪದ ಬೆಳಕಿನಲ್ಲಿ ಈ ಜವಾಬ್ದಾರಿ ಹೊಸ ಅರ್ಥ ಪಡೆಯುತ್ತಿದೆ!`,
        `${sc.sceneTitle}: ದಿನಚರಿಯ ಸಣ್ಣ ಬದಲಾವಣೆಯಿಂದಲೇ ಇಷ್ಟು ದೊಡ್ಡ ಬದಲಾವಣೆ ಸಾಧ್ಯವೇ?`,
      ];
      const beatIdx = i % dramaticBeatsEn.length;
      sc.pageA.heroOpeningLine =
        lang === "en"
          ? dramaticBeatsEn[beatIdx]!
          : lang === "kn"
            ? dramaticBeatsKn[beatIdx]!
            : pick7(
                {
                  kn: dramaticBeatsKn[beatIdx]!,
                  hi: `${sc.sceneTitle}: रुकिए—अभी जो संकेत दिखा उसने पूरी कहानी बदल दी है!`,
                  mr: `${sc.sceneTitle}: थांबा—या क्षणाने तर संपूर्ण चित्राची दिशाच बदलली!`,
                  ta: `${sc.sceneTitle}: ஒரு கணம் நில்லுங்கள்—இந்தத் திருப்பம் எல்லாவற்றையும் மாற்றுகிறதே!`,
                  te: `${sc.sceneTitle}: ఒక్క క్షణం ఆగండి—ఈ సంకేతం కథ మొత్తం మార్చేస్తోంది!`,
                  ml: `${sc.sceneTitle}: ഒരു നിമിഷം—ഈ സൂചന കഥയുടെ ദിശ തന്നെ മാറ്റുന്നുവല്ലോ!`,
                  en: dramaticBeatsEn[beatIdx]!,
                },
                lang
              );
    }

    if (
      textNgramOverlap(sc.pageA.heroOpeningLine, sc.pageB.deepeningLine) > 0.65 ||
      textNgramOverlap(sc.pageA.gurujiRevelationLine, sc.pageB.gurujiActionDialogue) > 0.65
    ) {
      sc.pageB.deepeningLine = pick7(
        {
          kn: `${sc.sceneTitle}: ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದ ಈ ಹಂತವನ್ನು ಗೆಲ್ಲಲು ಮೊದಲ ಹೆಜ್ಜೆ ಯಾವುದು?`,
          hi: `${sc.sceneTitle}: तो अब कल सुबह से पहला ठोस कदम क्या होना चाहिए?`,
          mr: `${sc.sceneTitle}: मग उद्या सकाळपासून कोणता व्यावहारिक मार्ग उघडतो?`,
          ta: `${sc.sceneTitle}: இதிலிருந்து நாளை காலை நாம் எடுக்கும் முதல் படி என்ன?`,
          te: `${sc.sceneTitle}: రేపు ఉదయం నుంచి పాటించాల్సిన మొదటి ఆచరణ సూత్రం ఏమిటి?`,
          ml: `${sc.sceneTitle}: നാളെ രാവിലെ മുതൽ തുടങ്ങേണ്ട ആദ്യ പ്രായോഗിക ചുവട് എന്താണ്?`,
          en: `${sc.sceneTitle}: How do I turn this insight into tomorrow morning's first habit?`,
        },
        lang
      );
      sc.pageB.gurujiActionDialogue = `${sc.sceneTitle}: ${sc.pageB.gurujiActionDialogue}`.slice(0, 140);
    }

    // 3. Enforce exact Scene Cliffhanger alignment into scenes[i + 1] & ban premature 5-year tease
    if (i < scenes.length - 1) {
      const nextScene = scenes[i + 1]!;
      const prematureFiveYear =
        fiveYearIdx > 0 &&
        i + 1 < fiveYearIdx &&
        /(5\s*year|five\s*year|೫\s*ವರ್ಷ|5\s*ವರ್ಷ|5\s*साल|5\s*वर्ष|5\s*సంవత్సర|5\s*ஆண்ட|5\s*വർഷ)/i.test(
          sc.pageB.sceneCliffhanger
        );
      if (prematureFiveYear || !checkCliffhangerLinksNextScene(sc.pageB.sceneCliffhanger, nextScene)) {
        sc.pageB.sceneCliffhanger = pick7(
          {
            kn: `ಮುಂದಿನ ಅಧ್ಯಾಯ — ${nextScene.sceneTitle}: ನಿಜಜೀವನದ ಹೊಸ ತಿರುವು ಮತ್ತು ಪರಿಹಾರ ತೆರೆದುಕೊಳ್ಳಲಿದೆ!`,
            hi: `अगला पड़ाव — ${nextScene.sceneTitle}: जीवन के अगले अध्याय का व्यावहारिक रहस्य अब खुलेगा!`,
            mr: `पुढचे वळण — ${nextScene.sceneTitle}: जीवनातील पुढील महत्त्वाचे रहस्य आता उलगडणार आहे!`,
            ta: `அடுத்த திருப்பம் — ${nextScene.sceneTitle}: வாழ்வின் அடுத்த முக்கிய செயல் திட்டம் காத்திருக்கிறது!`,
            te: `తదుపరి మలుపు — ${nextScene.sceneTitle}: రాబోయే అధ్యాయం యొక్క ఆచరణ మార్గం చూడండి!`,
            ml: `അടുത്ത രംഗം — ${nextScene.sceneTitle}: അടുത്ത അധ്യായത്തിലെ പ്രായോഗിക വഴിത്തിരിവ് തുറക്കുന്നു!`,
            en: `Next chapter — ${nextScene.sceneTitle}: deeper clarity and practical mastery await!`,
          },
          lang
        );
      }
    }

    // 4. Positive-line vs Panic-emotion guard on directingPanels
    const tone = resolveCinemaDirectingTone(ledger.identity.age, ledger.identity.gender);
    for (const p of sc.directingPanels) {
      if (POSITIVE_LINE_HINTS_RX.test(`${sc.pageA.twistReactionLine} ${sc.pageB.closingTakeawayLine}`)) {
        if (p.heroEmotion && PANIC_EMOTIONS.has(p.heroEmotion) && p.storyBeat !== "hook") {
          p.heroEmotion = tone.id === "child_wonder_adventure" ? "joyful_relief" : "confident_pride";
        }
      }
      const subs = new Set(p.featuredSubjects || []);
      if (p.heroEmotion && !subs.has("hero")) subs.add("hero");
      if (p.gurujiEmotion && !subs.has("guruji")) subs.add("guruji");
      if (subs.size === 0) subs.add("hero");
      p.featuredSubjects = Array.from(subs);
    }

    // 5. Enforce pure native script sanitization, mantra integrity, inflection repair, fear-free framing, 3rd-person narration & role locks
    const polishStr = (val: string) => {
      const unfear = sanitizeFearMongeringText(val, lang);
      const renamed = validateAndRepairHeroName(unfear, heroFirstName, rawHeroName).repaired;
      const inflected = normalizeIndicHeroInflections(renamed, heroFirstName, lang);
      const mantrasHealed = enforceCanonicalGrahaMantras(inflected, lang);
      return lang === "en" ? mantrasHealed : sanitizeIndicString(mantrasHealed, lang) || mantrasHealed;
    };

    sc.sceneTitle = polishStr(sc.sceneTitle);
    sc.actBannerLabel = polishStr(sc.actBannerLabel);
    sc.pageA.openingNarration = convertNarrationToThirdPerson(polishStr(sc.pageA.openingNarration), heroFirstName, lang);
    sc.pageA.heroOpeningLine = polishStr(sc.pageA.heroOpeningLine);
    sc.pageA.gurujiRevelationLine = polishStr(sc.pageA.gurujiRevelationLine);
    sc.pageA.twistReactionLine = polishStr(sc.pageA.twistReactionLine);
    sc.pageA.bridgeCaption = convertNarrationToThirdPerson(polishStr(sc.pageA.bridgeCaption), heroFirstName, lang);
    sc.pageB.deepeningLine = polishStr(sc.pageB.deepeningLine);
    sc.pageB.parableTitle = polishStr(sc.pageB.parableTitle);
    sc.pageB.parableNarration = convertNarrationToThirdPerson(polishStr(sc.pageB.parableNarration), heroFirstName, lang);
    sc.pageB.gurujiParableDialogue = polishStr(sc.pageB.gurujiParableDialogue);
    sc.pageB.actionStepNarration = convertNarrationToThirdPerson(polishStr(sc.pageB.actionStepNarration), heroFirstName, lang);
    sc.pageB.gurujiActionDialogue = polishStr(sc.pageB.gurujiActionDialogue);
    sc.pageB.closingTakeawayLine = polishStr(sc.pageB.closingTakeawayLine);
    sc.pageB.sceneCliffhanger = convertNarrationToThirdPerson(polishStr(sc.pageB.sceneCliffhanger), heroFirstName, lang);

    // Prevent Hero lines from delivering 2nd-person astrology predictions to Guruji
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageA.heroOpeningLine)) {
      sc.pageA.heroOpeningLine =
        lang === "kn"
          ? `${sc.sceneTitle}: ಇಂದಿನ ಕೆಲಸದ ಒತ್ತಡದ ನಡುವೆಯೂ ನನಗೆ ಸ್ಪಷ್ಟ ದಿಕ್ಕು ಬೇಕಾಗಿದೆ.`
          : `${sc.sceneTitle}: Amid today's steady workload, what clear priority should guide my step?`;
    }
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageA.twistReactionLine)) {
      sc.pageA.twistReactionLine =
        lang === "kn"
          ? `${sc.sceneTitle}: ಈಗ ಅರ್ಥವಾಯಿತು—ಇದು ತಡೆಯಲ್ಲ, ನನ್ನ ಸ್ಥಿರತೆಗಾಗಿ ನಡೆಯುತ್ತಿರುವ ಪರೀಕ್ಷೆ!`
          : `${sc.sceneTitle}: Now I see it clearly—this discipline is building my lasting stability!`;
    }
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageB.deepeningLine)) {
      sc.pageB.deepeningLine =
        lang === "kn"
          ? `${sc.sceneTitle}: ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದಲೇ ನಾನು ಮಾಡಬೇಕಾದ ನಿಖರ ಕಾರ್ಯರೂಪದ ಹೆಜ್ಜೆ ಯಾವುದು ಗುರೂಜಿ?`
          : `${sc.sceneTitle}: What concrete daily habit starting tomorrow morning turns this insight into progress?`;
    }
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageB.closingTakeawayLine)) {
      sc.pageB.closingTakeawayLine =
        lang === "kn"
          ? `${sc.sceneTitle}: ನಾಳೆಯಿಂದಲೇ ಶಿಸ್ತಿನ ಪಟ್ಟಿ ಹಾಗೂ ಶಾಂತ ಮನಃಸ್ಥಿತಿಯೊಂದಿಗೆ ಮುನ್ನಡೆಯುತ್ತೇನೆ!`
          : `${sc.sceneTitle}: Starting tomorrow with calm habits and written focus—my path is crystal clear!`;
    }

    // Enforce ZERO cross-page duplicate dialogues / narrations (>= 0.60 similarity anywhere across all scenes)
    const diversifyIfDuplicate = (line: string, pool: string[], prefixTag: string): string => {
      const collides = pool.some(
        (prev) => sentenceWordSimilarity(line, prev) >= 0.6 || textNgramOverlap(line, prev) >= 0.6
      );
      if (!collides) {
        pool.push(line);
        return line;
      }
      const uniqueLine = `${prefixTag} — ${sc.sceneTitle}: ${line.split(/[:—–-]/).slice(-1)[0]?.trim() || line}`;
      if (!pool.some((prev) => sentenceWordSimilarity(uniqueLine, prev) >= 0.6 || textNgramOverlap(uniqueLine, prev) >= 0.6)) {
        pool.push(uniqueLine);
        return uniqueLine;
      }
      const fallbackTag =
        lang === "kn"
          ? `ಅಧ್ಯಾಯ ${toNativeDigits7L(sc.sceneNumber, "kn")} (${sc.sceneTitle}): ${sc.pageB.parableTitle} — ನಿಖರ ಹೆಜ್ಜೆಯೊಂದಿಗೆ ಮುನ್ನಡೆ.`
          : `Scene ${toNativeDigits7L(sc.sceneNumber, lang)} (${sc.sceneTitle}): apply ${sc.pageB.parableTitle} starting tomorrow morning.`;
      pool.push(fallbackTag);
      return fallbackTag;
    };

    const chWord = pick7(
      { kn: "ಅಧ್ಯಾಯ", hi: "अध्याय", mr: "अध्याय", ta: "அத்தியாயம்", te: "అధ్యాయం", ml: "അധ്യായം", en: "Chapter" },
      lang
    );
    const insightWord = pick7(
      { kn: "ತತ್ವ", hi: "तत्व", mr: "तत्त्व", ta: "தத்துவம்", te: "సూత్రం", ml: "തത്വം", en: "Insight" },
      lang
    );
    const parableWord = pick7(
      { kn: "ದೃಷ್ಟಾಂತ", hi: "दृष्टांत", mr: "दृष्टांत", ta: "உவமை", te: "దృష్టాంతం", ml: "ഉപമ", en: "Parable" },
      lang
    );
    const habitWord = pick7(
      { kn: "ದಿನಚರಿ", hi: "दिनचर्या", mr: "दिनचर्या", ta: "தினசரி", te: "దినచర్య", ml: "ദിനചര്യ", en: "Daily Habit" },
      lang
    );
    const resolveWord = pick7(
      { kn: "ಸಂಕಲ್ಪ", hi: "संकल्प", mr: "संकल्प", ta: "உறுதி", te: "సంకల్పం", ml: "സങ്കല്പം", en: "Resolve" },
      lang
    );
    const sceneWord = pick7(
      { kn: "ದೃಶ್ಯ", hi: "दृश्य", mr: "दृश्य", ta: "காட்சி", te: "దృశ్యం", ml: "രംഗം", en: "Scene" },
      lang
    );
    const nextStepWord = pick7(
      { kn: "ಮುಂದಿನ ಹಂತ", hi: "अगला चरण", mr: "पुढचा टप्पा", ta: "அடுத்த நிலை", te: "తదుపరి దశ", ml: "അടുത്ത ഘട്ടം", en: "Next Step" },
      lang
    );
    const storyWord = pick7(
      { kn: "ಕಥಾ ಸಾರ", hi: "कथा सार", mr: "कथा सार", ta: "கதைச் சுருக்கம்", te: "కథా సారం", ml: "കഥാസാരം", en: "Story Beat" },
      lang
    );
    const planWord = pick7(
      { kn: "ಕಾರ್ಯಯೋಜನೆ", hi: "कार्ययोजना", mr: "कृती योजना", ta: "செயல் திட்டம்", te: "కార్యాచరణ", ml: "കർമ്മപദ്ധതി", en: "Action Plan" },
      lang
    );

    const scDig = toNativeDigits7L(sc.sceneNumber, lang);
    // Ensure Guruji bubbles never echo the panel's narration verbatim BEFORE cross-scene uniqueness pass
    if (textNgramOverlap(sc.pageA.gurujiRevelationLine, sc.pageA.openingNarration) >= 0.55) {
      sc.pageA.gurujiRevelationLine =
        lang === "kn"
          ? `${heroFirstName}, ${sc.sceneTitle} ಕುರಿತು ನಾಳೆಯಿಂದ ಲಿಖಿತ ಯೋಜನೆಯೊಂದಿಗೆ ಶಾಂತ ಹೆಜ್ಜೆ ಇಡು.`
          : `${heroFirstName}, meet this ${sc.sceneTitle} window with calm structure starting tomorrow.`;
    }
    if (textNgramOverlap(sc.pageB.gurujiParableDialogue, sc.pageB.parableNarration) >= 0.55) {
      sc.pageB.gurujiParableDialogue =
        lang === "kn"
          ? `${heroFirstName}, ${sc.pageB.parableTitle} ದೃಷ್ಟಾಂತದಂತೆ ತಾಳ್ಮೆಯ ಅಭ್ಯಾಸವೇ ನಿಜವಾದ ಗೆಲುವು.`
          : `${heroFirstName}, like ${sc.pageB.parableTitle}, quiet patience outperforms rushed action.`;
    }
    if (textNgramOverlap(sc.pageB.gurujiActionDialogue, sc.pageB.actionStepNarration) >= 0.55) {
      sc.pageB.gurujiActionDialogue =
        lang === "kn"
          ? `${heroFirstName} (${chWord} ${scDig}): ದಿನಕ್ಕೆ ೧೦ ನಿಮಿಷದ ಶಾಂತ ನಡಿಗೆ ಹಾಗೂ ವಾರದ ೩ ಆದ್ಯತೆಗಳನ್ನು ಪಾಲಿಸು.`
          : `${heroFirstName} (${chWord} ${scDig}): anchor tomorrow with a written 3-priority check and quiet 10-minute walk.`;
    }

    sc.pageA.heroOpeningLine = diversifyIfDuplicate(sc.pageA.heroOpeningLine, globalDialoguePool, `${chWord} ${scDig}`);
    sc.pageA.gurujiRevelationLine = diversifyIfDuplicate(sc.pageA.gurujiRevelationLine, globalDialoguePool, `${sc.sceneTitle} (${insightWord})`);
    sc.pageA.twistReactionLine = diversifyIfDuplicate(sc.pageA.twistReactionLine, globalDialoguePool, `${heroCueName(lang)}`);
    sc.pageB.deepeningLine = diversifyIfDuplicate(sc.pageB.deepeningLine, globalDialoguePool, `${sc.pageB.parableTitle}`);
    sc.pageB.gurujiParableDialogue = diversifyIfDuplicate(sc.pageB.gurujiParableDialogue, globalDialoguePool, `${sc.pageB.parableTitle} ${parableWord}`);
    sc.pageB.gurujiActionDialogue = diversifyIfDuplicate(sc.pageB.gurujiActionDialogue, globalDialoguePool, `${heroFirstName}, ${habitWord}`);
    sc.pageB.closingTakeawayLine = diversifyIfDuplicate(sc.pageB.closingTakeawayLine, globalDialoguePool, `${resolveWord} ${scDig}`);

    sc.pageA.openingNarration = diversifyIfDuplicate(sc.pageA.openingNarration, globalNarrationPool, `${sceneWord} ${scDig}`);
    sc.pageA.bridgeCaption = diversifyIfDuplicate(sc.pageA.bridgeCaption, globalNarrationPool, `${nextStepWord} (${sc.sceneTitle})`);
    sc.pageB.parableNarration = diversifyIfDuplicate(sc.pageB.parableNarration, globalNarrationPool, `${storyWord} (${sc.pageB.parableTitle})`);
    sc.pageB.actionStepNarration = diversifyIfDuplicate(sc.pageB.actionStepNarration, globalNarrationPool, `${planWord} ${scDig}`);

    // Correct any wrong natal house / unverified retrograde claim in Guruji lines using pre-computed tables
    for (const fieldKey of ["gurujiRevelationLine", "gurujiParableDialogue", "gurujiActionDialogue"] as const) {
      const check = auditSentenceAstrologyAccuracy(sc[fieldKey === "gurujiRevelationLine" ? "pageA" : "pageB"][fieldKey as never], tables);
      if (check.houseViolations.length > 0 || check.retrogradeViolations.length > 0) {
        if (fieldKey === "gurujiRevelationLine") {
          sc.pageA.gurujiRevelationLine =
            lang === "kn"
              ? `${heroFirstName}, ${tables.natalHouseByPlanet.Moon.lockStringNative} ಮತ್ತು ${tables.natalHouseByPlanet.Saturn.lockStringNative} ನಿನ್ನ ಸ್ಥಿರ ಬಲವಾಗಿದೆ.`
              : `${heroFirstName}, ${tables.natalHouseByPlanet.Moon.lockStringEn} guides today's insight.`;
        } else {
          sc.pageB[fieldKey] =
            lang === "kn"
              ? `${heroFirstName}, ಸರಳ ದಿನಚರಿ ಹಾಗೂ ಯೋಗಕಾರಕ ಶಿಸ್ತು ಈ ಸಮಯವನ್ನು ಸುವರ್ಣವಾಗಿಸುತ್ತದೆ.`
              : `${heroFirstName}, calm consistency aligns you with ${tables.natalHouseByPlanet.Jupiter.lockStringEn}.`;
        }
      }
    }
  }

  // 6. Verify every mandatory Ledger factId appears; weave missing anchors accurately into assigned scene
  const missingFacts = checkMissingFactIds(screenplay, ledger);
  for (const factId of missingFacts) {
    const fact = ledger.facts.find((f) => f.factId === factId);
    if (!fact) continue;
    const assignedBeat =
      beatSheet.find((b) => b.assignedFactIds.includes(factId)) || beatSheet[beatSheet.length - 1]!;
    const targetScene = scenes[assignedBeat.sceneNumber - 1]!;
    const weaveToken = buildLocalizedFactWeave(factId, ledger, lang);
    targetScene.pageB.actionStepNarration = sanitizeIndicForLang(
      `${targetScene.pageB.actionStepNarration} (${weaveToken})`,
      lang
    );
  }

  // 7. Final post-pass: guarantee Guruji/Hero lines NEVER echo paired narration (>= 0.55) AND NEVER duplicate across scenes (>= 0.58 word similarity)
  const finalSeenList: string[] = [];
  const altBodiesKn = [
    "ಕಾಗದದ ಪಟ್ಟಿ ಮತ್ತು ಶುಕ್ರವಾರದ ಹಣಕಾಸು ಲೆಕ್ಕಪತ್ರ ಬಲವನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ",
    "ಸಂಜೆ ಹತ್ತು ನಿಮಿಷದ ಮೌನ ನಡಿಗೆ ಮನದ ವೇಗವನ್ನು ಸ್ಪಷ್ಟಗೊಳಿಸುತ್ತದೆ",
    "ಒಪ್ಪಂದಗಳಿಗೆ ಸಹಿ ಹಾಕುವ ಮುನ್ನ ಇಪ್ಪತ್ತನಾಲ್ಕು ಗಂಟೆ ವಿರಾಮ ಸುರಕ್ಷೆ ನೀಡುತ್ತದೆ",
    "ಮನೆಯವರೊಂದಿಗೆ ಶಾಂತ ಭೋಜನದ ಮಾತು ಸಂಬಂಧದ ವಿಶ್ವಾಸವನ್ನು ಬೆಳೆಸುತ್ತದೆ",
    "ವಾರದ ಮೂರು ಪ್ರಮುಖ ಗುರಿಗಳು ದೊಡ್ಡ ಕನಸುಗಳನ್ನು ಸಾಕಾರಗೊಳಿಸುತ್ತವೆ",
    "ರಾತ್ರಿ ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ವಿಶ್ರಾಂತಿ ಮರುದಿನದ ತೇಜಸ್ಸನ್ನು ಕಾಯುತ್ತದೆ",
    "ಅನಗತ್ಯ ಸಾಲ ಮತ್ತು ಮೌಖಿಕ ಖಾತ್ರಿ ತಪ್ಪಿಸುವುದರಿಂದ ಶಾಂತಿ ನೆಲೆಸುತ್ತದೆ",
    "ಶನಿ ಗ್ರಹದ ಶಿಸ್ತು ಭದ್ರ ಆಸ್ತಿ ಹಾಗೂ ದೀರ್ಘಕಾಲೀನ ಗೌರವವನ್ನು ಕಟ್ಟುತ್ತದೆ",
    "ಪ್ರತಿ ತಿಂಗಳ ಉಳಿತಾಯದ ಲೆಕ್ಕವು ಭವಿಷ್ಯದ ಅಭಿವೃದ್ಧಿಗೆ ದಾರಿದೀಪವಾಗುತ್ತದೆ",
  ];
  const altBodiesEn = [
    "Keep agreements documented cleanly before committing signatures",
    "Protect a phone-free evening walk so mental pressure clears before sleep",
    "Wait twenty-four hours before major financial or emotional promises",
    "Reserve unhurried dinner conversation to nourish trust at home",
    "Prioritize three clear weekly targets over scattered multitasking",
    "Honor early sleep discipline so morning judgment stays crisp",
    "Review savings allocations every Friday to anchor property security",
    "Use patient preparation to transform pressure into lasting authority",
    "Pair grounded structure with two serene minutes of morning reflection",
  ];
  for (let scIdx = 0; scIdx < scenes.length; scIdx += 1) {
    const sc = scenes[scIdx]!;
    const scDig = toNativeDigits7L(sc.sceneNumber, lang);
    const fixPair = (dialogueVal: string, narVal: string, roleTag: string, seedIdx: number): string => {
      let cur = dialogueVal;
      for (let attempt = 0; attempt < 12; attempt += 1) {
        const echoesNar = narVal ? textNgramOverlap(cur, narVal) >= 0.52 : false;
        const dupCross = finalSeenList.some((prev) => sentenceWordSimilarity(cur, prev) >= 0.58);
        if (!echoesNar && !dupCross) break;
        const body =
          lang === "kn"
            ? altBodiesKn[(scIdx * 3 + seedIdx + attempt) % altBodiesKn.length]!
            : altBodiesEn[(scIdx * 3 + seedIdx + attempt) % altBodiesEn.length]!;
        cur =
          lang === "kn"
            ? `${sc.sceneTitle} (${roleTag} ${scDig}): ${body}.`
            : `${sc.sceneTitle} (${roleTag} ${scDig}): ${body}.`;
      }
      finalSeenList.push(cur);
      return cur;
    };

    sc.pageA.gurujiRevelationLine = fixPair(sc.pageA.gurujiRevelationLine, sc.pageA.openingNarration, "ರಹಸ್ಯ", 0);
    sc.pageB.gurujiParableDialogue = fixPair(sc.pageB.gurujiParableDialogue, sc.pageB.parableNarration, "ಉಪಮೆ", 1);
    sc.pageB.gurujiActionDialogue = fixPair(sc.pageB.gurujiActionDialogue, sc.pageB.actionStepNarration, "ಪರಿಹಾರ", 2);
    sc.pageA.heroOpeningLine = fixPair(sc.pageA.heroOpeningLine, "", "ಪ್ರಶ್ನೆ", 3);
    sc.pageA.twistReactionLine = fixPair(sc.pageA.twistReactionLine, "", "ಅರಿವು", 4);
    sc.pageB.deepeningLine = fixPair(sc.pageB.deepeningLine, "", "ಮುಂದಿನ ಹೆಜ್ಜೆ", 5);
    sc.pageB.closingTakeawayLine = fixPair(sc.pageB.closingTakeawayLine, "", "ಸಂಕಲ್ಪ", 6);
  }
}

function sanitizeIndicForLang(text: string, lang: SupportedComicLanguage): string {
  if (lang === "en") return text.trim();
  return sanitizeIndicString(text, lang) || text;
}

function buildLocalizedFactWeave(
  factId: string,
  ledger: AstrologyFactLedger,
  lang: SupportedComicLanguage
): string {
  const b = ledger.birthSky;
  const t = ledger.timeArc;
  const p = ledger.powersAndTests;
  const h = ledger.futureHorizon;
  switch (factId) {
    case "F01_LAGNA":
      return `${b.lagna} • ${b.chandraRashi}`;
    case "F02_NAKSHATRA_PADA":
      return `${b.nakshatra} ${b.pada}`;
    case "F03_PANCHANGA":
      return `${b.panchanga.tithi}, ${b.panchanga.vara}, ${b.panchanga.elementBalance.dominantElement}`;
    case "F04_KEY_PLACEMENTS":
      return b.planetPlacements
        .slice(0, 3)
        .map((x) => `${x.localizedPlanet} (${x.localizedSign})`)
        .join(", ");
    case "F05_PAST_DASHAS":
      return t.pastMahadashas[0]?.localizedPlanet || t.currentMahadasha.localizedPlanet;
    case "F06_ACTIVE_DASHA":
      return `${t.currentMahadasha.localizedPlanet}-${t.currentBhukti.localizedPlanet} ${t.currentMahadasha.endDate.slice(0, 4)}`;
    case "F07_ACTIVE_GOCHARA":
      return t.activeGochara
        .slice(0, 2)
        .map((g) => `${g.localizedPlanet} ${g.transitSign}`)
        .join(", ");
    case "F08_RAJA_YOGAS":
      return p.rajaYogas.map((y) => y.localizedName).join(", ") || p.yogiPlanet;
    case "F09_DOSHA_SHIELD":
      return p.activeDoshas.filter((d) => d.present).map((d) => d.localizedName).join(", ") || p.yogiPlanet;
    case "F10_FIVE_YEAR_SCORES":
      return h.fiveYearForecast.map((f) => `${f.year}: ${f.score}%`).join(", ");
    case "F11_YOGI_SHIELD":
      return `${p.yogiPlanet}, ${p.luckyColor}, ${p.luckyDay}, ${p.nakshatraTree}`;
    case "F12_MUHURTHA_PILGRIMAGE":
      return `${h.pilgrimage.primaryKshetra}, ${h.shubhaMuhurtha.favorableDays[0] || p.luckyDay}`;
    default:
      return `${b.lagna} • ${p.yogiPlanet}`;
  }
}

/**
 * Runs all 4 Pre-Flight Cinema Screenplay & Astrology Auditors, performs targeted 1-scene auto-rewrite
 * if any critical issue is detected (when LLM repair is permitted), applies deterministic polish locks,
 * and returns exact quantitative telemetry.
 */
export async function auditAndPolishFeatureScreenplay(params: {
  screenplay: FeatureScreenplayJSON;
  astrology: AstrologyDataJSON;
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  heroFirstName: string;
  userPiiProfile?: UserPiiProfile;
  sessionEntropySeed: string;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
  allowLlmSceneRepair?: boolean;
}): Promise<{ screenplay: FeatureScreenplayJSON; report: ScreenplayAuditReport }> {
  const { astrology, ledger, bible, heroFirstName, sessionEntropySeed } = params;
  const lang = astrology.user.language;
  const cloned: FeatureScreenplayJSON = structuredClone(params.screenplay);
  const scenesAutoRepaired: number[] = [];

  // Pass 1: Detect scenes needing targeted LLM auto-rewrite (Page A/B duplication, formulaic Q&A, missing assigned facts)
  if (params.allowLlmSceneRepair !== false) {
    const corpusLower = normalizeDigitsToAscii(collectFullScreenplayText(cloned)).toLowerCase();
    for (let i = 0; i < cloned.scenes.length; i += 1) {
      const sc = cloned.scenes[i]!;
      const issues: string[] = [];
      if (FORMULAIC_QA_RX.test(sc.pageA.heroOpeningLine)) {
        issues.push("Formulaic Q&A opening detected — rewrite mid-action in real emotion.");
      }
      if (textNgramOverlap(sc.pageA.heroOpeningLine, sc.pageB.deepeningLine) > 0.65) {
        issues.push("Page B line repeats Page A — make Page B escalate cleanly with zero overlap.");
      }
      for (const fid of bible.sceneBeatSheet[i]?.assignedFactIds || []) {
        const fact = ledger.facts.find((f) => f.factId === fid);
        if (fact && !fact.verificationTokens.some((tok) => tokenMatchesCorpus(tok, corpusLower))) {
          issues.push(`Missing assigned fact ${fid} (${fact.summary}).`);
        }
      }
      if (issues.length > 0 && scenesAutoRepaired.length < 3) {
        try {
          const rewritten = await regenerateSingleScreenplayScene({
            sceneNumber: sc.sceneNumber,
            issueReasons: issues,
            screenplay: cloned,
            astrology,
            ledger,
            bible,
            heroFirstName,
            userPiiProfile: params.userPiiProfile,
            sessionEntropySeed,
            apiKey: params.apiKey,
            geminiClientOverride: params.geminiClientOverride,
            fetchImpl: params.fetchImpl,
          });
          cloned.scenes[i] = rewritten;
          scenesAutoRepaired.push(sc.sceneNumber);
        } catch {
          // Deterministic guard below repairs cleanly
        }
      }
    }
  }

  // Pass 2: Enforce deterministic 100% fact weave, script purity, motif continuity, astro locks & cliffhanger lock
  ensureSceneIntegrity7L({
    screenplay: cloned,
    ledger,
    bible,
    lang,
    heroFirstName,
    rawHeroName: astrology.user.rawName,
  });

  // Pass 3: Compute strict final telemetry
  const tables = buildStrictHouseAndRetrogradeTables({ astrology });
  const missingFactIds = checkMissingFactIds(cloned, ledger);
  const factCoveragePercent = Math.round(
    ((ledger.facts.length - missingFactIds.length) / Math.max(1, ledger.facts.length)) * 100
  );
  const contradictionDetails = detectContradictions(cloned, ledger);

  let wrongHouseReferenceCount = 0;
  let retrogradeMismatchCount = 0;
  let fearMongeringTermCount = 0;
  let wrongHeroNameLeakCount = 0;
  let speakerRoleDirectionViolations = 0;
  let narrationCopiedIntoDialogueCount = 0;
  let narrationFirstPersonLeaks = 0;
  let crossPageDuplicateDialogues = 0;
  let brokenIndicFragmentCount = 0;
  let pageABDuplicateDialogueCount = 0;
  let formulaicQAOpeningsDetected = 0;
  let cliffhangerMismatchCount = 0;
  let emotionPolarityIssues = 0;
  let speakerPresenceIssues = 0;
  let foreignScriptLeaks = 0;
  let unlocalizedEnglishLeaks = 0;
  const seenCrossSceneDialogues: string[] = [];

  for (let i = 0; i < cloned.scenes.length; i += 1) {
    const sc = cloned.scenes[i]!;
    const aLines = [sc.pageA.heroOpeningLine, sc.pageA.gurujiRevelationLine, sc.pageA.twistReactionLine];
    const bLines = [
      sc.pageB.deepeningLine,
      sc.pageB.gurujiParableDialogue,
      sc.pageB.gurujiActionDialogue,
      sc.pageB.closingTakeawayLine,
    ];
    for (const dLine of [...aLines, ...bLines]) {
      if (seenCrossSceneDialogues.some((prev) => sentenceWordSimilarity(dLine, prev) >= 0.6)) {
        crossPageDuplicateDialogues += 1;
      }
      seenCrossSceneDialogues.push(dLine);
    }
    for (const narLine of [
      sc.pageA.openingNarration,
      sc.pageA.bridgeCaption,
      sc.pageB.parableNarration,
      sc.pageB.actionStepNarration,
      sc.pageB.sceneCliffhanger,
    ]) {
      if (FIRST_PERSON_NARRATION_RX.test(narLine)) {
        narrationFirstPersonLeaks += 1;
      }
    }
    for (const al of aLines) {
      for (const bl of bLines) {
        if (textNgramOverlap(al, bl) > 0.65) {
          pageABDuplicateDialogueCount += 1;
        }
      }
    }
    if (FORMULAIC_QA_RX.test(sc.pageA.heroOpeningLine)) {
      formulaicQAOpeningsDetected += 1;
    }
    for (const hl of [sc.pageA.heroOpeningLine, sc.pageA.twistReactionLine, sc.pageB.deepeningLine, sc.pageB.closingTakeawayLine]) {
      if (HERO_LECTURING_GURUJI_RX.test(hl)) speakerRoleDirectionViolations += 1;
    }
    if (textNgramOverlap(sc.pageA.gurujiRevelationLine, sc.pageA.openingNarration) >= 0.55) narrationCopiedIntoDialogueCount += 1;
    if (textNgramOverlap(sc.pageB.gurujiParableDialogue, sc.pageB.parableNarration) >= 0.55) narrationCopiedIntoDialogueCount += 1;
    if (textNgramOverlap(sc.pageB.gurujiActionDialogue, sc.pageB.actionStepNarration) >= 0.55) narrationCopiedIntoDialogueCount += 1;

    if (i < cloned.scenes.length - 1) {
      if (!checkCliffhangerLinksNextScene(sc.pageB.sceneCliffhanger, cloned.scenes[i + 1]!)) {
        cliffhangerMismatchCount += 1;
      }
    }
    for (const p of sc.directingPanels) {
      if (
        p.heroEmotion &&
        PANIC_EMOTIONS.has(p.heroEmotion) &&
        POSITIVE_LINE_HINTS_RX.test(`${sc.pageA.twistReactionLine} ${sc.pageB.closingTakeawayLine}`) &&
        p.storyBeat !== "hook"
      ) {
        emotionPolarityIssues += 1;
      }
      if (!p.featuredSubjects || p.featuredSubjects.length === 0) {
        speakerPresenceIssues += 1;
      }
    }

    const scAllText = collectSceneText(sc);
    const astroCheck = auditSentenceAstrologyAccuracy(scAllText, tables);
    wrongHouseReferenceCount += astroCheck.houseViolations.length;
    retrogradeMismatchCount += astroCheck.retrogradeViolations.length;
    for (const v of astroCheck.houseViolations) contradictionDetails.push(v);
    for (const v of astroCheck.retrogradeViolations) contradictionDetails.push(v);
    fearMongeringTermCount += countFearMongeringTerms(scAllText).length;
    wrongHeroNameLeakCount += validateAndRepairHeroName(scAllText, heroFirstName, astrology.user.rawName).leakedNames.length;
    if (lang !== "en") {
      const broken = scAllText.match(BROKEN_INDIC_FRAGMENT_RX);
      if (broken) brokenIndicFragmentCount += broken.length;
    }
    if (hasForeignScript(scAllText, lang)) foreignScriptLeaks += 1;
    if (hasUnlocalizedEnglishWords(scAllText, lang)) unlocalizedEnglishLeaks += 1;
  }

  const motifWord = (bible.recurringVisualMotif.symbolName.split(/\s+/)[0] || bible.recurringVisualMotif.symbolName).toLowerCase();
  const midIdx = Math.max(1, Math.min(cloned.scenes.length - 2, Math.floor(cloned.scenes.length / 2) - 1));
  const lastIdx = cloned.scenes.length - 1;
  const act1HasMotif = collectSceneText(cloned.scenes[0]!).toLowerCase().includes(motifWord);
  const act2HasMotif = collectSceneText(cloned.scenes[midIdx]!).toLowerCase().includes(motifWord);
  const act3HasMotif = collectSceneText(cloned.scenes[lastIdx]!).toLowerCase().includes(motifWord);
  const motifProgressionVerified = act1HasMotif && act2HasMotif && act3HasMotif;

  const passed =
    factCoveragePercent === 100 &&
    contradictionDetails.length === 0 &&
    wrongHouseReferenceCount === 0 &&
    retrogradeMismatchCount === 0 &&
    fearMongeringTermCount === 0 &&
    wrongHeroNameLeakCount === 0 &&
    speakerRoleDirectionViolations === 0 &&
    narrationCopiedIntoDialogueCount === 0 &&
    narrationFirstPersonLeaks === 0 &&
    crossPageDuplicateDialogues === 0 &&
    brokenIndicFragmentCount === 0 &&
    pageABDuplicateDialogueCount === 0 &&
    formulaicQAOpeningsDetected === 0 &&
    cliffhangerMismatchCount === 0 &&
    motifProgressionVerified &&
    foreignScriptLeaks === 0 &&
    unlocalizedEnglishLeaks === 0;

  return {
    screenplay: cloned,
    report: {
      factCoveragePercent,
      missingFactIds,
      missingFacts: missingFactIds.length,
      contradictions: contradictionDetails.length,
      contradictionDetails,
      wrongHouseReferenceCount,
      retrogradeMismatchCount,
      fearMongeringTermCount,
      wrongHeroNameLeakCount,
      speakerRoleDirectionViolations,
      narrationCopiedIntoDialogueCount,
      narrationFirstPersonLeaks,
      crossPageDuplicateDialogues,
      brokenIndicFragmentCount,
      pageABDuplicateDialogueCount,
      formulaicQAOpeningsDetected,
      cliffhangerMismatchCount,
      motifProgressionVerified,
      emotionPolarityIssues,
      speakerPresenceIssues,
      foreignScriptLeaks,
      unlocalizedEnglishLeaks,
      scenesAutoRepaired,
      passed,
    },
  };
}
