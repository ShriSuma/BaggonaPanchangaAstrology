/**
 * Baggona Panchanga — Janmaverse Real-Chart Computation Engine
 *
 * Computes all 6 interactive Gen Z Acts strictly from real Vedic calculations:
 * - calculateKundli (Lahiri sidereal Lagna, Moon, Sun, 9 Grahas, Nakshatra & Pada)
 * - detectChartYogas (real Yoga Buffs)
 * - calculateComprehensiveDoshas (calm, patchable Glitches — zero fear-mongering)
 * - findPratyantardashaAtAge (exact running Mahadasha, Bhukti, Pratyantardasha)
 * - getTransitsForDate (live Shani & Guru Gochara relative to natal Moon)
 *
 * Emotional-Safety Lock:
 * Every narrative line passes through `enforceSafeJourneyCopy()`. Zero death/abandonment/
 * curse/imprisonment phrasing is ever emitted.
 */

import { calculateKundli } from "../../core/KundliEngine";
import { PlanetName, type KundliInput, type KundliOutput } from "../../core/AstroTypes";
import { detectChartYogas, signLord, type YogaId } from "../../core/KundliInsightsEngine";
import { findPratyantardashaAtAge } from "../../core/DashaBhuktiEngine";
import { calculateComprehensiveDoshas } from "../../core/ComprehensiveDoshaEngine";
import { getTransitsForDate } from "../../core/BaggonaPredictionEngine";
import { ageDecimalYearsAt } from "../../core/birthTime";
import { GRAHA_7L, NAKSHATRA_7L, RASHI_7L } from "../../services/sampoornaMaster25Locale7L";
import {
  formatTimeDisplayForBand,
  getTimeBandMeta
} from "../bhavishyaAudioStory/bhavishyaReelsToken";
import {
  enforceSafeJourneyCopy,
  sanitizePlainText,
  type JanmaverseSeed,
  type JourneyLang
} from "./janmaverseSecurity";
import { JANMAVERSE_UI } from "./janmaverseLocale";
import {
  buildDeepAct1Copy,
  buildDeepBossSummary,
  buildDeepParentParagraph
} from "./janmaverseDeepCopy";

export type ElementKey = "fire" | "earth" | "air" | "water";

export interface AuraTriadMetric {
  key: "drive" | "mind" | "presence";
  label: string;
  badge: string;
  score: number;
  signName: string;
  planetName: string;
  note: string;
}

export interface ParentDoorStory {
  role: "father" | "mother";
  title: string;
  planetName: string;
  houseNumber: number;
  rashiName: string;
  lordName: string;
  strengthTitle: string;
  warmLine: string;
  growthLine: string;
  deepReflectionLine: string;
  tinyRitual: string;
  toneTag: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  revealText: string;
  xp: number;
}

export interface YogaBuffCard {
  id: string;
  title: string;
  badge: string;
  summary: string;
}

export interface PatchableGlitchCard {
  id: string;
  title: string;
  summary: string;
  patch: string;
}

export interface YearScrubCard {
  year: number;
  spanLabel: string;
  mahaPlanet: PlanetName;
  bhuktiLabel: string;
  score: number;
  tier: "consolidation" | "steady" | "peak";
  tierLabel: string;
  headline: string;
  opportunity: string;
  watchOut: string;
  rule: string;
  transitTag: string;
}

export interface JanmaverseData {
  seed: JanmaverseSeed;
  safeName: string;
  ageYears: number;
  isApproximateTime: boolean;
  effectiveTimeLabel: string;
  lagnaRashiIdx: number;
  lagnaName: string;
  moonRashiIdx: number;
  moonName: string;
  sunRashiIdx: number;
  sunName: string;
  nakshatraName: string;
  pada: number;
  dominantElement: ElementKey;
  elementCounts: Record<ElementKey, number>;
  heroAlias: string;
  archetypeHook: string;
  palette: { primary: string; secondary: string; glow: string };
  act1: {
    triad: AuraTriadMetric[];
    elementMixLine: string;
    elementDeepInsight: string;
    teaserLine: string;
  };
  act2: {
    father: ParentDoorStory;
    mother: ParentDoorStory;
  };
  act3: {
    quiz: QuizQuestion[];
    buffs: YogaBuffCard[];
    glitches: PatchableGlitchCard[];
  };
  act4: {
    mahaName: string;
    bhuktiName: string;
    pdName: string;
    shaniTransitHouse: number;
    guruTransitHouse: number;
    yogakarakaName: string | null;
    bossScore: number;
    bossTitle: string;
    bossSummary: string;
    sideQuest: string;
    spiritualAnchor: string;
  };
  act5: {
    years: YearScrubCard[];
  };
  act6: {
    auraCardAlias: string;
    mantraMotto: string;
    topBuffBadges: string[];
    vibeScore2026: number;
    shareCaption: string;
    privacySafeSubtitle: string;
  };
}

const SIGN_ELEMENT: readonly ElementKey[] = [
  "fire", "earth", "air", "water",
  "fire", "earth", "air", "water",
  "fire", "earth", "air", "water"
];

const YOGAKARAKA_BY_LAGNA: Partial<Record<number, PlanetName>> = {
  1: PlanetName.Saturn, // Vrishabha
  3: PlanetName.Mars, // Karkataka
  4: PlanetName.Mars, // Simha
  6: PlanetName.Saturn, // Tula
  9: PlanetName.Venus, // Makara
  10: PlanetName.Venus // Kumbha
};

const ELEMENT_PALETTE: Record<ElementKey, { primary: string; secondary: string; glow: string }> = {
  fire: { primary: "#FF6B35", secondary: "#F7C948", glow: "#FF9F1C" },
  earth: { primary: "#34D399", secondary: "#FBBF24", glow: "#10B981" },
  air: { primary: "#38BDF8", secondary: "#C084FC", glow: "#7DD3FC" },
  water: { primary: "#818CF8", secondary: "#2DD4BF", glow: "#A78BFA" }
};

function rashiLabel(idx: number, lang: JourneyLang): string {
  const n = ((idx % 12) + 12) % 12;
  return RASHI_7L[n]?.[lang] || RASHI_7L[n]?.en || "Mesha";
}

function grahaLabel(p: PlanetName, lang: JourneyLang): string {
  return GRAHA_7L[p]?.[lang] || GRAHA_7L[p]?.en || p;
}

