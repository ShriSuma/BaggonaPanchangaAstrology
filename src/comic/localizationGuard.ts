import { GRAHA_7L, pick7, type SevenLang } from "../services/sampoornaMaster25Locale7L";
import {
  countFearMongeringTerms,
  enforceCanonicalGrahaMantras,
  NAVAGRAHA_BEEJA_MANTRAS_7L,
  sanitizeFearMongeringText,
} from "../astrology/sacredTables7L";
import type { AstrologyDataJSON, ComicBookScript, SupportedComicLanguage } from "./schemas";

export interface ScriptPurityAuditReport {
  language: SupportedComicLanguage;
  totalStringsScanned: number;
  foreignScriptLeakCount: number;
  unlocalizedEnglishLeakCount: number;
  bannedPlaceholderNameCount: number;
  fearMongeringTermCount: number;
  brokenIndicFragmentCount: number;
  diagnostics: string[];
}

export const UI_LABELS_7L: Record<
  SevenLang,
  {
    familyCollectorBadge: string;
    scanToCreateForFamily: string;
    scanForYours: string;
    cosmicLoreBadge: string;
    flashbackBadge: string;
    yearPeakTag: string;
    yearCautionTag: string;
    yearSteadyTag: string;
    chapterPrefix: string;
  }
> = {
  kn: {
    familyCollectorBadge: "★ ಕುಟುಂಬ ಸಂಗ್ರಹ ಆವೃತ್ತಿ",
    scanToCreateForFamily: "ಕುಟುಂಬದವರಿಗಾಗಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    scanForYours: "ನಿಮ್ಮ ಕಾಮಿಕ್‌ಗಾಗಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    cosmicLoreBadge: "☸ ಜ್ಯೋತಿಷ್ಯ ಸಾರ",
    flashbackBadge: "⏳ ಹಿಂದಿನ ನೆನಪು",
    yearPeakTag: "ಶಿಖರ ವರ್ಷ",
    yearCautionTag: "ಸಂಯಮ ವರ್ಷ",
    yearSteadyTag: "ಪ್ರಗತಿ ವರ್ಷ",
    chapterPrefix: "ಅಧ್ಯಾಯ",
  },
  hi: {
    familyCollectorBadge: "★ पारिवारिक संग्रह संस्करण",
    scanToCreateForFamily: "परिवार के लिए स्कैन करें",
    scanForYours: "अपनी कॉमिक के लिए स्कैन करें",
    cosmicLoreBadge: "☸ दिव्य सूत्र",
    flashbackBadge: "⏳ अतीत झलक",
    yearPeakTag: "शिखर वर्ष",
    yearCautionTag: "संयम वर्ष",
    yearSteadyTag: "प्रगति वर्ष",
    chapterPrefix: "अध्याय",
  },
  mr: {
    familyCollectorBadge: "★ कौटुंबिक संग्रह आवृत्ती",
    scanToCreateForFamily: "कुटुंबासाठी स्कॅन करा",
    scanForYours: "तुमच्या कॉमिकसाठी स्कॅन करा",
    cosmicLoreBadge: "☸ दिव्य सूत्र",
    flashbackBadge: "⏳ पूर्वस्मृती",
    yearPeakTag: "शिखर वर्ष",
    yearCautionTag: "संयम वर्ष",
    yearSteadyTag: "प्रगती वर्ष",
    chapterPrefix: "अध्याय",
  },
  ta: {
    familyCollectorBadge: "★ குடும்பச் சிறப்புப் பதிப்பு",
    scanToCreateForFamily: "குடும்பத்திற்காக ஸ்கேன் செய்க",
    scanForYours: "உங்கள் காமிக்கிற்கு ஸ்கேன் செய்க",
    cosmicLoreBadge: "☸ ஜோதிட சாரம்",
    flashbackBadge: "⏳ பின்காட்சி",
    yearPeakTag: "உச்ச ஆண்டு",
    yearCautionTag: "கவன ஆண்டு",
    yearSteadyTag: "வளர்ச்சி ஆண்டு",
    chapterPrefix: "அத்தியாயம்",
  },
  te: {
    familyCollectorBadge: "★ కుటుంబ ప్రత్యేక సంచిక",
    scanToCreateForFamily: "కుటుంబం కోసం స్కాన్ చేయండి",
    scanForYours: "మీ కామిక్ కోసం స్కాన్ చేయండి",
    cosmicLoreBadge: "☸ దివ్య సూత్రం",
    flashbackBadge: "⏳ గతం",
    yearPeakTag: "శిఖర సంవత్సరం",
    yearCautionTag: "జాగ్రత్త సంవత్సరం",
    yearSteadyTag: "ప్రగతి సంవత్సరం",
    chapterPrefix: "అధ్యాయం",
  },
  ml: {
    familyCollectorBadge: "★ കുടുംബ ശേഖര പതിപ്പ്",
    scanToCreateForFamily: "കുടുംബത്തിനായി സ്കാൻ ചെയ്യൂ",
    scanForYours: "നിങ്ങളുടെ കോമിക്കിനായി സ്കാൻ ചെയ്യൂ",
    cosmicLoreBadge: "☸ ജ്യോതിഷ സാരം",
    flashbackBadge: "⏳ ഓർമ്മകൾ",
    yearPeakTag: "ശ്രേഷ്ഠ വർഷം",
    yearCautionTag: "ജാഗ്രതാ വർഷം",
    yearSteadyTag: "പുരോഗതി വർഷം",
    chapterPrefix: "അധ്യായം",
  },
  en: {
    familyCollectorBadge: "★ FAMILY COLLECTOR BUNDLE",
    scanToCreateForFamily: "SCAN TO CREATE FOR FAMILY",
    scanForYours: "SCAN FOR YOURS",
    cosmicLoreBadge: "☸ COSMIC LORE",
    flashbackBadge: "⏳ FLASHBACK",
    yearPeakTag: "PEAK SURGE",
    yearCautionTag: "PATIENCE YEAR",
    yearSteadyTag: "STEADY RISE",
    chapterPrefix: "CH",
  },
};

