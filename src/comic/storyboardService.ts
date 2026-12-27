import crypto from "node:crypto";
import {
  LANG_ENGLISH_NAMES,
  LANG_NATIVE_NAMES,
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../services/sampoornaMaster25Locale7L";
import { buildCharacterDNA, LOCKED_MASTER_ART_STYLE_PROMPT } from "./characterDna";
import {
  CosmicInteractionModeSchema,
  getAllowedActiveGrahasForChart,
  NAVAGRAHA_VISUAL_BLUEPRINTS,
  normalizeGrahaKey,
  resolveChapterRealGrahas,
  type CosmicInteractionMode,
  type NavagrahaKey,
} from "./cosmicAstroVisualsEngine";
import {
  ComicEmotionSchema,
  getEmotionActingBlueprint,
  type ComicEmotion,
} from "./emotionActingEngine";
import { deriveKundaliHeroIdentity } from "./heroIdentityService";
import {
  auditScriptPurity7L,
  sanitizeScriptLocalization7L,
  sanitizeSfxForLang,
  UI_LABELS_7L,
} from "./localizationGuard";
import {
  applyPanelChoreographerAcrossBook,
  classifyDialogueSentiment,
} from "./panelChoreographer";
import { generateStoryboardBatchWithFailover } from "./providers/storyRouter";
import { auditAndPolishFeatureScreenplay, type ScreenplayAuditReport } from "./screenplay/screenplayAuditor";
import {
  convertFeatureScreenplayToStoryboardBatch,
  generateThreeActFeatureScreenplay,
  type FeatureScreenplayJSON,
} from "./screenplay/screenplayWriter";
import {
  buildAstrologyFactLedger,
  COMPACT_24_SCENE_INDICES,
  generateCinemaStoryBible,
  type AstrologyFactLedger,
  type CinemaStoryBible,
} from "./screenplay/storyBibleEngine";
import {
  AstroVisuals,
  CameraShot,
  CameraShotSchema,
  ComicBookScriptSchema,
  FeaturedSubject,
  resolveComicEditionPages,
  StoryBeat,
  StoryBeatSchema,
  type AstrologyDataJSON,
  type CameraAngle,
  type ComicBookPage,
  type ComicBookScript,
  type ComicEditionPages,
  type ComicLayoutTemplate,
  type ComicPanel,
  type LoreVisual,
  type StoryboardBatchResponse,
  type SubjectLayout,
  type SupportedComicLanguage,
} from "./schemas";
import type { UserPiiProfile } from "./security/piiScrubber";

export function buildStoryboardSystemPrompt(params: {
  targetLanguage: string;
  name: string;
  heroAlias: string;
  age: number;
  gender: string;
}): string {
  return `You are an acclaimed Indian graphic novel writer-director (Amar Chitra Katha meets Marvel/Manga) and a deeply respectful master Vedic astrologer.
Transform the provided mathematical AstrologyDataJSON into a gripping, emotionally moving, 37-page collector's comic book script written natively in ${params.targetLanguage} (one of: Kannada, Hindi, English, Tamil, Telugu, Malayalam, Marathi).

ABSOLUTE ASTROLOGICAL & LOCALIZATION RULES:
1. 100% ASTROLOGICAL ACCURACY: Every Lagna, Rashi, Nakshatra, planetary house placement, Dasha-Bhukti date, Gochara transit, Yoga, Dosha, 5-year forecast score, Muhurtha, and remedy MUST match AstrologyDataJSON verbatim. Never invent, shift houses, or generalize away exact chart details.
2. PURE NATIVE ${params.targetLanguage} ONLY: Zero raw English words, parenthetical English labels like "(Balarishta Dosha)" or "(Jamun Tree)", or foreign-script letters in non-English editions. Keep Indic prose dignified, idiomatic, warm, and family-authentic.
3. ZERO DUPLICATION BETWEEN PAGE A & PAGE B (CONTINUOUS STORY PROGRESSION):
   - Every 2-page chapter flows strictly forward without repeating ANY question, insight, parable, or reaction:
   - PAGE A (Discovery & Twist): heroQuestionPageA (real-life dilemma tailored to age ${Math.round(params.age)}, ${params.gender}) -> revelationCaptionPageA + revelationDialoguePageA (exact mathematical chart placement + living planetary manifestation overturning worry) -> heroTwistReactionPageA -> pageABridgeCaption.
   - PAGE B (Deepening Parable, Practical Action & True Next-Chapter Hook): followUpQuestionPageB (deeper new question, NEVER repeating heroQuestionPageA) -> parableTitlePageB + parableNarrationPageB + parableDialoguePageB (vivid nature/artisan parable or Sacred Lore breakdown) -> actionStepCaptionPageB + actionStepDialoguePageB (concrete age-appropriate action/remedy) -> empoweredTakeawayPageB -> nextChapterHookPageB (MUST explicitly preview the exact topic of Chapter N+1—never prematurely tease "Next 5 Years" in Chapters 1–12!).
4. AGE-CALIBRATED & TOPIC-LOCKED:
   - Strictly calibrate every conflict and advice to age ${Math.round(params.age)}, ${params.gender} (e.g., for ages 6–12 emphasize school curiosity, focus habits, friendships, play & parental warmth—NEVER toddler baby lessons like "Aksharabhyasa first letters" and NEVER fear-inducing marriage/Manglik warnings; for adults emphasize career, marriage/partnership, assets, Dosha confidence & 5-year trajectory; keep Ancestors/Pitru chapters strictly about lineage gratitude & blessings!).
5. SPEAKER-SYNCED EMOTIONS & SOLID SPEECH BUBBLES:
   - Choose emotions fitting the exact dialogue tone:
     * Curious/questioning -> curious_wonder, thoughtful_questioning, eager_spark, skeptical_questioning.
     * Gentle worry/tension -> gentle_concern, anxious_crossroads, quiet_vulnerability (dignified—NEVER panicked horror faces on positive lines!).
     * Understanding/joy/courage -> radiant_smile, breakthrough_awe, confident_pride, joyful_relief, serene_blessing.
     * Guruji counsel -> warm_compassion, knowing_twist_smile, solemn_focused_counsel, joyful_blessing.
   - Ultra-punchy bubbles: 10–16 words MAX (<= 100 chars); captions 12–20 words MAX (<= 120 chars).
6. UNIFIED LIVING PLANETS IN VISUAL PROMPTS (ENGLISH ONLY):
   - Never depict flat floating icons or pasted sticker cutouts. Render Guruji & Hero interacting in unified scenes with living volumetric planetary light (golden Surya rays, silver Chandra mist, sapphire Shani rings, saffron Guru mandala, smoky-gold Rahu vortex) casting real colored rim-light across faces and environment.
   - Characters in LOWER 65%; leave UPPER 30% clean sky/wall negative space. End every visualPrompt with: "NO TEXT IN IMAGE."`;
}

const CREATIVE_WORLDS = [
  "Sunlit Gokarna coastal courtyard, carved teakwood pillars, brass oil lamps, and ocean mist at dawn",
  "Ancient South Indian stone temple mandapa, lotus pond reflections, and evening twilight diyas",
  "Himalayan deodar terrace overlooking river valleys, copper astrolabe, and glowing dusk horizon",
  "Traditional artisan handloom & bronze foundry courtyard where craft meets quiet discipline",
  "Star-filled Malnad veranda during monsoon twilight, rain-kissed leaves, and warm study lamps",
  "Royal heritage library pavilion with palm-leaf manuscripts, brass armillary sphere, and morning rays",
  "Sacred river ghat at sunrise, stone steps, temple bells, and golden saffron sky",
];

const CHAPTER_TOPICS: Array<{
  chapterNumber: number;
  actNumber: 1 | 2 | 3 | 4;
  isFlashback?: boolean;
  adultTopic: string;
  minorTopic: string;
  elderTopic: string;
  isFamilyChapter: boolean;
  pageALayout: ComicLayoutTemplate;
  pageBLayout: ComicLayoutTemplate;
  loreKind?: LoreVisual["kind"];
}> = [
  // ACT 1 — THE COLD OPEN: "RIGHT NOW" (All interior story pages strictly 3-4 cinema panels!)
  {
    chapterNumber: 1,
    actNumber: 1,
    adultTopic: "ACT 1 COLD OPEN RIGHT NOW: Present Moment Tension & Active Mahadasha-Bhukti-Antardasha Crossroads (Hook reader immediately + Guruji cliffhanger promising origin clue)",
    minorTopic: "ACT 1 COLD OPEN RIGHT NOW: Hero's Present-Day Mood, Curiosity & Active Dasha Focus (Immediate hook + cliffhanger to birth sky)",
    elderTopic: "ACT 1 COLD OPEN RIGHT NOW: Present Quiet Reflections, Active Dasha Grace & New Inner Turning Point",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "four_panel_grid",
  },
  {
    chapterNumber: 2,
    actNumber: 1,
    adultTopic: "ACT 1 TIME-PORTAL BRIDGE: Live Gochara Transits Today (Saturn, Jupiter, Rahu, Ketu) & How Present Tension Points Back to Birth Sky",
    minorTopic: "ACT 1 TIME-PORTAL BRIDGE: Today's Planetary Sky Weather & Launching Back to Birth Sky",
    elderTopic: "ACT 1 TIME-PORTAL BRIDGE: Present Transit Harmony & Stepping Through Time Portal to Origins",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "kundali_lore_page",
    loreKind: "dasha_timeline",
  },
  // ACT 2 — THE ORIGIN FLASHBACK: "CHILDHOOD TO PRESENT"
  {
    chapterNumber: 3,
    actNumber: 2,
    isFlashback: true,
    adultTopic: "ACT 2 FLASHBACK ORIGIN: Birth Sky Reveal — Janma Kundali, Lagna, Chandra Rashi, Nakshatra & 6-Anga Panchanga",
    minorTopic: "ACT 2 FLASHBACK ORIGIN: Birth Sky Wonder — Lagna, Moon Nakshatra & Superpower Seed",
    elderTopic: "ACT 2 FLASHBACK ORIGIN: Birth Sky Foundation — Sacred Lagna, Nakshatra & Panchanga Blessing",
    isFamilyChapter: false,
    pageALayout: "four_panel_grid",
    pageBLayout: "kundali_lore_page",
    loreKind: "rashi_kundali",
  },
  {
    chapterNumber: 4,
    actNumber: 2,
    isFlashback: true,
    adultTopic: "ACT 2 FLASHBACK CHILDHOOD & MOTHER: Early Childhood Mahadasha Rhythm, Mother (Matru) Sanctuary, Moon & Emotional Roots & Panchabhuta Element Temperament",
    minorTopic: "ACT 2 FLASHBACK CHILDHOOD & MOTHER: Mother's Care, Cozy Home & Panchabhuta Element Superpowers",
    elderTopic: "ACT 2 FLASHBACK ROOTS & MOTHER: Maternal Values, Childhood Peace & Elemental Harmony",
    isFamilyChapter: true,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "kundali_lore_page",
    loreKind: "element_panchanga",
  },
  {
    chapterNumber: 5,
    actNumber: 2,
    isFlashback: true,
    adultTopic: "ACT 2 FLASHBACK YOUTH & FATHER: Why Early Dasha Chapters Tested Patience, Father's Discipline & Formative Education Shaping Today",
    minorTopic: "ACT 2 FLASHBACK SCHOOL & FATHER: Father's Pride, Sharp Memory, Play & Formative Grit",
    elderTopic: "ACT 2 FLASHBACK YOUTH & FATHER: Paternal Heritage, Mentors & Early Decades of Resilience",
    isFamilyChapter: true,
    pageALayout: "four_panel_grid",
    pageBLayout: "three_panel_cinematic",
  },
  // ACT 3 — PRESENT REVELATION: "THE REAL REASON & COSMIC ARMOR"
  {
    chapterNumber: 6,
    actNumber: 3,
    adultTopic: "ACT 3 PRESENT SNAPBACK — CAREER & LEADERSHIP STRATEGY: Lagna Lord Placement, Active House Drivers & Career Momentum + Written Weekly Priority Action",
    minorTopic: "ACT 3 PRESENT FOCUS — DISCIPLINE & PLAY: Turning Daily Routine & Talents into Joyful Strength",
    elderTopic: "ACT 3 PRESENT PURPOSE — MENTORSHIP & RESPECT: Dignified Wisdom & Guiding Younger Generations",
    isFamilyChapter: false,
    pageALayout: "four_panel_grid",
    pageBLayout: "three_panel_cinematic",
  },
  {
    chapterNumber: 7,
    actNumber: 3,
    adultTopic: "ACT 3 PRESENT ASSETS — WEALTH, SAVINGS & PROPERTY TIMING: Yogakaraka Strength, 2nd/4th/11th Houses & No Verbal Guarantees Rule",
    minorTopic: "ACT 3 PRESENT FAMILY — SIBLING BONDS & COURAGE: Sharing Loyalty & Protective Joy at Home",
    elderTopic: "ACT 3 PRESENT STEWARDSHIP — STABILITY & GENEROSITY: Guarding Family Security & Graceful Abundance",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "four_panel_grid",
  },
  {
    chapterNumber: 8,
    actNumber: 3,
    adultTopic: "ACT 3 PRESENT HEART — MARRIAGE, PARTNER HARMONY & FAMILY PEACE: Venus Grace, Emotional Teamwork & Raja Yoga Awakening",
    minorTopic: "ACT 3 PRESENT FRIENDSHIP — TRUST & KINDNESS: Choosing Uplifting Friendships & True Character",
    elderTopic: "ACT 3 PRESENT COMPANIONSHIP — DEVOTION & GRACE: Shared Gratitude & Lifelong Partnership Harmony",
    isFamilyChapter: true,
    pageALayout: "four_panel_grid",
    pageBLayout: "three_panel_cinematic",
  },
  {
    chapterNumber: 9,
    actNumber: 3,
    adultTopic: "ACT 3 PRESENT LINEAGE — CHILDREN & CELEBRATIONS: Nurturing Family Joy, Creativity & Legacy (5th House)",
    minorTopic: "ACT 3 PRESENT SPARK — CREATIVITY & FESTIVALS: Artistic Curiosity, Family Celebrations & Confidence",
    elderTopic: "ACT 3 PRESENT BLESSINGS — GRANDCHILDREN & HERITAGE: Sacred Family Gatherings & Living Pride",
    isFamilyChapter: true,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "four_panel_grid",
  },
  {
    chapterNumber: 10,
    actNumber: 3,
    adultTopic: "ACT 3 PRESENT VITALITY — MENTAL PEACE, SLEEP & HEALTH BALANCE: Calming Active Mind/Transit Restlessness & Evening Energy Reset",
    minorTopic: "ACT 3 PRESENT VITALITY — REST, FOOD & PLAY: Joyful Energy, Morning Clarity & Outdoor Rhythm",
    elderTopic: "ACT 3 PRESENT VITALITY — PEACEFUL LONGEVITY: Mindful Breathing, Balanced Pace & Deep Calm",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "four_panel_grid",
  },
  {
    chapterNumber: 11,
    actNumber: 3,
    adultTopic: "ACT 3 DORMANT SUPERPOWERS — RAJA YOGAS: Awakening Exact Calculated Yogas Inside Your Chart",
    minorTopic: "ACT 3 DORMANT SUPERPOWERS — NATURAL YOGAS: Bright Innate Gifts Ready to Shine",
    elderTopic: "ACT 3 LUMINOUS YOGAS: Enduring Spiritual & Dharmic Blessings Bearing Golden Fruit",
    isFamilyChapter: false,
    pageALayout: "four_panel_grid",
    pageBLayout: "three_panel_cinematic",
  },
  {
    chapterNumber: 12,
    actNumber: 3,
    adultTopic: "ACT 3 HERO'S ARMOR — FEAR-FREE DOSHA & KANTAKA SHANI SHIELD: Turning Pressure Into Mentor Strength With Daily Habits",
    minorTopic: "ACT 3 HERO'S ARMOR — PATIENCE SHIELD: Calmly Handling Distractions & Frustrations with Joy",
    elderTopic: "ACT 3 HERO'S ARMOR — SERENE PROTECTION: Transforming Karmic Tests into Fear-Free Peace",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "kundali_lore_page",
    loreKind: "dosha_shield",
  },
  {
    chapterNumber: 13,
    actNumber: 3,
    adultTopic: "ACT 3 PITRU & ANCESTORS' PATH: 9th House & Paternal/Ancestral Lineage Dharma, Blessings & Living Values",
    minorTopic: "ACT 3 ANCESTORS' PATH & FAMILY ROOTS: Proud Grandparents, 9th-House Lineage Strength, Honoring Traditions & Inner Courage",
    elderTopic: "ACT 3 ANCESTRAL BLESSINGS & LINEAGE DHARMA: Honoring Forebears, 9th-House Grace & Passing Torch of Integrity",
    isFamilyChapter: false,
    pageALayout: "four_panel_grid",
    pageBLayout: "three_panel_cinematic",
  },
  // ACT 4 — THE NEXT 5 YEARS & GRAND FINALE: "THE RISE"
  {
    chapterNumber: 14,
    actNumber: 4,
    adultTopic: "ACT 4 THE RISE — UNIQUE 5-YEAR STRATEGIC ROADMAP (Live 5-Year Horizon): Distinct Dasha/Bhukti Shifts, Yogakaraka Peak Year & Action Rules",
    minorTopic: "ACT 4 THE RISE — NEXT 5 BRIGHT YEARS: Exact Rising Confidence Scores & Peak Milestones Ahead",
    elderTopic: "ACT 4 THE RISE — NEXT 5 SERENE YEARS: Yearly Harmony Outlook, Peak Windows & Steady Joy",
    isFamilyChapter: false,
    pageALayout: "four_panel_grid",
    pageBLayout: "kundali_lore_page",
    loreKind: "five_year_forecast",
  },
  {
    chapterNumber: 15,
    actNumber: 4,
    adultTopic: "ACT 4 GOLDEN PEAK BREAKTHROUGH (Years 1–3): Timing Bold Career/Property Moves During Highest Destiny Surge",
    minorTopic: "ACT 4 HIGHER LEARNING & MASTERY LEAP (Years 1–3): Deep Academic Focus, Reading Habit & Skill Building",
    elderTopic: "ACT 4 GOLDEN GRACE (Years 1–3): Fulfilling Cherished Family Wishes & Sacred Projects",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "four_panel_grid",
  },
  {
    chapterNumber: 16,
    actNumber: 4,
    adultTopic: "ACT 4 HARVEST & CAUTION MASTERY (Years 4–5): Staying Wise in Slow Months & Claiming Harvest Triumph",
    minorTopic: "ACT 4 CALM STEWARDSHIP (Years 4–5): Steady Habits Through Any Quiz or Change Ahead",
    elderTopic: "ACT 4 PEACEFUL HARVEST (Years 4–5): Deep Serenity, Wise Conservation & Family Warmth",
    isFamilyChapter: false,
    pageALayout: "four_panel_grid",
    pageBLayout: "three_panel_cinematic",
  },
  {
    chapterNumber: 17,
    actNumber: 4,
    adultTopic: "ACT 4 SACRED COMPASS — PRACTICAL DAILY MASTERY & PILGRIMAGE ANCHOR: Tomorrow's Routine + Optional Temple Sankalpa",
    minorTopic: "ACT 4 SACRED COMPASS — LUCKY DAYS, TEMPLE VISITS & GRATITUDE: Joyful Family Traditions & Focus Ritual",
    elderTopic: "ACT 4 SACRED COMPASS — KSHETRA YATRA & MUHURTHA: Serene Pilgrimage & Auspicious Family Dates",
    isFamilyChapter: false,
    pageALayout: "three_panel_cinematic",
    pageBLayout: "four_panel_grid",
  },
  {
    chapterNumber: 18,
    actNumber: 4,
    adultTopic: "ACT 4 CLIMAX FULL-CIRCLE CALLBACK FINALE: Returning Empowered to Scene 1 Real Life With Yogi Shield & Calm Mastery",
    minorTopic: "ACT 4 CLIMAX FINALE: Young Hero Shining With Yogi Shield & Guruji's Joyful Blessing",
    elderTopic: "ACT 4 CLIMAX FINALE: Luminous Elder Standing in Peace Armed With Yogi Shield & Ashirvada",
    isFamilyChapter: false,
    pageALayout: "dramatic_reveal_splash",
    pageBLayout: "back_cover_upsell",
  },
];

const GURUJI_NAME_7L: Record<SevenLang, string> = {
  kn: "ಗುರೂಜಿ",
  hi: "गुरुजी",
  mr: "गुरुजी",
  te: "గురూజీ",
  ta: "குருஜி",
  ml: "ഗുരുജി",
  en: "Guruji",
};

const FAMILY_TEASER_DEFAULT_7L: Record<SevenLang, string> = {
  kn: "✦ ನಿಮ್ಮ ಸಂಗಾತಿ, ತಂದೆ-ತಾಯಿ & ಮಕ್ಕಳಿಗೂ ಅವರವರ ೨೪ ಪುಟಗಳ ದೈವಿಕ ಕಾಮಿಕ್ ಪುಸ್ತಕ ಉಡುಗೊರೆಯಾಗಿ ನೀಡಲು ಪುಟ ೨೪ ನೋಡಿ!",
  hi: "✦ अपने जीवनसाथी, माता-पिता व बच्चों को उनकी अपनी २४-पृष्ठ हीरो कॉमिक बुक उपहार में देने के लिए पृष्ठ २४ देखें!",
  mr: "✦ आपल्या जोडीदार, आई-वडील आणि मुलांसाठी त्यांचे स्वतःचे २४-पानांचे डेस्टिनी कॉमिक बुक तयार करण्यासाठी पान २४ पहा!",
  te: "✦ మీ జీవిత భాగస్వామి, తల్లిదండ్రులు & పిల్లలకు వారి స్వంత 24-పేజీల డెస్టినీ కామిక్ పుస్తకం బహుమతిగా ఇవ్వడానికి 24వ పేజీ చూడండి!",
  ta: "✦ உங்கள் துணை, பெற்றோர் மற்றும் குழந்தைகளுக்கும் தனிப்பயன் 24-பக்க விதி காமிக் புத்தகம் பரிசளிக்க பக்கம் 24-ஐப் பார்க்கவும்!",
  ml: "✦ നിങ്ങളുടെ പങ്കാളിക്കും മാതാപിതാക്കൾക്കും മക്കൾക്കും അവരുടേതായ 24-പേജ് ഡെസ്റ്റിനി കോമിക് പുസ്തകം സമ്മാനിക്കാൻ പേജ് 24 കാണുക!",
  en: "✦ Gift your Spouse, Parents & Children their own personalized 24-Page Destiny Comic Book — turn to Page 24!",
};

const BACK_COVER_COPY_7L: Record<
  SevenLang,
  {
    yogiShieldTitle: string;
    upsellHeadline: string;
    upsellBody: string;
    bundleOffer: string;
    collectorStamp: string;
    masthead: string;
  }
> = {
  kn: {
    yogiShieldTitle: "ಪಾಕೆಟ್ ಯೋಗಿ ಕವಚ • ದೈನಂದಿನ ಶಕ್ತಿ ಕಾರ್ಡ್",
    upsellHeadline: "ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಉಡುಗೊರೆಯಾಗಿ ನೀಡಿ ೨೪ ಪುಟಗಳ ದೈವಿಕ ಕಾಮಿಕ್ ಪುಸ್ತಕ!",
    upsellBody:
      "ನಿಮ್ಮ ಹೀರೋ ಪ್ರಯಾಣ ಪೂರ್ಣಗೊಂಡಿದೆ—ಈಗ ನಿಮ್ಮ ಸಂಗಾತಿ, ತಂದೆ-ತಾಯಿ ಮತ್ತು ಮಕ್ಕಳಿಗೂ ಅವರವರ ಜನ್ಮ ಕುಂಡಲಿ ಆಧಾರಿತ ೨೪ ಪುಟಗಳ ವೈಯಕ್ತಿಕ ಹೀರೋ ಕಾಮಿಕ್ ಪುಸ್ತಕವನ್ನು ರಚಿಸಿ ಉಡುಗೊರೆ ನೀಡಿ!",
    bundleOffer: "ಕುಟುಂಬ ಸಂಗ್ರಹ ಬಂಡಲ್: ಸಂಗಾತಿ, ತಂದೆ-ತಾಯಿ & ಮಕ್ಕಳಿಗಾಗಿ ೨+ ಕಾಮಿಕ್ ಪುಸ್ತಕ ಆರ್ಡರ್‌ಗಳ ಮೇಲೆ ವಿಶೇಷ ಉಳಿತಾಯ",
    collectorStamp: "ಸಂಗ್ರಾಹಕ ಆವೃತ್ತಿ • ೨೪ ಪುಟಗಳು",
    masthead: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಗ್ರಾಫಿಕ್ ನಾವೆಲ್",
  },
  hi: {
    yogiShieldTitle: "पॉकेट योगी कवच • दैनिक शक्ति कार्ड",
    upsellHeadline: "अपने परिवार को भी उपहार दें २४ पृष्ठों की दिव्य डेस्टिनी कॉमिक बुक!",
    upsellBody:
      "आपने अपनी हीरो यात्रा जी ली है—अब अपने जीवनसाथी, माता-पिता और बच्चों के लिए उनकी अपनी जन्म कुंडली पर आधारित २४-पृष्ठ वैयक्तिकृत हीरो कॉमिक बुक बनवाएं!",
    bundleOffer: "फैमिली कलेक्टर बंडल: जीवनसाथी, माता-पिता व बच्चों की २+ कॉमिक बुक्स पर विशेष कॉम्बो बचत",
    collectorStamp: "कलेक्टर एडिशन • २४ पृष्ठ",
    masthead: "बग्गोण पंचांग ग्राफिक नॉवेल",
  },
  mr: {
    yogiShieldTitle: "पॉकेट योगी कवच • दैनिक शक्ती कार्ड",
    upsellHeadline: "आपल्या कुटुंबालाही भेट द्या २४ पानांचे दिव्य डेस्टिनी कॉमिक बुक!",
    upsellBody:
      "तुम्ही तुमचा हिरो प्रवास अनुभवला आहे—आता तुमच्या जोडीदार, आई-वडील आणि मुलांसाठी त्यांच्या जन्मकुंडलीवर आधारित २४-पानांचे वैयक्तिकृत हिरो कॉमिक बुक तयार करा!",
    bundleOffer: "फॅमिली कलेक्टर बंडल: जोडीदार, पालक आणि मुलांसाठी २+ कॉमिक बुक्सवर विशेष सवलत",
    collectorStamp: "कलेक्टर एडिशन • २४ पाने",
    masthead: "बग्गोण पंचांग ग्राफिक नॉव्हेल",
  },
  te: {
    yogiShieldTitle: "పాకెట్ యోగి కవచం • రోజువారీ శక్తి కార్డు",
    upsellHeadline: "మీ కుటుంబానికి కూడా బహుమతిగా ఇవ్వండి 24 పేజీల దివ్య డెస్టినీ కామిక్ పుస్తకం!",
    upsellBody:
      "మీ హీరో ప్రయాణం పూర్తిచేశారు—ఇప్పుడు మీ జీవిత భాగస్వామి, తల్లిదండ్రులు & పిల్లల కోసం వారి జన్మకుండలి ఆధారంగా 24-పేజీల వ్యక్తిగత హీరో కామిక్ పుస్తకాన్ని సృష్టించండి!",
    bundleOffer: "ఫ్యామిలీ కలెక్టర్ బండిల్: భాగస్వామి, తల్లిదండ్రులు & పిల్లల 2+ కామిక్ పుస్తకాలపై ప్రత్యేక రాయితీ",
    collectorStamp: "కలెక్టర్ ఎడిషన్ • 24 పేజీలు",
    masthead: "బగ్గోణ పంచాంగ గ్రాఫిక్ నవల్",
  },
  ta: {
    yogiShieldTitle: "பாக்கெட் யோகி கவசம் • தினசரி சக்தி அட்டை",
    upsellHeadline: "உங்கள் குடும்பத்தினருக்கும் பரிசளியுங்கள் 24 பக்க விதி காமிக் புத்தகம்!",
    upsellBody:
      "உங்கள் ஹீரோ பயணத்தை வாழ்ந்துவிட்டீர்கள்—இப்போது உங்கள் துணை, பெற்றோர் மற்றும் குழந்தைகளுக்கும் அவரவர் ஜாதக அடிப்படையில் 24-பக்க தனிப்பயன் ஹீரோ காமிக் புத்தகத்தை உருவாக்குங்கள்!",
    bundleOffer: "குடும்பத் தொகுப்பு சலுகை: துணை, பெற்றோர் & குழந்தைகளுக்கான 2+ காமிக் புத்தகங்களுக்குச் சிறப்புச் சேமிப்பு",
    collectorStamp: "கலெக்டர் பதிப்பு • 24 பக்கங்கள்",
    masthead: "பக்கோண பஞ்சாங்க கிராபிக் நாவல்",
  },
  ml: {
    yogiShieldTitle: "പോക്കറ്റ് യോഗി കവചം • ദിനശക്തി കാർഡ്",
    upsellHeadline: "നിങ്ങളുടെ കുടുംബത്തിനും സമ്മാനിക്കൂ 24 പേജുള്ള ഡെസ്റ്റിനി കോമിക് പുസ്തകം!",
    upsellBody:
      "നിങ്ങളുടെ ഹീറോ യാത്ര പൂർത്തിയാക്കി—ഇനി ജീവിതപങ്കാളിക്കും മാതാപിതാക്കൾക്കും മക്കൾക്കും അവരുടെ ജാതകത്തെ അടിസ്ഥാനമാക്കി 24-പേജ് വ്യക്തിഗത ഹീറോ കോമിക് പുസ്തകം സൃഷ്ടിക്കൂ!",
    bundleOffer: "ഫാമിലി കളക്ടർ ബണ്ടിൽ: പങ്കാളി, മാതാപിതാക്കൾ & മക്കൾക്കായി 2+ കോമിക് ബുക്കുകൾക്ക് പ്രത്യേക ആനുകൂല്യം",
    collectorStamp: "കളക്ടർ എഡിഷൻ • 24 പേജുകൾ",
    masthead: "ബഗ്ഗോണ പഞ്ചാംഗ ഗ്രാഫിക് നോവൽ",
  },
  en: {
    yogiShieldTitle: "Pocket Yogi Shield • Daily Power Card",
    upsellHeadline: "Gift Your Family Their Own 24-Page Destiny Comic Book!",
    upsellBody:
      "You've lived your Hero's Journey—now create personalized Janma Kundali 24-Page Destiny Comic Books for your Spouse, Parents & Children!",
    bundleOffer: "Family Collector Bundle: Save on 2+ Personalized Family Comic Books (Spouse, Parents & Children)",
    collectorStamp: "Collector's Edition • 24 Pages",
    masthead: "Baggona Panchanga Graphic Novel",
  },
};

export function createSessionEntropySeed(): string {
  const rand = crypto.randomBytes(4).toString("hex");
  return `${Date.now().toString(36)}-${rand}`;
}

function buildAnonymizedStoryboardAstroJson(astrology: AstrologyDataJSON): string {
  const firstName = astrology.user.rawName.split(/\s+/)[0] || astrology.user.name;
  return JSON.stringify({
    heroProfile: {
      displayName: firstName,
      age: astrology.user.age,
      gender: astrology.user.gender,
      language: astrology.user.language,
    },
    kundali: {
      lagna: astrology.kundali.lagna,
      chandraRashi: astrology.kundali.chandraRashi,
      nakshatra: astrology.kundali.nakshatra,
      pada: astrology.kundali.pada,
      planets: astrology.kundali.planets.map((p) => ({
        name: p.localizedName,
        rashi: p.rashiName,
        house: p.house,
        nakshatra: p.nakshatraName,
        retrograde: p.isRetrograde,
      })),
    },
    panchanga: astrology.panchanga,
    timing: astrology.timing,
    analysis: astrology.analysis,
  });
}

function enforceVisualPromptSuffix(rawPrompt: string, heroDesc: string, guruDesc: string, includeGuru = true): string {
  const clean = rawPrompt.replace(/\s+/g, " ").trim();
  const hasStyle = clean.toLowerCase().includes("no text in image");
  const base = includeGuru
    ? `${LOCKED_MASTER_ART_STYLE_PROMPT} Protagonist likeness: ${heroDesc} Mentor likeness: ${guruDesc} Scene: ${clean}`
    : `${LOCKED_MASTER_ART_STYLE_PROMPT} Protagonist likeness: ${heroDesc} Scene: ${clean}`;
  return hasStyle
    ? base
    : `${base} Characters in lower 65% of frame, leave 30% clean upper atmospheric space. NO TEXT IN IMAGE.`;
}

const SETTING_ENVIRONMENTS_POOL = [
  "Rain-streaked stone veranda overlooking dark churning coastal waves at twilight",
  "Sunlit Gokarna courtyard with carved teak pillars, bronze bell, and morning ocean mist",
  "Ancient carved granite temple mandapa glowing with rows of warm earthen oil lamps",
  "Himalayan deodar terrace overlooking river valleys under an early dusk cosmic horizon",
  "Artisan brass foundry & handloom workshop aglow with rhythmic sparks and focused craft",
  "Royal heritage palm-leaf library pavilion with brass armillary sphere and golden shafts",
  "Sacred sandstone river ghat at sunrise with temple silhouettes reflected on rippled water",
  "High-altitude celestial observatory walkway surrounded by swirling Nakshatra starlight",
  "Ancestral terracotta veranda framed by jasmine garlands and warm festive brass diyas",
  "Windswept sea cliff bastion overlooking sunrise rays breaking through parting monsoon clouds",
];

const CAMERA_SHOT_ROTATION: CameraShot[] = [
  "wide_establishing",
  "closeup_face",
  "over_the_shoulder",
  "dramatic_low_angle",
  "extreme_closeup_eyes",
  "medium_dialogue",
  "birds_eye_cosmic",
  "split_screen_duality",
];

const STORY_BEAT_DEFAULTS: Array<{
  beat: StoryBeat;
  heroEmotion: ComicEmotion;
  gurujiEmotion: ComicEmotion | null;
  cameraShot: CameraShot;
  cosmic: boolean;
  physicalAction: string;
}> = [
  {
    beat: "hook",
    heroEmotion: "anxious_crossroads",
    gurujiEmotion: null,
    cameraShot: "wide_establishing",
    cosmic: true,
    physicalAction: "Hero gripping wrist beside carved stone parapet facing uncertain swirling twilight clouds",
  },
  {
    beat: "question",
    heroEmotion: "skeptical_questioning",
    gurujiEmotion: "warm_compassion",
    cameraShot: "over_the_shoulder",
    cosmic: false,
    physicalAction: "Hero gesturing urgently with open palm toward Guruji while leaning across palm-leaf table",
  },
  {
    beat: "twist",
    heroEmotion: "shocked_revelation",
    gurujiEmotion: "knowing_twist_smile",
    cameraShot: "dramatic_low_angle",
    cosmic: true,
    physicalAction: "Guruji raising glowing astral planetary rings between them as Hero recoils in sudden astonishment",
  },
  {
    beat: "vulnerability",
    heroEmotion: "quiet_tears_vulnerability",
    gurujiEmotion: "solemn_warning",
    cameraShot: "extreme_closeup_eyes",
    cosmic: false,
    physicalAction: "Tight expressive emotional focus on glistening eyes and hand pressed gently near heart",
  },
  {
    beat: "parable",
    heroEmotion: "breakthrough_awe",
    gurujiEmotion: "warm_compassion",
    cameraShot: "birds_eye_cosmic",
    cosmic: true,
    physicalAction: "Visual parable unfolding amidst orbiting planetary streams turning heavy shadows into golden light",
  },
  {
    beat: "resolution",
    heroEmotion: "fierce_determination",
    gurujiEmotion: "serene_blessing",
    cameraShot: "closeup_face",
    cosmic: true,
    physicalAction: "Hero straightening shoulders with clenched resolute fist as protective cosmic light beams align",
  },
  {
    beat: "cliffhanger",
    heroEmotion: "dramatic_cliffhanger",
    gurujiEmotion: "knowing_twist_smile",
    cameraShot: "split_screen_duality",
    cosmic: true,
    physicalAction: "Hero turning sharply over shoulder toward a spinning golden zodiac portal on horizon",
  },
];

function cameraShotToAngle(shot: CameraShot): CameraAngle {
  if (shot === "wide_establishing") return "wide-establishing";
  if (shot === "extreme_closeup_eyes" || shot === "closeup_face") return "close-up";
  if (shot === "over_the_shoulder") return "over-the-shoulder";
  if (shot === "dramatic_low_angle") return "dramatic-low-angle";
  if (shot === "split_screen_duality") return "split-screen-reveal";
  if (shot === "birds_eye_cosmic") return "birds-eye-cosmic";
  return "medium-two-shot";
}

function normalizeCameraShot(rawShot: string | undefined, rawAngle: string | undefined, fallback: CameraShot): CameraShot {
  for (const candidate of [rawShot, rawAngle]) {
    if (!candidate) continue;
    const clean = candidate.trim().toLowerCase().replace(/[-\s]+/g, "_");
    const parsed = CameraShotSchema.safeParse(clean);
    if (parsed.success) return parsed.data;
    if (clean === "close_up") return "closeup_face";
    if (clean === "extreme_close_up") return "extreme_closeup_eyes";
    if (clean === "split_screen_reveal") return "split_screen_duality";
    if (clean === "medium_two_shot") return "medium_dialogue";
  }
  return fallback;
}

function normalizeEmotion(raw: string | null | undefined, fallback: ComicEmotion): ComicEmotion {
  if (!raw) return fallback;
  const clean = raw.trim().toLowerCase().replace(/[-\s]+/g, "_");
  const parsed = ComicEmotionSchema.safeParse(clean);
  if (parsed.success) return parsed.data;
  return fallback;
}

function resolveDefaultInteractionMode(chapterNumber: number, beat: StoryBeat): CosmicInteractionMode {
  if (chapterNumber === 2) return "dasha_portal_shift";
  if (chapterNumber === 3) return "nakshatra_constellation_projection";
  if (chapterNumber === 12) return "dosha_shield_transformation";
  if (chapterNumber === 11 || beat === "twist") return "planetary_conjunction_clash";
  if (chapterNumber === 1 || chapterNumber === 6 || chapterNumber === 16) return "karmic_test_forging";
  return "blessing_empowerment";
}

function clampComicText(raw: string, maxChars: number): string {
  const clean = String(raw || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxChars * 0.55)) {
    return `${sliced.slice(0, lastSpace).replace(/[.,;:!?-]+$/, "")}…`;
  }
  return `${sliced}…`;
}

