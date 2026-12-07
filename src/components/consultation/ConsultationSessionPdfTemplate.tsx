/**
 * ============================================================================
 * BAGGONA PANCHANGA — 20-MINUTE CONSULTATION SESSION PDF TEMPLATE
 * ============================================================================
 * Modeled directly after Premium PDF V1 & Sampoorna 25-Chapter Master Design:
 *  - Fixed 900px width, clean open ivory parchment (#FFF7ED / #FFFDF9)
 *  - ZERO <table>, <tr>, <td>, <th> tags (Pure CSS Grid / Flexbox layout)
 *  - letterSpacing: "normal" across all Indic scripts (zero glyph collision)
 *  - Highlights "BAGGONA PANCHANGA" branding prominently on every section
 *  - Complete 7-language native localization (kn, en, hi, te, ta, ml, mr)
 *  - Scannable high-contrast QR Code (errorCorrectionLevel: "M", white quiet zone)
 *  - Contextual "Explore More with Baggona Panchanga" conversion footer strip
 * ============================================================================
 */

import React, { forwardRef, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  normalizeConsultationGender,
  type ConsultationSession,
  type ConsultationChatMessage,
  type ConsultationLanguage,
  type ConsultationGender
} from "../../features/consultation/consultationTypes";
import type { DevoteePanchangaProfile } from "../../features/consultation/consultationPanchangaService";

export interface ConsultationSessionPdfProps {
  session: ConsultationSession;
  panchangaProfile: DevoteePanchangaProfile | null;
  messages: ConsultationChatMessage[];
}

interface QaBlockItem {
  questionIndex: number;
  questionMsg?: ConsultationChatMessage;
  answerMsg: ConsultationChatMessage;
  showDoshaCard: boolean;
  isRichVerdict: boolean;
}

type ExploredDomainKey =
  | "CAREER"
  | "MARRIAGE"
  | "FINANCE"
  | "HEALTH"
  | "EDUCATION"
  | "SANTHANA"
  | "PROPERTY"
  | "ABROAD"
  | "REMEDIES";

const PDF_I18N: Record<
  ConsultationLanguage,
  {
    brandNative: string;
    brandEnSub: string;
    invocation: string;
    runningFolio: string;
    reportTitle: string;
    reportSubtitle: string;
    patrikaHeading: string;
    nameLabel: string;
    dobLabel: string;
    tobLabel: string;
    placeLabel: string;
    genderLabel: string;
    ageLabel: string;
    vaaraLabel: string;
    horaLabel: string;
    tithiLabel: string;
    nakshatraLabel: string;
    rashiLabel: string;
    lagnaLabel: string;
    yogaLabel: string;
    karanaLabel: string;
    dashaLabel: string;
    priestSealLine: string;
    questionWord: string;
    openingBlessingLabel: string;
    keyVerdictPill: string;
    oracleAnswerHeading: string;
    doshaBoxHeading: string;
    doshaAffliction: string;
    doshaCause: string;
    doshaImpact: string;
    doshaRemedy: string;
    verifiedFooter: string;
    conclusionHeading: string;
    familyReferralHeading: string;
    familyReferralBody: string;
    familyContactLine: string;
    qrScanBadge: string;
    qrBookingHeading: string;
    qrBookingNote: string;
    exploreHeading: string;
    exploreSubheading: string;
    exploreSampoornaTitle: string;
    exploreSampoornaDesc: string;
    explorePanchangaTitle: string;
    explorePanchangaDesc: string;
    exploreSevaTitle: string;
    exploreSevaDefaultDesc: string;
    generatedOnLabel: string;
    questionsCountLabel: string;
  }
