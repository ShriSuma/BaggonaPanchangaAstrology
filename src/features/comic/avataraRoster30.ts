/**
 * 30 Studio-Manga Avatara Roster Mixed Strictly Across Age x Gender.
 *
 * Balances 15 Male + 15 Female Indian Vedic Anime Superhero Avatars across all
 * life brackets:
 *  - Infant (< 2.5y):      2 Avatara (1M / 1F)
 *  - Toddler (2.5–5.9y):   4 Avatara (2M / 2F)
 *  - Kid (6–12.9y):        6 Avatara (3M / 3F)
 *  - Teen (13–19.9y):      6 Avatara (3M / 3F)
 *  - Adult (20–54.9y):     8 Avatara (4M / 4F)
 *  - Senior (55+):         4 Avatara (2M / 2F)
 */

import type {
  ComicAgeBracket,
  ComicCastId,
  ComicEmblemSymbol,
  ComicEmotion,
  ComicLanguage,
  ComicPose,
  ComicSceneTheme,
  ComicSuperheroArchetype,
} from "./types";

export type AvataraAgeGroup = "infant" | "toddler" | "kid" | "teen" | "adult" | "senior";
export type MatureAgeTier = "young_adult" | "midlife";
export type AvataraVfxTheme = "lightning" | "solar" | "chakra" | "lotus" | "starlight";

export interface Avatara30Entry {
  id: string;
  index: number;
  code: string;
  archetype: ComicSuperheroArchetype;
  ageGroup: AvataraAgeGroup;
  matureAgeTier?: MatureAgeTier;
  gender: "Male" | "Female";
  cast: ComicCastId;
  hasPrebakedBackdrop: boolean;
  /** True for newly sliced 2x2 sheets so dual Guruji scenes compose live instead of loading legacy teen dual_*.webp cutouts. */
  useSplitDualFrame?: boolean;
  vfxTheme: AvataraVfxTheme;
  auraColor: string;
  shirtColor: string;
  accentColor: string;
  capeColor: string;
  emblemSymbol: ComicEmblemSymbol;
  personaLabel: string;
  hasGlasses?: boolean;
  titles7L: Record<ComicLanguage, string>;
}

const mkTitles = (
  en: string,
  kn: string,
  hi: string,
  mr: string,
  te: string,
  ta: string,
  ml: string
): Record<ComicLanguage, string> => ({ en, kn, hi, mr, te, ta, ml });

