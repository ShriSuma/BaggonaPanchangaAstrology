/**
 * Baggona Panchanga — 3D Earth-to-Navagraha-to-Janma-Patrika Arrival Odyssey
 * Exclusively for the 20-minute live consultation link (/consultation/...).
 * Powered by Three.js (mrdoob/three.js, MIT License) via lazy dynamic import().
 *
 * 4-Act Continuous Cinematic Flow (~11.2 seconds):
 *   Act 1 (0.0–2.8s): 3D Earth rotates to the devotee's exact lat/lng birthplace, fires a golden
 *                     beacon pin with expanding rings, and zooms straight into their location.
 *   Act 2 (2.8–8.8s): Launches upward through the Navagraha cosmos flying gracefully past:
 *                     Surya (Sun) → Chandra (Moon) → Guru Graha (Jupiter) → Shani Graha (Saturn).
 *   Act 3 (8.8–11.2s): A curved 3D antique-gold Janma Patrika parchment carrying their REAL live
 *                     astrological details flies in, tumbles gracefully, uncurls completely flat,
 *                     and stops centered right in front of the viewer!
 *   Act 4 (11.2s+):   Holds softly floating with parallax tilt alongside "Enter Sanctuary ➔"
 *                     and "Replay Journey" buttons.
 */

import React, { useEffect, useRef, useState } from "react";
import type { ConsultationLanguage } from "./consultationTypes";
import {
  createCloudCanvas,
  createEarthCanvas,
  createGlowSpriteCanvas,
  createJupiterCanvas,
  createMoonCanvas,
  createSaturnCanvas,
  createSaturnRingCanvas,
  createSunCanvas,
  drawPatrikaOnCanvas,
  formatLatLngShort,
  latLngToSphereXYZ,
  resolvePlaceCoordinates,
  type PatrikaCanvasData
} from "./celestialTextures";

export interface SanctuaryPortal3DProps {
  isOpen: boolean;
  devoteeName: string;
  birthPlace?: string;
  lat?: number;
  lng?: number;
  dobFormatted?: string;
  tobFormatted?: string;
  lagna?: string;
  moonRashi?: string;
  nakshatra?: string;
  pada?: number;
  tithi?: string;
  paksha?: string;
  yoga?: string;
  vaara?: string;
  runningDasha?: string;
  language: ConsultationLanguage;
  autoCloseMs?: number;
  onEnter: () => void;
}

interface PortalLocale {
  brandHeader: string;
  sanctuarySub: string;
  patrikaTitle: string;
  enterBtn: string;
  skipBtn: string;
  replayBtn: string;
  lagnaLabel: string;
  rashiLabel: string;
  nakLabel: string;
  tithiLabel: string;
  yogaLabel: string;
  vaaraLabel: string;
  dashaLabel: string;
  footerBlessing: string;
  footerSeal: string;
  stageEarth: string;
  stageZoomPin: string;
  stageSun: string;
  stageMoon: string;
  stageGuru: string;
  stageShani: string;
  stagePaper: string;
  stageReady: string;
  labelSun: string;
  labelMoon: string;
  labelGuru: string;
  labelShani: string;
  dragHint: string;
}

