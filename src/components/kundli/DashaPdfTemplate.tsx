import { forwardRef } from "react";
import type { KundliViewerSession } from "../../stores/kundliViewerStore";
import { generateDashaTimeline, generateBhuktisInMahadasha, findBhuktiAtAge } from "../../core/DashaBhuktiEngine";
import { ageDecimalYearsAt } from "../../core/birthTime";
import { PlanetName } from "../../core/AstroTypes";
import { format, parseISO, addDays } from "date-fns";
import { resolveDevoteeDisplayName } from "../../utils/transliterator";
import {
  GRAHA_7L,
  RASHI_7L,
  toNativeDigits7L,
  normalizeSevenLang,
  type SevenLang
} from "../../services/sampoornaMaster25Locale7L";

type Props = {
  session: KundliViewerSession;
  maxAge?: number;
  pdfLanguage?: string;
};

type LangCode = "kn" | "en" | "te" | "ta" | "hi";

const DASHA_PDF_I18N: Record<LangCode, {
  shlokaLeft1: string;
  shlokaLeft2: string;
  shlokaLeft3: string;
  shlokaRight1: string;
  shlokaRight2: string;
  shlokaRight3: string;
  om: string;
  title: string;
  nameLabel: string;
  dobLabel: string;
  lagnaLabel: string;
  rashiLabel: string;
  mahadasha: string;
  bhukti: string;
  shubhamastu: string;
  footerAuthor: string;
}> = {
  kn: {
    shlokaLeft1: "|| ಶ್ರೀ ||",
    shlokaLeft2: "ಜನನಿ ಜನ್ಮ ಸೌಖ್ಯಾನಾಂ",
    shlokaLeft3: "ವರ್ಧನೀ ಕುಲ ಸಂಪದಾಂ",
    shlokaRight1: "|| ಶ್ರೀ ||",
    shlokaRight2: "ಪದವೀ ಪೂರ್ವ ಪುಣ್ಯಾನಾಂ",
    shlokaRight3: "ಲಿಖ್ಯತೇ ಜನ್ಮ ಪತ್ರಿಕಾ",
    om: "ಓಂ",
    title: "ವಿಂಶೋತ್ತರಿ ದಶಾ ಭುಕ್ತಿ",
    nameLabel: "ಹೆಸರು:",
    dobLabel: "ಜನ್ಮ ದಿನಾಂಕ:",
    lagnaLabel: "ಲಗ್ನ:",
    rashiLabel: "ರಾಶಿ:",
    mahadasha: "ಮಹಾದಶೆ",
    bhukti: "ಭುಕ್ತಿ",
    shubhamastu: "॥ ಶುಭಮಸ್ತು ॥",
    footerAuthor: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಕರ್ತರು",
  },
  en: {
    shlokaLeft1: "|| Sri ||",
    shlokaLeft2: "Janani Janma Saukhyanam",
    shlokaLeft3: "Vardhani Kula Sampadam",
    shlokaRight1: "|| Sri ||",
    shlokaRight2: "Padavi Poorva Punyanam",
    shlokaRight3: "Likhyate Janma Patrika",
    om: "Om",
    title: "Vimshottari Dasha Bhukti",
    nameLabel: "Name:",
    dobLabel: "Date of Birth:",
    lagnaLabel: "Lagna:",
    rashiLabel: "Rashi:",
    mahadasha: "Mahadasha",
    bhukti: "Bhukti",
    shubhamastu: "|| Shubhamastu ||",
    footerAuthor: "Baggona Panchanga Author",
  },
  te: {
    shlokaLeft1: "|| శ్రీ ||",
    shlokaLeft2: "జననీ జన్మ సౌఖ్యానాం",
    shlokaLeft3: "వర్ధనీ కుల సంపదాం",
    shlokaRight1: "|| శ్రీ ||",
    shlokaRight2: "పదవీ పూర్వ పుణ్యానాం",
    shlokaRight3: "లిఖ్యతే జన్మ పత్రికా",
    om: "ఓం",
    title: "వింశోత్తరి దశ భుక్తి",
    nameLabel: "పేరు:",
    dobLabel: "జనన తేదీ:",
    lagnaLabel: "లగ్నం:",
    rashiLabel: "రాశి:",
    mahadasha: "మహాదశ",
    bhukti: "భుక్తి",
    shubhamastu: "॥ శుభమస్తు ॥",
    footerAuthor: "బగ్గోణ పంచాంగ కర్తలు",
  },
  ta: {
    shlokaLeft1: "|| ஸ்ரீ ||",
    shlokaLeft2: "ஜனனி ஜன்ம சௌக்யானாம்",
    shlokaLeft3: "வர்தனி குல சம்பதாம்",
    shlokaRight1: "|| ஸ்ரீ ||",
    shlokaRight2: "பதவி பூர்வ புண்யானாம்",
    shlokaRight3: "லிக்யதே ஜன்ம பத்ரிகா",
    om: "ஓம்",
    title: "விம்சோத்தரி தசை புக்தி",
    nameLabel: "பெயர்:",
    dobLabel: "பிறந்த தேதி:",
    lagnaLabel: "லக்னம்:",
    rashiLabel: "ராசி:",
    mahadasha: "மகா தசை",
    bhukti: "புக்தி",
    shubhamastu: "॥ சுபமஸ்து ॥",
    footerAuthor: "பக்கோன பஞ்சாங்கம் கர்த்தா",
  },
  hi: {
    shlokaLeft1: "|| श्री ||",
    shlokaLeft2: "जननी जन्म सौख्यानां",
    shlokaLeft3: "वर्धनी कुल संपदां",
    shlokaRight1: "|| श्री ||",
    shlokaRight2: "पदवी पूर्व पुण्यानां",
    shlokaRight3: "लिख्यते जन्म पत्रिका",
    om: "ॐ",
    title: "विंशोत्तरी दशा भुक्ति",
    nameLabel: "नाम:",
    dobLabel: "जन्म तिथि:",
    lagnaLabel: "लग्न:",
    rashiLabel: "राशि:",
    mahadasha: "महादशा",
    bhukti: "भुक्ति",
    shubhamastu: "॥ शुभमस्तु ॥",
    footerAuthor: "बग्गोण पंचांग कर्ता",
  },
};

