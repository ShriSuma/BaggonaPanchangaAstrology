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
}): StoryboardBatchResponse {
  const { expectedChapters, lang, astrology } = params;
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
  const gochara0 = astrology.timing.gochara[0];
  const peakYr = [...astrology.analysis.fiveYearForecast].sort((a, b) => b.score - a.score)[0] || astrology.analysis.fiveYearForecast[0];
  const cautionYr = [...astrology.analysis.fiveYearForecast].sort((a, b) => a.score - b.score)[0] || astrology.analysis.fiveYearForecast[0];
  const firstYoga = astrology.analysis.yogas[0]?.name || yogi;
  const firstDosha = astrology.analysis.doshas[0]?.name || yogi;
  const remedyLine = astrology.analysis.doshas[0]?.practicalRemedy || astrology.analysis.dailyMantra;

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
    const nextTitle = chNum < 18 ? pick7(CHAPTER_TITLES_7L[chNum + 1] || CHAPTER_TITLES_7L[18]!, safeLang) : chTitle;
    const inkDir = openPlan.chapterDirections.get(chNum);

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
    const topicStageCue = isMinor
      ? pick7({ kn: "ವಿದ್ಯಾಭ್ಯಾಸ ಹಾಗೂ ಏಕಾಗ್ರತೆ", hi: "अध्ययन और एकाग्रता", mr: "अभ्यास आणि एकाग्रता", ta: "கல்வி மற்றும் கவனம்", te: "చదువు మరియు ఏకాగ్రత", ml: "പഠനവും ഏകാഗ്രതയും", en: "study and joyful focus" }, safeLang)
      : isElder
        ? pick7({ kn: "ಶಾಂತಿ ಹಾಗೂ ಅನುಭವ", hi: "शांति और अनुभव", mr: "शांतता आणि अनुभव", ta: "அமைதி மற்றும் அனுபவம்", te: "శాంతి మరియు అనుభవం", ml: "സമാധാനവും അനുഭവവും", en: "peaceful wisdom" }, safeLang)
        : pick7({ kn: "ಜೀವನ ಗುರಿ ಮತ್ತು ಧೈರ್ಯ", hi: "जीवन लक्ष्य और साहस", mr: "जीवन ध्येय आणि धैर्य", ta: "வாழ்க்கை இலக்கும் துணிவும்", te: "జీవిత లక్ష్యం మరియు ధైర్యం", ml: "ജീവിത ലക്ഷ്യവും ധൈര്യവും", en: "purpose and steady action" }, safeLang);

    const heroQuestionPageA = clampSentence(
      pick7(
        {
          kn: `ಗುರೂಜಿ, ${chTitle} ಕುರಿತು ನನ್ನ ಮನಸ್ಸಿನಲ್ಲಿರುವ ಸಂದೇಹಕ್ಕೆ ಉತ್ತರವೇನು?`,
          hi: `गुरुजी, ${chTitle} के इस मोड़ पर मुझे आगे क्या दिशा अपनानी चाहिए?`,
          mr: `गुरुजी, ${chTitle} बाबत माझ्या मनातील प्रश्नाचे उत्तर काय आहे?`,
          ta: `குருஜி, ${chTitle} குறித்து என் மனதில் எழும் கேள்விக்கு வழிகாட்டுங்கள்!`,
          te: `గురూజీ, ${chTitle} విషయంలో నా తదుపరి అడుగు ఎలా ఉండాలి?`,
          ml: `ഗുരൂജി, ${chTitle} സംബന്ധിച്ച് എനിക്ക് ഏത് വഴിയാണ് ഉത്തമം?`,
          en: `Guruji, what clear truth does my chart reveal about ${chTitle} right now?`,
        },
        safeLang
      ),
      95
    );

    const revelationCaptionPageA = clampSentence(
      pick7(
        {
          kn: `${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ ಹಾಗೂ ${maha}-${bhukti} ದಶೆ ದಾರಿ ಬೆಳಗುತ್ತಿವೆ.`,
          hi: `${lagna} लग्न, ${rashi} राशि व ${maha}-${bhukti} दशा नई रोशनी दिखा रहे हैं।`,
          mr: `${lagna} लग्न, ${rashi} रास आणि ${maha}-${bhukti} दशा मार्ग दाखवत आहेत.`,
          ta: `${lagna} லக்னம், ${rashi} ராசி மற்றும் ${maha}-${bhukti} தசை ஒளி தருகின்றன.`,
          te: `${lagna} లగ్నం, ${rashi} రాశి మరియు ${maha}-${bhukti} దశ కొత్త వెలుగు ఇస్తున్నాయి.`,
          ml: `${lagna} ലഗ്നം, ${rashi} രാശി, ${maha}-${bhukti} ദശ എന്നിവ വഴി തെളിക്കുന്നു.`,
          en: `${lagna} Ascendant and ${maha}-${bhukti} Dasha unlock hidden momentum here.`,
        },
        safeLang
      ),
      115
    );

    const chartDetailText =
      chNum === 11
        ? firstYoga
        : chNum === 12
          ? firstDosha
          : chNum >= 14 && chNum <= 16
            ? `${toNativeDigits7L(peakYr.year, safeLang)} (${toNativeDigits7L(peakYr.score, safeLang)}%)`
            : `${nakshatra} • ${yogi}`;

    const revelationDialoguePageA = clampSentence(
      pick7(
        {
          kn: `ಭಯ ಬೇಡ ${heroFirstName}! ${chartDetailText} ನಿನಗೆ ${topicStageCue}ದಲ್ಲಿ ಶಕ್ತಿ ನೀಡುತ್ತದೆ.`,
          hi: `चिंता छोड़ो ${heroFirstName}! ${chartDetailText} तुम्हें ${topicStageCue} में बल देगा।`,
          mr: `काळजी नको ${heroFirstName}! ${chartDetailText} तुला ${topicStageCue} मध्ये बळ देईल.`,
          ta: `அஞ்சாதே ${heroFirstName}! ${chartDetailText} உனக்கு ${topicStageCue} பலம் தரும்.`,
          te: `భయపడకు ${heroFirstName}! ${chartDetailText} నీకు ${topicStageCue}లో బలాన్ని ఇస్తుంది.`,
          ml: `ഭയപ്പെടേണ്ട ${heroFirstName}! ${chartDetailText} നിനക്ക് ${topicStageCue} കരുത്തേകും.`,
          en: `Have no fear! ${chartDetailText} strengthens your ${topicStageCue} with calm timing.`,
        },
        safeLang
      ),
      98
    );

    const heroTwistReactionPageA = clampSentence(
      pick7(
        {
          kn: `ಅಚ್ಚರಿಯಾಗಿದೆ ಗುರೂಜಿ! ಈಗ ${chTitle} ಬಗ್ಗೆ ನನಗೆ ಸ್ಪಷ್ಟ ನಂಬಿಕೆ ಬಂದಿತು.`,
          hi: `अद्भुत गुरुजी! अब ${chTitle} को लेकर मेरा मन बिल्कुल स्पष्ट है।`,
          mr: `खरेच गुरुजी! आता ${chTitle} बद्दल माझा आत्मविश्वास दुणावला आहे.`,
          ta: `வியப்பாக உள்ளது குருஜி! இப்போது ${chTitle} பற்றி தெளிவு பிறந்துவிட்டது.`,
          te: `నిజమేనా గురూజీ! ఇప్పుడు ${chTitle} పై నాకు స్పష్టమైన ధైర్యం వచ్చింది.`,
          ml: `അത്ഭുതം തന്നെ ഗുരൂജി! ഇപ്പോൾ ${chTitle} കാര്യത്തിൽ എനിക്ക് വ്യക്തത ലഭിച്ചു.`,
          en: `That reframes everything, Guruji—now I see the deeper purpose!`,
        },
        safeLang
      ),
      88
    );

    const pageABridgeCaption = clampSentence(stageCue, 110);

    const followUpQuestionPageB = clampSentence(
      pick7(
        {
          kn: `ಈ ಶುಭ ಶಕ್ತಿಯನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ನಾನು ಇಂದಿನಿಂದ ಯಾವ ಅಭ್ಯಾಸ ಮಾಡಬೇಕು?`,
          hi: `इस शुभ ऊर्जा को स्थायी बनाने के लिए आज से कौन-सा सरल अभ्यास करूँ?`,
          mr: `ही शुभ ऊर्जा टिकवून ठेवण्यासाठी मी आजपासून कोणता नियम पाळावा?`,
          ta: `இந்த நற்பலனை நிலைநிறुத்த நான் இன்று முதல் என்ன பழக்கத்தை பின்பற்ற வேண்டும்?`,
          te: `ఈ శుభ ఫలితాలను పెంచుకోవడానికి నేను రోజూ ఏ అలవాటు పాటించాలి?`,
          ml: `ഈ ശുഭഫലം നിലനിർത്താൻ ഞാൻ ഇന്നു മുതൽ എന്ത് ശീലം തുടങ്ങണം?`,
          en: `What daily habit keeps this planetary grace strong in everyday life?`,
        },
        safeLang
      ),
      95
    );

    const parableTitlePageB = clampSentence(chTitle, 42);
    const parableNarrationPageB = clampSentence(parableFull, 112);
    const parableDialoguePageB = clampSentence(
      pick7(
        {
          kn: `ನಿತ್ಯದ ಸಣ್ಣ ಶ್ರದ್ಧೆ ಹಾಗೂ ${yogi} ಕೃಪೆ ದೊಡ್ಡ ಸವಾಲನ್ನೂ ಸುಲಭವಾಗಿಸುತ್ತದೆ.`,
          hi: `नित्य छोटी साधना और ${yogi} की कृपा बड़ी बाधा को भी सरल बना देती है।`,
          mr: `दररोजची शांत निष्ठा आणि ${yogi} कृपा मोठ्या अडचणीवर मात करते.`,
          ta: `தினசரி சிறிய ஒழுங்கும் ${yogi} அருளும் பெரிய தடையையும் எளிதாக்கும்.`,
          te: `రోజువారీ చిన్న క్రమశిక్షణ మరియు ${yogi} కృప పెద్ద అడ్డంకిని దాటిస్తాయి.`,
          ml: `ദിവസേനയുള്ള ചെറിയ ചിട്ടയും ${yogi} അനുഗ്രഹവും വലിയ തടസ്സവും നീക്കും.`,
          en: `Steady daily craft paired with ${yogi} wisdom turns patience into strength.`,
        },
        safeLang
      ),
      98
    );

    const actionStepCaptionPageB = clampSentence(remedyLine, 112);
    const cautionDisplay = `${toNativeDigits7L(cautionYr.year, safeLang)} (${toNativeDigits7L(cautionYr.score, safeLang)}%)`;
    const actionStepDialoguePageB = clampSentence(
      pick7(
        {
          kn: `${heroFirstName}, ಬೆಳಗಿನ ಪ್ರಾರ್ಥನೆ ಹಾಗೂ ಶಿಸ್ತು ${cautionDisplay} ನಂತಹ ಪರೀಕ್ಷೆಯಲ್ಲೂ ಕಾಯುತ್ತದೆ.`,
          hi: `${heroFirstName}, प्रातः संकल्प और नियम ${cautionDisplay} जैसे समय में भी रक्षा करते हैं।`,
          mr: `${heroFirstName}, सकाळचा संकल्प व नियम ${cautionDisplay} काळातही स्थिर ठेवतात.`,
          ta: `${heroFirstName}, காலை ஒழுங்கும் பிரார்த்தனையும் ${cautionDisplay} காலத்திலும் காக்கும்.`,
          te: `${heroFirstName}, ఉదయపు ధ్యానం మరియు నియమం ${cautionDisplay} సమయంలోనూ రక్షిస్తాయి.`,
          ml: `${heroFirstName}, പ്രഭാത പ്രാർത്ഥനയും ചിട്ടയും ${cautionDisplay} ഘട്ടത്തിലും കാക്കും.`,
          en: `Keep your daily anchor calm—steady habits protect you through ${cautionDisplay}.`,
        },
        safeLang
      ),
      98
    );

    const empoweredTakeawayPageB = clampSentence(
      pick7(
        {
          kn: `ಖಂಡಿತ ಗುರೂಜಿ! ಇಂದಿನಿಂದ ಶಾಂತಿ ಹಾಗೂ ಉತ್ಸಾಹದಿಂದ ಮುನ್ನಡೆಯುತ್ತೇನೆ.`,
          hi: `अवश्य गुरुजी! आज से मैं शांति और पूरे उत्साह से आगे बढूँगा।`,
          mr: `नक्कीच गुरुजी! आजपासून मी शांतपणे आणि उत्साहाने पाऊल टाकीन.`,
          ta: `நிச்சயமாக குருஜி! இன்று முதல் அமைதியுடனும் துணிவுடனும் செயல்படுவேன்.`,
          te: `తప్పకుండా గురూజీ! ఈ రోజు నుండే ప్రశాంతంగా ముందడుగు వేస్తాను.`,
          ml: `തീർച്ചയായും ഗുരൂജി! ഇന്നു മുതൽ ഞാൻ ആത്മവിശ്വാസത്തോടെ മുന്നേറും.`,
          en: `Thank you, Guruji—I step forward today with calm confidence!`,
        },
        safeLang
      ),
      88
    );

    const nextChapterHookPageB = clampSentence(
      chNum < 18
        ? pick7(
            {
              kn: `ಮುಂದಿನ ಅಧ್ಯಾಯ: ${nextTitle} ರಹಸ್ಯ ತೆರೆದುಕೊಳ್ಳಲಿದೆ!`,
              hi: `अगला अध्याय: ${nextTitle} का रहस्य खुलने वाला है!`,
              mr: `पुढील अध्याय: ${nextTitle} चे गुपित उलगडणार आहे!`,
              ta: `அடுத்த அத்தியாயம்: ${nextTitle} ரகசியம் காத்திருக்கிறது!`,
              te: `తదుపరి అధ్యాయం: ${nextTitle} విశేషాలు చూడండి!`,
              ml: `അടുത്ത അധ്യായം: ${nextTitle} രഹസ്യം തുറക്കുന്നു!`,
              en: `Next chapter: uncovering the turning point of ${nextTitle}!`,
            },
            safeLang
          )
        : pick7(
            {
              kn: `ಪುಟ ೩೭ರ ಪಾಕೆಟ್ ಯೋಗಿ ಕವಚ ಸದಾ ನಿನ್ನ ಜೊತೆಗಿರಲಿದೆ!`,
              hi: `पृष्ठ ३७ का पॉकेट योगी कवच सदा तुम्हारा मार्गदर्शन करेगा!`,
              mr: `पान ३७ चे पॉकेट योगी कवच सदैव सोबत राहील!`,
              ta: `பக்கம் 37 பாக்கெட் யோகி கவசம் எப்போதும் துணை நிற்கும்!`,
              te: `పేజీ 37 పాకెట్ యోగి కవచం ఎల్లప్పుడూ తోడుంటుంది!`,
              ml: `പേജ് 37 പോക്കറ്റ് യോഗി കവചം എപ്പോഴും തുണയാകും!`,
              en: `Turn to Page 37 for your lifelong Pocket Yogi Shield!`,
            },
            safeLang
          ),
      92
    );

    const promptPlanet = gochara0?.planet || "Jupiter";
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
          settingEnvironment: "Golden morning courtyard of an ancient South Indian temple",
          physicalAction: "Hero looking thoughtfully across the sunlit courtyard toward the horizon",
          lightingMood: "Warm dawn amber rim light",
          astroVisuals: {
            hasCosmicManifestation: true,
            activeGrahas: [promptPlanet],
            interactionMode: "nakshatra_constellation_projection",
            lifeImpactVisual: `${promptPlanet} constellation light shimmering in clear sky.`,
          },
          visualPrompt: `Temple morning courtyard scene for ${chTitle}. NO TEXT IN IMAGE.`,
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