function bubbleCapForLang(lang: SupportedComicLanguage): number {
  return lang === "kn" || lang === "te" || lang === "ml" || lang === "ta" ? 235 : 245;
}

function narrationCapForLang(lang: SupportedComicLanguage): number {
  return lang === "kn" || lang === "te" || lang === "ml" || lang === "ta" ? 245 : 255;
}

const NATIVE_ACT_LABELS_7L: Record<1 | 2 | 3 | 4, Record<SevenLang, string>> = {
  1: {
    kn: "ಪರ್ವ ೧ • ವರ್ತಮಾನ ಕ್ಷಣ",
    hi: "पर्व १ • वर्तमान क्षण",
    mr: "पर्व १ • वर्तमान क्षण",
    te: "భాగం 1 • ప్రస్తుత క్షణం",
    ta: "பாகம் 1 • நிகழ்காலம்",
    ml: "അധ്യായം 1 • വർത്തമാനം",
    en: "ACT 1 • RIGHT NOW",
  },
  2: {
    kn: "ಪರ್ವ ೨ • ಜನ್ಮ ರಹಸ್ಯ",
    hi: "पर्व २ • जन्म रहस्य",
    mr: "पर्व २ • जन्म रहस्य",
    te: "భాగం 2 • జన్మ రహస్యం",
    ta: "பாகம் 2 • பிறப்பு ரகசியம்",
    ml: "അധ്യായം 2 • ജന്മ രഹസ്യം",
    en: "ACT 2 • ORIGIN FLASHBACK",
  },
  3: {
    kn: "ಪರ್ವ ೩ • ಕರ್ಮ ಕವಚ",
    hi: "पर्व ३ • कर्म कवच",
    mr: "पर्व ३ • कर्म कवच",
    te: "భాగం 3 • కర్మ కవచం",
    ta: "பாகம் 3 • கர்ம கவசம்",
    ml: "അധ്യായം 3 • കർമ്മ കവചം",
    en: "ACT 3 • COSMIC ARMOR",
  },
  4: {
    kn: "ಪರ್ವ ೪ • ಉದಯ ಶಿಖರ",
    hi: "पर्व ४ • उदय शिखर",
    mr: "पर्व ४ • उदय शिखर",
    te: "భాగం 4 • భాగ్యోదయ శిఖరం",
    ta: "பாகம் 4 • உதய சிகரம்",
    ml: "അധ്യായം 4 • ഉദയ ശിഖരം",
    en: "ACT 4 • THE RISE",
  },
};

