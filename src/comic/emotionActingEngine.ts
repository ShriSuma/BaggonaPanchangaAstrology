import { z } from "zod";

/**
 * Cinematic Emotional Acting States for Hero & Guruji across all 37 pages.
 * Explicitly bans anime panic sweatdrops and keeps facial acting dignified & faithful to dialogue.
 */
export const ComicEmotionSchema = z.enum([
  "anxious_crossroads",
  "gentle_concern",
  "shocked_revelation",
  "quiet_tears_vulnerability",
  "quiet_vulnerability",
  "deep_contemplation",
  "skeptical_questioning",
  "curious_wonder",
  "thoughtful_questioning",
  "eager_spark",
  "overwhelmed_storm",
  "breakthrough_awe",
  "radiant_smile",
  "confident_pride",
  "joyful_relief",
  "fierce_determination",
  "warm_compassion",
  "solemn_warning",
  "solemn_focused_counsel",
  "knowing_twist_smile",
  "nostalgic_childhood",
  "family_warmth",
  "serene_blessing",
  "joyful_blessing",
  "dramatic_cliffhanger",
]);
export type ComicEmotion = z.infer<typeof ComicEmotionSchema>;

export const PANIC_OR_WORRIED_EMOTIONS = new Set<ComicEmotion>([
  "anxious_crossroads",
  "gentle_concern",
  "quiet_tears_vulnerability",
  "quiet_vulnerability",
  "overwhelmed_storm",
]);

export const POSITIVE_OR_EMPOWERED_EMOTIONS = new Set<ComicEmotion>([
  "radiant_smile",
  "breakthrough_awe",
  "confident_pride",
  "joyful_relief",
  "fierce_determination",
  "family_warmth",
  "serene_blessing",
  "joyful_blessing",
  "eager_spark",
]);

export const CURIOUS_OR_QUESTION_EMOTIONS = new Set<ComicEmotion>([
  "curious_wonder",
  "thoughtful_questioning",
  "eager_spark",
  "deep_contemplation",
  "skeptical_questioning",
]);

export interface EmotionActingBlueprint {
  key: ComicEmotion;
  facialMicroExpression: string;
  bodyLanguage: string;
  lightingAndColorMood: string;
}

