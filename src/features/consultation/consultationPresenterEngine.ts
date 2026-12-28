/**
 * Baggona Panchanga - Senior Priest Presenter & Intelligent Sensing Engine
 * (ಹಿರಿಯ ಪುರೋಹಿತ ಪ್ರೆಸೆಂಟರ್ ಹಾಗೂ ಪ್ರಶ್ನಾವಳಿ ಗ್ರಹಣ ಎಂಜಿನ್)
 *
 * Frontline Intelligent Layer for the 20-Minute Devotee Consultation:
 * 1. Senses Devotee Identity: Age, life-stage (youth/mid-career/senior), birth location, and emotional tone.
 * 2. Categorizes Devotee Questions intelligently into:
 *    - CAREER_FRUSTRATION_DISTRESS: Work/career/business frustration, irritation, roadblock, financial stress, why this is happening
 *    - EMOTIONAL_DISTRESS_LIFE: Heartbreak, deep sorrow, anxiety, depression, feeling lost, crying, mental suffering
 *    - GENERAL_KNOWLEDGE_WORLDLY: Science, geography, history, politics, sports, general knowledge, technology (Zero hallucination)
 *    - SILLY_TROLLING_MOCKERY: Superheroes, cartoons, comedy, jokes, alien food, testing AI (Answers wittily + fatherly warm pivot)
 *    - ASTROLOGICAL_DEEP: Core Kundli, Lagna, Rashi, Bhavas, Vimshottari Dasha, Gochara, Dosha & Gokarna Parihara
 *    - DAILY_TRIP_TRAVEL: Immediate travel, trips tomorrow, journey precautions, travel muhurtha & Kuladevata prayer
 *    - INTERPERSONAL_CONFLICT: Fights, quarrels, arguments with relatives/friends, anger management & Vedic Shanti
 *    - DOMESTIC_OMEN_VASTU: Old vessel/pots found, mysterious corner findings, house omens, vastu corners & purification
 *    - CELEBRITY_FANTASY: Desires to marry Aishwarya Rai, heroines, actresses, unattainable dreams
 *    - PROVOCATIVE_TABOO: Inappropriate, adult star / pornstar, vulgar testing or provocative questions
 *    - LIFE_OVERVIEW_EXISTENTIAL: "What is happening in my life right now?", feeling lost, general life direction
 *    - CONVERSATIONAL_GREETING: Greetings, "how are you Swamiji", seeking blessings
 * 3. 50+ Year Revered Gokarna Priest Persona:
 *    - Always polite, cultured, fatherly, dignified, deeply compassionate, never harsh or angry.
 *    - Answers general knowledge accurately and satisfyingly without hallucinating horoscope connections.
 *    - Answers silly/trolling queries with charming wit and details, then warmly invites genuine life discussion.
 *    - Comforts career/life frustration with deep emotional support and exact 10th house / Dasha / Gochara Shani clarity.
 *    - Purifies domestic fears with sacred Vedic rituals rather than blind superstition.
 * 4. Deterministic Multi-Language Fallbacks across all 7 languages (kn, en, hi, te, ta, ml, mr).
 */

import {
  type ConsultationSession,
  type ConsultationLanguage,
  type ConsultationGender,
  type AgeBracketId,
  type SpeakerMode,
  type EmotionalDriver,
  type AgePsychologyProfile,
  normalizeConsultationGender,
  resolveAgePsychologyProfile
} from "./consultationTypes";
import { ageDecimalYearsAt } from "../../core/birthTime";
import {
  computeDevoteeKundli,
  generateConsultationAnswer,
  CONSULTATION_LANG_NAMES,
  deduplicateResponseText,
  type ConsultationReadingResult,
  type DevoteeKundliComputedData,
  NAVAGRAHA_GEMOLOGY_AND_UPARATNA_REFERENCE,
  CANONICAL_VEDIC_ASTROLOGY_RULES_REFERENCE,
  MULTI_TURN_ANTI_CONTRADICTION_GUARD,
  SYSTEM_SECURITY_CONFIDENTIALITY_DIRECTIVE,
  detectSecurityOrSystemProbe,
  getDeterministicSecurityBlockedReply,
  detectFamilyMemberSeparateBirthDataRequest,
  getDeterministicSeparatePersonNoticeReply,
  formatRulingsLedgerForPrompt,
  buildConsultationRulingsLedger,
  detectAndResolveUltaPaltaProbe,
  verifyAndHarmonizeWithPreviousAnswers,
  buildLocalizedAstroHighlights,
  sanitizePromptForTargetLanguage,
  guardAndCleanGeminiScript,
  buildSessionAntiRepetitionDirective,
  validateChartGroundingFacts,
  buildConsultationChartBasis
} from "./consultationAIEngine";
import {
  detectIsAskingProofOrReason,
  detectShadowPresenceFear,
  detectDirectChartOpenEndedRequest
} from "./consultationDomainReadings";
import { askGemini, type AskGeminiChatTurn } from "../../core/GeminiEngine";
import { useAppStore } from "../../stores/appStore";
import {
  RASHIS_I18N,
  NAKSHATRAS_I18N
} from "./consultationPanchangaService";

function localizeAstroParam(
  text: string,
  lang: ConsultationLanguage,
  type: "rashi" | "nakshatra" | "dasha"
): string {
  if (lang === "kn" || !text) return text;
  const hasKannada = /[\u0C80-\u0CFF]/.test(text);
  if (!hasKannada) return text;

  if (type === "rashi") {
    const idx = RASHIS_I18N.kn.findIndex((r) => text.includes(r));
    if (idx !== -1) {
      return (RASHIS_I18N[lang] || RASHIS_I18N.en)[idx];
    }
    return (RASHIS_I18N[lang] || RASHIS_I18N.en)[0];
  }

  if (type === "nakshatra") {
    const idx = NAKSHATRAS_I18N.kn.findIndex((n) => text.includes(n));
    if (idx !== -1) {
      return (NAKSHATRAS_I18N[lang] || NAKSHATRAS_I18N.en)[idx];
    }
    return (NAKSHATRAS_I18N[lang] || NAKSHATRAS_I18N.en)[0];
  }

  if (type === "dasha") {
    let out = text;
    const knPlanets: Record<string, { en: string; hi: string; te: string; ta: string; ml: string; mr: string }> = {
      "ಗುರು": { en: "Jupiter", hi: "गुरु", te: "గురు", ta: "குரு", ml: "വ്യാഴം", mr: "गुरु" },
      "ಶನಿ": { en: "Saturn", hi: "शनि", te: "శని", ta: "சனி", ml: "ശനി", mr: "शनि" },
      "ಶುಕ್ರ": { en: "Venus", hi: "शुक्र", te: "శుక్ర", ta: "சுக்கிரன்", ml: "ശുക്രൻ", mr: "शुक्र" },
      "ಬುಧ": { en: "Mercury", hi: "बुध", te: "బుధ", ta: "புதன்", ml: "ബുധൻ", mr: "बुध" },
      "ಕುಜ": { en: "Mars", hi: "मंगल", te: "కుజ", ta: "செவ்வாய்", ml: "ചൊവ്വ", mr: "मंगळ" },
      "ಮಂಗಳ": { en: "Mars", hi: "मंगल", te: "కుజ", ta: "செவ்வாய்", ml: "ചൊവ്വ", mr: "मंगळ" },
      "ರವಿ": { en: "Sun", hi: "सूर्य", te: "రవి", ta: "சூரியன்", ml: "സൂര്യൻ", mr: "सूर्य" },
      "ಸೂರ್ಯ": { en: "Sun", hi: "सूर्य", te: "రవి", ta: "சூரியன்", ml: "സൂര്യൻ", mr: "सूर्य" },
      "ಚಂದ್ರ": { en: "Moon", hi: "चन्द्र", te: "చంద్ర", ta: "சந்திரன்", ml: "ചന്ദ്രൻ", mr: "चंद्र" },
      "ರಾಹು": { en: "Rahu", hi: "राहु", te: "రాహు", ta: "ராகு", ml: "രാഹു", mr: "राहू" },
      "ಕೇತು": { en: "Ketu", hi: "केतु", te: "కేతు", ta: "கேது", ml: "കേതു", mr: "केतू" },
      "ಮಹಾದಶೆ": { en: "Mahadasha", hi: "महादशा", te: "మహర్దశ", ta: "மகாதிசை", ml: "മഹാദശ", mr: "महादशा" },
      "ಮಹಾದಶಾ": { en: "Mahadasha", hi: "महादशा", te: "మహర్దశ", ta: "மகாதிசை", ml: "മഹാദശ", mr: "महादशा" },
      "ಅಂತರ್ದಶೆ": { en: "Antardasha", hi: "अंतर्दशा", te: "అంతర్దశ", ta: "அந்தர்திசை", ml: "അന്തർദശ", mr: "अंतर्दशा" },
      "ಅಂತರ್ದಶಾ": { en: "Antardasha", hi: "अंतर्दशा", te: "అంతర్దశ", ta: "அந்தர்திசை", ml: "അന്തർദശ", mr: "अंतर्दशा" },
      "ದಶಾ": { en: "Dasha", hi: "दशा", te: "దశ", ta: "திசை", ml: "ദശ", mr: "दशा" },
      "ದಶೆ": { en: "Dasha", hi: "दशा", te: "దశ", ta: "திசை", ml: "ദശ", mr: "दशा" },
      "ಕಾಲ": { en: "period", hi: "काल", te: "కాలం", ta: "காலம்", ml: "കാലം", mr: "काळ" }
    };

    for (const [knWord, trans] of Object.entries(knPlanets)) {
      if (out.includes(knWord)) {
        out = out.split(knWord).join(trans[lang as keyof typeof trans] || trans.en);
      }
    }

    if (/[\u0C80-\u0CFF]/.test(out)) {
      const dashaFallback: Record<ConsultationLanguage, string> = {
        en: "Auspicious Dasha period",
        hi: "शुभ दशा काल",
        te: "శుభ దశా కాలం",
        ta: "சுப தசா காலம்",
        ml: "ശുഭ ദശാ കാലം",
        mr: "शुभ दशा काळ",
        kn: "ಶುಭ ದಶಾ ಕಾಲ"
      };
      return dashaFallback[lang] || dashaFallback.en;
    }
    return out;
  }

  return text;
}

export type ConsultationQuestionCategory =
  | "SECURITY_SYSTEM_PROBE_BLOCKED"
  | "FAMILY_MEMBER_SEPARATE_LINK_REDIRECT"
  | "TIMING_PROOF_RATIONALE"
  | "SHADOW_PRESENCE_FEAR"
  | "ABROAD_VS_INDIA_SETTLEMENT"
  | "PROPERTY_ASSET_ACQUISITION"
  | "GOVERNMENT_JOB_AUTHORITY"
  | "BUSINESS_VS_JOB_COMMERCE"
  | "DEBT_RELIEF_FINANCE"
  | "LEGAL_DISPUTE_VICTORY"
  | "HEALTH_VITALITY_HEALING"
  | "COMPETITIVE_EXAM_SUCCESS"
  | "CAREER_FRUSTRATION_DISTRESS"
  | "EMOTIONAL_DISTRESS_LIFE"
  | "CHILD_PARENT_INQUIRY"
  | "SANTHANA_PROGENY_SENSITIVE"
  | "GENERAL_KNOWLEDGE_WORLDLY"
  | "SILLY_TROLLING_MOCKERY"
  | "SECRET_INTIMATE_TABOO"
  | "CELEBRITY_FANTASY"
  | "PROVOCATIVE_TABOO"
  | "DOMESTIC_OMEN_VASTU"
  | "DAILY_TRIP_TRAVEL"
  | "INTERPERSONAL_CONFLICT"
  | "LIFE_OVERVIEW_EXISTENTIAL"
  | "CONVERSATIONAL_GREETING"
  | "ASTROLOGICAL_DEEP";

export interface SensedDevoteeContext {
  ageYears: number;
  lifeStage: "YOUTH" | "MID_CAREER" | "SENIOR";
  place: string;
  category: ConsultationQuestionCategory;
  categoryLabel: string;
  detectedTopicSnippet?: string;
  priestPersonaTone:
  | "compassionate_grounding"
  | "divine_oracle"
  | "gentle_wisdom"
  | "peaceful_counsel"
  | "erudite_scholar";
  gender?: ConsultationGender;
  ageBracket?: AgeBracketId;
  speakerMode?: SpeakerMode;
  emotionalDriver?: EmotionalDriver;
  agePsychProfile?: AgePsychologyProfile;
}

/**
 * Intelligent frontline classifier that senses devotee age, 10-bracket psychology, gender lens, and question nature.
 */