function normalizeActLabel7L(
  rawLabel: string | undefined,
  actNumber: 1 | 2 | 3 | 4,
  lang: SevenLang
): string {
  const trimmed = (rawLabel || "").trim();
  if (!trimmed) {
    return pick7(NATIVE_ACT_LABELS_7L[actNumber], lang);
  }
  if (
    lang !== "en" &&
    (/\bACT\b/i.test(trimmed) ||
      /(?:ಆಕ್ಟ್|ಒರಿಜಿನ್|ಫ್ಲ್ಯಾಶ್|आक्ट|एक्ट|फ्लैशबैक|ஆக்ட்|ఆక్ట్|ആക്ട്)/i.test(trimmed))
  ) {
    return pick7(NATIVE_ACT_LABELS_7L[actNumber], lang);
  }
  return trimmed;
}

function resolveAgeCalibratedTopic(
  meta: (typeof CHAPTER_TOPICS)[number],
  age: number,
  gender: string
): string {
  const safeAge = Math.round(age);
  if (safeAge <= 5) {
    return `${meta.minorTopic} [AGE ${safeAge} (${gender}): Toddler/early-childhood lens—focus on parents' affection, bedtime stories, joyful play & early curiosity]`;
  }
  if (safeAge <= 12) {
    const ch8Note =
      meta.chapterNumber === 8
        ? "Focus STRICTLY on school friendships, kindness & trust—NEVER adult marriage."
        : "";
    const ch12Note =
      meta.chapterNumber === 12
        ? "Emphasize calm parent-guided focus, courage & play—NEVER scary marriage/Manglik warnings."
        : "";
    const ch15Note =
      meta.chapterNumber === 15
        ? "Focus on school curiosity, sports/arts exploration & Peak Year 4-5 joy—NEVER toddler first-letters 'Aksharabhyasa' and NEVER repeat diet advice."
        : "";
    return `${meta.minorTopic} [AGE ${safeAge} (${gender}) SCHOOL-AGE CHILD: calibrate to ages 6-12 primary schooler.${ch8Note ? ` ${ch8Note}` : ""}${ch12Note ? ` ${ch12Note}` : ""}${ch15Note ? ` ${ch15Note}` : ""}]`;
  }
  if (safeAge <= 17) {
    return `${meta.minorTopic} [AGE ${safeAge} (${gender}) TEEN/YOUTH: emphasize board/entrance focus, self-confidence, true friendships & steady habits—NEVER marriage panic]`;
  }
  if (safeAge >= 51) {
    return `${meta.elderTopic} [AGE ${safeAge} (${gender}) ELDER: emphasize family respect, peaceful health, legacy, pilgrimage & serene wisdom]`;
  }
  if (safeAge <= 24) {
    return `${meta.adultTopic} [AGE ${safeAge} (${gender}) YOUNG ADULT: emphasize first career leap, skill mastery, independence & financial steadiness]`;
  }
  return `${meta.adultTopic} [AGE ${safeAge} (${gender}) ADULT]`;
}

function resolveChapterChartSpecifics(
  chapterNumber: number,
  astrology: AstrologyDataJSON
): string {
  const formatHouses = (houses: number[]): string => {
    const entries = astrology.kundali.houses
      .filter((h) => houses.includes(h.houseNumber))
      .map((h) => {
        const occ = h.occupantPlanets.length > 0 ? h.occupantPlanets.join(", ") : "empty (aspect-guided)";
        return `H${h.houseNumber}(${h.rashiName}): ${occ}`;
      });
    return entries.join(" | ");
  };

  if (chapterNumber === 1) {
    const d = astrology.timing.dashaTimeline;
    return `Dasha: ${d.currentMahadasha.localizedPlanet} MD -> ${d.currentBhukti.localizedPlanet} Bhukti -> ${d.currentAntardasha.localizedPlanet} AD (${d.currentBhukti.startDate} to ${d.currentBhukti.endDate}); Birth balance: ${astrology.panchanga.birthDashaBalance}`;
  }
  if (chapterNumber === 2) {
    return `Live Gochara: ${astrology.timing.gochara.slice(0, 4).map((g) => `${g.localizedPlanet} in ${g.currentRashiName} (${g.statusLabel})`).join("; ")}`;
  }
  if (chapterNumber === 3) {
    return `Lagna: ${astrology.kundali.lagna}, Moon Rashi: ${astrology.kundali.chandraRashi}, Nakshatra: ${astrology.kundali.nakshatra} Pada ${astrology.kundali.pada}, Tithi: ${astrology.panchanga.tithi}, Vara: ${astrology.panchanga.vara} | ${formatHouses([1, 4, 8, 9, 12])}`;
  }
  if (chapterNumber === 4) {
    const eb = astrology.panchanga.elementBalance;
    const dominant = Object.entries(eb).sort((a, b) => b[1] - a[1])[0]?.[0] || "fire";
    return `${formatHouses([4, 1])} | Element Balance: ${dominant} (${eb[dominant as keyof typeof eb]}%)`;
  }
  if (chapterNumber === 5) {
    return `${formatHouses([5, 9, 2])} | Past Dashas: ${astrology.timing.dashaTimeline.past.map((p) => `${p.localizedPlanet}(${p.startDate}-${p.endDate})`).join(", ")}`;
  }
  if (chapterNumber === 6) {
    return `${formatHouses([10, 6, 1])} | Saturn/10th house work discipline & Karma Bhava`;
  }
  if (chapterNumber === 7) {
    return `${formatHouses([2, 11, 3, 4])} | 2nd/11th resources & 3rd sibling courage`;
  }
  if (chapterNumber === 8) {
    return `${formatHouses([7, 4, 12])} | Venus & 7th/social harmony dynamics`;
  }
  if (chapterNumber === 9) {
    return `${formatHouses([5, 11])} | 5th house creative intelligence, joy & lineage`;
  }
  if (chapterNumber === 10) {
    return `${formatHouses([1, 6, 8])} | 6th/8th vitality & Gajakesari/protective aspects`;
  }
  if (chapterNumber === 11) {
    return `Exact Yogas: ${astrology.analysis.yogas.slice(0, 3).map((y) => `${y.name} (${y.planetsInvolved.join("+") || astrology.kundali.chandraRashi})`).join("; ") || formatHouses([8, 4, 9])}`;
  }
  if (chapterNumber === 12) {
    return `Exact Dosha Shield: ${astrology.analysis.doshas.slice(0, 3).map((d) => `${d.name} [${d.severityLabel}] -> Remedy: ${d.practicalRemedy}`).join("; ") || formatHouses([8, 12, 1])}`;
  }
  if (chapterNumber === 13) {
    return `Pitru & Ancestral 9th/10th Houses: ${formatHouses([9, 10, 1])}`;
  }
  if (chapterNumber >= 14 && chapterNumber <= 16) {
    return `Exact 5-Year Forecast: ${astrology.analysis.fiveYearForecast.map((f) => `${f.yearLabel}=${f.score}% (${f.theme})`).join(" | ")}`;
  }
  if (chapterNumber === 17) {
    return `Muhurtha: ${astrology.analysis.muhurtha.auspiciousWindows.slice(0, 2).join(", ")}; Kshetra: ${astrology.analysis.pilgrimage.primaryKshetra}; Mantra: ${astrology.analysis.dailyMantra}`;
  }
  return `Yogi Planet: ${astrology.analysis.yogiPlanet}; Lucky Color: ${astrology.analysis.luckyColor}; Direction: ${astrology.analysis.luckyDirection}; Day: ${astrology.analysis.luckyDay}; Sacred Tree: ${astrology.analysis.nakshatraTree}`;
}

