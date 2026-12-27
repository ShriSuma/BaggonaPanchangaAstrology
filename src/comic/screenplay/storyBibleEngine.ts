import type { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  GRAHA_7L,
  RASHI_7L,
  pick7,
  type SevenLang,
} from "../../services/sampoornaMaster25Locale7L";
import { ComicEmotionSchema, type ComicEmotion } from "../emotionActingEngine";
import { deriveKundaliHeroIdentity } from "../heroIdentityService";
import { sanitizeIndicString } from "../localizationGuard";
import { generateValidatedJsonWithFailover, type StoryProviderId } from "../providers/storyRouter";
import { SupportedComicLanguageSchema, type AstrologyDataJSON, type SupportedComicLanguage } from "../schemas";
import type { UserPiiProfile } from "../security/piiScrubber";
import {
  analyzeTopFourChartDrivers,
  buildAgeCalibratedLifeDomainsGuide,
  buildStrictHouseAndRetrogradeTables,
} from "../../astrology/predictionRules";

export const CinemaActLabelSchema = z.enum([
  "ACT_1",
  "ACT_2A",
  "MIDPOINT_TWIST",
  "ACT_2B",
  "DARK_NIGHT",
  "ACT_3_CLIMAX",
  "RESOLUTION",
]);
export type CinemaActLabel = z.infer<typeof CinemaActLabelSchema>;

export const LoreSpreadTypeSchema = z.enum([
  "NONE",
  "DASHA_WHEEL",
  "JANMA_KUNDALI",
  "PANCHABHUTA",
  "DOSHA_SHIELD",
  "FIVE_YEAR_PEAKS",
]);
export type LoreSpreadType = z.infer<typeof LoreSpreadTypeSchema>;

export const LifeStageToneIdSchema = z.enum([
  "child_wonder_adventure",
  "youth_coming_of_age",
  "adult_cinema_drama",
  "elder_legacy_epic",
]);
export type LifeStageToneId = z.infer<typeof LifeStageToneIdSchema>;

export interface DirectingToneSpec {
  id: LifeStageToneId;
  genreLabel: string;
  emotionalRegister: string;
  forbiddenAngles: string;
  dialogueStyle: string;
}

export function resolveCinemaDirectingTone(age: number, gender: string): DirectingToneSpec {
  if (age <= 12) {
    return {
      id: "child_wonder_adventure",
      genreLabel: "Studio Ghibli / Pixar meets Amar Chitra Katha Wonder Adventure",
      emotionalRegister:
        "Warm, magical, awe-filled, protective parental love, joyful curiosity, luminous confidence and gentle fearless wisdom.",
      forbiddenAngles:
        "STRICTLY FORBID adult marriage fear, career dread, wealth stress, or terrifying Dosha punishments; never infant-talk a 6-12yo about toddler first letters.",
      dialogueStyle:
        `Bright, wonder-struck everyday voice appropriate for a ${Math.max(1, Math.round(age))}-year-old ${gender} talking warmly with a kindly sage.`,
    };
  }
  if (age <= 24) {
    return {
      id: "youth_coming_of_age",
      genreLabel: "Inspiring Coming-of-Age Epic",
      emotionalRegister:
        "Restless ambition, identity search, focus vs distraction, mentorship breakthroughs, electric self-discovery momentum.",
      forbiddenAngles:
        "FORBID fatalistic doom or middle-aged marital cynicism; frame planetary challenges as forging mastery and grit.",
      dialogueStyle:
        `Passionate, candid, modern Indian youth voice (${Math.round(age)}yo ${gender}) balanced with Guruji's grounded sharp wit.`,
    };
  }
  if (age <= 55) {
    return {
      id: "adult_cinema_drama",
      genreLabel: "Deeply Moving Life-Turning Cinema Drama",
      emotionalRegister:
        "Quiet unspoken burdens of responsibility, career/wealth/family crossroads, cathartic emotional release, strategic 5-year triumph.",
      forbiddenAngles:
        "FORBID childish triviality or passive fatalism; treat adult crossroads with emotional gravity, nuance, and empowering agency.",
      dialogueStyle:
        `Mature, cinematic, emotionally resonant Indian cinema dialogue for a ${Math.round(age)}yo ${gender} facing real life stakes.`,
    };
  }
  return {
    id: "elder_legacy_epic",
    genreLabel: "Dignified Legacy & Grace Epic",
    emotionalRegister:
      "Reflective pride, gratitude for battles survived, inner peace, spiritual clarity, blessing the next generation.",
    forbiddenAngles:
      "FORBID hustler panic or youthful insecurity; honor dignity, serene wisdom, health stewardship, and ancestral continuity.",
    dialogueStyle:
      `Poised, luminous, respectful elder conversation (${Math.round(age)}yo ${gender}) carrying quiet grace and warmth.`,
  };
}

export const LedgerFactItemSchema = z.object({
  factId: z.string().min(3).max(40),
  category: z.enum(["birthSky", "timeArc", "powers", "tests", "futureHorizon"]),
  summary: z.string().min(5).max(2400),
  verificationTokens: z.array(z.string().min(1)).min(1),
});
export type LedgerFactItem = z.infer<typeof LedgerFactItemSchema>;

export const AstrologyFactLedgerSchema = z.object({
  identity: z.object({
    heroToken: z.literal("{{HERO_NAME}}"),
    heroAlias: z.string().min(2),
    age: z.number(),
    gender: z.string(),
    lifeStageTone: LifeStageToneIdSchema,
    targetLanguage: SupportedComicLanguageSchema,
  }),
  birthSky: z.object({
    lagna: z.string(),
    lagnaIndex: z.number().int().min(0).max(11),
    chandraRashi: z.string(),
    chandraRashiIndex: z.number().int().min(0).max(11),
    nakshatra: z.string(),
    pada: z.number().int().min(1).max(4),
    panchanga: z.object({
      tithi: z.string(),
      vara: z.string(),
      yoga: z.string(),
      karana: z.string(),
      hora: z.string(),
      samvatsara: z.string(),
      birthDashaBalance: z.string(),
      elementBalance: z.object({
        fire: z.number(),
        earth: z.number(),
        air: z.number(),
        water: z.number(),
        dominantElement: z.string(),
      }),
    }),
    planetPlacements: z.array(
      z.object({
        planet: z.string(),
        localizedPlanet: z.string(),
        house: z.number().int().min(1).max(12),
        sign: z.string(),
        localizedSign: z.string(),
        degree: z.number(),
        retrograde: z.boolean(),
        dignity: z.string(),
      })
    ),
  }),
  timeArc: z.object({
    pastMahadashas: z.array(
      z.object({
        planet: z.string(),
        localizedPlanet: z.string(),
        startAge: z.number(),
        endAge: z.number(),
      })
    ),
    currentMahadasha: z.object({
      planet: z.string(),
      localizedPlanet: z.string(),
      startAge: z.number(),
      endAge: z.number(),
      startDate: z.string(),
      endDate: z.string(),
    }),
    currentBhukti: z.object({
      planet: z.string(),
      localizedPlanet: z.string(),
      startAge: z.number(),
      endAge: z.number(),
      startDate: z.string(),
      endDate: z.string(),
    }),
    currentAntardasha: z.object({
      planet: z.string(),
      localizedPlanet: z.string(),
      startAge: z.number(),
      endAge: z.number(),
      startDate: z.string(),
      endDate: z.string(),
    }),
    exactPeriodDates: z.string(),
    activeGochara: z.array(
      z.object({
        planet: z.string(),
        localizedPlanet: z.string(),
        transitSign: z.string(),
        houseFromMoon: z.number().int().min(1).max(12),
        effect: z.string(),
        summary: z.string(),
      })
    ),
  }),
  powersAndTests: z.object({
    rajaYogas: z.array(
      z.object({
        name: z.string(),
        localizedName: z.string(),
        strength: z.string(),
        description: z.string(),
      })
    ),
    activeDoshas: z.array(
      z.object({
        name: z.string(),
        localizedName: z.string(),
        present: z.boolean(),
        severity: z.string(),
        impact: z.string(),
        remedy: z.string(),
      })
    ),
    verifiedRemedies: z.array(z.string()),
    yogiPlanet: z.string(),
    avayogiPlanet: z.string(),
    luckyColor: z.string(),
    luckyDirection: z.string(),
    luckyDay: z.string(),
    nakshatraTree: z.string(),
    dailyMantra: z.string(),
  }),
  futureHorizon: z.object({
    fiveYearForecast: z.array(
      z.object({
        year: z.number().int(),
        yearLabel: z.string(),
        score: z.number(),
        theme: z.string(),
        keyOpportunity: z.string(),
        caution: z.string(),
        isPeak: z.boolean(),
        isCaution: z.boolean(),
      })
    ).length(5),
    peakYear: z.object({
      year: z.number().int(),
      yearLabel: z.string(),
      score: z.number(),
      theme: z.string(),
    }),
    cautionYear: z.object({
      year: z.number().int(),
      yearLabel: z.string(),
      score: z.number(),
      theme: z.string(),
    }),
    shubhaMuhurtha: z.object({
      auspiciousWindows: z.array(z.string()),
      favorableDays: z.array(z.string()),
      guidance: z.string(),
    }),
    pilgrimage: z.object({
      primaryKshetra: z.string(),
      secondaryKshetra: z.string(),
      idealSeason: z.string(),
      sankalpaNote: z.string(),
    }),
  }),
  strictRuleLocks: z
    .object({
      natalHouseTableLock: z.array(z.string()),
      moonTransitTableLock: z.array(z.string()),
      retrogradePlanetsOnly: z.array(z.string()),
      top4ChartDrivers: z.array(z.string()),
      ageLifeDomainsGuide: z.array(z.string()),
    })
    .optional(),
  facts: z.array(LedgerFactItemSchema).min(10),
});
export type AstrologyFactLedger = z.infer<typeof AstrologyFactLedgerSchema>;

