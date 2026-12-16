/**
 * ============================================================================
 * BAGGONA PANCHANGA — 512-STORY COMBINATORIAL LIVING PARABLE ENGINE (7L)
 * ============================================================================
 * Composes up to 8 Protagonists × 8 Situations × 8 Outcomes = 512 genuinely
 * distinct everyday Indian life stories across all 7 native scripts so even
 * 4+ consecutive 18-chapter books never repeat an example parable.
 */

import { GRAHA_7L, pick7, type SevenLang } from "../../services/sampoornaMaster25Locale7L";

const PROTAGONISTS_8: Array<Record<SevenLang, string>> = [
  {
    en: "A calm coastal ferryman",
    kn: "ಶಾಂತ ನದಿಯ ಅಂಬಿಗನೊಬ್ಬ",
    hi: "तट का एक शांत नाविक",
    mr: "किनाऱ्यावरील शांत नावाडी",
    te: "ప్రశాంతమైన పడవ నడిపేవాడు",
    ta: "அமைதியான படகோட்டி ஒருவர்",
    ml: "ശാന്തനായ ഒരു കടത്തുകാരൻ",
  },
  {
    en: "An early-morning temple lampmaker",
    kn: "ಬೆಳಗಿನ ದೀಪ ತಯಾರಕನೊಬ್ಬ",
    hi: "भोर का एक दीप-शिल्पी",
    mr: "पहाटेचा एक दीपकारागीर",
    te: "దీపాలను చెక్కే శిల్పి ఒకడు",
    ta: "அதிகாலை விளக்குச் சிற்பி",
    ml: "പുലർച്ചെയുള്ള വിളക്കുശിൽപി",
  },
  {
    en: "A master village handloom weaver",
    kn: "ಅನುಭವಿ ಕೈಮಗ್ಗದ ನೇಕಾರನೊಬ್ಬ",
    hi: "गाँव का एक कुशल बुनकर",
    mr: "गावातील कुशल हातमाग विणकर",
    te: "నైపుణ్యం గల నేతగాడు",
    ta: "திறமைமிகு கைத்தறி நெசவாளி",
    ml: "വിദഗ്ധനായ കൈത്തറി നെയ്ത്തുകാരൻ",
  },
  {
    en: "A patient hillside orchard keeper",
    kn: "ತಾಳ್ಮೆಯ ತೋಟಗಾರನೊಬ್ಬ",
    hi: "पहाड़ी बाग़ का एक धैर्यवान माली",
    mr: "डोंगराळ बागेचा संयमी माळी",
    te: "ఓపిక గల కొండ తోటమాలి",
    ta: "பொறுமையான மலைத் தோட்டக்காரர்",
    ml: "ക്ഷമയുള്ള മലയോര തോട്ടക്കാരൻ",
  },
  {
    en: "A soft-spoken bazaar spice merchant",
    kn: "ಮೃದು ಮಾತಿನ ವ್ಯಾಪಾರಿಯೊಬ್ಬ",
    hi: "मृदुभाषी मसाला व्यापारी",
    mr: "मृदू स्वभावाचा मसाला व्यापारी",
    te: "మృదువుగా మాట్లాడే వ్యాపారి",
    ta: "மென்மையாய் பேசும் வணிகர்",
    ml: "സൗമ്യമായി സംസാരിക്കുന്ന വ്യാപാരി",
  },
  {
    en: "A young observatory stargazer",
    kn: "ನಕ್ಷತ್ರ ವೀಕ್ಷಕ ವಿದ್ಯಾರ್ಥಿಯೊಬ್ಬ",
    hi: "वेधशाला का एक युवा विद्यार्थी",
    mr: "वेधशाळेचा एक तरुण अभ्यासक",
    te: "నక్షత్రాలను గమనించే యువకుడు",
    ta: "வானியல் பயிலும் இளைஞன்",
    ml: "നക്ഷത്രനിരീക്ഷകനായ യുവാവ്",
  },
  {
    en: "A devoted classical veena tuner",
    kn: "ವೀಣೆ ಶ್ರುತಿ ಮಾಡುವ ಕಲಾವಿದನೊಬ್ಬ",
    hi: "शास्त्रीय वीणा साधक",
    mr: "अभिजात वीणावादक कारागीर",
    te: "వీణ శ్రుతి చేసే విద్వాంసుడు",
    ta: "பாரம்பரிய வீணைக் கலைஞர்",
    ml: "ശാസ്ത്രീയ വീണാ കലാകാരൻ",
  },
  {
    en: "An honest stone bridge mason",
    kn: "ನಿಷ್ಠಾವಂತ ಸೇತುವೆ ಶಿಲ್ಪಿಯೊಬ್ಬ",
    hi: "ईमानदार पुल शिल्पकार",
    mr: "प्रामाणिक पूल बांधणारा शिल्पी",
    te: "నిజాయితీ గల వంతెన శిల్పి",
    ta: "நேர்மையான பாலம் கட்டும் சிற்பி",
    ml: "സത്യസന്ധനായ പാലം ശിൽപി",
  },
];

