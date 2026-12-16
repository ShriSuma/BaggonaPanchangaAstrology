import React, { useId } from "react";
import {
  MANGA_INK,
  renderMangaFace,
  renderMangaFaceDefs,
  renderMangaHair,
  shadeHex,
  tintHex,
} from "../mangaArtHelpers";
import type {
  ComicActionScene,
  ComicCharacterSlot,
  ComicDivineCompanion,
  ComicEmotion,
  ComicLanguage,
  ComicNavarasa,
  ComicSceneTheme,
  ComicSuperheroArchetype,
  ComicVisualRenderMode,
} from "../types";

export const NAVARASA_LABELS_7L: Record<ComicNavarasa, Record<ComicLanguage, string>> = {
  shringara: {
    kn: "ಶೃಂಗಾರ • ಪ್ರೀತಿ",
    en: "Shringara • Devotion & Love",
    hi: "शृंगार • प्रेम",
    mr: "शृंगार • प्रेम",
    te: "శృంగారం • ప్రేమ",
    ta: "சிருங்காரம் • அன்பு",
    ml: "ശൃംഗാരം • സ്നേഹം",
  },
  hasya: {
    kn: "ಹಾಸ್ಯ • ಸಂತೋಷ",
    en: "Hasya • Laughter & Feast",
    hi: "हास्य • आनंद",
    mr: "हास्य • आनंद",
    te: "హాస్యం • ఆనందం",
    ta: "ஹாஸ்யம் • மகிழ்ச்சி",
    ml: "ഹാസ്യം • സന്തോഷം",
  },
  karuna: {
    kn: "ಕರುಣಾ • ಅಂತಃಕರಣ",
    en: "Karuna • Tears & Empathy",
    hi: "करुणा • संवेदना",
    mr: "करुणा • संवेदना",
    te: "కరుణ • ఆవేదన",
    ta: "கருணை • நெகிழ்ச்சி",
    ml: "കരുണ • സങ്കടം",
  },
  raudra: {
    kn: "ರೌದ್ರ • ಅಡೆತಡೆ ಭಂಜನೆ",
    en: "Raudra • Smashing Hurdles",
    hi: "रौद्र • बाधा संहार",
    mr: "रौद्र • अडथळा भेद",
    te: "రౌద్రం • అడ్డంకుల సంహారం",
    ta: "ரௌத்ரம் • தடை தகர்ப்பு",
    ml: "രൗദ്രം • തടസ്സ സംഹാരം",
  },
  veera: {
    kn: "ವೀರ • ಪರಾಕ್ರಮ",
    en: "Veera • Unstoppable Dash",
    hi: "वीर • पराक्रम",
    mr: "वीर • पराक्रम",
    te: "వీరం • పరాక్రమం",
    ta: "வீரம் • துணிச்சல்",
    ml: "വീരം • പരാക്രമം",
  },
  bhayanaka: {
    kn: "ಭಯಾನಕ • ರಕ್ಷಣಾ ಕವಚ",
    en: "Bhayanaka • Facing the Storm",
    hi: "भयानक • संकट रक्षा",
    mr: "भयानक • संकट कवच",
    te: "భయానకం • రక్షణ కవచం",
    ta: "பயானகம் • காப்புக் கவசம்",
    ml: "ഭയാനകം • രക്ഷാകവചം",
  },
  bibhatsa: {
    kn: "ಬೀಭತ್ಸ • ತಪ್ಪು ತ್ಯಾಗ",
    en: "Bibhatsa • Rejecting Shadows",
    hi: "बीभत्स • त्याग विवेक",
    mr: "बीभत्स • वाईट त्याग",
    te: "భీభత్సం • చెడు విసర్జన",
    ta: "பீபத்ஸம் • தீமை விலக்கல்",
    ml: "ബീഭത്സം • തിന്മ വർജ്ജനം",
  },
  adbhuta: {
    kn: "ಅದ್ಭುತ • ಅಚ್ಚರಿ",
    en: "Adbhuta • Wonder & Surprise",
    hi: "अद्भुत • विस्मय",
    mr: "अद्भुत • आश्चर्य",
    te: "అద్భుతం • ఆశ్చర్యం",
    ta: "அத்புதம் • வியப்பு",
    ml: "അത്ഭുതം • ആശ്ചര്യം",
  },
  shanta: {
    kn: "ಶಾಂತ • ದೈವ ನೆಮ್ಮದಿ",
    en: "Shanta • Sacred Peace",
    hi: "शांत • दिव्य शांति",
    mr: "शांत • दिव्य शांती",
    te: "శాంతం • దైవ ప్రశాంతత",
    ta: "சாந்தம் • தெய்வ அமைதி",
    ml: "ശാന്തം • ദൈവ ശാന്തി",
  },
};

