/**
 * Dynamic Per-Trigger Storytelling, Rotating Author Personas, Age/Gender-Strict
 * Superhero Naming & Origin Engine, Positive-First / Honest-Negative Narrative Builder,
 * and 100% Chart-Accurate Specific Yoga & Dosha Inspector (All 7 Languages).
 */

import type { KundliOutput, PlanetName } from "../../core/AstroTypes";
import { computeKundliInsights, type YogaId } from "../../core/KundliInsightsEngine";
import type { FiveYearPredictionPayload } from "../fiveYearPrediction/fiveYearPredictionEngine";
import type { prepareSampoornaMaster25CoreSync } from "../../services/sampoornaMaster25Service";
import {
  DOSHA_NAMES_ML,
  GRAHA_7L,
  RASHI_7L,
  YOGA_LABELS_7L,
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../../services/sampoornaMaster25Locale7L";
import { getHousePlainLabel7L, sanitizeComicPlainAstroText } from "./comicPlainLanguage7L";
import { getAgeGroupFromBracketOrYears, type AvataraAgeGroup } from "./avataraRoster30";
import type {
  ComicAuthorPersona,
  ComicDoshaDetail,
  ComicFocusTheme,
  ComicPreNarrationPrologue,
  ComicSuperheroArchetype,
  ComicYogaDetail,
  GocharaTransitEntry,
} from "./types";

// ============================================================================
// 1. MULTI-AUTHOR STORYTELLING PERSONAS (ROTATES ON EVERY TRIGGER)
// ============================================================================

const AUTHORS_7L: Record<SevenLang, ComicAuthorPersona[]> = {
  kn: [
    { id: "vyasa", name: "ಕಥಾಚಾರ್ಯ ವೇದವ್ಯಾಸ ಶೈಲಿ", title: "ಮಹಾಕಾವ್ಯ ನಿರೂಪಕ", styleLabel: "ಪೌರಾಣಿಕ ಮಹಾಕಥಾ ಶೈಲಿ" },
    { id: "parashara", name: "ಮಹರ್ಷಿ ಪರಾಶರ ಸಂಪ್ರದಾಯ", title: "ಜ್ಯೋತಿಷ್ಯ ಗಣಿತ ವಾಚಕ", styleLabel: "ತರ್ಕ & ಜೀವನ ಉದಾಹರಣಾ ಶೈಲಿ" },
    { id: "narada", name: "ದೇವರ್ಷಿ ನಾರದ ವೀಣಾವಾಣಿ", title: "ಹೃದಯಸ್ಪರ್ಶಿ ಸಂವಾದಕ", styleLabel: "ಆತ್ಮೀಯ ಸಂಭಾಷಣಾ ಶೈಲಿ" },
    { id: "gokarna", name: "ಗೋಕರ್ಣ ಗುರುಕುಲ ಚರಿತ್ರಕಾರ", title: "ಕ್ಷೇತ್ರ ದರ್ಶನ ಲೇಖಕ", styleLabel: "ಸಂಸ್ಕೃತಿ & ಆಶೀರ್ವಾದ ಶೈಲಿ" },
    { id: "vasishta", name: "ವಸಿಷ್ಠ ಧೈರ್ಯ ವಕ್ತಾರ", title: "ರಾಜಗುರು ಮಾರ್ಗದರ್ಶಕ", styleLabel: "ವೀರ & ಆತ್ಮವಿಶ್ವಾಸ ಶೈಲಿ" },
    { id: "agastya", name: "ಅಗಸ್ತ್ಯ ಪಂಚಾಂಗ ಯಾತ್ರಿ", title: "ಕಾಲಚಕ್ರ ಕಥೆಗಾರ", styleLabel: "ಭವಿಷ್ಯ ದರ್ಶನ ಶೈಲಿ" },
    { id: "bharadwaja", name: "ಭಾರದ್ವಾಜ ಕುಟುಂಬ ವಾಚಕ", title: "ಗೃಹ ಸೌಹಾರ್ದ ಲೇಖಕ", styleLabel: "ಕುಟುಂಬ & ಮನೆ ಶಾಂತಿ ಶೈಲಿ" },
    { id: "vishwamitra", name: "ವಿಶ್ವಾಮಿತ್ರ ಸಾಹಸ ಕಥೆಗಾರ", title: "ಸೂಪರ್‌ಹೀರೋ ಕಥಾ ನಿರ್ದೇಶಕ", styleLabel: "ಸಾಹಸ & ವಿಜಯ ಶೈಲಿ" },
    { id: "valmiki", name: "ಮಹರ್ಷಿ ವಾಲ್ಮೀಕಿ ಕರುಣಾ ದೀಪ", title: "ಭಾವನಾತ್ಮಕ ಜೀವನ ಚರಿತ್ರಕಾರ", styleLabel: "ಹೃದಯಸ್ಪರ್ಶಿ ಕರುಣೆ & ಬೆಳಕು ಶೈಲಿ" },
    { id: "arundhati", name: "ಸಾಧ್ವಿ ಅರುಂಧತಿ ಜ್ಞಾನ ದರ್ಪಣ", title: "ಅಂತರಂಗ ಸತ್ಯ ದರ್ಶಕ", styleLabel: "ಒಳಗಿನ ಸತ್ಯ & ಆತ್ಮಬಲ ಶೈಲಿ" },
    { id: "atreyamuni", name: "ಆತ್ರೇಯ ಮುನಿ ಉತ್ಸಾಹ ವಾಣಿ", title: "ಸಂಭ್ರಮ & ಯಶಸ್ಸು ನಿರೂಪಕ", styleLabel: "ಸಂಭ್ರಮ & ಮುನ್ನಡೆ ಶೈಲಿ" },
    { id: "gargivachaknavi", name: "ಬ್ರಹ್ಮವಾದಿನಿ ಗಾರ್ಗಿ ಕಾವ್ಯ", title: "ತೇಜಸ್ವಿ ಸಂವಾದ ರಚಯಿತ್ರಿ", styleLabel: "ಬುದ್ಧಿಶಕ್ತಿ & ವಿಸ್ಮಯ ಶೈಲಿ" },
  ],
  en: [
    { id: "vyasa", name: "Sage Vyasa Chronicle Desk", title: "Classical Epic Storyteller", styleLabel: "Mythic Hero Narrative" },
    { id: "parashara", name: "Acharya Parashara Logic Studio", title: "Precision Star Narrator", styleLabel: "Clear Example & Chart Style" },
    { id: "narada", name: "Narada Celestial Dialogue Desk", title: "Warm Cosmic Chronicler", styleLabel: "Heartfelt Q&A Storytelling" },
    { id: "gokarna", name: "Gokarna Gurukula Scribe", title: "Sacred Temple Chronicler", styleLabel: "Grounded Dharma & Blessing Tone" },
    { id: "vasishta", name: "Guru Vasishta Courage Press", title: "Royal Mentor Author", styleLabel: "Resilience & Leadership Arc" },
    { id: "agastya", name: "Sage Agastya Time-Traveler", title: "5-Year Horizon Author", styleLabel: "Time-Wheel & Destiny Vision" },
    { id: "bharadwaja", name: "Bharadwaja Home & Hearth Desk", title: "Family Chronicle Writer", styleLabel: "Warm Everyday Family Lens" },
    { id: "vishwamitra", name: "Vishwamitra Action Studio", title: "Graphic Novel Director", styleLabel: "Bold Superhero Origin Saga" },
    { id: "valmiki", name: "Maharishi Valmiki Heart Desk", title: "Emotional Truth Biographer", styleLabel: "Deep Empathy & Compassion Arc" },
    { id: "arundhati", name: "Sadhvi Arundhati Inner Mirror", title: "Hidden-Truth Illuminator", styleLabel: "Inner Light & Quiet Strength Lens" },
    { id: "atreyamuni", name: "Atreya Muni Victory Press", title: "Celebration & Milestone Bard", styleLabel: "Festive Breakthrough & Joy Arc" },
    { id: "gargivachaknavi", name: "Gargi Vachaknavi Wonder Guild", title: "Surprise & Curiosity Scribe", styleLabel: "Twilight Mystery & Insight Style" },
  ],
  hi: [
    { id: "vyasa", name: "कथाचार्य वेदव्यास शैली", title: "महाकाव्य कथाकार", styleLabel: "पौराणिक वीर गाथा शैली" },
    { id: "parashara", name: "महर्षि पाराशर तर्क पीठ", title: "सटीक ज्योतिष लेखक", styleLabel: "सरल उदाहरण व तथ्य शैली" },
    { id: "narada", name: "देवर्षि नारद संवाद मंच", title: "सरस कथा-सूत्रधार", styleLabel: "हृदयस्पर्शी प्रश्नोत्तर शैली" },
    { id: "gokarna", name: "गोकर्ण गुरुकुल परंपरा", title: "तीर्थ संस्कृति लेखक", styleLabel: "आध्यात्मिक व शांत आशीर्वाद शैली" },
    { id: "vasishta", name: "गुरु वशिष्ठ प्रेरणा पीठ", title: "राजगुरु मार्गदर्शक", styleLabel: "साहस व आत्मबल शैली" },
    { id: "agastya", name: "महर्षि अगस्त्य कालदर्शी", title: "पंचांग समय लेखक", styleLabel: "भविष्य यात्रा व दिशा शैली" },
    { id: "bharadwaja", name: "भारद्वाज परिवार कथामंच", title: "गृहस्थ जीवन लेखक", styleLabel: "परिवार व स्नेह केंद्रित शैली" },
    { id: "vishwamitra", name: "विश्वामित्र महानायक स्टूडियो", title: "चित्रकथा निर्देशक", styleLabel: "सुपरहीरो उत्पत्ति व विजय शैली" },
    { id: "valmiki", name: "महर्षि वाल्मीकि भाव दर्पण", title: "करुणा व भावना कथाकार", styleLabel: "हृदय की भावना व संबल शैली" },
    { id: "arundhati", name: "साध्वी अरुंधती अंतर्दृष्टि", title: "अंतर्निहित सत्य प्रकाशक", styleLabel: "भीतरी शक्ति व रहस्योद्घाटन शैली" },
    { id: "atreyamuni", name: "आत्रेय मुनि उत्सव मंच", title: "विजय व उत्सव कथाकार", styleLabel: "उमंग, उत्सव व प्रगति शैली" },
    { id: "gargivachaknavi", name: "विदुषी गार्गी विस्मय पीठ", title: "रोमांच व जिज्ञासा लेखिका", styleLabel: "रहस्य व चमकदार बोध शैली" },
  ],
  mr: [
    { id: "vyasa", name: "कथाचार्य व्यास परंपरा", title: "महाकाव्य कथालेखक", styleLabel: "पौराणिक महानायक शैली" },
    { id: "parashara", name: "महर्षी पाराशर गणित पीठ", title: "अचूक पत्रिका वाचक", styleLabel: "सोपी उदाहरणे व तर्क शैली" },
    { id: "narada", name: "देवर्षी नारद संवाद कक्ष", title: "मधुर संवाद कथालेखक", styleLabel: "आत्मीय प्रश्नोत्तर शैली" },
    { id: "gokarna", name: "गोकर्ण गुरुकुल लेखक", title: "सात्त्विक दर्शनकार", styleLabel: "श्रद्धा व शांती शैली" },
    { id: "vasishta", name: "गुरु वशिष्ठ प्रेरणा दालन", title: "राजगुरु मार्गदर्शक", styleLabel: "धैर्य व नेतृत्व शैली" },
    { id: "agastya", name: "अगस्त्य कालचक्र यात्री", title: "पंचवर्षीय भविष्य लेखक", styleLabel: "प्रवास व प्रगती दृष्टी शैली" },
    { id: "bharadwaja", name: "भारद्वाज कुटुंब कथामंच", title: "कौटुंबिक सौख्य लेखक", styleLabel: "घर व नातेसंबंध शैली" },
    { id: "vishwamitra", name: "विश्वामित्र शौर्य स्टुडिओ", title: "चित्रकथा दिग्दर्शक", styleLabel: "धडाकेबाज हिरो कथा शैली" },
    { id: "valmiki", name: "महर्षी वाल्मिकी भावदालन", title: "भावनिक सत्य कथाकार", styleLabel: "मनातील भावना व आपुलकी शैली" },
    { id: "arundhati", name: "साध्वी अरुंधती अंतर्दीप", title: "सुप्त शक्ती प्रकाशक", styleLabel: "आतील गुप्त सत्य व प्रकाश शैली" },
    { id: "atreyamuni", name: "आत्रेय मुनी आनंदमंच", title: "उत्सव व विजय लेखक", styleLabel: "यश, आनंद व सण-समारंभ शैली" },
    { id: "gargivachaknavi", name: "विदुषी गार्गी विस्मय कक्ष", title: "उत्कंठा व ज्ञान लेखिका", styleLabel: "आश्चर्य व नवी दिशा शैली" },
  ],
  te: [
    { id: "vyasa", name: "వేదవ్యాస కథా పీఠం", title: "మహాకావ్య రచయిత", styleLabel: "పౌరాణిక గాథా శైలి" },
    { id: "parashara", name: "మహర్షి పరాశర గణిత రచన", title: "ఖచ్చిత జ్యోతిష్య కథకుడు", styleLabel: "నిజజీవిత ఉదాహరణ శైలి" },
    { id: "narada", name: "నారద సంవాద వేదిక", title: "ఆత్మీయ కథా సూత్రధారి", styleLabel: "సహజ ప్రశ్నోత్తర శైలి" },
    { id: "gokarna", name: "గోకర్ణ గురుకుల చరిత్ర", title: "దైవదర్శన రచయిత", styleLabel: "భక్తి & ఆశీర్వాద శైలి" },
    { id: "vasishta", name: "గురు వశిష్ఠ స్ఫూర్తి పీఠం", title: "రాజగురు మార్గదర్శి", styleLabel: "ధైర్యం & నాయకత్వ శైలి" },
    { id: "agastya", name: "అగస్త్య కాలచక్ర యాత్రికుడు", title: "భవిష్యత్ దర్శకుడు", styleLabel: "ఐదేళ్ల ప్రగతి మార్గ శైలి" },
    { id: "bharadwaja", name: "భరద్వాజ కుటుంబ కథామండపం", title: "కుటుంబ శ్రేయస్సు రచయిత", styleLabel: "ఇంటి ఆనందం & బంధాల శైలి" },
    { id: "vishwamitra", name: "విశ్వామిత్ర సాహస స్టూడియో", title: "చిత్రకథా దర్శకుడు", styleLabel: "సూపర్‌హీరో సాహస శైలి" },
    { id: "valmiki", name: "మహర్షి వాల్మీకి హృదయ వాణి", title: "భావోద్వేగ కథా రచయిత", styleLabel: "ఆప్యాయత & కరుణామయ శైలి" },
    { id: "arundhati", name: "సాధ్వి అరుంధతి అంతర్జ్యోతి", title: "అంతర్గత సత్య దర్శకురాలు", styleLabel: "లోపలి దాగిన శక్తి శైలి" },
    { id: "atreyamuni", name: "ఆత్రేయ ముని వేడుక పీఠం", title: "విజయ & ఉత్సవ రచయిత", styleLabel: "సంతోషం & సంబరాల శైలి" },
    { id: "gargivachaknavi", name: "విదుషి గార్గి విస్మయ వేదిక", title: "ఆశ్చర్య & ఆలోచన రచయిత్రి", styleLabel: "ఉత్కంఠ & కొత్త వెలుగు శైలి" },
  ],
  ta: [
    { id: "vyasa", name: "வேதவியாசர் கதைப் பீடம்", title: "காவியக் கதை ஆசிரியர்", styleLabel: "புராண நாயகக் கதை நடை" },
    { id: "parashara", name: "பராசரர் ஜோதிட ஆய்வகம்", title: "துல்லிய ஜாதகக் கதைஞர்", styleLabel: "வாழ்வியல் உதாரண நடை" },
    { id: "narada", name: "நாரதர் உரையாடல் அரங்கம்", title: "அன்பான கதைச் சூத்திரதாரி", styleLabel: "இனிய கேள்வி-பதில் நடை" },
    { id: "gokarna", name: "கோகர்ண குருகுலப் பதிப்பகம்", title: "ஆலய மரபு எழுத்தாளர்", styleLabel: "பக்தி & ஆசி நடை" },
    { id: "vasishta", name: "வசிஷ்டர் தைரியப் பீடம்", title: "ராஜகுரு வழிகாட்டி", styleLabel: "மன உறுதி & தலைமை நடை" },
    { id: "agastya", name: "அகத்தியர் காலச்சக்கரப் பயணி", title: "ஐந்தாண்டு தரிசன எழுத்தாளர்", styleLabel: "காலப் பயணத் தொலைநோக்கு நடை" },
    { id: "bharadwaja", name: "பரத்வாஜர் குடும்பக் கதைமணி", title: "குடும்ப நல எழுத்தாளர்", styleLabel: "இல்லற அமைதி & பாச நடை" },
    { id: "vishwamitra", name: "விசுவாமித்திரர் சாகசப் பதிப்பு", title: "சித்திரக் கதை இயக்குநர்", styleLabel: "சூப்பர்ஹீரோ வீரக் கதை நடை" },
    { id: "valmiki", name: "வால்மீகி உள்ளுணர்வுக் கூடம்", title: "உணர்ச்சிப்பூர்வ கதைஞர்", styleLabel: "நெகிழ்ச்சி & அன்புக் கதை நடை" },
    { id: "arundhati", name: "அருந்ததி அகஒளி மன்றம்", title: "உள்ரகசிய உண்மை எழுத்தாளர்", styleLabel: "உள்ளே ஒளிரும் சக்தி நடை" },
    { id: "atreyamuni", name: "ஆத்ரேய முனி கொண்டாட்டப் பீடம்", title: "வெற்றி & மகிழ்ச்சி ஆசிரியர்", styleLabel: "கொண்டாட்டம் & எழுச்சி நடை" },
    { id: "gargivachaknavi", name: "கார்கி வியப்பு இலக்கிய மேடை", title: "வியப்பும் அறிவும் படைப்பாளர்", styleLabel: "திடீர் திருப்பம் & ஞான நடை" },
  ],
  ml: [
    { id: "vyasa", name: "വ്യാസ കഥാ പീഠം", title: "മഹാകാവ്യ കഥാകാരൻ", styleLabel: "പുരാണ നായക കഥാശൈലി" },
    { id: "parashara", name: "പരാശര ജ്യോതിഷ വേദി", title: "കൃത്യതയുള്ള കഥാരചയിതാവ്", styleLabel: "നിത്യജീവിത ഉദാഹരണ ശൈലി" },
    { id: "narada", name: "നാരദ സംവാദ മണ്ഡപം", title: "ഹൃദ്യമായ കഥാനായകൻ", styleLabel: "സംവാദാത്മക ചോദ്യോത്തര ശൈലി" },
    { id: "gokarna", name: "ഗോകർണ്ണ ഗുരുകുല ചരിത്രം", title: "ഭക്തിദർശന എഴുത്തുകാരൻ", styleLabel: "അനുഗ്രഹവും ശാന്തിയും നൽകുന്ന ശൈലി" },
    { id: "vasishta", name: "വസിഷ്ഠ ധൈര്യ പീഠം", title: "രാജഗുരു മാർഗ്ഗദർശി", styleLabel: "ആത്മവിശ്വാസവും നേതൃത്വ ശൈലിയും" },
    { id: "agastya", name: "അഗസ്ത്യ കാലചക്ര സഞ്ചാരി", title: "ഭവിഷ്യത് ദർശന രചയിതാവ്", styleLabel: "അഞ്ചു വർഷത്തെ ദിശാശൈലി" },
    { id: "bharadwaja", name: "ഭരദ്വാജ കുടുംബ കഥാസദസ്സ്", title: "കുടുംബസൗഖ്യ എഴുത്തുകാരൻ", styleLabel: "കുടുംബബന്ധ ശൈലി" },
    { id: "vishwamitra", name: "വിശ്വാമിത്ര സാഹസിക സ്റ്റുഡിയോ", title: "ചിത്രകഥാ സംവിധായകൻ", styleLabel: "സൂപ്പർഹീറോ ഉദയ ശൈലി" },
    { id: "valmiki", name: "വാല്മീകി ഹൃദയദർപ്പണം", title: "വൈകാരിക സത്യ കഥാകാരൻ", styleLabel: "ഹൃദയസ്പർശിയായ കരുണാ ശൈലി" },
    { id: "arundhati", name: "അരുന്ധതി അന്തർജ്യോതി", title: "ആന്തരിക സത്യ പ്രകാശക", styleLabel: "ഉള്ളിലെ മറഞ്ഞിരിക്കുന്ന ശക്തി ശൈലി" },
    { id: "atreyamuni", name: "ആത്രേയ മുനി ആഘോഷവേദി", title: "വിജയ-ഉത്സവ കഥാകാരൻ", styleLabel: "സന്തോഷവും ആഘോഷവും നിറഞ്ഞ ശൈലി" },
    { id: "gargivachaknavi", name: "ഗാർഗി വിസ്മയ വേദി", title: "ആകാംക്ഷയും അറിവും എഴുത്തുകാരി", styleLabel: "അതിശയവും വെളിച്ചവും നിറഞ്ഞ ശൈലി" },
  ],
};

const AGE_STAGE_AUTHOR_TAG_7L: Record<
  AvataraAgeGroup,
  Record<"Male" | "Female", Record<SevenLang, string>>
> = {
  infant: {
    Male: { en: "Little Prince Lullaby", kn: "ಬಾಲ ರಾಜಕುಮಾರ ಆಶೀರ್ವಾದ", hi: "बाल कुमार लोरी", mr: "बाळ राजकुमार आशीर्वाद", te: "బాల రాకుమార దీవెన", ta: "பால இளவரசன் ஆசி", ml: "ബാല രാജകുമാര അനുഗ്രഹം" },
    Female: { en: "Little Princess Starlight", kn: "ಬಾಲ ತಾರೆ ಆಶೀರ್ವಾದ", hi: "नन्ही राजकुमारी ज्योति", mr: "बाळ राजकन्या प्रकाश", te: "బాల తార దీవెన", ta: "பால இளவரசி ஒளி", ml: "ബാല രാജകുമാരി താരകം" },
  },
  toddler: {
    Male: { en: "Playful Cub Explorer", kn: "ಚಿನ್ನಾರಿ ವೀರ ಸಾಹಸ", hi: "नन्हा बाल साहस", mr: "चिमुकला वीर प्रवास", te: "బాల వీర విహారం", ta: "சின்ன வீரப் பயணம்", ml: "കുഞ്ഞു വീര യാത്ര" },
    Female: { en: "Bright Blossom Explorer", kn: "ಮಿನಿ ತೇಜಸ್ವಿನಿ ಕಥೆ", hi: "नन्ही किरण सफर", mr: "चिमुकली ज्योती कथा", te: "బాల దీప్తి కథ", ta: "சின்ன சுடர் கதை", ml: "കുഞ്ഞു താരക കഥ" },
  },
  kid: {
    Male: { en: "Young Scholar Quest", kn: "ಬಾಲ ಪ್ರತಿಭಾ ಸಾಹಸ", hi: "बाल प्रतिभा अभियान", mr: "बाल गुणसंपदा मोहीम", te: "బాల ప్రతిభా యాత్ర", ta: "இளம் சாதனையாளர் களம்", ml: "ബാല പ്രതിഭാ യാത്ര" },
    Female: { en: "Young Wonder Academy", kn: "ಬಾಲ ಶಕ್ತಿ ವಿದ್ಯಾ ಮಾರ್ಗ", hi: "बाल शक्ति विद्या पथ", mr: "बाल शक्ती विद्या मार्ग", te: "బాల శక్తి విద్యా పథం", ta: "இளமை சக்தி கல்வி வழி", ml: "ബാലശക്തി വിദ്യാ പാത" },
  },
  teen: {
    Male: { en: "Rising Trailblazer", kn: "ತರುಣ ವೀರ ಮುನ್ನಡೆ", hi: "युवा नायक उत्कर्ष", mr: "युवा वीर झेप", te: "యువ నాయక వికాసం", ta: "இளைய வீர எழுச்சி", ml: "യുവ നായക മുന്നേറ്റം" },
    Female: { en: "Rising Starblazer", kn: "ತರುಣಿ ತೇಜಸ್ವಿನಿ ದಾರಿ", hi: "तेजस्विनी युवा उड़ान", mr: "तेजस्विनी युवा झेप", te: "తేజస్విని యువ పథం", ta: "இளமை நாயகி எழுச்சி", ml: "തേജസ്വിനി യുവ മുന്നേറ്റം" },
  },
  adult: {
    Male: { en: "Karmayogi Hero Odyssey", kn: "ಕರ್ಮಯೋಗಿ ನಾಯಕ ಯಾತ್ರೆ", hi: "कर्मयोगी नायक गाथा", mr: "कर्मयोगी नायक प्रवास", te: "కర్మయోగి నాయక యాత్ర", ta: "கர்மயோகி நாயகக் காவியம்", ml: "കർമ്മയോഗി നായക യാത്ര" },
    Female: { en: "Shakti Sovereign Odyssey", kn: "ಮಹಾಶಕ್ತಿ ನಾಯಕಿ ಗಾಥೆ", hi: "महाशक्ति नायिका गाथा", mr: "महाशक्ती नायिका गाथा", te: "మహాశక్తి నాయిక గాథ", ta: "மகாசக்தி நாயகி காவியம்", ml: "മഹാശക്തി നായിക യാത്ര" },
  },
  senior: {
    Male: { en: "Golden Patriarch Wisdom", kn: "ಹಿರಿಯ ಧರ್ಮ ತೇಜ", hi: "वरिष्ठ धर्म प्रकाश", mr: "ज्येष्ठ ज्ञान प्रवास", te: "పెద్దల ధర్మ వెలుగు", ta: "மூத்த ஞான ஒளி", ml: "മുതിർന്ന ജ്ഞാന ദീപം" },
    Female: { en: "Golden Matriarch Grace", kn: "ಮಾತೃಶಕ್ತಿ ಆಶೀರ್ವಾದ", hi: "मातृशक्ति आशीर्वाद", mr: "मातृशक्ती आशीर्वाद", te: "మాతృశక్తి దీవెన", ta: "தாய்மை சக்தி ஆசி", ml: "മാതൃശക്തി അനുഗ്രഹം" },
  },
};

const lastPickedAuthorByBucket = new Map<string, string>();

/**
 * Returns at least 12 (strictly >= 10) distinct Author Personas specifically tailored
 * to the seeker's exact AgeGroup x Gender across all 7 languages.
 */
export function getAuthorPoolForAgeGender(
  lang: SevenLang,
  ageYears: number,
  gender: "Male" | "Female"
): ComicAuthorPersona[] {
  const group = getAgeGroupFromBracketOrYears(ageYears);
  const baseList = AUTHORS_7L[lang];
  const stageTag = AGE_STAGE_AUTHOR_TAG_7L[group][gender][lang];
  return baseList.map((base, idx) => ({
    id: `${base.id}_${group}_${gender.toLowerCase()}`,
    name: base.name,
    title: `${base.title} • ${stageTag}`,
    styleLabel: base.styleLabel,
    ...(idx >= 0 ? {} : {}),
  }));
}

function resolveAuthorForTrigger(
  lang: SevenLang,
  ageYears: number,
  gender: "Male" | "Female",
  variationStep: number,
  lagnaIndex: number
): ComicAuthorPersona {
  const group = getAgeGroupFromBracketOrYears(ageYears);
  const pool = getAuthorPoolForAgeGender(lang, ageYears, gender);
  const bucketKey = `${lang}|${group}|${gender}`;
  const prevId = lastPickedAuthorByBucket.get(bucketKey);
  const nonRepeatPool =
    prevId && pool.length >= 2 ? pool.filter((a) => a.id !== prevId) : pool;

  let rand = 0;
  try {
    if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
      const u = new Uint32Array(1);
      globalThis.crypto.getRandomValues(u);
      rand = u[0] ?? 0;
    } else {
      rand = Math.floor(Math.random() * 1_000_000);
    }
  } catch {
    rand = Math.floor(Math.random() * 1_000_000);
  }

  const genderOffset = gender === "Female" ? 1 : 0;
  const pickIdx =
    (Math.abs(variationStep) + genderOffset + lagnaIndex + rand) %
    nonRepeatPool.length;
  const chosen = nonRepeatPool[pickIdx]!;
  lastPickedAuthorByBucket.set(bucketKey, chosen.id);
  return chosen;
}

