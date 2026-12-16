/**
 * ============================================================================
 * BAGGONA PANCHANGA — 120 HERO AVATARA ROSTER (>= 10 PER AGE GROUP x GENDER)
 * ============================================================================
 * Expands the 30 Studio-Manga anchors (`AVATARA_ROSTER_30`) into 120 distinct
 * superhero character profiles (10 per AgeGroup x Gender across 6 age groups x
 * 2 genders), each combining:
 *   - Matched Studio-Manga painted archetype (`baseAvatara30Id`)
 *   - Unique `comicgen` modular DNA (`headStyle`, `attireStyle`, colors, skin)
 *   - Distinct cape/aura/emblem & subtle aura hue rotation
 *   - Pure 7-language native Hero Title (zero Latin leaks in Indic scripts)
 */

import { pick7, type SevenLang } from "../../services/sampoornaMaster25Locale7L";
import {
  AVATARA_ROSTER_30,
  getAgeGroupFromBracketOrYears,
  getMatureAgeTierForYears,
  type Avatara30Entry,
  type AvataraAgeGroup,
  type MatureAgeTier,
} from "./avataraRoster30";
import type {
  ComicAttireStyle,
  ComicCastId,
  ComicEmblemSymbol,
  ComicHeadStyle,
  ComicLanguage,
  ComicSuperheroArchetype,
} from "./types";

export interface AvataraHero120Entry {
  id: string;
  baseAvatara30Id: string;
  /** Optional dedicated studio-manga portrait folder (e.g. ava_mid_m3, ava_mid_f3). */
  portraitDir?: string;
  hasPrebakedBackdropOverride?: boolean;
  slotNumber: number; // 1..10 within its AgeGroup x Gender bucket
  globalCode: string; // #001..#120
  ageGroup: AvataraAgeGroup;
  matureAgeTier?: MatureAgeTier;
  gender: "Male" | "Female";
  archetype: ComicSuperheroArchetype;
  cast: ComicCastId;
  headStyle: ComicHeadStyle;
  attireStyle: ComicAttireStyle;
  shirtColor: string;
  accentColor: string;
  capeColor: string;
  auraColor: string;
  skinColor: string;
  emblemSymbol: ComicEmblemSymbol;
  visualHueDeg: number;
  personaLabel: string;
  titles7L: Record<ComicLanguage, string>;
}

interface VariantFacet {
  key: string;
  shirtColor: string;
  accentColor: string;
  capeColor: string;
  auraColor: string;
  skinColor: string;
  emblemSymbol: ComicEmblemSymbol;
  visualHueDeg: number;
  suffix7L: Record<ComicLanguage, string>;
}

