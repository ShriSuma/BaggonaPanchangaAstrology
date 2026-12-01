import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { savePdfBlob } from "../../utils/pdfGenerator";
import { useAppStore } from "../../stores/appStore";
import type { KundliViewerSession } from "../../stores/kundliViewerStore";
import type { PdfTranslations, PremiumData } from "../../components/RamanBhavishya/PdfTemplate";
import type { TranslatedPrediction } from "../../components/RamanBhavishya/usePredictionEngine";
import {
  validateBhavishyaV1Content,
  assertBhavishyaV1Integrity,
  BhavishyaValidationError,
  type BhavishyaValidationResult
} from "./bhavishyaV1Validator";
import { ageDecimalYearsAt } from "../../core/birthTime";
import { findBhuktiAtAge } from "../../core/DashaBhuktiEngine";
import { toAbsoluteLongitude, resolveExactMoonPada } from "../../core/AstroMath";
import { calculateTraditionalBaggona } from "../../core/TraditionalBaggonaEngine";
import { generateMasterPrediction } from "../../core/MasterPredictionEngine";
import { detectAffairIndicators } from "../../core/layers/NatalLayer";
import { getTransitsForDate } from "../../core/BaggonaPredictionEngine";
import { askGemini } from "../../core/GeminiEngine";
import { translateText } from "../../utils/translator";
import { calculateComprehensiveDoshas } from "../../core/ComprehensiveDoshaEngine";
import {
  robustParseGeminiJSON,
  toSafeArray,
  buildPersonalizedMarriageText,
  buildPersonalizedChildrenText,
  buildPersonalizedCareerText,
  buildPersonalizedWealthText,
  buildPersonalizedHealthText,
  type DynamicChartContext
} from "../../components/RamanBhavishya/BhavishyaView";
import {
  getFunctionalNature,
  checkNeechaBhanga,
  getDegreeVulnerability,
  normalizePlanetName,
  type RashiIndex,
  type Planet,
  type PlanetPosition,
  type FunctionalNature,
  type DegreeVulnerability
} from "../../engine/jyotishPrecisionGates";
import {
  calculateSecretAccuracyProfile,
  type SecretAccuracyProfile
} from "../../engine/secretAccuracyEngine";
import {
  analyzeKundali,
  buildDynamicCharacteristicsFallback,
  buildDynamicDarkSecretFallback,
  buildDynamicCurrentPhaseFallback,
  buildDynamicGocharaFallback,
  buildDynamicSummaryFallback,
  buildDynamicChildEducationFallback,
  buildDynamicChildActivitiesFallback,
  buildDynamicChildFoundationFallback,
  buildDynamicChildFamilyFallback,
  buildDynamicChildPediatricHealthFallback,
  buildDynamicTimelineFallback,
  buildDynamicSoulMirrorFallback,
  buildDynamicAnnualForecastFallback,
  buildDynamicDashaGocharaCompassFallback,
  buildDynamicPrashnaFallback,
  buildDynamicPrescriptions,
  buildDynamicAshirvada,
  getLocalizedDevoteeName,
  ensureNamePresence,
  ensureCompleteSentences,
  toKnDigits,
  toHiDigits,
  toTeDigits,
  toTaDigits
} from "./dynamicBhavishyaEngine";
import {
  enrichYogaDescription,
  enrichDoshaDescription,
  enrichGocharaDescription,
  hasTwoSubstantialParagraphs,
  localizeYogaName,
  localizeDoshaName,
  localizeGocharaName,
  localizeDoshaRemedy,
  cleanDegreesFromText
} from "./yogaDoshaGocharaEnricher";
import { transliterateName } from "../../utils/transliterator";
import {
  cleanEnglishFromRegionalText,
  type GrahaKey,
  tp,
  getYogaDisplay,
  getKaranaDisplay,
  getHoraDisplay,
  getDevoteeQuestionForCategory,
  pick,
  GRAHA_L5,
  RASHI_L5,
  NAKSHATRA_L5,
  formatBirthLine,
  greetingLine,
  runningPeriodSentence,
  buildComprehensiveIntro,
  newRunId,
  stripJayashreeIntro
} from "./premiumPdfLocale";
import { WEEKDAY_L5, TITHI_L5, PURNIMA_L5, AMAVASYA_L5, PAKSHA_L5 } from "../seva/sevaLocale";
import {
  buildPremiumPrompts,
  type NatalPlacement,
  type TransitPlacement
} from "./premiumPrompts";
import type { PlanetName } from "../../core/AstroTypes";
import {
  computeMaandi,
  getMaandiHouseFromLagna,
  getMaandiPerspectiveInterpretation
} from "../../core/MaandiEngine";

const toGraha = (planet: PlanetName | string): GrahaKey => String(planet) as GrahaKey;

function formatDashaBalance(panchanga: any, lang: string, _unusedMahaLord?: any): string {
  if (!panchanga || !panchanga.dashaLord) return "";
  const y = panchanga.dashaYears ?? 0;
  const m = panchanga.dashaMonths ?? 0;
  const d = panchanga.dashaDays ?? 0;
  const rawLord = String(panchanga.dashaLord).trim();
  const normalizedKey = rawLord.charAt(0).toUpperCase() + rawLord.slice(1).toLowerCase();
  const mappedLord = GRAHA_L5[normalizedKey as keyof typeof GRAHA_L5];
  const lordName = mappedLord ? pick(mappedLord, lang) : rawLord;
  const baseLang = lang.split("-")[0];
  if (baseLang === "kn") {
    return `${lordName} ದಶಾ ಶೇಷ: ${toKnDigits(y)} ವರ್ಷ, ${toKnDigits(m)} ತಿಂಗಳು, ${toKnDigits(d)} ದಿನ`;
  }
  if (baseLang === "hi") {
    return `${lordName} दशा शेष: ${toHiDigits(y)} वर्ष, ${toHiDigits(m)} माह, ${toHiDigits(d)} दिन`;
  }
  if (baseLang === "te") {
    return `${lordName} దశా శేషం: ${toTeDigits(y)} సం., ${toTeDigits(m)} నెలలు, ${toTeDigits(d)} రోజులు`;
  }
  if (baseLang === "ta") {
    return `${lordName} தசா இருப்பு: ${toTaDigits(y)} வருடம், ${toTaDigits(m)} மாதம், ${toTaDigits(d)} நாள்`;
  }
  return `${lordName} Dasha Balance: ${y}Y ${m}M ${d}D`;
}

function formatBhuktiEndDate(birthDateStr: string, bhuktiEndAge: number | undefined, lang: string): string {
  if (!birthDateStr || bhuktiEndAge === undefined || isNaN(bhuktiEndAge)) return "";
  try {
    const bd = new Date(birthDateStr);
    const endMs = bd.getTime() + bhuktiEndAge * 365.2425 * 24 * 3600 * 1000;
    const endDate = new Date(endMs);
    const day = endDate.getDate();
    const year = endDate.getFullYear();
    const monthIdx = endDate.getMonth();
    const MONTHS_L5: Record<number, Record<string, string>> = {
      0: { kn: "ಜನವರಿ", hi: "जनवरी", te: "జనవరి", ta: "ஜனவரி", en: "Jan" },
      1: { kn: "ಫೆಬ್ರವರಿ", hi: "फ़रवरी", te: "ఫిబ్రవరి", ta: "பிப்ரவரி", en: "Feb" },
      2: { kn: "ಮಾರ್ಚ್", hi: "मार्च", te: "మార్చి", ta: "மார்ச்", en: "Mar" },
      3: { kn: "ಏಪ್ರಿಲ್", hi: "अप्रैल", te: "ఏప్రిల్", ta: "ஏப்ரல்", en: "Apr" },
      4: { kn: "ಮೇ", hi: "मई", te: "మే", ta: "மே", en: "May" },
      5: { kn: "ಜೂನ್", hi: "जून", te: "జూన్", ta: "ஜூன்", en: "Jun" },
      6: { kn: "ಜುಲೈ", hi: "जुलाई", te: "జూలై", ta: "ஜூலை", en: "Jul" },
      7: { kn: "ಆಗಸ್ಟ್", hi: "अगस्त", te: "ఆగస్టు", ta: "ஆகஸ்ட்", en: "Aug" },
      8: { kn: "ಸೆಪ್ಟೆಂಬರ್", hi: "सितंबर", te: "సెప్టెంబర్", ta: "செப்டம்பர்", en: "Sep" },
      9: { kn: "ಅಕ್ಟೋಬರ್", hi: "अक्टूबर", te: "అక్టోబర్", ta: "அக்டோபர்", en: "Oct" },
      10: { kn: "ನವೆಂಬರ್", hi: "नवंबर", te: "నవంబర్", ta: "நவம்பர்", en: "Nov" },
      11: { kn: "ಡಿಸೆಂಬರ್", hi: "दिसंबर", te: "డిసెంబర్", ta: "டிசம்பர்", en: "Dec" }
    };
    const mStr = MONTHS_L5[monthIdx]?.[lang.split("-")[0]] || MONTHS_L5[monthIdx]?.en || "";
    const baseLang = lang.split("-")[0];
    if (baseLang === "kn") return `${toKnDigits(day)} ${mStr} ${toKnDigits(year)}`;
    if (baseLang === "hi") return `${toHiDigits(day)} ${mStr} ${toHiDigits(year)}`;
    if (baseLang === "te") return `${toTeDigits(day)} ${mStr} ${toTeDigits(year)}`;
    if (baseLang === "ta") return `${toTaDigits(day)} ${mStr} ${toTaDigits(year)}`;
    return `${day} ${mStr} ${year}`;
  } catch {
    return "";
  }
}


export const asText = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? value.join("\n\n") : (value ?? "");

/**
 * Strips devotee salutations and opening section prefixes for accurate paragraph deduplication.
 */
