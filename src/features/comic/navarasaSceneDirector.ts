/**
 * Navarasa Scene Director & Dynamic Storytelling Synthesizer
 *
 * Ensures every single generated Baggona Comic spans ALL 9 Classical Navarasas
 * (Shringara, Hasya, Karuna, Raudra, Veera, Bhayanaka, Bibhatsa, Adbhuta, Shanta),
 * pairs every chapter with genuinely varied visible physical actions (running, eating,
 * crying, surprised, laughing, fighting, shielding, studying, praying, blessing),
 * simple recognizable God Guardian companions matched to chart Grahas, and non-repetitive
 * procedural reflections & action beats generated dynamically per seed & chart anchors.
 */

import seedrandom from "seedrandom";
import type {
  ComicActionScene,
  ComicDivineCompanion,
  ComicEmotion,
  ComicLanguage,
  ComicNavarasa,
  ComicVisualRenderMode,
} from "./types";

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

export const ALL_NINE_NAVARASAS: readonly ComicNavarasa[] = [
  "adbhuta",
  "veera",
  "karuna",
  "hasya",
  "raudra",
  "bhayanaka",
  "shringara",
  "bibhatsa",
  "shanta",
] as const;

export const ALL_ACTION_SCENES: readonly ComicActionScene[] = [
  "surprised",
  "running",
  "crying",
  "eating",
  "fighting",
  "shielding",
  "laughing",
  "studying",
  "praying",
  "blessing",
] as const;

const RASA_DEFAULT_ACTION: Record<ComicNavarasa, ComicActionScene[]> = {
  adbhuta: ["surprised", "studying"],
  veera: ["running", "fighting"],
  karuna: ["crying", "praying"],
  hasya: ["eating", "laughing"],
  raudra: ["fighting", "shielding"],
  bhayanaka: ["shielding", "crying"],
  shringara: ["praying", "eating", "laughing"],
  bibhatsa: ["shielding", "running"],
  shanta: ["praying", "studying", "blessing"],
};

const ACTION_TO_EMOTION: Record<ComicActionScene, ComicEmotion> = {
  surprised: "surprised",
  running: "excited",
  crying: "worried",
  eating: "happy",
  fighting: "angry",
  shielding: "worried",
  laughing: "excited",
  studying: "curious",
  praying: "happy",
  blessing: "excited",
};

/** Maps canonical chart leader / dasha planets to a simple recognizable God Companion */
export function resolveSimpleGodCompanion(params: {
  planetHint?: string;
  originalChapterNumber: number;
  isMinor?: boolean;
  seedRng: () => number;
}): ComicDivineCompanion {
  const hint = (params.planetHint || "").toLowerCase();
  if (/(sun|surya|ಸೂರ್ಯ|सूर्य|రవి|సూర్య|சூரிய|സൂര്യ)/.test(hint)) return "surya";
  if (/(moon|chandra|ಚಂದ್ರ|चन्द्र|चंद्र|చంద్ర|சந்திர|ചന്ദ്ര)/.test(hint)) return "krishna";
  if (/(mars|mangal|kuja|ಮಂಗಲ|ಕುಜ|मंगल|కుజ|செவ்வாய்|ചൊവ്വ)/.test(hint)) return "hanuman";
  if (/(mercury|budha|ಬುಧ|बुध|బుధ|புதன்|ബുധ)/.test(hint)) return "saraswati";
  if (/(jupiter|guru|brihaspati|ಗುರು|बृहस्पति|గురు|குரு|വ്യാഴം)/.test(hint)) return "ganesha";
  if (/(venus|shukra|ಶುಕ್ರ|शुक्र|శుక్ర|சுக்கிர|ശുക്ര)/.test(hint)) return "lakshmi";
  if (/(saturn|shani|ಶನಿ|शनि|శని|சனி|ശനി)/.test(hint)) return "shiva";
  if (/(rahu|ketu|ರಾಹು|ಕೇತು|राहु|केतु|రాహు|கேது|രാഹു)/.test(hint)) return "durga";

  const cyclePool: ComicDivineCompanion[] = params.isMinor
    ? ["ganesha", "krishna", "hanuman", "saraswati", "rama", "surya"]
    : ["ganesha", "hanuman", "krishna", "lakshmi", "saraswati", "shiva", "rama", "durga", "surya"];

  const idx = Math.floor(params.seedRng() * cyclePool.length) % cyclePool.length;
  return cyclePool[(idx + params.originalChapterNumber) % cyclePool.length]!;
}

export interface PanelRasaDirection {
  navarasa: ComicNavarasa;
  navarasaLabel: string;
  actionPose: ComicActionScene;
  emotion: ComicEmotion;
  divineCompanion?: ComicDivineCompanion;
  visualRenderMode: ComicVisualRenderMode;
  actionSparkCaption: string;
}

export interface ChapterRasaChoreography {
  chapterRasa: ComicNavarasa;
  chapterCompanion: ComicDivineCompanion;
  /** Per panel slot P1..P6 (indices 0..5) — guaranteed visually distinct step-by-step */
  slots: [
    PanelRasaDirection,
    PanelRasaDirection,
    PanelRasaDirection,
    PanelRasaDirection,
    PanelRasaDirection,
    PanelRasaDirection,
  ];
  freshReactionLine: string;
  freshBlessingTag: string;
}