const TEN_HERO_FACETS: readonly VariantFacet[] = [
  {
    key: "surya_gold",
    shirtColor: "#d97706",
    accentColor: "#1e293b",
    capeColor: "#dc2626",
    auraColor: "#fbbf24",
    skinColor: "#e6b89c",
    emblemSymbol: "sun",
    visualHueDeg: 0,
    suffix7L: {
      en: "Surya Solar Vanguard",
      kn: "ಸೂರ್ಯ ತೇಜ ವೀರ",
      hi: "सूर्य तेज नायक",
      mr: "सूर्य तेज वीर",
      te: "సూర్య తేజ నాయకుడు",
      ta: "சூரிய தேஜ நாயகன்",
      ml: "സൂര്യ തേജ നായകൻ",
    },
  },
  {
    key: "agni_crimson",
    shirtColor: "#b91c1c",
    accentColor: "#fbbf24",
    capeColor: "#991b1b",
    auraColor: "#f97316",
    skinColor: "#e2b291",
    emblemSymbol: "lightning",
    visualHueDeg: -8,
    suffix7L: {
      en: "Agni Flame Guardian",
      kn: "ಅಗ್ನಿ ಜ್ವಾಲಾ ರಕ್ಷಕ",
      hi: "अग्नि ज्वाला रक्षक",
      mr: "अग्नी ज्वाला रक्षक",
      te: "అగ్ని జ్వాలా రక్షకుడు",
      ta: "அக்னி ஜ்வாலா காப்பாளர்",
      ml: "അഗ്നി ജ്വാലാ രക്ഷകൻ",
    },
  },
  {
    key: "chandra_indigo",
    shirtColor: "#312e81",
    accentColor: "#facc15",
    capeColor: "#4338ca",
    auraColor: "#818cf8",
    skinColor: "#eeddc5",
    emblemSymbol: "star",
    visualHueDeg: 8,
    suffix7L: {
      en: "Chandra Starlit Seeker",
      kn: "ಚಂದ್ರ ನಕ್ಷತ್ರ ಜ್ಯೋತಿ",
      hi: "चन्द्र नक्षत्र साधक",
      mr: "चंद्र नक्षत्र साधक",
      te: "చంద్ర నక్షత్ర జ్యోతి",
      ta: "சந்திர நட்சத்திர சுடர்",
      ml: "ചന്ദ്ര നക്ഷത്ര ജ്യോതി",
    },
  },
  {
    key: "dharma_emerald",
    shirtColor: "#047857",
    accentColor: "#fde047",
    capeColor: "#0f766e",
    auraColor: "#34d399",
    skinColor: "#dca684",
    emblemSymbol: "chakra",
    visualHueDeg: 14,
    suffix7L: {
      en: "Dharma Chakra Titan",
      kn: "ಧರ್ಮ ಚಕ್ರ ರಥಿ",
      hi: "धर्म चक्र महारथी",
      mr: "धर्म चक्र महारथी",
      te: "ధర్మ చక్ర సారథి",
      ta: "தர்ம சக்கர வீரன்",
      ml: "ധർമ്മ ചക്ര സാരഥി",
    },
  },
  {
    key: "lotus_rose",
    shirtColor: "#be185d",
    accentColor: "#fde68a",
    capeColor: "#9d174d",
    auraColor: "#f472b6",
    skinColor: "#e8be9e",
    emblemSymbol: "lotus",
    visualHueDeg: -14,
    suffix7L: {
      en: "Padma Heart Beacon",
      kn: "ಪದ್ಮ ಹೃದಯ ದೀಪ",
      hi: "पद्म हृदय ज्योति",
      mr: "पद्म हृदय ज्योती",
      te: "పద్మ హృదయ దీపం",
      ta: "பத்ம இதய தீபம்",
      ml: "പത്മ ഹൃദയ ദീപം",
    },
  },
  {
    key: "vajra_cobalt",
    shirtColor: "#1d4ed8",
    accentColor: "#facc15",
    capeColor: "#1e40af",
    auraColor: "#38bdf8",
    skinColor: "#c88d68",
    emblemSymbol: "lightning",
    visualHueDeg: 18,
    suffix7L: {
      en: "Vajra Sky Breaker",
      kn: "ವಜ್ರ ಗಗನ ವಿಜೇತ",
      hi: "वज्र गगन विजेता",
      mr: "वज्र गगन विजेता",
      te: "వజ్ర గగన విజేత",
      ta: "வஜ்ர வான் வெற்றியாளர்",
      ml: "വജ്ര ഗഗന വിജയി",
    },
  },
  {
    key: "kaveri_teal",
    shirtColor: "#0f766e",
    accentColor: "#fef08a",
    capeColor: "#115e59",
    auraColor: "#2dd4bf",
    skinColor: "#e6b89c",
    emblemSymbol: "crown",
    visualHueDeg: -18,
    suffix7L: {
      en: "Amrita Crown Sovereign",
      kn: "ಅಮೃತ ಕಿರೀಟ ಧೀರ",
      hi: "अमृत मुकुट धीर",
      mr: "अमृत मुकुट धीर",
      te: "అమృత కిరీట ధీరుడు",
      ta: "அமிர்த மகுட தீரன்",
      ml: "അമൃത കിരീട ധീരൻ",
    },
  },
  {
    key: "tapas_violet",
    shirtColor: "#6d28d9",
    accentColor: "#fde047",
    capeColor: "#5b21b6",
    auraColor: "#c084fc",
    skinColor: "#eeddc5",
    emblemSymbol: "chakra",
    visualHueDeg: 10,
    suffix7L: {
      en: "Tapas Cosmic Mystic",
      kn: "ತಪಸ್ ದಿವ್ಯ ಸಾಧಕ",
      hi: "तपस दिव्य साधक",
      mr: "तपस दिव्य साधक",
      te: "తపస్ దివ్య సాధకుడు",
      ta: "தபஸ் திவ்ய சாதகன்",
      ml: "തപസ് ദിവ്യ സാധകൻ",
    },
  },
  {
    key: "kirtan_amber",
    shirtColor: "#b45309",
    accentColor: "#fffbeb",
    capeColor: "#92400e",
    auraColor: "#f59e0b",
    skinColor: "#e2b291",
    emblemSymbol: "sun",
    visualHueDeg: -6,
    suffix7L: {
      en: "Kirtan Dawn Herald",
      kn: "ಉಷಾ ಕೀರ್ತನ ನಾಯಕ",
      hi: "उषा कीर्तन अग्रदूत",
      mr: "उषा कीर्तन अग्रदूत",
      te: "ఉషా కీర్తన ప్రబోధకుడు",
      ta: "உஷா கீர்த்தன முரசு",
      ml: "ഉഷാ കീർത്തന ദൂതൻ",
    },
  },
  {
    key: "dhruva_royal",
    shirtColor: "#1e293b",
    accentColor: "#fbbf24",
    capeColor: "#b91c1c",
    auraColor: "#fde047",
    skinColor: "#dca684",
    emblemSymbol: "star",
    visualHueDeg: 4,
    suffix7L: {
      en: "Dhruva Eternal Torch",
      kn: "ಧ್ರುವ ಅಖಂಡ ಜ್ಯೋತಿ",
      hi: "ध्रुव अखंड मशाल",
      mr: "ध्रुव अखंड दीप",
      te: "ధ్రువ అఖండ జ్యోతి",
      ta: "துருவ அழியாச் சுடர்",
      ml: "ധ്രുവ അഖണ്ഡ ദീപം",
    },
  },
];