> = {
  kn: {
    brandNative: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥",
    brandEnSub: "BAGGONA PANCHANGA ASTROLOGY • SRI KSHETRA GOKARNA",
    invocation: "॥ ಓಂ ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ • ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಪ್ರಸನ್ನ ॥",
    runningFolio: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥  •  BAGGONA PANCHANGA  •  ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ",
    reportTitle: "ವೈಯಕ್ತಿಕ ದೈವಜ್ಞ ಸಮಾಲೋಚನೆ & ಜಾತಕ ಮಾರ್ಗದರ್ಶನ ಪತ್ರ",
    reportSubtitle: "ಶತಮಾನದ ವೈದಿಕ ಪಂಚಾಂಗ ಪರಂಪರೆಯ ನಿಖರ ಜ್ಯೋತಿಷ್ಯ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಪರಿಹಾರ ಸಂಹಿತೆ",
    patrikaHeading: "ಜಾತಕರ ಜನ್ಮ ಪಂಚಾಂಗ ಪತ್ರಿಕೆ & ಗ್ರಹ ಸ್ಥಿತಿ",
    nameLabel: "ಭಕ್ತರ ಹೆಸರು",
    dobLabel: "ಜನ್ಮ ದಿನಾಂಕ",
    tobLabel: "ಜನ್ಮ ಸಮಯ",
    placeLabel: "ಜನ್ಮ ಸ್ಥಳ",
    genderLabel: "ಲಿಂಗ",
    ageLabel: "ವಯಸ್ಸು",
    vaaraLabel: "ಜನ್ಮ ವಾರ",
    horaLabel: "ಜನ್ಮ ಹೋರಾ",
    tithiLabel: "ತಿಥಿ",
    nakshatraLabel: "ನಕ್ಷತ್ರ",
    rashiLabel: "ಚಂದ್ರ ರಾಶಿ",
    lagnaLabel: "ಜನ್ಮ ಲಗ್ನ",
    yogaLabel: "ನಿತ್ಯ ಯೋಗ",
    karanaLabel: "ಕರಣ",
    dashaLabel: "ಪ್ರಸ್ತುತ ದಶಾ-ಭುಕ್ತಿ",
    priestSealLine: "ಮುಖ್ಯ ದೈವಜ್ಞರು: ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ • ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ • ದೂರವಾಣಿ: +91 9972339362",
    questionWord: "ಪ್ರಶ್ನೆ",
    openingBlessingLabel: "ದೈವಜ್ಞರ ಆಶೀರ್ವಚನ ಹಾಗೂ ಪ್ರಾರಂಭಿಕ ಸಂದೇಶ",
    keyVerdictPill: "ಮುಖ್ಯ ತೀರ್ಮಾನ",
    oracleAnswerHeading: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ದೈವಜ್ಞ ವಚನ",
    doshaBoxHeading: "॥ ವಿಶೇಷ ಜಾತಕ ದೋಷ ಮತ್ತು ಗೋಕರ್ಣ ಪರಿಹಾರ ವಿವರ ॥",
    doshaAffliction: "ದೋಷ / ಬಾಧೆ",
    doshaCause: "ಗ್ರಹ ಸಂಯೋಗ",
    doshaImpact: "ಪ್ರಸ್ತುತ ಪರಿಣಾಮ",
    doshaRemedy: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಪರಿಹಾರ",
    verifiedFooter: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಪ್ರಮಾಣಿತ ಜ್ಯೋತಿಷ್ಯ ಮಾರ್ಗದರ್ಶನ • ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (+91 9972339362)",
    conclusionHeading: "॥ ವೈಯಕ್ತಿಕ ಸಾರಾಂಶ ಹಾಗೂ ಶುಭ ಮಂಗಳ ಆಶೀರ್ವಾದ ॥",
    familyReferralHeading: "ಕುಟುಂಬ ಸದಸ್ಯರು ಹಾಗೂ ಆಪ್ತರಿಗಾಗಿ ಪ್ರತ್ಯೇಕ ಜಾತಕ ಸಮಾಲೋಚನೆ",
    familyReferralBody:
      "ಶಾಸ್ತ್ರೋಕ್ತ ನಿಯಮ: ಪ್ರತಿಯೊಬ್ಬ ವ್ಯಕ್ತಿಯ ಜನ್ಮ ಲಗ್ನ, ನಕ್ಷತ್ರ ಹಾಗೂ ದಶಾ-ಭುಕ್ತಿಗಳು ಸಂಪೂರ್ಣ ವಿಭಿನ್ನವಾಗಿರುತ್ತವೆ. ನಿಮ್ಮ ಸಂಗಾತಿ, ಮಕ್ಕಳು ಅಥವಾ ಪೋಷಕರಿಗಾಗಿ ಪ್ರತ್ಯೇಕ ಸಮಾಲೋಚನೆ ಪಡೆಯಲು ಮುಖ್ಯ ದೈವಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    familyContactLine: "ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ • ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ • ನೇರ ಸಂಪರ್ಕ / ವಾಟ್ಸಾಪ್: +91 9972339362",
    qrScanBadge: "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ • ಬುಕ್ ಮಾಡಿ",
    qrBookingHeading: "ತಕ್ಷಣದ ಪುನರ್-ಬುಕಿಂಗ್ / ಕುಟುಂಬ ಉಲ್ಲೇಖ QR",
    qrBookingNote:
      "ನಿಮ್ಮ ಮುಂದಿನ ಸಮಾಲೋಚನೆ ಅಥವಾ ಕುಟುಂಬ ಸದಸ್ಯರ ಪ್ರತ್ಯೇಕ ೨೦-ನಿಮಿಷ ಲಿಂಕ್ ಕಾಯ್ದಿರಿಸಲು ಈ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
    exploreHeading: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗದೊಂದಿಗೆ ಇನ್ನಷ್ಟು ಅನ್ವೇಷಿಸಿ ॥",
    exploreSubheading: "ನಿಮ್ಮ ಜಾತಕಕ್ಕೆ ಪೂರಕವಾದ ಸಮಗ್ರ ವರದಿಗಳು ಹಾಗೂ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಸೇವೆಗಳು",
    exploreSampoornaTitle: "📜 ೨೫-ಅಧ್ಯಾಯಗಳ ಸಂಪೂರ್ಣ ಮಾಸ್ಟರ್ ವರದಿ (₹249 ಅಪ್‌ಗ್ರೇಡ್)",
    exploreSampoornaDesc: "ಸಂಪೂರ್ಣ ದಶಾ-ಭುಕ್ತಿ, ಯೋಗ-ದೋಷ ವಿಶ್ಲೇಷಣೆ, ೫-ವರ್ಷದ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ಪರಿಹಾರ ಪತ್ರ.",
    explorePanchangaTitle: "📅 ೩೦-ದಿನಗಳ ವೈಯಕ್ತಿಕ ಪಂಚಾಂಗ QR",
    explorePanchangaDesc: "ದೈನಂದಿನ ತಾರಾಬಲ, ಚಂದ್ರಬಲ, ಶುಭ-ಅಶುಭ ಮುಹೂರ್ತಗಳನ್ನು ನಿಮ್ಮ ಮೊಬೈಲ್ ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ಪಡೆಯಿರಿ.",
    exploreSevaTitle: "🪔 ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಸೇವಾ ಸಂಕಲ್ಪ",
    exploreSevaDefaultDesc: "ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಿಯಲ್ಲಿ ವೈಯಕ್ತಿಕ ಅರ್ಚನೆ, ಅಭಿಷೇಕ ಹಾಗೂ ಕುಟುಂಬ ಕ್ಷೇಮಾಭಿವೃದ್ಧಿ ಸಂಕಲ್ಪ.",
    generatedOnLabel: "ಸಿದ್ಧಪಡಿಸಿದ ದಿನಾಂಕ",
    questionsCountLabel: "ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು"
  },
  en: {
    brandNative: "BAGGONA PANCHANGA",
    brandEnSub: "SACRED VEDIC JYOTISHA SANSTHANA • SRI KSHETRA GOKARNA",
    invocation: "OM SRI GANESHAYA NAMAHA • SRI KSHETRA GOKARNA MAHABALESHWARA BLESSINGS",
    runningFolio: "BAGGONA PANCHANGA  •  SRI KSHETRA GOKARNA  •  AUTHENTIC VEDIC ORACLE",
    reportTitle: "Personal Vedic Consultation & Dasha Guidance Samhita",
    reportSubtitle: "Centenary Lineage Jyotisha Insights, Planetary Analysis & Sacred Gokarna Counsel",
    patrikaHeading: "Devotee Birth Panchanga Patrika & Horoscope Baseline",
    nameLabel: "Devotee Name",
    dobLabel: "Date of Birth",
    tobLabel: "Time of Birth",
    placeLabel: "Birth Place",
    genderLabel: "Gender",
    ageLabel: "Age",
    vaaraLabel: "Vedic Vaara",
    horaLabel: "Janma Hora",
    tithiLabel: "Birth Tithi",
    nakshatraLabel: "Nakshatra",
    rashiLabel: "Moon Rashi",
    lagnaLabel: "Ascendant (Lagna)",
    yogaLabel: "Nitya Yoga",
    karanaLabel: "Karana",
    dashaLabel: "Active Vimshottari Dasha",
    priestSealLine: "Chief Astrologer: Sri Shreeram Pandit • Sri Kshetra Gokarna • Ph: +91 9972339362",
    questionWord: "Question",
    openingBlessingLabel: "Priest's Opening Benediction & Horoscope Welcome",
    keyVerdictPill: "Key Verdict",
    oracleAnswerHeading: "Baggona Panchanga Master Counsel",
    doshaBoxHeading: "॥ Identified Horoscope Dosha & Gokarna Parihara ॥",
    doshaAffliction: "Dosha / Affliction",
    doshaCause: "Planetary Basis",
    doshaImpact: "Current Impact",
    doshaRemedy: "Gokarna Parihara",
    verifiedFooter: "Baggona Panchanga Verified Consultation • Sri Shreeram Pandit (+91 9972339362)",
    conclusionHeading: "॥ Personalized Session Takeaway & Gokarna Benediction ॥",
    familyReferralHeading: "Dedicated Consultation Links for Family & Loved Ones",
    familyReferralBody:
      "Vedic Principle: Every person carries a unique Lagna, Nakshatra, and Dasha cycle. To gift an authentic chart-grounded Baggona Panchanga consultation to your spouse, children, or parents, scan the QR or contact Shreeram Pandit.",
    familyContactLine: "Baggona Panchanga • Sri Shreeram Pandit • Call / WhatsApp: +91 9972339362",
    qrScanBadge: "SCAN TO BOOK",
    qrBookingHeading: "Instant Follow-Up & Family Booking QR",
    qrBookingNote:
      "Scan with your phone camera to book a follow-up reading or gift a private consultation link for a family member.",
    exploreHeading: "Explore More with Baggona Panchanga",
    exploreSubheading: "Continue your chart-grounded journey with full Vedic reports, daily timing & Gokarna Sevas",
    exploreSampoornaTitle: "📜 25-Chapter Sampoorna Master Report (₹249 upgrade)",
    exploreSampoornaDesc: "Complete 25-chapter lifelong horoscope blueprint, Yogas, Dasha tables & personalized remedies.",
    explorePanchangaTitle: "📅 30-Day Personal Panchanga QR",
    explorePanchangaDesc: "Sync daily Tarabala, Chandrabala, lucky colors & auspicious hours directly to your phone.",
    exploreSevaTitle: "🪔 Gokarna Seva",
    exploreSevaDefaultDesc: "Sacred Mahabaleshwara Archana, Rudrabhisheka & family welfare Sankalpa at Sri Kshetra Gokarna.",
    generatedOnLabel: "Document Date",
    questionsCountLabel: "Questions Answered"
  },
  hi: {
    brandNative: "॥ बग्गोण पंचांग ॥",
    brandEnSub: "BAGGONA PANCHANGA ASTROLOGY • SRI KSHETRA GOKARNA",
    invocation: "॥ ॐ श्री गणेशाय नमः • श्री क्षेत्र गोकर्ण महाबलेश्वर प्रसन्न ॥",
    runningFolio: "॥ बग्गोण पंचांग ॥  •  BAGGONA PANCHANGA  •  श्री क्षेत्र गोकर्ण",
    reportTitle: "व्यक्तिगत वैदिक ज्योतिष परामर्श एवं दशा मार्गदर्शन पत्र",
    reportSubtitle: "शताब्दी वैदिक पंचांग परंपरा पर आधारित सटीक फलित एवं आध्यात्मिक संहिता",
    patrikaHeading: "जातक जन्म पंचांग पत्रिका एवं ग्रह आधार",
    nameLabel: "भक्त का नाम",
    dobLabel: "जन्म तिथि",
    tobLabel: "जन्म समय",
    placeLabel: "जन्म स्थान",
    genderLabel: "लिंग",
    ageLabel: "आयु",
    vaaraLabel: "जन्म वार",
    horaLabel: "जन्म होरा",
    tithiLabel: "तिथि",
    nakshatraLabel: "नक्षत्र",
    rashiLabel: "चंद्र राशि",
    lagnaLabel: "जन्म लग्न",
    yogaLabel: "नित्य योग",
    karanaLabel: "करण",
    dashaLabel: "वर्तमान विंशोत्तरी दशा",
    priestSealLine: "मुख्य दैवज्ञ: श्रीराम पंडित • श्री क्षेत्र गोकर्ण • दूरभाष: +91 9972339362",
    questionWord: "प्रश्न",
    openingBlessingLabel: "दैवज्ञ आशीर्वाद एवं प्रारंभिक मार्गदर्शन",
    keyVerdictPill: "मुख्य निर्णय",
    oracleAnswerHeading: "बग्गोण पंचांग दैवज्ञ वाणी",
    doshaBoxHeading: "॥ कुंडली दोष एवं श्री क्षेत्र गोकर्ण परिहार ॥",
    doshaAffliction: "दोष / बाधा",
    doshaCause: "ग्रह संयोग",
    doshaImpact: "वर्तमान प्रभाव",
    doshaRemedy: "गोकर्ण परिहार संकल्प",
    verifiedFooter: "बग्गोण पंचांग प्रमाणित ज्योतिष परामर्श • श्रीराम पंडित (+91 9972339362)",
    conclusionHeading: "॥ व्यक्तिगत सत्र निष्कर्ष एवं श्री गोकर्ण आशीर्वाद ॥",
    familyReferralHeading: "परिवार के सदस्यों एवं प्रियजनों हेतु पृथक परामर्श लिंक",
    familyReferralBody:
      "शास्त्रोक्त नियम: प्रत्येक व्यक्ति की जन्म लग्न, नक्षत्र और दशा-भुक्ति पूर्णतः भिन्न होती है। जीवनसाथी, संतान या माता-पिता के लिए सटीक परामर्श हेतु QR स्कैन करें या श्रीराम पंडित से संपर्क करें।",
    familyContactLine: "बग्गोण पंचांग • श्रीराम पंडित • कॉल / व्हाट्सएप: +91 9972339362",
    qrScanBadge: "स्कैन करें • बुक करें",
    qrBookingHeading: "तत्काल परामर्श एवं परिवार बुकिंग QR",
    qrBookingNote:
      "अपने आगामी परामर्श या परिवार के सदस्य हेतु नया निजी २०-मिनट लिंक बुक करने के लिए यह QR स्कैन करें।",
    exploreHeading: "॥ बग्गोण पंचांग के साथ और जानें ॥",
    exploreSubheading: "आपकी जन्म कुंडली के अनुरूप संपूर्ण ग्रंथ, दैनिक पंचांग एवं गोकर्ण सेवाएं",
    exploreSampoornaTitle: "📜 २५-अध्याय संपूर्ण मास्टर रिपोर्ट (₹249 अपग्रेड)",
    exploreSampoornaDesc: "संपूर्ण जीवन कुंडली, राजयोग, विस्तृत दशा तालिका और शास्त्रोक्त उपाय संहिता।",
    explorePanchangaTitle: "📅 ३०-दिवसीय व्यक्तिगत पंचांग QR",
    explorePanchangaDesc: "दैनिक ताराबल, चंद्रबल और शुभ मुहूर्त अलर्ट सीधे अपने मोबाइल पर पाएं।",
    exploreSevaTitle: "🪔 गोकर्ण सेवा",
    exploreSevaDefaultDesc: "श्री क्षेत्र गोकर्ण महाबलेश्वर सन्निधि में विशेष रुद्राभिषेक एवं परिवार कल्याण संकल्प।",
    generatedOnLabel: "तैयार तिथि",
    questionsCountLabel: "उत्तरित प्रश्न"
  },
  te: {
    brandNative: "॥ బగ్గోణ పంచాంగం ॥",
    brandEnSub: "BAGGONA PANCHANGA ASTROLOGY • SRI KSHETRA GOKARNA",
    invocation: "॥ ఓం శ్రీ గణేశాయ నమః • శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర ప్రసన్న ॥",
    runningFolio: "॥ బగ్గోణ పంచాంగం ॥  •  BAGGONA PANCHANGA  •  శ్రీ క్షేత్ర గోకర్ణ",
    reportTitle: "వ్యక్తిగత వైదిక జ్యోతిష సంప్రదింపు మరియు దశా మార్గదర్శక పత్రం",
    reportSubtitle: "శతాబ్దాల వైదిక పంచాంగ పరంపర ఆధారిత ఖచ్చితమైన జ్యోతిష విశ్లేషణ",
    patrikaHeading: "భక్తుని జన్మ పంచాంగ పత్రిక & గ్రహ వివరాలు",
    nameLabel: "భక్తుని పేరు",
    dobLabel: "పుట్టిన తేదీ",
    tobLabel: "పుట్టిన సమయం",
    placeLabel: "పుట్టిన స్థలం",
    genderLabel: "లింగం",
    ageLabel: "వయస్సు",
    vaaraLabel: "జన్మ వారం",
    horaLabel: "జన్మ హోర",
    tithiLabel: "తిథి",
    nakshatraLabel: "నక్షత్రం",
    rashiLabel: "చంద్ర రాశి",
    lagnaLabel: "జన్మ లగ్నం",
    yogaLabel: "నిత్య యోగం",
    karanaLabel: "కరణం",
    dashaLabel: "ప్రస్తుత దశా-భుక్తి",
    priestSealLine: "ప్రధాన దైవజ్ఞులు: శ్రీరామ్ పండిత్ • శ్రీ క్షేత్ర గోకర్ణ • ఫోన్: +91 9972339362",
    questionWord: "ప్రశ్న",
    openingBlessingLabel: "దైవజ్ఞుల ఆశీర్వచనం మరియు ప్రారంభ సందేశం",
    keyVerdictPill: "ముఖ్య నిర్ణయం",
    oracleAnswerHeading: "బగ్గోణ పంచాంగం దైవజ్ఞ వాణి",
    doshaBoxHeading: "॥ జాతక దోషం మరియు గోకర్ణ పరిహార వివరాలు ॥",
    doshaAffliction: "దోషం / బాధ",
    doshaCause: "గ్రహ కారణం",
    doshaImpact: "ప్రస్తుత ప్రభావం",
    doshaRemedy: "గోకర్ణ పరిహారం",
    verifiedFooter: "బగ్గోణ పంచాంగం ధృవీకరించబడిన సలహా • శ్రీరామ్ పండిత్ (+91 9972339362)",
    conclusionHeading: "॥ వ్యక్తిగత సారాంశం మరియు మంగళ ఆశీర్వాదం ॥",
    familyReferralHeading: "కుటుంబ సభ్యులు & ఆప్తుల కోసం ప్రత్యేక జ్యోతిష సంప్రదింపు",
    familyReferralBody:
      "శాస్త్రోక్త నియమం: ప్రతి వ్యక్తి జన్మ లగ్నం, నక్షత్రం మరియు దశలు భిన్నంగా ఉంటాయి. మీ జీవిత భాగస్వామి, పిల్లలు లేదా తల్లిదండ్రుల కోసం ప్రత్యేక సంప్రదింపుకు QR స్కాన్ చేయండి లేదా శ్రీరామ్ పండిత్‌ను సంప్రదించండి.",
    familyContactLine: "బగ్గోణ పంచాంగం • శ్రీరామ్ పండిత్ • కాల్ / వాట్సాప్: +91 9972339362",
    qrScanBadge: "స్కాన్ చేయండి",
    qrBookingHeading: "తక్షణ బుకింగ్ & కుటుంబ రిఫరల్ QR",
    qrBookingNote:
      "మీ తదుపరి సంప్రదింపు లేదా కుటుంబ సభ్యుల కోసం ప్రత్యేక లింక్ పొందేందుకు ఈ QR కోడ్ స్కాన్ చేయండి.",
    exploreHeading: "॥ బగ్గోణ పంచాంగంతో మరిన్ని సేవలు ॥",
    exploreSubheading: "మీ జాతకానికి అనువైన సంపూర్ణ నివేదికలు, దిన పంచాంగం & గోకర్ణ సేవలు",
    exploreSampoornaTitle: "📜 25-అధ్యాయాల సంపూర్ణ మాస్టర్ నివేదిక (₹249 అప్‌గ్రేడ్)",
    exploreSampoornaDesc: "పూర్తి జీవిత జాతక విశ్లేషణ, యోగాలు, దశా పట్టికలు మరియు శాస్త్రోక్త పరిహారాలు.",
    explorePanchangaTitle: "📅 30-రోజుల వ్యక్తిగత పంచాంగం QR",
    explorePanchangaDesc: "ప్రతి రోజు తారాబలం, చంద్రబలం మరియు శుభ ముహూర్తాలను మీ ఫోన్‌లో పొందండి.",
    exploreSevaTitle: "🪔 గోకర్ణ సేవ",
    exploreSevaDefaultDesc: "శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర సన్నిధిలో అర్చన, రుద్రాభిషేకం మరియు కుటుంబ క్షేమ సంకల్పం.",
    generatedOnLabel: "నిర్మిత తేదీ",
    questionsCountLabel: "సమాధానమిచ్చిన ప్రశ్నలు"
  },
  ta: {
    brandNative: "✦ பக்கோண பஞ்சாங்கம் ✦",
    brandEnSub: "BAGGONA PANCHANGA ASTROLOGY • SRI KSHETRA GOKARNA",
    invocation: "✦ ௐ ஸ்ரீ கணேசாய நமஹ • ஸ்ரீ க்ஷேத்ர கோகர்ண மகாபலேஸ்வரர் துணை ✦",
    runningFolio: "✦ பக்கோண பஞ்சாங்கம் ✦  •  BAGGONA PANCHANGA  •  ஸ்ரீ க்ஷேத்ர கோகர்ணம்",
    reportTitle: "தனிப்பட்ட வேத ஜோதிட ஆலோசனை மற்றும் தசா வழிகாட்டல்",
    reportSubtitle: "நூற்றாண்டு வேத பஞ்சாங்க மரபின் துல்லிய ஜோதிட ஆய்வு & பரிகார சுருக்கம்",
    patrikaHeading: "ஜாதகர் பிறப்பு பஞ்சாங்க பத்திரிகை",
    nameLabel: "பக்தர் பெயர்",
    dobLabel: "பிறந்த தேதி",
    tobLabel: "பிறந்த நேரம்",
    placeLabel: "பிறந்த இடம்",
    genderLabel: "பாலினம்",
    ageLabel: "வயது",
    vaaraLabel: "கிழமை (வாரம்)",
    horaLabel: "ஜென்ம ஹோரை",
    tithiLabel: "திதி",
    nakshatraLabel: "நட்சத்திரம்",
    rashiLabel: "சந்திர ராசி",
    lagnaLabel: "ஜென்ம லக்னம்",
    yogaLabel: "நித்ய யோகம்",
    karanaLabel: "கரணம்",
    dashaLabel: "நடப்பு தசா-புக்தி",
    priestSealLine: "தலைமை ஜோதிடர்: ஸ்ரீராம் பண்டிட் • ஸ்ரீ க்ஷேத்ர கோகர்ணம் • +91 9972339362",
    questionWord: "கேள்வி",
    openingBlessingLabel: "குருவின் ஆசி மற்றும் தொடக்க உரை",
    keyVerdictPill: "முக்கிய தீர்ப்பு",
    oracleAnswerHeading: "பக்கோண பஞ்சாங்கம் ஜோதிட அருள்வாக்கு",
    doshaBoxHeading: "✦ ஜாதக தோஷம் மற்றும் கோகர்ண பரிகாரம் ✦",
    doshaAffliction: "தோஷம் / தடை",
    doshaCause: "கிரக காரணம்",
    doshaImpact: "தற்போதைய தாக்கம்",
    doshaRemedy: "கோகர்ண பரிகாரம்",
    verifiedFooter: "பக்கோண பஞ்சாங்கம் அங்கீகரிக்கப்பட்ட ஆலோசனை • ஸ்ரீராம் பண்டிட் (+91 9972339362)",
    conclusionHeading: "✦ தனிப்பட்ட ஆலோசனை சுருக்கம் & கோகர்ண ஆசிகள் ✦",
    familyReferralHeading: "குடும்பத்தினர் மற்றும் நண்பர்களுக்கான தனிப்பட்ட ஆலோசனை",
    familyReferralBody:
      "சாஸ்திர விதி: ஒவ்வொருவரின் லக்னம், நட்சத்திரம் மற்றும் தசா காலம் வேறுபட்டது. உங்கள் வாழ்க்கைத் துணை, குழந்தைகள் அல்லது பெற்றோருக்குத் தனி ஆலோசனை பெற QR ஸ்கேன் செய்யவும்.",
    familyContactLine: "பக்கோண பஞ்சாங்கம் • ஸ்ரீராம் பண்டிட் • அழைப்பு / வாட்ஸ்அப்: +91 9972339362",
    qrScanBadge: "ஸ்கேன் செய்க",
    qrBookingHeading: "உடனடி முன்பதிவு & குடும்ப பரிந்துரை QR",
    qrBookingNote:
      "அடுத்த ஆலோசனை அல்லது குடும்ப உறுப்பினருக்கான தனி 20-நிமிட இணைப்பைப் பெற இந்த QR குறியீட்டை ஸ்கேன் செய்யவும்.",
    exploreHeading: "✦ பக்கோண பஞ்சாங்கத்துடன் மேலும் அறிய ✦",
    exploreSubheading: "உங்கள் ஜாதகத்திற்கான முழுமையான அறிக்கைகள், தினசரி பஞ்சாங்கம் & கோகர்ண சேவைகள்",
    exploreSampoornaTitle: "📜 25-அத்தியாய சம்பூர்ண மாஸ்டர் அறிக்கை (₹249 மேம்படுத்தல்)",
    exploreSampoornaDesc: "முழுமையான ஜாதகப் பலன்கள், யோகங்கள், தசா அட்டவணை & பரிகார வழிகாட்டல்.",
    explorePanchangaTitle: "📅 30-நாள் தனிப்பட்ட பஞ்சாங்கம் QR",
    explorePanchangaDesc: "தினசரி தாராபலம், சந்திரபலம் மற்றும் சுப முகூர்த்த நேரங்களை மொபைலில் பெறுங்கள்.",
    exploreSevaTitle: "🪔 கோகர்ண சேவை",
    exploreSevaDefaultDesc: "ஸ்ரீ க்ஷேத்ர கோகர்ணம் மகாபலேஸ்வரர் சன்னதியில் அர்ச்சனை, ருத்ராபிஷேகம் & குடும்ப நல சங்கல்பம்.",
    generatedOnLabel: "தயாரித்த தேதி",
    questionsCountLabel: "பதிலளிக்கப்பட்ட கேள்விகள்"
  },
  ml: {
    brandNative: "॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥",
    brandEnSub: "BAGGONA PANCHANGA ASTROLOGY • SRI KSHETRA GOKARNA",
    invocation: "॥ ഓം ശ്രീ ഗണേശായ നമഃ • ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വര പ്രസന്ന ॥",
    runningFolio: "॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥  •  BAGGONA PANCHANGA  •  ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം",
    reportTitle: "വ്യക്തിഗത വൈദിക ജ്യോതിഷ കൺസൾട്ടേഷൻ & ദശാ മാർഗ്ഗനിർദ്ദേശം",
    reportSubtitle: "നൂറ്റാണ്ടുകളുടെ വൈദിക പഞ്ചാംഗ പാരമ്പര്യത്തിലധിഷ്ഠിതമായ കൃത്യമായ ജ്യോതിഷ സംഹിത",
    patrikaHeading: "ജാതകന്റെ ജനന പഞ്ചാംഗ പത്രിക & ഗ്രഹനില",
    nameLabel: "ഭക്തന്റെ പേര്",
    dobLabel: "ജനന തീയതി",
    tobLabel: "ജനന സമയം",
    placeLabel: "ജനന സ്ഥലം",
    genderLabel: "ലിംഗം",
    ageLabel: "പ്രായം",
    vaaraLabel: "ജന്മ വാരം",
    horaLabel: "ജന്മ ഹോര",
    tithiLabel: "തിഥി",
    nakshatraLabel: "നക്ഷത്രം",
    rashiLabel: "ചന്ദ്ര രാശി",
    lagnaLabel: "ജന്മ ലഗ്നം",
    yogaLabel: "നിത്യ യോഗം",
    karanaLabel: "കരണം",
    dashaLabel: "നിലവിലെ ദശാ-ഭുക്തി",
    priestSealLine: "മുഖ്യ ജ്യോതിഷി: ശ്രീറാം പണ്ഡിറ്റ് • ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം • +91 9972339362",
    questionWord: "ചോദ്യം",
    openingBlessingLabel: "ആചാര്യന്റെ അനുഗ്രഹവും പ്രാരംഭ സന്ദേശവും",
    keyVerdictPill: "പ്രധാന തീരുമാനം",
    oracleAnswerHeading: "ബഗ്ഗോണ പഞ്ചാംഗം ജ്യോതിഷ വചനം",
    doshaBoxHeading: "॥ ജാതക ദോഷവും ഗോകർണ്ണ പരിഹാരവും ॥",
    doshaAffliction: "ദോഷം / തടസ്സം",
    doshaCause: "ഗ്രഹ കാരണം",
    doshaImpact: "നിലവിലെ സ്വാധീനം",
    doshaRemedy: "ഗോകർണ്ണ പരിഹാരം",
    verifiedFooter: "ബഗ്ഗോണ പഞ്ചാംഗം സാക്ഷ്യപ്പെടുത്തിയ നിർദ്ദേശം • ശ്രീറാം പണ്ഡിറ്റ് (+91 9972339362)",
    conclusionHeading: "॥ വ്യക്തിഗത സംഗ്രഹവും ഗോകർണ്ണ അനുഗ്രഹവും ॥",
    familyReferralHeading: "കുടുംബാംഗങ്ങൾക്കും പ്രിയപ്പെട്ടവർക്കും പ്രത്യേക കൺസൾട്ടേഷൻ",
    familyReferralBody:
      "ശാസ്ത്രീയ നിയമം: ഓരോരുത്തരുടെയും ലഗ്നവും ദശയും വ്യത്യസ്തമാണ്. നിങ്ങളുടെ പങ്കാളിക്കും മക്കൾക്കും മാതാപിതാക്കൾക്കും പ്രത്യേക കൺസൾട്ടേഷൻ ലഭിക്കാൻ QR സ്കാൻ ചെയ്യുക അല്ലെങ്കിൽ ശ്രീറാം പണ്ഡിറ്റിനെ വിളിക്കുക.",
    familyContactLine: "ബഗ്ഗോണ പഞ്ചാംഗം • ശ്രീറാം പണ്ഡിറ്റ് • കോൾ / വാട്സാപ്പ്: +91 9972339362",
    qrScanBadge: "സ്കാൻ ചെയ്യുക",
    qrBookingHeading: "ഉടനടി ബുക്കിംഗ് & കുടുംബ റഫറൽ QR",
    qrBookingNote:
      "അടുത്ത കൺസൾട്ടേഷനോ കുടുംബാംഗങ്ങൾക്കുള്ള 20-മിനിറ്റ് ലിങ്കോ ബുക്ക് ചെയ്യാൻ ഈ QR കോഡ് സ്കാൻ ചെയ്യുക.",
    exploreHeading: "॥ ബഗ്ഗോണ പഞ്ചാംഗത്തോടൊപ്പം കൂടുതൽ അറിയുക ॥",
    exploreSubheading: "നിങ്ങളുടെ ജാതകത്തിന് അനുയോജ്യമായ സമ്പൂർണ്ണ റിപ്പോർട്ടുകളും ഗോകർണ്ണ സേവകളും",
    exploreSampoornaTitle: "📜 25-അധ്യായ സമ്പൂർണ്ണ മാസ്റ്റർ റിപ്പോർട്ട് (₹249 അപ്‌ഗ്രേഡ്)",
    exploreSampoornaDesc: "പൂർണ്ണ ജാതക വിശകലനം, യോഗങ്ങൾ, ദശാഫലങ്ങൾ, ശാസ്ത്രീയ പരിഹാരങ്ങൾ.",
    explorePanchangaTitle: "📅 30-ദിവസത്തെ വ്യക്തിഗത പഞ്ചാംഗം QR",
    explorePanchangaDesc: "പ്രതിദിന താരാബലം, ചന്ദ്രബലം, ശുഭമുഹൂർത്തങ്ങൾ എന്നിവ ഫോണിൽ ലഭിക്കാം.",
    exploreSevaTitle: "🪔 ഗോകർണ്ണ സേവ",
    exploreSevaDefaultDesc: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വര സന്നിധിയിൽ അർച്ചന, രുദ്രാഭിഷേകം, കുടുംബ ക്ഷേമ സങ്കല്പം.",
    generatedOnLabel: "തയ്യാറാക്കിയ തീയതി",
    questionsCountLabel: "മറുപടി നൽകിയ ചോദ്യങ്ങൾ"
  },
  mr: {
    brandNative: "॥ बग्गोण पंचांग ॥",
    brandEnSub: "BAGGONA PANCHANGA ASTROLOGY • SRI KSHETRA GOKARNA",
    invocation: "॥ ॐ श्री गणेशाय नमः • श्री क्षेत्र गोकर्ण महाबळेश्वर प्रसन्न ॥",
    runningFolio: "॥ बग्गोण पंचांग ॥  •  BAGGONA PANCHANGA  •  श्री क्षेत्र गोकर्ण",
    reportTitle: "वैयक्तिक वैदिक ज्योतिष सल्लामसलत व दशा मार्गदर्शन पत्र",
    reportSubtitle: "शतायुषी वैदिक पंचांग परंपरेवर आधारित अचूक ज्योतिषीय विश्लेषण व परिहार संहिता",
    patrikaHeading: "जातकाची जन्म पंचांग पत्रिका व ग्रहस्थिती",
    nameLabel: "भक्ताचे नाव",
    dobLabel: "जन्म तारीख",
    tobLabel: "जन्म वेळ",
    placeLabel: "जन्म ठिकाण",
    genderLabel: "लिंग",
    ageLabel: "वय",
    vaaraLabel: "जन्म वार",
    horaLabel: "जन्म होरा",
    tithiLabel: "तिथी",
    nakshatraLabel: "नक्षत्र",
    rashiLabel: "चंद्र रास",
    lagnaLabel: "जन्म लग्न",
    yogaLabel: "नित्य योग",
    karanaLabel: "करण",
    dashaLabel: "सध्याची विंशोत्तरी दशा",
    priestSealLine: "मुख्य दैवज्ञ: श्रीराम पंडित • श्री क्षेत्र गोकर्ण • संपर्क: +91 9972339362",
    questionWord: "प्रश्न",
    openingBlessingLabel: "दैवज्ञांचा आशीर्वाद व प्रारंभिक संदेश",
    keyVerdictPill: "मुख्य निर्णय",
    oracleAnswerHeading: "बग्गोण पंचांग दैवज्ञ वाणी",
    doshaBoxHeading: "॥ पत्रिका दोष व श्री क्षेत्र गोकर्ण परिहार ॥",
    doshaAffliction: "दोष / अडथळा",
    doshaCause: "ग्रह संयोग",
    doshaImpact: "सध्याचा प्रभाव",
    doshaRemedy: "गोकर्ण परिहार संकल्प",
    verifiedFooter: "बग्गोण पंचांग प्रमाणित ज्योतिष सल्ला • श्रीराम पंडित (+91 9972339362)",
    conclusionHeading: "॥ वैयक्तिक सारांश व शुभ मंगल आशीर्वाद ॥",
    familyReferralHeading: "कुटुंबातील सदस्यांसाठी स्वतंत्र सल्लामसलत लिंक",
    familyReferralBody:
      "शास्त्रोक्त नियम: प्रत्येक व्यक्तीची पत्रिका, लग्न आणि दशा-भुक्ती भिन्न असते. जोडीदार, मुले किंवा आई-वडिलांसाठी अचूक सल्ल्याकरिता QR स्कॅन करा किंवा श्रीराम पंडित यांना संपर्क साधा.",
    familyContactLine: "बग्गोण पंचांग • श्रीराम पंडित • कॉल / व्हॉट्सअॅप: +91 9972339362",
    qrScanBadge: "स्कॅन करा • बुक करा",
    qrBookingHeading: "तात्काळ बुकिंग व कुटुंब संदर्भ QR",
    qrBookingNote:
      "पुढील सल्लामसलत किंवा कुटुंबातील सदस्यांसाठी स्वतंत्र २०-मिनिटांची लिंक मिळवण्यासाठी हा QR कोड स्कॅन करा.",
    exploreHeading: "॥ बग्गोण पंचांगसोबत अधिक जाणून घ्या ॥",
    exploreSubheading: "आपल्या जन्मपत्रिकेनुसार संपूर्ण अहवाल, दैनिक पंचांग व श्री क्षेत्र गोकर्ण सेवा",
    exploreSampoornaTitle: "📜 २५-अध्याय संपूर्ण मास्टर अहवाल (₹249 अपग्रेड)",
    exploreSampoornaDesc: "संपूर्ण जन्मपत्रिका विवेचन, योग-दोष, दशा तक्ता आणि शास्त्रोक्त उपाय संहिता.",
    explorePanchangaTitle: "📅 ३०-दिवसीय वैयक्तिक पंचांग QR",
    explorePanchangaDesc: "दैनिक ताराबल, चंद्रबल आणि शुभ मुहूर्तांचे अलर्ट थेट मोबाईलवर मिळवा.",
    exploreSevaTitle: "🪔 गोकर्ण सेवा",
    exploreSevaDefaultDesc: "श्री क्षेत्र गोकर्ण महाबळेश्वर मंदिरात विशेष अर्चना, रुद्राभिषेक व कुटुंब कल्याण संकल्प.",
    generatedOnLabel: "तयार दिनांक",
    questionsCountLabel: "उत्तर दिलेले प्रश्न"
  }
};

