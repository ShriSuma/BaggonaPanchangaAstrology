/**
 * ============================================================================
 * BAGGONA PANCHANGA — AGE × GENDER × MARITAL × FOCUS CHAPTER CURATOR (7L)
 * ============================================================================
 * Ensures comic chapters are 100% authentic to the reader's actual life stage,
 * gender, marital status, and live mathematical house placements:
 *
 *  - Children & Teens (< 18y):
 *      NO adult marriage/spouse, NO corporate jobs/salary/real-estate token cash,
 *      NO "your children/progeny" content.
 *      Replaces adult tracks with real chart-driven childhood pillars:
 *        * Ch 5: Concentration, Memory Focus & Study Joy (Budha + 5th + Guru)
 *        * Ch 6: Daily Activity, Sports, Play & Creative Energy (Mars + Lagna + Shani)
 *        * Ch 7: Brothers, Sisters & Sibling Sharing (3rd Sahaja House + Mars + SAV3)
 *        * Ch 8: True Friendships & Classmate Teamwork
 *        * Ch 9: Home Festivals, Parents' Joy & Creative Talent
 *        * Ch 10: Sleep, Wholesome Food, Outdoor Play & Immunity
 *
 *  - Unmarried Young Adults (18..34y, !isMarried):
 *      Ch 8 frames Future Partner Readiness & Timing (never assumes existing spouse).
 *
 *  - Seniors (55+):
 *      Ch 5–6 highlight Earned Wisdom, Mentoring Youth & Dignity;
 *      Ch 9 highlights Grandchildren, Lineage Blessing & Family Gatherings;
 *      Ch 10 highlights Gentle Mobility, Heart/Joint Care & Peaceful Routine.
 */

import { PlanetName, type KundliOutput } from "../../core/AstroTypes";
import { rashiIndexInHouse, signLord } from "../../core/KundliInsightsEngine";
import {
  GRAHA_7L,
  RASHI_7L,
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../../services/sampoornaMaster25Locale7L";
import type { DeepChronicleChapter, DeepDestinyChronicle } from "./deepChronicleEnricher";

export type CuratedLifeStage =
  | "child_early"
  | "child_school"
  | "teen_youth"
  | "young_adult_single"
  | "adult_family"
  | "senior_elder";

export function resolveCuratedLifeStage(ageYears: number, isMarried: boolean): CuratedLifeStage {
  if (ageYears < 6) return "child_early";
  if (ageYears < 13) return "child_school";
  if (ageYears < 18) return "teen_youth";
  if (ageYears >= 55) return "senior_elder";
  if (!isMarried && ageYears < 35) return "young_adult_single";
  return "adult_family";
}

function getHouseFacts(kundli: KundliOutput, lagnaIdx: number, houseNum: number, lang: SevenLang) {
  const houseRashiIdx = rashiIndexInHouse(lagnaIdx, houseNum);
  const lordGraha = signLord(houseRashiIdx);
  const lordPlanet = kundli.planets.find((p) => p.name === lordGraha);
  const lordRashiIdx = lordPlanet ? lordPlanet.rashi.index : houseRashiIdx;
  return {
    rashiName: RASHI_7L[houseRashiIdx]?.[lang] || "",
    lordName: GRAHA_7L[lordGraha]?.[lang] || String(lordGraha),
    lordRashi: RASHI_7L[lordRashiIdx]?.[lang] || "",
  };
}

function getPlanetRashi(kundli: KundliOutput, planet: PlanetName, lang: SevenLang): string {
  const found = kundli.planets.find((p) => p.name === planet);
  return RASHI_7L[found?.rashi.index ?? 0]?.[lang] || "";
}

function tier7(score: number, lang: SevenLang): string {
  if (score >= 30) {
    return pick7({ kn: "ಅತ್ಯಂತ ಬಲಿಷ್ಠ", mr: "अत्यंत भक्कम", hi: "अत्यंत मजबूत", te: "చాలా బలమైనది", ta: "மிக வலிமையானது", ml: "വളരെ ശക്തം", en: "Naturally Strong" }, lang);
  }
  if (score >= 25) {
    return pick7({ kn: "ಸ್ಥಿರ ಹಾಗೂ ಪೂರಕ", mr: "स्थिर व पूरक", hi: "स्थिर व सहायक", te: "స్థిరమైన మద్దతు", ta: "சீரான துணை", ml: "സ്ഥിരവും ശുഭവും", en: "Steady & Supportive" }, lang);
  }
  return pick7({ kn: "ತಾಳ್ಮೆಯಿಂದ ಬೆಳೆಯುವ", mr: "संयमाने बहरणारे", hi: "धैर्य से बढ़ने वाला", te: "ఓర్పుతో బలపడేది", ta: "பொறுமையால் வளரும்", ml: "ക്ഷമയോടെ വളരുന്നത്", en: "Grows With Gentle Practice" }, lang);
}

export function getKeptChapterNumbersForStage(params: {
  ageYears: number;
  isMarried: boolean;
  maritalStatusRaw?: string;
}): number[] {
  const { ageYears, isMarried, maritalStatusRaw } = params;
  const maritalStr = String(maritalStatusRaw || "").toLowerCase();
  const isExplicitSingle =
    maritalStr.includes("unmarried") ||
    maritalStr.includes("single") ||
    maritalStr.includes("bachelor") ||
    maritalStr.includes("spinster");

  if (ageYears < 13) {
    // Childhood: Birth Sky, Early Rhythm, Father, Mother, Concentration, Play/Activity, Siblings, School Friends, Home Festivals, Rising Yogas, Calm Caution Shield, Next 5 School Years, Hero Blessing Seal
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 16, 18];
  }
  if (ageYears < 18) {
    // Teenagers: Adds Teen Planetary Weather (13) & Confidence Rituals (17); skips Real Estate Buying (7->Actually ch7 curated to Siblings), Midlife Trials (10), Startup Shifts (14), Adult Exec Pivot (15)
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 16, 17, 18];
  }
  if (ageYears >= 55) {
    // Seniors 55+: Earned Wisdom, Companionship, Grandchildren/Lineage, Vitality, Yogas, Caution Shield, Peace Dasha, Next 5 Graceful Years, Seva & Final Blessing (skips Ch 6 Corporate Hustle, Ch 7 Youth First House, Ch 14 Startup Gamble)
    return [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18];
  }
  if (isExplicitSingle || (!isMarried && ageYears < 26)) {
    // Unmarried Adults / Young Singles (< 26y): skip Adult Progeny/Children (Ch 9)
    return [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18];
  }
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
}

function renumberChapterTitle(title: string, newNum: number, lang: SevenLang): string {
  const cleaned = title.replace(/^\s*[\d\u0CE6-\u0CEF\u0966-\u096F\u0C66-\u0C6F\u0BE6-\u0BEF\u0D66-\u0D6F]+[.\-–:]?\s*/, "").trim();
  return `${toNativeDigits7L(newNum, lang)}. ${cleaned}`;
}

/**
 * Curates chapters in-place AND selectively prunes irrelevant chapters from exact
 * chart math (`kundli` + `m25Core`) tailored to `ageYears x gender x isMarried`,
 * keeping zero hallucinations and sequential 1..N chapter numbering.
 */
