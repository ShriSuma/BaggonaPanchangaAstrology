import { z } from "zod";
import { CosmicInteractionModeSchema, NavagrahaKeySchema } from "./cosmicAstroVisualsEngine";
import { ComicEmotionSchema } from "./emotionActingEngine";

/**
 * Supported edition page lengths: 24-Page High-Density Collector's Edition (default)
 * and 37-Page Deluxe Edition.
 */
export type ComicEditionPages = 24 | 37;
export const DEFAULT_COMIC_EDITION_PAGES: ComicEditionPages = 24;

export function resolveComicEditionPages(requested?: number | null, pageFilter?: number[]): ComicEditionPages {
  if (requested === 37) return 37;
  if (requested === 24) return 24;
  if (Array.isArray(pageFilter) && pageFilter.some((p) => p > 24)) return 37;
  const envVal = typeof process !== "undefined" ? Number(process.env.COMIC_EDITION_PAGES) : NaN;
  if (envVal === 37) return 37;
  if (envVal === 24) return 24;
  return DEFAULT_COMIC_EDITION_PAGES;
}

/**
 * Supported 7 languages for Baggona Collector's Graphic Novel Editions.
 */
export const SupportedComicLanguageSchema = z.enum([
  "kn",
  "hi",
  "en",
  "ta",
  "te",
  "ml",
  "mr",
]);
export type SupportedComicLanguage = z.infer<typeof SupportedComicLanguageSchema>;

export const ComicGenderSchema = z.enum(["male", "female", "other"]);
export type ComicGender = z.infer<typeof ComicGenderSchema>;

export const ComicAgeBracketSchema = z.enum(["child", "youth", "adult", "elder"]);
export type ComicAgeBracket = z.infer<typeof ComicAgeBracketSchema>;

/**
 * Strict Zod contract wrapping the exact, unmodified output of the
 * existing Vedic astrology math engines.
 */
export const HousePlacementSchema = z.object({
  houseNumber: z.number().int().min(1).max(12),
  rashiIndex: z.number().int().min(0).max(11),
  rashiName: z.string().min(1),
  lordName: z.string().min(1),
  occupantPlanets: z.array(z.string()),
});

export const PlanetaryPlacementSchema = z.object({
  name: z.string().min(1),
  localizedName: z.string().min(1),
  degreeInSign: z.number().min(0).max(30),
  absoluteDegree: z.number().min(0).max(360),
  rashiIndex: z.number().int().min(0).max(11),
  rashiName: z.string().min(1),
  nakshatraIndex: z.number().int().min(0).max(26),
  nakshatraName: z.string().min(1),
  nakshatraPada: z.number().int().min(1).max(4),
  house: z.number().int().min(1).max(12),
  isRetrograde: z.boolean(),
  isExalted: z.boolean(),
  isDebilitated: z.boolean(),
});

export const DashaPhaseSchema = z.object({
  planet: z.string().min(1),
  localizedPlanet: z.string().min(1),
  startAge: z.number().min(0),
  endAge: z.number().min(0),
  startDate: z.string(),
  endDate: z.string(),
  theme: z.string().optional(),
});

export const GocharaEffectSchema = z.object({
  planet: z.string().min(1),
  localizedPlanet: z.string().min(1),
  currentRashiIndex: z.number().int().min(0).max(11),
  currentRashiName: z.string().min(1),
  houseFromMoon: z.number().int().min(1).max(12),
  status: z.enum(["favorable", "neutral", "caution"]),
  statusLabel: z.string().min(1),
  effectSummary: z.string().min(1),
});

export const YogaFindingSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  planetsInvolved: z.array(z.string()),
  description: z.string().min(1),
});

export const DoshaFindingSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  severity: z.enum(["critical", "high", "moderate", "mild", "none"]),
  severityLabel: z.string().min(1),
  fearFreeMeaning: z.string().min(1),
  practicalRemedy: z.string().min(1),
});