// ============================================================================
// 2. ROTATING AGE x GENDER STRICT SUPERHERO TITLES (60+ TITLES PER LANG)
// ============================================================================

const SUPERHERO_POOL_7L: Record<
  SevenLang,
  Record<ComicSuperheroArchetype, string[]>
> = {
  kn: {
    baby_boy: ["ಬಾಲ ಕೃಷ್ಣ ತೇಜ", "ಬಾಲ ಸೂರ್ಯ ಮಣಿ", "ಪುಟ್ಟ ಧ್ರುವ ನಕ್ಷತ್ರ", "ಬಾಲ ಗೋಪಾಲ ರಕ್ಷಕ", "ನಕ್ಷತ್ರ ಕುಮಾರ"],
    baby_girl: ["ಬಾಲ ತಾರಾ ಶಕ್ತಿ", "ಪುಟ್ಟ ಮಹಾಲಕ್ಷ್ಮಿ ಜ್ಯೋತಿ", "ಚಿನ್ನದ ತುಳಸಿ ತೇಜ", "ಬಾಲ ಶಾರದಾ ದೀಪ", "ಪುಟ್ಟ ತಾರಾ ಕುವರಿ"],
    toddler_boy: ["ಚಿಂಟು ಬಾಲ ವೀರ", "ಪುಟ್ಟ ಭೀಮ ಸಾಹಸಿ", "ಬಾಲ ಹನುಮ ಚೈತನ್ಯ", "ನಗೆ ಸೂರ್ಯ ವೀರ", "ಬಾಲ ಮಾರ್ಕಂಡೇಯ"],
    toddler_girl: ["ಚುಟ್ಕಿ ತೇಜಸ್ವಿನಿ", "ಪುಟ್ಟ ದುರ್ಗಾ ಮಣಿ", "ನಗೆ ತಾರಾ ರಾಣಿ", "ಬಾಲ ವೀಣಾ ಜ್ಯೋತಿ", "ಚಿನ್ನದ ಕುವರಿ"],
    kid_boy: ["ಬಾಲ ವೀರ ಅರ್ಜುನ", "ಚೋಟಾ ಭೀಮ ಧೀರ", "ಶಕ್ತಿಮಾನ್ ಬಾಲ ಮಿತ್ರ", "ತೇಜಸ್ವಿ ಲವ-ಕುಶ ವೀರ", "ಧ್ರುವ ತಾರೆ ಚಾಂಪಿಯನ್"],
    kid_girl: ["ಬಾಲ ಶಕ್ತಿ ಕುವರಿ", "ದಿವ್ಯ ಗಾಯತ್ರಿ ತಾರೆ", "ಬುದ್ಧಿವಂತ ಭವಾನಿ ವೀರಳ್", "ಕಿರಣ ಜ್ಯೋತಿ ನಾಯಕಿ", "ನಕ್ಷತ್ರ ವಿದ್ಯಾ ರಾಣಿ"],
    teen_boy: ["ತೇಜಸ್ವಿ ಯುವ ಸಾಧಕ", "ಅಭಿಮನ್ಯು ಕಿರಣ ವೀರ", "ನಕ್ಷತ್ರ ಸ್ಪೈಡರ್ ರನ್ನರ್", "ಯುವ ಏಕಲವ್ಯ ಚಾಂಪಿಯನ್", "ಸೂರ್ಯ ವೇಗ ತರುಣ"],
    teen_girl: ["ದಿವ್ಯ ತೇಜಸ್ವಿನಿ ನಾಯಕಿ", "ನವ್ಯ ಶಕ್ತಿ ತಾರಾ", "ಕಾವ್ಯ ಕಿರಣ ವೀರಾಂಗನೆ", "ಜ್ಯೋತಿರ್ಮಯಿ ಯುವ ರಕ್ಷಕಿ", "ತಾರಾ ಮಂಡಲ ಕುವರಿ"],
    gents_hero: ["ಸೂರ್ಯ ವೀರ ಮಹಾರಥಿ", "ಶಕ್ತಿಮಾನ್ ಧರ್ಮ ರಕ್ಷಕ", "ಮಹಾವೀರ ಶ್ರೀರಾಮ ಸಾರಥಿ", "ಕರ್ಮಯೋಗಿ ಸೂಪರ್ ನಾಯಕ", "ವಜ್ರ ತೇಜಸ್ವಿ ಧೀರ"],
    lady_hero: ["ಮಹಾ ಶಕ್ತಿ ವೀರಾಂಗನೆ", "ನಕ್ಷತ್ರ ದುರ್ಗಾ ನಾಯಕಿ", "ವಿಜಯ ಲಕ್ಷ್ಮೀ ಸಾರಥಿ", "ದಿವ್ಯ ಸೀತಾ ಧೈರ್ಯ ಜ್ಯೋತಿ", "ಸೂರ್ಯಪ್ರಭಾ ಶೂರ ನಾರಿ"],
    senior_man_hero: ["ಭೀಷ್ಮ ಜ್ಞಾನ ತೇಜ", "ವಸಿಷ್ಠ ಧರ್ಮ ಶಿಖರ", "ಮಹಾಗುರು ಮಾರ್ಗದರ್ಶಕ", "ಜನಕ ರಾಜರ್ಷಿ ದೀಪ", "ಅನುಭವ ಶಕ್ತಿಮಾನ್ ವೀರ"],
    senior_woman_hero: ["ರಾಜಮಾತಾ ಗಾಯತ್ರಿ ಶಕ್ತಿ", "ಅರುಂಧತಿ ಜ್ಞಾನ ದೀಪ", "ಮಾತೃಶಕ್ತಿ ಕುಲ ರಕ್ಷಕಿ", "ಶಾಂತಿ ದೇವಿ ಮಾರ್ಗದರ್ಶಿನಿ", "ಸುಮಂಗಳ ತೇಜೋಮಯಿ"],
  },
  en: {
    baby_boy: ["Little Krishna Light", "Solar Cub Guardian", "Dhruva Star Baby", "Radiant Gopala Spark", "Morning Star Prince"],
    baby_girl: ["Tiny Tara Light", "Lotus Spark Princess", "Chandra Blossom Star", "Golden Tulasi Spark", "Dawn Star Angel"],
    toddler_boy: ["Mini Bheem Wonder", "Chintu Courage Spark", "Little Hanuman Dash", "Sunbeam Sprout Hero", "Bala Vira Cub"],
    toddler_girl: ["Mini Chutki Star", "Sparkle Shakti Dot", "Sunny Lotus Girl", "Joyful Meera Spark", "Little Durga Beacon"],
    kid_boy: ["Bala Vira Champion", "Arjuna Swift Arrow", "Young Shaktimaan Spark", "Cosmos Boy Trailblazer", "Dhruva Focus Knight"],
    kid_girl: ["Bala Shakti Heroine", "Wonder Vidya Star", "Bright Bhavani Captain", "Comet Spark Girl", "Indira Wisdom Knight"],
    teen_boy: ["Spider-Runner Youth", "Abhimanyu Star Challenger", "Young Solar Striker", "Ekalavya Focus Hero", "Lightning Crest Youth"],
    teen_girl: ["Radiant Tejaswini", "Astra Starlight Heroine", "Valkyrie Vidya Spark", "Supernova Scholar", "Aurora Shakti Teen"],
    gents_hero: ["Surya Dharma Superman", "Shaktimaan Destiny Guardian", "Maharathi Karma Titan", "Rama Resolve Champion", "Vajra Dawn Defender"],
    lady_hero: ["Maha Shakti Wonder Woman", "Nakshatra Durga Champion", "Lakshmi Valor Sovereign", "Tejaswini Destiny Guard", "Solaris Shakti Heroine"],
    senior_man_hero: ["Bhishma Wisdom Titan", "Sage Vasishta Pillar", "Janaka Dharma Mentor", "Elder Shaktimaan Torch", "Sovereign Guru Guardian"],
    senior_woman_hero: ["Rajmata Gayatri Shield", "Arundhati Light Matriarch", "Gargi Wisdom Sovereign", "Blessing Crown Guardian", "Serene Shakti Elder"],
  },
  hi: {
    baby_boy: ["बाल कृष्ण तेज", "नन्हा सूर्य रक्षक", "ध्रुव तारा शिशु", "गोपाल ज्योति कुमार", "उदय नक्षत्र बालक"],
    baby_girl: ["नन्ही तारा शक्ति", "कमल ज्योति कन्या", "बाल लक्ष्मी किरण", "शारदा नन्ही परी", "चन्द्रिका दीप कन्या"],
    toddler_boy: ["चिंटू बाल वीर", "छोटा भीम साहसी", "बाल हनुमान तेज", "सूर्य अंकुर नायक", "वीर लल्ला सितारा"],
    toddler_girl: ["चुटकी तेजस्विनी", "नन्ही दुर्गा ज्योति", "मधुर तारा गुड़िया", "बाल मीरा दीप", "किरण परी नायिका"],
    kid_boy: ["बाल वीर अर्जुन", "छोटा भीम महाबली", "तेजस्वी बाल शक्तिमान", "ध्रुव लक्ष्य नायक", "चमकता नक्षत्र वीर"],
    kid_girl: ["बाल शक्ति कुमारी", "विद्या नक्षत्र नायिका", "चमकीली भवानी रक्षक", "दिव्या ज्योति बालिका", "इंदिरा ज्ञान सितारा"],
    teen_boy: ["तेजस्वी युवा अभिमन्यु", "स्पाइडर-रनर नक्षत्र", "युवा एकलव्य नायक", "विद्युत शिखर साधक", "सूर्यवेग किशोर वीर"],
    teen_girl: ["दिव्य तेजस्विनी नायिका", "नवशक्ति तारा किरण", "काव्य नक्षत्र वीरांगना", "अरुणा ज्ञान रक्षिका", "सुप्रभा युवा शक्ति"],
    gents_hero: ["सूर्य शक्तिमान महानायक", "श्रीराम धर्म रक्षक", "महारथी कर्मयोगी नायक", "वज्र तेजस्वी विजेता", "ब्रह्मांड सूर्य योद्धा"],
    lady_hero: ["महाशक्ति वीरांगना", "नक्षत्र दुर्गा महानायिका", "लक्ष्मी शौर्य स्वामिनी", "सीता धैर्य ज्योति", "सूर्यप्रभा शक्ति नारी"],
    senior_man_hero: ["भीष्म ज्ञान महास्तंभ", "वशिष्ठ गुरु प्रकाश", "जनकाचार्य कर्म रक्षक", "वरिष्ठ शक्तिमान ऋषि", "अखंड अनुभव सम्राट"],
    senior_woman_hero: ["राजमाता गायत्री शक्ति", "अरुंधती ज्ञान दीप", "गार्गी विवेक रक्षिका", "मातृशक्ति कुल मुकुट", "शांति स्वरूपा देवी"],
  },
  mr: {
    baby_boy: ["बाळ कृष्ण तेज", "चिमुकला सूर्य रक्षक", "ध्रुव तारा बाळ", "गोपाळ किरण कुमार", "नक्षत्र बाल राजकुमार"],
    baby_girl: ["चिमुकली तारा शक्ती", "कमळ ज्योती कन्या", "बाळ लक्ष्मी प्रकाश", "शारदा लहान परी", "चंद्रप्रभा कन्या"],
    toddler_boy: ["चिंटू बाळ वीर", "छोटा भीम शूरवीर", "बाळ हनुमान तेज", "सूर्यकिरण लहान हिरो", "शूर बाळ चांदणे"],
    toddler_girl: ["चुटकी तेजस्विनी", "चिमुकली दुर्गा माउली", "गोड तारा राणी", "बाळ मुक्ताई ज्योत", "किरणमयी बालिका"],
    kid_boy: ["बाळ वीर अर्जुन", "छोटा भीम महाबली", "तेजस्वी शक्तिमान बाळ", "ध्रुव लक्ष्य विजेता", "नक्षत्र शिलेदार"],
    kid_girl: ["बाळ शक्ती राजकन्या", "विद्या नक्षत्र नायिका", "तेजस्वी जिजाऊ किरण", "भवानी शौर्य बालिका", "प्रज्ञा दीप कन्या"],
    teen_boy: ["तेजस्वी युवा अभिमन्यू", "स्पायडर-रनर नक्षत्र", "युवा एकलव्य शिलेदार", "सूर्यवेग किशोर वीर", "विद्युत लक्ष्य साधक"],
    teen_girl: ["दिव्य तेजस्विनी नायिका", "नवशक्ती तारा किरण", "रमाई ज्ञान वीरांगना", "अरुणा प्रगती रक्षिका", "सुप्रभा युवा हिरोईन"],
    gents_hero: ["सूर्य शक्तिमान महानायक", "श्रीराम धर्म शिलेदार", "महारथी कर्मयोगी हिरो", "वज्र तेजस्वी महावीर", "सह्याद्री सूर्य रक्षक"],
    lady_hero: ["महाशक्ती वीरांगना", "नक्षत्र दुर्गा महानायिका", "लक्ष्मी शौर्य स्वामिनी", "ताराबाई तेजस्विनी", "सूर्यप्रभा रणरागिणी"],
    senior_man_hero: ["भीष्म ज्ञान दीपस्तंभ", "वशिष्ठ महागुरु रक्षक", "जनक राजर्षी मार्गदर्शक", "वरिष्ठ शक्तिमान प्रणेता", "अखंड अनुभव सम्राट"],
    senior_woman_hero: ["राजमाता जिजाऊ-गायत्री शक्ती", "अरुंधती ज्ञान ज्योत", "गार्गी विवेक रक्षिका", "मातृशक्ती कुल वैभव", "शांतीमयी महामाता"],
  },
  te: {
    baby_boy: ["బాల కృష్ణ తేజం", "చిట్టి సూర్య రక్షకుడు", "ధ్రువ తార బాలుడు", "గోపాల జ్యోతి కుమారుడు", "ఉదయ నక్షత్ర రాకుమారుడు"],
    baby_girl: ["చిన్ని తార శక్తి", "పద్మ జ్యోతి కన్య", "బాల లక్ష్మీ కిరణం", "శారద చిట్టి దేవత", "చంద్రికా దీప బాల"],
    toddler_boy: ["చింటూ బాల వీరుడు", "చోటా భీమ్ సాహసి", "బాల హనుమ చైతన్యం", "సూర్యకిరణ్ చిట్టి హీరో", "ధీర బాలుడు"],
    toddler_girl: ["చుట్కీ తేజస్విని", "చిట్టి దుర్గా మణి", "నవ్వుల తార రాణి", "బాల మీరా జ్యోతి", "కిరణ్మయి బాలిక"],
    kid_boy: ["బాల వీర అర్జునుడు", "చోటా భీమ్ మహాబలుడు", "బాల శక్తిమాన్ తార", "ధ్రువ సంకల్ప వీరుడు", "నక్షత్ర విజేత"],
    kid_girl: ["బాల శక్తి కుమారి", "విద్య తార నాయిక", "భవానీ ధీర బాలిక", "దివ్య కిరణ్మయి", "ప్రజ్ఞా జ్యోతి రాణి"],
    teen_boy: ["యువ తేజస్వి అభిమన్యు", "స్పైడర్-రన్నర్ నక్షత్ర", "యువ ఏకలవ్య ధీరుడు", "విద్యుత్ శిఖర సాహసి", "సూర్యవేగ కిశోరుడు"],
    teen_girl: ["దివ్య తేజస్విని నాయిక", "నవశక్తి తార కిరణం", "రుద్రమ వీర కిశోరి", "అరుణ జ్ఞాన రక్షకి", "సుప్రభ నక్షత్ర తార"],
    gents_hero: ["సూర్య శక్తిమాన్ మహానాయకుడు", "శ్రీరామ ధర్మ రక్షకుడు", "మహారథి కర్మయోగి వీరుడు", "వజ్ర తేజస్వి విజేత", "విశ్వ సూర్య శూరుడు"],
    lady_hero: ["మహాశక్తి వీరాంగన", "నక్షత్ర దుర్గా మహానాయిక", "విజయ లక్ష్మీ సారథి", "సీతా ధైర్య జ్యోతి", "సూర్యప్రభ శూర నారి"],
    senior_man_hero: ["భీష్మ జ్ఞాన శిఖరం", "వసిష్ఠ మహాగురు దీపం", "జనక ధర్మ మార్గదర్శి", "సీనియర్ శక్తిమాన్ యోగి", "అఖండ అనుభవ సారథి"],
    senior_woman_hero: ["రాజమాతా గాయత్రీ శక్తి", "అరుంధతీ జ్ఞాన జ్యోతి", "గార్గీ వివేక రక్షకి", "మాతృశక్తి కుల దీపం", "శాంతి దేవి మార్గదర్శి"],
  },
  ta: {
    baby_boy: ["பால கிருஷ்ண தேஜஸ்", "சின்ன சூரியக் காவலன்", "துருவ நட்சத்திரக் குழந்தை", "கோபால ஜோதி குமாரன்", "உதய தாரகை இளவரசன்"],
    baby_girl: ["குட்டி தாரா சக்தி", "தாமரை ஜோதி கன்னி", "பால லட்சுமி ஒளி", "சாரதா சின்னத் தேவதை", "சந்திர ஒளி செல்வி"],
    toddler_boy: ["சிண்டு பால வீரன்", "சோட்டா பீம் தைரியசாலி", "பால ஹனுமன் ஆற்றல்", "சூரியக் கதிர்ச் சிறுவன்", "தீர பால நாயகன்"],
    toddler_girl: ["சுட்கி தேஜஸ்வினி", "சின்ன துர்கை மணி", "மலர் தாரா ராணி", "பால மீரா தீபம்", "ஒளிமயச் சிறுமி"],
    kid_boy: ["பால வீர அர்ஜுனன்", "சோட்டா பீம் மகாபலி", "பால சக்திமான் நாயகன்", "துருவ இலக்கு வீரன்", "நட்சத்திர வெற்றிச் சிறுவன்"],
    kid_girl: ["பால சக்தி இளவரசி", "கல்வி தாரா நாயகி", "பவானி வீர மங்கை", "திவ்யா ஜோதிச் செல்வி", "ஞான ஒளி ராணி"],
    teen_boy: ["இளைய அபிமன்யு வீரன்", "ஸ்பைடர்-ரன்னர் நட்சத்திரம்", "இளைய ஏகலைவன் சாகசம்", "மின்னல் சிகர இளைஞன்", "சூரியவேக நாயகன்"],
    teen_girl: ["திவ்ய தேஜஸ்வினி நாயகி", "நவசக்தி தாரகை", "வேலுநாச்சியார் வீரப் பெண்", "அருணா ஞானக் காவலி", "சுப்ரபா நட்சத்திர நாயகி"],
    gents_hero: ["சூரிய சக்திமான் மகாவீரன்", "ஸ்ரீராம தர்மக் காவலன்", "மகாரதி கர்மயோகி நாயகன்", "வஜ்ர தேஜஸ்வி வெற்றிவீரன்", "பிரபஞ்ச சூரிய நாயகன்"],
    lady_hero: ["மகா சக்தி வீராங்கனை", "நட்சத்திர துர்கா நாயகி", "விஜய லட்சுமி சாரதி", "சீதா தைரிய ஜோதி", "சூரியபிரபா வீரப் பெண்மணி"],
    senior_man_hero: ["பீஷ்ம ஞான சிகரம்", "வசிஷ்ட குரு தீபம்", "ஜனக தர்ம வழிகாட்டி", "மூத்த சக்திமான் ஞானி", "அனுபவ ஞானச் சூரியன்"],
    senior_woman_hero: ["ராஜமாதா காயத்ரி சக்தி", "அருந்ததி ஞான தீபம்", "கார்கி விவேகக் காவலி", "தாய்சக்தி குல விளக்கு", "சாந்தி தேவி வழிகாட்டி"],
  },
  ml: {
    baby_boy: ["ബാല കൃഷ്ണ തേജസ്സ്", "കുഞ്ഞു സൂര്യ രക്ഷകൻ", "ധ്രുവ നക്ഷത്ര കുമാരൻ", "ഗോപാല ജ്യോതി ശിശു", "ഉദയ നക്ഷത്ര രാജകുമാരൻ"],
    baby_girl: ["കുഞ്ഞു താരാ ശക്തി", "താമര ജ്യോതി കന്യക", "ബാല ലക്ഷ്മി പ്രഭ", "ശാരദ കുഞ്ഞു മാലാഖ", "ചന്ദ്രപ്രഭ കുമാരി"],
    toddler_boy: ["ചിന്റു ബാല വീരൻ", "ചോട്ടാ ഭീം സാഹസികൻ", "ബാല ഹനുമാൻ ചൈതന്യം", "സൂര്യകിരൺ കുട്ടി ഹീറോ", "ധീര ബാല നായകൻ"],
    toddler_girl: ["ചുട്കി തേജസ്വിനി", "കുഞ്ഞു ദുർഗ്ഗാ മണി", "പുഞ്ചിരി താരാ റാണി", "ബാല മീര ജ്യോതി", "കിരണ്മയി ബാലിക"],
    kid_boy: ["ബാല വീര അർജ്ജുനൻ", "ചോട്ടാ ഭീം മഹാബലി", "ബാല ശക്തിമാൻ നായകൻ", "ധ്രുവ ലക്ഷ്യ വീരൻ", "നക്ഷത്ര വിജയി"],
    kid_girl: ["ബാല ശക്തി കുമാരി", "വിദ്യാ താരാ നായിക", "ഭവാനി ധീര ബാലിക", "ദിവ്യ ജ്യോതി ശക്തി", "പ്രജ്ഞാ ദീപ റാണി"],
    teen_boy: ["യുവ തേജസ്വി അഭിമന്യു", "സ്പൈഡർ-റണ്ണർ നക്ഷത്രം", "യുവ ഏകലവ്യൻ നായകൻ", "മിന്നൽ ശിഖര വീരൻ", "സൂര്യവേഗ യുവതാരം"],
    teen_girl: ["ദിവ്യ തേജസ്വിനി നായിക", "നവശക്തി താരാ കിരണം", "ഉണ്ണിയാർച്ച വീര യുവതി", "അരുണ ജ്ഞാന രക്ഷിക", "സുപ്രഭ നക്ഷത്ര കന്യക"],
    gents_hero: ["സൂര്യ ശക്തിമാൻ മഹാനായകൻ", "ശ്രീരാമ ധർമ്മ രക്ഷകൻ", "മഹാരഥി കർമ്മയോഗി", "വജ്ര തേജസ്വി ജേതാവ്", "വിശ്വ സൂര്യ വീരൻ"],
    lady_hero: ["മഹാശക്തി വീരാംഗന", "നക്ഷത്ര ദുർഗ്ഗാ നായിക", "വിജയ ലക്ഷ്മി സാരഥി", "സീതാ ധൈര്യ ജ്യോതി", "സൂര്യപ്രഭ ശൂര നായിക"],
    senior_man_hero: ["ഭീഷ്മ ജ്ഞാന ശിഖരം", "വസിഷ്ഠ മഹാഗുരു ദീപം", "ജനക ധർമ്മ സാരഥി", "സീനിയർ ശക്തിമാൻ ഋഷി", "അനുഭവ ജ്ഞാന സൂര്യൻ"],
    senior_woman_hero: ["രാജമാതാ ഗായത്രി ശക്തി", "അരുന്ധതി ജ്ഞാന ദീപം", "ഗാർഗി വിവേക രക്ഷിക", "മാതൃശക്തി കുല ദീപം", "ശാന്തി ദേവി വഴികാട്ടി"],
  },
};

