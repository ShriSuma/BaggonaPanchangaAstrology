/**
 * ============================================================================
 * BAGGONA PANCHANGA — DYNAMIC STORYTELLING, PANCHANGA VARIATION & DOSHA ENGINE
 * ============================================================================
 * Transforms the 25-chapter booklet into:
 *  1. 100% Panchanga-seeded Cover & chapters (zero identical prose across 5 people).
 *  2. Crisp, jargon-free, plot-twist storytelling across Chapters 1–22 (NO remedies spam).
 *  3. Interactive "Pause & Notice" real-life reflection per chapter.
 *  4. Consolidated Final Action & Dosha Audit section (Chapters 23–25) detailing:
 *     - What each active Dosha is doing right now
 *     - Which domain & life phase it affects
 *     - Exact targeted solution for that specific Dosha
 *  5. Chart-grounded SVG metrics for visual diagrams across every chapter page.
 * ============================================================================
 */

import type { DetectedDosha } from "../core/ComprehensiveDoshaEngine";
import { cleanEnglishFromRegionalText } from "../features/premiumPdf/premiumPdfLocale";
import { cleanDegreesFromText, cleanPunctuationArtifacts } from "../features/premiumPdf/yogaDoshaGocharaEnricher";
import { type SixLang, pick6 } from "../features/fiveYearPrediction/fiveYearLocale";
import { type SevenLang, toNativeDigits7L } from "./sampoornaMaster25Locale7L";
import { buildBaseStoryChapters6L } from "./sampoornaMaster25BaseChapters";
import {
  buildMalayalamBookletCover,
  buildMalayalamDoshaProfiles,
  buildMalayalamStoryChapters,
} from "./sampoornaMaster25StoryEngineMl";
import type { BookletCoverContent, ExtendedPrecisionMetrics, HouseLordPlacementInfo } from "./sampoornaMaster25BookletEngine";
import {
  extractChartArchetypeSnapshot,
  buildDynamicCoverEditionParas,
  buildChapterUniqueHook,
  buildChapterHeaderMeta,
  buildDynamicChapterQuestion,
  buildChartGroundedSupplement,
  buildNonRepetitiveP2Opener,
  stripFormulaicTwistLead,
  stripFormulaicPauseLead,
  buildNonRepetitiveReflectionLead,
} from "./sampoornaMaster25DynamicNarratives";

export type ChapterVisualType =
  | "energy-gauge"
  | "timeline-meter"
  | "rashi-mandala"
  | "element-radar"
  | "sav-pillars"
  | "horizon-wave"
  | "power-compass";

export interface ActiveDoshaProfile {
  id: string;
  title: string;
  severityLabel: string;
  doingNow: string;
  affectingArea: string;
  exactAction: string;
}

export interface ChartVisualMetrics {
  elemPercentages: { fire: number; earth: number; air: number; water: number };
  savByHouse: number[]; // 12 items: House 1..12
  mandalaPlacements: {
    lagnaRashiIdx: number;
    moonRashiIdx: number;
    sunRashiIdx: number;
    yogiRashiIdx: number;
    maandiRashiIdx: number;
    saturnRashiIdx: number;
    jupiterRashiIdx: number;
  };
  tarabalaScore: number;
  isChandrashtama: boolean;
  shaniHouseFromMoon: number;
  guruHouseFromMoon: number;
  shaniTransitSav: number;
  guruTransitSav: number;
  fiveYearScores: Array<{ year: number; score: number }>;
  yogiPlanetName: string;
  yogiColor: string;
  yogiDirection: string;
  yogiDirectionDeg: number;
  yogiDay: string;
  maandiHouse: number;
  bhriguRashiName: string;
  nowYear: number;
  dominantElementKey: "fire" | "earth" | "air" | "water";
}

export interface StoryEngineInput {
  targetLang: SevenLang;
  devoteeName: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  ageYears: number;
  ageCategory: "infant" | "early_child" | "child" | "teen" | "young_adult" | "adult" | "senior";
  gender: "male" | "female";
  maritalStatus?: string;
  childrenStatus?: string;

  // Complete Panchanga inputs for true per-person uniqueness
  weekdayIdx: number; // 0=Sun..6=Sat
  weekdayName: string;
  isShuklaPaksha: boolean;
  pakshaName: string;
  tithiName: string;
  yogaName: string;
  karanaName: string;
  nakshatraIdx: number;
  nakshatraName: string;
  nakshatraPada?: number;
  janmaHora: string;
  livePrashnaHora: string;

  // Chart & precision points
  lagnaRashiIdx: number;
  lagnaRashiName: string;
  moonRashiIdx: number;
  moonRashiName: string;
  sunRashiIdx: number;
  yogiRashiIdx: number;
  maandiRashiIdx: number;
  saturnRashiIdx: number;
  jupiterRashiIdx: number;
  shaniTransitRashiIdx: number;
  guruTransitRashiIdx: number;

  currentMahadasha: string;
  currentBhuktiLord: string;
  bhuktiEndDate: string;
  isDashaSandhi: boolean;

  rawYogi: string;
  yogiPlanetName: string;
  avayogiPlanetName: string;
  localizedYogiColor: string;
  localizedYogiDirection: string;
  localizedYogiDay: string;
  localizedYogiDeity: string;

  bhriguBinduRashiName: string;
  bhriguDeg: string;
  maandiHouse: number;
  maandiRashiName: string;
  maandiDomainAffected: string;

  primaryElem: "fire" | "earth" | "air" | "water";
  secondaryElem: "fire" | "earth" | "air" | "water";
  dominantElement: string;
  elemWeights: { fire: number; earth: number; air: number; water: number };

  savTable: number[];
  shaniTransitRashi: string;
  shaniHouseFromMoon: number;
  shaniTransitSav: number;
  guruTransitRashi: string;
  guruHouseFromMoon: number;
  guruTransitSav: number;
  rahuHouseFromMoon: number;

  detectedYogasSummary: string;
  detectedDoshasSummary: string;
  activeRawDoshas: DetectedDosha[];

  house10Info: HouseLordPlacementInfo;
  house2Info: HouseLordPlacementInfo;
  house11Info: HouseLordPlacementInfo;
  house7Info: HouseLordPlacementInfo;
  house5Info: HouseLordPlacementInfo;
  house6Info: HouseLordPlacementInfo;

  // Dynamic First-Person Chart Hero & Closest Neighboring Colleague
  heroPlanetName: string;
  heroPlanetHouse: number;
  heroPlanetRashi: string;
  nearestColleagueName: string;
  nearestColleagueHouse: number;
  nearestColleagueRashi: string;
  lagnaLordName: string;

  extendedPrecision: ExtendedPrecisionMetrics;
  nowYear: number;
  narrativeVariant?: number;
  maritalContext?: "married" | "unmarried" | "unspecified";
  janmaDashaBalance?: string;
  rawMaha?: string;
  rawBhukti?: string;
  rawAvayogi?: string;
  shaniVedhaObstructed?: boolean;
  guruVedhaObstructed?: boolean;
  yogiRashiName?: string;
  avayogiRashiName?: string;
  bhriguBinduHouseFromMoon?: number;
}

export type NarrativeThemeKey =
  | "cinema"
  | "nakshatra"
  | "yoga_karana"
  | "near_far"
  | "parable";

export interface ChapterVisualSummary {
  themeKey: NarrativeThemeKey;
  themeBadge: string;
  nearLabel: string;
  nearValue: string;
  farLabel: string;
  farValue: string;
  focusHouse?: number;
  focusYearOffset?: number;
  glanceVerdict: string;
}

export interface GeneratedStoryChapter {
  chapterNumber: number;
  sectionNumber: number;
  sectionTitle: string;
  title: string;
  icon: string;
  question: string;
  promptEyebrow?: string;
  promptLabel?: string;
  storyHook: string;
  paragraphs: string[];
  precisionAnchors: string[];
  guidanceBadge: string;
  practicalGuidance: string;
  visualType: ChapterVisualType;
  visualSummary: ChapterVisualSummary;
}

// ============================================================================
// INTERNAL HELPERS (PURE SCRIPT + DIGITS)
// ============================================================================

function digits(num: number | string, lang: SevenLang): string {
  return toNativeDigits7L(num, lang);
}

function cleanRegional(text: string, lang: SevenLang): string {
  if (!text || lang === "en") return cleanPunctuationArtifacts(text);
  const noDeg = cleanDegreesFromText(cleanPunctuationArtifacts(text));
  return noDeg
    .split("•")
    .map((seg) => cleanEnglishFromRegionalText(seg, lang).trim())
    .filter(Boolean)
    .join(" • ");
}

type NakGana = "deva" | "manushya" | "rakshasa";

function getNakshatraGana(nakIdx: number): NakGana {
  const deva = new Set([0, 4, 6, 7, 12, 14, 16, 21, 26]);
  const rakshasa = new Set([2, 8, 9, 13, 15, 17, 18, 22, 23]);
  if (deva.has(nakIdx % 27)) return "deva";
  if (rakshasa.has(nakIdx % 27)) return "rakshasa";
  return "manushya";
}

function getLagnaModality(lagnaIdx: number): "movable" | "fixed" | "dual" {
  const m = ((lagnaIdx % 3) + 3) % 3;
  return m === 0 ? "movable" : m === 1 ? "fixed" : "dual";
}

function getYogiCompassDeg(rawYogi: string): number {
  switch (rawYogi) {
    case "Sun": return 90;       // East
    case "Venus": return 135;    // South-East
    case "Mars": return 180;     // South
    case "Rahu": return 225;     // South-West
    case "Saturn": return 270;   // West
    case "Moon": return 315;     // North-West
    case "Mercury": return 0;    // North
    case "Jupiter": return 45;   // North-East
    default: return 45;
  }
}

// ============================================================================
// DYNAMIC COVER PAGE BUILDER (UNIQUE BY FULL PANCHANGA FINGERPRINT)
// ============================================================================

export function buildDynamicBookletCover(ctx: StoryEngineInput): BookletCoverContent {
  if (ctx.targetLang === "ml") {
    return buildMalayalamBookletCover(ctx, ctx.narrativeVariant ?? 0);
  }
  const lang: SixLang = ctx.targetLang;
  const sixCtx = { ...ctx, targetLang: lang };
  const {
    devoteeName,
    birthDate,
    birthTime,
    birthPlace,
    weekdayIdx,
    weekdayName,
    isShuklaPaksha,
    pakshaName,
    tithiName,
    yogaName,
    karanaName,
    nakshatraIdx,
    nakshatraName,
    lagnaRashiName,
    moonRashiName,
    janmaHora,
    primaryElem,
    yogiPlanetName,
    maandiHouse,
    maandiDomainAffected,
  } = ctx;

  const n = (v: number | string) => digits(v, lang);
  const gana = getNakshatraGana(nakshatraIdx);
  const cleanTithiWithPaksha = (() => {
    const cleanT = tithiName.replace(/^(\S+)\s+\1(?=\s|$)/u, "$1").trim();
    if (!pakshaName || isShuklaPaksha === undefined) return cleanT;
    if (cleanT.includes(pakshaName) || /ಹುಣ್ಣಿಮೆ|ಅಮಾವಾಸ್ಯೆ|पूर्णिमा|अमावस्या|పౌర్ణమి|అమావాస్య|பௌர்ணமி|அமாவாசை|purnima|amavasya/i.test(cleanT)) {
      return cleanT;
    }
    return `${pakshaName} ${cleanT}`.trim();
  })();

  // 7 distinct weekday life-spark archetypes
  const varaSpark = [
    pick6({
      kn: `${weekdayName}ದ ಸೂರ್ಯ ತೇಜಸ್ಸು ನಿಮಗೆ ಸ್ವಾಭಾವಿಕ ನಾಯಕತ್ವ ಹಾಗೂ ಯಾರ ಮುಂದೆಯೂ ತಲೆಬಾಗದ ಆತ್ಮಾಭಿಮಾನವನ್ನು ನೀಡಿದೆ`,
      mr: `${weekdayName}च्या जन्मतेजामुळे आपल्यामध्ये नैसर्गिक नेतृत्व व कोणापुढेही न झुकणारा स्वाभिमान आहे`,
      hi: `${weekdayName} के जन्म-तेज ने आपको स्वाभाविक नेतृत्व और अडिग आत्मसम्मान प्रदान किया है`,
      te: `${weekdayName} నాటి సూర్య తేజస్సు మీకు సహజ నాయకత్వాన్ని, ఆత్మాభిమానాన్ని ఇచ్చింది`,
      ta: `${weekdayName} அன்று பிறந்த சூரிய ஒளி உங்களுக்கு இயல்பான தலைமையையும் தன்மானத்தையும் தந்துள்ளது`,
      en: `born under ${weekdayName}'s solar current, you carry an unmistakable quiet authority and refusal to shrink your self-worth`,
    }, lang),
    pick6({
      kn: `${weekdayName}ದ ಚಂದ್ರ ಶಕ್ತಿಯು ನಿಮಗೆ ಜನರ ಮನಸ್ಸನ್ನು ಮಾತಾಡದೆಯೇ ಓದುವ ಅಸಾಧಾರಣ ಅಂತಃಪ್ರಜ್ಞೆ ನೀಡಿದೆ`,
      mr: `${weekdayName}च्या चंद्रस्पंदनामुळे आपल्याला न बोलताच समोरच्याचे मन ओळखण्याची अद्भुत संवेदनशीलता लाभली आहे`,
      hi: `${weekdayName} की चंद्र-ऊर्जा ने आपको बिना शब्दों के भी दूसरों के भाव पढ़ लेने की दुर्लभ अंतर्दृष्टि दी है`,
      te: `${weekdayName} నాటి చంద్ర బలం మీకు ఎదుటివారి మనసును మాటల్లేకుండానే చదివే అరుదైన అంతర్దృష్టిని ఇచ్చింది`,
      ta: `${weekdayName} சந்திர ஆற்றல் மற்றவர்களின் எண்ணங்களை வார்த்தைகளின்றியே உணரும் ஆழ்ந்த உள்ளுணர்வைத் தந்துள்ளது`,
      en: `shaped by ${weekdayName}'s lunar current, you sense the unspoken moods in a room long before anyone speaks a word`,
    }, lang),
    pick6({
      kn: `${weekdayName}ದ ಮಂಗಳ ಶಕ್ತಿಯು ಕಷ್ಟ ಬಂದಾಗ ಹಿಂದೆ ಸರಿಯದೆ ಎದುರಿಸಿ ಗೆಲ್ಲುವ ಅಪ್ರತಿಮ ಧೈರ್ಯವನ್ನು ಕಟ್ಟಿದೆ`,
      mr: `${weekdayName}च्या मंगळ ऊर्जेमुळे संकटात मागे न हटता लढण्याची असामान्य हिंमत आपल्या रक्तात आहे`,
      hi: `${weekdayName} की मंगल-ऊर्जा ने आपके भीतर चुनौतियों से न डरने वाला अदम्य साहस भरा है`,
      te: `${weekdayName} నాటి కుజ శక్తి కష్టాలను చూసి వెనకడుగు వేయని అసాధారణ ధైర్యాన్ని మీకు అందించింది`,
      ta: `${weekdayName} செவ்வாய் ஆற்றல் நெருக்கடிகளில் பின்வாங்காமல் எதிர்நிற்கும் அசாதாரண துணிச்சலைத் தந்துள்ளது`,
      en: `forged on a spirited ${weekdayName}, your core instinct never retreats when pressure mounts—you step forward`,
    }, lang),
    pick6({
      kn: `${weekdayName}ದ ಬುಧ ಬುದ್ಧಿಮತ್ತೆಯು ಸಂಕೀರ್ಣ ಸಮಸ್ಯೆಗಳಲ್ಲೂ ಚುರುಕಾದ ದಾರಿ ಹುಡುಕುವ ಜಾಣ್ಮೆ ನೀಡಿದೆ`,
      mr: `${weekdayName}च्या बुध बुद्धिमत्तेमुळे कठीण प्रसंगातही चाणाक्ष मार्ग काढण्याची कला आपल्याला अवगत आहे`,
      hi: `${weekdayName} की बुध-प्रज्ञा ने आपको जटिल परिस्थितियों में भी सटीक राह खोजने की विलक्षण सूझबूझ दी है`,
      te: `${weekdayName} నాటి బుధ ప్రజ్ఞ క్లిష్ట పరిస్థితుల్లో సైతం సరైన దారి వెతికే తెలివితేటలను ఇచ్చింది`,
      ta: `${weekdayName} புதன் அறிவுத்திறன் சிக்கலான சூழலிலும் புத்திசாலித்தனமான தீர்வு காணும் ஆற்றலைத் தந்துள்ளது`,
      en: `born on sharp-minded ${weekdayName}, your intellect spots exits and opportunities others completely overlook`,
    }, lang),
    pick6({
      kn: `${weekdayName}ದ ಗುರು ಕೃಪೆಯು ಜನರು ತಮ್ಮ ಕಷ್ಟದ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ ಸಲಹೆ ಹುಡುಕಿ ಬರುವಂತಹ ಗೌರವ ತಂದಿದೆ`,
      mr: `${weekdayName}च्या गुरुकृपेमुळे लोक कठीण काळात आपल्या सल्ल्यावर आणि मार्गदर्शनावर विश्वास ठेवतात`,
      hi: `${weekdayName} की गुरु-कृपा से लोग जीवन के कठिन मोड़ों पर स्वतः ही आपके विवेक और परामर्श की ओर खिंचे आते हैं`,
      te: `${weekdayName} నాటి గురు కృప వల్ల కష్టాల్లో ఉన్నవారు సైతం మీ సలహా కోసం ఎదురుచూసే గౌరవం లభించింది`,
      ta: `${weekdayName} குருவருள் பிறர் நெருக்கடியில் தவிக்கும்போது உங்கள் அறிவுரையைத் தேடி வரும் பெருமையைத் தந்துள்ளது`,
      en: `blessed by expansive ${weekdayName}, people naturally gravitate toward your counsel whenever storms hit their lives`,
    }, lang),
    pick6({
      kn: `${weekdayName}ದ ಶುಕ್ರ ಕಳೆಯು ನಿಮ್ಮ ಮಾತು, ಅಭಿರುಚಿ ಮತ್ತು ಸಂಬಂಧಗಳಲ್ಲಿ ಸಹಜ ಆಕರ್ಷಣೆಯನ್ನು ತುಂಬಿದೆ`,
      mr: `${weekdayName}च्या शुक्र तेजामुळे आपल्या बोलण्यात, कलात्मकतेत व स्वभावात एक वेगळेच आकर्षण आहे`,
      hi: `${weekdayName} की शुक्र-आभा ने आपके व्यक्तित्व, वाणी और संबंधों में एक स्वाभाविक सौम्यता एवं आकर्षण भरा है`,
      te: `${weekdayName} నాటి శుక్ర కళ మీ మాటల్లో, అభిరుచిలో మరియు వ్యక్తిత్వంలో సహజమైన ఆకర్షణను నింపింది`,
      ta: `${weekdayName} சுக்கிர ஒளி உங்கள் பேச்சிலும் ரசனையிலும் இயல்பான ஈர்ப்பையும் அன்பையும் சேர்த்துள்ளது`,
      en: `infused with ${weekdayName}'s creative magnetism, grace under pressure is your silent signature`,
    }, lang),
    pick6({
      kn: `${weekdayName}ದ ಶನಿ ಶಿಸ್ತು ನಿಮಗೆ ಹತ್ತು ಮಂದಿ ಸೋತರೂ ಕೊನೆಯವರೆಗೂ ನಿಂತು ಗೆಲ್ಲುವ ದೃಢ ಸಂಕಲ್ಪ ನೀಡಿದೆ`,
      mr: `${weekdayName}च्या शनी शिस्तीमुळे इतर थकले तरी शेवटपर्यंत टिकून जिंकण्याची ताकद आपल्यामध्ये आहे`,
      hi: `${weekdayName} के शनि-अनुशासन ने आपको वह सहनशक्ति दी है जहां सबके थक जाने पर भी आप विजयी होकर उभरते हैं`,
      te: `${weekdayName} నాటి శని క్రమశిక్షణ అందరూ అలసిపోయినా చివరి వరకు నిలబడి గెలిచే పట్టుదలను ఇచ్చింది`,
      ta: `${weekdayName} சனி ஒழுக்கம் மற்றவர்கள் சோர்ந்தாலும் இறுதிவரை நின்று வெல்லும் அசைக்க முடியாத உறுதியைத் தந்துள்ளது`,
      en: `anchored by enduring ${weekdayName}, you possess rare staying power—the ability to outlast chaos until truth settles`,
    }, lang),
  ][((weekdayIdx % 7) + 7) % 7];

  // Paksha moon energy
  const pakshaTone = isShuklaPaksha
    ? pick6({
      kn: `${pakshaName} ಪಕ್ಷದ ಏರುವ ಚಂದ್ರನಂತೆ ನಿಮ್ಮ ಆಸೆಗಳು ನಿಧಾನವಾದರೂ ನಿರಂತರವಾಗಿ ಬೆಳೆಯುವ ಸ್ವಭಾವದವು`,
      mr: `${pakshaName} पक्षातील वाढत्या चंद्राप्रमाणे आपली स्वप्ने हळूहळू पण निश्चित आकार घेत जाणारी आहेत`,
      hi: `${pakshaName} पक्ष के बढ़ते चंद्रमा की भांति आपके स्वप्न धीरे-धीरे पर निश्चित रूप से साकार होते जाते हैं`,
      te: `${pakshaName} పక్షపు పెరుగుతున్న చంద్రునిలా మీ ఆశయాలు నెమ్మదిగానైనా తప్పకుండా సాకారమవుతాయి`,
      ta: `${pakshaName} வளர்பிறை நிலவு போல உங்கள் இலக்குகள் மெல்ல மெல்ல உறுதியான வடிவம் பெறுபவை`,
      en: `carrying the waxing tide of ${pakshaName}, your ambitions gather momentum step by patient step`,
    }, lang)
    : pick6({
      kn: `${pakshaName} ಪಕ್ಷದ ಗಾಢ ಚಂದ್ರನಂತೆ ನೀವು ಮೇಲ್ನೋಟಕ್ಕಿಂತ ಆಳದಲ್ಲಿ ಸತ್ಯವನ್ನು ಅರಿಯುವ ತೀಕ್ಷ್ಣ ಒಳನೋಟ ಉಳ್ಳವರು`,
      mr: `${pakshaName} पक्षातील अंतर्मुख चंद्राप्रमाणे आपण वरवरच्या देखाव्यापेक्षा सत्य जाणून घेणारे आहात`,
      hi: `${pakshaName} पक्ष के गहन चंद्रमा के समान आप सतही दिखावे से परे गहराई का सत्य पहचान लेते हैं`,
      te: `${pakshaName} పక్షపు గంభీర చంద్రునిలా మీరు పైకి కనిపించే వాటికంటే లోతైన సత్యాన్ని గుర్తించగలరు`,
      ta: `${pakshaName} தேய்பிறை நிலவின் ஆழம் போல வெளித்தோற்றத்தை விட உண்மையான சாரத்தை எளிதில் உணர்பவர்`,
      en: `shaped by ${pakshaName}'s reflective lunar depth, you see right through surface noise into real motives`,
    }, lang);

  // Gana + Element personal twist for Para 2
  const ganaTwist = gana === "deva"
    ? pick6({
      kn: `${nakshatraName} ನಕ್ಷತ್ರದ ದೇವ ಗಣ ಸ್ವಭಾವದಿಂದ ನೀವು ಹೃದಯದಿಂದ ಯೋಚಿಸುವವರು — ಕಪಟತನ ನಿಮ್ಮಿಂದ ಸಾಧ್ಯವೇ ಇಲ್ಲ; ಅದೇ ನಿಮಗೆ ಅನೇಕ ಬಾರಿ ನೋವು ತಂದರೂ, ಕೊನೆಗೆ ಅದು ನಿಮ್ಮ ದೊಡ್ಡ ರಕ್ಷಣೆಯಾಗುತ್ತದೆ`,
      mr: `${nakshatraName} नक्षत्राच्या देव गणामुळे आपण मनाने अतिशय शुद्ध व प्रामाणिक आहात — कधीकधी याच चांगुलपणाचा त्रास झाला असला तरी शेवटी हेच आपले सर्वात मोठे कवच ठरते`,
      hi: `${nakshatraName} नक्षत्र के देव गण ने आपको निष्कपट हृदय दिया है — भलाई के बदले कड़वाहट मिलने पर भी यही सच्चाई अंततः आपका सबसे बड़ा रक्षा कवच बनती है`,
      te: `${nakshatraName} నక్షత్ర దేవ గణ స్వభావం వల్ల మీరు కపటం ఎరుగని మనసు కలవారు — అదే మీకు కొన్నిసార్లు బాధ కలిగించినా, చివరికి అదే మిమ్మల్ని కాపాడుతుంది`,
      ta: `${nakshatraName} நட்சத்திர தேவ கண இயல்பால் கபடமற்ற மனம் கொண்டவர் — சில சமயம் அதனால் வருத்தம் வந்தாலும் அதுவே உங்கள் நிரந்தர கவசம்`,
      en: `Because your birth star ${nakshatraName} belongs to the empathetic Deva archetype, you lead with sincerity—and though takers tested your trust, that same integrity quietly attracts your breakthrough`,
    }, lang)
    : gana === "manushya"
      ? pick6({
        kn: `${nakshatraName} ನಕ್ಷತ್ರದ ಮನುಷ್ಯ ಗಣ ಬುದ್ಧಿಯಿಂದ ನೀವು ಭಾವನೆ ಮತ್ತು ವಾಸ್ತವ ಎರಡನ್ನೂ ಸಮತೋಲನಗೊಳಿಸುತ್ತೀರಿ — ಪ್ರತಿಯೊಂದು ಸವಾಲೂ ನಿಮ್ಮನ್ನು ಹಂತ ಹಂತವಾಗಿ ಮತ್ತಷ್ಟು ಪ್ರಬುದ್ಧರನ್ನಾಗಿಸಿದೆ`,
        mr: `${nakshatraName} नक्षत्राच्या मनुष्य गणामुळे आपण भावना व व्यवहार यांचा अचूक समतोल साधता — प्रत्येक अडचणीने तुम्हाला अधिक परिपक्व व खंबीर बनवले आहे`,
        hi: `${nakshatraName} नक्षत्र के मनुष्य गण के कारण आप भावना और व्यावहारिकता का अद्भुत संतुलन रखते हैं — हर संघर्ष ने आपको पहले से अधिक मजबूत बनाया है`,
        te: `${nakshatraName} నక్షత్ర మనుష్య గణం వల్ల భావోద్వేగాలను, వాస్తవాన్ని సమన్వయం చేసుకోగలరు — ప్రతి పరీక్ష మిమ్మల్ని మరింత దృఢంగా మార్చింది`,
        ta: `${nakshatraName} நட்சத்திர மனுஷ்ய கண இயல்பால் உணர்வையும் யதார்த்தத்தையும் சமமாகக் கையாள்பவர் — ஒவ்வொரு தடையும் உங்களை வலிமைப்படுத்தியுள்ளது`,
        en: `Born in the grounded Manushya archetype of ${nakshatraName}, you balance heart with realism—every delayed promise so far was quietly training you for bigger stewardship`,
      }, lang)
      : pick6({
        kn: `${nakshatraName} ನಕ್ಷತ್ರದ ರಾಕ್ಷಸ ಗಣದ ತೀಕ್ಷ್ಣ ದೃಷ್ಟಿಯಿಂದ ಸುಳ್ಳು ಮಾತುಗಳನ್ನು ನೀವು ಕ್ಷಣದಲ್ಲಿ ಕಂಡುಹಿಡಿಯುತ್ತೀರಿ — ಹಳೆಯ ಗಡಿಗಳನ್ನು ಮುರಿದು ಹೊಸ ಹಾದಿ ನಿರ್ಮಿಸುವುದೇ ನಿಮ್ಮ ನಿಜವಾದ ಶಕ್ತಿ`,
        mr: `${nakshatraName} नक्षत्राच्या राक्षस गणामुळे खोटेपणा आपल्या नजरेतून सुटत नाही — जुन्या मर्यादा मोडून नवी वाट तयार करणे हीच आपली खरी ताकद आहे`,
        hi: `${nakshatraName} नक्षत्र के प्रखर स्वभाव के कारण बनावटी बातें आपसे छिप नहीं सकतीं — पुरानी सीमाओं को तोड़कर नया मार्ग बनाना ही आपकी वास्तविक शक्ति है`,
        te: `${nakshatraName} నక్షత్ర రాక్షస గణ తీక్షణ దృష్టి వల్ల అబద్ధాలను వెంటనే పసిగట్టగలరు — పాత హద్దులను దాటి కొత్త దారి వేయడమే మీ అసలైన బలం`,
        ta: `${nakshatraName} நட்சத்திர இயல்பின் கூர்மையான பார்வையால் போலிகளை நொடியில் அடையாளம் காண்பவர் — பழைய எல்லைகளைத் தாண்டி புதிய பாதை அமைப்பதே உங்கள் பலம்`,
        en: `Guided by the bold, perceptive archetype of ${nakshatraName}, you spot hidden agendas almost instantly—your life opens fastest the day you stop shrinking to make hesitant people comfortable`,
      }, lang);

  const elemFlavor =
    primaryElem === "fire"
      ? pick6({ kn: "ಅಗ್ನಿ ಚೇತನ", mr: "अग्नी ऊर्जा", hi: "अग्नि ऊर्जा", te: "అగ్ని శక్తి", ta: "அக்னி ஆற்றல்", en: "Fire momentum" }, lang)
      : primaryElem === "earth"
        ? pick6({ kn: "ಪೃಥ್ವಿ ಸ್ಥಿರತೆ", mr: "पृथ्वी स्थैर्य", hi: "पृथ्वी स्थायित्व", te: "భూ తత్వ స్థిరత్వం", ta: "பூமி உறுதி", en: "Earth steadiness" }, lang)
        : primaryElem === "air"
          ? pick6({ kn: "ವಾಯು ಚುರುಕುತನ", mr: "वायू गती", hi: "वायु गतिशीलता", te: "వాయు వేగం", ta: "வாயு வேகம்", en: "Air agility" }, lang)
          : pick6({ kn: "ಜಲ ಅಂತಃಪ್ರಜ್ಞೆ", mr: "जल संवेदनशीलता", hi: "जल अंतर्ज्ञान", te: "జల అంతర్దృష్టి", ta: "நீர் உள்ளுணர்வு", en: "Water intuition" }, lang);

  const coverEdition = ((((ctx.narrativeVariant ?? 0) % 4) + 4) % 4) as 0 | 1 | 2 | 3;
  const { p1, p2 } = buildDynamicCoverEditionParas(
    sixCtx,
    cleanTithiWithPaksha,
    varaSpark,
    pakshaTone,
    ganaTwist,
    elemFlavor,
    coverEdition
  );

  const rawCover: BookletCoverContent = {
    brandBannerTitle: pick6({
      kn: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥",
      mr: "॥ बग्गोण पंचांग ॥",
      hi: "॥ बग्गोण पंचांग ॥",
      te: "॥ బగ్గోణ పంచాంగం ॥",
      ta: "✦ பக்கோண பஞ்சாங்கம் ✦",
      en: "BAGGONA PANCHANGA",
    }, lang),
    kshetraSubtitle: pick6({
      kn: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಾನ • ಶುದ್ಧ ಪರಾಶರ ಹಾಗೂ ಪಂಚಾಂಗ ಜೀವನ ಗ್ರಂಥ",
      mr: "श्री क्षेत्र गोकर्ण महाबळेश्वर सानिध्य • वैयक्तिक पंचांग जीवन ग्रंथ",
      hi: "श्री क्षेत्र गोकर्ण महाबलेश्वर सान्निध्य • व्यक्तिगत पंचांग जीवन ग्रंथ",
      te: "శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర సన్నిధానం • వ్యక్తిగత పంచాంగ జీవన గ్రంథం",
      ta: "ஸ்ரீ கோகர்ண மகாபலேஸ்வரர் சன்னதி • தனித்துவ பஞ்சாங்க வாழ்க்கை நூல்",
      en: "Sri Kshetra Gokarna Mahabaleshwara Sannidhana • Personal Panchanga Story Edition",
    }, lang),
    exclusiveForTag: pick6({
      kn: `${devoteeName} ರವರ ಸ್ವಂತ ಸಂಗ್ರಹಕ್ಕೆ`,
      mr: `${devoteeName} यांच्या वैयक्तिक संग्रहासाठी`,
      hi: `${devoteeName} के निजी संग्रह हेतु`,
      te: `${devoteeName} గారి వ్యక్తిగత సంచిక`,
      ta: `${devoteeName} அவர்களின் தனிப்பட்ட தொகுப்பு`,
      en: `Exclusive Private Edition for ${devoteeName}`,
    }, lang),
    bookletEditionLine: pick6({
      kn: `${weekdayName} • ${cleanTithiWithPaksha} • ${yogaName} ಯೋಗ • ${karanaName} ಕರಣ • ${janmaHora} ಹೋರೆ`,
      mr: `${weekdayName} • ${cleanTithiWithPaksha} • ${yogaName} योग • ${karanaName} करण • ${janmaHora} होरा`,
      hi: `${weekdayName} • ${cleanTithiWithPaksha} • ${yogaName} योग • ${karanaName} करण • ${janmaHora} होरा`,
      te: `${weekdayName} • ${cleanTithiWithPaksha} • ${yogaName} యోగం • ${karanaName} కరణం • ${janmaHora} హోర`,
      ta: `${weekdayName} • ${cleanTithiWithPaksha} • ${yogaName} யோகம் • ${karanaName} கரணம் • ${janmaHora} ஹோரை`,
      en: `${weekdayName} • ${cleanTithiWithPaksha} • ${yogaName} • ${karanaName} • ${janmaHora} Hora`,
    }, lang),
    personalAssurancePara1: cleanRegional(p1, lang),
    personalAssurancePara2: cleanRegional(p2, lang),
    sealHeading: pick6({
      kn: "ಆಶೀರ್ವಾದದ ಮುದ್ರೆ • ವೇದಮೂರ್ತಿ ಚೈತನ್ಯ ಪಂಡಿತ್ • ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ",
      mr: "आशीर्वाद मुद्रा • वेदमूर्ती चैतन्य पंडित • श्री क्षेत्र गोकर्ण",
      hi: "आशीर्वाद मुद्रा • वेदमूर्ति चैतन्य पंडित • श्री क्षेत्र गोकर्ण",
      te: "ఆశీర్వాద ముద్ర • వేదమూర్తి చైతన్య పండిత్ • శ్రీ క్షేత్ర గోకర్ణ",
      ta: "ஆசீர்வாத முத்திரை • வேதமூர்த்தி சைதன்ய பண்டிதர் • ஸ்ரீ கோகர்ண",
      en: "Blessed & Sealed • Veda Moorthy Chaitanya Pandit • Sri Kshetra Gokarna",
    }, lang),
    confidentialFooterNote: pick6({
      kn: "ನಿಮ್ಮ ಜನ್ಮ ಪಂಚಾಂಗ ಹಾಗೂ ಗ್ರಹ ಗಣಿತದಿಂದ ಕೇವಲ ನಿಮಗಾಗಿ ಹೆಣೆದ ವೈಯಕ್ತಿಕ ಕಥನ",
      mr: "केवळ आपल्या जन्म पंचांगावरून खास आपल्यासाठी घडवलेले जीवन कथन",
      hi: "आपके जन्म पंचांग से केवल आपके लिए रचित व्यक्तिगत जीवन-कथा",
      te: "మీ జన్మ పంచాంగం ఆధారంగా కేవలం మీ కోసం రాసిన వ్యక్తిగత కథనం",
      ta: "உங்கள் ஜென்ம பஞ்சாங்கத்தின்படி உங்களுக்காக மட்டுமே உருவாக்கப்பட்ட வாழ்க்கைக் கதை",
      en: "Crafted Dynamically From Your Exact Birth Panchanga • Strictly Personal Keeping",
    }, lang),
  };

  if (lang === "te") {
    rawCover.brandBannerTitle = "॥ బగ్గోణ పంచాంగం ॥";
  }
  return rawCover;
}

