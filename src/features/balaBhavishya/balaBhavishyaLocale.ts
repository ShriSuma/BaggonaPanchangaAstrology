/**
 * Pure 7-Language Localization Lexicon for Baggona Bala Bhavishya (1 Month – 20 Years)
 * & 100-Day Interactive Gamified Quest Portal.
 * Supports: kn, hi, mr, te, ta, ml, en
 */

export type BalaLang = "kn" | "hi" | "mr" | "te" | "ta" | "ml" | "en";

export type BalaAgeBracketId =
  | "infant_1_12m"
  | "toddler_1_3y"
  | "preschool_3_5y"
  | "explorer_6_10y"
  | "warrior_11_15y"
  | "yogi_16_20y"
  | "mentor_20_plus";

export interface LocalizedMantraEntry {
  id: string;
  deity: string;
  minBracketIndex: number;
  maxBracketIndex: number;
  title: Record<BalaLang, string>;
  script: Record<BalaLang, string>;
  phonetic: string;
  meaning: Record<BalaLang, string>;
  ttsIntro: Record<BalaLang, string>;
}

export interface AgeBracketPsychologySpec {
  id: BalaAgeBracketId;
  bracketIndex: number;
  ageRangeLabel: Record<BalaLang, string>;
  sanskritStageTitle: Record<BalaLang, string>;
  attentionSpanMins: number;
  focusTimerMins: number;
  roleMode: Record<BalaLang, string>;
  innerWorldDesc: Record<BalaLang, string>;
  howParentsTreat: Record<BalaLang, string[]>;
  avoidPitfalls: Record<BalaLang, string[]>;
  screenAntidote: Record<BalaLang, string>;
  recommendedActivities: Record<BalaLang, string[]>;
  vedicSamskara: Record<BalaLang, string>;
  gameMechanicTitle: Record<BalaLang, string>;
}

export function normalizeBalaLang(raw?: string): BalaLang {
  const code = String(raw || "kn").trim().toLowerCase().slice(0, 2);
  if (code === "kn" || code === "hi" || code === "mr" || code === "te" || code === "ta" || code === "ml" || code === "en") {
    return code;
  }
  return "kn";
}

export interface BalaUiLabels {
  reportTitle: string;
  reportSubtitle: string;
  portalBannerTitle: string;
  portalSubtitle: string;
  ageStageBadge: string;
  birthSummaryTitle: string;
  parentingRuleTitle: string;
  avoidLabel: string;
  screenShieldLabel: string;
  activitiesLabel: string;
  samskaraLabel: string;
  brainProfileTitle: string;
  emotionalCalmLabel: string;
  focusMemoryLabel: string;
  wisdomValuesLabel: string;
  vitalityActionLabel: string;
  dashaRoadmapTitle: string;
  quest100Title: string;
  quest100Sub: string;
  qrPortalTitle: string;
  qrPortalDesc: string;
  qrCalendarTitle: string;
  qrCalendarDesc: string;
  openPortalBtn: string;
  addGoogleCalBtn: string;
  downloadIcsBtn: string;
  playMantraBtn: string;
  playingAudioLabel: string;
  loadingAudioLabel: string;
  stopAudioBtn: string;
  missionLabel: string;
  xpLabel: string;
  streakLabel: string;
  levelLabel: string;
  dayLabel: string;
  parentCoPlayLabel: string;
  focusTimerLabel: string;
  startTimerBtn: string;
  pauseTimerBtn: string;
  resetTimerBtn: string;
  storyUnlockLabel: string;
  completeDayToast: string;
  blessingFooter: string;
  attentionSpanLabel: string;
  yogiLabel: string;
  avayogiLabel: string;
  lagnaLabel: string;
  moonSignLabel: string;
  nakshatraLabel: string;
  dashaLabel: string;
  balarishtaTitle: string;
}

export const BALA_UI_LABELS: Record<BalaLang, BalaUiLabels> = {
  kn: {
    reportTitle: "ಬಗ್ಗೋಣ ಬಾಲ ಭವಿಷ್ಯ ಮತ್ತು ೧೦೦ ದಿನಗಳ ಸಂಸ್ಕಾರ ಯಾತ್ರೆ",
    reportSubtitle: "೧ ತಿಂಗಳಿಂದ ೨೦ ವರ್ಷದ ಮಕ್ಕಳು ಹಾಗೂ ಯುವಜನರಿಗಾಗಿ ವೇದ ಜ್ಯೋತಿಷ್ಯ, ಬಾಲ ಮನೋವಿಜ್ಞಾನ ಮತ್ತು ದೈನಂದಿನ ಮಂತ್ರ ಸಾಧನಾ ಗ್ರಂಥ",
    portalBannerTitle: "೧೦೦ ದಿನಗಳ ಬಾಲ ಸಂಸ್ಕಾರ ಕ್ವೆಸ್ಟ್",
    portalSubtitle: "ದೈನಂದಿನ ಶ್ಲೋಕ ಧ್ವನಿ ಶ್ರವಣ, ಗಮನದ ಆಟ ಮತ್ತು ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳ ಜೀವನ ಸಾಹಸ",
    ageStageBadge: "ವಯೋಮಾನದ ಹಂತ",
    birthSummaryTitle: "ಜನನ ಗ್ರಹ ಸ್ಥಿತಿ ಮತ್ತು ಮನೋ-ಬುದ್ಧಿ ನಕ್ಷೆ",
    parentingRuleTitle: "ಪೋಷಕರು ಪ್ರೀತಿಯಿಂದ ವರ್ತಿಸುವ ಮತ್ತು ಮಾತನಾಡುವ ಕ್ರಮ",
    avoidLabel: "ತಪ್ಪಿಸಬೇಕಾದ ಸಂಗತಿಗಳು",
    screenShieldLabel: "ಮೊಬೈಲ್ / ರೀಲ್ಸ್ ಆಕರ್ಷಣೆ ತಡೆ ಸೂತ್ರ",
    activitiesLabel: "ಶ್ರೇಷ್ಠ ಚಟುವಟಿಕೆಗಳು ಮತ್ತು ಆಟಗಳು",
    samskaraLabel: "ವಯೋಮಾನಕ್ಕೆ ತಕ್ಕ ವೇದ ಸಂಸ್ಕಾರ",
    brainProfileTitle: "ಗ್ರಹಾಧಾರಿತ ಬುದ್ಧಿ ಮತ್ತು ಭಾವನಾ ಶಕ್ತಿ",
    emotionalCalmLabel: "ಮನಃಶಾಂತಿ (ಚಂದ್ರ)",
    focusMemoryLabel: "ಸ್ಮರಣಶಕ್ತಿ (ಬುಧ)",
    wisdomValuesLabel: "ಸದ್ವಿವೇಕ (ಗುರು)",
    vitalityActionLabel: "ಉತ್ಸಾಹ ಬಲ (ಕುಜ/ಲಗ್ನ)",
    dashaRoadmapTitle: "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ವಿದ್ಯಾಭ್ಯಾಸ ಮತ್ತು ವ್ಯಕ್ತಿತ್ವ ವಿಕಸನ ಪಥ",
    quest100Title: "೧೦೦ ದಿನಗಳ ಪವಿತ್ರ ಜೀವನ ಕ್ವೆಸ್ಟ್ (Daily Interactive Game)",
    quest100Sub: "ಪ್ರತಿದಿನ ಕೇವಲ ೫-೧೫ ನಿಮಿಷ: ಮಂತ್ರ ಆಲಿಸಿ, ಸಣ್ಣ ಆಟ/ಸಾಧನೆ ಮುಗಿಸಿ, XP ಮತ್ತು ಬ್ಯಾಡ್ಜ್ ಪಡೆಯಿರಿ",
    qrPortalTitle: "೧೦೦ ದಿನಗಳ ಗೇಮ್ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ",
    qrPortalDesc: "ಮೊಬೈಲ್ ಕ್ಯಾಮೆರಾದಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ: ಪ್ರತಿದಿನ ಆಡಿಯೋ ಮಂತ್ರ ಕೇಳಿ ಮತ್ತು ಆಟ ಪೂರ್ಣಗೊಳಿಸಿ",
    qrCalendarTitle: "Google ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ೧೦೦ ದಿನದ ರಿಮೈಂಡರ್",
    qrCalendarDesc: "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ೭:೩೦ಕ್ಕೆ ಮಂತ್ರ ಮತ್ತು ಕ್ವೆಸ್ಟ್ ಎಚ್ಚರಿಕೆ ಪಡೆಯಿರಿ",
    openPortalBtn: "೧೦೦ ದಿನಗಳ ಆಟ ತೆರೆಯಿರಿ",
    addGoogleCalBtn: "Google ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ (೧೦೦ ದಿನ)",
    downloadIcsBtn: "೧೦೦ ದಿನಗಳ ಕ್ಯಾಲೆಂಡರ್ (.ics) ಡೌನ್‌ಲೋಡ್",
    playMantraBtn: "ಇಂದಿನ ಮಂತ್ರ ಆಲಿಸಿ (ಧ್ವನಿ)",
    playingAudioLabel: "ಮಂತ್ರ ಪಠಣ ನಡೆಯುತ್ತಿದೆ...",
    loadingAudioLabel: "ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    stopAudioBtn: "ನಿಲ್ಲಿಸಿ",
    missionLabel: "ಇಂದಿನ ಸಾಹಸ ಕಾರ್ಯಗಳು",
    xpLabel: "ಒಟ್ಟು ಅಂಕ (XP)",
    streakLabel: "ನಿರಂತರ ದಿನಗಳು",
    levelLabel: "ಹಂತ",
    dayLabel: "ದಿನ",
    parentCoPlayLabel: "ಪೋಷಕರು ಓದಿ ಹೇಳುವ ಕಥೆ / ಮಾರ್ಗದರ್ಶನ",
    focusTimerLabel: "ಏಕಾಗ್ರತೆ ಟೈಮರ್",
    startTimerBtn: "ಪ್ರಾರಂಭಿಸಿ",
    pauseTimerBtn: "ವಿರಾಮ",
    resetTimerBtn: "ಮರುಹೊಂದಿಸಿ",
    storyUnlockLabel: "ಇಂದಿನ ಜ್ಞಾನ ರತ್ನ (Wisdom Reward)",
    completeDayToast: "ಅದ್ಭುತ! ಇಂದಿನ ಸಾಧನೆ ಪೂರ್ಣಗೊಂಡಿದೆ",
    blessingFooter: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರದ ಶಾಸ್ತ್ರೀಯ ಜ್ಯೋತಿಷ್ಯ ಮತ್ತು ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ ಮಾರ್ಗದರ್ಶನ (9972339362)",
    attentionSpanLabel: "ಸಹಜ ಗಮನದ ಅವಧಿ",
    yogiLabel: "ಯೋಗಿ ಗ್ರಹ",
    avayogiLabel: "ಅವಯೋಗಿ ಗ್ರಹ",
    lagnaLabel: "ಜನ್ಮ ಲಗ್ನ",
    moonSignLabel: "ಚಂದ್ರ ರಾಶಿ",
    nakshatraLabel: "ಜನ್ಮ ನಕ್ಷತ್ರ",
    dashaLabel: "ಪ್ರಸ್ತುತ ದಶಾ",
    balarishtaTitle: "ಆರೋಗ್ಯ, ರೋಗನಿರೋಧಕ ಶಕ್ತಿ ಮತ್ತು ರಕ್ಷಾ ಕವಚ"
  },
  hi: {
    reportTitle: "बग्गोण बाल भविष्य एवं १०० दिवसीय संस्कार यात्रा",
    reportSubtitle: "१ माह से २० वर्ष तक के बच्चों और युवाओं के लिए वैदिक ज्योतिष, बाल मनोविज्ञान और दैनिक मंत्र साधना ग्रंथ",
    portalBannerTitle: "१०० दिवसीय बाल संस्कार क्वेस्ट",
    portalSubtitle: "दैनिक श्लोक ऑडियो श्रवण, एकाग्रता खेल और उत्तम आदतों का जीवंत अभियान",
    ageStageBadge: "आयु चरण",
    birthSummaryTitle: "जन्म ग्रह स्थिति एवं मनो-बुद्धि मानचित्र",
    parentingRuleTitle: "माता-पिता के स्नेह, संवाद और व्यवहार के सूत्र",
    avoidLabel: "इन बातों से बचें",
    screenShieldLabel: "मोबाइल / रील्स आकर्षण से सुरक्षा सूत्र",
    activitiesLabel: "सर्वश्रेष्ठ खेल और रचनात्मक गतिविधियां",
    samskaraLabel: "आयु अनुसार वैदिक संस्कार",
    brainProfileTitle: "ग्रहाधारित बुद्धि एवं भावनात्मक संतुलन",
    emotionalCalmLabel: "मन की शांति (चंद्र)",
    focusMemoryLabel: "स्मरण शक्ति (बुध)",
    wisdomValuesLabel: "सद्बुद्धि एवं विवेक (गुरु)",
    vitalityActionLabel: "शारीरिक उत्साह (मंगल/लग्न)",
    dashaRoadmapTitle: "आगामी ५ वर्षों का शिक्षा एवं व्यक्तित्व विकास पथ",
    quest100Title: "१०० दिवसीय दिव्य जीवन क्वेस्ट (इंटरैक्टिव गेम)",
    quest100Sub: "प्रतिदिन ५-१५ मिनट: ऑडियो मंत्र सुनें, छोटा मिशन पूरा करें, XP और बैज जीतें",
    qrPortalTitle: "१०० दिवसीय गेम पोर्टल खोलें",
    qrPortalDesc: "मोबाइल से स्कैन करें: प्रतिदिन ऑडियो मंत्र सुनें और मिशन पूरा करें",
    qrCalendarTitle: "Google कैलेंडर में १०० दिन का रिमाइंडर जोड़ें",
    qrCalendarDesc: "स्कैन करके प्रतिदिन सुबह ७:३० बजे दैनिक मंत्र एवं क्वेस्ट अलर्ट पाएं",
    openPortalBtn: "१०० दिन का क्वेस्ट खोलें",
    addGoogleCalBtn: "Google कैलेंडर में जोड़ें (१०० दिन)",
    downloadIcsBtn: "१०० दिवसीय कैलेंडर (.ics) डाउनलोड",
    playMantraBtn: "आज का मंत्र सुनें (ऑडियो)",
    playingAudioLabel: "मंत्र उच्चारण चल रहा है...",
    loadingAudioLabel: "आवाज़ तैयार हो रही है...",
    stopAudioBtn: "रोकें",
    missionLabel: "आज के मुख्य मिशन",
    xpLabel: "कुल अंक (XP)",
    streakLabel: "निरंतर दिन",
    levelLabel: "स्तर",
    dayLabel: "दिन",
    parentCoPlayLabel: "माता-पिता द्वारा सुनाई जाने वाली सीख",
    focusTimerLabel: "एकाग्रता टाइमर",
    startTimerBtn: "शुरू करें",
    pauseTimerBtn: "रोकें",
    resetTimerBtn: "रीसेट",
    storyUnlockLabel: "आज का ज्ञान रत्न",
    completeDayToast: "शाबाश! आज का मिशन सफलतापूर्वक पूरा हुआ",
    blessingFooter: "गोकर्ण क्षेत्र शास्त्रीय ज्योतिष एवं श्रीराम पंडित मार्गदर्शन (9972339362)",
    attentionSpanLabel: "स्वाभाविक ध्यान अवधि",
    yogiLabel: "योगी ग्रह",
    avayogiLabel: "अवयोगी ग्रह",
    lagnaLabel: "जन्म लग्न",
    moonSignLabel: "चंद्र राशि",
    nakshatraLabel: "जन्म नक्षत्र",
    dashaLabel: "वर्तमान दशा",
    balarishtaTitle: "स्वास्थ्य, रोग-प्रतिरोधक क्षमता एवं रक्षा कवच"
  },
  mr: {
    reportTitle: "बग्गोण बाल भविष्य आणि १०० दिवसांची संस्कार यात्रा",
    reportSubtitle: "१ महिना ते २० वर्षांपर्यंतच्या मुले व युवकांसाठी वैदिक ज्योतिष, बाल मानसशास्त्र आणि दैनिक मंत्र साधना ग्रंथ",
    portalBannerTitle: "१०० दिवसांचा बाल संस्कार क्वेस्ट",
    portalSubtitle: "दैनिक श्लोक ऑडिओ श्रवण, एकाग्रता खेळ आणि उत्तम सवयींचा आनंददायी प्रवास",
    ageStageBadge: "वयाचा टप्पा",
    birthSummaryTitle: "जन्म ग्रहस्थिती आणि मनो-बुद्धी नकाशा",
    parentingRuleTitle: "पालकांनी प्रेमाने बोलण्याचे आणि वागण्याचे सूत्र",
    avoidLabel: "टाळावयाच्या गोष्टी",
    screenShieldLabel: "मोबाईल / रील्स व्यसनापासून संरक्षण उपाय",
    activitiesLabel: "उत्तम खेळ आणि उपक्रम",
    samskaraLabel: "वयानुसार वैदिक संस्कार",
    brainProfileTitle: "ग्रहांवर आधारित बुद्धी आणि भावनात्मक शक्ती",
    emotionalCalmLabel: "मनःशांती (चंद्र)",
    focusMemoryLabel: "स्मरणशक्ती (बुध)",
    wisdomValuesLabel: "सद्विवेक (गुरू)",
    vitalityActionLabel: "उत्साह बळ (मंगळ/लग्न)",
    dashaRoadmapTitle: "पुढील ५ वर्षांचा शिक्षण आणि व्यक्तिमत्व विकास मार्ग",
    quest100Title: "१०० दिवसांचा पवित्र जीवन क्वेस्ट (इंटरअॅक्टिव्ह गेम)",
    quest100Sub: "दररोज ५-१५ मिनिटे: ऑडिओ मंत्र ऐका, छोटे कार्य पूर्ण करा आणि गुण मिळवा",
    qrPortalTitle: "१०० दिवसांचे गेम पोर्टल उघडा",
    qrPortalDesc: "मोबाईलने स्कॅन करा: दररोज मंत्र ऐका आणि दैनंदिन मिशन पूर्ण करा",
    qrCalendarTitle: "Google कॅलेंडरमध्ये १०० दिवसांचा रिमाइंडर",
    qrCalendarDesc: "स्कॅन करून दररोज सकाळी ७:३० वाजता मंत्र व क्वेस्ट सूचना मिळवा",
    openPortalBtn: "१०० दिवसांचा खेळ उघडा",
    addGoogleCalBtn: "Google कॅलेंडरमध्ये जोडा (१०० दिवस)",
    downloadIcsBtn: "१०० दिवसांचे कॅलेंडर (.ics) डाउनलोड",
    playMantraBtn: "आजचा मंत्र ऐका (ध्वनी)",
    playingAudioLabel: "मंत्र पठण सुरू आहे...",
    loadingAudioLabel: "आवाज तयार होत आहे...",
    stopAudioBtn: "थांबवा",
    missionLabel: "आजची मुख्य कार्ये",
    xpLabel: "एकूण गुण (XP)",
    streakLabel: "सलग दिवस",
    levelLabel: "टप्पा",
    dayLabel: "दिवस",
    parentCoPlayLabel: "पालकांनी वाचून दाखवण्याची गोष्ट",
    focusTimerLabel: "एकाग्रता टायमर",
    startTimerBtn: "सुरू करा",
    pauseTimerBtn: "विराम",
    resetTimerBtn: "पुन्हा सेट",
    storyUnlockLabel: "आजचे ज्ञान रत्न",
    completeDayToast: "उत्कृष्ट! आजचा टप्पा यशस्वीरित्या पूर्ण झाला",
    blessingFooter: "गोकर्ण क्षेत्र शास्त्रीय ज्योतिष व श्रीराम पंडित मार्गदर्शन (9972339362)",
    attentionSpanLabel: "नैसर्गिक लक्ष अवधी",
    yogiLabel: "योगी ग्रह",
    avayogiLabel: "अवयोगी ग्रह",
    lagnaLabel: "जन्म लग्न",
    moonSignLabel: "चंद्र राशी",
    nakshatraLabel: "जन्म नक्षत्र",
    dashaLabel: "सध्याची दशा",
    balarishtaTitle: "आरोग्य, प्रतिकारशक्ती आणि संरक्षण कवच"
  },
  te: {
    reportTitle: "బగ్గోణ బాల భవిష్యత్తు మరియు 100 రోజుల సంస్కార యాత్ర",
    reportSubtitle: "1 నెల నుండి 20 సంవత్సరాల పిల్లలు మరియు యువత కోసం వేద జ్యోతిష్యం, బాల మనస్తత్వశాస్త్రం మరియు దైనందిన మంత్ర సాధన",
    portalBannerTitle: "100 రోజుల బాల సంస్కార క్వెస్ట్",
    portalSubtitle: "రోజువారీ శ్లోక శ్రవణం, ఏకాగ్రత క్రీడలు మరియు మంచి అలవాట్ల ఆనంద యాత్ర",
    ageStageBadge: "వయస్సు దశ",
    birthSummaryTitle: "జన్మ గ్రహ స్థితి మరియు మనో-బుద్ధి చిత్రం",
    parentingRuleTitle: "తల్లిదండ్రులు ప్రేమతో వ్యవహరించే మరియు మాట్లాడే విధానం",
    avoidLabel: "నివారించాల్సిన విషయాలు",
    screenShieldLabel: "మొబైల్ / రీల్స్ ఆకర్షణ నుండి రక్షణ సూత్రం",
    activitiesLabel: "ఉత్తమ క్రీడలు మరియు సృజనాత్మక కార్యక్రమాలు",
    samskaraLabel: "వయస్సుకు తగిన వేద సంస్కారం",
    brainProfileTitle: "గ్రహాధారిత బుద్ధి మరియు భావోద్వేగ బలం",
    emotionalCalmLabel: "మనశ్శాంతి (చంద్రుడు)",
    focusMemoryLabel: "జ్ఞాపకశక్తి (బుధుడు)",
    wisdomValuesLabel: "సద్వివేకం (గురువు)",
    vitalityActionLabel: "ఉత్సాహ బలం (కుజుడు/లగ్నం)",
    dashaRoadmapTitle: "రాబోయే 5 సంవత్సరాల విద్యా మరియు వ్యక్తిత్వ వికాస మార్గం",
    quest100Title: "100 రోజుల పవిత్ర జీవన క్వెస్ట్ (ఇంటరాక్టివ్ గేమ్)",
    quest100Sub: "ప్రతిరోజూ 5-15 నిమిషాలు: మంత్రం వినండి, చిన్న లక్ష్యం పూర్తి చేయండి, XP పొందండి",
    qrPortalTitle: "100 రోజుల గేమ్ పోర్టల్ తెరవండి",
    qrPortalDesc: "మొబైల్ కెమెరాతో స్కాన్ చేయండి: రోజూ ఆడియో మంత్రం వినండి మరియు క్వెస్ట్ పూర్తి చేయండి",
    qrCalendarTitle: "Google క్యాలెండర్‌లో 100 రోజుల రిమైండర్",
    qrCalendarDesc: "స్కాన్ చేసి రోజూ ఉదయం 7:30 గంటలకు మంత్రం మరియు క్వెస్ట్ అలర్ట్ పొందండి",
    openPortalBtn: "100 రోజుల గేమ్ తెరవండి",
    addGoogleCalBtn: "Google క్యాలెండర్‌లో చేర్చండి (100 రోజులు)",
    downloadIcsBtn: "100 రోజుల క్యాలెండర్ (.ics) డౌన్‌లోడ్",
    playMantraBtn: "నేటి మంత్రం వినండి (ఆడియో)",
    playingAudioLabel: "మంత్ర పఠనం జరుగుతోంది...",
    loadingAudioLabel: "ధ్వని సిద్ధమవుతోంది...",
    stopAudioBtn: "ఆపండి",
    missionLabel: "నేటి సాహస కార్యాలు",
    xpLabel: "మొత్తం పాయింట్లు (XP)",
    streakLabel: "వరుస రోజులు",
    levelLabel: "స్థాయి",
    dayLabel: "రోజు",
    parentCoPlayLabel: "తల్లిదండ్రులు చదివి వినిపించే కథ / సూచన",
    focusTimerLabel: "ఏకాగ్రత టైమర్",
    startTimerBtn: "ప్రారంభించండి",
    pauseTimerBtn: "ఆపండి",
    resetTimerBtn: "రీసెట్",
    storyUnlockLabel: "నేటి జ్ఞాన రత్నం",
    completeDayToast: "అద్భుతం! నేటి సాధన పూర్తయింది",
    blessingFooter: "గోకర్ణ క్షేత్ర శాస్త్రీయ జ్యోతిష్యం మరియు శ్రీరామ్ పండిట్ మార్గదర్శనం (9972339362)",
    attentionSpanLabel: "సహజ ఏకాగ్రత సమయం",
    yogiLabel: "యోగి గ్రహం",
    avayogiLabel: "అవయోగి గ్రహం",
    lagnaLabel: "జన్మ లగ్నం",
    moonSignLabel: "చంద్ర రాశి",
    nakshatraLabel: "జన్మ నక్షత్రం",
    dashaLabel: "ప్రస్తుత దశ",
    balarishtaTitle: "ఆరోగ్యం, రోగనిరోధక శక్తి మరియు రక్షా కవచం"
  },
  ta: {
    reportTitle: "பக்கோண பால பவிஷ்யம் மற்றும் 100 நாள் பண்பாட்டுப் பயணம்",
    reportSubtitle: "1 மாதம் முதல் 20 வயது வரையிலான குழந்தைகள் மற்றும் இளைஞர்களுக்கான வேத ஜோதிடம், மனோவியல் மற்றும் தினசரி மந்திர வழிகாட்டி",
    portalBannerTitle: "100 நாள் பால பண்பாட்டு க்வெஸ்ட்",
    portalSubtitle: "தினசரி ஸ்லோக ஒலிப்பு, கவன விளையாட்டு மற்றும் நற்பழக்கங்களின் உற்சாகப் பயணம்",
    ageStageBadge: "வயது நிலை",
    birthSummaryTitle: "பிறப்பு கிரக நிலை மற்றும் மனோ-புத்தி வரைபடம்",
    parentingRuleTitle: "பெற்றோர்கள் அன்புடன் பழகும் மற்றும் பேசும் முறை",
    avoidLabel: "தவிர்க்க வேண்டியவை",
    screenShieldLabel: "மொபைல் / ரீல்ஸ் ஈர்ப்பிலிருந்து பாதுகாப்பு வழி",
    activitiesLabel: "சிறந்த விளையாட்டுகள் மற்றும் செயல்பாடுகள்",
    samskaraLabel: "வயதுக்கேற்ற வேத பண்பாடு",
    brainProfileTitle: "கிரக அடிப்படையிலான புத்தி மற்றும் உணர்வு பலம்",
    emotionalCalmLabel: "மன அமைதி (சந்திரன்)",
    focusMemoryLabel: "நினைவாற்றல் (புதன்)",
    wisdomValuesLabel: "நல்லறிவு (குரு)",
    vitalityActionLabel: "உற்சாக பலம் (செவ்வாய்/லக்னம்)",
    dashaRoadmapTitle: "அடுத்த 5 ஆண்டு கல்வி மற்றும் ஆளுமை வளர்ச்சிப் பாதை",
    quest100Title: "100 நாள் புனித வாழ்க்கை க்வெஸ்ட் (விளையாட்டு)",
    quest100Sub: "தினமும் 5-15 நிமிடம்: மந்திரம் கேளுங்கள், சிறிய இலக்கை முடியுங்கள், XP பெறுங்கள்",
    qrPortalTitle: "100 நாள் விளையாட்டு தளத்தைத் திறக்கவும்",
    qrPortalDesc: "மொபைல் கேமராவில் ஸ்கேன் செய்து தினமும் மந்திரம் கேட்டு விளையாட்டை முடியுங்கள்",
    qrCalendarTitle: "Google நாட்காட்டியில் 100 நாள் நினைவூட்டல்",
    qrCalendarDesc: "ஸ்கேன் செய்து தினமும் காலை 7:30 மணிக்கு மந்திர நினைவூட்டலைப் பெறுங்கள்",
    openPortalBtn: "100 நாள் விளையாட்டைத் திறக்கவும்",
    addGoogleCalBtn: "Google நாட்காட்டியில் சேர்க்கவும் (100 நாள்)",
    downloadIcsBtn: "100 நாள் நாட்காட்டி (.ics) பதிவிறக்கம்",
    playMantraBtn: "இன்றைய மந்திரத்தைக் கேளுங்கள்",
    playingAudioLabel: "மந்திர ஒலிப்பு நடைபெறுகிறது...",
    loadingAudioLabel: "ஒலி தயாராகிறது...",
    stopAudioBtn: "நிறுத்து",
    missionLabel: "இன்றைய முக்கிய செயல்கள்",
    xpLabel: "மொத்த புள்ளிகள் (XP)",
    streakLabel: "தொடர் நாட்கள்",
    levelLabel: "நிலை",
    dayLabel: "நாள்",
    parentCoPlayLabel: "பெற்றோர் வாசித்துக் காட்டும் வழிகாட்டுதல்",
    focusTimerLabel: "கவன டைமர்",
    startTimerBtn: "தொடங்கு",
    pauseTimerBtn: "நிறுத்து",
    resetTimerBtn: "மீட்டமை",
    storyUnlockLabel: "இன்றைய ஞான முத்து",
    completeDayToast: "மிகச் சிறப்பு! இன்றைய சாதனை நிறைவடைந்தது",
    blessingFooter: "கோகர்ண ஷேத்ர ஜோதிடம் மற்றும் ஸ்ரீராம் பண்டிட் வழிகாட்டுதல் (9972339362)",
    attentionSpanLabel: "இயல்பான கவன நேரம்",
    yogiLabel: "யோகி கிரகம்",
    avayogiLabel: "அவயோகி கிரகம்",
    lagnaLabel: "ஜென்ம லக்னம்",
    moonSignLabel: "சந்திர ராசி",
    nakshatraLabel: "ஜென்ம நட்சத்திரம்",
    dashaLabel: "நடப்பு தசை",
    balarishtaTitle: "ஆரோக்கியம், நோய் எதிர்ப்பு சக்தி மற்றும் ரக்ஷா கவசம்"
  },
  ml: {
    reportTitle: "ബഗ്ഗോണ ബാല ഭവിഷ്യവും 100 ദിവസത്തെ സംസ്കാര യാത്രയും",
    reportSubtitle: "1 മാസം മുതൽ 20 വയസ്സുവരെയുള്ള കുട്ടികൾക്കും യുവജനങ്ങൾക്കുമുള്ള വേദ ജ്യോതിഷം, ബാല മനഃശാസ്ത്രം, ദിനചര്യ മന്ത്ര സാധന",
    portalBannerTitle: "100 ദിവസത്തെ ബാല സംസ്കാര ക്വസ്റ്റ്",
    portalSubtitle: "ദിനവും ശ്ലോക ശ്രവണം, ഏകാഗ്രതാ കളി, നല്ല ശീലങ്ങളുടെ ആവേശകരമായ യാത്ര",
    ageStageBadge: "പ്രായ ഘട്ടം",
    birthSummaryTitle: "ജനന ഗ്രഹസ്ഥിതിയും മനോ-ബുദ്ധി ചിത്രവും",
    parentingRuleTitle: "മാതാപിതാക്കൾ സ്നേഹത്തോടെ ഇടപെടേണ്ട രീതി",
    avoidLabel: "ഒഴിവാക്കേണ്ട കാര്യങ്ങൾ",
    screenShieldLabel: "മൊബൈൽ / റീൽസ് ആകർഷണം കുറയ്ക്കാനുള്ള വഴി",
    activitiesLabel: "മികച്ച കളികളും പ്രവർത്തനങ്ങളും",
    samskaraLabel: "പ്രായത്തിനനുസരിച്ചുള്ള സംസ്കാരം",
    brainProfileTitle: "ഗ്രഹാധിഷ്ഠിത ബുദ്ധിയും മനഃശക്തിയും",
    emotionalCalmLabel: "മനഃശാന്തി (ചന്ദ്രൻ)",
    focusMemoryLabel: "ഓർമ്മശക്തി (ബുധൻ)",
    wisdomValuesLabel: "സദ്‌വിവേകം (ഗുരു)",
    vitalityActionLabel: "ഉന്മേഷം (ചൊവ്വ/ലഗ്നം)",
    dashaRoadmapTitle: "അടുത്ത 5 വർഷത്തെ വിദ്യാഭ്യാസ-വ്യക്തിത്വ വളർച്ചാ പാത",
    quest100Title: "100 ദിവസത്തെ പവിത്ര ജീവന ക്വസ്റ്റ് (ഇന്ററാക്ടീവ് ഗെയിം)",
    quest100Sub: "ദിവസവും 5-15 മിനിറ്റ്: മന്ത്രം കേൾക്കൂ, ചെറിയ ദൗത്യം പൂർത്തിയാക്കൂ, XP നേടൂ",
    qrPortalTitle: "100 ദിവസത്തെ ഗെയിം പോർട്ടൽ തുറക്കുക",
    qrPortalDesc: "മൊബൈൽ ക്യാമറയിൽ സ്കാൻ ചെയ്ത് ദിവസവും മന്ത്രം കേട്ട് ക്വസ്റ്റ് പൂർത്തിയാക്കുക",
    qrCalendarTitle: "Google കലണ്ടറിൽ 100 ദിവസത്തെ ഓർമ്മപ്പെടുത്തൽ",
    qrCalendarDesc: "സ്കാൻ ചെയ്ത് ദിവസവും രാവിലെ 7:30-ന് മന്ത്ര അലേർട്ട് നേടുക",
    openPortalBtn: "100 ദിവസത്തെ ഗെയിം തുറക്കുക",
    addGoogleCalBtn: "Google കലണ്ടറിൽ ചേർക്കുക (100 ദിവസം)",
    downloadIcsBtn: "100 ദിവസത്തെ കലണ്ടർ (.ics) ഡൗൺലോഡ്",
    playMantraBtn: "ഇന്നത്തെ മന്ത്രം കേൾക്കുക (ഓഡിയോ)",
    playingAudioLabel: "മന്ത്രം ചൊല്ലുന്നു...",
    loadingAudioLabel: "ശബ്ദം തയ്യാറാകുന്നു...",
    stopAudioBtn: "നിർത്തുക",
    missionLabel: "ഇന്നത്തെ പ്രധാന ദൗത്യങ്ങൾ",
    xpLabel: "ആകെ പോയിന്റുകൾ (XP)",
    streakLabel: "തുടർച്ചയായ ദിവസങ്ങൾ",
    levelLabel: "നിലവാരം",
    dayLabel: "ദിവസം",
    parentCoPlayLabel: "മാതാപിതാക്കൾ വായിച്ചു കൊടുക്കേണ്ട നിർദ്ദേശം",
    focusTimerLabel: "ഏകാഗ്രതാ ടൈമർ",
    startTimerBtn: "തുടങ്ങുക",
    pauseTimerBtn: "താൽക്കാലിക വിരാമം",
    resetTimerBtn: "പുനഃക്രമീകരിക്കുക",
    storyUnlockLabel: "ഇന്നത്തെ ജ്ഞാന രത്നം",
    completeDayToast: "അഭിനന്ദനങ്ങൾ! ഇന്നത്തെ ദൗത്യം പൂർത്തിയായി",
    blessingFooter: "ഗോകർണ്ണ ക്ഷേത്ര ജ്യോതിഷവും ശ്രീറാം പണ്ഡിറ്റ് മാർഗ്ഗനിർദ്ദേശവും (9972339362)",
    attentionSpanLabel: "സ്വാഭാവിക ശ്രദ്ധാ സമയം",
    yogiLabel: "യോഗി ഗ്രഹം",
    avayogiLabel: "അവയോഗി ഗ്രഹം",
    lagnaLabel: "ജന്മ ലഗ്നം",
    moonSignLabel: "ചന്ദ്ര രാശി",
    nakshatraLabel: "ജന്മ നക്ഷത്രം",
    dashaLabel: "നിലവിലെ ദശ",
    balarishtaTitle: "ആരോഗ്യം, പ്രതിരോധ ശേഷി, രക്ഷാ കവചം"
  },
  en: {
    reportTitle: "Baggona Child & Youth Destiny + 100-Day Quest",
    reportSubtitle: "Vedic Astrology, Indian Developmental Psychology & Daily Gamified Mantra Companion (Ages 1 Month – 20 Years)",
    portalBannerTitle: "100-Day Bala Samskara Quest",
    portalSubtitle: "Daily Audio Mantra Chant, Screen-Free Focus Quests & Character Streak Game",
    ageStageBadge: "Developmental Stage",
    birthSummaryTitle: "Natal Mind Wiring & Planetary Temperament",
    parentingRuleTitle: "How Parents Should Treat, Speak & Nurture This Child",
    avoidLabel: "Approach Pitfalls to Avoid",
    screenShieldLabel: "Mobile / Shorts Addiction Shield",
    activitiesLabel: "Best Activities, Games & Brain Habits",
    samskaraLabel: "Age-Aligned Vedic Samskara",
    brainProfileTitle: "Planetary Mind & Emotional Strength Profile",
    emotionalCalmLabel: "Emotional Calm (Moon)",
    focusMemoryLabel: "Focus & Memory (Mercury)",
    wisdomValuesLabel: "Wisdom & Values (Jupiter)",
    vitalityActionLabel: "Drive & Vitality (Mars/Lagna)",
    dashaRoadmapTitle: "Next 5 Years Learning, Talent & Growth Roadmap",
    quest100Title: "100-Day Interactive Life Quest & Audio Guide",
    quest100Sub: "Just 5–15 mins a day: Listen to today's Vedic mantra audio, finish 3 mini-missions & level up",
    qrPortalTitle: "Open 100-Day Interactive Quest Game",
    qrPortalDesc: "Scan with phone camera to hear daily Voice Mantra + play streak quests",
    qrCalendarTitle: "Sync 100-Day Reminder to Google Calendar",
    qrCalendarDesc: "Scan to receive a gentle daily 7:30 AM reminder linked to each day's mantra & mission",
    openPortalBtn: "Launch 100-Day Interactive Quest",
    addGoogleCalBtn: "Add 100-Day Reminder to Google Calendar",
    downloadIcsBtn: "Download 100-Day Bespoke Calendar (.ics)",
    playMantraBtn: "Listen Today's Mantra (Voice Audio)",
    playingAudioLabel: "Chanting Mantra...",
    loadingAudioLabel: "Preparing sacred voice...",
    stopAudioBtn: "Stop",
    missionLabel: "Today's 3 Quests",
    xpLabel: "Total XP",
    streakLabel: "Day Streak",
    levelLabel: "Level",
    dayLabel: "Day",
    parentCoPlayLabel: "Parent Co-Play & Read-Aloud Prompt",
    focusTimerLabel: "Deep Focus Quest Timer",
    startTimerBtn: "Start Quest",
    pauseTimerBtn: "Pause",
    resetTimerBtn: "Reset",
    storyUnlockLabel: "Wisdom Reward Unlocked",
    completeDayToast: "Awesome! Today's Quest Completed!",
    blessingFooter: "Classical Gokarna Jyotisha & Shreeram Pandit Guidance (9972339362)",
    attentionSpanLabel: "Healthy Attention Window",
    yogiLabel: "Yogi Planet",
    avayogiLabel: "Avayogi Planet",
    lagnaLabel: "Ascendant (Lagna)",
    moonSignLabel: "Moon Sign (Rashi)",
    nakshatraLabel: "Birth Nakshatra",
    dashaLabel: "Active Dasha",
    balarishtaTitle: "Vitality, Immunity & Protective Shield"
  }
};

