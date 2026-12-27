import type { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { pick7, type SevenLang } from "../../services/sampoornaMaster25Locale7L";
import { sanitizeIndicString } from "../localizationGuard";
import { generateOpenSourceStoryboardBatch } from "../providers/openStudioStoryboardFallback";
import { generateValidatedJsonWithFailover, type StoryProviderId } from "../providers/storyRouter";
import {
  type AstrologyDataJSON,
  type StoryboardBatchResponse,
  type SupportedComicLanguage,
} from "../schemas";
import type { UserPiiProfile } from "../security/piiScrubber";
import {
  CinemaActLabelSchema,
  COMPACT_24_SCENE_INDICES,
  resolveCinemaDirectingTone,
  type AstrologyFactLedger,
  type CinemaStoryBible,
  type SceneBeatEntry,
} from "./storyBibleEngine";
import { validateAndRepairHeroName } from "../localizationGuard";
import { sanitizeFearMongeringText } from "../../astrology/sacredTables7L";

export const ScreenplayPanelDirectionSchema = z.object({
  storyBeat: z.string().optional(),
  cameraShot: z.string().optional(),
  cameraAngle: z.string().optional(),
  subjectLayout: z.string().optional(),
  featuredSubjects: z.array(z.string()).optional(),
  heroEmotion: z.string().nullable().optional(),
  gurujiEmotion: z.string().nullable().optional(),
  settingEnvironment: z.string().optional(),
  physicalAction: z.string().optional(),
  lightingMood: z.string().optional(),
  astroVisuals: z
    .object({
      hasCosmicManifestation: z.boolean().optional(),
      activeGrahas: z.array(z.string()).optional(),
      interactionMode: z.string().nullable().optional(),
      lifeImpactVisual: z.string().nullable().optional(),
    })
    .optional(),
  visualPrompt: z.string().min(8),
});
export type ScreenplayPanelDirection = z.infer<typeof ScreenplayPanelDirectionSchema>;

export const ScreenplaySceneSchema = z.object({
  sceneNumber: z.number().int().min(1).max(18),
  act: CinemaActLabelSchema,
  sceneTitle: z.string().min(2).max(90),
  actBannerLabel: z.string().min(2).max(70),
  slugline: z.string().min(3).max(140).optional(),
  motifAppearance: z.string().max(220).optional(),
  factIdsUsed: z.array(z.string()).min(1),
  pageA: z.object({
    openingNarration: z.string().min(4).max(440),
    heroOpeningLine: z.string().min(4).max(380),
    gurujiRevelationLine: z.string().min(4).max(380),
    twistReactionLine: z.string().min(4).max(380),
    bridgeCaption: z.string().min(4).max(440),
  }),
  pageB: z.object({
    deepeningLine: z.string().min(4).max(380),
    parableTitle: z.string().min(3).max(120),
    parableNarration: z.string().min(4).max(440),
    gurujiParableDialogue: z.string().min(4).max(380),
    actionStepNarration: z.string().min(4).max(440),
    gurujiActionDialogue: z.string().min(4).max(380),
    closingTakeawayLine: z.string().min(4).max(380),
    sceneCliffhanger: z.string().min(4).max(380),
  }),
  climaxSfx: z.string().max(48).optional(),
  familyTeaserRibbon: z.string().max(240).optional(),
  directingPanels: z.array(ScreenplayPanelDirectionSchema).min(2).max(8),
});
export type ScreenplayScene = z.infer<typeof ScreenplaySceneSchema>;

export const ScreenplayActPassResponseSchema = z.object({
  backCoverUpsellHeadline: z.string().optional(),
  backCoverUpsellBody: z.string().optional(),
  backCoverBundleOffer: z.string().optional(),
  scenes: z.array(ScreenplaySceneSchema).min(1),
});
export type ScreenplayActPassResponse = z.infer<typeof ScreenplayActPassResponseSchema>;

export const FeatureScreenplayJSONSchema = z.object({
  logline: z.string(),
  centralDramaticQuestion: z.string(),
  recurringVisualMotif: z.object({
    symbolName: z.string(),
    act1State: z.string(),
    act2MidpointState: z.string(),
    act3ClimaxState: z.string(),
  }),
  backCoverUpsellHeadline: z.string().optional(),
  backCoverUpsellBody: z.string().optional(),
  backCoverBundleOffer: z.string().optional(),
  scenes: z.array(ScreenplaySceneSchema).min(11).max(18),
  providersUsed: z.array(z.string()),
});
export type FeatureScreenplayJSON = z.infer<typeof FeatureScreenplayJSONSchema>;

const LANG_FULL_LABEL: Record<SevenLang, string> = {
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
  mr: "Marathi (मराठी)",
  ta: "Tamil (தமிழ்)",
  te: "Telugu (తెలుగు)",
  ml: "Malayalam (മലയാളം)",
  en: "English",
};

const ACT_BANNER_DEFAULTS_7L: Record<SevenLang, { act1: string; act2: string; act3: string }> = {
  kn: {
    act1: "ಭಾಗ ೧ • ಕವಲುದಾರಿ",
    act2: "ಭಾಗ ೨ • ಅಗ್ನಿಪರೀಕ್ಷೆ",
    act3: "ಭಾಗ ೩ • ಶಿಖರೋದಯ",
  },
  hi: {
    act1: "अंक १ • दोराहा",
    act2: "अंक २ • महामोड़",
    act3: "अंक ३ • स्वर्ण उदय",
  },
  mr: {
    act1: "अंक १ • तिठा",
    act2: "अंक २ • कसोटी व वळण",
    act3: "अंक ३ • सुवर्ण उदय",
  },
  ta: {
    act1: "பாகம் 1 • திருப்புமுனை",
    act2: "பாகம் 2 • சோதனைப் பயணம்",
    act3: "பாகம் 3 • பொற்கால உதயம்",
  },
  te: {
    act1: "అంకం 1 • కూడలి",
    act2: "అంకం 2 • మహామలుపు",
    act3: "అంకం 3 • స్వర్ణోదయం",
  },
  ml: {
    act1: "ഭാഗം 1 • വഴിത്തിരിവ്",
    act2: "ഭാഗം 2 • അഗ്നിപരീക്ഷ",
    act3: "ഭാഗം 3 • സ്വർണ്ണോദയം",
  },
  en: {
    act1: "ACT I • CROSSROADS",
    act2: "ACT II • CRUCIBLE",
    act3: "ACT III • THE RISE",
  },
};

/**
 * Phase 3 Exact Screenplay Director System Prompt (embedded faithfully across all 3 Act passes).
 */
export function buildScreenplayDirectorSystemPrompt(params: {
  actName: string;
  targetLanguage: SupportedComicLanguage;
  age: number;
  gender: string;
  editionPages?: 24 | 37;
}): string {
  const targetLangName = LANG_FULL_LABEL[params.targetLanguage];
  const editionPages = params.editionPages ?? 37;
  const tone = resolveCinemaDirectingTone(params.age, params.gender);

  return `You are an acclaimed Indian cinema screenwriter and visionary film director (blending the emotional depth of classic Indian cinema, the mythological grandeur of Amar Chitra Katha, and the razor-sharp pacing of Studio Ghibli / Nolan / top Anime).
You are writing ${params.actName} of a continuous ${editionPages}-page feature-film graphic novel natively in ${targetLangName} (Kannada, Hindi, English, Tamil, Telugu, Malayalam, or Marathi).

SCREENWRITING & DIRECTING LAWS (STRICT):
1. ZERO TEXTBOOK LECTURES & ZERO REPETITIVE Q&A:
   - Never open scenes with robotic prompts like "Guruji, tell me about my health/career?" followed by a generic moral.
   - Write LIVING SCENES: start mid-moment, use sensory details, dramatic pauses, subtext, surprise interruptions, and real emotional stakes.
   - Page A and Page B of every 2-page scene MUST be one continuous forward-moving sequence—NEVER repeat a single question, explanation, or beat from Page A on Page B.
2. 100% MATHEMATICAL ASTROLOGY LOCK:
   - You MUST weave every assigned \`factId\` from the AstrologyFactLedger accurately into dialogue, narration, or visual drama.
   - Never change any planet sign, house, Dasha date, Yoga name, Dosha name, or 5-year percentage score.
3. CINEMA DIALOGUE ECONOMY (BUILT FOR COMIC BUBBLES):
   - Every spoken line must hit like movie dialogue: emotional, rhythmic, vivid, and strictly 10–18 words MAX per bubble (natural native ${targetLangName} idiom—ZERO stiff English translation tone, ZERO raw English leakage in non-English languages).
   - Narration captions: poetic, cinematic voiceover (12–20 words MAX)—used sparingly to heighten mood, transitions, and chapter cliffhangers.
4. SHOW, DON'T TELL (DIRECTOR'S CAMERA & LIVING NAVAGRAHA):
   - Direct every single panel like a film frame: exact camera shot, exact speaker presence (NEVER put a speaker's bubble in a panel where that speaker is absent), exact emotional micro-expression matching the dialogue polarity, and exact living animated Navagraha VFX showing *how* the mathematically active planet is shaping that scene.
5. EMOTIONAL ROLLERCOASTER & CALLBACKS:
   - Honor the CinemaStoryBible's \`recurringVisualMotif\` and \`centralDramaticQuestion\`.
   - Every scene MUST end with a compelling dramatic cliffhanger explicitly bridging into the exact next scene's title/conflict.

6. ZERO UNEXPLAINED JARGON & MANDATORY TOMORROW-MORNING HABIT:
   - Whenever any astrological concept appears (such as an active Yoga, Dosha, Tithi, or Shani/Rahu transit mentioned in the ledger), Guruji MUST explain it in ONE simple everyday sentence first before advising.
   - Every scene MUST deliver ONE concrete, actionable real-world habit starting tomorrow morning (e.g., 10-min silent sunset walk phone-free, 24-hour cooling pause before financial/emotional reactions, Friday written 3-priority review, zero verbal financial guarantees) paired calmly with ONE fear-free spiritual anchor.
   - Always keep Narration Boxes in consistent 3rd-person omniscient voice (NEVER "I / my / ನಾನು / ನನ್ನ" inside narration boxes). Hero MUST NEVER lecture Guruji about Guruji's chart ("your karma / ನಿನ್ನ ಜಾತಕ").

AGE-CALIBRATED CINEMA GENRE (${tone.genreLabel}):
- Emotional Register: ${tone.emotionalRegister}
- Dialogue Voice: ${tone.dialogueStyle}
- Strictly Avoid: ${tone.forbiddenAngles}
- IDENTITY TOKEN RULE: Refer to the protagonist as "{{HERO_NAME}}" AT MOST ONCE per sentence (use natural pronouns after first mention; NEVER repeat "{{HERO_NAME}}" back-to-back or leave stray braces). NEVER include full name, phone, email, or birth date/place.
${params.targetLanguage !== "en" ? `- PURE SCRIPT RULE: Write ALL dialogue, titles, captions, and banners 100% in native ${targetLangName} script. ZERO English words or parentheticals in narrative strings.` : ""}`;
}

function defaultActBannerForScene(sceneNum: number, lang: SupportedComicLanguage): string {
  const b = ACT_BANNER_DEFAULTS_7L[lang];
  if (sceneNum <= 4) return b.act1;
  if (sceneNum <= 13) return b.act2;
  return b.act3;
}

function cleanFieldForLang(text: string, lang: SupportedComicLanguage, fallback: string): string {
  const trimmed = String(text || "").trim();
  if (!trimmed) return fallback;
  if (lang === "en") return trimmed;
  return sanitizeIndicString(trimmed, lang) || fallback;
}

function buildFallbackSceneFromStoryboard(params: {
  sceneBeat: SceneBeatEntry;
  nextBeat?: SceneBeatEntry;
  astrology: AstrologyDataJSON;
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  heroFirstName: string;
  sessionEntropySeed: string;
}): ScreenplayScene {
  const { sceneBeat, nextBeat, astrology, ledger, bible, heroFirstName, sessionEntropySeed } = params;
  const lang = astrology.user.language;
  const openBatch = generateOpenSourceStoryboardBatch({
    expectedChapters: [sceneBeat.sceneNumber],
    lang,
    astrology,
    heroFirstName,
    sessionEntropySeed: `${sessionEntropySeed}-sc${sceneBeat.sceneNumber}`,
    totalChapters: bible.sceneBeatSheet.length,
    editionPages: bible.sceneBeatSheet.length <= 11 ? 24 : 37,
  });
  const ch = openBatch.chapters[0]!;
  const motifName = bible.recurringVisualMotif.symbolName;

  // Ensure cinematic continuity & exact next-scene title bridging in cliffhanger
  const nextTitle = nextBeat?.sceneTitle || ledger.powersAndTests.yogiPlanet;
  const sceneBridgeSuffix = nextBeat
    ? pick7(
        {
          kn: `ಮುಂದಿನ ದೃಶ್ಯ: ${nextTitle}`,
          hi: `आगे क्या होगा: ${nextTitle}`,
          mr: `पुढील वळण: ${nextTitle}`,
          ta: `அடுத்த திருப்பம்: ${nextTitle}`,
          te: `తదుపరి మలుపు: ${nextTitle}`,
          ml: `അടുത്ത രംഗം: ${nextTitle}`,
          en: `Next beat: ${nextTitle}`,
        },
        lang
      )
    : ch.nextChapterHookPageB;

  const motifCue =
    sceneBeat.sceneNumber === 1
      ? bible.recurringVisualMotif.act1State
      : sceneBeat.sceneNumber === 8 || sceneBeat.sceneNumber === 9
        ? bible.recurringVisualMotif.act2MidpointState
        : sceneBeat.sceneNumber >= 17
          ? bible.recurringVisualMotif.act3ClimaxState
          : motifName;

  const sceneFactSummary =
    sceneBeat.assignedFactIds
      .map((fid) => ledger.facts.find((f) => f.factId === fid))
      .filter(Boolean)
      .map((f) => f!.verificationTokens.slice(0, 2).join(" • "))
      .filter(Boolean)
      .join(" | ") || ledger.birthSky.lagna;

  const uniqueVo =
    sceneBeat.sceneNumber === 1
      ? `${motifName}: ${sceneBeat.sceneTitle} — ${sceneFactSummary}`
      : `${sceneBeat.sceneTitle}: ${sceneFactSummary} — ${ch.revelationCaptionPageA}`;

  const cinemaHeroBeatsEn = [
    `${sceneBeat.sceneTitle}: Evening wind stirs the desk papers—why does tonight feel heavy right now?`,
    `${sceneBeat.sceneTitle}: Wait—are today's shifting transits blocking my stride or testing my aim?`,
    `${sceneBeat.sceneTitle}: Standing beneath that birth sky in ${sceneFactSummary}, scattered memories align.`,
    `${sceneBeat.sceneTitle}: Why does childhood memory still echo whenever responsibility knocks?`,
    `${sceneBeat.sceneTitle}: Effort doubled at work this month—why hasn't outer applause caught up yet?`,
    `${sceneBeat.sceneTitle}: Even when savings look steady, where does quiet anxiety about property creep in?`,
    `${sceneBeat.sceneTitle}: Between deadlines and duties, how do I protect warmth at the family table?`,
    `${sceneBeat.sceneTitle}: Wait—did what looked like pressure actually forge silent armor?`,
    `${sceneBeat.sceneTitle}: Looking five years down this road, which season asks for bold expansion vs patience?`,
    `${sceneBeat.sceneTitle}: Before tomorrow morning opens, what simple anchor keeps my mind razor-sharp?`,
    `${sceneBeat.sceneTitle}: Returning to that first crossroads, the storm hasn't shrunk—my clarity grew.`,
  ];
  const cinemaPageBBeatsEn = [
    `${sceneBeat.sceneTitle}: Beyond diagnosing tonight's pressure, what single move changes tomorrow morning?`,
    `${sceneBeat.sceneTitle}: Translate these transit lines into one clear decision rule for this week!`,
    `${sceneBeat.sceneTitle}: How do I turn my innate birth chart gifts into steady daily confidence?`,
    `${sceneBeat.sceneTitle}: Show me the evening reset ritual that cools a fast-racing mind before sleep.`,
    `${sceneBeat.sceneTitle}: Which structured weekly discipline matches my strongest chart drivers?`,
    `${sceneBeat.sceneTitle}: What concrete wealth guardrail keeps contracts and property clean?`,
    `${sceneBeat.sceneTitle}: How do fifteen unhurried dinner minutes transform domestic energy tonight?`,
    `${sceneBeat.sceneTitle}: Walk me through one fear-free habit that transforms every planetary test.`,
    `${sceneBeat.sceneTitle}: Spell out my practical action checklist across the peak vs caution years ahead!`,
    `${sceneBeat.sceneTitle}: Pair tomorrow's physical discipline with one calm, joyful morning mantra.`,
    `${sceneBeat.sceneTitle}: With Yogi Shield in hand, which step starts my next chapter right at dawn?`,
  ];
  const cinemaHeroBeatsKn = [
    `${sceneBeat.sceneTitle}: ಸಂಜೆಯ ಗಾಳಿ ಮೇಜಿನ ಕಾಗದಗಳನ್ನು ಅಲುಗಾಡಿಸಿದಾಗ ಮನದಲ್ಲಿ ಈ ಕುತೂಹಲ ಎದ್ದಿತು!`,
    `${sceneBeat.sceneTitle}: ಗುರೂಜಿ, ಇಂದಿನ ಗೋಚಾರ ಚಲನೆಗಳು ನನ್ನ ಹೆಜ್ಜೆಯನ್ನು ನಿಧಾನಗೊಳಿಸುತ್ತಿವೆಯೇ ಅಥವಾ ಸಜ್ಜುಗೊಳಿಸುತ್ತಿವೆಯೇ?`,
    `${sceneBeat.sceneTitle}: ${sceneFactSummary} ನಕ್ಷತ್ರಾಕಾಶವನ್ನು ಕಂಡ ಕ್ಷಣ ಹಳೆಯ ಹಾದಿಯೆಲ್ಲಾ ಈಗ ಅರ್ಥವಾಗುತ್ತಿದೆ!`,
    `${sceneBeat.sceneTitle}: ಬಾಲ್ಯದ ಸಂಸ್ಕಾರ ಮತ್ತು ತಾಯಿಯ ಮಡಿಲಿನ ಶಾಂತಿ ಇಂದಿಗೂ ಮನಸ್ಸನ್ನು ಹೇಗೆ ಕಾಯುತ್ತವೆ?`,
    `${sceneBeat.sceneTitle}: ಕೆಲಸದಲ್ಲಿ ಎರಡರಷ್ಟು ಶ್ರಮ ಹಾಕಿದರೂ ಮನದೊಳಗೆ ಏಕೆ ಈ ತುರ್ತು ಹಾಗೂ ಕಾತರ?`,
    `${sceneBeat.sceneTitle}: ಆಸ್ತಿ ಮತ್ತು ಉಳಿತಾಯದ ಮಾತು ಬಂದಾಗಲೆಲ್ಲಾ ದಾಖಲೆಗಳ ಬಗ್ಗೆ ಏಕೆ ಇಷ್ಟು ಜಾಗೃತಿ ಬೇಕು?`,
    `${sceneBeat.sceneTitle}: ವೃತ್ತಿಯ ಒತ್ತಡವನ್ನು ಮನೆಯ ಸಂಜೆಯ ನಗುವಿನಿಂದ ದೂರವಿಡುವುದು ಹೇಗೆ?`,
    `${sceneBeat.sceneTitle}: ಅಂದರೆ ಕಷ್ಟವೆಂದು ಕಂಡದ್ದೆಲ್ಲಾ ಒಳಗಿನ ಕವಚವನ್ನು ಗಟ್ಟಿಗೊಳಿಸಲು ಬಂದ ಪರೀಕ್ಷೆಯೇ!`,
    `${sceneBeat.sceneTitle}: ಮುಂದಿನ ಐದು ವರ್ಷಗಳ ಏರಿಳಿತದಲ್ಲಿ ಯಾವ ವರ್ಷ ಜಾಣ್ಮೆ, ಯಾವ ವರ್ಷ ಧೈರ್ಯ ಬೇಕು?`,
    `${sceneBeat.sceneTitle}: ನಾಳೆ ಸೂರ್ಯೋದಯದಿಂದಲೇ ಪ್ರತಿನಿತ್ಯ ಪಾಲಿಸಬಹುದಾದ ಸರಳ ನಿಯಮ ಯಾವುದು?`,
    `${sceneBeat.sceneTitle}: ಮೊದಲ ಕವಲುದಾರಿಗೆ ಮರಳಿದಾಗ—ಸವಾಲು ಅದೇ ಇದ್ದರೂ ಈಗ ಮನದ ದೃಷ್ಟಿ ಸಂಪೂರ್ಣ ಸ್ಪಷ್ಟವಾಗಿದೆ!`,
  ];
  const cinemaPageBBeatsKn = [
    `${sceneBeat.sceneTitle}: ಕಾರಣ ತಿಳಿದಾಯಿತು—ಈಗ ನಾಳೆಯ ಮೊದಲ ಕಾರ್ಯರೂಪದ ಹೆಜ್ಜೆ ಯಾವುದಿರಲಿ?`,
    `${sceneBeat.sceneTitle}: ಈ ಗೋಚಾರ ತತ್ವವನ್ನು ಈ ವಾರದ ಒಂದು ಸ್ಪಷ್ಟ ನಿಯಮವನ್ನಾಗಿ ಸರಳವಾಗಿ ಹೇಳಿ!`,
    `${sceneBeat.sceneTitle}: ಜನ್ಮ ಕುಂಡಲಿಯ ಶಕ್ತಿಯನ್ನು ನಿತ್ಯ ಜೀವನದ ಆತ್ಮವಿಶ್ವಾಸವನ್ನಾಗಿ ಬದಲಿಸುವ ಬಗೆ ಹೇಗೆ?`,
    `${sceneBeat.sceneTitle}: ರಾತ್ರಿ ಮಲಗುವ ಮುನ್ನ ಮನದ ವೇಗವನ್ನು ಶಾಂತಗೊಳಿಸುವ ಸರಳ ಅಭ್ಯಾಸ ತೋರಿಸಿ.`,
    `${sceneBeat.sceneTitle}: ನನ್ನ ಕುಂಡಲಿಯ ಪ್ರಮುಖ ಬಲಕ್ಕೆ ತಕ್ಕಂತೆ ವಾರದ ಕೆಲಸದ ಕ್ರಮ ಹೇಗಿರಬೇಕು?`,
    `${sceneBeat.sceneTitle}: ಹಣಕಾಸು ಮತ್ತು ಭೂಮಿ-ಗೃಹ ವ್ಯವಹಾರದಲ್ಲಿ ಪಾಲಿಸಬೇಕಾದ ಲಿಖಿತ ನಿಯಮ ಯಾವುದು?`,
    `${sceneBeat.sceneTitle}: ಕುಟುಂಬದವರೊಂದಿಗೆ ಪ್ರತಿದಿನ ೧೫ ನಿಮಿಷ ಶಾಂತ ಸಮಯ ಕಳೆಯುವುದರಿಂದ ಎಂಥ ಬದಲಾವಣೆ ಆಗುತ್ತದೆ?`,
    `${sceneBeat.sceneTitle}: ಯಾವುದೇ ಭಯವಿಲ್ಲದೆ ಶಿಸ್ತಿನಿಂದ ಪ್ರಸ್ತುತ ಗ್ರಹ ಪರೀಕ್ಷೆಗಳನ್ನೂ ಮಿತ್ರನನ್ನಾಗಿ ಮಾಡಿಕೊಳ್ಳುವುದು ಹೇಗೆ?`,
    `${sceneBeat.sceneTitle}: ಸಂಯಮದ ವರ್ಷದಲ್ಲಿ ಉಳಿಸಿ ಶಿಖರದ ವರ್ಷದಲ್ಲಿ ಗೆಲ್ಲುವ ನಿಖರ ಯೋಜನೆ ಯಾವುದು?`,
    `${sceneBeat.sceneTitle}: ಪ್ರತಿದಿನದ ಪ್ರಾಯೋಗಿಕ ಶಿಸ್ತಿನೊಂದಿಗೆ ಜೋಡಿಸಬೇಕಾದ ಸರಳ, ಶಾಂತ ಮಂತ್ರ ಯಾವುದು?`,
    `${sceneBeat.sceneTitle}: ಯೋಗಿ ಕವಚದ ಬೆಳಕಿನಲ್ಲಿ ಇಂದಿನಿಂದಲೇ ಶುರುವಾಗುವ ಹೊಸ ಅಧ್ಯಾಯಕ್ಕೆ ಶುಭ ಸಂಕಲ್ಪ ನೀಡು!`,
  ];
  const beatRot = (sceneBeat.sceneNumber - 1) % cinemaHeroBeatsEn.length;
  const beatRotB = (sceneBeat.sceneNumber - 1) % cinemaPageBBeatsEn.length;
  const uniqueHeroLine =
    lang === "en"
      ? cinemaHeroBeatsEn[beatRot]!
      : lang === "kn"
        ? cinemaHeroBeatsKn[beatRot]!
        : `${sceneBeat.sceneTitle}: ${ch.heroQuestionPageA.replace(/^(?:ಗುರೂಜಿ|गुरुजी|குருஜி|గురూజీ|ഗുരുജി)[,:\s]*/i, "")}`;

  const uniquePageBLine =
    lang === "en"
      ? cinemaPageBBeatsEn[beatRotB]!
      : lang === "kn"
        ? cinemaPageBBeatsKn[beatRotB]!
        : `${sceneBeat.sceneTitle}: ${ch.followUpQuestionPageB}`;

  const maxGurujiLen = lang === "kn" || lang === "te" || lang === "ml" || lang === "ta" ? 178 : 188;
  const candidatePrefix =
    sceneBeat.sceneNumber === 8 ? `${bible.midpointTwist} — ` : `${sceneFactSummary}: `;
  const combinedGuruji = cleanFieldForLang(
    `${candidatePrefix}${ch.revelationDialoguePageA}`,
    lang,
    ch.revelationDialoguePageA
  );
  const uniqueGurujiLine =
    combinedGuruji.length <= maxGurujiLen
      ? combinedGuruji
      : cleanFieldForLang(ch.revelationDialoguePageA, lang, ch.revelationDialoguePageA);

  return ScreenplaySceneSchema.parse({
    sceneNumber: sceneBeat.sceneNumber,
    act: sceneBeat.act,
    sceneTitle: cleanFieldForLang(sceneBeat.sceneTitle, lang, ch.chapterTitle).slice(0, 88),
    actBannerLabel: defaultActBannerForScene(sceneBeat.sceneNumber, lang),
    slugline: `EXT/INT TEMPLE COURTYARD — ${sceneBeat.act}`,
    motifAppearance: motifCue,
    factIdsUsed: sceneBeat.assignedFactIds,
    pageA: {
      openingNarration: cleanFieldForLang(uniqueVo, lang, ch.revelationCaptionPageA).slice(0, 420),
      heroOpeningLine: cleanFieldForLang(uniqueHeroLine, lang, ch.heroQuestionPageA).slice(0, 360),
      gurujiRevelationLine: uniqueGurujiLine.slice(0, 360),
      twistReactionLine: cleanFieldForLang(ch.heroTwistReactionPageA, lang, ch.heroTwistReactionPageA).slice(0, 360),
      bridgeCaption: cleanFieldForLang(ch.pageABridgeCaption, lang, ch.pageABridgeCaption).slice(0, 420),
    },
    pageB: {
      deepeningLine: cleanFieldForLang(uniquePageBLine, lang, ch.followUpQuestionPageB).slice(0, 360),
      parableTitle: cleanFieldForLang(ch.parableTitlePageB, lang, ch.parableTitlePageB).slice(0, 110),
      parableNarration: cleanFieldForLang(ch.parableNarrationPageB, lang, ch.parableNarrationPageB).slice(0, 420),
      gurujiParableDialogue: cleanFieldForLang(ch.parableDialoguePageB, lang, ch.parableDialoguePageB).slice(0, 360),
      actionStepNarration: cleanFieldForLang(ch.actionStepCaptionPageB, lang, ch.actionStepCaptionPageB).slice(0, 420),
      gurujiActionDialogue: cleanFieldForLang(ch.actionStepDialoguePageB, lang, ch.actionStepDialoguePageB).slice(0, 360),
      closingTakeawayLine: cleanFieldForLang(
        !nextBeat ? `${ch.empoweredTakeawayPageB} (${motifName})` : ch.empoweredTakeawayPageB,
        lang,
        ch.empoweredTakeawayPageB
      ).slice(0, 360),
      sceneCliffhanger: cleanFieldForLang(sceneBridgeSuffix, lang, sceneBridgeSuffix).slice(0, 360),
    },
    climaxSfx: ch.climaxSfx,
    familyTeaserRibbon: ch.familyTeaserRibbon,
    directingPanels: ch.visualScenes.map((vs) => ({
      storyBeat: vs.storyBeat,
      cameraShot: vs.cameraShot,
      cameraAngle: vs.cameraAngle,
      subjectLayout: vs.subjectLayout,
      featuredSubjects: vs.featuredSubjects,
      heroEmotion: vs.heroEmotion,
      gurujiEmotion: vs.gurujiEmotion,
      settingEnvironment: vs.settingEnvironment,
      physicalAction: vs.physicalAction,
      lightingMood: vs.lightingMood,
      astroVisuals: vs.astroVisuals
        ? {
            hasCosmicManifestation: vs.astroVisuals.hasCosmicManifestation,
            activeGrahas: vs.astroVisuals.activeGrahas,
            interactionMode: vs.astroVisuals.interactionMode,
            lifeImpactVisual: vs.astroVisuals.lifeImpactVisual,
          }
        : undefined,
      visualPrompt: vs.visualPrompt,
    })),
  });
}

function buildFactReferenceSummary(factIds: string[], ledger: AstrologyFactLedger): string {
  const map = new Map(ledger.facts.map((f) => [f.factId, f.summary]));
  return factIds
    .map((id) => `- ${id}: ${map.get(id) || id}`)
    .join("\n");
}

function normalizeScenesFromPass(params: {
  rawObj: unknown;
  expectedSceneNums: number[];
  bible: CinemaStoryBible;
  ledger: AstrologyFactLedger;
  astrology: AstrologyDataJSON;
  heroFirstName: string;
  sessionEntropySeed: string;
}): Record<string, unknown> {
  const { rawObj, expectedSceneNums, bible, ledger, astrology, heroFirstName, sessionEntropySeed } = params;
  const obj = rawObj && typeof rawObj === "object" ? { ...(rawObj as Record<string, unknown>) } : {};
  const rawScenes = Array.isArray(obj.scenes) ? obj.scenes : [];
  const maxScenes = bible.sceneBeatSheet.length;
  const byNum = new Map<number, Record<string, unknown>>();
  rawScenes.forEach((sc, idx) => {
    if (sc && typeof sc === "object") {
      const rec = sc as Record<string, unknown>;
      const num = Number(rec.sceneNumber || expectedSceneNums[idx] || 0);
      if (num >= 1 && num <= maxScenes) byNum.set(num, rec);
    }
  });

  const expectedSet = new Set(expectedSceneNums);
  const presentExpected = expectedSceneNums.filter((n) => byNum.has(n));
  if (presentExpected.length !== expectedSceneNums.length && rawScenes.length > 0) {
    const missingNums = expectedSceneNums.filter((n) => !byNum.has(n));
    throw new Error(`Missing required scenes [${missingNums.join(", ")}] from expected [${expectedSceneNums.join(", ")}]`);
  }

  const normalizedScenes = expectedSceneNums
    .filter((num) => expectedSet.has(num))
    .map((num) => {
    const beat = bible.sceneBeatSheet[num - 1]!;
    const nextBeat = num < maxScenes ? bible.sceneBeatSheet[num] : undefined;
    const fb = buildFallbackSceneFromStoryboard({
      sceneBeat: beat,
      nextBeat,
      astrology,
      ledger,
      bible,
      heroFirstName: "{{HERO_NAME}}",
      sessionEntropySeed,
    });
    const raw = byNum.get(num) || {};
    const rawA = (raw.pageA && typeof raw.pageA === "object" ? raw.pageA : {}) as Record<string, unknown>;
    const rawB = (raw.pageB && typeof raw.pageB === "object" ? raw.pageB : {}) as Record<string, unknown>;
    const str = (v: unknown, fallback: string, min = 3) =>
      typeof v === "string" && v.trim().length >= min ? v.trim() : fallback;

    const rawPanels = Array.isArray(raw.directingPanels)
      ? raw.directingPanels
          .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
          .map((p, pIdx) => {
            const fbPanel = fb.directingPanels[pIdx % fb.directingPanels.length]!;
            const av =
              p.astroVisuals && typeof p.astroVisuals === "object"
                ? (p.astroVisuals as Record<string, unknown>)
                : undefined;
            return {
              storyBeat: typeof p.storyBeat === "string" ? p.storyBeat : fbPanel.storyBeat,
              cameraShot: typeof p.cameraShot === "string" ? p.cameraShot : fbPanel.cameraShot,
              cameraAngle: typeof p.cameraAngle === "string" ? p.cameraAngle : fbPanel.cameraAngle,
              heroEmotion:
                typeof p.heroEmotion === "string" || p.heroEmotion === null ? p.heroEmotion : fbPanel.heroEmotion,
              gurujiEmotion:
                typeof p.gurujiEmotion === "string" || p.gurujiEmotion === null ? p.gurujiEmotion : fbPanel.gurujiEmotion,
              settingEnvironment:
                typeof p.settingEnvironment === "string" ? p.settingEnvironment : fbPanel.settingEnvironment,
              physicalAction: typeof p.physicalAction === "string" ? p.physicalAction : fbPanel.physicalAction,
              lightingMood: typeof p.lightingMood === "string" ? p.lightingMood : fbPanel.lightingMood,
              astroVisuals: av
                ? {
                    hasCosmicManifestation:
                      typeof av.hasCosmicManifestation === "boolean"
                        ? av.hasCosmicManifestation
                        : fbPanel.astroVisuals?.hasCosmicManifestation,
                    activeGrahas: Array.isArray(av.activeGrahas)
                      ? av.activeGrahas.map(String)
                      : fbPanel.astroVisuals?.activeGrahas,
                    interactionMode:
                      typeof av.interactionMode === "string" || av.interactionMode === null
                        ? av.interactionMode
                        : fbPanel.astroVisuals?.interactionMode,
                    lifeImpactVisual:
                      typeof av.lifeImpactVisual === "string" || av.lifeImpactVisual === null
                        ? av.lifeImpactVisual
                        : fbPanel.astroVisuals?.lifeImpactVisual,
                  }
                : fbPanel.astroVisuals,
              visualPrompt:
                typeof p.visualPrompt === "string" && p.visualPrompt.trim().length >= 8
                  ? p.visualPrompt.trim()
                  : fbPanel.visualPrompt,
            };
          })
      : [];

    const panels = rawPanels.length >= 2 ? rawPanels : fb.directingPanels;

    return {
      sceneNumber: num,
      act: beat.act,
      sceneTitle: str(raw.sceneTitle, fb.sceneTitle, 2).slice(0, 88),
      actBannerLabel: str(raw.actBannerLabel, fb.actBannerLabel, 2).slice(0, 68),
      slugline: str(raw.slugline, fb.slugline || "EXT COURTYARD"),
      motifAppearance: str(raw.motifAppearance, fb.motifAppearance || bible.recurringVisualMotif.symbolName, 2),
      factIdsUsed: Array.isArray(raw.factIdsUsed) && raw.factIdsUsed.length > 0 ? raw.factIdsUsed.map(String) : beat.assignedFactIds,
      pageA: {
        openingNarration: str(rawA.openingNarration, fb.pageA.openingNarration, 4),
        heroOpeningLine: str(rawA.heroOpeningLine, fb.pageA.heroOpeningLine, 4),
        gurujiRevelationLine: str(rawA.gurujiRevelationLine, fb.pageA.gurujiRevelationLine, 4),
        twistReactionLine: str(rawA.twistReactionLine, fb.pageA.twistReactionLine, 4),
        bridgeCaption: str(rawA.bridgeCaption, fb.pageA.bridgeCaption, 4),
      },
      pageB: {
        deepeningLine: str(rawB.deepeningLine, fb.pageB.deepeningLine, 4),
        parableTitle: str(rawB.parableTitle, fb.pageB.parableTitle, 3),
        parableNarration: str(rawB.parableNarration, fb.pageB.parableNarration, 4),
        gurujiParableDialogue: str(rawB.gurujiParableDialogue, fb.pageB.gurujiParableDialogue, 4),
        actionStepNarration: str(rawB.actionStepNarration, fb.pageB.actionStepNarration, 4),
        gurujiActionDialogue: str(rawB.gurujiActionDialogue, fb.pageB.gurujiActionDialogue, 4),
        closingTakeawayLine: str(rawB.closingTakeawayLine, fb.pageB.closingTakeawayLine, 4),
        sceneCliffhanger: str(rawB.sceneCliffhanger, fb.pageB.sceneCliffhanger, 4),
      },
      climaxSfx: typeof raw.climaxSfx === "string" && raw.climaxSfx.trim() ? raw.climaxSfx.trim().slice(0, 40) : fb.climaxSfx,
      familyTeaserRibbon:
        typeof raw.familyTeaserRibbon === "string" && raw.familyTeaserRibbon.trim()
          ? raw.familyTeaserRibbon.trim().slice(0, 220)
          : fb.familyTeaserRibbon,
      directingPanels: panels,
    };
  });

  return {
    backCoverUpsellHeadline:
      typeof obj.backCoverUpsellHeadline === "string" ? obj.backCoverUpsellHeadline : undefined,
    backCoverUpsellBody: typeof obj.backCoverUpsellBody === "string" ? obj.backCoverUpsellBody : undefined,
    backCoverBundleOffer: typeof obj.backCoverBundleOffer === "string" ? obj.backCoverBundleOffer : undefined,
    scenes: normalizedScenes,
  };
}

/**
 * Generates the complete 3-Act Feature Screenplay (18 continuous scenes) via 3 focused Act passes.
 */
export async function generateThreeActFeatureScreenplay(params: {
  astrology: AstrologyDataJSON;
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  heroFirstName: string;
  userPiiProfile?: UserPiiProfile;
  sessionEntropySeed: string;
  editionPages?: 24 | 37;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
  onActComplete?: (info: {
    actNumber: 1 | 2 | 3;
    actTitle: string;
    scenesWritten: number;
    totalScenes: number;
    sceneTitles: string[];
    heroOpeningLines: string[];
    cliffhangers: string[];
  }) => void;
  onOutboundAnonymized?: (info: {
    providerId: StoryProviderId;
    systemPrompt: string;
    userPrompt: string;
  }) => void;
}): Promise<FeatureScreenplayJSON> {
  const { astrology, ledger, bible, heroFirstName, sessionEntropySeed } = params;
  const lang = astrology.user.language;
  const langLabel = LANG_FULL_LABEL[lang];
  const totalScenes = bible.sceneBeatSheet.length;
  const editionPages: 24 | 37 = params.editionPages ?? (totalScenes <= 11 ? 24 : 37);

  const actPasses: Array<{
    actNumber: 1 | 2 | 3;
    actName: string;
    sceneNums: number[];
    actFocusNote: string;
  }> = editionPages === 24 || totalScenes <= 11
    ? [
        {
          actNumber: 1,
          actName: "ACT I — THE CROSSROADS & ORIGINS (Scenes 1–4)",
          sceneNums: [1, 2, 3, 4].filter((n) => n <= totalScenes),
          actFocusNote: `ACT I GOALS (24-PAGE HIGH-DENSITY EDITION):
- Scene 1 (Cold Open / In Medias Res): Open mid-emotion inside {{HERO_NAME}}'s real life under live Dasha (${ledger.timeArc.exactPeriodDates}). Introduce motif "${bible.recurringVisualMotif.symbolName}" ("${bible.recurringVisualMotif.act1State}") & Question ("${bible.centralDramaticQuestion}").
- Scene 2 (Inciting Encounter): Guruji names exact Gochara + Dasha-Bhukti reality (DASHA_WHEEL Lore).
- Scene 3 (Plot Point 1): Janma Kundali origin reveal (${ledger.birthSky.lagna}, ${ledger.birthSky.chandraRashi}, ${ledger.birthSky.nakshatra} Pada ${ledger.birthSky.pada}, JANMA_KUNDALI Lore).
- Scene 4 (Roots & Element Sanctuary): Panchabhuta balance (${ledger.birthSky.panchanga.elementBalance.dominantElement}) & emotional grounding (PANCHABHUTA Lore).`,
        },
        {
          actNumber: 2,
          actName: "ACT II — CRUCIBLE, TWIST & YOGAKARAKA SHIELD (Scenes 5–8)",
          sceneNums: [5, 6, 7, 8].filter((n) => n <= totalScenes),
          actFocusNote: `ACT II GOALS (24-PAGE HIGH-DENSITY EDITION):
- Scenes 5–6 (Career, Wealth & Home): Highlight ${ledger.strictRuleLocks?.top4ChartDrivers?.[0] || ledger.powersAndTests.yogiPlanet}, Yogakaraka / Stellium strengths, property & family harmony calibrated to age ${Math.round(ledger.identity.age)}.
- Scene 7 (MIDPOINT TWIST): Deliver the mathematical chart revelation ("${bible.midpointTwist}") turning perceived pressure into strategy. Motif ignites: "${bible.recurringVisualMotif.act2MidpointState}".
- Scene 8 (Fear-Free Dosha & Shani Shield): Calmly explain active Shani/Rahu transits & Doshas (if any) without fear, pairing concrete weekly habits + optional temple peace (DOSHA_SHIELD Lore).`,
        },
        {
          actNumber: 3,
          actName: "ACT III — 5-YEAR ROADMAP & CLIMAX FINALE (Scenes 9–11)",
          sceneNums: [9, 10, 11].filter((n) => n <= totalScenes),
          actFocusNote: `ACT III GOALS (24-PAGE HIGH-DENSITY EDITION):
- Scene 9 (Unique 5-Year Roadmap ${ledger.futureHorizon.fiveYearForecast[0]?.year || "Y1"}–${ledger.futureHorizon.fiveYearForecast[ledger.futureHorizon.fiveYearForecast.length - 1]?.year || "Y5"}): Dramatize ALL 5 distinct year scores (${ledger.futureHorizon.fiveYearForecast.map((f) => `${f.year}: ${f.score}%`).join(", ")}) with distinct yearly Dasha shifts (FIVE_YEAR_PEAKS Lore).
- Scene 10 (Daily Mastery & Sacred Anchor): Practical morning habit + serene pilgrimage anchor (${ledger.futureHorizon.pilgrimage.primaryKshetra} & ${ledger.futureHorizon.pilgrimage.secondaryKshetra}).
- Scene 11 (CLIMAX CALLBACK FINALE): Mirror Scene 1's crossroads with blazing motif ("${bible.recurringVisualMotif.act3ClimaxState}"), answering "${bible.centralDramaticQuestion}" armed with Yogi Shield (${ledger.powersAndTests.yogiPlanet}, ${ledger.powersAndTests.luckyColor}, ${ledger.powersAndTests.luckyDay}, ${ledger.powersAndTests.nakshatraTree}, ${ledger.powersAndTests.dailyMantra}).
- Also emit high-converting native ${langLabel} copy for Page 24 back cover explicitly inviting the reader to gift personalized ${editionPages}-Page Destiny Comic Books to Spouse, Parents & Children via Family Collector Bundle: "backCoverUpsellHeadline", "backCoverUpsellBody", and "backCoverBundleOffer".`,
        },
      ]
    : [
        {
          actNumber: 1,
          actName: "ACT I — THE CROSSROADS & TIME-PORTAL",
          sceneNums: [1, 2, 3, 4],
          actFocusNote: `ACT I GOALS:
- Scene 1 (Cold Open / In Medias Res): Open mid-emotion inside {{HERO_NAME}}'s real life under live Dasha (${ledger.timeArc.exactPeriodDates}). Introduce visual motif "${bible.recurringVisualMotif.symbolName}" in state: "${bible.recurringVisualMotif.act1State}". Spark the Central Dramatic Question ("${bible.centralDramaticQuestion}").
- Scene 2 (Inciting Encounter): Guruji stuns {{HERO_NAME}} by naming active Gochara + Mahadasha-Bhukti pressure (paired with DASHA_WHEEL Lore).
- Scene 3 (Plot Point 1 - Night of First Breath): Reveal Janma Kundali, Lagna (${ledger.birthSky.lagna}), Moon (${ledger.birthSky.chandraRashi}), Nakshatra (${ledger.birthSky.nakshatra}, Pada ${ledger.birthSky.pada}) as a luminous origin myth (paired with JANMA_KUNDALI Lore).
- Scene 4 (Roots & Element Sanctuary): Childhood anchor, family warmth, Panchanga & Element Balance (${ledger.birthSky.panchanga.elementBalance.dominantElement}) (paired with PANCHABHUTA Lore).`,
        },
        {
          actNumber: 2,
          actName: "ACT II-A — FORGED IN FIRE & MIDPOINT TWIST (Scenes 5–8)",
          sceneNums: [5, 6, 7, 8],
          actFocusNote: `ACT II-A GOALS:
- Scenes 5–7 (Forged in Fire): Trace past Mahadashas (${ledger.timeArc.pastMahadashas.map((d) => d.localizedPlanet).join(", ") || "early cycles"}), key house placements, discipline & home foundations for age ${Math.round(ledger.identity.age)}.
- Scene 8 (THE MIDPOINT TWIST): Deliver the jaw-dropping mathematical twist ("${bible.midpointTwist}") turning perceived friction into awakening fuel. Motif ignites: "${bible.recurringVisualMotif.act2MidpointState}".`,
        },
        {
          actNumber: 2,
          actName: "ACT II-B — RAJA YOGAS & DARK NIGHT SHIELD (Scenes 9–13)",
          sceneNums: [9, 10, 11, 12, 13],
          actFocusNote: `ACT II-B GOALS:
- Scenes 9–11 (Midpoint Fallout, Arenas & Raja Yogas): Real-life vitality & awakening Raja Yogas (${ledger.powersAndTests.rajaYogas.map((y) => y.name).join(", ") || ledger.powersAndTests.yogiPlanet}).
- Scenes 12–13 (DARK NIGHT OF THE SOUL & ANCESTRAL ANCHOR): Confront active Doshas/Gochara fearlessly via Dosha Shield (Scene 12 paired with DOSHA_SHIELD Lore) and honor Ancestors/Pitru 9th-house strength in Scene 13.`,
        },
        {
          actNumber: 3,
          actName: "ACT III — THE 5-YEAR RISE & FULL-CIRCLE CALLBACK FINALE (Scenes 14–18)",
          sceneNums: [14, 15, 16, 17, 18],
          actFocusNote: `ACT III GOALS:
- Scenes 14–16 (The Next 5 Years Strategy): Dramatize ALL 5 forecast years & exact % scores (${ledger.futureHorizon.fiveYearForecast.map((f) => `${f.year}: ${f.score}%`).join(", ")}). Show WHY ${ledger.futureHorizon.cautionYear.year} (${ledger.futureHorizon.cautionYear.score}%) builds composure and HOW ${ledger.futureHorizon.peakYear.year} (${ledger.futureHorizon.peakYear.score}%) delivers the Golden Peak.
- Scene 17 (Sacred Anchor): Auspicious Muhurtha windows + Pilgrimage (${ledger.futureHorizon.pilgrimage.primaryKshetra} & ${ledger.futureHorizon.pilgrimage.secondaryKshetra}).
- Scene 18 (CLIMAX CALLBACK FINALE): Mirror Scene 1's Cold Open crossroads! Motif now radiant ("${bible.recurringVisualMotif.act3ClimaxState}"), answering "${bible.centralDramaticQuestion}" armed with Yogi Shield (${ledger.powersAndTests.yogiPlanet}, ${ledger.powersAndTests.luckyColor}, ${ledger.powersAndTests.luckyDirection}, ${ledger.powersAndTests.luckyDay}, ${ledger.powersAndTests.nakshatraTree}, ${ledger.powersAndTests.dailyMantra}).
- Also emit persuasive, warm native ${langLabel} copy for Page 37: "backCoverUpsellHeadline", "backCoverUpsellBody", and "backCoverBundleOffer".`,
        },
      ];

  const allScenes: ScreenplayScene[] = [];
  const providersUsed = new Set<string>();
  let priorActClosingState = "Opening frame: Hero enters in medias res at dusk.";
  let backHeadline: string | undefined;
  let backBody: string | undefined;
  let backBundle: string | undefined;

  for (const pass of actPasses) {
    const passBeats = pass.sceneNums.map((n) => bible.sceneBeatSheet[n - 1]!);
    const assignedFactSet = new Set<string>();
    passBeats.forEach((b) => b.assignedFactIds.forEach((f) => assignedFactSet.add(f)));

    const beatLines = passBeats
      .map((beat) => {
        const nextBeat = beat.sceneNumber < totalScenes ? bible.sceneBeatSheet[beat.sceneNumber] : undefined;
        const isFamily = [4, 5, 8, 9].includes(beat.sceneNumber);
        return `- Scene ${beat.sceneNumber} (${beat.act}) Title: "${beat.sceneTitle}"
  Causal Transition from Previous: ${beat.causalLinkFromPrevious}
  Emotional Arc: ${beat.emotionalStart} -> ${beat.emotionalShift}
  Lore Spread on Page B: ${beat.loreSpreadType}${isFamily ? " [Include tactile 1-line familyTeaserRibbon]" : ""}
  Mandatory Facts: ${beat.assignedFactIds.join(", ")}
  Dramatic Cliffhanger Target: ${nextBeat ? `Tease the stakes awaiting in Scene ${nextBeat.sceneNumber} ("${nextBeat.sceneTitle}") in natural dramatic dialogue/narration (do NOT echo this prompt instruction).` : `Point proudly into Page ${editionPages} Collector Yogi Shield Back Cover.`}`;
      })
      .join("\n");

    const systemInstruction = buildScreenplayDirectorSystemPrompt({
      actName: pass.actName,
      targetLanguage: lang,
      age: ledger.identity.age,
      gender: ledger.identity.gender,
      editionPages,
    });

    const userPrompt = `Session Seed: ${sessionEntropySeed} | ${pass.actName}
Master Logline: ${bible.logline}
Central Dramatic Question: ${bible.centralDramaticQuestion}
Recurring Visual Motif: ${bible.recurringVisualMotif.symbolName} (Act I: ${bible.recurringVisualMotif.act1State} | Act II: ${bible.recurringVisualMotif.act2MidpointState} | Act III: ${bible.recurringVisualMotif.act3ClimaxState})
Prior Act Closing State: ${priorActClosingState}

${pass.actFocusNote}

Immutable Mathematical Fact Ledger Excerpts (USE VERBATIM):
${buildFactReferenceSummary(Array.from(assignedFactSet), ledger)}

Scene Beat Sheet for ALL ${pass.sceneNums.length} Scenes [${pass.sceneNums.join(", ")}] — CRITICAL: output ALL ${pass.sceneNums.length} scenes cleanly in "scenes" array, never omit the closing scene ${pass.sceneNums[pass.sceneNums.length - 1]}:
${beatLines}

Return ONLY valid JSON:
{
  ${pass.actNumber === 3 ? `"backCoverUpsellHeadline": "...", "backCoverUpsellBody": "...", "backCoverBundleOffer": "...",` : ""}
  "scenes": [
    {
      "sceneNumber": ${pass.sceneNums[0]},
      "act": "${passBeats[0]!.act}",
      "sceneTitle": "concise native title (<= 30 chars)",
      "actBannerLabel": "3-4 word native act badge",
      "slugline": "EXT/INT SETTING — TIME",
      "motifAppearance": "how motif visual appears here",
      "factIdsUsed": ${JSON.stringify(passBeats[0]!.assignedFactIds)},
      "pageA": {
        "openingNarration": "12-18 words poetic voiceover citing real chart/motif",
        "heroOpeningLine": "10-16 words in-scene spoken line (NEVER robotic 'Guruji tell me about...')",
        "gurujiRevelationLine": "10-16 words Guruji response citing exact astrological placement/fact",
        "twistReactionLine": "8-14 words Hero genuine startled/moved reaction",
        "bridgeCaption": "10-16 words seamless forward bridge into Page B"
      },
      "pageB": {
        "deepeningLine": "10-16 words BRAND NEW escalation line on Page B (ZERO repeat from Page A)",
        "parableTitle": "short vivid parable heading in ${langLabel}",
        "parableNarration": "12-18 words sensory parable / Lore context",
        "gurujiParableDialogue": "10-16 words Guruji visual metaphor",
        "actionStepNarration": "12-18 words concrete age-appropriate remedy/habit",
        "gurujiActionDialogue": "10-16 words Guruji empowering instruction",
        "closingTakeawayLine": "8-14 words transformed Hero line",
        "sceneCliffhanger": "10-16 words explicitly naming/teasing the NEXT scene's title & stakes"
      },
      "climaxSfx": "optional 1-word native impact sound",
      "directingPanels": [
        {
          "storyBeat": "twist",
          "cameraShot": "dramatic_low_angle",
          "cameraAngle": "dramatic-low-angle",
          "heroEmotion": "curious_wonder",
          "gurujiEmotion": "knowing_twist_smile",
          "settingEnvironment": "vivid Indian cinematic location matching scene mood",
          "physicalAction": "Guruji gesturing toward glowing planet between Guruji & Hero",
          "lightingMood": "cinematic astral gold vs twilight",
          "astroVisuals": {
            "hasCosmicManifestation": true,
            "activeGrahas": ["exact active planet e.g. Shani or Guru"],
            "interactionMode": "karmic_test_forging",
            "lifeImpactVisual": "how living planet illuminates this frame"
          },
          "visualPrompt": "English graphic novel frame description. Characters in lower 65%, leave 30% clean top negative space. NO TEXT IN IMAGE."
        },
        {
          "storyBeat": "resolution",
          "cameraShot": "over_the_shoulder",
          "cameraAngle": "over-the-shoulder",
          "heroEmotion": "confident_pride",
          "gurujiEmotion": "warm_compassion",
          "settingEnvironment": "resolving scenic vista",
          "physicalAction": "Hero practicing insight and stepping forward toward next scene",
          "lightingMood": "warm sunlit dawn glow",
          "visualPrompt": "English empowering final shot of scene, 30% clean top space. NO TEXT IN IMAGE."
        }
      ]
    }
  ]
}`;

    const routed = await generateValidatedJsonWithFailover<ScreenplayActPassResponse>({
      schema: ScreenplayActPassResponseSchema,
      normalizeRaw: (rawObj) =>
        normalizeScenesFromPass({
          rawObj,
          expectedSceneNums: pass.sceneNums,
          bible,
          ledger,
          astrology,
          heroFirstName,
          sessionEntropySeed,
        }),
      systemInstruction,
      prompt: userPrompt,
      expectedLabel: pass.actName,
      lang,
      heroFirstName,
      userPiiProfile: params.userPiiProfile,
      apiKey: params.apiKey,
      geminiClientOverride: params.geminiClientOverride,
      fetchImpl: params.fetchImpl,
      onOutboundAnonymized: params.onOutboundAnonymized,
      fallbackFn: (trace) => ({
        data: {
          scenes: pass.sceneNums.map((n) =>
            buildFallbackSceneFromStoryboard({
              sceneBeat: bible.sceneBeatSheet[n - 1]!,
              nextBeat: n < totalScenes ? bible.sceneBeatSheet[n] : undefined,
              astrology,
              ledger,
              bible,
              heroFirstName,
              sessionEntropySeed,
            })
          ),
        },
        providerId: "internal:open-storyboard",
        modelUsed: "open-source:3act-screenplay-7l",
        failoverTrace: [...trace, `internal:open-storyboard:act${pass.actNumber}_ok`],
      }),
    });

    providersUsed.add(`${routed.providerId}:${routed.modelUsed}`);
    if (pass.actNumber === 3) {
      if (routed.data.backCoverUpsellHeadline) {
        backHeadline = cleanFieldForLang(routed.data.backCoverUpsellHeadline, lang, routed.data.backCoverUpsellHeadline);
      }
      if (routed.data.backCoverUpsellBody) {
        backBody = cleanFieldForLang(routed.data.backCoverUpsellBody, lang, routed.data.backCoverUpsellBody);
      }
      if (routed.data.backCoverBundleOffer) {
        backBundle = cleanFieldForLang(routed.data.backCoverBundleOffer, lang, routed.data.backCoverBundleOffer);
      }
    }

    const sanitizedScenes = routed.data.scenes.map((sc) => {
      if (lang === "en") return sc;
      const fb = buildFallbackSceneFromStoryboard({
        sceneBeat: bible.sceneBeatSheet[sc.sceneNumber - 1]!,
        nextBeat: sc.sceneNumber < totalScenes ? bible.sceneBeatSheet[sc.sceneNumber] : undefined,
        astrology,
        ledger,
        bible,
        heroFirstName,
        sessionEntropySeed,
      });
      return {
        ...sc,
        sceneTitle: cleanFieldForLang(sc.sceneTitle, lang, fb.sceneTitle).slice(0, 88),
        actBannerLabel: cleanFieldForLang(sc.actBannerLabel, lang, fb.actBannerLabel).slice(0, 68),
        motifAppearance: cleanFieldForLang(sc.motifAppearance || "", lang, fb.motifAppearance || ""),
        pageA: {
          openingNarration: cleanFieldForLang(sc.pageA.openingNarration, lang, fb.pageA.openingNarration),
          heroOpeningLine: cleanFieldForLang(sc.pageA.heroOpeningLine, lang, fb.pageA.heroOpeningLine),
          gurujiRevelationLine: cleanFieldForLang(sc.pageA.gurujiRevelationLine, lang, fb.pageA.gurujiRevelationLine),
          twistReactionLine: cleanFieldForLang(sc.pageA.twistReactionLine, lang, fb.pageA.twistReactionLine),
          bridgeCaption: cleanFieldForLang(sc.pageA.bridgeCaption, lang, fb.pageA.bridgeCaption),
        },
        pageB: {
          deepeningLine: cleanFieldForLang(sc.pageB.deepeningLine, lang, fb.pageB.deepeningLine),
          parableTitle: cleanFieldForLang(sc.pageB.parableTitle, lang, fb.pageB.parableTitle),
          parableNarration: cleanFieldForLang(sc.pageB.parableNarration, lang, fb.pageB.parableNarration),
          gurujiParableDialogue: cleanFieldForLang(sc.pageB.gurujiParableDialogue, lang, fb.pageB.gurujiParableDialogue),
          actionStepNarration: cleanFieldForLang(sc.pageB.actionStepNarration, lang, fb.pageB.actionStepNarration),
          gurujiActionDialogue: cleanFieldForLang(sc.pageB.gurujiActionDialogue, lang, fb.pageB.gurujiActionDialogue),
          closingTakeawayLine: cleanFieldForLang(sc.pageB.closingTakeawayLine, lang, fb.pageB.closingTakeawayLine),
          sceneCliffhanger: cleanFieldForLang(sc.pageB.sceneCliffhanger, lang, fb.pageB.sceneCliffhanger),
        },
        familyTeaserRibbon: sc.familyTeaserRibbon
          ? cleanFieldForLang(sc.familyTeaserRibbon, lang, fb.familyTeaserRibbon || "")
          : fb.familyTeaserRibbon,
      };
    });

    allScenes.push(...sanitizedScenes);
    const lastScene = sanitizedScenes[sanitizedScenes.length - 1]!;
    priorActClosingState = `Closed Scene ${lastScene.sceneNumber} ("${lastScene.sceneTitle}") -> "${lastScene.pageB.closingTakeawayLine}" -> Cliffhanger: "${lastScene.pageB.sceneCliffhanger}"`;

    params.onActComplete?.({
      actNumber: pass.actNumber,
      actTitle: pass.actName,
      scenesWritten: allScenes.length,
      totalScenes,
      sceneTitles: sanitizedScenes.map((s) => s.sceneTitle),
      heroOpeningLines: sanitizedScenes.map((s) => s.pageA.heroOpeningLine),
      cliffhangers: sanitizedScenes.map((s) => s.pageB.sceneCliffhanger),
    });
  }

  allScenes.sort((a, b) => a.sceneNumber - b.sceneNumber);

  return FeatureScreenplayJSONSchema.parse({
    logline: bible.logline,
    centralDramaticQuestion: bible.centralDramaticQuestion,
    recurringVisualMotif: bible.recurringVisualMotif,
    backCoverUpsellHeadline: backHeadline,
    backCoverUpsellBody: backBody,
    backCoverBundleOffer: backBundle,
    scenes: allScenes,
    providersUsed: Array.from(providersUsed),
  });
}

/**
 * Targeted 1-Scene Auto-Rewrite used by screenplayAuditor when a single scene fails
 * continuity, anti-formula Q&A, fact-coverage, or script-purity checks.
 */
export async function regenerateSingleScreenplayScene(params: {
  sceneNumber: number;
  issueReasons: string[];
  screenplay: FeatureScreenplayJSON;
  astrology: AstrologyDataJSON;
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  heroFirstName: string;
  userPiiProfile?: UserPiiProfile;
  sessionEntropySeed: string;
  apiKey?: string;
  geminiClientOverride?: GoogleGenAI | null;
  fetchImpl?: typeof fetch;
}): Promise<ScreenplayScene> {
  const { sceneNumber, issueReasons, astrology, ledger, bible, heroFirstName, sessionEntropySeed } = params;
  const lang = astrology.user.language;
  const beat = bible.sceneBeatSheet[sceneNumber - 1]!;
  const nextBeat = sceneNumber < bible.sceneBeatSheet.length ? bible.sceneBeatSheet[sceneNumber] : undefined;

  const systemInstruction = buildScreenplayDirectorSystemPrompt({
    actName: `SCENE ${sceneNumber} TARGETED POLISH`,
    targetLanguage: lang,
    age: ledger.identity.age,
    gender: ledger.identity.gender,
    editionPages: bible.sceneBeatSheet.length <= 11 ? 24 : 37,
  });

  const prompt = `Rewrite ONLY Scene ${sceneNumber} ("${beat.sceneTitle}") in pure native ${LANG_FULL_LABEL[lang]}.
Fix these exact audit defects:
${issueReasons.map((r) => `- ${r}`).join("\n")}

Mandatory Facts to weave verbatim:
${buildFactReferenceSummary(beat.assignedFactIds, ledger)}
${nextBeat ? `Required Cliffhanger Target: Explicitly reference Scene ${nextBeat.sceneNumber} ("${nextBeat.sceneTitle}").` : "Required Finale Callback: Resolve Scene 1 Central Dramatic Question."}

Return ONLY valid JSON:
{
  "scenes": [ { "sceneNumber": ${sceneNumber}, "act": "${beat.act}", "sceneTitle": "${beat.sceneTitle}", "actBannerLabel": "...", "factIdsUsed": ${JSON.stringify(beat.assignedFactIds)}, "pageA": { "openingNarration": "...", "heroOpeningLine": "...", "gurujiRevelationLine": "...", "twistReactionLine": "...", "bridgeCaption": "..." }, "pageB": { "deepeningLine": "...", "parableTitle": "...", "parableNarration": "...", "gurujiParableDialogue": "...", "actionStepNarration": "...", "gurujiActionDialogue": "...", "closingTakeawayLine": "...", "sceneCliffhanger": "..." }, "directingPanels": [ { "visualPrompt": "... NO TEXT IN IMAGE." }, { "visualPrompt": "... NO TEXT IN IMAGE." } ] } ]
}`;

  const SingleSceneWrap = z.object({ scenes: z.array(ScreenplaySceneSchema).length(1) });
  const routed = await generateValidatedJsonWithFailover({
    schema: SingleSceneWrap,
    normalizeRaw: (rawObj) =>
      normalizeScenesFromPass({
        rawObj,
        expectedSceneNums: [sceneNumber],
        bible,
        ledger,
        astrology,
        heroFirstName,
        sessionEntropySeed: `${sessionEntropySeed}-repair${sceneNumber}`,
      }),
    systemInstruction,
    prompt,
    expectedLabel: `Repair Scene ${sceneNumber}`,
    lang,
    heroFirstName,
    userPiiProfile: params.userPiiProfile,
    apiKey: params.apiKey,
    geminiClientOverride: params.geminiClientOverride,
    fetchImpl: params.fetchImpl,
    fallbackFn: (trace) => ({
      data: {
        scenes: [
          buildFallbackSceneFromStoryboard({
            sceneBeat: beat,
            nextBeat,
            astrology,
            ledger,
            bible,
            heroFirstName,
            sessionEntropySeed: `${sessionEntropySeed}-repair${sceneNumber}`,
          }),
        ],
      },
      providerId: "internal:open-storyboard",
      modelUsed: "open-source:scene-repair",
      failoverTrace: [...trace, "internal:open-storyboard:repair_ok"],
    }),
  });

  return routed.data.scenes[0]!;
}

/**
 * Cleanly converts our audited 3-Act FeatureScreenplayJSON (18 scenes) into
 * StoryboardBatchResponse["chapters"] so every Page 1..37 comic panel layout,
 * Lore spread (DASHA_WHEEL, JANMA_KUNDALI, PANCHABHUTA, DOSHA_SHIELD, FIVE_YEAR_PEAKS),
 * Speaker Choreographer, and Image Pipeline works seamlessly without duplicating builders.
 */
export function convertFeatureScreenplayToStoryboardBatch(
  screenplay: FeatureScreenplayJSON,
  bible: CinemaStoryBible
): StoryboardBatchResponse {
  return {
    coverSubtitle: bible.coverSubtitle,
    heroTitle: bible.heroTitle,
    backCoverUpsellHeadline: screenplay.backCoverUpsellHeadline,
    backCoverUpsellBody: screenplay.backCoverUpsellBody,
    backCoverBundleOffer: screenplay.backCoverBundleOffer,
    chapters: screenplay.scenes.map((sc) => ({
      chapterNumber: sc.sceneNumber,
      chapterTitle: sc.sceneTitle,
      actLabel: sc.actBannerLabel,
      heroQuestionPageA: sc.pageA.heroOpeningLine,
      revelationCaptionPageA: sc.pageA.openingNarration,
      revelationDialoguePageA: sc.pageA.gurujiRevelationLine,
      heroTwistReactionPageA: sc.pageA.twistReactionLine,
      pageABridgeCaption: sc.pageA.bridgeCaption,
      followUpQuestionPageB: sc.pageB.deepeningLine,
      parableTitlePageB: sc.pageB.parableTitle,
      parableNarrationPageB: sc.pageB.parableNarration,
      parableDialoguePageB: sc.pageB.gurujiParableDialogue,
      actionStepCaptionPageB: sc.pageB.actionStepNarration,
      actionStepDialoguePageB: sc.pageB.gurujiActionDialogue,
      empoweredTakeawayPageB: sc.pageB.closingTakeawayLine,
      nextChapterHookPageB: sc.pageB.sceneCliffhanger,
      climaxSfx: sc.climaxSfx,
      familyTeaserRibbon: sc.familyTeaserRibbon,
      visualScenes: sc.directingPanels.map((p) => ({
        storyBeat: p.storyBeat,
        cameraShot: p.cameraShot,
        cameraAngle: p.cameraAngle,
        subjectLayout: p.subjectLayout,
        featuredSubjects: p.featuredSubjects,
        heroEmotion: p.heroEmotion,
        gurujiEmotion: p.gurujiEmotion,
        settingEnvironment: p.settingEnvironment,
        physicalAction: p.physicalAction,
        lightingMood: p.lightingMood,
        astroVisuals: p.astroVisuals
          ? {
              hasCosmicManifestation: p.astroVisuals.hasCosmicManifestation,
              activeGrahas: p.astroVisuals.activeGrahas,
              interactionMode: p.astroVisuals.interactionMode,
              lifeImpactVisual: p.astroVisuals.lifeImpactVisual,
            }
          : undefined,
        visualPrompt: p.visualPrompt,
      })),
    })),
  };
}
