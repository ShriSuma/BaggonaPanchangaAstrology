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
    personaLabel: "Bal Krishna",
    titles7L: mkTitles(
      "Bal Krishna",
      "ಬಾಲ ಕೃಷ್ಣ",
      "बाल कृष्ण",
      "बाळ कृष्ण",
      "బాల కృష్ణ",
      "பால கிருஷ்ணா",
      "ബാലകൃഷ്ണ"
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
    personaLabel: "Bal Tara",
    titles7L: mkTitles(
      "Bal Tara",
      "ಬಾಲ ತಾರಾ",
      "बाल तारा",
      "बाळ तारा",
      "బాల తార",
      "பால தாரா",
      "ബാല താര"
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
    personaLabel: "Bal Bheem",
    titles7L: mkTitles(
      "Bal Bheem",
      "ಬಾಲ ಭೀಮ",
      "बाल भीम",
      "बाळ भीम",
      "బాల భీమ",
      "பால பீமன்",
      "ബാല ഭീമൻ"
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
    personaLabel: "Balaram",
    titles7L: mkTitles(
      "Balaram",
      "ಬಲರಾಮ",
      "बलराम",
      "बलराम",
      "బలరామ",
      "பலராமன்",
      "ബലരാമൻ"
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
    personaLabel: "Bal Radha",
    titles7L: mkTitles(
      "Bal Radha",
      "ಬಾಲ ರಾಧಾ",
      "बाल राधा",
      "बाळ राधा",
      "బాల రాధ",
      "பால ராதா",
      "ബാല രാധ"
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
    personaLabel: "Radha",
    titles7L: mkTitles(
      "Radha",
      "ರಾಧಾ",
      "राधा",
      "राधा",
      "రాధ",
      "ராதா",
      "രാധ"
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
    personaLabel: "Bal Ganesha",
    titles7L: mkTitles(
      "Bal Ganesha",
      "ಬಾಲ ಗಣೇಶ",
      "बाल गणेश",
      "बाळ गणेश",
      "బాల గణేశ",
      "பால கணேஷ்",
      "ബാല ഗണേശൻ"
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
    personaLabel: "Bal Hanuman",
    titles7L: mkTitles(
      "Bal Hanuman",
      "ಬಾಲ ಹನುಮಾನ್",
      "बाल हनुमान",
      "बाळ हनुमान",
      "బాల హనుమాన్",
      "பால ஹனுமான்",
      "ബാല ഹനുമാൻ"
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
    personaLabel: "Dhruv",
    hasGlasses: true,
    titles7L: mkTitles(
      "Dhruv",
      "ಧ್ರುವ",
      "ध्रुव",
      "ध्रुव",
      "ధ్రువ",
      "துருவன்",
      "ധ്രുവൻ"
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
    personaLabel: "Bal Gauri",
    titles7L: mkTitles(
      "Bal Gauri",
      "ಬಾಲ ಗೌರಿ",
      "बाल गौरी",
      "बाळ गौरी",
      "బాల గౌరి",
      "பால கௌரி",
      "ബാല ഗൗരി"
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
    personaLabel: "Meera",
    titles7L: mkTitles(
      "Meera",
      "ಮೀರಾ",
      "मीरा",
      "मीरा",
      "మీరా",
      "மீரா",
      "മീര"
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
    personaLabel: "Sita",
    titles7L: mkTitles(
      "Sita",
      "ಸೀತಾ",
      "सीता",
      "सीता",
      "సీత",
      "சீதா",
      "സീത"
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
    personaLabel: "Lakshmana",
    titles7L: mkTitles(
      "Lakshmana",
      "ಲಕ್ಷ್ಮಣ",
      "लक्ष्मण",
      "लक्ष्मण",
      "లక్ష్మణ",
      "லட்சுமணன்",
      "ലക്ഷ്മണൻ"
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
    personaLabel: "Abhimanyu",
    titles7L: mkTitles(
      "Abhimanyu",
      "ಅಭಿಮನ್ಯು",
      "अभिमन्यु",
      "अभिमन्यू",
      "అభిమన్యు",
      "அபிமன்யு",
      "അഭിമന്യു"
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
    personaLabel: "Karna",
    titles7L: mkTitles(
      "Karna",
      "ಕರ್ಣ",
      "कर्ण",
      "कर्ण",
      "కర్ణ",
      "கர்ணன்",
      "കർണ്ണൻ"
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
    personaLabel: "Bhavani",
    titles7L: mkTitles(
      "Bhavani",
      "ಭವಾನಿ",
      "भवानी",
      "भवानी",
      "భవాని",
      "பவானி",
      "ഭവാനി"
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
    personaLabel: "Saraswati",
    hasGlasses: true,
    titles7L: mkTitles(
      "Saraswati",
      "ಸರಸ್ವತಿ",
      "सरस्वती",
      "सरस्वती",
      "సరస్వతి",
      "சரஸ்வதி",
      "സരസ്വതി"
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
    personaLabel: "Durga",
    titles7L: mkTitles(
      "Durga",
      "ದುರ್ಗಾ",
      "दुर्गा",
      "दुर्गा",
      "దుర్గ",
      "துர்கா",
      "ദുർഗ്ഗ"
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
    personaLabel: "Surya",
    titles7L: mkTitles(
      "Surya",
      "ಸೂರ್ಯ",
      "सूर्य",
      "सूर्य",
      "సూర్య",
      "சூர்யா",
      "സൂര്യൻ"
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
    personaLabel: "Hanuman",
    titles7L: mkTitles(
      "Hanuman",
      "ಹನುಮಾನ್",
      "हनुमान",
      "हनुमान",
      "హనుమాన్",
      "ஹனுமான்",
      "ഹനുമാൻ"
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
    personaLabel: "Shiva",
    titles7L: mkTitles(
      "Shiva",
      "ಶಿವ",
      "शिव",
      "शिव",
      "శివ",
      "சிவா",
      "ശിവൻ"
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
    personaLabel: "Shri Ram",
    titles7L: mkTitles(
      "Shri Ram",
      "ಶ್ರೀ ರಾಮ",
      "श्री राम",
      "श्रीराम",
      "శ్రీ రామ్",
      "ஸ்ரீ ராம்",
      "ശ്രീരാം"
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
    personaLabel: "Parvati",
    titles7L: mkTitles(
      "Parvati",
      "ಪಾರ್ವತಿ",
      "पार्वती",
      "पार्वती",
      "పార్వతి",
      "பார்வதி",
      "പാർവ്വതി"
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
    personaLabel: "Lakshmi",
    titles7L: mkTitles(
      "Lakshmi",
      "ಲಕ್ಷ್ಮಿ",
      "लक्ष्मी",
      "लक्ष्मी",
      "లక్ష్మి",
      "லட்சுமி",
      "ലക്ഷ്മി"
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
    personaLabel: "Gayatri",
    titles7L: mkTitles(
      "Gayatri",
      "ಗಾಯತ್ರಿ",
      "गायत्री",
      "गायत्री",
      "గాయత్రి",
      "காயத்ரி",
      "ഗായത്രി"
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
    personaLabel: "Kali",
    titles7L: mkTitles(
      "Kali",
      "ಕಾಳಿ",
      "काली",
      "काली",
      "కాళి",
      "காளி",
      "കാളി"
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
    personaLabel: "Bhishma",
    titles7L: mkTitles(
      "Bhishma",
      "ಭೀಷ್ಮ",
      "भीष्म",
      "भीष्म",
      "భీష్మ",
      "பீஷ்மர்",
      "ഭീഷ്മർ"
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
    personaLabel: "Vasishta",
    titles7L: mkTitles(
      "Vasishta",
      "ವಸಿಷ್ಠ",
      "वशिष्ठ",
      "वशिष्ठ",
      "వశిష్ఠ",
      "வசிஷ்டர்",
      "വസിഷ്ഠൻ"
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
    personaLabel: "Yashoda",
    titles7L: mkTitles(
      "Yashoda",
      "ಯಶೋದಾ",
      "यशोदा",
      "यशोदा",
      "యశోద",
      "யசோதா",
      "യശോദ"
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
    personaLabel: "Annapurna",
    hasGlasses: true,
    titles7L: mkTitles(
      "Annapurna",
      "ಅನ್ನಪೂರ್ಣ",
      "अन्नपूर्णा",
      "अन्नपूर्णा",
      "అన్నపూర్ణ",
      "அன்னபூரணி",
      "അന്നപൂർണ്ണ"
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
): "cover" | "anjali" | "thinking" | "worried" | "curious" {
  if (emotion === "worried" || emotion === "sad" || emotion === "shocked" || emotion === "angry") {
    return "worried";
  }
  if (emotion === "surprised") {
    return supportsCuriousFile ? "curious" : "thinking";
  }
  if (pose === "super" || pose === "thumbsup" || emotion === "excited") {
    return supportsCuriousFile ? "curious" : "anjali";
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
