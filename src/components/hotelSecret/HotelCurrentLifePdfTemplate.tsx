import React, { forwardRef } from "react";
import type {
  AntarangaLang,
  AntarangaSecretResult
} from "../../features/hotelSecret/antarangaService";
import type { ChandraSankhyaProfile } from "../../features/hotelSecret/hotelUnknownTimeEngine";
import { PRIEST_NAME, PRIEST_PHONE } from "../../features/hotelSecret/antarangaService";

export interface HotelCurrentLifePdfProps {
  secretResult: AntarangaSecretResult | null;
  devoteeName: string;
  birthDate: string;
  birthTime: string;
  placeName: string;
  lang: AntarangaLang;
  sankhyaProfile?: ChandraSankhyaProfile | null;
  resolvedBtrLabel?: string;
}

interface SectionLabels {
  banner: string;
  title: string;
  subtitle: string;
  nativeLabel: string;
  dobLabel: string;
  placeLabel: string;
  rashiLabel: string;
  lagnaLabel: string;
  dashaLabel: string;
  sec1Title: string;
  sec2Title: string;
  shaniLabel: string;
  guruLabel: string;
  verdictLabel: string;
  sec3Title: string;
  sec4Title: string;
  sec5Title: string;
  moorthyLabel: string;
  luckyGemLabel: string;
  luckyDayLabel: string;
  luckyNumLabel: string;
  luckyColorDirLabel: string;
  ishtaLabel: string;
  footerBlessing: string;
}