export const AGE_BRACKET_SPECS: Record<BalaAgeBracketId, AgeBracketPsychologySpec> = {
  infant_1_12m: {
    id: "infant_1_12m",
    bracketIndex: 0,
    ageRangeLabel: {
      kn: "೧ – ೧೨ ತಿಂಗಳು (ಶಿಶು ಹಂತ)",
      hi: "१ – १२ माह (शिशु अवस्था)",
      mr: "१ – १२ महिने (शिशू अवस्था)",
      te: "1 – 12 నెలలు (శిశు దశ)",
      ta: "1 – 12 மாதம் (குழந்தைப் பருவம்)",
      ml: "1 – 12 മാസം (ശിശു ഘട്ടം)",
      en: "1 – 12 Months (Infancy)"
    },
    sanskritStageTitle: {
      kn: "ಶಿಶು ಗರ್ಭ-ಸಂಸ್ಕಾರ ಮತ್ತು ಇಂದ್ರಿಯ ಪೋಷಣೆ",
      hi: "शिशु इंद्रिय पोषण एवं सुरक्षा काल",
      mr: "शिशू इंद्रिय पोषण आणि शांतता काळ",
      te: "శిశు ఇంద్రియ పోషణ మరియు లాలి దశ",
      ta: "குழந்தை புலன் வளர்ச்சி மற்றும் தாலாட்டு காலம்",
      ml: "ശിശു ഇന്ദ്രിയ പോഷണ ഘട്ടം",
      en: "Shishutva · Sensory Security & Sound Wiring"
    },
    attentionSpanMins: 2,
    focusTimerMins: 3,
    roleMode: {
      kn: "ಪೋಷಕರು ಮಗುವಿಗಾಗಿ ಕೇಳಿಸಿ-ಆಡಿಸುವ ಪಾಲನಾ ಮಾರ್ಗದರ್ಶಿ",
      hi: "माता-पिता द्वारा शिशु को सुनाने एवं स्नेह स्पर्श मार्गदर्शिका",
      mr: "पालकांनी बाळासाठी ऐकवण्याची व खेळण्याची मार्गदर्शिका",
      te: "తల్లిదండ్రులు శిశువుకు వినిపించి ఆడించే మార్గదర్శి",
      ta: "பெற்றோர் குழந்தைக்கு ஒலித்துக் காட்டும் வழிகாட்டி",
      ml: "മാതാപിതാക്കൾ കുഞ്ഞിന് കേൾപ്പിച്ചു കൊടുക്കുന്ന രീതി",
      en: "Parent Co-Regulation & Soothing Audio Mode"
    },
    innerWorldDesc: {
      kn: "ಈ ಹಂತದಲ್ಲಿ ಮಗು ಮಾತುಗಳಿಗಿಂತ ತாயಿಯ ಹೃದಯಬಡಿತ, ಸ್ಪರ್ಶ, ಕಣ್ಣಿನ ಸಂಪರ್ಕ ಮತ್ತು ಮೃದು ಸ್ವರದ ಕಂಪನವನ್ನು (Prosody) ಆಳವಾಗಿ ಗ್ರಹಿಸುತ್ತದೆ.",
      hi: "इस आयु में शिशु शब्दों से अधिक माँ की धड़कन, कोमल स्पर्श, आंखों के संपर्क और मधुर ध्वनि तरंगों से सुरक्षा अनुभव करता है।",
      mr: "या वयात बाळ शब्दांपेक्षा आईचा स्पर्श, हृदयाचे ठोके, नजरेचा संपर्क आणि शांत स्वरांच्या लहरींमधून सुरक्षितता अनुभवते.",
      te: "ఈ దశలో శిశువు మాటలకంటే తల్లి హృదయ స్పందన, స్పర్శ, కంటి చూపు మరియు మృదువైన స్వర తరంగాలను లోతుగా గ్రహిస్తుంది.",
      ta: "இப்பருவத்தில் குழந்தை சொற்களை விட தாயின் இதயத்துடிப்பு, அன்புத் தொடுதல், கண் பார்வை மற்றும் இனிய ஓசையால் பாதுகாப்பை உணர்கிறது.",
      ml: "ഈ പ്രായത്തിൽ കുഞ്ഞ് വാക്കുകളേക്കാൾ അമ്മയുടെ സ്പർശനവും ശബ്ദതരംഗങ്ങളുമാണ് ആഴത്തിൽ ഉൾക്കൊള്ളുന്നത്.",
      en: "During the first 12 months, the infant brain builds millions of neural links through warm touch, eye contact, and rhythmic soothing sounds rather than lectures or screens."
    },
    howParentsTreat: {
      kn: [
        "ಪ್ರತಿದಿನ ಸ್ನಾನಕ್ಕೆ ಮುನ್ನ ಮೃದು ಬೆಚ್ಚಗಿನ ಎಳ್ಳೆಣ್ಣೆ/ಕೊಬ್ಬರಿ ಎಣ್ಣೆ ಅಭ್ಯಂಗ (Tel Malish) ಮಾಡುತ್ತಾ ಮೃದು ಜೋಗುಳ ಪದ ಹಾಡಿ.",
        "ಮಗು ಅತ್ತಾಗ ತಕ್ಷಣ ಎತ್ತಿಕೊಂಡು ಹೃದಯದ ಬಳಿ ಇಟ್ಟುಕೊಳ್ಳಿ — ಈ ವಯಸ್ಸಿನಲ್ಲಿ ಅಳುವುದು ಕೇಳಿ ಕೊಳ್ಳುವ ಒಂದೇ ಭಾಷೆ, ಹಠವಲ್ಲ.",
        "ಮಗುವಿನೊಂದಿಗೆ ದಿನನಿತ್ಯ ಮಾತೃಭಾಷೆಯಲ್ಲಿ ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ; ಮುಖಭಾವ ತೋರಿಸಿ ನಗುವುದರಿಂದ ಮೆದುಳಿನ ಭಾಷಾ ಕೇಂದ್ರ ಅರಳುತ್ತದೆ."
      ],
      hi: [
        "रोज़ स्नान से पहले गुनगुने तेल से कोमल मालिश करते समय मधुर लोरी या शांत ॐ ध्वनि गुनगुनाएं।",
        "शिशु के रोने पर तुरंत गोद में लेकर हृदय से लगाएं — पहले वर्ष में रोना केवल संवाद है, ज़िद नहीं।",
        "दिन में कई बार बच्चे की आंखों में देखकर अपनी मातृभाषा में मीठी बातें करें; इससे मस्तिष्क की भाषा शक्ति जागती है।"
      ],
      mr: [
        "दररोज अंघोळीपूर्वी कोमट तेलाने हळुवार मालिश करताना शांत अंगाई गीत किंवा सौम्य ओंकार गुणगुणा.",
        "बाळ रडल्यास लगेच जवळ घ्या — या वयात रडणे हा केवळ संवाद असतो, हट्ट नव्हे.",
        "बाळाच्या डोळ्यांत पाहून मातृभाषेत गोड संवाद साधा; त्यामुळे मेंदूची भाषा केंद्रे वेगाने विकसित होतात."
      ],
      te: [
        "రోజూ స్నానానికి ముందు గోరువెచ్చని నూనెతో మృదువుగా మర్దన చేస్తూ లాలిపాట లేదా మృదువైన ఓంకారం వినిపించండి.",
        "శిశువు ఏడ్చినప్పుడు వెంటనే ఎత్తుకుని గుండెకు హత్తుకోండి — ఈ వయసులో ఏడుపు అనేది భాష మాత్రమే, మొండితనం కాదు.",
        "శిశువు కళ్ళలోకి చూస్తూ మాతృభాషలో నెమ్మదిగా మాట్లాడండి; దీనివల్ల మెదడులో భాషా శక్తి వికసిస్తుంది."
      ],
      ta: [
        "தினமும் குளியலுக்கு முன் இதமான எண்ணெய் மசாஜ் (அப்யங்கம்) செய்யும்போது மென்மையான தாலாட்டு அல்லது ஓம் ஒலி பாடுங்கள்.",
        "குழந்தை அழுதால் உடனே அன்போடு அணைத்துக் கொள்ளுங்கள் — முதல் ஆண்டில் அழுகை மட்டுமே குழந்தையின் மொழி.",
        "குழந்தையின் கண்களைப் பார்த்து தாய்மொழியில் மெதுவாகப் பேசுங்கள்; இது மூளையின் மொழித் திறனை மலரச் செய்யும்."
      ],
      ml: [
        "കുളിക്ക് മുമ്പ് ഇളം ചൂടുള്ള എണ്ണ തേച്ച് മൃദുവായി തടവുമ്പോൾ താരാട്ടുപാട്ടോ ശാന്തമായ ഓംകാരമോ പാടുക.",
        "കുഞ്ഞ് കരയുമ്പോൾ ഉടൻ എടുത്ത് നെഞ്ചോട് ചേർക്കുക — ഈ പ്രായത്തിൽ കരച്ചിൽ വാശിയല്ല, ആശയവിനിമയമാണ്.",
        "കുഞ്ഞിന്റെ കണ്ണുകളിലേക്ക് നോക്കി മാതൃഭാഷയിൽ സ്നേഹത്തോടെ സംസാരിക്കുക."
      ],
      en: [
        "Practice daily warm oil massage (Abhyanga) accompanied by calm lullabies or gentle Sanskrit vowel humming.",
        "Respond swiftly to cries with warmth and skin-to-skin holding; at this stage crying builds trust, never spoiling.",
        "Narrate your everyday actions gently in mother tongue with smiling eye contact to light up speech networks."
      ]
    },
    avoidPitfalls: {
      kn: ["ಊಟ/ಹಾಲು ಕುಡಿಸುವಾಗ ಅಥವಾ ಅಳು ನಿಲ್ಲಿಸಲು ಮೊಬೈಲ್ ಪರದೆ ತೋರಿಸಬೇಡಿ (೧೮ ತಿಂಗಳೊಳಗೆ ಶೂನ್ಯ ಸ್ಕ್ರೀನ್).", "ಮಗುವಿನ ಹತ್ತಿರ ಕಿರುಚುವುದು ಅಥವಾ ತೀವ್ರ ಕೋಪದ ಶಬ್ದ ಮಾಡಬೇಡಿ."],
      hi: ["दूध/खाना खिलाते समय या चुप कराने के लिए मोबाइल स्क्रीन न दिखाएं (१८ माह तक शून्य स्क्रीन)।", "शिशु के पास तेज़ चिल्लाहट या तनावपूर्ण आवाज़ से बचें।"],
      mr: ["बाळाला भरवताना किंवा शांत करण्यासाठी मोबाईल दाखवू नका (१८ महिन्यांपर्यंत शून्य स्क्रीन).", "बाळाजवळ मोठे ओरडणे किंवा ताणपूर्ण आवाज टाळा."],
      te: ["పాలు/ఆహారం తినిపించేటప్పుడు మొబైల్ స్క్రీన్ చూపించవద్దు (18 నెలల వరకు జీరో స్క్రీన్).", "శిశువు దగ్గర గట్టిగా అరవడం లేదా కోపంగా శబ్దాలు చేయడం మానుకోండి."],
      ta: ["பால்/உணவு ஊட்டும்போது மொபைல் திரை காட்டாதீர்கள் (18 மாதத்திற்குள் பூஜ்யம் திரை).", "குழந்தை அருகே உரத்த குரலில் சத்தமிடுவதைத் தவிர்க்கவும்."],
      ml: ["ഭക്ഷണം നൽകുമ്പോൾ മൊബൈൽ ഫോൺ കാണിക്കരുത് (18 മാസം വരെ സ്ക്രീൻ ഒഴിവാക്കുക).", "കുഞ്ഞിന് സമീപം ഉച്ചത്തിലുള്ള ബഹളങ്ങൾ ഒഴിവാക്കുക."],
      en: ["Zero mobile screens during feeding or crying (under 18 months).", "Avoid loud arguments or sudden startling noises near the cradle."]
    },
    screenAntidote: {
      kn: "ಮೊಬೈಲ್ ಬದಲಿಗೆ ಕಿರುಗೆಜ್ಜೆ ಶಬ್ದ, ಬಣ್ಣದ ಬಟ್ಟೆ ಚೆಂಡು, ಹೂವು ತೋರಿಸುವುದು ಮತ್ತು ಈ ಪೋರ್ಟಲ್‌ನ ಆಡಿಯೋ ಮಂತ್ರವನ್ನು ಫೋನ್ ದೂರ ಇಟ್ಟು ಕೇಳಿಸಿ.",
      hi: "स्क्रीन के बजाय घुंघरू की हल्की ध्वनि, सूती रंगीन गेंद और इस पोर्टल का ऑडियो मंत्र फोन दूर रखकर सुनाएं।",
      mr: "मोबाईलऐवजी खुळखुळा, मऊ रंगीत कापडी चेंडू आणि या पोर्टलवरील ऑडिओ मंत्र फोन दूर ठेवून ऐकवा.",
      te: "మొబైల్ బదులు గజ్జెల శబ్దం, రంగుల గుడ్డ బంతి చూపించండి మరియు ఈ పోర్టల్ ఆడియో మంత్రాన్ని ఫోన్ దూరంగా ఉంచి వినిపించండి.",
      ta: "திரைக்குப் பதிலாக கிலுகிலுப்பை ஓசை, வண்ணத் துணிப் பந்து காட்டி, தொலைபேசியைத் தள்ளி வைத்து மந்திர ஒலியைக் கேட்கச் செய்யுங்கள்.",
      ml: "സ്ക്രീനിന് പകരം കിലുക്കാംപെട്ടിയും നിറമുള്ള പന്തും ഉപയോഗിക്കുക; ഫോൺ അകലെ വെച്ച് മന്ത്രം കേൾപ്പിക്കുക.",
      en: "Replace screens with cloth rattle sounds, peek-a-boo, sunlight tree-shadow watching, and face-down audio mantra playback."
    },
    recommendedActivities: {
      kn: ["ಬೆಳಗಿನ ಸೂರ್ಯನ ಮೃದು ಕಿರಣ ದರ್ಶನ", "ತಲೆ-ಪಾದ ಎಣ್ಣೆ ಮಸಾಜ್ + ಲೋರಿ ಹಾಡು", "ಕನ್ನಡಿ-ನಗು ಮತ್ತು ಸ್ಪರ್ಶದ ಆಟ"],
      hi: ["प्रातःकालीन कोमल धूप दर्शन", "अभ्यंग मालिश + लोरी गायन", "दर्पण मुस्कान एवं कोमल स्पर्श खेल"],
      mr: ["सकाळचे कोवळे ऊन दर्शन", "अभ्यंग मालिश + अंगाई गीत", "आरशात हसणे व स्पर्श खेळ"],
      te: ["ఉదయపు లేత ఎండ దర్శనం", "నూనె మర్దన + లాలిపాట", "అద్దం నవ్వు మరియు స్పర్శ ఆటలు"],
      ta: ["இளங்காலை சூரிய ஒளி தரிசனம்", "எண்ணெய் மசாஜ் + தாலாட்டு", "கண்ணாடி புன்னகை மற்றும் தொடுதல் விளையாட்டு"],
      ml: ["ഇളം വെയിൽ കൊള്ളൽ", "എണ്ണ തേച്ച് തടവലും താരാട്ടും", "കണ്ണാടി നോക്കി ചിരിക്കൽ"],
      en: ["Morning gentle sunlight", "Warm Abhyanga massage + Lori chant", "Mirror smile & tactile rattle play"]
    },
    vedicSamskara: {
      kn: "ನಾಮಕರಣ, ನಿಷ್ಕ್ರಮಣ ಮತ್ತು ಅನ್ನಪ್ರಾಶನ ಸಂಸ್ಕಾರದ ಸ್ಮರಣೆ ಹಾಗೂ ರಕ್ಷಾ ತಿಲಕ.",
      hi: "नामकरण, निष्क्रमण एवं अन्नप्राशन संस्कार स्मरण तथा कोमल रक्षा तिलक।",
      mr: "नामकरण, निष्क्रमण आणि अन्नप्राशन संस्कार व सौम्य रक्षा टिळा.",
      te: "నామకరణం, నిష్క్రమణ మరియు అన్నప్రాశన సంస్కార స్మరణ.",
      ta: "நாமகரணம், நிஷ்கிரமணம் மற்றும் அன்னபிராசனம் பண்பாட்டுச் சடங்கு.",
      ml: "നാമകരണം, നിഷ്ക്രമണം, അന്നപ്രാശനം സംസ്കാരങ്ങൾ.",
      en: "Namakarana (Naming), Nishkramana (Sun outing) & Annaprashana gratitude."
    },
    gameMechanicTitle: {
      kn: "ಸ್ಪರ್ಶ ಮತ್ತು ಶ್ರವಣ ಆನಂದ ಯಾತ್ರೆ",
      hi: "स्नेह स्पर्श एवं मधुर ध्वनि यात्रा",
      mr: "स्पर्श आणि स्वर आनंद यात्रा",
      te: "స్పర్శ మరియు మధుర స్వర యాత్ర",
      ta: "அன்புத் தொடுதல் & ஒலிப் பயணம்",
      ml: "സ്നേഹ സ്പർശനവും സ്വര യാത്രയും",
      en: "Touch & Lullaby Bonding Streak"
    }
  },
  toddler_1_3y: {
    id: "toddler_1_3y",
    bracketIndex: 1,
    ageRangeLabel: {
      kn: "೧ – ೩ ವರ್ಷ (ಬಾಲ್ಯಾರಂಭ)",
      hi: "१ – ३ वर्ष (प्रारंभिक बाल्यावस्था)",
      mr: "१ – ३ वर्षे (बाल्यारंभ)",
      te: "1 – 3 సంవత్సరాలు (బాల్యారంభం)",
      ta: "1 – 3 வயது (மழலைப் பருவம்)",
      ml: "1 – 3 വയസ്സ് (ബാല്യാരംഭം)",
      en: "1 – 3 Years (Toddlerhood)"
    },
    sanskritStageTitle: {
      kn: "ಬಾಲ್ಯ ಕುತೂಹಲ ಮತ್ತು ಭಾವನೆಗಳ ಪರಿಚಯ",
      hi: "बाल कौतूहल एवं भावनात्मक संतुलन",
      mr: "बाल कुतूहल आणि भावना ओळख",
      te: "బాల కుతూహలం మరియు భావోద్వేగ వికాసం",
      ta: "மழலை ஆர்வம் மற்றும் உணர்வுப் புரிதல்",
      ml: "ബാല കൗതുകവും ഭാവനാ വികാസവും",
      en: "Balyavastha · Big Feelings & Joyful Words"
    },
    attentionSpanMins: 5,
    focusTimerMins: 5,
    roleMode: {
      kn: "ಪೋಷಕರು ಜೊತೆಯಾಗಿ ಆಡುವ ಸ್ಟಿಕ್ಕರ್-ಸ್ಟಾರ್ ಆಟ",
      hi: "माता-पिता के साथ स्टिकर-स्टार सह-खेल मोड",
      mr: "पालकांसोबत खेळण्याचा स्टिकर-स्टार मोड",
      te: "తల్లిదండ్రులతో ఆడే స్టిక్కర్-స్టార్ గేమ్",
      ta: "பெற்றோருடன் விளையாடும் நட்சத்திர ஆட்டம்",
      ml: "മാതാപിതാക്കളോടൊപ്പമുള്ള സ്റ്റിക്കർ-സ്റ്റാർ കളി",
      en: "Parent + Toddler Star-Sticker Co-Play"
    },
    innerWorldDesc: {
      kn: "೧-೩ ವರ್ಷದ ಮಕ್ಕಳಲ್ಲಿ 'ದೊಡ್ಡ ಭಾವನೆಗಳು, ಆದರೆ ಕಡಿಮೆ ಪದಗಳು' ಇರುತ್ತವೆ. ಗಮನ ೩-೬ ನಿಮಿಷ ಮಾತ್ರ. ಅವರು ಪೋಷಕರ ಪ್ರತಿಯೊಂದು ನಡೆಯನ್ನೂ ಅನುಕರಿಸುತ್ತಾರೆ.",
      hi: "१-३ वर्ष के बच्चों में 'बड़ी भावनाएं, कम शब्द' होते हैं। ध्यान केवल ३-६ मिनट रहता है और वे माता-पिता की हर आदत की नकल करते हैं।",
      mr: "१-३ वर्षांच्या मुलांमध्ये 'मोठ्या भावना पण कमी शब्द' असतात. लक्ष ३-६ मिनिटे राहते आणि ते पालकांचे अनुकरण करतात.",
      te: "1-3 ఏళ్ల పిల్లల్లో 'పెద్ద భావాలు, తక్కువ మాటలు' ఉంటాయి. ఏకాగ్రత 3-6 నిమిషాలు మాత్రమే ఉంటుంది. వారు పెద్దలనే అనుకరిస్తారు.",
      ta: "1-3 வயதுக் குழந்தைகளிடம் பெரிய உணர்வுகளும் குறைந்த சொற்களும் இருக்கும். கவனம் 3-6 நிமிடம் மட்டுமே. பெற்றோரைப் போலவே நடிப்பார்கள்.",
      ml: "1-3 വയസ്സിൽ 'വലിയ വികാരങ്ങളും കുറഞ്ഞ വാക്കുകളും' ആണുണ്ടാവുക. ശ്രദ്ധ 3-6 മിനിറ്റ് മാത്രം.",
      en: "Toddlers carry huge emotions with limited vocabulary and a 3–6 minute attention span; they mirror their parents' phone habits and tone instantly."
    },
    howParentsTreat: {
      kn: [
        "ಮಗು ಹಠ ಮಾಡಿದಾಗ ಕೋಪಗೊಳ್ಳದೆ ಮಂಡಿಯೂರಿ ಕಣ್ಣಿನ ಎತ್ತರಕ್ಕೆ ಬಂದು: 'ನಿನಗೆ ಕೋಪ ಬಂದಿದೆಯಾ? ಅಮ್ಮ ಜೊತೆಗಿದ್ದೇನೆ' ಎಂದು ಭಾವನೆಗೆ ಹೆಸರು ಕೊಡಿ (Connect before Correct).",
        "ಒಟ್ಟಾರೆ ಆದೇಶ ನೀಡದೆ ೨ ಸುಲಭ ಆಯ್ಕೆ ಕೊಡಿ ('ನೀಲಿ ಬಟ್ಟಲು ಬೇಕಾ, ಕೆಂಪು ಬಟ್ಟಲು ಬೇಕಾ?') — ಇದರಿಂದ ಹಠ ಶೇ.೭೦ ರಷ್ಟು ಕಡಿಮೆಯಾಗುತ್ತದೆ.",
        "ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತಾ ೨ ಸಾಲಿನ 'ವಕ್ರತುಂಡ ಮಹಾಕಾಯ' ಹಾಡಿಸುವುದರಿಂದ ಮಾತಿನ ಸ್ಪಷ್ಟತೆ ಮತ್ತು ಸಂತೋಷ ಹೆಚ್ಚುತ್ತದೆ."
      ],
      hi: [
        "बच्चा ज़िद करे तो डांटें नहीं; घुटनों के बल बैठकर कहें — 'तुम्हें गुस्सा आया है न? माँ पास है।' पहले जोड़ें, फिर समझाएं।",
        "सीधे हुक्म के बजाय दो सरल विकल्प दें ('नीली कटोरी लोगे या पीली?') — इससे ज़िद तुरंत कम होती है।",
        "ताली बजाते हुए २ पंक्ति का 'वक्रतुंड महाकाय' साथ गाएं; इससे वाणी और आनंद दोनों खिलते हैं।"
      ],
      mr: [
        "बाळ हट्ट करत असल्यास रागावण्याऐवजी खाली वाकून म्हणा — 'तुला राग आला का? आई जवळ आहे.' आधी भावना समजून घ्या.",
        "थेट आज्ञेऐवजी २ छोटे पर्याय द्या ('निळा कप हवा की पिवळा?') — यामुळे हट्ट लगेच कमी होतो.",
        "टाळ्या वाजवत २ ओळींचा 'वक्रतुंड महाकाय' श्लोक सोबत म्हणा; यामुळे उच्चार स्पष्ट होतात."
      ],
      te: [
        "పాప/బాబు మారాం చేసినప్పుడు అరవకుండా మోకరిల్లి కళ్ళలోకి చూస్తూ 'నీకు కోపం వచ్చిందా?' అని భావానికి పేరు పెట్టండి.",
        "నేరుగా ఆజ్ఞాపించకుండా 2 చిన్న ఎంపికలు ఇవ్వండి ('నీలం కప్పు కావాలా, పసుపు కప్పు కావాలా?').",
        "చప్పట్లు కొడుతూ 2 లైన్ల 'వక్రతుండ మహాకాయ' శ్లోకం కలిసి పాడటం వల్ల మాట స్పష్టత పెరుగుతుంది."
      ],
      ta: [
        "குழந்தை அடம்பிடிக்கும்போது கோபப்படாமல் மண்டியிட்டு கண் பார்த்து 'உனக்கு கோபமா?' என உணர்வைச் சொல்லி அணைத்துக் கொள்ளுங்கள்.",
        "நேரடி கட்டளைக்குப் பதிலாக 2 எளிய தேர்வுகள் கொடுங்கள் ('நீலத் தட்டா, சிவப்புத் தட்டா?') — அடம் குறையும்.",
        "கைதட்டியபடி 2 வரி 'வக்ரதுண்ட மகாகாய' பாடுவது பேச்சுத் தெளிவை அதிகரிக்கும்."
      ],
      ml: [
        "കുട്ടി വാശി പിടിക്കുമ്പോൾ ദേഷ്യപ്പെടാതെ മുട്ടുകുത്തി ഇരുന്ന് വികാരത്തിന് പേര് നൽകുക — 'നിനക്ക് സങ്കടമായോ?'",
        "നേരിട്ടുള്ള ആജ്ഞയ്ക്ക് പകരം 2 ചെറിയ തിരഞ്ഞെടുപ്പുകൾ നൽകുക ('ചുവന്ന പന്തോ നീല പന്തോ?')",
        "കൈകൊട്ടി 'വക്രതുണ്ഡ മഹാകായ' ചെറിയ ശ്ലോകം പാടിപ്പിക്കുക."
      ],
      en: [
        "Connect before you correct: kneel to eye level during tantrums and name the emotion kindly ('You feel frustrated!') before setting calm boundaries.",
        "Offer two small healthy choices ('Red shirt or blue shirt?') instead of rigid orders to respect growing autonomy.",
        "Turn morning greetings into a clapping rhythm game with short Sanskrit two-liners to boost speech fluency."
      ]
    },
    avoidPitfalls: {
      kn: ["ಊಟ ಮಾಡಿಸುವಾಗ ಕಾರ್ಟೂನ್ ಅಥವಾ ಫೋನ್ ತೋರಿಸುವುದು ಅತ್ಯಂತ ಹಾನಿಕರ — ಇದರಿಂದ ಜೀರ್ಣಕ್ರಿಯೆ ಮತ್ತು ಮಾತಿನ ಬೆಳವಣಿಗೆ ನಿಧಾನವಾಗುತ್ತದೆ.", "'ಕೆಟ್ಟ ಮಗು' ಎಂದು ಹಣೆಪಟ್ಟಿ ಕಟ್ಟಬೇಡಿ."],
      hi: ["खाना खिलाते समय कार्टून या मोबाइल दिखाना बंद करें — इससे भूख का प्राकृतिक संकेत और बोलने की गति धीमी होती है।", "'गंदा बच्चा' जैसे लेबल न लगाएं।"],
      mr: ["जेवण भरवताना मोबाईल/कार्टून दाखवणे पूर्ण टाळा — त्यामुळे नैसर्गिक भूक व बोलण्याची क्षमता मंदावते.", "'वाईट मूल' असे कधीही म्हणू नका."],
      te: ["భోజనం పెట్టేటప్పుడు ఫోన్/కార్టూన్లు అస్సలు చూపించవద్దు — ఇది మాటల అభివృద్ధిని నెమ్మదిస్తుంది.", "'చెడు పిల్ల' అని లేబుల్ చేయవద్దు."],
      ta: ["உணவு ஊட்டும்போது கார்ட்டூன்/மொபைல் காட்டுவதை முற்றிலும் தவிருங்கள் — அது பேச்சு வளர்ச்சியைப் பாதிக்கும்.", "'கெட்ட குழந்தை' என முத்திரை குத்தாதீர்கள்."],
      ml: ["ഭക്ഷണം നൽകുമ്പോൾ മൊബൈൽ/കാർട്ടൂൺ കാണിക്കരുത് — ഇത് സംസാരശേഷി കുറയ്ക്കും.", "'മോശം കുട്ടി' എന്ന് വിളിക്കരുത്."],
      en: ["NEVER hand over phones during meals — screen hypnosis blocks chewing awareness and delays expressive speech.", "Never label a toddler 'bad' or 'naughty'."]
    },
    screenAntidote: {
      kn: "ಮಗು ಫೋನ್ ಕೇಳಿದಾಗ: 'ನಮ್ಮ ೧೦೦ ದಿನಗಳ ಸ್ಟಾರ್ ಜಾರ್' ಆಟ ತೋರಿಸಿ — ಆಟಿಕೆ ಎತ್ತಿಟ್ಟರೆ ಅಥವಾ ಜತೆಗೆ ೩೦ ಸೆಕೆಂಡ್ ಮಂತ್ರ ಹೇಳಿದರೆ ೧ ಸ್ಟಾರ್ ಅಂಟಿಸುವ ಚಮತ್ಕಾರ ಮಾಡಿ.",
      hi: "जब बच्चा फोन मांगे: 'मैजिक स्टार जार' गेम खेलें — खिलौने समेटने या ताली बजाकर श्लोक गाने पर १ चमकता सितारा कार्ड पर चिपकाएं।",
      mr: "मुलाने मोबाईल मागितल्यास 'स्टार जार' खेळ खेळा — खेळणी जागच्या जागी ठेवल्यास किंवा श्लोक म्हटल्यास १ स्टार चिकटवा.",
      te: "పిల్లలు ఫోన్ అడిగినప్పుడు 'మ్యాజిక్ స్టార్ చార్ట్' ఆట ఆడండి — బొమ్మలు సర్దడం లేదా శ్లోకం పాడితే 1 స్టార్ అంటించండి.",
      ta: "குழந்தை போன் கேட்டால் 'ஸ்டார் ஜார்' விளையாட்டு ஆடுங்கள் — பொம்மைகளை அடுக்கினால் அல்லது பாட்டுப் பாடினால் 1 நட்சத்திரம் ஒட்டுங்கள்.",
      ml: "ഫോൺ ചോദിക്കുമ്പോൾ 'സ്റ്റാർ ജാർ' കളി കളിക്കാം — കളിപ്പാട്ടങ്ങൾ അടുക്കിയാൽ ഒരു നക്ഷത്ര സ്റ്റിക്കർ നൽകൂ.",
      en: "Swap phone demands for a tactile 'Magic Star Jar': completing a toy-tidy or clapping 2-line chant earns a shiny star on the fridge."
    },
    recommendedActivities: {
      kn: ["ಮರದ ಬ್ಲಾಕ್ ಜೋಡಣೆ & ಮಣ್ಣು/ಹಿಟ್ಟಿನ ಆಟ", "ಪ್ರಾಣಿಗಳ ನಡಿಗೆ (ಆನೆ-ಕಪ್ಪೆ ಜಂಪ್) ದೈಹಿಕ ಆಟ", "ಚಿತ್ರ ಪುಸ್ತಕದಲ್ಲಿ ಕಥೆ ಹೇಳುವಿಕೆ"],
      hi: ["लकड़ी के ब्लॉक एवं आटे/मिट्टी से आकृतियां बनाना", "पशु-चाल खेल (मेढक कूद, हाथी चाल)", "चित्र पुस्तक से कहानी संवाद"],
      mr: ["लाकडी ठोकळे आणि मातीचे गोळे बनवणे", "प्राण्यांसारखे चालणे-उड्या मारणे", "चित्र पुस्तकातून गोष्टी सांगणे"],
      te: ["చెక్క బ్లాకులు మరియు క్లే ఆటలు", "జంతువుల నడక ఆట (కప్ప గెంతు, ఏనుగు నడక)", "బొమ్మల పుస్తక కథలు"],
      ta: ["மரக் கட்டைகள் அடுக்குதல் & களிமண் உருவம்", "விலங்கு நடை விளையாட்டு (தவளைக் குதி)", "படப் புத்தகக் கதை சொல்லல்"],
      ml: ["മരക്കട്ടകൾ അടുക്കലും കളിമൺ രൂപങ്ങളും", "മൃഗങ്ങളെപ്പോലെ ചാടലും നടക്കലും", "ചിത്രകഥാ പുസ്തക വായന"],
      en: ["Wooden stacking blocks & dough sculpting", "Animal-walk movement (frog hop, bear crawl)", "Picture-book pointing & rhythmic clapping"]
    },
    vedicSamskara: {
      kn: "ಚೂಡಾಕರ್ಮ ಮತ್ತು ಪ್ರಾತಃ 'ಕರಾಗ್ರೇ ವಸತೇ ಲಕ್ಷ್ಮೀ' ಹಸ್ತದರ್ಶನ ಅಭ್ಯಾಸ.",
      hi: "चूड़ाकर्म एवं प्रातः 'कराग्रे वसते लक्ष्मी' हथेली दर्शन का मधुर अभ्यास।",
      mr: "चूडाकर्म आणि सकाळी 'कराग्रे वसते लक्ष्मी' हात पाहण्याचा गोड संस्कार.",
      te: "చూడాకర్మ మరియు ఉదయాన్నే 'కరాగ్రే వసతే లక్ష్మీ' అరచేతి దర్శన అలవాటు.",
      ta: "சூடாகர்மம் மற்றும் காலை 'கராக்ரே வசதே லக்ஷ்மி' கை பார்க்கும் பழக்கம்.",
      ml: "ചൂഡാകർമ്മവും രാവിലെ 'കരാഗ്രേ വസതേ ലക്ഷ്മി' കൈ നോക്കലും.",
      en: "Chudakarma readiness & playful morning 'Karagre Vasate Lakshmi' palm-gazing."
    },
    gameMechanicTitle: {
      kn: "ಚಪ್ಪಾಳೆ ಮತ್ತು ಸ್ಟಾರ್ ಬ್ಯಾಡ್ಜ್ ಆಟ",
      hi: "ताली एवं स्टार स्टिकर खेल",
      mr: "टाळी आणि स्टार बॅज खेळ",
      te: "చప్పట్లు & స్టార్ స్టిక్కర్ గేమ్",
      ta: "கைதட்டல் & நட்சத்திர முத்திரை",
      ml: "കൈകൊട്ടും സ്റ്റാർ സ്റ്റിക്കർ കളിയും",
      en: "Clap & Star-Jar Sticker Quest"
    }
  },
  preschool_3_5y: {
    id: "preschool_3_5y",
    bracketIndex: 2,
    ageRangeLabel: {
      kn: "೩ – ೫ ವರ್ಷ (ವಿದ್ಯಾರಂಭ ಪೂರ್ವ ಬಾಲ್ಯ)",
      hi: "३ – ५ वर्ष (पूर्व-विद्यालय / विद्यारंभ)",
      mr: "३ – ५ वर्षे (विद्यारंभ टप्पा)",
      te: "3 – 5 సంవత్సరాలు (విద్యారంభ దశ)",
      ta: "3 – 5 வயது (வித்யாரம்ப பருவம்)",
      ml: "3 – 5 വയസ്സ് (വിദ്യാരംഭ ഘട്ടം)",
      en: "3 – 5 Years (Preschool & Vidyarambha)"
    },
    sanskritStageTitle: {
      kn: "ಅಕ್ಷರಾಭ್ಯಾಸ, ಕಲ್ಪನಾ ಶಕ್ತಿ ಮತ್ತು ಪಂಚತಂತ್ರ ಕುತೂಹಲ",
      hi: "विद्यारंभ, कल्पना शक्ति एवं पंचतंत्र जिज्ञासा",
      mr: "अक्षराभ्यास, कल्पनाशक्ती आणि गोष्टींची गोडी",
      te: "అక్షరాభ్యాసం, కల్పనాశక్తి మరియు పంచతంత్ర జిజ్ఞాస",
      ta: "எழுத்தறிவு, கற்பனை வளம் மற்றும் கதை ஆர்வம்",
      ml: "അക്ഷരാഭ്യാസവും ഭാവനാ കൗതുകവും",
      en: "Vidyarambha · Storytelling & Wonder Age"
    },
    attentionSpanMins: 12,
    focusTimerMins: 10,
    roleMode: {
      kn: "ಪೋಷಕರೊಂದಿಗೆ ಕಥೆ-ಮಂತ್ರ ಸಾಹಸ ಆಟ",
      hi: "माता-पिता के साथ कहानी-मंत्र साहसिक अभियान",
      mr: "पालकांसोबत गोष्ट-मंत्र साहसी खेळ",
      te: "తల్లిదండ్రులతో కథ-మంత్ర సాహస ఆట",
      ta: "பெற்றோருடன் கதை-மந்திர சாகச விளையாட்டு",
      ml: "മാതാപിതാക്കളോടൊപ്പമുള്ള കഥ-മന്ത്ര സാഹസികത",
      en: "Parent-Guided Story & Explorer Quest"
    },
    innerWorldDesc: {
      kn: "ಈ ವಯಸ್ಸಿನಲ್ಲಿ ಮಕ್ಕಳ ಕಲ್ಪನಾ ಲೋಕ ಅತ್ಯಂತ ವಿಶಾಲವಾಗಿರುತ್ತದೆ; ೮-೧೪ ನಿಮಿಷ ಏಕಾಗ್ರತೆ ಮತ್ತು ಸಾವಿರಾರು 'ಯಾಕೆ?' ಪ್ರಶ್ನೆಗಳು ಹುಟ್ಟುತ್ತವೆ.",
      hi: "इस आयु में कल्पना की उड़ान असीम होती है; ध्यान ८-१४ मिनट टिकता है और हज़ारों 'क्यों-कैसे?' वाले प्रश्न उठते हैं।",
      mr: "या वयात कल्पनाशक्ती अफाट असते; लक्ष ८-१४ मिनिटे टिकते आणि मुले शेकडो 'का व कसे?' प्रश्न विचारतात.",
      te: "ఈ వయసులో ఊహాలోకం విశాలంగా ఉంటుంది; 8-14 నిమిషాల ఏకాగ్రతతో ఎన్నో 'ఎందుకు?' ప్రశ్నలు వేస్తారు.",
      ta: "இப்பருவத்தில் கற்பனைத் திறன் மிக அதிகம்; 8-14 நிமிடம் கவனம் நிலைக்கும்; 'ஏன், எப்படி?' என ஆயிரம் கேள்விகள் பிறக்கும்.",
      ml: "ഈ പ്രായത്തിൽ ഭാവനാലോകം വലുതാണ്; 8-14 മിനിറ്റ് ശ്രദ്ധയോടെ 'എന്തുകൊണ്ട്?' എന്ന ചോദ്യങ്ങൾ ഉയരും.",
      en: "Ages 3–5 overflow with imagination, an 8–14 minute focus window, and endless 'Why?' curiosity ideal for Panchatantra storytelling and Aksharabhyasam."
    },
    howParentsTreat: {
      kn: [
        "ಪ್ರತಿದಿನ ಮಲಗುವ ಮುನ್ನ ೧೦ ನಿಮಿಷ ರಾಮಾಯಣ, ಬಾಲ ಹನುಮಂತ ಅಥವಾ ಪಂಚತಂತ್ರದ ಸಣ್ಣ ಕಥೆ ಹೇಳಿ; ಕಥೆಯ ನಡುವೆ 'ಮುಂದೇನಾಯ್ತು ಹೇಳು?' ಎಂದು ಕೇಳಿ.",
        "ಮಗುವಿನ 'ಯಾಕೆ?' ಪ್ರಶ್ನೆಗಳಿಗೆ ತಾಳ್ಮೆಯಿಂದ ಉತ್ತರಿಸಿ ಅಥವಾ ಒಟ್ಟಿಗೆ ಕಂಡುಹಿಡಿಯುವ ಆಟವಾಡಿ — ಇದೇ ಭವಿಷ್ಯದ ಬುದ್ಧಿಮತ್ತೆಗೆ ಬುನಾದಿ.",
        "ರಂಗೋಲಿ ಚುಕ್ಕಿ ಜೋಡಿಸುವುದು ಮತ್ತು ತಟ್ಟೆಯ ಅಕ್ಕಿಯ ಮೇಲೆ ಬೆರಳಿನಿಂದ ಅಕ್ಷರ ಬರೆಯುವ 'ಅಕ್ಷರಾಭ್ಯಾಸ' ಆಟ ಆಡಿಸಿ."
      ],
      hi: [
        "सोने से पहले १० मिनट बाल हनुमान या पंचतंत्र की छोटी कहानी सुनाएं और बीच में पूछें — 'अब आगे क्या हुआ होगा?'",
        "बच्चे के 'क्यों?' वाले सवालों को झिड़कें नहीं; साथ मिलकर उत्तर खोजने से उनकी तार्किक बुद्धि प्रबल होती है।",
        "थाली में चावल बिछाकर उंगली से अक्षर लिखने और रंगोली के बिंदु जोड़ने का खेल खिलाएं।"
      ],
      mr: [
        "रात्री झोपण्यापूर्वी १० मिनिटे बाल हनुमान किंवा पंचतंत्राची गोष्ट सांगा आणि विचारा — 'पुढे काय झाले असेल बरं?'",
        "मुलांच्या प्रत्येक 'का?' प्रश्नाचे शांतपणे उत्तर द्या किंवा मिळून शोध घ्या; त्यामुळे विचारशक्ती वाढते.",
        "ताटात तांदूळ पसरून बोटाने अक्षरे गिरवण्याचा आणि रांगोळीचे ठिपके जोडण्याचा खेळ घ्या."
      ],
      te: [
        "పడుకునే ముందు 10 నిమిషాలు బాల హనుమాన్ లేదా పంచతంత్ర కథ చెప్పి, 'తర్వాత ఏమై ఉంటుంది?' అని అడగండి.",
        "పిల్లల 'ఎందుకు?' ప్రశ్నలకు విసుక్కోకుండా కలిసి సమాధానం వెతకండి — అదే భవిష్యత్ మేధస్సుకు పునాది.",
        "పళ్ళెంలో బియ్యం పోసి వేలితో అక్షరాలు రాయడం మరియు చుక్కల ముగ్గులు కలపడం ఆడించండి."
      ],
      ta: [
        "உறங்குவதற்கு முன் 10 நிமிடம் பால அனுமன் அல்லது பஞ்சதந்திர கதை சொல்லி, 'அடுத்து என்ன நடந்திருக்கும்?' எனக் கேளுங்கள்.",
        "குழந்தையின் 'ஏன்?' கேள்விகளுக்குப் பொறுமையாக பதில் சொல்லுங்கள் — இதுவே எதிர்கால அறிவின் அடித்தளம்.",
        "தாம்பாளத்தில் அரிசி பரப்பி விரலால் எழுதும் எழுத்தறிவு மற்றும் புள்ளிக் கோலம் போடும் விளையாட்டு ஆடுங்கள்."
      ],
      ml: [
        "ഉറങ്ങുന്നതിന് മുമ്പ് 10 മിനിറ്റ് ബാലഹനുമാൻ അല്ലെങ്കിൽ പഞ്ചതന്ത്ര കഥ പറഞ്ഞു കൊടുക്കൂ; ഇടയ്ക്ക് 'അടുത്തത് എന്താവും?' എന്ന് ചോദിക്കൂ.",
        "കുട്ടിയുടെ 'എന്തുകൊണ്ട്?' ചോദ്യങ്ങൾക്ക് ക്ഷമയോടെ മറുപടി നൽകുക.",
        "തളികയിൽ അരി നിരത്തി വിരൽകൊണ്ട് അക്ഷരം എഴുതുന്ന അക്ഷരാഭ്യാസ കളി കളിക്കുക."
      ],
      en: [
        "Spend 10 screen-free bedtime minutes narrating Bal Hanuman or Panchatantra stories, pausing to ask 'What do you think happened next?'.",
        "Treat every 'Why?' question with respect and playful co-discovery — never brush curiosity aside.",
        "Build fine-motor calm via Rangoli dot-joining, clay modeling, and rice-tray finger writing (Aksharabhyasam)."
      ]
    },
    avoidPitfalls: {
      kn: ["ವೇಗವಾಗಿ ಬದಲಾಗುವ ಶಾರ್ಟ್ಸ್/ಕಾರ್ಟೂನ್ ವಿಡಿಯೋಗಳಿಗೆ ಮಗುವನ್ನು ಒಂಟಿಯಾಗಿ ಬಿಡಬೇಡಿ — ಇದರಿಂದ ನಿಧಾನಗತಿಯ ಶಾಲಾ ಪಾಠ ಬೋರ್ ಎನಿಸುತ್ತದೆ.", "ಇತರ ಮಕ್ಕಳೊಂದಿಗೆ ಅಂಕ/ಮಾತು ಹೋಲಿಕೆ ಮಾಡಬೇಡಿ."],
      hi: ["तेज़ बदलने वाले शॉर्ट्स/कार्टून वीडियो अकेले न देखने दें — वरना धीमी पढ़ाई उबाऊ लगने लगती है।", "दूसरे बच्चों से तुलना कदापि न करें।"],
      mr: ["वेगाने बदलणारे शॉर्ट्स/कार्टून एकटे पाहू देऊ नका — त्यामुळे शांत वाचन कंटाळवाणे वाटू लागते.", "इतर मुलांशी तुलना टाळा."],
      te: ["వేగంగా మారే షార్ట్స్/కార్టూన్లు ఒంటరిగా చూడనివ్వకండి — దీనివల్ల చదువుపై ఆసక్తి తగ్గుతుంది.", "ఇతర పిల్లలతో పోల్చవద్దు."],
      ta: ["வேகமாக மாறும் ஷார்ட்ஸ்/கார்ட்டூன்களைத் தனியாகப் பார்க்க விடாதீர்கள் — அது பாடக் கவனத்தைக் குறைக்கும்.", "மற்ற குழந்தைகளுடன் ஒப்பிடாதீர்கள்."],
      ml: ["വേഗത്തിൽ മാറുന്ന ഷോർട്ട്സ്/കാർട്ടൂണുകൾ ഒറ്റയ്ക്ക് കാണാൻ അനുവദിക്കരുത്.", "മറ്റു കുട്ടികളുമായി താരതമ്യം ചെയ്യരുത്."],
      en: ["Avoid fast-cut Shorts/hyper-stimulating cartoons that shorten natural focus tolerance for real teachers and books.", "Avoid comparing speech or skills against cousins/neighbors."]
    },
    screenAntidote: {
      kn: "'ಸೂಪರ್ ಹನುಮಾನ್/ಸರಸ್ವತಿ ಕ್ವೆಸ್ಟ್' ರೂಪಿಸಿ: ದಿನದ ೧ ಕಥೆ ಕೇಳಿ, ಅದರ ಚಿತ್ರ ಬರೆದು, ನಮ್ಮ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಆಡಿಯೋ ಮಂತ್ರ ಜತೆ ಹಾಡಿದರೆ 'ಪುಟ್ಟ ಋಷಿ ಬ್ಯಾಡ್ಜ್' ಸಿಗುತ್ತದೆ!",
      hi: "'बाल हनुमान/सरस्वती क्वेस्ट' बनाएं: रोज़ ऑडियो मंत्र साथ गाकर कहानी का एक चित्र बनाने पर पोर्टल में 'नन्हा ऋषि बैज' अनलॉक होता है!",
      mr: "'बाल हनुमान/सरस्वती क्वेस्ट' खेळा: ऑडिओ मंत्र सोबत म्हणून गोष्टीचे चित्र काढल्यास पोर्टलवर 'छोटा ऋषी बॅज' मिळतो!",
      te: "'బాల హనుమాన్/సరస్వతి క్వెస్ట్': ఆడియో మంత్రం పాడి, కథకు సంబంధించిన బొమ్మ గీస్తే పోర్టల్‌లో 'చిన్నారి ఋషి బ్యాడ్జ్' వస్తుంది!",
      ta: "'பால அனுமன்/சரஸ்வதி க்வெஸ்ட்': ஒலி மந்திரம் பாடி கதையின் படம் வரைந்தால் போர்ட்டலில் 'சிறு ஞானி பேட்ஜ்' திறக்கும்!",
      ml: "ഓഡിയോ മന്ത്രം കൂടെ പാടി കഥയുടെ ചിത്രം വരച്ചാൽ പോർട്ടലിൽ 'ബാല ഋഷി ബാഡ്ജ്' ലഭിക്കും!",
      en: "Turn screen curiosity into a 'Little Sage Mission': listen to the 1-minute TTS mantra, act out today's Panchatantra scene, and tap your Day Badge in the portal."
    },
    recommendedActivities: {
      kn: ["ರಂಗೋಲಿ ಚುಕ್ಕಿ ಜೋಡಣೆ & ತಟ್ಟೆ ಅಕ್ಕಿ ಅಕ್ಷರಾಭ್ಯಾಸ", "ದ್ವಿಪಕ್ಷೀಯ ತಾಳ (ಚಪ್ಪಾಳೆ-ತೊಡೆ ಬಡಿತ ಲಯ)", "ಪ್ರಕೃತಿ ಬಣ್ಣ-ಆಕಾರ ಹುಡುಕಾಟ"],
      hi: ["रंगोली बिंदु मिलान एवं चावल की थाली पर अक्षराभ्यास", "ताली-थाप ताल खेल", "प्रकृति में रंग व आकृति खोज"],
      mr: ["रांगोळी ठिपके व तांदळावर बोटांचे अक्षराभ्यास", "टाळी-ताल लयबद्ध खेळ", "निसर्गातील रंग व आकार शोधणे"],
      te: ["చుక్కల ముగ్గులు & బియ్యంలో అక్షరాభ్యాసం", "చప్పట్లు-తాళం లయ ఆట", "ప్రకృతిలో రంగులు, ఆకారాలు వెతకడం"],
      ta: ["புள்ளிக் கோலம் & அரிசியில் எழுத்துப் பயிற்சி", "கைதட்டல் தாள விளையாட்டு", "இயற்கையில் நிறம்-வடிவம் தேடல்"],
      ml: ["കോലം വരയ്ക്കലും അരിയിൽ അക്ഷരാഭ്യാസവും", "കൈകൊട്ടി താളക്കളി", "പ്രകൃതിയിലെ നിറങ്ങളും രൂപങ്ങളും കണ്ടെത്തൽ"],
      en: ["Rangoli dot tracing & rice-tray letters", "Bilateral clapping rhythm game", "Backyard shape & leaf treasure hunt"]
    },
    vedicSamskara: {
      kn: "ವಿದ್ಯಾರಂಭ (ಅಕ್ಷರಾಭ್ಯಾಸ) ಹಾಗೂ 'ಸರಸ್ವತಿ ನಮಸ್ತುಭ್ಯಂ' ೨ ಸಾಲಿನ ಪಠಣ.",
      hi: "विद्यारंभ संस्कार तथा 'सरस्वती नमस्तुभ्यं' २ पंक्ति स्तुति अभ्यास।",
      mr: "विद्यारंभ संस्कार आणि 'सरस्वती नमस्तुभ्यं' २ ओळींचा सराव.",
      te: "విద్యారంభ సంస్కారం మరియు 'సరస్వతి నమస్తుభ్యం' 2 లైన్ల పఠనం.",
      ta: "வித்யாரம்பம் மற்றும் 'சரஸ்வதி நமஸ்துப்யம்' 2 வரிப் பாடல்.",
      ml: "വിദ്യാരംഭ സംസ്കാരവും 'സരസ്വതി നമസ്തുഭ്യം' പാരായണവും.",
      en: "Vidyarambha (Sacred First Letters) & daily 'Saraswati Namastubhyam' 2-liner."
    },
    gameMechanicTitle: {
      kn: "ಪುಟ್ಟ ಋಷಿ ಸಾಹಸ ನಕ್ಷೆ",
      hi: "नन्हा ऋषि साहसिक नक्शा",
      mr: "छोटा ऋषी साहसी नकाशा",
      te: "చిన్నారి ఋషి సాహస యాత్ర",
      ta: "சிறு ஞானி சாகசப் பயணம்",
      ml: "ബാല ഋഷി സാഹസിക യാത്ര",
      en: "Little Sage Treasure Map Quest"
    }
  },
  explorer_6_10y: {
    id: "explorer_6_10y",
    bracketIndex: 3,
    ageRangeLabel: {
      kn: "೬ – ೧೦ ವರ್ಷ (ಗುರುಕುಲ ಅನ್ವೇಷಕ)",
      hi: "६ – १० वर्ष (गुरुकुल अन्वेषक)",
      mr: "६ – १० वर्षे (गुरुकुल अन्वेषक)",
      te: "6 – 10 సంవత్సరాలు (గురుకుల అన్వేషక)",
      ta: "6 – 10 வயது (குருகுல ஆய்வாளர்)",
      ml: "6 – 10 വയസ്സ് (ഗുരുകുല പര്യവേക്ഷകൻ)",
      en: "6 – 10 Years (School Explorer)"
    },
    sanskritStageTitle: {
      kn: "ತರ್ಕ, ಆತ್ಮವಿಶ್ವಾಸ ಮತ್ತು ಪ್ರಯತ್ನದ ಗೌರವ",
      hi: "तर्क बुद्धि, आत्मविश्वास एवं प्रयास का सम्मान",
      mr: "तर्कबुद्धी, आत्मविश्वास आणि प्रयत्नांचे कौतुक",
      te: "తర్కబుద్ధి, ఆత్మవిశ్వాసం మరియు కృషికి గౌరవం",
      ta: "தர்க்க அறிவு, தன்னம்பிக்கை மற்றும் முயற்சி பாராட்டு",
      ml: "യുക്തിചിന്തയും ആത്മവിശ്വാസവും",
      en: "Gurukula Explorer · Logic, Mastery & Effort"
    },
    attentionSpanMins: 20,
    focusTimerMins: 15,
    roleMode: {
      kn: "೧೫ ನಿಮಿಷಗಳ ಕ್ವೆಸ್ಟ್ ಟೈಮರ್ + XP ಕಲೆಕ್ಷನ್ ಮೋಡ್",
      hi: "१५ मिनट क्वेस्ट टाइमर + XP संग्रह मोड",
      mr: "१५ मिनिटे क्वेस्ट टायमर + XP संकलन मोड",
      te: "15 నిమిషాల క్వెస్ట్ టైమర్ + XP కలెక్షన్ గేమ్",
      ta: "15 நிமிட க்வெஸ்ட் டைமர் + XP சேகரிப்பு ஆட்டம்",
      ml: "15 മിനിറ്റ് ക്വസ്റ്റ് ടൈമർ + XP ശേഖരണ മോഡ്",
      en: "15-Min Focus Quest + Streak XP Game"
    },
    innerWorldDesc: {
      kn: "೬-೧೦ ವರ್ಷದ ಮಗು ತಾರ್ಕಿಕ ಚಿಂತನೆ, ಸ್ನೇಹಿತರ ಮೆಚ್ಚುಗೆ ಮತ್ತು 'ನಾನೂ ಗೆಲ್ಲಬಲ್ಲೆ' ಎಂಬ ಆತ್ಮಗೌರವವನ್ನು ಅಪೇಕ್ಷಿಸುತ್ತದೆ. ಗಮನದ ಸಾಮರ್ಥ್ಯ ೧೫-೨೫ ನಿಮಿಷ ಇರುತ್ತದೆ.",
      hi: "६-१० वर्ष का बालक तार्किक सोच, मित्रों के बीच सम्मान और 'मैं कर सकता हूँ' की भावना चाहता है। ध्यान क्षमता १५-२५ मिनट होती है।",
      mr: "६-१० वर्षांचे मूल तार्किक विचार, मित्रांमधील स्थान आणि 'मी करू शकतो' हा आत्मविश्वास शोधते. एकाग्रता १५-२५ मिनिटे असते.",
      te: "6-10 ఏళ్ల పిల్లలు తార్కిక ఆలోచన, స్నేహితుల గుర్తింపు మరియు 'నేను చేయగలను' అనే ఆత్మవిశ్వాసాన్ని కోరుకుంటారు.",
      ta: "6-10 வயதுக் குழந்தைகள் தர்க்க அறிவு, நண்பர்களின் பாராட்டு மற்றும் 'என்னால் முடியும்' என்ற நம்பிக்கையைத் தேடுகிறார்கள்.",
      ml: "6-10 വയസ്സുള്ള കുട്ടികൾ യുക്തിപരമായ ചിന്തയും ആത്മവിശ്വാസവും ആഗ്രഹിക്കുന്നു. 15-25 മിനിറ്റ് ശ്രദ്ധ നിലനിൽക്കും.",
      en: "Middle childhood brings logical curiosity, peer comparison sensitivity, and a 15–25 minute study window powered by visible fairness and effort praise."
    },
    howParentsTreat: {
      kn: [
        "ಮಾರ್ಕ್ಸ್ ಅಥವಾ ರ್ಯಾಂಕ್‌ಗಿಂತ ಮಗುವಿನ 'ಪ್ರಯತ್ನ'ವನ್ನು ಹೊಗಳಿ ('ನೀನು ಇಂದು ಆ ಕಷ್ಟದ ಲೆಕ್ಕವನ್ನು ಬಿಡದೇ ಪ್ರಯತ್ನಿಸಿದ್ದು ತುಂಬಾ ಚೆನ್ನಾಗಿತ್ತು!').",
        "ಶಾಲೆಯಿಂದ ಬಂದ ತಕ್ಷಣ ೧ ಗಂಟೆ 'ಗ್ರೀನ್ ಟೈಮ್' (ಆಟ/ಪ್ರಕೃತಿ/ತಿಂಡಿ) ಕೊಡಿ, ಸ್ಕ್ರೀನ್ ಅಲ್ಲ — ಇದರಿಂದ ಸಂಜೆ ಓದು ಸುಲಭವಾಗುತ್ತದೆ.",
        "ಮಗುವಿಗೆ ಮನೆಯಲ್ಲಿ ಸಣ್ಣ ಜವಾಬ್ದಾರಿ ನೀಡಿ (ಉದಾ: ದೀಪಕ್ಕೆ ಹೂವು ತರುವುದು, ಅಜ್ಜ-ಅಜ್ಜಿಗೆ ನೀರು ಕೊಡುವುದು) ಮತ್ತು ಅದಕ್ಕೆ ಗೌರವ ತೋರಿ."
      ],
      hi: [
        "केवल अंकों के बजाय बच्चे के प्रयास की सराहना करें ('आज तुमने कठिन सवाल को हार माने बिना हल किया, यही असली जीत है!')।",
        "स्कूल से आने के बाद १ घंटा 'ग्रीन आउटडोर टाइम' रखें, मोबाइल नहीं — इससे शाम की पढ़ाई में मन लगता है।",
        "घर में एक सम्मानजनक छोटी ज़िम्मेदारी दें (जैसे पूजा के फूल सजाना या किताबें व्यवस्थित करना)।"
      ],
      mr: [
        "फक्त गुणांपेक्षा मुलाच्या प्रयत्नांचे कौतुक करा ('तू कठीण गणित न थकता सोडवण्याचा प्रयत्न केलास, हे खूप छान!').",
        "शाळेतून आल्यावर १ तास 'मैदानी किंवा मोकळा वेळ' द्या, मोबाईल नव्हे — यामुळे संध्याकाळचा अभ्यास छान होतो.",
        "घरातील एखादी छोटी जबाबदारी प्रेमाने द्या (उदा. देवाची फुले आणणे किंवा पुस्तके मांडणे)."
      ],
      te: [
        "మార్కుల కంటే పిల్లల 'ప్రయత్నాన్ని' మెచ్చుకోండి ('ఈ కష్టమైన లెక్కను వదలకుండా ప్రయత్నించడం నాకు ఎంతో నచ్చింది!').",
        "స్కూల్ నుండి వచ్చిన తర్వాత 1 గంట అవుట్‌డోర్ ఆటలు ఆడించండి, ఫోన్ కాదు.",
        "ఇంట్లో చిన్న గౌరవప్రదమైన బాధ్యత ఇవ్వండి (పూజకు పూలు తీసుకురావడం లేదా పుస్తకాలు సర్దడం)."
      ],
      ta: [
        "மதிப்பெண்களை விட குழந்தையின் முயற்சியைப் பாராட்டுங்கள் ('கஷ்டமான கணக்கை விடாமல் முயற்சி செய்தாய், அருமை!').",
        "பள்ளியில் இருந்து வந்ததும் 1 மணி நேரம் வெளி விளையாட்டு கொடுங்கள், மொபைல் அல்ல — மாலைப் படிப்பு எளிதாகும்.",
        "வீட்டில் சிறிய மரியாதைக்குரிய பொறுப்பு கொடுங்கள் (பூஜைப் பூ எடுத்தல், புத்தகங்களை அடுக்குதல்)."
      ],
      ml: [
        "മാർക്കിനേക്കാൾ കുട്ടിയുടെ പരിശ്രമത്തെ അഭിനന്ദിക്കുക ('പ്രയാസമുള്ള കണക്ക് തോൽക്കാതെ ശ്രമിച്ചത് വളരെ നന്നായി!').",
        "സ്കൂളിൽ നിന്ന് വന്നാൽ 1 മണിക്കൂർ പുറത്ത് കളിക്കാൻ അനുവദിക്കുക, മൊബൈൽ വേണ്ട.",
        "വീട്ടിലെ ചെറിയ ഉത്തരവാദിത്തങ്ങൾ സ്നേഹത്തോടെ ഏൽപ്പിക്കുക."
      ],
      en: [
        "Praise effort, strategy, and grit ('You stuck with that tricky puzzle!') over marks or innate talent so mistakes don't create exam fear.",
        "Protect 1 hour of outdoor 'Green Time' after school before homework begins.",
        "Give a meaningful daily family role (e.g., lighting the evening lamp or tending a plant) to cultivate quiet pride."
      ]
    },
    avoidPitfalls: {
      kn: ["'ನೀನು ಸೋಮಾರಿ / ನಿನ್ನ ಸಹೋದರನನ್ನು ನೋಡು' ಎಂಬ ಮಾತು ಮಗುವಿನ ಆತ್ಮವಿಶ್ವಾಸವನ್ನು ಮುರಿಯುತ್ತದೆ.", "ಸೋತಾಗ ಗೇಲಿ ಮಾಡಬೇಡಿ; 'ಈಗ ನಿನಗೆ ಇನ್ನೂ ಬಂದಿಲ್ಲ (Yet)' ಎಂಬ ಭರವಸೆ ನೀಡಿ."],
      hi: ["'तुम आलसी हो' या भाई-बहन से तुलना करने वाले शब्द बच्चे के आत्मबल को तोड़ देते हैं।", "असफलता पर मज़ाक न उड़ाएं; सिखाएं कि अभ्यास से सब संभव है।"],
      mr: ["'तू आळशी आहेस' किंवा इतर मुलांशी तुलना करणारे शब्द आत्मविश्वास कमी करतात.", "चूक झाल्यावर हसण्यापेक्षा 'सरावाने नक्की जमेल' असा विश्वास द्या."],
      te: ["'నువ్వు సోమరివి' అనడం లేదా అన్నదమ్ములతో పోల్చడం పిల్లల ఆత్మవిశ్వాసాన్ని దెబ్బతీస్తుంది.", "తప్పు జరిగినప్పుడు వెక్కిరించకండి."],
      ta: ["'நீ சோம்பேறி' என்பதோ சகோதரர்களுடன் ஒப்பிடுவதோ தன்னம்பிக்கையை உடைக்கும்.", "தோல்வியின் போது கேலி செய்யாதீர்கள்."],
      ml: ["'നീ മടിയനാണ്' എന്നോ മറ്റുള്ളവരുമായി താരതമ്യം ചെയ്തോ സംസാരിക്കരുത്.", "തെറ്റുകൾ വരുമ്പോൾ പരിഹസിക്കരുത്."],
      en: ["Avoid labeling ('lazy', 'careless') or comparing with siblings/toppers — comparison turns love into rivalry.", "Never mock early failure; cultivate a 'not yet' growth mindset."]
    },
    screenAntidote: {
      kn: "ವೀಡಿಯೋ ಗೇಮ್‌ನ 'ಲೆವೆಲ್-ಅಪ್' ಆಕರ್ಷಣೆಯನ್ನು ನಿಜಜೀವನಕ್ಕೆ ತನ್ನಿ: ೧೫ ನಿಮಿಷ ಏಕಾಗ್ರತೆ ಟೈಮರ್ + ಚೆಸ್/ಕೇರಂ/ಲಗೋರಿ ಆಟ + ಪೋರ್ಟಲ್ ಕ್ವೆಸ್ಟ್ ಮುಗಿಸಿದರೆ ವೀಕೆಂಡ್ ಕುಟುಂಬ ಬೋರ್ಡ್-ಗೇಮ್ ಸಮಯ ಗೆಲ್ಲುತ್ತಾರೆ!",
      hi: "वीडियो गेम के 'लेवल-अप' का मज़ा पढ़ाई में लाएं: १५ मिनट फोकस टाइमर + शतरंज/कैरम + पोर्टल क्वेस्ट पूरा करने पर 'हयग्रीव स्कॉलर लेवल' और सप्ताहांत पारिवारिक खेल मिलता है!",
      mr: "व्हिडिओ गेमसारखे 'लेव्हल-अप' अभ्यासात आणा: १५ मिनिटे फोकस टायमर + बुद्धिबळ/कॅरम + पोर्टल क्वेस्ट पूर्ण केल्यास नवीन बॅज मिळतो!",
      te: "వీడియో గేమ్ లాగే చదువును 'లెవెల్-అప్' చేయండి: 15 నిమిషాల ఫోకస్ టైమర్ + చెస్/క్యారమ్స్ + పోర్టల్ క్వెస్ట్ పూర్తి చేస్తే 'బాల మేధావి బ్యాడ్జ్' లభిస్తుంది!",
      ta: "வீடியோ கேம் போல 'லெவல்-அப்' முறையைப் படிப்பில் கொண்டு வாருங்கள்: 15 நிமிட கவன டைமர் + சதுரங்கம்/கேரம் + போர்ட்டல் க்வெஸ்ட் முடித்தால் பேட்ஜ் கிடைக்கும்!",
      ml: "വീഡിയോ ഗെയിം പോലെ 'ലെവൽ-അപ്പ്' രീതി പഠനത്തിൽ കൊണ്ടുവരൂ: 15 മിനിറ്റ് ഫോക്കസ് ടൈമർ + ചെസ്സ്/ക്യാരംസ് + പോർട്ടൽ ക്വസ്റ്റ്!",
      en: "Beat addictive mobile games using real-world gamification: a 15-minute Boss Focus Timer in our portal + Chess/Carrom/Lagori swaps passive screen time for earned XP!"
    },
    recommendedActivities: {
      kn: ["ಚದುರಂಗ (Chess), ಕೇರಂ ಮತ್ತು ಲಗೋರಿ/ಖೋ-ಖೋ", "ಸೂರ್ಯ ನಮಸ್ಕಾರ (೩-೫ ಸುತ್ತು) & ತಾಳ-ಸಂಗೀತ", "ಹೊಸ ಪದಗಳ/ಲೆಕ್ಕದ ಪಜಲ್ ಕಾರ್ಡ್‌ಗಳು"],
      hi: ["शतरंज (Chess), कैरम एवं आउटडोर लगोरी/खो-खो", "सूर्य नमस्कार (३-५ चक्र) एवं लयबद्ध संगीत", "गणित व शब्द पहेली चुनौतियां"],
      mr: ["बुद्धिबळ, कॅरम आणि मैदानी लगोरी/खो-खो", "सूर्य नमस्कार (३-५ फेऱ्या) व तबला/संगीत", "गणित आणि शब्द कोडी"],
      te: ["చదరంగం (Chess), క్యారమ్స్ మరియు అవుట్‌డోర్ ఆటలు", "సూర్య నమస్కారాలు (3-5) మరియు సంగీతం", "గణిత & పద పజిల్స్"],
      ta: ["சதுரங்கம் (Chess), கேரம் மற்றும் வெளி விளையாட்டுகள்", "சூரிய நமஸ்காரம் (3-5) மற்றும் இசைப் பயிற்சி", "கணித-வார்த்தை புதிர்கள்"],
      ml: ["ചെസ്സ്, ക്യാരംസ്, ഔട്ട്‌ഡോർ കളികൾ", "സൂര്യനമസ്കാരം (3-5) & സംഗീതം", "ഗണിത-പദ പസിലുകൾ"],
      en: ["Chess, Carrom & outdoor Lagori/badminton", "3–5 rounds Surya Namaskar + rhythm music", "Mental math puzzles & creative building"]
    },
    vedicSamskara: {
      kn: "ಶಿಸ್ತಿನ ಪ್ರಾತಃಸ್ಮರಣೆ ಮತ್ತು 'ಜ್ಞಾನಾನಂದಮಯಂ ದೇವಂ' ಹಯಗ್ರೀವ ಸ್ಮರಣಶಕ್ತಿ ಶ್ಲೋಕ.",
      hi: "प्रातःस्मरण एवं 'ज्ञानानन्दमयं देवं' हयग्रीव स्मरणशक्ति मंत्र अभ्यास।",
      mr: "प्रातःस्मरण आणि 'ज्ञानानन्दमयं देवं' हयग्रीव बुद्धिवर्धक श्लोक.",
      te: "ప్రాతఃస్మరణ మరియు 'జ్ఞానానందమయం దేవం' హయగ్రీవ విద్యా శ్లోకం.",
      ta: "காலைப் பிரார்த்தனை மற்றும் 'ஞானானந்தமயம் தேவம்' ஹயக்ரீவ ஸ்லோகம்.",
      ml: "പ്രഭാത സ്മരണയും 'ജ്ഞാനാനന്ദമയം ദേവം' ഹയഗ്രീവ മന്ത്രവും.",
      en: "Morning Discipline Habit & Hayagriva Wisdom Shloka ('Jnanananda Mayam Devam')."
    },
    gameMechanicTitle: {
      kn: "೧೫-ನಿಮಿಷ ಬಾಸ್ ಕ್ವೆಸ್ಟ್ & ಸ್ಟ್ರೀಕ್",
      hi: "१५-मिनट बॉस क्वेस्ट एवं स्ट्रीक",
      mr: "१५-मिनिटे बॉस क्वेस्ट व स्ट्रीक",
      te: "15 నిమిషాల బాస్ క్వెస్ట్ & స్ట్రీక్",
      ta: "15 நிமிட பாஸ் க்வெஸ்ட் & ஸ்ட்ரீக்",
      ml: "15-മിനിറ്റ് ബോസ് ക്വസ്റ്റ് & സ്ട്രീക്ക്",
      en: "15-Min Boss Quest & Streak Flame"
    }
  },
  warrior_11_15y: {
    id: "warrior_11_15y",
    bracketIndex: 4,
    ageRangeLabel: {
      kn: "೧೧ – ೧೫ ವರ್ಷ (ಕಿಶೋರ ಮತ್ತು ಯುದ್ಧವೀರ ಹಂತ)",
      hi: "११ – १५ वर्ष (किशोरावस्था / ब्रह्मचर्य ऊर्जा)",
      mr: "११ – १५ वर्षे (किशोरवय टप्पा)",
      te: "11 – 15 సంవత్సరాలు (కౌమార / కృషి దశ)",
      ta: "11 – 15 வயது (வளரிளம் பருவம்)",
      ml: "11 – 15 വയസ്സ് (കൗമാര ഘട്ടം)",
      en: "11 – 15 Years (Early Adolescence)"
    },
    sanskritStageTitle: {
      kn: "ಡೋಪಮೈನ್ ನಿಯಂತ್ರಣ, ಆತ್ಮಸಂಯಮ ಮತ್ತು ರಥದ ಸಾರಥಿ ತತ್ವ",
      hi: "रील्स डिटॉक्स, आत्मसंयम एवं कठोपनिषद् रथ सिद्धांत",
      mr: "रील्स डिटॉक्स, आत्मसंयम आणि रथ-सारथी तत्व",
      te: "రీల్స్ డిటాక్స్, ఆత్మసంయమనం మరియు రథసారథి తత్వం",
      ta: "ரீல்ஸ் டிடாக்ஸ், மனக் கட்டுப்பாடு மற்றும் ரத சாரதி தத்துவம்",
      ml: "റീൽസ് ഡിറ്റോക്സും ആത്മനിയന്ത്രണവും",
      en: "Brahmacharya Rising · Dopamine Detox & Willpower"
    },
    attentionSpanMins: 30,
    focusTimerMins: 25,
    roleMode: {
      kn: "ಸ್ವತಂತ್ರ RPG ಲೆವೆಲ್-ಅಪ್ + ೨೫-ನಿಮಿಷ ಡೀಪ್ ಫೋಕಸ್ ಗೇಮ್",
      hi: "स्वतंत्र RPG लेवल-अप + २५-मिनट डीप फोकस गेम",
      mr: "स्वतंत्र RPG लेव्हल-अप + २५-मिनिटे डीप फोकस गेम",
      te: "స్వతంత్ర RPG లెవెల్-అప్ + 25 నిమిషాల డీప్ ఫోకస్ గేమ్",
      ta: "சுய RPG லெவல்-அப் + 25 நிமிட ஆழ்ந்த கவன ஆட்டம்",
      ml: "സ്വതന്ത്ര RPG ലെവൽ-അപ്പ് + 25-മിനിറ്റ് ഫോക്കസ് ഗെയിം",
      en: "Solo RPG Level-Up + 25-Min Focus Boss Mode"
    },
    innerWorldDesc: {
      kn: "೧೧-೧೫ ವರ್ಷದಲ್ಲಿ ಭಾವನೆಗಳು ತೀವ್ರವಾಗುತ್ತವೆ ಮತ್ತು ಸ್ನೇಹಿತರ ಅಭಿಪ್ರಾಯ ಮುಖ್ಯವಾಗುತ್ತದೆ. ೩೦ ಸೆಕೆಂಡ್ ರೀಲ್ಸ್/ಶಾರ್ಟ್ಸ್ ಮೆದುಳಿನ ಗಮನವನ್ನು ಕದಿಯುತ್ತವೆ — ಇದನ್ನು ಗೆಲ್ಲಲು ಸ್ವಗೌರವ ಮತ್ತು ಸ್ಪಷ್ಟ ಗುರಿ ಬೇಕು.",
      hi: "११-१५ वर्ष में भावनाएं तीव्र होती हैं और साथियों की स्वीकृति बड़ी लगती है। ३० सेकंड के रील्स/शॉर्ट्स ध्यान भंग करते हैं — इसे जीतने के लिए सम्मानजनक मार्गदर्शन व स्पष्ट लक्ष्य आवश्यक है।",
      mr: "११-१५ वर्षांत भावना तीव्र होतात आणि मित्रांचे मत महत्त्वाचे वाटते. ३० सेकंदांचे रील्स लक्ष विचलित करतात — यावर मात करण्यासाठी स्वाभिमान व स्पष्ट ध्येय लागते.",
      te: "11-15 ఏళ్లలో భావోద్వేగాలు బలంగా ఉంటాయి. 30 సెకన్ల రీల్స్/షార్ట్స్ మెదడు ఏకాగ్రతను దెబ్బతీస్తాయి — దీన్ని జయించడానికి స్వీయ నియంత్రణ మరియు స్పష్టమైన లక్ష్యం అవసరం.",
      ta: "11-15 வயதில் உணர்வுகள் தீவிரமாகும்; நண்பர்களின் மதிப்பு முக்கியமாகத் தோன்றும். 30 நொடி ரீல்ஸ் கவனத்தைச் சிதறடிக்கும் — இதை வெல்ல சுயமரியாதையும் தெளிவான இலக்கும் அவசியம்.",
      ml: "11-15 വയസ്സിൽ വികാരങ്ങൾ തീവ്രമാകും. 30 സെക്കൻഡ് റീൽസ് ഏകാഗ്രത തകർക്കും — ഇത് മറികടക്കാൻ വ്യക്തമായ ലക്ഷ്യം വേണം.",
      en: "Between 11 and 15, emotional intensity peaks alongside sensitivity to peer status while 30-second Shorts/Reels hijack dopamine. Youth respond to respect as capable warriors, never nagging."
    },
    howParentsTreat: {
      kn: [
        "ಉಪದೇಶಕನಾಗಬೇಡಿ, 'ವಿಶ್ವಾಸಾರ್ಹ ತರಬೇತುದಾರ (Coach)' ಆಗಿ: 'ನೀನೇನು ಮಾಡಬೇಕು?' ಎಂದು ಆದೇಶಿಸುವ ಬದಲು 'ಇದನ್ನು ಹೇಗೆ ಪ್ಲಾನ್ ಮಾಡೋಣ?' ಎಂದು ಸಲಹೆ ಕೇಳಿ.",
        "ರಾತ್ರಿ ೯:೩೦ ನಂತರ ಫೋನ್‌ಗಳನ್ನು ಬೆಡ್‌ರೂಮ್ ಹೊರಗೆ ಚಾರ್ಜ್ ಮಾಡುವ 'ಕುಟುಂಬದ ನಿಯಮ' ಇಡಿ — ಮೊದಲು ಪೋಷಕರೂ ಪಾಲಿಸಿ!",
        "ಮೇಧಾ ಸೂಕ್ತ ಮತ್ತು ಕಠೋಪನಿಷತ್ತಿನ ರಥ ಉದಾಹರಣೆ (ಬುದ್ಧಿ = ಸಾರಥಿ, ಮನಸ್ಸು = ಕಡಿವಾಣ, ರೀಲ್ಸ್ = ಕುದುರೆಗಳು) ಮೂಲಕ ಸ್ವಯಂ-ಶಕ್ತಿ ಕಲಿಸಿ."
      ],
      hi: [
        "हर बात पर लेक्चर देने के बजाय 'विश्वस्त कोच' बनें: आदेश देने की जगह पूछें — 'तुम इस विषय को कैसे हल करना चाहोगे?'",
        "रात ९:३० के बाद पूरे परिवार का फोन बेडरूम से बाहर चार्ज होने का नियम बनाएं — स्वयं पहले उदाहरण बनें।",
        "कठोपनिषद् के रथ उदाहरण (बुद्धि = सारथी, मन = लगाम, इंद्रियां/फोन = घोड़े) से आत्म-नियंत्रण की कला समझाएं।"
      ],
      mr: [
        "सतत उपदेश देण्याऐवजी 'विश्वासू प्रशिक्षक' व्हा: हुकूम देण्याऐवजी विचारा — 'यावर तुझी योजना काय आहे?'",
        "रात्री ९:३० नंतर सर्वांचे फोन बेडरूमबाहेर चार्जिंगला ठेवण्याचा नियम करा — स्वतःपासून सुरुवात करा.",
        "कठोपनिषदातील रथाच्या उदाहरणाने (बुद्धी = सारथी, मन = लगाम, मोबाईल = घोडे) स्व-नियंत्रण शिकवा."
      ],
      te: [
        "ఎప్పుడూ ఉపన్యాసాలు ఇవ్వకుండా 'విశ్వాసమైన కోచ్' లా మాట్లాడండి: 'దీన్ని ఎలా ప్లాన్ చేద్దాం?' అని వారి అభిప్రాయం అడగండి.",
        "రాత్రి 9:30 తర్వాత ఫోన్లను బెడ్‌రూమ్ బయటే ఛార్జ్ చేసే కుటుంబ నియమం పెట్టండి.",
        "కఠోపనిషత్తులోని రథం ఉదాహరణ (బుద్ధి = సారథి, మనసు = పగ్గాలు) ద్వారా స్వీయ నియంత్రణ నేర్పండి."
      ],
      ta: [
        "எப்போதும் அறிவுரை சொல்வதை விட 'நம்பிக்கையான பயிற்சியாளராக' மாறுங்கள்: 'இதை நீ எப்படி திட்டமிட விரும்புகிறாய்?' எனக் கேளுங்கள்.",
        "இரவு 9:30 மணிக்குப் பிறகு படுக்கையறைக்கு வெளியே போன் சார்ஜ் செய்யும் குடும்ப விதியை அமைத்து பெற்றோரும் பின்பற்றுங்கள்.",
        "கடோபநிஷத்தின் தேர் உவமை (புத்தி = சாரதி, மனம் = கடிவாளம்) மூலம் சுயக் கட்டுப்பாட்டைப் புரிய வையுங்கள்."
      ],
      ml: [
        "ഉപദേശകനാകുന്നതിന് പകരം 'വിശ്വസ്തനായ കോച്ച്' ആകുക: 'നിനക്ക് ഇത് എങ്ങനെ പ്ലാൻ ചെയ്യണം?' എന്ന് ചോദിക്കുക.",
        "രാത്രി 9:30-ന് ശേഷം ഫോണുകൾ കിടപ്പുമുറിക്ക് പുറത്ത് ചാർജ് ചെയ്യുന്ന കുടുംബ നിയമം പാലിക്കുക.",
        "കഠോപനിഷത്തിലെ തേര് ഉപമയിലൂടെ (ബുദ്ധി = സാരഥി, മനസ്സ് = കടിഞ്ഞാൺ) ആത്മനിയന്ത്രണം പകരുക."
      ],
      en: [
        "Shift from 'Lecturer' to 'Trusted Coach': ask 'How do you want to tackle this goal?' instead of issuing nagging commands.",
        "Enforce a family-wide 'No Phones in Bedroom after 9:30 PM' rule so deep sleep protects teen focus and mood.",
        "Use the Katha Upanishad Chariot metaphor (Intellect = Charioteer, Mind = Reins, Scrolls/Senses = Wild Horses) so control feels heroic, not forced."
      ]
    },
    avoidPitfalls: {
      kn: ["ಸ್ನೇಹಿತರ ಮುಂದೆ ಬಯ್ಯುವುದು ಅಥವಾ ಹೀಯಾಳಿಸುವುದು ತೀವ್ರ ದಂಗೆ ಅಥವಾ ಮೌನಕ್ಕೆ ಕಾರಣವಾಗುತ್ತದೆ.", "ಪದೇ ಪದೇ 'ನನ್ನ ಕಾಲದಲ್ಲಿ...' ಉಪದೇಶ ನಿಲ್ಲಿಸಿ."],
      hi: ["मित्रों के सामने डांटने से किशोर मन में विद्रोह या मौन दूरी आ जाती है।", "बार-बार 'हमारे ज़माने में...' कहकर तुलना न करें।"],
      mr: ["मित्रांच्या समोर ओरडल्यास मुले दुरावतात किंवा हट्टी होतात.", "सतत 'आमच्या काळात...' असा उपदेश थांबवा."],
      te: ["స్నేహితుల ముందు తిట్టడం వల్ల కోపం లేదా మౌనం పెరుగుతుంది.", "'మా రోజుల్లో...' అని పదే పదే పోల్చకండి."],
      ta: ["நண்பர்கள் முன் திட்டுவது மனக் கசப்பையும் எதிர்ப்பையும் உருவாக்கும்.", "அடிக்கடி 'எங்க காலத்துல...' எனப் பேசுவதை நிறுத்துங்கள்."],
      ml: ["കൂട്ടുകാരുടെ മുന്നിൽ വെച്ച് വഴക്ക് പറയരുത്.", "എപ്പോഴും 'ഞങ്ങളുടെ കാലത്ത്...' എന്ന താരതമ്യം ഒഴിവാക്കുക."],
      en: ["Never scold in front of peers or raid privacy aggressively — it triggers silent withdrawal or rebellion.", "Drop constant 'When I was your age...' sermons."]
    },
    screenAntidote: {
      kn: "ಶಾರ್ಟ್ಸ್/ರೀಲ್ಸ್‌ಗೆ ಸವಾಲು: ದಿನಕ್ಕೆ ಕೇವಲ ೨೫ ನಿಮಿಷ 'ಡೀಪ್ ವರ್ಕ್ ಬಾಸ್ ಮೋಡ್' ಆನ್ ಮಾಡಿ! ಮೇಧಾ ಮಂತ್ರ ಆಲಿಸಿ ಟೈಮರ್ ಮುಗಿಸಿದರೆ +೫೦ XP ಸಿಗುತ್ತದೆ; ೨೧ ದಿನದಲ್ಲಿ ಮೆದುಳಿನ ಗಮನ ಮರಳುತ್ತದೆ.",
      hi: "रील्स को चुनौती: दिन में केवल २५ मिनट का 'डीप फोकस बॉस मोड' चुनें! मेधा मंत्र सुनकर टाइमर पूरा करने पर +५० XP मिलता है; २१ दिनों में एकाग्रता लौट आती है।",
      mr: "रील्सवर मात: दिवसातून २५ मिनिटे 'डीप फोकस बॉस मोड' लावा! मेधा मंत्र ऐकून टायमर पूर्ण केल्यास +५० XP मिळतात; २१ दिवसांत एकाग्रता वाढते.",
      te: "రీల్స్‌కు సవాల్: రోజుకు 25 నిమిషాలు 'డీప్ ఫోకస్ బాస్ మోడ్' ఆన్ చేయండి! మేధా మంత్రం విని టైమర్ పూర్తి చేస్తే +50 XP లభిస్తాయి!",
      ta: "ரீல்ஸ்க்கு சவால்: தினமும் 25 நிமிடம் 'ஆழ்ந்த கவன பாஸ் மோட்' இயக்குங்கள்! மேதா மந்திரம் கேட்டு டைமர் முடித்தால் +50 XP கிடைக்கும்!",
      ml: "റീൽസിനോട് വെല്ലുവിളി: ദിവസവും 25 മിനിറ്റ് 'ഡീപ് ഫോക്കസ് ബോസ് മോഡ്' പ്രവർത്തിപ്പിക്കൂ! +50 XP നേടൂ.",
      en: "Counter Reels dopamine with a 25-Min 'Boss Focus Quest' in our portal: chant Medha Suktam, lock distractions for 25 mins, earn +50 XP & rebuild attention span."
    },
    recommendedActivities: {
      kn: ["ಕ್ರೀಡೆ (ಬ್ಯಾಡ್ಮಿಂಟನ್/ಓಟ/ಈಜು) & ಪ್ರಾಣಾಯಾಮ", "ಕೋಡಿಂಗ್/ಗಣಿತ ಒಲಿಂಪಿಯಾಡ್/ತರ್ಕ ಚರ್ಚೆ", "ಮೇಧಾ ಸೂಕ್ತ ಪಠಣ & ಡೈರಿ ಬರವಣಿಗೆ"],
      hi: ["खेलकूद (बैडमिंटन/दौड़/तैराकी) एवं प्राणायाम", "कोडिंग/गणित ओलंपियाड एवं वाद-विवाद", "मेधा सूक्त एवं दैनिक लक्ष्य डायरी"],
      mr: ["क्रीडा (बॅडमिंटन/धावणे/पोहणे) व प्राणायाम", "कोडिंग/गणित स्पर्धा आणि वक्तृत्व", "मेधा सूक्त पठण व दैनंदिनी लेखन"],
      te: ["క్రీడలు (బ్యాడ్మింటన్/పరుగు/ఈత) & ప్రాణాయామం", "కోడింగ్/గణిత పజిల్స్ & వక్తృత్వం", "మేధా సూక్తం & లక్ష్య డైరీ"],
      ta: ["விளையாட்டு (பூப்பந்து/ஓட்டம்/நீச்சல்) & பிராணாயாமம்", "கோடிங்/கணிதப் புதிர்கள் & பேச்சுப் போட்டி", "மேதா சூக்தம் & இலக்கு நாட்குறிப்பு"],
      ml: ["കായിക വിനോദങ്ങൾ (ബാഡ്മിന്റൺ/ഓട്ടം/നീന്തൽ) & പ്രാണായാമം", "കോഡിംഗ്/ഗണിത ക്ലബ്ബ് & പ്രസംഗം", "മേധാ സൂക്തം & ലക്ഷ്യ ഡയറി"],
      en: ["Competitive sport (badminton, track, swimming)", "Coding, robotics, debate or Olympiad puzzles", "Morning Pranayama + 5-line evening journal"]
    },
    vedicSamskara: {
      kn: "ಗಾಯತ್ರಿ / ಮೇಧಾ ಸೂಕ್ತ ('ಮೇಧಾಂ ಮೇ ವರುಣೋ ದದಾತು') ಹಾಗೂ 'ಅಲಸಸ್ಯ ಕುತೋ ವಿದ್ಯಾ' ಸುಭಾಷಿತ.",
      hi: "गायत्री / मेधा सूक्त ('मेधां मे वरुणो ददातु') एवं 'अलसस्य कुतो विद्या' सुभाषित।",
      mr: "गायत्री / मेधा सूक्त ('मेधां मे वरुणो ददातु') आणि 'अलसस्य कुतो विद्या' सुभाषित.",
      te: "గాయత్రీ / మేధా సూక్తం మరియు 'అలసస్య కుతో విద్యా' సుభాషితం.",
      ta: "காயத்ரி / மேதா சூக்தம் மற்றும் 'அலசஸ்ய குதோ வித்யா' சுபாஷிதம்.",
      ml: "ഗായത്രി / മേധാ സൂക്തം & 'അലസസ്യ കുതോ വിദ്യാ' സുഭാഷിതം.",
      en: "Medha Suktam Focus Invocation & Subhashita ('Where is knowledge for the lazy?')."
    },
    gameMechanicTitle: {
      kn: "ಡೀಪ್-ವರ್ಕ್ ವಾರಿಯರ್ XP ಸಿಸ್ಟಮ್",
      hi: "डीप-वर्क वॉरियर XP सिस्टम",
      mr: "डीप-वर्क वॉरियर XP सिस्टीम",
      te: "డీప్-వర్క్ వారియర్ XP గేమ్",
      ta: "ஆழ்ந்த கவன வீரர் XP அமைப்பு",
      ml: "ഡീപ്-വർക്ക് വാരിയർ XP സിസ്റ്റം",
      en: "Deep-Work Warrior RPG Streaks"
    }
  },
  yogi_16_20y: {
    id: "yogi_16_20y",
    bracketIndex: 5,
    ageRangeLabel: {
      kn: "೧೬ – ೨೦ ವರ್ಷ (ಯುವ ಸಂಕಲ್ಪ ಮತ್ತು ವೃತ್ತಿ ಹಂತ)",
      hi: "१६ – २० वर्ष (युवा संकल्प एवं करियर निर्माण)",
      mr: "१६ – २० वर्षे (युवा संकल्प व करिअर टप्पा)",
      te: "16 – 20 సంవత్సరాలు (యువ సంకల్పం & కెరీర్ దశ)",
      ta: "16 – 20 வயது (இளையோர் இலக்குப் பருவம்)",
      ml: "16 – 20 വയസ്സ് (യുവ സങ്കല്പ ഘട്ടം)",
      en: "16 – 20 Years (Late Youth & Career Direction)"
    },
    sanskritStageTitle: {
      kn: "ನಿಷ್ಕಾಮ ಕರ್ಮ, ಸ್ಪರ್ಧಾತ್ಮಕ ಸ್ಥಿರತೆ ಮತ್ತು ಸ್ವಧರ್ಮ",
      hi: "निष्काम कर्म, परीक्षा स्थिरता एवं स्वधर्म पथ",
      mr: "निष्काम कर्म, परीक्षा स्थैर्य आणि स्वधर्म पथ",
      te: "నిష్కామ కర్మ, పరీక్షా స్థిరత్వం మరియు స్వధర్మ మార్గం",
      ta: "நிஷ்காம கர்மம், தேர்வு மன உறுதி மற்றும் சுயதர்மப் பாதை",
      ml: "നിഷ്കാമ കർമ്മവും കരിയർ ദിശാബോധവും",
      en: "Yuva Sankalpa · Purpose, Calm Focus & Svadharma"
    },
    attentionSpanMins: 50,
    focusTimerMins: 45,
    roleMode: {
      kn: "೪೫-ನಿಮಿಷ ಪವರ್ ಸ್ಟಡಿ + ಗೀತಾ ಸಂಕಲ್ಪ ಮೋಡ್",
      hi: "४५-मिनट पावर स्टडी + गीता संकल्प मोड",
      mr: "४५-मिनिटे पॉवर स्टडी + गीता संकल्प मोड",
      te: "45 నిమిషాల పవర్ స్టడీ + గీతా సంకల్ప మోడ్",
      ta: "45 நிமிட ஆழ்ந்த படிப்பு + கீதை சங்கல்ப முறை",
      ml: "45-മിനിറ്റ് പവർ സ്റ്റഡി + ഗീതാ സങ്കല്പ മോഡ്",
      en: "45-Min Deep Work + Gita Resilience Track"
    },
    innerWorldDesc: {
      kn: "೧೬-೨೦ ವರ್ಷದಲ್ಲಿ ಬೋರ್ಡ್ ಪರೀಕ್ಷೆ, JEE/NEET/ಕಾಲೇಜು ಪ್ರವೇಶ ಮತ್ತು ಭವಿಷ್ಯದ ವೃತ್ತಿ ಬಗ್ಗೆ ತೀವ್ರ ಆತಂಕ ಇರುತ್ತದೆ. ಫಲಿತಾಂಶದ ಭಯಕ್ಕಿಂತ ನಿತ್ಯ ಶ್ರಮದಲ್ಲಿ ಆನಂದ ಕಾಣುವುದು ಇವರ ನಿಜವಾದ ಯಶಸ್ಸಿನ ಕೀಲಿಕೈ.",
      hi: "१६-२० वर्ष की आयु में बोर्ड परीक्षा, प्रतियोगी परीक्षाओं (JEE/NEET/CLAT) और भविष्य को लेकर गहरा मानसिक दबाव रहता है। परिणाम की चिंता छोड़कर दैनिक कर्म में स्थिरता ही सफलता की कुंजी है।",
      mr: "१६-२० वयोगटात बोर्ड, स्पर्धा परीक्षा व करिअर निवडीचा मोठा ताण असतो. निकालाची भीती सोडून दैनंदिन प्रामाणिक प्रयत्नांवर लक्ष केंद्रित करणे हीच यशाची गुरुकिल्ली आहे.",
      te: "16-20 ఏళ్లలో బోర్డు పరీక్షలు, పోటీ పరీక్షలు మరియు కెరీర్ గురించి తీవ్ర ఒత్తిడి ఉంటుంది. ఫలితంపై ఆందోళన వీడి నిత్య కృషిలో స్థిరంగా ఉండటమే విజయానికి కీలకం.",
      ta: "16-20 வயதில் பொதுத் தேர்வு, நுழைவுத் தேர்வு மற்றும் எதிர்காலத் தொழில் குறித்த மன அழுத்தம் இருக்கும். பலனை எதிர்பாராமல் தினசரி உழைப்பில் கவனம் செலுத்துவதே வெற்றி ரகசியம்.",
      ml: "16-20 വയസ്സിൽ പരീക്ഷാ സമ്മർദ്ദവും കരിയർ ആശങ്കകളും കൂടുതലാണ്. ഫലത്തെക്കുറിച്ചുള്ള ഭയം മാറ്റി നിത്യപ്രയത്നത്തിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കുകയാണ് വിജയമന്ത്രം.",
      en: "Between 16 and 20, youth carry heavy exam pressure, comparison stress, and career decisions. Real success blossoms when parental safety meets Gita 2.47 consistency."
    },
    howParentsTreat: {
      kn: [
        "ಮೊದಲು ಭರವಸೆ ನೀಡಿ: 'ಯಾವುದೇ ಪರೀಕ್ಷೆಯ ಅಂಕ ಬಂದರೂ ನಮ್ಮ ಪ್ರೀತಿ ಮತ್ತು ನಿನ್ನ ಮೇಲಿನ ಗೌರವ ಬದಲಾಗುವುದಿಲ್ಲ' ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ — ಇದರಿಂದ ಒತ್ತಡ ಶೇ.೬೦ ಕರಗುತ್ತದೆ.",
        "ಕುಟುಂಬದ ಸಂಬಂಧಿಕರ ಮಕ್ಕಳ ಯಶಸ್ಸಿನೊಂದಿಗೆ ಎಂದಿಗೂ ಹೋಲಿಸಬೇಡಿ; ನಿಮ್ಮ ಮಗುವಿನ ಜನ್ಮಕುಂಡಲಿಯ ೫, ೯, ೧೦ನೇ ಭಾವಗಳ ಪ್ರಕಾರ ಅವರ ನಿಜವಾದ ಪ್ರತಿಭೆ ಗೌರವಿಸಿ.",
        "ಆರ್ಥಿಕ ಶಿಸ್ತು, ಸಮಯ ನಿರ್ವಹಣೆ ಮತ್ತು ಪ್ರತಿದಿನ ೪೫ ನಿಮಿಷ ಫೋನ್ ದೂರವಿಟ್ಟು ಓದುವ ಅಭ್ಯಾಸವನ್ನು ಗೌರವದಿಂದ ಪ್ರೋತ್ಸಾಹಿಸಿ."
      ],
      hi: [
        "युवा को यह सुरक्षा दें: 'परीक्षा का परिणाम जो भी हो, हमारा स्नेह और विश्वास अटल है' — इससे प्रदर्शन का दबाव आधा हो जाता है।",
        "चचेरे भाई-बहनों या पड़ोसियों के पैकेज/अंकों से तुलना बंद करें; कुंडली के ५वें-९वें-१०वें भाव अनुसार उनकी मौलिक प्रतिभा को निखारें।",
        "वित्तीय समझ, आत्म-अनुशासन और प्रतिदिन ४५ मिनट फोन-मुक्त गहन अध्ययन का सम्मानजनक समर्थन करें।"
      ],
      mr: [
        "युवकांना मानसिक आधार द्या: 'कोणत्याही परीक्षेचा निकाल काहीही आला तरी आमचा विश्वास आणि प्रेम अढळ आहे.'",
        "नातेवाईकांच्या मुलांच्या पॅकेजशी किंवा गुणांशी तुलना करू नका; कुंडलीतील ५-९-१० व्या स्थानानुसार त्यांच्या मूळ कौशल्यांना वाव द्या.",
        "आर्थिक शिस्त, वेळेचे नियोजन आणि दररोज ४५ मिनिटे फोनबाजूला ठेवून केलेल्या अभ्यासाचे कौतुक करा."
      ],
      te: [
        "'పరీక్షా ఫలితాలు ఎలా వచ్చినా నీ పట్ల మా ప్రేమ, నమ్మకం మారవు' అనే భరోసా ఇవ్వండి — దీనివల్ల ఒత్తిడి సగం తగ్గుతుంది.",
        "బంధువుల పిల్లల ర్యాంకులు లేదా ప్యాకేజీలతో పోల్చవద్దు; వారి జన్మకుండలి 5, 9, 10 భావాల సహజ ప్రతిభను ప్రోత్సహించండి.",
        "రోజుకు 45 నిమిషాలు ఫోన్ పక్కన పెట్టి ఏకాగ్రతతో చదివే అలవాటుకు మరియు ఆర్థిక క్రమశిక్షణకు మద్దతు ఇవ్వండి."
      ],
      ta: [
        "'தேர்வு முடிவு எதுவானாலும் உன் மீதான அன்பும் நம்பிக்கையும் மாறாது' என்ற மன உறுதியை அளியுங்கள் — இது அழுத்தத்தைக் குறைக்கும்.",
        "உறவினர் குழந்தைகளின் மதிப்பெண்களோடு ஒப்பிடுவதை நிறுத்தி, ஜாதகத்தின் 5, 9, 10ம் பாவத் திறமைக்கு மதிப்பளியுங்கள்.",
        "தினமும் 45 நிமிடம் போன் இல்லாத ஆழ்ந்த படிப்பையும் நிதி ஒழுக்கத்தையும் மரியாதையுடன் ஊக்குவியுங்கள்."
      ],
      ml: [
        "'പരീക്ഷാഫലം എന്തുതന്നെയായാലും ഞങ്ങളുടെ സ്നേഹവും വിശ്വാസവും മാറില്ല' എന്ന് ഉറപ്പു നൽകുക.",
        "ബന്ധുക്കളുടെ കുട്ടികളുമായി താരതമ്യം ചെയ്യാതെ ജാതകത്തിലെ 5, 9, 10 ഭാവങ്ങളിലെ യഥാർത്ഥ കഴിവിനെ പ്രോത്സാഹിപ്പിക്കുക.",
        "ദിവസവും 45 മിനിറ്റ് ഫോൺ മാറ്റിവെച്ച് പഠിക്കുന്ന ശീലത്തെ ആദരവോടെ പിന്തുണയ്ക്കുക."
      ],
      en: [
        "Anchor emotional safety explicitly: 'No single exam score changes our pride in your character' — removing fear immediately sharpens memory recall.",
        "End cousin/neighbor rank comparisons and nurture careers matched to their genuine 5th/9th/10th house aptitude.",
        "Respect privacy and young-adult autonomy while encouraging 45-min phone-free deep-work blocks and sleep before midnight."
      ]
    },
    avoidPitfalls: {
      kn: ["ಪ್ರತಿದಿನ ಮಾರ್ಕ್ಸ್/ರೀಲ್ಸ್ ಬಗ್ಗೆ ತನಿಖೆ ನಡೆಸಬೇಡಿ; ವಾರಕ್ಕೊಮ್ಮೆ ಸ್ನೇಹಪರ ಚರ್ಚೆ ಸಾಕು.", "ರಾತ್ರಿ ೧೧:೩೦ ನಂತರ ಓದಿನ ನೆಪದಲ್ಲಿ ಮೊಬೈಲ್ ನೋಡುವ ಅಭ್ಯಾಸಕ್ಕೆ ಅವಕಾಶ ನೀಡಬೇಡಿ."],
      hi: ["रोज़ नंबरों की पूछताछ न करें; सप्ताह में एक बार मित्रवत संवाद पर्याप्त है।", "देर रात तक फोन पर स्क्रॉलिंग से नींद चक्र न बिगड़ने दें।"],
      mr: ["दररोज गुणांची चौकशी करून ताण वाढवू नका; आठवड्यातून एकदा संवाद साधा.", "रात्री उशिरापर्यंत फोन वापरण्यामुळे झोप खराब होऊ देऊ नका."],
      te: ["రోజూ మార్కుల గురించి విచారణ చేయవద్దు; వారానికి ఒకసారి స్నేహపూర్వకంగా మాట్లాడండి.", "అర్ధరాత్రి ఫోన్ వాడకం వల్ల నిద్ర చెడిపోకుండా చూడండి."],
      ta: ["தினமும் மதிப்பெண்கள் குறித்து அழுத்தம் தராமல் வாரம் ஒருமுறை நட்புடன் பேசுங்கள்.", "இரவு தாமதமாக போன் பார்ப்பதால் தூக்கம் கெடாமல் பாதுகாக்கவும்."],
      ml: ["ദിവസവും മാർക്ക് ചോദിച്ച് സമ്മർദ്ദത്തിലാക്കരുത്; ആഴ്ചയിലൊരിക്കൽ സൗഹൃദ സംഭാഷണം മതി.", "രാത്രി വൈകി ഫോൺ ഉപയോഗിച്ച് ഉറക്കം നഷ്ടപ്പെടുത്തരുത്."],
      en: ["Avoid daily anxiety-interrogations about mock scores or college cutoffs.", "Protect circadian rhythm from late-night Doomscrolling & Reels."]
    },
    screenAntidote: {
      kn: "'ಡಿಜಿಟಲ್ ಸನ್‌ಸೆಟ್ + ೪೫-ನಿಮಿಷ ಫ್ಲೋ ಕ್ವೆಸ್ಟ್': ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ಗೀತಾ ೨.೪೭ ಆಡಿಯೋ ಆಲಿಸಿ, ೪೫ ನಿಮಿಷದ ಟೈಮರ್ ಹಾಕಿ ಪರೀಕ್ಷೆ/ಸ್ಕಿಲ್ ತಯಾರಿ ನಡೆಸಿ — ೧೦೦ ದಿನದಲ್ಲಿ ಅಚಲ ಆತ್ಮಬಲ ಸಿದ್ಧಿ!",
      hi: "'डिजिटल सनसेट + ४५-मिनट फ्लो क्वेस्ट': प्रतिदिन प्रातः गीता २.४७ ऑडियो सुनकर ४५ मिनट फोन-मुक्त गहन अभ्यास करें — १०० दिनों में अटल एकाग्रता और परीक्षा निर्भयता सिद्ध होती है!",
      mr: "'डिजिटल सनसेट + ४५-मिनिटे फ्लो क्वेस्ट': सकाळी गीता २.४७ ऐकून ४५ मिनिटे फोनशिवाय सराव करा — १०० दिवसांत परीक्षा निर्भयता प्राप्त होते!",
      te: "'డిజిటల్ సన్‌సెట్ + 45 నిమిషాల ఫ్లో క్వెస్ట్': ఉదయం గీతా 2.47 శ్లోకం విని 45 నిమిషాల ఫోన్-రహిత పరీక్షా సాధన చేయండి!",
      ta: "'டிஜிட்டல் சன்செட் + 45 நிமிட ஆழ்ந்த படிப்பு': காலை கீதை 2.47 கேட்டு 45 நிமிடம் போன் இன்றிப் படியுங்கள்!",
      ml: "'ഡിജിറ്റൽ സൺസെറ്റ് + 45-മിനിറ്റ് ഫ്ലോ ക്വസ്റ്റ്': രാവിലെ ഗീത 2.47 കേട്ട് 45 മിനിറ്റ് ഫോൺ മാറ്റിവെച്ച് പഠിക്കൂ!",
      en: "Swap anxiety scrolling for a 45-Min Deep-Flow Block + Gita 2.47 Morning Audio Anchor; unlock high-focus levels across the 100-day exam & career sprint."
    },
    recommendedActivities: {
      kn: ["೪೫ ನಿಮಿಷ ಆಳವಾದ ಅಧ್ಯಯನ + ೧೦ ನಿಮಿಷ ನಡಿಗೆ", "ಪ್ರಾಣಾಯಾಮ, ನಾಡಿಶೋಧನ & ಧ್ಯಾನ (೧೦ ನಿಮಿಷ)", "ನಿಜಜೀವನದ ಇಂಟರ್ನ್‌ಶಿಪ್, ವಾಚನ, ಹಣಕಾಸು ಕೌಶಲ್ಯ"],
      hi: ["४५ मिनट गहन अध्ययन + १० मिनट टहलना", "नाड़ीशोधन प्राणायाम एवं १० मिनट ध्यान", "कौशल निर्माण, पुस्तकों का अध्ययन व वित्त ज्ञान"],
      mr: ["४५ मिनिटे सखोल अभ्यास + १० मिनिटे चालणे", "नाडीशोधन प्राणायाम आणि १० मिनिटे ध्यान", "कौशल्य विकास, वाचन व आर्थिक साक्षरता"],
      te: ["45 నిమిషాల లోతైన అధ్యయనం + 10 నిమిషాల నడక", "నాడీశోధన ప్రాణాయామం & 10 నిమిషాల ధ్యానం", "నైపుణ్యాభివృద్ధి, పఠనం & ఆర్థిక అవగాహన"],
      ta: ["45 நிமிட ஆழ்ந்த படிப்பு + 10 நிமிட நடைப்பயிற்சி", "நாடிசோதன பிராணாயாமம் & 10 நிமிட தியானம்", "திறன் மேம்பாடு, வாசிப்பு & நிதி அறிவு"],
      ml: ["45 മിനിറ്റ് ആഴത്തിലുള്ള പഠനം + 10 മിനിറ്റ് നടത്തം", "നാഡീശോധന പ്രാണായാമം & 10 മിനിറ്റ് ധ്യാനം", "നൈപുണ്യ വികസനവും സാമ്പത്തിക അറിവും"],
      en: ["45-min Deep Flow blocks + 10-min walk", "Nadi Shodhana Pranayama + 10-min stillness", "Skill projects, internships & financial literacy"]
    },
    vedicSamskara: {
      kn: "ಭಗವದ್ಗೀತೆ ೨.೪೭ ('ಕರ್ಮಣ್ಯೇವಾಧಿಕಾರಸ್ತೇ ಮಾ ಫಲೇಷು ಕದಾಚನ') ಹಾಗೂ ಗಾಯತ್ರಿ ಧ್ಯಾನ.",
      hi: "भगवद्गीता २.४७ ('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन') एवं गायत्री ध्यान।",
      mr: "भगवद्गीता २.४७ ('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन') आणि गायत्री ध्यान.",
      te: "భగవద్గీత 2.47 ('కర్మణ్యేవాధికారస్తే మా ఫలేషు కదాచన') మరియు గాయత్రీ ధ్యానం.",
      ta: "பகவத் கீதை 2.47 ('கர்மண்யேவாதிகாரஸ்தே மா பலேஷு கதாசன') & காயத்ரி தியானம்.",
      ml: "ഭഗവദ്ഗീത 2.47 ('കർമ്മണ്യേവാധികാരസ്തേ മാ ഫലേഷു കദാചന') & ഗായത്രി ധ്യാനം.",
      en: "Bhagavad Gita 2.47 (Focus on action, zero result paralysis) & Gayatri Clarity."
    },
    gameMechanicTitle: {
      kn: "ಕರ್ಮಯೋಗಿ ೪೫-ನಿಮಿಷ ಫ್ಲೋ ಸ್ಟ್ರೀಕ್",
      hi: "कर्मयोगी ४५-मिनट फ्लो स्ट्रीक",
      mr: "कर्मयोगी ४५-मिनिटे फ्लो स्ट्रीक",
      te: "కర్మయోగి 45 నిమిషాల ఫ్లో స్ట్రీక్",
      ta: "கர்மயோகி 45 நிமிட ஸ்ட்ரீக்",
      ml: "കർമ്മയോഗി 45-മിനിറ്റ് ഫ്ലോ സ്ട്രീക്ക്",
      en: "Karma-Yogi 45-Min Deep Flow Quest"
    }
  },
  mentor_20_plus: {
    id: "mentor_20_plus",
    bracketIndex: 6,
    ageRangeLabel: {
      kn: "೨೦+ ವರ್ಷ (ಪ್ರೌಢ ಯುವ & ಮೂಲ ಬಾಲ ಸ್ವಭಾವ ಮಾರ್ಗದರ್ಶಿ)",
      hi: "२०+ वर्ष (युवा मार्गदर्शक एवं मूल बाल स्वभाव विश्लेषण)",
      mr: "२०+ वर्षे (युवा मार्गदर्शक आणि मूळ स्वभाव दर्शन)",
      te: "20+ సంవత్సరాలు (యువ & మూల స్వభావ మార్గదర్శి)",
      ta: "20+ வயது (இளைஞர் & அடிப்படை இயல்பு வழிகாட்டி)",
      ml: "20+ വയസ്സ് (യുവജന & അടിസ്ഥാന സ്വഭാവ മാർഗ്ഗദർശി)",
      en: "20+ Years (Foundational Youth Blueprint)"
    },
    sanskritStageTitle: {
      kn: "ಆಂತರಿಕ ಬಾಲ ಗುಣ, ಏಕಾಗ್ರತೆ ಮತ್ತು ಕುಟುಂಬ ಮಾರ್ಗದರ್ಶನ",
      hi: "आंतरिक ऊर्जा, एकाग्रता एवं जीवन दिशा",
      mr: "आंतरिक ऊर्जा, एकाग्रता आणि जीवन दिशा",
      te: "అంతర్గత శక్తి, ఏకాగ్రత మరియు జీవన దిశ",
      ta: "உள்ளார்ந்த ஆற்றல், கவனம் மற்றும் வாழ்க்கைப் பாதை",
      ml: "ആന്തരിക ഊർജ്ജവും ജീവിത ദിശാബോധവും",
      en: "Atma-Sankalpa · Inner Discipline & Re-Wiring Habits"
    },
    attentionSpanMins: 60,
    focusTimerMins: 45,
    roleMode: {
      kn: "೪೫-ನಿಮಿಷ ಜೀವನ ಶಿಸ್ತು + ಮಂತ್ರ ಸಾಧನಾ ಮೋಡ್",
      hi: "४५-मिनट जीवन अनुशासन + मंत्र साधना मोड",
      mr: "४५-मिनिटे जीवन शिस्त + मंत्र साधना मोड",
      te: "45 నిమిషాల జీవన క్రమశిక్షణ + మంత్ర సాధన",
      ta: "45 நிமிட வாழ்க்கை ஒழுங்கு + மந்திர சாதனை",
      ml: "45-മിനിറ്റ് ജീവിത ചിട്ട + മന്ത്ര സാധന",
      en: "45-Min Mastery Focus & Sankalpa Mode"
    },
    innerWorldDesc: {
      kn: "ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯ ಬಾಲ್ಯ ಮತ್ತು ಬುದ್ಧಿಯ ಮೂಲ ನಕ್ಷೆಯ ಆಧಾರದ ಮೇಲೆ ಈ ವರದಿಯು ನಿಮ್ಮ ಗಮನ, ಭಾವನಾತ್ಮಕ ಸಮತೋಲನ ಮತ್ತು ೧೦೦ ದಿನಗಳ ಶಿಸ್ತಿನ ಅಭ್ಯಾಸಕ್ಕೆ ದಾರಿ ತೋರುತ್ತದೆ.",
      hi: "आपकी जन्म कुंडली की मूल बुद्धि एवं भावनात्मक संरचना के आधार पर यह रिपोर्ट एकाग्रता और १०० दिवसीय अनुशासन का मार्ग दिखाती है।",
      mr: "तुमच्या जन्म कुंडलीतील मूळ बुद्धी आणि भावनात्मक रचनेवर आधारित हा अहवाल १०० दिवसांची शिस्त व एकाग्रता देतो.",
      te: "మీ జన్మకుండలిలోని మూల బుద్ధి మరియు భావోద్వేగ బలాన్ని బట్టి ఈ నివేదిక 100 రోజుల క్రమశిక్షణను అందిస్తుంది.",
      ta: "உங்கள் பிறப்பு ஜாதகத்தின் அடிப்படை புத்தி மற்றும் உணர்வு அமைப்பின்படி இந்த அறிக்கை 100 நாள் ஒழுக்கத்தை வழங்குகிறது.",
      ml: "നിങ്ങളുടെ ജാതകത്തിലെ അടിസ്ഥാന ബുദ്ധിയും മനഃശക്തിയും അനുസരിച്ച് 100 ദിവസത്തെ ചിട്ടയായ സാധന നൽകുന്നു.",
      en: "Built from the natal childhood wiring of your Lagna, Moon, and Mercury, this blueprint unlocks a 100-day discipline, focus, and daily Mantra habit reset."
    },
    howParentsTreat: {
      kn: [
        "ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ ೪೫ ನಿಮಿಷ ಮೊಬೈಲ್ ಮುಟ್ಟದೆ ನಿಮ್ಮ ಮುಖ್ಯ ಗುರಿಯ ಕೆಲಸ ಪೂರ್ಣಗೊಳಿಸಿ.",
        "ಕುಂಡಲಿಯ ಯೋಗಿ ಗ್ರಹದ ಬಲವನ್ನು ಬಳಸಿ ಸಕಾರಾತ್ಮಕ ದಿನಚರಿ ಬೆಳೆಸಿಕೊಳ್ಳಿ.",
        "ಪ್ರತಿದಿನ ಆಡಿಯೋ ಮಂತ್ರ ಆಲಿಸುವುದರಿಂದ ಮನಸ್ಸಿನ ಅಶಾಂತಿ ಕರಗಿ ನಿರ್ಣಯ ಶಕ್ತಿ ಹೆಚ್ಚುತ್ತದೆ."
      ],
      hi: [
        "प्रतिदिन प्रातः ४५ मिनट फोन छुए बिना अपने मुख्य लक्ष्य पर कार्य करें।",
        "कुंडली के योगी ग्रह के अनुसार सकारात्मक दिनचर्या का निर्माण करें।",
        "दैनिक मंत्र श्रवण से मानसिक चंचलता शांत होती है और निर्णय क्षमता बढ़ती है।"
      ],
      mr: [
        "दररोज सकाळी ४५ मिनिटे फोन न वापरता मुख्य ध्येयावर काम करा.",
        "कुंडलीतील योगी ग्रहानुसार सकारात्मक दिनचर्या पाळा.",
        "दैनिक मंत्र श्रवणामुळे मानसिक स्थैर्य व निर्णयक्षमता वाढते."
      ],
      te: [
        "ప్రతిరోజూ ఉదయం 45 నిమిషాలు ఫోన్ ముట్టకుండా మీ ప్రధాన లక్ష్యంపై పని చేయండి.",
        "కుండలిలోని యోగి గ్రహం ప్రకారం సానుకూల దినచర్యను ఏర్పరుచుకోండి.",
        "రోజువారీ మంత్ర శ్రవణం ద్వారా మనశ్శాంతి మరియు నిర్ణయ శక్తి పెరుగుతాయి."
      ],
      ta: [
        "தினமும் காலை 45 நிமிடம் போன் தொடாமல் உங்கள் முக்கிய இலக்கில் செயல்படுங்கள்.",
        "ஜாதகத்தின் யோகி கிரகத்திற்கு ஏற்ப நேர்மறை தினசரி வழக்கத்தை அமைக்கவும்.",
        "தினசரி மந்திரம் கேட்பதால் மன அமைதியும் தெளிவான முடிவெடுக்கும் திறனும் பெருகும்."
      ],
      ml: [
        "ദിവസവും രാവിലെ 45 മിനിറ്റ് ഫോൺ ഉപയോഗിക്കാതെ പ്രധാന ലക്ഷ്യത്തിനായി പ്രവർത്തിക്കുക.",
        "ജാതകത്തിലെ യോഗി ഗ്രഹമനുസരിച്ച് പോസിറ്റീവ് ദിനചര്യ പാലിക്കുക.",
        "ദിനവും മന്ത്രം കേൾക്കുന്നത് മനഃശാന്തിയും തീരുമാനമെടുക്കാനുള്ള കഴിവും വർദ്ധിപ്പിക്കും."
      ],
      en: [
        "Protect the first 45 minutes of your morning screen-free for your highest-value skill or study.",
        "Use your Kundli Yogi planet to anchor daily discipline without burnout.",
        "Listen to the daily audio mantra each morning to quiet overthinking."
      ]
    },
    avoidPitfalls: {
      kn: ["ಬೆಳಗಿನ ಅಮೂಲ್ಯ ಸಮಯವನ್ನು ರೀಲ್ಸ್/ಸುದ್ದಿ ನೋಡುವುದರಲ್ಲಿ ವ್ಯರ್ಥ ಮಾಡಬೇಡಿ."],
      hi: ["सुबह का अमूल्य समय रील्स या व्यर्थ स्क्रॉलिंग में नष्ट न करें।"],
      mr: ["सकाळचा मौल्यवान वेळ रील्स पाहण्यात वाया घालवू नका."],
      te: ["ఉదయపు విలువైన సమయాన్ని రీల్స్ చూడటంలో వృథా చేయకండి."],
      ta: ["காலை பொன்னான நேரத்தை ரீல்ஸ் பார்த்து வீணாக்காதீர்கள்."],
      ml: ["രാവിലെയുള്ള വിലപ്പെട്ട സമയം റീൽസ് കണ്ട് നഷ്ടപ്പെടുത്തരുത്."],
      en: ["Avoid sacrificing your morning willpower to endless short-video feeds."]
    },
    screenAntidote: {
      kn: "೪೫ ನಿಮಿಷದ ಫ್ಲೋ ಟೈಮರ್ + ೧೦೦ ದಿನಗಳ ಸ್ಟ್ರೀಕ್ ಆಟದಿಂದ ಅಮೂಲ್ಯ ಹವ್ಯಾಸವನ್ನು ರೂಢಿಸಿಕೊಳ್ಳಿ.",
      hi: "४५-मिनट के फ्लो टाइमर एवं १००-दिवसीय स्ट्रीक गेम द्वारा अटूट दिनचर्या बनाएं।",
      mr: "४५-मिनिटांचा फ्लो टायमर व १०० दिवसांच्या स्ट्रीक गेमद्वारे उत्तम सवय लावा.",
      te: "45 నిమిషాల ఫ్లో టైమర్ మరియు 100 రోజుల స్ట్రీక్ గేమ్‌తో మంచి అలవాటును నిర్మించుకోండి.",
      ta: "45 நிமிட ஃப்ளோ டைமர் மற்றும் 100 நாள் ஸ்ட்ரீக் மூலம் சிறந்த பழக்கத்தை உருவாக்குங்கள்.",
      ml: "45-മിനിറ്റ് ഫ്ലോ ടൈമറും 100 ദിവസത്തെ സ്ട്രീക്ക് ഗെയിമും ഉപയോഗിച്ച് നല്ല ശീലം വളർത്തൂ.",
      en: "Use the 45-min Flow Timer & 100-Day Streak board to build rock-solid mental stamina."
    },
    recommendedActivities: {
      kn: ["೪೫ ನಿಮಿಷ ಡೀಪ್ ವರ್ಕ್ & ಪ್ರಾಣಾಯಾಮ", "ಸ್ವ-ಅಧ್ಯಯನ ಮತ್ತು ಆರೋಗ್ಯ ನಡಿಗೆ"],
      hi: ["४५ मिनट डीप वर्क एवं प्राणायाम", "स्वाध्याय और प्रातःकालीन भ्रमण"],
      mr: ["४५ मिनिटे डीप वर्क व प्राणायाम", "स्व-अध्ययन आणि सकाळची चाल"],
      te: ["45 నిమిషాల డీప్ వర్క్ & ప్రాణాయామం", "స్వీయ అధ్యయనం మరియు నడక"],
      ta: ["45 நிமிட ஆழ்ந்த பணி & பிராணாயாமம்", "சுய கற்றல் மற்றும் நடைப்பயிற்சி"],
      ml: ["45 മിനിറ്റ് ഡീപ് വർക്കും പ്രാണായാമവും", "സ്വയം പഠനവും പ്രഭാത നടത്തവും"],
      en: ["45-min deep work + Pranayama", "Daily brisk walk + focused reading"]
    },
    vedicSamskara: {
      kn: "ಗೀತಾ ೨.೪೭ ನಿಷ್ಕಾಮ ಕರ್ಮ ಹಾಗೂ ಗಾಯತ್ರಿ ಧ್ಯಾನ.",
      hi: "गीता २.४७ निष्काम कर्म एवं गायत्री ध्यान।",
      mr: "गीता २.४७ निष्काम कर्म आणि गायत्री ध्यान.",
      te: "గీత 2.47 నిష్కామ కర్మ మరియు గాయత్రీ ధ్యానం.",
      ta: "கீதை 2.47 நிஷ்காம கர்மம் மற்றும் காயத்ரி தியானம்.",
      ml: "ഗീത 2.47 നിഷ്കാമ കർമ്മവും ഗായത്രി ധ്യാനവും.",
      en: "Gita 2.47 Steady Action & Daily Gayatri Clarity."
    },
    gameMechanicTitle: {
      kn: "೧೦೦-ದಿನ ಸಂಕಲ್ಪ ಸ್ಟ್ರೀಕ್",
      hi: "१००-दिवसीय संकल्प स्ट्रीक",
      mr: "१००-दिवसीय संकल्प स्ट्रीक",
      te: "100 రోజుల సంకల్ప స్ట్రీక్",
      ta: "100 நாள் சங்கல்ப ஸ்ட்ரீக்",
      ml: "100 ദിവസത്തെ സങ്കല്പ സ്ട്രീക്ക്",
      en: "100-Day Sankalpa Streak"
    }
  }
};