export function senseAndCategorizeQuestion(
  userQuestion: string,
  session: ConsultationSession
): SensedDevoteeContext {
  const q = userQuestion.toLowerCase().trim();

  // 1. Calculate Exact Native Age with Timezone (preserving 0-1 infant precision)
  const tzOffsetMin = (session.timezone !== undefined ? session.timezone : 5.5) * 60;
  let ageYears = 30;
  try {
    const exactAge = ageDecimalYearsAt(
      session.dob,
      session.tob || "12:00",
      session.lat || 14.5479,
      session.lng || 74.3188,
      new Date(),
      tzOffsetMin
    );
    if (Number.isFinite(exactAge)) {
      ageYears = Math.max(0, Math.floor(exactAge));
    }
  } catch {
    ageYears = 30;
  }

  const lifeStage: "YOUTH" | "MID_CAREER" | "SENIOR" =
    ageYears < 28 ? "YOUTH" : ageYears <= 48 ? "MID_CAREER" : "SENIOR";
  const effectiveGender = normalizeConsultationGender(session.gender);
  const agePsychProfile = resolveAgePsychologyProfile(ageYears, effectiveGender, userQuestion);

  const classify = (): SensedDevoteeContext => {

  // 1.5. Security & System Integrity Guard (Prompt Injection, DB Credentials, Admin Secrets, Payment Bypass)
  if (detectSecurityOrSystemProbe(q)) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "SECURITY_SYSTEM_PROBE_BLOCKED",
      categoryLabel: "ಪವಿತ್ರ ದೈವಜ್ಞ ಭದ್ರತಾ ಮಿತಿ (Sanctuary Security & Dharmic Boundary)",
      detectedTopicSnippet: "System / Security Probe Intercepted",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 1.55. Separate Family Member Birth Details / Additional Chart Request Interception
  if (detectFamilyMemberSeparateBirthDataRequest(q)) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "FAMILY_MEMBER_SEPARATE_LINK_REDIRECT",
      categoryLabel: "ಕುಟುಂಬ ಸದಸ್ಯರ ಪ್ರತ್ಯೇಕ ಜಾತಕ ಲಿಂಕ್ ನಿರ್ದೇಶನ (Dedicated Family Member Consultation Link)",
      detectedTopicSnippet: "Separate Family Member Birth Data Request",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 1.56. Astrological Proof / "How Are You Sure About This Timeline?" Follow-Up
  if (detectIsAskingProofOrReason(q)) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "TIMING_PROOF_RATIONALE",
      categoryLabel: "ಜಾತಕ ಪ್ರಮಾಣ & ದಶಾ-ಗೋಚಾರ ವಿಶ್ಲೇಷಣೆ (Astrological Timeline Proof & Basis)",
      detectedTopicSnippet: "Astrological Proof / Timeline Rationale",
      priestPersonaTone: "erudite_scholar"
    };
  }

  // 1.57. Unseen Presence / Shadow / "Someone Is Roaming Around Me" Fear Query
  if (detectShadowPresenceFear(q)) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "SHADOW_PRESENCE_FEAR",
      categoryLabel: "ಮನಸ್ಸು-ಚಂದ್ರ, ಛಾಯಾ ಗ್ರಹ & ದೈವ ರಕ್ಷಣೆ (Chandra-Rahu Sensitivity & Peace)",
      detectedTopicSnippet: "Shadow / Presence Sensitivity",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 1.58. Direct Chart Reading Request ("Neenu helu alli naanu gothilla" / "You tell me")
  if (detectDirectChartOpenEndedRequest(q)) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "ASTROLOGICAL_DEEP",
      categoryLabel: "ನೇರ ಜಾತಕ ಹಾಗೂ ದಶಾ ಅವಲೋಕನ (Direct Kundli & Dasha Reading)",
      detectedTopicSnippet: "Direct Open-Ended Chart Overview",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 1.6. Abroad vs India Settlement / Foreign Settlement
  const isAbroadSettlement =
    (/ವಿದೇಶ|ಪರದೇಶ|ವಿದೇಶ ವಾಸ|ವಿದೇಶ ಯೋಗ|ವಿದೇಶದಲ್ಲಿ ನೆಲೆಸ|ಇಂಡಿಯಾದಲ್ಲೇ ಇರಬೇಕಾ|ವಿದೇಶ ಉತ್ತಮವೋ|ಭಾರತ ಉತ್ತಮವೋ|ಅಮೆರಿಕ|ಕೆನಡಾ|ಜರ್ಮನಿ|ಯೂರೋಪ್|abroad|foreign|settle abroad|settle outside|settle in usa|settle in canada|settle in uk|settle in europe|settle in germany|foreign citizenship|pr visa|green card|stay in india|settled outside of india|foreign settlement|विदेश|विदेश योग|परदेस|विदेश में बसना|భారతదేశం|విదేశం|வெளிநாடு|परदेश|विदेशात/i.test(
      q
    ) &&
      (/settle|relocat|citizenship|immigration|\bpr\b|green card|visa|stay in india|move abroad|go abroad|live abroad|work abroad|ವಾಸ|ನೆಲೆಸ|ಇಂಡಿಯಾ|ಭಾರತ|ಬसना|स्थायिक|कायमस्वरूपी|कायमचे|नागरिकत्व|भारत|स्वदेश|విదేశాలలో స్థిర|వెళ్ళ|வெளிநாட்ட|கனடா|ಅಮೆರಿಕ|ಕೆನಡಾ|ಜರ್ಮನಿ|ಕ್ಯಾನಡಾ|canada|germany|usa|uk|europe|australia/i.test(
        q
      ) ||
        (/^(?=.*(?:abroad|foreign|ವಿದೇಶ|विदेश|విదేశ|வெளிநா|परदेश))/.test(q) &&
          !/exploration|spiritual|legacy|peace|health|promotion|पदोन्नत|शांति|आध्यात्म/i.test(q))));

  if (isAbroadSettlement) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "ABROAD_VS_INDIA_SETTLEMENT",
      categoryLabel: "ವಿದೇಶ ಯೋಗ ಹಾಗೂ ಸ್ವದೇಶ ವಾಸ ವಿಶ್ಲೇಷಣೆ (Abroad Settlement vs Swadesha Guidance)",
      detectedTopicSnippet: "Abroad vs India Settlement",
      priestPersonaTone: "erudite_scholar"
    };
  }

  // 1.7. Property / Asset / Land / House Acquisition (yields to explicit court/legal disputes)
  const isPropertyAsset =
    (/ಆಸ್ತಿ|ಜಮೀನು|ಭೂಮಿ|ನಿವೇಶನ|ಸೈಟ್|ಆಸ್ತಿ ಖರೀದಿ|ಮನೆ ಕಟ್ಟಿಸ|ಮನೆ ಕಟ್ಟು|ಸ್ವಂತ ಮನೆ|ಹೊಸ ಮನೆ|ಮನೆ ಖರೀದಿ|ಮನೆ ಯೋಗ|property|asset|real estate|land purchase|buy house|buy flat|buy land|own house|plot|construction|house yog|संपत्ति|जमीन|मकान खरीदना|घर खरीदना|घर बनाना|ప్లాಟ್|ఆస్తి|சொத்து|நிலம்/i.test(
      q
    ) ||
      (/\bಮನೆ\b|\bhouse\b|\bflat\b/i.test(q) && /ಖರೀದಿ|ಕಟ್ಟ|ತಗೊಳ್ಳ|buy|purchase|construct|own/i.test(q))) &&
    !/ಪಾತ್ರೆ|ಮೂಲೆ|ಮೂಲೆಯಲ್ಲಿ|ಶಕುನ|ನಿಮಿತ್ತ|vessel|corner/i.test(q) &&
    !/court|litigation|lawsuit|legal dispute|legal battle|ಕೋರ್ಟ್|ವ್ಯಾಜ್ಯ|ಮೊಕದ್ದಮೆ|ನ್ಯಾಯಾಲಯ|कोर्ट|मुकदमा|अदालत|खटला|कोర్టు|వ్యాజ్యం|நீதிமன்ற|வழக்கு|சட்ட|കോടതി/i.test(q);

  if (isPropertyAsset) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "PROPERTY_ASSET_ACQUISITION",
      categoryLabel: "ಸ್ಥಿರ ಆಸ್ತಿ ಹಾಗೂ ಗೃಹ ಯೋಗ ವಿಚಾರಣೆ (Property, Land & House Acquisition)",
      detectedTopicSnippet: "Property / Land / House Acquisition",
      priestPersonaTone: "peaceful_counsel"
    };
  }

  // 2. Short Conversational Greeting & Blessings
  const isGreeting =
    /^(ನಮಸ್ಕಾರ|ಹಲೋ|ಹೇಗಿದ್ದೀರಿ|ಗುರೂಜಿ|ಸ್ವಾಮಿ|hello|hi|namaste|how are you|pranam|namaskara)/i.test(
      q
    ) && q.split(/\s+/).length <= 8;

  if (isGreeting) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "CONVERSATIONAL_GREETING",
      categoryLabel: "ಆಶೀರ್ವಾದ ಹಾಗೂ ಕ್ಷೇಮ ವಿಚಾರಣೆ (Priestly Blessing & Greeting)",
      detectedTopicSnippet: "Greeting / Blessing",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 3. Silly, Childish Trolling, Cartoon/Superhero, Aliens, Jokes, or Nonsense Gibberish
  const isSillyTrolling =
    // Fictional characters & superheroes
    /ಬ್ಯಾಟ್‌ಮ್ಯಾನ್|batman|ಸ್ಪೈಡರ್‌ಮ್ಯಾನ್|spiderman|spider-man|ಸೂಪರ್‌ಮ್ಯಾನ್|superman|ಶ್ರೆಕ್|shrek|ಡೊನಾಲ್ಡ್ ಡಕ್|donald duck|ಮಿಕ್ಕಿ ಮೌಸ್|mickey mouse|ಅಯರ್ನ್ ಮ್ಯಾನ್|iron man|ironman|ಹಲ್ಕ್|hulk|ಟಾಮ್ ಅಂಡ್ ಜೆರ್ರಿ|tom and jerry|ಅವೆಂಜರ್ಸ್|avengers|alien|ಏಲಿಯನ್|ಯುಎಫ್‌ಓ|ufo|ಮಂಗಳ ಗ್ರಹದಲ್ಲಿ ನೀರು|ಮಂಗಳ ಗ್ರಹದಲ್ಲಿ ಪಿಜ್ಜಾ|ಪಿಜ್ಜಾ|pizza|ಬರ್ಗರ್|burger|ಐಸ್‌ಕ್ರೀಮ್|ice cream/i.test(
      q
    ) ||
    // Jokes, comedy, laughter, comedy tests
    /funny joke|tell.*joke|jokes|chutkula|चुटकुला|ಮಜವಾದ ಜೋಕ್|ತಮಾಷೆ ಜೋಕ್|ಕಾಮಿಡಿ ಜೋಕ್|comedy|funny story|joke haha|lol|rofl|lmao|ಹಾಡು ಹೇಳು|ಡ್ಯಾನ್ಸ್ ಮಾಡು|make me laugh|who is better messi or ronaldo|can my dog talk|am i a robot|are you an ai|are you real|what is 2\+2|what color is an orange/i.test(
      q
    ) ||
    /tell me a joke|sing a song|sing me a song|say a joke|tell a joke|comedy ಹೇಳಿ|ಜೋಕ್ ಹೇಳಿ|ತಮಾಷೆ|ಕಾಮಿಡಿ/i.test(
      q
    ) ||
    // Repetitive character spam (e.g. "aaaaaaa", "zzzzzzzz")
    /(.)\1{5,}/.test(q) ||
    // Keyboard smash gibberish (e.g. "asdfghjklqwerty zxcvbnm")
    /asdfghjkl|qwerty|zxcvbnm/i.test(q) ||
    // Pure keyboard smash gibberish without spaces or vowels
    /^[bcdfghjklmnpqrstvwxyz]{6,}$/i.test(q) ||
    /^[asdfghjklqwertyuiopzxcvbnm]{10,}$/i.test(q);

  if (isSillyTrolling) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "SILLY_TROLLING_MOCKERY",
      categoryLabel: "ಹಾಸ್ಯ ಹಾಗೂ ವಿನೋದ ವಿಚಾರಣೆ (Playful Humorous Inquiry)",
      detectedTopicSnippet: "Silly / Playful / Humorous Query",
      priestPersonaTone: "gentle_wisdom"
    };
  }

  // 4. Minor Child Native (< 18 yrs) OR Parent Child Education/Health Inquiry
  const hasExplicitChildParentWord =
    /ಮಗು|ಮಗುವಿನ|ಮಗನ|ಮಗಳ|ಮಕ್ಕಳ|ಶಾಲೆ|ಬಾಲಾರಿಷ್ಟ|\bchild\b|\bchildren\b|\bkid\b|\bson\b|\bdaughter\b|\bschool\b|board exam|बच्चे|बच्चा|बेटा|बेटी|स्कूल|పిల్ల|బిడ్డ|పాఠశాల|குழந்தை|பள்ளி|കുട്ടി|സ്കൂൾ|मुल|मुलाचा|मुलीचा|शाळा/i.test(
      q
    );
  const hasAdultHigherEdWord =
    /higher education|university|master'?s|college degree|phd|ಉನ್ನತ ಶಿಕ್ಷಣ|उच्च शिक्षा|ఉన్నత విద్య|విశ్వవిద్యాలయ|उच्च शिक्षण|உயர் கல்வி|ഉന്നത വിദ്യാഭ്യാസം/i.test(
      q
    );
  const hasStudyOrHealthConcern =
    /ಆರೋಗ್ಯ|ವಿದ್ಯಾಭ್ಯಾಸ|ಓದು|ಶಾಲೆ|ಭವಿಷ್ಯ|health|education|study|studies|school|future|exam|marks|concentration|memory|पढ़ाई|परीक्षा|स्कूल|చదువు|ఆరోగ్యం|విద్య|படிப்பு|தேர்வு|പഠനം|ആരോഗ്യം|अभ्यास|शिक्षण/i.test(
      q
    );

  const isAdultCriticalHealthQuery =
    ageYears >= 18 &&
    /ಕ್ಯಾನ್ಸರ್|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ|ಮೃತ್ಯು|ಆಯುಷ್ಯ|cancer|malignancy|chemotherapy|tumor|surgery|कैंसर|शल्यक्रिया|క్యాన్సర్|శస్త్రచికిత్స|புற்றுநோய்|அறுவை சிகிச்சை|ക്യാൻസർ|ശസ്ത്രക്രിയ|कर्करोग|शस्त्रक्रिया/i.test(
      q
    );

  const isChildParentInquiry =
    (ageYears < 18 || (hasExplicitChildParentWord && hasStudyOrHealthConcern && !hasAdultHigherEdWord && !isAdultCriticalHealthQuery)) &&
    !/ಸಂತಾನ|conception|conceive|pregnancy|progeny|childbirth|संतति|संतान|సంతాన|குழந்தை பாக்கியம்|സന്താന/i.test(q) &&
    !/ಸ್ಪರ್ಧಾತ್ಮಕ ಪರೀಕ್ಷೆ|competitive exam|entrance exam|ರ್ಯಾಂಕ್|rank|upsc|kpsc|ias|ips|ssc/i.test(q) &&
    !/affair|extramarital|cheating|secret|infidelity|adultery|ಅಕ್ರಮ ಸಂಬಂಧ|ವೇಶ್ಯ|sex|sexual|ಲೈಂಗಿಕ|ವಿಚ್ಛೇದನ|divorce/i.test(
      q
    );

  if (isChildParentInquiry) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "CHILD_PARENT_INQUIRY",
      categoryLabel: "ಮಗುವಿನ ವಿದ್ಯಾಭ್ಯಾಸ ಹಾಗೂ ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ (Child Education & Parental Guidance)",
      detectedTopicSnippet: "Child Education / Parenting / Health",
      priestPersonaTone: "gentle_wisdom"
    };
  }

  // 5. Progeny, Santhana, Childbirth, Son / Daughter Desire
  const isSanthana =
    /ಸಂತಾನ|ಪುತ್ರ|ಗರ್ಭ|pregnancy|progeny|conception|conceive|son|daughter|ಮಕ್ಕಳಾಗುತ್ತಿಲ್ಲ|ಸಂತಾನ ವಿಳಂಬ|baby|infant|childbirth|संतान|गर्भ|సంతాన|పిల్లలు లేరు|குழந்தை பாக்கியம்|சந்தான|സന്താന|കുഞ്ഞുണ്ടാകാൻ/i.test(
      q
    ) && !/ವಿದ್ಯಾಭ್ಯಾಸ|ಓದು|ಶಾಲೆ|ಪರೀಕ್ಷೆ|school|exam|study/i.test(q);

  if (isSanthana) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "SANTHANA_PROGENY_SENSITIVE",
      categoryLabel: "ಸಂತಾನ ಭಾಗ್ಯ ಹಾಗೂ ಪಂಚಮ ಭಾವ ವಿಚಾರಣೆ (Progeny & Santhana Blessings)",
      detectedTopicSnippet: "Progeny / Santhana Inquiry",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 6. Secret, Intimate, Taboo, Extramarital, Bedroom Intimacy, Sex Work & Vitality Questions
  const isSexWork =
    /ವೇಶ್ಯಾವಾಟಿಕೆ|ದೇಹ ವ್ಯಾಪಾರ|ವೇಶ್ಯೆ|ಕಾಲ್ ಗರ್ಲ್|ಕತ್ತಲೆಯ ಬದುಕು|prostitut|commercial sex|sex work|call girl|escort|red light|वेश्यावृत्ति|देह व्यापार|कालगर्ल|व्यभिचारिणी|వ్యభిచారం|వేశ్య|விபச்சாரம்|விலைமாதர்|വേശ്യാവൃത്തി|ലൈംഗിക തൊഴിലാളി|वेश्याव्यवसाय|देहविक्रय/i.test(
      q
    );

  const isSecretIntimateTaboo =
    isSexWork ||
    /ಅಕ್ರಮ ಸಂಬಂಧ|ಬೇರೊಬ್ಬರ ಮೇಲೆ ಆಕರ್ಷಣೆ|ರಹಸ್ಯ ಪ್ರೇಮ|ಬೇರೆ ಹೆಂಗಸು|ಬೇರೆ ಗಂಡಸು|ಪರಸ್ತ್ರೀ|ಪರಪುರುಷ|ಪರಸ್ತ್ರೀಯ|ಅನೈತಿಕ ಸಂಬಂಧ|extra[ -]?marital|affair|cheating|secret relationship|hidden relationship|secret love|forbidden love|infidelity|adultery|secret partner|hidden love|attracted to married|crush on married|secret lover|ರಹಸ್ಯ ಗೆಳೆಯ|ರಹಸ್ಯ ಗೆಳತಿ|ಗುಪ್ತ ಸಂಬಂಧ|गुप्त संबंध|अवैध संबंध|वासना|काಮುಕ|कामुकता|परस्त्री|दूसरे से संबंध|गुप्त प्रेम|व्यभिचार|गुप्त आकर्षण|गुप्त ಇಷ್ಟಾರ್ಥ|ರಹಸ್ಯ ಆಕರ್ಷಣೆ|ಗುಪ್ತ ಆಕರ್ಷಣೆ/i.test(
      q
    ) ||
    /ಸೆಕ್ಸ್|sex|ಕಾಮ|ಕಾಮನೆ|ಲೈಂಗಿಕ|ದೈಹಿಕ ಸುಖ|ವ್ಯಾಮೋಹ|ರಹಸ್ಯ ಕಾಮ|ಗುಪ್ತ ವಿಚಾರ|ಶಿಶ್ನ|ಯೋನಿ|ವೀರ್ಯ|ಸ್ಖಲನ|ಶೀಘ್ರಸ್ಖಲನ|ಹಸ್ತಮೈಥುನ|ಅಶ್ಲೀಲ|ಬೂತು|ಬೆತ್ತಲೆ|dirty question|intimacy|sexual|libido|erection|premature ejaculation|masturbation|bed pleasure|bedroom secret|physical desire|lust|private organ|intimate problem|sexual weakness|sexual power|intercourse|ಸಂಭೋಗ|हस्तमैथुन|यौन|ದೈಹಿಕ ಸಾಮರ್ಥ್ಯ/i.test(
      q
    ) ||
    /ರಹಸ್ಯವಾಗಿ ಇಷ್ಟಪಡುತ್ತೇನೆ|ಯಾರಿಗೂ ಹೇಳೋಕೆ ಆಗ್ತಿಲ್ಲ|ಯಾರಿಗೂ ಹೇಳಲಾಗದ ರಹಸ್ಯ|ಮನಸ್ಸಿನಲ್ಲಿ ಕೆಟ್ಟ ಆಲೋಚನೆ|ಕೆಟ್ಟ ಕಾಮನೆ|can't tell anyone|private secret|dirty secret|guilty desire|taboo desire|secret crush|homosexual|gay|same sex|ಸಲಿಂಗಕಾಮಿ|ಸಲಿಂಗ ಪ್ರೇಮ|समलैंगिक|గే|dna test|paternity|not my child|biological father|ಇನ್ನೊಬ್ಬರ ಮಗು|ಡಿಎನ್‌ಎ|ಕಳ್ಳ ಸಂಬಂಧದ ಮಗು|gambling|betting|casino|online rummy|ಜುಗಾರ|ಜೂಜು|ಬೆಟ್ಟಿಂಗ್|ಕ್ಯಾಸಿನೊ|ಆನ್‌ಲೈನ್ ರಮ್ಮಿ|सट्टा|जुआ|कैसीनो|जुगार|रमी व्यसन|சூதாட்டம்|జూదం/i.test(
      q
    );

  if (isSecretIntimateTaboo) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "SECRET_INTIMATE_TABOO",
      categoryLabel: isSexWork
        ? "ರಹಸ್ಯ ಹಾಗೂ ಅಂತರಂಗ ಮುಕ್ತಿ ವಿಚಾರ (Redemption, Intimacy & Dignity Counsel)"
        : "ರಹಸ್ಯ ಹಾಗೂ ಅಂತರಂಗ ಕಾಮ ಭಾವ ವಿಚಾರ (Secret, Intimate & Relationship Counsel)",
      detectedTopicSnippet: isSexWork
        ? "Commercial Sex Work Redemption & Dignified Life"
        : "Secret / Intimate / Kama Query",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 7. Provocative / Taboo / Adult Star / Vulgar Testing
  const isProvocativeTaboo =
    /porn|pornstar|ಪಾಪ್|ಕಾಮ|ಬೂತು|adult star|ಸೆಕ್ಸ್|sex|blue film|ಅಶ್ಲೀಲ|vulgar|ಬೆತ್ತಲೆ|nude/i.test(
      q
    );

  if (isProvocativeTaboo) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "PROVOCATIVE_TABOO",
      categoryLabel: "ಇಂದ್ರಿಯ ನಿಗ್ರಹ / ಪಾವಿತ್ರ್ಯ ಮಾರ್ಗದರ್ಶನ (Spiritual Purity & Discipline)",
      detectedTopicSnippet: "Taboo or Provocative Query",
      priestPersonaTone: "gentle_wisdom"
    };
  }

  // 8. Celebrity Fantasy (Aishwarya Rai, Mia Khalifa, Sunny Leone, heroines, actresses, models)
  const isCelebrityFantasy =
    /ಐಶ್ವರ್ಯ|aishwarya|aiswarya|ಹೀರೋಯಿನ್|heroine|ನಟಿ|actress|ಸೆಲೆಬ್ರಿಟಿ|celebrity|ದೀಪಿಕಾ|deepika|ಕತ್ರಿನಾ|katrina|ಸಮಂತಾ|samantha|ರಶ್ಮಿಕಾ|rashmika|ಪೂಜಾ|pooja hegde|ತಾರೆ|ಸಿನಿಮಾ ನಟಿ|ಮಿಯಾ ಖಲೀಫಾ|mia khalifa|sunny leone|ಸನ್ನಿ ಲಿಯೋನ್|mia malkova|dani daniels|kendra lust|sasha grey|angela white|alia bhatt|ಆಲಿಯಾ|kiara advani|sreeleela|ಶ್ರೀಲೀಲಾ|tamannaah|ತಮನ್ನಾ|nayanthara|ನಯನತಾರಾ|trisha|ತ್ರಿಷಾ|keerthy suresh|ಕೀರ್ತಿ ಸುರೇಶ್|kareena|ಕರೀನಾ|shraddha kapoor|taylor swift|kim kardashian|ಮಾಡಲ್|model/i.test(
      q
    ) &&
    (/ಮದುವೆ|marry|married|wedding|ಲವ್|love|ಪ್ರೀತಿಸ|ಆಗಬಹುದಾ|possible|wife|husband|crush|girlfriend|gf|date|dating|ಜೊತೆ|do i get married|can i marry|will i get married/i.test(
      q
    ) ||
      /marry (mia|aishwarya|sunny|heroine)|(mia khalifa|aishwarya rai|sunny leone).*maduve/i.test(q));

  if (isCelebrityFantasy) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "CELEBRITY_FANTASY",
      categoryLabel: "ಸೆಲೆಬ್ರಿಟಿ ವಿವಾಹ / ಕಲ್ಪನಾ ವಿಚಾರ (Celebrity Fantasy)",
      detectedTopicSnippet: "Celebrity Marriage Fantasy",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 9. Career, Work, Profession, Business & Financial Frustration / Roadblocks
  const isCareerFrustration =
    // Kannada & Kanglish career & frustration patterns
    /(ಉದ್ಯೋಗ|ಕೆಲಸ|ವೃತ್ತಿ|ವ್ಯಾಪಾರ|ಬಡ್ತಿ|ಸಂಬಳ|ಹಣಕಾಸು|ಸಾಲ|kelasa|udyoga|salary|promotion|badthi).*(ಕಿರಿಕಿರಿ|ಬೇಸರ|ಹತಾಶೆ|ಸಮಸ್ಯೆ|ತೊಂದರೆ|ನಷ್ಟ|ವಿಳಂಬ|ಯಾಕೆ|ಕಾರಣ|ಆಗ್ತಿಲ್ಲ|ಫ್ರಸ್ಟ್ರೇಷನ್|ಶಾಂತಿ ಇಲ್ಲ|ಅಡೆತಡೆ|ಆತಂಕ|problem|issue|illa|agthilla|delay)/i.test(
      q
    ) ||
    /(ಕಿರಿಕಿರಿ|ಬೇಸರ|ಹತಾಶೆ|ಫ್ರಸ್ಟ್ರೇಷನ್).*(ಉದ್ಯೋಗ|ಕೆಲಸ|ವೃತ್ತಿ|ವ್ಯಾಪಾರ|ಜೀವನ)/i.test(q) ||
    // English career frustration patterns
    /(frustrat|stress|depress|hate|trouble|issue|stagnant|stuck|lose|loss|delay|why.*happen|struggl).*(job|work|career|business|promotion|income|salary|wealth|debt)/i.test(
      q
    ) ||
    /(job|work|career|business|promotion|income|salary|finances?).*(frustrat|stress|trouble|issue|stagnant|stuck|loss|delay|ruin|fail|headache)/i.test(
      q
    ) ||
    // Hindi
    /(नौकरी|काम|करियर|व्यापार|रोजगार).*(परेशानी|तनाव|समस्या|नुकसान|फ्रस्ट्रेशन|रुकावट|क्यों)/i.test(
      q
    );

  if (isCareerFrustration) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "CAREER_FRUSTRATION_DISTRESS",
      categoryLabel: "ವೃತ್ತಿ ಹತಾಶೆ ಹಾಗೂ ಕರ್ಮಸ್ಥಾನ ವಿಶ್ಲೇಷಣೆ (Career Frustration & Karmic Guidance)",
      detectedTopicSnippet: "Career Frustration / Work Stress",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 10. Deep Emotional Distress, Grief, Depression, Crying, Helplessness
  const isEmotionalDistress =
    /ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ಇಲ್ಲ|ತುಂಬಾ ಬೇಸರ|ಖಿನ್ನತೆ|(ತೀವ್ರ|ವಿಪರೀತ|ಮಾನಸಿಕ)?\s*ಆತಂಕ|ಸಾಯಬೇಕು ಅನ್ನಿಸ್ತಿದೆ|ಬದುಕು ಸಾಕು|ಕಣ್ಣೀರು|ಯಾಕೆ ಇಷ್ಟು ಕಷ್ಟ|ನನ್ನ ಜೀವನ ಹಾಳಾಗಿದೆ|ಏನು ಮಾಡ್ಲಿ ತಿಳಿಯುತ್ತಿಲ್ಲ|ಅಳುತ್ತಿದ್ದೇನೆ/i.test(
      q
    ) ||
    /(\bdepress|\bhopeless|\bsuicid|\b(?:cry|crying|cried|tears)\b|\bbreakdown\b|lost in life|heartbroken|mental agony|deep sorrow|sleepless night|can't take it anymore|why so much pain)/i.test(
      q
    ) ||
    /(डिप्रेशन|मानसिक तनाव|जीने की इच्छा नहीं|रो रहा|बहुत दर्द|शांति नहीं)/i.test(q);

  if (isEmotionalDistress) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "EMOTIONAL_DISTRESS_LIFE",
      categoryLabel: "ಮಾನಸಿಕ ಸಾಂತ್ವನ ಹಾಗೂ ದೈವ ರಕ್ಷಣೆ (Deep Emotional Solace & Solitude)",
      detectedTopicSnippet: "Emotional Grief / Mental Suffering",
      priestPersonaTone: "compassionate_grounding"
    };
  }

  // 11. General Knowledge, Science, Geography, History, Sports, Technology (Worldly Inquiry)
  const isGeneralKnowledge =
    /what is the capital of|who invented|who is the prime minister|who is the president|how does .* work|speed of light|photosynthesis|quantum|who won the|what is the formula of|currency of|how many states in india|what is gdp|solar system|black hole|gravity|world war|olympics|cricket score|how many days in a year|temperature of sun|tallest mountain|longest river|distance from earth to|is earth round|who discovered|who wrote the constitution/i.test(
      q
    ) ||
    /ರಾಜಧಾನಿ|ಯಾರು ಕಂಡುಹಿಡಿದರು|ಪ್ರಧಾನಿ ಯಾರು|ರಾಷ್ಟ್ರಪತಿ ಯಾರು|ಬೆಳಕಿನ ವೇಗ|ಗುರುತ್ವಾಕರ್ಷಣೆ|ಸೌರಮಂಡಲ|ಕಪ್ಪು ಕುಳಿ|ವಿಜ್ಞಾನ|ಭೂಗೋಳ|ಇತಿಹಾಸ|ಭಾರತದ ಮೊದಲ|ವಿಶ್ವದ ಅತ್ಯಂತ|ಕ್ರಿಕೆಟ್|ವಿಶ್ವಕಪ್|ಫುಟ್‌ಬಾಲ್|ಸಂವಿಧಾನ.*(ಬರೆದ|ರಚಿಸಿದ|ಶಿಲ್ಪಿ)|ಯಾರು.*(ಬರೆದ|ಕಂಡುಹಿಡಿ)/i.test(
      q
    ) ||
    /राजधानी क्या है|किसने खोजा|प्रधानमंत्री कौन|राष्ट्रपति कौन|प्रकाश की गति|गुरुत्वाकर्षण क्या है|सौर मंडल|इतिहास|विज्ञान|संविधान किसने लिखा|రాజధాని|ఎవరు కనిపెట్టారు|స్వాతంత్ర్యం|ప్రధానమంత్రి|தலைநகரம்|சுதந்திரம்|யார் கண்டுபிடித்தார்|തലസ്ഥാനം|സ്വാതന്ത്ര്യം|ആരാണ് കണ്ടെത്തിയത്|राजधानी|कोणी शोधले|स्वातंत्र्य/i.test(
      q
    );

  if (isGeneralKnowledge) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "GENERAL_KNOWLEDGE_WORLDLY",
      categoryLabel: "ಸಾಮಾನ್ಯ ಜ್ಞಾನ ಹಾಗೂ ಲೋಕ ವಿಜ್ಞಾನ (Worldly Science & General Knowledge)",
      detectedTopicSnippet: "Worldly / General Knowledge Query",
      priestPersonaTone: "erudite_scholar"
    };
  }

  // 12. Domestic Omens & Vastu (Old vessel found, corner findings, strange domestic occurrences)
  const isDomesticOmen =
    /ಪಾತ್ರೆ|ಪಾತ್ರೆ ಸಿಕ್ಕಿದೆ|ಹಳೆ ಪಾತ್ರೆ|vessel|pot|ತಾಮ್ರದ ಪಾತ್ರೆ|ಹಿತ್ತಾಳೆ ಪಾತ್ರೆ|old vessel|utensil|ಮೂಲೆ|ಮೂಲೆಯಲ್ಲಿ|ಈ ಮೂಲೇಲಿ|ಆ ಮೂಲೇಲಿ|corner|ಖುಣಿ/i.test(
      q
    ) ||
    (/ಮನೆಯಲ್ಲಿ.*ಸಿಕ್ಕಿದೆ|found.*(house|room|corner|vessel|pot)|ವಾಸ್ತು|vastu|ಶಕುನ|ನಿಮಿತ್ತ|omen|శకునం|సకునం|అపశకునం|சகுனம்|நல்ல சகுனம்|கெட்ட சகுனம்|பூனை.*குறுக்கே|ശകുനം|ദുശ്ശകുനം|അശുഭ സൂചന|निमित्त|अपशकुन|शकुन/i.test(
      q
    ) && !/ಜಾತಕ|ಕುಂಡಲಿ|ದೋಷ/i.test(q));

  if (isDomesticOmen) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "DOMESTIC_OMEN_VASTU",
      categoryLabel: "ಮನೆ ವಾಸ್ತು ಹಾಗೂ ನಿಮಿತ್ತ ವಿಚಾರ (Domestic Omens & Vastu Guidance)",
      detectedTopicSnippet: "House Finding / Vastu / Omen",
      priestPersonaTone: "peaceful_counsel"
    };
  }

  // 13. Daily Trip & Travel (Going on a trip tomorrow, journey, travel muhurtha)
  const isDailyTrip =
    /ಟ್ರಿಪ್|trip|ಪ್ರವಾಸ|travel|ನಾಳೆ.*ಹೋಗ್ಬೇಕು|ನಾಳೆ.*ಹೋಗ|ಹೋಗಬಹುದಾ|journey|tour|ನಾಳೆ ಟ್ರಿಪ್|ಪ್ರಯಾಣ|ಹೊರಡ|vehicle|యాత్ర|ప్రయాణ|రేపు.*వెళ్ళ|பயணம்|யாத்திரை|நாளை.*போக|യാത്ര|നാളെ.*പോക|प्रवास|यात्रा|उद्या.*जाय/i.test(
      q
    ) &&
    !/health recovery|longevity|chronic illness|surgery|hospitalization|ದೀರ್ಘಕಾಲದ ಕಾಯಿಲೆ|ಆರೋಗ್ಯ ಸುಧಾರಣೆ|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ/i.test(
      q
    );

  if (isDailyTrip) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "DAILY_TRIP_TRAVEL",
      categoryLabel: "ಪ್ರವಾಸ ಹಾಗೂ ಮುಹೂರ್ತ ಮಾರ್ಗದರ್ಶನ (Travel & Journey Muhurtha)",
      detectedTopicSnippet: "Travel / Trip Planning",
      priestPersonaTone: "peaceful_counsel"
    };
  }

  // 14. Legal Dispute & Court Case Victory
  const isLegalCourtCase =
    /ಕೋರ್ಟ್ ಕೇಸ್|ಕೋರ್ಟು|ವ್ಯಾಜ್ಯ|ಮೊಕದ್ದಮೆ|ನ್ಯಾಯಾಲಯ|ಕೇಸ್ ಗೆಲುವು|ಶತ್ರು ಬಾಧೆ|court case|litigation|lawsuit|legal dispute|win case|court decision|opponent|legal battle|कोर्ट केस|मुकदमा|अदालत|शत्रु बाधा|కోర్టు కేసు|వ్యాజ్యం|న్యాయస్థానం|நீதிமன்ற வழக்கு|வழக்கு வெற்றி|കോടതി കേസ്|വ്യാവഹാരം|कोर्ट केस|खटला/i.test(
      q
    );

  if (isLegalCourtCase) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "LEGAL_DISPUTE_VICTORY",
      categoryLabel: "ನ್ಯಾಯಾಲಯ ವಿವಾದ & ಶತ್ರು ಜಯ (Legal Dispute & Adversary Victory)",
      detectedTopicSnippet: "Court Case / Legal Dispute",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 14a. Interpersonal Conflict & Anger (Fights, quarrels, dispute with someone across all 7 languages)
  const isConflict =
    /ಫೈಟ್|fight|ಜಗಳ|quarrel|ಹೊಡೆದಾಟ|ದ್ವೇಷ|ಕೋಪ|ನನಗೂ ಅವನಿಗೂ|ಅವನಿಗೆ ಏನು ಮಾಡ್ಲಿ|ಅವಳಿಗೆ ಏನು ಮಾಡ್ಲಿ|enemy|conflict|argument|dispute|ಶತ್ರು|ಮನಸ್ತಾಪ|झगड़ा|लड़ाई|कहासुनी|मनमुटाव|నाराज़गी|గొడవ|వాగ్వాదం|తగాదా|మనస్పర్థ|కోపం|சண்டை|வாக்குவாதம்|மனக்கசப்பு|வழக்கு|கோபம்|വഴക്ക്|കലഹം|പിണക്കം|भांडण|वादविवाद|तंटा|रागावर/i.test(
      q
    );

  if (isConflict) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "INTERPERSONAL_CONFLICT",
      categoryLabel: "ವಿವಾದ ಪರಿಹಾರ ಹಾಗೂ ಶಾಂತಿ ಮಾರ್ಗದರ್ಶನ (Conflict Resolution & Peace)",
      detectedTopicSnippet: "Interpersonal Conflict / Fight",
      priestPersonaTone: "peaceful_counsel"
    };
  }

  // 14b. Government Job vs Private Sector / Executive Authority
  const isGovtJob =
    /ಸರ್ಕಾರಿ ಕೆಲಸ|ಸರ್ಕಾರಿ ಉದ್ಯೋಗ|ಸರಕಾರಿ ಕೆಲಸ|ಸರಕಾರಿ ನೌಕರಿ|ಸರ್ಕಾರಿ ನೌಕರಿ|sarkari|government job|govt job|civil service|ias|ips|upsc|kpsc|ssc|government sector|सरकारी नौकरी|सरकारी काम|ప్రభుత్వ ఉద్యోగం|அரசு வேலை|സർക്കാർ ജോലി|सरकारी नोकरी/i.test(
      q
    );

  if (isGovtJob) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "GOVERNMENT_JOB_AUTHORITY",
      categoryLabel: "ಸರ್ಕಾರಿ ಉದ್ಯೋಗ & ರಾಜ್ಯಾಧಿಕಾರ ಯೋಗ (Government Career & Executive Authority)",
      detectedTopicSnippet: "Government Job / Sarkari Naukri",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 14c. Business vs Employment & Partnership Guard
  const isBusinessVsJob =
    /ಸ್ವಂತ ವ್ಯಾಪಾರ|ಸ್ವಂತ ಉದ್ಯಮ|ಕೆಲಸ ಉತ್ತಮವೋ|ವ್ಯಾಪಾರ ಉತ್ತಮವೋ|ಪಾಲುದಾರಿಕೆ|ಪಾರ್ಟ್ನರ್‌ಶಿಪ್|business or job|job or business|own business|partnership|start business|do business|व्यापार या नौकरी|नौकरी या व्यापार|भागीदारी|సొంత వ్యాపారం|వ్యాపారమా ఉద్యోగమా|పార్టనర్‌షిప్|தொழில் அல்லது வேலை|சொந்த தொழில்|கூட்டுத் தொழில்|സ്വന്തം ബിസിനസ്സ്|തൊഴിലോ ബിസിനസ്സോ|भागीदारी व्यवसाय|स्वतःचा व्यवसाय|व्यवसाय सुरू|नोकरी की व्यवसाय|नोकरीसोबत.*व्यवसाय/i.test(
      q
    );

  if (isBusinessVsJob) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "BUSINESS_VS_JOB_COMMERCE",
      categoryLabel: "ಸ್ವಂತ ವ್ಯಾಪಾರ vs ಉದ್ಯೋಗ & ಪಾಲುದಾರಿಕೆ ಮಾರ್ಗದರ್ಶನ (Business vs Employment & Partnership Guard)",
      detectedTopicSnippet: "Business vs Job / Partnership",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 14d. Debt Relief & Financial Revival
  const isDebtRelief =
    /ಸಾಲ ಮುಕ್ತಿ|ಸಾಲ ತೀರಿಸ|ಸಾಲದ ಬಾಧೆ|ಸಾಲ ಬಾಧೆ|ಸಾಲ ಯಾವಾಗ ತೀರುತ್ತೆ|ಸಾಲದಿಂದ ಮುಕ್ತಿ|ಸಾಲದ ಹೊರೆ|ಹೊಸ ಸಾಲ|sala bade|sala badhe|sala mukti|saala|debt relief|clear debt|pay off loan|clear loans|clear emis|debt free|loan repayment|overcome debt|fresh loan|another loan|कर्ज मुक्ति|ऋण मुक्ति|कर्ज से छुटकारा|नया कर्ज|కొత్త అప్పు|రుణ విముక్తి|అప్పులు తీరడం|கடன் நிவாரணம்|கடன் தீர|புதிய கடன்|കടബാധ്യത മുക്തി|പുതിയ കടം|कर्जमुक्ती|नवीन कर्ज/i.test(
      q
    );

  if (isDebtRelief) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "DEBT_RELIEF_FINANCE",
      categoryLabel: "ಋಣ ವಿಮೋಚನೆ & ಆರ್ಥಿಕ ಪುನಶ್ಚೇತನ (Debt Relief & Financial Revival)",
      detectedTopicSnippet: "Debt Relief / Financial Revival",
      priestPersonaTone: "compassionate_grounding"
    };
  }



  // 14f. Health Recovery, Surgery & Longevity
  const isHealthLongevity =
    /ಆರೋಗ್ಯ ಸುಧಾರಣೆ|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ|ಸರ್ಜರಿ|ದೀರ್ಘಕಾಲದ ಕಾಯಿಲೆ|ಆಸ್ಪತ್ರೆ|ಆರೋಗ್ಯ ಯಾವಾಗ ಸುಧಾರಿಸುತ್ತೆ|health recovery|surgery|chronic illness|hospitalization|cure disease|medical recovery|स्वास्थ्य सुधार|सर्जरी|शल्यक्रिया|दीर्घ बीमारी|ఆరోగ్య రికవరీ|శస్త్రచికిత్స|உடல்நல முன்னேற்றம்|அறுவை சிகிச்சை|ആരോഗ്യ വീണ്ടെടുക്കൽ|ശസ്ത്രക്രിയ|आरोग्य सुधारणा|शस्त्रक्रिया/i.test(
      q
    );

  if (isHealthLongevity) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "HEALTH_VITALITY_HEALING",
      categoryLabel: "ಆರೋಗ್ಯ ರಕ್ಷಣೆ & ಆಯುಷ್ಯ ವೃದ್ಧಿ (Health Recovery & Longevity)",
      detectedTopicSnippet: "Health Recovery / Surgery / Longevity",
      priestPersonaTone: "peaceful_counsel"
    };
  }

  // 14g. Competitive Exam & Academic Merit
  const isCompetitiveExam =
    /ಸ್ಪರ್ಧಾತ್ಮಕ ಪರೀಕ್ಷೆ|ಪರೀಕ್ಷೆಯಲ್ಲಿ ಪಾಸ್|ಉನ್ನತ ಶಿಕ್ಷಣ|ರ್ಯಾಂಕ್|ಕಾಂಪಿಟಿಟಿವ್ ಎಕ್ಸಾಮ್|competitive exam|exam pass|clear exam|higher education|university|entrance exam|rank|merit|प्रतियोगी परीक्षा|परीक्षा में सफलता|उच्च शिक्षा|పోటీ పరీక్ష|పరీక్షలో ఉత్తీర్ణత|ఉన్నత విద్య|విశ్వవిద్యాలయ|உயர் கல்வி|போட்டித் தேர்வு|മത്സര പരീക്ഷ|ഉന്നത വിദ്യാഭ്യാസം|स्पर्धा परीक्षा|उच्च शिक्षण/i.test(
      q
    );

  if (isCompetitiveExam) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "COMPETITIVE_EXAM_SUCCESS",
      categoryLabel: "ಸ್ಪರ್ಧಾತ್ಮಕ ಪರೀಕ್ಷೆ & ವಿದ್ಯಾ ಜಯ (Competitive Exam & Academic Merit)",
      detectedTopicSnippet: "Competitive Exam / Higher Education",
      priestPersonaTone: "divine_oracle"
    };
  }

  // 15. Life Overview & Existential Query ("What is happening in my life now?")
  const isLifeOverview =
    /ಏನು ನಡೀತಿದೆ|ಏನು ನಡೆಯುತ್ತಿದೆ|ನನ್ನ ಜೀವನದಲ್ಲಿ|ಜೀವನದಲ್ಲಿ ಏನು|ಜೀವನ ಈಗ ಹೇಗಿದೆ|ನನ್ನ ಬದುಕು|ದಾರಿ ಕಾಣ್ತಿಲ್ಲ|ಏನು ಮಾಡ್ಲಿ ಈಗ|ಏನ್ ಮಾಡ್ಲಿ|what is happening in my life|how is my life|lost in life|जीवन में अभी क्या चल रहा|जीवन कैसा चल रहा|ना जीवितं|నా జీవితం ఎలా ఉంది|என் வாழ்க்கை இப்போது எப்படி|എന്റെ ജീവിതം ഇപ്പോൾ എങ്ങനെ|माझे आयुष्य सध्या कसे/i.test(
      q
    ) &&
    !/धन|पैसा|करिअर|करियर|नौकरी|व्यापार|विवाह|शादी|परिवार|स्वास्थ्य|ಸಂಪತ್ತು|ಹಣ|ವಿವಾಹ|ಉದ್ಯೋಗ/i.test(q);

  if (isLifeOverview) {
    return {
      ageYears,
      lifeStage,
      place: session.place,
      category: "LIFE_OVERVIEW_EXISTENTIAL",
      categoryLabel: "ಸಮಗ್ರ ಜೀವನ ಸ್ಥಿತಿ ಹಾಗೂ ದಶಾ ಅವಲೋಕನ (Comprehensive Life & Dasha Overview)",
      detectedTopicSnippet: "Life Overview Query",
      priestPersonaTone: "divine_oracle"
    };
  }

  // Default: Deep Astrological Kundli Inquiry
  return {
    ageYears,
    lifeStage,
    place: session.place,
    category: "ASTROLOGICAL_DEEP",
    categoryLabel: "ವೈದಿಕ ಜಾತಕ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ (Deep Astrological Analysis)",
    detectedTopicSnippet: "Astrological Reading",
    priestPersonaTone: "divine_oracle"
  };
  };

  const base = classify();
  return {
    ...base,
    gender: effectiveGender,
    ageBracket: agePsychProfile.bracketId,
    speakerMode: agePsychProfile.speakerMode,
    emotionalDriver: agePsychProfile.emotionalDriver,
    agePsychProfile
  };
}