export const AVATARA_ROSTER_30: readonly Avatara30Entry[] = [
  // ======================== INFANT (2: 1M / 1F) ========================
  {
    id: "ava_01_baby_boy_krishna",
    index: 1,
    code: "#01",
    archetype: "baby_boy",
    ageGroup: "infant",
    gender: "Male",
    cast: "boy",
    hasPrebakedBackdrop: false,
    vfxTheme: "lotus",
    auraColor: "#fbbf24",
    shirtColor: "#f59e0b",
    accentColor: "#fef08a",
    capeColor: "#dc2626",
    emblemSymbol: "lotus",
    personaLabel: "Bala Krishna Cosmic Star",
    titles7L: mkTitles(
      "Bala Krishna Cosmic Star",
      "ಬಾಲ ಕೃಷ್ಣ ಕಾಸ್ಮಿಕ್ ಸ್ಟಾರ್",
      "बाल कृष्ण कॉस्मिक स्टार",
      "बाळ कृष्ण कॉस्मिक स्टार",
      "బాల కృష్ణ కాస్మిక్ స్టార్",
      "பால கிருஷ்ணா காஸ்மிக் ஸ்டார்",
      "ബാലകൃഷ്ണ കോസ്മിക് സ്റ്റാർ"
    ),
  },
  {
    id: "ava_02_baby_girl_tara",
    index: 2,
    code: "#02",
    archetype: "baby_girl",
    ageGroup: "infant",
    gender: "Female",
    cast: "girl",
    hasPrebakedBackdrop: false,
    vfxTheme: "starlight",
    auraColor: "#f472b6",
    shirtColor: "#db2777",
    accentColor: "#fde047",
    capeColor: "#7e22ce",
    emblemSymbol: "star",
    personaLabel: "Baby Tara Nakshatra Princess",
    titles7L: mkTitles(
      "Baby Tara Nakshatra Princess",
      "ಬೇಬಿ ತಾರಾ ನಕ್ಷತ್ರ ರಾಜಕುಮಾರಿ",
      "बेबी तारा नक्षत्र राजकुमारी",
      "बेबी तारा नक्षत्र राजकन्या",
      "బేబీ తారా నక్షత్ర యువరాణి",
      "பேபி தாரா நட்சத்திர இளவரசி",
      "ബേബി താര നക്ഷത്ര രാജകുമാരി"
    ),
  },

  // ======================== TODDLER (4: 2M / 2F) ========================
  {
    id: "ava_03_toddler_boy_bheem",
    index: 3,
    code: "#03",
    archetype: "toddler_boy",
    ageGroup: "toddler",
    gender: "Male",
    cast: "boy",
    hasPrebakedBackdrop: false,
    vfxTheme: "lightning",
    auraColor: "#f97316",
    shirtColor: "#ea580c",
    accentColor: "#facc15",
    capeColor: "#b91c1c",
    emblemSymbol: "lightning",
    personaLabel: "Mini Vira Bheem Lightning",
    titles7L: mkTitles(
      "Mini Vira Bheem Lightning",
      "ಮಿನಿ ವೀರ ಭೀಮ ವಿದ್ಯುತ್",
      "मिनी वीर भीम विद्युत्",
      "मिनी वीर भीम विद्युत्",
      "మిని వీర భీమ విద్యుత్",
      "மினி வீர பீம் மின்னல்",
      "മിനി വീര ഭീമ വിദ്യുത്"
    ),
  },
  {
    id: "ava_04_toddler_boy_balaram",
    index: 4,
    code: "#04",
    archetype: "toddler_boy",
    ageGroup: "toddler",
    gender: "Male",
    cast: "boy",
    hasPrebakedBackdrop: false,
    vfxTheme: "chakra",
    auraColor: "#10b981",
    shirtColor: "#047857",
    accentColor: "#fde047",
    capeColor: "#1d4ed8",
    emblemSymbol: "chakra",
    personaLabel: "Mini Balarama Chakra Guardian",
    titles7L: mkTitles(
      "Mini Balarama Chakra Guardian",
      "ಮಿನಿ ಬಲರಾಮ ಚಕ್ರ ರಕ್ಷಕ",
      "मिनी बलराम चक्र रक्षक",
      "मिनी बलराम चक्र रक्षक",
      "మిని బలరామ చక్ర రక్షకుడు",
      "மினி பலராம சக்கர காப்பாளர்",
      "മിനി ബലരാമ ചക്ര രക്ഷകൻ"
    ),
  },
  {
    id: "ava_05_toddler_girl_chutki",
    index: 5,
    code: "#05",
    archetype: "toddler_girl",
    ageGroup: "toddler",
    gender: "Female",
    cast: "girl",
    hasPrebakedBackdrop: false,
    vfxTheme: "starlight",
    auraColor: "#ec4899",
    shirtColor: "#be185d",
    accentColor: "#fde047",
    capeColor: "#dc2626",
    emblemSymbol: "star",
    personaLabel: "Mini Chutki Jyoti Star",
    titles7L: mkTitles(
      "Mini Chutki Jyoti Star",
      "ಮಿನಿ ಚುಟ್ಕಿ ಜ್ಯೋತಿ ತಾರೆ",
      "मिनी चुटकी ज्योति तारा",
      "मिनी चुटकी ज्योती तारा",
      "మిని చుట్కీ జ్యోతి తార",
      "மினி சுட்கி ஜோதி நட்சத்திரம்",
      "മിനി ചുട്കി ജ്യോതി താര"
    ),
  },
  {
    id: "ava_06_toddler_girl_radha",
    index: 6,
    code: "#06",
    archetype: "toddler_girl",
    ageGroup: "toddler",
    gender: "Female",
    cast: "girl",
    hasPrebakedBackdrop: false,
    vfxTheme: "lotus",
    auraColor: "#14b8a6",
    shirtColor: "#0f766e",
    accentColor: "#fbbf24",
    capeColor: "#d97706",
    emblemSymbol: "lotus",
    personaLabel: "Mini Radha Lotus Blossom",
    titles7L: mkTitles(
      "Mini Radha Lotus Blossom",
      "ಮಿನಿ ರಾಧಾ ಪದ್ಮ ಪುಷ್ಪ",
      "मिनी राधा पद्म पुष्प",
      "मिनी राधा कमळ पुष्प",
      "మిని రాధా పద్మ పుష్పం",
      "மினி ராதா தாமரை மலர்",
      "മിനി രാധ പത്മ പുഷ്പം"
    ),
  },

  // ======================== KID (6: 3M / 3F) ========================
  {
    id: "ava_07_kid_boy_dharma",
    index: 7,
    code: "#07",
    archetype: "kid_boy",
    ageGroup: "kid",
    gender: "Male",
    cast: "boy",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "solar",
    auraColor: "#fbbf24",
    shirtColor: "#6d28d9",
    accentColor: "#facc15",
    capeColor: "#dc2626",
    emblemSymbol: "sun",
    personaLabel: "Bala Dharma Titan",
    titles7L: mkTitles(
      "Bala Dharma Titan",
      "ಬಾಲ ಧರ್ಮ ವೀರ ಮಹಾರಥಿ",
      "बाल धर्म वीर महारथी",
      "बाल धर्म वीर महारथी",
      "బాల ధర్మ వీర మహారథి",
      "பால தர்ம வீர மகாரதி",
      "ബാല ധർമ്മ വീര മഹാരഥി"
    ),
  },
  {
    id: "ava_08_kid_boy_chintu",
    index: 8,
    code: "#08",
    archetype: "kid_boy",
    ageGroup: "kid",
    gender: "Male",
    cast: "boy",
    hasPrebakedBackdrop: false,
    vfxTheme: "lightning",
    auraColor: "#38bdf8",
    shirtColor: "#1d4ed8",
    accentColor: "#fde047",
    capeColor: "#dc2626",
    emblemSymbol: "lightning",
    personaLabel: "Bala Chintu Sky-Runner",
    titles7L: mkTitles(
      "Bala Chintu Sky-Runner",
      "ಬಾಲ ಚಿಂಟು ಗಗನ ವೀರ",
      "बाल चिंटू गगन वीर",
      "बाल चिंटू गगन वीर",
      "బాల చింటు గగన వీరుడు",
      "பால சிண்டு வான் வீரன்",
      "ബാല ചിന്റു ഗഗന വീരൻ"
    ),
  },
  {
    id: "ava_09_kid_boy_prodigy",
    index: 9,
    code: "#09",
    archetype: "kid_boy",
    ageGroup: "kid",
    gender: "Male",
    cast: "boy",
    hasPrebakedBackdrop: false,
    vfxTheme: "chakra",
    auraColor: "#f59e0b",
    shirtColor: "#b45309",
    accentColor: "#fde68a",
    capeColor: "#1e40af",
    emblemSymbol: "chakra",
    personaLabel: "Bala Vidya Prodigy",
    hasGlasses: true,
    titles7L: mkTitles(
      "Bala Vidya Prodigy",
      "ಬಾಲ ವಿದ್ಯಾ ಮೇಧಾವಿ",
      "बाल विद्या मेधावी",
      "बाल विद्या मेधावी",
      "బాల విద్యా మేధావి",
      "பால வித்யா மேதை",
      "ബാല വിദ്യാ മേധാവി"
    ),
  },
  {
    id: "ava_10_kid_girl_bala_shakti",
    index: 10,
    code: "#10",
    archetype: "kid_girl",
    ageGroup: "kid",
    gender: "Female",
    cast: "girl",
    hasPrebakedBackdrop: false,
    vfxTheme: "lotus",
    auraColor: "#c084fc",
    shirtColor: "#7e22ce",
    accentColor: "#facc15",
    capeColor: "#d97706",
    emblemSymbol: "lotus",
    personaLabel: "Bala Shakti Lotus Girl",
    titles7L: mkTitles(
      "Bala Shakti Lotus Girl",
      "ಬಾಲ ಶಕ್ತಿ ಪದ್ಮ ತಾರೆ",
      "बाल शक्ति पद्म तारा",
      "बाल शक्ती पद्म तारा",
      "బాల శక్తి పద్మ తార",
      "பால சக்தி தாமரை தாரகை",
      "ബാല ശക്തി പത്മ താര"
    ),
  },
  {
    id: "ava_11_kid_girl_nakshatra",
    index: 11,
    code: "#11",
    archetype: "kid_girl",
    ageGroup: "kid",
    gender: "Female",
    cast: "girl",
    hasPrebakedBackdrop: false,
    vfxTheme: "starlight",
    auraColor: "#60a5fa",
    shirtColor: "#1d4ed8",
    accentColor: "#fde047",
    capeColor: "#9333ea",
    emblemSymbol: "star",
    personaLabel: "Bala Nakshatra Comet",
    titles7L: mkTitles(
      "Bala Nakshatra Comet",
      "ಬಾಲ ನಕ್ಷತ್ರ ದೀಪ್ತಿ",
      "बाल नक्षत्र दीप्ति",
      "बाल नक्षत्र दीप्ती",
      "బాల నక్షత్ర దీప్తి",
      "பால நட்சத்திர தீப்தி",
      "ബാല നക്ഷത്ര ദീപ്തി"
    ),
  },
  {
    id: "ava_12_kid_girl_agni",
    index: 12,
    code: "#12",
    archetype: "kid_girl",
    ageGroup: "kid",
    gender: "Female",
    cast: "girl",
    hasPrebakedBackdrop: false,
    vfxTheme: "solar",
    auraColor: "#fb923c",
    shirtColor: "#ea580c",
    accentColor: "#fef08a",
    capeColor: "#1e40af",
    emblemSymbol: "sun",
    personaLabel: "Bala Surya Agni Girl",
    titles7L: mkTitles(
      "Bala Surya Agni Girl",
      "ಬಾಲ ಸೂರ್ಯ ಅಗ್ನಿ ಕನ್ಯೆ",
      "बाल सूर्य अग्नि कन्या",
      "बाल सूर्य अग्नी कन्या",
      "బాల సూర్య అగ్ని కన్య",
      "பால சூர்ய அக்னி கன்னி",
      "ബാല സൂര്യ അഗ്നി കന്യ"
    ),
  },

  // ======================== TEEN (6: 3M / 3F) ========================
  {
    id: "ava_13_teen_boy_spider",
    index: 13,
    code: "#13",
    archetype: "teen_boy",
    ageGroup: "teen",
    gender: "Male",
    cast: "teenBoy",
    hasPrebakedBackdrop: true,
    vfxTheme: "lightning",
    auraColor: "#60a5fa",
    shirtColor: "#b91c1c",
    accentColor: "#facc15",
    capeColor: "#1d4ed8",
    emblemSymbol: "lightning",
    personaLabel: "Vidyut Spider-Runner",
    titles7L: mkTitles(
      "Vidyut Spider-Runner",
      "ವಿದ್ಯುತ್ ತರುಣ ಸಾಹಸಿ",
      "विद्युत् तरुण साहसी",
      "विद्युत् तरुण साहसी",
      "విద్యుత్ తరుణ సాహసి",
      "வித்யுத் இளைய வீரன்",
      "വിദ്യുത് തരുണ സാഹസി"
    ),
  },
  {
    id: "ava_14_teen_boy_abhimanyu",
    index: 14,
    code: "#14",
    archetype: "teen_boy",
    ageGroup: "teen",
    gender: "Male",
    cast: "teenBoy",
    hasPrebakedBackdrop: true,
    vfxTheme: "solar",
    auraColor: "#fbbf24",
    shirtColor: "#6d28d9",
    accentColor: "#facc15",
    capeColor: "#dc2626",
    emblemSymbol: "sun",
    personaLabel: "Abhimanyu Dharma Titan",
    titles7L: mkTitles(
      "Abhimanyu Dharma Titan",
      "ಅಭಿಮನ್ಯು ಸೂರ್ಯ ಮಹಾರಥಿ",
      "अभिमन्यु सूर्य महारथी",
      "अभिमन्यू सूर्य महारथी",
      "అభిమన్యు సూర్య మహారథి",
      "அபிமன்யு சூர்ய மகாரதி",
      "അഭിമന്യു സൂര്യ മഹാരഥി"
    ),
  },
  {
    id: "ava_15_teen_boy_chandra",
    index: 15,
    code: "#15",
    archetype: "teen_boy",
    ageGroup: "teen",
    gender: "Male",
    cast: "teenBoy",
    hasPrebakedBackdrop: true,
    vfxTheme: "starlight",
    auraColor: "#38bdf8",
    shirtColor: "#1e40af",
    accentColor: "#e2e8f0",
    capeColor: "#0891b2",
    emblemSymbol: "star",
    personaLabel: "Chandra Starlight Prodigy",
    titles7L: mkTitles(
      "Chandra Starlight Prodigy",
      "ಚಂದ್ರ ತೇಜಸ್ವಿ ತರುಣ",
      "चन्द्र तेजस्वी तरुण",
      "चंद्र तेजस्वी तरुण",
      "చంద్ర తేజస్వి తరుణుడు",
      "சந்திர தேஜஸ்வி இளைஞன்",
      "ചന്ദ്ര തേജസ്വി തരുണൻ"
    ),
  },
  {
    id: "ava_16_teen_girl_tejaswini",
    index: 16,
    code: "#16",
    archetype: "teen_girl",
    ageGroup: "teen",
    gender: "Female",
    cast: "teenGirl",
    hasPrebakedBackdrop: false,
    vfxTheme: "solar",
    auraColor: "#f97316",
    shirtColor: "#dc2626",
    accentColor: "#facc15",
    capeColor: "#b45309",
    emblemSymbol: "sun",
    personaLabel: "Radiant Tejaswini Heroine",
    titles7L: mkTitles(
      "Radiant Tejaswini Heroine",
      "ತೇಜಸ್ವಿನಿ ರವಿ ನಾಯಕಿ",
      "तेजस्विनी रवि नायिका",
      "तेजस्विनी रवी नायिका",
      "తేజస్విని రవి నాయిక",
      "தேஜஸ்வினி ரவி நாயகி",
      "തേജസ്വിനി രവി നായിക"
    ),
  },
  {
    id: "ava_17_teen_girl_vaani",
    index: 17,
    code: "#17",
    archetype: "teen_girl",
    ageGroup: "teen",
    gender: "Female",
    cast: "teenGirl",
    hasPrebakedBackdrop: false,
    vfxTheme: "chakra",
    auraColor: "#2dd4bf",
    shirtColor: "#0d9488",
    accentColor: "#fde047",
    capeColor: "#4338ca",
    emblemSymbol: "chakra",
    personaLabel: "Saraswati Vaani Guardian",
    hasGlasses: true,
    titles7L: mkTitles(
      "Saraswati Vaani Guardian",
      "ವಾಣಿ ಜ್ಞಾನ ರಕ್ಷಕಿ",
      "वाणी ज्ञान रक्षिका",
      "वाणी ज्ञान रक्षिका",
      "వాణి జ్ఞాన రక్షకి",
      "வாணி ஞான காவலி",
      "വാണി ജ്ഞാന രക്ഷകി"
    ),
  },
  {
    id: "ava_18_teen_girl_durga",
    index: 18,
    code: "#18",
    archetype: "teen_girl",
    ageGroup: "teen",
    gender: "Female",
    cast: "teenGirl",
    hasPrebakedBackdrop: false,
    vfxTheme: "lightning",
    auraColor: "#c084fc",
    shirtColor: "#6d28d9",
    accentColor: "#fde047",
    capeColor: "#db2777",
    emblemSymbol: "lightning",
    personaLabel: "Aster Durga Warrior",
    titles7L: mkTitles(
      "Aster Durga Warrior",
      "ದುರ್ಗಾ ಶಕ್ತಿ ತರುಣಿ",
      "दुर्गा शक्ति तरुणी",
      "दुर्गा शक्ती तरुणी",
      "దుర్గా శక్తి తరుణి",
      "துர்கா சக்தி வீராங்கனை",
      "ദുർഗ്ഗാ ശക്തി തരുണി"
    ),
  },

  // ======================== ADULT MALE (4: 2 Young Adult + 2 Midlife) ========================
  {
    id: "ava_19_gents_surya",
    index: 19,
    code: "#19",
    archetype: "gents_hero",
    ageGroup: "adult",
    matureAgeTier: "young_adult",
    gender: "Male",
    cast: "adultMan",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "solar",
    auraColor: "#fbbf24",
    shirtColor: "#5b21b6",
    accentColor: "#facc15",
    capeColor: "#dc2626",
    emblemSymbol: "sun",
    personaLabel: "Surya Shaktimaan Sovereign",
    titles7L: mkTitles(
      "Surya Shaktimaan Sovereign",
      "ಸೂರ್ಯ ಶಕ್ತಿಮಾನ್ ಮಹಾರಥಿ",
      "सूर्य शक्तिमान महारथी",
      "सूर्य शक्तिमान महारथी",
      "సూర్య శక్తిమాన్ మహారథి",
      "சூர்ய சக்திமான் மகாரதி",
      "സൂര്യ ശക്തിമാൻ മഹാരഥി"
    ),
  },
  {
    id: "ava_20_gents_agni",
    index: 20,
    code: "#20",
    archetype: "gents_hero",
    ageGroup: "adult",
    matureAgeTier: "young_adult",
    gender: "Male",
    cast: "adultMan",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "lightning",
    auraColor: "#f59e0b",
    shirtColor: "#92400e",
    accentColor: "#fde047",
    capeColor: "#d97706",
    emblemSymbol: "lightning",
    personaLabel: "Vajra Agni Titan",
    titles7L: mkTitles(
      "Vajra Agni Titan",
      "ವಜ್ರ ಅಗ್ನಿ ಮಹಾವೀರ",
      "वज्र अग्नि महावीर",
      "वज्र अग्नी महावीर",
      "వజ్ర అగ్ని మహావీరుడు",
      "வஜ்ர அக்னி மகாவீரன்",
      "വജ്ര അഗ്നി മഹാവീരൻ"
    ),
  },
  {
    id: "ava_21_gents_neelakantha",
    index: 21,
    code: "#21",
    archetype: "gents_hero",
    ageGroup: "adult",
    matureAgeTier: "midlife",
    gender: "Male",
    cast: "adultMan",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "chakra",
    auraColor: "#2dd4bf",
    shirtColor: "#0f766e",
    accentColor: "#facc15",
    capeColor: "#dc2626",
    emblemSymbol: "chakra",
    personaLabel: "Neelakantha Chakra Strategist",
    titles7L: mkTitles(
      "Neelakantha Chakra Strategist",
      "ನೀಲಕಂಠ ಚಕ್ರ ಧುರೀಣ",
      "नीलकंठ चक्र धुरंधर",
      "नीलकंठ चक्र धुरंधर",
      "నీలకంఠ చక్ర ధురీణుడు",
      "நீலகண்ட சக்கர தலைவன்",
      "നീലകണ്ഠ ചക്ര ധുരീണൻ"
    ),
  },
  {
    id: "ava_22_gents_vrishabha",
    index: 22,
    code: "#22",
    archetype: "gents_hero",
    ageGroup: "adult",
    matureAgeTier: "midlife",
    gender: "Male",
    cast: "adultMan",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "lotus",
    auraColor: "#4ade80",
    shirtColor: "#15803d",
    accentColor: "#fde047",
    capeColor: "#7e22ce",
    emblemSymbol: "crown",
    personaLabel: "Vrishabha Dharma Guardian",
    titles7L: mkTitles(
      "Vrishabha Dharma Guardian",
      "ವೃಷಭ ಧರ್ಮ ರಕ್ಷಕ",
      "वृषभ धर्म रक्षक",
      "वृषभ धर्म रक्षक",
      "వృషభ ధర్మ రక్షకుడు",
      "ரிஷப தர்ம காவலன்",
      "വൃഷഭ ധർമ്മ രക്ഷകൻ"
    ),
  },

  // ======================== ADULT FEMALE (4: 2 Young Adult + 2 Midlife) ========================
  {
    id: "ava_23_lady_mahashakti",
    index: 23,
    code: "#23",
    archetype: "lady_hero",
    ageGroup: "adult",
    matureAgeTier: "young_adult",
    gender: "Female",
    cast: "devi",
    hasPrebakedBackdrop: false,
    vfxTheme: "lotus",
    auraColor: "#f43f5e",
    shirtColor: "#be185d",
    accentColor: "#fde047",
    capeColor: "#dc2626",
    emblemSymbol: "lotus",
    personaLabel: "Maha Shakti Devi",
    titles7L: mkTitles(
      "Maha Shakti Devi",
      "ಮಹಾ ಶಕ್ತಿ ದೇವಿ ಮಹಾರಥಿ",
      "महा शक्ति देवी महारथी",
      "महा शक्ती देवी महारथी",
      "మహా శక్తి దేవి మహారథి",
      "மகா சக்தி தேவி மகாரதி",
      "മഹാ ശക്തി ദേവി മഹാരഥി"
    ),
  },
  {
    id: "ava_24_lady_lakshmi",
    index: 24,
    code: "#24",
    archetype: "lady_hero",
    ageGroup: "adult",
    matureAgeTier: "young_adult",
    gender: "Female",
    cast: "devi",
    hasPrebakedBackdrop: false,
    vfxTheme: "chakra",
    auraColor: "#2dd4bf",
    shirtColor: "#0f766e",
    accentColor: "#facc15",
    capeColor: "#be123c",
    emblemSymbol: "crown",
    personaLabel: "Sri Vahini Teal Sovereign",
    titles7L: mkTitles(
      "Sri Vahini Teal Sovereign",
      "ಶ್ರೀ ವಾಹಿನಿ ದಿವ್ಯ ನಾಯಕಿ",
      "श्री वाहिनी दिव्य नायिका",
      "श्री वाहिनी दिव्य नायिका",
      "శ్రీ వాహిని దివ్య నాయిక",
      "ஸ்ரீ வாஹினி திவ்ய நாயகி",
      "ശ്രീ വാഹിനി ദിവ്യ നായിക"
    ),
  },
  {
    id: "ava_25_lady_gayatri",
    index: 25,
    code: "#25",
    archetype: "lady_hero",
    ageGroup: "adult",
    matureAgeTier: "midlife",
    gender: "Female",
    cast: "adultWoman",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "starlight",
    auraColor: "#60a5fa",
    shirtColor: "#1d4ed8",
    accentColor: "#fde047",
    capeColor: "#ea580c",
    emblemSymbol: "star",
    personaLabel: "Astral Gayatri Heroine",
    titles7L: mkTitles(
      "Astral Gayatri Heroine",
      "ಗಾಯತ್ರಿ ನಕ್ಷತ್ರ ರಕ್ಷಕಿ",
      "गायत्री नक्षत्र रक्षिका",
      "गायत्री नक्षत्र रक्षिका",
      "గాయత్రి నక్షత్ర రక్షకి",
      "காயத்ரி நட்சத்திர காவலி",
      "ഗായത്രി നക്ഷത്ര രക്ഷകി"
    ),
  },
  {
    id: "ava_26_lady_kaali",
    index: 26,
    code: "#26",
    archetype: "lady_hero",
    ageGroup: "adult",
    matureAgeTier: "midlife",
    gender: "Female",
    cast: "adultWoman",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "solar",
    auraColor: "#f87171",
    shirtColor: "#991b1b",
    accentColor: "#fbbf24",
    capeColor: "#7e22ce",
    emblemSymbol: "sun",
    personaLabel: "Surya Agni Shakti",
    titles7L: mkTitles(
      "Surya Agni Shakti",
      "ಸೂರ್ಯ ಅಗ್ನಿ ಶಕ್ತಿ ನಾಯಕಿ",
      "सूर्य अग्नि शक्ति नायिका",
      "सूर्य अग्नी शक्ती नायिका",
      "సూర్య అగ్ని శక్తి నాయిక",
      "சூர்ய அக்னி சக்தி நாயகி",
      "സൂര്യ അഗ്നി ശക്തി നായിക"
    ),
  },

  // ======================== SENIOR (4: 2M / 2F) ========================
  {
    id: "ava_27_senior_man_bhishma",
    index: 27,
    code: "#27",
    archetype: "senior_man_hero",
    ageGroup: "senior",
    gender: "Male",
    cast: "elderMan",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "solar",
    auraColor: "#f87171",
    shirtColor: "#991b1b",
    accentColor: "#fde047",
    capeColor: "#b45309",
    emblemSymbol: "sun",
    personaLabel: "Bhishma Pitamaha Guardian",
    titles7L: mkTitles(
      "Bhishma Pitamaha Guardian",
      "ಭೀಷ್ಮ ಪಿತಾಮಹ ಮಹಾವೀರ",
      "भीष्म पितामह महावीर",
      "भीष्म पितामह महावीर",
      "భీష్మ పితామహ మహావీరుడు",
      "பீஷ்ம பிதாமக மகாவீரன்",
      "ഭീഷ്മ പിതാമഹ മഹാവീരൻ"
    ),
  },
  {
    id: "ava_28_senior_man_vasishta",
    index: 28,
    code: "#28",
    archetype: "senior_man_hero",
    ageGroup: "senior",
    gender: "Male",
    cast: "elderMan",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "chakra",
    auraColor: "#38bdf8",
    shirtColor: "#1e40af",
    accentColor: "#facc15",
    capeColor: "#0891b2",
    emblemSymbol: "chakra",
    personaLabel: "Acharya Vasishta Elder Sage",
    titles7L: mkTitles(
      "Acharya Vasishta Elder Sage",
      "ಆಚಾರ್ಯ ವಸಿಷ್ಠ ಧರ್ಮ ವೀರ",
      "आचार्य वशिष्ठ धर्म वीर",
      "आचार्य वशिष्ठ धर्म वीर",
      "ఆచార్య వశిష్ఠ ధర్మ వీరుడు",
      "ஆச்சார்ய வசிஷ்ட தர்ம வீரன்",
      "ആചാര്യ വസിഷ്ഠ ധർമ്മ വീരൻ"
    ),
  },
  {
    id: "ava_29_senior_woman_gayatri",
    index: 29,
    code: "#29",
    archetype: "senior_woman_hero",
    ageGroup: "senior",
    gender: "Female",
    cast: "elderWoman",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "lotus",
    auraColor: "#fbbf24",
    shirtColor: "#881337",
    accentColor: "#fde68a",
    capeColor: "#b45309",
    emblemSymbol: "lotus",
    personaLabel: "Rajmata Gayatri Devi",
    titles7L: mkTitles(
      "Rajmata Gayatri Devi",
      "ರಾಜಮಾತಾ ಗಾಯತ್ರಿ ದೇವಿ",
      "राजमाता गायत्री देवी",
      "राजमाता गायत्री देवी",
      "రాజమాత గాయత్రి దేవి",
      "ராஜமாதா காயத்ரி தேவி",
      "രാജമാതാ ഗായത്രി ദേവി"
    ),
  },
  {
    id: "ava_30_senior_woman_annapurna",
    index: 30,
    code: "#30",
    archetype: "senior_woman_hero",
    ageGroup: "senior",
    gender: "Female",
    cast: "elderWoman",
    hasPrebakedBackdrop: true,
    useSplitDualFrame: true,
    vfxTheme: "chakra",
    auraColor: "#34d399",
    shirtColor: "#047857",
    accentColor: "#fde047",
    capeColor: "#d97706",
    emblemSymbol: "crown",
    personaLabel: "Matri Annapurna Sovereign",
    hasGlasses: true,
    titles7L: mkTitles(
      "Matri Annapurna Sovereign",
      "ಮಾತೃ ಅನ್ನಪೂರ್ಣೇಶ್ವರಿ ದೇವಿ",
      "मातृ अन्नपूर्णा देवी",
      "मातृ अन्नपूर्णा देवी",
      "మాతృ అన్నపూర్ణా దేవి",
      "அன்னபூரணி மாதா தேவி",
      "മാതൃ അന്നപൂർണ്ണ ദേവി"
    ),
  },
] as const;