// ============================================================================
// CONSOLIDATED DOSHA AUDIT (WHAT IT DOES NOW + LIFE AREA + EXACT ACTION)
// ============================================================================

export function buildConsolidatedDoshaProfiles(ctx: StoryEngineInput): ActiveDoshaProfile[] {
  if (ctx.targetLang === "ml") {
    return buildMalayalamDoshaProfiles(ctx);
  }
  const lang: SixLang = ctx.targetLang;
  const { activeRawDoshas, maandiHouse, maandiRashiName, maandiDomainAffected, shaniHouseFromMoon, shaniTransitRashi, currentMahadasha, devoteeName, lagnaRashiName } = ctx;
  const n = (v: number | string) => digits(v, lang);
  const isMinor = ctx.ageYears < 18;
  const isGenZ = ctx.ageYears >= 18 && ctx.ageYears < 27;
  const isUnmarriedOrYoung = isMinor || ctx.maritalContext === "unmarried" || (isGenZ && ctx.maritalContext !== "married");
  const profiles: ActiveDoshaProfile[] = [];

  for (const d of activeRawDoshas.slice(0, 4)) {
    const rawTitle = lang === "mr" ? (d.name?.hi || d.name?.en) : (d.name?.[lang] || d.name?.en);
    const title = cleanRegional(rawTitle || "", lang);
    const sevMap: Record<string, Record<SixLang, string>> = {
      CRITICAL: { kn: "ತೀವ್ರ ಪ್ರಭಾವ", mr: "प्रमुख प्रभाव", hi: "प्रमुख प्रभाव", te: "ప్రధాన ప్రభావం", ta: "முக்கிய தாக்கம்", en: "High Priority" },
      HIGH: { kn: "ಸಕ್ರಿಯ ಪ್ರಭಾವ", mr: "सक्रिय प्रभाव", hi: "सक्रिय प्रभाव", te: "క్రియాశీల ప్రభావం", ta: "செயல்பாட்டில்", en: "Active" },
      MODERATE: { kn: "ಮಧ್ಯಮ ಪ್ರಭಾವ", mr: "मध्यम प्रभाव", hi: "मध्यम प्रभाव", te: "మధ్యస్థ ప్రభావం", ta: "மிதமான தாக்கம்", en: "Moderate" },
      MILD: { kn: "ಸೂಕ್ಷ್ಮ ಪ್ರಭಾವ", mr: "सौम्य प्रभाव", hi: "सौम्य प्रभाव", te: "స్వల్ప ప్రభావం", ta: "லேசான தாக்கம்", en: "Gentle" },
    };
    const severityLabel = sevMap[(d.severity || "MODERATE").toUpperCase()]?.[lang] || sevMap.MODERATE[lang];

    const idLow = `${d.id || ""} ${d.name?.en || ""}`.toLowerCase();
    let overriddenDoingNow = "";
    let overriddenAffectingArea = "";
    if (isMinor) {
      if (idLow.includes("kuja") || idLow.includes("mang")) {
        overriddenDoingNow = pick6({
          kn: "ಚುರುಕುತನ ಹಾಗೂ ವೇಗವಾದ ಪ್ರತಿಕ್ರಿಯೆಯಿಂದ ಸಣ್ಣ ಹಠ ಅಥವಾ ತಾಳ್ಮೆ ಕೊರತೆ ತೋರಬಹುದು — ಕ್ರೀಡೆ ಮತ್ತು ಶಿಸ್ತಿನಲ್ಲಿ ತೊಡಗಿಸಿದರೆ ದೊಡ್ಡ ಬಲವಾಗುತ್ತದೆ.",
          mr: "ऊर्जा व वेगवान स्वभावामुळे पटकन राग किंवा घाई जाणवू शकते — खेळ व योग्य मार्गदर्शनाने हीच मोठी ताकद ठरते.",
          hi: "तीव्र ऊर्जा के कारण कभी-कभी शीघ्र क्रोध या अधीरता आ सकती है — सही खेल, अनुशासन और धैर्य से यही बड़ी ताकत बनती है।",
          te: "చురుకుదనం వల్ల చిన్న సహనం తగ్గడం లేదా తొందరపాటు కనిపించవచ్చు — క్రీడలు మరియు ప్రశాంత దినచర్యతో ఇదే పెద్ద బలమవుతుంది.",
          ta: "அதிக ஆற்றலால் உடனடி கோபம் அல்லது அவசரம் வரலாம் — விளையாட்டு மற்றும் ஒழுங்கான பயிற்சியால் இதுவே பெரிய வலிமையாகும்.",
          en: "High physical drive and quick reactions can spark impatience during setbacks—channeled cleanly into sport and steady routines, this fuels resilience.",
        }, lang);
        overriddenAffectingArea = pick6({
          kn: "ಕ್ರೀಡಾ ಶಕ್ತಿ, ತಾಳ್ಮೆ & ಗೆಳೆಯರೊಂದಿಗಿನ ಮಾತುಕತೆ",
          mr: "क्रीडा ऊर्जा, संयम व मित्रसंवाद",
          hi: "खेल ऊर्जा, धैर्य एवं मित्र-संवाद",
          te: "క్రీడా ఉత్సాహం, సహనం మరియు స్నేహ బంధాలు",
          ta: "விளையாட்டு ஆற்றல், பொறுமை மற்றும் நண்பர் உரையாடல்",
          en: "Athletic focus, emotional patience, and peer teamwork",
        }, lang);
      } else if (idLow.includes("kemadruma") || idLow.includes("grahan") || idLow.includes("shrapit") || idLow.includes("narayana")) {
        overriddenDoingNow = pick6({
          kn: "ಒಮ್ಮೊಮ್ಮೆ ಏಕಾಗ್ರತೆ ಚದುರುವುದು ಅಥವಾ ಗುಂಪಿನ ನಡುವೆಯೂ ಮನಸ್ಸು ಮೌನವಾಗುವುದು ಸಹಜ; ಕುಟುಂಬದ ಪ್ರೋತ್ಸಾಹದಿಂದ ಆತ್ಮವಿಶ್ವಾಸ ಸ್ಥಿರವಾಗುತ್ತದೆ.",
          mr: "कधीकधी अभ्यासात लक्ष विचलित होणे किंवा एकाकी वाटणे शक्य आहे; घरच्यांच्या प्रेमळ संवादाने आत्मविश्वास झपाट्याने वाढतो.",
          hi: "कभी-कभी पढ़ाई में ध्यान भटकना या भीड़ में भी संकोच महसूस होना स्वाभाविक है; परिवार के स्नेहपूर्ण संवाद से आत्मबल तुरंत संभलता है।",
          te: "అప్పుడప్పుడు చదువులో ఏకాగ్రత తగ్గడం లేదా మనసు నిశ్శబ్దంగా ఉండటం సహజం; కుటుంబ ప్రోత్సాహంతో ఆత్మవిశ్వాసం పెరుగుతుంది.",
          ta: "சில நேரங்களில் கவனச் சிதறல் அல்லது தயக்கம் வரலாம்; குடும்பத்தின் அன்பான ஆதரவால் தன்னம்பிக்கை உறுதியாகும்.",
          en: "Moments of quiet self-doubt or scattered focus right before exams or events—easily grounded through steady sleep and warm family encouragement.",
        }, lang);
        overriddenAffectingArea = pick6({
          kn: "ಅಧ್ಯಯನ ಏಕಾಗ್ರತೆ, ನಿದ್ರೆ & ಮನಸ್ಸಿನ ಪ್ರಶಾಂತತೆ",
          mr: "अभ्यासाची एकाग्रता, झोप व मनःशांती",
          hi: "अध्ययन एकाग्रता, विश्राम एवं आत्मविश्वास",
          te: "చదువులో ఏకాగ్రత, నిద్ర మరియు మనశ్శాంతి",
          ta: "கல்வி கவனம், தூக்கம் மற்றும் மன அமைதி",
          en: "Study concentration, calm sleep, and inner confidence",
        }, lang);
      }
    } else if (isUnmarriedOrYoung && (idLow.includes("kuja") || idLow.includes("mang"))) {
      overriddenDoingNow = pick6({
        kn: "ತುರ್ತು ತೀರ್ಮಾನ, ನೇರ ಮಾತು ಅಥವಾ ಸಣ್ಣ ವಿಳಂಬಕ್ಕೆ ಅಸಹನೆ ಮೂಡಬಹುದು; ಉತ್ತರಿಸುವ ಮೊದಲು ಒಂದು ಕ್ಷಣ ಉಸಿರೆಳೆದುಕೊಳ್ಳುವುದು ಶ್ರೇಷ್ಠ.",
        mr: "लगेच प्रतिक्रिया देणे, स्पष्ट बोलण्यात तिखटपणा येणे किंवा विलंबाबद्दल अस्वस्थता जाणवणे — काही सेकंदांच्या शांततेने सर्व सुसह्य होते.",
        hi: "तीव्र महत्वाकांक्षा के साथ कभी-कभी शीघ्र प्रतिक्रिया या वाणी की तीक्ष्णता तनाव दे सकती है; बड़े संदेश या निर्णय से पहले थोड़ा ठहरना लाभकारी है।",
        te: "వేగమైన ఆలోచనల వల్ల చిన్న ఆలస్యానికే అసహనం లేదా కఠినమైన మాటలు రావచ్చు; స్పందించే ముందు ఒక్క క్షణం ఆగితే బంధాలు మరింత బలపడతాయి.",
        ta: "வேகமான இயல்பால் சிறிய தாமதத்திற்கே பொறுமையின்மை அல்லது கடுமையான சொற்கள் வரலாம்; பேசும் முன் ஒரு நொடி நிதானிப்பது பெரிய நன்மை தரும்.",
        en: "Restless drive can trigger blunt replies or impatience with slow timelines—pausing before firing off high-stakes messages protects key bonds and teamwork.",
      }, lang);
      overriddenAffectingArea = pick6({
        kn: "ಸಂವಹನ ಶೈಲಿ, ಆತ್ಮೀಯ ಬಾಂಧವ್ಯ & ತಾಳ್ಮೆ",
        mr: "संवाद शैली, जिव्हाळ्याचे संबंध व संयम",
        hi: "संवाद शैली, घनिष्ठ मित्रता एवं निर्णय-धैर्य",
        te: "మాట తీరు, ఆప్త బంధాలు మరియు సహనం",
        ta: "பேச்சு முறை, நெருக்கமான உறவுகள் மற்றும் பொறுமை",
        en: "Communication tone, close friendships, and personal boundaries",
      }, lang);
    } else if (lang === "en" && !isMinor) {
      if (idLow.includes("shrapit")) {
        overriddenDoingNow = "Unexpected scheduling hurdles, friction before big launches, or feeling stalled by hidden bottlenecks—resolved smoothly with written verification and patience.";
      } else if (idLow.includes("rahu_brihaspati") || idLow.includes("rahu-brihaspati") || idLow.includes("chandala")) {
        overriddenDoingNow = "Questioning traditional paths while juggling shifting priorities or advice fatigue—grounded quickly by verifying mentors and sticking to clear fundamentals.";
      } else if (idLow.includes("kemadruma")) {
        overriddenDoingNow = "Fluctuating cash flow or feeling emotionally solo even in busy rooms—balanced smoothly by automating savings early and checking in with trusted friends.";
      }
    }

    const rawDoing = overriddenDoingNow || (lang === "mr" ? (d.currentLifeProblems?.hi || d.lifeImpact?.hi || d.currentLifeProblems?.en) : (d.currentLifeProblems?.[lang] || d.lifeImpact?.[lang] || d.currentLifeProblems?.en));
    const rawAffecting = overriddenAffectingArea || (lang === "mr" ? (d.agePriorityReason?.hi || d.dashaResonance?.hi || d.agePriorityReason?.en) : (d.agePriorityReason?.[lang] || d.dashaResonance?.[lang] || d.agePriorityReason?.en));
    const rawPooja = lang === "mr" ? (d.recommendedPooja?.hi || d.recommendedPooja?.en) : (d.recommendedPooja?.[lang] || d.recommendedPooja?.en);
    const rawRemList = lang === "mr" ? (d.remedies?.hi || d.remedies?.en || []) : (d.remedies?.[lang] || d.remedies?.en || []);
    const remLine = [rawPooja, rawRemList[0]].filter(Boolean).join(" • ");

    profiles.push({
      id: d.id,
      title,
      severityLabel,
      doingNow: cleanRegional(rawDoing || "", lang),
      affectingArea: cleanRegional(
        rawAffecting ||
        pick6({
          kn: `ಪ್ರಸ್ತುತ ದಶಾ ಅವಧಿ ಹಾಗೂ ${maandiDomainAffected} ಕ್ಷೇತ್ರದ ಮೇಲೆ ನೇರ ಪ್ರಭಾವ`,
          mr: `सध्याचा दशा काळ व ${maandiDomainAffected} क्षेत्रावर थेट परिणाम`,
          hi: `वर्तमान दशा चक्र तथा ${maandiDomainAffected} क्षेत्र पर प्रत्यक्ष प्रभाव`,
          te: `ప్రస్తుత దశ మరియు ${maandiDomainAffected} విభాగంపై ప్రభావం`,
          ta: `நடப்பு தசா காலம் மற்றும் ${maandiDomainAffected} பகுதியில் தாக்கம்`,
          en: `Directly influencing your active life chapter and ${maandiDomainAffected}`,
        }, lang),
        lang
      ),
      exactAction: cleanRegional(
        remLine ||
        pick6({
          kn: "ಶ್ರೀ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಾನದಲ್ಲಿ ಸಂಕಲ್ಪ ಪೂಜೆ ಹಾಗೂ ನಿಯಮಿತ ದಾನ-ಸೇವೆ",
          mr: "श्री गोकर्ण महाबळेश्वर येथे संकल्प पूजा व गरजूंना दान",
          hi: "श्री गोकर्ण महाबलेश्वर में संकल्प पूजा एवं नियमित सेवा-दान",
          te: "గోకర్ణ మహాబలేశ్వర ఆలయంలో సంకల్ప పూజ & అన్నదానం",
          ta: "கோகர்ண மகாபலேஸ்வரர் சன்னதியில் சங்கல்ப வழிபாடு மற்றும் அன்னதானம்",
          en: "Perform targeted sankalpa puja at Sri Kshetra Gokarna paired with disciplined service",
        }, lang),
        lang
      ),
    });
  }

  // Always include Maandi / Gulika Knot profile so every user sees what subtle Maandi is doing & how to unlock it cleanly
  profiles.push({
    id: "maandi_knot",
    title: pick6({
      kn: `ಮಾಂದಿ (ಗುಳಿಕ) ${n(maandiHouse)}ನೇ ಭಾವ ಗಂಟು (${maandiRashiName})`,
      mr: `मांदी (गुलिक) ${n(maandiHouse)}वे स्थान गाठ (${maandiRashiName})`,
      hi: `मांदी (गुलिक) ${n(maandiHouse)}वां भाव अवरोध (${maandiRashiName})`,
      te: `మాంది (గుళిక) ${n(maandiHouse)}వ స్థాన గ్రంథి (${maandiRashiName})`,
      ta: `மாந்தி (குளிகை) ${n(maandiHouse)}-ம் இடம் (${maandiRashiName})`,
      en: `Maandi (Gulika) Knot — House ${maandiHouse} (${maandiRashiName})`,
    }, lang),
    severityLabel: pick6({ kn: "ನಿಯಂತ್ರಣೀಯ ಗಂಟು", mr: "नियंत्रणीय गाठ", hi: "सुधार योग्य", te: "నియంత్రణలో", ta: "சரிசெய்யக் கூடியது", en: "Key Unlock" }, lang),
    doingNow: cleanRegional(pick6({
      kn: `ಕೈಗೆ ಬಂದ ಅವಕಾಶಗಳು ಕೊನೆಯ ಕ್ಷಣದಲ್ಲಿ ಸಣ್ಣ ಕಾರಣಕ್ಕೆ ತಡೆಹಿಡಿಯಲ್ಪಡುವ ಅನುಭವ (${maandiDomainAffected}).`,
      mr: `हातातोंडाशी आलेले यश शेवटच्या क्षणी थोडक्यात अडकण्याचा अनुभव (${maandiDomainAffected}).`,
      hi: `अंतिम चरण में पहुंचकर किसी कार्य में अनावश्यक विलंब या भटकाव का अनुभव (${maandiDomainAffected})।`,
      te: `పూర్తయ్యే చివరి క్షణంలో పనులు ఆగిపోతున్న భావన (${maandiDomainAffected}).`,
      ta: `கைக்கு எட்டிய வாய்ப்பு கடைசி நிமிடத்தில் தாமதமாகும் அனுபவம் (${maandiDomainAffected}).`,
      en: `Creates subtle last-minute friction right before completion inside ${maandiDomainAffected}.`,
    }, lang), lang),
    affectingArea: cleanRegional(pick6({
      kn: `${maandiDomainAffected} • ${devoteeName} ರವರ ಪ್ರಸ್ತುತ ಮಹಾದಶಾ (${currentMahadasha}) ವೇಗ`,
      mr: `${maandiDomainAffected} • चालू दशा (${currentMahadasha}) व निर्णय वेग`,
      hi: `${maandiDomainAffected} • वर्तमान दशा (${currentMahadasha}) में कार्य की गति`,
      te: `${maandiDomainAffected} • ప్రస్తుత ${currentMahadasha} దశలో ఫలితాల వేగం`,
      ta: `${maandiDomainAffected} • நடப்பு ${currentMahadasha} தசா கால வேகம்`,
      en: `${maandiDomainAffected} • Pacing within your active ${currentMahadasha} phase for ${lagnaRashiName} ascendant`,
    }, lang), lang),
    exactAction: cleanRegional(pick6({
      kn: "ಶನಿವಾರ ಎಳ್ಳೆಣ್ಣೆ ದೀಪ ಹಚ್ಚಿ ಬಡವರಿಗೆ ಅಥವಾ ಮೂಕ ಪ್ರಾಣಿಗಳಿಗೆ ಆಹಾರ ನೀಡಿ; ಅಗತ್ಯವಿದ್ದರೆ ಗೋಕರ್ಣದಲ್ಲಿ ತಿಲ ಹೋಮ / ಶನಿ-ಮಾಂದಿ ಶಾಂತಿ ಮಾಡಿಸಿ.",
      mr: "शनिवारी तीळतेलाचा दिवा लावून गरजूंना अन्न द्या; गोकर्णात शनी-मांदी शांती किंवा तिल होमाचा संकल्प करा.",
      hi: "शनिवार को तिल के तेल का दीपक जलाकर असहाय जनों को भोजन कराएं; गोकर्ण में तिल होम या शनि-मांदी शांति कराएं।",
      te: "శనివారం నువ్వుల నూనె దీపం వెలిగించి అన్నదానం చేయండి; అవసరమైతే గోకర్ణంలో తిల హోమం జరిపించండి.",
      ta: "சனிக்கிழமை நல்லெண்ணெய் தீபம் ஏற்றி ஏழைகளுக்கு உணவளிக்கவும்; கோகர்ணத்தில் தில ஹோமம் செய்வது நன்று.",
      en: "Offer sesame oil lamp lighting and feed the needy on Saturdays; for persistent blocks, perform Tila Homa / Shani-Maandi Shanti at Gokarna.",
    }, lang), lang),
  });

  // Add active Saturn transit check if in Sade Sati / Ashtama / Kantaka
  if ([12, 1, 2, 8, 4, 7].includes(shaniHouseFromMoon) && profiles.length < 4) {
    profiles.push({
      id: "shani_transit_cycle",
      title: pick6({
        kn: shaniHouseFromMoon === 8 ? "ಅಷ್ಟಮ ಶನಿ ಸಂಚಾರ ಪರೀಕ್ಷೆ" : [12, 1, 2].includes(shaniHouseFromMoon) ? "ಸಾಡೇಸಾತಿ ಶನಿ ಸಂಚಾರ ಹಂತ" : "ಕಂಟಕ / ಅರ್ಧಾಷ್ಟಮ ಶನಿ ಹಂತ",
        mr: shaniHouseFromMoon === 8 ? "अष्टम शनी परीक्षा काळ" : [12, 1, 2].includes(shaniHouseFromMoon) ? "साडेसाती शनी टप्पा" : "अर्धाष्टम / कंटक शनी",
        hi: shaniHouseFromMoon === 8 ? "अष्टम शनि गोचर चरण" : [12, 1, 2].includes(shaniHouseFromMoon) ? "साढ़ेसाती शनि चरण" : "ढैया / कंटक शनि चरण",
        te: shaniHouseFromMoon === 8 ? "అష్టమ శని సంచార దశ" : [12, 1, 2].includes(shaniHouseFromMoon) ? "ఏల్నాటి శని దశ" : "కంటక శని దశ",
        ta: shaniHouseFromMoon === 8 ? "அஷ்டம சனி காலம்" : [12, 1, 2].includes(shaniHouseFromMoon) ? "ஏழரை சனி காலம்" : "கண்டக சனி காலம்",
        en: shaniHouseFromMoon === 8 ? "Ashtama Saturn Cycle" : [12, 1, 2].includes(shaniHouseFromMoon) ? "Sade Sati Saturn Cycle" : "Kantaka Saturn Cycle",
      }, lang),
      severityLabel: pick6({ kn: "ಕಾಲಚಕ್ರ ಪಾಠ", mr: "कालचक्र परीक्षा", hi: "गोचर प्रभाव", te: "గోచార దశ", ta: "கோசார நிலை", en: "Transit Phase" }, lang),
      doingNow: cleanRegional(pick6({
        kn: `ನಂಬಿದವರಿಂದ ಅಂತರ ಮತ್ತು ಜವಾಬ್ದಾರಿಗಳ ಹೊರೆ ಹೆಚ್ಚಾಗಿ ಮನಸ್ಸಿಗೆ ಭಾರ ಅನಿಸುವಂತೆ ಮಾಡುತ್ತಿದೆ (${shaniTransitRashi}).`,
        mr: `जवळच्या लोकांपासून दुरावा आणि जबाबदाऱ्यांचे ओझे वाढल्याची जाणीव होत आहे (${shaniTransitRashi}).`,
        hi: `अपेक्षित सहयोग में देरी तथा पारिवारिक-आजीविका दायित्वों का भार बढ़ा हुआ प्रतीत होता है (${shaniTransitRashi})।`,
        te: `బాధ్యతల భారం పెరిగి, ఆశించిన సహకారం ఆలస్యమవుతున్న అనుభూతి (${shaniTransitRashi}).`,
        ta: `பொறுப்புகளின் சுமை கூடி, நெருங்கியவர்களின் ஆதரவு தாமதமாகும் நிலை (${shaniTransitRashi}).`,
        en: `Tightens patience by removing easy shortcuts and increasing real responsibility while transiting ${shaniTransitRashi}.`,
      }, lang), lang),
      affectingArea: cleanRegional(pick6({
        kn: `ಚಂದ್ರನಿಂದ ${n(shaniHouseFromMoon)}ನೇ ಸ್ಥಾನ — ಮನಸ್ಸಿನ ಶಾಂತಿ, ನಿದ್ರೆ ಮತ್ತು ತಾಳ್ಮೆಯ ಕ್ಷೇತ್ರ`,
        mr: `चंद्रापासून ${n(shaniHouseFromMoon)}वे स्थान — मानसिक शांतता व संयम क्षेत्र`,
        hi: `चंद्र से ${n(shaniHouseFromMoon)}वां स्थान — मानसिक शांति, धैर्य और कार्यक्षेत्र`,
        te: `చంద్రుని నుండి ${n(shaniHouseFromMoon)}వ స్థానం — మనశ్శాంతి మరియు వృత్తి`,
        ta: `சந்திரனிலிருந்து ${n(shaniHouseFromMoon)}-ம் இடம் — மன அமைதி மற்றும் நிதானம்`,
        en: `House ${shaniHouseFromMoon} from natal Moon — patience, rest cycles, and steady accountability`,
      }, lang), lang),
      exactAction: cleanRegional(pick6({
        kn: "ಪ್ರತಿ ಶನಿವಾರ ಹನುಮಾನ್ ಚಾಲೀಸಾ ಪಠಿಸಿ ಹಾಗೂ ಶ್ರಮಜೀವಿಗಳಿಗೆ ಗೌರವ-ಸಹಾಯ ನೀಡಿ; ಗೋಕರ್ಣದಲ್ಲಿ ಮೃತ್ಯುಂಜಯ ಅಥವಾ ರುದ್ರಾಭಿಷೇಕ ಅತ್ಯುತ್ತಮ ರಕ್ಷೆ.",
        mr: "दर शनिवारी मारुती स्तोत्र म्हणा व कष्टकरी व्यक्तींना मदत करा; गोकर्णात रुद्राभिषेक करणे उत्तम.",
        hi: "प्रत्येक शनिवार को हनुमान चालीसा पाठ कर श्रमजीवियों की सहायता करें; गोकर्ण में रुद्राभिषेक रक्षा देगा।",
        te: "ప్రతి శనివారం హనుమాన్ చాలీసా చదివి శ్రామికులకు సహాయం చేయండి; గోకర్ణంలో రుద్రాభిషేకం శుభం.",
        ta: "ஒவ்வொரு சனிக்கிழமையும் அனுமன் சாலிசா பாராயணம் செய்து உழைப்பாளிகளுக்கு உதவுங்கள்.",
        en: "Recite Hanuman Chalisa on Saturdays, support hardworking elders/laborers, and keep promises strictly on time.",
      }, lang), lang),
    });
  }

  return profiles;
}

// ============================================================================
// CHART VISUAL METRICS BUILDER (DRIVES CHAPTER SVG INFOGRAPHICS)
// ============================================================================