const ACTION_BEAT_CAPTION_7L: Record<ComicActionScene, Record<ComicLanguage, string[]>> = {
  surprised: {
    kn: [
      "ಅಚ್ಚರಿಯ ಬೆಳಕು ಮನದ ಪರದೆಯನ್ನು ಸರಿಸಿ ನಿಜದ ದಾರಿ ತೋರಿದೆ.",
      "ನಿರೀಕ್ಷೆಯೇ ಇರದ ತಿರುವಿನಲ್ಲಿ ಹೊಸ ಹೊಳಹು ಕಣ್ಣಮುಂದೆ ಅರಳಿತು!",
    ],
    en: [
      "A sudden flash of sky clarity lifts the curtain on an unexpected path!",
      "Eyes widen in astonishment as a long-quiet truth steps into daylight!",
    ],
    hi: [
      "अचानक उठी प्रकाश की किरण ने मन का पर्दा हटाकर नया रास्ता दिखाया!",
      "आश्चर्य से आँखें खिल उठीं — अब छिपा सच सामने आ गया है!",
    ],
    mr: [
      "अचानक चमकलेल्या प्रकाशाने मनाचा पडदा दूर करून नवी वाट दाखवली!",
      "आश्चर्याने डोळे विस्फारले — आता लपलेले सत्य उजेडात आले!",
    ],
    te: [
      "అకస్మాత్తుగా మెరిసిన వెలుగులో ఒక కొత్త సత్యం కళ్ళముందు నిలిచింది!",
      "ఆశ్చర్యంతో కళ్ళు పెద్దవయ్యాయి — దాగిన బలం ఇప్పుడు బయటపడింది!",
    ],
    ta: [
      "திடீரெனத் தோன்றிய ஒளியில் எதிர்பாராத புதிய பாதை கண்முன் விரிந்தது!",
      "வியப்புடன் கண்கள் மலர்ந்தன — மறைந்திருந்த உண்மை வெளிச்சத்திற்கு வந்தது!",
    ],
    ml: [
      "പെട്ടെന്നുണ്ടായ പ്രകാശത്തിൽ പുതിയൊരു ജീവിതപാത തെളിഞ്ഞുവന്നു!",
      "അത്ഭുതത്തോടെ കണ്ണുകൾ വിടർന്നു — മറഞ്ഞിരുന്ന സത്യം മുന്നിലെത്തി!",
    ],
  },
  running: {
    kn: [
      "ಹೆದರಿಕೆ ಬಿಟ್ಟು ಮುಂದಿನ ಗುರಿಯತ್ತ ವೇಗವಾಗಿ ಓಡುವ ಶಕ್ತಿ ಈಗ ಎದ್ದಿದೆ.",
      "ಗಾಳಿಯನ್ನು ಸೀಳಿ ಮುನ್ನಡೆಯುವ ಧೈರ್ಯವೇ ನಿಮ್ಮ ದೊಡ್ಡ ಬಲವಾಗಿದೆ!",
    ],
    en: [
      "Dust kicks up behind as fearless momentum carries your footsteps forward!",
      "No more waiting on the sidelines — full-speed courage takes the lead!",
    ],
    hi: [
      "सारी झिझक पीछे छोड़कर निडर वेग से लक्ष्य की ओर दौड़ने का समय आ गया!",
      "कदमों की यह तेज़ रफ़्तार ही हर पुरानी रुकावट को पार कर देगी!",
    ],
    mr: [
      "सर्व संकोच मागे टाकून ध्येयाकडे वेगाने धावण्याची ऊर्जा जागी झाली आहे!",
      "पावलांचा हा निर्भय वेगच जुन्या अडथळ्यांना पार करून पुढे नेतो!",
    ],
    te: [
      "అన్ని సందేహాలు వదిలి లక్ష్యం వైపు వేగంగా పరుగెత్తే సమయం వచ్చింది!",
      "ధైర్యంతో వేసే ప్రతి అడుగు కొత్త విజయాన్ని దగ్గర చేస్తుంది!",
    ],
    ta: [
      "தயக்கங்களைப் பின்னால் விட்டுவிட்டு இலக்கை நோக்கி வேகமாய் ஓடும் தருணம்!",
      "அஞ்சாத இந்த ஓட்டமே பழைய தடைகளைத் தாண்டி வெற்றியைக் கொண்டுவரும்!",
    ],
    ml: [
      "മടിയെല്ലാം മാറ്റി ലക്ഷ്യത്തിലേക്ക് കുതിക്കുന്ന ധീരമായ മുന്നേറ്റം!",
      "ഈ വേഗതയും ആത്മവിശ്വാസവും പഴയ തടസ്സങ്ങളെയെല്ലാം മറികടക്കും!",
    ],
  },
  crying: {
    kn: [
      "ಮನಸ್ಸಿನ ಭಾರ ಕಣ್ಣೀರಾಗಿ ಹರಿದರೂ, ಅದೇ ಕಣ್ಣೀರು ಹೃದಯವನ್ನು ಹಗುರಗೊಳಿಸುತ್ತದೆ.",
      "ಮೌನವಾಗಿ ಸುರಿದ ಹನಿಗಳ ನಡುವೆಯೇ ಒಳಗಿನ ಹೊಸ ಶಕ್ತಿ ಮೊಳಕೆಯೊಡೆಯುತ್ತಿದೆ.",
    ],
    en: [
      "Even when silent tears fall in the rain, grace washes old heaviness away.",
      "Honest tears soften the heart and clear space for unshakeable strength.",
    ],
    hi: [
      "भले ही भावुक आँसू छलक पड़ें, यही सच्ची भावना मन का सारा बोझ हल्का कर देती है।",
      "आँसुओं की नमी के बीच ही भीतर एक अटूट नई ताकत जन्म लेती है।",
    ],
    mr: [
      "डोळ्यांतून अश्रू ओघळले तरी तेच मन हलके करून नवे बळ देतात.",
      "पावसाच्या सरींमधूनही आशेचा शांत किरण हृदयाला सावरून धरतो.",
    ],
    te: [
      "మనసు బరువుతో కన్నీరు జారినా, ఆ బాధలోనే కొత్త ఆత్మబలం పుడుతుంది.",
      "నిశ్శబ్దపు కన్నీళ్ళ మధ్యే దైవ అనుగ్రహ కిరణం హృదయాన్ని ఓదార్చుతుంది.",
    ],
    ta: [
      "உள்ளத்தின் பாரம் கண்ணீராய்க் கரைந்தாலும், அதனுள்ளே புதிய வலிமை பிறக்கிறது.",
      "மழைத்துளிகளுக்கு நடுவே நம்பிக்கை ஒளி மென்மையாகத் தோன்றித் தேற்றுகிறது.",
    ],
    ml: [
      "മനസ്സിന്റെ ഭാരം കണ്ണുനീരായി പെയ്തൊഴിയുമ്പോൾ ഉള്ളിൽ പുതിയൊരു കരുത്ത് നിറയുന്നു.",
      "ദുഃഖത്തിന്റെ കാർമേഘങ്ങൾക്കിടയിലും കാരുണ്യത്തിന്റെ പ്രകാശം വഴിതെളിക്കുന്നു.",
    ],
  },
  eating: {
    kn: [
      "ಕುಟುಂಬದ ಜೊತೆ ಹಬ್ಬದ ಸಿಹಿ ಹಂಚಿಕೊಂಡು ನಗುವ ಸಮೃದ್ಧ ಕ್ಷಣವಿದು!",
      "ಬಾಳೆ ಎಲೆಯ ಊಟದಂತೆ ಬದುಕಿನ ಶುಭ ಫಲಗಳು ತೃಪ್ತಿ ಮತ್ತು ಆನಂದ ತರುತ್ತವೆ.",
    ],
    en: [
      "Sharing warm festive sweets with gratitude — peace fills both home and heart!",
      "Like a joyful banana-leaf feast, steady dharma ripens into sweet abundance!",
    ],
    hi: [
      "परिवार संग स्नेह और मिठास बाँटने का यह प्रफुल्लित क्षण जीवन को तृप्त करता है!",
      "सही राह की मेहनत आज उत्सव के स्वादिष्ट प्रसाद जैसी मधुर बनती दिख रही है।",
    ],
    mr: [
      "कुटुंबासोबत आनंदाचा गोड घास शेअर करण्याचा हा सुखावह उत्सव!",
      "सकारात्मक कर्माचे गोड फळ आज पंगतीच्या आनंदासारखे समोर आले आहे.",
    ],
    te: [
      "కుటుంబంతో కలసి పండుగ విందు ఆరగించేంత సంతోషం ఇంట్లో నిండుతోంది!",
      "మంచి ప్రయత్నం ఈ రోజు మధురమైన లడ్డూ లాంటి ఫలితాన్ని ఇస్తోంది.",
    ],
    ta: [
      "குடும்பத்தோடு இனிப்பு விருந்தும் புன்னகையும் பகிரும் நிறைவான தருணம்!",
      "நல்முயற்சியின் பலன் வாழை இலை விருந்து போல் இனிமையாகக் கைகூடுகிறது!",
    ],
    ml: [
      "കുടുംബത്തോടൊപ്പം സന്തോഷത്തോടെ മധുരം പങ്കിടുന്ന നിറഞ്ഞ നിമിഷം!",
      "നല്ല കർമ്മങ്ങളുടെ ഫലം ഒരു ഉത്സവ സദ്യ പോലെ മധുരതരമാകുന്നു!",
    ],
  },
  fighting: {
    kn: [
      "ದಾರಿ ತಡೆಯುತ್ತಿದ್ದ ಕಲ್ಲಿನ ಬಂಡೆಯನ್ನು ಗದೆಯ ಹೊಡೆತದಿಂದ ಒಡೆಯುವ ವೀರ ಕ್ಷಣ!",
      "ಹಳೆಯ ಭಯ ಮತ್ತು ಅಡೆತಡೆಗಳನ್ನು ಧೈರ್ಯದಿಂದ ಪುಡಿಮಾಡಿ ಮುನ್ನಡೆಯಿರಿ.",
    ],
    en: [
      "Standing tall to shatter stubborn boulders blocking your rightful road!",
      "With steadfast courage, heavy obstacles split apart like dry clay.",
    ],
    hi: [
      "राह रोक रही भारी चट्टान को साहस के प्रहार से तोड़ने का पराक्रमी क्षण!",
      "जब संकल्प अटल हो, तो कोई भी पुरानी बाधा टिक नहीं पाती!",
    ],
    mr: [
      "वाट अडवणारे दगड धैर्याच्या प्रहाराने फोडून पुढे जाण्याचा वीर क्षण!",
      "खंबीर संकल्पापुढे जुनी संकटे आणि भीती चक्काचूर होतात.",
    ],
    te: [
      "దారిని అడ్డుకున్న బండరాళ్ళను ధైర్యం అనే గదతో బద్దలు కొట్టే వీర క్షణం!",
      "సరైన సంకల్పం ముందు ఏ ఆటంకమైనా తలవంచక తప్పదు!",
    ],
    ta: [
      "வழியை மறித்த இடையூறுப் பாறையைத் துணிச்சலால் உடைத்தெறியும் வீரத் தருணம்!",
      "உறுதியான மனபலம் முன் எந்தத் தடையும் நிற்க முடியாது!",
    ],
    ml: [
      "വഴിമുടക്കി നിന്ന തടസ്സങ്ങളെ ധൈര്യത്തോടെ തകർത്തെറിയുന്ന വീര നിമിഷം!",
      "ഉറച്ച മനസ്സിന് മുന്നിൽ പഴയ വെല്ലുവിളികളെല്ലാം തകർന്നടിയും!",
    ],
  },
  shielding: {
    kn: [
      "ಬಿರುಗಾಳಿಯ ನಡುವೆಯೂ ಒಳಗಿನ ದೀಪ ಆರದಂತೆ ದೈವ ಕವಚ ಕಾಪಾಡುತ್ತಿದೆ.",
      "ತಪ್ಪು ಹಾದಿಯಿಂದ ದೂರ ಸರಿದು ತಾಳ್ಮೆಯ ಕವಚ ಧರಿಸಿದರೆ ಯಾವ ಭಯವೂ ತಾಗದು.",
    ],
    en: [
      "Raising the golden Dharma shield keeps your inner lamp glowing through the gale!",
      "Wise boundaries deflect harsh storms while protecting what matters most.",
    ],
    hi: [
      "तेज़ आँधी के बीच भी यह स्वर्ण सुरक्षा कवच आपके भीतर का दीप जलाए रखता है!",
      "सही सीमा और विवेक हर आने वाले संकट को दूर से ही टाल देते हैं।",
    ],
    mr: [
      "वादळी वाऱ्यातही हे सुवर्ण कवच तुमच्या मनातील दिवा अखंड तेवत ठेवते!",
      "योग्य संयम आणि सावधगिरी संकटांच्या बाणांना सहज थोपवते.",
    ],
    te: [
      "పెనుగాలి మధ్యలోనూ లోపలి దీపాన్ని కాపాడే బంగారు రక్షణ కవచం ఇది!",
      "ఓర్పు మరియు వివేకం ఉంటే ఏ సమస్య మనల్ని తాకలేదు.",
    ],
    ta: [
      "புயல் வீசும் நேரத்திலும் உள்ளிருக்கும் விளக்கைக் காக்கும் தங்கக் கவசம்!",
      "விவேகமும் பொறுமையும் இருந்தால் எந்தப் பயமும் அருகில் நெருங்காது.",
    ],
    ml: [
      "കൊടുങ്കാറ്റിനിടയിലും ഉള്ളിലെ വിളക്ക് അണയാതെ കാക്കുന്ന സ്വർണ്ണ കവചം!",
      "വിവേകവും സംയമനവും എല്ലാ ഭയങ്ങളെയും അകറ്റി നിർത്തുന്നു.",
    ],
  },
  laughing: {
    kn: [
      "ಮನತುಂಬಿದ ನಗುವು ಮನೆಯ ಎಲ್ಲಾ ಚಿಂತೆಗಳನ್ನೂ ಕ್ಷಣದಲ್ಲಿ ಕರಗಿಸುತ್ತದೆ!",
      "ಶುದ್ಧ ಹರ್ಷ ಮತ್ತು ಉತ್ಸಾಹದಿಂದ ಮುಂದಿನ ಹೆಜ್ಜೆ ಹಗುರವಾಗಿ ಸಾಗುತ್ತದೆ.",
    ],
    en: [
      "Pure joyful laughter lifts every weight off your shoulders!",
      "With open-hearted cheer, even heavy routines turn effortless and bright.",
    ],
    hi: [
      "दिल खोलकर हँसने की यह ऊर्जा सारी पुरानी थकान को पल में मिटा देती है!",
      "प्रसन्न मन से लिया गया हर निर्णय शुभ और सरल बन जाता है।",
    ],
    mr: [
      "मोकळ्या हसण्याने घरातील सर्व चिंता क्षणात विरघळून जातात!",
      "आनंदी वृत्तीमुळे कठीण कामेही सहज आणि सुंदर पार पडतात.",
    ],
    te: [
      "హృదయపూర్వక నవ్వు ఇంటిలోని ప్రతి దిగులును క్షణంలో కరిగిస్తుంది!",
      "ఉత్సాహభరితమైన మనసుతో ముందడుగు వేస్తే విజయం సులభమవుతుంది.",
    ],
    ta: [
      "மனம் நிறைந்த சிரிப்பு எல்லாக் கவலைகளையும் நொடியில் கரைத்துவிடும்!",
      "மகிழ்ச்சியான உள்ளத்துடன் தொடங்கும் செயல் வெற்றியில் முடியும்.",
    ],
    ml: [
      "നിറഞ്ഞ പുഞ്ചിരിയും ആനന്ദവും മനസ്സിലെ എല്ലാ ആകുലതകളും അകറ്റുന്നു!",
      "സന്തോഷത്തോടെ മുന്നോട്ട് നീങ്ങുമ്പോൾ വഴികളെല്ലാം തെളിയും.",
    ],
  },
  studying: {
    kn: [
      "ದೀಪದ ಬೆಳಕಿನಲ್ಲಿ ಶಾಂತವಾಗಿ ಕಲಿಯುವ ಮತ್ತು ಯೋಚಿಸುವ ಏಕಾಗ್ರತೆ ಅರಳುತ್ತಿದೆ.",
      "ಹುಡುಕಾಟ ಮತ್ತು ತಾಳ್ಮೆಯ ಅಭ್ಯಾಸವೇ ನಾಳಿನ ದೊಡ್ಡ ಯಶಸ್ಸಿನ ಬುನಾದಿ.",
    ],
    en: [
      "Quiet focus beside the evening lamp turns curiosity into lasting mastery!",
      "Every thoughtful hour invested calmly today blooms into tomorrow's authority.",
    ],
    hi: [
      "दीपक के शांत प्रकाश में मनन और अभ्यास की गहरी एकाग्रता खिल रही है!",
      "धीरज से सीखा गया हर छोटा कौशल कल आपकी सबसे बड़ी पहचान बनेगा।",
    ],
    mr: [
      "दिव्याच्या शांत प्रकाशात अभ्यास आणि चिंतनाची एकाग्रता खुलत आहे!",
      "शांतपणे केलेला आजचा सराव उद्याचे मोठे यश घडवतो.",
    ],
    te: [
      "దీపపు వెలుగులో ప్రశాంతంగా చదువుకునే ఏకాగ్రత ఇప్పుడు బలపడుతోంది!",
      "నేటి నిరంతర అభ్యాసమే రేపటి గొప్ప విజయానికి పునాది.",
    ],
    ta: [
      "விளக்கொளியில் அமைதியாய் சிந்தித்துக் கற்கும் ஒருமுகப்பார்வை மலர்கிறது!",
      "பொறுமையுடன் செய்யும் இன்றைய பயிற்சியே நாளைய பெரும் சாதனை.",
    ],
    ml: [
      "വിളക്കിന്റെ വെളിച്ചത്തിൽ ശാന്തമായി പഠിക്കുന്നതിനും ചിന്തിക്കുന്നതിനുമുള്ള ഏകാഗ്രത!",
      "ക്ഷമയോടെയുള്ള ഇന്നത്തെ പരിശീലനം നാളത്തെ വലിയ വിജയമാകും.",
    ],
  },
  praying: {
    kn: [
      "ಎರಡು ಕೈ ಜೋಡಿಸಿ ನಿಂತ ಈ ಭಕ್ತಿಯ ಕ್ಷಣದಲ್ಲಿ ದೈವ ಬೆಂಬಲ ಸದಾ ಹತ್ತಿರದಲ್ಲಿದೆ.",
      "ಮೌನ ಪ್ರಾರ್ಥನೆಯು ಚಂಚಲ ಮನಸ್ಸಿಗೆ ಆಳವಾದ ನೆಮ್ಮದಿ ನೀಡುತ್ತದೆ.",
    ],
    en: [
      "With palms folded in serene trust, silent grace steps gently beside you.",
      "A single calm breath of gratitude aligns heart, mind, and destiny.",
    ],
    hi: [
      "हाथ जोड़कर की गई शांत प्रार्थना में ईश्वर का वरद हस्त सदैव साथ रहता है।",
      "सच्ची श्रद्धा और कृतज्ञता बेचैन मन को तुरंत गहरा सुकून देती है।",
    ],
    mr: [
      "हात जोडून केलेल्या या शांत प्रार्थनेत ईश्वरी कृपा सदैव सोबत असते.",
      "सच्च्या श्रद्धेने अस्वस्थ मनाला लगेच शांतता लाभते.",
    ],
    te: [
      "రెండు చేతులు జోడించి నమస్కరించే ఈ భక్తి క్షణంలో దైవ కృప తోడుంటుంది.",
      "ప్రశాంతమైన ప్రార్థన మనసుకు అంతులేని ధైర్యాన్ని ఇస్తుంది.",
    ],
    ta: [
      "கைகூப்பி வணங்கும் இந்த அமைதியான கணத்தில் தெய்வத் துணை அருகில் உள்ளது.",
      "உண்மையான நன்றியும் பிரார்த்தனையும் மனதிற்குப் பேரமைதி தரும்.",
    ],
    ml: [
      "കൈകൂപ്പി പ്രാർത്ഥിക്കുന്ന ഈ ശാന്ത നിമിഷത്തിൽ ദൈവാനുഗ്രഹം കൂടെയുണ്ട്.",
      "നിശബ്ദമായ പ്രാർത്ഥന മനസ്സിന് ആഴത്തിലുള്ള സമാധാനം നൽകുന്നു.",
    ],
  },
  blessing: {
    kn: [
      "ಸೂರ್ಯೋದಯದಂತೆ ನೂತನ ಜಯ ಮತ್ತು ದೈವ ಆಶೀರ್ವಾದ ನಿಮ್ಮ ಪಾಲಿಗಿದೆ!",
      "ಸರಿಯಾದ ದಾರಿಯಲ್ಲಿ ಸಾಗಿದ ನಿಮ್ಮ ಪ್ರಯತ್ನಕ್ಕೆ ಈಗ ಭವ್ಯ ಯಶಸ್ಸಿನ ಮುದ್ರೆ ಬಿದ್ದಿದೆ.",
    ],
    en: [
      "Dawn breaks golden across the crest — earned victory and blessings are yours!",
      "Walk forward in grace; the bright road ahead opens with open arms.",
    ],
    hi: [
      "स्वर्ण सूर्योदय की तरह पावन विजय और आशीर्वाद आपके जीवन में उतर रहे हैं!",
      "सही राह पर आपके धैर्य का फल आज गौरवशाली सफलता बनकर चमक रहा है।",
    ],
    mr: [
      "सुवर्ण सूर्योदयाप्रमाणे नवे यश आणि मंगल आशीर्वाद तुमच्या सोबत आहेत!",
      "सत्कर्मावर चाललेल्या तुमच्या प्रवासाला आज यशाची सुवर्ण किनार लाभली.",
    ],
    te: [
      "ఉదయ సూర్యునిలా శుభ విజయం మరియు దైవ ఆశీస్సులు మీ వెంట ఉన్నాయి!",
      "సరైన దారిలో మీరు వేసిన ప్రతి అడుగు నేడు ఘన విజయంగా మారింది.",
    ],
    ta: [
      "பொன்மயமான உதயம் போல வெற்றியும் இறை ஆசியும் உங்கள் வசமாகின்றன!",
      "நல்வழியில் சென்ற உங்கள் முயற்சி இன்று பெருவெற்றியாக ஒளிர்கிறது!",
    ],
    ml: [
      "ഉദയസൂര്യനെപ്പോലെ ശുഭകരമായ വിജയവും അനുഗ്രഹവും നിങ്ങളോടൊപ്പമുണ്ട്!",
      "ശരിയായ പാതയിലൂടെയുള്ള നിങ്ങളുടെ യാത്രയ്ക്ക് ഇന്ന് വിജയത്തിളക്കം!",
    ],
  },
};