const LABELS: Record<AntarangaLang, SectionLabels> = {
  kn: {
    banner: "॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಪ್ರಸನ್ನ • ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥",
    title: "ಪ್ರಸ್ತುತ ಜೀವನ ಸ್ಥಿತಿ & ಅಂತರಂಗ ಸತ್ಯ ವರದಿ",
    subtitle: "ಪ್ರಸ್ತುತ ಮಹಾದಶಾ • ಶನಿ-ಗುರು ಗೋಚಾರ • ಇಂದಿನ ತಾರಾಬಲ & ಅದೃಷ್ಟ ಮಾರ್ಗದರ್ಶನ",
    nativeLabel: "ಭಕ್ತರ ಹೆಸರು",
    dobLabel: "ಜನನ ದಿನಾಂಕ & ಸಮಯ",
    placeLabel: "ಜನನ ಸ್ಥಳ",
    rashiLabel: "ಚಂದ್ರ ರಾಶಿ & ನಕ್ಷತ್ರ",
    lagnaLabel: "ಜನ್ಮ ಲಗ್ನ",
    dashaLabel: "ಪ್ರಸ್ತುತ ಮಹಾದಶಾ-ಭುಕ್ತಿ",
    sec1Title: "೧. ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ (ದಶಾ & ದೈವಿಕ ಶಕ್ತಿ)",
    sec2Title: "೨. ಪ್ರಸ್ತುತ ಶನಿ & ಗುರು ಗೋಚಾರ ಪ್ರಭಾವ ಹಾಗೂ ತಕ್ಷಣದ ತಿರುಗುಬಿಂದುವಿನ ನಿರ್ಣಯ",
    shaniLabel: "ಶನಿ ಗೋಚಾರ ಸ್ಥಿತಿ",
    guruLabel: "ಗುರು ಬಲ ಸ್ಥಿತಿ",
    verdictLabel: "ತಕ್ಷಣದ ತಿರುವು & ಮಾರ್ಗದರ್ಶನ",
    sec3Title: "೩. ಪ್ರಸ್ತುತ ವರ್ಷದ ಪ್ರಮುಖ ಫಲ, ಸುವರ್ಣ ಅವಕಾಶ & ಎಚ್ಚರಿಕೆ",
    sec4Title: "೪. ಅಂತರಂಗದ ಆಳದ ಸತ್ಯ & ಆಂತರಿಕ ಮನೋಬಲ",
    sec5Title: "೫. ದೈವಿಕ ಅದೃಷ್ಟ ಅಂಶಗಳು, ಮೂರ್ತಿ ನಿರ್ಣಯ & ಸಂಖ್ಯಾ ಶಾಸ್ತ್ರ",
    moorthyLabel: "ಮೂರ್ತಿ ನಿರ್ಣಯ",
    luckyGemLabel: "ಶುಭ ರತ್ನ",
    luckyDayLabel: "ಶುಭ ವಾರ",
    luckyNumLabel: "ಶುಭ ಸಂಖ್ಯೆ",
    luckyColorDirLabel: "ಶುಭ ಬಣ್ಣ & ದಿಕ್ಕು",
    ishtaLabel: "ಇಷ್ಟ ದೇವತೆ",
    footerBlessing: `ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ದೈವಜ್ಞ ಪೀಠ • ${PRIEST_NAME} (${PRIEST_PHONE})`
  },
  en: {
    banner: "|| SRI KSHETRA GOKARNA MAHABALESHWARA • BAGGONA PANCHANGA ||",
    title: "Currently What Is Happening — Present Life & Transit Report",
    subtitle: "Active Vimshottari Mahadasha • Shani & Guru Gochara • Immediate Turning Point & Lucky Blueprint",
    nativeLabel: "Native Name",
    dobLabel: "Birth Date & Time",
    placeLabel: "Birth Place",
    rashiLabel: "Moon Rashi & Nakshatra",
    lagnaLabel: "Janma Lagna",
    dashaLabel: "Active Mahadasha & Bhukti",
    sec1Title: "1. Currently What Is Happening (Present Mahadasha & Cosmic Energy)",
    sec2Title: "2. Current Saturn (Shani) & Jupiter (Guru) Transits + Immediate Verdict",
    shaniLabel: "Saturn Transit Status",
    guruLabel: "Jupiter Bala Status",
    verdictLabel: "Immediate Turning Point Verdict",
    sec3Title: "3. Current Year Outlook, Golden Opportunity & Caution",
    sec4Title: "4. Deeper Antaranga Soul Truth & Subconscious Strengths",
    sec5Title: "5. Divine Lucky Blueprint, Moorthy Nirnaya & Sankhya Alignments",
    moorthyLabel: "Moorthy Nirnaya",
    luckyGemLabel: "Lucky Gemstone",
    luckyDayLabel: "Auspicious Day",
    luckyNumLabel: "Lucky Number",
    luckyColorDirLabel: "Color & Direction",
    ishtaLabel: "Ishta Devata",
    footerBlessing: `Sri Kshetra Gokarna Baggona Panchanga Sanctum • ${PRIEST_NAME} (${PRIEST_PHONE})`
  },
  hi: {
    banner: "॥ श्री क्षेत्र गोकर्ण महाबलेश्वर प्रसन्न • बग्गोण पंचांग ॥",
    title: "वर्तमान जीवन स्थिति एवं गोचर फल रिपोर्ट",
    subtitle: "सक्रिय विंशोत्तरी महादशा • शनि-गुरु गोचर • तात्कालिक मोड़ एवं शुभ उपाय",
    nativeLabel: "नाम",
    dobLabel: "जन्म तिथि व समय",
    placeLabel: "जन्म स्थान",
    rashiLabel: "चंद्र राशि व नक्षत्र",
    lagnaLabel: "जन्म लग्न",
    dashaLabel: "वर्तमान महादशा-भुक्ति",
    sec1Title: "१. वर्तमान में जीवन में क्या चल रहा है (महादशा व ऊर्जा स्तर)",
    sec2Title: "२. वर्तमान शनि व गुरु गोचर प्रभाव तथा तात्कालिक निर्णय",
    shaniLabel: "शनि गोचर स्थिति",
    guruLabel: "गुरु बल स्थिति",
    verdictLabel: "तात्कालिक मोड़ व मार्गदर्शन",
    sec3Title: "३. वर्तमान वर्ष फल, स्वर्ण अवसर एवं सावधानी",
    sec4Title: "४. अंतरंग सत्य एवं मानसिक संबल",
    sec5Title: "५. शुभ भाग्य तत्व, मूर्ति निर्णय एवं अंक शास्त्र",
    moorthyLabel: "मूर्ति निर्णय",
    luckyGemLabel: "शुभ रत्न",
    luckyDayLabel: "शुभ दिन",
    luckyNumLabel: "शुभ अंक",
    luckyColorDirLabel: "रंग व दिशा",
    ishtaLabel: "इष्ट देवता",
    footerBlessing: `श्री क्षेत्र गोकर्ण बग्गोण पंचांग दैवज्ञ पीठ • ${PRIEST_NAME} (${PRIEST_PHONE})`
  },
  te: {
    banner: "॥ శ్రీ క్షేత్ర గోకర్ణ మహాబలేశ్వర ప్రసన్న • బగ్గోణ పంచాంగం ॥",
    title: "ప్రస్తుత జీవిత పరిస్థితి & గోచార ఫలిత నివేదిక",
    subtitle: "నడుస్తున్న మహాదశ • శని-గురు గోచారం • తక్షణ మలుపు & శుభ సూచనలు",
    nativeLabel: "పేరు",
    dobLabel: "జన్మ తేదీ & సమయం",
    placeLabel: "జన్మ స్థలం",
    rashiLabel: "చంద్ర రాశి & నక్షత్రం",
    lagnaLabel: "జన్మ లగ్నం",
    dashaLabel: "నడుస్తున్న మహాదశ-భుక్తి",
    sec1Title: "1. ప్రస్తుతం మీ జీవితంలో ఏమి జరుగుతోంది (దశ & గ్రహ బలం)",
    sec2Title: "2. ప్రస్తుత శని & గురు గోచార ప్రభావం మరియు తక్షణ నిర్ణయం",
    shaniLabel: "శని గోచార స్థితి",
    guruLabel: "గురు బల స్థితి",
    verdictLabel: "తక్షణ మలుపు & మార్గదర్శనం",
    sec3Title: "3. ప్రస్తుత సంవత్సర ఫలితం, సువర్ణ అవకాశం & జాగ్రత్త",
    sec4Title: "4. అంతరంగ సత్యం & అంతర్గత శక్తి",
    sec5Title: "5. శుభ అదృష్ట అంశాలు, మూర్తి నిర్ణయం & సంఖ్యాశాస్త్రం",
    moorthyLabel: "మూర్తి నిర్ణయం",
    luckyGemLabel: "శుభ రత్నం",
    luckyDayLabel: "శుభ రోజు",
    luckyNumLabel: "శుభ సంఖ్య",
    luckyColorDirLabel: "రంగు & దిశ",
    ishtaLabel: "ఇష్ట దైవం",
    footerBlessing: `శ్రీ క్షేత్ర గోకర్ణ బగ్గోణ పంచాంగం • ${PRIEST_NAME} (${PRIEST_PHONE})`
  },
  ta: {
    banner: "॥ ஸ்ரீ க்ஷேத்திர கோகர்ணம் மகாபலேஸ்வரர் அருள் • பக்கோணா பஞ்சாங்கம் ॥",
    title: "தற்போதைய வாழ்க்கை நிலை & கோசார பலன் அறிக்கை",
    subtitle: "நடப்பு மகா தசா-புக்தி • சனி-குரு கோசாரம் • உடனடி திருப்புமுனை வழிகாட்டல்",
    nativeLabel: "பெயர்",
    dobLabel: "பிறந்த தேதி & நேரம்",
    placeLabel: "பிறந்த இடம்",
    rashiLabel: "சந்திர ராசி & நட்சத்திரம்",
    lagnaLabel: "ஜென்ம லக்னம்",
    dashaLabel: "நடப்பு மகா தசா-புக்தி",
    sec1Title: "1. தற்போது வாழ்க்கையில் என்ன நடக்கிறது (தசா & கிரக ஆற்றல்)",
    sec2Title: "2. தற்போதைய சனி & குரு கோசார பலனும் உடனடித் தீர்வும்",
    shaniLabel: "சனி கோசார நிலை",
    guruLabel: "குரு பல நிலை",
    verdictLabel: "உடனடி திருப்புமுனை வழிகாட்டல்",
    sec3Title: "3. நடப்பு ஆண்டு பலன், பொன்னான வாய்ப்பு & எச்சரிக்கை",
    sec4Title: "4. அந்தரங்க உண்மை & உள்மன வலிமை",
    sec5Title: "5. அதிர்ஷ்ட அம்சங்கள், மூர்த்தி நிர்ணயம் & எண் கணிதம்",
    moorthyLabel: "மூர்த்தி நிர்ணயம்",
    luckyGemLabel: "அதிர்ஷ்ட ரத்தினம்",
    luckyDayLabel: "சுப நாள்",
    luckyNumLabel: "அதிர்ஷ்ட எண்",
    luckyColorDirLabel: "நிறம் & திசை",
    ishtaLabel: "இஷ்ட தெய்வம்",
    footerBlessing: `ஸ்ரீ கோகர்ணம் பக்கோணா பஞ்சாங்க பீடம் • ${PRIEST_NAME} (${PRIEST_PHONE})`
  },
  ml: {
    banner: "॥ ശ്രീ ഗോകർണം മഹാബലേശ്വര പ്രസന്ന • ബഗ്ഗോണ പഞ്ചാംഗം ॥",
    title: "ഇപ്പോഴത്തെ ജീവിതാവസ്ഥ & ഗോചാര ഫല റിപ്പോർട്ട്",
    subtitle: "നിലവിലെ മഹാദശ-അപഹാരം • ശനി-ഗുരു ഗോചാരം • ഉടനടി വഴിത്തിരിവ്",
    nativeLabel: "പേര്",
    dobLabel: "ജനനത്തീയതിയും സമയവും",
    placeLabel: "ജനനസ്ഥലം",
    rashiLabel: "ചന്ദ്ര രാശി & നക്ഷത്രം",
    lagnaLabel: "ജന്മ ലഗ്നം",
    dashaLabel: "നിലവിലെ മഹാദശ-അപഹാരം",
    sec1Title: "1. ഇപ്പോൾ ജീവിതത്തിൽ എന്താണ് സംഭവിക്കുന്നത്",
    sec2Title: "2. ശനി & ഗുരു ഗോചാര സ്വാധീനവും പ്രധാന നിർദ്ദേശവും",
    shaniLabel: "ശനി ഗോചാര നില",
    guruLabel: "ഗുരു ബലം",
    verdictLabel: "ഇപ്പോഴത്തെ പ്രധാന വഴിത്തിരിവ്",
    sec3Title: "3. ഈ വർഷത്തെ പ്രധാന ഫലം, സുവർണ്ണ അവസരം & ജാഗ്രത",
    sec4Title: "4. അന്തരംഗ സത്യം & ആത്മശക്തി",
    sec5Title: "5. ഭാഗ്യ ഘടകങ്ങൾ, മൂർത്തി നിർണ്ണയം & സംഖ്യാശാസ്ത്രം",
    moorthyLabel: "മൂർത്തി നിർണ്ണയം",
    luckyGemLabel: "ഭാഗ്യരത്നം",
    luckyDayLabel: "ശുഭ ദിനം",
    luckyNumLabel: "ഭാഗ്യ നമ്പർ",
    luckyColorDirLabel: "നിറവും ദിശയും",
    ishtaLabel: "ഇഷ്ടദേവത",
    footerBlessing: `ശ്രീ ഗോകർണം ബഗ്ഗോണ പഞ്ചാംഗം • ${PRIEST_NAME} (${PRIEST_PHONE})`
  },
  mr: {
    banner: "॥ श्री क्षेत्र गोकर्ण महाबळेश्वर प्रसन्न • बग्गोण पंचांग ॥",
    title: "सध्याची जीवन स्थिती आणि गोचर फल अहवाल",
    subtitle: "चालू विंशोत्तरी महादशा • शनि-गुरु गोचर • तात्काळ वळण व शुभ मार्गदर्शन",
    nativeLabel: "नाव",
    dobLabel: "जन्मतारीख व वेळ",
    placeLabel: "जन्मस्थान",
    rashiLabel: "चंद्र राशी व नक्षत्र",
    lagnaLabel: "जन्म लग्न",
    dashaLabel: "चालू महादशा-अंतर्दशा",
    sec1Title: "१. सध्या जीवनात नेमके काय घडत आहे (दशा व ऊर्जा)",
    sec2Title: "२. चालू शनि व गुरु गोचर प्रभाव आणि तात्काळ निर्णय",
    shaniLabel: "शनि गोचर स्थिती",
    guruLabel: "गुरु बळ स्थिती",
    verdictLabel: "तात्काळ वळण व मार्गदर्शन",
    sec3Title: "३. चालू वर्षाचे मुख्य फळ, सुवर्ण संधी आणि सावधगिरी",
    sec4Title: "४. अंतरंग सत्य व मानसिक सामर्थ्य",
    sec5Title: "५. शुभ भाग्य घटक, मूर्ती निर्णय व अंकशास्त्र",
    moorthyLabel: "मूर्ती निर्णय",
    luckyGemLabel: "शुभ रत्न",
    luckyDayLabel: "शुभ वार",
    luckyNumLabel: "शुभ अंक",
    luckyColorDirLabel: "रंग व दिशा",
    ishtaLabel: "इष्ट देवता",
    footerBlessing: `श्री क्षेत्र गोकर्ण बग्गोण पंचांग पीठ • ${PRIEST_NAME} (${PRIEST_PHONE})`
  }
};

