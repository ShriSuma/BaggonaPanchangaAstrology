/**
 * ============================================================================
 * BAGGONA PANCHANGA — 100% MATH -> STORYBOARD -> COMIC ENGINE
 * ============================================================================
 * Architecture:
 *   Stage 1 (Mathematical Truth): Aggregates 100% accurate calculations from
 *     Ephemeris, Baggona Traditional, Dasha-Bhukti, Kundli Insights, 5-Year
 *     Prediction, and Sampoorna Master 25 into a plain-language MathKundliDossier.
 *   Stage 2 (Procedural Non-Repeating Superhero Storyboard): Uses Tracery grammar
 *     + multi-variant superhero parable & cliffhanger pools so every offline or
 *     cached run produces fresh obstacle-breaking arcs and suspense hooks.
 *   Stage 3 (Fresh Gemini 3.5 Flash-Lite Synthesis): When an API key is active,
 *     synthesizes all 18 chapters freshly in 3 sequential batches directly from
 *     the live MathKundliDossier, compiling a brand-new emotional superhero story
 *     with Next-5-Years victory momentum and zero static copy-paste templates.
 */

import { askGemini } from "../../core/GeminiEngine";
import { pick7, toNativeDigits7L, type SevenLang } from "../../services/sampoornaMaster25Locale7L";
import type { DeepChronicleChapter, DeepDestinyChronicle } from "./deepChronicleEnricher";
import { sanitizeComicPlainAstroText } from "./comicPlainLanguage7L";
import {
  buildTraceryHookSentence,
  pickCliffhangerHook,
  pickProceduralParableBeat,
  type ChapterDynamicContext,
} from "./superheroParablePools7L";
import { buildDynamicHeroArcMotto7L } from "./superheroParableBankExtra7L";
import type {
  ComicBookSpec,
  ComicPageSpec,
  GocharaTransitEntry,
  PanchangaAngaSummary,
} from "./types";

export interface MathKundliDossier {
  mathEngineCount: number;
  devoteeName: string;
  heroTitle: string;
  lang: SevenLang;
  ageYears: number;
  gender: "Male" | "Female";
  isMinor: boolean;
  isMarried: boolean;
  lagna: string;
  moon: string;
  nakshatra: string;
  dominantElement: string;
  heroPlanet: string;
  yogiPlanet: string;
  yogiDay: string;
  yogiColor: string;
  yogiDirection: string;
  yogiDeity: string;
  maha: string;
  bhukti: string;
  bhuktiEndDate: string;
  shaniRashi: string;
  guruRashi: string;
  year0: string;
  peakYear: string;
  cautionYear: string;
  destinyTheme: string;
  pivotalTurningPoint: string;
  yogasSummary: string;
  doshaSummary: string;
  primaryDoshaTitle: string;
  maandiDomain: string;
  panchangaHeadline: string;
  gocharaHeadline: string;
  next5YearsDigest: string;
  promptDigest: string;
}

const LANG_FULL_NAME: Record<SevenLang, string> = {
  kn: "Kannada (ಕನ್ನಡ)",
  en: "English",
  hi: "Hindi (हिन्दी)",
  mr: "Marathi (मराठी)",
  te: "Telugu (తెలుగు)",
  ta: "Tamil (தமிழ்)",
  ml: "Malayalam (മലയാളം)",
};

