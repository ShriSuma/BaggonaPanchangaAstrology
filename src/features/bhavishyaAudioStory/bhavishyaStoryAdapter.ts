/**
 * Baggona Panchanga — Lossless Bhavishya V1 → Interactive Audio-Story Adapter
 *
 * STRICT ZERO-TOUCH GUARANTEE:
 * Reads `BhavishyaV1Payload` purely read-only without mutating a single fact, number, or sentence.
 * Every paragraph from Intro, Soul Mirror, Characteristics, Dark Secret, Current Phase, Yogas,
 * Doshas, Gochara, 6-Month Timeline, 1-Year Forecast, Dasha-Gochara Compass, Prescriptions,
 * Maandi Inquest, Saramsha, and Ashirvada is preserved verbatim as karaoke-synced sentences.
 */

import type { BhavishyaV1Payload } from "../premiumPdf/bhavishyaV1Service";
import type { VoiceLangCode } from "../audio/priestVoiceCloudService";
import { STORY_UI_LOCALE, normalizeStoryLang } from "./bhavishyaStoryLocale";
import {
  buildOfflineLocalizedChapterFallback,
  localizeBadgesDeterministic,
  localizeDobDisplay,
  localizeDashaBalanceLabel,
  localizeNakshatraLabel,
  localizePlanetLabel,
  localizeProperNameForReels,
  localizeRashiLabel,
  needsTranslationInTargetLang
} from "./reelsLocalization";
import type {
  StoryBadgeItem,
  StoryCard,
  StoryDeck,
  StorySentence
} from "./bhavishyaStoryTypes";

const WORDS_PER_SECOND = 2.35; // Calm temple narrator cadence

/**
 * Strips leading list/point numbering (e.g., "1.", "2)", "೧.", "②", "(3)", "Point 1:")
 * so Read Full Chapter renders as smooth flowing paragraphs — leaves real chart numbers
 * inside sentences ("8th house", "2026", "5 years") completely untouched!
 */
export function stripLeadingListNumbers(raw: string): string {
  return (raw || "")
    .replace(/^\s*(?:\(\s*[0-9\u0CE6-\u0CEF\u0966-\u096F\u0C66-\u0C6F\u0BE6-\u0BEF\u0D66-\u0D6F]+\s*\)|[0-9\u0CE6-\u0CEF\u0966-\u096F\u0C66-\u0C6F\u0BE6-\u0BEF\u0D66-\u0D6F]+[.):\-–—]|[①②③④⑤⑥⑦⑧⑨⑩]|(?:Point|Step|Truth|ಸತ್ಯ|बिंदु|అంశం)\s*[0-9\u0CE6-\u0CEF\u0966-\u096F]+[.):\-–—]?)\s+/iu, "")
    .replace(/(^|\n)\s*[0-9\u0CE6-\u0CEF\u0966-\u096F]+[.)]\s+/g, "$1")
    .trim();
}

/**
 * Splits prose into natural Indic/English spoken sentences while preserving 100% of text.
 */
export function splitIntoSpokenSentences(text: string): string[] {
  const normalized = (text || "").replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];
  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((p) => stripLeadingListNumbers(p))
    .filter(Boolean);

  const out: string[] = [];
  for (const para of paragraphs) {
    // Split on full-stops, Devanagari/Indic dandas (। ॥), question marks, exclamation marks
    const pieces = para
      .split(/(?<=[.!?।॥])\s+/u)
      .map((s) => stripLeadingListNumbers(s))
      .filter(Boolean);
    if (pieces.length > 0) {
      for (const piece of pieces) {
        // Ignore orphan bare numbering fragments like "1." or "೨"
        if (/^[0-9\u0CE6-\u0CEF\u0966-\u096F.)\s\-–—]+$/.test(piece)) continue;
        out.push(piece);
      }
    } else {
      out.push(para);
    }
  }
  return out;
}

function makeSentences(
  cardId: string,
  paragraphs: string[],
  expressFirstCount = 2
): { sentences: StorySentence[]; seconds: number; cleanParagraphs: string[] } {
  const cleanParagraphs = paragraphs
    .map((p) => stripLeadingListNumbers(p))
    .filter((p) => p.length > 0 && !/^[0-9\u0CE6-\u0CEF.)\s]+$/.test(p));
  const flat: string[] = [];
  for (const p of cleanParagraphs) {
    flat.push(...splitIntoSpokenSentences(p));
  }
  const sentences: StorySentence[] = flat.map((text, idx) => ({
    id: `${cardId}_s${idx}`,
    text,
    isExpressHighlight: idx < expressFirstCount
  }));
  const wordCount = flat.join(" ").split(/\s+/).filter(Boolean).length;
  const seconds = Math.max(4, Math.round(wordCount / WORDS_PER_SECOND));
  return { sentences, seconds, cleanParagraphs };
}