const PLANET_NAMES_L5: Record<PlanetName, Record<LangCode, string>> = {
  [PlanetName.Sun]: { en: "Sun", kn: "ರವಿ", te: "సూర్య", ta: "சூரியன்", hi: "सूर्य" },
  [PlanetName.Moon]: { en: "Moon", kn: "ಚಂದ್ರ", te: "చంద్ర", ta: "சந்திரன்", hi: "चंद्र" },
  [PlanetName.Mars]: { en: "Mars", kn: "ಕುಜ", te: "కుజ", ta: "செவ்வாய்", hi: "मंगल" },
  [PlanetName.Mercury]: { en: "Mercury", kn: "ಬುಧ", te: "బుధ", ta: "புதன்", hi: "बुध" },
  [PlanetName.Jupiter]: { en: "Jupiter", kn: "ಗುರು", te: "గురు", ta: "குரு", hi: "गुरु" },
  [PlanetName.Venus]: { en: "Venus", kn: "ಶುಕ್ರ", te: "శుక్ర", ta: "சுக்கிரன்", hi: "शुक्र" },
  [PlanetName.Saturn]: { en: "Saturn", kn: "ಶನಿ", te: "శని", ta: "సని", hi: "शनि" },
  [PlanetName.Rahu]: { en: "Rahu", kn: "ರಾಹು", te: "రాహు", ta: "ராகு", hi: "राहु" },
  [PlanetName.Ketu]: { en: "Ketu", kn: "ಕೇತು", te: "కేతు", ta: "கேது", hi: "केतु" },
};