const SITUATIONS_8: Array<Record<SevenLang, string>> = [
  {
    en: "inspected every hidden timber joint quietly before monsoon winds hit,",
    kn: "ಬಿರುಗಾಳಿ ಬೀಸುವ ಮುನ್ನವೇ ಪ್ರತಿಯೊಂದು ಜೋಡಣೆಯನ್ನು ಮೌನವಾಗಿ ಪರೀಕ್ಷಿಸಿ,",
    hi: "आँधी आने से पहले ही हर छिपे जोड़ को चुपचाप जाँच कर",
    mr: "वादळापूर्वीच प्रत्येक छुपा सांधा शांतपणे तपासून",
    te: "తుఫాను రాకముందే ప్రతి అతుకును నిశ్శబ్దంగా సరిచూసి",
    ta: "புயல் வீசும் முன்பே ஒவ்வொரு இணைப்பையும் அமைதியாகச் சோதித்து",
    ml: "കൊടുങ്കാറ്റ് വരുംമുൻപ് ഓരോ കെട്ടും നിശബ്ദമായി പരിശോധിച്ച്",
  },
  {
    en: "saved every trickle of summer rainwater in terraced stone basins,",
    kn: "ಬೇಸಿಗೆಯ ಪ್ರತಿ ಹನಿ ಮಳೆನೀರನ್ನು ಹಂತ ಹಂತದ ಕಲ್ಲಿನ ತೊಟ್ಟಿಯಲ್ಲಿ ಉಳಿಸಿ,",
    hi: "गर्मियों की हर नन्हीं बूँद को सीढ़ीदार कुंडों में सँजो कर",
    mr: "पाण्याचा प्रत्येक थेंब पायऱ्यांच्या टाक्यांत जपून",
    te: "ప్రతి నీటి బొట్టును మెట్లు కట్టిన కుంటల్లో జాగ్రత్తగా నిల్వ చేసి",
    ta: "மழைத்துளி ஒன்றையும் சிந்தாமல் படிக்கட்டுக் குளங்களில் சேமித்து",
    ml: "മഴയുടെ ഓരോ തുള്ളിയും തട്ടുകളായുള്ള കുളങ്ങളിൽ സംഭരിച്ച്",
  },
  {
    en: "refused hurried applause during rocky twilight trails without signposts,",
    kn: "ಮಂಜಿನ ಕಲ್ಲು ದಾರಿಯಲ್ಲಿ ಆತುರದ ಹೊಗಳಿಕೆಯನ್ನು ನಿರಾಕರಿಸಿ ಸರಿಯಾದ ದಾರಿ ಹುಡುಕಿ,",
    hi: "धुंधले पहाड़ी मोड़ों पर झूठी वाहवाही छोड़ शांत चाल चल कर",
    mr: "धुक्याच्या वाटेवर खोट्या घाईला न भुलता शांतपणे वाट काढून",
    te: "మంచు కప్పిన దారుల్లో ఆడంబరాన్ని వదిలి ఓర్పుతో దారి వెతికి",
    ta: "பனி படர்ந்த மலைப்பாதையில் அவசரத்தைப் புறக்கணித்து அமைதியாய் நடந்து",
    ml: "മഞ്ഞുമൂടിയ വഴികളിൽ തിടുക്കവും പ്രശംസയും ഒഴിവാക്കി മുന്നോട്ട് നീങ്ങി",
  },
  {
    en: "mended one snapped golden silk thread patiently instead of quitting,",
    kn: "ಕಿತ್ತಿಹೋದ ಒಂದು ರೇಷ್ಮೆ ದಾರಕ್ಕಾಗಿ ಕೋಪಗೊಳ್ಳದೆ ತಾಳ್ಮೆಯಿಂದ ಗಂಟು ಸೇರಿಸಿ,",
    hi: "टूटे हुए एक रेशमी धागे पर क्रोध न कर धैर्य से नई गाँठ जोड़ कर",
    mr: "तुटलेल्या एका रेशमी धाग्यावर न चिडता शांतपणे गाठ जोडून",
    te: "తెగిన ఒక్క పట్టుదారం కోసం ఆగ్రహించక ఓర్పుతో మళ్ళీ కలిపి",
    ta: "அறுந்த ஒரு பட்டு நூலுக்காகக் கோபப்படாமல் பொறுமையோடு முடிச்சிட்டு",
    ml: "പൊട്ടിയ ഒരു പട്ടുനൂലിനെ ഓർത്ത് ക്ഷോഭിക്കാതെ ക്ഷമയോടെ കൂട്ടിച്ചേർത്ത്",
  },
  {
    en: "balanced bitter neem leaf alongside forest honey in careful evening light,",
    kn: "ಸಂಜೆಯ ಬೆಳಕಿನಲ್ಲಿ ಕಹಿ ಬೇವಿನ ಜೊತೆ ಕಾಡು ಜೇನನ್ನು ಸರಿಯಾದ ತೂಕದಲ್ಲಿ ಬೆರೆಸಿ,",
    hi: "संध्या के शांत दीप में कड़वे काढ़े को मीठे शहद के संग सटीक तौल कर",
    mr: "सायंकाळी कडू औषधाची मात्रा शुद्ध मधासह अचूक जुळवून",
    te: "సాయంత్రపు వేళ చేదు మూలికను తేనెతో సరైన పాళ్ళలో సమన్వయం చేసి",
    ta: "மாலை வேளையில் கசப்பையும் தேனையும் சரியான சமநிலையில் கலந்து",
    ml: "സന്ധ്യാവെളിച്ചത്തിൽ കയ്പും തേനും കൃത്യമായ അളവിൽ യോജിപ്പിച്ച്",
  },
  {
    en: "shared quiet lantern shade softly so young neighbors never slipped on clay steps,",
    kn: "ಮಕ್ಕಳು ಜಾರದಂತೆ ಮೆಟ್ಟಿಲುಗಳ ಬಳಿ ಮೌನವಾಗಿ ದೀಪ ಹಿಡಿದು ದಾರಿ ತೋರಿ,",
    hi: "गीली सीढ़ियों पर किसी का पैर न फिसले इसलिए चुपचाप लालटेन दिखा कर",
    mr: "ओल्या पायऱ्यांवर कोणी घसरू नये म्हणून शांतपणे कंदील धरून",
    te: "చిన్నవారు జారిపడకుండా మెట్ల వద్ద నిశ్శబ్దంగా దీపం చూపించి",
    ta: "சிறுவர்கள் வழுக்காமல் படிக்கட்டுகளில் அமைதியாக ஒளி காட்டி",
    ml: "പടികളിൽ ആരും വഴുതി വീഴാതിരിക്കാൻ ശാന്തമായി വിളക്കുയർത്തി",
  },
  {
    en: "cleared morning silt bucket by bucket while proud onlookers stayed asleep,",
    kn: "ಎಲ್ಲರೂ ಮಲಗಿರುವಾಗಲೇ ಮುಂಜಾನೆ ಎದ್ದು ಬಾವಿಯ ಕೆಸರನ್ನು ಬಿಂದಿಗೆ-ಬಿಂದಿಗೆ ತೆಗೆದು,",
    hi: "जब आलोचक सो रहे थे तब भोर में बाल्टी-बाल्टी गाद बाहर निकाल कर",
    mr: "टीकाकार झोपलेले असताना पहाटे बादली-बादली गाळ उपसून",
    te: "అందరూ నిద్రిస్తున్న వేళ వేకువనే లేచి బురదను కాస్తకాస్తగా తొలగించి",
    ta: "மற்றவர் உறங்கும்போது விடியலிலேயே வாளி வாளியாகச் சேற்றை அகற்றி",
    ml: "മറ്റുള്ളവർ ഉറങ്ങുമ്പോൾ പുലർച്ചെ എഴുന്നേറ്റ് ചെളി ഓരോ ബക്കറ്റായി നീക്കി",
  },
  {
    en: "traded away showy courtyard pawns twice to protect the quiet inner crown,",
    kn: "ಹೊರಗಿನ ಆಡಂಬರ ಬಿಟ್ಟು ಒಳಗಿನ ಅಮೂಲ್ಯ ಶಾಂತಿ ರಕ್ಷಿಸಲು ಎರಡು ಹೆಜ್ಜೆ ಹಿಂದೆ ನಿಂತು,",
    hi: "बाहरी दिखावे की बाज़ी त्याग कर भीतर की सच्ची शक्ति की रक्षा कर",
    mr: "बाहेरील देखाव्याचा लोभ सोडून आतील खऱ्या सामर्थ्याचे रक्षण करून",
    te: "బయటి ఆడంబరాలను త్యజించి లోపలి అసలైన సత్యాన్ని కాపాడుకుని",
    ta: "வெளி ஆரவாரத்தை விட்டுவிட்டு உள்ளிருக்கும் மெய்வலியைக் காத்து",
    ml: "പുറമേയുള്ള പ്രകടനങ്ങൾ ഉപേക്ഷിച്ച് ഉള്ളിലെ യഥാർത്ഥ ശക്തി സംരക്ഷിച്ച്",
  },
];

