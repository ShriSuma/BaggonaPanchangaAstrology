// Comprehensive 5-Language Transliteration Engine for Devotee Names

const NAME_DICTIONARY: Record<string, Record<string, string>> = {
  "vinayak": { kn: "ವಿನಾಯಕ್", hi: "विनायक", te: "వినాయక్", ta: "விநாயக", en: "Vinayak" },
  "vinayaka": { kn: "ವಿನಾಯಕ", hi: "विनायक", te: "వినాయక", ta: "விநாயக", en: "Vinayaka" },
  "vinayak shanti": { kn: "ವಿನಾಯಕ್ ಶಾಂತಿ", hi: "विनायक शांति", te: "వినాయక్ శాంతి", ta: "விநாயக சாந்தி", en: "Vinayak Shanthi" },
  "vinayaka shanti": { kn: "ವಿನಾಯಕ ಶಾಂತಿ", hi: "विनायक शांति", te: "వినాయక శాంతి", ta: "விநாயக சாந்தி", en: "Vinayaka Shanthi" },
  "haagoo": { kn: "ಹಾಗೂ", hi: "एवं", te: "మరియు", ta: "மற்றும்", en: "and" },
  "hagu": { kn: "ಹಾಗೂ", hi: "एवं", te: "మరియు", ta: "மற்றும்", en: "and" },
  "mattu": { kn: "ಮತ್ತು", hi: "तथा", te: "మరియు", ta: "மற்றும்", en: "and" },
  "and": { kn: "ಹಾಗೂ", hi: "एवं", te: "మరియు", ta: "மற்றும்", en: "and" },
  "&": { kn: "&", hi: "&", te: "&", ta: "&", en: "&" },
  "evam": { kn: "ಹಾಗೂ", hi: "एवं", te: "మరియు", ta: "மற்றும்", en: "and" },
  "tatha": { kn: "ಮತ್ತು", hi: "तथा", te: "మరియు", ta: "மற்றும்", en: "and" },
  "aur": { kn: "ಮತ್ತು", hi: "और", te: "మరియు", ta: "மற்றும்", en: "and" },
  "kirti": { kn: "ಕೀರ್ತಿ", hi: "कीर्ति", te: "కీర్తి", ta: "கீர்த்தி", en: "Kirti" },
  "keerthi": { kn: "ಕೀರ್ತಿ", hi: "कीर्ति", te: "కీర్తి", ta: "கீர்த்தி", en: "Keerthi" },
  "talpankar": { kn: "ತಲ್ಪಂಕರ್", hi: "तल्पंकर", te: "తల్పంకర్", ta: "தல்பங்கர்", en: "Talpankar" },
  "talpanakar": { kn: "ತಲ್ಪನಕರ್", hi: "तल्पनकर", te: "తల్పనకర్", ta: "தல்பனகர்", en: "Talpanakar" },
  "gowtam": { kn: "ಗೌತಮ್", hi: "गौतम", te: "గౌతమ్", ta: "கௌதம்", en: "Gowtam" },
  "gautam": { kn: "ಗೌತಮ್", hi: "गौतम", te: "గౌతమ్", ta: "கௌதம்", en: "Gautam" },
  "roja": { kn: "ರೋಜಾ", hi: "रोजा", te: "రోజా", ta: "ரோஜா", en: "Roja" },
  "swayam naik": { kn: "ಸ್ವಯಂ ನಾಯಕ್", hi: "स्वयं नायक", te: "స్వయం నాయక్", ta: "ஸ்வயம் நாயக்", en: "Swayam Naik" },
  "swayam": { kn: "ಸ್ವಯಂ", hi: "स्वयं", te: "స్వయం", ta: "ஸ்வயம்", en: "Swayam" },
  "naik": { kn: "ನಾಯಕ್", hi: "नायक", te: "నాయక్", ta: "நாயக்", en: "Naik" },
  "nayak": { kn: "ನಾಯಕ್", hi: "नायक", te: "నాయక్", ta: "நாயக்", en: "Nayak" },
  "manoj poornamath": { kn: "ಮನೋಜ್ ಪೂರ್ಣಮಠ", hi: "मनोज पूर्णमठ", te: "మనోజ్ పూర్ణమఠ", ta: "மனோஜ் பூரணமடா", en: "Manoj Poornamath" },
  "manoj purnamath": { kn: "ಮನೋಜ್ ಪೂರ್ಣಮಠ", hi: "मनोज पूर्णमठ", te: "మనోజ్ పూర్ణమఠ", ta: "மனோஜ் பூரணமடா", en: "Manoj Purnamath" },
  "manoj poornamatha": { kn: "ಮನೋಜ್ ಪೂರ್ಣಮಠ", hi: "मनोज पूर्णमठ", te: "మనోజ్ పూర్ణమఠ", ta: "மனோஜ் பூரணமடா", en: "Manoj Poornamatha" },
  "poornamath": { kn: "ಪೂರ್ಣಮಠ", hi: "पूर्णमठ", te: "పూర్ణమఠ", ta: "பூரணமடா", en: "Poornamath" },
  "purnamath": { kn: "ಪೂರ್ಣಮಠ", hi: "पूर्णमठ", te: "పూర్ణమఠ", ta: "பூரணமடா", en: "Purnamath" },
  "manoj": { kn: "ಮನೋಜ್", hi: "मनोज", te: "మనోజ్", ta: "மனோஜ்", en: "Manoj" },
  "poornamatha": { kn: "ಪೂರ್ಣಮಠ", hi: "पूर्णमठ", te: "పూర్ణమఠ", ta: "பூரணமடா", en: "Poornamatha" },
  "dileep hiregange": { kn: "ದಿಲೀಪ್ ಹಿರೇಗಂಗೆ", hi: "दिलीप हिरेगंगे", te: "దిలీప్ హిరేగంగె", ta: "தில்லீப் ஹிரேகங்கே", en: "Dileep Hiregange" },
  "dilip hiregange": { kn: "ದಿಲೀಪ್ ಹಿರೇಗಂಗೆ", hi: "दिलीप हिरेगंगे", te: "దిలీప్ హిరేగంగె", ta: "தில்லீப் ஹிரேகங்கே", en: "Dilip Hiregange" },
  "dileep": { kn: "ದಿಲೀಪ್", hi: "दिलीप", te: "దిలీప్", ta: "தில்லீப்", en: "Dileep" },
  "hiregange": { kn: "ಹಿರೇಗಂಗೆ", hi: "हिरेगंगे", te: "హిరేగంగె", ta: "ஹிரேகங்கே", en: "Hiregange" },
  "dilip pujari": { kn: "ದಿಲೀಪ್ ಪೂಜಾರಿ", hi: "दिलीप पुजारी", te: "దిలీప్ పూజారి", ta: "தில்லீப் பூஜாரி", en: "Dilip Pujari" },
  "dilip": { kn: "ದಿಲೀಪ್", hi: "दिलीप", te: "దిలీప్", ta: "தில்லீப்", en: "Dilip" },
  "pujari": { kn: "ಪೂಜಾರಿ", hi: "पुजारी", te: "పూజారి", ta: "பூஜாரி", en: "Pujari" },
  "pramod kudgi": { kn: "ಪ್ರಮೋದ್ ಕುಡ್ಗಿ", hi: "प्रमोद कुड्गी", te: "ప్రమోద్ కుడ్గి", ta: "பிரமோத் குட்கி", en: "Pramod Kudgi" },
  "pramod kodgi": { kn: "ಪ್ರಮೋದ್ ಕೊಡ್ಗಿ", hi: "प्रमोद कोडगी", te: "ప్రమోద్ కొడ్గి", ta: "பிரமோத் கொட்கி", en: "Pramod Kodgi" },
  "pramod kodigi": { kn: "ಪ್ರಮೋದ್ ಕೊಡಿಗಿ", hi: "प्रमोद कोडिगी", te: "ప్రమోద్ కొడిగి", ta: "பிரமோத் கொடிகீ", en: "Pramod Kodigi" },
  "pramod": { kn: "ಪ್ರಮೋದ್", hi: "प्रमोद", te: "ప్రమోద్", ta: "பிரமோத்", en: "Pramod" },
  "kudgi": { kn: "ಕುಡ್ಗಿ", hi: "कुड्गी", te: "కుడ్గి", ta: "குட்கி", en: "Kudgi" },
  "shreeram pandit": { kn: "ಶ್ರೀರಾಮ ಪಂಡಿತ್", hi: "श्रीराम पंडित", te: "శ్రీరామ్ పండిట్", ta: "ஸ்ரீராம் பண்டிட்", en: "Shreeram Pandit" },
  "chaitanya pandit": { kn: "ಚೈತನ್ಯ ಪಂಡಿತ್", hi: "चैतन्य पंडित", te: "చైతన్య పండిట్", ta: "சைதன்ய பண்டிட்", en: "Chaitanya Pandit" },
  "ravi jambe": { kn: "ರವಿ ಜಂಬೆ", hi: "रवि जंबे", te: "రవి జంబె", ta: "ரவி ஜம்பே", en: "Ravi Jambe" },
  "ravi": { kn: "ರವಿ", hi: "रवि", te: "రవి", ta: "ரவி", en: "Ravi" },
  "jambe": { kn: "ಜಂಬೆ", hi: "जंबे", te: "జంబె", ta: "ஜம்பே", en: "Jambe" },
  "shreeram": { kn: "ಶ್ರೀರಾಮ", hi: "श्रीराम", te: "శ్రీరామ్", ta: "ஸ்ரீராம்", en: "Shreeram" },
  "pandit": { kn: "ಪಂಡಿತ್", hi: "पंडित", te: "పండిట్", ta: "பண்டிட்", en: "Pandit" },
  "purohit": { kn: "ಪುರೋಹಿತ", hi: "पुरोहित", te: "పురోహితుడు", ta: "புரோகிதர்", en: "Purohit" },
  "archak": { kn: "ಅರ್ಚಕ", hi: "अर्चक", te: "అర్చకుడు", ta: "அர்ச்சகர்", en: "Archak" },
  "archaka": { kn: "ಅರ್ಚಕ", hi: "अर्चक", te: "అర్చకుడు", ta: "அர்ச்சகர்", en: "Archaka" },
  "shastri": { kn: "ಶಾಸ್ತ್ರಿ", hi: "शास्त्री", te: "శాస్త్రి", ta: "சாஸ்திரி", en: "Shastri" },
  "gokarna": { kn: "ಗೋಕರ್ಣ", hi: "गोकर्ण", te: "గోకర్ణ", ta: "கோகர்ணா", en: "Gokarna" },
  "narayana bali": { kn: "ನಾರಾಯಣ ಬಲಿ", hi: "नारायण बलि", te: "నారాయణ బలి", ta: "நாராயண பலி", en: "Narayana Bali" },
  "narayana": { kn: "ನಾರಾಯಣ", hi: "नारायण", te: "నారాయణ", ta: "நாராயண", en: "Narayana" },
  "bali": { kn: "ಬಲಿ", hi: "बलि", te: "బలి", ta: "பலி", en: "Bali" },
  "tripindi shradha": { kn: "ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ", hi: "त्रिपिंडी श्राद्ध", te: "త్రిపిండి శ్రాద్ధము", ta: "திரிபிண்டி ஸ்ராத்தம்", en: "Tripindi Shradha" },
  "tripindi shraddha": { kn: "ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ", hi: "त्रिपिंडी श्राद्ध", te: "త్రిపిండి శ్రాద్ధము", ta: "திரிபிண்டி ஸ்ராத்தம்", en: "Tripindi Shraddha" },
  "tripindi": { kn: "ತ್ರಿಪಿಂಡಿ", hi: "त्रिपिंडी", te: "త్రిపిండి", ta: "திரிபிண்டி", en: "Tripindi" },
  "shradha": { kn: "ಶ್ರಾದ್ಧ", hi: "श्राद्ध", te: "శ్రాద్ధము", ta: "ஸ்ராத்தம்", en: "Shradha" },
  "shraddha": { kn: "ಶ್ರಾದ್ಧ", hi: "श्राद्ध", te: "శ్రాద్ధము", ta: "ஸ்ராத்தம்", en: "Shraddha" },
  "rudrabhisheka": { kn: "ರುದ್ರಾಭಿಷೇಕ", hi: "रुद्राभिषेक", te: "రుద్రాభిషేకము", ta: "ருத்ராபிஷேகம்", en: "Rudrabhisheka" },
  "rudrabhishek": { kn: "ರುದ್ರಾಭಿಷೇಕ", hi: "रुद्राभिषेक", te: "రుద్రాభిషేకము", ta: "ருத்ராபிஷேகம்", en: "Rudrabhishek" },
  "pooja": { kn: "ಪೂಜೆ", hi: "पूजा", te: "పూజ", ta: "பூஜை", en: "Pooja" },
  "puja": { kn: "ಪೂಜೆ", hi: "पूजा", te: "పూజ", ta: "பூஜை", en: "Puja" },
  "pooje": { kn: "ಪೂಜೆ", hi: "पूजा", te: "పూజ", ta: "பூஜை", en: "Pooja" },
  "homa": { kn: "ಹೋಮ", hi: "होम", te: "హోమం", ta: "ஹோமம்", en: "Homa" },
  "homam": { kn: "ಹೋಮ", hi: "होम", te: "హోమం", ta: "ஹோமம்", en: "Homam" },
  "havana": { kn: "ಹವನ", hi: "हवन", te: "హవనం", ta: "ஹவனம்", en: "Havana" },
  "havan": { kn: "ಹವನ", hi: "हवन", te: "హవనం", ta: "ஹவனம்", en: "Havan" },
  "shanti": { kn: "ಶಾಂತಿ", hi: "शांति", te: "శాంతి", ta: "சாந்தி", en: "Shanti" },
  "shanthi": { kn: "ಶಾಂತಿ", hi: "शांति", te: "శాంతి", ta: "சாந்தி", en: "Shanthi" },
  "vrata": { kn: "ವ್ರತ", hi: "व्रत", te: "వ్రతం", ta: "விரதம்", en: "Vrata" },
  "vratha": { kn: "ವ್ರತ", hi: "व्रत", te: "వ్రతం", ta: "விரதம்", en: "Vratha" },
  "vratham": { kn: "ವ್ರತ", hi: "व्रत", te: "వ్రతం", ta: "விரதம்", en: "Vratham" },
  "sankalpa": { kn: "ಸಂಕಲ್ಪ", hi: "संकल्प", te: "సంకల్పం", ta: "சங்கல்பம்", en: "Sankalpa" },
  "sankalpam": { kn: "ಸಂಕಲ್ಪ", hi: "संकल्प", te: "సంకల్పం", ta: "சங்கல்பம்", en: "Sankalpam" },
  "seva": { kn: "ಸೇವೆ", hi: "सेवा", te: "సేవ", ta: "சேவை", en: "Seva" },
  "seve": { kn: "ಸೇವೆ", hi: "सेवा", te: "సేవ", ta: "சேவை", en: "Seva" },
  "abhisheka": { kn: "ಅಭಿಷೇಕ", hi: "अभिषेक", te: "అభిషేకం", ta: "அபிஷேகம்", en: "Abhisheka" },
  "abhishekam": { kn: "ಅಭಿಷೇಕ", hi: "अभिषेक", te: "అభిషేకం", ta: "அபிஷேகம்", en: "Abhishekam" },
  "archana": { kn: "ಅರ್ಚನೆ", hi: "अर्चना", te: "అర్చన", ta: "அர்ச்சனை", en: "Archana" },
  "archane": { kn: "ಅರ್ಚನೆ", hi: "अर्चना", te: "అర్చన", ta: "அர்ச்சனை", en: "Archana" },
  "pretoddhara": { kn: "ಪ್ರೇತೋದ್ಧಾರ", hi: "प्रेतोद्धार", te: "ప్రేతోద్ధార", ta: "பிரேதோத்தார", en: "Pretoddhara" },
  "pretoddhara shanti": { kn: "ಪ್ರೇತೋದ್ಧಾರ ಶಾಂತಿ", hi: "प्रेतोद्धार शांति", te: "ప్రేతోద్ధార శాంతి", ta: "பிரேதோத்தார சாந்தி", en: "Pretoddhara Shanti" },
  "satyanarayana": { kn: "ಸತ್ಯನಾರಾಯಣ", hi: "सत्यनारायण", te: "సత్యనారాయణ", ta: "சத்தியநாராயண", en: "Satyanarayana" },
  "satyanarayana pooja": { kn: "ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ", hi: "सत्यनारायण पूजा", te: "సత్యనారాయణ పూజ", ta: "சத்தியநாராயண பூஜை", en: "Satyanarayana Pooja" },
  "satyanarayana puja": { kn: "ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ", hi: "सत्यनारायण पूजा", te: "సత్యనారాయణ పూజ", ta: "சத்தியநாராயண பூஜை", en: "Satyanarayana Puja" },
  "ganapati": { kn: "ಗಣಪತಿ", hi: "गणपति", te: "గణపతి", ta: "கணபதி", en: "Ganapati" },
  "ganapathi": { kn: "ಗಣಪತಿ", hi: "गणपति", te: "గణపతి", ta: "கணபதி", en: "Ganapathi" },
  "ganapati homa": { kn: "ಗಣಪತಿ ಹೋಮ", hi: "गणपति होम", te: "గణపతి హోమం", ta: "கணபதி ஹோமம்", en: "Ganapati Homa" },
  "ganapathi homa": { kn: "ಗಣಪತಿ ಹೋಮ", hi: "गणपति होम", te: "గణపతి హోమం", ta: "கணபதி ஹோமம்", en: "Ganapathi Homa" },
  "lakshmi": { kn: "ಲಕ್ಷ್ಮಿ", hi: "लक्ष्मी", te: "లక్ష్మి", ta: "லக்ஷ்மி", en: "Lakshmi" },
  "mahalakshmi": { kn: "ಮಹಾಲಕ್ಷ್ಮಿ", hi: "महालक्ष्मी", te: "మహాలక్ష్మి", ta: "மகாலக்ஷ்மி", en: "Mahalakshmi" },
  "mahalakshmi pooja": { kn: "ಮಹಾಲಕ್ಷ್ಮಿ ಪೂಜೆ", hi: "महालक्ष्मी पूजा", te: "మహాలక్ష్మి పూజ", ta: "மகாலக்ஷ்மி பூஜை", en: "Mahalakshmi Pooja" },
  "varamahalakshmi": { kn: "ವರಮಹಾಲಕ್ಷ್ಮಿ", hi: "वरमहालक्ष्मी", te: "వరమహాలక్ష్మి", ta: "வரமகாலக்ஷ்மி", en: "Varamahalakshmi" },
  "varamahalakshmi vrata": { kn: "ವರಮಹಾಲಕ್ಷ್ಮಿ ವ್ರತ", hi: "वरमहालक्ष्मी व्रत", te: "వరమహాలక్ష్మి వ్రతం", ta: "வரமகாலக்ஷ்மி விரதம்", en: "Varamahalakshmi Vrata" },
  "varamahalakshmi vratha": { kn: "ವರಮಹಾಲಕ್ಷ್ಮಿ ವ್ರತ", hi: "वरमहालक्ष्मी व्रत", te: "వరమహాలక్ష్మి వ్రతం", ta: "வரமகாலக்ஷ்மி விரதம்", en: "Varamahalakshmi Vratha" },
  "chandi": { kn: "ಚಂಡಿ", hi: "चंडी", te: "చండీ", ta: "சண்டி", en: "Chandi" },
  "chandika": { kn: "ಚಂಡಿಕಾ", hi: "चंडिका", te: "చండికా", ta: "சண்டிகா", en: "Chandika" },
  "chandi homa": { kn: "ಚಂಡಿ ಹೋಮ", hi: "चंडी होम", te: "చండీ హోమం", ta: "சண்டி ஹோமம்", en: "Chandi Homa" },
  "navagraha": { kn: "ನವಗ್ರಹ", hi: "नवग्रह", te: "నవగ్రహ", ta: "நவகிரக", en: "Navagraha" },
  "navagraha shanti": { kn: "ನವಗ್ರಹ ಶಾಂತಿ", hi: "नवग्रह शांति", te: "నవగ్రహ శాంతి", ta: "நவகிரக சாந்தி", en: "Navagraha Shanti" },
  "mrityunjaya": { kn: "ಮೃತ್ಯುಂಜಯ", hi: "मृत्युंजय", te: "మృత్యుంజయ", ta: "மிருத்யுஞ்ஜய", en: "Mrityunjaya" },
  "maha mrityunjaya": { kn: "ಮಹಾ ಮೃತ್ಯುಂಜಯ", hi: "महा मृत्युंजय", te: "మహా మృత్యుంజయ", ta: "மகா மிருத்யுஞ்ஜய", en: "Maha Mrityunjaya" },
  "mrityunjaya homa": { kn: "ಮೃತ್ಯುಂಜಯ ಹೋಮ", hi: "मृत्युंजय होम", te: "మృత్యుంజయ హోమం", ta: "மிருத்யுஞ்ஜய ஹோமம்", en: "Mrityunjaya Homa" },
  "kuja": { kn: "ಕುಜ", hi: "कुज", te: "కుజ", ta: "செவ்வாய்", en: "Kuja" },
  "kuja shanti": { kn: "ಕುಜ ಶಾಂತಿ", hi: "कुज शांति", te: "కుజ శాంతి", ta: "செவ்வாய் சாந்தி", en: "Kuja Shanti" },
  "rahu": { kn: "ರಾಹು", hi: "राहु", te: "రాహు", ta: "ராகு", en: "Rahu" },
  "ketu": { kn: "ಕೇತು", hi: "केतु", te: "కేతు", ta: "கேது", en: "Ketu" },
  "brihaspati": { kn: "ಬೃಹಸ್ಪತಿ", hi: "बृहस्पति", te: "బృహస్పతి", ta: "பிரகஸ்பதி", en: "Brihaspati" },
  "sudarshana": { kn: "ಸುದರ್ಶನ", hi: "सुदर्शन", te: "సుదర్శన", ta: "சுதர்சன", en: "Sudarshana" },
  "sudarshana homa": { kn: "ಸುದರ್ಶನ ಹೋಮ", hi: "सुदर्शन होम", te: "సుదర్శన హోమం", ta: "சுதர்சன ஹோமம்", en: "Sudarshana Homa" },
  "narasimha": { kn: "ನರಸಿಂಹ", hi: "नृसिंह", te: "నరసింహ", ta: "நரசிம்ம", en: "Narasimha" },
  "ayushya": { kn: "ಆಯುಷ್ಯ", hi: "आयुष्य", te: "ఆయుష్య", ta: "ஆயுஷ்ய", en: "Ayushya" },
  "ayushya homa": { kn: "ಆಯುಷ್ಯ ಹೋಮ", hi: "आयुष्य होम", te: "ఆయుష్య హోమం", ta: "ஆயுஷ்ய ஹோமம்", en: "Ayushya Homa" },
  "dhanvantari": { kn: "ಧನ್ವಂತರಿ", hi: "धन्वंतरि", te: "ధన్వంతరి", ta: "தன்வந்திரி", en: "Dhanvantari" },
  "dhanvantari homa": { kn: "ಧನ್ವಂತರಿ ಹೋಮ", hi: "धन्वंतरि होम", te: "ధన్వంతరి హోమం", ta: "தன்வந்திரி ஹோமம்", en: "Dhanvantari Homa" },
  "kalasarpa": { kn: "ಕಾಲಸರ್ಪ", hi: "कालसर्प", te: "కాలసర్ప", ta: "காலசர்ப்ப", en: "Kalasarpa" },
  "kalasarpa shanti": { kn: "ಕಾಲಸರ್ಪ ಶಾಂತಿ", hi: "कालसर्प शांति", te: "కాలసర్ప శాంతి", ta: "காலசர்ப்ப சாந்தி", en: "Kalasarpa Shanti" },
  "sarpa samskara": { kn: "ಸರ್ಪ ಸಂಸ್ಕಾರ", hi: "सर्प संस्कार", te: "సర్ప సంస్కారం", ta: "சர்ப்ப சம்ஸ்காரம்", en: "Sarpa Samskara" },
  "sarpasamskara": { kn: "ಸರ್ಪ ಸಂಸ್ಕಾರ", hi: "सर्प संस्कार", te: "సర్ప సంస్కారం", ta: "சர்ப்ப சம்ஸ்காரம்", en: "Sarpasamskara" },
  "vastu": { kn: "ವಾಸ್ತು", hi: "वास्तु", te: "వాస్తు", ta: "வாஸ்து", en: "Vastu" },
  "vastu shanti": { kn: "ವಾಸ್ತು ಶಾಂತಿ", hi: "वास्तु शांति", te: "వాస్తు శాంతి", ta: "வாஸ்து சாந்தி", en: "Vastu Shanti" },
  "vastu pooja": { kn: "ವಾಸ್ತು ಪೂಜೆ", hi: "वास्तु पूजा", te: "వాస్తు పూజ", ta: "வாஸ்து பூஜை", en: "Vastu Pooja" },
  "pinda pradana": { kn: "ಪಿಂಡ ಪ್ರದಾನ", hi: "पिंड प्रदान", te: "పిండ ప్రదానం", ta: "பிண்ட பிரதானம்", en: "Pinda Pradana" },
  "pinda": { kn: "ಪಿಂಡ", hi: "पिंड", te: "పిండ", ta: "பிண்ட", en: "Pinda" },
  "pradana": { kn: "ಪ್ರದಾನ", hi: "प्रदान", te: "ప్రదానం", ta: "பிரதானம்", en: "Pradana" },
  "tarpanam": { kn: "ತರ್ಪಣ", hi: "तर्पण", te: "తర్పణం", ta: "தர்பணம்", en: "Tarpanam" },
  "tarpana": { kn: "ತರ್ಪಣ", hi: "तर्पण", te: "తర్పణం", ta: "தர்பணம்", en: "Tarpana" },
  "swayamvara": { kn: "ಸ್ವಯಂವರ", hi: "स्वयंवर", te: "స్వయంవర", ta: "சுயம்வர", en: "Swayamvara" },
  "santana": { kn: "ಸಂತಾನ", hi: "संतान", te: "సంతాన", ta: "சந்தான", en: "Santana" },
  "santana gopala": { kn: "ಸಂತಾನ ಗೋಪಾಲ", hi: "संतान गोपाल", te: "సంతాన గోపాల", ta: "சந்தான கோபால", en: "Santana Gopala" },
  "tilahavana": { kn: "ತಿಲಹವನ", hi: "तिलहवन", te: "తిలహవనం", ta: "திலஹவனம்", en: "Tilahavana" },
  "ashlesha bali": { kn: "ಆಶ್ಲೇಷಾ ಬಲಿ", hi: "आश्लेषा बलि", te: "ఆశ్లేషా బలి", ta: "ஆயில்ய பலி", en: "Ashlesha Bali" },
  "shani shanti": { kn: "ಶನಿ ಶಾಂತಿ", hi: "शनि शांति", te: "శని శాంతి", ta: "சனி சாந்தி", en: "Shani Shanti" },
  "maha pooja": { kn: "ಮಹಾಪೂಜೆ", hi: "महापूजा", te: "మహాపూజ", ta: "மகாபூஜை", en: "Maha Pooja" },
  "mahapooja": { kn: "ಮಹಾಪೂಜೆ", hi: "महापूजा", te: "మహాపూజ", ta: "மகாபூஜை", en: "Mahapooja" },
  "vishesha": { kn: "ವಿಶೇಷ", hi: "विशेष", te: "విశేష", ta: "விசேஷ", en: "Vishesha" },
  "ishtartha": { kn: "ಇಷ್ಟಾರ್ಥ", hi: "इष्टार्थ", te: "ఇష్టార్థ", ta: "இஷ்டார்த்த", en: "Ishtartha" },
  "kavacha": { kn: "ಕವಚ", hi: "कवच", te: "కవచం", ta: "கவசம்", en: "Kavacha" },
  "anugraha": { kn: "ಅನುಗ್ರಹ", hi: "अनुग्रह", te: "అనుగ్రహం", ta: "அனுக்ரஹம்", en: "Anugraha" },
  "ashirvada": { kn: "ಆಶೀರ್ವಾದ", hi: "आशीर्वाद", te: "ఆశీర్వాదం", ta: "ஆசீர்வாதம்", en: "Ashirvada" },
  "devotee": { kn: "ಭಕ್ತರು", hi: "भक्त", te: "భక్తుడు", ta: "பக்தர்", en: "Devotee" },
  "kumar": { kn: "ಕುಮಾರ್", hi: "कुमार", te: "కుమార్", ta: "குமார்", en: "Kumar" },
  "sharma": { kn: "ಶರ್ಮಾ", hi: "शर्मा", te: "శర్మ", ta: "சர்மா", en: "Sharma" },
  "rao": { kn: "ರಾವ್", hi: "राव", te: "రావు", ta: "ராவ்", en: "Rao" },
  "bhat": { kn: "ಭಟ್", hi: "भट्ट", te: "భట్", ta: "பட்", en: "Bhat" },
  "bhatt": { kn: "ಭಟ್", hi: "भट्ट", te: "భట్", ta: "பட்", ml: "ഭട്ട്", en: "Bhatt" },
  "hegde": { kn: "ಹೆಗ್ಡೆ", hi: "हेगड़े", te: "హెగ్డే", ta: "ஹெக்டே", en: "Hegde" },
  "gowda": { kn: "ಗೌಡ", hi: "गौड़ा", te: "గౌడ", ta: "கவுடா", en: "Gowda" },
  "naidu": { kn: "ನಾಯ್ಡು", hi: "नायडू", te: "నాయుడు", ta: "நாயுடு", en: "Naidu" },
  "reddy": { kn: "ರೆಡ್ಡಿ", hi: "रेड्डी", te: "రెడ్డి", ta: "ரெட்டி", en: "Reddy" },
  "patil": { kn: "ಪಾಟೀಲ್", hi: "पाटील", te: "పాటీల్", ta: "பாட்டீல்", en: "Patil" },
  "joshi": { kn: "ಜೋಶಿ", hi: "जोशी", te: "జోషి", ta: "ஜோஷி", en: "Joshi" },
  "kulkarni": { kn: "ಕುಲಕರ್ಣಿ", hi: "कुलकर्णी", te: "కులకర్ణి", ta: "குல்கர்னி", en: "Kulkarni" },
  "ramesh": { kn: "ರಮೇಶ್", hi: "रमेश", te: "రమేష్", ta: "ரமேஷ்", en: "Ramesh" },
  "suresh": { kn: "ಸುರೇಶ್", hi: "सुरेश", te: "సురేష్", ta: "சுரேஷ்", en: "Suresh" },
  "ganesh": { kn: "ಗಣೇಶ್", hi: "गणेश", te: "గణేష్", ta: "கணேஷ்", en: "Ganesh" },
  "mahesh": { kn: "ಮಹೇಶ್", hi: "महेश", te: "మహేష్", ta: "மகேஷ்", en: "Mahesh" },
  "dinesh": { kn: "ದಿನೇಶ್", hi: "दिनेश", te: "దినేష్", ta: "தமேஷ்", en: "Dinesh" },
  "rajesh": { kn: "ರಾಜೇಶ್", hi: "राजेश", te: "రాజేష్", ta: "ராஜேஷ்", en: "Rajesh" },
  "vijay": { kn: "ವಿಜಯ್", hi: "विजय", te: "విజయ్", ta: "விஜய்", en: "Vijay" },
  "ajay": { kn: "ಅಜಯ್", hi: "अजय", te: "అజయ్", ta: "அஜய்", en: "Ajay" },
  "sanjay": { kn: "ಸಂಜಯ್", hi: "संजय", te: "సంజయ్", ta: "சஞ்சய்", en: "Sanjay" },
  "anil": { kn: "ಅನಿಲ್", hi: "अनिल", te: "అనిల్", ta: "அனில்", en: "Anil" },
  "sunil": { kn: "ಸುನಿಲ್", hi: "सुनील", te: "సునీల్", ta: "சுனில்", en: "Sunil" },
  "praveen": { kn: "ಪ್ರವೀಣ್", hi: "प्रवीण", te: "ప్రవీణ్", ta: "பிரவீன்", en: "Praveen" },
  "naveen": { kn: "ನವೀನ್", hi: "नवीन", te: "నవీన్", ta: "நவீன்", en: "Naveen" },
  "karthik": { kn: "ಕಾರ್ತಿಕ್", hi: "कार्तिक", te: "కార్తీక్", ta: "கார்த்திக்", en: "Karthik" },
  "deepak": { kn: "ದೀಪಕ್", hi: "दीपक", te: "దీపక్", ta: "தீபக்", en: "Deepak" },
  "manjushree": { kn: "ಮಂಜುಶ್ರೀ", hi: "मंजूश्री", te: "మంజుశ్రీ", ta: "மஞ்சுஸ்ரீ", en: "Manjushree" },
  "manjushri": { kn: "ಮಂಜುಶ್ರೀ", hi: "मंजूश्री", te: "మంజుశ్రీ", ta: "மஞ்சுஸ்ரீ", en: "Manjushri" },
  "manju shree": { kn: "ಮಂಜುಶ್ರೀ", hi: "मंजूश्री", te: "మంజుశ్రీ", ta: "மஞ்சுஸ்ரீ", en: "Manju Shree" },
  "manju shri": { kn: "ಮಂಜುಶ್ರೀ", hi: "मंजूश्री", te: "మంజుశ్రీ", ta: "மஞ்சுஸ்ரீ", en: "Manju Shri" },
  "manju": { kn: "ಮಂಜು", hi: "मंजू", te: "మంజు", ta: "மஞ்சு", en: "Manju" },
  "manjula": { kn: "ಮಂಜುಳಾ", hi: "मंजुला", te: "మంజుల", ta: "மஞ்சுளா", en: "Manjula" },
  "manjunatha": { kn: "ಮಂಜುನಾಥ", hi: "मंजूनाथ", te: "మంజునాథ", ta: "மஞ்சுநாத", en: "Manjunatha" },
  "manjunath": { kn: "ಮಂಜುನಾಥ್", hi: "मंजूनाथ", te: "మంజునాథ్", ta: "மஞ்சுநாத்", en: "Manjunath" },
  "venkatesh": { kn: "ವೆಂಕಟೇಶ್", hi: "वेंकटेश", te: "వెంకటేష్", ta: "வெங்கடேஷ்", en: "Venkatesh" },
  "vasishtha": { kn: "ವಸಿಷ್ಠ", hi: "वशिष्ठ", te: "వసిష్ఠ", ta: "வசிஷ்டர்", en: "Vasishtha" },
  "vashishtha": { kn: "ವಸಿಷ್ಠ", hi: "वशिष्ठ", te: "వసిష్ఠ", ta: "வசிஷ்டர்", en: "Vashishtha" },
  "vashistha": { kn: "ವಸಿಷ್ಠ", hi: "वशिष्ठ", te: "వసిష్ఠ", ta: "வசிஷ்டர்", en: "Vashistha" },
  "vasistha": { kn: "ವಸಿಷ್ಠ", hi: "वशिष्ठ", te: "వసిష్ఠ", ta: "வசிஷ்டர்", en: "Vasistha" },
  "vasishta": { kn: "ವಸಿಷ್ಠ", hi: "वशिष्ठ", te: "వసిష్ఠ", ta: "வசிஷ்டர்", en: "Vasishta" },
  "vashishta": { kn: "ವಸಿಷ್ಠ", hi: "वशिष्ठ", te: "వసిష్ఠ", ta: "வசிஷ்டர்", en: "Vashishta" },
  "kashyapa": { kn: "ಕಾಶ್ಯಪ", hi: "काश्यप", te: "కాశ్యప", ta: "காஸ்யப", en: "Kashyapa" },
  "kashyap": { kn: "ಕಾಶ್ಯಪ", hi: "काश्यप", te: "కాశ్యప", ta: "காஸ்யப", en: "Kashyap" },
  "bharadwaja": { kn: "ಭಾರದ್ವಾಜ", hi: "भरद्वाज", te: "భారద్వాజ", ta: "பரத்வாஜ", en: "Bharadwaja" },
  "bharadwaj": { kn: "ಭಾರದ್ವಾಜ", hi: "भरद्वाज", te: "భారద్వాజ", ta: "பரத்வாஜ", en: "Bharadwaj" },
  "gautama": { kn: "ಗೌತಮ", hi: "गौतम", te: "గౌతమ", ta: "கௌதம", en: "Gautama" },
  "vishwamitra": { kn: "ವಿಶ್ವಾಮಿತ್ರ", hi: "विश्वामित्र", te: "విశ్వామిత్ర", ta: "விஸ்வாமித்திரர்", en: "Vishwamitra" },
  "viswamitra": { kn: "ವಿಶ್ವಾಮಿತ್ರ", hi: "विश्वामित्र", te: "విశ్వామిత్ర", ta: "விஸ்வாமித்திரர்", en: "Viswamitra" },
  "jamadagni": { kn: "ಜಮದಗ್ನಿ", hi: "जमदग्नि", te: "జమదగ్ని", ta: "ஜமதக்னி", en: "Jamadagni" },
  "atri": { kn: "ಅತ್ರಿ", hi: "अत्रि", te: "అత్రి", ta: "அத்ரி", en: "Atri" },
  "agastya": { kn: "ಅಗಸ್ತ್ಯ", hi: "अगस्त्य", te: "అగస్త్య", ta: "அகஸ்தியர்", en: "Agastya" },
  "harita": { kn: "ಹರೀತ", hi: "हरीत", te: "హరీత", ta: "ஹரித", en: "Harita" },
  "srivatsa": { kn: "ಶ್ರೀವತ್ಸ", hi: "श्रीवत्स", te: "శ్రీవత్స", ta: "ஸ்ரீவத்ச", en: "Srivatsa" },
  "shrivatsa": { kn: "ಶ್ರೀವತ್ಸ", hi: "श्रीवत्स", te: "శ్రీవత్స", ta: "ஸ்ரீவத்ச", en: "Shrivatsa" },
  "shandilya": { kn: "ಶಾಂಡಿಲ್ಯ", hi: "शांडिल्य", te: "శాండిల్య", ta: "சாண்டில்ய", en: "Shandilya" },
  "sandilya": { kn: "ಶಾಂಡಿಲ್ಯ", hi: "शांडिल्य", te: "శాండిల్య", ta: "சாண்டில்ய", en: "Sandilya" },
  // Holy Places in Gokarna
  "kotiteertha": { kn: "ಕೋಟಿತೀರ್ಥ", hi: "कोटितीर्थ", te: "కోటితీర్థం", ta: "கோடிதீர்த்தம்", en: "Kotiteertha" },
  "koti teertha": { kn: "ಕೋಟಿತೀರ್ಥ", hi: "कोटितीर्थ", te: "కోటితీర్థం", ta: "கோடிதீர்த்தம்", en: "Koti Teertha" },
  "muktimantapa": { kn: "ಮುಕ್ತಿಮಂಟಪ", hi: "मुक्तिमंडप", te: "ముక్తిమంటపం", ta: "முக்திமண்டபம்", en: "Muktimantapa" },
  "mukti mantapa": { kn: "ಮುಕ್ತಿಮಂಟಪ", hi: "मुक्तिमंडप", te: "ముక్తిమంటపం", ta: "முக்திமண்டபம்", en: "Mukti Mantapa" },
  "mukti mantapa gokarna": { kn: "ಮುಕ್ತಿಮಂಟಪ, ಗೋಕರ್ಣ", hi: "मुक्तिमंडप, गोकर्ण", te: "ముక్తిమంటపం, గోకర్ణ", ta: "முக்திமண்டபம், கோகர்ணம்", en: "Muktimantapa, Gokarna" },
  "kotiteertha gokarna": { kn: "ಕೋಟಿತೀರ್ಥ, ಗೋಕರ್ಣ", hi: "कोटितीर्थ, गोकर्ण", te: "కోటితీర్థం, గోకర్ణ", ta: "கோடிதீர்த்தம், கோகர்ணம்", en: "Kotiteertha, Gokarna" },
  "gokarna kotiteertha": { kn: "ಗೋಕರ್ಣ ಕೋಟಿತೀರ್ಥ", hi: "गोकर्ण कोटितीर्थ", te: "గోకర్ణ కోటితీర్థం", ta: "கோகர்ண கோடிதீர்த்தம்", en: "Gokarna Kotiteertha" },
  "gokarna muktimantapa": { kn: "ಗೋಕರ್ಣ ಮುಕ್ತಿಮಂಟಪ", hi: "गोकर्ण मुक्तिमंडप", te: "గోకర్ణ ముక్తిమంటపం", ta: "கோகர்ண முக்திமண்டபம்", en: "Gokarna Muktimantapa" },
  "gokarna kshetra": { kn: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರ", hi: "गोकर्ण क्षेत्र", te: "గోకర్ణ క్షేత్రం", ta: "கோகர்ண க்ஷேத்திரம்", en: "Gokarna Kshetra" },
  "mahabaleshwara": { kn: "ಮಹಾಬಲೇಶ್ವರ", hi: "महाबलेश्वर", te: "మహాబలేశ్వర", ta: "மகாபலேஸ்வரர்", en: "Mahabaleshwara" },
  "devasthana": { kn: "ದೇವಸ್ಥಾನ", hi: "देवस्थान", te: "దేవస్థానం", ta: "தேவஸ்தானம்", en: "Temple" },
  "mahabaleshwara devasthana": { kn: "ಶ್ರೀ ಮಹಾಬಲೇಶ್ವರ ದೇವಸ್ಥಾನ, ಗೋಕರ್ಣ", hi: "श्री महाबलेश्वर देवस्थान, गोकर्ण", te: "శ్రీ మహాబలేశ్వర దేవస్థానం, గోకర్ణ", ta: "ஸ்ரீ மகாபலேஸ்வரர் தேவஸ்தானம், கோகர்ணம்", en: "Shri Mahabaleshwara Temple, Gokarna" },
  "temple": { kn: "ದೇವಸ್ಥಾನ", hi: "देवस्थान", te: "దేవస్థానం", ta: "தேவஸ்தானம்", en: "Temple" },
  "sannidhi": { kn: "ಸನ್ನಿಧಿ", hi: "सन्निधि", te: "సన్నిధి", ta: "சந்நிதி", en: "Sannidhi" },
  // Common devotee & priest names
  "raghunath": { kn: "ರಘುನಾಥ್", hi: "रघुनाथ", te: "రఘునాథ్", ta: "ரகுநாத்", en: "Raghunath" },
  "girish": { kn: "ಗಿರಿಶ್", hi: "गिरीश", te: "గిరీష్", ta: "கிரீஷ்", en: "Girish" },
  "santosh": { kn: "ಸಂತೋಷ್", hi: "संतोष", te: "సంతోష్", ta: "சந்தோஷ்", en: "Santosh" },
  "suma": { kn: "ಸುಮಾ", hi: "सुमा", te: "సుమ", ta: "சுமா", en: "Suma" },
  "shreesuma": { kn: "ಶ್ರೀಸುಮಾ", hi: "श्रीसुमा", te: "శ్రీసుమ", ta: "ஸ்ரீசுமா", en: "Shreesuma" },
  "srinivas": { kn: "ಶ್ರೀನಿವಾಸ್", hi: "श्रीनिवास", te: "శ్రీనివాస్", ta: "ஸ்ரீனிவாஸ்", en: "Srinivas" },
  "anand": { kn: "ಆನಂದ್", hi: "आनंद", te: "ఆనంద్", ta: "ஆனந்த்", en: "Anand" },
  "anant": { kn: "ಅನಂತ್", hi: "अनंत", te: "అనంత్", ta: "அனந்த்", en: "Anant" },
  "nagaraj": { kn: "ನಾಗರಾಜ್", hi: "नागराज", te: "నాగరాజ్", ta: "நாகராஜ்", en: "Nagaraj" },
  "shankar": { kn: "ಶಂಕರ್", hi: "शंकर", te: "శంకర్", ta: "சங்கர்", en: "Shankar" },
  "subrahmanya": { kn: "ಸುಬ್ರಹ್ಮಣ್ಯ", hi: "सुब्रह्मण्य", te: "సుబ్రహ్మణ్య", ta: "சுப்பிரமணிய", en: "Subrahmanya" },
  "harish": { kn: "ಹರೀಶ್", hi: "हरीश", te: "హరీష్", ta: "ஹரீஷ்", en: "Harish" },
  "satish": { kn: "ಸತೀಶ್", hi: "सतीश", te: "సతీష్", ta: "சதீஷ்", en: "Satish" },
  "venkat": { kn: "ವೆಂಕಟ್", hi: "वेंकट", te: "వెంకట్", ta: "வெங்கட்", en: "Venkat" },
  "venkataramana": { kn: "ವೆಂಕಟರಮಣ", hi: "वेंकटरमण", te: "వెంకటరమణ", ta: "வேங்கடரமண", en: "Venkataramana" },
  "chaitra": { kn: "ಚೈತ್ರಾ", hi: "चैत्रा", te: "చైత్ర", ta: "சைத்ரா", en: "Chaitra" },
  // Major Cities & Sacred Places
  "bengaluru": { kn: "ಬೆಂಗಳೂರು", hi: "बेंगलुरु", te: "బెంగళూరు", ta: "பெங்களூரு", en: "Bengaluru" },
  "bangalore": { kn: "ಬೆಂಗಳೂರು", hi: "बेंगलुरु", te: "బెంగళూరు", ta: "பெங்களூரு", en: "Bangalore" },
  "ಬೆಂಗಳೂರು": { kn: "ಬೆಂಗಳೂರು", hi: "बेंगलुरु", te: "బెంగళూరు", ta: "பெங்களூரு", en: "Bengaluru" },
  "mysuru": { kn: "ಮೈಸೂರು", hi: "मैसूर", te: "మైసూరు", ta: "மைசூரு", en: "Mysuru" },
  "mysore": { kn: "ಮೈಸೂರು", hi: "मैसूर", te: "మైసూరు", ta: "மைசூரு", en: "Mysore" },
  "ಮೈಸೂರು": { kn: "ಮೈಸೂರು", hi: "मैसूर", te: "మైసూరు", ta: "மைசூரு", en: "Mysuru" },
  "hubli": { kn: "ಹುಬ್ಬಳ್ಳಿ", hi: "हुबली", te: "హుబ్లీ", ta: "ஹுப்ளி", en: "Hubli" },
  "hubballi": { kn: "ಹುಬ್ಬಳ್ಳಿ", hi: "हुबली", te: "హుబ్లీ", ta: "ஹுப்ளி", en: "Hubballi" },
  "ಹುಬ್ಬಳ್ಳಿ": { kn: "ಹುಬ್ಬಳ್ಳಿ", hi: "हुबली", te: "హుబ్లీ", ta: "ஹுப்ளி", en: "Hubballi" },
  "mangalore": { kn: "ಮಂಗಳೂರು", hi: "मंगलुरु", te: "మంగళూరు", ta: "மங்களூரு", en: "Mangalore" },
  "mangaluru": { kn: "ಮಂಗಳೂರು", hi: "मंगलुरु", te: "మంగళూరు", ta: "மங்களூரு", en: "Mangaluru" },
  "ಮಂಗಳೂರು": { kn: "ಮಂಗಳೂರು", hi: "मंगलुरु", te: "మంగళూరు", ta: "மங்களூரு", en: "Mangaluru" },
  "udupi": { kn: "ಉಡುಪಿ", hi: "उडुपी", te: "ఉడుపి", ta: "உடுப்பி", en: "Udupi" },
  "ಉಡುಪಿ": { kn: "ಉಡುಪಿ", hi: "उडुपी", te: "ఉడుపి", ta: "உடுப்பி", en: "Udupi" },
  "shivamogga": { kn: "ಶಿವಮೊಗ್ಗ", hi: "शिवमोग्गा", te: "శివమొగ్గ", ta: "சிவமொக்கா", en: "Shivamogga" },
  "shimoga": { kn: "ಶಿವಮೊಗ್ಗ", hi: "शिवमोग्गा", te: "శివమొగ్గ", ta: "சிவமொக்கா", en: "Shimoga" },
  "ಶಿವಮೊಗ್ಗ": { kn: "ಶಿವಮೊಗ್ಗ", hi: "शिवमोग्गा", te: "శివమొగ్గ", ta: "சிவமொக்கா", en: "Shivamogga" },
  "belagavi": { kn: "ಬೆಳಗಾವಿ", hi: "बेलगावी", te: "బెళగావి", ta: "பெலகாவி", en: "Belagavi" },
  "belgaum": { kn: "ಬೆಳಗಾವಿ", hi: "बेलगावी", te: "బెళగావి", ta: "பெலகாவி", en: "Belagavi" },
  "ಬೆಳಗಾವಿ": { kn: "ಬೆಳಗಾವಿ", hi: "बेलगावी", te: "బెళగావి", ta: "பெலகாவி", en: "Belagavi" },
  "dharwad": { kn: "ಧಾರವಾಡ", hi: "धारवाड़", te: "ధార్వాడ్", ta: "தார்வாட்", en: "Dharwad" },
  "ಧಾರವಾಡ": { kn: "ಧಾರವಾಡ", hi: "धारवाड़", te: "ధార్వాడ్", ta: "தார்வாட்", en: "Dharwad" },
  "sirsi": { kn: "ಶಿರಸಿ", hi: "सिरसी", te: "శిరసి", ta: "சிரசி", en: "Sirsi" },
  "ಶಿರಸಿ": { kn: "ಶಿರಸಿ", hi: "सिरसी", te: "శిరసి", ta: "சிரசி", en: "Sirsi" },
  "kumta": { kn: "ಕುಮಟಾ", hi: "कुमटा", te: "కుమటా", ta: "குமடா", en: "Kumta" },
  "ಕುಮಟಾ": { kn: "ಕುಮಟಾ", hi: "कुमटा", te: "కుమటా", ta: "குமடா", en: "Kumta" },
  "karwar": { kn: "ಕಾರವಾರ", hi: "कारवार", te: "కారవార", ta: "கார்வார்", en: "Karwar" },
  "ಕಾರವಾರ": { kn: "ಕಾರವಾರ", hi: "कारवार", te: "కారవార", ta: "கார்வார்", en: "Karwar" },
  "baggona": { kn: "ಬಗ್ಗೋಣ", hi: "बग्गोण", te: "బగ్గోణ", ta: "பக்கோணா", en: "Baggona" },
  "ಬಗ್ಗೋಣ": { kn: "ಬಗ್ಗೋಣ", hi: "बग्गोण", te: "బగ్గోణ", ta: "பக்கோணா", en: "Baggona" },
  "mumbai": { kn: "ಮುಂಬೈ", hi: "मुंबई", te: "ముంబై", ta: "மும்பை", en: "Mumbai" },
  "ಮುಂಬೈ": { kn: "ಮುಂಬೈ", hi: "मुंबई", te: "ముంబై", ta: "மும்பை", en: "Mumbai" },
  "delhi": { kn: "ದೆಹಲಿ", hi: "दिल्ली", te: "ఢిల్లీ", ta: "தில்லி", en: "Delhi" },
  "ದೆಹಲಿ": { kn: "ದೆಹಲಿ", hi: "दिल्ली", te: "ఢిల్లీ", ta: "தில்லி", en: "Delhi" },
  "new delhi": { kn: "ನವದೆಹಲಿ", hi: "नई दिल्ली", te: "న్యూఢిల్లీ", ta: "புது தில்லி", en: "New Delhi" },
  "pune": { kn: "ಪುಣೆ", hi: "पुणे", te: "పుణె", ta: "புனே", en: "Pune" },
  "ಪುಣೆ": { kn: "ಪುಣೆ", hi: "पुणे", te: "పుణె", ta: "புனே", en: "Pune" },
  "hyderabad": { kn: "ಹೈದರಾಬಾದ್", hi: "हैदराबाद", te: "హైదరాబాద్", ta: "ஹைதராபாத்", en: "Hyderabad" },
  "ಹೈದರಾಬಾದ್": { kn: "ಹೈದರಾಬಾದ್", hi: "हैदराबाद", te: "హైదరాబాద్", ta: "ஹைதராபாத்", en: "Hyderabad" },
  "chennai": { kn: "ಚೆನ್ನೈ", hi: "चेन्नई", te: "చెన్నై", ta: "சென்னை", en: "Chennai" },
  "ಚೆನ್ನೈ": { kn: "ಚೆನ್ನೈ", hi: "चेन्नई", te: "చెన్నై", ta: "சென்னை", en: "Chennai" },
  "kolkata": { kn: "ಕೋಲ್ಕತ್ತಾ", hi: "कोलकाता", te: "కోల్‌కతా", ta: "கொல்கத்தா", en: "Kolkata" },
  "kashi": { kn: "ಕಾಶಿ", hi: "काशी", te: "కాశీ", ta: "காசி", en: "Kashi" },
  "ಕಾಶಿ": { kn: "ಕಾಶಿ", hi: "काशी", te: "కాశీ", ta: "காசி", en: "Kashi" },
  "varanasi": { kn: "ವಾರಣಾಸಿ", hi: "वाराणसी", te: "వారణాసి", ta: "வாரணாசி", en: "Varanasi" },
  "ವಾರಣಾಸಿ": { kn: "ವಾರಣಾಸಿ", hi: "वाराणसी", te: "వారణాసి", ta: "வாரணாசி", en: "Varanasi" },
  "ayodhya": { kn: "ಅಯೋಧ್ಯೆ", hi: "अयोध्या", te: "అయోధ్య", ta: "அயோத்தி", en: "Ayodhya" },
  "tirupati": { kn: "ತಿರುಪತಿ", hi: "तिरुपति", te: "తిరుపతి", ta: "திருப்பதி", en: "Tirupati" },
  "ತಿರುಪತಿ": { kn: "ತಿರುಪತಿ", hi: "तिरुपति", te: "తిరుపతి", ta: "திருப்பதி", en: "Tirupati" },
  // Priests
  "shriram pandit": { kn: "ಶ್ರೀರಾಮ ಪಂಡಿತ್", hi: "श्रीराम पंडित", te: "శ్రీరామ్ పండిట్", ta: "ஸ்ரீராம் பண்டிட்", en: "Shriram Pandit" },
  "ಶ್ರೀರಾಮ ಪಂಡಿತ್": { kn: "ಶ್ರೀರಾಮ ಪಂಡಿತ್", hi: "श्रीराम पंडित", te: "శ్రీరామ్ పండిట్", ta: "ஸ்ரீராம் பண்டிட்", en: "Shreeram Pandit" },
  "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್": { kn: "ಶ್ರೀರಾಮ ಪಂಡಿತ್", hi: "श्रीराम पंडित", te: "శ్రీరామ్ పండిట్", ta: "ஸ்ரீராம் பண்டிட்", en: "Shreeram Pandit" },
  "pandit shreeram": { kn: "ಪಂಡಿತ್ ಶ್ರೀರಾಮ", hi: "पंडित श्रीराम", te: "పండిట్ శ్రీరామ్", ta: "பண்டிட் ஸ்ரீராம்", en: "Pandit Shreeram" },
  "pandit shriram": { kn: "ಪಂಡಿತ್ ಶ್ರೀರಾಮ", hi: "पंडित श्रीराम", te: "పండిట్ శ్రీరామ్", ta: "பண்டிட் ஸ்ரீராம்", en: "Pandit Shriram" },
  "vedamurthi shriram pandit": { kn: "ವೇದಮೂರ್ತಿ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್", hi: "वेदमूर्ति श्रीराम पंडित", te: "వేదమూర్తి శ్రీరామ్ పండిట్", ta: "வேதமூர்த்தி ஸ்ரீராம் பண்டிட்", en: "Vedamurthi Shriram Pandit" },
  "ವೇದಮೂರ್ತಿ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್": { kn: "ವೇದಮೂರ್ತಿ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್", hi: "वेदमूर्ति श्रीराम पंडित", te: "వేదమూర్తి శ్రీరామ్ పండిట్", ta: "வேதமூர்த்தி ஸ்ரீராம் பண்டிட்", en: "Vedamurthi Shriram Pandit" },
  "ಚೈತನ್ಯ ಪಂಡಿತ್": { kn: "ಚೈತನ್ಯ ಪಂಡಿತ್", hi: "चैतन्य पंडित", te: "చైతన్య పండిట్", ta: "சைதன்ய பண்டிட்", en: "Chaitanya Pandit" },
  "venkatesh bhat": { kn: "ವೆಂಕಟೇಶ್ ಭಟ್", hi: "वेंकटेश भट्ट", te: "వెంకటేష్ భట్", ta: "வெங்கடேஷ் பட்", en: "Venkatesh Bhat" },
  "ವೆಂಕಟೇಶ್ ಭಟ್": { kn: "ವೆಂಕಟೇಶ್ ಭಟ್", hi: "वेंकटेश भट्ट", te: "వెంకటేష్ భట్", ta: "வெங்கடேஷ் பட்", en: "Venkatesh Bhat" },
  // Common Poojas & Rituals
  "moksha narayana bali": { kn: "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ", hi: "मोक्ष नारायण बलि", te: "మోక్ష నారాయణ బలి", ta: "மோக்ஷ நாராயண பலி", en: "Moksha Narayana Bali" },
  "moksha narayan bali": { kn: "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ", hi: "मोक्ष नारायण बलि", te: "మోక్ష నారాయణ బలి", ta: "மோக்ஷ நாராயண பலி", en: "Moksha Narayan Bali" },
  "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ": { kn: "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ", hi: "मोक्ष नारायण बलि", te: "మోక్ష నారాయణ బలి", ta: "மோக்ஷ நாராயண பலி", en: "Moksha Narayana Bali" },
  "moksha narayana bali haagoo tripindi shraddha": { kn: "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ ಹಾಗೂ ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ", hi: "मोक्ष नारायण बलि एवं त्रिपिंडी श्राद्ध", te: "మోక్ష నారాయణ బలి మరియు త్రిపిండి శ్రాద్ధము", ta: "மோக்ஷ நாராயண பலி மற்றும் திரிபிண்டி ஸ்ராத்தம்", en: "Moksha Narayana Bali and Tripindi Shraddha" },
  "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ ಹಾಗೂ ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ": { kn: "ಮೋಕ್ಷ ನಾರಾಯಣ ಬಲಿ ಹಾಗೂ ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ", hi: "मोक्ष नारायण बलि एवं त्रिपिंडी श्राद्ध", te: "మోక్ష నారాయణ బలి మరియు త్రిపిండి శ్రాద్ధము", ta: "மோக்ஷ நாராயண பலி மற்றும் திரிபிண்டி ஸ்ராத்தம்", en: "Moksha Narayana Bali and Tripindi Shraddha" },
  "kala sarpa shanti": { kn: "ಕಾಲಸರ್ಪ ಶಾಂತಿ", hi: "कालसर्प शांति", te: "కాలసర్ప శాంతి", ta: "காலசர்ப்ப சாந்தி", en: "Kala Sarpa Shanti" },
  "ಕಾಳಸರ್ಪ ಶಾಂತಿ": { kn: "ಕಾಲಸರ್ಪ ಶಾಂತಿ", hi: "कालसर्प शांति", te: "కాలసర్ప శాంతి", ta: "காலசர்ப்ப சாந்தி", en: "Kalasarpa Shanti" },
  "ಕಾಲ ಸರ್ಪ ಶಾಂತಿ": { kn: "ಕಾಲಸರ್ಪ ಶಾಂತಿ", hi: "कालसर्प शांति", te: "కాలసర్ప శాంతి", ta: "காலசர்ப்ப சாந்தி", en: "Kala Sarpa Shanti" },
  "ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ": { kn: "ತ್ರಿಪಿಂಡಿ ಶ್ರಾದ್ಧ", hi: "त्रिपिंडी श्राद्ध", te: "త్రిపిండి శ్రాద్ధము", ta: "திரிபிண்டி ஸ்ராத்தம்", en: "Tripindi Shraddha" },
  "ಮಂಜುಶ್ರೀ": { kn: "ಮಂಜುಶ್ರೀ", hi: "मंजूश्री", te: "మంజుశ్రీ", ta: "மஞ்சுஸ்ரீ", en: "Manjushree" },
  "ಮಂಜು": { kn: "ಮಂಜು", hi: "मंजू", te: "మంజు", ta: "மஞ்சு", en: "Manju" },
  "ಮಂಜುಳಾ": { kn: "ಮಂಜುಳಾ", hi: "मंजुला", te: "మంజుల", ta: "மஞ்சுளா", en: "Manjula" },
  "ಮಂಜುನಾಥ": { kn: "ಮಂಜುನಾಥ", hi: "मंजूनाथ", te: "మంజునాథ", ta: "மஞ்சுநாத", en: "Manjunatha" },
  "ಮಂಜುನಾಥ್": { kn: "ಮಂಜುನಾಥ್", hi: "मंजूनाथ", te: "మంజునాథ్", ta: "மஞ்சுநாத்", en: "Manjunath" },
  // Diverse Cultural & Regional Devotee Names (Muslim, Christian, Hindu & Regional)
  "fatima": { kn: "ಫಾತಿಮಾ", hi: "फ़ातिमा", te: "ఫాతిమా", ta: "பாத்திமா", en: "Fatima" },
  "zoya": { kn: "ಝೋಯಾ", hi: "ज़ोया", te: "జోయా", ta: "ஜோயா", en: "Zoya" },
  "akhtar": { kn: "ಅಖ್ತರ್", hi: "अख़्तर", te: "అఖ్తర్", ta: "அக்தர்", en: "Akhtar" },
  "ayesha": { kn: "ಆಯಿಷಾ", hi: "आयेशा", te: "ఆయేషా", ta: "ஆயிஷா", en: "Ayesha" },
  "aisha": { kn: "ಆಯಿಷಾ", hi: "आयशा", te: "ఆయిషా", ta: "ஆயிஷா", en: "Aisha" },
  "mohammed": { kn: "ಮೊಹಮ್ಮದ್", hi: "मोहम्मद", te: "మొహమ్మద్", ta: "முகம்மது", en: "Mohammed" },
  "mohammad": { kn: "ಮೊಹಮ್ಮದ್", hi: "मोहम्मद", te: "మొహమ్మద్", ta: "முகம்மது", en: "Mohammad" },
  "muhammad": { kn: "ಮುಹಮ್ಮದ್", hi: "मुहम्मद", te: "ముహమ్మద్", ta: "முகம்மது", en: "Muhammad" },
  "imran": { kn: "ಇಮ್ರಾನ್", hi: "इमरान", te: "ఇమ్రాన్", ta: "இம்ரான்", en: "Imran" },
  "ibrahim": { kn: "ಇಬ್ರಾಹಿಂ", hi: "इब्राहिम", te: "ఇబ్రహీం", ta: "இப்ராஹிம்", en: "Ibrahim" },
  "ali": { kn: "ಅಲಿ", hi: "अली", te: "అలీ", ta: "அலி", en: "Ali" },
  "ahmed": { kn: "ಅಹ್ಮದ್", hi: "अहमद", te: "అహ్మద్", ta: "அகமது", en: "Ahmed" },
  "khan": { kn: "ಖಾನ್", hi: "ख़ान", te: "ఖాన్", ta: "கான்", ml: "ഖാൻ", en: "Khan" },
  "syed": { kn: "ಸೈಯದ್", hi: "सैयद", te: "సయ్యద్", ta: "சையத்", en: "Syed" },
  "salman": { kn: "ಸಲ್ಮಾನ್", hi: "सलमान", te: "సల్మాన్", ta: "சல்மான்", en: "Salman" },
  "farhan": { kn: "ಫರ್ಹಾನ್", hi: "फ़रहान", te: "ఫర్హాన్", ta: "பர்ஹான்", en: "Farhan" },
  "shabana": { kn: "ಶಬಾನಾ", hi: "शबाना", te: "షబానా", ta: "ஷபானா", en: "Shabana" },
  "nasreen": { kn: "ನಸ್ರೀನ್", hi: "नसरीन", te: "నస్రీన్", ta: "நஸ்ரீன்", en: "Nasreen" },
  "sameer": { kn: "ಸಮೀರ್", hi: "समीर", te: "సమీర్", ta: "சமீர்", en: "Sameer" },
  "david": { kn: "ಡೇವಿಡ್", hi: "डेविड", te: "డేవిడ్", ta: "டேவிட்", en: "David" },
  "john": { kn: "ಜಾನ್", hi: "जॉन", te: "జాన్", ta: "ஜான்", en: "John" },
  "joseph": { kn: "ಜೋಸೆಫ್", hi: "जोसेफ़", te: "జోసెఫ్", ta: "ஜோசப்", en: "Joseph" },
  "peter": { kn: "ಪೀಟರ್", hi: "पीटर", te: "పీటర్", ta: "பீட்டர்", en: "Peter" },
  "mary": { kn: "ಮೇರಿ", hi: "मैरी", te: "మేరీ", ta: "மேரி", en: "Mary" },
  "michael": { kn: "ಮೈಕೆಲ್", hi: "माइकल", te: "మైఖేల్", ta: "மைக்கேல்", en: "Michael" },
  "paul": { kn: "ಪಾಲ್", hi: "पॉल", te: "పాల్", ta: "பால்", en: "Paul" },
  "james": { kn: "ಜೇಮ್ಸ್", hi: "जेम्स", te: "జేమ్స్", ta: "ஜேம்ஸ்", en: "James" },
  "george": { kn: "ಜಾರ್ಜ್", hi: "जॉर्ज", te: "జార్జ్", ta: "ஜார்ஜ்", en: "George" },
  "thomas": { kn: "ಥಾಮಸ್", hi: "थॉमस", te: "థామస్", ta: "தாமஸ்", en: "Thomas" },
  "anthony": { kn: "ಆಂಟನಿ", hi: "एंथनी", te: "ఆంథోనీ", ta: "அந்தோணி", en: "Anthony" },
  "matthew": { kn: "ಮ್ಯಾಥ್ಯೂ", hi: "मैथ्यू", te: "మాథ్యూ", ta: "மேத்யூ", en: "Matthew" },
  "robert": { kn: "ರಾಬರ್ಟ್", hi: "रॉबर्ट", te: "రాబర్ట్", ta: "ராபர்ட்", en: "Robert" },
  "raghavendra": { kn: "ರಾಘವೇಂದ್ರ", hi: "राघवेंद्र", te: "రాఘవేంద్ర", ta: "ராகவேந்திரா", en: "Raghavendra" },
  "shree": { kn: "ಶ್ರೀ", hi: "श्री", te: "శ్రీ", ta: "ஸ்ரீ", en: "Shree" },
  "sree": { kn: "ಶ್ರೀ", hi: "श्री", te: "శ్రీ", ta: "ஸ்ரீ", en: "Sree" },
  "srinivasa": { kn: "ಶ್ರೀನಿವಾಸ", hi: "श्रीनिवास", te: "శ్రీనివాస", ta: "ஸ்ரீனிவாசா", en: "Srinivasa" },
  "anusuya": { kn: "ಅನುಸೂಯ", hi: "अनुसूया", te: "అనుసూయ", ta: "அனுசுயா", en: "Anusuya" },
  "padmavathi": { kn: "ಪದ್ಮಾವತಿ", hi: "पद्मावती", te: "పద్మావతి", ta: "பத்மாவதி", en: "Padmavathi" },
  "girija": { kn: "ಗಿರಿಜಾ", hi: "गिरिजा", te: "గిరిజ", ta: "கிரிஜா", en: "Girija" },
  "priya": { kn: "ಪ್ರಿಯಾ", hi: "प्रिया", te: "ప్రియ", ta: "பிரியா", en: "Priya" },
  "sundaram": { kn: "ಸುಂದರಂ", hi: "सुंदरम", te: "సుందరం", ta: "சுந்தரம்", en: "Sundaram" },
  "prasad": { kn: "ಪ್ರಸಾದ್", hi: "प्रसाद", te: "ప్రసాద్", ta: "பிரசாத்", ml: "പ്രസാദ്", en: "Prasad" },
  "vaibhav": { kn: "ವೈಭವ್", hi: "वैभव", te: "వైభవ్", ta: "வைபவ்", ml: "വൈഭവ്", en: "Vaibhav" },
  "suryavanshi": { kn: "ಸೂರ್ಯವಂಶಿ", hi: "सूर्यवंशी", te: "సూర్యవంశి", ta: "சூர்யவன்ஷி", ml: "സൂര്യവംശി", en: "Suryavanshi" },
  "mirra": { kn: "ಮಿರ್ರಾ", hi: "मिर्रा", te: "మిర్రా", ta: "மிர்ரா", ml: "മിറ", en: "Mirra" },
  "andreeva": { kn: "ಆಂಡ್ರೀವಾ", hi: "एंड्रीवा", te: "ఆండ్రీవా", ta: "ஆண்ட்ரீவா", ml: "ആൻഡ്രീവ", en: "Andreeva" },
  "gukesh": { kn: "ಗುಕೇಶ್", hi: "गुकेश", te: "గుకేష్", ta: "குகேஷ்", ml: "ഗുകേഷ്", en: "Gukesh" },
  "dommaraju": { kn: "ದೊಮ್ಮರಾಜು", hi: "दोम्माराजू", te: "దొమ్మరాజు", ta: "தொம்மராஜு", ml: "ദൊമ്മരാജു", en: "Dommaraju" },
  "praggnanandhaa": { kn: "ಪ್ರಜ್ಞಾನಂದ", hi: "प्रज्ञानानंद", te: "ప్రజ్ఞానానంద", ta: "பிரக்ஞானந்தா", ml: "പ്രജ്ഞാനന്ദ", en: "Praggnanandhaa" },
  "olivia": { kn: "ಒಲಿವಿಯಾ", hi: "ओलिविया", te: "ఒలివియా", ta: "ஒலிவியா", ml: "ഒലിവിയ", en: "Olivia" },
  "rodrigo": { kn: "ರೋಡ್ರಿಗೋ", hi: "रोड्रिगो", te: "రోడ్రిగో", ta: "ரோட்ரிகோ", ml: "റോഡ്രിഗോ", en: "Rodrigo" },
  "manu": { kn: "ಮನು", hi: "मनु", te: "మను", ta: "மனு", ml: "മനു", en: "Manu" },
  "bhaker": { kn: "ಭಾಕರ್", hi: "भाकर", te: "భాకర్", ta: "பாகர்", ml: "ഭാകർ", en: "Bhaker" },
  "billie": { kn: "ಬಿಲ್ಲಿ", hi: "बिली", te: "బిల్లీ", ta: "பில்லி", ml: "ബില്ലി", en: "Billie" },
  "eilish": { kn: "ಐಲಿಶ್", hi: "आइलिश", te: "ఐలిష్", ta: "ஐலிஷ்", ml: "ഐലിഷ്", en: "Eilish" },
  "emma": { kn: "ಎಮ್ಮಾ", hi: "एम्मा", te: "ఎమ్మా", ta: "எம்மா", ml: "എമ്മ", en: "Emma" },
  "chamberlain": { kn: "ಚೇಂಬರ್ಲೇನ್", hi: "चैंबरलेन", te: "చేంబర్లేన్", ta: "சேம்பர்லெய்ன்", ml: "ചേംബർലെയ്ൻ", en: "Chamberlain" },
  "shubman": { kn: "ಶುಭಮನ್", hi: "शुभमन", te: "శుభ్‌మన్", ta: "சுப்மன்", ml: "ശുഭ്മൻ", en: "Shubman" },
  "gill": { kn: "ಗಿಲ್", hi: "गिल", te: "గిల్", ta: "கில்", ml: "ഗിൽ", en: "Gill" },
  "neeraj": { kn: "ನೀರಜ್", hi: "नीरज", te: "నీరజ్", ta: "நீரஜ்", ml: "നീരജ്", en: "Neeraj" },
  "chopra": { kn: "ಚೋಪ್ರಾ", hi: "चोपड़ा", te: "చోప్రా", ta: "சோப்ரா", ml: "ചോപ്ര", en: "Chopra" },
  "zendaya": { kn: "ಝೆಂಡಾಯಾ", hi: "ज़ेंडाया", te: "జెండాయా", ta: "செண்டாயா", ml: "സെൻഡയ", en: "Zendaya" },
  "smriti": { kn: "ಸ್ಮೃತಿ", hi: "स्मृति", te: "స్మృతి", ta: "ஸ்மிருதி", ml: "സ്മൃതി", en: "Smriti" },
  "mandhana": { kn: "ಮಂಧಾನಾ", hi: "मंधाना", te: "మంధానా", ta: "மந்தானா", ml: "മന്ദാന", en: "Mandhana" },
  "rashmika": { kn: "ರಶ್ಮಿಕಾ", hi: "रश्मिका", te: "రష్మిక", ta: "ரஷ்மிகா", ml: "രശ്മിക", en: "Rashmika" },
  "mandanna": { kn: "ಮಂದಣ್ಣ", hi: "मंदाना", te: "మందన్నా", ta: "மந்தண்ணா", ml: "മന്ദണ്ണ", en: "Mandanna" },
  "dua": { kn: "ದುವಾ", hi: "दुआ", te: "దువా", ta: "துவா", ml: "ദുവ", en: "Dua" },
  "lipa": { kn: "ಲಿಪಾ", hi: "लिपा", te: "లిపా", ta: "லிபா", ml: "ലിപ", en: "Lipa" },
  "sindhu": { kn: "ಸಿಂಧು", hi: "सिंधु", te: "సింధు", ta: "சிந்து", ml: "സിന്ധു", en: "Sindhu" },
  "ariana": { kn: "ಅರಿಯಾನಾ", hi: "अरियाना", te: "అరియానా", ta: "அரியானா", ml: "അരിയാന", en: "Ariana" },
  "grande": { kn: "ಗ್ರಾಂಡೆ", hi: "ग्रांडे", te: "గ్రాండే", ta: "கிராண்டே", ml: "ഗ്രാൻഡെ", en: "Grande" },
  "alia": { kn: "ಆಲಿಯಾ", hi: "आलिया", te: "ఆలియా", ta: "ஆலியா", ml: "ആലിയ", en: "Alia" },
  "lionel": { kn: "ಲಿಯೋನೆಲ್", hi: "लियोनेल", te: "లియోనెల్", ta: "லியோனல்", ml: "ലിയണൽ", en: "Lionel" },
  "messi": { kn: "ಮೆಸ್ಸಿ", hi: "मेसी", te: "మెస్సీ", ta: "மெஸ்ஸி", ml: "മെസ്സി", en: "Messi" },
  "cristiano": { kn: "ಕ್ರಿಸ್ಟಿಯಾನೋ", hi: "क्रिस्टियानो", te: "క్రిస్టియానో", ta: "கிறிஸ்டியானோ", ml: "ക്രിസ്റ്റ്യാനോ", en: "Cristiano" },
  "ronaldo": { kn: "ರೊನಾಲ್ಡೋ", hi: "रोनाल्डो", te: "రొనాల్డో", ta: "ரொனால்டோ", ml: "റൊണാൾഡോ", en: "Ronaldo" },
  "shah": { kn: "ಶಾ", hi: "शाह", te: "షా", ta: "ஷா", ml: "ഷാ", en: "Shah" },
  "rukh": { kn: "ರುಖ್", hi: "रुख", te: "రుఖ్", ta: "ருக்", ml: "രുഖ്", en: "Rukh" }
};

/** Syllabic consonant definitions with inherent vowel 'a' */
const SYLLABIC_CONSONANTS: Record<string, { kn: string; hi: string; te: string; ta: string }> = {
  kh: { kn: "ಖ", hi: "ख", te: "ఖ", ta: "க" },
  gh: { kn: "ಘ", hi: "घ", te: "ఘ", ta: "க" },
  ch: { kn: "ಚ", hi: "च", te: "చ", ta: "ச" },
  jh: { kn: "ಝ", hi: "झ", te: "ఝ", ta: "ஜ" },
  th: { kn: "ಥ", hi: "थ", te: "థ", ta: "த" },
  dh: { kn: "ಧ", hi: "ध", te: "ధ", ta: "த" },
  ph: { kn: "ಫ", hi: "फ", te: "ఫ", ta: "ப" },
  bh: { kn: "ಭ", hi: "भ", te: "భ", ta: "ப" },
  sh: { kn: "ಶ", hi: "श", te: "శ", ta: "ஷ" },
  zh: { kn: "ಳ", hi: "ळ", te: "ళ", ta: "ழ" },
  k: { kn: "ಕ", hi: "क", te: "క", ta: "க" },
  g: { kn: "ಗ", hi: "ग", te: "గ", ta: "க" },
  j: { kn: "ಜ", hi: "ज", te: "జ", ta: "ஜ" },
  t: { kn: "ತ", hi: "त", te: "త", ta: "த" },
  d: { kn: "ದ", hi: "द", te: "ద", ta: "த" },
  n: { kn: "ನ", hi: "न", te: "న", ta: "ந" },
  p: { kn: "ಪ", hi: "प", te: "ప", ta: "ப" },
  b: { kn: "ಬ", hi: "ब", te: "బ", ta: "ப" },
  m: { kn: "ಮ", hi: "म", te: "మ", ta: "ம" },
  y: { kn: "ಯ", hi: "य", te: "య", ta: "ய" },
  r: { kn: "ರ", hi: "र", te: "ర", ta: "ர" },
  l: { kn: "ಲ", hi: "ल", te: "ల", ta: "ல" },
  v: { kn: "ವ", hi: "व", te: "వ", ta: "வ" },
  w: { kn: "ವ", hi: "व", te: "వ", ta: "வ" },
  s: { kn: "ಸ", hi: "स", te: "స", ta: "ஸ" },
  h: { kn: "ಹ", hi: "ह", te: "హ", ta: "ஹ" },
  f: { kn: "ಫ", hi: "फ़", te: "ఫ", ta: "ப" },
  z: { kn: "ಝ", hi: "ज़", te: "ఝ", ta: "ஜ" },
  q: { kn: "ಕ", hi: "क़", te: "క", ta: "க" },
  x: { kn: "ಕ್ಸ", hi: "क्स", te: "క్స", ta: "க்ஸ" },
  c: { kn: "ಕ", hi: "क", te: "క", ta: "க" }
};

/** Matras (dependent vowel signs following a consonant) */
const SYLLABIC_MATRAS: Record<string, { kn: string; hi: string; te: string; ta: string }> = {
  aa: { kn: "ಾ", hi: "ा", te: "ా", ta: "ா" },
  ai: { kn: "ೈ", hi: "ै", te: "ై", ta: "ை" },
  au: { kn: "ೌ", hi: "ौ", te: "ౌ", ta: "ௌ" },
  ee: { kn: "ೀ", hi: "ी", te: "ీ", ta: "ீ" },
  oo: { kn: "ೂ", hi: "ू", te: "ూ", ta: "ூ" },
  a: { kn: "", hi: "", te: "", ta: "" },
  i: { kn: "ಿ", hi: "ि", te: "ి", ta: "ி" },
  u: { kn: "ು", hi: "ु", te: "ు", ta: "ு" },
  e: { kn: "ೆ", hi: "े", te: "ె", ta: "ெ" },
  o: { kn: "ೊ", hi: "ो", te: "ొ", ta: "ொ" }
};

/** Independent vowels (at beginning of word or after another vowel) */
const INDEP_VOWELS: Record<string, { kn: string; hi: string; te: string; ta: string }> = {
  aa: { kn: "ಆ", hi: "आ", te: "ఆ", ta: "ஆ" },
  ai: { kn: "ಐ", hi: "ऐ", te: "ఐ", ta: "ஐ" },
  au: { kn: "ಔ", hi: "औ", te: "ఔ", ta: "ஔ" },
  ee: { kn: "ಈ", hi: "ई", te: "ఈ", ta: "ஈ" },
  oo: { kn: "ಊ", hi: "ऊ", te: "ఊ", ta: "ஊ" },
  a: { kn: "ಅ", hi: "अ", te: "అ", ta: "அ" },
  i: { kn: "ಇ", hi: "इ", te: "ఇ", ta: "இ" },
  u: { kn: "ಉ", hi: "उ", te: "ఉ", ta: "உ" },
  e: { kn: "ಎ", hi: "ए", te: "ఎ", ta: "எ" },
  o: { kn: "ಒ", hi: "ओ", te: "ఒ", ta: "ஒ" }
};

const SYLLABIC_VIRAMA: Record<string, string> = {
  kn: "್",
  hi: "्",
  te: "్",
  ta: "்",
  ml: "്"
};

/**
 * Phonetically transliterates a single unknown English word into an Indic script
 * using authentic syllabic composition (consonant + matra) rather than broken viramas.
 */
function phoneticTransliterateWord(word: string, langCode: "kn" | "hi" | "te" | "ta" | "ml"): string {
  if (!word) return word;
  if (/^([A-Za-z]\.){1,4}[A-Za-z]?\.?$/.test(word.trim())) {
    const letterSounds: Record<string, { kn: string; hi: string; te: string; ta: string; ml: string }> = {
      a: { kn: "ಎ", hi: "ए", te: "ఏ", ta: "ஏ", ml: "എ" },
      b: { kn: "ಬಿ", hi: "बी", te: "బి", ta: "பி", ml: "ബി" },
      c: { kn: "ಸಿ", hi: "सी", te: "సి", ta: "சி", ml: "സി" },
      d: { kn: "ಡಿ", hi: "डी", te: "డి", ta: "டி", ml: "ഡി" },
      e: { kn: "ಇ", hi: "ई", te: "ఈ", ta: "இ", ml: "ഇ" },
      g: { kn: "ಜಿ", hi: "जी", te: "జి", ta: "ஜி", ml: "ജി" },
      h: { kn: "ಎಚ್", hi: "एच", te: "హెచ్", ta: "எச்", ml: "എച്ച്" },
      j: { kn: "ಜೆ", hi: "जे", te: "జె", ta: "ஜெ", ml: "ജെ" },
      k: { kn: "ಕೆ", hi: "के", te: "కె", ta: "கே", ml: "കെ" },
      l: { kn: "ಎಲ್", hi: "एल", te: "ఎల్", ta: "எல்", ml: "എൽ" },
      m: { kn: "ಎಂ", hi: "एम", te: "ఎం", ta: "எம்", ml: "എം" },
      n: { kn: "ಎನ್", hi: "एन", te: "ఎన్", ta: "என்", ml: "എൻ" },
      p: { kn: "ಪಿ", hi: "पी", te: "పి", ta: "பி", ml: "പി" },
      r: { kn: "ಆರ್", hi: "आर", te: "ఆర్", ta: "ஆர்", ml: "ആർ" },
      s: { kn: "ಎಸ್", hi: "एस", te: "ఎస్", ta: "எஸ்", ml: "എസ്" },
      t: { kn: "ಟಿ", hi: "टी", te: "టి", ta: "டி", ml: "ടി" },
      v: { kn: "ವಿ", hi: "वी", te: "వి", ta: "வி", ml: "വി" },
    };
    const parts = word
      .trim()
      .toLowerCase()
      .split(".")
      .filter(Boolean)
      .map((ch) => letterSounds[ch]?.[langCode] || ch);
    if (parts.length > 0 && parts.every((p) => !/[a-z]/i.test(p))) {
      return parts.join(".") + (word.trim().endsWith(".") ? "." : "");
    }
  }
  if (langCode === "ml") {
    return convertIndicScript(phoneticTransliterateWord(word, "kn"), "ml");
  }

  // If the word contains non-English (Indic) characters, convert to Latin phonetic first
  let inputWord = word;
  if (detectScript(word) !== "en") {
    inputWord = transliterateIndicToLatin(word);
  }

  const lower = inputWord.toLowerCase();
  let result = "";
  let i = 0;

  while (i < lower.length) {
    // 1. Try 2-char consonant match
    const c2 = lower.slice(i, i + 2);
    if (SYLLABIC_CONSONANTS[c2]) {
      const cons = SYLLABIC_CONSONANTS[c2][langCode] || "";
      i += 2;
      // Check following 2-char vowel
      const v2 = lower.slice(i, i + 2);
      if (SYLLABIC_MATRAS[v2]) {
        result += cons + (SYLLABIC_MATRAS[v2][langCode] || "");
        i += 2;
        continue;
      }
      // Check following 1-char vowel
      const v1 = lower.slice(i, i + 1);
      if (SYLLABIC_MATRAS[v1]) {
        result += cons + (SYLLABIC_MATRAS[v1][langCode] || "");
        i += 1;
        continue;
      }
      // Consonant not followed by vowel (word end or next consonant)
      result += cons + (SYLLABIC_VIRAMA[langCode] || "");
      continue;
    }

    // 2. Try 1-char consonant match
    const c1 = lower.slice(i, i + 1);
    if (SYLLABIC_CONSONANTS[c1]) {
      const cons = SYLLABIC_CONSONANTS[c1][langCode] || "";
      i += 1;
      // Check following 2-char vowel
      const v2 = lower.slice(i, i + 2);
      if (SYLLABIC_MATRAS[v2]) {
        result += cons + (SYLLABIC_MATRAS[v2][langCode] || "");
        i += 2;
        continue;
      }
      // Check following 1-char vowel
      const v1 = lower.slice(i, i + 1);
      if (SYLLABIC_MATRAS[v1]) {
        result += cons + (SYLLABIC_MATRAS[v1][langCode] || "");
        i += 1;
        continue;
      }
      // Consonant not followed by vowel (word end or next consonant)
      result += cons + (SYLLABIC_VIRAMA[langCode] || "");
      continue;
    }

    // 3. Independent vowel (at start of syllable or word)
    const v2 = lower.slice(i, i + 2);
    if (INDEP_VOWELS[v2]) {
      result += INDEP_VOWELS[v2][langCode] || "";
      i += 2;
      continue;
    }
    const v1 = lower.slice(i, i + 1);
    if (INDEP_VOWELS[v1]) {
      result += INDEP_VOWELS[v1][langCode] || "";
      i += 1;
      continue;
    }

    // If it's an unmapped Latin character, never leak it into regional Indic script
    if (/[a-zA-Z]/.test(inputWord[i])) {
      i += 1;
      continue;
    }
    // Unmapped character (punctuation, digit, etc.)
    result += inputWord[i];
    i += 1;
  }

  return result;
}

/**
 * Detects the script of an input string (Kannada, Devanagari, Telugu, Tamil, Malayalam, or English).
 */
export function detectScript(text: string): "kn" | "hi" | "te" | "ta" | "ml" | "en" {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml";
  return "en";
}

/**
 * Checks if the text's primary script already matches the requested target language.
 */
export function isScriptMatchingLanguage(text: string, targetLang: string): boolean {
  if (!text || !text.trim()) return true;
  const langCode = (targetLang ? targetLang.split("-")[0].toLowerCase() : "en");
  const script = detectScript(text);
  if (langCode === "mr" && script === "hi") return true;
  if (langCode === "hi" && script === "hi") return true;
  return script === langCode;
}

/**
 * Converts text into target language only if the current script differs from the target language.
 * If already matching, preserves the text faithfully without alteration.
 */
export function convertTextIfLanguageDiffers(text: string, targetLang: string): string {
  if (!text || !text.trim()) return text;
  const rawCode = (targetLang ? targetLang.split("-")[0].toLowerCase() : "en");
  const langCode = rawCode === "mr" ? "hi" : rawCode;
  if (isScriptMatchingLanguage(text, rawCode)) {
    return text;
  }
  return transliterateName(text, langCode);
}

/** Indic (Kannada, Devanagari, Telugu, Tamil) to Latin/English phonetic transliteration */
export function transliterateIndicToLatin(text: string): string {
  if (!text) return "";

  // Common titles & prefixes
  let s = text
    .replace(/ಶ್ರೀರಾಮ್|ಶ್ರೀರಾಮ/g, "Shreeram ")
    .replace(/ಶ್ರೀ/g, "Shree ")
    .replace(/ಶ್ರೀಯುತ/g, "Shriyuta ")
    .replace(/ಪಂಡಿತ್|ಪಂಡಿತ/g, "Pandit ")
    .replace(/ಅರ್ಚಕ/g, "Archaka ")
    .replace(/ಶಾಸ್ತ್ರಿ/g, "Shastri ")
    .replace(/ಪೂಜಾರಿ/g, "Pujari ")
    .replace(/ಭಟ್|ಭಟ್ಟ/g, "Bhat ")
    .replace(/ಹೆಗ್ಡೆ/g, "Hegde ")
    .replace(/ಜೋಶಿ/g, "Joshi ")
    .replace(/ರಾವ್/g, "Rao ")
    .replace(/ಗೌಡ/g, "Gowda ")
    .replace(/ವಿನಾಯಕ್|ವಿನಾಯಕ/g, "Vinayaka ").replace(/ಹಾಗೂ|ಮತ್ತು/g, "and ").replace(/(^|[\s_.,-])(ನಾಯಕ್|ನಾಯ್ಕ)(?=[\s_.,-]|$)/g, "$1Nayak ")
    .replace(/ಕುಮಾರ್/g, "Kumar ")
    .replace(/ಶರ್ಮಾ/g, "Sharma ")
    .replace(/ಮಂಜುನಾಥ್/g, "Manjunath ")
    .replace(/ವೆಂಕಟೇಶ್/g, "Venkatesh ")
    .replace(/ಗಜಾನನ/g, "Gajanana ")
    .replace(/ಗೌತಮ್/g, "Gowtam ")
    .replace(/ಸತ್ಯನಾರಾಯಣ/g, "Satyanarayana ")
    .replace(/ವರಮಹಾಲಕ್ಷ್ಮಿ|ವರಮಹಾಲಕ್ಷ್ಮೀ/g, "Varamahalakshmi ")
    .replace(/ಮಹಾಲಕ್ಷ್ಮಿ|ಮಹಾಲಕ್ಷ್ಮೀ/g, "Mahalakshmi ")
    .replace(/ಲಕ್ಷ್ಮಿ|ಲಕ್ಷ್ಮೀ/g, "Lakshmi ")
    .replace(/ರುದ್ರಾಭಿಷೇಕ/g, "Rudrabhisheka ")
    .replace(/ಮೃತ್ಯುಂಜಯ/g, "Mrityunjaya ")
    .replace(/ಸುದರ್ಶನ/g, "Sudarshana ")
    .replace(/ನವಗ್ರಹ/g, "Navagraha ")
    .replace(/ಚಂಡಿಕಾ|ಚಂಡಿ/g, "Chandi ")
    .replace(/ಗಣಪತಿ/g, "Ganapati ")
    .replace(/ವಿನಾಯಕ/g, "Vinayaka ")
    .replace(/ಆಯುಷ್ಯ/g, "Ayushya ")
    .replace(/ಧನ್ವಂತರಿ/g, "Dhanvantari ")
    .replace(/ಕಾಲಸರ್ಪ/g, "Kalasarpa ")
    .replace(/ಸರ್ಪ ಸಂಸ್ಕಾರ|ಸರ್ಪಸಂಸ್ಕಾರ/g, "Sarpa Samskara ")
    .replace(/ವಾಸ್ತು/g, "Vastu ")
    .replace(/ತ್ರಿಪಿಂಡಿ/g, "Tripindi ")
    .replace(/ಪ್ರೇತೋದ್ಧಾರ/g, "Pretoddhara ")
    .replace(/ಪಿಂಡ ಪ್ರದಾನ/g, "Pinda Pradana ")
    .replace(/ಪೂಜೆ|ಪೂಜಾ/g, "Pooja ")
    .replace(/ಹೋಮ/g, "Homa ")
    .replace(/ಹವನ/g, "Havana ")
    .replace(/ಶಾಂತಿ/g, "Shanti ")
    .replace(/ವ್ರತ/g, "Vrata ")
    .replace(/ಸಂಕಲ್ಪ/g, "Sankalpa ")
    .replace(/ಸೇವೆ/g, "Seva ")
    .replace(/ಅಭಿಷೇಕ/g, "Abhisheka ")
    .replace(/ಅರ್ಚನೆ/g, "Archana ")
    .replace(/ಶ್ರಾದ್ಧ/g, "Shraddha ")
    .replace(/ತರ್ಪಣ/g, "Tarpana ")
    .replace(/ಮಹಾಪೂಜೆ/g, "Mahapooja ");

  // Comprehensive character mapping for Indic Unicode: Kannada, Tamil, Telugu, Devanagari
  const indicMap: Record<string, string> = {
    // Kannada Vowels
    "ಅ": "a", "ಆ": "aa", "ಇ": "i", "ಈ": "ee", "ಉ": "u", "ಊ": "oo", "ಋ": "ru",
    "ಎ": "e", "ಏ": "e", "ಐ": "ai", "ಒ": "o", "ಓ": "o", "ಔ": "au", "ಅಂ": "am", "ಅಃ": "ah",
    // Kannada Consonants
    "ಕ": "ka", "ಖ": "kha", "ಗ": "ga", "ಘ": "gha", "ಙ": "nga",
    "ಚ": "cha", "ಛ": "chha", "ಜ": "ja", "ಝ": "jha", "ಞ": "nya",
    "ಟ": "ta", "ಠ": "tha", "ಡ": "da", "ಢ": "dha", "ಣ": "na",
    "ತ": "ta", "ಥ": "tha", "ದ": "da", "ಧ": "dha", "ನ": "na",
    "ಪ": "pa", "ಫ": "pha", "ಬ": "ba", "ಭ": "bha", "ಮ": "ma",
    "ಯ": "ya", "ರ": "ra", "ಱ": "ra", "ಲ": "la", "ವ": "va",
    "ಶ": "sha", "ಷ": "sha", "ಸ": "sa", "ಹ": "ha", "ಳ": "la",
    // Kannada Matras
    "ಾ": "aa", "ಿ": "i", "ೀ": "ee", "ು": "u", "ೂ": "oo", "ೃ": "ru",
    "ೆ": "e", "ೇ": "e", "ೈ": "ai", "ೊ": "o", "ೋ": "o", "ೌ": "au",
    "ಂ": "m", "ಃ": "h",

    // Tamil Vowels (0x0B80 - 0x0BFF)
    "அ": "a", "ஆ": "aa", "இ": "i", "ஈ": "ee", "உ": "u", "ஊ": "oo",
    "எ": "e", "ஏ": "e", "ஐ": "ai", "ஒ": "o", "ஓ": "o", "ஔ": "au", "ஃ": "h",
    // Tamil Consonants
    "க": "ka", "ங": "nga", "ச": "cha", "ஞ": "nya", "ட": "ta", "ண": "na",
    "த": "ta", "ந": "na", "ன": "na", "ப": "pa", "ம": "ma", "ய": "ya",
    "ர": "ra", "ற": "ra", "ல": "la", "ள": "la", "ழ": "zha", "வ": "va",
    "ஷ": "sha", "ஸ": "sa", "ஹ": "ha", "ஜ": "ja",
    // Tamil Matras
    "ா": "aa", "ி": "i", "ீ": "ee", "ு": "u", "ூ": "oo",
    "ெ": "e", "ே": "e", "ை": "ai", "ொ": "o", "ோ": "o", "ௌ": "au",

    // Telugu Vowels (0x0C00 - 0x0C7F)
    "అ": "a", "ఆ": "aa", "ఇ": "i", "ఈ": "ee", "ఉ": "u", "ఊ": "oo", "ఋ": "ru",
    "ఎ": "e", "ఏ": "e", "ఐ": "ai", "ఒ": "o", "ఓ": "o", "ఔ": "au", "అం": "am", "అః": "ah",
    // Telugu Consonants
    "క": "ka", "ఖ": "kha", "గ": "ga", "ఘ": "gha", "ఙ": "nga",
    "చ": "cha", "ఛ": "chha", "జ": "ja", "ఝ": "jha", "ఞ": "nya",
    "ట": "ta", "ఠ": "tha", "డ": "da", "ఢ": "dha", "ణ": "na",
    "త": "ta", "థ": "tha", "ద": "da", "ధ": "dha", "న": "na",
    "ప": "pa", "ఫ": "pha", "బ": "ba", "భ": "bha", "మ": "ma",
    "య": "ya", "ర": "ra", "ఱ": "ra", "ల": "la", "వ": "va",
    "శ": "sha", "ష": "sha", "స": "sa", "హ": "ha", "ళ": "la",
    // Telugu Matras
    "ా": "aa", "ి": "i", "ీ": "ee", "ు": "u", "ూ": "oo", "ృ": "ru",
    "ె": "e", "ే": "e", "ై": "ai", "ొ": "o", "ో": "o", "ౌ": "au",
    "ం": "m", "ః": "h",

    // Devanagari Vowels (0x0900 - 0x097F)
    "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ru",
    "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "अं": "am", "अः": "ah", "ॐ": "Om",
    // Devanagari Consonants
    "क": "ka", "ख": "kha", "ग": "ga", "घ": "gha", "ङ": "nga",
    "च": "cha", "छ": "chha", "ज": "ja", "झ": "jha", "ञ": "nya",
    "ट": "ta", "ठ": "tha", "ड": "da", "ढ": "dha", "ण": "na",
    "त": "ta", "थ": "tha", "द": "da", "ध": "dha", "न": "na",
    "प": "pa", "फ": "pha", "ब": "ba", "भ": "bha", "म": "ma",
    "य": "ya", "र": "ra", "ल": "la", "व": "va",
    "श": "sha", "ष": "sha", "स": "sa", "ह": "ha", "ळ": "la",
    // Devanagari Matras
    "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ru",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ं": "m", "ः": "h"
  };

  const viramas = new Set(["್", "்", "్", "्"]);
  const matras = new Set([
    "ಾ", "ಿ", "ೀ", "ು", "ೂ", "ೃ", "ೆ", "ೇ", "ೈ", "ೊ", "ೋ", "ೌ",
    "ா", "ி", "ீ", "ு", "ூ", "ெ", "ே", "ை", "ொ", "ோ", "ௌ",
    "ా", "ి", "ీ", "ు", "ూ", "ృ", "ె", "ే", "ై", "ొ", "ో", "ౌ",
    "ा", "ि", "ी", "ु", "ू", "ृ", "े", "ै", "ो", "ौ"
  ]);

  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (viramas.has(ch)) {
      // Halant/Virama/Pulli removes the trailing 'a' of previous consonant
      if (out.endsWith("a")) {
        out = out.slice(0, -1);
      }
    } else if (matras.has(ch)) {
      if (out.endsWith("a")) {
        out = out.slice(0, -1);
      }
      out += indicMap[ch] || "";
    } else if (indicMap[ch] !== undefined) {
      out += indicMap[ch];
    } else {
      out += ch;
    }
  }

  return out.replace(/\s+/g, " ").trim();
}

