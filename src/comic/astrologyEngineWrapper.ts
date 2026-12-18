import type { AyanamsaModel, KundliInput, KundliOutput } from "../core/AstroTypes";
import { PlanetName } from "../core/AstroTypes";
import { calculateKundli } from "../core/KundliEngine";
import { calculateTraditionalBaggona } from "../core/TraditionalBaggonaEngine";
import {
  findPratyantardashaAtAge,
  generateDashaTimeline,
  vimshottariBalanceAtBirth,
  vimshottariBalanceYmdPatrika,
} from "../core/DashaBhuktiEngine";
import { computeKundliInsights, rashiIndexInHouse, signLord } from "../core/KundliInsightsEngine";
import { calculateComprehensiveDoshas } from "../core/ComprehensiveDoshaEngine";
import { getTransitsForDate } from "../core/BaggonaPredictionEngine";
import { ageDecimalYearsAt, wallClockBirthToUtc } from "../core/birthTime";
import { compute5YearMasterPrediction } from "../features/fiveYearPrediction/fiveYearPredictionEngine";
import type { SixLang } from "../features/fiveYearPrediction/fiveYearLocale";
import { calculateSecretAccuracyProfile, PLANETARY_YOGI_ATTRIBUTES } from "../engine/secretAccuracyEngine";
import type { Planet, PlanetPosition as GatePlanetPosition, RashiIndex } from "../engine/jyotishPrecisionGates";
import {
  GRAHA_7L,
  NAKSHATRA_7L,
  RASHI_7L,
  WEEKDAY_7L,
  YOGA_LABELS_7L,
  YOGI_ATTRIBUTES_ML,
  normalizeSevenLang,
  pick7,
  resolveDoshaName7L,
  resolveMlPanchangaTerms,
  resolveMrTithiName,
  toNativeDigits7L,
  type SevenLang,
} from "../services/sampoornaMaster25Locale7L";
import { resolveDevoteeDisplayName } from "../utils/transliterator";
import { sanitizeIndicString, stripEnglishParentheticalsInIndic } from "./localizationGuard";
import { AstrologyDataJSONSchema, type AstrologyDataJSON, type ComicGender, type SupportedComicLanguage } from "./schemas";
import {
  NAVAGRAHA_BEEJA_MANTRAS_7L,
  getVerifiedNakshatraTree,
  sanitizeFearMongeringText,
  buildUniqueFiveYearRoadmap,
} from "../astrology/predictionRules";

export interface BuildAstrologyDataInput {
  input: KundliInput;
  kundli?: KundliOutput;
  language: SupportedComicLanguage | string;
  birthPlace?: string;
  ayanamsaModel?: AyanamsaModel;
  referenceDate?: Date;
}

const ELEMENT_BY_RASHI: Record<number, "fire" | "earth" | "air" | "water"> = {
  0: "fire", 4: "fire", 8: "fire",
  1: "earth", 5: "earth", 9: "earth",
  2: "air", 6: "air", 10: "air",
  3: "water", 7: "water", 11: "water",
};

const YOGI_HEX_MAP: Record<string, string> = {
  Sun: "#ea580c",
  Moon: "#e2e8f0",
  Mars: "#dc2626",
  Mercury: "#16a34a",
  Jupiter: "#eab308",
  Venus: "#fef3c7",
  Saturn: "#1e3a8a",
  Rahu: "#64748b",
  Ketu: "#b45309",
};

const PLANET_MANTRA_7L: Record<string, Record<SevenLang, string>> = {
  Sun: {
    kn: "ಓಂ ಹ್ರಾಂ ಹ್ರೀಂ ಹ್ರೌಂ ಸಃ ಸೂರ್ಯಾಯ ನಮಃ",
    hi: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः",
    mr: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः",
    te: "ఓం హ్రాం హ్రీం హ్రౌం సః సూర్యాయ నమః",
    ta: "ஓம் ஹ்ராம் ஹ்ரீம் ஹ்ரௌம் ச: சூர்யாய நம:",
    ml: "ഓം ഘൃണി സൂര്യായ നമഃ",
    en: "Om Hram Hreem Hraum Sah Suryaya Namah",
  },
  Moon: {
    kn: "ಓಂ ಶ್ರಾಂ ಶ್ರೀಂ ಶ್ರೌಂ ಸಃ ಚಂದ್ರಮಸೇ ನಮಃ",
    hi: "ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः",
    mr: "ॐ श्रां श्रीं श्रौं सः चंद्रमसे नमः",
    te: "ఓం శ్రాం శ్రీం శ్రౌం సః చంద్రమసే నమః",
    ta: "ஓம் ஸ்ராம் ஸ்ரீம் ஸ்ரௌம் ச: சந்திரமசே நம:",
    ml: "ഓം സോം സോമായ നമഃ",
    en: "Om Shram Shreem Shraum Sah Chandramase Namah",
  },
  Mars: {
    kn: "ಓಂ ಕ್ರಾಂ ಕ್ರೀಂ ಕ್ರೌಂ ಸಃ ಭೌಮಾಯ ನಮಃ",
    hi: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः",
    mr: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः",
    te: "ఓం క్రాం క్రీం క్రౌం సః భౌమాయ నమః",
    ta: "ஓம் க்ராம் க்ரீம் க்ரௌம் ச: பௌமாய நம:",
    ml: "ഓം അം അംഗാരകായ നമഃ",
    en: "Om Kram Kreem Kraum Sah Bhaumaya Namah",
  },
  Mercury: {
    kn: "ಓಂ ಬ್ರಾಂ ಬ್ರೀಂ ಬ್ರೌಂ ಸಃ ಬುಧಾಯ ನಮಃ",
    hi: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः",
    mr: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः",
    te: "ఓం బ్రాం బ్రీం బ్రౌం సః బుధాయ నమః",
    ta: "ஓம் ப்ராம் ப்ரீம் ப்ரௌம் ச: புதாய நம:",
    ml: "ഓം ബും ബുധായ നമഃ",
    en: "Om Bram Breem Braum Sah Budhaya Namah",
  },
  Jupiter: {
    kn: "ಓಂ ಗ್ರಾಂ ಗ್ರೀಂ ಗ್ರೌಂ ಸಃ ಗುರವೇ ನಮಃ",
    hi: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः",
    mr: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः",
    te: "ఓం గ్రాం గ్రీం గ్రౌం సః గురవే నమః",
    ta: "ஓம் க்ராம் க்ரீம் க்ரௌம் ச: குரவே நம:",
    ml: "ഓം ബൃഹസ്പതയേ നമഃ",
    en: "Om Gram Greem Graum Sah Gurave Namah",
  },
  Venus: {
    kn: "ಓಂ ದ್ರಾಂ ದ್ರೀಂ ದ್ರೌಂ ಸಃ ಶುಕ್ರಾಯ ನಮಃ",
    hi: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः",
    mr: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः",
    te: "ఓం ద్రాం ద్రీం ద్రౌం సః శుక్రాయ నమః",
    ta: "ஓம் த்ராம் த்ரீம் த்ரௌம் ச: சுக்ராய நம:",
    ml: "ഓം ശും ശുക്രായ നമഃ",
    en: "Om Dram Dreem Draum Sah Shukraya Namah",
  },
  Saturn: {
    kn: "ಓಂ ಪ್ರಾಂ ಪ್ರೀಂ ಪ್ರೌಂ ಸಃ ಶನೈಶ್ಚರಾಯ ನಮಃ",
    hi: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः",
    mr: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः",
    te: "ఓం ప్రాం ప్రీం ప్రౌం సః శనైశ్చరాయ నమః",
    ta: "ஓம் ப்ராம் ப்ரீம் ப்ரௌம் ச: சனைச்சராய நம:",
    ml: "ഓം ശം ശനൈശ്ചരായ നമഃ",
    en: "Om Pram Preem Praum Sah Shanaischaraya Namah",
  },
  Rahu: {
    kn: "ಓಂ ಭ್ರಾಂ ಭ್ರೀಂ ಭ್ರೌಂ ಸಃ ರಾಹವೇ ನಮಃ",
    hi: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः",
    mr: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः",
    te: "ఓం భ్రాం భ్రీం భ్రౌం సః రాహవే నమః",
    ta: "ஓம் ப்ராம் ப்ரீம் ப்ரௌம் ச: ராகவே நம:",
    ml: "ഓം രാം രാഹവേ നമഃ",
    en: "Om Bhram Bhreem Bhraum Sah Rahave Namah",
  },
  Ketu: {
    kn: "ಓಂ ಸ್ರಾಂ ಸ್ರೀಂ ಸ್ರೌಂ ಸಃ ಕೇತವೇ ನಮಃ",
    hi: "ॐ स्रां स्रीं स्रौं सः केतवे नमः",
    mr: "ॐ स्रां स्रीं स्रौं सः केतवे नमः",
    te: "ఓం స్రాం స్రీం స్రౌం సః కేతవే నమః",
    ta: "ஓம் ஸ்ராம் ஸ்ரீம் ஸ்ரௌம் ச: கேதவே நம:",
    ml: "ഓം കേം കേതവേ നമഃ",
    en: "Om Sram Sreem Sraum Sah Ketave Namah",
  },
};