export function computeChartVisualMetrics(ctx: StoryEngineInput): ChartVisualMetrics {
  const totalW = Math.max(1, ctx.elemWeights.fire + ctx.elemWeights.earth + ctx.elemWeights.air + ctx.elemWeights.water);
  const f = Math.round((ctx.elemWeights.fire / totalW) * 100);
  const e = Math.round((ctx.elemWeights.earth / totalW) * 100);
  const a = Math.round((ctx.elemWeights.air / totalW) * 100);
  const w = Math.max(5, 100 - (f + e + a));

  const savByHouse: number[] = [];
  for (let h = 1; h <= 12; h++) {
    const rIdx = (ctx.lagnaRashiIdx + h - 1) % 12;
    savByHouse.push(ctx.savTable[rIdx] ?? 28);
  }

  const baseScore = ctx.extendedPrecision.liveTarabala.score || 68;
  const guruBoost = [2, 5, 7, 9, 11].includes(ctx.guruHouseFromMoon) ? 14 : 4;
  const shaniDrag = [8, 12, 1, 2].includes(ctx.shaniHouseFromMoon) ? -8 : 8;
  const peakSav = Math.round(((savByHouse[9] + savByHouse[10]) / 2) * 1.1);
  const clamp = (v: number) => Math.max(38, Math.min(96, Math.round(v)));

  const fiveYearScores = [
    { year: ctx.nowYear, score: clamp(58 + shaniDrag + (baseScore > 65 ? 8 : 0)) },
    { year: ctx.nowYear + 1, score: clamp(66 + guruBoost * 0.7 + (ctx.isDashaSandhi ? 4 : 9)) },
    { year: ctx.nowYear + 2, score: clamp(72 + (peakSav - 25)) },
    { year: ctx.nowYear + 3, score: clamp(78 + guruBoost * 0.6) },
    { year: ctx.nowYear + 4, score: clamp(82 + Math.min(12, Math.max(0, peakSav - 24))) },
  ];

  return {
    elemPercentages: { fire: f, earth: e, air: a, water: w },
    savByHouse,
    mandalaPlacements: {
      lagnaRashiIdx: ctx.lagnaRashiIdx,
      moonRashiIdx: ctx.moonRashiIdx,
      sunRashiIdx: ctx.sunRashiIdx,
      yogiRashiIdx: ctx.yogiRashiIdx,
      maandiRashiIdx: ctx.maandiRashiIdx,
      saturnRashiIdx: ctx.saturnRashiIdx,
      jupiterRashiIdx: ctx.jupiterRashiIdx,
    },
    tarabalaScore: ctx.extendedPrecision.liveTarabala.score,
    isChandrashtama: ctx.extendedPrecision.liveTarabala.isChandrashtama,
    shaniHouseFromMoon: ctx.shaniHouseFromMoon,
    guruHouseFromMoon: ctx.guruHouseFromMoon,
    shaniTransitSav: ctx.shaniTransitSav,
    guruTransitSav: ctx.guruTransitSav,
    fiveYearScores,
    yogiPlanetName: ctx.yogiPlanetName,
    yogiColor: ctx.localizedYogiColor,
    yogiDirection: ctx.localizedYogiDirection,
    yogiDirectionDeg: getYogiCompassDeg(ctx.rawYogi),
    yogiDay: ctx.localizedYogiDay,
    maandiHouse: ctx.maandiHouse,
    bhriguRashiName: ctx.bhriguBinduRashiName,
    nowYear: ctx.nowYear,
    dominantElementKey: ctx.primaryElem,
  };
}

// ============================================================================
// 5-THEME SHUFFLE ENGINE, VIVID HOOK EXAMPLES & NEAR-VS-FAR VISUAL SUMMARIES
// ============================================================================

const ALL_NARRATIVE_THEMES: NarrativeThemeKey[] = [
  "cinema",
  "nakshatra",
  "yoga_karana",
  "near_far",
  "parable",
];