const PORTAL_I18N: Record<ConsultationLanguage, PortalLocale> = {
  kn: {
    brandHeader: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥",
    sanctuarySub: "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ • ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
    patrikaTitle: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಜನ್ಮ ಪತ್ರಿಕೆ",
    enterBtn: "ಸನ್ನಿಧಿ ಪ್ರವೇಶಿಸಿ ➔",
    skipBtn: "ಬಿಟ್ಟು ಮುಂದೆ ಸಾಗಿ",
    replayBtn: "↻ ಮತ್ತೆ ನೋಡಿ",
    lagnaLabel: "ಲಗ್ನ",
    rashiLabel: "ಚಂದ್ರ ರಾಶಿ",
    nakLabel: "ನಕ್ಷತ್ರ",
    tithiLabel: "ತಿಥಿ / ಪಕ್ಷ",
    yogaLabel: "ಯೋಗ",
    vaaraLabel: "ವಾರ",
    dashaLabel: "ಪ್ರಸ್ತುತ ಮಹಾದಶಾ",
    footerBlessing: "✦ ೨೦-ನಿಮಿಷಗಳ ದೈವಿಕ ಲೈವ್ ಸಮಾಲೋಚನೆ ಸಿದ್ಧವಾಗಿದೆ ✦",
    footerSeal: "ಶ್ರೀ ಮಹಾಬಲೇಶ್ವರ ಕೃಪೆ • ಗೋಕರ್ಣ",
    stageEarth: "ಭೂಮಿಯಿಂದ ನಿಮ್ಮ ಜನ್ಮಸ್ಥಳವನ್ನು ಹುಡುಕುತ್ತಿದ್ದೇವೆ…",
    stageZoomPin: "ನಿಮ್ಮ ಜನ್ಮಸ್ಥಳದತ್ತ ಪವಿತ್ರ ಪಯಣ",
    stageSun: "ಸೂರ್ಯ ಗ್ರಹದ ದಿವ್ಯ ತೇಜಸ್ಸು ದರ್ಶನ…",
    stageMoon: "ಚಂದ್ರ ಗ್ರಹದ ಶೀತಲ ಬೆಳಕಿನಲ್ಲಿ ಪಯಣ…",
    stageGuru: "ಗುರು ಗ್ರಹ (ಬೃಹಸ್ಪತಿ) ಆಶೀರ್ವಾದ ಮಂಡಲ…",
    stageShani: "ಶನಿ ಗ್ರಹದ ಕರ್ಮ ವಲಯದ ಮೇಲೆ ವಿಹಾರ…",
    stagePaper: "ನಿಮ್ಮ ಜನ್ಮ ಪತ್ರಿಕೆ ಆಕಾಶದಿಂದ ಆಗಮಿಸುತ್ತಿದೆ…",
    stageReady: "ನಿಮ್ಮ ಜನ್ಮ ಪತ್ರಿಕೆ ಸಿದ್ಧವಾಗಿದೆ — ಪ್ರವೇಶಿಸಿ",
    labelSun: "☀ ಸೂರ್ಯ (Surya)",
    labelMoon: "☽ ಚಂದ್ರ (Chandra)",
    labelGuru: "♃ ಗುರು ಗ್ರಹ (Guru)",
    labelShani: "♄ ಶನಿ ಗ್ರಹ (Shani)",
    dragHint: "ಪತ್ರಿಕೆಯನ್ನು ಮೃದುವಾಗಿ ತಿರುಗಿಸಲು ಪರದೆಯ ಮೇಲೆ ಚಲಿಸಿ"
  },
  en: {
    brandHeader: "॥ Baggona Panchanga ॥",
    sanctuarySub: "Sri Kshetra Gokarna • Chief Priest Shreeram Pandit",
    patrikaTitle: "PERSONALIZED JANMA PATRIKA",
    enterBtn: "Enter Sanctuary ➔",
    skipBtn: "Skip",
    replayBtn: "↻ Replay Journey",
    lagnaLabel: "Lagna",
    rashiLabel: "Moon Rashi",
    nakLabel: "Nakshatra",
    tithiLabel: "Tithi / Paksha",
    yogaLabel: "Yoga",
    vaaraLabel: "Vaara",
    dashaLabel: "Current Dasha",
    footerBlessing: "✦ Your 20-Minute Live Sacred Sanctuary Is Ready ✦",
    footerSeal: "Sri Mahabaleshwar Grace • Gokarna",
    stageEarth: "Locating your birthplace on Earth…",
    stageZoomPin: "Zooming directly into your birth coordinates",
    stageSun: "Passing radiant Surya (The Sun)…",
    stageMoon: "Gliding alongside luminous Chandra (The Moon)…",
    stageGuru: "Soaring past Guru Graha (Jupiter)…",
    stageShani: "Sweeping over Shani Graha (Saturn) & its golden rings…",
    stagePaper: "Your Janma Patrika is flying in from the cosmos…",
    stageReady: "Your sacred birth scroll is ready before you",
    labelSun: "☀ Surya (Sun)",
    labelMoon: "☽ Chandra (Moon)",
    labelGuru: "♃ Guru Graha (Jupiter)",
    labelShani: "♄ Shani Graha (Saturn)",
    dragHint: "Move cursor or finger gently to tilt your Janma Patrika"
  },
  hi: {
    brandHeader: "॥ बग्गोण पंचांग ॥",
    sanctuarySub: "श्री क्षेत्र गोकर्ण • श्रीराम पंडित",
    patrikaTitle: "आपकी व्यक्तिगत जन्म पत्रिका",
    enterBtn: "सान्निध्य में प्रवेश करें ➔",
    skipBtn: "आगे बढ़ें",
    replayBtn: "↻ पुनः देखें",
    lagnaLabel: "लग्न",
    rashiLabel: "चंद्र राशि",
    nakLabel: "नक्षत्र",
    tithiLabel: "तिथि / पक्ष",
    yogaLabel: "योग",
    vaaraLabel: "वार",
    dashaLabel: "वर्तमान दशा",
    footerBlessing: "✦ आपका २०-मिनट का लाइव पावन परामर्श तैयार है ✦",
    footerSeal: "श्री महाबलेश्वर कृपा • गोकर्ण",
    stageEarth: "पृथ्वी पर आपके जन्मस्थान की खोज…",
    stageZoomPin: "आपके जन्मस्थान की ओर सीधा प्रवेश",
    stageSun: "सूर्य ग्रह के दिव्य तेज का दर्शन…",
    stageMoon: "चंद्र ग्रह की शीतल ज्योति के संग…",
    stageGuru: "गुरु ग्रह (बृहस्पति) के पावन मंडल से…",
    stageShani: "शनि ग्रह के स्वर्णिम वलयों के ऊपर…",
    stagePaper: "आपकी जन्म पत्रिका ब्रह्मांड से आ रही है…",
    stageReady: "आपकी पावन जन्म पत्रिका सामने तैयार है",
    labelSun: "☀ सूर्य (Surya)",
    labelMoon: "☽ चंद्र (Chandra)",
    labelGuru: "♃ गुरु ग्रह (Guru)",
    labelShani: "♄ शनि ग्रह (Shani)",
    dragHint: "पत्रिका का 3D रूप देखने हेतु हल्के से स्पर्श करें"
  },
  te: {
    brandHeader: "॥ బగ్గోణ పంచాంగం ॥",
    sanctuarySub: "శ్రీ క్షేత్ర గోకర్ణ • శ్రీరామ్ పండిత్",
    patrikaTitle: "మీ వ్యక్తిగత జన్మ పత్రిక",
    enterBtn: "సన్నిధిలోకి ప్రవేశించండి ➔",
    skipBtn: "దాటవేయి",
    replayBtn: "↻ మళ్ళీ చూడండి",
    lagnaLabel: "లగ్నం",
    rashiLabel: "చంద్ర రాశి",
    nakLabel: "నక్షత్రం",
    tithiLabel: "తిథి / పక్షం",
    yogaLabel: "యోగం",
    vaaraLabel: "వారం",
    dashaLabel: "ప్రస్తుత దశ",
    footerBlessing: "✦ మీ 20-నిమిషాల లైవ్ సన్నిధి సిద్ధంగా ఉంది ✦",
    footerSeal: "శ్రీ మహాబలేశ్వర కృప • గోకర్ణ",
    stageEarth: "భూమిపై మీ జన్మస్థలాన్ని గుర్తిస్తున్నాము…",
    stageZoomPin: "మీ జన్మస్థలం వైపు పవిత్ర ప్రయాణం",
    stageSun: "సూర్య గ్రహ దివ్య తేజస్సు దర్శనం…",
    stageMoon: "చంద్ర గ్రహ శీతల కాంతిలో ప్రయాణం…",
    stageGuru: "గురు గ్రహ (బృహస్పతి) ఆశీర్వాద మండలం…",
    stageShani: "శని గ్రహ స్వర్ణ వలయాల మీదుగా విహారం…",
    stagePaper: "మీ జన్మ పత్రిక ఆకాశం నుండి వస్తోంది…",
    stageReady: "మీ జన్మ పత్రిక సిద్ధంగా ఉంది",
    labelSun: "☀ సూర్యుడు (Surya)",
    labelMoon: "☽ చంద్రుడు (Chandra)",
    labelGuru: "♃ గురు గ్రహం (Guru)",
    labelShani: "♄ శని గ్రహం (Shani)",
    dragHint: "పత్రికను 3D లో చూడటానికి మెల్లగా కదపండి"
  },
  ta: {
    brandHeader: "॥ பக்கோண பஞ்சாங்கம் ॥",
    sanctuarySub: "ஸ்ரீ சேத்ர கோகர்ணா • ஸ்ரீராம் பண்டிட்",
    patrikaTitle: "உங்கள் தனிப்பட்ட ஜென்ம பத்திரிகை",
    enterBtn: "சந்நிதிக்குள் செல்லவும் ➔",
    skipBtn: "தவிர்க்கவும்",
    replayBtn: "↻ மீண்டும் காண்க",
    lagnaLabel: "லக்னம்",
    rashiLabel: "சந்திர ராசி",
    nakLabel: "நட்சத்திரம்",
    tithiLabel: "திதி / பக்ஷம்",
    yogaLabel: "யோகம்",
    vaaraLabel: "வாரம்",
    dashaLabel: "நடப்பு தசை",
    footerBlessing: "✦ உங்கள் 20-நிமிட நேரலை சந்நிதி தயார் ✦",
    footerSeal: "ஸ்ரீ மகாபலேஸ்வரர் அருள் • கோகர்ணா",
    stageEarth: "பூமியில் உங்கள் பிறந்த இடத்தைக் காண்கிறோம்…",
    stageZoomPin: "உங்கள் பிறந்த இடத்தை நோக்கி பயணம்",
    stageSun: "சூரிய கிரகத்தின் திవ్య ஒளி…",
    stageMoon: "சந்திர கிரகத்தின் குளிர்ந்த ஒளி…",
    stageGuru: "குரு கிரகம் (வியாழன்) மண்டலம்…",
    stageShani: "சனி கிரக வளையங்களுக்கு மேலே…",
    stagePaper: "உங்கள் ஜென்ம பத்திரிகை விண்ணிலிருந்து வருகிறது…",
    stageReady: "உங்கள் ஜென்ம பத்திரிகை உங்கள் முன் தயாராக உள்ளது",
    labelSun: "☀ சூரியன் (Surya)",
    labelMoon: "☽ சந்திரன் (Chandra)",
    labelGuru: "♃ குரு கிரகம் (Guru)",
    labelShani: "♄ சனி கிரகம் (Shani)",
    dragHint: "பத்திரிகையை சாய்த்துப் பார்க்க திரையை மெதுவாக நகர்த்தவும்"
  },
  ml: {
    brandHeader: "॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥",
    sanctuarySub: "ശ്രീ ക്ഷേത്ര ഗോകർണം • ശ്രീരാം പണ്ഡിറ്റ്",
    patrikaTitle: "നിങ്ങളുടെ ജന്മപത്രിക",
    enterBtn: "സന്നിധിയിൽ പ്രവേശിക്കുക ➔",
    skipBtn: "ഒഴിവാക്കുക",
    replayBtn: "↻ വീണ്ടും കാണുക",
    lagnaLabel: "ലഗ്നം",
    rashiLabel: "ചന്ദ്രരാശി",
    nakLabel: "നക്ഷത്രം",
    tithiLabel: "തിഥി / പക്ഷം",
    yogaLabel: "യോഗം",
    vaaraLabel: "വാരം",
    dashaLabel: "നിലവിലെ ദശ",
    footerBlessing: "✦ നിങ്ങളുടെ 20-മിനിറ്റ് ലൈവ് സന്നിധി തയ്യാർ ✦",
    footerSeal: "ശ്രീ മഹാബലേശ്വര കൃപ • ഗോകർണം",
    stageEarth: "ഭൂമിയിൽ നിങ്ങളുടെ ജന്മസ്ഥലം തേടുന്നു…",
    stageZoomPin: "നിങ്ങളുടെ ജന്മസ്ഥലത്തേക്കുള്ള യാത്ര",
    stageSun: "സൂര്യഗ്രഹത്തിന്റെ ദിവ്യപ്രകാശം…",
    stageMoon: "ചന്ദ്രഗ്രഹത്തിന്റെ ശീതളകാന്തി…",
    stageGuru: "ഗുരുഗ്രഹം (വ്യാഴം) മണ്ഡലം…",
    stageShani: "ശനിഗ്രഹത്തിന്റെ വളയങ്ങൾക്ക് മുകളിൽ…",
    stagePaper: "നിങ്ങളുടെ ജന്മപത്രിക ആകാശത്ത് നിന്ന് എത്തുന്നു…",
    stageReady: "നിങ്ങളുടെ ജന്മപത്രിക നിങ്ങളുടെ മുന്നിൽ തയ്യാർ",
    labelSun: "☀ സൂര്യൻ (Surya)",
    labelMoon: "☽ ചന്ദ്രൻ (Chandra)",
    labelGuru: "♃ ഗുരുഗ്രഹം (Guru)",
    labelShani: "♄ ശനിഗ്രഹം (Shani)",
    dragHint: "പത്രികയുടെ 3D ഭംഗി കാണാൻ സ്ക്രീൻ മൃദുവായി നീക്കുക"
  },
  mr: {
    brandHeader: "॥ बग्गोण पंचांग ॥",
    sanctuarySub: "श्री क्षेत्र गोकर्ण • श्रीराम पंडित",
    patrikaTitle: "तुमची वैयक्तिक जन्मपत्रिका",
    enterBtn: "सान्निध्यात प्रवेश करा ➔",
    skipBtn: "वगळा",
    replayBtn: "↻ पुन्हा पहा",
    lagnaLabel: "लग्न",
    rashiLabel: "चंद्र रास",
    nakLabel: "नक्षत्र",
    tithiLabel: "तिथी / पक्ष",
    yogaLabel: "योग",
    vaaraLabel: "वार",
    dashaLabel: "सध्याची दशा",
    footerBlessing: "✦ तुमचे २०-मिनिटांचे लाइव्ह सान्निध्य तयार आहे ✦",
    footerSeal: "श्री महाबलेश्वर कृपा • गोकर्ण",
    stageEarth: "पृथ्वीवर तुमचे जन्मस्थान शोधत आहोत…",
    stageZoomPin: "तुमच्या जन्मस्थानाकडे थेट प्रवास",
    stageSun: "सूर्य ग्रहाच्या दिव्य तेजाचे दर्शन…",
    stageMoon: "चंद्र ग्रहाच्या शीतल प्रकाशासोबत…",
    stageGuru: "गुरु ग्रह (बृहस्पती) मंडळातून…",
    stageShani: "शनि ग्रहाच्या सुवर्ण कड्यांवरून…",
    stagePaper: "तुमची जन्मपत्रिका आकाशातून येत आहे…",
    stageReady: "तुमची पावन जन्मपत्रिका तुमच्यासमोर सज्ज आहे",
    labelSun: "☀ सूर्य (Surya)",
    labelMoon: "☽ चंद्र (Chandra)",
    labelGuru: "♃ गुरु ग्रह (Guru)",
    labelShani: "♄ शनि ग्रह (Shani)",
    dragHint: "पत्रिकेचा 3D कोन पाहण्यासाठी हळूच हलवा"
  }
};

