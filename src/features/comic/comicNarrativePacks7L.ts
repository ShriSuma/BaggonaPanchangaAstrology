/**
 * Pure 7-Language Collector's Graphic-Novel Editions for Baggona Panchanga:
 *  - Brand Dedication & Ownership Copy
 *  - 12 Age x Gender Noble Hero Archetype Titles
 *  - Live 1%–100% Loader Stage Labels
 *  - Pure Vedic Panchanga & Gochara Labels (Zero English leakage in regional packs)
 *  - Strict Speaker-Matched Narrative Grammar (Shreeram Pandit 2nd-person Guru voice)
 */

import type { SevenLang } from "../../services/sampoornaMaster25Locale7L";
import { normalizeSevenLang } from "../../services/sampoornaMaster25Locale7L";
import type { ComicSuperheroArchetype } from "./types";

export interface BrandDedicationPack {
  brandName: string;
  exclusiveTitle: string;
  exclusiveMessageTemplate: string; // supports {name}, {heroTitle}
  headerJourneyBanner: string;
  freshEditionBadge: string;
  freshStoryBtn: string;
  createDownloadBtn: string;
  createDownloadSub: string;
  readComicBtn: string;
}

export interface LoaderStagePack {
  modalTitle: string;
  modalSubtitle: string;
  astroStage: string;
  storyboardStage: string;
  comicStage: string;
  pdfStagePrefix: string;
  completeStage: string;
  completeSub: string;
  openReaderBtn: string;
  freshRegenBtn: string;
  stepAstro: string;
  stepStory: string;
  stepComic: string;
  stepPdf: string;
  stepDone: string;
}

export interface PanchangaHeaderPack {
  tithi: string;
  vara: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  hora: string;
  balance: string;
  samvatsara: string;
  pratyantara: string;
  actLifeTitle: string;
  lifeDiagramTitle: string;
  lifeDiagramSub: string;
  birthLabel: string;
  todayLabel: string;
  horizonLabel: string;
  gocharaTitle: string;
  favorable: string;
  neutral: string;
  caution: string;
  housePrefix: string;
}

export interface HeroCoverLanguagePack {
  starringLabel: string;
  issueTag: string;
  collectorStamp: string;
  turnPageCta: string;
  archetypeTitles: Record<ComicSuperheroArchetype, string>;
}

export interface CombinatorialStoryPack {
  lenses: string[];
  birthOpeners: string[];
  childhoodBridges: string[];
  gocharaFrames: string[];
  dashaFrames: string[];
  futureArcs: string[];
  cautionWisdoms: string[];
  finaleBlessings: string[];
}

export const BRAND_COVER_7L: Record<SevenLang, BrandDedicationPack> = {
  kn: {
    brandName: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥",
    exclusiveTitle: "ವೈಯಕ್ತಿಕ ಸಂಗ್ರಹ ಯೋಗ್ಯ ಚಿತ್ರಕಥಾ ಗ್ರಂಥ",
    exclusiveMessageTemplate:
      "{name} ಅವರ ಜನ್ಮ ನಕ್ಷತ್ರ, ದಶಾ-ಭುಕ್ತಿ ಹಾಗೂ ಗ್ರಹ ಬಲದ ಆಧಾರದ ಮೇಲೆ ಕೇವಲ '{heroTitle}' ಪಯಣಕ್ಕಾಗಿಯೇ ರಚಿಸಿದ ವಿಶೇಷ ಚಿತ್ರಕಥಾ ಆವೃತ್ತಿ.",
    headerJourneyBanner: "ಜನ್ಮ ಉದಯ → ಬಾಲ್ಯ-ವರ್ತಮಾನ → ಪ್ರಸ್ತುತ ದಶಾ → ಮುಂದಿನ ೫ ವರ್ಷಗಳ ದಿಗ್ವಿಜಯ",
    freshEditionBadge: "ವಿಶೇಷ ಸಂಚಿಕೆ",
    freshStoryBtn: "🎲 ಹೊಸ ಸಂಚಿಕೆ ರಚಿಸಿ",
    createDownloadBtn: "✨ ನಿಮ್ಮ ಜೀವನ ಚಿತ್ರಕಥಾ ಪುಸ್ತಕ ರಚಿಸಿ & ಡೌನ್‌ಲೋಡ್ (PDF)",
    createDownloadSub: "೧%–೧೦೦% ಪ್ರಗತಿ ಸೂಚಕ • ವಯಸ್ಸು-ಲಿಂಗ ಆಧಾರಿತ ವಿಶೇಷ ಚಿತ್ರ • ೫ ವರ್ಷದ ಭವಿಷ್ಯ ಗ್ರಂಥ",
    readComicBtn: "📖 ಚಿತ್ರಕಥೆ ಓದಿ",
  },
  en: {
    brandName: "BAGGONA PANCHANGA",
    exclusiveTitle: "COLLECTOR'S ILLUSTRATED CHRONICLE EDITION",
    exclusiveMessageTemplate:
      "Crafted exclusively for {name} as \"{heroTitle}\" — uniting authentic Vedic Janma Kundali, live Gochara transits, and your Next 5 Years destiny arc in graphic-novel form.",
    headerJourneyBanner: "ORIGIN SKY → LIFE CHRONICLE → ACTIVE DASHA → NEXT 5 YEARS",
    freshEditionBadge: "Collector's Issue",
    freshStoryBtn: "🎲 Fresh Edition",
    createDownloadBtn: "✨ Create & Download Illustrated Destiny Book (PDF)",
    createDownloadSub: "1%–100% Live Press • Age & Gender Authentic Art • Complete Birth-to-5Y Chronicle",
    readComicBtn: "📖 Read Comic Book",
  },
  hi: {
    brandName: "॥ बग्गोणा पंचांग ॥",
    exclusiveTitle: "संग्रहणीय वैयक्तिक जीवन चित्रकथा संस्करण",
    exclusiveMessageTemplate:
      "{name} की वास्तविक जन्म कुंडली, गोचर एवं दशा-भुक्ति पर आधारित — केवल \"{heroTitle}\" की जीवन-गाथा के लिए विशेष रूप से रचित।",
    headerJourneyBanner: "जन्म उदय → जीवन यात्रा → वर्तमान दशा → आगामी ५ वर्षों का पथ",
    freshEditionBadge: "विशेष संस्करण",
    freshStoryBtn: "🎲 नवीन संस्करण रचें",
    createDownloadBtn: "✨ अपनी जीवन चित्रकथा पुस्तक बनाएं एवं डाउनलोड करें (PDF)",
    createDownloadSub: "१%–१००% प्रगति सूचक • आयु-लिंग अनुरूप चित्रण • संपूर्ण जीवन गाथा",
    readComicBtn: "📖 चित्रकथा पढ़ें",
  },
  mr: {
    brandName: "॥ बग्गोणा पंचांग ॥",
    exclusiveTitle: "संग्राह्य वैयक्तिक जीवन चित्रकथा आवृत्ती",
    exclusiveMessageTemplate:
      "{name} यांच्या अचूक जन्मकुंडली, गोचर व दशा-भुक्तीवर आधारित — केवळ \"{heroTitle}\" यांच्या प्रवासासाठी खास रचलेली चित्रकथा.",
    headerJourneyBanner: "जन्म उदय → जीवन प्रवास → वर्तमान दशा → पुढील ५ वर्षांचे भविष्य",
    freshEditionBadge: "विशेष आवृत्ती",
    freshStoryBtn: "🎲 नवीन आवृत्ती रचा",
    createDownloadBtn: "✨ तुमचे जीवन चित्रकथा पुस्तक तयार करा व डाउनलोड करा (PDF)",
    createDownloadSub: "१%–१००% थेट प्रगती • वय-लिंग आधारित चित्रण • संपूर्ण जीवन कथा",
    readComicBtn: "📖 चित्रकथा वाचा",
  },
  te: {
    brandName: "॥ బగ్గొణ పంచాంగం ॥",
    exclusiveTitle: "ప్రత్యేక వ్యక్తిగత జీవిత చిత్రకథా గ్రంథం",
    exclusiveMessageTemplate:
      "{name} గారి జన్మ కుండలి, గోచారం మరియు దశా-భుక్తుల ఆధారంగా \"{heroTitle}\" జీవన ప్రయాణం కోసం ప్రత్యేకంగా రూపొందించిన సంచిక.",
    headerJourneyBanner: "జన్మ ఉదయం → జీవన ప్రయాణం → ప్రస్తుత దశ → రాబోయే 5 ఏళ్ల విజయం",
    freshEditionBadge: "ప్రత్యేక సంచిక",
    freshStoryBtn: "🎲 కొత్త సంచిక సృష్టించండి",
    createDownloadBtn: "✨ మీ జీవిత చిత్రకథా పుస్తకం సృష్టించండి & డౌన్‌లోడ్ (PDF)",
    createDownloadSub: "1%–100% ప్రత్యక్ష సూచిక • వయసు-లింగం ఆధారిత చిత్రం • పూర్తి జీవన కథ",
    readComicBtn: "📖 చిత్రకథ చదవండి",
  },
  ta: {
    brandName: "॥ பக்கோண பஞ்சாங்கம் ॥",
    exclusiveTitle: "தனித்துவச் சேகரிப்புச் சித்திரக் கதைப் பதிப்பு",
    exclusiveMessageTemplate:
      "{name} அவர்களின் ஜென்ம ஜாதகம், கோச்சாரம் மற்றும் தசா-புக்தி அடிப்படையில் \"{heroTitle}\" பயணத்திற்காகத் தனிப்பட்ட முறையில் உருவாக்கப்பட்ட நூல்.",
    headerJourneyBanner: "பிறப்பு உதயம் → வாழ்க்கைப் பயணம் → நடப்பு தசை → அடுத்த 5 ஆண்டுகள்",
    freshEditionBadge: "சிறப்புப் பதிப்பு",
    freshStoryBtn: "🎲 புதிய பதிப்பு உருவாக்கு",
    createDownloadBtn: "✨ உங்கள் சித்திரக் கதைப் புத்தகத்தை உருவாக்கிப் பதிவிறக்கவும் (PDF)",
    createDownloadSub: "1%–100% நேரலை நிலை • வயது-பாலின சித்திரம் • முழு வாழ்க்கைக் கதை",
    readComicBtn: "📖 சித்திரக் கதை படிக்க",
  },
  ml: {
    brandName: "॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥",
    exclusiveTitle: "വ്യക്തിഗത ശേഖരണ ചിത്രകഥാ പതിപ്പ്",
    exclusiveMessageTemplate:
      "{name} എന്ന വ്യക്തിയുടെ ജന്മകുണ്ഡലി, ഗോചരം, ദശാ-ഭുക്തി എന്നിവയെ ആസ്പദമാക്കി \"{heroTitle}\" യാത്രയ്ക്കായി പ്രത്യേകം ഒരുക്കിയ ചിത്രകഥാ ഗ്രന്ഥം.",
    headerJourneyBanner: "ജന്മ ഉദയം → ജീവിതയാത്ര → നിലവിലെ ദശ → അടുത്ത 5 വർഷം",
    freshEditionBadge: "പ്രത്യേക പതിപ്പ്",
    freshStoryBtn: "🎲 പുതിയ പതിപ്പ് സൃഷ്ടിക്കുക",
    createDownloadBtn: "✨ നിങ്ങളുടെ ചിത്രകഥാ പുസ്തകം സൃഷ്ടിച്ച് ഡൗൺലോഡ് ചെയ്യുക (PDF)",
    createDownloadSub: "1%–100% തത്സമയ പ്രോഗ്രസ് • പ്രായ-ലിംഗ ചിത്രീകരണം • സമ്പൂർണ്ണ ജീവിതകഥ",
    readComicBtn: "📖 ചിത്രകഥ വായിക്കുക",
  },
};