const GROUP_COMICGEN_DNA: Record<
  `${AvataraAgeGroup}_${"Male" | "Female"}`,
  Array<{ cast: ComicCastId; headStyle: ComicHeadStyle; attireStyle: ComicAttireStyle }>
> = {
  infant_Male: [
    { cast: "boy", headStyle: "spikes", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "mediumhair", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "bald", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "wavy", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "shorthair", attireStyle: "casualtee" },
  ],
  infant_Female: [
    { cast: "girl", headStyle: "hairband", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "bindi", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "wavy", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "densehairwithband", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "messyponytail", attireStyle: "casualtee" },
  ],
  toddler_Male: [
    { cast: "boy", headStyle: "spikes", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "mediumhair", attireStyle: "fullsleeveshirt" },
    { cast: "boy", headStyle: "shorthair", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "wavy", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "densehair", attireStyle: "fullsleeveshirt" },
  ],
  toddler_Female: [
    { cast: "girl", headStyle: "hairband", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "densehairwithband", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "messyponytail", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "bindi", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "wavy", attireStyle: "fullsleeveshirt" },
  ],
  kid_Male: [
    { cast: "boy", headStyle: "spikes", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "mediumhair", attireStyle: "fullsleeveshirt" },
    { cast: "boy", headStyle: "mediumhairwithglasses", attireStyle: "fullsleeveshirt" },
    { cast: "boy", headStyle: "shorthair", attireStyle: "casualtee" },
    { cast: "boy", headStyle: "densehair", attireStyle: "fullsleeveshirt" },
  ],
  kid_Female: [
    { cast: "girl", headStyle: "hairband", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "densehairwithband", attireStyle: "fullsleeveshirt" },
    { cast: "girl", headStyle: "messyponytail", attireStyle: "casualtee" },
    { cast: "girl", headStyle: "wavy", attireStyle: "fullsleeveshirt" },
    { cast: "girl", headStyle: "mediumhairwithglasses", attireStyle: "fullsleeveshirt" },
  ],
  teen_Male: [
    { cast: "teenBoy", headStyle: "spikes", attireStyle: "fullsleeveshirt" },
    { cast: "teenBoy", headStyle: "mediumhair", attireStyle: "fullsleeveshirt" },
    { cast: "teenBoy", headStyle: "mediumhairwithglasses", attireStyle: "casualtee" },
    { cast: "teenBoy", headStyle: "densedreads", attireStyle: "casualtee" },
    { cast: "yuva", headStyle: "shorthair", attireStyle: "fullsleeveshirt" },
  ],
  teen_Female: [
    { cast: "teenGirl", headStyle: "wavy", attireStyle: "fullsleeveshirt" },
    { cast: "teenGirl", headStyle: "messyponytail", attireStyle: "casualtee" },
    { cast: "teenGirl", headStyle: "densehairwithband", attireStyle: "fullsleeveshirt" },
    { cast: "teenGirl", headStyle: "densehair", attireStyle: "fullsleeveshirt" },
    { cast: "teenGirl", headStyle: "mediumhairwithglasses", attireStyle: "casualtee" },
  ],
  adult_Male: [
    { cast: "adultMan", headStyle: "smallgoatee", attireStyle: "formal" },
    { cast: "adultMan", headStyle: "brettbeard", attireStyle: "formal" },
    { cast: "adultMan", headStyle: "englishmoustache", attireStyle: "formal" },
    { cast: "adultMan", headStyle: "fullgoatee", attireStyle: "formal" },
    { cast: "adultMan", headStyle: "egyptiangoatee", attireStyle: "fullsleeveshirt" },
  ],
  adult_Female: [
    { cast: "devi", headStyle: "bindi", attireStyle: "saree" },
    { cast: "adultWoman", headStyle: "highbun", attireStyle: "saree" },
    { cast: "adultWoman", headStyle: "wavy", attireStyle: "saree" },
    { cast: "adultWoman", headStyle: "densehair", attireStyle: "saree" },
    { cast: "adultWoman", headStyle: "topknotbun", attireStyle: "saree" },
  ],
  senior_Male: [
    { cast: "elderMan", headStyle: "oldman", attireStyle: "formal" },
    { cast: "elderMan", headStyle: "oldmanwithglasses", attireStyle: "formal" },
    { cast: "elderMan", headStyle: "turban", attireStyle: "formal" },
    { cast: "elderMan", headStyle: "paintersmoustache", attireStyle: "formal" },
    { cast: "elderMan", headStyle: "bald", attireStyle: "formal" },
  ],
  senior_Female: [
    { cast: "elderWoman", headStyle: "oldladywithglasses", attireStyle: "saree" },
    { cast: "elderWoman", headStyle: "highbun", attireStyle: "saree" },
    { cast: "elderWoman", headStyle: "bindi", attireStyle: "saree" },
    { cast: "elderWoman", headStyle: "topknotbun", attireStyle: "saree" },
    { cast: "elderWoman", headStyle: "densehair", attireStyle: "saree" },
  ],
};