export const DIVINE_COMPANION_LABELS_7L: Record<ComicDivineCompanion, Record<ComicLanguage, string>> = {
  krishna: {
    kn: "ಶ್ರೀ ಕೃಷ್ಣ",
    en: "Lord Krishna",
    hi: "श्री कृष्ण",
    mr: "श्रीकृष्ण",
    te: "శ్రీ కృష్ణుడు",
    ta: "ஸ்ரீ கிருஷ்ணர்",
    ml: "ശ്രീകൃഷ്ണൻ",
  },
  hanuman: {
    kn: "ಹನುಮಾನ್",
    en: "Hanuman",
    hi: "हनुमानजी",
    mr: "हनुमान",
    te: "హనుమాన్",
    ta: "ஹனுமான்",
    ml: "ഹനുമാൻ",
  },
  ganesha: {
    kn: "ಶ್ರೀ ಗಣೇಶ",
    en: "Lord Ganesha",
    hi: "श्री गणेश",
    mr: "श्री गणेशा",
    te: "శ్రీ గణేశుడు",
    ta: "ஸ்ரீ விநாயகர்",
    ml: "ശ്രീ ഗണേശൻ",
  },
  saraswati: {
    kn: "ಶಾರದಾ ಮಾತೆ",
    en: "Maa Saraswati",
    hi: "माँ सरस्वती",
    mr: "आई सरस्वती",
    te: "సరస్వతీ మాత",
    ta: "சரஸ்வதி தாய்",
    ml: "സരസ്വതി ദേവി",
  },
  lakshmi: {
    kn: "ಮಹಾಲಕ್ಷ್ಮಿ",
    en: "Maa Lakshmi",
    hi: "माँ लक्ष्मी",
    mr: "महालक्ष्मी",
    te: "లక్ష్మీదేవి",
    ta: "மகாலட்சுமி",
    ml: "മഹാലക്ഷ്മി",
  },
  shiva: {
    kn: "ಮಹಾದೇವ ಶಿವ",
    en: "Lord Shiva",
    hi: "महादेव शिव",
    mr: "महादेव शिव",
    te: "మహాదేవ శివుడు",
    ta: "சிவபெருமான்",
    ml: "മഹാദേവ ശിവൻ",
  },
  rama: {
    kn: "ಶ್ರೀ ರಾಮ",
    en: "Shri Ram",
    hi: "श्री राम",
    mr: "श्रीराम",
    te: "శ్రీ రాముడు",
    ta: "ஸ்ரீ ராமர்",
    ml: "ശ്രീരാമൻ",
  },
  durga: {
    kn: "ದುರ್ಗಾ ಮಾತೆ",
    en: "Maa Durga",
    hi: "माँ दुर्गा",
    mr: "आई दुर्गा",
    te: "దుర్గామాత",
    ta: "துர்கா தேவி",
    ml: "ദുർഗ്ഗാ ദേവി",
  },
  surya: {
    kn: "ಸೂರ್ಯದೇವ",
    en: "Surya Dev",
    hi: "सूर्यदेव",
    mr: "सूर्यदेव",
    te: "సూర్యదేవుడు",
    ta: "சூரிய பகவான்",
    ml: "സൂര്യദേവൻ",
  },
};

const ACTION_BADGE_7L: Record<ComicActionScene, Record<ComicLanguage, string>> = {
  running: {
    kn: "ವೇಗದ ಓಟ",
    en: "Running Forward",
    hi: "तेज़ दौड़",
    mr: "वेगवान धाव",
    te: "వేగపు పరుగు",
    ta: "வேக ஓட்டம்",
    ml: "കുതിപ്പ്",
  },
  eating: {
    kn: "ಹಬ್ಬದ ಊಟ",
    en: "Festive Feast",
    hi: "पर्व भोजन",
    mr: "सणाचे भोजन",
    te: "పండుగ విందు",
    ta: "விருந்து",
    ml: "സദ്യ",
  },
  crying: {
    kn: "ಕಣ್ಣೀರಿನ ಕ್ಷಣ",
    en: "Silent Tears",
    hi: "भावुक आँसू",
    mr: "भावनिक अश्रू",
    te: "కన్నీటి క్షణం",
    ta: "கண்ணீர்த் தருணம்",
    ml: "കണ്ണുനീർ",
  },
  surprised: {
    kn: "ಅಚ್ಚರಿಯ ಕ್ಷಣ",
    en: "Big Surprise!",
    hi: "बड़ा अचरज!",
    mr: "मोठे आश्चर्य!",
    te: "పెద్ద ఆశ్చర్యం!",
    ta: "பெரும் வியப்பு!",
    ml: "മഹാത്ഭുതം!",
  },
  laughing: {
    kn: "ಹರ್ಷದ ನಗು",
    en: "Joyful Laughter",
    hi: "खिलखिलाती हँसी",
    mr: "मोकळे हसू",
    te: "ఆనందపు నవ్వు",
    ta: "மகிழ்ச்சி சிரிப்பு",
    ml: "ആനന്ദച്ചിരി",
  },
  fighting: {
    kn: "ತಡೆ ಸಂಹಾರ",
    en: "Crushing Hurdles",
    hi: "बाधा संहार",
    mr: "अडथळे संहार",
    te: "ఆటంక భంజనం",
    ta: "தடை உடைப்பு",
    ml: "തടസ്സ ഭഞ്ജനം",
  },
  shielding: {
    kn: "ದೈವ ಕವಚ",
    en: "Sacred Shield",
    hi: "दिव्य कवच",
    mr: "दिव्य कवच",
    te: "దివ్య కవచం",
    ta: "தெய்வக் கவசம்",
    ml: "ദിവ്യകവചം",
  },
  studying: {
    kn: "ವಿದ್ಯಾ ಧ್ಯಾನ",
    en: "Focused Study",
    hi: "विद्या साधना",
    mr: "विद्या साधना",
    te: "విద్యా ధ్యానం",
    ta: "கல்வித் தவம்",
    ml: "വിദ്യാ സാധന",
  },
  praying: {
    kn: "ದೈವ ಪ್ರಾರ್ಥನೆ",
    en: "Sacred Prayer",
    hi: "ईश्वर प्रार्थना",
    mr: "ईश्वर प्रार्थना",
    te: "దైవ ప్రార్థన",
    ta: "இறை வழிபாடு",
    ml: "പ്രാർത്ഥന",
  },
  blessing: {
    kn: "ವಿಜಯ ಆಶೀರ್ವಾದ",
    en: "Triumph Blessing",
    hi: "विजय आशीष",
    mr: "विजय आशीर्वाद",
    te: "విజయ ఆశీస్సు",
    ta: "வெற்றி ஆசி",
    ml: "വിജയാശംസ",
  },
};

