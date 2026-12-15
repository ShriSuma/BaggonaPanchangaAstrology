/**
 * Pure 7-Language Comic Storytelling & UI Dictionary.
 * Languages: Kannada (kn), English (en), Hindi (hi), Marathi (mr), Telugu (te), Tamil (ta), Malayalam (ml).
 *
 * Strictly uses pure native scripts with zero English leakage inside regional texts
 * (per baggona-public-kundli-pure-locale-guard & baggona-astrology-master).
 */

import type { SevenLang } from "../../services/sampoornaMaster25Locale7L";
import type { ComicAgeBracket, ComicFocusTheme, ComicLanguage } from "./types";

export interface ComicLocaleStrings {
  buttonTitle: string;
  buttonSub: string;
  packageCardTitle: string;
  packageCardDesc: string;
  readComicBtn: string;
  downloadComicPdfBtn: string;
  zipCheckTitle: string;
  zipCheckDesc: string;
  modalHeaderSub: string;
  flipBookTab: string;
  comicPagesTab: string;
  playDirectorBtn: string;
  pauseDirectorBtn: string;
  aiPolishBtn: string;
  aiPolishingText: string;
  aiPolishedBadge: string;
  prevBtn: string;
  nextBtn: string;
  closeBtn: string;
  focusPrompt: string;
  focusChoices: Record<ComicFocusTheme, { label: string; icon: string }>;
  panditSpeaker: string;
  coverTagline: string;
  avatarBadgePrefix: string;
  actTitles: [string, string, string, string, string];
  diagramTitles: {
    rashiChart: string;
    dashaCompass: string;
    fiveYearWave: string;
    doshaShield: string;
    powerSeal: string;
  };
  diagramLabels: {
    lagna: string;
    moon: string;
    mahadasha: string;
    bhukti: string;
    until: string;
    score: string;
    cleanShield: string;
    yogiPlanet: string;
    powerColor: string;
    direction: string;
    powerDay: string;
    mantra: string;
    retrogradeTag: string;
  };
  ageStageTitles: Record<ComicAgeBracket, string>;
  ageFocusGoals: Record<ComicAgeBracket, { male: string; female: string }>;
  traceryHooks: {
    openers: string[];
    transitions: string[];
    climaxes: string[];
    blessings: string[];
  };
  finaleNote: string;
}

