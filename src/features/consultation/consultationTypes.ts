/**
 * Baggona Panchanga - 20-Minute Timed Consultation Session Types
 * Supports 7 Languages: Kannada, English, Hindi, Telugu, Tamil, Malayalam, Marathi
 * Complete Vedic Precision Type Definitions, Devotee Question Logs, Reviews & Telemetry
 */

import { convertTextIfLanguageDiffers } from "../../utils/transliterator";

export type ConsultationLanguage = "kn" | "en" | "hi" | "te" | "ta" | "ml" | "mr";

export type ConsultationStatus = "pending" | "active" | "expired" | "deleted";

export type ConsultationGender = "male" | "female" | "other" | "unspecified";

export type ConsultationPaymentStatus = "paid" | "trial" | "free" | "pending";

export type ConsultationPackageTier =
  | "trial"
  | "standard"
  | "extension"
  | "family"
  | "vip"
  | "karma";

/**
 * Normalizes multilingual / abbreviated gender strings into canonical ConsultationGender values.
 */
export function normalizeConsultationGender(raw?: string | null): ConsultationGender {
  if (!raw || typeof raw !== "string") return "unspecified";
  const v = raw.trim().toLowerCase();
  if (!v) return "unspecified";

  if (
    v === "m" ||
    v === "male" ||
    v === "man" ||
    v === "boy" ||
    v === "purusha" ||
    v === "ಪುರುಷ" ||
    v === "ಗಂಡು" ||
    v === "पुरुष" ||
    v === "पु" ||
    v === "పురుషుడు" ||
    v === "ஆண்" ||
    v === "പുരുഷൻ" ||
    v === "पुल्लिंग"
  ) {
    return "male";
  }

  if (
    v === "f" ||
    v === "female" ||
    v === "woman" ||
    v === "girl" ||
    v === "stri" ||
    v === "stree" ||
    v === "ಸ್ತ್ರೀ" ||
    v === "ಹೆಣ್ಣು" ||
    v === "ಮಹಿಳೆ" ||
    v === "महिला" ||
    v === "स्त्री" ||
    v === "म" ||
    v === "స్త్రీ" ||
    v === "మహిళ" ||
    v === "பெண்" ||
    v === "സ്ത്രീ" ||
    v === "स्त्रीलिंग"
  ) {
    return "female";
  }

  if (
    v === "o" ||
    v === "other" ||
    v === "non-binary" ||
    v === "nonbinary" ||
    v === "transgender" ||
    v === "ಇತರೆ" ||
    v === "अन्य" ||
    v === "इतर" ||
    v === "ఇతర" ||
    v === "மற்றவை" ||
    v === "മറ്റുള്ളവ"
  ) {
    return "other";
  }

  return "unspecified";
}

export interface ConsultationLanguageMeta {
  code: ConsultationLanguage;
  nativeName: string;
  englishName: string;
  speechLocale: string;
  sampleGreeting: string;
  inputPlaceholder: string;
  speakingIndicator: string;
  aiReviewingIndicator: string;
}

export const CONSULTATION_LANGUAGES: ConsultationLanguageMeta[] = [
  {
    code: "kn",
    nativeName: "ಕನ್ನಡ",
    englishName: "Kannada",
    speechLocale: "kn-IN",
    sampleGreeting: "ನಮಸ್ಕಾರ, ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ದೈವಜ್ಞ ಸಮಾಲೋಚನೆಗೆ ಸ್ವಾಗತ.",
    inputPlaceholder: "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಧ್ವನಿ ಮೂಲಕ ಮಾತನಾಡಿ...",
    speakingIndicator: "ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ನಡೆಯುತ್ತಿದೆ... (ಮಾತನಾಡಿ)",
    aiReviewingIndicator: "✨ ಶ್ರೀರಾಮ್ ಪಂಡಿತರು ಜಾತಕ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ..."
  },
  {
    code: "en",
    nativeName: "English",
    englishName: "English",
    speechLocale: "en-IN",
    sampleGreeting: "Namaste, Welcome to Baggona Panchanga Vedic Astrological Consultation.",
    inputPlaceholder: "Type your question here or speak via mic...",
    speakingIndicator: "Voice recording active... (Speak now)",
    aiReviewingIndicator: "✨ Sri Shreeram Pandit is reviewing your horoscope..."
  },
  {
    code: "hi",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    speechLocale: "hi-IN",
    sampleGreeting: "नमस्ते, श्री बग्गोण पंचांग वैदिक ज्योतिष परामर्श में आपका स्वागत है।",
    inputPlaceholder: "अपना प्रश्न यहाँ लिखें या बोलकर पूछें...",
    speakingIndicator: "ध्वनि रिकॉर्डिंग जारी है... (बोलिए)",
    aiReviewingIndicator: "✨ श्रीराम पंडित जी आपकी जन्मकुंडली का विश्लेषण कर रहे हैं..."
  },
  {
    code: "te",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    speechLocale: "te-IN",
    sampleGreeting: "నమస్కారం, శ్రీ బగ్గోణ పంచాంగ జ్యోతిష్య సంప్రదింపులకు స్వాగతం.",
    inputPlaceholder: "మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి లేదా మాట్లాడండి...",
    speakingIndicator: "వాయిస్ రికార్డింగ్ నడుస్తోంది... (మాట్లాడండి)",
    aiReviewingIndicator: "✨ శ్రీరామ్ పండితులు మీ జాతకాన్ని పరిశీలిస్తున్నారు..."
  },
  {
    code: "ta",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    speechLocale: "ta-IN",
    sampleGreeting: "வணக்கம், ஸ்ரீ பக்கோண பஞ்சாங்க ஜோதிட ஆலோசனையில் உங்களை வரவேற்கிறோம்.",
    inputPlaceholder: "உங்கள் கேள்வியை இங்கே தட்டச்சு செய்யவும் அல்லது பேசவும்...",
    speakingIndicator: "குரல் பதிவு செயலில் உள்ளது... (பேசவும்)",
    aiReviewingIndicator: "✨ ஸ்ரீராம் பண்டிதர் உங்கள் ஜாதகத்தை ஆராய்கிறார்..."
  },
  {
    code: "ml",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    speechLocale: "ml-IN",
    sampleGreeting: "നമസ്കാരം, ശ്രീ ബഗ്ഗോണ പഞ്ചാംഗ ജ്യോതിഷ കൺസൾട്ടേഷനിലേക്ക് സ്വാഗതം.",
    inputPlaceholder: "നിങ്ങളുടെ ചോദ്യം ഇവിടെ ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ സംസാരിക്കുക...",
    speakingIndicator: "വോയ്‌സ് റെക്കോർഡിംഗ് സജീവമാണ്... (സംസാരിക്കുക)",
    aiReviewingIndicator: "✨ ശ്രീറാം പണ്ഡിറ്റ് അങ്ങയുടെ ജാതകം പരിശോധിക്കുന്നു..."
  },
  {
    code: "mr",
    nativeName: "मराठी",
    englishName: "Marathi",
    speechLocale: "mr-IN",
    sampleGreeting: "नमस्कार, श्री बग्गोण पंचांग वैदिक ज्योतिष सल्लामसलतीमध्ये आपले स्वागत आहे.",
    inputPlaceholder: "आपला प्रश्न येथे टाइप करा किंवा आवाजाने विचारा...",
    speakingIndicator: "व्हॉइस रेकॉर्डिंग चालू आहे... (बोला)",
    aiReviewingIndicator: "✨ श्रीराम पंडित जी आपल्या जन्मपत्रिकेचे विश्लेषण करत आहेत..."
  }
];

export interface ActiveDoshaCardData {
  doshaId: string;
  doshaName: string;
  technicalWhy: string;
  currentLifeProblems: string;
  recommendedPooja: string;
  priestName: string;
  priestPhone: string;
}

export interface ConsultationChartBasis {
  lagna: string;
  moonSign: string;
  nakshatra: string;
  pada: number;
  currentDasha: string;
  shaniTransit: string;
  guruTransit: string;
  retrogradePlanets: string[];
  activeDoshaName?: string;
  groundingVerified: boolean;
  engineLabel: string;
  categoryLabel?: string;
  nextTransitHighlight?: string;
}

export interface ConsultationChatMessage {
  id: string;
  sender: "user" | "astrologer";
  text: string;
  timestamp: string; // ISO string
  spokenLang?: string;
  intent?: string;
  hasDosha?: boolean;
  doshaName?: string;
  doshaParihara?: string;
  activeDoshaCard?: ActiveDoshaCardData;
  chartBasis?: ConsultationChartBasis;
}

export interface ConsultationRulingRecord {
  domain:
  | "ABROAD_SETTLEMENT"
  | "MARRIAGE"
  | "EDUCATION"
  | "SANTHANA"
  | "HEALTH"
  | "PROPERTY_ASSET"
  | "CAREER_FINANCE"
  | "BUSINESS_VS_JOB"
  | "DEBT_FINANCIAL_RELIEF"
  | "LEGAL_COURT_CASE"
  | "GOVERNMENT_JOB"
  | "GEMSTONE_REMEDY"
  | "GENERAL";
  questionSummary: string;
  primaryVerdict: string;
  rejectedOptions: string[];
  approvedOptions: string[];
  remedyPrescribed?: string;
  timestamp?: string;
}

export interface ConsultationSession {
  id: string; // unique token e.g. "bgn_cst_abcdef123"
  name: string;
  dob: string; // "YYYY-MM-DD"
  tob: string; // "HH:mm"
  place: string;
  lat: number;
  lng: number;
  timezone: number;
  language: ConsultationLanguage;
  createdAt: string; // ISO string
  status: ConsultationStatus;
  startedAt?: string | null; // ISO string when user clicks Start
  expiresAt?: string | null; // startedAt + 20 minutes (or +21 minutes with bonus)
  deleteAt?: string | null; // expiresAt + 6 hours (read-only & PDF window after 20-min Q&A ends)
  userPhone?: string; // Captured before 20-min timer
  userEmail?: string; // Captured before 20-min timer
  gender?: ConsultationGender;
  paymentStatus?: ConsultationPaymentStatus;
  amountInr?: number;
  packageTier?: ConsultationPackageTier;
  razorpayOrderId?: string;
  paidExtensionsCount?: number;
  hasProvidedContact?: boolean; // Flag to show contact modal only once
  bonusMinuteClaimed?: boolean; // Max 1 bonus minute allowed (21m total)
  messages: ConsultationChatMessage[];
  durationMinutes?: number; // 20 (or 21)
  graceDeleteMinutes?: number; // 360 (6 hours after Q&A ends)
  priestName?: string; // "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್"
  priestPhone?: string; // "9972339362"
  kundliSnapshot?: {
    lagnaRashi: string;
    moonRashi: string;
    nakshatra: string;
    pada: number;
    sunRashi: string;
    currentDasha?: string;
  };
  rulingsLedger?: ConsultationRulingRecord[];
}

export interface CreateConsultationInput {
  name: string;
  dob: string;
  tob: string;
  place: string;
  lat?: number;
  lng?: number;
  timezone?: number;
  language: ConsultationLanguage;
  gender?: ConsultationGender;
  paymentStatus?: ConsultationPaymentStatus;
  amountInr?: number;
  packageTier?: ConsultationPackageTier;
  razorpayOrderId?: string;
  paidExtensionsCount?: number;
}

export const DEFAULT_PRIEST_CONTACT = {
  name: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (Shreeram Pandit)",
  phone: "9972339362",
  gokarnaLocation: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ (Baggona Panchanga, Gokarna)",
  callUri: "tel:9972339362"
};

export interface ConsultationQuestionRecord {
  id: string; // e.g. "cq_172923..."
  sessionId: string;
  userId: string; // Devotee phone number or sessionId
  userName: string;
  userPhone: string;
  userEmail?: string;
  gender?: ConsultationGender;
  question: string;
  answerSnippet: string;
  category?: string;
  hasDosha: boolean;
  doshaName?: string;
  doshaParihara?: string;
  language: ConsultationLanguage;
  timestamp: string; // ISO string
}

export interface ConsultationReview {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  userPhone: string;
  userEmail?: string;
  gender?: ConsultationGender;
  rating: number; // 1 to 5
  feedbackText: string;
  timestamp: string; // ISO string
}

export interface DevoteeQuestionGroup {
  userId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  totalQuestions: number;
  lastActive: string;
  questions: ConsultationQuestionRecord[];
}

export interface ConsultationTelemetry {
  totalSessions: number;
  totalQuestions: number;
  totalUniqueUsers: number;
  averageRating: number;
  totalReviews: number;
  questionsByDevotee: DevoteeQuestionGroup[];
  allQuestions: ConsultationQuestionRecord[];
  allReviews: ConsultationReview[];
}

/**
 * Multilingual UI translations for Devotee Contact Modal, Timer, and 5-Star Rating & Feedback Modal
 */
export const CONSULTATION_MODAL_I18N: Record<
  ConsultationLanguage,
  {
    contactModalTitle: string;
    contactModalSubtitle: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    contactNote: string;
    submitContactBtn: string;
    phoneError: string;
    phoneMandatoryError: string;
    emailError: string;
    oneRequiredError: string;
    timerModalTitle: string;
    timerModalWarning: string;
    timerModalStrictCondition: string;
    startTimerBtn: string;
    bonusBannerTitle: string;
    bonusBannerSubtitle: string;
    addBonusBtn: string;
    sessionEndedTitle: string;
    sessionEndedMsg: string;
    callPriestBtn: string;
    tamperedLinkTitle: string;
    tamperedLinkMsg: string;
    // 5-Star Rating & Review Modal
    ratingModalTitle: string;
    ratingModalSubtitle: string;
    ratingStarsLabel: string;
    ratingCommentLabel: string;
    ratingCommentPlaceholder: string;
    submitRatingBtn: string;
    skipRatingBtn: string;
    ratingSubmittedToast: string;
    ratingTriggerBtn: string;
  }
> = {
  kn: {
    contactModalTitle: "ಭಕ್ತರ ಸಂಪರ್ಕ ವಿವರಗಳು",
    contactModalSubtitle: "ಸಮಾಲೋಚನೆ ಆರಂಭಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಕಡ್ಡಾಯ, ಇಮೇಲ್ ಐಚ್ಛಿಕ).",
    phoneLabel: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ಕಡ್ಡಾಯ)",
    phonePlaceholder: "ಉದಾ: 9876543210",
    emailLabel: "ಇಮೇಲ್ ವಿಳಾಸ (ಐಚ್ಛಿಕ)",
    emailPlaceholder: "ಉದಾ: devotee@example.com",
    contactNote: "ಈ ವಿವರಗಳು ಕೇವಲ ಒಂದು ಬಾರಿ ಮಾತ್ರ ಕೇಳಲಾಗುವುದು ಮತ್ತು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹವಾಗುತ್ತದೆ.",
    submitContactBtn: "ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ (೨೦ ನಿಮಿಷ)",
    phoneError: "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ೧೦-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    phoneMandatoryError: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸುವುದು ಕಡ್ಡಾಯವಾಗಿದೆ. ದಯವಿಟ್ಟು ೧೦-ಅಂಕಿಯ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    emailError: "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.",
    oneRequiredError: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸುವುದು ಕಡ್ಡಾಯವಾಗಿದೆ.",
    timerModalTitle: "೨೦ ನಿಮಿಷಗಳ ನಿಖರ ಸಮಾಲೋಚನೆ",
    timerModalWarning: "ಮುಂದಿನ ೨೦ ನಿಮಿಷಗಳ ಕಾಲ ನೀವು ಸಂಪೂರ್ಣ ಮುಕ್ತರಾಗಿದ್ದರೆ ಮಾತ್ರ 'ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ' ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.",
    timerModalStrictCondition: "ಒಮ್ಮೆ ಪ್ರಾರಂಭಿಸಿದ ನಂತರ, ಸಮಯವು ಹಿನ್ನೆಲೆಯಲ್ಲಿ ನಿರಂತರವಾಗಿ ಚಲಿಸುತ್ತದೆ. ೨೦ ನಿಮಿಷಗಳ ನಂತರ ಹೊಸ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಲು ಸಾಧ್ಯವಾಗುವುದಿಲ್ಲ; ಆದರೆ ಮುಂದಿನ ೬ ಗಂಟೆಗಳವರೆಗೆ ಉತ್ತರಗಳನ್ನು ಓದಲು ಮತ್ತು PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಮಾತ್ರ ಈ ಲಿಂಕ್ ಲಭ್ಯವಿರುತ್ತದೆ.",
    startTimerBtn: "ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ (೨೦ ನಿಮಿಷ)",
    bonusBannerTitle: "ಕೊನೆಯ ಕ್ಷಣದ ಬೋನಸ್ ಸಮಯ!",
    bonusBannerSubtitle: "ಸಮಾಲೋಚನೆ ಮುಕ್ತಾಯಗೊಳಿಸಲು ಹೆಚ್ಚುವರಿ +೧ ನಿಮಿಷ ಸೇರಿಸಬೇಕೆ?",
    addBonusBtn: "ಬೋನಸ್ +೧ ನಿಮಿಷ ಸೇರಿಸಿ",
    sessionEndedTitle: "ಸಮಾಲೋಚನಾ ಅವಧಿ ಮುಕ್ತಾಯಗೊಂಡಿದೆ",
    sessionEndedMsg: "ನಿಮ್ಮ ೨೦ ನಿಮಿಷಗಳ ಪ್ರಶ್ನೋತ್ತರ ಸಮಯ ಮುಕ್ತಾಯಗೊಂಡಿದೆ (ಹೊಸ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಲು ಸಾಧ್ಯವಿಲ್ಲ). ಆದರೆ ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ವೀಕ್ಷಿಸಲು ಮತ್ತು ಬಗ್ಗೋಣ ಪಂಚಾಂಗ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಮುಂದಿನ ೬ ಗಂಟೆಗಳವರೆಗೆ ಈ ಲಿಂಕ್ ಲಭ್ಯವಿರುತ್ತದೆ.",
    callPriestBtn: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ ಅವರಿಗೆ ಕರೆ ಮಾಡಿ (9972339362)",
    tamperedLinkTitle: "॥ ಅಮಾನ್ಯ ಅಥವಾ ಬದಲಾಯಿಸಲಾದ ಲಿಂಕ್ ॥",
    tamperedLinkMsg: "ಈ ಸಮಾಲೋಚನಾ ಲಿಂಕ್ ಅನ್ನು ಮಾರ್ಪಡಿಸಲಾಗಿದೆ ಅಥವಾ ಅಮಾನ್ಯವಾಗಿದೆ. ಭದ್ರತಾ ತಪಾಸಣೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಪಂಡಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    ratingModalTitle: "ನಿಮ್ಮ ಸಮಾಲೋಚನೆಗೆ ರೇಟಿಂಗ್ ನೀಡಿ",
    ratingModalSubtitle: "ನಮ್ಮ ಜ್ಯೋತಿಷ್ಯ ಸೇವೆಯನ್ನು ಮತ್ತಷ್ಟು ಉತ್ತಮಗೊಳಿಸಲು ನಿಮ್ಮ ಅಮೂಲ್ಯವಾದ ಸ್ಟಾರ್ ರೇಟಿಂಗ್ ಮತ್ತು ಅಭಿಪ್ರಾಯವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.",
    ratingStarsLabel: "ಸ್ಟಾರ್ ರೇಟಿಂಗ್ ಆಯ್ಕೆಮಾಡಿ (೧ ರಿಂದ ೫)",
    ratingCommentLabel: "ನಿಮ್ಮ ಅನಿಸಿಕೆ / ಪ್ರತಿಕ್ರಿಯೆ (ಐಚ್ಛಿಕ)",
    ratingCommentPlaceholder: "ಜ್ಯೋತಿಷ್ಯ ಸಮಾಲೋಚನೆಯ ಬಗ್ಗೆ ನಿಮ್ಮ ಅನುಭವವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...",
    submitRatingBtn: "ರೇಟಿಂಗ್ ಸಲ್ಲಿಸಿ",
    skipRatingBtn: "ನಂತರ / ಮುಚ್ಚಿ",
    ratingSubmittedToast: "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ರೇಟಿಂಗ್ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ.",
    ratingTriggerBtn: "⭐ ರೇಟಿಂಗ್ & ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ"
  },
  en: {
    contactModalTitle: "Devotee Contact Details",
    contactModalSubtitle: "Please enter your 10-digit mobile number before beginning the consultation (Mobile number is mandatory, Email is optional).",
    phoneLabel: "Mobile Number (Mandatory)",
    phonePlaceholder: "e.g. 9876543210",
    emailLabel: "Email Address (Optional)",
    emailPlaceholder: "e.g. devotee@example.com (optional)",
    contactNote: "This will only be asked once and will be securely saved to your consultation record.",
    submitContactBtn: "Start Consultation (20 Min)",
    phoneError: "Please enter a valid 10-digit mobile number.",
    phoneMandatoryError: "Mobile number is mandatory. Please enter a valid 10-digit number.",
    emailError: "Please enter a valid email address.",
    oneRequiredError: "Mobile number is mandatory.",
    timerModalTitle: "20-Minute Vedic Astrological Consultation",
    timerModalWarning: "Please click 'Start Consultation' only if you are completely free for the next 20 minutes.",
    timerModalStrictCondition: "Once started, the countdown runs continuously. After 20 minutes, asking new questions stops; however, you can read all replies and download your PDF for the next 6 hours before the link closes permanently.",
    startTimerBtn: "Start Consultation (20 Min)",
    bonusBannerTitle: "Final Moment Bonus Time!",
    bonusBannerSubtitle: "Would you like to add a bonus +1 minute to conclude your consultation?",
    addBonusBtn: "Add Bonus +1 Minute",
    sessionEndedTitle: "Consultation Session Ended",
    sessionEndedMsg: "Your 20-minute Q&A window has ended (new questions are now disabled). This link remains open in read-only mode for the next 6 hours so you can review your answers and download the Baggona Panchanga PDF.",
    callPriestBtn: "Call Shreeram Pandit (9972339362)",
    tamperedLinkTitle: "Invalid or Tampered Link",
    tamperedLinkMsg: "This consultation link is corrupted or has been altered. Integrity verification failed. Please contact the priest.",
    ratingModalTitle: "Rate Your Astrological Consultation",
    ratingModalSubtitle: "Your valuable feedback helps us refine our divine Vedic astrological guidance.",
    ratingStarsLabel: "Select Star Rating (1 to 5)",
    ratingCommentLabel: "Your Feedback / Experience (Optional)",
    ratingCommentPlaceholder: "Write your honest feedback about this consultation...",
    submitRatingBtn: "Submit Review",
    skipRatingBtn: "Later / Dismiss",
    ratingSubmittedToast: "Thank you! Your rating and feedback have been securely recorded.",
    ratingTriggerBtn: "⭐ Rate Consultation"
  },
  hi: {
    contactModalTitle: "भक्त संपर्क विवरण",
    contactModalSubtitle: "परामर्श प्रारंभ करने से पूर्व कृपया अपना १०-अंकीय मोबाइल नंबर दर्ज करें (मोबाइल नंबर अनिवार्य है, ईमेल वैकल्पिक है)।",
    phoneLabel: "मोबाइल नंबर (अनिवार्य)",
    phonePlaceholder: "उदा: 9876543210",
    emailLabel: "ईमेल पता (वैकल्पिक)",
    emailPlaceholder: "उदा: devotee@example.com (वैकल्पिक)",
    contactNote: "यह जानकारी केवल एक बार पूछी जाएगी और आपके रिकॉर्ड में सुरक्षित रूप से सहेजी जाएगी।",
    submitContactBtn: "परामर्श प्रारंभ करें (२० मिनट)",
    phoneError: "कृपया एक मान्य १०-अंकीय मोबाइल नंबर दर्ज करें।",
    phoneMandatoryError: "मोबाइल नंबर दर्ज करना अनिवार्य है। कृपया १०-अंकीय नंबर दर्ज करें।",
    emailError: "कृपया एक मान्य ईमेल पता दर्ज करें।",
    oneRequiredError: "मोबाइल नंबर प्रदान करना अनिवार्य है।",
    timerModalTitle: "२० मिनट का सटीक वैदिक परामर्श",
    timerModalWarning: "यदि आप अगले २० मिनट के लिए पूरी तरह से स्वतंत्र हैं, तभी 'परामर्श प्रारंभ करें' पर क्लिक करें।",
    timerModalStrictCondition: "एक बार शुरू होने के बाद, समय निरंतर चलता रहेगा। २० मिनट के बाद नए प्रश्न पूछना बंद हो जाएगा, परंतु अगले ६ घंटे तक आप उत्तर पढ़ सकते हैं और अपना PDF डाउनलोड कर सकते हैं।",
    startTimerBtn: "परामर्श प्रारंभ करें (२० मिनट)",
    bonusBannerTitle: "अंतिम क्षण बोनस समय!",
    bonusBannerSubtitle: "क्या आप परामर्श संपन्न करने के लिए अतिरिक्त +१ मिनट जोड़ना चाहते हैं?",
    addBonusBtn: "बोनस +१ मिनट जोड़ें",
    sessionEndedTitle: "परामर्श सत्र समाप्त",
    sessionEndedMsg: "आपका २० मिनट का प्रश्नोत्तर सत्र समाप्त हो गया है (नए प्रश्न पूछना बंद है)। आप अगले ६ घंटे तक इस लिंक से सभी उत्तर पढ़ सकते हैं और बग्गोण पंचांग PDF डाउनलोड कर सकते हैं।",
    callPriestBtn: "श्रीराम पंडित जी को कॉल करें (9972339362)",
    tamperedLinkTitle: "अमान्य अथवा संशोधित लिंक",
    tamperedLinkMsg: "यह परामर्श लिंक संशोधित या अमान्य पाया गया है। सुरक्षा जांच विफल रही। कृपया पंडित जी से संपर्क करें।",
    ratingModalTitle: "अपने परामर्श को रेटिंग दें",
    ratingModalSubtitle: "आपकी अमूल्य प्रतिक्रिया हमारी वैदिक सेवा को और उत्कृष्ट बनाने में सहायता करेगी।",
    ratingStarsLabel: "स्टार रेटिंग चुनें (१ से ५)",
    ratingCommentLabel: "आपकी राय / अनुभव (वैकल्पिक)",
    ratingCommentPlaceholder: "परामर्श के बारे में अपनी प्रतिक्रिया यहाँ लिखें...",
    submitRatingBtn: "रेटिंग जमा करें",
    skipRatingBtn: "बाद में / बंद करें",
    ratingSubmittedToast: "धन्यवाद! आपकी रेटिंग एवं समीक्षा सफलतापूर्वक दर्ज कर ली गई है।",
    ratingTriggerBtn: "⭐ परामर्श रेटिंग दें"
  },
  te: {
    contactModalTitle: "భక్తుల సంప్రదింపు వివరాలు",
    contactModalSubtitle: "సంప్రదింపులు ప్రారంభించే ముందు దయచేసి మీ 10-అంకెల మొబైల్ నంబర్‌ను నమోదు చేయండి (మొబైల్ నంబర్ తప్పనిసరి, ఈమెయిల్ ఐచ్ఛికం).",
    phoneLabel: "మొబైల్ నంబర్ (తప్పనిసరి)",
    phonePlaceholder: "ఉదా: 9876543210",
    emailLabel: "ఈమెయిల్ చిరునామా (ఐచ్ఛికం)",
    emailPlaceholder: "ఉదా: devotee@example.com (ఐచ్ఛికం)",
    contactNote: "ఈ వివరాలు ఒక్కసారి మాత్రమే అడగబడతాయి మరియు మీ రికార్డులో భద్రపరచబడతాయి.",
    submitContactBtn: "సంప్రదింపులు ప్రారంభించండి (20 నిమిషాలు)",
    phoneError: "దయచేసి సరైన 10-అంకెల మొబైల్ నంబర్‌ను నమోదు చేయండి.",
    phoneMandatoryError: "మొబైల్ నంబర్ నమోదు చేయడం తప్పనిసరి.",
    emailError: "దయచేసి సరైన ఈమెయిల్ చిరునామాను నమోదు చేయండి.",
    oneRequiredError: "మొబైల్ నంబర్ తప్పనిసరి.",
    timerModalTitle: "20 నిమిషాల వేద జ్యోతిష్య సంప్రదింపులు",
    timerModalWarning: "వచ్చే 20 నిమిషాలు మీరు పూర్తిగా అందుబాటులో ఉంటే మాత్రమే 'సంప్రదింపులు ప్రారంభించండి' బటన్‌పై క్లిక్ చేయండి.",
    timerModalStrictCondition: "ఒక్కసారి ప్రారంభించిన తర్వాత సమయం నిరంతరం నడుస్తుంది. 20 నిమిషాల తర్వాత కొత్త ప్రశ్నలు అడగడం నిలిచిపోతుంది; కానీ తదుపరి 6 గంటల వరకు సమాధానాలు చదవడానికి మరియు PDF డౌన్‌లోడ్ చేసుకోవడానికి ఈ లింక్ అందుబాటులో ఉంటుంది.",
    startTimerBtn: "సంప్రదింపులు ప్రారంభించండి (20 నిమిషాలు)",
    bonusBannerTitle: "చివరి క్షణాల బోనస్ సమయం!",
    bonusBannerSubtitle: "మీ సంప్రదింపులను ముగించడానికి అదనపు +1 నిమిషం జోడించాలనుకుంటున్నారా?",
    addBonusBtn: "బోనస్ +1 నిమిషం జోడించండి",
    sessionEndedTitle: "సంప్రదింపుల సమయం ముగిసింది",
    sessionEndedMsg: "మీ 20 నిమిషాల ప్రశ్నోత్తర సమయం ముగిసింది (కొత్త ప్రశ్నలు అడగడం సాధ్యం కాదు). కానీ తదుపరి 6 గంటల వరకు మీరు సమాధానాలను చూడటానికి మరియు బగ్గోణ పంచాంగం PDF డౌన్‌లోడ్ చేసుకోవడానికి ఈ లింక్ అందుబాటులో ఉంటుంది.",
    callPriestBtn: "శ్రీరామ్ పండిట్‌గారికి కాల్ చేయండి (9972339362)",
    tamperedLinkTitle: "చెల్లని లేదా మార్చబడిన లింక్",
    tamperedLinkMsg: "ఈ సంప్రదింపుల లింక్ మార్చబడింది లేదా చెల్లదు. భద్రతా తనిఖీ విఫలమైంది. దయచేసి పండితులను సంప్రదించండి.",
    ratingModalTitle: "మీ సంప్రదింపు అనుభవానికి రేటింగ్ ఇవ్వండి",
    ratingModalSubtitle: "మీ అభిప్రాయం మా జ్యోతిష్య సేవలను మరింత మెరుగుపరచడానికి సహాయపడుతుంది.",
    ratingStarsLabel: "స్టార్ రేటింగ్ ఎంచుకోండి (1 నుండి 5)",
    ratingCommentLabel: "మీ అభిప్రాయం / అనుభవం (ఐచ్ఛికం)",
    ratingCommentPlaceholder: "సంప్రదింపు అనుభవాన్ని ఇక్కడ రాయండి...",
    submitRatingBtn: "రేటింగ్ సమర్పించండి",
    skipRatingBtn: "తరువాత / మూసివేయండి",
    ratingSubmittedToast: "ధన్యవాదాలు! మీ రేటింగ్ మరియు సమీక్ష విజయవంతంగా నమోదయ్యాయి.",
    ratingTriggerBtn: "⭐ రేటింగ్ ఇవ్వండి"
  },
  ta: {
    contactModalTitle: "பக்தர் தொடர்பு விவரங்கள்",
    contactModalSubtitle: "ஆலோசனையைத் தொடங்குவதற்கு முன் உங்கள் 10-இலக்க மொபைல் எண்ணை உள்ளிடவும் (மொபைல் எண் கட்டாயம், மின்னஞ்சல் விருப்பமானது).",
    phoneLabel: "மொபைல் எண் (கட்டாயம்)",
    phonePlaceholder: "எ.கா: 9876543210",
    emailLabel: "மின்னஞ்சல் முகவரி (விருப்பமானது)",
    emailPlaceholder: "எ.கா: devotee@example.com (விருப்பமானது)",
    contactNote: "இந்த விவரங்கள் ஒரு முறை மட்டுமே கேட்கப்படும் மற்றும் பாதுகாப்பாக சேமிக்கப்படும்.",
    submitContactBtn: "ஆலோசனையைத் தொடங்கு (20 நிமிடம்)",
    phoneError: "சரியான 10-இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
    phoneMandatoryError: "மொபைல் எண் உள்ளிடுவது கட்டாயமாகும்.",
    emailError: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
    oneRequiredError: "மொபைல் எண் கட்டாயமானது.",
    timerModalTitle: "20 நிமிட வேத ஜோதிட ஆலோசனை",
    timerModalWarning: "அடுத்த 20 நிமிடங்களுக்கு நீங்கள் முற்றிலும் ஓய்வாக இருந்தால் மட்டுமே 'ஆலோசனையைத் தொடங்கு' பொத்தானைக் கிளிக் செய்யவும்.",
    timerModalStrictCondition: "தொடங்கியவுடன் நேரம் தொடர்ந்து இயங்கும். 20 நிமிடங்களுக்குப் பிறகு புதிய கேள்விகள் கேட்பது நிறுத்தப்படும்; ஆனால் அடுத்த 6 மணி நேரம் வரை பதில்களைப் படிக்கவும் PDF பதிவிறக்கவும் இந்த இணைப்பு பயன்படும்.",
    startTimerBtn: "ஆலோசனையைத் தொடங்கு (20 நிமிடம்)",
    bonusBannerTitle: "இறுதி நிமிட போனஸ் நேரம்!",
    bonusBannerSubtitle: "உங்கள் ஆலோசனையை முடிக்க கூடுதல் +1 நிமிடம் சேர்க்க விரும்புகிறீர்களா?",
    addBonusBtn: "போனஸ் +1 நிமிடம் சேர்",
    sessionEndedTitle: "ஆலோசனை அமர்வு முடிந்தது",
    sessionEndedMsg: "உங்கள் 20 நிமிட கேள்வி-பதில் நேரம் முடிந்துவிட்டது (புதிய கேள்விகள் அனுமதிக்கப்படாது). ஆனால் அடுத்த 6 மணி நேரம் வரை உங்கள் பதில்களைப் பார்க்கவும் பக்கோண பஞ்சாங்கம் PDF பதிவிறக்கவும் இந்த இணைப்பு பயன்படும்.",
    callPriestBtn: "ஸ்ரீராம் பண்டிதரை அழைக்கவும் (9972339362)",
    tamperedLinkTitle: "செல்லாத அல்லது மாற்றப்பட்ட இணைப்பு",
    tamperedLinkMsg: "இந்த ஆலோசனை இணைப்பு மாற்றப்பட்டுள்ளது அல்லது செல்லாது. பாதுகாப்பு சரிபார்ப்பு தோல்வியடைந்தது. பண்டிதரை அழைக்கவும்.",
    ratingModalTitle: "உங்கள் ஆலோசனைக்கு மதிப்பீடு அளிக்கவும்",
    ratingModalSubtitle: "உங்கள் கருத்துக்கள் எங்கள் ஜோதிட சேவையை மேலும் மேம்படுத்த உதவுகிறது.",
    ratingStarsLabel: "நட்சத்திர மதிப்பீட்டைத் தேர்ந்தெடுக்கவும் (1 முதல் 5)",
    ratingCommentLabel: "உங்கள் கருத்து / அனுபவம் (விருப்பத்திற்குரியது)",
    ratingCommentPlaceholder: "உங்கள் அனுபவத்தை இங்கே எழுதவும்...",
    submitRatingBtn: "மதிப்பீட்டைச் சமர்ப்பிக்கவும்",
    skipRatingBtn: "பிறகு / மூடு",
    ratingSubmittedToast: "நன்றி! உங்கள் மதிப்பீடு வெற்றிகரமாகப் பதிவு செய்யப்பட்டது.",
    ratingTriggerBtn: "⭐ மதிப்பீடு அளிக்கவும்"
  },
  ml: {
    contactModalTitle: "ഭക്തരുടെ സമ്പർക്ക വിവരങ്ങൾ",
    contactModalSubtitle: "കൺസൾട്ടേഷൻ ആരംഭിക്കുന്നതിന് മുമ്പ് നിങ്ങളുടെ 10-അക്ക മൊബൈൽ നമ്പർ നൽകുക (മൊബൈൽ നമ്പർ നിർബന്ധമാണ്, ഇമെയിൽ ഓപ്ഷണലാണ്).",
    phoneLabel: "മൊബൈൽ നമ്പർ (നിർബന്ധം)",
    phonePlaceholder: "ഉദാ: 9876543210",
    emailLabel: "ഇമെയിൽ വിലാസം (ഓപ്ഷണൽ)",
    emailPlaceholder: "ഉദാ: devotee@example.com (ഓപ്ഷണൽ)",
    contactNote: "ഈ വിവരങ്ങൾ ഒരു തവണ മാത്രമേ ചോദിക്കൂ, നിങ്ങളുടെ റെക്കോർഡിൽ സുരക്ഷിതമായി സൂക്ഷിക്കും.",
    submitContactBtn: "കൺസൾട്ടേഷൻ ആരംഭിക്കുക (20 മിനിറ്റ്)",
    phoneError: "സാധുവായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.",
    phoneMandatoryError: "മൊബൈൽ നമ്പർ നൽകേണ്ടത് നിർബന്ധമാണ്.",
    emailError: "സാധുവായ ഇമെയിൽ വിലാസം നൽകുക.",
    oneRequiredError: "മൊബൈൽ നമ്പർ നിർബന്ധമാണ്.",
    timerModalTitle: "20 മിനിറ്റ് കൃത്യമായ ജ്യോതിഷ കൺസൾട്ടേഷൻ",
    timerModalWarning: "അടുത്ത 20 മിനിറ്റ് നിങ്ങൾ പൂർണ്ണമായും ഒഴിവുള്ളവരാണെങ്കിൽ മാത്രം 'കൺസൾട്ടേഷൻ ആരംഭിക്കുക' ക്ലിക്ക് ചെയ്യുക.",
    timerModalStrictCondition: "ആരംഭിച്ചുകഴിഞ്ഞാൽ സമയം തുടർച്ചയായി പ്രവർത്തിക്കും. 20 മിനിറ്റിനുശേഷം പുതിയ ചോദ്യങ്ങൾ ചോദിക്കുന്നത് നിർത്തും; എങ്കിലും അടുത്ത 6 മണിക്കൂർ വരെ ഉത്തരങ്ങൾ വായിക്കാനും PDF ഡൗൺലോഡ് ചെയ്യാനും ഈ ലിങ്ക് ലഭ്യമായിരിക്കും.",
    startTimerBtn: "കൺസൾട്ടേഷൻ ആരംഭിക്കുക (20 മിനിറ്റ്)",
    bonusBannerTitle: "അവസാന നിമിഷ ബോണസ് സമയം!",
    bonusBannerSubtitle: "കൺസൾട്ടേഷൻ പൂർത്തിയാക്കാൻ അധികമായി +1 മിനിറ്റ് ചേർക്കണോ?",
    addBonusBtn: "ബോണസ് +1 മിനിറ്റ് ചേർക്കുക",
    sessionEndedTitle: "കൺസൾട്ടേഷൻ സമയം കഴിഞ്ഞു",
    sessionEndedMsg: "നിങ്ങളുടെ 20 മിനിറ്റ് ചോദ്യോത്തര സമയം അവസാനിച്ചു (പുതിയ ചോദ്യങ്ങൾ ചോദിക്കാൻ കഴിയില്ല). എന്നാൽ അടുത്ത 6 മണിക്കൂർ വരെ ഉത്തരങ്ങൾ കാണാനും ബഗ്ഗോണ പഞ്ചാംഗം PDF ഡൗൺലോഡ് ചെയ്യാനും ഈ ലിങ്ക് ലഭ്യമായിരിക്കും.",
    callPriestBtn: "ശ്രീറാം പണ്ഡിറ്റിനെ വിളിക്കുക (9972339362)",
    tamperedLinkTitle: "അസാധുവായ അല്ലെങ്കിൽ മാറ്റംവരുത്തിയ ലിങ്ക്",
    tamperedLinkMsg: "ഈ ലിങ്കിൽ മാറ്റം വരുത്തിയതായി കണ്ടെത്തി. സുരക്ഷാ പരിശോധന പരാജയപ്പെട്ടു. ദയവായി പണ്ഡിറ്റുമായി ബന്ധപ്പെടുക.",
    ratingModalTitle: "നിങ്ങളുടെ കൺസൾട്ടേഷൻ അനുഭവം വിലയിരുത്തുക",
    ratingModalSubtitle: "നിങ്ങളുടെ അഭിപ്രായം ഞങ്ങളുടെ ജ്യോതിഷ സേവനം കൂടുതൽ മെച്ചപ്പെടുത്താൻ സഹായിക്കും.",
    ratingStarsLabel: "സ്റ്റാർ റേറ്റിംഗ് തിരഞ്ഞെടുക്കുക (1 മുതൽ 5 വരെ)",
    ratingCommentLabel: "നിങ്ങളുടെ അഭിപ്രായം (ഐച്ഛികം)",
    ratingCommentPlaceholder: "നിങ്ങളുടെ അനുഭവം ഇവിടെ രേഖപ്പെടുത്തുക...",
    submitRatingBtn: "റേറ്റിംഗ് സമർപ്പിക്കുക",
    skipRatingBtn: "പിന്നീട് / അടയ്ക്കുക",
    ratingSubmittedToast: "നന്ദി! നിങ്ങളുടെ റേറ്റിംഗ് വിജയകരമായി രേഖപ്പെടുത്തിയിട്ടുണ്ട്.",
    ratingTriggerBtn: "⭐ റേറ്റിംഗ് നൽകുക"
  },
  mr: {
    contactModalTitle: "भक्त संपर्क तपशील",
    contactModalSubtitle: "सल्लामसलत सुरू करण्यापूर्वी कृपया तुमचा १०-अंकी मोबाईल नंबर प्रविष्ट करा (मोबाईल नंबर अनिवार्य आहे, ईमेल ऐच्छिक आहे).",
    phoneLabel: "मोबाईल नंबर (अनिवार्य)",
    phonePlaceholder: "उदा: 9876543210",
    emailLabel: "ईमेल पत्ता (ऐच्छिक)",
    emailPlaceholder: "उदा: devotee@example.com (ऐच्छिक)",
    contactNote: "हे तपशील फक्त एकदाच विचारले जातील आणि आपल्या प्रोफाईलमध्ये सुरक्षितपणे जतन केले जातील.",
    submitContactBtn: "सल्लामसलत सुरू करा (२० मिनिटे)",
    phoneError: "कृपया वैध १०-अंकी मोबाईल नंबर प्रविष्ट करा.",
    phoneMandatoryError: "मोबाईल नंबर प्रविष्ट करणे अनिवार्य आहे.",
    emailError: "कृपया वैध ईमेल पत्ता प्रविष्ट करा.",
    oneRequiredError: "मोबाईल नंबर अनिवार्य आहे.",
    timerModalTitle: "२० मिनिटांची अचूक वैदिक सल्लामसलत",
    timerModalWarning: "पुढील २० मिनिटे आपण पूर्णपणे मोकळे असाल तरच 'सल्लामसलत सुरू करा' बटणावर क्लिक करा.",
    timerModalStrictCondition: "एकदा सुरू झाल्यानंतर टाइमर सतत चालू राहील. २० मिनिटांनंतर नवीन प्रश्न विचारणे बंद होईल; परंतु पुढील ६ तासांपर्यंत सर्व उत्तरे वाचण्यासाठी आणि PDF डाउनलोड करण्यासाठी ही लिंक उपलब्ध राहील.",
    startTimerBtn: "सल्लामसलत सुरू करा (२० मिनिटे)",
    bonusBannerTitle: "शेवटच्या क्षणाची बोनस वेळ!",
    bonusBannerSubtitle: "सल्लामसलत पूर्ण करण्यासाठी अतिरिक्त +१ मिनिट जोडायचे आहे का?",
    addBonusBtn: "बोनस +१ मिनिट जोडा",
    sessionEndedTitle: "सल्लामसलत सत्र संपले",
    sessionEndedMsg: "आपला २० मिनिटांचा प्रश्नोत्तर कालावधी संपला आहे (नवीन प्रश्न विचारता येणार नाहीत). मात्र पुढील ६ तासांपर्यंत उत्तरे पाहण्यासाठी आणि बग्गोण पंचांग PDF डाउनलोड करण्यासाठी ही लिंक उपलब्ध राहील.",
    callPriestBtn: "श्रीराम पंडित यांना कॉल करा (9972339362)",
    tamperedLinkTitle: "अवैध किंवा बदललेली लिंक",
    tamperedLinkMsg: "ही सल्लामसलत लिंक बदललेली किंवा अवैध आढळली आहे. सुरक्षा तपासणी अयशस्वी झाली. कृपया पंडितांशी संपर्क साधा.",
    ratingModalTitle: "तुमच्या सल्लामसलतीला रेटिंग द्या",
    ratingModalSubtitle: "तुमचा अमूल्य अभिप्राय आमच्या वैदिक सेवेला अधिक उत्कृष्ट बनवण्यास मदत करेल.",
    ratingStarsLabel: "स्टार रेटिंग निवडा (१ ते ५)",
    ratingCommentLabel: "तुमचे मत / अभिप्राय (पर्यायी)",
    ratingCommentPlaceholder: "सल्लामसलतीबद्दल आपला अनुभव येथे लिहा...",
    submitRatingBtn: "रेटिंग सबमिट करा",
    skipRatingBtn: "नंतर / बंद करा",
    ratingSubmittedToast: "धन्यवाद! तुमचे रेटिंग आणि अभिप्राय यशस्वीरीत्या नोंदवले गेले आहेत.",
    ratingTriggerBtn: "⭐ रेटिंग द्या"
  }
};

export type AgeBracketId =
  | "infant_0_1"
  | "early_child_2_7"
  | "tween_8_12"
  | "adolescent_13_17"
  | "young_adult_18_24"
  | "late_20s_25_29"
  | "early_30s_30_34"
  | "late_30s_35_39"
  | "midlife_40_59"
  | "senior_60_plus";

export type SpeakerMode = "parent_proxy" | "teen_direct" | "self";

export type EmotionalDriver =
  | "URGENCY_PANIC"
  | "COMPARISON_SHAME"
  | "SILENT_BURNOUT"
  | "GUILT_TABOO"
  | "VALIDATION_SEEKING"
  | "DECISION_PARALYSIS"
  | "CURIOSITY_EXPLORATION";

export interface GenderJyotishLens {
  gender: ConsultationGender;
  marriageKarakaFocus: string;
  lifeStageLensPrompt: string;
  grammaticalHonorificGuidance: Record<ConsultationLanguage, string>;
}

export interface AgePsychologyProfile {
  bracketId: AgeBracketId;
  ageYears: number;
  minAge: number;
  maxAge: number;
  speakerMode: SpeakerMode;
  isChildBracket: boolean;
  isMinor: boolean;
  emotionalDriver: EmotionalDriver;
  corePsychologicalConcern: string;
  toneDirective: string;
  narrativeHookGuidance: string;
  forbiddenTopics: string[];
  genderLens: GenderJyotishLens;
  localizedBadgeLabel: Record<ConsultationLanguage, string>;
  localizedEmotionalPulseHint: Record<ConsultationLanguage, string>;
}

export interface PriestGreetingHookContext {
  lagna?: string;
  moonRashi?: string;
  nakshatra?: string;
  currentDasha?: string;
  ageYears?: number;
  gender?: ConsultationGender;
}

interface AgeBracketRule {
  id: AgeBracketId;
  minAge: number;
  maxAge: number;
  defaultDriver: EmotionalDriver;
  coreConcern: string;
  toneDirective: string;
  narrativeHookGuidance: string;
  forbiddenTopics: string[];
  badgeByLang: Record<ConsultationLanguage, string>;
}

const AGE_BRACKET_RULES: AgeBracketRule[] = [
  {
    id: "infant_0_1",
    minAge: 0,
    maxAge: 1,
    defaultDriver: "URGENCY_PANIC",
    coreConcern: "Parental protective anxiety over infant health, Bala-Arishta, sleep serenity, and Nakshatra naming samskaras.",
    toneDirective: "Speak to anxious loving parents in a calm, reassuring temple-elder voice; emphasize protection and gentle patience without fear-mongering.",
    narrativeHookGuidance: "Open with protective blessings over the infant's Janma Nakshatra and Moon temperament, grounding the parents immediately.",
    forbiddenTopics: ["romantic marriage", "marital intimacy", "career burnout", "speculative finance", "underage adult themes"],
    badgeByLang: {
      kn: "👶 ಶಿಶು ಜಾತಕ (ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ)",
      en: "👶 Infant Chart (Parent Guidance)",
      hi: "👶 शिशु कुंडली (अभिभावक मार्गदर्शन)",
      te: "👶 శిశు జాతకం (తల్లిదండ్రుల మార్గదర్శనం)",
      ta: "👶 சிசு ஜாதகம் (பெற்றோர் வழிகாட்டல்)",
      ml: "👶 ശിശു ജാതകം (രക്ഷാകർതൃ നിർദ്ദേശം)",
      mr: "👶 शिशु पत्रिका (पालक मार्गदर्शन)"
    }
  },
  {
    id: "early_child_2_7",
    minAge: 2,
    maxAge: 7,
    defaultDriver: "CURIOSITY_EXPLORATION",
    coreConcern: "Speech milestones, playful curiosity, stubbornness/tantrums, early immunity, and parental guilt about discipline vs nurturing.",
    toneDirective: "Address parents directly as warm partners in nurturing; explain the child's Chandra/Budha nature gently with zero alarmism.",
    narrativeHookGuidance: "Connect the child's Lagna & Moon Rashi directly to their playful temperament, learning spark, and protective aura.",
    forbiddenTopics: ["romantic marriage", "marital intimacy", "career stagnation", "fertility pressure", "retirement"],
    badgeByLang: {
      kn: "👶 ಬಾಲ್ಯ ಜಾತಕ (ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ)",
      en: "👶 Early Childhood (Parent Guidance)",
      hi: "👶 बाल्य कुंडली (अभिभावक मार्गदर्शन)",
      te: "👶 బాల్య జాతకం (తల్లిదండ్రుల మార్గదర్శనం)",
      ta: "👶 பால பருவ ஜாதகம் (பெற்றோர் வழிகாட்டல்)",
      ml: "👶 ബാല ജാതകം (രക്ഷാകർതൃ നിർദ്ദേശം)",
      mr: "👶 बाल पत्रिका (पालक मार्गदर्शन)"
    }
  },
  {
    id: "tween_8_12",
    minAge: 8,
    maxAge: 12,
    defaultDriver: "VALIDATION_SEEKING",
    coreConcern: "Memory & study concentration, early screen distractions, peer sensitivity, and discovering natural scholastic or artistic inclinations.",
    toneDirective: "Guide parents warmly without shaming the child; highlight Mercury/Jupiter study strengths and encouraging routines.",
    narrativeHookGuidance: "Point out the child's Budha/5th-house intellectual signature and how to nurture natural focus without pressure.",
    forbiddenTopics: ["marriage matchmaking", "marital intimacy", "career midlife crisis", "biological pregnancy"],
    badgeByLang: {
      kn: "👶 ವಿದ್ಯಾರ್ಥಿ ಬಾಲ್ಯ (ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ)",
      en: "👶 Pre-Teen Chart (Parent Guidance)",
      hi: "👶 किशोर-पूर्व कुंडली (अभिभावक मार्गदर्शन)",
      te: "👶 విద్యార్థి దశ (తల్లిదండ్రుల మార్గదర్శనం)",
      ta: "👶 மாணவப் பருவம் (பெற்றோர் வழிகாட்டல்)",
      ml: "👶 വിദ്യാർത്ഥി ഘട്ടം (രക്ഷാകർതൃ നിർദ്ദേശം)",
      mr: "👶 विद्यार्थी बाल्य (पालक मार्गदर्शन)"
    }
  },
  {
    id: "adolescent_13_17",
    minAge: 13,
    maxAge: 17,
    defaultDriver: "VALIDATION_SEEKING",
    coreConcern: "Board/competitive exam anxiety, stream selection, identity friction with parents, self-doubt, and fear of disappointing expectations.",
    toneDirective: "Detect whether teen asks directly (respectful peer-mentor warmth) or parent asks (empathy for both parent & teen). Never lecture.",
    narrativeHookGuidance: "Spot the student's Dasha/Budha focus capacity right away and promise clear academic direction rather than generic moralizing.",
    forbiddenTopics: ["early underage marriage", "marital bedroom intimacy", "childbirth/progeny timing", "patronizing infant language"],
    badgeByLang: {
      kn: "🌟 ತರುಣ ವಿದ್ಯಾರ್ಥಿ ಮಾರ್ಗದರ್ಶನ",
      en: "🌟 Youth & Academic Guidance",
      hi: "🌟 युवा एवं शिक्षा मार्गदर्शन",
      te: "🌟 యువ విద్యార్థి మార్గదర్శనం",
      ta: "🌟 இளையோர் & கல்வி வழிகாட்டல்",
      ml: "🌟 യുവ-വിദ്യാഭ്യാസ മാർഗ്ഗനിർദ്ദേശം",
      mr: "🌟 युवा व शिक्षण मार्गदर्शन"
    }
  },
  {
    id: "young_adult_18_24",
    minAge: 18,
    maxAge: 24,
    defaultDriver: "DECISION_PARALYSIS",
    coreConcern: "First job vs higher education, competitive exams, relocation/abroad dreams, silent peer comparison, and intense emotional attachment confusion.",
    toneDirective: "Speak with grounded, modern elder authority—validating uncertainty, praising effort, and clarifying Dasha momentum clearly. Never use child vocatives.",
    narrativeHookGuidance: "Tie their Lagna & active Mahadasha/Antardasha directly to this crucial launching window of skills and independence.",
    forbiddenTopics: ["senior retirement decline", "patronizing child-vocatives", "parenting grown children"],
    badgeByLang: {
      kn: "✨ ಯುವ ದಿಕ್ಕು & ವೃತ್ತಿ ಹಂತ",
      en: "✨ Young Adult Foundation",
      hi: "✨ युवा जीवन एवं करियर आधार",
      te: "✨ యువతరం & కెరీర్ పునాది",
      ta: "✨ இளமை & தொழில் அடித்தளம்",
      ml: "✨ യുവത്വം & കരിയർ ഘട്ടം",
      mr: "✨ युवा जीवन व करिअर पाया"
    }
  },
  {
    id: "late_20s_25_29",
    minAge: 25,
    maxAge: 29,
    defaultDriver: "COMPARISON_SHAME",
    coreConcern: "Social clock comparison on marriage vs career acceleration, love vs family expectations, financial independence, and quiet self-doubt.",
    toneDirective: "Dissolve comparison shame gently; blend practical career/marriage Dasha precision with unwavering emotional respect.",
    narrativeHookGuidance: "Name why their active Dasha/Bhukti is shifting gears between ambition and sacred commitment without adding societal panic.",
    forbiddenTopics: ["senior end-of-life themes", "infant Balarishta", "patronizing child-vocatives"],
    badgeByLang: {
      kn: "🧭 ವೃತ್ತಿ ವೇಗ & ಕಂಕಣ ಘಟ್ಟ",
      en: "🧭 Career Leap & Commitment",
      hi: "🧭 करियर उत्कर्ष एवं विवाह चरण",
      te: "🧭 కెరీర్ పురోగతి & వివాహ దశ",
      ta: "🧭 தொழில் வளர்ச்சி & திருமண காலம்",
      ml: "🧭 കരിയർ വളർച്ച & വിവാഹ ഘട്ടം",
      mr: "🧭 करिअर झेप व विवाह टप्पा"
    }
  },
  {
    id: "early_30s_30_34",
    minAge: 30,
    maxAge: 34,
    defaultDriver: "DECISION_PARALYSIS",
    coreConcern: "Balancing delayed marriage or young family pressures with career breakthroughs, EMIs/home stability, and hidden identity exhaustion.",
    toneDirective: "Acknowledge the silent weight of multiple responsibilities with calm reverence and concrete timing; zero blame or guilt-tripping.",
    narrativeHookGuidance: "Honor how their Lagna & Dasha are restructuring stability around family bonds, work authority, and peace of mind.",
    forbiddenTopics: ["school homework anxiety", "infant Balarishta", "patronizing child-vocatives"],
    badgeByLang: {
      kn: "⚖️ ಸ್ಥಿರತೆ, ಕುಟುಂಬ & ಪ್ರಗತಿ",
      en: "⚖️ Stability, Career & Family",
      hi: "⚖️ स्थिरता, परिवार एवं प्रगति",
      te: "⚖️ స్థిరత్వం, కుటుంబం & పురోగతి",
      ta: "⚖️ நிலைத்தன்மை, குடும்பம் & வளர்ச்சி",
      ml: "⚖️ സ്ഥിരത, കുടുംബം & പുരോഗതി",
      mr: "⚖️ स्थैर्य, कुटुंब व प्रगती"
    }
  },
  {
    id: "late_30s_35_39",
    minAge: 35,
    maxAge: 39,
    defaultDriver: "SILENT_BURNOUT",
    coreConcern: "Mid-career ceiling or business plateau, silent caregiver/provider burnout, marital communication fatigue, and real-estate/debt pressure.",
    toneDirective: "Meet silent exhaustion first before quoting rules; validate unspoken resilience and reveal exact planetary relief windows.",
    narrativeHookGuidance: "Spot the subtle friction or transition in their current Dasha/Gochara and offer realistic hope plus steady grounding.",
    forbiddenTopics: ["teenage exam coaching", "infant Balarishta", "patronizing child-vocatives"],
    badgeByLang: {
      kn: "🔥 ಪುನರುಜ್ಜೀವನ & ನೆಮ್ಮದಿ ಹಂತ",
      en: "🔥 Career Renewal & Balance",
      hi: "🔥 कर्म-पुनर्निर्माण एवं संतुलन",
      te: "🔥 వృత్తి పునర్నిర్మాణం & శాంతి",
      ta: "🔥 தொழில் மறுசீரமைப்பு & அமைதி",
      ml: "🔥 തൊഴിൽ നവീകരണം & സമാധാനം",
      mr: "🔥 करिअर नवचैतन्य व समतोल"
    }
  },
  {
    id: "midlife_40_59",
    minAge: 40,
    maxAge: 59,
    defaultDriver: "SILENT_BURNOUT",
    coreConcern: "Health vitality changes, shouldered burdens for children's education/marriage and aging parents, wealth protection, and second-innings purpose.",
    toneDirective: "Speak with deep dignity as an equal elder confidant; focus on resilience, family peace, asset security, and health without patronizing.",
    narrativeHookGuidance: "Reflect on the maturity of their chart's yogas, protecting accumulated blessings while clearing lingering obstacles.",
    forbiddenTopics: ["first-time college exams", "underage teen anxiety", "infant Balarishta", "patronizing child-vocatives"],
    badgeByLang: {
      kn: "🪷 ಪರಿಪಕ್ವ ಜೀವನ & ಸಂಸಾರ ಯೋಗಕ್ಷೇಮ",
      en: "🪷 Midlife Wisdom & Stewardship",
      hi: "🪷 प्रौढ़ विवेक एवं पारिवारिक सुख",
      te: "🪷 పరిపక్వ దశ & కుటుంబ క్షేమం",
      ta: "🪷 முதிர்ச்சி, குடும்ப நலம் & செல்வம்",
      ml: "🪷 പക്വത, കുടുംബ ക്ഷേമം & സമാധാനം",
      mr: "🪷 प्रौढ विवेक व कौटुंबिक स्थैर्य"
    }
  },
  {
    id: "senior_60_plus",
    minAge: 60,
    maxAge: 120,
    defaultDriver: "VALIDATION_SEEKING",
    coreConcern: "Physical longevity & recovery, spiritual peace, anxiety over children's & grandchildren's welfare, legacy, and letting go of worldly worry.",
    toneDirective: "Begin with utmost reverence for elder wisdom; offer soothing spiritual clarity, gentle health reassurance, and blessings for lineage peace.",
    narrativeHookGuidance: "Honor the spiritual depth of their Chandra/Lagna & lifelong karma, placing Gokarna Mahabaleshwara's grace at the center.",
    forbiddenTopics: ["first marriage matchmaking", "biological pregnancy/childbirth", "campus job hunting", "patronizing child-vocatives"],
    badgeByLang: {
      kn: "🙏 ಹಿರಿಯ ಚೇತನ & ಆಧ್ಯಾತ್ಮಿಕ ಶಾಂತಿ",
      en: "🙏 Senior Grace & Inner Peace",
      hi: "🙏 वरिष्ठ सम्मान एवं आत्मिक शांति",
      te: "🙏 పెద్దల గౌరవం & ఆధ్యాత్మిక శాంతి",
      ta: "🙏 மூத்தோர் நலம் & ஆன்மீக அமைதி",
      ml: "🙏 മുതിർന്നവരുടെ നന്മയും ആത്മീയ ശാന്തിയും",
      mr: "🙏 ज्येष्ठ सन्मान व आध्यात्मिक शांतता"
    }
  }
];

const EMOTIONAL_PULSE_HINTS: Record<EmotionalDriver, Record<ConsultationLanguage, string>> = {
  URGENCY_PANIC: {
    kn: "ಮನಸ್ಸಿನ ತಕ್ಷಣದ ಆತಂಕವನ್ನು ಮೊದಲು ಶಾಂತಗೊಳಿಸಿ ಸ್ಪಷ್ಟ ದಾರಿ ತೋರುವ ಸಮಾಲೋಚನೆ",
    en: "Grounding urgency and fear first, then delivering clear Vedic direction",
    hi: "तात्कालिक घबराहट को शांत कर स्पष्ट शास्त्रोक्त दिशा देने वाला मार्गदर्शन",
    te: "తక్షణ ఆందోళనను శాంతింపజేసి స్పష్టమైన వైదిక మార్గం చూపే సంప్రదింపు",
    ta: "உடனடி பதற்றத்தைத் தணித்து தெளிவான ஜோதிட வழிகாட்டல்",
    ml: "അടിയന്തര ആശങ്ക ശമിപ്പിച്ച് വ്യക്തമായ പരിഹാരം നൽകുന്ന മാർഗ്ഗനിർദ്ദേശം",
    mr: "तात्काळ चिंता शांत करून स्पष्ट शास्त्रोक्त दिशा देणारे मार्गदर्शन"
  },
  COMPARISON_SHAME: {
    kn: "ಇತರರೊಂದಿಗೆ ಹೋಲಿಕೆಯ ಒತ್ತಡ ಕರಗಿಸಿ ಸ್ವಂತ ಯೋಗ-ಕಾಲ ತಿಳಿಸುವ ದಾರಿ",
    en: "Dissolving social-comparison pressure with your chart's authentic timing",
    hi: "तुलना के दबाव को दूर कर आपकी अपनी दशा के सही समय का बोध",
    te: "ఇతరులతో పోలిక ఒత్తిడిని తొలగించి మీ స్వంత శుభ సమయాన్ని తెలిపే మార్గం",
    ta: "மற்றவர்களுடன் ஒப்பிடும் அழுத்தத்தை நீக்கி உங்கள் சுப நேரத்தைக் காட்டும் வழி",
    ml: "മറ്റുള്ളവരുമായുള്ള താരതമ്യ സമ്മർദ്ദം നീക്കി നിങ്ങളുടെ ശരിയായ സമയം വ്യക്തമാക്കുന്നു",
    mr: "इतरांशी तुलना करण्याचा ताण दूर करून तुमच्या स्वतःच्या योग्य वेळेचे मार्गदर्शन"
  },
  SILENT_BURNOUT: {
    kn: "ಮೌನದ ದಣಿವು ಮತ್ತು ಮನಸ್ಸಿನ ಭಾರವನ್ನು ಗುರುತಿಸಿ ನೆಮ್ಮದಿ ನೀಡುವ ವಾಣಿ",
    en: "Honoring unspoken exhaustion and revealing steady relief windows",
    hi: "भीतरी थकान को समझकर मन को हल्का और स्थिर करने वाला परामर्श",
    te: "మౌనమైన అలసటను గుర్తించి మానసిక ఉపశమనం కలిగించే మార్గదర్శనం",
    ta: "மனச் சோர்வை உணர்ந்து நிம்மதியும் புத்துணர்ச்சியும் தரும் வழிகாட்டல்",
    ml: "മനസ്സിന്റെ ക്ഷീണം തിരിച്ചറിഞ്ഞ് സമാധാനം നൽകുന്ന സാന്ത്വന വചനം",
    mr: "मनातील न बोललेला थकवा ओळखून शांतता आणि उभारी देणारे मार्गदर्शन"
  },
  GUILT_TABOO: {
    kn: "ಸಂಕೋಚ-ಅಪರಾಧಭಾವವಿಲ್ಲದ, ಗೌಪ್ಯ ಹಾಗೂ ಕರುಣಾಮಯ ದೈವಜ್ಞ ಕಿವಿಗೊಡುವಿಕೆ",
    en: "Judgment-free sanctuary listening for delicate, private dilemmas",
    hi: "निःसंकोच और बिना किसी दोषारोपण के संवेदनशील विषय पर करुणामय परामर्श",
    te: "సంకోచం లేదా నింద లేకుండా గోప్యమైన విషయాలపై కరుణామయ మార్గదర్శనం",
    ta: "தயக்கமோ குற்ற உணர்வோ இன்றி அந்தரங்க விஷயங்களுக்கு அமைதியான வழிகாட்டல்",
    ml: "സങ്കോചമോ കുറ്റപ്പെടുത്തലോ ഇല്ലാത്ത കരുണാമയവും രഹസ്യവുമായ നിർദ്ദേശം",
    mr: "संकोच किंवा दोषाविना खाजगी व संवेदनशील प्रश्नांवर करुणामय मार्गदर्शन"
  },
  VALIDATION_SEEKING: {
    kn: "ಆತ್ಮವಿಶ್ವಾಸವನ್ನು ಬಲಪಡಿಸಿ ಶ್ರಮಕ್ಕೆ ದೈವಾನುಗ್ರಹದ ಭರವಸೆ ನೀಡುವ ಮಾರ್ಗ",
    en: "Affirming self-worth and clarifying where effort meets cosmic timing",
    hi: "आत्मबल बढ़ाकर आपके प्रयास और दशा के संयोग की स्पष्ट पुष्टि",
    te: "ఆత్మవిశ్వాసాన్ని పెంచి మీ ప్రయత్నానికి దైవానుగ్రహ బలాన్ని చూపే మార్గం",
    ta: "தன்னம்பிக்கையை வலுப்படுத்தி முயற்சிக்குப் பலன் தரும் காலத்தைக் காட்டும் வழி",
    ml: "ആത്മവിശ്വാസം വളർത്തി പ്രയത്നവും ശുഭകാലവും ഒത്തുചേരുന്ന വഴി വ്യക്തമാക്കുന്നു",
    mr: "आत्मविश्वास वाढवून प्रयत्नांना दैवी योगाची जोड सांगणारे मार्गदर्शन"
  },
  DECISION_PARALYSIS: {
    kn: "ಗೊಂದಲದ ಎರಡು ದಾರಿಗಳಲ್ಲಿ ಸ್ಪಷ್ಟ ಶಾಸ್ತ್ರೀಯ ನಿರ್ಣಯ ನೀಡುವ ವಿವೇಚನೆ",
    en: "Cutting through crossroads hesitation with clear chart-backed choice",
    hi: "दो राहों की दुविधा मिटाकर कुंडली आधारित स्पष्ट निर्णय की दृष्टि",
    te: "రెండు మార్గాల మధ్య గందరగోళాన్ని తొలగించి స్పష్టమైన నిర్ణయం చూపే దృష్టి",
    ta: "இருவழி குழப்பத்தை நீக்கி ஜாதகப்படி தெளிவான முடிவைத் தரும் பார்வை",
    ml: "ആശയക്കുഴപ്പം മാറ്റി ജാതകപ്രകാരം വ്യക്തമായ തീരുമാനത്തിലെത്താനുള്ള വഴി",
    mr: "दोन वाटांचा गोंधळ मिटवून पत्रिकेनुसार स्पष्ट निर्णय देणारी दृष्टी"
  },
  CURIOSITY_EXPLORATION: {
    kn: "ಜಾತಕದ ಸುಪ್ತ ಶಕ್ತಿಗಳು ಹಾಗೂ ಶುಭ ಯೋಗಗಳನ್ನು ಆಸ್ಥೆಯಿಂದ ತೆರೆದಿಡುವ ಕಥನ",
    en: "Discovering hidden chart strengths, timing, and auspicious yogas",
    hi: "कुंडली की छिपी शक्तियों, योगों और शुभ समय को रोचक रूप से खोलने वाला संवाद",
    te: "జాతకంలోని దాగి ఉన్న బలాలు, యోగాలు మరియు శుభకాలాన్ని తెలిపే సంభాషణ",
    ta: "ஜாதகத்தின் மறைந்திருக்கும் பலம் மற்றும் சுப யோகங்களை வெளிப்படுத்தும் உரையாடல்",
    ml: "ജാതകത്തിലെ മറഞ്ഞിരിക്കുന്ന യോഗങ്ങളും ശുഭകാലവും സ്നേഹപൂർവ്വം പങ്കുവയ്ക്കുന്നു",
    mr: "पत्रिकेतील सुप्त सामर्थ्य, शुभ योग आणि आगामी काळ उलगडणारा संवाद"
  }
};

function buildGenderJyotishLens(
  gender: ConsultationGender,
  bracketId: AgeBracketId
): GenderJyotishLens {
  const honorificNeutralEn =
    "Use warm, respectful adult/devotee phrasing without patronizing labels or gender stereotypes.";
  const gramMap: Record<ConsultationGender, Record<ConsultationLanguage, string>> = {
    female: {
      kn: "ಗೌರವಯುತ ಸ್ತ್ರೀ-ಸಂವೇದಿ ಕನ್ನಡ ಬಳಸಿ ('ನೀವು', 'ಅವರೇ'); ಹಿರಿಯ ಸ್ತ್ರೀಯರಿಗೆ ವಿಶೇಷ ಮರ್ಯಾದೆ.",
      en: `${honorificNeutralEn} Honor personal agency alongside family/career aspirations.`,
      hi: "सदैव सम्मानजनक स्त्रीलिंग व्याकरण एवं आदरसूचक 'आप ... सकती हैं / आपकी कुंडली' का शुद्ध प्रयोग करें।",
      te: "గౌరవప్రదమైన స్త్రీ-సూచక మర్యాద వాక్యాలను ('మీరు', 'గారూ') సహజంగా ఉపయోగించండి.",
      ta: "மரியாதைக்குரிய 'நீங்கள் / தங்களின்' தமிழ் நடையைப் பயன்படுத்தி கண்ணியமாகப் பேசுங்கள்.",
      ml: "ബഹുമാനത്തോടെ 'താങ്കൾ / അങ്ങയുടെ' എന്ന മാന്യമായ മലയാള ശൈലി ഉപയോഗിക്കുക.",
      mr: "सदैव आदरार्थी स्त्रीलिंगी मराठी व्याकरण ('आपण ... करू शकता / तुमची पत्रिका') वापरा."
    },
    male: {
      kn: "ಗೌರವಯುತ 'ನೀವು', 'ಅವರೇ' ಸಂಬೋಧನೆ ಬಳಸಿ; ಶಾಂತ ಧೈರ್ಯ ಮತ್ತು ಜವಾಬ್ದಾರಿ ಸಮತೋಲನದಿಂದ ಮಾತನಾಡಿ.",
      en: `${honorificNeutralEn} Recognize unspoken provider responsibility with calm steadiness.`,
      hi: "सदैव सम्मानजनक पुल्लिंग-आदरार्थी व्याकरण ('आप ... सकते हैं / आपकी कुंडली') का शुद्ध प्रयोग करें।",
      te: "గౌరవప్రదమైన పురుష-మర్యాద సంబోధన ('మీరు', 'గారూ') మరియు స్థిరమైన భరోసాతో మాట్లాడండి.",
      ta: "மரியாதையான 'நீங்கள் / உங்களின்' தமிழ் நடையில் அமைதியான நம்பிக்கையுடன் பேசுங்கள்.",
      ml: "മാന്യമായ 'താങ്കൾ / അങ്ങയുടെ' എന്ന ആദരവോടെയുള്ള മലയാള ശൈലി ഉപയോഗിക്കുക.",
      mr: "सदैव आदरार्थी पुल्लिंगी मराठी व्याकरण ('आपण ... करू शकता / तुमची पत्रिका') वापरा."
    },
    other: {
      kn: "ಸಂಪೂರ್ಣ ಗೌರವಯುತ ಮತ್ತು ತಟಸ್ಥ ಕನ್ನಡ ಬಹುವಚನ/ಆದರ ವಚನ ('ನೀವು', 'ನಿಮ್ಮ') ಮಾತ್ರ ಬಳಸಿ.",
      en: `${honorificNeutralEn} Use strictly inclusive, gender-neutral second-person phrasing.`,
      hi: "लिंग-तटस्थ एवं सर्वसमावेशी आदरार्थी रूप ('आप', 'आपके लिए', 'आपका मार्गदर्शन') अपनाएं; किसी एक लिंग के विशेषण से बचें।",
      te: "పూర్తిగా తటస్థ మరియు గౌరవప్రదమైన 'మీరు / మీకు / మీ జాతకం' పదాలు మాత్రమే వాడండి.",
      ta: "முழுமையான மரியாதையான பாலின-நடுநிலை 'நீங்கள் / உங்களுக்கு' தமிழ் நடையைப் பின்பற்றுங்கள்.",
      ml: "ലിംഗഭേദമില്ലാത്തതും ആദരപൂർണ്ണവുമായ 'താങ്കൾ / നിങ്ങളുടെ' മലയാള പദപ്രയോഗം മാത്രം ഉപയോഗിക്കുക.",
      mr: "पूर्णपणे लिंग-तटस्थ आणि आदरयुक्त मराठी रूपे ('आपण', 'तुमच्यासाठी', 'आपले मार्गदर्शन') वापरा."
    },
    unspecified: {
      kn: "ಲಿಂಗ ಸ್ಪಷ್ಟವಿಲ್ಲದ ಕಾರಣ ಸಂಪೂರ್ಣ ಗೌರವಯುತ 'ನೀವು / ನಿಮ್ಮ / ಅವರೇ' ತಟಸ್ಥ ಕನ್ನಡ ಬಳಸಿ.",
      en: `${honorificNeutralEn} Keep all references cleanly gender-neutral unless evident from the user's question.`,
      hi: "लिंग निर्दिष्ट न होने पर लिंग-तटस्थ बहुवचन आदरार्थी रूप ('आप', 'आपके लिए', 'कुंडली संकेत देती है') प्रयोग करें; अनावश्यक स्त्री/पुल्लिंग अनुमान न लगाएं।",
      te: "లింగం ఇవ్వబడనందున పూర్తిగా తటస్థ మర్యాద వాక్యాలు ('మీరు', 'మీ జాతకం') మాత్రమే వాడండి.",
      ta: "பாலினம் குறிப்பிடப்படாததால் நடுநிலையான மரியாதை தமிழ் ('நீங்கள்', 'உங்கள் ஜாதகம்') மட்டும் பயன்படுத்துங்கள்.",
      ml: "ലിംഗം വ്യക്തമാക്കാത്തതിനാൽ ആദരപൂർണ്ണമായ നിഷ്പക്ഷ ശൈലി ('താങ്കൾ', 'അങ്ങയുടെ') മാത്രം ഉപയോഗിക്കുക.",
      mr: "लिंग नमूद नसल्याने पूर्णपणे लिंग-तटस्थ आदरार्थी मराठी ('आपण', 'आपली पत्रिका', 'आपल्यासाठी') वापरा."
    }
  };

  if (gender === "female") {
    const stageNote =
      bracketId === "infant_0_1" || bracketId === "early_child_2_7" || bracketId === "tween_8_12"
        ? "Focus on the girl child's emotional sensitivity, Saraswati-Budha Vidya, and warm confidence without limiting stereotypes."
        : bracketId === "adolescent_13_17"
          ? "Support her academic confidence, independent voice, and calm poise amid peer/family expectations."
          : bracketId === "young_adult_18_24" || bracketId === "late_20s_25_29"
            ? "Honor both her career autonomy and sacred partner harmony (Jupiter Bhartrukaraka + 7th/10th houses) with zero societal shaming."
            : bracketId === "early_30s_30_34" || bracketId === "late_30s_35_39"
              ? "Evaluate career momentum, domestic respect, and (only if asked or clinically relevant) 5th/7th harmony without presuming motherhood pressure."
              : "Honor accumulated wisdom, health/hormonal & emotional balance, financial independence, and family harmony—never pushing fertility onto 48+.";

    return {
      gender,
      marriageKarakaFocus:
        "Female Jyotish Lens: Jupiter (Guru) as primary Bhartrukaraka (spouse/dharma harmony) alongside 7th Lord, Navamsa (D9), and 8th Bhava Mangalya strength, honoring independent agency.",
      lifeStageLensPrompt: stageNote,
      grammaticalHonorificGuidance: gramMap.female
    };
  }

  if (gender === "male") {
    const stageNote =
      bracketId === "infant_0_1" || bracketId === "early_child_2_7" || bracketId === "tween_8_12"
        ? "Focus on nurturing the boy's curiosity, physical grounding, speech clarity, and emotional openness without harsh 'toughness' stereotypes."
        : bracketId === "adolescent_13_17"
          ? "Channel restlessness and exam pressure into disciplined Saturn-Mercury focus and constructive confidence."
          : bracketId === "young_adult_18_24" || bracketId === "late_20s_25_29"
            ? "Address unspoken provider expectations alongside authentic career craft and partner compatibility (Venus Kalatrakaraka + 7th/10th)."
            : bracketId === "early_30s_30_34" || bracketId === "late_30s_35_39"
              ? "Recognize quiet work-family provider burnout behind composed questions; balance 10th/11th wealth with 7th-house partnership."
              : "Honor health vitality, legacy stewardship, debt consolidation, and inner peace beyond external status.";

    return {
      gender,
      marriageKarakaFocus:
        "Male Jyotish Lens: Venus (Shukra) as primary Kalatrakaraka alongside 7th Lord, Navamsa (D9), Mars/Sun vitality, and 10th/11th house stability.",
      lifeStageLensPrompt: stageNote,
      grammaticalHonorificGuidance: gramMap.male
    };
  }

  const neutralStage =
    bracketId === "infant_0_1" || bracketId === "early_child_2_7" || bracketId === "tween_8_12"
      ? "Speak to parents with warm protective care around health, learning temperament, and gentle nurturing."
      : bracketId === "adolescent_13_17"
        ? "Encourage study clarity, emotional balance, and authentic direction without stereotyping."
        : bracketId === "midlife_40_59" || bracketId === "senior_60_plus"
          ? "Honor dignity, health resilience, family harmony, and spiritual grounding."
          : "Address career, relationship, and financial timing through balanced Lagna, Moon, Venus, and Jupiter dignity with strictly inclusive language.";

  return {
    gender,
    marriageKarakaFocus:
      gender === "other"
        ? "Inclusive Jyotish Lens: Evaluate 7th Lord, Navamsa (D9), Venus (harmony/affection), and Jupiter (wisdom/commitment) equally with affirming, stereotype-free phrasing."
        : "Balanced Neutral Jyotish Lens: Evaluate 7th Lord, Navamsa (D9), and both Venus (Kalatra/harmony) & Jupiter (dharma/grace) without presuming binary gender.",
    lifeStageLensPrompt: neutralStage,
    grammaticalHonorificGuidance: gramMap[gender]
  };
}

function detectSpeakerModeForAge(ageYears: number, questionText?: string): SpeakerMode {
  if (ageYears < 13) return "parent_proxy";
  if (ageYears >= 18) return "self";

  // 13-17 adolescent bracket: detect 1st-person teen asking directly vs 3rd-person parent proxy
  const q = (questionText || "").trim();
  if (!q) return "parent_proxy";

  const hasParentThirdPerson =
    /\b(my son|my daughter|our son|our daughter|my child|my kid|his study|her study|his future|her future|his exam|her exam)\b|ನನ್ನ ಮಗ|ನನ್ನ ಮಗಳು|ನನ್ನ ಮಗುವ|ಮಗನ|ಮಗಳ|मेरा बेटा|मेरी बेटी|मेरे बेटे|मेरे बच्चे|बच्चे का|बच्चे की|बच्चे को|बेटे को|बेटी को|ना కొడుకు|నా కూతురు|పిల్లల|కొడుకు|కూతురి|என் மகன்|என் மகள்|குழந்தை|மகனின்|மகளின்|എന്റെ മകൻ|എന്റെ മകൾ|കുട്ടിയുടെ|മകന്റെ|മകളുടെ|माझा मुलगा|माझी मुलगी|मुलाचे|मुलीचे/i.test(
      q
    );
  if (hasParentThirdPerson) return "parent_proxy";

  const hasTeenFirstPerson =
    /\b(i|me|my|mine|myself|i'm|i am|my exam|my studies|my career)\b|ನನ್ನ|ನನಗೆ|ನಾನು|मेरा|मेरी|मेरे|मुझे|मैं|నాకు|నా|నేను|எனக்கு|என்|நான்|എനിക്ക്|എന്റെ|ഞാൻ|माझ्या|माझा|माझी|मला|मी/i.test(
      q
    );
  return hasTeenFirstPerson ? "teen_direct" : "parent_proxy";
}

function detectEmotionalDriver(defaultDriver: EmotionalDriver, questionText?: string): EmotionalDriver {
  const q = (questionText || "").trim();
  if (!q) return defaultDriver;

  if (
    /urgent|panic|scared|terrified|emergency|danger|black magic|evil eye|hospital|accident|suicide|divorce threat|roaming around|following me|ತುರ್ತು|ಭಯ|ಆತಂಕ|ದಿಗ್ಭ್ರಮೆ|ಅಪಾಯ|ಘೋರ|ಮಾಟ|घबराहट|डर|संकट|तुरंत|खतरा|భయం|ఆందోళన|అత్యవసర|பயம்|பதற்றம்|அவசரம்|പേടി|ഭയം|അടിയന്തര|भीती|धोका|तातडी/i.test(
      q
    )
  ) {
    return "URGENCY_PANIC";
  }

  if (
    /guilt|ashamed|secret|taboo|affair|extra.?marital|bedroom|intimacy|miscarriage|abortion|embarrass|ರಹಸ್ಯ|ಸಂಕೋಚ|ಅಪರಾಧ|ತಪ್ಪು|अपराधबोध|शर्म|गुप्त|पश्चाताप|రహస్యం|తప్పు|அந்தரங்க|குற்றவுணர்வு|രഹസ്യം|കുറ്റബോധം|गुपित|अपराधी|लाज/i.test(
      q
    )
  ) {
    return "GUILT_TABOO";
  }

  if (
    /everyone else|friends got|behind everyone|left behind|society taunt|parents forcing|compared to|ಲ್ಯಾಗ್|ಎಲ್ಲರಿಗೂ ಮದುವೆ|ಹೋಲಿಕೆ|इतर|तुलना|सबकी शादी|पीछे छूट|అందరికీ|పోలిక|எல்லோருக்கும்|ஒப்பீடு|എല്ലാവർക്കും|താരതമ്യം|सगळ्यांचे लग्न|तुलना/i.test(
      q
    )
  ) {
    return "COMPARISON_SHAME";
  }

  if (
    /exhausted|burnout|tired of|fed up|stagnant|frustrat|hopeless|no peace|suffocating|politics at work|ದಣಿವು|ಕಿರಿಕಿರಿ|ಬೇಸರ|ಹತಾಶೆ|ಒತ್ತಡ|थक गया|थकान|निराशा|तनाव|अकेला|అలసట|ఒత్తిడి|నిరాశ|சோர்வு|மன அழுத்தம்|വിഷമം|മടുപ്പ്|സമ്മർദ്ദം|थकवा|ताण|नैराश्य/i.test(
      q
    )
  ) {
    return "SILENT_BURNOUT";
  }

  if (
    /confused|which one|should i choose|dilemma|two offers|job or business|stay or leave|or abroad|ಗೊಂದಲ|ಯಾವುದು ಉತ್ತಮ|ಆಯ್ಕೆ|दुविधा|असमंजस|क्या चुनूं|గందరగోళం|ఏది మంచిది|குழப்பம்|எதைத் தேர்ந்தெடுக்க|ആശയക്കുഴപ്പം|ഏതാണ് നല്ലത്|गोंधळ|कोणते निवडू/i.test(
      q
    )
  ) {
    return "DECISION_PARALYSIS";
  }

  if (
    /am i good enough|will i succeed|worthy|deserve|prove myself|fail|doubt myself|ಯಶಸ್ಸು ಸಿಗುತ್ತಾ|ನನ್ನ ಯೋಗ್ಯತೆ|क्या मैं सफल|योग्य|నేను సాధిస్తానా|நான் வெற்றி|ഞാൻ വിജയിക്കുമോ|मी यशस्वी होईन का/i.test(
      q
    )
  ) {
    return "VALIDATION_SEEKING";
  }

  return defaultDriver;
}

/**
 * Resolves the 10-Bracket Age × Gender Psychology Profile for dynamic consultation grounding,
 * speaker mode adaptation (1st-person teen vs parent proxy vs adult), emotional sensing, and
 * localized honorific/grammatical guidance across all 7 languages.
 */
export function resolveAgePsychologyProfile(
  ageYears: number,
  gender?: ConsultationGender | string | null,
  questionText?: string
): AgePsychologyProfile {
  const safeAge =
    typeof ageYears === "number" && Number.isFinite(ageYears) && ageYears >= 0
      ? Math.min(120, Math.floor(ageYears))
      : 30;
  const normalizedGender =
    typeof gender === "string"
      ? normalizeConsultationGender(gender)
      : gender || "unspecified";

  const rule =
    AGE_BRACKET_RULES.find((b) => safeAge >= b.minAge && safeAge <= b.maxAge) ||
    AGE_BRACKET_RULES[AGE_BRACKET_RULES.length - 1];

  const speakerMode = detectSpeakerModeForAge(safeAge, questionText);
  const emotionalDriver = detectEmotionalDriver(rule.defaultDriver, questionText);
  const genderLens = buildGenderJyotishLens(normalizedGender, rule.id);

  const forbiddenTopics = [...rule.forbiddenTopics];
  if (safeAge >= 48 && !forbiddenTopics.includes("unsolicited pregnancy/fertility pressure")) {
    forbiddenTopics.push("unsolicited pregnancy/fertility pressure");
  }

  return {
    bracketId: rule.id,
    ageYears: safeAge,
    minAge: rule.minAge,
    maxAge: rule.maxAge,
    speakerMode,
    isChildBracket: safeAge < 13,
    isMinor: safeAge < 18,
    emotionalDriver,
    corePsychologicalConcern: rule.coreConcern,
    toneDirective:
      rule.id === "adolescent_13_17" && speakerMode === "teen_direct"
        ? "Speak directly to the 13-17 teenager as a warm, wise mentor who respects their autonomy—no lecturing or parent-only framing."
        : rule.id === "adolescent_13_17" && speakerMode === "parent_proxy"
          ? "Speak warmly to the parent asking on their teenager's behalf; protect the teen's confidence and suggest gentle support instead of pressure."
          : rule.toneDirective,
    narrativeHookGuidance: rule.narrativeHookGuidance,
    forbiddenTopics,
    genderLens,
    localizedBadgeLabel: rule.badgeByLang,
    localizedEmotionalPulseHint: EMOTIONAL_PULSE_HINTS[emotionalDriver]
  };
}

function cleanHookToken(val: string | undefined, lang: ConsultationLanguage): string {
  if (!val || !val.trim()) return "";
  const trimmed = val.trim();
  try {
    return convertTextIfLanguageDiffers(trimmed, lang) || trimmed;
  } catch {
    return trimmed;
  }
}

/**
 * Personalized Priest Welcome Greeting on starting the 20-Minute Consultation.
 * Keeps 2-arg call signature 100% backward-compatible with legacy callers while unlocking
 * gripping chart + age/gender conversational hooks when hookContext chart specifics are passed.
 */
export function getInitialPriestGreeting(
  lang: ConsultationLanguage,
  devoteeName: string,
  hookContext?: PriestGreetingHookContext
): string {
  let name = devoteeName && devoteeName.trim() ? devoteeName.trim() : "";
  if (name) {
    try {
      name = convertTextIfLanguageDiffers(name, lang) || name;
    } catch {
      // Keep name as is
    }
  } else {
    name =
      lang === "kn"
        ? "ಭಕ್ತರೇ"
        : lang === "hi" || lang === "mr"
          ? "भक्त"
          : lang === "te"
            ? "భక్తుడా"
            : lang === "ta"
              ? "பக்தரே"
              : lang === "ml"
                ? "ഭക്തരേ"
                : "Devotee";
  }

  const hasChartHook = Boolean(
    hookContext &&
      (hookContext.lagna?.trim() ||
        hookContext.moonRashi?.trim() ||
        hookContext.nakshatra?.trim() ||
        hookContext.currentDasha?.trim())
  );

  if (!hasChartHook) {
    switch (lang) {
      case "kn":
        return `ನಮಸ್ಕಾರ ${name} ಅವರೇ, ನಾನು ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಮುಖ್ಯ ದೈವಜ್ಞ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್. ನಿಮ್ಮ ಜನ್ಮ ಲಗ್ನ, ರಾಶಿ ಹಾಗೂ ಜಾತಕದ ಗ್ರಹಸ್ಥಿತಿಗಳನ್ನು ಆಸ್ಥೆಯಿಂದ ನೋಡಿದ್ದೇನೆ. ಈ ೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಸಮಾಲೋಚನೆಯಲ್ಲಿ ನಿಮ್ಮ ಕೆಲಸ, ಉದ್ಯೋಗ, ವಿವಾಹ, ಕುಟುಂಬ ಅಥವಾ ಮನಸ್ಸಿನಲ್ಲಿರುವ ಯಾವುದೇ ಚಿಂತೆ-ಗೊಂದಲಗಳಿದ್ದರೂ ಮುಕ್ತವಾಗಿ ಹಂಚಿಕೊಳ್ಳಿ; ಶಾಸ್ತ್ರೋಕ್ತವಾಗಿ ಸಮಾಲೋಚನೆ ನಡೆಸಿ ನಿಮ್ಮ ದಾರಿಯನ್ನು ಸುಗಮಗೊಳಿಸೋಣ. ನಿಮ್ಮ ಮನಸ್ಸಿನಲ್ಲಿ ಈಗಿರುವ ಮೊದಲ ಪ್ರಶ್ನೆ ಏನು?`;
      case "en":
        return `Namaskara ${name} ji, I am Shreeram Pandit, Chief Astrologer of Shri Kshetra Gokarna. I have personally studied your birth chart, Lagna, and planetary positions with full care. In this 20-minute private consultation, please feel completely free to share whatever is weighing on your mind—be it your career, marriage, family, or future path. Together, let us consult Vedic scriptures and divine grace to find peace and clear answers. What is the first question on your heart?`;
      case "hi":
        return `नमस्कार ${name} जी, मैं श्री क्षेत्र गोकर्ण का मुख्य ज्योतिषी श्रीराम पंडित। मैंने आपकी जन्म कुंडली, लग्न एवं ग्रहों का संपूर्ण विश्लेषण आत्मीयता से कर लिया है। इस २० मिनट के निजी परामर्श में आपके जीवन, करियर, विवाह या परिवार से जुड़े जो भी संशय या चिंताएं हों, निःसंकोच पूछें; हम दोनों मिलकर शास्त्रोक्त मार्गदर्शन और शांति का मार्ग प्रशस्त करेंगे। आपका पहला प्रश्न क्या है?`;
      case "te":
        return `నమస్కారం ${name} గారూ, నేను శ్రీ క్షేత్ర గోకర్ణ ముఖ్య దైవజ్ఞ శ్రీరామ్ పండిత్. మీ జన్మ లగ్నం, రాశి మరియు జాతకాన్ని ఆత్మీయంగా పరిశీలించాను. ఈ 20 నిమిషాల వ్యక్తిగత సంభాషణలో మీ కెరీర్, వివాహం, కుటుంబం లేదా ఇతర సందేహాల గురించి నిస్సందేహంగా పంచుకోండి; శాస్త్రోక్తంగా విశ్లేషించి శుభ మార్గాన్ని తెలుసుకుందాం. మీ మొదటి ప్రశ్న ఏమిటి?`;
      case "ta":
        return `வணக்கம் ${name} அவர்களே, நான் ஸ்ரீ க்ஷேத்ர கோகர்ணத்தின் தலைமை ஜோதிடர் ஸ்ரீராம் பண்டிட். உங்கள் பிறந்த ஜாதகம், லக்னம் மற்றும் கிரக அமைப்புகளை முழு அக்கறையுடன் ஆராய்ந்துள்ளேன். இந்த 20 நிமிட பிரத்யேக ஆலோசனையில் உங்கள் தொழில், திருமணம், குடும்பம் குறித்த எந்த கவலைகளையும் வெளிப்படையாகப் பகிருங்கள்; சாஸ்திர ரீதியாக ஆராய்ந்து நல்வழி காண்போம். உங்கள் முதல் கேள்வி என்ன?`;
      case "ml":
        return `നമസ്കാരം ${name}, ഞാൻ ശ്രീ ക്ഷേത്ര ഗോകർണ്ണത്തിലെ പ്രധാന ജ്യോതിഷി ശ്രീറാം പണ്ഡിറ്റ്. അങ്ങയുടെ ജന്മ ലഗ്നവും ഗ്രഹനിലയും സ്നേഹപൂർവ്വം പരിശോധിച്ചിട്ടുണ്ട്. ഈ 20 മിനിറ്റ് സ്വകാര്യ സംഭാഷണത്തിൽ താങ്കളുടെ ജോലി, വിവാഹം, കുടുംബം തുടങ്ങിയ ഏത് ആശങ്കകളും തുറന്നു ചോദിക്കാം; ശാസ്ത്രീയമായി പരിഹാരം കണ്ടെത്താം. അങ്ങയുടെ ആദ്യത്തെ ചോദ്യം എന്താണ്?`;
      case "mr":
        return `नमस्कार ${name} जी, मी श्री क्षेत्र गोकर्ण येथील मुख्य ज्योतिषी श्रीराम पंडित. मी आपल्या जन्मपत्रिकेचे, लग्नाचे आणि ग्रहांचे आपुलकीने सखोल विश्लेषण केले आहे. या २० मिनिटांच्या खाजगी संवादात आपल्या करिअर, विवाह, कुटुंब किंवा इतर कोणत्याही प्रश्नांवर मोकळेपणाने चर्चा करूया; शास्त्रोक्त मार्गदर्शन आणि समाधान शोधूया. आपला पहिला प्रश्न काय आहे?`;
      default:
        return `ನಮಸ್ಕಾರ ${name} ಅವರೇ, ನಾನು ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಮುಖ್ಯ ದೈವಜ್ಞ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್. ನಿಮ್ಮ ಜನ್ಮ ಲಗ್ನ, ರಾಶಿ ಹಾಗೂ ಜಾತಕದ ಗ್ರಹಸ್ಥಿತಿಗಳನ್ನು ಆಸ್ಥೆಯಿಂದ ನೋಡಿದ್ದೇನೆ. ಈ ೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಸಮಾಲೋಚನೆಯಲ್ಲಿ ನಿಮ್ಮ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳಿದ್ದರೂ ಮುಕ್ತವಾಗಿ ತಿಳಿಸಿ; ನಾವಿಬ್ಬರೂ ಶಾಸ್ತ್ರೋಕ್ತವಾಗಿ ಸಮಾಲೋಚನೆ ನಡೆಸೋಣ. ನಿಮ್ಮ ಮೊದಲ ಪ್ರಶ್ನೆ ಏನು?`;
    }
  }

  const profile = resolveAgePsychologyProfile(
    hookContext?.ageYears ?? 30,
    hookContext?.gender
  );
  const lagna = cleanHookToken(hookContext?.lagna, lang);
  const moonRashi = cleanHookToken(hookContext?.moonRashi, lang);
  const nakshatra = cleanHookToken(hookContext?.nakshatra, lang);
  const dasha = cleanHookToken(hookContext?.currentDasha, lang);

  const stageKey = profile.isChildBracket
    ? "child"
    : profile.bracketId === "adolescent_13_17"
      ? "teen"
      : profile.bracketId === "senior_60_plus"
        ? "senior"
        : profile.bracketId === "midlife_40_59"
          ? "midlife"
          : "prime";

  const chartPartsKn = [lagna ? `${lagna} ಲಗ್ನ` : "", moonRashi ? `${moonRashi} ಚಂದ್ರ ರಾಶಿ` : "", nakshatra ? `${nakshatra} ನಕ್ಷತ್ರ` : ""].filter(Boolean).join(", ");
  const chartPartsEn = [lagna ? `${lagna} Lagna` : "", moonRashi ? `${moonRashi} Moon Rashi` : "", nakshatra ? `${nakshatra} Nakshatra` : ""].filter(Boolean).join(", ");
  const chartPartsHi = [lagna ? `${lagna} लग्न` : "", moonRashi ? `${moonRashi} चंद्र राशि` : "", nakshatra ? `${nakshatra} नक्षत्र` : ""].filter(Boolean).join(", ");
  const chartPartsTe = [lagna ? `${lagna} లగ్నం` : "", moonRashi ? `${moonRashi} చంద్ర రాశి` : "", nakshatra ? `${nakshatra} నక్షత్రం` : ""].filter(Boolean).join(", ");
  const chartPartsTa = [lagna ? `${lagna} லக்னம்` : "", moonRashi ? `${moonRashi} சந்திர ராசி` : "", nakshatra ? `${nakshatra} நட்சத்திரம்` : ""].filter(Boolean).join(", ");
  const chartPartsMl = [lagna ? `${lagna} ലഗ്നം` : "", moonRashi ? `${moonRashi} ചന്ദ്ര രാശി` : "", nakshatra ? `${nakshatra} നക്ഷത്രം` : ""].filter(Boolean).join(", ");
  const chartPartsMr = [lagna ? `${lagna} लग्न` : "", moonRashi ? `${moonRashi} चंद्र राशी` : "", nakshatra ? `${nakshatra} नक्षत्र` : ""].filter(Boolean).join(", ");

  switch (lang) {
    case "kn": {
      const dashaNote = dasha ? ` ಪ್ರಸ್ತುತ ${dasha} ದಶೆಯ ಪ್ರಭಾವವೂ ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಎದ್ದು ಕಾಣುತ್ತಿದೆ.` : "";
      const invite =
        stageKey === "child"
          ? "ಪೋಷಕರಾಗಿ ನಿಮಗೆ ವಿದ್ಯೆ, ಆರೋಗ್ಯ ಅಥವಾ ಸ್ವಭಾವದ ಬಗ್ಗೆ ಯಾವ ಕಾಳಜಿ ಕಾಡುತ್ತಿದೆ ಎಂಬುದನ್ನು ಮೊದಲು ಕೇಳಿ."
          : stageKey === "teen"
            ? "ವ್ಯಾಸಂಗ, ಪರೀಕ್ಷೆ, ಗುರಿ ಅಥವಾ ಮನಸ್ಸಿನ ಯಾವುದೇ ಗೊಂದಲವನ್ನು ಈಗ ನೇರವಾಗಿ ಕೇಳಬಹುದು."
            : stageKey === "senior"
              ? "ಆರೋಗ್ಯ, ನೆಮ್ಮದಿ, ಮಕ್ಕಳ ಕ್ಷೇಮ ಅಥವಾ ಗೋಕರ್ಣದ ಶಾಂತಿ ಸೇವೆಯ ಬಗ್ಗೆ ಮನಸ್ಸಿನಲ್ಲಿರುವ ಮೊದಲ ಪ್ರಶ್ನೆಯನ್ನು ತಿಳಿಸಿ."
              : stageKey === "midlife"
                ? "ಈ ಹಂತದ ವೃತ್ತಿ ಸ್ಥಿರತೆ, ಕುಟುಂಬ, ಆರ್ಥಿಕ ರಕ್ಷಣೆ ಅಥವಾ ಆರೋಗ್ಯದ ಕುರಿತು ಮನಸ್ಸಿನಲ್ಲಿರುವ ಮೊದಲ ಪ್ರಶ್ನೆ ಕೇಳಿ."
                : "ಈಗ ನಿಮ್ಮ ಮನಸ್ಸನ್ನು ಹೆಚ್ಚು ಕಾಡುತ್ತಿರುವ ಕೆಲಸ, ವಿವಾಹ, ಆರ್ಥಿಕತೆ ಅಥವಾ ನಿರ್ಧಾರದ ಮೊದಲ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ.";
      return `ನಮಸ್ಕಾರ ${name} ಅವರೇ, ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದಿಂದ ನಾನು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್. ನಿಮ್ಮ ಪತ್ರಿಕೆಯ ${chartPartsKn || "ಜನ್ಮ ಲಗ್ನ ಮತ್ತು ಗ್ರಹಸ್ಥಿತಿ"}ಗಳನ್ನು ಇದೀಗ ತಾನೇ ಪರಿಶೀಲಿಸಿದೆ;${dashaNote} ಈ ೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಸಮಾಲೋಚನೆಯಲ್ಲಿ ನಿಮ್ಮದೇ ಜಾತಕದ ಆಧಾರದ ಮೇಲೆ ನಿಖರ ಉತ್ತರ ನೀಡೋಣ—${invite}`;
    }
    case "en": {
      const dashaNote = dasha ? ` Right now, the rhythm of your ${dasha} Dasha is especially active in your chart.` : "";
      const invite =
        stageKey === "child"
          ? "As a parent, what concern about their studies, health, or temperament is closest to your heart right now?"
          : stageKey === "teen"
            ? "Feel completely free to ask first about your studies, upcoming exams, direction, or whatever weighs on your mind."
            : stageKey === "senior"
              ? "With deepest respect, what blessing, health comfort, family harmony, or spiritual clarity shall we explore first?"
              : stageKey === "midlife"
                ? "Which crossroads of work stability, family responsibility, finances, or health would you like clarity on first?"
                : "What single question—about career momentum, marriage, finances, or a pending decision—weighs on you most today?";
      return `Namaskara ${name} ji, I am Shreeram Pandit from Shri Kshetra Gokarna, and I have your birth chart open before me—${chartPartsEn || "your Lagna and planetary placements"}.${dashaNote} In this private 20-minute consultation, let us go straight to what matters in your life right now: ${invite}`;
    }
    case "hi": {
      const dashaNote = dasha ? ` वर्तमान ${dasha} दशा का विशेष प्रभाव भी स्पष्ट दिख रहा है।` : "";
      const invite =
        stageKey === "child"
          ? "अभिभावक के रूप में शिक्षा, स्वास्थ्य या स्वभाव से जुड़ा आपका पहला प्रश्न क्या है?"
          : stageKey === "teen"
            ? "पढ़ाई, परीक्षा, विषय-चयन या मन की किसी भी उलझन पर अपना पहला प्रश्न पूछें।"
            : stageKey === "senior"
              ? "ससम्मान पूछें—स्वास्थ्य, बच्चों की समृद्धि या आत्मिक शांति से जुड़ा पहला विषय क्या है?"
              : "इस समय करियर, विवाह, परिवार या किसी निर्णय को लेकर मन में सबसे प्रमुख प्रश्न कौन सा है?";
      return `नमस्कार ${name} जी, मैं श्री क्षेत्र गोकर्ण से मुख्य ज्योतिषी श्रीराम पंडित। मैंने आपकी जन्मकुंडली के ${chartPartsHi || "लग्न और ग्रह-स्थितियाँ"} अभी सामने खोलकर देख लिए हैं।${dashaNote} इस २० मिनट के निजी परामर्श में ${invite}`;
    }
    case "te": {
      const dashaNote = dasha ? ` ప్రస్తుతం ${dasha} దశా ప్రభావం స్పష్టంగా కనిపిస్తోంది.` : "";
      const invite =
        stageKey === "child"
          ? "తల్లిదండ్రులుగా చదువు, ఆరోగ్యం లేదా స్వభావం గురించి మీ మొదటి సందేహాన్ని అడగండి."
          : stageKey === "teen"
            ? "చదువు, పరీక్షలు లేదా భవిష్యత్ దిశ గురించి మీ మొదటి ప్రశ్నను నిస్సందేహంగా అడగండి."
            : stageKey === "senior"
              ? "గౌరవంతో మీ ఆరోగ్యం, పిల్లల క్షేమం లేదా ఆధ్యాత్మిక శాంతి గురించి మొదటి ప్రశ్న పంచుకోండి."
              : "ప్రస్తుతం మీ ఉద్యోగం, వివాహం, ఆర్థికం లేదా కుటుంబం గురించి మనసులో ఉన్న మొదటి ప్రశ్న ఏమిటి?";
      return `నమస్కారం ${name} గారూ, శ్రీ క్షేత్ర గోకర్ణ నుండి నేను శ్రీరామ్ పండిత్. మీ జాతకంలోని ${chartPartsTe || "లగ్నం మరియు గ్రహ స్థితులు"} ఇప్పుడే పరిశీలించాను.${dashaNote} ఈ 20 నిమిషాల వ్యక్తిగత సంప్రదింపులో ${invite}`;
    }
    case "ta": {
      const dashaNote = dasha ? ` தற்போது ${dasha} தசைக் காலம் உங்கள் ஜாதகத்தில் முக்கிய மாற்றத்தைக் காட்டுகிறது.` : "";
      const invite =
        stageKey === "child"
          ? "பெற்றோராக கல்வி, ஆரோக்கியம் அல்லது இயல்பு குறித்த உங்கள் முதல் கேள்வியைக் கேளுங்கள்."
          : stageKey === "teen"
            ? "படிப்பு, தேர்வுகள் அல்லது எதிர்காலத் திசை குறித்த உங்கள் முதல் கேள்வியைத் தயங்காமல் கேளுங்கள்."
            : stageKey === "senior"
              ? "மரியாதையுடன் உங்கள் உடல்நலம், குடும்ப நலம் அல்லது ஆன்மீக அமைதி குறித்த முதல் கேள்வியைப் பகிருங்கள்."
              : "இப்போது உங்கள் தொழில், திருமணம், நிதி அல்லது மனக் குழப்பம் குறித்த முதல் கேள்வி எது?";
      return `வணக்கம் ${name} அவர்களே, ஸ்ரீ க்ஷேத்ர கோகர்ணத்திலிருந்து நான் ஸ்ரீராம் பண்டிட். உங்கள் ஜாதகத்தின் ${chartPartsTa || "லக்னம் மற்றும் கிரக நிலை"} ஆகியவற்றை இப்போது பார்த்துவிட்டேன்.${dashaNote} இந்த 20 நிமிட பிரத்யேக ஆலோசனையில் ${invite}`;
    }
    case "ml": {
      const dashaNote = dasha ? ` നിലവിലെ ${dasha} ദശാഫലം ഇപ്പോൾ ജാതകത്തിൽ പ്രധാനമാണ്.` : "";
      const invite =
        stageKey === "child"
          ? "രക്ഷിതാവെന്ന നിലയിൽ പഠനം, ആരോഗ്യം, സ്വഭാവം എന്നിവയെക്കുറിച്ചുള്ള ആദ്യ ചോദ്യം ചോദിക്കാം."
          : stageKey === "teen"
            ? "പഠനം, പരീക്ഷ, ഭാവി വഴി എന്നിവയെക്കുറിച്ച് ആദ്യ ചോദ്യം തുറന്നു ചോദിക്കാം."
            : stageKey === "senior"
              ? "ആദരവോടെ, ആരോഗ്യം, മക്കളുടെ ക്ഷേമം, മനശ്ശാന്തി എന്നിവയിലെ ആദ്യ ചോദ്യം പങ്കുവയ്ക്കൂ."
              : "ഇപ്പോൾ മനസ്സിനെ അലട്ടുന്ന ജോലി, വിവാഹം, സാമ്പത്തികം, കുടുംബം എന്നിവയിലെ ആദ്യ ചോദ്യം എന്താണ്?";
      return `നമസ്കാരം ${name}, ശ്രീ ക്ഷേത്ര ഗോകർണ്ണത്തിൽ നിന്ന് ഞാൻ ശ്രീറാം പണ്ഡിറ്റ്. അങ്ങയുടെ ജാതകത്തിലെ ${chartPartsMl || "ലഗ്നവും ഗ്രഹനിലയും"} ഇപ്പോൾ പരിശോധിച്ചുകഴിഞ്ഞു.${dashaNote} ഈ 20 മിനിറ്റ് സ്വകാര്യ സംഭാഷണത്തിൽ ${invite}`;
    }
    case "mr":
    default: {
      const dashaNote = dasha ? ` सध्याची ${dasha} दशा पत्रिकेत विशेष सक्रिय दिसत आहे.` : "";
      const invite =
        stageKey === "child"
          ? "पालक म्हणून शिक्षण, आरोग्य किंवा स्वभावाविषयी मनातील पहिला प्रश्न विचारा."
          : stageKey === "teen"
            ? "अभ्यास, परीक्षा किंवा भविष्यातील निवडीबद्दल पहिला प्रश्न मोकळेपणाने विचारा."
            : stageKey === "senior"
              ? "सन्मानाने आपल्या आरोग्याविषयी, मुलांच्या सुख-समृद्धीविषयी किंवा आध्यात्मिक शांततेविषयी पहिला प्रश्न मांडा."
              : "सध्या करिअर, विवाह, आर्थिक स्थैर्य किंवा निर्णयाबाबत मनातील सर्वात महत्त्वाचा पहिला प्रश्न कोणता?";
      return `नमस्कार ${name} जी, श्री क्षेत्र गोकर्ण येथून मी श्रीराम पंडित. आपल्या पत्रिकेतील ${chartPartsMr || "लग्न व ग्रहस्थिती"} मी आत्ताच तपासली आहे.${dashaNote} या २० मिनिटांच्या खाजगी सल्लामसलतीत ${invite}`;
    }
  }
}

/**
 * Multilingual UI translations for Consultation Chat Page elements
 * Eliminates all hardcoded strings and supports all 7 languages natively:
 * kn (Kannada), en (English), hi (Hindi), te (Telugu), ta (Tamil), ml (Malayalam), mr (Marathi)
 */
export interface ConsultationChatUiI18n {
  patrikaLoading: string;
  devoteeSenderTag: string;
  astrologerSenderTag: string;
  doshaCardTitle: string;
  specialPariharaBadge: string;
  doshaAfflictionLabel: string;
  planetaryCauseLabel: string;
  currentImpactLabel: string;
  remedySankalpaLabel: string;
  priestLabel: string;
  gokarnaLocationLabel: string;
  directCallBtn: string;
  doshaBadgeFallback: string;
  specialDoshaFallback: string;
  callRemedyBtn: string;
  astrologerFooterNote: string;
  stopAudio: string;
  listenAudio: string;
  typingAstrologer: string;
  synthesizingAnswer: string;
  faqDockHeader: string;
  minorChildBadge: string;
  yearsAgeBadge: string;
  micTooltip: string;
  sendTooltip: string;
  confirmingContact: string;
  startingSession: string;
  reviewLaterBtn: string;
  submittingReview: string;
  devoteeNameLabel: string;
  birthDetailsLabel: string;
  contactSummaryLabel: string;
  languageSummaryLabel: string;
  directAnswerBadge: string;
  directAnswerTag: string;
  explanationHeader: string;
  copyBtn: string;
  copiedToast: string;
  clearInputTooltip: string;
  ratingLevels: [string, string, string, string, string];
  headerSubtitle: string;
  gokarnaTown: string;

  // Audio player card
  audioPriestPlaying: string;
  audioPriestIdle: string;
  audioPriestPlayingSub: string;
  audioPriestIdleSub: string;
  audioPlayBtn: string;
  audioStopBtn: string;

  // Voice recording studio
  voiceRecordingActive: string;
  voiceRecordingPlaceholder: string;
  cancelBtn: string;
  refiningBtn: string;
  sendRecordedQuestionBtn: string;

  // Print & save
  savePrintBtn: string;
  downloadPdfBtn: string;
  downloadingPdfBtn: string;
  downloadPdfShortBtn: string;
  pdfReadyToast: string;

  // Contact form badges
  mandatoryPhoneBadge: string;
  optionalBadge: string;

  // Kala Chakra modal
  kalaChakraModalTitle: string;
  kalaChakraModalSubtitle: string;
  kalaChakraCloseBtn: string;

  // Dedicated Family Booking Referral
  bookForFamilyBtn: string;
  bookForFamilyModalTitle: string;
  bookForFamilyModalDesc: string;
  bookForFamilyWhatsAppBtn: string;
  bookForFamilyCallBtn: string;
  familyPriestHeader: string;
  familyReqFieldsHeader: string;
  familyFieldDob: string;
  familyFieldTob: string;
  familyFieldPob: string;

  // Loading & Session status localization
  brandOrgName: string;
  loadingStatusMsg: string;
  noTokenTitle: string;
  noTokenMsg: string;
  sessionStatusHeading: string;
  sessionNotFoundMsg: string;
  sessionDeletedMsg: string;
  readPdfWindowBadge: string;
  readPdfWindowBanner: string;
  retryLoadingBtn: string;
  chiefPriestRoleLabel: string;
  timerPendingTooltip?: string;
  timerMinShort?: string;
  timerActiveTooltip?: string;
  timerLastMinuteTooltip?: string;
  timerPdfOnlyFallback?: string;
  accurateConsultationLabel?: string;
  startTimerErrorPrefix?: string;
  bonusClaimErrorPrefix?: string;
  contactSaveErrorPrefix?: string;
  topicsToggleBtn?: string;
  topicsCollapseBtn?: string;
  jumpLatestBtn?: string;
  editChipTooltip?: string;

  // Gender selector
  genderLabel?: string;
  genderMale?: string;
  genderFemale?: string;
  genderOther?: string;
  genderUnspecified?: string;
  genderOptionalHint?: string;

  // Patrika audio hook & enhanced audio controls
  hearWelcomeVoice?: string;
  welcomeVoicePlaying?: string;
  pauseAudio?: string;
  resumeAudio?: string;
  autoPlayReplies?: string;
  confirmVoiceQuestion?: string;

  // Monetization & expiry CTAs
  topUp10MinCta?: string;
  topUp10MinDesc?: string;
  bookFamilyPackCta?: string;
  upgradeSampoornaCta?: string;
  bookGokarnaSevaCta?: string;
  selfServeTitle?: string;
  selfServeTrialCta?: string;
  selfServePayCta?: string;
}

export const CONSULTATION_CHAT_UI_I18N: Record<ConsultationLanguage, ConsultationChatUiI18n> = {
  kn: {
    headerSubtitle: "ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ ದೈವಜ್ಞ ಮುಖಾಮುಖಿ ಸಮಾಲೋಚನೆ",
    gokarnaTown: "ಗೋಕರ್ಣ",
    patrikaLoading: "ಪಂಚಾಂಗ ಹಾಗೂ ಜಾತಕ ವಿವರಗಳನ್ನು ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತಿದೆ...",
    devoteeSenderTag: "ನೀವು (ಭಕ್ತರು)",
    astrologerSenderTag: "ದೈವಜ್ಞರು (ಮುಖ್ಯ ಜ್ಯೋತಿಷಿ, ಗೋಕರ್ಣ)",
    doshaCardTitle: "॥ ಜಾತಕ ದೋಷ / ಕರ್ಮ ಸಂಬಂಧಿತ ಒಳನೋಟ ॥",
    specialPariharaBadge: "ವಿಶೇಷ ಪರಿಹಾರ",
    doshaAfflictionLabel: "⚡ ದೋಷ / ಬಾಧೆ:",
    planetaryCauseLabel: "🪐 ಗ್ರಹ ಸಂಯೋಗ:",
    currentImpactLabel: "⚠️ ಪ್ರಸ್ತುತ ಪರಿಣಾಮ:",
    remedySankalpaLabel: "🛕 ಪರಿಹಾರ ಸಂಕಲ್ಪ:",
    priestLabel: "ಆಚಾರ್ಯರು: ",
    gokarnaLocationLabel: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ",
    directCallBtn: "📞 ನೇರ ಕರೆ",
    doshaBadgeFallback: "ದೋಷ ಪರಿಹಾರ ಅಧ್ಯಾಯ:",
    specialDoshaFallback: "ವಿಶೇಷ ಜಾತಕ ದೋಷ",
    callRemedyBtn: "📞 ಪರಿಹಾರ ಕರೆ",
    astrologerFooterNote: "ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ದೈವಜ್ಞ ಉತ್ತರ",
    stopAudio: "⏹️ ನಿಲ್ಲಿಸಿ",
    listenAudio: "🔊 ಆಲಿಸಿ",
    typingAstrologer: "ದೈವಜ್ಞರು (ಮುಖ್ಯ ಜ್ಯೋತಿಷಿ, ಗೋಕರ್ಣ)",
    synthesizingAnswer: "ಶ್ರೀರಾಮ್ ಪಂಡಿತರು ಜಾತಕ ಪರಿಶೀಲಿಸಿ ಉತ್ತರಿಸುತ್ತಿದ್ದಾರೆ...",
    faqDockHeader: "ಜನಪ್ರಿಯ ಪ್ರಶ್ನಾವಳಿ (೧-ಟ್ಯಾಪ್)",
    minorChildBadge: "👶 ಬಾಲಕ/ಬಾಲಕಿ (ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ)",
    yearsAgeBadge: "ವರ್ಷ",
    micTooltip: "ಧ್ವನಿ ಮೂಲಕ ಪ್ರಶ್ನೆ ಕೇಳಿ (3-4 ನಿಮಿಷ ಮಾತನಾಡಬಹುದು)",
    sendTooltip: "ಪ್ರಶ್ನೆ ಕಳುಹಿಸಿ",
    confirmingContact: "ದೃಢೀಕರಿಸಲಾಗುತ್ತಿದೆ...",
    startingSession: "ಪ್ರಾರಂಭಿಸಲಾಗುತ್ತಿದೆ...",
    reviewLaterBtn: "ನಂತರ ಪ್ರಾರಂಭಿಸಿ (ಮುಚ್ಚಿ)",
    submittingReview: "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
    devoteeNameLabel: "ಭಕ್ತರ ಹೆಸರು (Name):",
    birthDetailsLabel: "ಜನ್ಮ ವಿವರಗಳು:",
    contactSummaryLabel: "ಸಂಪರ್ಕ:",
    languageSummaryLabel: "ಭಾಷೆ (Language):",
    directAnswerBadge: "✨ ದೈವಜ್ಞರ ನೇರ ಮಾರ್ಗದರ್ಶನ",
    directAnswerTag: "ಮುಖ್ಯ ತೀರ್ಮಾನ",
    explanationHeader: "📖 ಜ್ಯೋತಿಷ್ಯ ಹಿನ್ನೆಲೆ ಹಾಗೂ ಮಾರ್ಗದರ್ಶನ",
    copyBtn: "📋 ನಕಲಿಸಿ",
    copiedToast: "✓ ನಕಲಿಸಲಾಗಿದೆ",
    clearInputTooltip: "ತೆರವುಗೊಳಿಸಿ",
    ratingLevels: [
      "⭐ ಅತೃಪ್ತಿ (1/5)",
      "⭐⭐ ಸುಧಾರಣೆ ಅಗತ್ಯ (2/5)",
      "⭐⭐⭐ ತೃಪ್ತಿಕರ (3/5)",
      "⭐⭐⭐⭐ ಬಹಳ ಒಳ್ಳೆಯದು (4/5)",
      "⭐⭐⭐⭐⭐ ಅತ್ಯುತ್ತಮ (5/5)"
    ],
    audioPriestPlaying: "ಶ್ರೀರಾಮ್ ಪಂಡಿತರ ಧ್ವನಿ ನುಡಿಯುತ್ತಿದೆ...",
    audioPriestIdle: "ಶ್ರೀರಾಮ್ ಪಂಡಿತರ ಧ್ವನಿಯಲ್ಲಿ ಆಲಿಸಿ",
    audioPriestPlayingSub: "ನಿಲ್ಲಿಸಲು ಮತ್ತೆ ಕ್ಲಿಕ್ ಮಾಡಿ",
    audioPriestIdleSub: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಆಶೀರ್ವಚನ ಧ್ವನಿ ಶ್ರವಣ",
    audioPlayBtn: "▶️ ಆಲಿಸಿ",
    audioStopBtn: "⏸️ ನಿಲ್ಲಿಸಿ",
    voiceRecordingActive: "ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಜಾರಿಯಲ್ಲಿದೆ...",
    voiceRecordingPlaceholder: "ಸ್ಪಷ್ಟವಾಗಿ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಮಾತನಾಡಿ (೩-೪ ನಿಮಿಷ ಮಾತನಾಡಬಹುದು)...",
    cancelBtn: "✕ ರದ್ದುಗೊಳಿಸಿ",
    refiningBtn: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    sendRecordedQuestionBtn: "➤ ಪ್ರಶ್ನೆ ಕಳುಹಿಸಿ",
    savePrintBtn: "📥 ಬಗ್ಗೋಣ ಪಂಚಾಂಗ PDF ಡೌನ್‌ಲೋಡ್",
    downloadPdfBtn: "📥 ಬಗ್ಗೋಣ ಪಂಚಾಂಗ PDF ಡೌನ್‌ಲೋಡ್",
    downloadingPdfBtn: "⏳ PDF ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "ನಿಮ್ಮ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಸಮಾಲೋಚನೆ PDF ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!",
    mandatoryPhoneBadge: "* ಕಡ್ಡಾಯ (೧೦ ಅಂಕಿ)",
    optionalBadge: "ಐಚ್ಛಿಕ",
    kalaChakraModalTitle: "॥ ಕಾಲಚಕ್ರ ೪ ಪಾದಗಳ ಕಾಲಾವಧಿ ವಿವರ ॥",
    kalaChakraModalSubtitle: "೨೦ ನಿಮಿಷಗಳ ನಿಖರ ದೈವಿಕ ಸಂವಾದ ಹಂತಗಳು",
    kalaChakraCloseBtn: "ಸರಿ, ಮುಚ್ಚಿ (ಸಂವಾದಕ್ಕೆ ಹಿಂತಿರುಗಿ)",
    bookForFamilyBtn: "🎁 ಕುಟುಂಬದವರಿಗೂ ಪ್ರತ್ಯೇಕ ಸಮಾಲೋಚನೆ ಪಡೆಯಿರಿ",
    bookForFamilyModalTitle: "॥ ಕುಟುಂಬ ಸದಸ್ಯರಿಗೆ ಪ್ರತ್ಯೇಕ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ॥",
    bookForFamilyModalDesc: "ಶಾಸ್ತ್ರೋಕ್ತ ನಿಯಮ: ಪ್ರತಿಯೊಬ್ಬ ವ್ಯಕ್ತಿಯ ಜಾತಕ, ಲಗ್ನ ಹಾಗೂ ದಶಾ-ಭುಕ್ತಿಗಳು ಸಂಪೂರ್ಣ ವಿಭಿನ್ನವಾಗಿರುತ್ತವೆ. ಆದ್ದರಿಂದ ೧೦೦% ನಿಖರತೆಗಾಗಿ ಪ್ರತಿ ವ್ಯಕ್ತಿಗೂ ಪ್ರತ್ಯೇಕ ಲಿಂಕ್ ಅಗತ್ಯವಿರುತ್ತದೆ. ನಿಮ್ಮ ಕುಟುಂಬ ಸದಸ್ಯರ ವಿವರಗಳನ್ನು ಶ್ರೀರಾಮ್ ಪಂಡಿತರಿಗೆ ಕಳುಹಿಸಿ, ಹೊಸ ಲಿಂಕ್ ಪಡೆದುಕೊಳ್ಳಿ.",
    bookForFamilyWhatsAppBtn: "📲 ಶ್ರೀರಾಮ್ ಪಂಡಿತರಿಗೆ ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಕಳುಹಿಸಿ",
    bookForFamilyCallBtn: "📞 ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ ಅವರಿಗೆ ಕರೆ ಮಾಡಿ: 9972339362",
    familyPriestHeader: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಪ್ರಧಾನ ಅರ್ಚಕರು: ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362)",
    familyReqFieldsHeader: "ಹೊಸ ಪ್ರತ್ಯೇಕ ಲಿಂಕ್‌ಗಾಗಿ ಅಗತ್ಯವಿರುವ ವಿವರಗಳು:",
    familyFieldDob: "ಹುಟ್ಟಿದ ದಿನಾಂಕ (DOB):",
    familyFieldTob: "ಹುಟ್ಟಿದ ಸಮಯ (TOB):",
    familyFieldPob: "ಹುಟ್ಟಿದ ಸ್ಥಳ (POB):",
    brandOrgName: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ",
    loadingStatusMsg: "ದೈವಜ್ಞ ಸಮಾಲೋಚನೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    noTokenTitle: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಅಗತ್ಯವಿದೆ ॥",
    noTokenMsg: "೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಸಮಾಲೋಚನೆಗೆ ಪ್ರವೇಶಿಸಲು ಮುಖ್ಯ ಅರ್ಚಕರು ನೀಡಿದ ಅಧಿಕೃತ ಲಿಂಕ್ ಬಳಸಿ.",
    sessionStatusHeading: "ಸಮಾಲೋಚನೆ ಸ್ಥಿತಿ (Consultation Status)",
    sessionNotFoundMsg: "ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಮರುಪ್ರಯತ್ನಿಸಿ.",
    sessionDeletedMsg: "ಈ ಸಮಾಲೋಚನೆ ಮತ್ತು ೬ ಗಂಟೆಗಳ PDF ವೀಕ್ಷಣಾ ಅವಧಿ ಮುಕ್ತಾಯಗೊಂಡು ಡೇಟಾಬೇಸ್‌ನಿಂದ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ತೆರವುಗೊಂಡಿದೆ.",
    readPdfWindowBadge: "PDF ವೀಕ್ಷಣೆ",
    readPdfWindowBanner: "ಪ್ರಶ್ನೆಗಳು ಸ್ಥಗಿತ • ೬ ಗಂಟೆಗಳ PDF ಡೌನ್‌ಲೋಡ್ ಬಾಕಿ:",
    retryLoadingBtn: "🔄 ಮರುಪ್ರಯತ್ನಿಸಿ",
    chiefPriestRoleLabel: "ಮುಖ್ಯ ದೈವಜ್ಞರು:",
    timerPendingTooltip: "೨೦ ನಿಮಿಷಗಳ ನಿಖರ ಸಮಾಲೋಚನೆ",
    timerMinShort: "ನಿಮಿಷ",
    timerActiveTooltip: "ಕಾಲಚಕ್ರ ೪-ಪಾದ ವಿವರಗಳನ್ನು ನೋಡಲು ಸ್ಪರ್ಶಿಸಿ",
    timerLastMinuteTooltip: "🚨 ಕೊನೆಯ ೧ ನಿಮಿಷದ ಎಚ್ಚರಿಕೆ! ಕಾಲಚಕ್ರ ವಿವರಗಳಿಗೆ ಸ್ಪರ್ಶಿಸಿ",
    timerPdfOnlyFallback: "00:00 (PDF ಮಾತ್ರ)",
    accurateConsultationLabel: "ನಿಮಿಷಗಳ ನಿಖರ ಸಮಾಲೋಚನೆ",
    startTimerErrorPrefix: "ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಲು ವಿಫಲವಾಗಿದೆ: ",
    bonusClaimErrorPrefix: "ಹೆಚ್ಚುವರಿ ಸಮಯ ಸೇರಿಸಲು ವಿಫಲವಾಗಿದೆ: ",
    contactSaveErrorPrefix: "ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಉಳಿಸಲು ವಿಫಲವಾಗಿದೆ: ",
    topicsToggleBtn: "✨ ವಿಷಯಗಳು",
    topicsCollapseBtn: "▾ ಕಡಿಮೆ ಮಾಡಿ",
    jumpLatestBtn: "↓ ಹೊಸ ಉತ್ತರಕ್ಕೆ ಹೋಗಿ",
    editChipTooltip: "ಕಳುಹಿಸುವ ಮೊದಲು ಪ್ರಶ್ನೆ ತಿದ್ದಿ",
    genderLabel: "ಲಿಂಗ",
    genderMale: "ಪುರುಷ",
    genderFemale: "ಸ್ತ್ರೀ",
    genderOther: "ಇತರೆ",
    genderUnspecified: "ಹೇಳಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ",
    genderOptionalHint: "ಜ್ಯೋತಿಷ್ಯದ ಭಾವ-ವ್ಯಾಕರಣ ಸ್ಪಷ್ಟತೆಗಾಗಿ (ಐಚ್ಛಿಕ)",
    hearWelcomeVoice: "🔊 ಶ್ರೀರಾಮ್ ಪಂಡಿತರ ಜಾತಕ ಸ್ವಾಗತ ವಾಣಿ ಕೇಳಿ",
    welcomeVoicePlaying: "ಶ್ರೀರಾಮ್ ಪಂಡಿತರ ಜಾತಕ ಪರಿಚಯ ಕೇಳುತ್ತಿದ್ದೀರಿ...",
    pauseAudio: "⏸️ ವಿರಾಮ",
    resumeAudio: "▶️ ಮುಂದುವರಿಸಿ",
    autoPlayReplies: "ಉತ್ತರಗಳನ್ನು ಸ್ವಯಂ ಓದು",
    confirmVoiceQuestion: "ಧ್ವನಿ ಪ್ರಶ್ನೆ ಸರಿ ಇದೆಯೇ? ತಿದ್ದಿ ಕಳುಹಿಸಿ",
    topUp10MinCta: "⏱️ +೧೦ ನಿಮಿಷ ವಿಸ್ತರಿಸಿ (₹99)",
    topUp10MinDesc: "ತಕ್ಷಣವೇ ಸಮಾಲೋಚನೆ ಮುಂದುವರಿಸಿ ಮತ್ತು ಉಳಿದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ",
    bookFamilyPackCta: "👨‍👩‍👧 ಕುಟುಂಬ ಪ್ಯಾಕ್ ಬುಕ್ ಮಾಡಿ (೨ ಲಿಂಕ್ - ₹399)",
    upgradeSampoornaCta: "📜 ೨೫-ಅಧ್ಯಾಯ ಸಂಪೂರ್ಣ ಜಾತಕ ವರದಿ ಪಡೆಯಿರಿ",
    bookGokarnaSevaCta: "🪔 ಗೋಕರ್ಣ ಪರಿಹಾರ ಸೇವೆ ಬುಕ್ ಮಾಡಿ",
    selfServeTitle: "॥ ೨೦ ನಿಮಿಷಗಳ ಲೈವ್ ದೈವಜ್ಞ ಸಮಾಲೋಚನೆ ಬುಕ್ ಮಾಡಿ ॥",
    selfServeTrialCta: "✨ ಉಚಿತ ಜನ್ಮ ಪತ್ರಿಕೆ & ಪರಿಚಯ ನೋಡಿ (₹49 ಟ್ರಯಲ್)",
    selfServePayCta: "🔱 ಪೂರ್ಣ ೨೦-ನಿಮಿಷದ ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ (₹250)"
  },
  en: {
    headerSubtitle: "Vedic Astrology Live Interactive Consultation",
    gokarnaTown: "Gokarna",
    patrikaLoading: "Calculating sacred Panchanga and birth chart coordinates...",
    devoteeSenderTag: "You (Devotee)",
    astrologerSenderTag: "Chief Astrologer (Gokarna)",
    doshaCardTitle: "॥ Horoscope Dosha & Karmic Influence Insight ॥",
    specialPariharaBadge: "Sacred Parihara",
    doshaAfflictionLabel: "⚡ Identified Dosha:",
    planetaryCauseLabel: "🪐 Planetary Combination:",
    currentImpactLabel: "⚠️ Current Life Hardships:",
    remedySankalpaLabel: "🛕 Prescribed Remedy:",
    priestLabel: "Chief Priest: ",
    gokarnaLocationLabel: "Sri Kshetra Gokarna",
    directCallBtn: "📞 Direct Call",
    doshaBadgeFallback: "Dosha Parihara Chapter:",
    specialDoshaFallback: "Vedic Horoscope Dosha",
    callRemedyBtn: "📞 Call for Parihara",
    astrologerFooterNote: "Baggona Panchanga Astrological Oracle Guidance",
    stopAudio: "⏹️ Stop",
    listenAudio: "🔊 Listen",
    typingAstrologer: "Sri Shreeram Pandit (Gokarna)",
    synthesizingAnswer: "Sri Shreeram Pandit is reviewing your chart to guide you...",
    faqDockHeader: "Frequently Asked Questions (1-Tap)",
    minorChildBadge: "👶 Minor Child (Parent Protocol)",
    yearsAgeBadge: "yrs",
    micTooltip: "Ask question by voice (speak continuously for 3-4 mins)",
    sendTooltip: "Send Question",
    confirmingContact: "Confirming...",
    startingSession: "Starting...",
    reviewLaterBtn: "Start Later (Review Later)",
    submittingReview: "Submitting...",
    devoteeNameLabel: "Devotee Name:",
    birthDetailsLabel: "Birth Details:",
    contactSummaryLabel: "Contact:",
    languageSummaryLabel: "Language:",
    directAnswerBadge: "✨ Sacred Astrological Guidance",
    directAnswerTag: "Key Verdict",
    explanationHeader: "📖 Planetary Analysis & Guidance",
    copyBtn: "📋 Copy",
    copiedToast: "✓ Copied",
    clearInputTooltip: "Clear input",
    ratingLevels: [
      "⭐ Needs Attention (1/5)",
      "⭐⭐ Fair (2/5)",
      "⭐⭐⭐ Good (3/5)",
      "⭐⭐⭐⭐ Very Good (4/5)",
      "⭐⭐⭐⭐⭐ Excellent (5/5)"
    ],
    audioPriestPlaying: "Listening to Sri Shreeram Pandit...",
    audioPriestIdle: "Listen in Divine Priest Voice",
    audioPriestPlayingSub: "Tap stop anytime",
    audioPriestIdleSub: "Sri Kshetra Gokarna Priest Voice",
    audioPlayBtn: "▶️ Listen",
    audioStopBtn: "⏸️ Stop",
    voiceRecordingActive: "Voice Recording Active...",
    voiceRecordingPlaceholder: "Speak your question clearly (continuous 3-4 minutes support)...",
    cancelBtn: "✕ Cancel",
    refiningBtn: "Refining...",
    sendRecordedQuestionBtn: "➤ Review & Send Question",
    savePrintBtn: "📥 Download Baggona Panchanga PDF",
    downloadPdfBtn: "📥 Download Baggona Panchanga PDF",
    downloadingPdfBtn: "⏳ Preparing PDF...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "Your Baggona Panchanga Consultation PDF is downloaded!",
    mandatoryPhoneBadge: "* Mandatory (10 Digits)",
    optionalBadge: "Optional",
    kalaChakraModalTitle: "॥ Kala Chakra 4-Pada Breakdown ॥",
    kalaChakraModalSubtitle: "20-Minute Divine Astrological Timetable",
    kalaChakraCloseBtn: "Close & Return to Chat",
    bookForFamilyBtn: "🎁 Book Dedicated Consultation for Family",
    bookForFamilyModalTitle: "॥ Dedicated Consultation for Family Member ॥",
    bookForFamilyModalDesc: "Vedic Rule: Every individual has a unique Lagna, planetary positions, and Dasha periods. For 100% astrological accuracy, each family member requires a dedicated consultation link. Send their details to Chief Priest Shreeram Pandit to receive a new link.",
    bookForFamilyWhatsAppBtn: "📲 Request Dedicated Link via WhatsApp",
    bookForFamilyCallBtn: "📞 Call Priest Shreeram Pandit: 9972339362",
    familyPriestHeader: "Chief Priest Sri Shreeram Pandit (9972339362)",
    familyReqFieldsHeader: "Information Required for New Dedicated Link:",
    familyFieldDob: "Date of Birth (DOB):",
    familyFieldTob: "Time of Birth (TOB):",
    familyFieldPob: "Place of Birth (POB):",
    brandOrgName: "Sri Kshetra Gokarna Baggona Panchanga Astrology",
    loadingStatusMsg: "Loading your private Vedic consultation...",
    noTokenTitle: "॥ Official Consultation Link Required ॥",
    noTokenMsg: "Please open the dedicated 20-minute private consultation link shared by the Chief Priest.",
    sessionStatusHeading: "Consultation Status",
    sessionNotFoundMsg: "Consultation session was not found. Please verify your link or retry.",
    sessionDeletedMsg: "Your 20-minute consultation and 6-hour PDF download window have ended. This link has been permanently removed from our database.",
    readPdfWindowBadge: "PDF Window",
    readPdfWindowBanner: "Q&A Closed • Read & PDF Access Remaining:",
    retryLoadingBtn: "🔄 Retry Loading",
    chiefPriestRoleLabel: "Chief Astrologer:",
    timerPendingTooltip: "20 Minutes Allocated Consultation",
    timerMinShort: "min",
    timerActiveTooltip: "Tap to see Kala Chakra 4-Pada Timeline Details",
    timerLastMinuteTooltip: "🚨 Last 1 Minute Alert! Tap for Kala Chakra Details",
    timerPdfOnlyFallback: "00:00 (PDF Only)",
    accurateConsultationLabel: "Minutes Accurate Consultation",
    startTimerErrorPrefix: "Failed to start consultation timer: ",
    bonusClaimErrorPrefix: "Could not claim bonus time: ",
    contactSaveErrorPrefix: "Failed to save contact: ",
    topicsToggleBtn: "✨ Topics",
    topicsCollapseBtn: "▾ Compact",
    jumpLatestBtn: "↓ Latest Answer",
    editChipTooltip: "Edit question before sending",
    genderLabel: "Gender",
    genderMale: "Male",
    genderFemale: "Female",
    genderOther: "Other",
    genderUnspecified: "Prefer not to say",
    genderOptionalHint: "Tailors Jyotish Karaka & respectful phrasing (optional)",
    hearWelcomeVoice: "🔊 Hear Pandit Shreeram's Welcome on Your Chart",
    welcomeVoicePlaying: "Playing Sri Shreeram Pandit's chart introduction...",
    pauseAudio: "⏸️ Pause",
    resumeAudio: "▶️ Resume",
    autoPlayReplies: "Auto-play priest replies",
    confirmVoiceQuestion: "Review & edit your spoken question before sending",
    topUp10MinCta: "⏱️ Add +10 Mins Now (₹99)",
    topUp10MinDesc: "Resume your live chart session immediately for follow-up questions",
    bookFamilyPackCta: "👨‍👩‍👧 Book Family Pack (2 Links - ₹399)",
    upgradeSampoornaCta: "📜 Get 25-Chapter Sampoorna Master Report",
    bookGokarnaSevaCta: "🪔 Book Gokarna Parihara Seva",
    selfServeTitle: "॥ Book Your 20-Minute Live Jyotish Consultation ॥",
    selfServeTrialCta: "✨ Try Birth Patrika & First Hook (₹49 Starter)",
    selfServePayCta: "🔱 Unlock Full 20-Min Live Consultation (₹250)"
  },
  hi: {
    headerSubtitle: "वैदिक ज्योतिष दैवज्ञ प्रत्यक्ष परामर्श",
    gokarnaTown: "गोकर्ण",
    patrikaLoading: "पंचांग एवं जन्म कुंडली विवरणों की गणना की जा रही है...",
    devoteeSenderTag: "आप (भक्त)",
    astrologerSenderTag: "दैवज्ञ (मुख्य ज्योतिषी, गोकर्ण)",
    doshaCardTitle: "॥ जन्मकुंडली दोष एवं कर्म प्रभाव ॥",
    specialPariharaBadge: "विशेष परिहार",
    doshaAfflictionLabel: "⚡ दोष / बाधा:",
    planetaryCauseLabel: "🪐 ग्रह संयोग:",
    currentImpactLabel: "⚠️ वर्तमान प्रभाव:",
    remedySankalpaLabel: "🛕 परिहार संकल्प:",
    priestLabel: "आचार्य: ",
    gokarnaLocationLabel: "श्री क्षेत्र गोकर्ण",
    directCallBtn: "📞 सीधे कॉल करें",
    doshaBadgeFallback: "दोष परिहार अध्याय:",
    specialDoshaFallback: "विशेष जन्मकुंडली दोष",
    callRemedyBtn: "📞 परिहार कॉल",
    astrologerFooterNote: "श्री बग्गोण पंचांग दैवज्ञ उत्तर",
    stopAudio: "⏹️ रोकें",
    listenAudio: "🔊 सुनें",
    typingAstrologer: "श्रीराम पंडित जी (गोकर्ण)",
    synthesizingAnswer: "श्रीराम पंडित जी जन्मकुंडली का विश्लेषण कर उत्तर दे रहे हैं...",
    faqDockHeader: "लोकप्रिय प्रश्न (१-टैप)",
    minorChildBadge: "👶 बाल जातक (माता-पिता मार्गदर्शन)",
    yearsAgeBadge: "वर्ष",
    micTooltip: "आवाज से प्रश्न पूछें (3-4 मिनट निरंतर बोल सकते हैं)",
    sendTooltip: "प्रश्न भेजें",
    confirmingContact: "सत्यापित किया जा रहा है...",
    startingSession: "प्रारंभ हो रहा है...",
    reviewLaterBtn: "बाद में प्रारंभ करें",
    submittingReview: "जमा किया जा रहा है...",
    devoteeNameLabel: "भक्त का नाम:",
    birthDetailsLabel: "जन्म विवरण:",
    contactSummaryLabel: "संपर्क:",
    languageSummaryLabel: "भाषा:",
    directAnswerBadge: "✨ मुख्य ज्योतिषीय मार्गदर्शन",
    directAnswerTag: "मुख्य निर्णय",
    explanationHeader: "📖 ज्योतिषीय कारण एवं मार्गदर्शन",
    copyBtn: "📋 कॉपी करें",
    copiedToast: "✓ कॉपी हो गया",
    clearInputTooltip: "साफ़ करें",
    ratingLevels: [
      "⭐ असंतोषजनक (1/5)",
      "⭐⭐ सुधार आवश्यक (2/5)",
      "⭐⭐⭐ संतोषजनक (3/5)",
      "⭐⭐⭐⭐ बहुत अच्छा (4/5)",
      "⭐⭐⭐⭐⭐ उत्कृष्ट (5/5)"
    ],
    audioPriestPlaying: "श्रीराम पंडित जी की पावन वाणी सुन रहे हैं...",
    audioPriestIdle: "श्रीराम पंडित जी की वाणी में सुनें",
    audioPriestPlayingSub: "रोकने के लिए दोबारा टैप करें",
    audioPriestIdleSub: "श्री क्षेत्र गोकर्ण आशीर्वाद वाणी श्रवण",
    audioPlayBtn: "▶️ सुनें",
    audioStopBtn: "⏸️ रोकें",
    voiceRecordingActive: "आवाज रिकॉर्डिंग जारी है...",
    voiceRecordingPlaceholder: "स्पष्ट रूप से अपना प्रश्न बोलें (३-४ मिनट तक बोल सकते हैं)...",
    cancelBtn: "✕ रद्द करें",
    refiningBtn: "समीक्षा हो रही है...",
    sendRecordedQuestionBtn: "➤ प्रश्न भेजें",
    savePrintBtn: "📥 बग्गोण पंचांग PDF डाउनलोड करें",
    downloadPdfBtn: "📥 बग्गोण पंचांग PDF डाउनलोड करें",
    downloadingPdfBtn: "⏳ PDF तैयार हो रहा है...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "आपका बग्गोण पंचांग परामर्श PDF डाउनलोड हो गया है!",
    mandatoryPhoneBadge: "* अनिवार्य (१० अंक)",
    optionalBadge: "ऐच्छिक",
    kalaChakraModalTitle: "॥ कालचक्र ४ पाद समयावधि विवरण ॥",
    kalaChakraModalSubtitle: "२० मिनट के सटीक वैदिक परामर्श चरण",
    kalaChakraCloseBtn: "बंद करें (संवाद पर वापस जाएं)",
    bookForFamilyBtn: "🎁 परिवार के लिए अलग परामर्श लिंक प्राप्त करें",
    bookForFamilyModalTitle: "॥ परिवार के सदस्य के लिए समर्पित परामर्श लिंक ॥",
    bookForFamilyModalDesc: "शास्त्रोक्त नियम: प्रत्येक व्यक्ति का लग्न, ग्रह स्थिति और दशा-भुक्ति पूर्णतः भिन्न होती है। १००% सटीकता के लिए प्रत्येक सदस्य हेतु अलग लिंक आवश्यक है। अपने परिवार के सदस्य का विवरण मुख्य पुरोहित श्रीराम पंडित जी को भेजकर नया लिंक प्राप्त करें।",
    bookForFamilyWhatsAppBtn: "📲 श्रीराम पंडित जी को व्हाट्सएप पर विवरण भेजें",
    bookForFamilyCallBtn: "📞 श्रीराम पंडित जी को कॉल करें: 9972339362",
    familyPriestHeader: "श्री क्षेत्र गोकर्ण मुख्य पुरोहित: श्रीराम पंडित (9972339362)",
    familyReqFieldsHeader: "नए समर्पित लिंक के लिए आवश्यक विवरण:",
    familyFieldDob: "जन्म तिथि (DOB):",
    familyFieldTob: "जन्म समय (TOB):",
    familyFieldPob: "जन्म स्थान (POB):",
    brandOrgName: "श्री क्षेत्र गोकर्ण बग्गोण पंचांग ज्योतिष",
    loadingStatusMsg: "आपका वैदिक परामर्श कक्ष लोड हो रहा है...",
    noTokenTitle: "॥ आधिकारिक परामर्श लिंक आवश्यक है ॥",
    noTokenMsg: "कृपया मुख्य पुरोहित द्वारा प्रदत्त आधिकारिक २०-मिनट परामर्श लिंक का उपयोग करें।",
    sessionStatusHeading: "परामर्श स्थिति",
    sessionNotFoundMsg: "परामर्श सत्र डेटाबेस में नहीं मिला। कृपया अपने लिंक की पुष्टि करें या पुनः प्रयास करें।",
    sessionDeletedMsg: "आपका २० मिनट का परामर्श एवं ६ घंटे की PDF डाउनलोड अवधि पूर्ण हो चुकी है। यह लिंक डेटाबेस से स्थायी रूप से हटा दिया गया है।",
    readPdfWindowBadge: "PDF अवधि",
    readPdfWindowBanner: "प्रश्न बंद • ६ घंटे PDF डाउनलोड शेष:",
    retryLoadingBtn: "🔄 पुनः प्रयास करें",
    chiefPriestRoleLabel: "मुख्य दैवज्ञ:",
    timerPendingTooltip: "२० मिनट का आवंटित परामर्श",
    timerMinShort: "मिनट",
    timerActiveTooltip: "कालचक्र ४-पाद विवरण देखने के लिए टैप करें",
    timerLastMinuteTooltip: "🚨 अंतिम १ मिनट की चेतावनी! कालचक्र विवरण के लिए टैप करें",
    timerPdfOnlyFallback: "00:00 (केवल PDF)",
    accurateConsultationLabel: "मिनट का सटीक वैदिक परामर्श",
    startTimerErrorPrefix: "परामर्श समय प्रारंभ करने में त्रुटि: ",
    bonusClaimErrorPrefix: "अतिरिक्त समय जोड़ने में त्रुटि: ",
    contactSaveErrorPrefix: "संपर्क सहेजने में त्रुटि: ",
    topicsToggleBtn: "✨ विषय",
    topicsCollapseBtn: "▾ संक्षिप्त",
    jumpLatestBtn: "↓ नवीनतम उत्तर",
    editChipTooltip: "भेजने से पहले प्रश्न संपादित करें",
    genderLabel: "लिंग",
    genderMale: "पुरुष",
    genderFemale: "महिला",
    genderOther: "अन्य",
    genderUnspecified: "बताना नहीं चाहते",
    genderOptionalHint: "ज्योतिषीय कारक व सटीक संबोधन हेतु (ऐच्छिक)",
    hearWelcomeVoice: "🔊 अपनी कुंडली पर श्रीराम पंडित जी का स्वागत सुनें",
    welcomeVoicePlaying: "श्रीराम पंडित जी की कुंडली भूमिका चल रही है...",
    pauseAudio: "⏸️ विराम",
    resumeAudio: "▶️ पुनः चलाएं",
    autoPlayReplies: "उत्तर स्वतः सुनाएं",
    confirmVoiceQuestion: "भेजने से पहले बोला गया प्रश्न जांचें व सुधारें",
    topUp10MinCta: "⏱️ +१० मिनट तुरंत बढ़ाएं (₹99)",
    topUp10MinDesc: "बिना रुके अपने शेष प्रश्नों के लिए सत्र आगे बढ़ाएं",
    bookFamilyPackCta: "👨‍👩‍👧 परिवार पैक बुक करें (२ लिंक - ₹399)",
    upgradeSampoornaCta: "📜 २५-अध्याय संपूर्ण जन्मपत्रिका रिपोर्ट प्राप्त करें",
    bookGokarnaSevaCta: "🪔 गोकर्ण परिहार सेवा बुक करें",
    selfServeTitle: "॥ २० मिनट का लाइव वैदिक ज्योतिष परामर्श बुक करें ॥",
    selfServeTrialCta: "✨ जन्म पत्रिका एवं प्रारंभिक संकेत देखें (₹49 ट्रायल)",
    selfServePayCta: "🔱 पूर्ण २०-मिनट परामर्श शुरू करें (₹250)"
  },
  te: {
    headerSubtitle: "వైదిక జ్యోతిష దైవజ్ఞ ప్రత్యక్ష సంభాషణ",
    gokarnaTown: "గోకర్ణ",
    patrikaLoading: "పంచాంగం మరియు జాతక వివరాలు లెక్కించబడుతున్నాయి...",
    devoteeSenderTag: "మీరు (భక్తులు)",
    astrologerSenderTag: "దైవజ్ఞులు (ప్రధాన జ్యోతిష్యులు, గోకర్ణ)",
    doshaCardTitle: "॥ జాతక దోషం / కర్మ సంబంధిత సమాచారం ॥",
    specialPariharaBadge: "ప్రత్యేక పరిహారం",
    doshaAfflictionLabel: "⚡ దోషం / బాధ:",
    planetaryCauseLabel: "🪐 గ్రహ కలయిక:",
    currentImpactLabel: "⚠️ ప్రస్తుత ప్రభావం:",
    remedySankalpaLabel: "🛕 పరిహార సంకల్పం:",
    priestLabel: "ఆచార్యులు: ",
    gokarnaLocationLabel: "శ్రీ క్షేత్ర గోకర్ణ",
    directCallBtn: "📞 నేరుగా కాల్ చేయండి",
    doshaBadgeFallback: "దోష పరిహార అధ్యాయం:",
    specialDoshaFallback: "ప్రత్యేక జాతక దోషం",
    callRemedyBtn: "📞 పరిహార కాల్",
    astrologerFooterNote: "శ్రీ బగ్గోణ పంచాంగ దైవజ్ఞ సమాధానం",
    stopAudio: "⏹️ ఆపండి",
    listenAudio: "🔊 వినండి",
    typingAstrologer: "శ్రీరామ్ పండితులు (గోకర్ణ)",
    synthesizingAnswer: "శ్రీరామ్ పండితులు జాతకాన్ని పరిశీలించి సమాధానం ఇస్తున్నారు...",
    faqDockHeader: "తరచుగా అడిగే ప్రశ్నలు (1-ట్యాప్)",
    minorChildBadge: "👶 బాల జాతకుడు (తల్లిదండ్రుల మార్గదర్శకత్వం)",
    yearsAgeBadge: "సంవత్సరాలు",
    micTooltip: "వాయిస్ ద్వారా ప్రశ్న అడగండి (3-4 నిమిషాలు మాట్లాడవచ్చు)",
    sendTooltip: "ప్రశ్న పంపండి",
    confirmingContact: "ధృవీకరిస్తోంది...",
    startingSession: "ప్రారంభమవుతోంది...",
    reviewLaterBtn: "తరువాత ప్రారంభించండి",
    submittingReview: "సమర్పిస్తోంది...",
    devoteeNameLabel: "భక్తుని పేరు:",
    birthDetailsLabel: "జన్మ వివరాలు:",
    contactSummaryLabel: "సంప్రదింపు:",
    languageSummaryLabel: "భాష:",
    directAnswerBadge: "✨ ప్రధాన జ్యోతిష్య మార్గదర్శకత్వం",
    directAnswerTag: "ముఖ్య నిర్ణయం",
    explanationHeader: "📖 జ్యోతిష్య నేపథ్యం మరియు మార్గదర్శకత్వం",
    copyBtn: "📋 కాపీ చేయండి",
    copiedToast: "✓ కాపీ చేయబడింది",
    clearInputTooltip: "క్లియర్ చేయండి",
    ratingLevels: [
      "⭐ అసంతృప్తి (1/5)",
      "⭐⭐ మెరుగుదల అవసరం (2/5)",
      "⭐⭐⭐ సంతృప్తికరం (3/5)",
      "⭐⭐⭐⭐ చాలా బాగుంది (4/5)",
      "⭐⭐⭐⭐⭐ అద్భుతం (5/5)"
    ],
    audioPriestPlaying: "శ్రీరామ్ పండితుల పవిత్ర వాణి వింటున్నారు...",
    audioPriestIdle: "శ్రీరామ్ పండితుల వాణిలో వినండి",
    audioPriestPlayingSub: "ఆపడానికి మళ్లీ నొక్కండి",
    audioPriestIdleSub: "శ్రీ క్షేత్ర గోకర్ణ ఆశీర్వచన వాణి శ్రవణం",
    audioPlayBtn: "▶️ వినండి",
    audioStopBtn: "⏸️ ఆపండి",
    voiceRecordingActive: "వాయిస్ రికార్డింగ్ కొనసాగుతోంది...",
    voiceRecordingPlaceholder: "స్పష్టంగా మీ ప్రశ్నను మాట్లాడండి (3-4 నిమిషాలు మాట్లాడవచ్చు)...",
    cancelBtn: "✕ రద్దు చేయండి",
    refiningBtn: "సమీక్షిస్తోంది...",
    sendRecordedQuestionBtn: "➤ ప్రశ్న పంపండి",
    savePrintBtn: "📥 బగ్గోణ పంచాంగం PDF డౌన్‌లోడ్",
    downloadPdfBtn: "📥 బగ్గోణ పంచాంగం PDF డౌన్‌లోడ్",
    downloadingPdfBtn: "⏳ PDF సిద్ధమవుతోంది...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "మీ బగ్గోణ పంచాంగం సంప్రదింపు PDF డౌన్‌లోడ్ చేయబడింది!",
    mandatoryPhoneBadge: "* తప్పనిసరి (10 అంకెలు)",
    optionalBadge: "ఐచ్ఛికం",
    kalaChakraModalTitle: "॥ కాలచక్ర 4 పాదాల వ్యవధి వివరాలు ॥",
    kalaChakraModalSubtitle: "20 నిమిషాల ఖచ్చితమైన వైదిక సంభాషణ దశలు",
    kalaChakraCloseBtn: "మూసివేయి (సంభాషణకు తిరిగి వెళ్లండి)",
    bookForFamilyBtn: "🎁 కుటుంబ సభ్యులకు ప్రత్యేక సంప్రదింపు లింక్ పొందండి",
    bookForFamilyModalTitle: "॥ కుటుంబ సభ్యునికి ప్రత్యేక సంప్రదింపు లింక్ ॥",
    bookForFamilyModalDesc: "శాస్త్రోక్త నియమం: ప్రతి వ్యక్తి జాతకం, లగ్నం మరియు దశా భుక్తులు భిన్నంగా ఉంటాయి. 100% ఖచ్చితత్వం కోసం ప్రతి కుటుంబ సభ్యునికి ప్రత్యేక లింక్ అవసరం. మీ కుటుంబ సభ్యుల వివరాలను శ్రీరామ్ పండితులకు పంపి కొత్త లింక్ పొందండి.",
    bookForFamilyWhatsAppBtn: "📲 శ్రీరామ్ పండితులకు వాట్సాప్‌లో వివరాలు పంపండి",
    bookForFamilyCallBtn: "📞 శ్రీరామ్ పండితుల వారిని సంప్రదించండి: 9972339362",
    familyPriestHeader: "శ్రీ క్షేత్ర గోకర్ణ ప్రధాన అర్చకులు: శ్రీరామ్ పండిత్ (9972339362)",
    familyReqFieldsHeader: "కొత్త ప్రత్యేక లింక్ కోసం కావాల్సిన వివరాలు:",
    familyFieldDob: "పుట్టిన తేదీ (DOB):",
    familyFieldTob: "పుట్టిన సమయం (TOB):",
    familyFieldPob: "పుట్టిన స్థలం (POB):",
    brandOrgName: "శ్రీ క్షేత్ర గోకర్ణ బగ్గోణ పంచాంగ జ్యోతిష్యం",
    loadingStatusMsg: "మీ వైదిక సంప్రదింపు గది లోడ్ అవుతోంది...",
    noTokenTitle: "॥ అధికారిక సంప్రదింపు లింక్ అవసరం ॥",
    noTokenMsg: "దయచేసి ప్రధాన అర్చకులు అందించిన అధికారిక 20 నిమిషాల సంప్రదింపు లింక్ ఉపయోగించండి.",
    sessionStatusHeading: "సంప్రదింపు స్థితి",
    sessionNotFoundMsg: "ఈ సంప్రదింపు లింక్ డేటాబేస్‌లో కనుగొనబడలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.",
    sessionDeletedMsg: "మీ 20 నిమిషాల సంప్రదింపు మరియు 6 గంటల PDF డౌన్‌లోడ్ గడువు ముగిసింది. ఈ లింక్ డేటాబేస్ నుండి శాశ్వతంగా తొలగించబడింది.",
    readPdfWindowBadge: "PDF సమయం",
    readPdfWindowBanner: "ప్రశ్నలు ముగిశాయి • 6 గంటల PDF అందుబాటు:",
    retryLoadingBtn: "🔄 మళ్లీ ప్రయత్నించండి",
    chiefPriestRoleLabel: "ప్రధాన దైవజ్ఞులు:",
    timerPendingTooltip: "20 నిమిషాల కేటాయించిన సంప్రదింపులు",
    timerMinShort: "నిమి",
    timerActiveTooltip: "కాలచక్ర 4-పాద వివరాల కోసం నొక్కండి",
    timerLastMinuteTooltip: "🚨 చివరి 1 నిమిషం హెచ్చరిక! వివరాల కోసం నొక్కండి",
    timerPdfOnlyFallback: "00:00 (PDF మాత్రమే)",
    accurateConsultationLabel: "నిమిషాల ఖచ్చితమైన సంప్రదింపులు",
    startTimerErrorPrefix: "సంప్రదింపు సమయం ప్రారంభించడం విఫలమైంది: ",
    bonusClaimErrorPrefix: "అదనపు సమయం పొందడం విఫలమైంది: ",
    contactSaveErrorPrefix: "సంప్రదింపు వివరాలు భద్రపరచడం విఫలమైంది: ",
    topicsToggleBtn: "✨ అంశాలు",
    topicsCollapseBtn: "▾ కుదించు",
    jumpLatestBtn: "↓ తాజా సమాధానం",
    editChipTooltip: "పంపే ముందు ప్రశ్నను సవరించండి",
    genderLabel: "లింగం",
    genderMale: "పురుషుడు",
    genderFemale: "స్త్రీ",
    genderOther: "ఇతర",
    genderUnspecified: "చెప్పదలుచుకోలేదు",
    genderOptionalHint: "జ్యోతిష్య కారక మరియు గౌరవ సంబోధన కొరకు (ఐచ్ఛికం)",
    hearWelcomeVoice: "🔊 మీ జాతకంపై శ్రీరామ్ పండిత్ స్వాగత వాణి వినండి",
    welcomeVoicePlaying: "శ్రీరామ్ పండిత్ జాతక పరిచయం వినిపిస్తోంది...",
    pauseAudio: "⏸️ విరామం",
    resumeAudio: "▶️ కొనసాగించు",
    autoPlayReplies: "సమాధానాలను స్వయంచాలకంగా వినిపించు",
    confirmVoiceQuestion: "పంపే ముందు మీ మాటలను సరిచూసి మార్చుకోండి",
    topUp10MinCta: "⏱️ +10 నిమిషాలు వెంటనే పొడిగించండి (₹99)",
    topUp10MinDesc: "మిగిలిన ప్రశ్నల కోసం వెంటనే సంప్రదింపును కొనసాగించండి",
    bookFamilyPackCta: "👨‍👩‍👧 కుటుంబ ప్యాక్ బుక్ చేయండి (2 లింక్‌లు - ₹399)",
    upgradeSampoornaCta: "📜 25-అధ్యాయాల సంపూర్ణ జాతక నివేదిక పొందండి",
    bookGokarnaSevaCta: "🪔 గోకర్ణ పరిహార సేవ బుక్ చేయండి",
    selfServeTitle: "॥ 20 నిమిషాల లైవ్ జ్యోతిష్య సంప్రదింపు బుక్ చేయండి ॥",
    selfServeTrialCta: "✨ ఉచిత జన్మ పత్రిక & మొదటి సూచన చూడండి (₹49 ట్రయల్)",
    selfServePayCta: "🔱 పూర్తి 20-నిమిషాల సంప్రదింపు ప్రారంభించండి (₹250)"
  },
  ta: {
    headerSubtitle: "வேத ஜோதிட நேரடி ஆலோசனை அரங்கம்",
    gokarnaTown: "கோகர்ணம்",
    patrikaLoading: "பஞ்சாங்கம் மற்றும் ஜாதக விவரங்கள் கணக்கிடப்படுகின்றன...",
    devoteeSenderTag: "நீங்கள் (பக்தர்)",
    astrologerSenderTag: "ஜோதிடர் (தலைமை ஜோதிடர், கோகர்ணம்)",
    doshaCardTitle: "॥ ஜாதக தோஷம் / கர்ம தாக்கம் ॥",
    specialPariharaBadge: "சிறப்பு பரிகாரம்",
    doshaAfflictionLabel: "⚡ தோஷம் / பாதிப்பு:",
    planetaryCauseLabel: "🪐 கிரக சேர்க்கை:",
    currentImpactLabel: "⚠️ தற்போதைய தாக்கம்:",
    remedySankalpaLabel: "🛕 பரிகார சங்கல்பம்:",
    priestLabel: "ஆசாரியர்: ",
    gokarnaLocationLabel: "ஸ்ரீ க்ஷேத்ர கோகர்ணம்",
    directCallBtn: "📞 நேரடி அழைப்பு",
    doshaBadgeFallback: "தோஷ பரிகார அத்தியாயம்:",
    specialDoshaFallback: "சிறப்பு ஜாதக தோஷம்",
    callRemedyBtn: "📞 பரிகார அழைப்பு",
    astrologerFooterNote: "ஸ்ரீ பக்கோண பஞ்சாங்க ஜோதிட பதில்",
    stopAudio: "⏹️ நிறுத்து",
    listenAudio: "🔊 கேளுங்கள்",
    typingAstrologer: "ஸ்ரீராம் பண்டிதர் (கோகர்ணம்)",
    synthesizingAnswer: "ஸ்ரீராம் பண்டிதர் ஜாதகத்தை ஆராய்ந்து பதிலளிக்கிறார்...",
    faqDockHeader: "அடிக்கடி கேட்கப்படும் கேள்விகள் (1-தட்டல்)",
    minorChildBadge: "👶 குழந்தை ஜாதகம் (பெற்றோர் வழிகாட்டல்)",
    yearsAgeBadge: "வயது",
    micTooltip: "குரல் மூலம் கேள்வி கேளுங்கள் (3-4 நிமிடங்கள் பேசலாம்)",
    sendTooltip: "கேள்வி அனுப்பவும்",
    confirmingContact: "உறுதிப்படுத்தப்படுகிறது...",
    startingSession: "தொடங்குகிறது...",
    reviewLaterBtn: "பிறகு தொடங்கவும்",
    submittingReview: "சமர்ப்பிக்கப்படுகிறது...",
    devoteeNameLabel: "பக்தர் பெயர்:",
    birthDetailsLabel: "பிறந்த விவரங்கள்:",
    contactSummaryLabel: "தொடர்பு:",
    languageSummaryLabel: "மொழி:",
    directAnswerBadge: "✨ முதன்மை வழிகாட்டல்",
    directAnswerTag: "முக்கிய தீர்ப்பு",
    explanationHeader: "📖 ஜோதிட விளக்கம் மற்றும் வழிகாட்டுதல்",
    copyBtn: "📋 நகலெடு",
    copiedToast: "✓ நகலெடுக்கப்பட்டது",
    clearInputTooltip: "அழி",
    ratingLevels: [
      "⭐ திருப்தியற்றது (1/5)",
      "⭐⭐ முன்னேற்றம் தேவை (2/5)",
      "⭐⭐⭐ திருப்திகரம் (3/5)",
      "⭐⭐⭐⭐ மிக நன்று (4/5)",
      "⭐⭐⭐⭐⭐ மிகச்சிறந்தது (5/5)"
    ],
    audioPriestPlaying: "ஸ்ரீராம் பண்டிதரின் குரல் ஒலிக்கிறது...",
    audioPriestIdle: "ஸ்ரீராம் பண்டிதரின் குரலில் கேளுங்கள்",
    audioPriestPlayingSub: "நிறுத்த மீண்டும் தட்டவும்",
    audioPriestIdleSub: "ஸ்ரீ க்ஷேத்ர கோகர்ணம் ஆசிர்வாத குரல்",
    audioPlayBtn: "▶️ கேளுங்கள்",
    audioStopBtn: "⏸️ நிறுத்து",
    voiceRecordingActive: "குரல் பதிவு செய்யப்படுகிறது...",
    voiceRecordingPlaceholder: "உங்கள் கேள்வியை தெளிவாகப் பேசுங்கள் (3-4 நிமிடங்கள் பேசலாம்)...",
    cancelBtn: "✕ ரத்து செய்",
    refiningBtn: "சரிபார்க்கப்படுகிறது...",
    sendRecordedQuestionBtn: "➤ கேள்வி அனுப்பவும்",
    savePrintBtn: "📥 பக்கோண பஞ்சாங்கம் PDF பதிவிறக்கம்",
    downloadPdfBtn: "📥 பக்கோண பஞ்சாங்கம் PDF பதிவிறக்கம்",
    downloadingPdfBtn: "⏳ PDF தயாராகிறது...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "உங்கள் பக்கோண பஞ்சாங்கம் ஆலோசனை PDF பதிவிறக்கம் செய்யப்பட்டது!",
    mandatoryPhoneBadge: "* கட்டாயம் (10 இலக்கங்கள்)",
    optionalBadge: "விருப்பமானது",
    kalaChakraModalTitle: "॥ காலசக்கர 4 பாத கால அட்டவணை ॥",
    kalaChakraModalSubtitle: "20 நிமிட துல்லிய வேத ஆலோசனை படிகள்",
    kalaChakraCloseBtn: "மூடு (உரையாடலுக்குத் திரும்பு)",
    bookForFamilyBtn: "🎁 குடும்பத்தினருக்கு தனிப்பட்ட ஆலோசனை பெறுக",
    bookForFamilyModalTitle: "॥ குடும்ப உறுப்பினருக்கான பிரத்யேக ஆலோசனை லிங்க் ॥",
    bookForFamilyModalDesc: "சாஸ்திர விதி: ஒவ்வொரு நபரின் ஜாதகம், லக்னம் மற்றும் தசா-புக்திகள் முற்றிலும் மாறுபட்டவை. 100% துல்லியத்திற்காக ஒவ்வொரு குடும்ப உறுப்பினருக்கும் தனி லிங்க் தேவை. விவரங்களை ஸ்ரீராம் பண்டிதருக்கு அனுப்பி புதிய லிங்க் பெறவும்.",
    bookForFamilyWhatsAppBtn: "📲 ஸ்ரீராம் பண்டிதருக்கு வாட்ஸ்அப்பில் விவரம் அனுப்புக",
    bookForFamilyCallBtn: "📞 ஸ்ரீராம் பண்டிதரை அழைக்கவும்: 9972339362",
    familyPriestHeader: "ஸ்ரீ க்ஷேத்ர கோகர்ணம் தலைமை அர்ச்சகர்: ஸ்ரீராம் பண்டிட் (9972339362)",
    familyReqFieldsHeader: "புதிய பிரத்யேக லிங்கிற்கு தேவையான விவரங்கள்:",
    familyFieldDob: "பிறந்த தேதி (DOB):",
    familyFieldTob: "பிறந்த நேரம் (TOB):",
    familyFieldPob: "பிறந்த இடம் (POB):",
    brandOrgName: "ஸ்ரீ க்ஷேத்ர கோகர்ணம் பக்கோண பஞ்சாங்க ஜோதிடம்",
    loadingStatusMsg: "உங்கள் வேத ஆலோசனை அறை திறக்கப்படுகிறது...",
    noTokenTitle: "॥ அதிகாரப்பூர்வ ஆலோசனை லிங்க் தேவை ॥",
    noTokenMsg: "தயவுசெய்து தலைமை அர்ச்சகர் வழங்கிய 20 நிமிட பிரத்யேக லிங்கைப் பயன்படுத்தவும்.",
    sessionStatusHeading: "ஆலோசனை நிலை",
    sessionNotFoundMsg: "ஆலோசனை அமர்வு கிடைக்கவில்லை. லிங்கைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    sessionDeletedMsg: "உங்கள் 20 நிமிட ஆலோசனை மற்றும் 6 மணி நேர PDF பதிவிறக்க அவகாசம் முடிந்துவிட்டது. இந்த இணைப்பு தரவுத்தளத்திலிருந்து நிரந்தரமாக நீக்கப்பட்டது.",
    readPdfWindowBadge: "PDF நேரம்",
    readPdfWindowBanner: "கேள்விகள் முடிவு • 6 மணி PDF அவகாசம்:",
    retryLoadingBtn: "🔄 மீண்டும் முயற்சிக்கவும்",
    chiefPriestRoleLabel: "தலைமை ஜோதிடர்:",
    timerPendingTooltip: "20 நிமிட ஒதுக்கப்பட்ட ஆலோசனை",
    timerMinShort: "நிமி",
    timerActiveTooltip: "காலசக்கர 4-பாத விவரங்களைப் பார்க்க தட்டவும்",
    timerLastMinuteTooltip: "🚨 கடைசி 1 நிமிட எச்சரிக்கை! விவரங்களுக்கு தட்டவும்",
    timerPdfOnlyFallback: "00:00 (PDF மட்டும்)",
    accurateConsultationLabel: "நிமிட துல்லிய ஆலோசனை",
    startTimerErrorPrefix: "ஆலோசனை நேரத்தைத் தொடங்க முடியவில்லை: ",
    bonusClaimErrorPrefix: "கூடுதல் நேரத்தைச் சேர்க்க முடியவில்லை: ",
    contactSaveErrorPrefix: "தொடர்பு விவரங்களைச் சேமிக்க முடியவில்லை: ",
    topicsToggleBtn: "✨ தலைப்புகள்",
    topicsCollapseBtn: "▾ சுருக்கு",
    jumpLatestBtn: "↓ சமீபத்திய பதில்",
    editChipTooltip: "அனுப்பும் முன் கேள்வியைத் திருத்தவும்",
    genderLabel: "பாலினம்",
    genderMale: "ஆண்",
    genderFemale: "பெண்",
    genderOther: "மற்றவை",
    genderUnspecified: "குறிப்பிட விரும்பவில்லை",
    genderOptionalHint: "ஜோதிட காரகர் மற்றும் மரியாதை மொழிநடைக்காக (விருப்பத் தேர்வு)",
    hearWelcomeVoice: "🔊 உங்கள் ஜாதகத்திற்கு ஸ்ரீராம் பண்டிதர் வாழ்த்துக் குரல் கேட்க",
    welcomeVoicePlaying: "ஸ்ரீராம் பண்டிதரின் ஜாதக அறிமுகம் ஒலிக்கிறது...",
    pauseAudio: "⏸️ இடைநிறுத்து",
    resumeAudio: "▶️ தொடர்க",
    autoPlayReplies: "பதில்களைத் தானாக ஒலிக்கச் செய்",
    confirmVoiceQuestion: "அனுப்பும் முன் பேசிய கேள்வியைச் சரிபார்க்கவும்",
    topUp10MinCta: "⏱️ +10 நிமிடங்கள் உடனே நீட்டிக்கவும் (₹99)",
    topUp10MinDesc: "மீதமுள்ள கேள்விகளைக் கேட்க உடனே அமர்வைத் தொடருங்கள்",
    bookFamilyPackCta: "👨‍👩‍👧 குடும்பத் தொகுப்பு பதிவு செய்க (2 இணைப்புகள் - ₹399)",
    upgradeSampoornaCta: "📜 25-அத்தியாய சம்பூர்ண ஜாதக அறிக்கை பெறவும்",
    bookGokarnaSevaCta: "🪔 கோகர்ண பரிகார சேவை பதிவு செய்க",
    selfServeTitle: "॥ 20 நிமிட நேரலை ஜோதிட ஆலோசனை பதிவு செய்க ॥",
    selfServeTrialCta: "✨ பிறந்த பத்திரிகை & முதல் குறிப்பு பார்க்க (₹49 சோதனை)",
    selfServePayCta: "🔱 முழு 20-நிமிட ஆலோசனையைத் தொடங்கவும் (₹250)"
  },
  ml: {
    headerSubtitle: "വൈദിക ജ്യോതിഷ ലൈവ് മുഖാമുഖം കൺസൾട്ടേഷൻ",
    gokarnaTown: "ഗോകർണ്ണം",
    patrikaLoading: "പഞ്ചാംഗവും ജാതക വിവരങ്ങളും കണക്കാക്കുന്നു...",
    devoteeSenderTag: "നിങ്ങൾ (ഭക്തൻ)",
    astrologerSenderTag: "ജ്യോതിഷി (പ്രധാന ജ്യോതിഷി, ഗോകർണ്ണം)",
    doshaCardTitle: "॥ ജാതക ദോഷം / കർമ്മ സ്വാധീനം ॥",
    specialPariharaBadge: "പ്രത്യേക പരിഹാരം",
    doshaAfflictionLabel: "⚡ ദോഷം / ബാധ:",
    planetaryCauseLabel: "🪐 ഗ്രഹ സംയോഗം:",
    currentImpactLabel: "⚠️ നിലവിലെ സ്വാധീനം:",
    remedySankalpaLabel: "🛕 പരിഹാര സങ്കല്പം:",
    priestLabel: "ആചാര്യൻ: ",
    gokarnaLocationLabel: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം",
    directCallBtn: "📞 നേരിട്ട് വിളിക്കുക",
    doshaBadgeFallback: "ദോഷ പരിഹാര അധ്യായം:",
    specialDoshaFallback: "പ്രത്യേക ജാതക ദോഷം",
    callRemedyBtn: "📞 പരിഹാര കോൾ",
    astrologerFooterNote: "ശ്രീ ബഗ്ഗോണ പഞ്ചാംഗ ജ്യോതിഷ മറുപടി",
    stopAudio: "⏹️ നിർത്തുക",
    listenAudio: "🔊 കേൾക്കുക",
    typingAstrologer: "ശ്രീറാം പണ്ഡിറ്റ് (ഗോകർണ്ണം)",
    synthesizingAnswer: "ശ്രീറാം പണ്ഡിറ്റ് ജാതകം പരിശോധിച്ച് മറുപടി നൽകുന്നു...",
    faqDockHeader: "സാധാരണ ചോദ്യങ്ങൾ (1-ടാപ്പ്)",
    minorChildBadge: "👶 കുട്ടി ജാതകം (രക്ഷിതാക്കളുടെ മാർഗ്ഗനിർദ്ദേശം)",
    yearsAgeBadge: "വയസ്സ്",
    micTooltip: "ശബ്ദത്തിലൂടെ ചോദ്യം ചോദിക്കുക (3-4 മിനിറ്റ് സംസാരിക്കാം)",
    sendTooltip: "ചോദ്യം അയക്കുക",
    confirmingContact: "സ്ഥിരീകരിക്കുന്നു...",
    startingSession: "ആരംഭിക്കുന്നു...",
    reviewLaterBtn: "പിന്നീട് ആരംഭിക്കുക",
    submittingReview: "സമർപ്പിക്കുന്നു...",
    devoteeNameLabel: "ഭക്തന്റെ പേര്:",
    birthDetailsLabel: "ജനന വിവരങ്ങൾ:",
    contactSummaryLabel: "സമ്പർക്കം:",
    languageSummaryLabel: "ഭാഷ:",
    directAnswerBadge: "✨ പ്രധാന മാർഗ്ഗനിർദ്ദേശം",
    directAnswerTag: "പ്രധാന തീരുമാനം",
    explanationHeader: "📖 ജ്യോതിഷ വിശദീകരണവും മാർഗ്ഗനിർദ്ദേശവും",
    copyBtn: "📋 പകർത്തുക",
    copiedToast: "✓ പകർത്തി",
    clearInputTooltip: "മായ്ക്കുക",
    ratingLevels: [
      "⭐ തൃപ്തികരമല്ല (1/5)",
      "⭐⭐ മെച്ചപ്പെടുത്തണം (2/5)",
      "⭐⭐⭐ തൃപ്തികരം (3/5)",
      "⭐⭐⭐⭐ വളരെ നല്ലത് (4/5)",
      "⭐⭐⭐⭐⭐ ഉത്തമം (5/5)"
    ],
    audioPriestPlaying: "ശ്രീറാം പണ്ഡിറ്റിന്റെ ശബ്ദം കേൾക്കുന്നു...",
    audioPriestIdle: "ശ്രീറാം പണ്ഡിറ്റിന്റെ ശബ്ദത്തിൽ കേൾക്കുക",
    audioPriestPlayingSub: "നിർത്താൻ വീണ്ടും ടാപ്പ് ചെയ്യുക",
    audioPriestIdleSub: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം അനുഗ്രഹ ശബ്ദം",
    audioPlayBtn: "▶️ കേൾക്കുക",
    audioStopBtn: "⏸️ നിർത്തുക",
    voiceRecordingActive: "വോയ്സ് റെക്കോർഡിംഗ് സജീവമാണ്...",
    voiceRecordingPlaceholder: "നിങ്ങളുടെ ചോദ്യം വ്യക്തമായി സംസാരിക്കുക (3-4 മിനിറ്റ് സംസാരിക്കാം)...",
    cancelBtn: "✕ റദ്ദാക്കുക",
    refiningBtn: "പരിശോധിക്കുന്നു...",
    sendRecordedQuestionBtn: "➤ ചോദ്യം അയക്കുക",
    savePrintBtn: "📥 ബഗ്ഗോണ പഞ്ചാംഗം PDF ഡൗൺലോഡ്",
    downloadPdfBtn: "📥 ബഗ്ഗോണ പഞ്ചാംഗം PDF ഡൗൺലോഡ്",
    downloadingPdfBtn: "⏳ PDF തയ്യാറാകുന്നു...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "നിങ്ങളുടെ ബഗ്ഗോണ പഞ്ചാംഗം കൺസൾട്ടേഷൻ PDF ഡൗൺലോഡ് ചെയ്തു!",
    mandatoryPhoneBadge: "* നിർബന്ധം (10 അക്കങ്ങൾ)",
    optionalBadge: "ഐച്ഛികം",
    kalaChakraModalTitle: "॥ കാലചക്ര 4 പാദ സമയക്രമം ॥",
    kalaChakraModalSubtitle: "20 മിനിറ്റ് കൃത്യമായ വൈദിക സംഭാഷണ ഘട്ടങ്ങൾ",
    kalaChakraCloseBtn: "അടയ്ക്കുക (ചാറ്റിലേക്ക് മടങ്ങുക)",
    bookForFamilyBtn: "🎁 കുടുംബാംഗങ്ങൾക്ക് പ്രത്യേക കൺസൾട്ടേഷൻ നേടുക",
    bookForFamilyModalTitle: "॥ കുടുംബാംഗങ്ങൾക്ക് പ്രത്യേക കൺസൾട്ടേഷൻ ലിങ്ക് ॥",
    bookForFamilyModalDesc: "ശാസ്ത്രീയ നിയമം: ഓരോ വ്യക്തിയുടെയും ലഗ്നവും ഗ്രഹനിലയും ദശാ-ഭുക്തികളും വ്യത്യസ്തമാണ്. 100% കൃത്യതയ്ക്കായി ഓരോ അംഗത്തിനും പ്രത്യേക ലിങ്ക് ആവശ്യമാണ്. വിശദാംശങ്ങൾ ശ്രീറാം പണ്ഡിറ്റിന് അയച്ച് പുതിയ ലിങ്ക് നേടുക.",
    bookForFamilyWhatsAppBtn: "📲 ശ്രീറാം പണ്ഡിറ്റിന് വാട്സാപ്പിൽ വിവരങ്ങൾ അയക്കുക",
    bookForFamilyCallBtn: "📞 ശ്രീറാം പണ്ഡിറ്റിനെ വിളിക്കുക: 9972339362",
    familyPriestHeader: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം മുഖ്യ പുരോഹിതൻ: ശ്രീറാം പണ്ഡിറ്റ് (9972339362)",
    familyReqFieldsHeader: "പുതിയ പ്രത്യേക ലിങ്കിന് ആവശ്യമായ വിവരങ്ങൾ:",
    familyFieldDob: "ജനന തീയതി (DOB):",
    familyFieldTob: "ജനന സമയം (TOB):",
    familyFieldPob: "ജനന സ്ഥലം (POB):",
    brandOrgName: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം ബഗ്ഗോണ പഞ്ചാംഗം ജ്യോതിഷം",
    loadingStatusMsg: "നിങ്ങളുടെ വൈദിക കൺസൾട്ടേഷൻ മുറി ലോഡ് ചെയ്യുന്നു...",
    noTokenTitle: "॥ ഔദ്യോഗിക കൺസൾട്ടേഷൻ ലിങ്ക് ആവശ്യമാണ് ॥",
    noTokenMsg: "മുഖ്യ പുരോഹിതൻ നൽകിയ 20 മിനിറ്റ് സ്വകാര്യ കൺസൾട്ടേഷൻ ലിങ്ക് ഉപയോഗിക്കുക.",
    sessionStatusHeading: "കൺസൾട്ടേഷൻ നില",
    sessionNotFoundMsg: "കൺസൾട്ടേഷൻ വിവരങ്ങൾ കണ്ടെത്താനായില്ല. ലിങ്ക് പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.",
    sessionDeletedMsg: "നിങ്ങളുടെ 20 മിനിറ്റ് കൺസൾട്ടേഷനും 6 മണിക്കൂർ PDF ഡൗൺലോഡ് സമയവും അവസാനിച്ചു. ഈ ലിങ്ക് ഡാറ്റാബേസിൽ നിന്ന് സ്ഥിരമായി നീക്കം ചെയ്തു.",
    readPdfWindowBadge: "PDF സമയം",
    readPdfWindowBanner: "ചോദ്യങ്ങൾ അവസാനിച്ചു • 6 മണിക്കൂർ PDF:",
    retryLoadingBtn: "🔄 വീണ്ടും ശ്രമിക്കുക",
    chiefPriestRoleLabel: "മുഖ്യ ജ്യോതിഷി:",
    timerPendingTooltip: "20 മിനിറ്റ് അനുവദിച്ച കൺസൾട്ടേഷൻ",
    timerMinShort: "മിനിറ്റ്",
    timerActiveTooltip: "കാലചക്ര 4-പാദ വിവരങ്ങൾക്ക് ടാപ്പ് ചെയ്യുക",
    timerLastMinuteTooltip: "🚨 അവസാന 1 മിനിറ്റ് മുന്നറിയിപ്പ്! വിവരങ്ങൾക്ക് ടാപ്പ് ചെയ്യുക",
    timerPdfOnlyFallback: "00:00 (PDF മാത്രം)",
    accurateConsultationLabel: "മിനിറ്റ് കൃത്യമായ കൺസൾട്ടേഷൻ",
    startTimerErrorPrefix: "കൺസൾട്ടേഷൻ സമയം ആരംഭിക്കാനായില്ല: ",
    bonusClaimErrorPrefix: "അധിക സമയം ചേർക്കാനായില്ല: ",
    contactSaveErrorPrefix: "ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ സേവ് ചെയ്യാനായില്ല: ",
    topicsToggleBtn: "✨ വിഷയങ്ങൾ",
    topicsCollapseBtn: "▾ ചുരുക്കുക",
    jumpLatestBtn: "↓ പുതിയ ഉത്തരം",
    editChipTooltip: "അയയ്ക്കുന്നതിന് മുമ്പ് ചോദ്യം തിരുത്തുക",
    genderLabel: "ലിംഗം",
    genderMale: "പുരുഷൻ",
    genderFemale: "സ്ത്രീ",
    genderOther: "മറ്റുള്ളവ",
    genderUnspecified: "വെളിപ്പെടുത്താൻ ആഗ്രഹിക്കുന്നില്ല",
    genderOptionalHint: "ജ്യോതിഷ കാരകവും മാന്യമായ അഭിസംബോധനയ്ക്കും (ഐച്ഛികം)",
    hearWelcomeVoice: "🔊 അങ്ങയുടെ ജാതകത്തിൽ ശ്രീറാം പണ്ഡിറ്റിന്റെ സ്വാഗതം കേൾക്കൂ",
    welcomeVoicePlaying: "ശ്രീറാം പണ്ഡിറ്റിന്റെ ജാതക ആമുഖം കേൾക്കുന്നു...",
    pauseAudio: "⏸️ താൽക്കാലികമായി നിർത്തുക",
    resumeAudio: "▶️ തുടരുക",
    autoPlayReplies: "ഉത്തരങ്ങൾ സ്വയം വായിക്കുക",
    confirmVoiceQuestion: "അയയ്ക്കുന്നതിന് മുമ്പ് ശബ്ദ ചോദ്യം പരിശോധിച്ച് തിരുത്തുക",
    topUp10MinCta: "⏱️ +10 മിനിറ്റ് ഉടൻ നീട്ടുക (₹99)",
    topUp10MinDesc: "ബാക്കിയുള്ള ചോദ്യങ്ങൾക്കായി ഉടൻ സംഭാഷണം തുടരുക",
    bookFamilyPackCta: "👨‍👩‍👧 കുടുംബ പാക്ക് ബുക്ക് ചെയ്യുക (2 ലിങ്കുകൾ - ₹399)",
    upgradeSampoornaCta: "📜 25-അധ്യായ സമ്പൂർണ്ണ ജാതക റിപ്പോർട്ട് നേടുക",
    bookGokarnaSevaCta: "🪔 ഗോകർണ്ണ പരിഹാര സേവ ബുക്ക് ചെയ്യുക",
    selfServeTitle: "॥ 20 മിനിറ്റ് ലൈവ് ജ്യോതിഷ കൺസൾട്ടേഷൻ ബുക്ക് ചെയ്യുക ॥",
    selfServeTrialCta: "✨ ജന്മപത്രികയും പ്രാഥമിക സൂചനയും കാണുക (₹49 ട്രയൽ)",
    selfServePayCta: "🔱 പൂർണ്ണ 20-മിനിറ്റ് കൺസൾട്ടേഷൻ ആരംഭിക്കുക (₹250)"
  },
  mr: {
    headerSubtitle: "वैदिक ज्योतिष दैवज्ञ थेट संवाद व मार्गदर्शन",
    gokarnaTown: "गोकर्ण",
    patrikaLoading: "पंचांग आणि जन्मपत्रिका तपशीलांची गणना केली जात आहे...",
    devoteeSenderTag: "तुम्ही (भक्त)",
    astrologerSenderTag: "दैवज्ञ (मुख्य ज्योतिषी, गोकर्ण)",
    doshaCardTitle: "॥ जन्मपत्रिका दोष व कर्म प्रभाव ॥",
    specialPariharaBadge: "विशेष परिहार",
    doshaAfflictionLabel: "⚡ दोष / बाधा:",
    planetaryCauseLabel: "🪐 ग्रह संयोग:",
    currentImpactLabel: "⚠️ वर्तमान परिणाम:",
    remedySankalpaLabel: "🛕 परिहार संकल्प:",
    priestLabel: "आचार्य: ",
    gokarnaLocationLabel: "श्री क्षेत्र गोकर्ण",
    directCallBtn: "📞 थेट कॉल करा",
    doshaBadgeFallback: "दोष परिहार अध्याय:",
    specialDoshaFallback: "विशेष जन्मपत्रिका दोष",
    callRemedyBtn: "📞 परिहार कॉल",
    astrologerFooterNote: "श्री बग्गोण पंचांग दैवज्ञ उत्तर",
    stopAudio: "⏹️ थांबवा",
    listenAudio: "🔊 ऐका",
    typingAstrologer: "श्रीराम पंडित जी (गोकर्ण)",
    synthesizingAnswer: "श्रीराम पंडित जी जन्मपत्रिका तपासून मार्गदर्शन करत आहेत...",
    faqDockHeader: "वारंवार विचारले जाणारे प्रश्न (१-टॅप)",
    minorChildBadge: "👶 बाल जातक (पालक मार्गदर्शन)",
    yearsAgeBadge: "वर्षे",
    micTooltip: "आवाजाद्वारे प्रश्न विचारा (3-4 मिनिटे बोलू शकता)",
    sendTooltip: "प्रश्न पाठवा",
    confirmingContact: "पुष्टी केली जात आहे...",
    startingSession: "सुरू होत आहे...",
    reviewLaterBtn: "नंतर सुरू करा",
    submittingReview: "सबमिट करत आहे...",
    devoteeNameLabel: "भक्ताचे नाव:",
    birthDetailsLabel: "जन्म तपशील:",
    contactSummaryLabel: "संपर्क:",
    languageSummaryLabel: "भाषा:",
    directAnswerBadge: "✨ मुख्य मार्गदर्शन",
    directAnswerTag: "मुख्य निर्णय",
    explanationHeader: "📖 ज्योतिषीय विश्लेषण आणि मार्गदर्शन",
    copyBtn: "📋 कॉपी करा",
    copiedToast: "✓ कॉपी झाले",
    clearInputTooltip: "साफ करा",
    ratingLevels: [
      "⭐ असमाधानकारक (1/5)",
      "⭐⭐ सुधारणा आवश्यक (2/5)",
      "⭐⭐⭐ समाधानकारक (3/5)",
      "⭐⭐⭐⭐ खूप छान (4/5)",
      "⭐⭐⭐⭐⭐ सर्वोत्कृष्ट (5/5)"
    ],
    audioPriestPlaying: "श्रीराम पंडित यांचा पावन आवाज ऐकत आहात...",
    audioPriestIdle: "श्रीराम पंडित यांच्या आवाजात ऐका",
    audioPriestPlayingSub: "थांबवण्यासाठी पुन्हा टॅप करा",
    audioPriestIdleSub: "श्री क्षेत्र गोकर्ण आशीर्वाद वाणी श्रवण",
    audioPlayBtn: "▶️ ऐका",
    audioStopBtn: "⏸️ थांबवा",
    voiceRecordingActive: "व्हॉइस रेकॉर्डिंग सुरू आहे...",
    voiceRecordingPlaceholder: "आपला प्रश्न स्पष्टपणे बोला (३-४ मिनिटे बोलू शकता)...",
    cancelBtn: "✕ रद्द करा",
    refiningBtn: "तपासणी सुरू आहे...",
    sendRecordedQuestionBtn: "➤ प्रश्न पाठवा",
    savePrintBtn: "📥 बग्गोण पंचांग PDF डाउनलोड करा",
    downloadPdfBtn: "📥 बग्गोण पंचांग PDF डाउनलोड करा",
    downloadingPdfBtn: "⏳ PDF तयार होत आहे...",
    downloadPdfShortBtn: "PDF",
    pdfReadyToast: "तुमचे बग्गोण पंचांग सल्लामसलत PDF डाउनलोड झाले आहे!",
    mandatoryPhoneBadge: "* अनिवार्य (१० अंक)",
    optionalBadge: "ऐच्छिक",
    kalaChakraModalTitle: "॥ कालचक्र ४ पाद कालावधी तपशील ॥",
    kalaChakraModalSubtitle: "२० मिनिटांचे अचूक वैदिक सल्लामसलत टप्पे",
    kalaChakraCloseBtn: "बंद करा (संवादाकडे परत जा)",
    bookForFamilyBtn: "🎁 कुटुंबातील सदस्यांसाठी स्वतंत्र सल्लामसलत लिंक मिळवा",
    bookForFamilyModalTitle: "॥ कुटुंबातील सदस्यांसाठी स्वतंत्र सल्लामसलत लिंक ॥",
    bookForFamilyModalDesc: "शास्त्रोक्त नियम: प्रत्येक व्यक्तीची पत्रिका, लग्न आणि दशा-भुक्ती भिन्न असते. १००% अचूकतेसाठी प्रत्येक सदस्यासाठी स्वतंत्र लिंक आवश्यक आहे. आपल्या कुटुंबातील सदस्यांची माहिती मुख्य पुरोहित श्रीराम पंडित यांना पाठवून नवीन लिंक मिळवा.",
    bookForFamilyWhatsAppBtn: "📲 श्रीराम पंडित यांना व्हॉट्सअॅपवर माहिती पाठवा",
    bookForFamilyCallBtn: "📞 श्रीराम पंडित यांना कॉल करा: 9972339362",
    familyPriestHeader: "श्री क्षेत्र गोकर्ण मुख्य पुरोहित: श्रीराम पंडित (9972339362)",
    familyReqFieldsHeader: "नवीन स्वतंत्र लिंकसाठी आवश्यक माहिती:",
    familyFieldDob: "जन्म तारीख (DOB):",
    familyFieldTob: "जन्म वेळ (TOB):",
    familyFieldPob: "जन्म ठिकाण (POB):",
    brandOrgName: "श्री क्षेत्र गोकर्ण बग्गोण पंचांग ज्योतिष",
    loadingStatusMsg: "आपले वैदिक सल्लामसलत सत्र लोड होत आहे...",
    noTokenTitle: "॥ अधिकृत सल्लामसलत लिंक आवश्यक आहे ॥",
    noTokenMsg: "कृपया मुख्य पुरोहितांनी दिलेली अधिकृत २० मिनिटांची खाजगी सल्लामसलत लिंक वापरा.",
    sessionStatusHeading: "सल्लामसलत स्थिती",
    sessionNotFoundMsg: "सल्लामसलत सत्र सापडले नाही. कृपया लिंक तपासा किंवा पुन्हा प्रयत्न करा.",
    sessionDeletedMsg: "आपली २० मिनिटांची सल्लामसलत आणि ६ तासांचा PDF डाउनलोड कालावधी पूर्ण झाला आहे. ही लिंक डेटाबेसमधून कायमची काढली गेली आहे.",
    readPdfWindowBadge: "PDF कालावधी",
    readPdfWindowBanner: "प्रश्न बंद • ६ तास PDF डाउनलोड शिल्लक:",
    retryLoadingBtn: "🔄 पुन्हा प्रयत्न करा",
    chiefPriestRoleLabel: "मुख्य दैवज्ञ:",
    timerPendingTooltip: "२० मिनिटांची निश्चित सल्लामसलत",
    timerMinShort: "मि.",
    timerActiveTooltip: "कालचक्र ४-पाद तपशील पाहण्यासाठी टॅप करा",
    timerLastMinuteTooltip: "🚨 शेवटच्या १ मिनिटाचा इशारा! तपशीलासाठी टॅप करा",
    timerPdfOnlyFallback: "00:00 (फक्त PDF)",
    accurateConsultationLabel: "मिनिटांची अचूक सल्लामसलत",
    startTimerErrorPrefix: "सल्लामसलत वेळ सुरू करण्यात अडचण: ",
    bonusClaimErrorPrefix: "अतिरिक्त वेळ मिळण्यात अडचण: ",
    contactSaveErrorPrefix: "संपर्क तपशील जतन करण्यात अडचण: ",
    topicsToggleBtn: "✨ विषय",
    topicsCollapseBtn: "▾ लहान करा",
    jumpLatestBtn: "↓ नवीन उत्तर पहा",
    editChipTooltip: "पाठवण्यापूर्वी प्रश्न संपादित करा",
    genderLabel: "लिंग",
    genderMale: "पुरुष",
    genderFemale: "स्त्री",
    genderOther: "इतर",
    genderUnspecified: "सांगू इच्छित नाही",
    genderOptionalHint: "ज्योतिषीय कारक व योग्य आदरासाठी (ऐच्छिक)",
    hearWelcomeVoice: "🔊 आपल्या पत्रिकेवरील श्रीराम पंडित यांचे स्वागत ऐका",
    welcomeVoicePlaying: "श्रीराम पंडित यांची पत्रिका ओळख सुरू आहे...",
    pauseAudio: "⏸️ थांबवा",
    resumeAudio: "▶️ पुन्हा सुरू करा",
    autoPlayReplies: "उत्तरे आपोआप ऐकवा",
    confirmVoiceQuestion: "पाठवण्यापूर्वी बोललेला प्रश्न तपासा व दुरुस्त करा",
    topUp10MinCta: "⏱️ +१० मिनिटे त्वरित वाढवा (₹99)",
    topUp10MinDesc: "उरलेल्या प्रश्नांसाठी लगेच सत्र पुढे सुरू ठेवा",
    bookFamilyPackCta: "👨‍👩‍👧 कुटुंब पॅक बुक करा (२ लिंक - ₹399)",
    upgradeSampoornaCta: "📜 २५-अध्याय संपूर्ण जन्मपत्रिका अहवाल मिळवा",
    bookGokarnaSevaCta: "🪔 गोकर्ण परिहार सेवा बुक करा",
    selfServeTitle: "॥ २० मिनिटांचे थेट वैदिक ज्योतिष सल्लामसलत सत्र बुक करा ॥",
    selfServeTrialCta: "✨ जन्म पत्रिका व प्राथमिक संकेत पहा (₹49 ट्रायल)",
    selfServePayCta: "🔱 पूर्ण २०-मिनिटांचे सल्लामसलत सत्र सुरू करा (₹250)"
  }
};

/**
 * Generates localized WhatsApp booking referral message for family members across all 7 languages.
 */
export function buildLocalizedFamilyBookingWhatsAppText(
  lang: ConsultationLanguage,
  langNativeName: string,
  devoteeName: string
): string {
  switch (lang) {
    case "kn":
      return `॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಪ್ರಸನ್ನ ॥\n\nನಮಸ್ಕಾರ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ ಅವರೇ (9972339362),\nನನ್ನ ಕುಟುಂಬ ಸದಸ್ಯರಿಗೆ ಪ್ರತ್ಯೇಕ ೨೦ ನಿಮಿಷಗಳ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಬೇಕಾಗಿದೆ.\n\nಕುಟುಂಬ ಸದಸ್ಯರ ಹೆಸರು: \nಹುಟ್ಟಿದ ದಿನಾಂಕ: \nಸಮಯ: \nಸ್ಥಳ: \n\nದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಹೊಸ ಖಾಸಗಿ ಲಿಂಕ್ ನೀಡಿ.\n(ರೆಫರೆನ್ಸ್: ${devoteeName})`;
    case "hi":
      return `॥ श्री क्षेत्र गोकर्ण महाबलेश्वर प्रसन्न ॥\n\nनमस्कार मुख्य पुरोहित श्री श्रीराम पंडित जी (9972339362),\nकृपया मेरे परिवार के सदस्य के लिए एक अलग 20-मिनट बग्गोण पंचांग ज्योतिष परामर्श लिंक प्रदान करें:\n\nनाम: \nजन्म तिथि: \nजन्म समय: \nजन्म स्थान: \nभाषा: ${langNativeName}\n(संदर्भ: ${devoteeName})`;
    case "te":
      return `॥ శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర ప్రసన్న ॥\n\nనమస్కారం ప్రధాన పండితులు శ్రీ శ్రీరామ్ పండిత్ గారు (9972339362),\nదయచేసి మా కుటుంబ సభ్యుల కోసం ప్రత్యేక 20-నిమిషాల బగ్గోణ పంచాంగ జ్యోతిష సంప్రదింపు లింక్ పంపండి:\n\nపేరు: \nపుట్టిన తేదీ: \nపుట్టిన సమయం: \nపుట్టిన స్థలం: \nభాష: ${langNativeName}\n(సూచన: ${devoteeName})`;
    case "ta":
      return `॥ ஸ்ரீ க்ஷேத்ர கோகர்ணா மஹாபலேஸ்வர பிரசன்ன ॥\n\nவணக்கம் தலைமை ஜோதிடர் ஸ்ரீ ஸ்ரீராம் பண்டிட் அவர்களே (9972339362),\nஎன் குடும்ப உறுப்பினருக்குத் தனி 20 நிமிட பக்கோண பஞ்சாங்க ஜோதிட ஆலோசனை லிங்க் தேவைப்படுகிறது:\n\nபெயர்: \nபிறந்த தேதி: \nபிறந்த நேரம்: \nபிறந்த இடம்: \nமொழி: ${langNativeName}\n(பரிந்துரை: ${devoteeName})`;
    case "ml":
      return `॥ ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം മഹാബലേശ്വര പ്രസന്ന ॥\n\nനമസ്കാരം മുഖ്യ പുരോഹിതൻ ശ്രീ ശ്രീറാം പണ്ഡിറ്റ് (9972339362),\nഎന്റെ കുടുംബാംഗത്തിനായി പ്രത്യേക 20 മിനിറ്റ് ബഗ്ഗോണ പഞ്ചാംഗം ജ്യോതിഷ കൺസൾട്ടേഷൻ ലിങ്ക് ദയവായി പങ്കിടുക:\n\nപേര്: \nജനന തീയതി: \nജനന സമയം: \nജനന സ്ഥലം: \nഭാഷ: ${langNativeName}\n(റഫറൻസ്: ${devoteeName})`;
    case "mr":
      return `॥ श्री क्षेत्र गोकर्ण महाबळेश्वर प्रसन्न ॥\n\nनमस्कार मुख्य पुरोहित श्री श्रीराम पंडित जी (9972339362),\nकृपया माझ्या कुटुंबातील सदस्यासाठी स्वतंत्र २० मिनिटांची बग्गोण पंचांग ज्योतिष सल्लामसलत लिंक पाठवावी:\n\nनाव: \nजन्म तारीख: \nजन्म वेळ: \nजन्म ठिकाण: \nभाषा: ${langNativeName}\n(संदर्भ: ${devoteeName})`;
    case "en":
    default:
      return `Baggona Panchanga Astrology — Sri Kshetra Gokarna\n\nNamaskara Chief Priest Sri Shreeram Pandit (9972339362),\nPlease share a dedicated 20-minute private Baggona Panchanga consultation link for my family member:\n\nName: \nDate of Birth: \nTime of Birth: \nPlace of Birth: \nLanguage: ${langNativeName}\n(Referred by: ${devoteeName})`;
  }
}

export interface ConsultationWhatsAppInviteInput {
  lang: ConsultationLanguage;
  devoteeName: string;
  link: string;
  isKarmaMandala?: boolean;
  gender?: ConsultationGender;
  packageLabel?: string;
}

/**
 * Generates pure 7-language WhatsApp invitation text with accurate TTL messaging:
 * - Standard consultation: 20-min live Q&A starts ONLY when opened & started,
 *   plus 6-hour read & downloadable PDF window afterwards.
 * - Karma Mandala link: 90-day validity window.
 */
export function buildConsultationWhatsAppInvite(
  input: ConsultationWhatsAppInviteInput
): string {
  const name = (input.devoteeName || "").trim() || "Devotee";
  const link = input.link.trim();
  const isKarma = Boolean(input.isKarmaMandala);

  switch (input.lang) {
    case "kn":
      return isKarma
        ? `॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥\n\nನಮಸ್ಕಾರ ${name} ಅವರೇ,\nನಿಮ್ಮ ೯೦ ದಿನಗಳ ವಿಶೇಷ ಕರ್ಮ ಮಂಡಲ ಜ್ಯೋತಿಷ್ಯ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಸಿದ್ಧವಾಗಿದೆ.\n\n🔗 ಲಿಂಕ್: ${link}\n⏳ ಮಾನ್ಯತೆ: ೯೦ ದಿನಗಳವರೆಗೆ ಲಭ್ಯ\n🙏 ಮುಖ್ಯ ದೈವಜ್ಞ: ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362)`
        : `॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥\n\nನಮಸ್ಕಾರ ${name} ಅವರೇ,\nನಿಮ್ಮ ೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ದೈವಜ್ಞ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಸಿದ್ಧವಾಗಿದೆ.\n\n🔗 ಲಿಂಕ್: ${link}\n⏱️ ಸೂಚನೆ: ನೀವು "ಪ್ರಾರಂಭಿಸಿ" ಒತ್ತಿದಾಗ ಮಾತ್ರ ೨೦ ನಿಮಿಷದ ಪ್ರಶ್ನೋತ್ತರ ಶುರುವಾಗುತ್ತದೆ.\n📄 ಸಮಾಲೋಚನೆ ಮುಗಿದ ನಂತರವೂ ೬ ಗಂಟೆಗಳ ಕಾಲ ಉತ್ತರಗಳು ಮತ್ತು PDF ಡೌನ್‌ಲೋಡ್ ಲಭ್ಯವಿರುತ್ತದೆ.\n🙏 ಮುಖ್ಯ ದೈವಜ್ಞ: ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362)`;
    case "hi":
      return isKarma
        ? `॥ श्री क्षेत्र गोकर्ण बग्गोण पंचांग ॥\n\nनमस्कार ${name} जी,\nआपका ९० दिनों का विशेष कर्म मंडल ज्योतिष परामर्श लिंक तैयार है।\n\n🔗 लिंक: ${link}\n⏳ वैधता: ९० दिनों तक सक्रिय\n🙏 मुख्य पुरोहित: श्रीराम पंडित (9972339362)`
        : `॥ श्री क्षेत्र गोकर्ण बग्गोण पंचांग ॥\n\nनमस्कार ${name} जी,\nआपका २० मिनट का निजी वैदिक ज्योतिष परामर्श लिंक तैयार है।\n\n🔗 लिंक: ${link}\n⏱️ ध्यान दें: जब आप "सत्र शुरू करें" दबाएंगे तभी २० मिनट का टाइमर शुरू होगा।\n📄 सत्र पूर्ण होने के बाद भी ६ घंटे तक सभी उत्तर और PDF डाउनलोड उपलब्ध रहेंगे।\n🙏 मुख्य पुरोहित: श्रीराम पंडित (9972339362)`;
    case "te":
      return isKarma
        ? `॥ శ్రీ క్షేత్ర గోకర్ణ బగ్గోణ పంచాంగ ॥\n\nనమస్కారం ${name} గారూ,\nమీ 90 రోజుల ప్రత్యేక కర్మ మండల జ్యోతిష్య సంప్రదింపు లింక్ సిద్ధంగా ఉంది.\n\n🔗 లింక్: ${link}\n⏳ చెల్లుబాటు: 90 రోజులు\n🙏 ప్రధాన దైవజ్ఞులు: శ్రీరామ్ పండిత్ (9972339362)`
        : `॥ శ్రీ క్షేత్ర గోకర్ణ బగ్గోణ పంచాంగ ॥\n\nనమస్కారం ${name} గారూ,\nమీ 20 నిమిషాల వ్యక్తిగత జ్యోతిష్య సంప్రదింపు లింక్ సిద్ధంగా ఉంది.\n\n🔗 లింక్: ${link}\n⏱️ గమనిక: మీరు "ప్రారంభించండి" నొక్కిన తర్వాతే 20 నిమిషాల ప్రశ్నోత్తర సమయం మొదలవుతుంది.\n📄 సంప్రదింపు పూర్తయిన తర్వాత కూడా 6 గంటల పాటు సమాధానాలు మరియు PDF డౌన్‌లోడ్ అందుబాటులో ఉంటాయి.\n🙏 ప్రధాన దైవజ్ఞులు: శ్రీరామ్ పండిత్ (9972339362)`;
    case "ta":
      return isKarma
        ? `॥ ஸ்ரீ க்ஷேத்ர கோகர்ண பக்கோண பஞ்சாங்கம் ॥\n\nவணக்கம் ${name} அவர்களே,\nஉங்கள் 90 நாள் சிறப்பு கர்ம மண்டல ஜோதிட ஆலோசனை இணைப்பு தயாராக உள்ளது.\n\n🔗 இணைப்பு: ${link}\n⏳ செல்லுபடி: 90 நாட்கள்\n🙏 தலைமை ஜோதிடர்: ஸ்ரீராம் பண்டிட் (9972339362)`
        : `॥ ஸ்ரீ க்ஷேத்ர கோகர்ண பக்கோண பஞ்சாங்கம் ॥\n\nவணக்கம் ${name} அவர்களே,\nஉங்கள் 20 நிமிட பிரத்யேக ஜோதிட ஆலோசனை இணைப்பு தயாராக உள்ளது.\n\n🔗 இணைப்பு: ${link}\n⏱️ குறிப்பு: நீங்கள் "தொடங்கவும்" அழுத்திய பிறகே 20 நிமிட நேரம் தொடங்கும்.\n📄 ஆலோசனை முடிந்த பிறகும் 6 மணி நேரம் பதில்கள் மற்றும் PDF பதிவிறக்கம் கிடைக்கும்.\n🙏 தலைமை ஜோதிடர்: ஸ்ரீராம் பண்டிட் (9972339362)`;
    case "ml":
      return isKarma
        ? `॥ ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം ബഗ്ഗോണ പഞ്ചാംഗം ॥\n\nനമസ്കാരം ${name},\nഅങ്ങയുടെ 90 ദിവസത്തെ പ്രത്യേക കർമ്മ മണ്ഡല ജ്യോതിഷ കൺസൾട്ടേഷൻ ലിങ്ക് തയ്യാറാണ്.\n\n🔗 ലിങ്ക്: ${link}\n⏳ കാലാവധി: 90 ദിവസം\n🙏 മുഖ്യ ജ്യോതിഷി: ശ്രീറാം പണ്ഡിറ്റ് (9972339362)`
        : `॥ ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം ബഗ്ഗോണ പഞ്ചാംഗം ॥\n\nനമസ്കാരം ${name},\nഅങ്ങയുടെ 20 മിനിറ്റ് സ്വകാര്യ ജ്യോതിഷ കൺസൾട്ടേഷൻ ലിങ്ക് തയ്യാറാണ്.\n\n🔗 ലിങ്ക്: ${link}\n⏱️ ശ്രദ്ധിക്കുക: നിങ്ങൾ "ആരംഭിക്കുക" അമർത്തുമ്പോൾ മാത്രമേ 20 മിനിറ്റ് ടൈമർ തുടങ്ങുകയുള്ളൂ.\n📄 സംഭാഷണം കഴിഞ്ഞാലും 6 മണിക്കൂർ വരെ ഉത്തരങ്ങളും PDF ഡൗൺലോഡും ലഭ്യമായിരിക്കും.\n🙏 മുഖ്യ ജ്യോതിഷി: ശ്രീറാം പണ്ഡിറ്റ് (9972339362)`;
    case "mr":
      return isKarma
        ? `॥ श्री क्षेत्र गोकर्ण बग्गोण पंचांग ॥\n\nनमस्कार ${name} जी,\nआपली ९० दिवसांची विशेष कर्म मंडळ ज्योतिष सल्लामसलत लिंक तयार आहे.\n\n🔗 लिंक: ${link}\n⏳ वैधता: ९० दिवस\n🙏 मुख्य पुरोहित: श्रीराम पंडित (9972339362)`
        : `॥ श्री क्षेत्र गोकर्ण बग्गोण पंचांग ॥\n\nनमस्कार ${name} जी,\nआपली २० मिनिटांची खाजगी वैदिक ज्योतिष सल्लामसलत लिंक तयार आहे.\n\n🔗 लिंक: ${link}\n⏱️ सूचना: तुम्ही "सत्र सुरू करा" दाबल्यानंतरच २० मिनिटांची वेळ सुरू होईल.\n📄 सल्लामसलत संपल्यानंतरही ६ तास सर्व उत्तरे आणि PDF डाउनलोड उपलब्ध राहतील.\n🙏 मुख्य पुरोहित: श्रीराम पंडित (9972339362)`;
    case "en":
    default:
      return isKarma
        ? `Baggona Panchanga Astrology — Sri Kshetra Gokarna\n\nNamaskara ${name},\nYour 90-day Karma Mandala spiritual consultation link is ready:\n\n🔗 Link: ${link}\n⏳ Validity: 90 Days\n🙏 Chief Priest: Shreeram Pandit (9972339362)`
        : `Baggona Panchanga Astrology — Sri Kshetra Gokarna\n\nNamaskara ${name},\nYour private 20-minute live Vedic consultation link is ready:\n\n🔗 Link: ${link}\n⏱️ Note: Your 20-minute Q&A timer starts ONLY when you tap "Start Consultation".\n📄 Even after Q&A finishes, your answers & PDF download remain open for 6 hours.\n🙏 Chief Priest: Shreeram Pandit (9972339362)`;
  }
}

export interface QuickFaqChip {
  label: string;
  question: string;
}

/**
 * Returns authentic 10-bracket, gender-aware Quick Suggestion FAQ Chips
 * fully localized across all 7 supported languages without stereotypes or age mismatch.
 */
function getAgeSpecificChips(
  lang: ConsultationLanguage,
  ageYears: number,
  gender?: ConsultationGender
): QuickFaqChip[] {
  const profile = resolveAgePsychologyProfile(ageYears, gender);
  const g = profile.genderLens.gender;

  // 1. Infant (<2 years) & Early Childhood (2-7 years)
  if (profile.bracketId === "infant_0_1") {
    switch (lang) {
      case "en":
        return [
          { label: "🌟 Nakshatra & Naming Grace", question: "What are our baby's Janma Nakshatra strengths, gentle qualities, and auspicious letters?" },
          { label: "🛡️ Infant Health & Protection", question: "How does the chart guide our infant's early health, immunity, and Bala-Arishta protection?" },
          { label: "🕊️ Calm Sleep & Temperament", question: "What does the baby's Moon Rashi reveal about soothing their sleep and emotional comfort?" },
          { label: "🙏 Family Blessing & Samskara", question: "Which simple, gentle family prayer or Gokarna sankalpa blesses the child's first years?" }
        ];
      case "hi":
        return [
          { label: "🌟 जन्म नक्षत्र एवं गुण", question: "शिशु के जन्म नक्षत्र की शुभ विशेषताएं और प्रकृति कैसी है?" },
          { label: "🛡️ बालारिष्ट एवं स्वास्थ्य रक्षा", question: "शिशु के प्रारंभिक स्वास्थ्य, रोग प्रतिरोधक क्षमता और नजर सुरक्षा हेतु क्या मार्गदर्शन है?" },
          { label: "🕊️ शिशु की शांति एवं निद्रा", question: "चंद्र राशि अनुसार शिशु के स्वभाव को शांत और प्रसन्न रखने के क्या उपाय हैं?" },
          { label: "🙏 पारिवारिक संस्कार एवं आशीर्वाद", question: "शिशु के प्रथम वर्षों की रक्षा हेतु घर में कौन सा सरल मंगल पाठ श्रेष्ठ है?" }
        ];
      case "te":
        return [
          { label: "🌟 జన్మ నక్షత్ర శుభ గుణాలు", question: "శిశువు జన్మ నక్షత్ర బలం మరియు సహజ గుణాలు ఎలా ఉన్నాయి?" },
          { label: "🛡️ బాలారిష్ట & ఆరోగ్య రక్షణ", question: "శిశువు తొలి నాళ్ల ఆరోగ్యం మరియు దిష్టి రక్షణ కోసం ఎలాంటి జాగ్రత్తలు తీసుకోవాలి?" },
          { label: "🕊️ ప్రశాంత నిద్ర & స్వభావం", question: "చంద్ర రాశి ప్రకారం శిశువు ప్రశాంతంగా ఉండేందుకు తల్లిదండ్రులు ఏమి చేయాలి?" },
          { label: "🙏 కుటుంబ మంగళ ఆశీర్వాదం", question: "శిశువు శుభారంభం కోసం గోకర్ణ సంకల్పం లేదా నిత్య ప్రార్థన ఏది ఉత్తమం?" }
        ];
      case "ta":
        return [
          { label: "🌟 ஜன்ம நட்சத்திர சிறப்பு", question: "குழந்தையின் ஜன்ம நட்சத்திர பலம் மற்றும் இயல்பான குணங்கள் எப்படி உள்ளன?" },
          { label: "🛡️ பாலாரிஷ்டம் & உடல்நலக் காப்பு", question: "குழந்தையின் ஆரம்ப கால ஆரோக்கியம் மற்றும் கண் திருஷ்டி பாதுகாப்புக்கு என்ன செய்ய வேண்டும்?" },
          { label: "🕊️ அமைதியான உறக்கம் & குணம்", question: "சந்திர ராசிப்படி குழந்தையை அமைதியாகவும் மகிழ்ச்சியாகவும் வளர்க்க வழிகாட்டல் என்ன?" },
          { label: "🙏 குடும்ப மங்கள ஆசி", question: "குழந்தையின் ஆரம்ப ஆண்டுகளுக்கான எளிய தெய்வ வழிபாடு எது?" }
        ];
      case "ml":
        return [
          { label: "🌟 ജന്മനക്ഷത്ര ഗുണങ്ങൾ", question: "കുഞ്ഞിന്റെ ജന്മനക്ഷത്രത്തിന്റെ സവിശേഷതകളും ശുഭഗുണങ്ങളും എന്തെല്ലാമാണ്?" },
          { label: "🛡️ ബാലാരിഷ്ടവും ആരോഗ്യ സംരക്ഷണവും", question: "കുഞ്ഞിന്റെ ആദ്യകാല ആരോഗ്യത്തിനും കണ്ണേറ് ദോഷ നിവാരണത്തിനും എന്താണ് ചെയ്യേണ്ടത്?" },
          { label: "🕊️ ശാന്തമായ ഉറക്കവും മനസ്സും", question: "ചന്ദ്രരാശി പ്രകാരം കുഞ്ഞിന് ശാന്തതയും സുഖനിദ്രയും ലഭിക്കാൻ എന്താണ് നല്ലത്?" },
          { label: "🙏 കുടുംബ പ്രാർത്ഥനയും അനുഗ്രഹവും", question: "കുഞ്ഞിന്റെ വളർച്ചയ്ക്ക് വീട്ടിൽ ചെയ്യാവുന്ന ലളിതമായ മംഗള പ്രാർത്ഥന ഏതാണ്?" }
        ];
      case "mr":
        return [
          { label: "🌟 जन्म नक्षत्र वैशिष्ट्ये", question: "बाळाच्या जन्म नक्षत्राचे शुभ गुण आणि स्वभाव कसा आहे?" },
          { label: "🛡️ बालारिष्ट व आरोग्य संरक्षण", question: "बाळाच्या सुरुवातीच्या आरोग्याचे रक्षण आणि दृष्ट काढण्यासाठी काय उपाय करावेत?" },
          { label: "🕊️ शांत झोप व स्वभाव", question: "चंद्र राशीनुसार बाळाला शांत आणि आनंदी ठेवण्यासाठी काय काळजी घ्यावी?" },
          { label: "🙏 कौटुंबिक मंगल संस्कार", question: "बाळाच्या सुरक्षित वाढीसाठी घरी कोणती साधी शुभ प्रार्थना करावी?" }
        ];
      case "kn":
      default:
        return [
          { label: "🌟 ಜನ್ಮ ನಕ್ಷತ್ರ & ಶುಭ ಗುಣ", question: "ಶಿಶುವಿನ ಜನ್ಮ ನಕ್ಷತ್ರದ ವಿಶೇಷತೆಗಳು ಮತ್ತು ಸಹಜ ಶುಭ ಗುಣಗಳು ಹೇಗಿವೆ?" },
          { label: "🛡️ ಬಾಲಾರಿಷ್ಟ & ಆರೋಗ್ಯ ರಕ್ಷಣೆ", question: "ಶಿಶುವಿನ ಆರಂಭಿಕ ಆರೋಗ್ಯ ರಕ್ಷಣೆ ಮತ್ತು ದೃಷ್ಟಿ ನಿವಾರಣೆಗೆ ಪೋಷಕರು ಏನು ಮಾಡಬೇಕು?" },
          { label: "🕊️ ಶಾಂತ ನಿದ್ರೆ & ನೆಮ್ಮದಿ", question: "ಚಂದ್ರ ರಾಶಿಯ ಪ್ರಕಾರ ಶಿಶುವಿನ ಮನಸ್ಸನ್ನು ಶಾಂತವಾಗಿಡಲು ಏನು ಕ್ರಮ ಅನುಸರಿಸಬೇಕು?" },
          { label: "🙏 ಕೌಟುಂಬಿಕ ಸಂಸ್ಕಾರ & ಆಶೀರ್ವಾದ", question: "ಮೊದಲ ವರ್ಷಗಳ ರಕ್ಷಣೆಗೆ ಮನೆಯಲ್ಲಿ ಮಾಡುವ ಸರಳ ದೈವಿಕ ಪ್ರಾರ್ಥನೆ ಯಾವುದು?" }
        ];
    }
  }

  if (profile.bracketId === "early_child_2_7") {
    switch (lang) {
      case "en":
        return [
          { label: "🗣️ Speech & Playful Learning", question: "How does Mercury in the chart support speech clarity, curiosity, and early learning?" },
          { label: "🛡️ Child Health & Immunity", question: "Which gentle protective guidance guards the child's immunity and daily vitality?" },
          { label: "🌟 Natural Temperament", question: "How can parents understand the child's stubborn moments and nurture calm habits?" },
          { label: "🎨 Creative Spark", question: "What creative or playful talent shines naturally in this birth chart?" }
        ];
      case "hi":
        return [
          { label: "🗣️ वाणी एवं प्रारंभिक विद्या", question: "कुंडली में बुध की स्थिति वाणी की स्पष्टता और प्रारंभिक सीखने में कैसी मदद करती है?" },
          { label: "🛡️ स्वास्थ्य एवं नजर सुरक्षा", question: "बच्चे की सेहत और नजर दोष से रक्षा के लिए सरल वैदिक मार्गदर्शन क्या है?" },
          { label: "🧘 स्वभाव एवं धैर्य मार्गदर्शन", question: "बच्चे की चंचलता या जिद को प्रेमपूर्वक शांत दिशा कैसे दें?" },
          { label: "🌟 सहज प्रतिभा संकेत", question: "बच्चे में कौन सी कलात्मक या बौद्धिक प्रतिभा जन्मजात दिखाई देती है?" }
        ];
      case "te":
        return [
          { label: "🗣️ వాక్చాతుర్యం & తొలి విద్య", question: "జాతకంలో బుధ గ్రహ బలం వల్ల పిల్లల మాటతీరు మరియు తొలి విద్యాభ్యాసం ఎలా ఉంటుంది?" },
          { label: "🛡️ ఆరోగ్యం & దిష్టి రక్షణ", question: "పిల్లల ఆరోగ్య రక్షణ మరియు దిష్టి నివారణకు ఎలాంటి నియమాలు పాటించాలి?" },
          { label: "🧘 స్వభావం & క్రమశిక్షణ", question: "పిల్లల చంచల స్వభావాన్ని ప్రేమతో మంచి అలవాట్ల వైపు ఎలా మళ్లించాలి?" },
          { label: "🌟 సహజ ప్రతిభ", question: "పిల్లలలో సహజంగా వికసించే కళా లేదా బుద్ధిబల ప్రతిభ ఏది?" }
        ];
      case "ta":
        return [
          { label: "🗣️ பேச்சுத் திறன் & ஆரம்பக் கல்வி", question: "ஜாதகத்தில் புதன் அமைப்பு குழந்தையின் பேச்சுத் தெளிவு மற்றும் ஆரம்பக் கல்விக்கு எப்படி உதவுகிறது?" },
          { label: "🛡️ உடல்நலம் & திருஷ்டி காப்பு", question: "குழந்தையின் உடல்நலம் மற்றும் திருஷ்டி பாதுகாப்புக்கு எளிய பரிகாரம் என்ன?" },
          { label: "🧘 இயல்பு & வளர்ப்பு முறை", question: "குழந்தையின் பிடிவாதத்தை அன்புடன் நல்வழிப்படுத்த பெற்றோர் என்ன செய்ய வேண்டும்?" },
          { label: "🌟 இயற்கை திறமை", question: "குழந்தையிடம் இயல்பாக ஒளிரும் கலை அல்லது அறிவுத் திறன் எது?" }
        ];
      case "ml":
        return [
          { label: "🗣️ സംസാരശേഷിയും ആദ്യ പഠനവും", question: "ജാതകത്തിലെ ബുധന്റെ നില കുട്ടിയുടെ സംസാരശേഷിയും ആദ്യകാല പഠനവും എങ്ങനെ മെച്ചപ്പെടുത്തും?" },
          { label: "🛡️ ആരോഗ്യവും കണ്ണേറ് ദോഷവും", question: "കുട്ടിയുടെ ആരോഗ്യ സംരക്ഷണത്തിനും കണ്ണേറ് മാറാനുമുള്ള ലളിത പരിഹാരം എന്താണ്?" },
          { label: "🧘 വാശിയും ശീലങ്ങളും", question: "കുട്ടിയുടെ വാശി മാറ്റി നല്ല ശീലങ്ങൾ വളർത്താൻ മാതാപിതാക്കൾ എന്ത് ശ്രദ്ധിക്കണം?" },
          { label: "🌟 സ്വാഭാവിക കഴിവുകൾ", question: "കുട്ടിയിൽ ജന്മനാ ഉള്ള സർഗ്ഗാത്മക കഴിവുകൾ ഏത് മേഖലയിലാണ്?" }
        ];
      case "mr":
        return [
          { label: "🗣️ वाचा आणि प्रारंभिक शिक्षण", question: "पत्रिकेतील बुध ग्रह मुलाची बोलण्याची स्पष्टता व सुरुवातीच्या शिक्षणास कशी साथ देतो?" },
          { label: "🛡️ आरोग्य व दृष्ट निवारण", question: "मुलाच्या आरोग्यासाठी आणि दृष्ट न लागण्यासाठी कोणते सोपे उपाय करावेत?" },
          { label: "🧘 स्वभाव व सुसंस्कार", question: "मुलाच्या हट्टीपणाला प्रेमाने चांगल्या सवयींकडे कसे वळवावे?" },
          { label: "🌟 उपजत कला व बुद्धी", question: "मुलामध्ये कोणती नैसर्गिक कला किंवा बौद्धिक चमक दिसून येते?" }
        ];
      case "kn":
      default:
        return [
          { label: "🗣️ ಮಾತು & ಪ್ರಾರಂಭಿಕ ಕಲಿಕೆ", question: "ಜಾತಕದ ಬುಧ ಬಲದಿಂದ ಮಗುವಿನ ಮಾತು ಮತ್ತು ಆರಂಭಿಕ ಕಲಿಕೆ ಹೇಗೆ ವೃದ್ಧಿಸಲಿದೆ?" },
          { label: "🛡️ ಆರೋಗ್ಯ & ದೃಷ್ಟಿ ರಕ್ಷಣೆ", question: "ಮಗುವಿನ ಆರೋಗ್ಯ ರಕ್ಷಣೆ ಹಾಗೂ ದೃಷ್ಟಿ ದೋಷ ನಿವಾರಣೆಗೆ ಸರಳ ಪರಿಹಾರವೇನು?" },
          { label: "🧘 ಹಠ & ಪ್ರೀತಿಯ ಮಾರ್ಗದರ್ಶನ", question: "ಮಗುವಿನ ಚಂಚಲ ಸ್ವಭಾವವನ್ನು ಪ್ರೀತಿಯಿಂದ ಸರಿಪಡಿಸಲು ಪೋಷಕರು ಏನು ಮಾಡಬೇಕು?" },
          { label: "🌟 ಸಹಜ ಪ್ರತಿಭೆಯ ಸೂಚನೆ", question: "ಮಗುವಿನಲ್ಲಿ ಸಹಜವಾಗಿ ಅರಳಲಿರುವ ಕಲೆ ಅಥವಾ ಬುದ್ಧಿಶಕ್ತಿ ಯಾವ ಕ್ಷೇತ್ರದಲ್ಲಿದೆ?" }
        ];
    }
  }

  if (profile.bracketId === "tween_8_12") {
    switch (lang) {
      case "en":
        return [
          { label: "📚 Education & Study Focus", question: "How can we boost my child's education, memory retention, and calm study focus?" },
          { label: "📱 Distraction & Routine", question: "What planetary routine helps steady focus and lowers restlessness?" },
          { label: "🌟 Gifted Strengths", question: "In which subjects or creative pursuits will natural talent stand out strongest?" },
          { label: "🛡️ Protection & Confidence", question: "How does the chart support emotional resilience and healthy school confidence?" }
        ];
      case "hi":
        return [
          { label: "📚 एकाग्रता एवं स्मरण शक्ति", question: "बच्चे की पढ़ाई में मन लगने, स्मरण शक्ति और एकाग्रता के लिए क्या उपाय हैं?" },
          { label: "📱 चंचलता एवं दिनचर्या", question: "ध्यान भटकने से बचाने और नियमित अध्ययन के लिए कौन सा उपाय श्रेष्ठ है?" },
          { label: "🌟 विशेष रुचि एवं प्रतिभा", question: "किन विषयों या गतिविधियों में बच्चे की प्रतिभा सबसे अच्छी निखरेगी?" },
          { label: "🛡️ स्वास्थ्य एवं आत्मविश्वास", question: "संतुलित विकास और आत्मविश्वास के लिए कौन सी प्रार्थना शुभ है?" }
        ];
      case "te":
        return [
          { label: "📚 ఏకాగ్రత & జ్ఞాపకశక్తి", question: "చదువులో ఏకాగ్రత మరియు జ్ఞాపకశక్తి పెరగడానికి జాతకరీత్యా ఏమి చేయాలి?" },
          { label: "📱 అశాంతి & దినచర్య", question: "దృష్టి మరలకుండా చదువుపై శ్రద్ధ నిలబడటానికి ఎలాంటి నియమాలు పాటించాలి?" },
          { label: "🌟 సహజ ఆసక్తి & ప్రతిభ", question: "ఏ రంగాలు లేదా సబ్జెక్టులలో పిల్లల ప్రతిభ ప్రత్యేకంగా వెలుగుతుంది?" },
          { label: "🛡️ ఆరోగ్యం & ఆత్మవిశ్వాసం", question: "పిల్లలలో ధైర్యం మరియు మానసిక స్థిరత్వం పెరగడానికి మార్గదర్శకత్వం ఏమిటి?" }
        ];
      case "ta":
        return [
          { label: "📚 கவனம் & நினைவாற்றல்", question: "படிப்பில் கவனம் மற்றும் நினைவாற்றல் சிறக்க ஜாதகப்படி என்ன செய்ய வேண்டும்?" },
          { label: "📱 கவனச்சிதறல் & ஒழுங்கு", question: "கவனச்சிதறல் குறைந்து ஆர்வமுடன் படிக்க உகந்த வழிபாடு எது?" },
          { label: "🌟 தனித்திறமை & ஆர்வம்", question: "எந்தத் துறை அல்லது பாடங்களில் குழந்தையின் திறமை சிறப்பாக வெளிப்படும்?" },
          { label: "🛡️ உடல்நலம் & தன்னம்பிக்கை", question: "மன வலிமையும் தன்னம்பிக்கையும் வளர பெற்றோருக்கான வழிகாட்டல் என்ன?" }
        ];
      case "ml":
        return [
          { label: "📚 പഠന ഏകാഗ്രത & ഓർമ്മശക്തി", question: "പഠനത്തിൽ ശ്രദ്ധയും ഓർമ്മശക്തിയും കൂടാൻ ജാതകപ്രകാരം എന്താണ് ചെയ്യേണ്ടത്?" },
          { label: "📱 ശ്രദ്ധ മാറ്റവും ദിനചര്യയും", question: "ശ്രദ്ധ വ്യതിചലിക്കാതെ പഠനത്തിൽ ഉറച്ചുനിൽക്കാൻ എന്താണ് നല്ലത്?" },
          { label: "🌟 പ്രത്യേക അഭിരുചി & കഴിവ്", question: "ഏത് വിഷയങ്ങളിലാണ് കുട്ടിയുടെ സ്വാഭാവിക കഴിവ് ഏറ്റവും തിളങ്ങുക?" },
          { label: "🛡️ ആരോഗ്യവും ആത്മവിശ്വാസവും", question: "കുട്ടിയുടെ ആത്മവിശ്വാസവും മനക്കരുത്തും വളർത്താൻ എന്താണ് നിർദ്ദേശം?" }
        ];
      case "mr":
        return [
          { label: "📚 अभ्यास एकाग्रता व स्मरणशक्ती", question: "अभ्यासात एकाग्रता आणि स्मरणशक्ती वाढण्यासाठी कोणते उपाय करावेत?" },
          { label: "📱 विचलन व शिस्तबद्ध दिनचर्या", question: "मन चंचल होऊ नये व अभ्यासाची आवड टिकावी यासाठी काय करावे?" },
          { label: "🌟 नैसर्गिक आवड व गुण", question: "कोणत्या विषयांत किंवा कलांमध्ये मुलाची प्रतिभा विशेष चमकेल?" },
          { label: "🛡️ आरोग्य व आत्मविश्वास", question: "शाळेत आत्मविश्वास व शांत स्वभाव टिकण्यासाठी कोणता उपाय योग्य राहील?" }
        ];
      case "kn":
      default:
        return [
          { label: "📚 ಏಕಾಗ್ರತೆ & ಸ್ಮರಣಶಕ್ತಿ", question: "ವಿದ್ಯಾಭ್ಯಾಸದಲ್ಲಿ ಏಕಾಗ್ರತೆ ಹಾಗೂ ಸ್ಮರಣಶಕ್ತಿ ಹೆಚ್ಚಿಸಲು ಜಾತಕದ ಪ್ರಕಾರ ಏನು ಮಾಡಬೇಕು?" },
          { label: "📱 ಚಂಚಲತೆ & ದಿನಚರಿ", question: "ಮನಸ್ಸು ಚದುರದಂತೆ ಓದಿನಲ್ಲಿ ಶ್ರದ್ಧೆ ನೆಲೆಸಲು ಯಾವ ಪರಿಹಾರ ಶ್ರೇಷ್ಠ?" },
          { label: "🌟 ವಿಶೇಷ ಪ್ರತಿಭೆ & ಆಸಕ್ತಿ", question: "ಯಾವ ವಿಷಯ ಅಥವಾ ಕಲೆಯಲ್ಲಿ ಸಹಜ ಪ್ರತಿಭೆ ಹೆಚ್ಚು ಬೆಳಗಲಿದೆ?" },
          { label: "🛡️ ಆರೋಗ್ಯ & ಆತ್ಮವಿಶ್ವಾಸ", question: "ಮಕ್ಕಳಲ್ಲಿ ಆತ್ಮವಿಶ್ವಾಸ ಮತ್ತು ಮಾನಸಿಕ ಸ್ಥಿರತೆ ಬೆಳೆಯಲು ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನವೇನು?" }
        ];
    }
  }

  // 4. Adolescent (13-17) - STRICTLY NO marriage / bedroom / pregnancy chips!
  if (profile.bracketId === "adolescent_13_17") {
    switch (lang) {
      case "en":
        return [
          { label: "🎓 Board Exams & Stream Choice", question: "Which academic stream fits this chart best, and how are board exam results looking?" },
          { label: "🧠 Stress Relief & Focus", question: "What helps stay calm under exam pressure and overcome overthinking?" },
          { label: "🌐 Higher Study Potential", question: "Is higher education away from hometown or specialized technical study favored?" },
          { label: "🤝 Family Harmony & Confidence", question: "How can daily routine and family communication stay peaceful during teen years?" }
        ];
      case "hi":
        return [
          { label: "🎓 परीक्षा व विषय चयन", question: "बोर्ड परीक्षा परिणाम कैसे रहेंगे और कौन सा विषय या संकाय चुनना सबसे शुभ है?" },
          { label: "🧠 तनाव मुक्ति व एकाग्रता", question: "पढ़ाई के दबाव व घबराहट को दूर रखकर एकाग्र रहने का क्या उपाय है?" },
          { label: "🌐 उच्च शिक्षा का योग", question: "क्या उच्च शिक्षा के लिए शहर से बाहर या विशेष तकनीकी क्षेत्र का योग है?" },
          { label: "🤝 पारिवारिक संवाद व आत्मबल", question: "युवावस्था के इस पड़ाव में आत्मविश्वास और घर में सामंजस्य कैसे बनाए रखें?" }
        ];
      case "te":
        return [
          { label: "🎓 పరీక్షలు & గ్రూప్ ఎంపిక", question: "బోర్డు పరీక్షల ఫలితాలు ఎలా ఉంటాయి మరియు ఏ విద్యారంగం ఎంచుకోవడం ఉత్తమం?" },
          { label: "🧠 ఒత్తిడి తగ్గింపు & ఏకాగ్రత", question: "పరీక్షల ఒత్తిడి తగ్గి ప్రశాంతంగా చదువుకోవడానికి జాతక పరిహారమేమిటి?" },
          { label: "🌐 ఉన్నత విద్యా యోగం", question: "ఉన్నత విద్య కోసం దూర ప్రాంతానికి లేదా ప్రత్యేక సాంకేతిక రంగంలోకి వెళ్లే యోగముందా?" },
          { label: "🤝 కుటుంబ సామరస్యం & ధైర్యం", question: "ఈ టీనేజ్ దశలో ఆత్మవిశ్వాసం మరియు కుటుంబంలో అవగాహన ఎలా పెంపొందించుకోవాలి?" }
        ];
      case "ta":
        return [
          { label: "🎓 தேர்வு & பிரிவு தேர்வு", question: "பொதுத் தேர்வு முடிவுகள் எப்படி இருக்கும்? எந்த கல்விப் பிரிவைத் தேர்ந்தெடுப்பது சிறந்தது?" },
          { label: "🧠 தேர்வு அழுத்தம் & கவனம்", question: "தேர்வு பயத்தை நீக்கி அமைதியுடன் கவனமாகப் படிக்க என்ன செய்ய வேண்டும்?" },
          { label: "🌐 உயர்கல்வி வாய்ப்பு", question: "உயர்கல்விக்காக வெளியூர் செல்லும் அல்லது சிறப்புத் தொழில்நுட்ப கல்வி யோகம் உள்ளதா?" },
          { label: "🤝 குடும்ப ஒற்றுமை & நம்பிக்கை", question: "இந்த இளமைப் பருவத்தில் தன்னம்பிக்கையும் வீட்டில் இணக்கமும் நிலைக்க வழிகாட்டல் என்ன?" }
        ];
      case "ml":
        return [
          { label: "🎓 പരീക്ഷയും വിഷയ തിരഞ്ഞെടുപ്പും", question: "ബോർഡ് പരീക്ഷാ ഫലങ്ങൾ എങ്ങനെയായിരിക്കും? ഏത് പഠനശാഖ തിരഞ്ഞെടുക്കുന്നതാണ് ഉത്തമം?" },
          { label: "🧠 പരീക്ഷാ സമ്മർദ്ദത്തിൽ ആശ്വാസം", question: "പഠനഭാരവും ടെൻഷനും കുറച്ച് ഏകാഗ്രത നേടാൻ എന്താണ് ചെയ്യേണ്ടത്?" },
          { label: "🌐 ഉപരിപഠന യോഗം", question: "ഉപരിപഠനത്തിനായി ദൂരദേശത്തേക്ക് പോകാനുള്ള യോഗം ജാതകത്തിൽ കാണുന്നുണ്ടോ?" },
          { label: "🤝 കുടുംബ സൗഹൃദവും ആത്മധൈര്യവും", question: "കൗമാരപ്രായത്തിൽ ആത്മവിശ്വാസവും കുടുംബത്തിൽ സമാധാനവും നിലനിർത്താൻ എന്താണ് നിർദ്ദേശം?" }
        ];
      case "mr":
        return [
          { label: "🎓 परीक्षा व शाखा निवड", question: "बोर्ड परीक्षेचा निकाल कसा राहील आणि पुढील शिक्षणासाठी कोणती शाखा निवडणे शुभ ठरेल?" },
          { label: "🧠 ताणतणाव मुक्ती व एकाग्रता", question: "परीक्षेची भीती दूर ठेवून शांतपणे अभ्यास करण्यासाठी कोणता उपाय करावा?" },
          { label: "🌐 उच्च शिक्षण योग", question: "उच्च शिक्षणासाठी बाहेरगावी जाण्याचा किंवा तांत्रिक क्षेत्राचा योग आहे का?" },
          { label: "🤝 कौटुंबिक संवाद व आत्मविश्वास", question: "या वयात आत्मविश्वास वाढवण्यासाठी आणि घरात सुसंवाद राखण्यासाठी काय करावे?" }
        ];
      case "kn":
      default:
        return [
          { label: "🎓 ಪರೀಕ್ಷೆ & ವಿಷಯ ಆಯ್ಕೆ", question: "ಬೋರ್ಡ್ ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶ ಹೇಗಿರಲಿದೆ ಮತ್ತು ಮುಂದೆ ಯಾವ ವಿಭಾಗ ಆಯ್ದುಕೊಳ್ಳುವುದು ಶ್ರೇಷ್ಠ?" },
          { label: "🧠 ಪರೀಕ್ಷಾ ಒತ್ತಡ & ಏಕಾಗ್ರತೆ", question: "ಓದಿನ ಒತ್ತಡ ಹಾಗೂ ಆತಂಕ ಕಡಿಮೆ ಮಾಡಿ ಸ್ಥಿರವಾಗಿ ಗಮನ ಹರಿಸಲು ಏನು ಪರಿಹಾರ?" },
          { label: "🌐 ಉನ್ನತ ವಿದ್ಯಾಭ್ಯಾಸ ಯೋಗ", question: "ಉನ್ನತ ವ್ಯಾಸಂಗಕ್ಕಾಗಿ ಬೇರೆ ಊರಿಗೆ ಅಥವಾ ವಿಶೇಷ ತಾಂತ್ರಿಕ ಕ್ಷೇತ್ರಕ್ಕೆ ಹೋಗುವ ಯೋಗವಿದೆಯೇ?" },
          { label: "🤝 ಕುಟುಂಬ ಸಾಮರಸ್ಯ & ಧೈರ್ಯ", question: "ಈ ಹಂತದಲ್ಲಿ ಆತ್ಮವಿಶ್ವಾಸ ಹೆಚ್ಚಿಸಿಕೊಂಡು ಮನೆಯಲ್ಲಿ ನೆಮ್ಮದಿ ಕಾಪಾಡಿಕೊಳ್ಳುವುದು ಹೇಗೆ?" }
        ];
    }
  }

  // 5. Young Adult (18-24)
  if (profile.bracketId === "young_adult_18_24") {
    switch (lang) {
      case "en":
        return [
          { label: "🚀 First Career & Job Start", question: "When does my first major job breakthrough or competitive exam success open up?" },
          { label: "✈️ Higher Study & Abroad", question: "Does my chart favor post-graduation, government exams, or overseas education?" },
          { label: "🧭 Clarity Over Confusion", question: "How do I overcome career confusion and build steady momentum in my current Dasha?" },
          { label: "🌿 Calm Energy & Relationships", question: "What stabilizes emotional attachments and confidence during these early twenties?" }
        ];
      case "hi":
        return [
          { label: "🚀 प्रथम नौकरी व करियर शुरुआत", question: "मेरी पहली अच्छी नौकरी या प्रतियोगी परीक्षा में सफलता का योग कब खुल रहा है?" },
          { label: "✈️ उच्च शिक्षा व विदेश योग", question: "क्या मेरी कुंडली में उच्च अध्ययन, सरकारी परीक्षा या विदेश जाने का योग है?" },
          { label: "🧭 दुविधा से स्पष्ट दिशा", question: "करियर की शुरुआत में भ्रम दूर कर सही निर्णय लेने के लिए दशा क्या कहती है?" },
          { label: "🌿 भावनात्मक संतुलन व ऊर्जा", question: "मन को भटकने से रोककर आत्मविश्वास व ऊर्जा स्थिर रखने का उपाय क्या है?" }
        ];
      case "te":
        return [
          { label: "🚀 మొదటి ఉద్యోగం & ఆరంభం", question: "నా మొదటి మంచి ఉద్యోగం లేదా పోటీ పరీక్షలో విజయం ఎప్పుడు లభిస్తుంది?" },
          { label: "✈️ ఉన్నత విద్య & విదేశీ యోగం", question: "నా జాతకంలో ఉన్నత చదువులు, ప్రభుత్వ ఉద్యోగం లేదా విదేశీ ప్రయాణ యోగముందా?" },
          { label: "🧭 గందరగోళం నుండి స్పష్టత", question: "కెరీర్ ప్రారంభంలో ఉన్న సందేహాలు తొలగి సరైన దారి ఎప్పుడు కనిపిస్తుంది?" },
          { label: "🌿 మానసిక స్థిరత్వం & ధైర్యం", question: "యువవయసులో భావోద్వేగాలను అదుపులో ఉంచి ఆత్మవిశ్వాసం పెంచుకోవడం ఎలా?" }
        ];
      case "ta":
        return [
          { label: "🚀 முதல் வேலை & ஆரம்பம்", question: "எனக்கு முதல் நல்ல வேலை அல்லது போட்டித் தேர்வில் வெற்றி எப்போது கிடைக்கும்?" },
          { label: "✈️ உயர்கல்வி & வெளிநாட்டு யோகம்", question: "உயர்கல்வி, அரசுப் பணி அல்லது வெளிநாடு செல்லும் யோகம் என் ஜாதகத்தில் உள்ளதா?" },
          { label: "🧭 குழப்பம் நீங்கி தெளிவு", question: "தொழில் தொடக்கத்தில் உள்ள குழப்பம் நீங்கி சரியான பாதை எப்போது அமையும்?" },
          { label: "🌿 மன உறுதி & தன்னம்பிக்கை", question: "உணர்ச்சி வசப்படாமல் நிலையான தன்னம்பிக்கையுடன் முன்னேற வழிகாட்டல் என்ன?" }
        ];
      case "ml":
        return [
          { label: "🚀 ആദ്യ ജോലിയും തുടക്കവും", question: "എനിക്ക് ആദ്യത്തെ മികച്ച ജോലിയോ മത്സരപ്പരീക്ഷാ വിജയമോ എപ്പോൾ ലഭിക്കും?" },
          { label: "✈️ ഉപരിപഠനവും വിദേശ യോഗവും", question: "ഉപരിപഠനം, സർക്കാർ ജോലി അല്ലെങ്കിൽ വിദേശയാത്രയ്ക്ക് ജാതകത്തിൽ യോഗമുണ്ടോ?" },
          { label: "🧭 ആശയക്കുഴപ്പം മാറാൻ വഴി", question: "തുടക്കത്തിലെ സംശയങ്ങൾ മാറി വ്യക്തമായ ദിശ എപ്പോൾ ലഭിക്കും?" },
          { label: "🌿 മനഃസ്ഥിരതയും ആത്മവിശ്വാസവും", question: "വൈകാരിക സമ്മർദ്ദങ്ങൾ മറികടന്ന് ആത്മവിശ്വാസം നിലനിർത്താൻ എന്താണ് ചെയ്യേണ്ടത്?" }
        ];
      case "mr":
        return [
          { label: "🚀 पहिली नोकरी व सुरुवात", question: "मला पहिली चांगली नोकरी किंवा स्पर्धा परीक्षेत यश केव्हा मिळेल?" },
          { label: "✈️ उच्च शिक्षण व परदेश योग", question: "माझ्या पत्रिकेत उच्च शिक्षण, सरकारी नोकरी किंवा परदेशगमनाचा योग आहे का?" },
          { label: "🧭 गोंधळातून स्पष्ट मार्ग", question: "करिअरच्या सुरुवातीचा गोंधळ मिटून योग्य दिशा केव्हा मिळेल?" },
          { label: "🌿 भावनिक समतोल व आत्मविश्वास", question: "मन स्थिर ठेवून आत्मविश्वासाने पुढे जाण्यासाठी काय उपाय करावा?" }
        ];
      case "kn":
      default:
        return [
          { label: "🚀 ಮೊದಲ ಉದ್ಯೋಗ & ಆರಂಭ", question: "ನನಗೆ ಮೊದಲ ಉತ್ತಮ ಉದ್ಯೋಗ ಅಥವಾ ಸ್ಪರ್ಧಾತ್ಮಕ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಜಯ ಯಾವಾಗ ಸಿಗಲಿದೆ?" },
          { label: "✈️ ಉನ್ನತ ವ್ಯಾಸಂಗ & ವಿದೇಶ ಯೋಗ", question: "ನನ್ನ ಜಾತಕದಲ್ಲಿ ಉನ್ನತ ಶಿಕ್ಷಣ, ಸರ್ಕಾರಿ ಉದ್ಯೋಗ ಅಥವಾ ವಿದೇಶ ಯೋಗವಿದೆಯೇ?" },
          { label: "🧭 ಗೊಂದಲ ನಿವಾರಣೆ & ದಿಕ್ಕು", question: "ವೃತ್ತಿಜೀವನದ ಆರಂಭದ ಗೊಂದಲ ಕರಗಿ ಸ್ಪಷ್ಟ ದಾರಿ ಯಾವಾಗ ತೆರೆಯುತ್ತದೆ?" },
          { label: "🌿 ಮನಸ್ಸಿನ ಸ್ಥಿರತೆ & ಚೈತನ್ಯ", question: "ಯೌವನದಲ್ಲಿ ಭಾವನಾತ್ಮಕ ಸ್ಥಿರತೆ ಹಾಗೂ ಆತ್ಮವಿಶ್ವಾಸ ಕಾಯ್ದುಕೊಳ್ಳುವ ದಾರಿ ಯಾವುದು?" }
        ];
    }
  }

  // 6. Late 20s (25-29) - Marriage Karaka & Career Leap
  if (profile.bracketId === "late_20s_25_29") {
    const fNote = g === "female" ? " (with Jupiter & 7th house autonomy)" : g === "male" ? " (with Venus & 7th house readiness)" : "";
    switch (lang) {
      case "en":
        return [
          { label: "💍 Marriage Timing & Partner", question: `When does my genuine marriage window open${fNote}, and will love or family alignment fit best?` },
          { label: "💼 Career Jump vs Switch", question: "Should I switch jobs now for growth and salary jump, or stay steady?" },
          { label: "💰 Savings & Independence", question: "When does financial stability strengthen enough for independent life decisions?" },
          { label: "🕉️ Gokarna Dasha Parihara", question: "Are any Rahu/Kuja/Shani blockers delaying progress, and what Gokarna prayer clears them?" }
        ];
      case "hi":
        return [
          { label: "💍 विवाह योग एवं जीवनसाथी", question: "मेरा वास्तविक विवाह योग कब खुल रहा है—प्रेम विवाह उपयुक्त रहेगा या पारिवारिक विवाह?" },
          { label: "💼 नौकरी परिवर्तन व पदोन्नति", question: "अच्छी वेतन वृद्धि के लिए नौकरी बदलना उचित है या वर्तमान स्थान पर टिकना?" },
          { label: "💰 आर्थिक स्वावलंबन व बचत", question: "स्वतंत्र जीवन के निर्णयों के लिए आर्थिक स्थिति कब मजबूत होगी?" },
          { label: "🕉️ गोकर्ण दशा परिहार", question: "क्या कोई ग्रह बाधा प्रगति रोक रही है? गोकर्ण में कौन सा शांत उपाय श्रेष्ठ रहेगा?" }
        ];
      case "te":
        return [
          { label: "💍 వివాహ సమయం & భాగస్వామి", question: "నా వివాహ యోగం ఎప్పుడు కలుగుతుంది? ప్రేమ వివాహమా లేక పెద్దలు కుదిర్చిన వివాహమా?" },
          { label: "💼 ఉద్యోగ మార్పు & ఎదుగుదల", question: "మంచి జీతం, పదోన్నతి కోసం ఉద్యోగం మారడం మంచిదా లేక ఇక్కడే కొనసాగాలా?" },
          { label: "💰 ఆర్థిక స్థిరత్వం & పొదుపు", question: "స్వతంత్ర నిర్ణయాలకు వీలుగా నా ఆర్థిక స్థితి ఎప్పుడు బలపడుతుంది?" },
          { label: "🕉️ గోకర్ణ దోష నివారణ", question: "నా పురోగతిని ఆపే గ్రహ అడ్డంకులు ఏమైనా ఉన్నాయా? గోకర్ణ పరిహారం ఏమిటి?" }
        ];
      case "ta":
        return [
          { label: "💍 திருமண யோகம் & துணை", question: "எனக்கு திருமண சுப யோகம் எப்போது கூடும்? காதல் திருமணமா அல்லது பெற்றோர் நிச்சயித்ததா?" },
          { label: "💼 வேலை மாற்றம் & வளர்ச்சி", question: "பதவி உயர்வு மற்றும் ஊதிய உயர்வுக்காக வேலை மாறலாமா அல்லது தொடரலாமா?" },
          { label: "💰 நிதிச் சுதந்திரம் & சேமிப்பு", question: "தன்னிறைவான நிதி நிலைமை எப்போது வலுவடையும்?" },
          { label: "🕉️ கோகர்ண தசா பரிகாரம்", question: "என் முன்னேற்றத்தைத் தடுக்கும் கிரகத் தடைகள் உள்ளதா? கோகர்ண வழிபாடு எது?" }
        ];
      case "ml":
        return [
          { label: "💍 വിവാഹ സമയവും പങ്കാളിയും", question: "എന്റെ വിവാഹത്തിനുള്ള അനുകൂല സമയം എപ്പോഴാണ്? പ്രണയമാണോ വീട്ടുകാർ നിശ്ചയിക്കുന്നതാണോ നല്ലത്?" },
          { label: "💼 ജോലി മാറ്റവും വളർച്ചയും", question: "വളർച്ചയ്ക്കും ശമ്പള വർദ്ധനയ്ക്കുമായി ഇപ്പോൾ ജോലി മാറുന്നത് ഉചിതമാണോ?" },
          { label: "💰 സാമ്പത്തിക സ്വാതന്ത്ര്യം", question: "സ്വന്തം കാലിൽ നിൽക്കാനുള്ള സാമ്പത്തിക ഭദ്രത എപ്പോൾ ശക്തിപ്പെടും?" },
          { label: "🕉️ ഗോകർണ്ണ ദശാ പരിഹാരം", question: "പുരോഗതിക്ക് തടസ്സമാകുന്ന ദോഷങ്ങളുണ്ടോ? ഗോകർണ്ണത്തിൽ ഏത് പ്രാർത്ഥനയാണ് നല്ലത്?" }
        ];
      case "mr":
        return [
          { label: "💍 विवाह काळ व जोडीदार", question: "माझ्या विवाहाचा योग्य काळ केव्हा आहे—प्रेमविवाह अनुकूल राहील की ठरवून केलेला?" },
          { label: "💼 नोकरी बदल व प्रगती", question: "उत्तम पगारवाढीसाठी नोकरी बदलावी की सध्याच्याच ठिकाणी थांबावे?" },
          { label: "💰 आर्थिक स्वावलंबन व बचत", question: "आर्थिक स्थैर्य व बचत कधीपासून अधिक भक्कम होईल?" },
          { label: "🕉️ गोकर्ण दशा परिहार", question: "प्रगतीमध्ये काही ग्रह अडथळा आहे का? गोकर्ण येथे कोणता शांत उपाय करावा?" }
        ];
      case "kn":
      default:
        return [
          { label: "💍 ಕಂಕಣ ಭಾಗ್ಯ & ಬಾಳಸಂಗಾತಿ", question: "ನನ್ನ ವಿವಾಹ ಯೋಗ ಯಾವಾಗ ಕೂಡಿಬರಲಿದೆ? ಲವ್ ಅಥವಾ ಹಿರಿಯರು ನಿಶ್ಚಯಿಸುವ ವಿವಾಹವೇ?" },
          { label: "💼 ಉದ್ಯೋಗ ಬದಲಾವಣೆ & ಏಳಿಗೆ", question: "ಬಡ್ತಿ ಮತ್ತು ಆದಾಯ ವೃದ್ಧಿಗಾಗಿ ಈಗ ಕೆಲಸ ಬದಲಾಯಿಸುವುದು ಉತ್ತಮವೇ ಅಥವಾ ಇಲ್ಲಿಯೇ ಮುಂದುವರಿಯಲೇ?" },
          { label: "💰 ಆರ್ಥಿಕ ಸ್ವಾವಲಂಬನೆ & ಉಳಿತಾಯ", question: "ಜೀವನದ ಪ್ರಮುಖ ನಿರ್ಧಾರಗಳಿಗೆ ಆರ್ಥಿಕ ಭದ್ರತೆ ಯಾವಾಗ ಗಟ್ಟಿಯಾಗುತ್ತದೆ?" },
          { label: "🕉️ ಗೋಕರ್ಣ ದಶಾ ಪರಿಹಾರ", question: "ಪ್ರಗತಿಗೆ ಅಡ್ಡಿಯಾಗಿರುವ ದೋಷಗಳಿದ್ದರೆ ಗೋಕರ್ಣದಲ್ಲಿ ಯಾವ ಶಾಂತಿ ಪೂಜೆ ಶ್ರೇಷ್ಠ?" }
        ];
    }
  }

  // 7. Early 30s (30-34) & Late 30s (35-39)
  if (profile.bracketId === "early_30s_30_34" || profile.bracketId === "late_30s_35_39") {
    const isLate30s = profile.bracketId === "late_30s_35_39";
    switch (lang) {
      case "en":
        return [
          isLate30s
            ? { label: "🔥 Relief From Burnout & Ceiling", question: "I feel quiet burnout and career stagnation right now. When does the breakthrough arrive?" }
            : { label: "💼 Career & Business Crossroads", question: "Should I build in my current job or start an independent business venture?" },
          g === "female"
            ? { label: "🕊️ Marriage, Peace & Family", question: "How does my chart balance personal peace, marriage harmony, and family wishes?" }
            : { label: "🕊️ Partnership & Provider Balance", question: "How can I relieve provider stress and protect domestic peace and marriage harmony?" },
          { label: "🏡 Property, Debt & Wealth", question: "When can I clear pending EMIs/debts and acquire stable property or assets?" },
          { label: "👶 Progeny & Lineage Grace", question: "What does the 5th house and Jupiter indicate for children and family joy?" }
        ];
      case "hi":
        return [
          isLate30s
            ? { label: "🔥 थकान व करियर ठहराव से मुक्ति", question: "कार्यक्षेत्र में निरंतर तनाव और ठहराव महसूस हो रहा है—बदलाव कब आएगा?" }
            : { label: "💼 नौकरी बनाम स्वतंत्र व्यवसाय", question: "मेरे लिए नौकरी में उन्नति बेहतर है या स्वतंत्र व्यापार शुरू करना?" },
          { label: "🕊️ दांपत्य सामंजस्य व मनःशांति", question: "जिम्मेदारियों के बीच पारिवारिक सुख व दांपत्य शांति कैसे संतुलित रहेगी?" },
          { label: "🏡 घर, संपत्ति व कर्ज मुक्ति", question: "कर्ज या ईएमआई का बोझ कब हल्का होगा और स्वयं के घर का योग कब है?" },
          { label: "👶 संतान एवं परिवार सुख", question: "पंचम भाव व गुरु के अनुसार संतान सुख और पारिवारिक समृद्धि का क्या योग है?" }
        ];
      case "te":
        return [
          isLate30s
            ? { label: "🔥 వృత్తి ఒత్తిడి నుండి విముక్తి", question: "కెరీర్‌లో నిరంతర అలసట, స్థబ్దత ఎదురవుతున్నాయి—మంచి మార్పు ఎప్పుడు వస్తుంది?" }
            : { label: "💼 ఉద్యోగమా లేక స్వంత వ్యాపారమా?", question: "నా జాతకరీత్యా ఉద్యోగంలో కొనసాగడం మంచిదా లేక స్వంత వ్యాపారం చేయాలా?" },
          { label: "🕊️ దాంపత్య శాంతి & సమన్వయం", question: "బాధ్యతల మధ్య కుటుంబ ప్రశాంతత మరియు దాంపత్య సౌఖ్యం ఎలా మెరుగుపడతాయి?" },
          { label: "🏡 గృహయోగం & రుణ విముక్తి", question: "అప్పుల భారం ఎప్పుడు తగ్గుతుంది మరియు స్థిరాస్తి లేదా సొంత ఇల్లు ఎప్పుడు కొంటాను?" },
          { label: "👶 సంతాన భాగ్యం & వంశ వృద్ధి", question: "పంచమ భావం మరియు గురు బలం ప్రకారం సంతాన యోగం ఎలా ఉంది?" }
        ];
      case "ta":
        return [
          isLate30s
            ? { label: "🔥 பணிச் சோர்விலிருந்து விடுதலை", question: "தொழிலில் தொடர் மன அழுத்தமும் தேக்கமும் உள்ளது—முன்னேற்ற மாற்றம் எப்போது வரும்?" }
            : { label: "💼 வேலையா அல்லது சொந்த தொழிலா?", question: "எனக்கு வேலையில் உயர்வா அல்லது சுயதொழில் தொடங்குவதா எது சிறந்தது?" },
          { label: "🕊️ தாம்பத்திய அமைதி & சமநிலை", question: "பொறுப்புகளுக்கு நடுவே குடும்ப அமைதியும் கணவன்-மனைவி அன்பும் எப்படி வலுப்பெறும்?" },
          { label: "🏡 வீடு, சொத்து & கடன் தீர்வு", question: "கடன் சுமை எப்போது தீரும்? சொந்த வீடு அல்லது சொத்து வாங்கும் யோகம் எப்போது?" },
          { label: "👶 சந்தான பாக்கியம்", question: "5-ஆம் பாவம் மற்றும் குரு பலத்தின்படி குழந்தை பாக்கிய யோகம் எப்படி உள்ளது?" }
        ];
      case "ml":
        return [
          isLate30s
            ? { label: "🔥 തൊഴിൽ മടുപ്പിൽ നിന്ന് മോചനം", question: "ജോലിയിൽ കടുത്ത മടുപ്പും തടസ്സവും തോന്നുന്നു—പുതിയ വഴിത്തിരിവ് എപ്പോൾ ഉണ്ടാകും?" }
            : { label: "💼 ജോലിയോ സ്വന്തം ബിസിനസ്സോ?", question: "ഉദ്യോഗത്തിൽ തുടരുന്നതാണോ അതോ സ്വന്തം സംരംഭം തുടങ്ങുന്നതാണോ എനിക്ക് കൂടുതൽ നല്ലത്?" },
          { label: "🕊️ ദാമ്പത്യ സമാധാനം & സൗഹൃദം", question: "ഉത്തരവാദിത്തങ്ങൾക്കിടയിലും കുടുംബ സമാധാനവും ദാമ്പത്യ ഐക്യവും എങ്ങനെ കാത്തുസൂക്ഷിക്കാം?" },
          { label: "🏡 വീടും കടബാധ്യത മുക്തിയും", question: "കടബാധ്യതകൾ എപ്പോൾ തീരും? സ്വന്തം വീടോ ഭൂമിയോ വാങ്ങാനുള്ള യോഗം എപ്പോഴാണ്?" },
          { label: "👶 സന്താന സൗഭാഗ്യം", question: "അഞ്ചാം ഭാവവും വ്യാഴബലവും അനുസരിച്ച് സന്താന ഭാഗ്യം എങ്ങനെയാണ്?" }
        ];
      case "mr":
        return [
          isLate30s
            ? { label: "🔥 थकवा व करिअर स्थगितीतून सुटका", question: "कामात सतत ताण आणि थांबलेपण जाणवत आहे—चांगला बदल केव्हा घडेल?" }
            : { label: "💼 नोकरी की स्वतंत्र व्यवसाय?", question: "माझ्या पत्रिकेनुसार नोकरीत प्रगती आहे की स्वतःचा व्यवसाय सुरू करावा?" },
          { label: "🕊️ वैवाहिक संवाद व शांतता", question: "जबाबदाऱ्या सांभाळताना कौटुंबिक शांतता आणि वैवाहिक सौख्य कसे टिकेल?" },
          { label: "🏡 घर, मालमत्ता व कर्जमुक्ती", question: "कर्ज व हप्त्यांचे ओझे केव्हा कमी होईल आणि स्वतःच्या घराचा योग केव्हा आहे?" },
          { label: "👶 संतान योग व कुलवृद्धी", question: "पंचम भाव आणि गुरू बळानुसार संतान सौख्याचा योग कसा आहे?" }
        ];
      case "kn":
      default:
        return [
          isLate30s
            ? { label: "🔥 ಕಿರಿಕಿರಿ & ಸ್ಥಗಿತದಿಂದ ಮುಕ್ತಿ", question: "ಕೆಲಸದಲ್ಲಿ ಮೌನ ದಣಿವು ಹಾಗೂ ಸ್ಥಗಿತತೆ ಕಾಡುತ್ತಿದೆ—ಹೊಸ ತಿರುವು ಯಾವಾಗ ಬರಲಿದೆ?" }
            : { label: "💼 ಉದ್ಯೋಗ vs ಸ್ವಂತ ಉದ್ಯಮ", question: "ನನಗೆ ಉದ್ಯೋಗದಲ್ಲಿ ಮುಂದುವರಿಯುವುದು ಉತ್ತಮವೇ ಅಥವಾ ಸ್ವಂತ ವ್ಯಾಪಾರ ಲಾಭದಾಯಕವೇ?" },
          { label: "🕊️ ದಾಂಪತ್ಯ ಸಾಮರಸ್ಯ & ನೆಮ್ಮದಿ", question: "ಜವಾಬ್ದಾರಿಗಳ ನಡುವೆ ದಾಂಪತ್ಯ ಪ್ರೀತಿ ಮತ್ತು ಮನೆಯ ನೆಮ್ಮದಿಯನ್ನು ಹೇಗೆ ಗಟ್ಟಿಗೊಳಿಸಬಹುದು?" },
          { label: "🏡 ಮನೆ, ಆಸ್ತಿ & ಸಾಲ ಮುಕ್ತಿ", question: "ಸಾಲದ ಹೊರೆ ಯಾವಾಗ ತೀರುತ್ತದೆ ಹಾಗೂ ಸ್ವಂತ ಮನೆ-ಭೂಮಿ ಖರೀದಿ ಯೋಗ ಯಾವಾಗ?" },
          { label: "👶 ಸಂತಾನ ಭಾಗ್ಯ & ವಂಶ ಸುಖ", question: "ಪಂಚಮ ಭಾವ ಮತ್ತು ಗುರು ಬಲದಿಂದ ಸಂತಾನ ಯೋಗ ಹಾಗೂ ಕುಟುಂಬ ಸಂತೋಷ ಹೇಗಿದೆ?" }
        ];
    }
  }

  // 8. Midlife (40-59) - NO pregnancy pressure for 48+, NO teen/senior mismatch!
  if (profile.bracketId === "midlife_40_59") {
    switch (lang) {
      case "en":
        return [
          { label: "🪷 Second-Innings Career & Assets", question: "How do I protect my wealth, advance into leadership, and avoid risky financial losses now?" },
          { label: "🌿 Health, Vitality & Stress Relief", question: "Which health systems need steady attention, and what calms midlife fatigue?" },
          { label: "🏡 Children's Education & Marriage", question: "How are my family's peace and my children's upcoming milestones looking?" },
          { label: "🕊️ Marital Steadiness & Peace", question: "What strengthens mutual respect and calm partnership at home during these demanding years?" }
        ];
      case "hi":
        return [
          { label: "🪷 धन सुरक्षा व कार्य स्थिरता", question: "संपत्ति की रक्षा, कार्यक्षेत्र में मान-सम्मान और गलत निवेश से बचने के लिए दशा क्या कहती है?" },
          { label: "🌿 स्वास्थ्य व मानसिक थकान निवारण", question: "स्वास्थ्य के किस पक्ष का विशेष ध्यान रखें और ऊर्जा कैसे बढ़ाएं?" },
          { label: "🏡 बच्चों का भविष्य व परिवार सुख", question: "परिवार में शांति तथा बच्चों की शिक्षा व विवाह के शुभ योग कैसे दिख रहे हैं?" },
          { label: "🕊️ जीवनसाथी से सामंजस्य", question: "इस व्यस्त आयु में दांपत्य सम्मान और घर की शांति बनाए रखने का क्या उपाय है?" }
        ];
      case "te":
        return [
          { label: "🪷 సంపద రక్షణ & వృత్తి గౌరవం", question: "ఆర్థిక స్థిరత్వాన్ని కాపాడుకోవడం, నష్టాల నుండి రక్షణ మరియు వృత్తి పురోగతి ఎలా ఉంటాయి?" },
          { label: "🌿 ఆరోగ్యం & శక్తి వృద్ధి", question: "ఈ వయసులో ఆరోగ్య రక్షణకు మరియు మానసిక ఉల్లాసానికి ఎలాంటి శ్రద్ధ అవసరం?" },
          { label: "🏡 పిల్లల విద్య & వివాహ శుభం", question: "కుటుంబంలో సౌఖ్యం మరియు పిల్లల భవిష్యత్ మైలురాళ్ళు ఎలా కలిసివస్తాయి?" },
          { label: "🕊️ దాంపత్య అనుబంధం & శాంతి", question: "బాధ్యతల కాలంలో పరస్పర గౌరవం మరియు గృహశాంతి ఎలా నిలుస్తాయి?" }
        ];
      case "ta":
        return [
          { label: "🪷 சொத்து பாதுகாப்பு & தொழில் உறுதி", question: "சேர்த்த செல்வத்தைப் பாதுகாத்து பணியிடத்தில் உயர்ந்த நிலை அடைய தசா என்ன சொல்கிறது?" },
          { label: "🌿 உடல்நலம் & சோர்வு நீக்கம்", question: "உடல்நலத்தில் எதில் கவனம் தேவை? சோர்வை நீக்கி புத்துணர்ச்சி பெற வழி என்ன?" },
          { label: "🏡 பிள்ளைகள் கல்வி & திருமணம்", question: "பிள்ளைகளின் எதிர்காலமும் குடும்ப ஒற்றுமையும் இந்த காலகட்டத்தில் எப்படி இருக்கும்?" },
          { label: "🕊️ இல்லற அமைதி & புரிதல்", question: "வாழ்க்கையின் இந்த பொறுப்பான கட்டத்தில் கணவன்-மனைவி புரிதலும் அமைதியும் நிலைக்க வழி என்ன?" }
        ];
      case "ml":
        return [
          { label: "🪷 ധനസംരക്ഷണവും തൊഴിൽ മികവും", question: "സാമ്പത്തിക നഷ്ടങ്ങൾ ഒഴിവാക്കി സമ്പാദ്യം സംരക്ഷിക്കാനും കരിയറിൽ ഉയരാനും ദശ എങ്ങനെ?" },
          { label: "🌿 ആരോഗ്യവും ഊർജ്ജവും", question: "ആരോഗ്യ കാര്യങ്ങളിൽ എന്ത് കരുതൽ വേണം? ശാരീരിക-മാനസിക ക്ഷീണം മാറ്റാൻ എന്ത് ചെയ്യാം?" },
          { label: "🏡 മക്കളുടെ വിദ്യാഭ്യാസവും ഭാവിയും", question: "മക്കളുടെ പഠന-വിവാഹ കാര്യങ്ങളും കുടുംബത്തിലെ സന്തോഷവും എങ്ങനെയായിരിക്കും?" },
          { label: "🕊️ ദാമ്പത്യ ബഹുമാനവും ശാന്തിയും", question: "ഈ ഉത്തരവാദിത്ത ഘട്ടത്തിൽ വീട്ടിൽ സമാധാനവും പരസ്പര സ്നേഹവും എങ്ങനെ വളർത്താം?" }
        ];
      case "mr":
        return [
          { label: "🪷 संपत्ती रक्षण व करिअर स्थैर्य", question: "आर्थिक गुंतवणूक सुरक्षित ठेवणे आणि कामात सन्मानजनक प्रगतीसाठी ही दशा कशी आहे?" },
          { label: "🌿 आरोग्य व ताण मुक्ती", question: "आरोग्याच्या कोणत्या बाबींची काळजी घ्यावी आणि थकवा दूर करण्यासाठी काय करावे?" },
          { label: "🏡 मुलांचे शिक्षण व भविष्य", question: "मुलांच्या प्रगतीचे व विवाहाचे योग तसेच कुटुंबातील शांतता कशी राहील?" },
          { label: "🕊️ सहजीवनातील संवाद व शांती", question: "जबाबदाऱ्यांच्या या टप्प्यावर घरातील सुसंवाद व मानसिक शांतता कशी जपावी?" }
        ];
      case "kn":
      default:
        return [
          { label: "🪷 ಆಸ್ತಿ ರಕ್ಷಣೆ & ವೃತ್ತಿ ಘನತೆ", question: "ಸಂಪತ್ತು ರಕ್ಷಿಸಿ ನಷ್ಟ ತಪ್ಪಿಸಿಕೊಳ್ಳಲು ಮತ್ತು ವೃತ್ತಿಯಲ್ಲಿ ಗೌರವಯುತ ಪ್ರಗತಿ ಪಡೆಯಲು ದಶೆ ಹೇಗಿದೆ?" },
          { label: "🌿 ಆರೋಗ್ಯ, ಚೈತನ್ಯ & ವಿಶ್ರಾಂತಿ", question: "ಈ ಹಂತದಲ್ಲಿ ಆರೋಗ್ಯದ ಯಾವ ಅಂಶಕ್ಕೆ ಗಮನ ಕೊಡಬೇಕು ಮತ್ತು ದಣಿವು ಕಳೆಯುವುದು ಹೇಗೆ?" },
          { label: "🏡 ಮಕ್ಕಳ ವಿದ್ಯೆ & ಮದುವೆ ಭಾಗ್ಯ", question: "ಮಕ್ಕಳ ಭವಿಷ್ಯ, ವಿದ್ಯೆ-ವಿವಾಹ ಮತ್ತು ಕುಟುಂಬದ ಯೋಗಕ್ಷೇಮ ಹೇಗೆ ಸಾಗಲಿದೆ?" },
          { label: "🕊️ ದಾಂಪತ್ಯ ಗೌರವ & ನೆಮ್ಮದಿ", question: "ಬದುಕಿನ ಜವಾಬ್ದಾರಿಗಳ ನಡುವೆ ಮನೆಯಲ್ಲಿ ಪರಸ್ಪರ ಶಾಂತಿ ಮತ್ತು ಪ್ರೀತಿ ಉಳಿಸಿಕೊಳ್ಳುವುದು ಹೇಗೆ?" }
        ];
    }
  }

  // 9. Senior (60+)
  switch (lang) {
    case "en":
      return [
        { label: "🌿 Health, Recovery & Longevity", question: "What Vedic and gentle lifestyle guidance supports steady health, vitality, and longevity?" },
        { label: "🏡 Children & Lineage Welfare", question: "How will my children and grandchildren flourish, and how can family unity stay strong?" },
        { label: "🕉️ Gokarna Mahabaleshwara Grace", question: "Which sacred Rudrabhisheka or temple sankalpa at Gokarna brings deep peace and protection?" },
        { label: "🕊️ Spiritual Sadhana & Serenity", question: "Which calm daily mantra or contemplative sadhana brings deep contentment at this stage?" }
      ];
    case "hi":
      return [
        { label: "🌿 स्वास्थ्य, आरोग्य एवं दीर्घायु", question: "स्वास्थ्य लाभ, शारीरिक ऊर्जा और दीर्घायु के लिए शास्त्रोक्त उपाय क्या हैं?" },
        { label: "🏡 संतान एवं वंश कल्याण", question: "मेरे बच्चों और परिवार की सुख-समृद्धि व एकता कैसे बनी रहे?" },
        { label: "🕉️ गोकर्ण महारुद्राभिषेक कृपा", question: "श्री क्षेत्र गोकर्ण में कौन सी शांति पूजा या रुद्राभिषेक कराने से परम कृपा प्राप्त होगी?" },
        { label: "🕊️ आध्यात्मिक साधना एवं शांति", question: "जीवन के इस पावन पड़ाव पर मन की परम शांति हेतु कौन सा नित्य जप श्रेष्ठ है?" }
      ];
    case "te":
      return [
        { label: "🌿 ఆరోగ్యం & దీర్ఘాయుష్షు", question: "ఆరోగ్య పునరుద్ధరణ, బలం మరియు దీర్ఘాయుష్షు కోసం వేద మార్గదర్శనం ఏమిటి?" },
        { label: "🏡 పిల్లలు & కుటుంబ క్షేమం", question: "నా పిల్లలు, మనుమల భవిష్యత్తు మరియు కుటుంబ ఐక్యత ఎలా వర్ధిల్లుతాయి?" },
        { label: "🕉️ గోకర్ణ రుద్రాభిషేక ఫలం", question: "శ్రీ క్షేత్ర గోకర్ణంలో ఏ పూజ లేదా రుద్రాభిషేకం శాంతి, రక్షణ ప్రసాదిస్తుంది?" },
        { label: "🕊️ ఆధ్యాత్మిక ప్రశాంతత", question: "జీవితంలోని ఈ విశ్రాంత దశలో మనశ్శాంతికి ఏ నిత్య నామస్మరణ ఉత్తమం?" }
      ];
    case "ta":
      return [
        { label: "🌿 உடல்நலம் & நீண்ட ஆயுள்", question: "உடல் நலம், குணமடைதல் மற்றும் நீண்ட ஆயுளுக்கான சாஸ்திர வழிகாட்டல் என்ன?" },
        { label: "🏡 பிள்ளைகள் & வம்ச நலம்", question: "என் பிள்ளைகள், பேரக்குழந்தைகளின் வளமும் குடும்ப ஒற்றுமையும் எப்படி இருக்கும்?" },
        { label: "🕉️ கோகர்ண ருத்ராபிஷேகம்", question: "ஸ்ரீ க்ஷேத்ர கோகர்ணத்தில் எந்த பூஜை அல்லது ருத்ராபிஷேகம் செய்வது மன நிறைவு தரும்?" },
        { label: "🕊️ ஆன்மீக சாதனை & அமைதி", question: "வாழ்க்கையின் இந்த நிறைவான காலத்தில் மன அமைதிக்கு எந்த வழிபாடு சிறந்தது?" }
      ];
    case "ml":
      return [
        { label: "🌿 ആരോഗ്യവും ദീർഘായുസ്സും", question: "ആരോഗ്യ സൗഖ്യത്തിനും ദീർഘായുസ്സിനും ശാരീരിക ഊർജ്ജത്തിനും അനുയോജ്യമായ പരിഹാരം എന്താണ്?" },
        { label: "🏡 മക്കളുടെയും കുടുംബത്തിന്റെയും ക്ഷേമം", question: "മക്കളുടെയും ചെറുമക്കളുടെയും ഭാവിയും കുടുംബത്തിലെ ഐക്യവും എങ്ങനെ ശക്തമാക്കാം?" },
        { label: "🕉️ ഗോകർണ്ണ മഹാരുദ്രാഭിഷേകം", question: "ഗോകർണ്ണ ക്ഷേത്രത്തിൽ ഏത് ശാന്തി പൂജയോ രുദ്രാഭിഷേകമോ ആണ് അനുഗ്രഹം നൽകുക?" },
        { label: "🕊️ ആത്മീയ സാധനയും മനശ്ശാന്തിയും", question: "ജീവിതത്തിന്റെ ഈ ഘട്ടത്തിൽ പരമമായ മനശ്ശാന്തിക്ക് ഏത് പ്രാർത്ഥനയാണ് ഉത്തമം?" }
      ];
    case "mr":
      return [
        { label: "🌿 आरोग्य व दीर्घायुष्य", question: "उत्तम आरोग्य, प्रकृती सुधारणा आणि दीर्घायुष्यासाठी कोणते शास्त्रोक्त उपाय करावेत?" },
        { label: "🏡 मुले व कुटुंब कल्याण", question: "माझ्या मुलांचे, नातवंडांचे सुख व कुटुंबाची एकजूट कशी अबाधित राहील?" },
        { label: "🕉️ गोकर्ण महारुद्राभिषेक", question: "श्री क्षेत्र गोकर्ण येथे कोणती पूजा किंवा रुद्राभिषेक करणे सर्वाधिक फलदायी ठरेल?" },
        { label: "🕊️ आध्यात्मिक साधना व शांती", question: "आयुष्याच्या या टप्प्यावर मनःशांतीसाठी कोणता नित्य जप व साधना करावी?" }
      ];
    case "kn":
    default:
      return [
        { label: "🌿 ಆರೋಗ್ಯ & ದೀರ್ಘಾಯುಷ್ಯ", question: "ಆರೋಗ್ಯ ಚೇತರಿಕೆ, ದೀರ್ಘಾಯುಷ್ಯ ಮತ್ತು ದೈಹಿಕ ಬಲಕ್ಕೆ ಶಾಸ್ತ್ರೋಕ್ತ ಮಾರ್ಗದರ್ಶನವೇನು?" },
        { label: "🏡 ಮಕ್ಕಳು & ವಂಶ ಯೋಗಕ್ಷೇಮ", question: "ನನ್ನ ಮಕ್ಕಳು, ಮೊಮ್ಮಕ್ಕಳ ಭವಿಷ್ಯ ಹಾಗೂ ಕುಟುಂಬ ಐಕ್ಯತೆ ಹೇಗೆ ಬೆಳಗಲಿದೆ?" },
        { label: "🕉️ ಗೋಕರ್ಣ ಮಹಾರುದ್ರಾಭಿಷೇಕ", question: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದಲ್ಲಿ ಯಾವ ಶಾಂತಿ ಪೂಜೆ ಅಥವಾ ರುದ್ರಾಭಿಷೇಕ ಶಾಂತಿ-ರಕ್ಷಣೆ ನೀಡಲಿದೆ?" },
        { label: "🕊️ ಆಧ್ಯಾತ್ಮಿಕ ಸಾಧನೆ & ಶಾಂತಿ", question: "ಜೀವನದ ಈ ಹಂತದಲ್ಲಿ ಪರಮ ಮನಃಶಾಂತಿಗೆ ಯಾವ ನಿತ್ಯ ಜಪ ಮತ್ತು ಧ್ಯಾನ ಶ್ರೇಷ್ಠ?" }
      ];
  }
}

/**
 * Returns authentic, 10-bracket age & gender adaptive Quick Suggestion FAQ Chips
 * including Lucky Gemstone and Lucky Color/Number chips
 * fully localized across all 7 supported languages without English token leakage
 */
export function getLocalizedQuickFaqChips(
  lang: ConsultationLanguage,
  ageYears: number,
  gender?: ConsultationGender
): QuickFaqChip[] {
  const base = getAgeSpecificChips(lang, ageYears, gender);

  const universalMap: Record<ConsultationLanguage, QuickFaqChip[]> = {
    en: [
      { label: "💎 Lucky Gemstone", question: "Which lucky gemstone is most auspicious for my birth chart and Lagna? What is the method of wearing?" },
      { label: "🎨 Lucky Color & Number", question: "What are the most auspicious colors and lucky numbers for my horoscope?" }
    ],
    hi: [
      { label: "💎 भाग्यशाली रत्न", question: "मेरी जन्म कुंडली के अनुसार कौन सा भाग्यशाली रत्न धारण करना श्रेष्ठ है? धारण करने की सही विधि क्या है?" },
      { label: "🎨 शुभ रंग एवं अंक", question: "मेरी कुंडली और लग्न के अनुसार मेरा शुभ रंग और भाग्यशाली अंक कौन सा है?" }
    ],
    te: [
      { label: "💎 అదృష్ట రత్నం", question: "నా జన్మ లగ్నానికి ఏ అదృష్ట రత్నం ధరించడం శ్రేయస్కరం? ధరించే పద్ధతి ఏమిటి?" },
      { label: "🎨 అదృష్ట రంగు & సంఖ్య", question: "నా జాతకానికి శుభం కలిగించే అదృష్ట రంగు మరియు అదృష్ట సంఖ్య ఏది?" }
    ],
    ta: [
      { label: "💎 அதிர்ஷ்ட ரத்தினம்", question: "என் லக்னத்திற்கு எந்த அதிர்ஷ்ட ரத்தினம் அணிய வேண்டும்? அணியும் சாஸ்திர முறை என்ன?" },
      { label: "🎨 அதிர்ஷ்ட நிறம் & எண்", question: "என் ஜாதகப்படி எனக்கு அதிர்ஷ்டம் தரும் நிறம் மற்றும் அதிர்ஷ்ட எண் எது?" }
    ],
    ml: [
      { label: "💎 ഭാഗ്യ രത്നം", question: "എന്റെ ജന്മ ലഗ്നത്തിന് ഏറ്റവും അനുയോജ്യമായ ഭാഗ്യരത്നം ഏതാണ്? ധരിക്കേണ്ട രീതി എങ്ങനെ?" },
      { label: "🎨 ഭാഗ്യ നിറവും സംഖ്യയും", question: "എന്റെ ജാതകപ്രകാരം എനിക്ക് ഭാഗ്യം നൽകുന്ന നിറവും ഭാഗ്യ സംഖ്യയും ഏതാണ്?" }
    ],
    mr: [
      { label: "💎 भाग्यवान रत्न", question: "माझ्या जन्म कुंडलीनुसार कोणते भाग्यवान रत्न परिधान करावे? रत्न घालण्याची शास्त्रोक्त पद्धत कोणती?" },
      { label: "🎨 शुभ रंग व अंक", question: "माझ्या पत्रिकेनुसार माझा शुभ रंग आणि भाग्यवान अंक कोणता आहे?" }
    ],
    kn: [
      { label: "💎 ಅದೃಷ್ಟ ರತ್ನ & ಧಾರಣೆ", question: "ನನ್ನ ಜನ್ಮ ಲಗ್ನಕ್ಕೆ ಯಾವ ಅದೃಷ್ಟ ರತ್ನ ಧರಿಸುವುದು ಶ್ರೇಷ್ಠ? ಧಾರಣೆಯ ನಿಯಮವೇನು?" },
      { label: "🎨 ಅದೃಷ್ಟ ಬಣ್ಣ & ಸಂಖ್ಯೆ", question: "ನನ್ನ ಜಾತಕಕ್ಕೆ ಶುಭ ತರುವ ಅದೃಷ್ಟ ಬಣ್ಣ ಮತ್ತು ಅದೃಷ್ಟ ಸಂಖ್ಯೆ ಯಾವುದು?" }
    ]
  };

  const universal = universalMap[lang] || universalMap.kn;
  return [...base, ...universal];
}

type FollowupDomainKey =
  | "SANTHANA"
  | "CAREER"
  | "MARRIAGE"
  | "FINANCE"
  | "EDUCATION"
  | "ABROAD"
  | "PROPERTY"
  | "LEGAL"
  | "HEALTH";

const FOLLOWUP_CHIPS_BY_DOMAIN: Record<FollowupDomainKey, Record<ConsultationLanguage, QuickFaqChip[]>> = {
  SANTHANA: {
    en: [
      { label: "🙏 Santhana Gopala sankalpa", question: "What is the Vedic prayer and Gokarna Santhana Gopala Sankalpa for progeny blessings?" },
      { label: "🪐 5th house Guru timing", question: "When does Jupiter transit strengthen my 5th house of children?" },
      { label: "💼 Family wealth & stability", question: "How will our family's financial stability and career progress alongside this?" }
    ],
    hi: [
      { label: "🙏 संतान गोपाल संकल्प", question: "संतान सुख के लिए कौन सा मंत्र एवं गोकर्ण संतान गोपाल संकल्प श्रेष्ठ है?" },
      { label: "🪐 पंचम भाव गुरु गोचर", question: "देवगुरु बृहस्पति के गोचर से पंचम भाव कब प्रबल होगा?" },
      { label: "💼 पारिवारिक आर्थिक स्थिरता", question: "आने वाले समय में परिवार की आर्थिक स्थिति और करियर कैसा रहेगा?" }
    ],
    te: [
      { label: "🙏 సంతాన గోపాల సంకల్పం", question: "సంతాన శుభయోగం కోసం ఏ మంత్రం మరియు గోకర్ణ సంతాన గోపాల సంకల్పం ఉత్తమం?" },
      { label: "🪐 పంచమ భావ గురు బలం", question: "గురు గ్రహ గోచారం వల్ల పంచమ భావం ఎప్పుడు బలపడుతుంది?" },
      { label: "💼 కుటుంబ ఆర్థిక స్థిరత్వం", question: "రాబోయే రోజుల్లో మా కుటుంబ ఆర్థిక స్థితి మరియు వృత్తి ఎలా ఉంటుంది?" }
    ],
    ta: [
      { label: "🙏 சந்தான கோபால சங்கல்பம்", question: "குழந்தை பாக்கியத்திற்கு எந்த மந்திரமும் கோகர்ண சந்தான கோபால சங்கல்பமும் சிறந்தது?" },
      { label: "🪐 5-ஆம் வீடு குரு பலம்", question: "குரு பெயர்ச்சியால் 5-ஆம் புத்திர ஸ்தானம் எப்போது வலுப்பெறும்?" },
      { label: "💼 குடும்ப பொருளாதார நிலை", question: "வரும் காலத்தில் எங்கள் குடும்ப பொருளாதாரம் மற்றும் தொழில் எப்படி இருக்கும்?" }
    ],
    ml: [
      { label: "🙏 സന്താന ഗോപാല സങ്കല്പം", question: "സന്താനലബ്ധിക്ക് ഏത് മന്ത്രവും ഗോകർണ്ണ സന്താന ഗോപാല സങ്കല്പവുമാണ് ഉത്തമം?" },
      { label: "🪐 അഞ്ചാം ഭാവത്തിലെ വ്യാഴബലം", question: "വ്യാഴത്തിന്റെ ഗോചരം കൊണ്ട് അഞ്ചാം ഭാവം എപ്പോൾ ശക്തമാകും?" },
      { label: "💼 കുടുംബ സാമ്പത്തിക സ്ഥിതി", question: "വരും കാലങ്ങളിൽ ഞങ്ങളുടെ കുടുംബ സാമ്പത്തിക സ്ഥിതി എങ്ങനെയായിരിക്കും?" }
    ],
    mr: [
      { label: "🙏 संतान गोपाल संकल्प", question: "संतान सौख्यासाठी कोणता मंत्र आणि गोकर्ण संतान गोपाल संकल्प उत्तम आहे?" },
      { label: "🪐 पंचम भावाचा गुरु योग", question: "देवगुरू बृहस्पतीच्या गोचरामुळे पंचम भाव केव्हा बलवान होईल?" },
      { label: "💼 कौटुंबिक आर्थिक प्रगती", question: "पुढील काळात कुटुंबाची आर्थिक स्थिती व करिअर कसे राहील?" }
    ],
    kn: [
      { label: "🙏 ಸಂತಾನ ಗೋಪಾಲ ಸಂಕಲ್ಪ", question: "ಸಂತಾನ ಯೋಗ ಸಿದ್ಧಿಗೆ ಯಾವ ಮಂತ್ರ ಹಾಗೂ ಗೋಕರ್ಣ ಸಂತಾನ ಗೋಪಾಲ ಸಂಕಲ್ಪ ಉತ್ತಮ?" },
      { label: "🪐 ಪಂಚಮ ಭಾವದ ಗುರು ಬಲ", question: "ಗುರು ಗ್ರಹ ಸಂಚಾರದಿಂದ ೫ನೇ ಸಂತಾನ ಸ್ಥಾನಕ್ಕೆ ಯಾವಾಗ ಬಲ ಬರುತ್ತದೆ?" },
      { label: "💼 ಕುಟುಂಬ ಆರ್ಥಿಕ ಪ್ರಗತಿ", question: "ಮುಂದಿನ ದಿನಗಳಲ್ಲಿ ನಮ್ಮ ಕುಟುಂಬದ ಆರ್ಥಿಕತೆ ಮತ್ತು ವೃತ್ತಿ ಹೇಗಿರಲಿದೆ?" }
    ]
  },
  CAREER: {
    en: [
      { label: "💼 Next promotion or switch?", question: "When does my next job switch, promotion, or role breakthrough open up?" },
      { label: "🧘 Relief from office politics", question: "What Vedic discipline and prayer brings workplace peace and authority?" },
      { label: "💰 Income & savings trend", question: "How will salary, business cashflow, and savings look over the next 12 months?" }
    ],
    hi: [
      { label: "💼 नई नौकरी या पदोन्नति कब?", question: "मुझे नई नौकरी या करियर में पदोन्नति का शुभ अवसर कब मिलेगा?" },
      { label: "🧘 कार्यक्षेत्र शांति के उपाय", question: "कार्यक्षेत्र में मानसिक शांति और सम्मान के लिए क्या उपाय करें?" },
      { label: "💰 आय और बचत की स्थिति", question: "आने वाले महीनों में आमदनी और आर्थिक स्थिरता कैसी रहेगी?" }
    ],
    te: [
      { label: "💼 కొత్త ఉద్యోగం లేదా పదోన్నతి?", question: "నాకు కొత్త ఉద్యోగం లేదా కెరీర్ పదోన్నతి ఎప్పుడు లభిస్తుంది?" },
      { label: "🧘 ఉద్యోగంలో ప్రశాంతత", question: "పని ప్రదేశంలో ఒత్తిడి తగ్గి గౌరవం పెరగడానికి ఏ నిత్య ప్రార్థన చేయాలి?" },
      { label: "💰 ఆదాయం & పొదుపు స్థితి", question: "వచ్చే నెలల్లో నా ఆదాయం మరియు ఆర్థిక నిలకడ ఎలా ఉంటుంది?" }
    ],
    ta: [
      { label: "💼 புதிய வேலை அல்லது பதவி உயர்வு?", question: "எனக்கு புதிய வேலை மாற்றம் அல்லது பதவி உயர்வு எப்போது கிடைக்கும்?" },
      { label: "🧘 பணி இடத்தில் அமைதி", question: "வேலை இடத்தில் மன அமைதி மற்றும் அங்கீகாரம் பெற என்ன பரிகாரம் செய்ய வேண்டும்?" },
      { label: "💰 வருமானம் & சேமிப்பு நிலை", question: "அடுத்த சில மாதங்களில் வருமான வளர்ச்சி மற்றும் சேமிப்பு எப்படி இருக்கும்?" }
    ],
    ml: [
      { label: "💼 പുതിയ ജോലി അല്ലെങ്കിൽ പ്രമോഷൻ?", question: "എനിക്ക് പുതിയ ജോലിയോ ഉദ്യോഗക്കയറ്റമോ എപ്പോൾ ലഭിക്കും?" },
      { label: "🧘 ജോലിസ്ഥലത്ത് സമാധാനം", question: "തൊഴിൽ രംഗത്തെ സമ്മർദ്ദം മാറി സമാധാനം ലഭിക്കാൻ ഏത് പ്രാർത്ഥനയാണ് നല്ലത്?" },
      { label: "💰 വരുമാനവും സമ്പാദ്യവും", question: "വരും മാസങ്ങളിൽ വരുമാനവും സാമ്പത്തിക ഭദ്രതയും എങ്ങനെയായിരിക്കും?" }
    ],
    mr: [
      { label: "💼 नवीन नोकरी किंवा पदोन्नती?", question: "मला नवीन नोकरी किंवा करिअरमध्ये बढती केव्हा मिळेल?" },
      { label: "🧘 कामाच्या ठिकाणी शांती", question: "नोकरीत प्रगती आणि मनःशांतीसाठी कोणता नित्य उपाय करावा?" },
      { label: "💰 उत्पन्न व आर्थिक स्थैर्य", question: "पुढील काही महिन्यांत उत्पन्न व बचत स्थिती कशी राहील?" }
    ],
    kn: [
      { label: "💼 ಹೊಸ ಕೆಲಸ ಅಥವಾ ಬಡ್ತಿ ಯಾವಾಗ?", question: "ನನಗೆ ಹೊಸ ಉದ್ಯೋಗ ಬದಲಾವಣೆ ಅಥವಾ ಬಡ್ತಿಯ ಶುಭ ಕಾಲ ಯಾವಾಗ ಕೂಡಿಬರುತ್ತದೆ?" },
      { label: "🧘 ಕೆಲಸದ ನೆಮ್ಮದಿಗೆ ಪರಿಹಾರ", question: "ಉದ್ಯೋಗ ಕ್ಷೇತ್ರದಲ್ಲಿ ಕಿರಿಕಿರಿ ತಪ್ಪಿ ನೆಮ್ಮದಿ-ಗೌರವ ಸಿಗಲು ಯಾವ ಪ್ರಾರ್ಥನೆ ಮಾಡಬೇಕು?" },
      { label: "💰 ಆದಾಯ & ಉಳಿತಾಯ ಪ್ರಗತಿ", question: "ಮುಂದಿನ ತಿಂಗಳುಗಳಲ್ಲಿ ವರಮಾನ ಮತ್ತು ಆರ್ಥಿಕ ಸ್ಥಿರತೆ ಹೇಗಿರಲಿದೆ?" }
    ]
  },
  MARRIAGE: {
    en: [
      { label: "💍 Timing & partner nature", question: "What is the strongest planetary window for marriage, and what qualities mark the partner?" },
      { label: "🏡 Domestic peace after marriage", question: "How do the 7th house and Navamsa support long-term harmony and affection?" },
      { label: "💼 Career stability alongside", question: "How will career and finances balance alongside family commitments?" }
    ],
    hi: [
      { label: "💍 विवाह का शुभ समय व जीवनसाथी", question: "विवाह के लिए सबसे शुभ काल कौन सा है और जीवनसाथी का स्वभाव कैसा रहेगा?" },
      { label: "🏡 वैवाहिक सुख एवं तालमेल", question: "सप्तम भाव और नवांश के अनुसार दांपत्य जीवन में सुख-शांति कैसी रहेगी?" },
      { label: "💼 करियर व आर्थिक संतुलन", question: "परिवार के साथ करियर और आर्थिक स्थिरता कैसी रहेगी?" }
    ],
    te: [
      { label: "💍 వివాహ కాలం & భాగస్వామి", question: "వివాహానికి అత్యంత అనుకూల సమయం ఏది మరియు భాగస్వామి స్వభావం ఎలా ఉంటుంది?" },
      { label: "🏡 దాంపత్య సౌఖ్యం", question: "7వ భావం మరియు నవాంశ ప్రకారం వివాహ అనంతర జీవనం ఎలా ఉంటుంది?" },
      { label: "💼 కెరీర్ & ఆర్థిక బలం", question: "వివాహంతో పాటు ఉద్యోగ, ఆర్థిక పరిస్థితి ఎలా ఉంటుంది?" }
    ],
    ta: [
      { label: "💍 திருமண காலம் & துணை", question: "திருமணத்திற்கு மிகவும் உகந்த காலம் எது? வாழ்க்கைத் துணையின் இயல்பு எப்படி இருக்கும்?" },
      { label: "🏡 இல்லற அமைதி & ஒற்றுமை", question: "7-ஆம் வீடு மற்றும் நவாம்சப்படி திருமணத்திற்குப் பின் வாழ்க்கை எப்படி இருக்கும்?" },
      { label: "💼 தொழில் & பொருளாதார நிலை", question: "திருமணத்துடன் சேர்ந்து தொழில் மற்றும் நிதி நிலைமை எப்படி வளரும்?" }
    ],
    ml: [
      { label: "💍 വിവാഹ സമയവും പങ്കാളിയും", question: "വിവാഹത്തിന് ഏറ്റവും അനുകൂല സമയം എപ്പോഴാണ്? പങ്കാളിയുടെ സ്വഭാവം എങ്ങനെയായിരിക്കും?" },
      { label: "🏡 ദാമ്പത്യ സൗഖ്യം", question: "ഏഴാം ഭാവവും നവാംശകവും അനുസരിച്ച് വിവാഹശേഷമുള്ള ജീവിതം എങ്ങനെയായിരിക്കും?" },
      { label: "💼 കരിയറും സാമ്പത്തികവും", question: "വരും കാലങ്ങളിൽ ജോലിയും സാമ്പത്തിക ഭദ്രതയും എങ്ങനെയായിരിക്കും?" }
    ],
    mr: [
      { label: "💍 विवाहाचा काळ व जोडीदार", question: "विवाहासाठी सर्वात शुभ काळ कोणता व जोडीदाराचा स्वभाव कसा राहील?" },
      { label: "🏡 वैवाहिक सुख व सुसंवाद", question: "सप्तम भाव व नवमांशानुसार विवाहानंतरचे जीवन कसे राहील?" },
      { label: "💼 करिअर व आर्थिक स्थैर्य", question: "पुढील काळात माझी नोकरी व आर्थिक प्रगती कशी राहील?" }
    ],
    kn: [
      { label: "💍 ವಿವಾಹ ಶುಭ ಕಾಲ & ಸಂಗಾತಿ", question: "ವಿವಾಹಕ್ಕೆ ಅತ್ಯಂತ ಪ್ರಬಲ ಶುಭ ಕಾಲ ಯಾವುದು ಹಾಗೂ ಬಾಳಸಂಗಾತಿಯ ಸ್ವಭಾವ ಹೇಗಿರಲಿದೆ?" },
      { label: "🏡 ದಾಂಪತ್ಯ ಸೌಖ್ಯ & ಹೊಂದಾಣಿಕೆ", question: "೭ನೇ ಮನೆ ಮತ್ತು ನವಾಂಶದ ಪ್ರಕಾರ ವಿವಾಹದ ನಂತರದ ಜೀವನ ಹೇಗಿರಲಿದೆ?" },
      { label: "💼 ವೃತ್ತಿ & ಕುಟುಂಬ ಆರ್ಥಿಕತೆ", question: "ಮದುವೆಯ ಜೊತೆಗೆ ಉದ್ಯೋಗ ಮತ್ತು ಆರ್ಥಿಕ ಸ್ಥಿರತೆ ಹೇಗೆ ಸಾಗಲಿದೆ?" }
    ]
  },
  FINANCE: {
    en: [
      { label: "💰 Debt clearance timeline", question: "When does my Dasha open relief from EMIs, loans, and financial strain?" },
      { label: "📈 Safe vs risky investments", question: "Which investments suit my 2nd/11th houses cleanly, and what speculation should I avoid?" },
      { label: "🪔 Lakshmi-Narayana routine", question: "Which simple spiritual discipline attracts steady cashflow without wasteful spending?" }
    ],
    hi: [
      { label: "💰 कर्ज व ईएमआई मुक्ति समय", question: "कर्ज और आर्थिक दबाव से राहत मिलने का शुभ समय कब आ रहा है?" },
      { label: "📈 सुरक्षित निवेश बनाम जोखिम", question: "द्वितीय व एकादश भाव के अनुसार कैसा निवेश शुभ है और किससे बचना चाहिए?" },
      { label: "🪔 धन-स्थिरता का नित्य नियम", question: "अपव्यय रोककर स्थिर समृद्धि पाने हेतु कौन सा सरल उपाय श्रेष्ठ है?" }
    ],
    te: [
      { label: "💰 రుణ విముక్తి సమయం", question: "అప్పులు మరియు ఆర్థిక ఒత్తిడి నుండి ఎప్పుడు ఉపశమనం లభిస్తుంది?" },
      { label: "📈 సురక్షిత పెట్టుబడులు", question: "2వ, 11వ భావాల ప్రకారం ఎలాంటి పెట్టుబడి మంచిది మరియు దేనికి దూరంగా ఉండాలి?" },
      { label: "🪔 స్థిర ఆదాయానికి నియమం", question: "ఖర్చులు అదుపులో ఉండి సంపద నిలబడటానికి ఏ దైవారాధన ఉత్తమం?" }
    ],
    ta: [
      { label: "💰 கடன் சுமை தீரும் காலம்", question: "கடன் மற்றும் நிதி நெருக்கடியிலிருந்து எப்போது விடுதலை கிடைக்கும்?" },
      { label: "📈 பாதுகாப்பான முதலீடுகள்", question: "2, 11-ஆம் வீடுகளின்படி எந்த முதலீடு நலம்? எதைத் தவிர்க்க வேண்டும்?" },
      { label: "🪔 நிலையான செல்வத்திற்கான வழி", question: "விரயச் செலவு குறைந்து செல்வம் நிலைக்க எளிய வழிபாடு எது?" }
    ],
    ml: [
      { label: "💰 കടബാധ്യത മാറുന്ന സമയം", question: "കടങ്ങളിൽ നിന്നും സാമ്പത്തിക സമ്മർദ്ദത്തിൽ നിന്നും എപ്പോൾ ആശ്വാസം ലഭിക്കും?" },
      { label: "📈 സുരക്ഷിത നിക്ഷേപങ്ങൾ", question: "2, 11 ഭാവങ്ങൾ പ്രകാരം ഏത് നിക്ഷേപമാണ് സുരക്ഷിതം? എന്തിൽ നിന്ന് ഒഴിഞ്ഞുനിൽക്കണം?" },
      { label: "🪔 സ്ഥിരവരുമാനത്തിന് പ്രാർത്ഥന", question: "അനാവശ്യ ചെലവ് കുറഞ്ഞ് സാമ്പത്തിക ഭദ്രത ലഭിക്കാൻ ഏത് പ്രാർത്ഥനയാണ് നല്ലത്?" }
    ],
    mr: [
      { label: "💰 कर्जमुक्तीचा काळ", question: "कर्ज आणि आर्थिक ताणातून सुटका होण्याचा शुभ काळ केव्हा येईल?" },
      { label: "📈 सुरक्षित गुंतवणूक निर्णय", question: "धन व लाभ भावानुसार कोणती गुंतवणूक सुरक्षित आहे आणि कोणती जोखीम टाळावी?" },
      { label: "🪔 लक्ष्मी स्थैर्याचा उपाय", question: "अनावश्यक खर्च थांबून स्थिर धनलाभ होण्यासाठी कोणता साधा उपाय करावा?" }
    ],
    kn: [
      { label: "💰 ಸಾಲ ತೀರುವ ಶುಭ ಕಾಲ", question: "ಸಾಲ ಮತ್ತು ಹಣಕಾಸಿನ ಒತ್ತಡದಿಂದ ಮುಕ್ತಿ ಸಿಗುವ ಸಮಯ ಯಾವಾಗ ಆರಂಭವಾಗುತ್ತದೆ?" },
      { label: "📈 ಸುರಕ್ಷಿತ ಹೂಡಿಕೆ & ಎಚ್ಚರಿಕೆ", question: "೨ ಮತ್ತು ೧೧ನೇ ಮನೆಯ ಪ್ರಕಾರ ಯಾವ ಹೂಡಿಕೆ ಶುಭ ಮತ್ತು ಯಾವುದರಿಂದ ದೂರವಿರಬೇಕು?" },
      { label: "🪔 ಆರ್ಥಿಕ ಸ್ಥಿರತೆಯ ನಿತ್ಯ ಕ್ರಮ", question: "ದುಂದುವೆಚ್ಚ ತಪ್ಪಿ ಸ್ಥಿರ ಧನಾಗಮನವಾಗಲು ಯಾವ ಸರಳ ದೈವಿಕ ಪದ್ಧತಿ ಶ್ರೇಷ್ಠ?" }
    ]
  },
  EDUCATION: {
    en: [
      { label: "📚 Exam & concentration boost", question: "How do Budha and Guru support memory, clarity, and exam performance?" },
      { label: "🎯 Best academic specialization", question: "Which subject stream or technical/creative domain matches this chart best?" },
      { label: "🧘 Overcoming study anxiety", question: "What daily habit calms overthinking before results and interviews?" }
    ],
    hi: [
      { label: "📚 परीक्षा एवं स्मरण शक्ति", question: "बुध और गुरु के अनुसार परीक्षा प्रदर्शन और एकाग्रता कैसे बढ़ेगी?" },
      { label: "🎯 उपयुक्त शैक्षणिक क्षेत्र", question: "कुंडली के अनुसार कौन सा विषय या तकनीकी क्षेत्र सबसे सफल रहेगा?" },
      { label: "🧘 अध्ययन तनाव से राहत", question: "परीक्षा से पहले घबराहट शांत करने के लिए कौन सा नित्य नियम उत्तम है?" }
    ],
    te: [
      { label: "📚 పరీక్షలు & జ్ఞాపకశక్తి", question: "బుధ, గురు గ్రహాల బలంతో పరీక్షల ఫలితాలు మరియు ఏకాగ్రత ఎలా పెరుగుతాయి?" },
      { label: "🎯 సరైన విద్యారంగం", question: "జాతకం ప్రకారం ఏ విద్యాశాఖ లేదా సాంకేతిక రంగం ఎక్కువ విజయాన్ని ఇస్తుంది?" },
      { label: "🧘 పరీక్షల భయం నివారణ", question: "పరీక్షలకు ముందు ఆందోళన తగ్గించుకోవడానికి ఎలాంటి నియమం పాటించాలి?" }
    ],
    ta: [
      { label: "📚 தேர்வு & நினைவாற்றல்", question: "புதன், குரு பலத்தால் தேர்வு வெற்றியும் நினைவாற்றலும் எப்படி உயரும்?" },
      { label: "🎯 சிறந்த கல்வித் துறை", question: "ஜாதகப்படி எந்த பாடப்பிரிவு அல்லது தொழில்நுட்பத் துறை மிகுந்த வெற்றி தரும்?" },
      { label: "🧘 தேர்வு பதற்றம் தீர", question: "தேர்வுக்கு முன் மனப் பதற்றத்தைக் குறைக்க என்ன பழக்கம் சிறந்தது?" }
    ],
    ml: [
      { label: "📚 പരീക്ഷാ വിജയവും ഓർമ്മശക്തിയും", question: "ബുധനും വ്യാഴവും പരീക്ഷാ വിജയത്തിനും ഏകാഗ്രതയ്ക്കും എങ്ങനെ സഹായിക്കും?" },
      { label: "🎯 അനുയോജ്യ പഠനശാഖ", question: "ജാതകപ്രകാരം ഏത് വിഷയമോ തൊഴിലധിഷ്ഠിത പഠനമോ ആണ് ഏറ്റവും വിജയകരം?" },
      { label: "🧘 പരീക്ഷാ ഭയം മാറ്റാൻ", question: "പരീക്ഷയ്ക്ക് മുമ്പുള്ള ആശങ്ക കുറയ്ക്കാൻ ഏത് ദിനചര്യയാണ് നല്ലത്?" }
    ],
    mr: [
      { label: "📚 परीक्षा यश व स्मरणशक्ती", question: "बुध आणि गुरू बळामुळे परीक्षेतील यश व एकाग्रता कशी वाढेल?" },
      { label: "🎯 योग्य अभ्यास शाखा", question: "पत्रिकेनुसार कोणती शैक्षणिक शाखा किंवा तांत्रिक क्षेत्र सर्वाधिक यश देईल?" },
      { label: "🧘 अभ्यासाचा ताण कमी करणे", question: "परीक्षेपूर्वी मनाची भीती शांत करण्यासाठी कोणता नित्य नियम उत्तम आहे?" }
    ],
    kn: [
      { label: "📚 ಪರೀಕ್ಷಾ ಯಶಸ್ಸು & ಸ್ಮರಣೆ", question: "ಬುಧ ಮತ್ತು ಗುರು ಬಲದಿಂದ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಜಯ ಹಾಗೂ ಏಕಾಗ್ರತೆ ಹೇಗೆ ಹೆಚ್ಚಲಿದೆ?" },
      { label: "🎯 ಶ್ರೇಷ್ಠ ವಿದ್ಯಾಭ್ಯಾಸ ಕ್ಷೇತ್ರ", question: "ಜಾತಕದ ಪ್ರಕಾರ ಯಾವ ಶೈಕ್ಷಣಿಕ ವಿಭಾಗ ಅಥವಾ ತಾಂತ್ರಿಕ ಕ್ಷೇತ್ರ ಹೆಚ್ಚು ಯಶಸ್ಸು ತರುತ್ತದೆ?" },
      { label: "🧘 ಪರೀಕ್ಷಾ ಆತಂಕ ನಿವಾರಣೆ", question: "ಪರೀಕ್ಷೆ ಮತ್ತು ಸಂದರ್ಶನಕ್ಕೂ ಮುನ್ನ ಆತಂಕ ತಗ್ಗಿಸುವ ನಿತ್ಯ ಕ್ರಮವೇನು?" }
    ]
  },
  ABROAD: {
    en: [
      { label: "✈️ Visa & travel window", question: "When do my 9th and 12th houses indicate travel, visa approval, or overseas work?" },
      { label: "🏠 Settlement vs return home", question: "Does my 4th house show permanent overseas settlement or long work stints before returning?" },
      { label: "💼 Career wealth abroad vs India", question: "Where will my prosperity and peace of mind grow stronger—abroad or Swadesha?" }
    ],
    hi: [
      { label: "✈️ वीजा एवं विदेश यात्रा योग", question: "नवम व द्वादश भाव के अनुसार विदेश यात्रा या वीजा स्वीकृति का समय कब है?" },
      { label: "🏠 स्थायी निवास या स्वदेश वापसी", question: "क्या कुंडली में विदेश में स्थायी बसावट है या कार्य के बाद स्वदेश वापसी?" },
      { label: "💼 विदेश बनाम स्वदेश समृद्धि", question: "मेरी उन्नति और मानसिक शांति स्वदेश में अधिक होगी या विदेश में?" }
    ],
    te: [
      { label: "✈️ వీసా & విదేశీ ప్రయాణం", question: "9వ, 12వ భావాల ప్రకారం విదేశీ ప్రయాణం లేదా వీసా ఆమోదం ఎప్పుడు కలుగుతుంది?" },
      { label: "🏠 శాశ్వత నివాసమా లేక స్వదేశమా?", question: "విదేశాల్లో స్థిరపడటం మంచిదా లేక కొంతకాలం పని తర్వాత స్వదేశానికి రావడమా?" },
      { label: "💼 ఆర్థిక వృద్ధి ఎక్కడ?", question: "నాకు మనశ్శాంతి మరియు సంపద విదేశంలో బాగుంటాయా లేక స్వదేశంలోనా?" }
    ],
    ta: [
      { label: "✈️ விசா & வெளிநாட்டு பயணம்", question: "9 மற்றும் 12-ஆம் வீடுகளின்படி வெளிநாட்டு பயணம் அல்லது விசா அனுமதி எப்போது கிடைக்கும்?" },
      { label: "🏠 நிரந்தர குடியேற்றமா, தாயகம் திரும்புமா?", question: "வெளிநாட்டில் நிரந்தரமாகத் தங்குவதா அல்லது பணிக்குப் பின் தாயகம் திரும்புவதா?" },
      { label: "💼 எங்கு செல்வமும் அமைதியும் வளரும்?", question: "எனது பொருளாதார வளர்ச்சியும் மன அமைதியும் வெளிநாட்டிலா, தாயகத்திலா?" }
    ],
    ml: [
      { label: "✈️ വിസ & വിദേശ യാത്രാ യോഗം", question: "9, 12 ഭാവങ്ങൾ പ്രകാരം വിദേശയാത്രയ്ക്കും വിസയ്ക്കും അനുകൂല സമയം എപ്പോഴാണ്?" },
      { label: "🏠 സ്ഥിരതാമസമോ നാട്ടിലേക്ക് മടക്കമോ?", question: "വിദേശത്ത് സ്ഥിരതാമസമാണോ അതോ കുറച്ചുകാലം കഴിഞ്ഞ് നാട്ടിലേക്ക് മടങ്ങുന്നതാണോ ഉചിതം?" },
      { label: "💼 നാട്ടിലോ വിദേശത്തോ കൂടുതൽ അഭിവൃദ്ധി?", question: "സമ്പത്തും മനശ്ശാന്തിയും എവിടെയാണ് കൂടുതൽ ശക്തിപ്പെടുക?" }
    ],
    mr: [
      { label: "✈️ व्हिसा व परदेश प्रवास योग", question: "नवम व द्वादश भावानुसार परदेश प्रवास किंवा व्हिसा मंजुरीचा काळ केव्हा आहे?" },
      { label: "🏠 परदेशात स्थैर्य की स्वदेश परत?", question: "पत्रिकेत परदेशात कायमस्वरूपी वास्तव्य दिसते की कामानंतर मायदेशी परतणे?" },
      { label: "💼 प्रगती स्वदेशात की परदेशात?", question: "आर्थिक उत्कर्ष आणि मनःशांती परदेशात जास्त लाभेल की स्वदेशात?" }
    ],
    kn: [
      { label: "✈️ ವೀಸಾ & ವಿದೇಶ ಪ್ರಯಾಣ ಕಾಲ", question: "೯ ಮತ್ತು ೧೨ನೇ ಮನೆಯ ಪ್ರಕಾರ ವಿದೇಶ ಪ್ರಯಾಣ ಅಥವಾ ವೀಸಾ ಯಶಸ್ಸು ಯಾವಾಗ ಸಿಗಲಿದೆ?" },
      { label: "🏠 ಶಾಶ್ವತ ನೆಲೆಯೋ ಸ್ವದೇಶ ಮರಳುವಿಕೆಯೋ?", question: "ವಿದೇಶದಲ್ಲಿ ಶಾಶ್ವತ ನೆಲೆಸುವ ಯೋಗವಿದೆಯೇ ಅಥವಾ ಉದ್ಯೋಗದ ನಂತರ ಸ್ವದೇಶಕ್ಕೆ ಮರಳುವುದೇ?" },
      { label: "💼 ವಿದೇಶ vs ಸ್ವದೇಶ ಸಮೃದ್ಧಿ", question: "ನನಗೆ ಧನಾಗಮನ ಮತ್ತು ಮನಃಶಾಂತಿ ಸ್ವದೇಶದಲ್ಲಿ ಹೆಚ್ಚೇ ಅಥವಾ ವಿದೇಶದಲ್ಲಿ ಹೆಚ್ಚೇ?" }
    ]
  },
  PROPERTY: {
    en: [
      { label: "🏡 Best time to buy property", question: "When does my 4th house and Mars bless purchasing land, home, or vehicle cleanly?" },
      { label: "🔍 Avoiding disputed titles", question: "Are there any warning signs against litigation or rushed real-estate commitments right now?" },
      { label: "💰 Funding & EMI comfort", question: "How comfortably will property loans or construction expenses flow in this Dasha?" }
    ],
    hi: [
      { label: "🏡 भूमि-भवन खरीदने का शुभ समय", question: "चतुर्थ भाव व मंगल अनुसार मकान, जमीन या वाहन खरीदने का श्रेष्ठ समय कब है?" },
      { label: "🔍 विवादित संपत्ति से बचाव", question: "क्या किसी कानूनी अड़चन या जल्दबाजी के सौदे से सावधान रहने की आवश्यकता है?" },
      { label: "💰 ऋण व निर्माण खर्च की सहजता", question: "गृह ऋण और निर्माण कार्य इस दशा में कितनी सहजता से पूरे होंगे?" }
    ],
    te: [
      { label: "🏡 ఇల్లు లేదా భూమి కొనుగోలు సమయం", question: "4వ భావం మరియు కుజ బలంతో ఇల్లు, స్థలం లేదా వాహనం కొనే శుభ సమయం ఎప్పుడు?" },
      { label: "🔍 వివాదాస్పద ఆస్తుల జాగ్రత్త", question: "సరైన పత్రాలు లేని లేదా వివాద ఆస్తుల పట్ల ఏమైనా హెచ్చరిక ఉందా?" },
      { label: "💰 గృహ రుణం & నిర్మాణ వ్యయం", question: "ఈ దశలో నిర్మాణం లేదా రుణ చెల్లింపులు సాఫీగా సాగుతాయా?" }
    ],
    ta: [
      { label: "🏡 வீடு, நிலம் வாங்கும் சுப காலம்", question: "4-ஆம் வீடு மற்றும் செவ்வாய் பலத்தால் வீடு, நிலம் அல்லது வாகனம் வாங்கும் யோகம் எப்போது?" },
      { label: "🔍 வில்லங்க சொத்து எச்சரிக்கை", question: "சட்டச் சிக்கல் அல்லது அவசரச் சொத்து ஒப்பந்தங்களில் கவனமாக இருக்க வேண்டுமா?" },
      { label: "💰 கடன் & கட்டுமான வசதி", question: "வீட்டுக் கடன் மற்றும் கட்டுமானச் செலவுகள் இந்த தசையில் தடையின்றி நிறைவேறுமா?" }
    ],
    ml: [
      { label: "🏡 വീടും ഭൂമിയും വാങ്ങാനുള്ള സമയം", question: "നാലാം ഭാവവും ചൊവ്വയും അനുസരിച്ച് വീടോ ഭൂമിയോ വാഹനമോ വാങ്ങാൻ ഉചിതമായ സമയം എപ്പോൾ?" },
      { label: "🔍 തർക്ക ഭൂമിയിലുള്ള കരുതൽ", question: "നിയമപ്രശ്നങ്ങളോ തർക്കങ്ങളോ ഉള്ള ഇടപാടുകളിൽ ശ്രദ്ധിക്കേണ്ടതുണ്ടോ?" },
      { label: "💰 ഭവന വായ്പയും നിർമ്മാണവും", question: "ഭവന നിർമ്മാണവും വായ്പാ തിരിച്ചടവും ഈ ദശയിൽ എത്രത്തോളം സുഗമമായിരിക്കും?" }
    ],
    mr: [
      { label: "🏡 घर किंवा जमीन खरेदीचा योग", question: "चतुर्थ भाव व मंगळ बळानुसार घर, जमीन किंवा वाहन खरेदीची शुभ वेळ केव्हा?" },
      { label: "🔍 वादग्रस्त मालमत्तेपासून सावधगिरी", question: "कोणत्याही कायदेशीर अडचणी किंवा घाईच्या व्यवहारापासून सावध राहावे का?" },
      { label: "💰 कर्ज व बांधकाम सुलभता", question: "या दशेमध्ये गृहकर्ज आणि बांधकाम खर्च सहज पूर्ण होतील का?" }
    ],
    kn: [
      { label: "🏡 ಮನೆ-ಭೂಮಿ ಖರೀದಿ ಶುಭ ಕಾಲ", question: "೪ನೇ ಮನೆ ಹಾಗೂ ಕುಜ ಬಲದಿಂದ ಮನೆ, ನಿವೇಶನ ಅಥವಾ ವಾಹನ ಖರೀದಿಸುವ ಯೋಗ ಯಾವಾಗ?" },
      { label: "🔍 ವಿವಾದಿತ ಆಸ್ತಿ ಎಚ್ಚರಿಕೆ", question: "ವಿವಾದ ಅಥವಾ ಕಾನೂನು ತೊಡಕು ಇರುವ ಆಸ್ತಿ ವ್ಯವಹಾರಗಳ ಬಗ್ಗೆ ಎಚ್ಚರಿಕೆ ಅಗತ್ಯವಿದೆಯೇ?" },
      { label: "💰 ಗೃಹ ಸಾಲ & ನಿರ್ಮಾಣ ಸುಗಮತೆ", question: "ಈ ದಶೆಯಲ್ಲಿ ಮನೆ ನಿರ್ಮಾಣ ಮತ್ತು ಸಾಲದ ಕಂತುಗಳು ಸರಾಗವಾಗಿ ನಡೆಯಲಿವೆಯೇ?" }
    ]
  },
  LEGAL: {
    en: [
      { label: "⚖️ Case resolution & victory timing", question: "What do the 6th and 11th houses indicate for resolving disputes or court delays?" },
      { label: "🤝 Settlement vs prolonged trial", question: "Does the chart favor an honorable out-of-court compromise or persistent legal stand?" },
      { label: "🛡️ Mental strength & protection", question: "Which Vedic prayer calms fear and keeps judgment clear during legal strain?" }
    ],
    hi: [
      { label: "⚖️ विवाद व केस समाधान समय", question: "षष्ठ व एकादश भाव के अनुसार कोर्ट केस या विवाद का समाधान कब तक होगा?" },
      { label: "🤝 समझौता या कानूनी संघर्ष", question: "आपसी समझौता अधिक शुभ रहेगा या धैर्यपूर्वक कानूनी पक्ष रखना?" },
      { label: "🛡️ मानसिक धैर्य व रक्षा उपाय", question: "विवाद के समय मन शांत रखने और न्याय की रक्षा के लिए कौन सा उपाय श्रेष्ठ है?" }
    ],
    te: [
      { label: "⚖️ కేసు పరిష్కారం & విజయ సమయం", question: "6వ, 11వ భావాల ప్రకారం కోర్టు కేసులు లేదా వివాదాలు ఎప్పుడు పరిష్కారమవుతాయి?" },
      { label: "🤝 రాజీ మంచిదా లేక న్యాయ పోరాటమా?", question: "గౌరవప్రదమైన రాజీ మార్గం శ్రేయస్కరమా లేక చట్టపరంగా కొనసాగడమా?" },
      { label: "🛡️ మానసిక ధైర్యం & రక్షణ", question: "న్యాయపరమైన ఒత్తిడిలో మనసు స్థిరంగా ఉండటానికి ఏ పరిహారం చేయాలి?" }
    ],
    ta: [
      { label: "⚖️ வழக்கு தீர்வு & வெற்றி காலம்", question: "6, 11-ஆம் வீடுகளின்படி வழக்கு அல்லது சட்டச் சிக்கல் எப்போது முடிவுக்கு வரும்?" },
      { label: "🤝 சமரசமா, சட்டப் போராட்டமா?", question: "சமரசப் பேச்சுவார்த்தை நல்லதா அல்லது உறுதியாக வழக்கைத் தொடர்வதா?" },
      { label: "🛡️ மன உறுதி & பாதுகாப்பு", question: "சட்ட அழுத்தக் காலத்தில் தெளிவான சிந்தனைக்கு என்ன வழிபாடு உதவும்?" }
    ],
    ml: [
      { label: "⚖️ കേസ് പരിഹാരവും വിജയ സമയവും", question: "6, 11 ഭാവങ്ങൾ പ്രകാരം നിയമതർക്കങ്ങളോ കേസുകളോ എപ്പോൾ തീർപ്പാകും?" },
      { label: "🤝 ഒത്തുതീർപ്പോ നിയമ പോരാട്ടമോ?", question: "മാന്യമായ ഒത്തുതീർപ്പാണോ അതോ നിയമപരമായി മുന്നോട്ടു പോകുന്നതാണോ നല്ലത്?" },
      { label: "🛡️ മനക്കരുത്തിനുള്ള പ്രാർത്ഥന", question: "നിയമപ്രശ്നങ്ങളിൽ മനസ്സ് പതറാതെ നിൽക്കാൻ ഏത് പ്രാർത്ഥനയാണ് നല്ലത്?" }
    ],
    mr: [
      { label: "⚖️ वाद व खटला सुटण्याचा काळ", question: "षष्ठ व लाभ भावानुसार न्यायालयीन वाद किंवा तंटा केव्हा सुटेल?" },
      { label: "🤝 सामंजस्य की कायदेशीर लढा?", question: "सन्मानपूर्वक तडजोड करणे योग्य राहील की कायदेशीर लढा सुरू ठेवणे?" },
      { label: "🛡️ मानसिक बळ व संरक्षणाचा उपाय", question: "वादकाळात मन शांत आणि निर्णय स्पष्ट ठेवण्यासाठी कोणता उपाय करावा?" }
    ],
    kn: [
      { label: "⚖️ ಕಾನೂನು ವಿವಾದ & ಜಯದ ಕಾಲ", question: "೬ ಮತ್ತು ೧೧ನೇ ಮನೆಯ ಪ್ರಕಾರ ಕೋರ್ಟ್ ಪ್ರಕರಣ ಅಥವಾ ವಿವಾದ ಯಾವಾಗ ತೀರ್ಮಾನವಾಗಲಿದೆ?" },
      { label: "🤝 ರಾಜಿ ಸಂಧಾನವೇ ಅಥವಾ ಕಾನೂನು ಹೋರಾಟವೇ?", question: "ಗೌರವಯುತ ರಾಜಿ ಉತ್ತಮವೇ ಅಥವಾ ನ್ಯಾಯಾಲಯದ ಹೋರಾಟ ಮುಂದುವರಿಸುವುದೇ?" },
      { label: "🛡️ ಮನೋಸ್ಥೈರ್ಯ & ರಕ್ಷಣೆ", question: "ವಿವಾದದ ಒತ್ತಡದಲ್ಲಿ ಮನಸ್ಸು ಶಾಂತವಾಗಿರಲು ಯಾವ ದೈವಿಕ ಪ್ರಾರ್ಥನೆ ಉತ್ತಮ?" }
    ]
  },
  HEALTH: {
    en: [
      { label: "🌿 Remedy for health & peace", question: "What sacred mantra and medical-aligned spiritual care support recovery and emotional peace?" },
      { label: "☀️ Daily prayer for vitality", question: "Which Ishta Devata prayer best restores inner steadiness and restful sleep?" },
      { label: "💼 Work & financial steadiness", question: "When will stress ease so career and finances feel lighter?" }
    ],
    hi: [
      { label: "🌿 स्वास्थ्य व मानसिक शांति उपाय", question: "शारीरिक ऊर्जा और मानसिक शांति के लिए कौन सा वैदिक मंत्र व उपाय उत्तम है?" },
      { label: "☀️ आत्मबल हेतु नित्य प्रार्थना", question: "आंतरिक धैर्य और अच्छी नींद के लिए किस इष्ट देवता की प्रार्थना श्रेष्ठ है?" },
      { label: "💼 कार्य व आर्थिक सहजता", question: "तनाव कम होकर कामकाज व आर्थिक स्थिति कब सहज होगी?" }
    ],
    te: [
      { label: "🌿 ఆరోగ్యం & ప్రశాంతత పరిహారం", question: "శారీరక బలం మరియు మానసిక ప్రశాంతత కోసం ఏ వైదిక పరిహారం ఉత్తమం?" },
      { label: "☀️ నిత్య ప్రార్థన ఏది?", question: "ఆత్మవిశ్వాసం మరియు ప్రశాంత నిద్ర కోసం ఏ ఇష్టదేవతను ప్రార్థించాలి?" },
      { label: "💼 వృత్తి & ఆర్థిక ఉపశమనం", question: "ఒత్తిడి తగ్గి వృత్తి మరియు ఆర్థిక పరిస్థితి ఎప్పుడు సాఫీగా మారుతుంది?" }
    ],
    ta: [
      { label: "🌿 ஆரோக்கியம் & மன அமைதி", question: "உடல் நலம் மற்றும் மன அமைதிக்கு எந்த சாஸ்திர பரிகாரம் செய்ய வேண்டும்?" },
      { label: "☀️ தினசரி வழிபாடு எது?", question: "மன வலிமைக்கும் நிம்மதியான உறக்கத்திற்கும் எந்த தெய்வத்தை வழிபட வேண்டும்?" },
      { label: "💼 தொழில் & நிதி நிவாரணம்", question: "மன அழுத்தம் நீங்கி தொழிலும் நிதியும் எப்போது சீராகும்?" }
    ],
    ml: [
      { label: "🌿 ആരോഗ്യത്തിനും സമാധാനത്തിനും", question: "ശാരീരിക ഉന്മേഷത്തിനും മാനസിക സമാധാനത്തിനും ഏത് പരിഹാരമാണ് നല്ലത്?" },
      { label: "☀️ ദിവസേനയുള്ള പ്രാർത്ഥന", question: "ആത്മധൈര്യത്തിനും നല്ല ഉറക്കത്തിനും ദിവസവും ഏത് പ്രാർത്ഥനയാണ് ഉത്തമം?" },
      { label: "💼 തൊഴിലും സാമ്പത്തിക ആശ്വാസവും", question: "സമ്മർദ്ദം മാറി ജോലിയും സാമ്പത്തിക സ്ഥിതിയും എപ്പോൾ മെച്ചപ്പെടും?" }
    ],
    mr: [
      { label: "🌿 आरोग्य व मनःशांती उपाय", question: "शारीरिक ऊर्जा आणि मानसिक शांतीसाठी कोणता वैदिक मंत्र व उपाय योग्य आहे?" },
      { label: "☀️ नित्य आध्यात्मिक प्रार्थना", question: "आत्मविश्वास व शांत झोपेसाठी दररोज कोणत्या इष्ट देवतेची प्रार्थना करावी?" },
      { label: "💼 काम व आर्थिक सुलभता", question: "ताण कमी होऊन कामकाज व आर्थिक स्थिती केव्हा सुलभ होईल?" }
    ],
    kn: [
      { label: "🌿 ಆರೋಗ್ಯ & ಮನಃಶಾಂತಿ ಪರಿಹಾರ", question: "ಆರೋಗ್ಯ ಚೇತರಿಕೆ ಮತ್ತು ಮಾನಸಿಕ ಶಾಂತಿಗೆ ಯಾವ ದೈವಿಕ ಪರಿಹಾರ ಉತ್ತಮ?" },
      { label: "☀️ ನಿತ್ಯ ಪ್ರಾರ್ಥನೆ & ನಿದ್ರೆ", question: "ಮನಸ್ಸಿನ ಧೈರ್ಯ ಮತ್ತು ಸುಖ ನಿದ್ರೆಗೆ ನಾನು ನಿತ್ಯ ಯಾವ ಮಂತ್ರ ಜಪಿಸಬೇಕು?" },
      { label: "💼 ಕೆಲಸ & ಆರ್ಥಿಕ ನೆಮ್ಮದಿ", question: "ಒತ್ತಡ ಕರಗಿ ಉದ್ಯೋಗ ಮತ್ತು ಆರ್ಥಿಕ ಸ್ಥಿತಿ ಯಾವಾಗ ಹಗುರಾಗಲಿದೆ?" }
    ]
  }
};

/**
 * Smart Contextual Follow-up Chips based on the devotee's most recently discussed topic,
 * expanded across all major consultation domains and filtered for age/gender appropriateness.
 */
export function getContextualFollowupChips(
  lastTopicCategory: string | undefined,
  lang: ConsultationLanguage,
  ageYears?: number,
  gender?: ConsultationGender
): QuickFaqChip[] {
  if (!lastTopicCategory) return [];

  const cat = lastTopicCategory.toUpperCase();
  const text = lastTopicCategory.toLowerCase();

  let domainKey: FollowupDomainKey | null = null;

  if (
    cat.includes("SANTHANA") ||
    cat.includes("PROGENY") ||
    /ಸಂತಾನ|ಮಗು|ಮಕ್ಕಳು|संतान|సంతాన|சந்தான|സന്താന|progeny|childbirth|pregnancy/i.test(text)
  ) {
    domainKey = "SANTHANA";
  } else if (
    cat.includes("LEGAL") ||
    cat.includes("COURT") ||
    /court|litigation|case|dispute|ಕೋರ್ಟ್|ನ್ಯಾಯ|ಕೇಸ್|विवाद|कोर्ट|కేసు|వ్యాజ్యం|வழக்கு|കേസ്|खटला|न्यायालय/i.test(text)
  ) {
    domainKey = "LEGAL";
  } else if (
    cat.includes("PROPERTY") ||
    cat.includes("ASSET") ||
    /property|land|house|real estate|vehicle|ಮನೆ|ಭೂಮಿ|ಆಸ್ತಿ|ನಿವೇಶನ|मकान|जमीन|संपत्ति|ఇల్లు|భూమి|వీடு|நிலம்|വീട്|ഭൂമി|घर|जमीन|मालमत्ता/i.test(text)
  ) {
    domainKey = "PROPERTY";
  } else if (
    cat.includes("ABROAD") ||
    cat.includes("FOREIGN") ||
    /abroad|visa|foreign|pr |green card|overseas|ವಿದೇಶ|ವೀಸಾ|विदेश|वीजा|విదేశీ|వీసా|வெளிநாடு|விசா|വിദേശ|വിസ|परदेश|व्हिसा/i.test(text)
  ) {
    domainKey = "ABROAD";
  } else if (
    cat.includes("EDUCATION") ||
    cat.includes("EXAM") ||
    /education|study|exam|degree|college|ವಿದ್ಯಾಭ್ಯಾಸ|ಪರೀಕ್ಷೆ|ಶಿಕ್ಷಣ|शिक्षा|परीक्षा|चదువు|పరీక్ష|கல்வி|தேர்வு|പഠനം|പരീക്ഷ|शिक्षण|परीक्षा/i.test(text)
  ) {
    domainKey = "EDUCATION";
  } else if (
    cat.includes("DEBT") ||
    cat.includes("FINANCE") ||
    /debt|loan|emi|money|wealth|invest|ಸಾಲ|ಹಣ|ಆರ್ಥಿಕ|कर्ज|धन|पैसा|రుణం|అప్పు|ఆర్థిక|கடன்|பணம்|കടം|പണം|कर्ज|पैसा/i.test(text)
  ) {
    domainKey = "FINANCE";
  } else if (
    cat.includes("CAREER") ||
    cat.includes("JOB") ||
    cat.includes("BUSINESS") ||
    cat.includes("GOVERNMENT_JOB") ||
    /ಉದ್ಯೋಗ|ಕೆಲಸ|ವ್ಯಾಪಾರ|ನೌಕರಿ|नौकरी|व्यापार|करियर|ఉద్యోగం|వ్యాపారం|வேலை|தொழில்|ജോലി|തൊഴിൽ|नोकरी|व्यवसाय/i.test(text)
  ) {
    domainKey = "CAREER";
  } else if (
    cat.includes("MARRIAGE") ||
    cat.includes("RELATIONSHIP") ||
    cat.includes("CELEBRITY") ||
    /ವಿವಾಹ|ಮದುವೆ|ಸಪ್ತಮ|ದಾಂಪತ್ಯ|विवाह|शादी|వివాహం|పెళ్లి|திருமணம்|വിവാഹം|लग्न/i.test(text)
  ) {
    domainKey = "MARRIAGE";
  } else if (
    cat.includes("HEALTH") ||
    cat.includes("EMOTIONAL") ||
    /ಆರೋಗ್ಯ|ಶಾಂತಿ|ನೆಮ್ಮದಿ|ಪರಿಹಾರ|स्वास्थ्य|शांति|ఆరోగ్యం|ஆரோக்கியம்|ആരോഗ്യം|आरोग्य/i.test(text)
  ) {
    domainKey = "HEALTH";
  }

  if (!domainKey) return [];

  // Age/Gender safety guardrails so minor or 50+ callers never receive out-of-stage suggestions
  const hasAge = typeof ageYears === "number" && Number.isFinite(ageYears) && ageYears >= 0;
  if (hasAge && ageYears! < 18 && (domainKey === "MARRIAGE" || domainKey === "SANTHANA")) {
    domainKey = "EDUCATION";
  }
  if (hasAge && ageYears! >= 48 && domainKey === "SANTHANA") {
    domainKey = "HEALTH";
  }

  let chips = [...(FOLLOWUP_CHIPS_BY_DOMAIN[domainKey][lang] || FOLLOWUP_CHIPS_BY_DOMAIN[domainKey].kn)];

  if (hasAge && ageYears! < 18) {
    chips = chips.filter(
      (c) =>
        !/marriage|partner|ವಿಹಾಹ|ವಿವಾಹ|ಮದುವೆ|विवाह|शादी|వివాహ|திருமண|വിവാഹ|लग्न|progeny|ಸಂತಾನ|संतान|సంతాన|சந்தான|സന്താന/i.test(
          `${c.label} ${c.question}`
        )
    );
    if (chips.length < 3) {
      const eduChips = FOLLOWUP_CHIPS_BY_DOMAIN.EDUCATION[lang] || FOLLOWUP_CHIPS_BY_DOMAIN.EDUCATION.kn;
      for (const ec of eduChips) {
        if (chips.length >= 3) break;
        if (!chips.some((c) => c.label === ec.label)) chips.push(ec);
      }
    }
  } else if (hasAge && ageYears! >= 48) {
    // Swap out first-marriage / fertility-oriented chip 3 from career/marriage if any
    if (domainKey === "MARRIAGE") {
      chips = FOLLOWUP_CHIPS_BY_DOMAIN.HEALTH[lang] || FOLLOWUP_CHIPS_BY_DOMAIN.HEALTH.kn;
    }
  }

  // Subtle gender phrasing polish for non-binary/unspecified or female/male relevance when asked
  if (gender === "female" || gender === "male") {
    return chips;
  }
  return chips;
}

