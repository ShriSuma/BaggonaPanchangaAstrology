import { z } from "zod";
import { pick7, type SevenLang } from "../services/sampoornaMaster25Locale7L";
import type { AstrologyDataJSON, SupportedComicLanguage } from "./schemas";

/**
 * Exact 9 Vedic Navagraha keys + 6 Animated Comic Interaction Modes.
 */
export const NavagrahaKeySchema = z.enum([
  "Surya",
  "Chandra",
  "Mangal",
  "Budha",
  "Guru",
  "Shukra",
  "Shani",
  "Rahu",
  "Ketu",
]);
export type NavagrahaKey = z.infer<typeof NavagrahaKeySchema>;

export const CosmicInteractionModeSchema = z.enum([
  "blessing_empowerment",
  "karmic_test_forging",
  "planetary_conjunction_clash",
  "dasha_portal_shift",
  "dosha_shield_transformation",
  "nakshatra_constellation_projection",
]);
export type CosmicInteractionMode = z.infer<typeof CosmicInteractionModeSchema>;

export interface NavagrahaVisualBlueprint {
  key: NavagrahaKey;
  englishName: string;
  coreHex: string;
  glowHex: string;
  rimHex: string;
  ringStyle: "solar_corona" | "lunar_ripples" | "crimson_sparks" | "emerald_orbit" | "golden_mandala" | "rose_aurora" | "saturn_rings" | "eclipse_vortex" | "comet_tail";
  vfxPromptDescription: string;
  localizedNames: Record<SevenLang, string>;
}

