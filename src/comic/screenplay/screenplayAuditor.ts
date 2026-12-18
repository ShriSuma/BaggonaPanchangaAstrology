import type { GoogleGenAI } from "@google/genai";
import { pick7, type SevenLang } from "../../services/sampoornaMaster25Locale7L";
import { sanitizeIndicString, validateAndRepairHeroName, BROKEN_INDIC_FRAGMENT_RX } from "../localizationGuard";
import { auditSentenceAstrologyAccuracy, buildStrictHouseAndRetrogradeTables } from "../../astrology/predictionRules";
import { countFearMongeringTerms, sanitizeFearMongeringText } from "../../astrology/sacredTables7L";
import { type AstrologyDataJSON, type SupportedComicLanguage } from "../schemas";
import type { UserPiiProfile } from "../security/piiScrubber";
import { regenerateSingleScreenplayScene, type FeatureScreenplayJSON, type ScreenplayScene } from "./screenplayWriter";
import { resolveCinemaDirectingTone, type AstrologyFactLedger, type CinemaStoryBible } from "./storyBibleEngine";

export const HERO_LECTURING_GURUJI_RX =
  /(?:ನಿನ್ನ\s+(?:ಜಾತಕ|ಭವಿಷ್ಯ|ಯಶಸ್ಸು|ದಶೆ|ವೃತ್ತಿ|ಸಂಪತ್ತು|ಪಿತೃ|ಅದೃಷ್ಟ|ಯೋಗ|೯ನೇ|೧೦ನೇ|೧೧ನೇ|\d+ನೇ)|आपके\s+(?:९वें|१०वें|११वें|कुंडली|करियर|भविष्य)|your\s+(?:[1-9]|1[0-2])(?:st|nd|rd|th)\s+house|your\s+(?:202\d|dasha|chart|future\s+success|pitru|career\s+rise))/i;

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

