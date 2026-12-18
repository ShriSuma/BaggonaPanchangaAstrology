import { pick7, type SevenLang } from "../services/sampoornaMaster25Locale7L";

/** Canonical 7-language Sacred Nakshatra Vriksha (Botanical Tree) Lookup for all 27 Nakshatras. */
export const NAKSHATRA_SACRED_TREES_27_7L: ReadonlyArray<Record<SevenLang, string>> = [
  { kn: "ಕಾಸರಕ ಮರ (Strychnos)", hi: "कुचला वृक्ष", mr: "काजरा वृक्ष", ta: "எட்டி மரம்", te: "ముషిడి చెట్టు", ml: "കാഞ്ഞിരം", en: "Kasaraka / Nux-Vomica Tree" }, // 0 Ashwini
  { kn: "ನೆಲ್ಲಿ ಮರ (ಆಮ್ಲ)", hi: "आंवला वृक्ष", mr: "आवळा वृक्ष", ta: "நெல்லி மரம்", te: "ఉసిరి చెట్టు", ml: "നെല്ലി", en: "Amla / Indian Gooseberry Tree" }, // 1 Bharani
  { kn: "ಅತ್ತಿ ಮರ", hi: "गूलर वृक्ष", mr: "उंबर / औदुंबर वृक्ष", ta: "அத்தி மரம்", te: "మేడి చెట్టు", ml: "അത്തി", en: "Atti / Cluster Fig Tree" }, // 2 Krittika
  { kn: "ನೇರಳೆ ಮರ", hi: "जामुन वृक्ष", mr: "जांभूळ वृक्ष", ta: "நாவல் மரம்", te: "నేరేడు చెట్టు", ml: "ഞാവൽ", en: "Jamun / Rose Apple Tree" }, // 3 Rohini
  { kn: "ಕಗ್ಗಲಿ ಮರ", hi: "खैर वृक्ष", mr: "खैर वृक्ष", ta: "கருங்காலி மரம்", te: "చండ్ర చెట్టు", ml: "കരിങ്ങാലി", en: "Khadira / Cutch Tree" }, // 4 Mrigashira
  { kn: "ಕರಿಮತ್ತಿ ಮರ", hi: "शीशम / कृष्णागरु वृक्ष", mr: "शिसव वृक्ष", ta: "செங்கருங்காலி மரம்", te: "ఇరుగుడు చెట్టు", ml: "കരിമരം", en: "Krishnagaru / Blackwood Tree" }, // 5 Ardra
  { kn: "ಬಿದಿರು", hi: "बांस वृक्ष", mr: "बांबू वृक्ष", ta: "மூங்கில் மரம்", te: "వెదురు చెట్టు", ml: "മുള", en: "Bamboo (Vamsha)" }, // 6 Punarvasu
  { kn: "ಅಶ್ವತ್ಥ ಮರ (ಅರಳಿ)", hi: "पीपल वृक्ष", mr: "पिंपळ वृक्ष", ta: "அரச மரம்", te: "రావి చెట్టు", ml: "അരയാൽ", en: "Ashwattha / Sacred Peepal Tree" }, // 7 Pushya
  { kn: "ನಾಗಸಂಪಿಗೆ ಮರ", hi: "नागकेसर वृक्ष", mr: "नागचाफा वृक्ष", ta: "நாகலிங்க மரம்", te: "నాగకేసరి చెట్టు", ml: "നാഗപ്പൂമരം", en: "Nagakesara / Mesua Tree" }, // 8 Ashlesha
  { kn: "ಆಲದ ಮರ", hi: "वट वृक्ष", mr: "वड वृक्ष", ta: "ஆல மரம்", te: "మర్రి చెట్టు", ml: "പേരാൽ", en: "Vata / Sacred Banyan Tree" }, // 9 Magha
  { kn: "ಮುತ್ತುಗದ ಮರ", hi: "पलाश वृक्ष", mr: "पळस वृक्ष", ta: "புரசு மரம்", te: "మోదుగ చెట్టు", ml: "പ്ലാശ്", en: "Palasha / Flame of the Forest" }, // 10 Purva Phalguni
  { kn: "ಇತ್ತಿ / ಗೋಣಿ ಮರ", hi: "पाकड़ वृक्ष", mr: "पिंपरी वृक्ष", ta: "இத்தி மரம்", te: "జువ్వి చెట్టు", ml: "ഇത്തി", en: "Plaksha / White Fig Tree" }, // 11 Uttara Phalguni
  { kn: "ಹೊನ್ನೆ ಮರ", hi: "रीठा / चमेली वृक्ष", mr: "निरगुडी / जुई वृक्ष", ta: "வேங்கை மரம்", te: "కుంకుడు చెట్టు", ml: "അമ്പഴം", en: "Honne / Arista Tree" }, // 12 Hasta
  { kn: "ಬಿಲ್ವ ಮರ", hi: "बेल वृक्ष", mr: "बेल वृक्ष", ta: "வில்வ மரம்", te: "మారేడు చెట్టు", ml: "കൂവളം", en: "Bilva / Sacred Bael Tree" }, // 13 Chitra
  { kn: "ಮದ್ದಾಳೆ / ಅರ್ಜುನ ಮರ", hi: "अर्जुन वृक्ष", mr: "अर्जुन सादडा वृक्ष", ta: "மருத மரம்", te: "మద్ది చెట్టు", ml: "നീർമരുത്", en: "Arjuna Terminalia Tree" }, // 14 Swati
  { kn: "ವಿಲಗ / ಹಲಸು ಮರ", hi: "विकंकत / नागकेसर वृक्ष", mr: "फणस / विकंकत वृक्ष", ta: "விளா மரம்", te: "వెలగ చెట్టు", ml: "വയ്യങ്കത", en: "Vikankata / Wood-Apple Tree" }, // 15 Vishakha
  { kn: "ಬಕುಳ / ರಂಜಲ ಮರ", hi: "मौलश्री / बकुल वृक्ष", mr: "बकुळ वृक्ष", ta: "மகிழம் மரம்", te: "పొగడ చెట్టు", ml: "ഇലഞ്ഞി", en: "Bakula / Bullet-Wood Tree" }, // 16 Anuradha
  { kn: "ಹಾಲೆ / ಸಪ್ತಪರ್ಣಿ ಮರ", hi: "चीड़ / सरल वृक्ष", mr: "सातवीण / सरल वृक्ष", ta: "பிராய் மரம்", te: "దేవదారు / రెల చెట్టు", ml: "വെട്ടി", en: "Sarala / Chir Pine Tree" }, // 17 Jyeshtha
  { kn: "ಧೂಪದ ಮರ (ಸಾಲ ವೃಕ್ಷ)", hi: "साल / धूप वृक्ष", mr: "साल / राळ वृक्ष", ta: "மரா / சால மரம்", te: "సాల వృక్షం (గుగ్గిలం)", ml: "വെള്ളക്കുന്തിരിക്കം / സാല വൃക്ഷം", en: "Sala / White Dammar Tree (Raala)" }, // 18 Moola
  { kn: "ವಂಜುಳ / ಅಶೋಕ ಮರ", hi: "अशोक / वेतस वृक्ष", mr: "अशोक वृक्ष", ta: "வஞ்சி / அசோக மரம்", te: "అశోక వృక్షం", ml: "ആറ്റുവഞ്ചി", en: "Vanjula / Ashoka Tree" }, // 19 Purvashadha
  { kn: "ಹಲಸಿನ ಮರ", hi: "कटहल / पनस वृक्ष", mr: "फणस वृक्ष", ta: "பலா மரம்", te: "పనస చెట్టు", ml: "പ്ലാവ്", en: "Panasa / Sacred Jackfruit Tree" }, // 20 Uttarashadha
  { kn: "ಎಕ್ಕೆ ಗಿಡ / ಮರ", hi: "आक / मदार वृक्ष", mr: "रुई वृक्ष", ta: "எருக்கு செடி", te: "జిల్లేడు చెట్టు", ml: "എരുക്ക്", en: "Arka / Giant Milkweed" }, // 21 Shravana
  { kn: "ಬನ್ನಿ ಮರ (ಶಮಿ)", hi: "शमी वृक्ष", mr: "शमी वृक्ष", ta: "வன்னி மரம்", te: "జమ్మి చెట్టు", ml: "വന്നി", en: "Shami / Prosopis Tree" }, // 22 Dhanishta
  { kn: "ಕದಂಬ ಮರ", hi: "कदम्ब वृक्ष", mr: "कदंब वृक्ष", ta: "கடம்பு மரம்", te: "కదంబం", ml: "കടമ്പ്", en: "Kadamba / Burflower Tree" }, // 23 Shatabhisha
  { kn: "ಮಾವಿನ ಮರ", hi: "आम्र वृक्ष", mr: "आंबा वृक्ष", ta: "மா மரம்", te: "మామిడి చెట్టు", ml: "മാവ്", en: "Amra / Sacred Mango Tree" }, // 24 Purva Bhadrapada
  { kn: "ಬೇವು ಮರ", hi: "नीम वृक्ष", mr: "कडुनिंब वृक्ष", ta: "வேப்ப மரம்", te: "వేప చెట్టు", ml: "ആര്യവേപ്പ്", en: "Nimba / Sacred Neem Tree" }, // 25 Uttara Bhadrapada
  { kn: "ಇಪ್ಪೆ ಮರ", hi: "महुआ वृक्ष", mr: "मोह वृक्ष", ta: "இலுப்பை மரம்", te: "ఇప్ప చెట్టు", ml: "ഇരിപ്പ", en: "Madhuka / Mahua Tree" }, // 26 Revati
];