// ============================================================================
// 2B. COMBINATORIAL PURE-7L SUPERHERO EPITHETS (10 x 5 = 50+ PER ARCHETYPE)
// ============================================================================

const HERO_EPITHETS_7L: Record<SevenLang, readonly string[]> = {
  kn: [
    "ಅರುಣೋದಯ",
    "ಪ್ರಭಾಕರ",
    "ಧರ್ಮಸ್ಥಂಭ",
    "ವಜ್ರಕವಚ",
    "ತೇಜೋಮಯ",
    "ಚೈತನ್ಯದೀಪ",
    "ಸ್ವರ್ಣಕಿರಣ",
    "ಆಕಾಶದೀಪ",
    "ಶುಭಸಂಕಲ್ಪ",
    "ಮೇರುಧೀರ",
  ],
  en: [
    "Auric",
    "Solaris",
    "Vajra-Born",
    "Prana-Shield",
    "Dharma-Crest",
    "Zenith",
    "Nakshatra",
    "Kaveri-Light",
    "Phoenix-Dawn",
    "Agni-Resolve",
  ],
  hi: [
    "अरुणोदय",
    "प्रभाकर",
    "धर्मस्तंभ",
    "वज्रकवच",
    "तेजोमय",
    "चैतन्यदीप",
    "स्वर्णकिरण",
    "नक्षत्रदीप",
    "शुभसंकल्प",
    "मेरुधीर",
  ],
  mr: [
    "अरुणोदय",
    "प्रभाकर",
    "धर्मस्तंभ",
    "वज्रकवच",
    "तेजोमय",
    "चैतन्यदीप",
    "सुवर्णकिरण",
    "नक्षत्रदीप",
    "शुभसंकल्प",
    "मेरुधीर",
  ],
  te: [
    "అరుణోదయ",
    "ప్రభాకర",
    "ధర్మస్తంభ",
    "వజ్రకవచ",
    "తేజోమయ",
    "చైతన్యదీప",
    "స్వర్ణకిరణ",
    "నక్షత్రదీప",
    "శుభసంకల్ప",
    "మేరుధీర",
  ],
  ta: [
    "அருணோதய",
    "பிரபாகர",
    "தர்மஸ்தம்ப",
    "வஜ்ரகவச",
    "தேஜோமய",
    "சைதன்யதீப",
    "சொர்ணகிரண",
    "நட்சத்திரதீப",
    "சுபசங்கல்ப",
    "மேருதீர",
  ],
  ml: [
    "അരുണോദയ",
    "പ്രഭാകര",
    "ധർമ്മസ്തംഭ",
    "വജ്രകവച",
    "തേജോമയ",
    "ചൈതന്യദീപ",
    "സ്വർണ്ണകിരണ",
    "നക്ഷത്രദീപ",
    "ശുഭസങ്കല്പ",
    "മേരുധീര",
  ],
};

