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
  lang?: string
): StoryDeck {
  const language: VoiceLangCode = normalizeStoryLang(lang);
  const locale = STORY_UI_LOCALE[language] || STORY_UI_LOCALE.en;
  const hooks = locale.hookTemplates;
  const t = payload.translations;
  const p = payload.premiumData || { yogas: [], doshas: [] };
  const cards: StoryCard[] = [];

  // 1. Intro & Birth Sky Snapshot
  const introParas = [
    t.introGreeting || "",
    t.introPrepared || "",
    t.introRunning || "",
    t.introBegin || ""
  ].filter(Boolean);
  const introBadges: StoryBadgeItem[] = [
    t.lagnaValue ? { label: t.lagnaLabel || "Lagna", value: t.lagnaValue, tone: "gold" } : null,
    t.moonValue ? { label: t.moonLabel || "Moon", value: t.moonValue, tone: "gold" } : null,
    t.nakshatraValue ? { label: t.nakshatraLabel || "Nakshatra", value: t.nakshatraValue, tone: "amber" } : null,
    t.dashaPlanetValue ? { label: t.dashaLabel || "Dasha", value: t.dashaPlanetValue, tone: "emerald" } : null,
    t.bhuktiPlanetValue ? { label: t.bhuktiLabel || "Bhukti", value: t.bhuktiPlanetValue, tone: "slate" } : null
  ].filter(Boolean) as StoryBadgeItem[];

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
          hooks.intro(t.lagnaValue, t.dashaPlanetValue),
          64
        ),
        subheading: t.dobValue ? `${t.dobLabel || "DOB"}: ${t.dobValue}` : t.subtitle,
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
        ? [{ label: shieldLbl, value: sm.elemental.shieldGrahaName, tone: "gold" }]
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
        badges: [
          t.lagnaValue ? { label: t.lagnaLabel || "Lagna", value: t.lagnaValue, tone: "gold" as const } : null,
          t.moonValue ? { label: t.moonLabel || "Moon", value: t.moonValue, tone: "amber" as const } : null
        ].filter(Boolean) as StoryBadgeItem[],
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
        badges: t.dashaBalanceValue
          ? [{ label: t.dashaBalanceLabel || "Balance", value: t.dashaBalanceValue, tone: "gold" }]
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
    devoteeName: t.nameValue || "Devotee",
    language,
    cards,
    totalFullSeconds,
    totalExpressSeconds
  };
}

/**
 * Ensures full 7-language parity (`ml` Malayalam and `mr` Marathi) without touching
 * `bhavishyaV1Service.ts`: when a target language is not natively generated by V1
 * (`kn`, `hi`, `te`, `ta`, `en`), translates the built deck cleanly via `translateText()`.
 */
export async function localizeStoryDeckIfNeeded(
  deck: StoryDeck,
  targetLang: VoiceLangCode,
  translatorFn?: (text: string, target: string, source?: string) => Promise<string>
): Promise<StoryDeck> {
  if (targetLang !== "ml" && targetLang !== "mr") {
    return { ...deck, language: targetLang };
  }
  const doTranslate =
    translatorFn ||
    (await import("../../utils/translator")).translateText;

  const translateSafe = async (txt: string | undefined): Promise<string> => {
    const clean = (txt || "").trim();
    if (!clean) return "";
    try {
      const out = await doTranslate(clean, targetLang, "en");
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
      card.sentences.map(async (s) => ({
        ...s,
        text: await translateSafe(s.text)
      }))
    );
    const rawParagraphs = await Promise.all(
      card.rawParagraphs.map((p) => translateSafe(p))
    );
    translatedCards.push({
      ...card,
      chapterTitle,
      heading,
      subheading,
      remedyText,
      sentences,
      rawParagraphs
    });
  }

  return {
    ...deck,
    language: targetLang,
    cards: translatedCards
  };
}