export function getVerifiedNakshatraTree(nakshatraIdx: number, lang: SevenLang): string {
  const safeIdx = ((Math.floor(nakshatraIdx) % 27) + 27) % 27;
  const row = NAKSHATRA_SACRED_TREES_27_7L[safeIdx]!;
  const val = row[lang] || row.en;
  if (lang === "en") return val;
  return val.replace(/\s*\([A-Za-z][^)]*\)/g, "").trim();
}

/** Complete Navagraha Beeja Mantra Table across all 7 languages (verified zero dropped syllables). */
export const NAVAGRAHA_BEEJA_MANTRAS_7L: Record<string, Record<SevenLang, string>> = {
  Sun: {
    kn: "ಓಂ ಹ್ರಾಂ ಹ್ರೀಂ ಹ್ರೌಂ ಸಃ ಸೂರ್ಯಾಯ ನಮಃ",
    hi: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः",
    mr: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः",
    te: "ఓం హ్రాం హ్రీం హ్రౌం సః సూర్యాయ నమః",
    ta: "ஓம் ஹ்ராம் ஹ்ரீம் ஹ்ரௌம் ச: சூர்யாய நம:",
    ml: "ഓം ഹ്രാം ഹ്രീം ഹ്രൗം സഃ സൂര്യായ നമഃ",
    en: "Om Hram Hreem Hraum Sah Suryaya Namah",
  },
  Moon: {
    kn: "ಓಂ ಶ್ರಾಂ ಶ್ರೀಂ ಶ್ರೌಂ ಸಃ ಚಂದ್ರಮಸೇ ನಮಃ",
    hi: "ॐ श्रां श्रीं श्रौं सः चंद्रमसे नमः",
    mr: "ॐ श्रां श्रीं श्रौं सः चंद्रमसे नमः",
    te: "ఓం శ్రాం శ్రీం శ్రౌం సః చంద్రమసే నమః",
    ta: "ஓம் ச்ராம் ச்ரீம் ச்ரௌம் ச: சந்திரமசே நம:",
    ml: "ഓം ശ്രാം ശ്രീം ശ്രൗം സഃ ചന്ദ്രമസേ നമഃ",
    en: "Om Shram Shreem Shraum Sah Chandramase Namah",
  },
  Mars: {
    kn: "ಓಂ ಕ್ರಾಂ ಕ್ರೀಂ ಕ್ರೌಂ ಸಃ ಭೌಮಾಯ ನಮಃ",
    hi: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः",
    mr: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः",
    te: "ఓం క్రాం క్రీం క్రౌం సః భౌమాయ నమః",
    ta: "ஓம் க்ராம் க்ரீம் க்ரௌம் ச: பௌமாய நம:",
    ml: "ഓം ക്രാം ക്രീം ക്രൗം സഃ ഭൗമായ നമഃ",
    en: "Om Kram Kreem Kraum Sah Bhaumaya Namah",
  },
  Mercury: {
    kn: "ಓಂ ಬ್ರಾಂ ಬ್ರೀಂ ಬ್ರೌಂ ಸಃ ಬುಧಾಯ ನಮಃ",
    hi: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः",
    mr: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः",
    te: "ఓం బ్రాం బ్రీం బ్రౌం సః బుధాయ నమః",
    ta: "ஓம் ப்ராம் ப்ரீம் ப்ரௌம் ச: புதாய நம:",
    ml: "ഓം ബ്രാം ബ്രീം ബ്രൗം സഃ ബുധായ നമഃ",
    en: "Om Bram Breem Braum Sah Budhaya Namah",
  },
  Jupiter: {
    kn: "ಓಂ ಗ್ರಾಂ ಗ್ರೀಂ ಗ್ರೌಂ ಸಃ ಗುರವೇ ನಮಃ",
    hi: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः",
    mr: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः",
    te: "ఓం గ్రాం గ్రీం గ్రౌం సః గురవే నమః",
    ta: "ஓம் க்ராம் க்ரீம் க்ரௌம் ச: குரவே நம:",
    ml: "ഓം ഗ്രാം ഗ്രീം ഗ്രൗം സഃ ഗുരവേ നമഃ",
    en: "Om Gram Greem Graum Sah Gurave Namah",
  },
  Venus: {
    kn: "ಓಂ ದ್ರಾಂ ದ್ರೀಂ ದ್ರೌಂ ಸಃ ಶುಕ್ರಾಯ ನಮಃ",
    hi: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः",
    mr: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः",
    te: "ఓం ద్రాం ద్రీం ద్రౌం సః శుక్రాయ నమః",
    ta: "ஓம் த்ராம் த்ரீம் த்ரௌம் ச: சுக்ராய நம:",
    ml: "ഓം ദ്രാം ദ്രീം ദ്രൗം സഃ ശുക്രായ നമഃ",
    en: "Om Dram Dreem Draum Sah Shukraya Namah",
  },
  Saturn: {
    kn: "ಓಂ ಪ್ರಾಂ ಪ್ರೀಂ ಪ್ರೌಂ ಸಃ ಶನೈಶ್ಚರಾಯ ನಮಃ",
    hi: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः",
    mr: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः",
    te: "ఓం ప్రాం ప్రీం ప్రౌం సః శనైశ్చరాయ నమః",
    ta: "ஓம் ப்ராம் ப்ரீம் ப்ரௌம் ச: சனைச்சராய நம:",
    ml: "ഓം പ്രാം പ്രീം പ്രൗം സഃ ശനൈശ്ചരായ നമഃ",
    en: "Om Pram Preem Praum Sah Shanaischaraya Namah",
  },
  Rahu: {
    kn: "ಓಂ ಭ್ರಾಂ ಭ್ರೀಂ ಭ್ರೌಂ ಸಃ ರಾಹವೇ ನಮಃ",
    hi: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः",
    mr: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः",
    te: "ఓం భ్రాం భ్రీం భ్రౌం సః రాహవే నమః",
    ta: "ஓம் ப்ராம் ப்ரீம் ப்ரௌம் ச: ராகவே நம:",
    ml: "ഓം ഭ്രാം ഭ്രീം ഭ്രൗം സഃ രാഹവേ നമഃ",
    en: "Om Bhram Bhreem Bhraum Sah Rahave Namah",
  },
  Ketu: {
    kn: "ಓಂ ಸ್ರಾಂ ಸ್ರೀಂ ಸ್ರೌಂ ಸಃ ಕೇತವೇ ನಮಃ",
    hi: "ॐ स्रां स्रीं स्रौं सः केतवे नमः",
    mr: "ॐ स्रां स्रीं स्रौं सः केतवे नमः",
    te: "ఓం స్రాం స్రీం స్రౌం సః కేతవే నమః",
    ta: "ஓம் ஸ்ராம் ஸ்ரீம் ஸ்ரௌம் ச: கேதவே நம:",
    ml: "ഓം സ്രാം സ്രീം സ്രൗം സഃ കേതവേ നമഃ",
    en: "Om Sram Sreem Sraum Sah Ketave Namah",
  },
};