function buildRoster120(): AvataraHero120Entry[] {
  const ageGroups: AvataraAgeGroup[] = ["infant", "toddler", "kid", "teen", "adult", "senior"];
  const genders: Array<"Male" | "Female"> = ["Male", "Female"];
  const list: AvataraHero120Entry[] = [];
  let globalIdx = 1;

  for (const ageGroup of ageGroups) {
    for (const gender of genders) {
      const allAnchors = AVATARA_ROSTER_30.filter(
        (a) => a.ageGroup === ageGroup && a.gender === gender
      );
      const dnaPool = GROUP_COMICGEN_DNA[`${ageGroup}_${gender}`];

      for (let slot = 0; slot < 10; slot++) {
        let matureAgeTier: MatureAgeTier | undefined;
        let anchorPool = allAnchors;
        if (ageGroup === "adult") {
          matureAgeTier = slot < 5 ? "young_adult" : "midlife";
          const subAnchors = allAnchors.filter((a) => a.matureAgeTier === matureAgeTier);
          if (subAnchors.length > 0) anchorPool = subAnchors;
        }
        const anchor = anchorPool[slot % anchorPool.length]!;
        const facet = TEN_HERO_FACETS[slot]!;
        const dna = dnaPool[slot % dnaPool.length]!;
        const codeStr = `#${String(globalIdx).padStart(3, "0")}`;
        const slotStr = String(slot + 1).padStart(2, "0");

        const titles7L: Record<ComicLanguage, string> = {
          en: `${anchor.titles7L.en} — ${facet.suffix7L.en}`,
          kn: `${anchor.titles7L.kn} — ${facet.suffix7L.kn}`,
          hi: `${anchor.titles7L.hi} — ${facet.suffix7L.hi}`,
          mr: `${anchor.titles7L.mr} — ${facet.suffix7L.mr}`,
          te: `${anchor.titles7L.te} — ${facet.suffix7L.te}`,
          ta: `${anchor.titles7L.ta} — ${facet.suffix7L.ta}`,
          ml: `${anchor.titles7L.ml} — ${facet.suffix7L.ml}`,
        };

        list.push({
          id: `ava120_${ageGroup}_${gender.toLowerCase()}_${slotStr}`,
          baseAvatara30Id: anchor.id,
          slotNumber: slot + 1,
          globalCode: codeStr,
          ageGroup,
          ...(matureAgeTier ? { matureAgeTier } : {}),
          gender,
          archetype: anchor.archetype,
          cast: dna.cast,
          headStyle: dna.headStyle,
          attireStyle: dna.attireStyle,
          shirtColor: facet.shirtColor,
          accentColor: facet.accentColor,
          capeColor: facet.capeColor,
          auraColor: facet.auraColor,
          skinColor: facet.skinColor,
          emblemSymbol: facet.emblemSymbol,
          visualHueDeg: facet.visualHueDeg,
          personaLabel: titles7L.en,
          titles7L,
        });
        globalIdx += 1;
      }
    }
  }
  return list;
}