export const NAVAGRAHA_VISUAL_BLUEPRINTS: Record<NavagrahaKey, NavagrahaVisualBlueprint> = {
  Surya: {
    key: "Surya",
    englishName: "Surya (Sun)",
    coreHex: "#FEF08A",
    glowHex: "#F59E0B",
    rimHex: "#EA580C",
    ringStyle: "solar_corona",
    vfxPromptDescription:
      "Blazing radiant Surya solar orb pulsing with golden-saffron corona flares, kinetic solar-wind ribbons, and royal amber light beams cutting through storm clouds",
    localizedNames: {
      kn: "ಸೂರ್ಯ",
      hi: "सूर्य",
      mr: "सूर्य",
      ta: "சூரியன்",
      te: "సూర్యుడు",
      ml: "സൂര്യൻ",
      en: "Surya",
    },
  },
  Chandra: {
    key: "Chandra",
    englishName: "Chandra (Moon)",
    coreHex: "#F8FAFC",
    glowHex: "#93C5FD",
    rimHex: "#60A5FA",
    ringStyle: "lunar_ripples",
    vfxPromptDescription:
      "Luminous pearl-silver Chandra moon glowing softly inside rippling tidal mist rings, shimmering silver-blue emotional light waves, and soothing starlight droplets",
    localizedNames: {
      kn: "ಚಂದ್ರ",
      hi: "चंद्र",
      mr: "चंद्र",
      ta: "சந்திரன்",
      te: "చంద్రుడు",
      ml: "ചന്ദ്രൻ",
      en: "Chandra",
    },
  },
  Mangal: {
    key: "Mangal",
    englishName: "Mangal (Mars)",
    coreHex: "#FCA5A5",
    glowHex: "#DC2626",
    rimHex: "#F97316",
    ringStyle: "crimson_sparks",
    vfxPromptDescription:
      "Fiery crimson-copper Mangal warrior planet trailing kinetic ember arcs, glowing orange-red energy sparks, and dynamic upward comic action trails",
    localizedNames: {
      kn: "ಕುಜ (ಮಂಗಳ)",
      hi: "मंगल",
      mr: "मंगळ",
      ta: "செவ்வாய்",
      te: "కుజుడు",
      ml: "ചൊവ്വ",
      en: "Mangal",
    },
  },
  Budha: {
    key: "Budha",
    englishName: "Budha (Mercury)",
    coreHex: "#A7F3D0",
    glowHex: "#10B981",
    rimHex: "#FACC15",
    ringStyle: "emerald_orbit",
    vfxPromptDescription:
      "Quick luminous emerald-jade Budha sphere orbiting with swirling golden-green geometric light trails, sparkling thought-constellations, and agile kinetic streaks",
    localizedNames: {
      kn: "ಬುಧ",
      hi: "बुध",
      mr: "बुध",
      ta: "புதன்",
      te: "బుధుడు",
      ml: "ബുധൻ",
      en: "Budha",
    },
  },
  Guru: {
    key: "Guru",
    englishName: "Guru (Jupiter)",
    coreHex: "#FEF08A",
    glowHex: "#D97706",
    rimHex: "#FBBF24",
    ringStyle: "golden_mandala",
    vfxPromptDescription:
      "Majestic giant golden-amber banded Guru planet radiating expansive saffron-gold protective light beams, swirling sacred mandala halos, and abundance sparkles",
    localizedNames: {
      kn: "ಗುರು (ಬೃಹಸ್ಪತಿ)",
      hi: "बृहस्पति (गुरु)",
      mr: "गुरू",
      ta: "குரு",
      te: "గురువు",
      ml: "വ്യാഴം",
      en: "Guru",
    },
  },
  Shukra: {
    key: "Shukra",
    englishName: "Shukra (Venus)",
    coreHex: "#FFF1F2",
    glowHex: "#F472B6",
    rimHex: "#FDE68A",
    ringStyle: "rose_aurora",
    vfxPromptDescription:
      "Dazzling rose-gold and diamond-white luminous Shukra sphere trailed by flowing silk-like pastel-gold aurora ribbons and glowing lotus-petal light motes",
    localizedNames: {
      kn: "ಶುಕ್ರ",
      hi: "शुक्र",
      mr: "शुक्र",
      ta: "சுக்கிரன்",
      te: "శుక్రుడు",
      ml: "ശുക്രൻ",
      en: "Shukra",
    },
  },
  Shani: {
    key: "Shani",
    englishName: "Shani (Saturn)",
    coreHex: "#93C5FD",
    glowHex: "#1D4ED8",
    rimHex: "#FACC15",
    ringStyle: "saturn_rings",
    vfxPromptDescription:
      "Deep sapphire-indigo ringed Shani planet with dramatic spinning crystalline-gold cosmic rings, slow heavy gravitational wave arcs, and disciplined blue-steel lightning",
    localizedNames: {
      kn: "ಶನಿ",
      hi: "शनि",
      mr: "शनी",
      ta: "சனி",
      te: "శని",
      ml: "ശനി",
      en: "Shani",
    },
  },
  Rahu: {
    key: "Rahu",
    englishName: "Rahu (North Node)",
    coreHex: "#C4B5FD",
    glowHex: "#7C3AED",
    rimHex: "#38BDF8",
    ringStyle: "eclipse_vortex",
    vfxPromptDescription:
      "Mysterious smoky-violet and electric-indigo Rahu shadow-eclipse vortex with swirling cosmic mist, glowing eclipse corona, and mirage-like shifting light rings",
    localizedNames: {
      kn: "ರಾಹು",
      hi: "राहु",
      mr: "राहू",
      ta: "ராகு",
      te: "రాహువు",
      ml: "രാഹു",
      en: "Rahu",
    },
  },
  Ketu: {
    key: "Ketu",
    englishName: "Ketu (South Node)",
    coreHex: "#FDBA74",
    glowHex: "#C2410C",
    rimHex: "#A78BFA",
    ringStyle: "comet_tail",
    vfxPromptDescription:
      "Ethereal misty-copper and silver-violet Ketu comet-like mystic tail with glowing spiritual starlight embers dissolving illusion into clear inner-compass beams",
    localizedNames: {
      kn: "ಕೇತು",
      hi: "केतु",
      mr: "केतू",
      ta: "கேது",
      te: "కేతువు",
      ml: "കേതു",
      en: "Ketu",
    },
  },
};

export const COSMIC_INTERACTION_BLUEPRINTS: Record<
  CosmicInteractionMode,
  {
    label: string;
    promptDirective: string;
  }