function archetypeToTier(
  archetype: ComicSuperheroArchetype
): { tier: "baby" | "toddler" | "kid" | "teen" | "adult" | "senior"; isFemale: boolean; isElder: boolean } {
  const isFemale =
    archetype.endsWith("_girl") ||
    archetype.endsWith("_woman") ||
    archetype === "senior_woman_hero" ||
    archetype === "lady_hero";
  if (archetype.startsWith("baby_")) return { tier: "baby", isFemale, isElder: false };
  if (archetype.startsWith("toddler_")) return { tier: "toddler", isFemale, isElder: false };
  if (archetype.startsWith("kid_")) return { tier: "kid", isFemale, isElder: false };
  if (archetype.startsWith("teen_")) return { tier: "teen", isFemale, isElder: false };
  if (archetype.startsWith("senior_")) return { tier: "senior", isFemale, isElder: true };
  return { tier: "adult", isFemale, isElder: false };
}

function getSkyPalette(navarasa: ComicNavarasa, actionPose: ComicActionScene, scene: ComicSceneTheme) {
  if (actionPose === "crying" || navarasa === "karuna") {
    return { top: "#1e293b", mid: "#334155", ground: "#0f172a", glow: "#7dd3fc", accent: "#38bdf8" };
  }
  if (actionPose === "fighting" || navarasa === "raudra") {
    return { top: "#450a0a", mid: "#991b1b", ground: "#1c1917", glow: "#fb923c", accent: "#f59e0b" };
  }
  if (actionPose === "shielding" || navarasa === "bhayanaka") {
    return { top: "#0f172a", mid: "#312e81", ground: "#1e1b4b", glow: "#fbbf24", accent: "#facc15" };
  }
  if (actionPose === "surprised" || navarasa === "adbhuta") {
    return { top: "#31105f", mid: "#6d28d9", ground: "#1e1b4b", glow: "#fde047", accent: "#f472b6" };
  }
  if (actionPose === "eating" || actionPose === "laughing" || navarasa === "hasya") {
    return { top: "#fff7ed", mid: "#fed7aa", ground: "#d97706", glow: "#fef08a", accent: "#ea580c" };
  }
  if (actionPose === "studying" || actionPose === "praying" || navarasa === "shanta") {
    return { top: "#eef2ff", mid: "#fef3c7", ground: "#b45309", glow: "#fde68a", accent: "#d97706" };
  }
  if (scene === "nakshatra-night") {
    return { top: "#0f172a", mid: "#1e3a8a", ground: "#172554", glow: "#fde047", accent: "#818cf8" };
  }
  return { top: "#fef3c7", mid: "#fde68a", ground: "#b45309", glow: "#fef08a", accent: "#f59e0b" };
}