const AVATARA_BY_ID = new Map<string, Avatara30Entry>(
  AVATARA_ROSTER_30.map((entry) => [entry.id, entry])
);

function hashAvataraSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function getAgeGroupFromBracketOrYears(
  ageYears: number,
  bracket?: ComicAgeBracket
): AvataraAgeGroup {
  if (bracket === "infant") return "infant";
  if (bracket === "early_child") return "toddler";
  if (bracket === "tween") return "kid";
  if (bracket === "adolescent") return "teen";
  if (bracket === "senior") return "senior";
  if (bracket) return "adult";
  if (ageYears < 2.5) return "infant";
  if (ageYears < 6) return "toddler";
  if (ageYears < 13) return "kid";
  if (ageYears < 20) return "teen";
  if (ageYears < 55) return "adult";
  return "senior";
}

export function getMatureAgeTierForYears(ageYears: number): MatureAgeTier | undefined {
  const age = Number.isFinite(ageYears) ? ageYears : 28;
  if (age >= 20 && age < 35) return "young_adult";
  if (age >= 35 && age < 55) return "midlife";
  return undefined;
}

export function getAvatara30ById(id?: string | null): Avatara30Entry {
  if (id && AVATARA_BY_ID.has(id)) {
    return AVATARA_BY_ID.get(id)!;
  }
  return AVATARA_ROSTER_30[18]!; // ava_19_gents_surya default
}