export const COMIC_LOCALE_7L: Record<SevenLang, ComicLocaleStrings> = {
  kn: {
    buttonTitle: "ಕಾಮಿಕ್ ಕಥಾ ಭವಿಷ್ಯ (ನವೀನ ನಿರೂಪಣೆ)",
    buttonSub: "ವಯಸ್ಸು & ಲಿಂಗ ಆಧಾರಿತ ಅವತಾರ • ೫ ವರ್ಷದ ಚಿತ್ರಕಥೆ ಪುಸ್ತಕ • ನಕ್ಷತ್ರ ನಕ್ಷೆಗಳು",
    packageCardTitle: "೧೦. ವೈಯಕ್ತಿಕ ಕಾಮಿಕ್ ಭವಿಷ್ಯ ಕಥಾ ಪುಸ್ತಕ (ಹೊಸ ನಿರೂಪಣೆ)",
    packageCardDesc: "ನಿಮ್ಮ ವಯಸ್ಸು ಮತ್ತು ಲಿಂಗಕ್ಕೆ ತಕ್ಕ ವಿಶಿಷ್ಟ ಅವತಾರದೊಂದಿಗೆ ಕುಂಡಲಿ, ದಶೆ ಮತ್ತು ಮುಂದಿನ ೫ ವರ್ಷಗಳ ರೋಚಕ ಚಿತ್ರಕಥೆ.",
    readComicBtn: "📖 ಕಾಮಿಕ್ ಪುಸ್ತಕ ಓದಿ",
    downloadComicPdfBtn: "⬇️ ಕಾಮಿಕ್ PDF ಡೌನ್‌ಲೋಡ್",
    zipCheckTitle: "೧೦. ವೈಯಕ್ತಿಕ ಕಾಮಿಕ್ ಕಥಾ ಪುಸ್ತಕ (PDF)",
    zipCheckDesc: "ವಯಸ್ಸು-ಲಿಂಗ ಆಧಾರಿತ ಅವತಾರ ಹಾಗೂ ಗ್ರಹ ಚಿತ್ರಗಳೊಂದಿಗೆ ೫-ಅಧ್ಯಾಯಗಳ ಚಿತ್ರಕಥೆ ಪುಸ್ತಕ",
    modalHeaderSub: "ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯ ರೋಚಕ ಚಿತ್ರಕಥೆ",
    flipBookTab: "ಪುಟ ತಿರುಗಿಸಿ",
    comicPagesTab: "ಪೂರ್ಣ ಪುಟಗಳು",
    playDirectorBtn: "▶ ಕಥಾ ನಾಟಕ ಪ್ರಾರಂಭಿಸಿ",
    pauseDirectorBtn: "⏸ ನಿಲ್ಲಿಸಿ",
    aiPolishBtn: "✨ AI ಸಂಭಾಷಣೆ ಮೆರುಗು",
    aiPolishingText: "✨ ಚಿತ್ರಕಥೆ ರಚನೆಯಾಗುತ್ತಿದೆ...",
    aiPolishedBadge: "✨ AI ವಿಶೇಷ ಸಂಭಾಷಣೆ",
    prevBtn: "← ಹಿಂದಿನದು",
    nextBtn: "ಮುಂದಿನದು →",
    closeBtn: "ಮುಚ್ಚಿ",
    focusPrompt: "ಮುಂದಿನ ೫ ವರ್ಷಗಳಲ್ಲಿ ನೀವು ಯಾವ ಕ್ಷೇತ್ರವನ್ನು ಹತ್ತಿರದಿಂದ ನೋಡಲು ಬಯಸುತ್ತೀರಿ?",
    focusChoices: {
      career: { label: "ವೃತ್ತಿ & ಧನ ಪ್ರಗತಿ", icon: "💼" },
      family: { label: "ಕುಟುಂಬ & ಬಾಂಧವ್ಯ", icon: "🏡" },
      spiritual: { label: "ಮನಃಶಾಂತಿ & ದೈವಾನುಗ್ರಹ", icon: "🧘" },
    },
    panditSpeaker: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
    coverTagline: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ವಿಶೇಷ ಚಿತ್ರಕಥಾ ಆವೃತ್ತಿ ॥",
    avatarBadgePrefix: "ನಿಮ್ಮ ವಿಶೇಷ ಅವತಾರ",
    actTitles: [
      "ಅಧ್ಯಾಯ ೧: ಜನ್ಮ ನಕ್ಷತ್ರದ ಉದಯ ಮತ್ತು ನಿಮ್ಮ ಕಥೆ",
      "ಅಧ್ಯಾಯ ೨: ವರ್ತಮಾನ ದಶಾ-ಭುಕ್ತಿ ನಿರ್ದೇಶಕ",
      "ಅಧ್ಯಾಯ ೩: ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭವಿಷ್ಯ ಪಯಣ",
      "ಅಧ್ಯಾಯ ೪: ಕರ್ಮದ ಸವಾಲು & ತಿರುವಿನ ಕ್ಷಣ",
      "ಅಧ್ಯಾಯ ೫: ದೈವಿಕ ರಕ್ಷಣಾ ಕವಚ & ವಿಜಯದ ಆಶೀರ್ವಾದ",
    ],
    diagramTitles: {
      rashiChart: "ಜನ್ಮ ಕುಂಡಲಿ ಗ್ರಹ ಚಕ್ರ",
      dashaCompass: "ಪ್ರಸ್ತುತ ದಶೆ & ತತ್ವ ಸಮತೋಲನ",
      fiveYearWave: "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭಾಗ್ಯ ಗ್ರಾಫ್",
      doshaShield: "ದೋಷ ಪರಿಶೀಲನೆ & ಶಕ್ತಿ ಕವಚ",
      powerSeal: "ವೈಯಕ್ತಿಕ ಶುಭ ಶಕ್ತಿ ಮುದ್ರೆ",
    },
    diagramLabels: {
      lagna: "ಲಗ್ನ",
      moon: "ಚಂದ್ರ",
      mahadasha: "ಮಹಾದಶೆ",
      bhukti: "ಭುಕ್ತಿ",
      until: "ವರೆಗೆ",
      score: "ಶುಭ ಅಂಕ",
      cleanShield: "ಪ್ರಬಲ ದೋಷ ರಹಿತ ರಕ್ಷಣೆ",
      yogiPlanet: "ಯೋಗಿ ಗ್ರಹ",
      powerColor: "ಶುಭ ಬಣ್ಣ",
      direction: "ಶುಭ ದಿಕ್ಕು",
      powerDay: "ಶುಭ ವಾರ",
      mantra: "ದೈನಂದಿನ ಮಂತ್ರ",
      retrogradeTag: "ವಕ್ರ",
    },
    ageStageTitles: {
      infant: "ಬಾಲ್ಯ ರಕ್ಷಣಾ ಹಂತ",
      early_child: "ಬಾಲ್ಯ ವಿಕಾಸ ಹಂತ",
      tween: "ವಿದ್ಯಾಭ್ಯಾಸ ಹಾಗೂ ಪ್ರತಿಭಾ ಹಂತ",
      adolescent: "ಕಿಶೋರ ಗುರಿ ನಿರ್ಮಾಣ ಹಂತ",
      young_adult: "ಯುವ ಸಾಧನಾ ಪರ್ವ",
      late_20s: "ವೃತ್ತಿ ವಿಸ್ತರಣಾ ಹಾಗೂ ಜೀವನ ತಿರುವು",
      early_30s: "ಗೃಹಸ್ಥ ಸ್ಥಿರತೆ & ಕುಟುಂಬ ಶಕ್ತಿ",
      late_30s: "ನಾಯಕತ್ವ ಹಾಗೂ ಕೀರ್ತಿ ಶಿಖರ",
      midlife: "ಪರಿಪಕ್ವ ಸಾಧನೆ & ಮಾರ್ಗದರ್ಶನ",
      senior: "ಜ್ಞಾನ ಸಂಪನ್ನ ಆನಂದ ಪರ್ವ",
    },
    ageFocusGoals: {
      infant: { male: "ಆರೋಗ್ಯ ರಕ್ಷಣೆ, ತಾಯಿಯ ವಾತ್ಸಲ್ಯ ಹಾಗೂ ಶುಭ ಸಂಸ್ಕಾರಗಳು", female: "ಆರೋಗ್ಯ ರಕ್ಷಣೆ, ಸುಖ ನಿದ್ರೆ ಹಾಗೂ ಶುಭ ಸಂಸ್ಕಾರಗಳು" },
      early_child: { male: "ಮಾತು, ಕುತೂಹಲ, ಪ್ರಾಥಮಿಕ ಕಲಿಕೆ ಹಾಗೂ ಸಂತೋಷ", female: "ಸೃಜನಶೀಲತೆ, ಮಾತು, ಕಲಿಕೆ ಹಾಗೂ ಸಂತೋಷ" },
      tween: { male: "ವಿದ್ಯಾಭ್ಯಾಸದ ಬುನಾದಿ, ಕ್ರೀಡೆ ಹಾಗೂ ಏಕಾಗ್ರತೆ", female: "ವಿದ್ಯಾಭ್ಯಾಸದ ಬುನಾದಿ, ಕಲೆ ಹಾಗೂ ಏಕಾಗ್ರತೆ" },
      adolescent: { male: "ಪರೀಕ್ಷಾ ಯಶಸ್ಸು, ಉತ್ತಮ ಸ್ನೇಹಿತರು ಹಾಗೂ ಗುರಿ ಸಾಧನೆ", female: "ಪರೀಕ್ಷಾ ಯಶಸ್ಸು, ಆತ್ಮವಿಶ್ವಾಸ ಹಾಗೂ ಪ್ರತಿಭಾ ವಿಕಾಸ" },
      young_adult: { male: "ಉನ್ನತ ವೃತ್ತಿ ಆರಂಭ, ಸ್ವಾವಲಂಬನೆ ಹಾಗೂ ಧೈರ್ಯ", female: "ಉನ್ನತ ವೃತ್ತಿ ಆರಂಭ, ಸ್ವಾವಲಂಬನೆ ಹಾಗೂ ಗೌರವ" },
      late_20s: { male: "ಉದ್ಯೋಗ ಪ್ರಗತಿ, ಆರ್ಥಿಕ ಬಲ ಹಾಗೂ ಕೌಟುಂಬಿಕ ನಿರ್ಧಾರ", female: "ವೃತ್ತಿ ಏಳಿಗೆ, ಆರ್ಥಿಕ ಸ್ಥಿರತೆ ಹಾಗೂ ಸೌಭಾಗ್ಯ" },
      early_30s: { male: "ಕುಟುಂಬ ಸಮತೋಲನ, ಮನೆ ಸೌಖ್ಯ ಹಾಗೂ ವೃತ್ತಿ ಬೆಳವಣಿಗೆ", female: "ಗೃಹ ಸೌಖ್ಯ, ವೃತ್ತಿ ಯಶಸ್ಸು ಹಾಗೂ ಕುಟುಂಬ ಬಲ" },
      late_30s: { male: "ನಾಯಕತ್ವದ ಪದವಿ, ದೀರ್ಘಕಾಲೀನ ಆಸ್ತಿ ಹಾಗೂ ಪ್ರತಿಷ್ಠೆ", female: "ನಾಯಕತ್ವ, ಕುಟುಂಬ ಸಮೃದ್ಧಿ ಹಾಗೂ ದೀರ್ಘಕಾಲೀನ ಕೀರ್ತಿ" },
      midlife: { male: "ಸ್ಥಿರ ಸಂಪತ್ತು, ಆರೋಗ್ಯ ಜಾಗರೂಕತೆ ಹಾಗೂ ಕುಟುಂಬ ಮಾರ್ಗದರ್ಶನ", female: "ಕೌಟುಂಬಿಕ ಶಾಂತಿ, ಆರೋಗ್ಯ ಕಾಳಜಿ ಹಾಗೂ ಗೌರವಯುತ ಪಾತ್ರ" },
      senior: { male: "ಆರೋಗ್ಯ ನೆಮ್ಮದಿ, ಆಧ್ಯಾತ್ಮಿಕ ಆನಂದ ಹಾಗೂ ಕುಟುಂಬದ ಆಶೀರ್ವಾದ", female: "ಆರೋಗ್ಯ ನೆಮ್ಮದಿ, ಭಕ್ತಿ ಸಂತೋಷ ಹಾಗೂ ಕುಟುಂಬದ ಪ್ರೀತಿ" },
    },
    traceryHooks: {
      openers: [
        "ಗೋಕರ್ಣದ ಶಾಂತ ಮುಂಜಾನೆಯಲ್ಲಿ, ಶ್ರೀರಾಮ್ ಪಂಡಿತರು ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯ ಪುಣ್ಯ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದಾರೆ.",
        "ಪವಿತ್ರ ಪಂಚಾಂಗದ ಗಣಿತದಿಂದ ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ ಹಾಗೂ ಬದುಕಿನ ದಿಕ್ಕು ಇಲ್ಲಿ ಸುಂದರವಾಗಿ ಅನಾವರಣಗೊಳ್ಳುತ್ತಿದೆ.",
        "ನಕ್ಷತ್ರ ಮಂಡಲದ ಶುಭ ಸಂಕೇತದೊಂದಿಗೆ ನಿಮ್ಮ ಜೀವನ ಪಯಣದ ಪ್ರಮುಖ ಅಧ್ಯಾಯವು ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ.",
      ],
      transitions: [
        "ಗ್ರಹ ಗತಿಯ ಮುಂದಿನ ಘಟ್ಟದಲ್ಲಿ ಕಾಲಚಕ್ರವು ಹೊಸ ಮಾರ್ಗವನ್ನು ತೋರಿಸುತ್ತಿದೆ.",
        "ಜನ್ಮ ಯೋಗದಿಂದ ವರ್ತಮಾನ ದಶೆಯ ಕಡೆಗೆ ಕಥೆಯು ಗಂಭೀರ ಹಾಗೂ ಸ್ಪಷ್ಟ ದಿಕ್ಕು ಪಡೆಯುತ್ತಿದೆ.",
        "ಈ ಮುಂದಿನ ಚಿತ್ರಗಳಲ್ಲಿ ಗ್ರಹ ಸಂಚಾರದ ಸೂಕ್ಷ್ಮ ತಿರುವುಗಳನ್ನು ನೋಡೋಣ.",
      ],
      climaxes: [
        "ಸವಾಲಿನ ಕಾಲಘಟ್ಟವು ಭಯಕ್ಕಲ್ಲ — ವಿವೇಚನೆ ಮತ್ತು ತಾಳ್ಮೆಯನ್ನು ಗಟ್ಟಿಗೊಳಿಸಲು ಬರುತ್ತದೆ.",
        "ಸರಿಯಾದ ಸಮಯಜ್ಞಾನ ಹಾಗೂ ಆತ್ಮವಿಶ್ವಾಸವಿದ್ದರೆ ಕಠಿಣ ಪರೀಕ್ಷೆಯೂ ಅನುಕೂಲವಾಗಿ ಬದಲಾಗುತ್ತದೆ.",
      ],
      blessings: [
        "ನಿಮ್ಮ ಜೀವನದ ಮುಂದಿನ ಅಧ್ಯಾಯಗಳು ಶಾಂತಿ, ಸ್ಪಷ್ಟತೆ ಹಾಗೂ ಸಾರ್ಥಕ ಯಶಸ್ಸಿನಿಂದ ತುಂಬಿರಲಿ.",
        "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರನ ಕೃಪಾದೃಷ್ಟಿ ಸದಾ ನಿಮ್ಮೊಂದಿಗೆ ಇರಲಿ.",
      ],
    },
    finaleNote: "ನಿಮ್ಮ ಜನ್ಮ ವಿವರಗಳಿಂದ ವಿಶೇಷವಾಗಿ ನಿರ್ಮಿಸಿದ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಚಿತ್ರಕಥೆ.",
  },
  en: {
    buttonTitle: "Cosmic Comic Story Book (New Narration)",
    buttonSub: "Age & Gender Matched Avatar • 5-Year Storyboard Comic • Live Astro Diagrams",
    packageCardTitle: "10. Personalized Comic Story Book (New Narration)",
    packageCardDesc: "Engaging 5-act astrology comic with a unique age- and gender-matched avatar, matching chart diagrams, and 5-year journey.",
    readComicBtn: "📖 Read Comic Book",
    downloadComicPdfBtn: "⬇️ Download Comic PDF",
    zipCheckTitle: "10. Personalized Comic Story Book (PDF)",
    zipCheckDesc: "5-chapter illustrated screenplay book with unique avatar & matched diagrams",
    modalHeaderSub: "Your Personal Vedic Astrology Screenplay",
    flipBookTab: "Flip Book",
    comicPagesTab: "Comic Pages",
    playDirectorBtn: "▶ Play Story Spotlight",
    pauseDirectorBtn: "⏸ Pause",
    aiPolishBtn: "✨ AI Dialogue Polish",
    aiPolishingText: "✨ Crafting AI screenplay...",
    aiPolishedBadge: "✨ AI Screenplay",
    prevBtn: "← Prev",
    nextBtn: "Next →",
    closeBtn: "Close",
    focusPrompt: "Which life path should Shreeram Pandit zoom into for your Next 5 Years?",
    focusChoices: {
      career: { label: "Career & Wealth", icon: "💼" },
      family: { label: "Family & Harmony", icon: "🏡" },
      spiritual: { label: "Peace & Remedies", icon: "🧘" },
    },
    panditSpeaker: "Shreeram Pandit",
    coverTagline: "॥ BAGGONA PANCHANGA DIRECTOR'S COMIC EDITION ॥",
    avatarBadgePrefix: "Your Unique Avatar",
    actTitles: [
      "Act 1: Your Birth Sky & Cosmic Identity",
      "Act 2: Who Guides Your Life Right Now",
      "Act 3: The Next 5 Years Adventure",
      "Act 4: The Turning Point & Hidden Shield",
      "Act 5: Sacred Power Toolkit & Finale",
    ],
    diagramTitles: {
      rashiChart: "Natal South Indian Rashi Chart",
      dashaCompass: "Active Dasha & Element Compass",
      fiveYearWave: "Next 5 Years Destiny Curve",
      doshaShield: "Karmic Dosha & Strength Audit",
      powerSeal: "Personal Yogi Power Seal",
    },
    diagramLabels: {
      lagna: "Lagna",
      moon: "Moon",
      mahadasha: "Mahadasha",
      bhukti: "Bhukti",
      until: "Until",
      score: "Score",
      cleanShield: "Strong Natural Protection",
      yogiPlanet: "Yogi Graha",
      powerColor: "Power Color",
      direction: "Power Direction",
      powerDay: "Power Day",
      mantra: "Daily Mantra",
      retrogradeTag: "R",
    },
    ageStageTitles: {
      infant: "Early Protection Stage",
      early_child: "Playful Discovery Stage",
      tween: "Learning & Talent Spark Stage",
      adolescent: "Identity & Focus Stage",
      young_adult: "Launch & Ambition Stage",
      late_20s: "Career Scaling & Crossroads",
      early_30s: "Foundation & Family Harmony",
      late_30s: "Leadership & Legacy Peak",
      midlife: "Mastery & Mentorship Era",
      senior: "Wisdom & Golden Serenity",
    },
    ageFocusGoals: {
      infant: { male: "pediatric vitality, joyful bonding, and gentle protection", female: "pediatric vitality, peaceful rest, and gentle protection" },
      early_child: { male: "curiosity, expressive speech, and playful learning", female: "creativity, expressive speech, and joyful discovery" },
      tween: { male: "strong study foundations, sports energy, and focus", female: "strong study foundations, artistic sparks, and focus" },
      adolescent: { male: "exam confidence, true friendships, and clear direction", female: "exam confidence, self-belief, and bright talent growth" },
      young_adult: { male: "bold career launch, independence, and skill mastery", female: "bold career launch, independence, and rising recognition" },
      late_20s: { male: "career breakthroughs, steady savings, and wise choices", female: "career elevation, financial clarity, and balanced choices" },
      early_30s: { male: "family stability, home comfort, and steady career climb", female: "domestic harmony, professional growth, and inner strength" },
      late_30s: { male: "executive leadership, long-term assets, and deep respect", female: "leadership authority, prosperity, and lasting respect" },
      midlife: { male: "wealth consolidation, health care, and mentoring others", female: "family peace, vitality care, and respected wisdom" },
      senior: { male: "calm health, spiritual joy, and cherished family warmth", female: "peaceful vitality, devotion, and cherished family warmth" },
    },
    traceryHooks: {
      openers: [
        "High above your birthplace, a rare planetary story clicks into motion!",
        "Open the golden Panchanga scroll — your personal star story begins right here!",
        "At dawn in Sri Kshetra Gokarna, Shreeram Pandit spots your signature alignment!",
      ],
      transitions: [
        "Hold steady — the cosmic camera pans to your next pivotal chapter!",
        "Look closer at the chart! The next five years carry a dramatic twist!",
        "Now the rhythm shifts — here is what the coming seasons prepare for you!",
      ],
      climaxes: [
        "Every challenge on this page is not a wall — it is a cosmic checkpoint!",
        "Timing beats hurry: one calm decision unlocks the golden window ahead!",
      ],
      blessings: [
        "Step forward with quiet courage — your chart carries enduring light!",
        "May Lord Mahabaleshwara of Gokarna bless every chapter ahead of you!",
      ],
    },
    finaleNote: "Custom-crafted comic screenplay built strictly from your birth chart.",
  },
  hi: {
    buttonTitle: "कॉमिक कथा भविष्य (नया विवरण)",
    buttonSub: "आयु व लिंग आधारित अवतार • ५ वर्षीय चित्रकथा पुस्तक • ग्रह मानचित्र",
    packageCardTitle: "१०. व्यक्तिगत कॉमिक भविष्य कथा पुस्तक (नया विवरण)",
    packageCardDesc: "आपकी आयु और लिंग के अनुरूप विशेष अवतार के साथ जन्म कुंडली, दशा और अगले ५ वर्षों की रोचक चित्रकथा।",
    readComicBtn: "📖 कॉमिक पुस्तक पढ़ें",
    downloadComicPdfBtn: "⬇️ कॉमिक PDF डाउनलोड",
    zipCheckTitle: "१०. व्यक्तिगत कॉमिक कथा पुस्तक (PDF)",
    zipCheckDesc: "आयु-लिंग आधारित अवतार और ग्रह चित्रों सहित ५-अध्याय चित्रकथा",
    modalHeaderSub: "आपकी जन्म कुंडली की रोचक चित्रकथा",
    flipBookTab: "पन्ने पलटें",
    comicPagesTab: "सभी पृष्ठ",
    playDirectorBtn: "▶ कथा नाटक चलाएं",
    pauseDirectorBtn: "⏸ रोकें",
    aiPolishBtn: "✨ AI संवाद निखारें",
    aiPolishingText: "✨ चित्रकथा तैयार हो रही है...",
    aiPolishedBadge: "✨ AI विशेष संवाद",
    prevBtn: "← पिछला",
    nextBtn: "अगला →",
    closeBtn: "बंद करें",
    focusPrompt: "अगले ५ वर्षों में आप किस जीवन क्षेत्र पर विशेष ध्यान देना चाहते हैं?",
    focusChoices: {
      career: { label: "करियर व धन उन्नति", icon: "💼" },
      family: { label: "परिवार व सुख-शांति", icon: "🏡" },
      spiritual: { label: "मनःशांति व उपाय", icon: "🧘" },
    },
    panditSpeaker: "श्रीराम पंडित",
    coverTagline: "॥ बग्गोण पंचांग विशेष चित्रकथा संस्करण ॥",
    avatarBadgePrefix: "आपका विशेष अवतार",
    actTitles: [
      "अध्याय १: जन्म नक्षत्र का उदय और आपकी कथा",
      "अध्याय २: वर्तमान दशा-भुक्ति सूत्रधार",
      "अध्याय ३: अगले ५ वर्षों की भविष्य यात्रा",
      "अध्याय ४: कर्म की परीक्षा व निर्णायक मोड़",
      "अध्याय ५: दिव्य रक्षा कवच व मंगल आशीर्वाद",
    ],
    diagramTitles: {
      rashiChart: "जन्म कुंडली ग्रह चक्र",
      dashaCompass: "सक्रिय दशा एवं तत्व संतुलन",
      fiveYearWave: "अगले ५ वर्षों का भाग्य ग्राफ",
      doshaShield: "दोष समीक्षा एवं शक्ति कवच",
      powerSeal: "व्यक्तिगत शुभ शक्ति मुद्रिका",
    },
    diagramLabels: {
      lagna: "लग्न",
      moon: "चन्द्र",
      mahadasha: "महादशा",
      bhukti: "भुक्ति",
      until: "तक",
      score: "शुभ अंक",
      cleanShield: "सबल दोष-मुक्त सुरक्षा",
      yogiPlanet: "योगी ग्रह",
      powerColor: "शुभ रंग",
      direction: "शुभ दिशा",
      powerDay: "शुभ वार",
      mantra: "दैनिक मंत्र",
      retrogradeTag: "वक्र",
    },
    ageStageTitles: {
      infant: "शिशु सुरक्षा चरण",
      early_child: "बाल विकास चरण",
      tween: "विद्या एवं प्रतिभा चरण",
      adolescent: "किशोर लक्ष्य निर्माण चरण",
      young_adult: "युवा साधना पर्व",
      late_20s: "करियर विस्तार एवं जीवन मोड़",
      early_30s: "गृहस्थ स्थिरता एवं परिवार बल",
      late_30s: "नेतृत्व एवं कीर्ति शिखर",
      midlife: "परिपक्व सिद्धि एवं मार्गदर्शन",
      senior: "ज्ञान एवं आनंदमय जीवन चरण",
    },
    ageFocusGoals: {
      infant: { male: "स्वास्थ्य रक्षा, मातृ स्नेह और शुभ संस्कार", female: "स्वास्थ्य रक्षा, सुखद विश्राम और शुभ संस्कार" },
      early_child: { male: "जिज्ञासा, वाणी विकास और आनंदमय शिक्षा", female: "सृजनशीलता, वाणी विकास और आनंदमय शिक्षा" },
      tween: { male: "अध्ययन की नींव, खेल ऊर्जा और एकाग्रता", female: "अध्ययन की नींव, कला प्रतिभा और एकाग्रता" },
      adolescent: { male: "परीक्षा सफलता, सच्ची मित्रता और स्पष्ट लक्ष्य", female: "परीक्षा सफलता, आत्मविश्वास और प्रतिभा निखार" },
      young_adult: { male: "साहसिक करियर आरंभ, स्वावलंबन और कौशल", female: "उज्ज्वल करियर आरंभ, स्वावलंबन और सम्मान" },
      late_20s: { male: "करियर उन्नति, बचत और संतुलित निर्णय", female: "करियर उत्कर्ष, आर्थिक स्पष्टता और संतुलन" },
      early_30s: { male: "पारिवारिक स्थिरता, गृह सुख और कार्य प्रगति", female: "गृह सौख्य, कार्य प्रगति और आंतरिक बल" },
      late_30s: { male: "नेतृत्व भूमिका, स्थायी संपत्ति और सम्मान", female: "नेतृत्व शक्ति, समृद्धि और स्थायी कीर्ति" },
      midlife: { male: "संपत्ति संरक्षण, स्वास्थ्य ध्यान और मार्गदर्शन", female: "परिवार शांति, स्वास्थ्य सजगता और सम्मान" },
      senior: { male: "शांत स्वास्थ्य, आध्यात्मिक आनंद और परिवार स्नेह", female: "शांत स्वास्थ्य, भक्ति आनंद और परिवार प्रेम" },
    },
    traceryHooks: {
      openers: [
        "नक्षत्रों के विशाल आकाश में आज आपकी अपनी जीवन कथा प्रारंभ हो रही है!",
        "प्राचीन पंचांग के स्वर्ण पृष्ठ आपकी कुंडली का रोमांचक रहस्य खोल रहे हैं!",
        "श्री क्षेत्र गोकर्ण के प्रभात में श्रीराम पंडित आपके ग्रहों की कहानी सुना रहे हैं!",
      ],
      transitions: [
        "अब समय चक्र अगले महत्वपूर्ण दृश्य की ओर मुड़ रहा है — ध्यान से देखें!",
        "आगे के ५ वर्ष आपके जीवन में एक नया उज्ज्वल मोड़ ला रहे हैं!",
        "यहाँ से आपकी जीवन कथा नया वेग और नई दिशा पकड़ती है!",
      ],
      climaxes: [
        "चुनौतियाँ रुकने के लिए नहीं, सही समय पहचानने के लिए आती हैं!",
        "धैर्य और सही मार्गदर्शन से कठिन समय भी स्वर्णिम अवसर बन जाता है!",
      ],
      blessings: [
        "आत्मविश्वास के साथ आगे बढ़ें — आपके ग्रहों में उज्ज्वल प्रकाश है!",
        "श्री गोकर्ण महाबलेश्वर की कृपा सदैव आपके साथ रहे!",
      ],
    },
    finaleNote: "आपके जन्म विवरण से विशेष रूप से निर्मित बग्गोण पंचांग चित्रकथा।",
  },
  mr: {
    buttonTitle: "कॉमिक कथा भविष्य (नवीन कथन)",
    buttonSub: "वय व लिंग आधारित अवतार • ५ वर्षांची चित्रकथा • ग्रह तक्ते",
    packageCardTitle: "१०. वैयक्तिक कॉमिक भविष्य कथा पुस्तक (नवीन कथन)",
    packageCardDesc: "तुमच्या वय आणि लिंगानुसार खास अवतारासह कुंडली, दशा आणि पुढील ५ वर्षांची रंजक चित्रकथा.",
    readComicBtn: "📖 कॉमिक पुस्तक वाचा",
    downloadComicPdfBtn: "⬇️ कॉमिक PDF डाउनलोड",
    zipCheckTitle: "१०. वैयक्तिक कॉमिक कथा पुस्तक (PDF)",
    zipCheckDesc: "वय-लिंग आधारित अवतार व ग्रह आकृत्यांसह ५-प्रकरणांची चित्रकथा",
    modalHeaderSub: "तुमच्या जन्मकुंडलीची रंजक चित्रकथा",
    flipBookTab: "पाने उलटा",
    comicPagesTab: "सर्व पाने",
    playDirectorBtn: "▶ कथा नाट्य सुरू करा",
    pauseDirectorBtn: "⏸ थांबवा",
    aiPolishBtn: "✨ AI संवाद समृद्ध करा",
    aiPolishingText: "✨ चित्रकथा तयार होत आहे...",
    aiPolishedBadge: "✨ AI विशेष संवाद",
    prevBtn: "← मागील",
    nextBtn: "पुढील →",
    closeBtn: "बंद करा",
    focusPrompt: "पुढील ५ वर्षांत तुम्हाला कोणत्या जीवन क्षेत्रावर अधिक लक्ष द्यायचे आहे?",
    focusChoices: {
      career: { label: "करिअर व अर्थप्राप्ती", icon: "💼" },
      family: { label: "कुटुंब व सौख्य", icon: "🏡" },
      spiritual: { label: "मनःशांती व उपाय", icon: "🧘" },
    },
    panditSpeaker: "श्रीराम पंडित",
    coverTagline: "॥ बग्गोण पंचांग विशेष चित्रकथा आवृत्ती ॥",
    avatarBadgePrefix: "तुमचा खास अवतार",
    actTitles: [
      "प्रकरण १: जन्म नक्षत्राचा उदय आणि तुमची कथा",
      "प्रकरण २: सध्याची दशा-भुक्ती सूत्रधार",
      "प्रकरण ३: पुढील ५ वर्षांचा भाग्य प्रवास",
      "प्रकरण ४: कर्माचे वळण आणि संरक्षक कवच",
      "प्रकरण ५: दिव्य उपाय मुद्रा आणि मंगल आशीर्वाद",
    ],
    diagramTitles: {
      rashiChart: "जन्म कुंडली ग्रह चक्र",
      dashaCompass: "सक्रिय दशा व तत्त्व संतुलन",
      fiveYearWave: "पुढील ५ वर्षांचा भाग्य आलेख",
      doshaShield: "दोष परीक्षण व शक्ती कवच",
      powerSeal: "वैयक्तिक शुभ शक्ती मुद्रा",
    },
    diagramLabels: {
      lagna: "लग्न",
      moon: "चंद्र",
      mahadasha: "महादशा",
      bhukti: "भुक्ती",
      until: "पर्यंत",
      score: "शुभ गुण",
      cleanShield: "बळकट दोष-मुक्त संरक्षण",
      yogiPlanet: "योगी ग्रह",
      powerColor: "शुभ रंग",
      direction: "शुभ दिशा",
      powerDay: "शुभ वार",
      mantra: "दैनिक मंत्र",
      retrogradeTag: "वक्र",
    },
    ageStageTitles: {
      infant: "बाल संरक्षण टप्पा",
      early_child: "बाल विकास टप्पा",
      tween: "शिक्षण व कला गुण टप्पा",
      adolescent: "किशोर ध्येय टप्पा",
      young_adult: "युवा प्रगती पर्व",
      late_20s: "करिअर विस्तार व निर्णायक वळण",
      early_30s: "गृहस्थ स्थैर्य व कौटुंबिक बळ",
      late_30s: "नेतृत्व व कीर्ती शिखर",
      midlife: "परिपक्व यश व मार्गदर्शन",
      senior: "ज्ञान व आनंदमयी पर्व",
    },
    ageFocusGoals: {
      infant: { male: "आरोग्य रक्षण, मातृप्रेम आणि शुभ संस्कार", female: "आरोग्य रक्षण, सुखद विश्रांती आणि शुभ संस्कार" },
      early_child: { male: "कुतूहल, वाचा विकास आणि आनंददायी शिक्षण", female: "सृजनशीलता, वाचा विकास आणि आनंददायी शिक्षण" },
      tween: { male: "अभ्यासाचा पाया, क्रीडा ऊर्जा आणि एकाग्रता", female: "अभ्यासाचा पाया, कला गुण आणि एकाग्रता" },
      adolescent: { male: "परीक्षा यश, उत्तम मित्र आणि स्पष्ट ध्येय", female: "परीक्षा यश, आत्मविश्वास आणि गुण विकास" },
      young_adult: { male: "करिअरची दमदार सुरुवात व स्वावलंबन", female: "उज्ज्वल करिअर सुरुवात व स्वावलंबन" },
      late_20s: { male: "नोकरी-व्यवसाय प्रगती व आर्थिक स्थैर्य", female: "करिअर उत्कर्ष, आर्थिक सुबत्ता व समतोल" },
      early_30s: { male: "कौटुंबिक स्थैर्य, गृहसौख्य व करिअर वाढ", female: "गृहसौख्य, प्रगती आणि आंतरिक बळ" },
      late_30s: { male: "नेतृत्व पद, मालमत्ता वाढ आणि सन्मान", female: "नेतृत्व शक्ती, समृद्धी आणि कीर्ती" },
      midlife: { male: "संपत्ती जतन, आरोग्य काळजी व मार्गदर्शन", female: "कौटुंबिक शांतता, आरोग्य काळजी व सन्मान" },
      senior: { male: "निरोगी शांतता, भक्ती आनंद व कुटुंब स्नेह", female: "शांत आरोग्य, भक्ती आनंद व कुटुंब प्रेम" },
    },
    traceryHooks: {
      openers: [
        "नक्षत्रांच्या तेजस्वी मंडळात आज तुमची स्वतःची जीवनकथा उलगडत आहे!",
        "प्राचीन पंचांगाची सुवर्ण पाने तुमच्या कुंडलीतील खास रहस्य दाखवत आहेत!",
        "श्री क्षेत्र गोकर्णच्या पहाटे श्रीराम पंडित तुमची ग्रहकथा सांगत आहेत!",
      ],
      transitions: [
        "आता काळचक्र पुढच्या महत्त्वाच्या वळणावर जात आहे — लक्ष द्या!",
        "पुढील ५ वर्षे तुमच्या आयुष्यात नवा उत्साह आणि नवी दिशा आणत आहेत!",
        "येथून तुमचा प्रवास अधिक रंजक आणि निर्णायक बनतो आहे!",
      ],
      climaxes: [
        "अडथळे हे थांबण्यासाठी नसतात, तर योग्य वेळ ओळखण्यासाठी असतात!",
        "संयम आणि योग्य मार्गदर्शनाने कठीण काळही सुवर्णसंधी बनतो!",
      ],
      blessings: [
        "धैर्याने पुढे पाऊल टाका — तुमच्या कुंडलीत तेजस्वी प्रकाश आहे!",
        "श्री गोकर्ण महाबलेश्वराचा आशीर्वाद सदैव तुमच्या पाठीशी राहो!",
      ],
    },
    finaleNote: "तुमच्या जन्म तपशिलांवरून खास तयार केलेली बग्गोण पंचांग चित्रकथा.",
  },
  te: {
    buttonTitle: "కామిక్ కథా భవిష్యత్తు (కొత్త కథనం)",
    buttonSub: "వయస్సు & లింగ ఆధారిత అవతారం • 5 ఏళ్ల చిత్రకథా పుస్తకం • గ్రహ చిత్రాలు",
    packageCardTitle: "10. వ్యక్తిగత కామిక్ భవిష్యత్తు కథా పుస్తకం (కొత్త కథనం)",
    packageCardDesc: "మీ వయస్సు మరియు లింగానికి తగిన ప్రత్యేక అవతారంతో జాతకం, దశ మరియు రాబోయే 5 సంవత్సరాల ఆసక్తికర చిత్రకథ.",
    readComicBtn: "📖 కామిక్ పుస్తకం చదవండి",
    downloadComicPdfBtn: "⬇️ కామిక్ PDF డౌన్‌లోడ్",
    zipCheckTitle: "10. వ్యక్తిగత కామిక్ కథా పుస్తకం (PDF)",
    zipCheckDesc: "వయస్సు-లింగ ఆధారిత అవతారం & గ్రహ చిత్రాలతో 5-అధ్యాయాల చిత్రకథ",
    modalHeaderSub: "మీ జన్మ కుండలి ఆసక్తికర చిత్రకథ",
    flipBookTab: "పేజీలు తిప్పండి",
    comicPagesTab: "పూర్తి పేజీలు",
    playDirectorBtn: "▶ కథా నాటకం ప్రారంభించండి",
    pauseDirectorBtn: "⏸ ఆపండి",
    aiPolishBtn: "✨ AI సంభాషణ మెరుగు",
    aiPolishingText: "✨ చిత్రకథ సిద్ధమవుతోంది...",
    aiPolishedBadge: "✨ AI ప్రత్యేక సంభాషణ",
    prevBtn: "← వెనుకకు",
    nextBtn: "తదుపరి →",
    closeBtn: "మూసివేయండి",
    focusPrompt: "రాబోయే 5 సంవత్సరాలలో మీరు ఏ జీవిత విభాగంపై ఎక్కువ దృష్టి పెట్టాలనుకుంటున్నారు?",
    focusChoices: {
      career: { label: "ఉద్యోగం & ధన వృద్ధి", icon: "💼" },
      family: { label: "కుటుంబం & సౌఖ్యం", icon: "🏡" },
      spiritual: { label: "మనశ్శాంతి & పరిహారం", icon: "🧘" },
    },
    panditSpeaker: "శ్రీరామ్ పండిత్",
    coverTagline: "॥ బగ్గోణ పంచాంగ ప్రత్యేక చిత్రకథా సంచిక ॥",
    avatarBadgePrefix: "మీ ప్రత్యేక అవతారం",
    actTitles: [
      "అధ్యాయం 1: జన్మ నక్షత్ర ఉదయం & మీ కథ",
      "అధ్యాయం 2: ప్రస్తుత దశా-భుక్తి నిర్దేశకుడు",
      "అధ్యాయం 3: రాబోయే 5 సంవత్సరాల భాగ్య ప్రయాణం",
      "అధ్యాయం 4: కర్మ పరీక్ష & మలుపు సమయం",
      "అధ్యాయం 5: దివ్య రక్షణ కవచం & శుభ ఆశీర్వాదం",
    ],
    diagramTitles: {
      rashiChart: "జన్మ కుండలి గ్రహ చక్రం",
      dashaCompass: "ప్రస్తుత దశ & తత్వ సమతుల్యం",
      fiveYearWave: "రాబోయే 5 ఏళ్ల భాగ్య రేఖాచిత్రం",
      doshaShield: "దోష పరిశీలన & శక్తి కవచం",
      powerSeal: "వ్యక్తిగత శుభ శక్తి ముద్ర",
    },
    diagramLabels: {
      lagna: "లగ్నం",
      moon: "చంద్ర",
      mahadasha: "మహాదశ",
      bhukti: "భుక్తి",
      until: "వరకు",
      score: "శుభ అంకె",
      cleanShield: "బలమైన దోష రహిత రక్షణ",
      yogiPlanet: "యోగి గ్రహం",
      powerColor: "శుభ రంగు",
      direction: "శుభ దిక్కు",
      powerDay: "శుభ వారం",
      mantra: "దైనిక మంత్రం",
      retrogradeTag: "వక్ర",
    },
    ageStageTitles: {
      infant: "బాల్య రక్షణ దశ",
      early_child: "బాల్య వికాస దశ",
      tween: "విద్యా & ప్రతిభా దశ",
      adolescent: "కిశోర లక్ష్య దశ",
      young_adult: "యువ సాధనా దశ",
      late_20s: "ఉద్యోగ విస్తరణ & మలుపు దశ",
      early_30s: "గృహస్థ స్థిరత్వం & కుటుంబ బలం",
      late_30s: "నాయకత్వం & కీర్తి శిఖరం",
      midlife: "పరిపక్వ విజయం & మార్గదర్శనం",
      senior: "జ్ఞానం & ఆనందమయ దశ",
    },
    ageFocusGoals: {
      infant: { male: "ఆరోగ్య రక్షణ, మాతృ ప్రేమ మరియు శుభ సంస్కారాలు", female: "ఆరోగ్య రక్షణ, సుఖ నిద్ర మరియు శుభ సంస్కారాలు" },
      early_child: { male: "కుతూహలం, మాట స్పష్టత మరియు ఆనంద విద్యాభ్యాసం", female: "సృజనాత్మకత, మాట స్పష్టత మరియు ఆనంద అభ్యాసం" },
      tween: { male: "చదువు పునాది, క్రీడా శక్తి మరియు ఏకాగ్రత", female: "చదువు పునాది, కళా ప్రతిభ మరియు ఏకాగ్రత" },
      adolescent: { male: "పరీక్షా విజయం, మంచి స్నేహం మరియు స్పష్టమైన లక్ష్యం", female: "పరీక్షా విజయం, ఆత్మవిశ్వాసం మరియు ప్రతిభా వృద్ధి" },
      young_adult: { male: "కొత్త కెరీర్ ఆరంభం, స్వావలంబన మరియు ధైర్యం", female: "ఉన్నత కెరీర్ ఆరంభం, స్వావలంబన మరియు గౌరవం" },
      late_20s: { male: "ఉద్యోగ పురోగతి, ఆర్థిక బలం మరియు మంచి నిర్ణయాలు", female: "ఉద్యోగ వృద్ధి, ఆర్థిక స్థిరత్వం మరియు సౌభాగ్యం" },
      early_30s: { male: "కుటుంబ సమతుల్యం, గృహ సౌఖ్యం మరియు వృత్తి వృద్ధి", female: "గృహ సౌఖ్యం, వృత్తి విజయం మరియు అంతర్గత బలం" },
      late_30s: { male: "నాయకత్వ స్థానం, స్థిరాస్తి మరియు ప్రతిష్ఠ", female: "నాయకత్వ శక్తి, ఐశ్వర్యం మరియు కీర్తి" },
      midlife: { male: "సంపద రక్షణ, ఆరోగ్య శ్రద్ధ మరియు మార్గదర్శనం", female: "కుటుంబ శాంతి, ఆరోగ్య శ్రద్ధ మరియు గౌరవం" },
      senior: { male: "ఆరోగ్య ప్రశాంతత, ఆధ్యాత్మిక ఆనందం మరియు కుటుంబ ప్రేమ", female: "ఆరోగ్య ప్రశాంతత, భక్తి ఆనందం మరియు కుటుంబ ఆప్యాయత" },
    },
    traceryHooks: {
      openers: [
        "నక్షత్ర మండలంలో ఈ రోజు మీ జీవితపు అద్భుత కథ ప్రారంభమవుతోంది!",
        "ప్రాచీన పంచాంగ గ్రంథం మీ జాతకంలోని ప్రత్యేక రహస్యాన్ని తెరుస్తోంది!",
        "శ్రీ క్షేత్ర గోకర్ణ ప్రభాతంలో శ్రీరామ్ పండిత్ మీ గ్రహ కథను వివరిస్తున్నారు!",
      ],
      transitions: [
        "ఇప్పుడు కాలచక్రం తదుపరి కీలక అధ్యాయానికి మారుతోంది — గమనించండి!",
        "రాబోయే 5 సంవత్సరాలు మీ జీవితంలో కొత్త వెలుగును నింపుతున్నాయి!",
        "ఇక్కడి నుండి మీ భవిష్యత్తు కథ మరింత ఆసక్తికరమైన మలుపు తిరుగుతుంది!",
      ],
      climaxes: [
        "సవాళ్లు ఆగడానికి కాదు — సరైన సమయాన్ని గుర్తించడానికి వస్తాయి!",
        "సహనం మరియు శుభ మార్గదర్శకత్వం కష్ట కాలాన్ని బంగారు అవకాశంగా మారుస్తాయి!",
      ],
      blessings: [
        "ఆత్మవిశ్వాసంతో ముందుకు సాగండి — మీ జాతకంలో శుభ కాంతి ఉంది!",
        "శ్రీ గోకర్ణ మహాబలేశ్వరుని అనుగ్రహం ఎల్లప్పుడూ మీతో ఉండాలి!",
      ],
    },
    finaleNote: "మీ జన్మ వివరాలతో ప్రత్యేకంగా రూపొందించిన బగ్గోణ పంచాంగ చిత్రకథ.",
  },
  ta: {
    buttonTitle: "காமிக் கதை எதிர்காலம் (புதிய விவரிப்பு)",
    buttonSub: "வயது & பாலின அவதாரம் • 5 ஆண்டு சித்திரக் கதை • கிரக வரைபடங்கள்",
    packageCardTitle: "10. தனிப்பட்ட காமிக் எதிர்காலக் கதைப் புத்தகம் (புதிய விவரிப்பு)",
    packageCardDesc: "உங்கள் வயது மற்றும் பாலினத்திற்கு ஏற்ப தனித்துவ அவதாரத்துடன் ஜாதகம், தசை மற்றும் அடுத்த 5 ஆண்டுகளுக்கான சுவாரசிய சித்திரக் கதை.",
    readComicBtn: "📖 காமிக் புத்தகம் படிக்க",
    downloadComicPdfBtn: "⬇️ காமிக் PDF பதிவிறக்கம்",
    zipCheckTitle: "10. தனிப்பட்ட காமிக் கதைப் புத்தகம் (PDF)",
    zipCheckDesc: "வயது-பாலின அவதாரம் மற்றும் கிரக வரைபடங்களுடன் 5-அத்தியாய சித்திரக் கதை",
    modalHeaderSub: "உங்கள் ஜாதகத்தின் சுவாரசிய சித்திரக் கதை",
    flipBookTab: "பக்கம் திருப்பு",
    comicPagesTab: "முழுப் பக்கங்கள்",
    playDirectorBtn: "▶ கதை நாடகம் இயக்கு",
    pauseDirectorBtn: "⏸ நிறுத்து",
    aiPolishBtn: "✨ AI உரையாடல் மெருகேற்று",
    aiPolishingText: "✨ சித்திரக் கதை உருவாகிறது...",
    aiPolishedBadge: "✨ AI சிறப்பு உரையாடல்",
    prevBtn: "← முந்தைய",
    nextBtn: "அடுத்தது →",
    closeBtn: "மூடு",
    focusPrompt: "அடுத்த 5 ஆண்டுகளில் எந்த வாழ்க்கைப் பகுதியை நெருக்கமாகக் காண விரும்புகிறீர்கள்?",
    focusChoices: {
      career: { label: "தொழில் & செல்வ வளர்ச்சி", icon: "💼" },
      family: { label: "குடும்பம் & நல்லிணக்கம்", icon: "🏡" },
      spiritual: { label: "மன அமைதி & பரிகாரம்", icon: "🧘" },
    },
    panditSpeaker: "ஸ்ரீராம் பண்டிட்",
    coverTagline: "॥ பக்கோண பஞ்சாங்க சிறப்பு சித்திரக் கதை பதிப்பு ॥",
    avatarBadgePrefix: "உங்கள் தனி அவதாரம்",
    actTitles: [
      "அத்தியாயம் 1: ஜென்ம நட்சத்திர உதயம் & உங்கள் கதை",
      "அத்தியாயம் 2: தற்போதைய தசா-புக்தி இயக்குநர்",
      "அத்தியாயம் 3: அடுத்த 5 ஆண்டுகளின் விதிப் பயணம்",
      "அத்தியாயம் 4: கர்ம சவால் & திருப்புமுனை",
      "அத்தியாயம் 5: தெய்வீக கவசம் & மங்கள ஆசி",
    ],
    diagramTitles: {
      rashiChart: "ஜென்ம குண்டலி கிரக சக்கரம்",
      dashaCompass: "தற்போதைய தசை & தத்துவ சமநிலை",
      fiveYearWave: "அடுத்த 5 ஆண்டு வளர்ச்சி வரைபடம்",
      doshaShield: "தோஷ ஆய்வு & பாதுகாப்பு கவசம்",
      powerSeal: "தனிப்பட்ட சுப சக்தி முத்திரை",
    },
    diagramLabels: {
      lagna: "லக்னம்",
      moon: "சந்திரன்",
      mahadasha: "மகாதசை",
      bhukti: "புக்தி",
      until: "வரை",
      score: "சுப மதிப்பெண்",
      cleanShield: "வலுவான தோஷமற்ற பாதுகாப்பு",
      yogiPlanet: "யோகி கிரகம்",
      powerColor: "சுப நிறம்",
      direction: "சுப திசை",
      powerDay: "சுப கிழமை",
      mantra: "தினசரி மந்திரம்",
      retrogradeTag: "வக்ர",
    },
    ageStageTitles: {
      infant: "குழந்தை பாதுகாப்பு நிலை",
      early_child: "இளம் வளர்ச்சி நிலை",
      tween: "கல்வி & திறமை நிலை",
      adolescent: "இளமை இலக்கு நிலை",
      young_adult: "இளையோர் சாதனைப் பருவம்",
      late_20s: "தொழில் விரிவாக்கம் & திருப்பம்",
      early_30s: "குடும்ப உறுதி & வளர்ச்சி",
      late_30s: "தலைமை & புகழ் சிகரம்",
      midlife: "முதிர்ந்த வெற்றி & வழிகாட்டல்",
      senior: "ஞானம் & அமைதிப் பருவம்",
    },
    ageFocusGoals: {
      infant: { male: "உடல்நலப் பாதுகாப்பு, தாயன்பு மற்றும் நல்ல பண்புகள்", female: "உடல்நலப் பாதுகாப்பு, சுக உறக்கம் மற்றும் நல்ல பண்புகள்" },
      early_child: { male: "ஆர்வம், பேச்சு வளர்ச்சி மற்றும் மகிழ்ச்சியான கற்றல்", female: "படைப்பாற்றல், பேச்சு வளர்ச்சி மற்றும் மகிழ்ச்சியான கற்றல்" },
      tween: { male: "கல்வி அடித்தளம், விளையாட்டு ஆற்றல் மற்றும் கவனம்", female: "கல்வி அடித்தளம், கலைத் திறன் மற்றும் கவனம்" },
      adolescent: { male: "தேர்வு வெற்றி, நல்ல நட்பு மற்றும் தெளிவான இலக்கு", female: "தேர்வு வெற்றி, தன்னம்பிக்கை மற்றும் திறமை வளர்ச்சி" },
      young_adult: { male: "தொழில் தொடக்கம், சுயசார்பு மற்றும் துணிவு", female: "உயர் தொழில் தொடக்கம், சுயசார்பு மற்றும் மதிப்பு" },
      late_20s: { male: "பணி உயர்வு, பொருளாதார வலிமை மற்றும் நல்ல முடிவுகள்", female: "தொழில் உயர்வு, நிதி நிலைத்தன்மை மற்றும் சமநிலை" },
      early_30s: { male: "குடும்ப சமநிலை, இல்லற சுகம் மற்றும் தொழில் வளர்ச்சி", female: "இல்லற மகிழ்ச்சி, பணி வளர்ச்சி மற்றும் மன வலிமை" },
      late_30s: { male: "தலைமைப் பதவி, நிலையான சொத்து மற்றும் கௌரவம்", female: "தலைமைத் திறன், வளம் மற்றும் நிலையான புகழ்" },
      midlife: { male: "செல்வப் பாதுகாப்பு, உடல்நல கவனம் மற்றும் வழிகாட்டல்", female: "குடும்ப அமைதி, உடல்நல கவனம் மற்றும் மதிப்பு" },
      senior: { male: "அமைதியான ஆரோக்கியம், ஆன்மீக மகிழ்ச்சி மற்றும் குடும்ப அன்பு", female: "அமைதியான ஆரோக்கியம், பக்தி மகிழ்ச்சி மற்றும் குடும்ப பாசம்" },
    },
    traceryHooks: {
      openers: [
        "வான நட்சத்திர மண்டலத்தில் இன்று உங்கள் தனிப்பட்ட வாழ்க்கைக் கதை தொடங்குகிறது!",
        "பழமையான பஞ்சாங்க ஏடு உங்கள் ஜாதகத்தின் சுவாரசிய ரகசியத்தைத் திறக்கிறது!",
        "ஸ்ரீ க்ஷேத்திர கோகர்ணா விடியலில் ஸ்ரீராம் பண்டிட் உங்கள் கிரகக் கதையைச் சொல்கிறார்!",
      ],
      transitions: [
        "இப்போது காலச் சக்கரம் அடுத்த முக்கிய கட்டத்திற்குச் சுழல்கிறது — கவனியுங்கள்!",
        "அடுத்த 5 ஆண்டுகள் உங்கள் வாழ்வில் புதிய ஒளியையும் திருப்பத்தையும் கொண்டு வருகின்றன!",
        "இங்கிருந்து உங்கள் எதிர்காலக் கதை விறுவிறுப்பான வேகம் எடுக்கிறது!",
      ],
      climaxes: [
        "சவால்கள் தடுப்பதற்கு அல்ல — சரியான நேரத்தை உணர்த்துவதற்கே வருகின்றன!",
        "பொறுமையும் சரியான வழிகாட்டுதலும் கடின நேரத்தைத் தங்க வாய்ப்பாக மாற்றும்!",
      ],
      blessings: [
        "நம்பிக்கையுடன் முன் செல்லுங்கள் — உங்கள் ஜாதகத்தில் ஒளிமயமான ஆசி உள்ளது!",
        "ஸ்ரீ கோகர்ண மகாபலேஸ்வரர் அருள் எப்போதும் உங்களுடன் இருக்கட்டும்!",
      ],
    },
    finaleNote: "உங்கள் பிறப்பு விவரங்களிலிருந்து பிரத்யேகமாக உருவாக்கப்பட்ட பக்கோண பஞ்சாங்க சித்திரக் கதை.",
  },
  ml: {
    buttonTitle: "കോമിക് കഥാ ഭാവി (പുതിയ വിവരണം)",
    buttonSub: "പ്രായവും ലിംഗവും അനുസരിച്ച അവതാർ • 5 വർഷത്തെ ചിത്രകഥ • ഗ്രഹ ചാർട്ടുകൾ",
    packageCardTitle: "10. വ്യക്തിഗത കോമിക് ഭാവി കഥാ പുസ്തകം (പുതിയ വിവരണം)",
    packageCardDesc: "നിങ്ങളുടെ പ്രായത്തിനും ലിംഗത്തിനും ഇണങ്ങുന്ന പ്രത്യേക അവതാറോടെ ജാതകം, ദശ, അടുത്ത 5 വർഷത്തെ ആകർഷക ചിത്രകഥ.",
    readComicBtn: "📖 കോമിക് പുസ്തകം വായിക്കുക",
    downloadComicPdfBtn: "⬇️ കോമിക് PDF ഡൗൺലോഡ്",
    zipCheckTitle: "10. വ്യക്തിഗത കോമിക് കഥാ പുസ്തകം (PDF)",
    zipCheckDesc: "പ്രായ-ലിംഗ അവതാറും ഗ്രഹ ചിത്രങ്ങളുമുള്ള 5-അധ്യായ ചിത്രകഥാ പുസ്തകം",
    modalHeaderSub: "നിങ്ങളുടെ ജന്മകുണ്ഡലിയുടെ ആകർഷക ചിത്രകഥ",
    flipBookTab: "പേജ് മറിക്കുക",
    comicPagesTab: "മുഴുവൻ പേജുകൾ",
    playDirectorBtn: "▶ കഥാ നാടകം തുടങ്ങുക",
    pauseDirectorBtn: "⏸ നിർത്തുക",
    aiPolishBtn: "✨ AI സംഭാഷണം മെച്ചപ്പെടുത്തുക",
    aiPolishingText: "✨ ചിത്രകഥ തയ്യാറാകുന്നു...",
    aiPolishedBadge: "✨ AI പ്രത്യേക സംഭാഷണം",
    prevBtn: "← മുൻപത്തേത്",
    nextBtn: "അടുത്തത് →",
    closeBtn: "അടയ്ക്കുക",
    focusPrompt: "അടുത്ത 5 വർഷത്തിൽ ഏത് ജീവിത മേഖലയാണ് കൂടുതൽ അടുത്ത് കാണേണ്ടത്?",
    focusChoices: {
      career: { label: "തൊഴിലും സാമ്പത്തിക വളർച്ചയും", icon: "💼" },
      family: { label: "കുടുംബവും സന്തോഷവും", icon: "🏡" },
      spiritual: { label: "മനസ്സമാധാനവും പരിഹാരവും", icon: "🧘" },
    },
    panditSpeaker: "ശ്രീറാം പണ്ഡിറ്റ്",
    coverTagline: "॥ ബഗ്ഗോണ പഞ്ചാംഗ പ്രത്യേക ചിത്രകഥാ പതിപ്പ് ॥",
    avatarBadgePrefix: "നിങ്ങളുടെ പ്രത്യേക അവതാർ",
    actTitles: [
      "അധ്യായം 1: ജന്മനക്ഷത്ര ഉദയവും നിങ്ങളുടെ കഥയും",
      "അധ്യായം 2: ഇപ്പോഴത്തെ ദശാ-ഭുക്തി സംവിധായകൻ",
      "അധ്യായം 3: അടുത്ത 5 വർഷത്തെ ഭാഗ്യയാത്ര",
      "അധ്യായം 4: കർമ്മപരീക്ഷയും വഴിത്തിരിവും",
      "അധ്യായം 5: ദൈവിക രക്ഷാകവചവും ശുഭാശീർവാദവും",
    ],
    diagramTitles: {
      rashiChart: "ജന്മകുണ്ഡലി ഗ്രഹചക്രം",
      dashaCompass: "സജീവ ദശയും തത്വ സന്തുലിതാവസ്ഥയും",
      fiveYearWave: "അടുത്ത 5 വർഷത്തെ ഭാഗ്യ ഗ്രാഫ്",
      doshaShield: "ദോഷ പരിശോധനയും ശക്തി കവചവും",
      powerSeal: "വ്യക്തിഗത ശുഭ ശക്തി മുദ്ര",
    },
    diagramLabels: {
      lagna: "ലഗ്നം",
      moon: "ചന്ദ്രൻ",
      mahadasha: "മഹാദശ",
      bhukti: "ഭുക്തി",
      until: "വരെ",
      score: "ശുഭ സ്കോർ",
      cleanShield: "ശക്തമായ ദോഷരഹിത സംരക്ഷണം",
      yogiPlanet: "യോഗി ഗ്രഹം",
      powerColor: "ശുഭ നിറം",
      direction: "ശുഭ ദിശ",
      powerDay: "ശുഭ ദിനം",
      mantra: "നിത്യ മന്ത്രം",
      retrogradeTag: "വക്ര",
    },
    ageStageTitles: {
      infant: "ബാല്യ സംരക്ഷണ ഘട്ടം",
      early_child: "ബാല്യ വികാസ ഘട്ടം",
      tween: "വിദ്യാഭ്യാസ-പ്രതിഭാ ഘട്ടം",
      adolescent: "കൗമാര ലക്ഷ്യ ഘട്ടം",
      young_adult: "യുവ സാധനാ കാലം",
      late_20s: "തൊഴിൽ വളർച്ചയും വഴിത്തിരിവും",
      early_30s: "കുടുംബ സ്ഥിരതയും വളർച്ചയും",
      late_30s: "നേതൃത്വവും കീർത്തി ശിഖരവും",
      midlife: "പക്വമായ വിജയവും മാർഗ്ഗനിർദ്ദേശവും",
      senior: "ജ്ഞാനവും സമാധാന കാലവും",
    },
    ageFocusGoals: {
      infant: { male: "ആരോഗ്യ സംരക്ഷണം, മാതൃസ്നേഹം, ശുഭ സംസ്കാരങ്ങൾ", female: "ആരോഗ്യ സംരക്ഷണം, സുഖനിദ്ര, ശുഭ സംസ്കാരങ്ങൾ" },
      early_child: { male: "കൗതുകം, സംസാര വികാസം, സന്തോഷകരമായ പഠനം", female: "സർഗ്ഗശക്തി, സംസാര വികാസം, സന്തോഷകരമായ പഠനം" },
      tween: { male: "പഠന അടിത്തറ, കായിക ഉന്മേഷം, ഏകാഗ്രത", female: "പഠന അടിത്തറ, കലാപ്രതിഭ, ഏകാഗ്രത" },
      adolescent: { male: "പരീക്ഷാ വിജയം, നല്ല സൗഹൃദം, വ്യക്തമായ ലക്ഷ്യം", female: "പരീക്ഷാ വിജയം, ആത്മവിശ്വാസം, പ്രതിഭാ വളർച്ച" },
      young_adult: { male: "തൊഴിൽ തുടക്കം, സ്വയംപര്യാപ്തത, ധൈര്യം", female: "മികച്ച തൊഴിൽ തുടക്കം, സ്വയംപര്യാപ്തത, ആദരവ്" },
      late_20s: { male: "തൊഴിൽ പുരോഗതി, സാമ്പത്തിക ബലം, ശരിയായ തീരുമാനങ്ങൾ", female: "തൊഴിൽ ഉയർച്ച, സാമ്പത്തിക ഭദ്രത, സന്തുലിതാവസ്ഥ" },
      early_30s: { male: "കുടുംബ സന്തുലിതാവസ്ഥ, ഗൃഹസുഖം, കരിയർ വളർച്ച", female: "ഗൃഹസൗഖ്യം, തൊഴിൽ വിജയം, ആത്മബലം" },
      late_30s: { male: "നേതൃത്വ പദവി, സ്ഥിര സമ്പത്ത്, ബഹുമാനം", female: "നേതൃത്വ ശക്തി, സമൃദ്ധി, സ്ഥിര കീർത്തി" },
      midlife: { male: "സമ്പത്ത് സംരക്ഷണം, ആരോഗ്യ ശ്രദ്ധ, മാർഗ്ഗനിർദ്ദേശം", female: "കുടുംബ ശാന്തി, ആരോഗ്യ ശ്രദ്ധ, ആദരവ്" },
      senior: { male: "ശാന്തമായ ആരോഗ്യം, ആത്മീയ ആനന്ദം, കുടുംബ സ്നേഹം", female: "ശാന്തമായ ആരോഗ്യം, ഭക്തി സന്തോഷം, കുടുംബ വാത്സല്യം" },
    },
    traceryHooks: {
      openers: [
        "നക്ഷത്രമണ്ഡലത്തിൽ ഇന്ന് നിങ്ങളുടെ സ്വന്തം ജീവിതകഥ വിടരുകയാണ്!",
        "പുരാതന പഞ്ചാംഗ ഗ്രന്ഥം നിങ്ങളുടെ ജാതകത്തിലെ അത്ഭുത രഹസ്യം തുറക്കുന്നു!",
        "ശ്രീക്ഷേത്ര ഗോകർണ്ണ പ്രഭാതത്തിൽ ശ്രീറാം പണ്ഡിറ്റ് നിങ്ങളുടെ ഗ്രഹകഥ പറയുന്നു!",
      ],
      transitions: [
        "ഇപ്പോൾ കാലചക്രം അടുത്ത പ്രധാന അധ്യായത്തിലേക്ക് തിരിയുന്നു — ശ്രദ്ധിക്കൂ!",
        "അടുത്ത 5 വർഷം നിങ്ങളുടെ ജീവിതത്തിൽ പുതിയ വെളിച്ചം കൊണ്ടുവരുന്നു!",
        "ഇവിടെ നിന്ന് നിങ്ങളുടെ ഭാവി കഥ ആവേശകരമായ വഴിത്തിരിവിലെത്തുന്നു!",
      ],
      climaxes: [
        "വെല്ലുവിളികൾ തളർത്താനല്ല — ശരിയായ സമയം തിരിച്ചറിയാനാണ് വരുന്നത്!",
        "ക്ഷമയും ശരിയായ മാർഗ്ഗനിർദ്ദേശവും പ്രയാസകാലത്തെ സുവർണ്ണാവസരമാക്കും!",
      ],
      blessings: [
        "ആത്മവിശ്വാസത്തോടെ മുന്നോട്ടു നീങ്ങൂ — നിങ്ങളുടെ ജാതകത്തിൽ ശുഭ പ്രകാശമുണ്ട്!",
        "ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വരന്റെ അനുഗ്രഹം എപ്പോഴും കൂടെയുണ്ടാകട്ടെ!",
      ],
    },
    finaleNote: "നിങ്ങളുടെ ജന്മവിവരങ്ങളിൽ നിന്ന് പ്രത്യേകം തയ്യാറാക്കിയ ബഗ്ഗോണ പഞ്ചാംഗ ചിത്രകഥ.",
  },
};

export function getComicLocale(lang: ComicLanguage | string): ComicLocaleStrings {
  const code = String(lang || "kn").trim().slice(0, 2).toLowerCase() as SevenLang;
  return COMIC_LOCALE_7L[code] ?? COMIC_LOCALE_7L.kn;
}