/**
 * Transliterates English/Indic names into the requested target language (kn, hi, te, ta, en).
 */
// Brahmic Script Offsets
const SCRIPT_OFFSETS: Record<string, number> = {
  hi: 0x0900,
  mr: 0x0900,
  te: 0x0c00,
  kn: 0x0c80,
  ml: 0x0d00
};

// Tamil consonant/vowel remapping table (offsets 0x00 to 0x7F)
const TAMIL_OFFSET_MAP: Record<number, number> = {
  0x02: 0x02, // anusvara
  0x05: 0x05, // a
  0x06: 0x06, // aa
  0x07: 0x07, // i
  0x08: 0x08, // ee
  0x09: 0x09, // u
  0x0a: 0x0a, // oo
  0x0e: 0x0e, // e
  0x0f: 0x0f, // ee
  0x10: 0x10, // ai
  0x12: 0x12, // o
  0x13: 0x13, // oo
  0x14: 0x14, // au
  0x15: 0x15, // ka
  0x16: 0x15, // kha -> ka
  0x17: 0x15, // ga -> ka
  0x18: 0x15, // gha -> ka
  0x19: 0x19, // nga
  0x1a: 0x1a, // cha
  0x1b: 0x1a, // chha -> cha
  0x1c: 0x1a, // ja -> cha
  0x1d: 0x1a, // jha -> cha
  0x1e: 0x1e, // nya
  0x1f: 0x1f, // tta
  0x20: 0x1f, // ttha -> tta
  0x21: 0x1f, // dda -> tta
  0x22: 0x1f, // ddha -> tta
  0x23: 0x23, // nna
  0x24: 0x24, // ta
  0x25: 0x24, // tha -> ta
  0x26: 0x24, // da -> ta
  0x27: 0x24, // dha -> ta
  0x28: 0x28, // na
  0x2a: 0x2a, // pa
  0x2b: 0x2a, // pha -> pa
  0x2c: 0x2a, // ba -> pa
  0x2d: 0x2a, // bha -> pa
  0x2e: 0x2e, // ma
  0x2f: 0x2f, // ya
  0x30: 0x30, // ra
  0x32: 0x32, // la
  0x33: 0x33, // lha
  0x35: 0x35, // va
  0x36: 0x37, // sha -> ssa (0x0BB7)
  0x37: 0x37, // ssa (0x0BB7)
  0x38: 0x38, // sa (0x0BB8)
  0x39: 0x39, // ha (0x0BB9)
  0x3e: 0x3e, // aa
  0x3f: 0x3f, // i
  0x40: 0x40, // ee
  0x41: 0x41, // u
  0x42: 0x42, // oo
  0x46: 0x46, // e
  0x47: 0x47, // ee
  0x48: 0x48, // ai
  0x4a: 0x4a, // o
  0x4b: 0x4b, // oo
  0x4c: 0x4c, // au
  0x4d: 0x4d  // virama
};