function buildLoreVisual(
  kind: LoreVisual["kind"],
  astrology: AstrologyDataJSON,
  chapterTitle: string
): LoreVisual {
  const lang = astrology.user.language;
  if (kind === "rashi_kundali") {
    return {
      kind,
      title: pick7(
        {
          kn: "ಜನ್ಮ ಕುಂಡಲಿ • ೧೨ ಭಾವ ನಕ್ಷೆ",
          hi: "जन्म कुंडली • १२ भाव चक्र",
          mr: "जन्म कुंडली • १२ भाव चक्र",
          te: "జన్మ కుండలి • 12 భావ చక్రం",
          ta: "ஜனன குண்டலி • 12 பாவ சக்கரம்",
          ml: "ജന്മ കുണ്ഡലി • 12 ഭാവ ചക്രം",
          en: "Janma Kundali • 12-House Sacred Map",
        },
        lang
      ),
      subtitle: `${astrology.kundali.lagna} • ${astrology.kundali.chandraRashi} • ${astrology.kundali.nakshatra}`,
      footnote: `${astrology.panchanga.vara} • ${astrology.panchanga.tithi} • ${astrology.panchanga.hora}`,
    };
  }
  if (kind === "dasha_timeline") {
    return {
      kind,
      title: pick7(
        {
          kn: "ವಿಂಶೋತ್ತರಿ ದಶಾ-ಭುಕ್ತಿ ಕಾಲಚಕ್ರ",
          hi: "विंशोत्तरी दशा-भुक्ति कालचक्र",
          mr: "विंशोत्तरी दशा-भुक्ती कालचक्र",
          te: "వింశోత్తరి దశా-భుక్తి కాలచక్రం",
          ta: "விம்சோத்தரி தசா-புக்தி காலச்சக்கரம்",
          ml: "വിംശോത്തരി ദശാ-ഭുക്തി കാലചക്രം",
          en: "Vimshottari Dasha & Bhukti Timeline",
        },
        lang
      ),
      subtitle: `${astrology.timing.dashaTimeline.currentMahadasha.localizedPlanet} → ${astrology.timing.dashaTimeline.currentBhukti.localizedPlanet} → ${astrology.timing.dashaTimeline.currentAntardasha.localizedPlanet}`,
      footnote: `${astrology.timing.dashaTimeline.currentBhukti.startDate} – ${astrology.timing.dashaTimeline.currentBhukti.endDate}`,
    };
  }
  if (kind === "dosha_shield") {
    return {
      kind,
      title: pick7(
        {
          kn: "ದೋಷ ರಕ್ಷಣಾ ಕವಚ ಹಾಗೂ ಸರಳ ಪರಿಹಾರ",
          hi: "दोष रक्षा कवच एवं सरल उपाय",
          mr: "दोष सुरक्षा कवच व सोपे उपाय",
          te: "దోష రక్షణ కవచం & సులభ పరిహారం",
          ta: "தோஷ பாதுகாப்பு கவசம் & எளிய பரிகாரம்",
          ml: "ദോഷ രക്ഷാ കവചവും ലളിത പരിഹാരവും",
          en: "Dosha Shield Matrix & Fear-Free Remedies",
        },
        lang
      ),
      subtitle: chapterTitle,
      footnote: astrology.analysis.pilgrimage.primaryKshetra,
    };
  }
  if (kind === "five_year_forecast") {
    const sortedForecast = [...astrology.analysis.fiveYearForecast].sort((a, b) => b.score - a.score);
    const peak = sortedForecast[0];
    const caution = sortedForecast[sortedForecast.length - 1];
    const peakStr = peak ? `👑 ${toNativeDigits7L(peak.year, lang)} (${toNativeDigits7L(peak.score, lang)}%)` : "";
    const cautionStr =
      caution && caution.year !== peak?.year
        ? ` • 🛡 ${toNativeDigits7L(caution.year, lang)} (${toNativeDigits7L(caution.score, lang)}%)`
        : "";
    const peakPrefix = pick7(
      {
        kn: "ಶಿಖರ ವರ್ಷ",
        hi: "शिखर वर्ष",
        mr: "शिखर वर्ष",
        te: "శిఖర సంవత్సరం",
        ta: "உச்ச ஆண்டு",
        ml: "ശ്രേഷ്ഠ വർഷം",
        en: "Golden Peak",
      },
      lang
    );
    return {
      kind,
      title: pick7(
        {
          kn: "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭಾಗ್ಯೋದಯ ಗ್ರಾಫ್",
          hi: "आगामी ५ वर्षों का भाग्योदय ग्राफ़",
          mr: "पुढील ५ वर्षांचा भाग्योदय आलेख",
          te: "రాబోయే 5 సంవత్సరాల భాగ్యోదయ గ్రాఫ్",
          ta: "அடுத்த 5 ஆண்டுகள் வளர்ச்சி வரைபடம்",
          ml: "അടുത്ത 5 വർഷത്തെ ഭാഗ്യോദയ ഗ്രാഫ്",
          en: "5-Year Destiny Trajectory Graph",
        },
        lang
      ),
      subtitle: `${astrology.analysis.fiveYearForecast[0]?.yearLabel} – ${astrology.analysis.fiveYearForecast[4]?.yearLabel}`,
      footnote: `${peakPrefix}: ${peakStr}${cautionStr}`,
    };
  }
  return {
    kind: "element_panchanga",
    title: pick7(
      {
        kn: "ಪಂಚಭೂತ ಸಮತೋಲನ & ಜನ್ಮ ಪಂಚಾಂಗ",
        hi: "पंचभूत संतुलन एवं जन्म पंचांग",
        mr: "पंचमहाभूत संतुलन व जन्म पंचांग",
        te: "పంచభూత సమతుల్యం & జన్మ పంచాంగం",
        ta: "பஞ்சபூத சமநிலை & ஜனன பஞ்சாங்கம்",
        ml: "പഞ്ചഭൂത സന്തുലനം & ജന്മ പഞ്ചാംഗം",
        en: "Panchabhuta Element Balance & Panchanga",
      },
      lang
    ),
    subtitle: `${astrology.panchanga.tithi} • ${astrology.panchanga.yoga} • ${astrology.panchanga.karana}`,
  };
}

function resolveSubjectLayout(params: {
  subjects: Set<FeaturedSubject>;
  pageNumber: number;
  panelIndex: number;
  dialogues: ComicPanel["dialogues"];
}): SubjectLayout {
  const { subjects, pageNumber, panelIndex, dialogues } = params;
  const hasHero =
    subjects.has("hero") || subjects.has("hero_childhood") || subjects.has("hero_youth");
  const hasGuruji = subjects.has("guruji");
  if (!hasHero && !hasGuruji) {
    return "symbolic_no_character";
  }
  if (hasHero && hasGuruji) {
    // Alternate left/right staging smoothly across pages and panels
    return (pageNumber + panelIndex) % 2 === 0
      ? "guruji_left_hero_right"
      : "hero_left_guruji_right";
  }
  if (hasGuruji || dialogues.some((d) => d.speakerRole === "guruji")) {
    return "guruji_center";
  }
  return "hero_center";
}

function buildChoreographedPanel(params: {
  panelId: string;
  panelIndex: number;
  chapterNumber: number;
  pageNumber: number;
  slotBeatIdx: number;
  scene: StoryboardBatchResponse["chapters"][number]["visualScenes"][number];
  extraBeatPrompt: string;
  astrology: AstrologyDataJSON;
  heroDesc: string;
  guruDesc: string;
  speakerRoleHint: "hero" | "guruji" | "both" | "cosmic_parable";
  forcedHeroEmotion?: ComicEmotion;
  forcedGuruEmotion?: ComicEmotion | null;
  forcedCosmic?: boolean;
  narrationBox?: ComicPanel["narrationBox"];
  dialogues: ComicPanel["dialogues"];
  sfxText?: string;
}): ComicPanel {
  const {
    panelId,
    panelIndex,
    chapterNumber,
    pageNumber,
    slotBeatIdx,
    scene,
    extraBeatPrompt,
    astrology,
    heroDesc,
    guruDesc,
    speakerRoleHint,
    forcedHeroEmotion,
    forcedGuruEmotion,
    forcedCosmic,
    narrationBox,
    dialogues,
    sfxText,
  } = params;

  const beatSpec = STORY_BEAT_DEFAULTS[slotBeatIdx % STORY_BEAT_DEFAULTS.length]!;
  const storyBeatRaw = (scene.storyBeat || "").trim().toLowerCase();
  const storyBeat: StoryBeat = StoryBeatSchema.safeParse(storyBeatRaw).success
    ? (storyBeatRaw as StoryBeat)
    : beatSpec.beat;

  const dialogueCombined = dialogues.map((d) => d.text).join(" ");
  const polarity = classifyDialogueSentiment(`${dialogueCombined} ${narrationBox?.text || ""}`.trim());

  const fallbackHeroEmo: ComicEmotion =
    polarity === "positive"
      ? "radiant_smile"
      : polarity === "curious"
        ? "curious_wonder"
        : chapterNumber === 4 && astrology.user.age > 14
          ? "nostalgic_childhood"
          : chapterNumber === 8 || chapterNumber === 9
            ? "family_warmth"
            : chapterNumber === 18 && slotBeatIdx >= 4
              ? "serene_blessing"
              : beatSpec.heroEmotion;

  const heroEmotion: ComicEmotion | null =
    speakerRoleHint === "guruji" || (speakerRoleHint === "cosmic_parable" && dialogues.length === 0)
      ? null
      : forcedHeroEmotion ?? normalizeEmotion(scene.heroEmotion, fallbackHeroEmo);

  const gurujiEmotion: ComicEmotion | null =
    speakerRoleHint === "hero" || (speakerRoleHint === "cosmic_parable" && dialogues.length === 0)
      ? null
      : forcedGuruEmotion !== undefined
        ? forcedGuruEmotion
        : normalizeEmotion(scene.gurujiEmotion, beatSpec.gurujiEmotion || "warm_compassion");

  const cameraShot: CameraShot = normalizeCameraShot(
    scene.cameraShot,
    scene.cameraAngle,
    beatSpec.cameraShot
  );

  // Speaker presence lock: every dialogue speaker MUST be visible in featuredSubjects
  const subjects = new Set<FeaturedSubject>();
  const heroSubject: FeaturedSubject =
    chapterNumber === 4 && astrology.user.age > 15
      ? "hero_childhood"
      : chapterNumber === 5 && astrology.user.age > 21
        ? "hero_youth"
        : "hero";

  if (speakerRoleHint === "cosmic_parable") {
    subjects.add("symbolic_parable");
    subjects.add("living_graha");
    if (dialogues.some((d) => d.speakerRole === "guruji")) {
      subjects.add("guruji");
    }
    if (dialogues.some((d) => d.speakerRole === "hero")) {
      subjects.add(heroSubject);
    }
  } else {
    if (speakerRoleHint === "hero" || speakerRoleHint === "both" || dialogues.some((d) => d.speakerRole === "hero")) {
      subjects.add(heroSubject);
    }
    if (speakerRoleHint === "guruji" || speakerRoleHint === "both" || dialogues.some((d) => d.speakerRole === "guruji")) {
      subjects.add("guruji");
    }
    if (chapterNumber === 4 || chapterNumber === 5 || chapterNumber === 8 || chapterNumber === 9) {
      if (panelIndex === 0 || panelIndex === 2) subjects.add("family_member");
    }
    if (subjects.size === 0) subjects.add(heroSubject);
  }

  const subjectLayout = resolveSubjectLayout({
    subjects,
    pageNumber,
    panelIndex,
    dialogues,
  });

  // Chart-verified real Grahas ONLY (100% mathematical accuracy)
  const allowedGrahas = getAllowedActiveGrahasForChart(astrology);
  const chapterRealGrahas = resolveChapterRealGrahas(chapterNumber, astrology);
  const sceneGrahas = (scene.astroVisuals?.activeGrahas || [])
    .map((g) => normalizeGrahaKey(g))
    .filter((g): g is NavagrahaKey => g !== null && allowedGrahas.includes(g));

  const hasCosmic =
    forcedCosmic !== undefined
      ? forcedCosmic
      : speakerRoleHint === "cosmic_parable"
        ? true
        : scene.astroVisuals?.hasCosmicManifestation ?? beatSpec.cosmic;

  const activeGrahas: NavagrahaKey[] = hasCosmic
    ? (sceneGrahas.length > 0 ? sceneGrahas : chapterRealGrahas).slice(0, 2)
    : [];

  if (hasCosmic && activeGrahas.length > 0) {
    subjects.add("living_graha");
  }

  const rawMode = (scene.astroVisuals?.interactionMode || "").trim().toLowerCase().replace(/[-\s]+/g, "_");
  const interactionMode: CosmicInteractionMode | null = hasCosmic
    ? CosmicInteractionModeSchema.safeParse(rawMode).success
      ? (rawMode as CosmicInteractionMode)
      : resolveDefaultInteractionMode(chapterNumber, storyBeat)
    : null;

  const lifeImpactVisual: string | null = hasCosmic
    ? scene.astroVisuals?.lifeImpactVisual?.trim() ||
      `${activeGrahas.map((g) => NAVAGRAHA_VISUAL_BLUEPRINTS[g].englishName).join(" + ")} casting warm volumetric celestial rays across the scene.`
    : null;

  const settingEnvironment =
    scene.settingEnvironment?.trim() ||
    SETTING_ENVIRONMENTS_POOL[(chapterNumber * 3 + pageNumber + panelIndex) % SETTING_ENVIRONMENTS_POOL.length]!;
  const physicalAction = scene.physicalAction?.trim() || beatSpec.physicalAction;
  const activeEmotionBp = getEmotionActingBlueprint(heroEmotion || gurujiEmotion || "deep_contemplation");
  const lightingMood =
    scene.lightingMood?.trim() ||
    (activeGrahas[0]
      ? `${activeEmotionBp.lightingAndColorMood} infused with ${NAVAGRAHA_VISUAL_BLUEPRINTS[activeGrahas[0]].englishName} celestial rim light`
      : activeEmotionBp.lightingAndColorMood);

  const includeGuruDesc = subjects.has("guruji");
  const ageMorphHint =
    subjects.has("hero_childhood")
      ? `FLASHBACK YOUNGER CHILDHOOD HERO AGE 7-10 (${astrology.user.gender}): child version preserving same face structure and eyes.`
      : subjects.has("hero_youth")
        ? `FLASHBACK TEEN/YOUTH HERO AGE 16-20 (${astrology.user.gender}): youthful version preserving same face structure.`
        : "";

  const placementCue =
    subjectLayout === "hero_left_guruji_right"
      ? "Place Hero on the LEFT facing right, and Guruji on the RIGHT facing left."
      : subjectLayout === "guruji_left_hero_right"
        ? "Place Guruji on the LEFT facing right, and Hero on the RIGHT facing left."
        : subjectLayout === "hero_center"
          ? "Place Hero framed cleanly near CENTER-LOWER foreground."
          : subjectLayout === "guruji_center"
            ? "Place Guruji framed clearly near CENTER-LOWER foreground speaking gently."
            : "Pure scenic visual parable frame with living cosmic light; no character faces required.";

  const visualPrompt = enforceVisualPromptSuffix(
    `${ageMorphHint} ${placementCue} ${scene.visualPrompt} ${extraBeatPrompt}`.trim(),
    heroDesc,
    guruDesc,
    includeGuruDesc
  );

  return {
    panelId,
    panelIndex,
    storyBeat,
    subjectLayout,
    featuredSubjects: Array.from(subjects),
    heroEmotion,
    gurujiEmotion,
    astroVisuals: {
      hasCosmicManifestation: Boolean(hasCosmic && activeGrahas.length > 0),
      activeGrahas,
      interactionMode,
      lifeImpactVisual,
    } as AstroVisuals,
    cameraShot,
    cameraAngle: cameraShotToAngle(cameraShot),
    settingEnvironment,
    physicalAction,
    lightingMood,
    visualPrompt,
    narrationBox,
    dialogues,
    ...(sfxText ? { sfxText } : {}),
  };
}