const lastPickedAvataraByProfile = new Map<string, string>();

function secureRandomUint32(): number {
  try {
    if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return buf[0] ?? 0;
    }
  } catch {
    // Fallback to Math.random below
  }
  return Math.floor(Math.random() * 0xffffffff);
}

/**
 * Assigns an Avatara from the 30 Studio-Manga roster matching exact AgeGroup x Gender.
 * When `randomize` or `variationSeed` is active, randomly rotates through all
 * age- and gender-matched avatars so every generation feels fresh and never repeats.
 */
export function resolveAvatara30Entry(params: {
  name: string;
  birthDate: string;
  birthTime?: string;
  ageYears: number;
  gender: "Male" | "Female";
  rashiIndex?: number;
  nakshatraIndex?: number;
  preferredId?: string;
  variationSeed?: number;
  randomize?: boolean;
}): Avatara30Entry {
  if (params.preferredId && AVATARA_BY_ID.has(params.preferredId)) {
    const pref = AVATARA_BY_ID.get(params.preferredId)!;
    if (pref.gender === params.gender) return pref;
  }

  const group = getAgeGroupFromBracketOrYears(params.ageYears);
  const desiredTier = group === "adult" ? getMatureAgeTierForYears(params.ageYears) : undefined;
  const groupGenderPool = AVATARA_ROSTER_30.filter(
    (item) => item.ageGroup === group && item.gender === params.gender
  );
  const subTierPool = desiredTier
    ? groupGenderPool.filter((item) => item.matureAgeTier === desiredTier)
    : groupGenderPool;
  const pool = subTierPool.length > 0 ? subTierPool : groupGenderPool;
  const safePool =
    pool.length > 0
      ? pool
      : AVATARA_ROSTER_30.filter((item) => item.gender === params.gender);

  const seedStr = `${params.name.trim().toLowerCase()}|${params.birthDate}|${params.birthTime ?? ""}|${params.gender}|${params.rashiIndex ?? 0}|${params.nakshatraIndex ?? 0}`;
  const isRandomMode = Boolean(params.randomize) || typeof params.variationSeed === "number";

  if (isRandomMode) {
    const profileKey = `${params.name.trim().toLowerCase()}|${params.birthDate}|${params.gender}|${group}|${desiredTier ?? "std"}`;
    const lastId = lastPickedAvataraByProfile.get(profileKey);
    const nonRepeatingPool =
      lastId && safePool.length >= 2
        ? safePool.filter((item) => item.id !== lastId)
        : safePool;
    const entropy =
      (hashAvataraSeed(seedStr) ^
        ((params.variationSeed ?? 0) * 2654435761) ^
        secureRandomUint32()) >>>
      0;
    const picked = nonRepeatingPool[entropy % nonRepeatingPool.length]!;
    lastPickedAvataraByProfile.set(profileKey, picked.id);
    return picked;
  }

  const idx = hashAvataraSeed(seedStr) % safePool.length;
  return safePool[idx]!;
}