export const HERO_COVER_7L: Record<SevenLang, HeroCoverLanguagePack> = {
  kn: {
    starringLabel: "ಕಥಾನಾಯಕ",
    issueTag: "ಸಂಚಿಕೆ #೦೧ • ಜೀವನ ಕಾವ್ಯ",
    collectorStamp: "ಶುಭ ಸಂಕಲ್ಪ ಆವೃತ್ತಿ",
    turnPageCta: "ಅಧ್ಯಾಯವನ್ನು ಪ್ರಾರಂಭಿಸಲು ಮುಂದಿನ ಪುಟಕ್ಕೆ ತೆರಳಿ →",
    archetypeTitles: {
      baby_boy: "ಬಾಲ ಕೃಷ್ಣ ತೇಜ",
      baby_girl: "ಬಾಲ ತಾರಾ ಶಕ್ತಿ",
      toddler_boy: "ಚಿಂಟು ಬಾಲ ವೀರ",
      toddler_girl: "ಚುಟ್ಕಿ ತೇಜಸ್ವಿನಿ",
      kid_boy: "ಬಾಲ ವೀರ ಅರ್ಜುನ",
      kid_girl: "ಬಾಲ ಶಕ್ತಿ ಕುವರಿ",
      teen_boy: "ತೇಜಸ್ವಿ ಯುವ ಸಾಧಕ",
      teen_girl: "ದಿವ್ಯ ತೇಜಸ್ವಿನಿ ನಾಯಕಿ",
      gents_hero: "ಸೂರ್ಯ ವೀರ ಮಹಾರಥಿ",
      lady_hero: "ಮಹಾ ಶಕ್ತಿ ವೀರಾಂಗನೆ",
      senior_man_hero: "ಭೀಷ್ಮ ಜ್ಞಾನ ತೇಜ",
      senior_woman_hero: "ರಾಜಮಾತಾ ಗಾಯತ್ರಿ ಶಕ್ತಿ",
    },
  },
  en: {
    starringLabel: "FEATURED PROTAGONIST",
    issueTag: "EDITION #01 • LIFE CHRONICLE",
    collectorStamp: "COLLECTOR'S MASTERWORK",
    turnPageCta: "TURN PAGE TO OPEN CHAPTER ONE →",
    archetypeTitles: {
      baby_boy: "Bala Krishna Light",
      baby_girl: "Little Tara Grace",
      toddler_boy: "Young Chintu Explorer",
      toddler_girl: "Little Chutki Luminary",
      kid_boy: "Bala Vira Pathfinder",
      kid_girl: "Vira Kumari Rising",
      teen_boy: "Tejasvi Young Champion",
      teen_girl: "Tejaswini Rising Star",
      gents_hero: "Surya Sovereign Protector",
      lady_hero: "Maha Shakti Sovereign",
      senior_man_hero: "Acharya Bhishma Wisdom",
      senior_woman_hero: "Rajmata Gayatri Grace",
    },
  },
  hi: {
    starringLabel: "मुख्य नायक",
    issueTag: "अंक #०१ • जीवन गाथा",
    collectorStamp: "संग्रहणीय विशेषांक",
    turnPageCta: "पहला अध्याय पढ़ने के लिए अगला पृष्ठ पलटें →",
    archetypeTitles: {
      baby_boy: "बाल कृष्ण तेज",
      baby_girl: "नन्हीं तारा शक्ति",
      toddler_boy: "चिंटू बाल वीर",
      toddler_girl: "छुटकी तेजस्विनी",
      kid_boy: "बाल वीर अर्जुन",
      kid_girl: "वीर कुमारी तारा",
      teen_boy: "तेजस्वी युवा साधक",
      teen_girl: "दिव्य तेजस्विनी नायिका",
      gents_hero: "सूर्य वीर महारथी",
      lady_hero: "महाशक्ति वीरांगना",
      senior_man_hero: "भीष्म ज्ञान तेज",
      senior_woman_hero: "राजमाता गायत्री शक्ति",
    },
  },
  mr: {
    starringLabel: "मुख्य नायक",
    issueTag: "अंक #०१ • जीवन गाथा",
    collectorStamp: "संग्राह्य विशेषांक",
    turnPageCta: "पहिला अध्याय वाचण्यासाठी पुढे पान उलटा →",
    archetypeTitles: {
      baby_boy: "बालकृष्ण तेज",
      baby_girl: "चिमुकली तारा शक्ती",
      toddler_boy: "चिंटू बालवीर",
      toddler_girl: "छुटकी तेजस्विनी",
      kid_boy: "बालवीर अर्जुन",
      kid_girl: "वीरकुमारी तेजस्विनी",
      teen_boy: "तेजस्वी युवा साधक",
      teen_girl: "दिव्य तेजस्विनी नायिका",
      gents_hero: "सूर्य वीर महारथी",
      lady_hero: "महाशक्ती वीरांगना",
      senior_man_hero: "भीष्म ज्ञान तेज",
      senior_woman_hero: "राजमाता गायत्री शक्ती",
    },
  },
  te: {
    starringLabel: "కథానాయకుడు",
    issueTag: "సంచిక #01 • జీవన గాథ",
    collectorStamp: "ప్రత్యేక సంచిక",
    turnPageCta: "మొదటి అధ్యాయం చదవడానికి తదుపరి పేజీకి వెళ్లండి →",
    archetypeTitles: {
      baby_boy: "బాల కృష్ణ తేజం",
      baby_girl: "చిట్టి తారక శక్తి",
      toddler_boy: "చింటు బాల వీరుడు",
      toddler_girl: "చుట్కీ తేజస్విని",
      kid_boy: "బాల వీర అర్జున",
      kid_girl: "వీర కుమారి శక్తి",
      teen_boy: "తేజస్వి యువ సాధకుడు",
      teen_girl: "దివ్య తేజస్విని నాయిక",
      gents_hero: "సూర్య వీర మహారథి",
      lady_hero: "మహా శక్తి వీరాంగన",
      senior_man_hero: "భీష్మ జ్ఞాన తేజం",
      senior_woman_hero: "రాజమాత గాయత్రి శక్తి",
    },
  },
  ta: {
    starringLabel: "கதாநாயகன்",
    issueTag: "இதழ் #01 • வாழ்க்கைக் காவியம்",
    collectorStamp: "சிறப்புச் சேகரிப்புப் பதிப்பு",
    turnPageCta: "முதல் அத்தியாயத்தைத் திறக்கப் பக்கம் புரட்டவும் →",
    archetypeTitles: {
      baby_boy: "பால கிருஷ்ண தேஜஸ்",
      baby_girl: "சின்னத் தாரா சக்தி",
      toddler_boy: "சிண்டு பால வீரன்",
      toddler_girl: "சுட்கி தேஜஸ்வினி",
      kid_boy: "பால வீர அர்ஜுனன்",
      kid_girl: "வீர குமாரி சக்தி",
      teen_boy: "தேஜஸ்வி இளைய சாதகர்",
      teen_girl: "திவ்ய தேஜஸ்வினி நாயகி",
      gents_hero: "சூரிய வீர மகாரதி",
      lady_hero: "மகா சக்தி வீராங்கனை",
      senior_man_hero: "பீஷ்ம ஞான தேஜஸ்",
      senior_woman_hero: "ராஜமாதா காயத்ரி சக்தி",
    },
  },
  ml: {
    starringLabel: "കഥാനായകൻ",
    issueTag: "ലക്കം #01 • ജീവിതകാവ്യം",
    collectorStamp: "പ്രത്യേക ശേഖരണ പതിപ്പ്",
    turnPageCta: "ആദ്യ അധ്യായം വായിക്കാൻ അടുത്ത പേജിലേക്ക് നീങ്ങുക →",
    archetypeTitles: {
      baby_boy: "ബാലകൃഷ്ണ തേജസ്സ്",
      baby_girl: "കുഞ്ഞു താരാ ശക്തി",
      toddler_boy: "ചിന്റു ബാലവീരൻ",
      toddler_girl: "ചുട്കി തേജസ്വിനി",
      kid_boy: "ബാലവീര അർജ്ജുനൻ",
      kid_girl: "വീരകുമാരി ശക്തി",
      teen_boy: "തേജസ്വി യുവസാധകൻ",
      teen_girl: "ദിവ്യ തേജസ്വിനി നായിക",
      gents_hero: "സൂര്യ വീര മഹാരഥി",
      lady_hero: "മഹാശക്തി വീരാംഗന",
      senior_man_hero: "ഭീഷ്മ ജ്ഞാന തേജസ്സ്",
      senior_woman_hero: "രാജമാതാ ഗായത്രി ശക്തി",
    },
  },
};