function normalizeGenderForSchema(raw?: string | null): ComicGender {
  const g = String(raw || "").trim().toLowerCase();
  if (
    g === "f" ||
    g.startsWith("female") ||
    g.includes("woman") ||
    g.includes("lady") ||
    g.includes("girl") ||
    g.includes("ಮಹಿಳೆ") ||
    g.includes("ಹೆಣ್ಣು") ||
    g.includes("महिला") ||
    g.includes("स्त्री") ||
    g.includes("பெண்") ||
    g.includes("మహిళ") ||
    g.includes("സ്ത്രീ")
  ) {
    return "female";
  }
  if (g === "other" || g.includes("non-binary") || g.includes("nonbinary")) {
    return "other";
  }
  return "male";
}

function formatIsoYmd(iso?: string): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

const BENEFIC_GOCHARA: Record<string, number[]> = {
  Jupiter: [2, 5, 7, 9, 11],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
  Mars: [3, 6, 11],
  Sun: [3, 6, 10, 11],
};

const CAUTION_GOCHARA: Record<string, number[]> = {
  Jupiter: [3, 6, 8, 12],
  Saturn: [1, 2, 4, 8, 12],
  Rahu: [1, 4, 8, 12],
  Ketu: [1, 4, 8, 12],
  Mars: [1, 4, 7, 8, 12],
  Sun: [4, 8, 12],
};

function getGocharaBadge7L(status: "favorable" | "neutral" | "caution", lang: SevenLang): string {
  if (status === "favorable") {
    return pick7({ kn: "ಶುಭ ಬೆಂಬಲ", hi: "शुभ सहयोग", mr: "शुभ सहकार्य", te: "శుభ బలం", ta: "சுப பலம்", ml: "ശുഭ ബലം", en: "Favorable" }, lang);
  }
  if (status === "caution") {
    return pick7({ kn: "ತಾಳ್ಮೆ ಎಚ್ಚರ", hi: "धैर्य संकेत", mr: "संयम सूचना", te: "జాగ్రత్త", ta: "கவனம்", ml: "ജാഗ്രത", en: "Caution" }, lang);
  }
  return pick7({ kn: "ಸಮತೋಲನ", hi: "संतुलित", mr: "संतुलित", te: "సమతుల్యం", ta: "சமநிலை", ml: "സന്തുലിതം", en: "Balanced" }, lang);
}

function localizeSeverity7L(severity: string, lang: SevenLang): string {
  if (severity === "critical" || severity === "high") {
    return pick7({ kn: "ಗಮನಾರ್ಹ (ಪರಿಹಾರ ಶಕ್ಯ)", hi: "प्रमुख (शांति योग्य)", mr: "प्रमुख (शांतीयोग्य)", te: "ముఖ్యం (పరిహార్యం)", ta: "முக்கியம் (பரிகார யோக்யம்)", ml: "പ്രധാനം (പരിഹാര്യം)", en: "Significant (Remediable)" }, lang);
  }
  if (severity === "moderate") {
    return pick7({ kn: "ಮಧ್ಯಮ (ಸರಳ ಶಾಂತಿ)", hi: "मध्यम (सरल शांति)", mr: "मध्यम (सोपी शांती)", te: "మధ్యస్థం", ta: "மிதமானது", ml: "മിതമായത്", en: "Moderate (Easy Shield)" }, lang);
  }
  return pick7({ kn: "ಸೌಮ್ಯ", hi: "सौम्य", mr: "सौम्य", te: "స్వల్పం", ta: "மென்மையானது", ml: "ലഘുവായത്", en: "Mild" }, lang);
}

const YEAR_MONTH_UNIT_7L: Record<SevenLang, { y: string; m: string }> = {
  kn: { y: "ವ", m: "ತಿ" },
  hi: { y: "व", m: "मा" },
  mr: { y: "व", m: "म" },
  te: { y: "సం", m: "నె" },
  ta: { y: "ஆ", m: "ம" },
  ml: { y: "വ", m: "മാ" },
  en: { y: "y", m: "m" },
};

const PILGRIMAGE_DEFAULT_7L: Record<SevenLang, { primary: string; secondary: string; sankalpa: string }> = {
  kn: {
    primary: "ಶ್ರೀ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಕ್ಷೇತ್ರ",
    secondary: "ಉಡುಪಿ ಶ್ರೀ ಕೃಷ್ಣ / ಕೊಲ್ಲೂರು ಮೂಕಾಂಬಿಕಾ",
    sankalpa: "ಸೋಮವಾರದ ಶಿವ ದರ್ಶನ ಮತ್ತು ತುಪ್ಪದ ದೀಪಾರಾಧನೆ",
  },
  hi: {
    primary: "श्री गोकर्ण महाबलेश्वर धाम",
    secondary: "काशी विश्वनाथ / उज्जैन महाकालेश्वर",
    sankalpa: "प्रातः शांत संकल्प व दीप प्रज्वलन",
  },
  mr: {
    primary: "श्री गोकर्ण महाबलेश्वर क्षेत्र",
    secondary: "त्र्यंबकेश्वर / कोल्हापूर महालक्ष्मी",
    sankalpa: "सोमवारी शांत दीपप्रज्वलन व नामस्मरण",
  },
  te: {
    primary: "శ్రీ గోకర్ణ మహాబలేశ్వర క్షేత్రం",
    secondary: "తిరుమల / శ్రీశైలం మల్లికార్జున క్షేత్రం",
    sankalpa: "సోమవారం దీపారాధన మరియు శాంత సంకల్పం",
  },
  ta: {
    primary: "ஸ்ரீ கோகர்ண மகாபலேஸ்வரர் தலம்",
    secondary: "மதுரை மீனாட்சி / ராமேஸ்வரம் திருத்தலம்",
    sankalpa: "திங்கட்கிழமை நெய் தீப வழிபாடு",
  },
  ml: {
    primary: "ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വര ക്ഷേത്രം",
    secondary: "ഗുരുവായൂർ / കൊല്ലൂർ മൂകാംബികാ ക്ഷേത്രം",
    sankalpa: "തിങ്കളാഴ്ച നെയ് വിളക്ക് തെളിയിച്ചുള്ള പ്രാർത്ഥന",
  },
  en: {
    primary: "Sri Gokarna Mahabaleshwara Kshetra",
    secondary: "Udupi / Kollur Mookambika",
    sankalpa: "Monday serene lamp offering & mindful Sankalpa",
  },
};