export function canRenderWebGLPortal(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return false;
    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    if (/jsdom/i.test(ua)) return false;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

const DURATION_SEC = 11.2;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export const SanctuaryPortal3D: React.FC<SanctuaryPortal3DProps> = ({
  isOpen,
  devoteeName,
  birthPlace,
  lat,
  lng,
  dobFormatted,
  tobFormatted,
  lagna,
  moonRashi,
  nakshatra,
  pada,
  tithi,
  paksha,
  yoga,
  vaara,
  runningDasha,
  language,
  autoCloseMs = 0,
  onEnter
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const beaconLabelRef = useRef<HTMLDivElement | null>(null);
  const sunLabelRef = useRef<HTMLDivElement | null>(null);
  const moonLabelRef = useRef<HTMLDivElement | null>(null);
  const guruLabelRef = useRef<HTMLDivElement | null>(null);
  const shaniLabelRef = useRef<HTMLDivElement | null>(null);
  const stageCaptionRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [isLeaving, setIsLeaving] = useState<boolean>(false);
  const [arrived, setArrived] = useState<boolean>(false);
  const [replayCount, setReplayCount] = useState<number>(0);

  const enteredRef = useRef<boolean>(false);
  const onEnterRef = useRef(onEnter);
  const exitTimerRef = useRef<number | null>(null);
  onEnterRef.current = onEnter;

  const locale = PORTAL_I18N[language] || PORTAL_I18N.en;
  const coords = resolvePlaceCoordinates(lat, lng, birthPlace);
  const displayPlace = birthPlace?.trim() || "Sri Kshetra Gokarna";
  const birthMeta = [dobFormatted, tobFormatted, displayPlace].filter(Boolean).join(" • ");
  const nakValue = nakshatra ? `${nakshatra}${pada ? ` (${pada})` : ""}` : "—";
  const tithiValue = [tithi, paksha].filter(Boolean).join(" • ") || "—";

  const patrikaData: PatrikaCanvasData = {
    brandHeader: locale.brandHeader,
    sanctuarySub: locale.sanctuarySub,
    patrikaTitle: locale.patrikaTitle,
    devoteeName: devoteeName || "Devotee",
    birthMeta: birthMeta || displayPlace,
    lagnaLabel: locale.lagnaLabel,
    lagnaValue: lagna || "—",
    rashiLabel: locale.rashiLabel,
    rashiValue: moonRashi || "—",
    nakshatraLabel: locale.nakLabel,
    nakshatraValue: nakValue,
    tithiLabel: locale.tithiLabel,
    tithiValue,
    yogaLabel: locale.yogaLabel,
    yogaValue: yoga || "—",
    vaaraLabel: locale.vaaraLabel,
    vaaraValue: vaara || "—",
    dashaLabel: locale.dashaLabel,
    dashaValue: runningDasha || "—",
    footerBlessing: locale.footerBlessing,
    footerSeal: locale.footerSeal
  };

  const triggerExit = () => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    setIsLeaving(true);
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      onEnterRef.current();
    }, 360);
  };

  const handleReplay = () => {
    setArrived(false);
    setReplayCount((c) => c + 1);
  };

  useEffect(() => {
    if (!isOpen) {
      enteredRef.current = false;
      setIsLeaving(false);
      setArrived(false);
      setWebglReady(false);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const autoTimer =
      autoCloseMs > 0
        ? window.setTimeout(() => {
            triggerExit();
          }, autoCloseMs)
        : undefined;

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (autoTimer !== undefined) window.clearTimeout(autoTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [isOpen, autoCloseMs]);

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;
    if (!canRenderWebGLPortal()) {
      setWebglFailed(true);
      setArrived(true);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    const cleanupFns: Array<() => void> = [];

    const mountOdyssey = async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !containerRef.current) return;

        const host = containerRef.current;
        const width = Math.max(host.clientWidth, window.innerWidth, 320);
        const height = Math.max(host.clientHeight, window.innerHeight, 320);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x10172b, 0.0095);

        const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 220);
        camera.position.set(0, 0.55, 10.6);

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const disposableGeos: Array<{ dispose: () => void }> = [];
        const disposableMats: Array<{ dispose: () => void }> = [];
        const disposableTex: Array<{ dispose: () => void }> = [];
        const trackGeo = <T extends { dispose: () => void }>(g: T): T => {
          disposableGeos.push(g);
          return g;
        };
        const trackMat = <T extends { dispose: () => void }>(m: T): T => {
          disposableMats.push(m);
          return m;
        };
        const trackTex = <T extends { dispose: () => void }>(t: T): T => {
          disposableTex.push(t);
          return t;
        };

        // Cinematic Lighting: Cosmic Rim + Warm Golden Solar Key
        scene.add(new THREE.HemisphereLight(0xfff4d6, 0x263560, 1.15));
        const sunKey = new THREE.DirectionalLight(0xffe092, 2.3);
        sunKey.position.set(6, 5, 10);
        scene.add(sunKey);
        const warmPaperLight = new THREE.PointLight(0xffebb0, 2.8, 35);
        warmPaperLight.position.set(2, 2.2, -59);
        scene.add(warmPaperLight);

        // Twinkling Multi-Color Starfield lining the cosmic corridor
        const starCount = 720;
        const starPos = new Float32Array(starCount * 3);
        const starCol = new Float32Array(starCount * 3);
        const starPalette = [
          new THREE.Color(0xfff7e2),
          new THREE.Color(0xffd77b),
          new THREE.Color(0xbcd8ff),
          new THREE.Color(0xfce6b8)
        ];
        for (let i = 0; i < starCount; i += 1) {
          const r = 6 + Math.random() * 44;
          const a = Math.random() * Math.PI * 2;
          starPos[i * 3] = Math.cos(a) * r;
          starPos[i * 3 + 1] = Math.sin(a) * r * 0.72;
          starPos[i * 3 + 2] = 16 - Math.random() * 115;
          const c = starPalette[i % starPalette.length]!;
          starCol[i * 3] = c.r;
          starCol[i * 3 + 1] = c.g;
          starCol[i * 3 + 2] = c.b;
        }
        const starGeo = trackGeo(new THREE.BufferGeometry());
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
        starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
        const starMat = trackMat(
          new THREE.PointsMaterial({
            size: 0.22,
            vertexColors: true,
            transparent: true,
            opacity: 0.92
          })
        );
        const stars = new THREE.Points(starGeo, starMat);
        scene.add(stars);

        // ========= ACT 1: EARTH WITH EXACT BIRTHPLACE BEACON =========
        const earthGroup = new THREE.Group();
        scene.add(earthGroup);

        const EARTH_R = 2.65;
        const earthTex = trackTex(new THREE.CanvasTexture(createEarthCanvas()));
        earthTex.colorSpace = THREE.SRGBColorSpace;
        const earthGeo = trackGeo(new THREE.SphereGeometry(EARTH_R, 64, 48));
        const earthMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: earthTex,
            roughness: 0.62,
            metalness: 0.08
          })
        );
        const earthMesh = new THREE.Mesh(earthGeo, earthMat);
        earthGroup.add(earthMesh);

        // Soft drifting cloud veil
        const cloudTex = trackTex(new THREE.CanvasTexture(createCloudCanvas()));
        const cloudGeo = trackGeo(new THREE.SphereGeometry(EARTH_R * 1.022, 48, 36));
        const cloudMat = trackMat(
          new THREE.MeshBasicMaterial({
            map: cloudTex,
            transparent: true,
            opacity: 0.52,
            depthWrite: false
          })
        );
        const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        earthGroup.add(cloudMesh);

        // Luminous Fresnel Atmospheric Halo
        const atmoGeo = trackGeo(new THREE.SphereGeometry(EARTH_R * 1.13, 48, 36));
        const atmoMat = trackMat(
          new THREE.ShaderMaterial({
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            depthWrite: false,
            uniforms: {
              glowColor: { value: new THREE.Color(0x6ec3ff) }
            },
            vertexShader: `
              varying vec3 vNormal;
              void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform vec3 glowColor;
              varying vec3 vNormal;
              void main() {
                float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
                gl_FragColor = vec4(glowColor, clamp(intensity * 1.35, 0.0, 0.85));
              }
            `
          })
        );
        earthGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

        // Exact Geographic Birthplace Golden Beacon Pin & Expanding Rings
        const pinXYZ = latLngToSphereXYZ(coords.lat, coords.lng, EARTH_R * 1.015);
        const pinPos = new THREE.Vector3(pinXYZ.x, pinXYZ.y, pinXYZ.z);
        const pinNormal = pinPos.clone().normalize();

        const beaconGroup = new THREE.Group();
        beaconGroup.position.copy(pinPos);
        beaconGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pinNormal);
        earthGroup.add(beaconGroup);

        const pinDot = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.075, 16, 16)),
          trackMat(new THREE.MeshBasicMaterial({ color: 0xffe47a }))
        );
        beaconGroup.add(pinDot);

        const beamMesh = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.008, 0.032, 0.95, 12)),
          trackMat(
            new THREE.MeshBasicMaterial({
              color: 0xffd557,
              transparent: true,
              opacity: 0.88,
              blending: THREE.AdditiveBlending
            })
          )
        );
        beamMesh.position.y = 0.48;
        beaconGroup.add(beamMesh);

        const pulseRings: Array<InstanceType<typeof THREE.Mesh>> = [];
        for (let i = 0; i < 2; i += 1) {
          const rMesh = new THREE.Mesh(
            trackGeo(new THREE.RingGeometry(0.08, 0.125, 32)),
            trackMat(
              new THREE.MeshBasicMaterial({
                color: 0xffda6a,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.9,
                depthWrite: false
              })
            )
          );
          rMesh.rotation.x = -Math.PI / 2;
          rMesh.position.y = 0.02;
          beaconGroup.add(rMesh);
          pulseRings.push(rMesh);
        }

        // Exact angle that rotates the birthplace straight toward +Z (camera!)
        const targetEarthRotY = -Math.atan2(pinXYZ.x, pinXYZ.z);
        const startEarthRotY = targetEarthRotY - 0.95; // subtle majestic spin-in to lock on!
        const targetEarthRotX = (coords.lat * Math.PI) / 180 * 0.55;
        earthGroup.rotation.y = startEarthRotY;
        earthGroup.rotation.x = 0.12;

        // Sacred Golden Launch Ring exiting Earth
        const launchRing = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(2.35, 0.035, 16, 80)),
          trackMat(
            new THREE.MeshBasicMaterial({
              color: 0xe6be5c,
              transparent: true,
              opacity: 0.45
            })
          )
        );
        launchRing.position.set(0, 0.75, -5.8);
        scene.add(launchRing);

        // ========= ACT 2: LIVING NAVAGRAHA FLYBY (SUN → MOON → GURU → SHANI) =========
        // 1. Surya (Sun)
        const sunGroup = new THREE.Group();
        sunGroup.position.set(-3.1, 1.35, -15.5);
        scene.add(sunGroup);

        const sunTex = trackTex(new THREE.CanvasTexture(createSunCanvas()));
        sunTex.colorSpace = THREE.SRGBColorSpace;
        const sunSphere = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(2.25, 48, 36)),
          trackMat(new THREE.MeshBasicMaterial({ map: sunTex }))
        );
        sunGroup.add(sunSphere);

        const sunGlowTex = trackTex(
          new THREE.CanvasTexture(
            createGlowSpriteCanvas("rgba(255,244,178,0.95)", "rgba(255,168,28,0.52)", "rgba(255,120,0,0)")
          )
        );
        const sunGlow = new THREE.Sprite(
          trackMat(
            new THREE.SpriteMaterial({
              map: sunGlowTex,
              blending: THREE.AdditiveBlending,
              transparent: true,
              depthWrite: false
            })
          )
        );
        sunGlow.scale.set(9.2, 9.2, 1);
        sunGroup.add(sunGlow);

        const sunLight = new THREE.PointLight(0xffb84d, 3.2, 26);
        sunGroup.add(sunLight);

        // 2. Chandra (Moon)
        const moonGroup = new THREE.Group();
        moonGroup.position.set(3.25, 0.65, -26.5);
        scene.add(moonGroup);

        const moonTex = trackTex(new THREE.CanvasTexture(createMoonCanvas()));
        moonTex.colorSpace = THREE.SRGBColorSpace;
        const moonSphere = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(1.45, 48, 36)),
          trackMat(
            new THREE.MeshStandardMaterial({
              map: moonTex,
              roughness: 0.85,
              metalness: 0.05,
              emissive: 0x3f4c66,
              emissiveIntensity: 0.3
            })
          )
        );
        moonGroup.add(moonSphere);

        const moonGlowTex = trackTex(
          new THREE.CanvasTexture(
            createGlowSpriteCanvas("rgba(232,240,255,0.7)", "rgba(170,202,255,0.28)", "rgba(130,170,255,0)")
          )
        );
        const moonGlow = new THREE.Sprite(
          trackMat(
            new THREE.SpriteMaterial({
              map: moonGlowTex,
              blending: THREE.AdditiveBlending,
              transparent: true,
              depthWrite: false
            })
          )
        );
        moonGlow.scale.set(5.4, 5.4, 1);
        moonGroup.add(moonGlow);

        // 3. Guru Graha (Jupiter)
        const guruGroup = new THREE.Group();
        guruGroup.position.set(-3.65, -0.35, -39.5);
        scene.add(guruGroup);

        const jupTex = trackTex(new THREE.CanvasTexture(createJupiterCanvas()));
        jupTex.colorSpace = THREE.SRGBColorSpace;
        const guruSphere = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(2.55, 56, 40)),
          trackMat(
            new THREE.MeshStandardMaterial({
              map: jupTex,
              roughness: 0.65,
              metalness: 0.08,
              emissive: 0x3d2509,
              emissiveIntensity: 0.22
            })
          )
        );
        guruGroup.add(guruSphere);

        const guruHaloTex = trackTex(
          new THREE.CanvasTexture(
            createGlowSpriteCanvas("rgba(255,222,145,0.45)", "rgba(218,165,58,0.2)", "rgba(218,165,58,0)")
          )
        );
        const guruHalo = new THREE.Sprite(
          trackMat(
            new THREE.SpriteMaterial({
              map: guruHaloTex,
              blending: THREE.AdditiveBlending,
              transparent: true,
              depthWrite: false
            })
          )
        );
        guruHalo.scale.set(8.2, 8.2, 1);
        guruGroup.add(guruHalo);

        const guruMoons: Array<{ mesh: InstanceType<typeof THREE.Mesh>; radius: number; speed: number; phase: number }> = [];
        const tinyMoonGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 14));
        const tinyMoonMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf6e6c1 }));
        for (let i = 0; i < 3; i += 1) {
          const m = new THREE.Mesh(tinyMoonGeo, tinyMoonMat);
          guruGroup.add(m);
          guruMoons.push({ mesh: m, radius: 3.15 + i * 0.55, speed: 0.75 - i * 0.16, phase: i * 2.1 });
        }

        // 4. Shani Graha (Saturn + Cassini Rings)
        const shaniGroup = new THREE.Group();
        shaniGroup.position.set(3.05, 0.4, -53.5);
        shaniGroup.rotation.set(0.32, 0, -0.34);
        scene.add(shaniGroup);

        const satTex = trackTex(new THREE.CanvasTexture(createSaturnCanvas()));
        satTex.colorSpace = THREE.SRGBColorSpace;
        const shaniSphere = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(1.85, 52, 36)),
          trackMat(
            new THREE.MeshStandardMaterial({
              map: satTex,
              roughness: 0.6,
              metalness: 0.1,
              emissive: 0x382d18,
              emissiveIntensity: 0.2
            })
          )
        );
        shaniGroup.add(shaniSphere);

        // RingGeometry with radial UVs mapped 0 (inner) -> 1 (outer)
        const ringGeo = trackGeo(new THREE.RingGeometry(2.35, 4.65, 96, 1));
        const posAttr = ringGeo.attributes.position as { count: number; getX: (i: number) => number; getY: (i: number) => number };
        const uvAttr = ringGeo.attributes.uv as { setXY: (i: number, u: number, v: number) => void; needsUpdate: boolean };
        for (let i = 0; i < posAttr.count; i += 1) {
          const rx = posAttr.getX(i);
          const ry = posAttr.getY(i);
          const dist = Math.hypot(rx, ry);
          const u = (dist - 2.35) / (4.65 - 2.35);
          uvAttr.setXY(i, u, 0.5);
        }
        uvAttr.needsUpdate = true;

        const ringTex = trackTex(new THREE.CanvasTexture(createSaturnRingCanvas()));
        ringTex.colorSpace = THREE.SRGBColorSpace;
        const ringMat = trackMat(
          new THREE.MeshBasicMaterial({
            map: ringTex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.92,
            depthWrite: false
          })
        );
        const shaniRings = new THREE.Mesh(ringGeo, ringMat);
        shaniRings.rotation.x = Math.PI / 2;
        shaniGroup.add(shaniRings);

        // Companion Distant Navagraha Orbs (Mangal, Budha, Shukra, Rahu, Ketu)
        const companionSpecs = [
          { pos: [6.8, 3.8, -19], r: 0.48, color: 0xe35d42 }, // Mangal
          { pos: [-7.2, -3.2, -29], r: 0.4, color: 0x48c28c }, // Budha
          { pos: [7.6, -2.5, -35], r: 0.52, color: 0xffd1d8 }, // Shukra
          { pos: [-8.0, 3.1, -48], r: 0.46, color: 0x7c70b8 }, // Rahu
          { pos: [7.4, 3.9, -46], r: 0.42, color: 0xa68966 } // Ketu
        ];
        for (const s of companionSpecs) {
          const orb = new THREE.Mesh(
            trackGeo(new THREE.SphereGeometry(s.r, 20, 16)),
            trackMat(new THREE.MeshBasicMaterial({ color: s.color }))
          );
          orb.position.set(s.pos[0]!, s.pos[1]!, s.pos[2]!);
          scene.add(orb);
        }

        // ========= ACT 3: GOLDEN KALA CHAKRA GATE + FLYING JANMA PATRIKA SCROLL =========
        const sanctuaryGate = new THREE.Group();
        sanctuaryGate.position.set(0, 0.05, -67.8);
        scene.add(sanctuaryGate);

        const gateOuter = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(4.4, 0.065, 20, 96)),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xd4af37,
              metalness: 0.78,
              roughness: 0.22,
              emissive: 0x6b4e05,
              emissiveIntensity: 0.3
            })
          )
        );
        sanctuaryGate.add(gateOuter);

        const gateInner = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(3.35, 0.04, 16, 84)),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xe8c768,
              metalness: 0.72,
              roughness: 0.25,
              emissive: 0x7a5708,
              emissiveIntensity: 0.25
            })
          )
        );
        sanctuaryGate.add(gateInner);

        // High-DPI Janma Patrika Parchment CanvasTexture (redraws automatically after web fonts load!)
        const patrikaCanvas = document.createElement("canvas");
        drawPatrikaOnCanvas(patrikaCanvas, patrikaData);
        const patrikaTex = trackTex(new THREE.CanvasTexture(patrikaCanvas));
        patrikaTex.colorSpace = THREE.SRGBColorSpace;
        patrikaTex.anisotropy = 4;

        if (typeof document !== "undefined" && document.fonts?.ready) {
          void document.fonts.ready.then(() => {
            if (cancelled) return;
            drawPatrikaOnCanvas(patrikaCanvas, patrikaData);
            patrikaTex.needsUpdate = true;
          });
        }

        const paperGroup = new THREE.Group();
        paperGroup.position.set(0.3, 2.1, -78);
        scene.add(paperGroup);

        const PW = 2.65;
        const PH = 3.31;
        const paperGeo = trackGeo(new THREE.PlaneGeometry(PW, PH, 24, 28));
        const basePaperPos = Float32Array.from(
          (paperGeo.attributes.position as { array: Float32Array }).array
        );
        const paperMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: patrikaTex,
            side: THREE.DoubleSide,
            roughness: 0.56,
            metalness: 0.08,
            emissive: 0x2f2205,
            emissiveIntensity: 0.14
          })
        );
        const paperMesh = new THREE.Mesh(paperGeo, paperMat);
        paperGroup.add(paperMesh);

        // Top & Bottom gilded scroll rods attached right to the parchment edges
        const rodGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, PW + 0.34, 20));
        rodGeo.rotateZ(Math.PI / 2);
        const rodMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xc99a2e,
            metalness: 0.85,
            roughness: 0.2,
            emissive: 0x4f3802,
            emissiveIntensity: 0.25
          })
        );
        const topRod = new THREE.Mesh(rodGeo, rodMat);
        topRod.position.set(0, PH / 2 + 0.03, 0.03);
        const botRod = new THREE.Mesh(rodGeo, rodMat);
        botRod.position.set(0, -PH / 2 - 0.03, 0.03);
        paperGroup.add(topRod);
        paperGroup.add(botRod);

        // End-cap brass finials on the scroll rods
        const capGeo = trackGeo(new THREE.SphereGeometry(0.075, 16, 16));
        for (const ry of [PH / 2 + 0.03, -PH / 2 - 0.03]) {
          for (const rx of [-(PW / 2 + 0.19), PW / 2 + 0.19]) {
            const cap = new THREE.Mesh(capGeo, rodMat);
            cap.position.set(rx, ry, 0.03);
            paperGroup.add(cap);
          }
        }

        // Camera Flythrough Waypoints (Curved CatmullRom spline through all 4 Acts!)
        const camCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 0.55, 10.6),   // 0.00: Full Earth reveal
          new THREE.Vector3(0.0, 0.55, 4.45),   // 0.20: Zoom straight into exact birthplace pin
          new THREE.Vector3(0.2, 2.35, -3.5),   // 0.32: Soar upward over Earth horizon
          new THREE.Vector3(1.5, 1.45, -12.8),  // 0.44: Fly right beside blazing Surya
          new THREE.Vector3(-1.3, 0.95, -24.0), // 0.56: Curve beside luminous Chandra
          new THREE.Vector3(1.65, 0.55, -37.2), // 0.68: Swoop near striped Guru Graha
          new THREE.Vector3(-1.4, 2.15, -50.8), // 0.80: Glide HIGH over Shani's golden rings!
          new THREE.Vector3(0.0, 0.0, -58.8)    // 1.00: Settle facing the flying Janma Patrika!
        ]);

        const lookCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 0.0, 0.0),      // Earth center
          new THREE.Vector3(0.0, 0.45, 2.65),    // Birthplace beacon
          new THREE.Vector3(-1.6, 1.0, -13.0),   // Heading toward Sun
          new THREE.Vector3(-3.1, 1.35, -15.5),  // Surya
          new THREE.Vector3(3.25, 0.65, -26.5),  // Chandra
          new THREE.Vector3(-3.65, -0.35, -39.5),// Guru Graha
          new THREE.Vector3(3.05, 0.4, -53.5),   // Shani Graha
          new THREE.Vector3(0.0, 0.0, -64.4)     // Final stationary Janma Patrika spot!
        ]);

        let pointerX = 0;
        let pointerY = 0;
        const onPointerMove = (e: PointerEvent) => {
          pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
          pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });

        const onResize = () => {
          if (!containerRef.current) return;
          const w = Math.max(containerRef.current.clientWidth, window.innerWidth, 320);
          const h = Math.max(containerRef.current.clientHeight, window.innerHeight, 320);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        const tmpPos = new THREE.Vector3();
        const tmpLook = new THREE.Vector3();
        const projVec = new THREE.Vector3();

        const updateFloatingLabel = (
          el: HTMLDivElement | null,
          worldPos: typeof projVec,
          opacity: number,
          offsetY = -36
        ) => {
          if (!el) return;
          if (opacity <= 0.02) {
            el.style.opacity = "0";
            return;
          }
          projVec.copy(worldPos).project(camera);
          if (projVec.z > 1 || projVec.z < -1) {
            el.style.opacity = "0";
            return;
          }
          const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight + offsetY;
          const clampedX = Math.max(88, Math.min(window.innerWidth - 88, sx));
          const clampedY = Math.max(70, Math.min(window.innerHeight - 135, sy));
          el.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -50%)`;
          el.style.opacity = opacity.toFixed(2);
        };

        const startedAt = performance.now();
        let markedArrived = false;
        let lastCaption = "";
        setWebglReady(true);

        const beaconWorld = new THREE.Vector3();

        const animate = (now: number) => {
          if (cancelled) return;
          const elapsed = (now - startedAt) / 1000;
          const u = clamp01(elapsed / DURATION_SEC);

          // Update progress bar DOM smoothly
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${Math.round(u * 100)}%`;
          }

          // Update stage caption smoothly without React re-render storm
          const nextCaption =
            u < 0.14
              ? locale.stageEarth
              : u < 0.28
                ? `${locale.stageZoomPin} — ${displayPlace}`
                : u < 0.44
                  ? locale.stageSun
                  : u < 0.56
                    ? locale.stageMoon
                    : u < 0.68
                      ? locale.stageGuru
                      : u < 0.80
                        ? locale.stageShani
                        : u < 0.96
                          ? locale.stagePaper
                          : locale.stageReady;
          if (stageCaptionRef.current && nextCaption !== lastCaption) {
            lastCaption = nextCaption;
            stageCaptionRef.current.textContent = nextCaption;
          }

          // Responsive final camera distance so full Janma Patrika fits portrait mobile + desktop
          const aspect = window.innerWidth / Math.max(1, window.innerHeight);
          const portraitPullback = aspect < 0.7 ? 2.4 : aspect < 1.0 ? 1.1 : 0.0;

          // Smooth camera glide along the cosmic spline
          const camT = easeInOutQuad(Math.min(1, u / 0.9));
          camCurve.getPointAt(camT, tmpPos);
          lookCurve.getPointAt(camT, tmpLook);
          if (camT > 0.82) {
            const k = smoothstep(0.82, 1, camT);
            tmpPos.z += portraitPullback * k;
            tmpPos.x += pointerX * 0.45 * k;
            tmpPos.y += -pointerY * 0.25 * k;
          }
          camera.position.copy(tmpPos);
          camera.lookAt(tmpLook);

          // Transition backdrop gradient tint subtly via scene fog toward warm dawn at Sanctuary Gate
          const dawnMix = smoothstep(0.76, 0.98, u);
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.setRGB(
              0.06 + dawnMix * 0.86,
              0.09 + dawnMix * 0.78,
              0.17 + dawnMix * 0.6
            );
            scene.fog.density = 0.0095 - dawnMix * 0.003;
          }

          // Act 1: Rotate Earth smoothly so exact birthplace centers facing camera
          const lockT = easeOutCubic(clamp01(u / 0.2));
          earthGroup.rotation.y = startEarthRotY + (targetEarthRotY - startEarthRotY) * lockT;
          earthGroup.rotation.x = 0.12 + (targetEarthRotX - 0.12) * lockT;
          cloudMesh.rotation.y += 0.0009;
          pulseRings.forEach((ring, i) => {
            const cycle = (elapsed * 1.1 + i * 0.5) % 1;
            const scale = 1 + cycle * 4.8;
            ring.scale.set(scale, scale, 1);
            (ring.material as { opacity: number }).opacity = (1 - cycle) * 0.85;
          });

          // Living planet rotations
          sunSphere.rotation.y += 0.003;
          moonSphere.rotation.y += 0.0022;
          guruSphere.rotation.y += 0.0045;
          guruMoons.forEach((gm) => {
            const a = elapsed * gm.speed + gm.phase;
            gm.mesh.position.set(Math.cos(a) * gm.radius, Math.sin(a * 0.7) * 0.22, Math.sin(a) * gm.radius);
          });
          shaniSphere.rotation.y += 0.0036;
          shaniRings.rotation.z += 0.0012;
          launchRing.rotation.z += 0.004;
          gateOuter.rotation.z += 0.0032;
          gateInner.rotation.z -= 0.0048;

          // Act 3: Flying Janma Patrika Paper sweeps in, tumbles, uncurls flat, and STOPS straight!
          const paperT = clamp01((u - 0.74) / 0.22);
          const flyEase = easeOutCubic(paperT);
          const paperActive = paperT > 0;
          paperGroup.visible = paperActive;

          if (paperActive) {
            const floatBreath = u >= 0.96 ? Math.sin((elapsed - DURATION_SEC) * 1.7) * 0.045 : 0;
            paperGroup.position.set(
              (1 - flyEase) * 1.35,
              (1 - flyEase) * 2.4 + floatBreath,
              -77.5 + flyEase * 13.1
            );
            paperGroup.rotation.set(
              (1 - flyEase) * 0.68 + pointerY * 0.09 * flyEase,
              (1 - flyEase) * -1.05 + pointerX * 0.14 * flyEase,
              (1 - flyEase) * 0.34
            );

            // Real curved parchment flutter straightening completely flat as it lands!
            const curlStrength = (1 - flyEase) * 0.62;
            const posBuffer = paperGeo.attributes.position as {
              array: Float32Array;
              count: number;
              needsUpdate: boolean;
            };
            for (let i = 0; i < posBuffer.count; i += 1) {
              const bx = basePaperPos[i * 3]!;
              const by = basePaperPos[i * 3 + 1]!;
              const flutter =
                Math.sin(by * 1.8 + elapsed * 7.5) * 0.26 * curlStrength +
                Math.cos(bx * 2.1 + elapsed * 5.2) * 0.16 * curlStrength +
                (by * by) * 0.14 * curlStrength;
              posBuffer.array[i * 3 + 2] = flutter;
            }
            posBuffer.needsUpdate = true;
            paperGeo.computeVertexNormals();
          }

          renderer.render(scene, camera);

          // Project live floating labels smoothly in screen-space
          beaconGroup.getWorldPosition(beaconWorld);
          updateFloatingLabel(
            beaconLabelRef.current,
            beaconWorld,
            u < 0.26 ? smoothstep(0.05, 0.13, u) * (1 - smoothstep(0.22, 0.27, u)) : 0,
            -44
          );
          updateFloatingLabel(
            sunLabelRef.current,
            sunGroup.position,
            smoothstep(0.28, 0.34, u) * (1 - smoothstep(0.43, 0.48, u)),
            -56
          );
          updateFloatingLabel(
            moonLabelRef.current,
            moonGroup.position,
            smoothstep(0.43, 0.49, u) * (1 - smoothstep(0.56, 0.61, u)),
            -48
          );
          updateFloatingLabel(
            guruLabelRef.current,
            guruGroup.position,
            smoothstep(0.55, 0.61, u) * (1 - smoothstep(0.68, 0.73, u)),
            -58
          );
          updateFloatingLabel(
            shaniLabelRef.current,
            shaniGroup.position,
            smoothstep(0.67, 0.73, u) * (1 - smoothstep(0.81, 0.85, u)),
            -58
          );

          if (u >= 0.98 && !markedArrived) {
            markedArrived = true;
            setArrived(true);
          }

          rafId = window.requestAnimationFrame(animate);
        };

        rafId = window.requestAnimationFrame(animate);

        cleanupFns.push(
          () => window.cancelAnimationFrame(rafId),
          () => window.removeEventListener("pointermove", onPointerMove),
          () => window.removeEventListener("resize", onResize),
          () => {
            disposableGeos.forEach((g) => g.dispose());
            disposableMats.forEach((m) => m.dispose());
            disposableTex.forEach((t) => t.dispose());
            renderer.dispose();
            if (renderer.domElement.parentElement === host) {
              host.removeChild(renderer.domElement);
            }
          }
        );
      } catch {
        if (!cancelled) {
          setWebglFailed(true);
          setArrived(true);
        }
      }
    };

    void mountOdyssey();

    return () => {
      cancelled = true;
      for (const fn of cleanupFns) {
        try {
          fn();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [isOpen, replayCount, coords.lat, coords.lng, displayPlace, language]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${locale.brandHeader} — ${devoteeName}`}
      data-testid="sanctuary-3d-portal"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden transition-opacity duration-300 font-sanctuary-body ${
        isLeaving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #1B2848 0%, #10172B 52%, #090D1A 100%)"
      }}
    >
      {/* Interactive Three.js 3D Space Odyssey Canvas */}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top Warm Temple Header Bar */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex items-start justify-between gap-2">
        <div className="rounded-full border border-sanctuary-gold/45 bg-[#12192E]/70 backdrop-blur-md px-3.5 py-1.5 shadow-lg">
          <p className="font-sanctuary-display text-xs sm:text-sm font-semibold text-[#F8DF95] tracking-wide">
            {locale.brandHeader}
          </p>
        </div>

        <button
          type="button"
          onClick={triggerExit}
          data-testid="sanctuary-3d-skip-btn"
          className="pointer-events-auto rounded-full border border-sanctuary-gold/60 bg-white/90 hover:bg-white px-3.5 py-1.5 text-xs font-semibold text-sanctuary-ink shadow-md transition cursor-pointer"
        >
          {locale.skipBtn} ✕
        </button>
      </div>

      {/* Live 3D-Projected Floating Planet & Birthplace Labels (60fps ref-driven, zero re-renders) */}
      <div
        ref={beaconLabelRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-10 opacity-0 transition-opacity duration-150 whitespace-nowrap rounded-full border border-[#F2CE6B]/85 bg-[#10182E]/85 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-[#FFE59A] shadow-lg"
      >
        📍 {displayPlace} • {formatLatLngShort(coords.lat, coords.lng)}
      </div>
      <div
        ref={sunLabelRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-10 opacity-0 whitespace-nowrap rounded-full border border-amber-300/80 bg-[#2C1700]/80 px-3 py-1 text-xs font-semibold text-amber-200 shadow-lg"
      >
        {locale.labelSun}
      </div>
      <div
        ref={moonLabelRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-10 opacity-0 whitespace-nowrap rounded-full border border-sky-200/80 bg-[#0D1A33]/80 px-3 py-1 text-xs font-semibold text-sky-100 shadow-lg"
      >
        {locale.labelMoon}
      </div>
      <div
        ref={guruLabelRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-10 opacity-0 whitespace-nowrap rounded-full border border-yellow-300/80 bg-[#2A1D06]/85 px-3 py-1 text-xs font-semibold text-yellow-200 shadow-lg"
      >
        {locale.labelGuru}
      </div>
      <div
        ref={shaniLabelRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-10 opacity-0 whitespace-nowrap rounded-full border border-indigo-200/75 bg-[#15182E]/85 px-3 py-1 text-xs font-semibold text-amber-100 shadow-lg"
      >
        {locale.labelShani}
      </div>

      {/* Graceful Static Janma Patrika Card Fallback when WebGL is unavailable (e.g. reduced-motion / jsdom) */}
      {(!webglReady || webglFailed) && (
        <div className="relative z-10 max-w-md w-[90%] rounded-3xl border-2 border-sanctuary-gold bg-[#FFF9EB] px-6 py-7 text-center shadow-2xl space-y-3.5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sanctuary-gold bg-[#8E1B1B] text-xl text-[#FFF4D2]">
            ॐ
          </div>
          <p className="font-sanctuary-display text-base font-semibold text-sanctuary-primary">
            {locale.brandHeader}
          </p>
          <p className="text-xs font-medium text-sanctuary-ink-muted">{locale.sanctuarySub}</p>
          <h2 className="font-sanctuary-display text-2xl font-bold text-sanctuary-ink leading-tight">
            {devoteeName}
          </h2>
          {birthMeta && (
            <p className="font-sanctuary-mono text-xs text-sanctuary-ink-muted">{birthMeta}</p>
          )}
          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            {lagna && (
              <span className="rounded-full border border-sanctuary-outline-variant bg-white px-2.5 py-1 text-xs font-medium text-sanctuary-ink">
                {locale.lagnaLabel}: {lagna}
              </span>
            )}
            {moonRashi && (
              <span className="rounded-full border border-sanctuary-outline-variant bg-white px-2.5 py-1 text-xs font-medium text-sanctuary-ink">
                {locale.rashiLabel}: {moonRashi}
              </span>
            )}
            {nakshatra && (
              <span className="rounded-full border border-sanctuary-outline-variant bg-white px-2.5 py-1 text-xs font-medium text-sanctuary-ink">
                {locale.nakLabel}: {nakValue}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={triggerExit}
            data-testid="sanctuary-3d-enter-btn"
            className="w-full min-h-[46px] rounded-xl bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-semibold text-sm px-5 py-2.5 shadow-sanctuary-sm transition cursor-pointer"
          >
            {locale.enterBtn}
          </button>
        </div>
      )}

      {/* Bottom Cinematic Journey Dock (Narration + Progress during flight, Enter/Replay on Arrival!) */}
      {webglReady && !webglFailed && (
        <div className="absolute bottom-5 left-4 right-4 z-20 flex flex-col items-center gap-2.5">
          <div className="max-w-lg w-full rounded-2xl border border-sanctuary-gold/55 bg-[#12192E]/80 backdrop-blur-md px-4 py-3 text-center shadow-2xl space-y-2.5">
            <span
              ref={stageCaptionRef}
              className="block text-xs sm:text-sm font-medium text-[#FCEBC0]"
            >
              {locale.stageEarth}
            </span>

            {!arrived ? (
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  ref={progressBarRef}
                  className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFE07D] to-[#D4AF37] transition-all duration-100 ease-linear"
                  style={{ width: "2%" }}
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleReplay}
                    data-testid="sanctuary-3d-replay-btn"
                    className="rounded-xl border border-sanctuary-gold/65 bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-xs font-semibold text-[#FFE59A] transition cursor-pointer min-h-[44px]"
                  >
                    {locale.replayBtn}
                  </button>
                  <button
                    type="button"
                    onClick={triggerExit}
                    data-testid="sanctuary-3d-enter-btn"
                    className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#B8860B] hover:brightness-110 text-[#1E1404] font-bold text-sm px-5 py-2.5 shadow-lg transition active:scale-[0.98] cursor-pointer"
                  >
                    {locale.enterBtn}
                  </button>
                </div>
                <p className="text-[11px] text-[#E6D4A8]/85">{locale.dragHint}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SanctuaryPortal3D;