export const HotelCurrentLifePdfTemplate = forwardRef<HTMLDivElement, HotelCurrentLifePdfProps>(
  ({ secretResult, devoteeName, birthDate, birthTime, placeName, lang, sankhyaProfile, resolvedBtrLabel }, ref) => {
    if (!secretResult) return null;
    const t = LABELS[lang] || LABELS.en;
    const voltage = secretResult.cosmicVoltage;
    const yr1 = secretResult.fiveYearPreview?.year1;
    const lucky = secretResult.luckyElements;
    const moorthy = secretResult.moorthyNirnaya;
    const tarabala = secretResult.todayLiveTarabala;

    return (
      <div
        ref={ref}
        id="hotel-current-life-pdf-render"
        style={{
          width: "794px",
          backgroundColor: "#FFFDF7",
          color: "#1c1917",
          padding: "28px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          fontFamily:
            lang === "kn"
              ? "'Noto Serif Kannada', 'Noto Sans Kannada', sans-serif"
              : lang === "hi" || lang === "mr"
                ? "'Noto Sans Devanagari', sans-serif"
                : lang === "te"
                  ? "'Noto Sans Telugu', sans-serif"
                  : lang === "ta"
                    ? "'Noto Sans Tamil', sans-serif"
                    : "'Outfit', sans-serif"
        }}
      >
        {/* Sacred Header */}
        <div
          className="pdf-section"
          style={{
            border: "2px solid #D4AF37",
            borderRadius: "14px",
            backgroundColor: "#FFF8E7",
            padding: "20px",
            textAlign: "center"
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: 800, color: "#92400e", letterSpacing: "0.05em" }}>
            {t.banner}
          </div>
          <h1 style={{ fontSize: "22px", fontWeight: 900, color: "#451a03", margin: "8px 0 4px" }}>
            {t.title}
          </h1>
          <div style={{ fontSize: "12px", fontWeight: 600, color: "#78350f" }}>
            {t.subtitle}
          </div>
        </div>

        {/* Native Summary Table */}
        <div
          className="pdf-section"
          style={{
            border: "1.5px solid #e7d3a3",
            borderRadius: "12px",
            backgroundColor: "#FFFFFF",
            padding: "16px"
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <tbody>
              <tr>
                <td style={{ padding: "6px", fontWeight: 700, color: "#78350f", width: "30%" }}>{t.nativeLabel}:</td>
                <td style={{ padding: "6px", fontWeight: 800 }}>{secretResult.devoteeName || devoteeName}</td>
                <td style={{ padding: "6px", fontWeight: 700, color: "#78350f", width: "25%" }}>{t.dobLabel}:</td>
                <td style={{ padding: "6px" }}>
                  {birthDate} • {birthTime}
                  {resolvedBtrLabel ? ` (${resolvedBtrLabel})` : ""}
                </td>
              </tr>
              <tr>
                <td style={{ padding: "6px", fontWeight: 700, color: "#78350f" }}>{t.placeLabel}:</td>
                <td style={{ padding: "6px" }}>{placeName}</td>
                <td style={{ padding: "6px", fontWeight: 700, color: "#78350f" }}>{t.lagnaLabel}:</td>
                <td style={{ padding: "6px", fontWeight: 700 }}>{secretResult.lagnaSignName}</td>
              </tr>
              <tr>
                <td style={{ padding: "6px", fontWeight: 700, color: "#78350f" }}>{t.rashiLabel}:</td>
                <td style={{ padding: "6px", fontWeight: 700 }}>
                  {secretResult.moonSignName} • {secretResult.nakshatraName} (Pada {secretResult.moonPada})
                </td>
                <td style={{ padding: "6px", fontWeight: 700, color: "#78350f" }}>{t.dashaLabel}:</td>
                <td style={{ padding: "6px", fontWeight: 800, color: "#92400e" }}>{secretResult.runningDashaText}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 1: Present Mahadasha & Energy */}
        {voltage && (
          <div
            className="pdf-section"
            style={{
              border: "1.5px solid #D4AF37",
              borderRadius: "12px",
              backgroundColor: "#FFFBEB",
              padding: "16px"
            }}
          >
            <h2 style={{ fontSize: "15px", fontWeight: 900, color: "#78350f", margin: "0 0 8px" }}>
              {t.sec1Title}
            </h2>
            <div style={{ fontSize: "13px", fontWeight: 800, color: "#15803d", marginBottom: "6px" }}>
              {voltage.energyLabel} ({voltage.energyScore}%) — {voltage.activeMahadasha} / {voltage.activeBhukti} ({voltage.dashaPeriodText})
            </div>
            <p style={{ fontSize: "12.5px", lineHeight: 1.6, margin: 0 }}>{voltage.energyDesc}</p>
          </div>
        )}

        {/* Section 2: Saturn & Jupiter Gochara */}
        {voltage && (
          <div
            className="pdf-section"
            style={{
              border: "1.5px solid #e7d3a3",
              borderRadius: "12px",
              backgroundColor: "#FFFFFF",
              padding: "16px"
            }}
          >
            <h2 style={{ fontSize: "15px", fontWeight: 900, color: "#78350f", margin: "0 0 10px" }}>
              {t.sec2Title}
            </h2>
            <div style={{ marginBottom: "8px", fontSize: "12.5px", lineHeight: 1.55 }}>
              <strong>• {t.shaniLabel}:</strong> {voltage.shaniGocharaStatus} — {voltage.shaniGocharaImpact}
            </div>
            <div style={{ marginBottom: "8px", fontSize: "12.5px", lineHeight: 1.55 }}>
              <strong>• {t.guruLabel}:</strong> {voltage.guruGocharaStatus} — {voltage.guruGocharaImpact}
            </div>
            <div
              style={{
                backgroundColor: "#FEF3C7",
                borderLeft: "4px solid #D97706",
                padding: "10px 12px",
                fontSize: "12.5px",
                lineHeight: 1.55
              }}
            >
              <strong>{t.verdictLabel}:</strong> {voltage.turningPointVerdict}
            </div>
          </div>
        )}

        {/* Section 3: Current Year Outlook & Today's Live Tarabala */}
        {(yr1 || tarabala) && (
          <div
            className="pdf-section"
            style={{
              border: "1.5px solid #e7d3a3",
              borderRadius: "12px",
              backgroundColor: "#FFFFFF",
              padding: "16px"
            }}
          >
            <h2 style={{ fontSize: "15px", fontWeight: 900, color: "#78350f", margin: "0 0 8px" }}>
              {t.sec3Title}
            </h2>
            {tarabala && (
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#92400e", marginBottom: "8px" }}>
                ✨ {tarabala.energyBadge}: {tarabala.headline} — {tarabala.guidanceText}
              </div>
            )}
            {yr1 && (
              <div style={{ fontSize: "12.5px", lineHeight: 1.55 }}>
                <p style={{ margin: "0 0 6px" }}>
                  <strong>{yr1.gregorianRange} ({yr1.samvatsaraName}) — {yr1.vitalityScore}%:</strong> {yr1.headline}
                </p>
                <p style={{ margin: "0 0 4px" }}>• {yr1.turningPointSeason}</p>
                <p style={{ margin: "0 0 4px", color: "#166534" }}>✓ {yr1.goldenOpportunity}</p>
                <p style={{ margin: 0, color: "#9f1239" }}>⚠ {yr1.cautionAlert}</p>
              </div>
            )}
          </div>
        )}

        {/* Section 4: Antaranga Soul Truth */}
        <div
          className="pdf-section"
          style={{
            border: "1.5px solid #e7d3a3",
            borderRadius: "12px",
            backgroundColor: "#FFFDF9",
            padding: "16px"
          }}
        >
          <h2 style={{ fontSize: "15px", fontWeight: 900, color: "#78350f", margin: "0 0 8px" }}>
            {t.sec4Title}
          </h2>
          <p style={{ fontSize: "12.5px", lineHeight: 1.6, margin: "0 0 8px" }}>{secretResult.paragraph1}</p>
          <p style={{ fontSize: "12.5px", lineHeight: 1.6, margin: 0 }}>{secretResult.paragraph2}</p>
        </div>

        {/* Section 5: Lucky Blueprint & Sankhya */}
        <div
          className="pdf-section"
          style={{
            border: "1.5px solid #D4AF37",
            borderRadius: "12px",
            backgroundColor: "#FFF8E7",
            padding: "16px"
          }}
        >
          <h2 style={{ fontSize: "15px", fontWeight: 900, color: "#78350f", margin: "0 0 8px" }}>
            {t.sec5Title}
          </h2>
          <div style={{ fontSize: "12.5px", lineHeight: 1.6 }}>
            {moorthy && (
              <div>
                <strong>{t.moorthyLabel}:</strong> {moorthy.moorthyName} — {moorthy.description}
              </div>
            )}
            {lucky && (
              <div>
                <strong>{t.luckyGemLabel}:</strong> {lucky.gemstone} •{" "}
                <strong>{t.luckyDayLabel}:</strong> {lucky.luckyDay} •{" "}
                <strong>{t.luckyNumLabel}:</strong> {lucky.luckyNumber} •{" "}
                <strong>{t.luckyColorDirLabel}:</strong> {lucky.luckyColor} ({lucky.luckyDirection}) •{" "}
                <strong>{t.ishtaLabel}:</strong> {lucky.ishtaDevata}
              </div>
            )}
            {sankhyaProfile && (
              <div style={{ marginTop: "6px" }}>
                <strong>Mulank {sankhyaProfile.mulank} • Bhagyank {sankhyaProfile.bhagyank}:</strong>{" "}
                {sankhyaProfile.rulingPlanet} • {sankhyaProfile.coreStrengths}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            fontSize: "11px",
            fontWeight: 700,
            color: "#78350f",
            borderTop: "1px solid #e7d3a3",
            paddingTop: "10px"
          }}
        >
          {t.footerBlessing}
        </div>
      </div>
    );
  }
);

HotelCurrentLifePdfTemplate.displayName = "HotelCurrentLifePdfTemplate";