export const FiveYearForecastEntrySchema = z.object({
  year: z.number().int(),
  yearLabel: z.string().min(1),
  samvatsara: z.string().min(1),
  score: z.number().min(0).max(100),
  theme: z.string().min(1),
  keyOpportunity: z.string().min(1),
  caution: z.string().min(1),
});

export const AstrologyDataJSONSchema = z.object({
  user: z.object({
    name: z.string().min(1),
    rawName: z.string().min(1),
    age: z.number().min(0).max(120),
    gender: ComicGenderSchema,
    language: SupportedComicLanguageSchema,
    birthDate: z.string().min(1),
    birthTime: z.string().min(1),
    birthPlace: z.string().min(1),
    maritalStatus: z.string().optional(),
    childrenStatus: z.string().optional(),
  }),
  kundali: z.object({
    houses: z.array(HousePlacementSchema).length(12),
    planets: z.array(PlanetaryPlacementSchema).min(9),
    lagna: z.string().min(1),
    lagnaIndex: z.number().int().min(0).max(11),
    chandraRashi: z.string().min(1),
    chandraRashiIndex: z.number().int().min(0).max(11),
    nakshatra: z.string().min(1),
    nakshatraIndex: z.number().int().min(0).max(26),
    pada: z.number().int().min(1).max(4),
  }),
  panchanga: z.object({
    tithi: z.string().min(1),
    vara: z.string().min(1),
    yoga: z.string().min(1),
    karana: z.string().min(1),
    hora: z.string().min(1),
    samvatsara: z.string().min(1),
    birthDashaBalance: z.string().min(1),
    elementBalance: z.object({
      fire: z.number().min(0).max(100),
      earth: z.number().min(0).max(100),
      air: z.number().min(0).max(100),
      water: z.number().min(0).max(100),
    }),
  }),
  timing: z.object({
    dashaTimeline: z.object({
      past: z.array(DashaPhaseSchema),
      currentMahadasha: DashaPhaseSchema,
      currentBhukti: DashaPhaseSchema,
      currentAntardasha: DashaPhaseSchema,
    }),
    gochara: z.array(GocharaEffectSchema).min(4),
  }),
  analysis: z.object({
    yogas: z.array(YogaFindingSchema),
    doshas: z.array(DoshaFindingSchema),
    fiveYearForecast: z.array(FiveYearForecastEntrySchema).length(5),
    muhurtha: z.object({
      auspiciousWindows: z.array(z.string()).min(1),
      favorableDays: z.array(z.string()).min(1),
      guidance: z.string().min(1),
    }),
    pilgrimage: z.object({
      primaryKshetra: z.string().min(1),
      secondaryKshetra: z.string().min(1),
      idealSeason: z.string().min(1),
      sankalpaNote: z.string().min(1),
    }),
    yogiPlanet: z.string().min(1),
    avayogiPlanet: z.string().min(1),
    luckyColor: z.string().min(1),
    luckyColorHex: z.string().min(4),
    luckyDirection: z.string().min(1),
    luckyDay: z.string().min(1),
    nakshatraTree: z.string().min(1),
    dailyMantra: z.string().min(1),
  }),
});
export type AstrologyDataJSON = z.infer<typeof AstrologyDataJSONSchema>;

/**
 * Age-bracket & gender-accurate visual specification for Hero, Guruji, and optional family cast.
 */
export const FamilyCastMemberDNASchema = z.object({
  role: z.enum(["father", "mother", "spouse", "child"]),
  visualDescription: z.string().min(10),
  attire: z.string().min(5),
});