export const AVATARA_ROSTER_120: readonly AvataraHero120Entry[] = buildRoster120();

const ADULT_SUBTIER_EXTRA_VARIANTS: AvataraHero120Entry[] = (() => {
  const extras: AvataraHero120Entry[] = [];
  const tiers: MatureAgeTier[] = ["young_adult", "midlife"];
  const genders: Array<"Male" | "Female"> = ["Male", "Female"];
  for (const tier of tiers) {
    for (const gender of genders) {
      const anchors = AVATARA_ROSTER_30.filter(
        (a) => a.ageGroup === "adult" && a.gender === gender && a.matureAgeTier === tier
      );
      const dnaPool = GROUP_COMICGEN_DNA[`adult_${gender}`];
      const facetOffset = tier === "young_adult" ? 5 : 0;
      for (let i = 0; i < 5; i++) {
        const anchor = anchors[(i + 1) % anchors.length]!;
        const facet = TEN_HERO_FACETS[(facetOffset + i) % TEN_HERO_FACETS.length]!;
        const dna = dnaPool[(i + 2) % dnaPool.length]!;
        const portraitDirsForBucket =
          tier === "midlife"
            ? gender === "Male"
              ? ["ava_mid_m3", "ava_mid_m4", "ava_21_gents_neelakantha", "ava_22_gents_vrishabha", "ava_mid_m3"]
              : ["ava_mid_f3", "ava_mid_f4", "ava_25_lady_gayatri", "ava_26_lady_kaali", "ava_mid_f3"]
            : gender === "Male"
              ? ["ava_ya_m3", "ava_19_gents_surya", "ava_20_gents_agni", "ava_ya_m3", "ava_19_gents_surya"]
              : ["ava_ya_f3", "ava_23_lady_mahashakti", "ava_24_lady_lakshmi", "ava_ya_f3", "ava_24_lady_lakshmi"];
        const chosenPortraitDir = portraitDirsForBucket[i % portraitDirsForBucket.length];
        const chosenPrebaked =
          chosenPortraitDir === "ava_ya_f3" ||
          chosenPortraitDir === "ava_23_lady_mahashakti" ||
          chosenPortraitDir === "ava_24_lady_lakshmi"
            ? false
            : true;
        const titles7L: Record<ComicLanguage, string> = {
          en: `${anchor.titles7L.en} — ${facet.suffix7L.en}`,
          kn: `${anchor.titles7L.kn} — ${facet.suffix7L.kn}`,
          hi: `${anchor.titles7L.hi} — ${facet.suffix7L.hi}`,
          mr: `${anchor.titles7L.mr} — ${facet.suffix7L.mr}`,
          te: `${anchor.titles7L.te} — ${facet.suffix7L.te}`,
          ta: `${anchor.titles7L.ta} — ${facet.suffix7L.ta}`,
          ml: `${anchor.titles7L.ml} — ${facet.suffix7L.ml}`,
        };
        extras.push({
          id: `ava120_${tier}_${gender.toLowerCase()}_x${String(i + 6).padStart(2, "0")}`,
          baseAvatara30Id: anchor.id,
          portraitDir: chosenPortraitDir,
          hasPrebakedBackdropOverride: chosenPrebaked,
          slotNumber: i + 6,
          globalCode: `#${tier === "young_adult" ? "Y" : "M"}${gender[0]}${i + 6}`,
          ageGroup: "adult",
          matureAgeTier: tier,
          gender,
          archetype: anchor.archetype,
          cast: dna.cast,
          headStyle: dna.headStyle,
          attireStyle: dna.attireStyle,
          shirtColor: facet.shirtColor,
          accentColor: facet.accentColor,
          capeColor: facet.capeColor,
          auraColor: facet.auraColor,
          skinColor: facet.skinColor,
          emblemSymbol: facet.emblemSymbol,
          visualHueDeg: facet.visualHueDeg,
          personaLabel: titles7L.en,
          titles7L,
        });
      }
    }
  }
  return extras;
})();

