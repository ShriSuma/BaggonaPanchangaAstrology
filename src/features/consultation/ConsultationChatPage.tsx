/**
 * Baggona Panchanga - 20-Minute Timed Consultation Chat Page
 * Designed for mobile-first luxury experience:
 * - Pure cream background (#FAF6EE), golden borders (#D4AF37), zero dark theme
 * - Self-serve conversion funnel when opened without a session token (/consultation?book=1)
 * - 1-step inline Patrika onboarding (mandatory 10-digit phone + optional gender + 4-Pada preview + sample voice hook)
 * - Slim 4-Pada Ghati header strip + full SacredKalaChakraClock modal on tap
 * - Real-time Sarvam / neural TTS state machine ("idle" -> "loading" -> "playing" -> "paused") with Pause/Resume/-10s/+10s & Auto-Play toggle
 * - Editable AI-refined voice question confirmation before send
 * - Unified Sanctuary Completion Card (+10 Min ₹99 Razorpay top-up, 6h PDF, Sampoorna & Panchanga QR upsells, Family checkout, non-blocking review & referral reward)
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { firestore } from "../../services/firebase";
import {
  getConsultationSession,
  createConsultationSession,
  startConsultationTimer,
  updateDevoteeContact,
  claimBonusMinute,
  addConsultationMessage,
  expireConsultationSession,
  encodeSecureConsultationToken,
  decodeSecureConsultationToken,
  isValidPhoneNumber,
  isValidEmailAddress,
  recordConsultationQuestion,
  submitConsultationReview,
  hasUserReviewedOrDismissedSession,
  markSessionReviewDismissed
} from "./consultationDbService";
import type {
  ConsultationSession,
  ConsultationChatMessage,
  ConsultationQuestionRecord,
  ConsultationReview,
  ConsultationGender,
  ConsultationLanguage,
  ConsultationPackageTier
} from "./consultationTypes";
import {
  CONSULTATION_LANGUAGES,
  DEFAULT_PRIEST_CONTACT,
  CONSULTATION_MODAL_I18N,
  CONSULTATION_CHAT_UI_I18N,
  getLocalizedQuickFaqChips,
  getContextualFollowupChips,
  getInitialPriestGreeting,
  buildLocalizedFamilyBookingWhatsAppText,
  buildConsultationWhatsAppInvite,
  normalizeConsultationGender,
  resolveAgePsychologyProfile
} from "./consultationTypes";
import {
  generateConsultationAnswer,
  computeDevoteeKundli,
  detectFamilyMemberSeparateBirthDataRequest
} from "./consultationAIEngine";
import {
  presentConsultationReply,
  senseAndCategorizeQuestion
} from "./consultationPresenterEngine";
import {
  computeDevoteePanchangaProfile,
  type DevoteePanchangaProfile
} from "./consultationPanchangaService";
import { DevoteePanchangaPatrikaCard } from "./DevoteePanchangaPatrikaCard";
import {
  SacredKalaChakraClock,
  MiniSandGlassTimer,
  SlimKalaChakraPadaStrip
} from "./SacredKalaChakraClock";
import { SanctuaryPortal3D, canRenderWebGLPortal } from "./SanctuaryPortal3D";
import {
  ContinuousSpeechEngine,
  sanitizeDuplicateSpeechWords,
  refineSpokenConsultationQuestion
} from "./consultationSpeechService";
import {
  synthesizeAndPlayClonedVoice,
  stopClonedAudio,
  streamSentencePipeline,
  prewarmIndicAudio,
  pauseClonedAudio,
  resumeClonedAudio,
  seekClonedAudio,
  getVoiceIdForLanguage
} from "../audio/aiVoiceCloneEngine";
import { ConsultationSessionPdfTemplate } from "../../components/consultation/ConsultationSessionPdfTemplate";
import { captureConsultationSessionPdf } from "./consultationPdfService";
import { resolvePlaceOrPincode } from "../../services/locationApi";
import { inferBirthTimezoneOffsetHours } from "../../core/birthTime";
import { useAppStore } from "../../stores/appStore";
import { useKundliViewerStore } from "../../stores/kundliViewerStore";

interface Props {
  sessionId?: string;
}

type VoicePlaybackState = "idle" | "loading" | "playing" | "paused";
type SelfServePackageId = "consult_trial_49" | "consult_250" | "consult_vip_499";

const LOCAL_CHAT_BACKUP_PREFIX = "bgn_consultation_chat_history_";
const AUTOPLAY_PREF_KEY = "bgn_consult_autoplay_replies";
const SUPPORTED_LANG_CODES = new Set<ConsultationLanguage>(["kn", "en", "hi", "te", "ta", "ml", "mr"]);

interface ChatExtraLocale {
  synthesizingVoice: string;
  seekBack10: string;
  seekFwd10: string;
  sendRefinedBtn: string;
  panchangaQrCta: string;
  sampoornaDesc: string;
  panchangaQrDesc: string;
  instantCheckoutBtn: string;
  whatsappRequestTab: string;
  instantFamilyTab: string;
  familySingleTierLabel: string;
  familyPackTierLabel: string;
  familyLinkReadyTitle: string;
  openSessionLinkBtn: string;
  copySessionLinkBtn: string;
  shareWhatsAppLinkBtn: string;
  referralRewardBadgeTitle: string;
  referralRewardBadgeDesc: string;
  rateInlineTitle: string;
  rateInlineThanks: string;
  paymentProcessing: string;
  razorpayUnavailableHint: string;
  previewStarterPatrikaBtn: string;
  formNameLabel: string;
  formDobLabel: string;
  formTobLabel: string;
  formPlaceLabel: string;
  formPhoneLabel: string;
  formLangLabel: string;
  pkgTrialTitle: string;
  pkgTrialDesc: string;
  pkgStandardTitle: string;
  pkgStandardDesc: string;
  pkgVipTitle: string;
  pkgVipDesc: string;
  recommendedBadge: string;
  paymentSuccessResumed: string;
  formRequiredError: string;
  phoneInvalidInline: string;
  haveLinkHint: string;
  upiDirectTitle: string;
}

const CHAT_EXTRA_I18N: Record<ConsultationLanguage, ChatExtraLocale> = {
  kn: {
    synthesizingVoice: "ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    seekBack10: "-10ಸೆ",
    seekFwd10: "+10ಸೆ",
    sendRefinedBtn: "➤ ಕಳುಹಿಸಿ",
    panchangaQrCta: "📅 ೩೦-ದಿನಗಳ ವೈಯಕ್ತಿಕ ಪಂಚಾಂಗ QR ಬುಕ್ ಮಾಡಿ",
    sampoornaDesc: "೨೫ ಅಧ್ಯಾಯಗಳ ಸಂಪೂರ್ಣ ಜೀವನ ವರದಿ (₹249)",
    panchangaQrDesc: "ದೈನಂದಿನ ತಾರಾಬಲ, ಚಂದ್ರಬಲ & ಶುಭ ಮುಹೂರ್ತ ಕ್ಯಾಲೆಂಡರ್",
    instantCheckoutBtn: "⚡ ತಕ್ಷಣ ಆನ್‌ಲೈನ್ ಪಾವತಿ & ಲಿಂಕ್ ಪಡೆಯಿರಿ",
    whatsappRequestTab: "💬 ವಾಟ್ಸಾಪ್ / ಕರೆ ಮೂಲಕ",
    instantFamilyTab: "⚡ ತಕ್ಷಣ ಕುಟುಂಬ ಲಿಂಕ್ ರಚಿಸಿ",
    familySingleTierLabel: "ಒಬ್ಬ ಸದಸ್ಯರಿಗೆ ೨೦ ನಿಮಿಷ (₹250)",
    familyPackTierLabel: "ಕುಟುಂಬ ೨-ಪ್ಯಾಕ್ ಉಳಿತಾಯ (₹399)",
    familyLinkReadyTitle: "ಕುಟುಂಬ ಸದಸ್ಯರ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಸಿದ್ಧವಾಗಿದೆ!",
    openSessionLinkBtn: "🚀 ಲಿಂಕ್ ತೆರೆಯಿರಿ",
    copySessionLinkBtn: "📋 ಲಿಂಕ್ ನಕಲಿಸಿ",
    shareWhatsAppLinkBtn: "📲 ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ",
    referralRewardBadgeTitle: "🎁 ಕುಟುಂಬ ಆಶೀರ್ವಾದ ರೆಫರಲ್ ಬಹುಮಾನ ಸಕ್ರಿಯ!",
    referralRewardBadgeDesc: "ನಿಮ್ಮ ೪-೫★ ಆಶೀರ್ವಾದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು! ಕುಟುಂಬ ಸದಸ್ಯರಿಗೆ ₹399 (೨ ಲಿಂಕ್) ಆದ್ಯತೆಯ ಕೊಡುಗೆ ಲಭ್ಯವಿದೆ.",
    rateInlineTitle: "🌟 ಶ್ರೀರಾಮ್ ಪಂಡಿತರ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ನಿಮ್ಮ ರೇಟಿಂಗ್ ನೀಡಿ",
    rateInlineThanks: "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಲಾಗಿದೆ.",
    paymentProcessing: "ಪಾವತಿ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...",
    razorpayUnavailableHint: "ಪ್ರಸ್ತುತ ಆನ್‌ಲೈನ್ Razorpay ಗೇಟ್‌ವೇ ಆಫ್‌ಲೈನ್/ಪರೀಕ್ಷಾ ಮೋಡ್‌ನಲ್ಲಿದೆ. ನೇರ UPI (9108135387@ybl) ಅಥವಾ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಅವರಿಗೆ ವಾಟ್ಸಾಪ್ ಮಾಡಿ — ಅಥವಾ ಕೆಳಗಿನ ಉಚಿತ ಜನ್ಮ ಪತ್ರಿಕೆ ಪರಿಚಯವನ್ನು ನೋಡಿ.",
    previewStarterPatrikaBtn: "✨ ಜನ್ಮ ಪತ್ರಿಕೆ & ಪರಿಚಯ ಪೂರ್ವವೀಕ್ಷಣೆ ತೆರೆಯಿರಿ",
    formNameLabel: "ಭಕ್ತರ ಹೆಸರು",
    formDobLabel: "ಜನ್ಮ ದಿನಾಂಕ",
    formTobLabel: "ಜನ್ಮ ಸಮಯ",
    formPlaceLabel: "ಜನ್ಮ ಸ್ಥಳ",
    formPhoneLabel: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (೧೦ ಅಂಕಿ)",
    formLangLabel: "ಸಮಾಲೋಚನೆ ಭಾಷೆ",
    pkgTrialTitle: "₹49 ಆರಂಭಿಕ ಪತ್ರಿಕೆ ಪ್ಯಾಕ್",
    pkgTrialDesc: "ಜನ್ಮ ಪತ್ರಿಕೆ + ೬-ಅಂಗ ಪಂಚಾಂಗ + ಮೊದಲ ಜಾತಕ ವಿಶ್ಲೇಷಣೆ",
    pkgStandardTitle: "₹250 ಪೂರ್ಣ ೨೦-ನಿಮಿಷ ಲೈವ್ ಸಮಾಲೋಚನೆ",
    pkgStandardDesc: "ಧ್ವನಿ & ಚಾಟ್ ಪ್ರಶ್ನೋತ್ತರ + ೪-ಪಾದ ಕಾಲಚಕ್ರ + ೬ ಗಂಟೆ PDF",
    pkgVipTitle: "₹499 VIP ಸಮಾಲೋಚನೆ + ೨೫-ಅಧ್ಯಾಯ ಸಂಪೂರ್ಣ PDF",
    pkgVipDesc: "೨೦-ನಿಮಿಷ ನೇರ ಸಮಾಲೋಚನೆ + ಸಂಪೂರ್ಣ ೨೫ ಅಧ್ಯಾಯಗಳ ವರದಿ",
    recommendedBadge: "ಅತ್ಯಂತ ಜನಪ್ರಿಯ",
    paymentSuccessResumed: "✓ +೧೦ ನಿಮಿಷಗಳ ಸಮಾಲೋಚನೆ ತಕ್ಷಣ ಪುನರಾರಂಭಗೊಂಡಿದೆ!",
    formRequiredError: "ದಯವಿಟ್ಟು ಹೆಸರು, ಜನ್ಮ ದಿನಾಂಕ, ಸಮಯ ಮತ್ತು ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ.",
    phoneInvalidInline: "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ೧೦ ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    haveLinkHint: "ಈಗಾಗಲೇ ಲಿಂಕ್ ಇದೆಯೇ? ನಿಮ್ಮ ಅಧಿಕೃತ ಸಮಾಲೋಚನೆ URL ಅನ್ನು ನೇರವಾಗಿ ತೆರೆಯಿರಿ.",
    upiDirectTitle: "ನೇರ UPI ಪಾವತಿ: 9108135387@ybl • ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362)"
  },
  en: {
    synthesizingVoice: "Synthesizing voice...",
    seekBack10: "-10s",
    seekFwd10: "+10s",
    sendRefinedBtn: "➤ Send Now",
    panchangaQrCta: "📅 Book 1-Month Personal Panchanga QR",
    sampoornaDesc: "Complete 25-Chapter Life Blueprint PDF (₹249)",
    panchangaQrDesc: "Daily Tarabala, Chandrabala & auspicious calendar sync",
    instantCheckoutBtn: "⚡ Pay & Launch Link Instantly",
    whatsappRequestTab: "💬 WhatsApp / Call Priest",
    instantFamilyTab: "⚡ Instant Family Checkout",
    familySingleTierLabel: "Single Member 20-Min Live (₹250)",
    familyPackTierLabel: "Family 2-Pack Value (₹399)",
    familyLinkReadyTitle: "Family Member Consultation Link Ready!",
    openSessionLinkBtn: "🚀 Open Session Link",
    copySessionLinkBtn: "📋 Copy Link",
    shareWhatsAppLinkBtn: "📲 Share via WhatsApp",
    referralRewardBadgeTitle: "🎁 Family Blessing Referral Unlocked!",
    referralRewardBadgeDesc: "Thank you for your 4–5★ blessing! Unlock priority ₹399 Family 2-Pack sessions for your loved ones.",
    rateInlineTitle: "🌟 Share Quick Blessing & Rating for Shreeram Pandit",
    rateInlineThanks: "Thank you! Your review has been recorded.",
    paymentProcessing: "Opening secure checkout...",
    razorpayUnavailableHint: "Online Razorpay checkout is in test/offline mode on this server. You may complete via UPI (9108135387@ybl) or WhatsApp Shreeram Pandit (9972339362), or open the free Birth Patrika preview below.",
    previewStarterPatrikaBtn: "✨ Open Starter Birth Patrika Preview",
    formNameLabel: "Full Name",
    formDobLabel: "Date of Birth",
    formTobLabel: "Time of Birth",
    formPlaceLabel: "Place of Birth",
    formPhoneLabel: "WhatsApp Mobile (10 Digits)",
    formLangLabel: "Consultation Language",
    pkgTrialTitle: "₹49 Starter Preview",
    pkgTrialDesc: "Birth Patrika + 6-Anga Panchanga + First Chart Hook",
    pkgStandardTitle: "₹250 Standard 20-Min Live",
    pkgStandardDesc: "Full 20-Min Voice/Chat Q&A + 4-Pada Clock + 6-Hr PDF",
    pkgVipTitle: "₹499 VIP Live + 25-Ch Sampoorna PDF",
    pkgVipDesc: "Full 20-Min Live Session + 25-Chapter Master Report PDF",
    recommendedBadge: "MOST POPULAR",
    paymentSuccessResumed: "✓ +10 minutes added! Your live consultation has resumed.",
    formRequiredError: "Please enter Name, Date of Birth, Time of Birth, and Birth Place.",
    phoneInvalidInline: "Please enter a valid 10-digit mobile number.",
    haveLinkHint: "Already have a priest consultation link? Open that dedicated URL directly.",
    upiDirectTitle: "Direct UPI: 9108135387@ybl • Shreeram Pandit (9972339362)"
  },
  hi: {
    synthesizingVoice: "आवाज़ तैयार हो रही है...",
    seekBack10: "-10से",
    seekFwd10: "+10से",
    sendRefinedBtn: "➤ अभी भेजें",
    panchangaQrCta: "📅 ३०-दिन का व्यक्तिगत पंचांग QR बुक करें",
    sampoornaDesc: "२५-अध्याय संपूर्ण जीवन कुंडली रिपोर्ट (₹249)",
    panchangaQrDesc: "दैनिक ताराबल, चंद्रबल और शुभ मुहूर्त कैलेंडर",
    instantCheckoutBtn: "⚡ तुरंत भुगतान करें और लिंक प्राप्त करें",
    whatsappRequestTab: "💬 व्हाट्सएप / कॉल द्वारा",
    instantFamilyTab: "⚡ त्वरित परिवार बुकिंग",
    familySingleTierLabel: "१ सदस्य २०-मिनट परामर्श (₹250)",
    familyPackTierLabel: "परिवार २-पैक बचत (₹399)",
    familyLinkReadyTitle: "परिवार के सदस्य का परामर्श लिंक तैयार है!",
    openSessionLinkBtn: "🚀 लिंक खोलें",
    copySessionLinkBtn: "📋 लिंक कॉपी करें",
    shareWhatsAppLinkBtn: "📲 व्हाट्सएप पर भेजें",
    referralRewardBadgeTitle: "🎁 पारिवारिक आशीर्वाद रेफ़रल सक्रिय!",
    referralRewardBadgeDesc: "आपके ४–५★ आशीर्वाद के लिए धन्यवाद! प्रियजनों हेतु ₹399 परिवार २-पैक प्राथमिकता पर उपलब्ध है।",
    rateInlineTitle: "🌟 श्रीराम पंडित जी के परामर्श को रेटिंग दें",
    rateInlineThanks: "धन्यवाद! आपकी समीक्षा सहेज ली गई है।",
    paymentProcessing: "सुरक्षित भुगतान खुल रहा है...",
    razorpayUnavailableHint: "इस सर्वर पर ऑनलाइन Razorpay परीक्षण/ऑफ़लाइन मोड में है। आप सीधे UPI (9108135387@ybl) या श्रीराम पंडित (9972339362) से संपर्क कर सकते हैं, या नीचे निःशुल्क जन्म पत्रिका पूर्वावलोकन खोलें।",
    previewStarterPatrikaBtn: "✨ प्रारंभिक जन्म पत्रिका पूर्वावलोकन खोलें",
    formNameLabel: "भक्त का नाम",
    formDobLabel: "जन्म तिथि",
    formTobLabel: "जन्म समय",
    formPlaceLabel: "जन्म स्थान",
    formPhoneLabel: "मोबाइल नंबर (१० अंक)",
    formLangLabel: "परामर्श भाषा",
    pkgTrialTitle: "₹49 प्रारंभिक पत्रिका पैक",
    pkgTrialDesc: "जन्म पत्रिका + ६-अंग पंचांग + प्रथम कुंडली संकेत",
    pkgStandardTitle: "₹250 पूर्ण २०-मिनट लाइव परामर्श",
    pkgStandardDesc: "ध्वनि व चैट प्रश्नोत्तर + ४-पाद कालचक्र + ६ घंटे PDF",
    pkgVipTitle: "₹499 VIP परामर्श + २५-अध्याय संपूर्ण PDF",
    pkgVipDesc: "२०-मिनट लाइव सत्र + २५-अध्याय संपूर्ण जन्मपत्रिका PDF",
    recommendedBadge: "सर्वाधिक लोकप्रिय",
    paymentSuccessResumed: "✓ +१० मिनट जोड़े गए! आपका लाइव सत्र पुनः प्रारंभ हो गया है।",
    formRequiredError: "कृपया नाम, जन्म तिथि, जन्म समय और जन्म स्थान भरें।",
    phoneInvalidInline: "कृपया मान्य १० अंकों का मोबाइल नंबर दर्ज करें।",
    haveLinkHint: "यदि आपके पास पहले से लिंक है, तो कृपया वही समर्पित लिंक खोलें।",
    upiDirectTitle: "सीधा UPI: 9108135387@ybl • श्रीराम पंडित (9972339362)"
  },
  te: {
    synthesizingVoice: "ధ్వని సిద్ధమవుతోంది...",
    seekBack10: "-10సె",
    seekFwd10: "+10సె",
    sendRefinedBtn: "➤ ఇప్పుడే పంపండి",
    panchangaQrCta: "📅 30-రోజుల వ్యక్తిగత పంచాంగ QR బుక్ చేయండి",
    sampoornaDesc: "25-అధ్యాయాల సంపూర్ణ జీవిత నివేదిక (₹249)",
    panchangaQrDesc: "రోజువారీ తారాబలం, చంద్రబలం & శుభ ముహూర్త క్యాలెండర్",
    instantCheckoutBtn: "⚡ వెంటనే చెల్లించి లింక్ పొందండి",
    whatsappRequestTab: "💬 వాట్సాప్ / కాల్ ద్వారా",
    instantFamilyTab: "⚡ తక్షణ కుటుంబ బుకింగ్",
    familySingleTierLabel: "ఒక్కరికి 20-నిమిషాల సంప్రదింపు (₹250)",
    familyPackTierLabel: "కుటుంబ 2-ప్యాక్ ఆఫర్ (₹399)",
    familyLinkReadyTitle: "కుటుంబ సభ్యుల సంప్రదింపు లింక్ సిద్ధంగా ఉంది!",
    openSessionLinkBtn: "🚀 లింక్ తెరవండి",
    copySessionLinkBtn: "📋 లింక్ కాపీ చేయండి",
    shareWhatsAppLinkBtn: "📲 వాట్సాప్‌లో షేర్ చేయండి",
    referralRewardBadgeTitle: "🎁 కుటుంబ ఆశీర్వాద రిఫరల్ అన్‌లాక్ అయింది!",
    referralRewardBadgeDesc: "మీ 4–5★ ఆశీర్వాదానికి ధన్యవాదాలు! కుటుంబ సభ్యులకు ₹399 (2 లింక్‌లు) ప్రాధాన్యత అందుబాటులో ఉంది.",
    rateInlineTitle: "🌟 శ్రీరామ్ పండిత్ మార్గదర్శకత్వానికి రేటింగ్ ఇవ్వండి",
    rateInlineThanks: "ధన్యవాదాలు! మీ అభిప్రాయం నమోదైంది.",
    paymentProcessing: "చెల్లింపు ప్రారంభమవుతోంది...",
    razorpayUnavailableHint: "ఈ సర్వర్‌లో ఆన్‌లైన్ Razorpay పరీక్ష/ఆఫ్‌లైన్ మోడ్‌లో ఉంది. నేరుగా UPI (9108135387@ybl) లేదా శ్రీరామ్ పండిత్ (9972339362)ను సంప్రదించవచ్చు లేదా క్రింది ఉచిత జన్మ పత్రిక ప్రివ్యూ చూడవచ్చు.",
    previewStarterPatrikaBtn: "✨ ప్రారంభ జన్మ పత్రిక ప్రివ్యూ తెరవండి",
    formNameLabel: "భక్తుని పేరు",
    formDobLabel: "పుట్టిన తేదీ",
    formTobLabel: "పుట్టిన సమయం",
    formPlaceLabel: "పుట్టిన స్థలం",
    formPhoneLabel: "మొబైల్ నంబర్ (10 అంకెలు)",
    formLangLabel: "సంప్రదింపు భాష",
    pkgTrialTitle: "₹49 ప్రారంభ పత్రిక ప్యాక్",
    pkgTrialDesc: "జన్మ పత్రిక + 6-అంగ పంచాంగం + మొదటి జాతక సూచన",
    pkgStandardTitle: "₹250 పూర్తి 20-నిమిషాల లైవ్ సంప్రదింపు",
    pkgStandardDesc: "ధ్వని & చాట్ ప్రశ్నోత్తరాలు + 4-పాద గడియారం + 6గం PDF",
    pkgVipTitle: "₹499 VIP లైవ్ + 25-అధ్యాయ సంపూర్ణ PDF",
    pkgVipDesc: "20-నిమిషాల లైవ్ సెషన్ + 25-అధ్యాయాల సంపూర్ణ నివేదిక PDF",
    recommendedBadge: "అత్యంత ఆదరణ",
    paymentSuccessResumed: "✓ +10 నిమిషాలు జోడించబడ్డాయి! మీ లైవ్ సంప్రదింపు కొనసాగింది.",
    formRequiredError: "దయచేసి పేరు, పుట్టిన తేదీ, సమయం మరియు స్థలం నమోదు చేయండి.",
    phoneInvalidInline: "దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.",
    haveLinkHint: "ఇప్పటికే లింక్ ఉంటే ఆ ప్రత్యేక లింక్‌ను నేరుగా తెరవండి.",
    upiDirectTitle: "నేరుగా UPI: 9108135387@ybl • శ్రీరామ్ పండిత్ (9972339362)"
  },
  ta: {
    synthesizingVoice: "குரல் தயாராகிறது...",
    seekBack10: "-10வி",
    seekFwd10: "+10வி",
    sendRefinedBtn: "➤ உடனே அனுப்புக",
    panchangaQrCta: "📅 30-நாள் தனிப்பட்ட பஞ்சாங்க QR பதிவு செய்க",
    sampoornaDesc: "25-அத்தியாய முழு ஜாதக அறிக்கை (₹249)",
    panchangaQrDesc: "தினசரி தாராபலம், சந்திரபலம் & சுப முகூர்த்த நாட்காட்டி",
    instantCheckoutBtn: "⚡ உடனே பணம் செலுத்தி இணைப்பு பெறுக",
    whatsappRequestTab: "💬 வாட்ஸ்அப் / அழைப்பு மூலம்",
    instantFamilyTab: "⚡ உடனடி குடும்ப முன்பதிவு",
    familySingleTierLabel: "ஒருவருக்கு 20-நிமிட ஆலோசனை (₹250)",
    familyPackTierLabel: "குடும்ப 2-பேக் சலுகை (₹399)",
    familyLinkReadyTitle: "குடும்ப உறுப்பினர் ஆலோசனை இணைப்பு தயார்!",
    openSessionLinkBtn: "🚀 இணைப்பைத் திற",
    copySessionLinkBtn: "📋 இணைப்பை நகலெடு",
    shareWhatsAppLinkBtn: "📲 வாட்ஸ்அப்பில் பகிர்",
    referralRewardBadgeTitle: "🎁 குடும்ப ஆசி பரிந்துரை சலுகை திறக்கப்பட்டது!",
    referralRewardBadgeDesc: "உங்கள் 4–5★ மதிப்பீட்டிற்கு நன்றி! குடும்பத்தினருக்கு ₹399 (2 இணைப்புகள்) முன்னுரிமை சலுகை உள்ளது.",
    rateInlineTitle: "🌟 ஸ்ரீராம் பண்டிதர் ஆலோசனைக்கு மதிப்பீடு வழங்கவும்",
    rateInlineThanks: "நன்றி! உங்கள் கருத்து பதிவு செய்யப்பட்டது.",
    paymentProcessing: "பாதுகாப்பான கட்டணம் திறக்கிறது...",
    razorpayUnavailableHint: "இந்த சர்வரில் Razorpay சோதனை/ஆஃப்லைன் நிலையில் உள்ளது. நேரடி UPI (9108135387@ybl) அல்லது ஸ்ரீராம் பண்டிதரை (9972339362) தொடர்பு கொள்ளவும் அல்லது கீழே இலவச ஜாதக முன்னோட்டத்தைத் திறக்கவும்.",
    previewStarterPatrikaBtn: "✨ தொடக்க பிறந்த பத்திரிகை முன்னோட்டத்தைத் திற",
    formNameLabel: "பக்தர் பெயர்",
    formDobLabel: "பிறந்த தேதி",
    formTobLabel: "பிறந்த நேரம்",
    formPlaceLabel: "பிறந்த இடம்",
    formPhoneLabel: "மொபைல் எண் (10 இலக்கம்)",
    formLangLabel: "ஆலோசனை மொழி",
    pkgTrialTitle: "₹49 தொடக்கப் பத்திரிகை",
    pkgTrialDesc: "பிறந்த பத்திரிகை + 6-அங்க பஞ்சாங்கம் + முதல் ஜாதகக் குறிப்பு",
    pkgStandardTitle: "₹250 முழு 20-நிமிட நேரலை ஆலோசனை",
    pkgStandardDesc: "குரல் & உரை கேள்வி-பதில் + 4-பாத கடிகாரம் + 6மணி PDF",
    pkgVipTitle: "₹499 VIP நேரலை + 25-அத்தியாய சம்பூர்ண PDF",
    pkgVipDesc: "20-நிமிட நேரலை + 25-அத்தியாய முழு அறிக்கை PDF",
    recommendedBadge: "மிகவும் பிரபலமானது",
    paymentSuccessResumed: "✓ +10 நிமிடங்கள் சேர்க்கப்பட்டன! நேரலை அமர்வு தொடர்கிறது.",
    formRequiredError: "தயவுசெய்து பெயர், பிறந்த தேதி, நேரம் மற்றும் இடத்தை உள்ளிடவும்.",
    phoneInvalidInline: "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
    haveLinkHint: "ஏற்கனவே இணைப்பு இருந்தால் அந்த பிரத்யேக இணைப்பை நேரடியாகத் திறக்கவும்.",
    upiDirectTitle: "நேரடி UPI: 9108135387@ybl • ஸ்ரீராம் பண்டிதர் (9972339362)"
  },
  ml: {
    synthesizingVoice: "ശബ്ദം തയ്യാറാകുന്നു...",
    seekBack10: "-10സെ",
    seekFwd10: "+10സെ",
    sendRefinedBtn: "➤ ഇപ്പോൾ അയക്കുക",
    panchangaQrCta: "📅 30-ദിവസത്തെ വ്യക്തിഗത പഞ്ചാംഗ QR ബുക്ക് ചെയ്യുക",
    sampoornaDesc: "25-അധ്യായ സമ്പൂർണ്ണ ജീവിത റിപ്പോർട്ട് (₹249)",
    panchangaQrDesc: "ദൈനംദിന താരാബലം, ചന്ദ്രബലം & ശുഭ മുഹൂർത്ത കലണ്ടർ",
    instantCheckoutBtn: "⚡ ഉടൻ പണമടച്ച് ലിങ്ക് നേടുക",
    whatsappRequestTab: "💬 വാട്സാപ്പ് / കോൾ വഴി",
    instantFamilyTab: "⚡ തൽക്ഷണ കുടുംബ ബുക്കിംഗ്",
    familySingleTierLabel: "ഒരാൾക്ക് 20-മിനിറ്റ് കൺസൾട്ടേഷൻ (₹250)",
    familyPackTierLabel: "കുടുംബ 2-പാക്ക് ഓഫർ (₹399)",
    familyLinkReadyTitle: "കുടുംബാംഗത്തിന്റെ കൺസൾട്ടേഷൻ ലിങ്ക് തയ്യാറാണ്!",
    openSessionLinkBtn: "🚀 ലിങ്ക് തുറക്കുക",
    copySessionLinkBtn: "📋 ലിങ്ക് പകർത്തുക",
    shareWhatsAppLinkBtn: "📲 വാട്സാപ്പിൽ പങ്കിടുക",
    referralRewardBadgeTitle: "🎁 കുടുംബ അനുഗ്രഹ റഫറൽ സമ്മാനം തുറന്നു!",
    referralRewardBadgeDesc: "നിങ്ങളുടെ 4–5★ അനുഗ്രഹത്തിന് നന്ദി! പ്രിയപ്പെട്ടവർക്കായി ₹399 (2 ലിങ്കുകൾ) മുൻഗണനാ പാക്കേജ് ലഭ്യമാണ്.",
    rateInlineTitle: "🌟 ശ്രീറാം പണ്ഡിറ്റിന്റെ മാർഗ്ഗനിർദ്ദേശത്തിന് റേറ്റിംഗ് നൽകുക",
    rateInlineThanks: "നന്ദി! നിങ്ങളുടെ അഭിപ്രായം രേഖപ്പെടുത്തി.",
    paymentProcessing: "പേയ്മെന്റ് ഗേറ്റ്‌വേ തുറക്കുന്നു...",
    razorpayUnavailableHint: "ഈ സെർവറിൽ ഓൺലൈൻ Razorpay പരീക്ഷണ/ഓഫ്‌ലൈൻ മോഡിലാണ്. നേരിട്ട് UPI (9108135387@ybl) വഴിയോ ശ്രീറാം പണ്ഡിറ്റിനെ (9972339362) വിളിച്ചോ തുടരാം, അല്ലെങ്കിൽ താഴെ സൗജന്യ ജന്മപത്രിക പ്രിവ്യൂ തുറക്കാം.",
    previewStarterPatrikaBtn: "✨ ജന്മപത്രിക പ്രിവ്യൂ തുറക്കുക",
    formNameLabel: "പേര്",
    formDobLabel: "ജനന തീയതി",
    formTobLabel: "ജനന സമയം",
    formPlaceLabel: "ജനന സ്ഥലം",
    formPhoneLabel: "മൊബൈൽ നമ്പർ (10 അക്കം)",
    formLangLabel: "കൺസൾട്ടേഷൻ ഭാഷ",
    pkgTrialTitle: "₹49 സ്റ്റാർട്ടർ പ്രിവ്യൂ",
    pkgTrialDesc: "ജന്മപത്രിക + 6-അംഗ പഞ്ചാംഗം + പ്രാഥമിക ജാതക സൂചന",
    pkgStandardTitle: "₹250 പൂർണ്ണ 20-മിനിറ്റ് ലൈവ് കൺസൾട്ടേഷൻ",
    pkgStandardDesc: "ശബ്ദവും ചാറ്റും ചോദ്യോത്തരം + 4-പാദ ഘടികാരം + 6മണി PDF",
    pkgVipTitle: "₹499 VIP ലൈവ് + 25-അധ്യായ സമ്പൂർണ്ണ PDF",
    pkgVipDesc: "20-മിനിറ്റ് ലൈവ് സെഷൻ + 25-അധ്യായ സമ്പൂർണ്ണ റിപ്പോർട്ട് PDF",
    recommendedBadge: "ഏറ്റവും ജനപ്രിയം",
    paymentSuccessResumed: "✓ +10 മിനിറ്റ് ചേർത്തു! ലൈവ് സെഷൻ പുനരാരംഭിച്ചു.",
    formRequiredError: "ദയവായി പേര്, ജനന തീയതി, സമയം, സ്ഥലം എന്നിവ നൽകുക.",
    phoneInvalidInline: "സാധുവായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.",
    haveLinkHint: "നിങ്ങളുടെ പക്കൽ ലിങ്ക് ഉണ്ടെങ്കിൽ അത് നേരിട്ട് തുറക്കുക.",
    upiDirectTitle: "നേരിട്ട് UPI: 9108135387@ybl • ശ്രീറാം പണ്ഡിറ്റ് (9972339362)"
  },
  mr: {
    synthesizingVoice: "आवाज तयार होत आहे...",
    seekBack10: "-10से",
    seekFwd10: "+10से",
    sendRefinedBtn: "➤ आत्ता पाठवा",
    panchangaQrCta: "📅 ३०-दिवसांचे वैयक्तिक पंचांग QR बुक करा",
    sampoornaDesc: "२५-अध्याय संपूर्ण जीवन कुंडली अहवाल (₹249)",
    panchangaQrDesc: "दैनिक ताराबल, चंद्रबल व शुभ मुहूर्त दिनदर्शिका",
    instantCheckoutBtn: "⚡ त्वरित ऑनलाइन पेमेंट करा व लिंक मिळवा",
    whatsappRequestTab: "💬 व्हॉट्सअॅप / कॉलद्वारे",
    instantFamilyTab: "⚡ त्वरित कुटुंब बुकिंग",
    familySingleTierLabel: "एका सदस्यासाठी २०-मिनिटे सत्र (₹250)",
    familyPackTierLabel: "कुटुंब २-पॅक सवलत (₹399)",
    familyLinkReadyTitle: "कुटुंबातील सदस्याची सल्लामसलत लिंक तयार आहे!",
    openSessionLinkBtn: "🚀 लिंक उघडा",
    copySessionLinkBtn: "📋 लिंक कॉपी करा",
    shareWhatsAppLinkBtn: "📲 व्हॉट्सअॅपवर शेअर करा",
    referralRewardBadgeTitle: "🎁 कौटुंबिक आशीर्वाद रेफरल बक्षीस सक्रिय!",
    referralRewardBadgeDesc: "आपल्या ४–५★ आशीर्वादाबद्दल धन्यवाद! कुटुंबासाठी ₹399 (२ लिंक) प्राधान्य ऑफर उपलब्ध आहे.",
    rateInlineTitle: "🌟 श्रीराम पंडित यांच्या मार्गदर्शनाला रेटिंग द्या",
    rateInlineThanks: "धन्यवाद! तुमचा अभिप्राय जतन केला आहे.",
    paymentProcessing: "सुरक्षित पेमेंट सुरू होत आहे...",
    razorpayUnavailableHint: "या सर्व्हरवर ऑनलाइन Razorpay चाचणी/ऑफलाइन मोडमध्ये आहे. आपण थेट UPI (9108135387@ybl) किंवा श्रीराम पंडित (9972339362) यांच्याशी संपर्क साधू शकता, किंवा खाली मोफत जन्मपत्रिका पूर्वावलोकन उघडा.",
    previewStarterPatrikaBtn: "✨ प्रारंभिक जन्मपत्रिका पूर्वावलोकन उघडा",
    formNameLabel: "भक्ताचे नाव",
    formDobLabel: "जन्म तारीख",
    formTobLabel: "जन्म वेळ",
    formPlaceLabel: "जन्म ठिकाण",
    formPhoneLabel: "मोबाईल नंबर (१० अंक)",
    formLangLabel: "सल्लामसलत भाषा",
    pkgTrialTitle: "₹49 प्रारंभिक पत्रिका पॅक",
    pkgTrialDesc: "जन्मपत्रिका + ६-अंग पंचांग + पहिले कुंडली संकेत",
    pkgStandardTitle: "₹250 पूर्ण २०-मिनिटे थेट सल्लामसलत",
    pkgStandardDesc: "आवाज व चॅट प्रश्नोत्तरे + ४-पाद घड्याळ + ६ तास PDF",
    pkgVipTitle: "₹499 VIP थेट + २५-अध्याय संपूर्ण PDF",
    pkgVipDesc: "२०-मिनिटे थेट सत्र + २५-अध्याय संपूर्ण अहवाल PDF",
    recommendedBadge: "सर्वाधिक लोकप्रिय",
    paymentSuccessResumed: "✓ +१० मिनिटे वाढवली! आपले थेट सत्र पुन्हा सुरू झाले आहे.",
    formRequiredError: "कृपया नाव, जन्म तारीख, वेळ आणि ठिकाण प्रविष्ट करा.",
    phoneInvalidInline: "कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा.",
    haveLinkHint: "जर तुमच्याकडे आधीच लिंक असेल तर ती थेट उघडा.",
    upiDirectTitle: "थेट UPI: 9108135387@ybl • श्रीराम पंडित (9972339362)"
  }
};

function mapTierToPackageTier(tier: SelfServePackageId | "consult_family2_399"): ConsultationPackageTier {
  if (tier === "consult_trial_49") return "trial";
  if (tier === "consult_vip_499") return "vip";
  if (tier === "consult_family2_399") return "family";
  return "standard";
}

function mapTierAmountInr(tier: SelfServePackageId | "consult_family2_399" | "consult_ext10_99"): number {
  if (tier === "consult_trial_49") return 49;
  if (tier === "consult_ext10_99") return 99;
  if (tier === "consult_family2_399") return 399;
  if (tier === "consult_vip_499") return 499;
  return 250;
}

function normalizeIncomingLang(raw?: string | null): ConsultationLanguage {
  const c = (raw || "").trim().slice(0, 2).toLowerCase() as ConsultationLanguage;
  return SUPPORTED_LANG_CODES.has(c) ? c : "kn";
}

function normalizeIncomingTier(raw?: string | null): SelfServePackageId {
  const v = (raw || "").trim().toLowerCase();
  if (v === "trial" || v === "consult_trial_49" || v === "49") return "consult_trial_49";
  if (v === "vip" || v === "consult_vip_499" || v === "499") return "consult_vip_499";
  return "consult_250";
}

export const ConsultationChatPage: React.FC<Props> = ({ sessionId }) => {
  const kundliStoreSession = useKundliViewerStore((state) => state.session);
  const kundliDraftInput = useKundliViewerStore((state) => state.draftInput);

  const [noTokenProvided, setNoTokenProvided] = useState(false);

  const [session, setSession] = useState<ConsultationSession | null>(null);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const sessionRef = useRef<ConsultationSession | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const [loadingSession, setLoadingSession] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isTampered, setIsTampered] = useState<boolean>(false);

  // Self-Serve Booking Funnel State (replaces dead-end noTokenProvided screen)
  const [bookName, setBookName] = useState<string>("");
  const [bookDob, setBookDob] = useState<string>("1995-05-15");
  const [bookTob, setBookTob] = useState<string>("10:30");
  const [bookPlace, setBookPlace] = useState<string>("Gokarna");
  const [bookLat, setBookLat] = useState<number>(14.5479);
  const [bookLng, setBookLng] = useState<number>(74.3188);
  const [bookPhone, setBookPhone] = useState<string>("");
  const [bookGender, setBookGender] = useState<ConsultationGender>("unspecified");
  const [bookLang, setBookLang] = useState<ConsultationLanguage>("kn");
  const [bookTier, setBookTier] = useState<SelfServePackageId>("consult_250");
  const [bookingBusy, setBookingBusy] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingFallbackHint, setBookingFallbackHint] = useState<boolean>(false);

  // Timer State
  const [remainingSeconds, setRemainingSeconds] = useState<number>(1200);
  const [readGraceSeconds, setReadGraceSeconds] = useState<number>(0);
  const [showContactModal, setShowContactModal] = useState<boolean>(false);
  const [startingTimer, setStartingTimer] = useState<boolean>(false);
  const [panchangaProfile, setPanchangaProfile] = useState<DevoteePanchangaProfile | null>(null);
  const [actionBannerError, setActionBannerError] = useState<string | null>(null);
  const [actionSuccessToast, setActionSuccessToast] = useState<string | null>(null);

  const showErrorBanner = useCallback((msg: string) => {
    setActionBannerError(msg);
    setTimeout(() => {
      setActionBannerError((prev) => (prev === msg ? null : prev));
    }, 6000);
  }, []);

  const showSuccessBanner = useCallback((msg: string) => {
    setActionSuccessToast(msg);
    setTimeout(() => {
      setActionSuccessToast((prev) => (prev === msg ? null : prev));
    }, 5500);
  }, []);

  // Contact & Gender State (Step 1)
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [selectedGender, setSelectedGender] = useState<ConsultationGender>("unspecified");
  const [inlinePhoneError, setInlinePhoneError] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);
  const [savingContact, setSavingContact] = useState(false);

  // Bonus Minute & Paid Extension State
  const [showBonusBanner, setShowBonusBanner] = useState<boolean>(false);
  const [claimingBonus, setClaimingBonus] = useState<boolean>(false);
  const [isTopUpBusy, setIsTopUpBusy] = useState<boolean>(false);
  const [topUpFallbackVisible, setTopUpFallbackVisible] = useState<boolean>(false);

  // Chat State
  const [inputText, setInputText] = useState("");
  const [isVoiceRefinedPreview, setIsVoiceRefinedPreview] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<ConsultationChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatMainRef = useRef<HTMLElement>(null);
  const [showScrollToLatest, setShowScrollToLatest] = useState<boolean>(false);
  const [isTopicsExpanded, setIsTopicsExpanded] = useState<boolean>(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [expandedProofIds, setExpandedProofIds] = useState<Record<string, boolean>>({});
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const toggleProofDrawer = useCallback((messageId: string) => {
    setExpandedProofIds((prev) => ({ ...prev, [messageId]: !prev[messageId] }));
  }, []);

  const adjustTextareaHeight = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(Math.max(scrollHeight, 38), 128)}px`;
    }
  }, []);

  const handleCopyMessage = useCallback((messageId: string, text: string) => {
    const copyToClipboard = async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const textArea = document.createElement("textarea");
          textArea.value = text;
          textArea.style.position = "fixed";
          textArea.style.left = "-999999px";
          textArea.style.top = "-999999px";
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand("copy");
          textArea.remove();
        }
        setCopiedMessageId(messageId);
        setTimeout(() => {
          setCopiedMessageId((prev) => (prev === messageId ? null : prev));
        }, 2000);
      } catch (err) {
        console.error("Failed to copy consultation message:", err);
      }
    };
    void copyToClipboard();
  }, []);

  // Speech Recognition State
  const [isListening, setIsListening] = useState(false);
  const [speechTimerText, setSpeechTimerText] = useState("00:00");
  const [isReviewingQuestion, setIsReviewingQuestion] = useState(false);
  const isReviewingRef = useRef(false);
  const speechEngineRef = useRef<ContinuousSpeechEngine | null>(null);

  // Dedicated Voice Recording Mode & Mobile State
  const [isVoiceRecordMode, setIsVoiceRecordMode] = useState(false);
  const [showTimerDetailsModal, setShowTimerDetailsModal] = useState(false);
  const [show3DPortal, setShow3DPortal] = useState<boolean>(false);
  const portalAutoCheckedRef = useRef<string | null>(null);

  // Text-To-Speech State Machine: "idle" | "loading" | "playing" | "paused"
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [voicePlaybackState, setVoicePlaybackState] = useState<VoicePlaybackState>("idle");
  const [welcomeSampleState, setWelcomeSampleState] = useState<VoicePlaybackState>("idle");
  const [autoPlayReplies, setAutoPlayReplies] = useState<boolean>(() => {
    try {
      return typeof localStorage !== "undefined" && localStorage.getItem(AUTOPLAY_PREF_KEY) === "1";
    } catch {
      return false;
    }
  });
  const activeVoiceCancelRef = useRef<(() => void) | null>(null);
  const playRunTokenRef = useRef<number>(0);

  // Auto-open the Three.js 3D Sacred Sanctuary Portal once per session on real WebGL browsers
  useEffect(() => {
    if (!session || session.status !== "pending") return;
    if (portalAutoCheckedRef.current === session.id) return;
    portalAutoCheckedRef.current = session.id;
    try {
      const seenKey = `bgn_portal_seen_${session.id}`;
      if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(seenKey) === "1") {
        return;
      }
      if (canRenderWebGLPortal()) {
        setShow3DPortal(true);
      }
    } catch {
      // Non-blocking: fall straight through to Patrika welcome card
    }
  }, [session?.id, session?.status]);

  const handleClose3DPortal = useCallback(() => {
    setShow3DPortal(false);
    if (session?.id && typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem(`bgn_portal_seen_${session.id}`, "1");
      } catch {
        // Ignore storage quota / privacy errors
      }
    }
  }, [session?.id]);

  // 5-Star Rating & Referral Reward State (Non-blocking!)
  const [showRatingModal, setShowRatingModal] = useState<boolean>(false);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [ratingComment, setRatingComment] = useState<string>("");
  const [isSubmittingRating, setIsSubmittingRating] = useState<boolean>(false);
  const [ratingToast, setRatingToast] = useState<boolean>(false);
  const [hasSubmittedReview, setHasSubmittedReview] = useState<boolean>(false);
  const [unlockedReferralReward, setUnlockedReferralReward] = useState<boolean>(false);

  // Family Checkout & Booking Modal State
  const [showFamilyBookingModal, setShowFamilyBookingModal] = useState<boolean>(false);
  const [familyModalTab, setFamilyModalTab] = useState<"checkout" | "whatsapp">("checkout");
  const [familyMemberName, setFamilyMemberName] = useState<string>("");
  const [familyMemberDob, setFamilyMemberDob] = useState<string>("1992-05-15");
  const [familyMemberTob, setFamilyMemberTob] = useState<string>("09:30");
  const [familyMemberPlace, setFamilyMemberPlace] = useState<string>("Gokarna");
  const [familyMemberGender, setFamilyMemberGender] = useState<ConsultationGender>("unspecified");
  const [familyMemberLang, setFamilyMemberLang] = useState<ConsultationLanguage>("kn");
  const [familySecondName, setFamilySecondName] = useState<string>("");
  const [familySecondDob, setFamilySecondDob] = useState<string>("");
  const [familySecondTob, setFamilySecondTob] = useState<string>("");
  const [familySecondPlace, setFamilySecondPlace] = useState<string>("");
  const [familySecondGeneratedUrl, setFamilySecondGeneratedUrl] = useState<string | null>(null);
  const [bookTimeUnknown, setBookTimeUnknown] = useState<boolean>(false);
  const [familyPkgTier, setFamilyPkgTier] = useState<"consult_family2_399" | "consult_250">("consult_family2_399");
  const [familyCheckoutBusy, setFamilyCheckoutBusy] = useState<boolean>(false);
  const [familyCheckoutError, setFamilyCheckoutError] = useState<string | null>(null);
  const [familyFallbackVisible, setFamilyFallbackVisible] = useState<boolean>(false);
  const [generatedFamilyLink, setGeneratedFamilyLink] = useState<string | null>(null);
  const [familyLinkCopied, setFamilyLinkCopied] = useState<boolean>(false);

  // Branded Baggona Panchanga PDF Download State
  const consultationPdfRef = useRef<HTMLDivElement | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [pdfToast, setPdfToast] = useState<boolean>(false);

  const geminiApiKey = useAppStore((state) => state.geminiApiKey);

  const stopAllVoicePlayback = useCallback(() => {
    playRunTokenRef.current += 1;
    stopClonedAudio();
    if (activeVoiceCancelRef.current) {
      try {
        activeVoiceCancelRef.current();
      } catch { }
      activeVoiceCancelRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch { }
    }
    setSpeakingMessageId(null);
    setVoicePlaybackState("idle");
    setWelcomeSampleState("idle");
  }, []);

  // Compute Devotee Age & Age × Gender Psychology Profile
  const devoteeAgeYears = useMemo(() => {
    if (!session?.dob) return 30;
    try {
      const [y, m, d] = session.dob.split("-").map(Number);
      const birthDate = new Date(y, (m || 1) - 1, d || 1);
      const now = new Date();
      const diffMs = now.getTime() - birthDate.getTime();
      return Math.max(0, Math.floor(diffMs / (365.25 * 24 * 60 * 60 * 1000)));
    } catch {
      return 30;
    }
  }, [session?.dob]);

  const effectiveGender: ConsultationGender = useMemo(() => {
    if (selectedGender !== "unspecified") return selectedGender;
    return normalizeConsultationGender(session?.gender);
  }, [selectedGender, session?.gender]);

  const agePsychProfile = useMemo(() => {
    return resolveAgePsychologyProfile(devoteeAgeYears, effectiveGender);
  }, [devoteeAgeYears, effectiveGender]);

  const currentLang: ConsultationLanguage = session?.language || "kn";
  const rawFaqChips = useMemo(() => {
    return getLocalizedQuickFaqChips(currentLang, devoteeAgeYears, effectiveGender);
  }, [currentLang, devoteeAgeYears, effectiveGender]);

  const askedQuestionsSet = useMemo(() => {
    return new Set(
      messages
        .filter((m) => m.sender === "user")
        .map((m) => m.text.trim().toLowerCase())
    );
  }, [messages]);

  const lastUserMsg = useMemo(() => {
    const userMsgs = messages.filter((m) => m.sender === "user");
    return userMsgs.length > 0 ? userMsgs[userMsgs.length - 1] : null;
  }, [messages]);

  const lastAstrologerMsg = useMemo(() => {
    const astroMsgs = messages.filter((m) => m.sender === "astrologer");
    return astroMsgs.length > 0 ? astroMsgs[astroMsgs.length - 1] : null;
  }, [messages]);

  const quickFaqChips = useMemo(() => {
    const userMsgCount = messages.filter((m) => m.sender === "user").length;
    if (userMsgCount > 0 && lastAstrologerMsg?.text) {
      const sensedCat =
        lastUserMsg && session
          ? senseAndCategorizeQuestion(lastUserMsg.text, {
            ...session,
            gender: effectiveGender
          }).category
          : undefined;
      const contextualChips = getContextualFollowupChips(
        sensedCat || lastAstrologerMsg.intent || lastAstrologerMsg.text,
        currentLang,
        devoteeAgeYears,
        effectiveGender
      );
      if (contextualChips.length > 0) {
        const filtered = contextualChips.filter((chip) => {
          const qLower = chip.question.trim().toLowerCase();
          for (const asked of askedQuestionsSet) {
            if (asked.includes(qLower) || qLower.includes(asked)) return false;
          }
          return true;
        });
        if (filtered.length > 0) return filtered;
      }
    }

    return rawFaqChips.filter((chip) => {
      const qLower = chip.question.trim().toLowerCase();
      for (const asked of askedQuestionsSet) {
        if (asked.includes(qLower) || qLower.includes(asked)) {
          return false;
        }
      }
      return true;
    });
  }, [
    rawFaqChips,
    askedQuestionsSet,
    messages,
    lastUserMsg,
    lastAstrologerMsg,
    session,
    currentLang,
    devoteeAgeYears,
    effectiveGender
  ]);

  const isDoshaCardFirstOccurrence = useMemo(() => {
    const seen = new Set<string>();
    const map: Record<string, boolean> = {};
    for (const m of messages) {
      if (m.activeDoshaCard?.doshaId) {
        if (!seen.has(m.activeDoshaCard.doshaId)) {
          seen.add(m.activeDoshaCard.doshaId);
          map[m.id] = true;
        } else {
          map[m.id] = false;
        }
      } else if (m.activeDoshaCard) {
        const nameKey = m.activeDoshaCard.doshaName || "general_dosha";
        if (!seen.has(nameKey)) {
          seen.add(nameKey);
          map[m.id] = true;
        } else {
          map[m.id] = false;
        }
      }
    }
    return map;
  }, [messages]);

  // Populate self-serve prefill from URL params + useKundliViewerStore
  useEffect(() => {
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const hashQuery = typeof window !== "undefined" && window.location.hash.includes("?") ? window.location.hash.split("?")[1] : "";
    const hashParams = new URLSearchParams(hashQuery);
    const getParam = (k: string) => params.get(k) || hashParams.get(k);

    const storeInput = kundliStoreSession?.input || kundliDraftInput?.input;
    const storeDob = kundliStoreSession?.birthDateYmd || kundliDraftInput?.birthDateYmd || storeInput?.birthDate;
    const storeTob = kundliStoreSession?.birthTimeHm || kundliDraftInput?.birthTimeHm || storeInput?.birthTime;
    const storePlace = kundliStoreSession?.homePlaceName || kundliStoreSession?.placeLabel || kundliDraftInput?.homePlaceName || kundliDraftInput?.placeLabel;

    const pName = getParam("name") || storeInput?.name || "";
    const pDob = getParam("dob") || storeDob || "1995-05-15";
    const pTob = getParam("tob") || storeTob || "10:30";
    const pPlace = getParam("place") || storePlace || "Gokarna";
    const rawLat = getParam("lat");
    const rawLng = getParam("lng");
    const pLat = rawLat && Number.isFinite(Number(rawLat)) ? Number(rawLat) : (storeInput?.latitude ?? 14.5479);
    const pLng = rawLng && Number.isFinite(Number(rawLng)) ? Number(rawLng) : (storeInput?.longitude ?? 74.3188);
    const pGender = normalizeConsultationGender(getParam("gender") || storeInput?.gender);
    const pLang = normalizeIncomingLang(getParam("lang"));
    const pTier = normalizeIncomingTier(getParam("tier"));
    const pPhone = getParam("phone") || "";

    if (pName) setBookName(pName);
    if (pDob) setBookDob(pDob);
    if (pTob) setBookTob(pTob);
    if (pPlace) setBookPlace(pPlace);
    setBookLat(pLat);
    setBookLng(pLng);
    setBookGender(pGender);
    setBookLang(pLang);
    setBookTier(pTier);
    if (pPhone) setBookPhone(pPhone);
  }, [kundliStoreSession, kundliDraftInput]);

  // Helper to hydrate a newly created/loaded session into state
  const hydrateLoadedSession = useCallback(
    async (data: ConsultationSession, activeId: string) => {
      setNoTokenProvided(false);
      setResolvedId(activeId);
      setSession(data);
      sessionRef.current = data;
      setSessionError(null);
      setFamilyMemberLang(data.language || "kn");

      if (data.gender) {
        setSelectedGender(normalizeConsultationGender(data.gender));
      }
      if (data.userPhone) setContactPhone(data.userPhone);
      if (data.userEmail) setContactEmail(data.userEmail);
      setHasSubmittedReview(hasUserReviewedOrDismissedSession(data.id));

      let initialMsgs = data.messages || [];
      if (typeof window !== "undefined") {
        try {
          const rawLocal = localStorage.getItem(`${LOCAL_CHAT_BACKUP_PREFIX}${activeId}`);
          if (rawLocal) {
            const parsedLocal = JSON.parse(rawLocal);
            if (Array.isArray(parsedLocal) && parsedLocal.length > initialMsgs.length) {
              initialMsgs = parsedLocal;
            }
          }
        } catch (err) {
          console.warn("[ConsultationChatPage] Local chat backup read notice:", err);
        }
      }
      setMessages(initialMsgs);

      try {
        const profile = await computeDevoteePanchangaProfile(data);
        setPanchangaProfile(profile);
        void computeDevoteeKundli(data).catch(() => { });
        // Pre-warm greeting sample audio in background for zero-latency sample hook
        const ageNum = data.dob
          ? Math.max(0, Math.floor((Date.now() - new Date(data.dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000)))
          : 30;
        const sampleGreeting = getInitialPriestGreeting(data.language, data.name, {
          lagna: profile.lagna,
          moonRashi: profile.moonRashi,
          nakshatra: profile.nakshatra,
          currentDasha: profile.runningDasha,
          ageYears: ageNum,
          gender: data.gender
        });
        void prewarmIndicAudio(sampleGreeting, data.language).catch(() => { });
      } catch (pErr) {
        console.warn("[ConsultationChatPage] Panchanga profile notice:", pErr);
      }

      if (data.status === "pending") {
        setShowContactModal(false);
        setRemainingSeconds((data.durationMinutes || 20) * 60);
      } else if (data.status === "active" && data.expiresAt) {
        setShowContactModal(false);
        const left = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
        setRemainingSeconds(left);
        if (left <= 0) {
          setSession((prev) => (prev ? { ...prev, status: "expired" } : null));
          setRemainingSeconds(0);
          void expireConsultationSession(data.id);
        }
      } else if (data.status === "expired") {
        setShowContactModal(false);
        setRemainingSeconds(0);
        const deleteMs = data.deleteAt
          ? new Date(data.deleteAt).getTime()
          : (data.expiresAt ? new Date(data.expiresAt).getTime() : Date.now()) + 360 * 60 * 1000;
        setReadGraceSeconds(Math.max(0, Math.floor((deleteMs - Date.now()) / 1000)));
      }
    },
    []
  );

  // Load consultation token from props or URL
  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoadingSession(true);

      const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
      const hashQuery = typeof window !== "undefined" && window.location.hash.includes("?") ? window.location.hash.split("?")[1] : "";
      const hashParams = new URLSearchParams(hashQuery);

      const candidateTokens = [
        sessionId,
        params.get("id"),
        hashParams.get("id"),
        params.get("session"),
        hashParams.get("session"),
        params.get("token"),
        hashParams.get("token"),
        typeof window !== "undefined"
          ? window.location.hash.replace(/^#\/?(consultation\/|chat-session\/)?/, "").split("?")[0]
          : ""
      ].filter((t): t is string => Boolean(t && typeof t === "string" && t.trim().length > 0));

      const hasDailyDarshanaToken = candidateTokens.some(
        (t) => t.startsWith("bgn_v1_") || t.startsWith("bgn_dob_") || t.startsWith("bgn_tk_")
      );
      if (hasDailyDarshanaToken) {
        if (typeof window !== "undefined") {
          window.location.replace(`/daily${window.location.search}`);
        }
        return;
      }

      if (candidateTokens.length === 0) {
        if (!isMounted) return;
        setNoTokenProvided(true);
        setSessionError(null);
        setLoadingSession(false);
        return;
      }

      let activeSessionId: string | null = null;
      let tokenGender: ConsultationGender | undefined;

      for (const token of candidateTokens) {
        const decoded = decodeSecureConsultationToken(token);
        if (decoded.isValid && decoded.sessionId) {
          activeSessionId = decoded.sessionId;
          tokenGender = decoded.gender;
          break;
        }
      }

      if (!activeSessionId) {
        for (const token of candidateTokens) {
          let clean = token.trim().toLowerCase().replace(/^(id|session|token)=/, "");
          try {
            clean = decodeURIComponent(clean);
          } catch { }
          if (/^bgn_[a-z0-9]{8,16}$/.test(clean)) {
            activeSessionId = clean;
            break;
          }
        }
      }

      if (!activeSessionId) {
        if (!isMounted) return;
        setIsTampered(true);
        setSessionError("Security check failed: This consultation link has been altered, tampered with, or is invalid.");
        setLoadingSession(false);
        return;
      }

      try {
        let data: ConsultationSession | null = null;
        let attempts = 0;
        while (attempts < 3 && !data && isMounted) {
          try {
            data = await getConsultationSession(activeSessionId);
          } catch (fetchErr) {
            console.warn(`[ConsultationChatPage] Attempt ${attempts + 1} fetch notice:`, fetchErr);
          }
          if (!data && attempts < 2 && isMounted) {
            await new Promise((res) => setTimeout(res, 600));
          }
          attempts++;
        }

        if (!isMounted) return;

        if (!data) {
          setSessionError(CONSULTATION_CHAT_UI_I18N.kn.sessionNotFoundMsg);
          setSession(null);
        } else if (data.status === "deleted") {
          try {
            if (typeof localStorage !== "undefined") localStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${activeSessionId}`);
            if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${activeSessionId}`);
          } catch { }
          const delUi = CONSULTATION_CHAT_UI_I18N[data.language] || CONSULTATION_CHAT_UI_I18N.kn;
          setSessionError(delUi.sessionDeletedMsg);
          setMessages([]);
          setSession(null);
        } else {
          if (!data.gender && tokenGender && tokenGender !== "unspecified") {
            data = { ...data, gender: tokenGender };
          }
          await hydrateLoadedSession(data, activeSessionId);
        }
      } catch (err: any) {
        if (!isMounted) return;
        setSessionError("Failed to load consultation session: " + (err.message || String(err)));
      } finally {
        if (isMounted) setLoadingSession(false);
      }
    }

    void load();

    return () => {
      isMounted = false;
      if (speechEngineRef.current) {
        speechEngineRef.current.stop();
      }
      stopAllVoicePlayback();
    };
  }, [sessionId, hydrateLoadedSession, stopAllVoicePlayback]);

  // Synchronize fresh database session across devices/browsers
  const applyFreshSessionState = useCallback((fresh: ConsultationSession) => {
    const now = Date.now();
    const deleteAtMs = fresh.deleteAt ? new Date(fresh.deleteAt).getTime() : null;
    if (fresh.status === "deleted" || (deleteAtMs && now >= deleteAtMs && fresh.status !== "pending")) {
      try {
        if (typeof localStorage !== "undefined") localStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${fresh.id}`);
        if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${fresh.id}`);
      } catch { }
      const delUi = CONSULTATION_CHAT_UI_I18N[fresh.language] || CONSULTATION_CHAT_UI_I18N.kn;
      setSession(null);
      sessionRef.current = null;
      setMessages([]);
      setRemainingSeconds(0);
      setReadGraceSeconds(0);
      setSessionError(delUi.sessionDeletedMsg);
      return;
    }

    setSession(fresh);
    sessionRef.current = fresh;
    setMessages((prev) => {
      if (fresh.messages && fresh.messages.length > prev.length) {
        return fresh.messages;
      }
      return prev;
    });
    if (fresh.userPhone) setContactPhone(fresh.userPhone);
    if (fresh.userEmail) setContactEmail(fresh.userEmail);
    if (fresh.gender && fresh.gender !== "unspecified") {
      setSelectedGender(normalizeConsultationGender(fresh.gender));
    }

    if (fresh.status === "pending") {
      setRemainingSeconds((fresh.durationMinutes || 20) * 60);
      setReadGraceSeconds(0);
    } else if (fresh.status === "active" && fresh.expiresAt) {
      setShowContactModal(false);
      const left = Math.max(0, Math.floor((new Date(fresh.expiresAt).getTime() - now) / 1000));
      setRemainingSeconds(left);
      if (left <= 0) {
        const effDeleteMs = deleteAtMs || new Date(fresh.expiresAt).getTime() + 360 * 60 * 1000;
        setReadGraceSeconds(Math.max(0, Math.floor((effDeleteMs - now) / 1000)));
        setSession((prev) => (prev ? { ...prev, status: "expired" } : null));
        setRemainingSeconds(0);
        void expireConsultationSession(fresh.id);
      }
    } else if (fresh.status === "expired") {
      setShowContactModal(false);
      setRemainingSeconds(0);
      const effDeleteMs = deleteAtMs || (fresh.expiresAt ? new Date(fresh.expiresAt).getTime() : now) + 360 * 60 * 1000;
      setReadGraceSeconds(Math.max(0, Math.floor((effDeleteMs - now) / 1000)));
    }
  }, []);

  // Real-time Firestore listener & accurate countdown tick
  useEffect(() => {
    if (!resolvedId) return;

    let isSubscribed = true;
    let unsubscribeSnapshot: (() => void) | null = null;

    if (firestore) {
      try {
        const docRef = doc(firestore, "consultation_sessions", resolvedId);
        unsubscribeSnapshot = onSnapshot(
          docRef,
          (snap) => {
            if (!isSubscribed) return;
            if (snap.exists()) {
              const fresh = snap.data() as ConsultationSession;
              applyFreshSessionState(fresh);
            } else if (sessionRef.current) {
              const prevLang = sessionRef.current.language;
              try {
                if (typeof localStorage !== "undefined") localStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${resolvedId}`);
                if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${resolvedId}`);
              } catch { }
              setSession(null);
              sessionRef.current = null;
              setMessages([]);
              setRemainingSeconds(0);
              setReadGraceSeconds(0);
              setSessionError((CONSULTATION_CHAT_UI_I18N[prevLang] || CONSULTATION_CHAT_UI_I18N.kn).sessionDeletedMsg);
            }
          },
          (err) => {
            console.warn("[ConsultationChatPage] onSnapshot notice:", err);
          }
        );
      } catch (err) {
        console.warn("[ConsultationChatPage] onSnapshot attach notice:", err);
      }
    }

    const tickInterval = setInterval(() => {
      const current = sessionRef.current;
      if (!current || current.status === "pending" || current.status === "deleted") return;

      const now = Date.now();
      const deleteMs = current.deleteAt
        ? new Date(current.deleteAt).getTime()
        : (current.expiresAt ? new Date(current.expiresAt).getTime() + 360 * 60 * 1000 : null);

      if (deleteMs && now >= deleteMs) {
        try {
          if (typeof localStorage !== "undefined") localStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${current.id}`);
          if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(`${LOCAL_CHAT_BACKUP_PREFIX}${current.id}`);
        } catch { }
        const delUi = CONSULTATION_CHAT_UI_I18N[current.language] || CONSULTATION_CHAT_UI_I18N.kn;
        setSession(null);
        sessionRef.current = null;
        setMessages([]);
        setRemainingSeconds(0);
        setReadGraceSeconds(0);
        setShowBonusBanner(false);
        setSessionError(delUi.sessionDeletedMsg);
        void getConsultationSession(current.id);
        return;
      }

      if (current.status === "active" && current.expiresAt) {
        const exp = new Date(current.expiresAt).getTime();
        const diffSecs = Math.max(0, Math.floor((exp - now) / 1000));
        setRemainingSeconds(diffSecs);

        if (diffSecs > 0 && diffSecs <= 60 && !current.bonusMinuteClaimed) {
          setShowBonusBanner(true);
        } else {
          setShowBonusBanner(false);
        }

        if (diffSecs <= 0) {
          const graceSecs = deleteMs ? Math.max(0, Math.floor((deleteMs - now) / 1000)) : 360 * 60;
          setReadGraceSeconds(graceSecs);
          setSession((prev) => (prev ? { ...prev, status: "expired" } : null));
          setRemainingSeconds(0);
          void expireConsultationSession(current.id);
        }
      } else if (current.status === "expired" && deleteMs) {
        setShowBonusBanner(false);
        setReadGraceSeconds(Math.max(0, Math.floor((deleteMs - now) / 1000)));
      }
    }, 1000);

    const syncIntervalMs = firestore ? 15000 : 4000;
    const syncInterval = setInterval(async () => {
      try {
        const fresh = await getConsultationSession(resolvedId);
        if (fresh && isSubscribed) {
          applyFreshSessionState(fresh);
        }
      } catch { }
    }, syncIntervalMs);

    return () => {
      isSubscribed = false;
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
      clearInterval(tickInterval);
      clearInterval(syncInterval);
    };
  }, [resolvedId, applyFreshSessionState]);

  // Helper to build personalized chart-aware greeting
  const buildPersonalizedGreeting = useCallback(
    (s: ConsultationSession, profile: DevoteePanchangaProfile | null): string => {
      const snap = s.kundliSnapshot;
      const genderToUse =
        selectedGender !== "unspecified" ? selectedGender : normalizeConsultationGender(s.gender);
      return getInitialPriestGreeting(s.language, s.name, {
        lagna: profile?.lagna || snap?.lagnaRashi,
        moonRashi: profile?.moonRashi || snap?.moonRashi,
        nakshatra: profile?.nakshatra || snap?.nakshatra,
        currentDasha: profile?.runningDasha || snap?.currentDasha,
        ageYears: devoteeAgeYears,
        gender: genderToUse
      });
    },
    [selectedGender, devoteeAgeYears]
  );

  // Initialize Welcome Message when active session has empty message thread
  useEffect(() => {
    let isCancelled = false;

    async function initWelcome() {
      if (session && session.status === "active" && messages.length === 0) {
        if (isCancelled) return;

        const welcomeText = buildPersonalizedGreeting(session, panchangaProfile);
        const welcomeMsg: ConsultationChatMessage = {
          id: `welcome_${Date.now()}`,
          sender: "astrologer",
          text: welcomeText,
          timestamp: new Date().toISOString()
        };
        setMessages([welcomeMsg]);
        void prewarmIndicAudio(welcomeText, session.language).catch(() => { });
        void addConsultationMessage(session.id, welcomeMsg);
      }
    }

    void initWelcome();

    return () => {
      isCancelled = true;
    };
  }, [session, messages.length, panchangaProfile, buildPersonalizedGreeting]);

  const scrollToMessagesBottom = useCallback(() => {
    if (typeof messagesEndRef.current?.scrollIntoView === "function") {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    scrollToMessagesBottom();
  }, [messages, isGenerating, scrollToMessagesBottom]);

  useEffect(() => {
    if (!resolvedId || messages.length === 0) return;
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(`${LOCAL_CHAT_BACKUP_PREFIX}${resolvedId}`, JSON.stringify(messages));
      }
    } catch (err) {
      console.warn("[ConsultationChatPage] Failed to save chat history to localStorage:", err);
    }
  }, [messages, resolvedId]);

  // Gender pill handler (updates both local UI & DB cleanly without bypassing phone gate)
  const handleGenderSelect = useCallback(
    (nextGender: ConsultationGender) => {
      setSelectedGender(nextGender);
      setSession((prev) => (prev ? { ...prev, gender: nextGender } : prev));
      if (session?.id) {
        void updateDevoteeContact(session.id, { gender: nextGender }).catch(() => { });
      }
    },
    [session?.id]
  );

  // Handle Step 1 Modal Fallback Contact Submit
  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setContactError(null);

    const phoneTrim = contactPhone.trim();
    const emailTrim = contactEmail.trim();

    if (!phoneTrim) {
      setContactError(currentI18n.phoneMandatoryError || currentI18n.phoneError);
      return;
    }

    if (!isValidPhoneNumber(phoneTrim)) {
      setContactError(currentI18n.phoneError);
      return;
    }

    if (emailTrim && !isValidEmailAddress(emailTrim)) {
      setContactError(currentI18n.emailError);
      return;
    }

    setSavingContact(true);
    try {
      const updated = await updateDevoteeContact(session.id, {
        phone: phoneTrim,
        email: emailTrim || undefined,
        gender: selectedGender !== "unspecified" ? selectedGender : session.gender
      });
      setContactPhone(phoneTrim);
      if (emailTrim) setContactEmail(emailTrim);
      setShowContactModal(false);

      const started = await startConsultationTimer(updated.id);
      const enrichedStarted =
        panchangaProfile &&
          started.messages?.length === 1 &&
          started.messages[0].id.startsWith("welcome_") &&
          !started.kundliSnapshot
          ? {
            ...started,
            messages: [
              {
                ...started.messages[0],
                text: buildPersonalizedGreeting(started, panchangaProfile)
              }
            ]
          }
          : started;

      setSession(enrichedStarted);
      sessionRef.current = enrichedStarted;
      setMessages(enrichedStarted.messages || []);
      const left = enrichedStarted.expiresAt
        ? Math.max(0, Math.floor((new Date(enrichedStarted.expiresAt).getTime() - Date.now()) / 1000))
        : 1200;
      setRemainingSeconds(left);
    } catch (err: any) {
      setContactError((currentChatUi.contactSaveErrorPrefix || "Failed to save contact: ") + (err.message || String(err)));
    } finally {
      setSavingContact(false);
    }
  };

  // Handle Sacred Landing Patrika Start Action with Inline Validation on #patrika-phone-input
  const handleStartConsultationFromCard = async () => {
    if (!session || startingTimer) return;
    stopAllVoicePlayback();

    const phoneTrim = (contactPhone || session.userPhone || "").trim();
    const emailTrim = (contactEmail || session.userEmail || "").trim();
    const hasValidPhone = Boolean(phoneTrim && isValidPhoneNumber(phoneTrim));

    if (!hasValidPhone) {
      const errMsg = !phoneTrim
        ? currentI18n.phoneMandatoryError || currentI18n.phoneError
        : currentI18n.phoneError;
      setInlinePhoneError(errMsg);

      const inlineEl = typeof document !== "undefined" ? document.getElementById("patrika-phone-input") : null;
      if (inlineEl) {
        inlineEl.focus();
        if (typeof inlineEl.scrollIntoView === "function") {
          inlineEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      // Fallback modal only if Patrika card phone input is not yet mounted
      setContactError(null);
      setShowContactModal(true);
      return;
    }

    setInlinePhoneError(null);
    const hasValidEmail = Boolean(emailTrim && isValidEmailAddress(emailTrim));

    setStartingTimer(true);
    try {
      let currentSession = session;
      if (
        !session.hasProvidedContact ||
        session.userPhone !== phoneTrim ||
        (hasValidEmail && session.userEmail !== emailTrim) ||
        (selectedGender !== "unspecified" && session.gender !== selectedGender)
      ) {
        currentSession = await updateDevoteeContact(session.id, {
          phone: phoneTrim,
          email: hasValidEmail ? emailTrim : undefined,
          gender: selectedGender !== "unspecified" ? selectedGender : session.gender
        });
      }
      const updated = await startConsultationTimer(currentSession.id);
      const enrichedUpdated =
        panchangaProfile &&
          updated.messages?.length === 1 &&
          updated.messages[0].id.startsWith("welcome_") &&
          !updated.kundliSnapshot
          ? {
            ...updated,
            messages: [
              {
                ...updated.messages[0],
                text: buildPersonalizedGreeting(updated, panchangaProfile)
              }
            ]
          }
          : updated;

      setSession(enrichedUpdated);
      sessionRef.current = enrichedUpdated;
      setMessages(enrichedUpdated.messages || []);
      const left = enrichedUpdated.expiresAt
        ? Math.max(0, Math.floor((new Date(enrichedUpdated.expiresAt).getTime() - Date.now()) / 1000))
        : 1200;
      setRemainingSeconds(left);
      setShowContactModal(false);
    } catch (err: any) {
      showErrorBanner((currentChatUi.startTimerErrorPrefix || "ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಲು ವಿಫಲವಾಗಿದೆ: ") + (err.message || String(err)));
    } finally {
      setStartingTimer(false);
    }
  };

  // Sample audio hook on landing Patrika card ("loading" -> "playing")
  const handlePlayWelcomeSample = () => {
    if (!session) return;
    if (welcomeSampleState === "loading" || welcomeSampleState === "playing") {
      stopAllVoicePlayback();
      return;
    }
    stopAllVoicePlayback();
    const runToken = ++playRunTokenRef.current;
    const sampleText = buildPersonalizedGreeting(session, panchangaProfile);
    const lang = session.language || "kn";
    const voiceId = getVoiceIdForLanguage(lang, "voice_sriram_pandit");

    setWelcomeSampleState("loading");

    const onStart = () => {
      if (playRunTokenRef.current !== runToken) return;
      setWelcomeSampleState("playing");
    };
    const onEnd = () => {
      if (playRunTokenRef.current !== runToken) return;
      setWelcomeSampleState("idle");
      activeVoiceCancelRef.current = null;
    };
    const onStreamErr = () => {
      if (playRunTokenRef.current !== runToken) return;
      void synthesizeAndPlayClonedVoice(sampleText, lang, "voice_sriram_pandit", onEnd, onStart)
        .then((cancelFn) => {
          if (playRunTokenRef.current !== runToken) {
            cancelFn();
            return;
          }
          activeVoiceCancelRef.current = cancelFn;
        })
        .catch(() => {
          onEnd();
        });
    };

    const cancelStream = streamSentencePipeline(
      sampleText,
      lang,
      voiceId,
      onEnd,
      onStart,
      onStreamErr
    );
    activeVoiceCancelRef.current = cancelStream;
  };

  // Handle Claiming Bonus +1 Minute
  const handleClaimBonusMinute = async () => {
    if (!session || claimingBonus) return;
    setClaimingBonus(true);
    try {
      const updated = await claimBonusMinute(session.id);
      setSession(updated);
      setShowBonusBanner(false);
      if (updated.expiresAt) {
        const left = Math.max(0, Math.floor((new Date(updated.expiresAt).getTime() - Date.now()) / 1000));
        setRemainingSeconds(left);
      }
    } catch (err: any) {
      showErrorBanner((currentChatUi.bonusClaimErrorPrefix || "Could not claim bonus time: ") + (err.message || String(err)));
    } finally {
      setClaimingBonus(false);
    }
  };

  // Handle Dedicated Voice Recording Studio Mode
  const handleStartVoiceRecording = () => {
    if (!session || session.status === "expired" || isReviewingQuestion) return;

    if (!speechEngineRef.current) {
      speechEngineRef.current = new ContinuousSpeechEngine(session.language);
    } else {
      speechEngineRef.current.setLanguage(session.language);
    }

    if (
      typeof speechEngineRef.current.isAvailable === "function" &&
      !speechEngineRef.current.isAvailable()
    ) {
      setIsVoiceRecordMode(false);
      showErrorBanner(
        session.language === "kn"
          ? "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ನೇರ ಮೈಕ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೀಬೋರ್ಡ್ ಮೈಕ್ ಬಳಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ."
          : "Live browser dictation is unavailable here. Use your phone keyboard mic or type below."
      );
      textareaRef.current?.focus();
      return;
    }

    setIsVoiceRecordMode(true);
    setIsVoiceRefinedPreview(false);

    stopAllVoicePlayback();

    const seedText = inputText.trim() ? `${inputText.trim()} ` : "";
    const started = speechEngineRef.current.start(seedText, {
      onTranscriptUpdate: (fullText) => {
        setInputText(fullText);
      },
      onTimeTick: (_secs, formatted) => {
        setSpeechTimerText(formatted);
      },
      onError: (err) => {
        showErrorBanner(err);
        setIsListening(false);
        setIsVoiceRecordMode(false);
      },
      onStateChange: (active) => {
        setIsListening(active);
      }
    });

    if (started) {
      setIsListening(true);
    }
  };

  const handleCancelVoiceRecording = () => {
    if (speechEngineRef.current) {
      speechEngineRef.current.stop();
    }
    setIsListening(false);
    setIsVoiceRecordMode(false);
    setIsVoiceRefinedPreview(false);
    setInputText("");
  };

  // Editable Voice Refiner Confirmation: refine spoken text, populate textarea with confirmation state instead of blind auto-send
  const handleSendRecordedVoiceQuestion = async () => {
    if (isSubmittingRef.current || isGenerating) return;
    let rawText = "";
    if (speechEngineRef.current) {
      rawText = speechEngineRef.current.stop();
    }
    setIsListening(false);
    setIsVoiceRecordMode(false);

    const questionToProcess = sanitizeDuplicateSpeechWords(rawText || inputText).trim();
    if (!questionToProcess) {
      setInputText("");
      return;
    }

    setIsReviewingQuestion(true);
    let finalQuestion = questionToProcess;
    try {
      const refined = await refineSpokenConsultationQuestion({
        spokenQuestion: questionToProcess,
        language: session?.language || "kn"
      });
      if (refined && refined.trim()) {
        finalQuestion = sanitizeDuplicateSpeechWords(refined).trim();
      }
    } catch {
      finalQuestion = questionToProcess;
    } finally {
      setIsReviewingQuestion(false);
    }

    if (finalQuestion) {
      setInputText(finalQuestion);
      setIsVoiceRefinedPreview(true);
      setTimeout(() => {
        adjustTextareaHeight();
        textareaRef.current?.focus();
      }, 40);
    }
  };

  // Third-Party AI Real-Time Neural Voice Engine ("idle" -> "loading" -> "playing" -> "paused")
  const handlePlayTTS = useCallback(
    (msgId: string, text: string) => {
      if (
        speakingMessageId === msgId &&
        (voicePlaybackState === "loading" ||
          voicePlaybackState === "playing" ||
          voicePlaybackState === "paused")
      ) {
        stopAllVoicePlayback();
        return;
      }

      stopAllVoicePlayback();
      const runToken = ++playRunTokenRef.current;
      setSpeakingMessageId(msgId);
      setVoicePlaybackState("loading");

      const lang = (sessionRef.current?.language || "kn") as ConsultationLanguage;
      const voiceId = getVoiceIdForLanguage(lang, "voice_sriram_pandit");

      const onStart = () => {
        if (playRunTokenRef.current !== runToken) return;
        setSpeakingMessageId(msgId);
        setVoicePlaybackState("playing");
      };

      const onEnd = () => {
        if (playRunTokenRef.current !== runToken) return;
        setSpeakingMessageId(null);
        setVoicePlaybackState("idle");
        activeVoiceCancelRef.current = null;
      };

      const onStreamError = () => {
        if (playRunTokenRef.current !== runToken) return;
        void synthesizeAndPlayClonedVoice(
          text,
          lang,
          "voice_sriram_pandit",
          onEnd,
          onStart
        )
          .then((cancelFn) => {
            if (playRunTokenRef.current !== runToken) {
              cancelFn();
              return;
            }
            activeVoiceCancelRef.current = cancelFn;
          })
          .catch(() => {
            onEnd();
          });
      };

      const cancelStream = streamSentencePipeline(
        text,
        lang,
        voiceId,
        onEnd,
        onStart,
        onStreamError
      );
      activeVoiceCancelRef.current = cancelStream;
    },
    [speakingMessageId, voicePlaybackState, stopAllVoicePlayback]
  );

  const handlePauseTTS = useCallback(() => {
    pauseClonedAudio();
    setVoicePlaybackState("paused");
  }, []);

  const handleResumeTTS = useCallback(() => {
    void resumeClonedAudio();
    setVoicePlaybackState("playing");
  }, []);

  const handleSeekTTS = useCallback((deltaSeconds: number) => {
    seekClonedAudio(deltaSeconds);
    setVoicePlaybackState("playing");
  }, []);

  const toggleAutoPlayReplies = useCallback(() => {
    setAutoPlayReplies((prev) => {
      const next = !prev;
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(AUTOPLAY_PREF_KEY, next ? "1" : "0");
        }
      } catch { }
      return next;
    });
  }, []);

  // Handle Send Message
  const handleSendMessage = async (textToSend?: string) => {
    if (isSubmittingRef.current || isGenerating) return;
    const rawQuestion = (textToSend || inputText).trim();
    const question = sanitizeDuplicateSpeechWords(rawQuestion).trim();
    if (!question || !session || session.status !== "active" || remainingSeconds <= 0) return;

    if (remainingSeconds <= 0) {
      setSession((prev) => (prev ? { ...prev, status: "expired" } : null));
      return;
    }

    isSubmittingRef.current = true;
    stopAllVoicePlayback();
    setIsVoiceRecordMode(false);
    setIsVoiceRefinedPreview(false);

    if (isListening && speechEngineRef.current) {
      speechEngineRef.current.stop();
      setIsListening(false);
    }

    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    const userMsg: ConsultationChatMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: question,
      timestamp: new Date().toISOString()
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    try {
      await addConsultationMessage(session.id, userMsg);
    } catch (persistErr: any) {
      console.warn("[ConsultationChat] Could not persist user question:", persistErr?.message || persistErr);
      if (String(persistErr?.message || "").includes("expired")) {
        setSession((prev) => (prev ? { ...prev, status: "expired" } : prev));
        setIsGenerating(false);
        isSubmittingRef.current = false;
        return;
      }
    }

    setIsGenerating(true);

    try {
      const previousUserMsgs = messages.filter((m) => m.sender === "user");
      const isSubsequentQuestion = previousUserMsgs.length > 0;
      const questionIndex = previousUserMsgs.length;

      const firstUserIdx = messages.findIndex((m) => m.sender === "user");
      const qaMessages =
        firstUserIdx >= 0
          ? messages
            .slice(firstUserIdx)
            .filter(
              (m) =>
                m.id !== "msg_welcome" &&
                !m.id.startsWith("welcome_") &&
                !m.id.startsWith("astro_err_")
            )
          : [];
      const chatTurns = qaMessages.map((m) => {
        if (m.sender === "user") {
          return { role: "user" as const, text: m.text.trim() };
        }
        const snippet = m.text.length > 1500 ? `${m.text.slice(0, 1500)}...` : m.text;
        return {
          role: "model" as const,
          text: snippet.trim()
        };
      });

      const effectiveKey = (
        geminiApiKey ||
        (typeof import.meta !== "undefined"
          ? (import.meta as any).env?.VITE_GEMINI_API_KEY
          : "") ||
        ""
      ).trim();

      const effectiveSession: ConsultationSession = {
        ...session,
        gender: effectiveGender
      };

      const reading = await presentConsultationReply({
        session: effectiveSession,
        userQuestion: question,
        conversationHistory: chatTurns.slice(-20),
        apiKey: effectiveKey,
        isSubsequentQuestion,
        questionIndex
      });

      const astrologerMsg: ConsultationChatMessage = {
        id: `astro_${Date.now()}`,
        sender: "astrologer",
        text: reading.fullText,
        timestamp: new Date().toISOString(),
        hasDosha: reading.hasDosha,
        doshaName: reading.doshaName,
        doshaParihara: reading.doshaParihara,
        activeDoshaCard: reading.activeDoshaCard,
        intent: reading.sensedContext?.categoryLabel,
        chartBasis: reading.chartBasis
      };

      const updatedLedger = effectiveSession.rulingsLedger;
      setSession((prev) =>
        prev
          ? {
            ...prev,
            rulingsLedger: updatedLedger || prev.rulingsLedger
          }
          : prev
      );
      setMessages((prev) => [...prev, astrologerMsg]);
      void addConsultationMessage(session.id, astrologerMsg, updatedLedger, {
        allowGraceForInFlightReply: true
      });

      // Speculatively prewarm sentence 1 neural TTS, and auto-play if devotee opted in
      void prewarmIndicAudio(astrologerMsg.text, session.language).catch(() => { });
      if (autoPlayReplies) {
        setTimeout(() => {
          handlePlayTTS(astrologerMsg.id, astrologerMsg.text);
        }, 120);
      }

      if (detectFamilyMemberSeparateBirthDataRequest(question)) {
        setTimeout(() => {
          setShowFamilyBookingModal(true);
        }, 800);
      }

      const questionRecord: ConsultationQuestionRecord = {
        id: `cq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        sessionId: session.id,
        userId: session.userPhone || session.userEmail || session.id,
        userName: session.name,
        userPhone: session.userPhone || "",
        userEmail: session.userEmail || "",
        question,
        category: reading.sensedContext?.category,
        answerSnippet:
          reading.fullText.slice(0, 300) + (reading.fullText.length > 300 ? "..." : ""),
        hasDosha: reading.hasDosha || false,
        doshaName: reading.doshaName || undefined,
        doshaParihara: reading.doshaParihara || undefined,
        language: session.language,
        timestamp: new Date().toISOString()
      };
      void recordConsultationQuestion(questionRecord);
    } catch (err: any) {
      const errText =
        currentLang === "en"
          ? `Namaste ${session.name}. We are analyzing your horoscope and planetary Dasha periods. Please ask your question again, or directly call our head priest at Gokarna: 9972339362.`
          : currentLang === "hi"
            ? `नमस्ते ${session.name} जी। आपकी जन्मकुंडली और वर्तमान दशा का विश्लेषण किया जा रहा है। कृपया अपना प्रश्न पुनः पूछें या सीधे श्री क्षेत्र गोकर्ण के मुख्य पुरोहित से संपर्क करें: 9972339362.`
            : currentLang === "te"
              ? `నమస్కారం ${session.name} గారు. మీ జాతక లగ్నం మరియు దశా భుక్తుల పరిశీలన జరుగుతోంది. దయచేసి మళ్లీ ప్రశ్నించండి లేదా నేరుగా శ్రీ క్షేత్ర గోకర్ణ పండితులను సంప్రదించండి: 9972339362.`
              : currentLang === "ta"
                ? `வணக்கம் ${session.name}. உங்கள் ஜாதக தசைகள் கணிக்கப்படுகின்றன. தயவுசெய்து மீண்டும் கேளுங்கள் அல்லது நேரடியாக கோகர்ணா பண்டிதரை தொடர்பு கொள்ளவும்: 9972339362.`
                : currentLang === "ml"
                  ? `നമസ്കാരം ${session.name}. നിങ്ങളുടെ ജാതക ദശാ വിശകലനം നടക്കുന്നു. ദയവായി വീണ്ടും ചോദിക്കുക അല്ലെങ്കിൽ നേരിട്ട് ഗോകർണ പുരോഹിതനെ വിളിക്കുക: 9972339362.`
                  : currentLang === "mr"
                    ? `नमस्कार ${session.name} जी. आपल्या पत्रिकेचे विश्लेषण सुरू आहे. कृपया पुन्हा विचारा किंवा थेट गोकर्ण येथील पुरोहितांशी संपर्क साधा: 9972339362.`
                    : `ನಮಸ್ಕಾರ ${session.name} ಅವರೇ. ನಿಮ್ಮ ಜಾತಕದ ಲಗ್ನ ಮತ್ತು ದಶಾ-ಭುಕ್ತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಶ್ನಿಸಿ ಅಥವಾ ನೇರವಾಗಿ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಪಂಡಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ: 9972339362.`;

      const fallbackMsg: ConsultationChatMessage = {
        id: `astro_err_${Date.now()}`,
        sender: "astrologer",
        text: errText,
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      void addConsultationMessage(session.id, fallbackMsg);
    } finally {
      setIsGenerating(false);
      isSubmittingRef.current = false;
    }
  };

  // Audio cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllVoicePlayback();
    };
  }, [stopAllVoicePlayback]);

  // Submit 5-Star Rating Review (Non-blocking inline or modal; unlocks shareable Family Referral Reward on 4-5★)
  const handleSubmitRatingReview = async () => {
    if (!session || isSubmittingRating) return;
    setIsSubmittingRating(true);
    try {
      const review: ConsultationReview = {
        id: `cr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        sessionId: session.id,
        userId: session.userPhone || session.userEmail || session.id,
        userName: session.name,
        userPhone: session.userPhone || "",
        userEmail: session.userEmail || "",
        rating: selectedStars,
        feedbackText: ratingComment.trim(),
        timestamp: new Date().toISOString()
      };
      await submitConsultationReview(review);
      setHasSubmittedReview(true);
      if (selectedStars >= 4) {
        setUnlockedReferralReward(true);
      }
      setShowRatingModal(false);
      setRatingToast(true);
      setTimeout(() => setRatingToast(false), 5000);
    } catch (err) {
      console.warn("[ConsultationChatPage] Failed to save review:", err);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const handleDismissRatingReview = () => {
    if (session) {
      markSessionReviewDismissed(session.id);
    }
    setShowRatingModal(false);
  };

  // +10 Min Paid Instant Extension (₹99 Razorpay -> extendConsultationPaidMinutes)
  const handleTopUp10Minutes = async () => {
    if (!session || isTopUpBusy) return;
    setIsTopUpBusy(true);
    setTopUpFallbackVisible(false);
    try {
      const { launchRazorpayCheckoutForOrder, generateHotelOrderId } = await import(
        "../hotelSecret/antarangaService"
      );
      const orderId = generateHotelOrderId("EXT10");
      const rzp = await launchRazorpayCheckoutForOrder({
        orderId,
        amountInr: 99,
        packageType: "consult_ext10_99" as any,
        devoteeName: session.name,
        tableNumber: "CONSULT_EXT10",
        description: "Baggona Panchanga +10 Min Live Consultation Top-Up"
      });

      if (!rzp.verified) {
        if (!rzp.configured) {
          setTopUpFallbackVisible(true);
        } else if (!rzp.cancelled && rzp.error) {
          showErrorBanner(rzp.error);
        }
        return;
      }

      const dbMod = await import("./consultationDbService");
      const extended = await dbMod.extendConsultationPaidMinutes(session.id, 10, {
        amountInr: 99,
        razorpayOrderId: rzp.transactionId || orderId,
        packageTier: "extension",
        paymentStatus: "paid"
      });
      setSession(extended);
      sessionRef.current = extended;
      const left = extended.expiresAt
        ? Math.max(0, Math.floor((new Date(extended.expiresAt).getTime() - Date.now()) / 1000))
        : 600;
      setRemainingSeconds(left);
      showSuccessBanner(currentExtra.paymentSuccessResumed);
    } catch (err: any) {
      showErrorBanner(err?.message || "Extension checkout failed.");
      setTopUpFallbackVisible(true);
    } finally {
      setIsTopUpBusy(false);
    }
  };

  // Self-Serve Funnel Checkout (/consultation without token)
  const handleSelfServeBookAndPay = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (bookingBusy) return;
    setBookingError(null);
    setBookingFallbackHint(false);

    const trimmedName = bookName.trim();
    const trimmedPlace = bookPlace.trim();
    const trimmedPhone = bookPhone.trim();

    if (!trimmedName || !bookDob || (!bookTimeUnknown && !bookTob) || !trimmedPlace) {
      setBookingError(bookExtra.formRequiredError);
      return;
    }
    if (trimmedPhone && !isValidPhoneNumber(trimmedPhone)) {
      setBookingError(bookExtra.phoneInvalidInline);
      return;
    }

    setBookingBusy(true);
    try {
      const { launchRazorpayCheckoutForOrder, generateHotelOrderId } = await import(
        "../hotelSecret/antarangaService"
      );
      const amountInr = mapTierAmountInr(bookTier);
      const orderId = generateHotelOrderId("WEB");
      const rzp = await launchRazorpayCheckoutForOrder({
        orderId,
        amountInr,
        packageType: bookTier as any,
        devoteeName: trimmedName,
        tableNumber: "CONSULT_SELF_SERVE",
        description: `Baggona Panchanga Consultation (${bookTier})`
      });

      if (!rzp.verified) {
        if (!rzp.configured) {
          setBookingFallbackHint(true);
        } else if (!rzp.cancelled && rzp.error) {
          setBookingError(rzp.error);
        }
        return;
      }

      let resolvedBookLat = bookLat;
      let resolvedBookLng = bookLng;
      let resolvedBookPlace = trimmedPlace;
      try {
        const geo = await resolvePlaceOrPincode(trimmedPlace);
        if (geo && geo.lat && geo.lng) {
          resolvedBookLat = geo.lat;
          resolvedBookLng = geo.lng;
          resolvedBookPlace = geo.placeName || trimmedPlace;
          setBookLat(geo.lat);
          setBookLng(geo.lng);
        }
      } catch {
        // Retain preset coordinates on geocoding failure
      }
      const effectiveBookTob = bookTimeUnknown ? "12:00" : bookTob;
      const resolvedBookTz = inferBirthTimezoneOffsetHours(
        bookDob,
        effectiveBookTob || "12:00",
        resolvedBookLat,
        resolvedBookLng
      );

      const mappedTier = mapTierToPackageTier(bookTier);
      let created = await createConsultationSession({
        name: trimmedName,
        dob: bookDob,
        tob: effectiveBookTob,
        place: resolvedBookPlace,
        lat: resolvedBookLat,
        lng: resolvedBookLng,
        timezone: resolvedBookTz,
        language: bookLang,
        gender: bookGender,
        paymentStatus: bookTier === "consult_trial_49" ? "trial" : "paid",
        amountInr,
        packageTier: mappedTier,
        razorpayOrderId: rzp.transactionId || orderId
      });

      if (trimmedPhone && isValidPhoneNumber(trimmedPhone)) {
        created = await updateDevoteeContact(created.id, {
          phone: trimmedPhone,
          gender: bookGender
        });
      }

      if (typeof window !== "undefined") {
        const secureToken = encodeSecureConsultationToken(created.id, {
          gender: bookGender,
          packageTier: mappedTier
        });
        window.history.replaceState(
          {},
          "",
          `/consultation?id=${encodeURIComponent(secureToken)}&session=${created.id}`
        );
      }

      await hydrateLoadedSession(created, created.id);
    } catch (err: any) {
      setBookingError(err?.message || "Could not launch consultation checkout.");
    } finally {
      setBookingBusy(false);
    }
  };

  // Starter Patrika Preview launch when Razorpay is unconfigured in dev/offline mode
  const handleOpenStarterPreviewSession = async () => {
    if (bookingBusy) return;
    setBookingError(null);
    const trimmedName = bookName.trim() || "Devotee";
    const trimmedPlace = bookPlace.trim() || "Gokarna";
    const trimmedPhone = bookPhone.trim();

    if (trimmedPhone && !isValidPhoneNumber(trimmedPhone)) {
      setBookingError(bookExtra.phoneInvalidInline);
      return;
    }

    setBookingBusy(true);
    try {
      let resolvedLat = bookLat;
      let resolvedLng = bookLng;
      let resolvedPlace = trimmedPlace;
      try {
        const geo = await resolvePlaceOrPincode(trimmedPlace);
        if (geo && geo.lat && geo.lng) {
          resolvedLat = geo.lat;
          resolvedLng = geo.lng;
          resolvedPlace = geo.placeName || trimmedPlace;
          setBookLat(geo.lat);
          setBookLng(geo.lng);
        }
      } catch {
        // Keep current lat/lng on lookup failure
      }
      const effectiveBookTob = bookTimeUnknown ? "12:00" : (bookTob || "10:30");
      const resolvedTz = inferBirthTimezoneOffsetHours(
        bookDob || "1995-05-15",
        effectiveBookTob,
        resolvedLat,
        resolvedLng
      );

      let created = await createConsultationSession({
        name: trimmedName,
        dob: bookDob || "1995-05-15",
        tob: effectiveBookTob,
        place: resolvedPlace,
        lat: resolvedLat,
        lng: resolvedLng,
        timezone: resolvedTz,
        language: bookLang,
        gender: bookGender,
        paymentStatus: "trial",
        amountInr: 0,
        packageTier: "trial"
      });
      if (trimmedPhone && isValidPhoneNumber(trimmedPhone)) {
        created = await updateDevoteeContact(created.id, {
          phone: trimmedPhone,
          gender: bookGender
        });
      }
      if (typeof window !== "undefined") {
        const secureToken = encodeSecureConsultationToken(created.id, {
          gender: bookGender,
          packageTier: "trial"
        });
        window.history.replaceState(
          {},
          "",
          `/consultation?id=${encodeURIComponent(secureToken)}&session=${created.id}`
        );
      }
      await hydrateLoadedSession(created, created.id);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to initialize preview session.");
    } finally {
      setBookingBusy(false);
    }
  };

  // Self-Serve Family Checkout inside Family Booking Modal
  const handleFamilyInstantCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || familyCheckoutBusy) return;
    setFamilyCheckoutError(null);
    setFamilyFallbackVisible(false);

    const fName = familyMemberName.trim();
    const fPlace = familyMemberPlace.trim() || "Gokarna";
    if (!fName || !familyMemberDob || !familyMemberTob) {
      setFamilyCheckoutError(currentExtra.formRequiredError);
      return;
    }

    setFamilyCheckoutBusy(true);
    try {
      const { launchRazorpayCheckoutForOrder, generateHotelOrderId } = await import(
        "../hotelSecret/antarangaService"
      );
      const amountInr = mapTierAmountInr(familyPkgTier);
      const orderId = generateHotelOrderId("FAM");
      const rzp = await launchRazorpayCheckoutForOrder({
        orderId,
        amountInr,
        packageType: familyPkgTier as any,
        devoteeName: fName,
        tableNumber: "CONSULT_FAMILY",
        description: `Baggona Family Member Consultation (${familyPkgTier})`
      });

      if (!rzp.verified) {
        if (!rzp.configured) {
          setFamilyFallbackVisible(true);
        } else if (!rzp.cancelled && rzp.error) {
          setFamilyCheckoutError(rzp.error);
        }
        return;
      }

      let familyLat = 14.5479;
      let familyLng = 74.3188;
      let resolvedFamilyPlace = fPlace;
      try {
        const fGeo = await resolvePlaceOrPincode(fPlace);
        if (fGeo && fGeo.lat && fGeo.lng) {
          familyLat = fGeo.lat;
          familyLng = fGeo.lng;
          resolvedFamilyPlace = fGeo.placeName || fPlace;
        }
      } catch {
        // Fallback to Gokarna coordinates
      }
      const familyTz = inferBirthTimezoneOffsetHours(familyMemberDob, familyMemberTob || "12:00", familyLat, familyLng);

      const mappedTier = mapTierToPackageTier(familyPkgTier);
      const familySession = await createConsultationSession({
        name: fName,
        dob: familyMemberDob,
        tob: familyMemberTob,
        place: resolvedFamilyPlace,
        lat: familyLat,
        lng: familyLng,
        timezone: familyTz,
        language: familyMemberLang,
        gender: familyMemberGender,
        paymentStatus: "paid",
        amountInr,
        packageTier: mappedTier,
        razorpayOrderId: rzp.transactionId || orderId
      });

      const secureToken = encodeSecureConsultationToken(familySession.id, {
        gender: familyMemberGender,
        packageTier: mappedTier
      });
      const origin =
        typeof window !== "undefined" && window.location?.origin
          ? window.location.origin
          : "https://baggonapanchanga.com";
      const link = `${origin}/consultation?id=${encodeURIComponent(secureToken)}&session=${familySession.id}`;
      setGeneratedFamilyLink(link);

      if (familyPkgTier === "consult_family2_399") {
        const secondName = familySecondName.trim() || `${fName} — Family Member 2`;
        const secondDob = familySecondDob.trim() || familyMemberDob;
        const secondTob = familySecondTob.trim() || familyMemberTob;
        const secondPlaceInput = familySecondPlace.trim() || resolvedFamilyPlace;
        let secondLat = familyLat;
        let secondLng = familyLng;
        let resolvedSecondPlace = secondPlaceInput;
        if (familySecondPlace.trim() && familySecondPlace.trim() !== fPlace) {
          try {
            const sGeo = await resolvePlaceOrPincode(familySecondPlace.trim());
            if (sGeo && sGeo.lat && sGeo.lng) {
              secondLat = sGeo.lat;
              secondLng = sGeo.lng;
              resolvedSecondPlace = sGeo.placeName || familySecondPlace.trim();
            }
          } catch {
            // Keep Member 1 geo coordinates as fallback
          }
        }
        const secondTz = inferBirthTimezoneOffsetHours(secondDob, secondTob || "12:00", secondLat, secondLng);
        const secondSession = await createConsultationSession({
          name: secondName,
          dob: secondDob,
          tob: secondTob,
          place: resolvedSecondPlace,
          lat: secondLat,
          lng: secondLng,
          timezone: secondTz,
          language: familyMemberLang,
          gender: "unspecified",
          paymentStatus: "paid",
          amountInr: 0,
          packageTier: mappedTier,
          razorpayOrderId: rzp.transactionId || orderId
        });
        const secondToken = encodeSecureConsultationToken(secondSession.id, {
          packageTier: mappedTier
        });
        const secondLink = `${origin}/consultation?id=${encodeURIComponent(secondToken)}&session=${secondSession.id}`;
        setFamilySecondGeneratedUrl(secondLink);
      } else {
        setFamilySecondGeneratedUrl(null);
      }
    } catch (err: any) {
      setFamilyCheckoutError(err?.message || "Family checkout failed.");
      setFamilyFallbackVisible(true);
    } finally {
      setFamilyCheckoutBusy(false);
    }
  };

  // Export Personalized Baggona Panchanga PDF
  const handleDownloadConsultationPdf = async () => {
    if (!session || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      let profileToUse = panchangaProfile;
      if (!profileToUse) {
        profileToUse = await computeDevoteePanchangaProfile(session);
        setPanchangaProfile(profileToUse);
      }
      const containerEl =
        consultationPdfRef.current ||
        document.getElementById("consultation-session-pdf-container");
      if (!containerEl) {
        throw new Error("PDF container not mounted");
      }
      const cleanDevotee =
        (session.name || "Devotee")
          .replace(/[^a-zA-Z0-9\u0900-\u0DFF]+/g, "_")
          .replace(/^_+|_+$/g, "") || "Devotee";
      const fileName = `${cleanDevotee}_Baggona_Panchanga_Consultation.pdf`;
      await captureConsultationSessionPdf(containerEl, fileName, true);
      setPdfToast(true);
      setTimeout(() => setPdfToast(false), 3500);
    } catch (err) {
      console.error("[ConsultationChatPage] Failed to export consultation PDF:", err);
      if (typeof window !== "undefined") {
        window.print();
      }
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const formatTimer = (totalSeconds: number): string => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const currentLangMeta =
    CONSULTATION_LANGUAGES.find((l) => l.code === currentLang) || CONSULTATION_LANGUAGES[0];
  const currentI18n = CONSULTATION_MODAL_I18N[currentLang] || CONSULTATION_MODAL_I18N.kn;
  const currentChatUi = CONSULTATION_CHAT_UI_I18N[currentLang] || CONSULTATION_CHAT_UI_I18N.kn;
  const currentExtra = CHAT_EXTRA_I18N[currentLang] || CHAT_EXTRA_I18N.kn;

  // Booking funnel localization (independent of loaded session language!)
  const bookChatUi = CONSULTATION_CHAT_UI_I18N[bookLang] || CONSULTATION_CHAT_UI_I18N.kn;
  const bookModalI18n = CONSULTATION_MODAL_I18N[bookLang] || CONSULTATION_MODAL_I18N.kn;
  const bookExtra = CHAT_EXTRA_I18N[bookLang] || CHAT_EXTRA_I18N.kn;

  const totalDurationSeconds = (session?.durationMinutes || 20) * 60;
  const timerPercentage = Math.min(100, Math.max(0, (remainingSeconds / totalDurationSeconds) * 100));
  const isExpired = session?.status === "expired" || remainingSeconds <= 0;
  const graceHours = Math.floor(readGraceSeconds / 3600);
  const graceMins = Math.floor((readGraceSeconds % 3600) / 60);
  const graceRemainingLabel =
    readGraceSeconds > 0
      ? graceHours > 0
        ? `${graceHours}h ${graceMins}m`
        : `${graceMins}m`
      : "";

  const buildDeepLinkQs = (extra?: Record<string, string>) => {
    const base = new URLSearchParams({
      name: session?.name || "Devotee",
      dob: session?.dob || "1995-05-15",
      tob: session?.tob || "10:30",
      place: session?.place || "Gokarna",
      lat: String(session?.lat ?? 14.5479),
      lng: String(session?.lng ?? 74.3188),
      gender: effectiveGender,
      lang: currentLang
    });
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        base.set(k, v);
      }
    }
    return base.toString();
  };

  // Age-accurate badge label in FAQ dock (child badge ONLY when < 13; youth guidance 13-17 without baby icon)
  const dockAgeBadgeText =
    devoteeAgeYears < 13
      ? agePsychProfile.localizedBadgeLabel[currentLang] || currentChatUi.minorChildBadge
      : devoteeAgeYears < 18
        ? agePsychProfile.localizedBadgeLabel[currentLang]
        : `👤 ${devoteeAgeYears} ${currentChatUi.yearsAgeBadge}`;

  // -------------------------------------------------------------
  // 1. Tampered or Invalid Link Screen
  // -------------------------------------------------------------
  if (isTampered) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] text-amber-950 flex flex-col justify-between font-sans selection:bg-amber-200">
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border-2 border-red-400 rounded-3xl p-6 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-100 border border-red-300 text-red-700 flex items-center justify-center text-3xl">
              ⚠️
            </div>
            <h2 className="text-xl font-bold font-serif text-red-900">
              {currentI18n.tamperedLinkTitle}
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed">
              {currentI18n.tamperedLinkMsg}
            </p>
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900">
              <p className="font-bold">{currentChatUi.brandOrgName}</p>
              <p className="mt-1">
                {currentChatUi.chiefPriestRoleLabel} {DEFAULT_PRIEST_CONTACT.name}
              </p>
            </div>
            <a
              href={DEFAULT_PRIEST_CONTACT.callUri}
              className="block w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 px-4 rounded-xl shadow-md text-sm transition"
            >
              📞 {currentI18n.callPriestBtn}
            </a>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 2. Loading Screen
  // -------------------------------------------------------------
  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] text-amber-950 flex flex-col justify-between font-sans">
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-16 h-16 rounded-2xl border-4 border-amber-500 border-t-transparent animate-spin mb-4" />
          <h2 className="font-serif text-lg font-bold text-amber-900">
            ॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥
          </h2>
          <p className="text-xs text-amber-700 mt-1">{currentChatUi.loadingStatusMsg}</p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 3. Self-Serve Conversion Funnel (Replaces dead-end noTokenProvided screen)
  // -------------------------------------------------------------
  if (noTokenProvided && !session) {
    const packages: Array<{
      id: SelfServePackageId;
      price: string;
      title: string;
      desc: string;
      recommended?: boolean;
    }> = [
        {
          id: "consult_trial_49",
          price: "₹49",
          title: bookExtra.pkgTrialTitle,
          desc: bookExtra.pkgTrialDesc
        },
        {
          id: "consult_250",
          price: "₹250",
          title: bookExtra.pkgStandardTitle,
          desc: bookExtra.pkgStandardDesc,
          recommended: true
        },
        {
          id: "consult_vip_499",
          price: "₹499",
          title: bookExtra.pkgVipTitle,
          desc: bookExtra.pkgVipDesc
        }
      ];

    const ctaText =
      bookTier === "consult_trial_49"
        ? bookChatUi.selfServeTrialCta || bookExtra.pkgTrialTitle
        : bookTier === "consult_vip_499"
          ? `${bookExtra.pkgVipTitle} ➔`
          : bookChatUi.selfServePayCta || bookExtra.pkgStandardTitle;

    return (
      <div
        className="min-h-screen bg-[#FAF6EE] text-amber-950 flex flex-col font-sans selection:bg-amber-200 py-5 px-3 sm:px-4"
        data-testid="self-serve-booking-funnel"
      >
        <div className="max-w-xl w-full mx-auto bg-gradient-to-b from-[#FFFDF9] via-white to-[#FFF8E7] border-2 border-amber-400 rounded-3xl p-4 sm:p-7 shadow-2xl relative overflow-hidden space-y-5">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-700" />

          {/* Header */}
          <div className="text-center space-y-1.5 pt-1">
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">🕉️</span>
              <h1 className="font-serif font-black text-lg sm:text-2xl text-amber-950">
                ॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥
              </h1>
              <span className="text-2xl">🕉️</span>
            </div>
            <h2 className="font-serif font-bold text-sm sm:text-base text-amber-900">
              {bookChatUi.selfServeTitle}
            </h2>
            <p className="text-xs text-amber-800 font-medium">
              {bookChatUi.brandOrgName} • {DEFAULT_PRIEST_CONTACT.name} (9972339362)
            </p>
          </div>

          {/* 7-Language Pills */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-950 block">{bookExtra.formLangLabel}</span>
            <div className="flex flex-wrap gap-1.5">
              {CONSULTATION_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setBookLang(l.code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${bookLang === l.code
                    ? "bg-amber-700 text-white border-amber-800 shadow-xs"
                    : "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100"
                    }`}
                >
                  {l.nativeName}
                </button>
              ))}
            </div>
          </div>

          {/* Birth Chart Form */}
          <form onSubmit={(e) => void handleSelfServeBookAndPay(e)} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="self-serve-name" className="font-bold text-amber-950 block mb-1">
                  {bookExtra.formNameLabel} *
                </label>
                <input
                  id="self-serve-name"
                  type="text"
                  value={bookName}
                  onChange={(e) => setBookName(e.target.value)}
                  placeholder="e.g. Ananya Rao"
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3 py-2 text-sm text-stone-900 focus:outline-hidden"
                />
              </div>
              <div>
                <label htmlFor="self-serve-phone" className="font-bold text-amber-950 block mb-1">
                  📱 {bookExtra.formPhoneLabel}
                </label>
                <input
                  id="self-serve-phone"
                  type="tel"
                  inputMode="tel"
                  value={bookPhone}
                  onChange={(e) => setBookPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3 py-2 text-sm text-stone-900 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="self-serve-dob" className="font-bold text-amber-950 block mb-1">
                  {bookExtra.formDobLabel} *
                </label>
                <input
                  id="self-serve-dob"
                  type="date"
                  value={bookDob}
                  onChange={(e) => setBookDob(e.target.value)}
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-2.5 py-2 text-xs sm:text-sm text-stone-900 focus:outline-hidden"
                />
              </div>
              <div>
                <label htmlFor="self-serve-tob" className="font-bold text-amber-950 block mb-1">
                  {bookExtra.formTobLabel} {!bookTimeUnknown ? "*" : ""}
                </label>
                <input
                  id="self-serve-tob"
                  type="time"
                  value={bookTimeUnknown ? "12:00" : bookTob}
                  disabled={bookTimeUnknown}
                  onChange={(e) => setBookTob(e.target.value)}
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-2.5 py-2 text-xs sm:text-sm text-stone-900 focus:outline-hidden disabled:bg-amber-50 disabled:text-stone-500"
                />
                <label className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-amber-900 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={bookTimeUnknown}
                    onChange={(e) => setBookTimeUnknown(e.target.checked)}
                    className="accent-amber-700"
                  />
                  <span>
                    {bookLang === "kn"
                      ? "ಜನನ ಸಮಯ ತಿಳಿದಿಲ್ಲ (~12:00 ಚಂದ್ರ/ಭಾವ ಆಧಾರಿತ)"
                      : "Unknown time (uses 12:00 Chandra estimate)"}
                  </span>
                </label>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label htmlFor="self-serve-place" className="font-bold text-amber-950 block mb-1">
                  {bookExtra.formPlaceLabel} *
                </label>
                <input
                  id="self-serve-place"
                  type="text"
                  value={bookPlace}
                  onChange={(e) => setBookPlace(e.target.value)}
                  placeholder="Gokarna / Bengaluru"
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3 py-2 text-sm text-stone-900 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Optional Gender Pills */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-bold text-amber-950">{bookChatUi.genderLabel || "Gender"}</span>
                <span className="text-[11px] text-amber-800">{bookChatUi.genderOptionalHint}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    { v: "male", l: `👨 ${bookChatUi.genderMale || "Male"}` },
                    { v: "female", l: `👩 ${bookChatUi.genderFemale || "Female"}` },
                    { v: "other", l: `✨ ${bookChatUi.genderOther || "Other"}` },
                    { v: "unspecified", l: bookChatUi.genderUnspecified || "Skip" }
                  ] as Array<{ v: ConsultationGender; l: string }>
                ).map((g) => (
                  <button
                    key={g.v}
                    type="button"
                    onClick={() => setBookGender(g.v)}
                    className={`px-2 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${bookGender === g.v
                      ? "bg-amber-800 text-white border-amber-900"
                      : "bg-amber-50/70 text-amber-950 border-amber-300 hover:bg-amber-100"
                      }`}
                  >
                    {g.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Canonical Razorpay Package Cards */}
            <div className="space-y-2 pt-1">
              {packages.map((pkg) => {
                const active = bookTier === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    data-testid={`pkg-card-${pkg.id}`}
                    onClick={() => setBookTier(pkg.id)}
                    className={`w-full text-left p-3 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between gap-3 ${active
                      ? "bg-gradient-to-r from-amber-100 via-amber-50 to-orange-50 border-amber-600 shadow-sm"
                      : "bg-white border-amber-200 hover:border-amber-400"
                      }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-serif font-black text-sm text-amber-950">
                          {pkg.title}
                        </span>
                        {pkg.recommended && (
                          <span className="bg-amber-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {bookExtra.recommendedBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-700">{pkg.desc}</p>
                    </div>
                    <span className="font-mono font-black text-base text-amber-900 shrink-0">
                      {pkg.price}
                    </span>
                  </button>
                );
              })}
            </div>

            {bookingError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-300 text-red-800 text-xs font-bold p-2.5 rounded-xl"
              >
                ⚠️ {bookingError}
              </div>
            )}

            <button
              type="submit"
              data-testid="self-serve-submit-btn"
              disabled={bookingBusy}
              className="w-full min-h-[48px] bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white font-serif font-black text-sm sm:text-base py-3 px-5 rounded-2xl shadow-lg border border-amber-300 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{bookingBusy ? bookExtra.paymentProcessing : ctaText}</span>
            </button>
          </form>

          {/* Clean Fallback when Razorpay keys are unavailable in dev/test */}
          {bookingFallbackHint && (
            <div
              data-testid="razorpay-fallback-guidance"
              className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-3.5 space-y-2.5 text-xs text-amber-950"
            >
              <p className="font-medium leading-relaxed">{bookExtra.razorpayUnavailableHint}</p>
              <div className="font-bold text-amber-900 bg-white border border-amber-200 rounded-xl p-2 text-center">
                {bookExtra.upiDirectTitle}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={bookingBusy}
                  onClick={() => void handleOpenStarterPreviewSession()}
                  className="flex-1 bg-amber-700 hover:bg-amber-800 text-white font-bold py-2.5 px-3 rounded-xl shadow-xs transition cursor-pointer"
                >
                  {bookExtra.previewStarterPatrikaBtn}
                </button>
                <a
                  href={DEFAULT_PRIEST_CONTACT.callUri}
                  className="bg-white hover:bg-amber-100 text-amber-950 border border-amber-400 font-bold py-2.5 px-3 rounded-xl text-center transition"
                >
                  📞 {bookModalI18n.callPriestBtn}
                </a>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-600">
            <span>{bookExtra.haveLinkHint}</span>
            <a
              href={DEFAULT_PRIEST_CONTACT.callUri}
              className="font-bold text-amber-900 hover:underline shrink-0"
            >
              📞 9972339362
            </a>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 4. Session Not Found / Permanently Deleted Error Screen
  // -------------------------------------------------------------
  if (sessionError || !session) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] text-amber-950 flex flex-col justify-between font-sans selection:bg-amber-200">
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border-2 border-amber-300 rounded-3xl p-6 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center text-3xl border border-amber-300">
              🕉️
            </div>
            <h2 className="text-xl font-bold font-serif text-amber-950">
              {sessionError ? currentChatUi.sessionStatusHeading : currentI18n.sessionEndedTitle}
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed">
              {sessionError || currentI18n.sessionEndedMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs text-xs transition"
            >
              {currentChatUi.retryLoadingBtn}
            </button>
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900 mt-2">
              <p className="font-bold">{currentChatUi.brandOrgName}</p>
              <p className="mt-1">
                {currentChatUi.chiefPriestRoleLabel} {DEFAULT_PRIEST_CONTACT.name}
              </p>
            </div>
            <a
              href={DEFAULT_PRIEST_CONTACT.callUri}
              className="block w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 px-4 rounded-xl shadow-md text-sm transition"
            >
              📞 {currentI18n.callPriestBtn}
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Unified High-Trust Sanctuary Completion Card (Stitch Temple Sanctuary Screen 3)
  const renderSanctuaryCompletionCard = () => (
    <div
      data-testid="sanctuary-completion-card"
      className="w-full bg-white border border-sanctuary-outline-variant rounded-2xl p-4 sm:p-6 text-center space-y-4 shadow-sanctuary-card my-3 font-sanctuary-body relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-sanctuary-primary via-sanctuary-gold to-sanctuary-primary" />
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sanctuary-gold-soft text-sanctuary-primary text-2xl border border-sanctuary-outline-variant">
        🪔
      </div>
      <div className="space-y-1.5">
        <h3 className="font-sanctuary-display font-semibold text-lg sm:text-xl text-sanctuary-ink">
          {currentI18n.sessionEndedTitle || "॥ ಸಮಾಲೋಚನೆ ಸಂಪನ್ನಗೊಂಡಿದೆ ॥"}
        </h3>
        <p className="text-xs sm:text-sm text-sanctuary-ink-muted leading-relaxed max-w-md mx-auto">
          {currentI18n.sessionEndedMsg}
        </p>
        {graceRemainingLabel && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sanctuary-gold-soft text-sanctuary-gold-ink border border-sanctuary-outline-variant text-xs font-semibold font-sanctuary-mono tabular-nums">
            <span>⏳</span>
            <span>
              {currentChatUi.readPdfWindowBanner} {graceRemainingLabel}
            </span>
          </div>
        )}
      </div>

      {/* Primary Top-Up (+10 Min Instant ₹99) & PDF Download */}
      <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-2xl p-3.5 space-y-2">
        <button
          type="button"
          data-testid="topup-10min-btn"
          disabled={isTopUpBusy}
          onClick={() => void handleTopUp10Minutes()}
          className="w-full bg-sanctuary-success hover:opacity-95 text-white font-semibold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-sanctuary-sm transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <span>{isTopUpBusy ? currentExtra.paymentProcessing : currentChatUi.topUp10MinCta}</span>
        </button>
        {currentChatUi.topUp10MinDesc && (
          <p className="text-xs text-sanctuary-ink-muted">{currentChatUi.topUp10MinDesc}</p>
        )}

        {topUpFallbackVisible && (
          <div className="bg-sanctuary-warning-bg border border-sanctuary-warning/30 rounded-xl p-2.5 text-xs text-sanctuary-warning-ink text-left space-y-1">
            <p className="font-semibold">{currentExtra.upiDirectTitle}</p>
            <p>{currentExtra.razorpayUnavailableHint}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={isDownloadingPdf}
          onClick={() => void handleDownloadConsultationPdf()}
          className="w-full bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-semibold text-xs sm:text-sm py-3 px-4 rounded-xl border border-sanctuary-primary shadow-sanctuary-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-95 cursor-pointer"
        >
          <span>📥</span>
          <span>{isDownloadingPdf ? currentChatUi.downloadingPdfBtn : currentChatUi.downloadPdfBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowFamilyBookingModal(true)}
          className="w-full bg-sanctuary-gold-soft hover:bg-sanctuary-surface-high text-sanctuary-gold-ink font-semibold text-xs sm:text-sm py-3 px-4 rounded-xl border border-sanctuary-outline-variant transition flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
        >
          <span>🎁</span>
          <span>{currentChatUi.bookFamilyPackCta || currentChatUi.bookForFamilyBtn}</span>
        </button>
      </div>

      {/* Sampoorna 25-Chapter Report & 1-Month Personal Panchanga QR Deep-Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
        <a
          href={`/antaranga?${buildDeepLinkQs({ mode: "pdf", ...(session?.packageTier === "vip" ? { vip: "1", csid: session.id } : {}) })}`}
          data-testid="upgrade-sampoorna-link"
          className="bg-sanctuary-surface-low hover:bg-sanctuary-surface-mid border border-sanctuary-outline-variant rounded-xl p-3 transition flex flex-col justify-between gap-1"
        >
          <span className="font-semibold text-xs sm:text-[13px] text-sanctuary-ink flex items-center justify-between gap-1.5 flex-wrap">
            <span>{currentChatUi.upgradeSampoornaCta}</span>
            {session?.packageTier === "vip" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sanctuary-success-bg text-sanctuary-success-ink border border-sanctuary-success/30">
                ✓ {session?.language === "kn" ? "VIP ಪ್ಯಾಕ್‌ನಲ್ಲಿ ಸೇರಿದೆ" : "Included in VIP ₹499"}
              </span>
            )}
          </span>
          <span className="text-xs text-sanctuary-ink-muted">{currentExtra.sampoornaDesc}</span>
        </a>

        <a
          href={`/antaranga?${buildDeepLinkQs({ mode: "calendar" })}`}
          data-testid="book-panchanga-qr-link"
          className="bg-sanctuary-surface-low hover:bg-sanctuary-surface-mid border border-sanctuary-outline-variant rounded-xl p-3 transition flex flex-col justify-between gap-1"
        >
          <span className="font-semibold text-xs sm:text-[13px] text-sanctuary-ink">
            {currentExtra.panchangaQrCta}
          </span>
          <span className="text-xs text-sanctuary-ink-muted">{currentExtra.panchangaQrDesc}</span>
        </a>
      </div>

      {/* Non-Blocking Inline 5-Star Rating & Referral Reward Strip */}
      {!hasSubmittedReview ? (
        <div
          data-testid="inline-expiry-rating-card"
          className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-2xl p-3.5 space-y-2.5"
        >
          <p className="text-xs font-semibold text-sanctuary-ink">{currentExtra.rateInlineTitle}</p>
          <div className="flex items-center justify-center gap-2 text-2xl select-none">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = (hoverStars || selectedStars) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star`}
                  onMouseEnter={() => setHoverStars(star)}
                  onMouseLeave={() => setHoverStars(0)}
                  onClick={() => setSelectedStars(star)}
                  className="transition-transform active:scale-125 hover:scale-110 cursor-pointer"
                >
                  <span className={filled ? "text-sanctuary-gold" : "text-sanctuary-surface-highest"}>★</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder={currentI18n.ratingCommentPlaceholder}
              className="flex-1 bg-white border border-sanctuary-outline-variant focus:border-sanctuary-primary rounded-lg px-3 py-2 text-xs text-sanctuary-ink focus:outline-hidden"
            />
            <button
              type="button"
              disabled={isSubmittingRating}
              onClick={() => void handleSubmitRatingReview()}
              className="bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-semibold text-xs px-3.5 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
            >
              {isSubmittingRating ? currentChatUi.submittingReview : currentI18n.submitRatingBtn}
            </button>
          </div>
        </div>
      ) : unlockedReferralReward ? (
        <div
          data-testid="family-referral-reward-badge"
          className="bg-sanctuary-success-bg border border-sanctuary-success/35 rounded-2xl p-3.5 space-y-2"
        >
          <div className="font-semibold text-xs text-sanctuary-success-ink">
            {currentExtra.referralRewardBadgeTitle}
          </div>
          <p className="text-xs text-sanctuary-success-ink/90">{currentExtra.referralRewardBadgeDesc}</p>
          <button
            type="button"
            onClick={() => setShowFamilyBookingModal(true)}
            className="bg-sanctuary-success hover:opacity-95 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition cursor-pointer"
          >
            🎁 {currentChatUi.bookFamilyPackCta || currentChatUi.bookForFamilyBtn}
          </button>
        </div>
      ) : (
        <div className="text-xs font-semibold text-sanctuary-success-ink bg-sanctuary-success-bg border border-sanctuary-success/25 rounded-xl py-2 px-3">
          🌟 {currentExtra.rateInlineThanks}
        </div>
      )}

      {/* Direct Priest Trust & Call Footer */}
      <div className="w-full bg-sanctuary-surface border border-sanctuary-outline-variant rounded-xl p-3 text-xs text-sanctuary-ink flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="text-center sm:text-left">
          <div className="font-semibold text-sanctuary-primary">{currentChatUi.brandOrgName}</div>
          <div className="text-sanctuary-ink-muted">
            {currentChatUi.chiefPriestRoleLabel} {DEFAULT_PRIEST_CONTACT.name} ({currentChatUi.gokarnaTown})
          </div>
        </div>
        <a
          href={DEFAULT_PRIEST_CONTACT.callUri}
          className="w-full sm:w-auto bg-white hover:bg-sanctuary-surface-mid text-sanctuary-primary border border-sanctuary-primary font-semibold text-xs py-2 px-4 rounded-full transition flex items-center justify-center gap-1.5 shrink-0"
        >
          <span>📞</span>
          <span>{currentI18n.callPriestBtn}</span>
        </a>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] max-h-[100dvh] bg-sanctuary-surface text-sanctuary-ink flex flex-col items-center justify-between font-sanctuary-body selection:bg-sanctuary-gold-soft selection:text-sanctuary-gold-ink overflow-hidden">
      {/* -------------------------------------------------------------
          Header Bar: Unified Sanctuary Header + Slim 4-Pada Strip
          ------------------------------------------------------------- */}
      <header className="w-full bg-sanctuary-surface border-b border-sanctuary-outline-variant sticky top-0 z-30 shadow-sanctuary-sm">
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-sanctuary-gold-soft text-sanctuary-primary flex items-center justify-center font-sanctuary-display text-sm sm:text-base font-bold border border-sanctuary-outline-variant shrink-0">
              🕉️
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="font-sanctuary-display font-semibold text-sanctuary-ink text-sm sm:text-base leading-tight tracking-tight truncate">
                  {currentLang === "en"
                    ? "॥ Baggona Panchanga ॥"
                    : currentLang === "hi" || currentLang === "mr"
                      ? "॥ बग्गोण पंचांग ॥"
                      : currentLang === "te"
                        ? "॥ బగ్గోణ పంచాంగం ॥"
                        : currentLang === "ta"
                          ? "॥ பக்கோண பஞ்சாங்கம் ॥"
                          : currentLang === "ml"
                            ? "॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥"
                            : "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥"}
                </h1>
                <span className="hidden sm:inline-block text-[11px] font-medium bg-sanctuary-surface-mid text-sanctuary-ink-muted px-2 py-0.5 rounded-full border border-sanctuary-outline-variant shrink-0">
                  {currentChatUi.gokarnaTown || "ಗೋಕರ್ಣ"}
                </span>
              </div>
              <p className="hidden sm:block text-xs text-sanctuary-ink-muted font-normal truncate">
                {currentChatUi.headerSubtitle || "ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ ದೈವಜ್ಞ ಮುಖಾಮುಖಿ ಸಮಾಲೋಚನೆ"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {session.status === "pending" ? (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-sanctuary-outline-variant bg-sanctuary-gold-soft text-sanctuary-gold-ink text-xs font-sanctuary-mono font-semibold select-none tabular-nums"
                title={currentChatUi.timerPendingTooltip || currentI18n.timerModalTitle}
              >
                <span className="w-2 h-2 rounded-full bg-sanctuary-success" aria-hidden="true" />
                <span className="text-xs tracking-tight font-semibold">
                  20:00
                </span>
                <span className="hidden sm:inline text-xs text-sanctuary-gold-ink/80 font-sanctuary-body font-medium">
                  ({currentChatUi.timerMinShort || "min"})
                </span>
              </div>
            ) : session.status === "active" && !isExpired ? (
              <button
                type="button"
                onClick={() => setShowTimerDetailsModal(true)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-sanctuary-mono font-semibold cursor-pointer active:scale-95 transition select-none tabular-nums ${remainingSeconds <= 60
                  ? "bg-red-50 text-red-900 border-red-400 animate-pulse"
                  : remainingSeconds < 300
                    ? "bg-sanctuary-warning-bg text-sanctuary-warning-ink border-sanctuary-warning/50"
                    : "bg-sanctuary-gold-soft text-sanctuary-gold-ink border-sanctuary-outline-variant"
                  }`}
                title={
                  remainingSeconds <= 60
                    ? currentChatUi.timerLastMinuteTooltip || "🚨 Last 1 Minute Alert! Tap for Kala Chakra Details"
                    : currentChatUi.timerActiveTooltip || "Tap to see Kala Chakra 4-Pada Timeline Details"
                }
              >
                {remainingSeconds <= 60 ? (
                  <span className="text-xs">🚨</span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-sanctuary-success shrink-0" aria-hidden="true" />
                )}
                <span className="text-xs sm:text-[13px] tracking-tight font-semibold">
                  {formatTimer(remainingSeconds)}
                </span>
                <span className="text-[11px] opacity-75">▾</span>
              </button>
            ) : session.status === "expired" || isExpired ? (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-sanctuary-mono font-semibold bg-sanctuary-gold-soft text-sanctuary-gold-ink border-sanctuary-outline-variant select-none tabular-nums"
                title={currentChatUi.readPdfWindowBanner}
              >
                <span className="text-xs">📥</span>
                <span className="text-xs tracking-tight font-semibold whitespace-nowrap">
                  {graceRemainingLabel
                    ? `${currentChatUi.readPdfWindowBadge} • ${graceRemainingLabel}`
                    : currentChatUi.timerPdfOnlyFallback || "00:00 (PDF Only)"}
                </span>
              </div>
            ) : null}

            {session.status !== "pending" && (
              <>
                <button
                  type="button"
                  onClick={() => void handleDownloadConsultationPdf()}
                  disabled={isDownloadingPdf}
                  className="bg-white hover:bg-sanctuary-surface-low text-sanctuary-ink border border-sanctuary-outline-variant text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 transition disabled:opacity-50 active:scale-95 min-h-[32px] cursor-pointer"
                  title={currentChatUi.downloadPdfBtn}
                >
                  <span>{isDownloadingPdf ? "⏳" : "📥"}</span>
                  <span className="hidden sm:inline">{currentChatUi.downloadPdfShortBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFamilyBookingModal(true)}
                  className="bg-white hover:bg-sanctuary-surface-low text-sanctuary-primary border border-sanctuary-outline-variant text-xs w-8 h-8 rounded-full font-semibold flex items-center justify-center transition active:scale-95 cursor-pointer"
                  title={currentChatUi.bookForFamilyBtn}
                  aria-label={currentChatUi.bookForFamilyBtn}
                >
                  <span>🎁</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShow3DPortal(true)}
              data-testid="open-3d-portal-btn"
              className="bg-sanctuary-gold-soft/80 hover:bg-sanctuary-gold-soft text-sanctuary-gold-ink border border-sanctuary-outline-variant text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 transition min-h-[32px] cursor-pointer"
              title="3D Sacred Sanctuary View"
            >
              <span>✦</span>
              <span className="hidden sm:inline">3D</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRatingModal(true)}
              className="bg-white hover:bg-sanctuary-surface-low text-sanctuary-primary border border-sanctuary-outline-variant text-xs px-2 py-1 rounded-full font-semibold flex items-center gap-1 transition min-h-[32px] cursor-pointer"
              title={currentI18n.ratingModalTitle}
            >
              <span>⭐</span>
              <span className="hidden sm:inline">{currentI18n.ratingTriggerBtn}</span>
            </button>
            <span className="hidden sm:inline-block bg-sanctuary-surface-low text-sanctuary-ink border border-sanctuary-outline-variant text-xs px-2.5 py-1 rounded-full font-medium">
              {currentLangMeta.nativeName}
            </span>
          </div>
        </div>

        {/* Sleek 2px Live Remaining Time Progress Bar */}
        {session.status === "active" && !isExpired && (
          <div className="w-full h-[2px] bg-sanctuary-surface-mid overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${remainingSeconds <= 60
                ? "bg-red-600"
                : remainingSeconds < 300
                  ? "bg-sanctuary-warning"
                  : "bg-sanctuary-gold"
                }`}
              style={{ width: `${timerPercentage}%` }}
            />
          </div>
        )}

        {/* Slim 4-Pada Progress Strip directly under active chat header (opens full Kala Chakra modal on tap) */}
        {session.status === "active" && !isExpired && (
          <SlimKalaChakraPadaStrip
            remainingSeconds={remainingSeconds}
            totalDurationSeconds={totalDurationSeconds}
            language={session.language}
            onOpenDetails={() => setShowTimerDetailsModal(true)}
          />
        )}

        {/* Non-Blocking Inline Action Error Toast */}
        {actionBannerError && (
          <div className="bg-red-700 text-white px-4 py-2 border-b border-red-400 flex items-center justify-between text-xs font-sans font-bold shadow-md animate-fadeIn">
            <div className="max-w-2xl mx-auto w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span>⚠️</span>
                <span>{actionBannerError}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionBannerError(null)}
                className="text-red-100 hover:text-white text-sm font-bold px-1.5"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Action Success Toast (e.g. +10 min extended) */}
        {actionSuccessToast && (
          <div className="bg-emerald-700 text-white px-4 py-2 border-b border-emerald-400 flex items-center justify-between text-xs font-sans font-bold shadow-md animate-fadeIn">
            <div className="max-w-2xl mx-auto w-full flex items-center justify-between gap-2">
              <span>{actionSuccessToast}</span>
              <button
                type="button"
                onClick={() => setActionSuccessToast(null)}
                className="text-emerald-100 hover:text-white text-sm font-bold px-1.5"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* PDF Ready Success Toast */}
        {pdfToast && (
          <div className="bg-gradient-to-r from-emerald-700 to-emerald-800 text-white px-4 py-1.5 border-b border-emerald-300 flex items-center justify-between text-xs font-serif font-bold shadow-md animate-fadeIn">
            <div className="max-w-2xl mx-auto w-full flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">📥</span>
                <span>{currentChatUi.pdfReadyToast}</span>
              </div>
              <button
                type="button"
                onClick={() => setPdfToast(false)}
                className="text-emerald-200 hover:text-white text-sm font-bold px-1"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* 5-Star Rating Success Toast */}
        {ratingToast && (
          <div className="bg-gradient-to-r from-amber-700 to-amber-800 text-amber-50 px-4 py-1.5 border-b border-amber-300 flex items-center justify-between text-xs font-serif font-bold shadow-md animate-fadeIn">
            <div className="max-w-2xl mx-auto w-full flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">🌟</span>
                <span>{currentI18n.ratingSubmittedToast}</span>
              </div>
              <button
                onClick={() => setRatingToast(false)}
                className="text-amber-200 hover:text-white text-sm font-bold px-1"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </header>

      {/* -------------------------------------------------------------
          Devotee Profile & Sacred Panchanga Patrika Card Switch
          ------------------------------------------------------------- */}
      {session.status === "pending" ? (
        <>
          <div className="w-full max-w-2xl px-3 py-4 flex-1 flex flex-col justify-start overflow-y-auto overscroll-contain pb-28">
            <div className="mb-2 flex justify-center">
              <button
                type="button"
                onClick={() => setShow3DPortal(true)}
                data-testid="replay-3d-portal-btn"
                className="inline-flex items-center gap-1.5 rounded-full border border-sanctuary-outline-variant bg-sanctuary-gold-soft/80 hover:bg-sanctuary-gold-soft px-3.5 py-1.5 text-xs font-semibold text-sanctuary-gold-ink shadow-sanctuary-sm transition cursor-pointer"
              >
                <span aria-hidden="true">✦</span>
                <span>
                  {currentLang === "kn"
                    ? "3D ದೈವಿಕ ಮಂಡಲ ಪ್ರವೇಶ ನೋಡಿ"
                    : currentLang === "hi"
                      ? "3D पवित्र मंडल प्रवेश देखें"
                      : currentLang === "mr"
                        ? "3D पावन मंडळ प्रवेश पहा"
                        : currentLang === "te"
                          ? "3D దివ్య మండల ప్రవేశం చూడండి"
                          : currentLang === "ta"
                            ? "3D தெய்வீக மண்டல நுழைவு"
                            : currentLang === "ml"
                              ? "3D ദിവ്യമണ്ഡല പ്രവേശനം കാണുക"
                              : "Experience 3D Sanctuary Portal"}
                </span>
              </button>
            </div>
            {panchangaProfile ? (
              <DevoteePanchangaPatrikaCard
                profile={panchangaProfile}
                variant="landing"
                language={currentLang}
                onStartConsultation={() => void handleStartConsultationFromCard()}
                phoneInput={contactPhone}
                onPhoneInputChange={(val) => {
                  setContactPhone(val);
                  if (inlinePhoneError) setInlinePhoneError(null);
                }}
                phoneError={inlinePhoneError}
                genderInput={selectedGender}
                onGenderChange={handleGenderSelect}
                ageYears={devoteeAgeYears}
                onPlayWelcomeSample={handlePlayWelcomeSample}
                welcomeSampleState={welcomeSampleState}
                isStarting={startingTimer}
              />
            ) : (
              <div className="bg-white/90 border border-amber-300 rounded-2xl p-6 text-center text-amber-950 font-serif shadow-md space-y-3">
                <span className="text-3xl animate-spin block">☸️</span>
                <p className="font-bold text-sm">{currentChatUi.patrikaLoading}</p>
              </div>
            )}
          </div>

          {/* Sticky Mobile Floating Action Bar */}
          <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF6EE]/95 border-t-2 border-amber-400 p-3 shadow-2xl backdrop-blur-md pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-1.5">
            {inlinePhoneError && (
              <p className="text-[11px] font-bold text-red-700 text-center">
                ⚠️ {inlinePhoneError}
              </p>
            )}
            <button
              type="button"
              onClick={() => void handleStartConsultationFromCard()}
              disabled={startingTimer}
              className="w-full bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white font-serif font-black text-sm sm:text-base py-3.5 px-4 rounded-2xl shadow-xl border border-amber-300 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="text-lg">🪔</span>
              <span>
                {startingTimer
                  ? currentChatUi.startingSession || "ಪ್ರಾರಂಭಿಸಲಾಗುತ್ತಿದೆ..."
                  : panchangaProfile?.labels?.startConsultationBtn ||
                  currentI18n.startTimerBtn ||
                  "ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ (Start 20-Min)"}
              </span>
              <span>➔</span>
            </button>
          </div>
        </>
      ) : (session.status === "expired" || isExpired) && messages.length === 0 ? (
        <div className="w-full max-w-2xl mx-auto flex-1 px-4 py-6 overflow-y-auto flex flex-col justify-center">
          {renderSanctuaryCompletionCard()}
        </div>
      ) : (
        <>
          {/* -------------------------------------------------------------
              Main Chat Conversation Thread
              ------------------------------------------------------------- */}
          <main
            ref={chatMainRef}
            onScroll={() => {
              const el = chatMainRef.current;
              if (!el) return;
              const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
              setShowScrollToLatest(distFromBottom > 140);
            }}
            className="w-full max-w-2xl flex-1 px-3 py-3 overflow-y-auto space-y-3.5 overscroll-contain relative"
          >
            {panchangaProfile && (
              <div className="w-full pb-1">
                <DevoteePanchangaPatrikaCard
                  profile={panchangaProfile}
                  variant="banner"
                  language={currentLang}
                  genderInput={effectiveGender}
                  onGenderChange={handleGenderSelect}
                />
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              const isThisSpeaking = speakingMessageId === msg.id;
              const thisVoiceState: VoicePlaybackState = isThisSpeaking ? voicePlaybackState : "idle";
              const paragraphs = msg.text.split("\n\n").filter((p) => p.trim().length > 0);
              const isWelcomeGreetingMsg =
                msg.id === "msg_welcome" || msg.id.startsWith("welcome_");

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"} w-full`}
                >
                  <div className="flex items-center gap-1 text-xs font-medium text-sanctuary-ink-muted mb-1 px-1">
                    <span>
                      {isUser ? currentChatUi.devoteeSenderTag : currentChatUi.astrologerSenderTag}
                    </span>
                    <span className="font-sanctuary-mono tabular-nums text-[11px] opacity-80">
                      •{" "}
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </div>

                  <div
                    className={`transition-all break-words [overflow-wrap:anywhere] overflow-hidden ${isUser
                      ? "max-w-[86%] rounded-2xl rounded-br-sm px-4 py-3 text-sm sm:text-[15px] leading-relaxed bg-sanctuary-gold-soft border border-sanctuary-outline-variant text-sanctuary-gold-ink font-medium"
                      : "w-full max-w-full rounded-2xl p-3.5 sm:p-5 text-sm sm:text-[15px] bg-white border border-sanctuary-outline-variant text-sanctuary-ink shadow-sanctuary-card space-y-3"
                      }`}
                  >
                    {isUser ? (
                      <>
                        {paragraphs.map((para, idx) => (
                          <p key={idx} className="whitespace-pre-line">
                            {para}
                          </p>
                        ))}
                        <div className="pt-1.5 flex items-center justify-end mt-1">
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.text)}
                            className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 hover:bg-white text-sanctuary-gold-ink font-medium text-[11px] transition active:scale-95 border border-sanctuary-outline-variant cursor-pointer"
                            title={currentChatUi.copyBtn}
                          >
                            <span>
                              {copiedMessageId === msg.id ? currentChatUi.copiedToast : currentChatUi.copyBtn}
                            </span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Integrated Neural Voice Player Bar (Stitch Temple Sanctuary style) */}
                        <div className="w-full px-3 py-2.5 rounded-xl bg-sanctuary-surface-low border border-sanctuary-outline-variant flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 overflow-hidden min-w-0 flex-1">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0 transition-colors ${thisVoiceState === "loading"
                                ? "bg-sanctuary-gold text-sanctuary-ink"
                                : thisVoiceState === "playing"
                                  ? "bg-red-600 text-white"
                                  : thisVoiceState === "paused"
                                    ? "bg-sanctuary-secondary text-white"
                                    : "bg-sanctuary-primary text-white"
                                }`}
                            >
                              {thisVoiceState === "loading" ? (
                                <span
                                  className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"
                                  aria-hidden="true"
                                />
                              ) : thisVoiceState === "playing" ? (
                                "🔊"
                              ) : thisVoiceState === "paused" ? (
                                "⏸️"
                              ) : (
                                "🎙️"
                              )}
                            </div>
                            <div className="truncate">
                              <p className="font-semibold text-xs text-sanctuary-ink truncate">
                                {thisVoiceState === "loading"
                                  ? `⏳ ${currentExtra.synthesizingVoice}`
                                  : thisVoiceState === "playing"
                                    ? currentChatUi.audioPriestPlaying
                                    : thisVoiceState === "paused"
                                      ? currentChatUi.pauseAudio || "Paused"
                                      : currentChatUi.audioPriestIdle}
                              </p>
                              <p className="text-[11px] text-sanctuary-ink-muted truncate">
                                {thisVoiceState === "loading"
                                  ? currentChatUi.audioPriestIdleSub
                                  : thisVoiceState === "playing" || thisVoiceState === "paused"
                                    ? currentChatUi.audioPriestPlayingSub
                                    : currentChatUi.audioPriestIdleSub}
                              </p>
                            </div>
                          </div>

                          {/* State-Driven Voice Action Controls */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {thisVoiceState === "idle" && (
                              <button
                                type="button"
                                onClick={() => handlePlayTTS(msg.id, msg.text)}
                                className="px-3.5 py-1.5 rounded-full font-semibold text-xs transition active:scale-95 flex items-center gap-1.5 shrink-0 min-h-[34px] bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white cursor-pointer"
                              >
                                <span>{currentChatUi.audioPlayBtn}</span>
                              </button>
                            )}

                            {thisVoiceState === "loading" && (
                              <button
                                type="button"
                                data-testid={`tts-loading-cancel-${msg.id}`}
                                onClick={() => stopAllVoicePlayback()}
                                className="px-3 py-1.5 rounded-full font-semibold text-xs transition active:scale-95 flex items-center gap-1.5 shrink-0 min-h-[34px] bg-white hover:bg-sanctuary-surface-mid text-sanctuary-ink border border-sanctuary-outline-variant cursor-pointer"
                              >
                                <span
                                  className="w-3 h-3 rounded-full border-2 border-sanctuary-primary border-t-transparent animate-spin"
                                  aria-hidden="true"
                                />
                                <span>{currentChatUi.cancelBtn}</span>
                              </button>
                            )}

                            {(thisVoiceState === "playing" || thisVoiceState === "paused") && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSeekTTS(-10)}
                                  className="px-2 py-1.5 rounded-full font-sanctuary-mono font-medium text-xs bg-white hover:bg-sanctuary-surface-mid text-sanctuary-ink border border-sanctuary-outline-variant transition cursor-pointer"
                                  title={currentExtra.seekBack10}
                                >
                                  {currentExtra.seekBack10}
                                </button>
                                <button
                                  type="button"
                                  onClick={
                                    thisVoiceState === "paused" ? handleResumeTTS : handlePauseTTS
                                  }
                                  className="px-2.5 py-1.5 rounded-full font-semibold text-xs bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white transition cursor-pointer"
                                >
                                  {thisVoiceState === "paused"
                                    ? currentChatUi.resumeAudio || "▶️"
                                    : currentChatUi.pauseAudio || "⏸️"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSeekTTS(10)}
                                  className="px-2 py-1.5 rounded-full font-sanctuary-mono font-medium text-xs bg-white hover:bg-sanctuary-surface-mid text-sanctuary-ink border border-sanctuary-outline-variant transition cursor-pointer"
                                  title={currentExtra.seekFwd10}
                                >
                                  {currentExtra.seekFwd10}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePlayTTS(msg.id, msg.text)}
                                  className="px-2.5 py-1.5 rounded-full font-semibold text-xs bg-red-600 hover:bg-red-700 text-white transition cursor-pointer"
                                >
                                  {currentChatUi.stopAudio}
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Flowing Sacred Guidance Paragraphs */}
                        <div className="pt-0.5 space-y-3">
                          {paragraphs.map((para, pIdx) => {
                            const isLeadAnswer =
                              pIdx === 0 && !isWelcomeGreetingMsg && paragraphs.length > 1;
                            if (isLeadAnswer) {
                              return (
                                <div
                                  key={pIdx}
                                  className="bg-sanctuary-gold-soft/55 border border-sanctuary-outline-variant border-l-4 border-l-sanctuary-gold rounded-xl px-3.5 py-3"
                                >
                                  <div className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-sanctuary-primary mb-1">
                                    <span>✨</span>
                                    <span>{currentChatUi.directAnswerTag}</span>
                                  </div>
                                  <p className="whitespace-pre-line text-sm sm:text-[15px] text-sanctuary-gold-ink font-medium leading-[1.7]">
                                    {para}
                                  </p>
                                </div>
                              );
                            }
                            return (
                              <p
                                key={pIdx}
                                className="whitespace-pre-line text-sm sm:text-[15px] text-sanctuary-ink leading-[1.75] px-0.5"
                              >
                                {para}
                              </p>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {/* Dedicated Luxury Gold Dosha & Karma Insight Card + Book Gokarna Parihara / Seva CTA */}
                    {!isUser && msg.activeDoshaCard && isDoshaCardFirstOccurrence[msg.id] && (
                      <div className="mt-3 mb-2 p-3.5 bg-gradient-to-br from-amber-50 via-orange-50/80 to-amber-100/90 border-2 border-amber-400/90 rounded-2xl shadow-md text-amber-950 font-serif space-y-2.5">
                        <div className="flex items-center justify-between border-b border-amber-300 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🪐</span>
                            <span className="font-bold text-amber-950 text-xs sm:text-sm tracking-wide">
                              {currentChatUi.doshaCardTitle}
                            </span>
                          </div>
                          <span className="bg-red-700 text-white text-[11px] font-sans font-bold px-2.5 py-0.5 rounded-full shadow-2xs">
                            {currentChatUi.specialPariharaBadge}
                          </span>
                        </div>

                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-start gap-2">
                            <span className="text-amber-800 font-bold whitespace-nowrap">
                              {currentChatUi.doshaAfflictionLabel}
                            </span>
                            <span className="text-red-900 font-bold">{msg.activeDoshaCard.doshaName}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-amber-800 font-bold whitespace-nowrap">
                              {currentChatUi.planetaryCauseLabel}
                            </span>
                            <span className="text-amber-900 leading-relaxed">
                              {msg.activeDoshaCard.technicalWhy}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-amber-800 font-bold whitespace-nowrap">
                              {currentChatUi.currentImpactLabel}
                            </span>
                            <span className="text-amber-950 leading-relaxed">
                              {msg.activeDoshaCard.currentLifeProblems}
                            </span>
                          </div>
                          <div className="flex items-start gap-2 bg-amber-100/80 p-2.5 rounded-xl border border-amber-300">
                            <span className="text-amber-900 font-bold whitespace-nowrap">
                              {currentChatUi.remedySankalpaLabel}
                            </span>
                            <span className="text-amber-950 font-medium leading-relaxed">
                              {msg.activeDoshaCard.recommendedPooja}
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-amber-300 flex items-center justify-between gap-2 flex-wrap">
                          <div className="text-xs text-amber-900 font-sans">
                            <span>{currentChatUi.priestLabel}</span>
                            <span className="font-bold">
                              {msg.activeDoshaCard.priestName || DEFAULT_PRIEST_CONTACT.name}
                            </span>
                            <span className="block text-[11px] text-amber-800/85">
                              {currentChatUi.gokarnaLocationLabel}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <a
                              href={`/seva?${buildDeepLinkQs({ dosha: msg.activeDoshaCard.doshaName })}`}
                              data-testid="dosha-book-seva-cta"
                              className="bg-amber-700 hover:bg-amber-800 text-white font-sans text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs transition flex items-center gap-1"
                            >
                              <span>{currentChatUi.bookGokarnaSevaCta}</span>
                            </a>
                            <a
                              href={`tel:${msg.activeDoshaCard.priestPhone || DEFAULT_PRIEST_CONTACT.phone}`}
                              className="bg-red-700 hover:bg-red-800 text-white font-sans text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs transition flex items-center gap-1"
                            >
                              <span>{currentChatUi.directCallBtn}</span>
                              <span className="text-[11px] opacity-90">
                                ({msg.activeDoshaCard.priestPhone || DEFAULT_PRIEST_CONTACT.phone})
                              </span>
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Fallback Dosha Badge */}
                    {!isUser && !msg.activeDoshaCard && msg.hasDosha && isDoshaCardFirstOccurrence[msg.id] && (
                      <div className="mt-2 mb-1 p-2.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-400 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 font-serif shadow-2xs">
                        <div className="flex items-center gap-2">
                          <span className="text-base">⚡</span>
                          <div>
                            <span className="font-bold text-amber-900 block">
                              {currentChatUi.doshaBadgeFallback}
                            </span>
                            <span className="text-xs text-amber-800">
                              {msg.doshaName || currentChatUi.specialDoshaFallback}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`/seva?${buildDeepLinkQs({ dosha: msg.doshaName || "Dosha" })}`}
                            className="bg-amber-700 hover:bg-amber-800 text-white font-sans text-xs font-bold px-2.5 py-1 rounded-md shadow-2xs transition whitespace-nowrap"
                          >
                            {currentChatUi.bookGokarnaSevaCta}
                          </a>
                          <a
                            href={DEFAULT_PRIEST_CONTACT.callUri}
                            className="bg-red-700 hover:bg-red-800 text-white font-sans text-xs font-bold px-2.5 py-1 rounded-md shadow-2xs transition whitespace-nowrap"
                          >
                            {currentChatUi.callRemedyBtn}
                          </a>
                        </div>
                      </div>
                    )}

                        {/* Verified Live Astronomical Chart Basis Pills & 1-Tap Expandable Proof Drawer */}
                        {!isUser && !isWelcomeGreetingMsg && !msg.id.startsWith("astro_err_") && (() => {
                          const basis = msg.chartBasis;
                          const effectiveBasis = basis || (panchangaProfile ? {
                            lagna: panchangaProfile.lagna,
                            moonSign: panchangaProfile.rashi,
                            nakshatra: panchangaProfile.nakshatra,
                            pada: panchangaProfile.pada,
                            currentDasha: panchangaProfile.runningDasha || "",
                            shaniTransit: "",
                            guruTransit: "",
                            retrogradePlanets: [] as string[],
                            activeDoshaName: msg.doshaName,
                            groundingVerified: true,
                            engineLabel: currentLang === "en" ? "Verified Live Chart" : currentLang === "hi" ? "लाइव कुंडली सत्यापित" : currentLang === "mr" ? "लाइव्ह कुंडली प्रमाणित" : currentLang === "te" ? "లైవ్ కుండలి ధృవీకరించబడింది" : currentLang === "ta" ? "நேரலை ஜாதகம் உறுதி" : currentLang === "ml" ? "ലൈവ് ജാതകം സ്ഥിരീകരിച്ചു" : "ಲೈವ್ ಕುಂಡಲಿ ಪರಿಶೀಲಿತ",
                            categoryLabel: msg.intent,
                            nextTransitHighlight: undefined
                          } : null);
                          if (!effectiveBasis) return null;
                          const isExpanded = Boolean(expandedProofIds[msg.id]);
                          const proofLabels =
                            currentLang === "en"
                              ? { show: "Chart Proof", hide: "Hide Proof", birth: "Birth Anchor", dasha: "Active Dasha", gochara: "Live Gochara", retro: "Retrograde", allDirect: "All Direct", next: "Next Shift", dosha: "Dosha Check", none: "None active", note: "Computed mathematically from exact birth timestamp & Lahiri ephemeris." }
                              : currentLang === "hi"
                                ? { show: "गणित प्रमाण", hide: "छुपाएं", birth: "जन्म आधार", dasha: "वर्तमान दशा", gochara: "लाइव गोचर", retro: "वक्री ग्रह", allDirect: "सभी मार्गी", next: "अगला गोचर", dosha: "दोष जांच", none: "कोई सक्रिय नहीं", note: "सटीक जन्म समय एवं लाहिड़ी पंचांग गणित पर आधारित।" }
                                : currentLang === "mr"
                                  ? { show: "गणित पुरावा", hide: "लपवा", birth: "जन्म आधार", dasha: "चालू दशा", gochara: "लाइव्ह गोचर", retro: "वक्री ग्रह", allDirect: "सर्व मार्गी", next: "पुढील गोचर", dosha: "दोष तपासणी", none: "काही नाही", note: "अचूक जन्मवेळ व लाहिरी पंचांग गणितावर आधारित." }
                                  : currentLang === "te"
                                    ? { show: "గణిత ఆధారం", hide: "దాచు", birth: "జన్మ ఆధారం", dasha: "ప్రస్తుత దశ", gochara: "లైవ్ గోచారం", retro: "వక్ర గ్రహాలు", allDirect: "అన్నీ ఋజుగతి", next: "తదుపరి మార్పు", dosha: "దోష పరిశీలన", none: "లేవు", note: "ఖచ్చితమైన జన్మ సమయం మరియు లాహిరి సిద్ధాంత ఆధారంగా గణించబడింది." }
                                    : currentLang === "ta"
                                      ? { show: "கணித ஆதாரம்", hide: "மறை", birth: "பிறப்பு அடிப்படை", dasha: "நடப்பு தசை", gochara: "நேரலை கோசாரம்", retro: "வக்ர கிரகங்கள்", allDirect: "அனைத்தும் நேர்கதி", next: "அடுத்த மாற்றம்", dosha: "தோஷ ஆய்வு", none: "இல்லை", note: "துல்லியமான பிறப்பு நேரம் மற்றும் லாஹிரி கணித அடிப்படையில் கணிக்கப்பட்டது." }
                                      : currentLang === "ml"
                                        ? { show: "ഗണിത തെളിവ്", hide: "മറയ്ക്കുക", birth: "ജന്മ അടിസ്ഥാനം", dasha: "നിലവിലെ ദശ", gochara: "ലൈവ് ഗോചരം", retro: "വക്ര ഗ്രഹങ്ങൾ", allDirect: "എല്ലാം നേർഗതി", next: "അടുത്ത മാറ്റം", dosha: "ദോഷ പരിശോധന", none: "ഇല്ല", note: "കൃത്യമായ ജനനസമയവും ലാഹിരി ഗണിതവും അടിസ്ഥാനമാക്കി കണക്കാക്കിയത്." }
                                        : { show: "ಜ್ಯೋತಿಷ್ಯ ಆಧಾರ", hide: "ಮುಚ್ಚಿ", birth: "ಜನ್ಮ ಆಧಾರ", dasha: "ಪ್ರಸ್ತುತ ದಶೆ", gochara: "ಲೈವ್ ಗೋಚಾರ", retro: "ವಕ್ರ ಗ್ರಹಗಳು", allDirect: "ಎಲ್ಲವೂ ನೇರಗತಿ", next: "ಮುಂದಿನ ಸಂಚಾರ", dosha: "ದೋಷ ಪರಿಶೀಲನೆ", none: "ಪ್ರಮುಖ ದೋಷವಿಲ್ಲ", note: "ನಿಖರ ಜನ್ಮ ಸಮಯ ಮತ್ತು ಲಾಹಿರಿ ಸಿದ್ಧಾಂತದ ಗಣಿತದಿಂದ ದೃಢೀಕರಿಸಲಾಗಿದೆ." };
                          return (
                            <div className="pt-1">
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-sans">
                                <span className="inline-flex items-center gap-1 rounded-full border border-sanctuary-success/30 bg-sanctuary-success-bg px-2.5 py-0.5 font-semibold text-sanctuary-success-ink">
                                  <span aria-hidden="true">✓</span>
                                  <span>{effectiveBasis.engineLabel}</span>
                                </span>
                                {effectiveBasis.lagna && (
                                  <span className="rounded-full border border-sanctuary-outline-variant bg-sanctuary-surface-low px-2.5 py-0.5 font-medium text-sanctuary-ink">
                                    {effectiveBasis.lagna}
                                  </span>
                                )}
                                {effectiveBasis.nakshatra && (
                                  <span className="rounded-full border border-sanctuary-outline-variant bg-sanctuary-surface-low px-2.5 py-0.5 font-medium text-sanctuary-ink">
                                    {effectiveBasis.nakshatra} ({effectiveBasis.pada})
                                  </span>
                                )}
                                <button
                                  type="button"
                                  data-testid={`chart-proof-toggle-${msg.id}`}
                                  onClick={() => toggleProofDrawer(msg.id)}
                                  className="ml-auto inline-flex items-center gap-1 rounded-full border border-sanctuary-outline-variant bg-white hover:bg-sanctuary-surface-mid px-2.5 py-0.5 font-semibold text-sanctuary-primary transition cursor-pointer"
                                >
                                  <span aria-hidden="true">{isExpanded ? "▴" : "🔍"}</span>
                                  <span>{isExpanded ? proofLabels.hide : proofLabels.show}</span>
                                </button>
                              </div>

                              {isExpanded && (
                                <div
                                  data-testid={`chart-proof-drawer-${msg.id}`}
                                  className="mt-2 rounded-xl border border-amber-300 bg-[#FAF6EE] p-3 text-[11.5px] font-sans text-stone-900 space-y-1.5 shadow-inner"
                                >
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    <div>
                                      <span className="font-bold text-amber-900">{proofLabels.birth}: </span>
                                      <span>{effectiveBasis.lagna} • {effectiveBasis.moonSign} • {effectiveBasis.nakshatra} ({effectiveBasis.pada})</span>
                                    </div>
                                    {effectiveBasis.currentDasha && (
                                      <div>
                                        <span className="font-bold text-amber-900">{proofLabels.dasha}: </span>
                                        <span>{effectiveBasis.currentDasha}</span>
                                      </div>
                                    )}
                                    {(effectiveBasis.shaniTransit || effectiveBasis.guruTransit) && (
                                      <div className="sm:col-span-2">
                                        <span className="font-bold text-amber-900">{proofLabels.gochara}: </span>
                                        <span>{[effectiveBasis.shaniTransit, effectiveBasis.guruTransit].filter(Boolean).join(" • ")}</span>
                                      </div>
                                    )}
                                    <div>
                                      <span className="font-bold text-amber-900">{proofLabels.retro}: </span>
                                      <span>
                                        {effectiveBasis.retrogradePlanets.length > 0
                                          ? effectiveBasis.retrogradePlanets.join(", ")
                                          : proofLabels.allDirect}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="font-bold text-amber-900">{proofLabels.dosha}: </span>
                                      <span>{effectiveBasis.activeDoshaName || proofLabels.none}</span>
                                    </div>
                                    {effectiveBasis.nextTransitHighlight && (
                                      <div className="sm:col-span-2 text-[11px] text-amber-950/90">
                                        <span className="font-bold text-amber-900">{proofLabels.next}: </span>
                                        <span>{effectiveBasis.nextTransitHighlight}</span>
                                      </div>
                                    )}
                                  </div>
                                  <p className="pt-1 border-t border-amber-200/80 text-[10.5px] italic text-stone-600">
                                    {proofLabels.note}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Astrologer Card Footer */}
                        {!isUser && (
                          <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between text-xs gap-2 flex-wrap">
                            <span className="text-amber-800/85 font-sans italic truncate max-w-[240px]">
                              {currentChatUi.astrologerFooterNote}
                            </span>
                            <div className="flex items-center gap-1.5 ml-auto">
                              {!isWelcomeGreetingMsg && !msg.id.startsWith("astro_err_") && (
                                <a
                                  href={`https://wa.me/?text=${encodeURIComponent(
                                    `॥ Baggona Panchanga — Sri Kshetra Gokarna ॥\n\n${msg.text}\n\n— Chief Priest Shreeram Pandit (9972339362)`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid={`share-answer-wa-${msg.id}`}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg font-sans font-bold text-xs transition active:scale-95 min-h-[32px] bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300"
                                >
                                  <span aria-hidden="true">📲</span>
                                  <span>
                                    {currentLang === "en"
                                      ? "Share"
                                      : currentLang === "hi" || currentLang === "mr"
                                        ? "शेयर"
                                        : currentLang === "te"
                                          ? "షేర్"
                                          : currentLang === "ta"
                                            ? "பகிர்"
                                            : currentLang === "ml"
                                              ? "പങ്കിടുക"
                                              : "ಹಂಚಿ"}
                                  </span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg.id, msg.text)}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-sans font-bold text-xs transition active:scale-95 min-h-[32px] ${copiedMessageId === msg.id
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-400 shadow-2xs"
                                  : "bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300"
                                  }`}
                                title={currentChatUi.copyBtn}
                              >
                                <span>
                                  {copiedMessageId === msg.id ? currentChatUi.copiedToast : currentChatUi.copyBtn}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                  </div>
                </div>
              );
            })}

            {/* Typing / Generating Indicator */}
            {isGenerating && (
              <div role="status" aria-live="polite" className="flex flex-col items-start w-full animate-pulse">
                <span className="text-xs font-bold text-amber-900 mb-1 px-1">
                  {currentChatUi.typingAstrologer}
                </span>
                <div className="bg-white border-2 border-amber-300 rounded-2xl rounded-bl-xs p-3.5 text-xs sm:text-sm text-amber-900 font-serif flex items-center gap-2 shadow-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-bounce" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-bounce [animation-delay:0.4s]" />
                  <span className="font-sans ml-1 text-amber-800">
                    {currentChatUi.synthesizingAnswer}
                  </span>
                </div>
              </div>
            )}

            {/* Single Unified Post-Expiry Sanctuary Completion Card */}
            {(isExpired || session.status === "expired") && renderSanctuaryCompletionCard()}

            <div ref={messagesEndRef} />

            {showScrollToLatest && messages.length > 1 && (
              <div className="sticky bottom-2 flex justify-center pointer-events-none z-10">
                <button
                  type="button"
                  onClick={() => {
                    scrollToMessagesBottom();
                    setShowScrollToLatest(false);
                  }}
                  className="pointer-events-auto bg-amber-900/95 hover:bg-amber-950 text-amber-50 border border-amber-400 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 backdrop-blur-xs transition active:scale-95 cursor-pointer"
                >
                  <span>{currentChatUi.jumpLatestBtn || "↓ Latest Answer"}</span>
                </button>
              </div>
            )}
          </main>

          {/* -------------------------------------------------------------
              Footer Input Bar (or Slim Expired Action Bar — never duplicated)
              ------------------------------------------------------------- */}
                        <footer className="w-full bg-sanctuary-surface border-t border-sanctuary-outline-variant sticky bottom-0 z-20 p-2.5 sm:p-3">
            <div className="max-w-2xl mx-auto space-y-2">
              {!isExpired && !isVoiceRecordMode && quickFaqChips.length > 0 && (
                <div className="pt-0.5 pb-1">
                  <div className="flex items-center justify-between text-xs text-amber-900 font-serif mb-1 px-1 gap-2">
                    <span className="flex items-center gap-1 font-semibold truncate">
                      <span>✨</span>
                      <span className="truncate">{currentChatUi.faqDockHeader}</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="hidden sm:inline-flex items-center rounded-full border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-sans font-bold text-amber-900"
                        title="Questions asked & active 4-Pada phase"
                      >
                        {currentLang === "kn"
                          ? `ಪ್ರಶ್ನೆ ${messages.filter((m) => m.sender === "user").length} • ಪಾದ ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`
                          : currentLang === "hi"
                            ? `प्रश्न ${messages.filter((m) => m.sender === "user").length} • पाद ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`
                            : currentLang === "mr"
                              ? `प्रश्न ${messages.filter((m) => m.sender === "user").length} • पाद ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`
                              : currentLang === "te"
                                ? `ప్రశ్న ${messages.filter((m) => m.sender === "user").length} • పాదం ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`
                                : currentLang === "ta"
                                  ? `கேள்வி ${messages.filter((m) => m.sender === "user").length} • பாதம் ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`
                                  : currentLang === "ml"
                                    ? `ചോദ്യം ${messages.filter((m) => m.sender === "user").length} • പാദം ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`
                                    : `Q #${messages.filter((m) => m.sender === "user").length} • Pada ${Math.min(4, Math.floor((Math.max(0, totalDurationSeconds - remainingSeconds) / Math.max(1, totalDurationSeconds)) * 4) + 1)}`}
                      </span>
                      <button
                        type="button"
                        onClick={toggleAutoPlayReplies}
                        aria-pressed={autoPlayReplies}
                        data-testid="autoplay-replies-toggle"
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full border transition cursor-pointer ${autoPlayReplies
                          ? "bg-sanctuary-primary text-white border-sanctuary-primary"
                          : "bg-white text-sanctuary-ink border-sanctuary-outline-variant hover:bg-sanctuary-surface-low"
                          }`}
                      >
                        {autoPlayReplies ? "🔊 " : "🔈 "}
                        {currentChatUi.autoPlayReplies}
                      </button>
                      <span className="hidden sm:inline text-[11px] text-amber-800/80 font-sans">
                        {dockAgeBadgeText}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsTopicsExpanded((v) => !v)}
                        className="text-xs font-medium text-sanctuary-primary bg-sanctuary-surface-low hover:bg-sanctuary-surface-mid border border-sanctuary-outline-variant px-2.5 py-0.5 rounded-full transition active:scale-95 cursor-pointer"
                      >
                        {isTopicsExpanded
                          ? currentChatUi.topicsCollapseBtn || "▾ Compact"
                          : currentChatUi.topicsToggleBtn || "✨ Topics"}
                      </button>
                    </div>
                  </div>
                  <div
                    className={
                      isTopicsExpanded
                        ? "flex flex-wrap gap-1.5 max-h-36 overflow-y-auto py-1 text-xs"
                        : "flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 text-xs"
                    }
                  >
                    {quickFaqChips.map((chip, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center bg-white border border-sanctuary-outline-variant rounded-full shrink-0 overflow-hidden min-h-[38px]"
                      >
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={() => {
                            setIsTopicsExpanded(false);
                            void handleSendMessage(chip.question);
                          }}
                          className="hover:bg-sanctuary-surface-low active:scale-95 text-sanctuary-ink pl-3 pr-2 py-1.5 font-medium transition flex items-center gap-1 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          <span>{chip.label}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={() => {
                            setInputText(chip.question);
                            setIsVoiceRefinedPreview(false);
                            setIsTopicsExpanded(false);
                            setTimeout(() => {
                              textareaRef.current?.focus();
                              adjustTextareaHeight();
                            }, 30);
                          }}
                          title={currentChatUi.editChipTooltip || "Edit question before sending"}
                          aria-label={currentChatUi.editChipTooltip || "Edit question before sending"}
                          className="hover:bg-sanctuary-surface-low text-sanctuary-primary px-2 py-1.5 border-l border-sanctuary-outline-variant transition disabled:opacity-40 cursor-pointer"
                        >
                          <span className="text-[11px]">✏️</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isListening && !isVoiceRecordMode && (
                <div className="bg-red-50 border border-red-300 text-red-800 text-xs px-3 py-1.5 rounded-xl flex items-center justify-between animate-pulse">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                    {currentLangMeta.speakingIndicator}
                  </span>
                  <span className="font-mono font-bold text-red-950">⏱️ {speechTimerText}</span>
                </div>
              )}

              {isReviewingQuestion && (
                <div className="bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-300 text-amber-950 text-xs px-3 py-1.5 rounded-xl flex items-center justify-between shadow-xs animate-pulse">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-ping" />
                    <span>
                      {currentLangMeta.aiReviewingIndicator ||
                        "✨ ಶ್ರೀರಾಮ್ ಪಂಡಿತರು ಜಾತಕ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ..."}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded-md">
                    ⏱️ ~2s
                  </span>
                </div>
              )}

              {/* Editable AI Refined Voice Confirmation Strip */}
              {!isExpired &&
                !isVoiceRecordMode &&
                !isReviewingQuestion &&
                isVoiceRefinedPreview &&
                inputText.trim().length > 0 && (
                  <div
                    data-testid="voice-refined-confirm-banner"
                    className="bg-amber-100/90 border border-amber-400 text-amber-950 text-xs px-3 py-1.5 rounded-xl flex items-center justify-between gap-2"
                  >
                    <span className="font-bold flex items-center gap-1.5 truncate">
                      <span>✨</span>
                      <span className="truncate">{currentChatUi.confirmVoiceQuestion}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSendMessage()}
                      className="bg-amber-700 hover:bg-amber-800 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] shrink-0 cursor-pointer"
                    >
                      {currentExtra.sendRefinedBtn}
                    </button>
                  </div>
                )}

              {isExpired ? (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    disabled={isTopUpBusy}
                    onClick={() => void handleTopUp10Minutes()}
                    className="flex-1 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 text-white font-bold py-2 px-3 rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50 truncate"
                  >
                    {currentChatUi.topUp10MinCta}
                  </button>
                  <button
                    type="button"
                    disabled={isDownloadingPdf}
                    onClick={() => void handleDownloadConsultationPdf()}
                    className="bg-white hover:bg-amber-50 text-amber-950 font-bold py-2 px-3 rounded-xl border border-amber-400 shadow-2xs transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    📥 {currentChatUi.downloadPdfShortBtn}
                  </button>
                  <a
                    href={DEFAULT_PRIEST_CONTACT.callUri}
                    className="bg-amber-800 hover:bg-amber-900 text-white font-bold py-2 px-3 rounded-xl shadow-xs transition shrink-0"
                  >
                    📞 9972339362
                  </a>
                </div>
              ) : isVoiceRecordMode ? (
                <div className="bg-gradient-to-b from-amber-50 to-amber-100/90 border-2 border-amber-400 rounded-2xl p-3 shadow-md space-y-2.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
                      </span>
                      <span className="text-xs font-bold text-amber-950 font-serif">
                        {currentChatUi.voiceRecordingActive}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 font-mono text-xs font-bold bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full border border-red-300">
                      <span>⏱️</span>
                      <span>{speechTimerText}</span>
                    </div>
                  </div>

                  <div className="bg-white border border-amber-300 rounded-xl p-2.5 min-h-[52px] max-h-28 overflow-y-auto text-xs text-stone-900 shadow-inner">
                    {inputText.trim() ? (
                      <p className="font-serif leading-relaxed text-amber-950">"{inputText}"</p>
                    ) : (
                      <p className="text-stone-400 italic font-sans flex items-center gap-1.5">
                        <span>🎙️</span>
                        <span>{currentChatUi.voiceRecordingPlaceholder}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handleCancelVoiceRecording}
                      disabled={isReviewingQuestion}
                      className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-2.5 px-3 rounded-xl text-xs transition border border-stone-300 flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50"
                    >
                      <span>✕</span>
                      <span>{currentChatUi.cancelBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSendRecordedVoiceQuestion()}
                      disabled={isReviewingQuestion || isGenerating || !inputText.trim()}
                      className="flex-[2] bg-gradient-to-r from-amber-600 via-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold py-2.5 px-3 rounded-xl text-xs shadow-md transition flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-40"
                    >
                      {isReviewingQuestion ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                          <span>{currentChatUi.refiningBtn}</span>
                        </>
                      ) : (
                        <>
                          <span>➤</span>
                          <span>{currentChatUi.sendRecordedQuestionBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-end gap-2">
                  <div className="flex-1 bg-white border border-sanctuary-outline-variant rounded-2xl px-2.5 py-2 focus-within:border-sanctuary-primary focus-within:ring-2 focus-within:ring-sanctuary-gold/30 transition flex items-end gap-1.5 sm:gap-2">
                    <textarea
                      ref={textareaRef}
                      rows={1}
                      value={inputText}
                      disabled={isReviewingQuestion}
                      onFocus={() => {
                        setTimeout(() => {
                          scrollToMessagesBottom();
                        }, 250);
                      }}
                      onChange={(e) => {
                        setInputText(e.target.value);
                        adjustTextareaHeight();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void handleSendMessage();
                        }
                      }}
                      placeholder={currentLangMeta.inputPlaceholder}
                      className="flex-1 bg-transparent text-sm text-sanctuary-ink placeholder:text-sanctuary-ink-muted/70 focus:outline-hidden resize-none overflow-y-auto max-h-32 min-h-[38px] py-1.5 leading-relaxed disabled:opacity-60"
                    />

                    {inputText.trim().length > 0 && (
                      <button
                        type="button"
                        disabled={isReviewingQuestion}
                        onClick={() => {
                          setInputText("");
                          setIsVoiceRefinedPreview(false);
                          if (textareaRef.current) {
                            textareaRef.current.style.height = "auto";
                          }
                        }}
                        className="p-1.5 rounded-full text-sanctuary-ink-muted hover:text-sanctuary-ink hover:bg-sanctuary-surface-low transition active:scale-90 disabled:opacity-30 cursor-pointer"
                        title={currentChatUi.clearInputTooltip}
                        aria-label={currentChatUi.clearInputTooltip}
                      >
                        <span className="text-sm font-bold leading-none">✕</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleStartVoiceRecording}
                      disabled={isReviewingQuestion || isGenerating}
                      className={`p-2 rounded-full transition cursor-pointer ${isListening
                        ? "bg-red-500 text-white animate-pulse"
                        : "text-sanctuary-primary hover:bg-sanctuary-surface-low active:scale-90 disabled:opacity-40"
                        }`}
                      title={currentChatUi.micTooltip}
                    >
                      <span className="text-lg">🎙️</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleSendMessage()}
                    disabled={isGenerating || isReviewingQuestion || !inputText.trim()}
                    className="bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-semibold p-3 rounded-full shadow-sanctuary-sm disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                    title={
                      isReviewingQuestion
                        ? currentLangMeta.aiReviewingIndicator ||
                        "ಶ್ರೀರಾಮ್ ಪಂಡಿತರು ಜಾತಕ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ..."
                        : currentChatUi.sendTooltip
                    }
                  >
                    {isReviewingQuestion ? (
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                      <span className="text-base">➤</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          </footer>
        </>
      )}

      {/* Interactive Three.js 3D Earth-to-Navagraha-to-Patrika Arrival Odyssey (20-min link only) */}
      {session && (
        <SanctuaryPortal3D
          isOpen={show3DPortal}
          devoteeName={panchangaProfile?.name || session.name}
          birthPlace={panchangaProfile?.place || session.place}
          lat={session.lat}
          lng={session.lng}
          dobFormatted={panchangaProfile?.dobFormatted || session.dob}
          tobFormatted={panchangaProfile?.tobFormatted || session.tob}
          lagna={panchangaProfile?.lagna || session.kundliSnapshot?.lagnaRashi}
          moonRashi={panchangaProfile?.rashi || session.kundliSnapshot?.moonRashi}
          nakshatra={panchangaProfile?.nakshatra || session.kundliSnapshot?.nakshatra}
          pada={panchangaProfile?.pada || session.kundliSnapshot?.pada}
          tithi={panchangaProfile?.tithi}
          paksha={panchangaProfile?.paksha}
          yoga={panchangaProfile?.yoga}
          vaara={panchangaProfile?.vaaraWithLord || panchangaProfile?.vaara}
          runningDasha={panchangaProfile?.runningDasha || session.kundliSnapshot?.currentDasha}
          language={currentLang}
          autoCloseMs={0}
          onEnter={handleClose3DPortal}
        />
      )}

      {/* -------------------------------------------------------------
          Fallback Contact Collection Modal (Only if Patrika input wasn't mounted)
          ------------------------------------------------------------- */}
      {showContactModal && session.status === "pending" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="max-w-md w-full bg-[#FAF6EE] border-3 border-amber-400 rounded-3xl p-5 sm:p-6 shadow-2xl relative space-y-4 animate-in fade-in zoom-in-95 duration-200 my-auto">
            <button
              type="button"
              onClick={() => {
                setContactError(null);
                setShowContactModal(false);
              }}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 text-sm font-bold w-8 h-8 rounded-full bg-white/80 border border-amber-200 flex items-center justify-center transition active:scale-95"
              title="Close"
              aria-label="Close"
            >
              ✕
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-700 text-white text-2xl flex items-center justify-center shadow-md border-2 border-amber-200">
                📱
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-serif text-amber-950 pt-1">
                {currentI18n.contactModalTitle}
              </h3>
              <p className="text-xs text-amber-800 font-medium leading-relaxed px-2">
                {currentI18n.contactModalSubtitle}
              </p>
            </div>

            {contactError && (
              <div className="bg-red-100 border border-red-300 text-red-800 text-xs p-2.5 rounded-xl font-medium">
                ⚠️ {contactError}
              </div>
            )}

            <form onSubmit={handleSaveContact} className="space-y-3.5 text-xs">
              <div>
                <label className="flex items-center justify-between font-bold text-amber-950 mb-1">
                  <span>📱 {currentI18n.phoneLabel}</span>
                  <span className="text-[10px] text-red-700 font-sans font-bold uppercase tracking-wider bg-red-100 border border-red-300 px-1.5 py-0.5 rounded-sm">
                    {currentChatUi.mandatoryPhoneBadge}
                  </span>
                </label>
                <input
                  type="tel"
                  required
                  maxLength={14}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={currentI18n.phonePlaceholder || "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ"}
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-stone-900 font-sans text-sm focus:outline-hidden shadow-inner"
                />
              </div>

              <div>
                <label className="flex items-center justify-between font-bold text-amber-950 mb-1">
                  <span>✉️ {currentI18n.emailLabel}</span>
                  <span className="text-[11px] text-stone-600 font-sans font-medium bg-stone-100 border border-stone-300 px-1.5 py-0.5 rounded-sm">
                    {currentChatUi.optionalBadge}
                  </span>
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder={currentI18n.emailPlaceholder || "devotee@example.com (ಐಚ್ಛಿಕ)"}
                  className="w-full bg-white border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2 text-stone-900 font-sans text-sm focus:outline-hidden"
                />
              </div>

              <p className="text-xs text-stone-600 italic leading-relaxed">
                {currentI18n.contactNote}
              </p>

              <button
                type="submit"
                disabled={savingContact}
                className="w-full min-h-[48px] bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white font-serif font-black py-3.5 px-4 rounded-xl shadow-lg border border-amber-300 text-sm sm:text-base transition active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {savingContact ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>{currentChatUi.confirmingContact || "ಪ್ರಾರಂಭಿಸಲಾಗುತ್ತಿದೆ..."}</span>
                  </>
                ) : (
                  <>
                    <span>🪔</span>
                    <span>{currentI18n.submitContactBtn || "ಸಮಾಲೋಚನೆ ಪ್ರಾರಂಭಿಸಿ (೨೦ ನಿಮಿಷ)"}</span>
                    <span>➔</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          Sacred Kala Chakra 4-Pada Timeline Details Modal
          ------------------------------------------------------------- */}
      {showTimerDetailsModal && session && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="max-w-lg w-full bg-[#FAF6EE] border-3 border-amber-400 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-amber-300 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-700 text-white flex items-center justify-center text-sm font-bold shadow-xs">
                  ⏳
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-serif text-amber-950">
                    {currentChatUi.kalaChakraModalTitle}
                  </h3>
                  <p className="text-[10px] text-amber-800">
                    {currentChatUi.kalaChakraModalSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTimerDetailsModal(false)}
                className="w-8 h-8 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold flex items-center justify-center transition active:scale-95"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <SacredKalaChakraClock
              session={session}
              remainingSeconds={remainingSeconds}
              totalDurationSeconds={totalDurationSeconds}
              language={session.language}
              isExpired={isExpired}
              onStart={() => {
                void handleStartConsultationFromCard();
              }}
              startingTimer={startingTimer}
              onClaimBonus={handleClaimBonusMinute}
              claimingBonus={claimingBonus}
              showBonusBanner={showBonusBanner}
              variant="full"
            />

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowTimerDetailsModal(false)}
                className="w-full bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-800 hover:to-amber-950 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-sm"
              >
                {currentChatUi.kalaChakraCloseBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          Dedicated Family Member Consultation Booking Modal
          (Offers BOTH Instant Self-Serve Family Checkout + WhatsApp/Call Priest)
          ------------------------------------------------------------- */}
      {showFamilyBookingModal && session && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="max-w-lg w-full bg-[#FAF6EE] border-3 border-amber-400 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-amber-300 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 text-white flex items-center justify-center text-xl shadow-xs">
                  🎁
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-serif text-amber-950">
                    {currentChatUi.bookForFamilyModalTitle}
                  </h3>
                  <p className="text-[11px] text-amber-800 font-sans">
                    {currentChatUi.familyPriestHeader}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFamilyBookingModal(false)}
                className="w-8 h-8 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold flex items-center justify-center transition active:scale-95"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-amber-100/70 border border-amber-300 rounded-2xl text-xs text-amber-950 font-serif leading-relaxed">
              <p>{currentChatUi.bookForFamilyModalDesc}</p>
            </div>

            {/* Mode Switcher: Instant Self-Serve Checkout vs WhatsApp/Call */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFamilyModalTab("checkout")}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${familyModalTab === "checkout"
                  ? "bg-amber-800 text-white border-amber-900 shadow-xs"
                  : "bg-white text-amber-900 border-amber-300 hover:bg-amber-50"
                  }`}
              >
                {currentExtra.instantFamilyTab}
              </button>
              <button
                type="button"
                onClick={() => setFamilyModalTab("whatsapp")}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${familyModalTab === "whatsapp"
                  ? "bg-amber-800 text-white border-amber-900 shadow-xs"
                  : "bg-white text-amber-900 border-amber-300 hover:bg-amber-50"
                  }`}
              >
                {currentExtra.whatsappRequestTab}
              </button>
            </div>

            {familyModalTab === "checkout" ? (
              generatedFamilyLink ? (
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="font-bold text-sm text-emerald-900">
                    ✅ {currentExtra.familyLinkReadyTitle}
                  </div>
                  <div className="bg-white border border-emerald-200 rounded-xl p-2.5 font-mono text-[11px] break-all text-stone-800">
                    {generatedFamilyLink}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <a
                      href={generatedFamilyLink}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-3 rounded-xl text-center transition"
                    >
                      {currentExtra.openSessionLinkBtn}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(generatedFamilyLink).catch(() => { });
                        setFamilyLinkCopied(true);
                        setTimeout(() => setFamilyLinkCopied(false), 2500);
                      }}
                      className="bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-400 font-bold py-2 px-3 rounded-xl transition cursor-pointer"
                    >
                      {familyLinkCopied ? currentChatUi.copiedToast : currentExtra.copySessionLinkBtn}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        buildConsultationWhatsAppInvite({
                          lang: familyMemberLang,
                          devoteeName: familyMemberName || session.name,
                          link: generatedFamilyLink,
                          gender: familyMemberGender
                        })
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-center transition"
                    >
                      {currentExtra.shareWhatsAppLinkBtn}
                    </a>
                  </div>
                  {familySecondGeneratedUrl && (
                    <div className="mt-3 pt-3 border-t border-emerald-300 space-y-2" data-testid="family-second-link-card">
                      <div className="font-bold text-emerald-950">
                        🔗 {familySecondName.trim() || `${familyMemberName || session.name} — Member #2`}
                      </div>
                      <div className="font-mono text-[10px] bg-white p-2 rounded-lg border border-emerald-200 break-all select-all">
                        {familySecondGeneratedUrl}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <a
                          href={familySecondGeneratedUrl}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-3 rounded-xl text-center transition"
                        >
                          {currentExtra.openSessionLinkBtn}
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(familySecondGeneratedUrl).catch(() => { });
                            setFamilyLinkCopied(true);
                            setTimeout(() => setFamilyLinkCopied(false), 2500);
                          }}
                          className="bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-400 font-bold py-2 px-3 rounded-xl transition cursor-pointer"
                        >
                          {familyLinkCopied ? currentChatUi.copiedToast : currentExtra.copySessionLinkBtn}
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            buildConsultationWhatsAppInvite({
                              lang: familyMemberLang,
                              devoteeName: familySecondName.trim() || `${familyMemberName || session.name} (Member 2)`,
                              link: familySecondGeneratedUrl,
                              gender: "unspecified"
                            })
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-center transition"
                        >
                          {currentExtra.shareWhatsAppLinkBtn}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={(e) => void handleFamilyInstantCheckout(e)} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFamilyPkgTier("consult_family2_399")}
                      className={`p-2.5 rounded-xl border-2 text-left transition cursor-pointer ${familyPkgTier === "consult_family2_399"
                        ? "bg-amber-100 border-amber-600 font-bold"
                        : "bg-white border-amber-200"
                        }`}
                    >
                      <div className="text-amber-950">{currentExtra.familyPackTierLabel}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFamilyPkgTier("consult_250")}
                      className={`p-2.5 rounded-xl border-2 text-left transition cursor-pointer ${familyPkgTier === "consult_250"
                        ? "bg-amber-100 border-amber-600 font-bold"
                        : "bg-white border-amber-200"
                        }`}
                    >
                      <div className="text-amber-950">{currentExtra.familySingleTierLabel}</div>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-bold text-amber-950 block mb-1">
                        {currentExtra.formNameLabel} *
                      </label>
                      <input
                        type="text"
                        value={familyMemberName}
                        onChange={(e) => setFamilyMemberName(e.target.value)}
                        placeholder="e.g. Lakshmi Bhat"
                        className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-amber-950 block mb-1">
                        {currentExtra.formPlaceLabel} *
                      </label>
                      <input
                        type="text"
                        value={familyMemberPlace}
                        onChange={(e) => setFamilyMemberPlace(e.target.value)}
                        className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-amber-950 block mb-1">
                        {currentExtra.formDobLabel} *
                      </label>
                      <input
                        type="date"
                        value={familyMemberDob}
                        onChange={(e) => setFamilyMemberDob(e.target.value)}
                        className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-2 text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-amber-950 block mb-1">
                        {currentExtra.formTobLabel} *
                      </label>
                      <input
                        type="time"
                        value={familyMemberTob}
                        onChange={(e) => setFamilyMemberTob(e.target.value)}
                        className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-2 text-stone-900"
                      />
                    </div>
                  </div>

                  {familyPkgTier === "consult_family2_399" && (
                    <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-2.5 space-y-2">
                      <div className="font-bold text-amber-950 text-[11px]">
                        👥 Member #2 Details (2nd Private 20-Min Link Included)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={familySecondName}
                          onChange={(e) => setFamilySecondName(e.target.value)}
                          placeholder="Member #2 Name (optional)"
                          className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1.5 text-stone-900"
                        />
                        <input
                          type="text"
                          value={familySecondPlace}
                          onChange={(e) => setFamilySecondPlace(e.target.value)}
                          placeholder={`Birth Place (default: ${familyMemberPlace})`}
                          className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1.5 text-stone-900"
                        />
                        <input
                          type="date"
                          value={familySecondDob}
                          onChange={(e) => setFamilySecondDob(e.target.value)}
                          className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1.5 text-stone-900"
                        />
                        <input
                          type="time"
                          value={familySecondTob}
                          onChange={(e) => setFamilySecondTob(e.target.value)}
                          className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1.5 text-stone-900"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { v: "male", l: `👨 ${currentChatUi.genderMale}` },
                        { v: "female", l: `👩 ${currentChatUi.genderFemale}` },
                        { v: "other", l: `✨ ${currentChatUi.genderOther}` },
                        { v: "unspecified", l: currentChatUi.genderUnspecified || "Skip" }
                      ] as Array<{ v: ConsultationGender; l: string }>
                    ).map((g) => (
                      <button
                        key={g.v}
                        type="button"
                        onClick={() => setFamilyMemberGender(g.v)}
                        className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${familyMemberGender === g.v
                          ? "bg-amber-800 text-white border-amber-900"
                          : "bg-white text-amber-950 border-amber-300"
                          }`}
                      >
                        {g.l}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="font-bold text-amber-950 block mb-1">
                      {currentExtra.formLangLabel}
                    </label>
                    <select
                      value={familyMemberLang}
                      onChange={(e) => setFamilyMemberLang(e.target.value as ConsultationLanguage)}
                      className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-stone-900"
                    >
                      {CONSULTATION_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.nativeName} ({l.englishName})
                        </option>
                      ))}
                    </select>
                  </div>

                  {familyCheckoutError && (
                    <div className="bg-red-50 border border-red-300 text-red-800 p-2 rounded-xl font-bold">
                      ⚠️ {familyCheckoutError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={familyCheckoutBusy}
                    className="w-full bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-800 text-white font-bold py-3 px-4 rounded-xl shadow-md transition cursor-pointer disabled:opacity-50"
                  >
                    {familyCheckoutBusy
                      ? currentExtra.paymentProcessing
                      : `${currentExtra.instantCheckoutBtn} (₹${mapTierAmountInr(familyPkgTier)})`}
                  </button>

                  {familyFallbackVisible && (
                    <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-[11px] text-amber-950 space-y-1.5">
                      <p className="font-bold">{currentExtra.upiDirectTitle}</p>
                      <p>{currentExtra.razorpayUnavailableHint}</p>
                      <a
                        href={`https://wa.me/919972339362?text=${encodeURIComponent(
                          `${buildLocalizedFamilyBookingWhatsAppText(
                            familyMemberLang,
                            CONSULTATION_LANGUAGES.find((l) => l.code === familyMemberLang)?.nativeName ||
                            currentLangMeta.nativeName,
                            session.name
                          )}\n\nMember: ${familyMemberName || "-"}\nDOB: ${familyMemberDob}\nTOB: ${familyMemberTob}\nPOB: ${familyMemberPlace}\nGender: ${familyMemberGender}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg"
                      >
                        💬 {currentChatUi.bookForFamilyWhatsAppBtn}
                      </a>
                    </div>
                  )}
                </form>
              )
            ) : (
              <>
                <div className="bg-white border border-amber-300 rounded-2xl p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-amber-950 font-sans">
                    {currentChatUi.familyReqFieldsHeader}
                  </p>
                  <div className="space-y-1 font-mono text-[11px] text-stone-700 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                    <p>• {currentChatUi.devoteeNameLabel} {familyMemberName || "_________"}</p>
                    <p>• {currentChatUi.familyFieldDob} {familyMemberDob || "DD/MM/YYYY"}</p>
                    <p>• {currentChatUi.familyFieldTob} {familyMemberTob || "HH:MM AM/PM"}</p>
                    <p>• {currentChatUi.familyFieldPob} {familyMemberPlace || "City, State"}</p>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <a
                    href={`https://wa.me/919972339362?text=${encodeURIComponent(
                      buildLocalizedFamilyBookingWhatsAppText(
                        currentLang,
                        currentLangMeta.nativeName,
                        session.name
                      )
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-md transition active:scale-95"
                  >
                    <span>💬</span>
                    <span>{currentChatUi.bookForFamilyWhatsAppBtn}</span>
                  </a>

                  <a
                    href="tel:9972339362"
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-sm transition active:scale-95"
                  >
                    <span>📞</span>
                    <span>{currentChatUi.bookForFamilyCallBtn}</span>
                  </a>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowFamilyBookingModal(false)}
              className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-2 px-4 rounded-xl text-xs transition"
            >
              {currentChatUi.kalaChakraCloseBtn}
            </button>
          </div>
        </div>
      )}

      {/* Explicit User-Triggered 5-Star Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="max-w-md w-full bg-[#FAF6EE] border-2 border-amber-400 rounded-3xl p-6 shadow-2xl relative space-y-4 text-center">
            <button
              onClick={handleDismissRatingReview}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 text-lg font-bold w-8 h-8 rounded-full bg-white/80 border border-amber-200 flex items-center justify-center transition"
              title={currentI18n.skipRatingBtn}
            >
              ✕
            </button>

            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 text-white flex items-center justify-center text-3xl shadow-md border border-amber-300">
              🌟
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold font-serif text-amber-950">
                {currentI18n.ratingModalTitle}
              </h3>
              <p className="text-xs text-amber-800 leading-relaxed px-2">
                {currentI18n.ratingModalSubtitle}
              </p>
            </div>

            <div className="bg-white border border-amber-300/80 rounded-2xl p-4 shadow-2xs space-y-2">
              <span className="text-xs font-bold text-amber-950 block">
                {currentI18n.ratingStarsLabel}
              </span>
              <div className="flex items-center justify-center gap-2 text-3xl select-none">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = (hoverStars || selectedStars) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverStars(star)}
                      onMouseLeave={() => setHoverStars(0)}
                      onClick={() => setSelectedStars(star)}
                      className="transition-transform active:scale-125 hover:scale-110 focus:outline-hidden"
                    >
                      <span
                        className={
                          isFilled
                            ? "text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                            : "text-stone-300"
                        }
                      >
                        ★
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] font-semibold text-amber-800 block">
                {currentChatUi.ratingLevels[Math.max(0, Math.min(4, selectedStars - 1))]}
              </span>
            </div>

            <div className="text-left space-y-1">
              <label className="text-xs font-bold text-amber-950">
                {currentI18n.ratingCommentLabel}
              </label>
              <textarea
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder={currentI18n.ratingCommentPlaceholder}
                rows={3}
                className="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-amber-600 focus:ring-1 focus:ring-amber-500 shadow-inner"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => void handleSubmitRatingReview()}
                disabled={isSubmittingRating}
                className="w-full bg-gradient-to-r from-amber-600 via-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold py-3 px-4 rounded-xl shadow-md text-sm transition active:scale-98 flex items-center justify-center gap-2"
              >
                {isSubmittingRating ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>{currentChatUi.submittingReview}</span>
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    <span>{currentI18n.submitRatingBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDismissRatingReview}
                className="w-full bg-amber-100/70 hover:bg-amber-200 text-amber-900 font-bold py-2.5 px-4 rounded-xl text-xs transition"
              >
                {currentI18n.skipRatingBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden A4 Branded Baggona Panchanga PDF Renderer Container */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: "900px",
          opacity: 0,
          pointerEvents: "none",
          zIndex: -1,
          overflow: "hidden",
          height: 0
        }}
      >
        <ConsultationSessionPdfTemplate
          ref={consultationPdfRef}
          session={session}
          panchangaProfile={panchangaProfile}
          messages={messages}
        />
      </div>
    </div>
  );
};

export default ConsultationChatPage;