> = {
  blessing_empowerment: {
    label: "Blessing Empowerment",
    promptDirective:
      "The active Graha glows vividly in astral space behind the characters, streaming warm kinetic energy ribbons directly into the Hero's hands and path, lighting obstacles into golden stepping stones.",
  },
  karmic_test_forging: {
    label: "Karmic Test & Forging",
    promptDirective:
      "Show the Graha's animated orbital waves testing yet forging strength around the Hero—heavy cosmic ripples met by a glowing golden shield of resilience forming around the Hero.",
  },
  planetary_conjunction_clash: {
    label: "Planetary Conjunction / Duel",
    promptDirective:
      "Show BOTH active planets visibly orbiting in a swirling celestial mandala above Hero and Guruji—weaving twin colored energy streams with dramatic dynamic comic sparks.",
  },
  dasha_portal_shift: {
    label: "Dasha Time-Portal Shift",
    promptDirective:
      "Depict an animated luminous celestial zodiac wheel spinning like a cosmic time-portal behind Guruji, with the previous period receding into soft dusk stardust as the incoming Graha surges forward.",
  },
  dosha_shield_transformation: {
    label: "Dosha Shield Transformation",
    promptDirective:
      "Visualize swirling shadowy planetary mist gently deflected and transmuted into calm golden light by a radiant translucent protective mandala rising from mindful action.",
  },
  nakshatra_constellation_projection: {
    label: "Nakshatra Constellation Projection",
    promptDirective:
      "Project delicate glowing golden star-constellation lines and subtle sacred sky geometry across the upper-mid twilight backdrop behind Hero (pure visual starlight only, ZERO text labels).",
  },
};

const ALIAS_TO_NAVAGRAHA: Array<[RegExp, NavagrahaKey]> = [
  [/sun|surya|ravi|ಸೂರ್ಯ|सूर्य|சூரிய|సూర్య|സൂര്യ/i, "Surya"],
  [/moon|chandra|soma|ಚಂದ್ರ|चंद्र|சந்திர|చంద్ర|ചന്ദ്ര/i, "Chandra"],
  [/mars|mangal|kuja|bhauma|ಕುಜ|ಮಂಗಳ|मंगल|मंगळ|செவ்வாய்|కుజ|ചൊവ്വ/i, "Mangal"],
  [/mercury|budha|ಬುಧ|बुध|புதன்|బుధ|ബുധ/i, "Budha"],
  [/jupiter|guru|brihaspati|ಗುರು|ಬೃಹಸ್ಪತಿ|गुरु|बृहस्पति|गुरू|குரு|గురు|വ്യാഴ/i, "Guru"],
  [/venus|shukra|ಶುಕ್ರ|शुक्र|சுக்கிர|శుక్ర|ശുക്ര/i, "Shukra"],
  [/saturn|shani|sani|ಶನಿ|शनि|शनी|சனி|శని|ശനി/i, "Shani"],
  [/rahu|ರಾಹು|राहु|राहू|ராகு|రాహు|രാഹു/i, "Rahu"],
  [/ketu|ಕೇತು|केतु|केतू|கேது|కేతు|കേതു/i, "Ketu"],
];

export function normalizeGrahaKey(raw: string | undefined | null): NavagrahaKey | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  for (const [rx, key] of ALIAS_TO_NAVAGRAHA) {
    if (rx.test(trimmed)) return key;
  }
  return null;
}

/**
 * Extracts ONLY mathematically real Grahas present in this user's `AstrologyDataJSON`
 * so the comic never invents unrelated planets.
 */
export function getAllowedActiveGrahasForChart(astrology: AstrologyDataJSON): NavagrahaKey[] {
  const ordered = new Set<NavagrahaKey>();
  const tryAdd = (val: string | undefined | null) => {
    const k = normalizeGrahaKey(val);
    if (k) ordered.add(k);
  };

  tryAdd(astrology.timing.dashaTimeline.currentMahadasha.planet);
  tryAdd(astrology.timing.dashaTimeline.currentBhukti.planet);
  tryAdd(astrology.timing.dashaTimeline.currentAntardasha.planet);
  tryAdd(astrology.analysis.yogiPlanet);
  for (const g of astrology.timing.gochara) {
    tryAdd(g.planet);
  }
  for (const y of astrology.analysis.yogas) {
    for (const p of y.planetsInvolved) tryAdd(p);
  }
  for (const p of astrology.kundali.planets) {
    tryAdd(p.name);
  }
  // House 1, 5, 7, 10 lords
  for (const hNum of [1, 10, 7, 5, 2, 9]) {
    const h = astrology.kundali.houses.find((item) => item.houseNumber === hNum);
    if (h) {
      tryAdd(h.lordName);
      for (const occ of h.occupantPlanets) tryAdd(occ);
    }
  }
  return Array.from(ordered);
}

/**
 * Deterministically derives the REAL mathematical Graha(s) relevant to a specific chapter
 * so both LLM guidance and Choreography sanitization remain 100% chart-accurate.
 */