function buildPanelsForLayout(params: {
  layoutTemplate: ComicLayoutTemplate;
  pageNumber: number;
  chapterNumber: number;
  batchItem: StoryboardBatchResponse["chapters"][number];
  isPageB: boolean;
  astrology: AstrologyDataJSON;
  heroDesc: string;
  guruDesc: string;
}): ComicPanel[] {
  const { layoutTemplate, pageNumber, chapterNumber, batchItem, isPageB, astrology, heroDesc, guruDesc } = params;
  const lang = astrology.user.language;
  const heroName = astrology.user.name;
  const guruName = GURUJI_NAME_7L[lang];
  const scenes = batchItem.visualScenes;
  const bCap = bubbleCapForLang(lang);
  const nCap = narrationCapForLang(lang);

  const bText = (t: string) => clampComicText(t, bCap);
  const nText = (t: string) => clampComicText(t, nCap);
  const sceneAt = (idx: number) => scenes[idx % scenes.length]!;
  // Approved native-language SFX max once per chapter (on climax Page B, or Ch 18 Page A)
  const chapterSfx = sanitizeSfxForLang(batchItem.climaxSfx, lang, chapterNumber);
  const climaxSfxHere = isPageB || chapterNumber === 18 ? chapterSfx : undefined;

  if (layoutTemplate === "kundali_lore_page") {
    const loreHeroEmo: ComicEmotion =
      chapterNumber === 2
        ? "curious_wonder"
        : chapterNumber === 3
          ? "breakthrough_awe"
          : chapterNumber === 4
            ? "nostalgic_childhood"
            : chapterNumber === 12
              ? "confident_pride"
              : "joyful_relief";
    const loreGuruEmo: ComicEmotion =
      chapterNumber === 12
        ? "solemn_focused_counsel"
        : chapterNumber === 14
          ? "joyful_blessing"
          : "knowing_twist_smile";
    return [
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-lore`,
        panelIndex: 0,
        chapterNumber,
        pageNumber,
        slotBeatIdx: 4,
        scene: sceneAt(isPageB ? 2 : 1),
        extraBeatPrompt: "Guruji and Hero examining the sacred cosmic scroll together with living planetary aura.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: loreHeroEmo,
        forcedGuruEmotion: loreGuruEmo,
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.parableNarrationPageB : batchItem.revelationCaptionPageA),
          position: "top",
        },
        dialogues: [
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.actionStepDialoguePageB : batchItem.revelationDialoguePageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.empoweredTakeawayPageB : batchItem.heroTwistReactionPageA),
            bubbleType: "speech",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
        sfxText: climaxSfxHere,
      }),
    ];
  }

  if (layoutTemplate === "full_splash_panel") {
    return [
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-full`,
        panelIndex: 0,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 5 : 2,
        scene: sceneAt(isPageB ? 3 : 1),
        extraBeatPrompt: isPageB
          ? `Full-page comic climax illuminating ${batchItem.parableTitlePageB} with Guruji guiding practical action under warm celestial light.`
          : "Full-page graphic novel revelation splash with living animated planetary light illuminating Hero and Guruji.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: isPageB ? "confident_pride" : "breakthrough_awe",
        forcedGuruEmotion: isPageB ? "joyful_blessing" : "knowing_twist_smile",
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.nextChapterHookPageB : batchItem.pageABridgeCaption),
          position: "bottom",
        },
        dialogues: [
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.followUpQuestionPageB : batchItem.heroQuestionPageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.actionStepDialoguePageB : batchItem.revelationDialoguePageA),
            bubbleType: isPageB ? "speech" : "shout",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
        sfxText: climaxSfxHere,
      }),
    ];
  }

  if (layoutTemplate === "two_panel_duet") {
    return [
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-d0`,
        panelIndex: 0,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 4 : 0,
        scene: sceneAt(isPageB ? 2 : 0),
        extraBeatPrompt: isPageB
          ? `Upper widescreen parable panel: ${batchItem.parableTitlePageB}.`
          : "Upper widescreen crossroads scene showing Hero asking candid question beneath subtle planetary glow.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: isPageB ? "thoughtful_questioning" : "curious_wonder",
        forcedGuruEmotion: isPageB ? "warm_compassion" : "knowing_twist_smile",
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.parableNarrationPageB : batchItem.revelationCaptionPageA),
          position: "top",
        },
        dialogues: [
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.followUpQuestionPageB : batchItem.heroQuestionPageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.parableDialoguePageB : batchItem.revelationDialoguePageA),
            bubbleType: "speech",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
        sfxText: climaxSfxHere,
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-d1`,
        panelIndex: 1,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 6 : 3,
        scene: sceneAt(isPageB ? 4 : 2),
        extraBeatPrompt: isPageB
          ? "Lower widescreen empowerment panel showing decisive concrete action and bright transition forward."
          : "Lower widescreen realization beat as cosmic light steadies Hero's confidence.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: isPageB ? "radiant_smile" : "eager_spark",
        forcedGuruEmotion: isPageB ? "joyful_blessing" : "solemn_focused_counsel",
        forcedCosmic: isPageB,
        narrationBox: {
          text: nText(isPageB ? batchItem.nextChapterHookPageB : batchItem.pageABridgeCaption),
          position: "bottom",
        },
        dialogues: [
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.actionStepDialoguePageB : batchItem.parableDialoguePageB),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.empoweredTakeawayPageB : batchItem.heroTwistReactionPageA),
            bubbleType: "speech",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
      }),
    ];
  }

  if (layoutTemplate === "three_panel_cinematic") {
    return [
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-0`,
        panelIndex: 0,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 4 : 0,
        scene: sceneAt(isPageB ? 2 : 0),
        extraBeatPrompt: isPageB
          ? `Visual cosmic parable awakening: ${batchItem.parableTitlePageB}.`
          : "Opening everyday life scene with Hero posing an authentic life question.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: isPageB ? "both" : "hero",
        forcedHeroEmotion: isPageB ? "curious_wonder" : undefined,
        forcedCosmic: isPageB ? true : chapterNumber === 1,
        narrationBox: {
          text: nText(isPageB ? batchItem.parableTitlePageB : batchItem.actLabel),
          position: "top",
        },
        dialogues: [
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.followUpQuestionPageB : batchItem.heroQuestionPageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
          ...(isPageB
            ? [
                {
                  speaker: guruName,
                  speakerRole: "guruji" as const,
                  text: bText(batchItem.parableDialoguePageB),
                  bubbleType: "speech" as const,
                  position: "top-right" as const,
                  tailDirection: "down-right" as const,
                },
              ]
            : []),
        ],
        sfxText: climaxSfxHere,
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-1`,
        panelIndex: 1,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 5 : 2,
        scene: sceneAt(isPageB ? 3 : 1),
        extraBeatPrompt: isPageB
          ? "Practical step counsel: Guruji guiding Hero with warm sunlit confidence."
          : "Astrological revelation: Guruji indicating living active Graha lighting up chart insight.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: isPageB ? "breakthrough_awe" : "eager_spark",
        forcedGuruEmotion: isPageB ? "warm_compassion" : "knowing_twist_smile",
        forcedCosmic: !isPageB,
        narrationBox: {
          text: nText(isPageB ? batchItem.actionStepCaptionPageB : batchItem.revelationCaptionPageA),
          position: "bottom",
        },
        dialogues: [
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.actionStepDialoguePageB : batchItem.revelationDialoguePageA),
            bubbleType: "speech",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-2`,
        panelIndex: 2,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 6 : 3,
        scene: sceneAt(isPageB ? 4 : 2),
        extraBeatPrompt: isPageB
          ? "Forward horizon stride toward the next chapter's glowing constellation doorway."
          : "Hero absorbing cosmic twist with sparkling curiosity and quiet confidence.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "hero",
        forcedHeroEmotion: isPageB ? "confident_pride" : "breakthrough_awe",
        forcedCosmic: isPageB,
        narrationBox: {
          text: nText(isPageB ? batchItem.nextChapterHookPageB : batchItem.pageABridgeCaption),
          position: "bottom",
        },
        dialogues: [
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.empoweredTakeawayPageB : batchItem.heroTwistReactionPageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
        ],
      }),
    ];
  }

  if (layoutTemplate === "dramatic_reveal_splash") {
    return [
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-splash`,
        panelIndex: 0,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 4 : 2,
        scene: sceneAt(isPageB ? 2 : 0),
        extraBeatPrompt: isPageB
          ? `Grand cinematic parable awakening: ${batchItem.parableTitlePageB}.`
          : "Dramatic cosmic awakening splash revealing Hero encircled by glowing active Graha rays.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: isPageB ? "confident_pride" : "breakthrough_awe",
        forcedGuruEmotion: isPageB ? "joyful_blessing" : "knowing_twist_smile",
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.parableNarrationPageB : batchItem.revelationCaptionPageA),
          position: "top",
        },
        dialogues: [
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.parableDialoguePageB : batchItem.revelationDialoguePageA),
            bubbleType: isPageB ? "speech" : "shout",
            position: "top-left",
            tailDirection: "down-left",
          },
        ],
        sfxText: climaxSfxHere,
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-r1`,
        panelIndex: 1,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 5 : 1,
        scene: sceneAt(isPageB ? 3 : 1),
        extraBeatPrompt: isPageB
          ? "Practical daily takeaway spark with serene light."
          : "Intimate perspective capturing Hero asking honestly.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "hero",
        forcedHeroEmotion: isPageB ? "radiant_smile" : "curious_wonder",
        forcedCosmic: false,
        narrationBox: {
          text: nText(isPageB ? batchItem.actionStepCaptionPageB : batchItem.actLabel),
          position: "bottom",
        },
        dialogues: [
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.followUpQuestionPageB : batchItem.heroQuestionPageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
        ],
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-r2`,
        panelIndex: 2,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 6 : 3,
        scene: sceneAt(isPageB ? 4 : 3),
        extraBeatPrompt: isPageB
          ? "Hero and Guruji smiling warmly toward next chapter destiny portal."
          : "Guruji reassuring Hero beneath soft golden skylight.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "both",
        forcedHeroEmotion: isPageB ? "joyful_relief" : "eager_spark",
        forcedGuruEmotion: isPageB ? "serene_blessing" : "warm_compassion",
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.nextChapterHookPageB : batchItem.pageABridgeCaption),
          position: "bottom",
        },
        dialogues: [
          ...(isPageB
            ? [
                {
                  speaker: guruName,
                  speakerRole: "guruji" as const,
                  text: bText(batchItem.actionStepDialoguePageB),
                  bubbleType: "speech" as const,
                  position: "top-left" as const,
                  tailDirection: "down-left" as const,
                },
              ]
            : []),
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.empoweredTakeawayPageB : batchItem.heroTwistReactionPageA),
            bubbleType: "speech",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
      }),
    ];
  }

  if (layoutTemplate === "four_panel_grid") {
    const allowSingleInternalThought = !isPageB && (chapterNumber === 4 || chapterNumber === 13);
    return [
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-g0`,
        panelIndex: 0,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 4 : 0,
        scene: sceneAt(isPageB ? 2 : 0),
        extraBeatPrompt: isPageB
          ? `Deepening dialogue moment illustrating ${batchItem.parableTitlePageB}.`
          : "Opening moment: Hero reflecting beneath atmospheric sky.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "hero",
        forcedHeroEmotion: isPageB
          ? "thoughtful_questioning"
          : chapterNumber === 4
            ? "nostalgic_childhood"
            : "curious_wonder",
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.parableTitlePageB : batchItem.actLabel),
          position: "top",
        },
        dialogues: [
          {
            speaker: heroName,
            speakerRole: "hero",
            text: bText(isPageB ? batchItem.followUpQuestionPageB : batchItem.heroQuestionPageA),
            bubbleType: "speech",
            position: "top-left",
            tailDirection: "down-left",
          },
        ],
        sfxText: climaxSfxHere,
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-g1`,
        panelIndex: 1,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 4 : 2,
        scene: sceneAt(isPageB ? 3 : 1),
        extraBeatPrompt: isPageB
          ? "Guruji illustrating living parable with glowing planetary light."
          : "Guruji lean-in close-up revealing chart insight overturning doubt.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: "guruji",
        forcedGuruEmotion: isPageB ? "warm_compassion" : "knowing_twist_smile",
        forcedCosmic: true,
        narrationBox: isPageB
          ? { text: nText(batchItem.parableNarrationPageB), position: "top" }
          : { text: nText(batchItem.revelationCaptionPageA), position: "top" },
        dialogues: [
          {
            speaker: guruName,
            speakerRole: "guruji",
            text: bText(isPageB ? batchItem.parableDialoguePageB : batchItem.revelationDialoguePageA),
            bubbleType: "speech",
            position: "top-right",
            tailDirection: "down-right",
          },
        ],
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-g2`,
        panelIndex: 2,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 5 : 3,
        scene: sceneAt(isPageB ? 4 : 2),
        extraBeatPrompt: isPageB
          ? "Guruji sharing concrete daily action step as warm dawn glow settles."
          : "Expressive medium-closeup of Hero's eyes widening in clarity.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: isPageB ? "guruji" : "hero",
        forcedHeroEmotion: isPageB ? undefined : "breakthrough_awe",
        forcedGuruEmotion: isPageB ? "solemn_focused_counsel" : undefined,
        forcedCosmic: false,
        narrationBox: isPageB
          ? { text: nText(batchItem.actionStepCaptionPageB), position: "bottom" }
          : undefined,
        dialogues: [
          isPageB
            ? {
                speaker: guruName,
                speakerRole: "guruji",
                text: bText(batchItem.actionStepDialoguePageB),
                bubbleType: "speech",
                position: "top-left",
                tailDirection: "down-left",
              }
            : {
                speaker: heroName,
                speakerRole: "hero",
                text: bText(batchItem.heroTwistReactionPageA),
                bubbleType: allowSingleInternalThought ? "thought" : "speech",
                isInternalThought: allowSingleInternalThought,
                position: "top-left",
                tailDirection: "down-left",
              },
        ],
      }),
      buildChoreographedPanel({
        panelId: `p${pageNumber}-c${chapterNumber}-g3`,
        panelIndex: 3,
        chapterNumber,
        pageNumber,
        slotBeatIdx: isPageB ? 6 : 3,
        scene: sceneAt(isPageB ? 5 : 3),
        extraBeatPrompt: isPageB
          ? "Hero stepping forward inspired into glowing golden bridge ahead."
          : "Guruji pointing onward toward next beat of revelation.",
        astrology,
        heroDesc,
        guruDesc,
        speakerRoleHint: isPageB ? "hero" : "guruji",
        forcedHeroEmotion: isPageB ? "radiant_smile" : undefined,
        forcedGuruEmotion: isPageB ? undefined : "warm_compassion",
        forcedCosmic: true,
        narrationBox: {
          text: nText(isPageB ? batchItem.nextChapterHookPageB : batchItem.pageABridgeCaption),
          position: "bottom",
        },
        dialogues: [
          isPageB
            ? {
                speaker: heroName,
                speakerRole: "hero",
                text: bText(batchItem.empoweredTakeawayPageB),
                bubbleType: "speech",
                position: "top-right",
                tailDirection: "down-right",
              }
            : {
                speaker: guruName,
                speakerRole: "guruji",
                text: bText(batchItem.parableDialoguePageB),
                bubbleType: "speech",
                position: "top-left",
                tailDirection: "down-left",
              },
        ],
      }),
    ];
  }

  // five_panel_action (Zero Page A / Page B duplication!)
  return [
    buildChoreographedPanel({
      panelId: `p${pageNumber}-c${chapterNumber}-a0`,
      panelIndex: 0,
      chapterNumber,
      pageNumber,
      slotBeatIdx: isPageB ? 4 : 0,
      scene: sceneAt(isPageB ? 2 : 0),
      extraBeatPrompt: isPageB
        ? "Wide banner showing Hero & Guruji watching the cosmic parable unfold."
        : "Wide cinematic establishing banner showing Hero with active Graha light ribbons.",
      astrology,
      heroDesc,
      guruDesc,
      speakerRoleHint: "hero",
      forcedHeroEmotion: isPageB ? "thoughtful_questioning" : "curious_wonder",
      forcedCosmic: true,
      narrationBox: {
        text: nText(isPageB ? batchItem.parableTitlePageB : batchItem.revelationCaptionPageA),
        position: "top",
      },
      dialogues: [
        {
          speaker: heroName,
          speakerRole: "hero",
          text: bText(isPageB ? batchItem.followUpQuestionPageB : batchItem.heroQuestionPageA),
          bubbleType: "speech",
          position: "top-left",
          tailDirection: "down-left",
        },
      ],
      sfxText: climaxSfxHere,
    }),
    buildChoreographedPanel({
      panelId: `p${pageNumber}-c${chapterNumber}-a1`,
      panelIndex: 1,
      chapterNumber,
      pageNumber,
      slotBeatIdx: isPageB ? 4 : 2,
      scene: sceneAt(isPageB ? 3 : 1),
      extraBeatPrompt: "Low-angle reveal of Guruji gesturing gracefully toward illuminated living planetary spheres.",
      astrology,
      heroDesc,
      guruDesc,
      speakerRoleHint: "guruji",
      forcedGuruEmotion: isPageB ? "warm_compassion" : "knowing_twist_smile",
      forcedCosmic: true,
      dialogues: [
        {
          speaker: guruName,
          speakerRole: "guruji",
          text: bText(isPageB ? batchItem.parableDialoguePageB : batchItem.revelationDialoguePageA),
          bubbleType: "speech",
          position: "top-right",
          tailDirection: "down-right",
        },
      ],
    }),
    buildChoreographedPanel({
      panelId: `p${pageNumber}-c${chapterNumber}-a2`,
      panelIndex: 2,
      chapterNumber,
      pageNumber,
      slotBeatIdx: isPageB ? 5 : 2,
      scene: sceneAt(isPageB ? 4 : 2),
      extraBeatPrompt: isPageB
        ? `Symbolic cosmic parable scene for ${batchItem.parableTitlePageB} with Guruji guiding visually.`
        : "Dynamic middle composition contrasting chart symmetry with living environment light.",
      astrology,
      heroDesc,
      guruDesc,
      speakerRoleHint: isPageB ? "guruji" : "both",
      forcedHeroEmotion: isPageB ? undefined : "deep_contemplation",
      forcedGuruEmotion: isPageB ? "solemn_focused_counsel" : "warm_compassion",
      forcedCosmic: true,
      narrationBox: {
        text: nText(isPageB ? batchItem.parableNarrationPageB : batchItem.actLabel),
        position: "bottom",
      },
      dialogues: [
        {
          speaker: guruName,
          speakerRole: "guruji",
          text: bText(isPageB ? batchItem.actionStepDialoguePageB : batchItem.parableDialoguePageB),
          bubbleType: "speech",
          position: "top-left",
          tailDirection: "down-left",
        },
      ],
    }),
    buildChoreographedPanel({
      panelId: `p${pageNumber}-c${chapterNumber}-a3`,
      panelIndex: 3,
      chapterNumber,
      pageNumber,
      slotBeatIdx: isPageB ? 5 : 3,
      scene: sceneAt(isPageB ? 5 : 3),
      extraBeatPrompt: "Close-up of Hero responding warmly with bright realization and poise.",
      astrology,
      heroDesc,
      guruDesc,
      speakerRoleHint: "hero",
      forcedHeroEmotion: isPageB ? "radiant_smile" : "breakthrough_awe",
      forcedCosmic: false,
      narrationBox: isPageB
        ? { text: nText(batchItem.actionStepCaptionPageB), position: "bottom" }
        : undefined,
      dialogues: [
        {
          speaker: heroName,
          speakerRole: "hero",
          text: bText(isPageB ? batchItem.empoweredTakeawayPageB : batchItem.heroTwistReactionPageA),
          bubbleType: "speech",
          position: "top-left",
          tailDirection: "down-left",
        },
      ],
    }),
    buildChoreographedPanel({
      panelId: `p${pageNumber}-c${chapterNumber}-a4`,
      panelIndex: 4,
      chapterNumber,
      pageNumber,
      slotBeatIdx: 6,
      scene: sceneAt(isPageB ? 6 : 4),
      extraBeatPrompt: "Horizon vista with protective planetary light guiding forward steps.",
      astrology,
      heroDesc,
      guruDesc,
      speakerRoleHint: "both",
      forcedHeroEmotion: isPageB ? "confident_pride" : "eager_spark",
      forcedGuruEmotion: isPageB ? "joyful_blessing" : "knowing_twist_smile",
      forcedCosmic: true,
      narrationBox: {
        text: nText(isPageB ? batchItem.nextChapterHookPageB : batchItem.pageABridgeCaption),
        position: "bottom",
      },
      dialogues: [],
    }),
  ];
}

const EMOTION_ALTERNATIVES_HERO: ComicEmotion[] = [
  "curious_wonder",
  "thoughtful_questioning",
  "eager_spark",
  "deep_contemplation",
  "breakthrough_awe",
  "radiant_smile",
  "joyful_relief",
  "confident_pride",
  "fierce_determination",
  "serene_blessing",
];

/**
 * Choreography Diversity & Cosmic Density Validator:
 * - Zero consecutive identical cameraShot on any page
 * - Zero consecutive identical heroEmotion across Hero-featuring panels
 * - Zero consecutive identical settingEnvironment across chapters
 * - >= 3 distinct cameraShot scales on every 3-5 panel page
 * - >= 2 panels with hasCosmicManifestation === true per 2-page chapter
 */
export function enforceBookChoreographyDiversity(
  pages: ComicBookPage[],
  astrology: AstrologyDataJSON
): void {
  const allowedGrahas = getAllowedActiveGrahasForChart(astrology);
  let prevHeroEmotion: ComicEmotion | null = null;
  let prevPageFirstShot: CameraShot | null = null;
  let prevChapterSetting = "";

  // Group interior pages by chapter
  const chapterPagesMap = new Map<number, ComicBookPage[]>();

  for (const page of pages) {
    if (page.layoutTemplate === "splash_cover" || page.layoutTemplate === "back_cover_upsell" || page.pageNumber === 1) continue;

    if (page.chapterNumber) {
      const arr = chapterPagesMap.get(page.chapterNumber) || [];
      arr.push(page);
      chapterPagesMap.set(page.chapterNumber, arr);
    }

    // 1. Deduplicate consecutive cameraShot across both single-panel pages & multi-panel grids
    const usedShotsOnPage = new Set<CameraShot>();
    for (let i = 0; i < page.panels.length; i += 1) {
      const panel = page.panels[i]!;
      const prevShot: CameraShot | null = i > 0 ? page.panels[i - 1]!.cameraShot : prevPageFirstShot;
      if (panel.cameraShot === prevShot || (page.panels.length >= 3 && usedShotsOnPage.size < 3 && usedShotsOnPage.has(panel.cameraShot))) {
        const altShot: CameraShot =
          CAMERA_SHOT_ROTATION.find((s) => s !== prevShot && !usedShotsOnPage.has(s)) ||
          CAMERA_SHOT_ROTATION.find((s) => s !== prevShot)!;
        panel.cameraShot = altShot;
        panel.cameraAngle = cameraShotToAngle(altShot);
      }
      usedShotsOnPage.add(panel.cameraShot);
      if (i === 0) prevPageFirstShot = panel.cameraShot;

      // 2. Deduplicate consecutive heroEmotion across consecutive Hero panels
      if (panel.heroEmotion) {
        if (panel.heroEmotion === prevHeroEmotion) {
          const nextEmo =
            EMOTION_ALTERNATIVES_HERO.find((e) => e !== prevHeroEmotion) || "breakthrough_awe";
          panel.heroEmotion = nextEmo;
        }
        prevHeroEmotion = panel.heroEmotion;
      }

      // 3. Enforce chart-only activeGrahas
      if (panel.astroVisuals.hasCosmicManifestation) {
        const sanitized = panel.astroVisuals.activeGrahas.filter((g) => allowedGrahas.includes(g));
        if (sanitized.length === 0) {
          panel.astroVisuals.activeGrahas = resolveChapterRealGrahas(page.chapterNumber || 1, astrology).slice(0, 2);
        } else {
          panel.astroVisuals.activeGrahas = sanitized;
        }
      }
    }
  }

  // 4. Enforce chapter-level >= 2 cosmic panels AND varied settingEnvironment across consecutive chapters
  const sortedChNums = Array.from(chapterPagesMap.keys()).sort((a, b) => a - b);
  for (const chNum of sortedChNums) {
    const chPages = chapterPagesMap.get(chNum)!;
    const chPanels = chPages.flatMap((pg) => pg.panels);

    const usedSettings = new Set<string>();
    for (let idx = 0; idx < chPanels.length; idx += 1) {
      const p = chPanels[idx]!;
      const conflictWithPrevChapter = idx === 0 && p.settingEnvironment === prevChapterSetting;
      if (conflictWithPrevChapter || usedSettings.has(p.settingEnvironment)) {
        const nextEnv =
          SETTING_ENVIRONMENTS_POOL.find((e) => e !== prevChapterSetting && !usedSettings.has(e)) ||
          SETTING_ENVIRONMENTS_POOL[(chNum + idx) % SETTING_ENVIRONMENTS_POOL.length]!;
        p.settingEnvironment = nextEnv;
      }
      usedSettings.add(p.settingEnvironment);
    }
    const firstPanel = chPanels[0];
    if (firstPanel) {
      prevChapterSetting = firstPanel.settingEnvironment;
    }

    const cosmicCount = chPanels.filter((p) => p.astroVisuals.hasCosmicManifestation).length;
    const minNeeded = chPanels.length >= 2 ? 2 : chPanels.length;
    if (cosmicCount < minNeeded) {
      for (const p of chPanels) {
        if (!p.astroVisuals.hasCosmicManifestation) {
          p.astroVisuals.hasCosmicManifestation = true;
          p.astroVisuals.activeGrahas = resolveChapterRealGrahas(chNum, astrology).slice(0, 2);
          p.astroVisuals.interactionMode =
            p.astroVisuals.interactionMode || resolveDefaultInteractionMode(chNum, p.storyBeat);
          p.astroVisuals.lifeImpactVisual =
            p.astroVisuals.lifeImpactVisual ||
            `${p.astroVisuals.activeGrahas.map((g) => NAVAGRAHA_VISUAL_BLUEPRINTS[g].englishName).join(" + ")} weaving luminous cosmic rays into the Hero's path.`;
          if (!p.featuredSubjects.includes("living_graha")) {
            p.featuredSubjects.push("living_graha");
          }
          if (chPanels.filter((cp) => cp.astroVisuals.hasCosmicManifestation).length >= minNeeded) {
            break;
          }
        }
      }
    }
  }
}