export const VEDIC_MANTRAS_BANK: LocalizedMantraEntry[] = [
  {
    id: "om_soothing",
    deity: "Pranava",
    minBracketIndex: 0,
    maxBracketIndex: 6,
    title: {
      kn: "ಶಾಂತಿ ಪ್ರಣವ ನಾದ",
      hi: "शांति प्रणव नाद",
      mr: "शांती प्रणव नाद",
      te: "శాంతి ప్రణవ నాదం",
      ta: "சாந்தி பிரணவ நாதம்",
      ml: "ശാന്തി പ്രണവ നാദം",
      en: "Pranava Peace Vibration"
    },
    script: {
      kn: "ಓಂ ಶಾಂತಿಃ ಶಾಂತಿಃ ಶಾಂತಿಃ ।",
      hi: "ॐ शान्तिः शान्तिः शान्तिः ।",
      mr: "ॐ शांतीः शांतीः शांतीः ।",
      te: "ఓం శాంతిః శాంతిః శాంతిః ।",
      ta: "ஓம் சாந்திஃ சாந்திஃ சாந்திஃ ।",
      ml: "ഓം ശാന്തിഃ ശാന്തിഃ ശാന്തിഃ ।",
      en: "Om Shantih Shantih Shantih"
    },
    phonetic: "Om Shantih Shantih Shantih",
    meaning: {
      kn: "ದೇಹ, ಮನಸ್ಸು ಮತ್ತು ಸುತ್ತಲಿನ ಪರಿಸರದಲ್ಲಿ ಮಧುರ ಶಾಂತಿ ಮತ್ತು ನೆಮ್ಮದಿ ನೆಲೆಸಲಿ.",
      hi: "तन, मन और चारों ओर मधुर शांति एवं सुरक्षा का वास हो।",
      mr: "शरीर, मन आणि सभोवताली मधुर शांती व सुरक्षितता नांदो.",
      te: "శరీరంలో, మనసులో మరియు పరిసరాల్లో మధురమైన శాంతి నెలకొనుగాక.",
      ta: "உடல், மனம் மற்றும் சூழலில் இனிய அமைதியும் பாதுகாப்பும் நிலவட்டும்.",
      ml: "ശരീരത്തിലും മനസ്സിലും ചുറ്റുപാടിലും ശാന്തിയും സമാധാനവും നിറയട്ടെ.",
      en: "May serene peace calm the body, emotional heart, and environment."
    },
    ttsIntro: {
      kn: "ಪ್ರೀತಿಯ ಮಗು, ನಿಧಾನವಾಗಿ ಉಸಿರು ಎಳೆದು ಈ ಶಾಂತಿ ಮಂತ್ರವನ್ನು ಕೇಳು.",
      hi: "प्यारे बच्चे, शांत मन से गहरी सांस लेकर यह शांति मंत्र सुनें।",
      mr: "प्रिय बाळा, शांत मनाने दीर्घ श्वास घेऊन हा शांती मंत्र ऐक.",
      te: "ప్రియమైన చిన్నారి, నెమ్మదిగా శ్వాస తీసుకుంటూ ఈ శాంతి మంత్రాన్ని విను.",
      ta: "அன்புச் செல்வமே, அமைதியாக மூச்சு இழுத்து இந்த சாந்தி மந்திரத்தைக் கேள்.",
      ml: "പ്രിയ കുഞ്ഞേ, ശാന്തമായി ശ്വാസമെടുത്ത് ഈ ശാന്തി മന്ത്രം കേൾക്കൂ.",
      en: "Take one calm breath and listen softly to this ancient peace vibration."
    }
  },
  {
    id: "karagre_vasate",
    deity: "Lakshmi-Saraswati",
    minBracketIndex: 1,
    maxBracketIndex: 6,
    title: {
      kn: "ಪ್ರಾತಃ ಹಸ್ತದರ್ಶನ ಶ್ಲೋಕ",
      hi: "प्रातः कर-दर्शन श्लोक",
      mr: "सकाळचा हस्तदर्शन श्लोक",
      te: "ఉదయపు కరదర్శన శ్లోకం",
      ta: "காலை கரதரிசன ஸ்லோகம்",
      ml: "പ്രഭാത കരദർശന ശ്ലോകം",
      en: "Morning Hands Gratitude Shloka"
    },
    script: {
      kn: "ಕರಾಗ್ರೇ ವಸತೇ ಲಕ್ಷ್ಮೀಃ ಕರಮಧ್ಯೇ ಸರಸ್ವತೀ । ಕರಮೂಲೇ ತು ಗೋವಿಂದಃ ಪ್ರಭಾತೇ ಕರದರ್ಶನಮ್ ॥",
      hi: "कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती । करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥",
      mr: "कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती । करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥",
      te: "కరాగ్రే వసతే లక్ష్మీః కరమధ్యే సరస్వతీ । కరమూలే తు గోవిందః ప్రభాతే కరదర్శనమ్ ॥",
      ta: "கராக்ரே வசதே லக்ஷ்மீஃ கரமத்யே சரஸ்வதீ । கரமூலே து கோவிந்தஃ பிரபாதே கரதர்சனம் ॥",
      ml: "കരാഗ്രേ വസതേ ലക്ഷ്മീഃ കരമധ്യേ സരസ്വതീ । കരമൂലേ തു ഗോവിന്ദഃ പ്രഭാതേ കരദർശനമ് ॥",
      en: "Karagre Vasate Lakshmih Karamadhye Sarasvati | Karamule Tu Govindah Prabhate Karadarshanam ||"
    },
    phonetic: "Karaagre Vasate Lakshmih Karamadhye Sarasvati, Karamule Tu Govindah Prabhate Karadarshanam",
    meaning: {
      kn: "ಎರಡೂ ಕೈಗಳನ್ನು ಜೋಡಿಸಿ ನೋಡಿದಾಗ ಬೆರಳ ತುದಿಯಲ್ಲಿ ಸಂಪತ್ತು, ಮಧ್ಯದಲ್ಲಿ ವಿದ್ಯೆ, ಬುಡದಲ್ಲಿ ದೈವ ರಕ್ಷಣೆ ಇರುತ್ತದೆ — ಮೊಬೈಲ್ ಅಲ್ಲ, ನಮ್ಮ ಕೈಗಳೇ ಶಕ್ತಿ!",
      hi: "सुबह उठकर अपने हाथों को देखने से उंगलियों में समृद्धि, बीच में विद्या और जड़ में ईश्वर की शक्ति का बोध होता है — मोबाइल नहीं, हमारे हाथ ही सबसे बड़े जादू हैं!",
      mr: "सकाळी उठून दोन्ही हात पाहताना बोटांवर समृद्धी, मधोमध विद्या आणि मुळाशी ईश्वरशक्ती जाणवते — मोबाईल नव्हे, आपले हातच खरी शक्ती!",
      te: "ఉదయం లేవగానే మన అరచేతులను చూసుకుంటే వేళ్ళలో సంపద, మధ్యలో విద్య, మూలంలో దైవశక్తి ఉంటాయి!",
      ta: "காலையில் எழுந்து உள்ளங்கைகளைப் பார்க்கும்போது விரல் நுனியில் செல்வம், நடுவில் கல்வி, அடிப்பகுதியில் இறையருள் உறைகிறது!",
      ml: "രാവിലെ ഉണർന്ന് കൈവെള്ള നോക്കുമ്പോൾ വിരലുകളിൽ സമൃദ്ധിയും നടുവിൽ വിദ്യയും മൂലത്തിൽ ദൈവാനുഗ്രഹവും നിറയുന്നു!",
      en: "Looking at your palms each morning instead of a phone screen reminds you that prosperity, learning, and divine strength already live in your own two hands."
    },
    ttsIntro: {
      kn: "ಬೆಳಿಗ್ಗೆ ಎದ್ದ ತಕ್ಷಣ ಎರಡು ಕೈಗಳನ್ನು ನೋಡಿ ಈ ಸುಂದರ ಶ್ಲೋಕವನ್ನು ಜತೆಗೆ ಹೇಳಿ.",
      hi: "सुबह उठते ही अपनी दोनों हथेलियाँ देखकर मेरे साथ यह सुंदर श्लोक दोहराएं।",
      mr: "सकाळी उठल्याबरोबर दोन्ही हात पाहून माझ्यासोबत हा सुंदर श्लोक म्हण.",
      te: "ఉదయం లేవగానే రెండు అరచేతులు చూస్తూ నాతో పాటు ఈ శ్లోకం చెప్పు.",
      ta: "காலையில் எழுந்ததும் இரு கைகளையும் பார்த்து என்னுடன் இந்த ஸ்லோகத்தைச் சொல்லுங்கள்.",
      ml: "രാവിലെ ഉണർന്ന ഉടൻ കൈവെള്ള നോക്കി എനിക്കൊപ്പം ഈ ശ്ലോകം ചൊല്ലൂ.",
      en: "Hold both palms open gently in front of you and repeat this joyful morning gratitude verse."
    }
  },
  {
    id: "vakratunda_ganesha",
    deity: "Ganesha",
    minBracketIndex: 1,
    maxBracketIndex: 6,
    title: {
      kn: "ಶ್ರೀ ಗಣೇಶ ವಿಘ್ನನಾಶಕ ಶ್ಲೋಕ",
      hi: "श्री गणेश विघ्ननाशक श्लोक",
      mr: "श्री गणेश विघ्नहर्ता श्लोक",
      te: "శ్రీ గణేశ విఘ్ననాశక శ్లోకం",
      ta: "ஸ்ரீ கணேச விக்னநாசக ஸ்லோகம்",
      ml: "ശ്രീ ഗണേശ വിഘ്നനാശക ശ്ലോകം",
      en: "Ganesha Obstacle-Remover Verse"
    },
    script: {
      kn: "ವಕ್ರತುಂಡ ಮಹಾಕಾಯ ಸೂರ್ಯಕೋಟಿ ಸಮಪ್ರಭ । ನಿರ್ವಿಘ್ನಂ ಕುರು ಮೇ ದೇವ ಸರ್ವಕಾರ್ಯೇಷು ಸರ್ವದಾ ॥",
      hi: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      mr: "वक्रतुंड महाकाय सूर्यकोटी समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      te: "వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ । నిర్విఘ్నం కురు మే దేవ సర్వకార్యేషు సర్వదా ॥",
      ta: "வக்ரதுண்ட மகாகாய சூர்யகோடி சமபிரப । நிர்விக்னம் குரு மே தேவ சர்வகார்யேஷு சர்வதா ॥",
      ml: "വക്രതുണ്ഡ മഹാകായ സൂര്യകോടി സമപ്രഭ । നിർവിഘ്നം കുരു മേ ദേവ സർവ്വകാര്യേഷു സർവ്വദാ ॥",
      en: "Vakratunda Mahakaya Suryakoti Samaprabha | Nirvighnam Kuru Me Deva Sarvakaryeshu Sarvada ||"
    },
    phonetic: "Vakratunda Mahakaya Suryakoti Samaprabha, Nirvighnam Kuru Me Deva Sarvakaryeshu Sarvada",
    meaning: {
      kn: "ಕೋಟಿ ಸೂರ್ಯರ ತೇಜಸ್ಸುಳ್ಳ ಗಣೇಶನೇ, ನನ್ನ ಎಲ್ಲಾ ಓದು ಮತ್ತು ಒಳ್ಳೆಯ ಕೆಲಸಗಳಲ್ಲಿ ಯಾವುದೇ ಅಡೆತಡೆ ಬರದಂತೆ ಕಾಪಾಡು.",
      hi: "करोड़ों सूर्यों के समान तेजस्वी हे गणेश जी, मेरी पढ़ाई और सभी अच्छे कामों को बिना किसी रुकावट के सफल बनाएं।",
      mr: "कोटी सूर्यांचे तेज असणाऱ्या हे गणराया, माझा अभ्यास आणि सर्व चांगली कामे अडथळ्यांविना पूर्ण कर.",
      te: "కోటి సూర్యుల తేజస్సు గల గణేశా, నా చదువులో మరియు మంచి పనులన్నింటిలో ఎటువంటి ఆటంకాలు రాకుండా కాపాడు.",
      ta: "கோடி சூரியப் பிரகாசமுடைய விநாயகரே, எனது படிப்பு மற்றும் நற்செயல்கள் அனைத்திலும் தடையின்றி வெற்றி அருள்வாய்.",
      ml: "കോടി സൂര്യന്മാരുടെ തേജസ്സുള്ള ഗണപതേ, എന്റെ പഠനത്തിലും നല്ല പ്രവർത്തികളിലും തടസ്സങ്ങൾ ഒഴിവാക്കേണമേ.",
      en: "O radiant Lord Ganesha, remove hesitation and obstacles from my learning, creativity, and daily duties."
    },
    ttsIntro: {
      kn: "ಯಾವುದೇ ಹೊಸ ಪಾಠ ಅಥವಾ ಆಟ ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಗಣಪತಿ ಸ್ಮರಣೆ ಮಾಡೋಣ.",
      hi: "कोई भी नया पाठ या काम शुरू करने से पहले श्री गणेश जी का स्मरण करें।",
      mr: "कोणताही नवीन अभ्यास सुरू करण्यापूर्वी गणपती बाप्पांचे स्मरण करूया.",
      te: "కొత్త పాఠం లేదా మంచి పని ప్రారంభించే ముందు గణేశుడిని స్మరించుకుందాం.",
      ta: "புதிய பாடம் அல்லது நல்ல செயலைத் தொடங்கும் முன் விநாயகரை நினைத்துப் பாடுவோம்.",
      ml: "പുതിയ പാഠമോ നല്ല കാര്യമോ തുടങ്ങുന്നതിന് മുമ്പ് ഗണപതിയെ സ്മരിക്കാം.",
      en: "Before starting today's learning or game quest, invoke Ganesha's clear focus together."
    }
  },
  {
    id: "saraswati_vidya",
    deity: "Saraswati",
    minBracketIndex: 2,
    maxBracketIndex: 6,
    title: {
      kn: "ಶ್ರೀ ಸರಸ್ವತಿ ವಿದ್ಯಾ ಸ್ತುತಿ",
      hi: "श्री सरस्वती विद्या स्तुति",
      mr: "श्री सरस्वती विद्या स्तुती",
      te: "శ్రీ సరస్వతి విద్యా స్తుతి",
      ta: "ஸ்ரீ சரஸ்வதி வித்யா துதி",
      ml: "ശ്രീ സരസ്വതി വിദ്യാ സ്തുതി",
      en: "Saraswati Learning & Speech Verse"
    },
    script: {
      kn: "ಸರಸ್ವತಿ ನಮಸ್ತುಭ್ಯಂ ವರದೇ ಕಾಮರೂಪಿಣಿ । ವಿದ್ಯಾರಂಭಂ ಕರಿಷ್ಯಾಮಿ ಸಿದ್ಧಿರ್ಭವತು ಮೇ ಸದಾ ॥",
      hi: "सरस्वति नमस्तुभ्यं वरदे कामरूपिणि । विद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥",
      mr: "सरस्वती नमस्तुभ्यं वरदे कामरूपिणी । विद्यारंभं करिष्यामि सिद्धिर्भवतु मे सदा ॥",
      te: "సరస్వతి నమస్తుభ్యం వరదే కామరూపిణి । విద్యారంభం కరిష్యామి సిద్ధిర్భవతు మే సదా ॥",
      ta: "சரஸ்வதி நமஸ்துப்யம் வரதே காமரூபிணி । வித்யாரம்பம் கரிஷ்யாமி சித்திர்பவது மே சதா ॥",
      ml: "സരസ്വതി നമസ്തുഭ്യം വരദേ കാമരൂപിണി । വിദ്യാരംഭം കരിഷ്യാമി സിദ്ധിർഭവതു മേ സദാ ॥",
      en: "Sarasvati Namastubhyam Varade Kamarupini | Vidyarambham Karishyami Siddhirbhavatu Me Sada ||"
    },
    phonetic: "Sarasvati Namastubhyam Varade Kamarupini, Vidyarambham Karishyami Siddhirbhavatu Me Sada",
    meaning: {
      kn: "ಜ್ಞಾನದೇವಿ ಸರಸ್ವತಿಯೇ, ನಾನು ಇಂದಿನ ಕಲಿಕೆಯನ್ನು ಪ್ರೀತಿಯಿಂದ ಆರಂಭಿಸುತ್ತಿದ್ದೇನೆ; ನನಗೆ ಸದಾ ಸ್ಪಷ್ಟ ಬುದ್ಧಿ ಮತ್ತು ಸಿದ್ಧಿ ಲಭಿಸಲಿ.",
      hi: "हे विद्या की देवी सरस्वती, मैं आज का अध्ययन श्रद्धा से आरंभ कर रहा हूँ; मुझे सदा स्पष्ट बुद्धि और सफलता मिले।",
      mr: "हे विद्येची देवता सरस्वती, मी आजचा अभ्यास आनंदाने सुरू करत आहे; मला नेहमी यश आणि प्रज्ञा लाभो.",
      te: "విద్యాదాయిని సరస్వతీ దేవీ, నేను నేటి అభ్యాసాన్ని ప్రారంభిస్తున్నాను; నాకు ఎల్లప్పుడూ సద్బుద్ధి, విజయం కలుగుగాక.",
      ta: "கல்வித் தெய்வமே சரஸ்வதி, இன்று என் கற்றலைத் தொடங்குகிறேன்; எனக்கு எப்போதும் தெளிந்த அறிவும் வெற்றியும் கிடைக்கட்டும்.",
      ml: "വിദ്യാദേവതയായ സരസ്വതീ, ഞാൻ ഇന്നത്തെ പഠനം തുടങ്ങുന്നു; എനിക്ക് എപ്പോഴും വിജയവും അറിവും നൽകണമേ.",
      en: "O Goddess Saraswati of learning and music, bless my curiosity as I begin today's study with joy and clarity."
    },
    ttsIntro: {
      kn: "ಓದುವ ಮತ್ತು ಬರೆಯುವ ಆಸಕ್ತಿ ಹೆಚ್ಚಿಸುವ ಸರಸ್ವತಿ ಪ್ರಾರ್ಥನೆ ಕೇಳಿ.",
      hi: "पढ़ने-लिखने में रुचि और एकाग्रता बढ़ाने वाला सरस्वती श्लोक सुनें।",
      mr: "अभ्यासाची गोडी वाढवणारा हा सरस्वती श्लोक ऐका.",
      te: "చదువుపై ఆసక్తి మరియు జ్ఞాపకశక్తి పెంచే సరస్వతి ప్రార్థన వినండి.",
      ta: "படிப்பில் ஆர்வத்தைத் தூண்டும் சரஸ்வதி பிரார்த்தனையைக் கேளுங்கள்.",
      ml: "പഠനത്തിൽ താല്പര്യം വളർത്തുന്ന സരസ്വതി സ്തുതി കേൾക്കൂ.",
      en: "Awaken curiosity and crisp speech with the timeless Vidyarambha Saraswati prayer."
    }
  },
  {
    id: "hayagriva_memory",
    deity: "Hayagriva",
    minBracketIndex: 3,
    maxBracketIndex: 6,
    title: {
      kn: "ಶ್ರೀ ಹಯಗ್ರೀವ ಸ್ಮರಣಶಕ್ತಿ ಮಂತ್ರ",
      hi: "श्री हयग्रीव स्मरणशक्ति मंत्र",
      mr: "श्री हयग्रीव स्मरणशक्ती मंत्र",
      te: "శ్రీ హయగ్రీవ జ్ఞాపకశక్తి మంత్రం",
      ta: "ஸ்ரீ ஹயக்ரீவ நினைவாற்றல் மந்திரம்",
      ml: "ശ്രീ ഹയഗ്രീവ ഓർമ്മശക്തി മന്ത്രം",
      en: "Hayagriva Memory & Focus Mantra"
    },
    script: {
      kn: "ಜ್ಞಾನಾನಂದಮಯಂ ದೇವಂ ನಿರ್ಮಲಸ್ಫಟಿಕಾಕೃತಿಮ್ । ಆಧಾರಂ ಸರ್ವವಿದ್ಯಾನಾಂ ಹಯಗ್ರೀವಮುಪಾಸ್ಮಹೇ ॥",
      hi: "ज्ञानानन्दमयं देवं निर्मलस्फटिकाकृतिम् । आधारं सर्वविद्यानां हयग्रीवमुपास्महे ॥",
      mr: "ज्ञानानन्दमयं देवं निर्मलस्फटिकाकृतिम् । आधारं सर्वविद्यानां हयग्रीवमुपास्महे ॥",
      te: "జ్ఞానానందమయం దేవం నిర్మలస్ఫటికాకృతిమ్ । ఆధారం సర్వవిద్యానాం హయగ్రీవముపాస్మహే ॥",
      ta: "ஞானானந்தமயம் தேவம் நிர்மலஸ்படிகாக்ருதிம் । ஆதாரம் சர்வவித்யானாம் ஹயக்ரீவமுபாஸ்மஹே ॥",
      ml: "ജ്ഞാനാനന്ദമയം ദേവം നിർമ്മലസ്ഫടികാകൃതിമ് । ആധാരം സർവ്വവിദ്യാനാം ഹയഗ്രീവമുപാസ്മഹേ ॥",
      en: "Jnananandamayam Devam Nirmala Sphatikakritim | Adharam Sarvavidyanam Hayagrivam Upasmahe ||"
    },
    phonetic: "Jnanananda Mayam Devam Nirmala Sphatikakritim, Adharam Sarva Vidyanam Hayagrivam Upasmahe",
    meaning: {
      kn: "ಸ್ಫಟಿಕದಂತೆ ನಿರ್ಮಲ ಜ್ಞಾನ ಮತ್ತು ಆನಂದದ ಸ್ವರೂಪರಾದ, ಸಕಲ ವಿದ್ಯೆಗಳ ಆಧಾರವಾದ ಹಯಗ್ರೀವ ದೇವರನ್ನು ಸ್ಮರಿಸುವುದರಿಂದ ಓದಿದ್ದು ಮರೆಯುವುದಿಲ್ಲ.",
      hi: "निर्मल स्फटिक के समान पवित्र ज्ञान व आनंद के स्वरूप, समस्त विद्याओं के आधार भगवान हयग्रीव का ध्यान करने से स्मरण शक्ति प्रबल होती है।",
      mr: "स्फटिकाप्रमाणे निर्मळ ज्ञान आणि आनंदाचे रूप असणाऱ्या, सर्व विद्यांचा आधार असणाऱ्या श्री हयग्रीवांचे स्मरण केल्याने स्मरणशक्ती तेज होते.",
      te: "స్ఫటికం వలె స్వచ్ఛమైన జ్ఞానానంద స్వరూపుడైన హయగ్రీవ స్వామిని స్మరించడం వల్ల చదివిన పాఠాలు మర్చిపోకుండా గుర్తుంటాయి.",
      ta: "பளிங்கு போல் தூய அறிவும் ஆனந்தமும் கொண்ட, அனைத்துக் கலைகளுக்கும் ஆதாரமான ஹயக்ரீவரை வணங்குவதால் நினைவாற்றல் கூடும்.",
      ml: "സ്ഫടികം പോലെ നിർമ്മലമായ അറിവിന്റെ ഉറവിടമായ ഹയഗ്രീവനെ സ്മരിച്ചാൽ പഠിച്ചതൊന്നും മറക്കില്ല.",
      en: "Meditating on crystal-clear Hayagriva sharpens recall, banishes mental fog before tests, and turns study into joyful clarity."
    },
    ttsIntro: {
      kn: "ಓದಿದ್ದು ದೀರ್ಘಕಾಲ ನೆನಪಿನಲ್ಲಿ ಉಳಿಯಲು ಹಯಗ್ರೀವ ಜ್ಞಾನ ಮಂತ್ರ ಪಠಿಸಿ.",
      hi: "पढ़ा हुआ लंबे समय तक याद रखने के लिए श्री हयग्रीव ज्ञान मंत्र सुनें।",
      mr: "वाचलेले लक्षात राहण्यासाठी श्री हयग्रीव स्मरणशक्ती मंत्र ऐका.",
      te: "చదివినది బాగా గుర్తుండటానికి హయగ్రీవ జ్ఞాన మంత్రాన్ని వినండి.",
      ta: "படித்தது மனதில் பதிய ஹயக்ரீவ ஞான மந்திரத்தைக் கேளுங்கள்.",
      ml: "പഠിച്ച കാര്യങ്ങൾ മറക്കാതിരിക്കാൻ ഹയഗ്രീവ മന്ത്രം കേൾക്കൂ.",
      en: "Lock in study concentration and crystal-clear memory with the Hayagriva wisdom verse."
    }
  },
  {
    id: "medha_suktam",
    deity: "Medha Devi",
    minBracketIndex: 4,
    maxBracketIndex: 6,
    title: {
      kn: "ವೇದ ಮೇಧಾ ಸೂಕ್ತ ಏಕಾಗ್ರತೆ ಮಂತ್ರ",
      hi: "वैदिक मेधा सूक्त एकाग्रता मंत्र",
      mr: "वैदिक मेधा सूक्त एकाग्रता मंत्र",
      te: "వేద మేధా సూక్త ఏకాగ్రత మంత్రం",
      ta: "வேத மேதா சூக்த கவன மந்திரம்",
      ml: "വേദ മേധാ സൂക്ത ഏകാഗ്രതാ മന്ത്രം",
      en: "Vedic Medha Suktam Retention Mantra"
    },
    script: {
      kn: "ಮೇಧಾಂ ಮೇ ವರುಣೋ ದದಾತು ಮೇಧಾಮಗ್ನಿಃ ಪ್ರಜಾಪತಿಃ । ಮೇಧಾಮಿಂದ್ರಶ್ಚ ವಾಯುಶ್ಚ ಮೇಧಾಂ ಧಾತಾ ದದಾತು ಮೇ ಸ್ವಾಹಾ ॥",
      hi: "मेधां मे वरुणो ददातु मेधामग्निः प्रजापतिः । मेधामिन्द्रश्च वायुश्च मेधां धाता ददातु मे स्वाहा ॥",
      mr: "मेधां मे वरुणो ददातु मेधामग्निः प्रजापतिः । मेधामिन्द्रश्च वायुश्च मेधां धाता ददातु मे स्वाहा ॥",
      te: "మేధాం మే వరుణో దదాతు మేధామగ్నిః ప్రజాపతిః । మేధామింద్రశ్చ వాయుశ్చ మేధాం ధాతా దదాतु మే స్వాహా ॥",
      ta: "மேதாம் மே வருணோ ததாது மேதாமக்னிஃ பிரஜாபதிஃ । மேதாமிந்த்ரச்ச வாயுச்ச மேதாம் தாதா ததாது மே ஸ்வாஹா ॥",
      ml: "മേധാം മേ വരുണോ ദദാതു മേധാമഗ്നിഃ പ്രജാപതിഃ । മേധാമിന്ദ്രശ്ച വായുശ്ച മേധാം ധാതാ ദദാതു മേ സ്വാഹാ ॥",
      en: "Medham Me Varuno Dadatu Medham Agnih Prajapatih | Medham Indrash Cha Vayush Cha Medham Dhata Dadatu Me Svaha ||"
    },
    phonetic: "Medham Me Varuno Dadatu Medham Agnih Prajapatih, Medham Indrashcha Vayushcha Medham Dhata Dadatu Me Svaha",
    meaning: {
      kn: "ಜಲದ ವರುಣ, ತೇಜಸ್ಸಿನ ಅಗ್ನಿ, ಬುದ್ಧಿಯ ಇಂದ್ರ ಮತ್ತು ಪ್ರಾಣವಾಯು — ಪ್ರಕೃತಿಯ ಎಲ್ಲಾ ಶಕ್ತಿಗಳೂ ನನಗೆ ಅಚಲ ಏಕಾಗ್ರತೆ ಮತ್ತು ಗ್ರಹಣ ಶಕ್ತಿಯನ್ನು (Medha) ನೀಡಲಿ.",
      hi: "वरुण, अग्नि, इंद्र और वायु — प्रकृति की समस्त दिव्य शक्तियां मुझे अटूट एकाग्रता, तेज ग्रहणशक्ति और बुद्धि-बल प्रदान करें।",
      mr: "वरुण, अग्नी, इंद्र आणि वायू या निसर्गातील सर्व शक्ती मला अढळ एकाग्रता आणि तीक्ष्ण ग्रहणशक्ती देवोत.",
      te: "వరుణుడు, అగ్ని, ఇంద్రుడు మరియు వాయుదేవుడు — ప్రకృతి శక్తులన్నీ నాకు అచంచలమైన ఏకాగ్రత మరియు మేధస్సును ప్రసాదించుగాక.",
      ta: "வருணன், அக்னி, இந்திரன், வாயு ஆகிய இயற்கை சக்திகள் அனைத்தும் எனக்கு அசைக்க முடியாத கவனத்தையும் புத்திக் கூர்மையையும் தரட்டும்.",
      ml: "വരുണനും അഗ്നിയും ഇന്ദ്രനും വായുവും പ്രകൃതിശക്തികളെല്ലാം എനിക്ക് ഉറച്ച ഏകാഗ്രതയും ബുദ്ധിശക്തിയും നൽകട്ടെ.",
      en: "May the cosmic forces of water, clarity, vitality, and breath grant me laser-sharp retention and distraction-free intelligence."
    },
    ttsIntro: {
      kn: "ಫೋನ್ ಮತ್ತು ರೀಲ್ಸ್ ಗೊಂದಲ ದೂರ ಮಾಡಿ ಬುದ್ಧಿ ಚುರುಕಾಗಿಸುವ ವೇದ ಮೇಧಾ ಸೂಕ್ತ ಆಲಿಸಿ.",
      hi: "भटकाव और रील्स की चंचलता को दूर कर प्रखर एकाग्रता देने वाला वैदिक मेधा सूक्त सुनें।",
      mr: "लक्ष विचलित करणाऱ्या सवयी दूर करून तल्लख बुद्धी देणारे मेधा सूक्त ऐका.",
      te: "మనసు చంచలత్వాన్ని తొలగించి తీక్షణమైన ఏకాగ్రతను ఇచ్చే వేద మేధా సూక్తం వినండి.",
      ta: "கவனச் சிதறலை நீக்கி கூர்மையான அறிவைத் தரும் வேத மேதா சூக்தத்தைக் கேளுங்கள்.",
      ml: "ശ്രദ്ധ തെറ്റുന്നത് ഒഴിവാക്കി ബുദ്ധി തെളിയിക്കുന്ന വേദ മേധാ സൂക്തം കേൾക്കൂ.",
      en: "Silence mental scatter from scrolling and awaken laser retention with the Vedic Medha Suktam."
    }
  },
  {
    id: "gita_karma_2_47",
    deity: "Sri Krishna",
    minBracketIndex: 4,
    maxBracketIndex: 6,
    title: {
      kn: "ಭಗವದ್ಗೀತೆ ನಿರ್ಭಯ ಕರ್ಮ ಶ್ಲೋಕ",
      hi: "श्रीमद्भगवद्गीता निर्भय कर्म सूत्र (२.४७)",
      mr: "भगवद्गीता निर्भय कर्म सूत्र (२.४७)",
      te: "భగవద్గీత నిర్భయ కర్మ సూత్రం (2.47)",
      ta: "பகவத் கீதை அச்சமற்ற செயல் சூத்திரம் (2.47)",
      ml: "ഭഗവദ്ഗീത നിർഭയ കർമ്മ സൂത്രം (2.47)",
      en: "Bhagavad Gita 2.47 · Effort Over Anxiety"
    },
    script: {
      kn: "ಕರ್ಮಣ್ಯೇವಾಧಿಕಾರಸ್ತೇ ಮಾ ಫಲೇಷು ಕದಾಚನ । ಮಾ ಕರ್ಮಫಲಹೇತುರ್ಭೂರ್ಮಾ ತೇ ಸಂಗೋಽಸ್ತ್ವಕರ್ಮಣಿ ॥",
      hi: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
      mr: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
      te: "కర్మణ్యేవాధికారస్తే మా ఫలేషు కదాచన । మా కర్మఫలహేతుర్భూర్మా తే సంగోಽస్త్వకర్మణి ॥",
      ta: "கர்மண்யேவாதிகாரஸ்தே மா பலேஷு கதாசன । மா கர்மபலஹேதுர்பூர்மா தே சங்கோஸ்த்வகர்மணி ॥",
      ml: "കർമ്മണ്യേവാധികാരസ്തേ മാ ഫലേഷു കദാചന । മാ കర్మഫലഹേതുർഭൂർമാ തേ സംഗോസ്ത്വകർമ്മണി ॥",
      en: "Karmanye Vadhikaraste Ma Phaleshu Kadachana | Ma Karmaphalaheturbhur Ma Te Sango'stvakarmani ||"
    },
    phonetic: "Karmanye Vadhikaraste Ma Phaleshu Kadachana, Ma Karmaphala Hetur Bhur Ma Te Sango Stvakarmani",
    meaning: {
      kn: "ಇಂದಿನ ನಿನ್ನ ಶ್ರದ್ಧೆಯ ಪ್ರಯತ್ನದ ಮೇಲೆ ಮಾತ್ರ ನಿನ್ನ ಅಧಿಕಾರವಿದೆ — ಪರೀಕ್ಷೆ ಫಲಿತಾಂಶದ ಭಯವಲ್ಲ; ಸೋಮಾರಿತನವನ್ನೂ ಎಂದೂ ಆರಿಸಬೇಡ!",
      hi: "तुम्हारा अधिकार केवल आज के श्रेष्ठ प्रयास पर है, परिणाम के भय पर नहीं — न फल की चिंता से घबराओ, और न ही आलस्य को चुनो!",
      mr: "तुझा अधिकार केवळ आजच्या प्रामाणिक प्रयत्नावर आहे, निकालाच्या भीतीवर नाही — आणि आळसाची निवड कधीच करू नकोस!",
      te: "నీ అధికారం కేవలం నేటి శ్రద్ధాపూర్వక కృషిపై మాత్రమే ఉంది, ఫలితం గురించిన భయంపై కాదు — అలాగే సోమరితనాన్ని ఎప్పుడూ ఎంచుకోవద్దు!",
      ta: "இன்றைய உன் நேர்மையான உழைப்பில் மட்டுமே உன் உரிமை உள்ளது; தேர்வுப் பயத்தில் அல்ல — சோம்பலையும் ஒருபோதும் தேர்ந்தெடுக்காதே!",
      ml: "ഇന്നത്തെ നിന്റെ ആത്മാർത്ഥമായ പരിശ്രമത്തിൽ മാത്രമാണ് നിനക്കധികാരം; ഫലത്തെക്കുറിച്ചുള്ള ഭയത്തിലല്ല — മടിയും ഒഴിവാക്കുക!",
      en: "Your total power lies in today's disciplined effort, never in worrying about future scores — give 100% now and never surrender to laziness."
    },
    ttsIntro: {
      kn: "ಪರೀಕ್ಷೆ ಮತ್ತು ಭವಿಷ್ಯದ ಒತ್ತಡವನ್ನು ಜಯಿಸಲು ಭಗವದ್ಗೀತೆಯ ಶ್ರೇಷ್ಠ ಶ್ಲೋಕ ಆಲಿಸಿ.",
      hi: "परीक्षा एवं भविष्य के तनाव को जीतकर निडर कर्म करने के लिए श्रीमद्भगवद्गीता का महामंत्र सुनें।",
      mr: "परीक्षेची भीती दूर करून आत्मविश्वासाने पुढे जाण्यासाठी भगवद्गीतेचा हा श्लोक ऐका.",
      te: "పరీక్షా ఒత్తిడిని జయించి ఆత్మవిశ్వాసంతో ముందుకు సాగడానికి భగవద్గీత సూత్రాన్ని వినండి.",
      ta: "தேர்வு அழுத்தத்தை வென்று துணிவுடன் செயல்பட பகவத் கீதையின் இந்த மகா மந்திரத்தைக் கேளுங்கள்.",
      ml: "പരീക്ഷാ പേടി മാറ്റി ആത്മവിശ്വാസത്തോടെ പ്രവർത്തിക്കാൻ ഭഗവദ്ഗീതാ സന്ദേശം കേൾക്കൂ.",
      en: "Dissolve exam anxiety and activate fearless daily execution with Krishna's timeless counsel."
    }
  }
];