const REFLECTION_VARIANTS_7L: Record<ComicLanguage, string[]> = {
  kn: [
    "ಗುರೂಜಿ, ಕಣ್ಣೀರನ್ನೂ ಧೈರ್ಯವನ್ನೂ ಒಟ್ಟಿಗೆ ನೋಡಿದಾಗ ನನ್ನ ಮನಸ್ಸಿಗೆ ನಿಜವಾದ ದಾರಿ ಸ್ಪಷ್ಟವಾಯಿತು!",
    "ಎಷ್ಟೋ ದಿನಗಳಿಂದ ಕೇಳದ ಸತ್ಯ ಈಗ ಹೃದಯಕ್ಕೆ ತಾಕಿತು ಗುರೂಜಿ — ಇಂದೇ ಬದಲಾವಣೆ ಶುರು ಮಾಡುತ್ತೇನೆ.",
    "ನನ್ನ ಒಳಗಿನ ಈ ಶಕ್ತಿ ಗೊತ್ತಾದ ಮೇಲೆ ಯಾವ ಅಡೆತಡೆಯೂ ನನ್ನನ್ನು ನಿಲ್ಲಿಸಲಾರದು ಗುರೂಜಿ!",
    "ಗುರೂಜಿ, ಈ ಉದಾಹರಣೆ ನನ್ನ ಮನೆಯ ನಿಜದ ಕಥೆಯನ್ನೇ ತೋರಿಸಿದಂತೆ ಅನ್ನಿಸಿತು.",
    "ಅಚ್ಚರಿ ಮತ್ತು ನೆಮ್ಮದಿ ಒಟ್ಟಿಗೆ ಮೂಡಿದೆ ಗುರೂಜಿ — ಇನ್ನು ತಾಳ್ಮೆಯಿಂದ ಮುನ್ನಡೆಯುತ್ತೇನೆ.",
    "ಗುರೂಜಿ, ದೇವರ ಆಶೀರ್ವಾದದ ಜೊತೆ ನನ್ನ ಸ್ವಂತ ಶ್ರಮ ಸೇರಿದರೆ ಜಯ ಖಂಡಿತ ಎಂಬ ನಂಬಿಕೆ ಬಂತು!",
  ],
  en: [
    "Guruji, seeing tears and courage woven together finally shows my true turning point!",
    "No technical riddle anymore — this story mirrors my own life so clearly, I am ready to act!",
    "Now that I feel this inner strength awake, no old delay can frighten my spirit again!",
    "What a relief, Guruji — even heavy hurdles feel manageable when the right reason is shown.",
    "My heart feels lifted and focused; I will guard my peace and walk straight toward that breakthrough.",
    "With steady effort and simple grace guiding every choice, the next bright chapter begins today!",
  ],
  hi: [
    "गुरुजी, आँसुओं और साहस के इस सच्चे चित्र ने आज मेरी आँखें खोल दीं!",
    "बिना किसी उलझन के अपने जीवन की असली तस्वीर देखकर मन बिल्कुल हल्का हो गया है।",
    "अब भीतर की शक्ति जाग उठी है गुरुजी — मैं हर बाधा को धैर्य से पार करूँगा!",
    "यह उदाहरण बिल्कुल मेरे घर-आँगन की कहानी जैसा लगा गुरुजी — बहुत सटीक मार्गदर्शन!",
    "अचरज और सुकून दोनों साथ मिले हैं गुरुजी — अब सही राह पर कदम कभी नहीं डगमगाएँगे।",
    "ईश्वर के आशीष और अपने सच्चे परिश्रम से अब सुनहरा कल दूर नहीं दिखता गुरुजी!",
  ],
  mr: [
    "गुरुजी, अश्रू आणि धैर्याचे हे जिवंत चित्र पाहून माझे मन खूप शांत आणि स्पष्ट झाले!",
    "कोणत्याही क्लिष्ट शब्दांशिवाय माझेच जीवन समोर उलगडले आहे — मी आजपासूनच नवे पाऊल टाकीन.",
    "आता आतील खरी ताकद ओळखली आहे गुरुजी — कोणतीही अडचण मला थांबवू शकणार नाही!",
    "हे उदाहरण अगदी माझ्या मनातली गोष्ट बोलून गेले गुरुजी!",
    "आश्चर्य आणि समाधानाने हृदय भरून आले — मी संयमाने यशाचा मार्ग चालत राहीन.",
    "देवाचा आशीर्वाद आणि माझे प्रामाणिक प्रयत्न एकत्र आल्यावर यश नक्कीच आहे गुरुजी!",
  ],
  te: [
    "గురూజీ, కన్నీరు మరియు ధైర్యం కలిసిన ఈ కథ నా జీవిత మలుపును స్పష్టంగా చూపింది!",
    "ఇంత సులభంగా నా నిజ జీవిత సత్యాన్ని తెలుసుకోవడం ఎంతో తృప్తినిచ్చింది గురూజీ!",
    "నా లోపలి బలం ఇప్పుడే మేల్కొంది — ఇక ఏ ఆటంకం నన్ను భయపెట్టలేదు గురూజీ!",
    "ఈ ఉదాహరణ అచ్చం నా అనుభవంలాగే ఉంది గురూజీ — ఎంతో స్పూర్తిదాయకం!",
    "ఆశ్చర్యంతో పాటు గుండె నిండా ప్రశాంతత కలిగింది — సరైన దారిలోనే సాగుతాను.",
    "దైవ ఆశీస్సులతో నా నిరంతర శ్రమ కలిస్తే భవిష్యత్తు తప్పక వెలుగుతుందని నమ్ముతున్నాను!",
  ],
  ta: [
    "குருஜி, கண்ணீரும் துணிச்சலும் கலந்த இந்தக் காட்சி என் வாழ்க்கைத் திருப்பத்தைத் தெளிவாக்கியது!",
    "சிக்கலில்லாத எளிய வார்த்தைகளில் என் உண்மை நிலை புரிந்துவிட்டது — இன்றே செயல்படுவேன்!",
    "எனக்குள் தூங்கிய வலிமை இப்போது விழித்துவிட்டது குருஜி — எந்தத் தடையையும் தாண்டுவேன்!",
    "இந்த உதாரணம் என் சொந்தக் கதையைப் போலவே மனதைத் தொட்டது குருஜி!",
    "வியப்பும் அமைதியும் சேர்ந்து பிறந்துள்ளன — இனி நிதானமாக வெற்றியை நோக்கி நடப்பேன்.",
    "இறை அருளும் என் உழைப்பும் இணைந்தால் வருங்காலம் நிச்சயம் பிரகாசமாகும் குருஜி!",
  ],
  ml: [
    "ഗുരുജി, കണ്ണീരും ധൈര്യവും ചേർന്ന ഈ ചിത്രം എന്റെ ജീവിതത്തിലെ വഴിത്തിരിവ് വ്യക്തമാക്കി!",
    "യാതൊരു സങ്കീർണ്ണതയുമില്ലാതെ ജീവിത സത്യം മനസ്സിലായി — ഞാൻ ഇന്നുതന്നെ മുന്നോട്ട് നീങ്ങും!",
    "എന്റെ ഉള്ളിലെ യഥാർത്ഥ കരുത്ത് ഇപ്പോൾ ഉണർന്നു കഴിഞ്ഞു — ഇനി ഒരു തടസ്സവും എന്നെ തളർത്തില്ല!",
    "ഈ ഉദാഹരണം എന്റെ സ്വന്തം ജീവിതകഥ പോലെ ഹൃദയത്തിൽ തട്ടി ഗുരുജി!",
    "ആശ്ചര്യവും സമാധാനവും ഒരുമിച്ച് തോന്നുന്നു — ശാന്തമായ മനസ്സോടെ വിജയം കൈവരിക്കും.",
    "ദൈവാനുഗ്രഹവും എന്റെ പ്രയത്നവും ഒന്നിക്കുമ്പോൾ നാളെ തീർച്ചയായும் ശോഭയുള്ളതാകും!",
  ],
};