export function convertIndicScript(text: string, targetLang: "kn" | "hi" | "mr" | "te" | "ta" | string): string {
  if (!text) return text;
  const cleanTarget = targetLang === "mr" ? "hi" : targetLang;
  if (cleanTarget === "ta") {
    let res = "";
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      let srcBase = 0;
      if (code >= 0x0900 && code <= 0x097f) srcBase = 0x0900;
      else if (code >= 0x0c00 && code <= 0x0c7f) srcBase = 0x0c00;
      else if (code >= 0x0c80 && code <= 0x0cff) srcBase = 0x0c80;
      else if (code >= 0x0b80 && code <= 0x0bff) srcBase = 0x0b80;
      else if (code >= 0x0d00 && code <= 0x0d7f) srcBase = 0x0d00;

      if (srcBase !== 0) {
        const offset = code - srcBase;
        const mapped = TAMIL_OFFSET_MAP[offset];
        if (mapped !== undefined) {
          res += String.fromCharCode(0x0b80 + mapped);
        }
      } else {
        res += text[i];
      }
    }
    return res;
  }

  const targetBase = SCRIPT_OFFSETS[cleanTarget];
  if (!targetBase) return text;

  let res = "";
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    let srcBase = 0;
    if (code >= 0x0900 && code <= 0x097f) srcBase = 0x0900;
    else if (code >= 0x0b80 && code <= 0x0bff) srcBase = 0x0b80;
    else if (code >= 0x0c00 && code <= 0x0c7f) srcBase = 0x0c00;
    else if (code >= 0x0c80 && code <= 0x0cff) srcBase = 0x0c80;
    else if (code >= 0x0d00 && code <= 0x0d7f) srcBase = 0x0d00;

    if (srcBase !== 0) {
      const offset = code - srcBase;
      res += String.fromCharCode(targetBase + offset);
    } else {
      res += text[i];
    }
  }
  return res;
}