const MONTH_NAMES_7L: Record<number, Record<SevenLang, string>> = {
  0: { en: "Jan", kn: "ಜನವರಿ", hi: "जनवरी", mr: "जानेवारी", te: "జనవరి", ta: "ஜனவரி", ml: "ജനു" },
  1: { en: "Feb", kn: "ಫೆಬ್ರವರಿ", hi: "फरवरी", mr: "फेब्रुवारी", te: "ఫిబ్రవరి", ta: "பிப்ரவரி", ml: "ഫെബ്രു" },
  2: { en: "Mar", kn: "ಮಾರ್ಚ್", hi: "मार्च", mr: "मार्च", te: "మార్చి", ta: "மார்ச்", ml: "മാർച്ച്" },
  3: { en: "Apr", kn: "ಏಪ್ರಿಲ್", hi: "अप्रैल", mr: "एप्रिल", te: "ఏప్రిల్", ta: "ஏப்ரல்", ml: "ഏപ്രിൽ" },
  4: { en: "May", kn: "ಮೇ", hi: "मई", mr: "मे", te: "మే", ta: "மே", ml: "മേയ്" },
  5: { en: "Jun", kn: "ಜೂನ್", hi: "जून", mr: "जून", te: "జూన్", ta: "ஜூன்", ml: "ജൂൺ" },
  6: { en: "Jul", kn: "ಜುಲೈ", hi: "जुलाई", mr: "जुलै", te: "జూలై", ta: "ஜூலை", ml: "ജൂലൈ" },
  7: { en: "Aug", kn: "ಆಗಸ್ಟ್", hi: "अगस्त", mr: "ऑगस्ट", te: "ఆగస్టు", ta: "ஆகஸ்ட்", ml: "ഓഗസ്റ്റ്" },
  8: { en: "Sep", kn: "ಸೆಪ್ಟೆಂಬರ್", hi: "सितंबर", mr: "सप्टेंबर", te: "సెప్టెంబర్", ta: "செப்டம்பர்", ml: "സെപ്റ്റം" },
  9: { en: "Oct", kn: "ಅಕ್ಟೋಬರ್", hi: "अक्टूबर", mr: "ऑक्टोबर", te: "అక్టోబర్", ta: "அக்டோபர்", ml: "ഒക്ടോ" },
  10: { en: "Nov", kn: "ನವೆಂಬರ್", hi: "नवंबर", mr: "नोव्हेंबर", te: "నవంబర్", ta: "நவம்பர்", ml: "നവം" },
  11: { en: "Dec", kn: "ಡಿಸೆಂಬರ್", hi: "दिसंबर", mr: "डिसेंबर", te: "డిసెంబర్", ta: "டிசம்பர்", ml: "ഡിസം" },
};

const DASHA_I18N_MR_ML: Record<"mr" | "ml", {
  shlokaLeft1: string;
  shlokaLeft2: string;
  shlokaLeft3: string;
  shlokaRight1: string;
  shlokaRight2: string;
  shlokaRight3: string;
  om: string;
  title: string;
  nameLabel: string;
  dobLabel: string;
  lagnaLabel: string;
  rashiLabel: string;
  mahadasha: string;
  bhukti: string;
  shubhamastu: string;
  footerAuthor: string;
}> = {
  mr: {
    shlokaLeft1: "|| श्री ||",
    shlokaLeft2: "जननी जन्म सौख्यानां",
    shlokaLeft3: "वर्धनी कुल संपदाम्",
    shlokaRight1: "|| श्री ||",
    shlokaRight2: "पदवी पूर्व पुण्यानां",
    shlokaRight3: "लिख्यते जन्म पत्रिका",
    om: "ॐ",
    title: "विंशोत्तरी दशा अंतर्दशा",
    nameLabel: "नाव:",
    dobLabel: "जन्म दिनांक:",
    lagnaLabel: "लग्न:",
    rashiLabel: "राशी:",
    mahadasha: "महादशा",
    bhukti: "अंतर्दशा",
    shubhamastu: "॥ शुभमस्तु ॥",
    footerAuthor: "बग्गोण पंचांग कर्ते",
  },
  ml: {
    shlokaLeft1: "|| ശ്രീ ||",
    shlokaLeft2: "ജനനീ ജന്മ സൗഖ്യാനാം",
    shlokaLeft3: "വർദ്ധനീ കുല സമ്പദാം",
    shlokaRight1: "|| ശ്രീ ||",
    shlokaRight2: "പദവീ പൂർവ്വ പുണ്യാനാം",
    shlokaRight3: "ലിഖ്യതേ ജന്മ പത്രികാ",
    om: "ഓം",
    title: "വിംശോത്തരി ദശാ അപഹാരം",
    nameLabel: "പേര്:",
    dobLabel: "ജനന തീയതി:",
    lagnaLabel: "ലഗ്നം:",
    rashiLabel: "രാശി:",
    mahadasha: "മഹാദശ",
    bhukti: "അപഹാരം",
    shubhamastu: "॥ ശുഭമസ്തു ॥",
    footerAuthor: "ബഗ്ഗോണ പഞ്ചാംഗം",
  }
};