const AVATARA_120_BY_ID = new Map<string, AvataraHero120Entry>([
  ...AVATARA_ROSTER_120.map((a) => [a.id, a] as const),
  ...ADULT_SUBTIER_EXTRA_VARIANTS.map((a) => [a.id, a] as const),
]);

const lastPicked120ByProfile = new Map<string, string>();
const lastBase30ByProfile = new Map<string, string>();
const RECENT_GLOBAL_PORTRAITS_KEY = "baggona_comic_recent_portraits_v1";
const recentPortraitDirHistory: string[] = [];

function loadRecentPortraitHistory(): string[] {
  if (recentPortraitDirHistory.length > 0) return recentPortraitDirHistory;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(RECENT_GLOBAL_PORTRAITS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed.slice(0, 12)) {
            if (typeof item === "string" && item.trim()) recentPortraitDirHistory.push(item);
          }
        }
      }
    }
  } catch {
    // ignore storage limits
  }
  return recentPortraitDirHistory;
}

function recordRecentPortraitDir(dir: string): void {
  if (!dir) return;
  const idx = recentPortraitDirHistory.indexOf(dir);
  if (idx >= 0) recentPortraitDirHistory.splice(idx, 1);
  recentPortraitDirHistory.unshift(dir);
  if (recentPortraitDirHistory.length > 10) recentPortraitDirHistory.length = 10;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(RECENT_GLOBAL_PORTRAITS_KEY, JSON.stringify(recentPortraitDirHistory));
    }
  } catch {
    // ignore storage errors
  }
}

export function getEffectivePortraitDirFor120(entry: AvataraHero120Entry): string {
  return entry.portraitDir || entry.baseAvatara30Id;
}

function cryptoRandUint32(): number {
  try {
    if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return buf[0] ?? 0;
    }
  } catch {
    // fallback
  }
  return Math.floor(Math.random() * 0xffffffff);
}

export function getAvatara120ById(id?: string): AvataraHero120Entry | undefined {
  return id ? AVATARA_120_BY_ID.get(id) : undefined;
}