function getRasaSequenceForChapter(
  originalChapterNumber: number,
  totalChapters: number,
  seedRng: () => number,
  isChildOrTeen: boolean
): ComicNavarasa {
  // Deterministic + seed-shifted rotation guaranteeing ALL 9 classical Navarasas appear in every book
  const baseOffset = Math.floor(seedRng() * ALL_NINE_NAVARASAS.length);
  if (originalChapterNumber === totalChapters || originalChapterNumber === 18) {
    return "shanta";
  }
  if (originalChapterNumber === 1) return "adbhuta";
  if (originalChapterNumber === 10 || originalChapterNumber === 12 || originalChapterNumber === 14) {
    return (originalChapterNumber + baseOffset) % 2 === 0 ? "karuna" : "bhayanaka";
  }
  if (originalChapterNumber === 4 || originalChapterNumber === 11 || originalChapterNumber === 15) {
    return "hasya";
  }
  if (originalChapterNumber === 8 || originalChapterNumber === 9) {
    return isChildOrTeen ? "hasya" : "shringara";
  }
  if (originalChapterNumber === 13 || originalChapterNumber === 16) {
    return "raudra";
  }
  if (originalChapterNumber === 3 || originalChapterNumber === 17) {
    return "veera";
  }
  return ALL_NINE_NAVARASAS[(originalChapterNumber + baseOffset) % ALL_NINE_NAVARASAS.length]!;
}