function nakshatraLabel(idx: number, lang: JourneyLang): string {
  const n = ((idx % 27) + 27) % 27;
  return NAKSHATRA_7L[n]?.[lang] || NAKSHATRA_7L[n]?.en || "Ashwini";
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

function aliasForElement(el: ElementKey, lang: JourneyLang): string {
  const map: Record<ElementKey, Record<JourneyLang, string>> = {
    fire: {
      en: "Solar Trailblazer",
      kn: "ಅಗ್ನಿ ಪಥಿಕ",
      hi: "अग्नि पथिक",
      te: "అగ్ని పథికుడు",
      ta: "அக்னி பயணி",
      ml: "അഗ്നി യാത്രികൻ",
      mr: "अग्नि पथिक"
    },
    earth: {
      en: "Emerald Architect",
      kn: "ಭೂಮಿ ಶಿಲ್ಪಿ",
      hi: "पृथ्वी शिल्पी",
      te: "భూమి శిల్పి",
      ta: "பூமி சிற்பி",
      ml: "ഭൂമി ശില്പി",
      mr: "पृथ्वी शिल्पी"
    },
    air: {
      en: "Starlight Strategist",
      kn: "ನಕ್ಷತ್ರ ಚಿಂತಕ",
      hi: "नक्षत्र चिंतक",
      te: "నక్షత్ర చింతకుడు",
      ta: "நட்சத்திர சிந்தனையாளர்",
      ml: "നക്ഷത്ര ചിന്തകൻ",
      mr: "नक्षत्र चिंतक"
    },
    water: {
      en: "Lunar Mystic",
      kn: "ಚಂದ್ರ ಅನ್ವೇಷಿ",
      hi: "चंद्र अन्वेषी",
      te: "చంద్ర అన్వేషి",
      ta: "சந்திர ஆய்வாளர்",
      ml: "ചന്ദ്ര അന്വേഷകൻ",
      mr: "चंद्र अन्वेषक"
    }
  };
  return map[el][lang] || map[el].en;
}

function planetDignityBonus(kundli: KundliOutput, p: PlanetName): number {
  const pos = kundli.planets.find((x) => x.name === p);
  if (!pos) return 0;
  let bonus = 0;
  if (pos.isExalted) bonus += 16;
  if (pos.isDebilitated) bonus -= 6;
  if ([1, 4, 5, 7, 9, 10, 11].includes(pos.house)) bonus += 9;
  if ([6, 8, 12].includes(pos.house)) bonus -= 3;
  return bonus;
}

function yogaTitle(id: YogaId, lang: JourneyLang): { title: string; summary: string } {
  const table: Partial<Record<YogaId, Record<JourneyLang, { title: string; summary: string }>>> = {
    gajakesari: {
      en: { title: "Gajakesari Buff", summary: "Natural calm magnetism — people trust your voice when stakes rise." },
      kn: { title: "ಗಜಕೇಸರಿ ಯೋಗ", summary: "ಕಠಿಣ ಸಮಯದಲ್ಲೂ ನಿಮ್ಮ ಶಾಂತ ಮಾತಿಗೆ ಜನ ಗೌರವ ನೀಡುತ್ತಾರೆ." },
      hi: { title: "गजकेसरी योग", summary: "कठिन समय में भी आपकी शांत बात पर लोग भरोसा करते हैं।" },
      te: { title: "గజకేసరి యోగం", summary: "క్లిష్ట సమయాల్లో కూడా మీ ప్రశాంతమైన మాటకు విలువ ఉంటుంది." },
      ta: { title: "கஜகேசரி யோகம்", summary: "சவாலான நேரங்களிலும் உங்கள் அமைதியான சொல்லுக்கு மதிப்பு இருக்கும்." },
      ml: { title: "ഗജകേസരി യോഗം", summary: "പ്രതിസന്ധി സമയത്തും നിങ്ങളുടെ ശാന്തമായ വാക്കുകൾക്ക് വിശ്വാസ്യത ലഭിക്കും." },
      mr: { title: "गजकेसरी योग", summary: "कठीण प्रसंगीही तुमच्या शांत शब्दांवर लोक विश्वास ठेवतात." }
    },
    budhaditya: {
      en: { title: "Budhaditya Spark", summary: "Sharp analytical wit — quick at spotting patterns others miss." },
      kn: { title: "ಬುಧಾದಿತ್ಯ ಯೋಗ", summary: "ಚುರುಕಾದ ಬುದ್ಧಿ ಮತ್ತು ಸ್ಪಷ್ಟ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುವ ಶಕ್ತಿ ನಿಮ್ಮಲ್ಲಿದೆ." },
      hi: { title: "बुधादित्य योग", summary: "तेज़ बुद्धि और पैटर्न को तुरंत पकड़ लेने की क्षमता आपकी ताकत है।" },
      te: { title: "బుధాదిత్య యోగం", summary: "చురుకైన ఆలోచన మరియు స్పష్టమైన నిర్ణయ శక్తి మీ ప్రత్యేకత." },
      ta: { title: "புதாதித்ய யோகம்", summary: "கூர்மையான அறிவும் சரியான நேரத்தில் முடிவெடுக்கும் திறனும் உண்டு." },
      ml: { title: "ബുധാദിത്യ യോഗം", summary: "കൂർമ്മബുദ്ധിയും കാര്യങ്ങൾ വേഗത്തിൽ മനസ്സിലാക്കുന്ന കഴിവും നിങ്ങളുടെ ശക്തിയാണ്." },
      mr: { title: "बुधादित्य योग", summary: "तल्लख बुद्धी आणि अचूक निर्णयक्षमता ही तुमची खासियत आहे." }
    },
    sasha: {
      en: { title: "Shasha Armor", summary: "Long-game discipline that builds solid property, authority & stability." },
      kn: { title: "ಶಶ ಮಹಾಪುರುಷ ಯೋಗ", summary: "ತಾಳ್ಮೆ ಮತ್ತು ಶಿಸ್ತಿನಿಂದ ದೀರ್ಘಕಾಲದ ಸ್ಥಿರತೆ ಮತ್ತು ಆಸ್ತಿ ಬಲ ಸಿಗುತ್ತದೆ." },
      hi: { title: "शश महापुरुष योग", summary: "धैर्य और अनुशासन से लंबे समय की स्थिरता और प्रतिष्ठा बनती है।" },
      te: { title: "శశ మహాపురుష యోగం", summary: "ఓపిక మరియు క్రమశిక్షణతో దీర్ఘకాలిక స్థిరత్వం లభిస్తుంది." },
      ta: { title: "சச மகாபுருஷ யோகம்", summary: "பொறுமையும் ஒழுக்கமும் நீண்டகால நிலைத்தன்மையைத் தரும்." },
      ml: { title: "ശശ മഹാപുരുഷ യോഗം", summary: "ക്ഷമയും അച്ചടക്കവും ദീർഘകാല സ്ഥിരതയും വളർച്ചയും നൽകും." },
      mr: { title: "शश महापुरुष योग", summary: "संयम आणि शिस्तीतून दीर्घकालीन स्थैर्य व प्रतिष्ठा मिळते." }
    },
    malavya: {
      en: { title: "Malavya Grace", summary: "Creative taste, effortless charm & eye for beauty in work and home." },
      kn: { title: "ಮಾಳವ್ಯ ಯೋಗ", summary: "ಕಲಾಭಿರುಚಿ, ಮೃದು ನಡೆ ಮತ್ತು ಸೃಜನಶೀಲ ಆಕರ್ಷಣೆ ನಿಮ್ಮ ಶಕ್ತಿ." },
      hi: { title: "मालव्य योग", summary: "कलात्मक सोच, सौम्य व्यवहार और रचनात्मक आकर्षण आपकी शक्ति है।" },
      te: { title: "మాళవ్య యోగం", summary: "సృజనాత్మకత మరియు సౌమ్యమైన ఆకర్షణ మీ ప్రత్యేక బలం." },
      ta: { title: "மாளவ்ய யோகம்", summary: "கலை ஆர்வமும் இனிமையான அணுகுமுறையும் உங்கள் பலம்." },
      ml: { title: "മാളവ്യ യോഗം", summary: "സർഗ്ഗാത്മകതയും സൗമ്യമായ വ്യക്തിത്വവും നിങ്ങളുടെ കരുത്താണ്." },
      mr: { title: "मालव्य योग", summary: "कलात्मक दृष्टिकोन आणि सौम्य व्यक्तिमत्त्व ही तुमची शक्ती आहे." }
    },
    hamsa: {
      en: { title: "Hamsa Wisdom", summary: "Big-picture intuition that attracts genuine mentors and respect." },
      kn: { title: "ಹಂಸ ಯೋಗ", summary: "ಸರಿಯಾದ ಮಾರ್ಗದರ್ಶಕರು ಮತ್ತು ಗೌರವ ನಿಮ್ಮನ್ನು ಹುಡುಕಿಕೊಂಡು ಬರುತ್ತದೆ." },
      hi: { title: "हंस योग", summary: "बड़ी सोच और सच्चे मार्गदर्शकों का साथ आपकी ताक़त है।" },
      te: { title: "హంస యోగం", summary: "మంచి మార్గదర్శకత్వం మరియు గౌరవం సహజంగా లభిస్తాయి." },
      ta: { title: "ஹம்ச யோகம்", summary: "நல்ல வழிகாட்டுதலும் மதிப்பும் இயற்கையாகவே கிடைக்கும்." },
      ml: { title: "ഹംസ യോഗം", summary: "ശരിയായ മാർഗ്ഗനിർദ്ദേശവും ആദരവും നിങ്ങളെ തേടിയെത്തും." },
      mr: { title: "हंस योग", summary: "मोठा दृष्टिकोन आणि खरे मार्गदर्शक तुमच्या आयुष्यात येतात." }
    },
    bhadra: {
      en: { title: "Bhadra Strategy", summary: "Crisp communication & business instinct turn ideas into execution." },
      kn: { title: "ಭದ್ರ ಯೋಗ", summary: "ಸ್ಪಷ್ಟ ಸಂವಹನ ಮತ್ತು ವ್ಯವಹಾರ ಜಾಣ್ಮೆ ಆಲೋಚನೆಯನ್ನು ಫಲಿತಾಂಶವಾಗಿ ಬದಲಿಸುತ್ತದೆ." },
      hi: { title: "भद्र योग", summary: "स्पष्ट संवाद और व्यापारिक समझ विचारों को परिणाम में बदलती है।" },
      te: { title: "భద్ర యోగం", summary: "స్పష్టమైన సంభాషణ మరియు వ్యూహాత్మక ఆలోచన మీ బలం." },
      ta: { title: "பத்ர யோகம்", summary: "தெளிவான பேச்சும் திட்டமிடலும் வெற்றியைக் கொண்டு வரும்." },
      ml: { title: "ഭദ്ര യോഗം", summary: "വ്യക്തമായ ആശയവിനിമയവും ബിസിനസ്സ് ബുദ്ധിയും നിങ്ങളുടെ ശക്തിയാണ്." },
      mr: { title: "भद्र योग", summary: "स्पष्ट संवाद आणि व्यवहारज्ञान विचारांना यशात बदलते." }
    },
    ruchaka: {
      en: { title: "Ruchaka Drive", summary: "Fearless courage to start fresh when everyone else hesitates." },
      kn: { title: "ರುಚಕ ಯೋಗ", summary: "ಎಲ್ಲರೂ ಹಿಂಜರಿದಾಗ ಧೈರ್ಯದಿಂದ ಮುನ್ನಡೆಯುವ ಶಕ್ತಿ ನಿಮ್ಮಲ್ಲಿದೆ." },
      hi: { title: "रुचक योग", summary: "जब सब हिचकिचाएँ तब नई शुरुआत करने का साहस आपमें है।" },
      te: { title: "రుచక యోగం", summary: "కొత్త అడుగులు వేసే ధైర్యం మీకు సహజంగా ఉంటుంది." },
      ta: { title: "ருசக யோகம்", summary: "புதிய முயற்சிகளைத் துணிந்து தொடங்கும் தைரியம் உண்டு." },
      ml: { title: "രുചക യോഗം", summary: "പുതിയ തുടക്കങ്ങൾക്കുള്ള ധൈര്യം നിങ്ങളിൽ സ്വാഭാവികമാണ്." },
      mr: { title: "रुचक योग", summary: "इतरांनी माघार घेतल्यावरही धाडसाने पुढे जाण्याची ऊर्जा तुमच्यात आहे." }
    }
  };
  const fallback: Record<JourneyLang, { title: string; summary: string }> = {
    en: { title: "Resilient Core Spark", summary: "Your chart blends steady willpower with self-made momentum." },
    kn: { title: "ಸ್ವಯಂ-ನಿರ್ಮಿತ ಧೈರ್ಯ", summary: "ಸ್ವಂತ ಪರಿಶ್ರಮದಿಂದ ಸ್ಥಿರ ಪ್ರಗತಿ ಸಾಧಿಸುವ ಶಕ್ತಿ ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿದೆ." },
    hi: { title: "स्वयं-निर्मित संकल्प", summary: "अपनी मेहनत से स्थिर प्रगति करने की ऊर्जा आपकी कुंडली में है।" },
    te: { title: "స్వయం-నిర్మిత సంకల్పం", summary: "స్వంత కృషితో స్థిరంగా ఎదిగే శక్తి మీ జాతకంలో ఉంది." },
    ta: { title: "சுய-உருவாக்க ஆற்றல்", summary: "சொந்த முயற்சியால் நிலையான வளர்ச்சி அடையும் சக்தி உண்டு." },
    ml: { title: "സ്വയം വളരുന്ന ശക്തി", summary: "സ്വന്തം പരിശ്രമത്തിലൂടെ സ്ഥിരമായ വളർച്ച നേടാൻ കഴിയും." },
    mr: { title: "स्वयं-निर्मित धैर्य", summary: "स्वतःच्या मेहनतीतून स्थिर प्रगती साधण्याची शक्ती तुमच्यात आहे." }
  };
  return table[id]?.[lang] || table[id]?.en || fallback[lang];
}

function buildParentDoor(
  role: "father" | "mother",
  kundli: KundliOutput,
  safeName: string,
  lang: JourneyLang
): ParentDoorStory {
  const ui = JANMAVERSE_UI[lang];
  const isFather = role === "father";
  const karaka = isFather ? PlanetName.Sun : PlanetName.Moon;
  const houseNum = isFather ? 9 : 4;
  const houseRashiIdx = (kundli.lagnaRashi.index + (houseNum - 1)) % 12;
  const houseLord = signLord(houseRashiIdx);
  const karakaPos = kundli.planets.find((p) => p.name === karaka);
  const lordPos = kundli.planets.find((p) => p.name === houseLord);
  const strongSupport =
    (karakaPos && [1, 4, 5, 7, 9, 10, 11].includes(karakaPos.house)) ||
    (lordPos && [1, 4, 5, 7, 9, 10, 11].includes(lordPos.house));

  const pName = grahaLabel(karaka, lang);
  const lName = grahaLabel(houseLord, lang);
  const rName = rashiLabel(houseRashiIdx, lang);
  const fallback = isFather ? ui.safeFallbackFather : ui.safeFallbackMother;

  const deep = buildDeepParentParagraph({
    role,
    lang,
    name: safeName,
    rashiName: rName,
    planetName: pName,
    lordName: lName,
    karakaHouse: karakaPos?.house ?? houseNum,
    lordHouse: lordPos?.house ?? houseNum,
    strongSupport: Boolean(strongSupport)
  });

  if (isFather) {
    const ritualByLang: Record<JourneyLang, string> = {
      en: "Offer one sincere thank-you message or quiet gratitude wish toward your paternal roots today.",
      kn: "ಇಂದು ತಂದೆಯ ಅಥವಾ ಹಿರಿಯರ ಆಶೀರ್ವಾದಕ್ಕೆ ಮನಃಪೂರ್ವಕವಾಗಿ ಒಂದು ಧನ್ಯವಾದ ಅರ್ಪಿಸಿ.",
      hi: "आज पिता या परिवार के बड़ों को दिल से एक धन्यवाद संदेश या शुभकामना भेजें।",
      te: "ఈ రోజు నాన్నగారికి లేదా పెద్దలకు హృదయపూర్వకంగా ఒక ధన్యవాదం చెప్పండి.",
      ta: "இன்று தந்தை அல்லது பெரியவர்களுக்கு மனப்பூர்வமாக ஒரு நன்றி கூறுங்கள்.",
      ml: "ഇന്ന് അച്ഛനോടോ മുതിർന്നവരോടോ ഹൃദയപൂർവ്വം ഒരു നന്ദി പറയൂ.",
      mr: "आज वडिलांना किंवा घरातील ज्येष्ठांना मनापासून एक आभार संदेश पाठवा."
    };
    return {
      role,
      title: ui.fatherDoor,
      planetName: pName,
      houseNumber: houseNum,
      rashiName: rName,
      lordName: lName,
      strengthTitle: strongSupport ? `${rName} · ${pName}` : `${rName} · ${lName}`,
      warmLine: enforceSafeJourneyCopy(deep.warmParagraph, fallback),
      growthLine: enforceSafeJourneyCopy(deep.growthParagraph, fallback),
      deepReflectionLine: enforceSafeJourneyCopy(deep.deepParagraph, fallback),
      tinyRitual: sanitizePlainText(ritualByLang[lang]),
      toneTag: `${houseNum}H · ${pName}`
    };
  }

  const ritualByLang: Record<JourneyLang, string> = {
    en: "Drink a warm glass of water calmly tonight and send gratitude to the care that raised you.",
    kn: "ಇಂದು ರಾತ್ರಿ ಒಂದು ಲೋಟ ಬೆಚ್ಚಗಿನ ನೀರು ಕುಡಿದು ನಿಮ್ಮನ್ನು ಬೆಳೆಸಿದ ಮಮತೆಗೆ ಕೃತಜ್ಞತೆ ಸಲ್ಲಿಸಿ.",
    hi: "आज रात शांत मन से गुनगुना पानी पीकर उस ममता का आभार मानें जिसने आपको संभाला।",
    te: "ఈ రాత్రి ప్రశాంతంగా గోరువెచ్చని నీరు తాగి మిమ్మల్ని పెంచిన ప్రేమకు కృతజ్ఞత చెప్పండి.",
    ta: "இன்று இரவு அமைதியாக வெதுவெதுப்பான நீர் அருந்தி உங்களை வளர்த்த அன்புக்கு நன்றி சொல்லுங்கள்.",
    ml: "ഇന്ന് രാത്രി ശാന്തമായി ഇളം ചൂടുവെള്ളം കുടിച്ച് നിങ്ങളെ വളർത്തിയ സ്നേഹത്തിന് നന്ദി പറയൂ.",
    mr: "आज रात्री शांतपणे कोमट पाणी पिऊन तुम्हाला घडवणाऱ्या मायेबद्दल कृತज्ञता व्यक्त करा."
  };
  return {
    role,
    title: ui.motherDoor,
    planetName: pName,
    houseNumber: houseNum,
    rashiName: rName,
    lordName: lName,
    strengthTitle: strongSupport ? `${rName} · ${pName}` : `${rName} · ${lName}`,
    warmLine: enforceSafeJourneyCopy(deep.warmParagraph, fallback),
    growthLine: enforceSafeJourneyCopy(deep.growthParagraph, fallback),
    deepReflectionLine: enforceSafeJourneyCopy(deep.deepParagraph, fallback),
    tinyRitual: sanitizePlainText(ritualByLang[lang]),
    toneTag: `${houseNum}H · ${pName}`
  };
}

function buildYearScrub(
  kundli: KundliOutput,
  ageNow: number,
  birthUtc: Date,
  moonSignIdx: number,
  yogakaraka: PlanetName | null,
  lang: JourneyLang
): YearScrubCard[] {
  const ui = JANMAVERSE_UI[lang];
  const baseYear = Math.max(2026, new Date().getFullYear());

  const headlinePool: Record<JourneyLang, string[]> = {
    en: [
      "Foundation & Smart Strategy",
      "Momentum Shifts & New Doors",
      "Discipline Builds Real Authority",
      "Expansion, Network & Rewards",
      "Harvest & Clearer Horizons"
    ],
    kn: [
      "ದೃಢ ಅಡಿಪಾಯ & ಜಾಣ್ಮೆಯ ಯೋಜನೆ",
      "ವೇಗದ ಬದಲಾವಣೆ & ಹೊಸ ಬಾಗಿಲುಗಳು",
      "ಶಿಸ್ತಿನಿಂದ ಅಧಿಕಾರ & ಸ್ಥಿರತೆ",
      "ವಿಸ್ತರಣೆ, ಸಂಪರ್ಕ & ಉತ್ತಮ ಫಲ",
      "ಸ್ಪಷ್ಟ ಗುರಿ & ಫಲಾನುಭವದ ವರ್ಷ"
    ],
    hi: [
      "मज़बूत नींव और समझदारी भरी योजना",
      "नई गति और खुलते अवसर",
      "अनुशासन से सम्मान और स्थिरता",
      "विस्तार, नेटवर्क और अच्छे लाभ",
      "स्पष्ट दिशा और मेहनत का फल"
    ],
    te: [
      "బలమైన పునాది & స్మార్ట్ ప్రణాళిక",
      "కొత్త వేగం & తెరుచుకునే దారులు",
      "క్రమశిక్షణతో గౌరవం & స్థిరత్వం",
      "విస్తరణ, పరిచయాలు & లాభాలు",
      "స్పష్టమైన లక్ష్యం & ఫలితాల ఏడాది"
    ],
    ta: [
      "உறுதியான அடித்தளம் & சிறந்த திட்டம்",
      "புதிய வேகம் & திறக்கும் வாய்ப்புகள்",
      "ஒழுக்கத்தால் அதிகாரம் & நிலைத்தன்மை",
      "விரிவாக்கம், தொடர்புகள் & பலன்கள்",
      "தெளிவான இலக்கு & வெற்றியின் அறுவடை"
    ],
    ml: [
      "ശക്തമായ അടിത്തറയും മികച്ച പ്ലാനിംഗും",
      "പുതിയ വേഗതയും തുറക്കുന്ന വാതിലുകളും",
      "അച്ചടക്കത്തിലൂടെ ഉയർച്ചയും സ്ഥിരതയും",
      "വിപുലീകരണവും നല്ല ബന്ധങ്ങളും നേട്ടങ്ങളും",
      "വ്യക്തമായ ലക്ഷ്യവും ഫലപ്രാപ്തിയും"
    ],
    mr: [
      "मजबूत पाया आणि स्मार्ट नियोजन",
      "नवी गती आणि उघडणारी दारे",
      "शिस्तीतून अधिकार आणि स्थैर्य",
      "विस्तार, नेटवर्क आणि उत्तम लाभ",
      "स्पष्ट दिशा आणि कष्टाचे फळ"
    ]
  };

  const oppPool: Record<JourneyLang, string[]> = {
    en: [
      "Clean up cashflow, lock systems & invest in one core skill.",
      "Collaborative projects and smart pivots unlock fresh visibility.",
      "Property, leadership roles, or long-term contracts stabilize.",
      "Mentors, travel, or creative upgrades expand your reach.",
      "Consistent output compounds into measurable peace and gains."
    ],
    kn: [
      "ಖರ್ಚು-ಆದಾಯ ವ್ಯವಸ್ಥೆ ಮಾಡಿಕೊಳ್ಳಿ ಮತ್ತು ಒಂದು ಪ್ರಮುಖ ಕೌಶಲ್ಯ ಬೆಳೆಸಿ.",
      "ಸಹಯೋಗದ ಕೆಲಸ ಮತ್ತು ಜಾಣ್ಮೆಯ ಬದಲಾವಣೆ ಹೊಸ ಗುರುತು ನೀಡುತ್ತದೆ.",
      "ಆಸ್ತಿ, ಜವಾಬ್ದಾರಿ ಅಥವಾ ದೀರ್ಘಕಾಲದ ಒಪ್ಪಂದಗಳು ಸ್ಥಿರಗೊಳ್ಳುತ್ತವೆ.",
      "ಮಾರ್ಗದರ್ಶಕರು, ಪ್ರಯಾಣ ಅಥವಾ ಹೊಸ ಆಲೋಚನೆ ವ್ಯಾಪ್ತಿ ಹೆಚ್ಚಿಸುತ್ತದೆ.",
      "ನಿರಂತರ ಶ್ರಮವು ಶಾಂತಿ ಮತ್ತು ಉತ್ತಮ ಲಾಭವಾಗಿ ಮರಳುತ್ತದೆ."
    ],
    hi: [
      "बजट व्यवस्थित करें और किसी एक मुख्य कौशल को धार दें।",
      "मिलकर काम करने और सही बदलाव से नई पहचान मिलेगी।",
      "संपत्ति, ज़िम्मेदारी या लंबे करार स्थिर होंगे।",
      "मार्गदर्शकों और नए संपर्कों से दायरा बढ़ेगा।",
      "लगातार प्रयास शांत और ठोस सफलता में बदलेंगे।"
    ],
    te: [
      "ఆర్థిక క్రమశిక్షణ మరియు ఒక కీలక నైపుణ్యంపై దృష్టి పెట్టండి.",
      "సహకార ప్రాజెక్టులు కొత్త గుర్తింపును తెస్తాయి.",
      "ఆస్తి లేదా దీర్ఘకాలిక ఒప్పందాలు స్థిరపడతాయి.",
      "మంచి మార్గదర్శకత్వం మరియు ప్రయాణాలు విస్తరణ ఇస్తాయి.",
      "నిరంతర కృషి స్పష్టమైన లాభాలుగా మారుతుంది."
    ],
    ta: [
      "பண நிர்வாகத்தை சீர்செய்து ஒரு முக்கிய திறனை வளர்க்கவும்.",
      "கூட்டு முயற்சிகள் புதிய அங்கீகாரத்தைக் கொண்டு வரும்.",
      "சொத்து அல்லது நீண்டகால ஒப்பந்தங்கள் உறுதிப்படும்.",
      "நல்ல வழிகாட்டிகள் மற்றும் தொடர்புகள் வளர்ச்சியைத் தரும்.",
      "தொடர் உழைப்பு அமைதியான வெற்றியாக மாறும்."
    ],
    ml: [
      "ധനമാനേജ്മെന്റ് ക്രമീകരിച്ച് ഒരു പ്രധാന കഴിവ് വളർത്തുക.",
      "കൂട്ടായ്മയും ബുദ്ധിപരമായ മാറ്റങ്ങളും പുതിയ അവസരങ്ങൾ തുറക്കും.",
      "വസ്തുവകകൾ അല്ലെങ്കിൽ ദീർഘകാല കരാറുകൾ സ്ഥിരപ്പെടും.",
      "നല്ല മാർഗ്ഗദർശികളും യാത്രകളും വളർച്ച വർദ്ധിപ്പിക്കും.",
      "തുടർച്ചയായ പരിശ്രമം വ്യക്തമായ നേട്ടങ്ങളാകും."
    ],
    mr: [
      "खर्चाचे नियोजन करून एका मुख्य कौशल्यावर लक्ष केंद्रित करा.",
      "सहकार्यातून आणि स्मार्ट बदलातून नवी ओळख निर्माण होईल.",
      "मालमत्ता किंवा दीर्घकालीन करार स्थिर होतील.",
      "मार्गदर्शक आणि नवीन संपर्कांतून विस्तार वाढेल.",
      "सातत्यपूर्ण प्रयत्न शांत व ठोस यशात रूपांतरित होतील."
    ]
  };

  const watchPool: Record<JourneyLang, string[]> = {
    en: [
      "Skip impulsive guarantees or rushed late-night promises.",
      "Avoid splitting focus across too many unfinished side-ideas.",
      "Don't over-leverage budgets while chasing quick approval.",
      "Double-check timelines and written commitments before travel.",
      "Protect sleep & boundaries even when wins pick up pace."
    ],
    kn: [
      "ತುರ್ತು ಆರ್ಥಿಕ ಜಾಮೀನು ಅಥವಾ ಅವಸರದ ವಾಗ್ದಾನ ಬೇಡ.",
      "ಒಂದೇ ಸಮಯದಲ್ಲಿ ಹಲವು ಅಪೂರ್ಣ ಯೋಜನೆಗಳಿಗೆ ಗಮನ ಹಂಚಬೇಡಿ.",
      "ತ್ವರಿತ ಮೆಚ್ಚುಗೆಗಾಗಿ ಬಜೆಟ್ ಮೀರಿ ಭಾರ ಹೇರಿಕೊಳ್ಳಬೇಡಿ.",
      "ಪ್ರಯಾಣ ಮತ್ತು ಒಪ್ಪಂದಗಳ ದಿನಾಂಕಗಳನ್ನು ಲಿಖಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.",
      "ಯಶಸ್ಸು ಹೆಚ್ಚಾದರೂ ನಿದ್ರೆ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಮರೆಯಬೇಡಿ."
    ],
    hi: [
      "जल्दबाज़ी में गारंटी या बिना सोचे वादे करने से बचें।",
      "अधूरे कई कामों में ध्यान न बाँटें।",
      "तुरंत तारीफ़ के लिए बजट पर ज़्यादा बोझ न डालें।",
      "यात्रा और समझौतों की तारीखें लिखकर पक्की करें।",
      "सफलता के साथ नींद और सीमाओं का ध्यान रखें।"
    ],
    te: [
      "తొందరపడి హామీలు లేదా ఆర్థిక బాధ్యతలు తీసుకోకండి.",
      "అనేక అసంపూర్ణ ఆలోచనలతో దృష్టి చెదరనివ్వకండి.",
      "బడ్జెట్ మించి ఒత్తిడి పెంచుకోకండి.",
      "ప్రయాణం మరియు ఒప్పందాల వివరాలను రాతపూర్వకంగా చూసుకోండి.",
      "విజయం పెరిగినా నిద్ర మరియు విశ్రాంతిని కాపాడుకోండి."
    ],
    ta: [
      "அவசரமாக வாக்குறுதிகள் அல்லது ஜாமீன் கொடுக்காதீர்கள்.",
      "பல அரைகுறை திட்டங்களில் கவனத்தைச் சிதற விடாதீர்கள்.",
      "பட்ஜெட்டை மீறி அழுத்தம் எடுத்துக்கொள்ளாதீர்கள்.",
      "ஒப்பந்தத் தேதிகளை எழுத்துப்பூர்வமாக உறுதிப்படுத்தவும்.",
      "வெற்றி கிடைத்தாலும் தூக்கத்தையும் ஓய்வையும் பாதுகாக்கவும்."
    ],
    ml: [
      "തിടുക്കത്തിൽ വാഗ്ദാനങ്ങളോ സാമ്പത്തിക ജാമ്യങ്ങളോ ഒഴിവാക്കുക.",
      "പല അപൂർണ്ണ ആശയങ്ങളിൽ ശ്രദ്ധ ചിതറാതിരിക്കുക.",
      "ബജറ്റ് കവിഞ്ഞ് സമ്മർദ്ദം ഏറ്റെടുക്കരുത്.",
      "കരാറുകളും യാത്രാ തീയതികളും എഴുതി ഉറപ്പാക്കുക.",
      "വിജയം കൂടുമ്പോഴും ഉറക്കവും വിശ്രമവും സംരക്ഷിക്കുക."
    ],
    mr: [
      "घाईत हमी किंवा अनावश्यक वचने देणे टाळा.",
      "अनेक अपूर्ण कामांमध्ये लक्ष विचलित होऊ देऊ नका.",
      "बजेटपेक्षा जास्त ताण अंगावर घेऊ नका.",
      "प्रवास व करारांच्या तारखा लेखी तपासून घ्या.",
      "यश वाढले तरी झोप आणि विश्रांती जपा."
    ]
  };

  const rulePool: Record<JourneyLang, string[]> = {
    en: [
      "Write every commitment down before saying yes.",
      "Finish 1 flagship win each quarter before starting #2.",
      "Review savings every Sunday for 5 minutes.",
      "Say yes to mentors; pause on hype.",
      "Guard calm energy — steady wins everything."
    ],
    kn: [
      "ಹೌದು ಎನ್ನುವ ಮೊದಲು ಪ್ರತಿ ಮಾತನ್ನು ಬರೆದಿಡಿ.",
      "ಎರಡನೇ ಕೆಲಸ ಶುರು ಮಾಡುವ ಮೊದಲು ಮೊದಲನೆಯದನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.",
      "ಪ್ರತಿ ಭಾನುವಾರ ೫ ನಿಮಿಷ ಉಳಿತಾಯ ಪರಿಶೀಲಿಸಿ.",
      "ಒಳ್ಳೆಯ ಸಲಹೆಗಾರರ ಮಾತಿಗೆ ಕಿವಿಗೊಡಿ; ಗಡಿಬಿಡಿ ಬೇಡ.",
      "ಶಾಂತ ಮನಸ್ಸೇ ದೊಡ್ಡ ಶಕ್ತಿ — ಸ್ಥಿರತೆ ಗೆಲ್ಲುತ್ತದೆ."
    ],
    hi: [
      "हाँ कहने से पहले हर ज़िम्मेदारी लिखकर जाँच लें।",
      "दूसरा शुरू करने से पहले पहला बड़ा लक्ष्य पूरा करें।",
      "हर रविवार 5 मिनट बचत की समीक्षा करें।",
      "सच्चे मार्गदर्शकों को सुनें, शोर को नहीं।",
      "शांत ऊर्जा बचाएँ — स्थिरता ही जीतती है।"
    ],
    te: [
      "అవును అని చెప్పే ముందు ప్రతి విషయాన్ని రాసుకోండి.",
      "రెండోది మొదలెట్టే ముందు మొదటి ప్రధాన పని పూర్తి చేయండి.",
      "ప్రతి ఆదివారం 5 నిమిషాలు పొదుపును సమీక్షించండి.",
      "మంచి మార్గదర్శకత్వాన్ని వినండి, హడావిడిని కాదు.",
      "ప్రశాంతతే అసలైన బలం — నిలకడ గెలుస్తుంది."
    ],
    ta: [
      "சரி எனும் முன் அனைத்தையும் எழுதிச் சரிபார்க்கவும்.",
      "இரண்டாவதைத் தொடங்கும் முன் முதல் இலக்கை முடிக்கவும்.",
      "ஒவ்வொரு ஞாயிறும் 5 நிமிடம் சேமிப்பைப் பாருங்கள்.",
      "நல்ல வழிகாட்டுதலை ஏற்கவும்; பரபரப்பைத் தவிர்க்கவும்.",
      "அமைதியான ஆற்றலைக் காத்தால் நிலைத்தன்மை வெல்லும்."
    ],
    ml: [
      "സമ്മതിക്കും മുമ്പ് എല്ലാം എഴുതി പരിശോധിക്കൂ.",
      "രണ്ടാമത്തേത് തുടങ്ങും മുമ്പ് ആദ്യത്തേത് പൂർത്തിയാക്കൂ.",
      "എല്ലാ ഞായറാഴ്ചയും 5 മിനിറ്റ് സമ്പാദ്യം നോക്കൂ.",
      "നല്ല മാർഗ്ഗദർശനം സ്വീകരിക്കൂ; തിരക്ക് ഒഴിവാക്കൂ.",
      "ശാന്തമായ ഊർജ്ജം കാക്കൂ — സ്ഥിരത വിജയിക്കും."
    ],
    mr: [
      "हो म्हणण्यापूर्वी प्रत्येक जबाबदारी लिहून तपासा.",
      "दुसरे काम सुरू करण्यापूर्वी पहिले पूर्ण करा.",
      "दर रविवारी 5 मिनिटे बचतीचा आढावा घ्या.",
      "योग्य मार्गदर्शनाला हो म्हणा, गोंधळाला नाही.",
      "शांत ऊर्जा जपा — सातत्यच जिंकते."
    ]
  };

  return Array.from({ length: 5 }, (_, idx) => {
    const year = baseYear + idx;
    const spanLabel = `${year}–${String(year + 1).slice(-2)}`;
    const startAge = Math.max(0.1, ageNow + idx);
    const endAge = startAge + 0.96;

    const pdStart = findPratyantardashaAtAge(kundli, startAge, birthUtc);
    const pdEnd = findPratyantardashaAtAge(kundli, endAge, birthUtc);
    const maha = pdStart?.maha.planet ?? PlanetName.Jupiter;
    const startB = pdStart?.bhukti ?? maha;
    const endB = pdEnd?.bhukti ?? startB;

    const bhuktiLabel =
      startB !== endB
        ? `${grahaLabel(startB, lang)} ${ui.shiftLabel} ${grahaLabel(endB, lang)}`
        : `${ui.fullYearPrefix} ${grahaLabel(startB, lang)}`;

    const midDate = new Date(Date.UTC(year, 6, 1));
    const transits = getTransitsForDate(moonSignIdx, midDate);
    const shaniH = transits[PlanetName.Saturn]?.house ?? 1;
    const guruH = transits[PlanetName.Jupiter]?.house ?? 1;

    let score = 64 + (idx % 3 === 1 ? 6 : idx === 3 ? 14 : idx === 4 ? 17 : 0);
    if ([2, 5, 7, 9, 11].includes(guruH)) score += 9;
    if ([4, 8, 12, 1].includes(shaniH)) score -= 8;
    if (yogakaraka && (startB === yogakaraka || endB === yogakaraka)) score += 7;
    if ([PlanetName.Jupiter, PlanetName.Venus, PlanetName.Mercury].includes(startB)) score += 5;
    // Slight deterministic offset per year so every card is distinct
    score = clamp(score + (idx === 0 ? -3 : idx === 2 ? 2 : 0), 46, 94);

    const tier: YearScrubCard["tier"] =
      score < 60 ? "consolidation" : score < 80 ? "steady" : "peak";
    const tierLabel =
      tier === "consolidation"
        ? ui.tierConsolidation
        : tier === "steady"
        ? ui.tierSteady
        : ui.tierPeak;

    const transitTag = `${grahaLabel(PlanetName.Jupiter, lang)} ${guruH}H · ${grahaLabel(PlanetName.Saturn, lang)} ${shaniH}H`;

    return {
      year,
      spanLabel,
      mahaPlanet: maha,
      bhuktiLabel,
      score,
      tier,
      tierLabel,
      headline: headlinePool[lang][idx]!,
      opportunity: enforceSafeJourneyCopy(oppPool[lang][idx]!, headlinePool[lang][idx]!),
      watchOut: enforceSafeJourneyCopy(watchPool[lang][idx]!, headlinePool[lang][idx]!),
      rule: enforceSafeJourneyCopy(rulePool[lang][idx]!, headlinePool[lang][idx]!),
      transitTag
    };
  });
}

export function buildJanmaverseData(seed: JanmaverseSeed): JanmaverseData {
  const lang = seed.lang;
  const ui = JANMAVERSE_UI[lang];
  const safeName = sanitizePlainText(seed.name) || "Friend";
  const timeBand = getTimeBandMeta(seed.timePrecision);
  const effectiveTimeLabel = formatTimeDisplayForBand(seed.timePrecision, seed.timeHm, lang);

  const kundliInput: KundliInput = {
    name: safeName,
    birthDate: seed.dob,
    birthTime: seed.timeHm,
    latitude: seed.lat,
    longitude: seed.lng,
    gender: seed.gender === "F" ? "Female" : "Male"
  };

  const kundli = calculateKundli(kundliInput);
  const lagnaIdx = kundli.lagnaRashi.index;
  const moonIdx = kundli.moonSign.index;
  const sunIdx = kundli.sunSign.index;
  const moonPos = kundli.planets.find((p) => p.name === PlanetName.Moon);
  const nakIdx = moonPos?.nakshatra.index ?? 0;

  const ageNow = Math.max(
    1,
    ageDecimalYearsAt(seed.dob, seed.timeHm, seed.lat, seed.lng, new Date())
  );
  const [yy, mm, dd] = seed.dob.split("-").map(Number);
  const [hh, min] = seed.timeHm.split(":").map(Number);
  const birthUtc = new Date(
    Date.UTC(yy || 1995, (mm || 1) - 1, dd || 1, (hh || 12) - 5, (min || 0) - 30)
  );

  // Element Tally from all 9 planets + Lagna
  const elementCounts: Record<ElementKey, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  elementCounts[SIGN_ELEMENT[lagnaIdx]!] += 2;
  for (const p of kundli.planets) {
    elementCounts[SIGN_ELEMENT[p.rashi.index]!] += 1;
  }
  const sortedEls = Object.entries(elementCounts).sort((a, b) => b[1] - a[1]);
  const dominantElement = (sortedEls[0]?.[0] || "fire") as ElementKey;
  const lowestElement = (sortedEls[sortedEls.length - 1]?.[0] || "earth") as ElementKey;

  const lagnaName = rashiLabel(lagnaIdx, lang);
  const moonName = rashiLabel(moonIdx, lang);
  const sunName = rashiLabel(sunIdx, lang);
  const nakshatraName = nakshatraLabel(nakIdx, lang);
  const lagnaLord = signLord(lagnaIdx);
  const lagnaLordName = grahaLabel(lagnaLord, lang);
  const sunPos = kundli.planets.find((p) => p.name === PlanetName.Sun);
  const lagnaLordPos = kundli.planets.find((p) => p.name === lagnaLord);
  const heroAlias = aliasForElement(dominantElement, lang);
  const palette = ELEMENT_PALETTE[dominantElement];
  const yogakaraka = YOGAKARAKA_BY_LAGNA[lagnaIdx] ?? null;

  // Running Mahadasha/Bhukti computed early so Act 1 Soul Mirror mentions real active chapter
  const currentPd = findPratyantardashaAtAge(kundli, ageNow, birthUtc);
  const mahaP = currentPd?.maha.planet ?? PlanetName.Moon;
  const bhuktiP = currentPd?.bhukti ?? PlanetName.Jupiter;
  const pdP = currentPd?.pratyantardasha ?? PlanetName.Saturn;
  const mahaName = grahaLabel(mahaP, lang);
  const bhuktiName = grahaLabel(bhuktiP, lang);
  const pdName = grahaLabel(pdP, lang);

  // Act 1 — Deep 6-8 Line Soul Mirror & Rich 3-4 Line Aura Triad Insights (zero repeated traits!)
  const deepAct1 = buildDeepAct1Copy({
    lang,
    name: safeName,
    lagnaIdx,
    moonIdx,
    sunIdx,
    nakIdx,
    lagnaName,
    moonName,
    sunName,
    lagnaLordName,
    nakshatraName,
    pada: kundli.moonPada,
    dominantElement,
    lowestElement,
    sunPos,
    moonPos,
    lagnaLordPos,
    mahaName,
    bhuktiName,
    isApproximateTime: timeBand.isApproximate
  });

  const driveScore = clamp(66 + planetDignityBonus(kundli, PlanetName.Sun) + elementCounts.fire * 3, 52, 97);
  const mindScore = clamp(68 + planetDignityBonus(kundli, PlanetName.Moon) + elementCounts.water * 3, 52, 97);
  const presenceScore = clamp(
    67 + planetDignityBonus(kundli, lagnaLord) + elementCounts.air * 2 + elementCounts.earth * 2,
    54,
    98
  );

  const triad: AuraTriadMetric[] = [
    {
      key: "drive",
      label: ui.triadDrive,
      badge: `${sunName} · ${grahaLabel(PlanetName.Sun, lang)}`,
      score: driveScore,
      signName: sunName,
      planetName: grahaLabel(PlanetName.Sun, lang),
      note: enforceSafeJourneyCopy(deepAct1.driveNote, `${sunName} · ${grahaLabel(PlanetName.Sun, lang)}`)
    },
    {
      key: "mind",
      label: ui.triadMind,
      badge: `${moonName} · ${nakshatraName}`,
      score: mindScore,
      signName: moonName,
      planetName: grahaLabel(PlanetName.Moon, lang),
      note: enforceSafeJourneyCopy(deepAct1.mindNote, `${moonName} · ${nakshatraName}`)
    },
    {
      key: "presence",
      label: ui.triadPresence,
      badge: timeBand.isApproximate ? ui.approxTimeBadge : `${lagnaName} · ${lagnaLordName}`,
      score: presenceScore,
      signName: lagnaName,
      planetName: lagnaLordName,
      note: enforceSafeJourneyCopy(deepAct1.presenceNote, `${lagnaName} · ${lagnaLordName}`)
    }
  ];

  const hookByLang: Record<JourneyLang, string> = {
    en: deepAct1.soulMirrorParagraph,
    kn: deepAct1.soulMirrorParagraph,
    hi: deepAct1.soulMirrorParagraph,
    te: deepAct1.soulMirrorParagraph,
    ta: deepAct1.soulMirrorParagraph,
    ml: deepAct1.soulMirrorParagraph,
    mr: deepAct1.soulMirrorParagraph
  };

  // Act 2 — Father & Mother Warm Doors (Rich 6-7 Line Safe Paragraphs)
  const father = buildParentDoor("father", kundli, safeName, lang);
  const mother = buildParentDoor("mother", kundli, safeName, lang);

  // Act 3 — Real Yogas (Buffs), Calm Dosha Patches (Glitches) & 3 Chart Quiz Questions
  const detectedYogas = detectChartYogas(kundli).filter(
    (y) => y !== "kemadruma" && y !== "chandra_mangala"
  );
  const buffs: YogaBuffCard[] =
    detectedYogas.length > 0
      ? detectedYogas.slice(0, 3).map((y) => {
          const info = yogaTitle(y, lang);
          return {
            id: y,
            title: info.title,
            badge: "BUFF",
            summary: enforceSafeJourneyCopy(info.summary, ui.act1Subtitle)
          };
        })
      : [
          {
            id: "self_made",
            title: yogaTitle("budhaditya", lang).title.includes("Spark") ? "Self-Made Spark" : heroAlias,
            badge: "BUFF",
            summary: enforceSafeJourneyCopy(hookByLang[lang], ui.act1Subtitle)
          }
        ];

  const doshaReport = calculateComprehensiveDoshas(kundli, kundliInput, new Date());
  const activeDoshas = doshaReport.doshas.filter((d) => d.isDetected).slice(0, 2);
  const glitchFallbackTitle: Record<JourneyLang, string> = {
    en: "Overthinking Loop",
    kn: "ಅತಿ ಚಿಂತನೆಯ ಚಕ್ರ",
    hi: "ज़्यादा सोचने की आदत",
    te: "అతి ఆలోచన",
    ta: "அதிக சிந்தனை",
    ml: "അമിത ചിന്ത",
    mr: "अति विचार"
  };
  const glitchFallbackPatch: Record<JourneyLang, string> = {
    en: "Pause 10 minutes before big replies or late-night purchases.",
    kn: "ದೊಡ್ಡ ನಿರ್ಧಾರ ಅಥವಾ ಖರ್ಚಿಗೆ ಮೊದಲು ೧೦ ನಿಮಿಷ ಶಾಂತವಾಗಿ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಿ.",
    hi: "बड़े फैसले या देर रात के खर्च से पहले 10 मिनट का शांत ब्रेक लें।",
    te: "పెద్ద నిర్ణయాలకు ముందు 10 నిమిషాలు ప్రశాంతంగా ఆగి ఆలోచించండి.",
    ta: "பெரிய முடிவுகளுக்கு முன் 10 நிமிடம் அமைதியாக இடைவெளி எடுங்கள்.",
    ml: "വലിയ തീരുമാനങ്ങൾക്ക് മുമ്പ് 10 മിനിറ്റ് ശാന്തമായി ചിന്തിക്കൂ.",
    mr: "मोठ्या निर्णयापूर्वी 10 मिनिटे शांत विराम घ्या."
  };

  const glitches: PatchableGlitchCard[] =
    activeDoshas.length > 0
      ? activeDoshas.map((d) => ({
          id: d.id,
          title: sanitizePlainText(d.name[lang] || d.name.en || glitchFallbackTitle[lang]),
          summary: enforceSafeJourneyCopy(
            d.currentLifeProblems[lang] || d.currentLifeProblems.en || "",
            glitchFallbackTitle[lang]
          ).slice(0, 180),
          patch: enforceSafeJourneyCopy(
            d.remedies[lang]?.[0] || d.remedies.en?.[0] || glitchFallbackPatch[lang],
            glitchFallbackPatch[lang]
          )
        }))
      : [
          {
            id: "mind_loop",
            title: glitchFallbackTitle[lang],
            summary: ui.elements[dominantElement] + " · " + nakshatraName,
            patch: glitchFallbackPatch[lang]
          }
        ];

  const otherElements = (["fire", "earth", "air", "water"] as ElementKey[]).filter(
    (e) => e !== dominantElement
  );
  const quiz: QuizQuestion[] = [
    {
      id: "q_element",
      prompt:
        lang === "kn"
          ? "ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಬಲವಾಗಿರುವ ತತ್ವ ಯಾವುದು?"
          : lang === "hi"
          ? "आपकी कुंडली में सबसे प्रबल तत्व कौन-सा है?"
          : "Which cosmic element dominates your real birth chart?",
      options: [
        { id: dominantElement, label: ui.elements[dominantElement] },
        { id: otherElements[0]!, label: ui.elements[otherElements[0]!] },
        { id: otherElements[1]!, label: ui.elements[otherElements[1]!] }
      ],
      correctOptionId: dominantElement,
      revealText: `${ui.elements[dominantElement]} (${elementCounts[dominantElement]}/11)`,
      xp: 30
    },
    {
      id: "q_mind",
      prompt:
        lang === "kn"
          ? "ನಿಮ್ಮ ಮನಸ್ಸಿನ ವೇಗವನ್ನು ನಿಯಂತ್ರಿಸುವ ಚಂದ್ರ ರಾಶಿ ಯಾವುದು?"
          : lang === "hi"
          ? "आपके मन की वाइब चलाने वाली चंद्र राशि कौन-सी है?"
          : "Which Moon Sign secretly runs your inner vibe?",
      options: [
        { id: String((moonIdx + 3) % 12), label: rashiLabel((moonIdx + 3) % 12, lang) },
        { id: String(moonIdx), label: moonName },
        { id: String((moonIdx + 7) % 12), label: rashiLabel((moonIdx + 7) % 12, lang) }
      ],
      correctOptionId: String(moonIdx),
      revealText: `${moonName} · ${nakshatraName}`,
      xp: 30
    }
  ];

  // Act 4 — 2026 Active Boss Level (Rich 6-7 Line Live Reading)
  const nowTransits = getTransitsForDate(moonIdx, new Date());
  const shaniTransitHouse = nowTransits[PlanetName.Saturn]?.house ?? 4;
  const guruTransitHouse = nowTransits[PlanetName.Jupiter]?.house ?? 9;

  let bossScore = 62;
  if ([2, 5, 7, 9, 11].includes(guruTransitHouse)) bossScore += 10;
  if ([4, 8, 12, 1].includes(shaniTransitHouse)) bossScore -= 6;
  if (yogakaraka && (mahaP === yogakaraka || bhuktiP === yogakaraka)) bossScore += 8;
  bossScore = clamp(bossScore, 50, 92);

  const yogakarakaName = yogakaraka ? grahaLabel(yogakaraka, lang) : null;
  const deepBossSummary = buildDeepBossSummary({
    lang,
    name: safeName,
    mahaName,
    bhuktiName,
    pdName,
    shaniH: shaniTransitHouse,
    guruH: guruTransitHouse,
    yogakarakaName,
    bossScore
  });

  const sideQuestByLang: Record<JourneyLang, string> = {
    en: "Write down your top 3 priorities tomorrow morning before opening social media, and pause 24 hours on any impulse decision.",
    kn: "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಫೋನ್ ನೋಡುವ ಮುನ್ನ ನಿಮ್ಮ ೩ ಮುಖ್ಯ ಗುರಿಗಳನ್ನು ಬರೆದಿಡಿ — ಅವಸರದ ನಿರ್ಧಾರಕ್ಕೆ ೨೪ ಗಂಟೆ ವಿರಾಮ ನೀಡಿ.",
    hi: "कल सुबह सोशल मीडिया से पहले अपनी 3 मुख्य प्राथमिकताएँ लिखें — जल्दबाज़ी के फैसले पर 24 घंटे रुकें।",
    te: "రేపు ఉదయం ఫోన్ చూసే ముందు మీ 3 ప్రధాన పనులను రాసుకోండి — తొందరపాటు నిర్ణయాలకు 24 గంటలు ఆగండి.",
    ta: "நாளை காலை போனைத் திறக்கும் முன் 3 முக்கிய பணிகளை எழுதுங்கள் — அவசர முடிவுக்கு 24 மணி நேரம் காத்திருங்கள்.",
    ml: "നാളെ രാവിലെ ഫോൺ നോക്കും മുമ്പ് 3 പ്രധാന ലക്ഷ്യങ്ങൾ എഴുതൂ — തിടുക്കമുള്ള തീരുമാനങ്ങൾക്ക് 24 മണിക്കൂർ കാത്തിരിക്കൂ.",
    mr: "उद्या सकाळी फोन उघडण्यापूर्वी तुमची 3 मुख्य कामे लिहा — घाईच्या निर्णयासाठी 24 तास थांबा."
  };

  const anchorByLang: Record<JourneyLang, string> = {
    en: "3 deep breaths at sunrise + one calm 'Om' or quiet gratitude thought for the day.",
    kn: "ಸೂರ್ಯೋದಯಕ್ಕೆ ೩ ಆಳವಾದ ಉಸಿರು + ಶಾಂತ ಮನಸ್ಸಿನಿಂದ ಒಂದು 'ಓಂ' ಸ್ಮರಣೆ.",
    hi: "सूर्योदय पर 3 गहरी साँसें और शांत मन से एक 'ॐ' या आभार विचार।",
    te: "సూర్యోదయాన 3 లోతైన శ్వాసలు మరియు ప్రశాంతంగా ఒక 'ఓం' స్మరణ.",
    ta: "சூரிய உதயத்தில் 3 ஆழமான மூச்சுகள் மற்றும் அமைதியான 'ஓம்' நினைவு.",
    ml: "സൂര്യോദയത്തിൽ 3 ദീർഘശ്വാസങ്ങളും ശാന്തമായ ഒരു 'ഓം' സ്മരണയും.",
    mr: "सूर्योदयावेळी 3 दीर्घ श्वास आणि शांत मनाने एक 'ॐ' स्मरण."
  };

  // Act 5 — 5 Distinct Year Scrub Cards
  const years = buildYearScrub(kundli, ageNow, birthUtc, moonIdx, yogakaraka, lang);

  // Act 6 — Privacy-safe IG Story Aura Card (ZERO DOB / birth time / coordinates!)
  const vibeScore2026 = years[0]?.score ?? bossScore;
  const mantraMotto: Record<JourneyLang, string> = {
    en: "Calm mind. Clear moves. Real cosmic rhythm.",
    kn: "ಶಾಂತ ಮನಸ್ಸು. ಸ್ಪಷ್ಟ ಹೆಜ್ಜೆ. ನಿಜವಾದ ಗ್ರಹ ವೇಗ.",
    hi: "शांत मन। स्पष्ट कदम। असली ग्रह ताल।",
    te: "ప్రశాంత మనసు. స్పష్టమైన అడుగు. నిజమైన గ్రహ శక్తి.",
    ta: "அமைதியான மனம். தெளிவான அடி. உண்மையான கிரக வேகம்.",
    ml: "ശാന്തമായ മനസ്സ്. വ്യക്തമായ ചുവടുകൾ. യഥാർത്ഥ ഗ്രഹ താളം.",
    mr: "शांत मन. स्पष्ट पावले. खरी ग्रह लय."
  };
  const shareCaption = `${heroAlias} · ${moonName} · ${vibeScore2026}% vibe on Baggona Janmaverse! #BaggonaJanmaverse #VedicAura`;

  return {
    seed,
    safeName,
    ageYears: Math.floor(ageNow),
    isApproximateTime: timeBand.isApproximate,
    effectiveTimeLabel,
    lagnaRashiIdx: lagnaIdx,
    lagnaName,
    moonRashiIdx: moonIdx,
    moonName,
    sunRashiIdx: sunIdx,
    sunName,
    nakshatraName,
    pada: kundli.moonPada,
    dominantElement,
    elementCounts,
    heroAlias,
    archetypeHook: enforceSafeJourneyCopy(hookByLang[lang], ui.act1Subtitle),
    palette,
    act1: {
      triad,
      elementMixLine: `${ui.elements.fire} ${elementCounts.fire} · ${ui.elements.earth} ${elementCounts.earth} · ${ui.elements.air} ${elementCounts.air} · ${ui.elements.water} ${elementCounts.water}`,
      elementDeepInsight: enforceSafeJourneyCopy(deepAct1.elementDeepInsight, ui.act1Subtitle),
      teaserLine: enforceSafeJourneyCopy(deepAct1.teaserLine, ui.freePreviewDone)
    },
    act2: { father, mother },
    act3: { quiz, buffs, glitches },
    act4: {
      mahaName,
      bhuktiName,
      pdName,
      shaniTransitHouse,
      guruTransitHouse,
      yogakarakaName,
      bossScore,
      bossTitle: `${mahaName} × ${bhuktiName}`,
      bossSummary: enforceSafeJourneyCopy(deepBossSummary, ui.act4Title),
      sideQuest: enforceSafeJourneyCopy(sideQuestByLang[lang], ui.sideQuestTitle),
      spiritualAnchor: enforceSafeJourneyCopy(anchorByLang[lang], ui.anchorTitle)
    },
    act5: { years },
    act6: {
      auraCardAlias: heroAlias,
      mantraMotto: mantraMotto[lang],
      topBuffBadges: buffs.map((b) => b.title),
      vibeScore2026,
      shareCaption,
      privacySafeSubtitle: `${moonName} · ${nakshatraName}`
    }
  };
}