const NAKSHATRA_SACRED_TREES_7L: Array<Record<SevenLang, string>> = [
  { kn: "ಕಾಸರಕ ಮರ", hi: "कुचला वृक्ष", mr: "काजरा वृक्ष", ta: "எட்டி மரம்", te: "ముషిడి చెట్టు", ml: "കാഞ്ഞിരം", en: "Strychnine Sacred Tree" },
  { kn: "ನೆಲ್ಲಿ ಮರ", hi: "आंवला वृक्ष", mr: "आवळा वृक्ष", ta: "நெல்லி மரம்", te: "ఉసిరి చెట్టు", ml: "നെല്ലി", en: "Indian Gooseberry (Amla)" },
  { kn: "ಅತ್ತಿ ಮರ", hi: "गूलर वृक्ष", mr: "औदुंबर वृक्ष", ta: "அத்தி மரம்", te: "మేడి చెట్టు", ml: "അത്തി", en: "Cluster Fig (Audumbara)" },
  { kn: "ನೇರಳೆ ಮರ", hi: "जामुन वृक्ष", mr: "जांभूळ वृक्ष", ta: "நாவல் மரம்", te: "నేరేడు చెట్టు", ml: "ഞാവൽ", en: "Jamun Sacred Tree" },
  { kn: "ಕಗ್ಗಲಿ ಮರ", hi: "खैर वृक्ष", mr: "खैर वृक्ष", ta: "கருங்காலி மரம்", te: "చండ్ర చెట్టు", ml: "കരിങ്ങാലി", en: "Khadira Sacred Tree" },
  { kn: "ಕರಿಮತ್ತಿ ಮರ", hi: "शीशम वृक्ष", mr: "शिसव वृक्ष", ta: "செங்கருங்காலி", te: "ఇరుగుడు చెట్టు", ml: "കരിമരം", en: "Blackwood Sacred Tree" },
  { kn: "ಬಿದಿರು", hi: "बांस", mr: "बांबू", ta: "மூங்கில்", te: "వెదురు", ml: "മുള", en: "Sacred Bamboo" },
  { kn: "ಅಶ್ವತ್ಥ ಮರ", hi: "पीपल वृक्ष", mr: "पिंपळ वृक्ष", ta: "அரச மரம்", te: "రావి చెట్టు", ml: "അരയാൽ", en: "Sacred Peepal (Ashwattha)" },
  { kn: "ನಾಗಸಂಪಿಗೆ ಮರ", hi: "नागकेसर वृक्ष", mr: "नागचाफा वृक्ष", ta: "நாகலிங்க மரம்", te: "నాగకేసరి", ml: "നാഗപ്പൂമരം", en: "Nagakesara Sacred Tree" },
  { kn: "ಆಲದ ಮರ", hi: "वट वृक्ष", mr: "वड वृक्ष", ta: "ஆல மரம்", te: "మర్రి చెట్టు", ml: "പേരാൽ", en: "Sacred Banyan Tree" },
  { kn: "ಮುತ್ತುಗದ ಮರ", hi: "पलाश वृक्ष", mr: "पळस वृक्ष", ta: "புரசு மரம்", te: "మోదుగ చెట్టు", ml: "പ്ലാശ്", en: "Palasha Sacred Tree" },
  { kn: "ಗೋಣಿ / ಇತ್ತಿ ಮರ", hi: "पाकड़ वृक्ष", mr: "पिंपरी वृक्ष", ta: "இத்தி மரம்", te: "జువ్వి చెట్టు", ml: "ഇത്തി", en: "Plaksha Sacred Fig" },
  { kn: "ಹೊನ್ನೆ ಮರ", hi: "रीठा / अशोक वृक्ष", mr: "निरगुडी / अशोक", ta: "வேங்கை மரம்", te: "వేప / కుంకుడు", ml: "അമ്പഴം", en: "Arista Sacred Tree" },
  { kn: "ಬಿಲ್ವ ಮರ", hi: "बेल वृक्ष", mr: "बेल वृक्ष", ta: "வில்வ மரம்", te: "మారేడు చెట్టు", ml: "കൂവളം", en: "Bilva Sacred Tree" },
  { kn: "ಮದ್ದಾಳೆ / ಅರ್ಜುನ ಮರ", hi: "अर्जुन वृक्ष", mr: "अर्जुन सादडा", ta: "மருத மரம்", te: "మద్ది చెట్టు", ml: "നീർമരുത്", en: "Arjuna Sacred Tree" },
  { kn: "ಹಲಸು / ವಿಲಗ ಮರ", hi: "कटहल / नागकेशर", mr: "फणस वृक्ष", ta: "விளா மரம்", te: "పనస చెట్టు", ml: "വയ്യങ്കത", en: "Vikankata Sacred Tree" },
  { kn: "ಬಕುಳ / ರಂಜಲ ಮರ", hi: "मौलश्री वृक्ष", mr: "बकुळ वृक्ष", ta: "மகிழம் மரம்", te: "పొగడ చెట్టు", ml: "ഇലഞ്ഞി", en: "Bakula Sacred Tree" },
  { kn: "ಹಾಲೆ / ಸಪ್ತಪರ್ಣಿ", hi: "चीड़ / खिरनी", mr: "सातवीण वृक्ष", ta: "பிராய் மரம்", te: "రెల్ల చెట్టు", ml: "വെട്ടി", en: "Sarala Sacred Tree" },
  { kn: "ಧೂಪದ ಮರ", hi: "साल वृक्ष", mr: "साल / राळ वृक्ष", ta: "மரா மரம்", te: "గుగ్గిలం చెట్టు", ml: "വെള്ളപ്പൈൻ", en: "Sala Sacred Tree" },
  { kn: "ವಂಜುಳ / ಅಶೋಕ ಮರ", hi: "अशोक / वेतस", mr: "अशोक वृक्ष", ta: "வஞ்சி மரம்", te: "నిమ్మ / వెలగ", ml: "ആറ്റുവഞ്ചി", en: "Vanjula Sacred Tree" },
  { kn: "ಹಲಸಿನ ಮರ", hi: "कटहल वृक्ष", mr: "फणस वृक्ष", ta: "பலா மரம்", te: "పనస చెట్టు", ml: "പ്ലാവ്", en: "Panasa Sacred Tree" },
  { kn: "ಎಕ್ಕೆ ಮರ", hi: "आक / मदार वृक्ष", mr: "रुई वृक्ष", ta: "எருக்கு செடி", te: "జిల్లేడు", ml: "എരുക്ക്", en: "Arka Sacred Plant" },
  { kn: "ಬನ್ನಿ ಮರ", hi: "शमी वृक्ष", mr: "शमी वृक्ष", ta: "வன்னி மரம்", te: "జమ్మి చెట్టు", ml: "വന്നി", en: "Shami Sacred Tree" },
  { kn: "ಕದಂಬ ಮರ", hi: "कदम्ब वृक्ष", mr: "कदंब वृक्ष", ta: "கடம்பு மரம்", te: "కదంబం", ml: "കടമ്പ്", en: "Kadamba Sacred Tree" },
  { kn: "ಮಾವಿನ ಮರ", hi: "आम का वृक्ष", mr: "आंबा वृक्ष", ta: "மா மரம்", te: "మామిడి చెట్టు", ml: "മാവ്", en: "Amra Sacred Mango" },
  { kn: "ಬೇವು ಮರ", hi: "नीम वृक्ष", mr: "कडुनिंब वृक्ष", ta: "வேப்ப மரம்", te: "వేప చెట్టు", ml: "ആര്യവേപ്പ്", en: "Sacred Neem Tree" },
  { kn: "ಇಪ್ಪೆ ಮರ", hi: "महुआ वृक्ष", mr: "मोह वृक्ष", ta: "இலுப்பை மரம்", te: "ఇప్ప చెట్టు", ml: "ഇരിപ്പ", en: "Madhuka Sacred Tree" },
];