export const LOADER_TEXT_7L: Record<SevenLang, LoaderStagePack> = {
  kn: {
    modalTitle: "ಬಗ್ಗೋಣ ಚಿತ್ರಕಥಾ ಮುದ್ರಣಾಲಯ",
    modalSubtitle: "ನಿಮ್ಮ ಜನ್ಮ ವಿವರಗಳಿಂದ ಅತ್ಯುತ್ತಮ ಕನ್ನಡ ಚಿತ್ರಕಥೆ ಮತ್ತು PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ",
    astroStage: "೧೦೦% ನಿಖರ ಜನ್ಮ ಕುಂಡಲಿ, ಪಂಚಾಂಗ, ಗೋಚಾರ & ದಶಾ-ಭುಕ್ತಿ ಗಣನೆ ನಡೆಯುತ್ತಿದೆ...",
    storyboardStage: "ಜನ್ಮದಿಂದ ಇಂದಿನವರೆಗೆ & ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಕಥಾ ನಿರೂಪಣೆ ಮತ್ತು ಸಂಭಾಷಣೆ ರಚನೆಯಾಗುತ್ತಿದೆ...",
    comicStage: "ವಯಸ್ಸು & ಲಿಂಗಕ್ಕೆ ತಕ್ಕ ವಿಶೇಷ ಚಿತ್ರಗಳು ಹಾಗೂ ಗ್ರಹ ಚಕ್ರಗಳು ಸಿದ್ಧವಾಗುತ್ತಿವೆ...",
    pdfStagePrefix: "ಉನ್ನತ ಗುಣಮಟ್ಟದ ಚಿತ್ರಕಥೆ PDF ಪುಟ ಮುದ್ರಣ",
    completeStage: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಚಿತ್ರಕಥಾ ಪುಸ್ತಕ PDF ಡೌನ್‌ಲೋಡ್ ಪೂರ್ಣಗೊಂಡಿದೆ!",
    completeSub: "ಇದೀಗ PDF ಉಳಿಸಲಾಗಿದೆ. ಈಗಲೇ ಪುಟ ತಿರುಗಿಸಿ ಓದಬಹುದು ಅಥವಾ ಹೊಸ ಸಂಚಿಕೆ ರಚಿಸಬಹುದು.",
    openReaderBtn: "📖 ಚಿತ್ರಕಥಾ ಪುಸ್ತಕ ಈಗಲೇ ಓದಿ",
    freshRegenBtn: "🎲 ಮತ್ತೊಂದು ಹೊಸ ಸಂಚಿಕೆ ರಚಿಸಿ",
    stepAstro: "ಕುಂಡಲಿ & ಗೋಚಾರ",
    stepStory: "ಕಥಾ ಸಂಭಾಷಣೆ",
    stepComic: "ಚಿತ್ರ & ನಕ್ಷೆ",
    stepPdf: "PDF ಮುದ್ರಣ",
    stepDone: "ಸಿದ್ಧವಾಯಿತು",
  },
  en: {
    modalTitle: "Baggona Graphic Novel Press",
    modalSubtitle: "Composing your bespoke illustrated chronicle & high-DPI PDF",
    astroStage: "Computing 100% live Janma Kundali, Gochara transits, Dasha-Bhukti & 6-Anga Panchanga...",
    storyboardStage: "Writing clear Narrator captions & dialogue between Shreeram Pandit and you...",
    comicStage: "Crafting age- & gender-matched graphic novel portraits & astrological charts...",
    pdfStagePrefix: "Rendering Collector's PDF sheet",
    completeStage: "Your Illustrated Destiny Chronicle PDF Is Downloaded!",
    completeSub: "Your unique Collector's Issue is saved. Open the Cover & Flip Book or generate a fresh edition.",
    openReaderBtn: "📖 Open Comic Book Reader",
    freshRegenBtn: "🎲 Roll Another Fresh Edition",
    stepAstro: "Kundali & Sky",
    stepStory: "Dialogue",
    stepComic: "Art & Charts",
    stepPdf: "PDF Press",
    stepDone: "Downloaded",
  },
  hi: {
    modalTitle: "बग्गोणा चित्रकथा मुद्रणालय",
    modalSubtitle: "आपकी जन्म कुंडली से उत्कृष्ट चित्रकथा व PDF तैयार हो रही है",
    astroStage: "१००% सटीक जन्म कुंडली, गोचर, दशा-भुक्ति और पंचांग गणना जारी है...",
    storyboardStage: "जन्म से आज तक व अगले ५ वर्षों के संवाद तथा कथा-निरूपण लिखे जा रहे हैं...",
    comicStage: "आयु-लिंग अनुरूप कलात्मक चित्र एवं ग्रह चक्र सजाए जा रहे हैं...",
    pdfStagePrefix: "उच्च गुणवत्ता PDF पृष्ठ मुद्रण",
    completeStage: "आपकी चित्रकथा पुस्तक PDF डाउनलोड हो गई है!",
    completeSub: "आपका विशेष संस्करण सुरक्षित है। आप इसे अभी पढ़ सकते हैं।",
    openReaderBtn: "📖 चित्रकथा अभी पढ़ें",
    freshRegenBtn: "🎲 एक और नया संस्करण रचें",
    stepAstro: "कुंडली व गोचर",
    stepStory: "कथा व संवाद",
    stepComic: "चित्र व चक्र",
    stepPdf: "PDF मुद्रण",
    stepDone: "पूर्ण हुआ",
  },
  mr: {
    modalTitle: "बग्गोणा चित्रकथा मुद्रणालय",
    modalSubtitle: "तुमच्या जन्मकुंडलीवरून सुबक चित्रकथा व PDF तयार होत आहे",
    astroStage: "१००% अचूक जन्मकुंडली, गोचर, दशा-भुक्ती व पंचांग मोजणी सुरू आहे...",
    storyboardStage: "जन्मापासून आजपर्यंत व पुढील ५ वर्षांचे संवाद व निवेदन तयार होत आहे...",
    comicStage: "वय-लिंग अनुरूप चित्रण व ग्रह तक्ते साकारत आहेत...",
    pdfStagePrefix: "उच्च दर्जाची PDF पान छपाई",
    completeStage: "तुमचे जीवन चित्रकथा पुस्तक डाउनलोड झाले आहे!",
    completeSub: "तुमची खास आवृत्ती जतन झाली आहे. तुम्ही आत्ताच ती वाचू शकता.",
    openReaderBtn: "📖 चित्रकथा आत्ताच वाचा",
    freshRegenBtn: "🎲 आणखी एक नवीन आवृत्ती तयार करा",
    stepAstro: "कुंडली व गोचर",
    stepStory: "कथा व संवाद",
    stepComic: "चित्र व तक्ते",
    stepPdf: "PDF छपाई",
    stepDone: "पूर्ण झाले",
  },
  te: {
    modalTitle: "బగ్గొణ చిత్రకథా ముద్రణాలయం",
    modalSubtitle: "మీ జన్మ వివరాలతో నాణ్యమైన చిత్రకథ & PDF సిద్ధమవుతోంది",
    astroStage: "100% ఖచ్చితమైన జన్మ కుండలి, గోచారం, దశా-భుక్తి & పంచాంగ గణన జరుగుతోంది...",
    storyboardStage: "జన్మ నుండి నేటి వరకు & రాబోయే 5 ఏళ్ల స్పష్టమైన కథా సంభాషణలు సిద్ధమవుతున్నాయి...",
    comicStage: "మీ వయసు, లింగానికి తగిన కళాత్మక చిత్రాలు & గ్రహ చక్రాలు రూపుదిద్దుకుంటున్నాయి...",
    pdfStagePrefix: "నాణ్యమైన PDF పేజీ ముద్రణ",
    completeStage: "మీ జీవిత చిత్రకథా పుస్తకం PDF డౌన్‌లోడ్ పూర్తయింది!",
    completeSub: "మీ ప్రత్యేక సంచిక సేవ్ చేయబడింది. ఇప్పుడే చదవండి!",
    openReaderBtn: "📖 చిత్రకథ ఇప్పుడే చదవండి",
    freshRegenBtn: "🎲 మరో కొత్త సంచిక సృష్టించండి",
    stepAstro: "కుండలి & గోచారం",
    stepStory: "కథా సంభాషణ",
    stepComic: "చిత్రాలు & చక్రాలు",
    stepPdf: "PDF ముద్రణ",
    stepDone: "పూర్తయింది",
  },
  ta: {
    modalTitle: "பக்கோண சித்திரக் கதை அச்சகம்",
    modalSubtitle: "உங்கள் பிறப்பு விவரங்களிலிருந்து நேர்த்தியான சித்திரக் கதை & PDF உருவாகிறது",
    astroStage: "100% துல்லிய ஜாதகம், கோச்சாரம், தசா-புக்தி & பஞ்சாங்கம் கணிக்கப்படுகிறது...",
    storyboardStage: "பிறப்பு முதல் இன்று வரை & அடுத்த 5 ஆண்டு உரையாடல்கள் எழுதப்படுகின்றன...",
    comicStage: "வயது-பாலினச் சித்திரங்கள் & கிரக வரைபடங்கள் உருவாக்கப்படுகின்றன...",
    pdfStagePrefix: "உயர் தர PDF பக்கம் அச்சிடப்படுகிறது",
    completeStage: "உங்கள் சித்திரக் கதைப் புத்தகம் பதிவிறக்கம் முடிந்தது!",
    completeSub: "உங்கள் சிறப்புப் பதிப்பு சேமிக்கப்பட்டது. இப்போதே படித்து மகிழுங்கள்!",
    openReaderBtn: "📖 சித்திரக் கதையை இப்போதே படிக்கவும்",
    freshRegenBtn: "🎲 மற்றொரு புதிய பதிப்பை உருவாக்குக",
    stepAstro: "ஜாதகம் & கோச்சாரம்",
    stepStory: "கதை உரையாடல்",
    stepComic: "சித்திரம் & சக்கரம்",
    stepPdf: "PDF அச்சிடல்",
    stepDone: "முடிந்தது",
  },
  ml: {
    modalTitle: "ബഗ്ഗോണ ചിത്രകഥാ പ്രസ്സ്",
    modalSubtitle: "നിങ്ങളുടെ ജന്മവിവരങ്ങളിൽ നിന്ന് മനോഹരമായ ചിത്രകഥയും PDF ഉം തയ്യാറാകുന്നു",
    astroStage: "100% കൃത്യമായ ജന്മകുണ്ഡലി, ഗോചരം, ദശാ-ഭുക്തി, പഞ്ചാംഗം എന്നിവ കണക്കാക്കുന്നു...",
    storyboardStage: "ജനനം മുതൽ ഇന്നുവരെയും അടുത്ത 5 വർഷത്തെയും വ്യക്തമായ സംഭാഷണങ്ങൾ തയ്യാറാക്കുന്നു...",
    comicStage: "പ്രായത്തിനും ലിംഗത്തിനും ഇണങ്ങുന്ന ചിത്രങ്ങളും ഗ്രഹചക്രങ്ങളും ഒരുക്കുന്നു...",
    pdfStagePrefix: "മികച്ച PDF പേജ് പ്രിന്റ് ചെയ്യുന്നു",
    completeStage: "നിങ്ങളുടെ ജീവിത ചിത്രകഥാ പുസ്തകം PDF ഡൗൺലോഡ് പൂർത്തിയായി!",
    completeSub: "നിങ്ങളുടെ പ്രത്യേക പതിപ്പ് സേവ് ചെയ്തു. ഇപ്പോൾ തന്നെ വായിക്കൂ!",
    openReaderBtn: "📖 ചിത്രകഥ ഇപ്പോൾ വായിക്കുക",
    freshRegenBtn: "🎲 മറ്റൊരു പുതിയ പതിപ്പ് സൃഷ്ടിക്കുക",
    stepAstro: "കുണ്ഡലിയും ഗോചരവും",
    stepStory: "കഥാ സംഭാഷണം",
    stepComic: "ചിത്രങ്ങളും ചാർട്ടും",
    stepPdf: "PDF പ്രിന്റ്",
    stepDone: "പൂർത്തിയായി",
  },
};