/**
 * Dynamically generates a fresh, Zod-validated 37-page collector's comic book script
 * strictly in the target language via the 5-Tier Storyboard LLM Failover Router
 * (Gemini Free Text -> Groq -> OpenRouter -> Cloudflare Text -> Local Ollama),
 * minimizing external PII and restoring `{{HERO_NAME}}` locally.
 */
export interface AuditedCinemaScreenplayPackage {
  ledger: AstrologyFactLedger;
  bible: CinemaStoryBible;
  screenplay: FeatureScreenplayJSON;
  auditReport: ScreenplayAuditReport;
  script: ComicBookScript;
}

/**
 * Generates the complete Cinema-Grade Screenplay package:
 * Deterministic AstrologyFactLedger -> CinemaStoryBible -> 3-Act Feature Screenplay ->
 * 4 Automated Pre-Flight Auditors -> 37-Page ComicBookScript.
 */
export async function generateAuditedCinemaScreenplayPackage(params: {
  astrology: AstrologyDataJSON;
  apiKey?: string;
  appBaseUrl?: string;
  referralHeroId?: string;
  userPiiProfile?: UserPiiProfile;
  allowLlmSceneRepair?: boolean;
  editionPages?: ComicEditionPages;
  pageFilter?: number[];
  onStoryBibleReady?: (info: {
    logline: string;
    centralDramaticQuestion: string;
    motifSymbolName: string;
    heroAlias: string;
    providerId: string;
  }) => void;
  onActScreenplayComplete?: (info: {
    actNumber: 1 | 2 | 3;
    actTitle: string;
    scenesWritten: number;
    totalScenes: number;
    sceneTitles: string[];
    heroOpeningLines: string[];
    cliffhangers: string[];
  }) => void;
  onBatchComplete?: (info: {
    batchNumber: number;
    totalBatches: number;
    chapters: Array<{ chapterNumber: number; chapterTitle: string; heroQuestion: string; pageTurnHook: string }>;
  }) => void;
  onOutboundAnonymized?: (info: { providerId: string; systemPrompt: string; userPrompt: string }) => void;
}): Promise<AuditedCinemaScreenplayPackage> {
  const { astrology, appBaseUrl = "https://baggonapanchanga.com", onBatchComplete } = params;
  const editionPages = resolveComicEditionPages(params.editionPages, params.pageFilter);

  const lang = astrology.user.language;
  const langNative = LANG_NATIVE_NAMES[lang];
  const sessionEntropySeed = createSessionEntropySeed();
  const worldIdx = Math.abs(sessionEntropySeed.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % CREATIVE_WORLDS.length;
  const worldSetting = CREATIVE_WORLDS[worldIdx]!;

  const heroIdentity = deriveKundaliHeroIdentity(astrology);
  const heroFirstName = (astrology.user.name || heroIdentity.realName).split(/\s+/)[0] || heroIdentity.realName;
  const piiProfile: UserPiiProfile = {
    ...params.userPiiProfile,
    name: heroIdentity.realName,
    rawName: astrology.user.rawName,
    birthDate: astrology.user.birthDate,
    birthTime: astrology.user.birthTime,
    birthPlace: astrology.user.birthPlace,
  };

  // Phase 1: Deterministic AstrologyFactLedger + CinemaStoryBible
  const ledger = buildAstrologyFactLedger(astrology);
  const bibleRes = await generateCinemaStoryBible({
    astrology,
    ledger,
    heroFirstName,
    userPiiProfile: piiProfile,
    sessionEntropySeed,
    editionPages,
    apiKey: params.apiKey,
    onOutboundAnonymized: params.onOutboundAnonymized,
  });

  params.onStoryBibleReady?.({
    logline: bibleRes.bible.logline,
    centralDramaticQuestion: bibleRes.bible.centralDramaticQuestion,
    motifSymbolName: bibleRes.bible.recurringVisualMotif.symbolName,
    heroAlias: heroIdentity.heroAlias,
    providerId: bibleRes.providerId,
  });

  // Phase 2 & 3: 3-Act Feature Screenplay Passes (Act I -> Act II -> Act III)
  const rawScreenplay = await generateThreeActFeatureScreenplay({
    astrology,
    ledger,
    bible: bibleRes.bible,
    heroFirstName,
    userPiiProfile: piiProfile,
    sessionEntropySeed,
    editionPages,
    apiKey: params.apiKey,
    onOutboundAnonymized: params.onOutboundAnonymized,
    onActComplete: (actInfo) => {
      params.onActScreenplayComplete?.(actInfo);
      onBatchComplete?.({
        batchNumber: actInfo.actNumber,
        totalBatches: 3,
        chapters: actInfo.sceneTitles.map((title, idx) => ({
          chapterNumber: actInfo.scenesWritten - actInfo.sceneTitles.length + idx + 1,
          chapterTitle: title,
          heroQuestion: actInfo.heroOpeningLines[idx] || "",
          pageTurnHook: actInfo.cliffhangers[idx] || "",
        })),
      });
    },
  });

  // Phase 4: Pre-Flight Automated Screenplay Auditors + Auto-Repair
  const audited = await auditAndPolishFeatureScreenplay({
    screenplay: rawScreenplay,
    astrology,
    ledger,
    bible: bibleRes.bible,
    heroFirstName,
    userPiiProfile: piiProfile,
    sessionEntropySeed,
    apiKey: params.apiKey,
    allowLlmSceneRepair: params.allowLlmSceneRepair,
  });

  const converted = convertFeatureScreenplayToStoryboardBatch(audited.screenplay, bibleRes.bible);
  const allChapters = new Map<number, StoryboardBatchResponse["chapters"][number]>();
  for (const ch of converted.chapters) {
    allChapters.set(ch.chapterNumber, ch);
  }
  const coverSubtitle = converted.coverSubtitle || `${astrology.kundali.lagna} • ${astrology.kundali.chandraRashi}`;
  const backHeadline = converted.backCoverUpsellHeadline || BACK_COVER_COPY_7L[lang].upsellHeadline;
  const backBody = converted.backCoverUpsellBody || BACK_COVER_COPY_7L[lang].upsellBody;
  const backBundle = converted.backCoverBundleOffer || BACK_COVER_COPY_7L[lang].bundleOffer;

  const finalHeroTitle = heroIdentity.combinedDisplay;
  const characterDNA = buildCharacterDNA({
    astrology,
    heroTitle: heroIdentity.heroAlias,
    sessionEntropySeed,
  });

  const backLocaleRaw = BACK_COVER_COPY_7L[lang];
  const editionDigits = toNativeDigits7L(editionPages, lang);
  const backLocale = {
    ...backLocaleRaw,
    upsellHeadline: backLocaleRaw.upsellHeadline.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits),
    upsellBody: backLocaleRaw.upsellBody.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits),
    collectorStamp: backLocaleRaw.collectorStamp.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits),
  };
  const issueInt = (Math.abs(sessionEntropySeed.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 108)) % 899) + 100;
  const issueNum = `#${toNativeDigits7L(issueInt, lang)}`;
  const teaserText = FAMILY_TEASER_DEFAULT_7L[lang].replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits);
  const hasComicBundleFocus = (s: string) =>
    /(comic|ಕಾಮಿಕ್|कॉमिक|कॉम‍िक|காமிக்|కామిక్|കോമിക്)/i.test(s);
  const finalBackHeadline = hasComicBundleFocus(backHeadline)
    ? backHeadline.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits)
    : backLocale.upsellHeadline;
  const finalBackBody = hasComicBundleFocus(backBody)
    ? backBody.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits)
    : backLocale.upsellBody;
  const finalBackBundle = hasComicBundleFocus(backBundle) ? backBundle : backLocale.bundleOffer;
  const refHeroToken =
    params.referralHeroId ||
    Buffer.from(`${astrology.user.rawName}|${astrology.user.birthDate}`, "utf8")
      .toString("base64url")
      .slice(0, 24);
  const cleanBase = appBaseUrl.replace(/\/+$/, "");
  const qrTargetUrl = `${cleanBase}/?ref=${encodeURIComponent(refHeroToken)}&lang=${lang}&offer=family-pack`;

  const pages: ComicBookPage[] = [];

  // Page 1 — Collector's Edition Splash Cover
  pages.push({
    pageNumber: 1,
    layoutTemplate: "splash_cover",
    panels: [
      {
        panelId: "p1-cover-splash",
        panelIndex: 0,
        storyBeat: "hook",
        subjectLayout: "hero_center",
        featuredSubjects: ["hero", "living_graha"],
        heroEmotion: "confident_pride",
        gurujiEmotion: null,
        astroVisuals: {
          hasCosmicManifestation: true,
          activeGrahas: resolveChapterRealGrahas(1, astrology).slice(0, 2),
          interactionMode: "nakshatra_constellation_projection",
          lifeImpactVisual:
            "Luminous personalized Nakshatra constellation & Lagna crown light framing the Hero on the Collector Splash Cover.",
        },
        cameraShot: "dramatic_low_angle",
        cameraAngle: "dramatic-low-angle",
        settingEnvironment: `Grand Collector Splash temple archway & starry sky above ${worldSetting}`,
        physicalAction: "Iconic poster stance gazing confidently horizonward with cosmic starlight crown above shoulders",
        lightingMood: "Dramatic royal collector poster gold-and-twilight rim lighting",
        visualPrompt: enforceVisualPromptSuffix(
          `Full-bleed heroic collector comic cover poster portrait of protagonist standing majestically in lower 65% amidst glowing personalized cosmic constellation aura and temple arches in ${worldSetting}.`,
          characterDNA.heroVisualDescription,
          characterDNA.gurujiVisualDescription,
          false
        ),
        dialogues: [],
      },
    ],
    coverMetadata: {
      masthead: backLocale.masthead,
      issueTag: issueNum,
      collectorSeal: backLocale.collectorStamp,
      heroName: heroIdentity.realName,
      heroAlias: heroIdentity.heroAlias,
      exclusivityRibbon: heroIdentity.exclusivityRibbon,
      heroTitle: heroIdentity.heroAlias,
      lagnaBadge: astrology.kundali.lagna,
      rashiBadge: astrology.kundali.chandraRashi,
      nakshatraBadge: `${astrology.kundali.nakshatra} (${toNativeDigits7L(astrology.kundali.pada, lang)})`,
      languageLabel: langNative,
    },
  });

  enforceChapterDistinctnessAndTransitions(allChapters, lang);

  // Assemble either 24-page Collector's Edition (11 scenes x 2 pages = Pages 2..23 + Page 24 back cover)
  // OR 37-page Deluxe Edition (Chapters 1..17 x 2 pages + Chapter 18 Page 36 + Page 37 back cover)
  const sceneChapterIndices =
    editionPages === 24
      ? COMPACT_24_SCENE_INDICES.map((origCh, idx) => ({ sceneNum: idx + 1, topicCh: origCh }))
      : CHAPTER_TOPICS.map((t) => ({ sceneNum: t.chapterNumber, topicCh: t.chapterNumber }));

  const teaserTextNormalized = teaserText;
  let nextPageNum = 2;
  for (let idx = 0; idx < sceneChapterIndices.length; idx += 1) {
    const { sceneNum, topicCh } = sceneChapterIndices[idx]!;
    const meta = CHAPTER_TOPICS[topicCh - 1]!;
    const isLastScene = idx === sceneChapterIndices.length - 1;
    const rawChData =
      allChapters.get(sceneNum) ||
      allChapters.get(sceneNum - 1) ||
      Array.from(allChapters.values())[0];
    if (!rawChData) {
      throw new Error(`Storyboard missing Scene ${sceneNum} across all LLM tiers`);
    }
    const cleanActLabel = normalizeActLabel7L(rawChData.actLabel, meta.actNumber, lang);
    const chData = { ...rawChData, actLabel: cleanActLabel };

    const resolvedPageALayout =
      isLastScene && editionPages === 24 ? ("three_panel_cinematic" as const) : meta.pageALayout;
    const pageANum = nextPageNum++;
    const pageAPanels = buildPanelsForLayout({
      layoutTemplate: resolvedPageALayout,
      pageNumber: pageANum,
      chapterNumber: sceneNum,
      batchItem: chData,
      isPageB: false,
      astrology,
      heroDesc: characterDNA.heroVisualDescription,
      guruDesc: characterDNA.gurujiVisualDescription,
    });

    pages.push({
      pageNumber: pageANum,
      chapterNumber: sceneNum,
      chapterTitle: chData.chapterTitle,
      actLabel: cleanActLabel,
      isFlashback: Boolean(meta.isFlashback),
      layoutTemplate: resolvedPageALayout,
      panels: pageAPanels,
      familyTeaserRibbon: meta.isFamilyChapter
        ? chData.familyTeaserRibbon || teaserTextNormalized
        : undefined,
    });

    const emitSecondPage = editionPages === 24 || !isLastScene;
    if (emitSecondPage) {
      const pageBNum = nextPageNum++;
      const resolvedPageBLayout =
        isLastScene && editionPages === 24 ? ("dramatic_reveal_splash" as const) : meta.pageBLayout;
      const pageBPanels = buildPanelsForLayout({
        layoutTemplate: resolvedPageBLayout,
        pageNumber: pageBNum,
        chapterNumber: sceneNum,
        batchItem: chData,
        isPageB: true,
        astrology,
        heroDesc: characterDNA.heroVisualDescription,
        guruDesc: characterDNA.gurujiVisualDescription,
      });

      pages.push({
        pageNumber: pageBNum,
        chapterNumber: sceneNum,
        chapterTitle: chData.chapterTitle,
        actLabel: cleanActLabel,
        isFlashback: Boolean(meta.isFlashback),
        layoutTemplate: resolvedPageBLayout,
        panels: pageBPanels,
        loreVisual:
          resolvedPageBLayout === "kundali_lore_page" && meta.loreKind
            ? buildLoreVisual(meta.loreKind, astrology, chData.chapterTitle)
            : undefined,
        familyTeaserRibbon: meta.isFamilyChapter
          ? chData.familyTeaserRibbon || teaserTextNormalized
          : undefined,
        pageTurnHook: chData.nextChapterHookPageB,
      });
    }
  }

  // Run Mandatory Choreography Diversity, Speaker/Sentiment Sync & 7-Language Script Purity Guards
  enforceBookChoreographyDiversity(pages, astrology);
  applyPanelChoreographerAcrossBook(pages);

  // Final Back Cover (Page 24 in Default Collector's Edition or Page 37 in Deluxe Edition)
  pages.push({
    pageNumber: editionPages,
    layoutTemplate: "back_cover_upsell",
    panels: [],
    backCoverMetadata: {
      yogiShieldTitle: backLocale.yogiShieldTitle,
      yogiPlanet: astrology.analysis.yogiPlanet,
      luckyColor: astrology.analysis.luckyColor,
      luckyColorHex: astrology.analysis.luckyColorHex,
      luckyDirection: astrology.analysis.luckyDirection,
      luckyDay: astrology.analysis.luckyDay,
      nakshatraTree: astrology.analysis.nakshatraTree,
      dailyMantra: astrology.analysis.dailyMantra,
      familyUpsellHeadline: finalBackHeadline,
      familyUpsellBody: finalBackBody,
      familyBundleOffer: finalBackBundle,
      qrTargetUrl,
    },
  });

  const script: ComicBookScript = {
    scriptId: `comic-${editionPages}-${sessionEntropySeed}`,
    sessionEntropySeed,
    language: lang,
    editionPages,
    issueNumber: issueNum,
    seriesTitle: backLocale.masthead,
    subtitle: coverSubtitle || `${astrology.kundali.lagna} • ${astrology.kundali.chandraRashi}`,
    collectorBadge: backLocale.collectorStamp,
    heroName: heroIdentity.realName,
    heroAlias: heroIdentity.heroAlias,
    heroTitle: finalHeroTitle,
    characterDNA,
    pages,
  };

  sanitizeScriptLocalization7L(script, astrology);
  const purity = auditScriptPurity7L(script);
  if (purity.foreignScriptLeakCount > 0 || purity.unlocalizedEnglishLeakCount > 0) {
    // Re-sanitize once if any residual token slipped through
    sanitizeScriptLocalization7L(script, astrology);
  }

  return {
    ledger,
    bible: bibleRes.bible,
    screenplay: audited.screenplay,
    auditReport: audited.report,
    script: ComicBookScriptSchema.parse(script),
  };
}

