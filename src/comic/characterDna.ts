import {
  CharacterDNASchema,
  type AstrologyDataJSON,
  type CharacterDNA,
  type ComicAgeBracket,
  type ComicGender,
} from "./schemas";

/**
 * Locked Master Art Style Prompt applied uniformly across ALL 37 pages.
 */
export const LOCKED_MASTER_ART_STYLE_PROMPT =
  "Premium modern Indian graphic novel illustration, Amar Chitra Katha meets cinematic Marvel comic art, crisp black ink linework, warm painted watercolor-and-cel shading, golden-hour temple and cosmic lighting, deeply expressive realistic-stylized Indian faces, rich cultural details, consistent character likeness. Compose all characters cleanly in the LOWER 65% of the frame and keep the UPPER 30% open atmospheric sky, temple archway, or celestial backdrop clean for lettering. STRICTLY NO text, NO letters, NO numbers, NO speech bubbles, NO watermarks inside the artwork.";

export function resolveComicAgeBracket(ageYears: number): ComicAgeBracket {
  const safeAge = Number.isFinite(ageYears) ? Math.max(0, ageYears) : 28;
  if (safeAge <= 12) return "child";
  if (safeAge <= 25) return "youth";
  if (safeAge <= 50) return "adult";
  return "elder";
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

const HERO_WARDROBE_ACCENTS = [
  "deep royal indigo and warm saffron gold trim",
  "emerald forest teal and antique bronze zari border",
  "rich crimson maroon and cream silk weave",
  "midnight navy and burnished amber accents",
  "warm terracotta ochre and ivory cotton-silk",
];

function buildHeroVisualProfile(
  age: number,
  gender: ComicGender,
  accentPalette: string
): {
  heroVisualDescription: string;
  wardrobeSpec: string;
  facialFeatures: string;
} {
  const roundedAge = Math.max(1, Math.round(age));
  const isFemale = gender === "female";

  if (age <= 12) {
    const childType = isFemale ? "Indian girl" : "Indian boy";
    const wardrobe = isFemale
      ? `Traditional festive silk pattu pavadai in ${accentPalette} with delicate gold zari border and small bangles`
      : `Traditional festive Indian silk kurta and dhoti-pajama in ${accentPalette} with subtle gold collar trim`;
    const face = isFemale
      ? `Bright-eyed, joyful ${roundedAge}-year-old ${childType}, warm innocent proportions, neat braided dark hair with jasmine or ribbon, warm smile`
      : `Bright-eyed, joyful ${roundedAge}-year-old ${childType}, warm innocent proportions, neatly combed dark hair, expressive curious eyes`;
    return {
      heroVisualDescription: `${face}, wearing ${wardrobe}.`,
      wardrobeSpec: wardrobe,
      facialFeatures: face,
    };
  }

  if (age <= 25) {
    const youthType = isFemale ? "young Indian woman" : "young Indian man";
    const wardrobe = isFemale
      ? `Smart contemporary-ethnic vibrant kurti with embroidered dupatta in ${accentPalette}, subtle silver jhumkas`
      : `Smart contemporary-ethnic tailored kurta with sleeveless bandhgala jacket in ${accentPalette}`;
    const face = isFemale
      ? `Energetic ${roundedAge}-year-old ${youthType}, expressive confident posture, lustrous dark hair in soft half-up waves, small subtle bindi, warm radiant eyes`
      : `Energetic ${roundedAge}-year-old ${youthType}, expressive confident posture, sharp modern hairstyle, clean-shaven or neat light stubble, bright determined eyes`;
    return {
      heroVisualDescription: `${face}, wearing ${wardrobe}.`,
      wardrobeSpec: wardrobe,
      facialFeatures: face,
    };
  }

  if (age <= 50) {
    if (isFemale) {
      const wardrobe = `Graceful handloom silk saree in ${accentPalette} with woven gold pallu, classic bangles, subtle jhumkas`;
      const face = `Graceful ${roundedAge}-year-old Indian woman, poised warmth, small maroon bindi, expressive dark eyes, neatly styled dark hair${roundedAge >= 42 ? " with subtle distinguished temple strands" : ""}`;
      return {
        heroVisualDescription: `${face}, wearing ${wardrobe}.`,
        wardrobeSpec: wardrobe,
        facialFeatures: face,
      };
    }
    const isMatureMidlife = roundedAge >= 38;
    const beardDesc = isMatureMidlife
      ? "age-appropriate neatly trimmed salt-and-pepper beard and mustache, subtle silver at the temples"
      : "clean black hair with zero grey/silver strands, neat light short beard/stubble, fresh youthful thirties jawline";
    const wardrobe = isMatureMidlife
      ? `Dignified tailored Nehru jacket in ${accentPalette} layered over crisp ivory kurta, subtle rudraksha bracelet on wrist`
      : `Modern smart-casual tailored linen blazer or crisp bandhgala kurta in ${accentPalette}, clean watch, energetic poise`;
    const face = `Dignified ${roundedAge}-year-old Indian man, ${beardDesc}, warm intelligent eyes, calm steady posture`;
    return {
      heroVisualDescription: `${face}, wearing ${wardrobe}.`,
      wardrobeSpec: wardrobe,
      facialFeatures: face,
    };
  }

  // Elder 51+
  if (isFemale) {
    const wardrobe = `Refined traditional Kanjeevaram/cotton-silk saree in warm cream, sandalwood, and ${accentPalette}`;
    const face = `Serene, respected ${roundedAge}-year-old Indian elder matriarch with graceful silver-streaked hair in a neat bun, warm compassionate eyes, subtle bindi`;
    return {
      heroVisualDescription: `${face}, wearing ${wardrobe}.`,
      wardrobeSpec: wardrobe,
      facialFeatures: face,
    };
  }

  const wardrobe = `Refined traditional ivory silk kurta with angavastram shawl in ${accentPalette} and rudraksha wrist beads`;
  const face = `Serene, respected ${roundedAge}-year-old Indian elder gentleman with distinguished silver hair, neat silver-white mustache/beard, warm wise eyes`;
  return {
    heroVisualDescription: `${face}, wearing ${wardrobe}.`,
    wardrobeSpec: wardrobe,
    facialFeatures: face,
  };
}

/**
 * Builds the Hero, Guruji, and Family Cast visual DNA strictly anchored to
 * the user's exact age, gender, and fresh sessionEntropySeed.
 */
export function buildCharacterDNA(params: {
  astrology: AstrologyDataJSON;
  heroTitle: string;
  sessionEntropySeed: string;
}): CharacterDNA {
  const { astrology, heroTitle, sessionEntropySeed } = params;
  const { age, gender, birthDate, rawName } = astrology.user;
  const ageBracket = resolveComicAgeBracket(age);
  const entropyHash = hashString(`${rawName}|${birthDate}|${sessionEntropySeed}`);
  const accentPalette = HERO_WARDROBE_ACCENTS[entropyHash % HERO_WARDROBE_ACCENTS.length]!;
  const heroProfile = buildHeroVisualProfile(age, gender, accentPalette);

  const gurujiVisualDescription =
    "Wise South/pan-Indian Vedic sage (Guruji) in his late 60s with serene warm eyes, silver-white hair and trimmed silver beard, sacred vermilion-sandalwood tilak on forehead, gold-bordered cream silk angavastram shawl over ivory dhoti-kurta, rudraksha mala beads around neck, holding aged palm-leaf manuscripts.";

  const fatherDna = {
    role: "father" as const,
    visualDescription:
      age <= 18
        ? "Loving Indian father in his late 30s/40s with warm protective eyes, neat mustache, calm supportive expression"
        : "Dignified Indian elder father in his 60s/70s with silver hair, wise calm smile, traditional blessing posture",
    attire: "Crisp cotton kurta with folded angavastram over shoulder",
  };

  const motherDna = {
    role: "mother" as const,
    visualDescription:
      age <= 18
        ? "Warm nurturing Indian mother in her 30s/40s with gentle eyes, small red bindi, affectionate smile"
        : "Graceful elder Indian mother with serene maternal eyes, silver-streaked braided bun, auspicious kumkum bindi",
    attire: "Warm saffron-and-maroon handloom cotton saree",
  };

  const isAdult = age >= 21;
  const spouseDna = isAdult
    ? {
        role: "spouse" as const,
        visualDescription:
          gender === "female"
            ? "Supportive Indian husband of matching age with gentle confident smile, warm eyes, neat facial features"
            : "Graceful Indian wife of matching age with warm radiant smile, small bindi, expressive eyes",
        attire:
          gender === "female"
            ? "Tailored indigo kurta with silk Nehru vest"
            : "Festive pastel gold-bordered silk saree with delicate bangles",
      }
    : undefined;

  const childDna =
    age >= 24
      ? {
          role: "child" as const,
          visualDescription: "Joyful young Indian child (around 6-8 years old) with bright curious eyes and playful smile",
          attire: "Festive bright yellow and coral traditional ethnic kurta/pattu outfit",
        }
      : undefined;

  return CharacterDNASchema.parse({
    ageBracket,
    ageYears: age,
    gender,
    heroTitle,
    heroVisualDescription: heroProfile.heroVisualDescription,
    wardrobeSpec: heroProfile.wardrobeSpec,
    facialFeatures: heroProfile.facialFeatures,
    gurujiVisualDescription,
    familyCast: {
      father: fatherDna,
      mother: motherDna,
      ...(spouseDna ? { spouse: spouseDna } : {}),
      ...(childDna ? { child: childDna } : {}),
    },
    lockedMasterStylePrompt: LOCKED_MASTER_ART_STYLE_PROMPT,
    sessionEntropySeed,
  });
}

/**
 * Selects the matching painted raster asset directory under `public/comic_art/avatars/`
 * strictly by age bracket and gender (used exclusively by the Sharp Studio Compositor
 * when Gemini image generation quota is exhausted/unavailable — never SVG cartoons).
 */
export function resolvePaintedAvatarAssetDir(
  ageYears: number,
  gender: ComicGender,
  seedStr: string
): { avatarDir: string; hasPrebakedBackdrop: boolean } {
  const hash = hashString(seedStr);
  const isFemale = gender === "female";

  if (ageYears < 2.5) {
    return {
      avatarDir: isFemale ? "ava_02_baby_girl_tara" : "ava_01_baby_boy_krishna",
      hasPrebakedBackdrop: false,
    };
  }
  if (ageYears < 6) {
    const pool = isFemale
      ? ["ava_05_toddler_girl_chutki", "ava_06_toddler_girl_radha"]
      : ["ava_03_toddler_boy_bheem", "ava_04_toddler_boy_balaram"];
    return { avatarDir: pool[hash % pool.length]!, hasPrebakedBackdrop: false };
  }
  if (ageYears <= 12) {
    const pool = isFemale
      ? ["ava_10_kid_girl_bala_shakti", "ava_11_kid_girl_nakshatra", "ava_12_kid_girl_agni"]
      : ["ava_07_kid_boy_dharma", "ava_08_kid_boy_chintu", "ava_09_kid_boy_prodigy"];
    const dir = pool[hash % pool.length]!;
    return { avatarDir: dir, hasPrebakedBackdrop: dir === "ava_07_kid_boy_dharma" };
  }
  if (ageYears <= 19) {
    const pool = isFemale
      ? ["ava_16_teen_girl_tejaswini", "ava_17_teen_girl_vaani", "ava_18_teen_girl_durga"]
      : ["ava_13_teen_boy_spider", "ava_14_teen_boy_abhimanyu", "ava_15_teen_boy_chandra"];
    const dir = pool[hash % pool.length]!;
    return { avatarDir: dir, hasPrebakedBackdrop: !isFemale };
  }
  if (ageYears <= 37) {
    const pool = isFemale
      ? ["ava_23_lady_mahashakti", "ava_24_lady_lakshmi", "ava_ya_f3"]
      : ["ava_19_gents_surya", "ava_20_gents_agni", "ava_ya_m3"];
    const dir = pool[hash % pool.length]!;
    return {
      avatarDir: dir,
      hasPrebakedBackdrop: dir === "ava_19_gents_surya" || dir === "ava_20_gents_agni",
    };
  }
  if (ageYears <= 50) {
    const pool = isFemale
      ? ["ava_25_lady_gayatri", "ava_26_lady_kaali", "ava_mid_f3", "ava_mid_f4"]
      : ["ava_21_gents_neelakantha", "ava_22_gents_vrishabha", "ava_mid_m3", "ava_mid_m4"];
    const dir = pool[hash % pool.length]!;
    return { avatarDir: dir, hasPrebakedBackdrop: true };
  }
  const pool = isFemale
    ? ["ava_29_senior_woman_gayatri", "ava_30_senior_woman_annapurna"]
    : ["ava_27_senior_man_bhishma", "ava_28_senior_man_vasishta"];
  return { avatarDir: pool[hash % pool.length]!, hasPrebakedBackdrop: true };
}