const GENDER_VALUE_I18N: Record<
  ConsultationLanguage,
  Record<ConsultationGender, string>
> = {
  kn: { male: "ಪುರುಷ", female: "ಸ್ತ್ರೀ", other: "ಇತರೆ", unspecified: "ಸಾರ್ವತ್ರಿಕ" },
  en: { male: "Male", female: "Female", other: "Other", unspecified: "Not Specified" },
  hi: { male: "पुरुष", female: "महिला", other: "अन्य", unspecified: "निर्दिष्ट नहीं" },
  te: { male: "పురుషుడు", female: "స్త్రీ", other: "ఇతర", unspecified: "పేర్కొనలేదు" },
  ta: { male: "ஆண்", female: "பெண்", other: "மற்றவை", unspecified: "குறிப்பிடப்படவில்லை" },
  ml: { male: "പുരുഷൻ", female: "സ്ത്രീ", other: "മറ്റുള്ളവ", unspecified: "വ്യക്തമാക്കിയിട്ടില്ല" },
  mr: { male: "पुरुष", female: "स्त्री", other: "इतर", unspecified: "नमूद नाही" }
};

const AGE_UNIT_I18N: Record<ConsultationLanguage, (age: number) => string> = {
  kn: (age) => `${age} ವರ್ಷ`,
  en: (age) => `${age} Years`,
  hi: (age) => `${age} वर्ष`,
  te: (age) => `${age} సంవత్సరాలు`,
  ta: (age) => `${age} வயது`,
  ml: (age) => `${age} വയസ്സ്`,
  mr: (age) => `${age} वर्षे`
};