export interface BalaCharacterUiLabels {
  characterGuildTitle: string;
  smoothSpeechLabel: string;
  helpingNatureLabel: string;
  empathyLabel: string;
  calmFocusLabel: string;
  rewindTitle: string;
  rewindSub: string;
  rewindBtn: string;
  rewindDoneText: string;
  roughSpeechTag: string;
  smoothSpeechTag: string;
  chooseQuestTitle: string;
  planetPowerLabel: string;
  coopPactTitle: string;
  lockedPortalBadge: string;
  copyLinkBtn: string;
  copiedToast: string;
}

export const BALA_CHARACTER_LABELS: Record<BalaLang, BalaCharacterUiLabels> = {
  kn: {
    characterGuildTitle: "ಗ್ರಹ-ಸಂಸ್ಕಾರ ಚಾರಿತ್ರ್ಯ ಬಲ (Planetary Character Growth)",
    smoothSpeechLabel: "ಮಧುರ ವಾಣಿ (ಬುಧ)",
    helpingNatureLabel: "ಸೇವಾ ಗುಣ (ಕುಜ/ಸೂರ್ಯ)",
    empathyLabel: "ಜನರನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವಿಕೆ (ಚಂದ್ರ)",
    calmFocusLabel: "ಸ್ಕ್ರೀನ್ ಸಂಯಮ (ಶನಿ/ಗುರು)",
    rewindTitle: "೫-ಸೆಕೆಂಡ್ ಮಧುರ ವಾಣಿ ರೀಸೆಟ್ (Smooth Speech Rewind)",
    rewindSub: "ಕೋಪ, ವ್ಯಂಗ್ಯ ಅಥವಾ ಎದುರುತ್ತರ ಬರುವಾಗ ಒಮ್ಮೆ ಒತ್ತಿ: ೫ ಸೆಕೆಂಡ್ ಉಸಿರು ಎಳೆದು ಗೌರವದಿಂದ ಮಾತನಾಡಿ",
    rewindBtn: "🔄 ೫-ಸೆಕೆಂಡ್ ಕೋಪ ಶಮನ (+೧೫ XP)",
    rewindDoneText: "ಅದ್ಭುತ ಸಂಯಮ! ಬುಧ ಗ್ರಹದ ವಾಕ್-ಸಿದ್ಧಿ ಜಾಗೃತವಾಗಿದೆ",
    roughSpeechTag: "ಬದಲಿಸಬೇಕಾದ ಮಾತು",
    smoothSpeechTag: "ಮಧುರ ಗ್ರಹ ವಾಣಿ",
    chooseQuestTitle: "ನಿಮ್ಮ ಆಯ್ಕೆಯ ಸದ್ಗುಣ ಕ್ವೆಸ್ಟ್ (Pick Your Virtue Path)",
    planetPowerLabel: "ಇಂದಿನ ದಿನದ ಅಧಿಪತಿ ಗ್ರಹ",
    coopPactTitle: "ಕುಟುಂಬ ಒಗ್ಗಟ್ಟಿನ ಸಹ-ಆಟ (Family Co-Op Pact)",
    lockedPortalBadge: "🔒 ಸುರಕ್ಷಿತ ಮಕ್ಕಳ ಕ್ವೆಸ್ಟ್ ಪೋರ್ಟಲ್ (ಈ ಜಾತಕಕ್ಕೆ ಮಾತ್ರ ಮೀಸಲು)",
    copyLinkBtn: "🔗 ಮಗುವಿನ ೧೦೦ ದಿನಗಳ ಲಿಂಕ್ ಕಾಪಿ ಮಾಡಿ",
    copiedToast: "✅ ಲಿಂಕ್ ಕಾಪಿಯಾಗಿದೆ! WhatsApp ಮೂಲಕ ಕಳುಹಿಸಿ"
  },
  hi: {
    characterGuildTitle: "ग्रह-संस्कार चरित्र विकास (Planetary Character Growth)",
    smoothSpeechLabel: "मधुर वाणी (बुध)",
    helpingNatureLabel: "सेवा व सहयोग (मंगल/सूर्य)",
    empathyLabel: "लोगों को समझना (चंद्र)",
    calmFocusLabel: "संयम एवं ध्यान (शनि/गुरु)",
    rewindTitle: "५-सेकंड मधुर वाणी रीवाइंड (Smooth Speech Reset)",
    rewindSub: "जब चिड़चिड़ापन या तीखा जवाब देने का मन हो: यहाँ टैप कर ५ सेकंड शांत सांस लें और शालीनता से बोलें",
    rewindBtn: "🔄 ५-सेकंड वाणी रीसेट (+१५ XP)",
    rewindDoneText: "शाबाश! बुध ग्रह की सौम्य वाणी शक्ति सक्रिय हुई",
    roughSpeechTag: "कठोर / व्यंग्य वाक्य",
    smoothSpeechTag: "मधुर संस्कार वाणी",
    chooseQuestTitle: "आज का सद्गुण पथ चुनें (Choose Your Virtue Quest)",
    planetPowerLabel: "आज के दिन का स्वामी ग्रह",
    coopPactTitle: "परिवार सह-खेल समझौता (Family Co-Op)",
    lockedPortalBadge: "🔒 सुरक्षित बाल क्वेस्ट लिंक (केवल इसी बच्चे की कुंडली हेतु)",
    copyLinkBtn: "🔗 १००-दिन का एक्सटर्नल लिंक कॉपी करें",
    copiedToast: "✅ लिंक कॉपी हो गया! अब माता-पिता/युवा को भेजें"
  },
  mr: {
    characterGuildTitle: "ग्रह-संस्कार चारित्र्य बळ (Planetary Character Growth)",
    smoothSpeechLabel: "गोड आणि नम्र बोलणे (बुध)",
    helpingNatureLabel: "मदत करण्याची वृत्ती (मंगळ/सूर्य)",
    empathyLabel: "माणसे समजून घेणे (चंद्र)",
    calmFocusLabel: "ताबा व एकाग्रता (शनि/गुरू)",
    rewindTitle: "५-सेकंद मधुर वाणी रीवाईंड (Smooth Speech Reset)",
    rewindSub: "राग किंवा उलट बोलण्याची इच्छा झाल्यास टॅप करा: ५ सेकंद शांत श्वास घेऊन प्रेमाने बोला",
    rewindBtn: "🔄 ५-सेकंद शांत रीसेट (+१५ XP)",
    rewindDoneText: "छान! बुध ग्रहाची सौम्य वाणी जागृत झाली",
    roughSpeechTag: "टाळावयाचे बोलणे",
    smoothSpeechTag: "नम्र आणि मधुर शब्द",
    chooseQuestTitle: "आजचा सद्गुण मार्ग निवडा (Pick Virtue Quest)",
    planetPowerLabel: "आजचा स्वामी ग्रह",
    coopPactTitle: "कुटुंब सह-खेळ करार (Family Co-Op)",
    lockedPortalBadge: "🔒 सुरक्षित वैयक्तिक क्वेस्ट पोर्टल (फक्त या मुलासाठी)",
    copyLinkBtn: "🔗 १०० दिवसांची एक्सटर्नल लिंक कॉपी करा",
    copiedToast: "✅ लिंक कॉपी झाली! WhatsApp वर शेअर करा"
  },
  te: {
    characterGuildTitle: "గ్రహ-సంస్కార వ్యక్తిత్వ బలం (Character Virtues)",
    smoothSpeechLabel: "మధుర వాక్కు (బుధుడు)",
    helpingNatureLabel: "సహాయక గుణం (కుజుడు/సూర్యుడు)",
    empathyLabel: "ఇతరులను అర్థం చేసుకోవడం (చంద్రుడు)",
    calmFocusLabel: "స్క్రీన్ నియంత్రణ (శని/గురు)",
    rewindTitle: "5-సెకన్ల మధుర వాక్కు రీసెట్ (Smooth Speech Rewind)",
    rewindSub: "కోపం లేదా ఎదురు సమాధానం చెప్పాలనిపించినప్పుడు నొక్కండి: 5 సెకన్లు ఊపిరి పీల్చి మర్యాదగా మాట్లాడండి",
    rewindBtn: "🔄 5-సెకన్ల శాంత రీసెట్ (+15 XP)",
    rewindDoneText: "అద్భుతం! బుధ గ్రహ సౌమ్య వాక్ బలం పెరిగింది",
    roughSpeechTag: "మార్చవలసిన మాట",
    smoothSpeechTag: "మధుర సంస్కార మాట",
    chooseQuestTitle: "నేటి సద్గుణ మార్గాన్ని ఎంచుకోండి (Choose Virtue Quest)",
    planetPowerLabel: "నేటి రోజు అధిపతి గ్రహం",
    coopPactTitle: "కుటుంబ సహకార క్రీడ (Family Co-Op)",
    lockedPortalBadge: "🔒 సురక్షిత బాల క్వెస్ట్ పోర్టల్ (ఈ జాతకానికి మాత్రమే)",
    copyLinkBtn: "🔗 100 రోజుల ఎక్స్‌టర్నల్ లింక్ కాపీ చేయండి",
    copiedToast: "✅ లింక్ కాపీ అయింది! తల్లిదండ్రులకు పంపండి"
  },
  ta: {
    characterGuildTitle: "கிரக-பண்பாட்டு நற்குண வளர்ச்சி (Character Virtues)",
    smoothSpeechLabel: "இனிய பேச்சு (புதன்)",
    helpingNatureLabel: "உதவும் குணம் (செவ்வாய்/சூரியன்)",
    empathyLabel: "மனிதர்களைப் புரிதல் (சந்திரன்)",
    calmFocusLabel: "திரைக் கட்டுப்பாடு (சனி/குரு)",
    rewindTitle: "5-வினாடி இனிய பேச்சு ரீவைண்ட் (Smooth Speech Reset)",
    rewindSub: "கோபம் அல்லது எதிர்த்துப் பேசத் தோன்றும்போது தட்டவும்: 5 வினாடி மூச்சு இழுத்து மரியாதையாகப் பேசுங்கள்",
    rewindBtn: "🔄 5-வினாடி அமைதி ரீசெட் (+15 XP)",
    rewindDoneText: "சிறப்பு! புதன் கிரகத்தின் இனிய வாக்கு சக்தி உயர்ந்தது",
    roughSpeechTag: "மாற்ற வேண்டிய பேச்சு",
    smoothSpeechTag: "அன்பான பண்புள்ள பேச்சு",
    chooseQuestTitle: "இன்றைய நற்பண்புப் பாதையைத் தேர்ந்தெடுக்கவும்",
    planetPowerLabel: "இன்றைய நாள் அதிபதி கிரகம்",
    coopPactTitle: "குடும்ப ஒற்றுமை சவால் (Family Co-Op)",
    lockedPortalBadge: "🔒 பாதுகாப்பான குழந்தைகள் தளம் (இந்த ஜாதகத்திற்கு மட்டும்)",
    copyLinkBtn: "🔗 100 நாள் வெளிப்புற இணைப்பை நகலெடுக்கவும்",
    copiedToast: "✅ இணைப்பு நகலெடுக்கப்பட்டது! பெற்றோருக்கு அனுப்புங்கள்"
  },
  ml: {
    characterGuildTitle: "ഗ്രഹ-സംസ്കാര സ്വഭാവ ശക്തി (Character Virtues)",
    smoothSpeechLabel: "മധുരമായ സംസാരം (ബുധൻ)",
    helpingNatureLabel: "സഹായമനസ്കത (ചൊവ്വ/സൂര്യൻ)",
    empathyLabel: "സഹാനുഭൂതി (ചന്ദ്രൻ)",
    calmFocusLabel: "സ്ക്രീൻ നിയന്ത്രണം (ശനി/ഗുരു)",
    rewindTitle: "5-സെക്കൻഡ് മധുര വാക്ക് റീസെറ്റ് (Smooth Speech Rewind)",
    rewindSub: "ദേഷ്യമോ മറുത്തു പറയാനോ തോന്നുമ്പോൾ ടാപ്പ് ചെയ്യുക: 5 സെക്കൻഡ് ശ്വാസമെടുത്ത് മാന്യമായി സംസാരിക്കൂ",
    rewindBtn: "🔄 5-സെക്കൻഡ് ശാന്തത റീസെറ്റ് (+15 XP)",
    rewindDoneText: "മികച്ചത്! ബുധ ഗ്രഹത്തിന്റെ സൗമ്യ വാക്ക് ശക്തി ഉണർന്നു",
    roughSpeechTag: "ഒഴിവാക്കേണ്ട രീതി",
    smoothSpeechTag: "സ്നേഹത്തോടെയുള്ള മധുര വാക്ക്",
    chooseQuestTitle: "ഇന്നത്തെ സദ്ഗുണ പാത തിരഞ്ഞെടുക്കൂ",
    planetPowerLabel: "ഇന്നത്തെ അധിപതി ഗ്രഹം",
    coopPactTitle: "കുടുംബ സഹകരണ ദൗത്യം (Family Co-Op)",
    lockedPortalBadge: "🔒 സുരക്ഷിത ബാല ക്വസ്റ്റ് പോർട്ടൽ (ഈ ജാതകത്തിന് മാത്രം)",
    copyLinkBtn: "🔗 100 ദിവസത്തെ എക്സ്റ്റേണൽ ലിങ്ക് കോപ്പി ചെയ്യുക",
    copiedToast: "✅ ലിങ്ക് കോപ്പി ചെയ്തു! WhatsApp വഴി അയക്കൂ"
  },
  en: {
    characterGuildTitle: "Vedic Planetary Character Virtues",
    smoothSpeechLabel: "Smooth Speech (Budha)",
    helpingNatureLabel: "Helping Nature (Mars/Sun)",
    empathyLabel: "People Empathy (Moon)",
    calmFocusLabel: "Zero Entitlement & Focus (Saturn)",
    rewindTitle: "5-Sec Rough-to-Smooth Speech Rewind",
    rewindSub: "About to snap back, roll your eyes, or speak sharply? Tap here, take 5 slow breaths & rephrase with calm respect.",
    rewindBtn: "🔄 5-Sec Smooth Speech Rewind (+15 XP)",
    rewindDoneText: "Legend! Mercury (Budha) Smooth-Speech aura upgraded",
    roughSpeechTag: "Reactive / Harsh",
    smoothSpeechTag: "Composed / Smooth Speech",
    chooseQuestTitle: "Choose Today's Character Side-Quest (Autonomy Choice)",
    planetPowerLabel: "Today's Astrological Planet Guide",
    coopPactTitle: "Family Co-Op Pact (Youth + Parent Together)",
    lockedPortalBadge: "🔒 Private Child Quest Portal (Locked to This Kundli)",
    copyLinkBtn: "🔗 Copy Locked 100-Day External Link",
    copiedToast: "✅ External Quest Link copied! Ready to send to parent/youth"
  }
};