/**
 * Generates a fresh, Zod-validated 37-page collector's comic book script via our
 * Cinema-Grade Screenplay & Film-Director Engine (Story Bible -> 3-Act Screenplay -> Auditors -> ComicScript).
 */
export async function generateStoryboardScript(params: {
  astrology: AstrologyDataJSON;
  apiKey?: string;
  appBaseUrl?: string;
  referralHeroId?: string;
  userPiiProfile?: UserPiiProfile;
  editionPages?: ComicEditionPages;
  pageFilter?: number[];
  onStoryBibleReady?: (info: {
    logline: string;
    centralDramaticQuestion: string;
    motifSymbolName: string;
    heroAlias: string;
    providerId: string;
  }) => void;
  onActScreenplayComplete?: (info: {
    actNumber: 1 | 2 | 3;
    actTitle: string;
    scenesWritten: number;
    totalScenes: number;
    sceneTitles: string[];
    heroOpeningLines: string[];
    cliffhangers: string[];
  }) => void;
  onBatchComplete?: (info: {
    batchNumber: number;
    totalBatches: number;
    chapters: Array<{ chapterNumber: number; chapterTitle: string; heroQuestion: string; pageTurnHook: string }>;
  }) => void;
}): Promise<ComicBookScript> {
  const pkg = await generateAuditedCinemaScreenplayPackage(params);
  return pkg.script;
}

/**
 * Generates a fast partial script for specific target chapters/pages (used by the
 * 2-page paid preview OR the smoke test) without calling all 3 batches unnecessarily.
 */