const OUTCOMES_8: Array<Record<SevenLang, string>> = [
  {
    en: "and turned harsh uncertainty into steady long-term honor.",
    kn: "ಕಠಿಣ ಅನಿಶ್ಚಿತತೆಯನ್ನೇ ಶಾಶ್ವತ ಗೌರವದ ಜಯವಾಗಿ ಬದಲಾಯಿಸಿದರು.",
    hi: "और कठिन अनिश्चितता को स्थायी सम्मान और विजय में बदल दिया।",
    mr: "आणि कठीण अनिश्चिततेचे रूपांतर अखंड यशात केले.",
    te: "కఠినమైన అనిశ్చితిని శాశ్వత గౌరవంగా, విజయంగా మార్చారు.",
    ta: "மற்றும் கடுமையான சவாலை நிலையான வெற்றியாக மாற்றினார்.",
    ml: "കഠിനമായ അനിശ്ചിതത്വത്തെ ശാശ്വത വിജയമാക്കി മാറ്റി.",
  },
  {
    en: "leaving whole families grateful decades after small storms passed.",
    kn: "ಸಣ್ಣ ಬಿರುಗಾಳಿ ತಣ್ಣಗಾದ ದಶಕಗಳ ನಂತರವೂ ಇಡೀ ಕುಟುಂಬ ಕೃತಜ್ಞತೆಯಿಂದ ನೆನೆಯುವಂತಾಯಿತು.",
    hi: "जिससे तूफ़ान गुज़र जाने के दशकों बाद भी पूरा परिवार कृतज्ञ रहा।",
    mr: "त्यामुळे वादळ ओसरल्यावर अनेक वर्षे कुटुंबात कृतज्ञता राहिली.",
    te: "తుఫాను వెళ్ళిపోయిన దశాబ్దాల తర్వాత కూడా కుటుంబం ఆనందించేలా చేశారు.",
    ta: "சோதனைகள் கடந்த பல ஆண்டுகளுக்குப் பிறகும் குடும்பம் நன்றியோடு மகிழ்ந்தது.",
    ml: "കൊടുങ്കാറ്റ് കഴിഞ്ഞിട്ടും വർഷങ്ങളോളം കുടുംബം നന്ദിയോടെ ഓർക്കുന്ന ഫലം നേടി.",
  },
  {
    en: "proving silent accuracy outlives loud shortcuts every single year.",
    kn: "ಆರ್ಭಟದ ಶಾರ್ಟ್‌ಕಟ್‌ಗಿಂತ ನಿಶ್ಯಬ್ದ ನಿಖರತೆಯೇ ಪ್ರತೀ ವರ್ಷ ಗೆಲ್ಲುತ್ತದೆಂದು ತೋರಿಸಿದರು.",
    hi: "और साबित किया कि शोर-भरे शॉर्टकट से कहीं टिकाऊ मौन निष्ठा होती है।",
    mr: "आणि दाखवून दिले की गडबडीच्या शॉर्टकटपेक्षा शांत अचूकता नेहमी जिंकते.",
    te: "ఆడంబరపు అడ్డదారుల కంటే ప్రశాంతమైన నిజాయితీ ప్రతి ఏటా గెలుస్తుందని నిరూపించారు.",
    ta: "ஆரவாரக் குறுக்குவழிகளை விட அமைதியான நேர்மையே வெல்லும் என நிரூபித்தார்.",
    ml: "ബഹളങ്ങളേക്കാൾ നിശബ്ദമായ കൃത്യതയാണ് എന്നും ജയിക്കുന്നതെന്ന് തെളിയിച്ചു.",
  },
  {
    en: "sparking clear sweet spring water where barren silence stood before.",
    kn: "ಒಣಗಿದ್ದ ನೆಲದಲ್ಲಿಯೇ ಮತ್ತೆ ಸಿಹಿ ನೀರಿನ ಚಿಲುಮೆ ಚಿಮ್ಮುವಂತೆ ಮಾಡಿದರು.",
    hi: "और सूखी धरती के भीतर से मीठे जल का स्वच्छ सोता प्रवाहित कर दिया।",
    mr: "आणि कोरड्या माळरानातही गोड पाण्याचा स्वच्छ झरा पुन्हा फुलवला.",
    te: "ఎండిన చోటే మళ్ళీ తియ్యని జలధారలు ఉబికి వచ్చేలా చేశారు.",
    ta: "வறண்ட இடத்திலேயே தெளிந்த நன்னீர் ஊற்றுப் பெருகச் செய்தார்.",
    ml: "വരണ്ട മണ്ണിൽ നിന്ന് വീണ്ടും ശുദ്ധജലത്തിന്റെ ഉറവ ഒഴുക്കി.",
  },
  {
    en: "earning calm inner brightness stronger than outside noise.",
    kn: "ಹೊರಗಿನ ಗದ್ದಲಕ್ಕಿಂತ ಬಲಿಷ್ಠವಾದ ಆಂತರಿಕ ತೇಜಸ್ಸನ್ನು ಗಳಿಸಿದರು.",
    hi: "और बाहरी कोलाहल से कहीं ऊँचा शांत आंतरिक तेज अर्जित किया।",
    mr: "आणि बाहेरील गोंगाटापेक्षा प्रखर असे अंतर्मनाचे तेज मिळवले.",
    te: "బయటి గందరగోళం కంటే బలమైన అంతర్గత ప్రశాంతతను పొందారు.",
    ta: "வெளி இரைச்சலை வெல்லும் அமைதியான உள் ஒளியைப் பெற்றார்.",
    ml: "പുറത്തെ ബഹളങ്ങളെ അതിജീവിക്കുന്ന ആന്തരിക വെളിച്ചം സ്വന്തമാക്കി.",
  },
  {
    en: "turning modest daily patience into bright celebration at home.",
    kn: "ದಿನನಿತ್ಯದ ಸಣ್ಣ ತಾಳ್ಮೆಯೇ ಮನೆಯಲ್ಲಿ ಹಬ್ಬದ ಸಂಭ್ರಮವಾಗುವಂತೆ ಮಾಡಿದರು.",
    hi: "और रोज़ के शांत धैर्य को घर के मंगल उत्सव में बदल दिया।",
    mr: "आणि रोजच्या साध्या संयमाला घरातील आनंदी सोहळ्यात बदलले.",
    te: "రోజువారీ ఓర్పును ఇంట్లో శుభకరమైన పండుగ ఆనందంగా మార్చారు.",
    ta: "அன்றாடச் சிறு பொறுமையை இல்லத்தின் மகிழ்ச்சி விழாவாக மாற்றினார்.",
    ml: "ദൈനംദിന ക്ഷമയെ വീട്ടിലെ സന്തോഷത്തിന്റെ ഉത്സവമാക്കി മാറ്റി.",
  },
  {
    en: "guiding nervous travelers across mist safely before dawn broke.",
    kn: "ಸೂರ್ಯೋದಯಕ್ಕೂ ಮುನ್ನವೇ ಭಯಪಟ್ಟ ಪಯಣಿಗರನ್ನು ಕ್ಷೇಮವಾಗಿ ದಡ ಸೇರಿಸಿದರು.",
    hi: "और भोर होने से पहले ही डरे हुए यात्रियों को सुरक्षित पार पहुँचाया।",
    mr: "आणि पहाट होण्यापूर्वीच घाबरलेल्या प्रवाशांना सुखरूप पोहोचवले.",
    te: "తెల్లవారకముందే ఆందోళన చెందిన ప్రయాణికులను క్షేమంగా చేర్చారు.",
    ta: "விடியும் முன்பே தயங்கிய பயணிகளைப் பாதுகாப்பாகக் கரை சேர்த்தார்.",
    ml: "പുലർച്ചയ്ക്ക് മുൻപേ ആശങ്കപ്പെട്ട യാത്രക്കാരെ സുരക്ഷിതമായി ലക്ഷ്യത്തിലെത്തിച്ചു.",
  },
  {
    en: "awakening hidden mastery others only praised years afterward.",
    kn: "ವರ್ಷಗಳ ನಂತರ ಜಗತ್ತು ಮೆಚ್ಚುವಂತಹ ಸುಪ್ತ ಪ್ರತಿಭೆಯನ್ನು ಜಾಗೃತಗೊಳಿಸಿದರು.",
    hi: "और उस गुप्त निपुणता को जगाया जिसकी प्रशंसा वर्षो बाद सबने की।",
    mr: "आणि अशी सुप्त कुशलता जागवली जिचे कौतुक पुढे अनेक वर्षे झाले.",
    te: "తర్వాత అందరూ ప్రశంసించే అద్భుతమైన నైపుణ్యాన్ని వెలికితీశారు.",
    ta: "பல ஆண்டுகள் கழித்துப் பலரும் போற்றும் உள்ளார்ந்த திறமையை எழுப்பினார்.",
    ml: "വർഷങ്ങൾക്ക് ശേഷവും ആളുകൾ വാഴ്ത്തുന്ന ആന്തരിക മികവ് ഉണർത്തി.",
  },
];

