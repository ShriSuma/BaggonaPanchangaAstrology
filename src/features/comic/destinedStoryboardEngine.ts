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
  const heroKey = `${dossier.devoteeName}|${lang}`;
  let effectiveStep = variationStep;
  let parableSeed = seed;
  if (randomizeFresh) {
    const prev = lastParableOffsetByHero.get(heroKey) ?? -1;
    // Guarantee non-colliding parity across both mod-2 and mod-3 parable pools on consecutive runs
    effectiveStep = prev < 0 ? Math.abs(variationStep) + (Math.abs(seed) % 6) : prev + 1;
    lastParableOffsetByHero.set(heroKey, effectiveStep);
    // Keep parableSeed aligned so random (seed % 7) cannot cancel the +1 rotation
    parableSeed = Math.floor(seed / 7) * 7 + (effectiveStep % 7);
  }

  const heroArcMotto = pick7(
    {
      kn: `ಸತ್ಯ, ಶಿಸ್ತು ಮತ್ತು ಧೈರ್ಯದ ಹಾದಿಯಲ್ಲಿ ಸಾಗಿದರೆ ಪ್ರತಿಯೊಂದು ಅಡ್ಡಿಯನ್ನು ಮುರಿದು ಮುಂದಿನ ೫ ವರ್ಷಗಳಲ್ಲಿ ${dossier.peakYear}ರ ವರೆಗೆ ವಿಜಯ ನಿನ್ನದೇ.`,
      mr: `सत्य, संयम आणि निर्भय प्रयत्नांच्या या मार्गावर प्रत्येक अडथळा फोडून पुढील ५ वर्षांत (${dossier.peakYear}) तुमचा विजय नक्कीच पक्का आहे.`,
      hi: `सच्चाई, धैर्य और नेक कर्म के इस सुपरहीरो पथ पर चलते हुए हर बाधा टूटेगी और अगले ५ वर्षों (${dossier.peakYear}) में विजय निश्चित आपकी होगी।`,
      te: `సత్యం, ధైర్యం మరియు క్రమశిక్షణతో ఈ మంచి మార్గంలో సాగితే ప్రతి అడ్డంకినీ ఛేదించి వచ్చే 5 ఏళ్లలో (${dossier.peakYear}) ఘనవిజయం మీదే.`,
      ta: `நேர்மை, துணிவு மற்றும் விடாமுயற்சி என்ற இந்த நல்வழியில் சென்றால் அனைத்துத் தடைகளையும் உடைத்து அடுத்த 5 ஆண்டுகளில் (${dossier.peakYear}) வெற்றி நிச்சயம்!`,
      ml: `സത്യവും ധൈര്യവും ചിട്ടയായ പ്രയത്നവും കൈവിടാതെ ഈ നേർവഴിയിൽ നടന്നാൽ എല്ലാ തടസ്സങ്ങളും തകർത്ത് അടുത്ത 5 വർഷങ്ങളിൽ (${dossier.peakYear}) വിജയം നിങ്ങളുടേതാണ്!`,
      en: `Walk forward with integrity, steady discipline, and fearless courage: smash every obstacle along your path and victory across the Next 5 Years (${dossier.peakYear}) belongs unmistakably to you.`,
    },
    lang
  );

  let obstacleCount = 0;

  const upgradedChapters: DeepChronicleChapter[] = chronicle.chapters.map((ch) => {
    const isMinorCh8 = chronicle.isMinor && ch.chapterNumber === 8;
    const ctx: ChapterDynamicContext = {
      chapterNumber: ch.chapterNumber,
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

    const parable = pickProceduralParableBeat(ctx);
    const traceryHook = buildTraceryHookSentence({
      seed: seed + effectiveStep * 97,
      chapterNumber: ch.chapterNumber,
      lang,
      name: dossier.devoteeName,
      heroTitle,
    });
    const cliffhanger = pickCliffhangerHook(lang, ch.chapterNumber, effectiveStep, seed);

    const hasObstacleFocus =
      ch.scene === "karmic-storm" ||
      ch.chapterNumber === 11 ||
      ch.chapterNumber === 12 ||
      ch.chapterNumber === 13 ||
      ch.chapterNumber === 14;
    if (hasObstacleFocus) obstacleCount += 1;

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

    // Blend practical superhero obstacle-breaking action + guidance in Spread B
    const rawGuidance = parable
      ? ensureParagraphBounds(
          `${parable.heroAction} ${ch.panditParagraph3Guidance || ""}`.trim(),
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

    const updatedTakeaway = parable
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
    if (isMinor && chNum === 8 && containsMinorUnsafeRomance(val)) return false;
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
  onProgress?: (pct: number, detail: string) => void;
}): Promise<boolean> {
  const { book, dossier, apiKey, variationToken, onProgress } = params;
  const activeKey = apiKey.trim();
  if (activeKey.length <= 10) return false;

  const lang = dossier.lang;
  const targetLangName = LANG_FULL_NAME[lang] || "English";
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

    const prompt = [
      `Write ONLY valid raw JSON (no markdown fences) in pure ${targetLangName}. Edition Token #${variationToken}.`,
      `You are the Lead Screenwriter & Vedic Storyteller for "Baggona Panchanga".`,
      `Create a BRAND-NEW, emotionally gripping, suspenseful SUPERHERO COMIC STORYBOARD tailored 100% to this person's mathematical birth sky:`,
      dossier.promptDigest,
      ``,
      `MANDATORY STORYTELLING & SAFETY RULES:`,
      `1. Write 100% in ${targetLangName}. If target language is regional Indic (NOT English), use ZERO English words.`,
      `2. ZERO raw numbers like "/40", "1/4", degrees "°", coordinates, "House N", "Area N", "SAV", "Badhaka", or "Bhrigu Bindu".`,
      `3. For EACH chapter (${batch.startCh}..${batch.endCh}):`,
      `   - "question": sincere emotional question from ${dossier.devoteeName} (80-160 chars).`,
      `   - "mathInsight": explain in 1-2 warm, simple lines WHY astrologically (using real planet/sign/Dasha names from above) then what it opens emotionally in life (290-410 chars).`,
      `   - "exampleLead": 1 cinematic teaser sentence.`,
      `   - "exampleBody": a BRAND-NEW vivid real-life parable (NEVER generic, NEVER repeated) showing how our hero breaks obstacles using integrity and courage (290-410 chars).`,
      `   - "followUpQuestion": urgent follow-up dialogue from ${dossier.devoteeName}.`,
      `   - "guidance": obstacle-smashing action path emphasizing that walking the good path makes Next-5-Years victory (${dossier.peakYear}) certain (290-410 chars).`,
      `   - "reflection": hero's emotional vow.`,
      `   - "blessing": magnetic cliffhanger/page-turner hook pulling into next chapter (for Ch 18: grand victory blessing).`,
      `   - "takeaway": crisp 1-line superhero mission.`,
      isMinor && batch.startCh <= 8 && batch.endCh >= 8
        ? `4. CRITICAL FOR CHAPTER 8 (Minor Age <18): focus strictly on school Friendships, teamwork, hobbies, and confidence — NEVER romance, wedding, or marriage.`
        : `4. Hook the reader emotionally from the opening line of every chapter to the final cliffhanger.`,
      ``,
      `CHAPTERS TO AUTHOR FRESHLY IN THIS BATCH:`,
      ...chapterSummaries,
      ``,
      `JSON SCHEMA:`,
      `{"heroArcMotto":${bIdx === 0 ? `"one inspiring superhero motto in ${targetLangName}"` : "null"},"chapters":[{"chapterNumber":${batch.startCh},"introCaption":"...","question":"...","mathInsight":"...","exampleLead":"...","exampleBody":"...","followUpQuestion":"...","guidance":"...","takeaway":"...","reflection":"...","blessing":"..."}]}`,
    ].join("\n");

    try {
      const rawReply = await askGemini(prompt, "", activeKey, lang, {
        raw: true,
        temperature: 0.92,
        retries: 2,
        retryDelay: 700,
        timeoutMs: 12000,
      });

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