/** Hard-banned alarmist & fear-mongering phrases across all 7 languages. */
export const BANNED_FEAR_TERMS_RX =
  /(ಬಂಧನ\s*ಭೀತಿ|ಬಂಧನ\s*ಯೋಗ|ಜೈಲು|ಕಾರಾಗೃಹ|ಅಪಘಾತ\s*ಮರಣ|ಮರಣ\s*ಭೀತಿ|ಘೋರ\s*ಶಾಪ|ಸರ್ವನಾಶ|ಗಂಡಾಂತರ\s*ಮರಣ|ನ್ಯಾಯಾಲಯ,\s*ಆರೋಪ|ಕಾನೂನು\s*ನಿರ್ಬಂಧಗಳ\s*ಭೀತಿ|बंधन\s*भय|कारावास|अकाल\s*मृत्यु|मृत्यु\s*भय|महा\s*शाप|सर्वनाश|स्थानबद्धतेची\s*जोखीम|अपघात\s*भीती|నిర్బంధ\s*ప్రమాదం|మరణ\s*భయం|సంపూర్ణ\s*నాశనం|சிறை\/கட்டுப்பாடு\s*அபாயம்|சிறை\s*பயம்|மரண\s*பயம்|பேரழிவு|ജയിൽ\s*ഭയം|മരണ\s*ഭയം|സർവ്വനാശം|confinement\s*peril|imprisonment\s*fear|arrest\s*fear|judicial\s*detention|loss\s*of\s*liberty|fatal\s*accident|sudden\s*death|cursed\s*destiny|total\s*ruin|guaranteed\s*disaster)/gi;