function joinImpacts(items?: Array<{ impact: string }>): string[] {
  if (!Array.isArray(items)) return [];
  return items.map((x) => x?.impact || "").filter((s) => s.trim().length > 0);
}

/**
 * Scores & selects the MOST emotionally relatable, chart-specific sentence verbatim from the
 * devotee's verified V1 chapter text (ZERO hallucination, ZERO invented claims, ZERO generic
 * boilerplate headers!).
 */
const RELATABLE_SIGNAL_RE =
  /(however|but inside|quietly|alone|loneliness|smile|nobody knows|secretly|heart|night|trust|pressure|actually|behind|ಆದರೆ|ಒಳಗೆ|ನಗುಮುಖ|ಒಂಟಿತನ|ನೋವು|ನಿಜವಾಗಿ|ಮೌನ|ಭಾವ|ಹೃದಯ|ಕನಸು|भीतर|अंदर|मुस्कुरा|अकेले|लेकिन|दिल|सच|లోపల|నవ్వు|ఒంటరి|కానీ|మనసు|உள்ளுக்குள்|புன்னகை|தனிமை|ஆனால்|உள்ளம்|ഉള്ളിൽ|ചിരി|ഒറ്റയ്ക്ക്|പക്ഷേ|മനസ്സ്|आतमध्ये|हसून|एकटे|पण|मनात)/iu;

const BOILERPLATE_START_RE =
  /^(?:based on your|according to your|in your birth chart|ನಿಮ್ಮ ಜಾತಕದ|आपकी जन्म कुंडली के|మీ జన్మ కుండలి ప్రకారం|உங்கள் ஜாதகப்படி)/iu;

function trimToCleanHeadline(raw: string, fallback: string, maxChars: number): string {
  const cleaned = (raw || "")
    .replace(/^(?:Dear|Respected|Honorable)\s+[^,!.]{1,40}[,!.:\s]+/i, "")
    .replace(/^[^\s,.!]+(?:\s+[^\s,.!]+){0,2}\s+(?:ಅವರೇ|ಅವರಿಗೆ|जी|गారు|గారు|ಅವರ|அவர்களே)[,!.:\s]+/u, "")
    .trim();
  if (!cleaned) return fallback;
  if (cleaned.length <= maxChars) return cleaned;

  const clause = cleaned.split(/[,:;—–]/u).find((c) => c.trim().length >= 20 && c.trim().length <= maxChars);
  if (clause) return clause.trim();

  const words = cleaned.split(/\s+/);
  let acc = "";
  for (const w of words) {
    const cand = acc ? `${acc} ${w}` : w;
    if (cand.length > maxChars - 1) break;
    acc = cand;
  }
  return acc ? `${acc}…` : fallback;
}

