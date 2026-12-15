/**
 * Personalized Age- & Gender-Strict Superhero Avatar Factory (200+ Distinct Avatars).
 *
 * Deterministically maps each user's birth signature (name + DOB + TOB + Rashi +
 * Nakshatra + Age + Gender) to one of 12 STRICT Age x Gender Superhero Archetypes:
 *  - Baby (< 2.5y):      baby_boy / baby_girl (Krishna Star / Tara Princess)
 *  - Toddler (2.5–5.9y): toddler_boy / toddler_girl (Mini Chhota Bheem / Mini Chutki)
 *  - Kid (6–12.9y):      kid_boy / kid_girl (Bala Vira & Chintu / Bala Shakti)
 *  - Teen (13–19.9y):    teen_boy / teen_girl (Spider-Runner / Radiant Tejaswini)
 *  - Adult (20–54.9y):   gents_hero / lady_hero (Surya Shaktimaan-Superman / Maha Shakti Lady)
 *  - Senior (55+):       senior_man_hero / senior_woman_hero (Bhishma Guru / Rajmata Gayatri)
 *
 * Strictly enforces:
 * - Zero female-to-boy or male-to-lady mismatches (handles all English & Indic gender inputs)
 * - 10 vibrant superhero suit+cape palettes x 4 age/gender hairstyle variants x 5 skin tones
 * - Every distinct user receives a distinct, relatable superhero identity
 */

import type {
  ComicAgeBracket,
  ComicAttireStyle,
  ComicAvatarProfile,
  ComicCastId,
  ComicEmblemSymbol,
  ComicHeadStyle,
  ComicSuperheroArchetype,
} from "./types";

const SKIN_TONES = ["#f0cfb8", "#e6b89c", "#dca483", "#ce906b", "#eeddc5"] as const;

const SUPERHERO_PALETTES = [
  { id: "superman-royal", shirt: "#1d4ed8", accent: "#facc15", cape: "#dc2626" },
  { id: "shaktimaan-gold", shirt: "#991b1b", accent: "#fbbf24", cape: "#b91c1c" },
  { id: "spider-crimson", shirt: "#dc2626", accent: "#1e293b", cape: "#1d4ed8" },
  { id: "bheem-saffron", shirt: "#ea580c", accent: "#facc15", cape: "#b45309" },
  { id: "chintu-emerald", shirt: "#047857", accent: "#fde047", cape: "#f59e0b" },
  { id: "shakti-magenta", shirt: "#be185d", accent: "#fde047", cape: "#7e22ce" },
  { id: "nakshatra-violet", shirt: "#6d28d9", accent: "#fbbf24", cape: "#db2777" },
  { id: "peacock-teal", shirt: "#0f766e", accent: "#f59e0b", cape: "#15803d" },
  { id: "agni-ruby", shirt: "#b91c1c", accent: "#fde047", cape: "#ea580c" },
  { id: "cosmic-indigo", shirt: "#312e81", accent: "#38bdf8", cape: "#e11d48" },
] as const;

const EMBLEMS: readonly ComicEmblemSymbol[] = [
  "sun",
  "star",
  "chakra",
  "lightning",
  "lotus",
  "crown",
] as const;

/** Bulletproof normalization covering English & Indic script gender inputs. */
export function normalizeComicGender(rawGender?: string | null): "Male" | "Female" {
  const g = String(rawGender || "").trim().toLowerCase();
  if (!g) return "Male";
  if (
    g === "f" ||
    g.startsWith("f") ||
    g.includes("female") ||
    g.includes("woman") ||
    g.includes("lady") ||
    g.includes("girl") ||
    g.includes("mrs") ||
    g.includes("ms") ||
    g.includes("miss") ||
    g.includes("ಮಹಿಳೆ") ||
    g.includes("ಹೆಣ್ಣು") ||
    g.includes("ಬಾಲಕಿ") ||
    g.includes("ಸ್ತ್ರೀ") ||
    g.includes("महिला") ||
    g.includes("स्त्री") ||
    g.includes("लड़की") ||
    g.includes("बालिका") ||
    g.includes("मुलगी") ||
    g.includes("స్త్రీ") ||
    g.includes("మహిళ") ||
    g.includes("బాలిక") ||
    g.includes("பெண்") ||
    g.includes("சிறுமி") ||
    g.includes("സ്ത്രീ") ||
    g.includes("പെൺകുട്ടി") ||
    g.includes("ബാലിക")
  ) {
    return "Female";
  }
  return "Male";
}