export function resolveChapterRealGrahas(chapterNumber: number, astrology: AstrologyDataJSON): NavagrahaKey[] {
  const picked: NavagrahaKey[] = [];
  const push = (val: string | undefined | null) => {
    const k = normalizeGrahaKey(val);
    if (k && !picked.includes(k)) picked.push(k);
  };

  const maha = astrology.timing.dashaTimeline.currentMahadasha.planet;
  const bhukti = astrology.timing.dashaTimeline.currentBhukti.planet;
  const antar = astrology.timing.dashaTimeline.currentAntardasha.planet;
  const saturnGochara = astrology.timing.gochara.find((g) => normalizeGrahaKey(g.planet) === "Shani");
  const jupiterGochara = astrology.timing.gochara.find((g) => normalizeGrahaKey(g.planet) === "Guru");
  const rahuGochara = astrology.timing.gochara.find((g) => normalizeGrahaKey(g.planet) === "Rahu");

  const houseLord = (hNum: number) => astrology.kundali.houses.find((h) => h.houseNumber === hNum)?.lordName;
  const houseOcc = (hNum: number) => astrology.kundali.houses.find((h) => h.houseNumber === hNum)?.occupantPlanets[0];

  if (chapterNumber === 1) {
    push(maha);
    push(bhukti);
    push(antar);
  } else if (chapterNumber === 2) {
    push(saturnGochara?.planet || "Shani");
    push(jupiterGochara?.planet || "Guru");
    push(rahuGochara?.planet);
  } else if (chapterNumber === 3) {
    push(houseLord(1));
    push("Chandra");
  } else if (chapterNumber === 4 || chapterNumber === 5) {
    const past = astrology.timing.dashaTimeline.past;
    push(past[0]?.planet || "Chandra");
    push(chapterNumber === 4 ? houseLord(4) || "Chandra" : houseLord(9) || "Surya");
  } else if (chapterNumber === 6) {
    push(houseLord(10));
    push(houseOcc(10));
    push(saturnGochara?.planet || maha);
  } else if (chapterNumber === 7) {
    push(houseLord(2));
    push(houseLord(11));
    push(astrology.analysis.yogiPlanet);
  } else if (chapterNumber === 8) {
    push(houseLord(7));
    push("Shukra");
  } else if (chapterNumber === 9) {
    push(houseLord(5));
    push("Guru");
  } else if (chapterNumber === 10) {
    push(houseLord(1));
    push(houseLord(6));
    push("Surya");
  } else if (chapterNumber === 11) {
    for (const y of astrology.analysis.yogas.slice(0, 2)) {
      for (const p of y.planetsInvolved) push(p);
    }
    push(astrology.analysis.yogiPlanet);
  } else if (chapterNumber === 12) {
    const doshaTxt = astrology.analysis.doshas.map((d) => d.name).join(" ");
    if (/mangal|kuja/i.test(doshaTxt)) push("Mangal");
    if (/kal.?sarp|rahu/i.test(doshaTxt)) push("Rahu");
    if (/ketu/i.test(doshaTxt)) push("Ketu");
    if (/shani|saturn|sade/i.test(doshaTxt)) push("Shani");
    push(bhukti);
    push(astrology.analysis.yogiPlanet);
  } else {
    push(astrology.analysis.yogiPlanet);
    push(jupiterGochara?.planet || maha);
    push(bhukti);
  }

  return picked.slice(0, 3);
}

export function formatCosmicVfxForPrompt(params: {
  hasCosmicManifestation: boolean;
  activeGrahas: NavagrahaKey[];
  interactionMode: CosmicInteractionMode | null;
  lifeImpactVisual: string | null;
}): string {
  if (!params.hasCosmicManifestation || params.activeGrahas.length === 0) {
    return "Pure human drama grounded scene (subtle warm temple/sky atmosphere, NO floating planetary orbs in this beat).";
  }
  const grahaLines = params.activeGrahas
    .map((g) => `  * ${NAVAGRAHA_VISUAL_BLUEPRINTS[g].englishName}: ${NAVAGRAHA_VISUAL_BLUEPRINTS[g].vfxPromptDescription}`)
    .join("\n");
  const modeInfo = params.interactionMode
    ? COSMIC_INTERACTION_BLUEPRINTS[params.interactionMode]
    : COSMIC_INTERACTION_BLUEPRINTS.blessing_empowerment;

  return [
    `Active Planet(s):\n${grahaLines}`,
    `Cosmic Interaction Mode [${modeInfo.label}]: ${modeInfo.promptDirective}`,
    `Animated Life-Impact Manifestation: ${params.lifeImpactVisual || modeInfo.promptDirective} (Render in luminous animated graphic-novel style with kinetic motion trails, glowing celestial spheres, orbital rings, and swirling cosmic particles—zero flat clipart, zero text.)`,
  ].join("\n");
}