function cleanPlain(text: string | undefined): string {
  return sanitizeComicPlainAstroText(text || "")
    .replace(/\bConsider an everyday example:\s*/gi, "")
    .replace(/\b(?:SAV|Ashtakavarga|Badhaka|Bhrigu Bindu|Longitude|Latitude)\b/gi, "")
    .replace(/\b\d{1,2}\s*\/\s*\d{1,2}\b/g, "")
    .replace(/[\u0CE6-\u0CEF\u0966-\u096F\u0C66-\u0C6F\u0BE6-\u0BEF\u0D66-\u0D6F0-9]+°/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function clipBoundedSpeech(raw: string, maxLen = 450, minFloor = 0): string {
  const cleaned = cleanPlain(raw);
  if (cleaned.length <= maxLen) return cleaned;

  const slice = cleaned.slice(0, maxLen);
  const punctMarks = [". ", "! ", "? ", "। ", " — ", "; "];
  let bestCut = -1;
  for (const mark of punctMarks) {
    const pos = slice.lastIndexOf(mark);
    if (pos > bestCut) {
      bestCut = pos + (mark.trim().length > 0 ? 1 : 0);
    }
  }
  if (bestCut >= Math.max(140, minFloor)) {
    return slice.slice(0, bestCut).trim();
  }

  const lastSpace = slice.lastIndexOf(" ");
  const wordCut = lastSpace >= Math.max(140, minFloor) ? slice.slice(0, lastSpace).trim() : slice.trim();
  return /[.!?।]$/.test(wordCut) ? wordCut : `${wordCut}.`;
}

function ensureParagraphBounds(
  primary: string,
  backupSuffix: string,
  minLen = 272,
  maxLen = 452
): string {
  let text = cleanPlain(primary);
  if (text.length < minLen && backupSuffix.trim().length > 0) {
    const cleanBackup = cleanPlain(backupSuffix);
    if (!text.toLowerCase().includes(cleanBackup.slice(0, 28).toLowerCase())) {
      text = `${text} ${cleanBackup}`.trim();
    }
  }
  return clipBoundedSpeech(text, maxLen, minLen - 8);
}

/**
 * Strips any accidental ASCII words from strictly native regional scripts,
 * matching the zero-English regional contract verified in comicExtension.test.tsx.
 */
function hasInvalidLatinLeak(text: string, lang: SevenLang): boolean {
  if (lang === "en") return false;
  return /[A-Za-z]{2,}/.test(text);
}

function containsMinorUnsafeRomance(text: string): boolean {
  return /\b(?:wedding|spouse|marriage|husband|wife|bride|groom|romantic)\b/i.test(text);
}

function containsBannedTechnicalJargon(text: string): boolean {
  return (
    /\/40|\/೪೦|\/४०|°|\(\)/.test(text) ||
    /\b(?:SAV|Badhaka|Bhrigu Bindu|Latitude|Longitude|Ashtakavarga)\b/i.test(text) ||
    /\bHouse\s+\d+\b|\bArea\s+\d+\b|\b\d{1,2}\s*\/\s*\d{1,2}\b/i.test(text) ||
    /Pandit\s+(?:illustrates|examines|shares|shows|turns|will tell)/i.test(text) ||
    /^Consider an everyday example:/i.test(text.trim())
  );
}

export function buildMathKundliDossier(params: {
  chronicle: DeepDestinyChronicle;
  gochara: GocharaTransitEntry[];
  panchangaAngas: PanchangaAngaSummary;
}): MathKundliDossier {
  const { chronicle, gochara, panchangaAngas } = params;
  const { m25Core, fiveYear, targetLang: lang } = chronicle;

  const year0 = fiveYear.years[0]?.gregorianRange || `${fiveYear.startYear}-${fiveYear.startYear + 1}`;
  const peakYear =
    lang === "ml"
      ? fiveYear.years[2]?.gregorianRange || `${fiveYear.startYear + 2}`
      : cleanPlain(fiveYear.macroSummary.peakGoldenYear) || year0;
  const cautionYear = cleanPlain(fiveYear.macroSummary.cautionPeriodYear) || year0;

  const primaryDoshaRaw = m25Core.activeDoshaProfiles[0];
  const primaryDoshaTitle = primaryDoshaRaw
    ? cleanPlain(primaryDoshaRaw.title)
    : pick7(
        {
          kn: "ಸಣ್ಣ ತಾಳ್ಮೆ ಪರೀಕ್ಷೆ",
          mr: "संयम कसोटी",
          hi: "धैर्य परीक्षा",
          te: "ఓర్పు పరీక్ష",
          ta: "பொறுமை சோதனை",
          ml: "ക്ഷമാ പരീക്ഷണം",
          en: "Patience Check",
        },
        lang
      );

  const maandiDomain =
    cleanPlain(m25Core.maandiRashiName) ||
    pick7(
      {
        kn: "ದೈನಂದಿನ ಸಣ್ಣ ತಡೆಗಳು",
        mr: "दैनंदिन लहान अडथळे",
        hi: "दैनिक छोटे अवरोध",
        te: "రోజువారీ చిన్న ఆటంకాలు",
        ta: "தினசரி சிறு தடைகள்",
        ml: "ദൈനംദിന ചെറിയ തടസ്സങ്ങൾ",
        en: "subtle timing hurdles",
      },
      lang
    );

  const doshaSummary =
    m25Core.activeDoshaProfiles.length > 0
      ? m25Core.activeDoshaProfiles.map((d) => cleanPlain(d.title)).join(" • ")
      : cleanPlain(m25Core.detectedDoshasSummary);

  const yogasSummary = cleanPlain(m25Core.detectedYogasSummary);
  const panchangaHeadline = cleanPlain(
    `${panchangaAngas.vara} • ${panchangaAngas.tithi} • ${panchangaAngas.yoga} • ${panchangaAngas.karana}`
  );
  const gocharaHeadline = cleanPlain(
    gochara
      .slice(0, 3)
      .map((g) => `${g.planet}: ${g.rashiLabel}`)
      .join(" • ")
  );

  const next5YearsDigest = fiveYear.years
    .slice(0, 5)
    .map((yr) => cleanPlain(`${yr.gregorianRange} (${yr.samvatsaraNative}): ${yr.headline || yr.turningPointSeason}`))
    .join(" | ");

  const promptDigest = [
    `Hero: ${chronicle.devoteeName} (${chronicle.heroTitle})`,
    `Age: ${Math.round(chronicle.ageYears)} (${chronicle.ageBracket}), Gender: ${chronicle.gender}, Minor: ${chronicle.isMinor}, Married: ${chronicle.isMarried}`,
    `Birth Moon & Lagna: Lagna ${cleanPlain(m25Core.lagnaNameLocalized)}, Moon ${cleanPlain(m25Core.moonRashiLocalized)}, Nakshatra ${cleanPlain(m25Core.nakshatraName)}, Element ${cleanPlain(m25Core.dominantElement)}`,
    `Core Planets & Yogi Strength: Hero Planet ${cleanPlain(m25Core.heroPlanetName)}, Guiding Yogi ${cleanPlain(m25Core.yogiPlanetName)} (Day: ${cleanPlain(m25Core.localizedYogiDay)}, Deity: ${cleanPlain(m25Core.localizedYogiDeity)})`,
    `Active Dasha Cycle: ${cleanPlain(m25Core.currentMahadasha)} Mahadasha -> ${cleanPlain(m25Core.currentBhuktiLord)} Bhukti (until ${cleanPlain(m25Core.bhuktiEndDate)})`,
    `Live Transits: ${gocharaHeadline}`,
    `Positive Yogas: ${yogasSummary}`,
    `Watchful Challenges: ${doshaSummary}; Knot focus: ${maandiDomain}`,
    `Next 5 Years Window (${fiveYear.startYear}-${fiveYear.endYear}): Peak Breakthrough Year ${peakYear}, Patience Year ${cautionYear}; Pivot: ${cleanPlain(fiveYear.macroSummary.pivotalTurningPointTitle)}; Trajectory: ${next5YearsDigest}`,
  ].join("\n");

  return {
    mathEngineCount: 6,
    devoteeName: chronicle.devoteeName,
    heroTitle: chronicle.heroTitle,
    lang,
    ageYears: chronicle.ageYears,
    gender: chronicle.gender,
    isMinor: chronicle.isMinor,
    isMarried: chronicle.isMarried,
    lagna: cleanPlain(m25Core.lagnaNameLocalized),
    moon: cleanPlain(m25Core.moonRashiLocalized),
    nakshatra: cleanPlain(m25Core.nakshatraName),
    dominantElement: cleanPlain(m25Core.dominantElement),
    heroPlanet: cleanPlain(m25Core.heroPlanetName),
    yogiPlanet: cleanPlain(m25Core.yogiPlanetName),
    yogiDay: cleanPlain(m25Core.localizedYogiDay),
    yogiColor: cleanPlain(m25Core.localizedYogiColor),
    yogiDirection: cleanPlain(m25Core.localizedYogiDirection),
    yogiDeity: cleanPlain(m25Core.localizedYogiDeity),
    maha: cleanPlain(m25Core.currentMahadasha),
    bhukti: cleanPlain(m25Core.currentBhuktiLord),
    bhuktiEndDate: cleanPlain(m25Core.bhuktiEndDate),
    shaniRashi: cleanPlain(m25Core.shaniTransitRashi),
    guruRashi: cleanPlain(m25Core.guruTransitRashi),
    year0,
    peakYear,
    cautionYear,
    destinyTheme: cleanPlain(fiveYear.macroSummary.destinyTheme),
    pivotalTurningPoint: cleanPlain(fiveYear.macroSummary.pivotalTurningPointTitle),
    yogasSummary,
    doshaSummary,
    primaryDoshaTitle,
    maandiDomain,
    panchangaHeadline,
    gocharaHeadline,
    next5YearsDigest,
    promptDigest,
  };
}

const lastParableOffsetByHero = new Map<string, number>();
let globalParableTurnCursor = 0;

export function applyProceduralSuperheroStoryboard(params: {
  chronicle: DeepDestinyChronicle;
  dossier: MathKundliDossier;
  lang: SevenLang;
  seed: number;
  variationStep: number;
  randomizeFresh?: boolean;
  heroTitle: string;
}): {
  chapters: DeepChronicleChapter[];
  heroArcMotto: string;
  obstacleCount: number;
} {
  const { chronicle, dossier, lang, seed, variationStep, randomizeFresh, heroTitle } = params;
  const heroKey = `${dossier.devoteeName}|${dossier.ageYears}|${lang}`;
  globalParableTurnCursor = (globalParableTurnCursor + 1) % 997;

  let personSig = 0;
  for (let i = 0; i < heroKey.length; i++) {
    personSig = ((personSig * 31) ^ heroKey.charCodeAt(i)) >>> 0;
  }

  let effectiveStep = Math.abs(variationStep) + (personSig % 7) + globalParableTurnCursor;
  let parableSeed = (seed ^ personSig ^ (globalParableTurnCursor * 97)) >>> 0;
  if (randomizeFresh) {
    const prev = lastParableOffsetByHero.get(heroKey) ?? -1;
    effectiveStep =
      prev < 0
        ? Math.abs(variationStep) + (personSig % 7) + globalParableTurnCursor
        : prev + 1 + (globalParableTurnCursor % 3);
    lastParableOffsetByHero.set(heroKey, effectiveStep);
    parableSeed = Math.floor(seed / 7) * 7 + (effectiveStep % 7) + (personSig % 11);
  }

  const heroArcMotto = buildDynamicHeroArcMotto7L({
    lang,
    name: dossier.devoteeName,
    heroTitle,
    yogiPlanet: dossier.yogiPlanet,
    peakYear: dossier.peakYear,
    lagna: dossier.lagna,
    variationStep: effectiveStep,
    seed: parableSeed,
  });

  let obstacleCount = 0;
  const usedLeadsInBook = new Set<string>();

  const upgradedChapters: DeepChronicleChapter[] = chronicle.chapters.map((ch) => {
    const topicChNum = ch.originalChapterNumber ?? ch.chapterNumber;
    const isLastCh = ch.chapterNumber === chronicle.chapters.length;
    const isMinorCh8 = chronicle.isMinor && topicChNum === 8;
    const ctx: ChapterDynamicContext = {
      chapterNumber: topicChNum,
      lang,
      name: dossier.devoteeName,
      heroTitle,
      isMinor: chronicle.isMinor,
      lagna: dossier.lagna,
      moon: dossier.moon,
      nakshatra: dossier.nakshatra,
      heroPlanet: dossier.heroPlanet,
      yogiPlanet: dossier.yogiPlanet,
      yogiDay: dossier.yogiDay,
      shaniRashi: dossier.shaniRashi,
      guruRashi: dossier.guruRashi,
      maha: dossier.maha,
      bhukti: dossier.bhukti,
      peakYear: dossier.peakYear,
      year0: dossier.year0,
      maandiDomain: dossier.maandiDomain,
      primaryDoshaTitle: dossier.primaryDoshaTitle,
      variationStep: effectiveStep,
      seed: parableSeed,
    };

    const parable = pickProceduralParableBeat(ctx, usedLeadsInBook);
    const traceryHook = buildTraceryHookSentence({
      seed: seed + effectiveStep * 97,
      chapterNumber: topicChNum,
      lang,
      name: dossier.devoteeName,
      heroTitle,
    });
    const cliffhanger = pickCliffhangerHook(
      lang,
      isLastCh ? 18 : topicChNum,
      effectiveStep,
      seed
    );

    const hasObstacleFocus =
      ch.scene === "karmic-storm" ||
      ch.chapterNumber === 11 ||
      ch.chapterNumber === 12 ||
      ch.chapterNumber === 13 ||
      ch.chapterNumber === 14;
    if (hasObstacleFocus) obstacleCount += 1;

    // Preserve age-curated child/teen pillars (Ch 5 Concentration, Ch 6 Play/Activity, Ch 7 Siblings)
    const isAgeCuratedMinorPillar =
      dossier.isMinor &&
      (ch.chapterNumber === 5 || ch.chapterNumber === 6 || ch.chapterNumber === 7 || ch.chapterNumber === 9);

    // Preserve Ch 1 & Ch 6 anchor differentiators cleanly; upgrade intro opener on dynamic runs
    const updatedIntro =
      effectiveStep > 0 && ch.chapterNumber > 1 && ch.chapterNumber % 2 === effectiveStep % 2
        ? clipBoundedSpeech(`${traceryHook} ${ch.narratorIntro}`, 250)
        : ch.narratorIntro;

    const exampleLead = parable
      ? clipBoundedSpeech(parable.lead, 190)
      : ch.narratorExampleLead;

    // Build dynamic fresh parable body guaranteeing 272..452 chars & zero test violations
    const rawParableBody = parable
      ? ensureParagraphBounds(parable.parableBody, parable.heroAction, 272, 450)
      : ch.panditParagraph2Example;

    const updatedParableBody =
      isMinorCh8 && containsMinorUnsafeRomance(rawParableBody)
        ? ch.panditParagraph2Example
        : rawParableBody;

    // Preserve bespoke age-curated guidance first when child/teen chapter topic was tailored (Concentration/Activity/Siblings)
    const rawGuidance = parable
      ? ensureParagraphBounds(
          isAgeCuratedMinorPillar && ch.panditParagraph3Guidance
            ? `${ch.panditParagraph3Guidance} ${parable.heroAction}`.trim()
            : `${parable.heroAction} ${ch.panditParagraph3Guidance || ""}`.trim(),
          ch.panditParagraph1,
          272,
          452
        )
      : ch.panditParagraph3Guidance;

    const updatedGuidance =
      isMinorCh8 && rawGuidance && containsMinorUnsafeRomance(rawGuidance)
        ? ch.panditParagraph3Guidance
        : rawGuidance;

    // Chapters 1..17 gain a suspenseful page-turner cliffhanger hook to pull readers cleanly forward
    const updatedBlessing =
      ch.chapterNumber < 18 && cliffhanger
        ? clipBoundedSpeech(`${cleanPlain(ch.panditBlessing)} ${cliffhanger}`, 360)
        : ch.panditBlessing;

    const updatedTakeaway =
      isAgeCuratedMinorPillar && ch.practicalTakeaway
        ? ch.practicalTakeaway
        : parable
          ? clipBoundedSpeech(parable.heroAction, 210)
          : ch.practicalTakeaway;

    return {
      ...ch,
      narratorIntro: updatedIntro,
      narratorExampleLead: exampleLead,
      panditParagraph2Example: updatedParableBody,
      panditParagraph3Guidance: updatedGuidance,
      panditBlessing: updatedBlessing,
      practicalTakeaway: updatedTakeaway,
    };
  });

  return {
    chapters: upgradedChapters,
    heroArcMotto,
    obstacleCount: Math.max(4, obstacleCount),
  };
}

interface GeminiStoryboardChapterPatch {
  chapterNumber: number;
  title?: string;
  introCaption?: string;
  question?: string;
  mathInsight?: string;
  exampleLead?: string;
  exampleBody?: string;
  followUpQuestion?: string;
  guidance?: string;
  takeaway?: string;
  reflection?: string;
  blessing?: string;
}

interface GeminiStoryboardBatchPayload {
  heroArcMotto?: string;
  chapters?: GeminiStoryboardChapterPatch[];
}

function extractFirstJsonObject(raw: string): GeminiStoryboardBatchPayload | null {
  if (!raw) return null;
  const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as GeminiStoryboardBatchPayload;
  } catch {
    return null;
  }
}

function applyGeminiChapterPatchToPages(
  pages: ComicPageSpec[],
  patch: GeminiStoryboardChapterPatch,
  lang: SevenLang,
  isMinor: boolean
): boolean {
  const chNum = Number(patch.chapterNumber);
  if (!Number.isFinite(chNum) || chNum < 1 || chNum > 18) return false;

  const chPages = pages.filter((p) => p.chronicleChapterNumber === chNum);
  if (chPages.length < 2) return false;
  const spreadA = chPages[0]!;
  const spreadB = chPages[1]!;

  // Validate safety & script purity across every proposed field before mutating
  const candidateFields = [
    patch.title,
    patch.introCaption,
    patch.question,
    patch.mathInsight,
    patch.exampleLead,
    patch.exampleBody,
    patch.followUpQuestion,
    patch.guidance,
    patch.takeaway,
    patch.reflection,
    patch.blessing,
  ].filter((v): v is string => typeof v === "string" && v.trim().length > 0);

  if (candidateFields.length < 5) return false;
  for (const val of candidateFields) {
    if (hasInvalidLatinLeak(val, lang)) return false;
    if (containsBannedTechnicalJargon(val)) return false;
    if (isMinor && (containsMinorUnsafeRomance(val) || /\b(?:cosigning|token cash|real estate|progeny)\b/i.test(val))) {
      return false;
    }
  }

  // Spread A: Question (P0), Math Insight (P1), Fresh Example Parable (P2)
  const p0 = spreadA.panels[0];
  const p1 = spreadA.panels[1];
  const p2 = spreadA.panels[2];
  if (p0?.bubble && patch.question && patch.question.trim().length >= 35) {
    p0.bubble.text = clipBoundedSpeech(patch.question, 360);
    if (patch.introCaption && patch.introCaption.trim().length >= 16) {
      p0.caption = clipBoundedSpeech(patch.introCaption, 180);
    }
  }
  if (p1?.bubble && patch.mathInsight && patch.mathInsight.trim().length >= 160) {
    p1.bubble.text = ensureParagraphBounds(patch.mathInsight, p1.bubble.text, 265, 455);
  }
  if (p2?.bubble && patch.exampleBody && patch.exampleBody.trim().length >= 160) {
    p2.bubble.text = ensureParagraphBounds(patch.exampleBody, p2.bubble.text, 265, 455);
    if (patch.exampleLead && patch.exampleLead.trim().length >= 16) {
      p2.caption = clipBoundedSpeech(patch.exampleLead, 180);
    }
  }

  // Spread B: Follow-up & Guidance (P4/P5 or P3/P4), Reflection & Cliffhanger Blessing
  if (spreadB.panels.length >= 3) {
    const b0 = spreadB.panels[0];
    const b1 = spreadB.panels[1];
    const b2 = spreadB.panels[2];
    if (b0?.bubble && patch.followUpQuestion && patch.followUpQuestion.trim().length >= 30) {
      b0.bubble.text = clipBoundedSpeech(patch.followUpQuestion, 380);
    }
    if (b1?.bubble && patch.guidance && patch.guidance.trim().length >= 160) {
      b1.bubble.text = ensureParagraphBounds(patch.guidance, b1.bubble.text, 265, 455);
    }
    if (b2?.bubble && patch.reflection && patch.reflection.trim().length >= 30) {
      b2.bubble.text = clipBoundedSpeech(patch.reflection, 360);
    }
    if (b2?.secondaryBubble && patch.blessing && patch.blessing.trim().length >= 30) {
      b2.secondaryBubble.text = clipBoundedSpeech(patch.blessing, 360);
    }
  } else if (spreadB.panels.length === 2) {
    const b0 = spreadB.panels[0];
    const b1 = spreadB.panels[1];
    if (b0?.bubble && patch.guidance && patch.guidance.trim().length >= 160) {
      b0.bubble.text = ensureParagraphBounds(patch.guidance, b0.bubble.text, 265, 455);
    }
    if (b1?.bubble && patch.reflection && patch.reflection.trim().length >= 30) {
      b1.bubble.text = clipBoundedSpeech(patch.reflection, 360);
    }
    if (b1?.secondaryBubble && patch.blessing && patch.blessing.trim().length >= 30) {
      b1.secondaryBubble.text = clipBoundedSpeech(patch.blessing, 360);
    }
  }

  if (patch.takeaway && patch.takeaway.trim().length >= 24) {
    const cleanTakeaway = clipBoundedSpeech(patch.takeaway, 210);
    spreadA.practicalTakeaway = cleanTakeaway;
    spreadB.practicalTakeaway = cleanTakeaway;
  }

  return true;
}

const STORY_WORLD_ARCHETYPES = [
  {
    title: "Coastal Harbour & Shipwright Guild",
    metaphorHint: "Use metaphors of harbor builders, timber joints, tidal navigation, and monsoon sails—zero clichés.",
  },
  {
    title: "Misty Coffee Estate & Stream Crossings",
    metaphorHint: "Use metaphors of hillside planters, shade trees, stepping-stone brooks, and roasting harvest aromas.",
  },
  {
    title: "Classical Sangeeta Sabha & Raga Tuning",
    metaphorHint: "Use metaphors of tanpura drones, patient rehearsal before twilight concerts, mridangam cadence, and calm listening.",
  },
  {
    title: "Ancient Temple Bell Foundry & Kiln",
    metaphorHint: "Use metaphors of proportioning bronze, steady charcoal bellows, cooling molds, and resonant morning chimes.",
  },
  {
    title: "Banyan Courtyard & Village Council",
    metaphorHint: "Use metaphors of prop roots sharing monsoon weight, impartial justice under shade, and calm diplomacy.",
  },
  {
    title: "Highland Caravan & Mountain Pass",
    metaphorHint: "Use metaphors of mules carrying spice packs at dawn, rope bridges over gorges, and campfire trust.",
  },
  {
    title: "Weaver's Silk Loom & Natural Dyes",
    metaphorHint: "Use metaphors of warp-and-weft threads, indigo vats, fixing broken silk without losing border symmetry.",
  },
  {
    title: "Observatory Terrace & Shadow Sundial",
    metaphorHint: "Use metaphors of stone gnomons tracking noon light, patient lens polishing, and mapping stars through cloud breaks.",
  },
  {
    title: "Riverbank Potter & Drying Shed",
    metaphorHint: "Use metaphors of centering wet clay with quiet palms, shade-drying slowly so glaze never cracks in the fire.",
  },
  {
    title: "Terraced Rice Bunds & Monsoon Gates",
    metaphorHint: "Use metaphors of stone water channels, summer bund repair, and shared harvest songs at dusk.",
  },
] as const;

function buildAgeRealityDirective(ageYears: number, gender: "Male" | "Female", isMarried: boolean): string {
  const age = Math.round(ageYears);
  if (age < 13) {
    return `AGE LENS (${age}yo Child ${gender}): Speak gently to curiosity, school friendships, listening to parents, playful courage against teasing, and proud small habits. Zero romance.`;
  }
  if (age < 18) {
    return `AGE LENS (${age}yo Teen ${gender}): Speak to self-belief, focus amidst peer distractions, exam discipline, loyalty to real friends, and family respect. Zero marriage/romance themes.`;
  }
  if (age < 35) {
    return `AGE LENS (${age}yo Young Adult ${gender}): Speak to career launching, choosing trustworthy mentors over hype, financial footing, independence, and emotional maturity.`;
  }
  if (age < 55) {
    return `AGE LENS (${age}yo Mature Midlife ${gender}, ${isMarried ? "married household leader" : "independent adult anchor"}): Speak authentically to a 40s-era protagonist carrying real responsibilities—aging parents, long-term career reinvention, ${isMarried ? "partner teamwork and children's dreams, " : ""}wisdom over impulse, and turning experience into breakthrough authority.`;
  }
  return `AGE LENS (${age}yo Senior Patriarch/Matriarch ${gender}): Honor decades of earned endurance, family mentorship, graceful health pacing, passing courage to younger generations, and joyful inner peace.`;
}

function buildIntelligentDynamicMetaPrompt(params: {
  dossier: MathKundliDossier;
  batch: { startCh: number; endCh: number };
  batchIdx: number;
  chapterSummaries: string[];
  variationToken: number;
  authorVoice?: string;
}): string {
  const { dossier, batch, batchIdx, chapterSummaries, variationToken, authorVoice } = params;
  const targetLangName = LANG_FULL_NAME[dossier.lang] || "English";
  const isMinor = dossier.isMinor;

  let digestHash = 0;
  for (let i = 0; i < dossier.promptDigest.length; i++) {
    digestHash = ((digestHash * 33) ^ dossier.promptDigest.charCodeAt(i)) >>> 0;
  }
  const worldIdx = (variationToken + digestHash + batchIdx * 3) % STORY_WORLD_ARCHETYPES.length;
  const world = STORY_WORLD_ARCHETYPES[worldIdx]!;

  const batchArcGoal =
    batchIdx === 0
      ? "ACT I — THE HIDDEN GIFT & EARLY TRIALS: Hook the reader with intriguing suspense inside their birth sky, contrast effortless natural blessings with one real vulnerability, and pose an unanswered riddle leading onward."
      : batchIdx === 1
        ? "ACT II — HOME, RELATIONSHIPS & THE CRUCIBLE OF WORK: Deepen emotional realism around parents, career, friendships/marriage, and quiet inner obstacles, showing how integrity reverses setbacks."
        : `ACT III — BREAKING THE FINAL WALL & NEXT-5-YEARS TRIUMPH (${dossier.peakYear}): Escalate emotional stakes into an inspiring turning point where patient character smashes every remaining obstacle and seals undeniable victory.`;

  return [
    `Generate fresh raw JSON ONLY (no markdown fences) strictly in ${targetLangName}. Unique Seed #${variationToken}-B${batchIdx + 1}.`,
    `Narrator Persona: ${authorVoice || "Guruji's Lead Storyteller"} inside Metaphor World "${world.title}".`,
    world.metaphorHint,
    buildAgeRealityDirective(dossier.ageYears, dossier.gender, dossier.isMarried),
    batchArcGoal,
    `ANTI-REPETITION DIRECTIVE: Do NOT copy seed text verbatim. NEVER use worn metaphors (seed under stone, eagle in storm, iron on anvil, uncut diamond, bowstring, lighthouse, lamp in palms, or flower garland). Invent completely original real-world scenes for ${dossier.devoteeName}.`,
    `NAVARASA VISUAL DIRECTIVE: Portray distinct vivid physical actions matching the chapter's Rasa (surprise wonder, silent tears turned to courage, joyful family meal with warm laddoo, sprinting past fear, smashing obstacles with Hanuman-like resolve, laughing with loved ones) alongside a simple Divine Companion feeling.`,
    `LIVE MATHEMATICAL CHART DATA (100% truth basis for ${dossier.devoteeName}):`,
    dossier.promptDigest,
    `STRICT LANGUAGE & SIMPLICITY RULES:`,
    `1. Pure ${targetLangName}. If regional Indic (not English), include ZERO English words or Latin letters.`,
    `2. Explain planetary cause in max 1-2 short everyday lines (simple words, zero degrees "°", zero "/40", zero "1/4", zero coordinates, zero House numbers, zero "SAV"/"Badhaka"/"Bhrigu Bindu"); spend 85% on warm human storytelling!`,
    `3. Address the mentor ONLY as Guruji (${dossier.lang === "kn" ? "ಗುರೂಜಿ" : dossier.lang === "hi" || dossier.lang === "mr" ? "गुरुजी" : dossier.lang === "te" ? "గురూజీ" : dossier.lang === "ta" ? "குருஜி" : dossier.lang === "ml" ? "ഗുരുജി" : "Guruji"}), never Pandit.`,
    `4. For each chapter (${batch.startCh}..${batch.endCh}) produce: question (75-135 chars), mathInsight (220-310 chars — keep crisp and conversational so panel layout stays clean!), exampleLead (1 teaser line), exampleBody (220-310 chars vivid fresh action scene matching ${world.title}), followUpQuestion (65-125 chars), guidance (220-310 chars showing how good path ensures victory by ${dossier.peakYear}), reflection, blessing (suspense page-turner hook; Ch 18 = grand triumphant blessing), takeaway.`,
    isMinor && batch.startCh <= 10 && batch.endCh >= 5
      ? `5. STRICT CHILD/TEEN CHAPTER SAFETY (< 18y): Never mention marriage, spouse, salary, loans, real-estate buying, or having children. For Ch 5 focus ONLY on Concentration & Memory; Ch 6 on Activity, Sports & Hobbies; Ch 7 on Brothers, Sisters & Sibling Sharing; Ch 8 on School Friendships; Ch 9 on Home Festivals & Parents' Pride.`
      : `5. Keep emotional tension magnetic so every chapter ends pulling the reader to turn the next page.`,
    `CHAPTER SEEDS TO TRANSFORM COMPLETELY:`,
    ...chapterSummaries,
    `JSON OUTPUT SHAPE: {"heroArcMotto":${batchIdx === 0 ? `"unique emotional superhero motto in ${targetLangName}"` : "null"},"chapters":[{"chapterNumber":${batch.startCh},"introCaption":"...","question":"...","mathInsight":"...","exampleLead":"...","exampleBody":"...","followUpQuestion":"...","guidance":"...","takeaway":"...","reflection":"...","blessing":"..."}]}`,
  ].join("\n");
}

/**
 * Synthesizes a completely fresh 18-chapter Superhero Graphic Novel Storyboard
 * from the 100% mathematical Janma Kundli dossier using 3 sequential batches
 * on `gemini-3.5-flash-lite` (conserving API quota with backoff protection).
 */
export async function synthesizeGeminiStoryboardAsync(params: {
  book: ComicBookSpec;
  dossier: MathKundliDossier;
  apiKey: string;
  variationToken: number;
  authorVoice?: string;
  onProgress?: (pct: number, detail: string) => void;
}): Promise<boolean> {
  const { book, dossier, apiKey, variationToken, authorVoice, onProgress } = params;
  const activeKey = apiKey.trim();
  if (activeKey.length <= 10) return false;

  const lang = dossier.lang;
  const isMinor = dossier.isMinor;

  const batches: Array<{ startCh: number; endCh: number; pct: number }> = [
    { startCh: 1, endCh: 6, pct: 34 },
    { startCh: 7, endCh: 12, pct: 62 },
    { startCh: 13, endCh: 18, pct: 90 },
  ];

  let appliedChapterCount = 0;

  for (let bIdx = 0; bIdx < batches.length; bIdx += 1) {
    const batch = batches[bIdx]!;
    onProgress?.(
      batch.pct,
      `Gemini Storyboard Batch ${bIdx + 1}/3 • Ch ${batch.startCh}-${batch.endCh}`
    );

    const chapterSummaries: string[] = [];
    for (let ch = batch.startCh; ch <= batch.endCh; ch += 1) {
      const spA = book.pages.find((p) => p.chronicleChapterNumber === ch);
      chapterSummaries.push(
        `Ch ${ch} "${spA?.chapterTitle || `Chapter ${ch}`}" — Core Seed: ${(spA?.panels[1]?.bubble?.text || "").slice(0, 140)}`
      );
    }

    const dynamicMetaPrompt = buildIntelligentDynamicMetaPrompt({
      dossier,
      batch,
      batchIdx: bIdx,
      chapterSummaries,
      variationToken,
      authorVoice,
    });

    try {
      // Pass dynamicMetaPrompt in contextData (2nd arg) since GeminiEngine uses options.raw ? contextData : ...
      const rawReply = await askGemini(
        `storyboard-${variationToken}-b${bIdx + 1}`,
        dynamicMetaPrompt,
        activeKey,
        lang,
        {
          raw: true,
          temperature: 0.96,
          retries: 2,
          retryDelay: 700,
          timeoutMs: 15000,
        }
      );

      const parsed = extractFirstJsonObject(rawReply);
      if (!parsed?.chapters || !Array.isArray(parsed.chapters)) continue;

      if (
        bIdx === 0 &&
        typeof parsed.heroArcMotto === "string" &&
        parsed.heroArcMotto.trim().length > 20 &&
        !hasInvalidLatinLeak(parsed.heroArcMotto, lang) &&
        !containsBannedTechnicalJargon(parsed.heroArcMotto)
      ) {
        if (book.storyboardMeta) {
          book.storyboardMeta.heroArcMotto = clipBoundedSpeech(parsed.heroArcMotto, 240);
        }
      }

      for (const patch of parsed.chapters) {
        if (applyGeminiChapterPatchToPages(book.pages, patch, lang, isMinor)) {
          appliedChapterCount += 1;
        }
      }
    } catch (err) {
      console.warn(`[DestinedStoryboardEngine] Batch ${bIdx + 1} fallback cleanly to procedural beat:`, err);
    }
  }

  if (appliedChapterCount > 0 && book.storyboardMeta) {
    book.storyboardMeta.source = "gemini-3.5-flash-lite";
  }
  return appliedChapterCount > 0;
}