export const CharacterDNASchema = z.object({
  ageBracket: ComicAgeBracketSchema,
  ageYears: z.number().min(0).max(120),
  gender: ComicGenderSchema,
  heroTitle: z.string().min(2),
  heroVisualDescription: z.string().min(20),
  wardrobeSpec: z.string().min(10),
  facialFeatures: z.string().min(10),
  gurujiVisualDescription: z.string().min(20),
  familyCast: z.object({
    father: FamilyCastMemberDNASchema.optional(),
    mother: FamilyCastMemberDNASchema.optional(),
    spouse: FamilyCastMemberDNASchema.optional(),
    child: FamilyCastMemberDNASchema.optional(),
  }),
  lockedMasterStylePrompt: z.string().min(30),
  sessionEntropySeed: z.string().min(4),
});
export type CharacterDNA = z.infer<typeof CharacterDNASchema>;

export const ComicLayoutTemplateSchema = z.enum([
  "splash_cover",
  "full_splash_panel",
  "two_panel_duet",
  "three_panel_cinematic",
  "four_panel_grid",
  "five_panel_action",
  "kundali_lore_page",
  "dramatic_reveal_splash",
  "back_cover_upsell",
]);
export type ComicLayoutTemplate = z.infer<typeof ComicLayoutTemplateSchema>;

export const CameraAngleSchema = z.enum([
  "wide-establishing",
  "close-up",
  "over-the-shoulder",
  "dramatic-low-angle",
  "split-screen-reveal",
  "medium-two-shot",
  "birds-eye-cosmic",
]);
export type CameraAngle = z.infer<typeof CameraAngleSchema>;

export const StoryBeatSchema = z.enum([
  "hook",
  "question",
  "twist",
  "vulnerability",
  "revelation",
  "parable",
  "resolution",
  "cliffhanger",
]);
export type StoryBeat = z.infer<typeof StoryBeatSchema>;

export const FeaturedSubjectSchema = z.enum([
  "hero",
  "guruji",
  "hero_childhood",
  "hero_youth",
  "family_member",
  "symbolic_parable",
  "living_graha",
]);
export type FeaturedSubject = z.infer<typeof FeaturedSubjectSchema>;

export const SubjectLayoutSchema = z.enum([
  "hero_left_guruji_right",
  "guruji_left_hero_right",
  "hero_center",
  "guruji_center",
  "symbolic_no_character",
]);
export type SubjectLayout = z.infer<typeof SubjectLayoutSchema>;

export const CameraShotSchema = z.enum([
  "extreme_closeup_eyes",
  "closeup_face",
  "medium_dialogue",
  "over_the_shoulder",
  "wide_establishing",
  "dramatic_low_angle",
  "birds_eye_cosmic",
  "split_screen_duality",
]);
export type CameraShot = z.infer<typeof CameraShotSchema>;

export const AstroVisualsSchema = z.object({
  hasCosmicManifestation: z.boolean(),
  activeGrahas: z.array(NavagrahaKeySchema),
  interactionMode: CosmicInteractionModeSchema.nullable(),
  lifeImpactVisual: z.string().nullable(),
});
export type AstroVisuals = z.infer<typeof AstroVisualsSchema>;

export const ComicDialogueBubbleSchema = z.object({
  speaker: z.string().min(1),
  speakerRole: z.enum(["hero", "guruji", "family", "other"]),
  text: z.string().min(2).max(210),
  bubbleType: z.enum(["speech", "thought", "shout"]),
  isInternalThought: z.boolean().optional(),
  position: z.enum(["top-left", "top-right", "top-center", "bottom-left", "bottom-right"]),
  tailDirection: z.enum(["down-left", "down-right", "down-center"]),
});
export type ComicDialogueBubble = z.infer<typeof ComicDialogueBubbleSchema>;