export const PANCHANGA_LABELS_7L: Record<SevenLang, PanchangaHeaderPack> = {
  kn: {
    tithi: "ತಿಥಿ",
    vara: "ವಾರ",
    nakshatra: "ನಕ್ಷತ್ರ",
    yoga: "ನಿತ್ಯ ಯೋಗ",
    karana: "ಕರಣ",
    hora: "ಹೋರಾ",
    balance: "ಬದುಕಿನ ಮೊದಲ ಹಂತ",
    samvatsara: "ಸಂವತ್ಸರ",
    pratyantara: "ಸೂಕ್ಷ್ಮ ಸಹಾಯಕ ಹಂತ",
    actLifeTitle: "ಅಧ್ಯಾಯ ೨: ಬದುಕಿನ ಪಯಣ & ಇಂದಿನ ಸರಳ ಗ್ರಹ ಮಾರ್ಗದರ್ಶಿ",
    lifeDiagramTitle: "ಬದುಕಿನ ಹಂತಗಳ ನಕ್ಷೆ & ಇಂದಿನ ಆಕಾಶದ ಪ್ರಭಾವ",
    lifeDiagramSub: "ಹುಟ್ಟಿದಾಗಿನಿಂದ ಇಂದಿನವರೆಗೆ, ಹಾಗೂ ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಸರಳ ಜೀವನ ಮಾರ್ಗ",
    birthLabel: "ಜನ್ಮ",
    todayLabel: "ಇಂದು",
    horizonLabel: "+೫ ವರ್ಷ",
    gocharaTitle: "ಇಂದಿನ ಗ್ರಹ ಗೋಚಾರ (ಚಂದ್ರನಿಂದ ಭಾವ)",
    favorable: "ಶುಭ",
    neutral: "ಸಮ",
    caution: "ಎಚ್ಚರ",
    housePrefix: "ಭಾವ",
  },
  en: {
    tithi: "Tithi",
    vara: "Vara",
    nakshatra: "Nakshatra",
    yoga: "Yoga",
    karana: "Karana",
    hora: "Hora",
    balance: "Starting Life Chapter",
    samvatsara: "Samvatsara",
    pratyantara: "Weekly Helper Phase",
    actLifeTitle: "Chapter 2: Life Chronicle → Today & Everyday Sky Guide",
    lifeDiagramTitle: "Your Life Chapters Roadmap & Today's Sky Support",
    lifeDiagramSub: "From birth through today to your next 5 years — explained in plain everyday words",
    birthLabel: "Birth",
    todayLabel: "Today",
    horizonLabel: "+5 Yrs",
    gocharaTitle: "Today's Planetary Transits (House from Natal Moon)",
    favorable: "Strong",
    neutral: "Balanced",
    caution: "Watchful",
    housePrefix: "House",
  },
  hi: {
    tithi: "तिथि",
    vara: "वार",
    nakshatra: "नक्षत्र",
    yoga: "नित्य योग",
    karana: "करण",
    hora: "होरा",
    balance: "जीवन का पहला चरण",
    samvatsara: "संवत्सर",
    pratyantara: "सूक्ष्म सहायक",
    actLifeTitle: "अध्याय २: जन्म से आज तक एवं आज का सरल ग्रह प्रभाव",
    lifeDiagramTitle: "जीवन के चरणों का मानचित्र व आज का ग्रह सहयोग",
    lifeDiagramSub: "जन्म से आज तक और अगले ५ वर्षों की सरल जीवन-यात्रा",
    birthLabel: "जन्म",
    todayLabel: "आज",
    horizonLabel: "+५ वर्ष",
    gocharaTitle: "आज का ग्रह गोचर (चंद्र से भाव)",
    favorable: "शुभ",
    neutral: "सम",
    caution: "सजग",
    housePrefix: "भाव",
  },
  mr: {
    tithi: "तिथी",
    vara: "वार",
    nakshatra: "नक्षत्र",
    yoga: "नित्य योग",
    karana: "करण",
    hora: "होरा",
    balance: "जीवनाचा पहिला टप्पा",
    samvatsara: "संवत्सर",
    pratyantara: "सूक्ष्म सहाय्यक",
    actLifeTitle: "अध्याय २: जन्मापासून आजपर्यंत व आजचा सोपा ग्रह प्रभाव",
    lifeDiagramTitle: "जीवनातील टप्प्यांचा नकाशा व आजचा ग्रह आधार",
    lifeDiagramSub: "जन्मापासून आजपर्यंत आणि पुढील ५ वर्षांचा सोपा जीवन प्रवास",
    birthLabel: "जन्म",
    todayLabel: "आज",
    horizonLabel: "+५ वर्षे",
    gocharaTitle: "आजचे ग्रह गोचर (चंद्रापासून भाव)",
    favorable: "शुभ",
    neutral: "सम",
    caution: "दक्षता",
    housePrefix: "भाव",
  },
  te: {
    tithi: "తిథి",
    vara: "వారం",
    nakshatra: "నక్షత్రం",
    yoga: "నిత్య యోగం",
    karana: "కరణం",
    hora: "హోర",
    balance: "జీవిత మొదటి దశ",
    samvatsara: "సంవత్సరం",
    pratyantara: "సూక్ష్మ సహాయకుడు",
    actLifeTitle: "అధ్యాయం 2: జన్మ నుండి నేటి వరకు & సులభ గ్రహ సలహా",
    lifeDiagramTitle: "జీవిత దశల రోడ్‌మ్యాప్ & నేటి గ్రహ సహకారం",
    lifeDiagramSub: "పుట్టినప్పటి నుండి నేటి వరకు మరియు వచ్చే 5 ఏళ్ల సులభ జీవన మార్గం",
    birthLabel: "జన్మ",
    todayLabel: "నేడు",
    horizonLabel: "+5 సం.",
    gocharaTitle: "నేటి గ్రహ గోచారం (చంద్రుని నుండి భావం)",
    favorable: "శుభం",
    neutral: "సమం",
    caution: "జాగ్రత్త",
    housePrefix: "భావం",
  },
  ta: {
    tithi: "திதி",
    vara: "வாரம்",
    nakshatra: "நட்சத்திரம்",
    yoga: "நித்ய யோகம்",
    karana: "கரணம்",
    hora: "ஹோரை",
    balance: "தொடக்க வாழ்க்கைப் பருவம்",
    samvatsara: "சம்வத்சரம்",
    pratyantara: "நுண்ணிய துணைவர்",
    actLifeTitle: "அத்தியாயம் 2: பிறப்பு முதல் இன்று வரை & எளிய கிரக வழிகாட்டி",
    lifeDiagramTitle: "வாழ்க்கைப் பருவ வரைபடம் & இன்றைய கிரக துணை",
    lifeDiagramSub: "பிறப்பு முதல் இன்று வரையும் அடுத்த 5 ஆண்டுகளும் எளிய விளக்கத்துடன்",
    birthLabel: "பிறப்பு",
    todayLabel: "இன்று",
    horizonLabel: "+5 ஆ.",
    gocharaTitle: "இன்றைய கிரக கோச்சாரம் (சந்திரனிலிருந்து பாவம்)",
    favorable: "நன்று",
    neutral: "சமம்",
    caution: "கவனம்",
    housePrefix: "பாவம்",
  },
  ml: {
    tithi: "തിഥി",
    vara: "വാരം",
    nakshatra: "നക്ഷത്രം",
    yoga: "നിത്യ യോഗം",
    karana: "കരണം",
    hora: "ഹോര",
    balance: "ആദ്യകാല ജീവിതഘട്ടം",
    samvatsara: "സംവത്സരം",
    pratyantara: "സൂക്ഷ്മ സഹായി",
    actLifeTitle: "അധ്യായം 2: ജനനം മുതൽ ഇന്നുവരെയും ഇന്നത്തെ ലളിത ഗ്രഹഫലവും",
    lifeDiagramTitle: "ജീവിത ഘട്ടങ്ങളുടെ രൂപരേഖയും ഇന്നത്തെ ഗ്രഹ പിന്തുണയും",
    lifeDiagramSub: "ജനനം മുതൽ ഇന്നുവരെയും അടുത്ത 5 വർഷവും ലളിതമായ ഭാഷയിൽ",
    birthLabel: "ജനനം",
    todayLabel: "ഇന്ന്",
    horizonLabel: "+5 വർ.",
    gocharaTitle: "ഇന്നത്തെ ഗ്രഹ ഗോചരം (ചന്ദ്രനിൽ നിന്ന് ഭാവം)",
    favorable: "ശുഭം",
    neutral: "സമം",
    caution: "ജാഗ്രത",
    housePrefix: "ഭാവം",
  },
};

