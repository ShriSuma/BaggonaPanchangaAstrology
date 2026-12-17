import type { AstrologyDataJSON, ComicGender, SupportedComicLanguage } from "./schemas";

export interface HeroIdentityProfile {
  realName: string;
  heroAlias: string;
  combinedDisplay: string;
  exclusivityRibbon: string;
  chapterSpeakerName: string;
}

type ElementKey = "fire" | "earth" | "air" | "water";

const HERO_TITLES_7L: Record<
  SupportedComicLanguage,
  Record<ElementKey, Array<{ male: string; female: string }>>
> = {
  en: {
    fire: [
      { male: "Solar Crest", female: "Solar Flame" },
      { male: "Bright Spear", female: "Dawn Flame" },
      { male: "Amber Blaze", female: "Golden Spark" },
      { male: "Sacred Agni", female: "Crimson Light" },
    ],
    earth: [
      { male: "Quiet Thunder", female: "Steady Lotus" },
      { male: "Iron Crown", female: "Emerald Shield" },
      { male: "Noble Peak", female: "Golden Earth" },
      { male: "Vedic Pillar", female: "Sacred Banyan" },
    ],
    air: [
      { male: "Swift Dawn", female: "Silver Breeze" },
      { male: "Sky Falcon", female: "Star Wing" },
      { male: "Clear Horizon", female: "Morning Gale" },
      { male: "Blue Lightning", female: "Bright Zephyr" },
    ],
    water: [
      { male: "Silver Tide", female: "Moon Lotus" },
      { male: "Deep River", female: "Pearl Glow" },
      { male: "Calm Ocean", female: "Sacred Dew" },
      { male: "Crystal Wave", female: "Starlit Mist" },
    ],
  },
  kn: {
    fire: [
      { male: "ಸೂರ್ಯ ತೇಜ", female: "ಅರುಣ ಜ್ಯೋತಿ" },
      { male: "ಅಗ್ನಿ ಶಿಖರ", female: "ಕಾಂಚನ ದೀಪ" },
      { male: "ತೇಜಸ್ವಿ ವಜ್ರ", female: "ಸುವರ್ಣ ಪ್ರಭೆ" },
      { male: "ದೀಪ್ತ ಕಿರಣ", female: "ಶುಭ ಜ್ವಾಲೆ" },
    ],
    earth: [
      { male: "ಶಾಂತ ವಜ್ರ", female: "ಧರಣಿ ಪದ್ಮ" },
      { male: "ಧರ್ಮ ಕವಚ", female: "ಶಾಂತ ಕಮಲ" },
      { male: "ಮೇರು ಶಕ್ತಿ", female: "ಸುವರ್ಣ ಭೂಮಿ" },
      { male: "ಸ್ಥಿರ ಶಿಖರ", female: "ಪವಿತ್ರ ಲತೆ" },
    ],
    air: [
      { male: "ವಾಯು ವೇಗ", female: "ತಾರಾ ಮಂದಾರ" },
      { male: "ಗಗನ ಹಂಸ", female: "ಮಾರುತ ತೇಜ" },
      { male: "ಶುಭ್ರ ಮಿಂಚು", female: "ಪ್ರಭಾತ ಗಾಳಿ" },
      { male: "ನಭೋ ದೀಪ", female: "ಚೈತನ್ಯ ಪವನ" },
    ],
    water: [
      { male: "ಚಂದ್ರ ದೀಪ", female: "ಚಂದ್ರ ತಾರೆ" },
      { male: "ಅಮೃತ ಜ್ಯೋತಿ", female: "ಮುತ್ತಿನ ಕಿರಣ" },
      { male: "ಶಾಂತ ಸಾಗರ", female: "ನಿರ್ಮಲ ಗಂಗೆ" },
      { male: "ರಜತ ತರಂಗ", female: "ಕಲ್ಯಾಣ ಸಿಂಧು" },
    ],
  },
  hi: {
    fire: [
      { male: "सूर्य तेज", female: "अरुण ज्योति" },
      { male: "अग्नि शिखर", female: "स्वर्ण शिखा" },
      { male: "दीप्त किरण", female: "प्रभा दीप" },
      { male: "तेजस ध्वज", female: "दिव्य रश्मि" },
    ],
    earth: [
      { male: "शांत वज्र", female: "स्वर्ण पद्मा" },
      { male: "धर्म कवच", female: "धरा श्री" },
      { male: "मेरु बल", female: "कंचन लता" },
      { male: "अचल शैल", female: "पावन भूमि" },
    ],
    air: [
      { male: "पवन वेग", female: "तारा किरन" },
      { male: "नभ गरुड़", female: "मधुर बयार" },
      { male: "निर्मल विद्युत्", female: "प्रभात पवन" },
      { male: "गगन दीप", female: "श्वेत तरंग" },
    ],
    water: [
      { male: "चंद्र दीप", female: "शशि प्रभा" },
      { male: "अमृत धारा", female: "मुक्ता रश्मि" },
      { male: "शांत सागर", female: "निर्मल सरिता" },
      { male: "ध्रुव तारा", female: "कल्याण गंगा" },
    ],
  },
  mr: {
    fire: [
      { male: "सूर्य तेज", female: "अरुण ज्योती" },
      { male: "अग्नी शिखर", female: "सुवर्ण प्रभा" },
      { male: "दीप्त किरण", female: "मंगल ज्योत" },
      { male: "तेजस स्तंभ", female: "दिव्य रश्मी" },
    ],
    earth: [
      { male: "शांत वज्र", female: "धरा कमला" },
      { male: "धर्म कवच", female: "सुवर्ण श्री" },
      { male: "मेरु शिखर", female: "पावन धरती" },
      { male: "अचल बळ", female: "कांचन शक्ती" },
    ],
    air: [
      { male: "पवन वेग", female: "प्रभात वारा" },
      { male: "गगन हंस", female: "तारा किरण" },
      { male: "निर्मळ वीज", female: "चैतन्य वायू" },
      { male: "नभ दीप", female: "मृदू लहरी" },
    ],
    water: [
      { male: "चंद्र दीप", female: "शशी प्रभा" },
      { male: "अमृत धारा", female: "मोती किरण" },
      { male: "शांत सागर", female: "निर्मळ सरिता" },
      { male: "ध्रुव तारा", female: "पवित्र गंगा" },
    ],
  },
  ta: {
    fire: [
      { male: "அக்னி வீரன்", female: "சூரிய சுடர்" },
      { male: "சூரிய தேஜஸ்", female: "அருண ஒளி" },
      { male: "பொன் கதிர்", female: "தீப சக்தி" },
      { male: "தணல் நாயகன்", female: "மங்கள ஜோதி" },
    ],
    earth: [
      { male: "சாந்த வஜ்ரம்", female: "தங்க தாமரை" },
      { male: "தர்ம கவசம்", female: "பூமி நாயகி" },
      { male: "பொன் சிகரம்", female: "புனித மலர்" },
      { male: "உறுதி தூண்", female: "கனக வள்ளி" },
    ],
    air: [
      { male: "வாயு வேகம்", female: "தென்றல் ஒளி" },
      { male: "வான கழுகு", female: "விண்மீன் சிறகு" },
      { male: "மின்னல் சுடர்", female: "காலை காற்று" },
      { male: "துருவ ஒளி", female: "சுப மாருதம்" },
    ],
    water: [
      { male: "சந்திர தீபம்", female: "நிலா மலர்" },
      { male: "அமுத அலை", female: "முத்து ஒளி" },
      { male: "அமைதி கடல்", female: "பூரண கங்கை" },
      { male: "வெள்ளி நதி", female: "தெளிந்த நீரோடை" },
    ],
  },
  te: {
    fire: [
      { male: "సూర్య తేజం", female: "అరుణ జ్యోతి" },
      { male: "అగ్ని శిఖరం", female: "స్వర్ణ కాంతి" },
      { male: "దీప్త కిరణం", female: "మంగళ దీపం" },
      { male: "తేజో ధ్వజం", female: "దివ్య ప్రభ" },
    ],
    earth: [
      { male: "శాంత వజ్రం", female: "ధరణి పద్మ" },
      { male: "ధర్మ కవచం", female: "కనక లత" },
      { male: "మేరు శిఖరం", female: "శాంత కమలం" },
      { male: "స్థిర బలం", female: "సువర్ణ భూమి" },
    ],
    air: [
      { male: "వాయు వేగం", female: "తారక కాంతి" },
      { male: "గగన హంస", female: "ప్రభాత పవనం" },
      { male: "శుభ్ర మెరుపు", female: "చైతన్య వాయువు" },
      { male: "నభో దీపం", female: "మధుర సమీరం" },
    ],
    water: [
      { male: "చంద్ర దీపం", female: "శశి కిరణం" },
      { male: "అమృత ధార", female: "ముత్యపు కాంతి" },
      { male: "శాంత సాగరం", female: "నిర్మల గంగ" },
      { male: "ధ్రువ తార", female: "రజత తరంగం" },
    ],
  },
  ml: {
    fire: [
      { male: "സൂര്യ തേജസ്സ്", female: "അരുണ ജ്യോതി" },
      { male: "അഗ്നി ശിഖരം", female: "സ്വർണ്ണ ദീപം" },
      { male: "ദീപ്ത കിരണം", female: "മംഗള പ്രഭ" },
      { male: "തേജോ രശ്മി", female: "ദിവ്യ ജ്വാല" },
    ],
    earth: [
      { male: "ശാന്ത വജ്രം", female: "ധരണി പത്മം" },
      { male: "ധർമ്മ കവചം", female: "ശാന്ത കമലം" },
      { male: "മേരു ശക്തി", female: "കനക വല്ലി" },
      { male: "സ്ഥിര ശൈലം", female: "സുവർണ്ണ ഭൂമി" },
    ],
    air: [
      { male: "വായു വേഗം", female: "താരാ രശ്മി" },
      { male: "ഗഗന ഹംസം", female: "പ്രഭാത തെന്നൽ" },
      { male: "ശുഭ്ര മിന്നൽ", female: "ചൈതന്യ മാരുതൻ" },
      { male: "നഭോ ദീപം", female: "ശുഭ സമീരൻ" },
    ],
    water: [
      { male: "ചന്ദ്ര ദീപം", female: "ശശി പ്രഭ" },
      { male: "അമൃത ധാര", female: "മുത്തു കിരണം" },
      { male: "ശാന്ത സാഗരം", female: "നിർമ്മല ഗംഗ" },
      { male: "ധ്രുവ താര", female: "രജത തരംഗം" },
    ],
  },
};