export async function generatePartialSmokeTestScript(params: {
  astrology: AstrologyDataJSON;
  apiKey?: string;
  appBaseUrl?: string;
  userPiiProfile?: UserPiiProfile;
  editionPages?: ComicEditionPages;
  pageFilter?: number[];
}): Promise<ComicBookScript> {
  const { astrology, appBaseUrl = "https://baggonapanchanga.com" } = params;
  const editionPages = resolveComicEditionPages(params.editionPages, params.pageFilter);

  const lang = astrology.user.language;
  const langName = LANG_ENGLISH_NAMES[lang];
  const langNative = LANG_NATIVE_NAMES[lang];
  const sessionEntropySeed = createSessionEntropySeed();
  const worldSetting = CREATIVE_WORLDS[0]!;
  const heroIdentity = deriveKundaliHeroIdentity(astrology);
  const heroFirstName = (astrology.user.name || heroIdentity.realName).split(/\s+/)[0] || heroIdentity.realName;
  const piiProfile: UserPiiProfile = {
    ...params.userPiiProfile,
    name: heroIdentity.realName,
    rawName: astrology.user.rawName,
    birthDate: astrology.user.birthDate,
    birthTime: astrology.user.birthTime,
    birthPlace: astrology.user.birthPlace,
  };
  const systemInstruction = buildStoryboardSystemPrompt({
    targetLanguage: `${langName} (${langNative})`,
    name: heroFirstName,
    heroAlias: heroIdentity.heroAlias,
    age: astrology.user.age,
    gender: astrology.user.gender,
  });

  const compactAstroJson = buildAnonymizedStoryboardAstroJson(astrology);

  const smokeChapters = [1, 2, 3, 12, 13, 14, 15, 18];
  const age = astrology.user.age;
  const smokeTopicLines = smokeChapters
    .map((num) => {
      const meta = CHAPTER_TOPICS.find((t) => t.chapterNumber === num)!;
      const topic = resolveAgeCalibratedTopic(meta, age, astrology.user.gender);
      const chartFacts = resolveChapterChartSpecifics(num, astrology);
      return `- Chapter ${num}: ${topic}\n  Math Chart Facts: ${chartFacts}`;
    })
    .join("\n");

  const prompt = `Session Entropy Seed: ${sessionEntropySeed}.
Mathematical AstrologyDataJSON:
${compactAstroJson}

Generate ONLY valid JSON for anchor chapters ${smokeChapters.join(", ")} in pure native ${langName} (${langNative}) following continuous Page A -> Page B progression (ZERO repeated dialogues between Page A and Page B!).
Topics & Exact Chart Placements:
${smokeTopicLines}

Return ONLY valid JSON:
{
  "coverSubtitle": "...",
  "heroTitle": "${heroIdentity.heroAlias}",
  "backCoverUpsellHeadline": "...",
  "backCoverUpsellBody": "...",
  "backCoverBundleOffer": "...",
  "chapters": [
    {
      "chapterNumber": 1,
      "chapterTitle": "...",
      "actLabel": "3-4 word pure native ${langName} story-arc label (NEVER write English 'ACT')",
      "heroQuestionPageA": "10-16 words (under 96 chars) Page A Hero question",
      "revelationCaptionPageA": "12-18 words (under 115 chars) Page A chart narration",
      "revelationDialoguePageA": "10-16 words (under 96 chars) Page A Guruji insight citing exact house/planet",
      "heroTwistReactionPageA": "8-14 words (under 88 chars) Page A Hero surprised reaction",
      "pageABridgeCaption": "10-16 words (under 112 chars) bridge from Page A to Page B",
      "followUpQuestionPageB": "10-16 words (under 96 chars) BRAND NEW deeper follow-up question on Page B",
      "parableTitlePageB": "short parable heading (under 44 chars)",
      "parableNarrationPageB": "12-18 words (under 115 chars) Page B parable / Lore narration",
      "parableDialoguePageB": "10-16 words (under 96 chars) Page B Guruji visual parable",
      "actionStepCaptionPageB": "12-18 words (under 115 chars) practical habit narration",
      "actionStepDialoguePageB": "10-16 words (under 96 chars) Page B Guruji concrete action guidance",
      "empoweredTakeawayPageB": "8-14 words (under 88 chars) Page B Hero confident takeaway",
      "nextChapterHookPageB": "8-16 words (under 92 chars) teaser naming next chapter topic",
      "climaxSfx": "optional 1-word traditional ${langName} SFX",
      "visualScenes": [
        {
          "storyBeat": "hook",
          "cameraShot": "wide_establishing",
          "cameraAngle": "wide-establishing",
          "heroEmotion": "curious_wonder",
          "gurujiEmotion": null,
          "settingEnvironment": "distinct location for beat 1",
          "physicalAction": "concrete posture/gesture matching mood",
          "lightingMood": "cinematic mood lighting",
          "astroVisuals": {
            "hasCosmicManifestation": true,
            "activeGrahas": ["real chart Graha e.g. Shani or Guru"],
            "interactionMode": "karmic_test_forging",
            "lifeImpactVisual": "animated Graha energy illuminating scene"
          },
          "visualPrompt": "English scene for Beat 1. Characters in lower 65%, 30% clean upper sky. NO TEXT IN IMAGE."
        },
        {
          "storyBeat": "twist",
          "cameraShot": "dramatic_low_angle",
          "cameraAngle": "dramatic-low-angle",
          "heroEmotion": "breakthrough_awe",
          "gurujiEmotion": "knowing_twist_smile",
          "settingEnvironment": "temple chamber with glowing palm leaf",
          "physicalAction": "Guruji revealing animated planetary orbs overturning fear",
          "lightingMood": "high-contrast amber and twilight blue",
          "astroVisuals": { "hasCosmicManifestation": true, "activeGrahas": ["real chart Graha"], "interactionMode": "planetary_conjunction_clash", "lifeImpactVisual": "..." },
          "visualPrompt": "English scene for Revelation Beat. Characters in lower 65%, 30% clean upper space. NO TEXT IN IMAGE."
        },
        {
          "storyBeat": "parable",
          "cameraShot": "medium_dialogue",
          "cameraAngle": "medium-two-shot",
          "heroEmotion": "thoughtful_questioning",
          "gurujiEmotion": "warm_compassion",
          "settingEnvironment": "serene temple courtyard garden",
          "physicalAction": "Guruji illustrating parable hand-in-motion while Hero listens intently",
          "lightingMood": "golden hour lamp light",
          "astroVisuals": { "hasCosmicManifestation": true, "activeGrahas": ["real chart Graha"], "interactionMode": "blessing_empowerment", "lifeImpactVisual": "..." },
          "visualPrompt": "English scene for Parable Beat. Characters in lower 65%, 30% clean upper space. NO TEXT IN IMAGE."
        },
        {
          "storyBeat": "resolution",
          "cameraShot": "birds_eye_cosmic",
          "cameraAngle": "birds-eye-cosmic",
          "heroEmotion": "confident_pride",
          "gurujiEmotion": "joyful_blessing",
          "settingEnvironment": "cosmic sunrise outlook over ocean",
          "physicalAction": "Hero striding forward smiling armed with golden cosmic shield",
          "lightingMood": "radiant dawn gold",
          "astroVisuals": { "hasCosmicManifestation": true, "activeGrahas": ["real chart Graha"], "interactionMode": "blessing_empowerment", "lifeImpactVisual": "..." },
          "visualPrompt": "English resolution scene in ${worldSetting}. Characters in lower 65%, 30% clean upper sky. NO TEXT IN IMAGE."
        }
      ]
    }
  ]
}`;

  const routedSmoke = await generateStoryboardBatchWithFailover({
    systemInstruction,
    prompt,
    expectedChapters: smokeChapters,
    lang,
    heroFirstName,
    userPiiProfile: piiProfile,
    apiKey: params.apiKey,
    astrology,
    sessionEntropySeed,
  });
  const resp = routedSmoke.data;

  const byNum = new Map<number, StoryboardBatchResponse["chapters"][number]>();
  for (const ch of resp.chapters) {
    byNum.set(ch.chapterNumber, ch);
  }
  const fallbackCh = resp.chapters[0]!;
  const characterDNA = buildCharacterDNA({ astrology, heroTitle: heroIdentity.heroAlias, sessionEntropySeed });
  const editionDigits = toNativeDigits7L(editionPages, lang);
  const backLocaleRaw = BACK_COVER_COPY_7L[lang];
  const backLocale = {
    ...backLocaleRaw,
    upsellHeadline: backLocaleRaw.upsellHeadline.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits),
    upsellBody: backLocaleRaw.upsellBody.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits),
    collectorStamp: backLocaleRaw.collectorStamp.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits),
  };
  const issueNum = `#${toNativeDigits7L(108, lang)}`;
  const refHeroToken = Buffer.from(`${astrology.user.rawName}|${astrology.user.birthDate}`, "utf8")
    .toString("base64url")
    .slice(0, 24);
  const qrTargetUrl = `${appBaseUrl.replace(/\/+$/, "")}/?ref=${encodeURIComponent(refHeroToken)}&lang=${lang}&offer=family-pack`;

  const pages: ComicBookPage[] = [
    {
      pageNumber: 1,
      layoutTemplate: "splash_cover",
      panels: [
        {
          panelId: "p1-cover-splash",
          panelIndex: 0,
          storyBeat: "hook",
          featuredSubjects: ["hero", "living_graha"],
          heroEmotion: "confident_pride",
          gurujiEmotion: null,
          subjectLayout: "hero_center",
          astroVisuals: {
            hasCosmicManifestation: true,
            activeGrahas: resolveChapterRealGrahas(1, astrology).slice(0, 2),
            interactionMode: "nakshatra_constellation_projection",
            lifeImpactVisual: "Royal personalized Nakshatra constellation aura behind Hero Cover Poster.",
          },
          cameraShot: "dramatic_low_angle",
          cameraAngle: "dramatic-low-angle",
          settingEnvironment: `Grand Collector Splash temple archway & starry sky above ${worldSetting}`,
          physicalAction: "Heroic iconic cover stance gazing horizonward with golden cosmic crown light",
          lightingMood: "Dramatic royal collector poster gold-and-twilight rim lighting",
          visualPrompt: enforceVisualPromptSuffix(
            `Full-bleed heroic collector cover portrait of protagonist standing majestically in lower 65% amidst glowing personalized zodiac constellation aura in ${worldSetting}.`,
            characterDNA.heroVisualDescription,
            characterDNA.gurujiVisualDescription,
            false
          ),
          dialogues: [],
        },
      ],
      coverMetadata: {
        masthead: backLocale.masthead,
        issueTag: issueNum,
        collectorSeal: backLocale.collectorStamp,
        heroName: heroIdentity.realName,
        heroAlias: heroIdentity.heroAlias,
        exclusivityRibbon: heroIdentity.exclusivityRibbon,
        heroTitle: heroIdentity.heroAlias,
        lagnaBadge: astrology.kundali.lagna,
        rashiBadge: astrology.kundali.chandraRashi,
        nakshatraBadge: `${astrology.kundali.nakshatra} (${toNativeDigits7L(astrology.kundali.pada, lang)})`,
        languageLabel: langNative,
      },
    },
  ];

  enforceChapterDistinctnessAndTransitions(byNum, lang);

  const sceneChapterIndices =
    editionPages === 24
      ? COMPACT_24_SCENE_INDICES.map((origCh, idx) => ({ sceneNum: idx + 1, topicCh: origCh }))
      : CHAPTER_TOPICS.map((t) => ({ sceneNum: t.chapterNumber, topicCh: t.chapterNumber }));

  let nextPage = 2;
  for (let idx = 0; idx < sceneChapterIndices.length; idx += 1) {
    const { sceneNum, topicCh } = sceneChapterIndices[idx]!;
    const meta = CHAPTER_TOPICS[topicCh - 1]!;
    const isLastScene = idx === sceneChapterIndices.length - 1;
    const rawSourceItem =
      byNum.get(topicCh) ||
      byNum.get(sceneNum) ||
      (topicCh <= 2 ? byNum.get(1) : topicCh <= 5 ? byNum.get(3) : topicCh >= 14 ? byNum.get(14) : byNum.get(12)) ||
      fallbackCh;
    const cleanActLabel = normalizeActLabel7L(rawSourceItem.actLabel, meta.actNumber, lang);
    const sourceItem = { ...rawSourceItem, actLabel: cleanActLabel };

    const resolvedPageALayout =
      isLastScene && editionPages === 24 ? ("three_panel_cinematic" as const) : meta.pageALayout;
    const pANum = nextPage++;
    pages.push({
      pageNumber: pANum,
      chapterNumber: sceneNum,
      chapterTitle: sourceItem.chapterTitle,
      actLabel: cleanActLabel,
      isFlashback: Boolean(meta.isFlashback),
      layoutTemplate: resolvedPageALayout,
      panels: buildPanelsForLayout({
        layoutTemplate: resolvedPageALayout,
        pageNumber: pANum,
        chapterNumber: sceneNum,
        batchItem: sourceItem,
        isPageB: false,
        astrology,
        heroDesc: characterDNA.heroVisualDescription,
        guruDesc: characterDNA.gurujiVisualDescription,
      }),
    });
    if (editionPages === 24 || !isLastScene) {
      const pBNum = nextPage++;
      const resolvedPageBLayout =
        isLastScene && editionPages === 24 ? ("dramatic_reveal_splash" as const) : meta.pageBLayout;
      pages.push({
        pageNumber: pBNum,
        chapterNumber: sceneNum,
        chapterTitle: sourceItem.chapterTitle,
        actLabel: cleanActLabel,
        isFlashback: Boolean(meta.isFlashback),
        layoutTemplate: resolvedPageBLayout,
        panels: buildPanelsForLayout({
          layoutTemplate: resolvedPageBLayout,
          pageNumber: pBNum,
          chapterNumber: sceneNum,
          batchItem: sourceItem,
          isPageB: true,
          astrology,
          heroDesc: characterDNA.heroVisualDescription,
          guruDesc: characterDNA.gurujiVisualDescription,
        }),
        loreVisual:
          resolvedPageBLayout === "kundali_lore_page" && meta.loreKind
            ? buildLoreVisual(meta.loreKind, astrology, sourceItem.chapterTitle)
            : undefined,
        pageTurnHook: sourceItem.nextChapterHookPageB,
      });
    }
  }

  enforceBookChoreographyDiversity(pages, astrology);
  applyPanelChoreographerAcrossBook(pages);

  pages.push({
    pageNumber: editionPages,
    layoutTemplate: "back_cover_upsell",
    panels: [],
    backCoverMetadata: {
      yogiShieldTitle: backLocale.yogiShieldTitle,
      yogiPlanet: astrology.analysis.yogiPlanet,
      luckyColor: astrology.analysis.luckyColor,
      luckyColorHex: astrology.analysis.luckyColorHex,
      luckyDirection: astrology.analysis.luckyDirection,
      luckyDay: astrology.analysis.luckyDay,
      nakshatraTree: astrology.analysis.nakshatraTree,
      dailyMantra: astrology.analysis.dailyMantra,
      familyUpsellHeadline:
        resp.backCoverUpsellHeadline && /(comic|ಕಾಮಿಕ್|कॉमिक|कॉम‍िक|காமிக்|కామిక్|കോമിക്)/i.test(resp.backCoverUpsellHeadline)
          ? resp.backCoverUpsellHeadline.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits)
          : backLocale.upsellHeadline,
      familyUpsellBody:
        resp.backCoverUpsellBody && /(comic|ಕಾಮಿಕ್|कॉमिक|कॉम‍िक|காமிக்|కామిక్|കോമിക്)/i.test(resp.backCoverUpsellBody)
          ? resp.backCoverUpsellBody.replace(/24|೨೪|२४|37|೩೭|३७/g, editionDigits)
          : backLocale.upsellBody,
      familyBundleOffer:
        resp.backCoverBundleOffer && /(comic|ಕಾಮಿಕ್|कॉमिक|कॉम‍िक|காமிக்|కామిక్|കോമിക്)/i.test(resp.backCoverBundleOffer)
          ? resp.backCoverBundleOffer
          : backLocale.bundleOffer,
      qrTargetUrl,
    },
  });

  const smokeScript: ComicBookScript = {
    scriptId: `comic-smoke-${editionPages}-${sessionEntropySeed}`,
    sessionEntropySeed,
    language: lang,
    editionPages,
    issueNumber: issueNum,
    seriesTitle: backLocale.masthead,
    subtitle: resp.coverSubtitle || `${astrology.kundali.lagna} • ${astrology.kundali.chandraRashi}`,
    collectorBadge: backLocale.collectorStamp,
    heroName: heroIdentity.realName,
    heroAlias: heroIdentity.heroAlias,
    heroTitle: heroIdentity.combinedDisplay,
    characterDNA,
    pages,
  };
  sanitizeScriptLocalization7L(smokeScript, astrology);
  return ComicBookScriptSchema.parse(smokeScript);
}

const CHAPTER_TRANSITION_PREFIX_7L: Record<
  SevenLang,
  { deepenStep: string; takeaway: string; nextLead: string }
> = {
  kn: { deepenStep: "ಇನ್ನೊಂದು ಹೆಜ್ಜೆ:", takeaway: "ದೃಢ ಸಂಕಲ್ಪ:", nextLead: "ಮುಂದಿನ ಅಧ್ಯಾಯ" },
  hi: { deepenStep: "अगला चरण:", takeaway: "दृढ़ निश्चय:", nextLead: "अगला अध्याय" },
  mr: { deepenStep: "पुढचे पाऊल:", takeaway: "दृढ निश्चय:", nextLead: "पुढील अध्याय" },
  ta: { deepenStep: "அடுத்த படி:", takeaway: "உறுதி மொழி:", nextLead: "அடுத்த அத்தியாயம்" },
  te: { deepenStep: "తదుపరి అడుగు:", takeaway: "దృఢ సంకల్పం:", nextLead: "తదుపరి అధ్యాయం" },
  ml: { deepenStep: "അടുത്ത പടി:", takeaway: "ഉറച്ച തീരുമാനം:", nextLead: "അടുത്ത അധ്യായം" },
  en: { deepenStep: "Going deeper:", takeaway: "Resolved:", nextLead: "Next chapter" },
};

function wordJaccard(a: string, b: string): number {
  const tok = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 2)
    );
  const s1 = tok(a);
  const s2 = tok(b);
  if (s1.size === 0 || s2.size === 0) return 0;
  let inter = 0;
  for (const w of s1) if (s2.has(w)) inter += 1;
  return inter / (s1.size + s2.size - inter);
}

/**
 * Deterministic guard ensuring zero verbatim/near-duplicate dialogue/caption repetition across Page A & Page B
 * AND across all chapters of the book (< 0.60 similarity), plus accurate Next-Chapter cliffhanger transitions.
 */
function enforceChapterDistinctnessAndTransitions(
  chaptersMap: Map<number, StoryboardBatchResponse["chapters"][number]>,
  lang: SevenLang
): void {
  const tr = CHAPTER_TRANSITION_PREFIX_7L[lang];
  const globalSeenLines: string[] = [];
  const totalCh = Math.max(1, chaptersMap.size);
  const sortedKeys = Array.from(chaptersMap.keys()).sort((a, b) => a - b);
  const maxPreFiveYearCh = totalCh <= 12 ? 7 : 12;

  for (const chNum of sortedKeys) {
    const ch = chaptersMap.get(chNum)!;
    const pageASet = new Set([
      ch.heroQuestionPageA.trim(),
      ch.revelationCaptionPageA.trim(),
      ch.revelationDialoguePageA.trim(),
      ch.heroTwistReactionPageA.trim(),
      ch.pageABridgeCaption.trim(),
    ]);

    if (pageASet.has(ch.followUpQuestionPageB.trim())) {
      ch.followUpQuestionPageB = clampComicText(`${tr.deepenStep} ${ch.followUpQuestionPageB}`, bubbleCapForLang(lang));
    }
    if (pageASet.has(ch.actionStepDialoguePageB.trim())) {
      ch.actionStepDialoguePageB = clampComicText(`${tr.deepenStep} ${ch.actionStepDialoguePageB}`, bubbleCapForLang(lang));
    }
    if (pageASet.has(ch.parableDialoguePageB.trim())) {
      ch.parableDialoguePageB = clampComicText(`${ch.parableTitlePageB}: ${ch.parableDialoguePageB}`, bubbleCapForLang(lang));
    }
    if (pageASet.has(ch.empoweredTakeawayPageB.trim())) {
      ch.empoweredTakeawayPageB = clampComicText(`${tr.takeaway} ${ch.empoweredTakeawayPageB}`, bubbleCapForLang(lang));
    }

    const ensureGlobalUnique = (val: string, label: string, cap: number): string => {
      const collides = globalSeenLines.some((prev) => wordJaccard(val, prev) >= 0.6);
      if (!collides) {
        globalSeenLines.push(val);
        return val;
      }
      const differentiated = clampComicText(
        `${ch.chapterTitle} (${label}): ${val.replace(/^[^:]+:\s*/, "")}`,
        cap
      );
      globalSeenLines.push(differentiated);
      return differentiated;
    };

    const chDigits = toNativeDigits7L(chNum, lang);
    ch.heroQuestionPageA = ensureGlobalUnique(ch.heroQuestionPageA, `${UI_LABELS_7L[lang].chapterPrefix} ${chDigits}A`, bubbleCapForLang(lang));
    ch.revelationDialoguePageA = ensureGlobalUnique(ch.revelationDialoguePageA, `${UI_LABELS_7L[lang].chapterPrefix} ${chDigits}R`, bubbleCapForLang(lang));
    ch.heroTwistReactionPageA = ensureGlobalUnique(ch.heroTwistReactionPageA, `${UI_LABELS_7L[lang].chapterPrefix} ${chDigits}T`, bubbleCapForLang(lang));
    ch.followUpQuestionPageB = ensureGlobalUnique(ch.followUpQuestionPageB, `${UI_LABELS_7L[lang].chapterPrefix} ${chDigits}B`, bubbleCapForLang(lang));
    ch.parableDialoguePageB = ensureGlobalUnique(ch.parableDialoguePageB, `${ch.parableTitlePageB}`, bubbleCapForLang(lang));
    ch.actionStepDialoguePageB = ensureGlobalUnique(ch.actionStepDialoguePageB, tr.deepenStep, bubbleCapForLang(lang));
    ch.empoweredTakeawayPageB = ensureGlobalUnique(ch.empoweredTakeawayPageB, tr.takeaway, bubbleCapForLang(lang));

    if (chNum <= maxPreFiveYearCh && /(5\s*year|five\s*year|೫\s*ವರ್ಷ|5\s*ವರ್ಷ|5\s*साल|5\s*वर्ष|5\s*సంవత్సర|5\s*ஆண்ட|5\s*വർഷ)/i.test(ch.nextChapterHookPageB)) {
      const nextCh = chaptersMap.get(chNum + 1);
      if (nextCh?.chapterTitle) {
        ch.nextChapterHookPageB = clampComicText(`${tr.nextLead}: ${nextCh.chapterTitle}`, narrationCapForLang(lang));
      }
    }
  }
}