export const EMOTION_ACTING_REGISTRY: Record<ComicEmotion, EmotionActingBlueprint> = {
  anxious_crossroads: {
    key: "anxious_crossroads",
    facialMicroExpression:
      "furrowed eyebrows, steady worried gaze, thoughtful closed mouth (dignified concern — NO sweatdrops or exaggerated panic)",
    bodyLanguage: "one hand resting lightly near chin or clasping opposite wrist facing uncertain twilight sky",
    lightingAndColorMood: "cool twilight slate-blue shadows illuminated by one warm amber temple oil-lamp glow",
  },
  gentle_concern: {
    key: "gentle_concern",
    facialMicroExpression:
      "softly knit brows and earnest searching eyes asking for clarity without panic (NO sweatdrops)",
    bodyLanguage: "shoulders slightly leaned forward toward mentor, attentive open posture",
    lightingAndColorMood: "soft overcast indigo dusk warmed gently by indoor brass lamp reflections",
  },
  shocked_revelation: {
    key: "shocked_revelation",
    facialMicroExpression:
      "eyes wide with sudden astonishment and wonder, parted lips taking in an unexpected cosmic truth (inspired, NOT panicked)",
    bodyLanguage: "leaning slightly back or pausing mid-gesture as golden starlight reveals hidden insight",
    lightingAndColorMood: "high-contrast golden lightning flare cutting cleanly through twilight blue sky",
  },
  quiet_tears_vulnerability: {
    key: "quiet_tears_vulnerability",
    facialMicroExpression:
      "glistening unshed moisture in softened honest eyes, quiet courageous vulnerability (NO sweatdrops)",
    bodyLanguage: "hand pressed gently against heart center, head angled respectfully toward light",
    lightingAndColorMood: "midnight indigo rainlight balanced with a silver crescent moon halo",
  },
  quiet_vulnerability: {
    key: "quiet_vulnerability",
    facialMicroExpression:
      "tender reflective gaze, softened brows expressing unspoken feelings with serene dignity",
    bodyLanguage: "relaxed unguarded posture seated beside carved stone pillar under silver starlight",
    lightingAndColorMood: "calm indigo night glow with gentle pearl-silver backlight",
  },
  deep_contemplation: {
    key: "deep_contemplation",
    facialMicroExpression: "focused narrowed eyes, serene concentration gazing past temple pillars toward the horizon",
    bodyLanguage: "chin resting lightly on fingers or examining brass astrolabe thoughtfully",
    lightingAndColorMood: "warm late-afternoon sunbeams streaming across carved granite pillars",
  },
  skeptical_questioning: {
    key: "skeptical_questioning",
    facialMicroExpression: "one eyebrow subtly lifted, crisp analytical eye contact, alert questioning mouth",
    bodyLanguage: "open-palm questioning gesture asking 'why now?' while leaning thoughtfully forward",
    lightingAndColorMood: "crisp morning daylight with clean comic ink shadows",
  },
  curious_wonder: {
    key: "curious_wonder",
    facialMicroExpression:
      "bright wide curious eyes, natural hopeful half-smile enchanted by discovery (ZERO worry or panic)",
    bodyLanguage: "leaning eagerly forward watching glowing cosmic pattern unfold in air",
    lightingAndColorMood: "warm sunlit amber temple light mixed with sparkling celestial gold",
  },
  thoughtful_questioning: {
    key: "thoughtful_questioning",
    facialMicroExpression:
      "clear attentive eyes raised toward Guruji, calm intelligent curiosity without anxiety",
    bodyLanguage: "head tilted slightly while pointing upward or cradling a palm-leaf scroll",
    lightingAndColorMood: "balanced sandstone daylight with crisp architectural contrast",
  },
  eager_spark: {
    key: "eager_spark",
    facialMicroExpression:
      "sparkling excited eyes, bright energized smile brimming with creative enthusiasm",
    bodyLanguage: "upright lively stance gesturing happily with hands full of creative energy",
    lightingAndColorMood: "vibrant golden morning sunlight with warm saffron dust motes",
  },
  overwhelmed_storm: {
    key: "overwhelmed_storm",
    facialMicroExpression:
      "determined yet weary brows enduring fierce winds with quiet inner grit (NO cartoon sweatdrops)",
    bodyLanguage: "bracing firmly against a carved balustrade amidst dramatic monsoon clouds",
    lightingAndColorMood: "stormy charcoal-teal sky streaked by distant golden amber horizon promise",
  },
  breakthrough_awe: {
    key: "breakthrough_awe",
    facialMicroExpression:
      "radiant widened eyes, unmistakable joyful smile of sudden clarity as clouds open (ZERO worry or tears)",
    bodyLanguage: "chest lifted, open welcoming arms catching golden sunrise rays",
    lightingAndColorMood: "blazing dawn gold breaking through parted purple-blue storm clouds",
  },
  radiant_smile: {
    key: "radiant_smile",
    facialMicroExpression:
      "warm gleaming joyful eyes with a clear relaxed smile showing full peace and understanding",
    bodyLanguage: "poised upright posture standing bathed in auspicious warm sunlight",
    lightingAndColorMood: "golden-hour marigold and cream temple warmth",
  },
  confident_pride: {
    key: "confident_pride",
    facialMicroExpression:
      "steady fearless eyes, self-assured proud smile filled with inner courage and clarity",
    bodyLanguage: "straightened heroic spine, calm strong stance holding purpose",
    lightingAndColorMood: "heroic backlit bronze-and-royal-blue twilight sunrise",
  },
  joyful_relief: {
    key: "joyful_relief",
    facialMicroExpression:
      "warm crinkled eyes and heartfelt open smile as burden lifts completely",
    bodyLanguage: "relaxed unburdened shoulders walking along sunlit courtyard with happy poise",
    lightingAndColorMood: "bright festive marigold saffron and cream sunlit palette",
  },
  fierce_determination: {
    key: "fierce_determination",
    facialMicroExpression: "locked resolute tiger-calm gaze, confident focused brow, poised fearless expression",
    bodyLanguage: "firm decisive stride forward beneath luminous golden dawn beams",
    lightingAndColorMood: "dramatic fiery amber rim light over deep royal indigo sky",
  },
  warm_compassion: {
    key: "warm_compassion",
    facialMicroExpression: "soft crinkled smiling eyes overflowing with grandfatherly wisdom and empathy",
    bodyLanguage: "gentle reassuring tilt, speaking warmly while extending open blessing palm or pointing toward scroll",
    lightingAndColorMood: "gentle candlelit diya honey glow across wooden gurukula pillars",
  },
  solemn_warning: {
    key: "solemn_warning",
    facialMicroExpression: "deeply attentive grave gaze, wise focused brows conveying ancient Vedic discipline",
    bodyLanguage: "gesturing deliberately toward shifting celestial spheres hovering beside palm-leaf chart",
    lightingAndColorMood: "high-contrast chiaroscuro temple shadows lit by warm amber scroll glow",
  },
  solemn_focused_counsel: {
    key: "solemn_focused_counsel",
    facialMicroExpression: "calm authoritative Vedic sage gaze, composed articulate lips speaking clear guidance",
    bodyLanguage: "holding open palm-leaf manuscript with one hand while illustrating planetary rhythm with the other",
    lightingAndColorMood: "warm sandalwood candlelit study lighting with golden cosmic accents",
  },
  knowing_twist_smile: {
    key: "knowing_twist_smile",
    facialMicroExpression: "subtle knowing smile and sparkling eyes revealing an uplifting karmic twist",
    bodyLanguage: "leaning gently toward seeker while revealing radiant planetary light",
    lightingAndColorMood: "mystic twilight violet and burnished gold shimmer",
  },
  nostalgic_childhood: {
    key: "nostalgic_childhood",
    facialMicroExpression: "tender wistful smile watching a warm sunlit childhood courtyard memory",
    bodyLanguage: "gentle relaxed stance observing family warmth in glowing sepia flashback air",
    lightingAndColorMood: "warm vintage sepia-gold flashback glow",
  },
  family_warmth: {
    key: "family_warmth",
    facialMicroExpression: "affectionate beaming eyes and heartfelt smile of family love and security",
    bodyLanguage: "standing warmly alongside family members under festive mango-leaf torana",
    lightingAndColorMood: "rich golden courtyard sunlight and warm terracotta amber",
  },
  serene_blessing: {
    key: "serene_blessing",
    facialMicroExpression: "peaceful radiant eyes and tranquil smile of sacred harmony",
    bodyLanguage: "palms joined in heartfelt namaste amidst incense haze and dawn gold",
    lightingAndColorMood: "ethereal golden dawn mist",
  },
  joyful_blessing: {
    key: "joyful_blessing",
    facialMicroExpression: "beaming grandfatherly smile brimming with pride and joyous Ashirvada",
    bodyLanguage: "both hands raised in joyous Vedic benediction over the illuminated courtyard",
    lightingAndColorMood: "festive temple dawn gold and luminous saffron rays",
  },
  dramatic_cliffhanger: {
    key: "dramatic_cliffhanger",
    facialMicroExpression: "alert determined glance turning toward the next unfolding cosmic mystery",
    bodyLanguage: "turning gracefully along stone steps toward glowing horizon portal",
    lightingAndColorMood: "cinematic electric amber rim light contrasting deep twilight blue",
  },
};

export function getEmotionActingBlueprint(
  emotion: ComicEmotion | null | undefined,
  fallback: ComicEmotion = "curious_wonder"
): EmotionActingBlueprint {
  if (emotion && emotion in EMOTION_ACTING_REGISTRY) {
    return EMOTION_ACTING_REGISTRY[emotion];
  }
  return EMOTION_ACTING_REGISTRY[fallback];
}

export function formatEmotionActingForPrompt(
  role: "Hero" | "Guruji",
  emotion: ComicEmotion | null | undefined
): string {
  if (!emotion) {
    return `${role} not focal in this frame.`;
  }
  const bp = getEmotionActingBlueprint(emotion);
  return `${role} [${bp.key}]: Facial expression MUST show: ${bp.facialMicroExpression}. Posture & hands: ${bp.bodyLanguage}. Strictly match dialogue mood.`;
}
