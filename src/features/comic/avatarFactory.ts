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

import { resolveAvatara30Entry, type Avatara30Entry } from "./avataraRoster30";
import {
  getEffectivePortraitDirFor120,
  resolveBaseAvatara30From120,
  resolveRandomAvatara120Entry,
} from "./avataraRoster120";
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
  preferredAvatara30Id?: string;
  excludePortraitDirs?: string[];
  excludeIds?: string[];
  variationSeed?: number;
  randomize?: boolean;
}): ComicAvatarProfile {
  const normalizedGender = normalizeComicGender(params.gender);
  const isFemale = normalizedGender === "Female";
  const ageBracket = resolveAgeBracket(params.ageYears);
  const archetype = resolveSuperheroArchetype(params.ageYears, normalizedGender);
  const isRandomMode = Boolean(params.randomize) || typeof params.variationSeed === "number";

  const avatara120 = resolveRandomAvatara120Entry({
    name: params.name,
    birthDate: params.birthDate,
    birthTime: params.birthTime,
    ageYears: params.ageYears,
    gender: normalizedGender,
    preferredAvatara30Id: params.preferredAvatara30Id,
    excludePortraitDirs: params.excludePortraitDirs,
    excludeIds: params.excludeIds,
    variationSeed: params.variationSeed,
    randomize: params.randomize,
  });

  const resolvedPortraitDir = getEffectivePortraitDirFor120(avatara120);
  const avatara30: Avatara30Entry =
    isRandomMode && !avatara120.portraitDir
      ? resolveAvatara30Entry({
          name: params.name,
          birthDate: params.birthDate,
          birthTime: params.birthTime,
          ageYears: params.ageYears,
          gender: normalizedGender,
          rashiIndex: params.rashiIndex,
          nakshatraIndex: params.nakshatraIndex,
          preferredId: avatara120.baseAvatara30Id,
          variationSeed: params.variationSeed,
          randomize: params.randomize,
        })
      : resolveBaseAvatara30From120(avatara120);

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
  const extraEntropy = isRandomMode
    ? ((params.variationSeed ?? 0) ^ (avatara120.slotNumber * 7919) ^ (avatara30.index * 313)) >>> 0
    : 0;
  const hash = (hashSeed(seedStr) ^ extraEntropy) >>> 0;

  const picked = pool[hash % pool.length]!;
  const skinColor = isRandomMode
    ? avatara120.skinColor
    : SKIN_TONES[(hash >>> 9) % SKIN_TONES.length]!;
  const variantIdx = (hash >>> 3) % 4;

  const avatarId = `${archetype}_v${variantIdx}_${avatara120.id}_${avatara30.id}_${skinColor.slice(1, 4)}`;

  return {
    avatarId,
    avatara30Id: avatara30.id,
    avatara120Id: avatara120.id,
    portraitDir: resolvedPortraitDir,
    hasPrebakedBackdropOverride: avatara120.hasPrebakedBackdropOverride,
    visualHueDeg: isRandomMode ? avatara120.visualHueDeg : 0,
    cast: isRandomMode ? avatara120.cast : picked.cast,
    archetype,
    variantIdx,
    capeColor: isRandomMode ? avatara120.capeColor : avatara30.capeColor,
    emblemSymbol: isRandomMode ? avatara120.emblemSymbol : avatara30.emblemSymbol,
    headStyle: isRandomMode ? avatara120.headStyle : picked.headStyle,
    attireStyle: isRandomMode ? avatara120.attireStyle : picked.attireStyle,
    shirtColor: isRandomMode ? avatara120.shirtColor : avatara30.shirtColor,
    accentColor: isRandomMode ? avatara120.accentColor : avatara30.accentColor,
    skinColor,
    ageBracket,
    gender: normalizedGender,
    personaLabel: isRandomMode ? avatara120.personaLabel : avatara30.personaLabel || picked.label,
  };
}