export function getAvatara120PoolForProfile(
  ageYears: number,
  gender: "Male" | "Female"
): AvataraHero120Entry[] {
  const group = getAgeGroupFromBracketOrYears(ageYears);
  if (group !== "adult") {
    return AVATARA_ROSTER_120.filter((a) => a.ageGroup === group && a.gender === gender);
  }
  const tier = getMatureAgeTierForYears(ageYears) ?? "young_adult";
  const base = AVATARA_ROSTER_120.filter(
    (a) => a.ageGroup === "adult" && a.gender === gender && a.matureAgeTier === tier
  );
  const extras = ADULT_SUBTIER_EXTRA_VARIANTS.filter(
    (a) => a.gender === gender && a.matureAgeTier === tier
  );
  return [...base, ...extras];
}

export function resolveRandomAvatara120Entry(params: {
  name: string;
  birthDate: string;
  birthTime?: string;
  ageYears: number;
  gender: "Male" | "Female";
  preferredAvatara30Id?: string;
  excludePortraitDirs?: string[];
  excludeIds?: string[];
  variationSeed?: number;
  randomize?: boolean;
}): AvataraHero120Entry {
  const group = getAgeGroupFromBracketOrYears(params.ageYears);
  const tier = group === "adult" ? getMatureAgeTierForYears(params.ageYears) : undefined;
  const fullPool = getAvatara120PoolForProfile(params.ageYears, params.gender);

  if (params.preferredAvatara30Id) {
    const byBase = fullPool.find((x) => x.baseAvatara30Id === params.preferredAvatara30Id);
    if (byBase) return byBase;
  }

  const seedStr = `${params.name.trim().toLowerCase()}|${params.birthDate}|${params.birthTime ?? ""}|${params.gender}|${group}|${tier ?? "std"}`;
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const baseHash = h >>> 0;

  const recentGlobal = loadRecentPortraitHistory();
  const excludedDirs = new Set<string>([
    ...(params.excludePortraitDirs ?? []),
    ...recentGlobal.slice(0, 3),
  ]);
  const excludedIdSet = new Set<string>(params.excludeIds ?? []);

  if (params.randomize || typeof params.variationSeed === "number") {
    const lastId = lastPicked120ByProfile.get(seedStr);
    const lastBase30 = lastBase30ByProfile.get(seedStr);
    const nonSameId = fullPool.filter((x) => x.id !== lastId && !excludedIdSet.has(x.id));
    const nonSameBase30 = nonSameId.filter((x) => x.baseAvatara30Id !== lastBase30);
    // Prefer alternating BOTH baseAvatara30Id (never repeat the same character face!) AND unseen portraitDirs
    const distinctDirFresh = (nonSameBase30.length > 0 ? nonSameBase30 : nonSameId).filter(
      (x) => !excludedDirs.has(getEffectivePortraitDirFor120(x))
    );
    const candidates =
      distinctDirFresh.length > 0
        ? distinctDirFresh
        : nonSameBase30.length > 0
          ? nonSameBase30
          : nonSameId.length > 0
            ? nonSameId
            : fullPool;
    const entropy =
      (baseHash ^ ((params.variationSeed ?? 0) * 2654435761) ^ cryptoRandUint32()) >>> 0;
    const chosen = candidates[entropy % candidates.length]!;
    lastPicked120ByProfile.set(seedStr, chosen.id);
    lastBase30ByProfile.set(seedStr, chosen.baseAvatara30Id);
    recordRecentPortraitDir(getEffectivePortraitDirFor120(chosen));
    return chosen;
  }

  const chosen = fullPool[baseHash % fullPool.length]!;
  recordRecentPortraitDir(getEffectivePortraitDirFor120(chosen));
  return chosen;
}

/** Ensures a clean native hero suffix label in all 7 scripts. */
export function getLocalizedAvatara120Title(entry: AvataraHero120Entry, lang: SevenLang): string {
  return pick7(entry.titles7L, lang);
}

export function resolveBaseAvatara30From120(entry120: AvataraHero120Entry): Avatara30Entry {
  return (
    AVATARA_ROSTER_30.find((a) => a.id === entry120.baseAvatara30Id) ??
    AVATARA_ROSTER_30[18]!
  );
}