export const ComicPanelSchema = z.object({
  panelId: z.string().min(1),
  panelIndex: z.number().int().min(0),
  storyBeat: StoryBeatSchema.default("hook"),
  featuredSubjects: z.array(FeaturedSubjectSchema).min(1).default(["hero", "guruji"]),
  subjectLayout: SubjectLayoutSchema.default("hero_left_guruji_right"),
  heroEmotion: ComicEmotionSchema.nullable().default("curious_wonder"),
  gurujiEmotion: ComicEmotionSchema.nullable().default(null),
  astroVisuals: AstroVisualsSchema.default({
    hasCosmicManifestation: false,
    activeGrahas: [],
    interactionMode: null,
    lifeImpactVisual: null,
  }),
  cameraShot: CameraShotSchema.default("medium_dialogue"),
  cameraAngle: CameraAngleSchema,
  settingEnvironment: z.string().min(3).default("Golden sunlit ancient coastal temple courtyard"),
  physicalAction: z.string().min(3).default("Hero engaging earnestly in dynamic dramatic posture"),
  lightingMood: z.string().min(3).default("Warm golden-hour Indian graphic novel chiaroscuro"),
  visualPrompt: z.string().min(25),
  artImageDataUrl: z.string().optional(),
  narrationBox: z
    .object({
      text: z.string().min(2).max(230),
      position: z.enum(["top", "bottom"]),
    })
    .optional(),
  dialogues: z.array(ComicDialogueBubbleSchema).max(3),
  sfxText: z.string().max(40).optional(),
});
export type ComicPanel = z.infer<typeof ComicPanelSchema>;

export const LoreVisualSchema = z.object({
  kind: z.enum([
    "rashi_kundali",
    "dasha_timeline",
    "dosha_shield",
    "five_year_forecast",
    "element_panchanga",
  ]),
  title: z.string().min(2),
  subtitle: z.string().min(2),
  footnote: z.string().optional(),
});
export type LoreVisual = z.infer<typeof LoreVisualSchema>;