const recentHeroTitlesByBucket = new Map<string, string[]>();

function hashHeroNameSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function resolveUniqueSuperheroTitle7L(params: {
  lang: SevenLang;
  archetype: ComicSuperheroArchetype;
  devoteeName: string;
  birthDate?: string;
  moonSignIndex: number;
  lagnaIndex: number;
  variationStep: number;
  genderOffset: number;
  seed: number;
}): string {
  const {
    lang,
    archetype,
    devoteeName,
    birthDate,
    moonSignIndex,
    lagnaIndex,
    variationStep,
    genderOffset,
    seed,
  } = params;
  const basePool = SUPERHERO_POOL_7L[lang][archetype] || SUPERHERO_POOL_7L[lang].gents_hero;
  const epithets = HERO_EPITHETS_7L[lang];
  const bucketKey = `${lang}|${archetype}`;
  const recent = recentHeroTitlesByBucket.get(bucketKey) ?? [];

  let rand = 0;
  try {
    if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
      const u = new Uint32Array(1);
      globalThis.crypto.getRandomValues(u);
      rand = u[0] ?? 0;
    } else {
      rand = Math.floor(Math.random() * 1_000_000);
    }
  } catch {
    rand = Math.floor(Math.random() * 1_000_000);
  }

  const personMix = hashHeroNameSeed(
    `${devoteeName.trim().toLowerCase()}|${birthDate ?? ""}|${moonSignIndex}|${lagnaIndex}`
  );
  const startBase =
    (Math.abs(variationStep) + genderOffset + moonSignIndex + (personMix >>> 3) + (rand % 13)) %
    basePool.length;
  const startEpi =
    (Math.abs(variationStep * 3) + lagnaIndex + (personMix >>> 7) + Math.abs(seed) + (rand % 17)) %
    epithets.length;

  let chosen = `${epithets[startEpi]!} ${basePool[startBase]!}`;
  for (let attempt = 0; attempt < basePool.length * epithets.length; attempt++) {
    const bIdx = (startBase + attempt) % basePool.length;
    const eIdx = (startEpi + Math.floor(attempt / basePool.length) + attempt * 3) % epithets.length;
    const candidate = `${epithets[eIdx]!} ${basePool[bIdx]!}`;
    if (!recent.includes(candidate)) {
      chosen = candidate;
      break;
    }
  }

  const updatedRecent = [chosen, ...recent].slice(0, 12);
  recentHeroTitlesByBucket.set(bucketKey, updatedRecent);
  return chosen;
}

// ============================================================================
// 3. ALL 9 YOGAS -> PLAIN EVERYDAY MEANING (POSITIVE + MALIFIC CARE)
// ============================================================================

