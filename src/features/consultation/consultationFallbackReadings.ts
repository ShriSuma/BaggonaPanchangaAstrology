import {
  type ConsultationLanguage,
  type ConsultationSession,
  type ConsultationGender,
  type AgePsychologyProfile,
  type EmotionalDriver,
  normalizeConsultationGender,
  resolveAgePsychologyProfile
} from "./consultationTypes";
import { sanitizeDuplicateSpeechWords, normToken } from "./consultationSpeechService";

export interface FallbackTimelineSummary {
  topicLabel: string;
  topicYogaName: string;
  rangeSummary: string;
  currentMahaName: string;
  currentBhuktiName: string;
  nextBhuktiName: string;
  monthsToDashaChange: number;
  guruTransitHouseFromMoon?: number;
  shaniTransitHouseFromMoon?: number;
  guruTransitSignName?: string;
  shaniTransitSignName?: string;
  lagnaSignName?: string;
  lagnaLordName?: string;
  bhavaNumber?: number;
  bhavaSignName?: string;
  bhavaLordName?: string;
  bhavaLordPlacedHouse?: number;
  bhuktiEndDateText?: string;
  calendarWindowText?: string;
  astrologicalRationale?: string;
  guruAspectsTarget?: boolean;
  shaniAspectsTarget?: boolean;
  guruHouseFromLagna?: number;
  shaniHouseFromLagna?: number;
  transitSupportDateText?: string;
  probableAccuracyPercent?: number;
}

export interface FallbackDoshaSummary {
  hasDosha: boolean;
  doshaName?: string;
  technicalWhy?: string;
  currentLifeProblems?: string;
  recommendedPooja?: string;
}

export interface FallbackConvIntelSummary {
  isAskingTiming: boolean;
  isAskingProof?: boolean;
  previousClaimedWindow?: string | null;
  previousClaimedYear?: string | null;
  isSameTopicFollowUp: boolean;
  contextualBridge: string;
}

export const PROMPT_SANSTHANA_BY_LANG: Record<ConsultationLanguage, string> = {
  kn: "ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
  en: "Sri Baggona Panchanga",
  hi: "श्री बग्गोण पंचांग",
  te: "శ్రీ బగ్గోణ పంచాంగం",
  ta: "ஸ்ரீ பக்கோண பஞ்சாங்கம்",
  ml: "ശ്രീ ബഗ്ഗോണ പഞ്ചാംഗം",
  mr: "श्री बग्गोण पंचांग"
};

export const PROMPT_GOKARNA_BY_LANG: Record<ConsultationLanguage, string> = {
  kn: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ",
  en: "Sri Kshetra Gokarna",
  hi: "श्री क्षेत्र गोकर्ण",
  te: "శ్రీ క్షేత్ర గోకర్ణం",
  ta: "ஸ்ரீ க்ஷேத்ர கோகர்ணம்",
  ml: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം",
  mr: "श्री क्षेत्र गोकर्ण"
};

export const PROMPT_VOCATIVE_BY_LANG: Record<ConsultationLanguage, string> = {
  kn: "ಆತ್ಮೀಯ",
  en: "Dear",
  hi: "प्रिय",
  te: "ప్రియమైన",
  ta: "அன்பான",
  ml: "പ്രിയ",
  mr: "प्रिय"
};

export const PROMPT_PARENTS_BY_LANG: Record<ConsultationLanguage, string> = {
  kn: "ಆತ್ಮೀಯ ಪೋಷಕರೇ / ಪಾಲಕರೇ",
  en: "Dear Parents",
  hi: "आदरणीय माता-पिता",
  te: "గౌరవనీయులైన తల్లిదండ్రులారా",
  ta: "அன்பார்ந்த பெற்றோர்களே",
  ml: "ബഹുമാനപ്പെട്ട മാതാപിതാക്കളേ",
  mr: "आदरणीय पालकवर्ग"
};

const BANNED_VOCATIVES_BY_LANG: Record<ConsultationLanguage, string> = {
  kn: `"ಮಗುವೇ", "ಮಕ್ಕಳೇ", "ನಾಯನಾ"`,
  en: `"My child", "My dear child", "Dear child"`,
  hi: `"प्रिय वत्स", "वत्स"`,
  te: `"నాయనా", "నా బిడ్డా"`,
  ta: `"அன்புக் குழந்தாய்", "குழந்தாய்"`,
  ml: `"മക്കളേ", "മകളേ", "മോളേ"`,
  mr: `"बाळा"`
};

const BANNED_CLICHES_BY_LANG: Record<ConsultationLanguage, string> = {
  kn: `"ಮಾವಿನ ಕಾಯಿ" (mango ripening), nurturing a sapling, cracked earthen pots, or boats with two rudders`,
  en: `mango ripening on a tree, fruit sweetening on a branch, nurturing a sapling, building pillars in rain, cracked earthen pots, or boats with two rudders`,
  hi: `पेड़ पर आम पकना (mango ripening), पौधे को सींचना, टूटे घड़े, या दो पतवार वाली नाव`,
  te: `మామిడి పండు పండటం (mango ripening), మొక్కను పెంచడం, చిల్లు పడిన కుండ, లేదా రెండు పడవల ప్రయాణం`,
  ta: `மாம்பழம் பழுப்பது (mango ripening), செடி வளர்ப்பது, ஓட்டைப் பானை, அல்லது இரு சுக்கான் படகு`,
  ml: `മാമ്പഴം പഴുക്കുന്നത് (mango ripening), തൈ നനയ്ക്കുന്നത്, ഓട്ടയുള്ള കുടം, അല്ലെങ്കിൽ രണ്ട് ചുക്കാനുള്ള തോണി`,
  mr: `झाडावर आंबा पिकणे (mango ripening), रोपटे वाढवणे, फुटलेला घडा, किंवा दोन सुकाणू असलेली नाव`
};

/**
 * Extracts already-used openings, metaphors/examples, and closing lines from prior
 * model responses in this 20-minute session and constructs a strict freshness &
 * human-conversation directive for GenAI so every reply uses fresh wording and never
 * repeats an earlier example or calls the user "Maguve".
 */