/**
 * Transliterates English/Indic names into the requested target language (kn, hi, mr, te, ta, ml, en).
 */
export function transliterateName(inputName: string, targetLang: string): string {
  if (!inputName || !inputName.trim()) return inputName;
  const rawCode = (targetLang ? targetLang.split("-")[0].toLowerCase() : "en");
  const langCode = (rawCode === "mr" ? "hi" : rawCode) as "kn" | "hi" | "te" | "ta" | "ml" | "en";
  const nameTrimmed = inputName.trim();
  const inputScript = detectScript(nameTrimmed);

  // If the input is already in the requested target script with no foreign Indic contamination
  const isMatch = (rawCode === "mr" || rawCode === "hi") ? inputScript === "hi" : inputScript === langCode;
  if (isMatch) {
    if (langCode !== "kn" && /[\u0C80-\u0CFF]/.test(nameTrimmed)) {
      // Contains foreign Kannada letters - proceed to transliterate
    } else if (langCode === "en" && /[\u0900-\u0D7F]/.test(nameTrimmed)) {
      // Contains Indic letters - proceed to transliterate
    } else {
      return nameTrimmed;
    }
  }

  // 1. Direct whole-name dictionary lookup
  const lowerWhole = nameTrimmed.toLowerCase();
  if (NAME_DICTIONARY[lowerWhole]) {
    if (NAME_DICTIONARY[lowerWhole][langCode]) {
      return NAME_DICTIONARY[lowerWhole][langCode];
    }
    if (langCode === "ml" && (NAME_DICTIONARY[lowerWhole].kn || NAME_DICTIONARY[lowerWhole].hi)) {
      return convertIndicScript(NAME_DICTIONARY[lowerWhole].kn || NAME_DICTIONARY[lowerWhole].hi, "ml");
    }
  }
  for (const map of Object.values(NAME_DICTIONARY)) {
    for (const val of Object.values(map)) {
      if (val.toLowerCase() === lowerWhole) {
        if (map[langCode]) return map[langCode];
        if (langCode === "ml" && (map.kn || map.hi)) return convertIndicScript(map.kn || map.hi, "ml");
        return val;
      }
    }
  }

  // 2. Multi-word phrase substitutions from dictionary (e.g. "vinayaka shanti", "kuja shanti", "narayana bali")
  let processed = nameTrimmed;

  if (langCode === "en") {
    // English output: convert words to English
    const words = processed.split(/\s+/);
    const translatedWords = words.map((word) => {
      const wLower = word.toLowerCase();
      if (NAME_DICTIONARY[wLower] && NAME_DICTIONARY[wLower].en) {
        return NAME_DICTIONARY[wLower].en;
      }
      for (const map of Object.values(NAME_DICTIONARY)) {
        for (const val of Object.values(map)) {
          if (val.toLowerCase() === wLower) {
            return map.en || val;
          }
        }
      }
      return transliterateIndicToLatin(word);
    });
    return translatedWords.join(" ").replace(/\s+/g, " ").trim();
  }

  // Indic target (kn, hi, te, ta, ml):
  const words = processed.split(/\s+/);
  const translatedWords = words.map((word) => {
    const wLower = word.toLowerCase();
    // Dictionary word match
    if (NAME_DICTIONARY[wLower]) {
      if (NAME_DICTIONARY[wLower][langCode]) {
        return NAME_DICTIONARY[wLower][langCode];
      }
      if (langCode === "ml" && (NAME_DICTIONARY[wLower].kn || NAME_DICTIONARY[wLower].hi)) {
        return convertIndicScript(NAME_DICTIONARY[wLower].kn || NAME_DICTIONARY[wLower].hi, "ml");
      }
    }
    for (const map of Object.values(NAME_DICTIONARY)) {
      for (const val of Object.values(map)) {
        if (val.toLowerCase() === wLower) {
          if (map[langCode]) return map[langCode];
          if (langCode === "ml" && (map.kn || map.hi)) return convertIndicScript(map.kn || map.hi, "ml");
          return val;
        }
      }
    }

    // If word contains Indic characters, use authentic Brahmic script conversion
    if (/[\u0900-\u0D7F]/.test(word)) {
      return convertIndicScript(word, langCode);
    }

    // Fallback phonetic transliteration for English word
    return phoneticTransliterateWord(word, langCode);
  });

  let result = translatedWords.join(" ").replace(/\s+/g, " ").trim();

  // Final Script Purity Guard:
  // If target is NOT kn, convert any remaining Kannada characters into target script
  if (langCode !== "kn" && /[\u0C80-\u0CFF]/.test(result)) {
    result = convertIndicScript(result, langCode);
  }
  return result;
}