export function countFearMongeringTerms(text: string): string[] {
  const matches = String(text || "").match(BANNED_FEAR_TERMS_RX);
  return matches ? [...new Set(matches.map((m) => m.trim()))] : [];
}

const FEAR_REPLACEMENTS_7L: Record<SevenLang, { cautionYear: string; scrutiny: string; healthCare: string; balance: string }> = {
  kn: {
    cautionYear: "ಭದ್ರ ಬುನಾದಿ ಹಾಗೂ ಬುದ್ಧಿವಂತ ಎಚ್ಚರಿಕೆಯ ವರ್ಷ",
    scrutiny: "ದಾಖಲೆ ಪರಿಶೀಲನೆ ಹಾಗೂ ಎಚ್ಚರಿಕೆಯ ಒಪ್ಪಂದಗಳ ಅಗತ್ಯ",
    healthCare: "ಆರೋಗ್ಯ, ನಿದ್ರೆ ಮತ್ತು ವಿಶ್ರಾಂತಿಯ ಬಗ್ಗೆ ಜಾಣ್ಮೆಯ ಕಾಳಜಿ",
    balance: "ಶಿಸ್ತಿನ ಪರಿಹಾರ ಹಾಗೂ ಧನಾತ್ಮಕ ಮನಃಸ್ಥಿತಿ",
  },
  hi: {
    cautionYear: "सुदृढ़ नींव एवं विवेकपूर्ण सतर्कता का वर्ष",
    scrutiny: "कागज़ी दस्तावेज़ों की स्पष्ट जांच एवं सजग समझौतों की आवश्यकता",
    healthCare: "स्वास्थ्य, विश्राम एवं संतुलित दिनचर्या पर विशेष ध्यान",
    balance: "सरल अनुशासन एवं शांत सकारात्मक दृष्टिकोण",
  },
  mr: {
    cautionYear: "मजबूत पायाभरणी व सुज्ञ दक्षतेचे वर्ष",
    scrutiny: "कागदपत्रांची अचूक पडताळणी व विचारपूर्वक करार",
    healthCare: "आरोग्य, शांत झोप आणि नियमित विश्रांतीची काळजी",
    balance: "शिस्तबद्ध दिनचर्या व शांत सकारात्मक दृष्टिकोन",
  },
  te: {
    cautionYear: "దృఢమైన పునాది మరియు వివేకవంతమైన జాగ్రత్తల సంవత్సరం",
    scrutiny: "పత్రాల స్పష్టమైన పరిశీలన మరియు జాగ్రత్తగా ఒప్పందాలు",
    healthCare: "ఆరోగ్యం మరియు నిద్రపై శ్రద్ధ వహించే సమయం",
    balance: "శాంతమైన ఆధ్యాత్మిక క్రమశిక్షణ మరియు స్థిరత్వం",
  },
  ta: {
    cautionYear: "உறுதியான அடித்தளம் மற்றும் விவேகமான கவன ஆண்டு",
    scrutiny: "ஆவணங்களின் தெளிவான சரிபார்ப்பு மற்றும் நிதான ஒப்பந்தங்கள்",
    healthCare: "உடல்நலம் மற்றும் ஓய்வில் கூடுதல் அக்கறை",
    balance: "அமைதியான ஒழுக்கம் மற்றும் நேர்மறை மனநிலை",
  },
  ml: {
    cautionYear: "ശക്തമായ അടിത്തറയും വിവേകപൂർണ്ണമായ ജാഗ്രതയും ഉള്ള വർഷം",
    scrutiny: "രേഖകളുടെ കൃത്യമായ പരിശോധനയും കരുതലുള്ള തീരുമാനങ്ങളും",
    healthCare: "ആരോഗ്യത്തിലും വിശ്രമത്തിലും കരുതലുള്ള ശ്രദ്ധ",
    balance: "ശാന്തമായ ദിനചര്യയും ആത്മവിശ്വാസവും",
  },
  en: {
    cautionYear: "Foundation Building & Smart Caution Year",
    scrutiny: "careful paperwork verification & thoughtful contracts",
    healthCare: "conscious attention to sleep, vitality, and calm health",
    balance: "grounded discipline and constructive balance",
  },
};