const YOGA_PLANETS_MAP: Record<string, string[]> = {
  gajakesari: ["Jupiter", "Moon"],
  budhaditya: ["Sun", "Mercury"],
  hamsa: ["Jupiter"],
  malavya: ["Venus"],
  ruchaka: ["Mars"],
  bhadra: ["Mercury"],
  sasa: ["Saturn"],
  sasha: ["Saturn"],
  shasha: ["Saturn"],
  viparita: ["Saturn", "Mars"],
  dharmakarma: ["Jupiter", "Saturn"],
};

function inferYogaPlanets(yogaId: string): string[] {
  const lower = yogaId.toLowerCase();
  for (const [k, pls] of Object.entries(YOGA_PLANETS_MAP)) {
    if (lower.includes(k)) return pls;
  }
  return [];
}

const DIRECTION_7L: Record<string, Record<SevenLang, string>> = {
  East: { kn: "ಪೂರ್ವ", hi: "पूर्व", mr: "पूर्व", te: "తూర్పు", ta: "கிழக்கு", ml: "കിഴക്ക്", en: "East" },
  "North-West": { kn: "ವಾಯುವ್ಯ", hi: "वायव्य (उत्तर-पश्चिम)", mr: "वायव्य", te: "వాయవ్యం", ta: "வடமேற்கு", ml: "വടക്കുപടിഞ്ഞാറ്", en: "North-West" },
  South: { kn: "ದಕ್ಷಿಣ", hi: "दक्षिण", mr: "दक्षिण", te: "దక్షిణం", ta: "தெற்கு", ml: "തെക്ക്", en: "South" },
  North: { kn: "ಉತ್ತರ", hi: "उत्तर", mr: "उत्तर", te: "ఉత్తరం", ta: "வடக்கு", ml: "വടക്ക്", en: "North" },
  "North-East (Ishanya)": { kn: "ಈಶಾನ್ಯ (ಉತ್ತರ-ಪೂರ್ವ)", hi: "ईशान (उत्तर-पूर्व)", mr: "ईशान्य", te: "ఈశాన్యం", ta: "வடகிழக்கு (ஈசானியம்)", ml: "വടക്കുകിഴക്ക് (ഈശാന്യം)", en: "North-East (Ishanya)" },
  "South-East (Agneya)": { kn: "ಆಗ್ನೇಯ (ದಕ್ಷಿಣ-ಪೂರ್ವ)", hi: "आग्नेय (दक्षिण-पूर्व)", mr: "आग्नेय", te: "ఆగ్నేయం", ta: "தென்கிழக்கு (அக்னி)", ml: "തെക്കുകിഴക്ക് (അഗ്നി)", en: "South-East (Agneya)" },
  West: { kn: "ಪಶ್ಚಿಮ", hi: "पश्चिम", mr: "पश्चिम", te: "పడమర", ta: "மேற்கு", ml: "പടിഞ്ഞാറ്", en: "West" },
  "South-West (Nairutya)": { kn: "ನೈಋತ್ಯ (ದಕ್ಷಿಣ-ಪಶ್ಚಿಮ)", hi: "नैऋत्य (दक्षिण-पश्चिम)", mr: "नैऋत्य", te: "నైరుతి", ta: "தென்மேற்கு (நிருதி)", ml: "തെക്കുപടിഞ്ഞാറ് (നിര്യതി)", en: "South-West (Nairutya)" },
  "Centre / Upward": { kn: "ಮಧ್ಯ / ಊರ್ಧ್ವ ದಿಕ್ಕು", hi: "मध्य / ऊर्ध्व दिशा", mr: "मध्य / ऊर्ध्व दिशा", te: "మధ్య / ఊర్ధ్వ దిశ", ta: "மையம் / மேல் திசை", ml: "മധ്യം / ഊർദ്ധ്വ ദിശ", en: "Centre / Upward" },
};

const WEALTH_DAY_INDEX_BY_EN: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

const YOGI_COLOR_7L: Record<string, Record<SevenLang, string>> = {
  Sun: { kn: "ಕೆಂಪು / ತಾಮ್ರದ ಬಣ್ಣ", hi: "माणिक लाल / ताम्र सुनहरा", mr: "माणिक लाल / तांबूस सोनेरी", te: "మాణిక్య ఎరుపు / రాగి బంగారం", ta: "மாணிக்க சிவப்பு / செம்புப் பொன்", ml: "മാണിക്യ ചുവപ്പ് / ചെമ്പ് സ്വർണ്ണം", en: "Ruby Red / Copper Gold" },
  Moon: { kn: "ಕ್ಷೀರ ಶ್ವೇತ / ಮುತ್ತು ಬೆಳ್ಳಿ", hi: "दुग्ध धवल / मोती चांदी", mr: "दुधाळ पांढरा / मोती चंदेरी", te: "పాల తెలుపు / ముత్యపు వెండి", ta: "பால் வெள்ளை / முத்து வெள்ளி", ml: "പാൽ വെള്ള / മുത്തു വെള്ളി", en: "Milky White / Pearl Silver" },
  Mars: { kn: "ಹವಳದ ಕೆಂಪು / ಸಿಂಧೂರ", hi: "मूंगा लाल / सिंदूरी", mr: "प्रवाळ लाल / शेंदरी", te: "పగడపు ఎరుపు / సిందూరం", ta: "பவள சிவப்பு / செந்தூரம்", ml: "പവിഴ ചുവപ്പ് / സിന്ദൂരം", en: "Coral Scarlet / Sindoor Red" },
  Mercury: { kn: "ಪಚ್ಚೆ ಹಸಿರು / ಗಿಳಿ ಹಸಿರು", hi: "पन्ना हरा / तोतिया हरा", mr: "पाचू हिरवा / पोपटी हिरवा", te: "పచ్చ ఆకుపచ్చ / చిలుక ఆకుపచ్చ", ta: "மரகதப் பச்சை / கிளிப் பச்சை", ml: "മരതക പച്ച / തത്തപ്പച്ച", en: "Emerald Green / Parrot Green" },
  Jupiter: { kn: "ಬಂಗಾರದ ಹಳದಿ / ಕೇಸರಿ", hi: "स्वर्ण पीला / केसरिया", mr: "सोनेरी पिवळा / केशरी", te: "బంగారు పసుపు / కుంకుమ", ta: "பொன் மஞ்சள் / குங்குமம்", ml: "സ്വർണ്ണ മഞ്ഞ / കുങ്കുമം", en: "Golden Yellow / Saffron" },
  Venus: { kn: "ವಜ್ರ ಶ್ವೇತ / ಶುದ್ಧ ಕೆನೆ", hi: "हीरक श्वेत / शुद्ध क्रीम", mr: "शुभ्र पांढरा / क्रीम", te: "వజ్ర తెలుపు / స్వచ్ఛ క్రీం", ta: "வைர வெள்ளை / தூய கிரீம்", ml: "വജ്ര വെള്ള / ശുദ്ധ ക്രീം", en: "Diamond Sparkle / Pure Cream" },
  Saturn: { kn: "ಗಾಢ ನೀಲಿ / ರಾಜ ನೀಲಿ", hi: "गहरा नीला / राजसी नीला", mr: "गडद निळा / राजसी निळा", te: "గాఢ నీలం / రాజ నీలం", ta: "ஆழ்ந்த நீலம் / கருநீலம்", ml: "കടും നീല / രാജകീയ നീല", en: "Deep Indigo / Royal Navy Blue" },
  Rahu: { kn: "ಧೂಮ್ರ ಬೂದು / ಉಕ್ಕು ನೀಲಿ", hi: "धूम्र स्लेटी / स्टील नीला", mr: "राखाडी / धुरकट निळा", te: "పొగ బూడిద / ఉక్కు నీలం", ta: "புகை சாம்பல் / எஃகு நீலம்", ml: "പുക ചാരനിറം / സ്റ്റീൽ നീല", en: "Smoky Grey / Steel Blue" },
  Ketu: { kn: "ಬಹುವರ್ಣ / ಮಣ್ಣಿನ ಕಾವಿ", hi: "बहुरंगी / गेरुआ", mr: "बहुरंगी / गेरू भगवा", te: "బహువర్ణ / కాషాయం", ta: "பல்வண்ணம் / காவி", ml: "ബഹുവർണ്ണം / കാവി", en: "Multi-color / Earthy Ochre" },
};