export const APPROVED_SFX_BY_LANG: Record<SevenLang, string[]> = {
  kn: ["ಪ್ರಕಾಶ!", "ಝಗಮಗ!", "ದಿಗಂತ!", "ವಿಜಯ!", "ತೇಜಸ್!"],
  hi: ["प्रचंड!", "झिलमिल!", "दिव्य!", "उदय!", "शंखनाद!"],
  mr: ["प्रचंड!", "तेजस्वी!", "दिव्य!", "उदय!", "गर्जना!"],
  ta: ["ஒளி!", "பிரகாசம்!", "வெற்றி!", "சுடர்!", "உதயம்!"],
  te: ["ప్రకాశం!", "దివ్యం!", "విజయం!", "ఉదయం!", "తేజం!"],
  ml: ["പ്രകാശം!", "ദിവ്യം!", "വിജയം!", "ഉദയം!", "തേജസ്സ്!"],
  en: ["FLASH!", "DAWN!", "RADIANCE!", "TRIUMPH!", "SPARK!"],
};

export function sanitizeSfxForLang(rawSfx: string | undefined, lang: SupportedComicLanguage, index: number): string | undefined {
  if (!rawSfx || !rawSfx.trim()) return undefined;
  const approved = APPROVED_SFX_BY_LANG[lang] || APPROVED_SFX_BY_LANG.en;
  const cleaned = sanitizeIndicString(rawSfx, lang).trim();
  // Reject random awkward noises or out-of-script gibberish
  const banned = /(ಚುಮ್|ಧುಮ್|ಬ್ರಹ್|ಡುಮ್|टप|चप|chum|dhum|brah)/i;
  if (!cleaned || banned.test(cleaned) || cleaned.length > 22) {
    return approved[Math.abs(index) % approved.length]!;
  }
  return approved.includes(cleaned) ? cleaned : approved[Math.abs(index) % approved.length]!;
}

/**
 * Strips parenthetical English suffixes from Indic labels, e.g. "(Balarishta Dosha)" or "(Jamun Tree)".
 */