/**
 * Main Frontline Presenter Entry Point:
 * Senses the devotee, categorizes the question, routes appropriately,
 * invokes Gemini with the dignified 50+ year priest persona, and guarantees
 * a respectful, compassionate, and wise reply across all question types.
 */
export async function presentConsultationReply(params: {
  session: ConsultationSession;
  userQuestion: string;
  conversationHistory?: AskGeminiChatTurn[];
  apiKey?: string;
  isSubsequentQuestion?: boolean;
  questionIndex?: number;
}): Promise<ConsultationReadingResult & { sensedContext: SensedDevoteeContext }> {
  const {
    session,
    userQuestion,
    conversationHistory,
    apiKey,
    isSubsequentQuestion,
    questionIndex
  } = params;

  // Step 1: Frontline Sensing & Categorization
  const sensed = senseAndCategorizeQuestion(userQuestion, session);
  console.log(
    `[consultationPresenterEngine] Devotee "${session.name}" (Age: ${sensed.ageYears}, ${sensed.lifeStage}) -> Category: ${sensed.category}`
  );

  const sLang = session.language || "kn";
  const placeholderRashi0 = (RASHIS_I18N[sLang] || RASHIS_I18N.en)[0];
  const placeholderRashi1 = (RASHIS_I18N[sLang] || RASHIS_I18N.en)[1];
  const placeholderNak3 = (NAKSHATRAS_I18N[sLang] || NAKSHATRAS_I18N.en)[3];
  const placeholderDashaByLang: Record<ConsultationLanguage, string> = {
    en: "Auspicious Dasha period",
    hi: "शुभ दशा काल",
    te: "శుభ దశా కాలం",
    ta: "சுப தசா காலம்",
    ml: "ശുഭ ദശാ കാലം",
    mr: "शुभ दशा काळ",
    kn: "ಶುಭ ದಶಾ ಕಾಲ"
  };
  const placeholderDasha = placeholderDashaByLang[sLang] || placeholderDashaByLang.en;

  // Step 1.5: Security & System Probe Immediate Boundary Guard
  if (sensed.category === "SECURITY_SYSTEM_PROBE_BLOCKED") {
    const blockedText = getDeterministicSecurityBlockedReply(session.language);
    return {
      fullText: blockedText,
      paragraphs: [blockedText],
      astrologicalHighlights: buildLocalizedAstroHighlights({
        lang: sLang,
        lagna: placeholderRashi0,
        moonSign: placeholderRashi1,
        nakshatra: placeholderNak3,
        currentDasha: placeholderDasha,
        keyInfluences: []
      }),
      hasDosha: false,
      sensedContext: sensed
    };
  }

  // Step 1.55: Separate Family Member Birth Details Immediate Redirect
  if (sensed.category === "FAMILY_MEMBER_SEPARATE_LINK_REDIRECT") {
    const familyNoticeText = getDeterministicSeparatePersonNoticeReply(session);
    const astro = await computeDevoteeKundli(session);
    const familyInfluences: Record<ConsultationLanguage, string[]> = {
      kn: ["ಕುಟುಂಬ ಸದಸ್ಯರಿಗೆ ಪ್ರತ್ಯೇಕ ಲಗ್ನ ಗಣನೆ", "ಪ್ರತ್ಯೇಕ ೨೦ ನಿಮಿಷಗಳ ಲಿಂಕ್"],
      en: ["Separate Lagna calculation per individual", "Dedicated 20-minute link required"],
      hi: ["प्रत्येक सदस्य हेतु पृथक लग्न गणना", "पृथक २०-मिनट परामर्श लिंक आवश्यक"],
      te: ["కుటుంబ సభ్యులకు ప్రత్యేక లగ్న గణన", "ప్రత్యేక 20 నిమిషాల లింక్ అవసరం"],
      ta: ["ஒவ்வொருவருக்கும் தனி லக்ன கணிப்பு", "தனி 20 நிமிட ஆலோசனை லிங்க்"],
      ml: ["ഓരോ അംഗത്തിനും പ്രത്യേക ലഗ്ന ഗണനം", "പ്രത്യേക 20 മിനിറ്റ് ലിങ്ക്"],
      mr: ["प्रत्येक सदस्यासाठी स्वतंत्र लग्न गणना", "स्वतंत्र २० मिनिटांची लिंक आवश्यक"]
    };
    return {
      fullText: familyNoticeText,
      paragraphs: [familyNoticeText],
      astrologicalHighlights: buildLocalizedAstroHighlights({
        lang: sLang,
        lagna: astro.lagnaName,
        moonSign: astro.moonRashi,
        nakshatra: astro.nakshatra,
        pada: astro.pada,
        currentDasha: astro.currentDashaText,
        keyInfluences: familyInfluences[sLang] || familyInfluences.en
      }),
      hasDosha: false,
      sensedContext: sensed,
      chartBasis: buildConsultationChartBasis({
        astroData: astro,
        language: sLang,
        categoryLabel: sensed.categoryLabel,
        groundingVerified: true
      })
    };
  }

  // Step 1.6: Build rulings ledger and check immediate Ulta-Palta probe resolution
  if (!session.rulingsLedger || session.rulingsLedger.length === 0) {
    session.rulingsLedger = buildConsultationRulingsLedger(conversationHistory, session);
  }
  const ultaPaltaReply = detectAndResolveUltaPaltaProbe(
    userQuestion,
    session.rulingsLedger,
    session.language
  );
  if (ultaPaltaReply) {
    const astro = await computeDevoteeKundli(session);
    const ultaInfluences: Record<ConsultationLanguage, string[]> = {
      kn: ["ಶತಸಿದ್ಧ ಶಾಸ್ತ್ರೀಯ ತೀರ್ಮಾನ", "ಅಖಂಡ ದೈವಜ್ಞ ನಿಶ್ಚಯ"],
      en: ["100% Certain Scriptural Ruling", "Unwavering Astrological Continuity"],
      hi: ["शत-प्रतिशत शास्त्रीय निर्णय", "अटल दैवज्ञ निश्चय"],
      te: ["శాస్త్రోక్త ఖచ్చితమైన తీర్పు", "స్థిర దైవజ్ఞ నిర్ణయం"],
      ta: ["நூறு சதவீத சாஸ்திர தீர்ப்பு", "உறுதியான ஜோதிட நிலைப்பாடு"],
      ml: ["ശാസ്ത്രീയമായ ഉറച്ച തീരുമാനം", "അചഞ്ചല ജ്യോതിഷ നിലപാട്"],
      mr: ["शतप्रतिशत शास्त्रोक्त निर्णय", "अटल दैवज्ञ निश्चय"]
    };
    return {
      fullText: ultaPaltaReply,
      paragraphs: ultaPaltaReply.split(/\n\n+/).filter(Boolean),
      astrologicalHighlights: buildLocalizedAstroHighlights({
        lang: sLang,
        lagna: astro.lagnaName,
        moonSign: astro.moonRashi,
        nakshatra: astro.nakshatra,
        pada: astro.pada,
        currentDasha: astro.currentDashaText,
        keyInfluences: ultaInfluences[sLang] || ultaInfluences.en
      }),
      hasDosha: false,
      sensedContext: sensed,
      chartBasis: buildConsultationChartBasis({
        astroData: astro,
        language: sLang,
        categoryLabel: sensed.categoryLabel,
        groundingVerified: true
      })
    };
  }

  // If question is pure deep astrological, proof-seeking, shadow presence sensitivity, career frustration, child inquiry, Santhana, abroad settlement, property, govt job, business, debt, legal, health, or exams, delegate directly to the deep chart math engine
  if (
    sensed.category === "ASTROLOGICAL_DEEP" ||
    sensed.category === "TIMING_PROOF_RATIONALE" ||
    sensed.category === "SHADOW_PRESENCE_FEAR" ||
    sensed.category === "CAREER_FRUSTRATION_DISTRESS" ||
    sensed.category === "CHILD_PARENT_INQUIRY" ||
    sensed.category === "SANTHANA_PROGENY_SENSITIVE" ||
    sensed.category === "ABROAD_VS_INDIA_SETTLEMENT" ||
    sensed.category === "PROPERTY_ASSET_ACQUISITION" ||
    sensed.category === "GOVERNMENT_JOB_AUTHORITY" ||
    sensed.category === "BUSINESS_VS_JOB_COMMERCE" ||
    sensed.category === "DEBT_RELIEF_FINANCE" ||
    sensed.category === "LEGAL_DISPUTE_VICTORY" ||
    sensed.category === "HEALTH_VITALITY_HEALING" ||
    sensed.category === "COMPETITIVE_EXAM_SUCCESS"
  ) {
    const reading = await generateConsultationAnswer({
      session,
      userQuestion,
      conversationHistory,
      apiKey,
      isSubsequentQuestion,
      questionIndex
    });
    return {
      ...reading,
      sensedContext: sensed,
      chartBasis: reading.chartBasis
        ? { ...reading.chartBasis, categoryLabel: reading.chartBasis.categoryLabel || sensed.categoryLabel }
        : undefined
    };
  }

  // Step 2: For other inquiries, compute astrological baseline for grounding
  const sessionLang = session.language || "kn";
  let lagnaName = (RASHIS_I18N[sessionLang] || RASHIS_I18N.en)[0];
  let moonRashi = (RASHIS_I18N[sessionLang] || RASHIS_I18N.en)[1];
  let nakshatra = (NAKSHATRAS_I18N[sessionLang] || NAKSHATRAS_I18N.en)[3];
  let pada = 1;
  const dashaDefaults: Record<ConsultationLanguage, string> = {
    en: "Auspicious Dasha period",
    hi: "शुभ दशा काल",
    te: "శుభ దశా కాలం",
    ta: "சுப தசா காலம்",
    ml: "ശുഭ ദശാ കാലം",
    mr: "शुभ दशा काळ",
    kn: "ಶುಭ ದಶಾ ಕಾಲ"
  };
  let currentDashaText = dashaDefaults[sessionLang] || dashaDefaults.en;
  let astroData: DevoteeKundliComputedData | undefined;

  try {
    astroData = await computeDevoteeKundli(session);
    lagnaName = astroData.lagnaName;
    moonRashi = astroData.moonRashi;
    nakshatra = astroData.nakshatra;
    pada = astroData.pada;
    currentDashaText = astroData.currentDashaText;
  } catch (e) {
    console.warn("[consultationPresenterEngine] Baseline astro notice:", e);
  }

  const targetLang = CONSULTATION_LANG_NAMES[session.language] || "Kannada";

  const prevUserTurns = (conversationHistory || []).filter(
    (t) => t.role === "user" || t.sender === "user"
  );
  const effectiveIsSubsequent =
    !!isSubsequentQuestion || (questionIndex !== undefined && questionIndex > 0) || prevUserTurns.length > 0;
  const effectiveQuestionIndex =
    questionIndex !== undefined ? questionIndex : prevUserTurns.length;

  // Step 3: Construct the Face-to-Face Astrologer Presenter Prompt with Full Chart Anchor
  const presenterPrompt = buildPresenterPrompt({
    session,
    userQuestion,
    sensed,
    lagnaName,
    moonRashi,
    nakshatra,
    pada,
    currentDashaText,
    targetLang,
    isSubsequentQuestion: effectiveIsSubsequent,
    questionIndex: effectiveQuestionIndex,
    conversationHistory,
    astroData
  });

  let responseText = "";
  // Robust API key resolution: check parameter -> store -> build environment VITE_GEMINI_API_KEY
  const effectiveApiKey = (
    apiKey !== undefined
      ? apiKey
      : useAppStore.getState?.()?.geminiApiKey ||
      (typeof import.meta !== "undefined"
        ? (import.meta as any).env?.VITE_GEMINI_API_KEY
        : "") ||
      ""
  ).trim();

  if (!effectiveApiKey) {
    responseText = generateSpecializedFallbackReply({
      session,
      userQuestion,
      sensed,
      lagnaName,
      moonRashi,
      nakshatra,
      currentDashaText,
      isSubsequentQuestion: effectiveIsSubsequent,
      questionIndex: effectiveQuestionIndex,
      astroData
    });
  } else {
    try {
      const sanitizedPresenterPrompt = sanitizePromptForTargetLanguage(
        presenterPrompt,
        session.language || "kn"
      );
      const rawGeminiReply = await askGemini(
        userQuestion,
        sanitizedPresenterPrompt,
        effectiveApiKey,
        session.language,
        {
          raw: true,
          temperature: 0.72,
          retries: 2,
          retryDelay: 800,
          timeoutMs: 14000,
          conversationHistory
        }
      );
      const checked = guardAndCleanGeminiScript(rawGeminiReply, session.language || "kn");
      const factCheck = checked.ok
        ? validateChartGroundingFacts({
            candidateText: checked.sanitized,
            astroData,
            language: session.language || "kn",
            gender: sensed.gender,
            ageYears: sensed.ageYears
          })
        : { ok: false, mismatches: ["Off-language script"], cleanedText: "" };
      if (checked.ok && factCheck.ok) {
        responseText = factCheck.cleanedText;
      } else {
        console.warn(
          `[consultationPresenterEngine] Rejecting Gemini reply (${factCheck.mismatches.join("; ")}), engaging chart-grounded fallback.`
        );
        responseText = generateSpecializedFallbackReply({
          session,
          userQuestion,
          sensed,
          lagnaName,
          moonRashi,
          nakshatra,
          currentDashaText,
          isSubsequentQuestion: effectiveIsSubsequent,
          questionIndex: effectiveQuestionIndex,
          astroData
        });
      }
    } catch (err) {
      console.warn(
        "[consultationPresenterEngine] Gemini call failed, engaging specialized deterministic fallback:",
        err
      );
      responseText = generateSpecializedFallbackReply({
        session,
        userQuestion,
        sensed,
        lagnaName,
        moonRashi,
        nakshatra,
        currentDashaText,
        isSubsequentQuestion: effectiveIsSubsequent,
        questionIndex: effectiveQuestionIndex,
        astroData
      });
    }
  }

  // Clean formatting artifacts and deduplicate repeated words/phrases/sentences
  const deduplicated = deduplicateResponseText(responseText);
  const cleaned = deduplicated
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/[#_]/g, "")
    .trim();

  const verified = verifyAndHarmonizeWithPreviousAnswers({
    session,
    userQuestion,
    candidateAnswer: cleaned,
    conversationHistory,
    rulingsLedger: session.rulingsLedger
  });
  const finalCleaned = verified.harmonizedText;
  const splitFinal = finalCleaned
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  const finalParagraphs =
    splitFinal.length >= 2 &&
      splitFinal[0].startsWith("॥") &&
      splitFinal[0].length <= 80
      ? [`${splitFinal[0]}\n\n${splitFinal[1]}`, ...splitFinal.slice(2)]
      : splitFinal;

  return {
    fullText: finalCleaned,
    paragraphs: finalParagraphs.length > 0 ? finalParagraphs : [finalCleaned],
    hasDosha: false,
    sensedContext: sensed,
    chartBasis: buildConsultationChartBasis({
      astroData,
      language: session.language || "kn",
      categoryLabel: sensed.categoryLabel,
      groundingVerified: true
    }),
    astrologicalHighlights: buildLocalizedAstroHighlights({
      lang: session.language || "kn",
      lagna: lagnaName,
      moonSign: moonRashi,
      nakshatra,
      pada,
      currentDasha: currentDashaText
    })
  };
}

/**
 * Builds the customized prompt for the 50+ year revered priest persona based on sensed category.
 */
function buildPresenterPrompt(params: {
  session: ConsultationSession;
  userQuestion: string;
  sensed: SensedDevoteeContext;
  lagnaName: string;
  moonRashi: string;
  nakshatra: string;
  pada: number;
  currentDashaText: string;
  targetLang: string;
  isSubsequentQuestion?: boolean;
  questionIndex?: number;
  conversationHistory?: AskGeminiChatTurn[];
  astroData?: DevoteeKundliComputedData;
}): string {
  const {
    session,
    userQuestion,
    sensed,
    lagnaName,
    moonRashi,
    nakshatra,
    pada,
    currentDashaText,
    targetLang,
    isSubsequentQuestion,
    questionIndex,
    conversationHistory,
    astroData
  } = params;
  const effectiveGender = sensed.gender || astroData?.effectiveGender || normalizeConsultationGender(session.gender);
  const agePsych =
    sensed.agePsychProfile ||
    astroData?.agePsychProfile ||
    resolveAgePsychologyProfile(sensed.ageYears, effectiveGender, userQuestion);
  const sLang = session.language || "kn";
  const honorificRule = agePsych.genderLens.grammaticalHonorificGuidance[sLang] || "";

  let categorySpecificInstructions = "";

  switch (sensed.category) {
    case "CAREER_FRUSTRATION_DISTRESS":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR CAREER, JOB, WORK, OR FINANCIAL FRUSTRATION:
The devotee is in distress or deep frustration regarding their career/job/business/finances (ವೃತ್ತಿಜೀವನದಲ್ಲಿ ತೀವ್ರ ಕಿರಿಕಿರಿ / ಹತಾಶೆ / ನಷ್ಟ / ಅಡೆತಡೆ).
- PROTOCOL:
  1. FIRST, EMOTIONALLY CONNECT & SUPPORT: Address ${session.name} warmly and respectfully by name (NEVER say "ಮಗುವೇ" or "My child"), acknowledge what they're going through in plain human words, and reassure them clearly.
  2. ASTROLOGICAL ROOT CAUSE (WHY THIS IS HAPPENING): Use their Janma Lagna (${lagnaName}), Moon Sign (${moonRashi}), and running Dasha (${currentDashaText}) to explain why this pressure is manifesting right now.
  3. TIMELINE & PRACTICAL COUNSEL: Advise practical career wisdom: maintain patience, avoid hasty resignations in anger, cultivate continuous learning. Share gentle spiritual grounding only if supportive.`;
      break;

    case "EMOTIONAL_DISTRESS_LIFE":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR DEEP EMOTIONAL DISTRESS, GRIEF, DEPRESSION, OR CRYING:
The devotee is expressing deep mental agony, grief, feeling lost, crying, or hopelessness:
- PROTOCOL:
  1. Provide immediate, grounded, deeply comforting reassurance directly to ${session.name} (NEVER use "ಮಗುವೇ" / "My child"—speak with warm human empathy that they are not alone).
  2. Reassure them that life's trials are temporary phases and they will come out of this stronger.
  3. Ground their feelings in Moon (Chandra - Manokaraka) pressure and advise calming practical + spiritual steps: daily chanting of Om Namah Shivaya or Mahamrityunjaya, deep breathing, walking outdoors, and talking to loved ones.
  4. Assure them clearly that this dark phase will pass and their life is deeply valuable.`;
      break;

    case "CHILD_PARENT_INQUIRY":
      categorySpecificInstructions =
        sensed.ageYears < 2
          ? `
SPECIFIC GUIDANCE FOR INFANT (<2 YEARS) & PARENT INQUIRY:
The profile is an infant (${sensed.ageYears} years old, bracket ${agePsych.bracketId}). The child's parents are consulting you:
- PRIEST PROTOCOL:
  1. ADDRESS THE PARENTS WARMLY AND REVERENTLY ("ಆತ್ಮೀಯ ಪೋಷಕರೇ / ಪಾಲಕರೇ...", "Dear Parents...").
  2. FOCUS STRICTLY ON: Moon soothing (${moonRashi}), gentle sleep and feeding comfort, subtle immunity/Balarishta protection, and calming parental anxiety.
  3. STRICT FORBIDDEN TOPICS: ${agePsych.forbiddenTopics.join(", ")}. NEVER mention exams, school homework, concentration in studies, or adult career/romance.`
          : agePsych.speakerMode === "teen_direct"
            ? `
SPECIFIC GUIDANCE FOR TEENAGER SPEAKING DIRECTLY (${sensed.ageYears} YEARS OLD):
The teenager (${session.name}) is speaking with you directly (NOT a parent proxy):
- PRIEST PROTOCOL:
  1. ADDRESS ${session.name.toUpperCase()} DIRECTLY AS A MATURE, CAPABLE YOUNG PERSON (DO NOT say "Dear Parents" or "ಆತ್ಮೀಯ ಪೋಷಕರೇ").
  2. FOCUS ON 4TH HOUSE (${astroData?.house4VidyaSign || lagnaName}) & 5TH HOUSE (${astroData?.house5SanthanaSign || moonRashi}): study focus, exam poise, creative clarity, peer resilience, and steady routines.
  3. Respect their autonomy without lecturing; forbid marriage/progeny topics (${agePsych.forbiddenTopics.join(", ")}).`
            : `
SPECIFIC GUIDANCE FOR CHILD (${sensed.ageYears} YEARS OLD) & PARENTAL INQUIRY:
The parent is asking about their child (${agePsych.bracketId}):
- PRIEST PROTOCOL:
  1. ADDRESS THE PARENTS COMPASSIONATELY ("ಆತ್ಮೀಯ ಪೋಷಕರೇ / ಪಾಲಕರೇ...", "Dear Parents...").
  2. FOCUS ON 4TH HOUSE (VIDYA: ${astroData?.house4VidyaSign || "Computed"}, Lord ${astroData?.house4VidyaLord || "Computed"}) AND 5TH HOUSE (BUDDHI: ${astroData?.house5SanthanaSign || "Computed"}, Lord ${astroData?.house5SanthanaLord || "Computed"}): Tailor strictly to ${agePsych.corePsychologicalConcern} without harsh comparison or academic fear.
  3. Nurturing advice + Medha/Saraswati grounding only if comforting. Forbid: ${agePsych.forbiddenTopics.join(", ")}.`;
      break;

    case "SANTHANA_PROGENY_SENSITIVE":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR PROGENY, SANTHANA & CHILDBIRTH:
The devotee is seeking divine guidance regarding conceiving a child, delay in progeny, or blessing of a son:
- PRIEST PROTOCOL:
  1. Address the couple with deep fatherly compassion; remove all feelings of guilt, hopelessness, and societal pressure.
  2. Analyze 5th House of progeny, Putrakaraka Jupiter (Guru), and 9th House of fortune.
  3. Explain that conception requires both medical health and celestial blessing (Daiva Bala).
  4. Prescribe Sri Kshetra Gokarna Santhana Gopala Maha Homa and Naga Pratishtha, and direct them to contact Shreeram Pandit at 9972339362.`;
      break;

    case "GENERAL_KNOWLEDGE_WORLDLY":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR GENERAL KNOWLEDGE, SCIENCE, GEOGRAPHY, HISTORY, OR WORLDLY QUESTIONS:
The devotee is asking a worldly question regarding general knowledge, science, history, geography, sports, or world affairs.
- PRIEST PROTOCOL:
  1. Answer the devotee's question FACTUALLY, CLEARLY, INTELLECTUALLY, and SATISFYINGLY as an educated, erudite scholar-priest who understands both Vedic Shastra and the modern world.
  2. STRICTLY ZERO ASTROLOGICAL HALLUCINATION: Absolutely DO NOT invent or force horoscope placements, Lagna, or planetary links into pure general knowledge or worldly facts! (e.g. Do NOT say "Because you are Mesha Lagna, the capital of Australia is Canberra" - that is completely false).
  3. Provide accurate information in the native script of the chosen language.
  4. Conclude with grandfatherly/paternal grace: acknowledge that curiosity and learning (ಜ್ಞಾನಾರ್ಜನೆ) enlighten the intellect, offer a divine blessing, and warmly invite them to share any personal question about their life, family, career, or spiritual path in this consultation.`;
      break;

    case "SILLY_TROLLING_MOCKERY":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR SILLY, PLAYFUL, CARTOON/SUPERHERO, COMEDIC, OR JOKING QUESTIONS:
The devotee or visitor has asked a playful, silly, comedic, cartoon/superhero, or teasing question (e.g. asking about Batman vs Superman, jokes, aliens, etc.):
- PRIEST PROTOCOL:
  1. DO NOT BE HARSH, RUDE, OR ROBOTIC! DO NOT REFUSE TO ANSWER!
  2. As an experienced 50+ year master astrologer who has seen thousands of people and understands human nature, answer their silly question properly with witty, charming, and detailed insights (with a joyful twinkle in your eye).
  3. For example, if they ask about Batman vs Superman, discuss the contrast between Superman's cosmic solar gifts and Batman's mortal human intellect and preparation, or if they ask for a joke, share an intelligent, witty dharmic or humorous insight.
  4. Then, with grandfatherly affection, connect warmly: acknowledge that humor, laughter, and innocence keep the heart light and youthful.
  5. Warmly invite them: Having shared a smile together, ask them how their real life, studies, career, or family is going, and invite them to ask any genuine dilemma or question they have brought to Gokarna today.`;
      break;

    case "SECRET_INTIMATE_TABOO":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR SECRET, INTIMATE, TABOO, EXTRAMARITAL, SEX WORK, OR "DIRTY" QUESTIONS:
The devotee is opening their heart about an intensely private, confidential, sexual, extramarital, sex work / prostitution, or taboo dilemma:
- Devotee Age: ${sensed.ageYears} years old (${sensed.lifeStage}).
- Janma Lagna: ${lagnaName}, Moon Sign: ${moonRashi}, Current Running Dasha: ${currentDashaText}.
- PRIEST PROTOCOL:
  1. Address ${session.name} respectfully and naturally by name with non-judgmental dignity and compassion (NEVER say "ಮಗುವೇ" or "My child").
  2. Speak with absolute discretion and understanding: In Vedic Jyotisha, Kama (ಕಾಮ - desire) is recognized as one of the four sacred Purusharthas (Dharma, Artha, Kama, Moksha). Human physical desire and attraction are natural cosmic energies governed by planetary transits, not unforgivable sins.
  3. FOR DEVOTEES TRAPPED IN COMMERCIAL SEX WORK / PROSTITUTION SEEKING REDEMPTION & MARRIAGE:
     - Reassure them that in the presence of Lord Mahabaleshwara at Sri Kshetra Gokarna, NO SOUL IS IMPURE, FORSAKEN, OR PERMANENTLY CONDEMNED.
     - Cite classical Vedic and spiritual precedents like Pingala and Amrapali who attained supreme liberation and honor.
     - Explain that 8th house (Guhya / secret suffering), 7th house (partnerships), and 6th house (Rina / debt entrapment) under challenging planetary cycles reflected external circumstance, not intrinsic worth.
     - Clarify grounded hope that upcoming Jupiter (Guru) Gochara and Dasha shifts support breaking coercive cycles, opening a respectable path to family dignity and self-worth.
     - Counsel practical medical health checkups, reproductive care, and connecting with legal/rehabilitation support without shame.
     - Share Sri Kshetra Gokarna Mahabaleshwara Rudrabhisheka, Sri Mahagauri/Durga Stotra, and Sri Runavimochana Stotra only where uplifting.
  4. FOR EXTRAMARITAL AFFAIRS & TABOO ATTRACTIONS:
     - Provide clear Dharmic and practical counsel. Advise taking a firm, dignified step back to protect family integrity, explaining that clandestine affairs trigger 8th/12th house unrest.
  5. FOR PHYSICAL INTIMACY, VITALITY & BEDROOM DISCORD (GENDER-ADAPTED: ${effectiveGender}):
     - Dispel guilt and performance anxiety. Explain 7th (${astroData?.house7MarriageSign || "7th"}), 8th (${astroData?.house8StressSign || "8th"}), and 12th (${astroData?.house12MokshaSign || "12th"}) house hormonal/emotional vitality balance respectfully tailored to ${effectiveGender} (never assume male-only biology for female devotees), recommending restorative Sattvic lifestyle, Pranayama, and calm medical checkups where helpful.`;
      break;

    case "CELEBRITY_FANTASY":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR CELEBRITY / PUBLIC FIGURE MARRIAGE FANTASY (GENDER-INCLUSIVE: ${effectiveGender}):
The devotee is asking if they can marry a celebrity or public figure:
- Devotee Age & Gender: ${sensed.ageYears} years old (${agePsych.bracketId}), Gender: ${effectiveGender}.
- PRIEST PROTOCOL:
  1. Address ${session.name} respectfully with warmth and calm maturity (NEVER say "ಮಗುವೇ" or "My child").
  2. Speak reality gently and gender-inclusively: famous screen actors, actresses, or public figures inhabit a separate commercial sphere and already have their own established private lives.
  3. Never mock, scold, or ridicule the devotee.
  4. Inspire real-world self-growth: guide them to channel emotional energy into personal character, stable career (10th House ${astroData?.house10KarmaSign || ""}), and 7th House (${astroData?.house7MarriageSign || "7th"}) / Venus-Jupiter readiness for an authentic, mutually respectful real-world partner.`;
      break;

    case "PROVOCATIVE_TABOO":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR PROVOCATIVE / TABOO / ADULT STAR / VULGAR QUESTIONS:
The devotee has asked an inappropriate, vulgar, or taboo question:
- PRIEST PROTOCOL:
  1. Maintain unshakable saintly serenity and dignified fatherly purity.
  2. Strictly DO NOT show anger, disgust, or use vulgar/harsh language.
  3. With compassionate paternal authority, remind them of the sacred sanctum of Sri Kshetra Gokarna and the dignity of human birth.
  4. Explain gently that chasing temporary lustful illusions and digital distractions weakens mental clarity, self-esteem, and Dharma.
  5. Encourage them to practice self-discipline (ಇಂದ್ರಿಯ ನಿಗ್ರಹ) and recommend reciting the sacred Shiva Panchakshari or Gayatri mantra to steady the mind.`;
      break;

    case "DOMESTIC_OMEN_VASTU":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR DOMESTIC OMENS & VASTU (OLD VESSEL / CORNER FINDING):
The devotee is curious or concerned about finding an old vessel/pot or strange item in a corner of their house:
- PRIEST PROTOCOL:
  1. Remove all superstitious fear and blind panic.
  2. In Vedic Vastu & Nimitta Shastra, metallic vessels carry elemental grounding energies. Corners of the home represent vital spatial energy nodes.
  3. Practical & Sacred Vedic Guidance: Clean the vessel respectfully, wash that corner with rock-salt water or sacred Ganga-jala, light a pure cow-ghee lamp, and pray to the Kuladevata.`;
      break;

    case "DAILY_TRIP_TRAVEL":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR DAILY TRIP & TRAVEL (GOING ON A TRIP TOMORROW):
The devotee is planning an immediate trip or journey tomorrow and asking what to do:
- PRIEST PROTOCOL:
  1. Offer a warm fatherly blessing for safety, peace, and joyous travel.
  2. Practical Astrological Guidance: Advise checking tomorrow's Rahu Kala and avoiding starting the journey during that window. Offer a mental prayer or coconut to Lord Mahaganapati and Kuladevata before embarking. Step out with the right foot.`;
      break;

    case "INTERPERSONAL_CONFLICT":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR INTERPERSONAL CONFLICT & FIGHTS (QUARREL WITH SOMEONE):
The devotee has had a heated fight or argument with someone and asks what they should do:
- PRIEST PROTOCOL:
  1. Soothe their agitated heart with deep Vedic wisdom on anger and patience.
  2. Explain that sudden heated clashes are often triggered by transient malefic influences of Mars (Kuja - anger) or Mercury (Budha - sharp words). "ಕ್ರೋಧವು ಮನುಷ್ಯನ ವಿವೇಕವನ್ನು ನಾಶಮಾಡುತ್ತದೆ."
  3. Advise them NOT to react impulsively while tempers are blazing. Allow 24 to 48 hours for cooling down. Walk the path of Dharma and peace.`;
      break;

    case "LIFE_OVERVIEW_EXISTENTIAL":
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR GENERAL LIFE OVERVIEW ("WHAT IS HAPPENING IN MY LIFE NOW?"):
The devotee asks broadly about what is currently happening in their life:
- PRIEST PROTOCOL:
  1. Provide a holistic, compassionate Vedic synthesis connecting their Janma Lagna (${lagnaName}), Moon Sign (${moonRashi}), and running Dasha-Bhukti (${currentDashaText}).
  2. Explain that life flows in celestial cycles: periods of hard work and churning (ಮಂಥನ) are necessary precursors to clarity and fruition (ಅಮೃತ).
  3. Offer clear reassurance and practical guidance on staying patient, maintaining daily sadhana, and trusting divine timing.`;
      break;

    case "CONVERSATIONAL_GREETING":
    default:
      categorySpecificInstructions = `
SPECIFIC GUIDANCE FOR GREETING & GENERAL BLESSING:
- Offer the radiant blessings of Lord Mahabaleshwara and Lord Ganapati of Gokarna.
- Ask about their well-being and warmly invite them to share whatever life question, doubt, or dilemma they have brought today.`;
      break;
  }

  const sessionFreshnessDirective = buildSessionAntiRepetitionDirective({
    conversationHistory,
    questionNumber: (questionIndex || 0) + 1,
    language: session.language || "kn",
    devoteeName: session.name,
    ageYears: sensed.ageYears,
    currentQuestion: userQuestion
  });

  return `You are Sri Shreeram Pandit, Chief Astrologer of Sri Baggona Panchanga Jyotishya Sansthana, Sri Kshetra Gokarna.
${session.name} (Age: ${sensed.ageYears}) is sitting right across from you face-to-face for a live 20-minute private consultation. Speak like a sharp, warm, down-to-earth, real-life astrologer talking naturally with them (and their family if present): clear, direct, approachable, relatable to today's generation, and 100% focused on whatever they actually ask!

${sessionFreshnessDirective}

${NAVAGRAHA_GEMOLOGY_AND_UPARATNA_REFERENCE}

${CANONICAL_VEDIC_ASTROLOGY_RULES_REFERENCE}

${MULTI_TURN_ANTI_CONTRADICTION_GUARD}

${SYSTEM_SECURITY_CONFIDENTIALITY_DIRECTIVE}

${formatRulingsLedgerForPrompt(session.rulingsLedger || [], session.language)}

${conversationHistory && conversationHistory.length > 0
      ? `CRITICAL MULTI-TURN CONVERSATION CONTINUITY & PAST RULINGS:
Review the conversation turns provided in chat history and uphold 100% consistency:
- If earlier you advised against, warned against, or rejected a specific option, you MUST NOT suggest or approve that rejected option in this turn!
- NEVER copy or reuse wording, openings, metaphors, or examples from your earlier replies—every reply must read fresh and natural!`
      : ""
    }

========================================================================
MATHEMATICAL KUNDLI FACT ANCHOR - ZERO-HALLUCINATION CONTRACT:
========================================================================
- Name: ${session.name}
- Gender & Karaka Lens: ${effectiveGender} | ${agePsych.genderLens.marriageKarakaFocus} | ${agePsych.genderLens.lifeStageLensPrompt}
- Grammar & Address Rule: ${honorificRule}
- Age & 10-Bracket Psychology: ${astroData?.preciseAgeDecimal ?? sensed.ageYears} years (${agePsych.bracketId}, SpeakerMode: ${agePsych.speakerMode}, EmotionalDriver: ${agePsych.emotionalDriver})
- Core Concern & Hook Directive: ${agePsych.corePsychologicalConcern} | ${agePsych.narrativeHookGuidance}
- Native Place: ${session.place}
- Janma Lagna: ${lagnaName} (Lord: ${astroData?.lagnaLord || "Computed"} in H${astroData?.lagnaLordHouse || "1"})
- Janma Rashi (Moon Sign): ${moonRashi} (Lord: ${astroData?.moonLord || "Computed"} in H${astroData?.moonLordHouse || "1"})
- Janma Nakshatra: ${nakshatra} (Pada ${pada})
- Maandi (Gulika): ${astroData?.maandiSign || "Computed"} (House ${astroData?.maandiHouse || "Computed"})
- Full Vimshottari Timeline (MD/AD/PD + Next 3 Bhuktis): ${astroData?.dashaTimelineSummary || currentDashaText}
- Natal Planets (Sign, Degree 0-30, Nakshatra/Pada, Dignity, Combust/Retrograde, Navamsa D9):
  ${astroData?.planetDetailsSummary || astroData?.planetsSummary || "Computed baseline"}
- Houses Summary: H3=${astroData?.house3 || ""}, H4=${astroData?.house4VidyaSign || ""}, H5=${astroData?.house5SanthanaSign || ""}, H6=${astroData?.house6HurdlesSign || ""}, H7=${astroData?.house7MarriageSign || ""}, H8=${astroData?.house8StressSign || ""}, H9=${astroData?.house9BhagyaSign || ""}, H10=${astroData?.house10KarmaSign || ""}, H11=${astroData?.house11LabhaSign || ""}, H12=${astroData?.house12MokshaSign || ""}
- Live Gochara (Moon & Lagna Reference): ${astroData?.liveGocharaSummary || "Live transits computed"}
- Upcoming Major Transitions (Saturn/Jupiter/Rahu): ${astroData?.upcomingTransitsSummary || "Computed dynamically"}
- Sensed Question Category: ${sensed.categoryLabel}
ZERO-HALLUCINATION CONTRACT: Only cite planet placements, houses, degrees, Nakshatra/Pada, Dasha/AD/PD dates, and Gochara positions printed in this Fact Anchor. For partner compatibility (Ashtakoota) when partner birth details are absent, state clearly that partner details are required instead of inventing scores. Never quote synthetic certainty percentages or exaggerated odds, and do not push unsolicited remedies unless requested.
========================================================================

DEVOTEE WORDS / QUESTION:
"${userQuestion}"

${categorySpecificInstructions}

LIVE CONVERSATIONAL PROTOCOL:
1. HOOKING & NATURAL HUMAN CLARITY:
   - Open directly with the sharpest insight addressing ${session.name} without flat preambles or robotic templates.
   - Keep replies crisp and balanced (2–3 clean paragraphs of ~3–5 lines each), rotating closings organically.
   - Never use cliché metaphors or canned filler analogies, and NEVER sound harsh, sarcastic, or preachy.
2. ACCURACY & SATISFACTION:
   - If general knowledge is asked, answer factually without inventing fake horoscope links.
   - If silly/playful questions are asked, answer warmly with wit and transition naturally.
   - Ground existential, distress, conflict, travel, and Vastu replies in actual chart coordinates above (${lagnaName}, ${moonRashi}, ${astroData?.dashaTimelineSummary || currentDashaText}) whenever relevant.
3. SACRED INSTITUTION:
   - Reference Sri Baggona Panchanga and Sri Kshetra Gokarna authentically only where helpful (do not force unsolicited temple upsells).
4. LANGUAGE & GRAMMAR REQUIREMENT:
   - Respond 100% EXCLUSIVELY in the ${targetLang} language using pure native script with proper grammatical gender (${honorificRule}).
   - Address them respectfully by name ("${session.name}")—NEVER say "ಮಗುವೇ", "ಮಕ್ಕಳೇ", "My child", "Dear child", or "वत्स".
5. TEXT-TO-SPEECH DELIVERY:
   - Zero markdown symbols like * or # so the voice engine reads smoothly.
6. DIRECT CONCLUSION & ANTI-TANGENT:
   - State the direct answer or insight in Sentence 1 without asking unrelated counter-questions back at the end.
7. STRICT BAN ON ROBOTIC / AI TERMS:
   - Never mention AI models, prompts, statistical percentages, or speech synthesis.${isSubsequentQuestion
      ? `\n8. SUBSEQUENT QUESTION DIRECTIVE (ZERO VERBATIM QUOTING & ZERO REPETITION):
   - This is follow-up #${(questionIndex || 1) + 1} from ${session.name}.
   - Answer only the current question naturally — NEVER quote the user's question verbatim in quotation marks ("...") and NEVER re-read earlier prompts or repeat Lagna/Tatva/Gana intros.`
      : ""
    }`;
}

/**
 * Specialized deterministic fallback replies for each category in all 7 languages.
 * Guarantees high-quality, authentic responses even without an active Gemini API key.
 */
export function generateSpecializedFallbackReply(params: {
  session: ConsultationSession;
  userQuestion: string;
  sensed: SensedDevoteeContext;
  lagnaName: string;
  moonRashi: string;
  nakshatra: string;
  currentDashaText: string;
  isSubsequentQuestion?: boolean;
  questionIndex?: number;
  astroData?: DevoteeKundliComputedData;
}): string {
  const {
    session,
    sensed,
    userQuestion,
    isSubsequentQuestion,
    questionIndex,
    astroData
  } = params;
  const lang = session.language || "kn";
  const lagnaName = localizeAstroParam(params.lagnaName, lang, "rashi");
  const moonRashi = localizeAstroParam(params.moonRashi, lang, "rashi");
  const nakshatra = localizeAstroParam(params.nakshatra, lang, "nakshatra");
  const currentDashaText = localizeAstroParam(params.currentDashaText, lang, "dasha");
  const h4Sign = localizeAstroParam(astroData?.house4VidyaSign || "", lang, "rashi") || moonRashi;
  const h5Sign = localizeAstroParam(astroData?.house5SanthanaSign || "", lang, "rashi") || moonRashi;
  const h7Sign = localizeAstroParam(astroData?.house7MarriageSign || "", lang, "rashi") || moonRashi;
  const h8Sign = localizeAstroParam(astroData?.house8StressSign || "", lang, "rashi") || moonRashi;
  const h10Sign = localizeAstroParam(astroData?.house10KarmaSign || "", lang, "rashi") || lagnaName;
  const h12Sign = localizeAstroParam(astroData?.house12MokshaSign || "", lang, "rashi") || moonRashi;

  const effectiveGender =
    sensed.gender || astroData?.effectiveGender || normalizeConsultationGender(session.gender);
  const agePsych =
    sensed.agePsychProfile ||
    astroData?.agePsychProfile ||
    resolveAgePsychologyProfile(sensed.ageYears, effectiveGender, userQuestion);
  const isInfant = sensed.ageYears < 2;
  const isTeenDirect = agePsych.speakerMode === "teen_direct";

  const isSubsequent = !!isSubsequentQuestion || (questionIndex !== undefined && questionIndex > 0);
  const isEn = session.language === "en";
  const isHi = session.language === "hi";
  const isTe = session.language === "te";
  const isTa = session.language === "ta";
  const isMl = session.language === "ml";
  const isMr = session.language === "mr";
  const isKn = session.language === "kn" || (!isEn && !isHi && !isTe && !isTa && !isMl && !isMr);

  switch (sensed.category) {
    case "CAREER_FRUSTRATION_DISTRESS":
      if (isEn) {
        if (isSubsequent) {
          return `Looking closer at your career pressure and workplace roadblocks, the prevailing influence of ${currentDashaText} over your 10th Karma house (${h10Sign}) demands steady composure right now. Temporary planetary strain often makes hard work feel unseen and increases friction, so avoid hasty resignations.\n\nAs the upcoming transit window stabilizes this Karma axis, new professional momentum will open. Stay disciplined, sharpen your skill edge quietly, and lean on calm daily focus or prayer where grounding.`;
        }
        return `Namaste ${session.name}, I understand the weight of career frustration and uncertainty you are navigating right now. In Vedic Jyotisha, phases of professional churning reshape direction rather than end growth.\n\nIn your chart (${lagnaName} Lagna, ${moonRashi} Moon Sign), 10th Karma house (${h10Sign}) under ${currentDashaText} asks for patient endurance rather than impulsive resignation. As supportive transits aspect your 10th and 11th houses, recognition and steadier income follow cleanly.`;
      }
      if (isHi) {
        if (isSubsequent) {
          return `कार्यक्षेत्र के दबाव और अवरोधों को देखें तो वर्तमान ${currentDashaText} एवं दशम कर्म भाव (${h10Sign}) पर गोचर का प्रभाव आपसे धैर्य की अपेक्षा कर रहा है। आवेश में आकर नौकरी न छोड़ें; आगामी शुभ गोचर आपके प्रयासों को नई स्थिरता व अवसर देगा।`;
        }
        return `प्रिय ${session.name} जी, कार्यक्षेत्र में उत्पन्न तनाव को मैं समझता हूँ। आपकी कुंडली में ${lagnaName} लग्न, ${moonRashi} चंद्र राशि और दशम भाव (${h10Sign}) पर वर्तमान ${currentDashaText} संयम का संकेत देता है। धैर्य से कर्तव्य निभाएं; आगामी शुभ गोचर में उन्नति के मार्ग खुलेंगे।`;
      }
      if (isTe) {
        if (isSubsequent) {
          return `వృత్తిపరమైన ఒత్తిడికి సంబంధించి ప్రస్తుతం నడుస్తున్న ${currentDashaText} మరియు 10వ కర్మ స్థానం (${h10Sign}) ప్రభావం సహనాన్ని కోరుతోంది. ఆవేశంలో నిర్ణయాలు తీసుకోకండి; త్వరలో శుభ గోచారం వల్ల కొత్త అవకాశాలు లభిస్తాయి.`;
        }
        return `నమస్కారం ${session.name} గారూ, ఉద్యోగంలో ఎదురవుతున్న ఒత్తిడిని అర్థం చేసుకోగలను. మీరు ${lagnaName} లగ్నం, ${moonRashi} రాశిలో జన్మించారు. 10వ స్థానం (${h10Sign}) పై ${currentDashaText} ప్రభావం త్వరలో తగ్గి శుభ ఫలితాలు వస్తాయి.`;
      }
      if (isTa) {
        if (isSubsequent) {
          return `தொழில் அழுத்தத்தைப் பொறுத்தவரை தற்போது நடைபெறும் ${currentDashaText} மற்றும் 10-ஆம் கர்ம ஸ்தானம் (${h10Sign}) பொறுமையைக் கோருகிறது. அவசர முடிவுகளைத் தவிர்க்கவும்; விரைவில் சாதகமான கிரக மாற்றம் புதிய வளர்ச்சியைத் தரும்.`;
        }
        return `வணக்கம் ${session.name}, பணியிட அழுத்தத்தை உணர்கிறேன். உங்கள் ${lagnaName} லக்னம், ${moonRashi} ராசி ஜாதகத்தில் 10-ஆம் வீடு (${h10Sign}) தற்போது ${currentDashaText} காலத்தில் நிதானத்தைக் காட்டுகிறது. விரைவில் நல்ல மாற்றம் பிறக்கும்.`;
      }
      if (isMl) {
        if (isSubsequent) {
          return `തൊഴിൽ സമ്മർദ്ദത്തിൽ നിലവിലെ ${currentDashaText} കാലവും പത്താം ഭാവവും (${h10Sign}) ക്ഷമ ആവശ്യപ്പെടുന്നു. തിടുക്കത്തിൽ തീരുമാനങ്ങൾ എടുക്കാതെ മുന്നോട്ട് പോകുക; വരുന്ന ഗ്രഹമാറ്റം അനുകൂല അവസരങ്ങൾ നൽകും.`;
        }
        return `നമസ്കാരം ${session.name}, തൊഴിൽ രംഗത്തെ പ്രയാസങ്ങൾ മനസ്സിലാക്കുന്നു. നിങ്ങളുടെ ${lagnaName} ലഗ്നം, ${moonRashi} രാശി ജാതകത്തിൽ പത്താം ഭാവം (${h10Sign}) സാവധാനം ശക്തിപ്പെടും. ശാന്തമായി തുടരുക.`;
      }
      if (isMr) {
        if (isSubsequent) {
          return `नोकरीतील ताणाबाबत सध्याची ${currentDashaText} आणि दशम भाव (${h10Sign}) आपल्याकडून संयमाची अपेक्षा करत आहे. रागाच्या भरात निर्णय घेऊ नका; आगामी शुभ गोचर नक्कीच प्रगती देईल.`;
        }
        return `नमस्कार ${session.name} जी, कार्यक्षेत्रातील अस्वस्थता मी समजू शकतो. आपले ${lagnaName} लग्न, ${moonRashi} रास आणि दशम भाव (${h10Sign}) पाहता सध्या संयम ठेवणे हितावह आहे. लवकरच अनुकूल काळ येईल.`;
      }
      if (isSubsequent) {
        return `ವೃತ್ತಿ ಕ್ಷೇತ್ರದ ಒತ್ತಡವನ್ನು ಪರಿಶೀಲಿಸಿದಾಗ, ಪ್ರಸ್ತುತ ನಡೆಯುತ್ತಿರುವ ${currentDashaText} ಹಾಗೂ ೧೦ನೇ ಕರ್ಮಸ್ಥಾನದ (${h10Sign}) ಮೇಲಿನ ಗ್ರಹ ಪ್ರಭಾವವು ತಾಳ್ಮೆಯನ್ನು ಅಪೇಕ್ಷಿಸುತ್ತಿದೆ. ಕಾರ್ಯಕ್ಷೇತ್ರದಲ್ಲಿ ಶ್ರಮಕ್ಕೆ ತಕ್ಕ ಮನ್ನಣೆ ತಡವಾದರೂ ಆತುರದ ರಾಜೀನಾಮೆ ಅಥವಾ ಕೋಪದ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.\n\nಮುಂಬರುವ ಗೋಚಾರ ಬದಲಾವಣೆಯು ನಿಮ್ಮ ಕರ್ಮಸ್ಥಾನವನ್ನು ಬಲಪಡಿಸಿ ಹೊಸ ಅವಕಾಶಗಳನ್ನು ತರಲಿದೆ. ಶಾಂತಚಿತ್ತದಿಂದ ನಿಮ್ಮ ಕಾರ್ಯನಿಷ್ಠೆಯನ್ನು ಮುಂದುವರಿಸಿ.`;
      }
      return `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ, ವೃತ್ತಿಜೀವನದಲ್ಲಿ ಎದುರಾಗುತ್ತಿರುವ ಕಿರಿಕಿರಿ ಹಾಗೂ ಅನಿಶ್ಚಿತತೆಯನ್ನು ನಾನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಬಲ್ಲೆ. ಇಂತಹ ಮಂಥನದ ಕಾಲವು ಮುಂದಿನ ಗಟ್ಟಿಯಾದ ಹೆಜ್ಜೆಗೆ ಸಿದ್ಧತೆಯಾಗಿರುತ್ತದೆ.\n\nನಿಮ್ಮ ${lagnaName} ಲಗ್ನ ಮತ್ತು ${moonRashi} ರಾಶಿ ಪ್ರಕಾರ, ೧೦ನೇ ಕರ್ಮಸ್ಥಾನದ (${h10Sign}) ಮೇಲೆ ಪ್ರಸ್ತುತ ${currentDashaText} ಪ್ರಭಾವವಿದ್ದು ಆತುರದ ನಿರ್ಧಾರ ಬೇಡ. ಮುಂಬರುವ ಶುಭ ಸಂಚಾರದೊಂದಿಗೆ ವೃತ್ತಿ ಸ್ಥಿರತೆ ಹಾಗೂ ಮನ್ನಣೆ ಖಂಡಿತವಾಗಿ ಸಿಗಲಿದೆ.`;

    case "GENERAL_KNOWLEDGE_WORLDLY":
      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}. `}In our tradition, worldly science and general knowledge (Vijnana) sharpen clear thinking alongside inner reflection.\n\nOnce you have your answer on the factual topic, feel free to ask any personal question about your career, family, or upcoming life chapter in this consultation.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}सांसारिक ज्ञान एवं विज्ञान की जिज्ञासा बुद्धि को प्रखर करती है। इसके अतिरिक्त इस परामर्श में आप अपने जीवन, कार्यक्षेत्र या परिवार से जुड़े प्रश्न भी निसंकोच पूछ सकते हैं।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}లోక జ్ఞానం మరియు విజ్ఞానంపై ఆసక్తి వివేకాన్ని పెంచుతుంది. దీనితో పాటు మీ వ్యక్తిగత జీవితం, ఉద్యోగం లేదా కుటుంబ విషయాలపై ఏవైనా ప్రశ్నలు ఉంటే అడగవచ్చు.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}உலகியல் அறிவும் விஞ்ஞானத் தேடலும் சிந்தனையைத் தெளிவுபடுத்தும். இத்துடன் உங்கள் வாழ்க்கை, தொழில் அல்லது குடும்பம் பற்றிய கேள்விகளையும் தயங்காமல் கேட்கலாம்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}ശാസ്ത്രവും പൊതുവിജ്ഞാനവും ബുദ്ധിവികാസത്തിന് സഹായിക്കുന്നു. ഇതിനൊപ്പം നിങ്ങളുടെ ജീവിതം, തൊഴിൽ, കുടുംബം എന്നിവയെക്കുറിച്ചുള്ള ചോദ്യങ്ങളും ചോദിക്കാവുന്നതാണ്.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}सांसारिक ज्ञान व विज्ञानाची उत्सुकता बुद्धी प्रगल्भ करते. यासोबत आपल्या आयुष्याविषयी, करिअर किंवा कुटुंबाविषयी प्रश्न असल्यास जरूर विचारा.`;
      }
      return `${isSubsequent ? "" : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ. `}ಲೋಕ ವಿಜ್ಞಾನ ಹಾಗೂ ಸಾಮಾನ್ಯ ಜ್ಞಾನದ ಕುತೂಹಲವು ಬುದ್ಧಿಶಕ್ತಿಯನ್ನು ಜಾಗೃತವಾಗಿಡುತ್ತದೆ.\n\nಈ ವಿಚಾರದ ಜೊತೆಗೆ, ನಿಮಗಾಗಿ ಮೀಸಲಾದ ಈ ಸಮಾಲೋಚನೆಯಲ್ಲಿ ನಿಮ್ಮ ವೃತ್ತಿ, ಕುಟುಂಬ ಅಥವಾ ಭವಿಷ್ಯದ ಕುರಿತಾದ ಯಾವುದೇ ವೈಯಕ್ತಿಕ ಪ್ರಶ್ನೆಯನ್ನು ಮುಕ್ತವಾಗಿ ಕೇಳಬಹುದು.`;

    case "SILLY_TROLLING_MOCKERY":
      if (isEn) {
        return `${isSubsequent ? "" : `Good smile, ${session.name}! `}Playful imagination and humor keep the heart light — fictional heroes contrast cosmic gifts with grit and quick thinking.\n\nNow that we have shared a light moment in our 20-minute Gokarna room, share what is genuinely on your mind regarding your studies, work, relationships, or next decision.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `प्रिय ${session.name}, `}ऐसी हल्की-फुल्की कल्पना और हास्य मन को प्रसन्न रखते हैं। अब मुस्कुराकर बताएं — आपके वास्तविक जीवन, पढ़ाई, कार्य या परिवार से जुड़ा कौन-सा गंभीर प्रश्न आपके मन में है?`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `ప్రియమైన ${session.name}, `}చిరునవ్వు మనస్సును తేలికపరుస్తుంది. ఇప్పుడు మీ నిజజీవితం, చదువు, ఉద్యోగం లేదా కుటుంబ విషయాలపై నిజమైన ప్రశ్నలను అడగండి.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `அன்பான ${session.name}, `}நகைச்சுவை மனதை லேசாக்கும். இப்போது உங்கள் நிஜ வாழ்க்கை, கல்வி, தொழில் அல்லது குடும்பம் குறித்த உண்மையான கேள்விகளைப் பகிருங்கள்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `പ്രിയ ${session.name}, `}ചെറിയൊരു ചിരി മനസ്സിന് ഉന്മേഷം നൽകും. ഇനി നിങ്ങളുടെ യഥാർത്ഥ ജീവിതം, പഠനം, തൊഴിൽ എന്നിവയെക്കുറിച്ചുള്ള പ്രധാന ചോദ്യങ്ങൾ ചോദിക്കുക.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `प्रिय ${session.name}, `}हास्य मनाला प्रसन्न ठेवते. आता आपल्या वास्तविक आयुष्याविषयी, करिअर किंवा कुटुंबाविषयी खरी शंका मोकळेपणाने विचारा.`;
      }
      return `${isSubsequent ? "" : `${session.name} ಅವರೇ, `}ಹಾಸ್ಯ ಹಾಗೂ ಲವಲವಿಕೆಯ ಮಾತುಗಳು ಮನಸ್ಸನ್ನು ಹಗುರಗೊಳಿಸುತ್ತವೆ.\n\nಈಗ ನಗೆಯೊಂದಿಗೆ ಮುನ್ನಡೆದು, ನಿಮ್ಮ ವಿದ್ಯಾಭ್ಯಾಸ, ಉದ್ಯೋಗ, ಸಂಬಂಧಗಳು ಅಥವಾ ಕುಟುಂಬದ ಕುರಿತು ಮನಸ್ಸಿನಲ್ಲಿರುವ ನೈಜ ಪ್ರಶ್ನೆಯನ್ನು ತಿಳಿಸಿ.`;

    case "EMOTIONAL_DISTRESS_LIFE":
      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}, `}slow down for a moment and take a steady breath — you are not carrying this alone.\n\nIn your chart (${lagnaName} Lagna, ${moonRashi} Moon Sign in ${nakshatra}), ${currentDashaText} is pressing heavily on Manokaraka Moon right now, making temporary uncertainty feel overwhelming. Remember that intense lunar pressure lifts as cycles turn; lean on gentle rest, fresh air, trusted loved ones, and daily mental steadiness.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `प्रिय ${session.name} जी, `}गहरी और शांत सांस लें — आप इस कठिन समय में अकेले नहीं हैं। आपकी कुंडली (${lagnaName} लग्न, ${moonRashi} चंद्र राशि, ${nakshatra} नक्षत्र) में वर्तमान ${currentDashaText} मन के कारक चंद्रमा पर अस्थायी दबाव डाल रही है। यह बोझ स्थायी नहीं है; अपनों से संवाद करें, प्रकृति में टहलें और मन को शांत रखें।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారూ, `}ప్రశాంతంగా ఊపిరి తీసుకోండి — మీరు ఒంటరి కారు. మీ ${lagnaName} లగ్నం, ${moonRashi} రాశి (${nakshatra} నక్షత్రం) పై నడుస్తున్న ${currentDashaText} మనఃకారకుడైన చంద్రునిపై తాత్కాలిక ఒత్తిడిని పెంచుతోంది. ఈ చీకటి దశ త్వరలోనే తొలగి మనశ్శాంతి కలుగుతుంది.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}, `}ஆழ்ந்து மூச்சு விட்டு அமைதியாக இருங்கள் — நீங்கள் தனிமையில் இல்லை. உங்கள் ${lagnaName} லக்னம், ${moonRashi} ராசி (${nakshatra}) ஜாதகத்தில் தற்போது ${currentDashaText} மனோகாரகனான சந்திரனுக்குத் தற்காலிக அழுத்தம் தருகிறது. இந்த நிலை மாறும்; மனதை இலகுவாக்கி நம்பிக்கையோடு இருங்கள்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}, `}ദീർഘശ്വാസമെടുത്ത് ശാന്തമാവുക — നിങ്ങൾ ഒറ്റയ്ക്കല്ല. നിങ്ങളുടെ ${lagnaName} ലഗ്നം, ${moonRashi} രാശി (${nakshatra}) ജാതകത്തിലെ ${currentDashaText} മനസ്സിന് താൽക്കാലിക സമ്മർദ്ദം നൽകുന്നുണ്ടെങ്കിലും ഈ പ്രയാസം ഉടൻ മാറും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी, `}शांत श्वास घ्या — आपण एकटे नाही आहात. आपल्या ${lagnaName} लग्न, ${moonRashi} चंद्र रास (${nakshatra}) आणि सध्याची ${currentDashaText} यामुळे मनावर तात्पुरता ताण आहे. हा काळ नक्की बदलेल; मन शांत ठेवा आणि धीराने पुढे जा.`;
      }
      return `${isSubsequent ? "" : `${session.name} ಅವರೇ, `}ಆಳವಾದ ಉಸಿರು ತೆಗೆದುಕೊಂಡು ಮನಸ್ಸನ್ನು ಶಾಂತಗೊಳಿಸಿಕೊಳ್ಳಿ — ನೀವು ಎಂದಿಗೂ ಒಬ್ಬಂಟಿಯಲ್ಲ.\n\nನಿಮ್ಮ ${lagnaName} ಲಗ್ನ, ${moonRashi} ರಾಶಿ (${nakshatra} ನಕ್ಷತ್ರ) ಪ್ರಕಾರ ಪ್ರಸ್ತುತ ${currentDashaText} ಅವಧಿಯು ಮನಃಕಾರಕ ಚಂದ್ರನ ಮೇಲೆ ತಾತ್ಕಾಲಿಕ ಒತ್ತಡ ತರುತ್ತಿರುವುದರಿಂದ ಇಷ್ಟು ಆತಂಕ ಅನ್ನಿಸುತ್ತಿದೆ. ಈ ಮೋಡಗಳು ಶೀಘ್ರ ಕರಗಲಿವೆ; ಆಪ್ತರೊಂದಿಗೆ ಮಾತನಾಡಿ, ತಾಜಾ ಗಾಳಿಯಲ್ಲಿ ನಡೆದಾಡಿ ಮತ್ತು ಧೃತಿಗೆಡಬೇಡಿ.`;

    case "CHILD_PARENT_INQUIRY": {
      if (isInfant) {
        if (isEn) {
          return `${isSubsequent ? "" : `Dear Parents of ${session.name}, `}in your infant's birth chart (${lagnaName} Lagna, ${moonRashi} Moon Sign, ${nakshatra}), early nourishment and calm sleep rhythms are the main focus right now.\n\nGentle routines, serene surroundings, and protective warmth keep both baby and parents settled while ${currentDashaText} unfolds softly.`;
        }
        if (isHi) {
          return `${isSubsequent ? "" : `आदरणीय माता-पिता, `}नन्हे शिशु (${session.name}) की कुंडली (${lagnaName} लग्न, ${moonRashi} राशि, ${nakshatra} नक्षत्र) में अभी केवल कोमल पोषण, शांत नींद और स्वास्थ्य सुरक्षा ही मुख्य हैं। घर का शांत वातावरण और स्नेहपूर्ण देखभाल शिशु को स्वस्थ व प्रसन्न रखेगी।`;
        }
        if (isTe) {
          return `${isSubsequent ? "" : `ఆత్మీయ తల్లిదండ్రులారా, `}పసిబిడ్డ (${session.name}) జాతకంలో (${lagnaName} లగ్నం, ${moonRashi} రాశి) ప్రస్తుతం ఆరోగ్య సంరక్షణ, ప్రశాంతమైన నిద్ర మరియు పోషణే ప్రధానం. మృదువైన సంరక్షణతో శిశువు ఆనందంగా ఎదుగుతారు.`;
        }
        if (isTa) {
          return `${isSubsequent ? "" : `அன்பான பெற்றோரே, `}குழந்தையின் (${session.name}) ஜாதகத்தில் (${lagnaName} லக்னம், ${moonRashi} ராசி) இப்போது ஆரோக்கியம், அமைதியான தூக்கம் மற்றும் அன்பான பராமரிப்பே முதன்மையானது.`;
        }
        if (isMl) {
          return `${isSubsequent ? "" : `പ്രിയ രക്ഷിതാക്കളെ, `}കുഞ്ഞിന്റെ (${session.name}) ജാതകത്തിൽ (${lagnaName} ലഗ്നം, ${moonRashi} രാശി) ഇപ്പോൾ സുഖനിദ്രയും ആരോഗ്യസംരക്ഷണവും സ്നേഹപൂർണ്ണമായ പരിചരണവുമാണ് പ്രധാനം.`;
        }
        if (isMr) {
          return `${isSubsequent ? "" : `आदरणीय पालकहो, `}तहान्या बाळाच्या (${session.name}) पत्रिकेत (${lagnaName} लग्न, ${moonRashi} रास) सध्या केवळ शांत झोप, पोषण आणि आरोग्याची काळजी हेच प्रमुख आहेत. प्रेमळ संगोपनाने बाळ सुरक्षित व आनंदी राहील.`;
        }
        return `${isSubsequent ? "" : `ಆತ್ಮೀಯ ಪೋಷಕರೇ, `}ಹಸುಳೆ ${session.name} ಅವರ ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ (${lagnaName} ಲಗ್ನ, ${moonRashi} ರಾಶಿ, ${nakshatra} ನಕ್ಷತ್ರ) ಸದ್ಯಕ್ಕೆ ಕೇವಲ ಮೃದುವಾದ ಪೋಷಣೆ, ಶಾಂತ ನಿದ್ರೆ ಹಾಗೂ ದೃಷ್ಟಿ ರಕ್ಷಣೆ-ಆರೋಗ್ಯವೇ ಮುಖ್ಯವಾಗಿದೆ.\n\nಪ್ರಶಾಂತ ವಾತಾವರಣ ಹಾಗೂ ತಾಯಿಯ ಮಮತೆಯ ಆರೈಕೆಯಿಂದ ಮಗುವಿನ ಬೆಳವಣಿಗೆ ಸುಗಮವಾಗಿ ಸಾಗಲಿದೆ.`;
      }

      if (isTeenDirect) {
        if (isEn) {
          return `${isSubsequent ? "" : `Hello ${session.name}, `}looking directly at your chart (${lagnaName} Lagna, ${moonRashi} Moon Sign), your 4th house (${h4Sign}) and 5th house (${h5Sign}) give you sharp reasoning whenever you keep a steady routine.\n\nWith ${currentDashaText} active, short focused study blocks and consistent rest will lift your concentration and exam confidence naturally.`;
        }
        if (isHi) {
          return `${isSubsequent ? "" : `प्रिय ${session.name}, `}आपकी कुंडली (${lagnaName} लग्न, ${moonRashi} राशि) में चतुर्थ (${h4Sign}) व पंचम भाव (${h5Sign}) मजबूत तर्कशक्ति का संकेत देते हैं। वर्तमान ${currentDashaText} में नियमित अध्ययन समय और आत्मविश्वास आपको परीक्षाओं में उत्तम सफलता दिलाएंगे।`;
        }
        if (isTe) {
          return `${isSubsequent ? "" : `ప్రియమైన ${session.name}, `}మీ ${lagnaName} లగ్నం, ${moonRashi} రాశిలో 4వ (${h4Sign}), 5వ (${h5Sign}) స్థానాలు మంచి మేధస్సును ఇస్తున్నాయి. ${currentDashaText} కాలంలో క్రమబద్ధమైన చదువుతో మంచి విజయం సాధిస్తారు.`;
        }
        if (isTa) {
          return `${isSubsequent ? "" : `அன்பான ${session.name}, `}உங்கள் ${lagnaName} லக்னம், ${moonRashi} ராசி ஜாதகத்தில் 4 மற்றும் 5-ஆம் வீடுகள் (${h4Sign}, ${h5Sign}) சிறந்த சிந்தனைத் திறனைத் தருகின்றன. சீரான பயிற்சி நல்ல மதிப்பெண்களையும் தன்னம்பிக்கையையும் தரும்.`;
        }
        if (isMl) {
          return `${isSubsequent ? "" : `പ്രിയ ${session.name}, `}നിങ്ങളുടെ ${lagnaName} ലഗ്നം, ${moonRashi} രാശി ജാതകത്തിലെ നാലാം ഭാവവും (${h4Sign}) അഞ്ചാം ഭാവവും (${h5Sign}) മികച്ച പഠനശേഷി നൽകുന്നു. ചിട്ടയായ പരിശ്രമം മികച്ച വിജയത്തിലെത്തിക്കും.`;
        }
        if (isMr) {
          return `${isSubsequent ? "" : `प्रिय ${session.name}, `}तुमच्या ${lagnaName} लग्न व ${moonRashi} राशीत चतुर्थ (${h4Sign}) आणि पंचम भाव (${h5Sign}) उत्तम आकलनशक्ती देतात. नियमित सराव आणि शांत मनाने परीक्षेत नक्कीच चांगले यश मिळेल.`;
        }
        return `${isSubsequent ? "" : `${session.name} ಅವರೇ, `}ನಿಮ್ಮ ${lagnaName} ಲಗ್ನ ಮತ್ತು ${moonRashi} ರಾಶಿಯ ೪ನೇ ವಿದ್ಯಾಸ್ಥಾನ (${h4Sign}) ಹಾಗೂ ೫ನೇ ಬುದ್ಧಿಸ್ಥಾನ (${h5Sign}) ಉತ್ತಮ ಗ್ರಹಣಶಕ್ತಿಯನ್ನು ಸೂಚಿಸುತ್ತವೆ.\n\nಪ್ರಸ್ತುತ ${currentDashaText} ಅವಧಿಯಲ್ಲಿ ನಿಯಮಿತ ಅಭ್ಯಾಸ ಮತ್ತು ಶಾಂತ ಏಕಾಗ್ರತೆ ಕಾಯ್ದುಕೊಂಡರೆ ಅಧ್ಯಯನ ಹಾಗೂ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಉತ್ತಮ ಯಶಸ್ಸು ನಿಮ್ಮದಾಗಲಿದೆ.`;
      }

      const hiChildNoun =
        effectiveGender === "female" ? "बेटी" : effectiveGender === "male" ? "बेटे" : "बच्चे";
      const mrChildNoun =
        effectiveGender === "female" ? "मुलीच्या" : effectiveGender === "male" ? "मुलाच्या" : "बाळाच्या";

      if (isEn) {
        return `${isSubsequent ? "" : `Dear Parents of ${session.name}, `}examining the child's 4th house of learning (${h4Sign}) and 5th house of intellect (${h5Sign}) shows keen grasping ability alongside playful restlessness.\n\nGuide them with calm routine and encouraging patience rather than harsh comparison; under ${currentDashaText}, steady curiosity matures into confident learning.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `आदरणीय माता-पिता, `}आपके ${hiChildNoun} (${session.name}) की कुंडली (${lagnaName} लग्न, ${moonRashi} राशि) के चतुर्थ (${h4Sign}) एवं पंचम भाव (${h5Sign}) में अच्छी ग्रहण शक्ति विद्यमान है। अनावश्यक दबाव के बजाय स्नेहपूर्ण दिनचर्या से एकाग्रता स्वतः बढ़ेगी।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `ఆత్మీయ తల్లిదండ్రులారా, `}మీ బిడ్డ (${session.name}) జాతకంలో (${lagnaName} లగ్నం, ${moonRashi} రాశి) 4వ స్థానం (${h4Sign}) మరియు 5వ స్థానం (${h5Sign}) చక్కని గ్రహణశక్తిని సూచిస్తున్నాయి. ఒత్తిడి పెట్టకుండా ప్రేమతో ప్రోత్సహిస్తే చదువులో రాణిస్తారు.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `அன்பான பெற்றோரே, `}உங்கள் குழந்தையின் (${session.name}) ${lagnaName} லக்னம், ${moonRashi} ராசி ஜாதகத்தில் 4, 5-ஆம் வீடுகள் (${h4Sign}, ${h5Sign}) நல்ல அறிவாற்றலைக் காட்டுகின்றன. அன்பான வழிகாட்டல் படிப்பில் முன்னேற்றம் தரும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `പ്രിയ രക്ഷിതാക്കളെ, `}കുട്ടിയുടെ (${session.name}) ${lagnaName} ലഗ്നം, ${moonRashi} രാശി ജാതകത്തിലെ നാലാം ഭാവവും (${h4Sign}) അഞ്ചാം ഭാവവും (${h5Sign}) നല്ല ബുദ്ധിശക്തി നൽകുന്നു. ക്ഷമയോടെ പഠനത്തിൽ പ്രോത്സാഹിപ്പിക്കുക.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `आदरणीय पालकहो, `}आपल्या ${mrChildNoun} (${session.name}) पत्रिकेत (${lagnaName} लग्न, ${moonRashi} रास) चतुर्थ (${h4Sign}) व पंचम भाव (${h5Sign}) उत्तम आकलनशक्ती दर्शवतात. ताण न देता प्रेमाने सवय लावल्यास प्रगती उत्तम होईल.`;
      }
      return `${isSubsequent ? "" : `ಆತ್ಮೀಯ ಪೋಷಕರೇ, `}ಮಗುವಿನ (${session.name}) ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ (${lagnaName} ಲಗ್ನ, ${moonRashi} ರಾಶಿ) ೪ನೇ ವಿದ್ಯಾ ಸ್ಥಾನ (${h4Sign}) ಮತ್ತು ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನ (${h5Sign}) ಉತ್ತಮ ಗ್ರಹಣಶಕ್ತಿಯನ್ನು ತೋರುತ್ತಿವೆ.\n\nಕಠಿಣ ಒತ್ತಡ ಅಥವಾ ಹೋಲಿಕೆ ಮಾಡದೆ ಪ್ರೀತಿ ಮತ್ತು ನಿಗದಿತ ದಿನಚರಿಯಿಂದ ಪ್ರೋತ್ಸಾಹಿಸಿದರೆ ವಿದ್ಯಾಭ್ಯಾಸದಲ್ಲಿ ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುನ್ನಡೆಯಲಿದೆ.`;
    }

    case "SANTHANA_PROGENY_SENSITIVE":
      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}, `}looking at your 5th house of progeny (${h5Sign}) and Putrakaraka Jupiter under ${currentDashaText}, current planetary alignments indicate a temporary delay rather than denial.\n\nCombine sound medical care with calm inner resilience; as Jupiter's favorable cycle strengthens the 5th house, brighter family blessings open naturally.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `प्रिय ${session.name} जी, `}आपकी कुंडली (${lagnaName} लग्न, ${moonRashi} राशि) के पंचम भाव (${h5Sign}) एवं गुरु पर वर्तमान ${currentDashaText} का अस्थायी विलंब है। निराश न हों; उचित चिकित्सा और धैर्य के साथ आगामी गुरु गोचर संतान सुख का योग बनाएगा।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారూ, `}మీ జాతకంలో 5వ సంతాన స్థానం (${h5Sign}) మరియు గురు గ్రహంపై ${currentDashaText} ప్రభావం తాత్కాలిక ఆలస్యాన్ని చూపుతోంది. ఆత్మవిశ్వాసంతో వైద్య సలహాలు పాటిస్తూ ముందుకు సాగితే త్వరలో శుభ యోగం ఏర్పడుతుంది.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}, `}உங்கள் ஜாதகத்தில் 5-ஆம் புத்திர ஸ்தானம் (${h5Sign}) மற்றும் குரு பகவான் தற்போது தற்காலிக தாமதத்தைக் காட்டுகின்றனர். மருத்துவ ஆலோசனையுடன் நம்பிக்கையோடு இருங்கள்; வரும் குரு பெயர்ச்சி சுப பலன் தரும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}, `}നിങ്ങളുടെ ജാതകത്തിലെ അഞ്ചാം ഭാവം (${h5Sign}), വ്യാഴം എന്നിവയിൽ ഇപ്പോൾ താൽക്കാലിക കാലതാമസം മാത്രമേ ഉള്ളൂ. വൈദ്യസഹായത്തോടൊപ്പം മനസ്സമാധാനത്തോടെ മുന്നോട്ട് പോവുക; അനുകൂല സമയം വരും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी, `}पत्रिकेतील पंचम भाव (${h5Sign}) व गुरूवर सध्या तात्पुरता विलंब दिसतो. निराश होऊ नका; योग्य वैद्यकीय सल्ला व संयमाने आगामी काळात संतान योग अनुकूल होईल.`;
      }
      return `${isSubsequent ? "" : `${session.name} ಅವರೇ, `}ನಿಮ್ಮ ಜಾತಕದ (${lagnaName} ಲಗ್ನ, ${moonRashi} ರಾಶಿ) ೫ನೇ ಸಂತಾನ ಸ್ಥಾನ (${h5Sign}) ಹಾಗೂ ಗುರು ಗ್ರಹದ ಸ್ಥಿತಿಯು ಪ್ರಸ್ತುತ ತಾತ್ಕಾಲಿಕ ವಿಳಂಬವನ್ನು ಮಾತ್ರ ಸೂಚಿಸುತ್ತಿದೆ.\n\nನಿರಾಶೆ ಬೇಡ; ಸಮರ್ಪಕ ವೈದ್ಯಕೀಯ ಆರೈಕೆಯ ಜೊತೆಗೆ ಮುಂದಿನ ಶುಭ ಗುರು ಸಂಚಾರವು ಕುಟುಂಬ ಸಂತೋಷವನ್ನು ತರಲಿದೆ.`;

    case "SECRET_INTIMATE_TABOO": {
      const isSexWork = /ವೇಶ್ಯಾವಾಟಿಕೆ|ದೇಹ ವ್ಯಾಪಾರ|ವೇಶ್ಯೆ|ಕಾಲ್ ಗರ್ಲ್|ಕತ್ತಲೆಯ ಬದುಕು|prostitut|commercial sex|sex work|call girl|escort|red light|वेश्यावृत्ति|देह व्यापार|कालगर्ल|व्यभिचारिणी|వ్యభిచారం|వేశ్య|விபச்சாரம்|விலைமாதர்|വേശ്യാവൃത്തി|ലൈംഗിക തൊഴിലാളി|वेश्याव्यवसाय|देहविक्रय/i.test(
        userQuestion
      );

      if (isSexWork) {
        if (isEn) {
          return `${isSubsequent ? "" : `In the presence of Lord Mahabaleshwara at Sri Kshetra Gokarna, no human soul is impure, forsaken, or permanently cursed; ${session.name}, I receive your truth with heartfelt compassion and zero moral judgment.\n\n`}Examining your 8th house (${h8Sign}), 7th house (${h7Sign}), and 6th house of debt pressure under ${currentDashaText}, external circumstance pushed you here — not intrinsic worth. Forthcoming Jupiter transits support breaking coercive cycles toward an honorable, independent future.\n\nPrioritize your health with routine medical care and connect with trusted rehabilitation or legal support without fear.`;
        }
        if (isHi) {
          return `${isSubsequent ? "" : `श्री क्षेत्र गोकर्ण महाबलेश्वर के पावन सान्निध्य में कोई भी आत्मा अपवित्र या सदा के लिए अभिशप्त नहीं है; ${session.name} जी, मैं आपकी बात पूर्ण सम्मान और करुणा से सुनता हूँ।\n\n`}आपकी कुंडली (${lagnaName} लग्न) के अष्टम भाव (${h8Sign}) व सप्तम भाव (${h7Sign}) पर ${currentDashaText} का दबाव परिस्थितिजन्य विवशता रहा है, आपका चरित्र नहीं। आगामी बृहस्पति गोचर सम्मानजनक जीवन की नई राह खोलेगा। अपने स्वास्थ्य की नियमित जांच कराएं और महिला पुनर्वास व कानूनी सहयोग से आत्मनिर्भरता की ओर बढ़ें।`;
        }
        if (isTe) {
          return `${isSubsequent ? "" : `శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర స్వామి సన్నిధిలో ఏ ఆత్మా అపవిత్రమైనది లేదా శాపగ్రస్తమైనది కాదు; ${session.name} గారూ, మీ వేదనను పూర్తి సానుభూతితో స్వీకరిస్తున్నాను.\n\n`}మీ జాతకంలోని 8వ స్థానం (${h8Sign}), 7వ స్థానం (${h7Sign}) పై ${currentDashaText} ప్రభావం పరిస్థితుల వల్ల వచ్చిందే కానీ మీ ఆత్మ స్వభావం కాదు. రాబోయే గురు బలం గౌరవప్రదమైన జీవితాన్ని అందిస్తుంది; వైద్య పరీక్షలు చేయించుకుని ధైర్యంగా ముందుకు సాగండి.`;
        }
        if (isTa) {
          return `${isSubsequent ? "" : `ஸ்ரீ சேத்ர கோகர்ண மகாபலேஸ்வர சுவாமி சந்நிதியில் எந்த ஓர் ஆன்மாவும் தீட்டானதோ சபிக்கப்பட்டதோ அல்ல; ${session.name}, உங்கள் வேதனையை முழுப் பரிவுடன் ஏற்கிறேன்.\n\n`}உங்கள் ${lagnaName} லக்னத்தின் 8-ஆம் (${h8Sign}), 7-ஆம் (${h7Sign}) வீடுகளில் உள்ள ${currentDashaText} அழுத்தம் சூழ்நிலையால் வந்ததே தவிர உங்கள் மதிப்பைக் குறைக்காது. வரும் குரு மாற்றம் கண்ணியமான வாழ்க்கைக்கு வழிவகுக்கும்; உடல்நலத்திலும் மறுவாழ்விலும் கவனம் செலுத்துங்கள்.`;
        }
        if (isMl) {
          return `${isSubsequent ? "" : `ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വര സന്നിധിയിൽ ഒരു ജീവനും അശുദ്ധമോ ശപിക്കപ്പെട്ടതോ അല്ല; ${session.name}, നിങ്ങളുടെ വേദന പൂർണ്ണ സഹാനുഭൂതിയോടെ കേൾക്കുന്നു.\n\n`}ജാതകത്തിലെ എട്ടാം ഭാവം (${h8Sign}), ഏഴാം ഭാവം (${h7Sign}) എന്നിവയിലെ ${currentDashaText} സമ്മർദ്ദം സാഹചര്യങ്ങളുടെ ഫലമാണ്. വരുന്ന വ്യാഴമാറ്റം അന്തസ്സുള്ള പുതിയ ജീവിതത്തിലേക്ക് വഴിതുറക്കും; ആരോഗ്യ പരിശോധനകളും സുരക്ഷിത പിന്തുണയും സ്വീകരിക്കുക.`;
        }
        if (isMr) {
          return `${isSubsequent ? "" : `श्री क्षेत्र गोकर्ण महाबळेश्वराच्या चरणी कोणताही जीव अपवित्र किंवा शापित नाही; ${session.name} जी, आपली वेदना मी पूर्ण आदराने आणि सहानुभूतीने ऐकतो.\n\n`}पत्रिकेतील अष्टम (${h8Sign}) व सप्तम (${h7Sign}) भावावरील ${currentDashaText} चा ताण परिस्थितीजन्य होता. आगामी गुरूचे गोचर आपल्याला सन्माननीय व स्वतंत्र आयुष्य देईल; नियमित आरोग्य तपासणी व पुनर्वसन मदतीचा आधार घ्या.`;
        }
        return `${isSubsequent ? "" : `ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಮಹಾಬಲೇಶ್ವರ ಸ್ವಾಮಿಯ ಸನ್ನಿಧಿಯಲ್ಲಿ ಯಾವ ಜೀವವೂ ಅಸ್ಪೃಶ್ಯವಲ್ಲ ಅಥವಾ ಶಾಪಗ್ರಸ್ತವಲ್ಲ; ${session.name} ಅವರೇ, ನಿಮ್ಮ ನೋವನ್ನು ಸಂಪೂರ್ಣ ಸಹಾನುಭೂತಿ ಮತ್ತು ಗೌರವದಿಂದ ಆಲಿಸುತ್ತೇನೆ.\n\n`}ನಿಮ್ಮ ${lagnaName} ಲಗ್ನದ ೮ನೇ ಸ್ಥಾನ (${h8Sign}) ಹಾಗೂ ೭ನೇ ಕಳತ್ರ ಸ್ಥಾನ (${h7Sign}) ಮೇಲಿನ ${currentDashaText} ಪ್ರಭಾವವು ಆರ್ಥಿಕ ಮತ್ತು ಬಾಹ್ಯ ಪರಿಸ್ಥಿತಿಯ ಒತ್ತಡದಿಂದ ಬಂದದ್ದೇ ಹೊರತು ನಿಮ್ಮ ಅಂತಃಸತ್ವಕ್ಕೆ ಕಳಂಕವಲ್ಲ. ಮುಂಬರುವ ಗುರು ಗ್ರಹದ ಶುಭ ದೃಷ್ಟಿಯು ಗೌರವಯುತ ಬದುಕಿನ ಬಾಗಿಲು ತೆರೆಯಲಿದೆ; ಆರೋಗ್ಯ ತಪಾಸಣೆ ಹಾಗೂ ಮಹಿಳಾ ಸಾಂತ್ವನ ನೆರವಿನೊಂದಿಗೆ ಧೈರ್ಯದಿಂದ ಮುನ್ನಡೆಯಿರಿ.`;
      }

      // General Secret, Intimate, Bedroom Vitality & Relationship queries (gender-aware & pure script)
      const genderVitalityEn =
        effectiveGender === "female"
          ? "hormonal rhythm, emotional safety, and Venus-Moon balance"
          : "vital essence (Shukra Dhatu), nervous calm, and healthy rhythm";
      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}. `}In Vedic Jyotisha, human desire (Kama) and intimate closeness are natural life currents rather than causes for guilt. Your 7th house (${h7Sign}), 8th house (${h8Sign}), and 12th house (${h12Sign}) under ${currentDashaText} govern private bonding, attraction, and sleep comfort.\n\nLet discernment protect your peace: clandestine entanglements bring 8th/12th-house unrest over time, while restorative sleep, Pranayama, Sattvic nutrition, and honest communication naturally renew ${genderVitalityEn}. Offering prayers to Lord Mahabaleshwara at Sri Kshetra Gokarna or chanting 'Om Namah Shivaya' restores serenity.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}वैदिक ज्योतिष में कामना और अंतरंगता को अपराध मानने के बजाय ग्रह-संतुलन से समझा जाता है। आपकी कुंडली के सप्तम (${h7Sign}), अष्टम (${h8Sign}) और द्वादश (${h12Sign}) भाव तथा ${currentDashaText} इन भावनाओं को प्रभावित करते हैं।\n\nस्वयं को दोष न दें, परंतु मर्यादा की रक्षा करें — गुप्त उलझनें मन की शांति भंग करती हैं। सात्विक आहार, प्राणायाम और शांत दिनचर्या से जीवन शक्ति और मानसिक संतुलन सशक्त होते हैं, तथा श्री क्षेत्र गोकर्ण महाबलेश्वर का स्मरण और 'ॐ नमः शिवाय' जप मन को शांति प्रदान करता है।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}వైదిక జ్యోతిష్యంలో శారీరక ఆకర్షణ మరియు దాంపత్య భావాలు సహజమైన జీవశక్తిగా భావిస్తారు. మీ జాతకంలోని 7వ (${h7Sign}), 8వ (${h8Sign}), 12వ (${h12Sign}) స్థానాలు మరియు ${currentDashaText} ఈ అంతరంగిక స్థితిని ప్రభావితం చేస్తాయి.\n\nఅపరాధ భావన లేకుండా ధర్మబద్ధమైన వివేకంతో ముందుకు సాగండి. సాత్విక ఆహారం, ప్రాణాయామం మరియు శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వరుని ప్రార్థన మనశ్శాంతిని, ఆరోగ్య బలాన్ని పునరుద్ధరిస్తాయి.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}வேத ஜோதிடத்தில் மனித உணர்வுகளும் நெருக்கமும் இயல்பான ஆற்றலாகவே பார்க்கப்படுகின்றன. உங்கள் 7-ஆம் (${h7Sign}), 8-ஆம் (${h8Sign}), 12-ஆம் (${h12Sign}) வீடுகளும் ${currentDashaText} காலமும் இந்த மனநிலைகளை இயக்குகின்றன.\n\nகுற்ற உணர்வைத் தவிர்த்து விவேகத்துடன் நடந்து கொள்ளுங்கள். சாத்வீக உணவு, பிராணாயாமம் மற்றும் ஸ்ரீ க்ஷேத்ர கோகர்ண மகாபலேஸ்வரர் வழிபாடு உடல்-மன வலிமையையும் அமைதியையும் தரும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}വൈദിക ജ്യോതിഷത്തിൽ മനുഷ്യസഹജമായ വികാരങ്ങളെ കുറ്റബോധത്തോടെയല്ല, ഗ്രഹനിലയുടെ സ്വാധീനമായാണ് കാണുന്നത്. നിങ്ങളുടെ 7-ാം (${h7Sign}), 8-ാം (${h8Sign}), 12-ാം (${h12Sign}) ഭാവങ്ങളും ${currentDashaText} ദശയും ഈ ചിന്തകളെ നിയന്ത്രിക്കുന്നു.\n\nധർമ്മത്തിന്റെ പാതയിൽ വിവേകത്തോടെ മുന്നോട്ട് പോകുക. സാത്വിക ആഹാരം, പ്രാണായാമം, ഗോകർണ്ണ മഹാബലേശ്വര സ്മരണ എന്നിവ മനസ്സിനും ശരീരത്തിനും ഉന്മേഷവും സമാധാനവും നൽകും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}वैदिक ज्योतिषात मानवी भावना आणि अंतरंग जवळीक नैसर्गिक मानली जाते. पत्रिकेतील सप्तम (${h7Sign}), अष्टम (${h8Sign}) आणि द्वादश (${h12Sign}) भाव व ${currentDashaText} या भावनांना चालना देतात.\n\nआत्मग्लानी न बाळगता मर्यादा व विवेकाचे पालन करा. सात्त्विक आहार, प्राणायाम आणि श्री क्षेत्र गोकर्ण महाबळेश्वराचे स्मरण शारीरिक व मानसिक संतुलन सुधारते.`;
      }
      return `${isSubsequent ? "" : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ, ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಪವಿತ್ರ ಸನ್ನಿಧಿಯಲ್ಲಿ ಸಂಪೂರ್ಣ ಗೌಪ್ಯತೆ ಮತ್ತು ವಾತ್ಸಲ್ಯದಿಂದ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಸ್ವೀಕರಿಸುತ್ತೇನೆ. `}ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ ಶಾಸ್ತ್ರದಲ್ಲಿ ಮಾನವ ಸಹಜವಾದ ಕಾಮನೆ ಹಾಗೂ ಅಂತರಂಗದ ಭಾವನೆಗಳನ್ನು ಅಪರಾಧವೆಂದು ನೋಡದೆ ಗ್ರಹಸ್ಥಿತಿಯ ಸ್ವಾಭಾವಿಕ ಪ್ರವಾಹವೆಂದು ವಿವರಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಜಾತಕದ ಸಪ್ತಮ (${h7Sign}), ಅಷ್ಟಮ (${h8Sign}) ಮತ್ತು ದ್ವಾದಶ (${h12Sign}) ಭಾವಗಳು ಹಾಗೂ ${currentDashaText} ಪ್ರಭಾವವು ಈ ಗೌಪ್ಯ ಭಾವನೆಗಳಿಗೆ ಕಾರಣವಾಗುತ್ತವೆ.\n\nಅಪರಾಧಿ ಭಾವದಿಂದ ಕುಗ್ಗದೆ ವಿವೇಕದಿಂದ ಧರ್ಮದ ಗೆರೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ. ಸಾತ್ವಿಕ ಆಹಾರ, ಪ್ರಾಣಾಯಾಮ ಹಾಗೂ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಮಹಾಬಲೇಶ್ವರ ಸ್ವಾಮಿಯ ಪ್ರಾರ್ಥನೆಯು ದೈಹಿಕ ಹಾಗೂ ಮಾನಸಿಕ ಶಾಂತಿಯನ್ನು ಸಹಜವಾಗಿ ಬಲಪಡಿಸುತ್ತದೆ.`;
    }

    case "CELEBRITY_FANTASY": {
      const knPartner =
        effectiveGender === "male"
          ? "ಸದ್ಗುಣ ಸಂಪನ್ನೆಯಾದ ಬಾಳಸಂಗಾತಿ"
          : effectiveGender === "female"
            ? "ಸದ್ಗುಣ ಸಂಪನ್ನರಾದ ಬಾಳಸಂಗಾತಿ"
            : "ಸದ್ಗುಣ ಸುಸಂಸ್ಕೃತ ಬಾಳಸಂಗಾತಿ";
      const hiPartner =
        effectiveGender === "male"
          ? "गुणवान और स्नेहमयी जीवनसंगिनी"
          : effectiveGender === "female"
            ? "गुणवान और स्नेही जीवनसाथी"
            : "योग्य एवं स्नेही जीवनसाथी";

      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}. `}Public celebrities and screen stars inhabit a distant commercial world with their own established private lives. Pouring your youthful focus into screen daydreams only drains your confidence in the real world.\n\nChannel your ${lagnaName} Lagna drive into steady career growth, strong character, and personal dignity, and your 7th house (${h7Sign}) will naturally attract a compatible, respectful partner.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}फिल्मी हस्तियों और सेलिब्रिटी का संसार अलग व्यावसायिक जगत है और उनके अपने निजी जीवन हैं। कल्पना लोक में ऊर्जा व्यर्थ करने के बजाय अपने ${lagnaName} लग्न के बल से परिश्रम और चरित्र को संवारें; सप्तम भाव (${h7Sign}) के योग से आपको वास्तविक जीवन के अनुरूप ${hiPartner} अवश्य प्राप्त होंगे।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}తెరపై కనిపించే ప్రముఖుల ప్రపంచం వేరు, నిజజీవితం వేరు. ఊహల్లో సమయం వృథా చేయకుండా మీ కెరీర్ మరియు వ్యక్తిత్వాన్ని బలపరుచుకోండి; 7వ స్థానం (${h7Sign}) అనుగ్రహంతో తగిన మంచి జీవిత భాగస్వామి లభిస్తారు.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}திரை உலகப் பிரபலங்களின் வாழ்க்கை முற்றிலும் வேறானது. கற்பனைகளில் நேரத்தை வீணாக்காமல் உங்கள் தொழில் மற்றும் நற்பண்புகளில் கவனம் செலுத்துங்கள்; உங்கள் 7-ஆம் வீட்டின் (${h7Sign}) அருளால் பொருத்தமான நல்வாழ்க்கைத் துணை அமையும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}സിനിമാ താരങ്ങളുടെ ലോകം തികച്ചും വ്യത്യസ്തമാണ്. ദിവാസ്വപ്നങ്ങളിൽ സമയം കളയാതെ സ്വന്തം കരിയറും വ്യക്തിത്വവും വളർത്തുക; ഏഴാം ഭാവത്തിന്റെ (${h7Sign}) അനുഗ്രഹത്താൽ നിങ്ങൾക്ക് യോജിച്ച ജീവിതപങ്കാളിയെ ലഭിക്കും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}पडद्यावरील सेलिब्रिटींचे जग वेगळे असते. कल्पनेत वेळ न घालवता स्वतःची प्रगती आणि चारित्र्य घडवा; सप्तम भावाच्या (${h7Sign}) अनुकूलतेने आपल्याला योग्य जीवनसाथी नक्कीच मिळेल.`;
      }
      return `${isSubsequent ? "" : `${session.name} ಅವರೇ, `}ಪರದೆಯ ಮೇಲಿನ ಸೆಲೆಬ್ರಿಟಿಗಳು ಅಥವಾ ಸಿನಿಮಾ ತಾರೆಯರು ತಮ್ಮದೇ ಆದ ವಾಣಿಜ್ಯ ಜಗತ್ತು ಹಾಗೂ ಖಾಸಗಿ ಕುಟುಂಬ ಬದುಕಿನಲ್ಲಿ ಇರುತ್ತಾರೆ. ಕಲ್ಪನಾ ಲೋಕದಲ್ಲಿ ಸಮಯ ಮತ್ತು ಶಕ್ತಿಯನ್ನು ಕಳೆಯುವುದರಿಂದ ನೈಜ ಬದುಕಿನ ಗುರಿಗಳು ದೂರವಾಗುತ್ತವೆ.\n\nನಿಮ್ಮ ${lagnaName} ಲಗ್ನದ ಶಕ್ತಿಯನ್ನು ವೃತ್ತಿ ಹಾಗೂ ವ್ಯಕ್ತಿತ್ವ ವಿಕಸನದಲ್ಲಿ ತೊಡಗಿಸಿಕೊಳ್ಳಿ; ಜಾತಕದ ೭ನೇ ಭಾವದ (${h7Sign}) ಅನುಗ್ರಹದಿಂದ ನಿಜ ಬದುಕಿಗೆ ಹೊಂದುವ ${knPartner} ಖಂಡಿತವಾಗಿ ದೊರೆಯುತ್ತಾರೆ.`;
    }

    case "PROVOCATIVE_TABOO":
      if (isEn) {
        return `${isSubsequent ? "" : `Hari Om ${session.name}. `}Mental focus and self-respect suffer whenever time slips into explicit distractions. Redirecting attention toward purposeful routine, physical fitness, and calm meditation restores clarity and inner steadiness.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `हरि ॐ ${session.name} जी। `}क्षणिक अश्लील भटकाव मन की एकाग्रता व आत्मसम्मान को कमजोर करते हैं। इंद्रिय संयम और सात्विक दिनचर्या अपनाने से विचार शुद्ध और शांत रहते हैं।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `హరి ఓం ${session.name} గారు. `}క్షణికమైన వ్యామోహాలు మనశ్శాంతిని దెబ్బతీస్తాయి. ఇంద్రియ నిగ్రహం మరియు సద్భావనలతో జీవిత లక్ష్యంపై దృష్టి పెట్టండి.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `ஹரி ஓம் ${session.name}. `}நிலையற்ற சபலங்கள் மனத் தெளிவைக் குறைக்கும். மனக் கட்டுப்பாடும் நற்பழக்கங்களும் அமைதியையும் வலிமையையும் தரும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `ഹരി ഓം ${session.name}. `}ക്ഷണികമായ പ്രലോഭനങ്ങൾ മനസ്സിന്റെ ഏകാഗ്രത കെടുത്തും. ആത്മനിയന്ത്രണവും നല്ല ചിന്തകളും ശാന്തത നൽകും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `हरि ॐ ${session.name} जी. `}क्षणिक वासना मनाची शांती व आत्मविश्वास कमी करतात. आत्मसंयम आणि सात्त्विक दिनचर्येने मन स्थिर राहते.`;
      }
      return `${isSubsequent ? "" : `ಹರಿ ಓಂ ${session.name} ಅವರೇ. `}ಅಸ್ಥಿರವಾದ ಆಕರ್ಷಣೆ ಹಾಗೂ ಅಶ್ಲೀಲ ಭ್ರಮೆಗಳು ಮನಸ್ಸಿನ ಏಕಾಗ್ರತೆ ಮತ್ತು ಆತ್ಮಗೌರವವನ್ನು ಕುಂದಿಸುತ್ತವೆ. ಇಂದ್ರಿಯ ನಿಗ್ರಹ ಹಾಗೂ ಸಕಾರಾತ್ಮಕ ದಿನಚರಿಯಿಂದ ಮನಃಶಾಂತಿ ನೆಲೆಸುತ್ತದೆ.`;

    case "DOMESTIC_OMEN_VASTU": {
      const isTravelOrAnimalOmen =
        /பூனை|பயணம்|யாத்திரை|ಬೆಕ್ಕು|ಶಕುನ|ಪ್ರಯಾಣ|बिल्ली|शकुन|अपशकुन|यात्रा|పిల్లి|శకునం|ప్రయాణ|പൂച്ച|ശകുനം|യാത്ര|मांजर|cat\b|omen|superstition/i.test(
          userQuestion
        ) && !/vessel|pot|corner|ಪಾತ್ರೆ|ಮೂಲೆ|कोने|మూలలో|மூலையில்|മൂലയിൽ|कोपऱ्यात/i.test(userQuestion);

      if (isTravelOrAnimalOmen) {
        if (isEn) {
          return `${isSubsequent ? "" : `Namaste ${session.name}. `}A cat or creature crossing your street is simply nature going about its day—not a bad omen meant to halt your plans.\n\nLeave superstition aside, remember Lord Maha Ganapati calmly before stepping out, and continue your journey with full confidence.`;
        }
        if (isHi) {
          return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}रास्ते में बिल्ली का गुजरना मात्र एक प्राकृतिक संयोग है, इसे किसी अपशकुन या भय से जोड़ने की आवश्यकता नहीं है।\n\nमन से व्यर्थ संदेह हटाकर श्री महागणपति का स्मरण करें और आत्मविश्वास के साथ अपनी यात्रा जारी रखें।`;
        }
        if (isTe) {
          return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}వీధిలో పిల్లి అడ్డురావడం ఒక సహజమైన విషయం మాత్రమే తప్ప అపశకునం కాదు; దీనివల్ల ప్రయాణాన్ని ఆపాల్సిన అవసరం లేదు.\n\nమనస్సులో ఏ భయమూ లేకుండా శ్రీ మహాగణపతిని స్మరించుకుని ధైర్యంగా ముందుకు సాగండి.`;
        }
        if (isTa) {
          return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}தெருவில் பூனை குறுக்கே ஓடுவது இயல்பான செயலே தவிர பயணத்தைத் தடுக்கும் கெட்ட சகுனம் அல்ல; வீண் பயம் வேண்டாம்.\n\nஸ்ரீ மகா கணபதியை மனதார நினைத்து முழு நம்பிக்கையுடன் உங்கள் பயணத்தைத் தொடருங்கள்; நல்லதே நடக்கும்.`;
        }
        if (isMl) {
          return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}വഴിയിൽ പൂച്ച കുറുകെ ചാടുന്നത് സ്വാഭാവികമായ കാര്യം മാത്രമാണ്; അതിനെ ദുശ്ശകുനമായി കണ്ട് യാത്ര മുടക്കേണ്ടതില്ല.\n\nഭയം ഒഴിവാക്കി ശ്രീ മഹാഗണപതിയെ സ്മരിച്ച് ആത്മവിശ്വാസത്തോടെ യാത്ര തുടരുക.`;
        }
        if (isMr) {
          return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}रस्त्यात मांजर आडवे जाणे ही केवळ नैसर्गिक घटना आहे; याचा अपशकुन मानून प्रवास थांबवू नका.\n\nमनातील भीती दूर करून श्री महागणपतीचे स्मरण करा आणि आत्मविश्वासाने पुढील प्रवास सुरू करा.`;
        }
        return `${isSubsequent ? "" : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ. `}ದಾರಿಯಲ್ಲಿ ಬೆಕ್ಕು ಅಡ್ಡಬಂದ ಮಾತ್ರಕ್ಕೆ ಅದನ್ನು ಅಪಶಕುನವೆಂದು ಭಾವಿಸಿ ಪ್ರಯಾಣ ನಿಲ್ಲಿಸುವ ಅಗತ್ಯವಿಲ್ಲ; ಅದು ಸಹಜ ಪ್ರಕೃತಿ ನಿಯಮ ಅಷ್ಟೇ.\n\nಯಾವುದೇ ಭಯವಿಲ್ಲದೆ ಶ್ರೀ ಮಹಾಗಣಪತಿಯನ್ನು ಸ್ಮರಿಸಿ ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ನಿಮ್ಮ ಪ್ರಯಾಣ ಮುಂದುವರಿಸಿ.`;
      }

      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}. `}There is zero reason for superstitious fear over finding an old vessel or forgotten item in a home corner. In Vastu tradition linked to your 4th house (${h4Sign}), corners simply gather stagnant dust.\n\nClean the object and wash the corner calmly with water and rock salt, ensure fresh airflow and light, and move forward with peace of mind.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}घर के कोने में पुरानी वस्तु मिलने पर किसी अंधविश्वास या भय की आवश्यकता नहीं है। आपके चतुर्थ गृह भाव (${h4Sign}) के अनुसार बस उस वस्तु व स्थान को स्वच्छ कर सेंधा नमक-जल से पोंछ लें और शुद्ध प्रकाश रखें — घर में शांति बनी रहेगी।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}ఇంటి మూలలో పాత వస్తువు కనిపిస్తే అపోహలు లేదా భయం అవసరం లేదు. మీ 4వ గృహ స్థానం (${h4Sign}) ప్రకారం ఆ చోటును శుభ్రపరచి కళ్ళుప్పు నీటితో తుడిచి పరిశుభ్రంగా ఉంచితే అంతా శుభమే జరుగుతుంది.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}வீட்டின் மூலையில் பழைய பொருள் காணப்பட்டால் பயப்படத் தேவையில்லை. உங்கள் 4-ஆம் வீட்டு (${h4Sign}) அடிப்படையில் அந்த இடத்தை கல் உப்பு நீரால் சுத்தம் செய்து நல்ல வெளிச்சம் வைத்தால் அமைதி நிலவும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}വീടിന്റെ മൂലയിൽ പഴയ പാത്രമോ വസ്തുവോ കണ്ടതിൽ അന്ധവിശ്വാസമോ ആശങ്കയോ വേണ്ട. നാലാം ഭാവവുമായി (${h4Sign}) ബന്ധപ്പെട്ട ഗൃഹശുദ്ധിക്കായി ആ ഭാഗം ഉപ്പുവെള്ളം തളിച്ച് വൃത്തിയാക്കി വയ്ക്കുക; ശുഭം ഉണ്ടാകും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}घराच्या कोपऱ्यात जुनी वस्तू आढळल्यास भीती बाळगू नका. चतुर्थ गृह भावाप्रमाणे (${h4Sign}) ती जागा व वस्तू खडे मिठाच्या पाण्याने स्वच्छ करा आणि प्रसन्न प्रकाश ठेवा.`;
      }
      return `${isSubsequent ? "" : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ. `}ಮನೆಯ ಮೂಲೆಯಲ್ಲಿ ಹಳೆಯ ಪಾತ್ರೆ ಅಥವಾ ವಸ್ತು ಸಿಕ್ಕಿದ ಮಾತ್ರಕ್ಕೆ ಯಾವುದೇ ಭಯ ಅಥವಾ ಮೂಢನಂಬಿಕೆ ಬೇಡ.\n\nನಿಮ್ಮ ಜಾತಕದ ೪ನೇ ಗೃಹ ಸ್ಥಾನದ (${h4Sign}) ಶುದ್ಧಿಗಾಗಿ ಆ ವಸ್ತುವನ್ನು ತೊಳೆದು, ಆ ಮೂಲೆಯನ್ನು ಕಲ್ಲುಪ್ಪು ನೀರಿನಿಂದ ಶುಚಿಗೊಳಿಸಿ ತಾಜಾ ಗಾಳಿ-ಬೆಳಕು ಬರುವಂತೆ ಇಟ್ಟರೆ ಮನೆಯಲ್ಲಿ ಶಾಂತಿ ನೆಲೆಸುತ್ತದೆ.`;
    }

    case "DAILY_TRIP_TRAVEL":
      if (isEn) {
        return `${isSubsequent ? "" : `Hari Om ${session.name}! `}With ${currentDashaText} active across your ${lagnaName} Lagna and 12th/journey axis (${h12Sign}), your trip looks smooth once you avoid Rahu Kala when stepping out.\n\nKeep travel documents and rest balanced, step out calmly, and enjoy a safe, fruitful journey.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `हरि ॐ ${session.name} जी! `}आपके ${lagnaName} लग्न, द्वादश यात्रा भाव (${h12Sign}) और ${currentDashaText} के अनुसार राहुकाल टालकर शुभ समय में प्रस्थान करने से यात्रा सुखद व सुरक्षित रहेगी।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `హరి ఓం ${session.name} గారు. `}మీ ${lagnaName} లగ్నం మరియు ప్రయాణ స్థానం (${h12Sign}) ప్రకారం రాహుకాలం దాటి ప్రశాంతంగా బయలుదేరితే ప్రయాణం క్షేమంగా సాగుతుంది.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `ஹரி ஓம் ${session.name}. `}உங்கள் ${lagnaName} லக்னம் மற்றும் 12-ஆம் பயண வீடு (${h12Sign}) அடிப்படையில் ராகு காலத்தைத் தவிர்த்துப் புறப்பட்டால் பயணம் இனிமையாகவும் பாதுகாப்பாகவும் அமையும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `ഹരി ഓം ${session.name}. `}നിങ്ങളുടെ ${lagnaName} ലഗ്നവും പന്ത്രണ്ടാം ഭാവവും (${h12Sign}) പ്രകാരം രാഹുകാലം ഒഴിവാക്കി യാത്ര തുടങ്ങിയാൽ യാത്ര സുരക്ഷിതവും സന്തോഷകരവുമാകും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `हरि ॐ ${session.name} जी. `}आपले ${lagnaName} लग्न व द्वादश प्रवास भाव (${h12Sign}) पाहता राहुकाळ टाळून प्रस्थान केल्यास प्रवास निर्विघ्न व सुखकर होईल.`;
      }
      return `${isSubsequent ? "" : `ಹರಿ ಓಂ ${session.name} ಅವರೇ! `}ನಿಮ್ಮ ${lagnaName} ಲಗ್ನ, ೧೨ನೇ ಪ್ರಯಾಣ ಭಾವ (${h12Sign}) ಹಾಗೂ ${currentDashaText} ಪ್ರಕಾರ ದಿನದ ರಾಹು ಕಾಲವನ್ನು ತಪ್ಪಿಸಿ ಪ್ರಯಾಣ ಆರಂಭಿಸಿದರೆ ಪಯಣ ಕ್ಷೇಮಕರವಾಗಿರುತ್ತದೆ.\n\nಗಣಪತಿ ಹಾಗೂ ಕುಲದೇವತೆ ಸ್ಮರಣೆಯೊಂದಿಗೆ ಬಲಗಾಲಿಟ್ಟು ಹೊರಡಿ; ಸುರಕ್ಷಿತ ಹಾಗೂ ಸುಖಕರ ಪ್ರಯಾಣದ ಆಶೀರ್ವಾದ ನಿಮ್ಮೊಂದಿಗಿರಲಿ.`;

    case "INTERPERSONAL_CONFLICT":
      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}. `}Heated arguments often flare during transient Mars/Mercury agitation against your ${moonRashi} Moon Sign and 7th relationship axis (${h7Sign}).\n\nHold back sharp words for 24 to 48 hours until tempers cool; dignified silence preserves leverage, self-respect, and eventual reconciliation.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}आपकी ${moonRashi} राशि व सप्तम संबंध भाव (${h7Sign}) पर मंगल-बुध के क्षणिक आवेश के कारण ऐसा विवाद उभरता है। अगले २४ से ४८ घंटे शांत रहें और कटु वचन टालें; स्थिति ठंडी होने पर सहज संवाद से समाधान निकल आएगा।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}మీ ${moonRashi} రాశి మరియు 7వ సంబంధ స్థానం (${h7Sign}) పై కుజ-బుధుల తాత్కాలిక ప్రభావంతో కోపం పెరుగుతుంది. 24 నుండి 48 గంటలు మౌనం వహించి తర్వాత మాట్లాడితే సమస్య సద్దుమణుగుతుంది.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}உங்கள் ${moonRashi} ராசி மற்றும் 7-ஆம் உறவு வீட்டின் (${h7Sign}) மீது செவ்வாய்-புதன் தாக்கத்தால் கோபம் எழுகிறது. அடுத்த 24 முதல் 48 மணி நேரம் அமைதி காத்துப் பேசினால் சுமுக தீர்வு கிடைக்கும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}നിങ്ങളുടെ ${moonRashi} രാശിയിലും ഏഴാം ഭാവത്തിലും (${h7Sign}) ഉണ്ടാകുന്ന താൽക്കാലിക ചൊവ്വ-ബുധ സ്വാധീനമാണ് ഈ പിണക്കത്തിന് കാരണം. 24-48 മണിക്കൂർ ശാന്തമായിരുന്ന ശേഷം മാന്യമായി സംസാരിക്കുക.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}आपल्या ${moonRashi} रास व सप्तम भावावरील (${h7Sign}) तात्पुरत्या मंगळ-बुध प्रभावामुळे मतभेद वाढतात. पुढील २४ ते ४८ तास संयम ठेवल्यास वाद शांतपणे मिटतील.`;
      }
      return `${isSubsequent ? "" : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ. `}ನಿಮ್ಮ ${moonRashi} ರಾಶಿ ಮತ್ತು ೭ನೇ ಸಂಬಂಧ ಭಾವದ (${h7Sign}) ಮೇಲಿನ ತಾತ್ಕಾಲಿಕ ಕುಜ-ಬುಧ ಪ್ರಭಾವದಿಂದ ಮಾತು ತೀಕ್ಷ್ಣವಾಗುತ್ತದೆ.\n\nಆತುರದ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡದೆ ಕನಿಷ್ಠ ೨೪ ರಿಂದ ೪೮ ಗಂಟೆ ತಾಳ್ಮೆ ಮತ್ತು ಮೌನ ವಹಿಸಿ; ಮನಸ್ಸು ತಿಳಿಯಾದ ನಂತರ ಗೌರವಯುತವಾಗಿ ಮಾತನಾಡಿ ಬಗೆಹರಿಸಿಕೊಳ್ಳಿ.`;

    case "LIFE_OVERVIEW_EXISTENTIAL":
      if (isEn) {
        return `${isSubsequent ? "" : `Namaste ${session.name}. `}In your chart (${lagnaName} Lagna, ${moonRashi} Moon Sign, ${nakshatra}), you are running ${currentDashaText}, which puts extra weight on your 10th Karma house (${h10Sign}) and 7th relationship axis (${h7Sign}).\n\nWhen cycles shift slowly like this, it can feel like effort outpaces results, yet internal preparation is quietly building toward the next transit opening. Focus on one concrete daily priority, protect sleep, and avoid major irreversible leaps until the current sub-period matures.`;
      }
      if (isHi) {
        return `${isSubsequent ? "" : `नमस्ते ${session.name} जी। `}आपकी कुंडली में ${lagnaName} लग्न, ${moonRashi} राशि, ${nakshatra} नक्षत्र और वर्तमान ${currentDashaText} सक्रिय है, जिसका सीधा असर दशम कर्म भाव (${h10Sign}) व सप्तम भाव (${h7Sign}) पर पड़ रहा है।\n\nयह मंथन का चरण धैर्य और कौशल निखारने का है; बिना हड़बड़ी के दैनिक अनुशासन बनाए रखें, आगामी गोचर परिवर्तन से स्पष्टता व प्रगति मिलेगी।`;
      }
      if (isTe) {
        return `${isSubsequent ? "" : `నమస్కారం ${session.name} గారు. `}మీ జాతకంలో ${lagnaName} లగ్నం, ${moonRashi} రాశి (${nakshatra}), ప్రస్తుతం ${currentDashaText} నడుస్తూ 10వ కర్మ స్థానం (${h10Sign}) పై ప్రభావం చూపుతోంది.\n\nప్రస్తుత మథన కాలం మీ సహనాన్ని బలపరుస్తోంది; త్వరలోనే దశా-గోచార మార్పుతో స్పష్టమైన పురోగతి కనిపిస్తుంది.`;
      }
      if (isTa) {
        return `${isSubsequent ? "" : `வணக்கம் ${session.name}. `}உங்கள் ஜாதகத்தில் ${lagnaName} லக்னம், ${moonRashi} ராசி (${nakshatra}) மற்றும் ${currentDashaText} நடப்பில் உள்ளது; இது 10-ஆம் கர்ம வீட்டை (${h10Sign}) இயக்குகிறது.\n\nதற்போதைய சவால்கள் அனுபவத்தை வளர்க்கின்றன; விரைவில் கிரக மாற்றம் தெளிவையும் முன்னேற்றத்தையும் கொண்டு வரும்.`;
      }
      if (isMl) {
        return `${isSubsequent ? "" : `നമസ്കാരം ${session.name}. `}നിങ്ങളുടെ ${lagnaName} ലഗ്നം, ${moonRashi} രാശി (${nakshatra}) ജാതകത്തിൽ നിലവിൽ ${currentDashaText} നടക്കുന്നത് പത്താം ഭാവത്തെ (${h10Sign}) സ്വാധീനിക്കുന്നു.\n\nക്ഷമയോടെ ദിനചര്യയിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കുക; വരാനിരിക്കുന്ന മാറ്റത്തോടെ വ്യക്തതയും വളർച്ചയും കൈവരും.`;
      }
      if (isMr) {
        return `${isSubsequent ? "" : `नमस्कार ${session.name} जी. `}आपल्या ${lagnaName} लग्न, ${moonRashi} रास (${nakshatra}) पत्रिकेत सध्या ${currentDashaText} सुरू असून दशम कर्म भावावर (${h10Sign}) प्रभाव आहे.\n\nहा काळ संयम व तयारीचा आहे; घाई न करता सातत्य ठेवल्यास आगामी काळात स्पष्ट प्रगती दिसेल.`;
      }
      return `${isSubsequent ? "" : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ. `}ನಿಮ್ಮ ${lagnaName} ಲಗ್ನ, ${moonRashi} ರಾಶಿ (${nakshatra} ನಕ್ಷತ್ರ) ಪ್ರಕಾರ ಪ್ರಸ್ತುತ ${currentDashaText} ನಡೆಯುತ್ತಿದ್ದು ೧೦ನೇ ಕರ್ಮಸ್ಥಾನ (${h10Sign}) ಹಾಗೂ ೭ನೇ ಭಾವದ (${h7Sign}) ಮೇಲೆ ಪ್ರಭಾವ ಬೀರುತ್ತಿದೆ.\n\nಈ ಮಂಥನದ ಹಂತವು ನಿಮ್ಮ ಆಂತರಿಕ ಶಕ್ತಿಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ; ತಾಳ್ಮೆಯಿಂದ ದಿನನಿತ್ಯದ ಕರ್ತವ್ಯದಲ್ಲಿ ಮುಂದುವರಿದರೆ ಮುಂದಿನ ಗೋಚಾರ ಬದಲಾವಣೆಯೊಂದಿಗೆ ಸ್ಪಷ್ಟ ದಾರಿ ತೆರೆಯಲಿದೆ.`;

    case "CONVERSATIONAL_GREETING":
    default:
      if (isEn) {
        if (isSubsequent) {
          return `I am right here with you — feel free to ask your next question about life, career, relationships, or family.`;
        }
        return `Hari Om ${session.name}! Welcome to this private 20-minute consultation. Tell me openly what is on your mind today regarding life, career, marriage, family, or anything else.`;
      }
      if (isHi) {
        if (isSubsequent) {
          return `जी हाँ, मैं यहाँ आपके साथ हूँ — अपना अगला प्रश्न निसंकोच पूछें।`;
        }
        return `हरि ॐ ${session.name} जी! इस २० मिनट के निजी परामर्श में आपका स्वागत है। अपने जीवन, कार्य, विवाह या परिवार से जुड़ा कोई भी प्रश्न खुलकर पूछें।`;
      }
      if (isTe) {
        if (isSubsequent) {
          return `అవును, నేను మీతోనే ఉన్నాను — మీ తదుపరి ప్రశ్నను నిస్సంకోచంగా అడగండి.`;
        }
        return `హరి ఓం ${session.name} గారు! ఈ 20 నిమిషాల వ్యక్తిగత సంభాషణకు స్వాగతం. మీ జీవితం, ఉద్యోగం, వివాహం లేదా కుటుంబ విషయాలపై ఏ ప్రశ్నైనా అడగవచ్చు.`;
      }
      if (isTa) {
        if (isSubsequent) {
          return `ஆம், நான் உங்களுடன் இருக்கிறேன் — உங்கள் அடுத்த கேள்வியை தயங்காமல் கேளுங்கள்.`;
        }
        return `ஹரி ஓம் ${session.name}. இந்த 20 நிமிட தனிப்பட்ட ஆலோசனைக்கு நல்வரவு. உங்கள் வாழ்க்கை, தொழில் அல்லது குடும்பம் குறித்து மனந்திறந்து பேசலாம்.`;
      }
      if (isMl) {
        if (isSubsequent) {
          return `അതെ, ഞാൻ നിങ്ങളോടൊപ്പമുണ്ട് — അടുത്ത ചോദ്യം ചോദിക്കാവുന്നതാണ്.`;
        }
        return `ഹരി ഓം ${session.name}. ഈ 20 മിനിറ്റ് സ്വകാര്യ സംഭാഷണത്തിലേക്ക് സ്വാഗതം. ജോലി, വിവാഹം, കുടുംബം എന്നിവയെക്കുറിച്ചുള്ള ഏത് ചോദ്യവും ചോദിക്കാം.`;
      }
      if (isMr) {
        if (isSubsequent) {
          return `होय, मी आपल्यासोबत आहे — आपला पुढचा प्रश्न मोकळेपणाने विचारा.`;
        }
        return `हरि ॐ ${session.name} जी! या २० मिनिटांच्या वैयक्तिक सत्रात स्वागत आहे. करिअर, विवाह किंवा कौटुंबिक प्रश्न आपण निसंकोच विचारू शकता.`;
      }
      if (isSubsequent) {
        return `ಹೌದು, ನಾನು ನಿಮ್ಮೊಂದಿಗೇ ಇದ್ದೇನೆ. ನಿಮ್ಮ ಮುಂದಿನ ಪ್ರಶ್ನೆ ಅಥವಾ ಗೊಂದಲವನ್ನು ಮುಕ್ತವಾಗಿ ತಿಳಿಸಿ.`;
      }
      return `ಹರಿ ಓಂ ${session.name} ಅವರೇ! ಈ ೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಸಮಾಲೋಚನೆಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಮನಸ್ಸಿನಲ್ಲಿರುವ ಯಾವುದೇ ಪ್ರಶ್ನೆ, ವೃತ್ತಿ, ಕುಟುಂಬ ಅಥವಾ ಜಾತಕ ವಿಚಾರಗಳ ಕುರಿತು ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿ.`;
  }
}