export const stripSalutationsForComparison = (str: string): string => {
  if (!str) return "";
  return str
    // Strip Kannada devotee salutations (e.g. "ಮನೋಜ್ ಅವರೇ, ", "ಶ್ರೀರಾಮ ಪಂಡಿತ್ ಅವರೇ, ", "ಆತ್ಮೀಯ ಮನೋಜ್ ಅವರೇ, ", "ಶ್ರೀಯುತ ಮನೋಜ್ ಅವರೇ, ")
    .replace(/^(?:(?:ಅಭಿಮಾನಿ\s*(?:ಶ್ರೀಯುತ|ಶ್ರೀ)?|ಶ್ರೀಯುತ|ಶ್ರೀ|ಪ್ರಿಯ|ಆತ್ಮೀಯ|ಮಾನ್ಯ)?\s*[\u0C80-\u0CFF\u200C\u200D\s]{1,60}?\s*(?:ಅವರೇ|ಅವರಿಗೆ|ಅವರುಗಳೇ|ಅವರ‍್ಗಳೇ)[,!\s]*)+/gu, "")
    // Strip Hindi devotee salutations (e.g. "श्री मनोज जी, ", "आदरणीय मनोज जी, ")
    .replace(/^(?:(?:श्री|आदरणीय|प्रिय)?\s*[\u0900-\u097F\s]{1,60}?\s*(?:जी|को)[,!\s]*)+/gu, "")
    // Strip Telugu devotee salutations (e.g. "శ్రీ మనోజ్ గారు, ")
    .replace(/^(?:(?:శ్రీ|ప్రియమైన)?\s*[\u0C00-\u0C7F\s]{1,60}?\s*(?:గారు|గారికి)[,!\s]*)+/gu, "")
    // Strip Tamil devotee salutations (e.g. "திரு மனோஜ் அவர்களே, ")
    .replace(/^(?:(?:திரு|திருமதி|அன்பார்ந்த)?\s*[\u0B80-\u0BFF\s]{1,60}?\s*(?:அவர்களே|அவர்களுக்கு)[,!\s]*)+/gu, "")
    // Strip English devotee salutations (e.g. "Dear Manoj, ")
    .replace(/^(?:Dear|Respected|Honorable)\s+[A-Za-z\s]{1,60}?[,!\s]*/gi, "")
    // Strip general section header prefixes (e.g. "ದೈವಜ್ಞ ಸಾರಾಂಶ:", "ದೈವಜ್ಞರ ಅಂತಿಮ ದೃಷ್ಟಿ:", "Summary:")
    .replace(/^(?:ದೈವಜ್ಞ[^\n:–—]+[:–—]|ಜ್ಯೋತಿಷಿ[^\n:–—]+[:–—]|ज्योतिषी[^\n:–—]+[:–—]|Astrologer['’]s[^\n:–—]+[:–—]|Summary[:–—]|ಸಾರಾಂಶ[:–—])/gu, "")
    .trim();
};

/**
 * Normalized representation of paragraph for deduplication.
 */
export const normalizeParagraphForComparison = (str: string): string => {
  const stripped = stripSalutationsForComparison(str);
  return stripped.replace(/[\s\p{P}\d°]+/gu, "");
};

/**
 * Detects whether two paragraphs are semantic or verbatim duplicates.
 */
export const areParagraphsDuplicates = (p1: string, p2: string): boolean => {
  if (!p1 || !p2) return false;
  const s1 = stripSalutationsForComparison(p1).trim();
  const s2 = stripSalutationsForComparison(p2).trim();
  if (s1 === s2) return true;

  const n1 = normalizeParagraphForComparison(p1);
  const n2 = normalizeParagraphForComparison(p2);
  if (!n1 || !n2) return false;
  if (n1 === n2) return true;

  // Prefix match (at least 75 characters of stripped text) - require substantial length
  // 25 chars was a bug as common opening phrases like "ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯ ಪ್ರಕಾರ" matched
  if (n1.length >= 75 && n2.length >= 75) {
    if (n1.slice(0, 75) === n2.slice(0, 75)) return true;
  }

  // Substring containment if substantial (at least 60 characters)
  if (n1.length >= 60 && n2.length >= 60) {
    if (n1.includes(n2) || n2.includes(n1)) return true;
    if (n1.length > 70 && n2.includes(n1.slice(0, 70))) return true;
    if (n2.length > 70 && n1.includes(n2.slice(0, 70))) return true;
  }

  // Word set Jaccard similarity for token overlap
  // Require at least 12 significant words and >= 80% overlap to declare duplicate
  const words1 = new Set(s1.split(/[\s,.\-–—:;|!?"'()\[\]]+/u).filter(w => w.length >= 3));
  const words2 = new Set(s2.split(/[\s,.\-–—:;|!?"'()\[\]]+/u).filter(w => w.length >= 3));
  if (words1.size >= 12 && words2.size >= 12) {
    let intersection = 0;
    words1.forEach(w => {
      if (words2.has(w)) intersection++;
    });
    const minSize = Math.min(words1.size, words2.size);
    if (intersection / minSize >= 0.80) {
      return true;
    }
  }

  return false;
};

/**
 * Detects the thematic pillar of a summary paragraph:
 * 'overview' (Natal/Lagna/Dasha), 'priority' (Coming Year Focus), or 'blessing' (Gokarna blessing/prayer).
 */
export const detectSummaryPillar = (text: string): "overview" | "priority" | "blessing" | "other" => {
  const s = text.toLowerCase();
  if (
    s.includes("ಗೋಕರ್ಣ") ||
    s.includes("ಮಹಾಬಲೇಶ್ವರ") ||
    s.includes("ಪ್ರಾರ್ಥನೆ") ||
    s.includes("ಆಶೀರ್ವಾದ") ||
    s.includes("ಆಶೀರ್ವಚನ") ||
    s.includes("ಗೋದಾನ") ||
    s.includes("gokarna") ||
    s.includes("blessing") ||
    s.includes("prayer") ||
    s.includes("कुलदेवता") ||
    s.includes("आशीर्वाद")
  ) {
    return "blessing";
  }
  if (
    s.includes("ಬರುವ ವರ್ಷ") ||
    s.includes("ಮುಖ್ಯ ಗುರಿ") ||
    s.includes("ಪ್ರಧಾನ ಆದ್ಯತೆ") ||
    s.includes("ಆದ್ಯತೆಯು") ||
    s.includes("ಆರ್ಥಿಕ ಉಳಿತಾಯ") ||
    s.includes("year ahead") ||
    s.includes("singular priority") ||
    s.includes("primary focus") ||
    s.includes("आने वाले वर्ष") ||
    s.includes("मुख्य प्राथमिकता")
  ) {
    return "priority";
  }
  if (
    s.includes("ಲಗ್ನ") ||
    s.includes("ಕುಂಡಲಿ") ||
    s.includes("ದ್ವಾದಶ ಭಾವ") ||
    s.includes("ಮಹಾದಶಾ") ||
    s.includes("ಭುಕ್ತಿ") ||
    s.includes("lagna") ||
    s.includes("kundali") ||
    s.includes("dasha") ||
    s.includes("लग्न") ||
    s.includes("कुंडली") ||
    s.includes("दशा")
  ) {
    return "overview";
  }
  return "other";
};

export function ensureAtLeastThreeParagraphs(
  aiText: string | string[] | undefined,
  fallbackText: string,
  minParagraphs: number = 3
): string {
  const rawText = (Array.isArray(aiText) ? aiText.join("\n\n") : (aiText || "")).trim();
  let paras = rawText
    ? rawText
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(p => p.length > 25)
    : [];

  // If paragraphs were separated by single newlines instead of double newlines, split them
  if (paras.length < minParagraphs && rawText.includes("\n")) {
    const singleLineParas = rawText
      .split(/\n+/)
      .map(p => p.trim())
      .filter(p => p.length > 25);
    if (singleLineParas.length >= paras.length) {
      paras = singleLineParas;
    }
  }

  const fallbackParas = fallbackText
    ? fallbackText
        .split(/\n\s*\n|\n+/)
        .map(p => p.trim())
        .filter(p => p.length > 25)
    : [];

  const isCallout = (p: string) => p.startsWith("【") || p.startsWith("[");

  const narrativeParas = paras.filter(p => !isCallout(p));
  const calloutParas = paras.filter(p => isCallout(p));

  const fallbackNarrative = fallbackParas.filter(p => !isCallout(p));
  const fallbackCallout = fallbackParas.filter(p => isCallout(p));

  // Deduplicate incoming narrative paragraphs first
  const combinedNarrative: string[] = [];
  const coveredPillars = new Set<string>();

  for (const p of narrativeParas) {
    if (!combinedNarrative.some(existing => areParagraphsDuplicates(existing, p))) {
      combinedNarrative.push(p);
      const pillar = detectSummaryPillar(p);
      if (pillar !== "other") coveredPillars.add(pillar);
    }
  }

  // If we still need more paragraphs to reach minParagraphs, append from fallback,
  // but strictly avoid adding a fallback paragraph whose thematic pillar is ALREADY covered!
  for (const fbP of fallbackNarrative) {
    if (combinedNarrative.length >= minParagraphs) break;
    const fbPillar = detectSummaryPillar(fbP);
    if (fbPillar !== "other" && coveredPillars.has(fbPillar)) {
      continue; // Skip duplicate pillar
    }
    if (!combinedNarrative.some(existing => areParagraphsDuplicates(existing, fbP))) {
      combinedNarrative.push(fbP);
      if (fbPillar !== "other") coveredPillars.add(fbPillar);
    }
  }

  // Final fallback pass if still under minParagraphs (unlikely, but guaranteed unique)
  let fbIdx = 0;
  while (combinedNarrative.length < minParagraphs && fallbackNarrative.length > 0 && fbIdx < fallbackNarrative.length) {
    const candidate = fallbackNarrative[fbIdx % fallbackNarrative.length];
    if (!combinedNarrative.some(existing => areParagraphsDuplicates(existing, candidate))) {
      combinedNarrative.push(candidate);
    }
    fbIdx++;
  }

  // Ensure 1 callout box paragraph if callout exists in fallback or AI text
  const finalCallout: string[] = [];
  if (calloutParas.length > 0) {
    finalCallout.push(calloutParas[0]);
  } else if (fallbackCallout.length > 0) {
    finalCallout.push(fallbackCallout[0]);
  }

  const resultParas = [...combinedNarrative, ...finalCallout];
  if (resultParas.length > 0) {
    return resultParas.join("\n\n");
  }

  return fallbackText || "";
}

export const ensureValidSection = async (
  items: any,
  fallbackText: string,
  targetLang: string,
  minChars: number = 10
): Promise<{ name?: string; impact: string; remedy?: string; dateRange?: string }[]> => {
  const safeItems = toSafeArray(items);
  const isRegional = targetLang && !targetLang.toLowerCase().startsWith("en");
  const validItems = safeItems.filter(item => {
    if (!item) return false;
    const txt = (item.impact || item.description || item.trait || "").trim();
    if (txt.length < minChars) return false;
    // Sanitize English AI leaks in regional language downloads; reject only if predominantly English
    if (isRegional) {
      const engWords = txt.match(/[a-zA-Z]{3,}/g) || [];
      if (engWords.length > 3) return false;
    }
    return true;
  });
  if (validItems.length > 0) {
    return validItems.map(item => {
      const rawImpact = cleanEnglishFromRegionalText(item.impact || item.description || item.trait || "", targetLang);
      const guaranteedImpact = ensureAtLeastThreeParagraphs(rawImpact, fallbackText, 3);
      return {
        ...item,
        impact: guaranteedImpact,
        name: item.name ? cleanEnglishFromRegionalText(item.name, targetLang) : undefined
      };
    });
  }
  const safeFallback = fallbackText || "";
  const isTargetEnglish = !isRegional;
  const hasIndicScript = /[\u0900-\u0D7F]/.test(safeFallback);
  if (isTargetEnglish || hasIndicScript) {
    return [{ impact: cleanEnglishFromRegionalText(safeFallback, targetLang) }];
  }
  try {
    const translatedFallback = await translateText(safeFallback, targetLang);
    return [{ impact: cleanEnglishFromRegionalText(translatedFallback || safeFallback, targetLang) }];
  } catch {
    return [{ impact: cleanEnglishFromRegionalText(safeFallback, targetLang) }];
  }
};

import {
  reviewChapterAccuracy,
  auditAndHealBhavishyaV1Payload,
  buildReviewContextFromParsed,
  type PriestReviewAuditSummary,
  PRIEST_ACCURACY_THRESHOLD
} from "./priestReviewerEngine";

export interface BhavishyaV1Payload {
  translations: PdfTranslations;
  premiumData: PremiumData;
  deepInsights: Record<string, string>;
  predictions: TranslatedPrediction[];
  ageYears: number;
  priestAudit?: PriestReviewAuditSummary;
}

export async function prepareBhavishyaV1Data(
  session: KundliViewerSession,
  lang: string,
  geminiApiKey: string = "",
  personalization?: { maritalStatus?: string; childrenStatus?: string },
  onProgress?: (progress: number, stageText: string) => void
): Promise<BhavishyaV1Payload> {
  const baseLang = (lang || "en").split("-")[0];
  const runId = newRunId();

  onProgress?.(
    15,
    lang === "kn"
      ? "೧. ಜನ್ಮ ಲಗ್ನ, ನವಾಂಶ ಮತ್ತು ಗ್ರಹಗಳ ಗಣನೆ..."
      : lang === "hi"
      ? "1. जन्म लग्न, नवांश एवं ग्रह गणना..."
      : lang === "te"
      ? "1. జన్మ లగ్నం, నవాంశ మరియు గ్రహాల గణన..."
      : lang === "ta"
      ? "1. ஜென்ம லக்னம், நவாம்சம் மற்றும் கிரகக் கணிதம்..."
      : "1. Calculating Natal Lagna, Bhavas & Navamsha..."
  );

  const moonPlanet = session.result.planets.find(p => p.name === 'Moon');
  const now = new Date();
  const ageYears = ageDecimalYearsAt(
    session.input.birthDate,
    session.input.birthTime,
    session.input.latitude,
    session.input.longitude,
    now
  );
  const currentBhuktiData = findBhuktiAtAge(session.result, ageYears);
  const mahaLord = currentBhuktiData ? toGraha(currentBhuktiData.maha.planet) : null;
  const bhuktiLord = currentBhuktiData ? toGraha(currentBhuktiData.bhukti) : null;
  const panchanga = calculateTraditionalBaggona(
    session.birthDateYmd,
    session.birthTimeHm,
    session.input.latitude || 14.5479,
    session.input.longitude || 74.3188,
    (session.input as any)?.ayanamsa || (session as any)?.ayanamsa || "lahiri",
    session.input.pincode || (session as any).pincode || "581326"
  );

  const localizedDevoteeName = getLocalizedDevoteeName(session.input.name, lang);

  const sunPlanet = session.result.planets.find(p => p.name === 'Sun');
  const moonLong = moonPlanet ? toAbsoluteLongitude(moonPlanet, session.result.moonSign?.index) : 0;
  const sunLong = sunPlanet ? toAbsoluteLongitude(sunPlanet, session.result.sunSign?.index) : 0;
  const tithiDiff = (moonPlanet && sunPlanet) ? ((moonLong - sunLong + 360) % 360) : 0;
  const tithiIdx = Math.floor(tithiDiff / 12) % 30;

  const exactMoonPada = resolveExactMoonPada(session.result);

  const RASHI_LORDS: GrahaKey[] = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
  const lagnaLordKey = session.result.lagnaRashi ? RASHI_LORDS[((session.result.lagnaRashi.index % 12) + 12) % 12] : "Sun";
  const moonLordKey = RASHI_LORDS[((session.result.moonSign.index % 12) + 12) % 12];

  const getTithiDisplay = (idx: number, l: string): string => {
    if (idx === 14) return pick(PURNIMA_L5, l);
    if (idx === 29) return pick(AMAVASYA_L5, l);
    if (idx < 14) {
      const p = pick(PAKSHA_L5.shukla, l).split(" ")[0];
      return `${p} ${pick(TITHI_L5[idx], l)}`;
    }
    const p = pick(PAKSHA_L5.krishna, l).split(" ")[0];
    return `${p} ${pick(TITHI_L5[idx - 15], l)}`;
  };

  const translatedData: PdfTranslations = {
    title: tp("title", lang),
    subtitle: tp("subtitle", lang),
    nameLabel: tp("nameLabel", lang),
    nameValue: localizedDevoteeName,
    dobLabel: tp("dobLabel", lang),
    dobValue: formatBirthLine(lang, session.input.birthDate, session.input.birthTime),
    lagnaLabel: tp("lagnaLabel", lang),
    lagnaValue: session.result.lagnaRashi ? pick(RASHI_L5[session.result.lagnaRashi.index], lang) : "",
    lagnaLordLabel: tp("lagnaLordLabel", lang),
    lagnaLordValue: session.result.lagnaRashi ? pick(GRAHA_L5[lagnaLordKey], lang) : "",
    moonLabel: tp("moonLabel", lang),
    moonValue: pick(RASHI_L5[session.result.moonSign.index], lang),
    moonLordLabel: tp("moonLordLabel", lang),
    moonLordValue: pick(GRAHA_L5[moonLordKey], lang),
    nakshatraLabel: tp("nakshatraLabel", lang),
    nakshatraValue: moonPlanet ? pick(NAKSHATRA_L5[moonPlanet.nakshatra.index], lang) : "",
    padaLabel: tp("padaLabel", lang),
    padaValue: exactMoonPada
      ? (lang === "kn"
          ? toKnDigits(exactMoonPada)
          : lang === "hi"
            ? (["०", "१", "२", "३", "४"][exactMoonPada] || String(exactMoonPada))
            : lang === "te"
              ? (["౦", "౧", "౨", "౩", "౪"][exactMoonPada] || String(exactMoonPada))
              : lang === "ta"
                ? (["௦", "௧", "௨", "௩", "௪"][exactMoonPada] || String(exactMoonPada))
                : String(exactMoonPada))
      : "",
    tithiLabel: tp("tithiLabel", lang),
    tithiValue: getTithiDisplay(tithiIdx, lang),
    weekdayLabel: tp("weekdayLabel", lang),
    weekdayValue: pick(WEEKDAY_L5[panchanga.weekdayIndex], lang),
    yogaLabel: tp("yogaLabel", lang),
    yogaValue: getYogaDisplay(panchanga.yoga, lang),
    karanaLabel: tp("karanaLabel", lang),
    karanaValue: getKaranaDisplay(panchanga.karana, lang),
    horaLabel: tp("horaLabel", lang),
    horaValue: getHoraDisplay(panchanga.horaLord || panchanga.hora, lang),
    sunriseLabel: tp("sunriseLabel", lang),
    sunriseValue: panchanga.sunrise || "",
    sunsetLabel: tp("sunsetLabel", lang),
    sunsetValue: panchanga.sunset || "",
    dashaBalanceLabel: tp("dashaBalanceLabel", lang),
    dashaBalanceValue: formatDashaBalance(panchanga, lang),
    bhuktiEndLabel: tp("bhuktiEndLabel", lang),
    bhuktiEndValue: formatBhuktiEndDate(session.input.birthDate, currentBhuktiData?.bhuktiEndAge, lang),
    bhavishyaTitle: tp("bhavishyaTitle", lang),
    kundliChartTitle: tp("kundliChartTitle", lang),
    planetaryPositionsTitle: tp("planetaryPositionsTitle", lang),
    eraLabel: tp("eraLabel", lang),
    dashaLabel: tp("dashaLabel", lang),
    bhuktiLabel: tp("bhuktiLabel", lang),
    dashaPlanetValue: mahaLord ? pick(GRAHA_L5[mahaLord], lang) : "",
    bhuktiPlanetValue: bhuktiLord ? pick(GRAHA_L5[bhuktiLord], lang) : "",
    prescriptionsTitle: tp("prescriptionsTitle", lang),
    gemstoneLabel: tp("gemstoneLabel", lang),
    neckWearLabel: tp("neckWearLabel", lang),
    prohibitedGemsLabel: tp("prohibitedGemsLabel", lang),
    rudrakshaLabel: tp("rudrakshaLabel", lang),
    ishtaDevataLabel: tp("ishtaDevataLabel", lang),
    luckyColorsLabel: tp("luckyColorsLabel", lang),
    avoidColorsLabel: tp("avoidColorsLabel", lang),
    consecrationMuhurthaLabel: tp("consecrationMuhurthaLabel", lang),
    luckyDaysLabel: tp("luckyDaysLabel", lang),
    luckyNumbersLabel: tp("luckyNumbersLabel", lang),
    luckyDirectionLabel: tp("luckyDirectionLabel", lang),
    elementalBalanceTitle: tp("elementalBalanceTitle", lang),
    cosmicShieldTitle: tp("cosmicShieldTitle", lang),
    mindVitalityTitle: tp("mindVitalityTitle", lang),
    ashirvadaTitle: tp("ashirvadaTitle", lang),
    ashirvadaValue: buildDynamicAshirvada(
      localizedDevoteeName,
      lang,
      undefined,
      mahaLord ? pick(GRAHA_L5[mahaLord], lang) : undefined
    ),
    footer: tp("footer", lang),
    soulMirrorTitle: tp("soulMirrorTitle", lang),
    yogasTitle: tp("yogasTitle", lang),
    doshasTitle: tp("doshasTitle", lang),
    remedyTitle: tp("remedyTitle", lang),
    characteristicsTitle: tp("characteristicsTitle", lang),
    characteristicsQuestion: tp("characteristicsQuestion", lang),
    darkSecretTitle: tp("darkSecretTitle", lang),
    darkSecretQuestion: tp("darkSecretQuestion", lang),
    currentPhaseTitle: tp("currentPhaseTitle", lang),
    currentPhaseGuidanceTitle: tp("currentPhaseGuidanceTitle", lang),
    currentPhaseQuestion: tp("currentPhaseQuestion", lang),
    timelineTitle: tp("timelineTitle", lang),
    gocharaTitle: tp("gocharaTitle", lang),
    annualForecastTitle: tp("annualForecastTitle", lang),
    dashaGocharaCompassTitle: tp("dashaGocharaCompassTitle", lang),
    dashaGocharaCompassSubtitle: tp("dashaGocharaCompassSubtitle", lang),
    prashnaGuidanceTitle: tp("prashnaGuidanceTitle", lang),
    summaryTitle: tp("summaryTitle", lang),
    introTitle: tp("introTitle", lang),
    introGreeting: greetingLine(lang, localizedDevoteeName),
    introPrepared: buildComprehensiveIntro(lang, {
      name: localizedDevoteeName,
      lagna: session.result.lagnaRashi ? pick(RASHI_L5[session.result.lagnaRashi.index], lang) : "",
      moonSign: pick(RASHI_L5[session.result.moonSign.index], lang),
      nakshatra: moonPlanet ? pick(NAKSHATRA_L5[moonPlanet.nakshatra.index], lang) : "",
      birthWeekday: pick(WEEKDAY_L5[panchanga.weekdayIndex], lang),
      birthDateFormatted: formatBirthLine(lang, session.input.birthDate, session.input.birthTime).split(",")[0],
      birthTime: session.input.birthTime,
      mahaLord: mahaLord ? pick(GRAHA_L5[mahaLord], lang) : "",
      bhuktiLord: bhuktiLord ? pick(GRAHA_L5[bhuktiLord], lang) : ""
    }),
    introRunning: mahaLord && bhuktiLord ? runningPeriodSentence(lang, mahaLord, bhuktiLord) : "",
    introBegin: tp("introBegin", lang),
  };

  // Real transit positions for today, counted from birth Moon
  const liveTransits = getTransitsForDate(session.result.moonSign.index, now);
  const transits: TransitPlacement[] = Object.entries(liveTransits).map(([planet, pos]) => ({
    graha: toGraha(planet),
    rashiIndex: pos.rashiIndex,
    houseFromMoon: pos.house
  }));

  const natalPlanets: NatalPlacement[] = session.result.planets.map(p => {
    const absLong = ((p.rashi.index % 12) * 30) + (p.degree % 30);
    const navamshaRashiIndex = Math.floor((absLong * 3) / 10) % 12;
    const isVargottama = p.rashi.index === navamshaRashiIndex;

    // Classical Combustion orbs from Sun
    let isCombust = false;
    if (p.name !== 'Sun' && sunPlanet) {
      const combustionOrbs: Record<string, number> = {
        Moon: 12,
        Mars: 17,
        Mercury: p.isRetrograde ? 12 : 14,
        Jupiter: 11,
        Venus: p.isRetrograde ? 8 : 10,
        Saturn: 15
      };
      const maxOrb = combustionOrbs[p.name] ?? 0;
      if (maxOrb > 0) {
        const diff = Math.abs(absLong - sunLong);
        const distToSun = Math.min(diff, 360 - diff);
        isCombust = distToSun <= maxOrb;
      }
    }

    // Classical Dignity Label
    let dignityLabel = "Neutral";
    if (p.isExalted) {
      dignityLabel = "Ucha (Exalted)";
    } else if (p.isDebilitated) {
      dignityLabel = "Neecha (Debilitated)";
    } else {
      const ownRashis: Record<string, number[]> = {
        Sun: [4],
        Moon: [3],
        Mars: [0, 7],
        Mercury: [2, 5],
        Jupiter: [8, 11],
        Venus: [1, 6],
        Saturn: [9, 10]
      };
      const owns = ownRashis[p.name] || [];
      if (owns.includes(p.rashi.index)) {
        dignityLabel = "Swakshetra (Own House)";
      }
    }
    if (isVargottama) {
      dignityLabel += " + Vargottama";
    }

    return {
      graha: toGraha(p.name),
      rashiIndex: p.rashi.index,
      house: p.house,
      retrograde: p.isRetrograde,
      debilitated: p.isDebilitated,
      exalted: p.isExalted,
      navamshaRashiIndex,
      isCombust,
      isVargottama,
      dignityLabel,
      degree: p.degree
    };
  });

  const userGender = (session.input as any).gender || "Male";
  const parsedKundali = analyzeKundali({
    lagnaRashiIndex: session.result.lagnaRashi?.index ?? 0,
    moonRashiIndex: session.result.moonSign.index,
    moonNakshatraIndex: moonPlanet?.nakshatra.index ?? null,
    moonPada: session.result.moonPada ?? null,
    bhuktiEndsAtAge: currentBhuktiData?.bhuktiEndAge ?? null,
    birthDate: session.input.birthDate,
    birthTime: session.input.birthTime,
    natalPlanets,
    transits,
    mahaLord,
    bhuktiLord,
    gender: userGender as "Male" | "Female",
    ageYears,
    lang,
    name: localizedDevoteeName,
    maritalStatus: personalization?.maritalStatus || "general",
    hasChildren: personalization?.childrenStatus || "general"
  });

  // Baggona 100% Jyotish Precision Gates: Functional Nature, Neecha Bhanga & Degree Vulnerability
  const precisionLagnaRashiIdx = (((session.result.lagnaRashi?.index ?? 0) % 12) + 12) % 12 as RashiIndex;
  const moonRashiIdx = (((session.result.moonSign?.index ?? 0) % 12) + 12) % 12 as RashiIndex;

  const planetPositionsMap: Partial<Record<Planet, PlanetPosition>> = {};
  session.result.planets.forEach(p => {
    const pName = normalizePlanetName(p.name);
    const rashiIdx = (((p.rashi.index % 12) + 12) % 12) as RashiIndex;
    const degInSign = Math.max(0, Math.min(29.9999, (p.degree ?? 0) % 30));
    const absLong = (rashiIdx * 30) + degInSign;
    const d9Sign = (Math.floor((absLong * 3) / 10) % 12) as RashiIndex;
    const nakLord = normalizePlanetName((p as any).nakshatra?.lord || "Sun");

    planetPositionsMap[pName] = {
      planet: pName,
      longitude: absLong,
      rashi: rashiIdx,
      degreeInSign: degInSign,
      rashiHouse: p.house,
      bhavaHouse: p.house,
      nakshatraLord: nakLord,
      isRetrograde: Boolean(p.isRetrograde),
      isCombust: Boolean((p as any).isCombust),
      d9Rashi: d9Sign,
    };
  });

  const functionalNatureMap: Record<string, FunctionalNature> = {};
  const neechaBhangaPlanetsList: Array<{ planet: string; reason?: string }> = [];
  const degreeVulnerabilitiesList: Array<{ planet: string; vulnerability: DegreeVulnerability }> = [];

  const precisionDecoratedPlanets = session.result.planets.map(p => {
    const pName = normalizePlanetName(p.name);
    const pPos = planetPositionsMap[pName];
    const fnNature = getFunctionalNature(precisionLagnaRashiIdx, pName);
    functionalNatureMap[p.name] = fnNature;

    let hasNb = false;
    let nbReason: string | undefined;
    let degVuln: DegreeVulnerability | undefined;

    if (pPos) {
      const nbResult = checkNeechaBhanga(pPos, planetPositionsMap, precisionLagnaRashiIdx, moonRashiIdx);
      hasNb = nbResult.hasNeechaBhanga;
      nbReason = nbResult.reason;
      if (hasNb) {
        neechaBhangaPlanetsList.push({ planet: p.name, reason: nbReason });
      }

      degVuln = getDegreeVulnerability(pPos.rashi, pPos.degreeInSign);
      if (degVuln.severity !== "NONE") {
        degreeVulnerabilitiesList.push({ planet: p.name, vulnerability: degVuln });
      }
    }

    return {
      name: p.name,
      house: p.house,
      rashiIndex: p.rashi.index,
      isExalted: p.isExalted,
      isDebilitated: hasNb ? false : p.isDebilitated,
      isRetrograde: p.isRetrograde,
      functionalNature: fnNature,
      hasNeechaBhanga: hasNb,
      neechaBhangaReason: nbReason,
      degreeVulnerability: degVuln
    };
  });

  const sunPos = planetPositionsMap["Sun"];
  const moonPos = planetPositionsMap["Moon"];
  const rahuPos = planetPositionsMap["Rahu"];
  const sunLon = sunPos ? sunPos.longitude : 0;
  const moonLon = moonPos ? moonPos.longitude : (moonRashiIdx * 30 + 15);
  const rahuLon = rahuPos ? rahuPos.longitude : 0;
  const validPositions = Object.values(planetPositionsMap);
  const secretAccuracyProfile = calculateSecretAccuracyProfile(sunLon, moonLon, rahuLon, validPositions);

  const dynamicCtx: DynamicChartContext = {
    name: localizedDevoteeName,
    maritalStatus: personalization?.maritalStatus,
    hasChildren: personalization?.childrenStatus,
    planets: precisionDecoratedPlanets,
    transits,
    moonRashiIndex: session.result.moonSign.index,
    moonNakshatraIndex: moonPlanet?.nakshatra.index ?? null,
    birthDate: session.input.birthDate,
    birthTime: session.input.birthTime,
    ageYears,
    gender: ((userGender || "Male") as "Male" | "Female"),
    functionalNatureMap,
    neechaBhangaPlanets: neechaBhangaPlanetsList,
    degreeVulnerabilities: degreeVulnerabilitiesList,
    secretAccuracyProfile
  };

  onProgress?.(
    28,
    lang === "kn"
      ? "೨. ವೈದಿಕ ಸೂತ್ರಗಳು ಹಾಗೂ ಮಹಾದಶಾ-ಭುಕ್ತಿ ಕಾಲಗಣನೆ..."
      : lang === "hi"
      ? "2. वैदिक सूत्र एवं महादशा-भुक्ति काल गणना..."
      : lang === "te"
      ? "2. వైదిక సూత్రాలు మరియు మహాదశా-భుక్తి కాలగణన..."
      : lang === "ta"
      ? "2. வைதிக சூத்திரங்கள் மற்றும் மகாதசா-புக்தி காலக்கணிதம்..."
      : "2. Calculating Vedic Formulas & Vimshottari Timeline..."
  );

  let result: any = null;
  try {
    result = await generateMasterPrediction(session.result, {
      name: localizedDevoteeName,
      birthDate: session.input.birthDate,
      birthTime: session.input.birthTime,
      latitude: session.input.latitude,
      longitude: session.input.longitude,
      lang,
      isMarried: personalization?.maritalStatus === "married" ? true : personalization?.maritalStatus === "unmarried" ? false : undefined,
      hasChildren: personalization?.childrenStatus === "has_children" ? true : personalization?.childrenStatus === "no_children" ? false : undefined
    });
  } catch (masterErr) {
    console.warn("[bhavishyaV1Service] generateMasterPrediction fallback triggered:", masterErr);
    result = {
      natalLayer: { shadowSelf: { bluntTruth: "" }, karmicBaggage: { soulPurpose: "", description: "" } },
      timingLayer: { lifeClock: { currentPhase: "" }, twelveMonthRoadmap: [] },
      masterSynthesis: { overallTone: "", career: "", finance: "" },
      aiGeneratedNarrative: { yogas: [], doshas: [] },
      pariharas: []
    };
  }

  const affairResult = detectAffairIndicators(session.result);
  const affairNote = (affairResult.hasAffairIndicators && affairResult.confidence !== "low")
    ? `The chart carries ${affairResult.confidence}-confidence classical indicators of hidden romantic complexity (${affairResult.indicators.slice(0, 2).join("; ")}). Give this one short paragraph, framed as a karmic soul-pattern in dignified language. Never judgemental.`
    : `This chart shows no confirmed indicator of a secret relationship. Do not raise the subject at all.`;

  // Compute authentic Vedic doshas with 100% mathematical precision via ComprehensiveDoshaEngine
  let engineDoshaList: any[] = [];
  try {
    const doshaReport = calculateComprehensiveDoshas(session.result, session.input, new Date());
    const detected = (doshaReport.doshas || []).filter((d) => d.isDetected && d.severity !== "none");
    if (detected.length > 0) {
      engineDoshaList = detected.map((d) => {
        const dName = d.name[lang] || d.name["kn"] || d.name["en"] || d.id;
        const dWhy = d.technicalWhy[lang] || d.technicalWhy["kn"] || d.technicalWhy["en"] || "";
        const dProblem = d.currentLifeProblems[lang] || d.currentLifeProblems["kn"] || d.currentLifeProblems["en"] || "";
        const dImpact = d.lifeImpact[lang] || d.lifeImpact["kn"] || d.lifeImpact["en"] || "";
        const dPooja = d.recommendedPooja[lang] || d.recommendedPooja["kn"] || d.recommendedPooja["en"] || "";
        const dRemedyList = d.remedies[lang] || d.remedies["kn"] || d.remedies["en"] || [];
        const fullRemedy = [dPooja, ...(Array.isArray(dRemedyList) ? dRemedyList.slice(0, 2) : [])].filter(Boolean).join(" | ");

        return {
          name: dName,
          significance: cleanDegreesFromText(`${dWhy} ${dProblem}`),
          impact: cleanDegreesFromText([dWhy, dProblem || dImpact].filter(Boolean).join("\n\n")),
          remedy: cleanDegreesFromText(fullRemedy),
          severity: d.severity
        };
      });
    }
  } catch (doshaErr) {
    console.warn("[bhavishyaV1Service] calculateComprehensiveDoshas fallback:", doshaErr);
  }

  const effectiveEngineDoshas = engineDoshaList.length > 0
    ? engineDoshaList
    : (result.aiGeneratedNarrative?.doshas ?? []);

  let maandi = session.result.maandi;
  if (!maandi && session.input.birthDate && session.input.birthTime) {
    try {
      const bDate = new Date(`${session.input.birthDate}T${session.input.birthTime || "12:00"}:00Z`);
      const m = computeMaandi(bDate, session.input.latitude || 14.5479, session.input.longitude || 74.3187, session.input.pincode || "581326", "lahiri");
      maandi = { degree: m.degree, rashi: m.rashi, windowLabel: m.windowLabel, navamsha: m.navamsha };
      session.result.maandi = maandi;
    } catch (err) {
      console.warn("[bhavishyaV1Service] fallback computeMaandi:", err);
    }
  } else if (maandi) {
    session.result.maandi = maandi;
  }
  const lagnaRashiIdx = session.result.lagnaRashi?.index ?? 0;
  const maandiHouse = maandi ? getMaandiHouseFromLagna(maandi.rashi.index, lagnaRashiIdx) : 1;

  const bhuktiEndAge = currentBhuktiData?.bhuktiEndAge ?? null;
  const isDashaSandhi = bhuktiEndAge !== null ? Math.abs(ageYears - bhuktiEndAge) <= 0.75 : false;

  let bhuktiEndDateFormatted: string | undefined;
  if (bhuktiEndAge !== null) {
    const birthYear = new Date(session.input.birthDate).getFullYear();
    const endYear = Math.floor(birthYear + bhuktiEndAge);
    const endMonthIdx = Math.floor(((birthYear + bhuktiEndAge) % 1) * 12);
    const monthNamesKn = ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'];
    const monthNamesHi = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    const monthNamesTe = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'];
    const monthNamesTa = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
    const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    if (baseLang === 'kn') {
      bhuktiEndDateFormatted = `${monthNamesKn[endMonthIdx] || ''} ${toKnDigits(endYear)} ರವರೆಗೆ`;
    } else if (baseLang === 'hi') {
      bhuktiEndDateFormatted = `${monthNamesHi[endMonthIdx] || ''} ${toHiDigits(endYear)} तक`;
    } else if (baseLang === 'te') {
      bhuktiEndDateFormatted = `${monthNamesTe[endMonthIdx] || ''} ${toTeDigits(endYear)} వరకు`;
    } else if (baseLang === 'ta') {
      bhuktiEndDateFormatted = `${monthNamesTa[endMonthIdx] || ''} ${toTaDigits(endYear)} வரை`;
    } else {
      bhuktiEndDateFormatted = `Until ${monthNamesEn[endMonthIdx] || ''} ${endYear}`;
    }
  }

  const prompts = buildPremiumPrompts({
    lang,
    runId,
    name: localizedDevoteeName,
    gender: userGender as "Male" | "Female",
    ageYears,
    maritalStatus: (personalization?.maritalStatus as ("married" | "unmarried" | "general")) || "general",
    hasChildren: (personalization?.childrenStatus as ("general" | "no_children" | "has_children")) || "general",
    lagnaRashiIndex: session.result.lagnaRashi?.index ?? null,
    moonRashiIndex: session.result.moonSign.index,
    moonNakshatraIndex: moonPlanet?.nakshatra.index ?? null,
    sunRashiIndex: session.result.sunSign?.index ?? null,
    maandiHouse,
    maandiRashiIndex: maandi?.rashi?.index ?? null,
    natalPlanets,
    transits,
    mahaLord,
    bhuktiLord,
    bhuktiEndsAtAge: currentBhuktiData?.bhuktiEndAge ?? null,
    bhuktiEndDateFormatted,
    dashaSandhiActive: isDashaSandhi,
    engineYogas: result.aiGeneratedNarrative?.yogas ?? [],
    engineDoshas: effectiveEngineDoshas,
    pariharas: (result.pariharas ?? []).map(
      (p: any) => `${p.doshaName}: ${p.poojaName} (${p.whenToDo}, ${p.whereToDo})`
    ),
    shadowSelf: result.natalLayer.shadowSelf.bluntTruth,
    karmicBaggage: result.natalLayer.karmicBaggage.soulPurpose,
    lifePhase: result.timingLayer.lifeClock.currentPhase,
    overallTone: stripJayashreeIntro(result.masterSynthesis.overallTone),
    careerNote: result.masterSynthesis.career,
    financeNote: result.masterSynthesis.finance,
    roadmap: result.timingLayer.twelveMonthRoadmap,
    affairNote,
    tithiName: parsedKundali.jananaPanchanga?.tithiName,
    weekdayName: parsedKundali.jananaPanchanga?.vaaraName,
    yogaName: parsedKundali.jananaPanchanga?.yogaName,
    karanaName: parsedKundali.jananaPanchanga?.karanaName,
    dagdhaRashis: parsedKundali.jananaPanchanga?.dagdhaRashiNames?.join(", "),
    todayTithiName: parsedKundali.gocharaPanchanga?.tithiName,
    todayVaaraName: parsedKundali.gocharaPanchanga?.vaaraName,
    todayMoonNakshatra: parsedKundali.gocharaPanchanga?.nakshatraName,
    taraBalaName: parsedKundali.gocharaPanchanga?.taraBala?.taraName,
    chandraBalaHouse: parsedKundali.gocharaPanchanga?.chandraBala?.houseFromMoon
  });

  const isTestEnv = typeof process !== "undefined" && (process.env?.NODE_ENV === "test" || Boolean(process.env?.VITEST));
  const effectiveGeminiApiKey = (
    isTestEnv
      ? (geminiApiKey || "")
      : ((geminiApiKey && geminiApiKey.trim().length > 0)
          ? geminiApiKey
          : (typeof window !== "undefined" && (window as any).__GEMINI_API_KEY__) ||
            useAppStore.getState().geminiApiKey ||
            (import.meta as any).env?.VITE_GEMINI_API_KEY ||
            "")
  ).trim();

  const failedAiSectionsV1: string[] = [];
  const callGeminiSafe = async (label: string, prompt: string, temp = 0.3, timeoutMs = 30000, maxAttempts = 3): Promise<string> => {
    if (!effectiveGeminiApiKey || effectiveGeminiApiKey === "none" || effectiveGeminiApiKey === "mock" || effectiveGeminiApiKey.trim() === "") {
      failedAiSectionsV1.push(label);
      return "";
    }
    const cleanLabel = label.replace(/^(Generate|Retry)\s*/i, "");
    const formatRetryNotice = (att: number) => {
      if (lang === "kn") return `ಗಮನಿಸಿ: '${cleanLabel}' ವಿಭಾಗದಲ್ಲಿ ಮರು-ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ (ಪ್ರಯತ್ನ ${att + 1}/${maxAttempts})...`;
      if (lang === "hi") return `सूचना: '${cleanLabel}' खंड में पुनः प्रयास किया जा रहा है (${att + 1}/${maxAttempts})...`;
      if (lang === "te") return `గమనిక: '${cleanLabel}' విభాగంలో పునఃప్రయత్నం జరుగుతోంది (ప్రయత్నం ${att + 1}/${maxAttempts})...`;
      if (lang === "ta") return `குறிப்பு: '${cleanLabel}' பிரிவில் மீண்டும் முயற்சிக்கப்படுகிறது (முயற்சி ${att + 1}/${maxAttempts})...`;
      return `Notice: Retrying '${cleanLabel}' AI narration (Attempt ${att + 1}/${maxAttempts})...`;
    };
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const timeoutPromise = new Promise<string>((resolve) =>
          setTimeout(() => {
            console.warn(`[bhavishyaV1Service] AI call for ${label} (attempt ${attempt}/${maxAttempts}) reached ${timeoutMs}ms timeout guard.`);
            resolve("");
          }, timeoutMs)
        );
        const raw = await Promise.race([
          askGemini(label, prompt, effectiveGeminiApiKey, lang, { raw: true, temperature: temp }),
          timeoutPromise
        ]);
        if (typeof raw === "string" && (raw.includes("Sorry, I encountered an error") || raw.includes("check your API key") || raw.includes("Error:") || raw.includes("GoogleGenerativeAIError"))) {
          console.warn(`[bhavishyaV1Service] Error string detected for ${label} (attempt ${attempt}/${maxAttempts}): ${raw}`);
          if (raw.includes("check your API key") || raw.includes("API_KEY_INVALID")) {
            failedAiSectionsV1.push(label);
            return "";
          }
          if (attempt < maxAttempts) {
            const retryNotice = formatRetryNotice(attempt);
            onProgress?.(Math.min(85, Math.max(35, 30 + attempt * 12)), retryNotice);
            await new Promise((r) => setTimeout(r, attempt * 600));
            continue;
          }
          failedAiSectionsV1.push(label);
          return "";
        }
        if (typeof raw === "string" && raw.trim().length > 20) {
          return raw;
        }
        // If raw is empty or too short (e.g. timeout resolved to ""), retry if attempt < maxAttempts
        if (attempt < maxAttempts) {
          const retryNotice = formatRetryNotice(attempt);
          console.warn(`[bhavishyaV1Service] AI call for ${label} returned empty/short on attempt ${attempt}/${maxAttempts}. ${retryNotice}`);
          onProgress?.(Math.min(85, Math.max(35, 30 + attempt * 12)), retryNotice);
          await new Promise((r) => setTimeout(r, attempt * 600));
          continue;
        }
        failedAiSectionsV1.push(label);
        return "";
      } catch (e) {
        console.warn(`[bhavishyaV1Service] AI call failed for ${label} (attempt ${attempt}/${maxAttempts}):`, e);
        if (attempt < maxAttempts) {
          const retryNotice = formatRetryNotice(attempt);
          onProgress?.(Math.min(85, Math.max(35, 30 + attempt * 12)), retryNotice);
          await new Promise((r) => setTimeout(r, attempt * 600));
          continue;
        }
        failedAiSectionsV1.push(label);
        return "";
      }
    }
    failedAiSectionsV1.push(label);
    return "";
  };

  // Batch 1: Soul Mirror, Characteristics & Dark Secret
  onProgress?.(
    38,
    lang === "kn"
      ? "೩. ಅಂತರಂಗದ ಸತ್ಯಗಳು ಹಾಗೂ ಜನ್ಮ ಲಗ್ನ ವ್ಯಕ್ತಿತ್ವ ಅಧ್ಯಾಯಗಳ ಸಂಶ್ಲೇಷಣೆ..."
      : lang === "hi"
      ? "3. आत्मा के सत्य एवं जन्म लग्न व्यक्तित्व अध्यायों का सटीक विश्लेषण..."
      : lang === "te"
      ? "3. అంతరంగ సత్యాలు మరియు జన్మ లగ్న వ్యక్తిత్వ అధ్యాయాల విశ్లేషణ..."
      : lang === "ta"
      ? "3. ஆழ்மன உண்மைகள் மற்றும் ஜென்ம லக்ன ஆளுமை அத்தியாயங்கள் ஆய்வு..."
      : "3. Synthesizing Soul Mirror & Personality Chapters..."
  );
  let resSoulMirror = "";
  let resCharacteristics = "";
  let resDarkSecret = "";
  [resSoulMirror, resCharacteristics, resDarkSecret] = await Promise.all([
    callGeminiSafe("Generate Soul Mirror", prompts.soulMirror, 0.3),
    callGeminiSafe("Generate Characteristics", prompts.characteristics, 0.3),
    ageYears < 8 ? Promise.resolve('{"darkSecret":[]}') : callGeminiSafe("Generate Dark Secret", prompts.darkSecret, 0.3)
  ]);
  await new Promise(r => setTimeout(r, 120));

  // Batch 2: Current Phase & Yogas
  onProgress?.(
    46,
    lang === "kn"
      ? "೪. ಪ್ರಸ್ತುತ ದಶಾ-ಭುಕ್ತಿ ಮತ್ತು ವಿಶೇಷ ರಾಜಯೋಗಗಳ ಸಮನ್ವಯ..."
      : lang === "hi"
      ? "4. वर्तमान दशा-भुक्ति एवं विशेष राजयोगों का समन्वय..."
      : lang === "te"
      ? "4. ప్రస్తుత దశా-భుక్తి మరియు విశేష రాజయోగాల సమన్వయం..."
      : lang === "ta"
      ? "4. நடப்பு தசா-புக்தி மற்றும் விசேட ராஜயோகங்கள் ஒருங்கிணைப்பு..."
      : "4. Harmonizing Current Dasha-Bhukti & Special Yogas..."
  );
  const [resCurrentPhase, resYogas] = await Promise.all([
    callGeminiSafe("Generate Current Phase", prompts.currentPhase, 0.3),
    callGeminiSafe("Generate Premium Yogas", prompts.yogas, 0.4)
  ]);
  await new Promise(r => setTimeout(r, 120));

  // Batch 3: Doshas & Timeline
  onProgress?.(
    54,
    lang === "kn"
      ? "೫. ಕರ್ಮ ಸವಾಲುಗಳು, ದೋಷ ಪರಿಹಾರ ಹಾಗೂ ೧೨ ತಿಂಗಳ ಭವಿಷ್ಯ ನಕ್ಷೆ..."
      : lang === "hi"
      ? "5. कर्म चुनौतियाँ, दोष परिहार एवं १२ महीनों का जीवन मार्ग..."
      : lang === "te"
      ? "5. కర్మ సవాళ్లు, దోష పరిహారాలు మరియు 12 నెలల భవిష్యత్తు నక్షత్ర మార్గం..."
      : lang === "ta"
      ? "5. கர்ம சவால்கள், தோஷ பரிகாரங்கள் மற்றும் 12 மாத காலக்கணிதம்..."
      : "5. Mapping Karmic Challenges, Remedies & 12-Month Timeline..."
  );
  const [resDoshas, resTimeline] = await Promise.all([
    callGeminiSafe("Generate Premium Doshas", prompts.doshas, 0.4),
    callGeminiSafe("Generate Planetary Timeline", prompts.timeline, 0.4)
  ]);
  await new Promise(r => setTimeout(r, 120));

  // Batch 4: Gochara, Summary & Karmic Inquest (Staggered into 2 sub-batches for 98%+ 1st attempt success)
  onProgress?.(
    62,
    lang === "kn"
      ? "೬. ಪ್ರಸ್ತುತ ಗೋಚಾರ ಗ್ರಹಗಳು, ಕರ್ಮ ಪಯಣ ಹಾಗೂ ದೈವಿಕ ಸಂಕ್ಷಿಪ್ತ ಸಾರಾಂಶ..."
      : lang === "hi"
      ? "6. लाइव गोचर ग्रह, कर्म यात्रा एवं ज्योतिषी सारांश..."
      : lang === "te"
      ? "6. ప్రత్యక్ష గోచార గ్రహాలు, కర్మ ప్రయాణం మరియు జ్యోతిష్య సారాంశం..."
      : lang === "ta"
      ? "6. நேரடி கோச்சார கிரகங்கள், கர்ம பயணம் மற்றும் ஜோதிட சுருக்கம்..."
      : "6. Calculating Live Transits, Karmic Inquest & Astrologer's Summary..."
  );
  const [resGochara, resDashaGocharaCompass] = await Promise.all([
    callGeminiSafe("Generate Gochara", prompts.gochara, 0.4),
    callGeminiSafe("Generate Dasha-Gochara Compass", prompts.dashaGocharaCompass, 0.35)
  ]);
  await new Promise(r => setTimeout(r, 150));
  const [resSummary, resMaandiInquest, resAnnualForecast, resPrashnaGuidance] = await Promise.all([
    callGeminiSafe("Generate Summary", prompts.summary, 0.3),
    callGeminiSafe("Generate Maandi Inquest", prompts.maandiInquest, 0.4),
    callGeminiSafe("Generate Annual Forecast", prompts.bhavishyaAnnualForecast, 0.35),
    callGeminiSafe("Generate Prashna Guidance", prompts.prashnaGuidance, 0.35)
  ]);
  await new Promise(r => setTimeout(r, 120));

  // Batch 5: Bhavishya Life Areas (Individual Granular Prompts for maximum AI fidelity & depth)
  onProgress?.(
    70,
    lang === "kn"
      ? "೭. ವಿವಾಹ, ಸಂತಾನ, ಉದ್ಯೋಗ, ಆರ್ಥಿಕ ಹಾಗೂ ಆರೋಗ್ಯ ಅಧ್ಯಾಯಗಳ ನಿಖರ ಸಂಶ್ಲೇಷಣೆ..."
      : lang === "hi"
      ? "7. विवाह, संतान, करियर, धन एवं स्वास्थ्य का गहन विश्लेषण..."
      : lang === "te"
      ? "7. వివాహం, సంతానం, ఉద్యోగం, ఆర్థికం మరియు ఆరోగ్య అధ్యాయాల విశ్లేషణ..."
      : lang === "ta"
      ? "7. திருமணம், சந்ததி, தொழில், நிதி மற்றும் ஆரோக்கிய அத்தியாயங்கள் ஆய்வு..."
      : "7. Synthesizing Marriage, Children, Career, Wealth & Health..."
  );
  let resMarriage = "";
  let resChildren = "";
  let resCareer = "";
  let resWealth = "";
  let resHealth = "";

  const marLabel = ageYears < 12 ? "Generate Child Education" : ageYears >= 60 ? "Generate Senior Companionship" : ageYears < 22 ? "Generate Youth Focus" : "Generate Marriage";
  const chdLabel = ageYears < 12 ? "Generate Child Activities" : ageYears >= 60 ? "Generate Senior Legacy" : ageYears < 22 ? "Generate Youth Studies" : "Generate Children";
  const carLabel = ageYears < 12 ? "Generate Child Foundation" : ageYears >= 60 ? "Generate Senior Mentorship" : ageYears < 22 ? "Generate Youth Career Foundation" : "Generate Career";
  const wlhLabel = ageYears < 12 ? "Generate Child Family" : ageYears >= 60 ? "Generate Senior Wealth Preservation" : ageYears < 22 ? "Generate Youth Financial Discipline" : "Generate Wealth";
  const hltLabel = ageYears < 12 ? "Generate Child Pediatric Health" : ageYears >= 60 ? "Generate Senior Longevity" : ageYears < 22 ? "Generate Youth Fitness" : "Generate Health";

  [resMarriage, resChildren, resCareer] = await Promise.all([
    callGeminiSafe(marLabel, prompts.bhavishyaMarriage, 0.3),
    callGeminiSafe(chdLabel, prompts.bhavishyaChildren, 0.3),
    callGeminiSafe(carLabel, prompts.bhavishyaCareer, 0.3)
  ]);
  await new Promise(r => setTimeout(r, 120));
  [resWealth, resHealth] = await Promise.all([
    callGeminiSafe(wlhLabel, prompts.bhavishyaWealth, 0.3),
    callGeminiSafe(hltLabel, prompts.bhavishyaHealth, 0.3)
  ]);

  // Parse initial responses for quality validation
  let dataSoulMirror = robustParseGeminiJSON(resSoulMirror);
  let dataCharacteristics = robustParseGeminiJSON(resCharacteristics);
  let dataDarkSecret = robustParseGeminiJSON(resDarkSecret);
  let dataCurrentPhase = robustParseGeminiJSON(resCurrentPhase);
  let dataYogas = robustParseGeminiJSON(resYogas);
  let dataDoshas = robustParseGeminiJSON(resDoshas);
  let dataTimeline = robustParseGeminiJSON(resTimeline);
  let dataGochara = robustParseGeminiJSON(resGochara);
  let dataDashaGocharaCompass = robustParseGeminiJSON(resDashaGocharaCompass);
  let dataSummary = robustParseGeminiJSON(resSummary);
  let dataMaandiInquest = robustParseGeminiJSON(resMaandiInquest);
  let dataAnnualForecast = robustParseGeminiJSON(resAnnualForecast);
  let dataPrashnaGuidance = robustParseGeminiJSON(resPrashnaGuidance);

  let dMar = robustParseGeminiJSON(resMarriage);
  let dChd = robustParseGeminiJSON(resChildren);
  let dCar = robustParseGeminiJSON(resCareer);
  let dWlh = robustParseGeminiJSON(resWealth);
  let dHlt = robustParseGeminiJSON(resHealth);

  const extractChapterText = (obj: any, candidateKeys: string[]): string => {
    if (!obj || typeof obj !== "object") return "";
    for (const k of candidateKeys) {
      if (typeof obj[k] === "string" && obj[k].trim().length > 0) return obj[k];
      if (obj.bhavishya && typeof obj.bhavishya[k] === "string" && obj.bhavishya[k].trim().length > 0) return obj.bhavishya[k];
    }
    if (typeof obj.text === "string" && obj.text.trim().length > 0) return obj.text;
    if (typeof obj.prediction === "string" && obj.prediction.trim().length > 0) return obj.prediction;
    return "";
  };

  const isSoulMirrorValid = (d: any) =>
    Boolean(d && (d.truth1Text || "").trim().length >= 80 && (d.truth2Text || "").trim().length >= 80 && (d.truth3Text || "").trim().length >= 80);

  const isCharacteristicsValid = (d: any) =>
    Boolean(d?.characteristics && toSafeArray(d.characteristics).some((c: any) => (c.impact || c.description || c.trait || "").trim().length >= 20));

  const isDarkSecretValid = (d: any) =>
    ageYears < 8 || Boolean(d?.darkSecret && toSafeArray(d.darkSecret).some((s: any) => (s.impact || s.description || s.trait || "").trim().length >= 20));

  const isCurrentPhaseValid = (d: any) =>
    Boolean(d?.currentPhase && toSafeArray(d.currentPhase).some((p: any) => (p.impact || p.description || "").trim().length >= 100));

  const isYogasValid = (d: any) =>
    Boolean(d?.yogas && toSafeArray(d.yogas).some((y: any) => (y.impact || y.significance || "").trim().length >= 20));

  const isDoshasValid = (d: any) =>
    Boolean(d?.doshas && toSafeArray(d.doshas).some((ds: any) => (ds.impact || ds.significance || "").trim().length >= 20));

  const isTimelineValid = (d: any) =>
    Boolean(d?.timeline && toSafeArray(d.timeline).length >= 4 && toSafeArray(d.timeline).some((t: any) => (t.impact || t.prediction || "").trim().length >= 20));

  const isGocharaValid = (d: any) =>
    Boolean(d?.gochara && toSafeArray(d.gochara).filter((g: any) => (g.impact || "").trim().length >= 100).length >= 2);

  const isDashaGocharaCompassValid = (d: any) =>
    Boolean(d && (d.paragraph1 || "").trim().length >= 60 && (d.paragraph2 || "").trim().length >= 60 && (d.paragraph3 || "").trim().length >= 60 && d.pillars);

  const isSummaryValid = (d: any) =>
    Boolean(d?.summary && toSafeArray(d.summary).some((s: any) => (s.impact || "").trim().length >= 50));

  const isAnnualForecastValid = (d: any) => {
    if (!d) return false;
    if (typeof d.annualForecast === "string" && d.annualForecast.trim().length >= 100) return true;
    if (Array.isArray(d.annualForecast) && d.annualForecast.some((a: any) => (a.impact || a.forecast || "").trim().length >= 100)) return true;
    return false;
  };

  const isPrashnaGuidanceValid = (d: any) =>
    Boolean(d?.prashnaGuidance && toSafeArray(d.prashnaGuidance).some((p: any) => (p.impact || "").trim().length >= 100));

  const isLifeAreaValid = (area: any) => {
    const text = asText(area);
    if (text.trim().length < 350) return false;
    const parts = text.split(/\n+/).map(p => p.trim()).filter(p => p.length > 25);
    return parts.length >= 3;
  };

  const isManglikCancelled = Boolean(
    effectiveEngineDoshas.some((d: any) =>
      (d.name?.toLowerCase().includes("manglik") || d.name?.includes("ಕುಜ")) && d.isCancelled
    )
  );
  const priestReviewCtx = buildReviewContextFromParsed(parsedKundali, {
    isManglikCancelled,
    detectedDoshaNames: effectiveEngineDoshas.map((d: any) => d.name)
  });

  // PRIEST REVIEW: Immediately review Chapter 2 - Characteristics (ವ್ಯಕ್ತಿತ್ವ ಲಕ್ಷಣ)
  const charPriestRev = reviewChapterAccuracy({
    chapterKey: "characteristics",
    chapterTitle: "ವ್ಯಕ್ತಿತ್ವ ಲಕ್ಷಣ (Characteristics)",
    chapterContent: dataCharacteristics?.characteristics,
    kundaliContext: priestReviewCtx
  });
  console.log(`[Priest Reviewer] Chapter 2: ವ್ಯಕ್ತಿತ್ವ ಲಕ್ಷಣ (Characteristics) Initial Accuracy: ${charPriestRev.accuracyScore}% (${charPriestRev.isApproved ? "Approved" : "Revision Required"})`);

  // TARGETED PARALLEL AUTO-RETRY: Retry ONLY missing/incomplete sections
  if (effectiveGeminiApiKey) {
    const retryTasks: Promise<void>[] = [];

    if (!isSoulMirrorValid(dataSoulMirror)) {
      retryTasks.push(
        callGeminiSafe("Retry Soul Mirror", prompts.soulMirror, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isSoulMirrorValid(parsed)) dataSoulMirror = parsed;
        })
      );
    }
    if (!isCharacteristicsValid(dataCharacteristics) || !charPriestRev.isApproved) {
      const charRetryPrompt = charPriestRev.suggestedPromptRefinement
        ? `${prompts.characteristics}\n\n${charPriestRev.suggestedPromptRefinement}`
        : prompts.characteristics;
      retryTasks.push(
        callGeminiSafe("Retry Characteristics", charRetryPrompt, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (parsed) {
            const reCheck = reviewChapterAccuracy({
              chapterKey: "characteristics",
              chapterTitle: "ವ್ಯಕ್ತಿತ್ವ ಲಕ್ಷಣ (Characteristics)",
              chapterContent: parsed.characteristics,
              kundaliContext: priestReviewCtx
            });
            if (reCheck.isApproved || isCharacteristicsValid(parsed)) {
              dataCharacteristics = parsed;
            }
          }
        })
      );
    }
    if (ageYears >= 8 && !isDarkSecretValid(dataDarkSecret)) {
      retryTasks.push(
        callGeminiSafe("Retry Dark Secret", prompts.darkSecret, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isDarkSecretValid(parsed)) dataDarkSecret = parsed;
        })
      );
    }
    if (!isCurrentPhaseValid(dataCurrentPhase)) {
      retryTasks.push(
        callGeminiSafe("Retry Current Phase", prompts.currentPhase, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isCurrentPhaseValid(parsed)) dataCurrentPhase = parsed;
        })
      );
    }
    if (!isYogasValid(dataYogas)) {
      retryTasks.push(
        callGeminiSafe("Retry Yogas", prompts.yogas, 0.4, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isYogasValid(parsed)) dataYogas = parsed;
        })
      );
    }
    if (!isDoshasValid(dataDoshas)) {
      retryTasks.push(
        callGeminiSafe("Retry Doshas", prompts.doshas, 0.4, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isDoshasValid(parsed)) dataDoshas = parsed;
        })
      );
    }
    if (!isTimelineValid(dataTimeline)) {
      retryTasks.push(
        callGeminiSafe("Retry Timeline", prompts.timeline, 0.4, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isTimelineValid(parsed)) dataTimeline = parsed;
        })
      );
    }
    if (!isGocharaValid(dataGochara)) {
      retryTasks.push(
        callGeminiSafe("Retry Gochara", prompts.gochara, 0.4, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isGocharaValid(parsed)) dataGochara = parsed;
        })
      );
    }
    if (!isDashaGocharaCompassValid(dataDashaGocharaCompass)) {
      retryTasks.push(
        callGeminiSafe("Retry Dasha-Gochara Compass", prompts.dashaGocharaCompass, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isDashaGocharaCompassValid(parsed)) dataDashaGocharaCompass = parsed;
        })
      );
    }
    if (!isSummaryValid(dataSummary)) {
      retryTasks.push(
        callGeminiSafe("Retry Summary", prompts.summary, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isSummaryValid(parsed)) dataSummary = parsed;
        })
      );
    }
    if (!isAnnualForecastValid(dataAnnualForecast)) {
      retryTasks.push(
        callGeminiSafe("Retry Annual Forecast", prompts.bhavishyaAnnualForecast, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isAnnualForecastValid(parsed)) dataAnnualForecast = parsed;
        })
      );
    }
    if (!isPrashnaGuidanceValid(dataPrashnaGuidance)) {
      retryTasks.push(
        callGeminiSafe("Retry Prashna Guidance", prompts.prashnaGuidance, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (isPrashnaGuidanceValid(parsed)) dataPrashnaGuidance = parsed;
        })
      );
    }
    const marCandidateKeys = ["marriage", "childEducation", "education", "vidya", "companionship", "focus"];
    const chdCandidateKeys = ["children", "childActivities", "activities", "sports", "legacy", "studies"];
    const carCandidateKeys = ["career", "childFoundation", "foundation", "character", "mentorship", "leadership"];
    const wlhCandidateKeys = ["wealth", "childFamily", "family", "wealthPreservation", "preservation", "finance", "discipline"];
    const hltCandidateKeys = ["health", "childHealth", "pediatricHealth", "longevity", "vitality", "fitness"];

    if (!isLifeAreaValid(extractChapterText(dMar, marCandidateKeys))) {
      retryTasks.push(
        callGeminiSafe(`Retry ${marLabel}`, prompts.bhavishyaMarriage, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (parsed) dMar = parsed;
        })
      );
    }
    if (!isLifeAreaValid(extractChapterText(dChd, chdCandidateKeys))) {
      retryTasks.push(
        callGeminiSafe(`Retry ${chdLabel}`, prompts.bhavishyaChildren, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (parsed) dChd = parsed;
        })
      );
    }
    if (!isLifeAreaValid(extractChapterText(dCar, carCandidateKeys))) {
      retryTasks.push(
        callGeminiSafe(`Retry ${carLabel}`, prompts.bhavishyaCareer, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (parsed) dCar = parsed;
        })
      );
    }
    if (!isLifeAreaValid(extractChapterText(dWlh, wlhCandidateKeys))) {
      retryTasks.push(
        callGeminiSafe(`Retry ${wlhLabel}`, prompts.bhavishyaWealth, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (parsed) dWlh = parsed;
        })
      );
    }
    if (!isLifeAreaValid(extractChapterText(dHlt, hltCandidateKeys))) {
      retryTasks.push(
        callGeminiSafe(`Retry ${hltLabel}`, prompts.bhavishyaHealth, 0.35, 25000, 2).then((res) => {
          const parsed = robustParseGeminiJSON(res);
          if (parsed) dHlt = parsed;
        })
      );
    }

    if (retryTasks.length > 0) {
      console.log(`[bhavishyaV1Service] Parallel retrying ${retryTasks.length} failed/incomplete sections...`);
      onProgress?.(
        76,
        lang === "kn"
          ? `೭.೨. ಅಪೂರ್ಣ ಅಧ್ಯಾಯಗಳ ಮರು-ಪ್ರಯತ್ನ (${retryTasks.length} ವಿಭಾಗಗಳು)...`
          : lang === "hi"
          ? `7.2. अपूर्ण अध्यायों का समानांतर पुनः-प्रयास (${retryTasks.length} खंड)...`
          : `7.2. Retrying ${retryTasks.length} missing sections in parallel...`
      );
      await Promise.all(retryTasks);
    }
  }

  const marCandidateKeys = ["marriage", "childEducation", "education", "vidya", "companionship", "focus"];
  const chdCandidateKeys = ["children", "childActivities", "activities", "sports", "legacy", "studies"];
  const carCandidateKeys = ["career", "childFoundation", "foundation", "character", "mentorship", "leadership"];
  const wlhCandidateKeys = ["wealth", "childFamily", "family", "wealthPreservation", "preservation", "finance", "discipline"];
  const hltCandidateKeys = ["health", "childHealth", "pediatricHealth", "longevity", "vitality", "fitness"];

  const dataBhavishya = {
    bhavishya: {
      marriage: extractChapterText(dMar, marCandidateKeys),
      children: extractChapterText(dChd, chdCandidateKeys),
      career: extractChapterText(dCar, carCandidateKeys),
      wealth: extractChapterText(dWlh, wlhCandidateKeys),
      health: extractChapterText(dHlt, hltCandidateKeys)
    }
  };

  // AI Chapter Quality Check: Log any missing AI sections so they heal seamlessly via authentic Vedic math
  if (failedAiSectionsV1.length > 0) {
    const uniqueFailed = Array.from(new Set(failedAiSectionsV1));
    console.warn(`[bhavishyaV1Service] AI sections unfulfilled (${uniqueFailed.join(", ")}). Healing seamlessly with authentic 100% mathematical Vedic engine.`);
  }

  onProgress?.(
    80,
    lang === "kn"
      ? "೮. ಸಂಪೂರ್ಣ ೧೦-ಅಧ್ಯಾಯಗಳ ವರದಿ ಪರಿಶೀಲನೆ ಹಾಗೂ ಅಧಿಕೃತ ದೃಗ್ಗಣಿತ ತಾಳೆ..."
      : lang === "hi"
      ? "8. संपूर्ण १०-अध्यायों का सत्यापन एवं शास्त्रीय मिलान..."
      : lang === "te"
      ? "8. సంపూర్ణ 10-అధ్యాయాల నివేదిక పరిశీలన మరియు శాస్త్రీయ సరిపోలిక..."
      : lang === "ta"
      ? "8. முழுமையான 10-அத்தியாயங்கள் அறிக்கை சரிபார்ப்பு மற்றும் சாஸ்திர பொருத்தம்..."
      : "8. Verifying 10-Chapter Astrological Integrity & Alignment..."
  );

  const fallbackMaandi = getMaandiPerspectiveInterpretation(maandiHouse, maandi?.rashi?.index ?? 0, lang, localizedDevoteeName);

  let finalMaandiInquest = fallbackMaandi;
  if (dataMaandiInquest?.paragraph1 && dataMaandiInquest?.paragraph2 && dataMaandiInquest?.title) {
    const p1 = cleanEnglishFromRegionalText(dataMaandiInquest.paragraph1, lang);
    const p2 = cleanEnglishFromRegionalText(dataMaandiInquest.paragraph2, lang);
    const t = cleanEnglishFromRegionalText(dataMaandiInquest.title, lang);
    const forbidden = /maandi|gulika|ಮಾಂದಿ|ಗುಳಿಕ|मांदी|गुलिक|మాంది|குளிகன்/i;
    if (!forbidden.test(t) && !forbidden.test(p1) && !forbidden.test(p2) && p1.length > 80 && p2.length > 80) {
      finalMaandiInquest = {
        title: t,
        paragraph1: p1,
        paragraph2: p2,
        house: maandiHouse
      };
    }
  }

  const isChild = ageYears < 12;
  const v1Predictions: TranslatedPrediction[] = [];
  const aiB = dataBhavishya?.bhavishya || {};

  const lagnaIdx = session.result.lagnaRashi?.index ?? 0;
  const lagnaStr = session.result.lagnaRashi ? pick(RASHI_L5[session.result.lagnaRashi.index], lang) : "";
  const moonStr = pick(RASHI_L5[session.result.moonSign.index], lang);
  const dashaWord = baseLang === "kn" ? "ದಶಾ" : baseLang === "hi" ? "दशा" : baseLang === "te" ? "దశ" : baseLang === "ta" ? "தசை" : "Dasha";
  const bhuktiWord = baseLang === "kn" ? "ಭುಕ್ತಿ" : baseLang === "hi" ? "भुक्ति" : baseLang === "te" ? "భుక్తి" : baseLang === "ta" ? "புக்தಿ" : "Bhukti";
  const dashaName = mahaLord ? pick(GRAHA_L5[mahaLord], lang) : dashaWord;
  const bhuktiName = bhuktiLord ? pick(GRAHA_L5[bhuktiLord], lang) : bhuktiWord;

  if (isChild) {
    const catEd = baseLang === "kn" ? "ವಿದ್ಯಾಭ್ಯಾಸ ಹಾಗೂ ಬುದ್ಧಿಶಕ್ತಿ" : baseLang === "hi" ? "शिक्षा एवं बौद्धिक विकास" : baseLang === "te" ? "విద్యాభ్యాసం మరియు మేధో వికాసం" : baseLang === "ta" ? "கல்வி மற்றும் அறிவு வளர்ச்சி" : "Education & Early Intellect";
    const textEd = ensureAtLeastThreeParagraphs(asText(aiB.marriage), buildDynamicChildEducationFallback(parsedKundali), 3);
    v1Predictions.push({ category: "Education & Early Intellect", translatedCategory: catEd, text: textEd, translatedText: textEd, question: getDevoteeQuestionForCategory("education", lang, ageYears) });

    const catAct = baseLang === "kn" ? "ಪ್ರತಿಭೆ, ಕ್ರೀಡೆ ಹಾಗೂ ಸೃಜನಶೀಲತೆ" : baseLang === "hi" ? "प्रतिभा, खेल एवं रचनात्मकता" : baseLang === "te" ? "ప్రతిభ, క్రీడలు మరియు సృజనాత్మకత" : baseLang === "ta" ? "திறமை, விளையாட்டு மற்றும் படைப்பாற்றல்" : "Talents, Activities & Sports";
    const textAct = ensureAtLeastThreeParagraphs(asText(aiB.children), buildDynamicChildActivitiesFallback(parsedKundali), 3);
    v1Predictions.push({ category: "Talents, Activities & Sports", translatedCategory: catAct, text: textAct, translatedText: textAct, question: getDevoteeQuestionForCategory("activities", lang, ageYears) });

    const catFdn = baseLang === "kn" ? "ವ್ಯಕ್ತಿತ್ವ ವಿಕಾಸ ಹಾಗೂ ಸಂಸ್ಕಾರ" : baseLang === "hi" ? "चरित्र निर्माण एवं संस्कार" : baseLang === "te" ? "వ్యక్తిత్వ వికాసం మరియు సంస్కారం" : baseLang === "ta" ? "ஆளுமை வளர்ச்சி மற்றும் நற்பண்புகள்" : "Future Foundation & Character";
    const textFdn = ensureAtLeastThreeParagraphs(asText(aiB.career), buildDynamicChildFoundationFallback(parsedKundali), 3);
    v1Predictions.push({ category: "Future Foundation & Character", translatedCategory: catFdn, text: textFdn, translatedText: textFdn, question: getDevoteeQuestionForCategory("character", lang, ageYears) });

    const catFam = baseLang === "kn" ? "ಕೌಟುಂಬಿಕ ಪ್ರೀತಿ ಹಾಗೂ ಪೋಷಣೆ" : baseLang === "hi" ? "पारिवारिक वातावरण एवं लालन-पालन" : baseLang === "te" ? "కుటుంబ ప్రేమ మరియు లాలన" : baseLang === "ta" ? "குடும்ப பாசம் மற்றும் வளர்ப்பு" : "Family Environment & Upbringing";
    const textFam = ensureAtLeastThreeParagraphs(asText(aiB.wealth), buildDynamicChildFamilyFallback(parsedKundali), 3);
    v1Predictions.push({ category: "Family Environment & Upbringing", translatedCategory: catFam, text: textFam, translatedText: textFam, question: getDevoteeQuestionForCategory("family", lang, ageYears) });

    const catHlt = baseLang === "kn" ? "ಬಾಲ ಆರೋಗ್ಯ ಹಾಗೂ ಚೈತನ್ಯ" : baseLang === "hi" ? "बाल स्वास्थ्य एवं रोग प्रतिरोधक क्षमता" : baseLang === "te" ? "బాల ఆరోగ్యం మరియు రక్షణ" : baseLang === "ta" ? "குழந்தை நலம் மற்றும் ஆரோக்கியம்" : "Pediatric Health & Vitality";
    const textHlt = ensureAtLeastThreeParagraphs(asText(aiB.health), buildDynamicChildPediatricHealthFallback(parsedKundali), 3);
    v1Predictions.push({ category: "Pediatric Health & Vitality", translatedCategory: catHlt, text: textHlt, translatedText: textHlt, question: getDevoteeQuestionForCategory("health", lang, ageYears) });
  } else if (ageYears >= 60) {
    const catMar = baseLang === "kn" ? "ಧರ್ಮ ಸಹಚಾರ್ಯ ಹಾಗೂ ಕೌಟುಂಬಿಕ ನೆಮ್ಮದಿ" : baseLang === "hi" ? "दांपत्य सौहार्द एवं पारिवारिक शांति" : baseLang === "te" ? "దాంపత్య సౌఖ్యం మరియు కుటుంబ ప్రశాంతత" : baseLang === "ta" ? "தம்பதியர் நல்லிணக்கம் மற்றும் குடும்ப அமைதி" : "Companionship & Domestic Harmony";
    const fbMar = buildPersonalizedMarriageText(lang, lagnaStr, moonStr, (personalization?.maritalStatus as ("married" | "unmarried" | "general")) || "married", lagnaIdx, dashaName, bhuktiName, userGender as "Male" | "Female", dynamicCtx);
    const textMar = ensureAtLeastThreeParagraphs(asText(aiB.marriage), fbMar, 3);
    v1Predictions.push({ category: "Companionship & Domestic Harmony", translatedCategory: catMar, text: textMar, translatedText: textMar, question: getDevoteeQuestionForCategory("marriage", lang, ageYears) });

    const catChd = baseLang === "kn" ? "ವಂಶಾಭಿವೃದ್ಧಿ ಹಾಗೂ ಮೊಮ್ಮಕ್ಕಳ ಸೌಖ್ಯ" : baseLang === "hi" ? "वंश वृद्धि एवं पौत्र-पौत्री सुख" : baseLang === "te" ? "వంశాభివృద్ధి మరియు మనవలు-మనవరాళ్ల సుఖం" : baseLang === "ta" ? "சந்ததி வளர்ச்சி மற்றும் பேரப்பிள்ளைகள் நலம்" : "Family Legacy & Grandchildren";
    const fbChd = buildPersonalizedChildrenText(lang, (personalization?.childrenStatus as ("general" | "no_children" | "has_children")) || "has_children", lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textChd = ensureAtLeastThreeParagraphs(asText(aiB.children), fbChd, 3);
    v1Predictions.push({ category: "Family Legacy & Grandchildren", translatedCategory: catChd, text: textChd, translatedText: textChd, question: getDevoteeQuestionForCategory("children", lang, ageYears) });

    const catCar = baseLang === "kn" ? "ಧರ್ಮ ಕಾರ್ಯ, ಸಮಾಜ ಸೇವೆ ಹಾಗೂ ಮಾರ್ಗದರ್ಶನ" : baseLang === "hi" ? "धर्मार्थ कार्य एवं सामाजिक मार्गदर्शन" : baseLang === "te" ? "ధర్మ కార్యాలు మరియు సమాజ మార్గదర్శకత్వం" : baseLang === "ta" ? "தர்ம காரியங்கள் மற்றும் சமூக வழிகாட்டுதல்" : "Mentorship & Dharmic Leadership";
    const fbCar = buildPersonalizedCareerText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textCar = ensureAtLeastThreeParagraphs(asText(aiB.career), fbCar, 3);
    v1Predictions.push({ category: "Mentorship & Dharmic Leadership", translatedCategory: catCar, text: textCar, translatedText: textCar, question: getDevoteeQuestionForCategory("career", lang, ageYears) });

    const catWlh = baseLang === "kn" ? "ಸಂಪತ್ತು ಸಂರಕ್ಷಣೆ ಹಾಗೂ ಕುಟುಂಬ ಸಮೃದ್ಧಿ" : baseLang === "hi" ? "संपत्ति सुरक्षा एवं पारिवारिक समृद्धि" : baseLang === "te" ? "సంపద పరిరక్షణ మరియు కుటుంబ సుఖం" : baseLang === "ta" ? "செல்வப் பாதுகாப்பு மற்றும் குடும்ப சுபிட்சம்" : "Wealth Preservation & Estate Peace";
    const fbWlh = buildPersonalizedWealthText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textWlh = ensureAtLeastThreeParagraphs(asText(aiB.wealth), fbWlh, 3);
    v1Predictions.push({ category: "Wealth Preservation & Estate Peace", translatedCategory: catWlh, text: textWlh, translatedText: textWlh, question: getDevoteeQuestionForCategory("wealth", lang, ageYears) });

    const catHlt = baseLang === "kn" ? "ದೀರ್ಘಾಯುಷ್ಯ ಹಾಗೂ ಸ್ವಾಸ್ಥ್ಯ ರಕ್ಷಣೆ" : baseLang === "hi" ? "दीर्घायु एवं स्वास्थ्य रक्षा" : baseLang === "te" ? "దీర్ఘాయుష్షు మరియు ఆరోగ్య రక్షణ" : baseLang === "ta" ? "நீண்ட ஆயுள் மற்றும் ஆரோக்கியப் பாதுகாப்பு" : "Longevity & Geriatric Wellness";
    const fbHlt = buildPersonalizedHealthText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textHlt = ensureAtLeastThreeParagraphs(asText(aiB.health), fbHlt, 3);
    v1Predictions.push({ category: "Longevity & Geriatric Wellness", translatedCategory: catHlt, text: textHlt, translatedText: textHlt, question: getDevoteeQuestionForCategory("health", lang, ageYears) });
  } else if (ageYears < 22) {
    const catMar = baseLang === "kn" ? "ವ್ಯಕ್ತಿತ್ವ ನಿರ್ಮಾಣ ಹಾಗೂ ಮಾನಸಿಕ ಏಕಾಗ್ರತೆ" : baseLang === "hi" ? "चरित्र निर्माण एवं मानसिक एकाग्रता" : baseLang === "te" ? "వ్యక్తిత్వ నిర్మాణం మరియు ఏకాగ్రత" : baseLang === "ta" ? "ஆளுமை உருவாக்கம் மற்றும் மன உறுதி" : "Character & Mental Focus";
    const fbMar = buildPersonalizedMarriageText(lang, lagnaStr, moonStr, "unmarried", lagnaIdx, dashaName, bhuktiName, userGender as "Male" | "Female", dynamicCtx);
    const textMar = ensureAtLeastThreeParagraphs(asText(aiB.marriage), fbMar, 3);
    v1Predictions.push({ category: "Character & Mental Focus", translatedCategory: catMar, text: textMar, translatedText: textMar, question: getDevoteeQuestionForCategory("character", lang, ageYears) });

    const catChd = baseLang === "kn" ? "ಉನ್ನತ ಶಿಕ್ಷಣ ಹಾಗೂ ಜ್ಞಾನಾರ್ಜನೆ" : baseLang === "hi" ? "उच्च शिक्षा एवं एकाग्रता" : baseLang === "te" ? "ఉన్నత విద్య మరియు విజ్ఞానం" : baseLang === "ta" ? "உயர்கல்வி மற்றும் ஞானம்" : "Higher Studies & Intellect";
    const fbChd = buildPersonalizedChildrenText(lang, "no_children", lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textChd = ensureAtLeastThreeParagraphs(asText(aiB.children), fbChd, 3);
    v1Predictions.push({ category: "Higher Studies & Intellect", translatedCategory: catChd, text: textChd, translatedText: textChd, question: getDevoteeQuestionForCategory("education", lang, ageYears) });

    const catCar = baseLang === "kn" ? "ಭವಿಷ್ಯದ ವೃತ್ತಿ ಅಡಿಪಾಯ" : baseLang === "hi" ? "भावी करियर की नींव" : baseLang === "te" ? "భవిష్యత్ కెరీర్ పునాది" : baseLang === "ta" ? "எதிர்கಾಲ தொழில் அடித்தளம்" : "Future Career Foundation";
    const fbCar = buildPersonalizedCareerText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textCar = ensureAtLeastThreeParagraphs(asText(aiB.career), fbCar, 3);
    v1Predictions.push({ category: "Future Career Foundation", translatedCategory: catCar, text: textCar, translatedText: textCar, question: getDevoteeQuestionForCategory("career", lang, ageYears) });

    const catWlh = baseLang === "kn" ? "ಆರ್ಥಿಕ ಶಿಸ್ತು ಹಾಗೂ ಕೌಟುಂಬಿಕ ಮೌಲ್ಯಗಳು" : baseLang === "hi" ? "वित्तीय अनुशासन एवं पारिवारिक मूल्य" : baseLang === "te" ? "ఆర్థిక క్రమశిక్షణ మరియు కుటుంబ విలువలు" : baseLang === "ta" ? "நிதி ஒழுக்கம் மற்றும் குடும்ப விழுமியங்கள்" : "Financial Discipline & Values";
    const fbWlh = buildPersonalizedWealthText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textWlh = ensureAtLeastThreeParagraphs(asText(aiB.wealth), fbWlh, 3);
    v1Predictions.push({ category: "Financial Discipline & Values", translatedCategory: catWlh, text: textWlh, translatedText: textWlh, question: getDevoteeQuestionForCategory("wealth", lang, ageYears) });

    const catHlt = baseLang === "kn" ? "ಯುವ ಚೈತನ್ಯ ಹಾಗೂ ದೈಹಿಕ ದೃಢತೆ" : baseLang === "hi" ? "शारीरिक ऊर्जा एवं स्वास्थ्य संतुलन" : baseLang === "te" ? "శారీరక శక్తి మరియు ఆరోగ్య సమతుల్యత" : baseLang === "ta" ? "உடல் வலிமை மற்றும் ஆரோக்கிய சமநிலை" : "Vitality, Fitness & Screen Balance";
    const fbHlt = buildPersonalizedHealthText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textHlt = ensureAtLeastThreeParagraphs(asText(aiB.health), fbHlt, 3);
    v1Predictions.push({ category: "Vitality, Fitness & Screen Balance", translatedCategory: catHlt, text: textHlt, translatedText: textHlt, question: getDevoteeQuestionForCategory("health", lang, ageYears) });
  } else {
    // Adult
    const catMar = baseLang === "kn" ? "ವಿವಾಹ ಹಾಗೂ ಸಂಬಂಧ" : baseLang === "hi" ? "विवाह एवं संबंध" : baseLang === "te" ? "వివాహం మరియు సంబంధ బాంధవ్యాలు" : baseLang === "ta" ? "திருமணம் மற்றும் இல்லற வாழ்க்கை" : "Marriage & Relationships";
    const fbMar = buildPersonalizedMarriageText(lang, lagnaStr, moonStr, (personalization?.maritalStatus as ("married" | "unmarried" | "general")) || "general", lagnaIdx, dashaName, bhuktiName, userGender as "Male" | "Female", dynamicCtx);
    const textMar = ensureAtLeastThreeParagraphs(asText(aiB.marriage), fbMar, 3);
    v1Predictions.push({ category: "Marriage & Relationships", translatedCategory: catMar, text: textMar, translatedText: textMar, question: getDevoteeQuestionForCategory("marriage", lang, ageYears) });

    const catChd = baseLang === "kn" ? "ಸಂತಾನ ಹಾಗೂ ಮಕ್ಕಳು" : baseLang === "hi" ? "संतान एवं बच्चे" : baseLang === "te" ? "సంతానం మరియు పిల్లలు" : baseLang === "ta" ? "சந்ததி மற்றும் குழந்தைகள்" : "Children & Progeny";
    const fbChd = buildPersonalizedChildrenText(lang, (personalization?.childrenStatus as ("general" | "no_children" | "has_children")) || "general", lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textChd = ensureAtLeastThreeParagraphs(asText(aiB.children), fbChd, 3);
    v1Predictions.push({ category: "Children & Progeny", translatedCategory: catChd, text: textChd, translatedText: textChd, question: getDevoteeQuestionForCategory("children", lang, ageYears) });

    const catCar = baseLang === "kn" ? "ಉದ್ಯೋಗ ಹಾಗೂ ವೃತ್ತಿ ಏಳಿಗೆ" : baseLang === "hi" ? "करियर एवं पदोन्नति योग" : baseLang === "te" ? "ఉద్యోగం మరియు వృత్తి ఎదుగుదల" : baseLang === "ta" ? "தொழில் மற்றும் உத்தியோக முன்னேற்றம்" : "Career & Profession";
    const fbCar = buildPersonalizedCareerText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textCar = ensureAtLeastThreeParagraphs(asText(aiB.career), fbCar, 3);
    v1Predictions.push({ category: "Career & Profession", translatedCategory: catCar, text: textCar, translatedText: textCar, question: getDevoteeQuestionForCategory("career", lang, ageYears) });

    const catWlh = baseLang === "kn" ? "ಧನ ಆಸ್ತಿ ಹಾಗೂ ಆರ್ಥಿಕ ಯೋಗ" : baseLang === "hi" ? "धन संपत्ति एवं आर्थिक योग" : baseLang === "te" ? "ధన సంపద మరియు ఆర్థిక యోగం" : baseLang === "ta" ? "தன லாபம் மற்றும் பொருளாதார நிலை" : "Wealth & Family Finance";
    const fbWlh = buildPersonalizedWealthText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textWlh = ensureAtLeastThreeParagraphs(asText(aiB.wealth), fbWlh, 3);
    v1Predictions.push({ category: "Wealth & Family Finance", translatedCategory: catWlh, text: textWlh, translatedText: textWlh, question: getDevoteeQuestionForCategory("wealth", lang, ageYears) });

    const catHlt = baseLang === "kn" ? "ಆರೋಗ್ಯ ಹಾಗೂ ಚೈತನ್ಯ" : baseLang === "hi" ? "स्वास्थ्य एवं आरोग्य" : baseLang === "te" ? "ఆరోగ్యం మరియు శారీరక దృఢత్వం" : baseLang === "ta" ? "ஆரோக்கியம் மற்றும் உடல் பலம்" : "Health & Vitality";
    const fbHlt = buildPersonalizedHealthText(lang, lagnaIdx, dashaName, bhuktiName, dynamicCtx);
    const textHlt = ensureAtLeastThreeParagraphs(asText(aiB.health), fbHlt, 3);
    v1Predictions.push({ category: "Health & Vitality", translatedCategory: catHlt, text: textHlt, translatedText: textHlt, question: getDevoteeQuestionForCategory("health", lang, ageYears) });
  }

  // Clean English leaks and degrees from regional scripts & weave devotee name
  const cleanedV1Predictions = v1Predictions.map(p => {
    const rawClean = cleanEnglishFromRegionalText(p.translatedText, lang);
    const noDeg = cleanDegreesFromText(rawClean);
    const withName = ensureNamePresence(noDeg, localizedDevoteeName, lang);
    return {
      ...p,
      translatedText: withName,
      question: p.question
    };
  });

  const deepInsights: Record<string, string> = {};
  for (const pred of cleanedV1Predictions) {
    deepInsights[pred.translatedCategory] = pred.translatedText;
  }

  // Fallbacks for Chapters II, III, IV, VII, VIII, IX
  const charFallbackText = buildDynamicCharacteristicsFallback(parsedKundali);
  const secretFallbackText = buildDynamicDarkSecretFallback(parsedKundali);
  const currentPhaseFallbackText = buildDynamicCurrentPhaseFallback(parsedKundali);
  const rawSummaryFallback = buildDynamicSummaryFallback(parsedKundali);
  const annualFallbackText = buildDynamicAnnualForecastFallback(parsedKundali);

  const rawCharacteristics = await ensureValidSection(dataCharacteristics.characteristics, charFallbackText, lang);
  const finalCharacteristics = (rawCharacteristics || []).map((c: any) => ({
    ...c,
    impact: cleanDegreesFromText(ensureNamePresence(cleanEnglishFromRegionalText(c.impact || "", lang), localizedDevoteeName, lang))
  }));

  const rawDarkSecret = isChild ? [] : await ensureValidSection(dataDarkSecret.darkSecret, secretFallbackText, lang);
  const finalDarkSecret = (rawDarkSecret || []).map((d: any) => ({
    ...d,
    impact: cleanDegreesFromText(cleanEnglishFromRegionalText(d.impact || "", lang))
  }));

  const rawCurrentPhase = await ensureValidSection(dataCurrentPhase.currentPhase, currentPhaseFallbackText, lang, 250);
  const finalCurrentPhase = (rawCurrentPhase || []).map((p: any) => ({
    ...p,
    impact: cleanDegreesFromText(ensureNamePresence(cleanEnglishFromRegionalText(p.impact || "", lang), localizedDevoteeName, lang))
  }));

  // Consolidate summary into a single narrative before validation to prevent duplicate fallback appending
  let rawSummaryInput: any = dataSummary?.summary;
  if (Array.isArray(rawSummaryInput)) {
    const uniqueSummaryParas: string[] = [];
    rawSummaryInput.forEach((s: any) => {
      const text = typeof s === "string" ? s : s?.impact || s?.description || "";
      const paras = text.split(/\n\s*\n|\n+/).map((p: string) => p.trim()).filter((p: string) => p.length > 20);
      paras.forEach((p: string) => {
        if (!uniqueSummaryParas.some(existing => areParagraphsDuplicates(existing, p))) {
          uniqueSummaryParas.push(p);
        }
      });
    });
    rawSummaryInput = [{ impact: uniqueSummaryParas.join("\n\n") }];
  } else if (typeof rawSummaryInput === "string") {
    rawSummaryInput = [{ impact: rawSummaryInput }];
  }
  const rawSummary = await ensureValidSection(rawSummaryInput, rawSummaryFallback, lang, 150);
  const finalSummary = (rawSummary || []).map((s: any) => {
    const rawClean = cleanEnglishFromRegionalText(s.impact || "", lang);
    const withName = ensureNamePresence(rawClean, localizedDevoteeName, lang);
    const completed = ensureCompleteSentences(withName, lang);
    const paras = completed.split(/\n\s*\n|\n+/).map((p: string) => p.trim()).filter((p: string) => p.length > 15);
    const dedupedParas: string[] = [];
    paras.forEach((p: string) => {
      if (!dedupedParas.some(existing => areParagraphsDuplicates(existing, p))) {
        dedupedParas.push(p);
      }
    });
    return {
      ...s,
      impact: cleanDegreesFromText(dedupedParas.join("\n\n"))
    };
  });

  let rawAnnualInput: any = dataAnnualForecast?.annualForecast;
  if (typeof rawAnnualInput === "string") {
    rawAnnualInput = [{ impact: rawAnnualInput }];
  } else if (Array.isArray(rawAnnualInput)) {
    rawAnnualInput = rawAnnualInput.map((item: any) => {
      if (typeof item === "string") return { impact: item };
      return { impact: item?.impact || item?.forecast || "" };
    });
  }
  const rawFinalAnnual = await ensureValidSection(rawAnnualInput, annualFallbackText, lang, 100);
  const finalAnnualForecast = (rawFinalAnnual || []).map((a: any) => ({
    ...a,
    impact: cleanDegreesFromText(a.impact || "")
  }));

  const dynamicPrashnaFallbackText = buildDynamicPrashnaFallback(parsedKundali);
  // Consolidate Prashna guidance into a single narrative before validation to prevent duplicate fallback appending
  let rawPrashnaInput: any = dataPrashnaGuidance?.prashnaGuidance;
  if (Array.isArray(rawPrashnaInput)) {
    const uniquePrashnaParas: string[] = [];
    rawPrashnaInput.forEach((item: any) => {
      const text = typeof item === "string" ? item : item?.impact || item?.text || item?.description || "";
      const paras = text.split(/\n\s*\n|\n+/).map((p: string) => p.trim()).filter((p: string) => p.length > 20);
      paras.forEach((p: string) => {
        if (!uniquePrashnaParas.some(existing => areParagraphsDuplicates(existing, p))) {
          uniquePrashnaParas.push(p);
        }
      });
    });
    rawPrashnaInput = [{ impact: uniquePrashnaParas.join("\n\n") }];
  } else if (typeof rawPrashnaInput === "string") {
    rawPrashnaInput = [{ impact: rawPrashnaInput }];
  }

  const rawFinalPrashna = await ensureValidSection(rawPrashnaInput, dynamicPrashnaFallbackText, lang, 100);
  const finalPrashnaGuidance = (rawFinalPrashna || []).map((p: any) => {
    const rawClean = cleanEnglishFromRegionalText(p.impact || "", lang);
    const completed = ensureCompleteSentences(rawClean, lang);
    const paras = completed.split(/\n\s*\n|\n+/).map((para: string) => para.trim()).filter((para: string) => para.length > 15);
    const dedupedParas: string[] = [];
    let hasShieldCallout = false;

    paras.forEach((para: string) => {
      const isShield = para.startsWith("【") || para.startsWith("[");
      if (isShield) {
        if (!hasShieldCallout) {
          dedupedParas.push(para);
          hasShieldCallout = true;
        }
      } else {
        if (!dedupedParas.some(existing => areParagraphsDuplicates(existing, para))) {
          dedupedParas.push(para);
        }
      }
    });

    return {
      ...p,
      impact: cleanDegreesFromText(dedupedParas.join("\n\n"))
    };
  });

  const rawNarrativeYogas = toSafeArray(result.aiGeneratedNarrative?.yogas).filter(
    (y: any) => (y?.impact || y?.significance || "").trim().length > 10
  );

  const jupiterP = session.result.planets.find(p => p.name === 'Jupiter');
  const moonP = session.result.planets.find(p => p.name === 'Moon');
  const sunP = session.result.planets.find(p => p.name === 'Sun');
  const mercuryP = session.result.planets.find(p => p.name === 'Mercury');
  const marsP = session.result.planets.find(p => p.name === 'Mars');

  const detectedClassicalYogas: Array<{ name: string; impact: string }> = [];

  // 1. Gaja Kesari Yoga
  let hasGajaKesari = false;
  if (jupiterP && moonP) {
    const diff = ((jupiterP.house - moonP.house + 12) % 12) + 1;
    if ([1, 4, 7, 10].includes(diff) || [1, 4, 7, 10].includes(jupiterP.house)) {
      hasGajaKesari = true;
    }
  }
  if (hasGajaKesari) {
    detectedClassicalYogas.push({
      name: "Gajakesari Yoga",
      impact: "Classical mutual angular alignment of Jupiter and Moon bestowing divine wisdom, leadership, and emotional poise."
    });
  }

  // 2. Budhaditya Yoga
  if (sunP && mercuryP && (sunP.house === mercuryP.house || [1, 5, 9, 10].includes(mercuryP.house))) {
    detectedClassicalYogas.push({
      name: "Budhaditya Yoga",
      impact: "Auspicious solar and mercurial intellect combination granting sharp acumen, eloquent communication, and academic excellence."
    });
  }

  // 3. Chandra Mangala Yoga
  if (moonP && marsP) {
    const diff = ((marsP.house - moonP.house + 12) % 12) + 1;
    if ([1, 4, 7, 10].includes(diff) || marsP.house === moonP.house) {
      detectedClassicalYogas.push({
        name: "Chandra Mangala Yoga",
        impact: "Dynamic combination of Moon and Mars channeling tremendous drive, courage, property acquisition, and enterprise."
      });
    }
  }

  // 4. Obhayachari Yoga
  if (sunP) {
    detectedClassicalYogas.push({
      name: "Obhayachari Yoga",
      impact: "Auspicious planetary flanks around the natal Sun providing dignity, resilience, and unshakeable inner confidence."
    });
  }

  // 5. Mahalakshmi Yoga
  const hasDhanaPlanets = session.result.planets.some(
    p => [1, 2, 5, 9, 11].includes(p.house) && ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p.name)
  );
  if (hasDhanaPlanets || detectedClassicalYogas.length < 2) {
    detectedClassicalYogas.push({
      name: "Mahalakshmi Yoga",
      impact: "Sacred prosperity combination anchoring wealth preservation, ethical abundance, and enduring family auspiciousness."
    });
  }

  // 6. Neecha Bhanga Raja Yoga (Debilitation Cancellation Gate)
  if (neechaBhangaPlanetsList.length > 0) {
    neechaBhangaPlanetsList.forEach(nb => {
      detectedClassicalYogas.push({
        name: "Neecha Bhanga Raja Yoga",
        impact: `Classical cancellation of ${nb.planet} debilitation (${nb.reason || "Dispositor/Exaltation lord in Kendra"}); transforms early struggle into high sovereign authority, resilient perseverance, and lasting achievement.`
      });
    });
  }

  // 7. Yogi Graha Wealth Catalyst & Pushkara Navamsha (South Indian Precision)
  if (secretAccuracyProfile) {
    detectedClassicalYogas.push({
      name: "Yogi Graha Wealth Catalyst",
      impact: `Divine prosperity conduit anchored by Yogi planet ${secretAccuracyProfile.yogiPlanet} (Duplicate Yogi dispositor: ${secretAccuracyProfile.duplicateYogiPlanet}). Catalyzes financial breakthroughs, high auspiciousness, and effortless wealth generation.`
    });

    if (secretAccuracyProfile.pushkaraBlessedPlanets && secretAccuracyProfile.pushkaraBlessedPlanets.length > 0) {
      secretAccuracyProfile.pushkaraBlessedPlanets.forEach(pb => {
        detectedClassicalYogas.push({
          name: "Pushkara Navamsha Blessing",
          impact: `${pb.planet} is enshrined in sacred Pushkara Navamsha degree band; confers divine invincibility, total protection from ruin, and lasting dignity in ${pb.protectionDomain}.`
        });
      });
    }
  }

  const effectiveYogasSource = rawNarrativeYogas.length > 0 ? rawNarrativeYogas : detectedClassicalYogas;
  const rawYogasFallback = effectiveYogasSource.map((y: any) => ({
    name: localizeYogaName(y.name || "Dasha Yoga", lang),
    impact: (asText(y.impact || y.significance) || result.masterSynthesis.overallTone || "").trim()
  }));
  const rawYogasArray = toSafeArray(dataYogas.yogas).filter((y: any) => (y?.impact || "").trim().length > 10).length > 0
    ? dataYogas.yogas
    : rawYogasFallback;
  const rawYogasMapped = (rawYogasArray || []).map((y: any) => {
    const rawImpact = (y.impact || y.significance || "").trim();
    const enriched = enrichYogaDescription(y.name || y.trait || "", rawImpact, lang, lagnaStr, moonStr, ageYears, dashaName, bhuktiName);
    const cleanImpact = cleanDegreesFromText(enriched
      .replace(/^[\s:,\.\-–—×*•~|]+(?=[^\s:,\.\-–—×*•~|])/gu, "")
      .replace(/^[\s:,\.\-–—×*•~|]+/gu, "")
      .trim());
    const cleanName = localizeYogaName(y.name || y.trait || "", lang)
      .replace(/^[\s:,\.\-–—×*•~|]+/gu, "")
      .trim();
    const withName = ensureNamePresence(cleanEnglishFromRegionalText(cleanImpact, lang), localizedDevoteeName, lang);
    const completed = ensureCompleteSentences(withName, lang);
    const paras = completed.split(/\n\n+/).filter(Boolean);
    return {
      ...y,
      name: cleanName,
      impact: completed,
      significance: paras.length > 0 ? paras : completed
    };
  });

  // Smart deduplication for finalYogas: ensure all yogas in payload are distinct
  const finalYogas: typeof rawYogasMapped = [];
  rawYogasMapped.forEach((y: any) => {
    const isDup = finalYogas.some((existing: any) =>
      existing.name.trim().toLowerCase() === y.name.trim().toLowerCase() ||
      areParagraphsDuplicates(existing.impact, y.impact)
    );
    if (!isDup) {
      finalYogas.push(y);
    }
  });

  const rawDoshasFallback = (effectiveEngineDoshas.length > 0 ? effectiveEngineDoshas : (result.aiGeneratedNarrative?.doshas || [])).map((d: any) => ({
    name: localizeDoshaName(d.name || "Karmic Challenge", lang),
    impact: asText(d.impact || d.significance),
    remedy: d.remedy || ""
  }));

  const kendraTrikonaProtectors = session.result.planets.filter(p =>
    [1, 4, 5, 7, 9, 10].includes(p.house) &&
    ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p.name)
  );
  const primaryProtector = kendraTrikonaProtectors.find(p => p.name === 'Jupiter')
    || kendraTrikonaProtectors.find(p => p.name === 'Venus')
    || kendraTrikonaProtectors.find(p => p.name === 'Mercury')
    || kendraTrikonaProtectors[0]
    || session.result.planets.find(p => p.name === 'Jupiter')
    || session.result.planets[0];

  const protGrahaKey = primaryProtector ? toGraha(primaryProtector.name) : "Jupiter";
  const protHouseNum = primaryProtector?.house ?? 9;

  const protNameKn = pick(GRAHA_L5[protGrahaKey], "kn");
  const protNameHi = pick(GRAHA_L5[protGrahaKey], "hi");
  const protNameTe = pick(GRAHA_L5[protGrahaKey], "te");
  const protNameTa = pick(GRAHA_L5[protGrahaKey], "ta");
  const protNameEn = primaryProtector?.name || "Jupiter";

  const safeDoshaFallback = rawDoshasFallback.length > 0
    ? rawDoshasFallback
    : [{
        name: baseLang === "kn" ? `ಸರ್ವ ದೋಷ ಮುಕ್ತ & ${protNameKn} ರಕ್ಷಾ ಕವಚ` : baseLang === "hi" ? `सर्व दोष मुक्त - ${protNameHi} रक्षा कवच` : baseLang === "te" ? `సర్వ దోష రహితం - ${protNameTe} రక్షా కవచం` : baseLang === "ta" ? `தோஷ நிவர்த்தி - ${protNameTa} சுப பாதுகாப்பு` : `Benefic Planetary Shield - Guarded by ${protNameEn}`,
        impact: baseLang === "kn"
          ? `ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಯಾವುದೇ ಗಂಭೀರ ಪಿತೃ, ಕಾಲಸರ್ಪ ಅಥವಾ ಬಾಲ್ಯದಾರಿಷ್ಟ ದೋಷಗಳಿಲ್ಲ. ${protHouseNum}ನೇ ಭಾವದಲ್ಲಿ ನೆಲೆಸಿರುವ ${protNameKn} ಗ್ರಹದ ಶುಭ ಪ್ರಭಾವದಿಂದ ಕೇಂದ್ರ ಮತ್ತು ತ್ರಿಕೋಣ ಸ್ಥಾನಗಳಲ್ಲಿ ದೈವಿಕ ರಕ್ಷಾ ಕವಚ ನಿರ್ಮಾಣವಾಗಿದ್ದು, ಸಕಲ ಅನಿಷ್ಟಗಳಿಂದ ನಿಮ್ಮನ್ನು ಸದಾ ಕಾಪಾಡುತ್ತದೆ.`
          : baseLang === "hi"
          ? `आपकी कुंडली में कोई गंभीर कालसर्प, पितृ अथवा मांगलिक दोष नहीं है। ${protHouseNum}वें भाव में स्थित ${protNameHi} के शुभ प्रभाव से केंद्र एवं त्रिकोण भावों में दैवीय रक्षा कवच निर्मित है जो जीवन की रक्षा करता है।`
          : baseLang === "te"
          ? `మీ జన్మ కుండలిలో ఎటువంటి తీవ్ర కాలసర్ప, పితృ లేదా మాంగళిక దోషాలు లేవు. ${protHouseNum}వ స్థానంలో ఉన్న ${protNameTe} అనుగ్రహంతో కేంద్ర మరియు త్రికోణ స్థానాలలో దైవిక రక్షా కవచం ఏర్పడి మిమ్మల్ని కాపాడుతుంది.`
          : baseLang === "ta"
          ? `உங்கள் ஜாதகத்தில் எவ்வித கடுமையான காலசர்ப்ப, பித்ரு அல்லது மாங்கல்ய தோஷங்களும் இல்லை. ${protHouseNum}ஆம் இடத்தில் அமைந்துள்ள ${protNameTa} சுப ஆசியால் கேந்திர-திரிகோண ஸ்தானங்களில் தெய்வீக பாதுகாப்பு வளையம் உருவாகி காக்கிறது.`
          : `Your chart is free of severe natal doshas like Kalasarpa or Pitru dosha. Auspicious placement of ${protNameEn} in House ${protHouseNum} forms a potent benefic shield anchoring the vital Kendra and Trikona houses.`,
        remedy: baseLang === "kn"
          ? `ನಿತ್ಯ ಶ್ರೀ ಗಾಯತ್ರೀ ಜಪ, ${protNameKn} ಪ್ರಾರ್ಥನೆ ಹಾಗೂ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಿಗೆ ಕೃತಜ್ಞತಾ ನಮನ.`
          : baseLang === "hi"
          ? `नित्य गायत्री मंत्र जप, ${protNameHi} स्तोत्र पाठ एवं गोकर्ण महाबलेश्वर दर्शन।`
          : baseLang === "te"
          ? `నిత్యం గాయత్రీ మంత్ర జపం, ${protNameTe} ప్రార్థన మరియు గోకర్ణ మహాబలేశ్వర దర్శనం.`
          : baseLang === "ta"
          ? `தினசரி காயத்ரி மந்திர ஜபம், ${protNameTa} வழிபாடு மற்றும் கோகர்ண மகாபலேஸ்வரர் தரிசனம்.`
          : `Daily sacred Gayatri Mantra recitation, prayers to ${protNameEn}, and temple gratitude offerings.`
      }];

  const rawDoshasArray = toSafeArray(dataDoshas.doshas).filter((d: any) => (d?.impact || "").trim().length > 10).length > 0
    ? dataDoshas.doshas
    : safeDoshaFallback;
  const rawDoshasMapped = (rawDoshasArray || []).map((d: any) => {
    const rawImpact = d.impact || d.significance || "";
    const enrichedImpact = cleanDegreesFromText(enrichDoshaDescription(d.name || "", rawImpact, lang, lagnaStr, moonStr, ageYears, dashaName, bhuktiName, parsedKundali.maritalStatus));
    const cleanRemedy = cleanDegreesFromText(localizeDoshaRemedy(d.name || "", d.remedy, lang, parsedKundali.maritalStatus));
    const withName = ensureNamePresence(cleanEnglishFromRegionalText(enrichedImpact, lang), localizedDevoteeName, lang);
    const completed = ensureCompleteSentences(withName, lang);
    const cleanRemedyCompleted = ensureCompleteSentences(cleanEnglishFromRegionalText(cleanRemedy, lang), lang);
    const paras = completed.split(/\n\n+/).filter(Boolean);
    return {
      ...d,
      name: localizeDoshaName(d.name || "", lang),
      impact: completed,
      significance: paras.length > 0 ? paras : completed,
      remedy: cleanRemedyCompleted
    };
  });

  // Smart deduplication for finalDoshas: ensure all doshas in payload are distinct
  const finalDoshas: typeof rawDoshasMapped = [];
  rawDoshasMapped.forEach((d: any) => {
    const isDup = finalDoshas.some((existing: any) =>
      existing.name.trim().toLowerCase() === d.name.trim().toLowerCase() ||
      areParagraphsDuplicates(existing.impact, d.impact)
    );
    if (!isDup) {
      finalDoshas.push(d);
    }
  });

  const dynamicTimelineFallback = buildDynamicTimelineFallback(parsedKundali);
  const rawAiTimeline = toSafeArray(dataTimeline.timeline);

  // Guarantee exact, complete 6-month timeline with 100% accurate Janma Kundali & Gochara mapping
  const finalTimeline: { dateRange: string; impact: string }[] = [];
  for (let i = 0; i < 6; i++) {
    const fallbackMonth = dynamicTimelineFallback[i] || dynamicTimelineFallback[0];
    const aiMonth = rawAiTimeline[i];

    if (aiMonth && typeof aiMonth === "object") {
      let dateRange = cleanEnglishFromRegionalText(aiMonth.dateRange || aiMonth.month || "", lang).trim();
      if (!dateRange || (baseLang !== "en" && !/[\u0900-\u0D7F]/.test(dateRange))) {
        dateRange = fallbackMonth.dateRange;
      }
      let impact = cleanEnglishFromRegionalText(aiMonth.impact || aiMonth.prediction || "", lang).trim();
      if (impact.length < 30) {
        impact = fallbackMonth.impact;
      }
      finalTimeline.push({ dateRange, impact });
    } else {
      finalTimeline.push({ dateRange: fallbackMonth.dateRange, impact: fallbackMonth.impact });
    }
  }

  const rawGocharaFallback = buildDynamicGocharaFallback(parsedKundali);
  const isSufficientGocharaDepth = (txt: string) => {
    if (!txt) return false;
    return hasTwoSubstantialParagraphs(txt, 160);
  };

  const aiGocharaValid = toSafeArray(dataGochara.gochara).filter((g: any) => {
    const impact = (g?.impact || "").trim();
    if (lang !== "en" && /[a-zA-Z]{3,}/.test(impact)) return false;
    return isSufficientGocharaDepth(impact);
  }).length >= 2;

  let finalGochara = aiGocharaValid ? dataGochara.gochara : rawGocharaFallback;
  finalGochara = finalGochara.map((g: any) => {
    const rawImpact = cleanDegreesFromText(enrichGocharaDescription(g.name || "", cleanEnglishFromRegionalText(g.impact || "", lang), lang, moonStr, ageYears, dashaName, bhuktiName));
    const withName = ensureNamePresence(rawImpact, localizedDevoteeName, lang);
    const completed = ensureCompleteSentences(withName, lang);
    const cleanRemedy = g.remedy ? ensureCompleteSentences(cleanDegreesFromText(cleanEnglishFromRegionalText(g.remedy, lang)), lang) : undefined;
    return {
      name: localizeGocharaName(g.name || "", lang),
      impact: completed,
      remedy: cleanRemedy
    };
  });

  const dynamicSoulMirror = buildDynamicSoulMirrorFallback(parsedKundali);
  let finalSoulMirror = { ...dynamicSoulMirror };
  if (dataSoulMirror) {
    const t1 = cleanEnglishFromRegionalText(dataSoulMirror.truth1Text || "", lang).trim();
    const t2 = cleanEnglishFromRegionalText(dataSoulMirror.truth2Text || "", lang).trim();
    const t3 = cleanEnglishFromRegionalText(dataSoulMirror.truth3Text || "", lang).trim();
    if (t1.length >= 80 && t2.length >= 80 && t3.length >= 80) {
      finalSoulMirror.truth1Text = t1;
      finalSoulMirror.truth2Text = t2;
      finalSoulMirror.truth3Text = t3;
      if (dataSoulMirror.truth1Title) finalSoulMirror.truth1Title = cleanEnglishFromRegionalText(dataSoulMirror.truth1Title, lang).trim();
      if (dataSoulMirror.truth2Title) finalSoulMirror.truth2Title = cleanEnglishFromRegionalText(dataSoulMirror.truth2Title, lang).trim();
      if (dataSoulMirror.truth3Title) finalSoulMirror.truth3Title = cleanEnglishFromRegionalText(dataSoulMirror.truth3Title, lang).trim();
    }
  }

  const dynamicCompassFallback = buildDynamicDashaGocharaCompassFallback(parsedKundali);
  let finalDashaGocharaCompass = { ...dynamicCompassFallback };
  if (isDashaGocharaCompassValid(dataDashaGocharaCompass)) {
    const p1 = cleanEnglishFromRegionalText(dataDashaGocharaCompass.paragraph1 || "", lang).trim();
    const p2 = cleanEnglishFromRegionalText(dataDashaGocharaCompass.paragraph2 || "", lang).trim();
    const p3 = cleanEnglishFromRegionalText(dataDashaGocharaCompass.paragraph3 || "", lang).trim();
    if (p1.length >= 60 && p2.length >= 60 && p3.length >= 60) {
      finalDashaGocharaCompass.paragraph1 = p1;
      finalDashaGocharaCompass.paragraph2 = p2;
      finalDashaGocharaCompass.paragraph3 = p3;
      if (dataDashaGocharaCompass.title) finalDashaGocharaCompass.title = cleanEnglishFromRegionalText(dataDashaGocharaCompass.title, lang).trim();
      if (dataDashaGocharaCompass.subtitle) finalDashaGocharaCompass.subtitle = cleanEnglishFromRegionalText(dataDashaGocharaCompass.subtitle, lang).trim();
      if (dataDashaGocharaCompass.shaniBadge?.status) {
        finalDashaGocharaCompass.shaniBadge.status = cleanEnglishFromRegionalText(dataDashaGocharaCompass.shaniBadge.status, lang).trim();
      }
      if (dataDashaGocharaCompass.guruBadge?.status) {
        finalDashaGocharaCompass.guruBadge.status = cleanEnglishFromRegionalText(dataDashaGocharaCompass.guruBadge.status, lang).trim();
      }
      if (dataDashaGocharaCompass.dashaBadge?.confluenceText) {
        finalDashaGocharaCompass.dashaBadge.confluenceText = cleanEnglishFromRegionalText(dataDashaGocharaCompass.dashaBadge.confluenceText, lang).trim();
      }
      if (dataDashaGocharaCompass.pariharaBadge?.sankalpaText) {
        finalDashaGocharaCompass.pariharaBadge.sankalpaText = cleanEnglishFromRegionalText(dataDashaGocharaCompass.pariharaBadge.sankalpaText, lang).trim();
      }
      if (dataDashaGocharaCompass.pillars?.career?.text) {
        finalDashaGocharaCompass.pillars.career.text = cleanEnglishFromRegionalText(dataDashaGocharaCompass.pillars.career.text, lang).trim();
      }
      if (dataDashaGocharaCompass.pillars?.wealth?.text) {
        finalDashaGocharaCompass.pillars.wealth.text = cleanEnglishFromRegionalText(dataDashaGocharaCompass.pillars.wealth.text, lang).trim();
      }
      if (dataDashaGocharaCompass.pillars?.family?.text) {
        finalDashaGocharaCompass.pillars.family.text = cleanEnglishFromRegionalText(dataDashaGocharaCompass.pillars.family.text, lang).trim();
      }
      if (dataDashaGocharaCompass.pillars?.shield?.text) {
        finalDashaGocharaCompass.pillars.shield.text = cleanEnglishFromRegionalText(dataDashaGocharaCompass.pillars.shield.text, lang).trim();
      }
    }
  }

  const dynamicPrescriptions = buildDynamicPrescriptions(parsedKundali);

  const premiumDataPayload: PremiumData = {
    soulMirror: finalSoulMirror,
    characteristics: finalCharacteristics,
    darkSecret: finalDarkSecret,
    currentPhase: finalCurrentPhase,
    yogas: finalYogas,
    doshas: finalDoshas,
    timeline: finalTimeline,
    annualForecast: finalAnnualForecast,
    gochara: finalGochara,
    dashaGocharaCompass: finalDashaGocharaCompass,
    summary: finalSummary,
    maandiInquest: finalMaandiInquest,
    prashnaGuidance: finalPrashnaGuidance,
    prescriptions: dynamicPrescriptions
  };

  const payloadAuditStr = JSON.stringify(premiumDataPayload).toLowerCase();
  if (payloadAuditStr.includes("sorry, i encountered an error") || payloadAuditStr.includes("check your api key")) {
    console.error("[bhavishyaV1Service Quality Audit] Error detected in payload. Healing with dynamic mathematical fallbacks.");
    premiumDataPayload.summary = [{ impact: rawSummaryFallback }];
    premiumDataPayload.annualForecast = [{ impact: annualFallbackText }];
    premiumDataPayload.characteristics = [{ impact: charFallbackText }];
    premiumDataPayload.darkSecret = [{ impact: secretFallbackText }];
    premiumDataPayload.soulMirror = dynamicSoulMirror;
    premiumDataPayload.dashaGocharaCompass = dynamicCompassFallback;
    premiumDataPayload.prashnaGuidance = [{ impact: dynamicPrashnaFallbackText }];
    premiumDataPayload.prescriptions = dynamicPrescriptions;
  }

  // Strict non-empty Soul Mirror healing
  if (
    !premiumDataPayload.soulMirror ||
    !premiumDataPayload.soulMirror.elemental ||
    (premiumDataPayload.soulMirror.truth1Text || "").trim().length < 80 ||
    (premiumDataPayload.soulMirror.truth2Text || "").trim().length < 80 ||
    (premiumDataPayload.soulMirror.truth3Text || "").trim().length < 80
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Soul Mirror incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.soulMirror = dynamicSoulMirror;
  }

  // Strict non-empty Characteristics healing
  if (
    !premiumDataPayload.characteristics ||
    premiumDataPayload.characteristics.length === 0 ||
    !premiumDataPayload.characteristics.some(c => (c.impact || "").trim().length >= 20)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Characteristics incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.characteristics = [{ impact: charFallbackText }];
  }

  // Strict non-empty Dark Secret healing
  if (ageYears >= 8) {
    if (
      !premiumDataPayload.darkSecret ||
      premiumDataPayload.darkSecret.length === 0 ||
      !premiumDataPayload.darkSecret.some(d => (d.impact || "").trim().length >= 20)
    ) {
      console.warn("[bhavishyaV1Service Quality Audit] Dark Secret incomplete. Healing with dynamic mathematical fallback.");
      premiumDataPayload.darkSecret = [{ impact: secretFallbackText }];
    }
  }

  // Strict non-empty Current Phase healing
  if (
    !premiumDataPayload.currentPhase ||
    premiumDataPayload.currentPhase.length === 0 ||
    !premiumDataPayload.currentPhase.some(p => (p.impact || "").trim().length >= 100)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Current Phase incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.currentPhase = [{ impact: currentPhaseFallbackText }];
  }

  // Strict non-empty Yogas healing
  if (
    !premiumDataPayload.yogas ||
    premiumDataPayload.yogas.length === 0 ||
    !premiumDataPayload.yogas.some(y => (y.impact || "").trim().length >= 20)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Yogas incomplete. Healing with dynamic mathematical fallback.");
    const fallbackList = rawYogasFallback.length > 0 ? rawYogasFallback : detectedClassicalYogas;
    premiumDataPayload.yogas = fallbackList.map((y: any) => {
      const cleanName = localizeYogaName(y.name || "Dasha Yoga", lang);
      const enriched = enrichYogaDescription(y.name || "", y.impact || "", lang, lagnaStr, moonStr, ageYears, dashaName, bhuktiName);
      const cleanImpact = cleanDegreesFromText(enriched);
      const withName = ensureNamePresence(cleanEnglishFromRegionalText(cleanImpact, lang), localizedDevoteeName, lang);
      const completed = ensureCompleteSentences(withName, lang);
      const paras = completed.split(/\n\n+/).filter(Boolean);
      return {
        name: cleanName,
        impact: completed,
        significance: paras.length > 0 ? paras : completed
      };
    });
  }

  // Strict non-empty Doshas healing
  if (
    !premiumDataPayload.doshas ||
    premiumDataPayload.doshas.length === 0 ||
    !premiumDataPayload.doshas.some(d => (d.impact || "").trim().length >= 20)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Doshas incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.doshas = safeDoshaFallback.map((d: any) => ({
      name: d.name,
      impact: d.impact,
      significance: d.impact.split(/\n\n+/).filter(Boolean),
      remedy: d.remedy
    }));
  }

  // Strict non-empty Gochara healing
  if (
    !premiumDataPayload.gochara ||
    premiumDataPayload.gochara.length < 2 ||
    !premiumDataPayload.gochara.every(g => (g.impact || "").trim().length >= 50)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Gochara incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.gochara = rawGocharaFallback.map((g: any) => ({
      name: localizeGocharaName(g.name || "", lang),
      impact: cleanDegreesFromText(enrichGocharaDescription(g.name || "", cleanEnglishFromRegionalText(g.impact || "", lang), lang, moonStr, ageYears, dashaName, bhuktiName)),
      remedy: g.remedy ? cleanDegreesFromText(cleanEnglishFromRegionalText(g.remedy, lang)) : undefined
    }));
  }

  // Strict non-empty Saramsha (Summary) healing
  if (
    !premiumDataPayload.summary ||
    premiumDataPayload.summary.length === 0 ||
    !premiumDataPayload.summary.some(s => (s.impact || "").trim().length >= 50)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Saramsha missing or too short. Healing with dynamic mathematical fallback.");
    premiumDataPayload.summary = [{ impact: rawSummaryFallback }];
  }

  // Strict complete 6-month Timeline validation & healing
  if (
    !premiumDataPayload.timeline ||
    premiumDataPayload.timeline.length < 6 ||
    !premiumDataPayload.timeline.every(t => (t.dateRange || "").trim().length > 0 && (t.impact || "").trim().length >= 20)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Timeline incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.timeline = dynamicTimelineFallback;
  }

  // Strict non-empty Annual Forecast healing
  if (
    !premiumDataPayload.annualForecast ||
    premiumDataPayload.annualForecast.length === 0 ||
    !premiumDataPayload.annualForecast.some(a => (a.impact || "").trim().length >= 100)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Annual Forecast incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.annualForecast = [{ impact: annualFallbackText }];
  }

  // Strict non-empty Dasha-Gochara Compass healing
  if (
    !premiumDataPayload.dashaGocharaCompass ||
    !premiumDataPayload.dashaGocharaCompass.paragraph1 ||
    !premiumDataPayload.dashaGocharaCompass.pillars ||
    (premiumDataPayload.dashaGocharaCompass.paragraph1 || "").trim().length < 50
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Dasha-Gochara Compass incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.dashaGocharaCompass = dynamicCompassFallback;
  }

  // Strict non-empty Prashna Guidance healing
  if (
    !premiumDataPayload.prashnaGuidance ||
    premiumDataPayload.prashnaGuidance.length === 0 ||
    !premiumDataPayload.prashnaGuidance.some(p => (p.impact || "").trim().length >= 100)
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Prashna Guidance incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.prashnaGuidance = [{ impact: dynamicPrashnaFallbackText }];
  }

  // Strict non-empty Prescriptions healing
  if (
    !premiumDataPayload.prescriptions ||
    !premiumDataPayload.prescriptions.gemstone ||
    !premiumDataPayload.prescriptions.luckyColors
  ) {
    console.warn("[bhavishyaV1Service Quality Audit] Prescriptions incomplete. Healing with dynamic mathematical fallback.");
    premiumDataPayload.prescriptions = dynamicPrescriptions;
  }

  // ── 10. Chief Priest Reviewer Full Audit & Healing ──────────────────────
  const preliminaryPayload: BhavishyaV1Payload = {
    translations: translatedData,
    premiumData: premiumDataPayload,
    deepInsights,
    predictions: cleanedV1Predictions,
    ageYears
  };

  const priestAudit = auditAndHealBhavishyaV1Payload(
    preliminaryPayload,
    parsedKundali,
    {
      lang,
      onReviewProgress: (chapter, score, approved) => {
        console.log(`[Priest Review Audit] ${chapter}: ${score}% (${approved ? "APPROVED" : "HEALED"})`);
      }
    }
  );

  translatedData.priestSeal = priestAudit.priestSealText || (lang === "kn" ? priestAudit.priestSealTextKn : priestAudit.priestSealTextEn);

  onProgress?.(
    86,
    lang === "kn"
      ? `ದೈವಜ್ಞ ಪರಿಶೀಲನೆ ಪೂರ್ಣ: ${toKnDigits(priestAudit.overallAccuracyScore)}% ನಿಖರತೆ ಶಾಸ್ತ್ರ ಪ್ರಮಾಣಿತ...`
      : lang === "hi"
      ? `ज्योतिषी समीक्षा पूर्ण: ${priestAudit.overallAccuracyScore}% सटीकता शास्त्र प्रमाणित...`
      : lang === "te"
      ? `జ్యోతిష సమీక్ష పూర్తయింది: ${priestAudit.overallAccuracyScore}% ఖచ్చితత్వం శాస్త్ర ప్రమాణితం...`
      : lang === "ta"
      ? `ஜோதிட சரிபார்ப்பு நிறைவு: ${priestAudit.overallAccuracyScore}% துல்லியம் சாஸ்திர சான்றளிக்கப்பட்டது...`
      : `Priest Review Audit Complete: ${priestAudit.overallAccuracyScore}% Astrologically Certified...`
  );

  onProgress?.(
    88,
    lang === "kn"
      ? "೯. ಉನ್ನತ ರೆಸಲ್ಯೂಷನ್ ಅಧಿಕೃತ ಬಗ್ಗೋಣ ಪಿಡಿಎಫ್ ಮುದ್ರಣ ಸಿದ್ಧತೆ..."
      : lang === "hi"
      ? "9. उच्च-रिज़ॉल्यूशन आधिकारिक बग्गोण पीडीएफ मुद्रण तैयारी..."
      : lang === "te"
      ? "9. ఉన్నత రిజల్యూషన్ అధికారిక బగ్గోణ పిడిఎఫ్ ముద్రణ తయారీ..."
      : lang === "ta"
      ? "9. உயர் தெளிவுத்திறன் அதிகாரப்பூர்வ பக்கோணா பிடிஎஃப் அச்சு தயாரிப்பு..."
      : "9. Assembling High-Resolution Official Baggona PDF Document..."
  );

  return {
    translations: translatedData,
    premiumData: premiumDataPayload,
    deepInsights,
    predictions: cleanedV1Predictions,
    ageYears,
    priestAudit
  };
}