const DOMAIN_LABEL_I18N: Record<
  ExploredDomainKey,
  Record<ConsultationLanguage, string>
> = {
  CAREER: {
    kn: "ವೃತ್ತಿ & ಉದ್ಯೋಗ",
    en: "Career & Profession",
    hi: "करियर एवं आजीविका",
    te: "వృత్తి & ఉద్యోగం",
    ta: "தொழில் & பணி",
    ml: "തൊഴിൽ & കരിയർ",
    mr: "करिअर व नोकरी"
  },
  MARRIAGE: {
    kn: "ವಿವಾಹ & ದಾಂಪತ್ಯ",
    en: "Marriage & Harmony",
    hi: "विवाह एवं दांपत्य",
    te: "వివాహం & దాంపత్యం",
    ta: "திருமணம் & இல்லறம்",
    ml: "വിവാഹം & ദാമ്പത്യം",
    mr: "विवाह व सहजीवन"
  },
  FINANCE: {
    kn: "ಆರ್ಥಿಕತೆ & ಸಂಪತ್ತು",
    en: "Wealth & Finances",
    hi: "धन एवं आर्थिक स्थिरता",
    te: "ఆర్థికం & సంపద",
    ta: "பொருளாதாரம் & செல்வம்",
    ml: "ധനം & സാമ്പത്തികം",
    mr: "आर्थिक स्थैर्य व संपत्ती"
  },
  HEALTH: {
    kn: "ಆರೋಗ್ಯ & ಚೇತರಿಕೆ",
    en: "Health & Vitality",
    hi: "स्वास्थ्य एवं आरोग्य",
    te: "ఆరోగ్యం & శక్తి",
    ta: "உடல்நலம் & ஆரோக்கியம்",
    ml: "ആരോഗ്യം & ഊർജ്ജം",
    mr: "आरोग्य व स्वास्थ्य"
  },
  EDUCATION: {
    kn: "ವಿದ್ಯಾಭ್ಯಾಸ & ಪರೀಕ್ಷೆ",
    en: "Education & Focus",
    hi: "शिक्षा एवं एकाग्रता",
    te: "విద్య & ఏకాగ్రత",
    ta: "கல்வி & தேர்வுகள்",
    ml: "വിദ്യാഭ്യാസം & ശ്രദ്ധ",
    mr: "शिक्षण व एकाग्रता"
  },
  SANTHANA: {
    kn: "ಸಂತಾನ & ಕುಟುಂಬ",
    en: "Progeny & Family",
    hi: "संतान एवं परिवार",
    te: "సంతానం & కుటుంబం",
    ta: "குழந்தை & குடும்பம்",
    ml: "സന്താനം & കുടുംബം",
    mr: "संतान व कुटुंब"
  },
  PROPERTY: {
    kn: "ಮನೆ, ಭೂಮಿ & ಆಸ್ತಿ",
    en: "Home & Property",
    hi: "भवन एवं संपत्ति",
    te: "గృహం & ఆస్తి",
    ta: "வீடு & சொத்து",
    ml: "വീടും വസ്തുവും",
    mr: "घर व मालमत्ता"
  },
  ABROAD: {
    kn: "ವಿದೇಶ ಯೋಗ & ಪ್ರಯಾಣ",
    en: "Foreign & Travel",
    hi: "विदेश यात्रा एवं योग",
    te: "విదేశీ యోగం",
    ta: "வெளிநாடு & பயணம்",
    ml: "വിദേശ യോഗം",
    mr: "परदेश योग व प्रवास"
  },
  REMEDIES: {
    kn: "ದೋಷ ಪರಿಹಾರ & ರತ್ನ",
    en: "Remedies & Gemstones",
    hi: "परिहार एवं रत्न मार्गदर्शन",
    te: "పరిహారం & రత్నం",
    ta: "பரிகாரம் & ரத்தினம்",
    ml: "പരിഹാരവും രത്നവും",
    mr: "परिहार व रत्न मार्गदर्शन"
  }
};