function formatDateFromAge(birthDateStr: string, ageInYears: number, langKey: SevenLang = "kn"): string {
  try {
    const dob = parseISO(birthDateStr);
    const daysToAdd = Math.round(ageInYears * 365.2425);
    const targetDate = addDays(dob, daysToAdd);
    if (langKey === "en") {
      return format(targetDate, "dd MMM yyyy");
    }
    const day = targetDate.getDate();
    const month = MONTH_NAMES_7L[targetDate.getMonth()]?.[langKey] || format(targetDate, "MMM");
    const year = targetDate.getFullYear();
    const formattedDay = toNativeDigits7L(day, langKey);
    const formattedYear = toNativeDigits7L(year, langKey);
    return `${formattedDay} ${month} ${formattedYear}`;
  } catch {
    return `${toNativeDigits7L(Math.round(ageInYears), langKey)} Yrs`;
  }
}

export const DashaPdfTemplate = forwardRef<HTMLDivElement, Props>(({ session, maxAge = 120, pdfLanguage = "kn" }, ref) => {
  const validLang: SevenLang = normalizeSevenLang(pdfLanguage);
  const base5Lang: LangCode = (validLang === "mr" ? "hi" : validLang === "ml" ? "en" : validLang) as LangCode;

  const labels = validLang === "mr" || validLang === "ml" ? DASHA_I18N_MR_ML[validLang] : DASHA_PDF_I18N[base5Lang];

  const lagnaName = session.result.lagnaRashi ? (RASHI_7L[session.result.lagnaRashi.index]?.[validLang] || "") : "";
  const moonSignName = session.result.moonSign ? (RASHI_7L[session.result.moonSign.index]?.[validLang] || "") : "";

  const getPlanetName = (p: PlanetName): string => {
    return GRAHA_7L[String(p)]?.[validLang] || PLANET_NAMES_L5[p]?.[base5Lang] || String(p);
  };

  const timeline = generateDashaTimeline(session.result, maxAge);
  const birthDateStr = session.input.birthDate;
  const birthTimeStr = session.input.birthTime || "12:00";
  const lat = session.input.latitude ?? 14.5479;
  const lng = session.input.longitude ?? 74.3188;

  // Canonical exact decimal age matching Sampoorna 25, Dosha, Five-Year & Remedy engines
  const today = new Date();
  const currentAgeInYears = ageDecimalYearsAt(birthDateStr, birthTimeStr, lat, lng, today);
  const activeBhuktiData = findBhuktiAtAge(session.result, currentAgeInYears);
  const displayDevoteeName = resolveDevoteeDisplayName(session.input.name, validLang);

  const runningBannerLabel: Record<SevenLang, string> = {
    kn: "ಪ್ರಸ್ತುತ ದಶಾ–ಭುಕ್ತಿ:",
    hi: "वर्तमान दशा–भुक्ति:",
    mr: "सध्याची दशा–अंतर्दशा:",
    te: "ప్రస్తుత దశ–భుక్తి:",
    ta: "நடப்பு தசை–புக்தி:",
    ml: "നിലവിലെ ദശ–അപഹാരം:",
    en: "Current Running Dasha–Bhukti:"
  };

  // Filter timeline: keep only Mahadashas that end after current age
  const futureTimeline = timeline.filter(maha => maha.endAge > currentAgeInYears);

  const getFontFamily = (langCode: SevenLang): string => {
    switch (langCode) {
      case "kn":
        return `'Tiro Kannada', 'Noto Serif Kannada', 'Noto Sans Kannada', serif, sans-serif`;
      case "te":
        return `'Noto Sans Telugu', serif, sans-serif`;
      case "ta":
        return `'Noto Sans Tamil', serif, sans-serif`;
      case "hi":
      case "mr":
        return `'Noto Sans Devanagari', serif, sans-serif`;
      case "ml":
        return `'Noto Sans Malayalam', serif, sans-serif`;
      case "en":
      default:
        return `'Outfit', 'Cinzel', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;
    }
  };

  // Split futureTimeline into pages of up to 4 Mahadashas each
  const DASHAS_PER_PAGE = 4;
  const dashaPages: typeof futureTimeline[] = [];
  for (let i = 0; i < futureTimeline.length; i += DASHAS_PER_PAGE) {
    dashaPages.push(futureTimeline.slice(i, i + DASHAS_PER_PAGE));
  }
  if (dashaPages.length === 0) {
    dashaPages.push([]);
  }

  return (
    <div ref={ref} style={{ display: "flex", flexDirection: "column" }}>
      {dashaPages.map((pageDashas, pIdx) => {
        const isLastPage = pIdx === dashaPages.length - 1;
        const isFirstPage = pIdx === 0;

        return (
          <div 
            key={`dasha-page-${pIdx}`} 
            className="pdf-page"
            style={{
              width: "900px",
              height: "1273px",
              minHeight: "1273px",
              maxHeight: "1273px",
              backgroundColor: "#ffffff",
              padding: "20px",
              boxSizing: "border-box",
              fontFamily: getFontFamily(validLang),
              letterSpacing: "normal",
              color: "#000000",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden"
            }}
          >
            {/* Outer Border (Ornate Style like Jataka) */}
            <div
              style={{
                border: "6px double #000000",
                outline: "1px solid #000000",
                outlineOffset: "-4px",
                width: "100%",
                height: "100%",
                padding: "25px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}
            >
              {/* Header Section with Shlokas */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isFirstPage ? "15px" : "10px" }}>
                <div style={{ flex: 1, fontSize: "14px", fontWeight: "bold", textAlign: "left", lineHeight: "1.4" }}>
                  {labels.shlokaLeft1}<br/>
                  {labels.shlokaLeft2}<br/>
                  {labels.shlokaLeft3}
                </div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: "45px", height: "45px", borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: "bold", paddingBottom: "4px" }}>
                    <span>{labels.om}</span>
                  </div>
                  <div style={{ fontSize: "18px", fontWeight: "bold", marginTop: "6px", textAlign: "center" }}>
                    {labels.title} {!isFirstPage ? `(${pIdx + 1})` : ""}
                  </div>
                </div>
                <div style={{ flex: 1, fontSize: "14px", fontWeight: "bold", textAlign: "right", lineHeight: "1.4" }}>
                  {labels.shlokaRight1}<br/>
                  {labels.shlokaRight2}<br/>
                  {labels.shlokaRight3}
                </div>
              </div>

              {/* Basic Info Block (Page 1 only) */}
              {isFirstPage && (
                <div style={{
                  borderTop: "2px solid #000",
                  borderBottom: "2px solid #000",
                  padding: "6px 12px",
                  marginBottom: "10px",
                  fontSize: "14px",
                  fontWeight: "bold",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <div>{labels.nameLabel} {displayDevoteeName}</div>
                    <div>{labels.dobLabel} {formatDateFromAge(birthDateStr, 0, validLang)}</div>
                    <div>{labels.lagnaLabel} {lagnaName}</div>
                    <div>{labels.rashiLabel} {moonSignName}</div>
                  </div>
                  {activeBhuktiData && (
                    <div style={{
                      backgroundColor: "#fffbeb",
                      border: "1px solid #d97706",
                      borderRadius: "6px",
                      padding: "3px 10px",
                      fontSize: "13px",
                      color: "#92400e",
                      textAlign: "center"
                    }}>
                      ⏳ {runningBannerLabel[validLang]}{" "}
                      {getPlanetName(activeBhuktiData.maha.planet)} {labels.mahadasha} – {getPlanetName(activeBhuktiData.bhukti)} {labels.bhukti}
                      {" "}({formatDateFromAge(birthDateStr, activeBhuktiData.bhuktiStartAge, validLang)} – {formatDateFromAge(birthDateStr, activeBhuktiData.bhuktiEndAge, validLang)})
                    </div>
                  )}
                </div>
              )}

              {/* Tabular Content */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                {pageDashas.map((maha) => {
                  const bhuktis = generateBhuktisInMahadasha(maha.planet, maha.durationYears);
                  
                  let currentAge = maha.startAge;
                  const futureBhuktis = bhuktis.map(bhukti => {
                    const bStart = currentAge;
                    const bEnd = currentAge + bhukti.years;
                    currentAge = bEnd;
                    return { ...bhukti, bStart, bEnd };
                  }).filter(b => b.bEnd > currentAgeInYears);

                  if (futureBhuktis.length === 0) return null;

                  return (
                    <div 
                      key={`${maha.planet}-${maha.startAge}`}
                      style={{ 
                        border: "1px solid #000",
                        padding: "10px 14px",
                      }}
                    >
                      {/* Mahadasha Row */}
                      <div style={{ 
                        display: "flex", 
                        justifyContent: "space-between", 
                        borderBottom: "2px dashed #000",
                        paddingBottom: "6px",
                        marginBottom: "8px"
                      }}>
                        <div style={{ fontSize: "17px", fontWeight: "bold" }}>
                          {getPlanetName(maha.planet)} {labels.mahadasha}
                        </div>
                        <div style={{ fontSize: "15px", fontWeight: "bold" }}>
                          {formatDateFromAge(birthDateStr, maha.startAge, validLang)} — {formatDateFromAge(birthDateStr, maha.endAge, validLang)}
                        </div>
                      </div>

                      {/* Bhukti List */}
                      <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        columnGap: "24px",
                        rowGap: "5px"
                      }}>
                        {futureBhuktis.map((bhukti, i) => {
                          const { bStart, bEnd } = bhukti;
                          const isCurrentBhukti =
                            bStart <= currentAgeInYears + 1e-6 && currentAgeInYears < bEnd - 1e-6;

                          return (
                            <div 
                              key={`${bhukti.planet}-${i}`} 
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                borderBottom: "1px solid #eee",
                                borderLeft: isCurrentBhukti ? "3px solid #b45309" : undefined,
                                backgroundColor: isCurrentBhukti ? "#fef3c7" : undefined,
                                paddingLeft: isCurrentBhukti ? "6px" : undefined,
                                paddingRight: isCurrentBhukti ? "6px" : undefined,
                                paddingBottom: "2px"
                              }}
                            >
                              <div style={{ fontWeight: "bold", fontSize: "14px" }}>
                                {getPlanetName(bhukti.planet)} {labels.bhukti}
                              </div>
                              <div style={{ fontSize: "13px", fontFamily: "monospace", fontWeight: "bold" }}>
                                {formatDateFromAge(birthDateStr, Math.max(bStart, currentAgeInYears), validLang)} - {formatDateFromAge(birthDateStr, bEnd, validLang)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div style={{ textAlign: "center", fontSize: "15px", marginTop: "15px", borderTop: "2px solid #000", paddingTop: "8px" }}>
                <div style={{ fontWeight: "bold", fontSize: "16px" }}>{labels.shubhamastu}</div>
                {isLastPage ? (
                  <div style={{ fontSize: "14px", marginTop: "4px", fontWeight: "bold" }}>{labels.footerAuthor}</div>
                ) : (
                  <div style={{ fontSize: "13px", marginTop: "4px", fontStyle: "italic" }}>
                    {validLang === "kn" ? "(ಮುಂದುವರಿದಿದೆ...)" : validLang === "hi" ? "(क्रमशः...)" : validLang === "te" ? "(కొనసాగుతుంది...)" : validLang === "ta" ? "(தொடர்கிறது...)" : "(Continued...)"}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

DashaPdfTemplate.displayName = "DashaPdfTemplate";