function checkCliffhangerLinksNextScene(cliffhanger: string, nextScene: ScreenplayScene): boolean {
  const cNorm = normalizeDigitsToAscii(cliffhanger).toLowerCase();
  const titleWords = normalizeDigitsToAscii(nextScene.sceneTitle)
    .toLowerCase()
    .split(/[\s,•&:()/-]+/)
    .filter((w) => w.length >= 3);
  if (titleWords.some((w) => cNorm.includes(w.slice(0, Math.max(3, w.length - 1))))) {
    return true;
  }
  return false;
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

  // 2. Eliminate Page A/B duplicates & formulaic Q&A openings deterministically if still present
  const seenOpeningStems = new Set<string>();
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
        `Midnight wind slams the shutter shut—${sc.sceneTitle} waits no longer.`,
        `Halfway across the courtyard, the horizon shifts before I can blink.`,
        `Wait—every thread from earlier was pulling straight toward this moment.`,
        `Look closer at the shadows beneath the pillar: something changed!`,
      ];
      const dramaticBeatsKn = [
        `${sc.sceneTitle}: ಸಂಜೆಯ ಗಾಳಿ ಬಾಗಿಲನ್ನು ತಳ್ಳಿದಾಗಲೇ ಮನದೊಳಗಿನ ಈ ತುಮುಲ ಎದ್ದಿತು!`,
        `ನೋಡಿ ಗುರೂಜಿ—ಇದುವರೆಗಿನ ಎಲ್ಲ ಘಟನೆಗಳೂ ಈ ಒಂದು ಕ್ಷಣಕ್ಕೇ ಬಂದು ನಿಂತಿವೆಯಲ್ಲವೇ?`,
        `ಒಂದು ನಿಮಿಷ ನಿಲ್ಲಿ... ನನ್ನ ಲೆಕ್ಕಾಚಾರಕ್ಕಿಂತ ಬೇರೆಯದೇ ಸತ್ಯ ಈ ಆಕಾಶದಲ್ಲಿ ಕಾಣುತ್ತಿದೆ!`,
        `${heroCueName(lang)}: ಮುಂಜಾನೆಯ ಕಿರಣದೊಳಗೆ ಈಗ ಎಲ್ಲ ಸಂದೇಹವೂ ಕರಗುತ್ತಿದೆ!`,
      ];
      const beatIdx = i % dramaticBeatsEn.length;
      const dramaticReframe =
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
      sc.pageA.heroOpeningLine = dramaticReframe;
    }

    if (
      textNgramOverlap(sc.pageA.heroOpeningLine, sc.pageB.deepeningLine) > 0.65 ||
      textNgramOverlap(sc.pageA.gurujiRevelationLine, sc.pageB.gurujiActionDialogue) > 0.65
    ) {
      sc.pageB.deepeningLine = pick7(
        {
          kn: `ಈಗ ಮುಂದಿನ ಹೆಜ್ಜೆ ಏನು — ${sc.pageB.parableTitle}?`,
          hi: `तो अब आगे की असली परीक्षा क्या सिखाती है — ${sc.pageB.parableTitle}?`,
          mr: `मग यातून पुढे कोणता व्यावहारिक मार्ग उघडतो?`,
          ta: `இதிலிருந்து அடுத்த கட்டத்திற்கு நாம் எடுக்கும் உறுதியான படி என்ன?`,
          te: `దీని వెనుక దాగి ఉన్న తదుపరి జీవన సూత్రం ఏమిటి?`,
          ml: `ഇതിനപ്പുറം അടുത്ത പ്രായോഗിക ചുവട് എന്താണ്?`,
          en: `Now push deeper — how do I turn this insight into action today?`,
        },
        lang
      );
      sc.pageB.gurujiActionDialogue = `${sc.sceneTitle}: ${sc.pageB.gurujiActionDialogue}`.slice(0, 140);
    }

    // 3. Enforce exact Scene Cliffhanger alignment into scenes[i + 1]
    if (i < scenes.length - 1) {
      const nextScene = scenes[i + 1]!;
      if (!checkCliffhangerLinksNextScene(sc.pageB.sceneCliffhanger, nextScene)) {
        const prefix = pick7(
          {
            kn: "ಮುಂದಿನ ದೃಶ್ಯ",
            hi: "अगला पड़ाव",
            mr: "पुढचे वळण",
            ta: "அடுத்த திருப்பம்",
            te: "తదుపరి మలుపు",
            ml: "അടുത്ത രംഗം",
            en: "Next",
          },
          lang
        );
        sc.pageB.sceneCliffhanger = `${prefix}: ${nextScene.sceneTitle} — ${sc.pageB.sceneCliffhanger}`.slice(0, 150);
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
      // Guarantee Hero/Guruji present when panels belong to dialogue beats
      const subs = new Set(p.featuredSubjects || []);
      if (p.heroEmotion && !subs.has("hero")) subs.add("hero");
      if (p.gurujiEmotion && !subs.has("guruji")) subs.add("guruji");
      if (subs.size === 0) subs.add("hero");
      p.featuredSubjects = Array.from(subs);
    }

    // 5. Enforce pure native script sanitization, fear-free framing, placeholder-name repair & role direction lock
    const polishStr = (val: string) => {
      const unfear = sanitizeFearMongeringText(val, lang);
      const renamed = validateAndRepairHeroName(unfear, heroFirstName, rawHeroName).repaired;
      return lang === "en" ? renamed : sanitizeIndicString(renamed, lang) || renamed;
    };

    sc.sceneTitle = polishStr(sc.sceneTitle);
    sc.actBannerLabel = polishStr(sc.actBannerLabel);
    sc.pageA.openingNarration = polishStr(sc.pageA.openingNarration);
    sc.pageA.heroOpeningLine = polishStr(sc.pageA.heroOpeningLine);
    sc.pageA.gurujiRevelationLine = polishStr(sc.pageA.gurujiRevelationLine);
    sc.pageA.twistReactionLine = polishStr(sc.pageA.twistReactionLine);
    sc.pageA.bridgeCaption = polishStr(sc.pageA.bridgeCaption);
    sc.pageB.deepeningLine = polishStr(sc.pageB.deepeningLine);
    sc.pageB.parableTitle = polishStr(sc.pageB.parableTitle);
    sc.pageB.parableNarration = polishStr(sc.pageB.parableNarration);
    sc.pageB.gurujiParableDialogue = polishStr(sc.pageB.gurujiParableDialogue);
    sc.pageB.actionStepNarration = polishStr(sc.pageB.actionStepNarration);
    sc.pageB.gurujiActionDialogue = polishStr(sc.pageB.gurujiActionDialogue);
    sc.pageB.closingTakeawayLine = polishStr(sc.pageB.closingTakeawayLine);
    sc.pageB.sceneCliffhanger = polishStr(sc.pageB.sceneCliffhanger);

    // Prevent Hero lines from delivering 2nd-person astrology predictions to Guruji
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageA.heroOpeningLine)) {
      sc.pageA.heroOpeningLine =
        lang === "kn"
          ? `${sc.sceneTitle}: ಇಂದಿನ ಕೆಲಸದ ಒತ್ತಡದ ನಡುವೆಯೂ ನನಗೆ ಸ್ಪಷ್ಟ ದಿಕ್ಕು ಬೇಕಾಗಿದೆ.`
          : `Amid today's steady workload around ${sc.sceneTitle}, what clear priority should guide my step?`;
    }
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageA.twistReactionLine)) {
      sc.pageA.twistReactionLine =
        lang === "kn"
          ? `ಈಗ ಅರ್ಥವಾಯಿತು—ಇದು ತಡೆಯಲ್ಲ, ನನ್ನ ಸ್ಥಿರತೆಗಾಗಿ ನಡೆಯುತ್ತಿರುವ ಪರೀಕ್ಷೆ!`
          : `Now I see it clearly—this discipline is building my lasting stability!`;
    }
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageB.deepeningLine)) {
      sc.pageB.deepeningLine =
        lang === "kn"
          ? `ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದಲೇ ನಾನು ಮಾಡಬೇಕಾದ ನಿಖರ ಕಾರ್ಯರೂಪದ ಹೆಜ್ಜೆ ಯಾವುದು ಗುರೂಜಿ?`
          : `What concrete daily habit starting tomorrow morning turns this insight into progress?`;
    }
    if (HERO_LECTURING_GURUJI_RX.test(sc.pageB.closingTakeawayLine)) {
      sc.pageB.closingTakeawayLine =
        lang === "kn"
          ? `ನಾಳೆಯಿಂದಲೇ ಶಿಸ್ತಿನ ಪಟ್ಟಿ ಹಾಗೂ ಶಾಂತ ಮನಃಸ್ಥಿತಿಯೊಂದಿಗೆ ಮುನ್ನಡೆಯುತ್ತೇನೆ!`
          : `Starting tomorrow with calm habits and written focus—my path is crystal clear!`;
    }

    // Ensure Guruji bubbles never echo the panel's narration verbatim
    if (textNgramOverlap(sc.pageA.gurujiRevelationLine, sc.pageA.openingNarration) >= 0.55) {
      sc.pageA.gurujiRevelationLine =
        lang === "kn"
          ? `${heroFirstName}, ${sc.sceneTitle} ಕುರಿತು ನಾಳೆಯಿಂದ ಲಿಖಿತ ಯೋಜನೆಯೊಂದಿಗೆ ಶಾಂತ ಹೆಜ್ಜೆ ಇಡು.`
          : `${heroFirstName}, meet this ${sc.sceneTitle} window with calm structure starting tomorrow.`;
    }
    if (textNgramOverlap(sc.pageB.gurujiActionDialogue, sc.pageB.actionStepNarration) >= 0.55) {
      sc.pageB.gurujiActionDialogue =
        lang === "kn"
          ? `${heroFirstName}, ದಿನಕ್ಕೆ ೧೦ ನಿಮಿಷದ ಶಾಂತ ನಡಿಗೆ ಹಾಗೂ ವಾರದ ೩ ಆದ್ಯತೆಗಳನ್ನು ಪಾಲಿಸು.`
          : `${heroFirstName}, anchor tomorrow with a written 3-priority check and a quiet 10-minute evening walk.`;
    }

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
  let brokenIndicFragmentCount = 0;
  let pageABDuplicateDialogueCount = 0;
  let formulaicQAOpeningsDetected = 0;
  let cliffhangerMismatchCount = 0;
  let emotionPolarityIssues = 0;
  let speakerPresenceIssues = 0;
  let foreignScriptLeaks = 0;
  let unlocalizedEnglishLeaks = 0;

  for (let i = 0; i < cloned.scenes.length; i += 1) {
    const sc = cloned.scenes[i]!;
    const aLines = [sc.pageA.heroOpeningLine, sc.pageA.gurujiRevelationLine, sc.pageA.twistReactionLine];
    const bLines = [
      sc.pageB.deepeningLine,
      sc.pageB.gurujiParableDialogue,
      sc.pageB.gurujiActionDialogue,
      sc.pageB.closingTakeawayLine,
    ];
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