function computeSafeAgeYears(dob?: string): number | null {
  if (!dob || typeof dob !== "string") return null;
  const match = dob.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const now = new Date();
  let age = now.getUTCFullYear() - y;
  const curM = now.getUTCMonth() + 1;
  const curD = now.getUTCDate();
  if (curM < m || (curM === m && curD < d)) {
    age -= 1;
  }
  return age >= 0 && age <= 125 ? age : null;
}

/**
 * Distinguishes rich primary astrological verdicts from welcome greetings and short
 * conversational follow-ups/clarifications (< ~2 sentences) so "Key Verdict" is reserved cleanly.
 */
export function isRichPrimaryVerdict(block: {
  questionIndex: number;
  questionMsg?: ConsultationChatMessage;
  answerMsg: ConsultationChatMessage;
}): boolean {
  if (block.questionIndex <= 0 || !block.questionMsg) return false;
  const msgId = String(block.answerMsg.id || "");
  if (msgId === "msg_welcome" || msgId.startsWith("welcome_") || msgId.startsWith("astro_err_")) {
    return false;
  }
  const intent = String(block.answerMsg.intent || "").toLowerCase();
  if (intent === "clarification" || intent === "greeting" || intent === "acknowledgement") {
    return false;
  }

  const text = (block.answerMsg.text || "").trim();
  if (text.length < 75) return false;

  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 15);
  if (paragraphs.length >= 2) return true;

  const sentenceChunks = text
    .split(/[.!?।॥\n]+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 8);
  return sentenceChunks.length >= 2;
}

function classifyExploredDomains(
  session: ConsultationSession,
  qaBlocks: QaBlockItem[]
): ExploredDomainKey[] {
  const found = new Set<ExploredDomainKey>();

  for (const r of session.rulingsLedger || []) {
    if (r.domain === "MARRIAGE") found.add("MARRIAGE");
    else if (r.domain === "CAREER_FINANCE" || r.domain === "BUSINESS_VS_JOB" || r.domain === "GOVERNMENT_JOB") found.add("CAREER");
    else if (r.domain === "DEBT_FINANCIAL_RELIEF") found.add("FINANCE");
    else if (r.domain === "HEALTH") found.add("HEALTH");
    else if (r.domain === "EDUCATION") found.add("EDUCATION");
    else if (r.domain === "SANTHANA") found.add("SANTHANA");
    else if (r.domain === "PROPERTY_ASSET") found.add("PROPERTY");
    else if (r.domain === "ABROAD_SETTLEMENT") found.add("ABROAD");
    else if (r.domain === "GEMSTONE_REMEDY") found.add("REMEDIES");
  }

  for (const b of qaBlocks) {
    if (b.questionIndex <= 0) continue;
    const text = `${b.questionMsg?.text || ""} ${b.answerMsg.intent || ""} ${b.answerMsg.doshaName || ""}`.toLowerCase();
    if (/career|job|promotion|business|work|office|ಉದ್ಯೋಗ|ವೃತ್ತಿ|ಕೆಲಸ|ವ್ಯಾಪಾರ|करियर|नौकरी|व्यवसाय|ఉద్యోగం|కెరీర్|தொழில்|வேலை|ജോലി|കരിയർ|करिअर|नोकरी/.test(text)) {
      found.add("CAREER");
    }
    if (/marri|vivah|spouse|partner|wedding|ವಿವಾಹ|ಮದುವೆ|ದಾಂಪತ್ಯ|विवाह|शादी|వివాహం|పెళ్లి|திருமணம்|விவாகம்|വിവാഹം|लग्न|वैवाहिक/.test(text)) {
      found.add("MARRIAGE");
    }
    if (/financ|money|wealth|debt|loan|invest|ಹಣ|ಆರ್ಥಿಕ|ಸಾಲ|ಹೂಡಿಕೆ|धन|कर्ज|आर्थिक|ఆర్థిక|అప్పు|பணம்|கடன்|സാമ്പത്തികം|കടം|पैसा|कर्ज/.test(text)) {
      found.add("FINANCE");
    }
    if (/health|sick|illness|stress|recovery|ಆರೋಗ್ಯ|ಒತ್ತಡ|स्वास्थ्य|सेहत|ఆరోగ్యం|உடல்நலம்|ஆரோக்கியம்|ആരോഗ്യം|आरोग्य/.test(text)) {
      found.add("HEALTH");
    }
    if (/educat|exam|study|college|ವಿದ್ಯಾ|ಪರೀಕ್ಷೆ|ಓದು|शिक्षा|परीक्षा|पढ़ाई|విద్య|చదువు|పరీక్ష|கல்வி|தேர்வு|പഠനം|പരീക്ഷ|शिक्षण|परीक्षा/.test(text)) {
      found.add("EDUCATION");
    }
    if (/child|santhana|progeny|baby|son|daughter|ಸಂತಾನ|ಮಕ್ಕಳು|ಶಿಶು|संतान|बच्च|సంతానం|పిల్ల|குழந்தை|സന്താനം|കുട്ടി|संतान|मुल/.test(text)) {
      found.add("SANTHANA");
    }
    if (/house|home|land|property|vastu|ಮನೆ|ಭೂಮಿ|ಆಸ್ತಿ|घर|जमीन|संपत्ति|ఇల్లు|ఆస్తి|భూమి|வீடு|சொத்து|വീട്|വസ്തു|घर|मालमत्ता/.test(text)) {
      found.add("PROPERTY");
    }
    if (/abroad|foreign|visa|travel|relocat|ವಿದೇಶ|ವೀಸಾ|ಪ್ರಯಾಣ|विदेश|वीज़ा|విదేశ|ప్రయాణం|வெளிநாடு|விசா|വിദേശ|परदेश|प्रवास/.test(text)) {
      found.add("ABROAD");
    }
    if (b.showDoshaCard || /gem|diamond|coral|remed|dosha|pooja|gokarna|ರತ್ನ|ವಜ್ರ|ದೋಷ|ಪೂಜೆ|ಗೋಕರ್ಣ|रत्न|दोष|पूजा|రత్న|దోషం|రத்தினம்|தோஷம்|രത്നം|ദോഷം|रत्न|दोष/.test(text)) {
      found.add("REMEDIES");
    }
  }

  return Array.from(found);
}

