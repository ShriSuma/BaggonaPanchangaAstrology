/**
 * Baggona Panchanga - 20-Minute Timed Consultation Session Types
 * Supports 7 Languages: Kannada, English, Hindi, Telugu, Tamil, Malayalam, Marathi
 * Complete Vedic Precision Type Definitions, Devotee Question Logs, Reviews & Telemetry
 */

import { convertTextIfLanguageDiffers } from "../../utils/transliterator";

export type ConsultationLanguage = "kn" | "en" | "hi" | "te" | "ta" | "ml" | "mr";

export type ConsultationStatus = "pending" | "active" | "expired" | "deleted";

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

/**
 * Personalized Priest Welcome Greeting on starting the 20-Minute Consultation.
 * Greets the devotee by their actual name in the selected session language,
 * identifies Chief Priest Shreeram Pandit from Gokarna, confirms thorough analysis
 * of their birth chart/Lagna/Rashi, and warmly invites their first question.
 */
export function getInitialPriestGreeting(lang: ConsultationLanguage, devoteeName: string): string {
  let name = devoteeName && devoteeName.trim() ? devoteeName.trim() : "";
  if (name) {
    try {
      name = convertTextIfLanguageDiffers(name, lang) || name;
    } catch {
      // Keep name as is
    }
  } else {
    name = lang === "kn" ? "ಭಕ್ತರೇ" : lang === "hi" || lang === "mr" ? "भक्त" : lang === "te" ? "భక్తుడా" : lang === "ta" ? "பக்தரே" : "Devotee";
  }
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
    editChipTooltip: "ಕಳುಹಿಸುವ ಮೊದಲು ಪ್ರಶ್ನೆ ತಿದ್ದಿ"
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
    sendRecordedQuestionBtn: "➤ Send Question",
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
    editChipTooltip: "Edit question before sending"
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
    editChipTooltip: "भेजने से पहले प्रश्न संपादित करें"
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
    editChipTooltip: "పంపే ముందు ప్రశ్నను సవరించండి"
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
    editChipTooltip: "அனுப்பும் முன் கேள்வியைத் திருத்தவும்"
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
    editChipTooltip: "അയയ്ക്കുന്നതിന് മുമ്പ് ചോദ്യം തിരുത്തുക"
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
    editChipTooltip: "पाठवण्यापूर्वी प्रश्न संपादित करा"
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

export interface QuickFaqChip {
  label: string;
  question: string;
}

/**
 * Returns authentic, age-adaptive Quick Suggestion FAQ Chips
 * fully localized across all 7 supported languages without hardcoding
 */
function getAgeSpecificChips(
  lang: ConsultationLanguage,
  ageYears: number
): QuickFaqChip[] {
  const isMinor = ageYears < 18;

  if (isMinor) {
    switch (lang) {
      case "en":
        return [
          { label: "📚 Education & Focus", question: "How are my child's academic prospects, memory retention, and concentration?" },
          { label: "🛡️ Health & Protection", question: "What Vedic remedies protect the child's health and shield against evil eye?" },
          { label: "🌟 Talent & Future", question: "In which field will the child's natural talents and future shine best?" },
          { label: "🧘 Parenting Guidance", question: "How should parents nurture and handle the child's natural temperament?" }
        ];
      case "hi":
        return [
          { label: "📚 शिक्षा एवं एकाग्रता", question: "बच्चे की शिक्षा, स्मरण शक्ति और एकाग्रता बढ़ाने के लिए कुंडली अनुसार क्या करें?" },
          { label: "🛡️ बालारिष्ट एवं स्वास्थ्य", question: "बच्चे के स्वास्थ्य की रक्षा और नजर दोष निवारण हेतु क्या वैदिक उपाय हैं?" },
          { label: "🌟 प्रतिभा एवं भविष्य", question: "बच्चे की जन्मजात प्रतिभा किस क्षेत्र में सबसे अधिक चमकेगी?" },
          { label: "🧘 अभिभावक मार्गदर्शन", question: "माता-पिता को बच्चे के स्वभाव को सकारात्मक दिशा देने के लिए क्या करना चाहिए?" }
        ];
      case "te":
        return [
          { label: "📚 విద్యాభ్యాసం & ఏకాగ్రత", question: "పిల్లల విద్యాభ్యాసం, జ్ఞాపకశక్తి మరియు ఏకాగ్రత పెరగడానికి జాతకరీత్యా పరిహారాలేమిటి?" },
          { label: "🛡️ బాలారిష్ట & ఆరోగ్యం", question: "పిల్లల ఆరోగ్య రక్షణ మరియు దిష్టి దోష నివారణకు ఎలాంటి పూజలు చేయాలి?" },
          { label: "🌟 ప్రతిభ & భవిష్యత్తు", question: "పిల్లల సహజ ప్రతిభ ఏ రంగంలో అత్యున్నతంగా రాణిస్తుంది?" },
          { label: "🧘 తల్లిదండ్రుల మార్గదర్శకత్వం", question: "పిల్లల చంచల స్వభావాన్ని సరిదిద్దడానికి తల్లిదండ్రులు పాటించాల్సిన నియమాలేమిటి?" }
        ];
      case "ta":
        return [
          { label: "📚 கல்வி & கவனம்", question: "குழந்தையின் கல்வி, நினைவாற்றல் மற்றும் கவனத்தை அதிகரிக்க ஜாதகப்படி என்ன செய்ய வேண்டும்?" },
          { label: "🛡️ பாலாரிஷ்டம் & உடல்நலம்", question: "குழந்தையின் உடல்நலப் பாதுகாப்பு மற்றும் கண் திருஷ்டி நீங்க பரிகாரம் என்ன?" },
          { label: "🌟 திறமை & எதிர்காலம்", question: "குழந்தையின் இயற்கையான திறமை எந்த துறையில் சிறப்பாக மிளிரும்?" },
          { label: "🧘 பெற்றோர் வழிகாட்டல்", question: "குழந்தையின் பிடிவாத குணத்தை அன்புடன் நல்வழிப்படுத்த வழிகாட்டல் என்ன?" }
        ];
      case "ml":
        return [
          { label: "📚 വിദ്യാഭ്യാസം & ഏകാഗ്രത", question: "കുട്ടിയുടെ വിദ്യാഭ്യാസവും ഏകാഗ്രതയും വർദ്ധിപ്പിക്കാൻ ജാതകപ്രകാരം എന്ത് പരിഹാരമാണ് ചെയ്യേണ്ടത്?" },
          { label: "🛡️ ബാലാരിഷ്ടം & ആരോഗ്യം", question: "കുട്ടിയുടെ ആരോഗ്യ സംരക്ഷണത്തിനും കണ്ണേറ് ദോഷങ്ങൾക്കും ഉള്ള പരിഹാരം എന്താണ്?" },
          { label: "🌟 പ്രതിഭ & ഭാവി", question: "കുട്ടിയുടെ സ്വാഭാവിക കഴിവുകൾ ഏത് മേഖലയിലാണ് തിളങ്ങുക?" },
          { label: "🧘 രക്ഷാകർതൃ മാർഗ്ഗനിർദ്ദേശം", question: "കുട്ടിയുടെ വാശി മാറ്റി നല്ല ശീലങ്ങൾ വളർത്താൻ മാതാപിതാക്കൾ എന്താണ് ചെയ്യേണ്ടത്?" }
        ];
      case "mr":
        return [
          { label: "📚 शिक्षण व एकाग्रता", question: "मुलाचे शिक्षण, स्मरणशक्ती आणि एकाग्रता वाढवण्यासाठी कुंडलीनुसार काय उपाय करावेत?" },
          { label: "🛡️ बालारिष्ट व आरोग्य", question: "मुलाच्या आरोग्याचे रक्षण आणि दृष्ट दोष निवारणासाठी कोणते वैदिक उपाय आहेत?" },
          { label: "🌟 प्रतिभा व भविष्य", question: "मुलाची उपजत प्रतिभा कोणत्या क्षेत्रात सर्वात जास्त चमकेल?" },
          { label: "🧘 पालक मार्गदर्शन", question: "पालकांनी मुलाच्या हट्टी स्वभावाला प्रेमाने योग्य वळण कसे लावावे?" }
        ];
      case "kn":
      default:
        return [
          { label: "📚 ವಿದ್ಯಾಭ್ಯಾಸ & ಏಕಾಗ್ರತೆ", question: "ಮಗುವಿನ ವಿದ್ಯಾಭ್ಯಾಸ ಹಾಗೂ ಏಕಾಗ್ರತೆ ಹೆಚ್ಚಿಸಲು ಜಾತಕದ ಪ್ರಕಾರ ಏನು ಮಾಡಬೇಕು?" },
          { label: "🛡️ ಬಾಲಾರಿಷ್ಟ & ಆರೋಗ್ಯ", question: "ಮಗುವಿನ ಆರೋಗ್ಯ ರಕ್ಷಣೆ ಹಾಗೂ ದೃಷ್ಟಿ ದೋಷ ನಿವಾರಣೆಗೆ ಪರಿಹಾರವೇನು?" },
          { label: "🌟 ಪ್ರತಿಭೆ & ಉಜ್ವಲ ಭವಿಷ್ಯ", question: "ಮಗುವಿನ ಸಹಜ ಪ್ರತಿಭೆ ಯಾವ ಕ್ಷೇತ್ರದಲ್ಲಿ ಅತ್ಯಂತ ಉಜ್ವಲವಾಗಿ ಬೆಳಗಲಿದೆ?" },
          { label: "🧘 ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ", question: "ಮಗುವಿನ ಹಠ ಹಾಗೂ ಚಂಚಲ ಸ್ವಭಾವವನ್ನು ಪ್ರೀತಿಯಿಂದ ಸರಿಪಡಿಸುವುದು ಹೇಗೆ?" }
        ];
    }
  }

  if (ageYears <= 28) {
    switch (lang) {
      case "en":
        return [
          { label: "💍 Marriage Timing", question: "When is my marriage indicated? Will it be a love marriage or arranged?" },
          { label: "💼 Career & Growth", question: "How is my career progression and financial stability in the coming months?" },
          { label: "⚡ Vitality & Confidence", question: "What Ayurvedic and Vedic guidance restores vitality, stamina, and inner confidence?" },
          { label: "🕉️ Gokarna Parihara", question: "Which sacred pooja or parihara at Gokarna is recommended for my current Dasha?" }
        ];
      case "hi":
        return [
          { label: "💍 विवाह योग एवं समय", question: "मेरा विवाह कब होगा? क्या यह प्रेम विवाह होगा या अरेंज्ड विवाह?" },
          { label: "💼 आजीविका एवं नौकरी", question: "आने वाले महीनों में मेरा करियर, नौकरी में तरक्की और आर्थिक स्थिति कैसी रहेगी?" },
          { label: "⚡ ऊर्जा एवं आत्मविश्वास", question: "शारीरिक स्फूर्ति, आंतरिक आत्मविश्वास और मानसिक शांति के लिए क्या वैदिक उपाय हैं?" },
          { label: "🕉️ गोकर्ण दोष परिहार", question: "वर्तमान दशा अनुसार श्री क्षेत्र गोकर्ण में कौन सी शांति पूजा कराना श्रेष्ठ है?" }
        ];
      case "te":
        return [
          { label: "💍 వివాహ సమయం & యోగం", question: "నా వివాహం ఎప్పుడు అవుతుంది? ప్రేమ వివాహమా లేక పెద్దలు కుదిర్చిన వివాహమా?" },
          { label: "💼 ఉద్యోగం & ఎదుగుదల", question: "వచ్చే నెలల్లో నా కెరీర్, ఉద్యోగ పురోగతి మరియు ఆర్థిక పరిస్థితి ఎలా ఉండబోతోంది?" },
          { label: "⚡ తేజస్సు & ఆత్మవిశ్వాసం", question: "శారీరక బలం, మానసిక ఉత్సాహం మరియు ఆత్మవిశ్వాసం పెంచుకోవడానికి పరిహారమేమిటి?" },
          { label: "🕉️ గోకర్ణ దోష పరిహారం", question: "ప్రస్తుత దశా ప్రకారం గోకర్ణంలో ఏ శాంతి పూజ చేయించడం మంచిది?" }
        ];
      case "ta":
        return [
          { label: "💍 திருமண காலம்", question: "எனக்கு திருமணம் எப்போது நடைபெறும்? காதல் திருமணமா அல்லது பெற்றோர் பார்த்த திருமணமா?" },
          { label: "💼 வேலை & தொழில்", question: "வரும் மாதங்களில் எனது வேலைவாய்ப்பு, தொழில் வளர்ச்சி மற்றும் நிதி நிலைமை எப்படி இருக்கும்?" },
          { label: "⚡ நல்வாழ்வு & தன்னம்பிக்கை", question: "உடல் நலம், தன்னம்பிக்கை மற்றும் மன அமைதியைப் பெற சாஸ்திர வழிகாட்டல் என்ன?" },
          { label: "🕉️ கோகர்ண தோஷ பரிகாரம்", question: "எனது தசா நிலைக்கு கோகர்ணத்தில் எந்த சாந்தி பூஜை செய்வது சிறந்தது?" }
        ];
      case "ml":
        return [
          { label: "💍 വിവാഹ സമയം", question: "എന്റെ വിവാഹം എപ്പോൾ നടക്കും? പ്രണയവിവാഹമാണോ അതോ വീട്ടുകാർ ഉറപ്പിക്കുന്നതാണോ?" },
          { label: "💼 ജോലിയും കരിയറും", question: "വരും മാസങ്ങളിൽ എന്റെ കരിയർ വളർച്ചയും സാമ്പത്തിക സ്ഥിതിയും എങ്ങനെയായിരിക്കും?" },
          { label: "⚡ ഉന്മേഷവും ആത്മവിശ്വാസവും", question: "ആരോഗ്യവും ആത്മവിശ്വാസവും വീണ്ടെടുക്കാൻ വേദ-ആയുർവേദ പരിഹാരം എന്താണ്?" },
          { label: "🕉️ ഗോകർണ്ണ ദോഷ പരിഹാരം", question: "നിലവിലെ ദശ പ്രകാരം ഗോകർണ്ണത്തിൽ ഏത് ശാന്തി പൂജയാണ് അനുയോജ്യം?" }
        ];
      case "mr":
        return [
          { label: "💍 विवाह योग व काळ", question: "माझा विवाह केव्हा होईल? प्रेमविवाह होईल की ठरवून केलेला विवाह?" },
          { label: "💼 करिअर व नोकरी", question: "पुढील काही महिन्यांत माझ्या नोकरीतील प्रगती आणि आर्थिक परिस्थिती कशी राहील?" },
          { label: "⚡ ऊर्जा व आत्मविश्वास", question: "शारीरिक स्वास्थ्य, आंतरिक आत्मविश्वास आणि मानसिक समाधानासाठी काय उपाय करावेत?" },
          { label: "🕉️ गोकर्ण दोष परिहार", question: "चालू दशा काळानुसार श्री क्षेत्र गोकर्ण येथे कोणती शांती पूजा करावी?" }
        ];
      case "kn":
      default:
        return [
          { label: "💍 ಕಂಕಣ ಭಾಗ್ಯ & ವಿವಾಹ", question: "ನನ್ನ ವಿವಾಹ ಕಾಲ ಯಾವಾಗ? ಲವ್ ಮ್ಯಾರೇಜ್ ಆಗುತ್ತದೆಯೇ ಅಥವಾ ಅರೇಂಜ್ಡ್?" },
          { label: "💼 ವೃತ್ತಿ & ಧನಾಗಮನ", question: "ನನ್ನ ವೃತ್ತಿಜೀವನದ ಮುಂಬರುವ ಬೆಳವಣಿಗೆ ಹಾಗೂ ಆರ್ಥಿಕ ಸ್ಥಿತಿ ಹೇಗಿದೆ?" },
          { label: "⚡ ತೇಜಸ್ಸು, ಚೈತನ್ಯ & ಆತ್ಮವಿಶ್ವಾಸ", question: "ದೈಹಿಕ ಚೈತನ್ಯ, ತೇಜಸ್ಸು, ಆತ್ಮವಿಶ್ವಾಸ ಹಾಗೂ ಮಾನಸಿಕ ಶಾಂತಿಗೆ ವೈದಿಕ-ಆಯುರ್ವೇದ ಪರಿಹಾರವೇನು?" },
          { label: "🕉️ ಗೋಕರ್ಣ ದೋಷ ಪರಿಹಾರ", question: "ನನ್ನ ಜಾತಕದಲ್ಲಿ ಯಾವುದಾದರೂ ದೋಷವಿದೆಯೇ? ಗೋಕರ್ಣದಲ್ಲಿ ಯಾವ ಶಾಂತಿ ಪೂಜೆ ಶ್ರೇಷ್ಠ?" }
        ];
    }
  }

  if (ageYears <= 48) {
    switch (lang) {
      case "en":
        return [
          { label: "👶 Progeny & Family", question: "When is progeny indicated in our marriage, and what is the Gokarna Santhana Gopala remedy?" },
          { label: "💼 Career Frustration Relief", question: "I feel persistent frustration, stagnation, and politics at work. When will this clear?" },
          { label: "💰 Debt Relief & Wealth", question: "How can I overcome financial burdens, debts, and attract lasting prosperity?" },
          { label: "🕊️ Marital Harmony", question: "How can we restore tranquility, mutual affection, and bedroom harmony in marriage?" }
        ];
      case "hi":
        return [
          { label: "👶 संतान प्राप्ति योग", question: "दाम्पत्य में संतान योग कब है और गोकर्ण संतान गोपाल पूजा का क्या महत्व है?" },
          { label: "💼 कार्यक्षेत्र तनाव मुक्ति", question: "नौकरी व व्यवसाय में लगातार अड़चनें और मानसिक तनाव आ रहा है, इससे कब मुक्ति मिलेगी?" },
          { label: "💰 ऋण मुक्ति एवं धन समृद्धि", question: "कर्ज व आर्थिक तंगी से बाहर निकलने के लिए कुंडली अनुसार क्या उपाय करना चाहिए?" },
          { label: "🕊️ दांपत्य सुख एवं शांति", question: "वैवाहिक जीवन में आपसी समझ, सौहार्द और शांति बनाए रखने के लिए क्या मार्गदर्शन है?" }
        ];
      case "te":
        return [
          { label: "👶 సంతాన ప్రాప్తి యోగం", question: "దాంపత్యంలో సంతాన భాగ్యం ఎప్పుడు కలుగుతుంది? గోకర్ణ సంతాన గోపాల పూజ గురించి చెప్పండి." },
          { label: "💼 ఉద్యోగ ఒత్తిడి నివారణ", question: "ఉద్యోగంలో నిరంతర చికాకులు, ఒత్తిడి ఎదురవుతున్నాయి. దీని నుండి ఎప్పుడు ఉపశమనం లభిస్తుంది?" },
          { label: "💰 రుణ విముక్తి & సంపద", question: "అప్పులు, ఆర్థిక నష్టాల నుండి బయటపడటానికి జాతకరీత్యా పరిహారమేమిటి?" },
          { label: "🕊️ దాంపత్య సౌఖ్యం", question: "దాంపత్య జీవితంలో శాంతి, అన్యోన్యతను కాపాడుకోవడానికి మార్గదర్శకత్వమేమిటి?" }
        ];
      case "ta":
        return [
          { label: "👶 குழந்தை பாக்கியம்", question: "தம்பதியினருக்கு குழந்தை பாக்கியம் எப்போது உண்டாகும்? கோகர்ண சந்தான கோபால பூஜை பற்றி கூறுங்கள்." },
          { label: "💼 வேலை மனஅழுத்தம் தீர்வு", question: "வேலையில் தொடர் தடைகளும் மன அழுத்தமும் உள்ளது, இதிலிருந்து எப்போது விடுதலை கிடைக்கும்?" },
          { label: "💰 கடன் நிவாரணம் & செல்வம்", question: "கடன் சுமை மற்றும் நிதி இழப்பிலிருந்து விடுபட ஜாதகப்படி என்ன பரிகாரம் செய்ய வேண்டும்?" },
          { label: "🕊️ குடும்ப அமைதி", question: "திருமண வாழ்க்கையில் அமைதி, பரஸ்பர அன்பு நிலைக்க வழிகாட்டல் என்ன?" }
        ];
      case "ml":
        return [
          { label: "👶 സന്താന ഭാഗ്യം", question: "വിവാഹജീവിതത്തിൽ സന്താനഭാഗ്യം എപ്പോഴാണ് ഉണ്ടാകുക? ഗോകർണ്ണ സന്താന ഗോപാല പൂജയെക്കുറിച്ച് പറയുക." },
          { label: "💼 ജോലി സമ്മർദ്ദത്തിൽ ആശ്വാസം", question: "ജോലിസ്ഥലത്ത് നിരന്തരമായ തടസ്സങ്ങളും മടുപ്പും അനുഭവപ്പെടുന്നു, ഇതിൽ നിന്ന് എപ്പോൾ മോചനം ലഭിക്കും?" },
          { label: "💰 കടബാധ്യത മുക്തി", question: "കടബാധ്യതയിൽ നിന്നും സാമ്പത്തിക ഞെരുക്കത്തിൽ നിന്നും കരകയറാൻ എന്ത് പരിഹാരമാണ് ചെയ്യേണ്ടത്?" },
          { label: "🕊️ ദാമ്പത്യ സൗഖ്യം", question: "ദാമ്പത്യത്തിൽ പരസ്പര സ്നേഹവും സമാധാനവും നിലനിർത്താൻ എന്ത് മാർഗ്ഗനിർദ്ദേശമാണുള്ളത്?" }
        ];
      case "mr":
        return [
          { label: "👶 संतान प्राप्ती योग", question: "वैवाहिक जीवनात संतान योग केव्हा आहे आणि गोकर्ण संतान गोपाल पूजेबद्दल माहिती द्या." },
          { label: "💼 नोकरीतील ताणतणाव मुक्ती", question: "कामात सतत अडथळे आणि नैराश्य येत आहे. यातून मुक्ती कधी मिळेल?" },
          { label: "💰 कर्जमुक्ती व धनलाभ", question: "कर्ज आणि आर्थिक अडचणींतून बाहेर पडण्यासाठी जन्मपत्रिकेनुसार काय उपाय आहेत?" },
          { label: "🕊️ वैवाहिक सुख व शांतता", question: "दांपत्य जीवनात सुसंवाद आणि शांतता राखण्यासाठी काय मार्गदर्शन कराल?" }
        ];
      case "kn":
      default:
        return [
          { label: "👶 ಸಂತಾನ ಭಾಗ್ಯ & ಪುತ್ರ ಪ್ರಾಪ್ತಿ", question: "ದಾಂಪತ್ಯದಲ್ಲಿ ಸಂತಾನ ಪ್ರಾಪ್ತಿ ಯಾವಾಗ? ಗೋಕರ್ಣದ ಸಂತಾನ ಗೋಪಾಲ ಪೂಜೆಯ ಬಗ್ಗೆ ತಿಳಿಸಿ." },
          { label: "💼 ಕೆಲಸದಲ್ಲಿ ಕಿರಿಕಿರಿ & ಮುಕ್ತಿ", question: "ಕೆಲಸದಲ್ಲಿ ನಿರಂತರ ಕಿರಿಕಿರಿ, ಬೇಸರ ಮತ್ತು ಹತಾಶೆ ಎದುರಾಗುತ್ತಿದೆ. ಇದರಿಂದ ಮುಕ್ತಿ ಯಾವಾಗ?" },
          { label: "💰 ಸಾಲ ಮುಕ್ತಿ & ಆರ್ಥಿಕ ನೆಮ್ಮದಿ", question: "ಸಾಲ ಮತ್ತು ಆರ್ಥಿಕ ನಷ್ಟದಿಂದ ಹೊರಬರಲು ಜಾತಕದ ಪ್ರಕಾರ ಏನು ಪರಿಹಾರ?" },
          { label: "🕊️ ದಾಂಪತ್ಯ ಶಾಂತಿ & ಶಯನ ಸುಖ", question: "ದಾಂಪತ್ಯದಲ್ಲಿ ಸಾಮರಸ್ಯ ಹಾಗೂ ಅಂತರಂಗದ ನೆಮ್ಮದಿ ಕಾಪಾಡಿಕೊಳ್ಳಲು ಮಾರ್ಗದರ್ಶನವೇನು?" }
        ];
    }
  }

  // Seniors (49+)
  switch (lang) {
    case "en":
      return [
        { label: "🏡 Children's Prosperity", question: "How is my children's future and prosperity, and how can family harmony be ensured?" },
        { label: "🌿 Health & Longevity", question: "What astrological remedies support good health, mental peace, and longevity?" },
        { label: "🕉️ Gokarna Mahabaleshwara", question: "Which sacred pooja or parihara at Sri Kshetra Gokarna will bestow divine grace?" },
        { label: "🕊️ Spiritual Path & Peace", question: "What spiritual practices and daily sadhana are most auspicious for this stage of life?" }
      ];
    case "hi":
      return [
        { label: "🏡 बच्चों का भविष्य", question: "मेरे बच्चों का भविष्य कैसा रहेगा और परिवार में सुख-शांति कैसे बनी रहे?" },
        { label: "🌿 स्वास्थ्य एवं दीर्घायु", question: "स्वास्थ्य, दीर्घायु और मानसिक शांति के लिए शास्त्रोक्त उपाय क्या हैं?" },
        { label: "🕉️ गोकर्ण महारुद्राभिषेक", question: "श्री क्षेत्र गोकर्ण में कौन सी पूजा या रुद्राभिषेक कराने से दिव्य कृपा प्राप्त होगी?" },
        { label: "🕊️ आध्यात्मिक शांति", question: "जीवन के इस पड़ाव पर मन की शांति के लिए कौन सी दैनिक साधना श्रेष्ठ है?" }
      ];
    case "te":
      return [
        { label: "🏡 పిల్లల భవిష్యత్తు", question: "నా పిల్లల భవిష్యత్తు మరియు కుటుంబంలో సుఖశాంతులు వెల్లివిరియడానికి ఏమి చేయాలి?" },
        { label: "🌿 ఆరోగ్యం & దీర్ఘాయుష్షు", question: "ఆరోగ్యం, దీర్ఘాయుష్షు మరియు మానసిక ప్రశాంతతకు వేద పరిహారాలేమిటి?" },
        { label: "🕉️ గోకర్ణ మహారుద్రాభిషేకం", question: "గోకర్ణ క్షేత్రంలో ఏ శాంతి పూజ లేదా రుద్రాభిషేకం చేయించడం శ్రేయస్కరం?" },
        { label: "🕊️ ఆధ్యాత్మిక ప్రశాంతత", question: "జీవితంలోని ఈ దశలో మనశ్శాంతికి ఏ ఆధ్యాత్మిక సాధన శ్రేష్టమైనది?" }
      ];
    case "ta":
      return [
        { label: "🏡 குழந்தைகளின் எதிர்காலம்", question: "என் குழந்தைகளின் எதிர்காலம் மற்றும் குடும்பத்தில் நிம்மதி நிலவ என்ன செய்ய வேண்டும்?" },
        { label: "🌿 உடல்நலம் & ஆயுள்", question: "உடல் நலம், நீண்ட ஆயுள் மற்றும் மன அமைதிக்கான சாஸ்திர பரிகாரங்கள் என்ன?" },
        { label: "🕉️ கோகர்ண ருத்ராபிஷேகம்", question: "ஸ்ரீ க்ஷேத்ர கோகர்ணத்தில் எந்த சாந்தி பூஜை அல்லது ருத்ராபிஷேகம் செய்வது உத்தமம்?" },
        { label: "🕊️ ஆன்மீக அமைதி", question: "வாழ்க்கையின் இந்த காலகட்டத்தில் மன அமைதிக்கு எந்த ஆன்மீக வழிபாடு சிறந்தது?" }
      ];
    case "ml":
      return [
        { label: "🏡 മക്കളുടെ ഭാവി", question: "മക്കളുടെ ഭാവിയും കുടുംബത്തിൽ സമാധാനവും ഉണ്ടാകാൻ എന്താണ് ചെയ്യേണ്ടത്?" },
        { label: "🌿 ആരോഗ്യവും ദീർഘായുസ്സും", question: "ആരോഗ്യത്തിനും ദീർഘായുസ്സിനും മനശ്ശാന്തിക്കും അനുയോജ്യമായ പരിഹാരം എന്താണ്?" },
        { label: "🕉️ ഗോകർണ്ണ മഹാരുദ്രാഭിഷേകം", question: "ഗോകർണ്ണ ക്ഷേത്രത്തിൽ ഏത് ശാന്തി പൂജയോ രുദ്രാഭിഷേകമോ ആണ് ദിവ്യകൃപ നൽകുക?" },
        { label: "🕊️ ആത്മീയ ശാന്തി", question: "ജീവിതത്തിന്റെ ഈ ഘട്ടത്തിൽ മനസ്സിന്റെ സമാധാനത്തിന് ഏത് ആത്മീയ സാധനയാണ് ഉത്തമം?" }
      ];
    case "mr":
      return [
        { label: "🏡 मुलांचे भविष्य", question: "माझ्या मुलांचे भविष्य आणि कुटुंबात सुख-शांती राहण्यासाठी काय करावे?" },
        { label: "🌿 आरोग्य व दीर्घायुष्य", question: "उत्तम आरोग्य, दीर्घायुष्य आणि मानसिक शांततेसाठी कोणते उपाय आहेत?" },
        { label: "🕉️ गोकर्ण महारुद्राभिषेक", question: "श्री क्षेत्र गोकर्ण येथे कोणती शांती पूजा किंवा रुद्राभिषेक करणे श्रेयस्कर ठरेल?" },
        { label: "🕊️ आध्यात्मिक शांतता", question: "आयुष्याच्या या टप्प्यावर मानसिक समाधानासाठी कोणती साधना करावी?" }
      ];
    case "kn":
    default:
      return [
        { label: "🏡 ಮಕ್ಕಳ ಭವಿಷ್ಯ & ಶಾಂತಿ", question: "ನನ್ನ ಮಕ್ಕಳ ಭವಿಷ್ಯ ಹಾಗೂ ಕುಟುಂಬದಲ್ಲಿ ಸುಖ-ಶಾಂತಿ ನೆಲೆಸಲು ಏನು ಮಾಡಬೇಕು?" },
        { label: "🌿 ಆರೋಗ್ಯ & ಆಯುಷ್ಯ ವೃದ್ಧಿ", question: "ಆರೋಗ್ಯ, ದೀರ್ಘಾಯುಷ್ಯ ಮತ್ತು ಮಾನಸಿಕ ನೆಮ್ಮದಿಗೆ ಶಾಸ್ತ್ರೋಕ್ತ ಪರಿಹಾರವೇನು?" },
        { label: "🕉️ ಗೋಕರ್ಣ ಮಹಾರುದ್ರಾಭಿಷೇಕ", question: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದಲ್ಲಿ ಯಾವ ಶಾಂತಿ ಪೂಜೆ ಅಥವಾ ರುದ್ರಾಭಿಷೇಕ ಮಾಡಿಸುವುದು ಶ್ರೇಷ್ಠ?" },
        { label: "🕊️ ಆಧ್ಯಾತ್ಮಿಕ ಮಾರ್ಗ & ಮುಕ್ತಿ", question: "ಜೀವನದ ಈ ಹಂತದಲ್ಲಿ ಮನಸ್ಸಿನ ನೆಮ್ಮದಿಗೆ ಯಾವ ದೈವಿಕ ಧ್ಯಾನ ಮತ್ತು ಸಾಧನೆ ಶ್ರೇಷ್ಠ?" }
      ];
  }
}

/**
 * Returns authentic, age-adaptive Quick Suggestion FAQ Chips
 * including Lucky Gemstone and Lucky Color/Number chips
 * fully localized across all 7 supported languages without English token leakage
 */
export function getLocalizedQuickFaqChips(
  lang: ConsultationLanguage,
  ageYears: number
): QuickFaqChip[] {
  const base = getAgeSpecificChips(lang, ageYears);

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

/**
 * Smart Contextual Follow-up Chips based on the devotee's most recently discussed topic.
 * Allows seamless 1-tap conversational progression without devotee cognitive fatigue.
 */
export function getContextualFollowupChips(
  lastTopicCategory: string | undefined,
  lang: ConsultationLanguage
): QuickFaqChip[] {
  if (!lastTopicCategory) return [];

  const cat = lastTopicCategory.toUpperCase();
  const text = lastTopicCategory.toLowerCase();

  const isCareer =
    cat.includes("CAREER") ||
    cat.includes("JOB") ||
    cat.includes("BUSINESS") ||
    cat.includes("GOVERNMENT_JOB") ||
    text.includes("ಉದ್ಯೋಗ") ||
    text.includes("ಕೆಲಸ") ||
    text.includes("ವ್ಯಾಪಾರ") ||
    text.includes("ನೌಕರಿ") ||
    text.includes("नौकरी") ||
    text.includes("व्यापार") ||
    text.includes("ఉద్యోగం") ||
    text.includes("வேலை") ||
    text.includes("ജോലി") ||
    text.includes("नोकरी");

  const isSanthana =
    cat.includes("SANTHANA") ||
    cat.includes("PROGENY") ||
    text.includes("ಸಂತಾನ") ||
    text.includes("ಮಗು") ||
    text.includes("ಮಕ್ಕಳು") ||
    text.includes("संतान") ||
    text.includes("సంతాన") ||
    text.includes("சந்தான") ||
    text.includes("സന്താന");

  const isMarriage =
    !isSanthana &&
    (cat.includes("MARRIAGE") ||
      cat.includes("RELATIONSHIP") ||
      cat.includes("CELEBRITY") ||
      text.includes("ವಿವಾಹ") ||
      text.includes("ಮದುವೆ") ||
      text.includes("ಸಪ್ತಮ") ||
      text.includes("ದಾಂಪತ್ಯ") ||
      text.includes("विवाह") ||
      text.includes("शादी") ||
      text.includes("వివాహం") ||
      text.includes("திருமணம்") ||
      text.includes("വിവാഹം"));

  if (isSanthana) {
    switch (lang) {
      case "en":
        return [
          { label: "🙏 Sacred Santhana remedy & prayer", question: "What is the Vedic prayer and Gokarna Santhana Gopala Sankalpa for progeny blessings?" },
          { label: "🪐 5th house planetary timing", question: "When does Jupiter transit strengthen my 5th house of children?" },
          { label: "💼 Family wealth & stability", question: "How will our family's financial stability and career progress alongside this?" }
        ];
      case "hi":
        return [
          { label: "🙏 संतान प्राप्ति हेतु वैदिक उपाय", question: "संतान सुख के लिए कौन सा मंत्र एवं गोकर्ण संतान गोपाल संकल्प श्रेष्ठ है?" },
          { label: "🪐 पंचम भाव व गुरु गोचर समय", question: "देवगुरु बृहस्पति के गोचर से पंचम भाव कब प्रबल होगा?" },
          { label: "💼 पारिवारिक व आर्थिक स्थिरता", question: "आने वाले समय में परिवार की आर्थिक स्थिति और करियर कैसा रहेगा?" }
        ];
      case "te":
        return [
          { label: "🙏 సంతాన ప్రాప్తికి వైదిక పరిహారం", question: "సంతాన శుభయోగం కోసం ఏ మంత్రం మరియు గోకర్ణ సంతాన గోపాల సంకల్పం ఉత్తమం?" },
          { label: "🪐 పంచమ భావ గురు బలం ఎప్పుడు?", question: "గురు గ్రహ గోచారం వల్ల పంచమ భావం ఎప్పుడు బలపడుతుంది?" },
          { label: "💼 కుటుంబ ఆర్థిక స్థిరత్వం", question: "రాబోయే రోజుల్లో మా కుటుంబ ఆర్థిక స్థితి మరియు వృత్తి ఎలా ఉంటుంది?" }
        ];
      case "ta":
        return [
          { label: "🙏 சந்தான பாக்கியத்திற்கான பரிகாரம்", question: "குழந்தை பாக்கியத்திற்கு எந்த மந்திரமும் கோகர்ண சந்தான கோபால சங்கல்பமும் சிறந்தது?" },
          { label: "🪐 5-ஆம் வீடு குரு பலம் எப்போது?", question: "குரு பெயர்ச்சியால் 5-ஆம் புத்திர ஸ்தானம் எப்போது வலுப்பெறும்?" },
          { label: "💼 குடும்ப பொருளாதார நிலை", question: "வரும் காலத்தில் எங்கள் குடும்ப பொருளாதாரம் மற்றும் தொழில் எப்படி இருக்கும்?" }
        ];
      case "ml":
        return [
          { label: "🙏 സന്താന സൗഭാഗ്യത്തിനുള്ള പരിഹാരം", question: "സന്താനലബ്ധിക്ക് ഏത് മന്ത്രവും ഗോകർണ്ണ സന്താന ഗോപാല സങ്കല്പവുമാണ് ഉത്തമം?" },
          { label: "🪐 അഞ്ചാം ഭാവത്തിലെ വ്യാഴബലം", question: "വ്യാഴത്തിന്റെ ഗോചരം കൊണ്ട് അഞ്ചാം ഭാവം എപ്പോൾ ശക്തമാകും?" },
          { label: "💼 കുടുംബ സാമ്പത്തിക സ്ഥിതി", question: "വരും കാലങ്ങളിൽ ഞങ്ങളുടെ കുടുംബ സാമ്പത്തിക സ്ഥിതി എങ്ങനെയായിരിക്കും?" }
        ];
      case "mr":
        return [
          { label: "🙏 संतान प्राप्तीसाठी वैदिक उपाय", question: "संतान सौख्यासाठी कोणता मंत्र आणि गोकर्ण संतान गोपाल संकल्प उत्तम आहे?" },
          { label: "🪐 पंचम भावाचा गुरु योग केव्हा?", question: "देवगुरू बृहस्पतीच्या गोचरामुळे पंचम भाव केव्हा बलवान होईल?" },
          { label: "💼 कौटुंबिक आर्थिक प्रगती", question: "पुढील काळात कुटुंबाची आर्थिक स्थिती व करिअर कसे राहील?" }
        ];
      case "kn":
      default:
        return [
          { label: "🙏 ಸಂತಾನ ಭಾಗ್ಯಕ್ಕೆ ಪರಿಹಾರವೇನು?", question: "ಸಂತಾನ ಯೋಗ ಸಿದ್ಧಿಗೆ ಯಾವ ಮಂತ್ರ ಹಾಗೂ ಗೋಕರ್ಣ ಸಂತಾನ ಗೋಪಾಲ ಸಂಕಲ್ಪ ಉತ್ತಮ?" },
          { label: "🪐 ಪಂಚಮ ಭಾವದ ಗುರು ಬಲ ಯಾವಾಗ?", question: "ಗುರು ಗ್ರಹ ಸಂಚಾರದಿಂದ ೫ನೇ ಸಂತಾನ ಸ್ಥಾನಕ್ಕೆ ಯಾವಾಗ ಬಲ ಬರುತ್ತದೆ?" },
          { label: "💼 ಕುಟುಂಬ ಆರ್ಥಿಕ ಪ್ರಗತಿ ಹೇಗಿದೆ?", question: "ಮುಂದಿನ ದಿನಗಳಲ್ಲಿ ನಮ್ಮ ಕುಟುಂಬದ ಆರ್ಥಿಕತೆ ಮತ್ತು ವೃತ್ತಿ ಹೇಗಿರಲಿದೆ?" }
        ];
    }
  }

  const isHealth =
    cat.includes("HEALTH") ||
    cat.includes("EMOTIONAL") ||
    cat.includes("DEBT") ||
    text.includes("ಆರೋಗ್ಯ") ||
    text.includes("ಶಾಂತಿ") ||
    text.includes("ನೆಮ್ಮದಿ") ||
    text.includes("ಪರಿಹಾರ") ||
    text.includes("स्वास्थ्य") ||
    text.includes("शांति") ||
    text.includes("ఆరోగ్యం") ||
    text.includes("ஆரோக்கியம்") ||
    text.includes("ആരോഗ്യം") ||
    text.includes("आरोग्य");

  if (isCareer) {
    switch (lang) {
      case "en":
        return [
          { label: "💼 When will I get a new job?", question: "When will I get a new job or favorable career promotion?" },
          { label: "🧘 Remedy for workplace peace", question: "What is the Vedic remedy and prayer for workplace peace and progress?" },
          { label: "💍 How is my marriage timing?", question: "Tell me about my marriage timing and partner compatibility according to my chart." }
        ];
      case "hi":
        return [
          { label: "💼 नई नौकरी कब मिलेगी?", question: "मुझे नई नौकरी या प्रमोशन कब तक मिलेगा?" },
          { label: "🧘 कार्यक्षेत्र में शांति के उपाय", question: "कार्यक्षेत्र में मानसिक शांति और तरक्की के लिए क्या उपाय करें?" },
          { label: "💍 विवाह का समय कब है?", question: "मेरी जन्मकुंडली के अनुसार विवाह का शुभ समय कब बन रहा है?" }
        ];
      case "te":
        return [
          { label: "💼 కొత్త ఉద్యోగం ఎప్పుడు వస్తుంది?", question: "నాకు కొత్త ఉద్యోగం లేదా ప్రమోషన్ ఎప్పుడు లభిస్తుంది?" },
          { label: "🧘 ఉద్యోగంలో శాంతికి పరిహారం", question: "ఉద్యోగంలో ప్రశాంతత మరియు పురోగతికి నేను ఏ నిత్య ప్రార్థన చేయాలి?" },
          { label: "💍 నా వివాహ యోగం ఎలా ఉంది?", question: "నా జాతకం ప్రకారం వివాహం ఎప్పుడు కుదురుతుంది?" }
        ];
      case "ta":
        return [
          { label: "💼 புதிய வேலை எப்போது கிடைக்கும்?", question: "எனக்கு புதிய வேலை அல்லது பதவி உயர்வு எப்போது கிடைக்கும்?" },
          { label: "🧘 பணி இடத்தில் அமைதிக்கான பரிகாரம்", question: "வேலை செய்யும் இடத்தில் மன அமைதி மற்றும் முன்னேற்றத்திற்கு என்ன பரிகாரம் செய்ய வேண்டும்?" },
          { label: "💍 திருமண யோகம் எப்படி உள்ளது?", question: "என் ஜாதகப்படி திருமணத்திற்கான சுப காலம் எப்போது கூடிவரும்?" }
        ];
      case "ml":
        return [
          { label: "💼 പുതിയ ജോലി എപ്പോൾ ലഭിക്കും?", question: "എനിക്ക് പുതിയ ജോലിയോ പ്രമോഷനോ എപ്പോൾ ലഭിക്കും?" },
          { label: "🧘 ജോലിയിൽ സമാധാനത്തിനുള്ള പരിഹാരം", question: "തൊഴിൽ രംഗത്ത് സമാധാനത്തിനും പുരോഗതിക്കും ഏത് പ്രാർത്ഥനയാണ് നല്ലത്?" },
          { label: "💍 വിവാഹ യോഗം എപ്പോഴാണ്?", question: "എന്റെ ജാതകപ്രകാരം വിവാഹത്തിനുള്ള ശുഭസമയം എപ്പോഴാണ്?" }
        ];
      case "mr":
        return [
          { label: "💼 नवीन नोकरी केव्हा मिळेल?", question: "मला नवीन नोकरी किंवा पदोन्नती केव्हा मिळेल?" },
          { label: "🧘 कामाच्या ठिकाणी शांतीसाठी उपाय", question: "नोकरीत प्रगती आणि मनःशांतीसाठी कोणता नित्य उपाय करावा?" },
          { label: "💍 विवाहाचा योग केव्हा आहे?", question: "माझ्या पत्रिकेनुसार विवाहाची शुभ वेळ केव्हा येईल?" }
        ];
      case "kn":
      default:
        return [
          { label: "💼 ಹೊಸ ಕೆಲಸ ಯಾವಾಗ ಸಿಗಬಹುದು?", question: "ನನಗೆ ಹೊಸ ಉದ್ಯೋಗ ಅಥವಾ ಬಡ್ತಿ ಯಾವಾಗ ಸಿಗಬಹುದು?" },
          { label: "🧘 ಕೆಲಸದ ನೆಮ್ಮದಿಗೆ ಪರಿಹಾರ", question: "ಉದ್ಯೋಗ ಕ್ಷೇತ್ರದಲ್ಲಿ ನೆಮ್ಮದಿ ಮತ್ತು ಪ್ರಗತಿಗೆ ನಾನು ಯಾವ ನಿತ್ಯ ಪ್ರಾರ್ಥನೆ ಮಾಡಬೇಕು?" },
          { label: "💍 ನನ್ನ ವಿವಾಹ ಯೋಗ ಹೇಗಿದೆ?", question: "ನನ್ನ ಜಾತಕದ ಪ್ರಕಾರ ವಿವಾಹದ ಶುಭ ಕಾಲ ಯಾವಾಗ ಕೂಡಿಬರಲಿದೆ?" }
        ];
    }
  }

  if (isMarriage) {
    switch (lang) {
      case "en":
        return [
          { label: "💍 Favorable marriage window?", question: "What is the most auspicious timeline and direction for finding my life partner?" },
          { label: "🏡 Life after marriage", question: "How will my married life and domestic peace be according to my 7th house?" },
          { label: "💼 How is my career future?", question: "How will my career and financial stability progress in the coming period?" }
        ];
      case "hi":
        return [
          { label: "💍 विवाह का शुभ मुहूर्त कब?", question: "विवाह के लिए सबसे शुभ काल और दिशा कौन सी है?" },
          { label: "🏡 वैवाहिक जीवन कैसा रहेगा?", question: "मेरी कुंडली के सप्तम भाव के अनुसार दांपत्य जीवन कैसा रहेगा?" },
          { label: "💼 करियर की स्थिति बताएं", question: "आने वाले समय में मेरी नौकरी और आर्थिक स्थिति कैसी रहेगी?" }
        ];
      case "te":
        return [
          { label: "💍 వివాహానికి అనుకూల సమయం?", question: "వివాహానికి అత్యంత శుభ సమయం మరియు అనుకూల దిశ ఏది?" },
          { label: "🏡 వివాహం తర్వాత జీవితం ఎలా ఉంటుంది?", question: "నా జాతకంలోని 7వ భావం ప్రకారం దాంపత్య జీవితం ఎలా ఉంటుంది?" },
          { label: "💼 నా కెరీర్ భవిష్యత్తు ఎలా ఉంది?", question: "రాబోయే రోజుల్లో నా ఉద్యోగం మరియు ఆర్థిక పరిస్థితి ఎలా ఉంటుంది?" }
        ];
      case "ta":
        return [
          { label: "💍 திருமணத்திற்கு உகந்த காலம் எப்போது?", question: "திருமணத்திற்கு மிகவும் உகந்த காலம் மற்றும் திசை எது?" },
          { label: "🏡 திருமணத்திற்குப் பின் வாழ்க்கை எப்படி இருக்கும்?", question: "என் ஜாதகத்தின் 7-ஆம் வீட்டின்படி தாம்பத்திய வாழ்க்கை எப்படி இருக்கும்?" },
          { label: "💼 எதிர்கால தொழில் எப்படி இருக்கும்?", question: "வரும் காலத்தில் எனது வேலை மற்றும் பொருளாதார நிலை எப்படி இருக்கும்?" }
        ];
      case "ml":
        return [
          { label: "💍 വിവാഹത്തിന് അനുകൂല സമയം എപ്പോൾ?", question: "വിവാഹത്തിന് ഏറ്റവും അനുയോജ്യമായ സമയവും ദിശയും ഏതാണ്?" },
          { label: "🏡 വിവാഹശേഷമുള്ള ജീവിതം എങ്ങനെയായിരിക്കും?", question: "എന്റെ ജാതകത്തിലെ ഏഴാം ഭാവപ്രകാരം ദാമ്പത്യജീവിതം എങ്ങനെയായിരിക്കും?" },
          { label: "💼 കരിയർ ഭാവി എങ്ങനെയാണ്?", question: "വരും കാലങ്ങളിൽ എന്റെ ജോലിയും സാമ്പത്തിക ഭദ്രതയും എങ്ങനെയായിരിക്കും?" }
        ];
      case "mr":
        return [
          { label: "💍 विवाहासाठी शुभ काळ कोणता?", question: "विवाहासाठी सर्वात शुभ काळ आणि दिशा कोणती आहे?" },
          { label: "🏡 विवाहानंतरचे जीवन कसे राहील?", question: "माझ्या पत्रिकेतील ७ व्या भावानुसार वैवाहिक जीवन कसे राहील?" },
          { label: "💼 करिअरची स्थिती कशी राहील?", question: "पुढील काळात माझी नोकरी आणि आर्थिक प्रगती कशी राहील?" }
        ];
      case "kn":
      default:
        return [
          { label: "💍 ವಿವಾಹಕ್ಕೆ ಶುಭ ಕಾಲ ಯಾವಾಗ?", question: "ವಿವಾಹಕ್ಕೆ ಅತ್ಯಂತ ಶುಭ ಕಾಲ ಹಾಗೂ ಸಪ್ತಮ ಭಾವದ ಅನುಗ್ರಹ ಯಾವಾಗ ಕೂಡಿಬರುತ್ತದೆ?" },
          { label: "🏡 ವಿವಾಹದ ನಂತರ ಜೀವನ ಹೇಗಿರಲಿದೆ?", question: "ನನ್ನ ಜಾತಕದ ೭ನೇ ಮನೆಯ ಪ್ರಕಾರ ದಾಂಪತ್ಯ ಜೀವನ ಮತ್ತು ಹೊಂದಾಣಿಕೆ ಹೇಗಿರಲಿದೆ?" },
          { label: "💼 ವೃತ್ತಿ ಮತ್ತು ಆರ್ಥಿಕತೆ ಹೇಗಿದೆ?", question: "ಮುಂದಿನ ದಿನಗಳಲ್ಲಿ ನನ್ನ ಉದ್ಯೋಗ ಮತ್ತು ಆರ್ಥಿಕ ಪ್ರಗತಿ ಹೇಗಿರಲಿದೆ?" }
        ];
    }
  }

  if (isHealth) {
    switch (lang) {
      case "en":
        return [
          { label: "🌿 Remedy for health & peace", question: "What sacred mantra and remedy can bring vitality and emotional peace?" },
          { label: "☀️ Daily spiritual prayer", question: "Which Ishta Devata prayer should I recite daily for inner strength?" },
          { label: "💼 Career & financial outlook", question: "When will financial hurdles ease and stable income return?" }
        ];
      case "hi":
        return [
          { label: "🌿 स्वास्थ्य व मानसिक शांति के उपाय", question: "शारीरिक ऊर्जा और मानसिक शांति के लिए कौन सा वैदिक मंत्र व उपाय उत्तम है?" },
          { label: "☀️ नित्य आध्यात्मिक प्रार्थना", question: "आत्मिक बल के लिए प्रतिदिन किस इष्ट देवता की प्रार्थना करनी चाहिए?" },
          { label: "💼 आर्थिक संकट कब दूर होगा?", question: "आर्थिक परेशानियां कब दूर होंगी और स्थिर धन लाभ कब होगा?" }
        ];
      case "te":
        return [
          { label: "🌿 ఆరోగ్యం & ప్రశాంతతకు పరిహారం", question: "శారీరక శక్తి మరియు మానసిక ప్రశాంతత కోసం ఏ వైదిక పరిహారం ఉత్తమం?" },
          { label: "☀️ నిత్య ప్రార్థన ఏది?", question: "ఆత్మవిశ్వాసం కోసం నేను నిత్యం ఏ ఇష్టదేవతను ప్రార్థించాలి?" },
          { label: "💼 ఆర్థిక సమస్యలు ఎప్పుడు తీరుతాయి?", question: "ఆర్థిక ఇబ్బందులు తొలగి స్థిరమైన ఆదాయం ఎప్పుడు సమకూరుతుంది?" }
        ];
      case "ta":
        return [
          { label: "🌿 ஆரோக்கியம் & மன அமைதிக்கான பரிகாரம்", question: "உடல் ஆரோக்கியம் மற்றும் மன அமைதிக்கு எந்த பரிகாரம் செய்ய வேண்டும்?" },
          { label: "☀️ தினசரி வழிபட வேண்டிய தெய்வம்", question: "மன வலிமைக்கு தினமும் எந்த இஷ்ட தெய்வத்தை வழிபட வேண்டும்?" },
          { label: "💼 பொருளாதார சிக்கல் எப்போது தீரும்?", question: "பணப் பிரச்சனைகள் தீர்ந்து நிலையான வருமானம் எப்போது கிடைக்கும்?" }
        ];
      case "ml":
        return [
          { label: "🌿 ആരോഗ്യത്തിനും സമാധാനത്തിനുമുള്ള പരിഹാരം", question: "ശാരീരിക ഉന്മേഷത്തിനും മാനസിക സമാധാനത്തിനും ഏത് പരിഹാരമാണ് നല്ലത്?" },
          { label: "☀️ ദിവസേനയുള്ള പ്രാർത്ഥന ഏത്?", question: "ആത്മധൈര്യത്തിന് ദിവസവും ഏത് ഇഷ്ടദേവതയെയാണ് പ്രാർത്ഥിക്കേണ്ടത്?" },
          { label: "💼 സാമ്പത്തിക പ്രതിസന്ധി എപ്പോൾ മാറും?", question: "സാമ്പത്തിക ബുദ്ധിമുട്ടുകൾ മാറി സ്ഥിരവരുമാനം എപ്പോൾ സാധ്യമാകും?" }
        ];
      case "mr":
        return [
          { label: "🌿 आरोग्य व मनःशांतीसाठी उपाय", question: "शारीरिक ऊर्जा आणि मानसिक शांतीसाठी कोणता वैदिक मंत्र व उपाय योग्य आहे?" },
          { label: "☀️ नित्य आध्यात्मिक प्रार्थना", question: "आत्मविश्वासासाठी दररोज कोणत्या इष्ट देवतेची प्रार्थना करावी?" },
          { label: "💼 आर्थिक अडचण केव्हा दूर होईल?", question: "आर्थिक अडचणी दूर होऊन स्थिर आवक केव्हा सुरू होईल?" }
        ];
      case "kn":
      default:
        return [
          { label: "🌿 ಆರೋಗ್ಯ ಸುಧಾರಣೆಗೆ ಪರಿಹಾರ", question: "ಆರೋಗ್ಯ ಚೇತರಿಕೆ ಮತ್ತು ಮಾನಸಿಕ ಶಾಂತಿಗೆ ಯಾವ ದೈವಿಕ ಪರಿಹಾರ ಉತ್ತಮ?" },
          { label: "☀️ ದೈನಂದಿನ ಪ್ರಾರ್ಥನೆ ಏನು?", question: "ಮನಸ್ಸಿನ ಧೈರ್ಯಕ್ಕೆ ನಾನು ನಿತ್ಯ ಯಾವ ಮಂತ್ರ ಜಪಿಸಬೇಕು?" },
          { label: "💼 ಆರ್ಥಿಕ ಚೇತರಿಕೆ ಯಾವಾಗ?", question: "ಆರ್ಥಿಕ ಸಂಕಷ್ಟಗಳು ಕರಗಿ ಸಮೃದ್ಧಿ ಯಾವಾಗ ಮರಳಲಿದೆ?" }
        ];
    }
  }

  return [];
}

