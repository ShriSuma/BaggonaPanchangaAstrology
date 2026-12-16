/**
 * Core types for the Baggona Panchanga Hybrid Comic Book & Storyboard Engine.
 *
 * Combines:
 *  - `inkjs` (MIT) interactive branching narrative compiler & engine
 *  - `tracery-grammar` (Apache-2.0 / ISC) seeded procedural story-grammar hooks
 *  - `comicgen` (MIT) 50+ age/gender-matched modular SVG avatar system
 *  - `jbilcke-hf/ai-comic-factory` (Apache-2.0) multi-panel grid layouts
 *  - `react-pageflip` (MIT) interactive comic-book page viewer
 */

export type ComicLanguage = "kn" | "hi" | "mr" | "te" | "ta" | "ml" | "en";

/** 10-bracket age classification aligned with baggona-astrology-master protocol. */
export type ComicAgeBracket =
  | "infant"
  | "early_child"
  | "tween"
  | "adolescent"
  | "young_adult"
  | "late_20s"
  | "early_30s"
  | "late_30s"
  | "midlife"
  | "senior";

/** Curated astrology & storytelling cast archetypes rendered via `comicgen` SVG layers. */
export type ComicCastId =
  | "pandit"
  | "devi"
  | "priya"
  | "aryan"
  | "ava"
  | "yuva"
  | "boy"
  | "girl"
  | "teenBoy"
  | "teenGirl"
  | "adultMan"
  | "adultWoman"
  | "elderMan"
  | "elderWoman";

export type ComicHeadStyle =
  | "oldman"
  | "oldmanwithglasses"
  | "turban"
  | "spikes"
  | "brettbeard"
  | "egyptiangoatee"
  | "englishmoustache"
  | "fullgoatee"
  | "paintersmoustache"
  | "smallgoatee"
  | "bindi"
  | "hairband"
  | "densehairwithband"
  | "messyponytail"
  | "wavy"
  | "densehair"
  | "highbun"
  | "shorthair"
  | "oldladywithglasses"
  | "mediumhair"
  | "mediumhairwithglasses"
  | "topknotbun"
  | "bald"
  | "densedreads"
  | "mediumdreads";

export type ComicAttireStyle = "formal" | "saree" | "fullsleeveshirt" | "casualtee";

export type ComicSuperheroArchetype =
  | "baby_boy"
  | "baby_girl"
  | "toddler_boy"
  | "toddler_girl"
  | "kid_boy"
  | "kid_girl"
  | "teen_boy"
  | "teen_girl"
  | "gents_hero"
  | "lady_hero"
  | "senior_man_hero"
  | "senior_woman_hero";

export type ComicEmblemSymbol = "chakra" | "star" | "sun" | "lotus" | "lightning" | "crown";

/** Deterministic personalized avatar descriptor (yields 200+ strict age/gender superhero avatars). */
export interface ComicAvatarProfile {
  avatarId: string;
  /** Deterministic ID from the 30 Studio-Manga Avatara roster (ava_01..ava_30). */
  avatara30Id?: string;
  /** Expanded 120-character ID (>= 10 per AgeGroup x Gender with unique comicgen DNA & styling). */
  avatara120Id?: string;
  /** Explicit portrait directory override when mapped to extra age/costume studio-manga sheets. */
  portraitDir?: string;
  hasPrebakedBackdropOverride?: boolean;
  /** Subtle costume/aura accent hue rotation (-24..+24 deg) keeping natural skin tones intact. */
  visualHueDeg?: number;
  cast: ComicCastId;
  archetype: ComicSuperheroArchetype;
  variantIdx: number;
  capeColor: string;
  emblemSymbol: ComicEmblemSymbol;
  headStyle?: ComicHeadStyle;
  attireStyle?: ComicAttireStyle;
  shirtColor: string;
  accentColor: string;
  skinColor: string;
  ageBracket: ComicAgeBracket;
  gender: "Male" | "Female";
  personaLabel: string;
}

/** Expressive emotions supported across the Panchanga comic cast. */
export type ComicEmotion =
  | "happy"
  | "smile"
  | "curious"
  | "thinking"
  | "surprised"
  | "shocked"
  | "worried"
  | "sad"
  | "angry"
  | "excited"
  | "blush"
  | "neutral"
  | "wink";

/** Body & gesture poses supported across the Panchanga comic cast. */
export type ComicPose =
  | "explaining"
  | "handsfolded"
  | "holdingbook"
  | "pointingup"
  | "pointingright"
  | "thinking"
  | "thumbsup"
  | "super"
  | "shrug"
  | "sitting"
  | "normal";

