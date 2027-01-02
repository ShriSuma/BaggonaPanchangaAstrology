/**
 * Baggona Panchanga — Reels Bonus 2-Question High-Accuracy Narration Engine
 *
 * Reuses ALL existing mathematical & classical Vedic engines from `consultationAIEngine.ts`
 * and `ComprehensiveDoshaEngine.ts`:
 *  - Live ephemeris Kundli (`computeDevoteeKundli`: Lagna, 12 Bhavas, lords, Navamsha,
 *    retrograde/combust flags, Maandi, Vimshottari Mahadasha-Bhukti-Pratyantardasha)
 *  - Real-time Gochara (Saturn & Jupiter houses & transit natures from Moon)
 *  - Comprehensive Dosha detection (`calculateComprehensiveDoshas` + `detectRelevantQuestionDosha`)
 *  - Topic domain detection (`detectTopicDomain`) & age-adaptive psychology
 *  - Security / prompt-injection interception
 *  - Gemini (`gemini-3.5-flash-lite`, 3 retries, exponential backoff, `raw: true`)
 *
 * MANDATE:
 *  - Outputs EXACTLY 2 deeply emotional, empathetic, accurate, priest-like paragraphs.
 *  - Each paragraph contains 6 to 7 rich flowing sentences/lines in pure target language script.
 *  - ZERO markdown asterisks, ZERO bullet points, ZERO English leaks in Indic output!
 */

import { askGemini } from "../../core/GeminiEngine";
import { calculateComprehensiveDoshas } from "../../core/ComprehensiveDoshaEngine";
import {
  computeDevoteeKundli,
  detectRelevantQuestionDosha,
  detectSecurityOrSystemProbe,
  detectTopicDomain,
  getDeterministicSecurityBlockedReply,
  type DevoteeKundliComputedData
} from "../consultation/consultationAIEngine";
import type { ConsultationLanguage, ConsultationSession } from "../consultation/consultationTypes";
import { PLANET_NAMES_I18N } from "../consultation/consultationPanchangaService";
import { toIndicDigits } from "../../utils/transliterator";
import type { BhavishyaReelsSeed, ReelsLang } from "./bhavishyaReelsToken";
import type { ReelsBonusChartBasis, ReelsBonusQuestionEntry } from "./reelsBonusDbService";
import {
  localizeProperNameForReels,
  needsTranslationInTargetLang
} from "./reelsLocalization";

const LANG_FULL_NAME: Record<ReelsLang, string> = {
  mr: "Marathi (pure natural Marathi Devanagari script — NOT Hindi!)",
  kn: "Kannada (pure Kannada script)",
  hi: "Hindi (pure Devanagari script)",
  te: "Telugu (pure Telugu script)",
  ta: "Tamil (pure Tamil script)",
  ml: "Malayalam (pure Malayalam script)",
  en: "English (warm, articulate, sacred Indian Vedic tone)"
};