const YOGA_PLAIN_MEANING_7L: Record<YogaId, Record<SevenLang, string>> = {
  gajakesari: {
    kn: "ಬುದ್ಧಿವಂತಿಕೆ, ಹಿರಿಯರ ಆಶೀರ್ವಾದ, ಜನರ ಗೌರವ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ದಾರಿ ಕಾಣಿಸುವ ಶುಭ ಯೋಗ.",
    en: "Sharp wisdom, natural dignity, supportive mentors, and calm leadership that helps you bounce back after any dip.",
    hi: "प्रखर बुद्धि, समाज में सम्मान, बड़ों का आशीर्वाद और कठिन समय में भी रास्ता निकालने का गुण।",
    mr: "तीक्ष्ण बुद्धी, समाजात मानसन्मान, ज्येष्ठांचा आशीर्वाद आणि संकटातून सहज बाहेर पडण्याची ताकद.",
    te: "తెలివితేటలు, పెద్దల ఆశీర్వాదం, సమాజంలో గౌరవం మరియు కష్ట సమయాల్లోనూ మంచి దారి చూపే శుభ యోగం.",
    ta: "கூர்மையான அறிவு, பெரியோர்களின் ஆசி, சமூக மதிப்பு மற்றும் நெருக்கடியிலும் சரியான வழி பிறக்கும் யோகம்.",
    ml: "കൂർമ്മബുദ്ധിയും മുതിർന്നവരുടെ അനുഗ്രഹവും സമൂഹത്തിൽ ആദരവും പ്രതിസന്ധികളിൽ വഴിതെളിക്കുന്ന ശുഭയോഗവും.",
  },
  budhaditya: {
    kn: "ಮಾತು, ವಿಶ್ಲೇಷಣಾ ಬುದ್ಧಿ, ಕಲಿಕೆ, ಬರವಣಿಗೆ ಮತ್ತು ವೃತ್ತಿಯಲ್ಲಿ ಚುರುಕಾದ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುವ ಶಕ್ತಿ.",
    en: "Clarity in speech, analytical intelligence, quick learning, and confident decision-making at school or work.",
    hi: "स्पष्ट वाणी, विश्लेषण क्षमता, तेज़ सीखने की शक्ति और कार्यक्षेत्र में स्मार्ट निर्णय लेने का बल।",
    mr: "स्पष्ट संवाद कौशल्य, तार्किक बुद्धी, वेगवान शिक्षण आणि करिअरमध्ये अचूक निर्णयक्षमता.",
    te: "చక్కటి మాటతీరు, చురుకైన ఆలోచన, వేగంగా నేర్చుకోవడం మరియు పనిలో మంచి నిర్ణయాలు తీసుకునే శక్తి.",
    ta: "தெளிவான பேச்சு, ஆழ்ந்த அறிவு, விரைவான கற்றல் மற்றும் தொழிலில் சரியான முடிவெடுக்கும் திறன்.",
    ml: "വ്യക്തമായ സംസാരവും വിശകലന ബുദ്ധിയും വേഗത്തിലുള്ള പഠനവും തൊഴിലിൽ നല്ല തീരുമാനങ്ങളുമേകുന്ന യോഗം.",
  },
  ruchaka: {
    kn: "ಭೂಮಿ, ಆಸ್ತಿ, ಕ್ರೀಡೆ, ತಂತ್ರಜ್ಞಾನ ಅಥವಾ ಆಡಳಿತದಲ್ಲಿ ಧೈರ್ಯ ಮತ್ತು ಮುನ್ನಡೆಯುವ ಪಂಚಮಹಾಪುರುಷ ಬಲ.",
    en: "Fearless initiative, physical vitality, decisive leadership, and strong backing for property or technical achievements.",
    hi: "निडर पहल, शारीरिक ऊर्जा, दृढ़ नेतृत्व और भूमि-संपत्ति या तकनीकी क्षेत्र में सफलता देने वाला महापुरुष योग।",
    mr: "निर्भीड पुढाकार, उत्तम ऊर्जा, खंबीर नेतृत्व आणि मालमत्ता व तांत्रिक क्षेत्रात मोठे यश देणारा योग.",
    te: "ధైర్యం, చక్కటి ఆరోగ్యం, నాయకత్వ లక్షణాలు మరియు ఆస్తి-నిర్మాణ రంగాల్లో గొప్ప విజయాన్నిచ్చే మహాపురుష యోగం.",
    ta: "துணிச்சலான முயற்சி, உடல் வலிமை, தலைமைப் பண்பு மற்றும் சொத்து-தொழில்நுட்ப வெற்றிகளைத் தரும் மகாபுருஷ யோகம்.",
    ml: "നിർഭയമായ മുൻകൈയും ശാരീരിക ഊർജ്ജവും നേതൃത്വശേഷിയും ഭൂമി-സാങ്കേതിക നേട്ടങ്ങളുമേകുന്ന മഹാപുരുഷ യോഗം.",
  },
  bhadra: {
    kn: "ವ್ಯವಹಾರ ಕುಶಲತೆ, ಗಣಿತ-ಮಾತುಗಾರಿಕೆ ಮತ್ತು ಸಂವಹನದಲ್ಲಿ ವಿಶೇಷ ಜಾಣ್ಮೆ ತರುವ ಪಂಚಮಹಾಪುರುಷ ಯೋಗ.",
    en: "Practical wit, persuasive communication, business acumen, and calm problem-solving skill.",
    hi: "व्यावहारिक चतुराई, प्रभावशाली संवाद, व्यापारिक समझ और शांत समाधान खोजने का महापुरुष योग।",
    mr: "व्यावहारिक चातुर्य, प्रभावी संवाद, व्यवसाय कौशल्य आणि शांतपणे प्रश्न सोडवण्याची ताकद.",
    te: "వ్యాపార దక్షత, మధురమైన సంభాషణ, సమస్యలను సులభంగా పరిష్కరించే చాతుర్యం కలిగించే యోగం.",
    ta: "நடைமுறை அறிவு, வசீகரப் பேச்சு, வணிகத் திறன் மற்றும் அமைதியாகச் சிக்கல் தீர்க்கும் மகாபுருஷ யோகம்.",
    ml: "വ്യാപാര സാമർത്ഥ്യവും മികച്ച ആശയവിനിമയവും പ്രായോഗിക ബുദ്ധിയുമേകുന്ന ഭദ്ര മഹാപുരുഷ യോഗം.",
  },
  hamsa: {
    kn: "ಸತ್ಯ, ನ್ಯಾಯ, ಆಧ್ಯಾತ್ಮಿಕ ಗೌರವ, ಒಳ್ಳೆಯ ಗುರುಗಳು ಮತ್ತು ಶಾಂತ ಸಮೃದ್ಧಿಯನ್ನು ತರುವ ಶ್ರೇಷ್ಠ ಗುರು ಯೋಗ.",
    en: "Ethical reputation, wise teachers, genuine inner peace, generosity, and respected prosperity across decades.",
    hi: "सत्य-निष्ठा, श्रेष्ठ गुरुजनों का संग, आध्यात्मिक शांति और सम्मानपूर्ण समृद्धि देने वाला हंस महायोग।",
    mr: "नैतिक प्रतिष्ठा, उत्तम गुरूंची साथ, मनःशांती आणि सन्मानजनक समृद्धी देणारा हंस महापुरुष योग.",
    te: "నిజాయితీ, మంచి గురువుల తోడు, మనశ్శాంతి మరియు గౌరవప్రదమైన సంపదను ఇచ్చే హంస మహాపురుష యోగం.",
    ta: "நேர்மையான புகழ், சிறந்த குருமார்களின் துணை, மன அமைதி மற்றும் மரியாதையான வளம் தரும் ஹம்ச யோகம்.",
    ml: "ധാർമ്മിക മാന്യതയും നല്ല ഗുരുക്കന്മാരുടെ അനുഗ്രഹവും മനസ്സമാധാനവും സമൃദ്ധിയും നൽകുന്ന ഹംസ മഹായോഗം.",
  },
  malavya: {
    kn: "ಕಲೆ, ಸೌಂದರ್ಯ, ಸುಖ-ಸೌಕರ್ಯ, ಮನೆ ಸೌಭಾಗ್ಯ ಮತ್ತು ಜನಪ್ರಿಯತೆಯನ್ನು ತರುವ ಶುಕ್ರ ಮಹಾಪುരുಷ ಯೋಗ.",
    en: "Refined artistic taste, joyful home comfort, warm charisma, and graceful prosperity.",
    hi: "कला-प्रेम, सुंदर घर व सुख-सुविधाएँ, आकर्षक व्यक्तित्व और समृद्धि प्रदान करने वाला मालव्य योग।",
    mr: "कलात्मक दृष्टी, सुखी घर, आकर्षक व्यक्तिमत्त्व आणि सौंदर्य-समृद्धी देणारा मालव्य महायोग.",
    te: "కళాభిరుచి, ఇంటి సౌఖ్యం, ఆకర్షణీయమైన వ్యక్తిత్వం మరియు ఆనందదాయక జీవితాన్నిచ్చే మాలవ్య యోగం.",
    ta: "கலையுணர்வு, மகிழ்ச்சியான இல்லறம், வசீகர ஆளுமை மற்றும் சுகபோக வளம் தரும் மாளவ்ய யோகம்.",
    ml: "കലാഭിരുചിയും ഗൃഹസൗഖ്യവും ആകർഷകമായ വ്യക്തിത്വവും സമ്പത്തും നൽകുന്ന മാളവ്യ മഹായോഗം.",
  },
  sasha: {
    kn: "ದೀರ್ಘಕಾಲದ ಶಿಸ್ತು, ಕಠಿಣ ಶ್ರಮಕ್ಕೆ ದೊಡ್ಡ ಪದವಿ, ಸ್ಥಿರ ಆಸ್ತಿ ಮತ್ತು ಸಂಘಟನಾ ಬಲ ತರುವ ಶನಿ ಮಹಾಯೋಗ.",
    en: "Patient endurance, organizational authority, durable wealth through steady craft, and protection in old age.",
    hi: "धैर्यपूर्ण परिश्रम, संगठनात्मक अधिकार, टिकाऊ संपत्ति और वर्षों के अनुभव से बड़ा पद देने वाला शश योग।",
    mr: "चिकाटीची मेहनत, संघटनात्मक अधिकार, टिकाऊ मालमत्ता आणि अनुभवातून मोठे पद देणारा शश महायोग.",
    te: "ఓర్పు, గొప్ప నిర్వహణ సామర్థ్యం, శ్రమ ద్వారా శాశ్వత ఆస్తి మరియు ఉన్నత పదవినిచ్చే శశ మహాపురుష యోగం.",
    ta: "விடாமுயற்சி, நிர்வாகத் திறன், உழைப்பால் நிலைத்த சொத்து மற்றும் உயர்ந்த பதவி தரும் சச மகாபுருஷ யோகம்.",
    ml: "ക്ഷമയോടെയുള്ള പ്രയത്നവും നേതൃശേഷിയും സ്ഥിരസമ്പത്തും ഉയർന്ന പദവികളും നൽകുന്ന ശശ മഹായോഗം.",
  },
  chandra_mangala: {
    kn: "ಧೈರ್ಯದಿಂದ ಆರ್ಥಿಕ ಸಾಧನೆ ಮಾಡುವ ಶಕ್ತಿ (ಗಮನಿಸಿ: ಮನಸ್ಸು ಆತುರವಾದಾಗ ಕೋಪ ತಡೆದು ಶಾಂತವಾಗಿ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಬೇಕು).",
    en: "Strong financial drive & resourcefulness — gentle watch-out: pause before speaking when feelings run hot.",
    hi: "आर्थिक साहस व संसाधन जुटाने की शक्ति — हल्की सावधानी: भावुक या क्रोधित क्षण में तुरंत प्रतिक्रिया न दें।",
    mr: "आर्थिक धडाडी व कष्टातून धन निर्मिती — छोटी सावधगिरी: रागाच्या भरात घाईचे निर्णय टाळा.",
    te: "ఆర్థికంగా ఎదగాలనే బలమైన పట్టుదల — చిన్న జాగ్రత్త: భావోద్వేగం లేదా కోపంలో తక్షణ నిర్ణయాలు వద్దు.",
    ta: "பொருளாதாரத் துணிச்சலும் செயல் வேகமும் தரும் யோகம் — சிறு கவனம்: உணர்ச்சிவசப்படும்போது அமைதி காக்கவும்.",
    ml: "സാമ്പത്തിക നേട്ടത്തിനുള്ള ചടുലത — ചെറിയ കരുതൽ: വികാരാധീനനാകുമ്പോൾ വേഗത്തിലുള്ള തീരുമാനങ്ങൾ ഒഴിവാക്കുക.",
  },
  kemadruma: {
    kn: "ಕೆಲವೊಮ್ಮೆ ಗುಂಪಿನಲ್ಲಿದ್ದರೂ ಮನಸ್ಸಿಗೆ ಏಕಾಂತ ಅನಿಸುವ ಸನ್ನಿವೇಶ — ವಿಶ್ವಾಸಾರ್ಹ ಸ್ನೇಹಿತರು ಮತ್ತು ಕುಟುಂಬದ ಮಾತು ಇದಕ್ಕೆ ಸುಲಭ ಬಲ.",
    en: "Self-made inner resilience (sometimes feeling mentally solitary even in a crowd) — regular connection with loved ones turns it into independence.",
    hi: "भीड़ में भी कभी-कभी भीतर से अकेलापन महसूस होना — परिवार व सच्चे मित्रों से जुड़ाव इसे आत्मनिर्भरता में बदल देता है।",
    mr: "कधीकधी गर्दीतही मनात एकटेपणा जाणवणे — कुटुंब व जवळच्या मित्रांशी संवाद ठेवल्यास ही शक्ती स्वावलंबन बनते.",
    te: "అప్పుడప్పుడు అందరిలో ఉన్నా ఒంటరిగా అనిపించే భావన — ఆత్మీయులతో మాట్లాడటం వల్ల ఇది గొప్ప స్వతంత్ర శక్తిగా మారుతుంది.",
    ta: "சில நேரம் கூட்டத்திலும் மனத் தனிமை உணர்வு — அன்பானவர்களிடம் மனம் விட்டுப் பேசுவதால் இது தன்னம்பிக்கையாக மாறும்.",
    ml: "ചിലപ്പോൾ ആൾക്കൂട്ടത്തിലും മനസ്സിൽ ഒറ്റപ്പെടൽ തോന്നാം — പ്രിയപ്പെട്ടവരുമായുള്ള അടുപ്പം ഇതിനെ സ്വതന്ത്ര കരുത്താക്കും.",
  },
};

function describeYogaFormula7L(yogaId: YogaId, kundli: KundliOutput, lang: SevenLang): string {
  const pHouse = (name: PlanetName) => {
    const p = kundli.planets.find((x) => x.name === name);
    if (!p) return "";
    const gName = GRAHA_7L[name]?.[lang] || name;
    const rName = RASHI_7L[p.rashi.index]?.[lang] || p.rashi.english;
    return `${gName} (${rName})`;
  };
  switch (yogaId) {
    case "gajakesari":
      return `${pHouse("Jupiter" as PlanetName)} • ${pHouse("Moon" as PlanetName)}`;
    case "budhaditya":
      return `${pHouse("Sun" as PlanetName)} • ${pHouse("Mercury" as PlanetName)}`;
    case "ruchaka":
      return pHouse("Mars" as PlanetName);
    case "bhadra":
      return pHouse("Mercury" as PlanetName);
    case "hamsa":
      return pHouse("Jupiter" as PlanetName);
    case "malavya":
      return pHouse("Venus" as PlanetName);
    case "sasha":
      return pHouse("Saturn" as PlanetName);
    case "chandra_mangala":
      return `${pHouse("Moon" as PlanetName)} • ${pHouse("Mars" as PlanetName)}`;
    case "kemadruma":
      return pHouse("Moon" as PlanetName);
  }
}

function getCategoryDisplay7L(focus: ComicFocusTheme, lang: SevenLang): string {
  const map: Record<ComicFocusTheme, Record<SevenLang, string>> = {
    career: { kn: "ವೃತ್ತಿ & ಧನ ಪ್ರಗತಿ", en: "Career, Purpose & Prosperity", hi: "करियर व धन उन्नति", mr: "करिअर व अर्थ प्रगती", te: "వృత్తి & ఆర్థిక పురోగతి", ta: "தொழில் & செல்வ வளர்ச்சி", ml: "തൊഴിലും ധനവളർച്ചയും" },
    family: { kn: "ಕುಟುಂಬ, ಮನೆ & ಬಾಂಧವ್ಯ", en: "Family, Home & Relationships", hi: "परिवार, घर व संबंध", mr: "कुटुंब, घर व नातेसंबंध", te: "కుటుంబం, ఇల్లు & బంధాలు", ta: "குடும்பம், இல்லம் & உறவுகள்", ml: "കുടുംബം, ഭവനം & ബന്ധങ്ങൾ" },
    spiritual: { kn: "ಮನಃಶಾಂತಿ, ಆರೋಗ್ಯ & ದೈವಬಲ", en: "Inner Peace, Health & Spiritual Shield", hi: "मनःशांति, स्वास्थ्य व दैवी रक्षा", mr: "मनःशांती, आरोग्य व दैवी बळ", te: "మనశ్శాంతి, ఆరోగ్యం & దైవబలం", ta: "மன அமைதி, நலம் & தெய்வ அருள்", ml: "മനസ്സമാധാനം, ആരോഗ്യം & ദൈവാനുഗ്രഹം" },
  };
  return map[focus][lang];
}

// ============================================================================
// 4. MAIN BUILDER: AUTHOR, HERO NAME ORIGIN, POSITIVE/NEGATIVE, YOGAS & DOSHAS
// ============================================================================

