import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { calculateKundli } from "../core/KundliEngine";
import { ComicPreviewFlipCard } from "../comic/ComicPreviewFlipCard";
import { PlanetName, type KundliInput, type KundliOutput } from "../core/AstroTypes";
import { resolvePlaceOrPincode } from "../services/locationApi";
import {
  generateAntarangaSatya,
  getHotelPaymentUpiUri,
  getHotelPhonePeUri,
  getHotelGPayUri,
  getHotelPaytmUri,
  submitHotelPaymentClaimClient,
  checkHotelPaymentWebhookStatus,
  generateHotelOrderId,
  HOTEL_PALM_PRICE_INR,
  HOTEL_FACE_PRICE_INR,
  HOTEL_PRASHNA_PRICE_INR,
  HOTEL_SAMUDRIKA_COMBO_INR,
  HOTEL_TRINETRA_ALL3_INR,
  HOTEL_EXPRESS_PRICE_INR,
  HOTEL_CURRENT_PDF_PRICE_INR,
  HOTEL_CURRENT_REMEDY_PRICE_INR,
  HOTEL_PDF_PRICE_INR,
  HOTEL_REMEDY_ADDON_INR,
  HOTEL_PREMIUM_REMEDY_PRICE_INR,
  launchRazorpayCheckoutForOrder,
  type HotelPackageType,
  PRIEST_UPI_ID,
  PRIEST_UPI_NAME,
  PRIEST_NAME,
  PRIEST_PHONE,
  DEFAULT_HOTEL_FULL_NAME,
  PUBLIC_PANCHANGA_BRAND_NAME,
  PUBLIC_PANCHANGA_FULL_NAME,
  type AntarangaLang,
  type AntarangaSecretResult,
  ANTARANGA_LANGUAGES
} from "../features/hotelSecret/antarangaService";
import {
  APPROX_TIME_WINDOWS,
  analyzeDailyLunarStability,
  buildBtrWindowCandidates,
  resolveBtrSelection,
  buildChandraSankhyaProfile,
  computeDeepPrashnaHoraryReading,
  generateExpressWalkInAiNarrative,
  getPrashnaDomainOptions,
  type HotelBirthTimePrecision,
  type ApproxTimeWindowId,
  type PrashnaQuestionDomain,
  type DailyLunarStabilityReport,
  type BtrWindowResult,
  type ChandraSankhyaProfile,
  type DeepPrashnaHoraryResult
} from "../features/hotelSecret/hotelUnknownTimeEngine";
import {
  HotelExpressWalkInPdfTemplate,
  captureHotelExpressWalkInPdf,
  type HotelExpressWalkInPayload
} from "../components/hotelSecret/HotelExpressWalkInPdfTemplate";
import {
  HotelPrashnaPdfTemplate,
  captureHotelPrashnaPdf,
  type HotelPrashnaPdfPayload
} from "../components/hotelSecret/HotelPrashnaPdfTemplate";
import { PalmReadingPdfTemplate } from "../components/palmreading/PalmReadingPdfTemplate";
import { FaceReadingPdfTemplate } from "../components/facereading/FaceReadingPdfTemplate";
import { validatePalmImageSlot } from "../features/palmreading/palmValidator";
import { validateFaceImage } from "../features/facereading/faceValidator";
import { executePalmReading, type PalmReadingResult } from "../features/palmreading/palmReadingEngine";
import { executeFaceReading, type FaceReadingResult } from "../features/facereading/faceReadingEngine";
import { pick7, toNativeDigits7L } from "../services/sampoornaMaster25Locale7L";
import { useAppStore } from "../stores/appStore";
import {
  saveHotelOrderInitiated,
  updateHotelOrderVerified,
  updateHotelOrderDownloaded,
  subscribeHotelOrder,
  verifyHotelOrderPayment,
  isOrderPackageCompatible,
  logPremiumPdfDownload,
  type HotelTableOrderDoc
} from "../db/firestoreDb";
import { HotelCurrentLifePdfTemplate } from "../components/hotelSecret/HotelCurrentLifePdfTemplate";
import {
  notifyPremiumPdfDownloaded,
  triggerDailyPdfSummaryIfActive
} from "../features/notifications/notificationService";
import { getIndianStandardDateStr } from "../core/placeTime";
import {
  compute5YearMasterPrediction,
  type FiveYearPredictionPayload
} from "../features/fiveYearPrediction/fiveYearPredictionEngine";
import { captureFiveYearPredictionPdf } from "../features/fiveYearPrediction/fiveYearPredictionService";
import { FiveYearPredictionPdfTemplate } from "../components/fiveYearPrediction/FiveYearPredictionPdfTemplate";
import type { SixLang } from "../features/fiveYearPrediction/fiveYearLocale";
import { SampoornaMaster25PdfTemplate } from "../components/sampoornaMaster25/SampoornaMaster25PdfTemplate";
import {
  prepareSampoornaMaster25Data,
  captureSampoornaMaster25Pdf,
  normalizeSevenLang,
  type SampoornaMaster25Payload,
  type SevenLang
} from "../services/sampoornaMaster25Service";
import {
  HOTEL_CALENDAR_30DAY_PRICE_INR,
  HOTEL_CONSULTATION_20MIN_PRICE_INR,
  HOTEL_FAMILY_UPSELL_PRICE_INR
} from "../features/hotelSecret/antarangaService";
import {
  getHotelCategoryOfferingsI18n,
  type HotelOfferCategoryFilter
} from "../features/hotelSecret/hotelCategoryOfferings";
import {
  createConsultationSession,
  encodeSecureConsultationToken,
  getConsultationSession
} from "../features/consultation/consultationDbService";
import { inferBirthTimezoneOffsetHours } from "../core/birthTime";
import {
  calculateDeterministicRhythmDay,
  generate30DayDirectCalendarDownloadUrl,
  generateQrPayloadByTarget,
  generateSevaICalendarString,
  downloadIcsFile,
  getSafeProductionOrigin
} from "../features/seva/icsCalendarGenerator";
import { getUniversalBirthDetails } from "../utils/universalDevoteeKundli";
import type { RhythmDay } from "../core/DailyRhythmEngine";


// Core Kundli & Remedy PDF Imports
import { PublicKundliPdfDocument } from "../components/kundli/PublicKundliPdfDocument";
import {
  calculatePublicKundliProfile,
  generateDynamicLifeInsights,
  type PublicKundliProfile,
  type DynamicLifeAnalysisOutput
} from "../features/publicKundli/publicKundliEngine";
import type { PublicKundliLang } from "../features/publicKundli/publicKundliLocale";
import { KundliRemedyPdfTemplate } from "../components/kundli/KundliRemedyPdfTemplate";
import {
  generateKundliRemedyReport,
  type KundliRemedyDiagnosis
} from "../features/remedies/kundliRemedyEngine";
import { generatePDFFromElement } from "../utils/pdfGenerator";
import {
  AntarangaAstrologicalScreenLoader,
  type AntarangaLoaderStage
} from "../components/loaders/AntarangaAstrologicalScreenLoader";
import { CityAutocompleteInput } from "../components/common/CityAutocompleteInput";
import {
  checkHotelFreePreviewQuota,
  markHotelFreePreviewConsumed,
  getFreeQuotaExhaustedMessage,
  buildPhotoDigestForQuota,
  type HotelPersonSignatureInput
} from "../features/hotelSecret/hotelFreeQuotaGuard";

// 7-Language Popular Dining Cities
const QUICK_CITIES_BY_LANG: Record<AntarangaLang, Array<{ name: string; lat: number; lng: number }>> = {
  kn: [
    { name: "ಬೆಂಗಳೂರು (Bengaluru)", lat: 12.9716, lng: 77.5946 },
    { name: "ಗೋಕರ್ಣ (Gokarna)", lat: 14.5479, lng: 74.3188 },
    { name: "ಮಂಗಳೂರು (Mangaluru)", lat: 12.9141, lng: 74.8560 },
    { name: "ಹುಬ್ಬಳ್ಳಿ (Hubballi)", lat: 15.3647, lng: 75.1240 },
    { name: "ಮೈಸೂರು (Mysuru)", lat: 12.2958, lng: 76.6394 },
    { name: "ಶಿವಮೊಗ್ಗ (Shivamogga)", lat: 13.9299, lng: 75.5681 },
    { name: "ಬೆಳಗಾವಿ (Belagavi)", lat: 15.8497, lng: 74.4977 }
  ],
  en: [
    { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
    { name: "Gokarna", lat: 14.5479, lng: 74.3188 },
    { name: "Mumbai", lat: 19.0760, lng: 72.8777 },
    { name: "Hyderabad", lat: 17.3850, lng: 78.4867 },
    { name: "Chennai", lat: 13.0827, lng: 80.2707 },
    { name: "Delhi", lat: 28.6139, lng: 77.2090 },
    { name: "Mangaluru", lat: 12.9141, lng: 74.8560 }
  ],
  hi: [
    { name: "गोकर्ण (Gokarna)", lat: 14.5479, lng: 74.3188 },
    { name: "बेंगलुरु (Bengaluru)", lat: 12.9716, lng: 77.5946 },
    { name: "मुंबई (Mumbai)", lat: 19.0760, lng: 72.8777 },
    { name: "दिल्ली (Delhi)", lat: 28.6139, lng: 77.2090 },
    { name: "हैदराबाद (Hyderabad)", lat: 17.3850, lng: 78.4867 },
    { name: "पुणे (Pune)", lat: 18.5204, lng: 73.8567 },
    { name: "वाराणसी (Varanasi)", lat: 25.3176, lng: 82.9739 }
  ],
  te: [
    { name: "గోకర్ణ (Gokarna)", lat: 14.5479, lng: 74.3188 },
    { name: "హైదరాబాద్ (Hyderabad)", lat: 17.3850, lng: 78.4867 },
    { name: "విజయవాడ (Vijayawada)", lat: 16.5062, lng: 80.6480 },
    { name: "విశాఖపట్నం (Visakhapatnam)", lat: 17.6868, lng: 83.2185 },
    { name: "బెంగళూరు (Bengaluru)", lat: 12.9716, lng: 77.5946 },
    { name: "తిరుపతి (Tirupati)", lat: 13.6288, lng: 79.4192 }
  ],
  ta: [
    { name: "கோகர்ணம் (Gokarna)", lat: 14.5479, lng: 74.3188 },
    { name: "சென்னை (Chennai)", lat: 13.0827, lng: 80.2707 },
    { name: "கோயம்புத்தூர் (Coimbatore)", lat: 11.0168, lng: 76.9558 },
    { name: "மதுரை (Madurai)", lat: 9.9252, lng: 78.1198 },
    { name: "பெங்களூரு (Bengaluru)", lat: 12.9716, lng: 77.5946 },
    { name: "திருச்சி (Trichy)", lat: 10.7905, lng: 78.7047 }
  ],
  ml: [
    { name: "ഗോകർണം (Gokarna)", lat: 14.5479, lng: 74.3188 },
    { name: "കൊച്ചി (Kochi)", lat: 9.9312, lng: 76.2673 },
    { name: "തിരുവനന്തപുരം (Thiruvananthapuram)", lat: 8.5241, lng: 76.9366 },
    { name: "കോഴിക്കോട് (Kozhikode)", lat: 11.2588, lng: 75.7804 },
    { name: "തൃശ്ശൂർ (Thrissur)", lat: 10.5276, lng: 76.2144 },
    { name: "ബംഗളൂരു (Bengaluru)", lat: 12.9716, lng: 77.5946 }
  ],
  mr: [
    { name: "गोकर्ण (Gokarna)", lat: 14.5479, lng: 74.3188 },
    { name: "मुंबई (Mumbai)", lat: 19.0760, lng: 72.8777 },
    { name: "पुणे (Pune)", lat: 18.5204, lng: 73.8567 },
    { name: "नागपूर (Nagpur)", lat: 21.1458, lng: 79.0882 },
    { name: "नाशिक (Nashik)", lat: 19.9975, lng: 73.7898 },
    { name: "कोल्हापूर (Kolhapur)", lat: 16.7050, lng: 74.2433 },
    { name: "बेंगळुरू (Bengaluru)", lat: 12.9716, lng: 77.5946 }
  ]
};

// Comprehensive 7-Language Pure UI Translations

export const TIME_UNKNOWN_LABELS: Record<AntarangaLang, string> = {
  kn: "ನಿಖರ ಜನನ ಸಮಯ ತಿಳಿದಿಲ್ಲ (ಚಂದ್ರ ಕುಂಡಲಿ ಆಧಾರಿತ)",
  en: "I do not know my exact birth time (Use Chandra Kundali)",
  hi: "जन्म का सही समय ज्ञात नहीं है (चन्द्र कुण्डली का उपयोग करें)",
  mr: "जन्माची अचूक वेळ माहित नाही (चंद्र कुंडली वापरा)",
  te: "ఖచ్చితమైన పుట్టిన సమయం తెలియదు (చంద్ర కుండలి ఉపయోగించండి)",
  ta: "சரியான பிறந்த நேரம் தெரியவில்லை (சந்திர ஜாதகம் பயன்படுத்தவும்)",
  ml: "കൃത്യമായ ജനന സമയം അറിയില്ല (ചന്ദ്ര കുണ്ഡലി ഉപയോഗിക്കുക)"
};

export const SAFARI_OPEN_LABELS: Record<AntarangaLang, string> = {
  kn: "👁️ ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ (ಐಫೋನ್ ಸಫಾರಿ ಸುರಕ್ಷಿತ)",
  en: "👁️ Open PDF in New Tab (iPhone Safari Safe)",
  hi: "👁️ नए टैब में खोलें (आईफोन सफारी सुरक्षित)",
  mr: "👁️ नवीन टॅबमध्ये उघडा (आयफोन सफारी सुरक्षित)",
  te: "👁️ కొత్త ట్యాబ్‌లో తెరవండి (ఐఫోన్ సఫారీ సురక్షితం)",
  ta: "👁️ புதிய தாவலில் திறக்கவும் (ஐபோன் சஃபாரி பாதுகாப்பானது)",
  ml: "👁️ പുതിയ ടാബിൽ തുറക്കുക (ഐഫോൺ സഫാരി സുരക്ഷിതം)"
};

export const FAMILY_UPSELL_LABELS: Record<
  AntarangaLang,
  { title: string; desc: string; btn: string }
> = {
  kn: {
    title: "👨‍👩‍👧‍👦 ಈ ಟೇಬಲ್‌ನಲ್ಲಿರುವ ನಿಮ್ಮ ಕುಟುಂಬದ ಸದಸ್ಯರಿಗಾಗಿ (ವಿಶೇಷ ₹250 ಕೊಡುಗೆ)",
    desc: "ನಿಮ್ಮ ಕುಟುಂಬದ ಇತರ ಸದಸ್ಯರ (ಪತ್ನಿ, ಪತಿ, ಮಕ್ಕಳು) ಪೂರ್ಣ 25-ಅಧ್ಯಾಯಗಳ ಮಾಸ್ಟರ್ ಜಾತಕ & ಭವಿಷ್ಯವನ್ನು ಕೇವಲ ₹250 ಕ್ಕೆ ಪಡೆಯಿರಿ!",
    btn: "ಕುಟುಂಬದ ಸದಸ್ಯರ ಜಾತಕ ಪಡೆಯಿರಿ (₹250)"
  },
  en: {
    title: "👨‍👩‍👧‍👦 Family Member at This Table (Special ₹250 Offer)",
    desc: "Unlock the complete 25-Chapter Master Kundli & Destiny Report for another family member at your table for just ₹250!",
    btn: "Get Family Member Report (₹250)"
  },
  hi: {
    title: "👨‍👩‍👧‍👦 इस टेबल पर अपने परिवार के सदस्य के लिए (विशेष ₹250 ऑफ़र)",
    desc: "अपने परिवार के किसी अन्य सदस्य की संपूर्ण 25-अध्यायों की जन्मकुंडली व महाभविष्यफल मात्र ₹250 में प्राप्त करें!",
    btn: "परिवार के सदस्य की रिपोर्ट प्राप्त करें (₹250)"
  },
  mr: {
    title: "👨‍👩‍👧‍👦 या टेबलवरील आपल्या कुटुंबियासाठी (विशेष ₹250 ऑफर)",
    desc: "आपल्या कुटुंबातील अन्य सदस्याची संपूर्ण 25-अध्यायांची जन्मकुंडली आणि महाभविष्य फक्त ₹250 मध्ये मिळवा!",
    btn: "कुटुंबियांची कुंडली मिळवा (₹250)"
  },
  te: {
    title: "👨‍👩‍👧‍👦 ఈ టేబుల్ వద్ద ఉన్న మీ కుటుంబ సభ్యుల కోసం (ప్రత్యేక ₹250 ఆఫర్)",
    desc: "మీ కుటుంబ సభ్యులలో మరొకరి సంపూర్ణ 25-అధ్యాయాల జాతకం & భవిష్యత్తును కేవలం ₹250 కే పొందండి!",
    btn: "కుటుంబ సభ్యుల జాతకం పొందండి (₹250)"
  },
  ta: {
    title: "👨‍👩‍👧‍👦 இந்த மேஜையில் உள்ள உங்கள் குடும்ப உறுப்பினருக்கு (சிறப்பு ₹250 சலுகை)",
    desc: "உங்கள் குடும்பத்தின் மற்றொரு உறுப்பினரின் முழு 25-அத்தியாய ஜாதக அறிக்கையை வெறும் ₹250-க்கு பெறுங்கள்!",
    btn: "குடும்ப உறுப்பினரின் அறிக்கை பெறுங்கள் (₹250)"
  },
  ml: {
    title: "👨‍👩‍👧‍👦 ഈ ടേബിളിലുള്ള നിങ്ങളുടെ കുടുംബാംഗത്തിനായി (പ്രത്യേക ₹250 ഓഫർ)",
    desc: "നിങ്ങളുടെ കുടുംബത്തിലെ മറ്റൊരു അംഗത്തിന്റെ സമ്പൂർണ്ണ 25-അധ്യായ ജാതക റിപ്പോർട്ട് വെറും ₹250-ന് സ്വന്തമാക്കൂ!",
    btn: "കുടുംബാംഗത്തിന്റെ റിപ്പോർട്ട് നേടൂ (₹250)"
  }
};

export const ANTARANGA_UI_STRINGS: Record<
  AntarangaLang,
  {
    topMantra: string;
    defaultSanctuaryTitle: string;
    tableLabel: string;
    langSelectHeader: string;
    langSelectSubtitle: string;
    startReadingBtn: string;
    changeLangBtn: string;
    freeBannerBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    formHeader: string;
    freeTag: string;
    nameLabel: string;
    namePlaceholder: string;
    dateLabel: string;
    timeLabel: string;
    genderLabel: string;
    maleLabel: string;
    femaleLabel: string;
    placeLabel: string;
    customSearchPlaceholder: string;
    searchButton: string;
    searchingButton: string;
    revealSecretCta: string;
    calculatingCta: string;
    resultHeading: string;
    resultBadge: string;
    authenticTruthBadge: string;
    moonSignLabel: string;
    starLabel: string;
    lagnaLabel: string;
    h8LordLabel: string;
    paragraph1Title: string;
    paragraph2Title: string;
    specialOfferBadge: string;
    specialOfferTitle: string;
    specialOfferDesc: string;
    featurePoints: [string, string, string, string, string];
    regularPriceLabel: string;
    packageSelectTitle: string;
    packageStandardTitle: string;
    packageStandardPrice: string;
    packageStandardDesc: string;
    packageRemedyTitle: string;
    packageRemedyPrice: string;
    packageRemedyDesc: string;
    packageRemedyBadge: string;
    payUnlockCta: string;
    upiSectionTitle: string;
    paymentInstructions: string;
    phonePeBtn: string;
    gpayBtn: string;
    paytmBtn: string;
    copyUpiBtn: string;
    copiedUpiBtn: string;
    instantUnlockTitle: string;
    instantUnlockDesc: string;
    instantUnlockBtn: string;
    manualUtrToggleText: string;
    utrLabel: string;
    utrPlaceholder: string;
    verifyUtrBtn: string;
    verifyingUtrBtn: string;
    verifiedUtrBtn: string;
    pdfReadyHeader: string;
    downloadFiveYearPdfBtn: string;
    downloadKundliPdfBtn: string;
    downloadRemedyPdfBtn: string;
    downloadAllPdfsBtn: string;
    downloadedBtn: string;
    downloadAllCompletedBtn: string;
    viewPdfBtn: string;
    iphoneSafariTip: string;
    unpaidWarning: string;
    paymentRequiredLock: string;
    lockedPdfNotice: string;
    lockedPdfBtn: string;
    footerSanctum: string;
    footerContact: string;
    nameRequiredError: string;
    cityNotFoundError: string;
    calcError: string;

    // Gochara & Transit Ribbon
    gocharaSectionTitle: string;
    gocharaSectionBadge: string;
    shaniTransitTitle: string;
    guruBalaTitle: string;
    runningDashaTitle: string;
    turningPointVerdictTitle: string;

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: string;

    // Free Lucky Blueprint
    luckyBlueprintTitle: string;
    luckyBlueprintBadge: string;
    luckyGemstoneLabel: string;
    luckyDayLabel: string;
    luckyNumberLabel: string;
    luckyDirectionColorLabel: string;
    ishtaDevataLabel: string;

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: string;
    fiveYearPreviewSubtitle: string;
    year1FreeBadge: string;
    vitalityScoreLabel: string;
    turningPointSeasonLabel: string;
    goldenOpportunityLabel: string;
    cautionAlertLabel: string;
    lockedYearsNotice: string;
    yearNumLabel: string;

    // Dining Special Offer Card
    dinerSpecialBadge: string;
    dinerSpecialDiscountNotice: string;
    unlockFiveYearCtaBtn: string;

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: string;
    launchingPhonePeMsg: string;
    launchingGPayTitle: string;
    launchingGPayMsg: string;
    launchingPaytmTitle: string;
    launchingPaytmMsg: string;

    // UTR verification & Download Center
    utrSectionTitle: string;
    singleUseNotice: string;
    alreadyDownloadedAlert: string;
    allAlreadyDownloadedAlert: string;
    generatingKundliPdfStage: string;
    generatingRemedyPdfStage: string;
    paymentVerifiedSuccess: string;

    // 15-Day Daily Darshana Calendar QR Bonus & Upsell
    calendarBonusBadge: string;
    calendarBonusFreeLabel: string;
    calendarBonusTitle: string;
    calendarBonusDesc: string;
    calendarBonusCashDeskUpsell: string;
    calendarBonusBullet: string;
  }
> = {
  kn: {
    topMantra: "॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಪ್ರಸನ್ನ ॥",
    defaultSanctuaryTitle: "ಪಂಡಿತ್ ಪ್ಯಾಲೆಟ್",
    tableLabel: "ಮೇಜು",
    langSelectHeader: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ",
    langSelectSubtitle: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಅಂತರಂಗದ ಸತ್ಯ, ಅಧಿಕೃತ ಬಗ್ಗೋಣ ಜನ್ಮ ಕುಂಡಲಿ ಹಾಗೂ ೫-ವರ್ಷಗಳ ಭವಿಷ್ಯ ತಿಳಿಯಿರಿ",
    startReadingBtn: "ಮುಂದುವರಿಯಿರಿ • ಉಚಿತ ಅಂತರಂಗದ ಸತ್ಯ ತಿಳಿಯಿರಿ →",
    changeLangBtn: "← ಭಾಷೆ ಬದಲಾಯಿಸಿ",
    freeBannerBadge: "✨ ಊಟಕ್ಕೆ ಮುಂಚೆ ನಿಮ್ಮ ಅಂತಃಸತ್ವದ ರಹಸ್ಯ ತಿಳಿಯಿರಿ • ೧೦೦% ಉಚಿತ",
    heroTitle: "ಅಂತರಂಗದ ಸತ್ಯ",
    heroSubtitle: "ಯಾರಿಗೂ ಹೇಳಲಾಗದ ಯಾವ ನಿಗೂಢ ರಹಸ್ಯ ಮತ್ತು ಒಳಮನಸ್ಸಿನ ತುಮುಲಗಳನ್ನು ನೀವು ಮೌನವಾಗಿ ಹೊತ್ತಿದ್ದೀರಿ? ನಿಮ್ಮ ಜನನ ವಿವರ ನೀಡಿ ೧-ಕ್ಲಿಕ್‌ನಲ್ಲಿ ತಿಳಿಯಿರಿ!",
    formHeader: "ನಿಮ್ಮ ಜನನ ವಿವರಗಳು",
    freeTag: "೧೦೦% ಉಚಿತ",
    nameLabel: "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು *",
    namePlaceholder: "ಉದಾ: ರಾಘವೇಂದ್ರ / ಪ್ರಮೋದ್ ಶರ್ಮಾ",
    dateLabel: "ಜನನ ದಿನಾಂಕ *",
    timeLabel: "ಜನನ ಸಮಯ *",
    genderLabel: "ಲಿಂಗ",
    maleLabel: "ಪುರುಷ",
    femaleLabel: "ಮಹಿಳೆ",
    placeLabel: "ಜನನ ಸ್ಥಳ",
    customSearchPlaceholder: "ಬೇರೆ ಊರು ಅಥವಾ ಪಿನ್‌ಕೋಡ್ ಹುಡುಕಿ...",
    searchButton: "ಹುಡುಕಿ",
    searchingButton: "ಹುಡುಕಲಾಗುತ್ತಿದೆ...",
    revealSecretCta: "🔮 ನನ್ನ ಅಂತರಂಗದ ಸತ್ಯ ತಿಳಿಸಿ • ೧೦೦% ಉಚಿತ",
    calculatingCta: "ಜಾತಕದ ಅಂತರಾಳ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    resultHeading: "ಅವರ ಅಂತರಂಗದ ನಿಗೂಢ ಸತ್ಯ",
    resultBadge: "॥ ಅಂತರಂಗದ ಸತ್ಯ · ನಿಗೂಢ ಜಾತಕ ರಹಸ್ಯ ॥",
    authenticTruthBadge: "✓ ೧೦೦% ಸತ್ಯ ವೇದಿಕ ಜ್ಯೋತಿಷ್ಯ ನಿರೂಪಣೆ",
    moonSignLabel: "ಚಂದ್ರ ರಾಶಿ (ರಾಶಿ)",
    starLabel: "ಜನ್ಮ ನಕ್ಷತ್ರ",
    lagnaLabel: "ಜನ್ಮ ಲಗ್ನ",
    h8LordLabel: "ಅಷ್ಟಮಾಧಿಪತಿ (ಗುಪ್ತ ಭಾವ)",
    paragraph1Title: "🎭 ೧. ಬಾಹ್ಯ ಗಾಂಭೀರ್ಯ ಮತ್ತು ಯಾರಿಗೂ ಹೇಳಲಾಗದ ಆಂತರಿಕ ತುಮುಲ",
    paragraph2Title: "🌙 ೨. ಏಕಾಂತದ ಮೌನ ವೇದನೆ ಮತ್ತು ಯಾರಿಗೂ ತಿಳಿಯದ ರಹಸ್ಯ ಸತ್ಯ",
    specialOfferBadge: "ಹೋಟೆಲ್ ಅತಿಥಿ ವಿಶೇಷ ಕೊಡುಗೆ",
    specialOfferTitle: "ಪ್ರಸ್ತುತ ಜೀವನ ಸ್ಥಿತಿ ಮತ್ತು ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಸಂಪೂರ್ಣ ಮಹಾ ಜಾತಕ (೨೦೨೬–೨೦೩೧)",
    specialOfferDesc: "ಮೇಲಿನ ಅಂತರಂಗದ ಸತ್ಯವು ನಿಮ್ಮ ಜೀವನದ ಕನ್ನಡಿಯ ಒಂದು ಸಣ್ಣ ಝಲಕ್ ಮಾತ್ರ! ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ ನಿಜವಾಗಿಯೂ ಏನಾಗುತ್ತಿದೆ? ಮುಂದಿನ ೫ ವರ್ಷಗಳಲ್ಲಿ (೨೦೨೬–೨೦೩೧) ವೃತ್ತಿ, ಆರ್ಥಿಕ ಉನ್ನತಿ, ಕುಟುಂಬ ಸೌಖ್ಯ, ಹಾಗೂ ಆರೋಗ್ಯ ಹೇಗಿರಲಿದೆ? ಸಂಪೂರ್ಣ ಪ್ರೀಮಿಯಂ ಜಾತಕ PDF ನಿಮ್ಮ ಮೊಬೈಲ್‌ನಲ್ಲೇ ಪಡೆಯಿರಿ.",
    featurePoints: [
      "ಪ್ರಸ್ತುತ ಮಹಾದಶಾ ಹಾಗೂ ಗ್ರಹ ಗೋಚಾರಗಳ ಸೂಕ್ಷ್ಮ ವಿಶ್ಲೇಷಣೆ",
      "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ವರ್ಷವಾರು (ವರ್ಷ ೧ ರಿಂದ ೫) ನಿಖರ ಭವಿಷ್ಯ",
      "ಉದ್ಯೋಗ, ಬಡ್ತಿ, ವ್ಯಾಪಾರ ಹಾಗೂ ಧನಾಗಮನದ ಭವಿಷ್ಯವಾಣಿ",
      "ಕುಟುಂಬ ನೆಮ್ಮದಿ, ವಿವಾಹ ಯೋಗ ಹಾಗೂ ಆರೋಗ್ಯ ರಕ್ಷಾ ಕವಚ",
      "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಸನ್ನಿಧಾನದ ಮಹಾ ಆಶೀರ್ವಾದ, ಸಿದ್ಧ ಪರಿಹಾರ ಹಾಗೂ ಸ್ತೋತ್ರಗಳು"
    ],
    regularPriceLabel: "ಸಾಮಾನ್ಯ ಶುಲ್ಕ: ₹೧,೫೦೦",
    packageSelectTitle: "ನಿಮ್ಮ ಜಾತಕ ಪ್ಯಾಕೇಜ್ ಆಯ್ಕೆ ಮಾಡಿ",
    packageStandardTitle: "ಮೂಲ ವೇದಿಕ ಜಾತಕ ಪ್ಯಾಕೇಜ್",
    packageStandardPrice: "₹೩೫೦",
    packageStandardDesc: "೫-ವರ್ಷಗಳ ಮಹಾ ಜಾತಕ ಭವಿಷ್ಯ PDF (2026–2031) + ಅಧಿಕೃತ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜನ್ಮ ಕುಂಡಲಿ PDF",
    packageRemedyTitle: "ಪ್ರೀಮಿಯಂ ಜಾತಕ + ದೈವಿಕ ಪರಿಹಾರ (ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ)",
    packageRemedyPrice: "₹೪೫೦",
    packageRemedyDesc: "೫-ವರ್ಷಗಳ ಭವಿಷ್ಯ PDF + ಬಗ್ಗೋಣ ಜನ್ಮ ಕುಂಡಲಿ PDF + ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ದೈವಿಕ ಪರಿಹಾರ & ಮಂತ್ರ ವರದಿ PDF (+₹೧೦೦)",
    packageRemedyBadge: "ಹೆಚ್ಚು ಶಿಫಾರಸು",
    payUnlockCta: "💳 ಪಾವತಿಸಿ ತಕ್ಷಣ PDF ಡೌನ್‌ಲೋಡ್ ಅನ್‌ಲಾಕ್ ಮಾಡಿ",
    upiSectionTitle: "📱 ತ್ವರಿತ UPI ಪಾವತಿ & PDF ಅನ್‌ಲಾಕ್",
    paymentInstructions: "PhonePe / GPay / Paytm ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಮೊಬೈಲ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ಪಾವತಿಸಿ, ಅಥವಾ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
    phonePeBtn: "PhonePe ಮೂಲಕ ಪಾವತಿಸಿ",
    gpayBtn: "Google Pay ಮೂಲಕ ಪಾವತಿಸಿ",
    paytmBtn: "Paytm / ಇತರೆ UPI ಮೂಲಕ ಪಾವತಿಸಿ",
    copyUpiBtn: "UPI ID ಕಾಪಿ ಮಾಡಿ",
    copiedUpiBtn: "✓ ಕಾಪಿ ಆಗಿದೆ",
    instantUnlockTitle: "⚡ PhonePe ನಲ್ಲಿ ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿದೆಯೇ?",
    instantUnlockDesc: "೧೨-ಅಂಕಿಯ ನಂಬರ್ ಟೈಪ್ ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ! ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ ತಕ್ಷಣ ನಿಮ್ಮ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
    instantUnlockBtn: "✓ ಪಾವತಿಸಿದ್ದೇನೆ • ತಕ್ಷಣ PDF ಪಡೆಯಿರಿ",
    manualUtrToggleText: "ಅಥವಾ UTR ನಂಬರ್ ನಮೂದಿಸಿ",
    utrLabel: "ಪಾವತಿಯ ನಂತರ PhonePe / GPay ರಶೀದಿಯಲ್ಲಿರುವ ೧೨-ಅಂಕಿಯ UTR / Reference ನಂಬರ್ ನಮೂದಿಸಿ:",
    utrPlaceholder: "ಉದಾ: 432109876543 (೧೨ ಅಂಕಿಗಳು)",
    verifyUtrBtn: "ಪರಿಶೀಲಿಸಿ & PDF ಪಡೆಯಿರಿ",
    verifyingUtrBtn: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    verifiedUtrBtn: "✓ ಪಾವತಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ",
    pdfReadyHeader: "🎉 ನಿಮ್ಮ ಅಧಿಕೃತ ಜಾತಕ PDF ಗಳು ಡೌನ್‌ಲೋಡ್‌ಗೆ ಸಿದ್ಧವಾಗಿವೆ!",
    downloadFiveYearPdfBtn: "📥 ೫-ವರ್ಷಗಳ ಮಹಾ ಜಾತಕ ಭವಿಷ್ಯ PDF",
    downloadKundliPdfBtn: "📜 ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜನ್ಮ ಕುಂಡಲಿ PDF",
    downloadRemedyPdfBtn: "🪔 ದೈವಿಕ ಜ್ಯೋತಿಷ್ಯ ಪರಿಹಾರ ವರದಿ PDF",
    downloadAllPdfsBtn: "📦 ಎಲ್ಲ PDF ಒಟ್ಟಿಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    downloadedBtn: "✓ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ",
    downloadAllCompletedBtn: "✓ ಎಲ್ಲ PDF ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ",
    viewPdfBtn: "👁️ PDF ವೀಕ್ಷಿಸಿ",
    iphoneSafariTip: "iPhone Safari ಬಳಕೆದಾರರು: ಮೇಲಿನ ಬಟನ್ ಒತ್ತಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಅಥವಾ ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆದು 'Save to Files' ಗೆ ಸೇವ್ ಮಾಡಬಹುದು.",
    unpaidWarning: "ಪಾವತಿ ಪೂರ್ಣಗೊಂಡ ನಂತರವೇ ಅಧಿಕೃತ PDF ಡೌನ್‌ಲೋಡ್ ಸಕ್ರಿಯವಾಗುತ್ತದೆ.",
    paymentRequiredLock: "🔒 ₹{amount} ಪಾವತಿ ನಂತರ ಡೌನ್‌ಲೋಡ್ ಲಭ್ಯವಾಗುತ್ತದೆ",
    lockedPdfNotice: "ಗಮನಿಸಿ: ₹{amount} ಪಾವತಿ ಯಶಸ್ವಿಯಾದ ನಂತರವೇ ಅಧಿಕೃತ PDF ಡೌನ್‌ಲೋಡ್ ಬಟನ್‌ಗಳು ಸಕ್ರಿಯಗೊಳ್ಳುತ್ತವೆ. ಯಾವುದೇ ಉಚಿತ ಡೌನ್‌ಲೋಡ್ ಲಭ್ಯವಿಲ್ಲ.",
    lockedPdfBtn: "🔒 ₹{amount} ಪಾವತಿ ಬಾಕಿ ಇದೆ",
    footerSanctum: "॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಾನ · ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ॥",
    footerContact: `ಪೂಜಾ ಸಂಕಲ್ಪ ಅಥವಾ ಸೇವಾ ವಿವರಗಳಿಗಾಗಿ ಸಂಪರ್ಕಿಸಿ: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
    cityNotFoundError: "ಸ್ಥಳ ದೊರೆಯಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಮೀಪದ ಊರು ಅಥವಾ ಪಿನ್‌ಕೋಡ್ ನಮೂದಿಸಿ.",
    calcError: "ಜಾತಕ ಗಣನೆಯಲ್ಲಿ ದೋಷವಾಗಿದೆ. ದಯವಿಟ್ಟು ದಿನಾಂಕ ಹಾಗೂ ಸಮಯವನ್ನು ಪರಿಶೀಲಿಸಿ.",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "ಈ ಕ್ಷಣದ ಗ್ರಹಬಲ, ಜೀವಶಕ್ತಿ & ಗೋಚಾರ ನಿರ್ಣಯ",
    gocharaSectionBadge: "ಉಚಿತ ದರ್ಶನ",
    shaniTransitTitle: "ಶನಿ ಗೋಚಾರ ಸ್ಥಿತಿ",
    guruBalaTitle: "ಗುರುಬಲ ಅನುಗ್ರಹ",
    runningDashaTitle: "ಚಾಲ್ತಿಯಲ್ಲಿರುವ ಮಹಾದಶಾ & ಅಂತರ್ದಶಾ",
    turningPointVerdictTitle: "ತತ್ಕ್ಷಣದ ಜೀವನ ನಿರ್ಣಯ:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "ಶಾಸ್ತ್ರೋಕ್ತ ಫಲ",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "ನಿಮ್ಮ ದೈವಿಕ ಅದೃಷ್ಟ ಅಂಶಗಳು (ಉಚಿತ ಉಡುಗೊರೆ)",
    luckyBlueprintBadge: "ಅದೃಷ್ಟ ರಕ್ಷೆ",
    luckyGemstoneLabel: "ಅದೃಷ್ಟ ರತ್ನ",
    luckyDayLabel: "ಶುಭ ವಾರ",
    luckyNumberLabel: "ಅದೃಷ್ಟ ಸಂಖ್ಯೆ",
    luckyDirectionColorLabel: "ಶುಭ ದಿಕ್ಕು & ವರ್ಣ",
    ishtaDevataLabel: "ಇಷ್ಟದೈವ:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಸುವರ್ಣ ಕಾಲ & ಎಚ್ಚರಿಕೆಯ ರಹಸ್ಯ ಮುನ್ನೋಟ",
    fiveYearPreviewSubtitle: "ವರ್ಷ ೧ ಉಚಿತ ಮುನ್ನೋಟ · ವರ್ಷ ೨-೫ ರಹಸ್ಯ ಪ್ರಶ್ನೆಗಳು",
    year1FreeBadge: "ವರ್ಷ ೧ ಉಚಿತ",
    vitalityScoreLabel: "ಜೀವಶಕ್ತಿ ಸ್ಕೋರ್",
    turningPointSeasonLabel: "ಮಹಾ ತಿರುವು ನೀಡುವ ಋತು:",
    goldenOpportunityLabel: "ಸುವರ್ಣಾವಕಾಶದ ಕಾಲಾವಧಿ:",
    cautionAlertLabel: "ವರ್ಷ ೧ರ ಮುನ್ನೆಚ್ಚರಿಕೆ:",
    lockedYearsNotice: "🔒 ಮುಂದಿನ ವರ್ಷಗಳು (ವರ್ಷ ೨ ರಿಂದ ೫) - ಪ್ರೀಮಿಯಂ ದಸ್ತಾವೇಜಿನಲ್ಲಿ ಲಭ್ಯ",
    yearNumLabel: "ವರ್ಷ",

    // Dining Special Offer Card
    dinerSpecialBadge: "ಪಂಡಿತ್ ಪ್ಯಾಲೆಟ್ ವಿಶೇಷ ಅತಿಥಿ ಸೌಲಭ್ಯ",
    dinerSpecialDiscountNotice: "🍽️ ಹೋಟೆಲ್ ಮೇಜಿನ ವಿಶೇಷ ಸೌಲಭ್ಯ: ನೀವು ಪಂಡಿತ್ ಪ್ಯಾಲೆಟ್‌ನಲ್ಲಿ ಊಟ ಮಾಡುತ್ತಿರುವ ಈ ಸಮಯದಲ್ಲೇ ಸಂಪೂರ್ಣ ಜಾತಕ ವರದಿ PDF ಡೌನ್‌ಲೋಡ್ ಲಭ್ಯವಿದೆ.",
    unlockFiveYearCtaBtn: "📥 ಸಂಪೂರ್ಣ ೫-ವರ್ಷಗಳ ಮಹಾ ದಸ್ತಾವೇಜು & ಜನ್ಮ ಕುಂಡಲಿ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 PhonePe ತೆರೆಯಲಾಗುತ್ತಿದೆ...",
    launchingPhonePeMsg: "PhonePe ನಲ್ಲಿ ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಿ...",
    launchingGPayTitle: "📲 Google Pay ತೆರೆಯಲಾಗುತ್ತಿದೆ...",
    launchingGPayMsg: "Google Pay ನಲ್ಲಿ ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಿ...",
    launchingPaytmTitle: "📲 Paytm ತೆರೆಯಲಾಗುತ್ತಿದೆ...",
    launchingPaytmMsg: "Paytm ನಲ್ಲಿ ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಿ...",

    // UTR verification & Download Center
    utrSectionTitle: "ಪಾವತಿ ದೃಢೀಕರಣ (೧೨-ಅಂಕಿಯ UPI UTR ದೃಢೀಕರಣ)",
    singleUseNotice: "ಗಮನಿಸಿ: ಭದ್ರತಾ ನಿಯಮಗಳ ಪ್ರಕಾರ, ಪ್ರತಿ ಫೈಲ್ ಅನ್ನು ಒಂದು ಬಾರಿ ಮಾತ್ರ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.",
    alreadyDownloadedAlert: "ಈ ಫೈಲ್ ಅನ್ನು ಈಗಾಗಲೇ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲಾಗಿದೆ. ಪ್ರತಿ ಫೈಲ್‌ಗೆ ಒಂದು ಬಾರಿ ಮಾತ್ರ ಡೌನ್‌ಲೋಡ್ ಅನುಮತಿ ನೀಡಲಾಗಿದೆ.",
    allAlreadyDownloadedAlert: "ಎಲ್ಲಾ PDF ಗಳನ್ನು ಈಗಾಗಲೇ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲಾಗಿದೆ. ಮರು-ಡೌನ್‌ಲೋಡ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ.",
    generatingKundliPdfStage: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜನ್ಮ ಕುಂಡಲಿ PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    generatingRemedyPdfStage: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ದೈವಿಕ ಪರಿಹಾರ ವರದಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    paymentVerifiedSuccess: "ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ!",
    calendarBonusBadge: "ವಿಶೇಷ ಉಚಿತ ಬೋನಸ್",
    calendarBonusFreeLabel: "೧೦೦% ಉಚಿತ ಬೋನಸ್",
    calendarBonusTitle: "ನಿಮ್ಮ PDF ಒಳಗೆ ೧೫ ದಿನಗಳ ವೈಯಕ್ತಿಕ 'ದೈನಂದಿನ ದರ್ಶನ' ಗೂಗಲ್ ಕ್ಯಾಲೆಂಡರ್ QR ಕೋಡ್ ಉಚಿತ!",
    calendarBonusDesc: "ಈ ವರದಿಯೊಂದಿಗೆ ನಿಮ್ಮ ಮೊಬೈಲ್ ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ನೇರ ಸಿಂಕ್ ಆಗುವ ೧೫ ದಿನಗಳ ನಿಖರ ತಾರಾಬಲ, ಶುಭ ಮುಹೂರ್ತ, ರಾಹು ಕಾಲ, ಗುಳಿಕ ಕಾಲ ಹಾಗೂ ಯಮಗಂಡ ಕಾಲದ ಅಲರ್ಟ್‌ಗಳು ಲಭ್ಯ.",
    calendarBonusCashDeskUpsell: "ಪೂರ್ಣ ೩೦ ದಿನಗಳ ವೈಯಕ್ತಿಕ ಕ್ಯಾಲೆಂಡರ್ ಪ್ರತ್ಯೇಕವಾಗಿ ಬೇಕೇ? ಕ್ಯಾಶ್ ಡೆಸ್ಕ್‌ನಲ್ಲಿ ₹೩೦೦ ಪಾವತಿಸಿ ತಕ್ಷಣ ಪಡೆಯಿರಿ.",
    calendarBonusBullet: "ಉಚಿತ ೧೫ ದಿನಗಳ ದೈನಂದಿನ ದರ್ಶನ ಕ್ಯಾಲೆಂಡರ್ QR ಕೋಡ್ (ಫೋನ್‌ಗೆ ನೇರ ಸಿಂಕ್)"
  },
  en: {
    topMantra: "॥ Sri Kshetra Gokarna Mahabaleshwara Prasanna ॥",
    defaultSanctuaryTitle: "Pandit Palette",
    tableLabel: "Table",
    langSelectHeader: "Select Your Preferred Language",
    langSelectSubtitle: "Discover your soul's unspoken secret, authentic Baggona Janma Kundali & 5-year destiny in your language",
    startReadingBtn: "Continue • Reveal My Dark Secret Free →",
    changeLangBtn: "← Change Language",
    freeBannerBadge: "✨ Reveal the secret truth of your soul before dining • 100% Free",
    heroTitle: "Antarangada Satya (Dark Secret of the Soul)",
    heroSubtitle: "What unspoken secrets and subterranean turmoil do you silently carry? Enter your birth details to reveal them in 1-click!",
    formHeader: "Your Birth Details",
    freeTag: "100% Free",
    nameLabel: "Your Full Name *",
    namePlaceholder: "e.g., Alexander / Rahul Sharma",
    dateLabel: "Date of Birth *",
    timeLabel: "Time of Birth *",
    genderLabel: "Gender",
    maleLabel: "Male",
    femaleLabel: "Female",
    placeLabel: "Birth Place",
    customSearchPlaceholder: "Search other city or pincode...",
    searchButton: "Search",
    searchingButton: "Searching...",
    revealSecretCta: "🔮 Reveal My Dark Secret • 100% Free",
    calculatingCta: "Analyzing astrological secrets...",
    resultHeading: "'s Unspoken Soul Secrets",
    resultBadge: "॥ Antarangada Satya · Vedic Secret Profile ॥",
    authenticTruthBadge: "✓ 100% Authentic Astrological Truth",
    moonSignLabel: "Moon Sign (Rashi)",
    starLabel: "Birth Star (Nakshatra)",
    lagnaLabel: "Ascendant (Janma Lagna)",
    h8LordLabel: "8th Lord (Occult House)",
    paragraph1Title: "🎭 1. Outward Composure vs. Unspoken Inner Dilemma",
    paragraph2Title: "🌙 2. Subconscious Solitude & The Private Truth of the Soul",
    specialOfferBadge: "Special Guest Privilege · 5-Year Horizon",
    specialOfferTitle: "Current Life Reality & Complete 5-Year Master Destiny Horoscope (2026–2031)",
    specialOfferDesc: "The secret above is merely a glimpse of your cosmic mirror! What is truly unfolding in your life right now? How will career, wealth, family harmony, and health prosper over the next 5 years (2026–2031)? Download your authoritative 5-Year Premium Horoscope PDF directly onto your iPhone or mobile.",
    featurePoints: [
      "In-depth Mahadasha & Current Planetary Transit Analysis",
      "Year-by-Year Predictions for 5 Consecutive Years (Year 1 to Year 5)",
      "Career Growth, Promotions, Business & Wealth Forecast",
      "Family Harmony, Marriage, Relationships & Health Shield",
      "Sacred Gokarna Remedies, Classical Vedic Stotras & Priestly Blessings"
    ],
    regularPriceLabel: "Standard Fee: ₹1,500",
    packageSelectTitle: "Select Your Horoscope Package",
    packageStandardTitle: "Standard Vedic Destiny Package",
    packageStandardPrice: "₹350",
    packageStandardDesc: "5-Year Master Destiny PDF (2026–2031) + Authentic Baggona Janma Kundali Multi-Page PDF",
    packageRemedyTitle: "Premium Destiny + Sacred Gokarna Remedy (Recommended)",
    packageRemedyPrice: "₹450",
    packageRemedyDesc: "5-Year Destiny PDF + Baggona Janma Kundali PDF + Sacred Gokarna Remedy & Japa Mantra Dossier PDF (+₹100)",
    packageRemedyBadge: "Highly Recommended",
    payUnlockCta: "💳 Pay & Unlock Premium PDFs",
    upiSectionTitle: "📱 Instant UPI Payment & PDF Unlock",
    paymentInstructions: "Tap PhonePe / GPay / Paytm below to pay directly on your mobile, or scan the QR code.",
    phonePeBtn: "Pay via PhonePe",
    gpayBtn: "Pay via Google Pay",
    paytmBtn: "Pay via Paytm / UPI",
    copyUpiBtn: "Copy UPI ID",
    copiedUpiBtn: "✓ Copied",
    instantUnlockTitle: "⚡ Completed payment on PhonePe / GPay?",
    instantUnlockDesc: "No need to copy or type 12-digit UTR numbers! Tap below to instantly unlock & download your PDFs.",
    instantUnlockBtn: "✓ I Have Paid • Download PDFs (1-Tap Auto Unlock)",
    manualUtrToggleText: "Or enter 12-digit UPI reference number manually (Optional)",
    utrLabel: "After payment, enter the 12-digit UTR / UPI Reference Number from your PhonePe / GPay receipt:",
    utrPlaceholder: "e.g., 432109876543 (12 Digits)",
    verifyUtrBtn: "Verify & Unlock PDFs",
    verifyingUtrBtn: "Verifying...",
    verifiedUtrBtn: "✓ Payment Verified",
    pdfReadyHeader: "🎉 Your Official Horoscope PDFs are Ready for Download!",
    downloadFiveYearPdfBtn: "📥 5-Year Master Destiny PDF (2026–2031)",
    downloadKundliPdfBtn: "📜 Baggona Panchanga Janma Kundali PDF",
    downloadRemedyPdfBtn: "🪔 Sacred Gokarna Remedy & Mantra Dossier PDF",
    downloadAllPdfsBtn: "📦 Download All PDFs (Complete Package)",
    downloadedBtn: "✓ Downloaded",
    downloadAllCompletedBtn: "✓ All PDFs Downloaded (Completed)",
    viewPdfBtn: "👁️ View PDF (Open in New Tab)",
    iphoneSafariTip: "iPhone Safari Users: Tap above to download. You can also view in a new tab, tap the Safari Share icon, and select 'Save to Files' or 'Books'.",
    unpaidWarning: "Payment verification required. Complete payment to download official PDFs.",
    paymentRequiredLock: "🔒 Complete ₹{amount} payment to unlock download",
    lockedPdfNotice: "Notice: PDF download buttons will unlock only after confirmed ₹{amount} payment in the database. No free downloads are permitted.",
    lockedPdfBtn: "🔒 ₹{amount} Payment Pending",
    footerSanctum: "॥ Sri Kshetra Gokarna Mahabaleshwara Sanctum · Baggona Panchanga Astrology ॥",
    footerContact: `For Seva Assistance or Sankalpa, Contact: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "Please enter your full name.",
    cityNotFoundError: "Location not found. Please enter a nearby town or pincode.",
    calcError: "Calculation error occurred. Please verify your birth date and time.",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "Live Cosmic Vitality Voltage & Gochara Nirnaya",
    gocharaSectionBadge: "ASTRONOMICAL TRANSIT",
    shaniTransitTitle: "Saturn Transit Status",
    guruBalaTitle: "Jupiter Guru Bala",
    runningDashaTitle: "Running Mahadasha & Bhukti",
    turningPointVerdictTitle: "Immediate Turning Point Verdict:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "CLASSICAL SHASTRA",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "Your Divine Lucky Blueprint (100% Free Gift)",
    luckyBlueprintBadge: "LUCKY ALIGNMENT",
    luckyGemstoneLabel: "Lucky Gemstone",
    luckyDayLabel: "Auspicious Day",
    luckyNumberLabel: "Lucky Number",
    luckyDirectionColorLabel: "Direction & Color",
    ishtaDevataLabel: "Ishta Devata:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "Next 5-Year Horizon Sneak Preview (2026–2031)",
    fiveYearPreviewSubtitle: "Year 1 Free Preview · Years 2–5 Locked Mystery Questions",
    year1FreeBadge: "YEAR 1 FREE",
    vitalityScoreLabel: "Vitality Score",
    turningPointSeasonLabel: "Turning Point Season:",
    goldenOpportunityLabel: "Golden Opportunity Window:",
    cautionAlertLabel: "Immediate Caution Alert:",
    lockedYearsNotice: "🔒 Next Years Horizon (Years 2 to 5) - Unlocked in Full Dossier",
    yearNumLabel: "Year",

    // Dining Special Offer Card
    dinerSpecialBadge: "Pandit Palette Special Dining Privilege",
    dinerSpecialDiscountNotice: "🍽️ Dining Table Privilege: Download your Complete 25-Chapter Master Report & Janma Kundali PDF directly while seated at Pandit Palette.",
    unlockFiveYearCtaBtn: "📥 Download Complete 5-Year & Janma Kundali PDF",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 Launching PhonePe...",
    launchingPhonePeMsg: "Please complete payment in PhonePe...",
    launchingGPayTitle: "📲 Launching Google Pay...",
    launchingGPayMsg: "Please complete payment in Google Pay...",
    launchingPaytmTitle: "📲 Launching Paytm...",
    launchingPaytmMsg: "Please complete payment in Paytm...",

    // UTR verification & Download Center
    utrSectionTitle: "Payment Verification (12-Digit UPI UTR Verification)",
    singleUseNotice: "Notice: Under security protocol, each PDF file can only be downloaded once.",
    alreadyDownloadedAlert: "This PDF has already been downloaded. Single-use download per file is enforced.",
    allAlreadyDownloadedAlert: "All PDFs have already been downloaded. Re-downloading is disabled.",
    generatingKundliPdfStage: "Generating Baggona Panchanga Janma Kundali PDF...",
    generatingRemedyPdfStage: "Generating Sacred Gokarna Remedy PDF...",
    paymentVerifiedSuccess: "Payment verified successfully!",
    calendarBonusBadge: "Special Free Bonus",
    calendarBonusFreeLabel: "100% Free Bonus Included",
    calendarBonusTitle: "FREE 15-Day Personal 'Daily Darshana' Google Calendar QR Code Inside Your PDF!",
    calendarBonusDesc: "Syncs directly to your phone calendar featuring daily Tarabala, Auspicious Muhurta, Rahu Kala, Gulika Kala, and Yamaganda Kala alerts every morning.",
    calendarBonusCashDeskUpsell: "Want the full 30-Day Personal Calendar separately? Pay ₹300 at the Cash Desk to get it instantly.",
    calendarBonusBullet: "FREE 15-Day Daily Darshana Calendar QR Code (Direct Phone Sync)"
  },
  hi: {
    topMantra: "॥ श्री गोकर्ण महाबलेश्वर स्वामी प्रसन्न ॥",
    defaultSanctuaryTitle: "पंडित पैलेट",
    tableLabel: "टेबल",
    langSelectHeader: "अपनी पसंदीदा भाषा चुनें",
    langSelectSubtitle: "अपनी भाषा में अपने अंतर्मन का सत्य, बग्गोण जन्म कुंडली एवं 5-वर्षीय महा भविष्य जानें",
    startReadingBtn: "आगे बढ़ें • निःशुल्क अंतर्मन का सत्य जानें →",
    changeLangBtn: "← भाषा बदलें",
    freeBannerBadge: "✨ भोजन से पूर्व अपने अंतर्मन का सत्य जानें • 100% निःशुल्क",
    heroTitle: "अंतरंग का सत्य",
    heroSubtitle: "वह कौन सा गुप्त रहस्य और आंतरिक द्वंद्व है जो आपने कभी किसी से साझा नहीं किया? जन्म विवरण देकर 1-क्लिक में जानें!",
    formHeader: "आपके जन्म का विवरण",
    freeTag: "100% निःशुल्क",
    nameLabel: "आपका पूरा नाम *",
    namePlaceholder: "उदा: राहुल शर्मा",
    dateLabel: "जन्म तिथि *",
    timeLabel: "जन्म समय *",
    genderLabel: "लिंग",
    maleLabel: "पुरुष",
    femaleLabel: "महिला",
    placeLabel: "जन्म स्थान",
    customSearchPlaceholder: "अन्य शहर या पिनकोड खोजें...",
    searchButton: "खोजें",
    searchingButton: "खोजा जा रहा है...",
    revealSecretCta: "🔮 मेरे अंतर्मन का सत्य बताएं • 100% निःशुल्क",
    calculatingCta: "जन्मकुंडली का गूढ़ विश्लेषण हो रहा है...",
    resultHeading: "के अंतर्मन का गुप्त रहस्य",
    resultBadge: "॥ अंतरंग का सत्य · गूढ़ जन्मकुंडली रहस्य ॥",
    authenticTruthBadge: "✓ 100% सटीक वैदिक ज्योतिष सत्य",
    moonSignLabel: "चन्द्र राशि",
    starLabel: "जन्म नक्षत्र",
    lagnaLabel: "जन्म लग्न",
    h8LordLabel: "अष्टमेश (गुप्त भाव)",
    paragraph1Title: "🎭 1. बाह्य मुखौटा और अंतर्मन का अनकहा द्वंद्व",
    paragraph2Title: "🌙 2. एकांत की मौन वेदना और अनकहा गुप्त रहस्य",
    specialOfferBadge: "होटल अतिथि विशेष विशेषाधिकार",
    specialOfferTitle: "वर्तमान जीवन स्थिति एवं आगामी 5 वर्षों की संपूर्ण महा कुंडली (2026-2031)",
    specialOfferDesc: "ऊपर दिया गया सत्य केवल एक सूक्ष्म झलक है! वर्तमान में आपके जीवन में क्या घटित हो रहा है? आगामी 5 वर्षों (2026-2031) में आपका करियर, धन, पारिवारिक सुख और स्वास्थ्य कैसा रहेगा? संपूर्ण प्रीमियम महा कुंडली PDF अपने iPhone/मोबाइल में प्राप्त करें।",
    featurePoints: [
      "वर्तमान महादशा और गोचर ग्रहों का सूक्ष्म विश्लेषण",
      "आगामी 5 वर्षों का वर्षवार (1 से 5) भविष्यफल",
      "करियर, पदोन्नति, व्यापार और आर्थिक समृद्धि की भविष्यवाणियां",
      "पारिवारिक सौख्य, विवाह योग एवं स्वास्थ्य रक्षा कवच",
      "श्री क्षेत्र गोकर्ण सन्निधान के सिद्ध उपाय, वैदिक स्तोत्र एवं आशीर्वाद"
    ],
    regularPriceLabel: "सामान्य शुल्क: ₹1,500",
    packageSelectTitle: "अपना जन्मकुंडली पैकेज चुनें",
    packageStandardTitle: "मानक वैदिक महा कुंडली पैकेज",
    packageStandardPrice: "₹350",
    packageStandardDesc: "5-वर्षीय महा कुंडली PDF (2026-2031) + प्रामाणिक बग्गोण जन्म कुंडली PDF",
    packageRemedyTitle: "प्रीमियम महा कुंडली + गोकर्ण दैविक उपाय (अनुशंसित)",
    packageRemedyPrice: "₹450",
    packageRemedyDesc: "5-वर्षीय PDF + बग्गोण जन्म कुंडली PDF + गोकर्ण सिद्ध दैविक उपाय एवं मंत्र साधना रिपोर्ट PDF (+₹100)",
    packageRemedyBadge: "अत्यधिक अनुशंसित",
    payUnlockCta: "💳 भुगतान कर संपूर्ण PDF अनलॉक करें",
    upiSectionTitle: "📱 त्वरित UPI भुगतान एवं PDF अनलॉक",
    paymentInstructions: "PhonePe / GPay / Paytm बटन पर टैप करें या ऊपर दिए QR कोड को स्कैन करें।",
    phonePeBtn: "PhonePe द्वारा भुगतान करें",
    gpayBtn: "Google Pay द्वारा भुगतान करें",
    paytmBtn: "Paytm / अन्य UPI से भुगतान करें",
    copyUpiBtn: "कॉपी करें",
    copiedUpiBtn: "✓ कॉपी हो गया",
    instantUnlockTitle: "⚡ PhonePe पर भुगतान पूर्ण हो गया?",
    instantUnlockDesc: "12-अंकीय UTR नंबर टाइप करने की आवश्यकता नहीं! नीचे क्लिक कर तुरंत PDF डाउनलोड करें।",
    instantUnlockBtn: "✓ भुगतान हो गया • तुरंत PDF डाउनलोड करें",
    manualUtrToggleText: "अथवा 12-अंकीय UTR संदर्भ संख्या स्वयं दर्ज करें (वैकल्पिक)",
    utrLabel: "भुगतान के उपरांत PhonePe / GPay रसीद से 12-अंकीय UTR / UPI संदर्भ संख्या यहां दर्ज करें:",
    utrPlaceholder: "उदा: 432109876543 (12 अंक)",
    verifyUtrBtn: "सत्यापित करें व PDF प्राप्त करें",
    verifyingUtrBtn: "सत्यापित हो रहा है...",
    verifiedUtrBtn: "✓ भुगतान सत्यापित",
    pdfReadyHeader: "🎉 आपकी आधिकारिक जन्मकुंडली PDF डाउनलोड के लिए तैयार हैं!",
    downloadFiveYearPdfBtn: "📥 5-वर्षीय महा कुंडली भविष्यफल PDF",
    downloadKundliPdfBtn: "📜 बग्गोण पंचांग जन्म कुंडली PDF",
    downloadRemedyPdfBtn: "🪔 गोकर्ण दैविक उपाय व मंत्र साधना PDF",
    downloadAllPdfsBtn: "📦 सभी PDF एक साथ डाउनलोड करें",
    downloadedBtn: "✓ डाउनलोड हो गया",
    downloadAllCompletedBtn: "✓ सभी PDF डाउनलोड हो गए",
    viewPdfBtn: "👁️ PDF देखें",
    iphoneSafariTip: "iPhone Safari उपयोगकर्ता: ऊपर क्लिक कर PDF डाउनलोड करें या Safari Share आइकन से 'Save to Files' में सुरक्षित करें।",
    unpaidWarning: "भुगतान सत्यापन आवश्यक है। आधिकारिक PDF डाउनलोड करने के लिए भुगतान पूरा करें।",
    paymentRequiredLock: "🔒 ₹{amount} भुगतान के बाद डाउनलोड उपलब्ध होगा",
    lockedPdfNotice: "सूचना: ₹{amount} का भुगतान डेटाबेस में सत्यापित होने के बाद ही PDF डाउनलोड बटन सक्रिय होंगे। कोई निःशुल्क डाउनलोड उपलब्ध नहीं है।",
    lockedPdfBtn: "🔒 ₹{amount} भुगतान लंबित है",
    footerSanctum: "॥ श्री क्षेत्र गोकर्ण महाबलेश्वर सन्निधान · बग्गोण पंचांग ज्योतिष ॥",
    footerContact: `पूजा संकल्प या सहायता के लिए संपर्क करें: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "कृपया अपना पूरा नाम दर्ज करें।",
    cityNotFoundError: "स्थान नहीं मिला। कृपया नजदीकी शहर या पिनकोड दर्ज करें।",
    calcError: "कुंडली गणना में त्रुटि। कृपया जन्म तिथि और समय जांचें।",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "वर्तमान ग्रहबल, जीवन ऊर्जा एवं गोचर निर्णय",
    gocharaSectionBadge: "शास्त्रीय गोचर निर्णय",
    shaniTransitTitle: "शनि गोचर स्थिति",
    guruBalaTitle: "गुरुबल अनुग्रह",
    runningDashaTitle: "वर्तमान महादशा - अंतर्दशा",
    turningPointVerdictTitle: "तात्कालिक जीवन निर्णय:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "शास्त्रीय फल",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "आपके दैवीय भाग्यशाली तत्व (निःशुल्क उपहार)",
    luckyBlueprintBadge: "भाग्य रक्षा",
    luckyGemstoneLabel: "भाग्यशाली रत्न",
    luckyDayLabel: "शुभ दिन",
    luckyNumberLabel: "भाग्यशाली अंक",
    luckyDirectionColorLabel: "शुभ दिशा एवं रंग",
    ishtaDevataLabel: "इष्टदेव:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "आगामी ५ वर्षों का स्वर्णिम काल एवं महत्वपूर्ण पूर्वावलोकन (2026–2031)",
    fiveYearPreviewSubtitle: "वर्ष १ निःशुल्क पूर्वावलोकन · वर्ष २-५ रहस्यमय प्रश्न",
    year1FreeBadge: "वर्ष १ निःशुल्क",
    vitalityScoreLabel: "जीवन ऊर्जा स्कोर",
    turningPointSeasonLabel: "महा परिवर्तन ऋतु:",
    goldenOpportunityLabel: "स्वर्णिम अवसर काल:",
    cautionAlertLabel: "वर्ष १ की चेतावनी:",
    lockedYearsNotice: "🔒 आगामी वर्ष (वर्ष २ से ५) - सम्पूर्ण महा कुंडली में उपलब्ध",
    yearNumLabel: "वर्ष",

    // Dining Special Offer Card
    dinerSpecialBadge: "पंडित पैलेट विशेष अतिथि विशेषाधिकार",
    dinerSpecialDiscountNotice: "🍽️ डाइनिंग टेबल विशेष सुविधा: पंडित पैलेट में भोजन करते समय ही अपनी सम्पूर्ण महा कुंडली PDF डाउनलोड करें।",
    unlockFiveYearCtaBtn: "📥 सम्पूर्ण ५-वर्षीय महा कुंडली व जन्म पत्रिका PDF डाउनलोड करें",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 PhonePe खोला जा रहा है...",
    launchingPhonePeMsg: "PhonePe में भुगतान पूर्ण करें...",
    launchingGPayTitle: "📲 Google Pay खोला जा रहा है...",
    launchingGPayMsg: "Google Pay में भुगतान पूर्ण करें...",
    launchingPaytmTitle: "📲 Paytm खोला जा रहा है...",
    launchingPaytmMsg: "Paytm में भुगतान पूर्ण करें...",

    // UTR verification & Download Center
    utrSectionTitle: "भुगतान सत्यापन (१२-अंकीय UPI UTR सत्यापन)",
    singleUseNotice: "सूचना: सुरक्षा नियमों के अनुसार प्रत्येक फाइल केवल एक बार डाउनलोड की जा सकती है।",
    alreadyDownloadedAlert: "यह PDF पहले ही डाउनलोड की जा चुकी है। प्रत्येक फाइल के लिए एक बार डाउनलोड की अनुमति है।",
    allAlreadyDownloadedAlert: "सभी PDF पहले ही डाउनलोड की जा चुकी हैं। पुनः डाउनलोड प्रतिबंधित है।",
    generatingKundliPdfStage: "बग्गोण पंचांग जन्म कुंडली PDF तैयार हो रही है...",
    generatingRemedyPdfStage: "श्री क्षेत्र गोकर्ण सिद्ध उपाय रिपोर्ट तैयार हो रही है...",
    paymentVerifiedSuccess: "भुगतान सफलतापूर्वक सत्यापित हो गया!",
    calendarBonusBadge: "विशेष निःशुल्क बोनस",
    calendarBonusFreeLabel: "१००% निःशुल्क बोनस शामिल",
    calendarBonusTitle: "आपकी PDF के भीतर १५-दिवसीय व्यक्तिगत 'दैनिक दर्शन' गूगल कैलेंडर QR कोड निःशुल्क!",
    calendarBonusDesc: "आपके फोन कैलेंडर में सीधे सिंक होकर प्रतिदिन ताराबल, शुभ मुहूर्त, राहु काल, गुलिक काल एवं यमगंड काल के दैनिक अलर्ट प्रदान करता है।",
    calendarBonusCashDeskUpsell: "क्या पूरा ३०-दिवसीय व्यक्तिगत कैलेंडर अलग से चाहते हैं? कैश डेस्क पर ₹३०० देकर तुरंत प्राप्त करें।",
    calendarBonusBullet: "निःशुल्क १५-दिवसीय दैनिक दर्शन कैलेंडर QR कोड (फोन में सीधा सिंक)"
  },
  te: {
    topMantra: "॥ శ్రీ గోకర్ణ మహాబలేశ్వర స్వామి ప్రసన్నం ॥",
    defaultSanctuaryTitle: "పండిట్ ప్యాలెట్",
    tableLabel: "టేబుల్",
    langSelectHeader: "మీ భాషను ఎంచుకోండి",
    langSelectSubtitle: "మీ భాషలో మీ అంతరంగ సత్యం, బగ్గోణ జన్మ కుండలి మరియు 5 సంవత్సరాల భవిష్యత్తు తెలుసుకోండి",
    startReadingBtn: "కొనసాగించండి • ఉచిత అంతరంగ సత్యం తెలుసుకోండి →",
    changeLangBtn: "← భాష మార్చండి",
    freeBannerBadge: "✨ భోజనానికి ముందు మీ అంతరంగ సత్యం తెలుసుకోండి • 100% ఉచితం",
    heroTitle: "అంతరంగ సత్యం",
    heroSubtitle: "ఎవరికీ చెప్పలేని ఏ అంతర్గత రహస్యాలు మరియు నిశ్శబ్ద వేదనలను మీరు మోస్తున్నారు? మీ పుట్టిన వివరాలు అందించి 1-క్లిక్‌లో తెలుసుకోండి!",
    formHeader: "మీ జనన వివరాలు",
    freeTag: "100% ఉచితం",
    nameLabel: "మీ పూర్తి పేరు *",
    namePlaceholder: "ఉదా: రమేష్ రావు",
    dateLabel: "పుట్టిన తేదీ *",
    timeLabel: "పుట్టిన సమయం *",
    genderLabel: "లింగం",
    maleLabel: "పురుషుడు",
    femaleLabel: "స్త్రీ",
    placeLabel: "పుట్టిన స్థలం",
    customSearchPlaceholder: "ఇతర నగరం లేదా పిన్‌కోడ్ శోధించండి...",
    searchButton: "శోధించండి",
    searchingButton: "శోధిస్తోంది...",
    revealSecretCta: "🔮 నా అంతరంగ సత్యాన్ని వెల్లడించండి • 100% ఉచితం",
    calculatingCta: "జాతక అంతరంగాన్ని విశ్లేషిస్తోంది...",
    resultHeading: "వారి అంతరంగ నిగూఢ సత్యం",
    resultBadge: "॥ అంతరంగ సత్యం · నిగూఢ జాతక రహస్యం ॥",
    authenticTruthBadge: "✓ 100% ఖచ్చితమైన వేద జ్యోతిష్యం",
    moonSignLabel: "చంద్ర రాశి",
    starLabel: "జన్మ నక్షత్రం",
    lagnaLabel: "జన్మ లగ్నం",
    h8LordLabel: "అష్టమాధిపతి (రహస్య భావం)",
    paragraph1Title: "🎭 1. బాహ్య గాంభీర్యం మరియు ఎవరికీ చెప్పలేని అంతర్గత ఘర్షణ",
    paragraph2Title: "🌙 2. ఏకాంతపు నిశ్శబ్ద వేదన మరియు ఎవరికీ తెలియని రహస్యం",
    specialOfferBadge: "హోటల్ అతిథి ప్రత్యేక అవకాశం",
    specialOfferTitle: "ప్రస్తుత జీవిత స్థితి మరియు రాబోయే 5 సంవత్సరాల సంపూర్ణ మహా జాతకం (2026-2031)",
    specialOfferDesc: "పైన తెలిపిన అంతరంగ సత్యం ఒక చిన్న నమూనా మాత్రమే! ప్రస్తుతం మీ జీవితంలో నిజంగా ఏమి జరుగుతోంది? రాబోయే 5 సంవత్సరాలలో (2026-2031) మీ కెరీర్, ఆర్థిక ఎదుగుదల, కుటుంబం, ఆరోగ్యం ఎలా ఉంటాయి? పూర్తి ప్రీమియం జాతక PDF మీ మొబైల్‌లోనే పొందండి.",
    featurePoints: [
      "ప్రస్తుత మహాదశ మరియు గ్రహ గోచారాల విశ్లేషణ",
      "రాబోయే 5 సంవత్సరాల సంవత్సరం వారీ (1 నుండి 5) ఫలితాలు",
      "ఉద్యోగం, ప్రమోషన్, వ్యాపారం మరియు ధనలాభ అవకాశాలు",
      "కుటుంబ శాంతి, వివాహ యోగం మరియు ఆరోగ్య రక్షా కవచం",
      "శ్రీ గోకర్ణ సన్నిధాన ఆశీస్సులు, సిద్ధ పరిహారాలు & స్తోత్రాలు"
    ],
    regularPriceLabel: "సాధారణ రుసుము: ₹1,500",
    packageSelectTitle: "మీ జాతక ప్యాకేజీని ఎంచుకోండి",
    packageStandardTitle: "ప్రామాణిక వేద జాతక ప్యాకేజీ",
    packageStandardPrice: "₹350",
    packageStandardDesc: "5 సంవత్సరాల మహా జాతకం PDF (2026-2031) + అసలైన బగ్గోణ జన్మ కుండలి PDF",
    packageRemedyTitle: "ప్రీమియం జాతకం + పవిత్ర గోకర్ణ పరిహారాలు (సిఫార్సు చేయబడింది)",
    packageRemedyPrice: "₹450",
    packageRemedyDesc: "5 సంవత్సరాల PDF + బగ్గోణ జన్మ కుండలి PDF + గోకర్ణ సిద్ధ పరిహారాలు & మంత్ర సాధన రిపోర్ట్ PDF (+₹100)",
    packageRemedyBadge: "అత్యంత సిఫార్సు చేయబడింది",
    payUnlockCta: "💳 చెల్లించి వెంటనే PDF డౌన్‌లోడ్ చేసుకోండి",
    upiSectionTitle: "📱 తక్షణ UPI చెల్లింపు & PDF అన్‌లాక్",
    paymentInstructions: "PhonePe / GPay / Paytm బటన్‌పై నొక్కండి లేదా పైన ఉన్న QR కోడ్‌ను స్కాన్ చేయండి.",
    phonePeBtn: "PhonePe ద్వారా చెల్లించండి",
    gpayBtn: "Google Pay ద్వారా చెల్లించండి",
    paytmBtn: "Paytm / ఇతర UPI ద్వారా చెల్లించండి",
    copyUpiBtn: "కాపీ చేయండి",
    copiedUpiBtn: "✓ కాపీ అయింది",
    instantUnlockTitle: "⚡ PhonePe లో చెల్లింపు పూర్తయిందా?",
    instantUnlockDesc: "12 అంకెల నంబర్ టైప్ చేయాల్సిన అవసరం లేదు! కింద క్లిక్ చేసి వెంటనే PDF పొందండి.",
    instantUnlockBtn: "✓ చెల్లించాను • వెంటనే PDF డౌన్‌లోడ్ చేయండి",
    manualUtrToggleText: "లేదా 12 అంకెల UTR నంబర్‌ను నమోదు చేయండి (ఐచ్ఛికం)",
    utrLabel: "చెల్లింపు తర్వాత PhonePe / GPay రశీదులోని 12 అంకెల UTR నంబర్‌ను ఇక్కడ నమోదు చేయండి:",
    utrPlaceholder: "ఉదా: 432109876543 (12 అంకెలు)",
    verifyUtrBtn: "ధృవీకరించి PDF పొందండి",
    verifyingUtrBtn: "ధృవీకరిస్తోంది...",
    verifiedUtrBtn: "✓ చెల్లింపు నిర్ధారించబడింది",
    pdfReadyHeader: "🎉 మీ అధికారిక జాతక PDFలు డౌన్‌లోడ్‌కు సిద్ధంగా ఉన్నాయి!",
    downloadFiveYearPdfBtn: "📥 5 సంవత్సరాల మహా జాతక భవిష్యత్తు PDF",
    downloadKundliPdfBtn: "📜 బగ్గోణ పంచాంగ జన్మ కుండలి PDF",
    downloadRemedyPdfBtn: "🪔 గోకర్ణ దైవిక పరిహారాలు & మంత్ర సాధన PDF",
    downloadAllPdfsBtn: "📦 అన్ని PDFలు కలిపి డౌన్‌లోడ్ చేసుకోండి",
    downloadedBtn: "✓ డౌన్‌లోడ్ పూర్తయింది",
    downloadAllCompletedBtn: "✓ అన్ని PDFలు డౌన్‌లోడ్ అయ్యాయి",
    viewPdfBtn: "👁️ PDF చూడండి",
    iphoneSafariTip: "iPhone Safari వినియోగదారులు: పైన క్లిక్ చేస్తే PDF ఓపెన్ అవుతుంది. Share చిహ్నం నొక్కి 'Save to Files' లో సేవ్ చేయవచ్చు.",
    unpaidWarning: "చెల్లింపు ధృవీకరణ అవసరం. అధికారిక PDFలను డౌన్‌లోడ్ చేయడానికి చెల్లింపును పూర్తి చేయండి.",
    paymentRequiredLock: "🔒 ₹{amount} చెల్లింపు తర్వాత డౌన్‌లోడ్ అందుబాటులో ఉంటుంది",
    lockedPdfNotice: "గమనిక: డేటాబేస్‌లో ₹{amount} చెల్లింపు విజయవంతమైన తర్వాత మాత్రమే PDF డౌన్‌లోడ్ బటన్లు పనిచేస్తాయి. ఉచిత డౌన్‌లోడ్‌లు లేవు.",
    lockedPdfBtn: "🔒 ₹{amount} చెల్లింపు పెండింగ్‌లో ఉంది",
    footerSanctum: "॥ శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర సన్నిధానం · బగ్గోణ పంచాంగ జ్యోతిష్యం ॥",
    footerContact: `సహాయం లేదా పూజా సంకల్పం కొరకు సంప్రదించండి: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "దయచేసి మీ పూర్తి పేరును నమోదు చేయండి.",
    cityNotFoundError: "ప్రదేశం కనుగొనబడలేదు. దయచేసి సమీప పట్టణం లేదా పిన్‌కోడ్ నమోదు చేయండి.",
    calcError: "జాతక గణనలో లోపం జరిగింది. పుట్టిన తేదీ మరియు సమయాన్ని తనిఖీ చేయండి.",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "ప్రస్తుత గ్రహబలం, జీవశక్తి & గోచార నిర్ణయం",
    gocharaSectionBadge: "శాస్త్రీయ గోచార నిర్ణయం",
    shaniTransitTitle: "శని గోచార స్థితి",
    guruBalaTitle: "గురుబల అనుగ్రహం",
    runningDashaTitle: "ప్రస్తుత మహాదశ - అంతర్దశ",
    turningPointVerdictTitle: "తక్షణ జీవిత నిర్ణయం:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "శాస్త్రీయ ఫలితం",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "మీ దివ్య అదృష్ట అంశాలు (ఉచిత బహుమతి)",
    luckyBlueprintBadge: "అదృష్ట రక్ష",
    luckyGemstoneLabel: "అదృష్ట రత్నం",
    luckyDayLabel: "శుభ వారం",
    luckyNumberLabel: "అదృష్ట సంఖ్య",
    luckyDirectionColorLabel: "శుభ దిశ & వర్ణం",
    ishtaDevataLabel: "ఇష్టదైవం:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "రాబోయే 5 సంవత్సరాల సువర్ణ కాలం & ముందస్తు దర్శనం (2026–2031)",
    fiveYearPreviewSubtitle: "సంవత్సరం 1 ఉచిత దర్శనం · సంవత్సరాలు 2-5 రహస్య ప్రశ్నలు",
    year1FreeBadge: "సంవత్సరం 1 ఉచితం",
    vitalityScoreLabel: "జీవశక్తి స్కోర్",
    turningPointSeasonLabel: "మలుపు తిప్పే ఋతువు:",
    goldenOpportunityLabel: "సువర్ణావకాశ కాలం:",
    cautionAlertLabel: "సంవత్సరం 1 హెచ్చరిక:",
    lockedYearsNotice: "🔒 తర్వాతి సంవత్సరాలు (సంవత్సరం 2 నుండి 5) - సంపూర్ణ జాతకంలో లభ్యం",
    yearNumLabel: "సంవత్సరం",

    // Dining Special Offer Card
    dinerSpecialBadge: "పండిట్ ప్యాలెట్ ప్రత్యేక అతిథి సదుపాయం",
    dinerSpecialDiscountNotice: "🍽️ డైనింగ్ టేబుల్ ప్రత్యేక సదుపాయం: పండిట్ ప్యాలెట్‌లో భోజనం చేస్తున్న ఈ సమయంలోనే సంపూర్ణ జాతక PDF డౌన్‌లోడ్ చేసుకోండి.",
    unlockFiveYearCtaBtn: "📥 సంపూర్ణ 5 సంవత్సరాల జాతకం & జన్మ కుండలి PDF డౌన్‌లోడ్ చేయండి",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 PhonePe తెరవబడుతోంది...",
    launchingPhonePeMsg: "PhonePe లో చెల్లింపు పూర్తి చేయండి...",
    launchingGPayTitle: "📲 Google Pay తెరవబడుతోంది...",
    launchingGPayMsg: "Google Pay లో చెల్లింపు పూర్తి చేయండి...",
    launchingPaytmTitle: "📲 Paytm తెరవబడుతోంది...",
    launchingPaytmMsg: "Paytm లో చెల్లింపు పూర్తి చేయండి...",

    // UTR verification & Download Center
    utrSectionTitle: "చెల్లింపు ధృవీకరణ (12 అంకెల UPI UTR ధృవీకరణ)",
    singleUseNotice: "గమనిక: భద్రతా నిబంధనల ప్రకారం, ప్రతి ఫైల్ ఒకసారి మాత్రమే డౌన్‌లోడ్ చేయబడుతుంది.",
    alreadyDownloadedAlert: "ఈ PDF ఇప్పటికే డౌన్‌లోడ్ చేయబడింది. ఒక్కో ఫైల్‌కు ఒకసారి మాత్రమే అనుమతించబడుతుంది.",
    allAlreadyDownloadedAlert: "అన్ని PDFలు ఇప్పటికే డౌన్‌లోడ్ చేయబడ్డాయి. తిరిగి డౌన్‌లోడ్ చేయడం నిరోధించబడింది.",
    generatingKundliPdfStage: "బగ్గోణ పంచాంగ జన్మ కుండలి PDF సిద్ధమవుతోంది...",
    generatingRemedyPdfStage: "శ్రీ గోకర్ణ దైవిక పరిహార నివేదిక సిద్ధమవుతోంది...",
    paymentVerifiedSuccess: "చెల్లింపు విజయవంతంగా ధృవీకరించబడింది!",
    calendarBonusBadge: "ప్రత్యేక ఉచిత బోనస్",
    calendarBonusFreeLabel: "100% ఉచిత బోనస్ లభ్యం",
    calendarBonusTitle: "మీ PDF లోపల 15 రోజుల వ్యక్తిగత 'డైలీ దర్శన' గూగుల్ క్యాలెండర్ QR కోడ్ ఉచితం!",
    calendarBonusDesc: "మీ ఫోన్ క్యాలెండర్‌కు నేరుగా సింక్ అయ్యేలా రోజువారీ తారాబలం, శుభ ముహూర్తం, రాహు కాలం, గుళిక కాలం మరియు యమగండ కాలం వివరాలు అందుతాయి.",
    calendarBonusCashDeskUpsell: "పూర్తి 30 రోజుల వ్యక్తిగత క్యాలెండర్ ప్రత్యేకంగా కావాలా? క్యాష్ డెస్క్ వద్ద ₹300 చెల్లించి వెంటనే పొందండి.",
    calendarBonusBullet: "ఉచిత 15 రోజుల డైలీ దర్శన క్యాలెండర్ QR కోడ్ (ఫోన్ నేరుగా సింక్)"
  },
  ta: {
    topMantra: "॥ ஸ்ரீ கோகர்ணம் மகாபலேஸ்வர சுவாமி பிரசன்னம் ॥",
    defaultSanctuaryTitle: "பண்டிட் பேலட்",
    tableLabel: "மேஜை",
    langSelectHeader: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    langSelectSubtitle: "உங்கள் மொழியில் அந்தரங்க ரகசியம், பக்கோண ஜென்ம குண்டலி மற்றும் 5 ஆண்டு ஜாதகம் அறியுங்கள்",
    startReadingBtn: "தொடரவும் • இலவச அந்தரங்க ரகசியம் அறிக →",
    changeLangBtn: "← மொழி மாற்றுக",
    freeBannerBadge: "✨ உணவுக்கு முன் உங்கள் மனதின் ரகசியத்தை அறியுங்கள் • 100% இலவசம்",
    heroTitle: "அந்தரங்க ரகசியம்",
    heroSubtitle: "யாரிடமும் கூறாத எந்த ரகசியங்களையும் உள்ளக் குமுறல்களையும் நீங்கள் மௌனமாக சுமக்கிறீர்கள்? உங்கள் பிறந்த விவரங்களை அளித்து 1-கிளிக்கில் அறியுங்கள்!",
    formHeader: "உங்கள் பிறப்பு விவரங்கள்",
    freeTag: "100% இலவசம்",
    nameLabel: "உங்கள் முழுப் பெயர் *",
    namePlaceholder: "உதா: செந்தில் குமார்",
    dateLabel: "பிறந்த தேதி *",
    timeLabel: "பிறந்த நேரம் *",
    genderLabel: "பாலினம்",
    maleLabel: "ஆண்",
    femaleLabel: "பெண்",
    placeLabel: "பிறந்த இடம்",
    customSearchPlaceholder: "வேறு நகரம் அல்லது பின்கோட் தேடுக...",
    searchButton: "தேடுக",
    searchingButton: "தேடுகிறது...",
    revealSecretCta: "🔮 எனது அந்தரங்க ரகசியத்தை வெளிப்படுத்துங்கள் • 100% இலவசம்",
    calculatingCta: "ஜாதக ரகசிய ஆய்வு நடக்கிறது...",
    resultHeading: "அவர்களின் அந்தரங்க மௌன ரகசியம்",
    resultBadge: "॥ அந்தரங்க ரகசியம் · மறைமுக ஜாதக உண்மை ॥",
    authenticTruthBadge: "✓ 100% துல்லிய வேத ஜோதிட உண்மை",
    moonSignLabel: "சந்திர ராசி",
    starLabel: "ஜென்ம நட்சத்திரம்",
    lagnaLabel: "ஜென்ம லக்னம்",
    h8LordLabel: "எட்டாம் அதிபதி (ரகசிய பாவம்)",
    paragraph1Title: "🎭 1. வெளிப்படையான கம்பீரமும் யாரிடமும் கூறாத உள்ளக் குமுறலும்",
    paragraph2Title: "🌙 2. தனிமையின் மௌன வேதனையும் யாரும் அறியாத ரகசியமும்",
    specialOfferBadge: "ஹோட்டல் விருந்தினர் சிறப்பு சலுகை",
    specialOfferTitle: "தற்போதைய வாழ்க்கை நிலையும் அடுத்த 5 ஆண்டுகளுக்கான முழு மகா ஜாதகமும் (2026-2031)",
    specialOfferDesc: "மேலே கூறப்பட்ட உண்மை ஒரு சிறு முன்னோட்டம் மட்டுமே! தற்போது உங்கள் வாழ்வில் என்ன நடக்கிறது? அடுத்த 5 ஆண்டுகளில் (2026-2031) உங்கள் தொழில், பொருளாதார வளர்ச்சி, குடும்பம், ஆரோக்கியம் எப்படி இருக்கும்? பிரீமியம் ஜாதக PDF உங்கள் மொபைலிலேயே பெறுங்கள்.",
    featurePoints: [
      "தற்போதைய மகா திசை மற்றும் கோச்சார கிரக ஆய்வு",
      "அடுத்த 5 ஆண்டுகளின் ஆண்டுவாரியான (1 முதல் 5) துல்லிய பலன்கள்",
      "வேலை வாய்ப்பு, பதவி உயர்வு, தொழில் மற்றும் பண வரவு கணிப்புகள்",
      "குடும்ப அமைதி, திருமண யோகம் மற்றும் ஆரோக்கிய பாதுகாப்பு கவசம்",
      "ஸ்ரீ கோகர்ணம் சன்னிதானத்தின் சித்த பரிகாரங்கள், ஸ்தோத்திரங்கள் & ஆசிகள்"
    ],
    regularPriceLabel: "வழக்கமான கட்டணம்: ₹1,500",
    packageSelectTitle: "உங்கள் ஜாதக தொகுப்பைத் தேர்ந்தெடுக்கவும்",
    packageStandardTitle: "நிலையான வேத ஜாதக தொகுப்பு",
    packageStandardPrice: "₹350",
    packageStandardDesc: "5 ஆண்டு மகா ஜாதக PDF (2026-2031) + அதிகாரப்பூர்வ பக்கோண ஜென்ம குண்டலி PDF",
    packageRemedyTitle: "பிரீமியம் ஜாதகம் + புனித கோகர்ணம் பரிகாரம் (பரிந்துரைக்கப்பட்டது)",
    packageRemedyPrice: "₹450",
    packageRemedyDesc: "5 ஆண்டு PDF + பக்கோண ஜென்ம குண்டலி PDF + கோகர்ணம் பரிகாரம் & மந்திர சாதனை PDF (+₹100)",
    packageRemedyBadge: "அதிகம் பரிந்துரைக்கப்படுகிறது",
    payUnlockCta: "💳 கட்டணம் செலுத்தி PDF உடனடியாக பதிவிறக்கவும்",
    upiSectionTitle: "📱 உடனடி UPI கட்டணம் & PDF திறத்தல்",
    paymentInstructions: "PhonePe / GPay / Paytm பொத்தானை அழுத்தவும் அல்லது மேலே உள்ள QR குறியீட்டை ஸ்கேன் செய்யவும்.",
    phonePeBtn: "PhonePe மூலம் கட்டணம் செலுத்துக",
    gpayBtn: "Google Pay மூலம் செலுத்துக",
    paytmBtn: "Paytm / பிற UPI மூலம் செலுத்துக",
    copyUpiBtn: "நகலெடு",
    copiedUpiBtn: "✓ நகலெடுக்கப்பட்டது",
    instantUnlockTitle: "⚡ PhonePe-ல் கட்டணம் செலுத்திவிட்டீர்களா?",
    instantUnlockDesc: "12 இலக்க எண் தட்டச்சு செய்ய வேண்டிய அவசியமில்லை! கீழே கிளிக் செய்து உடனடியாக PDF பதிவிறக்கவும்.",
    instantUnlockBtn: "✓ செலுத்திவிட்டேன் • உடனடியாக PDF பெறுக",
    manualUtrToggleText: "அல்லது 12 இலக்க UTR எண்ணை உள்ளிடவும் (விருப்பத்தேர்வு)",
    utrLabel: "கட்டணம் செலுத்திய பிறகு PhonePe / GPay ரசீதில் உள்ள 12 இலக்க UTR எண்ணை உள்ளிடவும்:",
    utrPlaceholder: "உதா: 432109876543 (12 இலக்கங்கள்)",
    verifyUtrBtn: "சரிபார்த்து PDF பெறுக",
    verifyingUtrBtn: "சரிபார்க்கப்படுகிறது...",
    verifiedUtrBtn: "✓ கட்டணம் உறுதியானது",
    pdfReadyHeader: "🎉 உங்கள் அதிகாரப்பூர்வ ஜாதக PDFகள் தயாராகிவிட்டன!",
    downloadFiveYearPdfBtn: "📥 5 ஆண்டு மகா ஜாதக பலன் PDF",
    downloadKundliPdfBtn: "📜 பக்கோண பஞ்சாங்க ஜென்ம குண்டலி PDF",
    downloadRemedyPdfBtn: "🪔 கோகர்ணம் பரிகார & மந்திர சாதனை PDF",
    downloadAllPdfsBtn: "📦 அனைத்து PDFகளையும் ஒன்றாக பதிவிறக்குக",
    downloadedBtn: "✓ பதிவிறக்கம் செய்யப்பட்டது",
    downloadAllCompletedBtn: "✓ அனைத்து PDFகளும் பதிவிறக்கம் செய்யப்பட்டன",
    viewPdfBtn: "👁️ PDF பார்க்க",
    iphoneSafariTip: "iPhone Safari பயனர்கள்: மேலே கிளிக் செய்தால் PDF திறக்கும். கீழே உள்ள Share குறியீட்டை அழுத்தி 'Save to Files' அல்லது 'Books' இல் சேமிக்கலாம்.",
    unpaidWarning: "கட்டண சரிபார்ப்பு தேவை. அதிகாரப்பூர்வ PDF பதிவிறக்க கட்டணத்தை முடிக்கவும்.",
    paymentRequiredLock: "🔒 ₹{amount} கட்டணத்திற்குப் பின் பதிவிறக்கம் கிடைக்கும்",
    lockedPdfNotice: "அறிவிப்பு: ₹{amount} கட்டணம் தரவுத்தளத்தில் சரிபார்க்கப்பட்ட பின்னரே PDF பதிவிறக்க பொத்தான்கள் செயல்படும். இலவச பதிவிறக்கம் கிடையாது.",
    lockedPdfBtn: "🔒 ₹{amount} கட்டணம் நிலுவையில் உள்ளது",
    footerSanctum: "॥ ஸ்ரீ க்ஷேத்ர கோகர்ணம் மகாபலேஸ்வர சன்னிதானம் · பக்கவணா ஜோதிடம் ॥",
    footerContact: `உதவி அல்லது பூஜை சங்கல்பத்திற்கு தொடர்பு கொள்ளவும்: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிடவும்.",
    cityNotFoundError: "ஊர் கிடைக்கவில்லை. அருகிலுள்ள நகரம் அல்லது பின்கோட் உள்ளிடவும்.",
    calcError: "ஜாதகக் கணிப்பில் பிழை ஏற்பட்டுள்ளது. பிறந்த தேதி மற்றும் நேரத்தை சரிபார்க்கவும்.",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "தற்போதைய கிரகபலம், ஆற்றல் நிலை & கோச்சார முடிவு",
    gocharaSectionBadge: "சாஸ்திர கோச்சார முடிவு",
    shaniTransitTitle: "சனி கோச்சார நிலை",
    guruBalaTitle: "குருபல அனுக்கிரகம்",
    runningDashaTitle: "தற்போதைய மகாதிசை - புக்தி",
    turningPointVerdictTitle: "உடனடி வாழ்க்கை முடிவு:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "சாஸ்திர பலன்",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "உங்கள் தெய்வீக அதிர்ஷ்ட அம்சங்கள் (இலவச பரிசு)",
    luckyBlueprintBadge: "அதிர்ஷ்ட கவசம்",
    luckyGemstoneLabel: "அதிர்ஷ்ட ரத்தினம்",
    luckyDayLabel: "சுப கிழமை",
    luckyNumberLabel: "அதிர்ஷ்ட எண்",
    luckyDirectionColorLabel: "சுப திசை & நிறம்",
    ishtaDevataLabel: "இஷ்ட தெய்வம்:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "அடுத்த 5 ஆண்டுகளின் பொற்காலம் & ரகசிய முன்னோட்டம் (2026–2031)",
    fiveYearPreviewSubtitle: "ஆண்டு 1 இலவச முன்னோட்டம் · ஆண்டுகள் 2-5 ரகசிய கேள்விகள்",
    year1FreeBadge: "ஆண்டு 1 இலவசம்",
    vitalityScoreLabel: "ஆற்றல் குறியீடு",
    turningPointSeasonLabel: "பெரும் திருப்புமுனை பருவம்:",
    goldenOpportunityLabel: "பொற்கால வாய்ப்பு காலம்:",
    cautionAlertLabel: "ஆண்டு 1 எச்சரிக்கை:",
    lockedYearsNotice: "🔒 அடுத்த ஆண்டுகள் (ஆண்டு 2 முதல் 5) - முழு ஜாதக தொகுப்பில் கிடைக்கும்",
    yearNumLabel: "ஆண்டு",

    // Dining Special Offer Card
    dinerSpecialBadge: "பண்டிட் பேலட் சிறப்பு விருந்தினர் சலுகை",
    dinerSpecialDiscountNotice: "🍽️ டைனிங் டேபிள் சிறப்பு வசதி: பண்டிட் பேலட்டில் உணவு உண்ணும் போதே உங்கள் முழு ஜாதக PDF-ஐ பதிவிறக்கலாம்.",
    unlockFiveYearCtaBtn: "📥 முழு 5 ஆண்டு ஜாதகம் & ஜென்ம குண்டலி PDF-ஐ பதிவிறக்கவும்",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 PhonePe திறக்கப்படுகிறது...",
    launchingPhonePeMsg: "PhonePe-ல் கட்டணத்தை முடிக்கவும்...",
    launchingGPayTitle: "📲 Google Pay திறக்கப்படுகிறது...",
    launchingGPayMsg: "Google Pay-ல் கட்டணத்தை முடிக்கவும்...",
    launchingPaytmTitle: "📲 Paytm திறக்கப்படுகிறது...",
    launchingPaytmMsg: "Paytm-ல் கட்டணத்தை முடிக்கவும்...",

    // UTR verification & Download Center
    utrSectionTitle: "கட்டண சரிபார்ப்பு (12 இலக்க UPI UTR சரிபார்ப்பு)",
    singleUseNotice: "குறிப்பு: பாதுகாப்பு விதிகளின்படி, ஒவ்வொரு கோப்பும் ஒரு முறை மட்டுமே பதிவிறக்க முடியும்.",
    alreadyDownloadedAlert: "இந்த PDF ஏற்கனவே பதிவிறக்கம் செய்யப்பட்டுவிட்டது. ஒரு கோப்பிற்கு ஒரு முறை மட்டுமே அனுமதி உண்டு.",
    allAlreadyDownloadedAlert: "அனைத்து PDFகளும் ஏற்கனவே பதிவிறக்கப்பட்டுவிட்டன. மீண்டும் பதிவிறக்குவது முடக்கப்பட்டுள்ளது.",
    generatingKundliPdfStage: "பக்கோணா பஞ்சாங்க ஜென்ம குண்டலி PDF தயாராகிறது...",
    generatingRemedyPdfStage: "ஸ்ரீ கோகர்ணம் பரிகார அறிக்கை தயாராகிறது...",
    paymentVerifiedSuccess: "கட்டணம் வெற்றிகரமாக சரிபார்க்கப்பட்டது!",
    calendarBonusBadge: "சிறப்பு இலவச போனஸ்",
    calendarBonusFreeLabel: "100% இலவச போனஸ் சேர்க்கப்பட்டுள்ளது",
    calendarBonusTitle: "உங்கள் PDF-ல் 15 நாட்கள் தனிப்பயனாக்கப்பட்ட 'தினசரி தரிசனம்' கூகுள் காலண்டர் QR குறியீடு இலவசம்!",
    calendarBonusDesc: "உங்கள் போன் காலண்டரில் நேரடியாக இணையும் தினசரி தாராபலம், சுப முகூர்த்தம், ராகு காலம், குளிகை காலம் மற்றும் எமகண்ட காலம் எச்சரிக்கைகள் கிடைக்கும்.",
    calendarBonusCashDeskUpsell: "முழு 30 நாட்கள் தனிப்பயனாக்கப்பட்ட காலண்டர் தனித்தனியாக வேண்டுமா? கேஷ் கவுண்டரில் ₹300 செலுத்தி உடனடியாகப் பெறுங்கள்.",
    calendarBonusBullet: "இலவச 15 நாட்கள் தினசரி தரிசனம் காலண்டர் QR குறியீடு (போன் நேரடி இணைப்பு)"
  },
  ml: {
    topMantra: "॥ ശ്രീ ഗോകർണം മഹാബലേശ്വര സ്വാമി പ്രസന്നം ॥",
    defaultSanctuaryTitle: "പണ്ഡിറ്റ് പാലറ്റ്",
    tableLabel: "മേശ",
    langSelectHeader: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    langSelectSubtitle: "നിങ്ങളുടെ ഭാഷയിൽ അന്തരംഗ രহസ്യം, ബഗ്ഗോണ ജന്മ കുണ്ഡലി, 5 വർഷത്തെ ഭാവിയും അറിയുക",
    startReadingBtn: "തുടരുക • സൗജന്യ അന്തരംഗ രഹസ്യം അറിയൂ →",
    changeLangBtn: "← ഭാഷ മാറ്റുക",
    freeBannerBadge: "✨ ഭക്ഷണത്തിന് മുൻപ് മനസ്സിന്റെ രഹസ്യങ്ങൾ അറിയൂ • 100% സൗജന്യം",
    heroTitle: "അന്തരംഗ രഹസ്യം",
    heroSubtitle: "ആരോടും പറയാതെ മനസ്സിൽ ഒതുക്കിവെച്ചിരിക്കുന്ന രഹസ്യങ്ങളും ഉള്ളിലെ വിങ്ങലുകളും എന്തെല്ലാമാണ്? ജനന വിവരങ്ങൾ നൽകി 1-ക്ലിക്കിൽ അറിയൂ!",
    formHeader: "നിങ്ങളുടെ ജനന വിവരങ്ങൾ",
    freeTag: "100% സൗജന്യം",
    nameLabel: "നിങ്ങളുടെ പൂർണ്ണ നാമം *",
    namePlaceholder: "ഉദാ: അനൂപ് മേനോൻ",
    dateLabel: "ജനന തീയതി *",
    timeLabel: "ജനന സമയം *",
    genderLabel: "ലിംഗം",
    maleLabel: "പുരുഷൻ",
    femaleLabel: "സ്ത്രീ",
    placeLabel: "ജനിച്ച സ്ഥലം",
    customSearchPlaceholder: "മറ്റ് നഗരമോ പിൻകോഡോ തിരയുക...",
    searchButton: "തിരയുക",
    searchingButton: "തിരയുന്നു...",
    revealSecretCta: "🔮 എന്റെ അന്തരംഗ രഹസ്യം അറിയൂ • 100% സൗജന്യം",
    calculatingCta: "അന്തരംഗ ജാതക വിശകലനം നടക്കുന്നു...",
    resultHeading: "അവരുടെ മനസ്സിന്റെ ഉള്ളറ രഹസ്യങ്ങൾ",
    resultBadge: "॥ അന്തരംഗ രഹസ്യം · നിഗൂഢ ജാതക സത്യം ॥",
    authenticTruthBadge: "✓ 100% കൃത്യമായ ജ്യോതിഷ സത്യം",
    moonSignLabel: "ചന്ദ്ര രാശി",
    starLabel: "ജന്മ നക്ഷത്രം",
    lagnaLabel: "ജന്മ ലഗ്നം",
    h8LordLabel: "8-ാം ഭാവധിപൻ (രഹസ്യ ഭാവം)",
    paragraph1Title: "🎭 1. ബാഹ്യമായ മുഖംമൂടിയും ആരോടും പറയാത്ത ഉള്ളിലെ വിങ്ങലുകളും",
    paragraph2Title: "🌙 2. ഏകാന്തതയിലെ മൂക വേദനയും ആരോടും പങ്കുവെക്കാത്ത രഹസ്യവും",
    specialOfferBadge: "ഹോട്ടൽ അതിഥി പ്രത്യേക ഓഫർ",
    specialOfferTitle: "നിലവിലെ ജീവിതാവസ്ഥയും അടുത്ത 5 വർഷത്തെ സമ്പൂർണ്ണ മഹാ ജാതകവും (2026-2031)",
    specialOfferDesc: "മുകളിൽ നൽകിയ അന്തരംഗ രഹസ്യം ഒരു ചെറിയ സൂചന മാത്രമാണ്! ഇപ്പോൾ നിങ്ങളുടെ ജീവിതത്തിൽ എന്താണ് സംഭവിക്കുന്നത്? അടുത്ത 5 വർഷങ്ങളിൽ (2026-2031) കരിയർ, സാമ്പത്തിക വളർച്ച, കുടുംബം, ആരോഗ്യം എന്നിവ എങ്ങനെയായിരിക്കും? പ്രീമിയം ജാതക PDF നിങ്ങളുടെ മൊബൈലിൽ നേടൂ.",
    featurePoints: [
      "നിലവിലെ ദശാ-അപഹാരങ്ങളും ഗ്രഹഗോചര വിശകലനവും",
      "അടുത്ത 5 വർഷത്തെ ഓരോ വർഷത്തേയും സമഗ്ര ഫലങ്ങൾ",
      "തൊഴിൽ, സ്ഥാനക്കയറ്റം, ബിസിനസ്സ്, ധനാഗമ സാധ്യതകൾ",
      "കുടുംബ സമാധാനം, വിവാഹ യോഗം, ആരോഗ്യ രക്ഷാ കവചം",
      "ശ്രീ ഗോകർണം സന്നിധാനത്തിലെ സിദ്ധ പരിഹാരങ്ങൾ, സ്തോത്രങ്ങൾ & അനുഗ്രഹം"
    ],
    regularPriceLabel: "സാധാരണ ഫീസ്: ₹1,500",
    packageSelectTitle: "നിങ്ങളുടെ ജാതക പാക്കേജ് തിരഞ്ഞെടുക്കുക",
    packageStandardTitle: "സ്റ്റാൻഡേർഡ് വേദ ജാതക പാക്കേജ്",
    packageStandardPrice: "₹350",
    packageStandardDesc: "5 വർഷത്തെ മഹാ ജാതക PDF (2026-2031) + ബഗ്ഗോണ ജന്മ കുണ്ഡലി PDF",
    packageRemedyTitle: "പ്രീമിയം ജാതകം + ഗോകർണം ദിവ്യ പരിഹാരം (ശുപാർശ ചെയ്യുന്നത്)",
    packageRemedyPrice: "₹450",
    packageRemedyDesc: "5 വർഷത്തെ PDF + ബഗ്ഗോണ ജന്മ കുണ്ഡലി PDF + ഗോകർണം ദിവ്യ പരിഹാരങ്ങളും മന്ത്ര സാധന റിപ്പോർട്ടും PDF (+₹100)",
    packageRemedyBadge: "ഏറ്റവും അനുയോജ്യം",
    payUnlockCta: "💳 പണം നൽകി PDF അൺലോക്ക് ചെയ്യുക",
    upiSectionTitle: "📱 ത്വരിത UPI പേയ്‌മെന്റും PDF അൺലോക്കും",
    paymentInstructions: "PhonePe / GPay / Paytm ബട്ടൺ ക്ലിക്ക് ചെയ്യുക അല്ലെങ്കിൽ മുകളിലെ QR കോഡ് സ്കാൻ ചെയ്യുക.",
    phonePeBtn: "PhonePe വഴി നൽകുക",
    gpayBtn: "Google Pay വഴി നൽകുക",
    paytmBtn: "Paytm / മറ്റ് UPI വഴി നൽകുക",
    copyUpiBtn: "കോപ്പി ചെയ്യുക",
    copiedUpiBtn: "✓ കോപ്പി ചെയ്തു",
    instantUnlockTitle: "⚡ PhonePe-ൽ പേയ്‌മെന്റ് പൂർത്തിയായി കഴിഞ്ഞോ?",
    instantUnlockDesc: "12 അക്ക നമ്പർ ടൈപ്പ് ചെയ്യേണ്ട ആവശ്യമില്ല! ഉടൻ PDF ഡൗൺലോഡ് ചെയ്യാൻ താഴെ ക്ലിക്ക് ചെയ്യുക.",
    instantUnlockBtn: "✓ പണം നൽകി • ഉടൻ PDF നേടൂ",
    manualUtrToggleText: "അല്ലെങ്കിൽ 12 അക്ക UTR നമ്പർ നൽകുക (ഐച്ഛികം)",
    utrLabel: "പണം നൽകിയ ശേഷം PhonePe / GPay രസീതിലുള്ള 12 അക്ക UTR നമ്പർ ഇവിടെ നൽകുക:",
    utrPlaceholder: "ഉദാ: 432109876543 (12 അക്കങ്ങൾ)",
    verifyUtrBtn: "സ്ഥിരീകരിച്ച് PDF നേടൂ",
    verifyingUtrBtn: "പരിശോധിക്കുന്നു...",
    verifiedUtrBtn: "✓ പേയ്‌മെന്റ് ഉറപ്പിച്ചു",
    pdfReadyHeader: "🎉 നിങ്ങളുടെ ഔദ്യോഗിക ജാതക PDFകൾ തയ്യാറായിരിക്കുന്നു!",
    downloadFiveYearPdfBtn: "📥 5 വർഷത്തെ മഹാ ജാതക ഭാവിയവസ്ഥ PDF",
    downloadKundliPdfBtn: "📜 ബഗ്ഗോണ പഞ്ചാംഗ ജന്മ കുണ്ഡലി PDF",
    downloadRemedyPdfBtn: "🪔 ഗോകർണം ദിവ്യ പരിഹാര റിപ്പോർട്ട് PDF",
    downloadAllPdfsBtn: "📦 എല്ലാ PDFകളും ഒരുമിച്ച് ഡൗൺലോഡ് ചെയ്യുക",
    downloadedBtn: "✓ ഡൗൺലോഡ് ചെയ്തു",
    downloadAllCompletedBtn: "✓ എല്ലാ PDFകളും ഡൗൺലോഡ് ചെയ്തു",
    viewPdfBtn: "👁️ PDF കാണുക",
    iphoneSafariTip: "iPhone Safari ഉപയോക്താക്കൾ: മുകളിൽ ക്ലിക്ക് ചെയ്താൽ PDF തുറക്കും. താഴെയുള്ള Share ചിഹ്നം അമർത്തി 'Save to Files' അല്ലെങ്കിൽ 'Books'-ലേക്ക് സേവ് ചെയ്യാം.",
    unpaidWarning: "പേയ്‌മെന്റ് സ്ഥിരീകരണം ആവശ്യമാണ്. ഔദ്യോഗിക PDF ഡൗൺലോഡ് ചെയ്യാൻ പേയ്‌മെന്റ് പൂർത്തിയാക്കുക.",
    paymentRequiredLock: "🔒 ₹{amount} പേയ്‌മെന്റിന് ശേഷം ഡൗൺലോഡ് ലഭ്യമാകും",
    lockedPdfNotice: "ശ്രദ്ധിക്കുക: ഡാറ്റാബേസിൽ ₹{amount} പേയ്‌മെന്റ് സ്ഥിരീകരിച്ചതിനു ശേഷം മാത്രമേ PDF ഡൗൺലോഡ് ബട്ടണുകൾ സജീവമാകൂ. സൗജന്യ ഡൗൺലോഡ് ലഭ്യമല്ല.",
    lockedPdfBtn: "🔒 ₹{amount} പേയ്‌മെന്റ് ബാക്കിയാണ്",
    footerSanctum: "॥ ശ്രീ ഗോകർണം മഹാബലേശ്വര സന്നിധാനം · ബഗ്ഗോണ പഞ്ചാംഗ ജ്യോതിഷം ॥",
    footerContact: `സഹായത്തിനോ പൂജാ സങ്കല്പത്തിനോ ബന്ധപ്പെടുക: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "ദയവായി നിങ്ങളുടെ പൂർണ്ണ നാമം നൽകുക.",
    cityNotFoundError: "സ്ഥലം കണ്ടെത്താനായില്ല. അടുത്തുള്ള പട്ടണമോ പിൻകോഡോ നൽകുക.",
    calcError: "ജാതക കണക്കുകൂട്ടലിൽ പിശക് സംഭവിച്ചു. ജനന തീയതിയും സമയവും പരിശോധിക്കുക.",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "നിലവിലെ ഗ്രഹബലം, ഊർജ്ജ നില & ഗോചാര നിർണ്ണയം",
    gocharaSectionBadge: "ശാസ്തീയ ഗോചാര നിർണ്ണയം",
    shaniTransitTitle: "ശനി ഗോചാര സ്ഥിതി",
    guruBalaTitle: "ഗുരുബല അനുഗ്രഹം",
    runningDashaTitle: "നിലവിലെ മഹാദശ - അപഹാരം",
    turningPointVerdictTitle: "തത്സമയ ജീവിത നിർണ്ണയം:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "ശാസ്തീയ ഫലം",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "നിങ്ങളുടെ ഭാഗ്യ ഘടകങ്ങൾ (സൗജന്യ ഉപഹാരം)",
    luckyBlueprintBadge: "ഭാഗ്യ കവചം",
    luckyGemstoneLabel: "ഭാഗ്യ രത്നം",
    luckyDayLabel: "ശുഭ ദിനം",
    luckyNumberLabel: "ഭാഗ്യ നമ്പർ",
    luckyDirectionColorLabel: "ശുഭ ദിശ & നിറം",
    ishtaDevataLabel: "ഇഷ്ടദേവത:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "അടുത്ത 5 വർഷത്തെ സുവർണ്ണ കാലവും രഹസ്യ മുൻനോട്ടവും (2026–2031)",
    fiveYearPreviewSubtitle: "വർഷം 1 സൗജന്യ മുൻനോട്ടം · വർഷങ്ങൾ 2-5 രഹസ്യ ചോദ്യങ്ങൾ",
    year1FreeBadge: "വർഷം 1 സൗജന്യം",
    vitalityScoreLabel: "ഊർജ്ജ സ്കോർ",
    turningPointSeasonLabel: "വഴിത്തിരിവാകുന്ന ഋതു:",
    goldenOpportunityLabel: "സുവർണ്ണാവസര കാലം:",
    cautionAlertLabel: "വർഷം 1 ജാഗ്രതാ നിർദ്ദേശം:",
    lockedYearsNotice: "🔒 തുടർന്നുള്ള വർഷങ്ങൾ (വർഷം 2 മുതൽ 5) - സമ്പൂർണ്ണ ജാതകത്തിൽ ലഭ്യമാണ്",
    yearNumLabel: "വർഷം",

    // Dining Special Offer Card
    dinerSpecialBadge: "പണ്ഡിറ്റ് പാലറ്റ് പ്രത്യേക അതിഥി ആനുകൂല്യം",
    dinerSpecialDiscountNotice: "🍽️ ഡൈനിംഗ് ടേബിൾ പ്രത്യേക സൗകര്യം: പണ്ഡിറ്റ് പാലറ്റിൽ ഭക്ഷണം കഴിക്കുമ്പോൾ തന്നെ പൂർണ്ണ ജാതക PDF ഡൗൺലോഡ് ചെയ്യൂ.",
    unlockFiveYearCtaBtn: "📥 5 വർഷത്തെ സമ്പൂർണ്ണ ജാതകവും ജന്മ കുണ്ഡലി PDF-ഉം ഡൗൺലോഡ് ചെയ്യൂ",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 PhonePe തുറക്കുന്നു...",
    launchingPhonePeMsg: "PhonePe-ൽ പേയ്‌മെന്റ് പൂർത്തിയാക്കൂ...",
    launchingGPayTitle: "📲 Google Pay തുറക്കുന്നു...",
    launchingGPayMsg: "Google Pay-ൽ പേയ്‌മെന്റ് പൂർത്തിയാക്കൂ...",
    launchingPaytmTitle: "📲 Paytm തുറക്കുന്നു...",
    launchingPaytmMsg: "Paytm-ൽ പേയ്‌മെന്റ് പൂർത്തിയാക്കൂ...",

    // UTR verification & Download Center
    utrSectionTitle: "പേയ്‌മെന്റ് സ്ഥിരീകരണം (12 അക്ക UPI UTR സ്ഥിരീകരണം)",
    singleUseNotice: "ശ്രദ്ധിക്കുക: സുരക്ഷാ നിയമങ്ങൾ അനുസരിച്ച് ഓരോ ഫയലും ഒരു തവണ മാത്രമേ ഡൗൺലോഡ് ചെയ്യാൻ സാധിക്കൂ.",
    alreadyDownloadedAlert: "ഈ PDF ഇതിനകം ഡൗൺലോഡ് ചെയ്തിട്ടുണ്ട്. ഓരോ ഫയലിനും ഒരു തവണ മാത്രമേ അനുവാദമുള്ളൂ.",
    allAlreadyDownloadedAlert: "എല്ലാ PDFകളും ഇതിനകം ഡൗൺലോഡ് ചെയ്തു കഴിഞ്ഞു. വീണ്ടും ഡൗൺലോഡ് ചെയ്യുന്നത് തടഞ്ഞിരിക്കുന്നു.",
    generatingKundliPdfStage: "ബഗ്ഗോണ പഞ്ചാംഗ ജന്മ കുണ്ഡലി PDF തയ്യാറാകുന്നു...",
    generatingRemedyPdfStage: "ശ്രീ ഗോകർണം ദിവ്യ പരിഹാര റിപ്പോർട്ട് തയ്യാറാകുന്നു...",
    paymentVerifiedSuccess: "പേയ്‌മെന്റ് വിജയകരമായി സ്ഥിരീകരിച്ചു!",
    calendarBonusBadge: "പ്രത്യേക സൗജന്യ ബോണസ്",
    calendarBonusFreeLabel: "100% സൗജന്യ ബോണസ് ലഭ്യമാണ്",
    calendarBonusTitle: "നിങ്ങളുടെ PDF-ൽ 15 ദിവസത്തെ വ്യക്തിഗത 'ദൈനംദിന ദർശന' ഗൂഗിൾ കലണ്ടർ QR കോഡ് സൗജന്യം!",
    calendarBonusDesc: "നിങ്ങളുടെ ഫോൺ കലണ്ടറിലേക്ക് നേരിട്ട് സമന്വയിപ്പിക്കുന്ന തരത്തിൽ പ്രതിദിന താരാബലം, ശുഭ മുഹൂർത്തം, രാഹു കാലം, ഗുളിക കാലം, യമഗണ്ഡ കാലം അലർട്ടുകൾ ലഭിക്കും.",
    calendarBonusCashDeskUpsell: "പൂർണ്ണമായ 30 ദിവസത്തെ വ്യക്തിഗത കലണ്ടർ പ്രത്യേകം വേണമെന്നുണ്ടോ? ക്യാഷ് ഡെസ്കിൽ ₹300 നൽകി ഉടൻ നേടൂ.",
    calendarBonusBullet: "സൗജന്യ 15 ദിവസത്തെ ദൈനംദിന ദർശന കലണ്ടർ QR കോഡ് (ഫോൺ നേരിട്ടുള്ള സിങ്ക്)"
  },
  mr: {
    topMantra: "॥ श्री गोकर्ण महाबळेश्वर स्वामी प्रसन्न ॥",
    defaultSanctuaryTitle: "पंडित पॅलेट",
    tableLabel: "टेबल",
    langSelectHeader: "आपली भाषा निवडा",
    langSelectSubtitle: "आपल्या भाषेत अंतर्मनातील सत्य, बग्गोण जन्म पत्रिका व ५-वर्षांचे भविष्य जाणून घ्या",
    startReadingBtn: "पुढे जा • मोफत अंतर्मनातील सत्य उलगडा →",
    changeLangBtn: "← भाषा बदला",
    freeBannerBadge: "✨ जेवणापूर्वी आपल्या अंतर्मनातील गूढ सत्य जाणून घ्या • १००% मोफत",
    heroTitle: "अंतर्मनातील गूढ सत्य",
    heroSubtitle: "कोणालाही न सांगता आपण मनात दडवून ठेवलेले गूढ सत्य आणि आंतरिक द्वंद्व काय आहे? आपले जन्म तपशील देऊन एका क्लिकवर जाणून घ्या!",
    formHeader: "आपले जन्म तपशील",
    freeTag: "१००% मोफत",
    nameLabel: "आपले पूर्ण नाव *",
    namePlaceholder: "उदा: अमित कुलकर्णी",
    dateLabel: "जन्म तारीख *",
    timeLabel: "जन्म वेळ *",
    genderLabel: "लिंग",
    maleLabel: "पुरुष",
    femaleLabel: "स्त्री",
    placeLabel: "जन्म गाव / शहर",
    customSearchPlaceholder: "इतर शहर किंवा पिनकोड शोधा...",
    searchButton: "शोधा",
    searchingButton: "शोधत आहे...",
    revealSecretCta: "🔮 माझ्या अंतर्मनातील गूढ सत्य उलगडा • १००% मोफत",
    calculatingCta: "जन्मपत्रिकेचे गूढ विश्लेषण होत आहे...",
    resultHeading: "यांच्या अंतर्मनातील गुप्त सत्य",
    resultBadge: "॥ अंतर्मनातील सत्य · गूढ जन्मपत्रिका रहस्य ॥",
    authenticTruthBadge: "✓ १००% अचूक वैदिक ज्योतिष सत्य",
    moonSignLabel: "चंद्र रास",
    starLabel: "जन्म नक्षत्र",
    lagnaLabel: "जन्म लग्न",
    h8LordLabel: "अष्टमेश (गूढ स्थान)",
    paragraph1Title: "🎭 1. बाह्य मुखवटा आणि कोणालाही न सांगता येणारे आंतरिक द्वंद्व",
    paragraph2Title: "🌙 2. एकांतातील मूक वेदना आणि कोणालाही न ठाऊक असणारे रहस्य",
    specialOfferBadge: "हॉटेल अतिथी विशेष सवलत",
    specialOfferTitle: "सध्याची जीवनस्थिती आणि पुढील ५ वर्षांची संपूर्ण महा पत्रिका (२०२६-२०३१)",
    specialOfferDesc: "वरील अंतर्मनातील सत्य ही केवळ एक छोटीशी झलक आहे! सध्या आपल्या जीवनात काय घडत आहे? पुढील ५ वर्षांत (२०२६-२०३१) आपली कारकीर्द, आर्थिक प्रगती, कुटुंब आणि आरोग्य कसे असेल? संपूर्ण प्रीमियम महा पत्रिका PDF आपल्या मोबाईल/iPhone वर मिळवा.",
    featurePoints: [
      "सध्याची महादशा आणि गोचर ग्रहांचे सखोल विश्लेषण",
      "पुढील ५ वर्षांचे वर्षनिहाय (१ ते ५) सविस्तर भविष्य",
      "नोकरी, पदोन्नती, व्यवसाय आणि आर्थिक वृद्धीचा वेध",
      "कौटुंबिक सुख, विवाह योग आणि आरोग्य संरक्षण कवच",
      "श्री क्षेत्र गोकर्ण सन्निधानाचे सिद्ध उपाय, वैदिक स्तोत्रे आणि आशीर्वाद"
    ],
    regularPriceLabel: "नियमित शुल्क: ₹१,५००",
    packageSelectTitle: "आपले जन्मपत्रिका पॅकेज निवडा",
    packageStandardTitle: "प्रमाणित वैदिक महा पत्रिका पॅकेज",
    packageStandardPrice: "₹३५०",
    packageStandardDesc: "५-वर्षांची महा पत्रिका PDF (२०२६-२०३१) + अधिकृत बग्गोण जन्म पत्रिका PDF",
    packageRemedyTitle: "प्रीमियम महा पत्रिका + गोकर्ण सिद्ध उपाय (शिफारस केलेले)",
    packageRemedyPrice: "₹४५०",
    packageRemedyDesc: "५-वर्षांची PDF + बग्गोण जन्म पत्रिका PDF + गोकर्ण सिद्ध उपाय व मंत्र साधना अहवाल PDF (+₹१००)",
    packageRemedyBadge: "अत्यंत शिफारस केलेले",
    payUnlockCta: "💳 पेमेंट करून त्वरित PDF अनलॉक करा",
    upiSectionTitle: "📱 झटपट UPI पेमेंट आणि PDF अनलॉक",
    paymentInstructions: "PhonePe / GPay / Paytm बटण दाबा किंवा वरील QR कोड स्कॅन करा.",
    phonePeBtn: "PhonePe द्वारे भरा",
    gpayBtn: "Google Pay द्वारे भरा",
    paytmBtn: "Paytm / इतर UPI द्वारे भरा",
    copyUpiBtn: "कॉपी करा",
    copiedUpiBtn: "✓ कॉपी झाले",
    instantUnlockTitle: "⚡ PhonePe वर पेमेंट पूर्ण झाले का?",
    instantUnlockDesc: "१२-अंकी नंबर टाईप करण्याची गरज नाही! खाली क्लिक करून त्वरित PDF डाउनलोड करा.",
    instantUnlockBtn: "✓ पेमेंट केले • त्वरित PDF डाउनलोड करा",
    manualUtrToggleText: "किंवा १२-अंकी UTR संदर्भ क्रमांक स्वतः टाका (पर्यायी)",
    utrLabel: "पेमेंट केल्यानंतर PhonePe / GPay पावतीवरील १२-अंकी UTR / संदर्भ क्रमांक येथे टाका:",
    utrPlaceholder: "उदा: 432109876543 (१२ अंक)",
    verifyUtrBtn: "पडताळणी करा आणि PDF मिळवा",
    verifyingUtrBtn: "पडताळणी चालू आहे...",
    verifiedUtrBtn: "✓ पेमेंट यशस्वी झाले",
    pdfReadyHeader: "🎉 आपली अधिकृत जन्मपत्रिका PDF डाउनलोडसाठी तयार आहेत!",
    downloadFiveYearPdfBtn: "📥 ५-वर्षांची महा पत्रिका भविष्यफल PDF",
    downloadKundliPdfBtn: "📜 बग्गोण पंचांग जन्म पत्रिका PDF",
    downloadRemedyPdfBtn: "🪔 गोकर्ण सिद्ध उपाय व मंत्र साधना PDF",
    downloadAllPdfsBtn: "📦 सर्व PDF एकत्रित डाउनलोड करा",
    downloadedBtn: "✓ डाउनलोड झाले",
    downloadAllCompletedBtn: "✓ सर्व PDF डाउनलोड झाले",
    viewPdfBtn: "👁️ PDF पहा",
    iphoneSafariTip: "iPhone Safari वापरकर्ते: वरील बटण दाबताच PDF उघडेल. खालील Share चिन्हावर टॅप करून 'Save to Files' किंवा 'Books' मध्ये सेव्ह करू शकता.",
    unpaidWarning: "पेमेंट पडताळणी आवश्यक आहे. अधिकृत PDF डाउनलोड करण्यासाठी कृपया पेमेंट पूर्ण करा.",
    paymentRequiredLock: "🔒 ₹{amount} पेमेंट्सनंतर डाउनलोड उपलब्ध होईल",
    lockedPdfNotice: "सूचना: डेटाबेसमध्ये ₹{amount} पेमेंट पडताळणी पूर्ण झाल्यानंतरच PDF डाउनलोड बटणे सक्रिय होतील. कोणतेही मोफत डाउनलोड उपलब्ध नाही.",
    lockedPdfBtn: "🔒 ₹{amount} पेमेंट बाकी आहे",
    footerSanctum: "॥ श्री क्षेत्र गोकर्ण महाबळेश्वर सन्निधान · बग्गोण पंचांग ज्योतिष ॥",
    footerContact: `मदत किंवा पूजा संकल्पासाठी संपर्क साधा: ${PRIEST_NAME} (${PRIEST_PHONE})`,
    nameRequiredError: "कृपया आपले पूर्ण नाव प्रविष्ट करा.",
    cityNotFoundError: "ठिकाण सापडले नाही. कृपया जवळचे शहर किंवा पिनकोड प्रविष्ट करा.",
    calcError: "पत्रिका गणनेत त्रुटी आली. कृपया जन्म तारीख व वेळ तपासा.",

    // Gochara & Transit Ribbon
    gocharaSectionTitle: "सध्याचे ग्रहबल, जीवन ऊर्जा व गोचर निर्णय",
    gocharaSectionBadge: "शास्त्रीय गोचर निर्णय",
    shaniTransitTitle: "शनी गोचर स्थिती",
    guruBalaTitle: "गुरुबल कृपा",
    runningDashaTitle: "सध्याची महादशा - अंतर्दशा",
    turningPointVerdictTitle: "तात्काळ जीवन निर्णय:",

    // Moorthy Nirnaya Badge
    moorthyClassicalBadge: "शास्त्रीय फळ",

    // Free Lucky Blueprint
    luckyBlueprintTitle: "आपले दैवी भाग्यशाली घटक (विनामूल्य भेट)",
    luckyBlueprintBadge: "भाग्य कवच",
    luckyGemstoneLabel: "भाग्यशाली रत्न",
    luckyDayLabel: "शुभ वार",
    luckyNumberLabel: "भाग्यशाली अंक",
    luckyDirectionColorLabel: "शुभ दिशा व रंग",
    ishtaDevataLabel: "इष्टदेवता:",

    // 5-Year Horizon Preview
    fiveYearPreviewTitle: "पुढील ५ वर्षांचा सुवर्ण काळ व पूर्वदर्शन (२०२६-२०३१)",
    fiveYearPreviewSubtitle: "वर्ष १ विनामूल्य पूर्वदर्शन · वर्ष २-५ गूढ प्रश्न",
    year1FreeBadge: "वर्ष १ विनामूल्य",
    vitalityScoreLabel: "जीवन ऊर्जा निर्देशांक",
    turningPointSeasonLabel: "मोठा टप्पा देणारा ऋतू:",
    goldenOpportunityLabel: "सुवर्णसंधी काळ:",
    cautionAlertLabel: "वर्ष १ चा सावधानतेचा इशारा:",
    lockedYearsNotice: "🔒 पुढील वर्षे (वर्ष २ ते ५) - संपूर्ण महा पत्रिकेत उपलब्ध",
    yearNumLabel: "वर्ष",

    // Dining Special Offer Card
    dinerSpecialBadge: "पंडित पॅलेट विशेष पाहुणे सवलत",
    dinerSpecialDiscountNotice: "🍽️ डायनिंग टेबल विशेष सुविधा: पंडित पॅलेटमध्ये जेवणाचा आनंद घेत असतानाच संपूर्ण महा पत्रिका PDF डाउनलोड करा.",
    unlockFiveYearCtaBtn: "📥 संपूर्ण ५-वर्षांची महा पत्रिका व जन्म पत्रिका PDF डाउनलोड करा",

    // Payment App Launch Titles & Messages
    launchingPhonePeTitle: "📲 PhonePe उघडत आहे...",
    launchingPhonePeMsg: "PhonePe मध्ये पेमेंट पूर्ण करा...",
    launchingGPayTitle: "📲 Google Pay उघडत आहे...",
    launchingGPayMsg: "Google Pay मध्ये पेमेंट पूर्ण करा...",
    launchingPaytmTitle: "📲 Paytm उघडत आहे...",
    launchingPaytmMsg: "Paytm मध्ये पेमेंट पूर्ण करा...",

    // UTR verification & Download Center
    utrSectionTitle: "पेमेंट पडताळणी (१२-अंकी UPI UTR पडताळणी)",
    singleUseNotice: "सूचना: सुरक्षा नियमांनुसार प्रत्येक फाईल केवळ एकदाच डाउनलोड करता येईल.",
    alreadyDownloadedAlert: "ही PDF आधीच डाउनलोड झाली आहे. प्रत्येक फाईलसाठी फक्त एकदाच डाउनलोडची अनुमती आहे.",
    allAlreadyDownloadedAlert: "सर्व PDF आधीच डाउनलोड झाल्या आहेत. पुन्हा डाउनलोड करणे प्रतिबंधित आहे.",
    generatingKundliPdfStage: "बग्गोण पंचांग जन्म पत्रिका PDF तयार होत आहे...",
    generatingRemedyPdfStage: "श्री क्षेत्र गोकर्ण सिद्ध उपाय अहवाल तयार होत आहे...",
    paymentVerifiedSuccess: "पेमेंट यशस्वीरीत्या पडताळले गेले!",
    calendarBonusBadge: "विशेष मोफत बोनस",
    calendarBonusFreeLabel: "१००% मोफत बोनस समाविष्ट",
    calendarBonusTitle: "आपल्या PDF मध्ये १५ दिवसांचा वैयक्तिक 'दैनिक दर्शन' गुगल कॅलेंडर QR कोड मोफत!",
    calendarBonusDesc: "आपल्या मोबाईल कॅलेंडरशी थेट सिंक होऊन रोज ताराबल, शुभ मुहूर्त, राहू काळ, गुलिक काळ व यमगंड काळ याचे अलर्ट मिळतील.",
    calendarBonusCashDeskUpsell: "संपूर्ण ३० दिवसांचे वैयक्तिक कॅलेंडर हवे असल्यास कॅश डेस्कवर ₹३०० देऊन लगेच मिळवा.",
    calendarBonusBullet: "मोफत १५ दिवसांचे दैनिक दर्शन कॅलेंडर QR कोड (मोबाईल थेट सिंक)"
  }
};

// 7-Language Progress Stage Strings
const PDF_STAGES: Record<AntarangaLang, { s1: string; s2: string; s3: string; done: string }> = {
  kn: {
    s1: "೧. ನಿಮ್ಮ ಜನ್ಮ ಲಗ್ನ, ಕುಂಡಲಿ ಹಾಗೂ ೫ ವರ್ಷಗಳ ಗ್ರಹ ಗೋಚಾರ ಸಿದ್ಧತೆ...",
    s2: "೨. ಪಂಚವರ್ಷ ಮಹಾ ದಶಾ, ರಾಜಯೋಗ ಹಾಗೂ ದೈವಿಕ ಪರಿಹಾರಗಳ ಗಣನೆ...",
    s3: "೩. ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಸನ್ನಿಧಾನದ ಮಹಾ ಆಶೀರ್ವಾದ ಸಂಕಲ್ಪ...",
    done: "✓ ಪ್ರೀಮಿಯಂ PDF ಗಳು ಯಶಸ್ವಿಯಾಗಿ ಸಿದ್ಧವಾಗಿವೆ!"
  },
  en: {
    s1: "1. Calculating Janma Lagna, Natal Kundali & 5-Year Transits...",
    s2: "2. Computing Vimshottari Mahadasha, Raja Yogas & Remedy Protocols...",
    s3: "3. Formulating Sacred Gokarna Kshetra Shanti Protocols...",
    done: "✓ Premium PDFs generated successfully!"
  },
  hi: {
    s1: "1. जन्म लग्न, जन्म कुंडली और 5-वर्षीय ग्रह गोचर की तैयारी...",
    s2: "2. पंचवर्षीय महादशा, राजयोग एवं दैविक उपायों की सूक्ष्म गणना...",
    s3: "3. श्री क्षेत्र गोकर्ण सन्निधान आशीर्वाद संकल्प...",
    done: "✓ प्रीमियम PDF सफलतापूर्वक तैयार हैं!"
  },
  te: {
    s1: "1. జన్మ లగ్నం, జన్మ కుండలి మరియు 5 సంవత్సరాల గ్రహ గోచార సన్నాహం...",
    s2: "2. పంచవర్ష మహాదశ, రాజయోగాలు మరియు దైవిక పరిహారాల గణన...",
    s3: "3. శ్రీ క్షేత్ర గోకర్ణ సన్నిధాన ఆశీర్వాద సంకల్పం...",
    done: "✓ ప్రీమియం PDFలు విజయవంతంగా సిద్ధమయ్యాయి!"
  },
  ta: {
    s1: "1. ஜென்ம லக்னம், குண்டலி மற்றும் 5 ஆண்டு கிரக கோச்சார தயாரிப்பு...",
    s2: "2. ஐந்தாண்டு மகா திசை, ராஜயோகம் மற்றும் பரிகார கணிப்புகள்...",
    s3: "3. ஸ்ரீ கோகர்ணம் சன்னிதான ஆசீர்வாத சங்கல்பம்...",
    done: "✓ பிரீமியம் PDFகள் வெற்றிகரமாக தயாராகிவிட்டன!"
  },
  ml: {
    s1: "1. ജന്മ ലഗ്നവും ജന്മ കുണ്ഡലിയും 5 വർഷത്തെ ഗ്രഹഗോചരവും...",
    s2: "2. പഞ്ചവത്സര മഹാദശാ കാലഘട്ടങ്ങളും രാജയോഗങ്ങളും പരിഹാരങ്ങളും...",
    s3: "3. ശ്രീ ഗോകർണം സന്നിധാന ദിവ്യ അനുഗ്രഹ സങ്കല്പം...",
    done: "✓ പ്രീമിയം PDFകൾ വിജയകരമായി തയ്യാറായി!"
  },
  mr: {
    s1: "१. जन्म लग्न, जन्म पत्रिका आणि ५-वर्षांचे ग्रह गोचर विश्लेषण...",
    s2: "२. पंचवार्षिक महादशा, राजयोग व सिद्ध उपायांची सूक्ष्म गणना...",
    s3: "३. श्री क्षेत्र गोकर्ण सन्निधान आशीर्वाद संकल्प...",
    done: "✓ प्रीमियम PDF यशस्वीरीत्या तयार झाल्या आहेत!"
  }
};

// ═════════════════════════════════════════════════════════════════════════
// 🌟 DYNAMIC ASTRONOMICAL VISUALS & ROTATING CELESTIAL SYMBOLS
// ═════════════════════════════════════════════════════════════════════════

/**
 * Majestic rotating golden Vedic Surya Mandala / Kalachakra emblem
 * with concentric rings, sun rays, and a pulsing sacred core.
 */
export const RotatingSuryaKalachakra: React.FC<{ size?: number; className?: string }> = ({ size = 52, className = "" }) => (
  <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`} style={{ width: size, height: size }}>
    {/* Outer rotating Surya Rays (Clockwise) */}
    <div className="absolute inset-0 animate-spin-slow">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(217,119,6,0.35)]">
        <circle cx="50" cy="50" r="46" fill="none" stroke="#D4AF37" strokeWidth="1.5" strokeDasharray="3 3" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d="M 50 2 L 53 14 L 47 14 Z" fill="#D97706" />
            <circle cx="50" cy="8" r="1.5" fill="#FBBF24" />
          </g>
        ))}
      </svg>
    </div>

    {/* Counter-rotating Inner Shatkona / Star Geometry */}
    <div className="absolute inset-2 animate-spin-reverse">
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <polygon points="50,18 78,66 22,66" fill="none" stroke="#B45309" strokeWidth="1.2" opacity="0.8" />
        <polygon points="50,78 78,30 22,30" fill="none" stroke="#B45309" strokeWidth="1.2" opacity="0.8" />
        <circle cx="50" cy="50" r="28" fill="none" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    </div>

    {/* Pulsing Sacred Golden Core */}
    <div className="relative w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center shadow-[0_0_12px_rgba(217,119,6,0.5)] border border-amber-200 animate-pulse-celestial">
      <span className="text-[12px] text-amber-950 font-black select-none leading-none">🕉️</span>
    </div>
  </div>
);

/**
 * Ambient background rotating mandalas providing living Vedic astrological atmosphere
 * without interfering with user interaction.
 */
export const AmbientRotatingMandalaWatermark: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
    {/* Top Right Ambient Mandala */}
    <div className="absolute -top-24 -right-24 sm:-top-32 sm:-right-32 w-80 h-80 sm:w-96 sm:h-96 opacity-[0.07] animate-spin-slow">
      <svg viewBox="0 0 200 200" className="w-full h-full text-amber-700">
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="100" cy="100" r="76" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="58" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="100" cy="100" r="40" fill="none" stroke="currentColor" strokeWidth="2" />
        {[0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300, 315, 330, 345].map((d) => (
          <line key={d} x1="100" y1="8" x2="100" y2="28" stroke="currentColor" strokeWidth="1.5" transform={`rotate(${d} 100 100)`} />
        ))}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => (
          <polygon key={d} points="100,24 106,44 94,44" fill="currentColor" transform={`rotate(${d} 100 100)`} />
        ))}
      </svg>
    </div>

    {/* Bottom Left Ambient Counter-Rotating Mandala */}
    <div className="absolute -bottom-24 -left-24 sm:-bottom-32 sm:-left-32 w-80 h-80 sm:w-96 sm:h-96 opacity-[0.06] animate-spin-reverse">
      <svg viewBox="0 0 200 200" className="w-full h-full text-amber-800">
        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 3" />
        <circle cx="100" cy="100" r="48" fill="none" stroke="currentColor" strokeWidth="2" />
        <polygon points="100,10 180,150 20,150" fill="none" stroke="currentColor" strokeWidth="2" />
        <polygon points="100,190 180,50 20,50" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </div>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════
// 🧠 COGNITIVE SALIENCE & PSYCHOLOGICAL CONVERSION HIGHLIGHTING
// ═════════════════════════════════════════════════════════════════════════

const PSYCH_PHRASES: {
  p1_amber: Record<AntarangaLang, string>;
  p1_crimson: Record<AntarangaLang, string>;
  p2_indigo: Record<AntarangaLang, string>;
  p2_emerald: Record<AntarangaLang, string>;
} = {
  p1_amber: {
    kn: "ನೀವು ಹೊರಗಿನ ಜಗತ್ತಿಗೆ ಸದಾ ನಗುಮುಖದ, ದೃಢಸಂಕಲ್ಪದ ಹಾಗೂ ಎಲ್ಲರ ಕಷ್ಟಗಳಿಗೂ ತಕ್ಷಣ ಸ್ಪಂದಿಸುವ ಧೀರ ವ್ಯಕ್ತಿಯಂತೆ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತೀರಿ.",
    hi: "संसार और समाज के समक्ष आप सदैव अत्यंत सुलझे हुए, आत्मविश्वासी और सबकी सहायता करने वाले एक मजबूत स्तंभ की भांति खड़े रहते हैं।",
    mr: "बाह्य जगासमोर आपण नेहमी कणखर, हसमुख आणि इतरांच्या अडचणी सोडवणारे आधारस्तंभ म्हणून वावरता.",
    te: "బయటి ప్రపంచానికి మీరు ఎంతో ధైర్యంగా, చిరునవ్వుతో అందరి సమస్యలను పరిష్కరించే మార్గదర్శిగా కనిపిస్తారు.",
    ta: "வெளியுலகிற்கு நீங்கள் எப்போதுமே புன்னகையுடனும், மன உறுதியுடனும் அனைவரையும் தாங்கும் தூணாகத் திகழ்கிறீர்கள்.",
    ml: "പുറംലോകത്തിന് മുന്നിൽ നിങ്ങൾ എപ്പോഴും പുഞ്ചിരിക്കുന്ന, ഉത്തരവാദിത്തമുള്ള, മറ്റുള്ളവരുടെ സങ്കടങ്ങൾക്ക് തണലേകുന്ന ധീരനായ വ്യക്തിയായി നിലകൊള്ളുന്നു.",
    en: "To friends, family, and society, you project an admirable persona of quiet dignity, emotional resilience, and selfless dependability."
  },
  p1_crimson: {
    kn: "ಎಷ್ಟೇ ಮಾನಸಿಕ ಒತ್ತಡ, ಹಣಕಾಸಿನ ಆತಂಕ ಅಥವಾ ಆಪ್ತರಿಂದ ನಂಬಿಕೆಗೆ ಧಕ್ಕೆ ಉಂಟಾದರೂ ಎಲ್ಲವನ್ನೂ ನಿಮ್ಮ ಎದೆಯಾಳದಲ್ಲೇ ಮೌನವಾಗಿ ಹುದುಗಿಸಿಟ್ಟುಕೊಳ್ಳುತ್ತೀರಿ.",
    hi: "भीतर कितना भी मानसिक तनाव, आर्थिक चिंता या अपनों से विश्वासघात का दंश क्यों न हो, आप समस्त वेदना को अपने ही सीने में दबाए रखते हैं।",
    mr: "कितीही मानसिक ताण, आर्थिक चिंता किंवा विश्वासघात झाला तरी सर्व वेदना आपण मनातल्या मनात दडवून ठेवता.",
    te: "ఎంతటి ఆర్థిక లేదా మానసిక ఒత్తిడి ఉన్నప్పటికీ అన్నింటినీ మీ గుండెల్లోనే దాచుకుంటారు.",
    ta: "எத்தனை மன உளைச்சல்கள் அல்லது நிதிச் சுமைகள் வந்தாலும் எல்லாவற்றையும் உங்களுக்குள்ளேயே புதைத்து வைக்கிறீர்கள்.",
    ml: "എത്ര മാനസിക സമ്മർദ്ദവും സാമ്പത്തിക പ്രതിസന്ധിയും ഉണ്ടായാലും എല്ലാം നെഞ്ചിൽ ഒതുക്കിവെക്കുന്ന പ്രകൃതമാണ് നിങ്ങളുടേത്.",
    en: "you stoically shoulder financial pressures, emotional disappointments, or feelings of betrayal completely alone."
  },
  p2_indigo: {
    kn: "ಎಲ್ಲರಿಗೂ ನಾನಿದ್ದೇನೆ, ಆದರೆ ನನ್ನ ಮನಸ್ಸಿನ ನೋವು ಮತ್ತು ಆಂತರಿಕ ಸಂಕಟಗಳನ್ನು ಆಲಿಸಲು ಯಾರೂ ಇಲ್ಲ",
    hi: "सबके लिए मैं सदैव तत्पर रहता हूं, किंतु मेरे अंतर्मन की व्यथा को सुनने व समझने वाला कोई नहीं है",
    mr: "मी सर्वांसाठी खंबीरपणे उभा राहतो, पण माझे मन मोकळे करायला आणि माझे अश्रू समजून घ्यायला कोणीच नाही",
    te: "అందరి కోసం నేనున్నాను, కానీ నా మనసులోని ఆవేదనను వినేవారు ఎవరూ లేరు",
    ta: "எல்லோருக்கும் நான் இருக்கிறேன், ஆனால் என் ஆழ்மன வலியைப் புரிந்து கொள்ள யாருமில்லை",
    ml: "എല്ലാവർക്കും ഞാനുണ്ട്, എന്നാൽ എന്റെ ഉള്ളിലെ വേദന കേൾക്കാനും മനസ്സിലാക്കാനും ആരുമില്ല",
    en: "I am always there for everyone, yet nobody truly sees or holds the silent sorrow of my own soul"
  },
  p2_emerald: {
    kn: "ಯಾರ ಮುಂದೆಯೂ ಕಣ್ಣೀರು ಹಾಕದೆ, ಕೇವಲ ನಗುವಿನ ಮುಖವಾಡದ ಹಿಂದೆ ನೀವು ಕಾಪಾಡಿಕೊಂಡು ಬಂದಿರುವ ಈ ಮೌನ ತ್ಯಾಗಗಳು ಹಾಗೂ ಮುಚ್ಚಿಟ್ಟ ಅಸಹಾಯಕತೆಯೇ ನಿಮ್ಮ ಅಂತರಂಗದ ನಿಗೂಢ ಸತ್ಯವಾಗಿದೆ.",
    hi: "किसी के सम्मुख अश्रु न बहाकर, अपनी मुस्कुराहट के पीछे छिपाई गई यही मूक पीड़ा और अनकहे त्याग आपके जीवन का सबसे बड़ा गुप्त रहस्य हैं।",
    mr: "कोणापुढेही अश्रू न ढाळता हसऱ्या चेहऱ्यामागे आपण सांभाळलेले हे मूक त्याग म्हणजेच आपल्या अंतर्मनातील गूढ सत्य आहे.",
    te: "ఎవరి ముందూ కన్నీరు కార్చకుండా పెదవులపై చిరునవ్వుతో దాచిపెట్టిన ఈ మూగ త్యాగాలే మీ అంతరంగపు అత్యంత రహస్య సత్యం.",
    ta: "மற்றவர் முன் கண்ணீர் சிந்தாமல் புன்னகை முகமூடிக்கு பின்னே ஒளித்து வைத்துள்ள இந்த மௌன தியாகங்களே உங்கள் ஆழ்மன ரகசியமாகும்.",
    ml: "ആരുടെയും മുന്നിൽ കരയാതെ പുഞ്ചിരിക്ക് പിന്നിൽ ഒളിപ്പിച്ച ഈ മൗന ത്യാഗങ്ങളാണ് നിങ്ങളുടെ അന്തരംഗ രഹസ്യം.",
    en: "These silent sacrifices, unuttered wounds, and private resilience form the profound Dark Secret you have never disclosed to anyone."
  }
};

/**
 * Highlights deeply penetrative emotional phrases with tailored psychological colors:
 * - Golden Amber: Validated Outward Fortitude & Dignity
 * - Ruby Crimson: Subterranean Turmoil, Financial Strain & Betrayal
 * - Deep Indigo Quote Box: Nocturnal Solitude & The Haunting Lonely Ache
 * - Emerald Green: Silent Masked Sacrifices & Soul Resilience
 */
function renderPsychologicalAntarangaText(
  fullText: string,
  lang: AntarangaLang,
  paraNum: 1 | 2
): React.ReactNode {
  if (!fullText) return null;

  if (paraNum === 1) {
    const amber = PSYCH_PHRASES.p1_amber[lang] || PSYCH_PHRASES.p1_amber.en;
    const crimson = PSYCH_PHRASES.p1_crimson[lang] || PSYCH_PHRASES.p1_crimson.en;

    if (fullText.includes(amber)) {
      const [beforeAmber, rest] = fullText.split(amber);
      if (rest && rest.includes(crimson)) {
        const [between, afterCrimson] = rest.split(crimson);
        return (
          <span>
            {beforeAmber}
            <span className="font-bold text-amber-950 bg-amber-100/90 px-1.5 py-0.5 rounded border border-amber-300 shadow-xs inline">
              {amber}
            </span>
            {between}
            <span className="font-semibold text-rose-950 bg-rose-100/90 px-1.5 py-0.5 rounded border border-rose-300 shadow-xs inline">
              {crimson}
            </span>
            {afterCrimson}
          </span>
        );
      }
      return (
        <span>
          {beforeAmber}
          <span className="font-bold text-amber-950 bg-amber-100/90 px-1.5 py-0.5 rounded border border-amber-300 shadow-xs inline">
            {amber}
          </span>
          {rest}
        </span>
      );
    }
    return <span>{fullText}</span>;
  }

  // paraNum === 2
  const indigo = PSYCH_PHRASES.p2_indigo[lang] || PSYCH_PHRASES.p2_indigo.en;
  const emerald = PSYCH_PHRASES.p2_emerald[lang] || PSYCH_PHRASES.p2_emerald.en;

  if (fullText.includes(indigo)) {
    const [beforeRaw, restRaw] = fullText.split(indigo);
    let beforeIndigo = beforeRaw;
    let rest = restRaw;

    // Clean up surrounding single quotes if present
    if (beforeIndigo.endsWith("'")) {
      beforeIndigo = beforeIndigo.slice(0, -1);
    }
    if (rest.startsWith("'")) {
      rest = rest.slice(1);
    }

    if (rest && rest.includes(emerald)) {
      const [between, afterEmerald] = rest.split(emerald);
      return (
        <span>
          {beforeIndigo}
          <span className="block my-2 p-2.5 rounded-xl bg-indigo-50/90 border-l-4 border-indigo-500 text-indigo-950 font-serif italic text-xs sm:text-sm shadow-sm">
            “{indigo}”
          </span>
          {between}
          <span className="font-bold text-emerald-950 bg-emerald-100/80 px-1.5 py-0.5 rounded border border-emerald-300 shadow-xs inline">
            {emerald}
          </span>
          {afterEmerald}
        </span>
      );
    }

    return (
      <span>
        {beforeIndigo}
        <span className="block my-2 p-2.5 rounded-xl bg-indigo-50/90 border-l-4 border-indigo-500 text-indigo-950 font-serif italic text-xs sm:text-sm shadow-sm">
          “{indigo}”
        </span>
        {rest}
      </span>
    );
  }

  return <span>{fullText}</span>;
}

export type HotelServiceMode = "kundli" | "hasta_samudrika" | "mukha_samudrika" | "prashna_shastra";

export default function AntarangadaSatyaPage(): JSX.Element {
  // 1. Context from Table QR Code URL (pure Baggona Panchanga by default on public QR scans)
  const [tableNumber, setTableNumber] = useState<string>("");
  const [hotelName, setHotelName] = useState<string>("");
  const isHotelTableContext = Boolean(tableNumber.trim() || hotelName.trim());
  const activePortalBrandName = isHotelTableContext
    ? hotelName || DEFAULT_HOTEL_FULL_NAME
    : PUBLIC_PANCHANGA_FULL_NAME;

  // 2. Step 1 Gate: Language Selection First View
  const [isLanguageConfirmed, setIsLanguageConfirmed] = useState<boolean>(false);
  const [selectedLang, setSelectedLang] = useState<AntarangaLang>("kn");
  const ui = ANTARANGA_UI_STRINGS[selectedLang] || ANTARANGA_UI_STRINGS.en;

  // 2B. Mobile 4-Service Standalone Mode (Hasta / Mukha / Prashna / Janma Kundali)
  const [serviceMode, setServiceMode] = useState<HotelServiceMode>("kundli");
  const [handSide, setHandSide] = useState<"right" | "left">("right");
  const [palmValidationMsg, setPalmValidationMsg] = useState<string | null>(null);
  const [faceValidationMsg, setFaceValidationMsg] = useState<string | null>(null);
  const [standalonePrashnaPayload, setStandalonePrashnaPayload] = useState<HotelPrashnaPdfPayload | null>(null);
  const prashnaPdfRef = useRef<HTMLDivElement>(null);
  const [palmPdfUrl, setPalmPdfUrl] = useState<string | null>(null);
  const [facePdfUrl, setFacePdfUrl] = useState<string | null>(null);
  const [prashnaPdfUrl, setPrashnaPdfUrl] = useState<string | null>(null);
  const [liveCameraTarget, setLiveCameraTarget] = useState<"palm" | "face" | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // 3. Unique Order Session ID & Strict Single-Service Package Tier Selection (Separate PDF / Service Unlock per Purchase)
  const [activeOrderId, setActiveOrderId] = useState<string>(() => generateHotelOrderId("1"));
  const orderIdsByServiceModeRef = useRef<Partial<Record<HotelServiceMode, string>>>({});
  const orderIdsByKundliPkgRef = useRef<Partial<Record<HotelPackageType, string>>>({});
  const [paidByServiceMode, setPaidByServiceMode] = useState<
    Partial<Record<HotelServiceMode, { orderId: string; txnId: string; pkg: HotelPackageType }>>
  >({});
  const [paidByKundliPkg, setPaidByKundliPkg] = useState<
    Partial<Record<HotelPackageType, { orderId: string; txnId: string }>>
  >({});
  const [isPaidFamilyUpsell, setIsPaidFamilyUpsell] = useState<boolean>(false);
  const [familyPreviewCredits, setFamilyPreviewCredits] = useState<number>(0);
  const [paymentClaimStatus, setPaymentClaimStatus] = useState<"IDLE" | "PENDING_CASHIER" | "PENDING_UTR_REVIEW">("IDLE");
  const [claimNoticeMsg, setClaimNoticeMsg] = useState<string | null>(null);
  const [freeQuotaError, setFreeQuotaError] = useState<string | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<HotelPackageType>("current_250");
  const [offerCategoryFilter, setOfferCategoryFilter] = useState<HotelOfferCategoryFilter>("all");
  const [razorpayNoticeMsg, setRazorpayNoticeMsg] = useState<string | null>(null);

  // 3B. Post-Payment Fulfillment State for ₹250 20-Min Consultation Link & ₹250 1-Month (30-Day) QR
  const [generatedConsultUrl, setGeneratedConsultUrl] = useState<string | null>(null);
  const [generatedConsultQrDataUrl, setGeneratedConsultQrDataUrl] = useState<string | null>(null);
  const [isPreparingConsultLink, setIsPreparingConsultLink] = useState<boolean>(false);
  const [consultLinkError, setConsultLinkError] = useState<string | null>(null);
  const [copiedConsultLink, setCopiedConsultLink] = useState<boolean>(false);
  const consultCreatedForOrderRef = useRef<string | null>(null);

  const [calendar30DirectUrl, setCalendar30DirectUrl] = useState<string | null>(null);
  const [calendar30SanctumUrl, setCalendar30SanctumUrl] = useState<string | null>(null);
  const [calendar30QrDataUrl, setCalendar30QrDataUrl] = useState<string | null>(null);
  const [calendar30RhythmDays, setCalendar30RhythmDays] = useState<RhythmDay[]>([]);
  const calendarCreatedForOrderRef = useRef<string | null>(null);
  const notifiedSpecialUnlockOrderRef = useRef<string | null>(null);

  const packagePrice =
    selectedPackage === "palm_150"
      ? HOTEL_PALM_PRICE_INR
      : selectedPackage === "face_150"
        ? HOTEL_FACE_PRICE_INR
        : selectedPackage === "prashna_200"
          ? HOTEL_PRASHNA_PRICE_INR
          : selectedPackage === "current_250"
            ? HOTEL_CURRENT_PDF_PRICE_INR
            : selectedPackage === "current_remedy_350"
              ? HOTEL_CURRENT_REMEDY_PRICE_INR
              : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                ? selectedPackage === "calendar_300"
                  ? 300
                  : HOTEL_CALENDAR_30DAY_PRICE_INR
                : selectedPackage === "consult_250" || selectedPackage === "consult_320"
                  ? selectedPackage === "consult_320"
                    ? 320
                    : HOTEL_CONSULTATION_20MIN_PRICE_INR
                  : selectedPackage === "remedy_450"
                    ? HOTEL_PREMIUM_REMEDY_PRICE_INR
                    : selectedPackage === "family_250"
                      ? HOTEL_FAMILY_UPSELL_PRICE_INR
                      : HOTEL_PDF_PRICE_INR;

  const [hasClickedPaymentApp, setHasClickedPaymentApp] = useState<boolean>(false);
  const [returnedFromPaymentApp, setReturnedFromPaymentApp] = useState<boolean>(false);
  const [showManualUtrInput, setShowManualUtrInput] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("table") || params.get("t") || "";
      const h = params.get("hotel") || params.get("h") || "";
      const l = params.get("lang") || params.get("l") || "";
      const qName = params.get("name") || "";
      const qDob = params.get("dob") || "";
      const qTob = params.get("tob") || "";
      const qPlace = params.get("place") || "";
      const qLat = parseFloat(params.get("lat") || "");
      const qLng = parseFloat(params.get("lng") || "");
      const qGender = (params.get("gender") || "").trim().toLowerCase();
      const rawMode = (params.get("mode") || params.get("option") || params.get("service") || "").trim().toLowerCase();

      if (t) {
        setTableNumber(t);
        const initialTableOrderId = generateHotelOrderId(t);
        setActiveOrderId(initialTableOrderId);
        orderIdsByServiceModeRef.current = { kundli: initialTableOrderId };
        orderIdsByKundliPkgRef.current = { current_250: initialTableOrderId };
      }
      if (h) setHotelName(h);
      if (l && ANTARANGA_LANGUAGES.some((item) => item.code === l)) {
        setSelectedLang(l as AntarangaLang);
      }
      if (qName.trim()) setDevoteeName(qName.trim());
      if (/^\d{4}-\d{2}-\d{2}$/.test(qDob.trim())) setBirthDate(qDob.trim());
      if (/^\d{2}:\d{2}/.test(qTob.trim())) setBirthTime(qTob.trim().slice(0, 5));
      if (qPlace.trim()) setSelectedCityName(qPlace.trim());
      if (Number.isFinite(qLat) && Number.isFinite(qLng)) {
        setLatitude(qLat);
        setLongitude(qLng);
      }
      if (qGender === "male" || qGender === "female") {
        setGender(qGender);
      }
      // Keep UI anchored strictly to Janma Kundali while preserving package query shortcuts
      setServiceMode("kundli");
      if (rawMode) {
        if (rawMode === "consult" || rawMode === "consultation" || rawMode === "20min") {
          setSelectedPackage("consult_250");
          setOfferCategoryFilter("consult");
        } else if (rawMode === "calendar" || rawMode === "1month" || rawMode === "30day") {
          setSelectedPackage("calendar_250");
          setOfferCategoryFilter("calendar");
        } else if (rawMode === "fiveyear" || rawMode === "25ch" || rawMode === "pdf") {
          setSelectedPackage("standard_350");
          setOfferCategoryFilter("pdfs");
        } else {
          setSelectedPackage("current_250");
        }
      }
    }
  }, []);

  // 4. User Input State
  const [devoteeName, setDevoteeName] = useState("");
  const [isTimeUnknown, setIsTimeUnknown] = useState<boolean>(false);
  const [timePrecision, setTimePrecision] = useState<HotelBirthTimePrecision>("exact");
  const [approxWindowId, setApproxWindowId] = useState<ApproxTimeWindowId>("morning_7_11");
  const [btrQ1Choice, setBtrQ1Choice] = useState<"A" | "B">("A");
  const [btrQ2Choice, setBtrQ2Choice] = useState<"A" | "B">("A");
  const [lunarPickChoice, setLunarPickChoice] = useState<"early" | "late">("early");
  const [prashnaDomain, setPrashnaDomain] = useState<PrashnaQuestionDomain>("career_wealth");
  const [horarySeedNumber, setHorarySeedNumber] = useState<number>(27);
  const [palmPhotoDataUrl, setPalmPhotoDataUrl] = useState<string | null>(null);
  const [facePhotoDataUrl, setFacePhotoDataUrl] = useState<string | null>(null);
  const [palmResult, setPalmResult] = useState<PalmReadingResult | null>(null);
  const [faceResult, setFaceResult] = useState<FaceReadingResult | null>(null);
  const [prashnaResult, setPrashnaResult] = useState<DeepPrashnaHoraryResult | null>(null);
  const [sankhyaProfile, setSankhyaProfile] = useState<ChandraSankhyaProfile | null>(null);
  const [resolvedBtrLabel, setResolvedBtrLabel] = useState<string | undefined>(undefined);
  const [expressPdfPayload, setExpressPdfPayload] = useState<HotelExpressWalkInPayload | null>(null);
  const expressPdfRef = useRef<HTMLDivElement>(null);
  const [master25Payload, setMaster25Payload] = useState<SampoornaMaster25Payload | null>(null);
  const master25PdfRef = useRef<HTMLDivElement>(null);
  const [downloadCounts, setDownloadCounts] = useState<{
    currentLife?: number;
    fiveYear?: number;
    kundli?: number;
    remedy?: number;
    master25?: number;
    express?: number;
    palm?: number;
    face?: number;
    prashna?: number;
    all?: number;
  }>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = sessionStorage.getItem(`baggona_hotel_download_counts_${activeOrderId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [birthDate, setBirthDate] = useState("1995-05-15");
  const [birthTime, setBirthTime] = useState("10:30");
  const [selectedCityName, setSelectedCityName] = useState("Gokarna");
  const [latitude, setLatitude] = useState(14.5479);
  const [longitude, setLongitude] = useState(74.3188);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [isSearchingCity, setIsSearchingCity] = useState(false);
  const [customCitySearch, setCustomCitySearch] = useState("");

  // 5. Computation & Result State
  const [isCalculating, setIsCalculating] = useState(false);
  const [secretResult, setSecretResult] = useState<AntarangaSecretResult | null>(null);
  const [computedKundli, setComputedKundli] = useState<KundliOutput | null>(null);

  // 6. PDF Payloads for All 3 Reports
  const [fiveYearPayload, setFiveYearPayload] = useState<FiveYearPredictionPayload | null>(null);
  const [publicKundliProfile, setPublicKundliProfile] = useState<PublicKundliProfile | null>(null);
  const [publicKundliInsights, setPublicKundliInsights] = useState<DynamicLifeAnalysisOutput | null>(null);
  const [remedyDiagnosis, setRemedyDiagnosis] = useState<KundliRemedyDiagnosis | null>(null);

  // 7. Payment & Order State (₹350 or ₹450 strictly gated via Firebase Firestore)
  const [showPaymentSection, setShowPaymentSection] = useState(false);
  const [paymentQrDataUrl, setPaymentQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [enteredUtr, setEnteredUtr] = useState("");
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isPaymentVerified, setIsPaymentVerified] = useState(false);
  const [verifiedTxnId, setVerifiedTxnId] = useState<string>("");

  const resolveModeForPackage = (
    pkg: HotelPackageType,
    fallbackMode: HotelServiceMode
  ): HotelServiceMode => {
    if (pkg === "palm_150") return "hasta_samudrika";
    if (pkg === "face_150") return "mukha_samudrika";
    if (pkg === "prashna_200") return "prashna_shastra";
    return fallbackMode;
  };

  const markServiceModePaid = (
    orderIdToMark: string,
    txnIdToMark: string,
    pkgToMark: HotelPackageType,
    fallbackMode: HotelServiceMode
  ) => {
    const ownerMode = resolveModeForPackage(pkgToMark, fallbackMode);
    setIsPaymentVerified(true);
    setVerifiedTxnId(txnIdToMark);
    setPaymentClaimStatus("IDLE");
    setClaimNoticeMsg(null);
    setPaymentError(null);
    setFreeQuotaError(null);
    setPaidByServiceMode((prev) => ({
      ...prev,
      [ownerMode]: { orderId: orderIdToMark, txnId: txnIdToMark, pkg: pkgToMark }
    }));
    if (ownerMode === "kundli") {
      setPaidByKundliPkg((prev) => ({
        ...prev,
        [pkgToMark]: { orderId: orderIdToMark, txnId: txnIdToMark }
      }));
    }
  };

  // Single-use Download Guard: track downloaded status to disable button once downloaded
  const [downloadedPdfs, setDownloadedPdfs] = useState<{
    currentLife?: boolean;
    fiveYear?: boolean;
    kundli?: boolean;
    remedy?: boolean;
    express?: boolean;
    palm?: boolean;
    face?: boolean;
    prashna?: boolean;
    consultationLink?: boolean;
    calendar30Qr?: boolean;
    all?: boolean;
  }>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = sessionStorage.getItem(`baggona_hotel_downloads_${activeOrderId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Re-sync downloaded state & counts if activeOrderId changes
  useEffect(() => {
    if (!activeOrderId || typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(`baggona_hotel_downloads_${activeOrderId}`);
      if (saved) {
        setDownloadedPdfs(JSON.parse(saved));
      }
      const savedCounts = sessionStorage.getItem(`baggona_hotel_download_counts_${activeOrderId}`);
      setDownloadCounts(savedCounts ? JSON.parse(savedCounts) : {});
    } catch { }
  }, [activeOrderId]);

  // 8. PDF Generation State & Refs
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [pdfStageText, setPdfStageText] = useState("");
  const [pdfDownloadReady, setPdfDownloadReady] = useState(false);

  // PDF blob URLs for iPhone / Safari
  const [currentPdfUrl, setCurrentPdfUrl] = useState<string | null>(null);
  const [fiveYearPdfUrl, setFiveYearPdfUrl] = useState<string | null>(null);
  const [kundliPdfUrl, setKundliPdfUrl] = useState<string | null>(null);
  const [remedyPdfUrl, setRemedyPdfUrl] = useState<string | null>(null);
  const [expressPdfUrl, setExpressPdfUrl] = useState<string | null>(null);

  const currentPdfRef = useRef<HTMLDivElement>(null);
  const fiveYearPdfRef = useRef<HTMLDivElement>(null);
  const kundliPdfRef = useRef<HTMLDivElement>(null);
  const remedyPdfRef = useRef<HTMLDivElement>(null);

  // 9. Astrological Full-Screen Loader State for Mobile & Desktop
  const [screenLoaderOpen, setScreenLoaderOpen] = useState(false);
  const [screenLoaderStage, setScreenLoaderStage] = useState<AntarangaLoaderStage>("antaranga_calc");
  const [screenLoaderTitle, setScreenLoaderTitle] = useState<string | undefined>(undefined);
  const [screenLoaderMessage, setScreenLoaderMessage] = useState<string | undefined>(undefined);
  const [screenLoaderProgress, setScreenLoaderProgress] = useState<number | undefined>(undefined);

  const triggerScreenLoader = (
    stage: AntarangaLoaderStage,
    durationMs?: number,
    options?: { title?: string; message?: string; progress?: number }
  ) => {
    setScreenLoaderStage(stage);
    setScreenLoaderTitle(options?.title);
    setScreenLoaderMessage(options?.message);
    setScreenLoaderProgress(options?.progress);
    setScreenLoaderOpen(true);
    if (durationMs && durationMs > 0) {
      setTimeout(() => {
        setScreenLoaderOpen(false);
      }, durationMs);
    }
  };

  const closeScreenLoader = () => {
    setScreenLoaderOpen(false);
  };

  const m25SevenLang: SevenLang = normalizeSevenLang(selectedLang);
  const offerCopy = getHotelCategoryOfferingsI18n(selectedLang);

  // Isolated Unknown-Time / Approximate-Window Mathematical Resolvers (zero effect when timePrecision === "exact")
  const lunarStability: DailyLunarStabilityReport | null = React.useMemo(() => {
    if (timePrecision !== "date_only_chandra" || !birthDate) return null;
    try {
      return analyzeDailyLunarStability(
        birthDate,
        latitude,
        longitude,
        m25SevenLang,
        undefined,
        gender === "female" ? "Female" : "Male"
      );
    } catch {
      return null;
    }
  }, [timePrecision, birthDate, latitude, longitude, m25SevenLang, gender]);

  const btrWindowResult: BtrWindowResult | null = React.useMemo(() => {
    if (timePrecision !== "approx_window" || !birthDate) return null;
    try {
      return buildBtrWindowCandidates(
        birthDate,
        approxWindowId,
        latitude,
        longitude,
        m25SevenLang,
        undefined,
        gender === "female" ? "Female" : "Male"
      );
    } catch {
      return null;
    }
  }, [timePrecision, birthDate, approxWindowId, latitude, longitude, m25SevenLang, gender]);

  const resolveEffectiveTimeAndFlags = (): {
    effTime: string;
    unknownFlag: boolean;
    btrBadge?: string;
  } => {
    if (timePrecision === "exact") {
      return { effTime: isTimeUnknown ? "12:00" : birthTime, unknownFlag: isTimeUnknown };
    }
    if (timePrecision === "approx_window" && btrWindowResult) {
      const { selected, confidencePct } = resolveBtrSelection(btrWindowResult, btrQ1Choice, btrQ2Choice);
      const btrBadge = `~${selected.sampleTime} • ${selected.lagnaName} • ${selected.pranapadaRashiName} (${confidencePct}%)`;
      return { effTime: selected.sampleTime, unknownFlag: false, btrBadge };
    }
    if (timePrecision === "date_only_chandra" && lunarStability) {
      const effT = lunarStability.hasMoonShift
        ? lunarPickChoice === "early"
          ? lunarStability.earlyCandidate.sampleTime
          : lunarStability.lateCandidate.sampleTime
        : "12:00";
      return { effTime: effT, unknownFlag: true };
    }
    return { effTime: "12:00", unknownFlag: true };
  };

  const stopCameraStream = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((tr) => tr.stop());
      cameraStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const openLiveCamera = async (target: "palm" | "face") => {
    try {
      stopCameraStream();
      setLiveCameraTarget(target);
      if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: target === "face" ? "user" : "environment" },
          audio: false
        });
        cameraStreamRef.current = stream;
        setTimeout(() => {
          if (videoPreviewRef.current) {
            videoPreviewRef.current.srcObject = stream;
            void videoPreviewRef.current.play();
          }
        }, 120);
      }
    } catch {
      setLiveCameraTarget(null);
      alert(
        pick7({
          kn: "ಕ್ಯಾಮೆರಾ ಅನುಮತಿ ದೊರೆಯಲಿಲ್ಲ — ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ / ಕ್ಯಾಮೆರಾ ಬಟನ್ ಬಳಸಿ.",
          en: "Live viewfinder blocked by browser — please tap the Camera or Upload button below.",
          hi: "कैमरा अनुमति नहीं मिली — कृपया नीचे दिए कैमरा या अपलोड बटन का उपयोग करें।",
          mr: "कॅमेरा परवानगी मिळाली नाही — कृपया खालील कॅमेरा किंवा अपलोड बटण वापरा.",
          te: "కెమెరా అనుమతి లభించలేదు — దయచేసి క్రింది ఫోటో బటన్‌ను ఉపయోగించండి.",
          ta: "கேமரா அனுமதி கிடைக்கவில்லை — கீழே உள்ள பதிவேற்ற பொத்தானைப் பயன்படுத்தவும்.",
          ml: "ക്യാമറ അനുമതി ലഭിച്ചില്ല — താഴെയുള്ള ഫോട്ടോ ബട്ടൺ ഉപയോഗിക്കുക."
        }, m25SevenLang)
      );
    }
  };

  const captureLiveFrame = () => {
    const vid = videoPreviewRef.current;
    const target = liveCameraTarget;
    if (!vid || !target) return;
    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth || 720;
    canvas.height = vid.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      if (target === "palm") {
        setPalmPhotoDataUrl(dataUrl);
        setPalmValidationMsg("✓");
      } else {
        setFacePhotoDataUrl(dataUrl);
        setFaceValidationMsg("✓");
      }
    }
    stopCameraStream();
    setLiveCameraTarget(null);
  };

  const switchKundliPackage = (
    nextPkg:
      | "current_250"
      | "current_remedy_350"
      | "standard_350"
      | "remedy_450"
      | "consult_250"
      | "calendar_250"
      | "consult_320"
      | "calendar_300"
      | "family_250"
  ) => {
    if (selectedPackage === nextPkg && serviceMode === "kundli") return;
    if (nextPkg === "consult_250" || nextPkg === "consult_320") {
      setOfferCategoryFilter((prev) => (prev === "all" ? "all" : "consult"));
    } else if (nextPkg === "calendar_250" || nextPkg === "calendar_300") {
      setOfferCategoryFilter((prev) => (prev === "all" ? "all" : "calendar"));
    } else {
      setOfferCategoryFilter((prev) => (prev === "all" ? "all" : "pdfs"));
    }

    triggerScreenLoader("package_switch", 350);
    setSelectedPackage(nextPkg);
    setPaymentError(null);
    setRazorpayNoticeMsg(null);
    setFreeQuotaError(null);

    const paidRecord = paidByKundliPkg[nextPkg];
    if (paidRecord) {
      setActiveOrderId(paidRecord.orderId);
      setIsPaymentVerified(true);
      setVerifiedTxnId(paidRecord.txnId);
      setPaymentClaimStatus("IDLE");
      setClaimNoticeMsg(null);
      setShowPaymentSection(false);
      return;
    }

    // Strictly isolate EVERY offering onto its own collision-free Order ID so ₹250 Calendar / ₹250 Consult / ₹250 Current / ₹350 5-Year cannot bleed or escalate across categories
    const targetOrderId =
      orderIdsByKundliPkgRef.current[nextPkg] || generateHotelOrderId(tableNumber || "PUB");
    orderIdsByKundliPkgRef.current[nextPkg] = targetOrderId;
    orderIdsByServiceModeRef.current.kundli = targetOrderId;
    setActiveOrderId(targetOrderId);
    setIsPaymentVerified(false);
    setPaymentClaimStatus("IDLE");
    setClaimNoticeMsg(null);
    setVerifiedTxnId("");
    setEnteredUtr("");
    setShowPaymentSection(false);
    setHasClickedPaymentApp(false);
    setReturnedFromPaymentApp(false);
  };

  const switchServiceMode = (mode: HotelServiceMode) => {
    if (mode === serviceMode) return;
    setServiceMode(mode);
    setPaymentError(null);
    setFreeQuotaError(null);

    const paidRecord = paidByServiceMode[mode];
    if (paidRecord) {
      setActiveOrderId(paidRecord.orderId);
      setSelectedPackage(paidRecord.pkg);
      setIsPaymentVerified(true);
      setVerifiedTxnId(paidRecord.txnId);
      try {
        const saved = sessionStorage.getItem(`baggona_hotel_downloads_${paidRecord.orderId}`);
        setDownloadedPdfs(saved ? JSON.parse(saved) : {});
      } catch {
        setDownloadedPdfs({});
      }
      return;
    }

    const modeOrderId =
      orderIdsByServiceModeRef.current[mode] || generateHotelOrderId(tableNumber || "1");
    orderIdsByServiceModeRef.current[mode] = modeOrderId;
    setActiveOrderId(modeOrderId);
    setIsPaymentVerified(false);
    setPaymentClaimStatus("IDLE");
    setClaimNoticeMsg(null);
    setVerifiedTxnId("");
    setEnteredUtr("");
    setShowPaymentSection(false);
    setHasClickedPaymentApp(false);
    setReturnedFromPaymentApp(false);
    setDownloadedPdfs({});

    if (mode === "hasta_samudrika") setSelectedPackage("palm_150");
    else if (mode === "mukha_samudrika") setSelectedPackage("face_150");
    else if (mode === "prashna_shastra") setSelectedPackage("prashna_200");
    else setSelectedPackage(isPaidFamilyUpsell ? "family_250" : "standard_350");
  };

  const handlePhotoUpload = (kind: "palm" | "face", file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : null;
      if (!res) return;
      const activeGeminiKey = useAppStore.getState?.()?.geminiApiKey || "";
      if (kind === "palm") {
        setPalmPhotoDataUrl(res);
        setPalmValidationMsg(null);
        void validatePalmImageSlot(res, "front", activeGeminiKey, selectedLang).then((v) => {
          setPalmValidationMsg(selectedLang === "kn" ? v.messageKn : v.messageEn);
        }).catch(() => { });
      } else {
        setFacePhotoDataUrl(res);
        setFaceValidationMsg(null);
        void validateFaceImage(res, activeGeminiKey, selectedLang).then((v) => {
          setFaceValidationMsg(selectedLang === "kn" ? v.messageKn : v.messageEn);
        }).catch(() => { });
      }
    };
    reader.readAsDataURL(file);
  };

  // Map 7-languages to Public Kundli 5-Language & Remedy locale
  const publicKundliLang: PublicKundliLang =
    (selectedLang === "mr" ? "hi" : selectedLang === "ml" ? "en" : selectedLang) as PublicKundliLang;
  const remedyLang = (selectedLang === "mr" ? "hi" : selectedLang === "ml" ? "en" : selectedLang);

  // Generate dynamic UPI QR Code matching the chosen package (₹350 or ₹450)
  useEffect(() => {
    const upiUri = getHotelPaymentUpiUri(packagePrice, activeOrderId);
    QRCode.toDataURL(upiUri, {
      width: 280,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" }
    })
      .then((url) => setPaymentQrDataUrl(url))
      .catch((err) => console.warn("Payment QR error:", err));
  }, [activeOrderId, packagePrice]);

  // Synchronize Order with Firebase Firestore when package or devotee details change
  useEffect(() => {
    if (activeOrderId && devoteeName.trim()) {
      const upiUri = getHotelPaymentUpiUri(packagePrice, activeOrderId);
      const orderDoc: HotelTableOrderDoc = {
        id: activeOrderId,
        orderId: activeOrderId,
        tableNumber: tableNumber || "PUBLIC",
        hotelName: isHotelTableContext ? hotelName || "Pandit Palette" : "Baggona Panchanga Public QR",
        devoteeName: devoteeName.trim(),
        amountInr: packagePrice,
        packageType: selectedPackage,
        status: isPaymentVerified ? "VERIFIED" : "INITIATED",
        selectedLang,
        paymentLink: upiUri,
        paymentId: `PAY_${activeOrderId}`,
        birthDate,
        birthTime,
        placeName: selectedCityName,
        latitude,
        longitude,
        gender,
        createdAt: new Date().toISOString()
      };
      void saveHotelOrderInitiated(orderDoc);
    }
  }, [activeOrderId, devoteeName, packagePrice, selectedPackage, selectedLang, birthDate, birthTime, selectedCityName, latitude, longitude, gender, isPaymentVerified]);

  // Real-time Firebase Firestore Order Subscription: Reactively unlock ONLY matching package & amount
  useEffect(() => {
    if (!activeOrderId) return;
    const unsubscribe = subscribeHotelOrder(activeOrderId, (order) => {
      if (order.status === "PENDING_CASHIER") {
        setPaymentClaimStatus("PENDING_CASHIER");
      } else if (order.status === "PENDING_UTR_REVIEW") {
        setPaymentClaimStatus("PENDING_UTR_REVIEW");
      }
      if (
        (order.status === "PAID" || order.status === "VERIFIED") &&
        order.amountInr >= packagePrice &&
        isOrderPackageCompatible(order.packageType, selectedPackage)
      ) {
        const resolvedTxn = order.paymentId || order.transactionId || order.utr || `TXN_${activeOrderId}`;
        markServiceModePaid(activeOrderId, resolvedTxn, order.packageType || selectedPackage, serviceMode);
        if (order.downloadedFiles) {
          setDownloadedPdfs((prev) => ({
            ...prev,
            ...order.downloadedFiles
          }));
        }
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [activeOrderId, packagePrice, selectedPackage, serviceMode]);

  // Verify included 25-Chapter Sampoorna Report entitlement for VIP (₹499) consultation devotees
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const csid = (params.get("csid") || "").trim();
    const rawMode = (params.get("mode") || params.get("option") || params.get("service") || "").trim().toLowerCase();
    if (!csid || (rawMode !== "pdf" && rawMode !== "fiveyear" && rawMode !== "25ch")) return;

    let cancelled = false;
    void getConsultationSession(csid).then((sess) => {
      if (
        !cancelled &&
        sess &&
        sess.packageTier === "vip" &&
        sess.paymentStatus === "paid" &&
        (sess.amountInr ?? 0) >= 499 &&
        sess.status !== "deleted"
      ) {
        markServiceModePaid(
          sess.razorpayOrderId || activeOrderId,
          sess.razorpayOrderId || `VIP_${csid}`,
          "standard_350",
          "kundli"
        );
      }
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeOrderId]);

  // App-Switch detection: Listen for user returning from PhonePe / GPay / Paytm
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && hasClickedPaymentApp && !isPaymentVerified) {
        setReturnedFromPaymentApp(true);
      }
    };
    const handleWindowFocus = () => {
      if (hasClickedPaymentApp && !isPaymentVerified) {
        setReturnedFromPaymentApp(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [hasClickedPaymentApp, isPaymentVerified]);

  // Automated Webhook Polling: If cryptographically verified webhook or Cashier confirms payment, auto-unlock in real-time
  useEffect(() => {
    if ((!showPaymentSection && paymentClaimStatus === "IDLE") || isPaymentVerified || !activeOrderId) return;

    const intervalId = setInterval(async () => {
      try {
        const isPaid = await checkHotelPaymentWebhookStatus(activeOrderId, packagePrice, selectedPackage);
        if (isPaid) {
          clearInterval(intervalId);
          markServiceModePaid(activeOrderId, `TXN_WEBHOOK_${activeOrderId}`, selectedPackage, serviceMode);
        }
      } catch {
        // Silently continue polling
      }
    }, 2500);

    return () => clearInterval(intervalId);
  }, [showPaymentSection, paymentClaimStatus, isPaymentVerified, activeOrderId, packagePrice, selectedPackage, serviceMode]);

  // Helper: Resolve 30-Day Birth Nakshatra & Rashi indices cleanly even for unknown-time modes
  const resolveCalendarMoonIndices = (): { nakIdx: number; rashiIdx: number } => {
    const moonPlanet = computedKundli?.planets?.find(
      (p) => p.name === PlanetName.Moon || String(p.name).toLowerCase().includes("moon")
    );
    let nakIdx = moonPlanet?.nakshatra?.index;
    let rashiIdx = computedKundli?.moonSign?.index ?? moonPlanet?.rashi?.index;

    if (timePrecision === "date_only_chandra" && lunarStability) {
      const picked = lunarPickChoice === "early" ? lunarStability.earlyCandidate : lunarStability.lateCandidate;
      nakIdx = picked.moonNakIdx;
      rashiIdx = picked.moonRashiIdx;
    }

    if (typeof nakIdx !== "number" || typeof rashiIdx !== "number") {
      const fallback = getUniversalBirthDetails({
        dob: timePrecision === "no_dob_instant" ? undefined : birthDate,
        tob: isTimeUnknown ? undefined : birthTime,
        name: devoteeName.trim() || "Guest"
      });
      return {
        nakIdx: typeof nakIdx === "number" ? nakIdx : (fallback.nakshatraIndex ?? 18),
        rashiIdx: typeof rashiIdx === "number" ? rashiIdx : (fallback.rashiIndex ?? 8)
      };
    }

    return { nakIdx, rashiIdx };
  };

  // Post-Payment Fulfillment: Auto-Provision ₹250 20-Min Consultation Link OR ₹250 1-Month (30-Day) Calendar QR
  useEffect(() => {
    if (!isPaymentVerified || !activeOrderId || serviceMode !== "kundli") return;

    if (selectedPackage === "consult_250" || selectedPackage === "consult_320") {
      if (consultCreatedForOrderRef.current === activeOrderId && generatedConsultUrl) return;
      let cancelled = false;
      const runConsultSetup = async () => {
        setIsPreparingConsultLink(true);
        setConsultLinkError(null);
        try {
          const check = await verifyHotelOrderPayment(activeOrderId, packagePrice, selectedPackage);
          if (!check.verified || cancelled) return;

          consultCreatedForOrderRef.current = activeOrderId;
          const { effTime } = resolveEffectiveTimeAndFlags();
          const effectiveDob =
            timePrecision === "no_dob_instant"
              ? getIndianStandardDateStr()
              : birthDate || "1995-05-15";
          const resolvedTz = inferBirthTimezoneOffsetHours(
            effectiveDob,
            effTime || "12:00",
            latitude,
            longitude
          );

          const session = await createConsultationSession({
            name: devoteeName.trim() || (selectedLang === "kn" ? "ಭಕ್ತರು" : "Guest"),
            dob: effectiveDob,
            tob: effTime || "12:00",
            place: selectedCityName || "Gokarna",
            lat: latitude,
            lng: longitude,
            timezone: resolvedTz,
            language: selectedLang,
            gender,
            paymentStatus: "paid",
            amountInr: packagePrice,
            packageTier: "standard",
            razorpayOrderId: activeOrderId
          });

          const secureToken = encodeSecureConsultationToken(session.id, {
            gender,
            packageTier: "standard"
          });
          const origin =
            typeof window !== "undefined" && window.location?.origin
              ? window.location.origin
              : "https://baggonapanchanga.com";
          const fullUrl = `${origin}/consultation?id=${encodeURIComponent(secureToken)}&session=${session.id}`;
          if (cancelled) return;
          setGeneratedConsultUrl(fullUrl);

          const qrTargetUrl = fullUrl.startsWith("http")
            ? fullUrl
            : `https://baggonapanchanga.com/consultation?id=${encodeURIComponent(secureToken)}&session=${session.id}`;
          const qr = await QRCode.toDataURL(qrTargetUrl, {
            errorCorrectionLevel: "L",
            width: 260,
            margin: 2,
            color: { dark: "#78350f", light: "#fffdfa" }
          }).catch(() => "");
          if (!cancelled && qr) setGeneratedConsultQrDataUrl(qr);

          if (notifiedSpecialUnlockOrderRef.current !== activeOrderId) {
            notifiedSpecialUnlockOrderRef.current = activeOrderId;
            void recordAndNotifyHotelDownload({
              fileKey: "consultationLink",
              pdfTypeLabel: `${isHotelTableContext ? (hotelName || "Pandit Palette") : "Baggona Panchanga"} 20-Min Live Consultation Link (₹${packagePrice})`,
              pageCount: 1
            });
          }
        } catch (err) {
          console.warn("[Antaranga] 20-Min consultation setup warning:", err);
          if (!cancelled) {
            consultCreatedForOrderRef.current = null;
            setConsultLinkError(offerCopy.consultErrorFallback);
          }
        } finally {
          if (!cancelled) setIsPreparingConsultLink(false);
        }
      };
      void runConsultSetup();
      return () => {
        cancelled = true;
      };
    }

    if (selectedPackage === "calendar_250" || selectedPackage === "calendar_300") {
      if (calendarCreatedForOrderRef.current === activeOrderId && calendar30QrDataUrl) return;
      let cancelled = false;
      const runCalendarSetup = async () => {
        try {
          const check = await verifyHotelOrderPayment(activeOrderId, packagePrice, selectedPackage);
          if (!check.verified || cancelled) return;

          calendarCreatedForOrderRef.current = activeOrderId;
          const { nakIdx, rashiIdx } = resolveCalendarMoonIndices();
          const startDateYmd = getIndianStandardDateStr();
          const startBase = new Date(`${startDateYmd}T12:00:00Z`);

          const rhythmDays: RhythmDay[] = Array.from({ length: 30 }, (_, i) => {
            const d = new Date(startBase.getTime() + i * 86400000);
            const ymd = d.toISOString().slice(0, 10);
            return calculateDeterministicRhythmDay(ymd, nakIdx, rashiIdx, startDateYmd);
          });

          const sevaLang = (selectedLang === "mr" ? "hi" : selectedLang === "ml" ? "en" : selectedLang);
          const calOptions = {
            days: rhythmDays,
            lang: sevaLang,
            panditName: "Shreeram Pandit",
            priestPhone: "9972339362",
            overrideCalendarPhone: false,
            notificationTime: "07:00",
            personName: devoteeName.trim() || "Devotee",
            pincode: "581326",
            lat: latitude,
            lng: longitude,
            locationName: selectedCityName || "Gokarna",
            dob: timePrecision === "no_dob_instant" ? undefined : birthDate,
            tob: isTimeUnknown ? undefined : birthTime,
            birthNakshatraIndex: nakIdx,
            birthRashiIndex: rashiIdx,
            daysCount: 30
          };

          const directQrUrl = generate30DayDirectCalendarDownloadUrl(calOptions);
          const sanctumUrl = generateQrPayloadByTarget("sanctum", calOptions);

          if (cancelled) return;
          setCalendar30RhythmDays(rhythmDays);
          setCalendar30DirectUrl(directQrUrl);
          setCalendar30SanctumUrl(sanctumUrl);

          let qrData = "";
          try {
            qrData = await QRCode.toDataURL(directQrUrl, {
              errorCorrectionLevel: "L",
              margin: 2,
              width: 280,
              color: { dark: "#78350f", light: "#fffdfa" }
            });
          } catch {
            const fallback = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Baggona 30-Day Panchanga Calendar")}&ctz=Asia/Kolkata`;
            qrData = await QRCode.toDataURL(fallback, {
              errorCorrectionLevel: "L",
              margin: 2,
              width: 280,
              color: { dark: "#78350f", light: "#fffdfa" }
            }).catch(() => "");
          }
          if (!cancelled && qrData) setCalendar30QrDataUrl(qrData);

          if (notifiedSpecialUnlockOrderRef.current !== activeOrderId) {
            notifiedSpecialUnlockOrderRef.current = activeOrderId;
            void recordAndNotifyHotelDownload({
              fileKey: "calendar30Qr",
              pdfTypeLabel: `${isHotelTableContext ? (hotelName || "Pandit Palette") : "Baggona Panchanga"} 1-Month (30-Day) Panchanga QR Code (₹${packagePrice})`,
              pageCount: 1
            });
          }
        } catch (err) {
          console.warn("[Antaranga] 30-Day Calendar QR setup warning:", err);
        }
      };
      void runCalendarSetup();
      return () => {
        cancelled = true;
      };
    }
  }, [isPaymentVerified, activeOrderId, selectedPackage, serviceMode]);

  const handleDownload30DayIcs = async () => {
    if (!(await ensurePaymentVerified())) return;
    const { nakIdx, rashiIdx } = resolveCalendarMoonIndices();
    const startDateYmd = getIndianStandardDateStr();
    const daysToExport =
      calendar30RhythmDays.length >= 30
        ? calendar30RhythmDays
        : Array.from({ length: 30 }, (_, i) => {
          const d = new Date(new Date(`${startDateYmd}T12:00:00Z`).getTime() + i * 86400000);
          return calculateDeterministicRhythmDay(d.toISOString().slice(0, 10), nakIdx, rashiIdx, startDateYmd);
        });
    const sevaLang = (selectedLang === "mr" ? "hi" : selectedLang === "ml" ? "en" : selectedLang);
    const icsContent = generateSevaICalendarString({
      days: daysToExport,
      lang: sevaLang,
      panditName: "Shreeram Pandit",
      priestPhone: "9972339362",
      overrideCalendarPhone: false,
      notificationTime: "07:00",
      personName: devoteeName.trim() || "Devotee",
      pincode: "581326",
      lat: latitude,
      lng: longitude,
      locationName: selectedCityName || "Gokarna",
      birthNakshatraIndex: nakIdx,
      birthRashiIndex: rashiIdx,
      daysCount: 30
    });
    const cleanName = (devoteeName.trim() || "Devotee").replace(/\s+/g, "_");
    downloadIcsFile(`Baggona_Panchanga_30Day_${cleanName}.ics`, icsContent);
  };

  // Quick City Selection
  const handleSelectQuickCity = (city: { name: string; lat: number; lng: number }) => {
    setSelectedCityName(city.name);
    setLatitude(city.lat);
    setLongitude(city.lng);
  };

  // Custom City Lookup
  const handleSearchCustomCity = async () => {
    if (!customCitySearch.trim()) return;
    setIsSearchingCity(true);
    try {
      const res = await resolvePlaceOrPincode(customCitySearch.trim());
      if (res && res.lat && res.lng) {
        setSelectedCityName(res.placeName || customCitySearch);
        setLatitude(res.lat);
        setLongitude(res.lng);
        setCustomCitySearch("");
      } else {
        alert(ui.cityNotFoundError);
      }
    } catch {
      alert(ui.cityNotFoundError);
    } finally {
      setIsSearchingCity(false);
    }
  };

  // 1-Click Free "Get Antarangada Satya" with Astrological Full-Screen Loader + IP/Device 1-Free Gate
  const handleGetDarkSecret = async () => {
    if (!devoteeName.trim()) {
      alert(ui.nameRequiredError);
      return;
    }

    if (timePrecision !== "no_dob_instant" && new Date(birthDate) > new Date()) {
      alert(selectedLang === "kn" ? "ಜನನ ದಿನಾಂಕವು ಭವಿಷ್ಯದ್ದಾಗಿರಲು ಸಾಧ್ಯವಿಲ್ಲ." : "Birth date cannot be in the future.");
      return;
    }

    const effSigDate =
      timePrecision === "no_dob_instant"
        ? new Date().toISOString().split("T")[0]
        : birthDate;
    const kundliPersonSignature: HotelPersonSignatureInput = {
      serviceMode: "kundli",
      guestName: devoteeName.trim(),
      birthDate: effSigDate,
      birthTime: isTimeUnknown ? "unknown" : birthTime,
      timePrecision,
      placeName: selectedCityName,
      gender,
      prashnaDomain: timePrecision !== "exact" ? prashnaDomain : undefined,
      horarySeedNumber: timePrecision !== "exact" ? horarySeedNumber : undefined
    };

    setFreeQuotaError(null);
    const freeQuotaCheck = await checkHotelFreePreviewQuota({
      isPaymentVerified,
      isPaidFamilyUpsell,
      familyPreviewCreditsRemaining: familyPreviewCredits,
      personSignature: kundliPersonSignature
    });
    if (!freeQuotaCheck.allowed) {
      setFreeQuotaError(getFreeQuotaExhaustedMessage(m25SevenLang, freeQuotaCheck.ip, freeQuotaCheck.reason));
      setShowPaymentSection(true);
      setTimeout(() => {
        document.getElementById("hotel-free-quota-banner")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 90);
      return;
    }

    setIsCalculating(true);
    triggerScreenLoader("antaranga_calc", undefined, { progress: 20 });

    try {
      await new Promise((r) => setTimeout(r, 400));
      setScreenLoaderProgress(45);

      const { effTime, unknownFlag, btrBadge } = resolveEffectiveTimeAndFlags();
      setResolvedBtrLabel(btrBadge);
      const effectiveBirthDate =
        timePrecision === "no_dob_instant"
          ? new Date().toISOString().split("T")[0]
          : birthDate;

      const input: KundliInput = {
        name: devoteeName.trim(),
        birthDate: effectiveBirthDate,
        birthTime: effTime,
        latitude,
        longitude,
        gender: gender === "female" ? "Female" : "Male"
      };

      const kundli = calculateKundli(input);
      setComputedKundli(kundli);

      // Compute authentic Sankhya Numerology anchored cleanly to birth date & name
      const sankhya = buildChandraSankhyaProfile(devoteeName.trim(), effectiveBirthDate, kundli, m25SevenLang);
      setSankhyaProfile(sankhya);
      const sankhyaText = `Mulank ${toNativeDigits7L(sankhya.mulank, m25SevenLang)} • Bhagyank ${toNativeDigits7L(sankhya.bhagyank, m25SevenLang)} • ${sankhya.rulingPlanet}`;

      setPrashnaResult(null);
      setPalmResult(null);
      setFaceResult(null);
      setScreenLoaderProgress(70);

      // 1. Generate Free Dark Secret & Complete 7-Language Free Revelation Suite
      const secret = generateAntarangaSatya(
        kundli,
        selectedLang,
        devoteeName.trim(),
        gender,
        effectiveBirthDate,
        effTime,
        latitude,
        longitude,
        unknownFlag,
        !isHotelTableContext
      );
      setSecretResult(secret);

      if (!isPaymentVerified) {
        if (isPaidFamilyUpsell && familyPreviewCredits > 0) {
          setFamilyPreviewCredits((prev) => Math.max(0, prev - 1));
          setIsPaidFamilyUpsell(false);
        } else {
          void markHotelFreePreviewConsumed({
            ip: freeQuotaCheck.ip,
            deviceId: freeQuotaCheck.deviceId,
            serviceUsed: "kundli",
            hotelName: activePortalBrandName,
            tableNumber: tableNumber || "PUBLIC",
            guestName: devoteeName.trim(),
            personSignature: kundliPersonSignature
          });
        }
      }

      // 2. Pre-compute 5-Year Master Horizon
      try {
        const pdfLang: SixLang = (selectedLang === "ml" ? "en" : selectedLang) as SixLang;
        const payload = compute5YearMasterPrediction(
          kundli,
          effectiveBirthDate,
          effTime,
          pdfLang,
          devoteeName.trim(),
          new Date().getFullYear(),
          {
            gender: gender === "female" ? "Female" : "Male",
            latitude,
            longitude,
            ayanamsa: "lahiri"
          }
        );
        setFiveYearPayload(payload);
      } catch (payloadErr) {
        console.warn("Precomputing 5-year payload warning:", payloadErr);
      }

      // 3. Pre-compute Baggona Panchanga Janma Kundali Multi-Page Profile
      try {
        const profile = calculatePublicKundliProfile(kundli, effectiveBirthDate, effTime, latitude, longitude);
        setPublicKundliProfile(profile);
        const insights = generateDynamicLifeInsights(profile, publicKundliLang);
        setPublicKundliInsights(insights);
      } catch (kundliErr) {
        console.warn("Precomputing public kundli profile warning:", kundliErr);
      }

      // Precompute Sampoorna Master 25-Chapter Payload (instant deterministic chassis; full Gemini AI runs at download)
      const updatePortalUrl = `https://baggonapanchanga.com/antaranga?table=${tableNumber || "1"}`;
      try {
        const m25Lang: SevenLang = normalizeSevenLang(selectedLang);
        const m25 = await prepareSampoornaMaster25Data(
          {
            kundli,
            placeLabel: selectedCityName,
            input: {
              name: devoteeName.trim(),
              birthDate: effectiveBirthDate,
              birthTime: effTime,
              latitude,
              longitude,
              gender: gender === "female" ? "Female" : "Male"
            }
          },
          m25Lang,
          {
            narrativeVariant: downloadCounts.fiveYear || 0,
            enableAi: false,
            timePrecision,
            resolvedBtrSummary: btrBadge,
            sankhyaSummary: sankhyaText,
            laterTimeUpdateUrl: timePrecision !== "exact" ? updatePortalUrl : undefined
          }
        );
        setMaster25Payload(m25);
      } catch (m25Err) {
        console.warn("Precomputing master25 payload warning:", m25Err);
      }

      // 4. Pre-compute Sacred Gokarna Remedy Dossier
      try {
        const diag = generateKundliRemedyReport(kundli, input);
        setRemedyDiagnosis(diag);
      } catch (remedyErr) {
        console.warn("Precomputing remedy report warning:", remedyErr);
      }

      // 5. Register Order in Firebase Firestore
      const initialOrder: HotelTableOrderDoc = {
        id: activeOrderId,
        orderId: activeOrderId,
        tableNumber: tableNumber || "PUBLIC",
        hotelName: isHotelTableContext ? hotelName || "Pandit Palette" : "Baggona Panchanga Public QR",
        devoteeName: devoteeName.trim(),
        amountInr: packagePrice,
        packageType: selectedPackage,
        status: "INITIATED",
        selectedLang,
        birthDate,
        birthTime,
        placeName: selectedCityName,
        latitude,
        longitude,
        gender,
        createdAt: new Date().toISOString()
      };
      void saveHotelOrderInitiated(initialOrder);

      setScreenLoaderProgress(100);
      await new Promise((r) => setTimeout(r, 350));

      // Smooth scroll to the result
      setTimeout(() => {
        const resultEl = document.getElementById("antaranga-result-card");
        if (resultEl) {
          resultEl.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    } catch (err: any) {
      console.error("Antaranga calculation error:", err);
      alert(ui.calcError);
    } finally {
      setIsCalculating(false);
      closeScreenLoader();
    }
  };

  // Re-generate secret and profiles when language changes
  useEffect(() => {
    if (computedKundli && devoteeName.trim()) {
      const { effTime, unknownFlag, btrBadge } = resolveEffectiveTimeAndFlags();
      const effectiveBirthDate =
        timePrecision === "no_dob_instant"
          ? new Date().toISOString().split("T")[0]
          : birthDate;
      setResolvedBtrLabel(btrBadge);

      const updatedSecret = generateAntarangaSatya(
        computedKundli,
        selectedLang,
        devoteeName.trim(),
        gender,
        effectiveBirthDate,
        effTime,
        latitude,
        longitude,
        unknownFlag,
        !isHotelTableContext
      );
      setSecretResult(updatedSecret);

      const m25Lang: SevenLang = normalizeSevenLang(selectedLang);
      let sankhyaSummaryText: string | undefined;
      try {
        const sankhya = buildChandraSankhyaProfile(devoteeName.trim(), effectiveBirthDate, computedKundli, m25Lang);
        setSankhyaProfile(sankhya);
        sankhyaSummaryText = `Mulank ${toNativeDigits7L(sankhya.mulank, m25Lang)} • Bhagyank ${toNativeDigits7L(sankhya.bhagyank, m25Lang)} • ${sankhya.rulingPlanet}`;

        const deepPrashna = computeDeepPrashnaHoraryReading({
          devoteeName: devoteeName.trim(),
          questionDomain: prashnaDomain,
          horaryNumber: horarySeedNumber,
          latitude,
          longitude,
          lang: m25Lang
        });
        setPrashnaResult(deepPrashna);

        const activeGeminiKey = useAppStore.getState?.()?.geminiApiKey || "";
        const pElem = palmResult
          ? (palmResult.chironomyHandType?.element?.[selectedLang] || palmResult.chironomyHandType?.element?.en || "")
          : "";
        const pMount = palmResult
          ? (palmResult.mounts?.[0]?.mountName?.[selectedLang] || palmResult.mounts?.[0]?.mountName?.en || "")
          : "";
        const fArch = faceResult
          ? (faceResult.facialConstitution?.mahapurushaArchetype?.[selectedLang] || faceResult.facialConstitution?.mahapurushaArchetype?.en || "")
          : "";
        const fAura = faceResult
          ? (faceResult.facialConstitution?.auraGlow?.[selectedLang] || faceResult.facialConstitution?.auraGlow?.en || "")
          : "";
        void generateExpressWalkInAiNarrative({
          devoteeName: devoteeName.trim(),
          lang: m25Lang,
          prashna: deepPrashna,
          sankhya,
          palmSummary: palmResult ? `${pElem} / ${pMount}` : undefined,
          faceSummary: faceResult ? `${fArch} / ${fAura}` : undefined,
          apiKey: activeGeminiKey
        }).then((aiParas) => {
          setExpressPdfPayload({
            devoteeName: devoteeName.trim(),
            lang: m25Lang,
            tableNumber: tableNumber || "1",
            hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
            generatedDateStr: new Date().toISOString().split("T")[0],
            prashna: deepPrashna,
            sankhya,
            palmReading: palmResult,
            faceReading: faceResult,
            aiParagraphs: aiParas
          });
        }).catch(() => { });
      } catch (uErr) {
        console.warn("Language switch prashna/sankhya warning:", uErr);
      }

      const updatePortalUrl = `https://baggonapanchanga.com/antaranga?table=${tableNumber || "1"}`;
      try {
        void prepareSampoornaMaster25Data(
          {
            kundli: computedKundli,
            placeLabel: selectedCityName,
            input: {
              name: devoteeName.trim(),
              birthDate: effectiveBirthDate,
              birthTime: effTime,
              latitude,
              longitude,
              gender: gender === "female" ? "Female" : "Male"
            }
          },
          m25Lang,
          {
            narrativeVariant: downloadCounts.fiveYear || 0,
            enableAi: false,
            timePrecision,
            resolvedBtrSummary: btrBadge,
            sankhyaSummary: sankhyaSummaryText,
            laterTimeUpdateUrl: timePrecision !== "exact" ? updatePortalUrl : undefined
          }
        ).then(setMaster25Payload).catch((e) => console.warn("Master 25 lang update:", e));
      } catch (err) {
        console.warn("Language switch master25 warning:", err);
      }

      try {
        const pdfLang: SixLang = (selectedLang === "ml" ? "en" : selectedLang) as SixLang;
        const payload = compute5YearMasterPrediction(
          computedKundli,
          effectiveBirthDate,
          effTime,
          pdfLang,
          devoteeName.trim(),
          new Date().getFullYear(),
          {
            gender: gender === "female" ? "Female" : "Male",
            latitude,
            longitude,
            ayanamsa: "lahiri"
          }
        );
        setFiveYearPayload(payload);
      } catch (err) {
        console.warn("Language switch payload warning:", err);
      }

      try {
        const profile = calculatePublicKundliProfile(computedKundli, effectiveBirthDate, effTime, latitude, longitude);
        setPublicKundliProfile(profile);
        const insights = generateDynamicLifeInsights(profile, publicKundliLang);
        setPublicKundliInsights(insights);
      } catch { }
    } else if (prashnaResult && devoteeName.trim()) {
      const m25Lang: SevenLang = normalizeSevenLang(selectedLang);
      const todayIso = new Date().toISOString().split("T")[0];
      const deepPrashna = computeDeepPrashnaHoraryReading({
        devoteeName: devoteeName.trim(),
        questionDomain: prashnaDomain,
        horaryNumber: horarySeedNumber,
        latitude,
        longitude,
        lang: m25Lang
      });
      setPrashnaResult(deepPrashna);
      if (sankhyaProfile) {
        setStandalonePrashnaPayload((prev) =>
          prev
            ? {
              ...prev,
              lang: m25Lang,
              prashna: deepPrashna,
              aiParagraphs: [deepPrashna.verdictSummary, deepPrashna.remedialAction]
            }
            : {
              devoteeName: devoteeName.trim(),
              lang: m25Lang,
              tableNumber: tableNumber || "1",
              hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
              generatedDateStr: todayIso,
              placeName: selectedCityName,
              prashna: deepPrashna,
              sankhya: sankhyaProfile,
              aiParagraphs: [deepPrashna.verdictSummary, deepPrashna.remedialAction]
            }
        );
      }
    }
  }, [selectedLang]);

  // Counter Cash / Manual UPI UTR Payment Claim Handler (Zero self-unlock; confirmed via Cashier/Webhook)
  const handleRazorpayPayment = async () => {
    if (isPaymentVerified) return;
    setIsVerifyingPayment(true);
    setPaymentError(null);
    setRazorpayNoticeMsg(null);
    triggerScreenLoader("payment_init", undefined, {
      title: "Razorpay",
      message: offerCopy.razorpayVerifyingMsg,
      progress: 35
    });

    try {
      const desc =
        selectedPackage === "consult_250" || selectedPackage === "consult_320"
          ? offerCopy.consultTitle
          : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
            ? offerCopy.calendarTitle
            : selectedPackage === "current_250" || selectedPackage === "current_remedy_350"
              ? offerCopy.currentTitle
              : "5-Year 25-Chapter Master Report & Janma Kundali";

      const result = await launchRazorpayCheckoutForOrder({
        orderId: activeOrderId,
        amountInr: packagePrice,
        packageType: selectedPackage,
        devoteeName: devoteeName.trim() || "Devotee",
        tableNumber: isHotelTableContext ? tableNumber || "1" : "PUBLIC",
        description: desc
      });

      if (!result.configured) {
        setRazorpayNoticeMsg(
          pick7(
            {
              kn: "ಆನ್‌ಲೈನ್ Razorpay ಕೀಗಳನ್ನು ಇನ್ನೂ ಸೆಟ್ ಮಾಡಿಲ್ಲ — ದಯವಿಟ್ಟು ಕೆಳಗಿನ UPI QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ UTR ಸಂಖ್ಯೆ ಸಲ್ಲಿಸಿ.",
              en: "Live Razorpay gateway keys are not yet set in server env — please complete payment via the verified UPI QR & 12-digit UTR below.",
              hi: "सर्वर पर Razorpay कुंजी अभी सेट नहीं है — कृपया नीचे दिए गए UPI QR से भुगतान कर UTR दर्ज करें।",
              mr: "Razorpay कीज अद्याप सेट नाहीत — कृपया खालील UPI QR ने पेमेंट करून UTR प्रविष्ट करा.",
              te: "Razorpay కీలు సర్వర్‌లో సెట్ కాలేదు — దయచేసి క్రింది UPI QR ద్వారా చెల్లించి UTR నమోదు చేయండి.",
              ta: "Razorpay விசைகள் இன்னும் அமைக்கப்படவில்லை — கீழே உள்ள UPI QR மூலம் செலுத்தி UTR உள்ளிடவும்.",
              ml: "Razorpay കീകൾ സജ്ജമാക്കിയിട്ടില്ല — താഴെയുള്ള UPI QR വഴി പണമടച്ച് UTR നൽകുക."
            },
            m25SevenLang
          )
        );
        return;
      }

      if (result.verified) {
        setScreenLoaderProgress(100);
        markServiceModePaid(
          activeOrderId,
          result.transactionId || result.paymentId || `RZP_${activeOrderId}`,
          selectedPackage,
          serviceMode
        );
        return;
      }

      if (result.error && !result.cancelled) {
        setPaymentError(result.error);
      }
    } catch (err: any) {
      setPaymentError(err?.message || "Razorpay checkout error.");
    } finally {
      setIsVerifyingPayment(false);
      closeScreenLoader();
    }
  };

  // Counter Cash / Manual UPI UTR Payment Claim Handler (Zero self-unlock; confirmed via Cashier/Webhook)
  const handleVerifyManualPayment = async () => {
    if (!enteredUtr.trim()) {
      setPaymentError(ui.utrLabel);
      return;
    }

    setIsVerifyingPayment(true);
    setPaymentError(null);
    triggerScreenLoader("payment_verify", undefined, { progress: 30 });

    try {
      await new Promise((r) => setTimeout(r, 400));
      setScreenLoaderProgress(70);

      // First check if Gateway Webhook / Cashier already verified in Firestore!
      const alreadyVerified = await verifyHotelOrderPayment(activeOrderId, packagePrice, selectedPackage);
      if (alreadyVerified.verified) {
        setScreenLoaderProgress(100);
        markServiceModePaid(
          activeOrderId,
          alreadyVerified.order?.transactionId || `TXN_${activeOrderId}`,
          selectedPackage,
          serviceMode
        );
        return;
      }

      const res = await submitHotelPaymentClaimClient({
        orderId: activeOrderId,
        tableNumber: tableNumber || "PUBLIC",
        hotelName: activePortalBrandName,
        devoteeName: devoteeName.trim() || "Public Devotee",
        amountInr: packagePrice,
        packageType: selectedPackage,
        lang: selectedLang,
        claimedMethod: "upi_utr",
        rawUtr: enteredUtr.trim()
      });

      if (res.status === "REJECTED") {
        setPaymentError(res.message);
        return;
      }

      setScreenLoaderProgress(100);
      setPaymentClaimStatus("PENDING_UTR_REVIEW");
      setClaimNoticeMsg(res.message);
    } catch (err: any) {
      setPaymentError(err?.message || "Payment claim submission failed.");
    } finally {
      setIsVerifyingPayment(false);
      closeScreenLoader();
    }
  };

  const handleRequestCashCounterPayment = async () => {
    setIsVerifyingPayment(true);
    setPaymentError(null);
    try {
      const alreadyVerified = await verifyHotelOrderPayment(activeOrderId, packagePrice, selectedPackage);
      if (alreadyVerified.verified) {
        markServiceModePaid(
          activeOrderId,
          alreadyVerified.order?.transactionId || `CASH_${activeOrderId}`,
          selectedPackage,
          serviceMode
        );
        return;
      }

      const res = await submitHotelPaymentClaimClient({
        orderId: activeOrderId,
        tableNumber: tableNumber || "PUBLIC",
        hotelName: activePortalBrandName,
        devoteeName: devoteeName.trim() || "Public Devotee",
        amountInr: packagePrice,
        packageType: selectedPackage,
        lang: selectedLang,
        claimedMethod: "cash_counter"
      });
      setPaymentClaimStatus("PENDING_CASHIER");
      setClaimNoticeMsg(res.message);
    } catch (err: any) {
      setPaymentError(err?.message || "Cash request submission failed.");
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  // ── STRICT SECURITY: Verify in Firebase Firestore before allowing any PDF generation ──
  const ensurePaymentVerified = async (): Promise<boolean> => {
    if (!activeOrderId) {
      alert(ui.unpaidWarning);
      setShowPaymentSection(true);
      return false;
    }

    // Direct database validation: single source of truth in Firebase Firestore + package tier check
    const check = await verifyHotelOrderPayment(activeOrderId, packagePrice, selectedPackage);
    if (!check.verified) {
      setPaymentError(check.reason || ui.unpaidWarning);
      setIsPaymentVerified(false);
      setPaidByServiceMode((prev) => {
        const next = { ...prev };
        delete next[resolveModeForPackage(selectedPackage, serviceMode)];
        return next;
      });
      setShowPaymentSection(true);
      setTimeout(() => {
        const payEl = document.getElementById("hotel-payment-box");
        if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return false;
    }

    markServiceModePaid(
      activeOrderId,
      check.order?.transactionId || verifiedTxnId || `TXN_${activeOrderId}`,
      selectedPackage,
      serviceMode
    );
    return true;
  };

  // Shared Audit & Email Dispatch Helper to spshreepandit@gmail.com for EVERY Paid Download / Unlock
  const recordAndNotifyHotelDownload = async (params: {
    fileKey: "currentLife" | "fiveYear" | "kundli" | "remedy" | "express" | "palm" | "face" | "prashna" | "consultationLink" | "calendar30Qr" | "all";
    pdfTypeLabel: string;
    pageCount: number;
  }) => {
    try {
      await updateHotelOrderDownloaded(activeOrderId, params.fileKey);
    } catch { }

    const paidAmt = packagePrice || 250;
    const paidMethod = verifiedTxnId?.startsWith("CASH")
      ? "cash_counter"
      : verifiedTxnId?.startsWith("pay_") || verifiedTxnId?.startsWith("RZP")
        ? "razorpay"
        : "upi_qr";

    try {
      await logPremiumPdfDownload({
        devoteeName: devoteeName || "Devotee",
        username: devoteeName || "Devotee",
        priestName: PRIEST_NAME || "Shreeram Pandit",
        portalSource: isHotelTableContext ? (hotelName || "Pandit Palette") : "Baggona Panchanga Public QR",
        language: selectedLang,
        coinsSpent: paidAmt * 10,
        amountInr: paidAmt,
        timestamp: new Date().toISOString(),
        dateKey: getIndianStandardDateStr(),
        packageType: selectedPackage,
        paymentUtr: verifiedTxnId || activeOrderId || "PAID_ORDER",
        paymentMethod: paidMethod
      });
    } catch { }

    try {
      await notifyPremiumPdfDownloaded({
        clientName: devoteeName || "Devotee",
        pdfType: params.pdfTypeLabel,
        language: selectedLang,
        pageCount: params.pageCount,
        priestName: PRIEST_NAME || "Shreeram Pandit",
        amountInr: paidAmt,
        coinsSpent: paidAmt * 10,
        packageType: selectedPackage,
        paymentMethod:
          paidMethod === "cash_counter"
            ? "Cash / Admin Desk"
            : paidMethod === "razorpay"
              ? "Razorpay Online Payment"
              : "PhonePe / GPay / UPI QR",
        paymentUtr: verifiedTxnId || activeOrderId || "PAID_ORDER"
      });
    } catch (emailErr) {
      console.warn("[AntarangadaSatyaPage] Download email notify warning:", emailErr);
    }

    try {
      void triggerDailyPdfSummaryIfActive();
    } catch { }
  };

  // 0. Download Current Life Situation & Mahadasha PDF (₹250 Package, up to 3 downloads)
  const handleDownloadCurrentLifePdf = async (isPartOfBatch = false) => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.currentLife || 0;
    if (currentCount >= 3 || downloadedPdfs.all) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }

    setIsGeneratingPdf(true);
    setPdfProgress(30);
    setPdfStageText(PDF_STAGES[selectedLang]?.s1 || PDF_STAGES.en.s1);
    if (!isPartOfBatch) {
      triggerScreenLoader("pdf_download_kundli", undefined, { progress: 30 });
    }

    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      const fileName = `Baggona_Current_Life_Situation_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
      if (!isPartOfBatch) setScreenLoaderProgress(65);
      const pdf = await generatePDFFromElement("hotel-current-life-pdf-render", fileName, true, {
        skipAutoNotify: true
      });
      try {
        const arrayBuf = pdf.output("arraybuffer");
        const blob = new Blob([arrayBuf], { type: "application/pdf" });
        setCurrentPdfUrl(URL.createObjectURL(blob));
      } catch { }
      setPdfDownloadReady(true);
      setPdfProgress(100);
      if (!isPartOfBatch) setScreenLoaderProgress(100);
      setPdfStageText(PDF_STAGES[selectedLang]?.done || PDF_STAGES.en.done);

      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, currentLife: nextCount };
        try {
          sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next));
        } catch { }
        return next;
      });
      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, currentLife: true };
          try {
            sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "currentLife",
        pdfTypeLabel: `${isHotelTableContext ? (hotelName || "Pandit Palette") : "Baggona Panchanga"} Current Life Situation PDF (₹${packagePrice})`,
        pageCount: pdf ? pdf.getNumberOfPages() : 2
      });
    } catch (pdfErr: any) {
      console.error("Current Life PDF Generation error:", pdfErr);
      alert(`Current Life PDF download error: ${pdfErr?.message || "Please try again."}`);
    } finally {
      setIsGeneratingPdf(false);
      if (!isPartOfBatch) {
        closeScreenLoader();
      }
    }
  };

  // 1. Download 25-Chapter Sampoorna Master Report / 5-Year Destiny PDF (Up to 3 downloads per order)
  const handleDownload5YearPdf = async (isPartOfBatch = false) => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.fiveYear || 0;
    if (currentCount >= 3 || downloadedPdfs.all) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }
    if (!master25PdfRef.current && !fiveYearPdfRef.current) {
      alert("PDF template loading. Please retry in 2 seconds.");
      return;
    }

    const stages = PDF_STAGES[selectedLang] || PDF_STAGES.en;
    setIsGeneratingPdf(true);
    setPdfProgress(15);
    setPdfStageText(stages.s1);
    if (!isPartOfBatch) {
      triggerScreenLoader("pdf_download_5year", undefined, { progress: 15 });
    }

    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      let pdf: any;
      let fileName: string;

      if (master25PdfRef.current && master25Payload) {
        const m25Lang: SevenLang = normalizeSevenLang(selectedLang);
        // Always craft fresh Gemini AI stories & unique everyday examples for every download and language
        let activePayload = master25Payload;
        if ((currentCount > 0 || !master25Payload.isAiGenerated || master25Payload.targetLanguage !== m25Lang) && computedKundli) {
          try {
            const { effTime, btrBadge } = resolveEffectiveTimeAndFlags();
            const effectiveBDate = timePrecision === "no_dob_instant" ? new Date().toISOString().split("T")[0] : birthDate;
            const sankhyaStr = sankhyaProfile ? `Mulank ${sankhyaProfile.mulank} • Bhagyank ${sankhyaProfile.bhagyank}` : undefined;
            activePayload = await prepareSampoornaMaster25Data(
              {
                kundli: computedKundli,
                placeLabel: selectedCityName,
                input: {
                  name: devoteeName.trim(),
                  birthDate: effectiveBDate,
                  birthTime: effTime,
                  latitude,
                  longitude,
                  gender: gender === "female" ? "Female" : "Male"
                }
              },
              m25Lang,
              {
                narrativeVariant: currentCount,
                enableAi: true,
                timePrecision,
                resolvedBtrSummary: btrBadge,
                sankhyaSummary: sankhyaStr,
                laterTimeUpdateUrl: timePrecision !== "exact" ? `https://baggonapanchanga.com/antaranga?table=${tableNumber || "1"}` : undefined,
                onProgress: (pct, msg) => {
                  const mapped = Math.max(5, Math.min(48, Math.round((pct / 100) * 48)));
                  setPdfProgress(mapped);
                  if (!isPartOfBatch) setScreenLoaderProgress(mapped);
                  if (msg) setPdfStageText(msg);
                }
              }
            );
            setMaster25Payload(activePayload);
            await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
            await new Promise((resolve) => setTimeout(resolve, 450));
          } catch (syncErr) {
            console.warn("Edition/language sync re-prepare warning:", syncErr);
          }
        }
        fileName = `Baggona_Sampoorna_25_Chapter_Master_Report_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
        pdf = await captureSampoornaMaster25Pdf(
          master25PdfRef.current,
          fileName,
          true,
          {
            lang: m25Lang,
            onProgress: (p) => {
              const totalP = 48 + Math.round((p / 100) * 52);
              setPdfProgress(totalP);
              if (!isPartOfBatch) setScreenLoaderProgress(totalP);
              if (p < 40) setPdfStageText(stages.s1);
              else if (p < 80) setPdfStageText(stages.s2);
              else setPdfStageText(stages.s3);
            },
            payload: activePayload
          }
        );
      } else {
        fileName = `Pandit_Palette_5_Year_Destiny_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
        pdf = await captureFiveYearPredictionPdf(
          fiveYearPdfRef.current!,
          fileName,
          true,
          (p) => {
            setPdfProgress(p);
            if (!isPartOfBatch) setScreenLoaderProgress(p);
            if (p < 40) setPdfStageText(stages.s1);
            else if (p < 80) setPdfStageText(stages.s2);
            else setPdfStageText(stages.s3);
          }
        );
      }

      try {
        const arrayBuf = pdf.output("arraybuffer");
        const blob = new Blob([arrayBuf], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);
        setFiveYearPdfUrl(blobUrl);
      } catch (blobErr) {
        console.warn("Blob URL preview warning:", blobErr);
      }

      setPdfDownloadReady(true);
      setPdfProgress(100);
      if (!isPartOfBatch) setScreenLoaderProgress(100);
      setPdfStageText(stages.done);

      // Relaxed Download Lock: up to 3 downloads per file per order
      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, fiveYear: nextCount };
        try {
          sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next));
        } catch { }
        return next;
      });

      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, fiveYear: true };
          try {
            sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "fiveYear",
        pdfTypeLabel: `Pandit Palette 25-Chapter Master Report (${selectedPackage === "remedy_450" ? "With Remedies" : selectedPackage === "family_250" ? "Family Upsell" : "Standard"})`,
        pageCount: pdf ? pdf.getNumberOfPages() : 25
      });
    } catch (pdfErr: any) {
      console.error("Master 25 / 5-Year PDF Generation error:", pdfErr);
      alert(`PDF download error: ${pdfErr?.message || "Please try again."}`);
    } finally {
      setIsGeneratingPdf(false);
      if (!isPartOfBatch) {
        closeScreenLoader();
      }
    }
  };

  // 2. Download Baggona Panchanga Janma Kundali Multi-Page PDF (Up to 3 downloads per order)
  const handleDownloadKundliPdf = async (isPartOfBatch = false) => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.kundli || 0;
    if (currentCount >= 3 || downloadedPdfs.all) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }

    setIsGeneratingPdf(true);
    setPdfProgress(30);
    setPdfStageText(ui.generatingKundliPdfStage);
    if (!isPartOfBatch) {
      triggerScreenLoader("pdf_download_kundli", undefined, { progress: 30 });
    }

    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      const fileName = `Baggona_Panchanga_Janma_Kundali_${selectedLang.toUpperCase()}_${cleanName}.pdf`;

      if (!isPartOfBatch) setScreenLoaderProgress(60);
      const pdf = await generatePDFFromElement("hotel-kundli-pdf-render", fileName, true, {
        skipAutoNotify: true
      });

      try {
        const arrayBuf = pdf.output("arraybuffer");
        const blob = new Blob([arrayBuf], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);
        setKundliPdfUrl(blobUrl);
      } catch { }

      setPdfDownloadReady(true);
      setPdfProgress(100);
      if (!isPartOfBatch) setScreenLoaderProgress(100);
      setPdfStageText(PDF_STAGES[selectedLang]?.done || PDF_STAGES.en.done);

      // Relaxed Download Lock: up to 3 downloads per file per order
      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, kundli: nextCount };
        try {
          sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next));
        } catch { }
        return next;
      });

      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, kundli: true };
          try {
            sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "kundli",
        pdfTypeLabel: "Pandit Palette Baggona Janma Kundali PDF",
        pageCount: pdf ? pdf.getNumberOfPages() : 8
      });
    } catch (pdfErr: any) {
      console.error("Kundli PDF Generation error:", pdfErr);
      alert(`Kundli PDF download error: ${pdfErr?.message || "Please try again."}`);
    } finally {
      setIsGeneratingPdf(false);
      if (!isPartOfBatch) {
        closeScreenLoader();
      }
    }
  };

  // 3. Download Sacred Gokarna Remedy & Parihara PDF (Available in ₹450 Package, up to 3 downloads)
  const handleDownloadRemedyPdf = async (isPartOfBatch = false) => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.remedy || 0;
    if (currentCount >= 3 || downloadedPdfs.all) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }

    setIsGeneratingPdf(true);
    setPdfProgress(40);
    setPdfStageText(ui.generatingRemedyPdfStage);
    if (!isPartOfBatch) {
      triggerScreenLoader("pdf_download_remedy", undefined, { progress: 40 });
    }

    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      const fileName = `Baggona_Gokarna_Remedy_Dossier_${selectedLang.toUpperCase()}_${cleanName}.pdf`;

      if (!isPartOfBatch) setScreenLoaderProgress(70);
      const pdf = await generatePDFFromElement("hotel-remedy-pdf-render", fileName, true, {
        skipAutoNotify: true
      });

      try {
        const arrayBuf = pdf.output("arraybuffer");
        const blob = new Blob([arrayBuf], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);
        setRemedyPdfUrl(blobUrl);
      } catch { }

      setPdfDownloadReady(true);
      setPdfProgress(100);
      if (!isPartOfBatch) setScreenLoaderProgress(100);
      setPdfStageText(PDF_STAGES[selectedLang]?.done || PDF_STAGES.en.done);

      // Relaxed Download Lock: up to 3 downloads per file per order
      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, remedy: nextCount };
        try {
          sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next));
        } catch { }
        return next;
      });

      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, remedy: true };
          try {
            sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "remedy",
        pdfTypeLabel: "Pandit Palette Sacred Gokarna Remedy Dossier PDF",
        pageCount: pdf ? pdf.getNumberOfPages() : 4
      });
    } catch (pdfErr: any) {
      console.error("Remedy PDF Generation error:", pdfErr);
      alert(`Remedy PDF download error: ${pdfErr?.message || "Please try again."}`);
    } finally {
      setIsGeneratingPdf(false);
      if (!isPartOfBatch) {
        closeScreenLoader();
      }
    }
  };

  // 4. Download Complete Package (All remaining PDFs sequentially, up to 3 downloads each)
  const handleDownloadAllPdfs = async () => {
    if (!(await ensurePaymentVerified())) return;
    const isCurrentTier = selectedPackage === "current_250" || selectedPackage === "current_remedy_350";
    const includesRemedy = selectedPackage === "remedy_450" || selectedPackage === "current_remedy_350";
    const isAllDone =
      Boolean(downloadedPdfs.all) ||
      ((isCurrentTier ? (downloadCounts.currentLife || 0) >= 3 : (downloadCounts.fiveYear || 0) >= 3) &&
        (downloadCounts.kundli || 0) >= 3 &&
        (!includesRemedy || (downloadCounts.remedy || 0) >= 3));
    if (isAllDone) {
      alert(ui.allAlreadyDownloadedAlert);
      return;
    }

    triggerScreenLoader("pdf_download_all", undefined, { progress: 10 });
    try {
      if (isCurrentTier) {
        if ((downloadCounts.currentLife || 0) < 3) {
          await handleDownloadCurrentLifePdf(true);
        }
      } else if ((downloadCounts.fiveYear || 0) < 3) {
        await handleDownload5YearPdf(true);
      }
      setScreenLoaderProgress(45);
      await new Promise((r) => setTimeout(r, 600));

      if ((downloadCounts.kundli || 0) < 3) {
        await handleDownloadKundliPdf(true);
      }
      setScreenLoaderProgress(75);

      if (includesRemedy && (downloadCounts.remedy || 0) < 3) {
        await new Promise((r) => setTimeout(r, 600));
        await handleDownloadRemedyPdf(true);
        setScreenLoaderProgress(95);
      }

      setScreenLoaderProgress(100);
      await new Promise((r) => setTimeout(r, 400));
    } catch (batchErr: any) {
      console.error("Batch download error:", batchErr);
      alert(`Download error: ${batchErr?.message || "Please retry downloading individually."}`);
    } finally {
      closeScreenLoader();
    }
  };

  // 5. Download ₹149 Express Walk-In Prashna + Sankhya + Samudrika PDF
  const handleDownloadExpressWalkInPdf = async () => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.express || 0;
    if (currentCount >= 3 || downloadedPdfs.express) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }
    if (!expressPdfRef.current || !expressPdfPayload) {
      alert("Express PDF template preparing. Please retry.");
      return;
    }
    setIsGeneratingPdf(true);
    triggerScreenLoader("pdf_download_5year", undefined, { progress: 40 });
    try {
      const cleanName = (devoteeName || "Guest").replace(/\s+/g, "_");
      const fileName = `Pandit_Palette_Prashna_Samudrika_Express_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
      const pdf = await captureHotelExpressWalkInPdf(expressPdfRef.current, fileName, true);
      try {
        const arrayBuf = pdf.output("arraybuffer");
        const blob = new Blob([arrayBuf], { type: "application/pdf" });
        setExpressPdfUrl(URL.createObjectURL(blob));
      } catch { }
      setPdfDownloadReady(true);
      setScreenLoaderProgress(100);

      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, express: nextCount };
        try {
          sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next));
        } catch { }
        return next;
      });
      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, express: true };
          try {
            sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "express",
        pdfTypeLabel: "Pandit Palette ₹149 Express Walk-In Prashna & Samudrika PDF",
        pageCount: pdf ? pdf.getNumberOfPages() : 3
      });
    } catch (err: any) {
      alert(`Express PDF error: ${err?.message || "Please retry."}`);
    } finally {
      setIsGeneratingPdf(false);
      closeScreenLoader();
    }
  };

  // 5B. Standalone Mobile Service Runners (Hasta Samudrika ₹150, Mukha Samudrika ₹150, Prashna Shastra ₹200)
  const syncStandaloneOrderFirestore = (pkg: HotelPackageType, amt: number) => {
    const upiUri = getHotelPaymentUpiUri(amt, activeOrderId);
    void saveHotelOrderInitiated({
      id: activeOrderId,
      orderId: activeOrderId,
      tableNumber: tableNumber || "1",
      hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
      devoteeName: devoteeName.trim() || "Hotel Guest",
      amountInr: amt,
      packageType: pkg,
      status: "INITIATED",
      selectedLang,
      paymentLink: upiUri,
      paymentId: `PAY_${activeOrderId}`,
      placeName: selectedCityName,
      latitude,
      longitude,
      gender,
      createdAt: new Date().toISOString()
    });
  };

  const handleAnalyzeStandalonePalm = async () => {
    if (!devoteeName.trim()) {
      alert(ui.nameRequiredError);
      return;
    }
    if (!palmPhotoDataUrl) {
      alert(pick7({
        kn: "ದಯವಿಟ್ಟು ಮೊದಲು ನಿಮ್ಮ ಹಸ್ತದ ಫೋಟೋ ಸೆರೆಹಿಡಿಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        en: "Please capture or upload a clear photo of your palm first.",
        hi: "कृपया पहले अपनी हथेली की स्पष्ट फोटो लें या अपलोड करें।",
        mr: "कृपया आधी तळहाताचा स्पष्ट फोटो काढा किंवा अपलोड करा.",
        te: "దయచేసి ముందుగా మీ అరచేతి ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి.",
        ta: "முதலில் உங்கள் உள்ளங்கை புகைப்படத்தை எடுக்கவும் அல்லது பதிவேற்றவும்.",
        ml: "ദയവായി ആദ്യം നിങ്ങളുടെ കൈപ്പത്തിയുടെ ഫോട്ടോ എടുക്കുകയോ അപ്‌ലോഡ് ചെയ്യുകയോ ചെയ്യുക."
      }, m25SevenLang));
      return;
    }

    const palmSignature: HotelPersonSignatureInput = {
      serviceMode: "hasta_samudrika",
      guestName: devoteeName.trim(),
      gender,
      handSide,
      photoDigest: buildPhotoDigestForQuota(palmPhotoDataUrl)
    };

    setFreeQuotaError(null);
    const freeQuotaCheck = await checkHotelFreePreviewQuota({
      isPaymentVerified,
      isPaidFamilyUpsell,
      familyPreviewCreditsRemaining: familyPreviewCredits,
      personSignature: palmSignature
    });
    if (!freeQuotaCheck.allowed) {
      setSelectedPackage("palm_150");
      setFreeQuotaError(getFreeQuotaExhaustedMessage(m25SevenLang, freeQuotaCheck.ip, freeQuotaCheck.reason));
      setShowPaymentSection(true);
      setTimeout(() => {
        document.getElementById("hotel-free-quota-banner")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 90);
      return;
    }

    setIsCalculating(true);
    triggerScreenLoader("antaranga_calc", undefined, { progress: 35 });
    try {
      const activeGeminiKey = useAppStore.getState?.()?.geminiApiKey || "";
      const res = await executePalmReading(
        palmPhotoDataUrl,
        handSide,
        devoteeName.trim(),
        selectedLang,
        activeGeminiKey,
        undefined,
        undefined,
        undefined,
        gender === "female" ? "Female" : "Male"
      );
      setPalmResult(res);
      if (!isPaymentVerified) {
        setSelectedPackage("palm_150");
        syncStandaloneOrderFirestore("palm_150", HOTEL_PALM_PRICE_INR);
        if (isPaidFamilyUpsell && familyPreviewCredits > 0) {
          setFamilyPreviewCredits((prev) => Math.max(0, prev - 1));
          setIsPaidFamilyUpsell(false);
        } else {
          void markHotelFreePreviewConsumed({
            ip: freeQuotaCheck.ip,
            deviceId: freeQuotaCheck.deviceId,
            serviceUsed: "hasta_samudrika",
            hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
            tableNumber: tableNumber || "1",
            guestName: devoteeName.trim(),
            personSignature: palmSignature
          });
        }
      }
      setScreenLoaderProgress(100);
      setTimeout(() => {
        document.getElementById("standalone-service-preview")?.scrollIntoView({ behavior: "smooth" });
      }, 160);
    } catch (err) {
      console.error("Standalone palm reading error:", err);
      alert(ui.calcError);
    } finally {
      setIsCalculating(false);
      closeScreenLoader();
    }
  };

  const handleAnalyzeStandaloneFace = async () => {
    if (!devoteeName.trim()) {
      alert(ui.nameRequiredError);
      return;
    }
    if (!facePhotoDataUrl) {
      alert(pick7({
        kn: "ದಯವಿಟ್ಟು ಮೊದಲು ನಿಮ್ಮ ಮುಖದ ಸೆಲ್ಫಿ ತೆಗೆಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        en: "Please capture or upload a clear front-facing photo first.",
        hi: "कृपया पहले अपनी स्पष्ट सामने की फोटो लें या अपलोड करें।",
        mr: "कृपया आधी तुमचा स्पष्ट सेल्फी फोटो काढा किंवा अपलोड करा.",
        te: "దయచేసి ముందుగా మీ ముఖం ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి.",
        ta: "முதலில் உங்கள் முகப் புகைப்படத்தை எடுக்கவும் அல்லது பதிவேற்றவும்.",
        ml: "ദയവായി ആദ്യം നിങ്ങളുടെ മുഖത്തിന്റെ ഫോട്ടോ എടുക്കുകയോ അപ്‌ലോഡ് ചെയ്യുകയോ ചെയ്യുക."
      }, m25SevenLang));
      return;
    }

    const faceSignature: HotelPersonSignatureInput = {
      serviceMode: "mukha_samudrika",
      guestName: devoteeName.trim(),
      gender,
      photoDigest: buildPhotoDigestForQuota(facePhotoDataUrl)
    };

    setFreeQuotaError(null);
    const freeQuotaCheck = await checkHotelFreePreviewQuota({
      isPaymentVerified,
      isPaidFamilyUpsell,
      familyPreviewCreditsRemaining: familyPreviewCredits,
      personSignature: faceSignature
    });
    if (!freeQuotaCheck.allowed) {
      setSelectedPackage("face_150");
      setFreeQuotaError(getFreeQuotaExhaustedMessage(m25SevenLang, freeQuotaCheck.ip, freeQuotaCheck.reason));
      setShowPaymentSection(true);
      setTimeout(() => {
        document.getElementById("hotel-free-quota-banner")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 90);
      return;
    }

    setIsCalculating(true);
    triggerScreenLoader("antaranga_calc", undefined, { progress: 35 });
    try {
      const activeGeminiKey = useAppStore.getState?.()?.geminiApiKey || "";
      const res = await executeFaceReading(
        facePhotoDataUrl,
        devoteeName.trim(),
        selectedLang,
        activeGeminiKey
      );
      setFaceResult(res);
      if (!isPaymentVerified) {
        setSelectedPackage("face_150");
        syncStandaloneOrderFirestore("face_150", HOTEL_FACE_PRICE_INR);
        if (isPaidFamilyUpsell && familyPreviewCredits > 0) {
          setFamilyPreviewCredits((prev) => Math.max(0, prev - 1));
          setIsPaidFamilyUpsell(false);
        } else {
          void markHotelFreePreviewConsumed({
            ip: freeQuotaCheck.ip,
            deviceId: freeQuotaCheck.deviceId,
            serviceUsed: "mukha_samudrika",
            hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
            tableNumber: tableNumber || "1",
            guestName: devoteeName.trim(),
            personSignature: faceSignature
          });
        }
      }
      setScreenLoaderProgress(100);
      setTimeout(() => {
        document.getElementById("standalone-service-preview")?.scrollIntoView({ behavior: "smooth" });
      }, 160);
    } catch (err) {
      console.error("Standalone face reading error:", err);
      alert(ui.calcError);
    } finally {
      setIsCalculating(false);
      closeScreenLoader();
    }
  };

  const handleAnalyzeStandalonePrashna = async () => {
    if (!devoteeName.trim()) {
      alert(ui.nameRequiredError);
      return;
    }

    const prashnaSignature: HotelPersonSignatureInput = {
      serviceMode: "prashna_shastra",
      guestName: devoteeName.trim(),
      gender,
      placeName: selectedCityName,
      prashnaDomain,
      horarySeedNumber
    };

    setFreeQuotaError(null);
    const freeQuotaCheck = await checkHotelFreePreviewQuota({
      isPaymentVerified,
      isPaidFamilyUpsell,
      familyPreviewCreditsRemaining: familyPreviewCredits,
      personSignature: prashnaSignature
    });
    if (!freeQuotaCheck.allowed) {
      setSelectedPackage("prashna_200");
      setFreeQuotaError(getFreeQuotaExhaustedMessage(m25SevenLang, freeQuotaCheck.ip, freeQuotaCheck.reason));
      setShowPaymentSection(true);
      setTimeout(() => {
        document.getElementById("hotel-free-quota-banner")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 90);
      return;
    }

    setIsCalculating(true);
    triggerScreenLoader("antaranga_calc", undefined, { progress: 35 });
    try {
      const todayIso = new Date().toISOString().split("T")[0];
      const syntheticKundli = calculateKundli({
        name: devoteeName.trim(),
        birthDate: todayIso,
        birthTime: `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`,
        latitude,
        longitude,
        gender: gender === "female" ? "Female" : "Male"
      });
      const sankhya = buildChandraSankhyaProfile(devoteeName.trim(), todayIso, syntheticKundli, m25SevenLang);
      setSankhyaProfile(sankhya);

      const deepPrashna = computeDeepPrashnaHoraryReading({
        devoteeName: devoteeName.trim(),
        questionDomain: prashnaDomain,
        horaryNumber: horarySeedNumber,
        latitude,
        longitude,
        lang: m25SevenLang
      });
      setPrashnaResult(deepPrashna);

      const activeGeminiKey = useAppStore.getState?.()?.geminiApiKey || "";
      const aiParas = await generateExpressWalkInAiNarrative({
        devoteeName: devoteeName.trim(),
        lang: m25SevenLang,
        prashna: deepPrashna,
        sankhya,
        apiKey: activeGeminiKey
      });
      setStandalonePrashnaPayload({
        devoteeName: devoteeName.trim(),
        lang: m25SevenLang,
        tableNumber: tableNumber || "1",
        hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
        generatedDateStr: todayIso,
        placeName: selectedCityName,
        prashna: deepPrashna,
        sankhya,
        aiParagraphs: aiParas
      });
      if (!isPaymentVerified) {
        setSelectedPackage("prashna_200");
        syncStandaloneOrderFirestore("prashna_200", HOTEL_PRASHNA_PRICE_INR);
        if (isPaidFamilyUpsell && familyPreviewCredits > 0) {
          setFamilyPreviewCredits((prev) => Math.max(0, prev - 1));
          setIsPaidFamilyUpsell(false);
        } else {
          void markHotelFreePreviewConsumed({
            ip: freeQuotaCheck.ip,
            deviceId: freeQuotaCheck.deviceId,
            serviceUsed: "prashna_shastra",
            hotelName: hotelName || DEFAULT_HOTEL_FULL_NAME,
            tableNumber: tableNumber || "1",
            guestName: devoteeName.trim(),
            personSignature: prashnaSignature
          });
        }
      }
      setScreenLoaderProgress(100);
      setTimeout(() => {
        document.getElementById("standalone-service-preview")?.scrollIntoView({ behavior: "smooth" });
      }, 160);
    } catch (err) {
      console.error("Standalone prashna reading error:", err);
      alert(ui.calcError);
    } finally {
      setIsCalculating(false);
      closeScreenLoader();
    }
  };

  const handleDownloadPalmPdf = async () => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.palm || 0;
    if (currentCount >= 3 || downloadedPdfs.palm) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }
    if (!palmResult) {
      alert("Please analyze palm first.");
      return;
    }
    setIsGeneratingPdf(true);
    triggerScreenLoader("pdf_download_kundli", undefined, { progress: 40 });
    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      const fileName = `Baggona_Hasta_Samudrika_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
      const pdf = await generatePDFFromElement("hotel-palm-pdf-render", fileName, true, {
        skipAutoNotify: true
      });
      try {
        const blob = new Blob([pdf.output("arraybuffer")], { type: "application/pdf" });
        setPalmPdfUrl(URL.createObjectURL(blob));
      } catch { }
      setPdfDownloadReady(true);
      setScreenLoaderProgress(100);
      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, palm: nextCount };
        try { sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next)); } catch { }
        return next;
      });
      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, palm: true };
          try { sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next)); } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "palm",
        pdfTypeLabel: "Pandit Palette Hasta Samudrika Palm Reading PDF",
        pageCount: pdf ? pdf.getNumberOfPages() : 3
      });
    } catch (err: any) {
      alert(`Palm PDF error: ${err?.message || "Please retry."}`);
    } finally {
      setIsGeneratingPdf(false);
      closeScreenLoader();
    }
  };

  const handleDownloadFacePdf = async () => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.face || 0;
    if (currentCount >= 3 || downloadedPdfs.face) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }
    if (!faceResult) {
      alert("Please analyze face first.");
      return;
    }
    setIsGeneratingPdf(true);
    triggerScreenLoader("pdf_download_kundli", undefined, { progress: 40 });
    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      const fileName = `Baggona_Mukha_Samudrika_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
      const pdf = await generatePDFFromElement("hotel-face-pdf-render", fileName, true, {
        skipAutoNotify: true
      });
      try {
        const blob = new Blob([pdf.output("arraybuffer")], { type: "application/pdf" });
        setFacePdfUrl(URL.createObjectURL(blob));
      } catch { }
      setPdfDownloadReady(true);
      setScreenLoaderProgress(100);
      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, face: nextCount };
        try { sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next)); } catch { }
        return next;
      });
      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, face: true };
          try { sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next)); } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "face",
        pdfTypeLabel: "Pandit Palette Mukha Samudrika Face Reading PDF",
        pageCount: pdf ? pdf.getNumberOfPages() : 3
      });
    } catch (err: any) {
      alert(`Face PDF error: ${err?.message || "Please retry."}`);
    } finally {
      setIsGeneratingPdf(false);
      closeScreenLoader();
    }
  };

  const handleDownloadPrashnaPdf = async () => {
    if (!(await ensurePaymentVerified())) return;
    const currentCount = downloadCounts.prashna || 0;
    if (currentCount >= 3 || downloadedPdfs.prashna) {
      alert(ui.alreadyDownloadedAlert);
      return;
    }
    if (!prashnaPdfRef.current || !standalonePrashnaPayload) {
      alert("Please analyze Prashna first.");
      return;
    }
    setIsGeneratingPdf(true);
    triggerScreenLoader("pdf_download_5year", undefined, { progress: 40 });
    try {
      const cleanName = (devoteeName || "Devotee").replace(/\s+/g, "_");
      const fileName = `Baggona_Prashna_Shastra_${selectedLang.toUpperCase()}_${cleanName}.pdf`;
      const pdf = await captureHotelPrashnaPdf(prashnaPdfRef.current, fileName, true);
      try {
        const blob = new Blob([pdf.output("arraybuffer")], { type: "application/pdf" });
        setPrashnaPdfUrl(URL.createObjectURL(blob));
      } catch { }
      setPdfDownloadReady(true);
      setScreenLoaderProgress(100);
      const nextCount = currentCount + 1;
      setDownloadCounts((prev) => {
        const next = { ...prev, prashna: nextCount };
        try { sessionStorage.setItem(`baggona_hotel_download_counts_${activeOrderId}`, JSON.stringify(next)); } catch { }
        return next;
      });
      if (nextCount >= 3) {
        setDownloadedPdfs((prev) => {
          const next = { ...prev, prashna: true };
          try { sessionStorage.setItem(`baggona_hotel_downloads_${activeOrderId}`, JSON.stringify(next)); } catch { }
          return next;
        });
      }
      await recordAndNotifyHotelDownload({
        fileKey: "prashna",
        pdfTypeLabel: "Pandit Palette Prashna Shastra Complete PDF",
        pageCount: pdf ? pdf.getNumberOfPages() : 3
      });
    } catch (err: any) {
      alert(`Prashna PDF error: ${err?.message || "Please retry."}`);
    } finally {
      setIsGeneratingPdf(false);
      closeScreenLoader();
    }
  };

  // 6. Open PDF in New Tab (Safe for iPhone Safari popup blocker & direct viewing)
  const handleOpenInNewTab = async (
    pdfType: "currentLife" | "fiveYear" | "kundli" | "remedy" | "express" | "palm" | "face" | "prashna"
  ) => {
    if (!(await ensurePaymentVerified())) return;

    if (pdfType === "currentLife") {
      if (currentPdfUrl) window.open(currentPdfUrl, "_blank");
      else await handleDownloadCurrentLifePdf();
    } else if (pdfType === "palm") {
      if (palmPdfUrl) window.open(palmPdfUrl, "_blank");
      else await handleDownloadPalmPdf();
    } else if (pdfType === "face") {
      if (facePdfUrl) window.open(facePdfUrl, "_blank");
      else await handleDownloadFacePdf();
    } else if (pdfType === "prashna") {
      if (prashnaPdfUrl) window.open(prashnaPdfUrl, "_blank");
      else await handleDownloadPrashnaPdf();
    } else if (pdfType === "express") {
      if (expressPdfUrl) {
        window.open(expressPdfUrl, "_blank");
      } else {
        await handleDownloadExpressWalkInPdf();
      }
    } else if (pdfType === "fiveYear") {
      if (fiveYearPdfUrl) {
        window.open(fiveYearPdfUrl, "_blank");
      } else {
        await handleDownload5YearPdf();
      }
    } else if (pdfType === "kundli") {
      if (kundliPdfUrl) {
        window.open(kundliPdfUrl, "_blank");
      } else {
        await handleDownloadKundliPdf();
      }
    } else if (pdfType === "remedy") {
      if (remedyPdfUrl) {
        window.open(remedyPdfUrl, "_blank");
      } else {
        await handleDownloadRemedyPdf();
      }
    }
  };

  // 7. Start Family Member at This Table Upsell (₹250 special table offer)
  const handleStartFamilyUpsell = () => {
    setServiceMode("kundli");
    setDevoteeName("");
    setGender("male");
    setBirthDate("");
    setBirthTime("");
    setIsTimeUnknown(false);
    setTimePrecision("exact");
    setResolvedBtrLabel(undefined);
    setPrashnaResult(null);
    setSankhyaProfile(null);
    setStandalonePrashnaPayload(null);
    setPalmPhotoDataUrl(null);
    setFacePhotoDataUrl(null);
    setPalmValidationMsg(null);
    setFaceValidationMsg(null);
    setPalmResult(null);
    setFaceResult(null);
    setExpressPdfPayload(null);
    setExpressPdfUrl(null);
    setPalmPdfUrl(null);
    setFacePdfUrl(null);
    setPrashnaPdfUrl(null);
    setSelectedCityName("Gokarna");
    setCustomCitySearch("");
    setComputedKundli(null);
    setSecretResult(null);
    setFiveYearPayload(null);
    setMaster25Payload(null);
    const hasVerifiedPaidOrder = Object.keys(paidByServiceMode).length > 0;
    setIsPaidFamilyUpsell(hasVerifiedPaidOrder);
    setFamilyPreviewCredits(hasVerifiedPaidOrder ? 1 : 0);
    setFreeQuotaError(null);
    setSelectedPackage("family_250");

    const newOrderId = generateHotelOrderId(tableNumber || "1");
    orderIdsByServiceModeRef.current.kundli = newOrderId;
    orderIdsByKundliPkgRef.current = { family_250: newOrderId };
    setPaidByServiceMode((prev) => {
      const next = { ...prev };
      delete next.kundli;
      return next;
    });
    setPaidByKundliPkg({});
    consultCreatedForOrderRef.current = null;
    calendarCreatedForOrderRef.current = null;
    notifiedSpecialUnlockOrderRef.current = null;
    setGeneratedConsultUrl(null);
    setGeneratedConsultQrDataUrl(null);
    setCalendar30DirectUrl(null);
    setCalendar30SanctumUrl(null);
    setCalendar30QrDataUrl(null);
    setCalendar30RhythmDays([]);
    setActiveOrderId(newOrderId);
    setIsPaymentVerified(false);
    setPaymentClaimStatus("IDLE");
    setClaimNoticeMsg(null);
    setVerifiedTxnId("");
    setEnteredUtr("");
    setDownloadedPdfs({});
    setDownloadCounts({});
    setFiveYearPdfUrl(null);
    setKundliPdfUrl(null);
    setRemedyPdfUrl(null);
    setHasClickedPaymentApp(false);
    setReturnedFromPaymentApp(false);

    setTimeout(() => {
      const formEl = document.getElementById("birth-form");
      if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth" });
      }
    }, 120);
  };


  const currentCities = QUICK_CITIES_BY_LANG[selectedLang] || QUICK_CITIES_BY_LANG.en;

  // ═════════════════════════════════════════════════════════════════════════
  // SCREEN 1: DEDICATED WHOLE-PAGE LANGUAGE SELECTION FIRST VIEW
  // ═════════════════════════════════════════════════════════════════════════
  if (!isLanguageConfirmed) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#FFFDF7] via-[#FFF9EC] to-[#FFF3DE] text-stone-900 font-sans selection:bg-amber-300 selection:text-amber-950 flex flex-col justify-between relative overflow-x-hidden">
        {/* Background Rotating Mandalas */}
        <AmbientRotatingMandalaWatermark />

        {/* Top Gold Gradient Bar with Shimmer */}
        <div className="relative z-10 h-1.5 bg-gradient-to-r from-amber-600 via-yellow-400 via-amber-300 to-amber-600 w-full shadow-sm" />

        {/* Central Language Selection Portal */}
        <div className="relative z-10 max-w-xl mx-auto px-4 py-8 sm:py-12 flex-1 flex flex-col justify-center space-y-6 text-center">
          {/* Rotating Surya Emblem + Temple Invocation */}
          <div className="flex flex-col items-center justify-center gap-3">
            <RotatingSuryaKalachakra size={64} />
            <div className="text-xs tracking-widest text-amber-900 font-serif font-black uppercase flex items-center justify-center gap-2">
              <span className="inline-block animate-spin-slow text-amber-700 text-xs">☸</span>
              <span>{ui.topMantra}</span>
              <span className="inline-block animate-spin-slow text-amber-700 text-xs">☸</span>
            </div>
          </div>

          {/* Sanctuary Identity: Pure Baggona Panchanga by default on public QR scans */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/90 border-2 border-amber-300/80 text-amber-950 text-xs font-bold shadow-sm">
              <span>{isHotelTableContext ? "🍽️" : "🕉️"}</span>
              <span>{activePortalBrandName}</span>
              {tableNumber && (
                <span className="bg-amber-600 text-white px-2 py-0.5 rounded-full font-black text-[10px]">
                  {ui.tableLabel} {tableNumber}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-amber-950 font-serif">
              {ui.langSelectHeader}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed font-medium">
              {ui.langSelectSubtitle}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-900 text-[11px] font-bold">
              <span>✨</span>
              <span>తెలుగు • தமிழ் • ಕನ್ನಡ • English — 100% Free Live Insights</span>
            </div>
          </div>

          {/* 7-Language Interactive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left">
            {ANTARANGA_LANGUAGES.map((l) => {
              const isSelected = selectedLang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    if (selectedLang !== l.code) {
                      triggerScreenLoader("language_switch", 450);
                      setSelectedLang(l.code);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer ${isSelected
                    ? "bg-gradient-to-r from-amber-100/95 via-amber-50 to-amber-100/95 border-[#D4AF37] shadow-[0_6px_24px_rgba(217,119,6,0.18)] scale-[1.02]"
                    : "bg-white/95 border-amber-200/80 hover:border-amber-400 hover:bg-amber-50/70 shadow-sm"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">
                      {l.code === "kn" ? "🟡" : l.code === "hi" ? "🟠" : l.code === "te" ? "🟢" : l.code === "ta" ? "🟣" : l.code === "ml" ? "🔵" : l.code === "mr" ? "🔴" : "🌐"}
                    </span>
                    <div>
                      <div className="text-base font-black text-amber-950 font-serif">
                        {l.nativeName}
                      </div>
                      <div className="text-[11px] text-stone-500 font-medium">
                        {l.englishName}
                      </div>
                    </div>
                  </div>

                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? "border-[#D4AF37] bg-amber-500" : "border-stone-300 bg-stone-100"
                    }`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Continue Action Button with Astrological Screen Loader */}
          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                triggerScreenLoader("language_init", 700);
                setTimeout(() => {
                  setIsLanguageConfirmed(true);
                }, 700);
              }}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white font-black text-base tracking-wide shadow-xl shadow-amber-600/30 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{ui.startReadingBtn}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="relative z-10 py-4 text-center text-[11px] text-stone-500 border-t border-amber-200/80 font-serif">
          {ui.footerSanctum}
        </footer>

        {/* Full-Screen Astrological Screen Loader for Screen 1 */}
        <AntarangaAstrologicalScreenLoader
          isOpen={screenLoaderOpen}
          stage={screenLoaderStage}
          lang={selectedLang}
          customTitle={screenLoaderTitle}
          customMessage={screenLoaderMessage}
          devoteeName={devoteeName}
          progressPercent={screenLoaderProgress}
        />
      </div>
    );
  }

  // ═════════════════════════════════════════════════════════════════════════
  // SCREEN 2: DEVOTEE FORM, DARK SECRET, PACKAGE SELECTION & PAYMENT GATE
  // ═════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFDF7] via-[#FFF9EC] to-[#FFF3DE] text-stone-900 font-sans selection:bg-amber-300 selection:text-amber-950 relative overflow-x-hidden">
      {/* Background Rotating Mandalas */}
      <AmbientRotatingMandalaWatermark />

      {/* Top Gold Bar with Shimmer */}
      <div className="relative z-10 h-1.5 bg-gradient-to-r from-amber-600 via-yellow-400 via-amber-300 to-amber-600 w-full shadow-sm" />

      {/* Hotel & Table Welcome Banner */}
      <header className="relative z-10 max-w-2xl mx-auto px-4 pt-4 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
          <div className="flex items-center gap-2.5">
            <RotatingSuryaKalachakra size={44} />
            <div>
              <div className="text-xs tracking-wider text-amber-900 font-serif font-black uppercase flex items-center gap-1.5">
                <span className="inline-block animate-spin-slow text-amber-700 text-[10px]">☸</span>
                <span>{ui.topMantra}</span>
              </div>
              <h1 className="text-lg font-black text-amber-950 font-serif">
                {isHotelTableContext ? (hotelName ? hotelName : ui.defaultSanctuaryTitle) : PUBLIC_PANCHANGA_BRAND_NAME}
                {tableNumber && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {ui.tableLabel} {tableNumber}
                  </span>
                )}
              </h1>
            </div>
          </div>

          {/* Change Language Button + 7-Language Pills */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerScreenLoader("language_switch", 600);
                setTimeout(() => setIsLanguageConfirmed(false), 600);
              }}
              className="text-[11px] font-bold text-amber-900 hover:text-amber-950 bg-white px-2.5 py-1.5 rounded-xl border-2 border-amber-300 hover:border-amber-400 shadow-sm transition cursor-pointer"
            >
              {ui.changeLangBtn}
            </button>
            <div className="flex flex-wrap items-center gap-1 bg-amber-100/70 border border-amber-300 rounded-xl p-1 text-xs shadow-inner">
              {ANTARANGA_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    if (selectedLang !== l.code) {
                      triggerScreenLoader("language_switch", 550);
                      setSelectedLang(l.code);
                    }
                  }}
                  className={`px-2 py-1 rounded-lg font-medium transition cursor-pointer ${selectedLang === l.code
                    ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold shadow-sm"
                    : "text-stone-700 hover:text-amber-900"
                    }`}
                >
                  {l.nativeName}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 max-w-2xl mx-auto px-4 py-4 space-y-6">
        {/* Hero Section */}
        <div className="text-center space-y-2 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 border border-amber-300 text-amber-900 text-xs font-bold shadow-sm">
            <span className="inline-block animate-spin-slow text-amber-700">☸</span>
            <span>
              {isHotelTableContext
                ? ui.freeBannerBadge
                : pick7(
                    {
                      kn: "✨ ೧೦೦% ಉಚಿತ ಅಧಿಕೃತ ಬಗ್ಗೋಣ ಜನ್ಮ ಕುಂಡಲಿ & ಅಂತರಂಗ ಸತ್ಯ ದರ್ಶನ",
                      en: "✨ Reveal Your Authentic Baggona Janma Kundali & Soul Truth • 100% Free",
                      hi: "✨ प्रामाणिक बग्गोण जन्म कुंडली एवं अंतरंग सत्य जानें • 100% मुफ़्त",
                      mr: "✨ अचूक बग्गोण जन्म कुंडली व अंतरंग सत्य जाणून घ्या • १००% मोफत",
                      te: "✨ మీ అసలైన బగ్గోణ జన్మ కుండలి & అంతరంగ సత్యం • 100% ఉచితం",
                      ta: "✨ உங்கள் உண்மையான பக்கோணா ஜென்ம குண்டலி & ஆத்ம ரகசியம் • 100% இலவசம்",
                      ml: "✨ നിങ്ങളുടെ ആധികാരിക ബഗ്ഗോണ ജന്മകുണ്ഡലി & അന്തരംഗ സത്യം • 100% സൗജന്യം"
                    },
                    m25SevenLang
                  )}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-amber-950 font-serif">
            {ui.heroTitle}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed font-medium">
            {ui.heroSubtitle}
          </p>
        </div>

        {/* ── JANMA KUNDALI ONLY: Samudrika & Prashna Shastra Modes Hidden/Commented Out Per Launch Spec ── */}
        {false && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {([
            {
              id: "hasta_samudrika" as HotelServiceMode,
              icon: "✋",
              badge: pick7({ kn: "ಉಚಿತ", en: "FREE", hi: "मुफ़्त", mr: "मोफत", te: "ఉచితం", ta: "இலவசம்", ml: "സൗജന്യം" }, m25SevenLang),
              title: pick7({ kn: "ಹಸ್ತ / ಕೈ ಸಾಮುದ್ರಿಕ", en: "Hasta Samudrika", hi: "हस्त सामुद्रिक", mr: "हस्त सामुद्रिक", te: "హస్త సాముద్రికం", ta: "ஹஸ்த சாமுத்ரிகா", ml: "ഹസ്തസാമുദ്രികം" }, m25SevenLang),
              sub: pick7({ kn: "ಅಂಗೈ ರೇಖೆ • ಉಚಿತ ದರ್ಶನ", en: "Palm Reading • Free", hi: "हथेली फोटो • मुफ़्त", mr: "तळहात • मोफत झलक", te: "అరచేయి • ఉచితం", ta: "கைரேகை • இலவசம்", ml: "കൈരേഖ • സൗജന്യം" }, m25SevenLang)
            },
            {
              id: "mukha_samudrika" as HotelServiceMode,
              icon: "👤",
              badge: pick7({ kn: "ಉಚಿತ", en: "FREE", hi: "मुफ़्त", mr: "मोफत", te: "ఉచితం", ta: "இலவசம்", ml: "സൗജന്യം" }, m25SevenLang),
              title: pick7({ kn: "ಮುಖ ಸಾಮುದ್ರಿಕ", en: "Mukha Samudrika", hi: "मुख सामुद्रिक", mr: "मुख सामुद्रिक", te: "ముఖ సాముద్రికం", ta: "முக சாமுத்ரிகா", ml: "മുഖസാമുദ്രികം" }, m25SevenLang),
              sub: pick7({ kn: "ಮುಖ ಲಕ್ಷಣ • ಉಚಿತ ದರ್ಶನ", en: "Face Reading • Free", hi: "चेहरा फोटो • मुफ़्त", mr: "चेहरा • मोफत झलक", te: "ముఖం • ఉచితం", ta: "முகம் • இலவசம்", ml: "മുഖം • സൗജന്യം" }, m25SevenLang)
            },
            {
              id: "prashna_shastra" as HotelServiceMode,
              icon: "🔮",
              badge: pick7({ kn: "ಉಚಿತ", en: "FREE", hi: "मुफ़्त", mr: "मोफत", te: "ఉచితం", ta: "இலவசம்", ml: "സൗജന്യം" }, m25SevenLang),
              title: pick7({ kn: "ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ", en: "Prashna Shastra", hi: "प्रश्न शास्त्र", mr: "प्रश्न शास्त्र", te: "ప్రశ్న శాస్త్రం", ta: "பிரசன்ன சாஸ்திரம்", ml: "പ്രശ്നശാസ്ത്രം" }, m25SevenLang),
              sub: pick7({ kn: "೧–೧೦೮ ಪ್ರಶ್ನೆ • ಉಚಿತ", en: "1–108 Question • Free", hi: "१–१०८ प्रश्न • मुफ़्त", mr: "१–१०८ प्रश्न • मोफत", te: "1–108 ప్రశ్న • ఉచితం", ta: "1–108 கேள்வி • இலவசம்", ml: "1–108 ചോദ്യം • സൗജന്യം" }, m25SevenLang)
            },
            {
              id: "kundli" as HotelServiceMode,
              icon: "📜",
              badge: pick7({ kn: "ಉಚಿತ", en: "FREE", hi: "मुफ़्त", mr: "मोफत", te: "ఉచితం", ta: "இலவசம்", ml: "സൗജന്യം" }, m25SevenLang),
              title: pick7({ kn: "ಜನ್ಮ ಕುಂಡಲಿ", en: "Janma Kundali", hi: "जन्म कुंडली", mr: "जन्म कुंडली", te: "జన్మ కుండలి", ta: "ஜென்ம குண்டலி", ml: "ജന്മകുണ്ഡലി" }, m25SevenLang),
              sub: pick7({ kn: "ಸಂಪೂರ್ಣ ರಹಸ್ಯ • ಉಚಿತ", en: "Secret & Chart • Free", hi: "गुप्त रहस्य • मुफ़्त", mr: "कुंडली झलक • मोफत", te: "రహస్యం & చార్ట్ • ఉచితం", ta: "ஜாதக ரகசியம் • இலவசம்", ml: "രഹസ്യം & ചാർട്ട് • സൗജന്യം" }, m25SevenLang)
            }
          ]).map((svc) => {
            const active = serviceMode === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => switchServiceMode(svc.id)}
                className={`min-h-[82px] p-2.5 sm:p-3 rounded-2xl border-2 text-left flex flex-col justify-between transition-all cursor-pointer active:scale-[0.98] ${active
                  ? "bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-400 border-amber-700 text-stone-950 shadow-lg ring-2 ring-amber-400/60"
                  : "bg-white/95 border-amber-200 hover:border-amber-400 text-stone-800 shadow-sm"
                  }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xl">{svc.icon}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${active ? "bg-stone-950 text-emerald-300" : "bg-emerald-100 text-emerald-900 border border-emerald-300"}`}>
                    {svc.badge}
                  </span>
                </div>
                <div className="mt-1">
                  <div className="text-xs font-black leading-tight">{svc.title}</div>
                  <div className={`text-[10px] mt-0.5 leading-tight ${active ? "text-stone-900 font-semibold" : "text-stone-500"}`}>
                    {svc.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        )}

        {/* Live Camera Viewfinder Modal (Desktop + Mobile Browser Friendly) */}
        {liveCameraTarget && (
          <div className="fixed inset-0 z-50 bg-stone-950/90 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FFFDF7] border-2 border-[#D4AF37] rounded-2xl p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-amber-950">
                  {liveCameraTarget === "palm"
                    ? pick7({ kn: "✋ ಹಸ್ತದ ಫೋಟೋ ಸೆರೆಹಿಡಿಯಿರಿ", en: "✋ Capture Palm Photo", hi: "✋ हथेली फोटो लें", mr: "✋ तळहाताचा फोटो घ्या", te: "✋ అరచేయి ఫోటో తీయండి", ta: "✋ உள்ளங்கை படம் எடுக்கவும்", ml: "✋ കൈപ്പത്തി ഫോട്ടോ എടുക്കുക" }, m25SevenLang)
                    : pick7({ kn: "👤 ಮುಖದ ಸೆಲ್ಫಿ ಸೆರೆಹಿಡಿಯಿರಿ", en: "👤 Capture Face Selfie", hi: "👤 चेहरा सेल्फी लें", mr: "👤 चेहऱ्याचा सेल्फी घ्या", te: "👤 ముఖం ఫోటో తీయండి", ta: "👤 முக செல்ஃபி எடுக்கவும்", ml: "👤 മുഖം സെൽഫി എടുക്കുക" }, m25SevenLang)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    setLiveCameraTarget(null);
                  }}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-stone-200 text-stone-800 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted
                className="w-full h-64 object-cover rounded-xl bg-stone-900 border border-amber-300"
              />
              <button
                type="button"
                onClick={captureLiveFrame}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black text-sm shadow-lg cursor-pointer"
              >
                📸 {pick7({ kn: "ಫೋಟೋ ಕ್ಲಿಕ್ ಮಾಡಿ", en: "Snap Photo Now", hi: "फोटो खींचें", mr: "फोटो काढा", te: "ఫోటో తీయండి", ta: "படம் எடு", ml: "ഫോട്ടോ എടുക്കുക" }, m25SevenLang)}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 1: Devotee Free Input Form ── */}
        <section className="bg-white/95 border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 shadow-[0_8px_30px_rgba(217,119,6,0.12)] space-y-4">
          <div className="flex items-center justify-between border-b border-amber-200 pb-2">
            <h3 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
              <span>📜</span>
              <span>{ui.formHeader}</span>
            </h3>
            <span className="text-[11px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full shadow-sm">
              {ui.freeTag}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Devotee Name */}
            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                {ui.nameLabel}
              </label>
              <input
                type="text"
                value={devoteeName}
                onChange={(e) => setDevoteeName(e.target.value)}
                placeholder={ui.namePlaceholder}
                className="w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 font-medium shadow-sm"
              />
            </div>

            {serviceMode === "hasta_samudrika" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender("male")}
                    className={`py-2.5 rounded-xl border-2 font-bold cursor-pointer ${gender === "male" ? "bg-amber-500 text-white border-amber-600" : "bg-white border-amber-200 text-stone-700"}`}
                  >
                    👨 {ui.maleLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender("female")}
                    className={`py-2.5 rounded-xl border-2 font-bold cursor-pointer ${gender === "female" ? "bg-amber-500 text-white border-amber-600" : "bg-white border-amber-200 text-stone-700"}`}
                  >
                    👩 {ui.femaleLabel}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setHandSide("right")}
                    className={`py-2 rounded-xl border-2 font-bold cursor-pointer ${handSide === "right" ? "bg-amber-100 border-amber-600 text-amber-950" : "bg-white border-amber-200 text-stone-700"}`}
                  >
                    ✋ {pick7({ kn: "ಬಲ ಹಸ್ತ (Right)", en: "Right Palm", hi: "दाहिना हाथ", mr: "उजवा हात", te: "కుడి చేయి", ta: "வலது கை", ml: "വലതു കൈ" }, m25SevenLang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHandSide("left")}
                    className={`py-2 rounded-xl border-2 font-bold cursor-pointer ${handSide === "left" ? "bg-amber-100 border-amber-600 text-amber-950" : "bg-white border-amber-200 text-stone-700"}`}
                  >
                    🤚 {pick7({ kn: "ಎಡ ಹಸ್ತ (Left)", en: "Left Palm", hi: "बायां हाथ", mr: "डावा हात", te: "ఎడమ చేయి", ta: "இடது கை", ml: "ഇടതു കൈ" }, m25SevenLang)}
                  </button>
                </div>
                <div className="bg-amber-50/80 border-2 border-amber-300 rounded-2xl p-3 space-y-2.5">
                  <div className="font-bold text-amber-950">
                    📸 {pick7({ kn: "ಹಸ್ತದ ಸ್ಪಷ್ಟ ಫೋಟೋ ಸೆರೆಹಿಡಿಯಿರಿ / ಅಪ್‌ಲೋಡ್ ಮಾಡಿ", en: "Capture Camera Photo or Upload Clear Palm Image", hi: "हथेली की स्पष्ट फोटो लें या अपलोड करें", mr: "तळहाताचा स्पष्ट फोटो काढा किंवा अपलोड करा", te: "అరచేతి ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి", ta: "உள்ளங்கை படம் எடுக்கவும் அல்லது பதிவேற்றவும்", ml: "കൈപ്പത്തിയുടെ ഫോട്ടോ എടുക്കുകയോ അപ്‌ലോഡ് ചെയ്യുകയോ ചെയ്യുക" }, m25SevenLang)}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <label className="py-3 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-center cursor-pointer shadow flex items-center justify-center gap-1.5">
                      <span>📷</span>
                      <span>{pick7({ kn: "ಕ್ಯಾಮೆರಾ (Camera)", en: "Mobile Camera", hi: "कैमरा", mr: "कॅमेरा", te: "కెమెరా", ta: "கேமரா", ml: "ക്യാമറ" }, m25SevenLang)}</span>
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handlePhotoUpload("palm", e.target.files?.[0])} />
                    </label>
                    <label className="py-3 px-3 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-amber-950 font-bold text-center cursor-pointer flex items-center justify-center gap-1.5">
                      <span>📁</span>
                      <span>{pick7({ kn: "ಗ್ಯಾಲರಿ ಅಪ್‌ಲೋಡ್", en: "Upload Photo", hi: "अपलोड करें", mr: "अपलोड करा", te: "అప్‌లోడ్", ta: "பதிவேற்றம்", ml: "അപ്‌ലോഡ്" }, m25SevenLang)}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload("palm", e.target.files?.[0])} />
                    </label>
                    <button
                      type="button"
                      onClick={() => void openLiveCamera("palm")}
                      className="py-3 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>🎥</span>
                      <span>{pick7({ kn: "ಲೈವ್ ಕ್ಯಾಮ್", en: "Live Cam", hi: "लाइव कैम", mr: "लाइव्ह कॅम", te: "లైవ్ క్యామ్", ta: "லைவ் கேம்", ml: "ലൈവ് ക്യാം" }, m25SevenLang)}</span>
                    </button>
                  </div>
                  {palmPhotoDataUrl && (
                    <div className="flex items-center gap-3 bg-white border border-emerald-300 rounded-xl p-2">
                      <img src={palmPhotoDataUrl} alt="Palm preview" className="w-16 h-16 rounded-lg object-cover border border-amber-300" />
                      <div className="text-[11px] font-bold text-emerald-800">
                        ✓ {palmValidationMsg || pick7({ kn: "ಹಸ್ತದ ಚಿತ್ರ ಸಿದ್ಧವಾಗಿದೆ", en: "Palm image captured & verified", hi: "हथेली फोटो तैयार", mr: "तळहाताचा फोटो तयार", te: "అరచేతి చిత్రం సిద్ధం", ta: "படம் தயார்", ml: "ചിത്രം തയ്യാർ" }, m25SevenLang)}
                      </div>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleAnalyzeStandalonePalm()}
                  disabled={isCalculating}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white font-black text-sm sm:text-base shadow-xl cursor-pointer"
                >
                  {isCalculating ? ui.calculatingCta : pick7({
                    kn: "✋ ಹಸ್ತ ಸಾಮುದ್ರಿಕ ವಿಶ್ಲೇಷಿಸಿ (ಮೊದಲ ೨ ಫಲ ಉಚಿತ)",
                    en: "✋ Analyze Palm Now (First 2 Insights Free)",
                    hi: "✋ हस्त सामुद्रिक देखें (प्रथम २ फल मुफ़्त)",
                    mr: "✋ हस्तसामुद्रिक पहा (पहिले २ फलादेश मोफत)",
                    te: "✋ హస్త సాముద్రికం చూడండి (మొదటి 2 ఉచితం)",
                    ta: "✋ கைரேகை பார்க்கவும் (முதல் 2 இலவசம்)",
                    ml: "✋ ഹസ്തസാമുദ്രികം കാണുക (ആദ്യ 2 ഫലം സൗജന്യം)"
                  }, m25SevenLang)}
                </button>
              </div>
            )}

            {serviceMode === "mukha_samudrika" && (
              <div className="space-y-3">
                <div className="bg-amber-50/80 border-2 border-amber-300 rounded-2xl p-3 space-y-2.5">
                  <div className="font-bold text-amber-950">
                    🤳 {pick7({ kn: "ಮುಖದ ಸ್ಪಷ್ಟ ಸೆಲ್ಫಿ ತೆಗೆಯಿರಿ / ಅಪ್‌ಲೋಡ್ ಮಾಡಿ", en: "Capture Selfie Camera or Upload Clear Face Photo", hi: "सामने की स्पष्ट सेल्फी लें या अपलोड करें", mr: "चेहऱ्याचा स्पष्ट सेल्फी घ्या किंवा अपलोड करा", te: "స్పష్టమైన ముఖం సెల్ఫీ తీయండి లేదా అప్‌లోడ్ చేయండి", ta: "தெளிவான முக செல்ஃபி எடுக்கவும் / பதிவேற்றவும்", ml: "മുഖത്തിന്റെ വ്യക്തമായ സെൽഫി എടുക്കുക / അപ്‌ലോഡ് ചെയ്യുക" }, m25SevenLang)}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <label className="py-3 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-center cursor-pointer shadow flex items-center justify-center gap-1.5">
                      <span>🤳</span>
                      <span>{pick7({ kn: "ಸೆಲ್ಫಿ ಕ್ಯಾಮೆರಾ", en: "Selfie Camera", hi: "सेल्फी कैमरा", mr: "सेल्फी कॅमेरा", te: "సెల్ఫీ కెమెరా", ta: "செல்ஃபி கேமரா", ml: "സെൽഫി ക്യാമറ" }, m25SevenLang)}</span>
                      <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => handlePhotoUpload("face", e.target.files?.[0])} />
                    </label>
                    <label className="py-3 px-3 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-amber-950 font-bold text-center cursor-pointer flex items-center justify-center gap-1.5">
                      <span>📁</span>
                      <span>{pick7({ kn: "ಗ್ಯಾಲರಿ ಅಪ್‌ಲೋಡ್", en: "Upload Photo", hi: "अपलोड करें", mr: "अपलोड करा", te: "అప్‌లోడ్", ta: "பதிவேற்றம்", ml: "അപ്‌ലോഡ്" }, m25SevenLang)}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload("face", e.target.files?.[0])} />
                    </label>
                    <button
                      type="button"
                      onClick={() => void openLiveCamera("face")}
                      className="py-3 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>🎥</span>
                      <span>{pick7({ kn: "ಲೈವ್ ಕ್ಯಾಮ್", en: "Live Cam", hi: "लाइव कैम", mr: "लाइव्ह कॅम", te: "లైవ్ క్యామ్", ta: "லைவ் கேம்", ml: "ലൈവ് ക്യാം" }, m25SevenLang)}</span>
                    </button>
                  </div>
                  {facePhotoDataUrl && (
                    <div className="flex items-center gap-3 bg-white border border-emerald-300 rounded-xl p-2">
                      <img src={facePhotoDataUrl} alt="Face preview" className="w-16 h-16 rounded-lg object-cover border border-amber-300" />
                      <div className="text-[11px] font-bold text-emerald-800">
                        ✓ {faceValidationMsg || pick7({ kn: "ಮುಖದ ಚಿತ್ರ ಸಿದ್ಧವಾಗಿದೆ", en: "Face photo captured & verified", hi: "चेहरा फोटो तैयार", mr: "चेहऱ्याचा फोटो तयार", te: "ముఖం చిత్రం సిద్ధం", ta: "படம் தயார்", ml: "ചിത്രം തയ്യാർ" }, m25SevenLang)}
                      </div>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleAnalyzeStandaloneFace()}
                  disabled={isCalculating}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white font-black text-sm sm:text-base shadow-xl cursor-pointer"
                >
                  {isCalculating ? ui.calculatingCta : pick7({
                    kn: "👤 ಮುಖ ಸಾಮುದ್ರಿಕ ವಿಶ್ಲೇಷಿಸಿ (ಮೊದಲ ೨ ಫಲ ಉಚಿತ)",
                    en: "👤 Analyze Face Now (First 2 Insights Free)",
                    hi: "👤 मुख सामुद्रिक देखें (प्रथम २ फल मुफ़्त)",
                    mr: "👤 मुख सामुद्रिक पहा (पहिले २ फलादेश मोफत)",
                    te: "👤 ముఖ సాముద్రికం చూడండి (మొదటి 2 ఉచితం)",
                    ta: "👤 முக சாமுத்ரிகா பார்க்கவும் (முதல் 2 இலவசம்)",
                    ml: "👤 മുഖസാമുദ്രികം കാണുക (ആദ്യ 2 ഫലം സൗജന്യം)"
                  }, m25SevenLang)}
                </button>
              </div>
            )}

            {serviceMode === "prashna_shastra" && (
              <div className="space-y-3">
                <div className="bg-amber-50/80 border-2 border-amber-300 rounded-2xl p-3 space-y-3">
                  <div>
                    <label className="block text-amber-950 font-bold mb-1">
                      🔮 {pick7({ kn: "ನಿಮ್ಮ ತುರ್ತು ಪ್ರಶ್ನೆ ವಿಷಯ ಆಯ್ಕೆಮಾಡಿ", en: "Choose Your Prashna Question Domain", hi: "अपना प्रश्न विषय चुनें", mr: "तुमच्या प्रश्नाचा विषय निवडा", te: "మీ ప్రశ్న అంశాన్ని ఎంచుకోండి", ta: "உங்கள் கேள்வித் துறையைத் தேர்ந்தெடுக்கவும்", ml: "നിങ്ങളുടെ ചോദ്യ വിഷയം തിരഞ്ഞെടുക്കുക" }, m25SevenLang)}
                    </label>
                    <select
                      value={prashnaDomain}
                      onChange={(e) => setPrashnaDomain(e.target.value as PrashnaQuestionDomain)}
                      className="w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold"
                    >
                      {getPrashnaDomainOptions(m25SevenLang).map((d) => (
                        <option key={d.id} value={d.id}>{d.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-amber-950 font-bold mb-1">
                      🔢 {pick7({ kn: "ಮನಸ್ಸಿನಲ್ಲಿ ತೋಚಿದ ಪವಿತ್ರ ಸಂಖ್ಯೆ (೧ – ೧೦೮)", en: "Intuitive Prashna Seed Number (1–108)", hi: "पवित्र प्रश्न संख्या (१–१०८)", mr: "पवित्र प्रश्न अंक (१–१०८)", te: "పవిత్ర ప్రశ్న సంఖ్య (1–108)", ta: "பிரசன்ன புனித எண் (1–108)", ml: "പ്രശ്ന സംഖ്യ (1–108)" }, m25SevenLang)}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={108}
                        value={horarySeedNumber}
                        onChange={(e) => setHorarySeedNumber(Math.max(1, Math.min(108, Number(e.target.value) || 1)))}
                        className="w-24 bg-white border-2 border-amber-300 rounded-xl px-2.5 py-2.5 text-center font-black text-amber-950"
                      />
                      <button
                        type="button"
                        onClick={() => setHorarySeedNumber(Math.floor(Math.random() * 108) + 1)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold cursor-pointer"
                      >
                        🎲 {pick7({ kn: "ಆಕಸ್ಮಿಕ ಸಂಖ್ಯೆ", en: "Pick Intuitive #", hi: "नया अंक चुनें", mr: "नवीन अंक", te: "కొత్త సంఖ్య", ta: "புதிய எண்", ml: "പുതിയ സംഖ്യ" }, m25SevenLang)}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-stone-700 font-semibold mb-1">
                      📍 {selectedCityName}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {currentCities.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => handleSelectQuickCity(c)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] border-2 cursor-pointer ${selectedCityName === c.name
                            ? "bg-amber-200 border-amber-500 text-amber-950 font-black"
                            : "bg-white border-amber-200 text-stone-700"
                            }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleAnalyzeStandalonePrashna()}
                  disabled={isCalculating}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white font-black text-sm sm:text-base shadow-xl cursor-pointer"
                >
                  {isCalculating ? ui.calculatingCta : pick7({
                    kn: "🔮 ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ ಉತ್ತರ ಪಡೆಯಿರಿ (ಮೊದಲ ೨ ಫಲ ಉಚಿತ)",
                    en: "🔮 Reveal Prashna Answer (First 2 Insights Free)",
                    hi: "🔮 प्रश्न शास्त्र उत्तर देखें (प्रथम २ फल मुफ़्त)",
                    mr: "🔮 प्रश्न शास्त्र उत्तर पहा (पहिले २ फलादेश मोफत)",
                    te: "🔮 ప్రశ్న శాస్త్రం చూడండి (మొదటి 2 ఉచితం)",
                    ta: "🔮 பிரசன்ன பதில் பார்க்கவும் (முதல் 2 இலவசம்)",
                    ml: "🔮 പ്രശ്നശാസ്ത്ര ഉത്തരം കാണുക (ആദ്യ 2 സൗജന്യം)"
                  }, m25SevenLang)}
                </button>
              </div>
            )}

            {serviceMode === "kundli" && (
              <>

                {/* Birth Timing Knowledge Selector (Preserves Exact Time 100%, adds Rough Window / Date-Only / No-DOB) */}
                <div className="space-y-2.5 bg-amber-50/70 border border-amber-200 rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-black uppercase tracking-wider text-amber-950">
                      {pick7({
                        kn: "ಜನನ ಸಮಯದ ನಿಖರತೆ ಆಯ್ಕೆಮಾಡಿ",
                        en: "Do you know exact Birth Time?",
                        hi: "क्या आपको सटीक जन्म समय पता है?",
                        mr: "तुम्हाला अचूक जन्मवेळ माहित आहे का?",
                        te: "మీకు ఖచ్చితమైన జన్మ సమయం తెలుసా?",
                        ta: "சரியான பிறந்த நேரம் தெரியுமா?",
                        ml: "കൃത്യമായ ജനന സമയം അറിയാമോ?"
                      }, m25SevenLang)}
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {([
                      {
                        id: "exact" as HotelBirthTimePrecision,
                        icon: "⏱️",
                        label: pick7({ kn: "ನಿಖರ ಸಮಯ ಗೊತ್ತು", en: "Exact Time", hi: "सटीक समय", mr: "अचूक वेळ", te: "ఖచ్చిత సమయం", ta: "சரியான நேரம்", ml: "കൃത്യ സമയം" }, m25SevenLang)
                      },
                      {
                        id: "approx_window" as HotelBirthTimePrecision,
                        icon: "🌤️",
                        label: pick7({ kn: "ಅಂದಾಜು ಸಮಯ", en: "Rough Window", hi: "अनुमानित समय", mr: "अंदाजे वेळ", te: "సుమారు సమయం", ta: "தோராய நேரம்", ml: "ഏകദേശ സമയം" }, m25SevenLang)
                      },
                      {
                        id: "date_only_chandra" as HotelBirthTimePrecision,
                        icon: "📅",
                        label: pick7({ kn: "ದಿನಾಂಕ ಮಾತ್ರ", en: "Date Only", hi: "केवल तारीख", mr: "फक्त तारीख", te: "తేదీ మాత్రమే", ta: "தேதி மட்டும்", ml: "തീയതി മാത്രം" }, m25SevenLang)
                      }
                      // Commented out no_dob_instant per launch spec (Janma Kundali uses DOB with exact, rough window, or date-only):
                      // { id: "no_dob_instant" as HotelBirthTimePrecision, ... }
                    ]).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setTimePrecision(opt.id);
                          if (opt.id === "exact") {
                            setIsTimeUnknown(false);
                          } else if (opt.id === "approx_window") {
                            setIsTimeUnknown(false);
                          } else {
                            setIsTimeUnknown(true);
                          }
                        }}
                        className={`py-2 px-2 rounded-xl border-2 text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${timePrecision === opt.id
                          ? "bg-amber-500 text-stone-950 border-amber-600 shadow-sm"
                          : "bg-white text-stone-700 border-amber-200 hover:border-amber-400"
                          }`}
                      >
                        <span>{opt.icon}</span>
                        <span className="truncate">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Birth Date & Birth Time (Or Prashna No-DOB Instant Banner) */}
                {timePrecision !== "no_dob_instant" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-700 font-semibold mb-1">
                        {ui.dateLabel}
                      </label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-amber-500 font-medium shadow-sm"
                      />
                    </div>
                    {timePrecision === "exact" ? (
                      <div>
                        <label className="block text-stone-700 font-semibold mb-1">
                          {ui.timeLabel}
                        </label>
                        <input
                          type="time"
                          value={birthTime}
                          onChange={(e) => setBirthTime(e.target.value)}
                          disabled={isTimeUnknown}
                          className={`w-full bg-white border-2 border-amber-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-amber-500 font-medium shadow-sm ${isTimeUnknown ? "opacity-60 cursor-not-allowed bg-stone-100" : ""
                            }`}
                        />
                        <div className="mt-1.5 flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="time-unknown-check"
                            checked={isTimeUnknown}
                            onChange={(e) => {
                              const chk = e.target.checked;
                              setIsTimeUnknown(chk);
                              if (chk) {
                                setBirthTime("12:00");
                                setTimePrecision("date_only_chandra");
                              } else {
                                setTimePrecision("exact");
                              }
                            }}
                            className="w-4 h-4 text-amber-600 rounded border-amber-300 focus:ring-amber-500 cursor-pointer"
                          />
                          <label htmlFor="time-unknown-check" className="text-[11px] text-stone-700 font-medium cursor-pointer select-none">
                            {TIME_UNKNOWN_LABELS[selectedLang] || TIME_UNKNOWN_LABELS.en}
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-2.5 flex flex-col justify-center">
                        <span className="text-[11px] font-black text-emerald-900">
                          ✓ {pick7({
                            kn: "ಚಂದ್ರ-ಸೂರ್ಯ-ಪ್ರಶ್ನ ೧೦೦% ಗಣಿತ ಆಧಾರಿತ ಲೆಕ್ಕಾಚಾರ ಸಕ್ರಿಯ",
                            en: "100% Authentic Chandra + Surya + Prashna Math Active",
                            hi: "१००% प्रामाणिक चंद्र + सूर्य + प्रश्न गणित सक्रिय",
                            mr: "१००% अचूक चंद्र + सूर्य + प्रश्न गणित सक्रिय",
                            te: "100% ఖచ్చితమైన చంద్ర + సూర్య + ప్రశ్న గణితం సిద్ధం",
                            ta: "100% துல்லியமான சந்திர + சூரிய + பிரசன்ன கணிதம்",
                            ml: "100% കൃത്യമായ ചന്ദ്ര + സൂര്യ + പ്രശ്ന ഗണിതം സജീവം"
                          }, m25SevenLang)}
                        </span>
                        <span className="text-[10px] text-emerald-800 mt-0.5 leading-snug">
                          {pick7({
                            kn: "ನಕಲಿ ಮಧ್ಯಾಹ್ನ ೧೨ ಗಂಟೆಯ ಲಗ್ನವಲ್ಲ — ಚಂದ್ರ ರಾಶಿ & ಸಂಖ್ಯಾ ಶಾಸ್ತ್ರದಿಂದ ಶುದ್ಧ ಫಲಿತಾಂಶ.",
                            en: "Never uses fake 12:00 noon Ascendant — anchored to verified Moon Rashi, Sun Axis & Sankhya.",
                            hi: "नकली दोपहर १२ बजे का लग्न नहीं — शुद्ध चंद्र राशि और संख्या शास्त्र आधारित।",
                            mr: "खोटे दुपारचे १२ चे लग्न नाही — शुद्ध चंद्र राशी व संख्याशास्त्र आधारित.",
                            te: "నకిలీ మధ్యాహ్నం 12 గంటల లగ్నం కాదు — శుద్ధ చంద్ర రాశి & సంఖ్యా ఆధారితం.",
                            ta: "போலி மதியம் 12 மணி லக்னம் அல்ல — துல்லிய சந்திர ராசி & எண் கணிதம்.",
                            ml: "വ്യാജ ഉച്ചയ്ക്ക് 12 മണി ലഗ്നമല്ല — ശുദ്ധ ചന്ദ്ര രാശിയും സംഖ്യാശാസ്ത്രവും."
                          }, m25SevenLang)}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-3 text-xs text-indigo-950 space-y-1">
                    <div className="font-black flex items-center gap-1.5">
                      <span>🔮</span>
                      <span>
                        {pick7({
                          kn: "ಜನ್ಮ ದಿನಾಂಕ/ಸಮಯ ಬೇಡ — ತಕ್ಷಣದ ಶ್ರೀ ಗೋಕರ್ಣ ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ & ನಾಮ ಸಂಖ್ಯಾಶಾಸ್ತ್ರ",
                          en: "No Date or Time Required — Instant Hotel Udaya Prashna (1–108) & Chaldean Numerology",
                          hi: "जन्मतिथि आवश्यक नहीं — तत्काल उदय प्रश्न (१–१०८) एवं नाम संख्याशास्त्र",
                          mr: "जन्मतारीख गरजेची नाही — तात्काळ उदय प्रश्न (१–१०८) व नाम संख्याशास्त्र",
                          te: "జన్మ తేదీ అవసరం లేదు — తక్షణ ఉదయ ప్రశ్న (1–108) & నామ సంఖ్యాశాస్త్రం",
                          ta: "பிறந்த தேதி தேவையில்லை — உடனடி உதய பிரசன்னம் (1–108) & எண் கணிதம்",
                          ml: "ജനനത്തീയതി വേണ്ട — തൽക്ഷണ ഉദയ പ്രശ്നം (1–108) & നാമ സംഖ്യാശാസ്ത്രം"
                        }, m25SevenLang)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Sub-Panel 1: Solar-Anchored 2-Tap BTR when timePrecision === "approx_window" */}
                {timePrecision === "approx_window" && (
                  <div className="bg-amber-50/90 border-2 border-amber-300 rounded-xl p-3 space-y-3">
                    <div className="text-xs font-black text-amber-950">
                      🌤️ {pick7({
                        kn: "ಹಂತ ೧: ಅಂದಾಜು ಸಮಯದ ವ್ಯಾಪ್ತಿ ಆರಿಸಿ",
                        en: "Step 1: Choose Approximate Birth Window",
                        hi: "चरण १: अनुमानित जन्म समय चुनें",
                        mr: "पायरी १: अंदाजे जन्मवेळ निवडा",
                        te: "దశ 1: సుమారు జనన సమయాన్ని ఎంచుకోండి",
                        ta: "படி 1: தோராய பிறந்த நேரத்தைத் தேர்ந்தெடுக்கவும்",
                        ml: "ഘട്ടം 1: ഏകദേശ ജനന സമയം തിരഞ്ഞെടുക്കുക"
                      }, m25SevenLang)}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {APPROX_TIME_WINDOWS.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setApproxWindowId(w.id)}
                          className={`py-2 px-2 rounded-lg border text-[11px] font-bold transition cursor-pointer ${approxWindowId === w.id
                            ? "bg-amber-500 text-stone-950 border-amber-700 shadow"
                            : "bg-white text-stone-700 border-amber-200 hover:border-amber-400"
                            }`}
                        >
                          {w.labels[m25SevenLang] || w.labels.en}
                        </button>
                      ))}
                    </div>

                    {btrWindowResult?.requiresTwoTapTieBreak && btrWindowResult.questions && (
                      <div className="bg-white border border-amber-300 rounded-xl p-2.5 space-y-2.5 text-xs">
                        <div className="font-bold text-amber-950">
                          ✨ {pick7({
                            kn: "ನಿಖರ ಲಗ್ನ ನಿರ್ಧರಿಸಲು ೨ ಸಣ್ಣ ಪ್ರಶ್ನೆಗಳು:",
                            en: "2 Quick Checks to Lock Your Exact Rising Lagna:",
                            hi: "सटीक लग्न तय करने हेतु २ सरल प्रश्न:",
                            mr: "अचूक लग्न ठरवण्यासाठी २ सोपे प्रश्न:",
                            te: "ఖచ్చితమైన లగ్నాన్ని నిర్ణయించడానికి 2 చిన్న ప్రశ్నలు:",
                            ta: "துல்லிய லக்னத்தைக் கணிக்க 2 சிறு கேள்விகள்:",
                            ml: "കൃത്യമായ ലഗ്നം കണ്ടെത്താൻ 2 ചെറിയ ചോദ്യങ്ങൾ:"
                          }, m25SevenLang)}
                        </div>
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-stone-800">{btrWindowResult.questions.q1Prompt}</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setBtrQ1Choice("A")}
                              className={`p-2 rounded-lg border text-left text-[11px] font-medium cursor-pointer ${btrQ1Choice === "A" ? "bg-amber-100 border-amber-600 text-amber-950 font-bold" : "bg-stone-50 border-stone-200 text-stone-700"}`}
                            >
                              {btrWindowResult.questions.q1OptionA}
                            </button>
                            <button
                              type="button"
                              onClick={() => setBtrQ1Choice("B")}
                              className={`p-2 rounded-lg border text-left text-[11px] font-medium cursor-pointer ${btrQ1Choice === "B" ? "bg-amber-100 border-amber-600 text-amber-950 font-bold" : "bg-stone-50 border-stone-200 text-stone-700"}`}
                            >
                              {btrWindowResult.questions.q1OptionB}
                            </button>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-stone-800">{btrWindowResult.questions.q2Prompt}</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setBtrQ2Choice("A")}
                              className={`p-2 rounded-lg border text-left text-[11px] font-medium cursor-pointer ${btrQ2Choice === "A" ? "bg-amber-100 border-amber-600 text-amber-950 font-bold" : "bg-stone-50 border-stone-200 text-stone-700"}`}
                            >
                              {btrWindowResult.questions.q2OptionA}
                            </button>
                            <button
                              type="button"
                              onClick={() => setBtrQ2Choice("B")}
                              className={`p-2 rounded-lg border text-left text-[11px] font-medium cursor-pointer ${btrQ2Choice === "B" ? "bg-amber-100 border-amber-600 text-amber-950 font-bold" : "bg-stone-50 border-stone-200 text-stone-700"}`}
                            >
                              {btrWindowResult.questions.q2OptionB}
                            </button>
                          </div>
                        </div>
                        {(() => {
                          const resolved = resolveBtrSelection(btrWindowResult, btrQ1Choice, btrQ2Choice);
                          return (
                            <div className="bg-emerald-50 border border-emerald-300 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-emerald-900">
                              ✓ ~{resolved.selected.sampleTime} • {resolved.selected.lagnaName} ({toNativeDigits7L(resolved.confidencePct, m25SevenLang)}%)
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-Panel 2: Daily Lunar Stability & Tie-Breaker when timePrecision === "date_only_chandra" */}
                {timePrecision === "date_only_chandra" && lunarStability && (
                  <div className={`border-2 rounded-xl p-3 space-y-2 text-xs ${lunarStability.hasMoonShift ? "bg-amber-50 border-amber-400" : "bg-emerald-50 border-emerald-300"}`}>
                    {lunarStability.hasMoonShift ? (
                      <>
                        <div className="font-black text-amber-950">
                          🌗 {lunarStability.tieBreakerPrompt}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setLunarPickChoice("early")}
                            className={`p-2.5 rounded-lg border text-left cursor-pointer ${lunarPickChoice === "early" ? "bg-white border-amber-600 ring-2 ring-amber-400" : "bg-white/70 border-amber-200"}`}
                          >
                            <div className="font-bold text-amber-950">🌅 {lunarStability.earlyCandidate.moonRashiName} • {lunarStability.earlyCandidate.moonNakName}</div>
                            <div className="text-[11px] text-stone-700 mt-0.5">{lunarStability.earlyCandidate.traitCue}</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setLunarPickChoice("late")}
                            className={`p-2.5 rounded-lg border text-left cursor-pointer ${lunarPickChoice === "late" ? "bg-white border-amber-600 ring-2 ring-amber-400" : "bg-white/70 border-amber-200"}`}
                          >
                            <div className="font-bold text-amber-950">🌙 {lunarStability.lateCandidate.moonRashiName} • {lunarStability.lateCandidate.moonNakName}</div>
                            <div className="text-[11px] text-stone-700 mt-0.5">{lunarStability.lateCandidate.traitCue}</div>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="font-bold text-emerald-900">
                        ✅ {lunarStability.earlyCandidate.moonRashiName} ({lunarStability.earlyCandidate.moonNakName}) — {lunarStability.tieBreakerPrompt}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-Panel 3: Prashna Shastra & Optional Palm/Face Upload Hidden/Commented Out Per Launch Spec */}
                {false && timePrecision !== "exact" && (
                  <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-3 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-amber-950 font-bold mb-1">
                          🔮 {pick7({
                            kn: "ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ ವಿಷಯ (ಹಣ/ವಿವಾಹ/ಉದ್ಯೋಗ)",
                            en: "Urgent Prashna Topic",
                            hi: "प्रश्न शास्त्र विषय",
                            mr: "प्रश्न शास्त्र विषय",
                            te: "ప్రశ్న శాస్త్ర అంశం",
                            ta: "பிரசன்ன கேள்வி துறை",
                            ml: "പ്രശ്നശാസ്ത്ര വിഷയം"
                          }, m25SevenLang)}
                        </label>
                        <select
                          value={prashnaDomain}
                          onChange={(e) => setPrashnaDomain(e.target.value as PrashnaQuestionDomain)}
                          className="w-full bg-white border-2 border-amber-300 rounded-xl px-2.5 py-2 text-stone-900 font-semibold focus:outline-none focus:border-amber-500"
                        >
                          {getPrashnaDomainOptions(m25SevenLang).map((d) => (
                            <option key={d.id} value={d.id}>{d.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-amber-950 font-bold mb-1">
                          🔢 {pick7({
                            kn: "ಶುಭ ಸಂಖ್ಯೆ (೧ – ೧೦೮)",
                            en: "Prashna Seed Number (1–108)",
                            hi: "शुभ संख्या (१–१०८)",
                            mr: "शुभ अंक (१–१०८)",
                            te: "శుభ సంఖ్య (1–108)",
                            ta: "பிரசன்ன எண் (1–108)",
                            ml: "പ്രശ്ന സംഖ്യ (1–108)"
                          }, m25SevenLang)}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={108}
                            value={horarySeedNumber}
                            onChange={(e) => setHorarySeedNumber(Math.max(1, Math.min(108, Number(e.target.value) || 1)))}
                            className="w-24 bg-white border-2 border-amber-300 rounded-xl px-2.5 py-2 text-center font-black text-amber-950"
                          />
                          <button
                            type="button"
                            onClick={() => setHorarySeedNumber(Math.floor(Math.random() * 108) + 1)}
                            className="flex-1 py-2 px-2.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold transition cursor-pointer"
                          >
                            🎲 {pick7({ kn: "ಆಕಸ್ಮಿಕ ಸಂಖ್ಯೆ", en: "Pick Intuitive #", hi: "नया अंक", mr: "नवीन अंक", te: "కొత్త సంఖ్య", ta: "புதிய எண்", ml: "പുതിയ സംഖ്യ" }, m25SevenLang)}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Optional 1-Tap Palm & Selfie Biometric Upload */}
                    <div className="border-t border-amber-200 pt-2.5 space-y-1.5">
                      <div className="text-[11px] font-bold text-stone-700">
                        📸 {pick7({
                          kn: "ಐಚ್ಛಿಕ: ಹಸ್ತ / ಮುಖ ಸಾಮುದ್ರಿಕ ಫೋಟೋ ಸೇರಿಸಿ (ನಿಖರತೆಗಾಗಿ)",
                          en: "Optional Booster: Upload Palm or Selfie Photo (Hastarekha / Mukha Samudrika)",
                          hi: "वैकल्पिक: हस्तरेखा या मुख सामुद्रिक फोटो अपलोड करें",
                          mr: "ऐच्छिक: हस्तरेखा किंवा चेहरा सामुद्रिक फोटो जोडा",
                          te: "ఐచ్ఛికం: హస్తసాముద్రికం లేదా ముఖ ఫోటో జతచేయండి",
                          ta: "விருப்பத் தேர்வு: உள்ளங்கை / முக சாமுத்ரிகா புகைப்படம்",
                          ml: "ഓപ്ഷണൽ: ഹസ്തരേഖ / മുഖ സാമുദ്രിക ഫോട്ടോ"
                        }, m25SevenLang)}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label className={`flex items-center justify-between px-3 py-2 rounded-xl border-2 cursor-pointer transition ${palmPhotoDataUrl ? "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold" : "bg-white border-amber-200 text-stone-700 hover:border-amber-400"}`}>
                          <span className="truncate">
                            {palmPhotoDataUrl ? "✓ " : "✋ "}
                            {pick7({ kn: "ಹಸ್ತದ ಫೋಟೋ (ಐಚ್ಛಿಕ)", en: "Palm Photo (Optional)", hi: "हथेली फोटो", mr: "तळहात फोटो", te: "అరచేయి ఫోటో", ta: "உள்ளங்கை படம்", ml: "കൈപ്പത്തി ഫോട്ടോ" }, m25SevenLang)}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload("palm", e.target.files?.[0])}
                          />
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                            {palmPhotoDataUrl ? "✓" : "+"}
                          </span>
                        </label>
                        <label className={`flex items-center justify-between px-3 py-2 rounded-xl border-2 cursor-pointer transition ${facePhotoDataUrl ? "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold" : "bg-white border-amber-200 text-stone-700 hover:border-amber-400"}`}>
                          <span className="truncate">
                            {facePhotoDataUrl ? "✓ " : "🤳 "}
                            {pick7({ kn: "ಮುಖದ ಸೆಲ್ಫಿ (ಐಚ್ಛಿಕ)", en: "Face Selfie (Optional)", hi: "चेहरा सेल्फी", mr: "चेहरा सेल्फी", te: "ముఖ సెల్ఫీ", ta: "முக செல்ஃபி", ml: "മുഖം സെൽഫി" }, m25SevenLang)}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload("face", e.target.files?.[0])}
                          />
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                            {facePhotoDataUrl ? "✓" : "+"}
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* Gender Selection */}
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">
                    {ui.genderLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`py-2 rounded-xl border-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${gender === "male"
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600 shadow-md font-bold"
                        : "bg-white border-amber-200 text-stone-700 hover:border-amber-400 hover:bg-amber-50"
                        }`}
                    >
                      <span>👨</span>
                      <span>{ui.maleLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`py-2 rounded-xl border-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${gender === "female"
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600 shadow-md font-bold"
                        : "bg-white border-amber-200 text-stone-700 hover:border-amber-400 hover:bg-amber-50"
                        }`}
                    >
                      <span>👩</span>
                      <span>{ui.femaleLabel}</span>
                    </button>
                  </div>
                </div>

                {/* Birth Place */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-stone-700 font-semibold">
                      {ui.placeLabel}: <span className="text-amber-800 font-bold">{selectedCityName}</span>
                    </label>
                  </div>

                  {/* Quick Popular Cities */}
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {currentCities.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleSelectQuickCity(c)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border-2 transition cursor-pointer ${selectedCityName === c.name
                          ? "bg-amber-200/90 border-amber-500 text-amber-950 font-black shadow-sm"
                          : "bg-white border-amber-200 text-stone-700 hover:border-amber-400 hover:bg-amber-50"
                          }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>

                  {/* Google-Style Pan-India Instant City Dropdown Autocomplete */}
                  <div className="relative">
                    <CityAutocompleteInput
                      value={customCitySearch}
                      placeholder={ui.customSearchPlaceholder}
                      onSelectCity={(city) => {
                        setSelectedCityName(city.name);
                        setLatitude(city.lat);
                        setLongitude(city.lng);
                        setCustomCitySearch(city.name);
                      }}
                      currentSelectedCity={selectedCityName}
                      currentLat={latitude}
                      currentLng={longitude}
                    />
                  </div>
                </div>

                {/* Big Golden Action Button */}
                <button
                  type="button"
                  onClick={handleGetDarkSecret}
                  disabled={isCalculating}
                  className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white font-black text-sm sm:text-base tracking-wide shadow-xl shadow-amber-600/30 hover:from-amber-600 hover:to-yellow-700 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isCalculating ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span>{ui.calculatingCta}</span>
                    </>
                  ) : (
                    <span>{ui.revealSecretCta}</span>
                  )}
                </button>
              </>
            )}
          </div>
        </section>

        {/* ── STEP 2: Result Card (Unified Host for Standalone 2-Free-Insights OR Janma Kundali Secrets OR IP Quota Unlock) ── */}
        {((serviceMode === "kundli" && secretResult) ||
          (serviceMode !== "kundli" && (palmResult || faceResult || standalonePrashnaPayload)) ||
          Boolean(freeQuotaError)) && (
            <section
              id="antaranga-result-card"
              className="bg-[#FFFDF7] border-2 border-[#D4AF37] rounded-2xl p-5 sm:p-6 shadow-[0_12px_45px_rgba(217,119,6,0.18)] space-y-4 animate-in fade-in duration-300"
            >
              {freeQuotaError && (
                <div
                  id="hotel-free-quota-banner"
                  className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-rose-50 border-2 border-rose-400 text-rose-950 space-y-2.5 shadow-md"
                >
                  <div className="text-xs sm:text-sm font-black flex items-center gap-2">
                    <span>🛡️</span>
                    <span>{freeQuotaError}</span>
                  </div>
                  {!isPaymentVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowPaymentSection(true);
                        setTimeout(() => {
                          document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                        }, 80);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs sm:text-sm shadow cursor-pointer"
                    >
                      {ui.payUnlockCta} (₹{packagePrice})
                    </button>
                  )}
                </div>
              )}

              {/* Standalone Service Preview (Hasta / Mukha / Prashna -> First 2 Insights Free + Paid Separate Single PDF) */}
              {serviceMode !== "kundli" && (palmResult || faceResult || standalonePrashnaPayload) && (
                <div id="standalone-service-preview" className="space-y-4">
                  {serviceMode === "hasta_samudrika" && palmResult && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
                        <h3 className="text-lg font-black text-amber-950 font-serif">
                          ✋ {devoteeName.trim()} — {pick7({ kn: "ಹಸ್ತ ಸಾಮುದ್ರಿಕ ಪ್ರಥಮ ೨ ಉಚಿತ ದರ್ಶನ", en: "Hasta Samudrika (First 2 Insights Free)", hi: "हस्त सामुद्रिक (प्रथम २ फल मुफ़्त)", mr: "हस्तसामुद्रिक (पहिले २ फलादेश मोफत)", te: "హస్త సాముద్రికం (మొదటి 2 ఉచితం)", ta: "ஹஸ்த சாமுத்ரிகா (முதல் 2 இலவசம்)", ml: "ഹസ്തസാമുദ്രികം (ആദ്യ 2 സൗജന്യം)" }, m25SevenLang)}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                          {toNativeDigits7L(palmResult.overallScore, m25SevenLang)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-3 space-y-1">
                          <div className="font-black text-emerald-950">
                            ✓ 1. {palmResult.chironomyHandType?.element?.[selectedLang] || palmResult.chironomyHandType?.element?.en}
                          </div>
                          <p className="text-stone-700 leading-relaxed">
                            {palmResult.chironomyHandType?.traits?.[selectedLang] || palmResult.chironomyHandType?.traits?.en}
                          </p>
                        </div>
                        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 space-y-1">
                          <div className="font-black text-amber-950">
                            ✓ 2. {palmResult.verdictTitle?.[selectedLang] || palmResult.verdictTitle?.en}
                          </div>
                          <p className="text-stone-700 leading-relaxed">
                            {palmResult.lifeLine?.indication?.[selectedLang] || palmResult.lifeLine?.indication?.en}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {serviceMode === "mukha_samudrika" && faceResult && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
                        <h3 className="text-lg font-black text-amber-950 font-serif">
                          👤 {devoteeName.trim()} — {pick7({ kn: "ಮುಖ ಸಾಮುದ್ರಿಕ ಪ್ರಥಮ ೨ ಉಚಿತ ದರ್ಶನ", en: "Mukha Samudrika (First 2 Insights Free)", hi: "मुख सामुद्रिक (प्रथम २ फल मुफ़्त)", mr: "मुख सामुद्रिक (पहिले २ फलादेश मोफत)", te: "ముఖ సాముద్రికం (మొదటి 2 ఉచితం)", ta: "முக சாமுத்ரிகா (முதல் 2 இலவசம்)", ml: "മുഖസാമുദ്രികം (ആദ്യ 2 സൗജന്യം)" }, m25SevenLang)}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                          {toNativeDigits7L(faceResult.overallTejasScore, m25SevenLang)}% Tejas
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-3 space-y-1">
                          <div className="font-black text-emerald-950">
                            ✓ 1. {faceResult.facialConstitution?.mahapurushaArchetype?.[selectedLang] || faceResult.facialConstitution?.mahapurushaArchetype?.en}
                          </div>
                          <p className="text-stone-700 leading-relaxed">
                            {faceResult.facialConstitution?.auraGlow?.[selectedLang] || faceResult.facialConstitution?.auraGlow?.en}
                          </p>
                        </div>
                        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 space-y-1">
                          <div className="font-black text-amber-950">
                            ✓ 2. {faceResult.features?.[0]?.name?.[selectedLang] || faceResult.features?.[0]?.name?.en}
                          </div>
                          <p className="text-stone-700 leading-relaxed">
                            {faceResult.features?.[0]?.vedicIndication?.[selectedLang] || faceResult.features?.[0]?.vedicIndication?.en}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {serviceMode === "prashna_shastra" && prashnaResult && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
                        <h3 className="text-lg font-black text-amber-950 font-serif">
                          🔮 {devoteeName.trim()} — {pick7({ kn: "ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ ಪ್ರಥಮ ೨ ಉಚಿತ ಉತ್ತರಗಳು", en: "Prashna Shastra (First 2 Answers Free)", hi: "प्रश्न शास्त्र (प्रथम २ उत्तर मुफ़्त)", mr: "प्रश्न शास्त्र (पहिले २ उत्तरे मोफत)", te: "ప్రశ్న శాస్త్రం (మొదటి 2 ఉచితం)", ta: "பிரசன்ன சாஸ்திரம் (முதல் 2 இலவசம்)", ml: "പ്രശ്നശാസ്ത്രം (ആദ്യ 2 സൗജന്യം)" }, m25SevenLang)}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                          {toNativeDigits7L(prashnaResult.ithasalaHarmonyScore, m25SevenLang)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-3 space-y-1">
                          <div className="font-black text-emerald-950">
                            ✓ 1. {prashnaResult.verdictTitle}
                          </div>
                          <p className="text-stone-700 leading-relaxed">
                            {prashnaResult.tajikaYogaLabel} • {prashnaResult.udayaLagnaName} ({prashnaResult.udayaLagnaLordName})
                          </p>
                        </div>
                        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 space-y-1">
                          <div className="font-black text-amber-950">
                            ✓ 2. ⏳ {prashnaResult.timingForecast}
                          </div>
                          <p className="text-stone-700 leading-relaxed">
                            #{toNativeDigits7L(prashnaResult.horaryNumber, m25SevenLang)} ({prashnaResult.seedLagnaName} / {prashnaResult.seedNakshatraName})
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Locked Standalone PDF Unlock Card (No Combining Services — Separate PDF Only) */}
                  <div className="bg-amber-50/90 border-2 border-[#D4AF37] rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                      <span>🔒</span>
                      <span>
                        {serviceMode === "hasta_samudrika"
                          ? pick7({ kn: "ಸಂಪೂರ್ಣ ಹಸ್ತ ಸಾಮುದ್ರಿಕ PDF ನಲ್ಲಿ: ಸಪ್ತ ಪರ್ವತ, ಪಂಚ ರೇಖೆ, ವಿವಾಹ & ಗೋಕರ್ಣ ಪರಿಹಾರ", en: "Unlock Full Hasta PDF: 7 Mounts, 5 Lines, Marriage Line, 100-Yr Milestones & Remedy", hi: "पूर्ण हस्त PDF में: ७ पर्वत, ५ रेखाएं, विवाह समय एवं गोकर्ण उपाय", mr: "पूर्ण हस्त PDF मध्ये: ७ पर्वत, ५ रेषा, विवाह काळ व उपाय", te: "పూర్తి హస్త PDF: 7 పర్వతాలు, 5 రేఖలు & గోకర్ణ పరిహారం", ta: "முழு ஹஸ்த PDF: 7 மேடுகள், 5 ரேகைகள் & பரிகாரம்", ml: "പൂർണ്ണ ഹസ്ത PDF: 7 മണ്ഡലങ്ങൾ, 5 രേഖകൾ & പരിഹാരം" }, m25SevenLang)
                          : serviceMode === "mukha_samudrika"
                            ? pick7({ kn: "ಸಂಪೂರ್ಣ ಮುಖ ಸಾಮುದ್ರಿಕ PDF ನಲ್ಲಿ: ಸಪ್ತ ಲಲಾಟ ರೇಖೆ, ೧೦೦-ವರ್ಷ ಕಾಲಚಕ್ರ, ತಿಲಕ ಫಲ & ಪರಿಹಾರ", en: "Unlock Full Mukha PDF: 7 Forehead Lines, Vertical Thirds, 100-Yr Milestones & Remedy", hi: "पूर्ण मुख PDF में: ७ ललाट रेखाएं, त्रिवर्ग, तिल फल एवं उपाय", mr: "पूर्ण मुख PDF मध्ये: ७ ललाट रेषा, वय-टप्पे व उपाय", te: "పూర్తి ముఖ PDF: 7 లలాట రేఖలు, తిలక ఫలం & పరిహారం", ta: "முழு முக PDF: 7 நெற்றி ரேகைகள், மச்ச பலன் & பரிகாரம்", ml: "പൂർണ്ണ മുഖ PDF: 7 നെറ്റി രേഖകൾ, കാലചക്രം & പരിഹാരം" }, m25SevenLang)
                            : pick7({ kn: "ಸಂಪೂರ್ಣ ಪ್ರಶ್ನ PDF ನಲ್ಲಿ: ತ್ರಿಸ್ಫುಟ, ಚತುಃಸ್ಫುಟ, ಛತ್ರ ರಾಶಿ, ಪಂಚಪಕ್ಷಿ ಬಲ & ಶಾಂತಿ ಪರಿಹಾರ", en: "Unlock Full Prashna PDF: Trisphuta, Chatusphuta, Chatra Rashi, Pancha Pakshi & Remedy", hi: "पूर्ण प्रश्न PDF में: त्रिस्फुट, चतुःस्फुट, छत्र राशि, पंचपक्षी व उपाय", mr: "पूर्ण प्रश्न PDF मध्ये: त्रिस्फुट, चतुःस्फुट, छत्र राशी व पंचपक्षी", te: "పూర్తి ప్రశ్న PDF: త్రిస్ఫుట, ఛత్ర రాశి & పంచపక్షి", ta: "முழு பிரசன்ன PDF: திரிஸ்புடம், சத்ர ராசி & பஞ்சபட்சி", ml: "പൂർണ്ണ പ്രശ്ന PDF: ത്രിസ്ഫുടം, ഛത്രരാശി & പഞ്ചപക്ഷി" }, m25SevenLang)}
                      </span>
                    </div>

                    <div className="bg-white/95 border border-emerald-300 rounded-xl p-3 text-xs space-y-1.5">
                      <div className="font-black text-emerald-950 flex items-center justify-between gap-2">
                        <span>
                          📄{" "}
                          {serviceMode === "hasta_samudrika"
                            ? pick7({ kn: "ಪ್ರತ್ಯೇಕ ಹಸ್ತ ಸಾಮುದ್ರಿಕ PDF", en: "Separate Hasta Samudrika PDF", hi: "पृथक हस्त सामुद्रिक PDF", mr: "स्वतंत्र हस्तसामुद्रिक PDF", te: "ప్రత్యేక హస్త సాముద్రిక PDF", ta: "தனி ஹஸ்த சாமுத்ரிகா PDF", ml: "പ്രത്യേക ഹസ്തസാമുദ്രിക PDF" }, m25SevenLang)
                            : serviceMode === "mukha_samudrika"
                              ? pick7({ kn: "ಪ್ರತ್ಯೇಕ ಮುಖ ಸಾಮುದ್ರಿಕ PDF", en: "Separate Mukha Samudrika PDF", hi: "पृथक मुख सामुद्रिक PDF", mr: "स्वतंत्र मुख सामुद्रिक PDF", te: "ప్రత్యేక ముఖ సాముద్రిక PDF", ta: "தனி முக சாமுத்ரிகா PDF", ml: "പ്രത്യേക മുഖസാമുദ്രിക PDF" }, m25SevenLang)
                              : pick7({ kn: "ಪ್ರತ್ಯೇಕ ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ PDF", en: "Separate Prashna Shastra PDF", hi: "पृथक प्रश्न शास्त्र PDF", mr: "स्वतंत्र प्रश्न शास्त्र PDF", te: "ప్రత్యేక ప్రశ్న శాస్త్ర PDF", ta: "தனி பிரசன்ன சாஸ்திர PDF", ml: "പ്രത്യേക പ്രശ്നശാസ്ത്ര PDF" }, m25SevenLang)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black">
                          {pick7({ kn: "ಪ್ರತ್ಯೇಕ PDF", en: "Separate PDF", hi: "पृथक PDF", mr: "स्वतंत्र PDF", te: "ప్రత్యేక PDF", ta: "தனி PDF", ml: "പ്രത്യേക PDF" }, m25SevenLang)}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-700 leading-relaxed font-semibold">
                        ✨{" "}
                        {pick7({
                          kn: "೨–೩ ಸುದೀರ್ಘ ವಿವರಣಾತ್ಮಕ ಪ್ಯಾರಾಗ್ರಾಫ್‌ಗಳು + ಕುಟುಂಬ, ಧನ/ಹಣ, ಆರೋಗ್ಯ ಮತ್ತು ವೃತ್ತಿ/ಉದ್ಯೋಗ ವಿಭಾಗಗಳನ್ನು ಒಳಗೊಂಡಿದೆ.",
                          en: "Includes 2–3 Detailed Narrative Paragraphs + Dedicated Family, Money, Health & Profession Sections.",
                          hi: "इसमें २–३ विस्तृत पैराग्राफ + परिवार, धन, स्वास्थ्य एवं व्यवसाय के समर्पित खंड शामिल हैं।",
                          mr: "यामध्ये २–३ सविस्तर परिच्छेद + कुटुंब, धन, आरोग्य आणि व्यवसाय यांचे स्वतंत्र विभाग समाविष्ट आहेत.",
                          te: "ఇందులో 2–3 వివరమైన పేరాలు + కుటుంబం, ధనం, ఆరోగ్యం మరియు వృత్తి ప్రత్యేక విభాగాలు ఉంటాయి.",
                          ta: "2–3 விரிவான பத்திகள் + குடும்பம், பணம், ஆரோக்கியம் & தொழில் சிறப்புப் பிரிவுகள் இதில் உள்ளன.",
                          ml: "2–3 വിശദമായ ഖണ്ഡികകളും + കുടുംബം, ധനം, ആരോഗ്യം, തൊഴിൽ എന്നീ പ്രത്യേക വിഭാഗങ്ങളും ഇതിൽ ഉൾപ്പെടുന്നു."
                        }, m25SevenLang)}
                      </p>
                      <p className="text-[11px] text-amber-900 leading-relaxed">
                        💬{" "}
                        {pick7({
                          kn: "ಹೆಚ್ಚಿನ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಸಂಪೂರ್ಣ ಉತ್ತರಗಳಿಗಾಗಿ ಕೆಳಗೆ ಈ ಪ್ರತ್ಯೇಕ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
                          en: "To ask further questions and receive complete answers, scroll below and download this separate PDF.",
                          hi: "आगे के प्रश्नों और पूर्ण उत्तरों के लिए नीचे जाकर यह पृथक PDF डाउनलोड करें।",
                          mr: "पुढील प्रश्न आणि संपूर्ण उत्तरांसाठी खाली जाऊन ही स्वतंत्र PDF डाउनलोड करा.",
                          te: "తదుపరి ప్రశ్నలు & పూర్తి సమాధానాల కోసం క్రిందికి వెళ్లి ఈ ప్రత్యేక PDF డൗన్‌లోడ్ చేయండి.",
                          ta: "மேலும் கேள்விகள் & முழு பதில்களுக்கு கீழே சென்று இந்தத் தனி PDF-ஐ பதிவிறக்கவும்.",
                          ml: "കൂടുതൽ ചോദ്യങ്ങൾക്കും പൂർണ്ണ ഉത്തരങ്ങൾക്കുമായി താഴെ ഈ പ്രത്യേക PDF ഡൗൺലോഡ് ചെയ്യുക."
                        }, m25SevenLang)}
                      </p>
                    </div>

                    {!showPaymentSection && !isPaymentVerified && (
                      <button
                        type="button"
                        onClick={() => {
                          const pkg: HotelPackageType =
                            serviceMode === "hasta_samudrika"
                              ? "palm_150"
                              : serviceMode === "mukha_samudrika"
                                ? "face_150"
                                : "prashna_200";
                          setSelectedPackage(pkg);
                          setShowPaymentSection(true);
                          setTimeout(() => {
                            document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                          }, 100);
                        }}
                        className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-lg cursor-pointer"
                      >
                        📥{" "}
                        {pick7({
                          kn: "ಸಂಪೂರ್ಣ ಪ್ರತ್ಯೇಕ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
                          en: "Download Complete Separate PDF Report",
                          hi: "सम्पूर्ण पृथक PDF रिपोर्ट डाउनलोड करें",
                          mr: "संपूर्ण स्वतंत्र PDF अहवाल डाउनलोड करा",
                          te: "సంపూర్ణ ప్రత్యేక PDF రిపోర్ట్ డౌన్‌లోడ్ చేయండి",
                          ta: "முழு தனி PDF அறிக்கையை பதிவிறக்கவும்",
                          ml: "സമ്പൂർണ്ണ പ്രത്യേക PDF റിപ്പോർട്ട് ഡൗൺലോഡ് ചെയ്യൂ"
                        }, m25SevenLang)}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {serviceMode === "kundli" && secretResult && (
                <>
                  {/* Header Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
                    <div>
                      <span className="text-[11px] font-bold tracking-wider text-amber-800 uppercase flex items-center gap-1">
                        <span className="inline-block animate-spin-slow text-amber-600">☸</span>
                        <span>{ui.resultBadge}</span>
                      </span>
                      <h3 className="text-xl font-black text-amber-950 font-serif">
                        {secretResult.devoteeName} {ui.resultHeading}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold shadow-sm">
                      {ui.authenticTruthBadge}
                    </span>
                  </div>

                  {/* ── STAGE 1: Today's Live Tarabala & Table-Side Energy Hook ── */}
                  {secretResult.todayLiveTarabala && (
                    <div className="bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-amber-500/10 border-2 border-amber-400/80 rounded-xl p-3.5 space-y-1.5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">📍</span>
                          <span className="text-[11px] uppercase font-bold text-amber-950 tracking-wider">
                            {isHotelTableContext
                              ? (selectedLang === "kn" ? "ಇಂದಿನ ಲೈವ್ ತಾರಾಬಲ & ಟೇಬಲ್ ಚೈತನ್ಯ"
                                : selectedLang === "hi" ? "आज का लाइव ताराबल एवं टेबल ऊर्जा"
                                  : selectedLang === "mr" ? "आजचे थेट ताराबल व टेबल ऊर्जा"
                                    : selectedLang === "te" ? "నేటి లైవ్ తారాబలం & టేబుల్ ఎనర్జీ"
                                      : selectedLang === "ta" ? "இன்றைய நேரடி தாரபலன் & மேஜை ஆற்றல்"
                                        : selectedLang === "ml" ? "ഇന്നത്തെ ലൈവ് താരാബലവും ടേബിൾ ഊർജ്ജവും"
                                          : "Today's Live Tarabala & Dining Table Energy")
                              : pick7({
                                  kn: "ಇಂದಿನ ಲೈವ್ ತಾರಾಬಲ & ಗ್ರಹ ಚೈತನ್ಯ",
                                  en: "Today's Live Tarabala & Cosmic Energy",
                                  hi: "आज का लाइव ताराबल एवं ग्रह ऊर्जा",
                                  mr: "आजचे थेट ताराबल व ग्रह ऊर्जा",
                                  te: "నేటి లైవ్ తారాబలం & గ్రహ శక్తి",
                                  ta: "இன்றைய நேரடி தாரபலன் & கிரக ஆற்றல்",
                                  ml: "ഇന്നത്തെ ലൈവ് താരാബലവും ഗ്രഹ ഊർജ്ജവും"
                                }, m25SevenLang)}
                          </span>
                        </div>
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-400 shadow-xs">
                          ✨ {secretResult.todayLiveTarabala.energyBadge}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-black text-amber-950 font-serif">
                        {secretResult.todayLiveTarabala.headline} — <span className="font-medium text-stone-700">{secretResult.todayLiveTarabala.guidanceText}</span>
                      </div>
                      {secretResult.todayLiveTarabala.chandrashtamaAlert && (
                        <div className="text-[11px] font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
                          {secretResult.todayLiveTarabala.chandrashtamaAlert}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── STAGE 2: Past 24-Month Mathematical Verification Box ── */}
                  {secretResult.pastVerification && (
                    <div className="bg-[#FAF7F0] border-2 border-[#8B263E] rounded-xl p-4 space-y-2 shadow-sm">
                      <div className="flex items-center justify-between gap-2 border-b border-rose-200 pb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">🔍</span>
                          <h4 className="text-xs sm:text-sm font-black text-[#5C1D24] uppercase tracking-wide font-serif">
                            {selectedLang === "kn" ? "ಕಳೆದ ೧೮-೨೪ ತಿಂಗಳ ಗಣಿತ ಸತ್ಯ ಪರಿಶೀಲನೆ"
                              : selectedLang === "hi" ? "विगत १८-२४ माह का गणितीय सत्यापन"
                                : selectedLang === "mr" ? "मागील १८-२४ महिन्यांची गणितीय पडताळणी"
                                  : selectedLang === "te" ? "గత 18-24 నెలల ఖచ్చితమైన గణిత పరిశీలన"
                                    : selectedLang === "ta" ? "கடந்த 18-24 மாத கணித உண்மை சரிபார்ப்பு"
                                      : selectedLang === "ml" ? "കഴിഞ്ഞ 18-24 മാസങ്ങളിലെ ഗണിത പരിശോധന"
                                        : "Past 18-24 Month Mathematical Verification"}
                          </h4>
                        </div>
                        <span className="text-[10px] font-bold text-stone-500">
                          {secretResult.pastVerification.periodLabel}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#8B263E]">
                        ⚡ {secretResult.pastVerification.headline}
                      </div>
                      <p className="text-[11px] text-stone-700 italic">
                        {secretResult.pastVerification.proofText}
                      </p>
                      <ul className="text-xs text-stone-800 space-y-1 list-disc list-inside">
                        {secretResult.pastVerification.symptoms.map((symptom, sIdx) => (
                          <li key={sIdx} className="leading-relaxed">
                            {symptom}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Astrological Coordinates Ribbon */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-amber-50/80 border-2 border-amber-200 rounded-xl p-2.5">
                    <div>
                      <span className="text-stone-500 block text-[10px]">{ui.moonSignLabel}:</span>
                      <span className="font-bold text-amber-950">{secretResult.moonSignName}</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-[10px]">{ui.starLabel}:</span>
                      <span className="font-bold text-amber-950">
                        {secretResult.nakshatraName} ({secretResult.moonPada})
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-[10px]">{ui.lagnaLabel}:</span>
                      <span className="font-bold text-amber-950">{secretResult.lagnaSignName}</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-[10px]">{ui.h8LordLabel}:</span>
                      <span className="font-bold text-amber-950">{secretResult.h8LordName}</span>
                    </div>
                  </div>

                  {/* Paragraph 1: Outward Composure vs Hidden Inner Dilemma */}
                  <div className="bg-gradient-to-r from-amber-50/90 via-[#FFFDF7] to-amber-50/40 border-l-4 border-amber-500 rounded-r-xl p-4 text-xs sm:text-sm text-stone-800 leading-relaxed font-serif space-y-2 shadow-sm">
                    <div className="text-xs font-bold text-amber-900 flex items-center gap-1">
                      <span>{ui.paragraph1Title}</span>
                    </div>
                    <div className="text-stone-800 text-justify leading-relaxed">
                      {renderPsychologicalAntarangaText(secretResult.paragraph1, selectedLang, 1)}
                    </div>
                  </div>

                  {/* Paragraph 2: Subconscious Solitude & The Unspoken Truth */}
                  <div className="bg-gradient-to-r from-amber-50/90 via-[#FFFDF7] to-amber-50/40 border-l-4 border-amber-400 rounded-r-xl p-4 text-xs sm:text-sm text-stone-800 leading-relaxed font-serif space-y-2 shadow-sm">
                    <div className="text-xs font-bold text-amber-900 flex items-center gap-1">
                      <span>{ui.paragraph2Title}</span>
                    </div>
                    <div className="text-stone-800 text-justify leading-relaxed">
                      {renderPsychologicalAntarangaText(secretResult.paragraph2, selectedLang, 2)}
                    </div>
                  </div>

                  {/* Sacred Kshetra Blessing */}
                  <div className="bg-amber-100/70 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed font-serif shadow-sm">
                    {secretResult.kshetraBlessing}
                  </div>

                  {/* ── STAGE 4: Two High-Curiosity Mini-Cards (Maandi Knot & Yogi/Avayogi) ── */}
                  {secretResult.curiosityMiniCards && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {/* Card A: Maandi 99% Knot */}
                      <div className="bg-gradient-to-br from-amber-50 to-orange-50/70 border-2 border-amber-300 rounded-xl p-3.5 space-y-2 shadow-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">⏳</span>
                          <h5 className="text-xs sm:text-sm font-black text-amber-950 font-serif">
                            {secretResult.curiosityMiniCards.maandiCard.title}
                          </h5>
                        </div>
                        <p className="text-[11px] text-stone-700 leading-relaxed font-serif">
                          {secretResult.curiosityMiniCards.maandiCard.desc}
                        </p>
                        <div className="text-[10px] font-bold text-amber-950 bg-amber-200/80 border border-amber-300 rounded-lg px-2.5 py-1 text-center">
                          {secretResult.curiosityMiniCards.maandiCard.lockedCta}
                        </div>
                      </div>

                      {/* Card B: Yogi vs Avayogi */}
                      <div className="bg-gradient-to-br from-yellow-50 to-amber-50/70 border-2 border-yellow-300 rounded-xl p-3.5 space-y-2 shadow-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">🧲</span>
                          <h5 className="text-xs sm:text-sm font-black text-amber-950 font-serif">
                            {secretResult.curiosityMiniCards.yogiCard.title}
                          </h5>
                        </div>
                        <p className="text-[11px] text-stone-700 leading-relaxed font-serif">
                          {secretResult.curiosityMiniCards.yogiCard.desc}
                        </p>
                        <div className="text-[10px] font-bold text-amber-950 bg-yellow-200/80 border border-yellow-300 rounded-lg px-2.5 py-1 text-center">
                          {secretResult.curiosityMiniCards.yogiCard.lockedCta}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ═══════════════════════════════════════════════════════════════ */}
                  {/* 🌟 FREE FEATURE SUITE: COSMIC VOLTAGE, MOORTHY NIRNAYA,        */}
                  {/*    LUCKY BLUEPRINT, 5-YEAR TEASER & DINING SOCIAL PROOF        */}
                  {/* ═══════════════════════════════════════════════════════════════ */}

                  {/* 1. ⚡ COSMIC LIFE VOLTAGE & GOCHARA NIRNAYA */}
                  {secretResult.cosmicVoltage && (
                    <div className="bg-white/95 border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">⚡</span>
                          <div>
                            <h4 className="text-sm sm:text-base font-black text-amber-950 font-serif">
                              {ui.gocharaSectionTitle}
                            </h4>
                            <p className="text-[11px] text-stone-600">
                              {secretResult.cosmicVoltage.energyLabel}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-black text-amber-700">
                            {secretResult.cosmicVoltage.energyScore}%
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            {ui.gocharaSectionBadge}
                          </span>
                        </div>
                      </div>

                      {/* Animated Energy Progress Meter */}
                      <div className="w-full bg-amber-100 rounded-full h-3 overflow-hidden border border-amber-300 p-0.5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-amber-500 to-yellow-500 transition-all duration-1000 shadow-md"
                          style={{ width: `${secretResult.cosmicVoltage.energyScore}%` }}
                        />
                      </div>
                      <p className="text-xs text-stone-800 leading-relaxed font-serif">
                        {secretResult.cosmicVoltage.energyDesc}
                      </p>

                      {/* 3-Pillar Gochara & Dasha Ribbon */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                        {/* Shani Transit Status */}
                        <div className="bg-gradient-to-b from-[#FFFDF7] to-amber-50/50 border border-amber-200 rounded-xl p-2.5 space-y-1 shadow-sm">
                          <span className="text-[10px] uppercase font-bold text-stone-600 block">
                            🪐 {ui.shaniTransitTitle}
                          </span>
                          <span className="font-bold text-amber-950 block">
                            {secretResult.cosmicVoltage.shaniGocharaStatus}
                          </span>
                          <p className="text-[10px] text-stone-600 leading-tight">
                            {secretResult.cosmicVoltage.shaniGocharaImpact}
                          </p>
                        </div>

                        {/* Guru Bala Status */}
                        <div className="bg-gradient-to-b from-[#FFFDF7] to-amber-50/50 border border-amber-200 rounded-xl p-2.5 space-y-1 shadow-sm">
                          <span className="text-[10px] uppercase font-bold text-stone-600 block">
                            🌟 {ui.guruBalaTitle}
                          </span>
                          <span className="font-bold text-amber-900 block">
                            {secretResult.cosmicVoltage.guruGocharaStatus}
                          </span>
                          <p className="text-[10px] text-stone-600 leading-tight">
                            {secretResult.cosmicVoltage.guruGocharaImpact}
                          </p>
                        </div>

                        {/* Running Dasha & Bhukti */}
                        <div className="bg-gradient-to-b from-[#FFFDF7] to-amber-50/50 border border-amber-200 rounded-xl p-2.5 space-y-1 shadow-sm">
                          <span className="text-[10px] uppercase font-bold text-stone-600 block">
                            ⏳ {ui.runningDashaTitle}
                          </span>
                          <span className="font-bold text-amber-950 block">
                            {secretResult.cosmicVoltage.activeMahadasha} - {secretResult.cosmicVoltage.activeBhukti}
                          </span>
                          <span className="text-[10px] text-stone-600 block">
                            {secretResult.cosmicVoltage.dashaPeriodText}
                          </span>
                        </div>
                      </div>

                      {/* Turning Point Verdict Card */}
                      <div className="bg-amber-50/90 border-l-4 border-amber-500 rounded-r-xl p-3 text-xs text-amber-950 font-serif leading-relaxed shadow-sm">
                        <span className="font-bold text-amber-900 block mb-0.5">
                          ⚖️ {ui.turningPointVerdictTitle}
                        </span>
                        {secretResult.cosmicVoltage.turningPointVerdict}
                      </div>
                    </div>
                  )}

                  {/* 2. 🏆 CLASSICAL MOORTHY NIRNAYA (ಮೂರ್ತಿ ನಿರ್ಣಯ) */}
                  {secretResult.moorthyNirnaya && (
                    <div className="bg-gradient-to-r from-amber-50 via-[#FFFDF7] to-amber-50 border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 shadow-xl space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">
                            {secretResult.moorthyNirnaya.tier === "swarna" ? "🥇"
                              : secretResult.moorthyNirnaya.tier === "rajata" ? "🥈"
                                : secretResult.moorthyNirnaya.tier === "tamra" ? "🥉"
                                  : "🛡️"}
                          </span>
                          <div>
                            <h4 className="text-sm sm:text-base font-black text-amber-950 font-serif">
                              {secretResult.moorthyNirnaya.title}: {secretResult.moorthyNirnaya.moorthyName}
                            </h4>
                            <span className="text-[11px] font-bold text-amber-800">
                              {secretResult.moorthyNirnaya.badge}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                          {ui.moorthyClassicalBadge}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-serif">
                        {secretResult.moorthyNirnaya.description}
                      </p>
                    </div>
                  )}

                  {/* 3. 💎 FREE DIVINE LUCKY BLUEPRINT */}
                  {secretResult.luckyElements && (
                    <div className="bg-white/95 border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
                      <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">💎</span>
                          <h4 className="text-xs sm:text-sm font-black text-amber-950 uppercase tracking-wider font-serif">
                            {ui.luckyBlueprintTitle}
                          </h4>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                          {ui.luckyBlueprintBadge}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {/* Gemstone */}
                        <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 space-y-0.5 shadow-sm">
                          <span className="text-[10px] text-stone-600 block font-medium">
                            💍 {ui.luckyGemstoneLabel}
                          </span>
                          <span className="font-bold text-amber-950 text-xs sm:text-sm block truncate">
                            {secretResult.luckyElements.gemstone}
                          </span>
                        </div>

                        {/* Auspicious Direction & Color */}
                        <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 space-y-0.5 shadow-sm">
                          <span className="text-[10px] text-stone-600 block font-medium">
                            🧭 {ui.luckyDirectionColorLabel}
                          </span>
                          <span className="font-bold text-amber-950 text-xs sm:text-sm block truncate">
                            {secretResult.luckyElements.luckyDirection} • {secretResult.luckyElements.luckyColor}
                          </span>
                        </div>
                      </div>

                      {/* Ishta Devata Banner */}
                      <div className="bg-amber-100/70 border border-amber-300 rounded-xl px-3 py-2 flex items-center gap-2 text-xs text-amber-950 font-serif shadow-sm">
                        <span className="text-base">🕉️</span>
                        <span>
                          <strong className="text-amber-900">{ui.ishtaDevataLabel}</strong>{" "}
                          {secretResult.luckyElements.ishtaDevata}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 4. 🔮 NEXT 5-YEAR HORIZON SNEAK PREVIEW & LOCKED TEASERS */}
                  {secretResult.fiveYearPreview && (
                    <div className="bg-gradient-to-b from-[#FFFDF7] to-amber-50/50 border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🔮</span>
                          <div>
                            <h4 className="text-sm sm:text-base font-black text-amber-950 font-serif">
                              {ui.fiveYearPreviewTitle}
                            </h4>
                            <p className="text-[11px] text-stone-600">
                              {ui.fiveYearPreviewSubtitle}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 uppercase tracking-wider">
                          {ui.year1FreeBadge}
                        </span>
                      </div>

                      {/* YEAR 1 (2026 - 2027) UNLOCKED FREE CARD */}
                      <div className="bg-gradient-to-br from-amber-50 via-white to-amber-100/60 border-2 border-amber-400 rounded-xl p-3.5 sm:p-4 space-y-2 shadow-md">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-amber-200 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-stone-950 bg-amber-400 px-2 py-0.5 rounded-full">
                              {secretResult.fiveYearPreview.year1.gregorianRange}
                            </span>
                            <span className="text-xs font-bold text-amber-900">
                              {secretResult.fiveYearPreview.year1.samvatsaraName}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-emerald-700">
                            ⚡ {ui.vitalityScoreLabel}: {secretResult.fiveYearPreview.year1.vitalityScore}%
                          </span>
                        </div>

                        <h5 className="text-xs sm:text-sm font-bold text-amber-950 font-serif">
                          {secretResult.fiveYearPreview.year1.headline}
                        </h5>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="bg-white border border-amber-300 rounded-lg p-2.5 shadow-sm">
                            <span className="text-amber-900 font-bold block mb-0.5">
                              🍂 {ui.turningPointSeasonLabel}
                            </span>
                            <span className="text-stone-800">
                              {secretResult.fiveYearPreview.year1.turningPointSeason}
                            </span>
                          </div>

                          <div className="bg-white border border-emerald-300 rounded-lg p-2.5 shadow-sm">
                            <span className="text-emerald-800 font-bold block mb-0.5">
                              🌟 {ui.goldenOpportunityLabel}
                            </span>
                            <span className="text-stone-800">
                              {secretResult.fiveYearPreview.year1.goldenOpportunity}
                            </span>
                          </div>
                        </div>

                        <div className="bg-amber-100/80 border border-amber-300 rounded-lg p-2.5 text-xs text-amber-950 font-serif shadow-sm">
                          <span className="font-bold text-amber-900 block mb-0.5">
                            ⚠️ {ui.cautionAlertLabel}
                          </span>
                          {secretResult.fiveYearPreview.year1.cautionAlert}
                        </div>
                      </div>

                      {/* YEARS 2 TO 5: 4 LOCKED CLIFFHANGER TEASERS */}
                      <div className="space-y-2 pt-1">
                        <div className="text-center">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                            {ui.lockedYearsNotice}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {secretResult.fiveYearPreview.lockedYears.map((item) => (
                            <div
                              key={item.yearNum}
                              onClick={() => {
                                const target = document.getElementById("package-select-section");
                                if (target) target.scrollIntoView({ behavior: "smooth" });
                              }}
                              className="bg-white border-2 border-amber-200 hover:border-amber-500 rounded-xl p-3 space-y-1.5 cursor-pointer transition hover:bg-amber-50/60 group shadow-sm"
                            >
                              <div className="flex items-center justify-between text-xs pb-1 border-b border-amber-100">
                                <span className="font-bold text-amber-950">
                                  {ui.yearNumLabel} {item.yearNum} ({item.gregorianRange})
                                </span>
                                <span className="text-amber-600 text-sm group-hover:scale-110 transition">🔒</span>
                              </div>
                              <p className="text-xs text-stone-800 font-serif leading-relaxed">
                                {item.headlineQuestion}
                              </p>
                              <div className="flex items-center justify-between text-[11px] pt-1">
                                <span className="text-stone-600 text-[10px]">{item.keyTheme}</span>
                                <span className="text-amber-800 font-bold group-hover:underline text-[10px]">
                                  {item.teaserCta} &rarr;
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4B. 🔮 LIVE PRASHNA SHASTRA, SANKHYA NUMEROLOGY & BIOMETRIC ACCURACY CARD */}
                  {(prashnaResult || sankhyaProfile) && (
                    <div className="bg-[#FFFDF7] border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 space-y-3 shadow-lg">
                      {timePrecision !== "exact" && (
                        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-1 text-xs">
                          <div className="font-black text-emerald-950 flex items-center justify-between flex-wrap gap-1">
                            <span>
                              🛡️{" "}
                              {timePrecision === "approx_window" && resolvedBtrLabel
                                ? resolvedBtrLabel
                                : timePrecision === "date_only_chandra"
                                  ? pick7({
                                    kn: "೧೦೦% ಅಧಿಕೃತ ಚಂದ್ರ ಲಗ್ನ + ಸೂರ್ಯ + ಸಂಖ್ಯಾ ಶಾಸ್ತ್ರ ವಿಶ್ಲೇಷಣೆ",
                                    en: "100% Authentic Chandra Lagna + Surya + Sankhya Anchor",
                                    hi: "१००% प्रामाणिक चंद्र लग्न + सूर्य + संख्या शास्त्र विश्लेषण",
                                    mr: "१००% अचूक चंद्र लग्न + सूर्य + संख्याशास्त्र विश्लेषण",
                                    te: "100% ఖచ్చితమైన చంద్ర లగ్నం + సూర్య + సంఖ్యాశాస్త్రం",
                                    ta: "100% துல்லிய சந்திர லக்னம் + சூரிய + எண் கணிதம்",
                                    ml: "100% കൃത്യമായ ചന്ദ്രലഗ്ന + സൂര്യ + സംഖ്യാശാസ്ത്ര ഫലം"
                                  }, m25SevenLang)
                                  : pick7({
                                    kn: "೧೦೦% ತಕ್ಷಣದ ಶ್ರೀ ಗೋಕರ್ಣ ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ & ನಾಮ ಸಂಖ್ಯಾಶಾಸ್ತ್ರ",
                                    en: "100% Authentic Table Udaya Prashna (1–108) & Chaldean Numerology",
                                    hi: "१००% प्रामाणिक उदय प्रश्न (१–१०८) एवं चाल्डियन अंकशास्त्र",
                                    mr: "१००% अचूक उदय प्रश्न (१–१०८) व चाल्डियन अंकशास्त्र",
                                    te: "100% ఖచ్చితమైన ఉదయ ప్రశ్న (1–108) & చాల్డియన్ సంఖ్యాశాస్త్రం",
                                    ta: "100% துல்லிய உதய பிரசன்னம் (1–108) & எண் கணிதம்",
                                    ml: "100% കൃത്യമായ ഉദയ പ്രശ്നം (1–108) & ചാൽഡിയൻ സംഖ്യാശാസ്ത്രം"
                                  }, m25SevenLang)}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-950">
                              {pick7({ kn: "ಶುದ್ಧ ಗಣಿತ", en: "Zero Fake Noon Time", hi: "शुद्ध गणित", mr: "शुद्ध गणित", te: "శుద్ధ గణితం", ta: "துல்லிய கணிதம்", ml: "ശുദ്ധ ഗണിതം" }, m25SevenLang)}
                            </span>
                          </div>
                          <p className="text-[11px] text-emerald-900 leading-snug">
                            {pick7({
                              kn: "ಮುಂದೆ ಪೋಷಕರಿಂದ ನಿಖರ ಸಮಯ ತಿಳಿದರೆ, ಇದೇ ಲಿಂಕ್ ಮೂಲಕ ಪುನಃ ಉಚಿತವಾಗಿ ಪರಿಶೀಲಿಸಬಹುದು.",
                              en: "If your family confirms exact birth time later, you can return to this QR link anytime for an instant exact-Lagna verification.",
                              hi: "यदि बाद में सही जन्म समय पता चले, तो इसी QR लिंक से सटीक लग्न पुनः देख सकते हैं।",
                              mr: "नंतर अचूक जन्मवेळ कळल्यास, याच QR लिंकवर येऊन अचूक लग्न तपासू शकता.",
                              te: "తర్వాత ఖచ్చితమైన సమయం తెలిస్తే, ఇదే QR లింక్ ద్వారా మళ్లీ సరిచూసుకోవచ్చు.",
                              ta: "பின்னர் சரியான நேரம் தெரிந்தால், இதே QR இணைப்பில் மீண்டும் சரிபார்க்கலாம்.",
                              ml: "പിന്നീട് കൃത്യസമയം അറിഞ്ഞാൽ ഇതേ QR ലിങ്കിൽ വീണ്ടും പരിശോധിക്കാം."
                            }, m25SevenLang)}
                          </p>
                        </div>
                      )}

                      {sankhyaProfile && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-1 text-xs">
                          <div className="font-black text-amber-950">
                            🔢 {pick7({
                              kn: "ಸಂಖ್ಯಾ ಶಾಸ್ತ್ರ & ಸೂರ್ಯ ರಾಶಿ",
                              en: "Chaldean Sankhya & Surya Axis",
                              hi: "संख्या शास्त्र एवं सूर्य राशि",
                              mr: "अंकशास्त्र व सूर्य राशी",
                              te: "సంఖ్యాశాస్త్రం & సూర్య రాశి",
                              ta: "எண் கணிதம் & சூரிய ராசி",
                              ml: "സംഖ്യാശാസ്ത്രവും സൂര്യരാശിയും"
                            }, m25SevenLang)}
                          </div>
                          <div className="text-[11px] font-bold text-amber-900">
                            {pick7({ kn: "ಮೂಲಾಂಕ", en: "Mulank", hi: "मूलांक", mr: "मूलांक", te: "మూలాంకం", ta: "மூல எண்", ml: "മൂലാംകം" }, m25SevenLang)}: {toNativeDigits7L(sankhyaProfile.mulank, m25SevenLang)} •{" "}
                            {pick7({ kn: "ಭಾಗ್ಯಾಂಕ", en: "Bhagyank", hi: "भाग्यांक", mr: "भाग्यांक", te: "భాగ్యాంకం", ta: "விதி எண்", ml: "ഭാഗ്യാംകം" }, m25SevenLang)}: {toNativeDigits7L(sankhyaProfile.bhagyank, m25SevenLang)}
                          </div>
                          <div className="text-[11px] text-stone-700">
                            {sankhyaProfile.rulingPlanet} • {sankhyaProfile.luckyColor} • {sankhyaProfile.suryaLagnaName}
                          </div>
                          <div className="text-[11px] text-stone-700 leading-snug">
                            ✨ {sankhyaProfile.coreStrengths}
                          </div>
                        </div>
                      )}

                      {/* 1-Tap WhatsApp Free Preview Share */}
                      <div className="flex justify-end">
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            `🕉️ ${devoteeName.trim()} — ${activePortalBrandName}\n🌙 ${secretResult.moonSignName}\n🔢 ${sankhyaProfile ? `${sankhyaProfile.rulingPlanet} (${sankhyaProfile.luckyColor})` : ""}\n✨ ${typeof window !== "undefined" ? window.location.href : "https://baggonapanchanga.com/antaranga"}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow transition"
                        >
                          <span>💬</span>
                          <span>
                            {pick7({
                              kn: "ಉಚಿತ ಫಲಿತಾಂಶ WhatsApp ಹಂಚಿಕೊಳ್ಳಿ",
                              en: "Share Free Preview on WhatsApp",
                              hi: "व्हाट्सऐप पर निःशुल्क झलक साझा करें",
                              mr: "व्हॉट्सॲपवर मोफत झलक शेअर करा",
                              te: "ఉచిత ఫలితాన్ని WhatsApp లో షేర్ చేయండి",
                              ta: "இலவச பலனை WhatsApp-இல் பகிரவும்",
                              ml: "സൗജന്യ ഫലം WhatsApp വഴി പങ്കിടുക"
                            }, m25SevenLang)}
                          </span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* 5. CONVERSION OFFER CARD (Pure Baggona Panchanga by default; Dining badge only if table/hotel params) */}
                  {secretResult.diningOffer && (
                    <div className="bg-gradient-to-r from-amber-100/90 via-[#FFF9EC] to-amber-100/90 border-2 border-[#D4AF37] rounded-2xl p-4 sm:p-5 text-center space-y-3 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37] text-stone-950 text-xs font-black uppercase tracking-wider shadow">
                        <span>{isHotelTableContext ? "🍽️" : "🕉️"}</span>
                        <span>{isHotelTableContext ? ui.dinerSpecialBadge : PUBLIC_PANCHANGA_BRAND_NAME}</span>
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-amber-950 font-serif">
                        {secretResult.diningOffer.headline}
                      </h4>
                      <p className="text-xs text-stone-800 max-w-md mx-auto">
                        {secretResult.diningOffer.subheadline}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left text-xs text-stone-800 pt-1">
                        {secretResult.diningOffer.features.map((feat, i) => (
                          <div key={i} className="flex items-start gap-1.5 bg-white/90 p-2 rounded-lg border border-amber-300 shadow-sm">
                            <span className="text-emerald-700 font-black">✓</span>
                            <span className="text-[11px] leading-snug">{feat}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 space-y-2">
                        <div className="text-[11px] font-bold text-amber-950">{offerCopy.quickStripTitle}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              switchKundliPackage("consult_250");
                              setOfferCategoryFilter("consult");
                              setTimeout(() => {
                                document.getElementById("package-select-section")?.scrollIntoView({ behavior: "smooth" });
                              }, 80);
                            }}
                            className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-105 text-stone-950 font-black text-xs shadow-md active:scale-95 transition cursor-pointer"
                          >
                            {offerCopy.quickPillConsult}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              switchKundliPackage("calendar_250");
                              setOfferCategoryFilter("calendar");
                              setTimeout(() => {
                                document.getElementById("package-select-section")?.scrollIntoView({ behavior: "smooth" });
                              }, 80);
                            }}
                            className="px-3 py-2.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-500 text-amber-950 font-black text-xs shadow-sm active:scale-95 transition cursor-pointer"
                          >
                            {offerCopy.quickPillCalendar}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              switchKundliPackage("current_250");
                              setOfferCategoryFilter("pdfs");
                              setTimeout(() => {
                                document.getElementById("package-select-section")?.scrollIntoView({ behavior: "smooth" });
                              }, 80);
                            }}
                            className="px-3 py-2.5 rounded-xl bg-amber-950 hover:bg-stone-900 text-amber-200 font-bold text-xs shadow-md active:scale-95 transition cursor-pointer"
                          >
                            {offerCopy.quickPillPdf}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── STEP 3: CATEGORY-WISE UPGRADES HUB (20-Min ₹320 Link • 1-Month ₹300 QR • PDFs ₹350/₹450 • Express) ── */}
                  <div id="package-select-section" className="pt-2 space-y-4 scroll-mt-6">
                    <div className="text-center space-y-1.5">
                      <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-black tracking-wide uppercase shadow-sm">
                        {offerCopy.hubBadge}
                      </span>
                      <h4 className="text-lg sm:text-xl font-black text-amber-950 font-serif">
                        {offerCopy.hubTitle}
                      </h4>
                      <p className="text-xs text-stone-700 max-w-xl mx-auto leading-relaxed">
                        {offerCopy.hubSubtitle}
                      </p>
                    </div>

                    {/* Category Filter Navigation Pills (Samudrika/Prashna Express hidden per public QR launch spec) */}
                    <div
                      id="category-filter-bar"
                      className="flex flex-wrap items-center justify-center gap-1.5 bg-amber-50/80 border border-amber-200 rounded-2xl p-2"
                    >
                      {(["all", "consult", "calendar", "pdfs"] as HotelOfferCategoryFilter[]).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setOfferCategoryFilter(cat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${offerCategoryFilter === cat
                            ? "bg-amber-950 text-amber-200 shadow-sm"
                            : "bg-white text-stone-700 border border-amber-200 hover:border-amber-400"
                            }`}
                        >
                          {offerCopy.tabs[cat]}
                        </button>
                      ))}
                    </div>

                    {/* CATEGORY 1: 💬 20-MINUTE PRIVATE CONSULTATION LINK (₹250) */}
                    {(offerCategoryFilter === "all" || offerCategoryFilter === "consult") && (
                      <div
                        id="category-card-consult-250"
                        onClick={() => switchKundliPackage("consult_250")}
                        className={`p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all text-left space-y-3 relative ${selectedPackage === "consult_250" || selectedPackage === "consult_320"
                          ? "bg-gradient-to-b from-amber-100/80 via-[#FFFDF7] to-white border-amber-600 shadow-xl ring-2 ring-amber-500"
                          : "bg-white/95 border-amber-300 hover:border-amber-500 shadow-md"
                          }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-200">
                            {offerCopy.consultCatTag}
                          </span>
                          <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 shadow-sm">
                            {offerCopy.consultBadge}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5">
                          <div className="space-y-1 flex-1 min-w-[210px]">
                            <h5 className="text-base sm:text-lg font-black text-amber-950 font-serif flex items-center gap-1.5">
                              <span>💬</span>
                              <span>{offerCopy.consultTitle}</span>
                            </h5>
                            <p className="text-xs text-stone-700 leading-relaxed">
                              {offerCopy.consultSubtitle}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs text-stone-500 line-through block">{offerCopy.consultOldPrice}</span>
                            <span className="text-2xl font-black text-amber-900">{offerCopy.consultPriceLabel}</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="text-xs font-black text-amber-900">{offerCopy.consultDetailsHeader}</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {offerCopy.consultBreakdown.map((item, idx) => (
                              <div
                                key={idx}
                                className="bg-amber-50/70 border border-amber-200 rounded-xl p-2.5 space-y-1"
                              >
                                <div className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                                  <span>{item.icon}</span>
                                  <span>{item.categoryLabel}</span>
                                </div>
                                <p className="text-[11px] text-stone-700 leading-relaxed">{item.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-1 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectedPackage === "consult_250" || selectedPackage === "consult_320") {
                                if (!isPaymentVerified) {
                                  setShowPaymentSection(true);
                                  setTimeout(() => {
                                    document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                                  }, 80);
                                } else {
                                  document.getElementById("consult-250-unlock-center")?.scrollIntoView({ behavior: "smooth" });
                                }
                                return;
                              }
                              switchKundliPackage("consult_250");
                            }}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${selectedPackage === "consult_250" || selectedPackage === "consult_320"
                              ? "bg-emerald-600 text-white shadow"
                              : "bg-amber-400 hover:bg-amber-300 text-stone-950"
                              }`}
                          >
                            {selectedPackage === "consult_250" || selectedPackage === "consult_320"
                              ? offerCopy.consultSelectedBtn
                              : offerCopy.consultSelectBtn}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* CATEGORY 2: 📅 ONE-MONTH (30-DAY) PERSONAL PANCHANGA QR CODE (₹250) */}
                    {(offerCategoryFilter === "all" || offerCategoryFilter === "calendar") && (
                      <div
                        id="category-card-calendar-250"
                        onClick={() => switchKundliPackage("calendar_250")}
                        className={`p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all text-left space-y-3 relative ${selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                          ? "bg-gradient-to-b from-emerald-50/80 via-[#FFFDF7] to-white border-emerald-600 shadow-xl ring-2 ring-emerald-500"
                          : "bg-white/95 border-amber-300 hover:border-emerald-500 shadow-md"
                          }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-900 text-emerald-100">
                            {offerCopy.calendarCatTag}
                          </span>
                          <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300">
                            {offerCopy.calendarBadge}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5">
                          <div className="space-y-1 flex-1 min-w-[210px]">
                            <h5 className="text-base sm:text-lg font-black text-amber-950 font-serif flex items-center gap-1.5">
                              <span>📅</span>
                              <span>{offerCopy.calendarTitle}</span>
                            </h5>
                            <p className="text-xs text-stone-700 leading-relaxed">
                              {offerCopy.calendarSubtitle}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs text-stone-500 line-through block">{offerCopy.calendarOldPrice}</span>
                            <span className="text-2xl font-black text-emerald-800">{offerCopy.calendarPriceLabel}</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="text-xs font-black text-amber-900">{offerCopy.calendarDetailsHeader}</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {offerCopy.calendarBreakdown.map((item, idx) => (
                              <div
                                key={idx}
                                className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-2.5 space-y-1"
                              >
                                <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                                  <span>{item.icon}</span>
                                  <span>{item.categoryLabel}</span>
                                </div>
                                <p className="text-[11px] text-stone-700 leading-relaxed">{item.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
                          <span className="text-[11px] font-semibold text-amber-900">
                            🎁 {ui.calendarBonusBullet}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectedPackage === "calendar_250" || selectedPackage === "calendar_300") {
                                if (!isPaymentVerified) {
                                  setShowPaymentSection(true);
                                  setTimeout(() => {
                                    document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                                  }, 80);
                                } else {
                                  document.getElementById("calendar-250-unlock-center")?.scrollIntoView({ behavior: "smooth" });
                                }
                                return;
                              }
                              switchKundliPackage("calendar_250");
                            }}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                              ? "bg-emerald-600 text-white shadow"
                              : "bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-400"
                              }`}
                          >
                            {selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                              ? offerCopy.calendarSelectedBtn
                              : offerCopy.calendarSelectBtn}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* CATEGORY 3: 📜 COMPLETE HOROSCOPE & REMEDY PDF DOSSIERS (₹350 vs ₹450) */}
                    {(offerCategoryFilter === "all" || offerCategoryFilter === "pdfs") && (
                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-400">
                            {offerCopy.pdfCatTag}
                          </span>
                          <span className="text-xs font-bold text-amber-950 font-serif">
                            {offerCopy.pdfCategoryHeader}
                          </span>
                        </div>

                        {/* Extra Free Bonus 15-Day PDF Preview Notice */}
                        <div className="rounded-2xl border-2 border-amber-500/70 bg-gradient-to-r from-amber-100 via-orange-50 to-amber-100 p-3.5 shadow-sm text-left space-y-1.5">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">🎁</span>
                              <span className="text-xs font-black uppercase tracking-wider text-amber-950 bg-amber-400/80 px-2.5 py-0.5 rounded-full">
                                {ui.calendarBonusBadge}
                              </span>
                            </div>
                            <span className="text-[11px] font-bold text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded-md">
                              {ui.calendarBonusFreeLabel}
                            </span>
                          </div>
                          <h5 className="text-xs sm:text-sm font-black text-amber-950 font-serif leading-snug">
                            {ui.calendarBonusTitle}
                          </h5>
                          <p className="text-[11px] text-stone-800 leading-relaxed font-serif">
                            {ui.calendarBonusDesc}
                          </p>
                        </div>

                        {/* Comparative Package Selector Cards: Tier 1 Current + Kundali (₹250, +₹100 Remedy = ₹350) vs Tier 2 5-Year 25-Ch + Kundali (₹350, +₹100 Remedy = ₹450) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                          {/* Package 1: Currently What Is Happening + Janma Kundali PDF (₹250 + optional ₹100 Remedy) */}
                          <div
                            id="category-card-current-250"
                            onClick={() => switchKundliPackage(selectedPackage === "current_remedy_350" ? "current_remedy_350" : "current_250")}
                            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${selectedPackage === "current_250" || selectedPackage === "current_remedy_350"
                              ? "bg-gradient-to-b from-amber-50 to-white border-[#D4AF37] shadow-xl shadow-amber-500/10 ring-2 ring-[#D4AF37]"
                              : "bg-white/95 border-amber-200 hover:border-amber-400 shadow-sm"
                              }`}
                          >
                            <div>
                              <div className="flex items-center justify-between pb-2 border-b border-amber-100 gap-2">
                                <span className="text-xs font-bold text-amber-950">{offerCopy.currentTitle}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="text-xs text-stone-500 line-through">₹999</span>
                                  <span className="text-lg font-black text-amber-800">
                                    {selectedPackage === "current_remedy_350" ? "₹350" : "₹250"}
                                  </span>
                                </div>
                              </div>
                              <p className="text-[11px] text-stone-700 mt-2 leading-relaxed">
                                {offerCopy.currentSubtitle}
                              </p>
                              <ul className="mt-3 space-y-1.5 text-[11px] text-stone-800">
                                <li className="flex items-center gap-1.5 text-emerald-700 font-medium">
                                  <span>✓</span>
                                  <span>{offerCopy.currentTitle}</span>
                                </li>
                                <li className="flex items-center gap-1.5 text-emerald-700 font-medium">
                                  <span>✓</span>
                                  <span>{ui.downloadKundliPdfBtn}</span>
                                </li>
                                <li className="flex items-center gap-1.5 text-amber-900 font-bold">
                                  <span>✨</span>
                                  <span>{ui.calendarBonusBullet}</span>
                                </li>
                              </ul>
                            </div>

                            <div className="mt-3 space-y-2">
                              <label
                                onClick={(e) => e.stopPropagation()}
                                className={`flex items-start gap-2 p-2.5 rounded-xl border text-[11px] cursor-pointer transition ${selectedPackage === "current_remedy_350"
                                  ? "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold"
                                  : "bg-amber-50/60 border-amber-200 text-stone-700 hover:border-amber-400"
                                  }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedPackage === "current_remedy_350"}
                                  onChange={(e) =>
                                    switchKundliPackage(e.target.checked ? "current_remedy_350" : "current_250")
                                  }
                                  className="mt-0.5 w-4 h-4 accent-amber-600 cursor-pointer shrink-0"
                                />
                                <span>
                                  <span className="block font-bold">{offerCopy.remedyAddonLabel}</span>
                                  <span className="block text-[10px] font-normal text-stone-600">{offerCopy.remedyAddonDesc}</span>
                                </span>
                              </label>

                              <div className="text-right">
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${selectedPackage === "current_250" || selectedPackage === "current_remedy_350"
                                    ? "bg-amber-400 text-stone-950"
                                    : "text-stone-500"
                                    }`}
                                >
                                  {selectedPackage === "current_250" || selectedPackage === "current_remedy_350"
                                    ? offerCopy.currentSelectedBtn
                                    : offerCopy.currentSelectBtn}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Package 2: Next 5 Years 25-Chapter Master + Janma Kundali PDF (₹350 + optional ₹100 Remedy = ₹450) */}
                          <div
                            id="category-card-fiveyear-350"
                            onClick={() => switchKundliPackage(selectedPackage === "remedy_450" ? "remedy_450" : "standard_350")}
                            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all relative flex flex-col justify-between ${selectedPackage === "standard_350" || selectedPackage === "remedy_450"
                              ? "bg-gradient-to-b from-amber-100/70 via-amber-50 to-white border-amber-500 shadow-xl shadow-amber-500/15 ring-2 ring-amber-500"
                              : "bg-white/95 border-amber-200 hover:border-amber-400 shadow-sm"
                              }`}
                          >
                            <div className="absolute -top-2.5 right-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
                              {ui.packageRemedyBadge}
                            </div>
                            <div>
                              <div className="flex items-center justify-between pb-2 border-b border-amber-100 gap-2">
                                <span className="text-xs font-bold text-amber-950">{ui.packageStandardTitle}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="text-xs text-stone-500 line-through">₹1,500</span>
                                  <span className="text-lg font-black text-amber-900">
                                    {selectedPackage === "remedy_450" ? "₹450" : "₹350"}
                                  </span>
                                </div>
                              </div>
                              <p className="text-[11px] text-stone-700 mt-2 leading-relaxed">
                                {ui.packageStandardDesc}
                              </p>
                              <ul className="mt-3 space-y-1.5 text-[11px] text-stone-800">
                                <li className="flex items-center gap-1.5 text-emerald-700 font-medium">
                                  <span>✓</span>
                                  <span>25-Chapter 5-Year Master Report PDF (2026–2031)</span>
                                </li>
                                <li className="flex items-center gap-1.5 text-emerald-700 font-medium">
                                  <span>✓</span>
                                  <span>Baggona Panchanga Janma Kundali PDF</span>
                                </li>
                                <li className="flex items-center gap-1.5 text-amber-900 font-bold">
                                  <span>✨</span>
                                  <span>{ui.calendarBonusBullet}</span>
                                </li>
                              </ul>
                            </div>

                            <div className="mt-3 space-y-2">
                              <label
                                onClick={(e) => e.stopPropagation()}
                                className={`flex items-start gap-2 p-2.5 rounded-xl border text-[11px] cursor-pointer transition ${selectedPackage === "remedy_450"
                                  ? "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold"
                                  : "bg-white/80 border-amber-200 text-stone-700 hover:border-amber-400"
                                  }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedPackage === "remedy_450"}
                                  onChange={(e) =>
                                    switchKundliPackage(e.target.checked ? "remedy_450" : "standard_350")
                                  }
                                  className="mt-0.5 w-4 h-4 accent-amber-600 cursor-pointer shrink-0"
                                />
                                <span>
                                  <span className="block font-bold">{offerCopy.remedyAddonLabel}</span>
                                  <span className="block text-[10px] font-normal text-stone-600">{offerCopy.remedyAddonDesc}</span>
                                </span>
                              </label>

                              <div className="text-right">
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${selectedPackage === "standard_350" || selectedPackage === "remedy_450"
                                    ? "bg-amber-500 text-stone-950"
                                    : "text-stone-500"
                                    }`}
                                >
                                  {selectedPackage === "remedy_450"
                                    ? "✓ ₹450 (25-Ch + Kundali + Remedy)"
                                    : selectedPackage === "standard_350"
                                      ? "✓ Selected (₹350)"
                                      : "Select ₹350"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* CATEGORY 4: QUICK STANDALONE SAMUDRIKA & PRASHNA Hidden/Commented Out Per Launch Spec */}
                    {false && (offerCategoryFilter === "all" || offerCategoryFilter === "express") && (
                      <div className="space-y-2.5 pt-1 text-left">
                        <div>
                          <span className="inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-stone-800 text-amber-200 mb-1">
                            {offerCopy.expressCatTag}
                          </span>
                          <h5 className="text-xs sm:text-sm font-black text-amber-950 font-serif">
                            {offerCopy.expressCategoryHeader}
                          </h5>
                          <p className="text-[11px] text-stone-600">{offerCopy.expressCategorySubtitle}</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {offerCopy.expressItems.map((ex) => (
                            <div
                              key={ex.mode}
                              onClick={() => {
                                switchServiceMode(ex.mode);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="p-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 shadow-sm cursor-pointer flex flex-col justify-between gap-2 transition hover:bg-amber-50/40"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-base">{ex.icon}</span>
                                  <span className="text-xs font-black text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                                    {ex.price}
                                  </span>
                                </div>
                                <div className="text-xs font-black text-amber-950">{ex.title}</div>
                                <p className="text-[11px] text-stone-600 leading-snug">{ex.summary}</p>
                              </div>
                              <span className="text-[11px] font-black text-amber-800 hover:underline">{ex.cta}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Price Summary & CTA to Open Payment */}
                    <div className="bg-[#FFFDF7] border-2 border-[#D4AF37] rounded-2xl p-4 text-center space-y-3 shadow-md">
                      {selectedPackage === "family_250" && (
                        <div className="p-3 bg-amber-100/90 border-2 border-amber-500 rounded-xl flex items-center justify-between text-left">
                          <div>
                            <span className="text-xs font-black text-amber-950">👨‍👩‍👧‍👦 Family Member Special Offer Active</span>
                            <p className="text-[11px] text-stone-700">Special table discount applied (₹250 for 25-Chapter Master Kundli & Report)</p>
                          </div>
                          <span className="text-lg font-black text-amber-900">₹250</span>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <span className="text-xs text-stone-700 font-semibold">
                          {selectedPackage === "consult_250" || selectedPackage === "consult_320"
                            ? offerCopy.consultTitle
                            : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                              ? offerCopy.calendarTitle
                              : selectedPackage === "current_250"
                                ? offerCopy.currentTitle
                                : selectedPackage === "current_remedy_350"
                                  ? `${offerCopy.currentTitle} + Remedy Dossier`
                                  : selectedPackage === "remedy_450"
                                    ? "25-Chapter 5-Year Master + Kundali + Remedy Dossier"
                                    : selectedPackage === "family_250"
                                      ? "Family 25-Chapter Master Report + Janma Kundali"
                                      : "25-Chapter 5-Year Master PDF + Janma Kundali"}
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl sm:text-3xl font-black text-amber-900">₹{packagePrice}</span>
                          <span className="text-xs text-stone-500">
                            (INR {packagePrice} Only)
                          </span>
                        </div>
                      </div>

                      {!showPaymentSection && !isPaymentVerified && (
                        <button
                          id="hotel-open-payment-btn"
                          type="button"
                          onClick={() => {
                            setShowPaymentSection(true);
                            setTimeout(() => {
                              const payEl = document.getElementById("hotel-payment-box");
                              if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
                            }, 100);
                          }}
                          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-stone-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 hover:brightness-105 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>
                            {selectedPackage === "consult_250" || selectedPackage === "consult_320"
                              ? pick7({
                                kn: `💳 ₹${packagePrice} ಪಾವತಿಸಿ — ೨೦ ನಿಮಿಷ ಲಿಂಕ್ ಅನ್‌ಲಾಕ್ ಮಾಡಿ`,
                                en: `💳 Pay ₹${packagePrice} & Unlock 20-Minute Live Link`,
                                hi: `💳 ₹${packagePrice} भुगतान करें — 20-मिनट लाइव लिंक अनलॉक करें`,
                                mr: `💳 ₹${packagePrice} भरा — २०-मिनिट थेट लिंक अनलॉक करा`,
                                te: `💳 ₹${packagePrice} చెల్లించి 20-నిమిషాల లైవ్ లింక్ అన్‌లాక్ చేయండి`,
                                ta: `💳 ₹${packagePrice} செலுத்தி 20-நிமிட இணைப்பைத் திறக்கவும்`,
                                ml: `💳 ₹${packagePrice} നൽകി 20-മിനിറ്റ് ലൈവ് ലിങ്ക് അൺലോക്ക് ചെയ്യൂ`
                              }, m25SevenLang)
                              : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                                ? pick7({
                                  kn: `💳 ₹${packagePrice} ಪಾವತಿಸಿ — ೧ ತಿಂಗಳ QR ಕೋಡ್ ಅನ್‌ಲಾಕ್ ಮಾಡಿ`,
                                  en: `💳 Pay ₹${packagePrice} & Unlock 1-Month (30-Day) QR Code`,
                                  hi: `💳 ₹${packagePrice} भुगतान करें — 1-माह पंचांग QR कोड अनलॉक करें`,
                                  mr: `💳 ₹${packagePrice} भरा — १-महिना पंचांग QR कोड अनलॉक करा`,
                                  te: `💳 ₹${packagePrice} చెల్లించి 1-నెల పంచాంగం QR కోడ్ అన్‌లాక్ చేయండి`,
                                  ta: `💳 ₹${packagePrice} செலுத்தி 1-மாத QR குறியீட்டைத் திறக்கவும்`,
                                  ml: `💳 ₹${packagePrice} നൽകി 1-മാസം QR കോഡ് അൺലോക്ക് ചെയ്യൂ`
                                }, m25SevenLang)
                                : `${ui.payUnlockCta} (₹${packagePrice})`}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* ── STEP 4: STRICT PAYMENT GATE SECTION (₹350 or ₹450) ── */}
              {showPaymentSection && (
                <div
                  id="hotel-payment-box"
                  className="bg-[#FFFDF7] border-2 border-[#D4AF37] rounded-2xl p-5 space-y-4 shadow-xl animate-in fade-in duration-300"
                >
                  <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                    <h4 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                      <span>{ui.upiSectionTitle}</span>
                    </h4>
                    <span className="text-xs text-amber-900 font-mono font-bold">
                      INR ₹{packagePrice}
                    </span>
                  </div>

                  {/* Primary Third-Party Razorpay Standard Checkout Button */}
                  {!isPaymentVerified && (
                    <div className="space-y-3">
                      {computedKundli && birthDate && (
                        <ComicPreviewFlipCard
                          kundliInput={{
                            name: devoteeName.trim() || "Hero",
                            birthDate,
                            birthTime: birthTime || "06:00",
                            latitude,
                            longitude,
                            gender: gender === "female" ? "Female" : "Male",
                          }}
                          kundliOutput={computedKundli}
                          birthPlace={selectedCityName}
                          language={m25SevenLang}
                          isPaywallLocked={true}
                          onUnlockClick={() => void handleRazorpayPayment()}
                          compact
                        />
                      )}
                      <button
                        id="razorpay-pay-now-btn"
                        type="button"
                        onClick={() => void handleRazorpayPayment()}
                        disabled={isVerifyingPayment}
                        className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 hover:brightness-110 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg border border-indigo-400 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
                      >
                        <span>
                          {offerCopy.razorpayPayBtn.replace("{amount}", String(packagePrice))}
                        </span>
                      </button>
                      {razorpayNoticeMsg && (
                        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] font-medium">
                          {razorpayNoticeMsg}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    {/* Dynamic QR Code for chosen package */}
                    <div className="flex flex-col items-center justify-center p-3 bg-white rounded-2xl shadow-md border-2 border-amber-200">
                      {paymentQrDataUrl ? (
                        <img
                          src={paymentQrDataUrl}
                          alt={`Pay ₹${packagePrice} UPI QR`}
                          className="w-48 h-48 object-contain"
                        />
                      ) : (
                        <div className="w-48 h-48 flex items-center justify-center text-stone-500 text-xs">
                          Loading QR...
                        </div>
                      )}
                      <div className="text-center mt-2 text-stone-900 space-y-0.5">
                        <div className="text-xs font-bold font-serif text-amber-950">{PRIEST_NAME}</div>
                        <div className="text-[10px] text-stone-500 font-medium">
                          UPI Payee: <span className="font-semibold text-stone-700">{PRIEST_UPI_NAME}</span>
                        </div>
                        <div className="text-[11px] text-stone-600 font-mono">
                          UPI ID: <span className="font-semibold text-stone-700">{PRIEST_UPI_ID}</span> · <span className="text-emerald-700 font-bold text-sm">₹{packagePrice}</span>
                          <span className="ml-1 text-[10px] text-stone-500">
                            ({selectedPackage === "consult_250" || selectedPackage === "consult_320"
                              ? "20-Min Live Consultation"
                              : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                                ? "1-Month 30-Day QR"
                                : selectedPackage === "current_250"
                                  ? "Current Life + Kundali"
                                  : selectedPackage === "current_remedy_350"
                                    ? "Current + Kundali + Remedy"
                                    : selectedPackage === "remedy_450"
                                      ? "5-Year 25-Ch + Remedy"
                                      : selectedPackage === "family_250"
                                        ? "Family Special"
                                        : "5-Year 25-Ch + Kundali"})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Payment Instructions & Mobile 1-Tap Buttons */}
                    <div className="space-y-3 text-xs">
                      <p className="text-stone-700 leading-relaxed">
                        {ui.paymentInstructions}
                      </p>

                      {/* Mobile 1-Tap Deep Link Buttons */}
                      <div className="space-y-2">
                        <a
                          href={getHotelPhonePeUri(packagePrice, activeOrderId)}
                          onClick={(e) => {
                            e.preventDefault();
                            setHasClickedPaymentApp(true);
                            triggerScreenLoader("payment_init", 1200, {
                              title: ui.launchingPhonePeTitle,
                              message: `${ui.launchingPhonePeMsg} (₹${packagePrice})`
                            });
                            setTimeout(() => {
                              window.location.href = getHotelPhonePeUri(packagePrice, activeOrderId);
                            }, 350);
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer active:scale-[0.99] transition"
                        >
                          <span>🟣</span>
                          <span>{ui.phonePeBtn} (₹{packagePrice})</span>
                        </a>
                        <a
                          href={getHotelGPayUri(packagePrice, activeOrderId)}
                          onClick={(e) => {
                            e.preventDefault();
                            setHasClickedPaymentApp(true);
                            triggerScreenLoader("payment_init", 1200, {
                              title: ui.launchingGPayTitle,
                              message: `${ui.launchingGPayMsg} (₹${packagePrice})`
                            });
                            setTimeout(() => {
                              window.location.href = getHotelGPayUri(packagePrice, activeOrderId);
                            }, 350);
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer active:scale-[0.99] transition"
                        >
                          <span>🔵</span>
                          <span>{ui.gpayBtn} (₹{packagePrice})</span>
                        </a>
                        <a
                          href={getHotelPaytmUri(packagePrice, activeOrderId)}
                          onClick={(e) => {
                            e.preventDefault();
                            setHasClickedPaymentApp(true);
                            triggerScreenLoader("payment_init", 1200, {
                              title: ui.launchingPaytmTitle,
                              message: `${ui.launchingPaytmMsg} (₹${packagePrice})`
                            });
                            setTimeout(() => {
                              window.location.href = getHotelPaytmUri(packagePrice, activeOrderId);
                            }, 350);
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer active:scale-[0.99] transition"
                        >
                          <span>💠</span>
                          <span>{ui.paytmBtn} (₹{packagePrice})</span>
                        </a>
                      </div>

                      {/* Copy UPI ID */}
                      <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <span className="font-mono text-amber-950 text-[11px] font-bold">{PRIEST_UPI_ID}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(PRIEST_UPI_ID);
                            setCopiedUpi(true);
                            setTimeout(() => setCopiedUpi(false), 2000);
                          }}
                          className="text-[11px] text-amber-800 hover:underline font-semibold"
                        >
                          {copiedUpi ? ui.copiedUpiBtn : ui.copyUpiBtn}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ── ORDER TOKEN + MANDATORY PAYMENT CONFIRMATION (UTR / CASH AT COUNTER) ── */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 via-[#FFFDF7] to-amber-50 border-2 border-amber-400 space-y-3 shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs">
                      <span className="font-bold text-amber-950">
                        🎟️ {pick7({ kn: "ಆರ್ಡರ್ ಟೋಕನ್ (Order ID):", en: "Order Token (Show at Counter):", hi: "ऑर्डर टोकन:", mr: "ऑर्डर टोकन:", te: "ఆర్డర్ టోకెన్:", ta: "ஆர்டர் எண்:", ml: "ഓർഡർ ടോക്കൺ:" }, m25SevenLang)}
                      </span>
                      <code className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-950 font-black tracking-wide">
                        {activeOrderId}
                      </code>
                    </div>

                    <div className="text-amber-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                      <span>🛡️</span>
                      <span>{ui.utrSectionTitle}</span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-stone-700 max-w-md mx-auto text-center leading-relaxed">
                      {ui.utrLabel}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                      <input
                        type="text"
                        maxLength={22}
                        value={enteredUtr}
                        onChange={(e) => {
                          setEnteredUtr(e.target.value);
                          setPaymentError(null);
                        }}
                        placeholder={ui.utrPlaceholder}
                        className="flex-1 bg-white border-2 border-amber-300 rounded-xl px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 font-mono tracking-wider focus:outline-none focus:border-amber-500 shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => void handleVerifyManualPayment()}
                        disabled={isVerifyingPayment || isPaymentVerified}
                        className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-black text-xs sm:text-sm tracking-wide shadow flex items-center justify-center gap-1.5 transition disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        {isVerifyingPayment ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-stone-950" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            <span>{ui.verifyingUtrBtn}</span>
                          </>
                        ) : isPaymentVerified ? (
                          <span>{ui.verifiedUtrBtn}</span>
                        ) : (
                          <span>{ui.verifyUtrBtn}</span>
                        )}
                      </button>
                    </div>

                    {/* Counter Cash Payment Option (Real-Time Cashier Desk Confirmation) */}
                    {!isPaymentVerified && (
                      <div className="pt-2 border-t border-amber-200/80 text-center space-y-2">
                        <button
                          type="button"
                          onClick={() => void handleRequestCashCounterPayment()}
                          disabled={isVerifyingPayment || paymentClaimStatus === "PENDING_CASHIER"}
                          className="w-full max-w-md mx-auto py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold text-xs flex items-center justify-center gap-2 shadow cursor-pointer disabled:opacity-60 transition"
                        >
                          <span>💵</span>
                          <span>
                            {pick7({
                              kn: `ಕ್ಯಾಶ್ ಕೌಂಟರ್‌ನಲ್ಲಿ ₹${packagePrice} ಪಾವತಿಸಿ — ಅನ್‌ಲಾಕ್ ವಿನಂತಿಸಿ`,
                              en: `Paying ₹${packagePrice} Cash at Counter — Request Instant Desk Unlock`,
                              hi: `काउंटर पर ₹${packagePrice} नकद दें — त्वरित अनलॉक अनुरोध करें`,
                              mr: `काउंटरवर ₹${packagePrice} रोख भरा — त्वरित अनलॉक विनंती करा`,
                              te: `కౌంటర్‌లో ₹${packagePrice} నగదు చెల్లించండి — డెస్క్ అన్‌లాక్ అభ్యర్థించండి`,
                              ta: `கவுண்டரில் ₹${packagePrice} ரொக்கம் செலுத்தவும் — உடனடி திறப்பு`,
                              ml: `കൗണ്ടറിൽ ₹${packagePrice} പണമായി നൽകുക — അൺലോക്ക് അഭ്യർത്ഥിക്കുക`
                            }, m25SevenLang)}
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Live Pending Auto-Unlock Status Banner */}
                    {!isPaymentVerified && paymentClaimStatus !== "IDLE" && (
                      <div className="p-3 rounded-xl bg-amber-100/90 border-2 border-amber-500 text-amber-950 text-xs space-y-1 shadow-sm animate-pulse">
                        <div className="font-black flex items-center gap-1.5">
                          <span>⏳</span>
                          <span>
                            {paymentClaimStatus === "PENDING_CASHIER"
                              ? pick7({ kn: "ಕೌಂಟರ್ ಕ್ಯಾಶ್ ದೃಢೀಕರಣಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ (ಲೈವ್ ಅನ್‌ಲಾಕ್ ಸಕ್ರಿಯ)", en: "Awaiting Cashier Cash Confirmation (Live Auto-Unlock Active)", hi: "कैशियर पुष्टि की प्रतीक्षा (लाइव ऑटो-अनलॉक सक्रिय)", mr: "कॅशियर पुष्टीची प्रतीक्षा (लाइव्ह अनलॉक सक्रिय)", te: "క్యాషియర్ నిర్ధారణ కోసం వేచి ఉంది (లైవ్ ఆటో-అన్‌లాక్)", ta: "காசாளர் உறுதிப்படுத்தலுக்காகக் காத்திருக்கிறது", ml: "കാഷ്യർ സ്ഥിരീകരണത്തിനായി കാത്തിരിക്കുന്നു" }, m25SevenLang)
                              : pick7({ kn: "UTR ಬ್ಯಾಂಕ್ / ಕೌಂಟರ್ ಪರಿಶೀಲನೆ ನಡೆಯುತ್ತಿದೆ (ಲೈವ್ ಅನ್‌ಲಾಕ್ ಸಕ್ರಿಯ)", en: "UPI UTR Verification Pending (Live Auto-Unlock Active)", hi: "UTR सत्यापन प्रगति पर है (लाइव ऑटो-अनलॉक सक्रिय)", mr: "UTR पडताळणी सुरू आहे (लाइव्ह अनलॉक सक्रिय)", te: "UTR పరిశీలన జరుగుతోంది (లైవ్ ఆటో-అన్‌లాక్)", ta: "UTR சரிபார்ப்பு நடந்து கொண்டிருக்கிறது", ml: "UTR പരിശോധന പുരോഗമിക്കുന്നു" }, m25SevenLang)}
                          </span>
                        </div>
                        {claimNoticeMsg && <p className="text-[11px] text-stone-800">{claimNoticeMsg}</p>}
                      </div>
                    )}
                  </div>

                  {/* Payment Error */}
                  {paymentError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs">
                      {paymentError}
                    </div>
                  )}

                  {/* Payment Success Confirmation */}
                  {isPaymentVerified && (
                    <div className="p-3 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900 text-xs space-y-1 shadow-sm">
                      <div className="font-bold flex items-center gap-1.5">
                        <span>✓</span>
                        <span>
                          ₹{packagePrice} {ui.paymentVerifiedSuccess} (Txn ID: {verifiedTxnId})
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-800">
                        {selectedPackage === "consult_250" || selectedPackage === "consult_320"
                          ? offerCopy.consultUnlockedHeader
                          : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                            ? offerCopy.calendarUnlockedHeader
                            : PDF_STAGES[selectedLang]?.s1 || PDF_STAGES.en.s1}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ── STEP 5: PDF Progress ── */}
              {isGeneratingPdf && (
                <div className="p-4 rounded-2xl bg-[#FFFDF7] border-2 border-amber-300 rounded-2xl space-y-2 shadow-md">
                  <div className="flex items-center justify-between text-xs text-amber-950 font-bold">
                    <span>{pdfStageText}</span>
                    <span>{pdfProgress}%</span>
                  </div>
                  <div className="w-full bg-amber-100 h-2.5 rounded-full overflow-hidden border border-amber-300">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-yellow-500 h-full transition-all duration-300"
                      style={{ width: `${pdfProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* ── STEP 6: DEVOTEE UNLOCK & DOWNLOAD CENTER (PDFs / 20-Min Link / 1-Month QR) ── */}
              <div
                id="hotel-download-center"
                className={`p-5 sm:p-6 rounded-2xl border-2 space-y-4 text-center shadow-xl transition-all duration-300 ${isPaymentVerified
                  ? "bg-gradient-to-r from-emerald-50 via-[#FFFDF7] to-emerald-50 border-emerald-500 animate-in fade-in"
                  : "bg-gradient-to-r from-amber-50/70 via-[#FFFDF7] to-amber-50/70 border-amber-400"
                  }`}
              >
                <div className="space-y-1">
                  <div
                    className={`text-sm sm:text-base font-bold flex items-center justify-center gap-2 ${isPaymentVerified ? "text-emerald-900" : "text-amber-950"
                      }`}
                  >
                    <span>
                      {isPaymentVerified
                        ? selectedPackage === "consult_250" || selectedPackage === "consult_320"
                          ? offerCopy.consultUnlockedHeader
                          : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                            ? offerCopy.calendarUnlockedHeader
                            : ui.pdfReadyHeader
                        : ui.paymentRequiredLock.replace("{amount}", String(packagePrice))}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 max-w-md mx-auto">
                    {isPaymentVerified
                      ? selectedPackage === "consult_250" || selectedPackage === "consult_320"
                        ? offerCopy.consultUnlockedSub
                        : selectedPackage === "calendar_250" || selectedPackage === "calendar_300"
                          ? offerCopy.calendarUnlockedSub
                          : ui.singleUseNotice
                      : ui.lockedPdfNotice.replace("{amount}", String(packagePrice))}
                  </p>
                </div>

                {serviceMode === "hasta_samudrika" ? (
                  <div className="flex flex-col gap-3 max-w-lg mx-auto">
                    <div className="flex flex-col gap-1.5">
                      {palmResult ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isPaymentVerified) {
                                setSelectedPackage("palm_150");
                                setShowPaymentSection(true);
                                setTimeout(() => {
                                  document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                                }, 80);
                                return;
                              }
                              void handleDownloadPalmPdf();
                            }}
                            disabled={isGeneratingPdf || (downloadCounts.palm || 0) >= 3 || Boolean(downloadedPdfs.palm)}
                            className={`py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                              ? "bg-amber-50 hover:bg-amber-100 text-amber-950 border-2 border-amber-400 cursor-pointer"
                              : "bg-gradient-to-r from-emerald-600 to-teal-600 text-white cursor-pointer"
                              }`}
                          >
                            <span>
                              ✋{" "}
                              {!isPaymentVerified
                                ? `${pick7({ kn: "ಸಂಪೂರ್ಣ ಹಸ್ತ ಸಾಮುದ್ರಿಕ PDF ಡೌನ್‌ಲೋಡ್", en: "Download Complete Hasta Samudrika PDF", hi: "संपूर्ण हस्त सामुद्रिक PDF डाउनलोड", mr: "संपूर्ण हस्तसामुद्रिक PDF डाउनलोड", te: "హస్త సాముద్రిక PDF డౌన్‌లోడ్", ta: "முழு ஹஸ்த சாமுத்ரிகா PDF", ml: "ഹസ്തസാമുദ്രിക PDF ഡൗൺലോഡ്" }, m25SevenLang)} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                                : `${pick7({ kn: "ಸಂಪೂರ್ಣ ಹಸ್ತ ಸಾಮುದ್ರಿಕ PDF ಡೌನ್‌ಲೋಡ್", en: "Download Complete Hasta Samudrika PDF", hi: "संपूर्ण हस्त सामुद्रिक PDF डाउनलोड", mr: "संपूर्ण हस्तसामुद्रिक PDF डाउनलोड", te: "హస్త సాముద్రిక PDF డౌన్‌లోడ్", ta: "முழு ஹஸ்த சாமுத்ரிகா PDF", ml: "ഹസ്തസാമുദ്രിക PDF ഡൗൺലോഡ്" }, m25SevenLang)}${downloadCounts.palm ? ` (${downloadCounts.palm}/3)` : ""}`}
                            </span>
                          </button>
                          {isPaymentVerified && (
                            <button
                              type="button"
                              onClick={() => void handleOpenInNewTab("palm")}
                              disabled={isGeneratingPdf}
                              className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-950 border border-emerald-300 cursor-pointer"
                            >
                              {SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="py-3 px-4 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold text-xs cursor-pointer"
                        >
                          ✋ {pick7({ kn: "ಹಸ್ತದ ಫೋಟೋ ಸೇರಿಸಿ PDF ಪಡೆಯಿರಿ", en: "Tap to Capture Palm Photo for Hasta PDF", hi: "हथेली की फोटो लेकर PDF पाएं", mr: "तळहाताचा फोटो घेऊन PDF मिळवा", te: "అరచేతి ఫోటో తీయండి", ta: "கை படம் எடுக்க தட்டவும்", ml: "കൈപ്പത്തി ഫോട്ടോ എടുക്കുക" }, m25SevenLang)}
                        </button>
                      )}
                    </div>
                  </div>
                ) : serviceMode === "mukha_samudrika" ? (
                  <div className="flex flex-col gap-3 max-w-lg mx-auto">
                    <div className="flex flex-col gap-1.5">
                      {faceResult ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isPaymentVerified) {
                                setSelectedPackage("face_150");
                                setShowPaymentSection(true);
                                setTimeout(() => {
                                  document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                                }, 80);
                                return;
                              }
                              void handleDownloadFacePdf();
                            }}
                            disabled={isGeneratingPdf || (downloadCounts.face || 0) >= 3 || Boolean(downloadedPdfs.face)}
                            className={`py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                              ? "bg-amber-50 hover:bg-amber-100 text-amber-950 border-2 border-amber-400 cursor-pointer"
                              : "bg-gradient-to-r from-amber-600 to-yellow-600 text-white cursor-pointer"
                              }`}
                          >
                            <span>
                              👤{" "}
                              {!isPaymentVerified
                                ? `${pick7({ kn: "ಸಂಪೂರ್ಣ ಮುಖ ಸಾಮುದ್ರಿಕ PDF ಡೌನ್‌ಲೋಡ್", en: "Download Complete Mukha Samudrika PDF", hi: "संपूर्ण मुख सामुद्रिक PDF डाउनलोड", mr: "संपूर्ण मुख सामुद्रिक PDF डाउनलोड", te: "ముఖ సాముద్రిక PDF డౌన్‌లోడ్", ta: "முழு முக சாமுத்ரிகா PDF", ml: "മുഖസാമുദ്രിക PDF ഡൗൺലോഡ്" }, m25SevenLang)} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                                : `${pick7({ kn: "ಸಂಪೂರ್ಣ ಮುಖ ಸಾಮುದ್ರಿಕ PDF ಡೌನ್‌ಲೋಡ್", en: "Download Complete Mukha Samudrika PDF", hi: "संपूर्ण मुख सामुद्रिक PDF डाउनलोड", mr: "संपूर्ण मुख सामुद्रिक PDF डाउनलोड", te: "ముఖ సాముద్రిక PDF డౌన్‌లోడ్", ta: "முழு முக சாமுத்ரிகா PDF", ml: "മുഖസാമുദ്രിക PDF ഡൗൺലോഡ്" }, m25SevenLang)}${downloadCounts.face ? ` (${downloadCounts.face}/3)` : ""}`}
                            </span>
                          </button>
                          {isPaymentVerified && (
                            <button
                              type="button"
                              onClick={() => void handleOpenInNewTab("face")}
                              disabled={isGeneratingPdf}
                              className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-300 cursor-pointer"
                            >
                              {SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="py-3 px-4 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold text-xs cursor-pointer"
                        >
                          🤳 {pick7({ kn: "ಮುಖದ ಸೆಲ್ಫಿ ಸೇರಿಸಿ PDF ಪಡೆಯಿರಿ", en: "Tap to Capture Face Selfie for Mukha PDF", hi: "चेहरा सेल्फी लेकर PDF पाएं", mr: "चेहरा सेल्फी घेऊन PDF मिळवा", te: "ముఖం ఫోటో తీయండి", ta: "முக செல்ஃபி எடுக்க தட்டவும்", ml: "മുഖം സെൽഫി എടുക്കുക" }, m25SevenLang)}
                        </button>
                      )}
                    </div>
                  </div>
                ) : serviceMode === "prashna_shastra" ? (
                  <div className="flex flex-col gap-3 max-w-lg mx-auto">
                    <div className="flex flex-col gap-1.5">
                      {standalonePrashnaPayload ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isPaymentVerified) {
                                setSelectedPackage("prashna_200");
                                setShowPaymentSection(true);
                                setTimeout(() => {
                                  document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                                }, 80);
                                return;
                              }
                              void handleDownloadPrashnaPdf();
                            }}
                            disabled={isGeneratingPdf || (downloadCounts.prashna || 0) >= 3 || Boolean(downloadedPdfs.prashna)}
                            className={`py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                              ? "bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border-2 border-indigo-400 cursor-pointer"
                              : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white cursor-pointer"
                              }`}
                          >
                            <span>
                              🔮{" "}
                              {!isPaymentVerified
                                ? `${pick7({ kn: "ಸಂಪೂರ್ಣ ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ PDF ಡೌನ್‌ಲೋಡ್", en: "Download Complete Prashna Shastra PDF", hi: "संपूर्ण प्रश्न शास्त्र PDF डाउनलोड", mr: "संपूर्ण प्रश्न शास्त्र PDF डाउनलोड", te: "సంపూర్ణ ప్రశ్న శాస్త్ర PDF డౌన్‌లోడ్", ta: "முழு பிரசன்ன சாஸ்திர PDF", ml: "പ്രശ്നശാസ്ത്ര PDF ഡൗൺലോഡ്" }, m25SevenLang)} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                                : `${pick7({ kn: "ಸಂಪೂರ್ಣ ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ PDF ಡೌನ್‌ಲೋಡ್", en: "Download Complete Prashna Shastra PDF", hi: "संपूर्ण प्रश्न शास्त्र PDF डाउनलोड", mr: "संपूर्ण प्रश्न शास्त्र PDF डाउनलोड", te: "సంపూర్ణ ప్రశ్న శాస్త్ర PDF డౌన్‌లోడ్", ta: "முழு பிரசன்ன சாஸ்திர PDF", ml: "പ്രശ്നശാസ്ത്ര PDF ഡൗൺലോഡ്" }, m25SevenLang)}${downloadCounts.prashna ? ` (${downloadCounts.prashna}/3)` : ""}`}
                            </span>
                          </button>
                          {isPaymentVerified && (
                            <button
                              type="button"
                              onClick={() => void handleOpenInNewTab("prashna")}
                              disabled={isGeneratingPdf}
                              className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-indigo-100 text-indigo-950 border border-indigo-300 cursor-pointer"
                            >
                              {SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="py-3 px-4 rounded-xl bg-indigo-50 border-2 border-indigo-300 text-indigo-950 font-bold text-xs cursor-pointer"
                        >
                          🔮 {pick7({ kn: "ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ ಗಣಿಸಿ PDF ಪಡೆಯಿರಿ", en: "Tap to Generate Prashna Shastra PDF", hi: "प्रश्न शास्त्र PDF तैयार करें", mr: "प्रश्न शास्त्र PDF तयार करा", te: "ప్రశ్న శాస్త్రం లెక్కించండి", ta: "பிரசன்ன PDF உருவாக்கவும்", ml: "പ്രശ്നശാസ്ത്ര PDF തയ്യാറാക്കുക" }, m25SevenLang)}
                        </button>
                      )}
                    </div>
                  </div>
                ) : selectedPackage === "consult_250" || selectedPackage === "consult_320" ? (
                  <div id="consult-250-unlock-center" className="max-w-lg mx-auto space-y-4">
                    {!isPaymentVerified ? (
                      <button
                        type="button"
                        onClick={() => {
                          setShowPaymentSection(true);
                          setTimeout(() => {
                            document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                          }, 80);
                        }}
                        className="w-full py-3.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border-2 border-amber-400 font-black text-xs sm:text-sm cursor-pointer shadow-md"
                      >
                        🔒 {offerCopy.consultTitle} ({ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})
                      </button>
                    ) : isPreparingConsultLink ? (
                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-950">
                        {offerCopy.consultGeneratingMsg}
                      </div>
                    ) : generatedConsultUrl ? (
                      <div className="space-y-3">
                        <a
                          href={generatedConsultUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 text-white font-black text-sm shadow-lg transition"
                        >
                          {offerCopy.consultOpenBtn}
                        </a>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (typeof navigator !== "undefined" && navigator.clipboard) {
                                void navigator.clipboard.writeText(generatedConsultUrl);
                              }
                              setCopiedConsultLink(true);
                              setTimeout(() => setCopiedConsultLink(false), 2000);
                            }}
                            className="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 font-bold text-xs cursor-pointer"
                          >
                            {copiedConsultLink ? offerCopy.consultCopiedBtn : offerCopy.consultCopyBtn}
                          </button>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `🕉️ ${devoteeName.trim() || "Devotee"} — ${offerCopy.consultTitle}\n${generatedConsultUrl}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center"
                          >
                            {offerCopy.consultWhatsappBtn}
                          </a>
                        </div>

                        {generatedConsultQrDataUrl && (
                          <div className="inline-flex flex-col items-center p-3 bg-white rounded-2xl border-2 border-amber-300 shadow-sm">
                            <img
                              src={generatedConsultQrDataUrl}
                              alt="20-Minute Consultation Link QR"
                              className="w-40 h-40 object-contain"
                            />
                            <span className="text-[11px] font-bold text-amber-900 mt-1">
                              {offerCopy.consultQrCaption}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-rose-700 font-semibold">
                        {consultLinkError || offerCopy.consultErrorFallback}
                      </div>
                    )}
                  </div>
                ) : selectedPackage === "calendar_250" || selectedPackage === "calendar_300" ? (
                  <div id="calendar-250-unlock-center" className="max-w-lg mx-auto space-y-4">
                    {!isPaymentVerified ? (
                      <button
                        type="button"
                        onClick={() => {
                          setShowPaymentSection(true);
                          setTimeout(() => {
                            document.getElementById("hotel-payment-box")?.scrollIntoView({ behavior: "smooth" });
                          }, 80);
                        }}
                        className="w-full py-3.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-2 border-emerald-400 font-black text-xs sm:text-sm cursor-pointer shadow-md"
                      >
                        🔒 {offerCopy.calendarTitle} ({ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})
                      </button>
                    ) : (
                      <div className="space-y-3">
                        {calendar30QrDataUrl && (
                          <div className="inline-flex flex-col items-center p-4 bg-white rounded-2xl border-2 border-emerald-400 shadow-md">
                            <img
                              src={calendar30QrDataUrl}
                              alt="1-Month 30-Day Panchanga Calendar QR Code"
                              className="w-48 h-48 object-contain"
                            />
                            <span className="text-xs font-black text-emerald-950 mt-2">
                              {offerCopy.calendarQrCaption}
                            </span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                            {offerCopy.calendarLegendGreen}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            {offerCopy.calendarLegendYellow}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300">
                            {offerCopy.calendarLegendRed}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <a
                            href={
                              typeof window !== "undefined" &&
                                (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
                                calendar30SanctumUrl
                                ? calendar30SanctumUrl.replace("https://baggonapanchanga.com", window.location.origin)
                                : calendar30SanctumUrl || calendar30DirectUrl || "#"
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-3 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black text-xs shadow flex items-center justify-center"
                          >
                            {offerCopy.calendarOpenDailyBtn}
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleDownload30DayIcs()}
                            className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow cursor-pointer"
                          >
                            {offerCopy.calendarDownloadIcsBtn}
                          </button>
                        </div>

                        {calendar30SanctumUrl && (
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `🕉️ ${devoteeName.trim() || "Devotee"} — ${offerCopy.calendarTitle}\n${calendar30SanctumUrl}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-400 font-bold text-xs"
                          >
                            {offerCopy.calendarWhatsappBtn}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                    {/* Button 1: Current Life Situation PDF (₹250 tier) OR 25-Chapter 5-Year Master Report PDF (₹350 tier) */}
                    {selectedPackage === "current_250" || selectedPackage === "current_remedy_350" ? (
                      <div className="flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isPaymentVerified) {
                              alert(ui.unpaidWarning);
                              const payEl = document.getElementById("hotel-payment-box");
                              if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
                              return;
                            }
                            void handleDownloadCurrentLifePdf();
                          }}
                          disabled={!isPaymentVerified || isGeneratingPdf || (downloadCounts.currentLife || 0) >= 3 || Boolean(downloadedPdfs.all)}
                          className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                            ? "bg-stone-100 text-stone-500 border-2 border-dashed border-amber-300/80 cursor-not-allowed opacity-90"
                            : (downloadCounts.currentLife || 0) >= 3 || downloadedPdfs.all
                              ? "bg-stone-200 text-stone-500 border border-stone-300 cursor-not-allowed opacity-80"
                              : "bg-amber-500 hover:bg-amber-400 text-stone-950 active:scale-[0.99] cursor-pointer"
                            }`}
                        >
                          <span>
                            {!isPaymentVerified
                              ? `${offerCopy.currentTitle} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                              : (downloadCounts.currentLife || 0) >= 3 || downloadedPdfs.all
                                ? ui.downloadedBtn
                                : `📥 ${offerCopy.currentTitle}${downloadCounts.currentLife ? ` (${downloadCounts.currentLife}/3)` : ""}`}
                          </span>
                        </button>
                        {isPaymentVerified && (
                          <button
                            type="button"
                            onClick={() => void handleOpenInNewTab("currentLife")}
                            disabled={isGeneratingPdf}
                            className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 flex items-center justify-center gap-1 transition shadow-sm active:scale-95 cursor-pointer"
                            title="iPhone Safari Safe Preview"
                          >
                            <span>{SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isPaymentVerified) {
                              alert(ui.unpaidWarning);
                              const payEl = document.getElementById("hotel-payment-box");
                              if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
                              return;
                            }
                            void handleDownload5YearPdf();
                          }}
                          disabled={!isPaymentVerified || isGeneratingPdf || (downloadCounts.fiveYear || 0) >= 3 || Boolean(downloadedPdfs.all)}
                          className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                            ? "bg-stone-100 text-stone-500 border-2 border-dashed border-amber-300/80 cursor-not-allowed opacity-90"
                            : (downloadCounts.fiveYear || 0) >= 3 || downloadedPdfs.all
                              ? "bg-stone-200 text-stone-500 border border-stone-300 cursor-not-allowed opacity-80"
                              : "bg-amber-500 hover:bg-amber-400 text-stone-950 active:scale-[0.99] cursor-pointer"
                            }`}
                        >
                          <span>
                            {!isPaymentVerified
                              ? `${ui.downloadFiveYearPdfBtn} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                              : (downloadCounts.fiveYear || 0) >= 3 || downloadedPdfs.all
                                ? ui.downloadedBtn
                                : `${ui.downloadFiveYearPdfBtn}${downloadCounts.fiveYear ? ` (${downloadCounts.fiveYear}/3)` : ""}`}
                          </span>
                        </button>
                        {isPaymentVerified && (
                          <button
                            type="button"
                            onClick={() => void handleOpenInNewTab("fiveYear")}
                            disabled={isGeneratingPdf}
                            className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 flex items-center justify-center gap-1 transition shadow-sm active:scale-95 cursor-pointer"
                            title="iPhone Safari Safe Preview"
                          >
                            <span>{SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Button 2: Baggona Panchanga Janma Kundali PDF */}
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isPaymentVerified) {
                            alert(ui.unpaidWarning);
                            const payEl = document.getElementById("hotel-payment-box");
                            if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
                            return;
                          }
                          void handleDownloadKundliPdf();
                        }}
                        disabled={!isPaymentVerified || isGeneratingPdf || (downloadCounts.kundli || 0) >= 3 || Boolean(downloadedPdfs.all)}
                        className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                          ? "bg-stone-100 text-stone-500 border-2 border-dashed border-amber-300/80 cursor-not-allowed opacity-90"
                          : (downloadCounts.kundli || 0) >= 3 || downloadedPdfs.all
                            ? "bg-stone-200 text-stone-500 border border-stone-300 cursor-not-allowed opacity-80"
                            : "bg-yellow-500 hover:bg-yellow-400 text-stone-950 active:scale-[0.99] cursor-pointer"
                          }`}
                      >
                        <span>
                          {!isPaymentVerified
                            ? `${ui.downloadKundliPdfBtn} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                            : (downloadCounts.kundli || 0) >= 3 || downloadedPdfs.all
                              ? ui.downloadedBtn
                              : `${ui.downloadKundliPdfBtn}${downloadCounts.kundli ? ` (${downloadCounts.kundli}/3)` : ""}`}
                        </span>
                      </button>
                      {isPaymentVerified && (
                        <button
                          type="button"
                          onClick={() => void handleOpenInNewTab("kundli")}
                          disabled={isGeneratingPdf}
                          className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-yellow-100 hover:bg-yellow-200 text-yellow-950 border border-yellow-300 flex items-center justify-center gap-1 transition shadow-sm active:scale-95 cursor-pointer"
                          title="iPhone Safari Safe Preview"
                        >
                          <span>{SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}</span>
                        </button>
                      )}
                    </div>

                    {/* Button 3: Sacred Gokarna Remedy PDF (Unlocked ONLY when +₹100 Remedy option purchased) */}
                    {(selectedPackage === "remedy_450" || selectedPackage === "current_remedy_350") && (
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isPaymentVerified) {
                              alert(ui.unpaidWarning);
                              const payEl = document.getElementById("hotel-payment-box");
                              if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
                              return;
                            }
                            void handleDownloadRemedyPdf();
                          }}
                          disabled={!isPaymentVerified || isGeneratingPdf || (downloadCounts.remedy || 0) >= 3 || Boolean(downloadedPdfs.all)}
                          className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition ${!isPaymentVerified
                            ? "bg-stone-100 text-stone-500 border-2 border-dashed border-amber-300/80 cursor-not-allowed opacity-90"
                            : (downloadCounts.remedy || 0) >= 3 || downloadedPdfs.all
                              ? "bg-stone-200 text-stone-500 border border-stone-300 cursor-not-allowed opacity-80"
                              : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 text-white active:scale-[0.99] cursor-pointer"
                            }`}
                        >
                          <span>
                            {!isPaymentVerified
                              ? `${ui.downloadRemedyPdfBtn} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                              : (downloadCounts.remedy || 0) >= 3 || downloadedPdfs.all
                                ? ui.downloadedBtn
                                : `${ui.downloadRemedyPdfBtn}${downloadCounts.remedy ? ` (${downloadCounts.remedy}/3)` : ""}`}
                          </span>
                        </button>
                        {isPaymentVerified && (
                          <button
                            type="button"
                            onClick={() => void handleOpenInNewTab("remedy")}
                            disabled={isGeneratingPdf}
                            className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-300 flex items-center justify-center gap-1 transition shadow-sm active:scale-95 cursor-pointer"
                            title="iPhone Safari Safe Preview"
                          >
                            <span>{SAFARI_OPEN_LABELS[selectedLang] || SAFARI_OPEN_LABELS.en}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Button 4: Download Complete All-in-One Package */}
                    {(() => {
                      const isCurrentTier = selectedPackage === "current_250" || selectedPackage === "current_remedy_350";
                      const includesRemedy = selectedPackage === "remedy_450" || selectedPackage === "current_remedy_350";
                      const isAllDone =
                        Boolean(downloadedPdfs.all) ||
                        ((isCurrentTier ? (downloadCounts.currentLife || 0) >= 3 : (downloadCounts.fiveYear || 0) >= 3) &&
                          (downloadCounts.kundli || 0) >= 3 &&
                          (!includesRemedy || (downloadCounts.remedy || 0) >= 3));
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            if (!isPaymentVerified) {
                              alert(ui.unpaidWarning);
                              const payEl = document.getElementById("hotel-payment-box");
                              if (payEl) payEl.scrollIntoView({ behavior: "smooth" });
                              return;
                            }
                            void handleDownloadAllPdfs();
                          }}
                          disabled={!isPaymentVerified || isGeneratingPdf || isAllDone}
                          className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md sm:col-span-2 transition ${!isPaymentVerified
                            ? "bg-stone-100 text-stone-500 border-2 border-dashed border-amber-300/80 cursor-not-allowed opacity-90"
                            : isAllDone
                              ? "bg-stone-200 text-stone-500 border border-stone-300 cursor-not-allowed opacity-80"
                              : "bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 cursor-pointer"
                            }`}
                        >
                          <span>
                            {!isPaymentVerified
                              ? `${ui.downloadAllPdfsBtn} (${ui.lockedPdfBtn.replace("{amount}", String(packagePrice))})`
                              : isAllDone
                                ? ui.downloadAllCompletedBtn
                                : ui.downloadAllPdfsBtn}
                          </span>
                        </button>
                      );
                    })()}
                  </div>
                )}

                {/* iPhone Safari Tip */}
                {isPaymentVerified && (
                  <p className="text-[11px] text-stone-600 max-w-md mx-auto leading-relaxed">
                    {ui.iphoneSafariTip}
                  </p>
                )}

                {/* ₹250 Family Member at This Table Upsell Banner */}
                {isPaymentVerified && (
                  <div className="mt-5 p-4 rounded-xl border-2 border-dashed border-amber-500 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 text-center shadow-md space-y-2 animate-in fade-in max-w-lg mx-auto">
                    <div className="text-sm font-black text-amber-950 flex items-center justify-center gap-2">
                      <span>{(FAMILY_UPSELL_LABELS[selectedLang] || FAMILY_UPSELL_LABELS.en).title}</span>
                    </div>
                    <p className="text-xs text-stone-700 max-w-md mx-auto leading-relaxed">
                      {(FAMILY_UPSELL_LABELS[selectedLang] || FAMILY_UPSELL_LABELS.en).desc}
                    </p>
                    <button
                      type="button"
                      onClick={handleStartFamilyUpsell}
                      className="mt-2 py-2.5 px-5 bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-stone-950 font-black text-xs sm:text-sm rounded-xl shadow-lg border border-amber-300 active:scale-95 transition cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>{(FAMILY_UPSELL_LABELS[selectedLang] || FAMILY_UPSELL_LABELS.en).btn}</span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* ── HIDDEN OFFSCREEN PDF TEMPLATE RENDER CONTAINERS ──                  */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: 900,
          zIndex: -1,
          opacity: 0,
          pointerEvents: "none",
          overflow: "hidden",
          height: 0
        }}
        aria-hidden="true"
      >
        {/* 0. Current Life Situation & Mahadasha PDF Template */}
        <div>
          <HotelCurrentLifePdfTemplate
            ref={currentPdfRef}
            secretResult={secretResult}
            devoteeName={devoteeName.trim() || "Devotee"}
            birthDate={birthDate}
            birthTime={resolveEffectiveTimeAndFlags().effTime}
            placeName={selectedCityName}
            lang={selectedLang}
            sankhyaProfile={sankhyaProfile}
            resolvedBtrLabel={resolvedBtrLabel}
          />
        </div>

        {/* 1. 5-Year Master Destiny PDF Template */}
        <div ref={fiveYearPdfRef}>
          <FiveYearPredictionPdfTemplate data={fiveYearPayload} />
        </div>

        {/* Master 25-Chapter Combined PDF Template */}
        {master25Payload && (
          <div ref={master25PdfRef}>
            <SampoornaMaster25PdfTemplate data={master25Payload} />
          </div>
        )}

        {/* 2. Baggona Panchanga Janma Kundali Multi-Page PDF Template */}
        <div ref={kundliPdfRef} id="hotel-kundli-pdf-render">
          {publicKundliProfile && computedKundli && (
            <PublicKundliPdfDocument
              profile={publicKundliProfile}
              kundli={computedKundli}
              insights={publicKundliInsights}
              lang={publicKundliLang}
              placeLabel={selectedCityName}
            />
          )}
        </div>

        {/* 3. Sacred Gokarna Daivika Parihara & Remedy PDF Template */}
        <div ref={remedyPdfRef} id="hotel-remedy-pdf-render">
          {remedyDiagnosis && (
            <div style={{ width: "900px", background: "#FFFDF7" }}>
              <KundliRemedyPdfTemplate
                diagnosis={remedyDiagnosis}
                lang={remedyLang}
              />
            </div>
          )}
        </div>

        {/* 4. ₹149 Express Walk-In Prashna + Sankhya + Samudrika PDF Template */}
        {expressPdfPayload && (
          <div ref={expressPdfRef} id="hotel-express-pdf-render">
            <HotelExpressWalkInPdfTemplate data={expressPdfPayload} />
          </div>
        )}

        {/* 5. Standalone Hasta Samudrika PDF Template (₹150 / Bundle) */}
        {palmResult && (
          <div style={{ width: "794px", background: "#FFFDF7" }}>
            <PalmReadingPdfTemplate
              result={palmResult}
              personName={devoteeName.trim() || "Devotee"}
              lang={selectedLang}
              containerId="hotel-palm-pdf-render"
            />
          </div>
        )}

        {/* 6. Standalone Mukha Samudrika PDF Template (₹150 / Bundle) */}
        {faceResult && (
          <div style={{ width: "794px", background: "#FFFDF7" }}>
            <FaceReadingPdfTemplate
              result={faceResult}
              devoteeName={devoteeName.trim() || "Devotee"}
              lang={selectedLang}
              containerId="hotel-face-pdf-render"
            />
          </div>
        )}

        {/* 7. Standalone Prashna Shastra Complete PDF Template (₹200 / Bundle) */}
        {standalonePrashnaPayload && (
          <div ref={prashnaPdfRef}>
            <HotelPrashnaPdfTemplate data={standalonePrashnaPayload} />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto px-4 py-8 text-center border-t border-amber-200 mt-12 text-xs text-stone-500 space-y-1">
        <p className="font-serif text-stone-600">
          {ui.footerSanctum}
        </p>
        <p className="text-[11px] text-stone-500">
          {ui.footerContact}
        </p>
      </footer>

      {/* Full-Screen Astrological Screen Loader for Screen 2 */}
      <AntarangaAstrologicalScreenLoader
        isOpen={screenLoaderOpen}
        stage={screenLoaderStage}
        lang={selectedLang}
        customTitle={screenLoaderTitle}
        customMessage={screenLoaderMessage}
        devoteeName={devoteeName}
        progressPercent={screenLoaderProgress}
      />
    </div>
  );
}