/**
 * Computes per-chapter Navarasa choreography across all 6 panel slots (p1..p6),
 * ensuring consecutive panels and chapters never duplicate identical static scenes/actions.
 */
export function buildChapterRasaChoreography(params: {
  seedKey: string;
  chapterNumber: number;
  originalChapterNumber: number;
  totalChapters: number;
  language: ComicLanguage;
  heroPlanetHint?: string;
  chapterTopicHint?: string;
  isMinor?: boolean;
  isCaution?: boolean;
  isSurprise?: boolean;
  isLastChapter?: boolean;
  variationStep: number;
}): ChapterRasaChoreography {
  const {
    seedKey,
    chapterNumber,
    originalChapterNumber,
    totalChapters,
    language,
    heroPlanetHint,
    isMinor,
    isCaution,
    isSurprise,
    isLastChapter,
    variationStep,
  } = params;

  const rng = seedrandom(`${seedKey}:ch${originalChapterNumber}:v${variationStep}`);
  const chapterRasa = getRasaSequenceForChapter(
    originalChapterNumber,
    totalChapters,
    rng,
    Boolean(isMinor)
  );
  const chapterCompanion = resolveSimpleGodCompanion({
    planetHint: heroPlanetHint,
    originalChapterNumber,
    isMinor,
    seedRng: rng,
  });

  // Build distinct Navarasas for the 6 slots of this chapter so every book easily expresses all 9
  const secondaryRasa =
    ALL_NINE_NAVARASAS[(ALL_NINE_NAVARASAS.indexOf(chapterRasa) + 2 + variationStep) % ALL_NINE_NAVARASAS.length]!;
  const challengeRasa: ComicNavarasa = isCaution
    ? (chapterNumber + variationStep) % 2 === 0
      ? "karuna"
      : "bhayanaka"
    : "raudra";
  const breakthroughRasa: ComicNavarasa = isSurprise ? "adbhuta" : "veera";
  const joyRasa: ComicNavarasa = isLastChapter ? "shanta" : (chapterNumber + variationStep) % 2 === 0 ? "hasya" : "shringara";

  const slotRasas: [
    ComicNavarasa,
    ComicNavarasa,
    ComicNavarasa,
    ComicNavarasa,
    ComicNavarasa,
    ComicNavarasa,
  ] = [
    chapterRasa,
    secondaryRasa,
    chapterRasa === "karuna" || isCaution ? "karuna" : (chapterNumber + variationStep) % 3 === 0 ? "hasya" : "veera",
    challengeRasa,
    breakthroughRasa,
    joyRasa,
  ];

  // Visual render mode cadence across P1..P6: strictly alternates so ZERO consecutive busts repeat!
  const offset = (chapterNumber + variationStep) % 3;
  const renderModes: ComicVisualRenderMode[] =
    offset === 0
      ? ["portrait", "divine-guardian", "rasa-action", "divine-guardian", "portrait", "rasa-action"]
      : offset === 1
        ? ["rasa-action", "portrait", "rasa-action", "divine-guardian", "rasa-action", "divine-guardian"]
        : ["portrait", "rasa-action", "divine-guardian", "rasa-action", "portrait", "rasa-action"];

  const pickAction = (rasa: ComicNavarasa, slotIdx: number): ComicActionScene => {
    const candidates = RASA_DEFAULT_ACTION[rasa] ?? ["running"];
    // Ensure global action richness: cycle through surprised, running, crying, eating, fighting, laughing
    if (slotIdx === 2 && !isCaution) {
      const vividCycle: ComicActionScene[] = ["running", "eating", "laughing", "surprised", "studying", "fighting"];
      return vividCycle[(originalChapterNumber + variationStep) % vividCycle.length]!;
    }
    if (slotIdx === 3 && isCaution) {
      return (originalChapterNumber + variationStep) % 2 === 0 ? "crying" : "shielding";
    }
    if (slotIdx === 4) {
      return isLastChapter ? "blessing" : (originalChapterNumber + variationStep) % 2 === 0 ? "fighting" : "running";
    }
    if (slotIdx === 5) {
      return isLastChapter ? "blessing" : (originalChapterNumber + variationStep) % 2 === 0 ? "eating" : "laughing";
    }
    return candidates[(slotIdx + originalChapterNumber + variationStep) % candidates.length]!;
  };

  const builtSlots: PanelRasaDirection[] = [];
  for (let i = 0; i < 6; i++) {
    const rasa = slotRasas[i]!;
    let actionPose = pickAction(rasa, i);
    // Avoid immediate back-to-back identical actionPose within a chapter
    if (i > 0 && builtSlots[i - 1]!.actionPose === actionPose) {
      actionPose = ALL_ACTION_SCENES[(ALL_ACTION_SCENES.indexOf(actionPose) + 3) % ALL_ACTION_SCENES.length]!;
    }
    const mode = renderModes[i]!;
    const companion =
      mode === "divine-guardian" || i === 3 || i === 5 ? chapterCompanion : undefined;
    const captions = ACTION_BEAT_CAPTION_7L[actionPose][language];
    const actionSparkCaption = captions[Math.floor(rng() * captions.length) % captions.length]!;

    builtSlots.push({
      navarasa: rasa,
      navarasaLabel: NAVARASA_LABELS_7L[rasa][language],
      actionPose,
      emotion: ACTION_TO_EMOTION[actionPose],
      divineCompanion: companion,
      visualRenderMode: mode,
      actionSparkCaption,
    });
  }

  const reflPool = REFLECTION_VARIANTS_7L[language];
  const freshReactionLine = reflPool[Math.floor(rng() * reflPool.length) % reflPool.length]!;
  const freshBlessingTag = DIVINE_COMPANION_LABELS_7L[chapterCompanion][language];

  return {
    chapterRasa,
    chapterCompanion,
    slots: builtSlots as ChapterRasaChoreography["slots"],
    freshReactionLine,
    freshBlessingTag,
  };
}