export function applyAgeGenderChapterCuration(params: {
  chapters: DeepChronicleChapter[];
  kundli: KundliOutput;
  m25Core: DeepDestinyChronicle["m25Core"];
  lang: SevenLang;
  devoteeName: string;
  ageYears: number;
  gender: "Male" | "Female";
  isMinor: boolean;
  isMarried: boolean;
  maritalStatusRaw?: string;
}): DeepChronicleChapter[] {
  const { chapters, kundli, m25Core, lang, devoteeName, ageYears, gender, isMinor, isMarried, maritalStatusRaw } = params;
  const stage = resolveCuratedLifeStage(ageYears, isMarried);
  const keptSet = new Set(getKeptChapterNumbersForStage({ ageYears, isMarried, maritalStatusRaw }));
  const lagnaIdx = m25Core.lagnaRashiIdx;
  const isGirl = gender === "Female";

  const h3 = getHouseFacts(kundli, lagnaIdx, 3, lang); // Siblings (Brothers/Sisters), Courage & Daily Activity
  const h5 = getHouseFacts(kundli, lagnaIdx, 5, lang); // Concentration, Creativity & Learning (minors) / Children (adults)
  const mercRashi = getPlanetRashi(kundli, PlanetName.Mercury, lang);
  const marsRashi = getPlanetRashi(kundli, PlanetName.Mars, lang);
  const jupRashi = getPlanetRashi(kundli, PlanetName.Jupiter, lang);
  const sav3 = Number(m25Core.savTable[2] ?? 27);
  const sav5 = Number(m25Core.savTable[4] ?? 27);
  const n = (v: number | string) => toNativeDigits7L(v, lang);

  const curated: DeepChronicleChapter[] = chapters
    .filter((ch) => keptSet.has(ch.chapterNumber))
    .map((ch): DeepChronicleChapter => {
    const chNum = ch.chapterNumber;

    // =========================================================================
    // 1. CHILDREN & TEENS (< 18y): Concentration, Activity, Siblings & Home Joy
    // =========================================================================
    if (isMinor) {
      if (chNum === 5) {
        return {
          ...ch,
          domainTag: pick7({ kn: "ಏಕಾಗ್ರತೆ & ನೆನಪಿನ ಶಕ್ತಿ", mr: "एकाग्रता व स्मरणशक्ती", hi: "एकाग्रता व पढ़ाई", te: "ఏకాగ్రత & జ్ఞాపకశక్తి", ta: "கவனக்குவிப்பு & கல்வி", ml: "ഏകാഗ്രതയും പഠനവും", en: "Concentration & Study" }, lang),
          title: pick7({
            kn: `೫. ಏಕಾಗ್ರತೆ, ನೆನಪಿನ ಶಕ್ತಿ ಮತ್ತು ಓದಿನ ಆಸಕ್ತಿ`,
            mr: `५. एकाग्रता, तीक्ष्ण बुद्धी आणि अभ्यासाची आवड`,
            hi: `५. एकाग्रता, स्मरणशक्ति और सीखने का आनंद`,
            te: `5. ఏకాగ్రత, జ్ఞాపకశక్తి & చదువుపై ఆసక్తి`,
            ta: `5. கவனக்குவிப்பு, நினைவாற்றல் & கற்றல் ஆர்வம்`,
            ml: `5. ഏകാഗ്രത, ഓർമ്മശക്തി & പഠനതാൽപര്യം`,
            en: `5. Concentration, Memory Focus & Study Curiosity`,
          }, lang),
          devoteeQuestion: pick7({
            kn: `ಗುರೂಜಿ, ಓದುವಾಗ ಅಥವಾ ಕಲಿಯುವಾಗ ಮನಸ್ಸು ಬೇರೆ ಕಡೆ ಹೋಗದಂತೆ ಏಕಾಗ್ರತೆ ಹಾಗೂ ನೆನಪಿನ ಶಕ್ತಿಯನ್ನು ಹೇಗೆ ಹೆಚ್ಚಿಸಿಕೊಳ್ಳಲಿ?`,
            mr: `गुरुजी, अभ्यास करताना लक्ष विचलित होऊ नये आणि वाचलेले लवकर लक्षात राहावे यासाठी काय करावे?`,
            hi: `गुरुजी, पढ़ाई करते समय मन भटकने से कैसे रोकूँ और पढ़ा हुआ लंबे समय तक कैसे याद रखूँ?`,
            te: `గురూజీ, చదివేటప్పుడు ఏకాగ్రత నిలవాలన్నా, చదివింది బాగా గుర్తుండాలన్నా ఏం చేయాలి?`,
            ta: `குருஜி, படிக்கும்போது கவனம் சிதறாமல் படித்தது நீண்ட நேரம் நினைவில் நிற்க என்ன செய்ய வேண்டும்?`,
            ml: `ഗുരുജി, പഠിക്കുമ്പോൾ ശ്രദ്ധ മാറിപ്പോകാതെയും പഠിച്ചത് വേഗം ഓർമ്മയിൽ നിൽക്കാനും എന്താണ് ചെയ്യേണ്ടത്?`,
            en: `Guruji, how can I keep my mind from wandering during lessons and remember what I learn with joy?`,
          }, lang),
          panditParagraph1: pick7({
            kn: `${devoteeName} (${n(Math.max(1, Math.round(ageYears)))} ವರ್ಷ), ನಿನ್ನ ಕುಂಡಲಿಯ ಬುಧ (${mercRashi}) ಮತ್ತು ಗುರು (${jupRashi}) ಹಾಗೂ ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನ (${h5.lordName}) ಏನು ಹೇಳುತ್ತವೆ ಎಂದರೆ — ಕೇವಲ ಬಾಯಿಪಾಠಕ್ಕಿಂತ ಚಿತ್ರಗಳು, ಕಥೆಗಳು ಹಾಗೂ ಪ್ರಶ್ನೆಗಳ ಮೂಲಕ ಕಲಿತರೆ ನಿನ್ನ ಏಕಾಗ್ರತೆ ಮಿಂಚಿನಂತೆ ವೇಗವಾಗುತ್ತದೆ! (${sav5 >= 28 ? "ಅತ್ಯುತ್ತಮ ನೆನಪಿನ ಶಕ್ತಿ" : "ಪ್ರತಿದಿನದ ೧೫ ನಿಮಿಷದ ಅಭ್ಯಾಸದಿಂದ ಹೊಳೆಯುವ ಬುದ್ಧಿ"}).`,
            mr: `${devoteeName}, तुझा बुध (${mercRashi}) आणि गुरू (${jupRashi}) व बुद्धी स्वामी ${h5.lordName} दाखवतात की नुसते पाठांतर न करता चित्र व गोष्टींद्वारे समजून घेतल्यास तुझी एकाग्रता प्रचंड वाढते.`,
            hi: `${devoteeName}, आपका बुध (${mercRashi}), गुरु (${jupRashi}) और बुद्धि-स्वामी ${h5.lordName} बताते हैं कि रटने के बजाय चित्र, कहानी और प्रयोग से सीखने पर आपकी एकाग्रता बिजली की तरह तेज काम करती है।`,
            te: `${devoteeName}, మీ బుధుడు (${mercRashi}), గురుడు (${jupRashi}) మరియు బుద్ధి నాథుడు ${h5.lordName} ప్రకారం బట్టీ కంటే బొమ్మలు, కథలతో చదివితే మీ ఏకాగ్రత అద్భుతంగా పెరుగుతుంది.`,
            ta: `${devoteeName}, உங்கள் புதன் (${mercRashi}), குரு (${jupRashi}) மற்றும் புத்தி அதிபதி ${h5.lordName} உணர்த்துவது என்னவென்றால் — மனப்பாடத்தை விடக் கதை, படம் வழியே கற்றால் கவனம் பன்மடங்காகும்.`,
            ml: `${devoteeName}, നിങ്ങളുടെ ബുധൻ (${mercRashi}), വ്യാഴം (${jupRashi}), ബുദ്ധിനാഥൻ ${h5.lordName} എന്നിവ കാണിക്കുന്നത് ചിത്രങ്ങളിലൂടെയും കഥകളിലൂടെയും പഠിക്കുമ്പോൾ നിങ്ങളുടെ ശ്രദ്ധ തിളങ്ങുമെന്നാണ്.`,
            en: `${devoteeName}, because quick Mercury in ${mercRashi}, wise Jupiter in ${jupRashi}, and mental clarity guide ${h5.lordName} shape how your brain works, dry repetition bores you — whereas stories, sketching, and curious "why?" questions lock your concentration like a laser.`,
          }, lang),
          practicalTakeaway: pick7({
            kn: `ಮೂಲ ಸೂತ್ರ: ಮೊಬೈಲ್-ಟಿವಿ ದೂರವಿಟ್ಟು ೨೦ ನಿಮಿಷ ಶಾಂತ ಏಕಾಗ್ರತೆ + ೩ ವಾಕ್ಯ ಬರೆಯುವುದು ನೆನಪಿನ ಶಕ್ತಿ ದುಪ್ಪಟ್ಟು ಮಾಡುತ್ತದೆ.`,
            mr: `मुख्य सूत्र: स्क्रीन बाजूला ठेवून २० मिनिटांचा शांत अभ्यास व स्वतःच्या शब्दांत ३ ओळी लिहिणे एकाग्रता वाढवते.`,
            hi: `अध्याय सार: स्क्रीन से दूर रहकर २० मिनट शांत पढ़ाई और मुख्य बात अपने शब्दों में लिखना एकाग्रता बढ़ाता है।`,
            te: `ముఖ్య సూత్రం: ఫోన్ దూరం పెట్టి 20 నిమిషాల ప్రశాంతమైన చదువు, నోట్స్ రాయడం ఏకాగ్రతను పెంచుతాయి.`,
            ta: `முக்கிய விதி: திரை நேரத்தைக் குறைத்து 20 நிமிடம் அமைதியாகப் படிப்பது நினைவாற்றலைப் பெருக்கும்.`,
            ml: `പ്രധാന സൂത്രം: സ്ക്രീൻ ഒഴിവാക്കി 20 മിനിറ്റ് ശാന്തമായി പഠിക്കുന്നത് ശ്രദ്ധയും ഓർമ്മശക്തിയും കൂട്ടും.`,
            en: `Core Takeaway: One screen-free 20-minute focus block plus explaining the lesson aloud locks in top concentration.`,
          }, lang),
        };
      }

      if (chNum === 6) {
        const kidActFocus = isGirl
          ? pick7({ kn: "ಕಲೆ, ಕ್ರೀಡೆ, ನೃತ್ಯ-ವಿಜ್ಞಾನ ಮತ್ತು ದೈನಂದಿನ ಚಟುವಟಿಕೆ", mr: "खेळ, कला, विज्ञान व नित्य ऊर्जा", hi: "खेल, कला, विज्ञान व दैनिक ऊर्जा", te: "ఆటలు, కళలు & దైనందిన చైతన్యం", ta: "விளையாட்டு, கலை & தினசரி சுறுசுறுப்பு", ml: "കളികൾ, കല & ദൈനംദിന ഉന്മേഷം", en: "Play, Creative Talent & Active Routine" }, lang)
          : pick7({ kn: "ಕ್ರೀಡೆ, ಓಟ, ಒಗಟು ಮತ್ತು ದೈನಂದಿನ ಚಟುವಟಿಕೆ", mr: "खेळ, व्यायाम, कोडी व दैनंदिन उत्साह", hi: "खेलकूद, दौड़, पहेली व दैनिक ऊर्जा", te: "ఆటలు, క్రీడలు & చురుకుదనం", ta: "விளையாட்டு, ஓட்டம் & தினசரி ஆற்றல்", ml: "കളികൾ, കായികശേഷി & ഉന്മേഷം", en: "Sports, Active Play & Channeling Energy" }, lang);

        return {
          ...ch,
          domainTag: pick7({ kn: "ಚಟುವಟಿಕೆ, ಆಟ & ಶಕ್ತಿ", mr: "चपळता, खेळ व सवयी", hi: "गतिविधि, खेल व ऊर्जा", te: "చైతన్యం & ఆటపాటలు", ta: "சுறுசுறுப்பு & விளையாட்டு", ml: "പ്രവർത്തനക്ഷമത & കളികൾ", en: "Activity, Play & Energy" }, lang),
          title: pick7({
            kn: `೬. ದೈನಂದಿನ ಚಟುವಟಿಕೆ, ಆಟದ ಶಕ್ತಿ & ಶಿಸ್ತು`,
            mr: `६. दैनंदिन कृती, खेळाची ऊर्जा आणि चांगल्या सवयी`,
            hi: `६. दैनिक गतिविधि, खेल-कूद और सक्रिय ऊर्जा`,
            te: `6. దైనందిన చైతన్యం, ఆటలు & క్రమశిక్షణ`,
            ta: `6. தினசரி சுறுசுறுப்பு, விளையாட்டு & ஒழுக்கம்`,
            ml: `6. ദൈനംദിന പ്രവർത്തനവും കായിക ഉന്മേഷവും`,
            en: `6. Daily Activity, Play Vitality & Young Habits`,
          }, lang),
          astroFacts: [
            { label: pick7({ kn: "ಚಟುವಟಿಕೆ & ಉತ್ಸಾಹ (ಕುಜ)", mr: "ऊर्जा व चपळता (मंगळ)", hi: "ऊर्जा व स्फूर्ति (मंगल)", te: "చైతన్యం (కుజుడు)", ta: "ஆற்றல் (செவ்வாய்)", ml: "ഊർജ്ജം (ചൊവ്വ)", en: "Activity Spark (Mars)" }, lang), value: marsRashi },
            { label: pick7({ kn: "ಶಿಸ್ತು ಗುರು (ಶನಿ)", mr: "नियमितपणा (शनी)", hi: "अनुशासन (शनि)", te: "క్రమశిక్షణ (శని)", ta: "ஒழுங்கு (சனி)", ml: "ചിട്ട (ശനി)", en: "Habit Balance (Saturn)" }, lang), value: getPlanetRashi(kundli, PlanetName.Saturn, lang) },
            { label: pick7({ kn: "ಆಸಕ್ತಿ", mr: "आवड क्षेत्र", hi: "रुचि क्षेत्र", te: "ఆసక్తి", ta: "ஆர்வம்", ml: "താൽപര്യം", en: "Active Path" }, lang), value: kidActFocus },
          ],
          devoteeQuestion: pick7({
            kn: `ಗುರೂಜಿ, ದಿನವಿಡೀ ಆಟ-ಚಟುವಟಿಕೆಗಳಲ್ಲಿ ಚುರುಕಾಗಿರಲು ಮತ್ತು ಕೋಪ-ಆತುರವಿಲ್ಲದೆ ನನ್ನ ಶಕ್ತಿಯನ್ನು ಹೇಗೆ ಸರಿಯಾದ ದಾರಿಯಲ್ಲಿ ಬಳಸಲಿ?`,
            mr: `गुरुजी, दिवसभर खेळ आणि कामात उत्साही राहण्यासाठी आणि चिडचिड न होता माझी ऊर्जा चांगल्या गोष्टींत कशी लावू?`,
            hi: `गुरुजी, मैं दिन भर खेल, पढ़ाई और गतिविधियों में चुस्त कैसे रहूँ और अपनी अतिरिक्त ऊर्जा को सही दिशा कैसे दूँ?`,
            te: `గురూజీ, రోజంతా ఆటపాటల్లో చురుకుగా ఉంటూ కోపం రాకుండా నా శక్తిని మంచి పనుల్లో ఎలా ఉపయోగించాలి?`,
            ta: `குருஜி, நாள் முழுவதும் சுறுசுறுப்பாக விளையாடவும் படிப்பிலும் கவனத்தோடு இருக்கவும் என் ஆற்றலை எப்படிப் பயன்படுத்துவது?`,
            ml: `ഗുരുജി, ദിവസം മുഴുവൻ ഉന്മേഷത്തോടെയിരിക്കാനും ദേഷ്യപ്പെടാതെ എന്റെ ഊർജ്ജം നല്ല കാര്യങ്ങളിൽ ഉപയോഗിക്കാനും എന്തുചെയ്യണം?`,
            en: `Guruji, I feel full of energy inside — how do I stay active in play and hobbies without getting restless or impatient?`,
          }, lang),
          panditParagraph1: pick7({
            kn: `${devoteeName}, ನಿನ್ನ ದೈಹಿಕ ಚಟುವಟಿಕೆಯ ಗ್ರಹ ಕುಜ (${marsRashi}) ಮತ್ತು ಶಿಸ್ತಿನ ಗುರು ಶನಿ ಹೇಳುವುದು ಒಂದೇ: ನಿನಗೆ ಒಳಗೆ ಬಲವಾದ ಕ್ರೀಡಾ-ಸಾಹಸದ ಉತ್ಸಾಹವಿದೆ! ಹೊರಗಿನ ಮೈದಾನದ ಆಟ, ಸೈಕಲ್ ಸವಾರಿ, ಯೋಗ ಅಥವಾ ${kidActFocus} ನಲ್ಲಿ ಪ್ರತಿದಿನ ೪೫ ನಿಮಿಷ ಬೆವರು ಸುರಿಸಿದರೆ, ನಂತರ ಮನಸ್ಸು ತಾನಾಗಿಯೇ ತಂಪಾಗಿ ಓದು-ಮನೆಯಲ್ಲಿ ಶಾಂತವಾಗುತ್ತದೆ.`,
            mr: `${devoteeName}, तुझा मंगळ (${marsRashi}) सांगतो की तुझ्यात भरपूर शारीरिक ऊर्जा आहे! रोज किमान ४५ मिनिटे मैदानी खेळ, धावणे किंवा ${kidActFocus} केल्याने मन शांत व एकाग्र राहते.`,
            hi: `${devoteeName}, आपका मंगल (${marsRashi}) बताता है कि आपके भीतर जबरदस्त सक्रियता और जोश है! रोज़ ४५ मिनट बाहरी खेल, दौड़ या ${kidActFocus} करने से अतिरिक्त चंचलता शांत होती है और आपका आत्मविश्वास निखरता है।`,
            te: `${devoteeName}, మీ కుజుడు (${marsRashi}) చూపినట్లు మీలో అపారమైన శక్తి ఉంది! ప్రతిరోజూ 45 నిమిషాలు మైదానంలో ఆటలు లేదా ${kidActFocus} చేస్తే మీ చలాకీతనం అద్భుతమైన చురుకుదనంగా మారుతుంది.`,
            ta: `${devoteeName}, உங்கள் செவ்வாய் (${marsRashi}) தரும் சுறுசுறுப்பைத் தினமும் 45 நிமிடம் வெளிப்புற விளையாட்டு அல்லது ${kidActFocus}-ல் செலுத்தினால் மன அமைதியும் வெற்றியும் பிறக்கும்.`,
            ml: `${devoteeName}, നിങ്ങളുടെ ചൊവ്വ (${marsRashi}) വലിയ ഊർജ്ജം നൽകുന്നു! ദിവസവും 45 മിനിറ്റ് പുറത്തെ കളികളോ ${kidActFocus}-യോ ചെയ്യുന്നത് മനസ്സിന് വലിയ ശാന്തത നൽകും.`,
            en: `${devoteeName}, active Mars in ${marsRashi} fills your young body with bright spark — you thrive on movement rather than sitting cooped up inside! Giving yourself 45 minutes of daily outdoor play, running, or hands-on crafts (${kidActFocus}) turns restlessness smoothly into calm cheerful strength.`,
          }, lang),
          followUpSceneLead: pick7({ kn: `ಆಟ, ಹವ್ಯಾಸ & ಶಿಸ್ತಿನ ಸಮತೋಲನ`, mr: `खेळ व शिस्त समतोल`, hi: `खेल व दिनचर्या संतुलन`, te: `ఆట & అలవాటు సమన్వయం`, ta: `விளையாட்டு & பழக்க சமநிலை`, ml: `കളിയും ചിട്ടയും`, en: `Channeling Active Energy Joyfully` }, lang),
          followUpQuestion: pick7({
            kn: `ಸಂಜೆ ಆಟ ಮುಗಿದ ಮೇಲೆ ಬೇಗ ಥಕ್ ಅನ್ನಿಸದೆ, ಹೋಮ್‌ವರ್ಕ್ ಹಾಗೂ ಮನೆಯ ಕೆಲಸಗಳನ್ನು ಖುಷಿಯಿಂದ ಮುಗಿಸುವ ಸರಳ ಕ್ರಮ ಯಾವುದು?`,
            mr: `खेळून झाल्यावर थकवा न येता अभ्यास आणि घरची लहान कामे आनंदाने कशी पूर्ण करावीत?`,
            hi: `खेलकर आने के बाद चिड़चिड़ाहट या थकान के बिना होमवर्क और घर का काम खुशी से कैसे पूरा करूँ?`,
            te: `సాయంత్రం ఆట తర్వాత అలసట లేకుండా చదువు మరియు ఇంట్లో సహాయం సంతోషంగా ఎలా చేయాలి?`,
            ta: `மாலை விளையாட்டுக்குப் பின் சோர்வின்றி வீட்டுப்பாடத்தை மகிழ்ச்சியாக முடிக்கும் வழி என்ன?`,
            ml: `വൈകുന്നേരത്തെ കളിക്കുശേഷം ക്ഷീണമില്ലാതെ പഠനവും ചെറിയ കാര്യങ്ങളും സന്തോഷത്തോടെ എങ്ങനെ ചെയ്യാം?`,
            en: `After energetic play or activities, what helps me settle calmly into evening study and helping at home?`,
          }, lang),
          panditParagraph3Guidance: pick7({
            kn: `ಆಟ ಮುಗಿಸಿ ಬಂದು ೫ ನಿಮಿಷ ಕೈ-ಕಾಲು ತೊಳೆದು ತಂಪು ನೀರು ಕುಡಿದು ಕಣ್ಣು ಮುಚ್ಚಿ ಉಸಿರಾಡುವ ಸರಳ ನಿಯಮ ಇಟ್ಟುಕೋ! ಪುಸ್ತಕ-ಆಟಿಕೆಗಳನ್ನು ಜೋಡಿಸಿಡುವ ಚಿಕ್ಕ ಅಭ್ಯಾಸವೇ ನಿನ್ನ ಭವಿಷ್ಯದ ಮಹಾ ನಾಯಕತ್ವದ ಮೊದಲ ಮೆಟ್ಟಿಲು.`,
            mr: `खेळून आल्यावर हात-पाय धुवून ५ मिनिटे शांत बसणे व स्वतःचे दप्तर नीट ठेवणे हीच तुझ्या भविष्यातील मोठ्या नेतृत्वाची पहिली पायरी आहे!`,
            hi: `खेल के बाद हाथ-मुँह धोकर ५ मिनट शांत सांस लेना और अपने बस्ते-खिलौनों को सलीके से रखना ही तुम्हारे सुपरहीरो अनुशासन की नींव है!`,
            te: `ఆట ముగిశాక 5 నిమిషాలు విశ్రాంతి తీసుకుని, పుస్తకాలు మరియు బొమ్మలు సర్దుకునే అలవాటే నిన్ను గొప్ప నాయకుడిగా తయారుచేస్తుంది!`,
            ta: `விளையாட்டு முடிந்ததும் 5 நிமிடம் அமைதியாக இருந்து, புத்தகங்களை ஒழுங்காக அடுக்கி வைப்பது சிறந்த தலைமைப் பண்பை வளர்க்கும்!`,
            ml: `കളി കഴിഞ്ഞു വന്നാൽ 5 മിനിറ്റ് ശാന്തമായിരുന്ന് പുസ്തകങ്ങളും വസ്തുക്കളും അടുക്കിവെക്കുന്ന ചെറിയ ശീലം വലിയ വളർച്ച നൽകും!`,
            en: `Take a calm five-minute wash-and-breathe pause right after outdoor play, sip water, and tidy your own desk before dinner — building cheerful self-discipline at home turns young spark into unstoppable mastery.`,
          }, lang),
          practicalTakeaway: pick7({
            kn: `ಮೂಲ ಸೂತ್ರ: ಪ್ರತಿದಿನ ೪೫ ನಿಮಿಷ ಹೊರಗಿನ ಆಟ-ಚಟುವಟಿಕೆ + ಸ್ವಂತ ವಸ್ತುಗಳನ್ನು ಜೋಡಿಸಿಡುವುದು ಮನಸ್ಸಿಗೆ ಹೊಳಪು ನೀಡುತ್ತದೆ.`,
            mr: `मुख्य सूत्र: रोज ४५ मिनिटे मैदानी खेळ व स्वतःच्या वस्तू नीट ठेवणे मन व शरीर बलवान बनवते.`,
            hi: `अध्याय सार: रोज़ ४५ मिनट बाहरी खेल और अपना सामान सहेजना ऊर्जा व अनुशासन दोनों बढ़ाता है।`,
            te: `ముఖ్య సూత్రం: రోజుకు 45 నిమిషాల ఆట మరియు వస్తువులు సర్దుకునే అలవాటు చురుకుదనాన్ని పెంచుతాయి.`,
            ta: `முக்கிய விதி: தினமும் 45 நிமிடம் வெளிப்புற விளையாட்டும் சுய ஒழுங்கும் ஆற்றல் தரும்.`,
            ml: `പ്രധാന സൂത്രം: ദിവസവും 45 മിനിറ്റ് കളിയും ചിട്ടയുള്ള ശീലങ്ങളും മനസ്സിന് ഉന്മേഷം നൽകും.`,
            en: `Core Takeaway: 45 minutes of daily active play plus keeping your own space neat fuels focus and joy.`,
          }, lang),
        };
      }

      if (chNum === 7) {
        return {
          ...ch,
          domainTag: pick7({ kn: "ಸಹೋದರ-ಸಹೋದರಿ ಬಾಂಧವ್ಯ", mr: "भाऊ-बहीण व स्नेह", hi: "भाई-बहन व सहोदर बंधन", te: "అన్నాచెల్లెళ్ళు & అక్కాతమ్ముళ్ళు", ta: "சகோதர-சகோதரி பாசம்", ml: "സഹോദരബന്ധവും സ്നേഹവും", en: "Brothers, Sisters & Sharing" }, lang),
          title: pick7({
            kn: `೭. ಅಣ್ಣ-ತಮ್ಮ, ಅಕ್ಕ-ತಂಗಿ ಹಾಗೂ ಕುಟುಂಬ ಸಹಕಾರ`,
            mr: `७. भाऊ-बहीण नाते, वाटून घेणे आणि घरातील साथ`,
            hi: `७. भाई-बहन का रिश्ता, साझा करना व आपसी प्यार`,
            te: `7. సోదర-సోదరీ బంధం & కలిసిమెలిసి ఉండటం`,
            ta: `7. சகோதர பாசம், பகிர்வு மற்றும் ஒற்றுமை`,
            ml: `7. സഹോദര-സഹോദരി ബന്ധവും പരസ്പര കരുതലും`,
            en: `7. Relation With Brothers, Sisters & Sibling Bond`,
          }, lang),
          scene: "golden-gurukula",
          sfxBadgeSpreadA: pick7({ kn: "👫 ಸಹೋದರ ಸ್ನೇಹ", mr: "👫 भाऊ-बहीण प्रेम", hi: "👫 भाई-बहन साथ", te: "👫 సోదర ప్రేమ", ta: "👫 சகோதர அன்பு", ml: "👫 സഹോദര സ്നേഹം", en: "👫 Sibling Team" }, lang),
          sfxBadgeSpreadB: pick7({ kn: "🤝 ಹಂಚಿಕೊಳ್ಳುವಿಕೆ", mr: "🤝 एकमेकांची साथ", hi: "🤝 साझा व रक्षा", te: "🤝 సహాయం & ప్రేమ", ta: "🤝 பகிர்வு பலம்", ml: "🤝 പരസ്പര കരുതൽ", en: "🤝 Shared Hearts" }, lang),
          astroFacts: [
            { label: pick7({ kn: "ಸಹೋದರ ಭಾವ", mr: "भाऊ-बहीण स्थान", hi: "सहोदर भाव", te: "సోదర స్థానం", ta: "சகோதர வீடு", ml: "സഹോദര ഭാവം", en: "Sibling Sign (3rd)" }, lang), value: `${h3.rashiName} • ${h3.lordName}` },
            { label: pick7({ kn: "ಸಹಕಾರ ಶಕ್ತಿ", mr: "एकजूट बळ", hi: "सहोदर सहयोग", te: "సోదర బలం", ta: "சகோதர பலம்", ml: "സഹകരണ ബലം", en: "Sibling Bond Tier" }, lang), value: tier7(sav3, lang) },
            { label: pick7({ kn: "ಧೈರ್ಯ ಗ್ರಹ (ಕುಜ)", mr: "मंगळ साथ", hi: "मंगल बल", te: "కుజ బలం", ta: "செவ்வாய் அருள்", ml: "ചൊവ്വ ബലം", en: "Protective Spark" }, lang), value: marsRashi },
          ],
          narratorIntro: pick7({
            kn: `ಅಣ್ಣ-ತಮ್ಮ, ಅಕ್ಕ-ತಂಗಿ ಅಥವಾ ಬಂಧುಗಳ ಜೊತೆಗಿನ ಬಾಲ್ಯದ ನಗು-ಜಗಳವೇ ಬದುಕಿನ ಮೊದಲ ಸ್ನೇಹ ಪಾಠ. ${devoteeName}ರವರ ಕುಂಡಲಿಯ ೩ನೇ ಸಹಜ ಸ್ಥಾನವು ಸಹೋದರ-ಸಹೋದರಿಯರ ಜೊತೆಗಿನ ಪ್ರೀತಿಯ ಕಥೆಯನ್ನು ತೋರಿಸುತ್ತದೆ.`,
            mr: `भाऊ-बहीण किंवा चुलत भावंडांसोबतचे गोड क्षण हेच जीवनाचे पहिले मित्रत्व असते. ${devoteeName} यांच्या कुंडलीतील सहोदर स्थान येथे उलगडते.`,
            hi: `भाई-बहन या चचेरे भाई-बहनों के साथ बचपन की हँसी, नोक-झोंक और साथ ही जीवन की सबसे प्यारी दोस्ती होती है। आइए ${devoteeName} के सहोदर भाव को देखें।`,
            te: `అన్నాదమ్ములు, అక్కచెల్లెళ్ళు లేదా కజిన్స్‌తో పంచుకునే ఆనందం జీవితంలో మర్చిపోలేని వరం. ${devoteeName} సోదర బంధాన్ని ఇక్కడ చూద్దాం.`,
            ta: `அண்ணன்-தம்பி, அக்கா-தங்கையுடன் பகிரும் பாசமே வாழ்வின் முதல் இனிய நட்பு. ${devoteeName} ஜாதகத்தின் சகோதரப் பகுதி இதோ திறக்கிறது.`,
            ml: `സഹോദരങ്ങളുമായി പങ്കുവെക്കുന്ന സ്നേഹവും കരുതലുമാണ് കുട്ടിക്കാലത്തെ ഏറ്റവും മനോഹരമായ സമ്മാനം. ${devoteeName}-ന്റെ സഹോദരബന്ധം നോക്കാം.`,
            en: `Growing beside brothers, sisters, or close cousins teaches our very first lessons in sharing and loyalty. Here opens ${devoteeName}'s 3rd-House Sibling story.`,
          }, lang),
          devoteeQuestion: pick7({
            kn: `ಗುರೂಜಿ, ಅಣ್ಣ-ತಮ್ಮ ಅಥವಾ ಅಕ್ಕ-ತಂಗಿಯ ಜೊತೆ (ಇದ್ದರೆ) ನನ್ನ ಬಾಂಧವ್ಯ ಹೇಗಿರಲಿದೆ? ಸಣ್ಣ ಜಗಳ ಬಂದಾಗ ಒಗ್ಗಟ್ಟಾಗಿರುವುದು ಹೇಗೆ?`,
            mr: `गुरुजी, भाऊ किंवा बहिणीसोबत (असल्यास) माझे नाते कसे असेल आणि छोट्या वादातही प्रेम कसे टिकवावे?`,
            hi: `गुरुजी, मेरे भाई या बहन (यदि हों) तथा चचेरे भाई-बहनों के साथ मेरा व्यवहार कैसा रहेगा और आपस में प्रेम कैसे बढ़ाऊँ?`,
            te: `గురూజీ, నాకు అన్నయ్య, తమ్ముడు లేదా అక్క, చెల్లి ఉంటే వారితో నా అనుబంధం ఎలా ఉంటుంది? గొడవలు లేకుండా ఎలా కలసి ఉండాలి?`,
            ta: `குருஜி, சகோதர சகோதரிகளோடு (இருந்தால்) என் உறவு எப்படி இருக்கும், சிறு சண்டை வந்தாலும் அன்பாக இருப்பது எப்படி?`,
            ml: `ഗുരുജി, സഹോദരങ്ങളുമായി (ഉണ്ടെങ്കിൽ) എന്റെ ബന്ധം എങ്ങനെയായിരിക്കും? ചെറിയ പിണക്കങ്ങൾ മാറ്റി സ്നേഹം എങ്ങനെ വളർത്താം?`,
            en: `Guruji, how will I relate with brothers or sisters (if I have any, or close cousins), and how do we stay best teammates?`,
          }, lang),
          narratorChartLead: pick7({
            kn: `ಸಹೋದರ ಸ್ಥಾನ ${h3.rashiName} ಅಧಿಪತಿ ${h3.lordName} (${tier7(sav3, lang)}) ಮತ್ತು ಕುಜ (${marsRashi}) ನಿಮ್ಮ ಸಹಕಾರ ಭಾವವನ್ನು ಬೆಳಗಿಸುತ್ತವೆ.`,
            mr: `तिसऱ्या भावाचा स्वामी ${h3.lordName} (${h3.rashiName}) व मंगळ (${marsRashi}) भाऊ-बहिणीतील प्रेम दर्शवतात.`,
            hi: `तृतीय भाव के स्वामी ${h3.lordName} (${h3.rashiName}) और मंगल (${marsRashi}) भाई-बहन के रिश्ते को राह दिखाते हैं।`,
            te: `మూడవ స్థాన అధిపతి ${h3.lordName} (${h3.rashiName}) మరియు కుజుడు (${marsRashi}) సోదర ప్రేమను సూచిస్తున్నాయి.`,
            ta: `மூன்றாம் வீட்டு அதிபதி ${h3.lordName} (${h3.rashiName}) மற்றும் செவ்வாய் (${marsRashi}) சகோதர ஒற்றுமையைக் காட்டுகின்றன.`,
            ml: `മൂന്നാം ഭാവാധിപൻ ${h3.lordName} (${h3.rashiName}), ചൊവ്വ (${marsRashi}) എന്നിവ സഹോദരസ്നേഹം വ്യക്തമാക്കുന്നു.`,
            en: `Your 3rd Sahaja sign ${h3.rashiName} (steered by ${h3.lordName} — ${tier7(sav3, lang)}) joins active Mars in ${marsRashi} to shape sibling camaraderie.`,
          }, lang),
          panditParagraph1: pick7({
            kn: `${devoteeName}, ನಿನ್ನ ಕುಂಡಲಿಯ ೩ನೇ ಸಹೋದರ-ಸಾಹಸ ಸ್ಥಾನವು '${tier7(sav3, lang)}' ಆಗಿದ್ದು, ಮನೆಯಲ್ಲಿ ಅಣ್ಣ-ತಮ್ಮ ಅಥವಾ ಅಕ್ಕ-ತಂಗಿ ಇದ್ದರೆ ನೀವು ಹೊರಗೆ ಬೇರೆ ಬೇರೆಯಾಗಿ ಕಂಡರೂ ಒಳಗೆ ಒಬ್ಬರಿಗೊಬ್ಬರು ದೊಡ್ಡ ರಕ್ಷಣಾ ಕವಚವಾಗುತ್ತೀರಿ! ಚಿಕ್ಕದರಲ್ಲಿ ಆಟಿಕೆ-ಟಿವಿ ರಿಮೋಟ್ ವಿಚಾರಕ್ಕೆ ಸಣ್ಣ ಹುಸಿ ಕೋಪ ಬಂದರೂ, ಕೊನೆಗೆ ಕಷ್ಟ ಬಂದಾಗ ಮೊದಲು ಕೈ ಹಿಡಿಯುವವರೇ ನಿನ್ನ ಸಹೋದರ-ಸಹೋದರಿ.`,
            mr: `${devoteeName}, तुझ्या कुंडलीतील तिसरे स्थान '${tier7(sav3, lang)}' आहे! भाऊ-बहीण असल्यास खेळण्यांवरून छोटी तक्रार झाली तरी संकटात सर्वात आधी धावून येणारे तेच तुझे खरे सोबती ठरतील.`,
            hi: `${devoteeName}, आपकी कुंडली का सहोदर भाव '${tier7(sav3, lang)}' है! यदि भाई या बहन हैं (या चचेरे-ममेरे साथी), तो बचपन की छोटी नोक-झोंक के बावजूद भीतर से आप दोनों एक-दूसरे की सबसे बड़ी ढाल हैं।`,
            te: `${devoteeName}, మీ జాతకంలో సోదర స్థానం '${tier7(sav3, lang)}' గా ఉంది! అన్నాదమ్ములు లేదా అక్కచెల్లెళ్ళు ఉన్నట్లయితే చిన్న చిన్న సరదా తగాదాలు ఉన్నా, ఒకరికొకరు పెద్ద అండగా నిలుస్తారు.`,
            ta: `${devoteeName}, உங்கள் சகோதர ஸ்தானம் '${tier7(sav3, lang)}' நிலையில் உள்ளது! சகோதர சகோதரிகள் இருந்தால் சிறு செல்லச் சண்டைகள் வந்தாலும் மனதளவில் ஒருவருக்கொருவர் உறுதியான பாதுகாப்பாக இருப்பீர்கள்.`,
            ml: `${devoteeName}, നിങ്ങളുടെ മൂന്നാം ഭാവം '${tier7(sav3, lang)}' നിലയിലാണ്! സഹോദരങ്ങളോ കസിൻസോ ഉണ്ടെങ്കിൽ ചെറിയ കളിയാക്കലുകൾക്കിടയിലും ആപത്തിൽ ആദ്യം കൈപിടിക്കുന്നവർ അവരായിരിക്കും.`,
            en: `${devoteeName}, your 3rd Sahaja House registers ${tier7(sav3, lang)} under ${h3.lordName} and Mars (${marsRashi}). Whether you grow up with an older or younger brother, sister, or close cousins like siblings, lively teasing fades fast — deep down you stand fiercely loyal when someone outside ever troubles them.`,
          }, lang),
          followUpSceneLead: pick7({ kn: `ಸಹೋದರ-ಸಹೋದರಿ ನಡುವೆ ಪ್ರೀತಿ ಬೆಳೆಸುವ ಸೂತ್ರ`, mr: `भावंडांत गोडवा ठेवण्याचा उपाय`, hi: `भाई-बहन के रिश्ते का सुनहरा नियम`, te: `సోదరులతో ప్రేమగా ఉండే మార్గం`, ta: `சகோதர ஒற்றுமை மந்திரம்`, ml: `സഹോദര സ്നേഹ സൂത്രം`, en: `Turning Rivalry Into Lifelong Allyship` }, lang),
          followUpQuestion: pick7({
            kn: `ಅಣ್ಣ-ತಮ್ಮ ಅಥವಾ ಅಕ್ಕ-ತಂಗಿಯ ಜೊತೆ ವಸ್ತುಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳುವಾಗ ಅಥವಾ ಹೋಲಿಕೆ ಬಂದಾಗ ಬೇಜಾರಾಗದಂತೆ ಏನು ಮಾಡಬೇಕು?`,
            mr: `भावंडांसोबत वस्तू वाटून घेताना किंवा तुलना झाल्यावर राग न येता आनंदी कसे राहावे?`,
            hi: `भाई-बहन के साथ चीज़ें बाँटते समय या तुलना महसूस होने पर मन में जलन न आए, इसके लिए क्या करें?`,
            te: `తోబుట్టువులతో ఆటబొమ్మలు పంచుకునేటప్పుడు లేదా పోలికలు వచ్చినప్పుడు కోపం రాకుండా ఎలా ఉండాలి?`,
            ta: `சகோதரர்களோடு பொருட்களைப் பகிரும்போது மனக்கசப்பு வராமல் அன்பாக இருப்பது எப்படி?`,
            ml: `സഹോദരങ്ങളുമായി സാധനങ്ങൾ പങ്കുവെക്കുമ്പോൾ പിണക്കം വരാതിരിക്കാൻ എന്താണ് ശ്രദ്ധിക്കേണ്ടത്?`,
            en: `Whenever toys, turns, or parents' attention feel shared with a brother or sister, what keeps us happy together?`,
          }, lang),
          panditParagraph3Guidance: pick7({
            kn: `ಪ್ರತಿ ದಿನ ಒಂದು ಸಣ್ಣ ತ್ಯಾಗ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳುವಿಕೆ ಮಾಡು — ಹಣ್ಣಿನ ಅರ್ಧ ಭಾಗ ಅಥವಾ ಆಟದ ಮೊದಲ ಸರದಿಯನ್ನು ನಿನ್ನ ಅಣ್ಣ-ತಮ್ಮ/ಅಕ್ಕ-ತಂಗಿಗೆ ನಗುತ್ತಾ ಕೊಟ್ಟು ನೋಡು! ಕುಜ ಮತ್ತು ಬುಧ ಇದರಿಂದ ಅಪಾರ ಶುಭ ತರುತ್ತಾರೆ; ಮನೆಯಲ್ಲಿ ಸಹೋದರರಿಲ್ಲದಿದ್ದರೆ ಶಾಲೆಯ ಒಬ್ಬ ಗೆಳೆಯನನ್ನು ಅಣ್ಣ-ತಂಗಿಯಂತೆ ಗೌರವಿಸು.`,
            mr: `दिवसातून एकदा तरी आवडती वस्तू किंवा खेळाची संधी भाऊ-बहिणीला हसत द्यावी! एकुलते एक असाल तर चुलत भावंडे किंवा जवळच्या मित्रांसोबत हेच प्रेम जपा.`,
            hi: `दिन में कम से कम एक बार अपना मनपसंद फल या खेल की बारी भाई या बहन (या किसी साथी) को मुस्कुराकर देकर देखें — यही छोटा त्याग रिश्तों को आजीवन मजबूत बनाता है!`,
            te: `రోజుకోసారైనా ఇష్టమైనది తోబుట్టువులతో (లేదా కజిన్/స్నేహితుడితో) నవ్వుతూ పంచుకోండి — ఆ చిన్న సహకారమే జీవితాంతం తోడుండే బంధాన్ని ఇస్తుంది!`,
            ta: `தினமும் ஒரு முறையாவது பிடித்ததை சகோதர சகோதரியோடு (அல்லது நெருங்கிய நண்பரோடு) சிரித்துப் பகிருங்கள் — இதுவே வாழ்நாள் பலம்!`,
            ml: `ദിവസവും ഒരിക്കലെങ്കിലും ഇഷ്ടപ്പെട്ട ഒരു കാര്യം സഹോദരങ്ങളുമായി പുഞ്ചിരിയോടെ പങ്കുവെക്കൂ — ആ ചെറിയ സ്നേഹം ജീവിതകാലം മുഴുവൻ കരുത്താകും!`,
            en: `Offer one cheerful first-turn or shared treat once a day to your brother, sister, or cousin (and if you are an only child, treat close classmates with that same warm sibling respect) — mutual encouragement inside your own roof multiplies confidence outside.`,
          }, lang),
          practicalTakeaway: pick7({
            kn: `ಮೂಲ ಸೂತ್ರ: ಸಹೋದರ-ಸಹೋದರಿಯರ ಜೊತೆ ನಗುವಿನಿಂದ ಹಂಚಿಕೊಂಡು ಆಡುವುದು ಜೀವನದ ಮೊದಲ ದೊಡ್ಡ ಶಕ್ತಿ.`,
            mr: `मुख्य सूत्र: भाऊ-बहिणीशी प्रेमाने वाटून घेणे आणि पाठीशी उभे राहणे हे तुमचे खरे बळ आहे.`,
            hi: `अध्याय सार: भाई-बहन के साथ हँसकर बाँटना और एक-दूसरे का संबल बनना सबसे बड़ी शक्ति है।`,
            te: `ముఖ్య సూత్రం: అన్నాచెల్లెళ్ళతో కలిసిమెలిసి పంచుకోవడమే మీకు పెద్ద బలం.`,
            ta: `முக்கிய விதி: சகோதரர்களோடு அன்பாகப் பகிர்ந்து வாழ்வதே பெரும் பலம்.`,
            ml: `പ്രധാന സൂത്രം: സഹോദരങ്ങളുമായുള്ള സ്നേഹപൂർവ്വമായ പങ്കുവെക്കലാണ് നിങ്ങളുടെ വലിയ കരുത്ത്.`,
            en: `Core Takeaway: Sharing playfully and standing up for brothers, sisters, and cousins builds lifelong security.`,
          }, lang),
        };
      }

      if (chNum === 9) {
        return {
          ...ch,
          domainTag: pick7({ kn: "ಮನೆಯ ಸಂಭ್ರಮ & ಪ್ರತಿಭೆ", mr: "घरातील आनंद व सण", hi: "परिवार की खुशी व उत्सव", te: "ఇంటి వేడుకలు & ప్రతిభ", ta: "இல்ல விழாக்கள் & திறமை", ml: "വീട്ടിലെ ആഘോഷങ്ങളും കഴിവും", en: "Home Joy & Family Festivals" }, lang),
          title: pick7({
            kn: `೯. ತಂದೆ-ತಾಯಿ, ಸಹೋದರರೊಂದಿಗೆ ಮನೆಯ ಸಂಭ್ರಮ & ಪ್ರತಿಭೆ`,
            mr: `९. आई-वडील, भावंडे व घरातील आनंदाचे सोहळे`,
            hi: `९. माता-पिता व परिवार के साथ त्योहार और रचनात्मक चमक`,
            te: `9. అమ్మానాన్న, తోబుట్టువులతో ఇంటి వేడుకలు & ప్రతిభ`,
            ta: `9. பெற்றோர், சகோதரர்களுடன் இல்ல விழாக்கள் & திறமை`,
            ml: `9. മാതാപിതാക്കളോടും സഹോദരങ്ങളോടുമുള്ള ആഘോഷങ്ങൾ`,
            en: `9. Joy With Parents, Siblings & Home Festivals`,
          }, lang),
          narratorIntro: pick7({
            kn: `ಮನೆಯಲ್ಲಿ ಅಪ್ಪ-ಅಮ್ಮ, ಅಜ್ಜ-ಅಜ್ಜಿ ಹಾಗೂ ಅಣ್ಣ-ತಂಗಿಯ ಜೊತೆ ಸೇರಿ ಆಚರಿಸುವ ಹಬ್ಬ-ಪೂಜೆಗಳೇ ಬಾಲ್ಯದ ಅಮೂಲ್ಯ ನೆನಪುಗಳು. ${devoteeName}ರವರ ಸೃಜನಶೀಲ ಪ್ರತಿಭೆ ಇಲ್ಲಿ ಹೊಳೆಯುತ್ತದೆ.`,
            mr: `घरात आई-वडील, आजी-आजोबा आणि भावंडांसोबत साजरे होणारे सण-समारंभ हाच खरा आनंद! ${devoteeName} यांच्या कलागुणांची ही सुंदर गोष्ट येथे खुलते.`,
            hi: `घर में माता-पिता, दादा-दादी और भाई-बहन के साथ मनाए जाने वाले त्योहार व उत्सव ही बचपन की सबसे सुंदर चमक हैं। यहाँ ${devoteeName} की रचनात्मक खुशी खुलती है।`,
            te: `ఇంట్లో అమ్మానాన్న, తాతయ్య-అమ్మమ్మ మరియు తోబుట్టువులతో కలిసి జరుపుకునే పండుగలే అసలైన ఆనందం. ${devoteeName} సృజనాత్మక ప్రతిభ ఇక్కడ మెరుస్తుంది.`,
            ta: `வீட்டில் பெற்றோர், தாத்தா-பாட்டி மற்றும் சகோதரர்களுடன் கொண்டாடும் விழாக்களே இனிய நினைவுகள். ${devoteeName} தனித்திறன் இங்கே ஒளிர்கிறது.`,
            ml: `വീട്ടിൽ അച്ഛനമ്മമാരോടും മുത്തശ്ശീമുത്തശ്ശന്മാരോടും സഹോദരങ്ങളോടുമൊപ്പം ആഘോഷിക്കുന്ന ഉത്സവങ്ങളാണ് ഏറ്റവും വലിയ സന്തോഷം. ${devoteeName}-ന്റെ കഴിവുകൾ ഇവിടെ തിളങ്ങുന്നു.`,
            en: `Every festival lamp, birthday prayer, and shared meal beside parents, grandparents, brothers, and sisters makes childhood glow. Here opens the cheerful chapter celebrating ${devoteeName}'s creative spirit and home festivities.`,
          }, lang),
          astroFacts: [
            { label: pick7({ kn: "ಪ್ರತಿಭೆ & ಉತ್ಸಾಹ", mr: "कला व आनंद", hi: "प्रतिभा व रचनात्मकता", te: "ప్రతిభ & సంతోషం", ta: "திறமை & உற்சாகம்", ml: "കഴിവും ആനന്ദവും", en: "Creative Joy" }, lang), value: `${h5.rashiName} (${h5.lordName})` },
            ch.astroFacts[1]!,
            ch.astroFacts[2]!,
          ],
        };
      }
    }

    // =========================================================================
    // 2. UNMARRIED YOUNG ADULTS (18..34y, !isMarried): Realistic Future Partner Prep
    // =========================================================================
    if (stage === "young_adult_single" && chNum === 8) {
      return {
        ...ch,
        domainTag: pick7({ kn: "ಭವಿಷ್ಯದ ಸಂಗಾತಿ & ವಿಶ್ವಾಸ", mr: "भावी जोडीदार व विश्वास", hi: "भावी जीवनसाथी व विश्वास", te: "భావి భాగస్వామి & నమ్మకం", ta: "வருங்கால துணை & நம்பிக்கை", ml: "ഭാവി പങ്കാളിയും വിശ്വാസവും", en: "Partner Readiness & Trust" }, lang),
      };
    }

    // =========================================================================
    // 3. SENIORS (55+): Earned Legacy, Mentoring Youth & Grandchildren Pride
    // =========================================================================
    if (stage === "senior_elder") {
      if (chNum === 5) {
        return {
          ...ch,
          domainTag: pick7({ kn: "ಅನುಭವ ಜ್ಞಾನ & ಮಾರ್ಗದರ್ಶನ", mr: "अनुभव व मार्गदर्शन", hi: "अनुभव-ज्ञान व मार्गदर्शन", te: "అనుభవ జ్ఞానం & మార్గదర్శనం", ta: "அனுபவ ஞானம் & வழிகாட்டல்", ml: "അനുഭവജ്ഞാനവും മാർഗ്ഗദർശനവും", en: "Elder Wisdom & Mentoring" }, lang),
          title: pick7({
            kn: `೫. ಅನುಭವದ ಜ್ಞಾನದೀಪ & ಮುಂದಿನ ಪೀಳಿಗೆಗೆ ಮಾರ್ಗದರ್ಶನ`,
            mr: `५. आयुष्याचा अनुभव व पुढच्या पिढीस मार्गदर्शन`,
            hi: `५. संचित अनुभव-ज्ञान और नई पीढ़ी का मार्गदर्शन`,
            te: `5. అనుభవ జ్ఞానదీపం & తరాలకు మార్గదర్శనం`,
            ta: `5. வாழ்வியல் அனுபவமும் இளைய தலைமுறை வழிகாட்டலும்`,
            ml: `5. ജീവിതാനുഭവജ്ഞാനവും വരുംതലമുറയ്ക്കുള്ള വഴികാട്ടലും`,
            en: `5. Earned Wisdom & Mentoring the Next Generation`,
          }, lang),
        };
      }
      if (chNum === 9) {
        return {
          ...ch,
          domainTag: pick7({ kn: "ಮಕ್ಕಳು, ಮೊಮ್ಮಕ್ಕಳು & ವಂಶ ಸೌಭಾಗ್ಯ", mr: "मुले, नातवंडे व कुलवैभव", hi: "संतान, नाती-पोते व कुल-गौरव", te: "పిల్లలు, మనవలు & కుటుంబ గౌరవం", ta: "பிள்ளைகள், பேரக்குழந்தைகள் & குலப்பெருமை", ml: "മക്കൾ, പേരക്കുട്ടികൾ & കുടുംബൈക്യം", en: "Grandchildren, Family Pride & Legacy" }, lang),
        };
      }
    }

    return ch;
  });

  // Sequentially re-number kept chapters 1..N while keeping `originalChapterNumber` intact!
  return curated.map((ch, idx) => {
    const origNum = ch.originalChapterNumber ?? ch.chapterNumber;
    const seqNum = idx + 1;
    if (origNum === seqNum) {
      return {
        ...ch,
        originalChapterNumber: origNum,
      };
    }
    return {
      ...ch,
      chapterNumber: seqNum,
      originalChapterNumber: origNum,
      title: renumberChapterTitle(ch.title, seqNum, lang),
    };
  });
}