/**
 * STRICTLY SHREERAM PANDIT'S 2ND-PERSON GURU VOICE across all acts (`birthOpeners`..`finaleBlessings`).
 * Never uses 3rd-person narrator hype, slang, or English words inside Indic text.
 */
export const STORY_GRAMMAR_7L: Record<SevenLang, CombinatorialStoryPack> = {
  kn: {
    lenses: [
      "ಸುವರ್ಣ ಪಂಚಾಂಗ ವಿಶೇಷಾಂಕ",
      "ಗೋಕರ್ಣ ದಿವ್ಯ ದೃಷ್ಟಿ ಸಂಚಿಕೆ",
      "ಪಂಚವರ್ಷ ಭಾಗ್ಯ ದರ್ಶನ",
      "ನಕ್ಷತ್ರ ಜ್ಯೋತಿ ಗ್ರಂಥ",
      "ಸಂಪೂರ್ಣ ಜೀವನ ಕಾವ್ಯ",
    ],
    birthOpeners: [
      "{name} ಅವರೇ, ನಿಮ್ಮ ಜನ್ಮವು ಶುಭ {vara}, {tithi} ತಿಥಿ ಹಾಗೂ {nakshatra} ನಕ್ಷತ್ರದಲ್ಲಿ ಆಗಿದೆ. {lagna} ಲಗ್ನ ಮತ್ತು {yoga} ಯೋಗವು ನಿಮಗೆ ಅಪೂರ್ವ ತೇಜಸ್ಸನ್ನು ನೀಡಿವೆ.",
      "ನಮಸ್ಕಾರ {name} ಅವರೇ! {lagna} ಲಗ್ನ, {moon} ರಾಶಿ ಮತ್ತು {nakshatra} ನಕ್ಷತ್ರದೊಂದಿಗೆ ನಿಮ್ಮ ಜಾತಕ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ; {karana} ಕರಣ ಹಾಗೂ {birthBalance} ನಿಮ್ಮ ಮೂಲ ಶಕ್ತಿಯಾಗಿದೆ.",
      "{name} ಅವರೇ, ನಿಮ್ಮ {tithi} ({vara}) ಜನ್ಮ ಕ್ಷಣದಲ್ಲಿ {nakshatra} ನಕ್ಷತ್ರ ಮತ್ತು {lagna} ಲಗ್ನವು ಸೇರಿ ನಿಮ್ಮ ಬದುಕಿಗೆ '{heroTitle}' ಎಂಬ ಶ್ರೇಷ್ಠ ವ್ಯಕ್ತಿತ್ವವನ್ನು ಕಟ್ಟಿಕೊಟ್ಟಿವೆ.",
    ],
    childhoodBridges: [
      "ನಿಮ್ಮ ಬಾಲ್ಯದ {birthBalance} ದಶೆಯಿಂದ ಆರಂಭವಾಗಿ {eraChain} ಹಂತಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ದಾಟಿ, ಇಂದಿನ {age}ನೇ ವಯಸ್ಸಿನ ಮಹತ್ವದ ಘಟ್ಟಕ್ಕೆ ಬಂದಿದ್ದೀರಿ.",
      "{name} ಅವರೇ, ನಿಮ್ಮ ೦ ವಯಸ್ಸಿನಿಂದ ಇಂದಿನ {age}ನೇ ವಯಸ್ಸಿನವರೆಗೆ {eraChain} ದಶಾ ಕಾಲಗಳು ನಿಮ್ಮಲ್ಲಿ ಅನುಭವ, ಧೈರ್ಯ ಮತ್ತು ಪರಿಪಕ್ವತೆಯನ್ನು ಬೆಳೆಸಿವೆ.",
    ],
    gocharaFrames: [
      "ಇಂದಿನ ಗೋಚಾರದಂತೆ, ಗುರು ಗ್ರಹವು ನಿಮ್ಮ ಚಂದ್ರನಿಂದ {guruHouse}ನೇ ಭಾವದಲ್ಲಿದ್ದು ಶುಭ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತಿದ್ದರೆ, ಶನಿಯು {shaniHouse}ನೇ ಭಾವದಿಂದ ಸ್ಥಿರತೆಯನ್ನು ತರುತ್ತಿದ್ದಾನೆ.",
      "ಪ್ರಸ್ತುತ ಆಕಾಶ ಸ್ಥಿತಿಯಲ್ಲಿ ಚಂದ್ರನಿಂದ {guruHouse}ನೇ ಮನೆಯಲ್ಲಿರುವ ಗುರು ಮತ್ತು {shaniHouse}ನೇ ಮನೆಯಲ್ಲಿರುವ ಶನಿಯು ನಿಮ್ಮ ಇಂದಿನ ನಿರ್ಧಾರಗಳಿಗೆ ದಿಕ್ಸೂಚಿಯಾಗಿದ್ದಾರೆ.",
    ],
    dashaFrames: [
      "{name} ಅವರೇ, ಈಗ ನಿಮ್ಮ ಜೀವನ ಚಕ್ರದಲ್ಲಿ {maha} ಮಹಾದಶೆ ಹಾಗೂ {bhukti} ಭುಕ್ತಿ ({pratyantara} ಪ್ರತ್ಯಂತರ) ನಡೆಯುತ್ತಿದ್ದು, {until} ರವರೆಗೆ ಫಲಗಳನ್ನು ರೂಪಿಸುತ್ತಿವೆ.",
      "ಪ್ರಸ್ತುತ {maha} ಮಹಾದಶೆ ಮತ್ತು {bhukti} ಭುಕ್ತಿಯು ({until} ರವರೆಗೆ) ನಿಮ್ಮ ಕಾರ್ಯಕ್ಷೇತ್ರ ಹಾಗೂ ಕುಟುಂಬದ ಜವಾಬ್ದಾರಿಗಳನ್ನು ಮುನ್ನಡೆಸುತ್ತಿವೆ.",
    ],
    futureArcs: [
      "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಗಣನೆಯಂತೆ {peakYear} ({peakScore}% ಶುಭ ಬಲ) ನಿಮ್ಮ ಪಾಲಿಗೆ ಅತ್ಯಂತ ಪ್ರಗತಿದಾಯಕ ಹಾಗೂ ಸ್ಮರಣೀಯ ವರ್ಷವಾಗಲಿದೆ.",
      "{name} ಅವರೇ, ಮುಂದಿನ ೫ ವರ್ಷಗಳಲ್ಲಿ {peakYear}ನೇ ಇಸವಿಯು ({peakScore}%) ನಿಮ್ಮ ಶ್ರಮಕ್ಕೆ ತಕ್ಕ ದೊಡ್ಡ ಫಲ ಹಾಗೂ ಗೌರವವನ್ನು ತಂದುಕೊಡಲಿದೆ.",
    ],
    cautionWisdoms: [
      "ಗ್ರಹಗಳ ಪರೀಕ್ಷೆಯ ಸಮಯವು ನಮ್ಮನ್ನು ತಡೆಯಲು ಬರುವುದಿಲ್ಲ; ಅದು ಆತುರವನ್ನು ಬಿಟ್ಟು ಶಾಂತ ಮನಸ್ಸಿನಿಂದ ಸರಿಯಾದ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಲು ಕಲಿಸುತ್ತದೆ.",
      "ತಾಳ್ಮೆ, ದೈವ ಸ್ಮರಣೆ ಮತ್ತು ಸಮಯದ ಅರಿವು ಇದ್ದಾಗ ಯಾವುದೇ ಕಠಿಣ ಗ್ರಹ ಸ್ಥಿತಿಯೂ ನಿಮಗೆ ಸುರಕ್ಷಿತವಾಗಿ ಮಾರ್ಪಾಡಾಗುತ್ತದೆ.",
    ],
    finaleBlessings: [
      "{name} ಅವರೇ, ನಿಮ್ಮ '{yogiPlanet}' ಯೋಗಿ ಬಲ ಮತ್ತು '{mantra}' ಮಂತ್ರ ಪಠಣದಿಂದ ಮುಂದಿನ ೫ ವರ್ಷಗಳು ಆರೋಗ್ಯ, ಶಾಂತಿ ಹಾಗೂ ಯಶಸ್ಸಿನಿಂದ ಕಂಗೊಳಿಸಲಿ. ಶುಭಂ!",
      "ಶ್ರೀ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರನ ಅನುಗ್ರಹ ಹಾಗೂ '{mantra}' ಸ್ಮರಣೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಬದುಕಿನ ಪ್ರತಿಯೊಂದು ಹಂತವೂ ಮಂಗಳಮಯವಾಗಲಿ!",
    ],
  },
  en: {
    lenses: [
      "Golden Panchanga Collector's Issue",
      "Gokarna Sacred Chronicle Edition",
      "Five-Year Horizon Masterwork",
      "Nakshatra Heritage Volume",
      "Collector's Destiny Edition",
    ],
    birthOpeners: [
      "{name}, your life opens under sacred {vara}, {tithi} Tithi, and {nakshatra} Nakshatra, crowning your rising {lagna} Lagna and {yoga} Yoga with rare strength.",
      "Namaskara {name}! With {lagna} Lagna, {moon} Moon, and {nakshatra} stars aligned alongside {karana} Karana, your chart awakens with deep {birthBalance} grace.",
      "{name}, the precise alignment of {tithi} ({vara}) and {nakshatra} shaped the noble spirit of \"{heroTitle}\" in your horoscope from your very first breath.",
    ],
    childhoodBridges: [
      "Beginning from your {birthBalance} origin period, you have walked steadily through {eraChain} to reach today's defining milestone at age {age}.",
      "{name}, tracing your path from birth to age {age}, each Dasha chapter — {eraChain} — has quietly tempered your wisdom and resilience.",
    ],
    gocharaFrames: [
      "In today's live sky, Guru transits House {guruHouse} from your natal Moon offering wisdom, while Shani in House {shaniHouse} builds lasting discipline.",
      "Look at the Gochara alignment today: Jupiter graces Bhava {guruHouse} and Saturn anchors Bhava {shaniHouse} relative to your {moon} Moon.",
    ],
    dashaFrames: [
      "At this stage, {name}, {maha} Mahadasha and {bhukti} Bhukti (with {pratyantara}) guide your daily efforts cleanly through {until}.",
      "Right now, {maha} Mahadasha paired with {bhukti} Bhukti shapes your key responsibilities and breakthroughs until {until}.",
    ],
    futureArcs: [
      "Across the Next 5 Years, {peakYear} stands out clearly at {peakScore}% vitality as your strongest window for recognition and fulfillment.",
      "Looking ahead five years, {name}, {peakYear} ({peakScore}%) signals your sharpest upward rise — prepare your boldest goals calmly now.",
    ],
    cautionWisdoms: [
      "Challenging transits never arrive to defeat you; they arrive to slow down haste and turn calm preparation into lasting protection.",
      "With measured patience and Vedic timing, every karmic test transforms into clear inner authority.",
    ],
    finaleBlessings: [
      "With {yogiPlanet} guiding your chart and the daily chant \"{mantra}\", may your Next 5 Years unfold in clarity, strength, and peace, {name}. Shubham!",
      "May Lord Mahabaleshwara of Gokarna bless every step ahead as you carry \"{mantra}\" with quiet confidence, {name}!",
    ],
  },
  hi: {
    lenses: [
      "स्वर्ण पंचांग विशेषांक",
      "गोकर्ण दिव्य दृष्टि संस्करण",
      "पंचवर्षीय भविष्य दर्शन",
      "नक्षत्र ज्योति ग्रंथ",
      "संपूर्ण जीवन गाथा",
    ],
    birthOpeners: [
      "{name} जी, आपका जन्म शुभ {vara}, {tithi} तिथि और {nakshatra} नक्षत्र में हुआ है। {lagna} लग्न व {yoga} योग आपके व्यक्तित्व को विशिष्ट तेज प्रदान करते हैं।",
      "नमस्कार {name} जी! आपकी कुंडली {lagna} लग्न, {moon} राशि और {nakshatra} नक्षत्र से प्रारंभ होती है; {birthBalance} आपकी जन्मजात आधार शक्ति है।",
    ],
    childhoodBridges: [
      "जन्म की {birthBalance} दशा से आरंभ होकर आपने {eraChain} चरणों को पार करते हुए आज {age} वर्ष की परिपक्व अवस्था प्राप्त की है।",
      "{name} जी, जन्म से आज {age} वर्ष की आयु तक {eraChain} महादशाओं ने आपके जीवन अनुभव और धैर्य को निखारा है।",
    ],
    gocharaFrames: [
      "आज के गोचर में देवगुरु बृहस्पति आपकी चंद्र राशि से भाव {guruHouse} में अनुग्रह कर रहे हैं और शनि देव भाव {shaniHouse} में स्थिरता प्रदान कर रहे हैं।",
      "वर्तमान आकाश स्थिति में चंद्र से {guruHouse}वें भाव के गुरु और {shaniHouse}वें भाव के शनि आपके आज के निर्णयों को सही दिशा दे रहे हैं।",
    ],
    dashaFrames: [
      "{name} जी, वर्तमान समय में {maha} महादशा और {bhukti} भुक्ति ({pratyantara}) {until} तक आपके दैनिक कार्यों व लक्ष्यों का संचालन कर रही हैं।",
      "इस कालखंड में {maha} महादशा व {bhukti} भुक्ति ({until} तक) आपके कर्म और पारिवारिक दायित्वों को दिशा दे रही हैं।",
    ],
    futureArcs: [
      "आगामी ५ वर्षों की गणना में {peakYear} ({peakScore}% शुभ बल) आपके लिए सर्वाधिक उन्नति और सम्मान का वर्ष दिखाई देता है।",
      "{name} जी, अगले ५ वर्षों में {peakYear} ({peakScore}%) आपकी मेहनत को उल्लेखनीय सफलता दिलाने वाला वर्ष रहेगा।",
    ],
    cautionWisdoms: [
      "कठिन ग्रह काल किसी बाधा के लिए नहीं, बल्कि हमें जल्दबाजी से बचाकर धैर्य व विवेक सिखाने के लिए आता है।",
      "संयम, ईश्वर स्मरण और सही समय की पहचान किसी भी परीक्षा को सफलता में बदल देती है।",
    ],
    finaleBlessings: [
      "{name} जी, अपने '{yogiPlanet}' योगी बल और '{mantra}' मंत्र के नित्य स्मरण से आपका आने वाला समय सुख, शांति और समृद्धि से परिपूर्ण हो। शुभम्!",
      "श्री गोकर्ण महाबलेश्वर की कृपा व '{mantra}' के जप से आपके जीवन का हर आगामी वर्ष मंगलमय हो!",
    ],
  },
  mr: {
    lenses: [
      "सुवर्ण पंचांग विशेषांक",
      "गोकर्ण दिव्य दृष्टी आवृत्ती",
      "पंचवार्षिक भाग्य दर्शन",
      "नक्षत्र ज्योती ग्रंथ",
      "संपूर्ण जीवन गाथा",
    ],
    birthOpeners: [
      "{name}, तुमचा जन्म शुभ {vara}, {tithi} तिथी आणि {nakshatra} नक्षत्रात झाला आहे. {lagna} लग्न व {yoga} योग तुमच्या व्यक्तिमत्त्वाला विशेष तेज देतात.",
      "नमस्कार {name}! तुमची पत्रिका {lagna} लग्न, {moon} रास आणि {nakshatra} नक्षत्रातून उलगडते; {birthBalance} ही तुमची मूळ शक्ती आहे.",
    ],
    childhoodBridges: [
      "सुरुवातीच्या {birthBalance} दशेपासून {eraChain} हे टप्पे पार करत तुम्ही आज {age}व्या वर्षाच्या महत्त्वपूर्ण टप्प्यावर पोहोचला आहात.",
      "{name}, जन्मापासून आजच्या {age}व्या वर्षापर्यंत {eraChain} या महादशांनी तुमचा अनुभव आणि धैर्य घडवले आहे.",
    ],
    gocharaFrames: [
      "आजच्या गोचराप्रमाणे गुरू तुमच्या चंद्र राशीपासून {guruHouse}व्या भावात शुभ मार्गदर्शन करत असून शनी {shaniHouse}व्या भावातून स्थैर्य देत आहे.",
      "सद्यस्थितीत चंद्रापासून {guruHouse}व्या भावातील गुरू आणि {shaniHouse}व्या भावातील शनी तुमच्या निर्णयांना अचूक दिशा देत आहेत.",
    ],
    dashaFrames: [
      "{name}, सध्या तुमच्या जीवनचक्रात {maha} महादशा व {bhukti} भुक्ती ({pratyantara}) सुरू असून {until} पर्यंत घडामोडींना आकार देत आहेत.",
      "सद्यस्थितीत {maha} महादशा आणि {bhukti} भुक्ती ({until} पर्यंत) तुमच्या कार्यक्षेत्राला दिशा देत आहेत.",
    ],
    futureArcs: [
      "पुढील ५ वर्षांत {peakYear} ({peakScore}% शुभ बळ) हे वर्ष तुमच्या प्रगतीचे आणि यशाचे सुवर्णशिखर ठरेल.",
      "{name}, आगामी ५ वर्षांपैकी {peakYear} ({peakScore}%) तुमच्या कष्टांना मोठे यश मिळवून देणारे वर्ष दिसेल.",
    ],
    cautionWisdoms: [
      "ग्रहस्थितीची परीक्षा आपल्याला अडवण्यासाठी नव्हे, तर घाई टाळून शांतपणे योग्य निर्णय घेण्यास शिकवण्यासाठी येते.",
      "संयम, दैवस्मरण आणि वेळेचे भान असेल तर कोणताही कठीण काळ अनुकूल होतो.",
    ],
    finaleBlessings: [
      "{name}, तुमच्या '{yogiPlanet}' योगी बळासह आणि '{mantra}' मंत्राच्या स्मरणाने पुढील ५ वर्षे सुख, शांती व यशाने उजळून निघोत. शुभम्!",
      "श्री गोकर्ण महाबलेश्वराच्या आशीर्वादाने आणि '{mantra}' स्मरणाने तुमचे पुढील सर्व दिवस मंगलमय होवोत!",
    ],
  },
  te: {
    lenses: [
      "స్వర్ణ పంచాంగ ప్రత్యేక సంచిక",
      "గోకర్ణ దివ్య దృష్టి గ్రంథం",
      "పంచవర్ష భాగ్య దర్శనం",
      "నక్షత్ర జ్యోతి కావ్యం",
      "సంపూర్ణ జీవన గాథ",
    ],
    birthOpeners: [
      "{name} గారూ, మీ జననం శుభ {vara}, {tithi} తిథి మరియు {nakshatra} నక్షత్రంలో జరిగింది. {lagna} లగ్నం, {yoga} యోగం మీ వ్యక్తిత్వానికి విశేష తేజాన్ని ఇస్తున్నాయి.",
      "నమస్కారం {name} గారూ! మీ జాతకం {lagna} లగ్నం, {moon} రాశి, {nakshatra} నక్షత్రంతో ఆరంభమవుతుంది; {birthBalance} మీ మూల శక్తి.",
    ],
    childhoodBridges: [
      "మీ బాల్యపు {birthBalance} దశ నుండి {eraChain} దశలను అధిగమిస్తూ, నేడు {age} ఏళ్ల ముఖ్యమైన మలుపుకు చేరుకున్నారు.",
      "{name} గారూ, జన్మ నుండి నేటి {age} ఏళ్ల వరకు {eraChain} మహాదశలు మీకు అనుభవం మరియు ధైర్యాన్ని అందించాయి.",
    ],
    gocharaFrames: [
      "నేటి గోచారం ప్రకారం గురువు మీ జన్మ చంద్రుని నుండి {guruHouse}వ భావంలో శుభ దృష్టిని ఇస్తుండగా, శని {shaniHouse}వ భావంలో స్థిరత్వాన్ని కలిగిస్తున్నాడు.",
      "ప్రస్తుత ఆకాశ స్థితిలో చంద్రుని నుండి {guruHouse}వ భావ గురువు మరియు {shaniHouse}వ భావ శని మీ నేటి నిర్ణయాలకు దిశానిర్దేశం చేస్తున్నారు.",
    ],
    dashaFrames: [
      "{name} గారూ, ప్రస్తుతం మీ జాతకంలో {maha} మహాదశ మరియు {bhukti} భుక్తి ({pratyantara}) నడుస్తూ {until} వరకు ఫలితాలను అందిస్తున్నాయి.",
      "ఈ సమయంలో {maha} మహాదశ, {bhukti} భుక్తి ({until} వరకు) మీ వృత్తి మరియు కుటుంబ బాధ్యతలను నడిపిస్తున్నాయి.",
    ],
    futureArcs: [
      "రాబోయే 5 సంవత్సరాలలో {peakYear} ({peakScore}% శుభ బలం) మీకు అత్యంత పురోగతి మరియు గౌరవాన్ని ఇచ్చే సంవత్సరంగా నిలుస్తుంది.",
      "{name} గారూ, వచ్చే 5 ఏళ్లలో {peakYear} ({peakScore}%) మీ కృషికి తగిన గొప్ప విజయాన్ని తీసుకువస్తుంది.",
    ],
    cautionWisdoms: [
      "కఠిన గ్రహ స్థితులు మనల్ని ఆపడానికి కాదు — తొందరపడకుండా ప్రశాంతమైన ఆలోచనతో ముందుకు సాగడానికి నేర్పుతాయి.",
      "సహనం, దైవ స్మరణ మరియు సమయపాలన ఉంటే ఏ సవాలైనా మీకు అనుకూలంగా మారుతుంది.",
    ],
    finaleBlessings: [
      "{name} గారూ, మీ '{yogiPlanet}' యోగి బలం మరియు '{mantra}' మంత్ర జపంతో రాబోయే 5 ఏళ్లు ఆరోగ్యం, శాంతి, విజయాలతో నిండాలని ఆశిస్తున్నాను. శుభం!",
      "శ్రీ గోకర్ణ మహాబలేశ్వరుని అనుగ్రహంతో మరియు '{mantra}' స్మరణతో మీ జీవితం సదా మంగళప్రదంగా ఉండుగాక!",
    ],
  },
  ta: {
    lenses: [
      "பொற்கால பஞ்சாங்கச் சிறப்பிதழ்",
      "கோகர்ண திவ்ய தரிசனப் பதிப்பு",
      "ஐந்தாண்டு விதி தரிசனம்",
      "நட்சத்திர ஜோதிடக் காவியம்",
      "முழு வாழ்க்கைச் சித்திரம்",
    ],
    birthOpeners: [
      "{name} அவர்களே, உங்கள் பிறப்பு சுப {vara}, {tithi} திதி மற்றும் {nakshatra} நட்சத்திரத்தில் அமைந்துள்ளது. {lagna} லக்னமும் {yoga} யோகமும் உங்களுக்குத் தனித்துவ வலிமையைத் தருகின்றன.",
      "நமஸ்காரம் {name}! உங்கள் ஜாதகம் {lagna} லக்னம், {moon} ராசி, {nakshatra} நட்சத்திரத்துடன் தொடங்குகிறது; {birthBalance} உங்கள் ஆதார பலம்.",
    ],
    childhoodBridges: [
      "உங்கள் ஆரம்ப {birthBalance} தசையிலிருந்து {eraChain} காலகட்டங்களைக் கடந்து, இன்று {age} வயதுப் பருவத்தில் முதிர்ச்சியுடன் நிற்கிறீர்கள்.",
      "{name}, பிறப்பு முதல் இன்றைய {age} வயது வரை {eraChain} தசைகள் உங்கள் அனுபவத்தையும் மன உறுதியையும் வளர்த்துள்ளன.",
    ],
    gocharaFrames: [
      "இன்றைய கோச்சாரத்தில் குரு பகவான் உங்கள் சந்திரனிலிருந்து {guruHouse}-ம் பாவத்தில் அருள் பாலிக்க, சனி பகவான் {shaniHouse}-ம் பாவத்தில் நிலைத்தன்மையைத் தருகிறார்.",
      "தற்போதைய கிரக நிலையில் சந்திரனிலிருந்து {guruHouse}-ம் பாவ குருவும் {shaniHouse}-ம் பாவ சனியும் உங்கள் இன்றைய முயற்சிகளுக்கு வழிகாட்டுகிறார்கள்.",
    ],
    dashaFrames: [
      "{name} அவர்களே, தற்போது உங்கள் வாழ்வில் {maha} மகாதசை மற்றும் {bhukti} புக்தி ({pratyantara}) {until} வரை பலன்களை உருவாக்குகின்றன.",
      "இப்போது {maha} மகாதசையும் {bhukti} புக்தியும் ({until} வரை) உங்கள் தொழில் மற்றும் குடும்பப் பாதையை வழிநடத்துகின்றன.",
    ],
    futureArcs: [
      "அடுத்த 5 ஆண்டுகளில் {peakYear} ({peakScore}% சுப பலம்) உங்கள் முயற்சிகளுக்குப் பெரிய வெற்றியும் மதிப்பும் தரும் முக்கிய ஆண்டாகத் திகழ்கிறது.",
      "{name}, வரும் 5 ஆண்டுகளில் {peakYear} ({peakScore}%) உங்கள் வாழ்வில் குறிப்பிடத்தக்க முன்னேற்றத்தைத் தரும்.",
    ],
    cautionWisdoms: [
      "சோதனையான கோச்சாரங்கள் நம்மைத் தடுக்க அல்ல — அவசரத்தைத் தவிர்த்து அமைதியான திட்டமிடலுடன் செயல்படக் கற்றுத் தருகின்றன.",
      "பொறுமையும் தெய்வ வழிபாடும் இருந்தால் கடின காலமும் சிறந்த வாய்ப்பாக மாறும்.",
    ],
    finaleBlessings: [
      "{name} அவர்களே, உங்கள் '{yogiPlanet}' யோகி பலத்துடனும் '{mantra}' மந்திர ஜபத்துடனும் அடுத்த 5 ஆண்டுகள் ஆரோக்கியம், அமைதி, வெற்றியுடன் திகழட்டும். சுபம்!",
      "ஸ்ரீ கோகர்ண மகாபலேஸ்வரர் அருளாலும் '{mantra}' ஸ்மரணையாலும் உங்கள் எதிர்காலம் என்றும் மங்களமாக இருக்கட்டும்!",
    ],
  },
  ml: {
    lenses: [
      "സുവർണ്ണ പഞ്ചാംഗ പ്രത്യേക ലക്കം",
      "ഗോകർണ്ണ ദിവ്യദർശന പതിപ്പ്",
      "പഞ്ചവത്സര ഭാഗ്യ ദർശനം",
      "നക്ഷത്ര ജ്യോതിഷ കാവ്യം",
      "സമ്പൂർണ്ണ ജീവിതകഥ",
    ],
    birthOpeners: [
      "{name}, നിങ്ങളുടെ ജനനം ശുഭകരമായ {vara}, {tithi} തിഥി, {nakshatra} നക്ഷത്രം എന്നിവയിലാണ്. {lagna} ലഗ്നവും {yoga} യോഗവും നിങ്ങൾക്ക് വിശേഷ തേജസ്സ് നൽകുന്നു.",
      "നമസ്കാരം {name}! {lagna} ലഗ്നം, {moon} രാശി, {nakshatra} നക്ഷത്രം എന്നിവയോടെയാണ് നിങ്ങളുടെ ജാതകം തുടങ്ങുന്നത്; {birthBalance} നിങ്ങളുടെ അടിസ്ഥാന ശക്തിയാണ്.",
    ],
    childhoodBridges: [
      "ബാല്യത്തിലെ {birthBalance} ദശയിൽ നിന്ന് ആരംഭിച്ച് {eraChain} ഘട്ടങ്ങൾ പിന്നിട്ട് ഇന്ന് {age} വയസ്സിലെ സുപ്രധാന ഘട്ടത്തിൽ എത്തിനിൽക്കുന്നു.",
      "{name}, ജനനം മുതൽ ഇന്നത്തെ {age} വയസ്സുവരെ {eraChain} ദശാകാലങ്ങൾ നിങ്ങളിൽ അനുഭവസമ്പത്തും ആത്മധൈര്യവും വളർത്തി.",
    ],
    gocharaFrames: [
      "ഇന്നത്തെ ഗോചരമനുസരിച്ച് വ്യാഴം നിങ്ങളുടെ ചന്ദ്രനിൽ നിന്ന് {guruHouse}-ാം ഭാവത്തിൽ അനുഗ്രഹം ചൊരിയുമ്പോൾ ശനി {shaniHouse}-ാം ഭാവത്തിൽ സ്ഥിരത നൽകുന്നു.",
      "നിലവിലെ ഗ്രഹനിലയിൽ ചന്ദ്രനിൽ നിന്ന് {guruHouse}-ാം ഭാവത്തിലെ വ്യാഴവും {shaniHouse}-ാം ഭാവത്തിലെ ശനിയും നിങ്ങളുടെ ഇന്നത്തെ തീരുമാനങ്ങൾക്ക് വഴികാട്ടുന്നു.",
    ],
    dashaFrames: [
      "{name}, ഇപ്പോൾ നിങ്ങളുടെ ജീവിതത്തിൽ {maha} മഹാദശയും {bhukti} ഭുക്തിയും ({pratyantara}) പ്രവർത്തിക്കുന്നു; {until} വരെ ഇവ ഫലങ്ങൾ നൽകും.",
      "നിലവിൽ {maha} മഹാദശയും {bhukti} ഭുക്തിയും ({until} വരെ) നിങ്ങളുടെ കർമ്മപഥത്തെ മുന്നോട്ടു നയിക്കുന്നു.",
    ],
    futureArcs: [
      "അടുത്ത 5 വർഷങ്ങളിൽ {peakYear} ({peakScore}% ശുഭബലം) നിങ്ങളുടെ കഠിനാധ്വാനത്തിന് വലിയ വിജയവും അംഗീകാരവും നൽകുന്ന വർഷമായിരിക്കും.",
      "{name}, വരുന്ന 5 വർഷത്തിനിടയിൽ {peakYear} ({peakScore}%) ശ്രദ്ധേയമായ ഉയർച്ചയും നേട്ടങ്ങളും കൊണ്ടുവരും.",
    ],
    cautionWisdoms: [
      "പ്രയാസകരമായ ഗ്രഹനിലകൾ നമ്മെ തളർത്താനല്ല — തിടുക്കം ഒഴിവാക്കി ശാന്തമായി ശരിയായ തീരുമാനം എടുക്കാൻ പഠിപ്പിക്കാനാണ് വരുന്നത്.",
      "ക്ഷമയും ദൈവസ്മരണയും കൃത്യമായ സമയബോധവും ഉണ്ടെങ്കിൽ ഏതു വെല്ലുവിളിയും വിജയത്തിലേക്ക് നയിക്കും.",
    ],
    finaleBlessings: [
      "{name}, നിങ്ങളുടെ '{yogiPlanet}' യോഗിബലത്തോടും '{mantra}' മന്ത്രജപത്തോടും കൂടി അടുത്ത 5 വർഷം സമാധാനവും ആരോഗ്യവും വിജയവും നിറഞ്ഞതാകട്ടെ. ശുഭം!",
      "ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വരന്റെ അനുഗ്രഹത്താലും '{mantra}' സ്മരണയാലും നിങ്ങളുടെ മുന്നോട്ടുള്ള ജീവിതം മംഗളകരമാകട്ടെ!",
    ],
  },
};

export function formatStoryTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_m, k) =>
    Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : ""
  );
}

export function getBrandPack7L(lang?: string | null): BrandDedicationPack {
  return BRAND_COVER_7L[normalizeSevenLang(lang)];
}

export function getHeroCoverPack7L(lang?: string | null): HeroCoverLanguagePack {
  return HERO_COVER_7L[normalizeSevenLang(lang)];
}

export function getLoaderPack7L(lang?: string | null): LoaderStagePack {
  return LOADER_TEXT_7L[normalizeSevenLang(lang)];
}

export function getPanchangaLabels7L(lang?: string | null): PanchangaHeaderPack {
  return PANCHANGA_LABELS_7L[normalizeSevenLang(lang)];
}

export function getStoryGrammar7L(lang?: string | null): CombinatorialStoryPack {
  return STORY_GRAMMAR_7L[normalizeSevenLang(lang)];
}