export interface WeekdayGrahaVirtue {
  weekdayIndex: number;
  planetKey: "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn";
  virtueTag: Record<BalaLang, string>;
  roughExample: Record<BalaLang, string>;
  smoothExample: Record<BalaLang, string>;
  choiceQuestA: {
    title: Record<BalaLang, string>;
    detail: Record<BalaLang, string>;
  };
  choiceQuestB: {
    title: Record<BalaLang, string>;
    detail: Record<BalaLang, string>;
  };
  coopFamilyMove: Record<BalaLang, string>;
}

export const WEEKDAY_GRAHA_VIRTUES: WeekdayGrahaVirtue[] = [
  {
    weekdayIndex: 0,
    planetKey: "Sun",
    virtueTag: {
      kn: "ಸೂರ್ಯ — ಸತ್ಯ, ಸ್ವಾಭಿಮಾನ ಮತ್ತು ವಿನಯ ಗೌರವ",
      hi: "सूर्य — सत्य, आत्मसम्मान एवं विनम्र आदर",
      mr: "सूर्य — सत्य, स्वाभिमान आणि नम्र आदर",
      te: "సూర్యుడు — సత్యం, ఆత్మగౌరవం & వినయం",
      ta: "சூரியன் — உண்மை, சுயமரியாதை & பணிவு",
      ml: "സൂര്യൻ — സത്യസന്ധതയും വിനയവും",
      en: "Sun (Surya) · Dignity, Truth & Warm Respect"
    },
    roughExample: {
      kn: "'ನನಗೆ ಎಲ್ಲಾ ಗೊತ್ತು, ಸುಮ್ಮನಿರಿ!'",
      hi: "'मुझे सब पता है, बार-बार मत टोको!'",
      mr: "'मला सगळं कळतं, सारखं सांगू नका!'",
      te: "'నాకు అన్నీ తెలుసు, ఊరికే చెప్పకండి!'",
      ta: "'எனக்கு எல்லாம் தெரியும், சும்மா சொல்லாதீங்க!'",
      ml: "'എനിക്കെല്ലാം അറിയാം, വെറുതെ പറയണ്ട!'",
      en: "'Ugh, stop telling me what to do! I already know!'"
    },
    smoothExample: {
      kn: "'ನಿಮ್ಮ ಕಾಳಜಿಗೆ ಧನ್ಯವಾದ, ನಾನೊಮ್ಮೆ ನನ್ನ ರೀತಿಯಲ್ಲೂ ಪ್ರಯತ್ನಿಸಿ ತೋರಿಸಲೇ?'",
      hi: "'आपकी चिंता के लिए धन्यवाद, क्या मैं पहले अपने तरीके से प्रयास करके दिखाऊँ?'",
      mr: "'तुमच्या काळजीबद्दल धन्यवाद, मी आधी माझ्या पद्धतीने प्रयत्न करून पाहू का?'",
      te: "'మీ శ్రద్ధకు ధన్యవాదాలు, ముందు నేను నా పద్ధతిలో ప్రయత్నించి చూపించనా?'",
      ta: "'உங்கள் அக்கறைக்கு நன்றி, முதலில் என் வழியில் முயற்சி செய்து காட்டட்டுமா?'",
      ml: "'നിങ്ങളുടെ കരുതലിന് നന്ദി, ആദ്യം ഞാൻ എന്റെ രീതിയിൽ ശ്രമിച്ചു നോക്കട്ടെ?'",
      en: "'Thanks for caring about this. May I try my approach first and check back with you?'"
    },
    choiceQuestA: {
      title: {
        kn: "ಮನೆಯ ಹಿರಿಯರ ಆಶೀರ್ವಾದ / ನಮಸ್ಕಾರ",
        hi: "प्रातः बड़ों का मुस्कराकर अभिवादन",
        mr: "सकाळी मोठ्यांना हसून नमस्कार",
        te: "పెద్దలకు నవ్వుతూ నమస్కారం",
        ta: "பெரியோருக்குப் புன்னகையுடன் வணக்கம்",
        ml: "മുതിർന്നവരെ പുഞ്ചിരിയോടെ വന്ദിക്കൽ",
        en: "Morning Sunlight Greeting"
      },
      detail: {
        kn: "ಫೋನ್ ನೋಡುವ ಮುನ್ನ ತಂದೆ-ತಾಯಿ ಅಥವಾ ಅಜ್ಜ-ಅಜ್ಜಿಯ ಕಣ್ಣು ನೋಡಿ ನಗುತ್ತಾ ಶುಭೋದಯ ಹೇಳಿ.",
        hi: "फोन छूने से पहले माता-पिता या दादा-दादी की आंखों में देखकर मुस्कराते हुए प्रणाम करें।",
        mr: "फोन पाहण्यापूर्वी आई-वडिलांना व आजी-आजोबांना हसून नमस्कार करा.",
        te: "ఫోన్ చూడటానికి ముందు అమ్మ-నాన్న లేదా తాతయ్య-నానమ్మలకు నవ్వుతూ నమస్కరించండి.",
        ta: "போன் பார்க்கும் முன் பெற்றோர் அல்லது தாத்தா-பாட்டியைப் பார்த்து சிரித்து வணங்குங்கள்.",
        ml: "ഫോൺ നോക്കുന്നതിന് മുമ്പ് മാതാപിതാക്കളോട് പുഞ്ചിരിയോടെ സംസാരിക്കുക.",
        en: "Before checking any phone or TV screen, look parents or grandparents in the eye with a genuine warm greeting."
      }
    },
    choiceQuestB: {
      title: {
        kn: "ಸಹಾಯಕ್ಕಾಗಿ ಕೇಳದೆ ಸಣ್ಣ ಸೇವೆ",
        hi: "बिना कहे घर का एक छोटा सहयोग",
        mr: "न सांगता घरातील एक छोटी मदत",
        te: "అడగకుండానే ఇంటికి ఒక చిన్న సహాయం",
        ta: "கேட்காமலேயே வீட்டில் ஒரு சிறிய உதவி",
        ml: "ആവശ്യപ്പെടാതെ വീട്ടിൽ ഒരു ചെറിയ സഹായം",
        en: "Silent Dignity Helper"
      },
      detail: {
        kn: "ತಾಯಿ ಅಥವಾ ತಂದೆಯ ಚಪ್ಪಲಿ ಜೋಡಿಸುವುದು, ನೀರು ಕೊಡುವುದು ಅಥವಾ ಟೇಬಲ್ ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
        hi: "बिना बताए पानी का गिलास लाना, जूते व्यवस्थित करना या मेज साफ करना।",
        mr: "न सांगता पाण्याचा ग्लास देणे, चपला नीट ठेवणे किंवा टेबल आवरणे.",
        te: "అడగకుండానే నీళ్ళు ఇవ్వడం, చెప్పులు సర్దడం లేదా టేబుల్ శుభ్రం చేయడం.",
        ta: "சொல்லாமலேயே தண்ணீர் கொண்டு வருதல், காலணிகளை அடுக்குதல் அல்லது மேசையைச் சீராக்குதல்.",
        ml: "ആവശ്യപ്പെടാതെ വെള്ളം എടുത്തു നൽകുകയോ മേശ വൃത്തിയാക്കുകയോ ചെയ്യുക.",
        en: "Do 1 helpful act at home (bring water, arrange shoes, clear plates) completely unasked."
      }
    },
    coopFamilyMove: {
      kn: "ತಂದೆ-ತಾಯಿ ಮತ್ತು ಮಗು ಸೇರಿ ೧೦ ನಿಮಿಷ ಹಳೆಯ ಕುಟುಂಬ ಫೋಟೋ/ಕಥೆ ಹಂಚಿಕೊಳ್ಳುವುದು.",
      hi: "माता-पिता व बच्चा मिलकर १० मिनट परिवार की कोई पुरानी रोचक याद साझा करें।",
      mr: "पालक व मुलगा मिळून १० मिनिटे कुटुंबाची जुनी छान आठवण शेअर करतील.",
      te: "తల్లిదండ్రులు మరియు పిల్లలు కలిసి 10 నిమిషాలు కుటుంబంలోని మంచి జ్ఞాపకాన్ని పంచుకోవడం.",
      ta: "பெற்றோரும் குழந்தையும் சேர்ந்து 10 நிமிடம் குடும்பத்தின் இனிய நினைவுகளைப் பகிருங்கள்.",
      ml: "മാതാപിതാക്കളും കുട്ടിയും ചേർന്ന് 10 മിനിറ്റ് പഴയ കുടുംബകഥകൾ പങ്കുവെക്കുക.",
      en: "Family Co-Op: Parent shares 1 real childhood failure/win story while youth listens with zero screen in hand."
    }
  },
  {
    weekdayIndex: 1,
    planetKey: "Moon",
    virtueTag: {
      kn: "ಚಂದ್ರ — ಸಹಾನುಭೂತಿ, ತಾಯಿಯ ಪ್ರೀತಿ ಮತ್ತು ಶಾಂತ ಆಲಿಸುವಿಕೆ",
      hi: "चंद्र — सहानुभूति, माँ का स्नेह व शांत श्रवण",
      mr: "चंद्र — सहानुभूती, आईचे प्रेम आणि शांत ऐकणे",
      te: "చంద్రుడు — సహಾನುభూతి, అమ్మ ప్రేమ & శాంతంగా వినడం",
      ta: "சந்திரன் — இரக்கம், தாய் அன்பு & அமைதியாகக் கேட்டல்",
      ml: "ചന്ദ്രൻ — സഹാനുഭൂതിയും അമ്മയോടുള്ള സ്നേഹവും",
      en: "Moon (Chandra) · Empathy, Emotional Warmth & Listening"
    },
    roughExample: {
      kn: "'ನಿಮಗೆ ನನ್ನ ಫೀಲಿಂಗ್ಸ್ ಅರ್ಥವೇ ಆಗೋದಿಲ್ಲ!'",
      hi: "'आपको मेरी बात कभी समझ ही नहीं आती, छोड़ो!'",
      mr: "'तुम्हाला माझी भावना कधीच कळत नाही, राहू दे!'",
      te: "'మీకు నా బాధ ఎప్పటికీ అర్థం కాదు, వదిలేయండి!'",
      ta: "'உங்களுக்கு என் உணர்வு புரியவே புரியாது, விடுங்க!'",
      ml: "'നിങ്ങൾക്ക് എന്റെ വിഷമം മനസ്സിലാവില്ല!'",
      en: "'Nobody in this house even tries to understand me! Forget it!'"
    },
    smoothExample: {
      kn: "'ನಾನು ಈಗ ಸ್ವಲ್ಪ ಬೇಜಾರಿನಲ್ಲಿದ್ದೇನೆ — ನನ್ನ ಮಾತನ್ನು ೨ ನಿಮಿಷ ಕೇಳುತ್ತೀರಾ?'",
      hi: "'मैं अभी थोड़ा परेशान हूँ — क्या आप बस २ मिनट शांति से मेरी बात सुनेंगे?'",
      mr: "'मला आत्ता थोडं वाईट वाटतंय — तुम्ही २ मिनिटे माझं ऐकाल का?'",
      te: "'నేను ఇప్పుడు కొంచెం బాధలో ఉన్నాను — 2 నిమిషాలు నా మాట వింటారా?'",
      ta: "'நான் இப்போது சற்று வருத்தமாக இருக்கிறேன் — 2 நிமிடம் என் பேச்சைக் கேட்பீர்களா?'",
      ml: "'എനിക്ക് അല്പം വിഷമമുണ്ട് — 2 മിനിറ്റ് എന്റെ കാര്യം കേൾക്കാമോ?'",
      en: "'I feel overwhelmed right now — can I share my side calmly for 2 minutes?'"
    },
    choiceQuestA: {
      title: {
        kn: "ಅಮ್ಮನ/ಪೋಷಕರ ಹೃದಯ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ ಪ್ರಶ್ನೆ",
        hi: "माँ/पिता का मन जानने वाला प्रश्न",
        mr: "आई-वडिलांची काळजी समजून घेणारा प्रश्न",
        te: "అమ్మ/నాన్న రోజు ఎలా గడిచిందో అడగడం",
        ta: "அம்மா/அப்பாவின் நாள் எப்படி இருந்தது எனக் கேட்டல்",
        ml: "അമ്മയുടെ/അച്ഛന്റെ ഇന്നത്തെ വിശേഷം ചോദിക്കൽ",
        en: "The Empathy Check-In"
      },
      detail: {
        kn: "'ಅಮ್ಮ, ಇವತ್ತು ನಿನ್ನ ದಿನ ಹೇಗಿತ್ತು? ನಾನು ನಿನಗೆ ಏನು ಸಹಾಯ ಮಾಡಲಿ?' ಎಂದು ಪ್ರೀತಿಯಿಂದ ಕೇಳಿ.",
        hi: "माँ या पिता से पूछें — 'आज आपका दिन कैसा रहा? मैं आपकी क्या मदद कर सकता/सकती हूँ?'",
        mr: "आई किंवा बाबांना विचारा — 'आज तुमचा दिवस कसा गेला? मी काय मदत करू?'",
        te: "'అమ్మా, ఈరోజు నీకు ఎలా గడిచింది? నేను ఏమైనా సహాయం చేయనా?' అని అడగండి.",
        ta: "'அம்மா, இன்று உங்கள் நாள் எப்படி இருந்தது? நான் என்ன உதவி செய்யட்டும்?' எனக் கேளுங்கள்.",
        ml: "'അമ്മേ, ഇന്നത്തെ ദിവസം എങ്ങനെയായിരുന്നു? ഞാൻ എന്ത് സഹായം ചെയ്യണം?' എന്ന് ചോദിക്കുക.",
        en: "Ask mom or dad genuinely: 'How was your day today, and how can I make tonight easier?'"
      }
    },
    choiceQuestB: {
      title: {
        kn: "ಮಧ್ಯೆ ತಡೆಯದೆ ಆಲಿಸುವ ಕಲೆ",
        hi: "बिना टोके पूरा सुनने का अभ्यास",
        mr: "मध्ये न बोलता शांत ऐकण्याचा सराव",
        te: "మధ్యలో ఆపకుండా పూర్తిగా వినడం",
        ta: "இடைமறிக்காமல் முழுமையாகக் கேட்டல்",
        ml: "ഇടയ്ക്ക് കയറി സംസാരിക്കാതെ മുഴുവൻ കേൾക്കൽ",
        en: "Zero-Interrupt Listener"
      },
      detail: {
        kn: "ಇಂದು ಯಾರಾದರೂ ಮಾತನಾಡುವಾಗ ಮಧ್ಯೆ ಎದುರುತ್ತರ ನೀಡದೆ ಪೂರ್ತಿಯಾಗಿ ಕೇಳಿಸಿಕೊಳ್ಳಿ.",
        hi: "आज घर में किसी की बात बीच में काटे बिना शांति से पूरी बात सुनें।",
        mr: "आज कोणाचेही बोलणे मध्ये न तोडता शांतपणे पूर्ण ऐकून घ्या.",
        te: "ఈరోజు ఎవరైనా మాట్లాడేటప్పుడు మధ్యలో అడ్డుపడకుండా పూర్తిగా వినండి.",
        ta: "இன்று யாரும் பேசும்போது குறுக்கிடாமல் முழுமையாகக் கேளுங்கள்.",
        ml: "ഇന്ന് മറ്റുള്ളവർ സംസാരിക്കുമ്പോൾ ഇടയ്ക്ക് കയറാതെ മുഴുവൻ ശ്രദ്ധയോടെ കേൾക്കുക.",
        en: "Listen fully when a parent, sibling, or friend speaks without cutting them off with a sharp comeback."
      }
    },
    coopFamilyMove: {
      kn: "ಪೋಷಕರೂ ಮಗುವಿನ ಮಾತನ್ನು ೩ ನಿಮಿಷ ಸಲಹೆ ನೀಡದೆ ಕೇಳಬೇಕು; ಮಗುವೂ ಶಾಂತವಾಗಿ ಹೇಳಬೇಕು.",
      hi: "अभिभावक ३ मिनट बिना उपदेश दिए बच्चे की सुनें, और बच्चा विनम्रता से मन की बात कहे।",
      mr: "पालक ३ मिनिटे उपदेश न देता मुलाचे म्हणणे ऐकतील आणि मूलही शांतपणे बोलेल.",
      te: "పెద్దలు 3 నిమిషాలు సలహాలు ఇవ్వకుండా పిల్లల మాట వినాలి; పిల్లలు మర్యాదగా చెప్పాలి.",
      ta: "பெற்றோர் 3 நிமிடம் அறிவுரை சொல்லாமல் குழந்தையைக் கேட்கவும்; குழந்தையும் அன்பாகப் பேசவும்.",
      ml: "മാതാപിതാക്കൾ 3 മിനിറ്റ് ഉപദേശിക്കാതെ കുട്ടിയെ കേൾക്കുക; കുട്ടിയും സൗമ്യമായി പറയുക.",
      en: "Family Co-Op: Parent listens 3 mins with zero lecture while child/teen speaks respectfully with zero sarcasm."
    }
  },
  {
    weekdayIndex: 2,
    planetKey: "Mars",
    virtueTag: {
      kn: "ಕುಜ — ಸಾಹಸ, ಸತ್ಯರಕ್ಷಣೆ ಮತ್ತು ಬುಲ್ಲಿಯಿಂಗ್ ತಡೆ",
      hi: "मंगल — साहस, रक्षा भाव एवं कमजोर की मदद",
      mr: "मंगळ — धाडस, संरक्षण वृत्ती आणि मदतीचा हात",
      te: "కుజుడు — ధైర్యం, బలహీనులకు అండగా నిలవడం",
      ta: "செவ்வாய் — துணிச்சல், நண்பர்களுக்கு உதவுதல் & கேலி தவிர்த்தல்",
      ml: "ചൊവ്വ — ധൈര്യവും സഹായമനസ്കതയും",
      en: "Mars (Kuja) · Protective Courage & Zero Bullying"
    },
    roughExample: {
      kn: "ಸ್ನೇಹಿತರನ್ನು ಗೇಲಿ ಮಾಡುವುದು, ಕಮೆಂಟ್ ಟ್ರೋಲ್ ಅಥವಾ ಒರಟು ಮಾತು.",
      hi: "मित्रों का मज़ाक उड़ाना, ग्रुप में चिढ़ाना या आक्रामक बोलना।",
      mr: "मित्रांना चिडवणे, टोमणे मारणे किंवा रागाने बोलणे.",
      te: "స్నేహితులను వెక్కిరించడం, ట్రోల్ చేయడం లేదా కఠినంగా మాట్లాడటం.",
      ta: "நண்பர்களைக் கேலி செய்தல், கிண்டல் அல்லது கடுமையாகப் பேசுதல்.",
      ml: "കൂട്ടുകാരെ കളിയാക്കുകയോ പരുഷമായി സംസാരിക്കുകയോ ചെയ്യൽ.",
      en: "Mocking, roasting a classmate's insecurity, or snapping aggressively under pressure."
    },
    smoothExample: {
      kn: "'ನಾವು ನಿನ್ನೊಂದಿಗಿದ್ದೇವೆ, ಬಾ ಒಟ್ಟಿಗೆ ಪ್ರಯತ್ನಿಸೋಣ!' ಎಂಬ ಧೈರ್ಯದ ಮಾತು.",
      hi: "'कोई बात नहीं दोस्त, आओ साथ मिलकर अभ्यास करते हैं!'",
      mr: "'काळजी करू नकोस मित्र, चल आपण एकत्र सराव करू!'",
      te: "'పర్వాలేదు మిత్రమా, రా కలిసి ప్రయత్నిద్దాం!'",
      ta: "'பரவாயில்லை நண்பா, வா சேர்ந்து முயற்சி செய்வோம்!'",
      ml: "'സാരമില്ല കൂട്ടുകാരാ, നമുക്ക് ഒരുമിച്ച് ശ്രമിക്കാം!'",
      en: "'Hey, don't sweat it — let's team up and figure this out together.'"
    },
    choiceQuestA: {
      title: {
        kn: "ಒಬ್ಬಂಟಿಯಾಗಿರುವವರಿಗೆ ಸ್ನೇಹದ ಕೈ (Anti-Exclusion)",
        hi: "अकेले सहपाठी या छोटे भाई-बहन से स्नेह संवाद",
        mr: "एकट्या असलेल्या मित्राशी किंवा लहान भावंडाशी प्रेमाची मैत्री",
        te: "ఒంటరిగా ఉన్న స్నేహితుడిని ఆట/మాటలో కలుపుకోవడం",
        ta: "தனியாக இருக்கும் நண்பரை அன்புடன் அழைத்துப் பேசுதல்",
        ml: "ഒറ്റയ്ക്ക് ഇരിക്കുന്ന കൂട്ടുകാരനോട് സ്നേഹത്തോടെ സംസാരിക്കൽ",
        en: "Inclusive Protector Quest"
      },
      detail: {
        kn: "ಶಾಲೆ ಅಥವಾ ಮನೆಯಲ್ಲಿ ಒಂಟಿಯಾಗಿರುವವರನ್ನು ನಗುತ್ತಾ ಆಟಕ್ಕೆ ಅಥವಾ ಊಟಕ್ಕೆ ಕರೆಯಿರಿ; ಯಾರನ್ನೂ ಗೇಲಿ ಮಾಡಬೇಡಿ.",
        hi: "स्कूल/पड़ोस में जो बच्चा अलग-थलग हो उसे साथ खिलाएं; आज किसी का मज़ाक न बनाएं।",
        mr: "शाळेत/परिसरात एकट्या असलेल्याला खेळायला सोबत घ्या; कोणाचीही खिल्ली उडवू नका.",
        te: "స్కూల్ లేదా ఇంటి దగ్గర ఒంటరిగా ఉన్నవారిని ఆటలోకి పిలవండి; ఎవరినీ వెక్కిరించకండి.",
        ta: "தனியாக இருப்பவரை விளையாட்டில் சேர்த்துக் கொள்ளுங்கள்; யாரையும் கேலி செய்யாதீர்கள்.",
        ml: "ആരെയും കളിയാക്കാതെ ഒറ്റയ്ക്കുള്ള കുട്ടിയെ കളിയിൽ കൂട്ടുക.",
        en: "Include 1 shy peer or younger sibling in a game or walk today; pledge zero roasting/teasing."
      }
    },
    choiceQuestB: {
      title: {
        kn: "ದೈಹಿಕ ಶಕ್ತಿ — ಆಲಸ್ಯ ತ್ಯಾಗ",
        hi: "शारीरिक स्फूर्ति व कार्य पूर्णता",
        mr: "शारीरिक उत्साह आणि काम पूर्ण करण्याची ताकद",
        te: "శారీరక ఉత్సాహం & శ్రమ పట్ల గౌరవం",
        ta: "உடல் சுறுசுறுப்பு & உழைப்பு மரியாதை",
        ml: "ശാരീരിക ഉന്മേഷവും പ്രയത്നശീലവും",
        en: "Noble Warrior Stamina"
      },
      detail: {
        kn: "ಸೋಮಾರಿತನ ಬಿಟ್ಟು ೧೫ ನಿಮಿಷ ಹೊರಾಂಗಣ ಆಟ ಅಥವಾ ವ್ಯಾಯಾಮ ಮಾಡಿ, ತಕ್ಷಣ ನಿಮ್ಮ ಬಟ್ಟೆ/ಬ್ಯಾಗ್ ಜೋಡಿಸಿ.",
        hi: "१५ मिनट बाहर खेलें या व्यायाम करें और तुरंत अपना बैग/कमरा स्वयं व्यवस्थित करें।",
        mr: "१५ मिनिटे मैदानी खेळ खेळा आणि लगेच तुमची बॅग/कपडे स्वतः नीट ठेवा.",
        te: "15 నిమిషాలు బయట ఆడి ఆ వెంటనే మీ బ్యాగ్/పుస్తకాలను మీరే సర్దుకోండి.",
        ta: "15 நிமிடம் வெளி விளையாட்டு விளையாடிவிட்டு உங்கள் பை/பொருட்களை நீங்களே அடுக்குங்கள்.",
        ml: "15 മിനിറ്റ് പുറത്ത് കളിച്ച ശേഷം നിങ്ങളുടെ ബാഗും പുസ്തകങ്ങളും സ്വയം അടുക്കി വെക്കുക.",
        en: "Burn excess frustration with 15 mins physical play/stretching and tidy your own workspace cleanly."
      }
    },
    coopFamilyMove: {
      kn: "ಇಡೀ ಕುಟುಂಬ ೧೦ ನಿಮಿಷ ಒಟ್ಟಾಗಿ ನಡಿಗೆ ಅಥವಾ ದೈಹಿಕ ಆಟ ಆಡುವುದು.",
      hi: "परिवार के साथ १० मिनट शाम की सैर या कोई हल्का खेल खेलें।",
      mr: "संपूर्ण कुटुंब १० मिनिटे एकत्र फिरायला किंवा मैदानी खेळायला जाईल.",
      te: "కుటుంబమంతా కలిసి 10 నిమిషాలు వాకింగ్ లేదా సరదా ఆట ఆడటం.",
      ta: "குடும்பம் முழுவதும் 10 நிமிடம் சேர்ந்து நடைப்பயிற்சி அல்லது விளையாட்டு.",
      ml: "കുടുംബം ഒന്നിച്ച് 10 മിനിറ്റ് നടക്കുകയോ ചെറിയ കളി കളിക്കുകയോ ചെയ്യുക.",
      en: "Family Co-Op: 10-minute brisk family evening walk or active game with phones left behind."
    }
  },
  {
    weekdayIndex: 3,
    planetKey: "Mercury",
    virtueTag: {
      kn: "ಬುಧ — ಮಧುರ ವಾಣಿ, ಚತುರ ಬುದ್ಧಿ ಮತ್ತು ವಿನಯ ಸಂವಾದ",
      hi: "बुध — मधुर वाणी, तीक्ष्ण बुद्धि एवं विनम्र संवाद",
      mr: "बुध — गोड बोलणे, तल्लख बुद्धी आणि नम्र संवाद",
      te: "బుధుడు — మధుర వాక్కు, చురుకైన బుద్ధి & మర్యాద",
      ta: "புதன் — இனிய சொல், கூர்மை அறிவு & பண்பான பேச்சு",
      ml: "ബുധൻ — മധുരമായ സംസാരവും ബുദ്ധികൂർമ്മതയും",
      en: "Mercury (Budha) · Smooth Polite Speech & Bright Curiosity"
    },
    roughExample: {
      kn: "'ಯಾಕೆ ತಲೆ ತಿಂತೀರಾ? ಫೋನ್ ಕೊಡಿ ಸಾಕು!'",
      hi: "'दिमाग मत खाओ यार, फोन दे दो!'",
      mr: "'डोकं खाऊ नका, फोन द्या बरं!'",
      te: "'తల తినకండి, ఫోన్ ఇవ్వండి చాలు!'",
      ta: "'சும்மா நச்சரிக்காதீங்க, போன் கொடுங்க!'",
      ml: "'ശല്യം ചെയ്യാതെ ഫോൺ തരൂ!'",
      en: "'Bro whatever, you're being annoying—just hand over the phone!'"
    },
    smoothExample: {
      kn: "'ನಾನು ೧೦ ನಿಮಿಷದಲ್ಲಿ ನನ್ನ ಕೆಲಸ ಮುಗಿಸಿ ಬರುತ್ತೇನೆ, ಆಮೇಲೆ ಮಾತನಾಡೋಣವೇ?'",
      hi: "'मैं १० मिनट में अपना काम पूरा करके आता हूँ, फिर आराम से बात करें?'",
      mr: "'मी १० मिनिटांत माझं काम पूर्ण करून येतो, मग शांतपणे बोलूया का?'",
      te: "'నేను 10 నిమిషాల్లో పని పూర్తి చేసి వస్తాను, ఆ తర్వాత మాట్లాడుకుందామా?'",
      ta: "'நான் 10 நிமிடத்தில் என் வேலையை முடித்துவிட்டு வருகிறேன், பிறகு பேசலாமா?'",
      ml: "'ഞാൻ 10 മിനിറ്റിനുള്ളിൽ കാര്യം പൂർത്തിയാക്കി വരാം, എന്നിട്ട് സംസാരിക്കാം?'",
      en: "'I need a quick break to finish this task—can I check back with you in 10 minutes?'"
    },
    choiceQuestA: {
      title: {
        kn: "'ದಯವಿಟ್ಟು' & 'ಧನ್ಯವಾದ' ಮಾಯಾಜಾಲ (Smooth Tone Upgrade)",
        hi: "कठोर शब्द को मीठे वाक्य में बदलना",
        mr: "रागाच्या वाक्याचे गोड शब्दांत रूपांतर",
        te: "కఠినమైన మాటను మర్యాదగా మార్చి మాట్లాడటం",
        ta: "கடுமையான வார்த்தையை இனிய சொல்லாக மாற்றுதல்",
        ml: "പരുഷമായ വാക്കിനെ മധുരമുള്ള വാക്കാക്കി മാറ്റൽ",
        en: "Translation Training Quest"
      },
      detail: {
        kn: "ಇಂದು ಮನೆಯ ಸಹಾಯಕರೊಂದಿಗೆ, ಅಣ್ಣ-ತಂಗಿಯೊಂದಿಗೆ ಮತ್ತು ಪೋಷಕರೊಂದಿಗೆ ಕನಿಷ್ಠ ೩ ಬಾರಿ ತುಂಬಾ ಮೃದು ಸ್ವರದಲ್ಲಿ ಧನ್ಯವಾದ ಹೇಳಿ.",
        hi: "आज घर के सहयोगियों, भाई-बहन व माता-पिता से ३ बार अत्यंत कोमल स्वर में 'धन्यवाद' कहें।",
        mr: "आज घरच्या मदतनीसांशी, भावंडांशी व पालकांशी ३ वेळा अत्यंत गोड व नम्र आवाजात आभार माना.",
        te: "ఈరోజు ఇంటి సహాయకులతో, తమ్ముడు/చెల్లితో మరియు తల్లిదండ్రులతో 3 సార్లు ఎంతో మృదువుగా మాట్లాడి ధన్యవాదాలు చెప్పండి.",
        ta: "இன்று வீட்டு உதவியாளர்கள், உடன்பிறப்புகள் மற்றும் பெற்றோரிடம் 3 முறை இனிமையாக நன்றி கூறுங்கள்.",
        ml: "ഇന്ന് വീട്ടിലെ സഹായികളോടും സഹോദരങ്ങളോടും മാതാപിതാക്കളോടും 3 തവണ മൃദുവായി നന്ദി പറയുക.",
        en: "Use calm, respectful tone with family helpers, drivers/teachers, and siblings—add 3 sincere thank-yous!"
      }
    },
    choiceQuestB: {
      title: {
        kn: "೧ ಅಚ್ಚರಿಯ ಜ್ಞಾನ ಹುಡುಕಾಟ (Non-Shorts Learning)",
        hi: "शॉर्ट्स के बिना १ रोचक तथ्य सीखना",
        mr: "शॉर्ट्स न पाहता १ नवीन गोष्ट शिकणे",
        te: "షార్ట్స్ చూడకుండా 1 మంచి విషయం నేర్చుకోవడం",
        ta: "ஷார்ட்ஸ் பார்க்காமல் 1 புதிய தகவல் கற்றல்",
        ml: "ഷോർട്ട്സ് കാണാതെ 1 പുതിയ അറിവ് നേടൽ",
        en: "Curiosity Book/Puzzle Explorer"
      },
      detail: {
        kn: "ಪುಸ್ತಕ ಅಥವಾ ಹಿರಿಯರಿಂದ ೧ ಹೊಸ ವಿಜ್ಞಾನ/ಇತಿಹಾಸ ಸಂಗತಿ ತಿಳಿದುಕೊಂಡು ಊಟದ ವೇಳೆ ಹೇಳಿ.",
        hi: "किताब या बड़ों से १ नया रोचक तथ्य जानकर भोजन के समय सुनाएं।",
        mr: "पुस्तकातून किंवा मोठ्यांकडून १ नवीन माहिती शिकून जेवणाच्या वेळी सांगा.",
        te: "పుస్తకం నుండి లేదా పెద్దల నుండి 1 కొత్త విషయం తెలుసుకొని భోజనం దగ్గర పంచుకోండి.",
        ta: "புத்தகம் அல்லது பெரியோரிடமிருந்து 1 புதிய அறிவியல்/வரலாற்றுச் செய்தியை அறிந்து பகிருங்கள்.",
        ml: "പുസ്തകത്തിൽ നിന്നോ മുതിർന്നവരിൽ നിന്നോ 1 പുതിയ അറിവ് പഠിച്ച് പങ്കുവെക്കുക.",
        en: "Learn 1 cool real-world fact from a book or elder (not Reels!) and share it at dinner."
      }
    },
    coopFamilyMove: {
      kn: "ಊಟದ ಟೇಬಲ್ ಮೇಲೆ ೫ ನಿಮಿಷ ನಗುವಿನ ಪದ-ಪಜಲ್ ಅಥವಾ ದಿನದ ೧ ಒಳ್ಳೆಯ ಸಂಗತಿ ಹಂಚಿಕೊಳ್ಳಿ.",
      hi: "रात्रि भोजन पर प्रत्येक सदस्य आज के १ अच्छे अनुभव या पहेली को साझा करे।",
      mr: "रात्रीच्या जेवणावेळी प्रत्येकाने आजची १ चांगली गोष्ट किंवा कोडे सांगावे.",
      te: "రాత్రి భోజనం దగ్గర ప్రతి ఒక్కరూ నేటి ఒక మంచి అనుభవాన్ని పంచుకోవడం.",
      ta: "இரவு உணவின்போது அனைவரும் இன்றைய 1 மகிழ்ச்சியான நிகழ்வைப் பகிருங்கள்.",
      ml: "രാത്രി ഭക്ഷണസമയത്ത് എല്ലാവരും ഇന്നത്തെ 1 നല്ല അനുഭവം പങ്കുവെക്കുക.",
      en: "Family Co-Op: Everyone around the table shares 1 thing they appreciated about another person today."
    }
  },
  {
    weekdayIndex: 4,
    planetKey: "Jupiter",
    virtueTag: {
      kn: "ಗುರು — ಕೃತಜ್ಞತೆ, ಗುರು-ಹಿರಿಯರ ಗೌರವ ಮತ್ತು ವಿವೇಕ",
      hi: "गुरु — कृतज्ञता, गुरु-बुजुर्गों का सम्मान एवं विवेक",
      mr: "गुरू — कृतज्ञता, गुरू-वृद्धांचा आदर आणि विवेक",
      te: "గురువు — కృతజ్ఞత, గురువులు-పెద్దల పట్ల గౌరవం",
      ta: "குரு — நன்றியுணர்வு, ஆசிரியர்-முதியோர் மதிப்பு & அறிவு",
      ml: "വ്യാഴം — കൃതജ്ഞതയും ഗുരു-മുതിർന്നവരോടുള്ള ആദരവും",
      en: "Jupiter (Guru) · Gratitude, Mentor Wisdom & Humility"
    },
    roughExample: {
      kn: "'ಅಜ್ಜ-ಅಜ್ಜಿಗೆ ಈಗಿನ ಕಾಲದ್ದು ಏನೂ ಗೊತ್ತಾಗಲ್ಲ, ಬೋರ್!'",
      hi: "'दादा-दादी और टीचर्स पुराने जमाने के हैं, बोर करते हैं!'",
      mr: "'आजी-आजोबा जुन्या विचारांचे आहेत, खूप कंटाळा येतो!'",
      te: "'తాతయ్య-నానమ్మలకు ఇప్పటి కాలం గురించి ఏమీ తెలియదు!'",
      ta: "'தாத்தா-பாட்டிக்கு இந்தக் கால விஷயமே தெரியாது, போர்!'",
      ml: "'മുത്തശ്ശിക്കും മുത്തച്ഛനും ഇപ്പോഴത്തെ കാലത്തെക്കുറിച്ച് ഒന്നും അറിയില്ല!'",
      en: "'Elders & teachers are totally outdated — nobody listens to that boring stuff anymore.'"
    },
    smoothExample: {
      kn: "'ನೀವು ಅನುಭವಿಸಿದ ಆ ಕಾಲದ ಒಂದು ಕುತೂಹಲಕಾರಿ ಕಥೆ ಹೇಳಿ ಅಜ್ಜ!'",
      hi: "'दादाजी, आपके बचपन की सबसे मज़ेदार घटना कौन सी थी? मुझे बताइए न!'",
      mr: "'आजोबा, तुमच्या तरुणपणीचा एखादा भन्नाट अनुभव सांगा ना!'",
      te: "'తాతయ్య, మీ చిన్నప్పుడు జరిగిన ఒక ఆసక్తికరమైన సంఘటన చెప్పండి!'",
      ta: "'தாத்தா, உங்கள் இளமைக் காலத்தில் நடந்த ஒரு சுவாரசியமான கதையைச் சொல்லுங்களேன்!'",
      ml: "'മുത്തച്ഛാ, പണ്ടത്തെ കാലത്തെ രസകരമായ ഒരു അനുഭവം പറഞ്ഞു തരാമോ?'",
      en: "'Grandpa, what was the hardest challenge you faced at my age and how did you handle it?'"
    },
    choiceQuestA: {
      title: {
        kn: "ಅಜ್ಜ-ಅಜ್ಜಿ ಅಥವಾ ಶಿಕ್ಷಕರೊಂದಿಗೆ ೫ ನಿಮಿಷ ಕಥೆ",
        hi: "दादा-दादी/नाना-नानी से ५ मिनट जीवन-अनुभव संवाद",
        mr: "आजी-आजोबांशी ५ मिनिटे मनमोकळ्या गप्पा",
        te: "తాతయ్య/నానమ్మ లేదా గురువుతో 5 నిమిషాలు ప్రేమగా మాట్లాడటం",
        ta: "தாத்தா-பாட்டி அல்லது ஆசிரியருடன் 5 நிமிட மரியாதை உரையாடல்",
        ml: "മുത്തച്ഛൻ/മുത്തശ്ശിയുമായി 5 മിനിറ്റ് സ്നേഹസംഭാഷണം",
        en: "The Elder Story Bridge"
      },
      detail: {
        kn: "ಅಜ್ಜ-ಅಜ್ಜಿಗೆ ಕಾಲ್ ಮಾಡಿ ಅಥವಾ ಪಕ್ಕ ಕೂತು ಅವರ ಬಾಲ್ಯದ ೧ ಅನುಭವ ಕೇಳಿ (ಅಥವಾ ಶಿಕ್ಷಕರಿಗೆ ನಗುಮುಖದಿಂದ ಧನ್ಯವಾದ ಹೇಳಿ).",
        hi: "दादा-दादी के पास बैठें या फोन करके उनके बचपन का १ अनुभव सुनें (या शिक्षक को धन्यवाद कहें)।",
        mr: "आजी-आजोबांशी गप्पा मारून त्यांचा बालपणीचा अनुभव ऐका किंवा शिक्षकांचे आभार माना.",
        te: "తాతయ్య/నానమ్మ పక్కన కూర్చుని లేదా ఫోన్ చేసి వారి చిన్ననాటి అనుభవం అడగండి.",
        ta: "தாத்தா-பாட்டியிடம் பேசி அவர்களின் இளமைக்கால அனுபவத்தைக் கேளுங்கள்.",
        ml: "മുത്തച്ഛനോടും മുത്തശ്ശിയോടും അവരുടെ കുട്ടിക്കാലത്തെ ഒരു കഥ ചോദിച്ചറിയുക.",
        en: "Call or sit with a grandparent and ask about their childhood—or thank one teacher sincerely."
      }
    },
    choiceQuestB: {
      title: {
        kn: "ನನಗಿರುವ ೩ ಅನುಗ್ರಹಗಳ ಕೃತಜ್ಞತೆ (Zero Complaint)",
        hi: "आज मिले ३ वरदानों का धन्यवाद (शिकायत रहित दिन)",
        mr: "आज मिळालेल्या ३ गोष्टींबद्दल कृतज्ञता",
        te: "నేటి 3 మంచికార్యాలకు కృతజ్ఞత",
        ta: "இன்று கிடைத்த 3 நன்மைகளுக்கு நன்றி கூறுதல்",
        ml: "ഇന്ന് ലഭിച്ച 3 അനുഗ്രഹങ്ങൾക്ക് നന്ദി പറയൽ",
        en: "Zero-Entitlement Gratitude"
      },
      detail: {
        kn: "ಊಟ, ಮನೆ, ಪುಸ್ತಕ ಮತ್ತು ಕುಟುಂಬಕ್ಕಾಗಿ ಮನಃಪೂರ್ವಕವಾಗಿ ಧನ್ಯವಾದ ಹೇಳಿ; ಇಂದು ಯಾವುದೇ ವಸ್ತುವಿಗಾಗಿ ದೂರು ಹೇಳಬೇಡಿ.",
        hi: "आज अपने भोजन, परिवार व पढ़ाई के लिए आभार मानें और किसी छोटी बात की शिकायत न करें।",
        mr: "आज अन्न, कुटुंब व शिक्षणाबद्दल आभार माना आणि तक्रार न करता आनंदी राहा.",
        te: "ఈరోజు ఆహారం, ఇల్లు మరియు చదువు పట్ల కృతజ్ఞతతో ఉండండి; ఫిర్యాదులు చేయకండి.",
        ta: "இன்று உணவு, குடும்பம் மற்றும் கல்விக்காக நன்றி சொல்லுங்கள்; குறை கூறுவதைத் தவிருங்கள்.",
        ml: "ഇന്ന് ഭക്ഷണത്തിനും കുടുംബത്തിനും നന്ദി പറയുക; പരാതികൾ ഒഴിവാക്കുക.",
        en: "Write or say aloud 3 real blessings you take for granted (warm meal, safe roof, parent care) without complaining today."
      }
    },
    coopFamilyMove: {
      kn: "ಮಲಗುವ ಮುನ್ನ ಪೋಷಕರು ಮತ್ತು ಮಗು ಸೇರಿ ದೇವರಿಗೆ ಹಾಗೂ ದಿನದ ಸಹಾಯಕ್ಕಾಗಿ ೨ ನಿಮಿಷ ಕೃತಜ್ಞತೆ ಸಲ್ಲಿಸುವುದು.",
      hi: "सोने से पहले परिवार मिलकर २ मिनट दिन भर की सभी अच्छी बातों का धन्यवाद करे।",
      mr: "झोपण्यापूर्वी कुटुंब एकत्र बसून २ मिनिटे दिवसभरातील चांगल्या गोष्टींबद्दल आभार मानेल.",
      te: "పడుకునే ముందు కుటుంబమంతా 2 నిమిషాలు నేటి మంచికార్యాలకు కృతజ్ఞతలు తెలుపుకోవడం.",
      ta: "தூங்குவதற்கு முன் குடும்பத்துடன் 2 நிமிடம் அன்றைய நன்மைகளுக்கு நன்றி கூறுங்கள்.",
      ml: "ഉറങ്ങുന്നതിന് മുമ്പ് കുടുംബം ഒരുമിച്ച് 2 മിനിറ്റ് ഇന്നത്തെ നന്മകൾക്ക് നന്ദി പറയുക.",
      en: "Family Co-Op: Share 1 heartfelt 'Thank you' before bedtime across generations."
    }
  },
  {
    weekdayIndex: 5,
    planetKey: "Venus",
    virtueTag: {
      kn: "ಶುಕ್ರ — ಸೌಜನ್ಯ, ಸ್ವಚ್ಛತೆ ಮತ್ತು ಹಂಚಿಕೊಳ್ಳುವ ಸಂತೋಷ",
      hi: "शुक्र — सौम्य व्यवहार, स्वच्छता एवं बाँटने की खुशी",
      mr: "शुक्र — सौजन्य, स्वच्छता आणि वाटून घेण्याचा आनंद",
      te: "శుక్రుడు — మర్యాద, శుభ్రత & పంచుకునే ఆనందం",
      ta: "சுக்கிரன் — மென்மை, தூய்மை & பகிர்ந்தளிக்கும் மகிழ்ச்சி",
      ml: "ശുക്രൻ — സൗമ്യതയും വൃത്തിയും പങ്കുവെക്കലും",
      en: "Venus (Shukra) · Graceful Manners, Order & Generosity"
    },
    roughExample: {
      kn: "ಹಂಚಿಕೊಳ್ಳಲು ನಿರಾಕರಿಸುವುದು, ಕೊಠಡಿ ಹರಡುವುದು ಅಥವಾ ಗೌರವವಿಲ್ಲದ ವರ್ತನೆ.",
      hi: "चीज़ें बाँटने से चिढ़ना, कमरा बिखेरना या बेरुखी से बात करना।",
      mr: "वस्तू वाटून घेण्यास नकार, खोली अस्ताव्यस्त ठेवणे किंवा उर्मट वागणे.",
      te: "ఇతరులతో పంచుకోకపోవడం, గదిని చిందరవందరగా ఉంచడం లేదా మొరటుగా ఉండటం.",
      ta: "பகிர்ந்து கொள்ள மறுத்தல், அறையைக் குப்பையாக்குதல் அல்லது மரியாதையின்றி நடத்தல்.",
      ml: "പങ്കുവെക്കാൻ മടിക്കുകയോ മുറി വൃത്തികേടാക്കുകയോ പരുഷമായി പെരുമാറുകയോ ചെയ്യൽ.",
      en: "Hoarding everything for yourself, dumping clothes everywhere & leaving messes for others to clean."
    },
    smoothExample: {
      kn: "'ಬಾ ಇದನ್ನು ಒಟ್ಟಿಗೆ ಹಂಚಿಕೊಳ್ಳೋಣ, ನಾನೇ ನನ್ನ ಜಾಗವನ್ನು ಅಂದವಾಗಿ ಜೋಡಿಸುತ್ತೇನೆ!'",
      hi: "'आओ इसे साथ बाँटते हैं, और मैं अपनी जगह खुद सुंदर रखूँगा!'",
      mr: "'चल आपण हे वाटून घेऊया, आणि मी माझी जागा स्वतः नीट ठेवतो!'",
      te: "'రా దీన్ని కలిసి పంచుకుందాం, నా స్థలాన్ని నేనే అందంగా సర్దుకుంటాను!'",
      ta: "'வா இதைச் சேர்ந்து பகிர்வோம், என் இடத்தை நானே அழகாக அடுக்கி வைக்கிறேன்!'",
      ml: "'നമുക്ക് ഇത് പങ്കിടാം, എന്റെ സാധനങ്ങൾ ഞാൻ തന്നെ ഭംഗിയായി അടുക്കിവെക്കാം!'",
      en: "'Here, take half! And don't worry, I'll tidy up my desk myself right away.'"
    },
    choiceQuestA: {
      title: {
        kn: "ನನ್ನ ಜಾಗ ನನ್ನ ದೇವಾಲಯ (10-Min Beauty Reset)",
        hi: "मेरा कमरा-मेरी जिम्मेदारी (स्वच्छता सज्जा)",
        mr: "माझी जागा-माझी जबाबदारी (स्वच्छता अभियान)",
        te: "నా గది-నా బాధ్యత (అందంగా సర్దుకోవడం)",
        ta: "என் இடம்-என் பொறுப்பு (அழகுபடுத்துதல்)",
        ml: "എന്റെ മുറി-എന്റെ ഉത്തരവാദിത്തം (വൃത്തിയാക്കൽ)",
        en: "Respect Space Co-Creator"
      },
      detail: {
        kn: "ತಾಯಿಗೆ ಹೇಳುವ ಮುನ್ನವೇ ನಿಮ್ಮ ಹಾಸಿಗೆ, ಪುಸ್ತಕ ಮತ್ತು ಬಟ್ಟೆಗಳನ್ನು ೫ ನಿಮಿಷದಲ್ಲಿ ಅಚ್ಚುಕಟ್ಟಾಗಿ ಜೋಡಿಸಿ.",
        hi: "माँ के कहने से पहले ५ मिनट में अपना बिस्तर, जूते व किताबें स्वयं सुंदर तरीके से सजाएं।",
        mr: "आईने सांगण्यापूर्वी ५ मिनिटांत स्वतःचे अंथरूण व पुस्तके नीटनेटके लावा.",
        te: "అమ్మ చెప్పకముందే 5 నిమిషాల్లో మీ పడక, పుస్తకాలను మీరే అందంగా సర్దండి.",
        ta: "அம்மா சொல்லும் முன்பே 5 நிமிடத்தில் உங்கள் படுக்கை & புத்தகங்களை அழகாக அடுக்குங்கள்.",
        ml: "അമ്മ പറയുന്നതിന് മുമ്പ് 5 മിനിറ്റിനുള്ളിൽ നിങ്ങളുടെ കിടക്കയും പുസ്തകങ്ങളും ഭംഗിയായി അടുക്കുക.",
        en: "Before mom asks, arrange your bed, books, and shoes cleanly in 5 minutes—treat home as a temple."
      }
    },
    choiceQuestB: {
      title: {
        kn: "ಪ್ರಶಂಸೆ ಹಾಗೂ ಕಲಾ ಸೃಜನಶೀಲತೆ (Share & Compliment)",
        hi: "एक सच्ची प्रशंसा एवं कला सृजन",
        mr: "खरे कौतुक आणि कलात्मक कृती",
        te: "హృదయపూర్వక అభినందన & కళా సృజన",
        ta: "உள்ளன்பான பாராட்டு & கலைப் படைப்பு",
        ml: "ഹൃദയം നിറഞ്ഞ അഭിനന്ദനവും കലാസൃഷ്ടിയും",
        en: "Gracious Uplifter"
      },
      detail: {
        kn: "ಮನೆಯವರಿಗೆ ಅಡುಗೆ/ಕೆಲಸಕ್ಕೆ ಮನಃಪೂರ್ವಕ ಮೆಚ್ಚುಗೆ ನೀಡಿ ಮತ್ತು ಇಷ್ಟದ ತಿನಿಸು/ಆಟವನ್ನು ಪ್ರೀತಿಯಿಂದ ಹಂಚಿಕೊಳ್ಳಿ.",
        hi: "आज घर में भोजन बनाने वाले की सच्ची प्रशंसा करें और कोई चीज़ खुशी से साझा करें।",
        mr: "आज घरात जेवण बनवणाऱ्याचे मनापासून कौतुक करा आणि आपली आवडती गोष्ट वाटून घ्या.",
        te: "ఈరోజు ఇంట్లో వంట చేసినవారిని హృదయపూర్వకంగా మెచ్చుకొని మీకు నచ్చినదాన్ని పంచుకోండి.",
        ta: "இன்று சமைத்தவரை மனதாரப் பாராட்டி உங்களுக்குப் பிடித்ததைப் பகிர்ந்து கொள்ளுங்கள்.",
        ml: "ഇന്ന് ഭക്ഷണം ഉണ്ടാക്കിയവരെ അഭിനന്ദിക്കുകയും ഇഷ്ടമുള്ളത് മറ്റുള്ളവർക്ക് പങ്കുവെക്കുകയും ചെയ്യുക.",
        en: "Compliment today's meal cook genuinely & share a treat or help calmly with a sibling."
      }
    },
    coopFamilyMove: {
      kn: "ಇಡೀ ಕುಟುಂಬ ೧೫ ನಿಮಿಷ ಕಲೆ, ಹಾಡು, ರಂಗೋಲಿ ಅಥವಾ ಸೃಜನಶೀಲ ಆಟದಲ್ಲಿ ಭಾಗವಹಿಸುವುದು.",
      hi: "परिवार के साथ १५ मिनट संगीत, चित्रकला या कोई रचनात्मक आनंद साझा करें।",
      mr: "कुटुंबासोबत १५ मिनिटे गाणे, चित्रकला किंवा कलात्मक खेळ खेळावा.",
      te: "కుటుంబంతో 15 నిమిషాలు సంగీతం, చిత్రలేఖనం లేదా సృజనాత్మక ఆటలో పాల్గొనడం.",
      ta: "குடும்பத்துடன் 15 நிமிடம் இசை, ஓவியம் அல்லது படைப்பாற்றல் விளையாட்டில் பங்கேற்கவும்.",
      ml: "കുടുംബത്തോടൊപ്പം 15 മിനിറ്റ് സംഗീതത്തിലോ ചിത്രരചനയിലോ പങ്കെടുക്കുക.",
      en: "Family Co-Op: Create 1 shared moment of art, music, cooking together, or Rangoli."
    }
  },
  {
    weekdayIndex: 6,
    planetKey: "Saturn",
    virtueTag: {
      kn: "ಶನಿ — ತಾಳ್ಮೆ, ಸ್ವಾವಲಂಬನೆ ಮತ್ತು 'ಎಲ್ಲವೂ ನನಗೆ ಸಿಗಬೇಕು' ಹಠ ತ್ಯಾಗ",
      hi: "शनि — धैर्य, स्वावलंबन एवं ज़िद का त्याग",
      mr: "शनि — संयम, स्वावलंबन आणि अवाजवी हट्टाचा त्याग",
      te: "శని — ఓర్పు, స్వావలంబన & అనవసర మారాం వీడటం",
      ta: "சனி — பொறுமை, சுயசார்பு & தேவையற்ற பிடிவாதம் தவிர்த்தல்",
      ml: "ശനി — ക്ഷമയും സ്വാശ്രയത്വവും വാശി ഒഴിവാക്കലും",
      en: "Saturn (Shani) · Patience, Zero Entitlement & Quiet Ownership"
    },
    roughExample: {
      kn: "'ನನಗೆ ಈಗಲೇ ಬೇಕು! ಯಾಕೆ ಇಲ್ಲ ಅಂತೀರಾ?'",
      hi: "'मुझे अभी के अभी चाहिए! सबके पास है, मुझे क्यों नहीं?'",
      mr: "'मला आत्ताच हवंय! सगळ्यांकडे आहे, मला का नाही?'",
      te: "'నాకు ఇప్పుడే కావాలి! అందరి దగ్గరా ఉంది కదా!'",
      ta: "'எனக்கு இப்பவே வேண்டும்! எல்லாரிடமும் இருக்கே, எனக்கு ஏன் இல்லை?'",
      ml: "'എനിക്ക് ഇപ്പോൾ തന്നെ വേണം! എല്ലാവർക്കും ഉണ്ടല്ലോ!'",
      en: "'I want it RIGHT NOW! Everyone else has it — why do you always say no?'"
    },
    smoothExample: {
      kn: "'ಸರಿ, ಇದನ್ನು ಸಂಪಾದಿಸಲು ಅಥವಾ ಕಾಯಲು ನಾನು ಏನು ಶ್ರಮ ಹಾಕಬೇಕು ತಿಳಿಸಿ!'",
      hi: "'ठीक है, मैं समझ गया — इसे पाने या सीखने के लिए मुझे क्या तैयारी करनी होगी?'",
      mr: "'ठीक आहे, हे मिळवण्यासाठी किंवा वाट पाहण्यासाठी मी कोणता प्रयत्न करू?'",
      te: "'సరే అర్థమైంది — దీన్ని పొందడానికి నేను ఏ కృషి చేయాలో చెప్పండి!'",
      ta: "'சரி புரிகிறது — இதைப் பெற நான் என்ன முயற்சி செய்ய வேண்டும் என்று சொல்லுங்கள்!'",
      ml: "'ശരി മനസ്സിലായി — ഇത് നേടാനായി ഞാൻ എന്ത് പരിശ്രമമാണ് ചെയ്യേണ്ടത്?'",
      en: "'Okay, I understand the boundary. What consistent effort can I put in to earn it?'"
    },
    choiceQuestA: {
      title: {
        kn: "ಮನೆ ನಮ್ಮ ಜಂಟಿ ಕುಟುಂಬ — ಹಕ್ಕು ಅಲ್ಲ, ಕರ್ತವ್ಯ!",
        hi: "घर एक साझा टीम है — सेवक नहीं, सहयोगी बनें",
        mr: "घर ही आपली टीम आहे — कामात सहभाग घ्या",
        te: "ఇల్లు ఒక కుటుంబ బృందం — బాధ్యతతో సాయం చేయండి",
        ta: "வீடு ஒரு கூட்டுக் குடும்பம் — பொறுப்புடன் உதவுங்கள்",
        ml: "വീട് നമ്മുടെ കൂട്ടായ്മ — ഉത്തരവാദിത്തത്തോടെ സഹായിക്കൂ",
        en: "Home Contributor Mindset"
      },
      detail: {
        kn: "ಒಂದು ಕಷ್ಟದ ಅಥವಾ ಬೋರಿಂಗ್ ಕೆಲಸವನ್ನು (ಕಸ/ಬಟ್ಟೆ/ಪಾತ್ರೆ/ಹಿರಿಯರಿಗೆ ಸೇವೆ) ದೂರು ಇಲ್ಲದೆ ಮುಗಿಸಿ.",
        hi: "बिना मुँह बनाए घर के किसी एक काम (कपड़े समेटना, कचरा, पौधों को पानी) को पूरा करें।",
        mr: "तक्रार न करता घरातील एक जबाबदारीचे काम (कपडे, झाडांना पाणी, पसारा आवरणे) पूर्ण करा.",
        te: "చిరాకు పడకుండా ఇంటి పనిని (మొక్కలకు నీళ్ళు, బట్టలు మడతపెట్టడం) పూర్తి చేయండి.",
        ta: "முகச்சுளிப்பின்றி வீட்டு வேலை ஒன்றை (செடிக்கு நீர் ஊற்றுதல், துணி மடித்தல்) முடித்து வையுங்கள்.",
        ml: "മടിയും പരാതിയും ഇല്ലാതെ വീട്ടിലെ ഒരു ജോലി (ചെടി നനയ്ക്കൽ/വസ്ത്രം മടക്കൽ) പൂർത്തിയാക്കുക.",
        en: "Finish 1 unglamorous household chore (watering plants, folding laundry, sorting trash) calmly without expecting a reward."
      }
    },
    choiceQuestB: {
      title: {
        kn: "ತಾಳ್ಮೆ ಮತ್ತು ಸಾಲಿನಲ್ಲಿ ಕಾಯುವ ಶಿಸ್ತು",
        hi: "धैर्य एवं कतार/प्रतीक्षा अनुशासन",
        mr: "संयम आणि प्रतीक्षा करण्याची शिस्त",
        te: "ఓర్పు మరియు వేచి ఉండే క్రమశిక్షణ",
        ta: "பொறுமை மற்றும் காத்திருக்கும் ஒழுங்கு",
        ml: "ക്ഷമയും കാത്തിരിക്കാനുള്ള ശീലവും",
        en: "Patient Saturn Reset"
      },
      detail: {
        kn: "ಇಂದು ಬಯಸಿದ ತಕ್ಷಣ ಪಡೆಯದೆ ೧೫ ನಿಮಿಷ ತಾಳ್ಮೆಯಿಂದ ಕಾಯುವುದನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ ಮತ್ತು 'ಇಲ್ಲ' ಎನ್ನುವ ಉತ್ತರವನ್ನು ನಗುತ್ತಾ ಒಪ್ಪಿಕೊಳ್ಳಿ.",
        hi: "आज किसी 'ना' को सुनकर गुस्सा न हों; १५ मिनट धैर्य रखने पर आपका शनि संयम बल बढ़ता है।",
        mr: "आज एखाद्या गोष्टीला 'नाही' ऐकल्यावर राग न मानता हसून स्वीकारा; संयम वाढवा.",
        te: "ఈరోజు ఏదైనా 'వద్దు' అన్నప్పుడు కోపగించుకోకుండా ప్రశాంతంగా అంగీకరించండి.",
        ta: "இன்று 'இல்லை' என்ற பதிலைக் கேட்டாலும் கோபமின்றிப் புன்னகையுடன் ஏற்றுக்கொள்ளுங்கள்.",
        ml: "ഇന്ന് 'ഇല്ല' എന്ന മറുപടി കേട്ടാലും ദേഷ്യപ്പെടാതെ ശാന്തമായി അംഗീകരിക്കുക.",
        en: "Practice accepting one 'Not right now / No' today with a calm nod and zero drama."
      }
    },
    coopFamilyMove: {
      kn: "ಶನಿವಾರ ರಾತ್ರಿ 'ಫೋನ್-ಮುಕ್ತ ಕುಟುಂಬ ಡಿನ್ನರ್' ಹಾಗೂ ವಾರದ ಗೆಲುವುಗಳ ಸಂಭ್ರಮ!",
      hi: "शनिवार रात्रि 'फोन-मुक्त पारिवारिक भोजन' एवं सप्ताह की अच्छी आदतों का उत्सव!",
      mr: "शनिवारी रात्री 'फोन-मुक्त कौटुंबिक जेवण' आणि आठवड्यातील चांगल्या सवयींचे कौतुक!",
      te: "శనివారం రాత్రి 'ఫోన్-రహిత కుటుంబ విందు' & వారపు మంచి పనుల అభినందన!",
      ta: "சனி இரவு 'போன் இல்லா குடும்ப உணவு' மற்றும் வாரத்தின் நற்செயல்களைக் கொண்டாடுங்கள்!",
      ml: "ശനിയാഴ്ച രാത്രി 'ഫോൺ ഇല്ലാത്ത കുടുംബ അത്താഴവും' ആഴ്ചയിലെ നന്മകളുടെ ആഘോഷവും!",
      en: "Family Co-Op: Full Phone-Free Family Meal celebrating 1 positive character change from this week."
    }
  }
];