export function stripEnglishParentheticalsInIndic(raw: string, lang: SupportedComicLanguage): string {
  const s = String(raw || "").trim();
  if (lang === "en") return s;
  return s
    .replace(/\(\s*[A-Za-z0-9\s/.,&'’"-]+\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

const ENGLISH_TERM_REPLACEMENTS_7L: Array<[RegExp, Record<SevenLang, string>]> = [
  [/\bfavorable\b/gi, { kn: "ಶುಭ ಬೆಂಬಲ", hi: "शुभ सहयोग", mr: "शुभ सहकार्य", te: "శుభ బలం", ta: "சுப பலம்", ml: "ശുഭ ബലം", en: "favorable" }],
  [/\bcaution\b/gi, { kn: "ತಾಳ್ಮೆ ಎಚ್ಚರ", hi: "धैर्य संकेत", mr: "संयम सूचना", te: "జాగ్రత్త", ta: "கவனம்", ml: "ജാഗ്രത", en: "caution" }],
  [/\bneutral\b/gi, { kn: "ಸಮತೋಲನ", hi: "संतुलित", mr: "संतुलित", te: "సమతుల్యం", ta: "சமநிலை", ml: "സന്തുലിതം", en: "neutral" }],
  [/\bscore\b|ಸ್ಕೋರ್|स्कोर/gi, { kn: "ಭಾಗ್ಯ ಬಲ", hi: "भाग्य बल", mr: "भाग्य बळ", te: "భాగ్య బలం", ta: "பாக்ய பலம்", ml: "ഭാഗ്യ ബലം", en: "Score" }],
  [/\bSaturn\b/gi, GRAHA_7L.Saturn],
  [/\bJupiter\b/gi, GRAHA_7L.Jupiter],
  [/\bMars\b/gi, GRAHA_7L.Mars],
  [/\bMercury\b/gi, GRAHA_7L.Mercury],
  [/\bVenus\b/gi, GRAHA_7L.Venus],
  [/\bSun\b/gi, GRAHA_7L.Sun],
  [/\bMoon\b/gi, GRAHA_7L.Moon],
  [/\bRahu\b/gi, GRAHA_7L.Rahu],
  [/\bKetu\b/gi, GRAHA_7L.Ketu],
];

// Native script allowed ranges for each language (cross-script leakage detector)
function buildForeignScriptRegex(lang: SupportedComicLanguage): RegExp | null {
  if (lang === "en") return null;
  // All Indic script ranges + Khmer/Cyrillic; strip those OUTSIDE the target language's own block
  if (lang === "kn") return /[\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0D00-\u0D7F\u1780-\u17FF]+/g;
  if (lang === "hi" || lang === "mr") return /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u1780-\u17FF]+/g;
  if (lang === "ta") return /[\u0900-\u097F\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u1780-\u17FF]+/g;
  if (lang === "te") return /[\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0CFF\u0D00-\u0D7F\u1780-\u17FF]+/g;
  if (lang === "ml") return /[\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u1780-\u17FF]+/g;
  return null;
}

const PLACEHOLDER_NAMES_MAP: Array<{ name: string; rx: RegExp }> = [
  { name: "Arun", rx: /(?:^|[^\p{L}])(?:Arun|ಅರುಣ್|ಅರುಣ|अरुण|അരുൺ|அருண்|అరుణ్)(?=$|[^\p{L}])/gu },
  { name: "Ravi", rx: /(?:^|[^\p{L}])(?:Ravi|ರವಿ|रवि|രവി|ரவி|రవి)(?=$|[^\p{L}])/gu },
  { name: "Ramesh", rx: /(?:^|[^\p{L}])(?:Ramesh|ರಮೇಶ್|ರಮೇಶ|रमेश|രമേശ്|ரமேஷ்|రమేష్)(?=$|[^\p{L}])/gu },
  { name: "Suresh", rx: /(?:^|[^\p{L}])(?:Suresh|ಸುರೇಶ್|ಸುರೇಶ|सुरेश)(?=$|[^\p{L}])/gu },
];

export function validateAndRepairHeroName(
  text: string,
  realHeroFirstName: string,
  realFullName?: string
): { repaired: string; leakedNames: string[] } {
  let out = String(text || "");
  const cleanHero = String(realHeroFirstName || "").trim() || "Hero";
  const allowCheck = `${cleanHero} ${realFullName || ""}`.toLowerCase();
  const leakedNames: string[] = [];

  out = out.replace(/\{\{\s*HERO_NAME\s*\}\}/gi, cleanHero);

  for (const item of PLACEHOLDER_NAMES_MAP) {
    if (allowCheck.includes(item.name.toLowerCase())) continue;
    const rx = new RegExp(item.rx.source, item.rx.flags);
    if (rx.test(out)) {
      leakedNames.push(item.name);
      out = out.replace(new RegExp(item.rx.source, item.rx.flags), (full) => {
        const leading = full[0] && !/[\p{L}]/u.test(full[0]) ? full[0] : "";
        return `${leading}${cleanHero}`;
      });
    }
  }

  return { repaired: out.replace(/\s{2,}/g, " ").trim(), leakedNames };
}

/**
 * Repairs mangled Indic hero-name consonant inflections (e.g. consonant+virama names like
 * "ವಿನಾಯಕ್" mangled as "ವಿನಾಯಕ್ಷಿಗೆ" / "ವಿನಾಯಕ್ಕಿಗೆ" -> "ವಿನಾಯಕ್‌ಗೆ") and common LLM Indic slips.
 */
export function normalizeIndicHeroInflections(
  text: string,
  heroFirstName: string,
  lang: SupportedComicLanguage
): string {
  let out = String(text || "");
  if (!out || lang === "en") return out;
  const cleanHero = String(heroFirstName || "").trim();
  if (lang === "kn") {
    out = out
      .replace(/ವಿನಾಯಕ್ಷಿಗೆ/g, "ವಿನಾಯಕ್‌ಗೆ")
      .replace(/ವಿನಾಯಕ್ಷಿನ/g, "ವಿನಾಯಕ್‌ನ")
      .replace(/ತಪಾದ\b/g, "ತಪ್ಪಾದ")
      .replace(/ಬುಧ್ಯ/g, "ಬುಧ");
    if (cleanHero && /[\u0C80-\u0CFF]/.test(cleanHero) && cleanHero.length >= 4 && cleanHero.endsWith("\u0CCD")) {
      const stemWithoutVirama = cleanHero.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(`${stemWithoutVirama}[^\u0C80-\u0CFF\\s]{0,1}[\u0CB7\u0C95\u0C9A\u0C9F][\u0CBF\u0CC1\u0CC6]?[\u0CCD]?(ಗೆ|ನ|ರ|ನ್ನು|ಯಿಂದ|ರಲ್ಲಿ)`, "g");
      out = out.replace(rx, `${cleanHero}\u200C$1`);
    }
  }
  return out.replace(/\s{2,}/g, " ").trim();
}

export const BROKEN_INDIC_FRAGMENT_RX =
  /(?:^|\s)(?:ಗಳನ್ನು|ವನ್ನು|ಯಲ್ಲಿ|ದಲ್ಲಿ|ನಿಂದ|ಗಳಲ್ಲಿ|ಠಗಳನ್ನು|ನಿಜವಾದ\s+ವನ್ನು)(?=\s|$|[.,!?;:])/g;

export function cleanBrokenIndicFragments(raw: string, lang: SupportedComicLanguage): string {
  let out = String(raw || "");
  if (lang === "kn") {
    out = out
      .replace(/(^|\s)ನಿಜವಾದ\s+ವನ್ನು(?=\s|$|[.,!?;:])/g, "$1ನಿಜವಾದ ಮಾರ್ಗವನ್ನು")
      .replace(/(^|\s)[^\s]{0,2}(?:ಗಳನ್ನು|ವನ್ನು|ಯಲ್ಲಿ|ದಲ್ಲಿ|ನಿಂದ|ಗಳಲ್ಲಿ)(?=\s|$|[.,!?;:])/g, (m, lead, offset, fullStr) => {
        const token = m.trim();
        // If standalone or single broken consonant + suffix, remove cleanly
        if (/^(?:ಗಳನ್ನು|ವನ್ನು|ಯಲ್ಲಿ|ದಲ್ಲಿ|ನಿಂದ|ಗಳಲ್ಲಿ)$/.test(token) || /^[\u0C80-\u0CFF]\u0CCD?(?:ಗಳನ್ನು|ವನ್ನು|ಯಲ್ಲಿ|ದಲ್ಲಿ)$/.test(token)) {
          return lead;
        }
        return m;
      });
  }
  return out.replace(/\s{2,}/g, " ").trim();
}

/**
 * Cleans parenthetical English clutter, common English planet/status words,
 * stray Latin tokens, orphaned Indic suffixes, and foreign Indic glyphs from non-English UI/story text.
 */
export function sanitizeIndicString(raw: string, lang: SupportedComicLanguage): string {
  let out = String(raw || "").trim();
  if (!out || lang === "en") return out;

  out = stripEnglishParentheticalsInIndic(out, lang);
  for (const [rx, dict] of ENGLISH_TERM_REPLACEMENTS_7L) {
    out = out.replace(rx, pick7(dict, lang));
  }

  // Strip foreign Indic script runs (preserving standalone sacred ॐ \u0950 only in Mantra fields if handled separately)
  const foreignRx = buildForeignScriptRegex(lang);
  if (foreignRx) {
    out = out.replace(foreignRx, " ");
  }

  // Strip leftover Latin words TOGETHER with any directly-attached orphaned Indic case suffix
  // so words like "Pathಗಳನ್ನು" or "Nodeವನ್ನು" never leave floating " ಗಳನ್ನು" / " ವನ್ನು"
  out = out
    .replace(/\b[A-Za-z]+(?:ಗಳನ್ನು|ವನ್ನು|ಯಲ್ಲಿ|ದಲ್ಲಿ|ನಿಂದ|ಗಳಲ್ಲಿ|ಗಳಿಗೆ|ಗಳ|ಕ್ಕೆ|ಗೆ|ನ)?/g, " ")
    .replace(/\(\s*\)|\[\s*\]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  out = cleanBrokenIndicFragments(out, lang);
  out = enforceCanonicalGrahaMantras(out, lang);
  return out;
}

function collectScannableText(script: ComicBookScript): Array<{ location: string; text: string; isMantra?: boolean }> {
  const rows: Array<{ location: string; text: string; isMantra?: boolean }> = [];
  const push = (loc: string, val: string | undefined, isMantra = false) => {
    if (val && val.trim()) rows.push({ location: loc, text: val, isMantra });
  };

  push("seriesTitle", script.seriesTitle);
  push("subtitle", script.subtitle);
  push("heroName", script.heroName);
  push("heroTitle", script.heroTitle);

  for (const page of script.pages) {
    if (page.coverMetadata) {
      push("cover.masthead", page.coverMetadata.masthead);
      push("cover.collectorSeal", page.coverMetadata.collectorSeal);
      push("cover.heroName", page.coverMetadata.heroName);
      push("cover.heroAlias", page.coverMetadata.heroAlias);
      push("cover.exclusivityRibbon", page.coverMetadata.exclusivityRibbon);
      push("cover.lagna", page.coverMetadata.lagnaBadge);
      push("cover.rashi", page.coverMetadata.rashiBadge);
      push("cover.nakshatra", page.coverMetadata.nakshatraBadge);
    }
    if (page.backCoverMetadata) {
      push("back.yogiShieldTitle", page.backCoverMetadata.yogiShieldTitle);
      push("back.yogiPlanet", page.backCoverMetadata.yogiPlanet);
      push("back.luckyColor", page.backCoverMetadata.luckyColor);
      push("back.luckyDirection", page.backCoverMetadata.luckyDirection);
      push("back.luckyDay", page.backCoverMetadata.luckyDay);
      push("back.nakshatraTree", page.backCoverMetadata.nakshatraTree);
      push("back.dailyMantra", page.backCoverMetadata.dailyMantra, true);
      push("back.familyUpsellHeadline", page.backCoverMetadata.familyUpsellHeadline);
      push("back.familyUpsellBody", page.backCoverMetadata.familyUpsellBody);
      push("back.familyBundleOffer", page.backCoverMetadata.familyBundleOffer);
    }
    push(`p${page.pageNumber}.chapterTitle`, page.chapterTitle);
    push(`p${page.pageNumber}.actLabel`, page.actLabel);
    push(`p${page.pageNumber}.familyTeaser`, page.familyTeaserRibbon);
    push(`p${page.pageNumber}.pageTurnHook`, page.pageTurnHook);
    if (page.loreVisual) {
      push(`p${page.pageNumber}.lore.title`, page.loreVisual.title);
      push(`p${page.pageNumber}.lore.subtitle`, page.loreVisual.subtitle);
      push(`p${page.pageNumber}.lore.footnote`, page.loreVisual.footnote);
    }
    for (const p of page.panels) {
      if (p.narrationBox) push(`p${page.pageNumber}.${p.panelId}.narration`, p.narrationBox.text);
      if (p.sfxText) push(`p${page.pageNumber}.${p.panelId}.sfx`, p.sfxText);
      for (let dIdx = 0; dIdx < p.dialogues.length; dIdx += 1) {
        const d = p.dialogues[dIdx]!;
        push(`p${page.pageNumber}.${p.panelId}.speaker`, d.speaker);
        push(`p${page.pageNumber}.${p.panelId}.dialogue${dIdx}`, d.text);
      }
    }
  }
  return rows;
}

/**
 * Sanitizes all text nodes across a ComicBookScript for pure native script compliance,
 * ensuring zero cross-script leakage or leftover English inside Indic editions.
 */
export function sanitizeScriptLocalization7L(script: ComicBookScript, astrology?: AstrologyDataJSON): void {
  const lang = script.language;
  const heroFirst = (script.heroName || astrology?.user.name || "").split(/\s+/)[0] || script.heroName;
  const cleanAll = (val: string | undefined, fallback = ""): string => {
    const repaired = validateAndRepairHeroName(sanitizeFearMongeringText(val || "", lang), heroFirst, astrology?.user.rawName).repaired;
    if (lang === "en") return repaired || fallback;
    const inflected = normalizeIndicHeroInflections(repaired, heroFirst, lang);
    const res = sanitizeIndicString(inflected, lang);
    return res || fallback;
  };
  const clean = cleanAll;

  script.subtitle = clean(script.subtitle, `${astrology?.kundali.lagna || ""} • ${astrology?.kundali.chandraRashi || ""}`);
  script.heroTitle = clean(script.heroTitle, script.heroName);
  if (script.heroAlias) script.heroAlias = clean(script.heroAlias, script.heroAlias);

  for (const page of script.pages) {
    if (page.chapterTitle) page.chapterTitle = clean(page.chapterTitle, page.chapterTitle);
    if (page.actLabel) page.actLabel = clean(page.actLabel, page.actLabel);
    if (page.familyTeaserRibbon) page.familyTeaserRibbon = clean(page.familyTeaserRibbon);
    if (page.pageTurnHook) page.pageTurnHook = clean(page.pageTurnHook);

    if (page.coverMetadata) {
      page.coverMetadata.exclusivityRibbon = page.coverMetadata.exclusivityRibbon
        ? clean(page.coverMetadata.exclusivityRibbon)
        : undefined;
      page.coverMetadata.lagnaBadge = clean(page.coverMetadata.lagnaBadge);
      page.coverMetadata.rashiBadge = clean(page.coverMetadata.rashiBadge);
      page.coverMetadata.nakshatraBadge = clean(page.coverMetadata.nakshatraBadge);
    }

    if (page.backCoverMetadata) {
      page.backCoverMetadata.luckyColor = clean(page.backCoverMetadata.luckyColor);
      page.backCoverMetadata.luckyDirection = clean(page.backCoverMetadata.luckyDirection);
      page.backCoverMetadata.luckyDay = clean(page.backCoverMetadata.luckyDay);
      page.backCoverMetadata.nakshatraTree = clean(page.backCoverMetadata.nakshatraTree);
      page.backCoverMetadata.dailyMantra = enforceCanonicalGrahaMantras(
        page.backCoverMetadata.dailyMantra || NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu![lang],
        lang
      );
      page.backCoverMetadata.familyUpsellHeadline = clean(page.backCoverMetadata.familyUpsellHeadline);
      page.backCoverMetadata.familyUpsellBody = clean(page.backCoverMetadata.familyUpsellBody);
      page.backCoverMetadata.familyBundleOffer = clean(page.backCoverMetadata.familyBundleOffer);
    }

    if (page.loreVisual) {
      page.loreVisual.title = clean(page.loreVisual.title);
      page.loreVisual.subtitle = clean(page.loreVisual.subtitle);
      if (page.loreVisual.footnote) page.loreVisual.footnote = clean(page.loreVisual.footnote);
    }

    for (const panel of page.panels) {
      if (panel.narrationBox) {
        panel.narrationBox.text = clean(panel.narrationBox.text, panel.narrationBox.text);
      }
      if (panel.sfxText) {
        panel.sfxText = lang === "en" ? panel.sfxText : sanitizeSfxForLang(panel.sfxText, lang, page.pageNumber + panel.panelIndex);
      }
      panel.dialogues = panel.dialogues.map((d) => ({
        ...d,
        speaker: clean(d.speaker, d.speaker),
        text: clean(d.text, d.text),
      }));
    }
  }
}

/**
 * Audits all script text nodes before Playwright export to verify:
 * - `foreignScriptLeakCount === 0`
 * - `unlocalizedEnglishLeakCount === 0`
 * - `bannedPlaceholderNameCount === 0`
 * - `fearMongeringTermCount === 0`
 * - `brokenIndicFragmentCount === 0`
 */
export function auditScriptPurity7L(script: ComicBookScript): ScriptPurityAuditReport {
  const lang = script.language;
  const rows = collectScannableText(script);
  let foreignScriptLeakCount = 0;
  let unlocalizedEnglishLeakCount = 0;
  let bannedPlaceholderNameCount = 0;
  let fearMongeringTermCount = 0;
  let brokenIndicFragmentCount = 0;
  const diagnostics: string[] = [];

  const heroFirst = (script.heroName || "").split(/\s+/)[0] || "";
  const foreignRxRaw = lang === "en" ? null : buildForeignScriptRegex(lang);

  for (const row of rows) {
    const sample = row.isMantra ? row.text.replace(/\u0950/g, "") : row.text;
    const heroCheck = validateAndRepairHeroName(sample, heroFirst, script.heroName);
    if (heroCheck.leakedNames.length > 0) {
      bannedPlaceholderNameCount += heroCheck.leakedNames.length;
      diagnostics.push(`${row.location}: banned placeholder hero name "${heroCheck.leakedNames.join(",")}"`);
    }
    const fearHits = countFearMongeringTerms(sample);
    if (fearHits.length > 0) {
      fearMongeringTermCount += fearHits.length;
      diagnostics.push(`${row.location}: banned fear phrase "${fearHits.join(",")}"`);
    }
    if (lang !== "en") {
      const brokenHits = sample.match(BROKEN_INDIC_FRAGMENT_RX);
      if (brokenHits && brokenHits.length > 0) {
        brokenIndicFragmentCount += brokenHits.length;
        diagnostics.push(`${row.location}: broken Indic fragment "${brokenHits[0]}"`);
      }
      if (foreignRxRaw) {
        const mForeign = sample.match(new RegExp(foreignRxRaw.source));
        if (mForeign) {
          foreignScriptLeakCount += 1;
          diagnostics.push(`${row.location}: foreign script "${mForeign[0]}" in "${row.text.slice(0, 60)}"`);
        }
      }
      const mEng = sample.match(/\b[A-Za-z]+\b/);
      if (mEng) {
        unlocalizedEnglishLeakCount += 1;
        diagnostics.push(`${row.location}: unlocalized ASCII "${mEng[0]}" in "${row.text.slice(0, 60)}"`);
      }
    }
  }

  return {
    language: lang,
    totalStringsScanned: rows.length,
    foreignScriptLeakCount,
    unlocalizedEnglishLeakCount,
    bannedPlaceholderNameCount,
    fearMongeringTermCount,
    brokenIndicFragmentCount,
    diagnostics,
  };
}