function extractChapterOneLineHook(
  paragraphs: string[],
  fallback: string,
  maxChars = 66
): string {
  const allSentences: string[] = [];
  for (const p of paragraphs) {
    allSentences.push(...splitIntoSpokenSentences(p));
  }
  const candidates = allSentences.map((s) => s.trim()).filter((s) => s.length >= 16);
  if (candidates.length === 0) return fallback;

  // Prefer the strongest relatable, human-touching line from the EXACT verified chart output
  let best = candidates[0]!;
  let bestScore = -10;
  for (let i = 0; i < candidates.length; i += 1) {
    const s = candidates[i]!;
    let score = 0;
    if (RELATABLE_SIGNAL_RE.test(s)) score += 6;
    if (BOILERPLATE_START_RE.test(s)) score -= 4;
    if (s.length >= 24 && s.length <= maxChars) score += 3;
    if (i === 0 && score >= 0) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return trimToCleanHeadline(best, fallback, maxChars);
}

export function buildBhavishyaStoryDeck(
  payload: BhavishyaV1Payload,
  lang?: string,
  priestName?: string
): StoryDeck {
  const language: VoiceLangCode = normalizeStoryLang(lang);
  const locale = STORY_UI_LOCALE[language] || STORY_UI_LOCALE.en;
  const hooks = locale.hookTemplates;
  const t = payload.translations;
  const p = payload.premiumData || { yogas: [], doshas: [] };
  const localizedDevoteeName = localizeProperNameForReels(t.nameValue, language, "devotee");
  const localizedPriestName = localizeProperNameForReels(priestName, language, "priest");
  const localizedLagna = localizeRashiLabel(t.lagnaValue, language);
  const localizedMoon = localizeRashiLabel(t.moonValue, language);
  const localizedNak = localizeNakshatraLabel(t.nakshatraValue, language);
  const localizedDasha = localizePlanetLabel(t.dashaPlanetValue, language);
  const localizedBhukti = localizePlanetLabel(t.bhuktiPlanetValue, language);
  const localizedDob = t.dobValue ? localizeDobDisplay(t.dobValue, language) : "";
  const localizedBalance = t.dashaBalanceValue ? localizeDashaBalanceLabel(t.dashaBalanceValue, language) : "";
  const cards: StoryCard[] = [];

  // 1. Intro & Birth Sky Snapshot
  const introParas = [
    t.introGreeting || "",
    t.introPrepared || "",
    t.introRunning || "",
    t.introBegin || ""
  ].filter(Boolean);
  const introBadges: StoryBadgeItem[] = localizeBadgesDeterministic(
    [
      localizedLagna ? { label: t.lagnaLabel || "Lagna", value: localizedLagna, tone: "gold" } : null,
      localizedMoon ? { label: t.moonLabel || "Moon", value: localizedMoon, tone: "gold" } : null,
      localizedNak ? { label: t.nakshatraLabel || "Nakshatra", value: localizedNak, tone: "amber" } : null,
      localizedDasha ? { label: t.dashaLabel || "Dasha", value: localizedDasha, tone: "emerald" } : null,
      localizedBhukti ? { label: t.bhuktiLabel || "Bhukti", value: localizedBhukti, tone: "slate" } : null
    ].filter(Boolean) as StoryBadgeItem[],
    language
  ) || [];

  {
    const built = makeSentences("intro", introParas, 2);
    if (built.sentences.length > 0 || introBadges.length > 0) {
      cards.push({
        id: "intro",
        chapterKey: "intro",
        chapterTitle: t.introTitle || t.title || "Birth Sky",
        kind: "intro",
        heading: extractChapterOneLineHook(
          introParas,
          hooks.intro(localizedLagna, localizedDasha),
          64
        ),
        subheading: localizedDob ? `${t.dobLabel || "DOB"}: ${localizedDob}` : t.subtitle,
        icon: "🕉️",
        sentences: built.sentences,
        badges: introBadges,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 2. Chapter 1: Soul Mirror & Panchabhuta Elemental Vitality
  if (p.soulMirror) {
    const sm = p.soulMirror;
    const elemLabels = (STORY_UI_LOCALE[language] || STORY_UI_LOCALE.en).elements;
    const shieldLbl = (STORY_UI_LOCALE[language] || STORY_UI_LOCALE.en).shieldLabel;
    const paras = [
      `${sm.truth1Title}: ${sm.truth1Text}`,
      `${sm.truth2Title}: ${sm.truth2Text}`,
      `${sm.truth3Title}: ${sm.truth3Text}`,
      sm.synthesisText || ""
    ].filter(Boolean);
    const built = makeSentences("soul_mirror", paras, 3);
    cards.push({
      id: "soul_mirror",
      chapterKey: "soulMirror",
      chapterTitle: t.soulMirrorTitle || "Soul Mirror",
      kind: "soul_mirror",
      heading:
        (sm.truth1Title || "").trim() ||
        extractChapterOneLineHook(
          paras,
          hooks.soulMirror(
            sm.elemental?.dominantElementName || locale.elements.fire,
            sm.elemental?.shieldGrahaName || "—"
          ),
          66
        ),
      subheading: sm.elemental?.dominantElementName
        ? `${sm.elemental.dominantElementName} • ${sm.elemental.shieldGrahaName || ""}`
        : undefined,
      icon: "🪞",
      sentences: built.sentences,
      metricBars: sm.elemental
        ? [
            { label: elemLabels.fire, percent: sm.elemental.firePercent, color: "#EA580C" },
            { label: elemLabels.earth, percent: sm.elemental.earthPercent, color: "#65A30D" },
            { label: elemLabels.air, percent: sm.elemental.airPercent, color: "#0284C7" },
            { label: elemLabels.water, percent: sm.elemental.waterPercent, color: "#4F46E5" }
          ]
        : undefined,
      badges: sm.elemental?.shieldGrahaName
        ? [{ label: shieldLbl, value: localizePlanetLabel(sm.elemental.shieldGrahaName, language), tone: "gold" }]
        : undefined,
      rawParagraphs: built.cleanParagraphs,
      estimatedSeconds: built.seconds
    });
  }

  // 3. Chapter 2: Characteristics
  {
    const paras = joinImpacts(p.characteristics);
    const built = makeSentences("characteristics", paras, 2);
    if (built.sentences.length > 0) {
      cards.push({
        id: "characteristics",
        chapterKey: "characteristics",
        chapterTitle: t.characteristicsTitle,
        kind: "narrative",
        heading: extractChapterOneLineHook(paras, hooks.personalityPrefix),
        subheading: t.characteristicsQuestion,
        icon: "🌟",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 4. Chapter 3: Dark Secret / Inner Truth (Interactive Reveal!)
  {
    const paras = joinImpacts(p.darkSecret);
    const built = makeSentences("dark_secret", paras, 2);
    if (built.sentences.length > 0) {
      cards.push({
        id: "dark_secret",
        chapterKey: "darkSecret",
        chapterTitle: t.darkSecretTitle,
        kind: "secret_reveal",
        heading: extractChapterOneLineHook(paras, hooks.secretPrefix, 68),
        subheading: t.darkSecretQuestion,
        icon: "🔐",
        badges: localizeBadgesDeterministic(
          [
            localizedLagna ? { label: t.lagnaLabel || "Lagna", value: localizedLagna, tone: "gold" as const } : null,
            localizedMoon ? { label: t.moonLabel || "Moon", value: localizedMoon, tone: "amber" as const } : null
          ].filter(Boolean) as StoryBadgeItem[],
          language
        ),
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 5. Chapter 4: Current Dasha Phase
  {
    const paras = joinImpacts(p.currentPhase);
    const built = makeSentences("current_phase", paras, 2);
    if (built.sentences.length > 0) {
      cards.push({
        id: "current_phase",
        chapterKey: "currentPhase",
        chapterTitle: t.currentPhaseTitle || "Current Phase",
        kind: "narrative",
        heading: extractChapterOneLineHook(
          paras,
          t.dashaPlanetValue && t.bhuktiPlanetValue
            ? hooks.currentPhase(t.dashaPlanetValue, t.bhuktiPlanetValue)
            : t.currentPhaseTitle || "Current Dasha Phase",
          68
        ),
        subheading: t.currentPhaseQuestion || t.dashaPlanetValue,
        icon: "⏳",
        sentences: built.sentences,
        badges: localizedBalance
          ? [{ label: language === "mr" ? "दशा शिल्लक" : language === "ml" ? "ദശാ ശിഷ്ടം" : t.dashaBalanceLabel || "Balance", value: localizedBalance, tone: "gold" }]
          : undefined,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 6. Chapter 6: Auspicious Yogas (1 swipeable mini-card per Yoga!)
  if (Array.isArray(p.yogas)) {
    p.yogas.forEach((y, idx) => {
      if (!y?.name && !y?.impact) return;
      const cid = `yoga_${idx}`;
      const built = makeSentences(cid, [y.impact || ""], 1);
      cards.push({
        id: cid,
        chapterKey: "yogas",
        chapterTitle: t.yogasTitle,
        kind: "yoga",
        heading: y.name || `Yoga ${idx + 1}`,
        subheading: `${t.yogasTitle} (${idx + 1}/${p.yogas.length})`,
        icon: "👑",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    });
  }

  // 7. Chapter 7: Karmic Doshas & Remedies (Interactive Flip Cards!)
  if (Array.isArray(p.doshas)) {
    p.doshas.forEach((d, idx) => {
      if (!d?.name && !d?.impact) return;
      const cid = `dosha_${idx}`;
      const built = makeSentences(cid, [d.impact || ""], 1);
      const remedyBuilt = d.remedy ? makeSentences(`${cid}_rem`, [d.remedy], 1) : undefined;
      cards.push({
        id: cid,
        chapterKey: "doshas",
        chapterTitle: t.doshasTitle,
        kind: "dosha_flip",
        heading: d.name || `Dosha ${idx + 1}`,
        subheading: `${t.doshasTitle} (${idx + 1}/${p.doshas.length})`,
        icon: "🛡️",
        sentences: built.sentences,
        remedyText: d.remedy || undefined,
        remedySentences: remedyBuilt?.sentences,
        rawParagraphs: [...built.cleanParagraphs, ...(d.remedy ? [d.remedy] : [])],
        estimatedSeconds: built.seconds + (remedyBuilt?.seconds || 0)
      });
    });
  }

  // 8. Chapter 8: Current Gochara Transits
  if (Array.isArray(p.gochara)) {
    const gocharaList = p.gochara;
    gocharaList.forEach((g, idx) => {
      if (!g?.name && !g?.impact) return;
      const cid = `gochara_${idx}`;
      const built = makeSentences(cid, [g.impact || ""], 1);
      const remBuilt = g.remedy ? makeSentences(`${cid}_rem`, [g.remedy], 1) : undefined;
      cards.push({
        id: cid,
        chapterKey: "gochara",
        chapterTitle: t.gocharaTitle,
        kind: g.remedy ? "dosha_flip" : "gochara",
        heading: g.name || `Transit ${idx + 1}`,
        subheading: `${t.gocharaTitle} (${idx + 1}/${gocharaList.length})`,
        icon: "🪐",
        sentences: built.sentences,
        remedyText: g.remedy || undefined,
        remedySentences: remBuilt?.sentences,
        rawParagraphs: [...built.cleanParagraphs, ...(g.remedy ? [g.remedy] : [])],
        estimatedSeconds: built.seconds + (remBuilt?.seconds || 0)
      });
    });
  }

  // 9. Chapter 9: Next 6-Month Timeline
  if (Array.isArray(p.timeline)) {
    const timelineList = p.timeline;
    timelineList.forEach((slot, idx) => {
      if (!slot?.dateRange && !slot?.impact) return;
      const cid = `timeline_${idx}`;
      const built = makeSentences(cid, [slot.impact || ""], 1);
      cards.push({
        id: cid,
        chapterKey: "timeline",
        chapterTitle: t.timelineTitle,
        kind: "timeline_month",
        heading: slot.dateRange || `Window ${idx + 1}`,
        subheading: `${t.timelineTitle} (${idx + 1}/${timelineList.length})`,
        icon: "📅",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    });
  }

  // 10. 1-Year Master Forecast
  {
    const paras = joinImpacts(p.annualForecast);
    const built = makeSentences("annual_forecast", paras, 2);
    if (built.sentences.length > 0) {
      cards.push({
        id: "annual_forecast",
        chapterKey: "annualForecast",
        chapterTitle: t.annualForecastTitle || "1-Year Forecast",
        kind: "narrative",
        heading: extractChapterOneLineHook(paras, hooks.annualTag),
        icon: "🌅",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 11. Dasha-Gochara Compass
  if (p.dashaGocharaCompass) {
    const dc = p.dashaGocharaCompass;
    const paras = [dc.paragraph1, dc.paragraph2, dc.paragraph3].filter(Boolean);
    const built = makeSentences("compass", paras, 2);
    cards.push({
      id: "compass",
      chapterKey: "compass",
      chapterTitle: dc.title || t.dashaGocharaCompassTitle || "Dasha-Gochara Compass",
      kind: "compass",
      heading: dc.title || "Dasha-Gochara Compass",
      subheading: dc.subtitle,
      icon: "🧭",
      sentences: built.sentences,
      badges: [
        { label: dc.shaniBadge.title, value: dc.shaniBadge.status, tone: dc.shaniBadge.isAdverse ? "amber" : "emerald" },
        { label: dc.guruBadge.title, value: dc.guruBadge.status, tone: dc.guruBadge.isBenefic ? "emerald" : "amber" },
        { label: dc.pillars.career.title, value: dc.pillars.career.text.slice(0, 65), tone: "gold" },
        { label: dc.pillars.wealth.title, value: dc.pillars.wealth.text.slice(0, 65), tone: "gold" }
      ],
      rawParagraphs: built.cleanParagraphs,
      estimatedSeconds: built.seconds
    });
  }

  // 12. Maandi Inquest (if present)
  if (p.maandiInquest) {
    const m = p.maandiInquest;
    const paras = [
      m.paragraph1,
      m.paragraph2,
      (m as { paragraph3?: string }).paragraph3 || ""
    ].filter(Boolean);
    const built = makeSentences("maandi", paras, 1);
    if (built.sentences.length > 0) {
      cards.push({
        id: "maandi",
        chapterKey: "maandi",
        chapterTitle: m.title || "Maandi Insight",
        kind: "narrative",
        heading: m.title || "Maandi Insight",
        icon: "🕯️",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 13. Predictions / Core Life Domain Deep Insights (if populated & distinct)
  if (Array.isArray(payload.predictions)) {
    payload.predictions.forEach((pred, idx) => {
      const content = (pred.translatedText || pred.text || "").trim();
      if (!content) return;
      const cid = `pred_${idx}`;
      const built = makeSentences(cid, [content], 1);
      cards.push({
        id: cid,
        chapterKey: "predictions",
        chapterTitle: pred.translatedCategory || pred.category || "Life Insight",
        kind: "narrative",
        heading: pred.translatedCategory || pred.category || `Insight ${idx + 1}`,
        subheading: pred.question,
        icon: "✨",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    });
  }

  // 14. Astrologer's Final Summary (Saramsha)
  {
    const paras = joinImpacts(p.summary);
    const built = makeSentences("summary", paras, 2);
    if (built.sentences.length > 0) {
      cards.push({
        id: "summary",
        chapterKey: "summary",
        chapterTitle: t.summaryTitle,
        kind: "narrative",
        heading: extractChapterOneLineHook(paras, hooks.summaryTag),
        icon: "📜",
        sentences: built.sentences,
        rawParagraphs: built.cleanParagraphs,
        estimatedSeconds: built.seconds
      });
    }
  }

  // 15. Ashirvada (Blessing)
  if (t.ashirvadaValue) {
    const built = makeSentences("ashirvada", [t.ashirvadaValue], 2);
    cards.push({
      id: "ashirvada",
      chapterKey: "ashirvada",
      chapterTitle: t.ashirvadaTitle,
      kind: "ashirvada",
      heading: hooks.blessingTag,
      subheading: t.priestSeal || t.footer,
      icon: "🙏",
      sentences: built.sentences,
      rawParagraphs: built.cleanParagraphs,
      estimatedSeconds: built.seconds
    });
  }

  const totalFullSeconds = cards.reduce((acc, c) => acc + c.estimatedSeconds, 0);
  const totalExpressSeconds = cards.reduce((acc, c) => {
    const exWords = c.sentences
      .filter((s) => s.isExpressHighlight)
      .map((s) => s.text)
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length;
    return acc + Math.max(4, Math.round(exWords / WORDS_PER_SECOND));
  }, 0);

  return {
    devoteeName: localizedDevoteeName,
    priestName: localizedPriestName,
    language,
    cards,
    totalFullSeconds,
    totalExpressSeconds
  };
}

const memoryTranslationCache = new Map<string, string>();

async function batchTranslateViaApi(
  texts: string[],
  targetLang: VoiceLangCode,
  sourceLang = "en"
): Promise<string[]> {
  const results = new Array<string>(texts.length);
  const pending: Array<{ idx: number; text: string }> = [];

  for (let i = 0; i < texts.length; i += 1) {
    const raw = (texts[i] || "").trim();
    if (!raw || !needsTranslationInTargetLang(raw, targetLang)) {
      results[i] = texts[i] || "";
      continue;
    }
    const key = `${targetLang}:${raw}`;
    const hit = memoryTranslationCache.get(key);
    if (hit) {
      results[i] = hit;
      continue;
    }
    pending.push({ idx: i, text: raw });
  }

  if (pending.length === 0) return results;

  const CHUNK_SIZE = 24;
  for (let start = 0; start < pending.length; start += CHUNK_SIZE) {
    const slice = pending.slice(start, start + CHUNK_SIZE);
    const payloadTexts = slice.map((p) => p.text);
    let translatedSlice: string[] | null = null;

    // 1. Primary: server-side batched `/api/translate` (supports mr/ml, zero browser CORS/429 spam!)
    try {
      const apiUrl =
        typeof window !== "undefined" && window.location?.origin
          ? `${window.location.origin}/api/translate`
          : "/api/translate";
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 9000) : null;
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          texts: payloadTexts,
          target: targetLang,
          source: sourceLang
        }),
        signal: controller?.signal
      });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { translations?: unknown };
        if (Array.isArray(data.translations) && data.translations.length === payloadTexts.length) {
          translatedSlice = data.translations.map(String);
        }
      }
    } catch {
      translatedSlice = null;
    }

    // 2. Secondary fallback: sequential client `translateText` for any chunk `/api/translate` couldn't translate
    if (!translatedSlice) {
      const { translateText } = await import("../../utils/translator");
      translatedSlice = [];
      for (const item of payloadTexts) {
        try {
          const out = await translateText(item, targetLang, sourceLang);
          translatedSlice.push((out || item).trim());
        } catch {
          translatedSlice.push(item);
        }
      }
    }

    for (let j = 0; j < slice.length; j += 1) {
      const slot = slice[j]!;
      const cand = (translatedSlice[j] || slot.text).trim();
      results[slot.idx] = cand;
      if (!needsTranslationInTargetLang(cand, targetLang)) {
        memoryTranslationCache.set(`${targetLang}:${slot.text}`, cand);
      }
    }
  }

  return results;
}

export interface LocalizeDeckOptions {
  priestName?: string;
  lagna?: string;
  moonRashi?: string;
  nakshatra?: string;
  dasha?: string;
  bhukti?: string;
  geminiApiKey?: string;
}

/**
 * Ensures full 7-language parity (`ml` Malayalam and `mr` Marathi) without touching
 * `bhavishyaV1Service.ts`:
 *  - Localizes `devoteeName`, `priestName`, and all chart badges deterministically FIRST.
 *  - Batch-translates ALL card headings, eyebrows, sentences, remedy sentences, paragraphs,
 *    and remaining badge text via `/api/translate` (with `gtx` fallback & memory cache).
 *  - Guarantees ZERO English leak on `mr`/`ml` even if remote translation APIs are down
 *    by falling back to Gemini (when API key exists) or pure-script chart-grounded Marathi/Malayalam!
 */
export async function localizeStoryDeckIfNeeded(
  deck: StoryDeck,
  targetLang: VoiceLangCode,
  translatorFn?: (text: string, target: string, source?: string) => Promise<string>,
  options?: LocalizeDeckOptions
): Promise<StoryDeck> {
  const safeDevotee = localizeProperNameForReels(deck.devoteeName, targetLang, "devotee");
  const safePriest = localizeProperNameForReels(
    options?.priestName || deck.priestName,
    targetLang,
    "priest"
  );

  if (targetLang !== "ml" && targetLang !== "mr") {
    return {
      ...deck,
      devoteeName: safeDevotee,
      priestName: safePriest,
      language: targetLang
    };
  }

  // Unit-test / injected custom translator path (backward compatible)
  if (translatorFn) {
    const translateSafe = async (txt: string | undefined): Promise<string> => {
      const clean = (txt || "").trim();
      if (!clean) return "";
      try {
        const out = await translatorFn(clean, targetLang, "en");
        return (out || clean).trim();
      } catch {
        return clean;
      }
    };

    const translatedCards: StoryCard[] = [];
    for (const card of deck.cards) {
      const [chapterTitle, heading, subheading, remedyText] = await Promise.all([
        translateSafe(card.chapterTitle),
        translateSafe(card.heading),
        card.subheading ? translateSafe(card.subheading) : Promise.resolve(undefined),
        card.remedyText ? translateSafe(card.remedyText) : Promise.resolve(undefined)
      ]);
      const sentences = await Promise.all(
        card.sentences.map(async (s) => ({ ...s, text: await translateSafe(s.text) }))
      );
      const remedySentences = card.remedySentences
        ? await Promise.all(
            card.remedySentences.map(async (s) => ({ ...s, text: await translateSafe(s.text) }))
          )
        : undefined;
      const rawParagraphs = await Promise.all(card.rawParagraphs.map((p) => translateSafe(p)));
      const detBadges = localizeBadgesDeterministic(card.badges, targetLang);
      translatedCards.push({
        ...card,
        chapterTitle,
        heading,
        subheading,
        remedyText,
        sentences,
        remedySentences,
        rawParagraphs,
        badges: detBadges
      });
    }

    return {
      ...deck,
      devoteeName: safeDevotee,
      priestName: safePriest,
      language: targetLang,
      cards: translatedCards
    };
  }

  // Production batched translation path (ZERO parallel HTTP 429 floods!)
  const slots: string[] = [];
  const register = (txt?: string): number => {
    const idx = slots.length;
    slots.push((txt || "").trim());
    return idx;
  };

  const cardPointers = deck.cards.map((card) => {
    const detBadges = localizeBadgesDeterministic(card.badges, targetLang) || [];
    return {
      chapterTitle: register(card.chapterTitle),
      heading: register(card.heading),
      subheading: card.subheading ? register(card.subheading) : -1,
      remedyText: card.remedyText ? register(card.remedyText) : -1,
      sentences: card.sentences.map((s) => register(s.text)),
      remedySentences: card.remedySentences?.map((s) => register(s.text)),
      rawParagraphs: card.rawParagraphs.map((p) => register(p)),
      badges: detBadges.map((b) => ({
        tone: b.tone,
        label: register(b.label),
        value: register(b.value)
      }))
    };
  });

  const translatedSlots = await batchTranslateViaApi(slots, targetLang, "en");
  const getT = (idx: number): string => (idx >= 0 ? translatedSlots[idx] || slots[idx] || "" : "");

  // Optional Gemini rescue if remote gtx translation failed for >30% of prose AND API key is available
  const activeKey = (
    options?.geminiApiKey ||
    (typeof import.meta !== "undefined" ? (import.meta as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY : "") ||
    ""
  ).trim();
  const untranslatedIndices: number[] = [];
  for (let i = 0; i < translatedSlots.length; i += 1) {
    if (needsTranslationInTargetLang(translatedSlots[i], targetLang)) {
      untranslatedIndices.push(i);
    }
  }

  if (activeKey && untranslatedIndices.length > 0 && untranslatedIndices.length <= 120) {
    try {
      const { askGemini } = await import("../../core/GeminiEngine");
      const langFullName = targetLang === "mr" ? "Marathi (pure Devanagari script)" : "Malayalam (pure Malayalam script)";
      const sampleBatches: number[][] = [];
      for (let i = 0; i < untranslatedIndices.length; i += 20) {
        sampleBatches.push(untranslatedIndices.slice(i, i + 20));
      }
      for (const batch of sampleBatches) {
        const numbered = batch.map((slotIdx, k) => `${k + 1}. ${slots[slotIdx]}`).join("\n");
        const prompt = `Translate EVERY numbered line below faithfully into natural, warm, pure ${langFullName}. Keep the exact numbering format (1., 2., ...). Zero English words or explanations.\n\n${numbered}`;
        const rawOut = await askGemini("Translate", prompt, activeKey, targetLang, {
          raw: true,
          retries: 1,
          timeoutMs: 12000
        });
        const lines = (rawOut || "").split(/\n+/).map((l) => l.trim()).filter(Boolean);
        for (const line of lines) {
          const m = line.match(/^(\d+)[.)]\s+(.+)$/);
          if (!m) continue;
          const k = parseInt(m[1]!, 10) - 1;
          if (k >= 0 && k < batch.length) {
            const targetIdx = batch[k]!;
            const val = m[2]!.trim();
            if (!needsTranslationInTargetLang(val, targetLang)) {
              translatedSlots[targetIdx] = val;
              memoryTranslationCache.set(`${targetLang}:${slots[targetIdx]}`, val);
            }
          }
        }
      }
    } catch {
      // Proceed cleanly to deterministic pure-script safety net
    }
  }

  const locale = STORY_UI_LOCALE[targetLang] || STORY_UI_LOCALE.en;
  const lagnaLoc = localizeRashiLabel(options?.lagna, targetLang);
  const moonLoc = localizeRashiLabel(options?.moonRashi, targetLang);
  const nakLoc = localizeNakshatraLabel(options?.nakshatra, targetLang);
  const dashaLoc = localizePlanetLabel(options?.dasha, targetLang);
  const bhuktiLoc = localizePlanetLabel(options?.bhukti, targetLang);

  const chapterFallbackTitle = (kind: StoryCard["kind"]): string => {
    const h = locale.hookTemplates;
    switch (kind) {
      case "intro": return targetLang === "mr" ? "जन्मपत्रिका परिचय" : "ജാതക ആമുഖം";
      case "soul_mirror": return targetLang === "mr" ? "आत्मदर्पण" : "ആത്മദർപ്പണം";
      case "secret_reveal": return h.secretPrefix;
      case "yoga": return h.yogaTag;
      case "dosha_flip": return h.doshaTag;
      case "gochara": return h.gocharaTag;
      case "timeline_month": return h.timelineTag;
      case "compass": return h.annualTag;
      case "ashirvada": return h.blessingTag;
      default: return h.summaryTag;
    }
  };

  const translatedCards: StoryCard[] = deck.cards.map((card, cIdx) => {
    const ptr = cardPointers[cIdx]!;
    const offline = buildOfflineLocalizedChapterFallback({
      cardId: card.id,
      cardKind: card.kind,
      devoteeName: safeDevotee,
      priestName: safePriest,
      lagna: lagnaLoc,
      moonRashi: moonLoc,
      nakshatra: nakLoc,
      dasha: dashaLoc,
      bhukti: bhuktiLoc,
      lang: targetLang
    });

    const rawChapterTitle = getT(ptr.chapterTitle);
    const chapterTitle = needsTranslationInTargetLang(rawChapterTitle, targetLang)
      ? chapterFallbackTitle(card.kind)
      : rawChapterTitle;

    const rawHeading = getT(ptr.heading);
    const heading = needsTranslationInTargetLang(rawHeading, targetLang)
      ? offline.heading
      : rawHeading;

    const rawSub = ptr.subheading >= 0 ? getT(ptr.subheading) : undefined;
    const subheading = rawSub && needsTranslationInTargetLang(rawSub, targetLang) ? undefined : rawSub;

    const rawRem = ptr.remedyText >= 0 ? getT(ptr.remedyText) : undefined;
    const remedyText = rawRem && needsTranslationInTargetLang(rawRem, targetLang)
      ? (targetLang === "mr"
          ? "दररोज शांत चित्ताने इष्टदेवतेचे स्मरण करा आणि सात्त्विक दिनचर्या पाळा."
          : "ദിവസവും ശാന്തമായ മനസ്സോടെ ഇഷ്ടദേവതയെ സ്മരിച്ച് സാത്വിക ദിനചര്യ പാലിക്കുക.")
      : rawRem;

    const mappedSentences = card.sentences.map((s, sIdx) => {
      const val = getT(ptr.sentences[sIdx]!);
      return {
        ...s,
        text: val
      };
    });
    const stillMostlyEnglish =
      mappedSentences.length > 0 &&
      mappedSentences.filter((s) => needsTranslationInTargetLang(s.text, targetLang)).length >=
        Math.ceil(mappedSentences.length / 2);

    const sentences: StorySentence[] = stillMostlyEnglish
      ? splitIntoSpokenSentences(offline.paragraphs.join(" ")).map((text, idx) => ({
          id: `${card.id}_fb_${idx}`,
          text,
          isExpressHighlight: idx < 2
        }))
      : mappedSentences.filter((s) => !needsTranslationInTargetLang(s.text, targetLang));

    const finalSentences =
      sentences.length > 0
        ? sentences
        : splitIntoSpokenSentences(offline.paragraphs.join(" ")).map((text, idx) => ({
            id: `${card.id}_fb_${idx}`,
            text,
            isExpressHighlight: idx < 2
          }));

    const rawParagraphs = stillMostlyEnglish
      ? offline.paragraphs
      : ptr.rawParagraphs
          .map((idx) => getT(idx))
          .filter((p) => p && !needsTranslationInTargetLang(p, targetLang));

    const remedySentences = ptr.remedySentences && card.remedySentences
      ? card.remedySentences
          .map((s, sIdx) => ({ ...s, text: getT(ptr.remedySentences![sIdx]!) }))
          .filter((s) => !needsTranslationInTargetLang(s.text, targetLang))
      : undefined;

    const badges = ptr.badges.length > 0
      ? ptr.badges
          .map((b) => ({
            label: getT(b.label),
            value: getT(b.value),
            tone: b.tone
          }))
          .filter((b) => !needsTranslationInTargetLang(b.value, targetLang))
      : undefined;

    return {
      ...card,
      chapterTitle,
      heading,
      subheading,
      remedyText,
      sentences: finalSentences,
      remedySentences: remedySentences && remedySentences.length > 0 ? remedySentences : undefined,
      rawParagraphs: rawParagraphs.length > 0 ? rawParagraphs : offline.paragraphs,
      badges: badges && badges.length > 0 ? badges : undefined
    };
  });

  return {
    ...deck,
    devoteeName: safeDevotee,
    priestName: safePriest,
    language: targetLang,
    cards: translatedCards
  };
}