export function buildDynamicPrologueAndAudit(params: {
  kundli: KundliOutput;
  m25Core: ReturnType<typeof prepareSampoornaMaster25CoreSync>;
  fiveYear: FiveYearPredictionPayload;
  gochara: GocharaTransitEntry[];
  lang: SevenLang;
  devoteeName: string;
  gender: "Male" | "Female";
  archetype: ComicSuperheroArchetype;
  ageYears: number;
  focusTheme: ComicFocusTheme;
  variationStep: number;
  seed: number;
  lagnaName: string;
  moonName: string;
  nakshatraName: string;
  yogiPlanetLabel: string;
}): ComicPreNarrationPrologue {
  const {
    kundli,
    m25Core,
    fiveYear,
    gochara,
    lang,
    devoteeName,
    gender,
    archetype,
    ageYears,
    focusTheme,
    variationStep,
    lagnaName,
    moonName,
    nakshatraName,
    yogiPlanetLabel,
  } = params;

  const n = (v: number | string) => toNativeDigits7L(v, lang);
  const insights = computeKundliInsights(kundli);
  const ageInt = Math.max(0, Math.round(ageYears));
  const editionNumber = Math.max(1, variationStep || 1);

  // 1) Rotating Age x Gender Strictly Matched Author Persona (>= 10 authors per group, non-repeating)
  const genderOffset = gender === "Female" ? 1 : 0;
  const author = resolveAuthorForTrigger(
    lang,
    ageYears,
    gender,
    variationStep,
    kundli.lagnaRashi.index
  );

  // 2) Combinatorial Rotating Age x Gender Strictly Matched Superhero Name (never repeats across consecutive people or downloads)
  const superheroName = resolveUniqueSuperheroTitle7L({
    lang,
    archetype,
    devoteeName,
    moonSignIndex: kundli.moonSign.index,
    lagnaIndex: kundli.lagnaRashi.index,
    variationStep,
    genderOffset,
    seed: params.seed,
  });

  const categoryLabel = getCategoryDisplay7L(focusTheme, lang);
  const heroPlanet = m25Core.heroPlanetName;
  const domElem = m25Core.dominantElement;

  // 3) Clear "WHY We Gave You This Superhero Name" Origin Reason
  const focusOffset = focusTheme === "career" ? 0 : focusTheme === "family" ? 1 : 2;
  const variantTone = (editionNumber + genderOffset + focusOffset) % 3;
  const superheroOriginReason = pick7(
    {
      kn: variantTone === 0
        ? `${devoteeName} ಅವರೇ (${gender === "Female" ? "ಮಹಿಳಾ ವೀರತ್ವ" : "ಪುರುಷ ಸಾಹಸ"}, ವಯಸ್ಸು ${n(ageInt)}), ನಿಮ್ಮ ಜನ್ಮ ಲಗ್ನ ${lagnaName}, ${nakshatraName} ನಕ್ಷತ್ರ ಹಾಗೂ ಕುಂಡಲಿಯ '${heroPlanet}' ನಾಯಕ ಗ್ರಹವು ನಿಮಗೆ '${domElem}' ಶಕ್ತಿಯನ್ನು ನೀಡಿವೆ. ಆದ್ದರಿಂದ ಈ ಸಂಚಿಕೆಯಲ್ಲಿ '${categoryLabel}' ಹಾದಿಯನ್ನು ಮುನ್ನಡೆಸುವ '${superheroName}' ಎಂಬ ವಿಶೇಷ ಬಿರುದನ್ನು ನಿಮಗೆ ನೀಡಲಾಗಿದೆ.`
        : variantTone === 1
          ? `ಈ '${heroTitleGenderWordKn(gender, ageYears)}' ಪಾತ್ರಕ್ಕೆ '${superheroName}' ಎಂದು ಹೆಸರಿಡಲು ೧೦೦% ಜ್ಯೋತಿಷ್ಯ ಕಾರಣವಿದೆ: ${lagnaName} ಲಗ್ನದ ಧೈರ್ಯ, ${moonName} ರಾಶಿಯ ಮನೋಬಲ ಹಾಗೂ '${yogiPlanetLabel}' ಯೋಗಿ ಗ್ರಹದ ರಕ್ಷಣೆ ಒಂದಾಗಿ ${devoteeName}ರವರಲ್ಲಿ ಈ ದಿವ್ಯ ಗುಣವನ್ನು ಬೆಳೆಸಿವೆ.`
          : `'${superheroName}' ಎಂದರೆ ಕೇವಲ ಕಥೆಯ ಹೆಸರಲ್ಲ — ${n(ageInt)} ವರ್ಷದ ${devoteeName}ರವರ ${nakshatraName} ನಕ್ಷತ್ರದ ಜನ್ಮ ಸ್ವಭಾವ ಮತ್ತು '${heroPlanet}' ಗ್ರಹದ ತೇಜಸ್ಸಿನ ನಿಜವಾದ ಪ್ರತಿಬಿಂಬ!`,
      en: variantTone === 0
        ? `Why "${superheroName}"? At age ${ageInt}, your exact birth chart pairs ${lagnaName} Lagna rising strength, ${nakshatraName} Nakshatra instincts, and leading planet ${heroPlanet} (${domElem} energy) — creating the signature courage and care behind your hero title for this "${categoryLabel}" edition.`
        : variantTone === 1
          ? `We crowned you "${superheroName}" not by guesswork, but straight from your birth sky: ${moonName} Moon steadiness, ${nakshatraName} star sensitivity, and protective Yogi planet ${yogiPlanetLabel} unite in ${devoteeName} to match this exact age and ${gender === "Female" ? "feminine valor" : "gallant resolve"}.`
          : `"${superheroName}" captures ${devoteeName}'s authentic cosmic blueprint right now — blending ${lagnaName} drive, ${domElem} temperament, and ${categoryLabel} readiness into a relatable graphic-novel hero made only for you.`,
      hi: variantTone === 0
        ? `"${superheroName}" नाम क्यों दिया गया? ${n(ageInt)} वर्ष की आयु में ${devoteeName} के ${lagnaName} लग्न, ${nakshatraName} नक्षत्र और प्रमुख ग्रह ${heroPlanet} (${domElem} तत्त्व) मिलकर आपके भीतर अद्भुत साहस व करुणा जगाते हैं — इसलिए इस '${categoryLabel}' संस्करण के लिए यह महानायक नाम चुना गया।`
        : variantTone === 1
          ? `यह नाम संयोग नहीं है: ${moonName} राशि की संवेदनशीलता, ${nakshatraName} नक्षत्र की प्रतिभा और रक्षक योगी ग्रह ${yogiPlanetLabel} मिलकर ${devoteeName} को सच्चा "${superheroName}" बनाते हैं।`
          : `"${superheroName}" ${devoteeName} के वास्तविक जन्म-चक्र का दर्पण है — जहां ${lagnaName} की ऊर्जा और '${categoryLabel}' का लक्ष्य एक साथ चमकते हैं।`,
      mr: variantTone === 0
        ? `"${superheroName}" हे नाव का दिले? वय ${n(ageInt)} वर ${devoteeName} यांचे ${lagnaName} लग्न, ${nakshatraName} नक्षत्र आणि नायक ग्रह ${heroPlanet} (${domElem} तत्त्व) एकत्र येऊन तुमच्यात अद्वितीय शक्ती निर्माण करतात — म्हणूनच '${categoryLabel}' आवृत्तीसाठी हे खास नाव निवडले आहे.`
        : `"${superheroName}" हे नाव थेट तुमच्या कुंडलीतून घडले आहे: ${moonName} राशीची ताकद आणि रक्षक योगी ग्रह ${yogiPlanetLabel} यांच्या आशीर्वादाचे हे प्रतीक आहे.`,
      te: variantTone === 0
        ? `"${superheroName}" అనే పేరు ఎందుకు పెట్టామంటే: ${n(ageInt)} ఏళ్ల ${devoteeName} జాతకంలోని ${lagnaName} లగ్నం, ${nakshatraName} నక్షత్రం మరియు నాయక గ్రహం ${heroPlanet} (${domElem} తత్వం) కలిసి మీలో ఉన్న అసలైన ధైర్యాన్ని, మంచితనాన్ని సూచిస్తున్నాయి.`
        : `ఈ పేరు యాదృచ్ఛికం కాదు — ${moonName} రాశి స్థిరత్వం, ${nakshatraName} నక్షత్ర ప్రతిభ మరియు మీ యోగి గ్రహం ${yogiPlanetLabel} కలయికకు ప్రతీకగా ${devoteeName}కు "${superheroName}" అనే బిరుదు ఇవ్వబడింది.`,
      ta: variantTone === 0
        ? `"${superheroName}" என்ற சூப்பர்ஹீரோ பெயர் ஏன்? ${n(ageInt)} வயதில் ${devoteeName} ஜாதகத்தின் ${lagnaName} லக்னம், ${nakshatraName} நட்சத்திரம் மற்றும் நாயக கிரகம் ${heroPlanet} (${domElem} இயல்பு) இணைந்து உங்களுக்கே உரிய வலிமையைத் தருவதால் இந்தப் பெயர் சூட்டப்பட்டது.`
        : `இந்தப் பெயர் யதேச்சையானதல்ல — ${moonName} ராசி, ${nakshatraName} நட்சத்திரம் மற்றும் யோகி கிரகம் ${yogiPlanetLabel} ஆகியவற்றின் நேரடிப் பலனாக "${superheroName}" பட்டம் உருவானது.`,
      ml: variantTone === 0
        ? `"${superheroName}" എന്ന പേര് എന്തുകൊണ്ട്? ${n(ageInt)} വയസ്സുള്ള ${devoteeName}-ന്റെ ${lagnaName} ലഗ്നവും ${nakshatraName} നക്ഷത്രവും നായക ഗ്രഹമായ ${heroPlanet}-ഉം (${domElem} പ്രഭാവം) ചേർന്ന് നൽകുന്ന അതുല്യ ശക്തിയുടെ പ്രതീകമായാണ് ഈ '${categoryLabel}' പതിപ്പിൽ ഈ പേര് നൽകിയത്.`
        : `ഈ നാമകരണം നിങ്ങളുടെ ജാതകത്തിൽ നിന്ന് നേരിട്ടെടുത്തതാണ് — ${moonName} രാശിയുടെ മനക്കരുത്തും യോഗി ഗ്രഹമായ ${yogiPlanetLabel}-ന്റെ കാവലും ചേർന്ന് ${devoteeName}-നെ "${superheroName}" ആക്കുന്നു.`,
    },
    lang
  );

  // 4) Authentic Pre-Comic Opening Narration Greeting & Theme Overview
  const openerVariations: Record<SevenLang, string[]> = {
    kn: [
      `ಕಥೆ ಪ್ರಾರಂಭವಾಗುವ ಮುನ್ನ ನೇರ ಚಿತ್ರಣ: ${author.name} ಅವರ ನಿರೂಪಣೆಯಲ್ಲಿ, ವಯಸ್ಸು ${n(ageInt)}ರ ${devoteeName} ಅವರಿಗಾಗಿ '${categoryLabel}' ದೃಷ್ಟಿಕೋನದಿಂದ ಈ ಹೊಸ ಅಧ್ಯಾಯವನ್ನು ರಚಿಸಲಾಗಿದೆ.`,
      `ಸ್ವಾಗತ ${devoteeName}! ಇಂದಿನ ಸಂಚಿಕೆ #${n(editionNumber)} ಅನ್ನು ${author.name} (${author.styleLabel}) ವಿಶೇಷವಾಗಿ ನಿರೂಪಿಸುತ್ತಿದ್ದಾರೆ — ಮೊದಲು ನಿಮ್ಮ ಬದುಕಿನ ಒಳ್ಳೆಯ ಶಕ್ತಿಗಳನ್ನು, ನಂತರ ಎಚ್ಚರ ವಹಿಸಬೇಕಾದ ಅಂಶಗಳನ್ನು ಪ್ರಾಮಾಣಿಕವಾಗಿ ನೋಡೋಣ.`,
      `${devoteeName} ಅವರಿಗಾಗಿ ವಿಶೇಷ ಪ್ರಸ್ತಾವನೆ: ${lagnaName} ಲಗ್ನದ '${superheroName}' ಕಥೆಯು ಕೇವಲ ಕಲ್ಪನೆಯಲ್ಲ — ನಿಮ್ಮ ಕುಂಡಲಿಯ ಪ್ರತಿ ಯೋಗ, ಪ್ರತಿ ದೋಷದ ಸತ್ಯದರ್ಶನ!`,
    ],
    en: [
      `Before turning into your Comic Book pages, pause for ${author.name}'s live Edition #${editionNumber} story briefing — custom-built for ${devoteeName} (Age ${ageInt}, ${gender}) through a "${categoryLabel}" lens.`,
      `Welcome ${devoteeName}! Today's Collector Issue #${editionNumber} is authored in "${author.styleLabel}" voice by ${author.name} — starting honestly with your brightest blessings first, followed openly by your real watch-out zones.`,
      `Curtain rises for "${superheroName}": here is the exact 100%-calculated prologue behind ${devoteeName}'s chart before your animated graphic novel opens.`,
    ],
    hi: [
      `चित्रकथा के पन्नों में जाने से पहले ${author.name} की विशेष प्रस्तावना सुनें — ${devoteeName} (आयु ${n(ageInt)}, श्रेणी: ${categoryLabel}) के लिए संस्करण #${n(editionNumber)} प्रस्तुत है।`,
      `स्वागत है ${devoteeName}! आज की कथा '${author.styleLabel}' में लिखी गई है — पहले आपके जीवन के सभी सकारात्मक व शुभ योग और फिर ईमानदारी से सावधानी के बिंदु सामने रखे जा रहे हैं।`,
      `"${superheroName}" की असली जन्मकथा अब शुरू होती है — हर योग और हर दोष १००% सटीक गणना के साथ!`,
    ],
    mr: [
      `चित्रकथेच्या पानांमध्ये जाण्यापूर्वी ${author.name} यांची खास प्रस्तावना वाचा — ${devoteeName} (वय ${n(ageInt)}, विभाग: ${categoryLabel}) यांच्यासाठी आवृत्ती #${n(editionNumber)} सादर आहे.`,
      `स्वागत ${devoteeName}! आजची कथा '${author.styleLabel}' मध्ये सजवली आहे — आधी तुमच्या पत्रिकेतील सर्व सकारात्मक गोष्टी आणि नंतर प्रामाणिकपणे काळजीचे मुद्दे पाहूया.`,
    ],
    te: [
      `చిత్రకథలోకి వెళ్ళే ముందు ${author.name} అందించే ప్రత్యేక కథా పరిచయం చదవండి — ${devoteeName} (${n(ageInt)} ఏళ్లు, ${categoryLabel}) కోసం సంచిక #${n(editionNumber)} రూపొందించబడింది.`,
      `స్వాగతం ${devoteeName}! నేటి కథ '${author.styleLabel}' లో సాగుతుంది — ముందుగా మీ జాతకంలోని శుభ బలాలు, తర్వాత జాగ్రత్త పడాల్సిన అంశాలు నిజాయితీగా వివరిస్తున్నాము.`,
    ],
    ta: [
      `சித்திரக் கதைக்குள் செல்லும் முன் ${author.name} வழங்கும் நேரலைக் கதை முன்னுரையைப் பாருங்கள் — ${devoteeName} (வயது ${n(ageInt)}, ${categoryLabel}) அவர்களுக்காகப் பதிப்பு #${n(editionNumber)} உருவாகியுள்ளது.`,
      `நல்வரவு ${devoteeName}! இன்றைய கதை '${author.styleLabel}' நடையில் அமைந்துள்ளது — முதலில் உங்கள் நேர்மறை பலங்கள், அடுத்து கவனிக்க வேண்டிய சவால்கள் இரண்டும் வெளிப்படையாகச் சொல்லப்படுகின்றன.`,
    ],
    ml: [
      `ചിത്രകഥയിലേക്ക് കടക്കും മുൻപ് ${author.name} ഒരുക്കുന്ന കഥാ ആമുഖം വായിക്കൂ — ${devoteeName} (${n(ageInt)} വയസ്സ്, ${categoryLabel}) എന്നവർക്കായി പതിപ്പ് #${n(editionNumber)} ഒരുക്കിയിരിക്കുന്നു.`,
      `സ്വാഗതം ${devoteeName}! ഇന്നത്തെ കഥ '${author.styleLabel}' ശൈലിയിലാണ് — ആദ്യം ജീവിതത്തിലെ നല്ല വശങ്ങളും പിന്നീട് ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങളും തുറന്നു പറയുന്നു.`,
    ],
  };
  const langOpeners = openerVariations[lang];
  const prologueGreeting = langOpeners[editionNumber % langOpeners.length]!;

  // 5) 100% Accurate Specific YOGAS Audit
  const specificYogas: ComicYogaDetail[] = insights.yogas.map((yId) => ({
    id: yId,
    name: YOGA_LABELS_7L[yId]?.[lang] || yId,
    planetsSummary: describeYogaFormula7L(yId, kundli, lang),
    lifeMeaning: YOGA_PLAIN_MEANING_7L[yId][lang],
  }));

  const noMajorYogaFallbackNote =
    specificYogas.length === 0
      ? pick7(
          {
            kn: `ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಪಂಚಮಹಾಪುರುಷ/ಗಜಕೇಸರಿ ಹೆಸರಿನ ಯೋಗ ಇಲ್ಲದಿದ್ದರೂ, ನಾಯಕ ಗ್ರಹ '${heroPlanet}' ಮತ್ತು ಯೋಗಿ ಗ್ರಹ '${yogiPlanetLabel}' ನಿಮಗೆ ಸ್ವಯಂ ಶ್ರಮದಿಂದ ಬೆಳೆಯುವ ವಿಶೇಷ ಬಲ ನೀಡುತ್ತಿವೆ.`,
            en: `No standard classical Raja/Mahapurusha Yoga label triggered by strict rule — instead your strength builds steadily through Chart Hero ${heroPlanet} and Yogi Guardian ${yogiPlanetLabel}, proving self-earned resilience.`,
            hi: `शास्त्रीय पंचमहापुरुष योग की बजाय आपकी वास्तविक ताकत आपके प्रमुख ग्रह '${heroPlanet}' और रक्षक योगी ग्रह '${yogiPlanetLabel}' की आत्मनिर्भर मेहनत से निर्मित होती है।`,
            mr: `पारंपरिक महायोग नसला तरी तुमची खरी ताकद नायक ग्रह '${heroPlanet}' आणि योगी ग्रह '${yogiPlanetLabel}' यांच्या स्वकष्टार्जित बळात आहे.`,
            te: `ప్రత్యేక మహాపురుష యోగం లేకపోయినా, మీ నాయక గ్రహం '${heroPlanet}' మరియు యోగి గ్రహం '${yogiPlanetLabel}' మీకు స్వయంకృషితో ఎదిగే బలాన్ని ఇస్తున్నాయి.`,
            ta: `குறிப்பிட்ட மகாபுருஷ யோகம் இல்லாவிட்டாலும், நாயக கிரகம் '${heroPlanet}' மற்றும் யோகி கிரகம் '${yogiPlanetLabel}' சுயமுயற்சி வெற்றியைத் தருகின்றன.`,
            ml: `പ്രത്യേക മഹാപുരുഷ യോഗമില്ലെങ്കിലും നായക ഗ്രഹമായ '${heroPlanet}'-ഉം യോഗി ഗ്രഹമായ '${yogiPlanetLabel}-ഉം സ്വന്തം അധ്വാനത്തിലൂടെയുള്ള വളർച്ച നൽകുന്നു.`,
          },
          lang
        )
      : undefined;

  // 6) 100% Accurate Specific DOSHAS Audit (Every active dosha + what was checked & cleared)
  const rawDetectedDoshas = (fiveYear.doshaAnalysis?.detectedDoshas ?? []).filter((d) => d.isDetected);
  const profileById = new Map((m25Core.activeDoshaProfiles ?? []).map((p) => [p.id, p]));

  const specificDoshas: ComicDoshaDetail[] = rawDetectedDoshas.map((d) => {
    const prof = profileById.get(d.id);
    const name = sanitizeComicPlainAstroText(
      lang === "ml"
        ? DOSHA_NAMES_ML[d.id] || prof?.title || d.name
        : prof?.title || d.name
    );
    const severityLabel =
      lang === "ml"
        ? d.severity === "critical" || d.severity === "high"
          ? "പ്രധാന ശ്രദ്ധ വേണ്ടത്"
          : "മിതമായ കരുതൽ"
        : prof?.severityLabel || d.severityBadge;
    const technicalReason = sanitizeComicPlainAstroText(
      prof?.affectingArea || d.statusText || `${m25Core.maandiRashiName}`
    );
    const lifeImpact = sanitizeComicPlainAstroText(
      prof?.doingNow || d.manifestationIn5Years || d.statusText
    );
    const practicalRemedy = sanitizeComicPlainAstroText(
      prof?.exactAction || d.pariharaGokarna || d.mantra || m25Core.localizedYogiDeity
    );

    return {
      id: d.id,
      name,
      severityLabel,
      technicalReason,
      lifeImpact,
      practicalRemedy,
    };
  });

  // Ensure any fallback activeDoshaProfiles not in doshaAnalysis (e.g. from deep calculation) are also shown
  for (const prof of m25Core.activeDoshaProfiles ?? []) {
    if (!specificDoshas.some((sd) => sd.id === prof.id)) {
      specificDoshas.push({
        id: prof.id,
        name: sanitizeComicPlainAstroText(lang === "ml" ? DOSHA_NAMES_ML[prof.id] || prof.title : prof.title),
        severityLabel: prof.severityLabel,
        technicalReason: sanitizeComicPlainAstroText(prof.affectingArea),
        lifeImpact: sanitizeComicPlainAstroText(prof.doingNow),
        practicalRemedy: sanitizeComicPlainAstroText(prof.exactAction),
      });
    }
  }

  // Explicitly list classic doshas that were audited and verified CLEAR (or flagged)
  const detectedIdSet = new Set(specificDoshas.map((d) => d.id.toLowerCase()));
  const clearedList: string[] = [];
  if (![...detectedIdSet].some((k) => k.includes("mang") || k.includes("kuja"))) {
    clearedList.push(pick7({ kn: "ಕುಜ/ಮಾಂಗಲಿಕ ದೋಷ: ಇಲ್ಲ ✓", en: "Manglik/Kuja Dosha: Clear ✓", hi: "मांगलिक दोष: नहीं ✓", mr: "मांगलिक दोष: नाही ✓", te: "కుజ దోషం: లేదు ✓", ta: "செவ்வாய் தோஷம்: இல்லை ✓", ml: "ചൊവ്വാ ദോഷം: ഇല്ല ✓" }, lang));
  }
  if (![...detectedIdSet].some((k) => k.includes("kaal") || k.includes("sarpa"))) {
    clearedList.push(pick7({ kn: "ಕಾಳಸರ್ಪ ದೋಷ: ಇಲ್ಲ ✓", en: "Kaal Sarp Dosha: Clear ✓", hi: "कालसर्प दोष: नहीं ✓", mr: "कालसर्प दोष: नाही ✓", te: "కాలసర్ప దోషం: లేదు ✓", ta: "காலசர்ப்ப தோஷம்: இல்லை ✓", ml: "കാളസർപ്പ ദോഷം: ഇല്ല ✓" }, lang));
  }
  if (![...detectedIdSet].some((k) => k.includes("pitru") || k.includes("pitra"))) {
    clearedList.push(pick7({ kn: "ಪಿತೃ ದೋಷ: ಇಲ್ಲ ✓", en: "Pitra Dosha: Clear ✓", hi: "पितृ दोष: नहीं ✓", mr: "पितृ दोष: नाही ✓", te: "పితృ దోషం: లేదు ✓", ta: "பித்ரு தோஷம்: இல்லை ✓", ml: "പിതൃ ദോഷം: ഇല്ല ✓" }, lang));
  }
  const clearedDoshasSummary =
    clearedList.join(" • ") ||
    pick7(
      {
        kn: "ಎಲ್ಲಾ ಸಕ್ರಿಯ ದೋಷಗಳಿಗೆ ಪ್ರಾಯೋಗಿಕ ಪರಿಹಾರ ಸಿದ್ಧವಾಗಿದೆ.",
        en: "Every active Dosha above has clear, manageable habits paired beside it.",
        hi: "ऊपर बताए प्रत्येक सक्रिय दोष का सरल व व्यावहारिक समाधान साथ दिया गया है।",
        mr: "वरील प्रत्येक सक्रिय दोषासाठी सोपा व प्रत्यक्ष उपाय सोबत दिला आहे.",
        te: "పైన ఉన్న ప్రతి దోషానికి సులభమైన పరిహారం కూడా ఇవ్వబడింది.",
        ta: "மேலே உள்ள ஒவ்வொரு தோஷத்திற்கும் எளிய தீர்வு இணைக்கப்பட்டுள்ளது.",
        ml: "മേൽപ്പറഞ്ഞ ഓരോ ദോഷത്തിനും ലളിതമായ പരിഹാരമാർഗ്ഗം നൽകിയിട്ടുണ്ട്.",
      },
      lang
    );

  // 7) POSITIVE THINGS FIRST (4 Concrete, Verified Positive Highlights)
  const topSavEntries = m25Core.savTable
    .map((score, idx) => ({ houseNum: idx + 1, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
  const favTransits = gochara.filter((g) => g.status === "favorable");
  const yearsList = fiveYear.years.slice(0, 5);
  const bestYr = [...yearsList].sort((a, b) => b.vitalityScore - a.vitalityScore)[0];
  const cautionYr = [...yearsList].sort((a, b) => a.vitalityScore - b.vitalityScore)[0];

  const beneficOnlyYogas = specificYogas.filter((y) => y.id !== "chandra_mangala" && y.id !== "kemadruma");
  const positivePoints: string[] = [];

  if (beneficOnlyYogas.length > 0) {
    positivePoints.push(
      pick7(
        {
          kn: `ಶುಭ ಯೋಗ ಬಲ: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
          en: `Active Benefic Yogas: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
          hi: `सक्रिय शुभ योग: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
          mr: `सक्रिय शुभ योग: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
          te: `శుభ యోగాలు: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
          ta: `சுப யோகங்கள்: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
          ml: `ശുഭയോഗങ്ങൾ: ${beneficOnlyYogas.map((y) => y.name).join(", ")} — ${beneficOnlyYogas[0]!.lifeMeaning}`,
        },
        lang
      )
    );
  } else {
    positivePoints.push(
      pick7(
        {
          kn: `ನೈಸರ್ಗಿಕ ಶಕ್ತಿ ಕೇಂದ್ರ: '${heroPlanet}' ಮತ್ತು ಯೋಗಿ ಗ್ರಹ '${yogiPlanetLabel}' ನಿಮ್ಮ ಸ್ವಂತ ಶ್ರಮಕ್ಕೆ ನಿರಂತರ ಬೆಂಬಲ ನೀಡುತ್ತವೆ.`,
          en: `Strong Natal Anchor: Chart leader ${heroPlanet} and supportive Yogi planet ${yogiPlanetLabel} reward your consistent effort across life.`,
          hi: `प्रबल जन्म आधार: प्रमुख ग्रह ${heroPlanet} और योगी ग्रह ${yogiPlanetLabel} आपकी ईमानदार मेहनत को निरंतर सफल बनाते हैं।`,
          mr: `मजबूत जन्म आधार: नायक ग्रह ${heroPlanet} आणि योगी ग्रह ${yogiPlanetLabel} तुमच्या सातत्यपूर्ण प्रयत्नांना यश देतात.`,
          te: `బలమైన జన్మ ఆధారం: నాయక గ్రహం ${heroPlanet} మరియు యోగి గ్రహం ${yogiPlanetLabel} మీ స్థిర ప్రయత్నాలకు అండగా ఉంటాయి.`,
          ta: `வலுவான பிறப்பு அடித்தளம்: நாயக கிரகம் ${heroPlanet} மற்றும் யோகி கிரகம் ${yogiPlanetLabel} உங்கள் முயற்சிகளுக்கு துணை நிற்கின்றன.`,
          ml: `ശക്തമായ ജന്മബലം: നായക ഗ്രഹം ${heroPlanet}-ഉം യോഗി ഗ്രഹം ${yogiPlanetLabel}-ഉം നിങ്ങളുടെ പ്രയത്നങ്ങൾക്ക് കരുത്തേകുന്നു.`,
        },
        lang
      )
    );
  }

  if (topSavEntries.length > 0) {
    const topStr = topSavEntries
      .map((e) => `${getHousePlainLabel7L(e.houseNum, lang, "")}`)
      .join(" • ");
    positivePoints.push(
      pick7(
        {
          kn: `ಅತ್ಯಂತ ಬಲಿಷ್ಠ ಜೀವನ ಕ್ಷೇತ್ರಗಳು: ${topStr} — ಇಲ್ಲಿ ನಿಮಗೆ ಸಹಜ ಪ್ರಗತಿ ಸುಲಭವಾಗಿ ಸಿಗುತ್ತದೆ.`,
          en: `Strongest Life Sectors: ${topStr} — areas where doors open naturally with solid support.`,
          hi: `सबसे मजबूत जीवन क्षेत्र: ${topStr} — यहाँ आपको सहज प्रगति और मजबूत सहयोग मिलता है।`,
          mr: `सर्वात मजबूत जीवन क्षेत्रे: ${topStr} — येथे तुम्हाला नैसर्गिक प्रगती आणि उत्तम साथ मिळते.`,
          te: `బలమైన జీవిత రంగాలు: ${topStr} — ఇక్కడ మీకు సహజంగా మంచి ఫలితాలు వస్తాయి.`,
          ta: `மிக வலுவான துறைகள்: ${topStr} — இங்கே உங்களுக்கு இயல்பாகவே நல்ல வளர்ச்சி கிடைக்கும்.`,
          ml: `ഏറ്റവും ശക്തമായ ജീവിത മേഖലകൾ: ${topStr} — ഇവിടെ സ്വാഭാവികമായ പുരോഗതി ലഭിക്കും.`,
        },
        lang
      )
    );
  }

  if (favTransits.length > 0) {
    positivePoints.push(
      pick7(
        {
          kn: `ಇಂದಿನ ಶುಭ ಗ್ರಹ ಬೆಂಬಲ: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
          en: `Helpful Sky Right Now: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
          hi: `आज का शुभ ग्रह सहयोग: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
          mr: `आजची शुभ ग्रह साथ: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
          te: `నేడు అనుకూల గ్రహాలు: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
          ta: `இன்று சாதகமான கிரகங்கள்: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
          ml: `ഇന്ന് അനുകൂല ഗ്രഹങ്ങൾ: ${favTransits.map((f) => `${f.planet} (${f.plainMeaning || f.rashiLabel})`).join(" • ")}`,
        },
        lang
      )
    );
  }

  if (bestYr) {
    positivePoints.push(
      pick7(
        {
          kn: `ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಅತ್ಯಂತ ಶುಭ ಕಾಲ: ${n(bestYr.gregorianRange)} — ಪ್ರಮುಖ ಕನಸುಗಳಿಗೆ ಹೃದಯದ ಬಲದೊಂದಿಗೆ ಮುನ್ನಡೆಯುವ ಸುಂದರ ಸಮಯ.`,
          en: `Brightest Peak Year Ahead: ${bestYr.gregorianRange} — a warm, uplifting window for your biggest life goals.`,
          hi: `आगामी ५ वर्षों का सबसे शुभ समय: ${n(bestYr.gregorianRange)} — बड़े सपनों को साकार करने का सुनहरा अवसर।`,
          mr: `पुढील ५ वर्षांतील सर्वोत्तम सुवर्ण काळ: ${n(bestYr.gregorianRange)} — मोठ्या स्वप्नांसाठी खूप अनुकूल वेळ.`,
          te: `వచ్చే 5 ఏళ్లలో అత్యంత శుభ సమయం: ${n(bestYr.gregorianRange)} — పెద్ద లక్ష్యాలకు అనుకూల కాలం.`,
          ta: `அடுத்த 5 ஆண்டுகளில் சிறந்த பொற்காலம்: ${n(bestYr.gregorianRange)} — பெரிய கனவுகளை நனவாக்கும் நேரம்.`,
          ml: `അടുത്ത 5 വർഷത്തെ ഏറ്റവും ശുഭകാലം: ${n(bestYr.gregorianRange)} — വലിയ ലക്ഷ്യങ്ങൾക്ക് അനുകൂല സമയം.`,
        },
        lang
      )
    );
  }

  // 8) HONEST NEGATIVE / CAUTION THINGS SECOND (Zero Sugarcoating!)
  const negativePoints: string[] = [];
  const maleficYogas = specificYogas.filter((y) => y.id === "chandra_mangala" || y.id === "kemadruma");
  const cautTransits = gochara.filter((g) => g.status === "caution");

  if (specificDoshas.length > 0) {
    negativePoints.push(
      pick7(
        {
          kn: `ಮನಸ್ಸಿಗೆ ಹಗುರವಾದ ಎಚ್ಚರಿಕೆಗಳು: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
          en: `Gentle Life Reminders: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
          hi: `सौम्य सावधानियाँ: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
          mr: `संयमाची नाजूक सूचना: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
          te: `చిన్న జాగ్రత్త సూచనలు: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
          ta: `மென்மையான கவனக் குறிப்பு: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
          ml: `സ്നേഹപൂർവ്വമായ കരുതലുകൾ: ${specificDoshas.map((d) => `${d.name} — ${d.lifeImpact}`).join(" • ")}`,
        },
        lang
      )
    );
  } else {
    negativePoints.push(
      pick7(
        {
          kn: `ದೊಡ್ಡ ದೋಷವಿಲ್ಲದಿದ್ದರೂ ಮನಸ್ಸಿಗೆ ಸಣ್ಣ ಎಚ್ಚರಿಕೆ: '${m25Core.storyCtx.maandiDomainAffected}' ವಿಚಾರದಲ್ಲಿ ಆತುರದಿಂದ ಹೆಜ್ಜೆ ಇಡದೆ, ಸ್ವಲ್ಪ ಶಾಂತವಾಗಿ ಯೋಚಿಸಿ ಮುಂದುವರಿದರೆ ಮನಃಶಾಂತಿ ಉಳಿಯುತ್ತದೆ.`,
          en: `No heavy Dosha burdens your chart — just stay gentle and unhurried around '${m25Core.storyCtx.maandiDomainAffected}' so impatience never clouds your peace.`,
          hi: `कोई बड़ा दोष नहीं है — बस '${m25Core.storyCtx.maandiDomainAffected}' से जुड़े फैसलों में जल्दबाज़ी न करें; शांत मन से सोचने पर हर बात आसान रहेगी।`,
          mr: `मोठा दोष नाही — फक्त '${m25Core.storyCtx.maandiDomainAffected}' संदर्भात घाईचे निर्णय न घेता शांतपणे पाऊल उचला.`,
          te: `పెద్ద దోషం లేదు — కేవలం '${m25Core.storyCtx.maandiDomainAffected}' విషయంలో తొందరపడకుండా ప్రశాంతంగా నిర్ణయం తీసుకుంటే చాలు.`,
          ta: `பெரிய தோஷம் இல்லை — '${m25Core.storyCtx.maandiDomainAffected}' விஷயத்தில் மட்டும் அவசரப்படாமல் அமைதியாகச் செயல்பட்டால் போதும்.`,
          ml: `വലിയ ദോഷങ്ങളൊന്നുമില്ല — '${m25Core.storyCtx.maandiDomainAffected}' കാര്യങ്ങളിൽ തിടുക്കമില്ലാതെ ശാന്തമായി തീരുമാനമെടുത്താൽ മതി.`,
        },
        lang
      )
    );
  }

  if (maleficYogas.length > 0) {
    negativePoints.push(`${maleficYogas.map((m) => `${m.name}: ${m.lifeMeaning}`).join(" • ")}`);
  }

  if (cautTransits.length > 0) {
    negativePoints.push(
      pick7(
        {
          kn: `ಇಂದಿನ ಸವಾಲಿನ ಗೋಚಾರ: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
          en: `Challenging Sky Transits Right Now: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
          hi: `आज की चुनौतीपूर्ण गोचर स्थिति: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
          mr: `आजची सावधगिरीची ग्रह स्थिती: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
          te: `నేడు జాగ్రత్త వహించాల్సిన గ్రహాలు: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
          ta: `இன்று கவனமாக இருக்க வேண்டிய கிரகங்கள்: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
          ml: `ഇന്ന് കരുതലോടെ നീങ്ങേണ്ട ഗ്രഹങ്ങൾ: ${cautTransits.map((c) => `${c.planet} — ${c.plainMeaning || c.rashiLabel}`).join(" • ")}`,
        },
        lang
      )
    );
  }

  if (cautionYr) {
    negativePoints.push(
      pick7(
        {
          kn: `ತಾಳ್ಮೆ ಬೇಕಾದ ವರ್ಷ: ${n(cautionYr.gregorianRange)} — ಈ ಸಮಯದಲ್ಲಿ ಆತುರದ ದೊಡ್ಡ ಸಾಲ ಅಥವಾ ಕೋಪದ ನಿರ್ಧಾರ ಬಿಟ್ಟು, ಶಾಂತವಾಗಿ ಆರೋಗ್ಯ ಮತ್ತು ಮನೆಯ ನೆಮ್ಮದಿ ಕಾಪಾಡಿಕೊಳ್ಳಿ.`,
          en: `Calm Planning Year: ${cautionYr.gregorianRange} invites steady budgeting, restful sleep, and zero rushed risks so your heart stays peaceful.`,
          hi: `धैर्य रखने का समय: ${n(cautionYr.gregorianRange)} — इस दौरान बड़े जोखिम या जल्दबाज़ी के फैसले टालकर सुकून और सेहत पर ध्यान दें।`,
          mr: `संयम ठेवण्याचा काळ: ${n(cautionYr.gregorianRange)} — या वर्षात घाईचे निर्णय व मोठे कर्ज टाळून शांत नियोजन करा.`,
          te: `ఓర్పు అవసరమైన సమయం: ${n(cautionYr.gregorianRange)} — పెద్ద రిస్క్‌లు లేదా తొందరపాటు నిర్ణయాలు వద్దని సూచన.`,
          ta: `பொறுமை காக்க வேண்டிய காலம்: ${n(cautionYr.gregorianRange)} — அவசர முடிவுகளைத் தவிர்த்து அமைதியாகச் செயல்படுங்கள்.`,
          ml: `ക്ഷമ പാലിക്കേണ്ട സമയം: ${n(cautionYr.gregorianRange)} — തിടുക്കത്തിലുള്ള തീരുമാനങ്ങളും വലിയ കടങ്ങളും ഒഴിവാക്കുക.`,
        },
        lang
      )
    );
  }

  const storyThemeOverview = pick7(
    {
      kn: `ಈ ಸಂಚಿಕೆ #${n(editionNumber)} '${categoryLabel}' ವಿಭಾಗದ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸಿದೆ. ಮುಂದೆ ಬರುವ ೩೬ ಪುಟಗಳಲ್ಲಿ ನಿಮ್ಮ ಬಾಲ್ಯದಿಂದ ಇಂದಿನವರೆಗೆ ಮತ್ತು ಮುಂದಿನ ೫ ವರ್ಷಗಳ ನಿಜವಾದ ಜೀವನ ಕಥೆಯನ್ನು ${author.name} ಅವರ ಶೈಲಿಯಲ್ಲಿ ನೋಡಲಿದ್ದೀರಿ.`,
      en: `Edition #${editionNumber} focuses specially on "${categoryLabel}". Across the 36 illustrated pages ahead, ${author.name} turns every real positive Blessing and every honest Caution in your chart into vivid scenes with real examples.`,
      hi: `यह अंक #${n(editionNumber)} विशेष रूप से '${categoryLabel}' विषय पर आधारित है। आगे के ३६ पृष्ठों में ${author.name} आपके हर सकारात्मक बल व हर चुनौती को उदाहरणों के साथ प्रस्तुत करते हैं।`,
      mr: `ही आवृत्ती #${n(editionNumber)} खास '${categoryLabel}' विषयावर केंद्रित आहे. पुढील ३६ पानांमध्ये ${author.name} प्रत्येक सकारात्मक बल आणि सावधानता उदाहरणांसह उलगडतात.`,
      te: `ఈ సంచిక #${n(editionNumber)} ముఖ్యంగా '${categoryLabel}' పై దృష్టి పెడుతుంది. తదుపరి 36 పేజీలలో మీ ప్రతి యోగం, దోషం మరియు 5 ఏళ్ల భవిష్యత్తు స్పష్టంగా ఉంటుంది.`,
      ta: `இந்தப் பதிப்பு #${n(editionNumber)} '${categoryLabel}' மையமாகக் கொண்டது. அடுத்து வரும் 36 பக்கங்களில் உங்கள் நன்மைகளும் சவால்களும் எளிய உதாரணங்களோடு விரிகின்றன.`,
      ml: `ഈ പതിപ്പ് #${n(editionNumber)} '${categoryLabel}' കേന്ദ്രീകരിച്ചാണ് ഒരുക്കിയിരിക്കുന്നത്. തുടർന്നുള്ള 36 പേജുകളിൽ നിങ്ങളുടെ എല്ലാ ശക്തികളും കരുതലുകളും ഉദാഹരണസഹിതം കാണാം.`,
    },
    lang
  );

  return {
    editionNumber,
    categoryLabel,
    author,
    superheroName,
    superheroOriginReason,
    prologueGreeting,
    storyThemeOverview,
    positiveLeadHeading: pick7(
      {
        kn: "೧. ಮೊದಲು ನಿಮ್ಮ ಬದುಕಿನ ಶುಭ ಶಕ್ತಿಗಳು ಮತ್ತು ಒಳ್ಳೆಯ ಅಂಶಗಳು",
        en: "1. Positive Highlights First — What Is Working Strongly in Your Favor",
        hi: "१. सबसे पहले आपके जीवन के सकारात्मक बल व शुभ पक्ष",
        mr: "१. सर्वप्रथम तुमच्या जीवनातील सकारात्मक गोष्टी व शुभ बळ",
        te: "1. ముందుగా మీ జీవితంలోని శుభ బలాలు & సానుకూల అంశాలు",
        ta: "1. முதலில் உங்கள் நேர்மறை பலங்கள் மற்றும் சுப அம்சங்கள்",
        ml: "1. ആദ്യം നിങ്ങളുടെ ജീവിതത്തിലെ ശുഭ ശക്തികളും ഗുണവശങ്ങളും",
      },
      lang
    ),
    positivePoints,
    negativeLeadHeading: pick7(
      {
        kn: "೨. ಈಗ ಪ್ರಾಮಾಣಿಕ ಎಚ್ಚರಿಕೆಗಳು, ದೋಷಗಳು ಮತ್ತು ಸವಾಲುಗಳು",
        en: "2. Honest Challenges Next — Watch-Out Zones & Negatives to Handle",
        hi: "२. अब ईमानदारी से चुनौतियाँ, कमियाँ व सावधानी बिंदु",
        mr: "२. आता प्रामाणिकपणे आव्हाने, अडचणी व काळजीचे मुद्दे",
        te: "2. ఇప్పుడు జాగ్రత్త పడాల్సిన సవాళ్ళు & ప్రతికూల అంశాలు",
        ta: "2. அடுத்து கவனிக்க வேண்டிய சவால்கள் மற்றும் எச்சரிக்கைகள்",
        ml: "2. ഇനി തുറന്നുപറയുന്ന വെല്ലുവിളികളും കരുതലുകളും",
      },
      lang
    ),
    negativePoints,
    specificYogasHeading: pick7(
      {
        kn: "✦ ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿರುವ ೧೦೦% ನಿಖರ ಯೋಗಗಳ ಪಟ್ಟಿ",
        en: "✦ 100% Chart-Verified Specific Yogas",
        hi: "✦ आपकी कुंडली के १००% सटीक योग",
        mr: "✦ तुमच्या पत्रिकेतील १००% अचूक योग",
        te: "✦ మీ జాతకంలోని 100% ఖచ్చితమైన యోగాలు",
        ta: "✦ உங்கள் ஜாதகத்தில் 100% துல்லிய யோகங்கள்",
        ml: "✦ നിങ്ങളുടെ ജാതകത്തിലെ 100% കൃത്യമായ യോഗങ്ങൾ",
      },
      lang
    ),
    specificYogas,
    noMajorYogaFallbackNote,
    specificDoshasHeading: pick7(
      {
        kn: "⚡ ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿರುವ ೧೦೦% ನಿಖರ ದೋಷಗಳು & ಪರಿಹಾರ",
        en: "⚡ 100% Chart-Verified Specific Doshas & Remedies",
        hi: "⚡ आपकी कुंडली के १००% सटीक दोष व समाधान",
        mr: "⚡ तुमच्या पत्रिकेतील १००% अचूक दोष व उपाय",
        te: "⚡ మీ జాతకంలోని 100% ఖచ్చితమైన దోషాలు & పరిహారాలు",
        ta: "⚡ உங்கள் ஜாதகத்தில் 100% துல்லிய தோஷங்கள் & தீர்வுகள்",
        ml: "⚡ നിങ്ങളുടെ ജാതകത്തിലെ 100% കൃത്യമായ ദോഷങ്ങളും പ്രതിവിധിയും",
      },
      lang
    ),
    specificDoshas,
    clearedDoshasSummary,
    enterComicCta: pick7(
      {
        kn: "📖 ಈಗ ಅನಿಮೇಟೆಡ್ ಕಾಮಿಕ್ ಪುಸ್ತಕಕ್ಕೆ ಪ್ರವೇಶಿಸಿ →",
        en: "📖 Enter Your Animated Comic Book →",
        hi: "📖 अब एनीमेटेड चित्रकथा पुस्तक में प्रवेश करें →",
        mr: "📖 आता अॅनिमेटेड चित्रकथा पुस्तकात प्रवेश करा →",
        te: "📖 ఇప్పుడు యానిమేటెడ్ చిత్రకథా పుస్తకంలోకి వెళ్ళండి →",
        ta: "📖 இப்போது அனிமேட்டட் சித்திரக் கதைக்குள் செல்லுங்கள் →",
        ml: "📖 ഇപ്പോൾ ആനിമേറ്റഡ് ചിത്രകഥാ പുസ്തകത്തിലേക്ക് പ്രവേശിക്കൂ →",
      },
      lang
    ),
  };
}

function heroTitleGenderWordKn(gender: "Male" | "Female", ageYears: number): string {
  if (ageYears < 13) return gender === "Female" ? "ಬಾಲಕಿ ನಾಯಕಿ" : "ಬಾಲ ವೀರ";
  if (ageYears < 20) return gender === "Female" ? "ತರುಣಿ ನಾಯಕಿ" : "ಯುವ ನಾಯಕ";
  return gender === "Female" ? "ಮಹಿಳಾ ವೀರಾಂಗನೆ" : "ಪುರುಷ ನಾಯಕ";
}