function localizeYogiDirection(directionEn: string, yogiAttrKn: string, mlDir: string | undefined, lang: SevenLang): string {
  if (lang === "ml" && mlDir) return mlDir;
  if (lang === "kn" && yogiAttrKn) return yogiAttrKn;
  return DIRECTION_7L[directionEn]?.[lang] || directionEn;
}

function localizeYogiWealthDay(wealthDayEn: string, yogiAttrKn: string, mlDay: string | undefined, lang: SevenLang): string {
  if (lang === "ml" && mlDay) return mlDay;
  if (lang === "kn" && yogiAttrKn) return yogiAttrKn;
  if (wealthDayEn === "Saturday (Evening)") {
    return pick7(
      {
        kn: "ಶನಿವಾರ (ಸಂಜೆ)",
        hi: "शनिवार (संध्या)",
        mr: "शनिवार (सायंकाळ)",
        te: "శనివారం (సాయంత్రం)",
        ta: "சனிக்கிழமை (மாலை)",
        ml: "ശനിയാഴ്ച (വൈകുന്നേരം)",
        en: "Saturday (Evening)",
      },
      lang
    );
  }
  const wdIdx = WEALTH_DAY_INDEX_BY_EN[wealthDayEn];
  if (typeof wdIdx === "number" && WEEKDAY_7L[wdIdx]?.[lang]) {
    return WEEKDAY_7L[wdIdx]![lang];
  }
  return wealthDayEn;
}

/**
 * Wraps and serializes the exact outputs of Baggona Panchanga's mathematical
 * astrology engines into a strict Zod-validated `AstrologyDataJSON` without
 * modifying or approximating any formula.
 */
