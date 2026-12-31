/**
 * Localized UI labels for Bhavishya Audio-Story / Reels Mode across ALL 7 languages
 * (kn, hi, te, ta, ml, mr, en) — ZERO English leakage into Indic UI.
 */

import type { VoiceLangCode } from "../audio/priestVoiceCloudService";

export interface StoryUiLocale {
  modalTitle: string;
  fullMode: string;
  expressMode: string;
  playBtn: string;
  pauseBtn: string;
  prevBtn: string;
  nextBtn: string;
  ambientOn: string;
  ambientOff: string;
  voiceLabel: string;
  manageVoices: string;
  flipToRemedy: string;
  flipToImpact: string;
  revealSecret: string;
  secretRevealed: string;
  readFullCard: string;
  readMoreHint: string;
  remedyHeading: string;
  modeLabel: string;
  speedLabel: string;
  optionsLabel: string;
  translatingLabel: string;
  shieldLabel: string;
  shareWhatsApp: string;
  downloadPdf: string;
  chapterOf: (cur: number, total: number) => string;
  minsLeft: (mins: number) => string;
  resumePrompt: string;
  resumeBtn: string;
  startFreshBtn: string;
  cacheInstantTag: string;
  closeLabel: string;
  backToReelsBtn: string;
  swipeHint: string;
  hookTemplates: {
    intro: (lagna: string, dasha: string) => string;
    soulMirror: (elem: string, shield: string) => string;
    currentPhase: (dasha: string, bhukti: string) => string;
    personalityPrefix: string;
    secretPrefix: string;
    yogaTag: string;
    doshaTag: string;
    gocharaTag: string;
    timelineTag: string;
    annualTag: string;
    summaryTag: string;
    blessingTag: string;
  };
  elements: {
    fire: string;
    earth: string;
    air: string;
    water: string;
  };
}