/** Backdrop themes matching Vedic astrology & Panchanga storytelling moods. */
export type ComicSceneTheme =
  | "dawn-temple"
  | "nakshatra-night"
  | "golden-gurukula"
  | "karmic-storm"
  | "auspicious-sun";

/**
 * Multi-panel comic grid layouts adapted from `jbilcke-hf/ai-comic-factory`
 * (Apache License 2.0).
 */
export type ComicLayoutId =
  | "spread-2"
  | "spread-3"
  | "grid-2x2"
  | "hero-top-3"
  | "wide-finale-3"
  | "asymmetric-4"
  | "story-6";

export type ComicBubbleType = "speech" | "thought" | "shout";

export type ComicFocusTheme = "career" | "family" | "spiritual";

export interface ComicCharacterSlot {
  cast: ComicCastId;
  emotion: ComicEmotion;
  pose: ComicPose;
  /** Explicit Superhero Archetype rendering mode (strict Age x Gender comic-ink art). */
  superhero?: {
    archetype: ComicSuperheroArchetype;
    avatara30Id?: string;
    avatara120Id?: string;
    portraitDir?: string;
    hasPrebakedBackdropOverride?: boolean;
    visualHueDeg?: number;
    variantIdx?: number;
    capeColor?: string;
    emblemSymbol?: ComicEmblemSymbol;
    animated?: boolean;
    isMentor?: boolean;
  };
  /** Optional explicit avatar head override (from 50+ avatar pool). */
  headStyle?: ComicHeadStyle;
  /** Optional explicit attire override (`formal` | `saree` | `fullsleeveshirt` | `casualtee`). */
  attireStyle?: ComicAttireStyle;
  /** Optional custom kurta/shirt/saree primary color (hex). */
  shirtColor?: string;
  /** Optional custom accent/saree-border/pant color (hex). */
  accentColor?: string;
  /** Optional custom skin tone hex (e.g. "#e6b89c", "#d9a07e"). */
  skinColor?: string;
  /** Flip horizontally so two characters can face each other. */
  mirror?: boolean;
  /** Optional scale multiplier inside panel (default 1). */
  scale?: number;
}

export interface ComicSpeechBubble {
  text: string;
  speaker?: string;
  type?: ComicBubbleType;
  /** Which side the speech tail points toward. */
  tailSide?: "left" | "right" | "center";
}

export type ComicNavarasa =
  | "shringara"
  | "hasya"
  | "karuna"
  | "raudra"
  | "veera"
  | "bhayanaka"
  | "bibhatsa"
  | "adbhuta"
  | "shanta";

export type ComicActionScene =
  | "running"
  | "eating"
  | "crying"
  | "surprised"
  | "laughing"
  | "fighting"
  | "shielding"
  | "studying"
  | "praying"
  | "blessing";

export type ComicDivineCompanion =
  | "krishna"
  | "hanuman"
  | "ganesha"
  | "saraswati"
  | "lakshmi"
  | "shiva"
  | "rama"
  | "durga"
  | "surya";

export type ComicVisualRenderMode = "rasa-action" | "portrait" | "divine-guardian";

export type ComicVisualMood =
  | "good"
  | "bad"
  | "surprise"
  | "emotional"
  | "celebrating"
  | "holding"
  | "hidden-truth"
  | "married"
  | "child"
  | "wisdom"
  | "action";

export type ComicHeldProp =
  | "grantha-scroll"
  | "deepa-lamp"
  | "chakra-compass"
  | "dharma-shield"
  | "lotus-kalasha";

export type ComicSceneMode =
  | "solo-hero"
  | "solo-pandit"
  | "dual-pandit"
  | "married-couple"
  | "parent-child";