/**
 * Converts Western digits to Indic digits for the specified language.
 */
export function toIndicDigits(num: number | string, targetLang: string): string {
  const s = String(num);
  if (targetLang === "kn") {
    const knDigits = ["೦", "೧", "೨", "೩", "೪", "೫", "೬", "೭", "೮", "೯"];
    return s.replace(/\d/g, (d) => knDigits[parseInt(d, 10)]);
  }
  if (targetLang === "hi" || targetLang === "mr") {
    const hiDigits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
    return s.replace(/\d/g, (d) => hiDigits[parseInt(d, 10)]);
  }
  if (targetLang === "te") {
    const teDigits = ["౦", "౧", "౨", "౩", "౪", "౫", "౬", "౭", "౮", "౯"];
    return s.replace(/\d/g, (d) => teDigits[parseInt(d, 10)]);
  }
  if (targetLang === "ta") {
    const taDigits = ["௦", "௧", "௨", "௩", "௪", "௫", "௬", "௭", "௮", "௯"];
    return s.replace(/\d/g, (d) => taDigits[parseInt(d, 10)]);
  }
  return s;
}

/**
 * Master Devotee Name Resolver for Baggona Panchanga & 5-Year Forecasts.
 * Rules:
 * 1. If name is missing / empty / generic placeholder -> returns authentic localized fallback:
 *    kn: "ಭಕ್ತರು", mr: "जातक", hi: "जातक", te: "జాతకుడు", ta: "ஜாதகர்", en: "Devotee".
 * 2. Checks what language/script the devotee name is provided in.
 * 3. If already in the target language's script, preserves it without modification.
 * 4. If differing (e.g. English input with Kannada/Hindi/Marathi/Telugu/Tamil selected,
 *    or Indic input with English selected), automatically transliterates to target script.
 */
