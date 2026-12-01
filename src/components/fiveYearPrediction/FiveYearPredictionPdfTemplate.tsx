import React, { forwardRef } from "react";
import type { FiveYearPredictionPayload } from "../../features/fiveYearPrediction/fiveYearPredictionEngine";
import {
  type SixLang,
  pick6,
  FIVE_YEAR_TEXT_6L,
  formatNumber6L
} from "../../features/fiveYearPrediction/fiveYearLocale";

interface Props {
  data: FiveYearPredictionPayload | null;
}

export const FiveYearPredictionPdfTemplate = forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  if (!data) return null;

  const lang = data.targetLanguage;
  const isKn = lang === "kn";
  const isMr = lang === "mr";
  const isHi = lang === "hi";
  const isTe = lang === "te";
  const isTa = lang === "ta";

  const age = data.ageYears ?? (data.ageCategory === "child" ? 10 : 30);
  const isInfant = age < 2;
  const isChild = age < 13;
  const isAdolescent = age >= 13 && age < 18;
  const isMinor = age < 18;

  const getFontFamily = (l: SixLang): string => {
    switch (l) {
      case "kn":
        return `'Noto Serif Kannada', 'Noto Sans Kannada', serif, sans-serif`;
      case "mr":
      case "hi":
        return `'Noto Sans Devanagari', 'Noto Serif Devanagari', serif, sans-serif`;
      case "te":
        return `'Noto Sans Telugu', serif, sans-serif`;
      case "ta":
        return `'Noto Sans Tamil', serif, sans-serif`;
      case "en":
      default:
        return `'Outfit', 'Cinzel', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;
    }
  };

  const activeFontFamily = getFontFamily(lang);
  const t = (key: string) => pick6(FIVE_YEAR_TEXT_6L[key], lang);

  // Styling Constants matching Premium PDF V1 (PdfTemplate.tsx)
  const solidBgClass = "bg-orange-50";
  const textColorClass = "text-amber-950";
  const borderColorClass = "border-amber-700/40";
  const primaryColorClass = "text-amber-800";
  const sectionClass = "pdf-section px-12 py-6 relative";

  // Traditional Sacred Invocations
  const sacredInvocation = isKn
    ? "॥ ಶ್ರೀ ಮಹಾಗಣಪತಯೇ ನಮಃ • ಶ್ರೀ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರಾಯ ನಮಃ • ಶ್ರೀ ಕುಲದೇವತಾಯೈ ನಮಃ ॥"
    : isMr
      ? "॥ श्री महागणपतये नमः • श्री गोकर्ण महाबळेश्वराय नमः • श्री कुलदेवतायै नमः ॥"
      : isHi
        ? "॥ श्री महागणपतये नमः • श्री गोकर्ण महाबलेश्वर स्वामी नमो नमः • श्री कुलदेवतायै नमः ॥"
        : isTe
          ? "॥ శ్రీ మహాగణపతయే నమః • శ్రీ గోకర్ణ మహాబలేశ్వరాయ నమః ॥"
          : isTa
            ? "॥ ஸ்ரீ மகா கணபதியே நமஹ • ஸ்ரீ கோகர்ண மகாபலேஸ்வராய நமஹ ॥"
            : "|| OM SRI MAHAGANAPATAYE NAMAHA • SRI GOKARNA MAHABALESHWARAYA NAMAHA ||";

  // Chapter Header & Inquest Helpers matching Premium PDF V1
  const getChapterHeaderData = (
    chapterNum: number,
    defaultKnTitle: string,
    defaultEnTitle: string,
    currentTitle?: string
  ) => {
    const knDigits = ["೦", "೧", "೨", "೩", "೪", "೫", "೬", "೭", "೮", "೯", "೧೦", "೧೧", "೧೨"];
    const hiDigits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९", "१०", "११", "१२"];
    const teDigits = ["౦", "౧", "౨", "౩", "౪", "౫", "౬", "౭", "౮", "౯", "౧౦", "౧౧", "౧౨"];
    const taDigits = ["௦", "௧", "௨", "௩", "௪", "௫", "௬", "௭", "௮", "௯", "௰", "௰௧", "௰௨"];
    let badgeText = "";
    if (isKn) badgeText = `ಅಧ್ಯಾಯ ${knDigits[chapterNum] || chapterNum}`;
    else if (isMr || isHi) badgeText = `अध्याय ${hiDigits[chapterNum] || chapterNum}`;
    else if (isTe) badgeText = `అధ్యాయం ${teDigits[chapterNum] || chapterNum}`;
    else if (isTa) badgeText = `அத்தியாயம் ${taDigits[chapterNum] || chapterNum}`;
    else badgeText = `Chapter ${chapterNum}`;

    const rawTitle = (currentTitle || (isKn ? defaultKnTitle : defaultEnTitle)).trim();
    const cleanedTitle = rawTitle.replace(/^(ಅಧ್ಯಾಯ|अध्याय|అధ్యాయం|அத்தியாயம்|Chapter)\s*[\d೦-೯०-९IIVX]+[\s:,\.\-–—|]+/iu, "").trim();

    return {
      badge: badgeText,
      fullTitle: `${badgeText}: ${cleanedTitle || rawTitle}`
    };
  };

  const renderChapterBanner = (
    chapterNum: number,
    icon: string,
    defaultKn: string,
    defaultEn: string,
    currentTitle?: string
  ) => {
    const { badge, fullTitle } = getChapterHeaderData(chapterNum, defaultKn, defaultEn, currentTitle);
    return (
      <div className="border-b-2 border-amber-700/40 pb-4 mb-8 relative">
        <div className="flex items-center justify-between gap-4 mb-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-800/10 text-amber-900 rounded-full border border-amber-800/30">
            <span className="text-amber-800 text-sm">{icon}</span>
            <span className="text-xs font-black tracking-normal uppercase" style={{ letterSpacing: 'normal' }}>
              {badge}
            </span>
          </div>
          <div className="flex items-center gap-2 text-amber-800/60 text-sm font-serif">
            <span>❖</span>
            <span className="h-px w-12 bg-amber-700/30" />
            <span>ॐ</span>
          </div>
        </div>
        <h2 className="text-3xl font-extrabold text-amber-950 font-serif tracking-normal leading-relaxed break-words">
          {fullTitle}
        </h2>
      </div>
    );
  };

  const renderContemplationRibbon = (
    icon: string,
    labelKn: string,
    labelEn: string,
    questionText?: string,
    labelMr?: string,
    labelHi?: string,
    labelTe?: string,
    labelTa?: string
  ) => {
    if (!questionText) return null;
    let label = labelEn;
    if (isKn) label = labelKn;
    else if (isMr) label = labelMr || labelKn;
    else if (isHi) label = labelHi || labelKn;
    else if (isTe) label = labelTe || labelKn;
    else if (isTa) label = labelTa || labelKn;

    return (
      <div className="rounded-xl border-2 border-amber-700/30 bg-gradient-to-r from-amber-100/90 via-orange-50/80 to-amber-100/90 p-5 mb-8 shadow-xs relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2 text-amber-900 text-xs font-black tracking-normal uppercase" style={{ letterSpacing: 'normal' }}>
          <span className="text-amber-800">{icon}</span>
          <span>{label}</span>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-xl text-amber-800 leading-none pt-0.5">❖</span>
          <p className="text-lg font-bold text-amber-950 leading-relaxed font-serif italic break-words">
            {questionText}
          </p>
        </div>
      </div>
    );
  };

  const paragraphSubheadingsKn = [
    "೧. ಪ್ರಮುಖ ಜೀವನ ತಿರುವು ಹಾಗೂ ಕರ್ಮಗತಿ",
    "೨. ವೃತ್ತಿ, ಆರ್ಥಿಕತೆ & ಕೌಟುಂಬಿಕ ಬೆಳವಣಿಗೆ",
    "೩. ದೈವಿಕ ರಕ್ಷಾ ಕವಚ ಹಾಗೂ ಶಾಸ್ತ್ರೋಕ್ತ ಪರಿಹಾರ"
  ];
  const paragraphSubheadingsMr = [
    "१. महत्त्वाचे जीवन वळण व कर्मगती",
    "२. व्यवसाय, आर्थिक प्रगती व कौटुंबिक सौख्य",
    "३. दैवी रक्षा कवच व शास्त्रोक्त उपाय"
  ];
  const paragraphSubheadingsHi = [
    "१. प्रमुख जीवन मोड़ एवं कर्मगति",
    "२. कार्यक्षेत्र, आर्थिक प्रगति एवं पारिवारिक सौहार्द",
    "३. दैवीय रक्षा कवच एवं शास्त्रोक्त उपाय"
  ];
  const paragraphSubheadingsTe = [
    "1. ముఖ్యమైన జీవిత మలుపు & కర్మగతి",
    "2. వృత్తి, ఆర్థికాభివృద్ధి & కుటుంబ సౌఖ్యం",
    "3. దైవ రక్షా కవచం & శాస్త్రోక్త పరిహారం"
  ];
  const paragraphSubheadingsTa = [
    "1. முக்கிய வாழ்க்கை திருப்புமுனை & கர்மகதி",
    "2. தொழில், பொருளாதார வளர்ச்சி & குடும்ப அமைதி",
    "3. தெய்வ ரக்ஷா கவசம் & சாஸ்திர பரிகாரம்"
  ];
  const paragraphSubheadingsEn = [
    "1. Major Life Direction Shift & Karmic Arc",
    "2. Career, Wealth & Family Evolution",
    "3. Divine Protection Shield & Remedial Guidance"
  ];

  const getParagraphSubheading = (pIdx: number, l: SixLang): string => {
    if (pIdx === 1) {
      if (isInfant) {
        switch (l) {
          case "kn": return "೨. ಶಿಶು ಬೆಳವಣಿಗೆ, ಸಂವೇದನೆ & ವಾತ್ಸಲ್ಯ ರಕ್ಷೆ";
          case "mr": return "२. बालसंगोपन, बोबडे बोल व वात्सल्य रक्षा";
          case "hi": return "२. शिशु विकास, संवेदी जागृति एवं वात्सल्य रक्षा";
          case "te": return "2. శిశు ఎదుగుదల, స్పర్శ జ్ఞానం & వాత్సల్య రక్ష";
          case "ta": return "2. குழந்தை வளர்ச்சி, உணர்ச்சி நிலை & தாய் பாசம்";
          case "en":
          default:
            return "2. Pediatric Vitality, Sensory Milestones & Parental Warmth";
        }
      }
      if (isChild) {
        switch (l) {
          case "kn": return "೨. ವಿದ್ಯಾಭ್ಯಾಸ, ಪ್ರತಿಭೆ & ಬೌದ್ಧಿಕ ವಿಕಾಸ";
          case "mr": return "२. शिक्षण, सुप्त गुण व बौद्धिक विकास";
          case "hi": return "२. शिक्षा, नैसर्गिक प्रतिभा एवं बौद्धिक विकास";
          case "te": return "2. విద్యాభ్యాసం, ప్రతిభ & మేధో వికాసం";
          case "ta": return "2. கல்வி, திறமை & அறிவு வளர்ச்சி";
          case "en":
          default:
            return "2. Academic Foundations, Creative Talents & Cognitive Growth";
        }
      }
      if (isAdolescent) {
        switch (l) {
          case "kn": return "೨. ಉನ್ನತ ವ್ಯಾಸಂಗ, ಕೌಶಲ್ಯ ಹಾಗೂ ವ್ಯಕ್ತಿತ್ವ ವಿಕಾಸ";
          case "mr": return "२. उच्च शिक्षण, कौशल्य व व्यक्तिमत्त्व विकास";
          case "hi": return "२. उच्च शिक्षा, कौशल संवर्धन एवं व्यक्तित्व विकास";
          case "te": return "2. ఉన్నత విద్య, నైపుణ్యాలు & వ్యక్తిత్వ వికాసం";
          case "ta": return "2. உயர்கல்வி, புதிய திறன்கள் & ஆளுமை வளர்ச்சி";
          case "en":
          default:
            return "2. Advanced Academics, Technical Skills & Identity Growth";
        }
      }
    }

    switch (l) {
      case "kn": return paragraphSubheadingsKn[pIdx] || "";
      case "mr": return paragraphSubheadingsMr[pIdx] || "";
      case "hi": return paragraphSubheadingsHi[pIdx] || "";
      case "te": return paragraphSubheadingsTe[pIdx] || "";
      case "ta": return paragraphSubheadingsTa[pIdx] || "";
      case "en":
      default:
        return paragraphSubheadingsEn[pIdx] || "";
    }
  };

  const getStatusBadgeClass = (status?: "favorable" | "good" | "moderate" | "caution") => {
    switch (status) {
      case "favorable":
      case "good":
        return "bg-emerald-100 text-emerald-950 border border-emerald-400 font-black";
      case "caution":
        return "bg-rose-100 text-rose-950 border border-rose-400 font-black";
      case "moderate":
      default:
        return "bg-amber-100 text-amber-950 border border-amber-400 font-black";
    }
  };

  return (
    <div
      ref={ref}
      id="five-year-prediction-pdf-container"
      style={{
        width: "900px",
        boxSizing: "border-box",
        height: "max-content",
        fontFamily: activeFontFamily,
        letterSpacing: "normal"
      }}
      className={`${solidBgClass} ${textColorClass} font-serif leading-relaxed select-none relative overflow-hidden`}
    >
      {/* ── Ornate Continuous Double Border Frame (Matching Premium PDF V1) ── */}
      <div className={`absolute inset-6 border-[3px] ${borderColorClass} pointer-events-none rounded-sm opacity-90`} />
      <div className={`absolute inset-8 border border-dashed ${borderColorClass} pointer-events-none opacity-60`} />

      {/* ── COVER / HEADER SECTION ────────────────────────────────────────── */}
      <div data-section="cover" className="pdf-section text-center px-12 pt-8 pb-6 relative z-10">
        <p className="text-xs font-semibold text-amber-900/80 tracking-normal uppercase mb-3" style={{ letterSpacing: 'normal' }}>
          {sacredInvocation}
        </p>

        <div className="inline-block relative px-10 py-3 mb-4 rounded-lg border-y-2 border-amber-700/45 bg-amber-100/25">
          <h1 className={`text-4xl font-extrabold ${primaryColorClass} leading-relaxed tracking-normal font-serif break-words`}>
            {t("docTitle")}
          </h1>
        </div>

        <p className="text-2xl italic font-serif text-amber-900/90 tracking-normal leading-relaxed mb-6 break-words">
          {t("docSubtitle")}
        </p>

        <div className="flex items-center justify-center gap-6 opacity-80 mb-5">
          <div className="w-24 border-b-2 border-amber-700/60" />
          <span className="text-2xl text-amber-800 font-serif">ॐ</span>
          <div className="w-24 border-b-2 border-amber-700/60" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-amber-900">
          <span className="bg-amber-100/90 px-4 py-1.5 rounded-full border border-amber-700/30 shadow-xs break-words">
            🗓️ {formatNumber6L(data.startYear, lang)} – {formatNumber6L(data.endYear, lang)} ({formatNumber6L(5, lang)} {isKn ? "ವರ್ಷಗಳ ಮಹಾ ಭವಿಷ್ಯ ನಕ್ಷೆ" : isMr ? "वर्षांचा महा भविष्य आराखडा" : isHi ? "वर्षीय महा भविष्य खाका" : isTe ? "సంవత్సరాల మహా భవిష్య ప్రణాళిక" : isTa ? "ஆண்டுகளின் மகா எதிர்கால வழிகாட்டி" : "Years Sovereign Roadmap"})
          </span>
          <span className="bg-amber-100/90 px-4 py-1.5 rounded-full border border-amber-700/30 shadow-xs break-words">
            🏛️ {isKn ? "ಅಧಿಕೃತ ಜ್ಯೋತಿಷ್ಯ ಮುದ್ರಣ ಪ್ರಕಾಶನ • ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ" : isMr ? "अधिकृत ज्योतिष मुद्रण आवृत्ती • श्री क्षेत्र गोकर्ण" : isHi ? "आधिकारिक ज्योतिष मुद्रण संस्करण • श्री क्षेत्र गोकर्ण" : isTe ? "అధికారిక జ్యోతిష్య ముద్రణ ప్రచురణ • శ్రీ క్షేత్ర గోకర్ణ" : isTa ? "அதிகாரப்பூர்வ ஜோதிட வெளியீடு • ஸ்ரீ கோகர்ண க்ஷேத்திரம்" : "Official Consecrated Publication • Sri Kshetra Gokarna"}
          </span>
        </div>
      </div>

      {/* ── USER DETAILS BOX (Royal Gold Parchment Profile & 9-Graha Matrix) ── */}
      <div data-section="user-details" className="pdf-section w-full px-12 mb-5 relative z-10">
        <div className="relative rounded-xl border-2 border-amber-600/60 bg-amber-100/50 p-6 shadow-md overflow-hidden">
          <div className="absolute inset-2 border border-amber-700/30 rounded-lg pointer-events-none" />
          <div className="absolute inset-3 border border-dashed border-amber-700/20 rounded-lg pointer-events-none" />
          <div className="absolute top-4 left-4 text-sm text-amber-800/50 font-serif">❖</div>
          <div className="absolute top-4 right-4 text-sm text-amber-800/50 font-serif">❖</div>
          <div className="absolute bottom-4 left-4 text-sm text-amber-800/50 font-serif">❖</div>
          <div className="absolute bottom-4 right-4 text-sm text-amber-800/50 font-serif">❖</div>

          <div className="grid grid-cols-2 gap-y-6 gap-x-10 relative z-10 px-4 py-2">
            {/* Devotee Name & Age */}
            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ಜಾತಕರ ಹೆಸರು" : isMr ? "नाव" : isHi ? "नाम" : isTe ? "పేరు" : isTa ? "பெயர்" : "Devotee Name"}
              </span>
              <span className="text-2xl font-black text-amber-950 font-serif tracking-normal leading-relaxed">
                {data.devoteeName}
              </span>
            </div>

            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ವಯಸ್ಸು & ಜನ್ಮ ವಿವರ" : isMr ? "वय व जन्म तपशील" : isHi ? "आयु एवं जन्म विवरण" : isTe ? "వయస్సు & జన్మ వివరాలు" : isTa ? "வயது & பிறப்பு விவரம்" : "Age & Birth Window"}
              </span>
              <span className="text-2xl font-bold text-amber-950 font-serif tracking-normal leading-relaxed">
                {formatNumber6L(Math.round(data.ageYears), lang)} {isKn ? "ವರ್ಷ" : isMr ? "वर्षे" : isHi ? "वर्ष" : isTe ? "సం" : isTa ? "வயது" : "Yrs"} ({data.birthDateFormatted} • {data.birthTimeFormatted})
              </span>
            </div>

            {/* Janma Lagna & Moon Sign */}
            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ಜನ್ಮ ಲಗ್ನ" : isMr ? "जन्म लग्न" : isHi ? "जन्म लग्न" : isTe ? "జన్మ లగ్నం" : isTa ? "ஜென்ம லக்னம்" : "Natal Lagna"}
              </span>
              <span className="text-2xl font-bold leading-relaxed text-amber-950 font-serif tracking-normal">
                {data.lagnaRashi} ({isKn ? "ಲಗ್ನಾಧಿಪತಿ" : isMr ? "लग्नेश" : isHi ? "लग्नेश" : isTe ? "లగ్నాధిపతి" : isTa ? "லக்னாதிபதி" : "Lagna Lord"}: {data.lagnaLord})
              </span>
            </div>

            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ಚಂದ್ರ ರಾಶಿ" : isMr ? "चंद्र राशी" : isHi ? "चन्द्र राशि" : isTe ? "చంద్ర రాశి" : isTa ? "சந்திர ராசி" : "Moon Sign (Rashi)"}
              </span>
              <span className="text-2xl font-bold leading-relaxed text-amber-950 font-serif tracking-normal">
                {data.moonRashi} ({isKn ? "ರಾಶ್ಯಾಧಿಪತಿ" : isMr ? "राशीश" : isHi ? "राशीश" : isTe ? "రాశ్యాధిపతి" : isTa ? "ராசியாதிபதி" : "Rashi Lord"}: {data.moonLord})
              </span>
            </div>

            {/* Janma Nakshatra & Pada */}
            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ಜನ್ಮ ನಕ್ಷತ್ರ & ಪಾದ" : isMr ? "जन्म नक्षत्र व चरण" : isHi ? "जन्म नक्षत्र एवं चरण" : isTe ? "జన్మ నక్షత్రం & పాదం" : isTa ? "ஜென்ம நட்சத்திரம் & பாதம்" : "Nakshatra & Pada"}
              </span>
              <span className="text-2xl font-bold leading-relaxed text-amber-950 font-serif tracking-normal">
                {data.nakshatra} ({data.padaWord || (isKn ? "ಪಾದ" : isMr ? "चरण" : isHi ? "पाद" : isTe ? "పాదం" : isTa ? "பாதம்" : "Pada")} {data.nakshatraPada})
              </span>
            </div>

            {/* Janana Tithi & Vaara */}
            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ಜನ್ಮ ತಿಥಿ & ವಾರ" : isMr ? "जन्म तिथी व वार" : isHi ? "जन्म तिथि एवं वार" : isTe ? "జన్మ తిథి & వారం" : isTa ? "ஜென்ம திதி & வாரம்" : "Birth Tithi & Weekday"}
              </span>
              <span className="text-2xl font-bold leading-relaxed text-amber-950 font-serif tracking-normal">
                {[data.jananaPanchanga?.tithi, data.birthWeekday].filter(Boolean).join(" • ") || "—"}
              </span>
            </div>

            {/* Nitya Yoga & Karana */}
            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ನಿತ್ಯ ಯೋಗ & ಕರಣ" : isMr ? "नित्य योग व करण" : isHi ? "नित्य योग एवं करण" : isTe ? "నిత్య యోగం & కరణం" : isTa ? "நித்ய யோகம் & கரணம்" : "Nitya Yoga & Karana"}
              </span>
              <span className="text-2xl font-bold leading-relaxed text-amber-950 font-serif tracking-normal">
                {[data.jananaPanchanga?.yoga, data.jananaPanchanga?.karana].filter(Boolean).join(" • ") || "—"}
              </span>
            </div>

            {/* Janma Hora & Ayanamsha */}
            <div className="flex flex-col border-b border-amber-800/20 pb-3">
              <span className="text-sm font-extrabold tracking-normal text-amber-900/80 mb-1">
                {isKn ? "ಜನ್ಮ ಹೋರೆ & ಅಯನಾಂಶ" : isMr ? "जन्म होरा व अयनांश" : isHi ? "जन्म होरा एवं अयनांश" : isTe ? "జన్మ హోర & అయనాంశ" : isTa ? "ஜென்ம ஓரை & அயனாம்சம்" : "Birth Hora & Ayanamsa"}
              </span>
              <span className="text-2xl font-bold leading-relaxed text-amber-950 font-serif tracking-normal">
                {[data.janmaHora, data.jananaPanchanga?.ayanamsha].filter(Boolean).join(" • ") || "—"}
              </span>
            </div>
          </div>

          {/* 9-Graha Sphuta & Bhava Calculation Matrix */}
          {data.planetaryCalculations && data.planetaryCalculations.length > 0 && (
            <div className="mt-6 pt-5 border-t-2 border-amber-800/30 relative z-10 px-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg text-amber-800">🪐</span>
                  <h3 className="text-lg font-black text-amber-950 font-serif tracking-normal">
                    {isKn ? "ಜನ್ಮ ಕುಂಡಲಿ ನವಗ್ರಹ ಸ್ಪಷ್ಟ ಗಣಿತ & ಭಾವ ಲೆಕ್ಕಾಚಾರಗಳು"
                      : isMr ? "जन्म कुंडली नवग्रह स्पष्ट गणित व भाव हिशोब"
                        : isHi ? "जन्म कुंडली नवग्रह स्पष्ट गणित एवं भाव गणना"
                          : isTe ? "జన్మ కుండలి నవగ్రహ స్పష్ట గణితం & భావ లెక్కింపు"
                            : isTa ? "ஜென்ம ஜாதக நவகிரக ஸ்பஷ்ட கணிதம் & பாவக் கணக்கீடு"
                              : "Natal 9-Graha Sphuta & Bhava Calculations Matrix"}
                  </h3>
                </div>
                <span className="text-xs font-bold text-amber-900/80 bg-amber-200/60 px-2.5 py-0.5 rounded-md border border-amber-700/30">
                  {data.jananaPanchanga?.ayanamsha || "Lahiri Ayanamsa"}
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-amber-700/30 bg-amber-100/40 p-4 shadow-2xs">
                  <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                    <span className="text-amber-800">❖</span>
                    <span>
                      {isKn ? "ಪ್ರಶ್ನೆ: ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ನವಗ್ರಹಗಳ ಸ್ಥಿತಿ, ರಾಶಿ ಮತ್ತು ಭಾವ ಬಲ ಹೇಗಿದೆ?"
                        : isMr ? "प्रश्न: जन्म कुंडलीतील नवग्रहांची स्थिती, राशी व भाव बल कसे आहे?"
                        : isHi ? "प्रश्न: जन्म कुंडली में नवग्रहों की स्थिति, राशि एवं भाव बल कैसा है?"
                        : isTe ? "ప్రశ్న: జన్మ కుండలిలో నవగ్రహాల స్థితి, రాశి & భావ బలం ఎలా ఉంది?"
                        : isTa ? "கேள்வி: ஜாதகத்தில் நவகிரகங்களின் நிலை, ராசி மற்றும் பாவ பலம் எவ்வாறு உள்ளது?"
                        : "Question: What is the dignitary placement and house strength of natal planets?"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-amber-950 font-serif">
                    {isKn ? "ಜಾತಕರ ಜನ್ಮ ಕುಂಡಲಿಯ ನವಗ್ರಹಗಳು ವಿಶಿಷ್ಟ ನಕ್ಷತ್ರ ಮತ್ತು ರಾಶಿಗಳಲ್ಲಿ ಸ್ಥಿತವಾಗಿದ್ದು, ಜೀವನದ ಕರ್ಮ ಪ್ರಭಾವವನ್ನು ನಿರ್ಣಯಿಸುತ್ತವೆ. ಪ್ರತಿಯೊಂದು ಗ್ರಹದ ಸ್ಪಷ್ಟಾಂಶ, ಸ್ಥಾನ ಮತ್ತು ಅವಸ್ಥೆಯ ವಿವರ ಇಲ್ಲಿದೆ:"
                      : isMr ? "जातकाच्या जन्म पत्रिकेतील नवग्रह विशिष्ट नक्षत्र व राशीत स्थित असून, कर्माचे फळ निर्देशित करतात. ग्रहांची स्थिती खालीलप्रमाणे आहे:"
                      : isHi ? "जातक की जन्म कुंडली में नवग्रह विशिष्ट नक्षत्र एवं राशियों में स्थित होकर प्रारब्ध फल का निर्धारण करते हैं। ग्रहों का विवरण इस प्रकार है:"
                      : isTe ? "జాతకంలో నవగ్రహాలు విశిష్ట నక్షత్రాలు మరియు రాశులలో ఉండి జీవిత ఫలితాలను నిర్దేశిస్తాయి. గ్రహాల వివరాలు ఇక్కడ ఉన్నాయి:"
                      : isTa ? "ஜாதகத்தில் நவகிரகங்கள் குறிப்பிட்ட நட்சத்திரம் மற்றும் ராசியில் அமைந்து பலன்களைத் தருகின்றன. கிரக நிலைகள் பின்வருமாறு:"
                      : "The natal planetary positions determine the karmic contours of life. Here is the dignitary status and placement of each graha:"}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1">
                  {data.planetaryCalculations.map((p, pIdx) => (
                    <div key={p.planetName || pIdx} className="rounded-xl border border-amber-700/30 bg-white/70 p-3 shadow-2xs space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-amber-700/20 pb-1">
                        <span className="font-black text-amber-950 text-sm flex items-center gap-1 min-w-0 break-words">
                          <span className="text-amber-700 shrink-0">✦</span>
                          <span className="break-words">{p.localizedName}</span>
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
                          {p.dignity}
                        </span>
                      </div>
                      <div className="text-xs text-amber-900 font-serif space-y-0.5 break-words">
                        <p className="font-semibold text-amber-950 break-words">
                          {p.localizedRashi} ({p.degreeFormatted}) • {formatNumber6L(p.house, lang)} {isKn ? "ನೇ ಭಾವ" : isMr ? "वे भाव" : isHi ? "वें भाव" : isTe ? "వ భావం" : isTa ? "-ம் பாவம்" : "H"}
                        </p>
                        <p className="text-amber-800/80 break-words">
                          {isKn ? "ನಕ್ಷತ್ರ" : isMr ? "नक्षत्र" : isHi ? "नक्षत्र" : isTe ? "నక్షత్రం" : isTa ? "நட்சத்திரம்" : "Nakshatra"}: {p.nakshatra}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── EXECUTIVE GOLDEN HERO BOX: 5-YEAR DESTINY AT A GLANCE + TRAJECTORY SVG ── */}
      <div data-section="executive-glance" className="pdf-section w-full px-12 mb-6 relative z-10">
        <div className="relative rounded-2xl border-2 border-amber-600/80 bg-gradient-to-br from-amber-100/95 via-yellow-50/90 to-amber-100/95 p-6 shadow-md overflow-hidden">
          <div className="absolute inset-2 border border-amber-700/30 rounded-xl pointer-events-none" />
          <div className="absolute inset-3 border border-dashed border-amber-700/20 rounded-xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-700/30 pb-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-800/15 border border-amber-800/30 rounded-full text-xs font-black text-amber-950 uppercase tracking-normal" style={{ letterSpacing: 'normal' }}>
                <span>✨</span>
                <span>
                  {isKn ? "೫ ವರ್ಷಗಳ ಜೀವಮಾನದ ಸುವರ್ಣ ತಿರುವು • ತ್ವರಿತ ದರ್ಶನ"
                    : isMr ? "५ वर्षांचे सुवर्ण वळण • संक्षिप्त दृष्टीक्षेप"
                      : isHi ? "५ वर्षों का स्वर्णिम मोड़ • त्वरित दर्शन"
                        : isTe ? "5 సంవత్సరాల సువర్ణ మలుపు • సంక్షిప్త దర్శనం"
                          : isTa ? "5 ஆண்டுகளின் பொற்கால திருப்புமுனை • விரைவுப் பார்வை"
                            : "5-Year Sovereign Turnaround • At A Glance"}
                </span>
              </div>
              <span className="text-xs font-bold text-amber-900 font-serif italic">
                {data.devoteeName} • {formatNumber6L(data.startYear, lang)}–{formatNumber6L(data.endYear, lang)}
              </span>
            </div>

            {/* 5-Year Vitality Trajectory SVG Curve (At-A-Glance Chart) */}
            {data.years && data.years.length > 0 && (() => {
              const pts = data.years.slice(0, 5);
              const scores = pts.map((y) => Math.max(40, Math.min(99, Math.round(y.vitalityScore || 75))));
              const peakScore = Math.max(...scores);
              const peakIdx = scores.indexOf(peakScore);
              const xs = pts.length === 1 ? [390] : pts.map((_, idx) => 78 + idx * (624 / Math.max(1, pts.length - 1)));
              const ys = scores.map((s) => 124 - Math.round(((s - 35) / 65) * 82));
              const polyPts = xs.map((x, i) => `${x},${ys[i]}`).join(" ");
              const areaPts = `${xs[0]},132 ${polyPts} ${xs[xs.length - 1]},132`;

              return (
                <div className="rounded-xl border border-amber-700/30 bg-white/85 p-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1">
                    <span className="text-xs font-black text-amber-900">
                      📈 {isKn ? "೫ ವರ್ಷಗಳ ಭಾಗ್ಯೋದಯ ವೇಗ ರೇಖೆ (ಹಸಿರು ನಕ್ಷತ್ರ = ಸುವರ್ಣ ಶಿಖರ ವರ್ಷ)"
                        : isMr ? "५ वर्षांचा भाग्योदय प्रगती आलेख (हिरवा तारा = सुवर्ण शिखर वर्ष)"
                        : isHi ? "५-वर्षीय भाग्योदय प्रगति ग्राफ (हरा सितारा = स्वर्णिम शिखर वर्ष)"
                        : isTe ? "5 సంవత్సరాల భాగ్యోదయ వేగ రేఖ (ఆకుపచ్చ చుక్క = సువర్ణ సంవత్సరం)"
                        : isTa ? "5 ஆண்டு பாக்யோதய வளர்ச்சி வரைபடம் (பச்சை = பொற்கால உச்ச ஆண்டு)"
                        : "5-Year Fortune Velocity Curve (Emerald Star = Peak Golden Year)"}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                      ★ {pts[peakIdx]?.gregorianRange} ({formatNumber6L(peakScore, lang)}%)
                    </span>
                  </div>
                  <svg width="780" height="158" viewBox="0 0 780 158" style={{ display: "block", width: "100%", height: "auto", fontFamily: activeFontFamily }}>
                    <line x1="50" y1="42" x2="730" y2="42" stroke="#fde68a" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="50" y1="86" x2="730" y2="86" stroke="#fde68a" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="50" y1="132" x2="730" y2="132" stroke="#e5c17d" strokeWidth="1.2" />
                    <polygon points={areaPts} fill="rgba(217, 119, 6, 0.13)" />
                    <polyline points={polyPts} fill="none" stroke="#b45309" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    {pts.map((yItem, idx) => {
                      const cx = xs[idx];
                      const cy = ys[idx];
                      const isPeak = idx === peakIdx;
                      return (
                        <g key={yItem.yearIndex ?? idx}>
                          <circle cx={cx} cy={cy} r={isPeak ? 9 : 6.5} fill={isPeak ? "#15803d" : "#d97706"} stroke="#ffffff" strokeWidth="2.5" />
                          {isPeak && (
                            <text x={cx} y={Math.max(15, cy - 16)} textAnchor="middle" fill="#15803d" fontSize="13" fontWeight="800">
                              ★
                            </text>
                          )}
                          <text x={cx} y={cy - 12} textAnchor="middle" fill={isPeak ? "#14532d" : "#78350f"} fontSize="12" fontWeight="800">
                            {`${formatNumber6L(scores[idx], lang)}%`}
                          </text>
                          <text x={cx} y={149} textAnchor="middle" fill={isPeak ? "#15803d" : "#78350f"} fontSize="11.5" fontWeight="800">
                            {yItem.gregorianRange}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              );
            })()}

            {/* Highlight Summary Metric Cards (2x2 Grid for Clarity) */}
            <div className="grid grid-cols-2 gap-3 text-xs font-serif">
              <div className="rounded-xl border border-amber-700/30 bg-white/85 p-3.5 shadow-2xs">
                <span className="text-[11px] font-black text-amber-900 block mb-1">
                  🌟 {isKn ? "ಸುವರ್ಣ ಭಾಗ್ಯೋದಯ:" : isMr ? "सुवर्ण भाग्योदय:" : isHi ? "स्वर्णिम भाग्योदय:" : isTe ? "సువర్ణ భాగ్యోదయం:" : isTa ? "பொற்கால தொடக்கம்:" : "Peak Opportunity:"}
                </span>
                <p className="text-sm font-black text-amber-950 font-sans">
                  {data.macroSummary.peakGoldenYear}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-700/30 bg-emerald-50/80 p-3.5 shadow-2xs">
                <span className="text-[11px] font-black text-emerald-900 block mb-1">
                  ⚡ {isKn ? "ಪ್ರಾಣಶಕ್ತಿ ಸ್ಕೋರ್:" : isMr ? "प्राणशक्ती गुणांक:" : isHi ? "प्राणशक्ति गुणांक:" : isTe ? "ప్రాణశక్తి స్కోరు:" : isTa ? "பிராணசக்தி மதிப்பெண்:" : "Vitality Score:"}
                </span>
                <p className="text-sm font-black text-emerald-950 font-sans">
                  {data.currentLifeStatus ? `${formatNumber6L(data.currentLifeStatus.energyScore, lang)}%` : "೮೮%"} {data.currentLifeStatus?.energyMeterLabel ? `• ${data.currentLifeStatus.energyMeterLabel}` : ""}
                </p>
              </div>
              <div className="rounded-xl border border-amber-700/30 bg-white/85 p-3.5 shadow-2xs">
                <span className="text-[11px] font-black text-amber-900 block mb-1">
                  🛡️ {isKn ? "ದೈವಿಕ ರಕ್ಷಾ ಕವಚ:" : isMr ? "दैवी रक्षा कवच:" : isHi ? "दैवीय रक्षा कवच:" : isTe ? "రక్షా కవచం:" : isTa ? "ரக்ஷா கவசம்:" : "Sacred Shield:"}
                </span>
                <p className="text-xs font-bold text-amber-950 font-sans leading-relaxed">
                  {data.remedies.gemstoneRecommendation}
                </p>
              </div>
              <div className="rounded-xl border border-amber-700/30 bg-white/85 p-3.5 shadow-2xs">
                <span className="text-[11px] font-black text-amber-900 block mb-1">
                  🛕 {isKn ? "ಮುಖ್ಯ ಪರಿಹಾರ:" : isMr ? "मुख्य उपाय:" : isHi ? "मुख्य परिहार:" : isTe ? "ముఖ్య పరిహారం:" : isTa ? "முக்கிய பரிகாரம்:" : "Immediate Seva:"}
                </span>
                <p className="text-xs font-bold text-amber-950 font-sans leading-relaxed">
                  {data.currentLifeStatus?.prescribedSevaText || data.remedies.gokarnaParihara}
                </p>
              </div>
            </div>

            <div className="rounded-xl border-l-4 border-amber-700 bg-amber-50/90 px-4 py-3">
              <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                {isKn ? "೫ ವರ್ಷಗಳ ದೈವಿಕ ಧ್ಯೇಯವಾಕ್ಯ (ಆತ್ಮ ಚಿಂತನೆ):"
                  : isMr ? "५ वर्षांचे दिव्य जीवनसूत्र (आत्मचिंतन):"
                  : isHi ? "५-वर्षीय दिव्य जीवन सूत्र (आत्म चिंतन):"
                  : isTe ? "5 సంవత్సరాల దివ్య జీవన సూత్రం:"
                  : isTa ? "5 ஆண்டுகளின் தெய்வீக தாரக மந்திரம்:"
                  : "Sovereign 5-Year Destiny Axiom:"}
              </span>
              <p className="text-sm font-bold text-amber-950 font-serif italic leading-relaxed">
                "{data.macroSummary.destinyTheme}"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── 1. OPENING HOOK & CURRENT PSYCHOLOGICAL SOUL INQUEST ────────────── */}
      {data.openingHook && (
        <div data-section="opening-hook" className="pdf-section w-full px-12 mb-5 relative z-10">
          <div className="relative rounded-2xl border-2 border-amber-600/90 bg-gradient-to-br from-amber-100/95 via-yellow-50/95 to-amber-100/95 p-7 shadow-lg overflow-hidden">
            {/* Ornate double border */}
            <div className="absolute inset-2 border border-amber-700/40 rounded-xl pointer-events-none" />
            <div className="absolute inset-3 border border-dashed border-amber-700/25 rounded-xl pointer-events-none" />

            <div className="relative z-10 space-y-4">
              {/* Badge & Focus Theme */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-amber-700/30 pb-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-800/20 border border-amber-800/40 rounded-full text-xs font-black text-amber-950 uppercase tracking-normal shadow-2xs min-w-0 break-words" style={{ letterSpacing: 'normal' }}>
                  <span className="text-amber-800 text-sm shrink-0">✨</span>
                  <span className="break-words">
                    {isKn ? "ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಮನಸ್ಸನ್ನು ಆವರಿಸಿರುವ ಮುಖ್ಯ ಚಿಂತೆ & ಜ್ಯೋತಿಷ್ಯ ದರ್ಶನ"
                      : isMr ? "सध्या आपल्या मनातील मुख्य विचार व ज्योतिषीय दर्शन"
                        : isHi ? "वर्तमान में आपके मन का मुख्य चिंतन एवं ज्योतिषीय दर्शन"
                          : isTe ? "ప్రస్తుతం మీ మనస్సులోని ప్రధాన చింత & జ్యೋತಿಷ్య దర్శనం"
                            : isTa ? "தற்போது உங்கள் மனதில் உள்ள முதன்மை சிந்தனை & ஜோதிட தரிசனம்"
                              : "Current Soul Inquest & Astronomical Focus"}
                  </span>
                </div>
                <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-3 py-1 rounded-lg border border-amber-600/40 shrink-0">
                  🎯 {data.openingHook.coreFocusTheme}
                </span>
              </div>

              {/* Mind-Reading Opening Line in Royal Highlight Card */}
              <div className="p-4 rounded-xl bg-amber-900/10 border-2 border-amber-600/60 shadow-xs">
                <p className="text-xl font-black text-amber-950 font-serif italic leading-relaxed text-left break-words">
                  "{data.openingHook.openingLine}"
                </p>
              </div>

              {/* Beautifully Narrated First Paragraph */}
              <p className="text-base font-medium text-amber-950 font-serif leading-relaxed text-left break-words">
                {data.openingHook.firstParagraph}
              </p>

              {/* Emotional Validation & Turnaround Promise Quote */}
              <div className="p-3.5 rounded-xl bg-amber-200/70 border border-amber-500/60 flex items-center gap-3">
                <span className="text-2xl text-amber-800">🪔</span>
                <p className="text-sm font-bold text-amber-950 font-serif italic leading-normal">
                  {data.openingHook.emotionalValidationQuote}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CURRENT LIFE REALITY & LIVE TRANSITS SECTION (ಪ್ರಸ್ತುತ ಜೀವನ ಸ್ಥಿತಿ & ಗೋಚಾರ ದರ್ಶನ) ── */}
      {data.currentLifeStatus && (
        <div data-section="current-life-status" className={sectionClass}>
          {/* Section Header Banner with Royal Gold Badge */}
          <div className="border-b-2 border-amber-700/40 pb-4 mb-8 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-200/60 border border-amber-500/40 rounded-full text-xs font-bold text-amber-900 uppercase tracking-normal mb-2 shadow-2xs" style={{ letterSpacing: 'normal' }}>
              <span className="text-amber-800">⚡</span>
              <span>{data.currentLifeStatus.bannerBadge}</span>
            </div>
            <h2 className={`text-3xl font-extrabold font-serif ${primaryColorClass} tracking-normal flex items-center gap-3 break-words`} style={{ letterSpacing: 'normal' }}>
              <span className="text-3xl shrink-0">🧭</span>
              <span className="min-w-0 break-words">{data.currentLifeStatus.title}</span>
            </h2>
            <p className="text-sm text-amber-900/80 font-serif italic mt-1 leading-relaxed break-words">
              {data.currentLifeStatus.subtitle}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
            {/* 0. Emotional Empathy & Heart Reassurance Card */}
            {data.currentLifeStatus.emotionalEmpathyHeading && (
              <div className="rounded-xl border-2 border-amber-600/70 bg-gradient-to-r from-amber-100/95 via-yellow-50/90 to-amber-100/95 p-6 shadow-xs font-serif">
                <div className="flex items-center gap-2 mb-2 text-amber-900 text-xs font-black tracking-normal uppercase" style={{ letterSpacing: 'normal' }}>
                  <span className="text-amber-800 text-lg">💖</span>
                  <span>{data.currentLifeStatus.emotionalEmpathyHeading}</span>
                </div>
                <p className="text-base font-bold text-amber-950 leading-relaxed italic">
                  "{data.currentLifeStatus.emotionalEmpathyText}"
                </p>
              </div>
            )}

            {/* 0B. 4-Pillars 2x2 Visual Status Dashboard Cards */}
            {data.currentLifeStatus.fourPillarsDashboard && (
              <div className="space-y-4 font-serif border-b border-amber-700/20 pb-5">
                <div className="border-b border-amber-700/20 pb-2">
                  <h3 className="text-xl font-bold text-amber-950 font-serif flex items-center gap-2">
                    <span>❖</span>
                    <span>
                      {isKn ? "ಪ್ರಶ್ನೆ: ಪ್ರಸ್ತುತ ಜೀವನದ ೪ ಸ್ತಂಭಗಳ ಸ್ಥಿತಿ ದರ್ಶನ"
                        : isMr ? "प्रश्न: सध्याच्या जीवनातील ४ आधारस्तंभांची स्थिती"
                        : isHi ? "प्रश्न: वर्तमान जीवन के ४ प्रमुख स्तंभों की स्थिति"
                        : isTe ? "ప్రశ్న: ప్రస్తుత జీవిత 4 స్తంభాల స్థితి"
                        : isTa ? "கேள்வி: தற்போதைய வாழ்க்கையின் 4 தூண்கள் நிலை"
                        : "Inquest: Current 4 Pillars Status Dashboard"}
                    </span>
                  </h3>
                  <p className="text-xs text-amber-900/80 italic mt-0.5">
                    {isKn ? "ಸಾಮಾನ್ಯ ಓದುಗರಿಗೆ ಸರಳ ಅರ್ಥವಿವರಣೆ"
                      : isMr ? "सामान्य वाचकांसाठी सोपे स्पष्टीकरण"
                      : isHi ? "सरल बोधगम्य व्याख्या"
                      : isTe ? "సాధారణ పాఠకులకు స్పష్టమైన వివరణ"
                      : isTa ? "அனைவருக்கும் எளிய தெளிவான விளக்கம்"
                      : "Clear Plain-Language Insights"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-xl border border-amber-700/35 bg-white/90 p-4 shadow-2xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/15 pb-1.5">
                      <span className="text-sm font-black text-amber-950">
                        {isChild ? "📚 " : isAdolescent ? "🎓 " : "💼 "}{isChild ? (isKn ? "ವಿದ್ಯಾಭ್ಯಾಸ & ಪ್ರತಿಭೆ" : isMr ? "शिक्षण व सुप्त गुण" : isHi ? "शिक्षा एवं प्रतिभा" : isTe ? "విద్య & ప్రతిభ" : isTa ? "கல்வி & திறமை" : "Education & Talents")
                          : isAdolescent ? (isKn ? "ಉನ್ನತ ವ್ಯಾಸಂಗ & ಕೌಶಲ್ಯ" : isMr ? "उच्च शिक्षण व कौशल्य" : isHi ? "उच्च शिक्षा एवं कौशल" : isTe ? "ఉన్నత విద్య & నైపుణ్యాలు" : isTa ? "உயர்கல்வி & திறன்கள்" : "Higher Academics & Skills")
                          : (isKn ? "ಉದ್ಯೋಗ & ವೃತ್ತಿ" : isMr ? "नोकरी व व्यवसाय" : isHi ? "कार्यक्षेत्र एवं व्यवसाय" : isTe ? "ఉద్యోగం & వృత్తి" : isTa ? "தொழில் & வேலை" : "Career & Work")}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        {data.currentLifeStatus.fourPillarsDashboard.career.badgeText}
                      </span>
                    </div>
                    <p className="text-sm text-amber-950 font-serif leading-relaxed">
                      {data.currentLifeStatus.fourPillarsDashboard.career.oneLiner}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-700/30 bg-emerald-50/60 p-4 shadow-2xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-700/15 pb-1.5">
                      <span className="text-sm font-black text-amber-950">
                        {isChild ? "🌱 " : isAdolescent ? "💼 " : "💰 "}{isChild ? (isKn ? "ಪೋಷಕರ ವಿದ್ಯಾ ನಿಧಿ" : isMr ? "पालकांचा शैक्षणिक निधी" : isHi ? "अभिभावकीय शिक्षा निधि" : isTe ? "తల్లిదండ్రుల విద్యా నిధి" : isTa ? "பெற்றோரின் கல்வி நிதி" : "Parental Education Fund")
                          : isAdolescent ? (isKn ? "ಭವಿಷ್ಯದ ವೃತ್ತಿ ಬುನಾದಿ & ನಿಧಿ" : isMr ? "भावी करिअर व शैक्षणिक निधी" : isHi ? "भावी करियर एवं शिक्षा कोष" : isTe ? "భవిష్యత్ కెరీర్ & విద్యా నిధి" : isTa ? "எதிர்கால தொழில் & கல்வி நிதி" : "Future Career & Education Fund")
                          : (isKn ? "ಆರ್ಥಿಕತೆ & ಹಣಕಾಸು" : isMr ? "आर्थिक स्थिती व वित्त" : isHi ? "धन एवं आर्थिक स्थिति" : isTe ? "ఆర్థికం & నిధులు" : isTa ? "பொருளாதாரம் & சேமிப்பு" : "Wealth & Finance")}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {data.currentLifeStatus.fourPillarsDashboard.wealth.badgeText}
                      </span>
                    </div>
                    <p className="text-sm text-amber-950 font-serif leading-relaxed">
                      {data.currentLifeStatus.fourPillarsDashboard.wealth.oneLiner}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-700/35 bg-white/90 p-4 shadow-2xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/15 pb-1.5">
                      <span className="text-sm font-black text-amber-950">
                        🏡 {isKn ? "ಕುಟುಂಬ & ಮನಶ್ಶಾಂತಿ" : isMr ? "कुटुंब व मानसिक शांतता" : isHi ? "परिवार एवं मानसिक शांति" : isTe ? "కుటుంబం & ప్రశాంతత" : isTa ? "குடும்பம் & மன அமைதி" : "Family & Peace"}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        {data.currentLifeStatus.fourPillarsDashboard.family.badgeText}
                      </span>
                    </div>
                    <p className="text-sm text-amber-950 font-serif leading-relaxed">
                      {data.currentLifeStatus.fourPillarsDashboard.family.oneLiner}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-700/35 bg-white/90 p-4 shadow-2xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/15 pb-1.5">
                      <span className="text-sm font-black text-amber-950">
                        🩺 {isKn ? "ಆರೋಗ್ಯ & ಪ್ರಾಣಶಕ್ತಿ" : isMr ? "आरोग्य व ऊर्जा" : isHi ? "स्वास्थ्य एवं प्राणशक्ति" : isTe ? "ఆరోగ్యం & శక్తి" : isTa ? "ஆரோக்கியம் & பிராணன்" : "Health & Energy"}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        {data.currentLifeStatus.fourPillarsDashboard.health.badgeText}
                      </span>
                    </div>
                    <p className="text-sm text-amber-950 font-serif leading-relaxed">
                      {data.currentLifeStatus.fourPillarsDashboard.health.oneLiner}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Classical Q&A Flow: Running Dasha-Bhukti vs Real-Time Gochara Transits */}
            <div className="space-y-5 font-serif border-b border-amber-700/20 pb-5">
              {/* 1. Running Dasha & Antardasha */}
              <div className="border-l-2 border-amber-700/50 pl-4 py-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-black text-amber-950">
                    ⏳ {isKn ? "೧. ಚಾಲ್ತಿಯಲ್ಲಿರುವ ಮಹಾದಶೆ & ಅಂತರ್ದಶೆ" : isMr ? "१. चालू महादशा व अंतर्दशा" : isHi ? "१. चालू महादशा एवं अंतर्दशा" : isTe ? "1. నడుస్తున్న మహర్దశ & అంతర్దశ" : isTa ? "1. நடப்பு மகாதிசை & புத்தி" : "1. Active Mahadasha & Antardasha"}
                  </h4>
                  <span className="text-xs font-bold text-amber-800 font-serif">({data.currentLifeStatus.currentAgeFormatted})</span>
                </div>
                <p className="text-sm font-bold text-amber-900 mt-1">
                  {data.currentLifeStatus.activeMahadasha} • {data.currentLifeStatus.activeBhukti} ({data.currentLifeStatus.activeDashaPeriodText})
                </p>
                <p className="text-base text-amber-950 font-serif leading-relaxed mt-2">
                  {data.currentLifeStatus.karmicFlowSummary}
                </p>
              </div>

              {/* 2. Real-Time Live Transits (Saturn, Jupiter, Rahu-Ketu) */}
              <div className="border-l-2 border-amber-700/50 pl-4 py-1">
                <h4 className="text-base font-black text-amber-950">
                  🪐 {isKn ? "೨. ಲೈವ್ ಗ್ರಹ ಗೋಚಾರ ಸ್ಥಿತಿ" : isMr ? "२. थेट ग्रह गोचर स्थिती" : isHi ? "२. लाइव ग्रह गोचर स्थिति" : isTe ? "2. లైవ్ గ్రహ గోచార స్థితి" : isTa ? "2. நேரலை கிரக கோச்சார நிலை" : "2. Real-Time Planetary Transits"}
                  <span className="text-xs font-normal text-amber-800 ml-2">({isKn ? "ಜನ್ಮ ಚಂದ್ರ ರಾಶಿಯಿಂದ" : isMr ? "चंद्र राशीनुसार" : isHi ? "चन्द्र राशि अनुसार" : isTe ? "జన్మ చంద్ర రాశి నుండి" : isTa ? "ஜென்ம சந்திர ராசியிலிருந்து" : "From Natal Moon"})</span>
                </h4>
                <div className="mt-2 space-y-2 text-sm text-amber-950 font-serif leading-relaxed">
                  <p>
                    <strong className="font-black text-amber-900">🪐 {data.currentLifeStatus.shaniGocharaStatus}:</strong> {data.currentLifeStatus.shaniGocharaImpact}
                  </p>
                  <p>
                    <strong className="font-black text-amber-900">✨ {data.currentLifeStatus.guruGocharaStatus}:</strong> {data.currentLifeStatus.guruGocharaImpact}
                  </p>
                  <p>
                    <strong className="font-black text-amber-900">🐉 {data.currentLifeStatus.rahuKetuStatus}:</strong> {data.currentLifeStatus.rahuKetuImpact}
                  </p>
                </div>
              </div>
            </div>

            {/* Visual Chandra Bala & Daily Energy Meter */}
            <div className="rounded-xl border border-amber-700/30 bg-white/85 p-4 font-serif space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-black text-amber-950">
                  🌙 {isKn ? "ಚಂದ್ರಬಲ & ದೈನಂದಿನ ಪ್ರಾಣಶಕ್ತಿ ಮಾನ" : isMr ? "चंद्रबल व दैनंदिन प्राणशक्ती" : isHi ? "चंद्रबल एवं दैनिक प्राणशक्ति" : isTe ? "చంద్రబలం & దైనందిన ప్రాణశక్తి" : isTa ? "சந்திர பலம் & தினசரி பிராணசக்தி" : "Chandra Bala & Daily Prana Shakti"}
                </h4>
                <span className="text-sm font-black text-emerald-900 bg-emerald-50 border border-emerald-300 px-3 py-0.5 rounded-full">
                  {formatNumber6L(data.currentLifeStatus.energyScore, lang)}% ({data.currentLifeStatus.energyMeterLabel})
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-amber-100 border border-amber-300 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(15, Math.min(100, data.currentLifeStatus.energyScore || 75))}%`,
                    background: "linear-gradient(90deg, #d97706 0%, #15803d 100%)",
                  }}
                />
              </div>
              <p className="text-base text-amber-950 font-serif leading-relaxed mt-1">
                {data.currentLifeStatus.energyDesc}
              </p>
            </div>

            {/* Turning Point Timeline */}
            {data.currentLifeStatus.turningPointTimeline && (
              <div className="border-l-2 border-amber-700/50 pl-4 py-1 font-serif">
                <h4 className="text-base font-black text-amber-950">
                  ⏳ {isKn ? "ಗ್ರಹಗಳ ಬದಲಾವಣೆ ಹಾಗೂ ಸುವರ್ಣ ತಿರುವು ಆರಂಭವಾಗುವ ನಿಖರ ಕಾಲಾವಧಿ:"
                    : isMr ? "ग्रह बदल व सुवर्ण वळण सुरू होण्याचा निश्चित काळ:"
                    : isHi ? "ग्रह परिवर्तन एवं स्वर्णिम मोड़ प्रारंभ होने का निश्चित समय:"
                    : isTe ? "గ్రహ మార్పు & సువర్ణ మలుపు ప్రారంభమయ్యే ఖచ్చిత సమయం:"
                    : isTa ? "கிரக மாற்றம் & பொற்கால தொடக்கத்தின் திட்டவட்டமான காலம்:"
                    : "Exact Turning Point Timeline:"}
                </h4>
                <p className="text-base font-black text-amber-900 font-serif leading-relaxed mt-0.5">
                  {data.currentLifeStatus.turningPointTimeline}
                </p>
              </div>
            )}

            {/* Immediate 2-Minute Daily Action / Ritual (Zero Cost) */}
            {data.currentLifeStatus.immediateSimpleActionTitle && (
              <div className="border-l-2 border-amber-700/50 pl-4 py-1 font-serif space-y-1">
                <h4 className="text-base font-black text-amber-950">
                  🪔 {data.currentLifeStatus.immediateSimpleActionTitle}:
                </h4>
                <p className="text-base text-amber-950 font-serif leading-relaxed italic">
                  {data.currentLifeStatus.immediateSimpleActionText}
                </p>
              </div>
            )}

            {/* Immediate 6-12 Months Strategic Horizon */}
            <div className="border-t border-amber-700/20 pt-5 space-y-4 font-serif">
              <h3 className="text-xl font-bold text-amber-950 font-serif flex items-center gap-2">
                <span>🎯</span>
                <span>
                  {isKn ? "೩. ಮುಂದಿನ ೬ ರಿಂದ ೧೨ ತಿಂಗಳ ತಕ್ಷಣದ ಜೀವನ ಮುನ್ನೋಟ" : isMr ? "३. आगामी ६ ते १२ महिन्यांचे तात्काळ जीवन चित्र" : isHi ? "३. आगामी ६ से १२ महीनों का तात्कालिक जीवन परिदृश्य" : isTe ? "3. రాబోయే 6 నుండి 12 నెలల తక్షణ జీవిత దృక్పథం" : isTa ? "3. அடுத்த 6 முதல் 12 மாதங்களுக்கான உடனடி வாழ்க்கை நோக்கு" : "3. Immediate 6 to 12-Month Strategic Life Horizon"}
                </span>
              </h3>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-amber-700/25 bg-white/85 p-3.5 shadow-2xs">
                  <strong className="text-sm font-black text-amber-950 block">{isChild ? "📚 " : isAdolescent ? "🎓 " : "💼 "}{isChild ? (isKn ? "ವಿದ್ಯಾಭ್ಯಾಸ & ಪ್ರತಿಭಾ ಮುನ್ನೋಟ" : isMr ? "शिक्षण व सुप्त गुणांची दिशा" : isHi ? "शिक्षा एवं प्रतिभा परिदृश्य" : isTe ? "విద్య & ప్రతిభా దృక్పథం" : isTa ? "கல்வி & திறமை நோக்கு" : "Academic & Talent Outlook")
                    : isAdolescent ? (isKn ? "ಉನ್ನತ ವ್ಯಾಸಂಗ & ಕೌಶಲ್ಯ ಮುನ್ನೋಟ" : isMr ? "उच्च शिक्षण व कौशल्य दिशा" : isHi ? "उच्च शिक्षा एवं कौशल परिदृश्य" : isTe ? "ఉన్నత విద్య & నైపుణ్యాల దృక్పథం" : isTa ? "உயர்கல்வி & திறன் நோக்கு" : "Higher Academics & Skill Outlook")
                    : (isKn ? "ಉದ್ಯೋಗ & ವೃತ್ತಿ ಮುನ್ನೋಟ" : isMr ? "नोकरी व व्यवसाय" : isHi ? "कार्यक्षेत्र एवं व्यवसाय" : isTe ? "ఉద్యోగం & వృత్తి" : isTa ? "தொழில் & பணி" : "Career & Profession")}:</strong>
                  <p className="text-sm text-amber-950 leading-relaxed font-serif mt-1">{data.currentLifeStatus.careerImmediateFocus}</p>
                </div>

                <div className="rounded-xl border border-amber-700/25 bg-white/85 p-3.5 shadow-2xs">
                  <strong className="text-sm font-black text-amber-950 block">{isChild ? "🌱 " : isAdolescent ? "💼 " : "💰 "}{isChild ? (isKn ? "ಪೋಷಕರ ವಿದ್ಯಾ ಉಳಿತಾಯ ಭದ್ರತೆ" : isMr ? "पालकांचा शैक्षणिक निधी व सुरक्षितता" : isHi ? "अभिभावकीय शिक्षा सुरक्षा कोष" : isTe ? "తల్లిదండ్రుల విద్యా పొదుపు రక్షణ" : isTa ? "பெற்றோரின் கல்வி நிதி பாதுகாப்பு" : "Parental Educational Growth Fund Security")
                    : isAdolescent ? (isKn ? "ಉನ್ನತ ವಿದ್ಯಾಭ್ಯಾಸ ನಿಧಿ & ಭವಿಷ್ಯದ ಬುನಾದಿ" : isMr ? "उच्च शिक्षण निधी व भविष्याचा पाया" : isHi ? "उच्च शिक्षा कोष एवं भावी आधार" : isTe ? "ఉన్నత విద్యా నిధి & భవిష్యత్ పునాది" : isTa ? "உயர்கல்வி நிதி & எதிர்கால அடித்தளம்" : "Higher Education Reserve & Career Foundation")
                    : (isKn ? "ಆರ್ಥಿಕತೆ & ಉಳಿತಾಯ ಭದ್ರತೆ" : isMr ? "आर्थिक स्थिती व बचत" : isHi ? "धन एवं बचत सुरक्षा" : isTe ? "ఆర్థిక స్థిరత్వం & పొదుపు" : isTa ? "நிதி & சேமிப்பு பாதுகாப்பு" : "Wealth & Asset Prudence")}:</strong>
                  <p className="text-sm text-amber-950 leading-relaxed font-serif mt-1">{data.currentLifeStatus.wealthImmediateFocus}</p>
                </div>

                <div className="rounded-xl border border-amber-700/25 bg-white/85 p-3.5 shadow-2xs">
                  <strong className="text-sm font-black text-amber-950 block">🏡 {isKn ? "ಕೌಟುಂಬಿಕ ಸೌಖ್ಯ & ನೆಮ್ಮದಿ" : isMr ? "कौटुंबिक सुख व शांतता" : isHi ? "पारिवारिक सुख एवं शांति" : isTe ? "కుటుంబ సౌఖ్యం & శాంతి" : isTa ? "குடும்ப நலம் & அமைதி" : "Family Harmony & Peace"}:</strong>
                  <p className="text-sm text-amber-950 leading-relaxed font-serif mt-1">{data.currentLifeStatus.familyImmediateFocus}</p>
                </div>

                <div className="rounded-xl border border-amber-700/25 bg-white/85 p-3.5 shadow-2xs">
                  <strong className="text-sm font-black text-amber-950 block">🩺 {isKn ? "ಆರೋಗ್ಯ, ಮನೋಬಲ & ವಿಶ್ರಾಂತಿ" : isMr ? "आरोग्य व मनोबल" : isHi ? "स्वास्थ्य एवं मनोबल" : isTe ? "ఆరోగ్యం & మనోబలం" : isTa ? "ஆரோக்கியம் & மனவலிமை" : "Health, Vitality & Rest"}:</strong>
                  <p className="text-sm text-amber-950 leading-relaxed font-serif mt-1">{data.currentLifeStatus.healthImmediateFocus}</p>
                </div>
              </div>

              {/* Immediate Caution & Peace Mantra */}
              <div className="border-l-2 border-amber-700/50 pl-4 py-1 font-serif space-y-1 mt-4">
                <span className="text-xs font-black text-amber-900 uppercase block mb-1">
                  🛡️ {isKn ? "ಪ್ರಸ್ತುತ ಹಂತದ ದೈನಂದಿನ ಶಾಂತಿ ಮಂತ್ರ & ಸನ್ನಿಧಾನದ ಸೇವೆ" : isMr ? "सध्याच्या काळातील शांती मंत्र व पूजा" : isHi ? "वर्तमान कालखंड का शांति मंत्र एवं पूजा" : isTe ? "ప్రస్తుత శాంతి మంత్రం & క్షేత్ర సేవ" : isTa ? "தற்போதைய சாந்தி மந்திரம் & சேவை" : "Immediate Peace Routine & Recommended Temple Seva"}
                </span>
                <p className="text-base font-bold text-amber-950 leading-relaxed">
                  {data.currentLifeStatus.dailyMantraText}
                </p>
                <p className="text-sm text-amber-900 font-semibold mt-1">
                  {data.currentLifeStatus.prescribedSevaText}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CHAPTER 1: SOVEREIGN 5-YEAR DESTINY TRAJECTORY & PIVOTAL TURNING POINT ── */}
      <div data-section="macro-destiny" className={sectionClass}>
        {renderChapterBanner(
          1,
          "🌟",
          "೫ ವರ್ಷಗಳ ದೈವಿಕ ರೇಖೆ ಹಾಗೂ ಸುವರ್ಣ ಮಹಾ ತಿರುವು",
          "Sovereign 5-Year Destiny Trajectory & Pivotal Golden Turning Point",
          data.macroSummary.pivotalTurningPointTitle
        )}

        {renderContemplationRibbon(
          "✨",
          "ಪಂಚವರ್ಷದ ದೈವಿಕ ಧ್ಯೇಯವಾಕ್ಯ",
          "Guiding Destiny Axiom",
          data.macroSummary.destinyTheme,
          "५ वर्षांचे प्रेरणादायी जीवनसूत्र",
          "५-वर्षीय प्रेरक जीवन सूत्र",
          "5 సంవత్సరాల దివ్య జీవన సూత్రం",
          "5 ஆண்டுகளின் தெய்வீக வழிகாட்டும் தாரக மந்திரம்"
        )}

        <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
          {/* Substantive Paragraph 1: Macro Overview */}
          <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
            {data.macroSummary.overview}
          </p>

          {/* Substantive Paragraph 2: Macro Trend & Consolidation */}
          <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
            {data.macroSummary.macroTrend}
          </p>

          {/* Substantive Paragraph 3: Turning Point Impact */}
          {data.macroSummary.pivotalTurningPointImpact && (
            <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
              {data.macroSummary.pivotalTurningPointImpact}
            </p>
          )}

          {/* Golden Highlight Peak & Caution Inquests in Clean Q&A Heritage Layout */}
          <div className="space-y-4 pt-4 border-t border-amber-700/20 text-xs font-serif">
            <div className="border-l-2 border-amber-700/50 pl-4 py-1 space-y-1">
              <span className="text-xs font-black text-amber-900 uppercase tracking-normal flex items-center gap-2 mb-1" style={{ letterSpacing: 'normal' }}>
                <span>⭐</span>
                <span>{isKn ? "ವರ್ಷದ ಪ್ರಮುಖ ಪ್ರಶ್ನೆ: ಸುವರ್ಣ ಭಾಗ್ಯೋದಯ ಪರ್ವ ಕಾಲ ಯಾವುದು?" : isMr ? "वर्षातील मुख्य प्रश्न: सुवर्ण भाग्योदय पर्व काळ कोणता?" : isHi ? "वर्ष का मुख्य प्रश्न: स्वर्णिम भाग्योदय काल कौन सा है?" : "Annual Inquest: Which is the Golden Peak Opportunity Window?"}</span>
              </span>
              <p className="text-amber-950 font-serif leading-relaxed text-sm break-words">
                <strong className="font-black text-amber-900 mr-2">{isKn ? "ಸುವರ್ಣ ಭಾಗ್ಯೋದಯ ಪರ್ವ:" : isMr ? "सुवर्ण भाग्योदय पर्व:" : isHi ? "स्वर्णिम भाग्योदय काल:" : "Golden Peak Opportunity:"} {data.macroSummary.peakGoldenYear}</strong> — {isKn
                  ? "ಈ ಅವಧಿಯಲ್ಲಿ ಗುರುಬಲ ಹಾಗೂ ದಶಾ-ಭುಕ್ತಿ ಅನುಕೂಲತೆಯಿಂದ ನೂತನ ಉದ್ಯೋಗ, ಗೃಹಪ್ರವೇಶ, ಹೂಡಿಕೆಯಲ್ಲಿ ಗರಿಷ್ಠ ಲಭ ಹಾಗೂ ಸಾಮಾಜಿಕ ಗೌರವ ಲಭಿಸಲಿದೆ."
                  : isMr
                    ? "या काळात गुरूचे पाठबळ व दशा-भुक्तीच्या शुभ प्रभावाने मोठे यश, घर खरेदी व आर्थिक समृद्धीचे योग आहेत."
                    : isHi
                      ? "इस कालखंड में गुरु बल एवं शुभ दशा प्रभाव से कार्यसिद्धि, वाहन-भवन क्रय एवं धनलाभ के सर्वोत्तम योग बनेंगे।"
                      : "Peak alignment of Jovian grace and favorable Dasha sub-periods yielding major breakthroughs."}
              </p>
            </div>

            <div className="border-l-2 border-amber-700/50 pl-4 py-1 space-y-1">
              <span className="text-xs font-black text-amber-900 uppercase tracking-normal flex items-center gap-2 mb-1" style={{ letterSpacing: 'normal' }}>
                <span>🛡️</span>
                <span>{isKn ? "ವರ್ಷದ ಪ್ರಮುಖ ಪ್ರಶ್ನೆ: ತಾಳ್ಮೆ ಹಾಗೂ ಎಚ್ಚರಿಕೆಯ ಅವಧಿ ಯಾವುದು?" : isMr ? "वर्षातील मुख्य प्रश्न: संयम व सावधगिरीचा काळ कोणता?" : isHi ? "वर्ष का मुख्य प्रश्न: धैर्य एवं सावधानी का काल कौन सा है?" : "Annual Inquest: Which is the Patience & Deliberation Window?"}</span>
              </span>
              <p className="text-amber-950 font-serif leading-relaxed text-sm break-words">
                <strong className="font-black text-amber-900 mr-2">{isKn ? "ತಾಳ್ಮೆ ಹಾಗೂ ಎಚ್ಚರಿಕೆಯ ಅವಧಿ:" : isMr ? "संयम व सावधगिरीचा काळ:" : isHi ? "धैर्य एवं सावधानी का काल:" : "Patience & Deliberation Window:"} {data.macroSummary.cautionPeriodYear}</strong> — {isKn
                  ? "ಶನಿ ಗೋಚಾರದ ಪ್ರಭಾವವಿರುವುದರಿಂದ ಆತುರದ ಹೂಡಿಕೆ ನಿರ್ಧಾರಗಳನ್ನು ತಪ್ಪಿಸಿ, ಹಿರಿಯರ ಸಲಹೆ ಪಡೆದು ವಿವೇಕದಿಂದ ಹೆಜ್ಜೆ ಇಡುವುದು ಕ್ಷೇಮಕರ."
                  : isMr
                    ? "शनि गोचराचा प्रभाव असल्याने घाईघाईने मोठे आर्थिक निर्णय घेणे टाळावे व शांततेने विचार करून पाऊल उचलावे."
                    : isHi
                      ? "शनि गोचर प्रभाव के कारण अनावश्यक जोखिम न लें एवं स्वास्थ्य तथा धन संचय पर पूर्ण ध्यान दें।"
                      : "Saturnine transits advise disciplined deliberation; avoid speculative commitments."}
              </p>
            </div>
          </div>

          {/* 5-Year High-Confidence Milestone Matrix */}
          {data.milestoneMatrix && data.milestoneMatrix.length > 0 && (
            <div className="pt-6 border-t border-amber-700/20 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-black text-amber-950 font-serif flex items-center gap-2 min-w-0 break-words">
                  <span>🏆</span>
                  <span>{t("milestoneMatrixTitle")}</span>
                </h3>
                <span className="text-xs font-black bg-amber-900 text-amber-100 px-3 py-1 rounded-full shadow-xs shrink-0">
                  {isKn ? "೧೦೦% ಶಾಸ್ತ್ರೋಕ್ತ ಗಣನೆ" : isMr ? "१००% अचूक भाकीत" : isHi ? "१००% सटीक फलादेश" : "100% Deterministic"}
                </span>
              </div>
              <p className="text-sm text-amber-800 font-serif italic">
                {t("milestoneMatrixSubtitle")}
              </p>

              {/* Milestone Narrative Cards - Zero Tables */}
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-700/30 bg-amber-100/50 p-4 shadow-2xs">
                  <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                    <span className="text-amber-800">❖</span>
                    <span>
                      {isKn ? "ಪ್ರಶ್ನೆ: ಮುಂದಿನ ೫ ವರ್ಷಗಳಲ್ಲಿ ನನ್ನ ಜೀವನದ ಪ್ರಮುಖ ತಿರುವುಗಳು ಹಾಗೂ ಮೈಲಿಗಲ್ಲುಗಳು ಯಾವಾಗ ಸಂಭವಿಸಲಿವೆ?"
                        : isMr ? "प्रश्न: पुढील ५ वर्षांत माझ्या आयुष्यातील महत्त्वाचे टप्पे व यश कधी घडणार?"
                        : isHi ? "प्रश्न: आगामी ५ वर्षों में मेरे जीवन के महत्वपूर्ण मोड़ एवं उपलब्धियां कब घटित होंगी?"
                        : isTe ? "ప్రశ్న: రాబోయే 5 సంవత్సరాలలో నా జీవితంలో ముఖ్యమైన మైలురాళ్లు ఎప్పుడు సాధ్యమవుతాయి?"
                        : isTa ? "கேள்வி: அடுத்த 5 ஆண்டுகளில் என் வாழ்க்கையின் முக்கிய மைல்கற்கள் எப்போது நிகழும்?"
                        : "Question: When will the major life breakthroughs and milestones occur across the next 5 years?"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-amber-950 font-serif">
                    {t("milestoneMatrixSubtitle")}
                  </p>
                </div>

                <div className="space-y-3">
                  {data.milestoneMatrix.map((m, mIdx) => (
                    <div key={`milestone-${m.id || mIdx}`} className="rounded-xl border border-amber-700/30 bg-white/90 p-4 shadow-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/20 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-amber-700 text-base">✦</span>
                          <span className="font-black text-amber-950 text-base font-serif">{m.dimensionTitle}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="bg-amber-100 text-amber-900 text-xs font-black px-2.5 py-1 rounded-md border border-amber-300">
                            {m.timingWindow}
                          </span>
                          <span className="bg-amber-800/10 text-amber-950 text-xs font-black px-2.5 py-1 rounded-full border border-amber-700/30">
                            {m.probabilityScore}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-amber-800 font-medium">
                        <span className="font-bold text-amber-950">{isKn ? "ಗ್ರಹ ಪ್ರೇರಕ" : isMr ? "ग्रह प्रेरक" : isHi ? "ग्रह प्रेरक" : isTe ? "గ్రహ ప్రేరకం" : isTa ? "கிரகத் தூண்டுதல்" : "Planetary Catalyst"}: </span>
                        {m.planetaryCatalyst}
                      </div>
                      <p className="text-sm text-amber-950 font-serif leading-relaxed">
                        {m.actionAdvice}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── CHAPTERS 2 TO 5: AGE-ADAPTIVE 5-YEAR LIFE CHAPTERS ────────────── */}
      {data.chapters.map((ch, chIdx) => (
        <div key={`life-chapter-${ch.id || chIdx}`} data-section={`chapter-${ch.id}`} className={sectionClass}>
          {renderChapterBanner(
            2 + chIdx,
            ch.icon,
            ch.title,
            ch.title,
            ch.title
          )}

          {ch.contemplationInquest && renderContemplationRibbon(
            "❖",
            "ಆತ್ಮ ಚಿಂತನೆ",
            "Contemplation Inquest",
            ch.contemplationInquest,
            "आत्म चिंतन",
            "आत्म चिंतन",
            "ఆత్మ చింతన",
            "ஆத்ம சிந்தனை"
          )}

          <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
            {/* Subtitle / Planetary Driver */}
            <div className="border-b border-amber-700/20 pb-3">
              <span className="text-xs font-black uppercase tracking-normal text-amber-800 block mb-1" style={{ letterSpacing: 'normal' }}>
                {isKn ? "ಗ್ರಹ ದೃಷ್ಟಿ ಹಾಗೂ ಪ್ರಭಾವ" : isMr ? "ग्रह दृष्टी व प्रभाव" : isHi ? "ग्रह दृष्टि एवं प्रभाव" : "Planetary Influence & Driving Axis"}
              </span>
              <p className="text-base font-bold text-amber-900 font-serif italic break-words">
                {ch.subtitle}
              </p>
            </div>

            {/* Substantive Paragraphs (2 to 3 paragraphs) */}
            <div className="space-y-4">
              {ch.paragraphs.map((p, pIdx) => (
                <p
                  key={`chap-p-${chIdx}-${pIdx}`}
                  className="text-lg text-amber-950 font-serif leading-relaxed text-left break-words"
                >
                  {p}
                </p>
              ))}
            </div>

            {/* Key Guidance Shield */}
            <div className="rounded-xl border border-amber-800/30 bg-gradient-to-r from-amber-100/90 to-orange-100/70 p-5 mt-6 flex items-start gap-3 shadow-xs">
              <span className="text-2xl text-amber-800 leading-none pt-0.5 shrink-0">💡</span>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-black uppercase tracking-normal text-amber-900 block mb-1" style={{ letterSpacing: 'normal' }}>
                  {isKn ? "ಪಂಚವರ್ಷದ ಶಾಸ್ತ್ರೋಕ್ತ ಸಲಹೆ" : isMr ? "५ वर्षांचा शास्त्रोक्त सल्ला" : isHi ? "पंचवर्षीय शास्त्रोक्त परामर्श" : "Sovereign Remedial Counsel"}
                </span>
                <p className="text-base font-bold text-amber-950 font-serif leading-relaxed break-words">
                  {ch.keyAdvice}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* ── CHAPTER 6: KUNDLI DOSHA DIAGNOSTICS & 5-YEAR PROTECTIVE SHIELD ── */}
      {data.doshaAnalysis && (
        <div data-section="chapter-doshas" className={sectionClass}>
          {renderChapterBanner(
            2 + data.chapters.length, // Chapter 6
            "🛡️",
            "ಜನ್ಮ ಕುಂಡಲಿ ದೋಷಗಳು ಹಾಗೂ ೫ ವರ್ಷಗಳ ಶಮನ ರಕ್ಷಾ ಕವಚ",
            "Kundli Doshas & 5-Year Protection Shield",
            isKn ? "ಜನ್ಮ ಕುಂಡಲಿ ದೋಷಗಳು ಹಾಗೂ ೫ ವರ್ಷಗಳ ಶಮನ ರಕ್ಷಾ ಕವಚ"
              : isMr ? "जन्म कुंडलीतील दोष व ५ वर्षांचे शमन रक्षा कवच"
                : isHi ? "जन्म कुंडली के दोष एवं ५-वर्षीय शमन रक्षा कवच"
                  : isTe ? "జన్మ కుండలి దోషాలు & 5 సంవత్సరాల శమన రక్షా కవచం"
                    : isTa ? "ஜென்ம ஜாதக தோஷங்கள் & 5 ஆண்டுகளின் பரிகார ரக்ஷா கவசம்"
                      : "Kundli Dosha Diagnostics & 5-Year Protective Shield"
          )}

          {renderContemplationRibbon(
            "❖",
            "ದೋಷ & ಶಾಂತಿ ಚಿಂತನೆ",
            "Dosha Diagnostics & Spiritual Inquest",
            data.doshaAnalysis.inquestQuestion,
            "दोष व शांती चिंतन",
            "दोष एवं शांति चिंतन",
            "దోష & శాంతి చింతన",
            "தோஷ & சாந்தி சிந்தனை"
          )}

          <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
            {/* Status Ribbon */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-700/20 pb-3">
              <div className="min-w-0 flex-1">
                <span className="text-xs font-black uppercase tracking-normal text-amber-800 block mb-1" style={{ letterSpacing: 'normal' }}>
                  {isKn ? "ಕುಂಡಲಿ ಕರ್ಮ ಸ್ಥಿತಿ" : isMr ? "कुंडली कर्म स्थिती" : isHi ? "कुंडली कर्म स्थिति" : "Karmic Dosha Disposition"}
                </span>
                <p className="text-base font-bold text-amber-900 font-serif italic break-words">
                  {isKn ? "ಪರಾಶರ ಹೋರಾ ಶಾಸ್ತ್ರೋಕ್ತ ದೋಷ ಪರೀಕ್ಷೆ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ"
                    : isMr ? "बृहत् पराशर शास्त्रोक्त दोष परीक्षण व गोकर्ण शांती"
                      : isHi ? "पाराशर शास्त्र सम्मत दोष परीक्षण एवं गोकर्ण शांति"
                        : "Parashari Dosha Evaluation & Gokarna Shanti Shield"}
                </p>
              </div>
              <span className="bg-amber-900 text-amber-100 font-black text-xs px-3.5 py-1.5 rounded-full shadow-xs shrink-0">
                {data.doshaAnalysis.overallDoshaScore}
              </span>
            </div>

            {/* 3 Substantive Paragraphs */}
            <div className="space-y-4">
              {data.doshaAnalysis.paragraphs.map((p, pIdx) => (
                <p
                  key={`dosha-p-${pIdx}`}
                  className="text-lg text-amber-950 font-serif leading-relaxed text-left"
                >
                  {p}
                </p>
              ))}
            </div>

            {/* Diagnostic Summary Table */}
            {data.doshaAnalysis.detectedDoshas && data.doshaAnalysis.detectedDoshas.length > 0 && (
              <div className="pt-4 space-y-3 border-t border-amber-700/20">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🛡️</span>
                  <h4 className="text-base font-black text-amber-950 font-serif">
                    {isKn ? "ಕುಂಡಲಿ ದೋಷಗಳು, ೫ ವರ್ಷಗಳ ಪ್ರಭಾವ ಹಾಗೂ ಗೋಕರ್ಣ ಪರಿಹಾರ ಸೂಚಿ"
                      : isMr ? "कुंडलीतील दोष, ५ वर्षांचा प्रभाव व गोकर्ण शांती पूजा"
                        : isHi ? "कुंडली दोष, ५-वर्षीय प्रभाव एवं गोकर्ण शांति विधान"
                          : isTe ? "కుండలి దోషాలు, 5 సంవత్సరాల ప్రభావం & గోకర్ణ శాంతి పూజ"
                            : isTa ? "ஜாதக தோஷங்கள், 5 ஆண்டுகளின் தாக்கம் & கோகர்ண சாந்தி"
                              : "Dosha Diagnostics, 5-Year Manifestation & Gokarna Parihara"}
                  </h4>
                </div>

                {/* Dosha Narrative Cards - Zero Tables */}
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-700/30 bg-amber-100/50 p-4 shadow-2xs">
                    <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                      <span className="text-amber-800">❖</span>
                      <span>
                        {isKn ? "ಪ್ರಶ್ನೆ: ಈ ದೋಷಗಳು ೫ ವರ್ಷಗಳಲ್ಲಿ ಯಾವ ಕ್ಷೇತ್ರದಲ್ಲಿ ಅಡೆತಡೆ ಉಂಟುಮಾಡುತ್ತವೆ ಹಾಗೂ ಪರಿಹಾರವೇನು?"
                          : isMr ? "प्रश्न: हे दोष पुढील ५ वर्षांत कोणत्या क्षेत्रात अडथळे आणतील व उपाय काय?"
                          : isHi ? "प्रश्न: ये दोष आगामी ५ वर्षों में किस क्षेत्र में बाधा उत्पन्न करेंगे एवं इनका उपाय क्या है?"
                          : isTe ? "ప్రశ్న: ఈ దోషాలు 5 సంవత్సరాలలో ఏ రంగంలో ఆటంకాలు కలిగిస్తాయి & పరిహారం ఏమిటి?"
                          : isTa ? "கேள்வி: இந்த தோஷங்கள் 5 ஆண்டுகளில் எங்கு தடையை உருவாக்கும் மற்றும் சாந்தி பரிகாரம் என்ன?"
                          : "Question: How will these doshas manifest obstruction over the next 5 years, and what is the Vedic remedy?"}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-amber-950 font-serif">
                      {isKn ? "ಪ್ರತಿಯೊಂದು ದೋಷದ ತೀವ್ರತೆ, ಮುಂಬರುವ ೫ ವರ್ಷಗಳಲ್ಲಿ ಅದರ ಪರಿಣಾಮ ಹಾಗೂ ಗೋಕರ್ಣ ಸನ್ನಿಧಾನದ ಶಾಸ್ತ್ರೋಕ್ತ ಪರಿಹಾರ:"
                        : isMr ? "प्रत्येक दोषाची तीव्रता, पुढील ५ वर्षांतील परिणाम व गोकर्ण शांती विधान:"
                        : isHi ? "प्रत्येक दोष की तीव्रता, आगामी ५ वर्षों में उसका प्रभाव एवं गोकर्ण शांति विधान:"
                        : isTe ? "ప్రతి దోషం యొక్క తీవ్రత, రాబోయే 5 సంవత్సరాలలో ప్రభావం & గోకర్ణ శాంతి పూజ:"
                        : isTa ? "ஒவ்வொரு தோஷத்தின் தீவிரம், 5 ஆண்டு தாக்கம் மற்றும் கோகர்ண சாந்தி சேவை:"
                        : "Detailed severity, 5-year manifestation, and consecrated Gokarna parihara for each detected dosha:"}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {data.doshaAnalysis.detectedDoshas.map((item, dIdx) => (
                      <div key={`dosha-${item.id || dIdx}`} className="rounded-xl border border-amber-700/30 bg-white/90 p-4 shadow-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/20 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-amber-700 text-base">⚠️</span>
                            <span className="font-black text-amber-950 text-base font-serif">{item.name}</span>
                          </div>
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs ${item.severity === "critical" || item.severity === "high"
                            ? "bg-amber-200/90 text-amber-950 border border-amber-400 font-black shadow-2xs"
                            : "bg-amber-100/70 text-amber-900 border border-amber-300 font-bold"
                            }`}>
                            {item.severityBadge}
                          </span>
                        </div>
                        <div className="text-sm text-amber-950 font-serif leading-relaxed">
                          <span className="font-bold text-amber-900">{isKn ? "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಪ್ರಭಾವ: " : isMr ? "पुढील ५ वर्षांतील प्रभाव: " : isHi ? "आगामी ५ वर्षों में प्रभाव: " : "5-Year Impact: "}</span>
                          {item.manifestationIn5Years}
                        </div>
                        <div className="rounded-lg bg-amber-50/80 p-2.5 border border-amber-200 text-xs font-serif space-y-1">
                          <p className="font-bold text-amber-950">
                            🏛️ {isKn ? "ಗೋಕರ್ಣ ಶಾಂತಿ ಸೇವೆ: " : isMr ? "गोकर्ण शांती सेवा: " : isHi ? "गोकर्ण शांति सेवा: " : "Gokarna Seva: "}{item.pariharaGokarna}
                          </p>
                          <p className="text-[11px] text-amber-800 font-mono italic">
                            🕉️ {item.mantra}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Key Guidance Shield */}
            <div className="rounded-xl border border-amber-800/30 bg-gradient-to-r from-amber-100/90 to-orange-100/70 p-5 mt-4 flex items-start gap-3 shadow-xs">
              <span className="text-2xl text-amber-800 leading-none pt-0.5">🛡️</span>
              <div className="flex-1">
                <span className="text-xs font-black uppercase tracking-normal text-amber-900 block mb-1">
                  {isKn ? "ಪಂಚವರ್ಷದ ದೋಷ ಶಮನ ರಕ್ಷಾ ಕವಚ" : isMr ? "५ वर्षांचे दोष शमन रक्षा कवच" : isHi ? "५-वर्षीय दोष शमन रक्षा कवच" : "5-Year Protective Shield Summary"}
                </span>
                <p className="text-base font-bold text-amber-950 font-serif leading-relaxed">
                  {data.doshaAnalysis.remedyShieldSummary}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CHAPTERS 7 TO 11: CHRONOLOGICAL 5 YEARS (ANNUAL FORECASTS) ─────── */}
      {data.years.map((yr, idx) => {
        const chapterNum = 2 + data.chapters.length + 1 + idx; // Chapters 7, 8, 9, 10, 11
        const knOrdinals = ["ಒಂದು (೧)", "ಎರಡು (೨)", "ಮೂರು (೩)", "ನಾಲ್ಕು (೪)", "ಐದು (೫)"];
        const mrOrdinals = ["पहिले (१)", "दुसरे (२)", "तिसरे (३)", "चौथे (४)", "पाचवे (५)"];
        const hiOrdinals = ["प्रथम (१)", "द्वितीय (२)", "तृतीय (३)", "चतुर्थ (४)", "पंचम (५)"];
        const teOrdinals = ["మొదటి (౧)", "రెండవ (౨)", "మూడవ (౩)", "నాల్గవ (౪)", "ఐదవ (౫)"];
        const taOrdinals = ["முதல் (௧)", "இரண்டாம் (௨)", "மூன்றாம் (௩)", "நான்காம் (௪)", "ஐந்தாம் (௫)"];

        const samvatText = isKn ? yr.samvatsaraKn
          : isMr ? `${yr.samvatsaraKn} संवत्सर`
            : isHi ? `${yr.samvatsaraKn} संवत्सर`
              : isTe ? `${yr.samvatsaraKn || yr.samvatsaraEn} సంవత్సరం`
                : isTa ? `${yr.samvatsaraKn || yr.samvatsaraEn} வருடம்`
                  : yr.samvatsaraEn;

        const resolvedYearTitle = isKn
          ? `ವರ್ಷ ${knOrdinals[idx] || (idx + 1)}: ${yr.gregorianRange} (${samvatText})`
          : isMr
            ? `वर्ष ${mrOrdinals[idx] || (idx + 1)}: ${yr.gregorianRange} (${samvatText})`
            : isHi
              ? `वर्ष ${hiOrdinals[idx] || (idx + 1)}: ${yr.gregorianRange} (${samvatText})`
              : isTe
                ? `సంవత్సరం ${teOrdinals[idx] || (idx + 1)}: ${yr.gregorianRange} (${samvatText})`
                : isTa
                  ? `ஆண்டு ${taOrdinals[idx] || (idx + 1)}: ${yr.gregorianRange} (${samvatText})`
                  : `Year ${idx + 1}: ${yr.gregorianRange} (${samvatText})`;

        return (
          <div key={`annual-year-${yr.yearIndex ?? idx}`} data-section={`year-${idx + 1}`} className={sectionClass}>
            {renderChapterBanner(
              chapterNum,
              "🗓️",
              `ವರ್ಷ ${knOrdinals[idx] || (idx + 1)}: ${yr.gregorianRange} (${samvatText})`,
              `Year ${idx + 1}: ${yr.gregorianRange} (${samvatText})`,
              resolvedYearTitle
            )}

            {renderContemplationRibbon(
              "❖",
              "ವರ್ಷದ ಪ್ರಮುಖ ಪ್ರಶ್ನೆ",
              "Annual Destiny Inquest",
              yr.questionInquest || (
                isKn ? `ಈ ${yr.gregorianRange} ವರ್ಷದಲ್ಲಿ ನನ್ನ ಜೀವನದ ಪ್ರಮುಖ ತಿರುವು, ಸುವರ್ಣಾವಕಾಶಗಳು ಮತ್ತು ಜಾಗರೂಕತೆ ವಹಿಸಬೇಕಾದ ಅಂಶಗಳು ಯಾವುವು?`
                  : isMr ? `या ${yr.gregorianRange} वर्षात माझ्या जीवनातील महत्त्वाचे वळण, सुवर्णसंधी व कोणती दक्षता घ्यावी लागेल?`
                    : isHi ? `इस ${yr.gregorianRange} वर्ष में मेरे जीवन का मुख्य मोड़, स्वर्णिम अवसर एवं कौन सी सावधानियां रखनी होंगी?`
                      : isTe ? `ఈ ${yr.gregorianRange} సంవత్సరంలో నా జీవితంలో ముఖ్యమైన మలుపు, సువర్ణావకాశాలు మరియు తీసుకోవాల్సిన జాగ్రత్తలు ఏమిటి?`
                        : isTa ? `இந்த ${yr.gregorianRange} ஆண்டில் எனது வாழ்க்கையின் முக்கிய திருப்புமுனை, பொற்கால வாய்ப்புகள் மற்றும் எச்சரிக்கைகள் யாவை?`
                          : `What are the defining turning points, golden opportunity windows, and vital cautions for the ${yr.gregorianRange} cycle?`
              ),
              "वर्षातील मुख्य प्रश्न",
              "वर्ष का मुख्य प्रश्न",
              "సంవత్సరపు ప్రధాన ప్రశ్న",
              "ஆண்டின் முக்கிய கேள்வி"
            )}

            {/* Astronomical Details: Dasha, Muntha, Moorthy Nirnaya, SAV in Clean Q&A Ribbon */}
            <div className="rounded-xl border border-amber-700/30 bg-amber-100/60 p-4 mb-6 shadow-xs font-serif text-xs">
              <div className="border-l-2 border-amber-700/50 pl-3.5 py-0.5 space-y-1">
                <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                  {isKn ? "ಜ್ಯೋತಿಷ್ಯ ಪಂಚಾಂಗ ಗಣನೆ (ಸಂವತ್ಸರ, ದಶಾ, ಮುಂಥಾ & ಮೂರ್ತಿ ನಿರ್ಣಯ):"
                    : isMr ? "ज्योतिष पंचांग गणना (संवत्सर, दशा, मुंथा व मूर्ती निर्णय):"
                    : isHi ? "ज्योतिष पंचांग गणना (संवत्सर, दशा, मुंथा एवं मूर्ति निर्णय):"
                    : isTe ? "జ్యోతిష్య పంచాంగ గణన (సంవత్సరం, దశ, ముంథా & మూర్తి నిర్ణయం):"
                    : isTa ? "ஜோதிட பஞ்சாங்க கணிப்பு (வருடம், தசை, முந்தா & மூர்த்தி நிர்ணயம்):"
                    : "Astronomical & Panchanga Computation (Samvatsara, Dasha, Muntha & Moorthy):"}
                </span>
                <p className="text-amber-950 leading-relaxed font-sans">
                  <strong className="text-amber-900">{isKn ? "ಸಂವತ್ಸರ & ಶಕ:" : isMr ? "संवत्सर व शक:" : isHi ? "संवत्सर एवं शक:" : isTe ? "సంవత్సరం & శకం:" : isTa ? "வருடம் & சகாப்தம்:" : "Samvatsara & Shaka:"}</strong> {yr.samvatsaraNative || (isKn ? yr.samvatsaraKn : isMr ? yr.samvatsaraKn : yr.samvatsaraEn)} ({formatNumber6L(yr.shakaYear, lang)})
                  <span className="mx-2 text-amber-700/60">•</span>
                  <strong className="text-amber-900">{isKn ? "ದಶಾ & ಭುಕ್ತಿ:" : isMr ? "दशा व भुक्ती:" : isHi ? "दशा एवं भुक्ति:" : isTe ? "దశ & భుక్తి:" : isTa ? "தசை & புக்தி:" : "Active Dasha:"}</strong> {yr.activeDashaPeriodText}
                  <span className="mx-2 text-amber-700/60">•</span>
                  <strong className="text-amber-900">{t("munthaBadge")}:</strong> {yr.munthaHouse ? `${formatNumber6L(yr.munthaHouse, lang)}${isKn ? "ನೇ ಭಾವ" : isMr ? "वा भाव" : isHi ? "वां भाव" : isTe ? "వ భావం" : isTa ? "-ம் பாவம்" : "th House"} (${yr.munthaRashi || ""})` : "—"}
                  <span className="mx-2 text-amber-700/60">•</span>
                  <strong className="text-amber-900">{isKn ? "ಮೂರ್ತಿ & ಸರ್ವಾಷ್ಟಕವರ್ಗ:" : isMr ? "मूर्ती व सर्व-अष्टकवर्ग:" : isHi ? "मूर्ति एवं सर्वाष्टकवर्ग:" : isTe ? "మూర్తి & సర్వాష్టకవర్గం:" : isTa ? "மூர்த்தி & சர்வாஷ்டகவர்க்கம்:" : "Moorthy & SAV:"}</strong> {yr.savPoints !== undefined ? (typeof yr.savPoints === "number" ? `${formatNumber6L(yr.savPoints, lang)}/${formatNumber6L(56, lang)}` : `${formatNumber6L(yr.savPoints.saturnHousePoints, lang)}/${formatNumber6L(56, lang)}`) : "—"}
                </p>
              </div>
            </div>

            {/* Main Narrative Card for the Year */}
            <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
              {/* Year Inquest & Verdict in Visual Heritage Layout */}
              <div className="rounded-xl border border-amber-700/30 bg-amber-100/40 p-5 shadow-xs font-serif space-y-4">
                {/* Core Takeaway + Vitality Meter */}
                {yr.yearTakeawayOneLiner && (
                  <div className="border-l-2 border-amber-700/50 pl-3.5 py-0.5 space-y-2">
                    <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block">
                      {isKn ? "ವರ್ಷದ ಪ್ರಮುಖ ಪ್ರಶ್ನೆ: ಈ ವರ್ಷದ ಮುಖ್ಯಾಂಶ (ಏಕವಾಕ್ಯ ಸಾರಾಂಶ) ಹಾಗೂ ಪ್ರಮುಖ ತಿರುವು ಏನು?"
                        : isMr ? "वर्षातील मुख्य प्रश्न: या वर्षाचा मुख्य निष्कर्ष (एका ओळीत सारांश) काय आहे?"
                        : isHi ? "वर्ष का मुख्य प्रश्न: इस वर्ष का मुख्य निष्कर्ष (एक पंक्ति में सार) क्या है?"
                        : isTe ? "సంవత్సరపు ప్రధాన ప్రశ్న: ఈ సంవత్సరపు ముఖ్యాంశం (ఒకే వాక్య సారాంశం) ఏమిటి?"
                        : isTa ? "ஆண்டின் முக்கிய கேள்வி: இந்த ஆண்டின் முக்கிய சுருக்கம் (ஒரே வரி சுருக்கம்) என்ன?"
                        : "Annual Inquest: What is the Year's Core Takeaway (One-Line Summary)?"}
                    </span>
                    <p className="text-base font-black text-amber-950 font-serif italic leading-relaxed">
                      "{yr.yearTakeawayOneLiner}"
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-amber-900">
                      <span>{yr.starDisplay || "⭐⭐⭐⭐"}</span>
                      {yr.vitalityScore && (
                        <span>• <strong className="text-amber-950">{formatNumber6L(yr.vitalityScore, lang)}% {isKn ? "ಭಾಗ್ಯೋದಯ ಬಲ" : isMr ? "भाग्योदय बळ" : isHi ? "भाग्योदय बल" : isTe ? "భాగ్యోదయ బలం" : isTa ? "பாக்யோதய பலம்" : "Auspicious Force"}</strong></span>
                      )}
                      {yr.yearThemeBadge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-200/80 border border-amber-600/40 font-bold text-amber-950">
                          🌟 {yr.yearThemeBadge}
                        </span>
                      )}
                    </div>
                    {yr.vitalityScore && (
                      <div className="w-full h-2.5 rounded-full bg-amber-200/70 border border-amber-400/50 overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(20, Math.min(100, yr.vitalityScore))}%`,
                            background: yr.vitalityScore >= 85
                              ? "linear-gradient(90deg, #b45309 0%, #15803d 100%)"
                              : "linear-gradient(90deg, #d97706 0%, #92400e 100%)",
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* 4 Pillars Annual Verdict in Structured 2x2 Visual Cards */}
                {yr.fourPillarsAnnualVerdict && (
                  <div className="pt-2 space-y-2.5">
                    <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block">
                      {isChild
                        ? (isKn ? "ಪ್ರಶ್ನೆ: ಜೀವನದ ೪ ಸ್ತಂಭಗಳ (ವಿದ್ಯಾಭ್ಯಾಸ, ಪೋಷಕರ ನಿಧಿ, ಕುಟುಂಬ, ಆರೋಗ್ಯ) ವಾರ್ಷಿಕ ಸ್ಥಿತಿ ಹೇಗಿದೆ?"
                          : isMr ? "प्रश्न: बालजीवनाचे ४ स्तंभ (शिक्षण, शैक्षणिक निधी, कुटुंब, आरोग्य) या वर्षात कसे राहतील?"
                          : isHi ? "प्रश्न: बाल जीवन के ४ स्तंभ (शिक्षा, शिक्षा कोष, परिवार, स्वास्थ्य) का इस वर्ष क्या फलादेश है?"
                          : isTe ? "ప్రశ్న: జీవిత 4 స్తంభాల (చదువు, విద్యా నిధి, కుటుంబం, ఆరోగ్యం) వార్షిక స్థితి ఎలా ఉంది?"
                          : isTa ? "கேள்வி: வாழ்க்கையின் 4 தூண்கள் (கல்வி, பெற்றோர் நிதி, குடும்பம், ஆரோக்கியம்) இந்த ஆண்டு எவ்வாறு இருக்கும்?"
                          : "Inquest: How do the 4 Pillars (Education, Parental Fund, Family, Health) perform this year?")
                        : isAdolescent
                          ? (isKn ? "ಪ್ರಶ್ನೆ: ಜೀವನದ ೪ ಸ್ತಂಭಗಳ (ಉನ್ನತ ವ್ಯಾಸಂಗ, ಕೌಶಲ್ಯ/ನಿಧಿ, ಕುಟುಂಬ, ಆರೋಗ್ಯ) ವಾರ್ಷಿಕ ಸ್ಥಿತಿ ಹೇಗಿದೆ?"
                            : isMr ? "प्रश्न: युवा जीवनाचे ४ स्तंभ (उच्च शिक्षण, कौशल्य/निधी, कुटुंब, आरोग्य) या वर्षात कसे राहतील?"
                            : isHi ? "प्रश्न: युवा जीवन के ४ स्तंभ (उच्च शिक्षा, कौशल/कोष, परिवार, स्वास्थ्य) का इस वर्ष क्या फलादेश है?"
                            : isTe ? "ప్రశ్న: 4 స్తంభాల (ఉన్నత చదువు, నైపుణ్యాలు/నిధి, కుటుంబం, ఆరోగ్యం) వార్షిక స్థితి ఎలా ఉంది?"
                            : isTa ? "கேள்வி: 4 தூண்கள் (உயர்கல்வி, திறன்கள்/நிதி, குடும்பம், ஆரோக்கியம்) இந்த ஆண்டு எவ்வாறு இருக்கும்?"
                            : "Inquest: How do the 4 Pillars (Higher Academics, Skills/Fund, Family, Health) perform this year?")
                          : (isKn ? "ಪ್ರಶ್ನೆ: ಜೀವನದ ೪ ಸ್ತಂಭಗಳ (ವೃತ್ತಿ, ಧನ, ಕುಟುಂಬ, ಆರೋಗ್ಯ) ವಾರ್ಷಿಕ ಸ್ಥಿತಿ ಹೇಗಿದೆ?"
                            : isMr ? "प्रश्न: जीवनाचे ४ स्तंभ (व्यवसाय, वित्त, कुटुंब, आरोग्य) या वर्षात कसे राहतील?"
                            : isHi ? "प्रश्न: जीवन के ४ स्तंभ (कार्यक्षेत्र, धन, परिवार, स्वास्थ्य) का इस वर्ष क्या फलादेश है?"
                            : isTe ? "ప్రశ్న: జీవిత 4 స్తంభాల (వృత్తి, ధనం, కుటుంబం, ఆరోగ్యం) వార్షిక ఫలితాలు ఎలా ఉన్నాయి?"
                            : isTa ? "கேள்வி: வாழ்க்கையின் 4 தூண்கள் (தொழில், தனம், குடும்பம், ஆரோக்கியம்) இந்த ஆண்டு எப்படி இருக்கும்?"
                            : "Inquest: How do the 4 Life Pillars (Career, Wealth, Family, Health) perform this year?")}
                    </span>
                    <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                      {[
                        {
                          key: "career",
                          icon: isChild ? "📚" : isAdolescent ? "🎓" : "💼",
                          label: isChild ? (isKn ? "ವಿದ್ಯಾಭ್ಯಾಸ:" : isMr ? "शिक्षण:" : isHi ? "शिक्षा:" : isTe ? "విద్య:" : isTa ? "கல்வி:" : "Education:")
                            : isAdolescent ? (isKn ? "ಉನ್ನತ ವ್ಯಾಸಂಗ:" : isMr ? "उच्च शिक्षण:" : isHi ? "उच्च शिक्षा:" : isTe ? "ఉన్నత చదువు:" : isTa ? "உயர்கல்வி:" : "Academics:")
                            : (isKn ? "ವೃತ್ತಿ:" : isMr ? "व्यवसाय:" : isHi ? "कार्यक्षेत्र:" : isTe ? "వృత్తి:" : isTa ? "தொழில்:" : "Career:"),
                          item: yr.fourPillarsAnnualVerdict.career,
                        },
                        {
                          key: "wealth",
                          icon: isChild ? "🌱" : "💰",
                          label: isChild ? (isKn ? "ವಿದ್ಯಾ ನಿಧಿ:" : isMr ? "शैक्षणिक निधी:" : isHi ? "शिक्षा कोष:" : isTe ? "విద్యా నిధి:" : isTa ? "கல்வி நிதி:" : "Education Fund:")
                            : isAdolescent ? (isKn ? "ಕೌಶಲ್ಯ & ನಿಧಿ:" : isMr ? "कौशल्य व निधी:" : isHi ? "कौशल एवं कोष:" : isTe ? "నైపుణ్యాలు & నిధి:" : isTa ? "திறன் & நிதி:" : "Skills & Fund:")
                            : (isKn ? "ಧನ:" : isMr ? "वित्त:" : isHi ? "धन:" : isTe ? "ధనం:" : isTa ? "தனம்:" : "Wealth:"),
                          item: yr.fourPillarsAnnualVerdict.wealth,
                        },
                        {
                          key: "family",
                          icon: "🏡",
                          label: isKn ? "ಕುಟುಂಬ:" : isMr ? "कुटुंब:" : isHi ? "परिवार:" : isTe ? "కుటుంబం:" : isTa ? "குடும்பம்:" : "Family:",
                          item: yr.fourPillarsAnnualVerdict.family,
                        },
                        {
                          key: "health",
                          icon: "🩺",
                          label: isKn ? "ಆರೋಗ್ಯ:" : isMr ? "आरोग्य:" : isHi ? "स्वास्थ्य:" : isTe ? "ఆరోగ్యం:" : isTa ? "ஆரோக்கியம்:" : "Health:",
                          item: yr.fourPillarsAnnualVerdict.health,
                        },
                      ].map((pillar) => {
                        const isGood = pillar.item.status === "good";
                        const isCaution = pillar.item.status === "caution";
                        return (
                          <div
                            key={pillar.key}
                            className={`rounded-lg border p-3 ${
                              isGood
                                ? "bg-emerald-50/75 border-emerald-300"
                                : isCaution
                                  ? "bg-orange-100/70 border-amber-400"
                                  : "bg-white/90 border-amber-300"
                            }`}
                          >
                            <div className="font-black text-amber-950 mb-1 flex items-center gap-1.5">
                              <span>{pillar.icon}</span>
                              <span>{pillar.label}</span>
                            </div>
                            <p className="text-amber-950 leading-relaxed font-medium">
                              {pillar.item.text}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Golden Months & Caution Month in Q&A */}
                {(yr.goldenMonthsHighlight || yr.cautionMonthHighlight) && (
                  <div className="border-l-2 border-amber-700/50 pl-3.5 py-0.5">
                    <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                      {isKn ? "ಪ್ರಶ್ನೆ: ಯಾವ ತಿಂಗಳುಗಳು ಅತ್ಯಂತ ಸುವರ್ಣ ಫಲಪ್ರದ ಹಾಗೂ ಯಾವಾಗ ಎಚ್ಚರಿಕೆ ಅಗತ್ಯ?"
                        : isMr ? "प्रश्न: कोणते महिने सर्वाधिक सुवर्ण फलदायी व कधी सावधगिरी आवश्यक?"
                        : isHi ? "प्रश्न: कौन से महीने सर्वाधिक स्वर्णिम फलदायी एवं कब सावधानी आवश्यक है?"
                        : isTe ? "ప్రశ్న: ఏ నెలలు అత్యంత శుభప్రదమైనవి మరియు ఎప్పుడు జాగ్రత్త అవసరం?"
                        : isTa ? "கேள்வி: எந்த மாதங்கள் பொற்கால பலன்களைத் தரும் மற்றும் எப்போது எச்சரிக்கை தேவை?"
                        : "Inquest: What are the Golden Months and Cautionary Periods?"}
                    </span>
                    <p className="text-xs text-amber-950 leading-relaxed font-sans">
                      {yr.goldenMonthsHighlight && (
                        <span>
                          <strong className="text-amber-900">{isKn ? "ಸುವರ್ಣ ಫಲಪ್ರದ ತಿಂಗಳುಗಳು:" : isMr ? "सुवर्ण फलदायी महिने:" : isHi ? "स्वर्णिम फलदायी माह:" : isTe ? "సువర్ణ మాసాలు:" : isTa ? "பொற்கால மாதங்கள்:" : "Golden Months:"}</strong> {yr.goldenMonthsHighlight}
                        </span>
                      )}
                      {yr.goldenMonthsHighlight && yr.cautionMonthHighlight && <span className="mx-2 text-amber-700/60">•</span>}
                      {yr.cautionMonthHighlight && (
                        <span>
                          <strong className="text-amber-900">{isKn ? "ತಾಳ್ಮೆಯ ಎಚ್ಚರಿಕೆಯ ತಿಂಗಳು:" : isMr ? "सावधगिरीचा महिना:" : isHi ? "सावधानी का माह:" : isTe ? "జాగ్రత్త మాసం:" : isTa ? "எச்சரிக்கை மாதம்:" : "Caution Month:"}</strong> {yr.cautionMonthHighlight}
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Gochara Confluence & Astronomical Analysis in Clean Q&A */}
              <div className="space-y-3 pb-4 border-b border-amber-700/20 text-xs font-serif">
                <div className="border-l-2 border-amber-700/50 pl-3.5 py-0.5 space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ಶನಿ ಹಾಗೂ ದೇವಗುರು ಬೃಹಸ್ಪತಿಯ ಗೋಚಾರ ಫಲ ಹೇಗಿದೆ?"
                      : isMr ? "प्रश्न: शनि व देवगुरूंचे गोचर फळ काय सांगते?"
                      : isHi ? "प्रश्न: शनि एवं देवगुरु बृहस्पति का गोचर फल कैसा है?"
                      : isTe ? "ప్రశ్న: శని మరియు గురు గ్రహ గోచార ఫలం ఎలా ఉంది?"
                      : isTa ? "கேள்வி: சனி மற்றும் குரு கோசார பலன் எவ்வாறு உள்ளது?"
                      : "Inquest: How do Saturn and Jupiter Transits impact this year?"}
                  </span>
                  <p className="text-amber-950 leading-relaxed font-sans">
                    <strong className="text-amber-900">{isKn ? "ಶನಿ ಮಹಾರಾಜರ ಗೋಚಾರ:" : isMr ? "शनि महाराजांचे गोचर:" : isHi ? "शनि देव का गोचर:" : isTe ? "శని గోచారం:" : isTa ? "சனி கோசாரம்:" : "Saturn Transit:"}</strong> {yr.shaniGocharaText}
                    <span className="mx-2 text-amber-700/60">•</span>
                    <strong className="text-amber-900">{isKn ? "ದೇವಗುರು ಬೃಹಸ್ಪತಿ ಗೋಚಾರ:" : isMr ? "देवगुरूंचे गोचर:" : isHi ? "देवगुरु बृहस्पति गोचर:" : isTe ? "గురు గోచారం:" : isTa ? "குரு கோசாரம்:" : "Jupiter Transit:"}</strong> {yr.guruGocharaText}
                  </p>
                </div>

                {(yr.taraBala || yr.vedhaAnalysis) && (
                  <div className="border-l-2 border-amber-700/50 pl-3.5 py-0.5 space-y-1">
                    <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                      {isKn ? "ಪ್ರಶ್ನೆ: ನವತಾರಾ ಬಲ ಹಾಗೂ ಗೋಚಾರ ನಿರ್ವೇಧ ಸ್ಥಿತಿಯ ಫಲವೇನು?"
                        : isMr ? "प्रश्न: नवतारा बळ व गोचर वेध स्थितीचा काय प्रभाव आहे?"
                        : isHi ? "प्रश्न: नवतारा बल एवं गोचर वेध स्थिति का क्या प्रभाव है?"
                        : isTe ? "ప్రశ్న: నవతార బలం మరియు గోచార వేధ ప్రభావం ఏమిటి?"
                        : isTa ? "கேள்வி: நவதாரா பலம் மற்றும் கோசார வேதை விளைவு என்ன?"
                        : "Inquest: What is the Navatara Bala and Gochara Vedha Analysis?"}
                    </span>
                    <p className="text-amber-950 leading-relaxed font-sans">
                      {yr.taraBala && (
                        <span>
                          <strong className="text-amber-900">{isKn ? "ನವತಾರಾ ಬಲ ನಿರ್ಣಯ:" : isMr ? "नवतारा / ताराबळ निर्णय:" : isHi ? "नवतारा बल निर्णय:" : isTe ? "నవతార బలం:" : isTa ? "நவதாரா பலன்:" : "Navatara Bala:"} ({yr.taraBala.taraName})</strong> {yr.taraBala.analysisText}
                        </span>
                      )}
                      {yr.taraBala && yr.vedhaAnalysis && <span className="mx-2 text-amber-700/60">•</span>}
                      {yr.vedhaAnalysis && (
                        <span>
                          <strong className="text-amber-900">{isKn ? "ಗೋಚಾರ ನಿರ್ವೇಧ ಸ್ಥಿತಿ:" : isMr ? "गोचर वेध निर्णय:" : isHi ? "गोचर वेध निर्णय:" : isTe ? "గోచార వేధ నిర్ణయం:" : isTa ? "கோசார வேத நிலை:" : "Gochara Vedha:"}</strong> {yr.vedhaAnalysis.vedhaDetails}
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Annual Milestone Focus Strip (Ensures AI + Engine Headline is visibly spotlighted!) */}
              {yr.headline && (
                <div className="rounded-xl border-l-4 border-amber-700 bg-amber-100/75 px-4 py-3 shadow-2xs">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    🎯 {isKn ? "ವರ್ಷದ ಪ್ರಮುಖ ಘಟ್ಟ & ಸಾರಾಂಶ:" : isMr ? "वर्षातील मुख्य टप्पा:" : isHi ? "वर्ष का प्रमुख पड़ाव:" : isTe ? "సంవత్సరపు ప్రధాన మలుపు:" : isTa ? "ஆண்டின் முக்கிய மைல்கல்:" : "Key Annual Milestone:"}
                  </span>
                  <p className="text-sm font-extrabold text-amber-950 font-serif leading-relaxed">
                    {yr.headline}
                  </p>
                </div>
              )}

              {/* Substantive Paragraphs: 3 Detailed Paragraphs with Friendly Subheadings */}
              <div className="space-y-5">
                {yr.paragraphs && yr.paragraphs.length > 0 ? (
                  yr.paragraphs.map((p, pIdx) => {
                    const subhead = getParagraphSubheading(pIdx, lang);
                    return (
                      <div key={`yr-${idx}-p-${pIdx}`} className="space-y-1.5">
                        {subhead && (
                          <h4 className="text-sm font-black text-amber-900 uppercase tracking-normal flex items-center gap-1.5">
                            <span className="text-amber-700">❖</span>
                            <span>{subhead}</span>
                          </h4>
                        )}
                        <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
                          {p}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <>
                    <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
                      {yr.headline}
                    </p>
                    {yr.whatToExpect && yr.whatToExpect.length > 0 && (
                      <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
                        {yr.whatToExpect.join(" ")}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* 4 Quarterly Seasons Inquest & Forecast in 2x2 Visual Card Grid */}
              {yr.seasons && yr.seasons.length > 0 && (
                <div className="pt-4 border-t border-amber-700/20 space-y-3 font-serif">
                  <div className="flex items-center gap-2 border-b border-amber-700/20 pb-1.5">
                    <span className="text-base">🌸</span>
                    <span className="text-base font-black text-amber-950">
                      {t("quarterlyForecastHeader")}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {yr.seasons.map((q, qIdx) => (
                      <div
                        key={`season-${idx}-${q.quarterIndex ?? qIdx}`}
                        className="rounded-xl border border-amber-700/30 bg-white/90 p-3.5 shadow-2xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1 border-b border-amber-700/15 pb-1">
                          <span className="font-black text-amber-950 text-xs">
                            {q.seasonName} ({q.gregorianMonths})
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            ✨ {q.opportunityBadge}
                          </span>
                        </div>
                        <p className="text-amber-900 leading-relaxed font-sans text-xs">
                          {q.predictedOutcome}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Turning Point, Caution & Non-Duplicate Annual Remedial Shield */}
              <div className="space-y-3 pt-4 border-t border-amber-700/20 text-xs font-serif">
                <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ಈ ವರ್ಷದ ಪ್ರಮುಖ ತಿರುವು, ಸುವರ್ಣಾವಕಾಶ ಹಾಗೂ ಎಚ್ಚರಿಕೆ ಏನು?"
                      : isMr ? "प्रश्न: या वर्षाचे मुख्य वळण, सुवर्णसंधी व काय दक्षता घ्यावी?"
                      : isHi ? "प्रश्न: इस वर्ष का मुख्य मोड़, स्वर्णिम अवसर एवं क्या सावधानी रखें?"
                      : isTe ? "ప్రశ్న: ఈ సంవత్సరపు ముఖ్య మలుపు, సువర్ణావకాశం & తీసుకోవాల్సిన జాగ్రత్త ఏమిటి?"
                      : isTa ? "கேள்வி: இந்த ஆண்டின் முக்கிய திருப்பம், பொற்கால வாய்ப்பு & எச்சரிக்கை என்ன?"
                      : "Inquest: What is the Turning Point, Golden Window and Caution?"}
                  </span>
                  <div className="text-amber-950 leading-relaxed font-sans space-y-1">
                    <p>
                      <strong className="text-amber-900">🔄 {t("turningPointLabel")}:</strong> {yr.turningPointSeason}
                      <span className="mx-2 text-amber-700/60">•</span>
                      <strong className="text-amber-900">✨ {t("goldenWindowLabel")}:</strong> {yr.goldenOpportunityWindow}
                    </p>
                    <p>
                      <strong className="text-amber-900">🛡️ {t("cautionLabel")}:</strong> {yr.cautionAndGuidance}
                    </p>
                  </div>
                </div>

                {(() => {
                  const yrRem = data.yearSpecificRemedies?.[idx];
                  const shieldContent = yrRem
                    ? `${yrRem.gokarnaSeva}${yrRem.mantra ? ` • 📿 ${yrRem.mantra}` : ""}`
                    : (yr.vedhaAnalysis?.vedhaDetails || yr.goldenOpportunityWindow);
                  return (
                    <div className="rounded-xl border border-amber-700/35 bg-amber-100/75 p-3.5">
                      <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                        🛕 {isKn ? "ವಾರ್ಷಿಕ ಪರಿಹಾರ ಹಾಗೂ ಅನುಷ್ಠಾನ" : isMr ? "वार्षिक उपाय व अनुष्ठान" : isHi ? "वार्षिक परिहार एवं अनुष्ठान" : isTe ? "వార్షిక పరిహారం & అనుష్ఠానం" : isTa ? "வருடாந்திர பரிகாரம் & வழிபாடு" : "Annual Remedial Shield"}
                      </span>
                      <p className="text-xs font-bold text-amber-950 leading-relaxed font-sans">
                        {shieldContent}
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        );
      })}

      {/* ── COLLECTION NAGALU & JEWELRY FORECAST (Placed naturally after Year 1-5) ── */}
      {data.nagaluRoadmap && (
        <div data-section="collection-nagalu" className="pdf-section w-full px-12 mb-6 relative z-10">
          <div className="relative rounded-2xl border-2 border-amber-600/80 bg-gradient-to-br from-amber-100/95 via-yellow-50/90 to-amber-100/95 p-6 shadow-md overflow-hidden">
            <div className="absolute inset-2 border border-amber-700/30 rounded-xl pointer-events-none" />
            <div className="absolute inset-3 border border-dashed border-amber-700/20 rounded-xl pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-amber-700/30 pb-3">
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-800/15 border border-amber-800/30 rounded-full text-xs font-black text-amber-950 uppercase tracking-normal mb-1.5 break-words" style={{ letterSpacing: 'normal' }}>
                    <span>🪙💍</span>
                    <span>{data.nagaluRoadmap.title}</span>
                  </div>
                  <p className="text-xs text-amber-900/80 font-serif italic break-words">
                    {data.nagaluRoadmap.subtitle}
                  </p>
                </div>
                <div className="px-3 py-1.5 bg-amber-200/80 rounded-xl border border-amber-600/40 text-xs font-black text-amber-950 shrink-0">
                  {data.nagaluRoadmap.favorableGemstoneMetals}
                </div>
              </div>

              <div className="space-y-3 text-xs font-serif pt-1">
                <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ಜನ್ಮ ಕುಂಡಲಿಯ ಧನಭಾವ (೨ನೇ ಮನೆ) & ದ್ರವ್ಯ ಸಂಚಯ ಯೋಗದ ಸ್ಥಿತಿ ಏನು?"
                      : isMr ? "प्रश्न: जन्मपत्रिकेतील द्वितीय भाव व सुवर्ण संचय योगाची स्थिती काय आहे?"
                      : isHi ? "प्रश्न: जन्म कुंडली के द्वितीय भाव एवं स्वर्ण संचय योग की स्थिति क्या है?"
                      : isTe ? "ప్రశ్న: ధనభావం (2వ ఇల్లు) మరియు ద్రవ్య సంచయ యోగ స్థితి ఏమిటి?"
                      : isTa ? "கேள்வி: தனபாவம் (2-ம் வீடு) மற்றும் பொன் சேமிப்பு யோக நிலை என்ன?"
                      : "Inquest: What is the Dhana Bhava (2nd House) & Treasury Accumulation Outlook?"}
                  </span>
                  <p className="text-amber-950 leading-relaxed font-sans">
                    <strong className="text-amber-900">{isKn ? "ಧನಭಾವ (೨ನೇ ಮನೆ) & ದ್ರವ್ಯ ಸಂಚಯ ಯೋಗ:" : isMr ? "द्वितीय भाव व सुवर्ण संचय:" : isHi ? "द्वितीय भाव एवं स्वर्ण संचय:" : isTe ? "ధనభావం (2వ ఇల్లు) & ద్రవ్య సంచయం:" : isTa ? "தனபாவம் (2-ம் இடம்) & பொன் சேமிப்பு:" : "Dhana Bhava & Treasury Protection:"}</strong> {data.nagaluRoadmap.dhanaBhavaDisposition}
                  </p>
                </div>

                <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ಮುಂಬರುವ ೫ ವರ್ಷಗಳ ಒಟ್ಟು ಚಿನ್ನ-ಆಭರಣ ವೃದ್ಧಿ ಮುನ್ನೋಟ ಹೇಗಿದೆ?"
                      : isMr ? "प्रश्न: आगामी ५ वर्षांचा एकूण सुवर्ण व दागिने वृद्धी अहवाल काय सांगतो?"
                      : isHi ? "प्रश्न: आगामी ५ वर्षों का समग्र स्वर्ण-आभूषण वृद्धि फलादेश क्या है?"
                      : isTe ? "ప్రశ్న: రాబోయే 5 సంవత్సరాల మొత్తం బంగారు-ఆభరణాల వృద్ధి నివేదిక ఏమిటి?"
                      : isTa ? "கேள்வி: அடுத்த 5 ஆண்டுகளின் தங்கம்-ஆபரண வளர்ச்சி கண்ணோட்டம் என்ன?"
                      : "Inquest: What is the 5-Year Overall Jewelry & Precious Assets Growth?"}
                  </span>
                  <p className="text-amber-950 leading-relaxed font-sans">
                    <strong className="text-amber-900">{isKn ? "೫ ವರ್ಷಗಳ ಒಟ್ಟು ಚಿನ್ನ-ಆಭರಣ ವೃದ್ಧಿ ಮುನ್ನೋಟ:" : isMr ? "५ वर्षांचा एकूण सुवर्ण वृद्धी अहवाल:" : isHi ? "५ वर्षीय स्वर्ण-आभूषण वृद्धि सारांश:" : isTe ? "5 సంవత్సరాల మొత్తం బంగారు-ఆభరణాల వృద్ధి:" : isTa ? "5 ஆண்டுகளுக்கான தங்க-ஆபரண வளர்ச்சி:" : "5-Year Overall Jewelry Growth:"}</strong> {data.nagaluRoadmap.overallYogaSummary}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-amber-700/30 bg-amber-100/50 p-4 shadow-2xs">
                  <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                    <span className="text-amber-800">❖</span>
                    <span>
                      {isKn ? "ಚಿನ್ನಾಭರಣ ಖರೀದಿ ಭವಿಷ್ಯ & ಮಾರ್ಗದರ್ಶನ — ಮುಂಬರುವ ೫ ವರ್ಷಗಳಲ್ಲಿ ನಗನಾಣ್ಯ ಖರೀದಿಗೆ ಅತ್ಯಂತ ಶುಭ ಕಾಲ ಯಾವುದು?"
                        : isMr ? "दागिने खरेदी भविष्य व मार्गदर्शन — पुढील ५ वर्षांत सुवर्ण व दागिने खरेदीसाठी सर्वोत्तम काळ कोणता?"
                        : isHi ? "स्वर्ण क्रय फलादेश एवं मार्गदर्शन — आगामी ५ वर्षों में स्वर्ण एवं आभूषण क्रय हेतु सर्वश्रेष्ठ काल कौन सा है?"
                        : isTe ? "బంగారు ఆభరణాల కొనుగోలు మార్గదర్శనం — రాబోయే 5 సంవత్సరాలలో బంగారం మరియు ఆభరణాల కొనుగోలుకు అనుకూల సమయం ఏది?"
                        : isTa ? "தங்க நகைகள் வாங்கும் வழிகாட்டல் — அடுத்த 5 ஆண்டுகளில் தங்கம் மற்றும் ஆபரணங்கள் வாங்க உகந்த காலம் எது?"
                        : "Gold & Jewelry Forecast — Which are the most auspicious windows for acquiring gold in the next 5 years?"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-amber-950 font-serif">
                    {isKn ? "ಜಾತಕರ ೨ನೇ ಧನಭಾವ ಹಾಗೂ ಗುರು-ಶುಕ್ರರ ಶುಭ ಗೋಚಾರದ ಆಧಾರದ ಮೇಲೆ ಪ್ರತಿ ವರ್ಷದ ಸುವರ್ಣ ಯೋಗ ಬಲ ಹಾಗೂ ಶುಭ ಮುಹೂರ್ತಗಳನ್ನು ನಿಖರವಾಗಿ ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ:"
                      : isMr ? "द्वितीय धनभाव व गुरु-शुक्राच्या शुभ गोचरावर आधारित प्रत्येक वर्षातील सुवर्ण योग व शुभ मुहूर्त खालीलप्रमाणे आहेत:"
                      : isHi ? "द्वितीय धन भाव एवं गुरु-शुक्र के शुभ गोचर के आधार पर प्रतिवर्ष स्वर्णिम योग एवं शुभ मुहूर्त का विश्लेषण:"
                      : isTe ? "ద్వితీయ ధనభావం మరియు గురు-శుక్రుల గోచార బలం ఆధారంగా ప్రతి సంవత్సరం బంగారు ఆభరణాల యోగం:"
                      : isTa ? "2ம் இடம் மற்றும் குரு-சுக்கிரன் பலத்தின் அடிப்படையில் 5 ஆண்டுகளுக்கான தங்க நகைகள் வாங்கும் யோகம்:"
                      : "Based on the 2nd house of wealth and Jupiter-Venus transits, here is the year-by-year jewelry and gold acquisition outlook:"}
                  </p>
                </div>

                <div className="space-y-3">
                  {data.nagaluRoadmap.yearlyTimeline.map((yrItem, idx) => (
                    <div key={yrItem.yearIndex || idx} className="rounded-xl border border-amber-700/30 bg-white/85 p-4 shadow-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/20 pb-2">
                        <div>
                          <span className="text-sm font-black text-amber-950">{yrItem.yearRange}</span>
                          <span className="ml-2 text-xs text-amber-800 font-semibold">({yrItem.samvatsara})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-amber-600 font-bold text-sm">{yrItem.starRating}</span>
                          <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900">
                            {formatNumber6L(yrItem.suitabilityScore, lang)}% {isKn ? "ಯೋಗ ಬಲ" : isMr ? "योग बळ" : isHi ? "योग बल" : isTe ? "యోగ బలం" : isTa ? "யோக பலம்" : "Score"}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-amber-950 font-serif leading-relaxed">
                        {yrItem.prediction}
                      </p>
                      <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 bg-amber-50/80 px-3 py-1.5 rounded-lg border border-amber-200">
                        <span className="text-amber-700">✨</span>
                        <span>{isKn ? "ಶುಭ ಮುಹೂರ್ತ & ನಕ್ಷತ್ರ" : isMr ? "शुभ मुहूर्त व नक्षत्र" : isHi ? "शुभ मुहूर्त एवं नक्षत्र" : isTe ? "శుభ ముహూర్తం & నక్షత్రం" : isTa ? "சுப முகூர்த்தம் & நட்சத்திரம்" : "Auspicious Muhurta"}: {yrItem.auspiciousMuhurta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CHAPTER 12: AUSPICIOUS MUHURTAS, SACRED STOTRA & ANNUAL GOKARNA PARIHARA ── */}
      <div data-section="stotra-remedies" className={sectionClass}>
        {renderChapterBanner(
          2 + data.chapters.length + 1 + data.years.length, // Chapter 12
          "🪔",
          "ಪವಿತ್ರ ಸ್ತೋತ್ರ, ವಾರ್ಷಿಕ ಗೋಕರ್ಣ ಪರಿಹಾರ ಹಾಗೂ ದಿವ್ಯ ಮುಹೂರ್ತಗಳು",
          "Sacred Stotra, Annual Gokarna Worship & Auspicious Muhurtas",
          isKn ? "ಪವಿತ್ರ ಸ್ತೋತ್ರ, ವಾರ್ಷಿಕ ಗೋಕರ್ಣ ಪರಿಹಾರ ಹಾಗೂ ದಿವ್ಯ ಮುಹೂರ್ತಗಳು"
            : isMr ? "पवित्र स्तोत्र, वार्षिक गोकर्ण पूजा व शुभ मुहूर्त"
              : isHi ? "पवित्र स्तोत्र, वार्षिक गोकर्ण पूजन एवं शुभ मुहूर्त"
                : isTe ? "పవిత్ర స్తోత్రం, వార్షిక గోకర్ణ పరిహారం & శుభ ముహూర్తాలు"
                  : isTa ? "புனித ஸ்தோத்திரம், வருடாந்திர கோகர்ண பரிகாரம் & சுப முகூர்த்தங்கள்"
                    : "Sacred Stotra, Annual Gokarna Worship & Auspicious Muhurtas"
        )}

        {/* Part A: Auspicious Decision Muhurtas & Financial Roadmap */}
        {data.muhurtaWindows && data.muhurtaWindows.length > 0 && (
          <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-700/20 pb-3">
              <h3 className="text-xl font-black text-amber-950 font-serif flex items-center gap-2 min-w-0 break-words">
                <span>🗓️</span>
                <span>{t("muhurtaSectionTitle")}</span>
              </h3>
              <span className="text-xs font-bold text-amber-800 italic">
                {isInfant
                  ? (isKn ? "ತೊಟ್ಟಿಲು ಶಾಸ್ತ್ರ, ಅನ್ನಪ್ರಾಶನ, ಆಯುಷ್ಯ ಹೋಮ ಹಾಗೂ ಕುಲದೇವತಾ ದರ್ಶನಕ್ಕೆ ಶಾಸ್ತ್ರೋಕ್ತ ಕಾಲಾವಧಿಗಳು"
                    : isMr ? "पाळणा, अन्नप्राशन, आयुष्य होम व कुलदेवता दर्शनासाठी शुभ मुहूर्त"
                    : isHi ? "नामकरण, अन्नप्राशन, आयुष्य होम एवं कुलदेवता दर्शन हेतु शुभ मुहूर्त"
                    : isTe ? "నామకరణం, అన్నప్రాశన, ఆయుష్య హోమం & కులదేవత దర్శనానికి శుభ ముహూర్తాలు"
                    : isTa ? "நாமக்கரணம், அன்னப்பிராசனம், ஆயுஷ்ய ஹோமம் & குலதெய்வ தரிசனத்திற்கு சுப முகூர்த்தங்கள்"
                    : "Auspicious Vedic Timing Windows for Samskaras, Annaprashana & Ayushya Homa")
                  : isChild
                    ? (isKn ? "ಅಕ್ಷರಾಭ್ಯಾಸ, ಶಾಲಾ ಪ್ರವೇಶ, ವಿದ್ಯಾ ಹೋಮ ಹಾಗೂ ಪ್ರತಿಭಾ ವಿಕಾಸಕ್ಕೆ ಶಾಸ್ತ್ರೋಕ್ತ ಕಾಲಾವಧಿಗಳು"
                      : isMr ? "अक्षराभ्यास, शाळा प्रवेश, विद्या होम व कलागुणांच्या विकासासाठी शुभ मुहूर्त"
                      : isHi ? "अक्षराभ्यास, शाला प्रवेश, विद्या होम एवं प्रतिभा संवर्धन हेतु शुभ मुहूर्त"
                      : isTe ? "అక్షరాభ్యాసం, పాఠశాల ప్రవేశం, విద్యా హోమం & ప్రతిభా వికాసానికి శుభ ముహూర్తాలు"
                      : isTa ? "அக்ஷராப்யாசம், பள்ளி சேர்க்கை, வித்யா ஹோமம் & கலை வளர்ச்சிக்கு சுப முகூர்த்தங்கள்"
                      : "Auspicious Vedic Timing Windows for Vidyarambha, Schooling & Talent Launch")
                    : isAdolescent
                      ? (isKn ? "ಪ್ರೌಢ ವ್ಯಾಸಂಗ, ಬೋರ್ಡ್ ಪರೀಕ್ಷೆಗಳು, ಸ್ಪರ್ಧಾತ್ಮಕ ಕೋಚಿಂಗ್ ಹಾಗೂ ಸ್ಕಾಲರ್‌ಶಿಪ್‌ಗೆ ಶಾಸ್ತ್ರೋಕ್ತ ಕಾಲಾವಧಿಗಳು"
                        : isMr ? "माध्यमिक शिक्षण, बोर्ड परीक्षा, प्रगत कोचिंग व शिष्यवृत्तीसाठी शुभ मुहूर्त"
                        : isHi ? "माध्यमिक शिक्षा, बोर्ड परीक्षा, कोचिंग प्रवेश एवं छात्रवृत्ति हेतु शुभ मुहूर्त"
                        : isTe ? "ఉన్నత పాఠశాల చదువులు, బోర్డు పరీక్షలు, కోచింగ్ & స్కాలర్‌షిప్‌ల కోసం శుభ ముహూర్తాలు"
                        : isTa ? "உயர்நிலைக் கல்வி, பொதுத்தேர்வு, சிறப்புப் பயிற்சி & உதவித்தொகைக்கான சுப முகூர்த்தங்கள்"
                        : "Auspicious Vedic Timing Windows for Board Exams, Entrance Prep & Scholarships")
                      : (isKn ? "ಗೃಹಪ್ರವೇಶ, ಆಸ್ತಿ, ವಾಹನ, ವಿವಾಹ ಹಾಗೂ ವಾಣಿಜ್ಯ ಆರಂಭಕ್ಕೆ ಶಾಸ್ತ್ರೋಕ್ತ ಕಾಲಾವಧಿಗಳು"
                        : isMr ? "गृहप्रवेश, मालमत्ता, वाहन, विवाह व व्यवसायासाठी शुभ मुहूर्त"
                        : isHi ? "गृह प्रवेश, संपत्ति, वाहन, विवाह एवं व्यापार शुभारंभ हेतु शुभ मुहूर्त"
                        : isTe ? "గృహప్రవేశం, ఆస్తి, వాహనం, వివాహం & వ్యాపారానికి శుభ ముహూర్తాలు"
                        : isTa ? "கிரகப்பிரவேசம், சொத்து, வாகனம், திருமணம் & தொழிலுக்கான சுப முகூர்த்தங்கள்"
                        : "Auspicious Timing Windows for Major Life Decisions")}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-serif pt-1">
              {data.muhurtaWindows.map((m, idx) => (
                <div key={`muhurta-${idx}`} className="rounded-xl border border-amber-700/30 bg-white/85 p-3.5 shadow-2xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-amber-700/15 pb-1">
                    <span className="font-extrabold text-amber-950 text-sm flex items-center gap-1.5">
                      <span>{m.icon}</span>
                      <span>{m.category}</span>
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      {m.timingWindow}
                    </span>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed font-sans">
                    {m.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Financial Roadmap Cards */}
            {data.financialRoadmap && data.financialRoadmap.length > 0 && (
              <div className="pt-4 space-y-3 border-t border-amber-700/20">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💰</span>
                  <h4 className="text-base font-black text-amber-950 font-serif">
                    {t("financialRoadmapTitle")}
                  </h4>
                </div>

                {/* Financial Roadmap Narrative Cards - Zero Tables */}
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-700/30 bg-amber-100/50 p-4 shadow-2xs">
                    <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                      <span className="text-amber-800">❖</span>
                      <span>
                        {isKn ? "ಪ್ರಶ್ನೆ: ೫ ವರ್ಷಗಳ ಅವಧಿಯಲ್ಲಿ ಧನಲಾಭ, ಹೂಡಿಕೆ ಹಾಗೂ ಆರ್ಥಿಕ ಸ್ಥಿರತೆಯ ನಿಖರ ಮಾರ್ಗಸೂಚಿ ಯಾವುದು?"
                          : isMr ? "प्रश्न: ५ वर्षांत धनलाभ, गुंतवणूक व आर्थिक स्थिरतेचा अचूक मार्ग कोणता?"
                          : isHi ? "प्रश्न: ५ वर्षों की अवधि में धनलाभ, निवेश एवं वित्तीय स्थिरता का स्पष्ट मार्ग क्या है?"
                          : isTe ? "ప్రశ్న: 5 సంవత్సరాల కాలంలో ధనలాభం, పెట్టుబడులు & ఆర్థిక స్థిరత్వం ఎలా ఉంటాయి?"
                          : isTa ? "கேள்வி: 5 ஆண்டுகளில் பணவரவு, சேமிப்பு மற்றும் நிதி நிலைத்தன்மைக்கான வழிகாட்டல் என்ன?"
                          : "Question: What is the roadmap for wealth accumulation, investments, and financial security over 5 years?"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {data.financialRoadmap.map((row, rIdx) => (
                      <div key={`fin-${rIdx}`} className="rounded-xl border border-amber-700/30 bg-white/90 p-4 shadow-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/20 pb-2">
                          <span className="text-sm font-black text-amber-950">{row.yearRange}</span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            {row.financialStance}
                          </span>
                        </div>
                        <p className="text-sm text-amber-950 font-serif leading-relaxed">
                          <span className="font-bold text-amber-900">{isKn ? "ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮ: " : isMr ? "शिफारस केलेले पाऊल: " : isHi ? "अनुशंसित कदम: " : isTe ? "సూచించిన చర్య: " : isTa ? "பரிந்துரைத்த செயல்: " : "Recommended Action: "}</span>
                          {row.keyAction}
                        </p>
                        <div className="text-xs text-amber-800 bg-amber-50/70 p-2 rounded-lg border border-amber-200">
                          <span className="font-bold text-amber-950">{isKn ? "ಅನುಕೂಲಕರ ವಲಯಗಳು: " : isMr ? "अनुकूल क्षेत्रे: " : isHi ? "अनुकूल क्षेत्र: " : isTe ? "అనుకూల రంగాలు: " : isTa ? "சாதகமான துறைகள்: " : "Favorable Sectors: "}</span>
                          {row.targetSectors}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Part B: Prescribed Classical Stotra Card */}
        <div className="rounded-2xl border-2 border-amber-700/40 bg-amber-50/90 p-8 shadow-sm relative overflow-hidden space-y-6 mb-8">
          <div className="flex items-center justify-between pb-4 border-b border-amber-700/20 gap-4">
            <div className="flex items-center gap-4">
              {data.sacredDeityImage && (
                <div className="shrink-0 p-1 bg-gradient-to-b from-amber-200 via-amber-100 to-amber-200 rounded-xl border border-amber-600/70 shadow-xs">
                  <img
                    src={data.sacredDeityImage.imagePath}
                    alt={data.sacredDeityImage.deityName}
                    crossOrigin="anonymous"
                    className="w-20 h-24 object-contain rounded-lg block shadow-2xs"
                  />
                </div>
              )}
              <div>
                <span className="text-xs font-black uppercase tracking-normal text-amber-800 block">
                  {isKn
                    ? "ಪಂಚವರ್ಷ ರಕ್ಷಾ ಸ್ತೋತ್ರ"
                    : isMr
                      ? "५ वर्षे महा रक्षा स्तोत्र"
                      : isHi
                        ? "पंचवर्षीय महा रक्षा स्तोत्र"
                        : isTe
                          ? "5 సంవత్సరాల రక్షా స్తోత్రం"
                          : isTa
                            ? "5 ஆண்டுகளுக்கான மகா ரக்ஷா ஸ்தோத்திரம்"
                            : "5-Year Prescribed Shield"}
                </span>
                <h3 className="text-2xl font-black text-amber-950 font-serif mt-1">
                  {data.prescribedStotra.stotraName}
                </h3>
                <p className="text-sm text-amber-800 font-serif italic mt-0.5">
                  {isKn ? "ಅಧಿಷ್ಠಾನ ದೇವತೆ: " : isMr ? "अधिष्ठान देवता: " : isHi ? "अधिष्ठाता देव: " : isTe ? "అధిష్టాన దేవత: " : isTa ? "அதிஷ்டான தெய்வம்: " : "Presiding Deity: "}
                  {data.prescribedStotra.deityName}
                </p>
              </div>
            </div>

            <span className="bg-amber-900 text-amber-100 text-sm font-black px-4 py-1.5 rounded-full shadow-xs shrink-0">
              📿 {formatNumber6L(data.prescribedStotra.chantingRounds, lang)} {isKn ? "ಆವರ್ತಿ ಜಪ" : isMr ? "वेळा जप" : isHi ? "बार पाठ" : isTe ? "సార్లు పారాయణం" : isTa ? "முறை பாராயணம்" : "Rounds Daily"}
            </span>
          </div>

          {/* Sanskrit Verse in Dignified Display */}
          <div className="p-6 rounded-xl bg-amber-100/70 border-2 border-amber-600/50 text-center space-y-3">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-normal block">
              {isKn ? "॥ ಮೂಲ ಶಾಸ್ತ್ರೋಕ್ತ ಶ್ಲೋಕ ॥" : isMr ? "॥ मूळ शास्त्रोक्त श्लोक ॥" : isHi ? "॥ मूल शास्त्रोक्त श्लोक ॥" : isTe ? "॥ మూల శాస్త్రోక్త శ్లోకం ॥" : isTa ? "✦ மூல சாஸ்திர ஸ்லோகம் ✦" : "|| Sacred Scriptural Shloka ||"}
            </span>
            <p
              className="text-lg font-bold text-amber-950 leading-relaxed italic"
              style={{ textIndent: 0, letterSpacing: 'normal' }}
            >
              {data.prescribedStotra.verseRegional || data.prescribedStotra.sanskritVerse}
            </p>
          </div>

          {/* Native Script Meaning */}
          <div className="space-y-1">
            <span className="font-extrabold text-amber-950 text-sm block">
              📖 {isKn ? "ಶ್ಲೋಕದ ದಿವ್ಯ ಭಾವಾರ್ಥ:" : isMr ? "श्लोकाचा दिव्य भावार्थ:" : isHi ? "श्लोक का दिव्य भावार्थ:" : "Sacred Meaning:"}
            </span>
            <p className="text-base text-amber-950 font-serif leading-relaxed bg-amber-100/40 p-4 rounded-xl border border-amber-200">
              {data.prescribedStotra.meaningNative}
            </p>
          </div>

          {/* Chanting Protocol in Clean Q&A Flow */}
          <div className="border-t border-amber-700/20 pt-3 text-xs font-serif">
            <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
              <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                {isKn ? "ಪ್ರಶ್ನೆ: ಸ್ತೋತ್ರ ಪಾರಾಯಣದ ಸಮಯ, ದಿಕ್ಕು ಹಾಗೂ ವಿಶೇಷ ಸಮರ್ಪಣೆ ಏನು?"
                  : isMr ? "प्रश्न: स्तोत्र पठणाची वेळ, दिशा व विशेष उपाय काय?"
                  : isHi ? "प्रश्न: स्तोत्र पाठ का समय, दिशा एवं विशेष समर्पण क्या है?"
                  : "Inquest: What is the Sacred Chanting Protocol?"}
              </span>
              <p className="text-amber-950 font-sans leading-relaxed text-xs">
                <strong className="text-amber-900">⏰ {isKn ? "ಪಾರಾಯಣ ಸಮಯ:" : isMr ? "पठणाची वेळ:" : isHi ? "पाठ का समय:" : "Best Time:"}</strong> {data.prescribedStotra.bestTimeOfDay}
                <span className="mx-2 text-amber-700/60">•</span>
                <strong className="text-amber-900">🧭 {isKn ? "ಕುಳಿತುಕೊಳ್ಳುವ ದಿಕ್ಕು:" : isMr ? "बसण्याची दिशा:" : isHi ? "मुख की दिशा:" : "Facing Direction:"}</strong> {data.prescribedStotra.facingDirection}
                <span className="mx-2 text-amber-700/60">•</span>
                <strong className="text-amber-900">🪔 {isKn ? "ವಿಶೇಷ ಸಮರ್ಪಣೆ:" : isMr ? "विशेष उपाय:" : isHi ? "विशेष समर्पण:" : "Special Offering:"}</strong> {data.prescribedStotra.specialOffering}
              </p>
            </div>
          </div>
        </div>

        {/* Part C: Sri Gokarna Parihara, Gemstone & Year-Specific Remedies in Clean Heritage Q&A */}
        <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6 font-serif">
          <div className="space-y-4 text-xs font-serif">
            <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
              <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                {isKn ? "ಪ್ರಶ್ನೆ: ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾ ಸಂಕಲ್ಪ ಹಾಗೂ ದೈವಿಕ ರಕ್ಷಾ ಕವಚಗಳು ಯಾವುವು?"
                  : isMr ? "प्रश्न: श्री गोकर्ण क्षेत्र महा संकल्प व मुख्य दैवी उपाय काय आहेत?"
                  : isHi ? "प्रश्न: श्री गोकर्ण क्षेत्र महा संकल्प एवं मुख्य दैवीय परिहार क्या हैं?"
                  : "Inquest: What is the Gokarna Kshetra Shanti Sankalpa & Sacred Remedies?"}
              </span>
              <div className="text-amber-950 font-sans leading-relaxed space-y-1.5 pt-0.5">
                <p>
                  <strong className="text-amber-900">🛕 {isKn ? "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾ ಸಂಕಲ್ಪ:" : isMr ? "श्री गोकर्ण क्षेत्र महा संकल्प:" : isHi ? "श्री गोकर्ण क्षेत्र महा संकल्प:" : "Gokarna Kshetra Shanti Sankalpa:"}</strong> {data.remedies.gokarnaParihara}
                </p>
                <p>
                  <strong className="text-amber-900">💎 {t("luckyGemLabel")}:</strong> {data.remedies.gemstoneRecommendation}
                  {data.remedies.gemstoneCaveat && <span className="text-amber-800 text-[11px] italic ml-1">({data.remedies.gemstoneCaveat})</span>}
                  <span className="mx-2 text-amber-700/60">•</span>
                  <strong className="text-amber-900">📿 {t("rudrakshaLabel")}:</strong> {data.remedies.rudrakshaRecommendation}
                </p>
                <p>
                  <strong className="text-amber-900">{t("luckyColorLabel")}:</strong> {data.remedies.luckyColors}
                  <span className="mx-2 text-amber-700/60">•</span>
                  <strong className="text-amber-900">{t("luckyNumberLabel")}:</strong> {data.remedies.luckyNumbers}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-amber-700/20 space-y-3">
            {/* Year-Specific Gokarna Remedies Narrative Cards */}
            {data.yearSpecificRemedies && data.yearSpecificRemedies.length > 0 && (
              <div className="pt-4 space-y-3 border-t border-amber-700/20">
                <span className="font-black text-amber-950 text-base flex items-center gap-2">
                  <span>🔱</span>
                  <span>{isKn ? "೫ ವರ್ಷಗಳ ನಿರ್ದಿಷ್ಟ ಗೋಕರ್ಣ ಪರಿಹಾರಗಳ ಕಾರ್ಯಕ್ರಮ" : isMr ? "५ वर्षांचे विशिष्ट गोकर्ण उपाय व सेवा" : isHi ? "५-वर्षीय विशिष्ट गोकर्ण परिहार एवं सेवा" : "Year-Specific Gokarna Shanti Remedies"}</span>
                </span>
                {/* Year-Specific Gokarna Remedies Narrative Cards - Zero Tables */}
                <div className="space-y-3">
                  <div className="rounded-xl border border-amber-700/30 bg-amber-100/50 p-4 shadow-2xs">
                    <div className="flex items-center gap-2 mb-1.5 text-amber-900 font-bold text-sm">
                      <span className="text-amber-800">❖</span>
                      <span className="break-words">
                        {isKn ? "ಪ್ರಶ್ನೆ: ಪ್ರತಿ ವರ್ಷ ಎದುರಾಗುವ ಗ್ರಹ ದೋಷಗಳಿಗೆ ಗೋಕರ್ಣ ಸನ್ನಿಧಾನದ ನಿರ್ದಿಷ್ಟ ಸೇವೆಗಳಾವುವು?"
                          : isMr ? "प्रश्न: प्रत्येक वर्षी ग्रह दोषांवर मात करण्यासाठी गोकर्ण क्षेत्रातील विशिष्ट सेवा कोणत्या?"
                          : isHi ? "प्रश्न: प्रतिवर्ष ग्रह जनित बाधाओं के निवारण हेतु गोकर्ण क्षेत्र की विशिष्ट सेवाएं कौन सी हैं?"
                          : isTe ? "ప్రశ్న: ప్రతి సంవత్సరం గ్రహ దోషాల నివారణకు గోకర్ణ క్షేత్రంలో చేయించాల్సిన సేవలు ఏమిటి?"
                          : isTa ? "கேள்வி: ஆண்டுதோறும் ஏற்படும் கிரக தோஷங்களை நீக்க கோகர்ண க்ஷேத்திரத்தில் செய்ய வேண்டிய சேவைகள் யாவை?"
                          : "Question: What are the specific annual Gokarna temple services and mantras to counteract transit challenges?"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {data.yearSpecificRemedies.map((yrRem, yrIdx) => (
                      <div key={`rem-${yrIdx}`} className="rounded-xl border border-amber-700/30 bg-white/90 p-4 shadow-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/20 pb-2">
                          <span className="text-sm font-black text-amber-950">{yrRem.gregorianRange}</span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            {yrRem.transitChallenge}
                          </span>
                        </div>
                        <p className="text-sm text-amber-950 font-serif leading-relaxed break-words">
                          <span className="font-bold text-amber-900">🏛️ {isKn ? "ಗೋಕರ್ಣ ಸೇವಾ ಸಂಕಲ್ಪ: " : isMr ? "गोकर्ण सेवा संकल्प: " : isHi ? "गोकर्ण सेवा संकल्प: " : isTe ? "గోకర్ణ సేవా సంకల్పం: " : isTa ? "கோகர்ண சேவை சங்கல்பம்: " : "Gokarna Seva: "}</span>
                          {yrRem.gokarnaSeva}
                        </p>
                        <div className="text-xs font-bold text-amber-900 bg-amber-50/70 p-2 rounded-lg border border-amber-200 break-words">
                          <span>📿 {isKn ? "ದೈನಂದಿನ ಮಂತ್ರ: " : isMr ? "दैनिक मंत्र: " : isHi ? "दैनिक मंत्र: " : isTe ? "నిత్య మంత్రం: " : isTa ? "தினசரி மந்திரம்: " : "Daily Mantra: "}</span>
                          <span className="text-amber-950">{yrRem.mantra}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Nakshatra Sacred Tree (Vriksha Aradhana) */}
            {data.nakshatraVriksha && (
              <div className="p-5 rounded-xl bg-amber-100/60 border border-amber-300 space-y-2 shadow-2xs font-serif">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-amber-950 text-sm flex items-center gap-2 min-w-0 break-words">
                    <span>🌳</span>
                    <span>{isKn ? `ಜನ್ಮ ನಕ್ಷತ್ರ ಪವಿತ್ರ ವೃಕ್ಷ ಆರಾಧನೆ (${data.nakshatra} ನಕ್ಷತ್ರ):` : isMr ? `जन्म नक्षत्र पवित्र वृक्ष आराधना:` : isHi ? `जन्म नक्षत्र पवित्र वृक्ष आराधना:` : isTe ? `జన్మ నక్షత్ర పవిత్ర వృక్ష ఆరాధన (${data.nakshatra}):` : isTa ? `ஜென்ம நட்சத்திர புனித விருட்ச ஆராதனை (${data.nakshatra}):` : `Nakshatra Sacred Tree Worship:`}</span>
                  </span>
                  <span className="bg-amber-200 text-amber-950 font-black text-xs px-3 py-1 rounded border border-amber-400 shrink-0">
                    {data.nakshatraVriksha.vrikshaName}
                  </span>
                </div>
                <div className="text-xs pt-1 font-sans text-amber-950 leading-relaxed">
                  <p>
                    <strong className="text-amber-900">{isKn ? "ವೃಕ್ಷ ಬೀಜ ಮಂತ್ರ:" : isMr ? "वृक्ष बीज मंत्र:" : isHi ? "वृक्ष बीज मंत्र:" : isTe ? "వృక్ష బీజ మంత్రం:" : isTa ? "விருட்ச பீஜ மந்திரம்:" : "Bija Mantra:"}</strong> {data.nakshatraVriksha.bijaMantra}
                    <span className="mx-2 text-amber-700/60">•</span>
                    <strong className="text-amber-900">{isKn ? "ಆರಾಧನಾ ವಿಧಿ:" : isMr ? "आराधना पद्धती:" : isHi ? "आराधना विधि:" : isTe ? "ఆరాధన విధానం:" : isTa ? "வழிபாட்டு முறை:" : "Protocol:"}</strong> {data.nakshatraVriksha.aradhanaProtocol}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── CHAPTER 13: FAMILY DESTINY INTERLOCKING ── */}
      <div data-section="family-seal" className={sectionClass}>
        {renderChapterBanner(
          2 + data.chapters.length + 1 + data.years.length + 1, // Chapter 13
          "🛡️",
          "ಕುಟುಂಬ ರಕ್ಷಾ ಪಂಚವರ್ಷ ಬಂಧ ಹಾಗೂ ಸಮನ್ವಯ",
          "Family Destiny Interlocking & Collective Wellbeing",
          isKn ? "ಕುಟುಂಬ ರಕ್ಷಾ ಪಂಚವರ್ಷ ಬಂಧ ಹಾಗೂ ಸಮನ್ವಯ"
            : isMr ? "कौटुंबिक सुरक्षा पंचवर्षीय बंध व समन्वय"
              : isHi ? "पारिवारिक सुरक्षा पंचवर्षीय समन्वय एवं कल्याण"
                : isTe ? "కుటుంబ రక్షా పంచవర్ష బంధం & సమన్వయం"
                  : isTa ? "குடும்ப பாதுகாப்பு பஞ்சவர்ஷ பிணைப்பு & நல்லிணக்கம்"
                    : "Family Destiny Interlocking & Collective Wellbeing"
        )}

        <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
          {/* Family Destiny Interlocking Cards */}
          {data.familyDestinyInterlocking && (
            <div className="space-y-4">
              <div className="border-b border-amber-700/20 pb-3">
                <span className="text-xs font-black uppercase tracking-normal text-amber-800 block mb-1" style={{ letterSpacing: 'normal' }}>
                  {t("familyInterlockTitle")}
                </span>
                <p className="text-sm font-bold text-amber-900 font-serif italic">
                  {isKn ? "ಕುಟುಂಬದ ಸದಸ್ಯರ ಜಾತಕ ಹಾಗೂ ದಶಾ-ಗೋಚಾರಗಳ ಪರಸ್ಪರ ಸಮನ್ವಯದ ವಿಶ್ಲೇಷಣೆ"
                    : isMr ? "कुटुंबातील सदस्यांच्या पत्रिका व ग्रहगोचराचा सुंदर संगम"
                      : isHi ? "पारिवारिक सदस्यों की कुंडलियों एवं ग्रह गोचर का सामंजस्य"
                        : "Interlocking Destiny Bonds of Spouse, Children & Parents"}
                </p>
              </div>

              <div className="space-y-3 text-xs font-serif pt-1">
                <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ಕುಟುಂಬದ ಸದಸ್ಯರ ಜಾತಕ ಹಾಗೂ ಪರಸ್ಪರ ಸಮನ್ವಯದ ಫಲವೇನು?"
                      : isMr ? "प्रश्न: कौटुंबिक सदस्यांच्या पत्रिका व परस्पर समन्वयाचे काय फळ आहे?"
                      : isHi ? "प्रश्न: पारिवारिक सदस्यों की कुंडलियों एवं परस्पर समन्वय का क्या प्रभाव है?"
                      : "Inquest: How do family charts and destiny bonds harmonize?"}
                  </span>
                  <div className="space-y-1.5 font-sans leading-relaxed text-amber-950 pt-1">
                    <p>
                      <strong className="text-amber-900">{isMinor ? "👫 " : "💑 "}{isMinor ? (isKn ? "ಸಹೋದರ-ಸಹೋದರಿಯರ ಪ್ರೀತಿ & ಸ್ನೇಹ:" : isMr ? "भावंडांचे प्रेम व सख्य:" : isHi ? "सहोदर प्रेम एवं सद्भाव:" : isTe ? "తోబుట్టువుల ప్రేమ & స్నేహం:" : isTa ? "உடன்பிறந்தோர் அன்பு & நட்பு:" : "Sibling Camaraderie & Peer Affection:") : (isKn ? "ಸಂಗಾತಿಯ ಭಾಗ್ಯೋದಯ:" : isMr ? "जोडीदाराचा भाग्योदय:" : isHi ? "जीवनसाथी का भाग्योदय:" : "Spouse Destiny:")}</strong> {data.familyDestinyInterlocking.impactOnSpouse}
                    </p>
                    <p>
                      <strong className="text-amber-900">{isMinor ? "🌟 " : "👶 "}{isMinor ? (isKn ? "ಬೌದ್ಧಿಕ ಪ್ರತಿಭೆ & ಸದ್ಗುಣ:" : isMr ? "बौद्धिक प्रतिभा व संस्कार:" : isHi ? "बौद्धिक प्रतिभा एवं सुसंस्कार:" : isTe ? "మేధో ప్రతిభ & సద్గుణాలు:" : isTa ? "அறிவுத் திறன் & நற்பண்புகள்:" : "Cognitive Virtues & Talents:") : (isKn ? "ಸಂತಾನ & ಮಕ್ಕಳ ಭವಿಷ್ಯ:" : isMr ? "संतती व मुलांचे भविष्य:" : isHi ? "संतान एवं बच्चों का भविष्य:" : "Children's Grace:")}</strong> {data.familyDestinyInterlocking.impactOnChildren}
                    </p>
                    <p>
                      <strong className="text-amber-900">👵 {isMinor ? (isKn ? "ತಂದೆ-ತಾಯಿಯ ಆಯುರಾರೋಗ್ಯ & ತೃಪ್ತಿ:" : isMr ? "आई-वडिलांचे आरोग्य व समाधान:" : isHi ? "माता-पिता का स्वास्थ्य एवं संतोष:" : isTe ? "తల్లిదండ్రుల ఆరోగ్యం & సంతృప్తి:" : isTa ? "பெற்றோர் ஆரோக்கியம் & மனநிறைவு:" : "Parental Longevity & Fulfilment:") : (isKn ? "ತಂದೆ-ತಾಯಿಯ ಆಯುರಾರೋಗ್ಯ:" : isMr ? "आई-वडिलांचे आरोग्य:" : isHi ? "माता-पिता का स्वास्थ्य:" : "Parental Wellbeing:")}</strong> {data.familyDestinyInterlocking.impactOnParents}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dignified Family Astrological Harmony Guidance Note */}
              <div className="rounded-xl border border-amber-600/50 bg-amber-100/80 p-5 shadow-xs font-serif space-y-2 mt-4">
                <span className="text-xs font-black uppercase tracking-normal text-amber-900 flex items-center gap-2">
                  <span>✨</span>
                  <span>{isKn ? "ಕುಟುಂಬದ ಸಾಮರಸ್ಯ ಹಾಗೂ ಸಾಮೂಹಿಕ ಶುಭ ಸಂಕಲ್ಪ" : isMr ? "कौटुंबिक समन्वय व सामूहिक शुभ संकल्प" : isHi ? "पारिवारिक सामंजस्य एवं सामूहिक शुभ संकल्प" : "Family Collective Auspicious Guidance"}</span>
                </span>
                <p className="text-sm text-amber-950 leading-relaxed text-left">
                  {data.familyDestinyInterlocking.familyBundleCta}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── CHAPTER 14: DAIVAJNA MASTER JYOTISH SUMMARY ── */}
      {data.daivajnaSummary && (
        <div data-section="daivajna-summary" className={sectionClass}>
          {renderChapterBanner(
            2 + data.chapters.length + 1 + data.years.length + 2, // Chapter 14
            "🔮",
            data.daivajnaSummary.titleKn || "ದೈವಜ್ಞ ಮಹಾದರ್ಶನ ಸಮಗ್ರ ಸಾರಾಂಶ",
            data.daivajnaSummary.titleEn || "Daivajna Master Jyotish Synthesis",
            isKn ? (data.daivajnaSummary.titleKn || "ದೈವಜ್ಞ ಮಹಾದರ್ಶನ ಸಮಗ್ರ ಸಾರಾಂಶ")
              : isMr ? "दैवज्ञ महादर्शन समग्र सारांश"
                : isHi ? "दैवज्ञ महादर्शन समग्र सारांश"
                  : isTe ? "దైవజ్ఞ మహాదర్శన సమగ్ర సారాంశం"
                    : isTa ? "தெய்வக்ஞ மகா தரிசன முழுமையான சுருக்கம்"
                      : (data.daivajnaSummary.titleEn || "Daivajna Master Jyotish Synthesis")
          )}

          <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-6">
            <div className="border-b border-amber-700/20 pb-3">
              <span className="text-xs font-black uppercase tracking-normal text-amber-800 block mb-1" style={{ letterSpacing: 'normal' }}>
                {isKn ? "೫ ವರ್ಷಗಳ ಸಮಗ್ರ ಕರ್ಮಗತಿ, ಸುವರ್ಣ ತಿರುವು ಹಾಗೂ ಮಾರ್ಗದರ್ಶನ"
                  : isMr ? "५ वर्षांचा समग्र कर्मप्रवास, सुवर्ण संधी व जीवन मार्गदर्शन"
                    : isHi ? "५ वर्षों का समग्र कर्मप्रवाह, स्वर्णिम अवसर एवं जीवन मार्गदर्शन"
                      : "5-Year Holistic Karmic Arc, Golden Era & Astrological Guidance"}
              </span>
              <p className="text-sm font-bold text-amber-900 font-serif italic">
                {isKn ? "ವೇದ ಕಾಲಾತೀತ ದೈವಜ್ಞ ಅನುಭಾವದ ಆಧಾರದ ಮೇಲೆ ರಚಿತವಾದ ಅಂತಿಮ ಸಾರಾಂಶ"
                  : isMr ? "वैदिक ज्योतिष सिद्धांतांवर आधारित अंतिम समग्र फलकथन"
                    : isHi ? "वैदिक ज्योतिषीय सिद्धांतों पर आधारित अंतिम प्रामाणिक निष्कर्ष"
                      : "Synthesized through Parashari, Jaimini, and Tajika Wisdom by Chief Astrologer"}
              </p>
            </div>

            {/* 3 Rich Synthesizing Paragraphs (5-6 lines each) */}
            <div className="space-y-4">
              <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
                {data.daivajnaSummary.p1KarmicJourney}
              </p>
              <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
                {data.daivajnaSummary.p2PeakGoldenEra}
              </p>
              <p className="text-lg text-amber-950 font-serif leading-relaxed text-left">
                {data.daivajnaSummary.p3AttentionPointsAndSolace}
              </p>
            </div>

            {/* 4 Sacred Wisdom Life Anchors */}
            <div className="pt-6 border-t border-amber-700/20 space-y-4">
              <span className="text-base font-black text-amber-950 font-serif flex items-center gap-2">
                <span>🧭</span>
                <span>
                  {isKn ? "ದೈವಜ್ಞ ಚತುರ್ವಿಧ ಜೀವನ ರಕ್ಷಾ ಸೂತ್ರಗಳು"
                    : isMr ? "दैवज्ञ चार जीवन आधारस्तंभ"
                      : isHi ? "दैवज्ञ चतुर्विध जीवन सुरक्षा सूत्र"
                        : "4 Daivajna Wisdom Life Anchors"}
                </span>
              </span>

              <div className="space-y-3 text-xs font-serif pt-1">
                <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ದೈವಜ್ಞ ಚತುರ್ವಿಧ ಜೀವನ ರಕ್ಷಾ ಸೂತ್ರಗಳ ಮಾರ್ಗದರ್ಶನವೇನು?"
                      : isMr ? "प्रश्न: दैवज्ञ चार जीवन आधारस्तंभांचे मार्गदर्शन काय आहे?"
                      : isHi ? "प्रश्न: दैवज्ञ चतुर्विध जीवन सुरक्षा सूत्रों का क्या मार्गदर्शन है?"
                      : "Inquest: What are the 4 Daivajna Wisdom Life Anchors?"}
                  </span>
                  <div className="space-y-2 font-sans leading-relaxed text-amber-950 pt-1">
                    <p>
                      <strong className="text-amber-900">{isChild ? "📚 " : isAdolescent ? "🎓 " : "💼 "}{isChild ? (isKn ? "ವಿದ್ಯಾಭ್ಯಾಸ & ಪ್ರತಿಭಾ ತಿರುವು:" : isMr ? "शिक्षण व सुप्त गुणांचे वळण:" : isHi ? "शिक्षा एवं प्रतिभा विकास मोड़:" : isTe ? "విద్యాభ్యాసం & ప్రతిభా వికాస మలుపు:" : isTa ? "கல்வி & திறமை வளர்ச்சி திருப்புமுனை:" : "Academic & Talent Pivot:") : isAdolescent ? (isKn ? "ಉನ್ನತ ವ್ಯಾಸಂಗ & ಕೌಶಲ್ಯ ತಿರುವು:" : isMr ? "उच्च शिक्षण व कौशल्य वळण:" : isHi ? "उच्च शिक्षा एवं कौशल मोड़:" : isTe ? "ఉన్నత విద్య & నైపుణ్యాల మలుపు:" : isTa ? "உயர்கல்வி & திறன் திருப்புமுனை:" : "Higher Academics & Skill Pivot:") : (isKn ? "ವೃತ್ತಿ & ಆರ್ಥಿಕ ತಿರುವು:" : isMr ? "करिअर व आर्थिक वळण:" : isHi ? "करियर एवं आर्थिक मोड़:" : "Career & Financial Pivot:")}</strong> {data.daivajnaSummary.careerFinancialPivot}
                    </p>
                    <p>
                      <strong className="text-amber-900">🛡️ {isKn ? "ಆರೋಗ್ಯ & ಪ್ರಾಣಶಕ್ತಿ ಕವಚ:" : isMr ? "आरोग्य व ऊर्जा कवच:" : isHi ? "स्वास्थ्य एवं प्राणशक्ति कवच:" : "Health & Vitality Shield:"}</strong> {data.daivajnaSummary.healthVitalityShield}
                    </p>
                    <p>
                      <strong className="text-amber-900">🕉️ {isKn ? "ಆಧ್ಯಾತ್ಮಿಕ ಪರಿಹಾರ ಸಾಧನೆ:" : isMr ? "आध्यात्मिक उपाय व साधना:" : isHi ? "आध्यात्मिक उपाय एवं साधना:" : "Spiritual Remedy Fulfillment:"}</strong> {data.daivajnaSummary.spiritualRemedyFulfillment}
                    </p>
                    <p>
                      <strong className="text-amber-900">💖 {isKn ? "ಸಂಬಂಧ & ಕೌಟುಂಬಿಕ ಸಾಮರಸ್ಯ:" : isMr ? "कौटुंबिक सौख्य व नातेसंबंध:" : isHi ? "पारिवारिक सौहार्द एवं संबंध:" : "Family & Relationship Harmony:"}</strong> {data.daivajnaSummary.relationshipFamilyHarmony}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CHAPTER 15: SACRED DEITY PORTRAIT & 100% DYNAMIC DEVOTEE SHLOKA ── */}
      {data.sacredDeityImage && data.personalizedDynamicShloka && (
        <div data-section="deity-shloka" className={sectionClass}>
          {renderChapterBanner(
            2 + data.chapters.length + 1 + data.years.length + 3, // Chapter 15
            "🕉️",
            "ದೈವ ಕೃಪಾ ಕವಚ & ಜನ್ಮ ಕುಂಡಲಿ ವೈಯಕ್ತಿಕ ಶ್ಲೋಕ",
            "Sacred Deity Grace & Personalized Devotee Shloka",
            isKn ? "ದೈವ ಕೃಪಾ ಕವಚ & ಜನ್ಮ ಕುಂಡಲಿ ವೈಯಕ್ತಿಕ ಶ್ಲೋಕ"
              : isMr ? "दैवी कृपा कवच व जन्मकुंडली वैयक्तिक श्लोक"
                : isHi ? "दैवीय कृपा कवच एवं जन्म कुंडली व्यक्तिगत श्लोक"
                  : isTe ? "దైవ కృపా కవచం & జన్మ కుండలి వ్యక్తిగత శ్లోకం"
                    : isTa ? "தெய்வ கிருபா கவசம் & ஜென்ம ஜாதக தனிப்பயன் ஸ்லோகம்"
                      : "Sacred Deity Grace & Personalized Devotee Shloka"
          )}

          <div className="rounded-2xl border-2 border-amber-700/30 bg-amber-50/80 p-8 shadow-sm relative overflow-hidden space-y-8">
            {/* Sacred Deity Portrait */}
            <div className="text-center space-y-4">
              <div className="inline-block relative p-2 bg-gradient-to-b from-amber-200 via-amber-100 to-amber-200 rounded-2xl border-2 border-amber-600/70 shadow-md">
                <img
                  src={data.sacredDeityImage.imagePath}
                  alt={data.sacredDeityImage.deityName}
                  crossOrigin="anonymous"
                  className="w-56 h-auto max-h-72 object-contain rounded-xl mx-auto block shadow-xs"
                />
              </div>

              <div className="space-y-1 font-serif">
                <h3 className="text-2xl font-black text-amber-950 tracking-normal">
                  {data.sacredDeityImage.deityName}
                </h3>
                <p className="text-sm font-bold text-amber-800 italic">
                  {data.sacredDeityImage.deityTitle}
                </p>
                <p className="text-xs text-amber-900/80 max-w-lg mx-auto leading-relaxed">
                  {data.sacredDeityImage.blessingsSubtitle}
                </p>
              </div>
            </div>

            {/* 100% Dynamic Devotee Shloka Card in Devotee's Selected Script */}
            <div className="rounded-2xl border-2 border-amber-600/50 bg-amber-100/50 p-7 shadow-sm text-center font-serif space-y-5">
              <div className="border-b border-amber-700/20 pb-4 space-y-3">
                <span className="text-xs font-black uppercase tracking-normal text-amber-800">
                  {isKn ? "॥ ಜನ್ಮ ಜಾತಕಾನುಸಾರ ಸಿದ್ಧಪಡಿಸಿದ ಪಾವನ ಮಂತ್ರ ॥"
                    : isMr ? "॥ जन्मपत्रिकेनुसार सिद्ध केलेला पवित्र मंत्र ॥"
                      : isHi ? "॥ जन्म कुंडली अनुसार सिद्ध किया गया पावन मंत्र ॥"
                        : isTe ? "॥ జన్మ కుండలి ప్రకారం సిద్ధం చేసిన పవిత్ర మంత్రం ॥"
                          : isTa ? "॥ ஜாதகப்படி அருளப்பெற்ற புனித மந்திரம் ॥"
                            : "॥ Sacred Devotional Shloka for Your Birth Chart ॥"}
                </span>

                {/* Sacred Shloka in User's Selected Script */}
                <div className="px-6 py-5 bg-gradient-to-r from-amber-200/50 via-yellow-100/70 to-amber-200/50 rounded-xl border border-amber-400/60 shadow-xs">
                  <p
                    className="text-2xl font-bold leading-loose text-amber-950 font-serif whitespace-pre-line tracking-normal"
                    style={{ textIndent: 0, letterSpacing: 'normal' }}
                  >
                    {data.personalizedDynamicShloka.shlokaRegional || data.personalizedDynamicShloka.shlokaSanskrit}
                  </p>
                </div>
              </div>

              {/* Devotional Meaning in Devotee Language */}
              <div className="space-y-2 text-left">
                <span className="text-xs font-black uppercase tracking-normal text-amber-900 flex items-center gap-1.5">
                  <span>📖</span>
                  <span>{isKn ? "ಪಾವನ ಮಂತ್ರದ ತಾತ್ಪರ್ಯ & ದೈವಾನುಗ್ರಹ:" : isMr ? "मंत्राचा भावार्थ व कृपाशीर्वाद:" : isHi ? "मंत्र का भावार्थ एवं कृपाशीर्वाद:" : isTe ? "పవిత్ర మంత్ర తాత్పర్యం & దైవానుగ్రహం:" : isTa ? "புனித மந்திர அர்த்தம் & தெய்வ அருள்:" : "Sacred Meaning & Divine Grace:"}</span>
                </span>
                <p
                  className="text-base text-amber-950 leading-relaxed font-serif text-left break-words"
                  style={{ textIndent: 0, letterSpacing: 'normal' }}
                >
                  {data.personalizedDynamicShloka.meaning}
                </p>
              </div>

              {/* Chanting Protocols in Clean Q&A Flow */}
              <div className="border-t border-amber-700/20 pt-3 text-xs font-serif">
                <div className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                  <span className="text-[11px] font-black uppercase tracking-normal text-amber-900 block mb-0.5">
                    {isKn ? "ಪ್ರಶ್ನೆ: ಶ್ಲೋಕ ಜಪಾನುಷ್ಠಾನದ ವಿಧಿ ಹಾಗೂ ಶುಭ ಸಮಯವೇನು?"
                      : isMr ? "प्रश्न: श्लोक पठणाची पद्धती व शुभ वेळ कोणती?"
                      : isHi ? "प्रश्न: श्लोक जप विधि एवं शुभ समय क्या है?"
                      : "Inquest: What is the Chanting Protocol and Auspicious Timing?"}
                  </span>
                  <p className="text-amber-950 font-sans leading-relaxed text-xs">
                    <strong className="text-amber-900">📿 {isKn ? "ಜಪ ಸಂಖ್ಯೆ:" : isMr ? "जप संख्या:" : isHi ? "जप संख्या:" : "Chant Count:"}</strong> {data.personalizedDynamicShloka.chantCount}
                    <span className="mx-2 text-amber-700/60">•</span>
                    <strong className="text-amber-900">🌅 {isKn ? "ಶುಭ ಸಮಯ:" : isMr ? "शुभ वेळ:" : isHi ? "शुभ समय:" : "Auspicious Time:"}</strong> {data.personalizedDynamicShloka.auspiciousTime}
                    <span className="mx-2 text-amber-700/60">•</span>
                    <strong className="text-amber-900">🧭 {isKn ? "ಶುಭ ದಿಕ್ಕು:" : isMr ? "शुभ दिशा:" : isHi ? "शुभ दिशा:" : "Direction:"}</strong> {data.personalizedDynamicShloka.auspiciousDirection}
                    <span className="mx-2 text-amber-700/60">•</span>
                    <strong className="text-amber-900">🌺 {isKn ? "ಸಿದ್ಧಿ ಫಲ:" : isMr ? "सिद्धि फल:" : isHi ? "सिद्धि फल:" : "Fruit:"}</strong> {data.personalizedDynamicShloka.spiritualFruit}
                  </p>
                </div>
              </div>

              {/* Kundli Selection Rationale */}
              <div className="p-3.5 rounded-lg bg-amber-100/40 border border-amber-300 text-xs text-amber-900 leading-relaxed font-serif text-left">
                <span className="font-black text-amber-950 block mb-1">
                  ✨ {isKn ? "ಜ್ಯೋತಿಷ್ಯ ಆಯ್ಕೆಯ ಆಧಾರ:" : isMr ? "ज्योतिषशास्त्रीय निवडीचा आधार:" : isHi ? "ज्योतिषीय चयन का आधार:" : isTe ? "జ్యోతిష్య ఎంపిక ఆధారం:" : isTa ? "ஜோதிட தேர்வு அடிப்படை:" : "Astrological Selection Basis:"}
                </span>
                {data.personalizedDynamicShloka.deityRationale}
              </div>
            </div>

            {/* Official Astrologer Benedictory Seal & Priest Details (NO QR, NO Artificial Wax Seal, NO Price Details) */}
            <div className="pt-6 border-t border-amber-700/20 text-center space-y-4 font-serif">
              <div className="inline-block p-2 bg-amber-100 rounded-full border border-amber-400 shadow-2xs">
                <span className="text-3xl">🕉️</span>
              </div>

              <h3 className="text-base font-black text-amber-950 uppercase tracking-normal font-serif" style={{ letterSpacing: 'normal' }}>
                {t("blessingHeader")}
              </h3>

              <p
                className="text-base text-amber-950 leading-relaxed font-serif italic max-w-2xl mx-auto text-center break-words"
                style={{ textIndent: 0, letterSpacing: 'normal' }}
              >
                {data.astrologerBlessing}
              </p>

              <div className="pt-4 border-t border-amber-700/20 flex flex-row items-center justify-between gap-4 text-xs text-amber-900 font-semibold font-serif">
                <div className="text-left space-y-0.5">
                  <p className="font-black text-amber-950 text-sm">
                    {isKn
                      ? "ಭಾಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ಕಾರ್ಯಾಲಯ"
                      : isMr
                        ? "बागगोण पंचांग ज्योतिष कार्यालय"
                        : isHi
                          ? "बागगोण पंचांग ज्योतिष कार्यालय"
                          : isTe
                            ? "బాగ్‌గోణ పంచాంగ జ్యోతిష్య కార్యాలయం"
                            : isTa
                              ? "பக்கோண பஞ்சாங்க ஜோதிட நிலையம்"
                              : "Baggona Panchanga Astrology Sansthan"}
                  </p>
                  <p className="text-amber-800">
                    {isKn ? "ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ, ಕರ್ನಾಟಕ" : isMr ? "श्री क्षेत्र गोकर्ण, कर्नाटक" : isHi ? "श्री क्षेत्र गोकर्ण, कर्नाटक" : isTe ? "శ్రీ క్షేత్ర గోకర్ణ, కర్ణాటక" : isTa ? "ஸ்ரீ க்ஷேத்ர கோகர்ணம், கர்நாடகா" : "Sri Kshetra Gokarna, Karnataka"}
                  </p>
                </div>

                <div className="text-right space-y-0.5">
                  <p className="font-black text-amber-950 text-sm">
                    {isKn ? "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್" : isMr ? "श्रीराम पंडित" : isHi ? "श्रीराम पंडित" : isTe ? "శ్రీరామ్ పండిత్" : isTa ? "ஸ்ரீராம் பண்டிட்" : "Shreeram Pandit"}
                  </p>
                  <p className="text-amber-800">
                    {isKn ? "ಮುಖ್ಯ ಜ್ಯೋತಿಷಿ • ಮೊ: ೯೯೭೨೩೩೯೩೬೨" : isMr ? "मुख्य ज्योतिषी • मो: ९९७२३३९३६२" : isHi ? "मुख्य ज्योतिषी • मो: ९९७२३३९३६२" : isTe ? "ప్రధాన జ్యోతిషులు • మొ: 9972339362" : isTa ? "தலைமை ஜோதிடர் • மொ: 9972339362" : "Chief Astrologer • Ph: 9972339362"}
                  </p>
                </div>
              </div>

              {/* Sacred Shanti Shloka & Publication Tag in Devotee's Script */}
              <div className="pt-3 border-t border-amber-700/20 text-center space-y-1 font-serif">
                <p
                  className="text-xs text-amber-900 font-bold italic"
                  style={{ textIndent: 0, letterSpacing: 'normal' }}
                >
                  {isKn
                    ? "॥ ತ್ವದೀಯಂ ವಸ್ತು ಗೋವಿಂದ ತುಭ್ಯಮೇವ ಸಮರ್ಪಯೇ । ಸರ್ವೇ ಭವಂತು ಸುಖಿನಃ ಸರ್ವೇ ಸಂತು ನಿರಾಮಯಾಃ ॥"
                    : isMr || isHi
                      ? "॥ त्वदीयं वस्तु गोविन्द तुभ्यमेव समर्पये । सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥"
                      : isTe
                        ? "॥ త్వదీయం వస్తు గోవింద తుభ్యమేవ సమర్పయే । సర్వే భవంతు సుఖినః సర్వే సంతు నిరామయాః ॥"
                        : isTa
                          ? "॥ த்வதீயம் வஸ்து கோவிந்த துப்யமேவ சமர்பயே । சர்வே பவந்து சுகினஹ் சர்வே சந்து நிராமயாஹ் ॥"
                          : "॥ Tvadiyam Vastu Govinda Tubhyameva Samarpaye | Sarve Bhavantu Sukhinah Sarve Santu Niramayah ॥"}
                </p>
                <p className="text-[11px] text-amber-800/80 font-bold tracking-normal">
                  {isKn
                    ? "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಪ್ರಕಾಶನ • ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ॥"
                    : isMr || isHi
                      ? "॥ बग्गोण पंचांग प्रकाशन • श्री क्षेत्र गोकर्ण ॥"
                      : isTe
                        ? "॥ బగ్గోణ పంచాంగ ప్రచురణ • శ్రీ క్షేత్ర గోకర్ణ ॥"
                        : isTa
                          ? "॥ பக்கோண பஞ்சாங்க வெளியீடு • ஸ்ரீ க்ஷேத்ர கோகர்ண ॥"
                          : "॥ Baggona Panchanga Publication • Sri Kshetra Gokarna ॥"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── HOTEL PILGRIMAGE DEVOTEE STAY PRIVILEGE ADVERTISEMENT ─────────── */}
      {data.hotelPrivilegeCard && (
        <div data-section="hotel-hospitality-privilege" className={`${sectionClass} pb-10`}>
          <div className="relative rounded-2xl border-2 border-amber-600/80 bg-gradient-to-br from-amber-100/90 via-orange-50/90 to-amber-100/90 p-8 shadow-xl overflow-hidden font-serif">
            {/* Ornate Inner Frame */}
            <div className="absolute inset-2 border border-amber-700/40 rounded-xl pointer-events-none" />
            <div className="absolute inset-3 border border-dashed border-amber-700/25 rounded-xl pointer-events-none" />

            {/* Corner Emblems */}
            <div className="absolute top-4 left-4 text-sm text-amber-800/60 font-serif">❖</div>
            <div className="absolute top-4 right-4 text-sm text-amber-800/60 font-serif">❖</div>
            <div className="absolute bottom-4 left-4 text-sm text-amber-800/60 font-serif">❖</div>
            <div className="absolute bottom-4 right-4 text-sm text-amber-800/60 font-serif">❖</div>

            <div className="relative z-10 space-y-6">
              {/* Header Ribbon */}
              <div className="text-center space-y-2 border-b border-amber-700/30 pb-5">
                <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 bg-amber-600/15 border border-amber-600/40 rounded-full text-xs font-black text-amber-950 uppercase tracking-normal shadow-2xs" style={{ letterSpacing: 'normal' }}>
                  <span>🏨</span>
                  <span className="break-words">{data.hotelPrivilegeCard.bannerTitle}</span>
                </div>
                <h3 className="text-2xl font-black text-amber-950 font-serif tracking-normal mt-2 break-words">
                  {data.hotelPrivilegeCard.tagline}
                </h3>
                <p className="text-sm text-amber-900/90 max-w-3xl mx-auto leading-relaxed break-words">
                  {data.hotelPrivilegeCard.description}
                </p>
              </div>

              {/* 15% Devotee Discount Offer Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/20 via-yellow-400/30 to-amber-500/20 border-2 border-amber-500/60 text-center shadow-xs">
                <span className="text-lg font-black text-amber-950 tracking-normal block break-words">
                  {data.hotelPrivilegeCard.privilegeOfferBadge}
                </span>
              </div>

              {/* Amenities in Clean Linear Heritage Flow */}
              <div className="space-y-2 text-xs font-serif">
                {data.hotelPrivilegeCard.amenities.map((item, idx) => (
                  <div key={`hotel-amenity-${idx}`} className="border-l-2 border-amber-700/50 pl-3.5 py-1">
                    <p className="text-amber-950 font-sans leading-relaxed break-words">
                      <span className="text-base mr-1.5">{item.icon}</span>
                      <strong className="text-amber-900">{item.title}:</strong> {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Proximity & Booking Hotline Card */}
              <div className="rounded-xl border border-amber-700/40 bg-amber-200/50 p-5 flex flex-row items-center justify-between gap-4">
                <div className="text-left space-y-1 flex-1 min-w-0">
                  <p className="text-xs font-black text-amber-950 break-words">{data.hotelPrivilegeCard.proximityHighlights}</p>
                  <p className="text-xs text-amber-900 italic break-words">{data.hotelPrivilegeCard.priestSevaAssistance}</p>
                </div>
                <div className="shrink-0 text-right p-3 rounded-lg bg-amber-900 text-amber-50 shadow-xs">
                  <span className="text-[10px] uppercase tracking-normal text-amber-300 block font-bold" style={{ letterSpacing: 'normal' }}>
                    {isKn ? "ನೇರ ಮುಂಗಡ ಬುಕಿಂಗ್" : isMr ? "थेट आगाऊ बुकिंग" : isHi ? "सीधा अग्रिम आरक्षण" : "Direct Booking & WhatsApp"}
                  </span>
                  <span className="text-base font-black text-amber-100 tracking-normal block mt-0.5" style={{ letterSpacing: 'normal' }}>
                    📞 9972339362 / 9481389362
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

FiveYearPredictionPdfTemplate.displayName = "FiveYearPredictionPdfTemplate";