const BRIDGES_6: Array<{
  fn: (p: { pTxt: string; sTxt: string; oTxt: string; name: string; domainTag: string; hero: string; yogi: string; peak: string; lang: SevenLang }) => string;
}> = [
  {
    fn: ({ pTxt, sTxt, oTxt, name, domainTag, hero, yogi, lang }) =>
      pick7(
        {
          en: `${pTxt} ${sTxt} ${oTxt} Through ${domainTag}, ${name} carries that exact quiet strength under ${hero} and ${yogi}.`,
          kn: `${pTxt} ${sTxt} ${oTxt} '${domainTag}' ಪಯಣದಲ್ಲಿ ${name}ರವರಲ್ಲಿ '${hero}' ಮತ್ತು '${yogi}' ಇದೇ ದೃಢ ಶಕ್ತಿಯನ್ನು ಬೆಳಗುತ್ತಿವೆ.`,
          hi: `${pTxt} ${sTxt} ${oTxt} '${domainTag}' में ${name} के साथ '${hero}' व '${yogi}' यही अटल बल जगा रहे हैं।`,
          mr: `${pTxt} ${sTxt} ${oTxt} '${domainTag}' मध्ये ${name} सोबत '${hero}' व '${yogi}' हीच ताकद देतात.`,
          te: `${pTxt} ${sTxt} ${oTxt} '${domainTag}' లో ${name}కు '${hero}', '${yogi}' ఇదే స్థిరత్వాన్ని ఇస్తున్నాయి.`,
          ta: `${pTxt} ${sTxt} ${oTxt} '${domainTag}' வழியில் ${name}-க்கு '${hero}' மற்றும் '${yogi}' இதே வலிமை தருகின்றன.`,
          ml: `${pTxt} ${sTxt} ${oTxt} '${domainTag}' വഴിയിൽ ${name}-ന് '${hero}', '${yogi}' ഇതേ ശക്തി നൽകുന്നു.`,
        },
        lang
      ),
  },
  {
    fn: ({ pTxt, sTxt, oTxt, name, domainTag, hero, lang }) =>
      pick7(
        {
          en: `Watch how real breakthroughs start small: ${pTxt} ${sTxt} ${oTxt} Trust that same patient rhythm around your ${domainTag} choices, ${name}, with ${hero} guiding you.`,
          kn: `ದೊಡ್ಡ ಗೆಲುವು ಚಿಕ್ಕ ಹೆಜ್ಜೆಯಿಂದಲೇ ಆರಂಭವಾಗುತ್ತದೆ: ${pTxt} ${sTxt} ${oTxt} ${name}, ನಿಮ್ಮ '${domainTag}' ನಿರ್ಧಾರಗಳಲ್ಲಿ '${hero}' ತೋರುವ ತಾಳ್ಮೆಯನ್ನು ನಂಬಿ ಮುನ್ನಡೆಯಿರಿ.`,
          hi: `बड़ी सफलता छोटे शांत कदमों से शुरू होती है: ${pTxt} ${sTxt} ${oTxt} ${name}, अपने '${domainTag}' निर्णयों में '${hero}' के धैर्य पर भरोसा रखें।`,
          mr: `मोठे यश शांत पावलांतून घडते: ${pTxt} ${sTxt} ${oTxt} ${name}, तुमच्या '${domainTag}' निर्णयांमध्ये '${hero}' च्या संयमावर विश्वास ठेवा.`,
          te: `గొప్ప విజయాలు చిన్న అడుగుతోనే మొదలవుతాయి: ${pTxt} ${sTxt} ${oTxt} ${name}, మీ '${domainTag}' నిర్ణయాల్లో '${hero}' ఇచ్చే సహనాన్ని నమ్మండి.`,
          ta: `பெரும் சாதனை சிறு முயற்சியில் தொடங்கும்: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' முடிவுகளில் '${hero}' அருளை நம்புங்கள்.`,
          ml: `വലിയ നേട്ടങ്ങൾ ചെറിയ ചുവടിൽ തുടങ്ങുന്നു: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' തീരുമാനങ്ങളിൽ '${hero}' നൽകുന്ന ക്ഷമയെ വിശ്വസിക്കൂ.`,
        },
        lang
      ),
  },
  {
    fn: ({ pTxt, sTxt, oTxt, name, domainTag, yogi, lang }) =>
      pick7(
        {
          en: `No dramatic noise was needed—${pTxt.toLowerCase()} ${sTxt} ${oTxt} Let this lesson steady your heart over ${domainTag} as ${yogi} clears obstacles ahead, ${name}.`,
          kn: `ಯಾವುದೇ ಆರ್ಭಟವಿಲ್ಲದೆ, ${pTxt} ${sTxt} ${oTxt} '${domainTag}' ಹಾದಿಯ ಪ್ರತಿಯೊಂದು ಸವಾಲಲ್ಲೂ '${yogi}' ಬಲದಿಂದ ನಿಮ್ಮ ಮನಸ್ಸು ನಿಶ್ಚಲವಾಗಿರಲಿ ${name}.`,
          hi: `बिना किसी शोर-शराबे के, ${pTxt} ${sTxt} ${oTxt} '${domainTag}' के हर मोड़ पर '${yogi}' बल से आपका मन शांत व विजयी रहे ${name}।`,
          mr: `कोणत्याही गोंगाटाविना, ${pTxt} ${sTxt} ${oTxt} '${domainTag}' च्या प्रत्येक टप्प्यावर '${yogi}' कृपेने मन शांत राहो ${name}.`,
          te: `ఎలాంటి హడావుడి లేకుండానే, ${pTxt} ${sTxt} ${oTxt} '${domainTag}' లో ప్రతి అడుగునా '${yogi}' మీకు విజయ మార్గం చూపుతుంది ${name}.`,
          ta: `ஆரவாரமின்றி, ${pTxt} ${sTxt} ${oTxt} '${domainTag}' பயணத்தில் '${yogi}' அருளால் உங்கள் மனம் அமைதியாய் வெல்லட்டும் ${name}.`,
          ml: `ആരവങ്ങളില്ലാതെ, ${pTxt} ${sTxt} ${oTxt} '${domainTag}' പാതയിൽ '${yogi}' ബലം നിങ്ങളുടെ മനസ്സിന് വിജയം നൽകട്ടെ ${name}.`,
        },
        lang
      ),
  },
  {
    fn: ({ pTxt, sTxt, oTxt, name, domainTag, hero, yogi, lang }) =>
      pick7(
        {
          en: `Remember how durable craft grows: ${pTxt} ${sTxt} ${oTxt} Across ${domainTag}, ${name}, combine calm listening with bold daily execution alongside ${hero} and ${yogi}.`,
          kn: `ಶಾಶ್ವತ ಯಶಸ್ಸು ಹೇಗೆ ಬೆಳೆಯುತ್ತದೆ ನೋಡಿ: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' ಕ್ಷೇತ್ರದಲ್ಲಿ '${hero}' ಮತ್ತು '${yogi}' ಬೆಂಬಲದಿಂದ ಶಾಂತ ಆಲೋಚನೆ ಹಾಗೂ ದೃಢ ಕಾರ್ಯ ಒಗ್ಗೂಡಿಸಿ.`,
          hi: `स्थायी सफलता कैसे निखरती है देखें: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' में '${hero}' व '${yogi}' के साथ शांत विचार व ठोस कर्म को जोड़ें।`,
          mr: `टिकाऊ यश कसे घडते पहा: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' मध्ये '${hero}' व '${yogi}' साथीत शांत विचार व ठोस कृती साधा.`,
          te: `శాశ్వత విజయం ఎలా నిర్మితమవుతుందో చూడండి: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' లో '${hero}', '${yogi}' తోడుతో దృఢంగా ముందుకు సాగండి.`,
          ta: `நிலைத்த வெற்றி எப்படி உருவாகும் எனப் பாருங்கள்: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' துறையில் '${hero}', '${yogi}' துணையால் உயருங்கள்.`,
          ml: `സ്ഥിരമായ വിജയം എങ്ങനെ വളരുന്നു എന്ന് കാണൂ: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' കാര്യങ്ങളിൽ '${hero}', '${yogi}' പിന്തുണയോടെ മുന്നേറൂ.`,
        },
        lang
      ),
  },
  {
    fn: ({ pTxt, sTxt, oTxt, name, domainTag, lang }) =>
      pick7(
        {
          en: `Real courage rarely shouts first—${pTxt.toLowerCase()} ${sTxt} ${oTxt} For ${name}, owning today's ${domainTag} responsibility calmly beats rushing in blind haste.`,
          kn: `ನಿಜವಾದ ಧೈರ್ಯ ಎಂದೂ ಮೊದಲು ಕೂಗಾಡುವುದಿಲ್ಲ — ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' ಜವಾಬ್ದಾರಿಯನ್ನು ಆತುರವಿಲ್ಲದೆ ನಿಭಾಯಿಸುವುದೇ ನಿಮ್ಮ ದೊಡ್ಡ ಗೆಲುವು.`,
          hi: `सच्चा साहस कभी शोर नहीं मचाता — ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' की जिम्मेदारी को बिना जल्दबाज़ी सँभालना ही आपकी असली जीत है।`,
          mr: `खरे धैर्य कधीच गोंगाट करत नाही — ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' जबाबदारी घाईशिवाय पेलणे हाच तुमचा विजय.`,
          te: `అసలైన ధైర్యం ఎప్పుడూ అరుపులతో రాదు — ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' బాధ్యతను ప్రశాంతంగా నిర్వర్తించడమే మీ విజయం.`,
          ta: `உண்மையான துணிவு ஆரவாரம் செய்யாது — ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' பொறுப்பை அமைதியாய்க் கையாள்வதே வெற்றி.`,
          ml: `യഥാർത്ഥ ധൈര്യം ഒച്ചവയ്ക്കാറില്ല — ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' ഉത്തരവാദിത്തം ശാന്തമായി നിർവ്വഹിക്കുന്നതാണ് വിജയം.`,
        },
        lang
      ),
  },
  {
    fn: ({ pTxt, sTxt, oTxt, name, domainTag, peak, lang }) =>
      pick7(
        {
          en: `Here is everyday wisdom in action: ${pTxt} ${sTxt} ${oTxt} Keep showing up consistently around ${domainTag}, ${name}, and peak rewards ripen naturally by ${peak}.`,
          kn: `ಬದುಕಿನ ನೈಜ ವಿವೇಕವೇ ಇದು: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' ವಿಷಯದಲ್ಲಿ ನಿರಂತರ ಶ್ರದ್ಧೆ ಇಡಿ — ಒಳ್ಳೆಯ ಫಲ ತಾನಾಗಿಯೇ ಅರಳುತ್ತದೆ.`,
          hi: `जीवन का वास्तविक विवेक यही है: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' में निरंतर निष्ठा बनाए रखें — श्रेष्ठ परिणाम अपने आप खिलेंगे।`,
          mr: `आयुष्याचे खरे शहाणपण हेच आहे: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' मध्ये सातत्य ठेवा — उत्तम फळ आपोआप मिळेल.`,
          te: `జీవితంలోని అసలైన వివేకం ఇదే: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' లో నిరంతర శ్రద్ధ చూపండి — శుభ ఫలితాలు తథ్యం.`,
          ta: `வாழ்வின் மெய்யான ஞானம் இதுவே: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' விஷயத்தில் தொடர் முயற்சி வையுங்கள் — நன்மை தானே மலரும்.`,
          ml: `ജീവിതത്തിലെ യഥാർത്ഥ വിവേകം ഇതാണ്: ${pTxt} ${sTxt} ${oTxt} ${name}, '${domainTag}' കാര്യങ്ങളിൽ തുടർച്ച നിലനിർത്തൂ — നന്മ തനിയെ വിടരും.`,
        },
        lang
      ),
  },
];

