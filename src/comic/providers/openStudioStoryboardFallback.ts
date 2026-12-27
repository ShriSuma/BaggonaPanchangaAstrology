import { synthesizeFreshExampleReplacement7L } from "../../features/comic/livingParableCombinator7L";
import { buildOpenSourceStoryboardPlan } from "../../features/comic/openSourceStoryboardPlugin";
import {
  GRAHA_7L,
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
  4: { kn: "ಮನಸ್ಸು ಮತ್ತು ತತ್ವ", hi: "मन और तत्व", mr: "मन आणि तत्त्वे", ta: "மனமும் பூதங்களும்", te: "మనస్సు మరియు తత్వాలు", ml: "മനസ്സും തത്വങ്ങളും", en: "Mind & Elements" },
  5: { kn: "ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಪಾಠ", hi: "मार्गदर्शन और शिक्षा", mr: "मार्गदर्शन आणि शिक्षण", ta: "வழிகாட்டலும் கல்வியும்", te: "మార్గదర్శనం మరియు విద్య", ml: "മാർഗ്ഗനിർദ്ദേശവും പഠനവും", en: "Guidance & Discipline" },
  6: { kn: "ಕರ್ಮ ಮತ್ತು ಶಕ್ತಿ", hi: "कर्म और बल", mr: "कर्म आणि सामर्थ्य", ta: "கர்மமும் வலிமையும்", te: "కర్మ మరియు బలం", ml: "കർമ്മവും കരുത്തും", en: "Work & Momentum" },
  7: { kn: "ಸಂಪತ್ತು ಮತ್ತು ಭದ್ರತೆ", hi: "संपत्ति और सुरक्षा", mr: "संपत्ती आणि स्थिरता", ta: "செல்வமும் பாதுகாப்பும்", te: "సంపద మరియు స్థిరత్వం", ml: "സമ്പത്തും സുരക്ഷയും", en: "Wealth & Stability" },
  8: { kn: "ಬಾಂಧವ್ಯ ಸಾಮರಸ್ಯ", hi: "संबंध सामंजस्य", mr: "नातेसंबंध सलोखा", ta: "உறவின் நல்லிணக்கம்", te: "బంధాల సామరస్యం", ml: "ബന്ധങ്ങളുടെ ഐക്യം", en: "Bonds & Trust" },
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

function nDigits(val: number | string, lang: SevenLang): string {
  return toNativeDigits7L(val, lang);
}

/**
 * Tier 6 Strict Last-Resort Open-Source Storyboard Generator (`internal:open-storyboard`):
 * Runs ONLY when every external and local LLM API tier fails.
 * 100% mathematically derived from the LIVE user's `AstrologyDataJSON`,
 * `buildStrictHouseAndRetrogradeTables`, and `analyzeTopFourChartDrivers` across all 7 native languages.
 * ZERO hardcoded personal chart assumptions, ZERO English leakage in Indic scripts,
 * and strictly age-calibrated for minor (<18), adult (18–55), and elder (56+).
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
  const variationStep = Math.abs(
    (params.sessionEntropySeed || `${astrology.user.birthDate}-${astrology.kundali.lagnaIndex}`)
      .split("")
      .reduce((a, c) => a * 31 + c.charCodeAt(0), 7)
  );

  // Live computed chart metrics (100% exact for THIS devotee!)
  const maha = astrology.timing.dashaTimeline.currentMahadasha.localizedPlanet;
  const bhukti = astrology.timing.dashaTimeline.currentBhukti.localizedPlanet;
  const yogi = astrology.analysis.yogiPlanet;
  const lagna = astrology.kundali.lagna;
  const rashi = astrology.kundali.chandraRashi;
  const nakshatra = astrology.kundali.nakshatra;
  const padaNative = nDigits(astrology.kundali.pada, safeLang);
  const luckyDay = astrology.analysis.luckyDay;
  const luckyColor = astrology.analysis.luckyColor;
  const luckyDir = astrology.analysis.luckyDirection;
  const nakTree = astrology.analysis.nakshatraTree;
  const tables = buildStrictHouseAndRetrogradeTables({ astrology });
  const drivers = analyzeTopFourChartDrivers(astrology, tables);

  const shaniGochara = astrology.timing.gochara.find((g) => g.planet === "Saturn") || astrology.timing.gochara[0];
  const guruGochara = astrology.timing.gochara.find((g) => g.planet === "Jupiter") || astrology.timing.gochara[0];
  const rahuGochara = astrology.timing.gochara.find((g) => g.planet === "Rahu") || astrology.timing.gochara[0];

  const shaniTransitName = GRAHA_7L.Saturn?.[safeLang] || shaniGochara?.localizedPlanet || "Saturn";
  const guruTransitName = GRAHA_7L.Jupiter?.[safeLang] || guruGochara?.localizedPlanet || "Jupiter";
  const shaniTransitH = nDigits(shaniGochara?.houseFromMoon ?? 1, safeLang);
  const guruTransitH = nDigits(guruGochara?.houseFromMoon ?? 1, safeLang);
  const rahuTransitH = nDigits(rahuGochara?.houseFromMoon ?? 1, safeLang);
  const shaniTransitSign = shaniGochara?.currentRashiName || rashi;
  const guruTransitSign = guruGochara?.currentRashiName || rashi;

  const lagnaLordLock = tables.natalHouseByPlanet[drivers.lagnaLord.planet];
  const lagnaLordName = lagnaLordLock?.localizedPlanet || yogi;
  const lagnaLordHouse = nDigits(lagnaLordLock?.natalHouseFromLagna ?? 1, safeLang);
  const lagnaLordSign = lagnaLordLock?.localizedRashi || lagna;

  const yogakarakaLock = tables.natalHouseByPlanet[drivers.yogakaraka.planet];
  const yogakarakaName = yogakarakaLock?.localizedPlanet || yogi;
  const yogakarakaHouse = nDigits(yogakarakaLock?.natalHouseFromLagna ?? 1, safeLang);
  const yogakarakaSign = yogakarakaLock?.localizedRashi || lagna;

  const moonLock = tables.natalHouseByPlanet.Moon;
  const moonHouse = nDigits(moonLock?.natalHouseFromLagna ?? 1, safeLang);
  const moonSign = moonLock?.localizedRashi || rashi;

  const forecastRows = astrology.analysis.fiveYearForecast;
  const peakYr = [...forecastRows].sort((a, b) => b.score - a.score)[0] || forecastRows[0]!;
  const cautionYr = [...forecastRows].sort((a, b) => a.score - b.score)[0] || forecastRows[0]!;
  const spanLabel = `${nDigits(forecastRows[0]?.year ?? peakYr.year, safeLang)}–${nDigits(
    forecastRows[forecastRows.length - 1]?.year ?? peakYr.year,
    safeLang
  )}`;
  const peakYrLabel = nDigits(peakYr.yearLabel || peakYr.year, safeLang);
  const peakScoreLabel = nDigits(peakYr.score, safeLang);
  const cautionYrLabel = nDigits(cautionYr.yearLabel || cautionYr.year, safeLang);

  const hasDetectedYoga = astrology.analysis.yogas.length > 0;
  const firstYoga = astrology.analysis.yogas[0]?.name || yogi;
  const hasDetectedDosha = astrology.analysis.doshas.length > 0;
  const firstDosha = astrology.analysis.doshas[0]?.name || "";
  const firstDoshaRemedy = astrology.analysis.doshas[0]?.practicalRemedy || astrology.analysis.dailyMantra;
  const primaryKshetra = astrology.analysis.pilgrimage.primaryKshetra;
  const elementBal = astrology.panchanga.elementBalance;
  const dominantElKey = (
    [
      ["fire", elementBal.fire],
      ["earth", elementBal.earth],
      ["air", elementBal.air],
      ["water", elementBal.water],
    ] as Array<["fire" | "earth" | "air" | "water", number]>
  ).sort((a, b) => b[1] - a[1])[0]![0];
  const dominantElName = pick7(
    dominantElKey === "fire"
      ? { kn: "ಅಗ್ನಿ ತತ್ವ", hi: "अग्नि तत्व", mr: "अग्नी तत्व", ta: "நெருப்பு பூதம்", te: "అగ్ని తత్వం", ml: "അഗ്നി തത്വം", en: "Fire element" }
      : dominantElKey === "earth"
        ? { kn: "ಪೃಥ್ವಿ ತತ್ವ", hi: "पृथ्वी तत्व", mr: "पृथ्वी तत्व", ta: "நிலப் பூதம்", te: "భూమి తత్వం", ml: "ഭൂമി തത്വം", en: "Earth element" }
        : dominantElKey === "air"
          ? { kn: "ವಾಯು ತತ್ವ", hi: "वायु तत्व", mr: "वायू तत्व", ta: "காற்றுப் பூதம்", te: "వాయు తత్వం", ml: "വായു തത്വം", en: "Air element" }
          : { kn: "ಜಲ ತತ್ವ", hi: "जल तत्व", mr: "जल तत्व", ta: "நீர்ப் பூதம்", te: "జల తత్వం", ml: "ജല തത്വം", en: "Water element" },
    safeLang
  );

  // Detect true live Shani transit status from Moon (ONLY mention Kantaka Shani if ACTUALLY house 4 from Moon!)
  const shaniFromMoonNum = shaniGochara?.houseFromMoon ?? 0;
  const isActuallyKantakaShani = shaniFromMoonNum === 4;
  const isActuallySadeSati = shaniFromMoonNum === 12 || shaniFromMoonNum === 1 || shaniFromMoonNum === 2;
  const shaniTransitPhrase = pick7(
    isActuallyKantakaShani
      ? {
          kn: `ಚಂದ್ರನಿಂದ ${shaniTransitH}ನೇ ಮನೆಯ ಕಂಟಕ ಶನಿ (${shaniTransitSign})`,
          hi: `चंद्र से ${shaniTransitH}वें भाव में कंटक शनि (${shaniTransitSign})`,
          mr: `चंद्रापासून ${shaniTransitH}व्या भावात कंटक शनी (${shaniTransitSign})`,
          ta: `சந்திரனிலிருந்து ${shaniTransitH}ம் வீட்டில் கண்டக சனி (${shaniTransitSign})`,
          te: `చంద్రుని నుండి ${shaniTransitH}వ ఇంట్లో కంటక శని (${shaniTransitSign})`,
          ml: `ചന്ദ്രനിൽ നിന്ന് ${shaniTransitH}-ആം ഭാവത്തിൽ കണ്ടക ശനി (${shaniTransitSign})`,
          en: `Kantaka Shani in house ${shaniTransitH} from Moon (${shaniTransitSign})`,
        }
      : isActuallySadeSati
        ? {
            kn: `ಚಂದ್ರನಿಂದ ${shaniTransitH}ನೇ ಮನೆಯ ಸಾಡೇಸಾತಿ ಶನಿ (${shaniTransitSign})`,
            hi: `चंद्र से ${shaniTransitH}वें भाव में साढ़ेसाती शनि (${shaniTransitSign})`,
            mr: `चंद्रापासून ${shaniTransitH}व्या भावात साडेसाती शनी (${shaniTransitSign})`,
            ta: `சந்திரனிலிருந்து ${shaniTransitH}ம் வீட்டில் ஏழரைச் சனி (${shaniTransitSign})`,
            te: `చంద్రుని నుండి ${shaniTransitH}వ ఇంట్లో ఏలినాటి శని (${shaniTransitSign})`,
            ml: `ചന്ദ്രനിൽ നിന്ന് ${shaniTransitH}-ആം ഭാവത്തിൽ ഏഴരശനി (${shaniTransitSign})`,
            en: `Sade Sati Saturn in house ${shaniTransitH} from Moon (${shaniTransitSign})`,
          }
        : {
            kn: `ಚಂದ್ರನಿಂದ ${shaniTransitH}ನೇ ಮನೆಯಲ್ಲಿ ಗೋಚಾರ ${shaniTransitName} (${shaniTransitSign})`,
            hi: `चंद्र से ${shaniTransitH}वें भाव में गोचर ${shaniTransitName} (${shaniTransitSign})`,
            mr: `चंद्रापासून ${shaniTransitH}व्या भावात गोचर ${shaniTransitName} (${shaniTransitSign})`,
            ta: `சந்திரனிலிருந்து ${shaniTransitH}ம் வீட்டில் கோசார ${shaniTransitName} (${shaniTransitSign})`,
            te: `చంద్రుని నుండి ${shaniTransitH}వ ఇంట్లో గోచార ${shaniTransitName} (${shaniTransitSign})`,
            ml: `ചന്ദ്രനിൽ നിന്ന് ${shaniTransitH}-ആം ഭാവത്തിൽ ഗോചര ${shaniTransitName} (${shaniTransitSign})`,
            en: `Transiting ${shaniTransitName} in house ${shaniTransitH} from Moon (${shaniTransitSign})`,
          },
    safeLang
  );

  // Check if Moon actually shares a house with Rahu (NEVER claim Moon-Rahu unless true!)
  const moonSharesRahu =
    tables.natalHouseByPlanet.Moon.rashiIndex === tables.natalHouseByPlanet.Rahu.rashiIndex;
  const stellium0 = drivers.stelliums[0];
  const stelliumNames = stellium0
    ? stellium0.planets.map((p) => GRAHA_7L[p]?.[safeLang] || p).join("+")
    : "";
  const stelliumText = stellium0
    ? pick7(
        {
          kn: `${nDigits(stellium0.house, "kn")}ನೇ ಮನೆಯಲ್ಲಿ ${stelliumNames} ಗ್ರಹ ಸಂಯೋಗ`,
          hi: `${nDigits(stellium0.house, "hi")}वें भाव में ${stelliumNames} ग्रह युति`,
          mr: `${nDigits(stellium0.house, "mr")}व्या भावात ${stelliumNames} ग्रह युती`,
          ta: `${nDigits(stellium0.house, "ta")}ம் வீட்டில் ${stelliumNames} கிரகச் சேர்க்கை`,
          te: `${nDigits(stellium0.house, "te")}వ ఇంట్లో ${stelliumNames} గ్రహ కలయిక`,
          ml: `${nDigits(stellium0.house, "ml")}-ആം ഭാവത്തിൽ ${stelliumNames} ഗ്രഹ യോഗം`,
          en: `${stelliumNames} cluster in house ${stellium0.house}`,
        },
        safeLang
      )
    : pick7(
        {
          kn: `${lagna} ಲಗ್ನದ ಅಧಿಪತಿ ${lagnaLordName} (${lagnaLordHouse}ನೇ ಮನೆ)`,
          hi: `${lagna} लग्न स्वामी ${lagnaLordName} (${lagnaLordHouse}वें भाव)`,
          mr: `${lagna} लग्न स्वामी ${lagnaLordName} (${lagnaLordHouse}व्या भाव)`,
          ta: `${lagna} லக்ன அதிபதி ${lagnaLordName} (${lagnaLordHouse}ம் வீடு)`,
          te: `${lagna} లగ్నాధిపతి ${lagnaLordName} (${lagnaLordHouse}వ ఇల్లు)`,
          ml: `${lagna} ലഗ്നാധിപൻ ${lagnaLordName} (${lagnaLordHouse}-ആം ഭാവം)`,
          en: `${lagna} Lagna Lord ${lagnaLordName} in house ${lagnaLordHouse}`,
        },
        safeLang
      );

  const openPlan = buildOpenSourceStoryboardPlan({
    ageYears: age,
    isMinor,
    isMarried: astrology.user.maritalStatus === "married" || age >= 27,
    hasActiveDosha: hasDetectedDosha,
    hasYogas: hasDetectedYoga,
    hasGuruBala: (guruGochara?.status || "favorable") === "favorable",
    isSadeSati: isActuallySadeSati || isActuallyKantakaShani,
    focusTheme: isElder ? "spiritual" : isMinor ? "family" : "career",
    variationStep,
    seed: Number.parseInt(String(astrology.user.birthDate).replace(/\D/g, "").slice(0, 6), 10) || 108,
    lang: safeLang,
    heroName: heroFirstName,
    heroPlanet: maha,
    yogiPlanet: yogi,
    moon: rashi,
    dominantElement: dominantElName,
  });

  const chapters = expectedChapters.map((chNum) => {
    const chTitle = pick7(CHAPTER_TITLES_7L[chNum] || CHAPTER_TITLES_7L[1]!, safeLang);
    const actNum = resolveActForChapter(chNum);
    const actLabel = pick7(ACT_LABELS_7L[actNum], safeLang);
    const nextTitle =
      chNum < totalChapters
        ? pick7(CHAPTER_TITLES_7L[chNum + 1] || CHAPTER_TITLES_7L[18]!, safeLang)
        : chTitle;
    const inkDir = openPlan.chapterDirections.get(chNum);
    const yrForChapter = forecastRows[(chNum - 1) % forecastRows.length] || peakYr;
    const yrLabelNative = nDigits(yrForChapter.yearLabel || yrForChapter.year, safeLang);
    const yrScoreNative = nDigits(yrForChapter.score, safeLang);

    const parableFull = synthesizeFreshExampleReplacement7L({
      lang: safeLang,
      name: heroFirstName,
      domainTag: chTitle,
      heroPlanet: maha,
      yogiPlanet: yogi,
      peakYear: nDigits(peakYr.year, safeLang),
      variationIdx: variationStep + chNum * 17,
    });

    // Age-calibrated concrete tomorrow-morning habit in all 7 languages (ZERO English leaks!)
    const habitForChapter = (): string => {
      if (isMinor) {
        const habitsMinor: Record<SevenLang, string[]> = {
          kn: [
            `ಪ್ರತಿ ಸಂಜೆ ೨೦ ನಿಮಿಷ ಪುಸ್ತಕ ಓದಿ ಶಾಂತವಾಗಿ ನಿದ್ರೆಗೆ ಸಿದ್ಧರಾಗು.`,
            `ಶಾಲಾ ಕೆಲಸವನ್ನು ದಿನಕ್ಕೆ ಮೂರು ಚಿಕ್ಕ ಹಂತಗಳಾಗಿ ಬರೆದು ಖುಷಿಯಿಂದ ಮುಗಿಸು.`,
            `ಪ್ರತಿ ಮುಂಜಾನೆ ೫ ನಿಮಿಷ ನಿನ್ನ ${nakshatra} ನಕ್ಷತ್ರದ ಉತ್ಸಾಹ ನೆನೆದು ನಗು.`,
            `ತಂದೆ-ತಾಯಿಯೊಂದಿಗೆ ಪ್ರತಿದಿನ ೧೫ ನಿಮಿಷ ಫೋನ್ ಬಿಟ್ಟು ಆಟ-ಮಾತು ಹಂಚಿಕೋ.`,
            `ಕಷ್ಟವಾದ ವಿಷಯವನ್ನು ಮೊದಲು ೧೫ ನಿಮಿಷ ಅಭ್ಯಾಸ ಮಾಡಿದರೆ ಏಕಾಗ್ರತೆ ದುಪ್ಪಟ್ಟಾಗುತ್ತದೆ.`,
            `ಆಟದ ಮೈದಾನದಲ್ಲಿ ಪ್ರತಿದಿನ ಬೆವರಿದರೆ ಮನಸ್ಸೂ ದೇಹವೂ ಚುರುಕಾಗಿರುತ್ತವೆ.`,
            `ಒಳ್ಳೆಯ ಸ್ನೇಹಿತರಿಗೆ ಪ್ರಾಮಾಣಿಕವಾಗಿ ಸಹಾಯ ಮಾಡು; ನಂಬಿಕೆಯೇ ನಿಜವಾದ ಶಕ್ತಿ.`,
            `ಕೋಪ ಬಂದಾಗ ೩ ಬಾರಿ ಆಳವಾಗಿ ಉಸಿರು ತೆಗೆದುಕೊಂಡು ಶಾಂತವಾಗಿ ಉತ್ತರಿಸು.`,
            `${peakYrLabel}ನೇ ವರ್ಷದ ಗುರಿಗಾಗಿ ಈ ತಿಂಗಳಿನಿಂದಲೇ ಹೊಸ ಕಲೆ ಕಲಿಯಲು ಶುರುಮಾಡು.`,
            `ರಾತ್ರಿ ೯:೩೦ರೊಳಗೆ ಮೊಬೈಲ್/ಟಿವಿ ಆರಿಸಿ ನೆಮ್ಮದಿಯ ನಿದ್ರೆ ಮಾಡು.`,
            `${luckyDay}ದಂದು ಮನೆಯಲ್ಲಿ ದೀಪ ಹಚ್ಚಿ ಹಿರಿಯರ ಆಶೀರ್ವಾದ ಪಡೆದು ಮುನ್ನಡೆ.`,
          ],
          hi: [
            `हर शाम २० मिनट किताब पढ़ो और शांत मन से समय पर सोओ।`,
            `स्कूल का काम तीन छोटे हिस्सों में लिखकर खुशी-खुशी पूरा करो।`,
            `सुबह ५ मिनट शांत बैठकर अपने ${nakshatra} नक्षत्र की ऊर्जा को याद करो।`,
            `माता-पिता के साथ रोज़ १५ मिनट बिना स्क्रीन के खेलो और बातें करो।`,
            `कठिन विषय को पहले १५ मिनट अभ्यास करो, इससे ध्यान बहुत तेज़ होगा।`,
            `रोज़ बाहर खेलो और ताज़ी हवा लो ताकि तन और मन दोनों मजबूत हों।`,
            `सच्चे मित्रों के साथ मिलजुलकर रहो और सबका सम्मान करो।`,
            `जब मन चिड़चिड़ा हो, ३ गहरी साँस लो और धीरे-धीरे मुस्कुराकर बोलो।`,
            `${peakYrLabel} के शुभ लक्ष्यों के लिए आज से ही कोई नई कला या खेल सीखो।`,
            `रात ९:३० बजे से पहले स्क्रीन बंद करके गहरी और शांत नींद लो।`,
            `${luckyDay} के दिन बड़ों का आशीर्वाद लेकर आत्मविश्वास से आगे बढ़ो।`,
          ],
          mr: [
            `दररोज संध्याकाळी २० मिनिटे वाचन करून शांतपणे झोपेची तयारी कर.`,
            `शाळेचा अभ्यास तीन छोट्या भागांत लिहून आनंदाने पूर्ण कर.`,
            `दररोज सकाळी ५ मिनिटे ${nakshatra} नक्षत्राच्या उत्साहाने दिवसाची सुरुवात कर.`,
            `आई-वडिलांसोबत रोज १५ मिनिटे स्क्रीनशिवाय गप्पा आणि खेळ कर.`,
            `कठीण विषयाचा पहिली १५ मिनिटे सराव केलास तर एकाग्रता खूप वाढेल.`,
            `दररोज मोकळ्या मैदानात खेळल्याने शरीर आणि मन दोन्ही तजेलदार राहतात.`,
            `मित्रांशी प्रामाणिकपणे वाग आणि इतरांना नेहमी मदत कर.`,
            `राग आल्यास ३ खोल श्वास घेऊन शांतपणे उत्तर दे.`,
            `${peakYrLabel} मधील यशासाठी आजपासून एखादे नवे कौशल्य शिकायला सुरुवात कर.`,
            `रात्री ९:३० च्या आत स्क्रीन बंद करून शांत झोप घे.`,
            `${luckyDay} रोजी मोठ्यांचे आशीर्वाद घेऊन आत्मविश्वासाने पुढे जा.`,
          ],
          ta: [
            `தினமும் மாலை 20 நிமிடம் புத்தகம் படித்து அமைதியாகத் தூங்கு.`,
            `பள்ளிப் பாடங்களை மூன்று சிறிய பகுதிகளாகப் பிரித்து மகிழ்ச்சியுடன் முடி.`,
            `காலை 5 நிமிடம் அமைதியாக அமர்ந்து ${nakshatra} நட்சத்திர பலத்தை நினை.`,
            `பெற்றோருடன் தினமும் 15 நிமிடம் திரை இல்லாமல் பேசி மகிழ்.`,
            `கடினமான பாடத்தை முதலில் 15 நிமிடம் பயிற்சி செய்தால் கவனம் கூடும்.`,
            `தினமும் வெளியில் விளையாடுவதால் உடலும் மனமும் சுறுசுறுப்பாகும்.`,
            `நல்ல நண்பர்களுக்கு உதவி செய்; நேர்மையே சிறந்த பலம்.`,
            `கோபம் வந்தால் 3 முறை ஆழமாக மூச்சுவிட்டு அமைதியாகப் பேசு.`,
            `${peakYrLabel} இலக்குக்காக இன்று முதலே ஒரு புதிய திறமையைக் கற்றுக்கொள்.`,
            `இரவு 9:30 மணிக்குள் திரைகளை அணைத்து ஆழ்ந்த உறக்கம் கொள்.`,
            `${luckyDay} அன்று பெரியவர்களின் ஆசியுடன் தன்னம்பிக்கையோடு முன்செல்.`,
          ],
          te: [
            `ప్రతి సాయంత్రం 20 నిమిషాలు పుస్తకం చదివి హాయిగా నిద్రపో.`,
            `పాఠశాల పనిని మూడు చిన్న భాగాలుగా రాసుకుని సంతోషంగా పూర్తిచేయి.`,
            `ప్రతి ఉదయం 5 నిమిషాలు నీ ${nakshatra} నక్షత్ర ఉత్సాహాన్ని స్మరించు.`,
            `తల్లిదండ్రులతో రోజుకు 15 నిమిషాలు ఫోన్ లేకుండా మాట్లాడు.`,
            `కష్టమైన అంశాన్ని ముందు 15 నిమిషాలు సాధన చేస్తే ఏకాగ్రత పెరుగుతుంది.`,
            `రోజూ బయట ఆటలాడటం వల్ల శరీరం, మనస్సు చురుకుగా ఉంటాయి.`,
            `మంచి స్నేహితులకు సహాయం చేయి; నిజాయితీయే నిజమైన బలం.`,
            `కోపం వస్తే 3 సార్లు గాఢంగా శ్వాస తీసుకుని శాంతంగా మాట్లాడు.`,
            `${peakYrLabel} లక్ష్యం కోసం ఈరోజే ఒక కొత్త కళను నేర్చుకోవడం మొదలుపెట్టు.`,
            `రాత్రి 9:30 లోపు స్క్రీన్లు ఆపి ప్రశాంతంగా నిద్రపో.`,
            `${luckyDay} రోజు పెద్దల ఆశీస్సులు తీసుకుని ధైర్యంగా ముందుకు సాగు.`,
          ],
          ml: [
            `എല്ലാ വൈകുന്നേരവും 20 മിനിറ്റ് വായിച്ച് ശാന്തമായി ഉറങ്ങാൻ തയ്യാറാകൂ.`,
            `സ്കൂൾ ജോലികൾ മൂന്ന് ചെറിയ ഭാഗങ്ങളായി എഴുതി സന്തോഷത്തോടെ തീർക്കൂ.`,
            `രാവിലെ 5 മിനിറ്റ് നിന്റെ ${nakshatra} നക്ഷത്രത്തിന്റെ ഉന്മേഷം ഓർത്ത് തുടങ്ങൂ.`,
            `മാതാപിതാക്കളോടൊപ്പം ദിവസവും 15 മിനിറ്റ് സ്ക്രീനില്ലാതെ സംസാരിക്കൂ.`,
            `പ്രയാസമുള്ള വിഷയം ആദ്യം 15 മിനിറ്റ് പരിശീലിച്ചാൽ ഏകാഗ്രത കൂടും.`,
            `ദിവസവും പുറത്തു കളിക്കുന്നത് മനസ്സിനും ശരീരത്തിനും ഉണർവ് നൽകും.`,
            `നല്ല കൂട്ടുകാർക്ക് സഹായം ചെയ്യൂ; സത്യസന്ധതയാണ് വലിയ കരുത്ത്.`,
            `ദേഷ്യം വരുമ്പോൾ 3 തവണ ദീർഘമായി ശ്വസിച്ച് ശാന്തമായി സംസാരിക്കൂ.`,
            `${peakYrLabel} ലക്ഷ്യത്തിനായി ഇന്നുതന്നെ ഒരു പുതിയ കഴിവ് പഠിച്ചു തുടങ്ങൂ.`,
            `രാത്രി 9:30-ന് മുമ്പ് സ്ക്രീനുകൾ മാറ്റി സുഖമായി ഉറങ്ങൂ.`,
            `${luckyDay} ദിവസം മുതിർന്നവരുടെ അനുഗ്രഹത്തോടെ മുന്നോട്ട് പോകൂ.`,
          ],
          en: [
            `Read for twenty calm minutes each evening before lights out so your mind resets happily.`,
            `Break homework into three bite-sized written checkboxes and celebrate finishing each one.`,
            `Start morning with five quiet breaths remembering your ${nakshatra} spark of curiosity.`,
            `Share fifteen screen-free minutes of stories or play with parents every evening.`,
            `Practice the trickiest subject for the first fifteen focused minutes to build steady grit.`,
            `Play outdoors every afternoon so physical energy sharpens memory and calm sleep.`,
            `Be a steady, kind teammate to close friends—trust grows into lifelong strength.`,
            `When frustration spikes, pause for three slow breaths before responding warmly.`,
            `Start learning one joyful new skill this month ahead of your bright ${peakYrLabel} milestone.`,
            `Close tablets and bright screens by 9:30 PM for restful growing sleep.`,
            `Begin ${luckyDay} with gratitude and elders' blessings before stepping forward.`,
          ],
        };
        return habitsMinor[safeLang][(chNum - 1) % habitsMinor[safeLang].length]!;
      }

      if (isElder) {
        const habitsElder: Record<SevenLang, string[]> = {
          kn: [
            `ಪ್ರತಿ ಮುಂಜಾನೆ ೧೦ ನಿಮಿಷ ಶಾಂತ ಪ್ರಾಣಾಯಾಮ ಮತ್ತು ಕೃತಜ್ಞತೆಯೊಂದಿಗೆ ದಿನ ಆರಂಭಿಸಿ.`,
            `ಗೋಚಾರ ${guruTransitName} ಲಯಕ್ಕೆ ತಕ್ಕಂತೆ ವಾರದ ವಿಶ್ರಾಂತಿ ಮತ್ತು ಪ್ರವಾಸ ಯೋಜಿಸಿ.`,
            `${lagna} ಲಗ್ನದ ಅನುಭವವನ್ನು ಕುಟುಂಬದ ಕಿರಿಯರೊಂದಿಗೆ ಕಥೆಗಳಾಗಿ ಹಂಚಿಕೊಳ್ಳಿ.`,
            `ಸಂಜೆ ೧೫ ನಿಮಿಷ ನಿಧಾನವಾದ ನಡಿಗೆ ಮತ್ತು ಪ್ರಕೃತಿ ದರ್ಶನ ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ನೀಡುತ್ತದೆ.`,
            `ನಿಮ್ಮ ಜ್ಞಾನವನ್ನು ಮಾರ್ಗದರ್ಶನದ ರೂಪದಲ್ಲಿ ಬರೆದಿಟ್ಟು ಮುಂದಿನ ಪೀಳಿಗೆಗೆ ಅರ್ಪಿಸಿ.`,
            `ಆರ್ಥಿಕ ಭದ್ರತೆ ಮತ್ತು ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ತಿಂಗಳಿಗೊಮ್ಮೆ ಸರಳವಾಗಿ ಪರಿಶೀಲಿಸಿ.`,
            `ಕುಟುಂಬದೊಂದಿಗೆ ಊಟದ ವೇಳೆ ಶಾಂತ ನಗು-ಮಾತುಗಳಿಗೆ ಮೊದಲ ಆದ್ಯತೆ ನೀಡಿ.`,
            `${shaniTransitName} ಗೋಚಾರದ ದಿನಗಳಲ್ಲಿ ಆತುರವಿಲ್ಲದ ಸಮತೋಲಿತ ದಿನಚರಿ ಪಾಲಿಸಿ.`,
            `${spanLabel} ಅವಧಿಯ ಶುಭ ${peakYrLabel} ವರ್ಷಕ್ಕಾಗಿ ಆಧ್ಯಾತ್ಮಿಕ ಸಂಕಲ್ಪ ಗಟ್ಟಿಗೊಳಿಸಿ.`,
            `ರಾತ್ರಿ ಹಗುರವಾದ ಆಹಾರ ಹಾಗೂ ೧೦ ಗಂಟೆಗೆ ಶಾಂತ ವಿಶ್ರಾಂತಿಯನ್ನು ರೂಢಿಸಿಕೊಳ್ಳಿ.`,
            `${luckyDay}ದಂದು ${primaryKshetra} ಸ್ಮರಣೆಯೊಂದಿಗೆ ಶಾಂತ ದೀಪ ಬೆಳಗಿಸಿ.`,
          ],
          hi: [
            `हर सुबह १० मिनट शांत प्राणायाम और कृतज्ञता के साथ दिन की शुरुआत करें।`,
            `${guruTransitName} गोचर की लय के अनुसार विश्राम और पारिवारिक योजनाओं को संतुलित रखें।`,
            `${lagna} लग्न के जीवन अनुभवों को परिवार के युवाओं के साथ सहजता से साझा करें।`,
            `संध्या में १५ मिनट टहलना और प्रकृति के पास रहना मन को गहरा संतोष देता है।`,
            `अपने जीवन के महत्वपूर्ण सबक डायरी में लिखकर नई पीढ़ी के लिए सुरक्षित रखें।`,
            `स्वास्थ्य और आर्थिक दस्तावेजों की महीने में एक बार शांत समीक्षा रखें।`,
            `परिवार के साथ भोजन के समय मधुर संवाद और आत्मीयता को प्राथमिकता दें।`,
            `${shaniTransitName} गोचर में जल्दबाजी छोड़कर नियमित शांत दिनचर्या निभाएँ।`,
            `${spanLabel} के दौरान ${peakYrLabel} के शुभ समय हेतु शांत आध्यात्मिक संकल्प रखें।`,
            `रात्रि में हल्का भोजन और समय पर गहरी नींद को नियमित अभ्यास बनाएँ।`,
            `${luckyDay} को ${primaryKshetra} का स्मरण कर शांत दीप प्रज्वलित करें।`,
          ],
          mr: [
            `दररोज सकाळी १० मिनिटे शांत प्राणायाम आणि कृतज्ञतेने दिवसाची सुरुवात करा.`,
            `${guruTransitName} गोचरानुसार विश्रांती आणि कौटुंबिक बेत शांतपणे आखा.`,
            `${lagna} लग्नाचे अनुभव तरुण पिढीशी प्रेमाने आणि स्पष्टपणे वाटून घ्या.`,
            `संध्याकाळी १५ मिनिटे मंद चालणे मनाला गाढ शांतता देते.`,
            `आयुष्याचे मोलाचे धडे वहीत लिहून कुटुंबासाठी ठेवा.`,
            `महिन्यातून एकदा आरोग्य व आर्थिक कागदपत्रे शांतपणे तपासा.`,
            `कुटुंबासोबत जेवणाच्या वेळी प्रेमळ संवादाला प्राधान्य द्या.`,
            `${shaniTransitName} गोचरात घाई टाळून नियमित दिनचर्या जपा.`,
            `${spanLabel} मधील ${peakYrLabel} च्या शुभ संधीसाठी शांत संकल्प ठेवा.`,
            `रात्री हलके भोजन आणि वेळेवर शांत झोप ही सवय राखा.`,
            `${luckyDay} रोजी ${primaryKshetra} स्मरण करून शांत दिवा लावा.`,
          ],
          ta: [
            `காலை 10 நிமிடம் அமைதியான மூச்சுப்பயிற்சியுடன் நாளைத் தொடங்குங்கள்.`,
            `${guruTransitName} கோசாரத்திற்கு ஏற்ப ஓய்வும் குடும்பத் திட்டமும் அமைத்துக் கொள்ளுங்கள்.`,
            `${lagna} லக்ன அனுபவங்களை இளைய தலைமுறையினருடன் அன்போடு பகிருங்கள்.`,
            `மாலை 15 நிமிடம் நிதானமான நடை மனதை அமைதிப்படுத்தும்.`,
            `வாழ்வின் முக்கியப் பாடங்களை எழுதி வைத்துக் குடும்பத்திற்கு வழங்குங்கள்.`,
            `மாதம் ஒருமுறை உடல்நலம் மற்றும் நிதி ஆவணங்களை அமைதியாகச் சரிபாருங்கள்.`,
            `குடும்பத்தினருடன் உணவின் போது இனிய உரையாடலுக்கு முன்னுரிமை கொடுங்கள்.`,
            `${shaniTransitName} கோசாரத்தில் அவசரமின்றி சீரான அன்றாட ஒழுக்கத்தைப் பின்பற்றுங்கள்.`,
            `${spanLabel} காலத்தில் ${peakYrLabel} சுப வாய்ப்புக்காக அமைதியான சங்கல்பம் செய்யுங்கள்.`,
            `இரவில் எளிய உணவு மற்றும் நேரத்தோடு அமைதியான ஓய்வைக் கடைப்பிடியுங்கள்.`,
            `${luckyDay} அன்று ${primaryKshetra} நினைத்து அமைதியாக விளக்கேற்றுங்கள்.`,
          ],
          te: [
            `ప్రతి ఉదయం 10 నిమిషాలు ప్రశాంత ప్రాణాయామం మరియు కృతజ్ఞతతో ప్రారంభించండి.`,
            `${guruTransitName} గోచార లయకు తగ్గట్టుగా విశ్రాంతి, కుటుంబ ప్రణాళికలు వేసుకోండి.`,
            `${lagna} లగ్న జీవిత అనుభవాలను చిన్నవారితో ఆప్యాయంగా పంచుకోండి.`,
            `సాయంత్రం 15 నిమిషాలు నెమ్మదిగా నడవడం మనస్సుకు నిశ్చల శాంతినిస్తుంది.`,
            `జీవిత పాఠాలను డైరీలో రాసి తరువాతి తరానికి అందించండి.`,
            `నెలకోసారి ఆరోగ్య, ఆర్థిక పత్రాలను ప్రశాంతంగా సమీక్షించుకోండి.`,
            `కుటుంబంతో భోజనం చేసేటప్పుడు ఆప్యాయ సంభాషణకు ప్రాధాన్యం ఇవ్వండి.`,
            `${shaniTransitName} గోచారంలో తొందరపాటు లేని క్రమశిక్షణను పాటించండి.`,
            `${spanLabel} లోని ${peakYrLabel} శుభ కాలానికి ప్రశాంత ఆధ్యాత్మిక సంకల్పం పెట్టుకోండి.`,
            `రాత్రి తేలికపాటి భోజనం మరియు సమయానికి విశ్రాంతిని అలవాటు చేసుకోండి.`,
            `${luckyDay} నాడు ${primaryKshetra} స్మరణతో దీపం వెలిగించండి.`,
          ],
          ml: [
            `രാവിലെ 10 മിനിറ്റ് ശാന്തമായ പ്രാണായാമത്തോടെ ദിവസം തുടങ്ങൂ.`,
            `${guruTransitName} ഗോചരത്തിനനുസരിച്ച് വിശ്രമവും കുടുംബയാത്രകളും ക്രമീകരിക്കൂ.`,
            `${lagna} ലഗ്നത്തിന്റെ അനുഭവങ്ങൾ പുതിയ തലമുറയുമായി സ്നേഹത്തോടെ പങ്കിടൂ.`,
            `വൈകുന്നേരം 15 മിനിറ്റ് പതുക്കെ നടക്കുന്നത് മനസ്സിന് ആഴത്തിലുള്ള സമാധാനം നൽകും.`,
            `ജീവിതപാഠങ്ങൾ എഴുതി സൂക്ഷിച്ച് കുടുംബത്തിന് കൈമാറൂ.`,
            `മാസത്തിലൊരിക്കൽ ആരോഗ്യ-സാമ്പത്തിക രേഖകൾ ശാന്തമായി പരിശോധിക്കൂ.`,
            `കുടുംബത്തോടൊപ്പം ഭക്ഷണം കഴിക്കുമ്പോൾ സ്നേഹസംഭാഷണത്തിന് മുൻഗണന നൽകൂ.`,
            `${shaniTransitName} ഗോചരത്തിൽ തിടുക്കമില്ലാത്ത ശാന്തമായ ദിനചര്യ പാലിക്കൂ.`,
            `${spanLabel} കാലത്തെ ${peakYrLabel} ശുഭവർഷത്തിനായി ശാന്തമായ സങ്കൽപം വയ്ക്കൂ.`,
            `രാത്രി ലഘുവായ ഭക്ഷണവും നേരത്തെയുള്ള വിശ്രമവും ശീലമാക്കൂ.`,
            `${luckyDay} ദിവസം ${primaryKshetra} ഓർത്ത് ശാന്തമായി ദീപം തെളിയിക്കൂ.`,
          ],
          en: [
            `Open mornings with ten calm breathing minutes and quiet gratitude.`,
            `Pace travel and rest gently around ${guruTransitName}'s transit rhythm.`,
            `Share hard-won ${lagna} wisdom with younger family members as living stories.`,
            `Take a serene fifteen-minute twilight walk outdoors to settle body and spirit.`,
            `Write down key life lessons this month as a cherished family keepsake.`,
            `Review health checkups and family records calmly once a month.`,
            `Protect warm, unhurried family mealtime conversations every evening.`,
            `Honor ${shaniTransitName} transits through unhurried, steady daily rhythm.`,
            `Set a serene spiritual intention ahead of your luminous ${peakYrLabel} window.`,
            `Keep dinners light and wind down quietly by 10 PM for restorative sleep.`,
            `Light a peaceful lamp on ${luckyDay} recalling ${primaryKshetra}.`,
          ],
        };
        return habitsElder[safeLang][(chNum - 1) % habitsElder[safeLang].length]!;
      }

      // Adult (18..55): 100% live-computed chart details, zero hardcoded Vinayak specifics!
      const habitsAdult: Record<SevenLang, string[]> = {
        kn: [
          `ನಾಳೆಯಿಂದಲೇ ಮೌಖಿಕ ಹಣಕಾಸಿನ ಖಾತ್ರಿ ನಿಲ್ಲಿಸಿ—ವಾರದ ೩ ಮುಖ್ಯ ಕೆಲಸಗಳನ್ನು ಬರೆದಿಟ್ಟು ಮುಗಿಸಿ.`,
          `ಪ್ರತಿ ಸೋಮವಾರ ೫ ನಿಮಿಷ ${shaniTransitName} ಮತ್ತು ${guruTransitName} ಗೋಚಾರದ ಲಯ ಗಮನಿಸಿ ವಾರ ಯೋಜಿಸಿ.`,
          `ಪ್ರತಿ ಮುಂಜಾನೆ ೫ ನಿಮಿಷ ನಿನ್ನ ${nakshatra} ನಕ್ಷತ್ರದ ಬಲ ನೆನೆದು ದಿನದ ಮೊದಲ ಗುರಿ ಬರೆಯಿರಿ.`,
          `ಸಂಜೆ ೧೦ ನಿಮಿಷ ಮೊಬೈಲ್ ಬದಿಗಿಟ್ಟು ಶಾಂತ ನಡಿಗೆ ನಡೆಸಿ; ಮನದ ವೇಗ ತಾನೇ ತಗ್ಗುತ್ತದೆ.`,
          `ಪ್ರತಿ ಶುಕ್ರವಾರ ಲಿಖಿತ ವೃತ್ತಿ ಪ್ರಗತಿ ಪರಿಶೀಲನೆ ಇಡಿ—${lagnaLordName} (${lagnaLordHouse}ನೇ ಮನೆ) ಬಲ ಬೆಳೆಯುತ್ತದೆ.`,
          `ಹೊಸ ಒಪ್ಪಂದ ಅಥವಾ ದೊಡ್ಡ ಹಣದ ತೀರ್ಮಾನಕ್ಕೆ ಕನಿಷ್ಠ ೨೪ ಗಂಟೆ ಕಾದು ದಾಖಲೆ ಓದಿದ ಮೇಲೆಯೇ ಸಹಿ ಹಾಕಿ.`,
          `ಸಂಜೆ ಊಟದ ವೇಳೆ ೧೫ ನಿಮಿಷ ಕೆಲಸದ ಮಾತು ಬಿಟ್ಟು ಮನೆಯವರೊಂದಿಗೆ ನಗು-ಮಾತು ಹಂಚಿಕೊಳ್ಳಿ.`,
          `${luckyDay}ದಂದು ೧೦ ನಿಮಿಷ ಅಚ್ಚುಕಟ್ಟಾದ ಯೋಜನೆ ಹಾಗೂ ${firstDosha ? firstDosha + " ಶಾಂತ ಸಂಕಲ್ಪ" : "ಶಾಂತ ಧ್ಯಾನ"} ಪಾಲಿಸಿ.`,
          `${spanLabel}ರ ಅವಧಿಗಾಗಿ ಉಳಿತಾಯ ಹಾಗೂ ಹೂಡಿಕೆಯನ್ನು ಪ್ರತ್ಯೇಕ ಖಾತೆಯಲ್ಲಿ ತಿಂಗಳಿಗೊಮ್ಮೆ ನವೀಕರಿಸಿ.`,
          `ರಾತ್ರಿ ೧೦:೩೦ರೊಳಗೆ ದೀಪ ಆರಿಸಿ ನಿದ್ರೆಗೆ ಸಿದ್ಧರಾಗಿ—ಮರುದಿನ ಬೆಳಿಗ್ಗೆ ಶುಭ ನಿರ್ಧಾರ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.`,
          `${yogi} ಯೋಗಿ ಗ್ರಹದ ಶುಭ ದಿನ (${luckyDay}) ಶುದ್ಧ ಸಂಕಲ್ಪದೊಂದಿಗೆ ಮುನ್ನಡೆಯಿರಿ.`,
        ],
        hi: [
          `कल सुबह से ही मौखिक आर्थिक गारंटी बंद करें—सप्ताह के ३ मुख्य कार्य लिखकर पूरा करें।`,
          `हर सोमवार ५ मिनट ${shaniTransitName} और ${guruTransitName} के गोचर की लय देखकर सप्ताह की योजना बनाएँ।`,
          `हर सुबह ५ मिनट अपने ${nakshatra} नक्षत्र की सहज शक्ति याद करके दिन का पहला लक्ष्य लिखें।`,
          `शाम को १० मिनट बिना मोबाइल के शांत टहलें ताकि मन की तेज़ रफ़्तार संतुलित हो।`,
          `हर शुक्रवार लिखित कार्य-समीक्षा रखें—${lagnaLordName} (${lagnaLordHouse}वें भाव) की शक्ति स्थिर परिणाम देगी।`,
          `नए समझौते या बड़े खर्च से पहले २४ घंटे रुककर सभी कागज़ात ध्यान से पढ़ें।`,
          `रात के भोजन के दौरान १५ मिनट काम की चर्चा छोड़कर परिवार के साथ सहज समय बिताएँ।`,
          `${luckyDay} को १० मिनट साफ़ योजना और शांत ध्यान रखें—बिना किसी डर के मन स्थिर होगा।`,
          `${spanLabel} की अवधि के लिए बचत और निवेश को अलग-अलग रखकर मासिक समीक्षा करें।`,
          `रात १०:३० बजे से पहले स्क्रीन बंद करें—अगली सुबह निर्णय अधिक स्पष्ट होंगे।`,
          `योगी ग्रह ${yogi} के शुभ दिन (${luckyDay}) शांत संकल्प के साथ आगे बढ़ें।`,
        ],
        mr: [
          `उद्यापासूनच तोंडी आर्थिक हमी देणे थांबवा—आठवड्याची ३ मुख्य कामे लिहून पूर्ण करा.`,
          `दर सोमवारी ५ मिनिटे ${shaniTransitName} आणि ${guruTransitName} गोचरानुसार आठवड्याचे नियोजन करा.`,
          `दररोज सकाळी ५ मिनिटे ${nakshatra} नक्षत्राच्या सामर्थ्याची जाणीव ठेवून पहिले ध्येय लिहा.`,
          `संध्याकाळी १० मिनिटे मोबाईल बाजूला ठेवून शांत चाला; मनाची घाई आपोआप कमी होईल.`,
          `दर शुक्रवारी कामाचा लिखित आढावा घ्या—${lagnaLordName} (${lagnaLordHouse}व्या भाव) बळ अधिक फळ देईल.`,
          `कोणताही मोठा आर्थिक निर्णय किंवा करारापूर्वी २४ तास थांबून कागदपत्रे तपासा.`,
          `रात्रीच्या जेवणावेळी १५ मिनिटे कामाची चर्चा टाळून कुटुंबासोबत शांत वेळ घालवा.`,
          `${luckyDay} रोजी १० मिनिटे नियोजन आणि शांत ध्यान करा—भीतीशिवाय स्थिरता येईल.`,
          `${spanLabel} च्या काळासाठी बचत आणि गुंतवणूक स्वतंत्र ठेवून दरमहा अद्ययावत करा.`,
          `रात्री १०:३० च्या आत स्क्रीन बंद करा—सकाळी योग्य निर्णय स्पष्ट होतील.`,
          `योगी ग्रह ${yogi} च्या शुभ दिवशी (${luckyDay}) सकारात्मक संकल्पाने पुढे जा.`,
        ],
        ta: [
          `நாளை முதல் வாய்மொழி நிதி உத்தரவாதங்களை நிறுத்தி, வாரத்தின் 3 முக்கிய இலக்குகளை எழுதி முடியுங்கள்.`,
          `ஒவ்வொரு திங்கட்கிழமையும் 5 நிமிடம் ${shaniTransitName}, ${guruTransitName} கோசாரத்திற்கேற்ப வாரத்தைத் திட்டமிடுங்கள்.`,
          `காலை 5 நிமிடம் ${nakshatra} நட்சத்திர பலத்தை நினைத்து முதல் இலக்கை எழுதுங்கள்.`,
          `மாலை 10 நிமிடம் கைபேசியை ஒதுக்கி அமைதியாக நடந்து மனதைத் தெளிவுபடுத்துங்கள்.`,
          `ஒவ்வொரு வெள்ளியும் எழுத்துப்பூர்வ வேலை ஆய்வை மேற்கொள்ளுங்கள்—${lagnaLordName} பலம் உயரும்.`,
          `பெரிய ஒப்பந்தம் அல்லது செலவுக்கு முன் 24 மணி நேரம் காத்திருந்து ஆவணங்களைப் படியுங்கள்.`,
          `இரவு உணவில் 15 நிமிடம் வேலைப் பேச்சைத் தவிர்த்துக் குடும்பத்துடன் மகிழ்ச்சியாகப் பேசுங்கள்.`,
          `${luckyDay} அன்று 10 நிமிடம் அமைதியான திட்டமிடலும் பயமில்லா தியானமும் செய்யுங்கள்.`,
          `${spanLabel} காலத்திற்கு சேமிப்பையும் முதலீட்டையும் தனித்தனியாக மாதம் ஒருமுறை கண்காணியுங்கள்.`,
          `இரவு 10:30 மணிக்குள் திரைகளை அணைத்து அமைதியாக உறங்குங்கள்.`,
          `யோகி கிரகம் ${yogi}-க்கு உரிய ${luckyDay} அன்று தெளிவான உறுதியுடன் முன்செல்லுங்கள்.`,
        ],
        te: [
          `రేపటి నుంచే మౌఖిక ఆర్థిక హామీలు ఆపి, వారపు 3 ముఖ్య పనులను రాసుకుని పూర్తిచేయండి.`,
          `ప్రతి సోమవారం 5 నిమిషాలు ${shaniTransitName}, ${guruTransitName} గోచార గతి ప్రకారం వారం ప్రణాళిక వేయండి.`,
          `ప్రతి ఉదయం 5 నిమిషాలు మీ ${nakshatra} నక్షత్ర బలాన్ని గుర్తుచేసుకుని లక్ష్యం రాయండి.`,
          `సాయంత్రం 10 నిమిషాలు ఫోన్ పక్కన పెట్టి నిశ్శబ్దంగా నడవండి; మనస్సు ప్రశాంతమవుతుంది.`,
          `ప్రతి శుక్రవారం రాతపూర్వక పని సమీక్ష పెట్టండి—${lagnaLordName} బలం స్థిర ఫలితమిస్తుంది.`,
          `పెద్ద ఒప్పందం లేదా ఖర్చుకు ముందు 24 గంటలు ఆగి పత్రాలన్నీ స్పష్టంగా చదవండి.`,
          `రాత్రి భోజనం వద్ద 15 నిమిషాలు పని మాటలు ఆపి కుటుంబంతో ఆనందంగా గడపండి.`,
          `${luckyDay} నాడు 10 నిమిషాలు స్పష్టమైన ప్రణాళిక మరియు భయం లేని ధ్యానం చేయండి.`,
          `${spanLabel} కాలానికి పొదుపు మరియు పెట్టుబడులను వేరుగా ఉంచి నెలాఖరున సమీక్షించండి.`,
          `రాత్రి 10:30 లోపు స్క్రీన్లు ఆపి విశ్రాంతి తీసుకోండి—ఉదయం ఆలోచనలు స్పష్టంగా ఉంటాయి.`,
          `యోగి గ్రహం ${yogi} శుభ దినం (${luckyDay}) రోజున స్థిర సంకల్పంతో ముందుకు సాగండి.`,
        ],
        ml: [
          `നാളെ മുതൽ വാക്കാലുള്ള സാമ്പത്തിക ഉറപ്പുകൾ നിർത്തി, ആഴ്ചയിലെ 3 പ്രധാന ലക്ഷ്യങ്ങൾ എഴുതി പൂർത്തിയാക്കൂ.`,
          `എല്ലാ തിങ്കളാഴ്ചയും 5 മിനിറ്റ് ${shaniTransitName}, ${guruTransitName} ഗോചരത്തിനനുസരിച്ച് ആഴ്ച ആസൂത്രണം ചെയ്യൂ.`,
          `രാവിലെ 5 മിനിറ്റ് ${nakshatra} നക്ഷത്രശക്തി ഓർത്ത് ദിവസത്തെ ആദ്യ ലക്ഷ്യം എഴുതൂ.`,
          `വൈകുന്നേരം 10 മിനിറ്റ് ഫോൺ മാറ്റി ശാന്തമായി നടക്കൂ; മനസ്സിന്റെ വേഗത ശമിക്കും.`,
          `എല്ലാ വെള്ളിയാഴ്ചയും എഴുതിവെച്ച ജോലി അവലോകനം നടത്തൂ—${lagnaLordName} ബലം വർദ്ധിക്കും.`,
          `വലിയ കരാറുകൾക്കും ചെലവുകൾക്കും മുമ്പ് 24 മണിക്കൂർ കാത്തുനിന്ന് രേഖകൾ വായിക്കൂ.`,
          `രാത്രിഭക്ഷണ സമയത്ത് 15 മിനിറ്റ് ജോലി ചർച്ചകൾ ഒഴിവാക്കി കുടുംബത്തോടൊപ്പം സംസാരിക്കൂ.`,
          `${luckyDay} ദിവസം 10 മിനിറ്റ് വ്യക്തമായ ആസൂത്രണവും ഭയമില്ലാത്ത ധ്യാനവും ശീലമാക്കൂ.`,
          `${spanLabel} കാലത്തേക്കുള്ള സമ്പാദ്യവും നിക്ഷേപവും വേർതിരിച്ച് മാസത്തിലൊരിക്കൽ പരിശോധിക്കൂ.`,
          `രാത്രി 10:30-ന് മുമ്പ് സ്ക്രീനുകൾ നിർത്തി ശാന്തമായി ഉറങ്ങൂ.`,
          `യോഗി ഗ്രഹമായ ${yogi}-യുടെ ശുഭദിവസം (${luckyDay}) ശാന്തമായ സങ്കൽപത്തോടെ മുന്നോട്ട് പോകൂ.`,
        ],
        en: [
          `Starting tomorrow, skip verbal financial guarantees—write and finish three priority tasks each week.`,
          `Review ${shaniTransitName} and ${guruTransitName} transit pacing for five minutes every Monday.`,
          `Write one calm morning goal honoring your ${nakshatra} strengths before checking messages.`,
          `Take ten phone-free sunset minutes outdoors so restless thoughts cool naturally.`,
          `Run a crisp Friday written work audit so ${lagnaLordName} (house ${lagnaLordHouse}) momentum turns into results.`,
          `Apply a 24-hour cooling pause before major spending, lending, or signing any contract.`,
          `Protect fifteen screen-free family minutes at dinner so relationships stay warm and steady.`,
          `On ${luckyDay}, pair ten minutes of orderly planning with calm, fear-free reflection.`,
          `Separate emergency savings and growth goals across ${spanLabel}'s distinct yearly gears.`,
          `Power down bright screens by 10:30 PM every night so mornings start sharp and rested.`,
          `Anchor your Yogi Shield (${yogi}, ${luckyDay}) into daily habits—consistency builds destiny.`,
        ],
      };
      return habitsAdult[safeLang][(chNum - 1) % habitsAdult[safeLang].length]!;
    };

    const dailyHabitTip = habitForChapter();

    // Dynamic Mid-Scene Openings in all 7 languages (NO Vinayak specifics, NO English leaks!)
    const openingScene = pick7(
      {
        kn: chNum % 3 === 1
          ? `${chTitle}: ${maha}-${bhukti} ದಶೆಯ ನಡುವೆ ${heroFirstName} ತನ್ನ ನಿಜವಾದ ದಾರಿಯನ್ನು ಹುಡುಕುವ ಕ್ಷಣ.`
          : chNum % 3 === 2
            ? `${chTitle}: ${lagna} ಲಗ್ನದ ಅಡಿಯಲ್ಲಿ ಹೊಸ ಆಲೋಚನೆಗಳು ಮತ್ತು ಜವಾಬ್ದಾರಿಗಳು ಒಟ್ಟಾಗಿ ತೆರೆದುಕೊಂಡವು.`
            : `${chTitle}: ಸಂಜೆಯ ಶಾಂತ ದೀಪದ ಬೆಳಕಿನಲ್ಲಿ ${rashi} ರಾಶಿಯ ಮನಸ್ಸು ಸ್ಪಷ್ಟ ಉತ್ತರವನ್ನು ಬಯಸಿತು.`,
        hi: chNum % 3 === 1
          ? `${chTitle}: ${maha}-${bhukti} दशा के इस मोड़ पर ${heroFirstName} को अपने सच्चे मार्ग की स्पष्टता चाहिए थी।`
          : chNum % 3 === 2
            ? `${chTitle}: ${lagna} लग्न के प्रभाव में नई ज़िम्मेदारियाँ और विचार एक साथ खुलने लगे।`
            : `${chTitle}: शाम की शांत रोशनी में ${rashi} राशि के मन ने जीवन के अगले संकेत को ध्यान से देखा।`,
        mr: chNum % 3 === 1
          ? `${chTitle}: ${maha}-${bhukti} दशेच्या या टप्प्यावर ${heroFirstName} ला योग्य दिशेचा शोध होता.`
          : chNum % 3 === 2
            ? `${chTitle}: ${lagna} लग्नाच्या छायेत नव्या जबाबदाऱ्या आणि संधी स्पष्टपणे दिसू लागल्या.`
            : `${chTitle}: संध्याकाळच्या शांत प्रकाशात ${rashi} राशीच्या मनाने पुढचा संकेत टिपला.`,
        ta: chNum % 3 === 1
          ? `${chTitle}: ${maha}-${bhukti} தசைக் காலத்தில் ${heroFirstName} தன் உண்மையான பாதையைத் தேடிய தருணம்.`
          : chNum % 3 === 2
            ? `${chTitle}: ${lagna} லக்னத்தின் கீழ் புதிய பொறுப்புகளும் சிந்தனைகளும் தெளிவாகத் தோன்றின.`
            : `${chTitle}: மாலை அமைதியில் ${rashi} ராசி மனம் அடுத்த தெளிவான வழியை நாடியது.`,
        te: chNum % 3 === 1
          ? `${chTitle}: ${maha}-${bhukti} దశ మధ్యలో ${heroFirstName} తన సరైన దిశను అన్వేషించే క్షణం.`
          : chNum % 3 === 2
            ? `${chTitle}: ${lagna} లగ్నం కింద కొత్త బాధ్యతలు, అవకాశాలు స్పష్టంగా కనిపించాయి.`
            : `${chTitle}: సాయంత్రం ప్రశాంత వెలుగులో ${rashi} రాశి మనస్సు కొత్త సంకేతాన్ని గమనించింది.`,
        ml: chNum % 3 === 1
          ? `${chTitle}: ${maha}-${bhukti} ദശയുടെ ഈ ഘട്ടത്തിൽ ${heroFirstName} ശരിയായ വഴി തേടുന്ന നിമിഷം.`
          : chNum % 3 === 2
            ? `${chTitle}: ${lagna} ലഗ്നത്തിൽ പുതിയ ഉത്തരവാദിത്തങ്ങളും ആശയങ്ങളും വ്യക്തമായി തെളിഞ്ഞു.`
            : `${chTitle}: സന്ധ്യയിലെ ശാന്തവെളിച്ചത്തിൽ ${rashi} രാശി മനസ്സ് അടുത്ത സൂചന ശ്രദ്ധിച്ചു.`,
        en: chNum % 3 === 1
          ? `${chTitle}: Under active ${maha}-${bhukti} timing, ${heroFirstName} paused to see what truly mattered next.`
          : chNum % 3 === 2
            ? `${chTitle}: Beneath ${lagna} Lagna skies, fresh duties and real opportunities stepped into focus.`
            : `${chTitle}: In quiet evening light, ${rashi} Moon instincts sought clarity beyond surface worry.`,
      },
      safeLang
    );
    const heroQuestionPageA = clampSentence(openingScene, 175);

    const revelationCaptionPageA = clampSentence(
      pick7(
        {
          kn: `${chTitle}: ${moonLock.lockStringNative} • ${shaniTransitPhrase}.`,
          hi: `${chTitle}: ${moonLock.lockStringNative} • ${shaniTransitPhrase}.`,
          mr: `${chTitle}: ${moonLock.lockStringNative} • ${shaniTransitPhrase}.`,
          ta: `${chTitle}: ${moonLock.lockStringNative} • ${shaniTransitPhrase}.`,
          te: `${chTitle}: ${moonLock.lockStringNative} • ${shaniTransitPhrase}.`,
          ml: `${chTitle}: ${moonLock.lockStringNative} • ${shaniTransitPhrase}.`,
          en: `${chTitle}: ${lagna} • ${rashi} • ${maha}-${bhukti} • ${shaniTransitPhrase}.`,
        },
        safeLang
      ),
      135
    );

    // 100% live mathematically accurate Guruji revelation per chapter (all 7 languages!)
    const dynamicExplanationForChapter = (): string => {
      switch ((chNum - 1) % 11) {
        case 0:
          return pick7(
            {
              kn: `${heroFirstName}, ಈಗ ${maha} ಮಹಾದಶೆ ಮತ್ತು ${bhukti} ಭುಕ್ತಿ ನಡೆಯುತ್ತಿದೆ; ${shaniTransitPhrase} ಎಂದರೆ ತಡೆಯಲ್ಲ, ಶಿಸ್ತಿನ ತಯಾರಿ.`,
              hi: `${heroFirstName}, अभी ${maha} महादशा और ${bhukti} भुक्ति सक्रिय है; ${shaniTransitPhrase} रुकावट नहीं, अनुशासन की तैयारी है।`,
              mr: `${heroFirstName}, सध्या ${maha} महादशा आणि ${bhukti} भुक्ती सुरू आहे; ${shaniTransitPhrase} ही अडचण नसून शिस्तीची तयारी आहे.`,
              ta: `${heroFirstName}, இப்போது ${maha} மகாதசை, ${bhukti} புக்தி நடக்கிறது; ${shaniTransitPhrase} என்பது தடை அல்ல, ஒழுக்கப் பயிற்சி.`,
              te: `${heroFirstName}, ప్రస్తుతం ${maha} మహాదశ, ${bhukti} భుక్తి నడుస్తోంది; ${shaniTransitPhrase} అడ్డంకి కాదు, క్రమశిక్షణా శిక్షణ.`,
              ml: `${heroFirstName}, ഇപ്പോൾ ${maha} മഹാദശയും ${bhukti} ഭുക്തിയും ആണ്; ${shaniTransitPhrase} തടസ്സമല്ല, അച്ചടക്കത്തിന്റെ തയ്യാറെടുപ്പാണ്.`,
              en: `${heroFirstName}, active ${maha} Mahadasha and ${bhukti} Bhukti meet ${shaniTransitPhrase}—a calm training phase, never a curse.`,
            },
            safeLang
          );
        case 1:
          return pick7(
            {
              kn: `${heroFirstName}, ಗೋಚಾರವು ಕಾಲದ ಹವಾಮಾನವಿದ್ದಂತೆ—${guruTransitName} ಚಂದ್ರನಿಂದ ${guruTransitH}ನೇ (${guruTransitSign}), ರಾಹು ${rahuTransitH}ನೇ ಮನೆಯಲ್ಲಿರುವುದರಿಂದ ಲಯ ತಿಳಿದು ಹೆಜ್ಜೆ ಇಡು.`,
              hi: `${heroFirstName}, गोचर समय के मौसम जैसा है—${guruTransitName} चंद्र से ${guruTransitH}वें (${guruTransitSign}) व राहु ${rahuTransitH}वें भाव में है; गति समझकर चलें।`,
              mr: `${heroFirstName}, गोचर हे वेळेच्या हवामानासारखे आहे—${guruTransitName} चंद्रापासून ${guruTransitH}व्या (${guruTransitSign}) आणि राहू ${rahuTransitH}व्या भावात आहे.`,
              ta: `${heroFirstName}, கோசாரம் காலநிலையைப் போன்றது—${guruTransitName} சந்திரனிலிருந்து ${guruTransitH}ம் (${guruTransitSign}) மற்றும் ராகு ${rahuTransitH}ம் வீட்டில் உள்ளார்.`,
              te: `${heroFirstName}, గోచారం కాలానుగుణ వాతావరణం లాంటిది—${guruTransitName} చంద్రుని నుండి ${guruTransitH}వ (${guruTransitSign}), రాహు ${rahuTransitH}వ ఇంట్లో ఉన్నాడు.`,
              ml: `${heroFirstName}, ഗോചരം കാലാവസ്ഥ പോലെയാണ്—${guruTransitName} ചന്ദ്രനിൽ നിന്ന് ${guruTransitH}-ആം (${guruTransitSign}), രാഹു ${rahuTransitH}-ആം ഭാവത്തിലുമാണ്.`,
              en: `${heroFirstName}, live Gochara acts like weather—${guruTransitName} transits house ${guruTransitH} from Moon (${guruTransitSign}) while Rahu is in house ${rahuTransitH}.`,
            },
            safeLang
          );
        case 2:
          return pick7(
            {
              kn: `${heroFirstName}, ಜನ್ಮ ಲಗ್ನ ${lagna}, ಚಂದ್ರ ರಾಶಿ ${rashi} ಮತ್ತು ${nakshatra} (ಪಾದ ${padaNative}) ನಿನಗೆ ಸಹಜ ದೃಷ್ಟಿಕೋನ ಹಾಗೂ ಆತ್ಮಬಲ ನೀಡಿವೆ.`,
              hi: `${heroFirstName}, आपका ${lagna} लग्न, ${rashi} चंद्र राशि और ${nakshatra} (पाद ${padaNative}) आपको सहज सूझबूझ और आत्मबल देते हैं।`,
              mr: `${heroFirstName}, तुमचे ${lagna} लग्न, ${rashi} चंद्र रास आणि ${nakshatra} (पाद ${padaNative}) तुम्हाला नैसर्गिक समजूत आणि आत्मबल देतात.`,
              ta: `${heroFirstName}, உங்கள் ${lagna} லக்னம், ${rashi} ராசி மற்றும் ${nakshatra} (பாதம் ${padaNative}) இயல்பான அறிவையும் தன்னம்பிக்கையையும் தருகின்றன.`,
              te: `${heroFirstName}, మీ ${lagna} లగ్నం, ${rashi} చంద్ర రాశి మరియు ${nakshatra} (పాదం ${padaNative}) సహజ వివేకాన్ని, ఆత్మబలాన్ని ఇస్తాయి.`,
              ml: `${heroFirstName}, നിങ്ങളുടെ ${lagna} ലഗ്നം, ${rashi} ചന്ദ്രരാശി, ${nakshatra} (പാദം ${padaNative}) എന്നിവ സ്വാഭാവിക വിവേകവും ആത്മബലവും നൽകുന്നു.`,
              en: `${heroFirstName}, ${lagna} Lagna with ${rashi} Moon in ${nakshatra} (Pada ${padaNative}) anchors your natural intuition and resilience.`,
            },
            safeLang
          );
        case 3:
          return moonSharesRahu
            ? pick7(
                {
                  kn: `${heroFirstName}, ಚಂದ್ರನೊಂದಿಗೆ ರಾಹು ${moonHouse}ನೇ (${moonSign}) ಮನೆಯಲ್ಲಿರುವುದರಿಂದ ಮನಸ್ಸು ವೇಗವಾಗಿ ಯೋಚಿಸುತ್ತದೆ; ${dominantElName} ಬಲಕ್ಕೆ ಶಾಂತ ವಿರಾಮವೇ ಔಷಧ.`,
                  hi: `${heroFirstName}, ${moonHouse}वें भाव (${moonSign}) में चंद्र-राहु के कारण मन तेज़ी से सोचता है; ${dominantElName} को शांत विराम चाहिए।`,
                  mr: `${heroFirstName}, ${moonHouse}व्या भावात (${moonSign}) चंद्र-राहू असल्यामुळे मन वेगाने विचार करते; ${dominantElName} साठी शांत विराम उपयुक्त ठरतो.`,
                  ta: `${heroFirstName}, ${moonHouse}ம் வீட்டில் (${moonSign}) சந்திரன்-ராகு உள்ளதால் மனம் வேகமாகச் சிந்திக்கும்; அமைதியான இடைவேளையே சிறந்த பலம்.`,
                  te: `${heroFirstName}, ${moonHouse}వ ఇంట్లో (${moonSign}) చంద్ర-రాహు కలయిక వల్ల ఆలోచనలు వేగంగా ఉంటాయి; ప్రశాంత విరామం స్పష్టతనిస్తుంది.`,
                  ml: `${heroFirstName}, ${moonHouse}-ആം ഭാവത്തിൽ (${moonSign}) ചന്ദ്രൻ-രാഹു ചേരുന്നതിനാൽ ചിന്തകൾ വേഗത്തിലാകും; ശാന്തമായ വിശ്രമം വ്യക്തത നൽകും.`,
                  en: `${heroFirstName}, Moon and Rahu together in house ${moonHouse} (${moonSign}) fuel fierce intuition—quiet evening pauses calm overthinking.`,
                },
                safeLang
              )
            : pick7(
                {
                  kn: `${heroFirstName}, ನಿನ್ನ ಜನ್ಮ ಚಂದ್ರ ${moonHouse}ನೇ ಮನೆಯಲ್ಲಿ (${moonSign}) ಇದ್ದು, ${dominantElName} ಪ್ರಧಾನವಾಗಿರುವುದರಿಂದ ಸಮತೋಲಿತ ದಿನಚರಿಯೇ ನಿನ್ನ ಶಕ್ತಿ.`,
                  hi: `${heroFirstName}, आपका जन्म चंद्र ${moonHouse}वें भाव (${moonSign}) में है और ${dominantElName} प्रमुख है; संतुलित दिनचर्या ही आपकी असली ताकत है।`,
                  mr: `${heroFirstName}, तुमचा जन्म चंद्र ${moonHouse}व्या भावात (${moonSign}) असून ${dominantElName} प्रमुख आहे; संतुलित दिनचर्या हीच खरी शक्ती आहे.`,
                  ta: `${heroFirstName}, உங்கள் ஜென்ம சந்திரன் ${moonHouse}ம் வீட்டில் (${moonSign}) உள்ளார்; ${dominantElName} சமநிலை மனத்தெளிவைத் தரும்.`,
                  te: `${heroFirstName}, మీ జన్మ చంద్రుడు ${moonHouse}వ ఇంట్లో (${moonSign}) ఉన్నాడు; ${dominantElName} సమతుల్యత మీ బలం.`,
                  ml: `${heroFirstName}, നിങ്ങളുടെ ജന്മ ചന്ദ്രൻ ${moonHouse}-ആം ഭാവത്തിലാണ് (${moonSign}); ${dominantElName} സന്തുലനം മനഃശാന്തി നൽകും.`,
                  en: `${heroFirstName}, natal Moon sits in house ${moonHouse} (${moonSign}) with ${dominantElName} dominant—steady daily rhythm sharpens clarity.`,
                },
                safeLang
              );
        case 4:
          return pick7(
            {
              kn: `${heroFirstName}, ಲಗ್ನಾಧಿಪತಿ ${lagnaLordName} ${lagnaLordHouse}ನೇ ಮನೆ (${lagnaLordSign}) ಮತ್ತು ${stelliumText} ನಿನ್ನ ಸಹಜ ಪ್ರತಿಭೆಯನ್ನು ತೋರಿಸುತ್ತವೆ.`,
              hi: `${heroFirstName}, लग्न स्वामी ${lagnaLordName} ${lagnaLordHouse}वें भाव (${lagnaLordSign}) में और ${stelliumText} आपकी वास्तविक क्षमता दर्शाते हैं।`,
              mr: `${heroFirstName}, लग्न स्वामी ${lagnaLordName} ${lagnaLordHouse}व्या भावात (${lagnaLordSign}) व ${stelliumText} तुमची खरी ताकद दाखवतात.`,
              ta: `${heroFirstName}, லக்ன அதிபதி ${lagnaLordName} ${lagnaLordHouse}ம் வீட்டில் (${lagnaLordSign}) இருப்பதும் ${stelliumText} என்பதும் உங்கள் பலத்தைக் காட்டுகின்றன.`,
              te: `${heroFirstName}, లగ్నాధిపతి ${lagnaLordName} ${lagnaLordHouse}వ ఇంట్లో (${lagnaLordSign}) ఉండటం, ${stelliumText} మీ సహజ బలాన్ని చూపిస్తాయి.`,
              ml: `${heroFirstName}, ലഗ്നാധിപൻ ${lagnaLordName} ${lagnaLordHouse}-ആം ഭാവത്തിലും (${lagnaLordSign}) ${stelliumText} എന്നതും നിങ്ങളുടെ കഴിവ് കാണിക്കുന്നു.`,
              en: `${heroFirstName}, Lagna Lord ${lagnaLordName} sits in house ${lagnaLordHouse} (${lagnaLordSign}), echoed by ${stelliumText}.`,
            },
            safeLang
          );
        case 5:
          return pick7(
            {
              kn: `${heroFirstName}, ನಿನ್ನ ಲಗ್ನದ ಯೋಗಕಾರಕ ${yogakarakaName} ${yogakarakaHouse}ನೇ ಮನೆಯಲ್ಲಿ (${yogakarakaSign}) ಇದ್ದು, ನಿಧಾನವಾದರೂ ಭದ್ರ ಸ್ಥಿರತೆಯನ್ನು ಕಟ್ಟುತ್ತದೆ.`,
              hi: `${heroFirstName}, आपके लग्न के योगकारक ${yogakarakaName} ${yogakarakaHouse}वें भाव (${yogakarakaSign}) में हैं—यही दीर्घकालिक स्थिरता बनाते हैं।`,
              mr: `${heroFirstName}, तुमच्या लग्नाचे योगकारक ${yogakarakaName} ${yogakarakaHouse}व्या भावात (${yogakarakaSign}) असून ते भक्कम स्थिरता देतात.`,
              ta: `${heroFirstName}, உங்கள் யோககாரகர் ${yogakarakaName} ${yogakarakaHouse}ம் வீட்டில் (${yogakarakaSign}) இருந்து நீடித்த நிலைத்தன்மையை உருவாக்குகிறார்.`,
              te: `${heroFirstName}, మీ యోగకారకుడు ${yogakarakaName} ${yogakarakaHouse}వ ఇంట్లో (${yogakarakaSign}) ఉండి దీర్ఘకాలిక స్థిరత్వాన్ని నిర్మిస్తాడు.`,
              ml: `${heroFirstName}, നിങ്ങളുടെ യോഗകാരകനായ ${yogakarakaName} ${yogakarakaHouse}-ആം ഭാവത്തിൽ (${yogakarakaSign}) നിന്ന് ദീർഘകാല സ്ഥിരത നൽകുന്നു.`,
              en: `${heroFirstName}, Yogakaraka ${yogakarakaName} in house ${yogakarakaHouse} (${yogakarakaSign}) builds lasting foundation through steady craft.`,
            },
            safeLang
          );
        case 6:
          return pick7(
            {
              kn: `${heroFirstName}, ${hasDetectedYoga ? `"${firstYoga}" ಯೋಗದ` : `${yogi} ಯೋಗಿ ಗ್ರಹದ`} ಶುಭ ಬಲವು ಪ್ರಾಮಾಣಿಕ ಮಾತುಕತೆ ಮತ್ತು ತಾಳ್ಮೆಯಿಂದ ಬಾಂಧವ್ಯವನ್ನು ಗಟ್ಟಿಗೊಳಿಸುತ್ತದೆ.`,
              hi: `${heroFirstName}, ${hasDetectedYoga ? `"${firstYoga}" योग` : `योगी ग्रह ${yogi}`} का बल धैर्यपूर्ण संवाद से रिश्तों को अधिक मधुर बनाता है।`,
              mr: `${heroFirstName}, ${hasDetectedYoga ? `"${firstYoga}" योग` : `योगी ग्रह ${yogi}`} ची शक्ती शांत संवादाने नाती अधिक घट्ट करते.`,
              ta: `${heroFirstName}, ${hasDetectedYoga ? `"${firstYoga}" யோகம்` : `யோகி கிரகம் ${yogi}`} அன்பான உரையாடலால் உறவுகளை வலுப்படுத்துகிறது.`,
              te: `${heroFirstName}, ${hasDetectedYoga ? `"${firstYoga}" యోగం` : `యోగి గ్రహం ${yogi}`} బలం సహనమైన మాటలతో బంధాలను బలపరుస్తుంది.`,
              ml: `${heroFirstName}, ${hasDetectedYoga ? `"${firstYoga}" യോഗം` : `യോഗി ഗ്രഹമായ ${yogi}`} സ്നേഹപൂർവ്വമായ സംഭാഷണത്തിലൂടെ ബന്ധങ്ങൾ ശക്തിപ്പെടുത്തും.`,
              en: `${heroFirstName}, ${hasDetectedYoga ? `${firstYoga}` : `${yogi} Yogi grace`} shines brightest through patient listening and warm trust.`,
            },
            safeLang
          );
        case 7:
          return hasDetectedDosha
            ? pick7(
                {
                  kn: `${heroFirstName}, ಜಾತಕದಲ್ಲಿ ${firstDosha} ಕಂಡರೂ ಭಯ ಬೇಡ—ಅದು ಸರಳ ಶಿಸ್ತು ಮತ್ತು ${firstDoshaRemedy} ಸಂಕಲ್ಪದಿಂದ ಶಾಂತವಾಗುವ ಪರೀಕ್ಷೆ ಮಾತ್ರ!`,
                  hi: `${heroFirstName}, कुंडली में ${firstDosha} दिखने से डरें नहीं—सरल नियम और ${firstDoshaRemedy} से यह संतुलित रहता है।`,
                  mr: `${heroFirstName}, कुंडलीत ${firstDosha} दिसल्यास घाबरू नका—सोप्या शिस्तीने आणि ${firstDoshaRemedy} ने ते शांत होते.`,
                  ta: `${heroFirstName}, ஜாதகத்தில் ${firstDosha} இருந்தாலும் பயம் வேண்டாம்—எளிய ஒழுக்கமும் ${firstDoshaRemedy} வழிபாடும் அதைச் சமநிலைப்படுத்தும்.`,
                  te: `${heroFirstName}, కుండలిలో ${firstDosha} ఉన్నా భయపడవద్దు—సాధారణ క్రమశిక్షణ మరియు ${firstDoshaRemedy} తో అది శాంతిస్తుంది.`,
                  ml: `${heroFirstName}, ജാതകത്തിൽ ${firstDosha} ഉണ്ടെങ്കിലും ഭയം വേണ്ട—ലളിതമായ ചിട്ടയും ${firstDoshaRemedy} ശീലവും അതിനെ ശാന്തമാക്കും.`,
                  en: `${heroFirstName}, ${firstDosha} is never a curse—calm habits paired with ${firstDoshaRemedy} turn pressure into poise.`,
                },
                safeLang
              )
            : pick7(
                {
                  kn: `${heroFirstName}, ನಿನ್ನ ಕುಂಡಲಿಯಲ್ಲಿ ಪ್ರಮುಖ ದೋಷ ಒತ್ತಡವಿಲ್ಲ; ${shaniTransitPhrase} ಸಮಯದಲ್ಲಿ ಶಾಂತ ಶಿಸ್ತು ಸಾಕು.`,
                  hi: `${heroFirstName}, आपकी कुंडली में कोई भारी दोष नहीं है; ${shaniTransitPhrase} के समय शांत अनुशासन पर्याप्त है।`,
                  mr: `${heroFirstName}, तुमच्या कुंडलीत कोणताही मोठा दोष नाही; ${shaniTransitPhrase} काळात शांत शिस्त पुरेशी आहे.`,
                  ta: `${heroFirstName}, உங்கள் ஜாதகத்தில் பெரிய தோஷ அழுத்தம் இல்லை; ${shaniTransitPhrase} காலத்தில் நிதானமான ஒழுக்கமே போதும்.`,
                  te: `${heroFirstName}, మీ కుండలిలో పెద్ద దోష ఒత్తిడి లేదు; ${shaniTransitPhrase} సమయంలో ప్రశాంత క్రమశిక్షణ చాలు.`,
                  ml: `${heroFirstName}, നിങ്ങളുടെ ജാതകത്തിൽ വലിയ ദോഷഭാരമില്ല; ${shaniTransitPhrase} കാലത്ത് ശാന്തമായ ചിട്ട മതി.`,
                  en: `${heroFirstName}, your chart carries no heavy dosha burden—steady discipline during ${shaniTransitPhrase} keeps balance bright.`,
                },
                safeLang
              );
        case 8:
          return pick7(
            {
              kn: `${heroFirstName}, ${spanLabel}ರ ಅವಧಿಯಲ್ಲಿ ${peakYrLabel} (${peakScoreLabel}%) ಶಿಖರ ವರ್ಷವಾಗಿದೆ—ಪ್ರತಿ ವರ್ಷದ ದಶಾ ಲಯ ಬೇರೆಬೇರೆಯಾಗಿದೆ!`,
              hi: `${heroFirstName}, ${spanLabel} के बीच ${peakYrLabel} (${peakScoreLabel}%) आपका सबसे प्रबल वर्ष है—हर वर्ष की दशा लय अलग है।`,
              mr: `${heroFirstName}, ${spanLabel} दरम्यान ${peakYrLabel} (${peakScoreLabel}%) हे तुमचे सर्वाधिक प्रबळ वर्ष आहे.`,
              ta: `${heroFirstName}, ${spanLabel} காலத்தில் ${peakYrLabel} (${peakScoreLabel}%) மிகச்சிறந்த வளர்ச்சி ஆண்டாகும்—ஒவ்வொரு ஆண்டும் தனித்துவமானது.`,
              te: `${heroFirstName}, ${spanLabel} మధ్య ${peakYrLabel} (${peakScoreLabel}%) అత్యుత్తమ పురోగతి సంవత్సరం—ప్రతి ఏడాది వేర్వేరు లయ కలిగి ఉంటుంది.`,
              ml: `${heroFirstName}, ${spanLabel} കാലയളവിൽ ${peakYrLabel} (${peakScoreLabel}%) ഏറ്റവും മികച്ച വർഷമാണ്—ഓരോ വർഷവും വ്യത്യസ്തമാണ്.`,
              en: `${heroFirstName}, across ${spanLabel}, ${peakYrLabel} (${peakScoreLabel}%) stands out as your strongest surge while ${cautionYrLabel} favors steady patience.`,
            },
            safeLang
          );
        case 9:
          return pick7(
            {
              kn: `${heroFirstName}, ನಿತ್ಯ ಶಿಸ್ತು, ${nakTree} ವೃಕ್ಷದ ಸ್ಮರಣೆ ಹಾಗೂ ${primaryKshetra} ಶಾಂತ ಸಂಕಲ್ಪ ಸೇರಿದರೆ ಮನಃಶಾಂತಿ ದುಪ್ಪಟ್ಟಾಗುತ್ತದೆ.`,
              hi: `${heroFirstName}, नियमित दिनचर्या, ${nakTree} स्मरण और ${primaryKshetra} के शांत संकल्प से मानसिक शांति दोगुनी होती है।`,
              mr: `${heroFirstName}, नियमित शिस्त, ${nakTree} स्मरण आणि ${primaryKshetra} चा शांत संकल्प मनाला दुप्पट शांती देतो.`,
              ta: `${heroFirstName}, தினசரி ஒழுக்கம், ${nakTree} நினைவு மற்றும் ${primaryKshetra} அமைதிச் சங்கல்பம் மன அமைதியை இரட்டிப்பாக்கும்.`,
              te: `${heroFirstName}, నిత్య క్రమశిక్షణ, ${nakTree} స్మరణ మరియు ${primaryKshetra} శాంత సంకల్పం మనశ్శాంతిని పెంచుతాయి.`,
              ml: `${heroFirstName}, ദിനചര്യ, ${nakTree} സ്മരണ, ${primaryKshetra} സങ്കൽപം എന്നിവ മനഃശാന്തി ഇരട്ടിയാക്കും.`,
              en: `${heroFirstName}, daily rhythm paired peacefully with ${nakTree} reverence and ${primaryKshetra} gratitude anchors serenity.`,
            },
            safeLang
          );
        default:
          return pick7(
            {
              kn: `${heroFirstName}, ${yogi} ನಿನ್ನ ಯೋಗಿ ಗ್ರಹ, ${luckyColor} ಶುಭ ಬಣ್ಣ ಮತ್ತು ${luckyDir} ಶುಭ ದಿಕ್ಕು—ಭಯಮುಕ್ತ ಶಾಂತ ಮನಸ್ಸೇ ನಿನ್ನ ಅಜೇಯ ಕವಚ!`,
              hi: `${heroFirstName}, ${yogi} आपका योगी ग्रह, ${luckyColor} शुभ रंग और ${luckyDir} शुभ दिशा है—शांत आत्मविश्वास ही आपका कवच है।`,
              mr: `${heroFirstName}, ${yogi} तुमचा योगी ग्रह, ${luckyColor} शुभ रंग व ${luckyDir} शुभ दिशा आहे—शांत आत्मविश्वास हेच खरे कवच.`,
              ta: `${heroFirstName}, ${yogi} உங்கள் யோகி கிரகம், ${luckyColor} சுப நிறம், ${luckyDir} சுப திசை—அமைதியான தன்னம்பிக்கையே உங்கள் கவசம்.`,
              te: `${heroFirstName}, ${yogi} మీ యోగి గ్రహం, ${luckyColor} శుభ రంగు, ${luckyDir} శుభ దిశ—నిశ్చల ఆత్మవిశ్వాసమే మీ కవచం.`,
              ml: `${heroFirstName}, ${yogi} നിങ്ങളുടെ യോഗി ഗ്രഹം, ${luckyColor} ശുഭനിറം, ${luckyDir} ശുഭദിശ—ശാന്തമായ ആത്മവിശ്വാസമാണ് നിങ്ങളുടെ കവചം.`,
              en: `${heroFirstName}, with ${yogi} as your Yogi Planet (${luckyColor}, ${luckyDir}), calm daily consistency becomes your unshakable shield.`,
            },
            safeLang
          );
      }
    };
    const revelationDialoguePageA = clampSentence(dynamicExplanationForChapter(), 180);

    const reactionsByMod = pick7(
      {
        kn: [
          `ಈಗ ಅರ್ಥವಾಯಿತು—${maha}-${bhukti} ಒತ್ತಡ ತಡೆಯಲ್ಲ, ನನ್ನ ಸ್ಥಿರತೆಗೆ ಸಿಗುತ್ತಿರುವ ಶಿಸ್ತಿನ ತಯಾರಿ!`,
          `ಗೋಚಾರ ಎನ್ನುವುದು ಹವಾಮಾನದಂತೆ—ಯಾವಾಗ ತಾಳ್ಮೆ, ಯಾವಾಗ ವೇಗ ಎಂಬುದು ಸ್ಪಷ್ಟವಾಯಿತು!`,
          `${lagna} ಲಗ್ನ ಮತ್ತು ${nakshatra}ದ ಗುಣ ನನ್ನದೇ ಜೀವನದ ಕನ್ನಡಿಯಂತೆ ಕಾಣುತ್ತಿದೆ!`,
          `${dominantElName}ಕ್ಕೆ ಶಾಂತ ವಿರಾಮ ಸಿಕ್ಕಾಗ ನನ್ನ ಆಲೋಚನೆಗಳು ಎಷ್ಟು ಸ್ಪಷ್ಟವಾಗುತ್ತವೆ!`,
          `${lagnaLordName} ಬಲವನ್ನು ನಿತ್ಯದ ಶಿಸ್ತಿನಿಂದ ದುಡಿಸಿಕೊಳ್ಳಲು ಈಗ ದಾರಿ ಸಿಕ್ಕಿತು!`,
          `ಯೋಗಕಾರಕ ${yogakarakaName} ನಿಧಾನವಾದರೂ ಭದ್ರ ಅಡಿಪಾಯ ಕಟ್ಟುತ್ತದೆಂದು ತಿಳಿದು ನಿರಾಳವಾಯಿತು!`,
          `ತಾಳ್ಮೆಯ ಮಾತುಕತೆಯೇ ಬಾಂಧವ್ಯ ಮತ್ತು ನೆಮ್ಮದಿಯನ್ನು ಕಾಯುತ್ತದೆ ಎಂಬುದು ನಿಜ!`,
          `ಭಯವಲ್ಲ, ತಿಳಿವಳಿಕೆ ಮತ್ತು ಶಿಸ್ತೇ ನಿಜವಾದ ರಕ್ಷಾ ಕವಚವೆಂದು ಈಗ ಖಚಿತವಾಯಿತು!`,
          `${spanLabel}ರ ಪ್ರತಿಯೊಂದು ವರ್ಷದ ವಿಭಿನ್ನ ಲಯ ಕಂಡಾಗ ಭವಿಷ್ಯದ ಬಗ್ಗೆ ಭರವಸೆ ಮೂಡಿತು!`,
          `ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದ ಪಾಲಿಸಬಹುದಾದ ಈ ಸಣ್ಣ ಶಿಸ್ತು ಇಡೀ ದಿನದ ನೆಮ್ಮದಿಯನ್ನು ಬದಲಿಸುತ್ತದೆ!`,
          `ಯೋಗಿ ಗ್ರಹ ${yogi}ಯ ಬಲ ಮತ್ತು ಶಾಂತ ದಿನಚರಿಯೊಂದಿಗೆ ಮುನ್ನಡೆಯಲು ಸಿದ್ಧನಾಗಿದ್ದೇನೆ!`,
        ],
        hi: [
          `अब साफ़ समझ आया—${maha}-${bhukti} का समय बाधा नहीं, मजबूत नींव की तैयारी है!`,
          `गोचर को मौसम की तरह समझकर चलना कितना आसान और भरोसेमंद लगता है!`,
          `${lagna} लग्न और ${nakshatra} का स्वभाव मेरी अपनी कहानी का आईना लगता है!`,
          `${dominantElName} को थोड़ा शांत विराम देने से सोच कितनी स्पष्ट हो जाती है!`,
          `${lagnaLordName} की शक्ति को नियमित अभ्यास से जोड़ने की राह मिल गई!`,
          `योगकारक ${yogakarakaName} धीरे-धीरे पक्की स्थिरता देता है—यह जानकर राहत मिली!`,
          `धैर्य से सुनने और बोलने से रिश्तों में कितनी मिठास आ जाती है!`,
          `डर नहीं, बल्कि समझ और सादा अनुशासन ही सच्चा कवच है!`,
          `${spanLabel} के हर साल का अलग संकेत देखकर मन में नया विश्वास जगा!`,
          `कल सुबह से शुरू होने वाली यह छोटी सी आदत पूरा दिन शांत बना देगी!`,
          `योगी ग्रह ${yogi} के सहयोग और शांत दिनचर्या से हर कदम साफ़ दिखता है!`,
        ],
        mr: [
          `आता स्पष्ट समजले—${maha}-${bhukti} काळ अडथळा नाही, भक्कम पायाभरणीची वेळ आहे!`,
          `गोचर हवामानाप्रमाणे समजल्याने प्रत्येक निर्णय अधिक शांत वाटतो!`,
          `${lagna} लग्न आणि ${nakshatra} यांचे वर्णन अगदी माझ्या स्वभावासारखे आहे!`,
          `${dominantElName} ला शांत विराम दिल्यावर विचार किती स्पष्ट होतात!`,
          `${lagnaLordName} च्या बळाला रोजच्या शिस्तीची जोड द्यायचा मार्ग सापडला!`,
          `योगकारक ${yogakarakaName} हळूहळू पण भक्कम स्थिरता देतो याचा दिलासा मिळाला!`,
          `शांत संवादाने नातेसंबंध आणि मनाची शांतता दोन्ही टिकतात!`,
          `भीती नव्हे तर समजूत आणि शिस्त हेच खरे संरक्षण आहे!`,
          `${spanLabel} मधील प्रत्येक वर्षाचा वेगळा अर्थ कळल्याने आत्मविश्वास वाढला!`,
          `उद्या सकाळपासून ही छोटी सवय पाळणे किती सोपे आणि परिणामकारक आहे!`,
          `योगी ग्रह ${yogi} च्या बळावर शांतपणे पुढे जायला मी तयार आहे!`,
        ],
        ta: [
          `இப்போது தெளிவாகப் புரிந்தது—${maha}-${bhukti} காலம் தடை அல்ல, உறுதியான பயிற்சி!`,
          `கோசாரத்தைக் காலநிலை போலப் பார்ப்பது மனத்திற்குப் பெரிய நிம்மதி தருகிறது!`,
          `${lagna} லக்னம் மற்றும் ${nakshatra} குணம் என் வாழ்வைப் பிரதிபலிக்கிறது!`,
          `${dominantElName} அமைதி பெறும் போது சிந்தனைகள் தெளிவாகின்றன!`,
          `${lagnaLordName} பலத்தைத் தினசரி ஒழுக்கத்தால் உயர்த்த வழி தெரிந்தது!`,
          `யோககாரகர் ${yogakarakaName} நீடித்த அடித்தளம் அமைக்கிறார் என்பது நிம்மதியளிக்கிறது!`,
          `பொறுமையான உரையாடலே உறவுகளையும் மன அமைதியையும் காக்கிறது!`,
          `பயமல்ல, தெளிவான ஒழுக்கமே உண்மையான கவசம் என்று புரிந்தது!`,
          `${spanLabel} காலத்தின் ஒவ்வொரு ஆண்டும் தனித்தனி வழிகாட்டியாக உள்ளது!`,
          `நாளை காலை முதல் இந்தச் சிறிய பழக்கம் என் நாளை மாற்றும்!`,
          `யோகி கிரகம் ${yogi} துணையுடன் நம்பிக்கையாக முன்செல்வேன்!`,
        ],
        te: [
          `ఇప్పుడు స్పష్టమైంది—${maha}-${bhukti} కాలం అడ్డంకి కాదు, బలమైన పునాది శిక్షణ!`,
          `గోచారాన్ని వాతావరణంలా అర్థం చేసుకోవడం చాలా ధైర్యాన్నిచ్చింది!`,
          `${lagna} లగ్నం, ${nakshatra} గుణాలు నా జీవితానికి అద్దంలా అనిపిస్తున్నాయి!`,
          `${dominantElName} కు ప్రశాంత విరామం దొరికితే ఆలోచనలు స్పష్టమవుతాయి!`,
          `${lagnaLordName} బలాన్ని రోజువారీ క్రమశిక్షణతో పెంచుకునే మార్గం దొరికింది!`,
          `యోగకారకుడు ${yogakarakaName} నిలకడైన స్థిరత్వాన్ని ఇస్తాడని తెలిసి ఊరటగా ఉంది!`,
          `ఓపికగా మాట్లాడితే బంధాలూ మనశ్శాంతీ రెండూ బలపడతాయి!`,
          `భయం కాదు, అవగాహన మరియు క్రమశిక్షణే నిజమైన కవచం!`,
          `${spanLabel} లోని ప్రతి ఏడాది భిన్నమైన ప్రణాళికతో ఉండటం ఎంతో స్పష్టంగా ఉంది!`,
          `రేపు ఉదయం నుంచి ఈ చిన్న అలవాటు నా రోజును ప్రశాంతంగా మారుస్తుంది!`,
          `యోగి గ్రహం ${yogi} బలంతో ఆత్మవిశ్వాసంతో ముందుకు వెళతాను!`,
        ],
        ml: [
          `ഇപ്പോൾ വ്യക്തമായി—${maha}-${bhukti} കാലം തടസ്സമല്ല, കരുത്തുറ്റ അടിത്തറയാണ്!`,
          `ഗോചരത്തെ കാലാവസ്ഥ പോലെ കാണുന്നത് വലിയ ആത്മവിശ്വാസം നൽകുന്നു!`,
          `${lagna} ലഗ്നവും ${nakshatra} സ്വഭാവവും എന്റെ ജീവിതത്തിന്റെ കണ്ണാടിയാണ്!`,
          `${dominantElName} ശാന്തമാകുമ്പോൾ ചിന്തകൾ തെളിച്ചമുള്ളതാകും!`,
          `${lagnaLordName} ബലത്തെ ദൈനംദിന ചിട്ടയിലൂടെ വളർത്താൻ വഴി കണ്ടു!`,
          `യോഗകാരകനായ ${yogakarakaName} ഉറച്ച സ്ഥിരത നൽകുമെന്ന് അറിഞ്ഞ് സമാധാനമായി!`,
          `ശാന്തമായ സംഭാഷണം ബന്ധങ്ങളെയും മനഃശാന്തിയെയും കാക്കും!`,
          `ഭയമല്ല, അറിവും ചിട്ടയുമാണ് യഥാർത്ഥ കവചം!`,
          `${spanLabel} കാലത്തെ ഓരോ വർഷത്തിനും വ്യക്തമായ ദിശയുണ്ട്!`,
          `നാളെ രാവിലെ മുതൽ ഈ ചെറിയ ശീലം തുടങ്ങാൻ എളുപ്പമാണ്!`,
          `യോഗി ഗ്രഹമായ ${yogi}-യുടെ കരുത്തിൽ ഞാൻ ശാന്തമായി മുന്നോട്ട് പോകും!`,
        ],
        en: [
          `So this ${maha}-${bhukti} phase isn't blocking me—it's pressure-testing my foundations cleanly!`,
          `Reading Gochara like weather patterns replaces guesswork with calm weekly choices!`,
          `Seeing ${lagna} Lagna paired with ${nakshatra} feels like a true mirror of my instincts!`,
          `Giving ${dominantElName} quiet pauses turns restless thoughts into sharp clarity!`,
          `Aligning daily rhythm with ${lagnaLordName} (house ${lagnaLordHouse}) turns effort into steady reward!`,
          `Knowing Yogakaraka ${yogakarakaName} builds durable ground replaces haste with calm poise!`,
          `Warm, unhurried listening protects trust at home better than any shortcut!`,
          `Understanding instead of fear—steady discipline is the strongest shield of all!`,
          `Seeing distinct yearly phases across ${spanLabel} turns the horizon into a real playbook!`,
          `One concrete habit tomorrow morning paired with gratitude feels totally sustainable!`,
          `Armed with ${yogi} clarity and calm routine, I step forward without fear!`,
        ],
      },
      safeLang
    );
    const heroTwistReactionPageA = clampSentence(reactionsByMod[(chNum - 1) % reactionsByMod.length]!, 170);

    const stageCue = inkDir?.stageBeatNote || chTitle;
    const pageABridgeCaption = clampSentence(
      pick7(
        {
          kn: `${chTitle}: ಕಾರಣ ತಿಳಿದ ಮೇಲೆ ಈಗ ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದಲೇ ಮಾಡಬೇಕಾದ ಕಾರ್ಯರೂಪದ ನಿಯಮ...`,
          hi: `${chTitle}: मूल कारण स्पष्ट होने के बाद अब कल सुबह से अपनाने योग्य ठोस नियम...`,
          mr: `${chTitle}: कारण समजल्यावर आता उद्या सकाळपासून अंगीकारण्याचा सोपा नियम...`,
          ta: `${chTitle}: காரணம் புரிந்த பிறகு, நாளை காலை முதல் கடைப்பிடிக்க வேண்டிய எளிய வழி...`,
          te: `${chTitle}: కారణం తెలిసిన తర్వాత రేపు ఉదయం నుంచి పాటించాల్సిన ఆచరణ సూత్రం...`,
          ml: `${chTitle}: കാരണം മനസ്സിലായ ശേഷം നാളെ രാവിലെ മുതൽ തുടങ്ങേണ്ട പ്രായോഗിക ശീലം...`,
          en: `${chTitle}: Understanding the chart root unlocks tomorrow morning's concrete shift.`,
        },
        safeLang
      ) || stageCue,
      115
    );

    const followUpQuestionPageB = clampSentence(
      pick7(
        {
          kn: `${chTitle}: ನಾಳೆ ಬೆಳಿಗ್ಗೆಯಿಂದ ನಾನು ಪಾಲಿಸಬೇಕಾದ ನಿಖರ ಅಭ್ಯಾಸ ಯಾವುದು ಗುರೂಜಿ?`,
          hi: `${chTitle}: गुरुजी, कल सुबह से शुरू करने वाला सबसे सटीक अभ्यास कौन-सा है?`,
          mr: `${chTitle}: गुरुजी, उद्या सकाळपासून कोणती अचूक सवय सुरू करावी?`,
          ta: `${chTitle}: குருஜி, நாளை காலை முதல் தொடங்க வேண்டிய எளிய பழக்கம் எது?`,
          te: `${chTitle}: గురూజీ, రేపు ఉదయం నుంచి పాటించాల్సిన ఖచ్చితమైన అలవాటు ఏది?`,
          ml: `${chTitle}: ഗുരുജി, നാളെ രാവിലെ മുതൽ തുടങ്ങേണ്ട ഏറ്റവും മികച്ച ശീലം എന്താണ്?`,
          en: `${chTitle}: Guruji, what exact real-world habit should start tomorrow morning?`,
        },
        safeLang
      ),
      110
    );

    const parableTitlePageB = clampSentence(chTitle, 42);
    const parableNarrationPageB = clampSentence(parableFull, 120);
    const parableDialoguePageB = clampSentence(
      pick7(
        {
          kn: `${chTitle}: ${guruTransitName} (${guruTransitSign}) ಬಲ ಹಾಗೂ ${nakTree} ಸಂಕಲ್ಪ ನಿನ್ನ ಏಕಾಗ್ರತೆ ಕಾಯುತ್ತವೆ.`,
          hi: `${chTitle}: ${guruTransitName} (${guruTransitSign}) का सहयोग और ${nakTree} का स्मरण एकाग्रता बढ़ाते हैं।`,
          mr: `${chTitle}: ${guruTransitName} (${guruTransitSign}) चे सहकार्य आणि ${nakTree} स्मरण एकाग्रता वाढवते.`,
          ta: `${chTitle}: ${guruTransitName} (${guruTransitSign}) பலமும் ${nakTree} நினைவும் கவனத்தைக் காக்கும்.`,
          te: `${chTitle}: ${guruTransitName} (${guruTransitSign}) బలం, ${nakTree} స్మరణ ఏకాగ్రతను కాపాడతాయి.`,
          ml: `${chTitle}: ${guruTransitName} (${guruTransitSign}) ബലവും ${nakTree} സ്മരണയും ഏകാഗ്രത നൽകും.`,
          en: `${chTitle}: ${guruTransitName} (${guruTransitSign}) guidance paired with ${yogi} focus turns patience into leverage.`,
        },
        safeLang
      ),
      115
    );

    const actionStepCaptionPageB = clampSentence(
      pick7(
        {
          kn: `ಕಾರ್ಯರೂಪದ ದಿಕ್ಕು (${yrLabelNative} • ${yrScoreNative}%): ಸಣ್ಣ ದೈನಂದಿನ ಶಿಸ್ತು ದೀರ್ಘ ನೆಮ್ಮದಿ ತರುತ್ತದೆ.`,
          hi: `आचरण दिशा (${yrLabelNative} • ${yrScoreNative}%): छोटा नियमित अनुशासन स्थायी शांति लाता है।`,
          mr: `कृती दिशा (${yrLabelNative} • ${yrScoreNative}%): लहान नियमित शिस्त कायम शांतता देते.`,
          ta: `செயல் திசை (${yrLabelNative} • ${yrScoreNative}%): சிறிய தினசரி ஒழுக்கம் நிலையான அமைதியைத் தரும்.`,
          te: `ఆచరణ దిశ (${yrLabelNative} • ${yrScoreNative}%): చిన్న రోజువారీ క్రమశిక్షణ శాశ్వత శాంతినిస్తుంది.`,
          ml: `കർമ്മദിശ (${yrLabelNative} • ${yrScoreNative}%): ചെറിയ ദിനചര്യകൾ ശാശ്വത സമാധാനം നൽകും.`,
          en: `Action Strategy (${yrLabelNative} • ${yrScoreNative}%): Steady morning discipline creates lasting calm.`,
        },
        safeLang
      ),
      115
    );

    const mantraForAction =
      chNum === totalChapters || chNum >= 17 ? astrology.analysis.dailyMantra : luckyDay;
    const actionStepDialoguePageB = clampSentence(
      pick7(
        {
          kn: `${heroFirstName} (${chTitle}): ${dailyHabitTip} ಜೊತೆಗೆ "${mantraForAction}" ಶಾಂತ ಸಂಕಲ್ಪವಿರಲಿ.`,
          hi: `${heroFirstName} (${chTitle}): ${dailyHabitTip} साथ में "${mantraForAction}" का शांत स्मरण रखें।`,
          mr: `${heroFirstName} (${chTitle}): ${dailyHabitTip} सोबत "${mantraForAction}" चे शांत स्मरण असू द्या.`,
          ta: `${heroFirstName} (${chTitle}): ${dailyHabitTip} உடன் "${mantraForAction}" அமைதி உறுதியைக் கொள்ளுங்கள்.`,
          te: `${heroFirstName} (${chTitle}): ${dailyHabitTip} తో పాటు "${mantraForAction}" శాంత సంకల్పం ఉంచండి.`,
          ml: `${heroFirstName} (${chTitle}): ${dailyHabitTip} ഒപ്പം "${mantraForAction}" ശാന്തമായ സങ്കൽപം വയ്ക്കൂ.`,
          en: `${heroFirstName} (${chTitle}): ${dailyHabitTip} Anchor it calmly with ${mantraForAction} reflection.`,
        },
        safeLang
      ),
      180
    );

    const empoweredTakeawayPageB = clampSentence(
      pick7(
        {
          kn: `${chTitle}: ನಾಳೆಯಿಂದಲೇ ${luckyDay} ಸಂಕಲ್ಪ ಹಾಗೂ ಸ್ಪಷ್ಟ ದಿನಚರಿಯೊಂದಿಗೆ ಭಯವಿಲ್ಲದೆ ಮುನ್ನಡೆಯುತ್ತೇನೆ!`,
          hi: `${chTitle}: कल सुबह से ही स्पष्ट दिनचर्या और ${luckyDay} के शांत संकल्प से आगे बढ़ूँगा!`,
          mr: `${chTitle}: उद्यापासून स्पष्ट दिनचर्या आणि ${luckyDay} च्या संकल्पाने निर्भयपणे पुढे जाईन!`,
          ta: `${chTitle}: நாளை முதல் தெளிவான பழக்கமும் ${luckyDay} அமைதியும் என்னை வழிநடத்தும்!`,
          te: `${chTitle}: రేపటి నుంచే స్పష్టమైన అలవాట్లు, ${luckyDay} సంకల్పంతో ధైర్యంగా ముందుకు వెళతాను!`,
          ml: `${chTitle}: നാളെ മുതൽ വ്യക്തമായ ചിട്ടയോടും ${luckyDay} സങ്കൽപത്തോടും മുന്നേറും!`,
          en: `${chTitle}: My tomorrow-morning habit and calm ${luckyDay} anchor replace worry with focus!`,
        },
        safeLang
      ),
      115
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
              kn: `ಪುಟ ${nDigits(finalPageNum, "kn")}ರ ಪಾಕೆಟ್ ಯೋಗಿ ಕವಚ ಸದಾ ನಿನ್ನ ಜೊತೆಗಿರಲಿದೆ!`,
              hi: `पृष्ठ ${nDigits(finalPageNum, "hi")} का पॉकेट योगी कवच सदा तुम्हारा मार्गदर्शन करेगा!`,
              mr: `पान ${nDigits(finalPageNum, "mr")} चे पॉकेट योगी कवच सदैव सोबत राहील!`,
              ta: `பக்கம் ${finalPageNum} பாக்கெட் யோகி கவசம் எப்போதும் துணை நிற்கும்!`,
              te: `పేజీ ${finalPageNum} పాకెట్ యోగి కవచం ఎల్లప్పుడూ తోడుంటుంది!`,
              ml: `പേജ് ${finalPageNum} പോക്കറ്റ് യോഗി കവചം എപ്പോഴും തുണയാകും!`,
              en: `Turn to Page ${finalPageNum} for your lifelong Pocket Yogi Shield!`,
            },
            safeLang
          ),
      100
    );

    const sceneEnvByCh = [
      "Misty twilight coastal temple courtyard with warm brass lanterns reflecting across calm stone",
      "Quiet evening study desk overlooking rain-streaked glass while soft planetary light glows across the horizon",
      "Reflective moonlit backwater lagoon clearing gently beneath Guruji's golden oil lamp",
      "Sunrise stone bridge opening toward illuminated temple archways under warm golden light",
      "Warm South Indian family courtyard bathed in serene evening lantern glow",
    ];
    const activeSceneEnv = sceneEnvByCh[(chNum - 1) % sceneEnvByCh.length]!;
    const activePlanetsCycle = [
      shaniGochara?.planet || "Saturn",
      "Moon",
      guruGochara?.planet || "Jupiter",
      "Venus",
      "Sun",
      "Mercury",
      rahuGochara?.planet || "Rahu",
    ];
    const promptPlanet = activePlanetsCycle[(chNum - 1) % activePlanetsCycle.length] || "Jupiter";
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