function coreSignName(raw: string): string {
  return String(raw || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(/[\s,/•-]+/)[0] || String(raw || "").trim();
}

/**
 * Step 1A: Deterministic AstrologyFactLedger built 100% verbatim from AstrologyDataJSON.
 * Zero formula modification, zero LLM invention, explicit factIds for programmatic auditing.
 */
export function buildAstrologyFactLedger(astrology: AstrologyDataJSON): AstrologyFactLedger {
  const lang = astrology.user.language;
  const heroIdentity = deriveKundaliHeroIdentity(astrology);
  const tone = resolveCinemaDirectingTone(astrology.user.age, astrology.user.gender);

  const planetPlacements = astrology.kundali.planets.map((p) => {
    const signIndex = p.rashiIndex ?? (((astrology.kundali.lagnaIndex + p.house - 1) % 12 + 12) % 12);
    const locSign = RASHI_7L[signIndex]?.[lang] || p.rashiName;
    const dignity = p.isExalted
      ? "exalted"
      : p.isDebilitated
        ? "debilitated"
        : p.isRetrograde
          ? "retrograde"
          : "balanced";
    return {
      planet: p.name,
      localizedPlanet: p.localizedName || GRAHA_7L[p.name]?.[lang] || p.name,
      house: p.house,
      sign: p.rashiName,
      localizedSign: locSign,
      degree: p.degreeInSign,
      retrograde: p.isRetrograde,
      dignity,
    };
  });

  const elemEntries = Object.entries(astrology.panchanga.elementBalance) as Array<[string, number]>;
  elemEntries.sort((a, b) => b[1] - a[1]);
  const dominantElement = elemEntries[0]?.[0] || "fire";

  const sortedByScore = [...astrology.analysis.fiveYearForecast].sort((a, b) => b.score - a.score);
  const rawPeak = sortedByScore[0]!;
  const rawCaution = sortedByScore[sortedByScore.length - 1]!;

  const fiveYearForecast = astrology.analysis.fiveYearForecast.map((row) => ({
    year: row.year,
    yearLabel: row.yearLabel,
    score: row.score,
    theme: row.theme,
    keyOpportunity: row.keyOpportunity,
    caution: row.caution,
    isPeak: row.year === rawPeak.year,
    isCaution: row.year === rawCaution.year,
  }));

  const maha = astrology.timing.dashaTimeline.currentMahadasha;
  const bhukti = astrology.timing.dashaTimeline.currentBhukti;
  const antara = astrology.timing.dashaTimeline.currentAntardasha;
  const exactPeriodDates = `Mahadasha ${maha.localizedPlanet} (${maha.startDate} to ${maha.endDate}) | Bhukti ${bhukti.localizedPlanet} (${bhukti.startDate} to ${bhukti.endDate}) | Antardasha ${antara.localizedPlanet} (${antara.startDate} to ${antara.endDate})`;

  const activeDoshas = astrology.analysis.doshas.filter((d) => d.severity !== "none");
  const verifiedRemedies = [
    ...activeDoshas.map((d) => d.practicalRemedy),
    astrology.analysis.muhurtha.guidance,
    astrology.analysis.pilgrimage.sankalpaNote,
  ].filter(Boolean);

  const placementStrings = planetPlacements.slice(0, 9).map(
    (p) => `${p.localizedPlanet} in H${p.house} (${p.localizedSign}${p.retrograde ? ", R" : ""})`
  );
  const yogaTokens = astrology.analysis.yogas.map((y) => y.name).filter(Boolean);
  const doshaList = activeDoshas.length > 0 ? activeDoshas : astrology.analysis.doshas.slice(0, 2);
  const doshaTokens = doshaList.map((d) => d.name).filter(Boolean);

  const facts: LedgerFactItem[] = [
    {
      factId: "F01_LAGNA",
      category: "birthSky",
      summary: `Lagna: ${astrology.kundali.lagna} (H1), Chandra Rashi: ${astrology.kundali.chandraRashi}`,
      verificationTokens: [coreSignName(astrology.kundali.lagna), coreSignName(astrology.kundali.chandraRashi)].filter(Boolean),
    },
    {
      factId: "F02_NAKSHATRA_PADA",
      category: "birthSky",
      summary: `Janma Nakshatra: ${astrology.kundali.nakshatra}, Pada ${astrology.kundali.pada}`,
      verificationTokens: [coreSignName(astrology.kundali.nakshatra), String(astrology.kundali.pada)].filter(Boolean),
    },
    {
      factId: "F03_PANCHANGA",
      category: "birthSky",
      summary: `Panchanga: Tithi ${astrology.panchanga.tithi}, Vara ${astrology.panchanga.vara}, Yoga ${astrology.panchanga.yoga}, Karana ${astrology.panchanga.karana}, Dominant Element ${dominantElement}`,
      verificationTokens: [
        coreSignName(astrology.panchanga.tithi),
        coreSignName(astrology.panchanga.vara),
        dominantElement,
      ].filter((t) => t.length >= 2),
    },
    {
      factId: "F04_KEY_PLACEMENTS",
      category: "birthSky",
      summary: `Key 12-House Placements: ${placementStrings.join("; ")}`,
      verificationTokens: planetPlacements
        .slice(0, 4)
        .map((p) => coreSignName(p.localizedPlanet))
        .filter((t) => t.length >= 2),
    },
    {
      factId: "F05_PAST_DASHAS",
      category: "timeArc",
      summary:
        astrology.timing.dashaTimeline.past.length > 0
          ? `Past Mahadashas: ${astrology.timing.dashaTimeline.past.map((d) => `${d.localizedPlanet} (age ${d.startAge}-${d.endAge})`).join(", ")}`
          : `Early Mahadasha balance: ${astrology.panchanga.birthDashaBalance}`,
      verificationTokens:
        astrology.timing.dashaTimeline.past.length > 0
          ? [coreSignName(astrology.timing.dashaTimeline.past[0]!.localizedPlanet)]
          : [coreSignName(maha.localizedPlanet)],
    },
    {
      factId: "F06_ACTIVE_DASHA",
      category: "timeArc",
      summary: exactPeriodDates,
      verificationTokens: [
        coreSignName(maha.localizedPlanet),
        coreSignName(bhukti.localizedPlanet),
        maha.endDate.slice(0, 4),
      ].filter((t) => t.length >= 2),
    },
    {
      factId: "F07_ACTIVE_GOCHARA",
      category: "timeArc",
      summary: `Live Transits: ${astrology.timing.gochara.slice(0, 4).map((g) => `${g.localizedPlanet} in H${g.houseFromMoon} from Moon (${g.currentRashiName}): ${g.effectSummary}`).join("; ")}`,
      verificationTokens: astrology.timing.gochara
        .slice(0, 2)
        .map((g) => coreSignName(g.localizedPlanet))
        .filter((t) => t.length >= 2),
    },
    {
      factId: "F08_RAJA_YOGAS",
      category: "powers",
      summary:
        astrology.analysis.yogas.length > 0
          ? `Verified Yogas: ${astrology.analysis.yogas.map((y) => `${y.name} (${y.planetsInvolved.join("+") || "Yoga"}): ${y.description}`).join("; ")}`
          : `Dormant Lagna Strength: ${astrology.kundali.lagna} supported by ${astrology.analysis.yogiPlanet}`,
      verificationTokens: yogaTokens.length > 0 ? [coreSignName(yogaTokens[0]!)] : [coreSignName(astrology.analysis.yogiPlanet)],
    },
    {
      factId: "F09_DOSHA_SHIELD",
      category: "tests",
      summary:
        doshaList.length > 0
          ? `Tests & Fear-Free Remedies: ${doshaList.map((d) => `${d.name} [${d.severityLabel}] -> Remedy: ${d.practicalRemedy}`).join("; ")}`
          : `Balance & Calm Shield: ${astrology.analysis.muhurtha.guidance}`,
      verificationTokens: doshaTokens.length > 0 ? [coreSignName(doshaTokens[0]!)] : [coreSignName(astrology.analysis.yogiPlanet)],
    },
    {
      factId: "F10_FIVE_YEAR_SCORES",
      category: "futureHorizon",
      summary: `5-Year Horizon: ${fiveYearForecast.map((f) => `${f.year}: ${f.score}% (${f.theme})`).join("; ")} | Peak: ${rawPeak.year} (${rawPeak.score}%) | Caution: ${rawCaution.year} (${rawCaution.score}%)`,
      verificationTokens: [
        ...fiveYearForecast.map((f) => String(f.year)),
        `${rawPeak.score}%`,
      ],
    },
    {
      factId: "F11_YOGI_SHIELD",
      category: "powers",
      summary: `Yogi Planet: ${astrology.analysis.yogiPlanet}, Lucky Color: ${astrology.analysis.luckyColor}, Direction: ${astrology.analysis.luckyDirection}, Day: ${astrology.analysis.luckyDay}, Tree: ${astrology.analysis.nakshatraTree}, Mantra: ${astrology.analysis.dailyMantra}`,
      verificationTokens: [
        coreSignName(astrology.analysis.yogiPlanet),
        coreSignName(astrology.analysis.luckyColor),
        coreSignName(astrology.analysis.luckyDay),
      ].filter((t) => t.length >= 2),
    },
    {
      factId: "F12_MUHURTHA_PILGRIMAGE",
      category: "futureHorizon",
      summary: `Shubha Muhurtha: ${astrology.analysis.muhurtha.auspiciousWindows.join(", ")}; Favorable days: ${astrology.analysis.muhurtha.favorableDays.join(", ")}; Pilgrimage: ${astrology.analysis.pilgrimage.primaryKshetra} & ${astrology.analysis.pilgrimage.secondaryKshetra}`,
      verificationTokens: [
        coreSignName(astrology.analysis.pilgrimage.primaryKshetra),
        coreSignName(astrology.analysis.muhurtha.favorableDays[0] || astrology.analysis.luckyDay),
      ].filter((t) => t.length >= 2),
    },
  ];

  const tables = buildStrictHouseAndRetrogradeTables({ astrology });
  const drivers = analyzeTopFourChartDrivers(astrology, tables);
  const ageDomains = buildAgeCalibratedLifeDomainsGuide(astrology.user.age);
  const strictRuleLocks = {
    natalHouseTableLock: tables.natalPlacementsLockStrings,
    moonTransitTableLock: tables.transitPlacementsLockStrings,
    retrogradePlanetsOnly: tables.retrogradePlanets.map((p) => String(p)),
    top4ChartDrivers: [
      `Lagna Lord: ${drivers.lagnaLord.summaryEn}`,
      `Yogakaraka: ${drivers.yogakaraka.mentorFramingEn}`,
      ...drivers.stelliums.map((s) => `Stellium: ${s.summaryEn}`),
      `Moon-Rahu/Nakshatra Psychology: ${drivers.moonRahuPsychology.summaryEn}`,
    ],
    ageLifeDomainsGuide: ageDomains,
  };

  return AstrologyFactLedgerSchema.parse({
    identity: {
      heroToken: "{{HERO_NAME}}",
      heroAlias: heroIdentity.heroAlias,
      age: astrology.user.age,
      gender: astrology.user.gender,
      lifeStageTone: tone.id,
      targetLanguage: lang,
    },
    birthSky: {
      lagna: astrology.kundali.lagna,
      lagnaIndex: astrology.kundali.lagnaIndex,
      chandraRashi: astrology.kundali.chandraRashi,
      chandraRashiIndex: astrology.kundali.chandraRashiIndex,
      nakshatra: astrology.kundali.nakshatra,
      pada: astrology.kundali.pada,
      panchanga: {
        ...astrology.panchanga,
        elementBalance: {
          ...astrology.panchanga.elementBalance,
          dominantElement,
        },
      },
      planetPlacements,
    },
    timeArc: {
      pastMahadashas: astrology.timing.dashaTimeline.past,
      currentMahadasha: astrology.timing.dashaTimeline.currentMahadasha,
      currentBhukti: astrology.timing.dashaTimeline.currentBhukti,
      currentAntardasha: astrology.timing.dashaTimeline.currentAntardasha,
      exactPeriodDates,
      activeGochara: astrology.timing.gochara.map((g) => ({
        planet: g.planet,
        localizedPlanet: g.localizedPlanet,
        transitSign: g.currentRashiName,
        houseFromMoon: g.houseFromMoon,
        effect: g.statusLabel,
        summary: g.effectSummary,
      })),
    },
    powersAndTests: {
      rajaYogas: astrology.analysis.yogas.map((y) => ({
        name: y.name,
        localizedName: y.name,
        strength: y.planetsInvolved.join(" + ") || "Yoga",
        description: y.description,
      })),
      activeDoshas: astrology.analysis.doshas.map((d) => ({
        name: d.name,
        localizedName: d.name,
        present: d.severity !== "none",
        severity: d.severityLabel,
        impact: d.fearFreeMeaning,
        remedy: d.practicalRemedy,
      })),
      verifiedRemedies,
      yogiPlanet: astrology.analysis.yogiPlanet,
      avayogiPlanet: astrology.analysis.avayogiPlanet,
      luckyColor: astrology.analysis.luckyColor,
      luckyDirection: astrology.analysis.luckyDirection,
      luckyDay: astrology.analysis.luckyDay,
      nakshatraTree: astrology.analysis.nakshatraTree,
      dailyMantra: astrology.analysis.dailyMantra,
    },
    futureHorizon: {
      fiveYearForecast,
      peakYear: {
        year: rawPeak.year,
        yearLabel: rawPeak.yearLabel,
        score: rawPeak.score,
        theme: rawPeak.theme,
      },
      cautionYear: {
        year: rawCaution.year,
        yearLabel: rawCaution.yearLabel,
        score: rawCaution.score,
        theme: rawCaution.theme,
      },
      shubhaMuhurtha: astrology.analysis.muhurtha,
      pilgrimage: astrology.analysis.pilgrimage,
    },
    strictRuleLocks,
    facts,
  });
}

export const SceneBeatEntrySchema = z.object({
  sceneNumber: z.number().int().min(1).max(18),
  act: CinemaActLabelSchema,
  sceneTitle: z.string().min(2).max(90),
  emotionalStart: ComicEmotionSchema,
  emotionalShift: ComicEmotionSchema,
  causalLinkFromPrevious: z.string().min(5).max(260),
  assignedFactIds: z.array(z.string()).min(1).max(6),
  loreSpreadType: LoreSpreadTypeSchema,
  sceneCliffhanger: z.string().min(5).max(220),
});
export type SceneBeatEntry = z.infer<typeof SceneBeatEntrySchema>;

export const CinemaStoryBibleSchema = z.object({
  logline: z.string().min(12).max(360),
  centralDramaticQuestion: z.string().min(10).max(280),
  protagonistCoreTension: z.string().min(10).max(320),
  hiddenSuperpower: z.string().min(10).max(280),
  cosmicShadowTest: z.string().min(10).max(280),
  recurringVisualMotif: z.object({
    symbolName: z.string().min(3).max(140),
    act1State: z.string().min(5).max(240),
    act2MidpointState: z.string().min(5).max(240),
    act3ClimaxState: z.string().min(5).max(240),
  }),
  midpointTwist: z.string().min(12).max(360),
  openingToEndingCallback: z.string().min(12).max(360),
  coverSubtitle: z.string().min(4).max(140).optional(),
  heroTitle: z.string().min(2).max(110).optional(),
  sceneBeatSheet: z.array(SceneBeatEntrySchema).min(11).max(18),
});
export type CinemaStoryBible = z.infer<typeof CinemaStoryBibleSchema>;

export const COMPACT_24_SCENE_INDICES = [1, 2, 3, 4, 6, 7, 8, 12, 14, 17, 18] as const;

export function getStructuralScenePlan(editionPages: 24 | 37 = 37) {
  if (editionPages === 24) {
    return COMPACT_24_SCENE_INDICES.map((origScene, idx) => {
      const base = STRUCTURAL_SCENE_PLAN[origScene - 1]!;
      return {
        ...base,
        sceneNumber: idx + 1,
        originalChapterNumber: origScene,
      };
    });
  }
  return STRUCTURAL_SCENE_PLAN.map((base) => ({
    ...base,
    originalChapterNumber: base.sceneNumber,
  }));
}

export interface GenerateStoryBibleResult {
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  providerId: StoryProviderId;
  modelUsed: string;
  failoverTrace: string[];
}

export const STRUCTURAL_SCENE_PLAN: Array<{
  sceneNumber: number;
  act: CinemaActLabel;
  loreSpreadType: LoreSpreadType;
  defaultStartEmotion: ComicEmotion;
  defaultShiftEmotion: ComicEmotion;
  defaultFacts: string[];
}> = [
  { sceneNumber: 1, act: "ACT_1", loreSpreadType: "NONE", defaultStartEmotion: "anxious_crossroads", defaultShiftEmotion: "curious_wonder", defaultFacts: ["F06_ACTIVE_DASHA", "F01_LAGNA"] },
  { sceneNumber: 2, act: "ACT_1", loreSpreadType: "DASHA_WHEEL", defaultStartEmotion: "skeptical_questioning", defaultShiftEmotion: "shocked_revelation", defaultFacts: ["F06_ACTIVE_DASHA", "F07_ACTIVE_GOCHARA"] },
  { sceneNumber: 3, act: "ACT_1", loreSpreadType: "JANMA_KUNDALI", defaultStartEmotion: "curious_wonder", defaultShiftEmotion: "breakthrough_awe", defaultFacts: ["F01_LAGNA", "F02_NAKSHATRA_PADA", "F04_KEY_PLACEMENTS"] },
  { sceneNumber: 4, act: "ACT_1", loreSpreadType: "PANCHABHUTA", defaultStartEmotion: "nostalgic_childhood", defaultShiftEmotion: "family_warmth", defaultFacts: ["F03_PANCHANGA", "F05_PAST_DASHAS"] },
  { sceneNumber: 5, act: "ACT_2A", loreSpreadType: "NONE", defaultStartEmotion: "deep_contemplation", defaultShiftEmotion: "thoughtful_questioning", defaultFacts: ["F05_PAST_DASHAS", "F04_KEY_PLACEMENTS"] },
  { sceneNumber: 6, act: "ACT_2A", loreSpreadType: "NONE", defaultStartEmotion: "gentle_concern", defaultShiftEmotion: "fierce_determination", defaultFacts: ["F04_KEY_PLACEMENTS", "F06_ACTIVE_DASHA"] },
  { sceneNumber: 7, act: "ACT_2A", loreSpreadType: "NONE", defaultStartEmotion: "family_warmth", defaultShiftEmotion: "confident_pride", defaultFacts: ["F04_KEY_PLACEMENTS", "F05_PAST_DASHAS"] },
  { sceneNumber: 8, act: "MIDPOINT_TWIST", loreSpreadType: "NONE", defaultStartEmotion: "deep_contemplation", defaultShiftEmotion: "shocked_revelation", defaultFacts: ["F06_ACTIVE_DASHA", "F08_RAJA_YOGAS"] },
  { sceneNumber: 9, act: "MIDPOINT_TWIST", loreSpreadType: "NONE", defaultStartEmotion: "breakthrough_awe", defaultShiftEmotion: "eager_spark", defaultFacts: ["F08_RAJA_YOGAS", "F04_KEY_PLACEMENTS"] },
  { sceneNumber: 10, act: "ACT_2B", loreSpreadType: "NONE", defaultStartEmotion: "thoughtful_questioning", defaultShiftEmotion: "joyful_relief", defaultFacts: ["F03_PANCHANGA", "F07_ACTIVE_GOCHARA"] },
  { sceneNumber: 11, act: "ACT_2B", loreSpreadType: "NONE", defaultStartEmotion: "eager_spark", defaultShiftEmotion: "confident_pride", defaultFacts: ["F08_RAJA_YOGAS", "F02_NAKSHATRA_PADA"] },
  { sceneNumber: 12, act: "DARK_NIGHT", loreSpreadType: "DOSHA_SHIELD", defaultStartEmotion: "quiet_vulnerability", defaultShiftEmotion: "fierce_determination", defaultFacts: ["F09_DOSHA_SHIELD", "F07_ACTIVE_GOCHARA"] },
  { sceneNumber: 13, act: "DARK_NIGHT", loreSpreadType: "NONE", defaultStartEmotion: "deep_contemplation", defaultShiftEmotion: "warm_compassion", defaultFacts: ["F04_KEY_PLACEMENTS", "F05_PAST_DASHAS"] },
  { sceneNumber: 14, act: "ACT_3_CLIMAX", loreSpreadType: "FIVE_YEAR_PEAKS", defaultStartEmotion: "curious_wonder", defaultShiftEmotion: "breakthrough_awe", defaultFacts: ["F10_FIVE_YEAR_SCORES", "F06_ACTIVE_DASHA"] },
  { sceneNumber: 15, act: "ACT_3_CLIMAX", loreSpreadType: "NONE", defaultStartEmotion: "eager_spark", defaultShiftEmotion: "confident_pride", defaultFacts: ["F10_FIVE_YEAR_SCORES", "F08_RAJA_YOGAS"] },
  { sceneNumber: 16, act: "ACT_3_CLIMAX", loreSpreadType: "NONE", defaultStartEmotion: "gentle_concern", defaultShiftEmotion: "joyful_relief", defaultFacts: ["F10_FIVE_YEAR_SCORES", "F09_DOSHA_SHIELD"] },
  { sceneNumber: 17, act: "RESOLUTION", loreSpreadType: "NONE", defaultStartEmotion: "warm_compassion", defaultShiftEmotion: "serene_blessing", defaultFacts: ["F12_MUHURTHA_PILGRIMAGE", "F11_YOGI_SHIELD"] },
  { sceneNumber: 18, act: "RESOLUTION", loreSpreadType: "NONE", defaultStartEmotion: "radiant_smile", defaultShiftEmotion: "joyful_blessing", defaultFacts: ["F11_YOGI_SHIELD", "F01_LAGNA", "F10_FIVE_YEAR_SCORES"] },
];

const SCENE_TITLES_7L: Record<SevenLang, string[]> = {
  kn: [
    "ಕವಲುದಾರಿಯ ಕ್ಷಣ",
    "ಕಾಲಚಕ್ರದ ಕದ",
    "ಜನ್ಮ ಆಕಾಶದ ರಹಸ್ಯ",
    "ತಾಯಿಯ ಮಡಿಲು & ಪಂಚಭೂತ",
    "ಬಾಲ್ಯದ ಹಾದಿ & ಪಿತೃ ಬಲ",
    "ಕರ್ಮಕ್ಷೇತ್ರದ ಶಿಸ್ತು",
    "ಮನೆ, ಬಾಂಧವ್ಯ & ಸ್ಥೈರ್ಯ",
    "ಮಧ್ಯಂತರದ ಸತ್ಯ ತಿರುಗು",
    "ಒಳಗಿನ ದೀಪದ ಜಾಗೃತಿ",
    "ಪ್ರಾಣಶಕ್ತಿ & ಸಮತೋಲನ",
    "ಸುಪ್ತ ರಾಜಯೋಗ ಉದಯ",
    "ದೋಷ ಕವಚದ ರಕ್ಷಣೆ",
    "ಪೂರ್ವಜರ ಆಶೀರ್ವಾದ",
    "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ದಿಗಂತ",
    "ಸುವರ್ಣ ಶಿಖರ ವರ್ಷದ ಹೆಜ್ಜೆ",
    "ಸಂಯಮದ ವರ್ಷದಲ್ಲಿ ಜಾಣ್ಮೆ",
    "ಶುಭ ಮುಹೂರ್ತ & ಕ್ಷೇತ್ರ ದರ್ಶನ",
    "ಪೂರ್ಣಚಕ್ರದ ವಿಜಯೋದಯ",
  ],
  hi: [
    "दोराहे की धड़कन",
    "कालचक्र का द्वार",
    "जन्म आकाश की पहली किरण",
    "माँ का आँगन और पंचतत्व",
    "बचपन की जड़ें और पिता",
    "कर्मक्षेत्र का अनुशासन",
    "परिवार, स्नेह और आधार",
    "मध्य मोड़ का दिव्य रहस्य",
    "भीतर की ज्योति का जागरण",
    "प्राणऊर्जा और संतुलन",
    "सुप्त राजयोग का उदय",
    "दोष कवच की ढाल",
    "पूर्वजों का पावन पथ",
    "आगामी ५ वर्षों का क्षितिज",
    "शिखर वर्ष की ऊँची छलांग",
    "संयम वर्ष की सूझबूझ",
    "शुभ मुहूर्त और तीर्थ दर्शन",
    "पूर्णचक्र का सूर्योदय",
  ],
  mr: [
    "तिठ्यावरचा निर्णायक क्षण",
    "कालचक्राचे प्रवेशद्वार",
    "जन्म आकाशाचे गूढ",
    "मातेची माया आणि पंचमहाभूते",
    "बालपणीचे संस्कार व पिता",
    "कर्मभूमीची शिस्त",
    "घर, नाती आणि स्थैर्य",
    "मध्यांतरातील अनपेक्षित वळण",
    "अंतर्ज्ञानाचा प्रकाश",
    "आरोग्य आणि प्राणसंतुलन",
    "सुप्त राजयोगाचा उदय",
    "दोष संरक्षक कवच",
    "पूर्वजांचा आशीर्वाद मार्ग",
    "पुढील ५ वर्षांचे क्षितिज",
    "सुवर्ण शिखर वर्षाचा वेग",
    "संयम वर्षातील चातुर्य",
    "शुभ मुहूर्त आणि तीर्थयात्रा",
    "पूर्णचक्राचा विजयी सूर्योदय",
  ],
  ta: [
    "திருப்புமுனைத் தருணம்",
    "காலச்சக்கரக் கதவு",
    "பிறந்த வானின் ரகசியம்",
    "அன்னை அரவணைப்பு & ஐம்பூதம்",
    "இளமைப் பாதை & தந்தை",
    "கடமை & ஒழுங்கு",
    "குடும்ப அன்பும் உறுதியும்",
    "மையத் திருப்பத்தின் உண்மை",
    "உள்ளொளி விழிப்புணர்வு",
    "உடல்நலனும் சமநிலையும்",
    "மறைந்த ராஜயோக எழுச்சி",
    "தோஷக் கவசப் பாதுகாப்பு",
    "முன்னோர் ஆசிப் பாதை",
    "அடுத்த 5 ஆண்டு வளர்ச்சி",
    "உச்ச ஆண்டின் பொற்காலம்",
    "கவன ஆண்டில் விவேகம்",
    "சுப முகூர்த்தம் & திருத்தலம்",
    "முழுவட்ட வெற்றியின் உதயம்",
  ],
  te: [
    "కూడలిలో మొదటి క్షణం",
    "కాలచక్ర ద్వారం",
    "జన్మ ఆకాశ రహస్యం",
    "అమ్మ ఒడి & పంచభూతాలు",
    "బాల్యపు అడుగులు & తండ్రి",
    "కర్మక్షేత్ర క్రమశిక్షణ",
    "కుటుంబ బంధం & స్థైర్యం",
    "మధ్య మలుపులో అద్భుత సత్యం",
    "అంతర్జ్యోతి జాగృతి",
    "ప్రాణశక్తి & సమతుల్యం",
    "సుప్త రాజయోగ ఉదయం",
    "దోష కవచ రక్షణ",
    "పితృదేవతల ఆశీర్వాదం",
    "రాబోయే 5 ఏళ్ల దిగంతం",
    "శిఖర సంవత్సర విజయయాత్ర",
    "సంయమ సంవత్సర వివేకం",
    "శుభ ముహూర్తం & క్షేత్ర యాత్ర",
    "పూర్ణచక్ర సూర్యోదయం",
  ],
  ml: [
    "വഴിത്തിരിവിന്റെ നിമിഷം",
    "കാലചക്ര കവാടം",
    "ജന്മ ആകാശ രഹസ്യം",
    "അമ്മയുടെ കരുതലും പഞ്ചഭൂതവും",
    "ബാല്യവും പിതൃബലവും",
    "കർമ്മരംഗത്തെ ചിട്ട",
    "കുടുംബ സ്നേഹവും കരുത്തും",
    "മധ്യവഴിയിലെ അദ്ഭുത തിരിവ്",
    "അന്തർജ്യോതി ഉണർവ്",
    "ആരോഗ്യവും ഊർജ്ജസന്തുലനവും",
    "സുപ്ത രാജയോഗോദയം",
    "ദോഷ കവച സുരക്ഷ",
    "പൂർവ്വിക അനുഗ്രഹ പാത",
    "അടുത്ത 5 വർഷ ചക്രവാളം",
    "ശ്രേഷ്ഠ വർഷത്തിലെ കുതിപ്പ്",
    "ജാഗ്രതാ വർഷത്തിലെ വിവേകം",
    "ശുഭ മുഹൂർത്തവും തീർത്ഥയാത്രയും",
    "പൂർണ്ണചക്ര വിജയസൂര്യോദയം",
  ],
  en: [
    "The Crossroads Beat",
    "The Time-Portal Gate",
    "Night of the First Breath",
    "Roots, Mother & Five Elements",
    "Forged in Early Chapters",
    "Discipline in the Arena",
    "Sanctuary & Shared Strength",
    "The Midpoint Revelation",
    "Awakening the Inner Lamp",
    "Vital Rhythm & Balance",
    "The Dormant Raja Yogas",
    "Forging the Dosha Shield",
    "Footsteps of the Ancestors",
    "The Five-Year Horizon",
    "Riding the Golden Peak",
    "Outsmarting the Quiet Tide",
    "Sacred Muhurtha & Pilgrimage",
    "Full-Circle Dawn Finale",
  ],
};

const STORY_BIBLE_DEFAULTS_7L: Record<
  SevenLang,
  {
    motifName: string;
    act1Motif: string;
    act2Motif: string;
    act3Motif: string;
    thereforePrefix: string;
    butPrefix: string;
  }
> = {
  kn: {
    motifName: "ನಕ್ಷತ್ರ ದಿಕ್ಸೂಚಿ ದೀಪ",
    act1Motif: "ಮಂದವಾಗಿ ಮಿಣುಕುವ, ದಾರಿ ಹುಡುಕುತ್ತಿರುವ ಕಂಚಿನ ದಿಕ್ಸೂಚಿ ದೀಪ",
    act2Motif: "ಮಧ್ಯಂತರದ ಸತ್ಯ ತಿಳಿದಾಗ ಸ್ವರ್ಣ ಕಿರಣಗಳಿಂದ ಬೆಳಗುವ ದಿಕ್ಸೂಚಿ",
    act3Motif: "ಸೂರ್ಯೋದಯದಲ್ಲಿ ಪೂರ್ಣ ಪ್ರಕಾಶದಿಂದ ದಾರಿ ತೋರುವ ದಿವ್ಯ ದೀಪ",
    thereforePrefix: "ಆದ್ದರಿಂದ ಮುಂದಿನ ದೃಶ್ಯಕ್ಕೆ ದಾರಿ ತೆರೆಯುತ್ತದೆ:",
    butPrefix: "ಆದರೆ ತಕ್ಷಣವೇ ಅನಿರೀಕ್ಷಿತ ತಿರುವು ಮೂಡುತ್ತದೆ:",
  },
  hi: {
    motifName: "नक्षत्र कम्पास दीपक",
    act1Motif: "धुंधले काँच में टिमटिमाता, राह खोजता पीतल का कम्पास दीपक",
    act2Motif: "मध्यांतर के सत्य से स्वर्ण आभा से चमक उठता दीपक",
    act3Motif: "उगते सूर्य संग पूर्ण तेज से राह दिखाता दिव्य प्रकाश",
    thereforePrefix: "इसलिए अगला दृश्य जन्म लेता है:",
    butPrefix: "परंतु अचानक कहानी नया मोड़ लेती है:",
  },
  mr: {
    motifName: "नक्षत्र होकायंत्र दिवा",
    act1Motif: "धुक्यात मंद तेवणारा, दिशा शोधणारा पितळी दिवा",
    act2Motif: "मध्यांतरातील सत्याने सुवर्णतेजाने झळकणारा दिवा",
    act3Motif: "सूर्योदयासोबत पूर्ण तेजाने उजळणारा विजयी दिवा",
    thereforePrefix: "म्हणूनच पुढील प्रसंग उलगडतो:",
    butPrefix: "पण अचानक कथानक अनपेक्षित वळण घेते:",
  },
  ta: {
    motifName: "நட்சத்திர திசைகாட்டி விளக்கு",
    act1Motif: "மங்கலாக ஒளிர்ந்து வழியைத் தேடும் பித்தளை திசைவிளக்கு",
    act2Motif: "மையத் திருப்ப உண்மையால் பொன்னொளி வீசும் விளக்கு",
    act3Motif: "விடியலில் முழு சுடராய் வழிகாட்டும் வெற்றி விளக்கு",
    thereforePrefix: "அதனால் அடுத்த காட்சி திறக்கிறது:",
    butPrefix: "ஆனால் திடீரென எதிர்பாராத திருப்பம் நிகழ்கிறது:",
  },
  te: {
    motifName: "నక్షత్ర దిక్సూచి దీపం",
    act1Motif: "మసక వెలుగులో దారి వెతుకుతున్న కంచు దిక్సూచి దీపం",
    act2Motif: "మధ్య మలుపు సత్యంతో బంగారు కాంతిని వెదజల్లే దీపం",
    act3Motif: "సూర్యోదయంతో సంపూర్ణ తేజస్సుతో దారి చూపే దివ్య దీపం",
    thereforePrefix: "అందుకే తదుపరి దృశ్యం మొదలవుతుంది:",
    butPrefix: "కానీ ఒక్కసారిగా కథ కొత్త మలుపు తిరుగుతుంది:",
  },
  ml: {
    motifName: "നക്ഷത്ര ദിശാസൂചി വിളക്ക്",
    act1Motif: "മങ്ങിയ വെളിച്ചത്തിൽ വഴി തേടുന്ന പിച്ചള വിളക്ക്",
    act2Motif: "മധ്യവഴിയിലെ സത്യത്താൽ പൊൻപ്രഭ ചൊരിയുന്ന വിളക്ക്",
    act3Motif: "ഉദയസൂര്യനോടൊപ്പം പൂർണ്ണശോഭയോടെ വഴികാട്ടുന്ന ദീപം",
    thereforePrefix: "അതിനാൽ അടുത്ത രംഗം തുറക്കുന്നു:",
    butPrefix: "എന്നാൽ പെട്ടെന്ന് അപ്രതീക്ഷിത വഴിത്തിരിവുണ്ടാകുന്നു:",
  },
  en: {
    motifName: "The Brass Nakshatra Compass",
    act1Motif: "An unlit brass compass needle trembling beside an evening threshold",
    act2Motif: "The compass locking onto a hidden golden starlight pulse mid-storm",
    act3Motif: "The compass blazing effortlessly steady in dawn sunlight",
    thereforePrefix: "THEREFORE the next moment ignites:",
    butPrefix: "BUT SUDDENLY everything shifts:",
  },
};

function buildDeterministicFallbackStoryBible(params: {
  ledger: AstrologyFactLedger;
  heroDisplayName: string;
  editionPages?: 24 | 37;
}): CinemaStoryBible {
  const { ledger, heroDisplayName, editionPages = 37 } = params;
  const lang = ledger.identity.targetLanguage;
  const titles = SCENE_TITLES_7L[lang];
  const d = STORY_BIBLE_DEFAULTS_7L[lang];
  const name = heroDisplayName;
  const maha = ledger.timeArc.currentMahadasha.localizedPlanet;
  const bhukti = ledger.timeArc.currentBhukti.localizedPlanet;
  const lagna = ledger.birthSky.lagna;
  const nak = ledger.birthSky.nakshatra;
  const peakYr = ledger.futureHorizon.peakYear;
  const topYoga = ledger.powersAndTests.rajaYogas[0]?.localizedName || ledger.powersAndTests.yogiPlanet;
  const topDosha = ledger.powersAndTests.activeDoshas.find((x) => x.present)?.localizedName || ledger.powersAndTests.yogiPlanet;
  const planRows = getStructuralScenePlan(editionPages);

  const logline =
    lang === "en"
      ? `At a quiet crossroads under ${maha}-${bhukti} time, ${name} (${lagna} Lagna, ${nak}) uncovers a hidden birth-sky twist leading toward the ${peakYr.year} (${peakYr.score}%) summit.`
      : pick7(
          {
            kn: `${maha}-${bhukti} ಕಾಲಘಟ್ಟದಲ್ಲಿ ${name} (${lagna}, ${nak}) ತನ್ನ ಜನ್ಮರಹಸ್ಯ ಹಾಗೂ ${peakYr.year} (${peakYr.score}%) ಶಿಖರ ಪಥವನ್ನು ಅನ್ವೇಷಿಸುವ ಕಥನ.`,
            hi: `${maha}-${bhukti} दशा के इस मोड़ पर ${name} (${lagna}, ${nak}) अपनी जन्मकुंडली के रहस्य और ${peakYr.year} (${peakYr.score}%) शिखर पथ को खोजते हैं।`,
            mr: `${maha}-${bhukti} काळात ${name} (${lagna}, ${nak}) आपल्या जन्मकुंडलीचे रहस्य आणि ${peakYr.year} (${peakYr.score}%) शिखर मार्ग उलगडतात.`,
            ta: `${maha}-${bhukti} காலத்தில் ${name} (${lagna}, ${nak}) தன் ஜென்ம ரகசியத்தையும் ${peakYr.year} (${peakYr.score}%) சிகரப் பாதையையும் கண்டறியும் பயணம்.`,
            te: `${maha}-${bhukti} కాలంలో ${name} (${lagna}, ${nak}) తన జన్మ రహస్యాన్ని, ${peakYr.year} (${peakYr.score}%) శిఖర మార్గాన్ని అన్వేషించే కథ.`,
            ml: `${maha}-${bhukti} കാലഘട്ടത്തിൽ ${name} (${lagna}, ${nak}) തന്റെ ജന്മരഹസ്യവും ${peakYr.year} (${peakYr.score}%) വിജയപാതയും കണ്ടെത്തുന്ന കഥ.`,
            en: "",
          },
          lang
        );

  const centralDramaticQuestion =
    lang === "en"
      ? `Is today's ${maha}-${bhukti} pressure holding ${name} back—or secretly forging the strength for ${peakYr.year}?`
      : pick7(
          {
            kn: `${maha}-${bhukti} ಕಾಲದ ಒತ್ತಡವು ತಡೆಯೇ ಅಥವಾ ${peakYr.year}ರ ಯಶಸ್ಸಿನ ಸಿದ್ಧತೆಯೇ?`,
            hi: `क्या ${maha}-${bhukti} की यह परीक्षा बाधा है या ${peakYr.year} की बड़ी जीत की तैयारी?`,
            mr: `${maha}-${bhukti} काळातील ही कसोटी अडथळा आहे की ${peakYr.year} च्या यशाची तयारी?`,
            ta: `${maha}-${bhukti} கால அழுத்தம் தடையா, இல்லை ${peakYr.year} வெற்றிக்கான பயிற்சியா?`,
            te: `${maha}-${bhukti} కాలపు ఒత్తిడి అడ్డంకా లేక ${peakYr.year} విజయానికి పునాదా?`,
            ml: `${maha}-${bhukti} കാലത്തെ ഈ പരീക്ഷണം തടസ്സമോ ${peakYr.year} വിജയത്തിനുള്ള തയ്യാറെടുപ്പോ?`,
            en: "",
          },
          lang
        );

  const sceneBeatSheet: SceneBeatEntry[] = planRows.map((plan, idx) => {
    const title = titles[(plan.originalChapterNumber - 1) % titles.length] || titles[0]!;
    const nextPlan = planRows[idx + 1];
    const nextTitle = nextPlan ? titles[(nextPlan.originalChapterNumber - 1) % titles.length] || ledger.powersAndTests.yogiPlanet : ledger.powersAndTests.yogiPlanet;
    const isPivot = idx === 1 || idx === Math.floor(planRows.length / 2) || idx === planRows.length - 3;
    const causal =
      idx === 0
        ? `${d.butPrefix} ${title}`
        : isPivot
          ? `${d.butPrefix} ${title}`
          : `${d.thereforePrefix} ${title}`;
    return {
      sceneNumber: plan.sceneNumber,
      act: plan.act,
      sceneTitle: title,
      emotionalStart: plan.defaultStartEmotion,
      emotionalShift: plan.defaultShiftEmotion,
      causalLinkFromPrevious: causal,
      assignedFactIds: plan.defaultFacts,
      loreSpreadType: plan.loreSpreadType,
      sceneCliffhanger:
        idx < planRows.length - 1
          ? `${d.thereforePrefix} ${nextTitle}`
          : `${ledger.powersAndTests.yogiPlanet} • ${ledger.powersAndTests.luckyDay}`,
    };
  });

  return CinemaStoryBibleSchema.parse({
    logline,
    centralDramaticQuestion,
    protagonistCoreTension: `${maha} - ${bhukti} (${ledger.timeArc.exactPeriodDates})`,
    hiddenSuperpower: `${topYoga} • ${ledger.powersAndTests.yogiPlanet}`,
    cosmicShadowTest: `${topDosha} • ${ledger.powersAndTests.verifiedRemedies[0] || ledger.powersAndTests.luckyDay}`,
    recurringVisualMotif: {
      symbolName: d.motifName,
      act1State: d.act1Motif,
      act2MidpointState: d.act2Motif,
      act3ClimaxState: d.act3Motif,
    },
    midpointTwist: `${maha}-${bhukti} + ${topYoga}`,
    openingToEndingCallback: `${titleAt(titles, 0)} -> ${titleAt(titles, 17)} (${ledger.powersAndTests.yogiPlanet})`,
    coverSubtitle: `${lagna} • ${ledger.birthSky.chandraRashi}`,
    heroTitle: `${name} • ${ledger.identity.heroAlias}`,
    sceneBeatSheet,
  });
}

function titleAt(list: string[], idx: number): string {
  return list[idx] || list[0] || "";
}

function sanitizeStoryBibleForLang(bible: CinemaStoryBible, lang: SupportedComicLanguage): CinemaStoryBible {
  if (lang === "en") return bible;
  const clean = (v: string, fb = ""): string => sanitizeIndicString(v, lang) || fb;
  const d = STORY_BIBLE_DEFAULTS_7L[lang];
  return {
    ...bible,
    logline: clean(bible.logline, bible.logline),
    centralDramaticQuestion: clean(bible.centralDramaticQuestion, bible.centralDramaticQuestion),
    protagonistCoreTension: clean(bible.protagonistCoreTension, bible.protagonistCoreTension),
    hiddenSuperpower: clean(bible.hiddenSuperpower, bible.hiddenSuperpower),
    cosmicShadowTest: clean(bible.cosmicShadowTest, bible.cosmicShadowTest),
    recurringVisualMotif: {
      symbolName: clean(bible.recurringVisualMotif.symbolName, d.motifName),
      act1State: clean(bible.recurringVisualMotif.act1State, d.act1Motif),
      act2MidpointState: clean(bible.recurringVisualMotif.act2MidpointState, d.act2Motif),
      act3ClimaxState: clean(bible.recurringVisualMotif.act3ClimaxState, d.act3Motif),
    },
    midpointTwist: clean(bible.midpointTwist, bible.midpointTwist),
    openingToEndingCallback: clean(bible.openingToEndingCallback, bible.openingToEndingCallback),
    coverSubtitle: bible.coverSubtitle ? clean(bible.coverSubtitle, bible.coverSubtitle) : undefined,
    heroTitle: bible.heroTitle ? clean(bible.heroTitle, bible.heroTitle) : undefined,
    sceneBeatSheet: bible.sceneBeatSheet.map((s, idx) => ({
      ...s,
      sceneTitle: clean(s.sceneTitle, SCENE_TITLES_7L[lang][idx] || s.sceneTitle),
      causalLinkFromPrevious: clean(s.causalLinkFromPrevious, `${d.thereforePrefix} ${s.sceneTitle}`),
      sceneCliffhanger: clean(s.sceneCliffhanger, s.sceneCliffhanger),
    })),
  };
}

/**
 * Step 1C: CinemaStoryBible Generator routed cleanly through Free Story LLM Failover Router.
 */
export async function generateCinemaStoryBible(params: {
  astrology: AstrologyDataJSON;
  ledger?: AstrologyFactLedger;
  heroFirstName: string;
  userPiiProfile?: UserPiiProfile;
  sessionEntropySeed: string;
  editionPages?: 24 | 37;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
  onOutboundAnonymized?: (info: {
    providerId: StoryProviderId;
    systemPrompt: string;
    userPrompt: string;
  }) => void;
}): Promise<GenerateStoryBibleResult> {
  const { astrology, heroFirstName, sessionEntropySeed, editionPages = 37 } = params;
  const lang = astrology.user.language;
  const ledger = params.ledger || buildAstrologyFactLedger(astrology);
  const tone = resolveCinemaDirectingTone(astrology.user.age, astrology.user.gender);
  const planRows = getStructuralScenePlan(editionPages);
  const totalScenes = planRows.length;

  const langNames: Record<SevenLang, string> = {
    kn: "Kannada (ಕನ್ನಡ)",
    hi: "Hindi (हिन्दी)",
    mr: "Marathi (मराठी)",
    ta: "Tamil (தமிழ்)",
    te: "Telugu (తెలుగు)",
    ml: "Malayalam (മലയാളം)",
    en: "English",
  };

  const systemInstruction = `You are an Award-Winning Indian Feature-Film Screenplay Showrunner & Master Vedic Astrologer.
Craft the Cinema Story Bible for a ${editionPages}-page graphic novel natively in ${langNames[lang]}.

RULES:
1. USE "{{HERO_NAME}}" TOKEN ONLY: Refer to the protagonist ONLY as "{{HERO_NAME}}" (NEVER invent placeholder names like Arun/ಅರುಣ್/Ravi/Ramesh/Devotee!). Use at most ONCE per string.
2. ZERO ROBOTIC Q&A: Never pitch scenes as "Hero asks Guruji about X -> Guruji explains". Every beat uses cinema causality ("THEREFORE..." or "BUT SUDDENLY..." expressed naturally in ${langNames[lang]}).
3. STRICT NATAL vs TRANSIT LOCK: NEVER compute house numbers yourself. Strictly quote the pre-computed natalHouseFromLagna vs transitHouseFromMoon tables and ONLY mark planets in retrogradePlanetsOnly as Vakri/Retrograde.
4. BAN FEAR-MONGERING & CURSES: Strictly FORBID alarmist words like imprisonment/jail/ಬಂಧನ ಭೀತಿ/fatal accident/curse/total ruin. Frame Yogakaraka & Kantaka transits calmly as strength-forging discipline + practical solutions.
5. AGE-CALIBRATED GENRE:
   - Genre: ${tone.genreLabel}
   - Register: ${tone.emotionalRegister}
   - Forbidden: ${tone.forbiddenAngles}
6. PURE NATIVE SCRIPT: For non-English languages, write ALL narrative strings strictly in pure native ${langNames[lang]} script with ZERO raw English words or parentheticals.`;

  const compactLedger = {
    identity: ledger.identity,
    birthSky: {
      lagna: ledger.birthSky.lagna,
      chandraRashi: ledger.birthSky.chandraRashi,
      nakshatra: ledger.birthSky.nakshatra,
      pada: ledger.birthSky.pada,
      panchanga: ledger.birthSky.panchanga,
      keyPlanets: ledger.birthSky.planetPlacements.map((p) => `${p.localizedPlanet} in H${p.house} (${p.localizedSign}${p.retrograde ? ", R" : ""})`),
    },
    timeArc: {
      exactPeriodDates: ledger.timeArc.exactPeriodDates,
      pastMahadashas: ledger.timeArc.pastMahadashas,
      activeGochara: ledger.timeArc.activeGochara.slice(0, 4).map((g) => `${g.localizedPlanet} H${g.houseFromMoon}: ${g.summary}`),
    },
    powersAndTests: ledger.powersAndTests,
    futureHorizon: ledger.futureHorizon,
    strictRuleLocks: ledger.strictRuleLocks,
    factIds: ledger.facts.map((f) => ({ factId: f.factId, summary: f.summary })),
  };

  const prompt = `Entropy Seed: ${sessionEntropySeed}.
Locked AstrologyFactLedger:
${JSON.stringify(compactLedger, null, 2)}

Mandatory Age-Calibrated Life Domains to cover across ${totalScenes} scenes:
${(ledger.strictRuleLocks?.ageLifeDomainsGuide || []).join("\n")}

Design the CinemaStoryBible JSON in ${langNames[lang]} with ALL ${totalScenes} linked scenes (sceneNumber 1..${totalScenes}):
- Scene 1: Cold Open right now (introduces Central Dramatic Question & Recurring Visual Motif).
- Scene 2: Inciting Encounter & Dasha Time-Portal (loreSpreadType: "DASHA_WHEEL").
- Scene 3: Plot Point 1 — Birth Sky Origin Flashback (loreSpreadType: "JANMA_KUNDALI").
- Scene 4: Roots, Home & Element Awakening (loreSpreadType: "PANCHABHUTA").
- Scenes 5-7: Act II-A Forged in Fire (Childhood to Present arenas tailored to age ${Math.round(ledger.identity.age)}).
- Scenes 8-9: THE MIDPOINT TWIST! Flipping a perceived friction in the chart into hidden destiny fuel; recurring motif ignites.
- Scenes 10-11: Act II-B Real-Life Arenas & Awakening Raja Yogas.
- Scenes 12-13: DARK NIGHT OF THE SOUL & Ancestral Grounding (Scene 12 loreSpreadType: "DOSHA_SHIELD"; Scene 13 Ancestors/Pitru Dharma).
- Scenes 14-16: THE RISE — Exact 5-Year Horizon (${ledger.futureHorizon.fiveYearForecast.map((f) => `${f.year}:${f.score}%`).join(", ")}) (Scene 14 loreSpreadType: "FIVE_YEAR_PEAKS").
- Scene 17: Sacred Anchor — Shubha Muhurtha & Pilgrimage (${ledger.futureHorizon.pilgrimage.primaryKshetra}).
- Scene 18: Climax & Full-Circle Callback mirroring Scene 1 Cold Open + answering Central Dramatic Question.

Return ONLY valid JSON:
{
  "logline": "...",
  "centralDramaticQuestion": "...",
  "protagonistCoreTension": "...",
  "hiddenSuperpower": "...",
  "cosmicShadowTest": "...",
  "recurringVisualMotif": {
    "symbolName": "...",
    "act1State": "...",
    "act2MidpointState": "...",
    "act3ClimaxState": "..."
  },
  "midpointTwist": "...",
  "openingToEndingCallback": "...",
  "coverSubtitle": "...",
  "heroTitle": "...",
  "sceneBeatSheet": [
    {
      "sceneNumber": 1,
      "act": "ACT_1",
      "sceneTitle": "concise native title (<= 34 chars)",
      "emotionalStart": "anxious_crossroads",
      "emotionalShift": "curious_wonder",
      "causalLinkFromPrevious": "...",
      "assignedFactIds": ["F06_ACTIVE_DASHA", "F01_LAGNA"],
      "loreSpreadType": "NONE",
      "sceneCliffhanger": "bridges directly into scene 2"
    }
  ]
}`;

  const normalizeBiblePayload = (rawObj: unknown): unknown => {
    if (!rawObj || typeof rawObj !== "object") return rawObj;
    const obj = { ...(rawObj as Record<string, unknown>) };
    const fallback = buildDeterministicFallbackStoryBible({
      ledger,
      heroDisplayName: "{{HERO_NAME}}",
      editionPages,
    });
    const rawBeats = Array.isArray(obj.sceneBeatSheet) ? obj.sceneBeatSheet : [];
    const byNum = new Map<number, Record<string, unknown>>();
    rawBeats.forEach((b, idx) => {
      if (b && typeof b === "object") {
        const rec = b as Record<string, unknown>;
        const n = Number(rec.sceneNumber || idx + 1);
        if (n >= 1 && n <= totalScenes) byNum.set(n, rec);
      }
    });

    const validFactSet = new Set(ledger.facts.map((f) => f.factId));
    const coveredFacts = new Set<string>();

    const normalizedBeats = planRows.map((plan, idx) => {
      const fbBeat = fallback.sceneBeatSheet[idx]!;
      const raw = byNum.get(plan.sceneNumber) || {};
      const parsedStart = ComicEmotionSchema.safeParse(raw.emotionalStart);
      const parsedShift = ComicEmotionSchema.safeParse(raw.emotionalShift);
      const filteredFacts = Array.isArray(raw.assignedFactIds)
        ? raw.assignedFactIds.map(String).filter((id) => validFactSet.has(id))
        : [];
      const assignedFactIds = Array.from(new Set([...filteredFacts, ...plan.defaultFacts])).slice(0, 5);
      assignedFactIds.forEach((id) => coveredFacts.add(id));

      return {
        sceneNumber: plan.sceneNumber,
        act: plan.act,
        sceneTitle: typeof raw.sceneTitle === "string" && raw.sceneTitle.trim().length >= 2 ? raw.sceneTitle.trim().slice(0, 88) : fbBeat.sceneTitle,
        emotionalStart: parsedStart.success ? parsedStart.data : plan.defaultStartEmotion,
        emotionalShift: parsedShift.success ? parsedShift.data : plan.defaultShiftEmotion,
        causalLinkFromPrevious:
          typeof raw.causalLinkFromPrevious === "string" && raw.causalLinkFromPrevious.trim().length >= 5
            ? raw.causalLinkFromPrevious.trim().slice(0, 250)
            : fbBeat.causalLinkFromPrevious,
        assignedFactIds,
        loreSpreadType: plan.loreSpreadType,
        sceneCliffhanger:
          typeof raw.sceneCliffhanger === "string" && raw.sceneCliffhanger.trim().length >= 5
            ? raw.sceneCliffhanger.trim().slice(0, 210)
            : fbBeat.sceneCliffhanger,
      };
    });

    // Ensure 100% of ledger factIds appear in at least one scene
    for (const fact of ledger.facts) {
      if (!coveredFacts.has(fact.factId)) {
        normalizedBeats[normalizedBeats.length - 1]!.assignedFactIds.push(fact.factId);
      }
    }

    const motifRaw = (obj.recurringVisualMotif && typeof obj.recurringVisualMotif === "object"
      ? obj.recurringVisualMotif
      : {}) as Record<string, unknown>;

    return {
      logline: typeof obj.logline === "string" && obj.logline.trim().length >= 12 ? obj.logline.trim() : fallback.logline,
      centralDramaticQuestion:
        typeof obj.centralDramaticQuestion === "string" && obj.centralDramaticQuestion.trim().length >= 10
          ? obj.centralDramaticQuestion.trim()
          : fallback.centralDramaticQuestion,
      protagonistCoreTension:
        typeof obj.protagonistCoreTension === "string" && obj.protagonistCoreTension.trim().length >= 10
          ? obj.protagonistCoreTension.trim()
          : fallback.protagonistCoreTension,
      hiddenSuperpower:
        typeof obj.hiddenSuperpower === "string" && obj.hiddenSuperpower.trim().length >= 10
          ? obj.hiddenSuperpower.trim()
          : fallback.hiddenSuperpower,
      cosmicShadowTest:
        typeof obj.cosmicShadowTest === "string" && obj.cosmicShadowTest.trim().length >= 10
          ? obj.cosmicShadowTest.trim()
          : fallback.cosmicShadowTest,
      recurringVisualMotif: {
        symbolName:
          typeof motifRaw.symbolName === "string" && motifRaw.symbolName.trim().length >= 3
            ? motifRaw.symbolName.trim()
            : fallback.recurringVisualMotif.symbolName,
        act1State:
          typeof motifRaw.act1State === "string" && motifRaw.act1State.trim().length >= 5
            ? motifRaw.act1State.trim()
            : fallback.recurringVisualMotif.act1State,
        act2MidpointState:
          typeof motifRaw.act2MidpointState === "string" && motifRaw.act2MidpointState.trim().length >= 5
            ? motifRaw.act2MidpointState.trim()
            : fallback.recurringVisualMotif.act2MidpointState,
        act3ClimaxState:
          typeof motifRaw.act3ClimaxState === "string" && motifRaw.act3ClimaxState.trim().length >= 5
            ? motifRaw.act3ClimaxState.trim()
            : fallback.recurringVisualMotif.act3ClimaxState,
      },
      midpointTwist:
        typeof obj.midpointTwist === "string" && obj.midpointTwist.trim().length >= 12
          ? obj.midpointTwist.trim()
          : fallback.midpointTwist,
      openingToEndingCallback:
        typeof obj.openingToEndingCallback === "string" && obj.openingToEndingCallback.trim().length >= 12
          ? obj.openingToEndingCallback.trim()
          : fallback.openingToEndingCallback,
      coverSubtitle:
        typeof obj.coverSubtitle === "string" && obj.coverSubtitle.trim().length >= 4
          ? obj.coverSubtitle.trim()
          : fallback.coverSubtitle,
      heroTitle:
        typeof obj.heroTitle === "string" && obj.heroTitle.trim().length >= 2
          ? obj.heroTitle.trim()
          : fallback.heroTitle,
      sceneBeatSheet: normalizedBeats,
    };
  };

  const routed = await generateValidatedJsonWithFailover<CinemaStoryBible>({
    schema: CinemaStoryBibleSchema,
    normalizeRaw: normalizeBiblePayload,
    systemInstruction,
    prompt,
    expectedLabel: `CinemaStoryBible (${totalScenes} linked scenes)`,
    lang,
    heroFirstName,
    userPiiProfile: params.userPiiProfile,
    apiKey: params.apiKey,
    geminiClientOverride: params.geminiClientOverride,
    fetchImpl: params.fetchImpl,
    onOutboundAnonymized: params.onOutboundAnonymized,
    fallbackFn: (trace) => ({
      data: buildDeterministicFallbackStoryBible({ ledger, heroDisplayName: heroFirstName, editionPages }),
      providerId: "internal:open-storyboard",
      modelUsed: "open-source:story-bible-7l",
      failoverTrace: [...trace, "internal:open-storyboard:bible_ok"],
    }),
  });

  return {
    ledger,
    bible: sanitizeStoryBibleForLang(routed.data, lang),
    providerId: routed.providerId,
    modelUsed: routed.modelUsed,
    failoverTrace: routed.failoverTrace,
  };
}