export function sanitizeFearMongeringText(text: string, lang: SevenLang): string {
  const rep = pick7(FEAR_REPLACEMENTS_7L, lang);
  let out = String(text || "");
  out = out
    .replace(
      /(?:ಕಾನೂನು\s*ಪರಿಶೀಲನೆ,\s*ಬಂಧನ\s*ಭೀತಿ\s*ಹಾಗೂ\s*ಅತ್ಯುನ್ನತ\s*ಜಾಗರೂಕತೆಯ\s*ಪರೀಕ್ಷಾ\s*ವರ್ಷ|विधिक\s*समीक्षा,\s*बंधन\s*भय\s*एवं\s*सर्वोच्च\s*संयम\s*व\s*अनुशासन\s*का\s*वर्ष|कायदेशीर\s*बंधने,\s*स्थानबद्धतेची\s*जोखीम\s*व\s*अत्यंत\s*संयमाचे\s*परीक्षा\s*वर्ष|న్యాయపరమైన\s*పరిశీలన,\s*నిర్బంధ\s*ప్రమాదం\s*&\s*అత్యున్నత\s*అప్రమత్తత\s*సంవత్సరం|சட்ட\s*சோதனைகள்,\s*சிறை\/கட்டுப்பாடு\s*அபாயம்\s*&\s*உச்சக்கட்ட\s*விழிப்புணர்வு\s*ஆண்டு|Judicial\s*Scrutiny,\s*Confinement\s*Peril\s*&\s*Paramount\s*Restraint\s*Year)/gi,
      rep.cautionYear
    )
    .replace(
      /(?:ನ್ಯಾಯಾಲಯ,\s*ಆರೋಪ\s*ಅಥವಾ\s*ಕಾನೂನು\s*ನಿರ್ಬಂಧಗಳ\s*ಭೀತಿ|ಬಂಧನ\s*ಭೀತಿ|ಬಂಧನ\s*ಯೋಗ|ಜೈಲು|ಕಾರಾಗೃಹ|बंधन\s*भय|कारावास|स्थानबद्धतेची\s*जोखीम|నిర్బంధ\s*ప్రమాదం|சிறை\/கட்டுப்பாடு\s*அபாயம்|சிறை\s*பயம்|ജയിൽ\s*ഭയം|confinement\s*peril|imprisonment\s*fear|arrest\s*fear|judicial\s*detention|loss\s*of\s*liberty)/gi,
      rep.scrutiny
    )
    .replace(
      /(?:ಆರೋಗ್ಯ\s*ಗಂಡಾಂತರ,\s*ಅಪಘಾತ\s*ಎಚ್ಚರಿಕೆ|ಅಪಘಾತ\s*ಮರಣ|ಮರಣ\s*ಭೀತಿ|अकाल\s*मृत्यु|मृत्यु\s*भय|दुर्घटना\s*भय|अपघात\s*भीती|మరణ\s*భయం|மரண\s*பயம்|മരണ\s*ഭയം|Health\s*Crisis,\s*Physical\s*Vulnerability|fatal\s*accident|sudden\s*death)/gi,
      rep.healthCare
    )
    .replace(
      /(?:ಘೋರ\s*ಶಾಪ|ಸರ್ವನಾಶ|ಶಾಪಗ್ರಸ್ತ|महा\s*शाप|सर्वनाश|సంపూర్ణ\s*నాశనం|பேரழிவு|സർവ്വനാശം|cursed\s*destiny|total\s*ruin|guaranteed\s*disaster)/gi,
      rep.balance
    );
  return out.replace(/\s{2,}/g, " ").trim();
}