export interface ComicPanelSpec {
  id: string;
  /** Narration caption displayed at top or bottom of panel. */
  caption?: string;
  captionPosition?: "top" | "bottom";
  /** Primary dialogue or thought bubble rendered in crisp Indic/Latin typography. */
  bubble?: ComicSpeechBubble;
  /** Optional second character reply bubble for 2-character scenes. */
  secondaryBubble?: ComicSpeechBubble;
  /** Scene atmospheric backdrop. */
  scene: ComicSceneTheme;
  /** Primary foreground character. */
  leadCharacter: ComicCharacterSlot;
  /** Optional companion character (e.g. Pandit + Seeker conversation). */
  companionCharacter?: ComicCharacterSlot;
  /** Optional comic burst badge (e.g. "✨ ಗುರು ಬಲ!", "⚡ ಶನಿ ಗೋಚರ"). */
  sfxBadge?: string;
  /** Layout presentation mode: classic portrait-below card vs wide horizontal graphic novel frame. */
  layoutVariant?: "classic" | "wide";
  /** Optional chapter domain pill (e.g. "Father & Pitru", "Yogas", "Asthi"). */
  domainTag?: string;
  /** Expressive visual mood driving distinct facial expressions, color atmosphere & animation. */
  visualMood?: ComicVisualMood;
  /** Sacred object visibly held by the character during prophecy, remedy, or milestone panels. */
  heldProp?: ComicHeldProp;
  /** Localized short inner-truth label shown during "hidden-truth" aura reveal scenes. */
  hiddenTruthLabel?: string;
  /** Special chapter composition mode (e.g. Married Couple in Ch 8, Parent+Child in Ch 9). */
  sceneMode?: ComicSceneMode;
  /** Explicit Avatara30 ID for companion spouse in Married Couple panels. */
  partnerAvataraId?: string;
  /** Explicit Avatara30 ID for transparent child sprite in Parent+Child panels. */
  childAvataraId?: string;
  /** Camera framing & crop variant so consecutive panels never look like the same repeated pose. */
  shotVariant?: "wide" | "closeup" | "pan-left" | "pan-right" | "flip" | "hero-low";
  /** Dynamic stage entrance & continuous motion style. */
  motionVariant?: "slide-left" | "slide-right" | "zoom-in" | "hero-dash" | "float" | "shake" | "pop";
  /** One of the classical 9 Navarasas driving visual emotion, expression, lighting & animation. */
  navarasa?: ComicNavarasa;
  /** Localized badge pill naming the Rasa/emotion shown in this panel (e.g. "✨ ಅದ್ಭುತ"). */
  navarasaLabel?: string;
  /** Distinct human life action illustration: running, eating, crying, surprised, fighting, praying, studying. */
  actionPose?: ComicActionScene;
  /** Simple divine god guardian motif accompanying the scene (Krishna, Hanuman, Ganesha, Saraswati, etc.). */
  divineCompanion?: ComicDivineCompanion;
  /** Forces visual renderer diversity so pages never repeat the same static image. */
  visualRenderMode?: ComicVisualRenderMode;
}

export interface PanchangaAngaSummary {
  tithi: string;
  vara: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  samvatsara?: string;
  hora?: string;
  birthDashaBalance?: string;
}

export interface GocharaTransitEntry {
  planet: string;
  rashiLabel: string;
  houseFromMoon: number;
  status: "favorable" | "neutral" | "caution";
  statusLabel?: string;
  plainMeaning?: string;
}

export interface LifeMilestoneEntry {
  eraTitle: string;
  ageRange: string;
  dashaLord: string;
  theme: string;
  humanMeaning?: string;
  isCurrent?: boolean;
}

export interface ComicGenerationProgress {
  progress: number;
  stage: string;
  detail?: string;
  phase: "astro" | "storyboard" | "comic" | "pdf" | "done";
}

/** Page-matched astronomical & predictive SVG diagram bound to each comic page. */
export type ComicPageDiagramSpec =
  | {
      kind: "rashi-chart";
      title: string;
      subtitle: string;
      lagnaRashiIndex: number;
      moonRashiIndex: number;
      planets: Array<{ shortLabel: string; rashiIndex: number; isRetrograde?: boolean }>;
      plainGuide?: string;
    }
  | {
      kind: "life-timeline";
      title: string;
      subtitle: string;
      birthAgeLabel: string;
      todayAgeLabel: string;
      horizonLabel: string;
      horizonMeaning?: string;
      timelineGuide?: string;
      transitHeaderNote?: string;
      milestones: LifeMilestoneEntry[];
      gochara: GocharaTransitEntry[];
    }
  | {
      kind: "dasha-compass";
      title: string;
      subtitle: string;
      seasonAnalogyNote?: string;
      mahadashaLabel: string;
      mahaMeaning?: string;
      bhuktiLabel: string;
      bhuktiMeaning?: string;
      pratyantardashaLabel?: string;
      pratyantaraMeaning?: string;
      untilDate: string;
      elements: { fire: number; earth: number; air: number; water: number };
      elementMeanings?: { fire: string; earth: string; air: string; water: string };
    }
  | {
      kind: "five-year-wave";
      title: string;
      subtitle: string;
      legendNote?: string;
      points: Array<{ year: number; score: number; headline: string }>;
    }
  | {
      kind: "dosha-shield";
      title: string;
      subtitle: string;
      reassuranceNote?: string;
      activeDoshas: Array<{ label: string; severity: string; action: string }>;
      strengthLabel: string;
    }
  | {
      kind: "power-seal";
      title: string;
      subtitle: string;
      yogiPlanet: string;
      powerColor: string;
      powerColorHex: string;
      direction: string;
      auspiciousDay: string;
      mantraLine: string;
    };

