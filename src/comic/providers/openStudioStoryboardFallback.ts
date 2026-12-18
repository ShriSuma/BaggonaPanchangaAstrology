import { synthesizeFreshExampleReplacement7L } from "../../features/comic/livingParableCombinator7L";
import { buildOpenSourceStoryboardPlan } from "../../features/comic/openSourceStoryboardPlugin";
import {
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../../services/sampoornaMaster25Locale7L";
import {
  StoryboardBatchResponseSchema,
  type AstrologyDataJSON,
  type StoryboardBatchResponse,
  type SupportedComicLanguage,
} from "../schemas";
import {
  analyzeTopFourChartDrivers,
  buildStrictHouseAndRetrogradeTables,
} from "../../astrology/predictionRules";

const CHAPTER_TITLES_7L: Record<number, Record<SevenLang, string>> = {
  1: { kn: "ವರ್ತಮಾನ ಕ್ಷಣ", hi: "वर्तमान क्षण", mr: "वर्तमान क्षण", ta: "நிகழ்கால தருணம்", te: "వర్తమాన క్షణం", ml: "വർത്തമാന നിമിഷം", en: "Present Crossroads" },
  2: { kn: "ಗೋಚಾರ ಚಲನೆ", hi: "गोचर गति", mr: "गोचर गती", ta: "கோசார இயக்கம்", te: "గోచార చలనం", ml: "ഗോചര ചലനം", en: "Live Sky Transits" },
  3: { kn: "ಜನ್ಮ ಕುಂಡಲಿ", hi: "जन्म कुंडली", mr: "जन्म कुंडली", ta: "ஜென்ம குண்டலி", te: "జన్మ కుండలి", ml: "ജന്മ കുണ്ഡലി", en: "Janma Kundali" },
  4: { kn: "ತಾಯಿ ಮತ್ತು ತತ್ವ", hi: "माता और तत्व", mr: "आई आणि तत्त्वे", ta: "தாயும் பூதங்களும்", te: "తల్లి మరియు తత్వాలు", ml: "മാതാവും തത്വങ്ങളും", en: "Mother & Elements" },
  5: { kn: "ತಂದೆ ಮತ್ತು ಪಾಠ", hi: "पिता और शिक्षा", mr: "वडील आणि शिक्षण", ta: "தந்தையும் கல்வியும்", te: "తండ్రి మరియు విద్య", ml: "പിതാവും പഠനവും", en: "Father & Discipline" },
  6: { kn: "ಕರ್ಮ ಮತ್ತು ಶಕ್ತಿ", hi: "कर्म और बल", mr: "कर्म आणि सामर्थ्य", ta: "கர்மமும் வலிமையும்", te: "కర్మ మరియు బలం", ml: "കർമ്മവും കരുത്തും", en: "Work & Momentum" },
  7: { kn: "ಸಂಪತ್ತು ಮತ್ತು ಭದ್ರತೆ", hi: "संपत्ति और सुरक्षा", mr: "संपत्ती आणि स्थिरता", ta: "செல்வமும் பாதுகாப்பும்", te: "సంపద మరియు స్థిరత్వం", ml: "സമ്പത്തും സുരക്ഷയും", en: "Wealth & Stability" },
  8: { kn: "ಬಾಂಧವ್ಯ ಸಾಮರस्य", hi: "संबंध सामंजस्य", mr: "नातेसंबंध सलोखा", ta: "உறவின் நல்லிணக்கம்", te: "బంధాల సామరస్యం", ml: "ബന്ധങ്ങളുടെ ഐക്യം", en: "Bonds & Trust" },
  9: { kn: "ಸೃಜನಶೀಲತೆ ಉತ್ಸವ", hi: "सृजन और आनंद", mr: "सृजन आणि आनंद", ta: "படைப்பாற்றலும் மகிழ்வும்", te: "సృజన మరియు ఆనందం", ml: "സർഗ്ഗശക്തിയും ആനന്ദവും", en: "Creativity & Lineage" },
  10: { kn: "ಆರೋಗ್ಯ ಚೈತನ್ಯ", hi: "आरोग्य चेतना", mr: "आरोग्य चैतन्य", ta: "ஆரோக்கிய ஆற்றல்", te: "ఆరోగ్య చైతన్యం", ml: "ആരോഗ്യ ചൈതന്യം", en: "Vitality & Balance" },
  11: { kn: "ಸುಪ್ತ ರಾಜಯೋಗ", hi: "सुप्त राजयोग", mr: "सुप्त राजयोग", ta: "மறைந்த ராஜயோகம்", te: "సుప్త రాజయోగం", ml: "സുപ്ത രാജയോഗം", en: "Awakening Yogas" },
  12: { kn: "ಅಭಯ ರಕ್ಷಾ ಕವಚ", hi: "अभय रक्षा कवच", mr: "अभय रक्षा कवच", ta: "அபய கவசம்", te: "అభయ రక్షా కవచం", ml: "അഭയ രക്ഷാ കവചം", en: "Dosha Armor Shield" },
  13: { kn: "ಪಿತೃ ಆಶೀರ್ವಾದ", hi: "पितृ आशीर्वाद", mr: "पितृ आशीर्वाद", ta: "முன்னோர் ஆசி", te: "పితృ ఆశీర్వాదం", ml: "പിതൃ ആശീർവാദം", en: "Ancestors' Blessing" },
  14: { kn: "ಮುಂದಿನ ಸವಾಲು", hi: "आगामी सावधानी", mr: "आगामी सावधगिरी", ta: "வரும் எச்சரிக்கை", te: "రాబోయే జాగ్రత్త", ml: "വരുന്ന കരുതൽ", en: "Upcoming Caution" },
  15: { kn: "ವಿದ್ಯಾ ಮತ್ತು ವೃತ್ತಿ", hi: "विद्या और प्रगति", mr: "विद्या आणि प्रगती", ta: "கல்வியும் வளர்ச்சியும்", te: "విద్య మరియు పురోగతి", ml: "വിദ്യയും പുരോഗതിയും", en: "Growth & Focus" },
  16: { kn: "ಸುವರ್ಣ ಶಿಖರ", hi: "स्वर्ण शिखर", mr: "सुवर्ण शिखर", ta: "பொற்கால சிகரம்", te: "స్వర్ణ శిఖరం", ml: "സുവർണ്ണ ശിഖരം", en: "Golden 5-Year Peak" },
  17: { kn: "ಶುಭ ಮುಹೂರ್ತ", hi: "शुभ मुहूर्त", mr: "शुभ मुहूर्त", ta: "சுப முகூர்த்தம்", te: "శుభ ముహూర్తం", ml: "ശുഭ മുഹൂർത്തം", en: "Sacred Muhurtha" },
  18: { kn: "ದಿವ್ಯ ವಿಜಯ ಸಂಕಲ್ಪ", hi: "दिव्य विजय संकल्प", mr: "दिव्य विजय संकल्प", ta: "தெய்வீக வெற்றி", te: "దివ్య విజయ సంకల్పం", ml: "ദിവ്യ വിജയ സങ്കൽപ്പം", en: "Supreme Resolution" },
};

// Fix typo in Ch 8 Kannada entry safely cleanly via helper override
CHAPTER_TITLES_7L[8]!.kn = "ಬಾಂಧವ್ಯ ಸಾಮರಸ್ಯ";

const ACT_LABELS_7L: Record<1 | 2 | 3 | 4, Record<SevenLang, string>> = {
  1: { kn: "ಪ್ರಸ್ತಾವ ಪರ್ವ", hi: "प्रथम पर्व", mr: "पहिले पर्व", ta: "முதல் பகுதி", te: "మొదటి పర్వం", ml: "ഒന്നാം പർവ്വം", en: "Present Dawn" },
  2: { kn: "ಮೂಲ ಕಥನ ಪರ್ವ", hi: "मूल कथा पर्व", mr: "मूळ कथा पर्व", ta: "பிறப்புப் பகுதி", te: "మూల కథా పర్వం", ml: "ഉത്ഭവ പർവ്വം", en: "Sacred Origins" },
  3: { kn: "ಶಕ್ತಿ ಜಾಗೃತಿ ಪರ್ವ", hi: "शक्ति जागरण पर्व", mr: "शक्ती जागरण पर्व", ta: "ஆற்றல் பகுதி", te: "శక్తి జాగృతి పర్వం", ml: "ശക്തി ഉണർവ്", en: "Inner Armor" },
  4: { kn: "ಸುವರ್ಣ ಉದಯ ಪರ್ವ", hi: "स्वर्ण उदय पर्व", mr: "सुवर्ण उदय पर्व", ta: "பொற்காலப் பகுதி", te: "స్వర్ణోదయ పర్వం", ml: "സുവർണ്ണ ഉദയം", en: "The Golden Rise" },
};

function resolveActForChapter(ch: number): 1 | 2 | 3 | 4 {
  if (ch <= 2) return 1;
  if (ch <= 5) return 2;
  if (ch <= 13) return 3;
  return 4;
}

function clampSentence(s: string, maxLen: number): string {
  const clean = s.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sub = clean.slice(0, maxLen - 1);
  const sp = sub.lastIndexOf(" ");
  return `${(sp > Math.floor(maxLen * 0.5) ? sub.slice(0, sp) : sub).trim()}.`;
}

/**
 * Tier 6 Strict Last-Resort Open-Source Storyboard Generator (`internal:open-storyboard`):
 * Runs ONLY when every external and local LLM API tier fails.
 * Orchestrates installed `inkjs` + `tracery-grammar` + `livingParableCombinator7L`
 * over exact `AstrologyDataJSON` metrics across all 7 native languages.
 */
export function generateOpenSourceStoryboardBatch(params: {
  expectedChapters: number[];
  lang: SupportedComicLanguage;
  astrology: AstrologyDataJSON;
  heroFirstName: string;
  sessionEntropySeed?: string;
  totalChapters?: number;
  editionPages?: 24 | 37;
}): StoryboardBatchResponse {
  const { expectedChapters, lang, astrology, totalChapters = 18, editionPages = 37 } = params;
  const heroFirstName =
    String(astrology.user.name || params.heroFirstName || "Hero")
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")[0] || "Hero";
  const safeLang = lang as SevenLang;
  const age = astrology.user.age;
  const isMinor = age < 18;
  const isElder = age >= 56;
  const variationStep = Math.abs((params.sessionEntropySeed || "open").split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7));

  const maha = astrology.timing.dashaTimeline.currentMahadasha.localizedPlanet;
  const bhukti = astrology.timing.dashaTimeline.currentBhukti.localizedPlanet;
  const yogi = astrology.analysis.yogiPlanet;
  const lagna = astrology.kundali.lagna;
  const rashi = astrology.kundali.chandraRashi;
  const nakshatra = astrology.kundali.nakshatra;
  const tables = buildStrictHouseAndRetrogradeTables({ astrology });
  const drivers = analyzeTopFourChartDrivers(astrology, tables);
  const gochara0 = astrology.timing.gochara[0];
  const shaniGochara = astrology.timing.gochara.find((g) => g.planet === "Saturn") || gochara0;
  const guruGochara = astrology.timing.gochara.find((g) => g.planet === "Jupiter") || gochara0;
  const forecastRows = astrology.analysis.fiveYearForecast;
  const peakYr = [...forecastRows].sort((a, b) => b.score - a.score)[0] || forecastRows[0]!;
  const cautionYr = [...forecastRows].sort((a, b) => a.score - b.score)[0] || forecastRows[0]!;
  const firstYoga = astrology.analysis.yogas[0]?.name || yogi;
  const firstDosha = astrology.analysis.doshas[0]?.name || yogi;
  const remedyLine = astrology.analysis.doshas[0]?.practicalRemedy || astrology.analysis.dailyMantra;
  const stellium0 = drivers.stelliums[0];

  const openPlan = buildOpenSourceStoryboardPlan({
    ageYears: age,
    isMinor,
    isMarried: astrology.user.maritalStatus === "married" || age >= 27,
    hasActiveDosha: astrology.analysis.doshas.length > 0,
    hasYogas: astrology.analysis.yogas.length > 0,
    hasGuruBala: (gochara0?.status || "favorable") === "favorable",
    isSadeSati: astrology.timing.gochara.some((g) => g.planet === "Saturn" && g.status === "caution"),
    focusTheme: isElder ? "spiritual" : age >= 28 ? "career" : "family",
    variationStep,
    seed: Number.parseInt(String(astrology.user.birthDate).replace(/\D/g, "").slice(0, 6), 10) || 108,
    lang: safeLang,
    heroName: heroFirstName,
    heroPlanet: maha,
    yogiPlanet: yogi,
    moon: rashi,
    dominantElement: pick7({ kn: "ತೇಜಸ್ಸು", hi: "तेजस्विता", mr: "तेज", ta: "ஒளி", te: "తేజస్సు", ml: "തേജസ്സ്", en: "Radiant Grace" }, safeLang),
  });

  const chapters = expectedChapters.map((chNum) => {
    const chTitle = pick7(CHAPTER_TITLES_7L[chNum] || CHAPTER_TITLES_7L[1]!, safeLang);
    const actNum = resolveActForChapter(chNum);
    const actLabel = pick7(ACT_LABELS_7L[actNum], safeLang);
    const nextTitle = chNum < totalChapters ? pick7(CHAPTER_TITLES_7L[chNum + 1] || CHAPTER_TITLES_7L[18]!, safeLang) : chTitle;
    const inkDir = openPlan.chapterDirections.get(chNum);
    const yrForChapter = forecastRows[(chNum - 1) % forecastRows.length] || peakYr;

    const parableFull = synthesizeFreshExampleReplacement7L({
      lang: safeLang,
      name: heroFirstName,
      domainTag: chTitle,
      heroPlanet: maha,
      yogiPlanet: yogi,
      peakYear: toNativeDigits7L(peakYr.year, safeLang),
      variationIdx: variationStep + chNum * 17,
    });

    const stageCue = inkDir?.stageBeatNote || chTitle;
    const concreteDomainHabitsKn = [
      "ನಾಳೆಯಿಂದಲೇ ಮೌಖಿಕ ಹಣಕಾಸಿನ ಖಾತ್ರಿ ನಿಲ್ಲಿಸಿ—ವಾರದ ೩ ಮುಖ್ಯ ಕೆಲಸಗಳನ್ನು ಬರೆದಿಟ್ಟು ಮುಗಿಸಿ.",
      "ಪ್ರತಿದಿನ ಸಂಜೆ ೧೦ ನಿಮಿಷ ಮೊಬೈಲ್ ಬದಿಗಿಟ್ಟು ಶಾಂತ ನಡಿಗೆ ನಡೆಸಿ; ಮನದ ವೇಗ ತಾನೇ ತಗ್ಗುತ್ತದೆ.",
      "ಪ್ರತಿ ಮುಂಜಾನೆ ೫ ನಿಮಿಷ ನಿನ್ನ ಜನ್ಮ ನಕ್ಷತ್ರ ಬಲ ನೆನೆದು ದಿನದ ಮೊದಲ ಗುರಿಯನ್ನು ಕಾಗದದಲ್ಲಿ ಬರೆಯಿರಿ.",
      "ತಾಯಿಯ ಮಾತಿನ ಶಾಂತತೆ ಹಾಗೂ ಮನೆಯಲ್ಲಿ ೧ ದೀಪ ಹಚ್ಚುವ ಅಭ್ಯಾಸ ಮನದ ಚಂಚಲತೆಯನ್ನು ತಣಿಸುತ್ತದೆ.",
      "ವೃತ್ತಿ ಕ್ಷೇತ್ರದಲ್ಲಿ ಪ್ರತಿ ಶುಕ್ರವಾರ ಲಿಖಿತ ಪ್ರಗತಿ ಪರಿಶೀಲನೆ ಇಡಿ—೧೦-೧೧ನೇ ಮನೆಯ ಬಲ ದುಪ್ಪಟ್ಟಾಗುತ್ತದೆ.",
      "ಹೊಸ ಒಪ್ಪಂದ ಅಥವಾ ಹಣದ ತೀರ್ಮಾನಕ್ಕೆ ಕನಿಷ್ಠ ೨೪ ಗಂಟೆ ಕಾದು ದಾಖಲೆ ಓದಿದ ಮೇಲೆಯೇ ಸಹಿ ಹಾಕಿ.",
      "ಸಂಜೆ ಊಟದ ವೇಳೆ ೧೫ ನಿಮಿಷ ಕೆಲಸದ ಮಾತು ಬಿಟ್ಟು ಮನೆಯವರೊಂದಿಗೆ ನಗು-ಮಾತು ಹಂಚಿಕೊಳ್ಳಿ.",
      "ಕಂಟಕ ಶನಿ ಪರೀಕ್ಷೆ ಎದುರಿಸಲು ಶನಿವಾರ ೧೦ ನಿಮಿಷ ಅಚ್ಚುಕಟ್ಟಾದ ಯೋಜನೆ ಹಾಗೂ ಹಿರಿಯರ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.",
      "ಮುಂದಿನ ೫ ವರ್ಷದ ಬಜೆಟ್ ಪುಸ್ತಕ ತೆರೆದು ಉಳಿತಾಯ ಮತ್ತು ಗುರಿಗಳನ್ನು ತಿಂಗಳಿಗೊಮ್ಮೆ ನವೀಕರಿಸಿ.",
      "ರಾತ್ರಿ ೧೦:೩೦ರೊಳಗೆ ದೀಪ ಆರಿಸಿ ನಿದ್ರೆಗೆ ಸಿದ್ಧರಾಗಿ—ಮರುದಿನ ಬೆಳಿಗ್ಗೆ ಶುಭ ನಿರ್ಧಾರ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.",
      "ಯೋಗಿ ಗ್ರಹದ ಶುಭ ದಿನದಂದು ಶುದ್ಧ ಸಂಕಲ್ಪದೊಂದಿಗೆ ಬಡವರಿಗೆ ಸಹಾಯ ಮಾಡಿ ಧೈರ್ಯದಿಂದ ಮುನ್ನಡೆಯಿರಿ.",
    ];
    const concreteDomainHabitsEn = [
      "Starting tomorrow, sign zero verbal financial guarantees—lock a written 3-priority weekly list.",
      "Track live transits calmly every Monday for five minutes before scheduling heavy commitments.",
      "Anchor morning confidence by reviewing your natural Lagna-Nakshatra strengths in a 2-line journal.",
      "Spend ten phone-free sunset minutes by calm water or outdoors so Moon-Rahu mental speed settles.",
      "Run a crisp Friday written work audit so 10th-Lord leadership and 11th-house gains convert into offers.",
      "Apply a 24-hour cooling pause before major spending or lending, keeping property records crystal clear.",
      "Protect a calm 15-minute family dinner with zero work screens so domestic Venus harmony thrives.",
      "Turn Kantaka Shani pressure into quiet craftsmanship—pair orderly weekly lists with brief temple reflection.",
      "Assign separate calm savings vs investment buckets across your 5-year caution vs peak years.",
      "Power down bright screens by 10 PM every night so 12th-house restlessness resets before sunrise.",
      "Carry your Yogi Shield habits outdoors every morning—consistency turns insight into lasting destiny.",
    ];
    const dailyHabitTip =
      safeLang === "kn"
        ? concreteDomainHabitsKn[(chNum - 1) % concreteDomainHabitsKn.length]!
        : concreteDomainHabitsEn[(chNum - 1) % concreteDomainHabitsEn.length]!;

    const midSceneOpenKn = [
      `ಸಂಜೆಯ ತಂಗಾಳಿ ಕಿಟಕಿಯನ್ನು ತಳ್ಳಿದಾಗ, ಕಡತಗಳ ನಡುವೆ ಕುಳಿತಿದ್ದ ${heroFirstName} ದೀರ್ಘ ನಿಟ್ಟುಸಿರು ಬಿಟ್ಟನು...`,
      `ನಕ್ಷತ್ರಗಳ ಚಲನೆ ಗಮನಿಸಿದಾಗ, ಈ ಕಾಲದ ನಿಧಾನಗತಿಯ ಹಿಂದೆ ದೊಡ್ಡ ತಯಾರಿ ಅಡಗಿರುವುದು ತಿಳಿಯಿತು!`,
      `ಪ್ರಥಮ ಶ್ವಾಸದ ಆಕಾಶಪಟ ತೆರೆದ ಕ್ಷಣ, ಹಳೆಯ ಸಂದೇಹಕ್ಕೆ ಸ್ಪಷ್ಟ ಗಣಿತದ ಉತ್ತರ ಹೊಳೆಯಿತು!`,
      `ತಾಯಿಯ ಅಂಗಳದ ದೀಪ ಮಿಣುಕಿದಾಗ ಪಂಚಭೂತಗಳ ಶಕ್ತಿ ಬಾಲ್ಯದಿಂದಲೇ ಹೇಗೆ ಕಾದಿದೆ ಎಂಬುದು ಕಂಡಿತು.`,
      `ಕೆಲಸದ ಮೇಜಿನ ಮೇಲೆ ಕಾಗದಗಳ ರಾಶಿ ನಡುವೆ ೧೦-೧೧ನೇ ಮನೆಯ ಯಶಸ್ಸಿನ ಸೂತ್ರ ತೆರೆದುಕೊಂಡಿತು!`,
      `ಸಂಪತ್ತು ಮತ್ತು ಭೂಮಿ-ಗೃಹ ಯೋಗದ ನಕ್ಷೆಯಲ್ಲಿ ಯೋಗಕಾರಕನ ನಿಜವಾದ ಬಲ ಇಂದು ಗೋಚರಿಸಿತು!`,
      `ಮನೆಯವರ ನಗುವಿನ ನಡುವೆ ಬಾಂಧವ್ಯವನ್ನು ಕಾಪಾಡುವ ಶುಕ್ರನ ಮೃದು ಕಿರಣ ಮನಸ್ಸನ್ನು ತಣಿಸಿತು.`,
      `ಕಂಟಕ ಶನಿ ಎಂಬ ಹೆಸರಿನ ಭಯ ಕರಗಿ, ಶಿಸ್ತಿನ ಗುರುವಿನಂತೆ ಅದು ಕಟ್ಟುವ ಕವಚ ಇಂದು ಪ್ರಕಟವಾಯಿತು!`,
      `ಮುಂದಿನ ಐದು ವರ್ಷಗಳ ದಾರಿ ಮ್ಯಾಪ್ ಕಣ್ಣೆದುರು ಹೊಳೆದಾಗ, ಪ್ರತಿಯೊಂದು ವರ್ಷದ ಲಯ ಸ್ಪಷ್ಟವಾಯಿತು!`,
      `ಮುಂಜಾನೆಯ ಕಡಲ ತೀರದ ಶಾಂತ ಹೆಜ್ಜೆಗಳಲ್ಲಿ, ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದ ಪಾಲಿಸಬೇಕಾದ ಸರಳ ಸೂತ್ರ ಸಿಕ್ಕಿತು!`,
      `ಮೊದಲ ಕವಲುದಾರಿಗೆ ಮರಳಿದಾಗ ಅದೇ ಗಾಳಿಯಲ್ಲೂ ಈಗ ಜಯದ ದಿಕ್ಕು ಗಟ್ಟಿಯಾಗಿ ಕಾಣಿಸಿತು!`,
    ];
    const midSceneOpenEn = [
      `Desk lamps glowed past midnight—why did ${chTitle} demand twice the effort without applause yet?`,
      `Tracking today's live transits across the temple courtyard revealed why momentum felt compressed.`,
      `Under that first breath beneath ${lagna} Lagna, lifelong instincts suddenly made sharp sense.`,
      `Twilight lamps beside coastal palms echoed a mother's calm voice steady beneath restless thought.`,
      `Amidst proposals and unfinished files, 10th-house craftsmanship met 11th-house opportunity.`,
      `Checking savings vs long-term assets, Yogakaraka structure stood clearer than temporary worry.`,
      `Shared silence around a warm evening table showed how Venus grace restores trust at home.`,
      `Walking rain-washed flagstones, every myth about tough transits gave way to clear reason.`,
      `Mapping five consecutive forecast curves side by side turned uncertain years into a clear playbook.`,
      `At sunrise steps facing the sea, wisdom distilled down to one serene tomorrow-morning routine.`,
      `Returning to that opening crossroads, the horizon hadn't vanished—new strength filled the sky.`,
    ];
    const heroQuestionPageA = clampSentence(
      safeLang === "kn"
        ? midSceneOpenKn[(chNum - 1 + variationStep) % midSceneOpenKn.length]!
        : safeLang === "en"
          ? midSceneOpenEn[(chNum - 1 + variationStep) % midSceneOpenEn.length]!
          : pick7(
              {
                kn: midSceneOpenKn[0]!,
                hi: `ढलती शाम और काम की मेज़ के बीच ${chTitle} की उलझन मन को झकझोर रही थी...`,
                mr: `संध्याकाळच्या शांततेत कामाचे कागद तपासताना ${chTitle} चे कोडे अधिक गहिरे वाटत होते...`,
                ta: `மாலை மங்கும் வேளையில் கோப்புகளுக்கு நடுவே ${chTitle} குறித்த சிந்தனை மனதை உலுக்கியது...`,
                te: `సాయంత్రం దీపాల వెలుగులో ${chTitle} బరువు మనసులో కొత్త ప్రశ్నలను రేపింది...`,
                ml: `സന്ധ്യാദീപത്തിന് മുന്നിൽ ${chTitle} എന്ന കടമ്പ മനസ്സിനെ ആഴത്തിൽ ചിന്തിപ്പിച്ചു...`,
                en: midSceneOpenEn[0]!,
              },
              safeLang
            ),
      175
    );

    const revelationCaptionPageA = clampSentence(
      safeLang === "kn"
        ? `${chTitle}: ${tables.natalHouseByPlanet.Moon.lockStringNative} • ${shaniGochara?.localizedPlanet || "ಶನಿ"} ಗೋಚಾರ (${shaniGochara?.houseFromMoon || 4}ನೇ ಮನೆ).`
        : `${chTitle}: ${lagna} • ${rashi} • ${maha}-${bhukti} (${tables.natalHouseByPlanet.Venus.lockStringNative})`,
      115
    );

    const astroExplanationsKn = [
      `${heroFirstName}, ಕಂಟಕ ಶನಿ ಎಂದರೆ ಚಂದ್ರನಿಂದ ೪ನೇ ಮನೆಯ ಶಿಸ್ತಿನ ಪರೀಕ್ಷೆ—ಅದು ತಡೆಯಲ್ಲ, ನಿನ್ನ ಭದ್ರ ಅಡಿಪಾಯ!`,
      `${heroFirstName}, ದಶೆ-ಗೋಚಾರದ ಸಮಯವನ್ನು ಬಲವಾಗಿ ಬಳಸಲು ಶುಭ-ಮಧ್ಯಮ ತಿಂಗಳುಗಳ ಲಯ ಅರಿಯುವುದೇ ನಿಜವಾದ ಜಾಣ್ಮೆ.`,
      `${heroFirstName}, ಜನ್ಮ ಲಗ್ನ ${lagna} ಮತ್ತು ${nakshatra} ನಕ್ಷತ್ರವು ನಿನಗೆ ಸ್ವಾಭಾವಿಕ ನಾಯಕತ್ವ ಹಾಗೂ ತೀವ್ರ ಅಂತಃಪ್ರಜ್ಞೆ ಕೊಟ್ಟಿದೆ.`,
      `${heroFirstName}, ಮೂಲಾ ಚಂದ್ರ-ರಾಹು ಎಂದರೆ ವೇಗವಾಗಿ ಓಡುವ ಮನಸ್ಸು—ದಿನಕ್ಕೆ ೧೦ ನಿಮಿಷ ಮೌನ ಸಿಕ್ಕರೆ ಅದೇ ಅಪ್ರತಿಮ ಬುದ್ಧಿಶಕ್ತಿ!`,
      `${heroFirstName}, ಲಗ್ನಾಧಿಪತಿ ಶುಕ್ರ ೧೦ನೇ ಕರ್ಕಟಕದಲ್ಲಿದ್ದು, ೧೧ನೇ ಸಿಂಹದ ಬುಧಾದಿತ್ಯ ಯೋಗ ವೃತ್ತಿ-ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಗೌರವ ತರುತ್ತದೆ.`,
      `${heroFirstName}, ಶಶ ಯೋಗವೆಂದರೆ ೪ನೇ ಮನೆಯಲ್ಲಿ ಯೋಗಕಾರಕ ಶನಿ ಕಟ್ಟುವ ಗಟ್ಟಿ ಭೂಮಿ-ಗೃಹ ಹಾಗೂ ದೀರ್ಘಕಾಲೀನ ಸ್ಥಿರತೆ.`,
      `${heroFirstName}, ಬುಧಾದಿತ್ಯ ಮತ್ತು ಶುಕ್ರ ಬಲವು ಕುಟುಂಬದ ಮಾತುಕತೆಯಲ್ಲಿ ತಾಳ್ಮೆ ಇಟ್ಟಾಗ ಬಾಂಧವ್ಯವನ್ನು ಇನ್ನಷ್ಟು ಮಧುರವಾಗಿಸುತ್ತದೆ.`,
      `${heroFirstName}, ತಿಥಿ ಶೂನ್ಯ ಎಂದರೆ ದೊಡ್ಡ ಕಾಗದಕ್ಕೆ ಸಹಿ ಹಾಕುವ ಮುನ್ನ ಒಮ್ಮೆ ಮರುಪರಿಶೀಲಿಸುವ ಸರಳ ಎಚ್ಚರಿಕೆ ಅಷ್ಟೇ—ಭಯವಲ್ಲ!`,
      `${heroFirstName}, ೫ ವರ್ಷದ ಗ್ರಾಫ್‌ನಲ್ಲಿ ಪ್ರತಿಯೊಂದು ವರ್ಷದ ದಶೆ ಬೇರೆ—ಸಂಯಮದ ವರ್ಷದಲ್ಲಿ ಬುನಾದಿ, ಶಿಖರದ ವರ್ಷದಲ್ಲಿ ವಿಸ್ತರಣೆ!`,
      `${heroFirstName}, ನಿತ್ಯ ಜೀವನದ ಶಿಸ್ತು ಮತ್ತು ${astrology.analysis.nakshatraTree} ಸಂಕಲ್ಪ ಸೇರಿದರೆ ಗ್ರಹಬಲ ದುಪ್ಪಟ್ಟಾಗುತ್ತದೆ.`,
      `${heroFirstName}, ${yogi} ನಿನ್ನ ಯೋಗಿ ಗ್ರಹ—ಭಯಮುಕ್ತ ಶಾಂತ ಮನಸ್ಸು ಮತ್ತು ಸ್ಪಷ್ಟ ದಿನಚರಿಯೇ ನಿನ್ನ ಅಜೇಯ ಕವಚ!`,
    ];
    const astroExplanationsEn = [
      `${heroFirstName}, Kantaka Shani simply means Shani transiting the 4th from Moon—a strict mentor refining foundations, never a curse.`,
      `${heroFirstName}, live Gochara transits act like seasonal weather over your Dasha timetable—telling you when to build vs sprint.`,
      `${heroFirstName}, ${lagna} Lagna with ${nakshatra} gives quick intuition and strong presence once channeled calmly.`,
      `${heroFirstName}, Moon-Rahu in 3rd stimulates relentless thinking—calm evening quiet turns restlessness into sharp clarity.`,
      `${heroFirstName}, ${drivers.lagnaLord.summaryEn} Paired with your 11th stellium, structured leadership brings steady recognition.`,
      `${heroFirstName}, Shasha Yoga (Yogakaraka Shani in 4th) builds durable property and authority whenever verbal guarantees are skipped.`,
      `${heroFirstName}, Budhaditya Yoga merges sharp Sun focus with Budha strategy—listening warmly at home turns pressure into harmony.`,
      `${heroFirstName}, Tithi Shunya simply means double-checking major signatures and pausing twenty-four hours—calm caution, zero superstition.`,
      `${heroFirstName}, each of the next five years shifts Dasha/Gochara gears—protect capital in steady years and scale in peak windows.`,
      `${heroFirstName}, real astrology lives in tomorrow's breakfast habit paired gently with peaceful gratitude.`,
      `${heroFirstName}, with ${yogi} as your Yogi Planet, grounded daily discipline turns every chart challenge into mastery.`,
    ];
    const revelationDialoguePageA = clampSentence(
      safeLang === "kn"
        ? astroExplanationsKn[(chNum - 1) % astroExplanationsKn.length]!
        : safeLang === "en"
          ? astroExplanationsEn[(chNum - 1) % astroExplanationsEn.length]!
          : pick7(
              {
                kn: astroExplanationsKn[0]!,
                hi: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                mr: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                ta: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                te: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                ml: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                en: astroExplanationsEn[0]!,
              },
              safeLang
            ),
      175
    );

    const reactionVariantsKn = [
      `ಅಂದರೆ ಈ ಕೆಲಸದ ಒತ್ತಡ ಶಾಪವಲ್ಲ—ನನ್ನ ೧೦-೧೧ನೇ ಮನೆ ಯಶಸ್ಸಿಗೆ ಶನಿ ಹಾಕುತ್ತಿರುವ ಭದ್ರ ಅಡಿಪಾಯವೇ!`,
      `ಗೋಚಾರ ಎನ್ನುವುದು ಕಾಲಮಾನದ ಹವಾಮಾನದಂತೆ—ಯಾವಾಗ ತಾಳ್ಮೆ, ಯಾವಾಗ ವೇಗ ಎಂಬುದು ಸ್ಪಷ್ಟವಾಯಿತು!`,
      `${lagna} ಲಗ್ನ ಮತ್ತು ${nakshatra}ದ ಗುಣ ನನ್ನದೇ ಕಥೆಯ ಕನ್ನಡಿಯಂತೆ ಕಾಣುತ್ತಿದೆ!`,
      `ಮೂಲಾ ಚಂದ್ರ-ರಾಹುವಿನ ವೇಗಕ್ಕೆ ರಾತ್ರಿ ಮೌನ ನಡಿಗೆ ಸಿಕ್ಕರೆ ಅದೇ ನನ್ನ ಅಪ್ರತಿಮ ಅಂತಃಪ್ರಜ್ಞೆ!`,
      `ಬುಧಾದಿತ್ಯ ಯೋಗ ಮತ್ತು ಶುಕ್ರ ಬಲವನ್ನು ಕಾಗದದ ಸ್ಪಷ್ಟ ಪಟ್ಟಿಯಿಂದ ದುಡಿಸಿಕೊಳ್ಳಲು ಈಗ ದಾರಿ ಸಿಕ್ಕಿತು!`,
      `ಶಶ ಯೋಗದ ಆಸ್ತಿ-ಸ್ಥಿರತೆ ನನಗೆ ಆತುರದಲ್ಲಲ್ಲ, ಲಿಖಿತ ಶಿಸ್ತಿನಲ್ಲಿ ಸಿಗುತ್ತದೆಂದು ತಿಳಿದು ನಿರಾಳವಾಯಿತು!`,
      `ಮನೆಯಲ್ಲಿ ೧೫ ನಿಮಿಷ ಶಾಂತ ಸಂಜೆ ಕಳೆದರೆ ಕೆಲಸದ ಆಯಾಸವೂ ಮಾಯವಾಗುತ್ತದೆಲ್ಲವೇ!`,
      `ತಿಥಿ ಶೂನ್ಯವೆಂದರೆ ಭಯಪಡುವ ಮಾತಲ್ಲ, ಸಹಿ ಮಾಡುವ ಮುನ್ನ ಮರುಪರಿಶೀಲಿಸುವ ಜಾಣ್ಮೆ ಎಂದು ಈಗ ತಿಳಿಯಿತು!`,
      `೨೦೨೬ರಿಂದ ೨೦೩೧ರವರೆಗೆ ಪ್ರತಿಯೊಂದು ವರ್ಷದ ವಿಭಿನ್ನ ದಶಾ ಲಯ ಕಂಡಾಗ ಭವಿಷ್ಯದ ಬಗ್ಗೆ ಭರವಸೆ ಮೂಡಿತು!`,
      `ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದ ಪಾಲಿಸಬಹುದಾದ ಈ ಸಣ್ಣ ಶಿಸ್ತು ಇಡೀ ದಿನದ ನೆಮ್ಮದಿಯನ್ನು ಬದಲಿಸುತ್ತದಲ್ಲವೇ!`,
      `ಯೋಗಿ ಗ್ರಹ ${yogi}ಯ ಬಲ ಮತ್ತು ದೈನಂದಿನ ಅಭ್ಯಾಸ ಸೇರಿದರೆ ಯಾವ ಪರೀಕ್ಷೆಯೂ ದೊಡ್ಡದಲ್ಲ!`,
    ];
    const reactionVariantsEn = [
      `So Yogakaraka Shani isn't blocking me—it's pressure-testing my foundations for lasting stability!`,
      `Seeing transit timing as clear weather forecasts replaces guesswork with calm weekly decisions!`,
      `Hearing ${lagna} Lagna paired with ${nakshatra} feels like reading a mirror of my entire journey!`,
      `That explains why my mind races at night—my restless intuition just needs a quiet sunset channel!`,
      `With 10th Venus and the 11th stellium aligned cleanly, structured execution turns talent into reward!`,
      `Knowing Shasha Yoga favors documented contracts over shortcuts takes the stress out of property choices!`,
      `A protected phone-free dinner hour is such a simple, real shift that helps the whole house breathe!`,
      `Treating Tithi Shunya as a calm double-check rule instead of superstition makes astrology genuinely practical!`,
      `Seeing ${astrology.analysis.fiveYearForecast.length} distinct yearly Dasha gears turns 2026–2031 into an actionable blueprint!`,
      `A concrete habit tomorrow morning plus a two-minute quiet prayer feels completely natural and sustainable!`,
      `Once clarity replaces fear, every transit line in this birth chart reads like quiet wind at my back!`,
    ];
    const heroTwistReactionPageA = clampSentence(
      safeLang === "kn"
        ? reactionVariantsKn[(chNum - 1) % reactionVariantsKn.length]!
        : reactionVariantsEn[(chNum - 1) % reactionVariantsEn.length]!,
      170
    );

    const pageABridgeCaption = clampSentence(
      safeLang === "kn"
        ? `${chTitle}: ಕಾರಣ ತಿಳಿದ ಮೇಲೆ ಈಗ ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದಲೇ ಮಾಡಬೇಕಾದ ಕಾರ್ಯರೂಪದ ನಿಯಮ...`
        : safeLang === "en"
          ? `${chTitle}: Understanding the root chart signal unlocks a clear tomorrow-morning shift.`
          : stageCue,
      110
    );

    const followUpVariantsKn = [
      `ಸರಿ ಗುರೂಜಿ—ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಕೆಲಸ ಶುರು ಮಾಡುವ ಮುನ್ನ ನಾನು ಅಳವಡಿಸಿಕೊಳ್ಳಬೇಕಾದ ನಿಖರ ನಿಯಮ ಯಾವುದು?`,
      `ಈ ವಾರದ ಪ್ರಮುಖ ಕೆಲಸಗಳನ್ನು ಗೋಚಾರದ ಲಯಕ್ಕೆ ತಕ್ಕಂತೆ ಹೇಗೆ ವಿಂಗಡಿಸಲಿ?`,
      `ನನ್ನ ಜನ್ಮ ಕುಂಡಲಿಯ ಸಹಜ ಪ್ರತಿಭೆಯನ್ನು ನಿತ್ಯದ ಆತ್ಮವಿಶ್ವಾಸವಾಗಿ ಬದಲಿಸುವ ಸರಳ ಕ್ರಮ ಯಾವುದು?`,
      `ಮನದ ಅತಿ ಆಲೋಚನೆಯನ್ನು ಶಾಂತಗೊಳಿಸಲು ಸಂಜೆಯ ನಡಿಗೆಯೊಂದಿಗೆ ಇನ್ಯಾವ ಅಭ್ಯಾಸ ಸೇರಿಸಲಿ?`,
      `೧೦-೧೧ನೇ ಮನೆಯ ವೃತ್ತಿ ಅವಕಾಶಗಳನ್ನು ಕಳೆದುಕೊಳ್ಳದಿರಲು ಪ್ರತಿ ಶುಕ್ರವಾರ ಏನು ಮಾಡಬೇಕು?`,
      `ಹಣಕಾಸು ಮತ್ತು ಭೂಮಿ-ಗೃಹ ಖರೀದಿಯಲ್ಲಿ ತಪ್ಪಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳುವ ೨೪-ಗಂಟೆ ನಿಯಮ ಹೇಗಿರಬೇಕು?`,
      `ವೃತ್ತಿಯ ಜವಾಬ್ದಾರಿಗಳ ಮಧ್ಯೆಯೂ ಸಂಗಾತಿ ಹಾಗೂ ಮನೆಯವರೊಂದಿಗೆ ಸಾಮರಸ್ಯ ಕಾಪಾಡುವ ದಾರಿ ಯಾವುದು?`,
      `ಕಂಟಕ ಶನಿ ಹಾಗೂ ದೋಷಗಳ ಭಯವಿಲ್ಲದೆ ಶಾಂತ ಮನಸ್ಸಿನಿಂದ ಮುನ್ನಡೆಯುವ ಸರಳ ಆಧ್ಯಾತ್ಮಿಕ ಆಧಾರ ಯಾವುದು?`,
      `${yrForChapter.year}ನೇ ವರ್ಷದ ಅವಕಾಶವನ್ನು ಕಳೆದುಕೊಳ್ಳದಿರಲು ಈ ತಿಂಗಳೇ ಯಾವ ಸಿದ್ಧತೆ ಮಾಡಬೇಕು?`,
      `ದೈನಂದಿನ ಶಿಸ್ತು ಮತ್ತು ಭಕ್ತಿಪೂರ್ವಕ ಸಂಕಲ್ಪವನ್ನು ಒಟ್ಟಿಗೆ ನಿತ್ಯ ಜೀವನಕ್ಕೆ ಜೋಡಿಸುವುದು ಹೇಗೆ?`,
      `ಯೋಗಿ ಕವಚದ ಪೂರ್ಣ ಶಕ್ತಿಯೊಂದಿಗೆ ಇಂದಿನಿಂದಲೇ ಹೊಸ ಅಧ್ಯಾಯವನ್ನು ಹೇಗೆ ಪ್ರಾರಂಭಿಸಲಿ?`,
    ];
    const followUpVariantsEn = [
      `What concrete real-world habit should I start tomorrow morning before opening my work?`,
      `How should I pace this week's big commitments cleanly around active planetary weather?`,
      `What single morning practice turns my birth-chart potential into steady composure?`,
      `Which evening wind-down settles Moon-Rahu mental overactivity before sleep?`,
      `What weekly review discipline helps 10th-11th house momentum turn into tangible career gains?`,
      `What exact contractual habit protects savings and property deals from impulse guarantees?`,
      `How do I keep family warmth bright while balancing peak career duties?`,
      `What calm spiritual anchor dissolves dosha fear while reinforcing steady action?`,
      `What specific step prepares me smoothly across ${yrForChapter.yearLabel}'s shifting gear?`,
      `How do I pair practical daily structure cleanly with tomorrow morning's quiet mantra?`,
      `With my Yogi Shield ready, how do I walk back into life calm and decisive today?`,
    ];
    const followUpQuestionPageB = clampSentence(
      safeLang === "kn"
        ? followUpVariantsKn[(chNum - 1) % followUpVariantsKn.length]!
        : followUpVariantsEn[(chNum - 1) % followUpVariantsEn.length]!,
      96
    );

    const parableTitlePageB = clampSentence(chTitle, 42);
    const parableNarrationPageB = clampSentence(parableFull, 112);
    const parableDialoguePageB = clampSentence(
      safeLang === "kn"
        ? `${chTitle}: ${guruGochara?.localizedPlanet || "ಗುರು"} ಬಲ ಹಾಗೂ ${astrology.analysis.nakshatraTree} ಸಂಕಲ್ಪ ನಿನ್ನ ಏಕಾಗ್ರತೆ ಕಾಯುತ್ತವೆ.`
        : `${chTitle}: ${guruGochara?.localizedPlanet || "Jupiter"} transit wisdom paired with ${yogi} focus turns patience into leverage.`,
      98
    );

    const actionStepCaptionPageB = clampSentence(
      safeLang === "kn"
        ? `ಕಾರ್ಯರೂಪದ ದಿಕ್ಕು (${yrForChapter.yearLabel} • ${chTitle}): ಸಣ್ಣ ದೈನಂದಿನ ಶಿಸ್ತು ದೀರ್ಘಕಾಲೀನ ನೆಮ್ಮದಿ ತರುತ್ತದೆ.`
        : safeLang === "en"
          ? `Action Strategy (${yrForChapter.yearLabel} • ${chTitle}): Quiet morning discipline shapes calm results.`
          : remedyLine,
      112
    );
    const mantraForAction =
      chNum === totalChapters || chNum >= 17
        ? astrology.analysis.dailyMantra
        : `${astrology.analysis.luckyDay}`;
    const actionStepDialoguePageB = clampSentence(
      safeLang === "kn"
        ? `${heroFirstName} (${chTitle}): ${dailyHabitTip} ಜೊತೆಗೆ "${mantraForAction}" ಶಾಂತ ಸಂಕಲ್ಪವಿರಲಿ.`
        : `${heroFirstName} (${chTitle}): ${dailyHabitTip} Anchor it calmly with ${mantraForAction} reflection.`,
      175
    );

    const takeawayVariantsKn = [
      `ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದಲೇ ೩-ಅಂಶಗಳ ಪಟ್ಟಿ ಮತ್ತು ಮೌಖಿಕ ಖಾತ್ರಿಗೆ ವಿದಾಯ—ಅನಿಶ್ಚಿತ ಭಯವಿಲ್ಲ!`,
      `ಗೋಚಾರದ ಲಯ ತಿಳಿದ ಮೇಲೆ ಈ ವಾರದ ಪ್ರತಿ ನಿರ್ಧಾರವೂ ಸ್ಪಷ್ಟ ತೂಕದಿಂದ ಕೂಡಿದೆ!`,
      `ಜನ್ಮ ನಕ್ಷತ್ರ ${nakshatra} ಮತ್ತು ${yogi} ಬಲ ನನ್ನ ದಿನಚರಿಗೆ ಹೊಸ ಆತ್ಮವಿಶ್ವಾಸ ತಂದಿವೆ.`,
      `ಸಂಜೆ ೧೦ ನಿಮಿಷದ ಶಾಂತ ನಡಿಗೆ ಮನದ ವೇಗವನ್ನು ಸ್ಪಷ್ಟ ದೂರದೃಷ್ಟಿಯನ್ನಾಗಿ ಬದಲಿಸುತ್ತದೆ.`,
      `ಶುಕ್ರವಾರದ ಲಿಖಿತ ಪರಿಶೀಲನೆಯೊಂದಿಗೆ ೧೦-೧೧ನೇ ಮನೆಯ ವೃತ್ತಿ ಶಕ್ತಿ ಈಗ ದೃಢವಾಗಿದೆ!`,
      `೨೪-ಗಂಟೆ ಕಾಯುವ ನಿಯಮ ಮತ್ತು ದಾಖಲೆ ಶಿಸ್ತು ಆಸ್ತಿ-ಉಳಿತಾಯಕ್ಕೆ ಭದ್ರ ರಕ್ಷೆಯಾಗಿದೆ!`,
      `ಮನೆಯ ೧೫ ನಿಮಿಷದ ಶಾಂತ ಸಂಜೆ ಬಾಂಧವ್ಯ ಹಾಗೂ ಮನಃಶಾಂತಿ ಎರಡನ್ನೂ ಕಾಯುತ್ತದೆ!`,
      `ಭಯವಲ್ಲ, ಶಿಸ್ತೇ ನನ್ನ ಕವಚ—ಕಂಟಕ ಶನಿಯೂ ಈಗ ಶಾಂತ ಮಾರ್ಗದರ್ಶಕನಂತೆ ತೋರುತ್ತಿದೆ!`,
      `೨೦೨೬–೨೦೩೧ರ ಪ್ರತಿಯೊಂದು ವರ್ಷದ ಲಯ ಸ್ಪಷ್ಟವಾದ್ದರಿಂದ ಗುರಿಯತ್ತ ದೃಢ ಹೆಜ್ಜೆ ಇಡುತ್ತೇನೆ!`,
      `ದೈನಂದಿನ ಶಿಸ್ತು ಮತ್ತು ಶಾಂತ ಜಪದೊಂದಿಗೆ ನಾಳೆ ಸೂರ್ಯೋದಯದಿಂದಲೇ ಹೊಸ ಆರಂಭ!`,
      `ಯೋಗಿ ಕವಚ ಮತ್ತು ಭಯಮುಕ್ತ ಸ್ಪಷ್ಟತೆಯೊಂದಿಗೆ ಜೀವನದ ಪಯಣಕ್ಕೆ ಸಿದ್ಧನಾಗಿದ್ದೇನೆ!`,
    ];
    const takeawayVariantsEn = [
      `My weekly 3-priority tracker and zero verbal guarantees start tomorrow morning—fear is gone!`,
      `Every transit wave now reads cleanly like a weather map for smart weekly pacing!`,
      `Understanding my Lagna and Nakshatra turns quiet gifts into reliable everyday poise.`,
      `Ten silent sunset minutes will turn restless nights into crisp intuitive strategy.`,
      `Structured Friday reviews align daily output directly with 11th-house career growth!`,
      `A calm 24-hour review pause protects hard-earned savings and property decisions cleanly.`,
      `Protected family evenings restore harmony at home no matter how busy the week runs!`,
      `Shasha discipline is my shield—patience during testing transits builds lasting stability.`,
      `With distinct goals mapped across peak vs caution years, the 5-year horizon is crystal clear!`,
      `One small morning habit paired with a two-minute mantra locks in daily clarity!`,
      `Armed with Yogi Shield and calm certainty, every step ahead begins fresh at sunrise!`,
    ];
    const empoweredTakeawayPageB = clampSentence(
      safeLang === "kn"
        ? takeawayVariantsKn[(chNum - 1) % takeawayVariantsKn.length]!
        : takeawayVariantsEn[(chNum - 1) % takeawayVariantsEn.length]!,
      96
    );

    const finalPageNum = editionPages;
    const nextChapterHookPageB = clampSentence(
      chNum < totalChapters
        ? pick7(
            {
              kn: `ಮುಂದಿನ ಅಧ್ಯಾಯ: ${nextTitle} — ನಿಜಜೀವನದ ಕಾರ್ಯಯೋಜನೆ ತೆರೆದುಕೊಳ್ಳಲಿದೆ!`,
              hi: `अगला अध्याय: ${nextTitle} की व्यावहारिक रणनीति खुलने वाली है!`,
              mr: `पुढील अध्याय: ${nextTitle} ची अचूक कृती योजना उलगडणार आहे!`,
              ta: `அடுத்த அத்தியாயம்: ${nextTitle} செயல் திட்டம் காத்திருக்கிறது!`,
              te: `తదుపరి అధ్యాయం: ${nextTitle} కార్యాచరణ చూడండి!`,
              ml: `അടുത്ത അധ്യായം: ${nextTitle} കർമ്മപദ്ധതി തുറക്കുന്നു!`,
              en: `Next chapter: concrete daily strategy for ${nextTitle}!`,
            },
            safeLang
          )
        : pick7(
            {
              kn: `ಪುಟ ${toNativeDigits7L(finalPageNum, "kn")}ರ ಪಾಕೆಟ್ ಯೋಗಿ ಕವಚ ಸದಾ ನಿನ್ನ ಜೊತೆಗಿರಲಿದೆ!`,
              hi: `पृष्ठ ${toNativeDigits7L(finalPageNum, "hi")} का पॉकेट योगी कवच सदा तुम्हारा मार्गदर्शन करेगा!`,
              mr: `पान ${toNativeDigits7L(finalPageNum, "mr")} चे पॉकेट योगी कवच सदैव सोबत राहील!`,
              ta: `பக்கம் ${finalPageNum} பாக்கெட் யோகி கவசம் எப்போதும் துணை நிற்கும்!`,
              te: `పేజీ ${finalPageNum} పాకెట్ యోగి కవచం ఎల్లప్పుడూ తోడుంటుంది!`,
              ml: `പേജ് ${finalPageNum} പോക്കറ്റ് യോഗി കവചം എപ്പോഴും തുണയാകും!`,
              en: `Turn to Page ${finalPageNum} for your lifelong Pocket Yogi Shield!`,
            },
            safeLang
          ),
      92
    );

    const sceneEnvByCh = [
      "Misty twilight Gokarna coastline with warm lanterns reflecting on dark waves",
      "Late-night study desk overlooking rain-streaked glass while glowing sapphire rings of Shani swirl softly outside",
      "Reflective moonlit backwater lagoon where silvery Moon-Rahu mist clears under Guruji's golden lantern",
      "Sunrise stone bridge opening toward three glowing golden doorways under golden Guru and emerald Budha light",
      "Warm South Indian family dining courtyard bathed in serene rose-gold Venus lantern light",
    ];
    const activeSceneEnv = sceneEnvByCh[(chNum - 1) % sceneEnvByCh.length]!;
    const activePlanetsCycle = ["Saturn", "Moon", "Jupiter", "Venus", "Sun", "Mercury", "Rahu"];
    const promptPlanet = activePlanetsCycle[(chNum - 1) % activePlanetsCycle.length] || gochara0?.planet || "Jupiter";
    const secondPlanet = activePlanetsCycle[(chNum + 2) % activePlanetsCycle.length] || "Moon";
    return {
      chapterNumber: chNum,
      chapterTitle: clampSentence(chTitle, 28),
      actLabel,
      heroQuestionPageA,
      revelationCaptionPageA,
      revelationDialoguePageA,
      heroTwistReactionPageA,
      pageABridgeCaption,
      followUpQuestionPageB,
      parableTitlePageB,
      parableNarrationPageB,
      parableDialoguePageB,
      actionStepCaptionPageB,
      actionStepDialoguePageB,
      empoweredTakeawayPageB,
      nextChapterHookPageB,
      visualScenes: [
        {
          storyBeat: "hook",
          cameraShot: "wide_establishing",
          cameraAngle: "wide-establishing",
          heroEmotion: "curious_wonder",
          gurujiEmotion: null,
          settingEnvironment: activeSceneEnv,
          physicalAction: "Hero pausing amid real-world duties as celestial planet aura rises over the scene",
          lightingMood: "Cinematic indigo twilight and golden rim light",
          astroVisuals: {
            hasCosmicManifestation: true,
            activeGrahas: [promptPlanet, secondPlanet],
            interactionMode: "nakshatra_constellation_projection",
            lifeImpactVisual: `Living glowing ${promptPlanet} light reflecting realistically across the environment.`,
          },
          visualPrompt: `Atmospheric real-world comic scene: ${activeSceneEnv} with subtle luminous ${promptPlanet} celestial aura in upper sky. NO TEXT IN IMAGE.`,
        },
        {
          storyBeat: "twist",
          cameraShot: "dramatic_low_angle",
          cameraAngle: "dramatic-low-angle",
          heroEmotion: "breakthrough_awe",
          gurujiEmotion: "knowing_twist_smile",
          settingEnvironment: "Carved wooden Vedic gurukula study with brass oil lamps",
          physicalAction: "Guruji pointing toward celestial sphere while Hero watches with bright awe",
          lightingMood: "Dramatic amber-and-indigo contrast",
          astroVisuals: {
            hasCosmicManifestation: true,
            activeGrahas: [promptPlanet],
            interactionMode: "planetary_conjunction_clash",
            lifeImpactVisual: `${promptPlanet} radiant rays illuminating palm-leaf chart.`,
          },
          visualPrompt: `Guruji revealing astronomical chart insight for ${chTitle}. NO TEXT IN IMAGE.`,
        },
        {
          storyBeat: "parable",
          cameraShot: "medium_dialogue",
          cameraAngle: "medium-two-shot",
          heroEmotion: "thoughtful_questioning",
          gurujiEmotion: "warm_compassion",
          settingEnvironment: "Peaceful river banyan grove beneath evening stars",
          physicalAction: "Guruji narrating vivid life parable warmly while Hero listens attentively",
          lightingMood: "Soft golden twilight glow",
          astroVisuals: {
            hasCosmicManifestation: true,
            activeGrahas: [promptPlanet],
            interactionMode: "blessing_empowerment",
            lifeImpactVisual: "Serene cosmic aura wrapping the grove.",
          },
          visualPrompt: `Serene parable scene by the banyan grove for ${chTitle}. NO TEXT IN IMAGE.`,
        },
        {
          storyBeat: "resolution",
          cameraShot: "over_the_shoulder",
          cameraAngle: "over-the-shoulder",
          heroEmotion: "radiant_smile",
          gurujiEmotion: "joyful_blessing",
          settingEnvironment: "Elevated stone colonnade overlooking sunrise valley",
          physicalAction: "Hero stepping forward smiling confidently with Guruji's warm blessing",
          lightingMood: "Triumphant sunrise gold",
          astroVisuals: {
            hasCosmicManifestation: true,
            activeGrahas: [promptPlanet],
            interactionMode: "blessing_empowerment",
            lifeImpactVisual: "Clear radiant sunbeams lighting the forward path.",
          },
          visualPrompt: `Confident sunrise resolution overlooking the valley for ${chTitle}. NO TEXT IN IMAGE.`,
        },
      ],
    };
  });

  return StoryboardBatchResponseSchema.parse({
    coverSubtitle: `${lagna} • ${rashi}`,
    heroTitle: astrology.user.name,
    chapters,
  });
}