/**
 * Heals any LLM/font-dropped Indic syllables in Vedic Navagraha Beeja Mantras
 * (for example, ensuring Kannada Ketu Mantra never loses "ಸ್ರೀಂ" or Conjunct "್ರ" in "ಸ್ರೌಂ").
 */
export function enforceCanonicalGrahaMantras(text: string, lang: SevenLang): string {
  let out = String(text || "");
  if (!out) return out;
  if (lang === "kn") {
    out = out
      .replace(/ಓಂ\s*ಸ್ರಾ[ಂ\s]+(?:ಸ್ರೀಂ\s+)?ಸ್ರ?ೌಂ\s*ಸಃ\s*ಕೇತವೇ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu!.kn)
      .replace(/ಓಂ\s*ಹ್ರಾ[ಂ\s]+(?:ಹ್ರೀಂ\s+)?ಹ್ರ?ೌಂ\s*ಸಃ\s*ಸೂರ್ಯಾಯ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Sun!.kn)
      .replace(/ಓಂ\s*ಶ್ರಾ[ಂ\s]+(?:ಶ್ರೀಂ\s+)?ಶ್ರ?ೌಂ\s*ಸಃ\s*ಚಂದ್ರಮಸೇ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Moon!.kn)
      .replace(/ಓಂ\s*ಕ್ರಾ[ಂ\s]+(?:ಕ್ರೀಂ\s+)?ಕ್ರ?ೌಂ\s*ಸಃ\s*ಭೌಮಾಯ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Mars!.kn)
      .replace(/ಓಂ\s*ಬ್ರಾ[ಂ\s]+(?:ಬ್ರೀಂ\s+)?ಬ್ರ?ೌಂ\s*ಸಃ\s*ಬುಧಾಯ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Mercury!.kn)
      .replace(/ಓಂ\s*ಗ್ರಾ[ಂ\s]+(?:ಗ್ರೀಂ\s+)?ಗ್ರ?ೌಂ\s*ಸಃ\s*ಗುರವೇ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Jupiter!.kn)
      .replace(/ಓಂ\s*ದ್ರಾ[ಂ\s]+(?:ದ್ರೀಂ\s+)?ದ್ರ?ೌಂ\s*ಸಃ\s*ಶುಕ್ರಾಯ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Venus!.kn)
      .replace(/ಓಂ\s*ಪ್ರಾ[ಂ\s]+(?:ಪ್ರೀಂ\s+)?ಪ್ರ?ೌಂ\s*ಸಃ\s*ಶನೈಶ್ಚರಾಯ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Saturn!.kn)
      .replace(/ಓಂ\s*ಭ್ರಾ[ಂ\s]+(?:ಭ್ರೀಂ\s+)?ಭ್ರ?ೌಂ\s*ಸಃ\s*ರಾಹವೇ\s*ನಮಃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Rahu!.kn);
  } else if (lang === "hi" || lang === "mr") {
    out = out.replace(/ॐ\s*स्रा[ं\s]+(?:स्रीं\s+)?स्र?ौं\s*सः\s*केतवे\s*नमः/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu!.hi);
  } else if (lang === "te") {
    out = out.replace(/ఓం\s*స్రా[ం\s]+(?:స్రీం\s+)?స్ర?ౌం\s*సః\s*కేతవే\s*నమః/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu!.te);
  } else if (lang === "ta") {
    out = out.replace(/ஓம்\s*ஸ்ரா[ம்\s]+(?:ஸ்ரீம்\s+)?ஸ்ர?ௌம்\s*ச:\s*கேதவே\s*நம:?/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu!.ta);
  } else if (lang === "ml") {
    out = out.replace(/ഓം\s*സ്രാ[ം\s]+(?:സ്രീം\s+)?സ്ര?ൗം\s*സഃ\s*കേതവേ\s*നമഃ/g, NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu!.ml);
  }
  return out;
}