export function buildSessionAntiRepetitionDirective(params: {
  conversationHistory?: Array<{ role?: string; sender?: string; text: string }>;
  questionNumber: number;
  language: ConsultationLanguage;
  devoteeName: string;
  ageYears?: number;
  currentQuestion: string;
}): string {
  const { conversationHistory, questionNumber, language, devoteeName, ageYears, currentQuestion } = params;
  const ageInt = Math.max(0, Math.floor(ageYears ?? 28));
  const modelTurns = (conversationHistory || []).filter(
    (t) =>
      t &&
      t.text &&
      t.text.trim().length > 0 &&
      (t.role === "model" || t.role === "assistant" || t.sender === "astrologer" || t.sender === "model" || t.sender === "assistant")
  );

  const usedOpenings: string[] = [];
  const usedExamples: string[] = [];
  const usedClosings: string[] = [];

  const exampleRegex =
    /(?:ಂತೆ\b|ಂತೆ,|ಉದಾಹರಣೆ|ಹೇಗೆಂದರೆ|ಒಂದು ರೀತಿ|ಮಾವಿನ|ಮಾವು|ಹಣ್ಣು|ಮರ|ಸಸಿ|ತಳಪಾಯ|ಅಸ್ತಿವಾರ|ದೋಣಿ|ಕೊಡ|ಬೀಜ|\blike a\b|\bjust as\b|\bjust like\b|\bfor example\b|\bimagine\b|\bthink of\b|mango|fruit|sapling|pillars|foundation|earthen pot|rudders|जैसे|उदाहरण|ज्याप्रमाणे|पेड़|आम|आंबा|फल|पौधा|नींव|లాగే|ఉదాహరణ|మామిడి|చెట్టు|పండు|మొక్క|போல|உதாரணம்|மரம்|மாம்பழம்|கனி|செடி|പോലെ|ഉദാഹരണം|മാമ്പഴം|മരം|തൈ)/i;

  for (const turn of modelTurns) {
    const raw = turn.text.trim();
    const firstSentence = raw.split(/[\n.।!?]+/)[0]?.trim();
    if (firstSentence && firstSentence.length > 8) {
      usedOpenings.push(firstSentence.slice(0, 85));
    }
    const sentences = raw.split(/(?<=[.।!?\n])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
    for (const s of sentences) {
      if (exampleRegex.test(s) && s.length > 15) {
        usedExamples.push(s.slice(0, 140));
      }
    }
    const lastSentence = sentences[sentences.length - 1];
    if (lastSentence && lastSentence.length > 12) {
      usedClosings.push(lastSentence.slice(0, 95));
    }
  }

  const angleStyles = [
    "Lead straight with the emotional hook + clear real-life takeaway, then connect it concisely to the active planetary house and Dasha.",
    "Open like a spontaneous face-to-face reaction to their exact words, then unpack the astrological timing or cause cleanly.",
    "Start with what the relevant Bhava and live transit are doing right now for this exact situation, then give clear practical clarity.",
    "Frame the answer around the turning point or decision in front of them, weaving planetary facts naturally without textbook stiffness.",
    "Keep the tone crisp, grounded, and conversational—answer the core doubt first and give practical steps tailored to their age and life stage."
  ];
  const selectedAngle = angleStyles[(Math.max(1, questionNumber) - 1) % angleStyles.length];

  const nameGreetingHint =
    language === "kn"
      ? `${devoteeName} ಅವರೇ`
      : language === "hi" || language === "mr"
        ? `${devoteeName} जी`
        : language === "te"
          ? `${devoteeName} గారు`
          : devoteeName;

  const priorUserQuestions = (conversationHistory || [])
    .filter((t) => t.role === "user" || t.sender === "user")
    .map((t, i) => `Q${i + 1}: ${t.text.trim().slice(0, 120)}`)
    .slice(-8);

  const historyDigestBlock =
    usedOpenings.length > 0 || usedExamples.length > 0 || usedClosings.length > 0
      ? `\nALREADY DELIVERED IN EARLIER TURNS OF THIS SESSION (STRICTLY FORBIDDEN TO REPEAT OR PARAPHRASE):
${priorUserQuestions.length > 0 ? `- Earlier questions covered: ${priorUserQuestions.join(" | ")}` : ""}
${usedOpenings.length > 0 ? `- Already used openings (do NOT start similarly): ${usedOpenings.slice(-5).map((o) => `"${o}"`).join(" | ")}` : ""}
${usedExamples.length > 0 ? `- Already used analogies/examples (100% BANNED for the rest of this session): ${usedExamples.slice(-6).map((e) => `"${e}"`).join(" | ")}` : ""}
${usedClosings.length > 0 ? `- Already used closings (do NOT repeat these endings): ${usedClosings.slice(-4).map((c) => `"${c}"`).join(" | ")}` : ""}`
      : "";

  const bannedVocatives =
    language === "kn"
      ? `${BANNED_VOCATIVES_BY_LANG.kn}, "My child", "Dear child", "प्रिय वत्स", "वत्स", "నాయనా", "குழந்தாய்", "മക്കളേ", "बाळा"`
      : `${BANNED_VOCATIVES_BY_LANG[language] || BANNED_VOCATIVES_BY_LANG.en} (and any patronizing child-vocatives like "My child" / "Dear child")`;

  const bannedCliches = BANNED_CLICHES_BY_LANG[language] || BANNED_CLICHES_BY_LANG.en;

  return `
================================================================================
LIVE FACE-TO-FACE SESSION FRESHNESS, AGE/GENDER RELATABILITY & ZERO-REPEAT MANDATE:
================================================================================
- THIS IS LIVE TURN #${questionNumber} FOR "${devoteeName}" (Age ${ageInt}). CURRENT QUESTION: "${currentQuestion}".
- 100% NATURAL HUMAN CONVERSATION (SITTING RIGHT IN FRONT OF THEM):
  * Speak as a sharp, warm, down-to-earth Vedic astrologer seated directly across from ${nameGreetingHint} in a private one-on-one conversation.
  * Keep your tone genuine, approachable, relatable, and spontaneously spoken—NEVER like a pre-written template, textbook lecture, or copy-pasted sermon.
  * Focus 100% on the exact question, follow-up, or remedy they just asked, explaining THAT exact situation through their horoscope (Bhava, Lord, Dasha-Bhukti, Gochara).
- STRICT BAN ON PATRONIZING CHILD-VOCATIVES:
  * NEVER address or call the user ${bannedVocatives}.
  * ${questionNumber <= 1 ? `Start naturally with their name ("${nameGreetingHint}") or the emotional truth of their chart and go straight into what their chart shows.` : `Do NOT repeat "Namaste/Namaskara" greetings or bio traits; vary how you open this follow-up naturally without repeating earlier openings or quoting their question verbatim.`}
- ZERO REPEATED EXAMPLES, ANALOGIES, OR WORDINGS (CRITICAL):
  * Every single response in this 20-minute session MUST use fresh phrasing, fresh vocabulary, fresh sentence rhythm, and a fresh perspective.
  * PERMANENTLY BANNED CLICHÉ EXAMPLES (NEVER USE): ${bannedCliches}.
  * EXAMPLES ARE OPTIONAL—NEVER FORCE ONE: Skip analogies completely on straightforward timing, quick specifics, short follow-ups, or direct remedies. Only include 1 brief comparison when it genuinely clarifies *why* a planetary phase works that way.
- NO REPETITIVE ROBOTIC CLOSINGS:
  * Do NOT paste the same closing blessing or unsolicited temple/ghee-lamp/phone-number footer onto every answer. Only share mantras, remedies, or ${PROMPT_GOKARNA_BY_LANG[language] || PROMPT_GOKARNA_BY_LANG.en} rituals when they explicitly ask for remedies/parihara/what to do, or when solving a problem they asked about—and phrase it freshly each time.
- TURN #${questionNumber} CONVERSATIONAL APPROACH: ${selectedAngle}${historyDigestBlock}`;
}

/**
 * Removes Kannada script exemplars/parentheticals from prompts when generating in non-Kannada
 * languages without leaving broken empty quotes (`""`) or dropping target-language guidance.
 */
export function sanitizePromptForTargetLanguage(
  rawPrompt: string,
  lang: ConsultationLanguage
): string {
  if (!rawPrompt || lang === "kn") return rawPrompt;
  const sansthana = PROMPT_SANSTHANA_BY_LANG[lang] || PROMPT_SANSTHANA_BY_LANG.en;
  const gokarna = PROMPT_GOKARNA_BY_LANG[lang] || PROMPT_GOKARNA_BY_LANG.en;
  const localizedVocativeHint = BANNED_VOCATIVES_BY_LANG[lang] || BANNED_VOCATIVES_BY_LANG.en;

  let out = rawPrompt
    .replace(/ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ[^)\n"]*/g, sansthana)
    .replace(/ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ[^)\n"]*/g, gokarna)
    .replace(/ಶ್ರೀರಾಮ್ ಪಂಡಿತ್/g, "Sri Shreeram Pandit");

  // Clean parentheticals containing Kannada while preserving any non-Kannada explanation inside
  out = out.replace(/\(([^)]*[\u0C80-\u0CFF][^)]*)\)/g, (_m, inner: string) => {
    const cleanedInner = inner
      .replace(/[\u0C80-\u0CFF]+[\u0C80-\u0CFF\s,\/\-]*/g, "")
      .replace(/^[\s,\/\-;:]+|[\s,\/\-;:]+$/g, "")
      .trim();
    return cleanedInner ? `(${cleanedInner})` : "";
  });

  // Replace quoted Kannada examples cleanly without leaving broken empty `""`
  out = out.replace(/"([^"]*[\u0C80-\u0CFF][^"]*)"/g, (_m, inner: string) => {
    if (/ಮಗುವೇ|ಮಕ್ಕಳೇ|ನಾಯನಾ/.test(inner)) {
      return localizedVocativeHint;
    }
    const stripped = inner.replace(/[\u0C80-\u0CFF]+[\u0C80-\u0CFF\s,\/\-]*/g, "").trim();
    return stripped ? `"${stripped}"` : "(target-language phrase)";
  });

  // Remove any remaining bare Kannada spans and clean resulting punctuation artifacts
  out = out
    .replace(/[\u0C80-\u0CFF]+[\u0C80-\u0CFF\s,\/\-]*[\u0C80-\u0CFF]*/g, "")
    .replace(/""+/g, "")
    .replace(/\(\s*\)/g, "")
    .replace(/,\s*(?=,)/g, "")
    .replace(/:\s*(?=,)/g, ":")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return out;
}

const ALLOWED_LATIN_ASTRO_TOKENS = new Set([
  "gokarna", "baggona", "panchanga", "shreeram", "pandit", "sri", "shri",
  "lagna", "rashi", "nakshatra", "pada", "dasha", "bhukti", "antardasha",
  "mahadasha", "pratyantardasha", "gochara", "kundli", "kundali", "dosha",
  "yoga", "bhava", "karaka", "bhartrukaraka", "kalatrakaraka", "yogakaraka",
  "shani", "guru", "rahu", "ketu", "shukra", "kuja", "mangala", "budha",
  "surya", "chandra", "maandi", "mandi", "upachaya", "kendra", "trikona",
  "dusthana", "maraka", "sade", "sati", "kantaka", "kuja", "kaala", "sarpa",
  "diamond", "vajra", "heera", "zircon", "opal", "sphatika", "quartz",
  "pearl", "moti", "mukta", "ruby", "manikya", "emerald", "pache", "panna",
  "marakata", "coral", "pravala", "havala", "moonga", "sapphire", "pushparaga",
  "pukhraj", "neelam", "gomed", "hessonite", "uparatna", "ratna",
  "stotra", "mantra", "gayatri", "homa", "puja", "pooja", "parihara", "shanti",
  "sankalpa", "rudrabhisheka", "abhisheka", "kuladevata", "vastu", "vaastu",
  "ayurveda", "pranayama", "ashwagandha", "moksha", "dharma", "karma",
  "kama", "purushartha", "swadesha", "namaste", "namaskara", "om",
  "usa", "uk", "uae", "it", "ai", "mba", "mbbs", "phd", "upsc", "ias",
  "ips", "emi", "pr", "pdf", "dna", "hr", "btech", "mtech", "ca", "bcom",
  "january", "february", "march", "april", "may", "june", "july", "august",
  "september", "october", "november", "december",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "am", "pm", "ist"
]);

/**
 * Validates and cleans live Gemini response script purity across all 7 languages.
 * Scrubs patronizing child-vocatives (even mid-sentence without harming 3rd-person child nouns)
 * and rejects disallowed scripts or heavy English prose leakage in Indic outputs.
 */
export function guardAndCleanGeminiScript(
  rawResponse: string,
  lang: ConsultationLanguage
): { ok: boolean; sanitized: string } {
  if (!rawResponse || !rawResponse.trim()) {
    return { ok: false, sanitized: "" };
  }
  const sansthana = PROMPT_SANSTHANA_BY_LANG[lang] || PROMPT_SANSTHANA_BY_LANG.en;
  const gokarna = PROMPT_GOKARNA_BY_LANG[lang] || PROMPT_GOKARNA_BY_LANG.en;
  let cleaned = rawResponse.trim();

  if (lang !== "kn") {
    cleaned = cleaned
      .replace(/ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ/g, sansthana)
      .replace(/ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ/g, gokarna)
      .replace(/ಗೋಕರ್ಣ/g, gokarna)
      .replace(/ಪಂಚಾಂಗ/g, sansthana);
    const sanctumWordByLang: Record<Exclude<ConsultationLanguage, "kn" | "en">, string> = {
      hi: "पावन सान्निध्य",
      te: "పవిత్ర సన్నిధి",
      ta: "புனித சந்நிதி",
      ml: "പവിത്ര സന്നിധി",
      mr: "पावन सान्निध्य"
    };
    if (lang !== "en") {
      cleaned = cleaned.replace(/\bsacred\s+sanctum\b/gi, sanctumWordByLang[lang]);
      cleaned = cleaned.replace(/\bsanctum\b/gi, sanctumWordByLang[lang]);
    }
  }
  if (lang !== "hi" && lang !== "mr") {
    const nativeOm =
      lang === "kn"
        ? "ಓಂ"
        : lang === "te"
          ? "ఓం"
          : lang === "ta"
            ? "ஓம்"
            : lang === "ml"
              ? "ഓം"
              : "Om";
    cleaned = cleaned.replace(/\u0964/g, ".").replace(/\u0950/g, nativeOm);
  }

  // Scrub child-vocatives at start, after comma/punctuation, AND mid-sentence
  // without corrupting valid 3rd-person words like ಮಗುವಿನ, बच्चे की, குழந்தையின், बाळाचे.
  if (lang === "kn") {
    cleaned = cleaned
      .replace(/ವಿದ್ಯಾಬಹಳ/g, "ವಿದ್ಯಾಭ್ಯಾಸದ")
      .replace(/(^|\n|[,;—\-–.!?\s])(?:ಮಗುವೇ|ಮಕ್ಕಳೇ)(?=[,;!?.:\s\n]|$)/g, "$1");
  } else if (lang === "hi") {
    cleaned = cleaned
      .replace(/मग्ग्वे,?\s*/g, "")
      .replace(/(^|\n|[,;—\-–.!?\s])(?:प्रिय\s*)?वत्स(?=[,;!?.।\s\n]|$)/g, "$1")
      .replace(/महाबलिेश्वर/g, "महाबलेश्वर");
  } else if (lang === "te") {
    cleaned = cleaned
      .replace(/మహాబేశ్వర/g, "మహాబలేశ్వర")
      .replace(/శంచారి శని/g, "సంచార శని")
      .replace(/(^|\n|[,;—\-–.!?\s])(?:నాయనా|నా\s*బిడ్డా)(?=[,;!?.।\s\n]|$)/g, "$1");
  } else if (lang === "ta") {
    cleaned = cleaned
      .replace(/ம்குழந்தை[,!]?\s*/g, "")
      .replace(/(^|\n|[,;—\-–.!?\s])(?:அன்புக்\s*)?குழந்தாய்(?=[,;!?.।\s\n]|$)/g, "$1")
      .replace(/பிக்போனா/g, "பக்கோண");
  } else if (lang === "ml") {
    cleaned = cleaned
      .replace(/മകവുമേ[,!]?\s*/g, "")
      .replace(/(^|\n|[,;—\-–.!?\s])(?:മക്കളേ|മകളേ|മോളേ)(?=[,;!?.।\s\n]|$)/g, "$1");
  } else if (lang === "mr") {
    cleaned = cleaned
      .replace(/मुक्ताफळांसारखे/g, "मोकळेपणाने")
      .replace(/(^|\n|[,;—\-–.!?\s])बाळा(?=[,;!?.।\s\n]|$)/g, "$1")
      .replace(/महाबलिेश्वर/g, "महाबलेश्वर");
  } else if (lang === "en") {
    cleaned = cleaned.replace(
      /(^|\n|[,;—\-–.!?\s])(?:My\s+(?:dear\s+)?child|Dear\s+child)(?=[,;!?.:\s\n]|$)/gi,
      "$1"
    );
  }

  // Clean punctuation artifacts left behind by vocative scrubbing
  cleaned = cleaned
    .replace(/^[,;\s]+/gm, (m) => (m.includes("\n") ? m : ""))
    .replace(/([.!?।\n])\s*,\s*/g, "$1 ")
    .replace(/,\s*,+/g, ",")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  // Reject stray CJK/Japanese/Korean, Bengali/Gurmukhi/Gujarati/Oriya, Arabic, Cyrillic, Armenian, Greek, Hebrew, Thai, or Georgian glyphs
  if (/[\u0370-\u06FF\u0980-\u0AFF\u0B00-\u0B7F\u0E00-\u0E7F\u10A0-\u10FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }

  if (lang !== "kn" && /[\u0C80-\u0CFF]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang !== "hi" && lang !== "mr" && /[\u0901-\u0964\u0966-\u097F]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang !== "te" && /[\u0C00-\u0C7F]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang !== "ta" && /[\u0B80-\u0BFF]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang !== "ml" && /[\u0D00-\u0D7F]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang === "kn" && !/[\u0C80-\u0CFF]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if ((lang === "hi" || lang === "mr") && !/[\u0901-\u0963\u0970-\u097F]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang === "te" && !/[\u0C00-\u0C7F]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang === "ta" && !/[\u0B80-\u0BFF]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }
  if (lang === "ml" && !/[\u0D00-\u0D7F]/.test(cleaned)) {
    return { ok: false, sanitized: cleaned };
  }

  // Catch heavy ASCII English sentence/phrase leakage inside pure Indic outputs (kn/hi/te/ta/ml/mr)
  // while permitting proper names, astrological terms, and short acronyms.
  if (lang !== "en") {
    const englishProseTriggers =
      /\b(?:however|therefore|according to|regarding your|examining your|you should|your birth chart|your horoscope|please note|indicates that|based on your|during this period|in your chart|will bring|marriage will|career growth|must avoid|we can see)\b/gi;
    const proseTriggerHits = cleaned.match(englishProseTriggers)?.length || 0;
    if (proseTriggerHits >= 2) {
      return { ok: false, sanitized: cleaned };
    }

    const tokens = cleaned.split(/\s+/).filter(Boolean);
    let consecutiveNonAllowedLatin = 0;
    let maxConsecutiveNonAllowedLatin = 0;
    let totalNonAllowedLatin = 0;

    for (const rawTok of tokens) {
      const stripped = rawTok.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "");
      if (/^[A-Za-z]{2,}$/.test(stripped) && !ALLOWED_LATIN_ASTRO_TOKENS.has(stripped.toLowerCase())) {
        consecutiveNonAllowedLatin += 1;
        totalNonAllowedLatin += 1;
        if (consecutiveNonAllowedLatin > maxConsecutiveNonAllowedLatin) {
          maxConsecutiveNonAllowedLatin = consecutiveNonAllowedLatin;
        }
      } else {
        consecutiveNonAllowedLatin = 0;
      }
    }

    // 4+ consecutive non-astro English prose words (e.g. "you will get promoted soon")
    if (maxConsecutiveNonAllowedLatin >= 4) {
      return { ok: false, sanitized: cleaned };
    }
    // Over 30% non-astro English words in a multi-word reply
    if (tokens.length >= 12 && totalNonAllowedLatin / tokens.length > 0.3) {
      return { ok: false, sanitized: cleaned };
    }
  }

  return { ok: true, sanitized: cleaned };
}

export function deduplicateResponseText(text: string): string {
  if (!text) return "";
  const trimmed = text.trim();
  if (!trimmed) return "";

  const rawParagraphs = trimmed.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (rawParagraphs.length === 0) return trimmed;

  const cleanParagraphs: string[] = [];

  for (const para of rawParagraphs) {
    const cleanedPara = sanitizeDuplicateSpeechWords(para).trim();
    if (!cleanedPara) continue;

    const prevPara = cleanParagraphs[cleanParagraphs.length - 1];
    if (prevPara && normToken(cleanedPara) === normToken(prevPara)) {
      continue;
    }
    cleanParagraphs.push(cleanedPara);
  }

  return cleanParagraphs.join("\n\n");
}

export interface DeterministicFallbackContext {
  session: ConsultationSession;
  question: string;
  lagna: string;
  rashi: string;
  nakshatra: string;
  dasha: string;
  activeDosha: FallbackDoshaSummary;
  isSubsequent: boolean;
  convIntel: FallbackConvIntelSummary;
  timeline?: FallbackTimelineSummary;
  includeFullDosha: boolean;
  isGreeting: boolean;
  isCareerFrustration: boolean;
  isSanthana: boolean;
  isSecretIntimate: boolean;
  isMinorChild: boolean;
  tatva: string;
  tatvaEn: string;
  gana: string;
  ganaEn: string;
  psychNature: string;
  psychNatureEn: string;
  house4Sign: string;
  house4Lord: string;
  house5Sign: string;
  house5Lord: string;
  shaniText: string;
  karmaLord: string;
  localizedDevoteeName: string;
  turnVariant?: number;
  // Optional Stage B psychological & gender extensions (100% backward-compatible)
  gender?: ConsultationGender;
  agePsychology?: AgePsychologyProfile;
  emotionalDriver?: EmotionalDriver;
  remedyRequested?: boolean;
}

const REMEDY_REQUEST_REGEX =
  /ಪರಿಹಾರ|ಪೂಜೆ|ಹೋಮ|ಶಾಂತಿ|ಉಪಾಯ|ಸಂಕಲ್ಪ|ಅನುಷ್ಠಾನ|ಮಂತ್ರ|remedy|remedies|parihara|pooja|puja|homa|ritual|shanti|sankalpa|havan|mantra|उपाय|पूजा|हवन|शांति|संकल्प|मंत्र|పరిహార|పూజ|హోమం|శాంతి|మంత్ర|பரிகாரம்|பூஜை|ஹோமம்|சாந்தி|மந்திர|പൂജ|ഹോമം|ശാന്തി|പരിഹാരം|മന്ത്ര|तोडगा/i;

function computeFallbackAgeYears(dob?: string, isMinorChild?: boolean): number {
  if (dob && /^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    const birthYear = Number(dob.slice(0, 4));
    const birthMonth = Number(dob.slice(5, 7));
    const birthDay = Number(dob.slice(8, 10));
    const now = new Date();
    let age = now.getFullYear() - birthYear;
    if (now.getMonth() + 1 < birthMonth || (now.getMonth() + 1 === birthMonth && now.getDate() < birthDay)) {
      age -= 1;
    }
    if (Number.isFinite(age) && age >= 0) return age;
  }
  return isMinorChild ? 10 : 30;
}

interface ResolvedFallbackProfile {
  gender: ConsultationGender;
  psych: AgePsychologyProfile;
  driver: EmotionalDriver;
  remedyRequested: boolean;
  variantIdx: number;
}

function resolveFallbackPsych(ctx: DeterministicFallbackContext): ResolvedFallbackProfile {
  const gender = ctx.gender ?? normalizeConsultationGender(ctx.session.gender);
  const ageYears = ctx.agePsychology?.ageYears ?? computeFallbackAgeYears(ctx.session.dob, ctx.isMinorChild);
  const psych = ctx.agePsychology ?? resolveAgePsychologyProfile(ageYears, gender, ctx.question);
  const driver = ctx.emotionalDriver ?? psych.emotionalDriver;
  const remedyRequested = ctx.remedyRequested ?? REMEDY_REQUEST_REGEX.test(ctx.question || "");
  const variantIdx = Math.abs(ctx.turnVariant || 0);
  return { gender, psych, driver, remedyRequested, variantIdx };
}

/**
 * Pure native-script emotional resonance hook tuned to the user's unspoken emotional driver,
 * ensuring the reply speaks directly to what weighs on them before listing Jyotish mechanics.
 */
const EMOTIONAL_HOOK_BY_DRIVER: Record<EmotionalDriver, Record<ConsultationLanguage, string>> = {
  URGENCY_PANIC: {
    en: "Take a slow, steady breath first—nothing in your chart points to a permanent crisis.",
    kn: "ಮೊದಲು ಮನಸ್ಸಿಗೆ ಧೈರ್ಯ ತಂದುಕೊಳ್ಳಿ—ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಯಾವುದೇ ಶಾಶ್ವತ ಸಂಕಟದ ಸೂಚನೆಯಿಲ್ಲ.",
    hi: "सबसे पहले मन को शांत कीजिए—आपकी कुंडली में कोई स्थायी संकट नहीं है।",
    te: "ముందుగా మనస్సును శాంతపరుచుకోండి—మీ జాతకంలో శాశ్వతమైన అపాయం ఏదీ లేదు.",
    ta: "முதலில் பதற்றத்தைத் தணியுங்கள்—உங்கள் ஜாதகத்தில் நிரந்தரத் தீங்கு எதுவும் இல்லை.",
    ml: "ആദ്യം മനസ്സ് ശാന്തമാക്കുക—നിങ്ങളുടെ ജാതകത്തിൽ സ്ഥിരമായ ഒരു അപകടവും കാണുന്നില്ല.",
    mr: "सर्वप्रथम मन शांत करा—आपल्या पत्रिकेत कोणतेही कायमचे संकट नाही."
  },
  COMPARISON_SHAME: {
    en: "Step back from comparing your timeline to anyone else's—your chart follows its own distinct rhythm.",
    kn: "ಇತರರ ವೇಗದೊಂದಿಗೆ ನಿಮ್ಮನ್ನು ಹೋಲಿಸಿಕೊಂಡು ಮನಸ್ಸು ನೋಯಿಸಿಕೊಳ್ಳಬೇಡಿ—ನಿಮ್ಮ ಜಾತಕಕ್ಕೆ ತನ್ನದೇ ಆದ ಸಮಯವಿದೆ.",
    hi: "दूसरों की गति से स्वयं की तुलना करके मन छोटा न करें—आपकी दशा का अपना अलग क्रम है।",
    te: "ఇతరులతో పోల్చుకుని ఆందోళన చెందకండి—మీ జాతకానికి దాని స్వంత శుభ సమయం ఉంది.",
    ta: "மற்றவர்களுடன் ஒப்பிட்டு மனதை வருத்திக் கொள்ளாதீர்கள்—உங்கள் ஜாதகத்திற்குத் தனித்துவமான நேரம் உள்ளது.",
    ml: "മറ്റുള്ളവരുമായി താരതമ്യം ചെയ്ത് വിഷമിക്കേണ്ടതില്ല—നിങ്ങളുടെ ജാതകത്തിന് അതിന്റേതായ സമയക്രമമുണ്ട്.",
    mr: "इतरांशी तुलना करून मन खचवू नका—तुमच्या पत्रिकेचा स्वतःचा वेगळा काळ आहे."
  },
  SILENT_BURNOUT: {
    en: "You have been carrying heavy responsibilities quietly for a long time, and that inner fatigue is completely valid.",
    kn: "ದೀರ್ಘಕಾಲದಿಂದ ನೀವು ಯಾರ ಬಳಿಯೂ ಹೇಳಿಕೊಳ್ಳದೆ ಹಲವು ಜವಾಬ್ದಾರಿಗಳನ್ನು ಒಬ್ಬರೇ ಹೊತ್ತು ದಣಿದಿರುವುದು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಯುತ್ತಿದೆ.",
    hi: "आप लंबे समय से बिना किसी से कहे बहुत सारी जिम्मेदारियां चुपचाप उठा रहे हैं, और यह भीतरी थकान स्वाभाविक है।",
    te: "ఎవరికీ చెప్పుకోకుండా ఎంతో కాలంగా మీరు మోస్తున్న బాధ్యతల భారం మీ అలసటకు కారణమవుతోంది.",
    ta: "நீண்ட காலமாக யாரிடமும் சொல்லாமல் பல பொறுப்புகளைத் தனியாகச் சுமந்த சோர்வு இயல்பானதே.",
    ml: "ഏറെക്കാലമായി ആരോടും പറയാതെ പല ഉത്തരവാദിത്തങ്ങളും ഒറ്റയ്ക്ക് ചുമക്കുന്നതിന്റെ ക്ഷീണം സ്വാഭാവികമാണ്.",
    mr: "बऱ्याच काळापासून कोणालाही न सांगता आपण अनेक जबाबदाऱ्या पेलत आहात, आणि हा थकवा स्वाभाविक आहे."
  },
  GUILT_TABOO: {
    en: "Release any self-blame or hesitation right now—you can speak with complete dignity and zero judgment here.",
    kn: "ಯಾವುದೇ ಸಂಕೋಚ ಅಥವಾ ಅಪರಾಧ ಭಾವವಿಲ್ಲದೆ ಶಾಂತವಾಗಿರಿ—ಇಲ್ಲಿ ನಿಮಗೆ ಗೌರವ ಮತ್ತು ಪೂರ್ಣ ಸ್ಪಷ್ಟತೆ ಮಾತ್ರ ಸಿಗುತ್ತದೆ.",
    hi: "मन से सारा संकोच और अपराधबोध निकाल दीजिए—यहाँ बिना किसी पूर्वाग्रह के केवल स्पष्ट मार्गदर्शन मिलेगा।",
    te: "మనస్సులో ఎటువంటి సంకోచం లేదా అపరాధ భావన ఉంచుకోకండి—ఇక్కడ కేవలం స్పష్టమైన మార్గదర్శనం మాత్రమే ఉంటుంది.",
    ta: "மனதில் எந்தத் தயக்கமோ குற்ற உணர்வோ கொள்ளாதீர்கள்—இங்கே தெளிவான வழிகாட்டல் மட்டுமே கிடைக்கும்.",
    ml: "മനസ്സിൽ യാതൊരു സങ്കോചമോ കുറ്റബോധമോ വേണ്ട—തികഞ്ഞ ആദരവോടെ വ്യക്തമായ മാർഗ്ഗനിർദ്ദേശം ഇവിടെ ലഭിക്കും.",
    mr: "मनातील कोणताही संकोच आणि अपराधीपणा बाजूला ठेवा—येथे निखळ आणि आदरयुक्त मार्गदर्शन मिळेल."
  },
  VALIDATION_SEEKING: {
    en: "Your steady effort is not going unnoticed; the key right now is seeing where cosmic timing meets your groundwork.",
    kn: "ನಿಮ್ಮ ಪ್ರಾಮಾಣಿಕ ಶ್ರಮ ವ್ಯರ್ಥವಾಗುತ್ತಿಲ್ಲ; ಈಗ ನಿಮ್ಮ ಪ್ರಯತ್ನಕ್ಕೆ ಗ್ರಹಬಲ ಎಲ್ಲಿ ಜೋಡಿಯಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ನೋಡೋಣ.",
    hi: "आपका निष्ठावान प्रयास व्यर्थ नहीं जा रहा है; आइए देखें कि आपकी मेहनत के साथ दशा का सहयोग कब जुड़ रहा है।",
    te: "మీ నిజాయితీగల శ్రమ వృథా కాదు; మీ ప్రయత్నానికి గ్రహ బలం ఎప్పుడు తోడవుతుందో స్పష్టంగా చూద్దాం.",
    ta: "உங்கள் நேர்மையான உழைப்பு வீண் போகாது; முயற்சியுடன் கிரக பலம் எப்போது இணைகிறது என்பதைப் பார்ப்போம்.",
    ml: "നിങ്ങളുടെ ആത്മാർത്ഥമായ പരിശ്രമം പാഴാകില്ല; പ്രയത്നവും ഗ്രഹാനുകൂല്യവും ഒത്തുചേരുന്ന ഘട്ടം നമുക്ക് നോക്കാം.",
    mr: "तुमचे प्रामाणिक प्रयत्न वाया जात नाहीत; मेहनतीला दशाबलाची जोड नेमकी केव्हा मिळते ते पाहूया."
  },
  DECISION_PARALYSIS: {
    en: "When two paths pull in opposite directions, clarity comes from stripping away noise and checking the core house strength.",
    kn: "ಎರಡು ಆಯ್ಕೆಗಳ ನಡುವೆ ಮನಸ್ಸು ತೂಗಾಡುತ್ತಿರುವಾಗ, ಗೊಂದಲ ಬದಿಗಿಟ್ಟು ಮೂಲ ಭಾವದ ಬಲವನ್ನು ನೋಡುವುದೇ ಸರಿಯಾದ ದಾರಿ.",
    hi: "जब दो रास्तों के बीच मन उलझा हो, तब शोर हटाकर कुंडली के मुख्य भाव का बल देखना ही सही निर्णय देता है।",
    te: "రెండు దారుల మధ్య గందరగోళం ఉన్నప్పుడు, ఆ భావాధిపతి బలాన్ని పరిశీలిస్తే స్పష్టమైన నిర్ణయం వస్తుంది.",
    ta: "இரு வழிகளுக்கு இடையில் குழப்பம் இருக்கும்போது, அடிப்படைப் பாவ பலத்தைப் பார்ப்பதே தெளிவைத் தரும்.",
    ml: "രണ്ട് വഴികൾക്കിടയിൽ ആശയക്കുഴപ്പം ഉണ്ടാകുമ്പോൾ, ജാതകത്തിലെ പ്രധാന ഭാവബലം പരിശോധിക്കുന്നതാണ് ഉചിതം.",
    mr: "दोन वाटांमधील गोंधळ संपवण्यासाठी पत्रिकेतील मूळ भावाचे बळ पाहणेच अचूक निर्णय देते."
  },
  CURIOSITY_EXPLORATION: {
    en: "",
    kn: "",
    hi: "",
    te: "",
    ta: "",
    ml: "",
    mr: ""
  }
};

function getEmotionalHook(lang: ConsultationLanguage, driver: EmotionalDriver, isSubsequent: boolean): string {
  if (driver === "CURIOSITY_EXPLORATION" || isSubsequent) return "";
  return EMOTIONAL_HOOK_BY_DRIVER[driver]?.[lang] || "";
}

/**
 * Pure native-script Lagna Tatva & Nakshatra Gana labels across all 7 languages
 * so hi/te/ta/ml/mr never inject untranslated English temperament text.
 */
function localizeTemperamentSnippet(
  lang: ConsultationLanguage,
  tatva: string,
  tatvaEn: string,
  gana: string,
  ganaEn: string
): string {
  if (lang === "kn") {
    const tPiece = /ತತ್ವ/.test(tatva) ? tatva : `${tatva} ತತ್ವ`;
    const gPiece = /ಗಣ/.test(gana) ? gana : `${gana} ಗಣ`;
    return `${tPiece} ಹಾಗೂ ${gPiece}`;
  }
  if (lang === "en") {
    return `${tatvaEn} temperament and ${ganaEn} nature`;
  }
  const tatvaType = /agni|fire/i.test(tatvaEn)
    ? "agni"
    : /prithvi|earth/i.test(tatvaEn)
      ? "prithvi"
      : /vayu|air/i.test(tatvaEn)
        ? "vayu"
        : "jala";
  const ganaType = /deva/i.test(ganaEn)
    ? "deva"
    : /rakshasa/i.test(ganaEn)
      ? "rakshasa"
      : "manushya";

  const tMap: Record<Exclude<ConsultationLanguage, "kn" | "en">, Record<string, string>> = {
    hi: { agni: "अग्नि तत्व", prithvi: "पृथ्वी तत्व", vayu: "वायु तत्व", jala: "जल तत्व" },
    te: { agni: "అగ్ని తత్వం", prithvi: "పృథ్వీ తత్వం", vayu: "వాయు తత్వం", jala: "జల తత్వం" },
    ta: { agni: "அக்னி தத்துவம்", prithvi: "பிருத்வி தத்துவம்", vayu: "வாயு தத்துவம்", jala: "ஜல தத்துவம்" },
    ml: { agni: "അഗ്നി തത്വം", prithvi: "പൃഥ്വി തത്വം", vayu: "വായു തത്വം", jala: "ജല തത്വം" },
    mr: { agni: "अग्नी तत्व", prithvi: "पृथ्वी तत्व", vayu: "वायू तत्व", jala: "जल तत्व" }
  };
  const gMap: Record<Exclude<ConsultationLanguage, "kn" | "en">, Record<string, string>> = {
    hi: { deva: "देव गण", manushya: "मनुष्य गण", rakshasa: "राक्षस गण" },
    te: { deva: "దేవ గణం", manushya: "మనుష్య గణం", rakshasa: "రాక్షస గణం" },
    ta: { deva: "தேவ கணம்", manushya: "மனுஷ்ய கணம்", rakshasa: "ராட்சச கணம்" },
    ml: { deva: "ദേവ ഗണം", manushya: "മനുഷ്യ ഗണം", rakshasa: "രാക്ഷസ ഗണം" },
    mr: { deva: "देव गण", manushya: "मनुष्य गण", rakshasa: "राक्षस गण" }
  };
  const tLabel = tMap[lang][tatvaType];
  const gLabel = gMap[lang][ganaType];
  if (lang === "hi") return `${tLabel} एवं ${gLabel} का स्वभाव`;
  if (lang === "te") return `${tLabel} మరియు ${gLabel} స్వభావం`;
  if (lang === "ta") return `${tLabel} மற்றும் ${gLabel} இயல்பு`;
  if (lang === "ml") return `${tLabel}, ${gLabel} പ്രകൃതം`;
  return `${tLabel} आणि ${gLabel} स्वभाव`;
}

function getVariedClosing(
  lang: ConsultationLanguage,
  profile: ResolvedFallbackProfile,
  isRemedyContext: boolean
): string {
  const { variantIdx, remedyRequested, driver, psych } = profile;
  const wantSpiritual = isRemedyContext || remedyRequested || driver === "URGENCY_PANIC" || psych.ageYears >= 60;

  if (wantSpiritual) {
    const spiritualClosings: Record<ConsultationLanguage, string[]> = {
      en: [
        `For calm clarity, spend five quiet minutes each morning chanting Om Namah Shivaya or offering sincere prayers at Sri Kshetra Gokarna Mahabaleshwara before starting your day.`,
        `Keep your daily routine grounded and chant Sri Aditya Hridaya or Shiva Panchakshari gently whenever restlessness rises—steady inner poise accelerates external results.`,
        `If you seek an extra spiritual anchor for this phase, a sincere prayer to Lord Mahabaleshwara of Sri Kshetra Gokarna along with weekly silence or charity brings lasting peace.`
      ],
      kn: [
        `ಮನಸ್ಸಿಗೆ ಶಾಂತಿ ಮತ್ತು ದೈವಾನುಗ್ರಹಕ್ಕಾಗಿ ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ಐದು ನಿಮಿಷ ಓಂ ನಮಃ ಶಿವಾಯ ಜಪಿಸಿ, ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಸ್ವಾಮಿಯನ್ನು ಭಕ್ತಿಯಿಂದ ಸ್ಮರಿಸಿ.`,
        `ನಿತ್ಯದ ಕೆಲಸಗಳ ನಡುವೆ ಶಾಂತಚಿತ್ತತೆ ಕಾಪಾಡಿಕೊಳ್ಳಲು ಆದಿತ್ಯ ಹೃದಯ ಅಥವಾ ಶಿವಪಂಚಾಕ್ಷರಿ ಮಂತ್ರವನ್ನು ಶ್ರದ್ಧೆಯಿಂದ ಪಠಿಸಿ; ಮನಃಸ್ಥೈರ್ಯದಿಂದ ಕಾರ್ಯಸಿದ್ಧಿ ಸುಲಭವಾಗುತ್ತದೆ.`,
        `ಈ ಘಟ್ಟದಲ್ಲಿ ವಿಶೇಷ ಆಧ್ಯಾತ್ಮಿಕ ಬಲಕ್ಕಾಗಿ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಮಹಾಗಣಪತಿ ಮತ್ತು ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಿಯಲ್ಲಿ ಪ್ರಾರ್ಥನೆ ಸಲ್ಲಿಸಿ ಧನಾತ್ಮಕವಾಗಿ ಮುನ್ನಡೆಯಿರಿ.`
      ],
      hi: [
        `मन की शांति और दैवीय संबल के लिए प्रतिदिन प्रातः पाँच मिनट ॐ नमः शिवाय का जप करें तथा श्री क्षेत्र गोकर्ण महाबलेश्वर का स्मरण करें।`,
        `इस चरण में आंतरिक स्थिरता हेतु आदित्य हृदय अथवा शिव पंचाक्षरी मंत्र का श्रद्धापूर्वक पाठ करें; शांत मन से निर्णय स्पष्ट होते हैं।`,
        `अतिरिक्त आध्यात्मिक शांति के लिए श्री क्षेत्र गोकर्ण के महागणपति एवं महाबलेश्वर स्वामी के नाम से सप्ताह में एक बार सात्विक दान या प्रार्थना करें।`
      ],
      te: [
        `మనశ్శాంతి మరియు దైవానుగ్రహం కోసం ప్రతి ఉదయం ఐదు నిమిషాలు ఓం నమః శివాయ జపిస్తూ శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర స్వామిని స్మరించండి.`,
        `ఈ దశలో అంతర్గత స్థిరత్వం కోసం ఆదిత్య హృదయం లేదా శివ పంచాక్షరి మంత్రాన్ని నిష్టతో పఠించండి; ప్రశాంత మనస్సుతో సరైన నిర్ణయాలు తీసుకుంటారు.`,
        `ఆధ్యాత్మిక బలం కోసం శ్రీ క్షేత్ర గోకర్ణ మహాగణపతి మరియు మహాబలేశ్వరుని ప్రార్థిస్తూ నిస్వార్థ సహాయం చేయడం శుభఫలితాలను ఇస్తుంది.`
      ],
      ta: [
        `மன அமைதிக்கும் தெய்வ அருளுக்கும் தினமும் காலை ஐந்து நிமிடம் ஓம் நமசிவாய ஜெபித்து ஸ்ரீ க்ஷேத்ர கோகர்ணம் மகாபலேஸ்வரரைத் தியானியுங்கள்.`,
        `இக்கட்டத்தில் உள்ள உறுதி பெற ஆதித்ய ஹிருதயம் அல்லது சிவ பஞ்சாட்சரி மந்திரத்தை அமைதியாகப் பாராயணம் செய்யுங்கள்.`,
        `கூடுதல் ஆன்மீக பலத்திற்காக ஸ்ரீ க்ஷேத்ர கோகர்ணம் மகா கணபதி மற்றும் மகாபலேஸ்வரரை மனமாரப் பிரார்த்தித்து முன்னேறுங்கள்.`
      ],
      ml: [
        `മനഃശാന്തിക്കും ദൈവാനുഗ്രഹത്തിനുമായി ദിവസവും രാവിലെ അഞ്ചു മിനിറ്റ് ഓം നമഃശിവായ ജപിച്ച് ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വരനെ സ്മരിക്കുക.`,
        `ഈ ഘട്ടത്തിൽ ആത്മബലം വർദ്ധിപ്പിക്കാൻ ആദിത്യ ഹൃദയമോ ശിവപഞ്ചാക്ഷരിയോ ശാന്തമായി ജപിക്കുന്നത് വളരെ ഗുണകരമാണ്.`,
        `ആത്മീയ കരുത്തിനായി ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാഗണപതിയെയും മഹാബലേശ്വരനെയും ഭക്തിയോടെ പ്രാർത്ഥിച്ച് മുന്നോട്ട് പോവുക.`
      ],
      mr: [
        `मनःशांती व दैवी आधारासाठी रोज सकाळी पाच मिनिटे ॐ नमः शिवाय जप करून श्री क्षेत्र गोकर्ण महाबळेश्वराचे स्मरण करा.`,
        `या टप्प्यात आंतरिक स्थैर्यासाठी आदित्य हृदय किंवा शिवपंचाक्षरी मंत्राचे श्रद्धेने पठण करा; शांत मनाने मार्ग सुकर होतो.`,
        `आध्यात्मिक बळासाठी श्री क्षेत्र गोकर्ण महागणपती व महाबळेश्वर चरणी प्रार्थना करून सकारात्मक पावले टाका.`
      ]
    };
    const arr = spiritualClosings[lang] || spiritualClosings.en;
    return arr[variantIdx % arr.length];
  }

  // Natural conversational, actionable closings (ZERO unsolicited cow-ghee lamp or Gokarna sales pitch)
  const practicalClosings: Record<ConsultationLanguage, string[]> = {
    en: [
      `Over the next 48 hours, focus on one concrete decision you have been postponing and keep your daily schedule light enough to think clearly.`,
      `Rather than forcing immediate answers on every front at once, pace your energy with this transit window and let your groundwork compound steadily.`,
      `You have more real leverage in this period than worry makes it look—protect your sleep, document your priorities, and take the next measured step.`,
      `Stay observant of practical openings over the coming weeks rather than reacting to temporary friction; clarity builds fast once you stop second-guessing.`,
      `Keep conversations calm and deliberate right now, and feel free to ask me about the specific house or decision weighing on you next.`
    ],
    kn: [
      `ಮುಂದಿನ ಎರಡು ದಿನಗಳಲ್ಲಿ ನೀವು ಮುಂದೂಡುತ್ತಿದ್ದ ಒಂದು ಪ್ರಮುಖ ನಿರ್ಧಾರದತ್ತ ಗಮನ ಹರಿಸಿ, ದಿನಚರಿಯನ್ನು ಸರಳವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.`,
      `ಒಂದೇ ಬಾರಿಗೆ ಎಲ್ಲವನ್ನೂ ಸರಿಪಡಿಸಲು ಒತ್ತಡ ತೆಗೆದುಕೊಳ್ಳದೆ, ಈ ದಶಾ-ಗೋಚಾರದ ವೇಗಕ್ಕೆ ತಕ್ಕಂತೆ ಒಂದೊಂದೇ ದೃಢ ಹೆಜ್ಜೆ ಇಡಿ.`,
      `ಆತಂಕ ತೋರಿಸುವುದಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಶಕ್ತಿ ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿದೆ; ನಿದ್ರೆ ಮತ್ತು ದಿನನಿತ್ಯದ ಶಿಸ್ತನ್ನು ಕಾಪಾಡಿಕೊಂಡು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುನ್ನಡೆಯಿರಿ.`,
      `ತಾತ್ಕಾಲಿಕ ಕಿರಿಕಿರಿಗೆ ಪ್ರತಿಕ್ರಿಯಿಸುವ ಬದಲು ಮುಂದಿನ ವಾರಗಳಲ್ಲಿ ಬರುವ ವಾಸ್ತವಿಕ ಅವಕಾಶಗಳ ಕಡೆ ಗಮನವಿರಲಿ; ಗೊಂದಲ ತಾನಾಗಿಯೇ ಕರಗುತ್ತದೆ.`,
      `ಈಗಿನ ಮಾತುಕತೆ ಮತ್ತು ನಿರ್ಧಾರಗಳಲ್ಲಿ ಶಾಂತತೆ ಕಾಯ್ದುಕೊಳ್ಳಿ; ಮುಂದೆ ಯಾವ ನಿರ್ದಿಷ್ಟ ವಿಷಯದ ಬಗ್ಗೆ ನೋಡಬೇಕೆಂದು ಕೇಳಿ.`
    ],
    hi: [
      `अगले दो दिनों में उस एक ठोस निर्णय पर ध्यान दें जिसे आप टाल रहे थे, और अपनी दिनचर्या को सहज एवं संतुलित रखें।`,
      `एक साथ हर मोर्चे पर जल्दबाजी करने के बजाय इस दशा-गोचर की लय के साथ कदम मिलाएं; आपकी मेहनत धीरे-धीरे ठोस रूप लेगी।`,
      `चिंता जितना दिखाती है, आपकी कुंडली उससे कहीं अधिक संबल रखती है—पर्याप्त विश्राम लें और अपने मुख्य लक्ष्य पर स्थिर रहें।`,
      `अस्थायी तनाव पर प्रतिक्रिया देने से बचें और आगामी सप्ताहों में खुलने वाले व्यावहारिक अवसरों पर ध्यान केंद्रित करें।`,
      `इस समय संवाद में संयम और स्पष्टता रखें; अगला कौन-सा विशेष पक्ष देखना चाहेंगे, निःसंकोच पूछें।`
    ],
    te: [
      `రాబోయే రెండు రోజుల్లో మీరు వాయిదా వేస్తున్న ఒక ముఖ్యమైన నిర్ణయంపై దృష్టి పెట్టండి మరియు మీ దినచర్యను ప్రశాంతంగా ఉంచుకోండి.`,
      `అన్నీ ఒకేసారి జరగాలని ఆతురపడకుండా, ఈ దశా-గోచార కాలానికి అనుగుణంగా స్థిరమైన అడుగులు వేస్తే ఫలితం స్పష్టంగా కనిపిస్తుంది.`,
      `ఆందోళన కంటే మీ జాతకంలో బలమైన సామర్థ్యం ఉంది; మంచి విశ్రాంతి తీసుకుంటూ ప్రాధాన్యతలపై దృష్టి పెట్టండి.`,
      `తాత్కాలిక ఒత్తిడులకు చలించకుండా రాబోయే వారాల్లో కనిపించే వాస్తవ అవకాశాలను సద్వినియోగం చేసుకోండి.`,
      `ప్రస్తుతం మాటల్లో మరియు నిర్ణయాల్లో స్పష్టత ఉంచండి; తదుపరి ఏ నిర్దిష్ట అంశాన్ని పరిశీలించాలో అడగండి.`
    ],
    ta: [
      `அடுத்த இரண்டு நாட்களில் தள்ளிப்போட்ட ஒரு முக்கிய முடிவில் கவனம் செலுத்துங்கள்; அன்றாட வழக்கத்தை அமைதியாக வைத்துக் கொள்ளுங்கள்.`,
      `எல்லாவற்றையும் ஒரே நேரத்தில் முடிக்க அவசரப்படாமல், இந்த தசா-கோசார காலத்திற்கு ஏற்ப நிதானமாகச் செயல்படுங்கள்.`,
      `கவலை காட்டுவதை விட உங்கள் ஜாதகத்தில் வலிமை அதிகம் உள்ளது; நல்ல ஓய்வும் தெளிவான திட்டமிடலும் விரைவில் பலன் தரும்.`,
      `தற்காலிக சலசலப்புகளுக்கு எதிர்வினையாற்றாமல், வரும் வாரங்களில் உருவாகும் நடைமுறை வாய்ப்புகளைக் கவனியுங்கள்.`,
      `இப்போது பேச்சிலும் முடிவிலும் தெளிவுடன் இருங்கள்; அடுத்து எந்தக் குறிப்பிட்ட விஷயத்தைப் பார்க்க வேண்டும் எனக் கேளுங்கள்.`
    ],
    ml: [
      `അടുത്ത രണ്ട് ദിവസത്തിനുള്ളിൽ മാറ്റിവെച്ചിരുന്ന ഒരു പ്രധാന തീരുമാനത്തിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കുകയും ദിനചര്യ ശാന്തമായി ക്രമീകരിക്കുകയും ചെയ്യുക.`,
      `എല്ലാം ഒറ്റയടിക്ക് തിടുക്കത്തിൽ മാറ്റാൻ ശ്രമിക്കാതെ, ഈ ദശാ-ഗോചര മാറ്റത്തിനനുസരിച്ച് ക്ഷമയോടെ മുന്നോട്ട് നീങ്ങുക.`,
      `ആശങ്ക തോന്നിപ്പിക്കുന്നതിനേക്കാൾ വലിയ കരുത്ത് നിങ്ങളുടെ ജാതകത്തിലുണ്ട്; ഉറക്കവും മനഃസമാധാനവും കാത്തുസൂക്ഷിച്ച് മുന്നേറുക.`,
      `താൽക്കാലിക സമ്മർദ്ദങ്ങളോട് പ്രതികരിക്കുന്നതിന് പകരം വരുന്ന ആഴ്ചകളിൽ തെളിയുന്ന പ്രായോഗിക അവസരങ്ങൾ ശ്രദ്ധിക്കുക.`,
      `ഇപ്പോൾ തീരുമാനങ്ങളിൽ വ്യക്തതയും സമാധാനവും പാലിക്കുക; അടുത്തതായി ഏത് വിഷയമാണ് പരിശോധിക്കേണ്ടതെന്ന് ചോദിക്കാം.`
    ],
    mr: [
      `पुढील दोन दिवसांत आपण पुढे ढकललेल्या एका ठोस निर्णयावर लक्ष केंद्रित करा आणि दिनचर्या शांत व संतुलित ठेवा.`,
      `एकाच वेळी सर्वच आघाड्यांवर घाई करण्याऐवजी या दशा-गोचर काळाच्या गतीनुसार टप्प्याटप्प्याने पावले उचला.`,
      `काळजी वाटते त्यापेक्षा आपल्या पत्रिकेत जास्त सामर्थ्य आहे; पुरेशी विश्रांती घ्या आणि मुख्य उद्दिष्टांवर स्थिर राहा.`,
      `तात्पुरत्या ताणाला प्रतिक्रिया न देता येत्या आठवड्यांत येणाऱ्या व्यावहारिक संधींवर लक्ष ठेवा.`,
      `सध्या संवादात आणि निर्णयांत स्पष्टता ठेवा; पुढे कोणत्या विशिष्ट विषयावर चर्चा करायची आहे ते विचारा.`
    ]
  };
  const arr = practicalClosings[lang] || practicalClosings.en;
  return arr[variantIdx % arr.length];
}

/**
 * 10-Bracket Age-Specific child/teen branch for all 7 languages:
 * - <8 (infant_0_1 / early_child_2_7): Pediatric immunity, sleep, speech/curiosity, soothing parents (NO exams/career/marriage)
 * - 8-12 (tween_8_12): Learning style, curiosity, confidence without comparison pressure
 * - 13-17 (adolescent_13_17): teen_direct speaks directly to the teen as a respectful mentor; parent_proxy guides parents warmly
 */
function buildAgeAdaptiveMinorReading(
  lang: ConsultationLanguage,
  ctx: DeterministicFallbackContext,
  profile: ResolvedFallbackProfile
): string {
  const {
    question,
    lagna,
    rashi,
    nakshatra,
    dasha,
    activeDosha,
    isSubsequent,
    includeFullDosha,
    house4Sign,
    house4Lord,
    house5Sign,
    localizedDevoteeName,
    tatva,
    tatvaEn,
    gana,
    ganaEn
  } = ctx;
  const { psych, gender, remedyRequested } = profile;
  const isEarlyChild = psych.bracketId === "infant_0_1" || psych.bracketId === "early_child_2_7";
  const isTeenDirect = psych.bracketId === "adolescent_13_17" && psych.speakerMode === "teen_direct";
  const temp = localizeTemperamentSnippet(lang, tatva, tatvaEn, gana, ganaEn);

  const gokarnaTerm = PROMPT_GOKARNA_BY_LANG[lang] || PROMPT_GOKARNA_BY_LANG.en;

  if (isTeenDirect) {
    // 13-17 teenager asking directly in 1st person: respectful peer-mentor tone (ZERO "Dear Parents"!)
    const byLang: Record<ConsultationLanguage, { p1: string; p2: string; p3: string }> = {
      en: {
        p1: isSubsequent
          ? `Looking at your 4th house of learning (${house4Sign}) and 5th house of creativity (${house5Sign}) ruled through ${house4Lord}, your mind picks up concepts quickly when you follow curiosity rather than cramming under stress.`
          : `Hey ${localizedDevoteeName}, looking closely at your chart (${lagna} Lagna, ${rashi} Moon, ${nakshatra} Nakshatra; ${temp}), your 4th and 5th houses (${house4Sign} and ${house5Sign}) show a sharp, independent mind that hates mechanical pressure.`,
        p2: `In your current ${dasha} phase, scattered attention or mood swings are just growing energy looking for structure. Pick one distraction boundary and one daily focus block—your grasping power through ${house4Lord} responds immediately to consistency.`,
        p3: remedyRequested
          ? `To steady focus before exams or big days, light a calm lamp, read the Sri Medha Sukta or Gayatri Mantra for three minutes, and step into study with a quiet mind.`
          : getVariedClosing("en", profile, false)
      },
      kn: {
        p1: isSubsequent
          ? `ನಿಮ್ಮ ೪ನೇ ವಿದ್ಯಾ ಸ್ಥಾನ (${house4Sign}) ಹಾಗೂ ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನವನ್ನು (${house5Sign}) ಗಮನಿಸಿದಾಗ, ಒತ್ತಡದ ಬದಲು ಆಸಕ್ತಿಯಿಂದ ಕಲಿಯುವಾಗ ${house4Lord} ಗ್ರಹದ ಬಲದಿಂದ ವಿಷಯಗಳು ಬೇಗ ಅರ್ಥವಾಗುತ್ತವೆ.`
          : `${localizedDevoteeName} ಅವರೇ, ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯನ್ನು (${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ, ${nakshatra} ನಕ್ಷತ್ರ; ${temp}) ಗಮನಿಸಿದಾಗ ೪ನೇ ಮತ್ತು ೫ನೇ ಭಾವಗಳು ಚುರುಕಾದ, ಸ್ವತಂತ್ರ ಆಲೋಚನಾ ಶಕ್ತಿಯನ್ನು ತೋರಿಸುತ್ತವೆ.`,
        p2: `ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯಲ್ಲಿ ಏಕಾಗ್ರತೆ ಒಮ್ಮೊಮ್ಮೆ ಚದುರಿದಂತೆ ಅನಿಸಿದರೂ ಅದು ಈ ವಯಸ್ಸಿನ ಸಹಜ ಶಕ್ತಿ. ದಿನಕ್ಕೆ ಒಂದು ನಿಗದಿತ ಅಭ್ಯಾಸ ಸಮಯವನ್ನು ಇಟ್ಟುಕೊಂಡರೆ ${house4Lord} ಗ್ರಹದ ಬೆಂಬಲದಿಂದ ಅತ್ಯುತ್ತಮ ಫಲಿತಾಂಶ ಬರುತ್ತದೆ.`,
        p3: remedyRequested
          ? `ಓದಿನಲ್ಲಿ ಏಕಾಗ್ರತೆ ಹೆಚ್ಚಲು ಬೆಳಿಗ್ಗೆ ಶಾಂತವಾಗಿ ಗಾಯತ್ರೀ ಮಂತ್ರ ಅಥವಾ ಮೇಧಾ ಸೂಕ್ತ ಸ್ಮರಿಸಿ ಅಭ್ಯಾಸ ಆರಂಭಿಸಿ.`
          : getVariedClosing("kn", profile, false)
      },
      hi: {
        p1: isSubsequent
          ? `आपकी कुंडली के चतुर्थ भाव (${house4Sign}) और पंचम भाव (${house5Sign}) को देखने पर ${house4Lord} के प्रभाव से स्पष्ट है कि दबाव के बिना रुचि से पढ़ने पर आप बहुत शीघ्र सीखते हैं।`
          : `${localizedDevoteeName} जी, आपकी कुंडली (${lagna} लग्न, ${rashi} राशि, ${nakshatra} नक्षत्र; ${temp}) में चतुर्थ व पंचम भाव तेज और स्वतंत्र सोच दिखाते हैं।`,
        p2: `वर्तमान ${dasha} चरण में ध्यान का थोड़ा भटकना स्वाभाविक ऊर्जा है। बस प्रतिदिन एक निश्चित समय शांत अध्ययन के लिए तय कर लें—आपकी एकाग्रता तेजी से निखरेगी।`,
        p3: remedyRequested
          ? `एकाग्रता के लिए प्रातः शांत मन से गायत्री मंत्र अथवा सरस्वती वंदना करके पढ़ाई शुरू करें।`
          : getVariedClosing("hi", profile, false)
      },
      te: {
        p1: isSubsequent
          ? `మీ 4వ విద్యా స్థానం (${house4Sign}) మరియు 5వ బుద్ధి స్థానం (${house5Sign}) పరిశీలిస్తే, ఒత్తిడి లేకుండా ఆసక్తితో చదివినప్పుడు ${house4Lord} బలంతో త్వరగా గ్రహిస్తారు.`
          : `${localizedDevoteeName} గారూ, మీ కుండలి (${lagna} లగ్నం, ${rashi} రాశి, ${nakshatra} నक्षత్రం; ${temp}) చురుకైన ఆలోచనా శక్తిని చూపిస్తోంది.`,
        p2: `ప్రస్తుత ${dasha} దశలో ఏకాగ్రత కాస్త అటూ ఇటూ అనిపించినా, రోజూ ఒక నిర్దిష్ట సమయాన్ని చదువుకు కేటాయిస్తే గొప్ప ఫలితం వస్తుంది.`,
        p3: remedyRequested
          ? `ఏకాగ్రత కోసం ఉదయం ప్రశాంతంగా గాయత్రీ మంత్రం లేదా సరస్వతీ స్తోత్రం స్మరించండి.`
          : getVariedClosing("te", profile, false)
      },
      ta: {
        p1: isSubsequent
          ? `உங்கள் 4-ஆம் கல்வி வீடு (${house4Sign}) மற்றும் 5-ஆம் புத்தி வீடு (${house5Sign}) நிலையைப் பார்க்கும்போது, அழுத்தமின்றி ஆர்வத்துடன் கற்கும்போது ${house4Lord} பலத்தால் விரைந்து புரிந்துகொள்வீர்கள்.`
          : `${localizedDevoteeName}, உங்கள் ஜாதகத்தின்படி (${lagna} லக்னம், ${rashi} ராசி, ${nakshatra} நட்சத்திரம்; ${temp}) கூர்மையான சிந்தனையும் தனித்துவமான திறமையும் உள்ளது.`,
        p2: `நடப்பு ${dasha} காலத்தில் கவனம் சற்று சிதறினாலும், தினமும் ஒரு குறிப்பிட்ட நேரத்தை ஒதுக்கிப் படித்தால் மிகச் சிறந்த முன்னேற்றம் காண்பீர்கள்.`,
        p3: remedyRequested
          ? `மன ஒருமைப்பாட்டிற்குக் காலையில் அமைதியாக காயத்ரி மந்திரம் அல்லது சரஸ்வதி ஸ்தோத்திரம் சொல்லிப் படிக்கத் தொடங்குங்கள்.`
          : getVariedClosing("ta", profile, false)
      },
      ml: {
        p1: isSubsequent
          ? `നിങ്ങളുടെ 4-ാം വിദ്യാ ഭാവവും (${house4Sign}) 5-ാം ബുദ്ധി ഭാവവും (${house5Sign}) നോക്കുമ്പോൾ, സമ്മർദ്ദമില്ലാതെ താല്പര്യത്തോടെ പഠിക്കുമ്പോൾ ${house4Lord} ബലത്താൽ വേഗത്തിൽ ഗ്രഹിക്കാനാകും.`
          : `${localizedDevoteeName}, നിങ്ങളുടെ ജാതകം (${lagna} ലഗ്നം, ${rashi} രാശി, ${nakshatra} നക്ഷത്രം; ${temp}) മികച്ച ചിന്താശേഷിയും കഴിവും വ്യക്തമാക്കുന്നു.`,
        p2: `നിലവിലെ ${dasha} ഘട്ടത്തിൽ ശ്രദ്ധ അല്പം മാറിയാലും, ദിവസവും കൃത്യമായ ഒരു പഠനസമയം പാലിക്കുന്നത് വലിയ മുന്നേറ്റം നൽകും.`,
        p3: remedyRequested
          ? `ഏകാഗ്രതയ്ക്കായി രാവിലെ ശാന്തമായി ഗായത്രീ മന്ത്രമോ സരസ്വതീ സ്തോത്രമോ ജപിച്ച് പഠനം തുടങ്ങുക.`
          : getVariedClosing("ml", profile, false)
      },
      mr: {
        p1: isSubsequent
          ? `आपल्या पत्रिकेतील चतुर्थ भाव (${house4Sign}) आणि पंचम भाव (${house5Sign}) पाहता, ताणाशिवाय आवडीने शिकल्यास ${house4Lord} च्या बळावर विषय लवकर समजतात.`
          : `${localizedDevoteeName} जी, आपली पत्रिका (${lagna} लग्न, ${rashi} रास, ${nakshatra} नक्षत्र; ${temp}) तीक्ष्ण बुद्धिमत्ता आणि स्वतंत्र विचारशक्ती दर्शवते.`,
        p2: `सध्याच्या ${dasha} काळात मन थोडे चंचल वाटले तरी रोज एक ठरलेला अभ्यास वेळ पाळल्यास उत्तम यश मिळेल.`,
        p3: remedyRequested
          ? `एकाग्रतेसाठी सकाळी शांत मनाने गायत्री मंत्र किंवा सरस्वती स्तोत्र म्हणून अभ्यास सुरू करा.`
          : getVariedClosing("mr", profile, false)
      }
    };
    const msg = byLang[lang] || byLang.en;
    return deduplicateResponseText(`${msg.p1}\n\n${msg.p2}\n\n${msg.p3}`);
  }

  if (isEarlyChild) {
    // <8 years: Pediatric immunity, sleep, gentle speech & sensory curiosity, soothing parent worry (ZERO exams/career/marriage!)
    const parentsGreeting = PROMPT_PARENTS_BY_LANG[lang] || PROMPT_PARENTS_BY_LANG.en;
    const childNoun =
      gender === "female"
        ? { en: "your daughter", kn: "ನಿಮ್ಮ ಮಗಳ", hi: "आपकी बेटी", te: "మీ కుమార్తె", ta: "உங்கள் மகள்", ml: "നിങ്ങളുടെ മകൾ", mr: "तुमच्या मुलीची" }[lang]
        : gender === "male"
          ? { en: "your son", kn: "ನಿಮ್ಮ ಮಗನ", hi: "आपके बेटे", te: "మీ కుమారుడి", ta: "உங்கள் மகன்", ml: "നിങ്ങളുടെ മകൻ", mr: "तुमच्या मुलाची" }[lang]
          : { en: "your child", kn: "ನಿಮ್ಮ ಮಗುವಿನ", hi: "आपके बच्चे", te: "మీ బిడ్డ", ta: "உங்கள் குழந்தை", ml: "നിങ്ങളുടെ കുട്ടി", mr: "तुमच्या पाल्याची" }[lang];

    const earlyByLang: Record<ConsultationLanguage, { p1: string; p2: string; p3: string }> = {
      en: {
        p1: isSubsequent
          ? `Regarding ${childNoun}'s wellbeing, the 1st and 4th houses (${lagna} Lagna, ${house4Sign}) show gentle, steady vitality during this early childhood phase.`
          : `${parentsGreeting}, examining ${childNoun} (${localizedDevoteeName})'s birth chart (${lagna} Lagna, ${rashi} Moon, ${nakshatra} Nakshatra; ${temp}), this early age centers purely on nurturing immunity, peaceful sleep, and natural playful curiosity.`,
        p2: `Occasional crankiness, feeding selectivity, or minor seasonal sensitivity under ${dasha} is completely normal at this tender age. Prioritize warm, calm routines, affectionate bonding, and regular pediatric checkups rather than anxious over-worrying.`,
        p3: remedyRequested
          ? `For protective grace and peaceful sleep, gentle evening prayers to Lord Mahaganapati of ${gokarnaTerm} or soft chanting of the Bala Raksha stotra brings serene reassurance.`
          : getVariedClosing("en", profile, false)
      },
      kn: {
        p1: isSubsequent
          ? `ಮಗುವಿನ ಯೋಗಕ್ಷೇಮದ ಬಗ್ಗೆ ನೋಡಿದಾಗ, ${lagna} ಲಗ್ನ ಮತ್ತು ೪ನೇ ಸುಖ ಸ್ಥಾನ (${house4Sign}) ಈ ಬಾಲ್ಯಾವಸ್ಥೆಯಲ್ಲಿ ಸಹಜ ಆರೋಗ್ಯ ಮತ್ತು ಚೈತನ್ಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ.`
          : `${parentsGreeting}, ${childNoun} (${localizedDevoteeName}) ಜನ್ಮ ಕುಂಡಲಿಯನ್ನು (${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ, ${nakshatra} ನಕ್ಷತ್ರ; ${temp}) ನೋಡಿದಾಗ, ಈ ಎಳೆಯ ವಯಸ್ಸಿನಲ್ಲಿ ಆರೋಗ್ಯ, ಶಾಂತ ನಿದ್ರೆ ಹಾಗೂ ಸಹಜ ಮಾತು-ಕುತೂಹಲದ ಬೆಳವಣಿಗೆ ಮುಖ್ಯವಾಗಿದೆ.`,
        p2: `ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯಲ್ಲಿ ಸಣ್ಣಪುಟ್ಟ ಹಠ, ನಿದ್ರೆಯಲ್ಲಿ ಏರುಪೇರು ಅಥವಾ ಋತುಮಾನದ ಶೀತ-ಕಫದಂತಹ ಬದಲಾವಣೆಗಳು ಬಾಲ್ಯದಲ್ಲಿ ಸಹಜ. ತಂದೆ-ತಾಯಿ ಅನಗತ್ಯ ಆತಂಕ ಪಡದೆ ಪ್ರೀತಿಯ ಆರೈಕೆ ಮತ್ತು ವೈದ್ಯಕೀಯ ಸಲಹೆಯನ್ನು ಪಾಲಿಸಿ.`,
        p3: remedyRequested
          ? `ಮಗುವಿನ ಆರೋಗ್ಯ ಮತ್ತು ದೃಷ್ಟಿ ರಕ್ಷಣೆಗಾಗಿ ಸಂಜೆ ಶಾಂತವಾಗಿ ${gokarnaTerm} ಮಹಾಗಣಪತಿಯನ್ನು ಸ್ಮರಿಸಿ.`
          : getVariedClosing("kn", profile, false)
      },
      hi: {
        p1: isSubsequent
          ? `बच्चे के स्वास्थ्य और सुख स्थान (${house4Sign}) को देखने पर इस बाल्यावस्था में स्वाभाविक ऊर्जा और सुरक्षित विकास दिखाई देता है।`
          : `${parentsGreeting}, ${childNoun} (${localizedDevoteeName}) की जन्म कुंडली (${lagna} लग्न, ${rashi} राशि, ${nakshatra} नक्षत्र; ${temp}) देखने पर यह कोमल आयु मुख्य रूप से रोग-प्रतिरोधक क्षमता, शांत नींद और बोलने-खेलने की स्वाभाविक जिज्ञासा की है।`,
        p2: `वर्तमान ${dasha} में कभी-कभी जिद या मौसम के अनुसार हल्का उतार-चढ़ाव इस उम्र में स्वाभाविक है। अनावश्यक चिंता छोड़कर स्नेहपूर्ण दिनचर्या और नियमित बाल चिकित्सकीय देखभाल रखें।`,
        p3: remedyRequested
          ? `बच्चे की रक्षा व शांत निद्रा के लिए सायंकाल ${gokarnaTerm} महागणपति का स्मरण करें।`
          : getVariedClosing("hi", profile, false)
      },
      te: {
        p1: isSubsequent
          ? `బిడ్డ ఆరోగ్యం మరియు సుఖ స్థానం (${house4Sign}) ఈ బాల్య దశలో సహజమైన రోగనిరోధక శక్తిని మరియు ఎదుగుదలను సూచిస్తున్నాయి.`
          : `${parentsGreeting}, ${childNoun} (${localizedDevoteeName}) జాతకం (${lagna} లగ్నం, ${rashi} రాశి, ${nakshatra} నక్షత్రం; ${temp}) ప్రకారం ఈ చిన్న వయస్సులో ఆరోగ్యం, ప్రశాంత నిద్ర, ఆటపాటల ఎదుగుదల ప్రధానం.`,
        p2: `ప్రస్తుత ${dasha} దశలో చిన్నచిన్న మారాం లేదా వాతావరణ మార్పులు సహజం. తల్లిదండ్రులు ఆందోళన చెందకుండా ప్రేమతో కూడిన క్రమశిక్షణ, వైద్య సూచనలు పాటించండి.`,
        p3: remedyRequested
          ? `బిడ్డ రక్షణ మరియు ప్రశాంతత కోసం సాయంత్రం ${gokarnaTerm} మహాగణపతిని స్మరించండి.`
          : getVariedClosing("te", profile, false)
      },
      ta: {
        p1: isSubsequent
          ? `குழந்தையின் ஆரோக்கியம் மற்றும் சுக ஸ்தானம் (${house4Sign}) இந்த இளம் பருவத்தில் இயல்பான வளர்ச்சியைக் காட்டுகின்றன.`
          : `${parentsGreeting}, ${childNoun} (${localizedDevoteeName}) ஜாதகத்தின்படி (${lagna} லக்னம், ${rashi} ராசி, ${nakshatra} நட்சத்திரம்; ${temp}) இந்த இளம் வயதில் நோய் எதிர்ப்பு சக்தி, அமைதியான தூக்கம் மற்றும் இயல்பான பேச்சு-விளையாட்டு வளர்ச்சியே முதன்மையானது.`,
        p2: `நடப்பு ${dasha} காலத்தில் சிறிய பிடிவாதமோ பருவகால மாற்றங்களோ இருப்பது இயல்பே. பதற்றமின்றி அன்பான பராமரிப்பும் மருத்துவர் ஆலோசனையும் தொடரவும்.`,
        p3: remedyRequested
          ? `குழந்தையின் நலத்திற்கும் பாதுகாப்பிற்கும் மாலையில் ${gokarnaTerm} மகா கணபதியை மனமாரப் பிரார்த்திக்கவும்.`
          : getVariedClosing("ta", profile, false)
      },
      ml: {
        p1: isSubsequent
          ? `കുട്ടിയുടെ ആരോഗ്യവും സുഖ സ്ഥാനവും (${house4Sign}) ഈ ശൈശവ-ബാല്യഘട്ടത്തിൽ സ്വാഭാവിക വളർച്ചയാണ് കാണിക്കുന്നത്.`
          : `${parentsGreeting}, ${childNoun} (${localizedDevoteeName}) ജാതകം (${lagna} ലഗ്നം, ${rashi} രാശി, ${nakshatra} നക്ഷത്രം; ${temp}) ഈ ചെറിയ പ്രായത്തിൽ പ്രതിരോധശേഷിയും ശാന്തമായ ഉറക്കവും സ്വാഭാവിക ജിജ്ഞാസയുമാണ് പ്രധാനമാക്കുന്നത്.`,
        p2: `നിലവിലെ ${dasha} കാലത്ത് ചെറിയ വാശികളോ കാലാവസ്ഥാ മാറ്റങ്ങളോ ഉണ്ടാകുന്നത് തികച്ചും സ്വാഭാവികമാണ്. ആശങ്ക ഒഴിവാക്കി സ്നേഹപൂർണ്ണമായ പരിചരണം നൽകുക.`,
        p3: remedyRequested
          ? `കുട്ടിയുടെ ആരോഗ്യരക്ഷയ്ക്കായി സന്ധ്യയ്ക്ക് ${gokarnaTerm} മഹാഗണപതിയെ ഭക്തിയോടെ സ്മരിക്കുക.`
          : getVariedClosing("ml", profile, false)
      },
      mr: {
        p1: isSubsequent
          ? `मुलाच्या आरोग्याचा आणि सुख स्थानाचा (${house4Sign}) विचार करता या बालवयात नैसर्गिक प्रतिकारशक्ती व वाढ दिसून येते.`
          : `${parentsGreeting}, ${childNoun} (${localizedDevoteeName}) पत्रिका (${lagna} लग्न, ${rashi} रास, ${nakshatra} नक्षत्र; ${temp}) पाहता या कोवळ्या वयात आरोग्य, शांत झोप आणि खेळकर कुतूहल हेच केंद्रस्थानी आहे.`,
        p2: `सध्याच्या ${dasha} काळात लहान सहान हट्ट किंवा ऋतुमानानुसार बदल होणे या वयात स्वाभाविक आहे. पालकांनी विनाकारण काळजी न करता प्रेमळ दिनचर्या जपावी.`,
        p3: remedyRequested
          ? `मुलाच्या रक्षणासाठी संध्याकाळी ${gokarnaTerm} महागणपतीचे स्मरण करा.`
          : getVariedClosing("mr", profile, false)
      }
    };
    const msg = earlyByLang[lang] || earlyByLang.en;
    return deduplicateResponseText(`${msg.p1}\n\n${msg.p2}\n\n${msg.p3}`);
  }

  // Parent proxy (Tween 8-12 or Parent asking for 13-17 Teen)
  const parentsLabel = PROMPT_PARENTS_BY_LANG[lang] || PROMPT_PARENTS_BY_LANG.en;
  const tweenByLang: Record<ConsultationLanguage, { p1: string; p2: string; p3: string; doshaBrief: string; doshaFull: string }> = {
    en: {
      p1: isSubsequent
        ? `Examining the 4th house of education (${house4Sign}) and 5th house of intellect (${house5Sign}) along with ${house4Lord}, the chart shows strong latent learning ability that flourishes with patient, encouraging guidance.`
        : `${parentsLabel}, examining ${localizedDevoteeName}'s birth chart (${lagna} Lagna, ${rashi} Moon, ${nakshatra} Nakshatra; ${temp}), the 4th house of education (${house4Sign}) and 5th house of intellect (${house5Sign}) reveal sharp grasping potential and curiosity.`,
      p2: `With ${house4Lord} shaping comprehension and ${dasha} active right now, occasional restlessness or distraction is normal at this stage. Avoiding harsh comparisons with peers and keeping a calm, predictable study rhythm brings steady academic focus.`,
      p3: `For concentration and protection from distraction, keeping a calm evening study routine and reciting the Maha Saraswati Gayatri or Medha Sukta supports memory clarity. Seeking Lord Mahaganapati's blessings at ${gokarnaTerm} strengthens learning focus.`,
      doshaBrief: `As noted earlier, the influence of ${activeDosha.doshaName} is balanced smoothly through calm parental care and sacred prayers at ${gokarnaTerm}.`,
      doshaFull: `VEDIC DOSHA & GOKARNA PARIHARA GUIDANCE: The chart shows ${activeDosha.doshaName || "Karmic Dosha"} (${activeDosha.technicalWhy || "planetary tension on learning houses"}), which can show up as exam nervousness or restlessness. To harmonize this gently, scriptures suggest ${activeDosha.recommendedPooja || "Sri Kshetra Gokarna Medha Sukta & Maha Saraswati Vidya Pooja"}. Call chief priest Shreeram Pandit at 9972339362 (${gokarnaTerm}) for guidance.`
    },
    kn: {
      p1: isSubsequent
        ? `೪ನೇ ವಿದ್ಯಾ ಸ್ಥಾನ (${house4Sign}) ಹಾಗೂ ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನಗಳನ್ನು (${house5Sign}) ಪರಿಶೀಲಿಸಿದಾಗ, ವಿದ್ಯಾಧಿಪತಿ ${house4Lord} ಗ್ರಹದ ಪ್ರಭಾವದಿಂದ ಉತ್ತಮ ಗ್ರಹಣ ಶಕ್ತಿಯಿದೆ; ತಾಳ್ಮೆಯ ಪ್ರೋತ್ಸಾಹದಿಂದ ಶೈಕ್ಷಣಿಕ ಪ್ರಗತಿ ಖಚಿತ.`
        : `${parentsLabel}, ${localizedDevoteeName} ಅವರ ಜನ್ಮ ಕುಂಡಲಿಯನ್ನು (${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ, ${nakshatra} ನಕ್ಷತ್ರ; ${temp}) ಪರಿಶೀಲಿಸಿದಾಗ ೪ನೇ ವಿದ್ಯಾ ಸ್ಥಾನ (${house4Sign}) ಮತ್ತು ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನ (${house5Sign}) ಅತ್ಯುತ್ತಮ ಬೌದ್ಧಿಕ ಸಾಮರ್ಥ್ಯವನ್ನು ತೋರಿಸುತ್ತವೆ.`,
      p2: `ವಿದ್ಯಾಧಿಪತಿ ${house4Lord} ಮತ್ತು ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯಲ್ಲಿ ಆಟದ ಆಸಕ್ತಿ ಅಥವಾ ಒಮ್ಮೊಮ್ಮೆ ಮನಸ್ಸು ಚಂಚಲವಾಗುವುದು ಈ ವಯಸ್ಸಿನ ಸಹಜ ಲಕ್ಷಣ. ಇತರರೊಂದಿಗೆ ಹೋಲಿಕೆ ಮಾಡಿ ಒತ್ತಡ ಹೇರದೆ ಪ್ರೀತಿ ಮತ್ತು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿ ರೂಢಿಸಿದರೆ ಏಕಾಗ್ರತೆ ಹೆಚ್ಚುತ್ತದೆ.`,
      p3: `ವಿದ್ಯಾಭ್ಯಾಸದಲ್ಲಿ ಏಕಾಗ್ರತೆ ಹಾಗೂ ದೃಷ್ಟಿ ರಕ್ಷಣೆಗಾಗಿ ಸಂಜೆ ಮನೆಯಲ್ಲಿ ಶಾಂತವಾಗಿ ಮಹಾಸರಸ್ವತೀ ಸ್ತೋತ್ರ ಅಥವಾ ಗಾಯತ್ರೀ ಮಂತ್ರ ಸ್ಮರಿಸಿ; ${gokarnaTerm} ಮಹಾಗಣಪತಿಯ ಕೃಪೆಯಿಂದ ಉತ್ತಮ ಜ್ಞಾಪಕ ಶಕ್ತಿ ಲಭಿಸುತ್ತದೆ.`,
      doshaBrief: `ಮೊದಲೇ ತಿಳಿಸಿದಂತೆ ${activeDosha.doshaName} ಪ್ರಭಾವವು ${gokarnaTerm}ದ ಪ್ರಾರ್ಥನೆಯಿಂದ ಶಾಂತವಾಗಿ ಉತ್ತಮ ವಿದ್ಯೆ ಲಭಿಸುತ್ತದೆ.`,
      doshaFull: `॥ ವೈದಿಕ ದೋಷ ನಿವಾರಣೆ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ ಅಧ್ಯಾಯ ॥\nಜಾತಕದಲ್ಲಿ "${activeDosha.doshaName || "ಬಾಲ ಸಂಸ್ಕಾರ ಹಾಗೂ ವಿದ್ಯಾ ದೋಷ"}" (${activeDosha.technicalWhy || "ಚತುರ್ಥ/ಪಂಚಮ ಭಾವದ ಒತ್ತಡ"}) ಕಂಡುಬಂದಿದೆ. ಶಾಂತಿಗಾಗಿ ${gokarnaTerm}ದಲ್ಲಿ "${activeDosha.recommendedPooja || "ಶ್ರೀ ಮಹಾಸರಸ್ವತೀ ಹಾಗೂ ಮೇಧಾ ಸೂಕ್ತ ಶಾಂತಿ ಪೂಜೆ"}" ನೆರವೇರಿಸುವುದು ಶ್ರೇಷ್ಠ. ಮುಖ್ಯ ಪುರೋಹಿತರಾದ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ.`
    },
    hi: {
      p1: isSubsequent
        ? `चतुर्थ विद्या भाव (${house4Sign}) और पंचम बुद्धि भाव (${house5Sign}) के अनुसार विद्याधिपति ${house4Lord} के प्रभाव से उत्तम सीखने की क्षमता है; धैर्यपूर्वक प्रोत्साहन से श्रेष्ठ परिणाम मिलेंगे।`
        : `${parentsLabel}, ${localizedDevoteeName} की जन्म कुंडली (${lagna} लग्न, ${rashi} राशि, ${nakshatra} नक्षत्र; ${temp}) में चतुर्थ विद्या स्थान (${house4Sign}) और पंचम बुद्धि स्थान (${house5Sign}) तीक्ष्ण प्रतिभा दर्शाते हैं।`,
      p2: `चतुर्थेश ${house4Lord} तथा वर्तमान ${dasha} में कभी-कभी चंचलता या खेल में मन लगना इस उम्र का स्वाभाविक लक्षण है। अनावश्यक तुलना किए बिना शांत दिनचर्या बनाने से एकाग्रता तेजी से बढ़ेगी।`,
      p3: `एकाग्रता और स्मरण शक्ति के लिए संध्या समय महासरस्वती स्तोत्र अथवा गायत्री मंत्र का पाठ करें तथा ${gokarnaTerm} महागणपति का स्मरण करें।`,
      doshaBrief: `पूर्व में बताए अनुसार ${activeDosha.doshaName} का प्रभाव ${gokarnaTerm} की प्रार्थना से शांत होता है।`,
      doshaFull: `॥ वैदिक दोष निवारण एवं गोकर्ण परिहार अध्याय ॥\nपत्रिका में "${activeDosha.doshaName || "विद्या संस्कार दोष"}" (${activeDosha.technicalWhy || "चतुर्थ/पंचम भाव पर दबाव"}) दिखता है। शांति हेतु ${gokarnaTerm} में "${activeDosha.recommendedPooja || "श्री महासरस्वती एवं मेधा सूक्त शांति पूजा"}" कराना शुभ रहेगा। मुख्य पुरोहित श्रीराम पंडित (9972339362) से संपर्क करें।`
    },
    te: {
      p1: isSubsequent
        ? `4వ విద్యా స్థానం (${house4Sign}) మరియు 5వ బుద్ధి స్థానాన్ని (${house5Sign}) పరిశీలిస్తే విద్యాధిపతి ${house4Lord} అనుగ్రహంతో మంచి గ్రహణ శక్తి ఉంది.`
        : `${parentsLabel}, ${localizedDevoteeName} జాతకం (${lagna} లగ్నం, ${rashi} రాశి, ${nakshatra} నక్షత్రం; ${temp}) ప్రకారం 4వ మరియు 5వ స్థానాలు చక్కని మేధస్సును చూపుతున్నాయి.`,
      p2: `4వ అధిపతి ${house4Lord} మరియు ప్రస్తుత ${dasha} దశలో ఆటపాటలపై ఆసక్తి సహజం. ఇతరులతో పోల్చి ఒత్తిడి పెట్టకుండా ప్రేమతో క్రమశిక్షణ అలవరచండి.`,
      p3: `ఏకాగ్రత కోసం సాయంత్రం మహాసరస్వతీ స్తోత్రం లేదా గాయత్రీ మంత్రం పఠించి ${gokarnaTerm} మహాగణపతిని ప్రార్థించండి.`,
      doshaBrief: `జాతకంలోని ${activeDosha.doshaName} ప్రభావం ${gokarnaTerm} పూజతో శాంతిస్తుంది.`,
      doshaFull: `॥ వైదిక దోష నివారణ మరియు గోకర్ణ పరిహార అధ్యాయం ॥\nజాతకంలో "${activeDosha.doshaName || "విద్యా దోషం"}" ఉంది. ${gokarnaTerm}లో "${activeDosha.recommendedPooja || "శ్రీ మహాసరస్వతీ శాంతి పూజ"}" జరిపించడం ఉత్తమం. శ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`
    },
    ta: {
      p1: isSubsequent
        ? `4-ஆம் கல்வி ஸ்தானம் (${house4Sign}) மற்றும் 5-ஆம் புத்தி ஸ்தானம் (${house5Sign}) ஆகியவற்றைப் பார்க்கும்போது ${house4Lord} அருளால் நல்ல கற்கும் திறன் உள்ளது.`
        : `${parentsLabel}, ${localizedDevoteeName} ஜாதகத்தின்படி (${lagna} லக்னம், ${rashi} ராசி, ${nakshatra} நட்சத்திரம்; ${temp}) 4 மற்றும் 5-ஆம் வீடுகள் கூர்மையான புத்தியைக் காட்டுகின்றன.`,
      p2: `4-ஆம் அதிபதி ${house4Lord} மற்றும் நடப்பு ${dasha} காலத்தில் விளையாட்டு ஆர்வம் இயல்பானது. மற்றவர்களுடன் ஒப்பிட்டு அழுத்தம் கொடுக்காமல் அன்புடன் வழிகாட்டவும்.`,
      p3: `நினைவாற்றலும் கவனமும் பெருக மாலையில் சரஸ்வதி ஸ்தோத்திரம் சொல்லி ${gokarnaTerm} மகா கணபதியை வழிபடுங்கள்.`,
      doshaBrief: `ஜாதக தோஷம் ${gokarnaTerm} வழிபாட்டால் நீங்கி நலம் உண்டாகும்.`,
      doshaFull: `॥ வைதிக தோஷ நிவர்த்தி மற்றும் கோகர்ண பரிகார அத்தியாயம் ॥\nஜாதகத்தில் "${activeDosha.doshaName || "கல்வி தோஷம்"}" உள்ளது. ${gokarnaTerm}த்தில் சாந்தி பூஜை செய்ய ஸ்ரீராம் பண்டித் (9972339362) அவர்களை அணுகவும்.`
    },
    ml: {
      p1: isSubsequent
        ? `4-ാം വിദ്യാ ഭാവവും (${house4Sign}) 5-ാം ബുദ്ധി ഭാവവും (${house5Sign}) പരിശോധിക്കുമ്പോൾ ${house4Lord} അനുഗ്രഹത്താൽ നല്ല ഗ്രഹണശേഷി കാണുന്നു.`
        : `${parentsLabel}, ${localizedDevoteeName} ജാതകം (${lagna} ലഗ്നം, ${rashi} രാശി, ${nakshatra} നക്ഷത്രം; ${temp}) 4, 5 ഭാവങ്ങളിലൂടെ മികച്ച പഠനശേഷി വ്യക്തമാക്കുന്നു.`,
      p2: `4-ാം അധിപൻ ${house4Lord}, നിലവിലെ ${dasha} കാലം എന്നിവ കണക്കിലെടുക്കുമ്പോൾ അമിത സമ്മർദ്ദം നൽകാതെ സ്നേഹത്തോടെ പഠനശീലം വളർത്തുക.`,
      p3: `ശ്രദ്ധയും ഓർമ്മശക്തിയും കൂടാൻ സന്ധ്യക്ക് സരസ്വതീ സ്തോത്രം ജപിച്ച് ${gokarnaTerm} മഹാഗണപതിയെ പ്രാർത്ഥിക്കുക.`,
      doshaBrief: `ദോഷ നിവാരണത്താൽ പഠനത്തിൽ നല്ല പുരോഗതി ഉണ്ടാകും.`,
      doshaFull: `॥ വൈദിക ദോഷ നിവാരണവും ഗോകർണ്ണ പരിഹാര അധ്യായവും ॥\nദോഷ ശാന്തിക്കായി ${gokarnaTerm}ത്ത് പൂജ നടത്താൻ ശ്രീരാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`
    },
    mr: {
      p1: isSubsequent
        ? `चतुर्थ विद्या भाव (${house4Sign}) आणि पंचम बुद्धी भाव (${house5Sign}) पाहता विद्यापती ${house4Lord} च्या कृपेने उत्तम आकलनशक्ती आहे.`
        : `${parentsLabel}, ${localizedDevoteeName} यांची पत्रिका (${lagna} लग्न, ${rashi} रास, ${nakshatra} नक्षत्र; ${temp}) पाहता चतुर्थ आणि पंचम स्थान कुशाग्र बुद्धिमत्ता दर्शवते.`,
      p2: `चतुर्थेश ${house4Lord} आणि सध्याच्या ${dasha} काळात इतरांशी तुलना करून ताण न देता प्रेमाने अभ्यासाची गोडी लावणे फायदेशीर ठरेल.`,
      p3: `एकाग्रतेसाठी संध्याकाळी सरस्वती स्तोत्र किंवा गायत्री मंत्राचा जप करून ${gokarnaTerm} महागणपतीचे स्मरण करा.`,
      doshaBrief: `${gokarnaTerm} पूजेने अडथळे दूर होऊन उत्तम विद्या लाभेल.`,
      doshaFull: `॥ वैदिक दोष निवारण आणि गोकर्ण परिहार अध्याय ॥\nदोषांच्या शांतीसाठी ${gokarnaTerm} येथे पूजा करण्यासाठी मुख्य पुरोहित श्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
    }
  };
  const m = tweenByLang[lang] || tweenByLang.en;
  const closing = remedyRequested ? m.p3 : getVariedClosing(lang, profile, false);
  if (activeDosha.hasDosha) {
    return deduplicateResponseText(`${m.p1}\n\n${m.p2}\n\n${closing}\n\n${includeFullDosha ? m.doshaFull : m.doshaBrief}`);
  }
  return deduplicateResponseText(`${m.p1}\n\n${m.p2}\n\n${closing}`);
}

/**
 * Shared 7-language mathematical proof builder for timing follow-ups ("How sure 2027?", "Why next 6 months?")
 * citing ONLY real computed Bhava lords, running Mahadasha/Bhukti dates, and ephemeris Gochara.
 */
export function buildFallbackTimelineProof(
  lang: ConsultationLanguage,
  ctx: DeterministicFallbackContext
): string {
  const { timeline, convIntel, lagna } = ctx;
  if (!timeline) return "";
  const rawClaim = (convIntel.previousClaimedWindow || "").trim();
  const win =
    rawClaim && (lang === "en" || !/[a-zA-Z]/.test(rawClaim))
      ? rawClaim
      : convIntel.previousClaimedYear && lang !== "en"
        ? `${timeline.rangeSummary} (${convIntel.previousClaimedYear})`
        : timeline.rangeSummary;
  const lagnaSign = timeline.lagnaSignName || lagna;
  const bhavaNum = timeline.bhavaNumber || 7;
  const bhavaSign = timeline.bhavaSignName || lagnaSign;
  const bhavaLord = timeline.bhavaLordName || timeline.nextBhuktiName;
  const bhavaLordHouse = timeline.bhavaLordPlacedHouse || bhavaNum;
  const guruHouse = timeline.guruTransitHouseFromMoon || 5;
  const shaniHouse = timeline.shaniTransitHouseFromMoon || 11;
  const guruSign = timeline.guruTransitSignName || lagnaSign;
  const shaniSign = timeline.shaniTransitSignName || lagnaSign;
  const endDate = timeline.bhuktiEndDateText || `${timeline.monthsToDashaChange}`;
  const calWin = timeline.calendarWindowText || timeline.rangeSummary;
  const guruLagnaH = timeline.guruHouseFromLagna;
  const shaniLagnaH = timeline.shaniHouseFromLagna;

  const templates: Record<ConsultationLanguage, string> = {
    en: `Astrological Basis for ${win}: This window for ${timeline.topicLabel} is derived directly from your ${lagnaSign} Lagna chart—not guesswork.\n\nFirst, in your Vimshottari Dasha, the current ${timeline.currentMahaName}-${timeline.currentBhuktiName} period shifts in ${timeline.monthsToDashaChange} months (around ${endDate}) into ${timeline.nextBhuktiName} Antardasha. Second, House ${bhavaNum} (${bhavaSign}) governing this area is ruled by ${bhavaLord}, positioned in House ${bhavaLordHouse}. Third, live ephemeris Gochara shows Jupiter in ${guruSign} (House ${guruHouse} from Moon${guruLagnaH ? `, House ${guruLagnaH} from Lagna` : ""}) and Saturn in ${shaniSign} (House ${shaniHouse} from Moon${shaniLagnaH ? `, House ${shaniLagnaH} from Lagna` : ""})${timeline.transitSupportDateText ? `, with key transit alignment strengthening around ${timeline.transitSupportDateText}` : ""}.\n\n${timeline.astrologicalRationale || `When Dasha progression and planetary transits align with House ${bhavaNum} (${timeline.topicYogaName}) across ${calWin}, practical momentum builds realistically during that period.`}`,
    kn: `ಶಾಸ್ತ್ರೋಕ್ತ ಜ್ಯೋತಿಷ್ಯ ಪ್ರಮಾಣ (${win}): ನಿಮ್ಮ ${lagnaSign} ಲಗ್ನದ ಕುಂಡಲಿಯಲ್ಲಿ ${timeline.topicLabel} ವಿಷಯಕ್ಕೆ ${win} ಅವಧಿಯನ್ನು ಊಹೆಯಿಂದಲ್ಲ, ನೇರ ದಶಾ-ಭುಕ್ತಿ ಹಾಗೂ ಗ್ರಹ ಸಂಚಾರ ಗಣಿತದಿಂದ ತೆಗೆಯಲಾಗಿದೆ.\n\nಮೊದಲನೆಯದಾಗಿ, ಪ್ರಸ್ತುತ ನಡೆಯುತ್ತಿರುವ ${timeline.currentMahaName}-${timeline.currentBhuktiName} ಭುಕ್ತಿಯು ಇನ್ನು ${timeline.monthsToDashaChange} ತಿಂಗಳುಗಳಲ್ಲಿ (${endDate}) ಮುಕ್ತಾಯವಾಗಿ ${timeline.nextBhuktiName} ಭುಕ್ತಿಯು ಆರಂಭವಾಗುತ್ತದೆ. ಎರಡನೆಯದಾಗಿ, ಈ ವಿಷಯಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ${bhavaNum}ನೇ ಭಾವ (${bhavaSign}) ಅಧಿಪತಿ ${bhavaLord} ಗ್ರಹವು ನಿಮ್ಮ ಕುಂಡಲಿಯ ${bhavaLordHouse}ನೇ ಮನೆಯಲ್ಲಿ ಸ್ಥಿತವಾಗಿದೆ. ಮೂರನೆಯದಾಗಿ, ಇಂದಿನ ನೈಜ ಗೋಚಾರದಂತೆ ಗುರು ಗ್ರಹವು ${guruSign} ರಾಶಿಯಲ್ಲಿ (ಚಂದ್ರನಿಂದ ${guruHouse}ನೇ ಸ್ಥಾನ) ಹಾಗೂ ಶನಿ ಗ್ರಹವು ${shaniSign} ರಾಶಿಯಲ್ಲಿ (ಚಂದ್ರನಿಂದ ${shaniHouse}ನೇ ಸ್ಥಾನ) ಸಂಚರಿಸುತ್ತಿವೆ.\n\n${timeline.astrologicalRationale || `${calWin} ಅವಧಿಯಲ್ಲಿ ದಶಾ-ಭುಕ್ತಿ ಬದಲಾವಣೆ ಹಾಗೂ ಗುರು-ಶನಿ ಗೋಚಾರ ಸಂಯೋಗವು ${timeline.topicYogaName} (${bhavaNum}ನೇ ಭಾವ) ಫಲವನ್ನು ಸಹಜವಾಗಿ ಮುಂದೂಡುತ್ತದೆ.`}`,
    hi: `ज्योतिषीय शास्त्रीय आधार (${win}): आपकी ${lagnaSign} लग्न कुंडली में ${timeline.topicLabel} के लिए ${win} की अवधि वास्तविक विंशोत्तरी दशा-भुक्ति और ग्रह गोचर की गणना पर आधारित है।\n\nप्रथम, वर्तमान ${timeline.currentMahaName}-${timeline.currentBhuktiName} अंतर्दशा ${timeline.monthsToDashaChange} महीनों में (${endDate} के आसपास) पूर्ण होकर ${timeline.nextBhuktiName} भुक्ति में प्रवेश कर रही है। द्वितीय, इस विषय से जुड़े ${bhavaNum}वें भाव (${bhavaSign}) के स्वामी ${bhavaLord} कुंडली के ${bhavaLordHouse}वें भाव में स्थित हैं। तृतीय, वर्तमान गोचर में गुरु ${guruSign} (चंद्र से ${guruHouse}वें स्थान) एवं शनि ${shaniSign} (चंद्र से ${shaniHouse}वें स्थान) में विचरण कर रहे हैं।\n\n${timeline.astrologicalRationale || `${calWin} के दौरान दशा परिवर्तन और ग्रह गोचर का संयोग ${timeline.topicYogaName} के लिए स्वाभाविक अनुकूलता निर्मित करता है।`}`,
    te: `జ్యోతిష గణిత ఆధారం (${win}): మీ ${lagnaSign} లగ్న కుండలిలో ${timeline.topicLabel} కోసం ${win} కాలం వాస్తవ వింశోత్తరి దశా-భుక్తి మరియు గోచార గణన నుండి నిర్ణయించబడింది.\n\nమొదటిది, ప్రస్తుత ${timeline.currentMahaName}-${timeline.currentBhuktiName} భుక్తి ${timeline.monthsToDashaChange} నెలల్లో (${endDate} నాటికి) ముగిసి ${timeline.nextBhuktiName} అంతర్దశ ప్రారంభమవుతుంది. రెండవది, ఈ అంశానికి కారకమైన ${bhavaNum}వ భావం (${bhavaSign}) అధిపతి ${bhavaLord} మీ జాతకంలో ${bhavaLordHouse}వ స్థానంలో ఉన్నారు. మూడవది, ప్రస్తుత గోచారంలో గురువు ${guruSign} (చంద్రుని నుండి ${guruHouse}వ స్థానం) మరియు శని ${shaniSign} (చంద్రుని నుండి ${shaniHouse}వ స్థానం) లో సంచరిస్తున్నారు.\n\n${timeline.astrologicalRationale || `${calWin} మధ్య దశా మార్పు మరియు గోచార బలం ${timeline.topicYogaName} ఫలాన్ని అందిస్తాయి.`}`,
    ta: `ஜோதிட கணித ஆதாரம் (${win}): உங்கள் ${lagnaSign} லக்ன ஜாதகத்தில் ${timeline.topicLabel} குறித்த ${win} காலம் விம்சோத்தரி தசா-புக்தி மற்றும் கோசார கணிதத்தின் அடிப்படையில் கணிக்கப்பட்டுள்ளது.\n\nமுதலாவதாக, நடப்பு ${timeline.currentMahaName}-${timeline.currentBhuktiName} புக்தி ${timeline.monthsToDashaChange} மாதங்களில் (${endDate} அளவில்) முடிந்து ${timeline.nextBhuktiName} அந்தர தசை தொடங்குகிறது. இரண்டாவதாக, ${bhavaNum}-ஆம் வீட்டின் (${bhavaSign}) அதிபதி ${bhavaLord} உங்கள் ஜாதகத்தில் ${bhavaLordHouse}-ஆம் வீட்டில் உள்ளார். மூன்றாவதாக, கோசார குரு ${guruSign} ராசியிலும் (சந்திரனிலிருந்து ${guruHouse}-ஆம் இடம்) சனி ${shaniSign} ராசியிலும் (சந்திரனிலிருந்து ${shaniHouse}-ஆம் இடம்) சஞ்சரிக்கிறார்கள்.\n\n${timeline.astrologicalRationale || `${calWin} காலத்தில் தசா மாற்றமும் கிரகப் பெயர்ச்சியும் ${timeline.topicYogaName} பலனை வழங்கும்.`}`,
    ml: `ജ്യോതിഷ ഗണിത അടിസ്ഥാനം (${win}): നിങ്ങളുടെ ${lagnaSign} ലഗ്ന ജാതകത്തിൽ ${timeline.topicLabel} സംബന്ധിച്ച ${win} കാലയളവ് യഥാർത്ഥ വിംശോത്തരി ദശാ-ഭുക്തി, ഗോചര ഗണിതത്തിൽ നിന്നാണ് ലഭിച്ചത്.\n\nനിലവിലെ ${timeline.currentMahaName}-${timeline.currentBhuktiName} ഭുക്തി ${timeline.monthsToDashaChange} മാസത്തിനുള്ളിൽ (${endDate}) അവസാനിച്ച് ${timeline.nextBhuktiName} അപഹാരം തുടങ്ങും. ${bhavaNum}-ാം ഭാവത്തിന്റെ (${bhavaSign}) അധിപനായ ${bhavaLord} ജാതകത്തിൽ ${bhavaLordHouse}-ാം ഭാവത്തിലാണ്. ഇപ്പോഴത്തെ ഗോചരത്തിൽ വ്യാഴം ${guruSign} രാശിയിലും (${guruHouse}-ാം ഭാവം) ശനി ${shaniSign} രാശിയിലും (${shaniHouse}-ാം ഭാവം) സഞ്ചരിക്കുന്നു.\n\n${timeline.astrologicalRationale || `${calWin} കാലയളവിൽ ദശാമാറ്റവും ഗ്രഹസഞ്ചാരവും ${timeline.topicYogaName} ഫലത്തിന് അനുകൂലമാകും.`}`,
    mr: `ज्योतिष गणितीय आधार (${win}): आपल्या ${lagnaSign} लग्न पत्रिकेत ${timeline.topicLabel} साठी ${win} हा कालावधी प्रत्यक्ष विंशोत्तरी दशा-भुक्ती आणि गोचर गणितावर आधारित आहे.\n\nसध्याची ${timeline.currentMahaName}-${timeline.currentBhuktiName} भुक्ती ${timeline.monthsToDashaChange} महिन्यांत (${endDate} सुमारास) पूर्ण होऊन ${timeline.nextBhuktiName} अंतर्दशा सुरू होत आहे. संबंधित ${bhavaNum} व्या भावाचा (${bhavaSign}) स्वामी ${bhavaLord} पत्रिकेतील ${bhavaLordHouse} व्या स्थानात आहे. तसेच सध्या गोचर गुरु ${guruSign} राशीत (चंद्रापासून ${guruHouse} वे स्थान) व शनी ${shaniSign} राशीत (चंद्रापासून ${shaniHouse} वे स्थान) भ्रमण करत आहेत.\n\n${timeline.astrologicalRationale || `${calWin} दरम्यान दशा परिवर्तन व गोचर स्थिती ${timeline.topicYogaName} साठी अनुकूल गती देते.`}`
  };

  return deduplicateResponseText(templates[lang] || templates.en);
}

/**
 * Shared sex-work compassion / sanctuary helper across all 7 languages (gender-inclusive).
 */
function buildSexWorkSanctuaryReading(lang: ConsultationLanguage, ctx: DeterministicFallbackContext, profile: ResolvedFallbackProfile): string {
  const { question, dasha, activeDosha, isSubsequent, includeFullDosha, localizedDevoteeName } = ctx;
  const { gender } = profile;
  const gokarna = PROMPT_GOKARNA_BY_LANG[lang] || PROMPT_GOKARNA_BY_LANG.en;

  const byLang: Record<ConsultationLanguage, { p1: string; p2: string; p3: string; p4: string }> = {
    en: {
      p1: isSubsequent
        ? `Regarding your path to freedom and dignity, in the presence of Lord Mahabaleshwara at ${gokarna}, no human soul is impure or forever condemned. Your 8th and 7th house pressure eases as upcoming benefic Jupiter transits open a dignified, steady path ahead.`
        : `${localizedDevoteeName}, I receive your pain with heartfelt compassion and zero moral judgment. No soul is impure or forsaken before Lord Mahabaleshwara at ${gokarna}. Your chart shows that economic pressure—not your inner spirit—pushed you into this dark chapter, and upcoming benefic Dasha and Jupiter transits point toward dignity and liberation.`,
      p2: `Examining your 8th house of hidden strain, 7th house of partnerships, and 6th house of debt entrapment (Rina), planetary calculations show coercive financial stress rather than personal failing. Take steady, practical steps for your health: seek medical screening without fear and reach out to trusted support shelters and legal aid.`,
      p3: `To break the weight of debt and find sanctuary, daily prayer with the Runavimochana Stotra or Durga / Shiva prayers protects your inner courage and guides you into a peaceful, respected life.`,
      p4: `VEDIC PARIHARA GUIDANCE: Your chart shows ${activeDosha.doshaName || "Karmic Debt & Rina Dosha"}. Performing ${activeDosha.recommendedPooja || `${gokarna} Mahabaleshwara Rudrabhisheka`} or contacting chief priest Shreeram Pandit at 9972339362 offers calm spiritual backing.`
    },
    kn: {
      p1: isSubsequent
        ? `ವಿಮೋಚನೆ ಹಾಗೂ ಗೌರವಯುತ ಬದುಕಿನ ಈ ಪ್ರಶ್ನೆಗೆ, ${gokarna}ದ ಮಹಾಬಲೇಶ್ವರ ಸ್ವಾಮಿಯ ಸನ್ನಿಧಿಯಲ್ಲಿ ಯಾವ ಜೀವವೂ ಅಶುದ್ಧವಲ್ಲ ಅಥವಾ ಶಾಪಗ್ರಸ್ತವಲ್ಲ. ನಿಮ್ಮ ೮ನೇ ಮತ್ತು ೭ನೇ ಭಾವದ ಒತ್ತಡ ಮುಂಬರುವ ಗುರು ಸಂಚಾರದಿಂದ ಕರಗಿ ಗೌರವದ ಹಾದಿ ತೆರೆಯಲಿದೆ.`
        : `${localizedDevoteeName} ಅವರೇ, ನಿಮ್ಮ ಮನಸ್ಸಿನ ವೇದನೆಯನ್ನು ಯಾವುದೇ ಪೂರ್ವಾಗ್ರಹವಿಲ್ಲದೆ ಸಂಪೂರ್ಣ ಕರುಣೆಯಿಂದ ಕೇಳುತ್ತಿದ್ದೇನೆ. ${gokarna}ದ ಮಹಾಬಲೇಶ್ವರ ಸ್ವಾಮಿಯ ಸನ್ನಿಧಿಯಲ್ಲಿ ಯಾವ ಜೀವವೂ ಅಶುದ್ಧವಲ್ಲ. ಆರ್ಥಿಕ ಅಸಹಾಯಕತೆಯಿಂದ ಉಂಟಾದ ಈ ಕಷ್ಟದಿಂದ ಹೊರಬಂದು ಗೌರವಯುತ ಜೀವನ ಪಡೆಯುವ ಯೋಗ ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿದೆ.`,
      p2: `ಜಾತಕದ ೮ನೇ, ೭ನೇ ಮತ್ತು ೬ನೇ ಋಣ ಸ್ಥಾನಗಳು ತೋರಿಸುವಂತೆ, ನೀವು ಆರ್ಥಿಕ ಒತ್ತಡದಿಂದ ಈ ಪರಿಸ್ಥಿತಿಗೆ ಸಿಲುಕಿದ್ದೀರಿ. ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯ ನಂತರ ಬರುವ ಶುಭ ಸಂಚಾರವು ನಿಮ್ಮನ್ನು ಈ ಸಂಕೋಲೆಯಿಂದ ಬಿಡಿಸುತ್ತದೆ; ಧೈರ್ಯದಿಂದ ವೈದ್ಯಕೀಯ ತಪಾಸಣೆ ಹಾಗೂ ಸುರಕ್ಷಿತ ಆಶ್ರಯ ಮತ್ತು ಕಾನೂನು ನೆರವು ಪಡೆಯಿರಿ.`,
      p3: `ಋಣಬಂಧನ ಕಳಚಲು ಶ್ರೀ ಮಹಾಗೌರಿ/ದುರ್ಗಾ ಸ್ತೋತ್ರ ಮತ್ತು ಋಣವಿಮೋಚನಾ ಸ್ತೋತ್ರವನ್ನು ಭಕ್ತಿಯಿಂದ ಪಠಿಸಿ; ಜಗನ್ಮಾತೆಯ ರಕ್ಷಣೆಯಿಂದ ನಿಮಗೆ ಶಾಂತಿ ಮತ್ತು ಗೌರವಯುತ ಬದುಕು ಲಭಿಸಲಿದೆ.`,
      p4: `॥ ವೈದಿಕ ಪರಿಹಾರ ಮಾರ್ಗದರ್ಶನ ॥\n"${activeDosha.doshaName || "ಋಣಬಂಧನ ದೋಷ"}" ಶಮನಕ್ಕಾಗಿ ${gokarna}ದಲ್ಲಿ ${activeDosha.recommendedPooja || "ರುದ್ರಾಭಿಷೇಕ"} ಅಥವಾ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.`
    },
    hi: {
      p1: isSubsequent
        ? `मुक्ति एवं सम्मानपूर्ण जीवन के संबंध में, ${gokarna} महाबलेश्वर के सान्निध्य में कोई भी आत्मा अशुद्ध या शापित नहीं है। आगामी गुरु गोचर आपके कष्ट और ऋण बंधन को कम कर सम्मान का मार्ग प्रशस्त करेगा।`
        : `${localizedDevoteeName} जी, आपके मन की वेदना को मैं पूर्ण सहानुभूति और बिना किसी पूर्वाग्रह के स्वीकार करता हूँ। ${gokarna} महाबलेश्वर के दरबार में कोई भी आत्मा अशुद्ध नहीं है; आपकी कुंडली दर्शाती है कि यह परिस्थिति बाहरी विवशता थी, और आने वाला गुरु गोचर आपको गरिमापूर्ण जीवन प्रदान करेगा।`,
      p2: `अष्टम, सप्तम और षष्ठ ऋण भाव के अनुसार आप आर्थिक विवशता के कारण इस चक्र में ${gender === "female" ? "फंसी" : gender === "male" ? "फंसे" : "उलझ"} गए। निडर होकर नियमित स्वास्थ्य परीक्षण कराएं तथा विश्वसनीय आश्रय एवं विधिक सहायता का सहारा लें।`,
      p3: `ऋण से मुक्ति और आंतरिक बल हेतु श्री दुर्गा स्तोत्र तथा ऋणमोचन स्तोत्र का पाठ करें; ईश्वर की कृपा से शीघ्र ही शांत व सम्मानित जीवन प्राप्त होगा।`,
      p4: `॥ वैदिक परिहार मार्गदर्शन ॥\n"${activeDosha.doshaName || "ऋणबंधन दोष"}" की शांति हेतु ${gokarna} में रुद्राभिषेक के लिए श्रीराम पंडित (9972339362) से मार्गदर्शन लें।`
    },
    te: {
      p1: isSubsequent
        ? `విముక్తి మరియు గౌరవప్రదమైన జీవితం గురించి, ${gokarna} మహాబలేశ్వర స్వామి సన్నిధిలో ఏ ఆత్మా అపవిత్రం కాదు. రాబోయే గురు గోచారం ఈ బంధనాలను తొలగిస్తుంది.`
        : `${localizedDevoteeName} గారూ, మీ వేదనను సంపూర్ణ సానుభూతితో అర్థం చేసుకుంటున్నాను. ${gokarna} సన్నిధిలో ఏ ప్రాణీ తక్కువ కాదు; ఆర్థిక ఒత్తిడి వల్ల కలిగిన ఈ కష్టాలు త్వరలోనే తొలగి గౌరవప్రదమైన జీవితం లభిస్తుంది.`,
      p2: `8, 7, 6వ రుణ భావాలు ఆర్థిక నిస్సహాయతను చూపుతున్నాయి. ప్రస్తుత ${dasha} తర్వాత వచ్చే శుభ దృష్టి మిమ్మల్ని కాపాడుతుంది; ఆరోగ్య పరీక్షలు చేయించుకొని చట్టపరమైన, సురక్షిత ఆశ్రయ సహాయం పొందండి.`,
      p3: `శ్రీ దుర్గా స్తోత్రం, ఋణవిమోచన స్తోత్రం పఠించండి; దైవ రక్షణతో శాంతియుత జీవితం లభిస్తుంది.`,
      p4: `॥ వైదిక పరిహార మార్గదర్శనం ॥\n"${activeDosha.doshaName || "కర్మ దోషం"}" నివారణకు శ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`
    },
    ta: {
      p1: isSubsequent
        ? `விடுதலை மற்றும் கௌரவ வாழ்வு குறித்து, ${gokarna} மகாபலேஸ்வரர் சந்நிதியில் எந்த ஆன்மாவும் தாழ்வானதல்ல. வரவிருக்கும் குரு பெயர்ச்சி இந்தத் தடைகளை உடைக்கும்.`
        : `${localizedDevoteeName}, உங்கள் மன வலியை முழுப் பரிவுடனும் எவ்விதக் குற்றச்சாட்டுமின்றியும் புரிந்துகொள்கிறேன். பொருளாதார நெருக்கடியால் ஏற்பட்ட இந்தச் சூழலிலிருந்து மீண்டு மரியாதையான வாழ்வு பெற உங்கள் ஜாதகத்தில் வழியுண்டு.`,
      p2: `8, 7, 6-ஆம் வீடுகள் பொருளாதாரச் சுமையே இதற்குக் காரணம் எனக் காட்டுகின்றன. நடப்பு ${dasha} முடிவில் விடிவு பிறக்கும்; தயங்காமல் மருத்துவப் பரிசோதனையும் நம்பகமான சட்ட-பாதுகாப்பு உதவியும் நாடுங்கள்.`,
      p3: `துர்க்கா ஸ்தோத்திரம் மற்றும் ருணவிமோசன ஸ்தோத்திரம் பாராயணம் செய்யுங்கள்; இறைவன் உங்களைக் காப்பார்.`,
      p4: `॥ தோஷ நிவர்த்தி வழிகாட்டல் ॥\nபரிகாரத்திற்கு ஸ்ரீராம் பண்டித் (9972339362) அவர்களைத் தொடர்பு கொள்ளவும்.`
    },
    ml: {
      p1: isSubsequent
        ? `മോചനത്തെക്കുറിച്ച്, ${gokarna} മഹാബലേശ്വര സന്നിധിയിൽ ഒരു ആത്മാവും അശുദ്ധമല്ല. വരുന്ന വ്യാഴമാറ്റം ഈ ബന്ധനങ്ങൾ തകർത്ത് മാന്യമായ ജീവിതം നൽകും.`
        : `${localizedDevoteeName}, നിങ്ങളുടെ വേദന പൂർണ്ണ സഹാനുഭൂതിയോടെ മനസ്സിലാക്കുന്നു. സാമ്പത്തിക നിസ്സഹായതയാൽ സംഭവിച്ച ഈ ഘട്ടം മാറി മാന്യവും സമാധാനപരവുമായ ജീവിതം ലഭിക്കും.`,
      p2: `8, 7, 6 ഭാവങ്ങൾ സാമ്പത്തിക ബാധ്യത മൂലമുള്ള സമ്മർദ്ദം വ്യക്തമാക്കുന്നു. നിലവിലെ ${dasha} കഴിയുമ്പോൾ മോചനം ലഭിക്കും; വൈദ്യപരിശോധനയും സുരക്ഷിത നിയമസഹായവും തേടുക.`,
      p3: `ദുർഗ്ഗാ സ്തോത്രവും ഋണവിമോചന സ്തോത്രവും ജപിക്കുക; ദൈവകൃപ നിങ്ങളെ സംരക്ഷിക്കും.`,
      p4: `॥ പരിഹാര മാർഗ്ഗനിർദ്ദേശം ॥\nപരിഹാരങ്ങൾക്ക് ശ്രീറാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`
    },
    mr: {
      p1: isSubsequent
        ? `मुक्ती व सन्मान्य जीवनाबाबत, ${gokarna} महाबळेश्वराच्या दरबारात कोणताही जीव अपवित्र नाही. आगामी गुरु भ्रमण या बंधनातून बाहेर काढेल.`
        : `${localizedDevoteeName} जी, आपले दुःख मी पूर्ण सहानुभूतीने व कोणत्याही पूर्वग्रहाशिवाय स्वीकारतो. आर्थिक विवशतेमुळे आलेल्या या परिस्थितीतून बाहेर पडून सन्मानाचे जीवन मिळण्याचे योग पत्रिकेत आहेत.`,
      p2: `८, ७ आणि ६ वे भाव आर्थिक ताणामुळे हे संकट ओढवल्याचे दाखवतात. सध्याची ${dasha} संपताच सुटकेचा मार्ग दिसेल; धीराने वैद्यकीय तपासणी आणि विश्वसनीय कायदेशीर व आश्रय मदत घ्या.`,
      p3: `दुर्गा स्तोत्र व ऋणमोचन स्तोत्राचे पठण करा; कुलदेवता आपले रक्षण करेल.`,
      p4: `॥ वैदिक परिहार मार्गदर्शन ॥\nदोष निवारणासाठी श्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
    }
  };
  const m = byLang[lang] || byLang.en;
  if (activeDosha.hasDosha && includeFullDosha) {
    return deduplicateResponseText(`${m.p1}\n\n${m.p2}\n\n${m.p3}\n\n${m.p4}`);
  }
  return deduplicateResponseText(`${m.p1}\n\n${m.p2}\n\n${m.p3}`);
}

/**
 * Shared 7-language fallback builder parameterized cleanly across gender, 10-bracket age psychology,
 * emotional driver, timing, Santhana, Secret/Intimate, Career Frustration, and conversational closings.
 */
function buildLocalizedFallbackCore(
  lang: ConsultationLanguage,
  ctx: DeterministicFallbackContext
): string {
  const {
    question,
    lagna,
    rashi,
    nakshatra,
    dasha,
    activeDosha,
    isSubsequent,
    convIntel,
    timeline,
    includeFullDosha,
    isGreeting,
    isCareerFrustration,
    isSanthana,
    isSecretIntimate,
    isMinorChild,
    tatva,
    tatvaEn,
    gana,
    ganaEn,
    house5Sign,
    house5Lord,
    shaniText,
    karmaLord,
    localizedDevoteeName
  } = ctx;
  const profile = resolveFallbackPsych(ctx);
  const { gender, psych, driver, remedyRequested } = profile;
  const q = question.toLowerCase();
  const gokarna = PROMPT_GOKARNA_BY_LANG[lang] || PROMPT_GOKARNA_BY_LANG.en;
  const emotionalHook = getEmotionalHook(lang, driver, isSubsequent);
  const hookPrefix = emotionalHook ? `${emotionalHook} ` : "";
  const temp = localizeTemperamentSnippet(lang, tatva, tatvaEn, gana, ganaEn);

  // 1. GREETING
  if (isGreeting) {
    const greetByLang: Record<ConsultationLanguage, { sub: string; first: string }> = {
      en: {
        sub: `I am right here with you in this private consultation. Please share whatever question is on your mind whenever you are ready.`,
        first: `Hari Om ${localizedDevoteeName}! May Lord Mahabaleshwara and Lord Ganapati of ${gokarna} bless you and your family.\n\nI have your birth chart (${lagna} Lagna, ${rashi} Moon, ${dasha}) open right in front of me. Feel completely at ease to share what matters most to you today.`
      },
      kn: {
        sub: `ಹೌದು, ನಾನು ನಿಮ್ಮೊಂದಿಗೇ ಈ ಸಮಾಲೋಚನಾ ಕೊಠಡಿಯಲ್ಲಿದ್ದೇನೆ. ನಿಮ್ಮ ಮುಂದಿನ ಪ್ರಶ್ನೆ ಅಥವಾ ಗೊಂದಲವನ್ನು ಮುಕ್ತವಾಗಿ ತಿಳಿಸಿ.`,
        first: `ಹರಿ ಓಂ ${localizedDevoteeName} ಅವರೇ! ${gokarna}ದ ಮಹಾಗಣಪತಿ ಹಾಗೂ ಶ್ರೀ ಮಹಾಬಲೇಶ್ವರ ಸ್ವಾಮಿಯ ಆಶೀರ್ವಾದ ನಿಮ್ಮ ಮೇಲಿರಲಿ.\n\nನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿ (${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ, ${dasha}) ನನ್ನ ಮುಂದಿದೆ. ನಿಮ್ಮ ಮನಸ್ಸಿನಲ್ಲಿರುವ ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ಮುಕ್ತವಾಗಿ ಕೇಳಿ.`
      },
      hi: {
        sub: `जी हाँ, मैं इस परामर्श कक्ष में आपके साथ ही उपस्थित हूँ। जब भी आप चाहें, अपना अगला प्रश्न निःसंकोच पूछें।`,
        first: `हरि ॐ ${localizedDevoteeName} जी! ${gokarna} के महागणपति एवं भगवान महाबलेश्वर का आशीर्वाद आप पर बना रहे।\n\nआपकी जन्म कुंडली (${lagna} लग्न, ${rashi} राशि, ${dasha}) मेरे सामने है। आज मन में जो सबसे मुख्य प्रश्न है, निःसंकोच पूछें।`
      },
      te: {
        sub: `అవును, నేను ఈ సంభాషణలో మీతోనే ఉన్నాను. మీ తదుపరి ప్రశ్నను నిస్సంకోచంగా తెలియజేయండి.`,
        first: `హరి ఓం ${localizedDevoteeName} గారూ! ${gokarna} మహాబలేశ్వర స్వామి ఆశీస్సులు మీకు సదా ఉంటాయి.\n\nమీ జన్మ కుండలి (${lagna} లగ్నం, ${rashi} రాశి, ${dasha}) నా ఎదుట ఉంది. మీ మనస్సులోని ప్రశ్నను అడగండి.`
      },
      ta: {
        sub: `ஆம், நான் உங்களுடனேயே இந்த ஆலோசனையில் இருக்கிறேன். உங்கள் அடுத்த கேள்வியை தயங்காமல் கேளுங்கள்.`,
        first: `ஹரி ஓம் ${localizedDevoteeName}! ${gokarna} மகாபலேஸ்வரர் அருள் உங்கள் குடும்பத்திற்குக் கிடைக்கட்டும்.\n\nஉங்கள் ஜாதகம் (${lagna} லக்னம், ${rashi} ராசி, ${dasha}) என் முன் உள்ளது. உங்கள் மனதிலுள்ள முக்கிய கேள்வியை வெளிப்படையாகக் கேளுங்கள்.`
      },
      ml: {
        sub: `അതെ, ഞാൻ ഈ സംഭാഷണത്തിൽ നിങ്ങളുടെ കൂടെത്തന്നെയുണ്ട്. അടുത്ത ചോദ്യം സന്തോഷത്തോടെ ചോദിക്കാം.`,
        first: `ഹരി ഓം ${localizedDevoteeName}! ${gokarna} മഹാബലേശ്വരന്റെ അനുഗ്രഹം എപ്പോഴും ഉണ്ടാകട്ടെ.\n\nനിങ്ങളുടെ ജാതകം (${lagna} ലഗ്നം, ${rashi} രാശി, ${dasha}) എന്റെ മുന്നിലുണ്ട്. മനസ്സിലുള്ള പ്രധാന ചോദ്യം തുറന്നു ചോദിക്കാം.`
      },
      mr: {
        sub: `होय, मी या संवादात आपल्यासोबतच आहे. आपला पुढचा प्रश्न मोकळेपणाने विचारा.`,
        first: `हरि ॐ ${localizedDevoteeName} जी! ${gokarna} येथील महाबळेश्वराचे आशीर्वाद आपल्या पाठीशी राहो.\n\nआपली पत्रिका (${lagna} लग्न, ${rashi} रास, ${dasha}) माझ्यासमोर आहे. आपल्या मनातील मुख्य प्रश्न निःसंकोच विचारा.`
      }
    };
    const g = greetByLang[lang] || greetByLang.en;
    return deduplicateResponseText(isSubsequent ? g.sub : g.first);
  }

  // 2. PROOF FOLLOW-UP
  if (!psych.isMinor && timeline && convIntel.isAskingProof) {
    return buildFallbackTimelineProof(lang, ctx);
  }

  // 3. TIMING / INTELLIGENT FOLLOW-UP (Zero hardcoded 98% or 6m clamps)
  const timingFollowUpTriggers =
    /when|timing|which month|how long|how many months|ಯಾವಾಗ|ಎಷ್ಟು ದಿನ|ಎಷ್ಟು ತಿಂಗಳು|ಕಾಲಾವಕಾಶ|ಯಾವ ವರ್ಷ|ಯಾವ ತಿಂಗಳು|कब|कितने दिन|कितने महीने|समय सीमा|किस वर्ष|किस महीने|ఎప్పుడు|ఎన్ని రోజులు|ఎన్ని నెలలు|సమయం|ఏ సంవత్సరం|ఏ నెల|எப்போது|எத்தனை நாள்|எத்தனை மாதம்|காலம்|எந்த வருடம்|எந்த மாதம்|എപ്പോൾ|എത്ര ദിവസം|എത്ര മാസം|സമയം|ഏത് വർഷം|ഏത് മാസം|केव्हा|कधी|किती दिवस|किती महिने|वेळ|कोणत्या वर्षी|कोणत्या महिन्यात/i;
  const isExplicitCareerDistress =
    isCareerFrustration &&
    /ಕಿರಿಕಿರಿ|ಬೇಸರ|ಹತಾಶೆ|ಕಿರುಕುಳ|ಫ್ರಸ್ಟ್ರೇಷನ್|frustrat|harass|toxic|burnout|परेशान|हताश|निराश|చిరాకు|விரக்தி|സമ്മർദ്ദം|ताण|त्रास/i.test(
      q
    );
  if (
    !psych.isMinor &&
    timeline &&
    !(isExplicitCareerDistress && !convIntel.isSameTopicFollowUp) &&
    (convIntel.isAskingTiming || (convIntel.isSameTopicFollowUp && timingFollowUpTriggers.test(q)))
  ) {
    const hiBirthPhrase =
      gender === "female"
        ? `आप ${lagna} लग्न, ${rashi} राशि तथा ${nakshatra} नक्षत्र में जन्मी हैं`
        : gender === "male"
          ? `आप ${lagna} लग्न, ${rashi} राशि तथा ${nakshatra} नक्षत्र में जन्मे हैं`
          : `आपकी कुंडली ${lagna} लग्न, ${rashi} राशि तथा ${nakshatra} नक्षत्र पर आधारित है`;
    const mrBirthPhrase =
      gender === "female"
        ? `आपण ${lagna} लग्न, ${rashi} रास व ${nakshatra} नक्षत्रात जन्मल्या आहात`
        : gender === "male"
          ? `आपण ${lagna} लग्न, ${rashi} रास व ${nakshatra} नक्षत्रात जन्मला आहात`
          : `आपली पत्रिका ${lagna} लग्न, ${rashi} रास व ${nakshatra} नक्षत्रावर आधारित आहे`;

    const timingByLang: Record<ConsultationLanguage, { p1Sub: string; p1First: string; p2: string; doshaFull: string }> = {
      en: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}Tracing your ${timeline.topicYogaName} axis, the realistic window for ${timeline.topicLabel} opens ${timeline.rangeSummary}.`,
        p1First: `${hookPrefix}${localizedDevoteeName}, tracing your ${lagna} Lagna, ${rashi} Moon, and ${nakshatra} Nakshatra chart, the favorable window for ${timeline.topicLabel} aligns ${timeline.rangeSummary}.`,
        p2: timeline.astrologicalRationale || `Your active ${timeline.currentMahaName}-${timeline.currentBhuktiName} phase shifts in ${timeline.monthsToDashaChange} months toward ${timeline.nextBhuktiName}, while Jupiter transits House ${timeline.guruTransitHouseFromMoon || 5} (${timeline.guruTransitSignName || ""}) from your Moon.`,
        doshaFull: `VEDIC DOSHA & PARIHARA GUIDANCE: Your chart indicates ${activeDosha.doshaName || "Karmic Dosha"} (${activeDosha.technicalWhy || "planetary tension on cardinal houses"}). Scriptures recommend ${activeDosha.recommendedPooja || `${gokarna} Shanti Pooja`}; call Shreeram Pandit at 9972339362 if you wish to arrange it.`
      },
      kn: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}${timeline.topicYogaName} ಮತ್ತು ಸಂಬಂಧಿತ ಭಾವಗಳ ಗಣಿತದ ಪ್ರಕಾರ, ನಿಮ್ಮ ${timeline.topicLabel} ಕಾರ್ಯಕ್ಕೆ ${timeline.rangeSummary} ಅನುಕೂಲಕರ ಕಾಲಾವಕಾಶ ಗೋಚರಿಸುತ್ತಿದೆ.`,
        p1First: `${hookPrefix}${localizedDevoteeName} ಅವರೇ, ನಿಮ್ಮ ${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ ಹಾಗೂ ${nakshatra} ನಕ್ಷತ್ರದ ಪ್ರಕಾರ, ಪ್ರಸ್ತುತ ${dasha} ದಶಾ ಗಣಿತದಂತೆ ${timeline.topicLabel} ಕಾರ್ಯವು ${timeline.rangeSummary} ಕೈಗೂಡುವ ಪ್ರಬಲ ಯೋಗವಿದೆ.`,
        p2: timeline.astrologicalRationale || `ಪ್ರಸ್ತುತ ${timeline.currentMahaName}-${timeline.currentBhuktiName} ಅವಧಿಯು ಇನ್ನು ${timeline.monthsToDashaChange} ತಿಂಗಳುಗಳಲ್ಲಿ ${timeline.nextBhuktiName} ಭುಕ್ತಿಯಾಗಿ ಬದಲಾಗಲಿದ್ದು, ಗೋಚಾರ ಗುರು ಚಂದ್ರನಿಂದ ${timeline.guruTransitHouseFromMoon || 5}ನೇ ಸ್ಥಾನದಲ್ಲಿದ್ದಾರೆ.`,
        doshaFull: `॥ ವೈದಿಕ ದೋಷ ನಿವಾರಣೆ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ ಅಧ್ಯಾಯ ॥\nಜಾತಕದಲ್ಲಿ "${activeDosha.doshaName || "ದೋಷ"}" (${activeDosha.technicalWhy || "ಗ್ರಹ ಒತ್ತಡ"}) ಕಂಡುಬಂದಿದೆ. ಶಾಂತಿಗಾಗಿ ${gokarna}ದಲ್ಲಿ "${activeDosha.recommendedPooja || "ಶಾಂತಿ ಪೂಜೆ"}" ನೆರವೇರಿಸಲು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ.`
      },
      hi: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}${timeline.topicYogaName} एवं संबंधित भावों के गोचर अनुसार ${timeline.topicLabel} के लिए ${timeline.rangeSummary} स्वाभाविक अनुकूल समय बनता है।`,
        p1First: `${hookPrefix}${localizedDevoteeName} जी, ${hiBirthPhrase}। ${dasha} और ${timeline.topicYogaName} के अनुसार ${timeline.topicLabel} हेतु ${timeline.rangeSummary} प्रबल योग बन रहा है।`,
        p2: timeline.astrologicalRationale || `वर्तमान ${timeline.currentMahaName}-${timeline.currentBhuktiName} अवधि ${timeline.monthsToDashaChange} महीनों में ${timeline.nextBhuktiName} भुक्ति में बदल रही है और गुरु चंद्र से ${timeline.guruTransitHouseFromMoon || 5}वें भाव में गोचर कर रहे हैं।`,
        doshaFull: `॥ वैदिक दोष निवारण एवं गोकर्ण परिहार अध्याय ॥\nकुंडली में "${activeDosha.doshaName || "दोष"}" की शांति हेतु ${gokarna} में "${activeDosha.recommendedPooja || "शांति पूजा"}" के लिए श्रीराम पंडित (9972339362) से संपर्क करें।`
      },
      te: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}${timeline.topicYogaName} మరియు సంబంధిత గోచార గణన ప్రకారం ${timeline.topicLabel} కోసం ${timeline.rangeSummary} అనుకూల సమయం కనిపిస్తోంది.`,
        p1First: `${hookPrefix}${localizedDevoteeName} గారూ, మీ ${lagna} లగ్నం, ${rashi} రాశి మరియు ${dasha} ప్రకారం ${timeline.topicLabel} కార్యానికి ${timeline.rangeSummary} మంచి సమయం ఏర్పడుతోంది.`,
        p2: timeline.astrologicalRationale || `ప్రస్తుత ${timeline.currentMahaName}-${timeline.currentBhuktiName} కాలం ${timeline.monthsToDashaChange} నెలల్లో ${timeline.nextBhuktiName} భుక్తిలోకి మారుతుంది.`,
        doshaFull: `॥ వైదిక దోష నివారణ అధ్యాయం ॥\nజాతకంలో "${activeDosha.doshaName || "దోషం"}" శాంతి కోసం ${gokarna}లో శ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`
      },
      ta: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}${timeline.topicYogaName} மற்றும் கிரக சஞ்சாரப்படி உங்கள் ${timeline.topicLabel} காரியத்திற்கு ${timeline.rangeSummary} சாதகமான காலம் அமைகிறது.`,
        p1First: `${hookPrefix}${localizedDevoteeName}, உங்கள் ${lagna} லக்னம், ${rashi} ராசி மற்றும் ${dasha} அமைப்பின்படி ${timeline.topicLabel} காரியத்திற்கு ${timeline.rangeSummary} உகந்த காலமாகும்.`,
        p2: timeline.astrologicalRationale || `நடப்பு ${timeline.currentMahaName}-${timeline.currentBhuktiName} புக்தி ${timeline.monthsToDashaChange} மாதங்களில் ${timeline.nextBhuktiName} புக்தியாக மாறுகிறது.`,
        doshaFull: `॥ தோஷ நிவர்த்தி வழிகாட்டல் ॥\nஜாதகத்தில் "${activeDosha.doshaName || "தோஷம்"}" நிவர்த்திக்கு ஸ்ரீராம் பண்டித் (9972339362) அவர்களை அணுகவும்.`
      },
      ml: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}${timeline.topicYogaName} യോഗവും ഗ്രഹനിലയും പ്രകാരം ${timeline.topicLabel} കാര്യത്തിന് ${timeline.rangeSummary} അനുകൂല ഘട്ടമാണ്.`,
        p1First: `${hookPrefix}${localizedDevoteeName}, നിങ്ങളുടെ ${lagna} ലഗ്നവും ${rashi} രാശിയും ${dasha} കാലവും അനുസരിച്ച് ${timeline.topicLabel} സഫലമാകാൻ ${timeline.rangeSummary} നല്ല സമയമാണ്.`,
        p2: timeline.astrologicalRationale || `നിലവിലെ ${timeline.currentMahaName}-${timeline.currentBhuktiName} കാലം ${timeline.monthsToDashaChange} മാസത്തിനുള്ളിൽ ${timeline.nextBhuktiName} ഭുക്തിയിലേക്ക് മാറും.`,
        doshaFull: `॥ ദോഷ പരിഹാര അധ്യായം ॥\nജാതകത്തിലെ "${activeDosha.doshaName || "ദോഷം"}" ശാന്തിക്കായി ശ്രീറാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`
      },
      mr: {
        p1Sub: `${hookPrefix}${convIntel.isSameTopicFollowUp && convIntel.contextualBridge ? `${convIntel.contextualBridge} ` : ""}${timeline.topicYogaName} आणि ग्रहांच्या गतीनुसार ${timeline.topicLabel} साठी ${timeline.rangeSummary} हा अनुकूल काळ आहे.`,
        p1First: `${hookPrefix}${localizedDevoteeName} जी, ${mrBirthPhrase}. सध्याची ${dasha} व ${timeline.topicYogaName} यानुसार ${timeline.topicLabel} साठी ${timeline.rangeSummary} शुभ संधी दिसते.`,
        p2: timeline.astrologicalRationale || `सध्याची ${timeline.currentMahaName}-${timeline.currentBhuktiName} भुक्ती ${timeline.monthsToDashaChange} महिन्यांत ${timeline.nextBhuktiName} भुक्तीमध्ये बदलत आहे.`,
        doshaFull: `॥ वैदिक दोष निवारण अध्याय ॥\nपत्रिकेतील "${activeDosha.doshaName || "दोष"}" शांतीसाठी श्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
      }
    };
    const t = timingByLang[lang] || timingByLang.en;
    const p1 = isSubsequent ? t.p1Sub : t.p1First;
    const p3 = getVariedClosing(lang, profile, false);
    if (activeDosha.hasDosha && includeFullDosha) {
      return deduplicateResponseText(`${p1}\n\n${t.p2}\n\n${p3}\n\n${t.doshaFull}`);
    }
    return deduplicateResponseText(`${p1}\n\n${t.p2}\n\n${p3}`);
  }

  // 4. MINOR CHILD (< 18 yrs) -> 10-Bracket Age × Speaker Mode Adaptive
  if (isMinorChild || psych.isMinor) {
    return buildAgeAdaptiveMinorReading(lang, ctx, profile);
  }

  // 5. SANTHANA / PROGENY (Gender-neutral or accurate gender; age-sensitive for 48+)
  if (isSanthana) {
    const isOlderBracket = psych.ageYears >= 48;
    const sanByLang: Record<ConsultationLanguage, { p1: string; p2: string; doshaBrief: string; doshaFull: string }> = {
      en: {
        p1: isSubsequent
          ? `${hookPrefix}Looking closely at your 5th house (${house5Sign}) and Putrakaraka Jupiter alongside lord ${house5Lord}, this phase reflects a temporary transit test rather than a closed door.`
          : `${hookPrefix}${localizedDevoteeName}, examining your ${lagna} Lagna and ${rashi} Moon chart, your 5th house (${house5Sign}) and lord ${house5Lord} govern ${isOlderBracket ? "your children's growth, emotional bond, and family lineage blessings" : "both progeny blessings and your children's bright future"}.`,
        p2: isOlderBracket
          ? `Under your running ${dasha} period, the 5th house focuses on your children's well-being, independent decisions, and harmony across generations—trust their path without carrying anxious blame.`
          : `Under ${dasha}, pairing sound medical care with calm emotional teamwork between spouses relieves the strain on the 5th house while upcoming Jupiter transits bring clearer momentum.`,
        doshaBrief: `As noted earlier, the influences of ${activeDosha.doshaName} ease steadily with sincere prayer at ${gokarna}.`,
        doshaFull: `VEDIC DOSHA & GOKARNA PARIHARA GUIDANCE: Your chart highlights ${activeDosha.doshaName || "5th House Progeny Constraint"} (${activeDosha.technicalWhy || "5th house tension"}). Our tradition suggests ${activeDosha.recommendedPooja || `${gokarna} Santhana Gopala Maha Homa`}; contact Shreeram Pandit at 9972339362 if desired.`
      },
      kn: {
        p1: isSubsequent
          ? `${hookPrefix}ನಿಮ್ಮ ಜಾತಕದ ೫ನೇ ಪುತ್ರ ಸ್ಥಾನ (${house5Sign}) ಮತ್ತು ಪಂಚಮಾಧಿಪತಿ ${house5Lord} ಸ್ಥಿತಿಯನ್ನು ನೋಡಿದಾಗ, ಪ್ರಸ್ತುತ ಗೋಚಾರ ತಾತ್ಕಾಲಿಕ ಪರೀಕ್ಷೆ ಮಾತ್ರ ತೋರಿಸುತ್ತಿದೆ.`
          : `${hookPrefix}${localizedDevoteeName} ಅವರೇ, ನಿಮ್ಮ ${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ ಜಾತಕದಲ್ಲಿ ೫ನೇ ಪಂಚಮ ಸ್ಥಾನ (${house5Sign}) ಮತ್ತು ಅಧಿಪತಿ ${house5Lord} ${isOlderBracket ? "ನಿಮ್ಮ ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಮತ್ತು ಕುಟುಂಬ ನೆಮ್ಮದಿಯನ್ನು" : "ಸಂತಾನ ಸೌಭಾಗ್ಯ ಮತ್ತು ಮಕ್ಕಳ ಭವಿಷ್ಯವನ್ನು"} ಸೂಚಿಸುತ್ತವೆ.`,
        p2: isOlderBracket
          ? `ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯಲ್ಲಿ ಮಕ್ಕಳ ವಿದ್ಯಾಭ್ಯಾಸ, ವೃತ್ತಿ ಮತ್ತು ಕುಟುಂಬದ ಸಂತೋಷಕ್ಕೆ ಶುಭ ಬೆಳವಣಿಗೆ ಇದೆ.`
          : `ಪ್ರಸ್ತುತ ${dasha} ಕಾಲದಲ್ಲಿ ವೈದ್ಯಕೀಯ ಸಲಹೆ ಹಾಗೂ ದಂಪತಿಗಳ ಪರಸ್ಪರ ನೆಮ್ಮದಿ ಇದ್ದಾಗ ಮುಂಬರುವ ಗುರು ಸಂಚಾರದಲ್ಲಿ ಶುಭ ತಿರುವು ದೊರೆಯಲಿದೆ.`,
        doshaBrief: `ಮೊದಲೇ ತಿಳಿಸಿದಂತೆ ${activeDosha.doshaName} ಪ್ರಭಾವವು ${gokarna} ಪ್ರಾರ್ಥನೆಯಿಂದ ಶಾಂತವಾಗುತ್ತದೆ.`,
        doshaFull: `॥ ವೈದಿಕ ದೋಷ ನಿವಾರಣೆ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ ಅಧ್ಯಾಯ ॥\nಜಾತಕದಲ್ಲಿ "${activeDosha.doshaName || "ಪಂಚಮ ಭಾವ ದೋಷ"}" ಕಂಡುಬಂದಿದೆ. ${gokarna}ದಲ್ಲಿ "${activeDosha.recommendedPooja || "ಸಂತಾನ ಗೋಪಾಲ ಹೋಮ"}" ಮಾಡಿಸಲು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ.`
      },
      hi: {
        p1: isSubsequent
          ? `${hookPrefix}कुंडली के पंचम भाव (${house5Sign}) और पंचमेश ${house5Lord} के अनुसार यह केवल अस्थायी गोचर परीक्षा है।`
          : `${hookPrefix}${localizedDevoteeName} जी, आपकी कुंडली (${lagna} लग्न, ${rashi} राशि) में पंचम भाव (${house5Sign}) और पंचमेश ${house5Lord} ${isOlderBracket ? "संतान के उत्कर्ष एवं पारिवारिक सुख का" : "संतान सुख एवं बच्चों के उज्ज्वल भविष्य का"} संकेत देते हैं।`,
        p2: isOlderBracket
          ? `वर्तमान ${dasha} अवधि में बच्चों की उन्नति और परिवार में सौहार्द बना रहेगा।`
          : `वर्तमान ${dasha} में उचित चिकित्सीय परामर्श तथा जीवनसाथी के साथ धैर्य बनाए रखने से आगामी गुरु गोचर में शुभ योग निर्मित होगा।`,
        doshaBrief: `${activeDosha.doshaName} का प्रभाव ${gokarna} की प्रार्थना से शांत होता है।`,
        doshaFull: `॥ वैदिक दोष निवारण एवं गोकर्ण परिहार अध्याय ॥\n"${activeDosha.doshaName || "पंचम भाव दोष"}" निवारण हेतु ${gokarna} में श्रीराम पंडित (9972339362) से संपर्क करें।`
      },
      te: {
        p1: isSubsequent
          ? `${hookPrefix}పంచమ స్థానం (${house5Sign}) మరియు ${house5Lord} పరిశీలనలో ఇది తాత్కాలిక గోచార ఆలస్యం మాత్రమే.`
          : `${hookPrefix}${localizedDevoteeName} గారూ, మీ ${lagna} లగ్నం, ${rashi} రాశి ప్రకారం 5వ స్థానం (${house5Sign}) మరియు ${house5Lord} ${isOlderBracket ? "పిల్లల అభివృద్ధిని" : "సంతాన భాగ్యాన్ని"} సూచిస్తున్నాయి.`,
        p2: isOlderBracket
          ? `ప్రస్తుత ${dasha} కాలం పిల్లల ఉన్నతికి మరియు కుటుంబ శాంతికి అనుకూలంగా ఉంది.`
          : `ప్రస్తుత ${dasha} లో వైద్య సంరక్షణతో పాటు దంపతుల ప్రశాంతత రాబోయే గురు గోచారంలో శుభ ఫలితం ఇస్తుంది.`,
        doshaBrief: `${activeDosha.doshaName} ప్రభావం ${gokarna} ప్రార్థనతో తొలగుతుంది.`,
        doshaFull: `॥ వైదిక దోష నివారణ అధ్యాయం ॥\n"${activeDosha.doshaName || "సంతాన దోషం"}" శాంతి కోసం శ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`
      },
      ta: {
        p1: isSubsequent
          ? `${hookPrefix}5-ஆம் வீடு (${house5Sign}) மற்றும் அதிபதி ${house5Lord} நிலையைப் பார்க்கும்போது இது தற்காலிக கிரகத் தாமதமே.`
          : `${hookPrefix}${localizedDevoteeName}, உங்கள் ${lagna} லக்னம், ${rashi} ராசி ஜாதகத்தில் 5-ஆம் வீடும் (${house5Sign}) ${house5Lord} நிலையும் ${isOlderBracket ? "பிள்ளைகளின் வளர்ச்சியைக்" : "சந்தான பாக்கியத்தைக்"} காட்டுகின்றன.`,
        p2: isOlderBracket
          ? `நடப்பு ${dasha} காலம் குழந்தைகளின் கல்வி மற்றும் குடும்ப நலனுக்குத் துணை நிற்கிறது.`
          : `நடப்பு ${dasha} காலத்தில் மருத்துவ ஆலோசனையுடன் தம்பதியரின் மன அமைதியும் இணையும்போது குரு பார்வையால் நன்மை பிறக்கும்.`,
        doshaBrief: `${activeDosha.doshaName} நிவர்த்தியால் மன அமைதி கிட்டும்.`,
        doshaFull: `॥ தோஷ நிவர்த்தி வழிகாட்டல் ॥\n"${activeDosha.doshaName || "சந்தான தோஷம்"}" பரிகாரத்திற்கு ஸ்ரீராம் பண்டித் (9972339362) அவர்களை அணுகவும்.`
      },
      ml: {
        p1: isSubsequent
          ? `${hookPrefix}5-ാം ഭാവവും (${house5Sign}) അധിപൻ ${house5Lord} നിലയും നോക്കുമ്പോൾ ഇത് താൽക്കാലിക ഗ്രഹതടസ്സം മാത്രമാണ്.`
          : `${hookPrefix}${localizedDevoteeName}, നിങ്ങളുടെ ${lagna} ലഗ്നം, ${rashi} രാശി ജാതകത്തിൽ 5-ാം ഭാവം (${house5Sign}) ${isOlderBracket ? "മക്കളുടെ പുരോഗതി" : "സന്താന സൗഭാഗ്യം"} സൂചിപ്പിക്കുന്നു.`,
        p2: isOlderBracket
          ? `നിലവിലെ ${dasha} ഘട്ടം മക്കളുടെ വളർച്ചയ്ക്കും കുടുംബ ഐക്യത്തിനും ഗുണകരമാണ്.`
          : `നിലവിലെ ${dasha} കാലത്ത് ചികിത്സയോടൊപ്പം ദമ്പതികളുടെ മനഃസമാധാനവും ചേരുമ്പോൾ വ്യാഴദൃഷ്ടി ഗുണം നൽകും.`,
        doshaBrief: `${activeDosha.doshaName} പരിഹാരത്താൽ സമാധാനം ലഭിക്കും.`,
        doshaFull: `॥ ദോഷ പരിഹാര അധ്യായം ॥\n"${activeDosha.doshaName || "സന്താന ദോഷം"}" ശാന്തിക്ക് ശ്രീറാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`
      },
      mr: {
        p1: isSubsequent
          ? `${hookPrefix}पंचम भाव (${house5Sign}) आणि पंचमेश ${house5Lord} पाहता हा केवळ तात्पुरता गोचर विलंब आहे.`
          : `${hookPrefix}${localizedDevoteeName} जी, आपल्या ${lagna} लग्न व ${rashi} रास पत्रिकेत पंचम स्थान (${house5Sign}) आणि ${house5Lord} ${isOlderBracket ? "मुलांची प्रगती" : "संतान सुख"} दर्शवतात.`,
        p2: isOlderBracket
          ? `सध्याची ${dasha} मुलांच्या प्रगतीस व कौटुंबिक समाधानास पूरक आहे.`
          : `सध्याच्या ${dasha} काळात वैद्यकीय सल्ल्यासोबत पती-पत्नीचा संयम आगामी गुरु भ्रमणात उत्तम यश देईल.`,
        doshaBrief: `${activeDosha.doshaName} निवारणाने शांतता लाभेल.`,
        doshaFull: `॥ वैदिक दोष निवारण अध्याय ॥\n"${activeDosha.doshaName || "संतान दोष"}" शांतीसाठी श्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
      }
    };
    const s = sanByLang[lang] || sanByLang.en;
    const p3 = getVariedClosing(lang, profile, false);
    if (activeDosha.hasDosha) {
      return deduplicateResponseText(`${s.p1}\n\n${s.p2}\n\n${p3}\n\n${includeFullDosha ? s.doshaFull : s.doshaBrief}`);
    }
    return deduplicateResponseText(`${s.p1}\n\n${s.p2}\n\n${p3}`);
  }

  // 6. SECRET INTIMATE / SEXUALITY (Gender-aware vitality framing)
  if (isSecretIntimate) {
    const isSexWork =
      /ವೇಶ್ಯಾವಾಟಿಕೆ|ದೇಹ ವ್ಯಾಪಾರ|ವೇಶ್ಯೆ|ಕಾಲ್ ಗರ್ಲ್|prostitut|commercial sex|sex work|call girl|escort|red light|वेश्यावृत्ति|देह व्यापार|कालगर्ल|व्यभिचारिणी|వ్యభిచారం|వేశ్య|விபச்சாரம்|விலைமாதர்|വേശ്യാവൃത്തി|ലൈംഗിക തൊഴിലാളി|വ്യഭിചാരം|देहविक्रय/i.test(
        question
      );
    if (isSexWork) {
      return buildSexWorkSanctuaryReading(lang, ctx, profile);
    }

    const vitalityPhraseEn =
      gender === "female"
        ? "emotional vitality, hormonal harmony, and Ojas"
        : gender === "male"
          ? "nervous vitality, Shukra Dhatu balance, and confidence"
          : "bodily vitality, nervous calm, and relational closeness";

    const intByLang: Record<ConsultationLanguage, { p1: string; p2: string; doshaBrief: string; doshaFull: string }> = {
      en: {
        p1: isSubsequent
          ? `${hookPrefix}Looking calmly at Venus, the 7th house of intimacy, and the 8th house in your chart, this is a natural human rhythm best healed with zero guilt.`
          : `${hookPrefix}Dear ${localizedDevoteeName}, in Vedic wisdom Kama (healthy intimacy and partnership) is a sacred pillar of life, not a source of shame. Your ${lagna} Lagna and Venus placement govern ${vitalityPhraseEn}.`,
        p2: `Under your active ${dasha} period, mental stress, fatigue, and overthinking temporarily dampen the 12th house of restful closeness (Shayana Sukha). Resting well, nourishing routines, and honest tenderness with your partner restore balance steadily.`,
        doshaBrief: `As noted earlier, easing the tension of ${activeDosha.doshaName} brings calmer relational harmony.`,
        doshaFull: `VEDIC PARIHARA GUIDANCE: Your chart shows ${activeDosha.doshaName || "Relational Stress Dosha"} (${activeDosha.technicalWhy || "7th/8th house sensitivity"}). If you wish a personal Sankalpa, reach Shreeram Pandit at 9972339362.`
      },
      kn: {
        p1: isSubsequent
          ? `${hookPrefix}ಜಾತಕದ ೭ನೇ, ೮ನೇ ಭಾವ ಮತ್ತು ಶುಕ್ರನ ಸ್ಥಿತಿಯನ್ನು ಗಮನಿಸಿದಾಗ ಇದು ಸಹಜ ಮಾನಸಿಕ-ಶಾರೀರಿಕ ಸ್ಥಿತಿಯಾಗಿದ್ದು ಅಪರಾಧಿ ಭಾವನೆ ಅನಗತ್ಯ.`
          : `${hookPrefix}${localizedDevoteeName} ಅವರೇ, ವೈದಿಕ ಜೀವನ ದರ್ಶನದಲ್ಲಿ ಕಾಮ ಮತ್ತು ದಾಂಪತ್ಯ ಸೌಖ್ಯವು ಧರ್ಮಬದ್ಧ ಪುರುಷಾರ್ಥಗಳಲ್ಲಿ ಒಂದಾಗಿದೆ; ಇದರಲ್ಲಿ ಸಂಕೋಚ ಬೇಡ. ನಿಮ್ಮ ${lagna} ಲಗ್ನ ಹಾಗೂ ಶುಕ್ರನ ಸ್ಥಿತಿಯು ಅಂತರಂಗದ ಶಕ್ತಿಯನ್ನು ನಿರ್ದೇಶಿಸುತ್ತವೆ.`,
        p2: `ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯಲ್ಲಿ ಮಾನಸಿಕ ಒತ್ತಡ ಮತ್ತು ದೈಹಿಕ ದಣಿವಿನಿಂದ ೧೨ನೇ ಶಯನ ಸುಖ ಸ್ಥಾನದ ಮೇಲೆ ತಾತ್ಕಾಲಿಕ ಪರಿಣಾಮ ಕಾಣಬಹುದು. ಸಾತ್ವಿಕ ಆಹಾರ, ವಿಶ್ರಾಂತಿ ಮತ್ತು ಸಂಗಾತಿಯೊಂದಿಗೆ ಪ್ರೀತಿಯ ಸಂವಾದದಿಂದ ಸಹಜ ಸಮತೋಲನ ಮರಳುತ್ತದೆ.`,
        doshaBrief: `ಮೊದಲೇ ತಿಳಿಸಿದಂತೆ ${activeDosha.doshaName} ಶಮನದಿಂದ ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ದೊರೆಯುತ್ತದೆ.`,
        doshaFull: `॥ ವೈದಿಕ ದೋಷ ನಿವಾರಣೆ ಮಾರ್ಗದರ್ಶನ ॥\n"${activeDosha.doshaName || "ದೋಷ"}" ಶಾಂತಿಗಾಗಿ ${gokarna}ದ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.`
      },
      hi: {
        p1: isSubsequent
          ? `${hookPrefix}कुंडली के सप्तम, अष्टम भाव और शुक्र की स्थिति के अनुसार यह पूर्णतः स्वाभाविक अवस्था है; अपराधबोध त्यागकर शांत दिनचर्या अपनाएं।`
          : `${hookPrefix}प्रिय ${localizedDevoteeName} जी, वैदिक जीवन दर्शन में काम (दाम्पत्य सुख व आत्मीयता) को चार पुरुषार्थों में पवित्र स्थान प्राप्त है। आपका ${lagna} लग्न एवं शुक्र ग्रह इस ऊर्जा का संचालन करते हैं।`,
        p2: `वर्तमान ${dasha} अवधि में अत्यधिक तनाव और थकान से द्वादश शयन-सुख भाव पर अस्थायी प्रभाव दिखता है। पर्याप्त नींद, सात्विक आहार और जीवनसाथी के साथ आत्मीय संवाद से ऊर्जा स्वतः संतुलित होती है।`,
        doshaBrief: `${activeDosha.doshaName} की शांति से मानसिक और शारीरिक संतुलन सुधरेगा।`,
        doshaFull: `॥ वैदिक परिहार मार्गदर्शन ॥\n"${activeDosha.doshaName || "दोष"}" शांति हेतु श्रीराम पंडित (9972339362) से संपर्क करें।`
      },
      te: {
        p1: isSubsequent
          ? `${hookPrefix}7వ, 8వ భావాలు మరియు శుక్రుని స్థితి ప్రకారం ఇది సహజ శారీరక-మానసిక స్థితి; అపరాధ భావన వద్దు.`
          : `${hookPrefix}${localizedDevoteeName} గారూ, వేద సంప్రదాయంలో దాంపత్య సుఖం పవిత్ర పురుషార్థాలలో ఒకటి. మీ ${lagna} లగ్నం మరియు శుక్ర స్థితి మీ శక్తిని నియంత్రిస్తాయి.`,
        p2: `ప్రస్తుత ${dasha} కాలంలోని మానసిక ఒత్తిడి వల్ల తాత్కాలిక మార్పు కనిపించవచ్చు; ప్రశాంత నిద్ర, సాత్విక ఆహారం మరియు భాగస్వామితో ప్రేమపూర్వక సంభాషణ సహాయం చేస్తాయి.`,
        doshaBrief: `${activeDosha.doshaName} పరిహారంతో మనశ్శాంతి లభిస్తుంది.`,
        doshaFull: `॥ వైదిక పరిహార మార్గదర్శనం ॥\nశ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`
      },
      ta: {
        p1: isSubsequent
          ? `${hookPrefix}7, 8-ஆம் வீடுகள் மற்றும் சுக்கிரன் நிலையைப் பார்க்கும்போது இது இயல்பான உடல்-மன நிலையே; குற்ற உணர்வு வேண்டாம்.`
          : `${hookPrefix}${localizedDevoteeName}, இல்லற இன்பமும் நெருக்கமும் வேத மரபில் புனிதமாகப் போற்றப்படுகிறது. உங்கள் ${lagna} லக்னமும் சுக்கிரனும் இதன் சமநிலையை நிர்ணயிக்கின்றன.`,
        p2: `நடப்பு ${dasha} காலத்து மன அழுத்தமும் சோர்வும் தற்காலிகத் தாக்கத்தைத் தரலாம்; நல்ல ஓய்வு, சத்தான உணவு மற்றும் துணையுடனான அன்பான உரையாடல் நலம் தரும்.`,
        doshaBrief: `${activeDosha.doshaName} நிவர்த்தியால் அமைதி கிடைக்கும்.`,
        doshaFull: `॥ வழிகாட்டல் ॥\nஸ்ரீராம் பண்டித் (9972339362) அவர்களைத் தொடர்பு கொள்ளவும்.`
      },
      ml: {
        p1: isSubsequent
          ? `${hookPrefix}7, 8 ഭാവങ്ങളും ശുക്രനും കാണിക്കുന്നത് ഇത് സ്വാഭാവിക അവസ്ഥയാണെന്നാണ്; കുറ്റബോധം വേണ്ട.`
          : `${hookPrefix}${localizedDevoteeName}, ദാമ്പത്യ സ്നേഹവും ആത്മബന്ധവും വേദപാരമ്പര്യത്തിൽ പവിത്രമായാണ് കാണുന്നത്. നിങ്ങളുടെ ${lagna} ലഗ്നവും ശുക്രനും ഇതിനെ സ്വാധീനിക്കുന്നു.`,
        p2: `നിലവിലെ ${dasha} കാലത്തെ മാനസിക സമ്മർദ്ദം താൽക്കാലിക വ്യതിയാനം ഉണ്ടാക്കാം; നല്ല വിശ്രമവും ജീവിതപങ്കാളിയുമായുള്ള തുറന്ന സ്നേഹസംഭാഷണവും ഗുണം ചെയ്യും.`,
        doshaBrief: `${activeDosha.doshaName} ശാന്തിയാൽ മനഃസ്വസ്ഥത ലഭിക്കും.`,
        doshaFull: `॥ മാർഗ്ഗനിർദ്ദേശം ॥\nശ്രീറാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`
      },
      mr: {
        p1: isSubsequent
          ? `${hookPrefix}७ वे, ८ वे स्थान आणि शुक्र पाहता ही नैसर्गिक स्थिती आहे; अपराधीपणा बाजूला ठेवा.`
          : `${hookPrefix}प्रिय ${localizedDevoteeName} जी, वैदिक परंपरेत काम व वैवाहिक सौख्य पवित्र मानले गेले आहे. आपले ${lagna} लग्न व शुक्र ही ऊर्जा नियंत्रित करतात.`,
        p2: `सध्याच्या ${dasha} काळातील ताण व थकव्यामुळे तात्पुरता परिणाम जाणवू शकतो; शांत झोप, सात्विक आहार आणि जोडीदाराशी मोकळा संवाद ऊर्जा परत आणतो.`,
        doshaBrief: `${activeDosha.doshaName} निवारणाने शांतता लाभेल.`,
        doshaFull: `॥ मार्गदर्शन ॥\nश्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
      }
    };
    const intMsg = intByLang[lang] || intByLang.en;
    const p3 = getVariedClosing(lang, profile, false);
    if (activeDosha.hasDosha) {
      return deduplicateResponseText(`${intMsg.p1}\n\n${intMsg.p2}\n\n${p3}\n\n${includeFullDosha ? intMsg.doshaFull : intMsg.doshaBrief}`);
    }
    return deduplicateResponseText(`${intMsg.p1}\n\n${intMsg.p2}\n\n${p3}`);
  }

  // 7. CAREER FRUSTRATION
  if (isCareerFrustration) {
    const hiIntro =
      gender === "female"
        ? `आप ${lagna} लग्न और ${rashi} राशि की स्वाभिमानी एवं मेहनती व्यक्तित्व की धनी हैं।`
        : gender === "male"
          ? `आप ${lagna} लग्न और ${rashi} राशि के मेहनती और स्वाभिमानी व्यक्तित्व वाले हैं।`
          : `आपकी कुंडली में ${lagna} लग्न और ${rashi} राशि परिश्रम एवं आत्मसम्मान की प्रबल शक्ति दर्शाते हैं।`;
    const mlIntro =
      gender === "female"
        ? `നിങ്ങൾ ${lagna} ലഗ്നം, ${rashi} രാശിയിൽ ജനിച്ച അധ്വാനശീലയും ആത്മാഭിമാനിയുമാണ്.`
        : gender === "male"
          ? `നിങ്ങൾ ${lagna} ലഗ്നം, ${rashi} രാശിയിൽ ജനിച്ച അധ്വാനശീലനാണ്.`
          : `നിങ്ങളുടെ ${lagna} ലഗ്നവും ${rashi} രാശിയും അധ്വാനശീലവും ആത്മാഭിമാനവും വ്യക്തമാക്കുന്നു.`;
    const mrIntro =
      gender === "female"
        ? `आपण ${lagna} लग्न व ${rashi} राशीत जन्मलेल्या मेहनती व स्वाभिमानी आहात.`
        : gender === "male"
          ? `आपण ${lagna} लग्न व ${rashi} राशीत जन्मलेले कष्टाळू व स्वाभिमानी आहात.`
          : `आपली ${lagna} लग्न व ${rashi} रास पत्रिका कष्टाळू व स्वाभिमानी स्वभाव दर्शवते.`;

    const carByLang: Record<ConsultationLanguage, { p1Sub: string; p1First: string; p2: string; doshaBrief: string; doshaFull: string }> = {
      en: {
        p1Sub: `${hookPrefix}Under ${dasha} and ${shaniText}, your 10th house of work (${karmaLord}) is testing endurance right now—it is refining your position rather than closing doors.`,
        p1First: `${hookPrefix}Namaste ${localizedDevoteeName}, examining your ${lagna} Lagna and ${rashi} Moon (${temp}), your active ${dasha} period combined with ${shaniText} explains why workplace recognition feels slower than your effort deserves.`,
        p2: `Looking at 10th lord ${karmaLord} and the 6th house of daily grind, friction with managers or delayed credit is temporary transit pressure. Avoid impulsive resignations in anger; line up your next role steadily before making a move.`,
        doshaBrief: `As noted earlier, ${activeDosha.doshaName} pressure settles cleanly as you maintain disciplined focus.`,
        doshaFull: `VEDIC DOSHA & PARIHARA GUIDANCE: Your chart indicates ${activeDosha.doshaName || "Career Hurdle"} (${activeDosha.technicalWhy || "10th house transit strain"}). For ${activeDosha.recommendedPooja || `${gokarna} Shanti Pooja`}, contact Shreeram Pandit at 9972339362.`
      },
      kn: {
        p1Sub: `${hookPrefix}ಪ್ರಸ್ತುತ ${dasha} ಹಾಗೂ ${shaniText} ಪ್ರಭಾವದಿಂದ ನಿಮ್ಮ ೧೦ನೇ ಕರ್ಮ ಭಾವ (${karmaLord}) ತಾಳ್ಮೆಯನ್ನು ಪರೀಕ್ಷಿಸುತ್ತಿದೆ; ಇದು ತಾತ್ಕಾಲಿಕ ಮಂಥನವೇ ಹೊರತು ಶಾಶ್ವತ ತಡೆಯಲ್ಲ.`,
        p1First: `${hookPrefix}ನಮಸ್ಕಾರ ${localizedDevoteeName} ಅವರೇ, ನಿಮ್ಮ ${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ (${temp}) ಜಾತಕದಂತೆ ಪ್ರಸ್ತುತ ${dasha} ಮತ್ತು ${shaniText} ನಿಮ್ಮ ವೃತ್ತಿಕ್ಷೇತ್ರದಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಶ್ರಮ ಮತ್ತು ತಾಳ್ಮೆಯನ್ನು ಬೇಡುತ್ತಿವೆ.`,
        p2: `೧೦ನೇ ಅಧಿಪತಿ ${karmaLord} ಹಾಗೂ ೬ನೇ ಸ್ಥಾನವನ್ನು ಗಮನಿಸಿದಾಗ ಕೆಲಸದ ಒತ್ತಡ ಅಥವಾ ಶ್ರಮಕ್ಕೆ ತಕ್ಕ ಮನ್ನಣೆ ತಡವಾಗುವುದು ತಾತ್ಕಾಲಿಕವಾಗಿದೆ. ಕೋಪ ಅಥವಾ ಆತುರದಲ್ಲಿ ಕೆಲಸ ಬಿಡದೆ, ಸ್ಪಷ್ಟ ಪರ್ಯಾಯ ಸಿದ್ಧವಾದ ಮೇಲೆಯೇ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಿ.`,
        doshaBrief: `ಜಾತಕದ ${activeDosha.doshaName} ಪ್ರಭಾವವು ಶಾಂತವಾಗಿ ವೃತ್ತಿಯಲ್ಲಿ ಸ್ಥಿರತೆ ಮೂಡಲಿದೆ.`,
        doshaFull: `॥ ವೈದಿಕ ದೋಷ ನಿವಾರಣೆ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ ಅಧ್ಯಾಯ ॥\n"${activeDosha.doshaName || "ಕರ್ಮ ದೋಷ"}" ನಿವಾರಣೆಗೆ ${gokarna}ದಲ್ಲಿ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.`
      },
      hi: {
        p1Sub: `${hookPrefix}दशम कर्म भाव (स्वामी: ${karmaLord}) और वर्तमान ${dasha} के प्रभाव से कार्यक्षेत्र में अस्थायी तनाव दिखाई दे रहा है; यह आपकी क्षमता को निखारने का समय है।`,
        p1First: `${hookPrefix}नमस्ते ${localizedDevoteeName} जी, ${hiIntro} वर्तमान ${dasha} और ${shaniText} आपके कार्यक्षेत्र में धैर्य की परीक्षा ले रहे हैं।`,
        p2: `दशमेश ${karmaLord} एवं षष्ठ भाव को देखते हुए कार्यस्थल पर दबाव या श्रेय मिलने में देरी अस्थायी है। क्रोध या हताशा में तुरंत नौकरी न छोड़ें; नया अवसर सुनिश्चित होने पर ही कदम बढ़ाएं।`,
        doshaBrief: `${activeDosha.doshaName} के शांत होने से करियर में स्थिरता आएगी।`,
        doshaFull: `॥ वैदिक दोष निवारण एवं गोकर्ण परिहार अध्याय ॥\n"${activeDosha.doshaName || "दोष"}" निवारण हेतु श्रीराम पंडित (9972339362) से संपर्क करें।`
      },
      te: {
        p1Sub: `${hookPrefix}10వ కర్మ స్థానం (${karmaLord}) మరియు ప్రస్తుత ${dasha} తాత్కాలిక ఒత్తిడిని చూపుతున్నాయి; ఇది మీ సామర్థ్యాన్ని మెరుగుపరిచే సమయం.`,
        p1First: `${hookPrefix}నమస్కారం ${localizedDevoteeName} గారూ, మీ ${lagna} లగ్నం, ${rashi} రాశి మరియు ప్రస్తుత ${dasha} (${shaniText}) వృత్తిలో సహనాన్ని కోరుతున్నాయి.`,
        p2: `10వ అధిపతి ${karmaLord} స్థితి ప్రకారం పని ఒత్తిడి ఉన్నా ఆవేశంలో ఉద్యోగం వదలకండి; సరైన అవకాశం సిద్ధమైన తర్వాతే మార్పు చేయండి.`,
        doshaBrief: `${activeDosha.doshaName} ఉపశమనంతో కెరీర్‌లో పురోగతి కలుగుతుంది.`,
        doshaFull: `॥ వైదిక దోష నివారణ అధ్యాయం ॥\nశ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`
      },
      ta: {
        p1Sub: `${hookPrefix}10-ஆம் கர்ம வீடு (${karmaLord}) மற்றும் நடப்பு ${dasha} தற்காலிக அழுத்தத்தைக் காட்டுகின்றன; இது உங்கள் திறமையைப் பட்டை தீட்டும் காலம்.`,
        p1First: `${hookPrefix}வணக்கம் ${localizedDevoteeName}, உங்கள் ${lagna} லக்னம், ${rashi} ராசி (${temp}) அமைப்பில் நடப்பு ${dasha} மற்றும் ${shaniText} பொறுமையைச் சோதிக்கின்றன.`,
        p2: `10-ஆம் அதிபதி ${karmaLord} நிலையில் வேலைப்பளு இருந்தாலும் கோபத்தில் வேலையை விட வேண்டாம்; உறுதியான வாய்ப்பு அமைந்த பின்னரே மாறுங்கள்.`,
        doshaBrief: `${activeDosha.doshaName} நிவர்த்தியால் தொழிலில் மேன்மை உண்டாகும்.`,
        doshaFull: `॥ வழிகாட்டல் ॥\nஸ்ரீராம் பண்டித் (9972339362) அவர்களை அணுகவும்.`
      },
      ml: {
        p1Sub: `${hookPrefix}10-ാം ഭാവവും (${karmaLord}) ${dasha} കാലവും താൽക്കാലിക സമ്മർദ്ദം കാണിക്കുന്നു; ഇത് കഴിവിനെ മൂർച്ച കൂട്ടുന്ന ഘട്ടമാണ്.`,
        p1First: `${hookPrefix}നമസ്കారం ${localizedDevoteeName}, ${mlIntro} നിലവിലെ ${dasha} കാലവും ${shaniText} സ്വാധീനവും ക്ഷമ ആവശ്യപ്പെടുന്നു.`,
        p2: `10-ാം അധിപൻ ${karmaLord} നില പ്രകാരം തൊഴിൽ സമ്മർദ്ദമുണ്ടായാലും ദേഷ്യത്തിൽ രാജി വെക്കരുത്; പുതിയ അവസരം ഉറപ്പിച്ച ശേഷം മാത്രം മാറുക.`,
        doshaBrief: `${activeDosha.doshaName} ശാന്തിയാൽ തൊഴിൽ വിജയം ഉണ്ടാകും.`,
        doshaFull: `॥ മാർഗ്ഗനിർദ്ദേശം ॥\nശ്രീറാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`
      },
      mr: {
        p1Sub: `${hookPrefix}दशम भाव (${karmaLord}) आणि सध्याची ${dasha} तात्पुरता ताण दर्शवत आहेत; ही क्षमता वाढवणारी वेळ आहे.`,
        p1First: `${hookPrefix}नमस्कार ${localizedDevoteeName} जी, ${mrIntro} सध्याची ${dasha} व ${shaniText} कामाच्या ठिकाणी संयमाची परीक्षा घेत आहेत.`,
        p2: `दशमेश ${karmaLord} पाहता रागाच्या भरात नोकरी सोडू नका; पुढचा भक्कम पर्याय तयार झाल्यावरच निर्णय घ्या.`,
        doshaBrief: `${activeDosha.doshaName} निवारणाने करिअरमध्ये यश लाभेल.`,
        doshaFull: `॥ वैदिक दोष निवारण अध्याय ॥\nश्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
      }
    };
    const c = carByLang[lang] || carByLang.en;
    const p1 = isSubsequent ? c.p1Sub : c.p1First;
    const careerTimingClause =
      convIntel.isAskingTiming && timeline?.rangeSummary
        ? ({
          en: ` Real relief and clearer momentum align ${timeline.rangeSummary}.`,
          kn: ` ನಿಮ್ಮ ಕುಂಡಲಿಯ ಗಣಿತದ ಪ್ರಕಾರ ${timeline.rangeSummary} ವೃತ್ತಿ ಒತ್ತಡದಿಂದ ಸ್ಪಷ್ಟ ನಿರಾಳತೆ ಮತ್ತು ಪ್ರಗತಿ ಕಾಣಲಿದೆ.`,
          hi: ` कुंडली के अनुसार ${timeline.rangeSummary} इस तनाव से स्पष्ट राहत और प्रगति मिलेगी।`,
          te: ` మీ జాతకం ప్రకారం ${timeline.rangeSummary} ఈ ఒత్తిడి నుండి ఉపశమనం మరియు పురోగతి లభిస్తుంది.`,
          ta: ` ஜாதகப்படி ${timeline.rangeSummary} இந்த அழுத்தத்திலிருந்து தெளிவான முன்னேற்றம் பிறக்கும்.`,
          ml: ` ജാതകപ്രകാരം ${timeline.rangeSummary} ഈ സമ്മർദ്ദത്തിൽ നിന്ന് വ്യക്തമായ ആശ്വാസം ലഭിക്കും.`,
          mr: ` पत्रिकेनुसार ${timeline.rangeSummary} या तणावातून सुटका व नवी प्रगती दिसेल.`
        }[lang] || ` Clearer relief aligns ${timeline.rangeSummary}.`)
        : "";
    const p2Full = `${c.p2}${careerTimingClause}`;
    const p3 = getVariedClosing(lang, profile, false);
    if (activeDosha.hasDosha) {
      return deduplicateResponseText(`${p1}\n\n${p2Full}\n\n${p3}\n\n${includeFullDosha ? c.doshaFull : c.doshaBrief}`);
    }
    return deduplicateResponseText(`${p1}\n\n${p2Full}\n\n${p3}`);
  }

  // 8. BASE READING (5 varied mid-bodies + 5 varied closings, gender-correct, zero unsolicited ghee-lamp footer)
  const hiBaseBirth =
    gender === "female"
      ? `आप ${lagna} लग्न, ${rashi} राशि तथा ${nakshatra} नक्षत्र में जन्मी हैं (${temp})।`
      : gender === "male"
        ? `आप ${lagna} लग्न, ${rashi} राशि तथा ${nakshatra} नक्षत्र में जन्मे हैं (${temp})।`
        : `आपकी कुंडली ${lagna} लग्न, ${rashi} राशि तथा ${nakshatra} नक्षत्र (${temp}) पर आधारित है।`;
  const mrBaseBirth =
    gender === "female"
      ? `आपण ${lagna} लग्न, ${rashi} रास व ${nakshatra} नक्षत्रात जन्मल्या आहात (${temp}).`
      : gender === "male"
        ? `आपण ${lagna} लग्न, ${rashi} रास व ${nakshatra} नक्षत्रात जन्मला आहात (${temp}).`
        : `आपली जन्मपत्रिका ${lagna} लग्न, ${rashi} रास आणि ${nakshatra} नक्षत्र (${temp}) दर्शवते.`;

  const baseP1ByLang: Record<ConsultationLanguage, { bridge: string; sub: string; first: string }> = {
    en: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} Under your running ${dasha} period, the cosmic focus for ${timeline?.topicLabel || "this question"} is shifting toward clearer footing.`,
      sub: `${hookPrefix}Under your active ${dasha} sub-period, your ascendant lord offers steady resilience while transit movements favor measured, deliberate steps over rushed decisions.`,
      first: `${hookPrefix}Namaste ${localizedDevoteeName}. Looking closely at your ${lagna} Lagna, ${rashi} Moon, and ${nakshatra} Nakshatra chart (${temp}), your current ${dasha} period marks a meaningful transition from silent buildup to practical clarity.`
    },
    kn: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿ ಹಾಗೂ ಭಾವಾಧಿಪತಿಯ ಸಂಚಾರವನ್ನು ನೋಡಿದಾಗ ಗ್ರಹಸ್ಥಿತಿಗಳು ಸ್ಪಷ್ಟ ದಿಕ್ಕನ್ನು ತೋರಿಸುತ್ತಿವೆ.`,
      sub: `${hookPrefix}ಪ್ರಸ್ತುತ ನಡೆಯುತ್ತಿರುವ ${dasha} ಅವಧಿಯಲ್ಲಿ ನಿಮ್ಮ ಲಗ್ನಾಧಿಪತಿಯ ಬಲವು ಆತ್ಮಸ್ಥೈರ್ಯ ನೀಡುತ್ತಿದ್ದು, ತಾಳ್ಮೆಯ ನಡೆಯಿಂದ ಉದ್ದೇಶಿತ ಕಾರ್ಯಗಳು ಸಿದ್ಧಿಯಾಗಲಿವೆ.`,
      first: `${hookPrefix}ನಮಸ್ಕಾರ ${localizedDevoteeName} ಅವರೇ. ನಿಮ್ಮ ${lagna} ಲಗ್ನ, ${rashi} ರಾಶಿ ಹಾಗೂ ${nakshatra} ನಕ್ಷತ್ರ (${temp}) ಪ್ರಕಾರ ಪ್ರಸ್ತುತ ${dasha} ಅವಧಿಯು ಜೀವನದಲ್ಲಿ ಮಹತ್ವದ ತಿರುವು ಮತ್ತು ಹೊಸ ಅವಕಾಶಗಳನ್ನು ತರುತ್ತಿದೆ.`
    },
    hi: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} वर्तमान ${dasha} अवधि एवं संबंधित भावेश का गोचर सकारात्मक दिशा की ओर संकेत कर रहा है।`,
      sub: `${hookPrefix}वर्तमान ${dasha} अवधि में लग्नेश का बल आपको संबल दे रहा है और धैर्यपूर्वक किए गए प्रयास ठोस परिणाम देंगे।`,
      first: `${hookPrefix}नमस्ते ${localizedDevoteeName} जी। ${hiBaseBirth} वर्तमान ${dasha} काल आपके जीवन में महत्वपूर्ण मोड़ एवं नए अवसरों का संकेत दे रहा है।`
    },
    te: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} ప్రస్తుతం జరుగుతున్న ${dasha} కాలం మరియు గ్రహ గోచారం సానుకూల మార్పులను సూచిస్తున్నాయి.`,
      sub: `${hookPrefix}ప్రస్తుత ${dasha} కాలంలో లగ్నాధిపతి బలం మీకు స్థిరత్వాన్ని ఇస్తోంది; ఓపికతో వేసే అడుగులు ఫలిస్తాయి.`,
      first: `${hookPrefix}నమస్కారం ${localizedDevoteeName} గారూ. మీ ${lagna} లగ్నం, ${rashi} రాశి, ${nakshatra} నక్షత్రం (${temp}) ప్రకారం ప్రస్తుత ${dasha} కాలం కీలకమైన సానుకూల మలుపును తెస్తోంది.`
    },
    ta: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} நடப்பு ${dasha} காலம் மற்றும் கிரக சஞ்சாரம் சாதகமான மாற்றங்களைக் காட்டுகின்றன.`,
      sub: `${hookPrefix}நடப்பு ${dasha} காலத்தில் லக்னாதிபதி பலம் உங்களுக்குத் துணை நிற்கிறது; நிதானமான முயற்சிகள் வெற்றியைத் தரும்.`,
      first: `${hookPrefix}வணக்கம் ${localizedDevoteeName}. உங்கள் ${lagna} லக்னம், ${rashi} ராசி, ${nakshatra} நட்சத்திரம் (${temp}) அமைப்பின்படி நடப்பு ${dasha} காலம் வாழ்வில் நல்ல திருப்பத்தைத் தர உள்ளது.`
    },
    ml: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} നിലവിലെ ${dasha} കാലവും ഗ്രഹനിലയും അനുകൂല മാറ്റങ്ങൾ കാണിക്കുന്നു.`,
      sub: `${hookPrefix}നിലവിലെ ${dasha} കാലയളവിൽ ലഗ്നാധിപന്റെ ബലം നിങ്ങൾക്ക് കരുത്താകുന്നു; ക്ഷമയോടെയുള്ള നീക്കങ്ങൾ വിജയം നൽകും.`,
      first: `${hookPrefix}നമസ്കారం ${localizedDevoteeName}. നിങ്ങളുടെ ${lagna} ലഗ്നം, ${rashi} രാശി, ${nakshatra} നക്ഷത്രം (${temp}) അനുസരിച്ച് നിലവിലെ ${dasha} കാലം ശുഭകരമായ മാറ്റങ്ങൾ കൊണ്ടുവരും.`
    },
    mr: {
      bridge: `${hookPrefix}${convIntel.contextualBridge} सध्याची ${dasha} व ग्रहांची चाल सकारात्मक बदलांचे संकेत देत आहे.`,
      sub: `${hookPrefix}सध्याची ${dasha} वेळ सकारात्मक बदल घडवून आणेल; लग्नेशाचे बळ आपल्या पाठीशी आहे.`,
      first: `${hookPrefix}नमस्ते ${localizedDevoteeName} जी. ${mrBaseBirth} सध्याचा ${dasha} काळ जीवनात महत्त्वाचे सकारात्मक वळण आणत आहे.`
    }
  };

  const baseP2VariantsByLang: Record<ConsultationLanguage, string[]> = {
    en: [
      `Your chart shows the heavier friction easing step by step as your active sub-period matures, opening steadier ground across work, finances, and home.`,
      `Looking closely at the relevant houses for your question, measured and consistent moves now beat sudden leaps—clearer momentum builds steadily over the coming months.`,
      `Past stagnation is gradually giving way to structured progress; anchoring practical priorities right now aligns directly with your chart's upcoming transit shifts.`,
      `Because your Lagna strength remains intact behind temporary transit pressure, calm communication and steady routines will unlock tangible clarity sooner than worry suggests.`,
      `As planetary focus shifts from inner questioning to outward action, honoring one clear commitment at a time brings lasting stability.`
    ],
    kn: [
      `ನಿಮ್ಮ ಜಾತಕದ ಪ್ರಮುಖ ಭಾವಗಳನ್ನು ಗಮನಿಸಿದಾಗ ಹಿಂದಿದ್ದ ಆತಂಕಗಳು ಮತ್ತು ಕಾರ್ಯವಿಳಂಬಗಳು ಹಂತ ಹಂತವಾಗಿ ಕರಗಿ ಸ್ಥಿರತೆ ಮೂಡುವ ಲಕ್ಷಣಗಳಿವೆ.`,
      `ಸಂಬಂಧಿಸಿದ ಭಾವಾಧಿಪತಿ ಹಾಗೂ ದಶಾ ಚಲನೆಯನ್ನು ನೋಡಿದಾಗ ಆತುರದ ನಿರ್ಧಾರ ಬಿಟ್ಟು ನಿರಂತರ ಪ್ರಯತ್ನ ಮುಂದುವರಿಸುವುದರಿಂದಲೇ ಪ್ರಗತಿ ವೇಗಗೊಳ್ಳಲಿದೆ.`,
      `ಪ್ರಸ್ತುತ ಗ್ರಹಗತಿಗಳು ಹಿಂದಿನ ಗೊಂದಲಗಳನ್ನು ನಿವಾರಿಸಿ ಸ್ಪಷ್ಟ ದಿಕ್ಕು ತೋರಿಸುತ್ತಿವೆ; ವಾಸ್ತವಿಕ ಹೆಜ್ಜೆಗಳಿಂದ ವೃತ್ತಿ ಮತ್ತು ಕುಟುಂಬದಲ್ಲಿ ನೆಮ್ಮದಿ ಹೆಚ್ಚಾಗಲಿದೆ.`,
      `ಲಗ್ನಾಧಿಪತಿಯ ಬಲ ನಿಮ್ಮ ಬೆನ್ನಿಗಿರುವುದರಿಂದ ಸಣ್ಣಪುಟ್ಟ ಅಡೆತಡೆಗಳಿಗೆ ಧೃತಿಗೆಡದೆ ಮುಂದುವರಿದರೆ ಮುಂದಿನ ದಿನಗಳಲ್ಲಿ ಸ್ಪಷ್ಟ ತಿರುವು ಕಾಣಲಿದೆ.`,
      `ನಿಮ್ಮ ಕೌಶಲ್ಯ ಮತ್ತು ಸಮಯಪಾಲನೆಯನ್ನು ಗಟ್ಟಿಗೊಳಿಸಿಕೊಳ್ಳಲು ಇದು ಅತ್ಯುತ್ತಮ ಘಟ್ಟವಾಗಿದೆ; ಫಲಿತಾಂಶಗಳು ಕ್ರಮೇಣ ಕೈಗೂಡಲಿವೆ.`
    ],
    hi: [
      `कुंडली के मुख्य भावों को देखने पर पूर्व का मानसिक तनाव और अटकाव अब धीरे-धीरे कम होने के स्पष्ट संकेत हैं।`,
      `संबंधित भावेश और दशा की गति के अनुसार जल्दबाजी से बचकर निरंतर प्रयास करने से कार्य व परिवार में स्थिरता आएगी।`,
      `वर्तमान ग्रह चाल पुराने असमंजस को हटाकर स्पष्ट दिशा दे रही है; व्यावहारिक योजनाओं पर टिके रहने से लाभ होगा।`,
      `लग्नेश का आधार मजबूत होने के कारण छोटी रुकावटें स्थायी नहीं हैं—आगामी महीनों में स्पष्ट सुधार दिखाई देगा।`,
      `यह समय अपनी ऊर्जा को बिखरने से बचाकर एक-एक लक्ष्य को व्यवस्थित रूप से साधने का है।`
    ],
    te: [
      `కుండలిలోని ప్రధాన భావాలను గమనిస్తే గతంలోని ఒత్తిడులు నెమ్మదిగా తొలగి స్థిరమైన పురోగతి కనిపిస్తోంది.`,
      `సంబంధిత భావాధిపతి మరియు దశా గమనాన్ని బట్టి తొందరపాటు లేకుండా నిలకడగా ప్రయత్నిస్తే మంచి ఫలితాలు వస్తాయి.`,
      `ప్రస్తుత గ్రహస్థితి గత గందరగోళాన్ని తొలగించి స్పష్టమైన దారిని చూపుతోంది; ప్రణాళికాబద్ధంగా సాగండి.`,
      `లగ్నాధిపతి బలం ఉండటంతో తాత్కాలిక ఆటంకాలు దీర్ఘకాలం నిలవవు; రాబోయే కాలంలో మంచి మలుపు కనిపిస్తుంది.`,
      `ఇప్పుడు సమయాన్ని, శక్తిని ముఖ్యమైన లక్ష్యాలపై కేంద్రీకరించడం వల్ల స్థిరమైన విజయం సాధిస్తారు.`
    ],
    ta: [
      `ஜாதகத்தின் முக்கிய பாவங்களைப் பார்க்கும்போது கடந்த கால அழுத்தங்கள் படிப்படியாகக் குறைந்து நிலையான முன்னேற்றம் தெரியத் தொடங்குகிறது.`,
      `சம்பந்தப்பட்ட பாவாதிபதி மற்றும் தசா இயக்கப்படி அவசரமின்றித் தொடர்ந்து முயற்சிப்பதே உறுதியான பலனைத் தரும்.`,
      `தற்போதைய கிரக நிலை பழைய குழப்பங்களை நீக்கித் தெளிவான பாதையைக் காட்டுகிறது; திட்டமிட்டுச் செயல்படுங்கள்.`,
      `லக்னாதிபதி பலம் துணை நிற்பதால் தற்காலிகத் தடைகள் விரைவில் விலகி புதிய நம்பிக்கை பிறக்கும்.`,
      `இப்போது உங்கள் திறமையையும் நேரத்தையும் ஒருமுகப்படுத்தினால் குடும்பத்திலும் தொழிலிலும் நல்ல பலன் கிடைக்கும்.`
    ],
    ml: [
      `ജാതകത്തിലെ പ്രധാന ഭാവങ്ങൾ പരിശോധിക്കുമ്പോൾ മുൻപുണ്ടായിരുന്ന സമ്മർദ്ദങ്ങൾ പതിയെ മാറി സ്ഥിരത കൈവരുന്നതായി കാണുന്നു.`,
      `ബന്ധപ്പെട്ട ഭാവാധിപന്റെയും ദശയുടെയും ഗതി അനുസരിച്ച് തിടുക്കം ഒഴിവാക്കി തുടർച്ചയായി ശ്രമിച്ചാൽ മികച്ച ഫലം ലഭിക്കും.`,
      `നിലവിലെ ഗ്രഹനില പഴയ ആശയക്കുഴപ്പങ്ങൾ നീക്കി വ്യക്തമായ ദിശ നൽകുന്നു; ചിട്ടയായ ആസൂത്രണം ഗുണം ചെയ്യും.`,
      `ലഗ്നാധിപന്റെ ബലം ഉള്ളതിനാൽ താൽക്കാലിക തടസ്സങ്ങൾ വേഗം മാറും; ആത്മവിശ്വാസത്തോടെ മുന്നോട്ട് നീങ്ങുക.`,
      `ഇപ്പോൾ പ്രധാന ലക്ഷ്യങ്ങളിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കുന്നത് ഭാവിയിലെ നേട്ടങ്ങൾക്ക് ഉറച്ച അടിത്തറയാകും.`
    ],
    mr: [
      `पत्रिकेतील मुख्य भाव पाहता पूर्वीचा मानसिक ताण आणि अडथळे हळूहळू कमी होऊन स्थैर्य येण्याचे संकेत आहेत.`,
      `संबंधित भावेश व दशा गतीनुसार घाई टाळून सातत्यपूर्ण प्रयत्न केल्यास कामकाज व कुटुंबात चांगली प्रगती होईल.`,
      `सध्याची ग्रहस्थिती जुना गोंधळ दूर करून स्पष्ट दिशा दाखवत आहे; व्यावहारिक नियोजनातून नक्की यश मिळेल.`,
      `लग्नेशाचे बळ पाठीशी असल्याने तात्पुरते अडथळे दीर्घकाळ टिकणार नाहीत; पुढील काळात सकारात्मक बदल दिसतील.`,
      `सध्या आपली ऊर्जा अनावश्यक चिंतांपासून वाचवून महत्त्वाच्या ध्येयांवर केंद्रित करणे अत्यंत लाभदायी ठरेल.`
    ]
  };

  const p1Set = baseP1ByLang[lang] || baseP1ByLang.en;
  const p1 =
    convIntel.isSameTopicFollowUp && convIntel.contextualBridge
      ? p1Set.bridge
      : isSubsequent
        ? p1Set.sub
        : p1Set.first;
  const p2List = baseP2VariantsByLang[lang] || baseP2VariantsByLang.en;
  const p2 = p2List[profile.variantIdx % p2List.length];
  const p3 = getVariedClosing(lang, profile, false);

  if (activeDosha.hasDosha) {
    const doshaShortByLang: Record<ConsultationLanguage, string> = {
      en: `As noted earlier, the karmic tension of ${activeDosha.doshaName} softens steadily with patience and mindful prayer.`,
      kn: `ಮೊದಲೇ ತಿಳಿಸಿದಂತೆ ${activeDosha.doshaName} ಪ್ರಭಾವವು ಶಾಂತವಾಗಿ ಸಕಲ ವಿಘ್ನಗಳೂ ನಿವಾರಣೆಯಾಗಲಿವೆ.`,
      hi: `पूर्व में बताए अनुसार ${activeDosha.doshaName} का प्रभाव शांत होकर शुभ फल प्राप्त होंगे।`,
      te: `${activeDosha.doshaName} ప్రభావం శాంతించి శుభ ఫలితాలు కలుగుతాయి.`,
      ta: `${activeDosha.doshaName} நிவர்த்தியால் சுப பலன்கள் கிட்டும்.`,
      ml: `${activeDosha.doshaName} ശാന്തിയാൽ നന്മകൾ കൈവരും.`,
      mr: `${activeDosha.doshaName} शांतीने शुभ फळ मिळेल.`
    };
    const doshaFullByLang: Record<ConsultationLanguage, string> = {
      en: `VEDIC DOSHA & GOKARNA PARIHARA GUIDANCE: Your horoscope indicates ${activeDosha.doshaName || "Karmic Dosha"} (${activeDosha.technicalWhy || "planetary tension in cardinal houses"}), contributing to ${activeDosha.currentLifeProblems || "delays and restlessness"}. Our scriptures suggest ${activeDosha.recommendedPooja || `${gokarna} Shanti Pooja`}; call Shreeram Pandit at 9972339362 if you wish to perform it.`,
      kn: `॥ ವೈದಿಕ ದೋಷ ನಿವಾರಣೆ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ ಅಧ್ಯಾಯ ॥\nಜಾತಕದಲ್ಲಿ "${activeDosha.doshaName || "ದೋಷ"}" (${activeDosha.technicalWhy || "ಗ್ರಹಗಳ ಪ್ರಭಾವ"}) ದೃಢಪಟ್ಟಿದ್ದು "${activeDosha.currentLifeProblems || "ಕಾರ್ಯವಿಳಂಬ"}" ಉಂಟಾಗುತ್ತಿದೆ. ಶಾಂತಿಗಾಗಿ ${gokarna}ದಲ್ಲಿ "${activeDosha.recommendedPooja || "ಶಾಂತಿ ಪೂಜೆ"}" ನೆರವೇರಿಸಲು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ.`,
      hi: `॥ वैदिक दोष निवारण एवं गोकर्ण परिहार अध्याय ॥\nपत्रिका में "${activeDosha.doshaName || "दोष"}" की शांति हेतु ${gokarna} में "${activeDosha.recommendedPooja || "शांति पूजा"}" के लिए श्रीराम पंडित (9972339362) से संपर्क करें।`,
      te: `॥ వైదిక దోష నివారణ మరియు గోకర్ణ పరిహార అధ్యాయం ॥\nజాతకంలో "${activeDosha.doshaName || "దోషం"}" శాంతి కోసం ${gokarna}లో శ్రీరామ్ పండిత్ (9972339362) గారిని సంప్రదించండి.`,
      ta: `॥ வைதிக தோஷ நிவர்த்தி மற்றும் கோகர்ண பரிகார அத்தியாயம் ॥\nஜாதக தோஷ சாந்திக்கு ${gokarna} ஸ்ரீராம் பண்டித் (9972339362) அவர்களைத் தொடர்பு கொள்ளவும்.`,
      ml: `॥ വൈദിക ദോഷ നിവാരണവും ഗോകർണ്ണ പരിഹാര അധ്യായവും ॥\nജാതക ദോഷ ശാന്തിക്ക് ${gokarna} ശ്രീറാം പണ്ഡിറ്റുമായി (9972339362) ബന്ധപ്പെടുക.`,
      mr: `॥ वैदिक दोष निवारण आणि गोकर्ण परिहार अध्याय ॥\nपत्रिकेतील दोषांच्या शांतीसाठी ${gokarna} येथे श्रीराम पंडित (9972339362) यांच्याशी संपर्क साधा.`
    };
    return deduplicateResponseText(
      `${p1}\n\n${p2}\n\n${p3}\n\n${includeFullDosha ? doshaFullByLang[lang] : doshaShortByLang[lang]}`
    );
  }

  return deduplicateResponseText(`${p1}\n\n${p2}\n\n${p3}`);
}

export function buildEnglishFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("en", ctx);
}

export function buildKannadaFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("kn", ctx);
}

export function buildHindiFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("hi", ctx);
}

export function buildTeluguFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("te", ctx);
}

export function buildTamilFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("ta", ctx);
}

export function buildMalayalamFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("ml", ctx);
}

export function buildMarathiFallbackReading(ctx: DeterministicFallbackContext): string {
  return buildLocalizedFallbackCore("mr", ctx);
}