export function buildPersonalizedClosingTakeaway(params: {
  lang: ConsultationLanguage;
  devoteeName: string;
  lagna: string;
  moonRashi: string;
  runningDasha: string;
  exploredDomains: ExploredDomainKey[];
  surfacedDoshas: string[];
}): string {
  const { lang, devoteeName, lagna, moonRashi, runningDasha, exploredDomains, surfacedDoshas } = params;
  const topicsText = exploredDomains
    .map((d) => DOMAIN_LABEL_I18N[d]?.[lang] || DOMAIN_LABEL_I18N[d]?.en || d)
    .join(", ");
  const doshaText = surfacedDoshas.join(", ");
  const safeLagna = lagna || "—";
  const safeRashi = moonRashi || "—";
  const safeDasha = runningDasha || "";

  switch (lang) {
    case "kn": {
      const topicClause = topicsText
        ? `ಈ ಸಮಾಲೋಚನೆಯಲ್ಲಿ ನೀವು ಮುಖ್ಯವಾಗಿ ${topicsText} ವಿಷಯಗಳ ಕುರಿತು ಮಾರ್ಗದರ್ಶನ ಪಡೆದಿದ್ದೀರಿ.`
        : "ಈ ಸಮಾಲೋಚನೆಯಲ್ಲಿ ನಿಮ್ಮ ಜನ್ಮ ಪತ್ರಿಕೆಯ ಮೂಲ ಗ್ರಹಬಲ ಮತ್ತು ದಿಕ್ಕುಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ.";
      const dashaClause = safeDasha ? ` ಪ್ರಸ್ತುತ ನಡೆಯುತ್ತಿರುವ ${safeDasha} ಅವಧಿಯು` : " ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಗ್ರಹ ದಶೆಯು";
      const doshaClause = doshaText
        ? ` ಗುರುತಿಸಲಾದ ${doshaText} ದೋಷ ಶಮನಕ್ಕಾಗಿ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಶಾಂತಿ ಸಂಕಲ್ಪವನ್ನು ನೆರವೇರಿಸಿರಿ (+91 9972339362).`
        : " ಶ್ರದ್ಧೆ, ಸತ್ಕರ್ಮ ಮತ್ತು ಶಾಂತ ಚಿತ್ತದಿಂದ ಮುನ್ನಡೆದರೆ ಸಕಲ ಶುಭ ಫಲಗಳು ಲಭಿಸಲಿವೆ.";
      return `ಆತ್ಮೀಯ ${devoteeName} ಅವರೇ, ನಿಮ್ಮ ${safeLagna} ಲಗ್ನ ಹಾಗೂ ${safeRashi} ಚಂದ್ರ ರಾಶಿಯ ಜಾತಕ ಆಧಾರದ ಮೇಲೆ ${topicClause}${dashaClause} ನಿಮಗೆ ಶಿಸ್ತು ಮತ್ತು ಸ್ಪಷ್ಟ ನಿರ್ಧಾರದ ದಾರಿಯನ್ನು ತೋರಿಸುತ್ತಿದೆ.${doshaClause}`;
    }
    case "hi": {
      const topicClause = topicsText
        ? `इस परामर्श में आपने विशेष रूप से ${topicsText} से जुड़े प्रश्नों पर शास्त्रोक्त मार्गदर्शन प्राप्त किया है।`
        : "इस परामर्श में आपकी जन्म कुंडली की मूल ग्रह-स्थिति और दिशा का विश्लेषण किया गया है।";
      const dashaClause = safeDasha ? ` वर्तमान ${safeDasha} कालखंड` : " वर्तमान ग्रह दशा";
      const doshaClause = doshaText
        ? ` चिन्हित ${doshaText} की शांति हेतु श्री क्षेत्र गोकर्ण में शास्त्रोक्त परिहार संकल्प कराना मंगलकारी रहेगा (+91 9972339362)।`
        : " धैर्य, सद्कर्म और आत्मविश्वास के साथ आगे बढ़ने पर श्री महाबलेश्वर की असीम कृपा प्राप्त होगी।";
      return `आदरणीय ${devoteeName} जी, आपकी ${safeLagna} लग्न एवं ${safeRashi} चंद्र राशि की कुंडली के अनुसार ${topicClause}${dashaClause} जीवन में स्थिरता और स्पष्ट प्रगति का संकेत दे रहा है।${doshaClause}`;
    }
    case "te": {
      const topicClause = topicsText
        ? `ఈ సంప్రదింపులో మీరు ప్రధానంగా ${topicsText} అంశాలపై శాస్త్రోక్త మార్గదర్శనం పొందారు.`
        : "ఈ సంప్రదింపులో మీ జన్మ పత్రికలోని గ్రహ బలాలు పరిశీలించబడ్డాయి.";
      const dashaClause = safeDasha ? ` ప్రస్తుతం నడుస్తున్న ${safeDasha} కాలం` : " ప్రస్తుత గ్రహ దశ";
      const doshaClause = doshaText
        ? ` గుర్తించిన ${doshaText} శాంతి కోసం శ్రీ క్షేత్ర గోకర్ణంలో పరిహార సంకల్పం నిర్వహించుకోవడం శుభకరం (+91 9972339362).`
        : " సహనం, సత్కర్మ మరియు దైవభక్తితో ముందుకు సాగితే సమస్త శుభాలు చేకూరుతాయి.";
      return `ఆత్మీయ ${devoteeName} గారూ, మీ ${safeLagna} లగ్నం మరియు ${safeRashi} చంద్ర రాశి ప్రకారం ${topicClause}${dashaClause} మీకు స్పష్టమైన ప్రగతి మార్గాన్ని చూపుతోంది.${doshaClause}`;
    }
    case "ta": {
      const topicClause = topicsText
        ? `இந்த ஆலோசனையில் நீங்கள் முக்கியமாக ${topicsText} குறித்த ஜோதிட வழிகாட்டலைப் பெற்றுள்ளீர்கள்.`
        : "இந்த ஆலோசனையில் உங்கள் ஜாதகத்தின் அடிப்படை கிரக நிலைகள் ஆராயப்பட்டுள்ளன.";
      const dashaClause = safeDasha ? ` தற்போது நடைபெறும் ${safeDasha} காலம்` : " நடப்பு தசா காலம்";
      const doshaClause = doshaText
        ? ` கண்டறியப்பட்ட ${doshaText} நிவர்த்திக்காக ஸ்ரீ க்ஷேத்ர கோகர்ணத்தில் சாந்தி சங்கல்பம் செய்வது மிகுந்த நலம் தரும் (+91 9972339362).`
        : " நம்பிக்கையுடனும் தர்மத்துடனும் செயல்பட மகாபலேஸ்வரரின் பரிபூரண அருள் துணை நிற்கும்.";
      return `அன்புள்ள ${devoteeName} அவர்களே, உங்கள் ${safeLagna} லக்னம் மற்றும் ${safeRashi} சந்திர ராசியின் அடிப்படையில் ${topicClause}${dashaClause} தெளிவான வளர்ச்சியையும் அமைதியையும் நோக்கி வழிநடத்துகிறது.${doshaClause}`;
    }
    case "ml": {
      const topicClause = topicsText
        ? `ഈ കൺസൾട്ടേഷനിൽ നിങ്ങൾ പ്രധാനമായും ${topicsText} എന്നീ വിഷയങ്ങളിലാണ് മാർഗ്ഗനിർദ്ദേശം തേടിയത്.`
        : "ഈ കൺസൾട്ടേഷനിൽ നിങ്ങളുടെ ജാതകത്തിലെ പ്രധാന ഗ്രഹനിലയാണ് പരിശോധിച്ചത്.";
      const dashaClause = safeDasha ? ` നിലവിലെ ${safeDasha} കാലയളവ്` : " നിലവിലെ ദശാകാലം";
      const doshaClause = doshaText
        ? ` കണ്ടെത്തിയ ${doshaText} പരിഹാരത്തിനായി ശ്രീ ക്ഷേത്ര ഗോകർണ്ണത്തിൽ ശാന്തി സങ്കല്പം നടത്തുന്നത് ഉത്തമമാണ് (+91 9972339362).`
        : " സത്യസന്ധതയോടും ധൈര്യത്തോടും മുന്നോട്ട് പോകുമ്പോൾ മഹാബലേശ്വരന്റെ അനുഗ്രഹം ലഭിക്കും.";
      return `പ്രിയപ്പെട്ട ${devoteeName}, നിങ്ങളുടെ ${safeLagna} ലഗ്നവും ${safeRashi} ചന്ദ്ര രാശിയും അടിസ്ഥാനമാക്കി ${topicClause}${dashaClause} ജീവിതത്തിൽ വ്യക്തമായ പുരോഗതി നൽകുന്നു.${doshaClause}`;
    }
    case "mr": {
      const topicClause = topicsText
        ? `या सल्लामसलतीत आपण प्रामुख्याने ${topicsText} या विषयांवर शास्त्रोक्त मार्गदर्शन घेतले आहे.`
        : "या सल्लामसलतीत आपल्या जन्मपत्रिकेतील मूळ ग्रहस्थितीचा आढावा घेतला गेला आहे.";
      const dashaClause = safeDasha ? ` सध्याचा ${safeDasha} हा कालावधी` : " सध्याची ग्रह दशा";
      const doshaClause = doshaText
        ? ` निदर्शनास आलेल्या ${doshaText} निवारणासाठी श्री क्षेत्र गोकर्ण येथे शांती संकल्प करणे फलदायी ठरेल (+91 9972339362).`
        : " धैर्य, सत्कर्म आणि श्रद्धेने वाटचाल केल्यास महाबळेश्वराची कृपा सदैव सोबत राहील.";
      return `आदरणीय ${devoteeName} जी, आपल्या ${safeLagna} लग्न व ${safeRashi} चंद्र राशीनुसार ${topicClause}${dashaClause} आपल्याला योग्य दिशेने स्थैर्य व प्रगती देत आहे.${doshaClause}`;
    }
    case "en":
    default: {
      const topicClause = topicsText
        ? `In this consultation, you explored ${topicsText}.`
        : "This consultation established your natal chart baseline and planetary balance.";
      const dashaClause = safeDasha
        ? ` Under your active ${safeDasha} cycle, steady alignment and timely action bring measurable clarity.`
        : " Aligning effort with your active Dasha cycle brings steady clarity.";
      const doshaClause = doshaText
        ? ` For the surfaced ${doshaText} guidance, consider a dedicated Gokarna Parihara Sankalpa with Sri Shreeram Pandit (+91 9972339362).`
        : " Walk forward with calm focus, dharma, and the blessings of Lord Mahabaleshwara of Sri Kshetra Gokarna.";
      return `Dear ${devoteeName}, anchored in your ${safeLagna} Lagna and ${safeRashi} Moon Rashi: ${topicClause}${dashaClause}${doshaClause}`;
    }
  }
}