export function resolveDevoteeDisplayName(
  rawName: string | undefined | null,
  targetLang: string = "kn"
): string {
  const lang = (targetLang ? targetLang.split("-")[0].toLowerCase() : "kn");
  const defaultNames: Record<string, string> = {
    kn: "ಭಕ್ತರು",
    mr: "जातक",
    hi: "जातक",
    te: "జాతకుడు",
    ta: "ஜாதகர்",
    ml: "ഭക്തൻ",
    en: "Devotee"
  };

  const trimmed = (rawName || "").trim();
  const lower = trimmed.toLowerCase();
  if (
    !trimmed ||
    lower === "devotee" ||
    lower === "devotee name" ||
    lower === "name" ||
    lower === "ಭಕ್ತರು" ||
    lower === "जातक" ||
    lower === "జాతకుడు" ||
    lower === "ஜாதகர்" ||
    lower === "भक्त" ||
    lower === "भक्तరు"
  ) {
    return defaultNames[lang] || defaultNames.en;
  }

  // 1. If target is English
  if (lang === "en") {
    if (/[\u0900-\u0D7F]/.test(trimmed)) {
      return transliterateIndicToLatin(trimmed);
    }
    return trimmed;
  }

  // 2. If target is Kannada
  if (lang === "kn") {
    if (/[\u0C80-\u0CFF]/.test(trimmed)) {
      return trimmed;
    }
    return transliterateName(trimmed, "kn");
  }

  // 3. If target is Marathi or Hindi
  if (lang === "mr" || lang === "hi") {
    if (/[\u0900-\u097F]/.test(trimmed)) {
      return trimmed;
    }
    return transliterateName(trimmed, "hi");
  }

  // 4. If target is Telugu
  if (lang === "te") {
    if (/[\u0C00-\u0C7F]/.test(trimmed)) {
      return trimmed;
    }
    return transliterateName(trimmed, "te");
  }

  // 5. If target is Tamil
  if (lang === "ta") {
    if (/[\u0B80-\u0BFF]/.test(trimmed)) {
      return trimmed;
    }
    return transliterateName(trimmed, "ta");
  }

  // 6. If target is Malayalam
  if (lang === "ml") {
    if (/[\u0D00-\u0D7F]/.test(trimmed)) {
      return trimmed;
    }
    return transliterateName(trimmed, "ml");
  }

  return trimmed;
}

/**
 * Transliterates all core devotee and ritual fields for pure multilingual PDF generation.
 */
export function transliterateAllDevoteeFields(
  fields: {
    name?: string;
    priestName?: string;
    city?: string;
    poojaName?: string;
    pincode?: string;
  },
  targetLang: string
) {
  const cleanLang = (targetLang || "kn").toLowerCase();
  return {
    name: fields.name ? resolveDevoteeDisplayName(fields.name, cleanLang) : "",
    priestName: fields.priestName ? transliterateName(fields.priestName, cleanLang) : "",
    city: fields.city ? transliterateName(fields.city, cleanLang) : "",
    poojaName: fields.poojaName ? transliterateName(fields.poojaName, cleanLang) : "",
    pincode: fields.pincode ? toIndicDigits(fields.pincode, cleanLang) : ""
  };
}