/** Joins relative public comic_art asset path cleanly with Vite BASE_URL. */
export function comicArtUrl(relPath: string): string {
  const cleanRel = relPath.replace(/^\/+/, "");
  const base =
    (typeof import.meta !== "undefined" &&
      (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL) ||
    "/";
  const normBase = base.endsWith("/") ? base : `${base}/`;
  return `${normBase}comic_art/${cleanRel}`;
}

export function resolveBackdropUrlForScene(scene: ComicSceneTheme, isCover = false): string {
  if (isCover) return comicArtUrl("scenes/cover_action.webp");
  switch (scene) {
    case "golden-gurukula":
      return comicArtUrl("scenes/golden_gurukula.webp");
    case "karmic-storm":
      return comicArtUrl("scenes/karmic_storm.webp");
    case "auspicious-sun":
      return comicArtUrl("scenes/auspicious_sun.webp");
    case "nakshatra-night":
      return comicArtUrl("scenes/cover_action.webp");
    case "dawn-temple":
    default:
      return comicArtUrl("scenes/dawn_temple.webp");
  }
}

export function mapEmotionPoseToHeroPoseFile(
  emotion: ComicEmotion,
  pose: ComicPose,
  supportsCuriousFile: boolean
): "cover" | "super" | "anjali" | "thinking" | "worried" | "curious" {
  if (emotion === "worried" || emotion === "sad" || emotion === "shocked" || emotion === "angry") {
    return "worried";
  }
  if (emotion === "surprised") {
    return supportsCuriousFile ? "curious" : "super";
  }
  if (pose === "super" || pose === "thumbsup" || emotion === "excited") {
    return "super";
  }
  if (emotion === "curious" && supportsCuriousFile && pose !== "handsfolded") {
    return "curious";
  }
  if (emotion === "thinking" || emotion === "curious" || pose === "thinking") {
    return "thinking";
  }
  return "anjali";
}

/** Picks an age-matched (and midlife-tier matched) opposite-gender partner Avatara ID for Chapter 8 Couple panels. */
export function resolveSpouseAvataraFor(heroEntry: Avatara30Entry, variantSeed = 0): Avatara30Entry {
  const isSenior = heroEntry.ageGroup === "senior";
  const targetGroup: AvataraAgeGroup = isSenior ? "senior" : "adult";
  const targetGender = heroEntry.gender === "Male" ? "Female" : "Male";
  const groupCandidates = AVATARA_ROSTER_30.filter(
    (entry) => entry.ageGroup === targetGroup && entry.gender === targetGender
  );
  const tierCandidates =
    targetGroup === "adult" && heroEntry.matureAgeTier
      ? groupCandidates.filter((entry) => entry.matureAgeTier === heroEntry.matureAgeTier)
      : groupCandidates;
  const candidates = tierCandidates.length > 0 ? tierCandidates : groupCandidates;
  if (candidates.length > 0) {
    return candidates[(heroEntry.index + Math.abs(variantSeed)) % candidates.length]!;
  }
  return getAvatara30ById(targetGender === "Female" ? "ava_24_lady_lakshmi" : "ava_19_gents_surya");
}

/** Picks a crisp alpha-transparent Child Avatara ID for Chapter 9 Parent-Child / Family panels. */
export function resolveChildAvataraFor(heroEntry: Avatara30Entry, variantIdx = 0): Avatara30Entry {
  const kids = [
    "ava_05_toddler_girl_chutki",
    "ava_01_baby_boy_krishna",
    "ava_08_kid_boy_chintu",
    "ava_10_kid_girl_bala_shakti",
  ];
  const pick = kids[(heroEntry.index + Math.max(0, variantIdx)) % kids.length]!;
  return getAvatara30ById(pick);
}

export function mapPanditPoseFile(
  emotion: ComicEmotion,
  pose: ComicPose,
  hasCompanion: boolean
): "abhaya" | "teaching" | "gesturing" | "reading" {
  if (hasCompanion || pose === "pointingright") return "gesturing";
  if (pose === "pointingup" || emotion === "excited" || emotion === "surprised") return "teaching";
  if (pose === "holdingbook" || emotion === "thinking" || emotion === "curious") {
    return "reading";
  }
  return "abhaya";
}