const DivineCompanionSprite: React.FC<{
  companion: ComicDivineCompanion;
  animated: boolean;
}> = ({ companion, animated }) => {
  const animCls = animated ? "comic-god-float" : "";
  switch (companion) {
    case "krishna":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fef08a" opacity="0.28" />
          <circle cx="38" cy="36" r="27" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" opacity="0.24" />
          {/* Peacock feather crown */}
          <path d="M 38 4 Q 47 -8 50 6 Q 42 15 38 14 Z" fill="#10b981" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="44" cy="4" r="3.6" fill="#1d4ed8" stroke="#facc15" strokeWidth="1.2" />
          <path d="M 27 18 Q 38 8 49 18 L 46 25 L 30 25 Z" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          {/* Face + Flute */}
          <circle cx="38" cy="33" r="11" fill="#60a5fa" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="34" cy="32" r="1.4" fill="#0f172a" />
          <circle cx="42" cy="32" r="1.4" fill="#0f172a" />
          <path d="M 38 25 L 38 29" stroke="#f8fafc" strokeWidth="1.8" />
          <path d="M 27 46 L 49 46 L 52 68 L 24 68 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="20" y="38" width="42" height="4.2" rx="2" fill="#fde047" stroke="#0f172a" strokeWidth="1.3" transform="rotate(-8 41 40)" />
        </g>
      );
    case "ganesha":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fed7aa" opacity="0.34" />
          {/* Ears */}
          <ellipse cx="22" cy="33" rx="9" ry="12" fill="#f97316" stroke="#0f172a" strokeWidth="1.5" />
          <ellipse cx="54" cy="33" rx="9" ry="12" fill="#f97316" stroke="#0f172a" strokeWidth="1.5" />
          {/* Crown */}
          <polygon points="29,21 38,5 47,21" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          {/* Head & Trunk */}
          <circle cx="38" cy="34" r="13" fill="#fb923c" stroke="#0f172a" strokeWidth="1.6" />
          <path d="M 38 35 Q 37 48 45 48 Q 49 48 47 44" fill="none" stroke="#fb923c" strokeWidth="6" strokeLinecap="round" />
          <path d="M 38 35 Q 37 48 45 48 Q 49 48 47 44" fill="none" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="33" cy="31" r="1.5" fill="#0f172a" />
          <circle cx="43" cy="31" r="1.5" fill="#0f172a" />
          <line x1="38" y1="23" x2="38" y2="27" stroke="#fef08a" strokeWidth="2.2" />
          <path d="M 26 48 L 50 48 L 54 68 L 22 68 Z" fill="#dc2626" stroke="#0f172a" strokeWidth="1.6" />
          {/* Modak blessing bowl */}
          <circle cx="24" cy="56" r="5" fill="#fde047" stroke="#0f172a" strokeWidth="1.3" />
        </g>
      );
    case "hanuman":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fb923c" opacity="0.34" />
          <circle cx="38" cy="32" r="12" fill="#fdba74" stroke="#0f172a" strokeWidth="1.6" />
          <path d="M 34 25 L 42 25 L 38 31 Z" fill="#dc2626" />
          <circle cx="34" cy="30" r="1.5" fill="#0f172a" />
          <circle cx="42" cy="30" r="1.5" fill="#0f172a" />
          <path d="M 33 37 Q 38 40 43 37" stroke="#0f172a" strokeWidth="1.5" fill="none" />
          <path d="M 25 45 L 51 45 L 54 68 L 22 68 Z" fill="#ea580c" stroke="#0f172a" strokeWidth="1.6" />
          {/* Golden Gada (Mace) */}
          <line x1="56" y1="62" x2="56" y2="28" stroke="#facc15" strokeWidth="3.2" />
          <circle cx="56" cy="22" r="8" fill="#facc15" stroke="#0f172a" strokeWidth="1.6" />
          <path d="M 21 54 Q 10 40 16 24" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "saraswati":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#e0e7ff" opacity="0.45" />
          <polygon points="30,20 38,8 46,20" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="31" r="11" fill="#fde68a" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="25" r="1.8" fill="#e11d48" />
          <path d="M 25 43 L 51 43 L 56 67 L 20 67 Z" fill="#ffffff" stroke="#475569" strokeWidth="1.6" />
          {/* Veena diagonal */}
          <line x1="18" y1="62" x2="56" y2="30" stroke="#92400e" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="20" cy="60" r="7" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="55" cy="30" r="4.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.3" />
        </g>
      );
    case "lakshmi":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fbcfe8" opacity="0.42" />
          {/* Lotus base */}
          <path d="M 16 64 Q 38 72 60 64 Q 48 56 38 60 Q 28 56 16 64 Z" fill="#f43f5e" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="29,21 38,7 47,21" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="31" r="11" fill="#fde68a" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="25" r="1.8" fill="#be123c" />
          <path d="M 26 43 L 50 43 L 54 63 L 22 63 Z" fill="#e11d48" stroke="#0f172a" strokeWidth="1.5" />
          {/* Cascading gold coins */}
          <circle cx="19" cy="49" r="3.4" fill="#facc15" stroke="#92400e" strokeWidth="1" />
          <circle cx="16" cy="56" r="3.4" fill="#facc15" stroke="#92400e" strokeWidth="1" />
          <circle cx="57" cy="49" r="3.4" fill="#facc15" stroke="#92400e" strokeWidth="1" />
        </g>
      );
    case "shiva":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#818cf8" opacity="0.3" />
          {/* Hair bun & crescent moon */}
          <circle cx="38" cy="18" r="8" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M 41 12 Q 49 12 47 21 Q 44 16 41 12 Z" fill="#f8fafc" />
          <circle cx="38" cy="33" r="11" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M 33 27 L 43 27 M 33 30 L 43 30" stroke="#f8fafc" strokeWidth="1.2" />
          <path d="M 26 45 L 50 45 L 53 67 L 23 67 Z" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
          {/* Trishul */}
          <line x1="56" y1="64" x2="56" y2="20" stroke="#facc15" strokeWidth="2.4" />
          <path d="M 50 24 Q 56 32 62 24" fill="none" stroke="#facc15" strokeWidth="2.4" />
        </g>
      );
    case "rama":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fde047" opacity="0.34" />
          <polygon points="29,21 38,6 47,21" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="32" r="11" fill="#67e8f9" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M 37 24 L 39 24 L 38 30 Z" fill="#dc2626" />
          <path d="M 26 44 L 50 44 L 53 67 L 23 67 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
          {/* Golden Bow (Kodanda) */}
          <path d="M 54 18 Q 66 42 54 66" fill="none" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="54" y1="18" x2="54" y2="66" stroke="#f8fafc" strokeWidth="1" />
        </g>
      );
    case "durga":
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fda4af" opacity="0.35" />
          <polygon points="29,20 38,6 47,20" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="31" r="11" fill="#fde68a" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="25" r="2" fill="#dc2626" />
          <path d="M 26 43 L 50 43 L 54 66 L 22 66 Z" fill="#dc2626" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="16" y1="64" x2="16" y2="20" stroke="#facc15" strokeWidth="2.4" />
          <path d="M 10 24 Q 16 31 22 24" fill="none" stroke="#facc15" strokeWidth="2.2" />
        </g>
      );
    case "surya":
    default:
      return (
        <g className={animCls} transform="translate(262, 54)">
          <circle cx="38" cy="36" r="36" fill="#fde047" opacity="0.4" />
          <circle cx="38" cy="34" r="24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
          <polygon points="29,21 38,8 47,21" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="38" cy="33" r="11" fill="#fdba74" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M 26 45 L 50 45 L 54 67 L 22 67 Z" fill="#ea580c" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="19" cy="50" r="5" fill="#f43f5e" stroke="#0f172a" strokeWidth="1.2" />
        </g>
      );
  }
};