function resolveDominantElement(astrology: AstrologyDataJSON): ElementKey {
  const eb = astrology.panchanga.elementBalance;
  const pairs: Array<[ElementKey, number]> = [
    ["fire", eb.fire],
    ["earth", eb.earth],
    ["air", eb.air],
    ["water", eb.water],
  ];
  pairs.sort((a, b) => b[1] - a[1]);
  return pairs[0]?.[0] || "fire";
}

function buildExclusivityRibbon(name: string, lang: SupportedComicLanguage): string {
  switch (lang) {
    case "kn":
      return `★ ೧-ಆಫ್-೧ ವಿಶೇಷ ಆವೃತ್ತಿ • ${name} ಅವರ ಜನ್ಮ ನಕ್ಷತ್ರಕ್ಕಾಗಿ ಮಾತ್ರ ರಚಿತ ★`;
    case "hi":
      return `★ १-ऑफ़-१ विशेष संस्करण • केवल ${name} के जन्म-आकाश से निर्मित ★`;
    case "mr":
      return `★ १-ऑफ-१ विशेष आवृत्ती • केवळ ${name} यांच्या जन्मकुंडलीसाठी निर्मित ★`;
    case "ta":
      return `★ 1-க்கு-1 தனிப்பதிப்பு • ${name} அவர்களுக்காக மட்டுமே உருவாக்கப்பட்டது ★`;
    case "te":
      return `★ 1-ఆఫ్-1 ప్రత్యేక సంచిక • కేవలం ${name} జన్మ నక్షత్రం కోసం నిర్మించబడింది ★`;
    case "ml":
      return `★ 1-ൽ-1 ഏക പതിപ്പ് • ${name}-നായി മാത്രം ജന്മനക്ഷത്രപ്രകാരം തയ്യാറാക്കിയത് ★`;
    case "en":
    default:
      return `★ 1-OF-1 PERSONAL DESTINY EDITION • FORGED EXCLUSIVELY FOR ${name.toUpperCase()} ★`;
  }
}

/**
 * Deterministically derives a simple, dignified, memorable 2-word Hero Name
 * directly from the seeker's Kundali (dominant element, Lagna, Nakshatra, Yogi planet, age, gender)
 * along with the 1-of-1 exclusivity banner for Page 1 & chapter narration.
 */
export function deriveKundaliHeroIdentity(astrology: AstrologyDataJSON): HeroIdentityProfile {
  const lang = astrology.user.language;
  const gender: ComicGender = astrology.user.gender;
  const realName = astrology.user.name;
  const dominantElement = resolveDominantElement(astrology);

  const yogiHash = Array.from(astrology.analysis.yogiPlanet).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const idx = (astrology.kundali.lagnaIndex * 3 + astrology.kundali.nakshatraIndex + yogiHash) % 4;

  const pool = HERO_TITLES_7L[lang][dominantElement];
  const pair = pool[idx] || pool[0]!;
  const heroAlias = gender === "female" ? pair.female : pair.male;

  return {
    realName,
    heroAlias,
    combinedDisplay: `${realName} • ${heroAlias}`,
    exclusivityRibbon: buildExclusivityRibbon(realName, lang),
    chapterSpeakerName: realName,
  };
}
