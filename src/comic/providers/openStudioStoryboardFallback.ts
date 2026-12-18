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
      "ಮನೆಯವರೊಂದಿಗೆ ದಿನಕ್ಕೆ ೧೫ ನಿಮಿಷ ಶಾಂತ ಮಾತುಕತೆ ಇಡಿ; ವೃತ್ತಿಯ ಒತ್ತಡವನ್ನು ಮನೆಗೆ ತರಬೇಡಿ.",
      "ರಾತ್ರಿ ೧೦:೩೦ರೊಳಗೆ ದೀಪ ಆರಿಸಿ ನಿದ್ರೆಗೆ ಸಿದ್ಧರಾಗಿ—ಮರುದಿನ ಬೆಳಿಗ್ಗೆ ಶುಭ ನಿರ್ಧಾರ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.",
      "ಪ್ರತಿ ವಾರದ ಲೆಕ್ಕಪತ್ರವನ್ನು ಲಿಖಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ—ಆಗ ಕಂಟಕ ಶನಿಯೂ ಸ್ಥಿರ ಆಸ್ತಿಯನ್ನು ಕಟ್ಟಿಕೊಡುತ್ತದೆ.",
    ];
    const concreteDomainHabitsEn = [
      "Starting tomorrow, sign zero verbal financial guarantees—lock a written 3-priority weekly list.",
      "Take a 10-minute silent sunset walk phone-free every evening so Moon-Rahu mental speed settles.",
      "Protect a calm 15-minute dinner conversation without work tension so domestic Venus grace thrives.",
      "Power down bright screens by 10 PM so 12th-house excess restlessly drains away before dawn.",
      "Run a crisp Friday written money check—Yogakaraka Shani turns discipline into lasting property.",
    ];
    const dailyHabitTip =
      safeLang === "kn"
        ? concreteDomainHabitsKn[(chNum - 1) % concreteDomainHabitsKn.length]!
        : concreteDomainHabitsEn[(chNum - 1) % concreteDomainHabitsEn.length]!;

    const midSceneOpenKn = [
      `ಸಂಜೆಯ ತಂಗಾಳಿ ಕಿಟಕಿಯನ್ನು ತಳ್ಳಿದಾಗ, ಕಡತಗಳ ನಡುವೆ ಕುಳಿತಿದ್ದ ${heroFirstName} ದೀರ್ಘ ನಿಟ್ಟುಸಿರು ಬಿಟ್ಟನು...`,
      `ರಾತ್ರಿಯ ಮೌನದಲ್ಲಿ ನಕ್ಷತ್ರದ ಬೆಳಕು ಕಾಗದದ ಮೇಲೆ ಬಿದ್ದ ಕ್ಷಣ, ಹಳೆಯ ಸಂದೇಹಕ್ಕೆ ಉತ್ತರ ಹೊಳೆಯಿತು!`,
      `ಮನೆಯ ಅಂಗಳದ ದೀಪ ಮಿಣುಕಿದಾಗಲೂ ${maha}-${bhukti} ದಶೆಯ ಒತ್ತಡ ಮನವನ್ನು ಕಾಡುತ್ತಿತ್ತು.`,
      `ಮುಂಜಾನೆಯ ಕಡಲ ತೀರದ ಹೆಜ್ಜೆಗಳಲ್ಲಿ, ಈ ಶ್ರಮದ ಹಿಂದಿನ ನಿಜವಾದ ಕಾರಣ ಇಂದು ಗೋಚರಿಸಿತು!`,
    ];
    const midSceneOpenEn = [
      `Desk lamps glowed past midnight—why did ${chTitle} demand twice the effort without applause yet?`,
      `As evening mist swept the quiet courtyard, the active planetary wheels suddenly caught golden light.`,
      `Between spreadsheets and unspoken family duties, ${heroFirstName} noticed a clear shift in the air.`,
      `Walking at sunrise, every test from ${lagna} Lagna suddenly looked less like delay and more like training.`,
    ];
    const heroQuestionPageA = clampSentence(
      safeLang === "kn"
        ? midSceneOpenKn[(chNum + variationStep) % midSceneOpenKn.length]!
        : safeLang === "en"
          ? midSceneOpenEn[(chNum + variationStep) % midSceneOpenEn.length]!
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
      96
    );

    const revelationCaptionPageA = clampSentence(
      safeLang === "kn"
        ? `${tables.natalHouseByPlanet.Moon.lockStringNative} • ${shaniGochara?.localizedPlanet || "ಶನಿ"} ಗೋಚಾರ (${shaniGochara?.houseFromMoon || 4}ನೇ ಮನೆ).`
        : `${lagna} • ${rashi} • ${maha}-${bhukti} (${tables.natalHouseByPlanet.Venus.lockStringNative})`,
      115
    );

    const revelationDialoguePageA = clampSentence(
      safeLang === "kn"
        ? (chNum % 3 === 0
            ? drivers.moonRahuPsychology.summaryNative
            : chNum % 3 === 1
              ? drivers.yogakaraka.mentorFramingNative
              : stellium0?.summaryNative || drivers.lagnaLord.summaryNative)
        : safeLang === "en"
          ? (chNum % 3 === 0
              ? drivers.moonRahuPsychology.summaryEn
              : chNum % 3 === 1
                ? drivers.yogakaraka.mentorFramingEn
                : stellium0?.summaryEn || drivers.lagnaLord.summaryEn)
          : pick7(
              {
                kn: drivers.yogakaraka.mentorFramingNative,
                hi: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                mr: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                ta: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                te: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                ml: `${heroFirstName}, ${drivers.yogakaraka.mentorFramingNative}`,
                en: drivers.yogakaraka.mentorFramingEn,
              },
              safeLang
            ),
      98
    );

    const reactionVariantsKn = [
      `ಅಂದರೆ ಕಂಟಕ ಶನಿಯೂ ನನ್ನ ಯೋಗಕಾರಕ ಗುರುವಾಗಿ ಆಸ್ತಿ-ಅಧಿಕಾರಕ್ಕೆ ಅಡಿಪಾಯ ಹಾಕುತ್ತಿದ್ದಾನೆಯೇ!`,
      `ಮೂಲಾ ಚಂದ್ರ-ರಾಹುವಿನ ವೇಗ ಶಾಪವಲ್ಲ—ಸರಿಯಾದ ದಿಕ್ಕು ಸಿಕ್ಕರೆ ಅದೇ ನನ್ನ ಅಂತಃಪ್ರಜ್ಞೆಯ ಶಕ್ತಿ!`,
      `${yrForChapter.yearLabel}ರಲ್ಲಿನ ದಶಾ ಬದಲಾವಣೆ ನನಗೆ ಇಷ್ಟೊಂದು ಸ್ಪಷ್ಟ ದಾರಿ ತೋರುತ್ತದೆಂದು ನಿರೀಕ್ಷಿಸಿರಲಿಲ್ಲ!`,
      `${lagna} ಲಗ್ನದ ಶುಕ್ರ-ಗುರು ಬಲ ಈಗ ಕಣ್ಣೆದುರೇ ಬಂಗಾರದ ಬಾಗಿಲಂತೆ ತೆರೆದುಕೊಳ್ಳುತ್ತಿದೆ!`,
    ];
    const reactionVariantsEn = [
      `So Yogakaraka Shani isn't blocking me—it's pressure-testing my foundations for lasting stability!`,
      `That explains why my mind races at night—my restless intuition just needs a steady daily channel!`,
      `Seeing ${lagna} Lagna paired with ${maha}-${bhukti} turns vague worry into a crisp timetable!`,
      `Once I compare natal strength against transit timing, every stalled door starts making sense!`,
    ];
    const heroTwistReactionPageA = clampSentence(
      safeLang === "kn"
        ? reactionVariantsKn[(chNum - 1) % reactionVariantsKn.length]!
        : safeLang === "en"
          ? reactionVariantsEn[(chNum - 1) % reactionVariantsEn.length]!
          : reactionVariantsKn[(chNum - 1) % reactionVariantsKn.length]!,
      88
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
      `ಈ ವೃತ್ತಿ ಮತ್ತು ಆರ್ಥಿಕ ಒತ್ತಡದ ನಡುವೆ ಕುಟುಂಬ ಹಾಗೂ ನಿದ್ರೆಯನ್ನು ಸಮತೋಲನದಲ್ಲಿಡುವುದು ಹೇಗೆ?`,
      `${yrForChapter.year}ನೇ ವರ್ಷದ ಅವಕಾಶವನ್ನು ಕಳೆದುಕೊಳ್ಳದಿರಲು ನಾನು ಈ ವಾರ ಏನು ಸಿದ್ಧತೆ ಮಾಡಬೇಕು?`,
      `ಮನದ ಅತಿ ಆಲೋಚನೆಯನ್ನು ಶಾಂತಗೊಳಿಸಲು ಸರಳ, ಭಯರಹಿತ ಆಧ್ಯಾತ್ಮಿಕ ಮಾರ್ಗ ಯಾವುದು?`,
    ];
    const followUpVariantsEn = [
      `What concrete real-world habit should I start tomorrow morning before opening my work?`,
      `How do I protect family warmth and deep sleep while pushing through this growth phase?`,
      `What specific step this week prepares me to capture ${yrForChapter.yearLabel}'s full upside?`,
      `Which simple, fear-free spiritual anchor keeps my mind steady every single morning?`,
    ];
    const followUpQuestionPageB = clampSentence(
      safeLang === "kn"
        ? followUpVariantsKn[(chNum - 1) % followUpVariantsKn.length]!
        : followUpVariantsEn[(chNum - 1) % followUpVariantsEn.length]!,
      95
    );

    const parableTitlePageB = clampSentence(chTitle, 42);
    const parableNarrationPageB = clampSentence(parableFull, 112);
    const parableDialoguePageB = clampSentence(
      safeLang === "kn"
        ? `${guruGochara?.localizedPlanet || "ಗುರು"} ಬಲ ಹಾಗೂ ${astrology.analysis.nakshatraTree} ಸಂಕಲ್ಪ ನಿನ್ನ ಏಕಾಗ್ರತೆ ಕಾಯುತ್ತವೆ.`
        : `${guruGochara?.localizedPlanet || "Jupiter"} transit wisdom paired with ${yogi} focus turns patience into leverage.`,
      98
    );

    const actionStepCaptionPageB = clampSentence(
      safeLang === "kn"
        ? `ಕಾರ್ಯರೂಪದ ಪರಿಹಾರ (${yrForChapter.yearLabel}): ${dailyHabitTip}`
        : safeLang === "en"
          ? `Tomorrow Habit (${yrForChapter.yearLabel}): ${dailyHabitTip}`
          : remedyLine,
      112
    );
    const actionStepDialoguePageB = clampSentence(
      safeLang === "kn"
        ? `${heroFirstName}, ${dailyHabitTip} ಜೊತೆಗೆ "${astrology.analysis.dailyMantra}" ಶಾಂತ ಜಪವಿರಲಿ.`
        : `${heroFirstName}, ${dailyHabitTip} Anchor it calmly with ${astrology.analysis.luckyDay} reflection.`,
      98
    );

    const takeawayVariantsKn = [
      `${yrForChapter.yearLabel}ರ ಸಿದ್ಧತೆ ನಾಳೆಯ ೩-ಅಂಶಗಳ ಪಟ್ಟಿಯಿಂದಲೇ ಶುರುವಾಗುತ್ತದೆ—ಇನ್ನು ಅನಿಶ್ಚಿತ ಭಯವಿಲ್ಲ!`,
      `ಸಂಜೆ ೧೦ ನಿಮಿಷದ ಶಾಂತ ನಡಿಗೆ ಮತ್ತು ಶುಕ್ರವಾರದ ಲೆಕ್ಕಪತ್ರ—ಈಗ ದಾರಿ ಕನ್ನಡಿಯಂತೆ ಸ್ಪಷ್ಟವಾಗಿದೆ.`,
      `ಭಯವಲ್ಲ, ಶಿಸ್ತೇ ನನ್ನ ಕವಚ—ಮನೆಯವರ ಶಾಂತಿಯೊಂದಿಗೆ ಗುರಿಯತ್ತ ದೃಢ ಹೆಜ್ಜೆ ಇಡುತ್ತೇನೆ!`,
      `${yogi} ಬಲ ಮತ್ತು ನನ್ನ ದಿನಚರಿ ಸೇರಿದರೆ ಯಾವುದೇ ಗೋಚಾರವೂ ಗೆಲುವಿನ ಮೆಟ್ಟಿಲಾಗುತ್ತದೆ!`,
    ];
    const takeawayVariantsEn = [
      `My weekly 3-priority tracker and zero verbal guarantees start tomorrow morning—fear is gone!`,
      `Ten silent sunset minutes will turn restless nights into crisp intuitive strategy.`,
      `Family warmth stays protected—discipline is my shield toward ${yrForChapter.yearLabel}'s wins.`,
      `With clear timing and a calm daily anchor, every planet in this chart works for me!`,
    ];
    const empoweredTakeawayPageB = clampSentence(
      safeLang === "kn"
        ? takeawayVariantsKn[(chNum - 1) % takeawayVariantsKn.length]!
        : takeawayVariantsEn[(chNum - 1) % takeawayVariantsEn.length]!,
      88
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