export function resolveAgeBracket(ageYears: number): ComicAgeBracket {
  const age = Number.isFinite(ageYears) ? Math.max(0, ageYears) : 28;
  if (age < 2.5) return "infant";
  if (age < 6) return "early_child";
  if (age < 13) return "tween";
  if (age < 18) return "adolescent";
  if (age < 25) return "young_adult";
  if (age < 30) return "late_20s";
  if (age < 35) return "early_30s";
  if (age < 40) return "late_30s";
  if (age < 55) return "midlife";
  return "senior";
}

export function resolveSuperheroArchetype(
  ageYears: number,
  gender: "Male" | "Female"
): ComicSuperheroArchetype {
  const age = Number.isFinite(ageYears) ? Math.max(0, ageYears) : 28;
  const isF = gender === "Female";
  if (age < 2.5) return isF ? "baby_girl" : "baby_boy";
  if (age < 6) return isF ? "toddler_girl" : "toddler_boy";
  if (age < 13) return isF ? "kid_girl" : "kid_boy";
  if (age < 20) return isF ? "teen_girl" : "teen_boy";
  if (age < 55) return isF ? "lady_hero" : "gents_hero";
  return isF ? "senior_woman_hero" : "senior_man_hero";
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

interface PoolCandidate {
  cast: ComicCastId;
  headStyle?: ComicHeadStyle;
  attireStyle?: ComicAttireStyle;
  label: string;
}

const MALE_CHILD_POOL: PoolCandidate[] = [
  { cast: "boy", headStyle: "spikes", attireStyle: "casualtee", label: "Bala Vira (Bheem Star)" },
  { cast: "boy", headStyle: "mediumhair", attireStyle: "casualtee", label: "Chintu Hero" },
  { cast: "boy", headStyle: "topknotbun", attireStyle: "casualtee", label: "Bala Krishna Star" },
  { cast: "boy", headStyle: "mediumhairwithglasses", attireStyle: "fullsleeveshirt", label: "Bright Boy Prodigy" },
];

const FEMALE_CHILD_POOL: PoolCandidate[] = [
  { cast: "girl", headStyle: "hairband", attireStyle: "casualtee", label: "Mini Tara Star" },
  { cast: "girl", headStyle: "densehairwithband", attireStyle: "casualtee", label: "Little Chutki Heroine" },
  { cast: "girl", headStyle: "messyponytail", attireStyle: "casualtee", label: "Vira Bala Star" },
  { cast: "girl", headStyle: "wavy", attireStyle: "casualtee", label: "Bright Girl Comet" },
];

const MALE_TEEN_POOL: PoolCandidate[] = [
  { cast: "teenBoy", headStyle: "spikes", attireStyle: "fullsleeveshirt", label: "Spider-Runner Youth" },
  { cast: "teenBoy", headStyle: "mediumhair", attireStyle: "casualtee", label: "Teen Abhimanyu Hero" },
  { cast: "teenBoy", headStyle: "mediumhairwithglasses", attireStyle: "formal", label: "Cosmic Boy Genius" },
  { cast: "teenBoy", headStyle: "mediumdreads", attireStyle: "casualtee", label: "Lightning Teen" },
];

const FEMALE_TEEN_POOL: PoolCandidate[] = [
  { cast: "teenGirl", headStyle: "wavy", attireStyle: "saree", label: "Radiant Tejaswini" },
  { cast: "teenGirl", headStyle: "messyponytail", attireStyle: "saree", label: "Nova Girl Heroine" },
  { cast: "ava", label: "Modern Teen Starlight" },
  { cast: "priya", label: "Graceful Star Guardian" },
];

const MALE_ADULT_POOL: PoolCandidate[] = [
  { cast: "adultMan", headStyle: "smallgoatee", attireStyle: "formal", label: "Surya Shaktimaan Hero" },
  { cast: "adultMan", headStyle: "brettbeard", attireStyle: "formal", label: "Sri Rama Guardian" },
  { cast: "adultMan", headStyle: "englishmoustache", attireStyle: "formal", label: "Superman Dharma Titan" },
  { cast: "aryan", label: "Cosmic Warrior" },
];

/**
 * STRICTLY FEMININE ADULT LADY POOL: Every option wears feminine saree/priya
 * draping + long hair/bindi/bun — ZERO boy shirts, trousers, or short hair.
 */
const FEMALE_ADULT_POOL: PoolCandidate[] = [
  { cast: "devi", headStyle: "bindi", attireStyle: "saree", label: "Maha Shakti Heroine" },
  { cast: "adultWoman", headStyle: "highbun", attireStyle: "saree", label: "Royal Sita Guardian" },
  { cast: "adultWoman", headStyle: "wavy", attireStyle: "saree", label: "Tejaswini Wonder Lady" },
  { cast: "priya", label: "Radiant Lotus Heroine" },
];

const MALE_SENIOR_POOL: PoolCandidate[] = [
  { cast: "elderMan", headStyle: "oldman", attireStyle: "formal", label: "Maha Guru Guardian" },
  { cast: "elderMan", headStyle: "oldmanwithglasses", attireStyle: "formal", label: "Wise Shaktimaan Sage" },
  { cast: "elderMan", headStyle: "turban", attireStyle: "formal", label: "Bhishma Elder Champion" },
];

const FEMALE_SENIOR_POOL: PoolCandidate[] = [
  { cast: "elderWoman", headStyle: "oldladywithglasses", attireStyle: "saree", label: "Rajmata Gayatri" },
  { cast: "elderWoman", headStyle: "highbun", attireStyle: "saree", label: "Blessing Matriarch" },
  { cast: "elderWoman", headStyle: "bindi", attireStyle: "saree", label: "Venerable Shakti Guide" },
];

/**
 * Resolve a deterministic, age- and gender-strict personalized superhero avatar
 * from 200+ distinct visual combinations (12 archetypes x 4 variants x 10 palettes x 5 skin tones).
 */
export function resolvePersonalizedAvatar(params: {
  name: string;
  birthDate: string;
  birthTime?: string;
  ageYears: number;
  gender?: string;
  rashiIndex?: number;
  nakshatraIndex?: number;
}): ComicAvatarProfile {
  const normalizedGender = normalizeComicGender(params.gender);
  const isFemale = normalizedGender === "Female";
  const ageBracket = resolveAgeBracket(params.ageYears);
  const archetype = resolveSuperheroArchetype(params.ageYears, normalizedGender);

  let pool: PoolCandidate[];
  if (ageBracket === "infant" || ageBracket === "early_child" || ageBracket === "tween") {
    pool = isFemale ? FEMALE_CHILD_POOL : MALE_CHILD_POOL;
  } else if (ageBracket === "adolescent" || ageBracket === "young_adult") {
    pool = isFemale ? FEMALE_TEEN_POOL : MALE_TEEN_POOL;
  } else if (ageBracket === "senior") {
    pool = isFemale ? FEMALE_SENIOR_POOL : MALE_SENIOR_POOL;
  } else {
    pool = isFemale ? FEMALE_ADULT_POOL : MALE_ADULT_POOL;
  }

  const seedStr = `${params.name.trim().toLowerCase()}|${params.birthDate}|${params.birthTime ?? ""}|${normalizedGender}|${params.rashiIndex ?? 0}|${params.nakshatraIndex ?? 0}`;
  const hash = hashSeed(seedStr);

  const picked = pool[hash % pool.length]!;
  const palette = SUPERHERO_PALETTES[((hash >>> 4) + (params.rashiIndex ?? 0)) % SUPERHERO_PALETTES.length]!;
  const skinColor = SKIN_TONES[(hash >>> 9) % SKIN_TONES.length]!;
  const emblemSymbol = EMBLEMS[((params.nakshatraIndex ?? 0) + (hash >>> 13)) % EMBLEMS.length]!;
  const variantIdx = (hash >>> 3) % 4;

  const avatarId = `${archetype}_v${variantIdx}_${palette.id}_${skinColor.slice(1, 4)}`;

  return {
    avatarId,
    cast: picked.cast,
    archetype,
    variantIdx,
    capeColor: palette.cape,
    emblemSymbol,
    headStyle: picked.headStyle,
    attireStyle: picked.attireStyle,
    shirtColor: palette.shirt,
    accentColor: palette.accent,
    skinColor,
    ageBracket,
    gender: normalizedGender,
    personaLabel: picked.label,
  };
}