export const ComicBookPageSchema = z.object({
  pageNumber: z.number().int().min(1).max(37),
  chapterNumber: z.number().int().min(1).max(18).optional(),
  chapterTitle: z.string().optional(),
  actLabel: z.string().optional(),
  isFlashback: z.boolean().optional(),
  layoutTemplate: ComicLayoutTemplateSchema,
  panels: z.array(ComicPanelSchema),
  loreVisual: LoreVisualSchema.optional(),
  familyTeaserRibbon: z.string().optional(),
  pageTurnHook: z.string().optional(),
  coverMetadata: z
    .object({
      masthead: z.string().min(1),
      issueTag: z
        .string()
        .min(2)
        .regex(/^#[\d೦-೯०-९௦-௯౦-౯൦-൯]+$/, "Cover issue tag must include localized digits after #"),
      collectorSeal: z.string().min(1),
      heroName: z.string().min(1),
      heroAlias: z.string().optional(),
      exclusivityRibbon: z.string().optional(),
      heroTitle: z.string().min(1),
      lagnaBadge: z.string().min(1),
      rashiBadge: z.string().min(1),
      nakshatraBadge: z.string().min(1),
      languageLabel: z.string().min(1),
    })
    .optional(),
  backCoverMetadata: z
    .object({
      yogiShieldTitle: z.string().min(1),
      yogiPlanet: z.string().min(1),
      luckyColor: z.string().min(1),
      luckyColorHex: z.string().min(4),
      luckyDirection: z.string().min(1),
      luckyDay: z.string().min(1),
      nakshatraTree: z.string().min(1),
      dailyMantra: z.string().min(1),
      familyUpsellHeadline: z.string().min(1),
      familyUpsellBody: z.string().min(1),
      familyBundleOffer: z.string().min(1),
      qrTargetUrl: z.string().url(),
      qrDataUrl: z.string().optional(),
    })
    .optional(),
});
export type ComicBookPage = z.infer<typeof ComicBookPageSchema>;

export const ComicBookScriptSchema = z.object({
  scriptId: z.string().min(1),
  sessionEntropySeed: z.string().min(4),
  language: SupportedComicLanguageSchema,
  editionPages: z.union([z.literal(24), z.literal(37)]).optional(),
  issueNumber: z
    .string()
    .min(2)
    .regex(/^#[\d೦-೯०-९௦-௯౦-౯൦-൯]+$/, "Cover issue number must include localized digits after #"),
  seriesTitle: z.string().min(1),
  subtitle: z.string().min(1),
  collectorBadge: z.string().min(1),
  heroName: z.string().min(1),
  heroAlias: z.string().optional(),
  heroTitle: z.string().min(1),
  characterDNA: CharacterDNASchema,
  pages: z
    .array(ComicBookPageSchema)
    .refine((arr) => arr.length === 24 || arr.length === 37, {
      message: "Comic book script must contain 24 (High-Density Collector) or 37 (Deluxe) pages.",
    }),
});
export type ComicBookScript = z.infer<typeof ComicBookScriptSchema>;

/**
 * Schema for each LLM storyboard batch before assembly into the 37-page script.
 */
const optStr = (schema: z.ZodString) => schema.nullish().transform((v) => v ?? undefined);
const optBool = z.boolean().nullish().transform((v) => v ?? undefined);
const optStrArr = z.array(z.string()).nullish().transform((v) => v ?? undefined);

export const StoryboardChapterBatchItemSchema = z.object({
  chapterNumber: z.coerce.number().int().min(1).max(18),
  chapterTitle: z.string().min(1).max(120),
  actLabel: z.string().min(1).max(80),
  // PAGE A (Discovery & Twist) — strictly distinct from Page B
  heroQuestionPageA: z.string().min(3).max(360),
  revelationCaptionPageA: z.string().min(3).max(360),
  revelationDialoguePageA: z.string().min(3).max(360),
  heroTwistReactionPageA: z.string().min(2).max(360),
  pageABridgeCaption: z.string().min(2).max(360),
  // PAGE B (Deepening, Parable, Practical Action & True Next-Chapter Hook)
  followUpQuestionPageB: z.string().min(3).max(360),
  parableTitlePageB: z.string().min(2).max(160),
  parableNarrationPageB: z.string().min(3).max(360),
  parableDialoguePageB: z.string().min(3).max(360),
  actionStepCaptionPageB: z.string().min(3).max(360),
  actionStepDialoguePageB: z.string().min(3).max(360),
  empoweredTakeawayPageB: z.string().min(2).max(360),
  nextChapterHookPageB: z.string().min(2).max(360),
  climaxSfx: optStr(z.string().max(48)),
  familyTeaserRibbon: optStr(z.string().max(240)),
  visualScenes: z.array(
    z.object({
      storyBeat: optStr(z.string()),
      cameraAngle: optStr(z.string()),
      cameraShot: optStr(z.string()),
      subjectLayout: optStr(z.string()),
      featuredSubjects: optStrArr,
      heroEmotion: z.string().nullable().optional(),
      gurujiEmotion: z.string().nullable().optional(),
      settingEnvironment: optStr(z.string()),
      physicalAction: optStr(z.string()),
      lightingMood: optStr(z.string()),
      astroVisuals: z
        .object({
          hasCosmicManifestation: optBool,
          activeGrahas: optStrArr,
          interactionMode: z.string().nullable().optional(),
          lifeImpactVisual: z.string().nullable().optional(),
        })
        .nullish()
        .transform((v) => v ?? undefined),
      visualPrompt: z.string().min(8),
    })
  ).min(1).max(12),
});

export const StoryboardBatchResponseSchema = z.object({
  coverSubtitle: optStr(z.string()),
  heroTitle: optStr(z.string()),
  backCoverUpsellHeadline: optStr(z.string()),
  backCoverUpsellBody: optStr(z.string()),
  backCoverBundleOffer: optStr(z.string()),
  chapters: z.array(StoryboardChapterBatchItemSchema).min(1),
});
export type StoryboardBatchResponse = z.infer<typeof StoryboardBatchResponseSchema>;

export const ComicStreamStageSchema = z.enum([
  "astrology",
  "story_bible",
  "screenplay",
  "avatar",
  "storyboard",
  "inking",
  "binding",
  "packaging",
  "complete",
  "error",
]);
export type ComicStreamStage = z.infer<typeof ComicStreamStageSchema>;