export const STORY_UI_LOCALE: Record<VoiceLangCode, StoryUiLocale> = {
  kn: {
    modalTitle: "🎧 ದಿವ್ಯ ಭವಿಷ್ಯ ರೀಲ್ಸ್",
    fullMode: "ಸಂಪೂರ್ಣ (೧೦೦%)",
    expressMode: "ಸಾರಾಂಶ (ವೇಗ)",
    playBtn: "▶ ಆಲಿಸಿ",
    pauseBtn: "⏸ ನಿಲ್ಲಿಸಿ",
    prevBtn: "ಹಿಂದಿನದು",
    nextBtn: "ಮುಂದಿನದು",
    ambientOn: "ತಂಬೂರ ಆನ್",
    ambientOff: "ತಂಬೂರ",
    voiceLabel: "ಅರ್ಚಕರ ಧ್ವನಿ",
    manageVoices: "ಧ್ವನಿ ಸ್ಟುಡಿಯೋ",
    flipToRemedy: "✨ ಪರಿಹಾರ ನೋಡಿ",
    flipToImpact: "↩ ವಿವರ ನೋಡಿ",
    revealSecret: "🔓 ಅಂತರಂಗ ಸತ್ಯ ತೆರೆಯಿರಿ",
    secretRevealed: "ತೆರೆಯಲಾಗಿದೆ",
    readFullCard: "📖 ಪೂರ್ಣ ಅಧ್ಯಾಯ ಓದಿ",
    readMoreHint: "ಇದರ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ಓದಲು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ",
    remedyHeading: "✨ ಪರಿಹಾರ ಮಾರ್ಗದರ್ಶನ",
    modeLabel: "ಮೋಡ್",
    speedLabel: "ಧ್ವನಿ ವೇಗ",
    optionsLabel: "ಆಯ್ಕೆಗಳು",
    translatingLabel: "ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ…",
    shieldLabel: "ರಕ್ಷಾ ಗ್ರಹ",
    shareWhatsApp: "ವಾಟ್ಸ್‌ಆ್ಯಪ್",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} ನಿಮಿಷ ಬಾಕಿ`,
    resumePrompt: "ನೀವು ಹಿಂದೆ ನಿಲ್ಲಿಸಿದ ಸ್ಥಳದಿಂದ ಮುಂದುವರಿಸಬೇಕೇ?",
    resumeBtn: "ಮುಂದುವರಿಸಿ",
    startFreshBtn: "ಮೊದಲಿನಿಂದ",
    cacheInstantTag: "ತಕ್ಷಣ",
    closeLabel: "ಮುಚ್ಚಿ",
    backToReelsBtn: "✕ ಮುಚ್ಚಿ • ರೀಲ್ಸ್‌ಗೆ ಹಿಂತಿರುಗಿ",
    swipeHint: "ಮುಂದಿನ ಅಧ್ಯಾಯಕ್ಕೆ ಮೇಲೆ ಸರಿಸಿ",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "ಜನ್ಮ ಕುಂಡಲಿ"} • ${dasha || "ದಶಾ"} ಮಾರ್ಗ`,
      soulMirror: (elem, shield) => `ಪ್ರಧಾನ ತತ್ವ ${elem} • ರಕ್ಷಣೆ: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} ದಶಾ • ${bhukti} ಭುಕ್ತಿ — ಬದಲಾವಣೆಯ ಘಟ್ಟ`,
      personalityPrefix: "ನಿಮ್ಮ ಸ್ವಭಾವದ ಮುಖ್ಯ ಶಕ್ತಿ",
      secretPrefix: "ನಿಮ್ಮ ಅಂತರಂಗದ ಗುಪ್ತ ಸತ್ಯ",
      yogaTag: "ನಿಮ್ಮ ಶುಭ ಯೋಗ ಬಲ",
      doshaTag: "ಶಾಂತಿಯಿಂದ ಗೆಲ್ಲುವ ಮಾರ್ಗ",
      gocharaTag: "ಪ್ರಸ್ತುತ ಗ್ರಹ ಪ್ರಭಾವ",
      timelineTag: "ಮುಂದಿನ ಪ್ರಮುಖ ಘಟ್ಟ",
      annualTag: "ಈ ವರ್ಷದ ಮುಖ್ಯ ತಿರುವು",
      summaryTag: "ದೈವಜ್ಞರ ಮುಖ್ಯ ತೀರ್ಮಾನ",
      blessingTag: "ಶುಭ ಆಶೀರ್ವಾದ"
    },
    elements: {
      fire: "ಅಗ್ನಿ",
      earth: "ಪೃಥ್ವಿ",
      air: "ವಾಯು",
      water: "ಜಲ"
    }
  },
  hi: {
    modalTitle: "🎧 दिव्य भविष्य रील्स",
    fullMode: "संपूर्ण (100%)",
    expressMode: "सार (तेज़)",
    playBtn: "▶ सुनें",
    pauseBtn: "⏸ रोकें",
    prevBtn: "पिछला",
    nextBtn: "अगला",
    ambientOn: "तानपुरा चालू",
    ambientOff: "तानपुरा",
    voiceLabel: "पुजारी स्वर",
    manageVoices: "वॉइस स्टूडियो",
    flipToRemedy: "✨ उपाय देखें",
    flipToImpact: "↩ प्रभाव देखें",
    revealSecret: "🔓 अंतरंग सत्य खोलें",
    secretRevealed: "खुला हुआ",
    readFullCard: "📖 पूरा अध्याय पढ़ें",
    readMoreHint: "इस अध्याय को पूरा पढ़ने हेतु यहाँ क्लिक करें",
    remedyHeading: "✨ परिहार / उपाय",
    modeLabel: "मोड",
    speedLabel: "गति",
    optionsLabel: "विकल्प",
    translatingLabel: "अनुवाद हो रहा है…",
    shieldLabel: "रक्षक ग्रह",
    shareWhatsApp: "व्हाट्सऐप",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} मिनट शेष`,
    resumePrompt: "क्या जहाँ छोड़ा था वहीं से जारी रखें?",
    resumeBtn: "जारी रखें",
    startFreshBtn: "शुरू से",
    cacheInstantTag: "तुरंत",
    closeLabel: "बंद करें",
    backToReelsBtn: "✕ बंद करें • रील्स पर लौटें",
    swipeHint: "अगले अध्याय हेतु ऊपर स्क्रॉल करें",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "जन्म कुंडली"} • ${dasha || "दशा"} मार्ग`,
      soulMirror: (elem, shield) => `प्रमुख तत्व ${elem} • रक्षक: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} दशा • ${bhukti} भुक्ति — परिवर्तन काल`,
      personalityPrefix: "आपके व्यक्तित्व की बड़ी शक्ति",
      secretPrefix: "आपके भीतर का अनकहा सत्य",
      yogaTag: "आपका शुभ योग बल",
      doshaTag: "संतुलन से सफलता का मार्ग",
      gocharaTag: "वर्तमान ग्रह प्रभाव",
      timelineTag: "आने वाला मुख्य चरण",
      annualTag: "इस वर्ष का मुख्य मोड़",
      summaryTag: "ज्योतिषी का मुख्य सार",
      blessingTag: "शुभ आशीर्वाद"
    },
    elements: {
      fire: "अग्नि",
      earth: "पृथ्वी",
      air: "वायु",
      water: "जल"
    }
  },
  te: {
    modalTitle: "🎧 దివ్య భవిష్య రీల్స్",
    fullMode: "సంపూర్ణం (100%)",
    expressMode: "సారాంశం (వేగం)",
    playBtn: "▶ వినండి",
    pauseBtn: "⏸ ఆపండి",
    prevBtn: "మునుపటి",
    nextBtn: "తదుపరి",
    ambientOn: "తంబూరా ఆన్",
    ambientOff: "తంబూరా",
    voiceLabel: "అర్చకుల స్వరం",
    manageVoices: "వాయిస్ స్టూడియో",
    flipToRemedy: "✨ పరిహారం చూడండి",
    flipToImpact: "↩ వివరం చూడండి",
    revealSecret: "🔓 అంతరంగ సత్యం తెరవండి",
    secretRevealed: "తెరవబడింది",
    readFullCard: "📖 పూర్తి అధ్యాయం చదవండి",
    readMoreHint: "దీని గురించి పూర్తిగా చదవడానికి ఇక్కడ క్లిక్ చేయండి",
    remedyHeading: "✨ పరిహారం",
    modeLabel: "మోడ్",
    speedLabel: "వేగం",
    optionsLabel: "ఎంపికలు",
    translatingLabel: "అనువదిస్తోంది…",
    shieldLabel: "రక్షా గ్రహం",
    shareWhatsApp: "వాట్సాప్",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} నిమి. మిగిలాయి`,
    resumePrompt: "మీరు ఆపిన చోటు నుండి కొనసాగించాలా?",
    resumeBtn: "కొనసాగించు",
    startFreshBtn: "మొదటి నుండి",
    cacheInstantTag: "తక్షణం",
    closeLabel: "మూసివేయి",
    backToReelsBtn: "✕ మూసివేయి • రీల్స్‌కు తిరిగి",
    swipeHint: "తదుపరి అధ్యాయం కోసం పైకి స్క్రోల్ చేయండి",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "జన్మ కుండలి"} • ${dasha || "దశ"} మార్గం`,
      soulMirror: (elem, shield) => `ప్రధాన తత్వం ${elem} • రక్ష: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} దశ • ${bhukti} భుక్తి — మార్పు కాలం`,
      personalityPrefix: "మీ వ్యక్తిత్వ ప్రధాన బలం",
      secretPrefix: "మీ అంతరంగ రహस्य సత్యం",
      yogaTag: "మీ శుభ యోగ బలం",
      doshaTag: "సహనంతో విజయం",
      gocharaTag: "ప్రస్తుత గ్రహ ప్రభావం",
      timelineTag: "తదుపరి ముఖ్య మలుపు",
      annualTag: "ఈ ఏడాది ప్రధాన దిశ",
      summaryTag: "జ్యోతిష్కుని ముఖ్య సారం",
      blessingTag: "శుభ ఆశీర్వాదం"
    },
    elements: {
      fire: "అగ్ని",
      earth: "పృథ్వీ",
      air: "వాయు",
      water: "జల"
    }
  },
  ta: {
    modalTitle: "🎧 திவ்ய பவிஷ்ய ரீல்ஸ்",
    fullMode: "முழுமை (100%)",
    expressMode: "சுருக்கம் (வேகம்)",
    playBtn: "▶ கேட்கவும்",
    pauseBtn: "⏸ நிறுத்தவும்",
    prevBtn: "முந்தையது",
    nextBtn: "அடுத்தது",
    ambientOn: "தம்பூரா ஆன்",
    ambientOff: "தம்பூரா",
    voiceLabel: "அர்ச்சகர் குரல்",
    manageVoices: "வாய்ஸ் ஸ்டுடியோ",
    flipToRemedy: "✨ பரிகாரம் காண்க",
    flipToImpact: "↩ விவரம் காண்க",
    revealSecret: "🔓 அந்தரங்க உண்மையைத் திற",
    secretRevealed: "திறக்கப்பட்டது",
    readFullCard: "📖 முழு அத்தியாயம் படிக்க",
    readMoreHint: "இதை முழுமையாகப் படிக்க இங்கே கிளிக் செய்யவும்",
    remedyHeading: "✨ பரிகாரம்",
    modeLabel: "முறை",
    speedLabel: "வேகம்",
    optionsLabel: "விருப்பங்கள்",
    translatingLabel: "மொழிபெயர்க்கப்படுகிறது…",
    shieldLabel: "கவச கிரகம்",
    shareWhatsApp: "வாட்ஸ்அப்",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} நிமிடம் மீதம்`,
    resumePrompt: "நிறுத்திய இடத்திலிருந்து தொடரலாமா?",
    resumeBtn: "தொடரவும்",
    startFreshBtn: "முதலிலிருந்து",
    cacheInstantTag: "உடனடி",
    closeLabel: "மூடு",
    backToReelsBtn: "✕ மூடு • ரீல்ஸுக்குத் திரும்பு",
    swipeHint: "அடுத்த அத்தியாயத்திற்கு மேலே நகர்த்தவும்",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "ஜாதகம்"} • ${dasha || "தசை"} பாதை`,
      soulMirror: (elem, shield) => `முக்கிய தத்துவம் ${elem} • கவசம்: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} தசை • ${bhukti} புக்தி — திருப்புமுனை`,
      personalityPrefix: "உங்கள் ஆளுமையின் பலம்",
      secretPrefix: "உங்கள் உள்ளத்தின் ரகசியம்",
      yogaTag: "உங்கள் சுப யோக பலம்",
      doshaTag: "பொறுமையால் வெற்றி",
      gocharaTag: "தற்போதைய கிரக தாக்கம்",
      timelineTag: "அடுத்த முக்கிய கட்டம்",
      annualTag: "இந்த ஆண்டின் திருப்பம்",
      summaryTag: "ஜோதிடரின் முக்கிய சாரம்",
      blessingTag: "சுப ஆசீர்வாதம்"
    },
    elements: {
      fire: "அக்னி",
      earth: "பூமி",
      air: "வாயு",
      water: "ஜலம்"
    }
  },
  ml: {
    modalTitle: "🎧 ദിവ്യ ഭവിഷ്യ റീൽസ്",
    fullMode: "പൂർണ്ണം (100%)",
    expressMode: "സംഗ്രഹം",
    playBtn: "▶ കേൾക്കുക",
    pauseBtn: "⏸ നിർത്തുക",
    prevBtn: "മുമ്പത്തെ",
    nextBtn: "അടുത്തത്",
    ambientOn: "തമ്പുരു ഓൺ",
    ambientOff: "തമ്പുരു",
    voiceLabel: "അർച്ചക ശബ്ദം",
    manageVoices: "വോയ്സ് സ്റ്റുഡിയോ",
    flipToRemedy: "✨ പരിഹാരം കാണുക",
    flipToImpact: "↩ വിവരം കാണുക",
    revealSecret: "🔓 അന്തരംഗ സത്യം തുറക്കുക",
    secretRevealed: "തുറന്നു",
    readFullCard: "📖 പൂർണ്ണ അധ്യായം വായിക്കുക",
    readMoreHint: "ഇതിനെക്കുറിച്ച് കൂടുതൽ വായിക്കാൻ ഇവിടെ ക്ലിക്ക് ചെയ്യുക",
    remedyHeading: "✨ പരിഹാരം",
    modeLabel: "മോഡ്",
    speedLabel: "വേഗത",
    optionsLabel: "ഓപ്ഷനുകൾ",
    translatingLabel: "വിവർത്തനം ചെയ്യുന്നു…",
    shieldLabel: "രക്ഷാഗ്രഹം",
    shareWhatsApp: "വാട്സാപ്പ്",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} മിനിറ്റ് ബാക്കി`,
    resumePrompt: "നിർത്തിയ സ്ഥലത്തുനിന്ന് തുടരണോ?",
    resumeBtn: "തുടരുക",
    startFreshBtn: "തുടക്കത്തിൽ നിന്ന്",
    cacheInstantTag: "വേഗം",
    closeLabel: "അടയ്ക്കുക",
    backToReelsBtn: "✕ അടയ്ക്കുക • റീൽസിലേക്ക്",
    swipeHint: "അടുത്ത അധ്യായത്തിന് മുകളിലേക്ക് സ്ക്രോൾ ചെയ്യുക",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "ജാതകം"} • ${dasha || "ദശ"} പാത`,
      soulMirror: (elem, shield) => `പ്രധാന തത്വം ${elem} • രക്ഷ: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} ദശ • ${bhukti} ഭുക്തി — മാറ്റത്തിന്റെ ഘട്ടം`,
      personalityPrefix: "നിങ്ങളുടെ വ്യക്തിത്വ ശക്തി",
      secretPrefix: "നിങ്ങളുടെ ഉള്ളിലെ രഹസ്യം",
      yogaTag: "നിങ്ങളുടെ ശുഭയോഗ ബലം",
      doshaTag: "ശാന്തിയോടെ വിജയം",
      gocharaTag: "നിലവിലെ ഗ്രഹസ്വാധീനം",
      timelineTag: "അടുത്ത പ്രധാന ഘട്ടം",
      annualTag: "ഈ വർഷത്തെ വഴിത്തിരിവ്",
      summaryTag: "പ്രധാന നിഗമനം",
      blessingTag: "ശുഭ ആശീർവാദം"
    },
    elements: {
      fire: "അഗ്നി",
      earth: "ഭൂമി",
      air: "വായു",
      water: "ജലം"
    }
  },
  mr: {
    modalTitle: "🎧 दिव्य भविष्य रील्स",
    fullMode: "संपूर्ण (100%)",
    expressMode: "सारांश (वेगवान)",
    playBtn: "▶ ऐका",
    pauseBtn: "⏸ थांबा",
    prevBtn: "मागील",
    nextBtn: "पुढील",
    ambientOn: "तानपुरा चालू",
    ambientOff: "तानपुरा",
    voiceLabel: "पुजारी स्वर",
    manageVoices: "व्हॉइस स्टुडिओ",
    flipToRemedy: "✨ उपाय पहा",
    flipToImpact: "↩ प्रभाव पहा",
    revealSecret: "🔓 अंतरंग सत्य उघडा",
    secretRevealed: "उघडलेले",
    readFullCard: "📖 पूर्ण अध्याय वाचा",
    readMoreHint: "याबद्दल अधिक वाचण्यासाठी येथे क्लिक करा",
    remedyHeading: "✨ परिहार / उपाय",
    modeLabel: "मोड",
    speedLabel: "वेग",
    optionsLabel: "पर्याय",
    translatingLabel: "भाषांतर सुरू आहे…",
    shieldLabel: "रक्षक ग्रह",
    shareWhatsApp: "व्हॉट्सअॅप",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} मिनिटे बाकी`,
    resumePrompt: "तुम्ही थांबलात तिथून सुरू करायचे का?",
    resumeBtn: "सुरू ठेवा",
    startFreshBtn: "सुरुवातीपासून",
    cacheInstantTag: "त्वरित",
    closeLabel: "बंद करा",
    backToReelsBtn: "✕ बंद करा • रील्सवर परत या",
    swipeHint: "पुढील अध्यायासाठी वर स्क्रोल करा",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "जन्मकुंडली"} • ${dasha || "दशा"} मार्ग`,
      soulMirror: (elem, shield) => `मुख्य तत्व ${elem} • रक्षक: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} दशा • ${bhukti} भुक्ती — परिवर्तनाचा टप्पा`,
      personalityPrefix: "तुमच्या व्यक्तिमत्त्वाची ताकद",
      secretPrefix: "तुमच्या मनातील खोल सत्य",
      yogaTag: "तुमचे शुभ योग बळ",
      doshaTag: "संयमाने यशाचा मार्ग",
      gocharaTag: "सध्याचा ग्रह प्रभाव",
      timelineTag: "पुढील महत्त्वाचा टप्पा",
      annualTag: "या वर्षाचे मुख्य वळण",
      summaryTag: "ज्योतिषांचे मुख्य सार",
      blessingTag: "शुभ आशीर्वाद"
    },
    elements: {
      fire: "अग्नी",
      earth: "पृथ्वी",
      air: "वायू",
      water: "जल"
    }
  },
  en: {
    modalTitle: "🎧 Divya Bhavishya Reels",
    fullMode: "Full (100% Exact)",
    expressMode: "Express Highlights",
    playBtn: "▶ Listen",
    pauseBtn: "⏸ Pause",
    prevBtn: "Prev",
    nextBtn: "Next",
    ambientOn: "Tanpura On",
    ambientOff: "Tanpura",
    voiceLabel: "Priest Voice",
    manageVoices: "Voice Studio",
    flipToRemedy: "✨ View Remedy",
    flipToImpact: "↩ Back to Impact",
    revealSecret: "🔓 Tap to Reveal Inner Truth",
    secretRevealed: "Revealed",
    readFullCard: "📖 Read Full Chapter",
    readMoreHint: "Click here to read more about this chapter",
    remedyHeading: "✨ Remedy / Parihara",
    modeLabel: "Mode",
    speedLabel: "Playback Speed",
    optionsLabel: "Options",
    translatingLabel: "Translating…",
    shieldLabel: "Shield",
    shareWhatsApp: "WhatsApp",
    downloadPdf: "📄 V1 PDF",
    chapterOf: (c, t) => `${c} / ${t}`,
    minsLeft: (m) => `~${m} min left`,
    resumePrompt: "Pick up right where you left off?",
    resumeBtn: "Resume",
    startFreshBtn: "Start Over",
    cacheInstantTag: "Instant",
    closeLabel: "Close",
    backToReelsBtn: "✕ Close & Return to Reels",
    swipeHint: "Scroll up for next chapter",
    hookTemplates: {
      intro: (lagna, dasha) => `${lagna || "Birth Chart"} • ${dasha || "Dasha"} Path`,
      soulMirror: (elem, shield) => `${elem} Element • Shield: ${shield}`,
      currentPhase: (dasha, bhukti) => `${dasha} Dasha • ${bhukti} Bhukti — Turning Point`,
      personalityPrefix: "Your Defining Personal Strength",
      secretPrefix: "The Hidden Truth Within You",
      yogaTag: "Your Auspicious Strength",
      doshaTag: "Turning Challenge Into Strength",
      gocharaTag: "Active Transit Shift",
      timelineTag: "Key Upcoming Window",
      annualTag: "This Year's Turning Point",
      summaryTag: "Core Astrologer Takeaway",
      blessingTag: "Sacred Blessing"
    },
    elements: {
      fire: "Fire",
      earth: "Earth",
      air: "Air",
      water: "Water"
    }
  }
};

export function normalizeStoryLang(lang?: string): VoiceLangCode {
  const base = (lang || "en").toLowerCase().split("-")[0];
  if (
    base === "kn" ||
    base === "hi" ||
    base === "te" ||
    base === "ta" ||
    base === "ml" ||
    base === "mr" ||
    base === "en"
  ) {
    return base;
  }
  return "en";
}