function buildShuffledChapterThemes(ctx: StoryEngineInput): Record<number, NarrativeThemeKey> {
  const dobSum = (ctx.birthDate || "")
    .split("")
    .reduce((acc, ch) => acc + (ch.charCodeAt(0) || 0), 0);
  const nameSum = (ctx.devoteeName || "")
    .split("")
    .reduce((acc, ch) => acc + (ch.charCodeAt(0) || 0), 0);
  const editionSalt = ((((ctx.narrativeVariant ?? 0) % 4) + 4) % 4) * 131;
  const seedBase =
    dobSum * 31 +
    nameSum * 23 +
    editionSalt +
    ctx.nakshatraIdx * 17 +
    ctx.lagnaRashiIdx * 13 +
    ctx.moonRashiIdx * 11 +
    ctx.weekdayIdx * 7 +
    (ctx.isShuklaPaksha ? 5 : 19);

  const assignment: Record<number, NarrativeThemeKey> = {};
  let prevBlockLast: NarrativeThemeKey | null = null;

  for (let block = 0; block < 5; block++) {
    const pool: NarrativeThemeKey[] = [...ALL_NARRATIVE_THEMES];
    for (let i = pool.length - 1; i > 0; i--) {
      const h = Math.abs((seedBase + block * 97 + i * 53) * 2654435761) >>> 0;
      const j = h % (i + 1);
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    if (prevBlockLast && pool[0] === prevBlockLast) {
      const swap = pool[0];
      pool[0] = pool[2];
      pool[2] = swap;
    }
    for (let k = 0; k < 5; k++) {
      const chNum = block * 5 + k + 1;
      assignment[chNum] = pool[k];
    }
    prevBlockLast = pool[4];
  }
  return assignment;
}

type ChapterBucket = "mirror" | "pivot" | "transit" | "pillar" | "horizon" | "finale";

function getChapterBucket(chNum: number): ChapterBucket {
  if (chNum <= 2 || chNum === 5) return "mirror";
  if (chNum === 3 || chNum === 4 || chNum === 6 || chNum === 18) return "pivot";
  if (chNum >= 7 && chNum <= 11) return "transit";
  if (chNum >= 12 && chNum <= 16) return "pillar";
  if (chNum >= 17 && chNum <= 22) return "horizon";
  return "finale";
}

function buildChapterThemeAndNarrativeLayer(args: {
  chNum: number;
  themeKey: NarrativeThemeKey;
  ctx: Omit<StoryEngineInput, "targetLang"> & { targetLang: SixLang };
  savByHouse: number[];
  peakHouseNum: number;
  doshaProfiles: ActiveDoshaProfile[];
  isChildOrInfant: boolean;
  taraScore: number;
  taraWord: string;
  taraDayPhrase: string;
  chapterBadge?: string;
}): {
  storyHook: string;
  extP1: string;
  extP2: string;
  extP3: string;
  visualSummary: ChapterVisualSummary;
} {
  const {
    chNum,
    themeKey,
    ctx,
    savByHouse,
    peakHouseNum,
    doshaProfiles,
    isChildOrInfant,
    taraScore,
    taraWord,
    taraDayPhrase,
    chapterBadge,
  } = args;

  const {
    targetLang: lang,
    devoteeName,
    nakshatraName,
    yogaName,
    karanaName,
    weekdayName,
    lagnaRashiName,
    moonRashiName,
    yogiPlanetName,
    avayogiPlanetName,
    localizedYogiDay,
    localizedYogiDirection,
    bhriguBinduRashiName,
    maandiHouse,
    shaniTransitRashi,
    guruTransitRashi,
    currentMahadasha,
    currentBhuktiLord,
    bhuktiEndDate,
    dominantElement,
    detectedYogasSummary,
    house2Info,
    house5Info,
    house6Info,
    house7Info,
    house10Info,
    house11Info,
    heroPlanetName,
    heroPlanetHouse,
    heroPlanetRashi,
    nearestColleagueName,
    nearestColleagueHouse,
    nearestColleagueRashi,
    lagnaLordName,
    nowYear,
  } = ctx;

  const n = (v: number | string) => digits(v, lang);
  const bucket = getChapterBucket(chNum);

  const themeAnchorShort =
    themeKey === "cinema"
      ? heroPlanetName
      : themeKey === "nakshatra"
        ? nakshatraName
        : themeKey === "yoga_karana"
          ? yogaName
          : themeKey === "near_far"
            ? lagnaRashiName
            : yogiPlanetName;
  const themeEmoji =
    themeKey === "cinema"
      ? "👑"
      : themeKey === "nakshatra"
        ? "⭐"
        : themeKey === "yoga_karana"
          ? "⚡"
          : themeKey === "near_far"
            ? "🧭"
            : "⛵";
  const themeBadge = chapterBadge
    ? `${themeEmoji} ${chapterBadge} • ${themeAnchorShort}`
    : `${themeEmoji} ${themeAnchorShort}`;

  // Chapter-unique opening hook map (ZERO shared phrases across Chapters 1–25!)
  const rawHook = (): string => {
    if (isChildOrInfant) {
      if (chNum === 12) {
        return pick6({
          kn: `ಈ ಕಂದಮ್ಮನ ಜನ್ಮ ಕುಂಡಲಿಯ '${heroPlanetName}' (${n(heroPlanetHouse)}ನೇ ಮನೆ) ಹಾಗೂ '${yogaName}' ಯೋಗದ ಬೆಳಕು ಇಂದೇ ಸುಂದರ ಕಲಿಕೆಯ ಕಿಡಿ ಹೊತ್ತಿಸುತ್ತಿದೆ.`,
          mr: `या बाळाच्या कुंडलीतील '${heroPlanetName}' (स्थान ${n(heroPlanetHouse)}) आणि '${yogaName}' योगाचा प्रकाश आजपासूनच सुंदर कुतूहल जागवत आहे.`,
          hi: `इस बालक की पत्रिका के '${heroPlanetName}' (भाव ${n(heroPlanetHouse)}) एवं '${yogaName}' योग का उजाला बचपन से ही सीखने की प्यारी चमक बिखेर रहा है।`,
          te: `ఈ చిన్నారి జాతకంలోని '${heroPlanetName}' (${n(heroPlanetHouse)}వ స్థానం) మరియు '${yogaName}' యోగ కాంతి ఇప్పుడే చురుకైన జిజ్ఞాసను వెలిగిస్తోంది.`,
          ta: `இந்தக் குழந்தையின் ஜாதகத்தில் '${heroPlanetName}' (${n(heroPlanetHouse)}-ம் வீடு) மற்றும் '${yogaName}' யோக ஒளி இயல்பான அறிவுத் தீப்பொறியை ஏற்றுகிறது.`,
          en: `Seated in House ${heroPlanetHouse}, ${heroPlanetName} blends with ${yogaName} Yoga to light an unmistakable spark of early curiosity around this child.`,
        }, lang);
      }
      if (chNum === 13) {
        return pick6({
          kn: `ಮನೆಯ ಹೊಸ ಹೂದೋಟದಲ್ಲಿ ಬೀಜ ಬಿತ್ತಿದಂತೆ, '${lagnaRashiName}' ಲಗ್ನದ ಈ ಮಗುವಿನ ಹೆಸರಿನಲ್ಲಿ ಶಾಂತ ಐಶ್ವರ್ಯದ ಬೇರು ಆಳವಾಗಿ ಇಳಿಯುತ್ತಿದೆ.`,
          mr: `घराच्या अंगणात लावलेल्या सुदृढ रोपट्याप्रमाणे, '${lagnaRashiName}' लग्नाच्या या चिमुकल्याच्या नावाने शांत समृद्धीची मुळे घट्ट होत आहेत.`,
          hi: `घर के आंगन में रोपे गए मजबूत पौधे की तरह, '${lagnaRashiName}' लग्न के इस बालक के नाम पर शांत पारिवारिक समृद्धि की जड़ें गहरी हो रही हैं।`,
          te: `ఇంటి పెరట్లో నాటిన బలమైన మొక్కలా, '${lagnaRashiName}' లగ్నంలోని ఈ చిన్నారి పేరుతో కుటుంబ శ్రేయస్సు వేర్లు బలపడుతున్నాయి.`,
          ta: `வீட்டு முற்றத்தில் நட்ட ஆரோக்கியமான செடி போல, '${lagnaRashiName}' லக்ன இந்தக் குழந்தையின் பெயரால் குடும்ப வளமை வேரூன்றுகிறது.`,
          en: `Like a quiet sapling planted beside a warm courtyard, lasting household stability takes root gently under this ${lagnaRashiName} birth star.`,
        }, lang);
      }
      if (chNum === 14) {
        return pick6({
          kn: `ಮನೆಯ ಹಿರಿಯರ ನಗು ಹಾಗೂ '${moonRashiName}' ಚಂದ್ರನ ಮೃದು ಭಾವನೆಗಳು ಒಟ್ಟಾಗಿ ಈ ಕಂದನ ಹೃದಯದಲ್ಲಿ ಅಜೇಯ ಭದ್ರತೆಯನ್ನು ಕಟ್ಟುತ್ತಿವೆ.`,
          mr: `घरातील प्रेमळ हास्य आणि '${moonRashiName}' चंद्राची संवेदनशील ऊब एकत्र येऊन या बाळाच्या मनाला अतुट सुरक्षा देत आहेत.`,
          hi: `घर की स्नेहभरी हंसी और '${moonRashiName}' चंद्र की कोमल संवेदना मिलकर इस बच्चे के मन में अटूट सुरक्षा गढ़ रही हैं।`,
          te: `ఇంట్లోని ఆప్యాయత మరియు '${moonRashiName}' చంద్రుని మృదుత్వం కలిసి ఈ చిన్నారి హృదయంలో అచంచలమైన భరోసాను నింపుతున్నాయి.`,
          ta: `வீட்டின் அன்பான சிரிப்பும் '${moonRashiName}' சந்திரனின் மென்மையும் இணைந்து இக்குழந்தையின் உள்ளத்தில் நீங்காத பாதுகாப்பைக் கட்டுகின்றன.`,
          en: `Warm voices echoing across the family room wrap this sensitive ${moonRashiName} Moon child in lifelong emotional safety.`,
        }, lang);
      }
    }

    const hookMap: Record<number, Record<SixLang, string>> = {
      1: {
        kn: `ನಮಸ್ಕಾರ ${devoteeName} — ನಿಮ್ಮ ಕುಂಡಲಿಯ ${n(heroPlanetHouse)}ನೇ ಮನೆಯ (${heroPlanetRashi}) ಪ್ರಬಲ ನಾಯಕ '${heroPlanetName}' ಹಾಗೂ ಪಕ್ಕದಲ್ಲೇ ನಿಂತಿರುವ '${nearestColleagueName}' ಈ ಅಧ್ಯಾಯದ ಪರದೆಯನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇವೆ.`,
        mr: `नमस्कार ${devoteeName} — तुमच्या पत्रिकेतील ${n(heroPlanetHouse)}व्या भावाचा (${heroPlanetRashi}) मुख्य नायक '${heroPlanetName}' आणि शेजारी उभा '${nearestColleagueName}' आज या पहिल्या अंकाचा पडदा उघडत आहोत.`,
        hi: `नमस्ते ${devoteeName} — आपकी कुंडली के ${n(heroPlanetHouse)}वें भाव (${heroPlanetRashi}) का प्रमुख नायक '${heroPlanetName}' और साथ खड़ा '${nearestColleagueName}' मिलकर आज इस जीवन-पुस्तिका का पहला परदा उठाते हैं।`,
        te: `నమస్కారం ${devoteeName} — మీ కుండలిలోని ${n(heroPlanetHouse)}వ స్థాన (${heroPlanetRashi}) ప్రధాన నాయకుడు '${heroPlanetName}' మరియు పక్కనున్న '${nearestColleagueName}' ఈ తొలి పుటను ప్రారంభిస్తున్నాము.`,
        ta: `வணக்கம் ${devoteeName} — உங்கள் ஜாதகத்தின் ${n(heroPlanetHouse)}-ம் இட (${heroPlanetRashi}) வலிமையான நாயகன் '${heroPlanetName}' மற்றும் அருகிலுள்ள '${nearestColleagueName}' இணைந்து இந்த முதல் அத்தியாயத்தைத் திறக்கிறோம்.`,
        en: `Welcome inside, ${devoteeName}: speaking straight from House ${heroPlanetHouse} (${heroPlanetRashi}), I am ${heroPlanetName}, standing beside ${nearestColleagueName} in House ${nearestColleagueHouse} as we pull back the opening curtain on this exact hour.`,
      },
      2: {
        kn: `ಬಾಹ್ಯ ನಗುವಿನ ಹಿಂದೆ ಅಡಗಿರುವ ನಿಜವಾದ ತೂಕವನ್ನು ಗಮನಿಸೋಣ: ${lagnaRashiName} ಸ್ವಭಾವದವರು ತಾವಾಗಿ ದೂರು ಹೇಳದೆ ಇಡೀ ಮನೆಯ ಗೌರವವನ್ನು ಭುಜದ ಮೇಲೆ ಹೊರುತ್ತಾರೆ.`,
        mr: `चेहऱ्यावरील शांत हास्यामागील न बोललेले ओझे पहा: ${lagnaRashiName} प्रवृत्तीची माणसे तक्रार न करता संपूर्ण परिवाराची मर्यादा सांभाळून घेतात.`,
        hi: `चेहरे की सहज मुस्कान के भीतर छिपे मौन भार को देखिए: ${lagnaRashiName} प्रकृति के लोग बिना शिकायत किए सबकी मर्यादा अपने कंधों पर संभाल लेते हैं।`,
        te: `బయటి చిరునవ్వు వెనుక ఉన్న నిశ్శబ్ద భారాన్ని చూడండి: ${lagnaRashiName} స్వభావం కలవారు ఫిర్యాదు చేయకుండా అందరి బాధ్యతలను భుజాన మోస్తారు.`,
        ta: `வெளிப் புன்னகைக்குப் பின்னால் மறைந்திருக்கும் சுமையைக் காணுங்கள்: ${lagnaRashiName} இயல்புடையவர்கள் குறை சொல்லாமல் குடும்ப மரியாதையைத் தாங்கி நிற்பார்கள்.`,
        en: `Look quietly behind your calm exterior: those shaped by ${lagnaRashiName} grit rarely complain aloud—they simply absorb household pressure so everyone else sleeps easier.`,
      },
      3: {
        kn: `ಜ್ಯೋತಿಷ್ಯವು ಭವಿಷ್ಯ ಹೇಳುವ ಮೊದಲು ನಿಮ್ಮ ಗತಕಾಲದ ಲೆಕ್ಕವನ್ನು ಸರಿತೂಗಿಸಬೇಕು; ${shaniTransitRashi} ಸಂಚಾರವು ಕಳೆದ ಎರಡು ವರ್ಷಗಳಲ್ಲಿ ನಿಮ್ಮ ತಾಳ್ಮೆಯ ಒಂದೊಂದು ಹಂತವನ್ನೂ ಪರೀಕ್ಷಿಸಿ ದಾಖಲಿಸಿದೆ.`,
        mr: `पुढील दिशा सांगण्यापूर्वी मागील हिशोब तपासून घेऊया; ${shaniTransitRashi} गोचराने गेल्या दोन वर्षांत तुमच्या संयमाची प्रत्येक कसोटी नोंदवून ठेवली आहे.`,
        hi: `आगे की राह दिखाने से पहले बीते समय की सत्यता परखनी आवश्यक है; ${shaniTransitRashi} भ्रमण ने पिछले दो वर्षों में आपके धैर्य की हर परत को तौला है।`,
        te: `భవిష్యత్తు చెప్పే ముందు గతాన్ని ఖచ్చితంగా సరిచూద్దాం; ${shaniTransitRashi} సంచారం గత రెండేళ్ళలో మీ ఓర్పును ప్రతి మలుపులోనూ పరీక్షించి నిరూపించింది.`,
        ta: `வருங்காலத்தைச் சொல்லும் முன் கடந்த காலக் கணக்கைச் சரிபார்ப்போம்; ${shaniTransitRashi} சஞ்சாரம் கடந்த இரண்டு ஆண்டுகளில் உங்கள் பொறுமையின் ஒவ்வொரு படியையும் அளந்துவிட்டது.`,
        en: `Before predicting tomorrow, real astrology proves yesterday: planetary motion through ${shaniTransitRashi} audited your patience ledger line by line over the past two years.`,
      },
      4: {
        kn: `ಗಡಿಯಾರದ ಮುಳ್ಳು ೯೯ನೇ ಸೆಕೆಂಡಿಗೆ ಬಂದು ನಿಂತಂತೆ, ನಿಮ್ಮ ${n(maandiHouse)}ನೇ ಮನೆಯ ಮಾಂದಿ ಪ್ರಭಾವವು ಯಶಸ್ಸಿನ ಕೊನೆಯ ಕೊಂಡಿಯ ಬಳಿ ಸೂಕ್ಷ್ಮ ತಪಾಸಣೆ ನಡೆಸುತ್ತದೆ.`,
        mr: `घड्याळाचा काटा ९९व्या क्षणावर थांबावा तशी तुमच्या ${n(maandiHouse)}व्या स्थानातील मांदी शक्ती अगदी शेवटच्या पायरीवर सूक्ष्म तपासणी करते.`,
        hi: `जैसे घड़ी की सुई ९९वें पड़ाव पर आकर थम जाए, ठीक वैसे ही आपके ${n(maandiHouse)}वें भाव की मांदी सफलता के अंतिम द्वार पर बारीक जांच करती है।`,
        te: `గడియారపు ముల్లు 99వ క్షణం దగ్గర ఆగినట్లుగా, మీ ${n(maandiHouse)}వ స్థానంలోని మాంది విజయం తలుపు వద్ద చివరి క్షణం పరిశీలన పెడుతుంది.`,
        ta: `கடிகார முள் 99-வது விநாடியில் நிற்பது போல், உங்கள் ${n(maandiHouse)}-ம் இட மாந்தி வெற்றியின் கடைசிப் படியில் நுணுக்கமான சோதனை வைக்கிறது.`,
        en: `Like a vault door pausing at ninety-nine percent turn, Maandi sitting quietly inside House ${maandiHouse} triggers an unusual inspection right at the threshold.`,
      },
      5: {
        kn: `ನಿಮ್ಮ ಹುಟ್ಟು ಕ್ಷಣದ '${yogaName}' ಯೋಗ ಹಾಗೂ '${karanaName}' ಕರಣದ ಆಳದೊಳಗೆ ಇಣುಕಿ ನೋಡಿದಾಗ, ಯಾರಿಗೂ ತೋರಿಸದ ನಿಮ್ಮ ಆಂತರಿಕ ನಿಯಮಾವಳಿ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸುತ್ತದೆ.`,
        mr: `तुमच्या जन्माच्या '${yogaName}' योग व '${karanaName}' करणाच्या गाभ्यात डोकावून पाहता, तुम्ही कोणालाही न सांगितलेली तत्त्वे स्पष्ट दिसतात.`,
        hi: `आपके जन्म के '${yogaName}' योग और '${karanaName}' करण के भीतर झांकने पर वे अनकहे सिद्धांत साफ़ उभरते हैं जिन पर आपका मन चलता है।`,
        te: `మీ జన్మ '${yogaName}' యోగం మరియు '${karanaName}' కరణం లోతుల్లోకి చూస్తే, ఎవరికీ కనిపించని మీ అంతర్గత నియమావళి స్పష్టమవుతుంది.`,
        ta: `உங்கள் பிறப்பு '${yogaName}' யோகம் மற்றும் '${karanaName}' கரணத்தின் ஆழத்தைப் பார்க்கும்போது, வெளியுலகுக்குத் தெரியாத உங்கள் உள் விதிகள் புலப்படுகின்றன.`,
        en: `Look beneath daily habits into the engine room of ${yogaName} Yoga and ${karanaName} Karana—here sit the quiet internal standards nobody sees yet everything obeys.`,
      },
      6: {
        kn: `ಸಮುದ್ರಯಾನದಲ್ಲಿ ಗಾಳಿಯ ದಿಕ್ಕು ತಿಳಿದ ನಾವಿಕ ಅರ್ಧ ಶ್ರಮದಲ್ಲಿ ತೀರ ಸೇರುತ್ತಾನೆ; ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಅಂಥ ಅನುಕೂಲಕರ ದಿಕ್ಕು ಯೋಗಿ '${yogiPlanetName}' ರೂಪದಲ್ಲಿ ಹರಿಯುತ್ತಿದೆ.`,
        mr: `वाऱ्याची अनुकूल दिशा ओळखणारा नाविक निम्म्या श्रमात किनारा गाठतो; तुमच्या पत्रिकेत तोच मदतीचा प्रवाह योगी '${yogiPlanetName}' कडून येतो.`,
        hi: `हवा का अनुकूल रुख पहचानने वाला नाविक आधे परिश्रम में तट तक पहुंचता है; आपकी पत्रिका में वही सहायक धारा योगी '${yogiPlanetName}' से बहती है।`,
        te: `అనుకూల గాలి దిశను పసిగట్టిన నావికుడు సగం శ్రమతోనే తీరం చేరతాడు; మీ జాతకంలో ఆ సహాయ ప్రవాహం యోగి '${yogiPlanetName}' ద్వారా సాగుతోంది.`,
        ta: `காற்றின் போக்கை அறிந்த மாலுமி பாதி முயற்சியில் கரை சேர்வான்; உங்கள் ஜாதகத்தில் அந்த அனுகூல நீரோட்டம் யோகி '${yogiPlanetName}' வழியே ஓடுகிறது.`,
        en: `A seasoned sailor wastes zero muscle rowing against harbor wind—inside your chart, natural tailwinds gather wherever Yogi ${yogiPlanetName} points your stride.`,
      },
      7: {
        kn: `ಮನುಷ್ಯನ ಬದುಕು ಒಂದೇ ವೇಗದಲ್ಲಿ ಓಡುವುದಿಲ್ಲ; ಕಾಲಚಕ್ರವು ಹೊಸ ಋತುವನ್ನು ತೆರೆದಾಗ ಹಳೆಯ ತಂತ್ರಗಳು ತಾವಾಗಿಯೇ ಹಳೆಯದಾಗಿ ಹೊಸ ಅಧ್ಯಾಯ ಬೇಡುತ್ತವೆ.`,
        mr: `आयुष्य एकाच वेगाने कधीच चालत नाही; काळाचे चक्र नवे पर्व सुरू करते तेव्हा जुन्या पद्धती आपोआप अपुऱ्या ठरून नवी चाल मागतात.`,
        hi: `मनुष्य का समय एक ही गति से नहीं चलता; जब कालचक्र नई ऋतु खोलता है तो पुराने ढर्रे स्वतः छोटे पड़कर नया अध्याय मांगते हैं।`,
        te: `జీవితం ఎప్పుడూ ఒకే వేగంతో సాగదు; కాలచక్రం కొత్త కాలాన్ని తెరిచినప్పుడు పాత పద్ధతులు మారి కొత్త దృక్కోణం అవసరమవుతుంది.`,
        ta: `வாழ்க்கை ஒரே வேகத்தில் நகர்வதில்லை; காலச் சக்கரம் புதிய பருவத்தைத் திறக்கும்போது பழைய வழிகள் விலகிப் புதிய அணுகுமுறை பிறக்கிறது.`,
        en: `Human seasons never stay static on one track—when cosmic gears click into a fresh chapter, old routines naturally feel cramped because bigger scope arrived.`,
      },
      8: {
        kn: `ಕಮ್ಮಾರನ ಕುಲುಮೆಯಲ್ಲಿ ಕಬ್ಬಿಣ ಬಿಸಿ ತಟ್ಟಿದಷ್ಟು ಉಕ್ಕಾಗಿ ಗಟ್ಟಿಯಾಗುವಂತೆ, ಗೋಚಾರದ ಶನಿ ಪ್ರಭಾವವು ನಿಮ್ಮೊಳಗಿನ ಅಸ್ಥಿರತೆಯನ್ನು ಸುಟ್ಟು ಶುದ್ಧ ದೃಢತೆಯನ್ನು ಕಟ್ಟುತ್ತಿದೆ.`,
        mr: `लोहाराच्या भट्टीत तावून लोखंडाचे पोलाद व्हावे, तशी शनीची सावली तुमच्यातील अस्थिर सवयी जाळून अढळ खंबीरपणा घडवत आहे.`,
        hi: `जैसे भट्ठी में तपकर कच्चा लोहा फ़ौलाद बनता है, वैसे ही कर्मफलदाता का यह चरण अस्थिर आदतों को गलाकर अटूट दृढ़ता गढ़ रहा है।`,
        te: `కొలిమిలో కాలిన ఇనుము ఉక్కుగా మారినట్లుగా, శని ప్రభావం మీలోని అస్థిరతను తొలగించి కదిలించలేని దృఢత్వాన్ని నిర్మిస్తోంది.`,
        ta: `உலையில் வெந்த இரும்பு உறுதியான எஃகாக மாறுவது போல், சனியின் சஞ்சாரம் சலனங்களை நீக்கி அசைக்க முடியாத மனவுறுதியை வடிவமைக்கிறது.`,
        en: `Iron only discovers its backbone after meeting the anvil: slow celestial discipline has been stripping weak habits away so real endurance can take charge.`,
      },
      9: {
        kn: `ಗಾಢ ಮಂಜಿನ ನಡುವೆ ಮುಂಜಾನೆಯ ಕಿರಣ ದಾರಿ ತೋರಿದಂತೆ, ಜ್ಞಾನಕಾರಕ ಗುರು ಗ್ರಹದ ಸಂಚಾರವು ಮುಚ್ಚಿಹೋಗಿದ್ದ ಹಳೆಯ ಮಾತುಕತೆಗಳಲ್ಲಿ ಹೊಸ ಆಶಾವಾದವನ್ನು ತುಂಬುತ್ತಿದೆ.`,
        mr: `दाट धुक्यातून सकाळच्या किरणांनी वाट दाखवावी, तसा ज्ञानाचा कारक गुरु आता अडलेल्या संवादांमध्ये नवी आशा आणि स्पष्टता आणत आहे.`,
        hi: `घने कोहरे के बीच प्रातः की किरण जैसे राह दिखाती है, वैसे ही देवगुरु का गोचर ठहरे हुए संवादों में नई आशा और सूझ भर रहा है।`,
        te: `దట్టమైన పొగమంచు మధ్య ఉదయపు వెలుగు దారి చూపినట్లుగా, గురు సంచారం నిలిచిపోయిన ప్రయత్నాల్లో కొత్త ఆశను నింపుతోంది.`,
        ta: `அடர்ந்த பனிக்கு நடுவே காலைக் கதிரவன் வழி காட்டுவது போல், குரு பகவானின் நகர்வு தேங்கியிருந்த உரையாடல்களில் புதிய நம்பிக்கையை ஊற்றுகிறது.`,
        en: `Just as clean morning light parts valley fog without noise, expansive Jupiter brings fresh air, wise counsel, and human warmth into cramped corners.`,
      },
      10: {
        kn: `ಮರುಭೂಮಿಯಲ್ಲಿ ದೂರದ ನೀರಿನಂತೆ ತೋರುವ ಮರೀಚಿಕೆ ಹಾಗೂ ದಿಕ್ಸೂಚಿಯ ನಿಖರ ಮುಳ್ಳಿನ ನಡುವಿನ ವ್ಯತ್ಯಾಸವನ್ನು ತಿಳಿಸುವ ಅಧ್ಯಾಯವಿದು — ನಿಜಕ್ಕೂ ಗಟ್ಟಿ ಯಾವುದು ನೋಡಿ.`,
        mr: `वाळवंटातील मृगजळ आणि हातातील अचूक होकायंत्र यांतील फरक ओळखण्याचा हा अध्याय आहे — आभासी भीतीमागील खरा आधार काय ते पहा.`,
        hi: `मरुस्थल की मृगतृष्णा और दिशासूचक यंत्र की अटल सुई के बीच का अंतर पहचानने का यह अध्याय है—छाया और सत्य को अलग करके देखें।`,
        te: `ఎడారిలోని ఎండమావికి, నిజమైన దిక్సూచికి మధ్య తేడాను చూపే అధ్యాయమిది—భ్రమల వెనుక ఉన్న వాస్తవ బలాన్ని గుర్తించండి.`,
        ta: `பாலைவனக் கானல்நீருக்கும் உண்மையான திசைக்காட்டி முள்ளுக்கும் உள்ள வேறுபாட்டை உணர்த்தும் அத்தியாயம் இது—மாயையைத் தாண்டி உண்மையைப் பாருங்கள்.`,
        en: `Standing between a desert mirage and a true brass compass takes one disciplined glance—step inside how shadow nodes blur urgency before truth settles.`,
      },
      11: {
        kn: `ಬೂದಿಯ ಕೆಳಗೆ ಮುಚ್ಚಿಟ್ಟ ಕೆಂಡವೂ ಸರಿಯಾದ ಗಾಳಿ ಸಿಕ್ಕ ಕ್ಷಣ ಜ್ವಾಲೆಯಾಗುವಂತೆ, ನಿಮ್ಮ ${lagnaRashiName} ಕುಂಡಲಿಯ ಸುಪ್ತ ರಾಜಯೋಗಗಳು ಗೌರವದ ವೇದಿಕೆಯನ್ನು ಕಟ್ಟುತ್ತಿವೆ.`,
        mr: `राखेखाली दडलेली ठिणगी वाऱ्याची झुळूक मिळताच प्रज्वलित व्हावी, तसे तुमच्या ${lagnaRashiName} पत्रिकेतील सुप्त राजयोग आता मानाचे व्यासपीठ उभारत आहेत.`,
        hi: `राख के नीचे दबी चिंगारी जैसे सही हवा पाते ही दमक उठती है, वैसे ही आपके ${lagnaRashiName} लग्न के राजयोग अब सम्मान का मंच सजा रहे हैं।`,
        te: `బూడిద కింద దాగిన నిప్పుకణిక సరైన గాలి తగలగానే ప్రకాశించినట్లుగా, మీ ${lagnaRashiName} జాతకంలోని రాజయోగాలు ఉన్నత స్థానాన్ని అందిస్తున్నాయి.`,
        ta: `சாம்பலுக்குள் மறைந்திருந்த நெருப்பு தக்க காற்றில் சுடர்விடுவது போல், உங்கள் ${lagnaRashiName} ஜாதகத்தின் ராஜயோகங்கள் பெருமைமிகு மேடையை உருவாக்குகின்றன.`,
        en: `Embers resting quietly beneath cool ash ignite instantly once clean oxygen arrives—inside your ${lagnaRashiName} sky sit dormant royal combinations ready for earned recognition.`,
      },
      12: {
        kn: `ಬೇರೆಯವರ ನಕ್ಷೆ ಹಿಡಿದು ಓಡುವುದಕ್ಕಿಂತ ಸ್ವಂತ ಸಾಮರ್ಥ್ಯದ ಸಾರಥ್ಯ ವಹಿಸಿದಾಗ ವೃತ್ತಿರಂಗದಲ್ಲಿ ಬದಲಾವಣೆ ಆಗುತ್ತದೆ; '${house10Info.lordName}' ಕರ್ಮಾಧಿಪತಿ ಆ ಸ್ಥಾನದತ್ತಲೇ ಕೈತೋರಿಸುತ್ತಿದೆ.`,
        mr: `दुसऱ्यांच्या आदेशांमागे धावण्यापेक्षा स्वतःच्या कौशल्याची सूत्रे हातात घेतल्यावर प्रगती होते; कर्मेश '${house10Info.lordName}' तुम्हाला त्याच नेतृत्वाकडे नेत आहे.`,
        hi: `दूसरों की लकीर पर चलने से आगे बढ़कर जब आप स्वयं कार्यक्षेत्र की कमान संभालते हैं, तभी असली उछाल आता है; दशमेश '${house10Info.lordName}' यही संकेत दे रहे हैं।`,
        te: `ఇతరుల దారిలో నడవడం కంటే స్వంత సామర్థ్యానికి నాయకత్వం వహించినప్పుడే వృత్తిలో వెలుగు వస్తుంది; దశమాధిపతి '${house10Info.lordName}' అదే దిశను చూపుతున్నారు.`,
        ta: `பிறருடைய திட்டங்களுக்குத் துணை நிற்பதைத் தாண்டி உங்கள் சொந்தத் திறமைக்குத் தலைமை ஏற்கும்போது உயர்வு பிறக்கிறது; கர்மாதிபதி '${house10Info.lordName}' அதைத் தூண்டுகிறார்.`,
        en: `Stepping out from reliable background execution into true ownership shifts everything—career lord ${house10Info.lordName} points squarely toward claiming larger stewardship.`,
      },
      13: {
        kn: `ನೀರು ಹರಿಯುವ ಕಾಲುವೆಯಲ್ಲಿ ಸಣ್ಣ ಬಿರುಕುಗಳಿದ್ದರೆ ಎಷ್ಟೇ ತುಂಬಿದರೂ ಕೆರೆ ತುಂಬುವುದಿಲ್ಲ; '${house2Info.lordName}' ಹಾಗೂ '${house11Info.lordName}' ಆರ್ಥಿಕ ಸೋರಿಕೆಯ ಮೂಲವನ್ನು ತೋರಿಸುತ್ತಿವೆ.`,
        mr: `पाण्याच्या कालव्यातील छोटी गळती न रोखल्यास तलाव भरत नाही; '${house2Info.lordName}' आणि '${house11Info.lordName}' तुमची आर्थिक गळती नेमकी कुठे आहे ते दाखवतात.`,
        hi: `यदि सरोवर की दीवार में सूक्ष्म रिसाव हो तो कितना भी जल आए, वह टिकता नहीं; धनेश '${house2Info.lordName}' व लाभेश '${house11Info.lordName}' वही रिसाव दिखाते हैं।`,
        te: `కాలువలో చిన్న రంధ్రం ఉంటే ఎంత నీరు వచ్చినా నిలవదు; మీ జాతకంలోని '${house2Info.lordName}' మరియు '${house11Info.lordName}' ఆ ఆర్థిక రహస్యాన్ని చూపుతున్నాయి.`,
        ta: `நீர்க்கால்வாயில் சிறு கசிவு இருந்தால் எவ்வளவு நீர் வந்தாலும் குளம் நிரம்பாது; '${house2Info.lordName}' மற்றும் '${house11Info.lordName}' அந்தப் பணக் கசிவைக் காட்டுகின்றன.`,
        en: `Pouring faster water into a leaking channel never fills the reservoir—your 2nd and 11th houses (${house2Info.lordName} & ${house11Info.lordName}) reveal exactly how cash slips out unseen.`,
      },
      14: {
        kn: `ಮಾತು ಕಡಿಮೆಯಾದಾಗ ಹೃದಯಗಳು ಪರಸ್ಪರ ಊಹೆಗಳ ಗೋಡೆ ಕಟ್ಟಿಕೊಳ್ಳುತ್ತವೆ; '${house7Info.lordName}' ಪ್ರಭಾವವು ಆಪ್ತ ಬಾಂಧವ್ಯದೊಳಗಿನ ಆ ಮೌನ ಭಾಷೆಯನ್ನು ಬಿಡಿಸಿ ತೋರಿಸುತ್ತದೆ.`,
        mr: `संवाद खुंटला की मनात गैरसमजाच्या भिंती उभ्या राहतात; '${house7Info.lordName}' सप्तमेशाची चाल जवळच्या नात्यातील तीच अव्यक्त भाषा उलगडते.`,
        hi: `जब संवाद रुकता है तो दो हृदयों के बीच अनकही दीवारें उठने लगती हैं; सप्तमेश '${house7Info.lordName}' निकट संबंधों की उसी मौन भाषा को खोलते हैं।`,
        te: `మాటలు తగ్గినప్పుడు రెండు హృదయాల మధ్య అపార్థపు గోడలు పెరుగుతాయి; సప్తమాధిపతి '${house7Info.lordName}' మీ బంధాలలోని ఆ నిశ్శబ్ద భాషను వివరిస్తోంది.`,
        ta: `பேச்சு குறையும்போது நெருங்கிய இதயங்களுக்கு நடுவே மௌனச் சுவர் எழுகிறது; '${house7Info.lordName}' உங்கள் உறவுகளுக்குள் ஒளிந்திருக்கும் அந்த உணர்வை வெளிப்படுத்துகிறது.`,
        en: `Silence rarely stays empty—it quickly fills with guesswork between two loyal hearts; 7th-lord ${house7Info.lordName} decodes what affection looks like behind closed doors.`,
      },
      15: {
        kn: `ನಿತ್ಯದ ಕರ್ತವ್ಯಗಳ ಭಾರದಲ್ಲಿ ಮಸುಕಾಗಿದ್ದ ಕಲಾತ್ಮಕ ಕಿಡಿಯನ್ನು ಮತ್ತೆ ಹೊತ್ತಿಸುವ ಅಧ್ಯಾಯವಿದು; ಪಂಚಮಾಧಿಪತಿ '${house5Info.lordName}' ಸಂತೋಷ ಮತ್ತು ಸೃಜನಶೀಲ ಬುದ್ಧಿಗೆ ದಾರಿ ಬಿಡುತ್ತಿದೆ.`,
        mr: `रोजच्या कर्तव्यांच्या गर्दीत दबलेली कलात्मक ठिणगी पुन्हा फुलवण्याचा हा अध्याय आहे; पंचमेश '${house5Info.lordName}' बुद्धीला नवा आनंद देत आहे.`,
        hi: `दैनिक जिम्मेदारियों की भीड़ में दबी रचनात्मक चिंगारी को फिर से जगाने का यह अध्याय है; पंचमेश '${house5Info.lordName}' बौद्धिक आनंद का द्वार खोलते हैं।`,
        te: `నిత్య బాధ్యతల ఒత్తిడిలో మరుగున పడిన సృజనాత్మక కాంతిని మళ్ళీ వెలిగించే అధ్యాయమిది; పంచమాధిపతి '${house5Info.lordName}' నూతన ఉత్సాహాన్ని ఇస్తున్నారు.`,
        ta: `அன்றாடக் கடமைகளுக்கு நடுவே மங்கிப்போன படைப்பாற்றல் சுடரை மீண்டும் ஏற்றும் அத்தியாயம் இது; ஐந்தாம் அதிபதி '${house5Info.lordName}' புதிய உத்வேகத்தைத் தருகிறார்.`,
        en: `Somewhere beneath duty spreadsheets lives your brightest joyful spark—5th-lord ${house5Info.lordName} reawakens original creation, intelligence, and lasting legacy.`,
      },
      16: {
        kn: `ವಾಹನದ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮೇಲೆ ಸಣ್ಣ ಹಳದಿ ದೀಪ ಮಿಂಚಿದಂತೆ, ನಿಮ್ಮ ದೇಹದ ${house6Info.lordName} ನಿಯಂತ್ರಣವು ದೊಡ್ಡ ಆಯಾಸ ಬರುವ ಮೊದಲೇ ಸೂಕ್ಷ್ಮ ಎಚ್ಚರಿಕೆ ನೀಡುತ್ತದೆ.`,
        mr: `प्रवासापूर्वी यंत्रावर छोटा पिवळा दिवा लागावा, तसे शरीरातील '${house6Info.lordName}' शक्ती मोठ्या थकव्यापूर्वीच सूक्ष्म इशारे देऊन सावध करते.`,
        hi: `बड़ी खराबी से पहले जैसे वाहन के डैशबोर्ड पर हल्की चेतावनी चमकती है, वैसे ही षष्ठेश '${house6Info.lordName}' मानसिक थकान के शुरुआती संकेत देते हैं।`,
        te: `పెద్ద సమస్య రాకముందే డ్యాష్‌బోర్డుపై చిన్న లైటు వెలిగినట్లుగా, '${house6Info.lordName}' శక్తి మీ ఆరోగ్య అలసటను ముందే హెచ్చరిస్తోంది.`,
        ta: `பெரிய பழுதுக்கு முன்பே சிறிய எச்சரிக்கை விளக்கு எரிவது போல், ஆறாம் அதிபதி '${house6Info.lordName}' உடல் சோர்வை முன்கூட்டியே சுட்டிக்காட்டுகிறது.`,
        en: `Before burnout ever breaks engine seals, dashboard lights flicker gently—your health governor (${house6Info.lordName}) tracks quiet signals well ahead of fatigue.`,
      },
      17: {
        kn: `ವಿರಾಮದ ನಂತರ ಮತ್ತೆ ಶುರುವಾಗುವ ಸಂಗೀತ ಕಚೇರಿಯ ಮೊದಲ ಸ್ವರದಂತೆ, ಮುಂಬರುವ ೯೦ ದಿನಗಳು ನಿಂತ ನೀರಿಗೆ ತಾಜಾ ಚಲನೆಯನ್ನು ತಂದುಕೊಡುವ ಘಟ್ಟವಾಗಿದೆ.`,
        mr: `विश्रांतीनंतर वाद्यवृंद पुन्हा सूर धरतो, तसा हा ९० दिवसांचा टप्पा थांबलेल्या कामांना ताजी गती आणि स्पष्ट वळण देणारा आहे.`,
        hi: `ठहराव के बाद जैसे संगीत सभा का पहला सुर गूंजता है, आने वाले ९० दिन अटके हुए कार्यों में ताज़ी गति और स्पष्ट मोड़ लाने जा रहे हैं।`,
        te: `చిన్న విరామం తర్వాత సంగీతం మళ్ళీ ఊపందుకున్నట్లుగా, రాబోయే 90 రోజులు ఆగిపోయిన ప్రయత్నాలకు తాజా వేగాన్ని ఇవ్వబోతున్నాయి.`,
        ta: `இடைவேளைக்குப் பிறகு இசைக்குழு மீண்டும் சுருதி சேர்ப்பது போல், அடுத்த 90 நாட்கள் தேங்கியிருந்த முயற்சிகளுக்குப் புதிய வேகத்தைத் தரவுள்ளன.`,
        en: `Like musicians lifting instruments right after intermission, the coming ninety-day band restarts quiet movement across stalled desks and unanswered threads.`,
      },
      18: {
        kn: `ಎರಡು ಪ್ರತ್ಯೇಕ ನದಿಗಳು ಸಂಗಮವಾಗುವ ಪವಿತ್ರ ಸ್ಥಳದಂತೆ, ನಿಮ್ಮ ಚಾರ್ಟಿನ ಬೃಗು ಬಿಂದು (${bhriguBinduRashiName}) ಚದುರಿದ ಪ್ರಯತ್ನಗಳನ್ನು ಒಂದೇ ಫಲದತ್ತ ತಿರುಗಿಸುತ್ತದೆ.`,
        mr: `दोन वेगवेगळ्या प्रवाहांचा संगम व्हावा, तसा तुमच्या पत्रिकेतील भृगु बिंदू (${bhriguBinduRashiName}) विखुरलेल्या प्रयत्नांना एकाच ठोस फळाकडे वळवतो.`,
        hi: `दो अलग धाराओं के संगम की तरह, आपकी कुंडली का भृगु बिंदु (${bhriguBinduRashiName}) बिखरे हुए प्रयासों को एक ठोस परिणाम की ओर मोड़ता है।`,
        te: `రెండు నదులు కలిసే పవిత్ర సంగమంలా, మీ జాతకంలోని భృగు బిందువు (${bhriguBinduRashiName}) చెదిరిన ప్రయత్నాలను ఒకే ఫలితం వైపు నడిపిస్తోంది.`,
        ta: `இரு நதிகள் இணையும் சங்கமம் போல், உங்கள் ஜாதகத்தின் பிருகு பிந்து (${bhriguBinduRashiName}) சிதறிய முயற்சிகளை ஒரே வெற்றியாக இணைக்கிறது.`,
        en: `Where hidden lunar currents meet solar purpose stands your Bhrigu Bindu in ${bhriguBinduRashiName}—the midpoint turning dispersed months into focused green lights.`,
      },
      19: {
        kn: `ಹೊಸ ಮನೆ ಕಟ್ಟುವ ಮುನ್ನ ಹಳೆಯ ಸುತ್ತಮುತ್ತಲಿನ ಕಸವನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸುವಂತೆ, ${n(nowYear)} ನಿಮ್ಮ ಜೀವನ ಮೇಜಿನ ಮೇಲಿನ ಅನಗತ್ಯ ಗೊಂದಲವನ್ನು ಮೊದಲು ತೆರವುಗೊಳಿಸುತ್ತದೆ.`,
        mr: `नवी इमारत उभारण्यापूर्वी जुना पसारा आवरावा, तसे ${n(nowYear)} हे वर्ष तुमच्या आयुष्यातील अनावश्यक गुंता सर्वप्रथम मोकळा करेल.`,
        hi: `नई नींव रखने से पहले जैसे मेज़ की पुरानी अव्यवस्था समेटी जाती है, वर्ष ${n(nowYear)} सबसे पहले आपके समय पर जमी धूल साफ़ करता है।`,
        te: `కొత్త కట్టడం ముందు స్థలాన్ని శుభ్రం చేసినట్లుగా, ${n(nowYear)}వ సంవత్సరం మీ జీవన గదిలోని అనవసర గందరగోళాన్ని తొలగించి క్రమబద్ధం చేస్తుంది.`,
        ta: `புதிய கட்டுமானத்திற்கு முன் மேடையைச் சுத்தம் செய்வது போல், ${n(nowYear)}-ம் ஆண்டு உங்கள் நேரத்தைக் கெடுக்கும் பழைய சுமைகளை முதலில் அகற்றுகிறது.`,
        en: `Every lasting structure starts by clearing crowded tables: in ${nowYear}, resetting rhythms matters far more than piling on extra noise.`,
      },
      20: {
        kn: `ಬಂದರು ಬಿಟ್ಟು ಆಳ ಸಮುದ್ರದ ಮುಕ್ತ ಗಾಳಿಯನ್ನು ಹಿಡಿಯುವ ಹಡಗಿನಂತೆ, ${n(nowYear + 1)} ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಕೌಶಲ್ಯಕ್ಕೆ ವಿಶಾಲ ವೇದಿಕೆಯನ್ನು ತೆರೆದುಕೊಡುತ್ತದೆ.`,
        mr: `बंदर सोडून खुल्या समुद्राची अनुकूल हवा पकडणाऱ्या जहाजाप्रमाणे, ${n(nowYear + 1)} तुमच्या कौशल्याला मोठे व मानाचे व्यासपीठ देईल.`,
        hi: `बंदरगाह छोड़कर खुले सागर की अनुकूल हवा पकड़ने वाले जलयान की तरह, वर्ष ${n(nowYear + 1)} आपकी योग्यता को बड़ा मंच प्रदान करेगा।`,
        te: `రేవును విడిచి విశాల సముద్రంలో వేగంగా సాగే నౌకలా, ${n(nowYear + 1)} మీ ప్రతిభకు పెద్ద వేదికను మరియు గుర్తింపును అందిస్తుంది.`,
        ta: `துறைமுகத்தைத் தாண்டி ஆழ்கடலின் சுதந்திரக் காற்றைப் பிடிக்கும் கப்பல் போல், ${n(nowYear + 1)} உங்கள் திறமைக்குப் பெரிய மேடையைத் திறக்கிறது.`,
        en: `Leaving narrow harbor buoys for open current, ${nowYear + 1} rewards calm preparation with visibility, invitations, and broader authority.`,
      },
      21: {
        kn: `ಕಾಗದದ ಮೇಲಿದ್ದ ನಕ್ಷೆ ಕಲ್ಲು-ಮಣ್ಣಿನ ಭವ್ಯ ಕಟ್ಟಡವಾಗಿ ನಿಲ್ಲುವ ಘಳಿಗೆಯಿದು; ಕುಟುಂಬದ ಆಸ್ತಿ ಹಾಗೂ ನೆಮ್ಮದಿಯ ಕನಸುಗಳು ಕಣ್ಣ ಮುಂದೆ ರೂಪುಗೊಳ್ಳುತ್ತವೆ.`,
        mr: `कागदावरील आराखडा प्रत्यक्ष विटा-मातीच्या सुंदर वास्तूत उतरण्याचा हा सुवर्ण काळ आहे; घर-मालमत्तेचे स्वप्न डोळ्यांसमोर साकार होते.`,
        hi: `कागज़ पर बना नक़्शा अब ठोस ईंट-पत्थर के भव्य भवन में ढलने जा रहा है; गृह, संपत्ति और पारिवारिक उत्सव के सपने साकार रूप लेते हैं।`,
        te: `కాగితంపై ఉన్న ప్రణాళిక నిజమైన సౌధంగా నిలబడే ఘట్టమిది; కుటుంబ ఆస్తులు మరియు శుభకార్యాల కలలు కళ్ళముందే నిజమవుతాయి.`,
        ta: `காகிதத்தில் இருந்த வரைபடம் நிஜமான மாளிகையாக உயர்ந்து நிற்கும் தருணம் இது; சொத்து மற்றும் குடும்ப சுப நிகழ்வுகள் நேரில் நிறைவேறும்.`,
        en: `Blueprints finally harden into brick, keys, and shared laughter at home—quiet discipline matures into assets your family can hold.`,
      },
      22: {
        kn: `ಎತ್ತರದ ಬೆಟ್ಟದ ತುದಿ ತಲುಪಿ ಹಿಂದೆ ನಡೆದು ಬಂದ ಹಾದಿಯನ್ನು ನೋಡುವಾಗ ಮೂಡುವ ಆ ಆಳವಾದ ತೃಪ್ತಿಯೇ ಐದನೇ ವರ್ಷದ ಕೊಡುಗೆಯಾಗಿದೆ.`,
        mr: `उंच शिखरावर पोहोचून मागे वळून पाहताना जो शांत अभिमान वाटतो, तोच पाचव्या वर्षाच्या क्षितिजाचा खरा आनंद आहे.`,
        hi: `ऊंचे शिखर पर पहुंचकर पीछे छूटे पथ को देखने पर जो गहन संतोष मिलता है, वही पांचवें वर्ष के क्षितिज का अमूल्य उपहार है।`,
        te: `ఎత్తైన శిఖరం చేరుకుని వెనక్కి తిరిగి చూసుకున్నప్పుడు కలిగే నిశ్శబ్ద తృప్తే ఐదవ సంవత్సరపు గొప్ప బహుమతి.`,
        ta: `உயர்ந்த மலை உச்சியை அடைந்து கடந்து வந்த பாதையைத் திரும்பிப் பார்க்கும்போது தோன்றும் அமைதியான நிறைவே ஐந்தாம் ஆண்டின் பரிசாகும்.`,
        en: `Reaching an unhurried ridge crest allows a grateful glance back—suddenly every puzzling detour from earlier seasons clicks into complete clarity.`,
      },
      23: {
        kn: `ಕತ್ತಲಲ್ಲಿ ಹತ್ತು ಕಲ್ಲು ಎಸೆಯುವ ಬದಲು ಒಂದೇ ನಿಖರ ದೀಪ ಹಚ್ಚಿದಂತೆ, ಈ ಅಧ್ಯಾಯವು ಭಯವನ್ನು ಬಿಟ್ಟು ಸಕ್ರಿಯ ದೋಷಗಳನ್ನು ಮಾತ್ರ ಪ್ರತ್ಯೇಕಿಸಿ ತೋರಿಸುತ್ತದೆ.`,
        mr: `अंधारात दगड मारण्यापेक्षा अचूक दिवा लावून तपासल्यासारखे, हा अध्याय निरर्थक भीती बाजूला ठेवून फक्त सक्रिय दोष स्पष्ट करतो.`,
        hi: `अंधेरे में भटकने के बजाय एक सटीक दीपक जलाने की तरह, यह अध्याय व्यर्थ भ्रम हटाकर केवल सक्रिय दोषों को अलग दिखाता है।`,
        te: `చీకట్లో వంద అంచనాలు వేసే బదులు ఒక ఖచ్చితమైన దీపం వెలిగించినట్లు, ఈ అధ్యాయం అపోహలను తొలగించి అసలైన దోషాలను వేరుచేస్తుంది.`,
        ta: `இருட்டில் குருட்டாம்போக்காகத் தேடாமல் ஒரு துல்லிய விளக்கை ஏற்றுவது போல், இந்த அத்தியாயம் வீண் அச்சத்தை நீக்கி உண்மையான தோஷங்களை மட்டும் பிரித்துக்காட்டுகிறது.`,
        en: `Switching on one sharp diagnostic beam ends vague anxiety: here we isolate only verified active patterns across your chart and pair each with its clean fix.`,
      },
      24: {
        kn: `ಇಪ್ಪತ್ತಮೂರು ಅಧ್ಯಾಯಗಳ ಸಾಗರವನ್ನು ಅಂಗೈಯಲ್ಲಿ ಹಿಡಿಯುವ ಪುಟ್ಟ ದಿಕ್ಸೂಚಿಯಂತೆ, ನಿತ್ಯ ಜೀವನಕ್ಕೆ ಬೇಕಾದ ನಾಲ್ಕು ಪ್ರಬಲ ಕೀಲಿಕೈಗಳು ಇಲ್ಲಿ ಒಟ್ಟಾಗಿವೆ.`,
        mr: `तेवीस अध्यायांचा अथांग सागर तळहातावर मावणाऱ्या होकायंत्रासारखा, दैनंदिन जीवनाच्या चार सोप्या किल्ल्या येथे एकवटल्या आहेत.`,
        hi: `तेईस अध्यायों के गहरे सागर को हथेली में समाने वाले सरल दिशायंत्र की भांति, रोज़मर्रा की चार शक्तिशाली कुंजियां यहां एकत्र हैं।`,
        te: `ఇరవై మూడు అధ్యాయాల సారాంశాన్ని అరచేతిలో అమరే చిన్న దిక్సూచిలా మార్చి, రోజువారీ జీవితానికి నాలుగు సులభమైన కీలను ఇక్కడ అందిస్తున్నాము.`,
        ta: `இருபத்து மூன்று அத்தியாயங்களின் சாரத்தை உள்ளங்கையில் அடங்கும் திசைக்காட்டியாக மாற்றி, அன்றாட வாழ்வின் நான்கு ஆற்றல் சாவிகளை இங்கே தொகுத்துள்ளோம்.`,
        en: `Distilling twenty-three deep chapters into one pocket compass gives you power without overwhelm—consistency beats complexity every single morning.`,
      },
      25: {
        kn: `ಗೋಕರ್ಣದ ಪವಿತ್ರ ಕಡಲತೀರದಲ್ಲಿ ಅಲೆಗಳು ಶಾಂತವಾಗಿ ತೀರ ಸೇರುವಂತೆ, ನಿಮ್ಮ ಜಾತಕದ ಮಹಾ ವೃತ್ತವು ಪೂರ್ಣ ಆಶೀರ್ವಾದದೊಂದಿಗೆ ಇಲ್ಲಿ ನೆಲೆಗೊಳ್ಳುತ್ತಿದೆ.`,
        mr: `गोकर्णाच्या पवित्र किनारी लाटा शांतपणे विसावतात, तशी तुमच्या जीवनकथेची ही संपूर्ण परिक्रमा महाबळेश्वराच्या आशीर्वादाने पूर्ण होत आहे.`,
        hi: `श्री गोकर्ण के पावन तट पर जैसे शांत लहरें विश्राम पाती हैं, वैसे ही आपकी जीवन-कथा का यह संपूर्ण चक्र दिव्य आशीर्वाद के साथ पूर्ण होता है।`,
        te: `గోకర్ణ పవిత్ర తీరంలో అలలు ప్రశాంతంగా చేరినట్లుగా, మీ జీవిత కథ యొక్క ఈ పూర్తి వలయం దివ్య ఆశీర్వాదంతో సంపూర్ణమవుతోంది.`,
        ta: `ஸ்ரீ கோகர்ண புனிதக் கடற்கரையில் அலைகள் அமைதியாகக் கரை சேர்வது போல், உங்கள் வாழ்க்கைக் கதையின் முழு வட்டமும் தெய்வீக ஆசியோடு நிறைவடைகிறது.`,
        en: `Like gentle tides touching Gokarna's sacred shore at dusk, your twenty-five chapter circle closes cleanly in strength, grace, and enduring calm.`,
      },
    };

    return pick6(hookMap[chNum] || hookMap[1], lang);
  };

  // Unique per-chapter Paragraph 2 & 3 deepening lines (NO shared boilerplate across any chapters!)
  const buildUniqueExtP2 = (): string => {
    if (chNum === 23) return "";
    if (isChildOrInfant && chNum === 12) {
      return pick6({
        kn: `ಮಗುವಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ತಾಳ್ಮೆಯಿಂದ ಉತ್ತರಿಸಿದಷ್ಟು ಅದರ ವಿಶ್ಲೇಷಣಾ ಬುದ್ಧಿ ಮತ್ತು ಆತ್ಮವಿಶ್ವಾಸ ಸ್ವಾಭಾವಿಕವಾಗಿ ವೃದ್ಧಿಸುತ್ತವೆ.`,
        mr: `मुलाच्या कुतूहलाला शांत उत्तरे दिल्यास त्याची तर्कबुद्धी आणि आत्मविश्वास नैसर्गिकपणे बहरतात.`,
        hi: `बच्चे की जिज्ञासाओं को धैर्य से उत्तर देने पर उसकी तार्किक बुद्धि और आत्मविश्वास सहज रूप से खिलते हैं।`,
        te: `చిన్నారి అడిగే ప్రతి ప్రశ్నకు ఓపికగా సమాధానం చెబితే దాని ఆలోచనా శక్తి, ఆత్మవిశ్వాసం అద్భుతంగా పెరుగుతాయి.`,
        ta: `குழந்தையின் கேள்விகளுக்குப் பொறுமையாகப் பதிலளித்தாலே அதன் அறிவாற்றலும் தன்னம்பிக்கையும் இயல்பாக வளரும்.`,
        en: `Answering curious childhood questions with calm warmth builds lasting confidence far better than rushing rote memorization.`,
      }, lang);
    }
    if (isChildOrInfant && chNum === 13) {
      return pick6({
        kn: `ಕುಟುಂಬದ ಆರ್ಥಿಕ ಶಿಸ್ತು ಮತ್ತು ಸರಳ ಬದುಕು ಮಗುವಿನ ಬೆಳವಣಿಗೆಗೆ ಶಾಂತ ಸುರಕ್ಷಾ ಕವಚವನ್ನು ನೀಡುತ್ತವೆ.`,
        mr: `घरातील आर्थिक शिस्त आणि साधेपणा या बाळाच्या वाढीभोवती शांत सुरक्षितता निर्माण करतात.`,
        hi: `परिवार का शांत वित्तीय अनुशासन और सादगी इस बालक के विकास के लिए सबसे सुरक्षित वातावरण बनाती है।`,
        te: `ఇంట్లోని ఆర్థిక క్రమశిక్షణ మరియు ప్రశాంతత ఈ చిన్నారి ఎదుగుదలకు గట్టి భద్రతను ఇస్తాయి.`,
        ta: `குடும்பத்தின் நிதி ஒழுங்கும் எளிமையான சூழலும் குழந்தையின் வளர்ச்சிக்குப் பாதுகாப்பான கவசமாகத் திகழ்கின்றன.`,
        en: `Steady household discipline behind the scenes wraps this child's future education in serene long-term safety.`,
      }, lang);
    }
    if (isChildOrInfant && chNum === 14) {
      return pick6({
        kn: `ಹಿರಿಯರ ನಡುವಿನ ಗೌರವಪೂರ್ಣ ಮಾತುಕತೆಯನ್ನು ಕೇಳುತ್ತಾ ಬೆಳೆಯುವ ಮಗು ಭವಿಷ್ಯದಲ್ಲಿ ಗಟ್ಟಿ ಬಾಂಧವ್ಯಗಳನ್ನು ಕಟ್ಟಬಲ್ಲದು.`,
        mr: `घरातील आदरयुक्त संवाद ऐकत मोठे होणारे मूल पुढे चालून अतिशय संतुलित नाती जपते.`,
        hi: `बड़ों के बीच सम्मानजनक संवाद सुनते हुए बड़ा होने वाला बच्चा जीवन भर मधुर संबंध निभाना सीखता है।`,
        te: `పెద్దల మధ్య ఉన్న ఆప్యాయతను చూస్తూ పెరిగే చిన్నారి భవిష్యత్తులో చక్కని మానవ సంబంధాలను నిర్మించుకుంటుంది.`,
        ta: `பெரியவர்களின் அன்பான உரையாடலைக் கேட்டு வளரும் குழந்தை எதிர்காலத்தில் வலுவான உறவுகளைக் கட்டமைக்கும்.`,
        en: `Watching respectful calm communication at home teaches this tender heart healthy trust effortlessly.`,
      }, lang);
    }

    const mapP2: Record<number, Record<SixLang, string>> = {
      1: {
        kn: `ಇಂದಿನ '${nakshatraName}' ಸೂಕ್ಷ್ಮ ಸಂವೇದನೆಯು ಅಲ್ಪಕಾಲಿಕ ಗದ್ದಲಕ್ಕಿಂತ ನಿಜವಾದ ಮೌನ ಸತ್ಯವನ್ನು ಗುರುತಿಸುವಲ್ಲಿ ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.`,
        mr: `आजची '${nakshatraName}' जाणीव तुम्हाला तात्पुरत्या गोंधळापेक्षा दीर्घकालीन शांत सत्य अचूक ओळखण्यास मदत करते.`,
        hi: `आज की '${nakshatraName}' संवेदनशीलता आपको अस्थायी शोर के बजाय भीतर के शांत सच को तुरंत पहचानने में मदद करती है।`,
        te: `నేటి '${nakshatraName}' సూక్ష్మ దృష్టి తాత్కాలిక గందరగోళం కంటే వెనుక ఉన్న వాస్తవాన్ని గ్రహించడంలో తోడ్పడుతుంది.`,
        ta: `இன்றைய '${nakshatraName}' நுண்ணுணர்வு தற்காலிக ஆரவாரத்தைத் தாண்டி உண்மையான தெளிவை அடைய உதவுகிறது.`,
        en: `Your ${nakshatraName} sensitivity detects genuine intent beneath surface noise long before events prove it publicly.`,
      },
      2: {
        kn: `ಪಕ್ಷದ ಮರ್ಯಾದೆಯಂತೆ ಮುಚ್ಚಿಟ್ಟಿರುವ ಆಂತರಿಕ ಗೌರವವು, ನೀವು ಸ್ವಂತದತ್ತ ಗಮನ ಹರಿಸಿದ ಕ್ಷಣವೇ ಸುತ್ತಲಿನವರಿಗೆ ಕಾಣಿಸತೊಡಗುತ್ತದೆ.`,
        mr: `न बोलता निभावलेली तुमची प्रतिष्ठा ज्या क्षणी तुम्ही स्वतःच्या वेळेचा आदर कराल त्या क्षणी सर्वांना ठळकपणे जाणवेल.`,
        hi: `बिना जताए निभाई गई आपकी निष्ठा ठीक उसी दिन सबको दिखाई देगी जिस दिन आप अपने समय को सम्मान देना शुरू करेंगे।`,
        te: `ఎవరికీ చెప్పకుండా మీరు చేసిన త్యాగాల విలువ, మీ సమయాన్ని మీరు గౌరవించడం మొదలుపెట్టిన రోజే అందరికీ స్పష్టమవుతుంది.`,
        ta: `சொல்லாமல் சுமந்த உங்கள் பெருந்தன்மையின் மதிப்பு, உங்கள் நேரத்தை நீங்களே மதிக்கத் தொடங்கிய நொடியில் வெளிப்படும்.`,
        en: `Silent generosity finally earns visible respect the day your calendar protects your own rest as fiercely as everyone else's.`,
      },
      3: {
        kn: `ಕಳೆದ ಕಷ್ಟದ ಪ್ರತಿ ಅನುಭವವೂ ಮುಂದಿನ ನಾಲ್ಕು ವರ್ಷಗಳ ದೊಡ್ಡ ಜವಾಬ್ದಾರಿಗಳನ್ನು ಸುಲಭವಾಗಿ ಹೊರುವ ತರಬೇತಿಯಾಗಿತ್ತು ಎಂಬುದು ಈಗ ಅರ್ಥವಾಗುತ್ತದೆ.`,
        mr: `गेल्या कठीण काळातील प्रत्येक धडा पुढच्या मोठ्या जबाबदाऱ्या सहज पेलण्यासाठी दिलेले प्रशिक्षणच होते हे आता स्पष्ट होत आहे.`,
        hi: `बीते कठिन चरण का हर अनुभव दरअसल आने वाले बड़े उत्तरदायित्वों को सहजता से संभालने का पूर्व-प्रशिक्षण ही था।`,
        te: `గత కష్టాల్లో నేర్చుకున్న ప్రతి అనుభవం రాబోయే పెద్ద బాధ్యతలను సునాయాసంగా మోయడానికి సిద్ధం చేసిన శిక్షణేనని ఇప్పుడు అర్థమవుతుంది.`,
        ta: `கடந்த காலத்தின் ஒவ்வொரு சோதனையும் வரப்போகும் பெரிய பொறுப்புகளை எளிதாகச் சுமப்பதற்கான முன்னோட்டப் பயிற்சியாகவே இருந்தது.`,
        en: `Seen clearly from today's distance, every strenuous detour trained your judgement for heavier trusts waiting ahead.`,
      },
      4: {
        kn: `${n(maandiHouse)}ನೇ ಭಾವದ ಸೂಕ್ಷ್ಮ ತಪಾಸಣೆ ಮುಗಿದ ಬಳಿಕ ಹೊರಬರುವ ಕೆಲಸವು ದೀರ್ಘಕಾಲ ಬಾಳಿಕೆ ಬರುವ ಗುಣಮಟ್ಟವನ್ನು ಹೊಂದಿರುತ್ತದೆ.`,
        mr: `${n(maandiHouse)}व्या स्थानाची ही सूक्ष्म चाचणी पार पडल्यानंतर घडलेले काम दीर्घकाळ टिकणारे व भक्कम दर्जाचे ठरते.`,
        hi: `${n(maandiHouse)}वें भाव की इस सूक्ष्म परीक्षा के बाद पूरा हुआ प्रत्येक कार्य अत्यंत टिकाऊ और दोषरहित सिद्ध होता है।`,
        te: `${n(maandiHouse)}వ స్థానంలోని ఈ పరిశీలన దాటి బయటకు వచ్చిన ప్రతి పని దీర్ఘకాలం నిలిచే నాణ్యతను కలిగి ఉంటుంది.`,
        ta: `${n(maandiHouse)}-ம் இடத்தின் இந்த நுண்ணிய சோதனையைத் தாண்டி வெளிவரும் செயல் நீண்டகாலம் நிலைக்கும் தரத்துடன் அமையும்.`,
        en: `Anything surviving that House ${maandiHouse} final checkpoint emerges unusually clean, durable, and immune to silent defects later.`,
      },
      5: {
        kn: `ನಿಮ್ಮ ನೈಸರ್ಗಿಕ '${dominantElement}' ತತ್ವ ಸಮತೋಲನಕ್ಕೆ ಬಂದ ತಕ್ಷಣ, ಇತರರು ಗೊಂದಲಗೊಳ್ಳುವ ವಿಷಯಗಳಲ್ಲೂ ನಿಮಗೆ ನಿಚ್ಚಳ ದಾರಿ ತೋರುತ್ತದೆ.`,
        mr: `तुमचे नैसर्गिक '${dominantElement}' तत्त्व संतुलित राहताच इतरांना कठीण वाटणारे निर्णय तुम्हाला अगदी सहज सुचतात.`,
        hi: `आपके भीतर का '${dominantElement}' तत्व संतुलित रहते ही वे समाधान सरल दिखने लगते हैं जिनमें दूसरे उलझ जाते हैं।`,
        te: `మీలోని '${dominantElement}' తత్వం సమతుల్యమైనప్పుడు, ఇతరులకు క్లిష్టంగా తోచే సమస్యలకు కూడా మీకు సులభంగా పరిష్కారం కనిపిస్తుంది.`,
        ta: `உங்கள் இயல்பான '${dominantElement}' ஆற்றல் சமநிலை அடையும்போது மற்றவர்கள் தடுமாறும் இடங்களிலும் உங்களுக்குத் தெளிவு பிறக்கும்.`,
        en: `Once your ${dominantElement} constitution settles into natural rhythm, sharp instinct illuminates shortcuts others overlook completely.`,
      },
      6: {
        kn: `ಯಾವ ದಿನ ಮನಸ್ಸು ಅಶಾಂತವೋ ಅಂದು ದೊಡ್ಡ ಒಪ್ಪಂದ ಮುಂದೂಡಿ, '${yogiPlanetName}' ಅನುಕೂಲವಿರುವ ಶಾಂತ ಮುಂಜಾನೆಯಲ್ಲೇ ಹೆಜ್ಜೆ ಇಡಿ.`,
        mr: `ज्या दिवशी मन अस्थिर वाटेल तेव्हा मोठे करार टाळून '${yogiPlanetName}' च्या अनुकूल शांत सकाळी निर्णय घ्या.`,
        hi: `जिस क्षण मन में उतावली लगे तब बड़े निर्णय रोककर '${yogiPlanetName}' के अनुकूल शांत प्रातःकाल में पहल करना श्रेयस्कर रहता है।`,
        te: `మనసు ఆందోళనగా ఉన్నప్పుడు పెద్ద నిర్ణయాలను ఆపి, '${yogiPlanetName}' అనుకూలంగా ఉన్న ప్రశాంత ఉదయం వేళ అడుగు వేయండి.`,
        ta: `மனம் பதற்றமாக இருக்கும்போது பெரிய முடிவுகளைத் தள்ளிவைத்து, '${yogiPlanetName}' பலம் கொண்ட அமைதியான காலை நேரத்தில் செயல்படுங்கள்.`,
        en: `Letting noisy pressure pass while backing decisions aligned with ${yogiPlanetName} multiplies outcomes cleanly with noticeably less effort.`,
      },
      7: {
        kn: `${currentMahadasha} ಅಧಿಪತಿ ಕೊಡುವ ದೀರ್ಘ ಪಾಠವನ್ನು '${currentBhuktiLord}' ತನ್ನ ಉಪ-ಹಂತದಲ್ಲಿ ನಿತ್ಯದ ಫಲಿತಾಂಶವಾಗಿ ಬದಲಾಯಿಸುತ್ತಿದೆ.`,
        mr: `${currentMahadasha} नाथाचा मुख्य आराखडा '${currentBhuktiLord}' आपल्या अंतर्दशेत दररोजच्या प्रत्यक्ष अनुभवात उतरवत आहे.`,
        hi: `${currentMahadasha} स्वामी की दीर्घ योजना को '${currentBhuktiLord}' अपनी भुक्ति में व्यावहारिक परिणामों के रूप में प्रकट कर रहे हैं।`,
        te: `${currentMahadasha} అధిపతి ఇచ్చే దీర్ఘకాల ప్రణాళికను '${currentBhuktiLord}' తన అంతర్దశలో రోజువారీ ఫలితాలుగా మారుస్తున్నారు.`,
        ta: `${currentMahadasha} அதிபதியின் நீண்டகாலத் திட்டத்தை '${currentBhuktiLord}' தனது அந்தர்தசையில் நேரடிப் பலன்களாக வெளிப்படுத்துகிறார்.`,
        en: `Notice how ${currentMahadasha} supplies the overarching canvas while ${currentBhuktiLord} delivers day-to-day catalysts until ${bhuktiEndDate}.`,
      },
      8: {
        kn: `ಕಷ್ಟದ ಕಾಲದಲ್ಲಿಯೂ ನಿಮ್ಮ ಕೈಹಿಡಿದ ಆ ಕೆಲವೇ ವಿಶ್ವಾಸಾರ್ಹ ಜನರು ನಿಮ್ಮ ಜೀವನದ ನಿಜವಾದ ಆಸ್ತಿ ಎಂದು ಕಾಲವೇ ಸಾಬೀತುಪಡಿಸಿದೆ.`,
        mr: `कठीण प्रसंगांतही तुमच्या सोबत टिकून राहिलेली मोजकी विश्वासू माणसेच तुमची खरी ताकद आहेत हे वेळेने दाखवून दिले.`,
        hi: `चुनौतीपूर्ण समय में भी आपके साथ अडिग रहने वाले चुनिंदा विश्वसनीय लोग ही जीवन की असली पूंजी सिद्ध हुए हैं।`,
        te: `కష్టసమయంలోనూ మీ వెన్నంటి నిలిచిన కొద్దిమంది నిజాయితీగల మనుషులే మీ అసలైన సంపద అని కాలం నిరూపించింది.`,
        ta: `சோதனையான காலத்திலும் உங்களோடு துணை நின்ற உண்மையான சிலரே உங்கள் வாழ்வின் நிலையான சொத்து எனக் காலம் காட்டிவிட்டது.`,
        en: `Time under Saturn cleanly separates noisy applause from dependable character—what remains with you now is built to last.`,
      },
      9: {
        kn: `ಗುರು ಕರುಣೆಯ ಈ ಹಂತದಲ್ಲಿ ಸಲಹೆಗಾರರ ಒಂದು ಸದ್ಗುಣಿ ಮಾತು ಹಲವು ತಿಂಗಳ ಅಲೆದಾಟವನ್ನು ತಪ್ಪಿಸಿ ನೇರ ದಾರಿ ತೋರಬಲ್ಲದು.`,
        mr: `गुरुकृपेच्या या खिडकीत अनुभवी व्यक्तीचा एक योग्य सल्ला कित्येक महिन्यांची धडपड वाचवून सरळ मार्ग दाखवू शकतो.`,
        hi: `बृहस्पति के इस शुभ दौर में किसी अनुभवी मार्गदर्शक का एक संक्षिप्त सुझाव कई महीनों का अनावश्यक भटकाव बचा सकता है।`,
        te: `గురు కటాక్షం ఉన్న ఈ సమయంలో అనుభవజ్ఞులైన పెద్దల ఒక్క మంచి మాట నెలల తరబడి పడే శ్రమను తప్పించి సరైన దారి చూపుతుంది.`,
        ta: `குரு அருள் வீசும் இக்கட்டத்தில் அனுபவமிக்க ஒருவரின் ஆலோசனை பல மாதத் தேடலை மிச்சப்படுத்தி நேரான வழியைக் காட்டும்.`,
        en: `In this Jupiter window, one honest conversation with a principled mentor replaces months of trial-and-error guesswork.`,
      },
      10: {
        kn: `ನೆರಳಿನ ಅತಿಶಯೋಕ್ತಿಯನ್ನು ಬದಿಗಿರಿಸಿ ವಾಸ್ತವದ ಕಾಗದಪತ್ರಗಳನ್ನು ಗಮನಿಸಿದ ಕ್ಷಣ ರಾಹು ಭ್ರಮೆ ಕರಗಿ ಕೇತುವಿನ ಸ್ಪಷ್ಟತೆ ಹೊರಹೊಮ್ಮುತ್ತದೆ.`,
        mr: `कागदपत्रे आणि थेट आकडेवारी तपासली की राहुचा आभासी गोंधळ सरतो आणि केतूची अचूक विवेकबुद्धी जागा घेते.`,
        hi: `तथ्य और दस्तावेज़ स्वयं जांचते ही राहु का अनावश्यक भ्रम छंट जाता है तथा केतु का निर्मल विवेक राह दिखाने लगता है।`,
        te: `నిజానిజాలను, పత్రాలను స్వయంగా సరిచూసుకున్న క్షణమే రాహు భ్రమలు తొలగి కేతువు యొక్క ప్రశాంత వివేకం మేల్కొంటుంది.`,
        ta: `உண்மை நிலைமையையும் ஆவணங்களையும் நேரில் சரிபார்த்த நொடியில் ராகு மாயை விலகி கேதுவின் தெளிவு பிறக்கிறது.`,
        en: `Replacing rumor with verified facts dissolves shadow anxiety at once—calm discernment turns illusion back into clear terrain.`,
      },
      11: {
        kn: `${moonRashiName} ಚಂದ್ರನ ಭಾವನಾತ್ಮಕ ಪ್ರಬುದ್ಧತೆಯೂ ರಾಜಯೋಗದೊಂದಿಗೆ ಬೆರೆತು, ಅಧಿಕಾರದಲ್ಲಿದ್ದರೂ ಮೃದುತ್ವ ಉಳಿಸಿಕೊಳ್ಳುವ ಶಕ್ತಿಯನ್ನು ನಿಮಗೆ ನೀಡಿದೆ.`,
        mr: `${moonRashiName} चंद्राची समंजस प्रगल्भता राजयोगाशी जोडल्याने अधिकार मिळूनही तुमची नम्रता टिकून राहते.`,
        hi: `${moonRashiName} चंद्र की संवेदनशील परिपक्वता जब राजयोगों से जुड़ती है, तो सफलता के बाद भी विनम्रता बनी रहती है।`,
        te: `${moonRashiName} చంద్రుని పరిణతి రాజయోగాలతో కలవడం వల్ల ఉన్నత స్థానంలోనూ సహజ వినయాన్ని కాపాడుకుంటారు.`,
        ta: `${moonRashiName} சந்திரனின் பக்குவம் ராஜயோகங்களோடு இணைவதால் உயர்ந்த இடத்திலும் உங்கள் பணிவு மாறாமல் நிற்கிறது.`,
        en: `Your ${moonRashiName} emotional maturity blends smoothly with hidden leadership gifts—allowing authority without harshness.`,
      },
      12: {
        kn: `ನೀವು ನೇಪಥ್ಯದಲ್ಲಿ ಕಟ್ಟಿದ ಕೌಶಲ್ಯಗಳೇ ಈಗ ಮುನ್ನೆಲೆಗೆ ಬಂದು, ಇತರರಿಗೆ ಪರಿಹರಿಸಲಾಗದ ಸಮಸ್ಯೆಗಳನ್ನು ನಿಮ್ಮ ಕೈಗೆ ತಂದು ನಿಲ್ಲಿಸುತ್ತವೆ.`,
        mr: `पडद्यामागे तुम्ही कमावलेली कौशल्येच आता समोर येऊन कठीण प्रसंगांमध्ये तुमची वेगळी ओळख घडवतील.`,
        hi: `पर्दे के पीछे आपने जो कौशल निखारे हैं, अब वही आगे आकर जटिल परिस्थितियों में आपकी अलग पहचान बनाते हैं।`,
        te: `తెరవెనుక మీరు పెంచుకున్న నైపుణ్యాలే ఇప్పుడు ముందుకు వచ్చి, క్లిష్ట పరిస్థితుల్లో మిమ్మల్ని ప్రధాన స్థానంలో నిలబెడతాయి.`,
        ta: `திரைக்குப் பின்னால் நீங்கள் வளர்த்த திறமைகளே இப்போது முன்வந்து சிக்கலான நேரங்களில் உங்களுக்குத் தனி அங்கீகாரம் பெற்றுத் தரும்.`,
        en: `Quiet competence earned behind the scenes now turns visible—rooms begin inviting your judgement instead of merely your labor.`,
      },
      13: {
        kn: `ಹಣಕಾಸಿನ ವಿಷಯದಲ್ಲಿ ಮೌನ ಸ್ಪಷ್ಟತೆಯಿದ್ದರೆ ಕುಟುಂಬದ ಅನಗತ್ಯ ಒತ್ತಡಗಳು ಕಡಿಮೆಯಾಗಿ ಸಂಪತ್ತು ಸ್ವಾಭಾವಿಕವಾಗಿ ಗಟ್ಟಿಗೊಳ್ಳುತ್ತದೆ.`,
        mr: `आर्थिक बाबींत स्पष्ट हिशोब व नियोजन असल्यास घरातील अनावश्यक ताण कमी होऊन संपत्ती स्थिर राहते.`,
        hi: `धन प्रबंधन में स्पष्ट लेखा-जोखा रहने से पारिवारिक चिंता घटती है तथा संचय की गति सहज ही तीव्र होती है।`,
        te: `ఆర్థిక విషయాల్లో స్పష్టమైన లెక్కలు, ప్రణాళిక ఉంటే కుటుంబ ఒత్తిడి తగ్గి సంపద సహజంగా స్థిరపడుతుంది.`,
        ta: `பண நிர்வாகத்தில் தெளிவான கணக்கும் திட்டமும் இருந்தால் குடும்ப அழுத்தம் குறைந்து செல்வம் இயல்பாகச் சேரும்.`,
        en: `Quiet clarity around cash flow ends silent guilt—leaving earned wealth free to build enduring margin instead of vanishing piecemeal.`,
      },
      14: {
        kn: `ಪ್ರತಿದಿನದ ಚಿಕ್ಕ ಕಾಳಜಿಯ ಮಾತುಗಳು ದುಬಾರಿ ಉಡುಗೊರೆಗಳಿಗಿಂತ ವೇಗವಾಗಿ ಆತ್ಮೀಯ ಬಾಂಧವ್ಯದ ಗೋಡೆಗಳನ್ನು ಕರಗಿಸುತ್ತವೆ.`,
        mr: `महागड्या भेटींपेक्षा दररोजचे दोन आपुलकीचे शब्द नात्यातील दुरावा अधिक वेगाने दूर करतात.`,
        hi: `महंगे उपहारों से कहीं तेज़ी से प्रतिदिन के दो स्नेहभरे शब्द निकट रिश्तों की दूरी को समाप्त करते हैं।`,
        te: `ఖరీదైన బహుమతుల కంటే రోజువారీ చిన్న ఆప్యాయత మాటలే అనుబంధాల మధ్య ఉన్న దూరాన్ని వేగంగా కరిగిస్తాయి.`,
        ta: `விலையுயர்ந்த பரிசுகளை விட தினமும் பேசும் இரு அன்பான வார்த்தைகளே உறவுகளுக்குள் உள்ள இடைவெளியை விரைந்து குறைக்கும்.`,
        en: `Small affectionate check-ins soften unspoken tension ten times faster than grand gestures saved only for rare occasions.`,
      },
      15: {
        kn: `ನಿಮ್ಮ ಬುದ್ಧಿವಂತಿಕೆ ಮತ್ತು ಸೃಜನಶೀಲ ಆಲೋಚನೆಗಳಿಗೆ ಆಟದ ಮನೋಭಾವ ಬೆರೆತಾಗ ಅತ್ಯುತ್ತಮ ಫಲಿತಾಂಶ ತಾನಾಗಿಯೇ ಹುಟ್ಟುತ್ತದೆ.`,
        mr: `तुमच्या बुद्धिमत्तेला आणि सृजनशील विचारांना थोड्या आनंदी मोकळेपणाची साथ मिळाल्यास उत्तम फळे मिळतात.`,
        hi: `जब आपकी कुशाग्र बुद्धि को आनंद और सहज सृजन का साथ मिलता है, तभी सर्वश्रेष्ठ विचार जन्म लेते हैं।`,
        te: `మీ విజ్ఞానానికి మరియు సృజనాత్మకతకు కొంచెం ఉల్లాసభరిత స్వేచ్ఛ తోడైతే అద్భుతమైన ఫలితాలు వెలువడతాయి.`,
        ta: `உங்கள் நுண்ணறிவும் படைப்பாற்றலும் மகிழ்ச்சியான சுதந்திரத்துடன் இணையும்போது மிகச் சிறந்த எண்ணங்கள் உருவாகும்.`,
        en: `Playful curiosity feeds sharper intellect than pressure ever will—give creative instincts room to breathe again.`,
      },
      16: {
        kn: `ನಿದ್ದೆ ಮತ್ತು ಆಹಾರದ ಸಮಯವನ್ನು ಶಿಸ್ತಿಗೆ ತಂದ ಕ್ಷಣದಿಂದ ದೇಹದ ರೋಗನಿರೋಧಕ ಶಕ್ತಿ ವಿಸ್ಮಯಕಾರಿ ವೇಗದಲ್ಲಿ ಮರಳುತ್ತದೆ.`,
        mr: `झोप आणि जेवणाची वेळ नियमित होताच शरीराची नैसर्गिक प्रतिकारशक्ती आश्चर्यकारक वेगाने परत येते.`,
        hi: `नींद और भोजन का समय संतुलित होते ही शरीर की प्राकृतिक रोग-प्रतिरोधक क्षमता चमत्कारी गति से लौट आती है।`,
        te: `నిద్ర మరియు ఆహార వేళలను క్రమబద్ధం చేసిన వెంటనే శరీర సహజ శక్తి అద్భుత వేగంతో తిరిగి వస్తుంది.`,
        ta: `தூக்கத்தையும் உணவு நேரத்தையும் சீரமைத்த நொடியிலிருந்தே உடலின் இயற்கை எதிர்ப்புச் சக்தி வியக்கத்தக்க வகையில் திரும்பும்.`,
        en: `Restoring regular meals and genuine rest turns quiet internal friction off—energy recovers far faster than stress predicted.`,
      },
      17: {
        kn: `ಈ ೯೦ ದಿನಗಳಲ್ಲೇ ಪೀಠಿಕೆಯಂತೆ ಕಾಣುವ ಚಿಕ್ಕ ಯಶಸ್ಸು ವರ್ಷದ ಕೊನೆಯ ದೊಡ್ಡ ಮೈಲಿಗಲ್ಲಿಗೆ ನಿಮ್ಮ ಆತ್ಮವಿಶ್ವಾಸವನ್ನು ದ್ವಿಗುಣಗೊಳಿಸುತ್ತದೆ.`,
        mr: `या ९० दिवसांत मिळणारे छोटे यश पुढे वर्षाअखेरीस येणाऱ्या मोठ्या टप्प्यासाठी तुमचा आत्मविश्वास दुप्पट करेल.`,
        hi: `इन ९० दिनों में मिली छोटी सफलता भी आगे आने वाले बड़े लक्ष्य के प्रति आपका विश्वास दोगुना कर देगी।`,
        te: `ఈ 90 రోజుల్లో లభించే చిన్న విజయం కూడా రాబోయే పెద్ద మైలురాయి కోసం మీ ఆత్మవిశ్వాసాన్ని రెట్టింపు చేస్తుంది.`,
        ta: `இந்த 90 நாட்களில் கிடைக்கும் சிறிய வெற்றியும் வரவிருக்கும் பெரிய இலக்கிற்கான உங்கள் நம்பிக்கையை இரட்டிப்பாக்கும்.`,
        en: `One clean breakthrough across this quarter acts as the catalyst shifting doubt back into steady forward traction.`,
      },
      18: {
        kn: `ನಾಲ್ಕರಿಂದ ಆರನೇ ತಿಂಗಳ ನಡುವೆ ನಡೆಯುವ ಆಕಸ್ಮಿಕ ಭೇಟಿ ಅಥವಾ ಶುಭ ಪತ್ರವ್ಯವಹಾರವು ಮುಂದಿನ ಗುರಿಯ ದಿಕ್ಕನ್ನು ಗಟ್ಟಿಗೊಳಿಸುತ್ತದೆ.`,
        mr: `चौथ्या ते सहाव्या महिन्यात होणारी अनपेक्षित भेट किंवा चांगला संवाद तुमच्या पुढच्या योजनेला पक्के रूप देईल.`,
        hi: `चौथे से छठे महीने के मध्य होने वाली कोई आकस्मिक भेंट अथवा शुभ संदेश आपकी आगे की दिशा को सुदृढ़ बना देगा।`,
        te: `నాలుగు నుండి ఆరు నెలల మధ్య జరిగే అనుకోని పరిచయం లేదా శుభ సమాచారం మీ తదుపరి ప్రయాణాన్ని బలపరుస్తుంది.`,
        ta: `4 முதல் 6 மாதங்களுக்குள் நிகழும் எதிர்பாராத சந்திப்பு அல்லது நற்செய்தி உங்கள் அடுத்த இலக்கை உறுதிப்படுத்தும்.`,
        en: `Midyear alignments clear fog from delayed replies—converting stalled patience into concrete forward agreements.`,
      },
      19: {
        kn: `${n(nowYear)}ರ ಮೊದಲಾರ್ಧದಲ್ಲಿ ನಿರರ್ಥಕ ಹೊರೆ ತೆಗೆದಷ್ಟು ವರ್ಷಾಂತ್ಯಕ್ಕೆ ಹೊಸ ಕಲಿಕೆ ಮತ್ತು ಆರ್ಥಿಕ ಉಳಿತಾಯದ ಜಾಗ ಹೆಚ್ಚಾಗುತ್ತದೆ.`,
        mr: `${n(nowYear)} च्या पहिल्या भागात जुने ओझे कमी करताच वर्षाच्या शेवटी नवीन प्रगती व बचतीसाठी जागा मोकळी होते.`,
        hi: `${n(nowYear)} के पूर्वार्ध में जितना अनावश्यक बोझ घटेगा, वर्षांत में नई प्रगति और स्थिरता के लिए उतना ही अधिक अवसर मिलेगा।`,
        te: `${n(nowYear)} ప్రథమార్థంలో అనవసర భారాన్ని తగ్గించుకునే కొద్దీ ఏడాది చివరి నాటికి పొదుపు, ప్రశాంతతకు ఎక్కువ స్థలం ఏర్పడుతుంది.`,
        ta: `${n(nowYear)}-ன் முற்பகுதியில் தேவையற்ற சுமைகளைக் குறைத்த அளவுக்கு ஆண்டின் இறுதியில் சேமிப்பிற்கும் வளர்ச்சிக்கும் இடம் விரியும்.`,
        en: `Simplifying obligations early in ${nowYear} clears crucial bandwidth so fresh opportunities have clean room to grow.`,
      },
      20: {
        kn: `ಈ ವೇಗದ ವರ್ಷದಲ್ಲಿ ನಿಮ್ಮ ಮಾತಿನ ನಿಖರತೆ ಮತ್ತು ಹಿಂದಿನ ನಂಬಿಕಾರ್ಹತೆಯೇ ಹೊಸ ಮೈತ್ರಿಗಳಿಗೆ ಕೀಲಿಕೈಯಾಗಲಿದೆ.`,
        mr: `या वेगवान वर्षात तुमचा अचूक शब्द आणि जुनी विश्वासार्हता नवीन मोठ्या संधींचे दार उघडून देईल.`,
        hi: `प्रगति के इस वर्ष में आपकी स्पष्ट वाणी और पूर्व विश्वसनीयता ही नए अवसरों एवं सहयोगों की कुंजी बनेगी।`,
        te: `ఈ వేగవంతమైన సంవత్సరంలో మీ మాట నిలకడ మరియు గత నమ్మకమే కొత్త ఉన్నత పరిచయాలకు తాళం చెవి అవుతాయి.`,
        ta: `வேகமான இந்த ஆண்டில் உங்கள் வாக்குத் தவறாத நேர்மையும் முன் அனுபவமுமே புதிய உயர்வுகளுக்கான திறவுகோலாகும்.`,
        en: `Your past dependability speaks ahead of you in ${nowYear + 1}—opening doors previously guarded by caution.`,
      },
      21: {
        kn: `ಬಹುಕಾಲದಿಂದ ಕಂಡ ಕನಸು ಕುಟುಂಬದ ಸಮ್ಮತಿಯೊಂದಿಗೆ ಸ್ಥಿರ ಆಸ್ತಿ ಅಥವಾ ಗೌರವಯುತ ಸಾಧನೆಯಾಗಿ ನಿಲ್ಲುವ ಕಾಲವಿದು.`,
        mr: `अनेक दिवस पाहिलेले स्वप्न कुटुंबाच्या एकजुटीने प्रत्यक्ष मालमत्ता किंवा मानाचे यश बनून उभे राहील.`,
        hi: `लंबे समय से संजोया गया सपना परिवार की सहमति एवं सहयोग से ठोस संपत्ति या सम्मान के रूप में साकार होता दिखता है।`,
        te: `ఎప్పటినుండో చూస్తున్న కల కుటుంబ ఐక్యతతో నిజమైన ఆస్తిగా లేదా గౌరవప్రదమైన విజయంగా నిలుస్తుంది.`,
        ta: `நீண்டநாள் கனவு குடும்பத்தின் ஒத்துழைப்புடன் நிலையான சொத்தாக அல்லது பெருமைமிகு சாதனையாக வடிவம் பெறுகிறது.`,
        en: `Patience across Years 3–4 converts invisible daily discipline into shared household comfort and tangible anchors.`,
      },
      22: {
        kn: `ನೀವು ಕಟ್ಟಿದ ಮೌಲ್ಯಗಳು ಹಾಗೂ ಶಾಂತ ವ್ಯಕ್ತಿತ್ವವು ಕುಟುಂಬದ ಕಿರಿಯರಿಗೆ ಜೀವನ ಪಾಠದ ದೀಪವಾಗಿ ಬೆಳಗುವ ಹಂತವಿದು.`,
        mr: `तुम्ही जपलेली मूल्ये आणि शांत व्यक्तिमत्त्व पुढे कुटुंबातील पुढच्या पिढीसाठी प्रेरणादायी दीपस्तंभ ठरेल.`,
        hi: `आपके द्वारा संजोए गए संस्कार और शांत संतुलन आने वाली पीढ़ी के लिए भी प्रेरणा का प्रकाशस्तंभ बनते हैं।`,
        te: `మీరు పాటించిన విలువలు, సంయమనం కుటుంబంలోని తర్వాతి తరానికి కూడా వెలుగు చూపే దీపస్తంభంగా నిలుస్తాయి.`,
        ta: `நீங்கள் காத்த நற்பண்புகளும் அமைதியான ஆளுமையும் குடும்பத்தின் அடுத்த தலைமுறைக்கும் வழிகாட்டும் கலங்கரை விளக்கமாகும்.`,
        en: `Steady emotional freedom by ${nowYear + 4} turns your lived discipline into quiet inspiration for everyone watching.`,
      },
      24: {
        kn: `ಸಂಕೀರ್ಣ ಉಪದೇಶಗಳಿಗಿಂತ ಪ್ರತಿದಿನ ತಪ್ಪದೆ ಪಾಲಿಸುವ ಸಣ್ಣ ಆಚರಣೆಯೇ ಮನಸ್ಸಿನ ತರಂಗವನ್ನು ನಿಶ್ಚಲಗೊಳಿಸುತ್ತದೆ.`,
        mr: `मोठ्या क्लिष्ट नियमांपेक्षा दररोज न चुकता पाळलेली छोटीशी सवयच मनाची लय शांत व स्थिर ठेवते.`,
        hi: `जटिल नियमों के बजाय प्रतिदिन बिना टूटे निभाई गई एक छोटी शांत आदत ही भीतर की ऊर्जा को अटल बनाती है।`,
        te: `కఠిన నియమాల కంటే ప్రతిరోజూ తప్పకుండా పాటించే చిన్న నియమమే మనసును స్థిరంగా, ఆనందంగా ఉంచుతుంది.`,
        ta: `சிக்கலான விதிகளை விட தினமும் தவறாமல் கடைப்பிடிக்கும் சிறிய அமைதிப் பழக்கமே மன அலைகளை நிலைநிறுத்தும்.`,
        en: `Short unbreakable daily rituals quietly outperform occasional dramatic intensity across every season ahead.`,
      },
      25: {
        kn: `${moonRashiName} ಮನಃಶಾಂತಿ ಹಾಗೂ ${nakshatraName} ದಿವ್ಯ ತೇಜಸ್ಸು ಈ ಅಂತಿಮ ಹಂತದಲ್ಲಿ ನಿಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆತ್ಮಬಲದ ಶಿಖರದಲ್ಲಿಡುತ್ತವೆ.`,
        mr: `${moonRashiName} मनाची शांतता आणि ${nakshatraName} चा दिव्य प्रकाश या अंतिम टप्प्यात तुमच्या संपूर्ण परिवाराला आत्मबलाच्या शिखरावर ठेवतो.`,
        hi: `${moonRashiName} की मानसिक शांति और ${nakshatraName} का दिव्य तेज इस समापन चरण में आपके परिवार को आत्मविश्वास के शिखर पर स्थापित करते हैं।`,
        te: `${moonRashiName} మనశ్శాంతి మరియు ${nakshatraName} దివ్య కాంతి ఈ తుది ఘట్టంలో మీ కుటుంబాన్ని అజేయ ఆత్మవిశ్వాసంతో నిలుపుతాయి.`,
        ta: `${moonRashiName} மன அமைதியும் ${nakshatraName} அருளொளியும் இந்த நிறைவுக் கட்டத்தில் உங்கள் குடும்பத்தைத் தன்னம்பிக்கை உச்சத்தில் நிறுத்துகின்றன.`,
        en: `Emotional steadiness (${moonRashiName}) and innate star radiance (${nakshatraName}) unite cleanly to carry your household boldly forward.`,
      },
    };
    return pick6(mapP2[chNum] || mapP2[1], lang);
  };

  const buildUniqueExtP3 = (): string => {
    if (chNum === 23 || chNum === 25) return "";
    if (isChildOrInfant && (chNum === 12 || chNum === 13 || chNum === 14)) {
      const childP3: Record<number, Record<SixLang, string>> = {
        12: {
          kn: `ಮಗುವಿನ ನೈಸರ್ಗಿಕ ಕುತೂಹಲವನ್ನು ಹಾಡು-ಕಥೆಗಳ ಮೂಲಕ ಪೋಷಿಸಿದರೆ ಕಲಿಕೆಯು ಆಟದಷ್ಟೇ ಸಂತೋಷಕರವಾಗುತ್ತದೆ.`,
          mr: `बाळाची नैसर्गिक जिज्ञासा गोष्टी आणि गाण्यांमधून जोपासली की शिक्षण खेळासारखे आनंददायी बनते.`,
          hi: `बच्चे की स्वाभाविक जिज्ञासा को कहानियों और गीतों से संवारने पर सीखना खेल जितना सुखद बन जाता है।`,
          te: `చిన్నారి ఆసక్తిని కథలు, పాటల ద్వారా ప్రోత్సహిస్తే చదువు ఆటలాగే ఆనందంగా మారుతుంది.`,
          ta: `குழந்தையின் ஆர்வத்தைக் கதைகள், பாடல்கள் மூலம் ஊக்கப்படுத்தினால் கல்வி விளையாட்டைப் போல் இனிமையாகும்.`,
          en: `Keeping learning playful turns natural curiosity into lifelong confidence with zero strain.`,
        },
        13: {
          kn: `ಮಗುವಿನ ಹೆಸರಿನಲ್ಲಿ ಪ್ರಾರಂಭಿಸುವ ನಿಯಮಿತ ಶೈಕ್ಷಣಿಕ ಉಳಿತಾಯವೇ ಕುಟುಂಬದ ಭವಿಷ್ಯಕ್ಕೆ ದೊಡ್ಡ ಆಧಾರಸ್ತಂಭ.`,
          mr: `मुलाच्या नावाने सुरू केलेली शांत शैक्षणिक बचत पुढे कुटुंबाची सर्वात भक्कम ठेव ठरते.`,
          hi: `बालक के भविष्य हेतु प्रारंभ की गई नियमित शैक्षणिक बचत पूरे परिवार का सुदृढ़ संबल बनती है।`,
          te: `చిన్నారి పేరుతో ప్రారంభించే క్రమమైన విద్యా పొదుపే కుటుంబ భవిష్యత్తుకు బలమైన పునాది.`,
          ta: `குழந்தையின் பெயரில் தொடங்கும் முறையான கல்விச் சேமிப்பே குடும்ப எதிர்காலத்திற்கு வலிமையான தூண்.`,
          en: `Quiet, consistent education savings set aside peacefully today anchor bright tomorrows cleanly.`,
        },
        14: {
          kn: `ಮನೆಯ ಪ್ರೀತಿ ಮತ್ತು ನಿಧಾನದ ಮಾತುಗಳೇ ಮಗುವಿನ ಹೃದಯದಲ್ಲಿ ಜೀವನಪರ್ಯಂತ ಉಳಿಯುವ ಬೆಚ್ಚಗಿನ ನೆನಪುಗಳು.`,
          mr: `घरातील प्रेम आणि शांत संवाद हीच मुलाच्या मनात आयुष्यभर टिकणारी सर्वात गोड साठवण असते.`,
          hi: `घर का स्नेह और शांत संवाद ही बच्चे के हृदय में आजीवन बसने वाली सबसे सुंदर स्मृतियां हैं।`,
          te: `ఇంట్లోని ఆప్యాయత మరియు ప్రశాంతమైన మాటలే చిన్నారి మనసులో జీవితాంతం నిలిచే తీపి జ్ఞాపకాలు.`,
          ta: `வீட்டின் அன்பும் நிதானமான பேச்சுமே குழந்தையின் இதயத்தில் வாழ்நாள் முழுவதும் நிலைக்கும் இனிய நினைவுகள்.`,
          en: `Kind words around the dinner table silently weave unbreakable emotional courage for decades ahead.`,
        },
      };
      return pick6(childP3[chNum], lang);
    }

    const mapP3: Record<number, Record<SixLang, string>> = {
      1: {
        kn: `ಆತುರಕ್ಕೆ ಬದಲಾಗಿ ಶಾಂತ ವೀಕ್ಷಣೆಗೆ ಜಾಗ ಕೊಟ್ಟರೆ, ಈ ಕ್ಷಣದ ಸನ್ನಿವೇಶ ತಾನಾಗಿಯೇ ನಿಮ್ಮ ಪರವಾಗಿ ನಿಲ್ಲುತ್ತದೆ.`,
        mr: `घाई करण्याऐवजी शांत निरीक्षणाची सवय ठेवल्यास आत्ताची परिस्थिती आपोआप तुमच्या बाजूने झुकते.`,
        hi: `उतावलेपन की जगह शांत अवलोकन चुनते ही वर्तमान परिस्थिति स्वतः आपके पक्ष में ढलती चली जाती है।`,
        te: `తొందరపాటు కంటే ప్రశాంతమైన పరిశీలనకు ప్రాధాన్యమిస్తే, ప్రస్తుత పరిస్థితి అదే మీకు అనుకూలంగా మారుతుంది.`,
        ta: `அவசரப்படுவதற்குப் பதிலாக அமைதியான கவனத்தைக் கையாண்டால், தற்போதைய சூழல் தானாக உங்கள் பக்கம் திரும்பும்.`,
        en: `Choosing quiet observation over hasty reaction shifts the entire emotional balance quietly back to you.`,
      },
      2: {
        kn: `ನಿಮ್ಮ ಸ್ವಂತ ಸಮಯಕ್ಕೆ ಸ್ಪಷ್ಟ ಮರ್ಯಾದೆ ನೀಡಿದ ದಿನವೇ ಇತರರು ಸಹ ನಿಮ್ಮ ಶ್ರಮವನ್ನು ಹಗುರವಾಗಿ ಕಾಣುವುದು ನಿಲ್ಲುತ್ತದೆ.`,
        mr: `तुम्ही स्वतःच्या वेळेचा सन्मान ठेवाल त्या दिवसापासून लोक तुमचे कष्ट गृहीत धरणे बंद करतील.`,
        hi: `जिस दिन आप स्वयं अपने समय का सम्मान करने लगेंगे, उसी दिन से लोग आपके परिश्रम को हल्के में लेना बंद कर देंगे।`,
        te: `మీ సమయాన్ని మీరు గౌరవించడం మొదలుపెట్టిన రోజే ఇతరులు కూడా మీ శ్రమను తేలికగా తీసుకోవడం ఆపేస్తారు.`,
        ta: `உங்கள் நேரத்தை நீங்கள் மதிக்கத் தொடங்கும் நாளிலிருந்து மற்றவர்களும் உங்கள் உழைப்பைச் சாதாரணமாக நினைப்பதை நிறுத்துவார்கள்.`,
        en: `Fair boundaries protect love from turning into silent exhaustion—respecting yourself teaches others how to value you.`,
      },
      3: {
        kn: `ಹಿಂದಿನ ಎರಡು ವರ್ಷಗಳ ತೀಕ್ಷ್ಣ ಅನುಭವವೇ ಇನ್ನು ಮುಂದೆ ಎದುರಾಗುವ ಪ್ರತಿಯೊಂದು ದೊಡ್ಡ ಹೆಜ್ಜೆಗೂ ನಿಮ್ಮ ದಿಕ್ಸೂಚಿಯಾಗಿದೆ.`,
        mr: `मागील दोन वर्षांचा अचूक अनुभवच यापुढच्या प्रत्येक मोठ्या पावलासाठी तुमचे सर्वात सुरक्षित मार्गदर्शन आहे.`,
        hi: `बीते दो वर्षों की यह व्यावहारिक कसौटी ही अब आगे हर बड़े कदम पर आपका सबसे सटीक मार्गदर्शक बन चुकी है।`,
        te: `గత రెండేళ్ళ కఠిన అనుభవమే ఇకపై మీరు వేసే ప్రతి పెద్ద అడుగుకూ అత్యంత సురక్షితమైన దిక్సూచిగా మారింది.`,
        ta: `கடந்த இரண்டு ஆண்டுகளின் தெளிவான அனுபவமே இனி நீங்கள் எடுக்கும் ஒவ்வொரு பெரிய முயற்சிக்கும் வழிகாட்டியாகும்.`,
        en: `What tested you recently now guards every upcoming negotiation with sharper intuition than books can teach.`,
      },
      4: {
        kn: `ಅಂತಿಮ ಸಣ್ಣ ವಿವರವನ್ನು ಸಮಾಧಾನದಿಂದ ಪರೀಕ್ಷಿಸುವ ಅಭ್ಯಾಸ ಬೆಳೆಸಿಕೊಂಡರೆ, ವಿಳಂಬವೆಲ್ಲಾ ಸುಲಭ ಯಶಸ್ಸಾಗಿ ಮಾರ್ಪಡುತ್ತದೆ.`,
        mr: `शेवटचा छोटा तपशील शांतपणे तपासण्याची सवय ठेवल्यास प्रत्येक विलंब थेट यशात रूपांतरित होतो.`,
        hi: `अंतिम छोटे बिंदु को धैर्यपूर्वक जांचने की आदत डालते ही हर अनावश्यक देरी स्थायी सफलता में बदलने लगती है।`,
        te: `చివరి చిన్న వివరాలను ప్రశాంతంగా సరిచూసుకునే అలవాటు చేసుకుంటే, ప్రతి ఆలస్యం సులభ విజయంగా మారుతుంది.`,
        ta: `கடைசிச் சிறிய விவரத்தை அமைதியாகச் சரிபார்க்கும் பழக்கத்தை வளர்த்தால் தாமதங்கள் அனைத்தும் வெற்றியாக மாறும்.`,
        en: `Pausing to verify the final five percent calmly turns frustrating delays into airtight long-term protection.`,
      },
      5: {
        kn: `ಹೊರಗಿನ ಒತ್ತಡಕ್ಕಿಂತ ಒಳಗಿನ ನೈಜ ಸಮತೋಲನಕ್ಕೆ ಮೊದಲ ಆದ್ಯತೆ ಕೊಡುವುದೇ ನಿಮ್ಮ ವ್ಯಕ್ತಿತ್ವದ ನಿಜವಾದ ಬಲ.`,
        mr: `बाहेरील अपेक्षांच्या गडबडीपेक्षा स्वतःचा शांत समतोल सांभाळणे हीच तुमच्या व्यक्तिमत्त्वाची खरी शक्ती आहे.`,
        hi: `बाहरी शोर की अपेक्षा भीतर के शांत संतुलन को प्राथमिकता देना ही आपके व्यक्तित्व की सबसे बड़ी पूंजी है।`,
        te: `బయటి ఒత్తిడుల కంటే లోపలి ప్రశాంత సమతుల్యతకు విలువ ఇవ్వడమే మీ వ్యక్తిత్వంలోని నిజమైన బలం.`,
        ta: `வெளிப்புற அழுத்தங்களை விட உள்ளத்தின் சமநிலைக்கு முன்னுரிமை அளிப்பதே உங்கள் ஆளுமையின் உண்மையான வலிமையாகும்.`,
        en: `Protecting internal equilibrium before answering external demands unlocks the calm sharpness behind your finest choices.`,
      },
      6: {
        kn: `ಅತಿಯಾದ ವೇಗಕ್ಕಿಂತ ನಿಮ್ಮ ಗ್ರಹಗತಿಗೆ ಹೊಂದುವ ಸಮಯದಲ್ಲಿ ಹೆಜ್ಜೆ ಹಾಕಿದರೆ ಕಡಿಮೆ ಆಯಾಸದಲ್ಲಿ ದೊಡ್ಡ ಲಾಭ ದೊರೆಯುತ್ತದೆ.`,
        mr: `अतिघाई टाळून अनुकूल वेळेच्या सुसंगतीत पाऊल टाकल्यास कमी श्रमात मोठा व टिकाऊ लाभ मिळतो.`,
        hi: `अंधी दौड़ की जगह अनुकूल घड़ी के साथ कदम मिलाने पर कम थकान में अधिक स्पष्ट और स्थायी परिणाम प्राप्त होते हैं।`,
        te: `హడావిడి పడకుండా అనుకూల సమయంలో నిర్ణయాలు తీసుకుంటే తక్కువ శ్రమతోనే పెద్ద లాభం చేకూరుతుంది.`,
        ta: `அதிக வேகத்தை விட உகந்த நேரத்துடன் இணைந்து செயல்படும்போது குறைந்த களைப்பில் பெரிய பலன் கிடைக்கும்.`,
        en: `Pairing clean timing with calm preparation effortlessly outperforms frantic hours pushed on low-tide windows.`,
      },
      7: {
        kn: `ನಡೆಯುತ್ತಿರುವ ಅವಧಿಯ ಪ್ರತಿಯೊಂದು ತಿಂಗಳನ್ನೂ ಸಣ್ಣ ಗುರಿಗಳಾಗಿ ವಿಂಗಡಿಸಿ ಮುನ್ನಡೆದರೆ ನಿಶ್ಚಿತ ಪ್ರಗತಿ ಸಾಧಿಸುತ್ತೀರಿ.`,
        mr: `सध्याच्या कालखंडातील प्रत्येक महिन्याचे छोटे टप्पे ठरवून पुढे गेल्यास निश्चित व ठोस यश मिळते.`,
        hi: `वर्तमान दशा-अवधि के प्रत्येक माह को छोटे व्यावहारिक लक्ष्यों में बांटकर चलने से प्रगति पूर्णतः निश्चित हो जाती है।`,
        te: `నడుస్తున్న కాలంలోని ప్రతి నెలను చిన్న లక్ష్యాలుగా విభజించి ముందుకు సాగితే ఖచ్చితమైన అభివృద్ధి సాధిస్తారు.`,
        ta: `நடப்பு காலத்தின் ஒவ்வொரு மாதத்தையும் சிறிய இலக்குகளாகப் பிரித்து முன்னேறினால் உறுதியான வளர்ச்சி கிட்டும்.`,
        en: `Breaking your active cycle into calm thirty-day milestones converts complex planetary shifts into dependable weekly wins.`,
      },
      8: {
        kn: `ತಾಳ್ಮೆ ಮತ್ತು ನಿಯಮಿತ ಪರಿಶ್ರಮವನ್ನು ಕೈಬಿಡದಿದ್ದರೆ ಮುಂಬರುವ ವರ್ಷಗಳಲ್ಲಿ ಯಾರೂ ಅಲ್ಲಾಡಿಸಲಾಗದ ಸ್ಥಾನ ನಿಮ್ಮದಾಗುತ್ತದೆ.`,
        mr: `संयम आणि सातत्यपूर्ण परिश्रम न सोडल्यास पुढच्या वर्षांत कोणीही हलवू न शकणारे स्थान तुम्ही मिळवाल.`,
        hi: `धैर्य और नियमित कर्मठता बनाए रखने पर आने वाले वर्षों में ऐसा अटल स्थान प्राप्त होता है जिसे कोई हिला नहीं सकता।`,
        te: `సహనం మరియు క్రమమైన శ్రమను వదలకపోతే రాబోయే సంవత్సరాల్లో ఎవరూ కదిలించలేని ఉన్నత స్థానం మీకు దక్కుతుంది.`,
        ta: `பொறுமையையும் சீரான உழைப்பையும் கைவிடாவிட்டால் வரும் ஆண்டுகளில் யாராலும் அசைக்க முடியாத உயர்வு உங்களுடையதாகும்.`,
        en: `Unhurried consistency builds credibility that shortcuts never match—stay faithful to steady craft and trust the pace.`,
      },
      9: {
        kn: `ಶುಭ ಸಲಹೆ ಹಾಗೂ ಹೊಸ ಜ್ಞಾನಕ್ಕೆ ಮನಸ್ಸು ತೆರೆದಷ್ಟು ಈ ಅನುಕೂಲಕರ ಗ್ರಹಸಂಚಾರ ನಿಮಗೆ ದ್ವಿಗುಣ ಲಾಭ ತರುತ್ತದೆ.`,
        mr: `चांगल्या सल्ल्यासाठी आणि नवीन ज्ञानासाठी मन खुले ठेवताच हे अनुकूल भ्रमण तुम्हाला दुप्पट फायदा देऊन जाते.`,
        hi: `शुभ परामर्श और नए ज्ञान के लिए मन खुला रखते ही यह बृहस्पति-गोचर आपको दोगुना लाभ प्रदान करता है।`,
        te: `మంచి సలహాలు మరియు కొత్త విషయాల పట్ల ఆసక్తిని పెంచుకున్న కొద్దీ ఈ శుభ సమయం మీకు రెట్టింపు మేలు చేస్తుంది.`,
        ta: `நல்ல ஆலோசனைகளுக்கும் புதிய கல்விக்கும் மனதைத் திறந்து வைக்கும்போது இந்தக் குரு காலம் இரட்டிப்பு நன்மை தரும்.`,
        en: `Remaining teachable and welcoming worthy mentors turns a pleasant transit window into a lifelong upward launchpad.`,
      },
      10: {
        kn: `ಕಾಗದದ ಮೇಲಿನ ಸ್ಪಷ್ಟ ದಾಖಲೆ ಮತ್ತು ನೈಜ ಸತ್ಯದ ಮೇಲಷ್ಟೇ ಭರವಸೆ ಇಟ್ಟರೆ ಯಾವುದೇ ಭ್ರಮೆ ನಿಮ್ಮನ್ನು ದಾರಿ ತಪ್ಪಿಸಲಾರದು.`,
        mr: `कागदपत्रांवरील लेखी स्पष्टता आणि प्रत्यक्ष वास्तवावर विश्वास ठेवल्यास कोणताही भ्रम तुम्हाला फसवू शकणार नाही.`,
        hi: `दस्तावेज़ी स्पष्टता और प्रत्यक्ष तथ्यों पर आधारित निर्णय लेने पर कोई भी छलावा आपकी राह नहीं रोक सकता।`,
        te: `ఖచ్చితమైన పత్రాలు మరియు నిజమైన వాస్తవాల ఆధారంగా నిర్ణయాలు తీసుకుంటే ఏ భ్రమా మిమ్మల్ని తప్పుదారి పట్టించలేదు.`,
        ta: `தெளிவான ஆவணங்கள் மற்றும் நேரடி உண்மைகளின் அடிப்படையில் முடிவெடுத்தால் எந்த மாயையும் உங்களைத் திசைதிருப்ப முடியாது.`,
        en: `Testing bright promises against concrete evidence keeps every ambition grounded and protects peace from sudden hype.`,
      },
      11: {
        kn: `ನಿಮ್ಮೊಳಗಿನ ಸಕಾರಾತ್ಮಕ ನಾಯಕತ್ವವನ್ನು ಸಂದರ್ಭ ಬಂದಾಗ ಧೈರ್ಯದಿಂದ ಬಳಸಿದರೆ, ಗೌರವವು ತಾನಾಗಿಯೇ ನಿಮ್ಮನ್ನು ಹುಡುಕಿ ಬರುತ್ತದೆ.`,
        mr: `योग्य वेळी तुमच्यातील सकारात्मक नेतृत्वाची धुरा धाडसाने सांभाळली की मानसन्मान आपोआप तुमच्याकडे चालून येतो.`,
        hi: `अवसर आने पर अपने भीतर के सकारात्मक नेतृत्व को निसंकोच आगे लाने पर प्रतिष्ठा स्वयं आपके चरण चूमती है।`,
        te: `సమయం వచ్చినప్పుడు మీలోని సహజ నాయకత్వాన్ని ధైర్యంగా చూపిస్తే, గౌరవం మరియు గుర్తింపు వాటంతట అవే మీ వద్దకు వస్తాయి.`,
        ta: `சரியான தருணத்தில் உங்கள் தலைமைப் பண்பைத் தயக்கமின்றி வெளிப்படுத்தினால் பெருமையும் மதிப்பும் தானாகத் தேடி வரும்.`,
        en: `Stepping cleanly onto the stage when real responsibility calls lets your dormant royal strengths shine effortlessly.`,
      },
      12: {
        kn: `ನಿಮ್ಮ ದುಡಿಮೆಯ ಮೌಲ್ಯವನ್ನು ನೀವೇ ಗೌರವಿಸಿದ ಕ್ಷಣದಿಂದ, ಕೆಲಸದ ಸ್ಥಳ ಅಥವಾ ವ್ಯವಹಾರದಲ್ಲಿ ಉತ್ತಮ ಸ್ಥಾನಮಾನ ತೆರೆದುಕೊಳ್ಳುತ್ತದೆ.`,
        mr: `तुमच्या कामाच्या दर्जाला तुम्हीच योग्य मान दिल्यापासून कार्यक्षेत्रात नवी पदे व अधिकार खुले होतात.`,
        hi: `जिस क्षण आप स्वयं अपने काम के वास्तविक मूल्य का सम्मान करते हैं, कार्यस्थल में उन्नति के नए द्वार खुलने लगते हैं।`,
        te: `మీ శ్రమ విలువను మీరే గుర్తించి గౌరవించిన క్షణం నుండి వృత్తి వ్యాపారాల్లో ఉన్నత అవకాశాలు తలుపు తడతాయి.`,
        ta: `உங்கள் உழைப்பின் மதிப்பை நீங்களே உயர்த்திப் பிடிக்கும் நொடியிலிருந்து தொழில் துறையில் பெரிய அங்கீகாரம் கிடைக்கும்.`,
        en: `Aligning your voice with real outcomes converts unseen reliability into visible authority and fairer rewards.`,
      },
      13: {
        kn: `ತಿಂಗಳ ಮೊದಲ ದಿನವೇ ಉಳಿತಾಯವನ್ನು ಪ್ರತ್ಯೇಕಿಸುವ ಸಣ್ಣ ಅಭ್ಯಾಸವೇ ವರ್ಷಗಳಲ್ಲಿ ದೊಡ್ಡ ಆರ್ಥಿಕ ನೆಮ್ಮದಿಯನ್ನು ಕಟ್ಟಿಕೊಡುತ್ತದೆ.`,
        mr: `महिन्याच्या पहिल्याच दिवशी बचत वेगळी काढण्याची छोटी सवय काही वर्षांत मोठे आर्थिक स्थैर्य उभारते.`,
        hi: `माह के आरंभ में ही निश्चित बचत अलग रखने की सरल आदत कुछ वर्षों में मजबूत आर्थिक सुरक्षा खड़ी कर देती है।`,
        te: `నెల ప్రారంభంలోనే పొదుపును పక్కన పెట్టే చిన్న నియమం కొన్ని ఏళ్ళలో పెద్ద ఆర్థిక భరోసాను నిర్మిస్తుంది.`,
        ta: `மாதத்தின் முதல் நாளிலேயே சேமிப்பைத் தனியாக ஒதுக்கும் பழக்கம் சில ஆண்டுகளில் அசைக்க முடியாத பொருளாதாரப் பலத்தைத் தரும்.`,
        en: `Protecting your savings margin before discretionary spending replaces lingering money worry with durable household wealth.`,
      },
      14: {
        kn: `ಸಣ್ಣ ತಪ್ಪು ತಿಳುವಳಿಕೆಯನ್ನು ಅಂದೇ ಪ್ರೀತಿಯಿಂದ ಬಗೆಹರಿಸಿಕೊಂಡರೆ, ಆತ್ಮೀಯ ಸಂಬಂಧಗಳಲ್ಲಿ ವಿಶ್ವಾಸ ಇನ್ನೂ ಆಳವಾಗಿ ಬೇರೂರುತ್ತದೆ.`,
        mr: `लहानसा गैरसमज त्याच दिवशी प्रेमाने मिटवून घेतल्यास जवळच्या नात्यातील विश्वास आणखी घट्ट होत जातो.`,
        hi: `छोटी गलतफहमी को उसी दिन स्नेह से सुलझा लेने पर निकट संबंधों की डोर जीवन भर के लिए मजबूत हो जाती है।`,
        te: `చిన్న అపార్థాలను ఆ రోజే ప్రేమగా మాట్లాడి పరిష్కరించుకుంటే ఆత్మీయ బంధాల్లో నమ్మకం ఇంకా బలపడుతుంది.`,
        ta: `சிறிய மனக்கசப்பை அன்றே அன்பாகப் பேசித் தீர்த்துக்கொண்டால் நெருங்கிய உறவுகளில் நம்பிக்கை ஆழமாக வேரூன்றும்.`,
        en: `Choosing candid warmth today clears unspoken walls quickly and deepens trust across every quiet season ahead.`,
      },
      15: {
        kn: `ಮನಸ್ಸಿಗೆ ಆನಂದ ತರುವ ಸೃಜನಶೀಲ ಚಟುವಟಿಕೆಯೇ ನಿಮ್ಮ ಬದುಕಿನ ಉತ್ಸಾಹವನ್ನು ಸದಾ ಹಸಿರಾಗಿಡುವ ನಿಜವಾದ ರಸಾಯನವಾಗಿದೆ.`,
        mr: `मनाला प्रसन्न ठेवणाऱ्या सृजनशील छंदाची जोड दिल्यास आयुष्याचा उत्साह नेहमी टवटवीत राहतो.`,
        hi: `मन को प्रफुल्लित रखने वाली रचनात्मक अभिरुचि से जीवन का उत्साह हर अवस्था में तरोताज़ा बना रहता है।`,
        te: `మనసుకు సంతోషాన్నిచ్చే సృజనాత్మక వ్యాపకాన్ని కొనసాగించడం వల్ల జీవితంపై ఉత్సాహం ఎప్పుడూ తాజాగా ఉంటుంది.`,
        ta: `மனதிற்கு மகிழ்ச்சி தரும் படைப்பாற்றல் செயல்கள் வாழ்வின் உற்சாகத்தை எப்போதும் பசுமையாக வைத்திருக்கும்.`,
        en: `Making dedicated room for joyful creation keeps curiosity vibrant and infuses fresh warmth into ordinary routines.`,
      },
      16: {
        kn: `ಪ್ರತಿ ಗಂಟೆಗೂ ಸ್ವಲ್ಪ ವಿಶ್ರಾಂತಿ ಮತ್ತು ಶುದ್ಧ ಉಸಿರಾಟಕ್ಕೆ ಸಮಯ ಕೊಟ್ಟರೆ ನಿಮ್ಮ ದೈಹಿಕ ಶಕ್ತಿ ದೀರ್ಘಕಾಲ ತಾರುಣ್ಯದಿಂದಿರುತ್ತದೆ.`,
        mr: `दर तासाला दोन मिनिटे शांत श्वास व थोडा विसावा घेतल्यास तुमचा शारीरिक जोम दीर्घकाळ टिकून राहतो.`,
        hi: `काम के बीच कुछ मिनट शांत श्वास और विश्राम को स्थान देने से शारीरिक स्फूर्ति एवं ऊर्जा दीर्घकाल तक बनी रहती है।`,
        te: `పని మధ్యలో కాస్త ప్రశాంత శ్వాస మరియు విశ్రాంతి తీసుకోవడం వల్ల మీ శారీరక బలం ఎంతో కాలం ఉత్సాహంగా ఉంటుంది.`,
        ta: `பணிக்கு நடுவே சிறிது ஓய்வும் அமைதியான சுவாசமும் எடுத்துக்கொண்டால் உங்கள் உடல் ஆற்றல் நீண்ட காலம் குறையாது.`,
        en: `Honoring simple hydration, posture breaks, and serene evening shutdown protects steady energy through busy months.`,
      },
      17: {
        kn: `ಈ ತ್ರೈಮಾಸಿಕದ ಪ್ರತಿಯೊಂದು ಸಣ್ಣ ಗೆಲುವನ್ನೂ ಗಮನಿಸಿ ಮುಂದುವರಿದರೆ, ನಿರೀಕ್ಷೆಗಿಂತ ಬೇಗ ದೊಡ್ಡ ತಿರುವು ಕೈಸೇರುತ್ತದೆ.`,
        mr: `या तिमाहीतील प्रत्येक छोट्या यशाची नोंद ठेवून पुढे गेल्यास अपेक्षेपेक्षा लवकर मोठे वळण मिळते.`,
        hi: `इस तिमाही की प्रत्येक छोटी उपलब्धि को संजोकर चलने पर अपेक्षित बड़ा परिवर्तन समय से पहले ही घटित हो जाता है।`,
        te: `ఈ మూడు నెలల్లో వచ్చే ప్రతి చిన్న విజయాన్ని సరిగ్గా వినియోగించుకుంటే, ఊహించిన దానికంటే ముందే పెద్ద మార్పు కనిపిస్తుంది.`,
        ta: `இந்தக் காலாண்டின் ஒவ்வொரு சிறிய வெற்றியையும் சரியாகப் பயன்படுத்தினால் எதிர்பார்த்ததை விட விரைவில் பெரிய திருப்பம் நிகழும்.`,
        en: `Stay responsive inside the next ninety days—timely replies and calm preparation harvest quick breakthroughs cleanly.`,
      },
      18: {
        kn: `ಮಧ್ಯಂತರದ ಈ ಅವಧಿಯಲ್ಲಿ ಧೈರ್ಯ ಮತ್ತು ವಿವೇಚನೆ ಎರಡನ್ನೂ ಜೊತೆಯಾಗಿ ಇಟ್ಟರೆ ಬೃಗು ಬಿಂದುವಿನ ಶುಭ ಫಲ ಪೂರ್ಣವಾಗಿ ದೊರೆಯುತ್ತದೆ.`,
        mr: `वर्षाच्या मध्यावर धाडस व समतोल एकत्र ठेवल्यास भृगु बिंदूचे शुभ फळ पूर्ण क्षमतेने मिळून जाते.`,
        hi: `मध्यांतर के इस चरण में साहस एवं विवेक का संतुलन रखने पर भृगु बिंदु के शुभ फल पूर्ण रूप से प्राप्त होते हैं।`,
        te: `సంవత్సర మధ్య భాగంలో ధైర్యం మరియు వివేకం రెండింటినీ జతచేస్తే భృగు బిందువు యొక్క శుభ ఫలితం సంపూర్ణంగా లభిస్తుంది.`,
        ta: `ஆண்டின் நடுப்பகுதியில் துணிச்சலையும் விவேகத்தையும் இணைத்தால் பிருகு பிந்துவின் முழு நற்பலனும் நிச்சயம் கிடைக்கும்.`,
        en: `Welcoming this mid-year threshold with calm readiness converts hidden patience into visible career and family relief.`,
      },
      19: {
        kn: `ಮೊದಲ ವರ್ಷದಲ್ಲೇ ಶಿಸ್ತಿನ ಅಡಿಪಾಯ ಗಟ್ಟಿಯಾದರೆ ಮುಂದಿನ ನಾಲ್ಕು ವರ್ಷಗಳ ಪಯಣ ಹಗುರವಾಗಿ ಸಾಗುತ್ತದೆ.`,
        mr: `पहिल्याच वर्षी कामाचा व वेळेचा पाया पक्का झाला तर पुढील चार वर्षांचा प्रवास अत्यंत सहज होतो.`,
        hi: `पहले वर्ष में ही दिनचर्या और समय की नींव पक्की हो जाने से आगे के चार वर्षों की यात्रा स्वतः सुगम हो जाती है।`,
        te: `మొదటి ఏడాదే క్రమశిక్షణతో కూడిన పునాది గట్టిపడితే రాబోయే నాలుగేళ్ళ ప్రయాణం ఎంతో సులువుగా సాగుతుంది.`,
        ta: `முதல் ஆண்டிலேயே ஒழுங்கான அடித்தளத்தை அமைத்துக்கொண்டால் அடுத்த நான்கு ஆண்டுப் பயணம் மிக எளிதாக அமையும்.`,
        en: `Laying clean foundations during Year 1 eliminates silent friction before larger waves arrive across subsequent years.`,
      },
      20: {
        kn: `ಎರಡನೇ ವರ್ಷದಲ್ಲಿ ಸಿಗುವ ನೂತನ ಪರಿಚಯಗಳು ಹಾಗೂ ವೇದಿಕೆಗಳನ್ನು ನಮ್ರತೆಯಿಂದ ಸ್ವೀಕರಿಸಿದರೆ ಕೀರ್ತಿ ಸ್ಥಿರವಾಗುತ್ತದೆ.`,
        mr: `दुसऱ्या वर्षी मिळणारे नवे संपर्क आणि मोठ्या जबाबदाऱ्या नम्रपणे स्वीकारल्यास यश चिरस्थायी होते.`,
        hi: `दूसरे वर्ष में मिलने वाले नए संपर्कों और बड़े मंच को विनम्रता से अपनाने पर प्रतिष्ठा स्थायी बनती है।`,
        te: `రెండవ సంవత్సరంలో లభించే కొత్త అవకాశాలు మరియు పరిచయాలను వినయంతో స్వీకరిస్తే కీర్తి స్థిరపడుతుంది.`,
        ta: `இரண்டாம் ஆண்டில் கிடைக்கும் புதிய அறிமுகங்களையும் மேடைகளையும் பணிவுடன் ஏற்றால் புகழ் நிலையாகும்.`,
        en: `Stepping boldly into Year 2's wider arena while keeping promises crisp turns visibility into enduring reputation.`,
      },
      21: {
        kn: `ಸಂಪತ್ತು ಹಾಗೂ ಕೌಟುಂಬಿಕ ಸಂತೋಷ ಒಟ್ಟಿಗೆ ಸಾಗುವ ಈ ಘಟ್ಟದಲ್ಲಿ ತಾಳ್ಮೆಯ ಹಣಕಾಸು ನಿರ್ವಹಣೆ ವೈಭವವನ್ನು ಉಳಿಸುತ್ತದೆ.`,
        mr: `संपत्ती आणि घरचा आनंद एकत्र बहरण्याच्या या टप्प्यात संतुलित आर्थिक विचार वैभव अखंड ठेवतो.`,
        hi: `समृद्धि और पारिवारिक उत्सव के इस चरण में संतुलित आर्थिक योजना प्राप्त वैभव को चिरस्थायी बनाती है।`,
        te: `ఐశ్వర్యం మరియు కుటుంబ ఆనందం కలిసే ఈ ఘట్టంలో జాగ్రత్తగా వేసే ఆర్థిక ప్రణాళిక వైభవాన్ని నిలుపుతుంది.`,
        ta: `செல்வமும் குடும்ப மகிழ்ச்சியும் இணையும் இக்கட்டத்தில் நிதானமான நிதித் திட்டமிடல் உயர்வை நிலைநிறுத்தும்.`,
        en: `Balancing celebratory generosity with sensible reserves anchors golden Year 3–4 prosperity effortlessly.`,
      },
      22: {
        kn: `ಐದನೇ ವರ್ಷದ ಕೊನೆಗೆ ನೀವು ಇತರರಿಗೂ ಧೈರ್ಯ ತುಂಬುವ ಆದರ್ಶ ವ್ಯಕ್ತಿಯಾಗಿ ನೆಮ್ಮದಿಯಿಂದ ಬಾಳುವ ಯೋಗ ಕೂಡಿಬಂದಿದೆ.`,
        mr: `पाचव्या वर्षाअखेरीस तुम्ही इतरांना आधार व प्रेरणा देणारे समाधानी आयुष्य जगत असाल.`,
        hi: `पांचवें वर्ष की परिपक्वता में आप स्वयं शांत रहते हुए अन्य लोगों के लिए भी प्रेरणा और संबल बनेंगे।`,
        te: `ఐదవ ఏడాది ముగిసేసరికి మీరు ఇతరులకు సైతం ధైర్యాన్ని, ఆదర్శాన్ని ఇచ్చే ప్రశాంత స్థితిలో ఉంటారు.`,
        ta: `ஐந்தாம் ஆண்டின் நிறைவில் பிறருக்கும் தைரியமும் வழிகாட்டுதலும் அளிக்கும் அமைதியான உயர் நிலையில் இருப்பீர்கள்.`,
        en: `Arriving at Year 5 in steady health and integrity lets you mentor others from genuine hard-won calm.`,
      },
      24: {
        kn: `ಮನಸ್ಸಿಗೆ ಭಾರ ಅನಿಸಿದಾಗ ಈ ನಾಲ್ಕು ಸರಳ ಸಂಗತಿಗಳಿಗೆ ಮರಳುವುದೇ ಬದುಕನ್ನು ಸುಂದರವಾಗಿಡುವ ನಿತ್ಯ ರಹಸ್ಯವಾಗಿದೆ.`,
        mr: `मन थकल्यावर या चार सोप्या आधारांकडे परत येणे हेच जीवन आनंददायी ठेवण्याचे दैनंदिन गुपित आहे.`,
        hi: `थकान या उलझन के समय इन चार सरल सूत्रों पर लौट आना ही जीवन को सहज व आनंदमय रखने की नित्य कला है।`,
        te: `మనసుకు భారం అనిపించిన ప్రతిసారీ ఈ నాలుగు సులభ అంశాలకు తిరిగి రావడమే జీవితాన్ని అందంగా ఉంచే నిత్య రహస్యం.`,
        ta: `மனம் சோர்வடையும்போதெல்லாம் இந்த நான்கு எளிய பழக்கங்களுக்குத் திரும்புவதே வாழ்வை இனிமையாக வைத்திருக்கும் ரகசியம்.`,
        en: `Returning cheerfully to these four personal anchors turns chaotic weeks back into calm focused momentum.`,
      },
    };
    return pick6(mapP3[chNum] || mapP3[1], lang);
  };

  const extP1 = "";
  const extP2 = buildUniqueExtP2();
  const extP3 = buildUniqueExtP3();

  // Per-chapter visual summary: what is NEAR, what is FAR, focusHouse/focusYearOffset, glanceVerdict!
  const lblNear = pick6({ kn: "ಹತ್ತಿರ (ನಿಮ್ಮ ಕಡೆ ಬರುತ್ತಿದೆ)", mr: "जवळ (हाताशी येत आहे)", hi: "निकट (तेज़ी से पास आ रहा)", te: "దగ్గర (మీ వైపు వస్తున్నది)", ta: "அருகில் (உங்களிடம் வருவது)", en: "Near You Now" }, lang);
  const lblFar = pick6({ kn: "ದೂರ (ಹಿಂದೆ ಸರಿಯುತ್ತಿದೆ)", mr: "दूर (मागे सरत आहे)", hi: "दूर (पीछे छूट रहा है)", te: "దూరం (తొలగిపోతున్నది)", ta: "தொலைவில் (விலகிச் செல்வது)", en: "Fading Behind" }, lang);

  const chapterVisualLookup: Record<number, { near: string; far: string; verdict: string; house?: number; yr?: number }> = {
    1: {
      near: pick6({ kn: `ತಾರಾಬಲ (${n(taraScore)}% — ${taraDayPhrase}) & ಸ್ಪಷ್ಟತೆ`, mr: `ताराबळ ऊर्जा (${n(taraScore)}% — ${taraDayPhrase})`, hi: `ताराबल (${n(taraScore)}% — ${taraDayPhrase}) एवं सूझ`, te: `తారాబలం (${n(taraScore)}% — ${taraDayPhrase})`, ta: `தாராபலன் (${n(taraScore)}% — ${taraDayPhrase})`, en: `Tarabala (${taraScore}% on ${taraWord} — ${taraDayPhrase})` }, lang),
      far: pick6({ kn: "ಹಳೆಯ ಗೊಂದಲ ಮತ್ತು ಮೌನ ಚಿಂತೆ", mr: "जुनी अस्वस्थता व गोंधळ", hi: "पुरानी दुविधा और चिंता", te: "పాత ఆందోళన & గందరగోళం", ta: "பழைய குழப்பம் & தயக்கம்", en: "Silent Confusion & Old Worry" }, lang),
      verdict: `${taraWord} • ${n(taraScore)}%`,
    },
    2: {
      near: pick6({ kn: `${yogiPlanetName} ಗುಪ್ತ ಬೆಂಬಲ`, mr: `${yogiPlanetName} चे गुप्त पाठबळ`, hi: `${yogiPlanetName} का गुप्त संरक्षण`, te: `${yogiPlanetName} రక్షణ బలం`, ta: `${yogiPlanetName} ரகசிய ஆதரவு`, en: `${yogiPlanetName} Silent Support` }, lang),
      far: pick6({ kn: "ನಕಲಿ ನಿರೀಕ್ಷೆಗಳ ಭಾರ", mr: "इतरांच्या अवास्तव अपेक्षा", hi: "अनुचित अपेक्षाओं का बोझ", te: "ఇతరుల భారమైన అంచనాలు", ta: "தேவையற்ற எதிர்பார்ப்பு சுமை", en: "One-Sided Expectations" }, lang),
      verdict: `${yogiPlanetName}`,
    },
    3: {
      near: pick6({ kn: "ಶುದ್ಧ ಅನುಭವ & ಹೊಸ ಆರಂಭ", mr: "परिपक्वता व नवे वळण", hi: "अर्जित विवेक एवं नया आरंभ", te: "అనుభవం & కొత్త దారి", ta: "பக்குவம் & புதிய தொடக்கம்", en: "Seasoned Wisdom & Fresh Reset" }, lang),
      far: pick6({ kn: "ಕಳೆದ ೨೪ ತಿಂಗಳ ಪರೀಕ್ಷೆ", mr: "मागील २४ महिन्यांचा त्रास", hi: "बीते २४ महीनों की परीक्षा", te: "గత 24 నెలల కఠిన పరీక్ష", ta: "கடந்த 24 மாத சோதனை", en: "24-Month Storm Filter" }, lang),
      verdict: pick6({ kn: "೨೪ ತಿಂಗಳ ಪಾಠ ಮುಕ್ತಾಯ", mr: "कसोटी टप्पा मागे", hi: "कठिन चरण समाप्त", te: "పరీక్ష ముగింపు", ta: "சோதனை முடிவு", en: "24-Month Pivot Done" }, lang),
    },
    4: {
      near: pick6({ kn: `${n(maandiHouse)}ನೇ ಭಾವದ ೧% ಕೀಲಿ`, mr: `${n(maandiHouse)}व्या स्थानाची १% किल्ली`, hi: `${n(maandiHouse)}वें भाव की अंतिम १% कुंजी`, te: `${n(maandiHouse)}వ స్థాన 1% తాళం`, ta: `${n(maandiHouse)}-ம் இட 1% திறவுகோல்`, en: `House ${maandiHouse} Final 1% Key` }, lang),
      far: pick6({ kn: "೯೯% ಹಂತದ ಆಕಸ್ಮಿಕ ತಡೆ", mr: "९९% वरील शेवटचा अडथळा", hi: "९९% पर अंतिम मिनट का अवरोध", te: "99% వద్ద ఆగే ఆలస్యం", ta: "99%-ல் வரும் தாமதம்", en: "99% Finish-Line Freeze" }, lang),
      verdict: `${n(maandiHouse)} • ೯೯% -> ೧೦೦%`,
      house: maandiHouse,
    },
    5: {
      near: pick6({ kn: `${dominantElement} ನೈಸರ್ಗಿಕ ಶಕ್ತಿ`, mr: `${dominantElement} मूळ ताकद`, hi: `${dominantElement} मुख्य शक्ति`, te: `${dominantElement} బలం`, ta: `${dominantElement} இயல்பு`, en: `${dominantElement} Core Edge` }, lang),
      far: pick6({ kn: "ಎಲ್ಲವನ್ನೂ ಒಬ್ಬರೇ ಹೊರುವ ಒತ್ತಡ", mr: "एकाकी ताण व घाई", hi: "अकेले सब संभालने का दबाव", te: "ఒంటరిగా మోసే ఒత్తిడి", ta: "தனியாகச் சுமக்கும் அழுத்தம்", en: "Silent Self-Overload" }, lang),
      verdict: `${dominantElement}`,
    },
    6: {
      near: pick6({ kn: `${localizedYogiDay} • ${localizedYogiDirection}`, mr: `${localizedYogiDay} • ${localizedYogiDirection}`, hi: `${localizedYogiDay} • ${localizedYogiDirection}`, te: `${localizedYogiDay} • ${localizedYogiDirection}`, ta: `${localizedYogiDay} • ${localizedYogiDirection}`, en: `${localizedYogiDay} • ${localizedYogiDirection}` }, lang),
      far: pick6({ kn: `${avayogiPlanetName} ಅವಸರದ ತಪ್ಪು`, mr: `${avayogiPlanetName} घाईचा फटका`, hi: `${avayogiPlanetName} जल्दबाजी की भूल`, te: `${avayogiPlanetName} తొందరపాటు`, ta: `${avayogiPlanetName} அவசரத் தவறு`, en: `${avayogiPlanetName} Hasty Traps` }, lang),
      verdict: `${yogiPlanetName} ★`,
      house: peakHouseNum,
    },
    7: {
      near: pick6({ kn: `${currentBhuktiLord} ಅವಕಾಶ (${n(bhuktiEndDate)})`, mr: `${currentBhuktiLord} संधी (${n(bhuktiEndDate)})`, hi: `${currentBhuktiLord} अवसर (${n(bhuktiEndDate)})`, te: `${currentBhuktiLord} అవకాశం (${n(bhuktiEndDate)})`, ta: `${currentBhuktiLord} வாய்ப்பு (${n(bhuktiEndDate)})`, en: `${currentBhuktiLord} Window (${bhuktiEndDate})` }, lang),
      far: pick6({ kn: "ಹಳೆಯ ಅಸಂಬದ್ಧ ದಿನಚರಿ", mr: "जुन्या निष्क्रिय सवयी", hi: "पुरानी निष्क्रिय आदतें", te: "పాత నిరుపయోగ అలవాట్లు", ta: "பழைய செயலற்ற பழக்கங்கள்", en: "Outgrown Routine Loops" }, lang),
      verdict: `${currentMahadasha} • ${currentBhuktiLord}`,
    },
    8: {
      near: pick6({ kn: `೧೦ ವರ್ಷದ ಶಾಶ್ವತ ಅಡಿಪಾಯ`, mr: `१० वर्षांचा भक्कम पाया`, hi: `१० वर्षों की अटल नींव`, te: `10 ఏళ్ల గట్టి పునాది`, ta: `10 ஆண்டு உறுதியான அடித்தளம்`, en: `10-Year Solid Foundation` }, lang),
      far: pick6({ kn: "ಸ್ವಾರ್ಥ ಸಂಬಂಧ & ಸುಲಭ ದಾರಿ", mr: "तात्पुरते शॉर्टकट व दिखावा", hi: "अस्थायी सहारे और शॉर्टकट", te: "తాత్కాలిక షార్ట్‌కట్‌లు", ta: "போலி ஆதரவும் குறுக்கு வழியும்", en: "Flimsy Shortcuts & Fake Allies" }, lang),
      verdict: `${shaniTransitRashi}`,
      house: ctx.shaniHouseFromMoon,
    },
    9: {
      near: pick6({ kn: `${guruTransitRashi} ಗುರು ಬಲ & ಮಾರ್ಗದರ್ಶನ`, mr: `${guruTransitRashi} गुरु कृपा व संधी`, hi: `${guruTransitRashi} गुरु कृपा एवं मार्गदर्शन`, te: `${guruTransitRashi} గురు వరం & దారి`, ta: `${guruTransitRashi} குரு அருள் & வழிகாட்டல்`, en: `${guruTransitRashi} Mentor & Relief` }, lang),
      far: pick6({ kn: "ಸಣ್ಣ ಯೋಚನೆಯ ಪರಿಧಿ", mr: "संकुचित विचारसरणी", hi: "सीमित सोच का दायरा", te: "చిన్న ఆలోచనల హద్దులు", ta: "குறுகிய சிந்தனை எல்லை", en: "Narrow Self-Doubt" }, lang),
      verdict: `${guruTransitRashi}`,
      house: ctx.guruHouseFromMoon,
    },
    10: {
      near: pick6({ kn: `${moonRashiName} ವಾಸ್ತವ ಸ್ಪಷ್ಟತೆ`, mr: `${moonRashiName} स्पष्ट वास्तव`, hi: `${moonRashiName} स्पष्ट विवेक`, te: `${moonRashiName} వాస్తవ దృష్టి`, ta: `${moonRashiName} உண்மைத் தெளிவு`, en: `${moonRashiName} Grounded Clarity` }, lang),
      far: pick6({ kn: "ರಾಹು ಆತುರದ ಕಾಲ್ಪನಿಕ ಭಯ", mr: "राहु भ्रम व काल्पनिक भीती", hi: "राहु का काल्पनिक भय व लालच", te: "రాహు భ్రమ & అపోహలు", ta: "ராகு மாயையும் வீண் பயமும்", en: "Shadow Anxiety & Hype" }, lang),
      verdict: pick6({ kn: "ವಾಸ್ತವ ಜಯ", mr: "स्पष्ट दृष्टी", hi: "स्पष्ट दृष्टि", te: "స్పష్టత", ta: "தெளிவு", en: "Clear Lens" }, lang),
      house: ctx.rahuHouseFromMoon,
    },
    11: {
      near: pick6({ kn: `${detectedYogasSummary}`, mr: `${detectedYogasSummary}`, hi: `${detectedYogasSummary}`, te: `${detectedYogasSummary}`, ta: `${detectedYogasSummary}`, en: `${detectedYogasSummary}` }, lang),
      far: pick6({ kn: "ಮೌನ ಸಂಕೋಚ & ಹಿಂಜರಿಕೆ", mr: "बोलण्यातला संकोच व कमीपणा", hi: "संकोच और आत्म-संशय", te: "మొహమాటం & సంకోచం", ta: "தயக்கமும் மௌனமும்", en: "Muted Voice & Hesitation" }, lang),
      verdict: pick6({ kn: "ಸುಪ್ತ ರಾಜಯೋಗ", mr: "राजयोग जागृती", hi: "राजयोग जागृति", te: "రాజయోగ బలం", ta: "ராஜயோக ஆற்றல்", en: "Crown Gifts Awake" }, lang),
    },
    12: isChildOrInfant
      ? {
        near: pick6({ kn: `ಬಾಲ ಪ್ರತಿಭೆ & ${house6Info.lordName} ರಕ್ಷೆ`, mr: `तल्लख बुद्धी व सुरक्षा`, hi: `तीव्र जिज्ञासा व सुरक्षा`, te: `తెలివైన ఆసక్తి & రక్షణ`, ta: `அறிவு வளர்ச்சியும் பாதுகாப்பும்`, en: `Bright Curiosity & Shield` }, lang),
        far: pick6({ kn: "ಬೇರೆಯವರೊಡನೆ ಹೋಲಿಕೆಯ ಒತ್ತಡ", mr: "इतरांशी तुलनेचा ताण", hi: "तुलना का अनावश्यक दबाव", te: "ఇతరులతో పోలికల భారం", ta: "பிறருடன் ஒப்பிடும் அழுத்தம்", en: "Forced Pace Comparisons" }, lang),
        verdict: pick6({ kn: "ಬಾಲ ವಿಕಾಸ", mr: "बाल प्रतिभा", hi: "बाल प्रतिभा", te: "బాల ప్రతిభ", ta: "குழந்தை திறன்", en: "Early Genius" }, lang),
        house: 5,
      }
      : {
        near: pick6({ kn: `೧೦ನೇ ಮನೆ ನಾಯಕತ್ವ (${n(savByHouse[9])} ಅಂಕ)`, mr: `१०वे स्थान नेतृत्व (${n(savByHouse[9])} गुण)`, hi: `१०वां भाव नेतृत्व (${n(savByHouse[9])} अंक)`, te: `10వ స్థాన నాయకత్వం (${n(savByHouse[9])})`, ta: `10-ம் இட தலைமை (${n(savByHouse[9])})`, en: `House 10 Authority (${savByHouse[9]} SAV)` }, lang),
        far: pick6({ kn: "ಗುರುತು ಸಿಗದ ಹೆಚ್ಚುವರಿ ದುಡಿಮೆ", mr: "विनाश्रेय राबणे", hi: "अदृश्य परिश्रम में उलझाव", te: "గుర్తింపు లేని శ్రమ", ta: "அங்கீகாரமற்ற உழைப்பு", en: "Invisible Uncredited Grunt Work" }, lang),
        verdict: pick6({ kn: `ಮನೆ ೧೦ • ${n(savByHouse[9])} ಅಂಕ`, mr: `स्थान १० • ${n(savByHouse[9])} गुण`, hi: `भाव १० • ${n(savByHouse[9])} अंक`, te: `స్థానం 10 • ${n(savByHouse[9])}`, ta: `வீடு 10 • ${n(savByHouse[9])}`, en: `House 10 • ${savByHouse[9]}` }, lang),
        house: 10,
      },
    13: isChildOrInfant
      ? {
        near: pick6({ kn: "ಕುಟುಂಬದ ಲಕ್ಷ್ಮಿ & ಭವಿಷ್ಯ ನಿಧಿ", mr: "कौटुंबिक समृद्धी व बचत", hi: "पारिवारिक समृद्धि व बचत", te: "కుటుంబ శుభ ఐశ్వర్యం", ta: "குடும்ப வளம் & சேமிப்பு", en: "Family Cushion & Security" }, lang),
        far: pick6({ kn: "ಅನಗತ್ಯ ಆಡಂಬರದ ವೆಚ್ಚ", mr: "अनावश्यक दिखावा", hi: "अनावश्यक दिखावे का व्यय", te: "ఆడంబర వృథా ఖర్చులు", ta: "தேவையற்ற ஆடம்பர செலவு", en: "Unplanned Clutter Spending" }, lang),
        verdict: pick6({ kn: "ವಂಶ ಲಕ್ಷ್ಮಿ", mr: "समृद्धी योग", hi: "समृद्धि योग", te: "లక్ష్మీ యోగం", ta: "வளமை யோகம்", en: "Family Fortune" }, lang),
        house: 2,
      }
      : {
        near: pick6({ kn: `೧೧ನೇ ಮನೆ ಆದಾಯ (${n(savByHouse[10])} ಅಂಕ)`, mr: `११वे स्थान आवक (${n(savByHouse[10])} गुण)`, hi: `११वां भाव लाभ (${n(savByHouse[10])} अंक)`, te: `11వ స్థాన లాభం (${n(savByHouse[10])})`, ta: `11-ம் இட வருமானம் (${n(savByHouse[10])})`, en: `House 11 Inflow (${savByHouse[10]} SAV)` }, lang),
        far: pick6({ kn: "ಮೊಹಮ್ಮದ/ದಾಕ್ಷಿಣ್ಯದ ಸೋರಿಕೆ", mr: "भावनेपोटी होणारी गळती", hi: "संकोच में अनावश्यक खर्च", te: "మొహమాటపు వృథా ఖర్చు", ta: "உணர்ச்சிவசப்பட்ட செலவுகள்", en: "Politeness Money Leaks" }, lang),
        verdict: pick6({ kn: `ಮನೆ ೧೧ • ${n(savByHouse[10])} ಅಂಕ`, mr: `स्थान ११ • ${n(savByHouse[10])} गुण`, hi: `भाव ११ • ${n(savByHouse[10])} अंक`, te: `స్థానం 11 • ${n(savByHouse[10])}`, ta: `வீடு 11 • ${n(savByHouse[10])}`, en: `House 11 • ${savByHouse[10]}` }, lang),
        house: 11,
      },
    14: isChildOrInfant
      ? {
        near: pick6({ kn: "ಪೋಷಕರ ಪ್ರೀತಿ & ಮನೆಯ ನಗು", mr: "आई-वडिलांची ऊब व प्रेम", hi: "माता-पिता का स्नेह व शांति", te: "తల్లిదండ్రుల ప్రేమ & ఆనందం", ta: "பெற்றோர் அன்பும் மகிழ்ச்சியும்", en: "Parent Warmth & Home Joy" }, lang),
        far: pick6({ kn: "ಕಠಿಣ ಗದರಿಕೆ & ಭಯ", mr: "कठोर रागावणे व तणाव", hi: "कठोर डांट व भय", te: "కోపం & కఠిన వాతావరణం", ta: "கடுமையான பேச்சும் அச்சமும்", en: "Harsh Tension & Fear" }, lang),
        verdict: pick6({ kn: "ಪ್ರೇಮ ರಕ್ಷೆ", mr: "प्रेमळ सहवास", hi: "पारिवारिक स्नेह", te: "కుటుంబ ప్రేమ", ta: "குடும்ப அன்பு", en: "Home Harmony" }, lang),
        house: 4,
      }
      : {
        near: pick6({ kn: `೭ನೇ ಮನೆ ಸೌಹಾರ್ದ (${n(savByHouse[6])} ಅಂಕ)`, mr: `७वे स्थान सलोखा (${n(savByHouse[6])} गुण)`, hi: `७वां भाव सामंजस्य (${n(savByHouse[6])} अंक)`, te: `7వ స్థాన సామరస్యం (${n(savByHouse[6])})`, ta: `7-ம் இட ஒற்றுமை (${n(savByHouse[6])})`, en: `House 7 Bond (${savByHouse[6]} SAV)` }, lang),
        far: pick6({ kn: "ಮಾತನಾಡದ ಮೌನ ಗೋಡೆ", mr: "न बोलल्यामुळे आलेला अबोला", hi: "अनकहे मौन की दूरी", te: "మాట్లాడని మౌన దూరం", ta: "பேசாத மௌன இடைவெளி", en: "Silent Pride & Distance" }, lang),
        verdict: pick6({ kn: `ಮನೆ ೭ • ${n(savByHouse[6])} ಅಂಕ`, mr: `स्थान ७ • ${n(savByHouse[6])} गुण`, hi: `भाव ७ • ${n(savByHouse[6])} अंक`, te: `స్థానం 7 • ${n(savByHouse[6])}`, ta: `வீடு 7 • ${n(savByHouse[6])}`, en: `House 7 • ${savByHouse[6]}` }, lang),
        house: 7,
      },
    15: {
      near: pick6({ kn: `೫ನೇ ಮನೆ ಬುದ್ಧಿ & ಕಲೆ (${n(savByHouse[4])} ಅಂಕ)`, mr: `५वे स्थान कल्पकता (${n(savByHouse[4])} गुण)`, hi: `५वां भाव सृजन (${n(savByHouse[4])} अंक)`, te: `5వ స్థాన ప్రతిభ (${n(savByHouse[4])})`, ta: `5-ம் இட படைப்பு (${n(savByHouse[4])})`, en: `House 5 Spark (${savByHouse[4]} SAV)` }, lang),
      far: pick6({ kn: "ಕೇವಲ ಯಾಂತ್ರಿಕ ದಿನಚರಿ", mr: "कोरडी यांत्रिक दिनचर्या", hi: "नीरस यांत्रिक दिनचर्या", te: "ఆనందం లేని యాంత్రిక శ్రమ", ta: "மகிழ்ச்சியற்ற இயந்திர வாழ்க்கை", en: "Joyless Mechanical Grind" }, lang),
      verdict: pick6({ kn: `ಮನೆ ೫ • ${n(savByHouse[4])} ಅಂಕ`, mr: `स्थान ५ • ${n(savByHouse[4])} गुण`, hi: `भाव ५ • ${n(savByHouse[4])} अंक`, te: `స్థానం 5 • ${n(savByHouse[4])}`, ta: `வீடு 5 • ${n(savByHouse[4])}`, en: `House 5 • ${savByHouse[4]}` }, lang),
      house: 5,
    },
    16: {
      near: pick6({ kn: `${house6Info.lordName} ದೇಹಬಲ & ಚೇತರಿಕೆ`, mr: `${house6Info.lordName} रोगप्रतिकार व तंदुरुस्ती`, hi: `${house6Info.lordName} प्राण ऊर्जा व स्फूर्ति`, te: `${house6Info.lordName} జీవశక్తి & ఆరోగ్యం`, ta: `${house6Info.lordName} உடல் ஆரோக்கியம்`, en: `${house6Info.lordName} Core Stamina` }, lang),
      far: pick6({ kn: "ತಲೆಯ ಒತ್ತಡ & ನಿದ್ದೆಯ ಕೊರತೆ", mr: "विचारांचा ताण व कमी झोप", hi: "अति-चिंता एवं नींद की कमी", te: "ఆలోచనల ఒత్తిడి & నిద్రలేమి", ta: "மன அழுத்தம் & தூக்கமின்மை", en: "Mental Heat & Poor Rest" }, lang),
      verdict: pick6({ kn: `ಮನೆ ೬ • ${n(savByHouse[5])} ಅಂಕ`, mr: `स्थान ६ • ${n(savByHouse[5])} गुण`, hi: `भाव ६ • ${n(savByHouse[5])} अंक`, te: `స్థానం 6 • ${n(savByHouse[5])}`, ta: `வீடு 6 • ${n(savByHouse[5])}`, en: `Health Shield` }, lang),
      house: 6,
    },
    17: {
      near: pick6({ kn: "೯೦ ದಿನಗಳಲ್ಲೇ ಹೊಸ ಚಾಲನೆ", mr: "९० दिवसांत नवी गती", hi: "९० दिनों में ठोस गति", te: "90 రోజుల్లో కొత్త కదలిక", ta: "90 நாட்களில் புதிய வேகம்", en: "90-Day Ignition Spark" }, lang),
      far: pick6({ kn: "ನಿಂತ ನೀರಿನಂತೆ ಇದ್ದ ವಿಳಂಬ", mr: "अडकलेली जुनी कामे", hi: "लंबित कार्यों का ठहराव", te: "ఆగిపోయిన పాత స్థితి", ta: "தேங்கி நின்ற தாமதம்", en: "Stalled Waiting Loops" }, lang),
      verdict: pick6({ kn: "೯೦ ದಿನದ ವೇಗ", mr: "९० दिवस वेग", hi: "९० दिन की गति", te: "90 రోజుల వేగం", ta: "90 நாள் வேகம்", en: "Next 90 Days" }, lang),
      yr: 0,
    },
    18: {
      near: pick6({ kn: `${bhriguBinduRashiName} ಅದೃಷ್ಟ ತಿರುವು`, mr: `${bhriguBinduRashiName} सुवर्ण बिंदू`, hi: `${bhriguBinduRashiName} भृगु बिंदु उदय`, te: `${bhriguBinduRashiName} అదృష్ట బిందువు`, ta: `${bhriguBinduRashiName} பிருகு பிந்து`, en: `${bhriguBinduRashiName} Destiny Point` }, lang),
      far: pick6({ kn: "ಸಣ್ಣ ಯೋಚನೆಯ ಸಂಶಯ", mr: "आत्मविश्वासाची कमतरता", hi: "छोटी झिझक और संदेह", te: "అనవసర సందేహం", ta: "சந்தேகமும் தயக்கமும்", en: "Self-Doubt & Waiting" }, lang),
      verdict: `${bhriguBinduRashiName}`,
    },
    19: {
      near: pick6({ kn: `${n(nowYear)} ಶಿಸ್ತು & ನಿಚ್ಚಳ ಅಡಿಪಾಯ`, mr: `${n(nowYear)} पायाभरणी व सुसूत्रता`, hi: `${n(nowYear)} स्पष्ट आधार व नियंत्रण`, te: `${n(nowYear)} గట్టి పునాది`, ta: `${n(nowYear)} சீரான அடித்தளம்`, en: `${nowYear} Reset & Control` }, lang),
      far: pick6({ kn: "ಹಳೆಯ ಸಮಯ ವ್ಯರ್ಥ ಮಾಡುವ ಹೊರೆ", mr: "अनावश्यक जुने ओझे", hi: "समय बर्बाद करने वाले बोझ", te: "సమయం వృథా చేసే భారాలు", ta: "தேவையற்ற பழைய சுமைகள்", en: "Time-Draining Obligations" }, lang),
      verdict: `${n(nowYear)} (${n(1)})`,
      yr: 0,
    },
    20: {
      near: pick6({ kn: `${n(nowYear + 1)} ಹೊಸ ವೇದಿಕೆ & ಕೀರ್ತಿ`, mr: `${n(nowYear + 1)} नवी झेप व मान`, hi: `${n(nowYear + 1)} बड़ा मंच व पहचान`, te: `${n(nowYear + 1)} కొత్త హోదా & కీర్తి`, ta: `${n(nowYear + 1)} புதிய மேடை & புகழ்`, en: `${nowYear + 1} Spotlight Surge` }, lang),
      far: pick6({ kn: "ಚಿಕ್ಕ ಗುರಿಯ ಮಿತಿ", mr: "लहान ध्येयांची मर्यादा", hi: "सीमित दायरे की झिझक", te: "చిన్న లక్ష్యాల హద్దులు", ta: "சிறிய எல்லைத் தயக்கம்", en: "Playing Too Small" }, lang),
      verdict: `${n(nowYear + 1)} (${n(2)})`,
      yr: 1,
    },
    21: {
      near: pick6({ kn: `${n(nowYear + 2)}–${n(nowYear + 3)} ಆಸ್ತಿ & ಕುಟುಂಬ ಸುಖ`, mr: `${n(nowYear + 2)}–${n(nowYear + 3)} मालमत्ता व सुख`, hi: `${n(nowYear + 2)}–${n(nowYear + 3)} संपत्ति व उत्सव`, te: `${n(nowYear + 2)}–${n(nowYear + 3)} ఆస్తి & వేడుక`, ta: `${n(nowYear + 2)}–${n(nowYear + 3)} சொத்து & மகிழ்ச்சி`, en: `${nowYear + 2}–${nowYear + 3} Tangible Crest` }, lang),
      far: pick6({ kn: "ಆರ್ಥಿಕ ಜವಾಬ್ದಾರಿಯ ಆತಂಕ", mr: "मोठ्या खर्चाची काळजी", hi: "आर्थिक अस्थिरता का तनाव", te: "ఆర్థిక భారం & చింత", ta: "பொருளாதாரக் கவலை", en: "Funding Anxiety" }, lang),
      verdict: `${n(nowYear + 2)}–${n(nowYear + 3)}`,
      yr: 2,
    },
    22: {
      near: pick6({ kn: `${n(nowYear + 4)} ಸ್ವಾತಂತ್ರ್ಯ & ನೆಮ್ಮದಿ`, mr: `${n(nowYear + 4)} शांत व खंबीर स्थान`, hi: `${n(nowYear + 4)} स्थायी स्वतंत्रता`, te: `${n(nowYear + 4)} శాశ్వత ప్రశాంతత`, ta: `${n(nowYear + 4)} நிரந்தர நிம்மதி`, en: `${nowYear + 4} Lasting Freedom` }, lang),
      far: pick6({ kn: "ದೈನಂದಿನ ಹೋರಾಟದ ದಣಿವು", mr: "रोजची धावपळ व थकवा", hi: "दैनिक संघर्ष की थकान", te: "రోజువారీ పరుగుల అలసట", ta: "தினசரிப் போராட்டச் சோர்வு", en: "Daily Crisis Scramble" }, lang),
      verdict: `${n(nowYear + 4)} (${n(5)})`,
      yr: 4,
    },
    23: {
      near: pick6({ kn: `${n(doshaProfiles.length)} ನಿಖರ ಪರಿಹಾರಗಳು`, mr: `${n(doshaProfiles.length)} अचूक उपाय`, hi: `${n(doshaProfiles.length)} सटीक समाधान`, te: `${n(doshaProfiles.length)} ఖచ్చిత పరిహారాలు`, ta: `${n(doshaProfiles.length)} துல்லிய தீர்வுகள்`, en: `${doshaProfiles.length} Targeted Solutions` }, lang),
      far: pick6({ kn: "ಗೊಂದಲಮಯ ನೂರು ಪೂಜೆಗಳು", mr: "भीती व अनावश्यक खर्च", hi: "भय व अनगिनत कर्मकांड", te: "వందల కొద్దీ గందరగోళం", ta: "குழப்பமான சடங்குகள்", en: "Blanket Ritual Confusion" }, lang),
      verdict: pick6({ kn: `${n(doshaProfiles.length)} ಸಕ್ರಿಯ ಅಂಶಗಳು`, mr: `${n(doshaProfiles.length)} सक्रिय मुद्दे`, hi: `${n(doshaProfiles.length)} सक्रिय बिंदु`, te: `${n(doshaProfiles.length)} ముఖ్యాంశాలు`, ta: `${n(doshaProfiles.length)} முக்கிய அம்சங்கள்`, en: `${doshaProfiles.length} Active Items` }, lang),
    },
    24: {
      near: pick6({ kn: `${localizedYogiDay} • ೫ ನಿಮಿಷ ನಿಯಮ`, mr: `${localizedYogiDay} • ५ मिनिटे नियम`, hi: `${localizedYogiDay} • ५-मिनट सूत्र`, te: `${localizedYogiDay} • 5 నిమిషాల సూత్రం`, ta: `${localizedYogiDay} • 5 நிமிட நெறி`, en: `${localizedYogiDay} • 5-Min Rhythm` }, lang),
      far: pick6({ kn: "ಪಾಲಿಸಲಾಗದ ಕಠಿಣ ನಿಯಮಗಳು", mr: "क्लिष्ट नियमांचे ओझे", hi: "कठिन नियमों का बोझ", te: "కష్టమైన నియమాల భారం", ta: "சிக்கலான விதிமுறைகள்", en: "Complicated Exhaustion" }, lang),
      verdict: `${localizedYogiDay}`,
    },
    25: {
      near: pick6({ kn: `${n(peakHouseNum)}ನೇ ಭಾವ + ಗೋಕರ್ಣ ಆಶೀರ್ವಾದ`, mr: `गोकर्ण आशीर्वाद व ${n(nowYear + 2)}–${n(nowYear + 4)}`, hi: `गोकर्ण आशीर्वाद व ${n(peakHouseNum)}वां बल`, te: `గోకర్ణ ఆశీస్సు & ${n(peakHouseNum)}వ బలం`, ta: `கோகர்ண ஆசி & பொற்காலம்`, en: `Peak House ${peakHouseNum} + Gokarna Grace` }, lang),
      far: pick6({ kn: "ಅಧ್ಯಾಯ ೧ರ ಹಳೆಯ ಭಯ", mr: "पहिल्या अध्यायाची चिंता", hi: "अध्याय १ की पुरानी चिंता", te: "మొదటి అధ్యాయపు చింత", ta: "முதல் அத்தியாயக் கவலை", en: "Chapter 1 Doubts Cleared" }, lang),
      verdict: pick6({ kn: "ಸಂಪೂರ್ಣ ಶುಭಂ", mr: "शुभं भवतु", hi: "शुभं भवतु", te: "శుభం భవతు", ta: "சுபம் பவத்து", en: "Shubham Bhavatu" }, lang),
      house: peakHouseNum,
    },
  };

  const entry = chapterVisualLookup[chNum] || chapterVisualLookup[1];

  return {
    storyHook: cleanRegional(rawHook(), lang),
    extP1: cleanRegional(extP1, lang),
    extP2: cleanRegional(extP2, lang),
    extP3: cleanRegional(extP3, lang),
    visualSummary: {
      themeKey,
      themeBadge: cleanRegional(themeBadge, lang),
      nearLabel: cleanRegional(lblNear, lang),
      nearValue: cleanRegional(entry.near, lang),
      farLabel: cleanRegional(lblFar, lang),
      farValue: cleanRegional(entry.far, lang),
      focusHouse: entry.house,
      focusYearOffset: entry.yr,
      glanceVerdict: cleanRegional(entry.verdict, lang),
    },
  };
}

// ============================================================================
// DYNAMIC 25-CHAPTER STORYTELLING ENGINE (PLOT TWISTS, NO REMEDY SPAM)
// ============================================================================

export function buildDynamicStoryChapters(
  ctx: StoryEngineInput,
  doshaProfiles: ActiveDoshaProfile[]
): GeneratedStoryChapter[] {
  if (ctx.targetLang === "ml") {
    return buildMalayalamStoryChapters(ctx, ctx.narrativeVariant ?? 0);
  }
  const lang: SixLang = ctx.targetLang;
  const sixCtx = { ...ctx, targetLang: lang };
  const {
    devoteeName,
    ageCategory,
    maritalStatus,
    lagnaRashiIdx,
    lagnaRashiName,
    moonRashiName,
    nakshatraIdx,
    nakshatraName,
    weekdayName,
    pakshaName,
    tithiName,
    janmaHora,
    livePrashnaHora,
    currentMahadasha,
    currentBhuktiLord,
    bhuktiEndDate,
    isDashaSandhi,
    yogiPlanetName,
    avayogiPlanetName,
    localizedYogiColor,
    localizedYogiDirection,
    localizedYogiDay,
    localizedYogiDeity,
    bhriguBinduRashiName,
    maandiHouse,
    maandiDomainAffected,
    primaryElem,
    dominantElement,
    savTable,
    shaniTransitRashi,
    shaniHouseFromMoon,
    guruTransitRashi,
    guruHouseFromMoon,
    rahuHouseFromMoon,
    detectedYogasSummary,
    house10Info,
    house2Info,
    house11Info,
    house7Info,
    house5Info,
    house6Info,
    extendedPrecision,
    nowYear,
  } = ctx;

  const n = (v: number | string) => digits(v, lang);
  const isChildOrInfant = ageCategory === "infant" || ageCategory === "early_child" || ageCategory === "child";
  const isMinor = isChildOrInfant || ageCategory === "teen";
  const isSenior = ageCategory === "senior";
  const isGenZ = !isChildOrInfant && !isMinor && !isSenior && ageCategory === "young_adult";
  const isUnmarried =
    !isMinor &&
    (ctx.maritalContext
      ? ctx.maritalContext === "unmarried"
      : String(maritalStatus || "").toLowerCase() === "unmarried");
  const gana = getNakshatraGana(nakshatraIdx);
  const modality = getLagnaModality(lagnaRashiIdx);

  const taraScore = extendedPrecision.liveTarabala.score;
  const taraWord = extendedPrecision.taraLabelLocalized;
  const taraDayPhrase = extendedPrecision.tarabalaForThatDayPhrase;
  const savByHouse = Array.from({ length: 12 }, (_, idx) => savTable[(lagnaRashiIdx + idx) % 12] ?? 28);
  const peakHouseNum = savByHouse.reduce((bestIdx, val, idx, arr) => (val > arr[bestIdx] ? idx : bestIdx), 0) + 1;

  // Dynamic Gana & Modality plot descriptors for per-person divergence
  const modalityStyle =
    modality === "movable"
      ? pick6({ kn: "ವೇಗವಾಗಿ ಹೆಜ್ಜೆ ಹಾಕುವ ಚಲನಶೀಲ ಸ್ವಭಾವ", mr: "जलद निर्णय घेणारा गतिमान स्वभाव", hi: "त्वरित निर्णय लेने वाला गतिशील स्वभाव", te: "వేగంగా అడుగులు వేసే చలనశీల స్వభావం", ta: "வேகமாக செயல்படும் சர குணம்", en: "fast-moving initiator instinct" }, lang)
      : modality === "fixed"
        ? pick6({ kn: "ಒಮ್ಮೆ ನಿರ್ಧರಿಸಿದರೆ ಬದಲಾಗದ ದೃಢ ಸ್ವಭಾವ", mr: "एकदा ठरवले की मागे न हटणारा खंबीर स्वभाव", hi: "एक बार ठान लेने पर न हिलने वाला अटल स्वभाव", te: "ఒకసారి నిర్ణయిస్తే మారని స్థిర స్వభావం", ta: "உறுதியுடன் நிலைத்து நிற்கும் ஸ்திர குணம்", en: "unshakeable builder temperament" }, lang)
        : pick6({ kn: "ಎರಡು ಕಡೆ ಯೋಚಿಸಿ ಚಾಣಾಕ್ಷತನದಿಂದ ಬದಲಾಗುವ ಬುದ್ಧಿ", mr: "दोन्ही बाजूंनी विचार करून जुळवून घेणारी बुद्धी", hi: "हर पहलू को तौलकर तालमेल बिठाने वाली चतुराई", te: "రెండు కోణాల్లో ఆలోచించే చతురత", ta: "இரு பக்கமும் ஆராய்ந்து சூழலுக்கேற்ப மாறும் திறன்", en: "adaptive strategist mind" }, lang);

  const ganaHook =
    gana === "deva"
      ? pick6({ kn: "ಇತರರ ನೋವನ್ನು ನಿಮ್ಮದೇ ಎಂದು ಭಾವಿಸಿ ಸ್ಪಂದಿಸುವ ಮೃದು ಹೃದಯ", mr: "इतरांचे दुःख स्वतःचे मानणारे संवेदनशील मन", hi: "दूसरों की पीड़ा को अपना मान लेने वाला कोमल हृदय", te: "ఇతరుల కష్టాన్ని తనదిగా భావించే మంచి మనసు", ta: "பிறர் துன்பத்தை தன் துன்பமாக உணரும் இளகிய மனம்", en: "your heart that absorbs others' pain as your own" }, lang)
      : gana === "manushya"
        ? pick6({ kn: "ಎಲ್ಲರನ್ನೂ ಸಮಾಧಾನಪಡಿಸುತ್ತಾ ಒಳಗೊಳಗೇ ಜವಾಬ್ದಾರಿ ಹೊರುವ ಪ್ರಬುದ್ಧತೆ", mr: "सर्वांना सांभाळत न बोलता जबाबदारी पेलण्याची ताकद", hi: "सबको संभालते हुए चुपचाप जिम्मेदारी निभाने की परिपक्वता", te: "అందరినీ నడిపిస్తూ మౌనంగా బాధ్యత మోసే పరిపక్వత", ta: "அனைவரையும் அரவணைத்து பொறுப்பு சுமக்கும் பக்குவம்", en: "how calmly you hold everyone together without asking for applause" }, lang)
        : pick6({ kn: "ಯಾರ ಅನ್ಯಾಯವನ್ನೂ ಮನಸ್ಸಿನಲ್ಲಿ ಸಹಿಸದ ಸ್ವಾಭಿಮಾನದ ಕಿಚ್ಚು", mr: "कोणाचाही अन्याय न सहन करणारा बाणेदार स्वाभिमान", hi: "किसी भी अन्याय या दिखावे को न सहने वाला स्वाभिमान", te: "అన్యాయాన్ని సహించని ఆత్మాభిమానం", ta: "அநீதியை ஒருபோதும் சகித்துக்கொள்ளாத சுயமரியாதை", en: "your razor-sharp intolerance for hypocrisy or disrespect" }, lang);

  // Clean story builder helper
  const sec1 = pick6({ kn: "ವಿಭಾಗ ೧: ರಹಸ್ಯ ತಿರುವು & ಆಂತರಿಕ ಕಥನ", mr: "विभाग १: अंतरंग ओळख व पहिले वळण", hi: "खंड १: अनकहा सच एवं पहला मोड़", te: "విభాగం 1: ఆంతరంగిక సత్యం & మలుపు", ta: "பிரிவு 1: மனக் கண்ணாடி & முதல் திருப்பம்", en: "Part 1: The Unspoken Mirror & Hidden Shift" }, lang);
  const sec2 = pick6({ kn: "ವಿಭಾಗ ೨: ಕಾಲಚಕ್ರದ ಆಟ & ಸುಪ್ತ ಬಲ", mr: "विभाग २: काळाची दिशा व सुप्त ताकद", hi: "खंड २: समय का चक्र एवं प्रसुप्त शक्ति", te: "విభాగం 2: కాలచక్ర గమనం & అంతర్గత బలం", ta: "பிரிவு 2: காலச் சுழற்சி & மறைந்திருக்கும் பலம்", en: "Part 2: The Hidden Forces Moving Your Story" }, lang);
  const sec3 = pick6({ kn: "ವಿಭಾಗ ೩: ಬದುಕಿನ ೫ ಮುಖ್ಯ ಅಧ್ಯಾಯಗಳು", mr: "विभाग ३: आयुष्याचे ५ महत्त्वाचे टप्पे", hi: "खंड ३: जीवन के ५ प्रमुख अध्याय", te: "విభాగం 3: జీవితంలోని 5 ప్రధాన అధ్యాయాలు", ta: "பிரிவு 3: வாழ்வின் 5 முக்கிய தூண்கள்", en: "Part 3: Five Real-World Chapters" }, lang);
  const sec4 = pick6({ kn: "ವಿಭಾಗ ೪: ಮುಂದಿನ ೫ ವರ್ಷಗಳ ರೋಚಕ ಪಯಣ", mr: "विभाग ४: पुढील ५ वर्षांचा थरारक प्रवास", hi: "खंड ४: आगामी ५ वर्षों की रोमांचक यात्रा", te: "విభాగం 4: రాబోయే 5 ఏళ్ల భవిష్యత్ ప్రయాణం", ta: "பிரிவு 4: அடுத்த 5 வருடப் பயணத் திருப்பம்", en: "Part 4: The 5-Year Story Horizon" }, lang);
  const sec5 = pick6({ kn: "ವಿಭಾಗ ೫: ಪ್ರಮುಖ ಸಾರಾಂಶ, ದೋಷ ಪರಿಹಾರ & ಅಂತಿಮ ತೀರ್ಪು", mr: "विभाग ५: महत्त्वाचा सारांश, दोष निवारण व अंतिम आशीर्वाद", hi: "खंड ५: विशेष निष्कर्ष, दोष-समाधान एवं महा आशीर्वाद", te: "విభాగం 5: తుది సారాంశం, దోష నివారణ & దివ్య ఆశీస్సు", ta: "பிரிவு 5: முக்கிய முடிவுகள், தோஷத் தீர்வு & ஆசீர்வாதம்", en: "Part 5: Final Remedies, Highlights & Grand Verdict" }, lang);

  const list = buildBaseStoryChapters6L({
    ctx,
    lang,
    n,
    isChildOrInfant,
    isMinor,
    isGenZ,
    isSenior,
    isUnmarried,
    modalityStyle,
    ganaHook,
    taraWord,
    taraScore,
    taraDayPhrase,
    savByHouse,
    peakHouseNum,
    doshaProfiles,
    sec1,
    sec2,
    sec3,
    sec4,
    sec5,
  });

  // Shuffled 5-Theme Story Lens + Chart-Grounded Edition Dynamics (zero shared family boilerplate)
  const themeAssignment = buildShuffledChapterThemes(sixCtx);
  const arch = extractChartArchetypeSnapshot(sixCtx);

  const hasShortColonPrefix = (text: string) => /^[^.!?।॥\n]{2,42}:\s/.test(text);
  const takeLeadSentences = (text: string, maxChars: number): string => {
    if (!text || text.length <= maxChars) return text;
    const parts = text.split(/(?<=[.!?।॥])\s+/).filter(Boolean);
    if (parts.length <= 1) return text;
    let out = parts[0];
    for (let i = 1; i < parts.length; i++) {
      if ((out + " " + parts[i]).length <= maxChars) out = `${out} ${parts[i]}`;
      else break;
    }
    return out;
  };

  // Sort strictly 1..25 and clean all strings for 100% selected-language purity
  return list
    .sort((a, b) => a.n - b.n)
    .map((item) => {
      const themeKey = themeAssignment[item.n] || "cinema";
      const layer = buildChapterThemeAndNarrativeLayer({
        chNum: item.n,
        themeKey,
        ctx: sixCtx,
        savByHouse,
        peakHouseNum,
        doshaProfiles,
        isChildOrInfant,
        taraScore,
        taraWord,
        taraDayPhrase,
        chapterBadge: cleanRegional(pick6(item.badge, lang), lang),
      });

      const baseP1 = cleanRegional(pick6(item.p1, lang), lang);
      const baseP2 = cleanRegional(pick6(item.p2, lang), lang);
      const baseP3 = cleanRegional(pick6(item.p3, lang), lang);
      const minTargetLen = lang === "en" ? 380 : 270;
      const expandTo5Lines = (base: string, ext: string) =>
        ext && base.length < minTargetLen ? cleanRegional(`${base} ${ext}`, lang) : base;

      const dynamicHook = cleanRegional(
        buildChapterUniqueHook(item.n, themeKey, arch, sixCtx, isChildOrInfant),
        lang
      );
      const headerMeta = buildChapterHeaderMeta(item.n, themeKey, lang, arch.edition);
      const rawQuestion = cleanRegional(pick6(item.question, lang), lang);
      const dynamicQuestion = cleanRegional(buildDynamicChapterQuestion(item.n, sixCtx, arch, rawQuestion), lang);
      const supp = buildChartGroundedSupplement(item.n, arch, sixCtx, isChildOrInfant, isMinor, isSenior);

      const isGenericStaticCh =
        item.n === 3 ||
        item.n === 6 ||
        item.n === 7 ||
        item.n === 8 ||
        item.n === 9 ||
        item.n === 10 ||
        (item.n >= 19 && item.n <= 22);
      const keepFullBaseCh = [1, 11, 12, 14, 23, 25].includes(item.n);
      const isNeutralMaritalCh14 = item.n === 14 && ctx.maritalContext === "unspecified" && !isMinor;

      // Grammar & sentence-case polish on composed output (prevents lowercase after periods in EN & keeps colons crisp in regional leads)
      const fixComposedPunctuation = (s: string): string => {
        if (!s) return s;
        if (lang !== "en") return cleanRegional(s, lang);
        return cleanRegional(s, lang)
          .replace(/^([a-z])/, (_, c) => c.toUpperCase())
          .replace(/([.!?]\s+)([a-z])/g, (_, pre, c) => pre + c.toUpperCase());
      };

      // Paragraph 1: Dynamic unique opener + chart-grounded insight (+ age/keyword-safe core)
      const suppP1 = cleanRegional(supp.p1Focus, lang);
      const p1Body = suppP1
        ? isGenericStaticCh || isNeutralMaritalCh14
          ? suppP1
          : keepFullBaseCh
            ? `${suppP1} ${baseP1}`
            : `${suppP1} ${takeLeadSentences(baseP1, 220)}`
        : baseP1;

      const heroParagraph1 = fixComposedPunctuation(
        dynamicHook
          ? expandTo5Lines(fixComposedPunctuation(`${dynamicHook} ${p1Body}`), layer.extP1)
          : expandTo5Lines(p1Body, layer.extP1)
      );

      // Paragraph 2: Strip formulaic "twist:" lead and weave varied edition + chart angle (preserve trailing colon on lead)
      const cleanedBaseP2 = cleanRegional(stripFormulaicTwistLead(baseP2), lang);
      const p2LeadRaw = cleanRegional(buildNonRepetitiveP2Opener(item.n, arch.edition, lang).replace(/:\s*$/, ""), lang);
      const p2Lead = p2LeadRaw ? `${p2LeadRaw}:` : "";
      const suppP2 = cleanRegional(supp.p2Body, lang);
      let p2Raw: string;
      if (suppP2) {
        const formattedSuppP2 = hasShortColonPrefix(suppP2) || !p2Lead ? suppP2 : `${p2Lead} ${suppP2}`;
        if (isGenericStaticCh && suppP2.length >= 60) {
          p2Raw = formattedSuppP2;
        } else {
          const baseP2Slice = keepFullBaseCh ? cleanedBaseP2 : takeLeadSentences(cleanedBaseP2, 200);
          p2Raw = baseP2Slice ? `${formattedSuppP2} ${baseP2Slice}` : formattedSuppP2;
        }
      } else {
        p2Raw = p2Lead ? `${p2Lead} ${cleanedBaseP2}` : cleanedBaseP2;
      }

      // Paragraph 3: Ground closing takeaway in chart + edition progression
      const suppP3 = cleanRegional(supp.p3Body, lang);
      const p3Raw =
        suppP3.length >= 50
          ? isGenericStaticCh || !keepFullBaseCh
            ? suppP3
            : `${suppP3} ${takeLeadSentences(baseP3, 200)}`
          : baseP3;

      // Reflection: Strip cloned "Pause & Check:" and vary per chapter & edition (preserve trailing colon on lead)
      const rawRefl = cleanRegional(pick6(item.reflection, lang), lang);
      const cleanedRefl = cleanRegional(stripFormulaicPauseLead(rawRefl), lang);
      const reflLeadRaw = cleanRegional(buildNonRepetitiveReflectionLead(item.n, arch.edition, lang).replace(/:\s*$/, ""), lang);
      const reflLead = reflLeadRaw ? `${reflLeadRaw}:` : "";
      const suppRefl = cleanRegional(supp.reflectionNote, lang);
      const cleanedSuppRefl = suppRefl && hasShortColonPrefix(suppRefl) ? suppRefl : (suppRefl ? stripFormulaicPauseLead(suppRefl) : "");
      const finalGuidance = fixComposedPunctuation(
        cleanedSuppRefl
          ? hasShortColonPrefix(cleanedSuppRefl) || !reflLead
            ? cleanedSuppRefl
            : `${reflLead} ${cleanedSuppRefl}`
          : reflLead
            ? `${reflLead} ${cleanedRefl}`
            : cleanedRefl
      );

      return {
        chapterNumber: item.n,
        sectionNumber: item.sec,
        sectionTitle: cleanRegional(item.secTitle, lang),
        title: cleanRegional(pick6(item.title, lang), lang),
        icon: item.icon,
        question: dynamicQuestion,
        promptEyebrow: cleanRegional(headerMeta.promptEyebrow, lang),
        promptLabel: cleanRegional(headerMeta.promptLabel, lang),
        storyHook: dynamicHook,
        paragraphs: [
          heroParagraph1,
          fixComposedPunctuation(expandTo5Lines(fixComposedPunctuation(p2Raw), layer.extP2)),
          fixComposedPunctuation(expandTo5Lines(fixComposedPunctuation(p3Raw), layer.extP3)),
        ],
        precisionAnchors: item.anchors,
        guidanceBadge: cleanRegional(pick6(item.badge, lang), lang),
        practicalGuidance: finalGuidance,
        visualType: item.visual,
        visualSummary: layer.visualSummary,
      };
    });
}