/**
 * Generates localized SSE inking status message reflecting BOTH the active planet and emotional beat.
 */
export function buildLocalizedInkingProgressMessage(params: {
  lang: SupportedComicLanguage;
  pageNumber: number;
  totalPages: number;
  activeGraha?: NavagrahaKey | null;
  storyBeat?: string;
}): string {
  const { lang, pageNumber, totalPages, activeGraha, storyBeat } = params;
  const gName = activeGraha ? NAVAGRAHA_VISUAL_BLUEPRINTS[activeGraha].localizedNames[lang as SevenLang] : "";

  if (activeGraha && gName) {
    return pick7(
      {
        kn: `ಪುಟ ${pageNumber}/${totalPages}: ${gName} ಕಾಸ್ಮಿಕ್ ಶಕ್ತಿಯ ಚಿತ್ರಣ...`,
        hi: `पृष्ठ ${pageNumber}/${totalPages}: ${gName} की दिव्य कॉस्मिक ऊर्जा का चित्रण...`,
        mr: `पान ${pageNumber}/${totalPages}: ${gName} ग्रहाची दिव्य ऊर्जा साकारत आहे...`,
        ta: `பக்கம் ${pageNumber}/${totalPages}: ${gName} விண்வெளி ஆற்றல் ஓவியம்...`,
        te: `పేజీ ${pageNumber}/${totalPages}: ${gName} దివ్య శక్తి చిత్రీకరణ...`,
        ml: `പേജ് ${pageNumber}/${totalPages}: ${gName} ഗ്രഹശക്തി ചിത്രീകരിക്കുന്നു...`,
        en: `Page ${pageNumber}/${totalPages}: Animating ${gName}'s Cosmic VFX...`,
      },
      lang
    );
  }

  if (storyBeat === "twist" || storyBeat === "revelation" || storyBeat === "cliffhanger") {
    return pick7(
      {
        kn: `ಪುಟ ${pageNumber}/${totalPages}: ನಾಟಕೀಯ ತಿರುವು ಮತ್ತು ರಹಸ್ಯ ಚಿತ್ರಣ...`,
        hi: `पृष्ठ ${pageNumber}/${totalPages}: नाटकीय मोड़ व रहस्य दृश्य का चित्रण...`,
        mr: `पान ${pageNumber}/${totalPages}: नाट्यमय वळण आणि रहस्य साकारत आहे...`,
        ta: `பக்கம் ${pageNumber}/${totalPages}: திருப்புமுனை காட்சி ஓவியம்...`,
        te: `పేజీ ${pageNumber}/${totalPages}: ఉత్కంఠభరిత మలుపు చిత్రీకరణ...`,
        ml: `പേജ് ${pageNumber}/${totalPages}: നിർണ്ണായക വഴിത്തിരിവ് വരയ്ക്കുന്നു...`,
        en: `Page ${pageNumber}/${totalPages}: Capturing Dramatic Twist & Breakthrough...`,
      },
      lang
    );
  }

  return pick7(
    {
      kn: `ಪುಟ ${pageNumber}/${totalPages}: ಭಾವನಾತ್ಮಕ ಹೀರೋ ದೃಶ್ಯ ಚಿತ್ರಣ...`,
      hi: `पृष्ठ ${pageNumber}/${totalPages}: सजीव भावनात्मक कॉमिक दृश्य...`,
      mr: `पान ${pageNumber}/${totalPages}: जिवंत भावनिक प्रसंग चित्रित होत आहे...`,
      ta: `பக்கம் ${pageNumber}/${totalPages}: உணர்ச்சிபூர்வ ஹீரோ காட்சி ஓவியம்...`,
      te: `పేజీ ${pageNumber}/${totalPages}: భావోద్వేగ హీరో దృశ్యం చిత్రీకరణ...`,
      ml: `പേജ് ${pageNumber}/${totalPages}: ഹീറോയുടെ വികാരനിർഭര രംഗം...`,
      en: `Page ${pageNumber}/${totalPages}: Illustrating Expressive Hero Performance...`,
    },
    lang
  );
}