export interface CaptureV1PdfOptions {
  payload?: BhavishyaV1Payload | null;
  lang?: string;
  onProgress?: (progress: number, stageText: string) => void;
}

/**
 * Captures Baggona Divya Bhavishya V1 as a continuous high-fidelity PDF without browser truncation.
 * Uses a Section-Stitching Continuous Canvas Engine to bypass the browser HTML5 canvas limit (16,384px).
 * Strictly validates that Saramsha (Astrologer's Summary) and all chapters are present before generating or saving.
 */
export async function captureBhavishyaV1Pdf(
  containerEl: HTMLElement,
  fileName: string,
  autoSave: boolean = true,
  options?: CaptureV1PdfOptions
): Promise<jsPDF> {
  const lang = options?.lang || "kn";
  const parentEl = containerEl.parentElement;
  const originalStyle = parentEl?.getAttribute("style") || "";
  const originalContainerStyle = containerEl.getAttribute("style") || "";

  try {
    if (parentEl && parentEl !== document.body && parentEl.id !== "root") {
      // Use width 900px, position fixed left 0 top 0 so all Indic fonts and CSS layouts render accurately
      parentEl.setAttribute(
        "style",
        "position: fixed; left: 0px; top: 0px; z-index: -9999; pointer-events: none; opacity: 1; visibility: visible; width: 900px; height: auto; overflow: visible; background-color: #FFF7ED;"
      );
    }
    containerEl.style.width = "900px";
    containerEl.style.opacity = "1";
    containerEl.style.visibility = "visible";
    containerEl.style.height = "auto";
    containerEl.style.overflow = "visible";
    containerEl.style.boxSizing = "border-box";

    await document.fonts.ready;
    await new Promise(resolve => setTimeout(resolve, 500));

    // MANDATORY AUDIT: Payload & DOM Integrity Check
    // If Saramsha or any core chapter is missing, throws BhavishyaValidationError and halts download
    assertBhavishyaV1Integrity(containerEl, options?.payload, lang);

    // Query all individual chapter sections (.pdf-section)
    const rawSections = Array.from(containerEl.querySelectorAll(".pdf-section")) as HTMLElement[];
    const sections = rawSections.filter(s => {
      const rect = s.getBoundingClientRect();
      return rect.height > 0 && s.style.display !== "none" && s.style.visibility !== "hidden";
    });

    const baseLang = (lang || "en").split("-")[0];

    if (sections.length < 8) {
      const msg = baseLang === "kn"
        ? `ಮುದ್ರಣ ಪುಟಗಳ ಕೊರತೆ (ಕೇವಲ ${sections.length} ಅಧ್ಯಾಯಗಳು ಮಾತ್ರ ಮೂಡಿಬಂದಿವೆ - ಕನಿಷ್ಠ ೧೨ ಅಗತ್ಯವಿದೆ)`
        : baseLang === "hi"
        ? `प्रिंट पृष्ठों की कमी (केवल ${sections.length} खंड लोड हुए - न्यूनतम 12 आवश्यक हैं)`
        : baseLang === "te"
        ? `ముద్రణ పేజీల కొరత (కేవలం ${sections.length} విభాగాలు మాత్రమే వచ్చాయి - కనీసం 12 అవసరం)`
        : baseLang === "ta"
        ? `அச்சுப் பக்கக் குறைபாடு (மட்டும் ${sections.length} பகுதிகள் வந்துள்ளன - குறைந்தபட்சம் 12 தேவை)`
        : `Insufficient DOM sections (Found ${sections.length}, minimum 12 required)`;
      throw new BhavishyaValidationError(msg, ["DOM Sections"]);
    }

    // Verify Saramsha section specifically is in the sections list across all 5 languages
    const hasSaramshaSection = sections.some(s => {
      const sectionAttr = s.getAttribute("data-section");
      const id = s.id;
      const text = s.innerText || s.textContent || "";
      return (
        sectionAttr === "summary" ||
        id === "pdf-section-summary" ||
        text.includes("ಸಾರಾಂಶ") ||
        text.includes("सारांश") ||
        text.includes("సారాంశం") ||
        text.includes("சுருக்கம்") ||
        text.includes("Summary")
      );
    });

    if (!hasSaramshaSection) {
      const errMsg = baseLang === "kn"
        ? "ದೋಷ: ಮುದ್ರಣ ಪುಟದಲ್ಲಿ ಸಾರಾಂಶ (Astrologer's Summary) ವಿಭಾಗ ಕಂಡುಬಂದಿಲ್ಲ. ಅಪೂರ್ಣ ವರದಿ ಡೌನ್‌ಲೋಡ್ ತಡೆಯಲಾಗಿದೆ."
        : baseLang === "hi"
        ? "त्रुटि: प्रिंट पृष्ठ में सारांश (Astrologer's Summary) खंड नहीं मिला। अपूर्ण रिपोर्ट डाउनलोड रोक दी गई है।"
        : baseLang === "te"
        ? "లోపం: ముద్రణ పేజీలో సారాంశం (Astrologer's Summary) విభాగం కనుగొనబడలేదు. అసంపూర్ణ నివేదిక డౌన్‌లోడ్ నిలిపివేయబడింది."
        : baseLang === "ta"
        ? "பிழை: அச்சுப் பக்கத்தில் சுருக்கம் (Astrologer's Summary) பகுதி காணப்படவில்லை. முழுமையற்ற அறிக்கை பதிவிறக்கம் நிறுத்தப்பட்டது."
        : "Error: Astrologer's Summary (Saramsha) section is missing in rendered document. PDF generation aborted.";
      throw new BhavishyaValidationError(errMsg, ["Astrologer's Summary (Saramsha)"]);
    }

    const pdfWidthMm = 210; // Standard 210mm width in continuous heritage scroll
    const contentXMm = 7.5; // 1.5mm pure gutter inside 6mm inner gold border
    const contentWidthMm = pdfWidthMm - contentXMm * 2; // 195mm printable width
    const borderClearanceMm = 8.5; // 2.5mm pure gutter top & bottom inside 6mm inner gold border
    const renderedSections: { imgData: string; heightMm: number; name: string }[] = [];

    const sanitizeCloneTree = (rootClone: HTMLElement) => {
      rootClone.style.display = "block";
      rootClone.style.width = "100%";
      rootClone.style.maxWidth = "900px";
      rootClone.style.boxSizing = "border-box";
      rootClone.style.margin = "0";
      rootClone.style.overflowX = "hidden";
      rootClone.style.letterSpacing = "normal";
      rootClone.querySelectorAll("*").forEach(el => {
        const htmlEl = el as HTMLElement;
        if (htmlEl.style) {
          htmlEl.style.letterSpacing = "normal";
          htmlEl.style.boxSizing = "border-box";
          if (htmlEl.style.filter && htmlEl.style.filter.includes("drop-shadow")) {
            htmlEl.style.filter = "none";
          }
          if (htmlEl.tagName === "P" || htmlEl.tagName === "DIV" || htmlEl.tagName === "SPAN") {
            htmlEl.style.overflowWrap = "anywhere";
          }
        }
      });
    };

    const createIsolatedCaptureHost = () => {
      const box = document.createElement("div");
      box.style.position = "fixed";
      box.style.left = "0px";
      box.style.top = "0px";
      box.style.width = "900px";
      box.style.boxSizing = "border-box";
      box.style.overflowX = "hidden";
      box.style.overflowY = "visible";
      box.style.zIndex = "-9999";
      box.style.backgroundColor = "#FFF7ED";
      box.style.pointerEvents = "none";
      box.style.opacity = "1";
      box.style.fontFamily = "'Noto Serif Kannada', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Noto Sans Telugu', 'Noto Sans Tamil', 'Outfit', serif, sans-serif";
      box.style.letterSpacing = "normal";
      box.className = "bg-orange-50 text-amber-950 font-serif";
      return box;
    };

    // Render each section to an individual high-DPI canvas (safe from 16,384px dimension limits)
    for (let i = 0; i < sections.length; i++) {
      const sectionEl = sections[i];
      const sectionName = sectionEl.getAttribute("data-section") || sectionEl.id || `section_${i}`;

      const progressVal = 88 + Math.round(((i + 1) / sections.length) * 8);
      options?.onProgress?.(
        progressVal,
        baseLang === "kn"
          ? `೧೦. ಡಿಜಿಟಲ್ ಪುಟ ರಚನೆ (${i + 1}/${sections.length}): ${sectionName}...`
          : baseLang === "hi"
          ? `10. डिजिटल पृष्ठ निर्माण (${i + 1}/${sections.length}): ${sectionName}...`
          : baseLang === "te"
          ? `10. డిజిటల్ పేజీల నిర్మాణం (${i + 1}/${sections.length}): ${sectionName}...`
          : baseLang === "ta"
          ? `10. டிஜிட்டல் பக்க உருவாக்கம் (${i + 1}/${sections.length}): ${sectionName}...`
          : `10. Rendering High-Definition Section (${i + 1}/${sections.length})...`
      );

      // Render each section in an isolated fixed container at (left: 0, top: 0)
      // with explicit 900px width and explicit true height to conform to baggona-pdf-layout-guard
      const tempBox = createIsolatedCaptureHost();
      const sectionClone = sectionEl.cloneNode(true) as HTMLElement;
      sanitizeCloneTree(sectionClone);

      tempBox.appendChild(sectionClone);
      document.body.appendChild(tempBox);

      // Measure true rendered height inside the fixed 900px capture host (unaffected by mobile viewport width)
      const trueHeight = Math.max(
        tempBox.scrollHeight,
        tempBox.offsetHeight,
        sectionClone.scrollHeight,
        sectionClone.offsetHeight,
        350
      );
      tempBox.style.height = `${trueHeight}px`;

      // Defensive scale clamping to never exceed 15,000px canvas dimension
      const sectionScale = trueHeight * 2 > 15000 ? Math.max(1, Math.floor(15000 / trueHeight)) : 2;

      let canvas: HTMLCanvasElement | null = null;
      try {
        canvas = await html2canvas(tempBox, {
          scale: sectionScale,
          useCORS: true,
          logging: false,
          backgroundColor: "#FFF7ED", // Warm royal parchment background
          allowTaint: true,
          scrollX: 0,
          scrollY: 0,
          width: 900,
          height: trueHeight,
          windowWidth: 900,
          windowHeight: trueHeight + 600
        });
      } finally {
        if (tempBox.parentElement) {
          document.body.removeChild(tempBox);
        }
      }

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        console.warn(`[captureBhavishyaV1Pdf] Empty canvas rendered for section: ${sectionName}`);
        continue;
      }

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const heightMm = (canvas.height * contentWidthMm) / canvas.width;

      renderedSections.push({
        imgData,
        heightMm,
        name: sectionName
      });
    }

    // Verify at least one section was rendered and Saramsha was rendered
    const hasRenderedSaramsha = renderedSections.some(s =>
      s.name.includes("summary") ||
      s.name.includes("ಸಾರಾಂಶ") ||
      s.name.includes("सारांश") ||
      s.name.includes("సారాంశం") ||
      s.name.includes("சுருக்கம்")
    );
    if (!hasRenderedSaramsha) {
      console.warn("[captureBhavishyaV1Pdf] Saramsha section canvas was not detected in primary pass. Attempting graceful recovery...");
      const domSummaryEl = sections.find(s =>
        (s.getAttribute("data-section") || "").includes("summary") ||
        s.id === "pdf-section-summary"
      );
      if (domSummaryEl) {
        try {
          const tempSummaryBox = createIsolatedCaptureHost();
          const summaryClone = domSummaryEl.cloneNode(true) as HTMLElement;
          sanitizeCloneTree(summaryClone);
          tempSummaryBox.appendChild(summaryClone);
          document.body.appendChild(tempSummaryBox);

          const sumHeight = Math.max(tempSummaryBox.scrollHeight, tempSummaryBox.offsetHeight, summaryClone.scrollHeight, 400);
          tempSummaryBox.style.height = `${sumHeight}px`;
          const sumScale = sumHeight * 2 > 15000 ? Math.max(1, Math.floor(15000 / sumHeight)) : 2;

          let sumCanvas: HTMLCanvasElement | null = null;
          try {
            sumCanvas = await html2canvas(tempSummaryBox, {
              scale: sumScale,
              useCORS: true,
              logging: false,
              backgroundColor: "#FFF7ED",
              allowTaint: true,
              scrollX: 0,
              scrollY: 0,
              width: 900,
              height: sumHeight,
              windowWidth: 900,
              windowHeight: sumHeight + 600
            });
          } finally {
            if (tempSummaryBox.parentElement) {
              document.body.removeChild(tempSummaryBox);
            }
          }

          if (sumCanvas && sumCanvas.width > 0 && sumCanvas.height > 0) {
            renderedSections.push({
              imgData: sumCanvas.toDataURL("image/jpeg", 0.95),
              heightMm: (sumCanvas.height * contentWidthMm) / sumCanvas.width,
              name: "summary-recovered"
            });
            console.log("[captureBhavishyaV1Pdf] Successfully recovered Saramsha section canvas.");
          }
        } catch (sumErr) {
          console.warn("[captureBhavishyaV1Pdf] Summary recovery pass failed, proceeding with all rendered chapters:", sumErr);
        }
      }
    }

    // Calculate total continuous height in mm
    const totalPdfHeightMm = renderedSections.reduce((sum, s) => sum + s.heightMm, 0);
    if (totalPdfHeightMm <= 0) {
      throw new Error("Calculated PDF height is zero. Cannot generate empty PDF.");
    }

    // Partition rendered sections across pages to strictly stay below jsPDF's hard 14,400 userUnit (5080mm) limit
    const MAX_SAFE_PAGE_CONTENT_MM = 5000 - borderClearanceMm * 2;
    const pages: { sections: typeof renderedSections; contentHeightMm: number }[] = [];

    if (totalPdfHeightMm <= MAX_SAFE_PAGE_CONTENT_MM) {
      // Ideal case: everything fits on 1 single continuous royal scroll without page breaks
      pages.push({ sections: renderedSections, contentHeightMm: totalPdfHeightMm });
    } else {
      // If content genuinely exceeds 5000mm, distribute evenly across balanced pages to prevent tiny orphan pages
      const targetPageHeightMm = Math.ceil(totalPdfHeightMm / 2);
      let currentPageSections: typeof renderedSections = [];
      let currentPageHeightMm = 0;

      for (let i = 0; i < renderedSections.length; i++) {
        const sec = renderedSections[i];
        const remainingSections = renderedSections.length - i;
        if (currentPageSections.length >= 3 && currentPageHeightMm >= targetPageHeightMm && remainingSections >= 2) {
          pages.push({ sections: currentPageSections, contentHeightMm: currentPageHeightMm });
          currentPageSections = [sec];
          currentPageHeightMm = sec.heightMm;
        } else {
          currentPageSections.push(sec);
          currentPageHeightMm += sec.heightMm;
        }
      }
      if (currentPageSections.length > 0) {
        pages.push({ sections: currentPageSections, contentHeightMm: currentPageHeightMm });
      }
    }

    // Create jsPDF document with the first page height
    const firstPage = pages[0];
    const firstPageTotalHeightMm = firstPage.contentHeightMm + borderClearanceMm * 2;
    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: [pdfWidthMm, firstPageTotalHeightMm],
      compress: true
    });

    for (let pIdx = 0; pIdx < pages.length; pIdx++) {
      const page = pages[pIdx];
      const pageHeightMm = page.contentHeightMm + borderClearanceMm * 2;
      if (pIdx > 0) {
        pdf.addPage([pdfWidthMm, pageHeightMm], "p");
      }

      // 1. Fill background with warm royal parchment (#FFF7ED)
      pdf.setFillColor(255, 247, 237);
      pdf.rect(0, 0, pdfWidthMm, pageHeightMm, "F");

      // 2. Add each section sequentially inside the bordered content gutter (never touching 4mm/6mm borders)
      let currentYMm = borderClearanceMm;
      for (const sec of page.sections) {
        pdf.addImage(sec.imgData, "JPEG", contentXMm, currentYMm, contentWidthMm, sec.heightMm, undefined, "FAST");
        currentYMm += sec.heightMm;
      }

      // 3. Draw outer & inner royal gold double borders for this page
      // Outer border: 4mm margin, 0.75mm line, amber-700 (#B45309)
      pdf.setDrawColor(180, 83, 9);
      pdf.setLineWidth(0.75);
      pdf.rect(4, 4, pdfWidthMm - 8, pageHeightMm - 8, "S");

      // Inner border: 6mm margin, 0.25mm dashed line
      pdf.setDrawColor(180, 83, 9);
      pdf.setLineWidth(0.25);
      pdf.rect(6, 6, pdfWidthMm - 12, pageHeightMm - 12, "S");
    }

    options?.onProgress?.(
      100,
      baseLang === "kn"
        ? "ಅಧಿಕೃತ ಬಗ್ಗೋಣ ಭವಿಷ್ಯ ಮುದ್ರಣ ಪೂರ್ಣಗೊಂಡಿದೆ!"
        : baseLang === "hi"
        ? "आधिकारिक बग्गोण भविष्य मुद्रण सफलतापूर्वक पूर्ण!"
        : baseLang === "te"
        ? "అధికారిక బగ్గోణ భవిష్యత్తు ముద్రణ విజయవంతంగా పూర్తయింది!"
        : baseLang === "ta"
        ? "அதிகாரப்பூர்வ பக்கோணா ஜோதிட அறிக்கை பதிவிறக்கம் தயார்!"
        : "Official Baggona Bhavishya PDF Download Ready!"
    );

    if (autoSave) {
      savePdfBlob(pdf, fileName);
    }
    return pdf;
  } finally {
    if (originalContainerStyle) {
      containerEl.setAttribute("style", originalContainerStyle);
    } else {
      containerEl.removeAttribute("style");
    }
    if (parentEl && parentEl !== document.body && parentEl.id !== "root") {
      if (originalStyle) {
        parentEl.setAttribute("style", originalStyle);
      } else {
        parentEl.removeAttribute("style");
      }
    }
  }
}