function cleanNarrationOutput(raw: string): string {
  return (raw || "")
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/^#+\s*/gm, "")
    .replace(/^[-•]\s+/gm, "")
    .replace(/`/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitIntoTwoRichParagraphs(raw: string): string[] {
  const cleaned = cleanNarrationOutput(raw);
  if (!cleaned) return [];
  const blocks = cleaned
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);
  if (blocks.length === 2) return blocks;
  if (blocks.length > 2) {
    // Merge extra blocks cleanly into 2 balanced rich paragraphs
    const mid = Math.ceil(blocks.length / 2);
    return [blocks.slice(0, mid).join(" "), blocks.slice(mid).join(" ")];
  }
  // Only 1 block returned — split near midpoint on sentence boundary
  const sentences = cleaned.split(/(?<=[.!?।॥])\s+/u).filter(Boolean);
  if (sentences.length >= 6) {
    const mid = Math.ceil(sentences.length / 2);
    return [sentences.slice(0, mid).join(" "), sentences.slice(mid).join(" ")];
  }
  return blocks;
}

function buildDomainFocusMeta(
  domain: string,
  astro: DevoteeKundliComputedData,
  lang: ReelsLang
): {
  houseLabel: string;
  sign: string;
  lord: string;
  lordHouse: number;
  domainName: string;
} {
  const num = (n: number) => (lang === "en" ? String(n) : toIndicDigits(n, lang));
  switch (domain) {
    case "career":
    case "job":
    case "business":
      return {
        houseLabel: num(10),
        sign: astro.house10KarmaSign,
        lord: astro.house10KarmaLord,
        lordHouse: astro.house10KarmaLordHouse,
        domainName:
          lang === "mr" ? "करिअर व कर्मस्थान" :
          lang === "kn" ? "ವೃತ್ತಿ ಮತ್ತು ಕರ್ಮಭಾವ" :
          lang === "hi" ? "करियर एवं कर्मभाव" :
          lang === "te" ? "కెరీర్ మరియు కర్మ స్థానం" :
          lang === "ta" ? "தொழில் மற்றும் கர்ம பாவம்" :
          lang === "ml" ? "തൊഴിൽ-കർമ്മഭാവം" :
          "Career & Karma Bhava"
      };
    case "marriage":
    case "love":
    case "relationship":
      return {
        houseLabel: num(7),
        sign: astro.house7MarriageSign,
        lord: astro.house7MarriageLord,
        lordHouse: astro.house7MarriageLordHouse || astro.lagnaLordHouse,
        domainName:
          lang === "mr" ? "विवाह व दाम्पत्यस्थान" :
          lang === "kn" ? "ವಿವಾಹ ಮತ್ತು ಕಳತ್ರಭಾವ" :
          lang === "hi" ? "विवाह एवं सप्तम भाव" :
          lang === "te" ? "వివాహం మరియు సప్తమ స్థానం" :
          lang === "ta" ? "திருமணம் மற்றும் களத்திர பாவம்" :
          lang === "ml" ? "വിവാഹ-കളത്രഭാവം" :
          "Marriage & Partnership Bhava"
      };
    case "wealth":
    case "finance":
    case "debt":
      return {
        houseLabel: `${num(2)} / ${num(11)}`,
        sign: astro.house2DhanaSign,
        lord: astro.house2DhanaLord,
        lordHouse: astro.house2DhanaLordHouse,
        domainName:
          lang === "mr" ? "धन व लाभस्थान" :
          lang === "kn" ? "ಧನ ಮತ್ತು ಲಾಭಭಾವ" :
          lang === "hi" ? "धन एवं लाभ भाव" :
          lang === "te" ? "ధన మరియు లాభ స్థానం" :
          lang === "ta" ? "தன மற்றும் லாப பாவம்" :
          lang === "ml" ? "ധന-ലാഭഭാവം" :
          "Wealth & Labha Bhava"
      };
    case "health":
      return {
        houseLabel: num(6),
        sign: astro.house6HurdlesSign,
        lord: astro.house6HurdlesLord,
        lordHouse: astro.house6HurdlesLordHouse,
        domainName:
          lang === "mr" ? "आरोग्य व शक्तीस्थान" :
          lang === "kn" ? "ಆರೋಗ್ಯ ಮತ್ತು ರೋಗಭಾವ" :
          lang === "hi" ? "स्वास्थ्य एवं षष्ठ भाव" :
          lang === "te" ? "ఆరోగ్యం మరియు షష్ఠమ స్థానం" :
          lang === "ta" ? "ஆரோக்கியம் மற்றும் ஆறாம் பாவம்" :
          lang === "ml" ? "ആരോഗ്യ-ആറാം ഭാവം" :
          "Health & Vitality Bhava"
      };
    case "children":
    case "education":
      return {
        houseLabel: num(5),
        sign: astro.house5SanthanaSign,
        lord: astro.house5SanthanaLord,
        lordHouse: astro.house5SanthanaLordHouse,
        domainName:
          lang === "mr" ? "विद्या व संतानस्थान" :
          lang === "kn" ? "ವಿದ್ಯಾ ಮತ್ತು ಸಂತಾನಭಾವ" :
          lang === "hi" ? "विद्या एवं संतान भाव" :
          lang === "te" ? "విద్య మరియు సంతాన స్థానం" :
          lang === "ta" ? "கல்வி மற்றும் சந்தான பாவம்" :
          lang === "ml" ? "വിദ്യാ-സന്താനഭാവം" :
          "Wisdom, Education & Progeny Bhava"
      };
    case "property":
    case "home":
      return {
        houseLabel: num(4),
        sign: astro.house4VidyaSign,
        lord: astro.house4VidyaLord,
        lordHouse: astro.house4VidyaLordHouse,
        domainName:
          lang === "mr" ? "सुख, वास्तू व गृहस्थान" :
          lang === "kn" ? "ಸುಖ ಮತ್ತು ವಾಸ್ತುಭಾವ" :
          lang === "hi" ? "सुख, भूमि एवं चतुर्थ भाव" :
          lang === "te" ? "సుఖం మరియు గృహ స్థానం" :
          lang === "ta" ? "சுகம் மற்றும் வீடு பாவம்" :
          lang === "ml" ? "ഗൃഹ-സുഖഭാവം" :
          "Home, Property & Peace Bhava"
      };
    default:
      return {
        houseLabel: num(9),
        sign: astro.house9BhagyaSign,
        lord: astro.house9BhagyaLord,
        lordHouse: astro.house9BhagyaLordHouse,
        domainName:
          lang === "mr" ? "भाग्य व धर्मस्थान" :
          lang === "kn" ? "ಭಾಗ್ಯ ಮತ್ತು ಧರ್ಮಭಾವ" :
          lang === "hi" ? "भाग्य एवं धर्म भाव" :
          lang === "te" ? "భాగ్య మరియు ధర్మ స్థానం" :
          lang === "ta" ? "பாக்கியம் மற்றும் தர்ம பாவம்" :
          lang === "ml" ? "ഭാഗ്യ-ധർമ്മഭാവം" :
          "Bhagya & Life Direction Bhava"
      };
  }
}

/**
 * Rich, deeply emotional, chart-accurate 2-paragraph × 6–7 sentence fallback
 * strictly verified against the live ephemeris calculations (used when Gemini API key
 * is absent or unreachable).
 */
function buildRichDeterministicTwoParagraphAnswer(params: {
  lang: ReelsLang;
  devoteeName: string;
  priestName: string;
  question: string;
  astro: DevoteeKundliComputedData;
  domainFocus: ReturnType<typeof buildDomainFocusMeta>;
  doshaName?: string;
  remedySuggestion?: string;
}): string[] {
  const { lang, devoteeName, priestName, astro, domainFocus, doshaName, remedySuggestion } = params;
  const lagna = astro.lagnaName;
  const lLord = astro.lagnaLord;
  const lHouse = lang === "en" ? String(astro.lagnaLordHouse) : toIndicDigits(astro.lagnaLordHouse, lang);
  const moon = astro.moonRashi;
  const nak = astro.nakshatra;
  const pada = lang === "en" ? String(astro.pada) : toIndicDigits(astro.pada, lang);
  const dasha = astro.currentDashaText;
  const shaniH = lang === "en" ? String(astro.shaniTransitHouseFromMoon) : toIndicDigits(astro.shaniTransitHouseFromMoon, lang);
  const guruH = lang === "en" ? String(astro.guruTransitHouseFromMoon) : toIndicDigits(astro.guruTransitHouseFromMoon, lang);
  const dLordHouse = lang === "en" ? String(domainFocus.lordHouse) : toIndicDigits(domainFocus.lordHouse, lang);

  switch (lang) {
    case "mr": {
      const doshaLine = doshaName
        ? `पत्रिकेत ${doshaName} चे सूक्ष्म परिणाम दिसून येतात, ज्यामुळे कधीकधी मनात अस्वस्थता किंवा अपेक्षित कामात थोडा विलंब जाणवतो.`
        : `तुमच्या कुंडलीतील शुभ ग्रहांची साथ या टप्प्यात तुमचे मनोबल टिकवून ठेवत आहे आणि मोठ्या संकटांपासून संरक्षण करत आहे.`;
      const rem = remedySuggestion || "दररोज सकाळी शांतपणे इष्टदेवतेचे स्मरण करा, दीप प्रज्वलित करा आणि वडीलधाऱ्यांचा आशीर्वाद घ्या.";
      const p1 = [
        `नमस्ते ${devoteeName}.`,
        `तुमच्या या प्रश्नामागे मनातील खोल भावना, अपेक्षा आणि भविष्याविषयीची खरी चिंता मला तुमच्या पत्रिकेकडे पाहताना स्पष्ट जाणवत आहे.`,
        `तुमची जन्मपत्रिका ${lagna} लग्न, ${moon} चंद्ररास आणि ${nak} नक्षत्राच्या ${pada} पादावर आधारित आहे, जी तुम्हाला संवेदनशील पण आतून अत्यंत कणखर स्वभाव देते.`,
        `तुमच्या लग्नेश ${lLord} चे ${lHouse} व्या भावातील स्थान दाखवते की तुम्ही कठीण परिस्थितीतही हार मानत नाही आणि जबाबदारी प्रामाणिकपणे निभावता.`,
        `विशेषतः तुमच्या प्रश्नाशी संबंधित ${domainFocus.domainName} म्हणजेच ${domainFocus.houseLabel} व्या भावात ${domainFocus.sign} रास असून त्याचा स्वामी ${domainFocus.lord} सध्या ${dLordHouse} व्या भावाशी जोडलेला आहे.`,
        doshaLine,
        `म्हणूनच तुम्ही जे काही अनुभवत आहात ते योगायोग नसून तुमच्या ग्रहांच्या एका महत्त्वपूर्ण शिकवणीचा आणि बदलाचा भाग आहे.`
      ].join(" ");
      const p2 = [
        `आता वेळेचा आणि भविष्यातील दिशेचा विचार केला असता, सध्या तुमच्यावर ${dasha} चा प्रभाव सक्रिय असून हा काळ अंतर्मनातून नवी उमेद आणि स्पष्टता निर्माण करत आहे.`,
        `गोचरामध्ये शनी महाराज तुमच्या चंद्रराशीपासून ${shaniH} व्या भावातून प्रवास करत आहेत, जो तुम्हाला संयम, शिस्त आणि खऱ्या नात्यांची-निर्णयांची पारख शिकवत आहे.`,
        `त्याच वेळी देवगुरू बृहस्पती तुमच्या राशीपासून ${guruH} व्या भावातून मार्गक्रमण करत असल्यामुळे योग्य सल्ला, मानसिक धीर आणि प्रगतीच्या नव्या संधी हळूहळू खुलू लागतील.`,
        `घाईने किंवा भावनेच्या भरात कोणताही मोठा निर्णय घेण्यापेक्षा पुढील काही महिन्यांत शांतपणे पावले उचलल्यास तुम्हाला अपेक्षापेक्षा अधिक चांगले आणि टिकाऊ यश मिळेल.`,
        `आतापर्यंत सहन केलेला ताण आणि संयम व्यर्थ जाणार नाही; ग्रहचक्राच्या या बदलासह तुमच्या जीवनात समाधानाची आणि स्थैर्याची नवी पहाट नक्कीच उगवत आहे.`,
        `उपाय म्हणून ${rem}`,
        `श्री महाबळेश्वराच्या कृपेने तुम्हाला उत्तम आरोग्य, अखंड मानसिक शांती आणि मनासारखे यश प्राप्त होवो, हेच ${priestName} यांचे हृदयपूर्वक आशीर्वाद.`
      ].join(" ");
      return [p1, p2];
    }
    case "kn": {
      const doshaLine = doshaName
        ? `ಜಾತಕದಲ್ಲಿ ${doshaName} ಸೂಕ್ಷ್ಮ ಪ್ರಭಾವ ಕಾಣಿಸುತ್ತಿರುವುದರಿಂದ ಕೆಲವೊಮ್ಮೆ ಮನಸ್ಸಿಗೆ ಆತಂಕ ಅಥವಾ ಕಾರ್ಯಗಳಲ್ಲಿ ವಿಳಂಬ ಅನುಭವವಾಗುತ್ತಿದೆ.`
        : `ನಿಮ್ಮ ಕುಂಡಲಿಯ ಶುಭ ಗ್ರಹಗಳ ದೃಷ್ಟಿ ನಿಮ್ಮನ್ನು ದೊಡ್ಡ ಅಡಚಣೆಗಳಿಂದ ರಕ್ಷಿಸುತ್ತಾ ಒಳಗಿನಿಂದ ಧೈರ್ಯ ನೀಡುತ್ತಿದೆ.`;
      const rem = remedySuggestion || "ಪ್ರತಿದಿನ ಶಾಂತ ಚಿತ್ತದಿಂದ ಇಷ್ಟದೇವತೆಯ ಸ್ಮರಣೆ ಮಾಡಿ ಮತ್ತು ಹಿರಿಯರ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.";
      const p1 = [
        `ನಮಸ್ಕಾರ ${devoteeName} ಅವರೇ.`,
        `ನಿಮ್ಮ ಈ ಪ್ರಶ್ನೆಯ ಹಿಂದೆ ಇರುವ ಮನಸ್ಸಿನ ಆಳವಾದ ನಿರೀಕ್ಷೆ, ಪರಿಶ್ರಮ ಹಾಗೂ ಭವಿಷ್ಯದ ಕುರಿತ ಕಾಳಜಿ ನಿಮ್ಮ ಜನ್ಮ ಪತ್ರಿಕೆಯನ್ನು ನೋಡಿದಾಗ ಸ್ಪಷ್ಟವಾಗಿ ಗೋಚರಿಸುತ್ತದೆ.`,
        `ನಿಮ್ಮ ಜಾತಕವು ${lagna} ಲಗ್ನ, ${moon} ಚಂದ್ರರಾಶಿ ಮತ್ತು ${nak} ನಕ್ಷತ್ರದ ${pada} ನೇ ಪಾದದಲ್ಲಿ ರೂಪುಗೊಂಡಿದ್ದು, ನಿಮಗೆ ಸೂಕ್ಷ್ಮ ಸಂವೇದನೆ ಹಾಗೂ ಅಪಾರ ಸಹನಶಕ್ತಿಯನ್ನು ನೀಡಿದೆ.`,
        `ಲಗ್ನಾಧಿಪತಿ ${lLord} ಗ್ರಹವು ${lHouse} ನೇ ಭಾವದಲ್ಲಿರುವುದರಿಂದ ನೀವು ಕಷ್ಟದ ಸಂದರ್ಭದಲ್ಲೂ ಜವಾಬ್ದಾರಿ ಬಿಡದೆ ಮುನ್ನಡೆಯುವ ಸ್ವಭಾವದವರು.`,
        `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ನೇರವಾಗಿ ಸಂಬಂಧಿಸಿದ ${domainFocus.domainName} (${domainFocus.houseLabel} ನೇ ಭಾವ) ${domainFocus.sign} ರಾಶಿಯಲ್ಲಿದ್ದು, ಅದರ ಅಧಿಪತಿ ${domainFocus.lord} ${dLordHouse} ನೇ ಭಾವದೊಂದಿಗೆ ಸಂಬಂಧ ಹೊಂದಿದ್ದಾನೆ.`,
        doshaLine,
        `ಹಾಗಾಗಿ ಪ್ರಸ್ತುತ ನೀವು ಎದುರಿಸುತ್ತಿರುವ ಪರಿಸ್ಥಿತಿ ಆಕಸ್ಮಿಕವಲ್ಲ, ಅದು ಗ್ರಹಗಳು ನಿಮ್ಮನ್ನು ಇನ್ನಷ್ಟು ಬಲಪಡಿಸಲು ರೂಪಿಸಿದ ಮಹತ್ವದ ಘಟ್ಟವಾಗಿದೆ.`
      ].join(" ");
      const p2 = [
        `ಸಮಯದ ಗತಿಯನ್ನು ಗಮನಿಸಿದಾಗ, ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಮೇಲೆ ${dasha} ಅವಧಿಯು ನಡೆಯುತ್ತಿದ್ದು, ಇದು ನಿಧಾನವಾಗಿ ಗೊಂದಲಗಳನ್ನು ನಿವಾರಿಸಿ ಸ್ಪಷ್ಟ ದಿಕ್ಕನ್ನು ತೋರಿಸಲಿದೆ.`,
        `ಗೋಚಾರದಲ್ಲಿ ಶನಿ ದೇವರು ನಿಮ್ಮ ಚಂದ್ರರಾಶಿಯಿಂದ ${shaniH} ನೇ ಭಾವದಲ್ಲಿ ಸಂಚರಿಸುತ್ತಿದ್ದು, ಶಿಸ್ತು, ತಾಳ್ಮೆ ಮತ್ತು ಸತ್ಯಾಸತ್ಯತೆಯ ಅರಿವನ್ನು ಕಲಿಸುತ್ತಿದ್ದಾರೆ.`,
        `ಅದೇ ಸಮಯದಲ್ಲಿ ದೇವಗುರು ಬೃಹಸ್ಪತಿಯು ನಿಮ್ಮ ರಾಶಿಯಿಂದ ${guruH} ನೇ ಭಾವದಲ್ಲಿರುವುದು ಉತ್ತಮ ಮಾರ್ಗದರ್ಶನ, ಮನಃಶಾಂತಿ ಹಾಗೂ ಹೊಸ ಅವಕಾಶಗಳ ಬಾಗಿಲು ತೆರೆಯಲಿದೆ.`,
        `ಆತುರದ ನಿರ್ಧಾರಗಳಿಂದ ದೂರವಿದ್ದು, ಮುಂದಿನ ಕೆಲವು ತಿಂಗಳು ನಿರಂತರ ಪ್ರಯತ್ನ ಹಾಗೂ ಶಾಂತ ಸಂವಾದವನ್ನು ಅನುಸರಿಸಿದರೆ ಸ್ಥಿರವಾದ ಫಲಿತಾಂಶಗಳು ದೊರೆಯಲಿವೆ.`,
        `ಈವರೆಗೆ ನೀವು ಪಟ್ಟ ಪರಿಶ್ರಮ ಹಾಗೂ ಸಹನೆ ಎಂದಿಗೂ ವ್ಯರ್ಥವಾಗುವುದಿಲ್ಲ; ಶೀಘ್ರದಲ್ಲೇ ಜೀವನದಲ್ಲಿ ಸಮಾಧಾನ ಮತ್ತು ಪ್ರಗತಿಯ ಹೊಸ ಬೆಳಕು ಮೂಡಲಿದೆ.`,
        `ಸರಳ ಪರಿಹಾರವಾಗಿ ${rem}`,
        `ಶ್ರೀ ಮಹಾಬಲೇಶ್ವರನ ಕೃಪೆಯಿಂದ ನಿಮಗೆ ಆರೋಗ್ಯ, ನೆಮ್ಮದಿ ಮತ್ತು ಅಭಿವೃದ್ಧಿ ಲಭಿಸಲಿ ಎಂದು ${priestName} ಹೃದಯಪೂರ್ವಕವಾಗಿ ಆಶೀರ್ವದಿಸುತ್ತೇನೆ.`
      ].join(" ");
      return [p1, p2];
    }
    case "hi": {
      const doshaLine = doshaName
        ? `पत्रिका में ${doshaName} के सूक्ष्म संकेत दिखाई देते हैं, जिस कारण कभी-कभी मानसिक बेचैनी या अपेक्षित कार्यों में हल्की देरी अनुभव होती है।`
        : `आपकी कुंडली के शुभ ग्रहों की कृपा इस समय आपका मनोबल बनाए रखे हुए है और बड़ी बाधाओं से सुरक्षा प्रदान कर रही है।`;
      const rem = remedySuggestion || "प्रतिदिन प्रातः शांत मन से इष्टदेव का स्मरण करें, दीपक प्रज्वलित करें और बड़ों का आशीर्वाद लें।";
      const p1 = [
        `नमस्ते ${devoteeName} जी।`,
        `आपके इस प्रश्न के पीछे छिपी सच्ची भावना, मेहनत और भविष्य की चिंता आपकी जन्मपत्रिका को देखते ही स्पष्ट महसूस हो रही है।`,
        `आपकी कुंडली ${lagna} लग्न, ${moon} चंद्रराशि और ${nak} नक्षत्र के ${pada} चरण पर आधारित है, जो आपको संवेदनशील होने के साथ भीतर से अत्यंत दृढ़ स्वभाव देती है।`,
        `लग्नेश ${lLord} के ${lHouse}वें भाव में स्थित होने से आप कठिन समय में भी अपनी जिम्मेदारियों से पीछे नहीं हटते और पूरी निष्ठा से प्रयास करते हैं।`,
        `विशेषकर आपके प्रश्न से जुड़े ${domainFocus.domainName} (${domainFocus.houseLabel}वें भाव) में ${domainFocus.sign} राशि है और इसके स्वामी ${domainFocus.lord} का संबंध ${dLordHouse}वें भाव से बना हुआ है।`,
        doshaLine,
        `इसलिए जो कुछ अभी आप अनुभव कर रहे हैं वह संयोग नहीं, बल्कि आपके जीवन को अधिक परिपक्व और स्थिर बनाने वाला ग्रह चक्र है।`
      ].join(" ");
      const p2 = [
        `समय और आने वाले बदलावों की बात करें तो वर्तमान में आपकी ${dasha} अवधि सक्रिय है, जो धीरे-धीरे असमंजस हटाकर स्पष्ट राह खोल रही है।`,
        `गोचर में शनिदेव आपकी चंद्रराशि से ${shaniH}वें भाव में संचरण कर रहे हैं, जो आपको धैर्य, अनुशासन और सही निर्णय की गहराई सिखा रहे हैं।`,
        `इसी बीच देवगुरु बृहस्पति आपकी राशि से ${guruH}वें भाव से गुजर रहे हैं, जिससे उचित मार्गदर्शन, मानसिक संबल और प्रगति के नए द्वार खुलने लगेंगे।`,
        `जल्दबाजी या भावुकता में बड़ा निर्णय लेने के बजाय आने वाले महीनों में योजनाबद्ध और शांत कदम उठाना अधिक स्थायी सफलता देगा।`,
        `अब तक का आपका संयम और परिश्रम व्यर्थ नहीं जाएगा; आने वाले समय में जीवन में संतोष और सकारात्मक स्थिरता अवश्य लौट रही है।`,
        `सरल उपाय के रूप में ${rem}`,
        `श्री महाबलेश्वर की कृपा से आपको उत्तम स्वास्थ्य, गहरी मानसिक शांति और इच्छित उन्नति प्राप्त हो, यही ${priestName} का हृदय से आशीर्वाद है।`
      ].join(" ");
      return [p1, p2];
    }
    case "te": {
      const rem = remedySuggestion || "ప్రతిరోజూ ఉదయం శాంతంగా ఇష్టదైవాన్ని స్మరించి పెద్దల ఆశీస్సులు తీసుకోండి.";
      const p1 = [
        `నమస్కారం ${devoteeName} గారూ.`,
        `మీ ఈ ప్రశ్న వెనుక ఉన్న ఆవేదన, కృషి మరియు భవిష్యత్తుపై ఉన్న నిజమైన ఆశ మీ జన్మపత్రికను చూస్తుంటే స్పష్టంగా కనిపిస్తోంది.`,
        `మీ జాతకం ${lagna} లగ్నం, ${moon} చంద్రరాశి మరియు ${nak} నక్షత్రం ${pada}వ పాదంలో ఉంది, ఇది మీకు సున్నితత్వంతో పాటు లోపల గొప్ప ధైర్యాన్ని ఇస్తుంది.`,
        `లగ్నాధిపతి ${lLord} ${lHouse}వ స్థానంలో ఉండటం వల్ల మీరు కష్టాలలో కూడా బాధ్యతలను నిజాయితీగా నిర్వహిస్తారు.`,
        `మీ ప్రశ్నకు సంబంధించిన ${domainFocus.domainName} (${domainFocus.houseLabel}వ భావం) ${domainFocus.sign} రాశిలో ఉండి, అధిపతి ${domainFocus.lord} ${dLordHouse}వ భావంతో అనుసంధానమై ఉన్నారు.`,
        doshaName
          ? `జాతకంలో ${doshaName} ప్రభావం వల్ల కొన్నిసార్లు పనుల్లో ఆలస్యం లేదా మనసులో ఆందోళన కలగవచ్చు.`
          : `శుభ గ్రహాల అనుగ్రహం ఈ దశలో మీకు బలాన్ని అందిస్తూ పెద్ద ఆటంకాల నుండి రక్షిస్తోంది.`,
        `కనుక ఇప్పుడు మీరు అనుభవిస్తున్న పరిస్థితి మీ భవిష్యత్తును మరింత దృఢంగా మార్చే ముఖ్యమైన దశ మాత్రమే.`
      ].join(" ");
      const p2 = [
        `ప్రస్తుతం మీపై ${dasha} కాలం నడుస్తోంది; ఇది నెమ్మదిగా గందరగోళాన్ని తొలగించి స్పష్టమైన మార్గాన్ని చూపుతుంది.`,
        `గోచారంలో శని దేవుడు మీ రాశి నుండి ${shaniH}వ స్థానంలో సంచరిస్తూ ఓర్పు, క్రమశిక్షణ మరియు సరైన నిర్ణయాల విలువను నేర్పుతున్నారు.`,
        `అదే సమయంలో దేవగురు బృహస్పతి మీ రాశి నుండి ${guruH}వ స్థానంలో ఉండి మంచి సలహాలు, మనశ్శాంతి మరియు కొత్త అవకాశాలను అందిస్తారు.`,
        `తొందరపాటు లేకుండా వచ్చే నెలల్లో స్థిరమైన ప్రణాళికతో ముందుకు సాగితే మీరు ఆశించిన దానికంటే మంచి ఫలితాలు లభిస్తాయి.`,
        `ఇప్పటివరకు మీరు చూపిన సహనం, కృషి ఎప్పటికీ వృథా కావు; త్వరలోనే జీవితంలో స్థిరత్వం మరియు ఆనందం పెరుగుతాయి.`,
        `చిన్న పరిహారంగా ${rem}`,
        `శ్రీ మహాబలేశ్వరుని అనుగ్రహంతో మీకు ఆరోగ్యం, శాంతి మరియు విజయం కలగాలని ${priestName} మనస్ఫూర్తిగా ఆశీర్వదిస్తున్నాను.`
      ].join(" ");
      return [p1, p2];
    }
    case "ta": {
      const rem = remedySuggestion || "தினமும் அமைதியான மனதுடன் இஷ்ட தெய்வத்தை வழிபட்டு பெரியோர்களின் ஆசீர்வாதத்தைப் பெறுங்கள்.";
      const p1 = [
        `வணக்கம் ${devoteeName}.`,
        `உங்கள் இந்தக் கேள்விக்குப் பின்னால் உள்ள உண்மையான உணர்வும் எதிர்காலம் குறித்த சிந்தனையும் உங்கள் ஜாதகத்தைப் பார்க்கும்போது தெளிவாகத் தெரிகிறது.`,
        `உங்கள் ஜாதகம் ${lagna} லக்னம், ${moon} சந்திர ராசி மற்றும் ${nak} நட்சத்திரம் ${pada}ஆம் பாதத்தில் அமைந்து, உங்களுக்கு மென்மையான உள்ளமும் ஆழமான மன உறுதியும் தந்துள்ளது.`,
        `லக்னாதிபதி ${lLord} ${lHouse}ஆம் இடத்தில் இருப்பதால் சிரமமான காலத்திலும் பொறுப்பை விடாமல் செயல்படும் இயல்பு உங்களிடம் உள்ளது.`,
        `உங்கள் கேள்விக்குரிய ${domainFocus.domainName} (${domainFocus.houseLabel}ஆம் பாவம்) ${domainFocus.sign} ராசியில் அமைந்து, அதன் அதிபதி ${domainFocus.lord} ${dLordHouse}ஆம் பாவத்துடன் தொடர்பு கொண்டுள்ளார்.`,
        doshaName
          ? `ஜாதகத்தில் ${doshaName} தாக்கம் இருப்பதால் சில நேரங்களில் முயற்சிகளில் தாமதமும் மன அழுத்தமும் தோன்றலாம்.`
          : `சுப கிரகங்களின் அருள் உங்களுக்குத் துணை நின்று பெரிய தடைகளிலிருந்து பாதுகாப்பு அளிக்கிறது.`,
        `எனவே தற்போது நீங்கள் எதிர்கொள்ளும் அனுபவங்கள் உங்கள் வாழ்வை மேலும் வலிமையாக்கும் முக்கியமான கட்டமாகும்.`
      ].join(" ");
      const p2 = [
        `தற்போது உங்களுக்கு ${dasha} காலம் நடப்பதால், பழைய குழப்பங்கள் படிப்படியாக நீங்கி தெளிவான பாதை உருவாகும்.`,
        `கோசாரத்தில் சனி பகவான் உங்கள் ராசியிலிருந்து ${shaniH}ஆம் இடத்தில் சஞ்சரித்து பொறுமையையும் ஒழுக்கத்தையும் கற்றுத் தருகிறார்.`,
        `அதே நேரத்தில் தேவகுரு வியாழன் உங்கள் ராசியிலிருந்து ${guruH}ஆம் இடத்தில் இருந்து நல்ல வழிகாட்டுதலையும் புதிய வாய்ப்புகளையும் திறப்பார்.`,
        `அவசர முடிவுகளைத் தவிர்த்து வரும் மாதங்களில் நிதானமான திட்டமிடலுடன் செயல்பட்டால் நிலையான முன்னேற்றம் கிடைக்கும்.`,
        `இதுவரை நீங்கள் செலுத்திய உழைப்பும் பொறுமையும் வீணாகாது; விரைவில் வாழ்வில் அமைதியும் வெற்றியும் மலரும்.`,
        `எளிய பரிகாரமாக ${rem}`,
        `ஸ்ரீ மகாபலேஸ்வரர் அருளால் ஆரோக்கியம், மன அமைதி மற்றும் உயர்வு கிடைக்க ${priestName} மனதார ஆசீர்வதிக்கிறேன்.`
      ].join(" ");
      return [p1, p2];
    }
    case "ml": {
      const rem = remedySuggestion || "ദിവസവും ശാന്തമായ മനസ്സോടെ ഇഷ്ടദേവതയെ സ്മരിച്ച് മുതിർന്നവരുടെ അനുഗ്രഹം നേടുക.";
      const p1 = [
        `നമസ്കാരം ${devoteeName}.`,
        `നിങ്ങളുടെ ഈ ചോദ്യത്തിന് പിന്നിലുള്ള ആഴമേറിയ വികാരവും പ്രയത്നവും ഭാവിയെക്കുറിച്ചുള്ള ചിന്തയും ജാതകം നോക്കുമ്പോൾ വ്യക്തമായി കാണാൻ കഴിയുന്നു.`,
        `നിങ്ങളുടെ ജാതകം ${lagna} ലഗ്നം, ${moon} ചന്ദ്രരാശി, ${nak} നക്ഷത്രം ${pada}ആം പാദം എന്നിവയിൽ അധിഷ്ഠിതമാണ്; ഇത് നിങ്ങൾക്ക് സംവേദനക്ഷമതയും ഉള്ളിൽ വലിയ മനക്കരുത്തും നൽകുന്നു.`,
        `ലഗ്നാധിപനായ ${lLord} ${lHouse}ആം ഭാവത്തിൽ നിൽക്കുന്നതിനാൽ പ്രതിസന്ധികളിലും ഉത്തരവാദിത്വത്തോടെ മുന്നോട്ട് പോകാൻ നിങ്ങൾക്ക് സാധിക്കുന്നു.`,
        `നിങ്ങളുടെ ചോദ്യവുമായി ബന്ധപ്പെട്ട ${domainFocus.domainName} (${domainFocus.houseLabel}ആം ഭാവം) ${domainFocus.sign} രാശിയിലാണ്; അതിന്റെ അധിപനായ ${domainFocus.lord} ${dLordHouse}ആം ഭാവവുമായി ബന്ധപ്പെട്ടിരിക്കുന്നു.`,
        doshaName
          ? `ജാതകത്തിൽ ${doshaName} സ്വാധീനമുള്ളതിനാൽ ചില സമയങ്ങളിൽ കാര്യതടസ്സമോ മാനസിക അസ്വസ്ഥതയോ അനുഭവപ്പെടാം.`
          : `ശുഭഗ്രഹങ്ങളുടെ അനുഗ്രഹം നിങ്ങൾക്ക് വലിയ തടസ്സങ്ങളിൽ നിന്ന് സംരക്ഷണവും ആത്മവിശ്വാസവും നൽകുന്നു.`,
        `അതിനാൽ ഇപ്പോഴത്തെ അനുഭവങ്ങൾ നിങ്ങളെ കൂടുതൽ ശക്തരാക്കാനുള്ള ഗ്രഹപരമായ ഒരു പ്രധാന ഘട്ടമാണ്.`
      ].join(" ");
      const p2 = [
        `സമയഗതി നോക്കിയാൽ ഇപ്പോൾ ${dasha} കാലഘട്ടമാണ് നടക്കുന്നത്; ഇത് പതിയെ ആശയക്കുഴപ്പങ്ങൾ മാറ്റി വ്യക്തത നൽകും.`,
        `ഗോചരത്തിൽ ശനിദേവൻ നിങ്ങളുടെ രാശിയിൽ നിന്ന് ${shaniH}ആം ഭാവത്തിൽ സഞ്ചരിച്ചുകൊണ്ട് ക്ഷമയും അച്ചടക്കവും പഠിപ്പിക്കുന്നു.`,
        `അതേസമയം വ്യാഴം നിങ്ങളുടെ രാശിയിൽ നിന്ന് ${guruH}ആം ഭാവത്തിലൂടെ സഞ്ചരിക്കുന്നതിനാൽ നല്ല ഉപദേശങ്ങളും മനസ്സമാധാനവും പുതിയ അവസരങ്ങളും തുറക്കും.`,
        `തിടുക്കപ്പെട്ട തീരുമാനങ്ങൾ ഒഴിവാക്കി വരുന്ന മാസങ്ങളിൽ ചിട്ടയോടെ മുന്നോട്ട് പോയാൽ സ്ഥിരതയുള്ള വിജയം കൈവരും.`,
        `ഇതുവരെ നിങ്ങൾ സഹിച്ച പ്രയത്നവും ക്ഷമയും ഒരിക്കലും പാഴാകില്ല; ജീവിതത്തിൽ സന്തോഷത്തിന്റെ പുതിയ വെളിച്ചം ഉദിക്കും.`,
        `പരിഹാരമായി ${rem}`,
        `ശ്രീ മഹാബലേശ്വരന്റെ അനുഗ്രഹത്താൽ നല്ല ആരോഗ്യവും സമാധാനവും വിജയവും ഉണ്ടാകട്ടെ എന്ന് ${priestName} ഹൃദയപൂർവ്വം ആശംസിക്കുന്നു.`
      ].join(" ");
      return [p1, p2];
    }
    default: {
      const doshaLine = doshaName
        ? `Your chart carries a subtle influence of ${doshaName}, which explains why progress may occasionally feel delayed or emotionally heavy beneath the surface.`
        : `Supportive planetary aspects in your natal chart quietly shield you from severe setbacks while keeping your inner resilience intact.`;
      const rem =
        remedySuggestion ||
        "light a quiet lamp each morning, offer calm gratitude to your Ishta Devata, and seek the blessings of elders.";
      const p1 = [
        `Namaste ${devoteeName}.`,
        `Looking carefully at your Janma Patrika, I can genuinely feel the sincerity, quiet effort, and emotional weight behind this question you carry.`,
        `Your birth chart rises in ${lagna} Lagna with the Moon placed in ${moon} and ${nak} Nakshatra, Pada ${pada}, gifting you deep sensitivity alongside remarkable inner strength.`,
        `With your Lagna lord ${lLord} placed in house ${lHouse}, you are someone who rarely walks away from responsibility even when others cannot see how much you endure.`,
        `Specifically for your question concerning ${domainFocus.domainName} (house ${domainFocus.houseLabel}), the sign ${domainFocus.sign} anchors this area while its lord ${domainFocus.lord} links directly to house ${dLordHouse}.`,
        doshaLine,
        `Nothing you have been walking through lately is random—your planets are reshaping old foundations so what arrives next can truly hold.`
      ].join(" ");
      const p2 = [
        `Turning toward timing, you are currently walking through the active phase of ${dasha}, which is gradually shifting your path from quiet waiting toward clearer momentum.`,
        `In live Gochara transits, Saturn moves through house ${shaniH} from your natal Moon, asking for patience, disciplined consistency, and honesty about where your energy belongs.`,
        `At the very same time, Jupiter journeys through house ${guruH} from your Moon, steadily opening wise guidance, emotional reassurance, and meaningful growth opportunities.`,
        `Rather than rushing into dramatic decisions under temporary anxiety, taking steady and well-planned steps over the coming months will bring far stronger, lasting stability.`,
        `Every ounce of patience and quiet persistence you have invested so far matters, and this planetary cycle promises a gentler chapter ahead with genuine relief.`,
        `As a gentle Sattvic remedy, ${rem}`,
        `May Lord Sri Mahabaleshwar bless you with radiant health, deep peace of mind, and heartfelt fulfillment—with warm blessings from ${priestName}.`
      ].join(" ");
      return [p1, p2];
    }
  }
}

export interface ReelsBonusAnswerResult {
  question: string;
  answer: string;
  paragraphs: string[];
  chartBasis: ReelsBonusChartBasis;
  engineUsed: "gemini" | "deterministic_engines";
}

/**
 * Generates a 100% chart-grounded, deeply emotional, 2-paragraph (6–7 lines per paragraph)
 * answer using the existing multi-engine Vedic stack (`computeDevoteeKundli`,
 * `calculateComprehensiveDoshas`, `detectTopicDomain`, `detectRelevantQuestionDosha`)
 * plus `gemini-3.5-flash-lite` (when API key is present).
 */
export async function generateReelsBonusAnswer(params: {
  seed: BhavishyaReelsSeed;
  question: string;
  apiKey?: string;
  priorEntries?: ReelsBonusQuestionEntry[];
}): Promise<ReelsBonusAnswerResult> {
  const { seed, question, apiKey, priorEntries = [] } = params;
  const lang: ReelsLang = seed.lang || "mr";
  const cLang = lang as ConsultationLanguage;
  const devoteeName = localizeProperNameForReels(seed.name, lang, "devotee");
  const priestName = localizeProperNameForReels(seed.priestName, lang, "priest");
  const place = localizeProperNameForReels(seed.place, lang, "place");

  // 0. Security & system-probe guard
  if (detectSecurityOrSystemProbe(question)) {
    const blocked = getDeterministicSecurityBlockedReply(cLang);
    return {
      question,
      answer: blocked,
      paragraphs: [blocked],
      chartBasis: {
        lagna: "",
        moonSign: "",
        nakshatra: "",
        currentDasha: ""
      },
      engineUsed: "deterministic_engines"
    };
  }

  // 1. Build compliant ConsultationSession to reuse EVERY existing engine losslessly!
  const session: ConsultationSession = {
    id: seed.reelId || "reels_bonus",
    name: devoteeName,
    dob: seed.dob,
    tob: seed.timeHm || "09:00",
    place: seed.place || "Gokarna",
    lat: seed.lat,
    lng: seed.lng,
    timezone: 5.5,
    language: cLang,
    createdAt: new Date().toISOString(),
    status: "active",
    gender: seed.gender === "F" ? "female" : "male",
    priestName,
    messages: []
  };

  const astro = await computeDevoteeKundli(session);
  const doshaReport = calculateComprehensiveDoshas(
    astro.kundli,
    {
      name: devoteeName,
      birthDate: seed.dob,
      birthTime: seed.timeHm || "09:00",
      latitude: seed.lat,
      longitude: seed.lng,
      gender: seed.gender === "F" ? "Female" : "Male",
      maritalStatus: seed.maritalStatus || "unspecified",
      childrenStatus: seed.childrenStatus || "unspecified"
    },
    new Date()
  );
  const activeDosha = detectRelevantQuestionDosha(
    doshaReport,
    question,
    cLang,
    {
      shaniHouse: astro.shaniTransitHouseFromMoon,
      shaniNature: astro.shaniTransitNature,
      rashiName: astro.moonRashi
    },
    astro.ageYears
  );
  const domain = detectTopicDomain(question);
  const domainFocus = buildDomainFocusMeta(domain, astro, lang);
  const pDict = PLANET_NAMES_I18N[cLang] || PLANET_NAMES_I18N.en;

  const chartBasis: ReelsBonusChartBasis = {
    lagna: astro.lagnaName,
    moonSign: astro.moonRashi,
    nakshatra: astro.nakshatra,
    pada: astro.pada,
    currentDasha: astro.currentDashaText,
    shaniTransit: `${astro.shaniTransitHouseFromMoon} (${astro.shaniTransitNature})`,
    guruTransit: `${astro.guruTransitHouseFromMoon} (${astro.guruTransitNature})`
  };

  const activeKey = (
    apiKey ||
    (typeof import.meta !== "undefined"
      ? (import.meta as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY
      : "") ||
    ""
  ).trim();

  // 2. Primary Narration Path: Gemini (`gemini-3.5-flash-lite`, 3 retries, pure chart grounding)
  if (activeKey) {
    const retroPlanets = (astro.kundli.planets || [])
      .filter((pl) => pl.isRetrograde && pl.name !== "Rahu" && pl.name !== "Ketu")
      .map((pl) => pDict[pl.name] || pl.name)
      .join(", ");

    const priorContext =
      priorEntries.length > 0
        ? `\nPrevious bonus question already answered:\nQ1: "${priorEntries[0]!.question}"\nKeep tone consistent and do not contradict earlier timing or placements.`
        : "";

    const prompt = `You are ${priestName}, a deeply compassionate, revered Vedic astrologer and temple priest of Sri Kshetra Gokarna (Baggona Panchanga), personally opening ${devoteeName}'s Janma Kundali palm-leaf chart to answer their heartfelt bonus question.

LANGUAGE MANDATE (ZERO COMPROMISE):
- Write EXCLUSIVELY in ${LANG_FULL_NAME[lang]}.
- Use ONLY the pure native script of ${lang}. ZERO English words or Latin script in Indic output.
- If Marathi (mr), write authentic, natural, emotionally warm MARATHI (e.g., "आहे", "तुमच्या", "होईल", "मिळेल", "नाही"), NOT Hindi!
- Always address devotee as "${devoteeName}" and refer to yourself gently as "${priestName}" if signing off.
- NO markdown (**bold**, ## headings, bullets, numbered lists). Pure flowing spoken narration.

EXACT LIVE MATHEMATICAL CHART DATA (100% VERIFIED — DO NOT INVENT OR CONTRADICT):
- Devotee Name: ${devoteeName} (Age: ${astro.ageYears}, Place: ${place}, Gender: ${seed.gender === "F" ? "Female" : "Male"})
- Lagna (Ascendant): ${astro.lagnaName} (Lord: ${astro.lagnaLord} in House ${astro.lagnaLordHouse})
- Moon Rashi: ${astro.moonRashi} | Nakshatra: ${astro.nakshatra} (Pada ${astro.pada})
- Active Vimshottari Dasha-Bhukti: ${astro.currentDashaText}
- Relevant Domain Focus: ${domainFocus.domainName} (House ${domainFocus.houseLabel}, Sign: ${domainFocus.sign}, Lord: ${domainFocus.lord} placed in House ${domainFocus.lordHouse})
- Live Saturn Gochara from Moon: House ${astro.shaniTransitHouseFromMoon} (${astro.shaniTransitNature}, Sign: ${astro.shaniTransitSign})
- Live Jupiter Gochara from Moon: House ${astro.guruTransitHouseFromMoon} (${astro.guruTransitNature}, Sign: ${astro.guruTransitSign})
- Retrograde Natal Planets: ${retroPlanets || "None"}
- Active Relevant Dosha: ${activeDosha.hasDosha ? `${activeDosha.doshaName} — ${activeDosha.technicalWhy} — Recommended Sattvic Parihara: ${activeDosha.recommendedPooja}` : "No acute domain Dosha active"}
- Planets Summary: ${astro.planetsSummary}
- Age-Stage Tone: ${astro.agePsychProfile?.toneDirective || "compassionate, grounded, age-appropriate"}
- Emotional Pulse: ${astro.agePsychProfile?.corePsychologicalConcern || "clarity, peace, and steady progress"}
${priorContext}

DEVOTEE'S HEARTFELT QUESTION:
"${question}"

STRICT OUTPUT STRUCTURE (MANDATORY):
- Output EXACTLY 2 rich, deeply emotional, beautifully narrated paragraphs separated by a single blank line.
- EACH paragraph MUST be 6 to 7 full, flowing sentences (approximately 6–7 visual lines per paragraph on mobile/desktop).
- Paragraph 1: Warmly acknowledge ${devoteeName} and the real emotional weight behind their question so they feel deeply seen and understood ("this is exactly what I am living through!"). Weave in the EXACT chart placements (Lagna, Lagna lord & house, Moon Rashi, Nakshatra & Pada, relevant domain Bhava & lord placement, retrograde/dosha insight if relevant) gently in priest narration — never dry textbook bullets.
- Paragraph 2: Deliver crystal-clear timing and trajectory from their running ${astro.currentDashaText} and live Saturn/Jupiter Gochara houses, give grounded reassuring wisdom tailored to their age, include one gentle Sattvic spiritual remedy (zero fear-mongering!), and end with a heartfelt blessing from ${priestName}.`;

    try {
      const rawOut = await askGemini(question, prompt, activeKey, lang, {
        raw: true,
        temperature: 0.72,
        retries: 3,
        retryDelay: 1500,
        timeoutMs: 18000
      });
      const paras = splitIntoTwoRichParagraphs(rawOut);
      const validLength =
        paras.length === 2 && paras[0]!.length >= 160 && paras[1]!.length >= 160;
      const validScript =
        lang === "en" ||
        (paras.every((p) => !needsTranslationInTargetLang(p, lang)) &&
          !rawOut.toLowerCase().includes("api key"));

      if (validLength && validScript) {
        return {
          question,
          answer: paras.join("\n\n"),
          paragraphs: paras,
          chartBasis,
          engineUsed: "gemini"
        };
      }
    } catch (err) {
      console.warn("[ReelsBonusEngine] Gemini unavailable, using rich multi-engine fallback:", err);
    }
  }

  // 3. Zero-Compromise Multi-Engine Fallback (2 rich paragraphs × 6–7 sentences in pure target script!)
  const fallbackParas = buildRichDeterministicTwoParagraphAnswer({
    lang,
    devoteeName,
    priestName,
    question,
    astro,
    domainFocus,
    doshaName: activeDosha.hasDosha ? activeDosha.doshaName : undefined,
    remedySuggestion: activeDosha.hasDosha ? activeDosha.recommendedPooja : undefined
  });

  return {
    question,
    answer: fallbackParas.join("\n\n"),
    paragraphs: fallbackParas,
    chartBasis,
    engineUsed: "deterministic_engines"
  };
}