export interface ComicRasaActionStageProps {
  uid: string;
  language: ComicLanguage;
  slot: ComicCharacterSlot;
  scene: ComicSceneTheme;
  navarasa: ComicNavarasa;
  navarasaLabel?: string;
  actionPose: ComicActionScene;
  divineCompanion?: ComicDivineCompanion;
  visualRenderMode?: ComicVisualRenderMode;
  animated?: boolean;
  className?: string;
}

export const ComicRasaActionStage: React.FC<ComicRasaActionStageProps> = ({
  uid,
  language,
  slot,
  scene,
  navarasa,
  navarasaLabel,
  actionPose,
  divineCompanion,
  animated = true,
  className = "",
}) => {
  const reactUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const safeUid = `${uid.replace(/[^a-zA-Z0-9_-]/g, "_")}_${reactUid}`;
  const archetype: ComicSuperheroArchetype = slot.superhero?.archetype ?? "gents_hero";
  const { tier, isFemale, isElder } = archetypeToTier(archetype);
  const skinColor = slot.skinColor || "#eab676";
  const shirtColor = slot.shirtColor || "#d97706";
  const capeColor = slot.superhero?.capeColor || "#b91c1c";
  const accentColor = slot.accentColor || "#facc15";
  const variantIdx = slot.superhero?.variantIdx ?? 0;

  const isCrying = actionPose === "crying" || navarasa === "karuna";
  const isLaughing = actionPose === "laughing" || actionPose === "eating" || navarasa === "hasya";
  const faceEmotion: ComicEmotion =
    actionPose === "surprised"
      ? "shocked"
      : actionPose === "fighting"
        ? "angry"
        : actionPose === "crying" || actionPose === "shielding"
          ? "worried"
          : actionPose === "studying"
            ? "curious"
            : actionPose === "laughing" || actionPose === "eating" || actionPose === "blessing"
              ? "excited"
              : "happy";

  const hair = renderMangaHair(archetype, variantIdx, accentColor);
  const faceDefs = renderMangaFaceDefs(safeUid, skinColor, accentColor);
  const faceSvg = renderMangaFace({
    uid: safeUid,
    emotion: faceEmotion,
    isFemale,
    isElder,
    tier,
    skinColor,
    isCrying,
    isLaughing,
  });

  const sky = getSkyPalette(navarasa, actionPose, scene);

  const heroMotionClass = !animated
    ? ""
    : actionPose === "running"
      ? "comic-rasa-run-sprint"
      : actionPose === "eating"
        ? "comic-rasa-eat-joy"
        : actionPose === "crying"
          ? "comic-rasa-cry-sob"
          : actionPose === "fighting" || actionPose === "shielding"
            ? "comic-rasa-smash-impact"
            : actionPose === "laughing"
              ? "comic-rasa-laugh-bounce"
              : actionPose === "surprised"
                ? "comic-surprise-pop"
                : "comic-hero-action";

  // Position hero comfortably on left-center when divine companion is present
  const hasCompanion = Boolean(divineCompanion);
  const heroBaseX = actionPose === "running" ? 132 : hasCompanion ? 124 : 162;
  const heroBaseY = actionPose === "eating" ? 118 : actionPose === "crying" ? 128 : 112;
  const heroRotate = actionPose === "running" ? 12 : actionPose === "fighting" ? 8 : actionPose === "surprised" ? -5 : 0;

  const displayRasaLabel = navarasaLabel || NAVARASA_LABELS_7L[navarasa][language];
  const actionChipLabel = ACTION_BADGE_7L[actionPose][language];
  const godLabel = divineCompanion ? DIVINE_COMPANION_LABELS_7L[divineCompanion][language] : "";

  const headSvgInner = `
    <g transform="translate(-145, -86) scale(0.58)">
      ${hair.backHair}
      <path d="M 197 104 Q 197 188 250 202 Q 303 188 303 104 Q 298 66 250 64 Q 202 66 197 104 Z" fill="url(#${safeUid}_skin)" stroke="${MANGA_INK}" stroke-width="2.4" />
      <ellipse cx="195" cy="144" rx="7" ry="12" fill="url(#${safeUid}_skin)" stroke="${MANGA_INK}" stroke-width="2" />
      <ellipse cx="305" cy="144" rx="7" ry="12" fill="url(#${safeUid}_skin)" stroke="${MANGA_INK}" stroke-width="2" />
      ${faceSvg}
      ${hair.frontHair}
      ${hair.faceDecor}
    </g>
  `;

  return (
    <div
      data-rasa={navarasa}
      data-action={actionPose}
      data-companion={divineCompanion || "none"}
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.mid} 72%, ${sky.ground} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 360 320"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-label={`${displayRasaLabel} - ${actionChipLabel}`}
      >
        <defs dangerouslySetInnerHTML={{ __html: faceDefs }} />

        {/* Atmospheric backdrop horizon per action pose */}
        <path
          d="M 0 238 Q 95 212 190 234 T 360 226 L 360 320 L 0 320 Z"
          fill={sky.ground}
          opacity="0.34"
        />
        <circle cx="176" cy="112" r="96" fill={sky.glow} opacity="0.22" />

        {/* Scene-specific environmental props behind hero */}
        {actionPose === "running" && (
          <g>
            {/* Dynamic sprint track & wind speedlines */}
            <path d="M 0 260 L 360 245 L 360 320 L 0 320 Z" fill="#92400e" opacity="0.42" />
            <line x1="12" y1="86" x2="115" y2="86" stroke="#fde047" strokeWidth="3" strokeDasharray="18 8" />
            <line x1="20" y1="126" x2="108" y2="126" stroke="#f8fafc" strokeWidth="2.4" strokeDasharray="14 6" />
            <line x1="8" y1="196" x2="96" y2="196" stroke="#fde047" strokeWidth="3" strokeDasharray="16 7" />
            <g className={animated ? "comic-dust-puff" : ""}>
              <circle cx="62" cy="252" r="11" fill="#fef3c7" opacity="0.72" />
              <circle cx="46" cy="258" r="8" fill="#fde68a" opacity="0.65" />
              <circle cx="76" cy="256" r="7" fill="#ffffff" opacity="0.6" />
            </g>
          </g>
        )}

        {actionPose === "eating" && (
          <g>
            {/* Festive marigold garlands & dining courtyard */}
            <path d="M 10 22 Q 90 48 180 20 Q 270 48 350 22" fill="none" stroke="#f97316" strokeWidth="5" strokeDasharray="7 5" />
            <path d="M 18 238 L 342 238 L 352 308 L 8 308 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
            {/* Banana leaf feast */}
            <ellipse cx="176" cy="252" rx="112" ry="30" fill="#16a34a" stroke="#14532d" strokeWidth="2.2" />
            <line x1="72" y1="252" x2="280" y2="252" stroke="#86efac" strokeWidth="1.5" />
            {/* Rice mound + Dal + Laddoo bowl */}
            <ellipse cx="175" cy="252" rx="28" ry="15" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
            <circle cx="132" cy="246" r="13" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />
            <circle cx="218" cy="244" r="14" fill="#fb923c" stroke="#78350f" strokeWidth="1.6" />
            <circle cx="215" cy="241" r="4.5" fill="#fde047" stroke="#b45309" strokeWidth="1" />
            <circle cx="222" cy="242" r="4.5" fill="#fde047" stroke="#b45309" strokeWidth="1" />
            <circle cx="218" cy="236" r="4.5" fill="#fde047" stroke="#b45309" strokeWidth="1" />
            {/* Rising aromatic steam */}
            <g className={animated ? "comic-steam-rise" : ""}>
              <path d="M 166 232 Q 160 220 168 208" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
              <path d="M 184 232 Q 190 220 182 208" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            </g>
          </g>
        )}

        {actionPose === "crying" && (
          <g>
            {/* Monsoon twilight rain + reflective tear puddle */}
            <g stroke="#bae6fd" strokeWidth="1.6" opacity="0.45" strokeDasharray="8 6">
              <line x1="42" y1="28" x2="28" y2="230" />
              <line x1="94" y1="18" x2="78" y2="220" />
              <line x1="248" y1="24" x2="232" y2="225" />
              <line x1="305" y1="14" x2="288" y2="235" />
            </g>
            <ellipse cx="160" cy="272" rx="90" ry="14" fill="#38bdf8" opacity="0.28" />
          </g>
        )}

        {actionPose === "surprised" && (
          <g>
            {/* Starburst cosmic wonder rays + ! mark */}
            <circle cx="164" cy="145" r="108" fill="none" stroke="#fde047" strokeWidth="2.2" strokeDasharray="8 6" />
            <polygon points="56,74 63,56 70,74 88,81 70,88 63,106 56,88 38,81" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
            <polygon points="262,188 267,176 272,188 284,193 272,198 267,210 262,198 250,193" fill="#f472b6" />
            <text x="58" y="138" fontSize="32" fontWeight="900" fill="#fde047" stroke="#0f172a" strokeWidth="1.5">!</text>
          </g>
        )}

        {actionPose === "fighting" && (
          <g>
            {/* Cracked dark karmic boulder breaking apart */}
            <path d="M 218 265 L 244 212 L 274 202 L 306 234 L 298 268 Z" fill="#334155" stroke="#0f172a" strokeWidth="2.4" />
            <path d="M 262 206 L 254 234 L 266 248 L 252 266" fill="none" stroke="#fbbf24" strokeWidth="3.2" />
            <polygon points="246,196 254,182 262,196 276,204 260,212 266,226 248,216 232,226" fill="#fef08a" stroke="#ea580c" strokeWidth="1.5" />
          </g>
        )}

        {actionPose === "shielding" && (
          <g>
            {/* Storm bolts deflected off sacred hexagonal barrier */}
            <path d="M 278 44 L 246 98 L 262 104 L 228 158" fill="none" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
            <polygon
              points="196,112 238,128 238,186 196,214 154,186 154,128"
              fill="#fbbf24"
              fillOpacity="0.22"
              stroke="#fde047"
              strokeWidth="3"
            />
          </g>
        )}

        {actionPose === "studying" && (
          <g>
            {/* Wooden gurukula desk + open manuscript + brass oil diya */}
            <rect x="64" y="216" width="212" height="16" rx="4" fill="#92400e" stroke="#0f172a" strokeWidth="2" />
            <path d="M 118 216 L 160 206 L 204 216 L 194 196 L 160 190 L 126 196 Z" fill="#fef9c3" stroke="#78350f" strokeWidth="1.8" />
            <ellipse cx="232" cy="212" rx="12" ry="6" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
            <path d="M 232 206 Q 227 195 232 188 Q 237 195 232 206 Z" fill="#fde047" />
          </g>
        )}

        {actionPose === "praying" && (
          <g>
            {/* Temple arch + hanging bell */}
            <path d="M 46 280 L 46 66 Q 180 14 314 66 L 314 280" fill="none" stroke="#d97706" strokeWidth="5" opacity="0.55" />
            <line x1="176" y1="22" x2="176" y2="54" stroke="#92400e" strokeWidth="2.4" />
            <path d="M 164 68 L 176 50 L 188 68 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
          </g>
        )}

        {(actionPose === "laughing" || actionPose === "blessing") && (
          <g>
            <circle cx="72" cy="88" r="5" fill="#fb7185" />
            <circle cx="288" cy="112" r="5" fill="#facc15" />
            <circle cx="96" cy="216" r="4" fill="#34d399" />
            <circle cx="236" cy="64" r="4" fill="#60a5fa" />
          </g>
        )}

        {/* Full-Body Action Hero Character */}
        <g className={heroMotionClass} transform={`translate(${heroBaseX}, ${heroBaseY}) rotate(${heroRotate})`}>
          {/* Wind-whipped cape */}
          <path
            d={
              actionPose === "running"
                ? "M -26 18 Q -98 16 -112 72 Q -68 82 -16 58 Z"
                : "M -28 18 Q -58 58 -62 114 L 38 114 Q 34 58 24 18 Z"
            }
            fill={capeColor}
            stroke={MANGA_INK}
            strokeWidth="2.2"
          />

          {/* Dynamic Legs per action */}
          {actionPose === "eating" ? (
            /* Seated lotus cross-legged posture */
            <g>
              <path d="M -36 102 Q 0 120 36 102 L 42 126 L -42 126 Z" fill={shadeHex(shirtColor, 0.72)} stroke={MANGA_INK} strokeWidth="2.2" />
            </g>
          ) : actionPose === "running" ? (
            /* High-stride running legs */
            <g>
              <path d="M -6 88 L -42 124 L -66 118 L -58 106 L -38 110 L -16 84 Z" fill={shadeHex(shirtColor, 0.65)} stroke={MANGA_INK} strokeWidth="2.2" />
              <path d="M 10 88 L 42 112 L 32 146 L 20 144 L 28 116 L 2 92 Z" fill={shadeHex(shirtColor, 0.75)} stroke={MANGA_INK} strokeWidth="2.2" />
            </g>
          ) : (
            /* Stance legs */
            <g>
              <rect x="-24" y="88" width="18" height="46" rx="7" fill={shadeHex(shirtColor, 0.72)} stroke={MANGA_INK} strokeWidth="2.2" />
              <rect x="6" y="88" width="18" height="46" rx="7" fill={shadeHex(shirtColor, 0.72)} stroke={MANGA_INK} strokeWidth="2.2" />
            </g>
          )}

          {/* Hero Tunic / Armor Torso */}
          <path
            d="M -28 20 Q 0 12 28 20 L 32 90 L -32 90 Z"
            fill={shirtColor}
            stroke={MANGA_INK}
            strokeWidth="2.3"
          />
          <rect x="-32" y="76" width="64" height="11" rx="3" fill={accentColor} stroke={MANGA_INK} strokeWidth="1.8" />
          <circle cx="0" cy="48" r="10" fill={tintHex(accentColor, 0.25)} stroke={MANGA_INK} strokeWidth="1.8" />
          <polygon points="0,41 3,47 9,48 3,50 0,56 -3,50 -9,48 -3,47" fill={capeColor} />

          {/* Action-Specific Arms & Props */}
          {actionPose === "eating" && (
            <g>
              <path d="M -26 26 Q -44 62 -18 82" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              <path d="M 26 26 Q 48 16 24 -4" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              <circle cx="22" cy="-6" r="8" fill="#fde047" stroke="#b45309" strokeWidth="1.6" />
            </g>
          )}
          {actionPose === "crying" && (
            <g>
              <path d="M -26 26 Q -42 2 -20 -14" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
              <path d="M 26 26 Q 42 2 20 -14" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
            </g>
          )}
          {actionPose === "surprised" && (
            <g>
              <path d="M -28 24 Q -52 -4 -30 -18" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
              <path d="M 28 24 Q 52 -4 30 -18" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
            </g>
          )}
          {actionPose === "laughing" && (
            <g>
              <path d="M -26 24 L -56 -22" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              <path d="M 26 24 L 56 -22" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
            </g>
          )}
          {actionPose === "fighting" && (
            <g>
              <path d="M -26 24 L -48 48" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              <path d="M 26 24 L 64 12" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              {/* Golden Gada */}
              <line x1="64" y1="12" x2="94" y2="52" stroke="#92400e" strokeWidth="4" />
              <circle cx="98" cy="58" r="14" fill="#facc15" stroke={MANGA_INK} strokeWidth="2.2" />
            </g>
          )}
          {actionPose === "shielding" && (
            <g>
              <path d="M -26 26 L -12 58" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              <path d="M 26 24 L 46 36" fill="none" stroke={skinColor} strokeWidth="11" strokeLinecap="round" />
              {/* Held Warm Diya */}
              <ellipse cx="-10" cy="62" rx="10" ry="5" fill="#d97706" stroke={MANGA_INK} strokeWidth="1.6" />
              <path d="M -10 57 Q -14 48 -10 42 Q -6 48 -10 57 Z" fill="#fde047" />
            </g>
          )}
          {actionPose === "running" && (
            <g>
              <path d="M -26 24 L -50 48 L -32 62" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
              <path d="M 26 24 L 54 10 L 66 -8" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
            </g>
          )}
          {actionPose === "praying" && (
            <g>
              <path d="M -26 26 Q -18 56 -3 46" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
              <path d="M 26 26 Q 18 56 3 46" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
            </g>
          )}
          {(actionPose === "studying" || actionPose === "blessing") && (
            <g>
              <path d="M -26 26 L -34 62" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
              <path d="M 26 26 L 48 -14" fill="none" stroke={skinColor} strokeWidth="10.5" strokeLinecap="round" />
              {actionPose === "blessing" && (
                <circle cx="48" cy="-22" r="9" fill="#f43f5e" stroke={MANGA_INK} strokeWidth="1.6" />
              )}
            </g>
          )}

          {/* Expressive Anime Head */}
          <g dangerouslySetInnerHTML={{ __html: headSvgInner }} />
        </g>

        {/* Simple Recognizable God Companion hovering beside Hero */}
        {divineCompanion && (
          <DivineCompanionSprite companion={divineCompanion} animated={animated} />
        )}
      </svg>

      {/* Top Left Navarasa Pill */}
      <div className="pointer-events-none absolute top-1.5 left-1.5 z-20 flex flex-col gap-1">
        <span className="inline-flex items-center gap-1 rounded border border-amber-500/80 bg-slate-950/85 px-1.5 py-0.5 text-[9.5px] font-black text-amber-200 shadow-sm">
          <span>✦</span>
          <span>{displayRasaLabel}</span>
        </span>
        <span className="inline-flex w-fit items-center rounded border border-white/25 bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shadow-sm">
          {actionChipLabel}
        </span>
      </div>

      {/* Simple God Name Plate when Divine Companion is visible */}
      {divineCompanion && (
        <div className="pointer-events-none absolute right-1.5 bottom-1.5 z-20">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-slate-950/88 px-2 py-0.5 text-[9.5px] font-black text-amber-200 shadow">
            <span>ॐ</span>
            <span>{godLabel}</span>
          </span>
        </div>
      )}
    </div>
  );
};

export default ComicRasaActionStage;