export function synthesizeFreshExampleReplacement7L(params: {
  lang: SevenLang;
  name: string;
  domainTag: string;
  heroPlanet?: string;
  yogiPlanet?: string;
  peakYear?: string;
  variationIdx: number;
}): string {
  const { lang, name, domainTag, variationIdx } = params;
  const safeHero = params.heroPlanet?.trim() || GRAHA_7L.Sun?.[lang] || "Sun";
  const safeYogi = params.yogiPlanet?.trim() || GRAHA_7L.Jupiter?.[lang] || "Jupiter";
  const peak = params.peakYear?.trim() || "2028";

  const idx = Math.abs(variationIdx);
  const p = PROTAGONISTS_8[idx % 8]!;
  const s = SITUATIONS_8[(Math.floor(idx / 8) + idx * 3) % 8]!;
  const o = OUTCOMES_8[(Math.floor(idx / 64) + idx * 5) % 8]!;
  const bridge = BRIDGES_6[(Math.floor(idx / 3) + idx) % BRIDGES_6.length]!;

  const built = bridge.fn({
    pTxt: pick7(p, lang),
    sTxt: pick7(s, lang),
    oTxt: pick7(o, lang),
    name,
    domainTag,
    hero: safeHero,
    yogi: safeYogi,
    peak,
    lang,
  });

  const clean = built.replace(/\s+/g, " ").trim();
  if (clean.length <= 465) return clean;
  const cut = clean.slice(0, 460);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 240 ? cut.slice(0, lastSpace) : cut).trim()}.`;
}