export interface ComicPageSpec {
  id: string;
  pageNumber: number;
  chapterTitle?: string;
  actBadge?: string;
  chronicleChapterNumber?: number;
  totalChapters?: number;
  layout: ComicLayoutId;
  panels: ComicPanelSpec[];
  /** Quick-reference astronomical anchors displayed cleanly on graphic-novel pages. */
  astroFacts?: Array<{ label: string; value: string }>;
  /** Chapter key practical takeaway anchored neatly inside the bottom sheet margin. */
  practicalTakeaway?: string;
  /** Visual astronomical diagram matching the story on this specific page. */
  diagram?: ComicPageDiagramSpec;
}

export interface ComicChoiceOption {
  id: ComicFocusTheme;
  label: string;
  icon: string;
}

export interface ComicAuthorPersona {
  id: string;
  name: string;
  title: string;
  styleLabel: string;
}

export interface ComicYogaDetail {
  id: string;
  name: string;
  planetsSummary: string;
  lifeMeaning: string;
}

export interface ComicDoshaDetail {
  id: string;
  name: string;
  severityLabel: string;
  technicalReason: string;
  lifeImpact: string;
  practicalRemedy: string;
}

export interface ComicPreNarrationPrologue {
  editionNumber: number;
  categoryLabel: string;
  author: ComicAuthorPersona;
  superheroName: string;
  superheroOriginReason: string;
  prologueGreeting: string;
  storyThemeOverview: string;
  positiveLeadHeading: string;
  positivePoints: string[];
  negativeLeadHeading: string;
  negativePoints: string[];
  specificYogasHeading: string;
  specificYogas: ComicYogaDetail[];
  noMajorYogaFallbackNote?: string;
  specificDoshasHeading: string;
  specificDoshas: ComicDoshaDetail[];
  clearedDoshasSummary: string;
  enterComicCta: string;
}

export interface ComicHeroMonitorReport {
  passed: boolean;
  accuracyPct: number;
  goodPoints: string[];
  cautionsChecked: string[];
  externalParamsMissing: string[];
  crossPanelDuplicates: number;
  crossUserOverlapCount: number;
  skippedChaptersCount: number;
  keptChaptersCount: number;
  enginePlugins: string[];
  summaryHeadline: string;
}

export interface ComicBookSpec {
  id: string;
  title: string;
  subtitle?: string;
  brandName?: string;
  heroTitle?: string;
  heroOriginReason?: string;
  authorProfile?: ComicAuthorPersona;
  narrationPrologue?: ComicPreNarrationPrologue;
  coverCatchphrase?: string;
  comicIssueNumber?: string;
  ownershipTitle?: string;
  ownershipMessage?: string;
  headerBannerTitle?: string;
  narrativeLensLabel?: string;
  narrativeSeed?: number;
  seekerName?: string;
  ageYears?: number;
  ageBracket?: ComicAgeBracket;
  gender?: "Male" | "Female";
  rashiLabel?: string;
  nakshatraLabel?: string;
  lagnaLabel?: string;
  panchangaAngas?: PanchangaAngaSummary;
  avatarProfile?: ComicAvatarProfile;
  activeFocus?: ComicFocusTheme;
  focusChoices?: ComicChoiceOption[];
  language: ComicLanguage;
  storyboardMeta?: {
    mathEngineCount: number;
    source: "gemini-3.5-flash-lite" | "procedural-storyboard";
    heroArcMotto: string;
    obstacleCount: number;
    victoryYear: string;
    openSourcePlugins?: string[];
    authorPoolSize?: number;
    avatarPoolSize?: number;
    skippedChaptersCount?: number;
    keptChaptersCount?: number;
    monitorReport?: ComicHeroMonitorReport;
    validationReport?: {
      passed: boolean;
      totalChecks: number;
      repairedCount: number;
      issues?: string[];
      badgeLabel: string;
    };
  };
  pages: ComicPageSpec[];
}