export function buildAstrologyDataJSON(params: BuildAstrologyDataInput): AstrologyDataJSON {
  const lang = normalizeSevenLang(params.language) as SupportedComicLanguage;
  const ayanamsaModel: AyanamsaModel = params.ayanamsaModel ?? "lahiri";
  const now = params.referenceDate ?? new Date();
  const input = params.input;
  const lat = Number.isFinite(input.latitude) ? input.latitude : 14.5479;
  const lng = Number.isFinite(input.longitude) ? input.longitude : 74.3188;
  const birthDate = input.birthDate || "1993-03-16";
  const birthTime = input.birthTime || "12:00";

  // 1. Exact Natal Kundli (untouched math engine)
  const kundli = params.kundli ?? calculateKundli(input, { ayanamsaModel });

  // 2. Exact Age at referenceDate
  const birthUtc = wallClockBirthToUtc(
    birthDate,
    birthTime,
    lat,
    lng,
    input.pincode,
    input.timezoneIana,
    input.timezoneOffsetMinutes
  );
  const ageRaw = ageDecimalYearsAt(
    birthDate,
    birthTime,
    lat,
    lng,
    now,
    input.timezoneOffsetMinutes,
    input.timezoneIana,
    input.pincode
  );
  const ageYears = Number.isFinite(ageRaw) && ageRaw >= 0 ? Number(ageRaw.toFixed(2)) : 30;
  const gender = normalizeGenderForSchema(input.gender);

  // 3. Exact 6-Anga Traditional Panchanga
  const trad = calculateTraditionalBaggona(birthDate, birthTime, lat, lng, ayanamsaModel, input.pincode || "");
  const bal = vimshottariBalanceAtBirth(kundli);
  const ymdBal = vimshottariBalanceYmdPatrika(bal.balanceYears);
  const balLordLabel = GRAHA_7L[String(bal.lord)]?.[lang] || String(bal.lord);
  const ym = YEAR_MONTH_UNIT_7L[lang];
  const birthDashaBalance = `${balLordLabel} (${toNativeDigits7L(ymdBal.y, lang)}${ym.y} ${toNativeDigits7L(ymdBal.m, lang)}${ym.m})`;

  const vara = WEEKDAY_7L[trad.weekdayIndex]?.[lang] || trad.weekday5L?.[lang] || trad.weekdayKn || trad.weekday;
  let tithi = trad.tithi5L?.[lang] || trad.tithiKn || trad.tithi || "Pratipada";
  let yoga = trad.yoga5L?.[lang] || trad.yoga5L?.hi || trad.yogaKn || trad.yoga || "Siddha";
  let karana = trad.karana5L?.[lang] || trad.karana5L?.hi || trad.karanaKn || trad.karana || "Bava";
  let hora = trad.hora5L?.[lang] || trad.hora5L?.hi || trad.horaKn || trad.hora || GRAHA_7L.Sun[lang];

  if (lang === "ml") {
    const ml = resolveMlPanchangaTerms(trad);
    tithi = `${ml.pakshaMl} ${ml.tithiMl}`;
    yoga = ml.yogaMl;
    karana = ml.karanaMl;
    if (trad.horaLord) hora = GRAHA_7L[trad.horaLord]?.ml || hora;
  } else if (lang === "mr") {
    tithi = resolveMrTithiName(trad);
    if (trad.horaLord) hora = GRAHA_7L[trad.horaLord]?.mr || hora;
  }

  const samvatsaraRaw =
    (lang === "ml" || lang === "mr"
      ? trad.samvatsara5L?.hi || trad.samvatsaraKn
      : trad.samvatsara5L?.[lang] || trad.samvatsaraKn || trad.samvatsara) || "";
  const samvatsara =
    lang === "en"
      ? trad.samvatsara || "Prabhava"
      : sanitizeIndicString(samvatsaraRaw, lang) ||
        pick7({ kn: "ಶುಭ ಸಂವತ್ಸರ", hi: "शुभ संवत्सर", mr: "शुभ संवत्सर", te: "శుభ సంవత్సరం", ta: "சுப ஆண்டு", ml: "ശുഭ വർഷം", en: "Samvatsara" }, lang);

  // 4. Houses (1..12) and Planets
  const lagnaIdx = ((kundli.lagnaRashi.index % 12) + 12) % 12;
  const moonIdx = ((kundli.moonSign.index % 12) + 12) % 12;
  const moonPlanet = kundli.planets.find((p) => p.name === PlanetName.Moon);
  const nakIdx = moonPlanet?.nakshatra.index ?? 0;

  const houses = Array.from({ length: 12 }, (_, idx) => {
    const houseNumber = idx + 1;
    const rashiIndex = rashiIndexInHouse(lagnaIdx, houseNumber);
    const lord = signLord(rashiIndex);
    const occupants = kundli.planets
      .filter((p) => ((p.rashi.index % 12) + 12) % 12 === rashiIndex)
      .map((p) => GRAHA_7L[String(p.name)]?.[lang] || String(p.name));
    return {
      houseNumber,
      rashiIndex,
      rashiName: RASHI_7L[rashiIndex]?.[lang] || RASHI_7L[rashiIndex]?.en || "",
      lordName: GRAHA_7L[String(lord)]?.[lang] || String(lord),
      occupantPlanets: occupants,
    };
  });

  const planets = kundli.planets.map((p) => {
    const rIdx = ((p.rashi.index % 12) + 12) % 12;
    const nIdx = ((p.nakshatra.index % 27) + 27) % 27;
    const absDeg = ((p.degree % 360) + 360) % 360;
    const degInSign = Number((absDeg % 30).toFixed(2));
    const nakSpan = 360 / 27;
    const padaRaw = Math.floor(((absDeg % nakSpan) / nakSpan) * 4) + 1;
    return {
      name: String(p.name),
      localizedName: GRAHA_7L[String(p.name)]?.[lang] || String(p.name),
      degreeInSign: degInSign,
      absoluteDegree: Number(absDeg.toFixed(2)),
      rashiIndex: rIdx,
      rashiName: RASHI_7L[rIdx]?.[lang] || p.rashi.english,
      nakshatraIndex: nIdx,
      nakshatraName: NAKSHATRA_7L[nIdx]?.[lang] || p.nakshatra.english,
      nakshatraPada: Math.max(1, Math.min(4, padaRaw)),
      // Match South Indian Rashi house identically so Chart graphic and narrative text never drift!
      house: (((rIdx - lagnaIdx + 12) % 12) + 1),
      isRetrograde: Boolean(p.isRetrograde),
      isExalted: Boolean(p.isExalted),
      isDebilitated: Boolean(p.isDebilitated),
    };
  });

  // 5. Element Balance
  const elemCounts = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of kundli.planets) {
    const el = ELEMENT_BY_RASHI[((p.rashi.index % 12) + 12) % 12] ?? "fire";
    elemCounts[el] += 1;
  }
  elemCounts[ELEMENT_BY_RASHI[lagnaIdx] ?? "fire"] += 1;
  const elemTotal = Math.max(1, elemCounts.fire + elemCounts.earth + elemCounts.air + elemCounts.water);
  const elementBalance = {
    fire: Math.round((elemCounts.fire / elemTotal) * 100),
    earth: Math.round((elemCounts.earth / elemTotal) * 100),
    air: Math.round((elemCounts.air / elemTotal) * 100),
    water: Math.round((elemCounts.water / elemTotal) * 100),
  };

  // 6. Exact Dasha / Bhukti / Antardasha Timeline
  const fullDasha = generateDashaTimeline(kundli, Math.max(85, Math.ceil(ageYears) + 15));
  const birthYear = Number.parseInt(birthDate.slice(0, 4), 10) || 1990;
  const currentLevel = findPratyantardashaAtAge(kundli, ageYears, birthUtc);

  const pastDashas = fullDasha
    .filter((d) => d.endAge <= ageYears + 0.01)
    .slice(-3)
    .map((d) => ({
      planet: String(d.planet),
      localizedPlanet: GRAHA_7L[String(d.planet)]?.[lang] || String(d.planet),
      startAge: Number(d.startAge.toFixed(1)),
      endAge: Number(d.endAge.toFixed(1)),
      startDate: String(Math.round(birthYear + d.startAge)),
      endDate: String(Math.round(birthYear + d.endAge)),
    }));

  const mahaP = currentLevel?.maha ?? fullDasha[0]!;
  const bhuktiPlanet = currentLevel?.bhukti ?? mahaP.planet;
  const pdPlanet = currentLevel?.pratyantardasha ?? bhuktiPlanet;

  // 7. Live Gochara (Saturn, Jupiter, Rahu, Ketu, Mars, Sun)
  const rawTransits = getTransitsForDate(moonIdx, now, ayanamsaModel);
  const gocharaTargets: PlanetName[] = [
    PlanetName.Saturn,
    PlanetName.Jupiter,
    PlanetName.Rahu,
    PlanetName.Ketu,
    PlanetName.Mars,
    PlanetName.Sun,
  ];
  const gochara = gocharaTargets.map((pn) => {
    const t = rawTransits[pn];
    const rIdx = t?.rashiIndex ?? 0;
    const hFromMoon = t?.house ?? 1;
    const key = String(pn);
    const status: "favorable" | "neutral" | "caution" = BENEFIC_GOCHARA[key]?.includes(hFromMoon)
      ? "favorable"
      : CAUTION_GOCHARA[key]?.includes(hFromMoon)
        ? "caution"
        : "neutral";
    const locP = GRAHA_7L[key]?.[lang] || key;
    const locR = RASHI_7L[rIdx]?.[lang] || RASHI_7L[rIdx]?.en || "";
    const statusLabel = getGocharaBadge7L(status, lang);
    return {
      planet: key,
      localizedPlanet: locP,
      currentRashiIndex: rIdx,
      currentRashiName: locR,
      houseFromMoon: hFromMoon,
      status,
      statusLabel,
      effectSummary: `${locP} (${locR}) — ${statusLabel}`,
    };
  });

  // 8. Yogas & Comprehensive Doshas (untouched math engines)
  const insights = computeKundliInsights(kundli);
  const yogas = insights.yogas.map((yId) => ({
    id: yId,
    name: sanitizeIndicString(YOGA_LABELS_7L[yId]?.[lang] || String(yId), lang) || String(yId),
    planetsInvolved: inferYogaPlanets(String(yId)),
    description: sanitizeIndicString(YOGA_LABELS_7L[yId]?.[lang] || String(yId), lang) || String(yId),
  }));

  const doshaReport = calculateComprehensiveDoshas(kundli, input, now);
  const doshas = doshaReport.doshas
    .filter((d) => d.isDetected)
    .map((d) => {
      const cleanName = stripEnglishParentheticalsInIndic(resolveDoshaName7L(d, lang), lang);
      const safeName = lang === "en" ? resolveDoshaName7L(d, lang) : sanitizeIndicString(cleanName, lang) || cleanName;
      const rawMeaning = d.lifeImpact?.[lang] || d.lifeImpact?.en || d.currentLifeProblems?.[lang] || d.currentLifeProblems?.en || safeName;
      const rawRemedy = d.recommendedPooja?.[lang] || d.recommendedPooja?.en || d.remedies?.[lang]?.[0] || d.remedies?.en?.[0] || PILGRIMAGE_DEFAULT_7L[lang].sankalpa;
      return {
        id: d.id,
        name: safeName,
        severity: d.severity,
        severityLabel: localizeSeverity7L(d.severity, lang),
        fearFreeMeaning: sanitizeFearMongeringText(
          (lang === "en" ? rawMeaning : sanitizeIndicString(rawMeaning, lang) || PILGRIMAGE_DEFAULT_7L[lang].sankalpa)
            .slice(0, 220)
            .trim(),
          lang
        ),
        practicalRemedy: sanitizeFearMongeringText(
          (lang === "en" ? rawRemedy : sanitizeIndicString(rawRemedy, lang) || PILGRIMAGE_DEFAULT_7L[lang].sankalpa)
            .slice(0, 180)
            .trim(),
          lang
        ),
      };
    });

  // 9. 5-Year Forecast (untouched engine)
  const sixLang: SixLang = lang === "ml" ? "en" : (lang as SixLang);
  const fiveYear = compute5YearMasterPrediction(
    kundli,
    birthDate,
    birthTime,
    sixLang,
    input.name || "Devotee",
    now.getFullYear(),
    {
      gender: input.gender,
      maritalStatus: input.maritalStatus,
      childrenStatus: input.childrenStatus,
      latitude: lat,
      longitude: lng,
      pincode: input.pincode,
      ayanamsa: ayanamsaModel,
    }
  );

  const fiveYearForecast = fiveYear.years.slice(0, 5).map((yr, idx) => {
    const sc = Math.max(0, Math.min(100, Math.round(yr.vitalityScore ?? 75)));
    const yrSam = lang === "en" ? yr.samvatsaraEn || samvatsara : sanitizeIndicString(yr.samvatsaraNative || samvatsara, lang) || samvatsara;
    const rawTheme = yr.headline || yr.turningPointSeason || "";
    const rawOpp = yr.goldenOpportunityWindow || yr.headline || "";
    const rawCaution = yr.cautionAndGuidance || "";

    const fallbackTheme = sc >= 80
      ? pick7({ kn: "ಶುಭ ಉದಯ ಹಾಗೂ ಪ್ರಗತಿ", hi: "स्वर्णिम उत्थान वर्ष", mr: "सुवर्ण प्रगती वर्ष", ta: "உயர்வு மற்றும் வளர்ச்சி", te: "శుభ పురోగతి సంవత్సరం", ml: "സുവർണ്ണ വളർച്ചാ വർഷം", en: "Golden Rise & Breakthrough" }, lang)
      : sc >= 65
        ? pick7({ kn: "ಸ್ಥಿರ ಬೆಳವಣಿಗೆ ಹಾಗೂ ಶ್ರದ್ಧೆ", hi: "संतुलित प्रगति व कौशल", mr: "संतुलित प्रगती वर्ष", ta: "சீரான வளர்ச்சி ஆண்டு", te: "స్థిరమైన పురోగతి", ml: "സ്ഥിരതയും പുരോഗതിയും", en: "Steady Consolidation & Skill" }, lang)
        : pick7({ kn: "ತಾಳ್ಮೆ ಮತ್ತು ಭದ್ರ ಬುನಾದಿ", hi: "धैर्य व आधार निर्माण", mr: "संयम व पायाभरणी", ta: "பொறுமை மற்றும் அடித்தளம்", te: "సహనం మరియు బలమైన పునాది", ml: "ക്ഷമയും അടിത്തറയും", en: "Mindful Consolidation Year" }, lang);

    const fallbackOpp = pick7({ kn: "ದಿನಚರಿ ಶಿಸ್ತು ಮತ್ತು ಕಲಿಕೆ", hi: "नियमित अभ्यास व शुभ अवसर", mr: "शिस्तबद्ध प्रयत्न व प्रगती", ta: "ஒழுங்கு மற்றும் புதிய வாய்ப்பு", te: "క్రమశిక్షణ మరియు శుభ అవకాశం", ml: "അച്ചടക്കവും ശുഭ അവസരങ്ങളും", en: "Focused disciplined action" }, lang);
    const fallbackCaution = pick7({ kn: "ಆತುರದ ನಿರ್ಧಾರ ತಪ್ಪಿಸಿ", hi: "जल्दबाजी से बचें, शांत रहें", mr: "घाईचे निर्णय टाळा", ta: "அவசர முடிவுகளைத் தவிர்க்கவும்", te: "తొందరపాటు నిర్ణయాలు వద్దు", ml: "തിടുക്കത്തിലുള്ള തീരുമാനങ്ങൾ ഒഴിവാക്കൂ", en: "Stay patient in fast months" }, lang);

    const ageCalibrateForecastText = (text: string): string => {
      if (ageYears < 5.5) return text;
      const studyReplacement = pick7(
        {
          kn: "ಶಾಲಾ ವಿದ್ಯಾಭ್ಯಾಸ ಹಾಗೂ ಪ್ರತಿಭಾ ವಿಕಾಸ",
          hi: "विद्यालयी अध्ययन व कौशल विकास",
          mr: "शालेय अभ्यास व कौशल्य विकास",
          ta: "பள்ளிப் படிப்பு மற்றும் திறன் வளர்ச்சி",
          te: "పాఠశాల విద్య మరియు ప్రతిభా వికాసం",
          ml: "സ്കൂൾ പഠനവും സർഗ്ഗാത്മക വളർച്ചയും",
          en: "school learning and skill growth",
        },
        lang
      );
      return text
        .replace(/ಆರಂಭಿಕ\s*ಅಕ್ಷರಾಭ್ಯಾಸಕ್ಕೆ?/g, studyReplacement)
        .replace(/ಅಕ್ಷರಾಭ್ಯಾಸ/g, studyReplacement)
        .replace(/अक्षराभ्यास/g, studyReplacement)
        .replace(/aksharabhyasa/gi, studyReplacement);
    };

    return {
      year: now.getFullYear() + idx,
      yearLabel: yr.gregorianRange || String(now.getFullYear() + idx),
      samvatsara: yrSam,
      score: sc,
      theme: ageCalibrateForecastText(
        (lang === "en" ? rawTheme : lang === "ml" ? fallbackTheme : sanitizeIndicString(rawTheme, lang) || fallbackTheme) || fallbackTheme
      ),
      keyOpportunity: ageCalibrateForecastText(
        (lang === "en" ? rawOpp : lang === "ml" ? fallbackOpp : sanitizeIndicString(rawOpp, lang) || fallbackOpp) || fallbackOpp
      ),
      caution: ageCalibrateForecastText(
        (lang === "en" ? rawCaution : lang === "ml" ? fallbackCaution : sanitizeIndicString(rawCaution, lang) || fallbackCaution) || fallbackCaution
      ),
    };
  });

  // 10. Secret Accuracy Yogi / Lucky / Nakshatra Tree / Daily Mantra
  const sunP = kundli.planets.find((p) => p.name === PlanetName.Sun) || kundli.planets[0]!;
  const moonP = kundli.planets.find((p) => p.name === PlanetName.Moon) || kundli.planets[1]!;
  const rahuP = kundli.planets.find((p) => p.name === PlanetName.Rahu) || kundli.planets[7]!;
  const sunLon = (sunP.rashi.index * 30) + (((sunP.degree || 0) % 30 + 30) % 30);
  const moonLon = (moonP.rashi.index * 30) + (((moonP.degree || 0) % 30 + 30) % 30);
  const rahuLon = (rahuP.rashi.index * 30) + (((rahuP.degree || 0) % 30 + 30) % 30);

  const gatePlanets: GatePlanetPosition[] = kundli.planets.map((p) => {
    const rIdx = (((p.rashi.index % 12) + 12) % 12) as RashiIndex;
    const degInSign = ((p.degree || 0) % 30 + 30) % 30;
    return {
      planet: p.name as Planet,
      longitude: rIdx * 30 + degInSign,
      rashi: rIdx,
      degreeInSign: degInSign,
      rashiHouse: (((rIdx - lagnaIdx + 12) % 12) + 1),
      isRetrograde: p.isRetrograde,
    };
  });
  const secret = calculateSecretAccuracyProfile(sunLon, moonLon, rahuLon, gatePlanets);
  const yogiKey = String(secret.yogiPlanet);
  const avayogiKey = String(secret.avayogiPlanet);
  const yogiPlanet = GRAHA_7L[yogiKey]?.[lang] || yogiKey;
  const avayogiPlanet = GRAHA_7L[avayogiKey]?.[lang] || avayogiKey;
  const yogiAttr = secret.yogiAttributes || PLANETARY_YOGI_ATTRIBUTES[secret.yogiPlanet];
  const mlAttr = YOGI_ATTRIBUTES_ML[yogiKey];

  const rawRemedyColor = fiveYear.remedies?.luckyColors;
  const luckyColor =
    lang === "ml"
      ? mlAttr?.color || YOGI_COLOR_7L[yogiKey]?.ml || yogiAttr.colorEn
      : lang === "kn"
        ? yogiAttr.colorKn
        : lang !== "en" && (!rawRemedyColor || /^[A-Za-z0-9\s/,.-]+$/.test(rawRemedyColor))
          ? YOGI_COLOR_7L[yogiKey]?.[lang] || yogiAttr.colorEn
          : rawRemedyColor || yogiAttr.colorEn;
  const luckyDirection = localizeYogiDirection(yogiAttr.directionEn, yogiAttr.directionKn, mlAttr?.direction, lang);
  const luckyDay = localizeYogiWealthDay(yogiAttr.wealthDayEn, yogiAttr.wealthDayKn, mlAttr?.wealthDay, lang);

  const displayName = resolveDevoteeDisplayName(input.name || "Devotee", lang);
  const muhurtaList = fiveYear.muhurtaWindows || [];
  const muhurthaWindows = muhurtaList.slice(0, 3).map((m) => m.timingWindow);
  const yatraList = fiveYear.punyakshetraYatra || [];
  const primaryYatra = yatraList[0];
  const secondaryYatra = yatraList[1];

  const assembled: AstrologyDataJSON = {
    user: {
      name: displayName || input.name || "Devotee",
      rawName: input.name || "Devotee",
      age: ageYears,
      gender,
      language: lang,
      birthDate,
      birthTime,
      birthPlace: params.birthPlace || input.pincode || "Gokarna, Karnataka",
      maritalStatus: input.maritalStatus,
      childrenStatus: input.childrenStatus,
    },
    kundali: {
      houses,
      planets,
      lagna: RASHI_7L[lagnaIdx]?.[lang] || kundli.lagnaRashi.english,
      lagnaIndex: lagnaIdx,
      chandraRashi: RASHI_7L[moonIdx]?.[lang] || kundli.moonSign.english,
      chandraRashiIndex: moonIdx,
      nakshatra: NAKSHATRA_7L[nakIdx]?.[lang] || moonPlanet?.nakshatra.english || "Ashwini",
      nakshatraIndex: nakIdx,
      pada: kundli.moonPada,
    },
    panchanga: {
      tithi: String(tithi).trim(),
      vara: String(vara).trim(),
      yoga: String(yoga).trim(),
      karana: String(karana).trim(),
      hora: String(hora).trim(),
      samvatsara: String(samvatsara).trim(),
      birthDashaBalance,
      elementBalance,
    },
    timing: {
      dashaTimeline: {
        past: pastDashas,
        currentMahadasha: {
          planet: String(mahaP.planet),
          localizedPlanet: GRAHA_7L[String(mahaP.planet)]?.[lang] || String(mahaP.planet),
          startAge: Number(mahaP.startAge.toFixed(1)),
          endAge: Number(mahaP.endAge.toFixed(1)),
          startDate: formatIsoYmd(currentLevel?.mahadashaStartDate) || String(Math.round(birthYear + mahaP.startAge)),
          endDate: formatIsoYmd(currentLevel?.mahadashaEndDate) || String(Math.round(birthYear + mahaP.endAge)),
        },
        currentBhukti: {
          planet: String(bhuktiPlanet),
          localizedPlanet: GRAHA_7L[String(bhuktiPlanet)]?.[lang] || String(bhuktiPlanet),
          startAge: Number((currentLevel?.bhuktiStartAge ?? ageYears).toFixed(1)),
          endAge: Number((currentLevel?.bhuktiEndAge ?? ageYears + 2).toFixed(1)),
          startDate: formatIsoYmd(currentLevel?.bhuktiStartDate) || String(now.getFullYear()),
          endDate: formatIsoYmd(currentLevel?.bhuktiEndDate) || String(now.getFullYear() + 2),
        },
        currentAntardasha: {
          planet: String(pdPlanet),
          localizedPlanet: GRAHA_7L[String(pdPlanet)]?.[lang] || String(pdPlanet),
          startAge: Number((currentLevel?.pratyantardashaStartAge ?? ageYears).toFixed(1)),
          endAge: Number((currentLevel?.pratyantardashaEndAge ?? ageYears + 0.5).toFixed(1)),
          startDate: formatIsoYmd(currentLevel?.pratyantardashaStartDate) || String(now.getFullYear()),
          endDate: formatIsoYmd(currentLevel?.pratyantardashaEndDate) || String(now.getFullYear() + 1),
        },
      },
      gochara,
    },
    analysis: {
      yogas,
      doshas,
      fiveYearForecast,
      muhurtha: {
        auspiciousWindows: muhurthaWindows.length > 0 ? muhurthaWindows : [fiveYearForecast[0]!.yearLabel],
        favorableDays: [luckyDay, vara].filter(Boolean),
        guidance:
          lang === "en"
            ? muhurtaList[0]?.description || fiveYear.remedies.gokarnaParihara
            : sanitizeIndicString(muhurtaList[0]?.description || fiveYear.remedies.gokarnaParihara, lang) ||
              PILGRIMAGE_DEFAULT_7L[lang].sankalpa,
      },
      pilgrimage: {
        primaryKshetra:
          (lang === "en"
            ? primaryYatra?.recommendedKshetra
            : sanitizeIndicString(primaryYatra?.recommendedKshetra || "", lang)) || PILGRIMAGE_DEFAULT_7L[lang].primary,
        secondaryKshetra:
          (lang === "en"
            ? secondaryYatra?.recommendedKshetra
            : sanitizeIndicString(secondaryYatra?.recommendedKshetra || "", lang)) || PILGRIMAGE_DEFAULT_7L[lang].secondary,
        idealSeason: primaryYatra?.idealSeason || fiveYearForecast[0]!.yearLabel,
        sankalpaNote:
          (lang === "en"
            ? primaryYatra?.spiritualBenefit || fiveYear.remedies.gokarnaParihara
            : sanitizeIndicString(primaryYatra?.spiritualBenefit || fiveYear.remedies.gokarnaParihara, lang)) ||
          PILGRIMAGE_DEFAULT_7L[lang].sankalpa,
      },
      yogiPlanet,
      avayogiPlanet,
      luckyColor,
      luckyColorHex: YOGI_HEX_MAP[yogiKey] || "#D97706",
      luckyDirection,
      luckyDay,
      nakshatraTree: getVerifiedNakshatraTree(nakIdx, lang),
      dailyMantra:
        NAVAGRAHA_BEEJA_MANTRAS_7L[yogiKey]?.[lang] ||
        PLANET_MANTRA_7L[yogiKey]?.[lang] ||
        NAVAGRAHA_BEEJA_MANTRAS_7L.Jupiter![lang],
    },
  };

  // Phase 1 Rule 4: Upgrade 5-Year Forecast via strict Dasha/Bhukti transitions, calibrated caution scoring & <40% uniqueness guarantee
  const uniqueRoadmap = buildUniqueFiveYearRoadmap({
    astrology: assembled,
    kundli,
    baseYear: now.getFullYear(),
    ayanamsaModel,
  });
  assembled.analysis.fiveYearForecast = uniqueRoadmap.map((yr, idx) => ({
    year: yr.year,
    yearLabel: yr.yearLabel,
    samvatsara: assembled.analysis.fiveYearForecast[idx]?.samvatsara || yr.samvatsara,
    score: yr.score,
    theme: lang === "en" ? yr.theme : sanitizeIndicString(yr.theme, lang) || yr.theme,
    keyOpportunity: lang === "en" ? yr.keyOpportunity : sanitizeIndicString(yr.keyOpportunity, lang) || yr.keyOpportunity,
    caution: lang === "en" ? yr.caution : sanitizeIndicString(yr.caution, lang) || yr.caution,
  }));

  return AstrologyDataJSONSchema.parse(assembled);
}