function buildSynchronousQrSvgDataUrl(payload: string): string {
  try {
    const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const margin = 3;
    const total = size + margin * 2;
    const rects: string[] = [];

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (data[y * size + x]) {
          rects.push(`<rect x="${x + margin}" y="${y + margin}" width="1" height="1" fill="#1C1917"/>`);
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="200" height="200" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFFFF"/>${rects.join("")}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  } catch {
    return "";
  }
}

function getFontFamily(lang: ConsultationLanguage): string {
  switch (lang) {
    case "kn":
      return "'Noto Serif Kannada', 'Noto Sans Kannada', serif";
    case "hi":
    case "mr":
      return "'Noto Sans Devanagari', 'Noto Serif', serif";
    case "te":
      return "'Noto Sans Telugu', serif";
    case "ta":
      return "'Noto Sans Tamil', serif";
    case "ml":
      return "'Noto Sans Malayalam', serif";
    default:
      return "'Outfit', 'Playfair Display', Georgia, serif";
  }
}

export const ConsultationSessionPdfTemplate = forwardRef<
  HTMLDivElement,
  ConsultationSessionPdfProps
>(({ session, panchangaProfile, messages }, ref) => {
  const lang = (session.language || "kn") as ConsultationLanguage;
  const copy = PDF_I18N[lang] || PDF_I18N.kn;
  const fontFamily = getFontFamily(lang);

  // 1. Filter out astro_err_* error messages cleanly before pairing Q&A blocks
  const cleanMessages = messages.filter(
    (m) => !String(m.id || "").startsWith("astro_err_")
  );

  // Pair each user question with its astrologer answer (keep standalone opening greeting if present)
  const qaBlocks: QaBlockItem[] = [];
  const seenDoshas = new Set<string>();
  const surfacedDoshaNames: string[] = [];
  let qCounter = 0;

  for (let i = 0; i < cleanMessages.length; i++) {
    const msg = cleanMessages[i];
    if (msg.sender === "astrologer") {
      const prev = i > 0 ? cleanMessages[i - 1] : undefined;
      const isWelcomeMsg =
        msg.id === "msg_welcome" || String(msg.id || "").startsWith("welcome_");
      const isReplyToUser = !isWelcomeMsg && Boolean(prev && prev.sender === "user");
      if (isReplyToUser) {
        qCounter += 1;
      }

      const doshaKey = msg.activeDoshaCard
        ? `${msg.activeDoshaCard.doshaId || msg.activeDoshaCard.doshaName}`
        : msg.doshaName || "";
      const doshaDisplayName = msg.activeDoshaCard?.doshaName || msg.doshaName || "";
      if (doshaDisplayName && !surfacedDoshaNames.includes(doshaDisplayName)) {
        surfacedDoshaNames.push(doshaDisplayName);
      }

      const showDoshaCard = Boolean(
        (msg.activeDoshaCard || msg.hasDosha) &&
          doshaKey &&
          !seenDoshas.has(doshaKey)
      );
      if (showDoshaCard && doshaKey) {
        seenDoshas.add(doshaKey);
      }

      const questionIndex = isReplyToUser ? qCounter : 0;
      const questionMsg = isReplyToUser ? prev : undefined;
      qaBlocks.push({
        questionIndex,
        questionMsg,
        answerMsg: msg,
        showDoshaCard,
        isRichVerdict: isRichPrimaryVerdict({
          questionIndex,
          questionMsg,
          answerMsg: msg
        })
      });
    }
  }

  const pdfDateLocaleMap: Record<ConsultationLanguage, string> = {
    kn: "kn-IN",
    en: "en-IN",
    hi: "hi-IN",
    te: "te-IN",
    ta: "ta-IN",
    ml: "ml-IN",
    mr: "mr-IN"
  };
  const todayDisplay = new Date().toLocaleDateString(pdfDateLocaleMap[lang] || "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const displayName = panchangaProfile?.devoteeName || session.name;
  const displayDob = panchangaProfile?.dobFormatted || session.dob;
  const displayTob = panchangaProfile?.tobFormatted || session.tob || "12:00";

  const normalizedGender = normalizeConsultationGender(
    session.gender || panchangaProfile?.gender
  );
  const genderDisplay =
    (GENDER_VALUE_I18N[lang] || GENDER_VALUE_I18N.kn)[normalizedGender];

  const ageYears = computeSafeAgeYears(session.dob);
  const ageDisplay =
    ageYears !== null
      ? (AGE_UNIT_I18N[lang] || AGE_UNIT_I18N.kn)(ageYears)
      : "—";

  const lagnaDisplay =
    panchangaProfile?.lagna || session.kundliSnapshot?.lagnaRashi || "";
  const rashiDisplay =
    panchangaProfile?.rashi ||
    panchangaProfile?.moonRashi ||
    session.kundliSnapshot?.moonRashi ||
    "";
  const dashaDisplay =
    panchangaProfile?.runningDasha ||
    panchangaProfile?.currentDasha ||
    session.kundliSnapshot?.currentDasha ||
    "";

  const exploredDomains = classifyExploredDomains(session, qaBlocks);
  const personalizedConclusion = buildPersonalizedClosingTakeaway({
    lang,
    devoteeName: displayName,
    lagna: lagnaDisplay,
    moonRashi: rashiDisplay,
    runningDasha: dashaDisplay,
    exploredDomains,
    surfacedDoshas: surfacedDoshaNames
  });

  // Contextualize Gokarna Seva description if a Dosha was surfaced
  const contextualSevaDesc = (() => {
    if (surfacedDoshaNames.length === 0) return copy.exploreSevaDefaultDesc;
    const dNames = surfacedDoshaNames.join(", ");
    switch (lang) {
      case "kn":
        return `${dNames} ಶಮನಕ್ಕಾಗಿ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದಲ್ಲಿ ವಿಶೇಷ ಶಾಂತಿ ಪೂಜೆ & ಪರಿಹಾರ ಸಂಕಲ್ಪ (+91 9972339362).`;
      case "hi":
        return `${dNames} की शांति हेतु श्री क्षेत्र गोकर्ण में विशेष परिहार पूजा एवं संकल्प (+91 9972339362)।`;
      case "te":
        return `${dNames} శాంతి కోసం శ్రీ క్షేత్ర గోకర్ణంలో ప్రత్యేక పరిహార పూజ & సంకల్పం (+91 9972339362).`;
      case "ta":
        return `${dNames} நிவர்த்திக்காக ஸ்ரீ க்ஷேத்ர கோகர்ணத்தில் சிறப்பு பரிகார பூஜை & சங்கல்பம் (+91 9972339362).`;
      case "ml":
        return `${dNames} പരിഹാരത്തിനായി ശ്രീ ക്ഷേത്ര ഗോകർണ്ണത്തിൽ പ്രത്യേക ശാന്തി പൂജ & സങ്കല്പം (+91 9972339362).`;
      case "mr":
        return `${dNames} शांतीसाठी श्री क्षेत्र गोकर्ण येथे विशेष परिहार पूजा व संकल्प (+91 9972339362).`;
      case "en":
      default:
        return `Targeted Gokarna Parihara & Shanti Sankalpa for ${dNames} at Sri Kshetra Gokarna (+91 9972339362).`;
    }
  })();

  // Scannable ASCII-only booking/referral QR Code (errorCorrectionLevel: "M", crisp contrast, white quiet zone)
  const qrPayloadUrl = `https://baggonapanchanga.com/antaranga?mode=consult&ref=pdf_share&lang=${lang}`;
  const syncQrSvg = useMemo(() => buildSynchronousQrSvgDataUrl(qrPayloadUrl), [qrPayloadUrl]);
  const [qrImageSrc, setQrImageSrc] = useState<string>(syncQrSvg);

  useEffect(() => {
    setQrImageSrc(syncQrSvg);
    let isMounted = true;
    const generatePngQr = async () => {
      try {
        const dataUrl = await QRCode.toDataURL(qrPayloadUrl, {
          errorCorrectionLevel: "M",
          margin: 3,
          width: 220,
          color: { dark: "#1C1917", light: "#FFFFFF" }
        });
        if (isMounted && dataUrl) {
          setQrImageSrc(dataUrl);
        }
      } catch {
        try {
          const fallbackUrl = "https://baggonapanchanga.com/antaranga?mode=consult&ref=pdf_share";
          const fallbackPng = await QRCode.toDataURL(fallbackUrl, {
            errorCorrectionLevel: "M",
            margin: 3,
            width: 220,
            color: { dark: "#1C1917", light: "#FFFFFF" }
          });
          if (isMounted && fallbackPng) {
            setQrImageSrc(fallbackPng);
          }
        } catch {
          // Retain synchronous SVG QR fallback
        }
      }
    };
    void generatePngQr();
    return () => {
      isMounted = false;
    };
  }, [qrPayloadUrl, syncQrSvg]);

  const patrikaItems = panchangaProfile
    ? [
        { label: copy.vaaraLabel, value: panchangaProfile.vaaraWithLord || panchangaProfile.vaara },
        { label: copy.horaLabel, value: panchangaProfile.janmaHora },
        { label: copy.tithiLabel, value: panchangaProfile.tithi },
        { label: copy.nakshatraLabel, value: panchangaProfile.nakshatra },
        { label: copy.rashiLabel, value: panchangaProfile.rashi },
        { label: copy.lagnaLabel, value: panchangaProfile.lagna },
        { label: copy.yogaLabel, value: panchangaProfile.yoga },
        { label: copy.karanaLabel, value: panchangaProfile.karana }
      ]
    : [];

  return (
    <div
      id="consultation-session-pdf-container"
      ref={ref}
      style={{
        width: "900px",
        backgroundColor: "#FFF7ED",
        color: "#271206",
        fontFamily,
        letterSpacing: "normal",
        boxSizing: "border-box"
      }}
    >
      {/* ========================================================================= */}
      {/* SECTION 1: ROYAL BAGGONA PANCHANGA MASTHEAD + BIRTH PANCHANGA PATRIKA     */}
      {/* ========================================================================= */}
      <div
        className="pdf-section"
        data-section="consultation-cover-patrika"
        style={{
          padding: "28px 44px 18px 44px",
          backgroundColor: "#FFF7ED",
          boxSizing: "border-box"
        }}
      >
        {/* Top Sacred Invocation Strip */}
        <div
          style={{
            textAlign: "center",
            fontSize: "13px",
            fontWeight: 700,
            color: "#9A3412",
            borderBottom: "1px solid rgba(180, 83, 9, 0.25)",
            paddingBottom: "8px",
            marginBottom: "14px",
            letterSpacing: "normal"
          }}
        >
          {copy.invocation}
        </div>

        {/* Hero Baggona Panchanga Brand Card */}
        <div
          style={{
            background: "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 55%, #FFEDD5 100%)",
            border: "2px solid #B45309",
            borderRadius: "14px",
            padding: "18px 24px",
            textAlign: "center",
            marginBottom: "18px",
            position: "relative"
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "4px 16px",
              borderRadius: "9999px",
              backgroundColor: "#78350F",
              color: "#FEF3C7",
              fontSize: "12px",
              fontWeight: 800,
              marginBottom: "10px",
              letterSpacing: "normal"
            }}
          >
            <span>🕉️</span>
            <span>{copy.brandEnSub}</span>
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: 900,
              color: "#451A03",
              lineHeight: 1.25,
              marginBottom: "6px",
              letterSpacing: "normal"
            }}
          >
            {copy.brandNative}
          </div>

          <h1
            style={{
              fontSize: "20px",
              fontWeight: 800,
              color: "#78350F",
              margin: "0 0 4px 0",
              lineHeight: 1.35,
              letterSpacing: "normal"
            }}
          >
            {copy.reportTitle}
          </h1>

          <p
            style={{
              fontSize: "13.5px",
              color: "#92400E",
              margin: "0 0 10px 0",
              lineHeight: 1.45,
              letterSpacing: "normal"
            }}
          >
            {copy.reportSubtitle}
          </p>

          <div
            style={{
              borderTop: "1px dashed rgba(180, 83, 9, 0.35)",
              paddingTop: "8px",
              fontSize: "12.5px",
              fontWeight: 700,
              color: "#78350F",
              letterSpacing: "normal"
            }}
          >
            {copy.priestSealLine}
          </div>
        </div>

        {/* Clean Open Parchment Card: Devotee Identity (with Gender & Age) & 6-Anga Birth Panchanga */}
        <div
          style={{
            backgroundColor: "#FFFDF9",
            border: "1.5px solid rgba(180, 83, 9, 0.35)",
            borderRadius: "12px",
            padding: "16px 20px",
            position: "relative"
          }}
        >
          {/* 4 Corner Parchment Ornaments */}
          <span style={{ position: "absolute", top: "6px", left: "10px", color: "#B45309", opacity: 0.45, fontSize: "12px" }}>❖</span>
          <span style={{ position: "absolute", top: "6px", right: "10px", color: "#B45309", opacity: 0.45, fontSize: "12px" }}>❖</span>
          <span style={{ position: "absolute", bottom: "6px", left: "10px", color: "#B45309", opacity: 0.45, fontSize: "12px" }}>❖</span>
          <span style={{ position: "absolute", bottom: "6px", right: "10px", color: "#B45309", opacity: 0.45, fontSize: "12px" }}>❖</span>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(180, 83, 9, 0.22)",
              paddingBottom: "8px",
              marginBottom: "12px"
            }}
          >
            <div style={{ fontSize: "16px", fontWeight: 800, color: "#451A03", letterSpacing: "normal" }}>
              📜 {copy.patrikaHeading}
            </div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>
              {copy.questionsCountLabel}: {qCounter} • {copy.generatedOnLabel}: {todayDisplay}
            </div>
          </div>

          {/* Natal Identity 3-Column x 2-Row CSS Grid (ZERO tables) */}
          <div
            data-testid="pdf-identity-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "10px",
              marginBottom: "12px"
            }}
          >
            <div style={{ backgroundColor: "#FEF3C7", borderRadius: "8px", padding: "8px 10px", border: "1px solid rgba(217, 119, 6, 0.3)" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{copy.nameLabel}</div>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#451A03", marginTop: "2px", wordBreak: "break-word", letterSpacing: "normal" }}>{displayName}</div>
            </div>
            <div style={{ backgroundColor: "#FEF3C7", borderRadius: "8px", padding: "8px 10px", border: "1px solid rgba(217, 119, 6, 0.3)" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{copy.dobLabel}</div>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#451A03", marginTop: "2px", letterSpacing: "normal" }}>{displayDob}</div>
            </div>
            <div style={{ backgroundColor: "#FEF3C7", borderRadius: "8px", padding: "8px 10px", border: "1px solid rgba(217, 119, 6, 0.3)" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{copy.tobLabel}</div>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#451A03", marginTop: "2px", letterSpacing: "normal" }}>{displayTob}</div>
            </div>
            <div style={{ backgroundColor: "#FEF3C7", borderRadius: "8px", padding: "8px 10px", border: "1px solid rgba(217, 119, 6, 0.3)" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{copy.placeLabel}</div>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#451A03", marginTop: "2px", wordBreak: "break-word", letterSpacing: "normal" }}>{session.place}</div>
            </div>
            <div style={{ backgroundColor: "#FEF3C7", borderRadius: "8px", padding: "8px 10px", border: "1px solid rgba(217, 119, 6, 0.3)" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{copy.genderLabel}</div>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#451A03", marginTop: "2px", letterSpacing: "normal" }}>{genderDisplay}</div>
            </div>
            <div style={{ backgroundColor: "#FEF3C7", borderRadius: "8px", padding: "8px 10px", border: "1px solid rgba(217, 119, 6, 0.3)" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{copy.ageLabel}</div>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#451A03", marginTop: "2px", letterSpacing: "normal" }}>{ageDisplay}</div>
            </div>
          </div>

          {/* 8 Sacred Panchanga Limbs CSS Grid */}
          {patrikaItems.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                gap: "8px",
                marginBottom: "10px"
              }}
            >
              {patrikaItems.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "#FFFBEB",
                    border: "1px solid rgba(180, 83, 9, 0.22)",
                    borderRadius: "8px",
                    padding: "7px 10px"
                  }}
                >
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400E", letterSpacing: "normal" }}>{item.label}</div>
                  <div style={{ fontSize: "13px", fontWeight: 800, color: "#271206", marginTop: "2px", wordBreak: "break-word", letterSpacing: "normal" }}>{item.value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Running Vimshottari Dasha Banner */}
          {dashaDisplay && (
            <div
              style={{
                background: "linear-gradient(to right, #FEF3C7, #FFEDD5, #FEF3C7)",
                border: "1px solid rgba(180, 83, 9, 0.35)",
                borderRadius: "8px",
                padding: "8px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px"
              }}
            >
              <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#78350F", letterSpacing: "normal" }}>
                🪐 {copy.dashaLabel}:
              </span>
              <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#451A03", letterSpacing: "normal" }}>
                {dashaDisplay}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2..N: CLEAN DEVOTEE Q&A BLOCKS (EACH WITH BAGGONA BRAND FOLIO)   */}
      {/* ========================================================================= */}
      {qaBlocks.map((block, idx) => {
        const paragraphs = block.answerMsg.text
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);

        return (
          <div
            key={block.answerMsg.id || idx}
            className="pdf-section"
            data-section={`consultation-qa-${idx + 1}`}
            style={{
              padding: "12px 44px 14px 44px",
              backgroundColor: "#FFF7ED",
              boxSizing: "border-box"
            }}
          >
            {/* Running Baggona Panchanga Folio Strip on every Q&A block */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid rgba(180, 83, 9, 0.25)",
                paddingBottom: "5px",
                marginBottom: "10px",
                fontSize: "11.5px",
                fontWeight: 700,
                color: "#92400E",
                letterSpacing: "normal"
              }}
            >
              <span>{copy.runningFolio}</span>
              <span>
                {block.questionIndex > 0
                  ? `${copy.questionWord} #${block.questionIndex}`
                  : copy.oracleAnswerHeading}
              </span>
            </div>

            {/* Devotee Question Strip (or Opening Blessing header for initial welcome) */}
            <div
              style={{
                background: "linear-gradient(to right, rgba(254, 243, 199, 0.95), rgba(255, 247, 237, 0.9))",
                border: "1px solid rgba(217, 119, 6, 0.45)",
                borderLeft: "5px solid #B45309",
                borderRadius: "10px",
                padding: "10px 14px",
                marginBottom: "10px"
              }}
            >
              {block.questionMsg ? (
                <div style={{ fontSize: "15px", fontWeight: 700, color: "#451A03", lineHeight: 1.5, letterSpacing: "normal" }}>
                  <span style={{ color: "#9A3412", marginRight: "6px" }}>
                    ❖ {copy.questionWord} #{block.questionIndex}:
                  </span>
                  {block.questionMsg.text}
                </div>
              ) : (
                <div style={{ fontSize: "14.5px", fontWeight: 800, color: "#78350F", letterSpacing: "normal" }}>
                  🪔 {copy.openingBlessingLabel}
                </div>
              )}
            </div>

            {/* Master Astrologer Answer Card */}
            <div
              style={{
                backgroundColor: "#FFFDF9",
                border: "1.5px solid rgba(180, 83, 9, 0.28)",
                borderRadius: "12px",
                padding: "16px 20px",
                position: "relative"
              }}
            >
              <span style={{ position: "absolute", top: "6px", left: "10px", color: "#B45309", opacity: 0.4, fontSize: "11px" }}>❖</span>
              <span style={{ position: "absolute", top: "6px", right: "10px", color: "#B45309", opacity: 0.4, fontSize: "11px" }}>❖</span>
              <span style={{ position: "absolute", bottom: "6px", left: "10px", color: "#B45309", opacity: 0.4, fontSize: "11px" }}>❖</span>
              <span style={{ position: "absolute", bottom: "6px", right: "10px", color: "#B45309", opacity: 0.4, fontSize: "11px" }}>❖</span>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                  borderBottom: "1px dashed rgba(180, 83, 9, 0.2)",
                  paddingBottom: "6px"
                }}
              >
                <span style={{ fontSize: "13px", fontWeight: 800, color: "#78350F", letterSpacing: "normal" }}>
                  ✨ {copy.oracleAnswerHeading}
                </span>
                {block.isRichVerdict && (
                  <span
                    data-testid="pdf-key-verdict-pill"
                    style={{
                      fontSize: "11px",
                      fontWeight: 800,
                      color: "#78350F",
                      backgroundColor: "#FEF3C7",
                      border: "1px solid rgba(180, 83, 9, 0.3)",
                      borderRadius: "9999px",
                      padding: "2px 10px",
                      letterSpacing: "normal"
                    }}
                  >
                    {copy.keyVerdictPill}
                  </span>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {paragraphs.map((para, pIdx) => {
                  const highlightFirstPara = pIdx === 0 && block.isRichVerdict;
                  return (
                    <p
                      key={pIdx}
                      style={{
                        margin: 0,
                        whiteSpace: "pre-line",
                        fontSize: highlightFirstPara ? "15.5px" : "15px",
                        lineHeight: 1.72,
                        color: "#271206",
                        fontWeight: highlightFirstPara ? 600 : 400,
                        backgroundColor: highlightFirstPara ? "#FFFBEB" : "transparent",
                        borderLeft: highlightFirstPara ? "3px solid #D97706" : "none",
                        padding: highlightFirstPara ? "8px 12px" : "0",
                        borderRadius: highlightFirstPara ? "6px" : "0",
                        letterSpacing: "normal",
                        wordBreak: "break-word"
                      }}
                    >
                      {para}
                    </p>
                  );
                })}
              </div>

              {/* Dosha & Parihara Block when applicable */}
              {block.showDoshaCard && (
                <div
                  style={{
                    marginTop: "12px",
                    backgroundColor: "#FEF3C7",
                    border: "1.5px solid #D97706",
                    borderRadius: "10px",
                    padding: "10px 14px"
                  }}
                >
                  <div style={{ fontSize: "13px", fontWeight: 800, color: "#78350F", marginBottom: "6px", letterSpacing: "normal" }}>
                    🪐 {copy.doshaBoxHeading}
                  </div>
                  {block.answerMsg.activeDoshaCard ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", lineHeight: 1.55, color: "#451A03", letterSpacing: "normal" }}>
                      <div><strong>{copy.doshaAffliction}:</strong> {block.answerMsg.activeDoshaCard.doshaName}</div>
                      <div><strong>{copy.doshaCause}:</strong> {block.answerMsg.activeDoshaCard.technicalWhy}</div>
                      <div><strong>{copy.doshaImpact}:</strong> {block.answerMsg.activeDoshaCard.currentLifeProblems}</div>
                      <div><strong>{copy.doshaRemedy}:</strong> {block.answerMsg.activeDoshaCard.recommendedPooja}</div>
                    </div>
                  ) : (
                    <div style={{ fontSize: "13px", lineHeight: 1.55, color: "#451A03", letterSpacing: "normal" }}>
                      <strong>{block.answerMsg.doshaName}:</strong> {block.answerMsg.doshaParihara || copy.verifiedFooter}
                    </div>
                  )}
                </div>
              )}

              {/* Subtle Verified Brand Stamp per answer */}
              <div
                style={{
                  marginTop: "12px",
                  paddingTop: "6px",
                  borderTop: "1px solid rgba(180, 83, 9, 0.16)",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#92400E",
                  textAlign: "right",
                  letterSpacing: "normal"
                }}
              >
                {copy.verifiedFooter}
              </div>
            </div>
          </div>
        );
      })}

      {/* ========================================================================= */}
      {/* FINAL SECTION: PERSONALIZED TAKEAWAY, BOOKING QR & EXPLORE MORE STRIP     */}
      {/* ========================================================================= */}
      <div
        className="pdf-section"
        data-section="consultation-benediction-referral"
        style={{
          padding: "14px 44px 28px 44px",
          backgroundColor: "#FFF7ED",
          boxSizing: "border-box"
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 60%, #FFEDD5 100%)",
            border: "2px solid #B45309",
            borderRadius: "14px",
            padding: "18px 22px",
            display: "flex",
            flexDirection: "column",
            gap: "14px"
          }}
        >
          {/* Personalized Closing Takeaway Card */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "17px", fontWeight: 900, color: "#78350F", marginBottom: "8px", letterSpacing: "normal" }}>
              🪔 {copy.conclusionHeading}
            </div>
            <p
              data-testid="pdf-personalized-conclusion"
              style={{
                fontSize: "14px",
                lineHeight: 1.68,
                color: "#271206",
                margin: 0,
                backgroundColor: "#FFFDF9",
                border: "1px solid rgba(180, 83, 9, 0.28)",
                borderRadius: "10px",
                padding: "12px 16px",
                textAlign: "left",
                letterSpacing: "normal"
              }}
            >
              {personalizedConclusion}
            </p>
          </div>

          {/* Family Referral + Scannable Booking QR Card */}
          <div
            style={{
              backgroundColor: "#FFFDF9",
              border: "1.5px dashed #B45309",
              borderRadius: "12px",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px"
            }}
          >
            <div style={{ flex: 1, textAlign: "left" }}>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "#78350F", marginBottom: "4px", letterSpacing: "normal" }}>
                🎁 {copy.familyReferralHeading}
              </div>
              <p style={{ fontSize: "12.5px", lineHeight: 1.55, color: "#451A03", margin: "0 0 8px 0", letterSpacing: "normal" }}>
                {copy.familyReferralBody}
              </p>
              <div style={{ fontSize: "12.5px", fontWeight: 800, color: "#9A3412", marginBottom: "4px", letterSpacing: "normal" }}>
                📲 {copy.qrBookingHeading}
              </div>
              <div style={{ fontSize: "12px", lineHeight: 1.45, color: "#57534E", marginBottom: "6px", letterSpacing: "normal" }}>
                {copy.qrBookingNote}
              </div>
              <div style={{ fontSize: "12.5px", fontWeight: 800, color: "#9A3412", letterSpacing: "normal" }}>
                📞 {copy.familyContactLine}
              </div>
            </div>

            {/* Scannable High-Contrast QR Code with Crisp White Quiet Zone */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                border: "1.5px solid #B45309",
                borderRadius: "10px",
                padding: "8px",
                textAlign: "center",
                flexShrink: 0,
                width: "132px"
              }}
            >
              {qrImageSrc && (
                <img
                  src={qrImageSrc}
                  alt="Baggona Consultation Booking QR Code"
                  data-qr-payload={qrPayloadUrl}
                  style={{
                    width: "112px",
                    height: "112px",
                    display: "block",
                    margin: "0 auto",
                    backgroundColor: "#FFFFFF"
                  }}
                />
              )}
              <div
                style={{
                  marginTop: "5px",
                  fontSize: "10px",
                  fontWeight: 800,
                  color: "#78350F",
                  letterSpacing: "normal"
                }}
              >
                {copy.qrScanBadge}
              </div>
            </div>
          </div>

          {/* Explore More with Baggona Panchanga Footer Strip */}
          <div
            data-testid="pdf-explore-more-strip"
            style={{
              backgroundColor: "#FFFDF9",
              border: "1.5px solid rgba(180, 83, 9, 0.35)",
              borderRadius: "12px",
              padding: "12px 14px"
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "10px" }}>
              <div style={{ fontSize: "14px", fontWeight: 900, color: "#78350F", letterSpacing: "normal" }}>
                {copy.exploreHeading}
              </div>
              <div style={{ fontSize: "11.5px", color: "#92400E", marginTop: "2px", letterSpacing: "normal" }}>
                {copy.exploreSubheading}
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "10px"
              }}
            >
              <div
                style={{
                  backgroundColor: "#FFFBEB",
                  border: "1px solid rgba(217, 119, 6, 0.35)",
                  borderRadius: "8px",
                  padding: "9px 10px"
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 800, color: "#78350F", marginBottom: "4px", letterSpacing: "normal" }}>
                  {copy.exploreSampoornaTitle}
                </div>
                <div style={{ fontSize: "11.5px", lineHeight: 1.48, color: "#451A03", letterSpacing: "normal" }}>
                  {copy.exploreSampoornaDesc}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#FFFBEB",
                  border: "1px solid rgba(217, 119, 6, 0.35)",
                  borderRadius: "8px",
                  padding: "9px 10px"
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 800, color: "#78350F", marginBottom: "4px", letterSpacing: "normal" }}>
                  {copy.explorePanchangaTitle}
                </div>
                <div style={{ fontSize: "11.5px", lineHeight: 1.48, color: "#451A03", letterSpacing: "normal" }}>
                  {copy.explorePanchangaDesc}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: surfacedDoshaNames.length > 0 ? "#FEF3C7" : "#FFFBEB",
                  border: surfacedDoshaNames.length > 0 ? "1.5px solid #D97706" : "1px solid rgba(217, 119, 6, 0.35)",
                  borderRadius: "8px",
                  padding: "9px 10px"
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 800, color: "#78350F", marginBottom: "4px", letterSpacing: "normal" }}>
                  {copy.exploreSevaTitle}
                </div>
                <div style={{ fontSize: "11.5px", lineHeight: 1.48, color: "#451A03", letterSpacing: "normal" }}>
                  {contextualSevaDesc}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              textAlign: "center",
              fontSize: "12.5px",
              fontWeight: 900,
              color: "#78350F",
              letterSpacing: "normal"
            }}
          >
            {copy.brandNative} • {copy.priestSealLine}
          </div>
        </div>
      </div>
    </div>
  );
});

ConsultationSessionPdfTemplate.displayName = "ConsultationSessionPdfTemplate";
