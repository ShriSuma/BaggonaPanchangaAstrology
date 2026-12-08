/**
 * Transit, Life-Domain & Destiny-Horizon Supplements (6 Languages) for Sampoorna Master 25.
 * Modularized (<330 KB) from sampoornaMaster25DynamicNarratives.ts.
 */
import { type SixLang, pick6 } from "../features/fiveYearPrediction/fiveYearLocale";
import {
  type StoryEngineInputSix as StoryEngineInput,
  type ChartArchetypeSnapshot,
  type ChapterSupplement,
  fmtDigits,
  getMahadashaArchetypeLine,
} from "./sampoornaMaster25DynamicNarratives";

function getBhuktiActionStyle6L(rawBhukti: string | undefined, lang: SixLang): string {
  const key = String(rawBhukti || "Jupiter").trim();
  const table: Record<string, Record<SixLang, string>> = {
    Sun: { kn: "ಸ್ಪಷ್ಟ ನಾಯಕತ್ವ ಮತ್ತು ಸ್ವಾಭಿಮಾನಿ ನಿರ್ಧಾರ", mr: "स्पष्ट नेतृत्व व आत्मविश्वासपूर्ण निर्णय", hi: "स्पष्ट नेतृत्व एवं स्वाभिमानी निर्णय", te: "స్పష్టమైన నాయకత్వం మరియు ఆత్మాభిమాన నిర్ణయం", ta: "தெளிவான தலைமை மற்றும் சுயமரியாதை முடிவு", en: "calm leadership and clear ownership" },
    Moon: { kn: "ಭಾವನಾತ್ಮಕ ಸ್ಥಿರತೆ ಮತ್ತು ಜನರ ಮನಸ್ಸನ್ನು ಅರಿಯುವ ನಡೆ", mr: "भावनेचा समतोल व संवेदनशील संवाद", hi: "भावनात्मक स्थिरता एवं संवेदनशील संवाद", te: "భావోద్వేగ స్థిరత్వం మరియు ఆత్మీయ సంభాషణ", ta: "மன அமைதி மற்றும் உணர்வுப்பூர்வ புரிதல்", en: "steady emotional listening and calm intuition" },
    Mars: { kn: "ನಿರ್ಣಾಯಕ ಧೈರ್ಯ ಮತ್ತು ದೈಹಿಕ ಶಿಸ್ತು", mr: "निर्धार, धैर्य व शारीरिक शिस्त", hi: "निर्णायक साहस एवं नियमित अनुशासन", te: "దృఢ నిశ్చయం మరియు క్రమబద్ధ శ్రమ", ta: "துணிச்சலான செயல் மற்றும் ஒழுங்கு", en: "decisive focus and disciplined follow-through" },
    Mercury: { kn: "ಚುರುಕಾದ ಸಂವಾದ, ದಾಖಲೆ-ಸ್ಪಷ್ಟತೆ ಮತ್ತು ಕೌಶಲ್ಯ", mr: "चतुर संवाद, अचूक कागदपत्रे व कौशल्य", hi: "सटीक संवाद, लेखन और कौशल निखार", te: "తెలివైన సంభాషణ మరియు నైపుణ్య అభివృద్ధి", ta: "தெளிவான உரையாடல் மற்றும் திறன் மேம்பாடு", en: "structured analysis, crisp communication, and skill craft" },
    Jupiter: { kn: "ದೂರದೃಷ್ಟಿ, ಗುರು-ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ನ್ಯಾಯನಿಷ್ಠೆ", mr: "दूरदृष्टी, योग्य मार्गदर्शन व न्यायनिष्ठा", hi: "विवेकपूर्ण मार्गदर्शन एवं दीर्घकालिक दृष्टि", te: "దూరదృష్టి మరియు ధర్మబద్ధ మార్గదర్శనం", ta: "தொலைநோக்குப் பார்வை மற்றும் அறவழி ஆலோசனை", en: "mentorship, ethical judgment, and long-horizon growth" },
    Venus: { kn: "ಸೌಹಾರ್ದ ಸಂಬಂಧ, ಸೃಜನಶೀಲತೆ ಮತ್ತು ಸಮತೋಲನ", mr: "सौहार्दपूर्ण नाते, सृजनशीलता व समतोल", hi: "सौम्य तालमेल, रचनात्मकता एवं संतुलन", te: "సృజనాత్మకత మరియు ఆత్మీయ సమన్వయం", ta: "இணக்கமான உறவு மற்றும் படைப்பாற்றல்", en: "creative harmony, tasteful refinement, and balanced warmth" },
    Saturn: { kn: "ತಾಳ್ಮೆಯ ಹಂತ-ಹಂತದ ಕಟ್ಟಡ ಮತ್ತು ವೇಳಾಪಟ್ಟಿ ಶಿಸ್ತು", mr: "संयमी टप्प्याटप्प्याची उभारणी व शिस्त", hi: "धैर्यपूर्ण क्रमबद्ध निर्माण एवं समय-पालन", te: "ఓపికతో కూడిన క్రమశిక్షణ మరియు స్థిర నిర్మాణం", ta: "பொறுமையான படிப்படியான உழைப்பு", en: "patient step-by-step craftsmanship and steady endurance" },
    Rahu: { kn: "ನವೀನ ದೃಷ್ಟಿಕೋನ ಮತ್ತು ವಾಸ್ತವಿಕ ಗಡಿಗಳು", mr: "नाविन्यपूर्ण विचार व स्पष्ट मर्यादा", hi: "नवीन दृष्टिकोण एवं तथ्यात्मक जांच", te: "వినూత్న ఆలోచన మరియు వాస్తవ పరిశీలన", ta: "புதுமையான பார்வை மற்றும் தெளிவான எல்லை", en: "unconventional learning grounded in verified facts" },
    Ketu: { kn: "ಅನಗತ್ಯ ಗೊಂದಲ ಬಿಡುವ ನಿಖರ ಸಂಶೋಧನೆ", mr: "नको असलेला गोंधळ बाजूला सारणारे निरीक्षण", hi: "व्यर्थ उलझन छोड़कर सटीक एकाग्रता", te: "అనవసర గందరగోళాన్ని వదిలి ఏకాగ్రతతో సాగడం", ta: "தேவையற்ற சலசலப்பை விலக்கும் ஆழ்ந்த கவனம்", en: "quiet discernment and stripping away empty noise" }
  };
  return pick6(table[key] || table.Jupiter, lang);
}

export function buildTransitSupplement(
  chNum: number,
  arch: ChartArchetypeSnapshot,
  ctx: StoryEngineInput,
  savByHouse: Record<number, number>
): ChapterSupplement {
  const lang = ctx.targetLang;
  const n = (v: number | string) => fmtDigits(v, lang);
  const ed = arch.edition;
  const ext = ctx.extendedPrecision;

  if (chNum === 7) {
    // Active Mahadasha & Bhukti (All 9 Mahadasha planets x 4 Editions + rich p2/p3/reflection!)
    const mahaLine = getMahadashaArchetypeLine(ctx);
    const bhuktiActionText = getBhuktiActionStyle6L(ctx.rawBhukti, lang);
    const p1Variants: Record<0 | 1 | 2 | 3, string> = {
      0: `${pick6({
        kn: `ಮೊದಲು ಮಹಾದಶೆ ಮತ್ತು ಭುಕ್ತಿ ಎಂದರೆ ಏನು ಎಂದು ನೋಡೋಣ: ಮಹಾದಶೆ ಎಂದರೆ ಹಲವು ವರ್ಷಗಳ ಮುಖ್ಯ ಋತು ಹಾಗೂ ಭುಕ್ತಿ ಎಂದರೆ ಈ ಕ್ಷಣ ದೃಶ್ಯಗಳನ್ನು ಮುನ್ನಡೆಸುವ ನಿರ್ದೇಶಕ! ${mahaLine}, ಹಾಗೂ '${ctx.currentBhuktiLord}' ಭುಕ್ತಿಯು ${n(ctx.bhuktiEndDate)}ರವರೆಗೆ ${bhuktiActionText} ಮೂಲಕ ದೈನಂದಿನ ಫಲಿತಾಂಶಗಳನ್ನು ರೂಪಿಸುತ್ತಿದೆ.`,
        mr: `प्रथम महादशा व भुक्ती सोप्या शब्दांत पहा: महादशा म्हणजे अनेक वर्षांचा मुख्य काळ आणि भुक्ती म्हणजे त्यातील आत्ताचा संचालक! ${mahaLine}, तर '${ctx.currentBhuktiLord}' भुक्ती ${n(ctx.bhuktiEndDate)} पर्यंत ${bhuktiActionText} द्वारे निर्णय घडवत आहे.`,
        hi: `सबसे पहले सरल शब्दों में समझें: महादशा वर्षों तक चलने वाला मुख्य मौसम है और भुक्ति (अंतर्दशा) अभी दृश्य रचने वाला संचालक! ${mahaLine}, तथा '${ctx.currentBhuktiLord}' भुक्ति ${n(ctx.bhuktiEndDate)} तक ${bhuktiActionText} द्वारा परिणाम गढ़ रही है।`,
        te: `ముందుగా మహర్దశ మరియు భుక్తి అర్థం చూద్దాం: మహర్దశ అంటే కొన్నేళ్ల ప్రధాన కాలం, భుక్తి అంటే ఇప్పుడు నడిపించే ఉప-నాయకుడు! ${mahaLine}, మరియు '${ctx.currentBhuktiLord}' భుక్తి ${n(ctx.bhuktiEndDate)} వరకు ${bhuktiActionText} ద్వారా ఫలితాలను ఇస్తోంది.`,
        ta: `முதலில் மகாதசை மற்றும் புக்தி என்றால் என்னவென்று பார்ப்போம்: மகாதசை என்பது பல ஆண்டுப் பருவம், புக்தி என்பது இப்போது இயக்கும் துணை இயக்குநர்! ${mahaLine}; '${ctx.currentBhuktiLord}' புக்தி ${n(ctx.bhuktiEndDate)} வரை ${bhuktiActionText} மூலம் நேரடிப் பலன் தருகிறது.`,
        en: `First, what are Mahadasha and Bhukti in everyday life? Mahadasha is the multi-year main season, while Bhukti directs day-to-day scenes inside it! Right now ${mahaLine}, paired with ${ctx.currentBhuktiLord} Bhukti channeling ${bhuktiActionText} through ${ctx.bhuktiEndDate}.`
      }, lang)}`,
      1: `${mahaLine}. ${pick6({
        kn: `ಮಹಾದಶೆ ಎಂದರೆ ದೀರ್ಘ ಪಯಣದ ಮುಖ್ಯ ಹಳಿ; ಭುಕ್ತಿ ಎಂದರೆ ಆ ಹಳಿಯ ಮೇಲೆ ಈಗ ಓಡುತ್ತಿರುವ ಬೋಗಿ! ${ctx.lagnaRashiName} ಲಗ್ನಕ್ಕೆ '${ctx.currentMahadasha}'–'${ctx.currentBhuktiLord}' (${n(ctx.bhuktiEndDate)}ರವರೆಗೆ) ಒಂದಾಗಿ ನಿಮ್ಮ ಜನ್ಮ ದಶಾ ಶೇಷ ${ctx.janmaDashaBalance}ದ ಮುಂದುವರಿಕೆಯಾಗಿ ಸಾಗುತ್ತಿವೆ.`,
        mr: `महादशा म्हणजे प्रवासाचा मुख्य मार्ग आणि भुक्ती म्हणजे त्यावरील आत्ताची गाडी! ${ctx.lagnaRashiName} लग्नासाठी '${ctx.currentMahadasha}'–'${ctx.currentBhuktiLord}' (${n(ctx.bhuktiEndDate)} पर्यंत) जोड तुमच्या जन्म दशा शिल्लक ${ctx.janmaDashaBalance}चा पुढचा अध्याय लिहिते.`,
        hi: `महादशा जीवन-यात्रा की मुख्य पटरी है और भुक्ति अभी चल रही गति! ${ctx.lagnaRashiName} लग्न हेतु '${ctx.currentMahadasha}'–'${ctx.currentBhuktiLord}' (${n(ctx.bhuktiEndDate)} तक) जन्म दशा शेष ${ctx.janmaDashaBalance} की अगली कड़ी रच रही हैं।`,
        te: `మహర్దశ అంటే ప్రధాన రహదారి కాగా భుక్తి ఇప్పుడు నడుస్తున్న వాహనం! ${ctx.lagnaRashiName} లగ్నానికి '${ctx.currentMahadasha}'–'${ctx.currentBhuktiLord}' (${n(ctx.bhuktiEndDate)} వరకు) మీ జన్మ దశా శేషం ${ctx.janmaDashaBalance} కొనసాగింపుగా సాగుతోంది.`,
        ta: `மகாதசை என்பது பயணத்தின் பிரதான பாதை, புக்தி என்பது இப்போது ஓடும் வாகனம்! ${ctx.lagnaRashiName} லக்னத்திற்கு '${ctx.currentMahadasha}'–'${ctx.currentBhuktiLord}' (${n(ctx.bhuktiEndDate)} வரை) உங்கள் ஜனன தசா இருப்பு ${ctx.janmaDashaBalance} தொடர்ச்சியாக நகர்கிறது.`,
        en: `Think of Mahadasha as the railway line and Bhukti as the engine pulling today's coaches: growing outward from your birth balance of ${ctx.janmaDashaBalance}, ${ctx.currentMahadasha} Mahadasha and ${ctx.currentBhuktiLord} Bhukti emphasize ${bhuktiActionText} through ${ctx.bhuktiEndDate}.`
      }, lang)}`,
      2: `${pick6({
        kn: `ಈ ಕ್ಷಣದ ಕಾಲಚಕ್ರ ಗಣಿತ: ${ctx.currentMahadasha} ಮಹಾದಶೆ ಹಾಗೂ ${ctx.currentBhuktiLord} ಭುಕ್ತಿ ನಡುವೆ ${ctx.isDashaSandhi ? "ತಿರುವಿನ ಗಡಿ (ದಶಾ ಸಂಧಿ)" : "ಸ್ಥಿರ ಸಮನ್ವಯ"} ಇದ್ದು, ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಮನೆಯ (${arch.peakDomainLabel}) ಫಲಗಳನ್ನು ಎಚ್ಚರಿಸುತ್ತಿದೆ. ${mahaLine}.`,
        mr: `आत्ताचे दशा गणित: ${ctx.currentMahadasha} महादशा व ${ctx.currentBhuktiLord} भुक्ती यांमधील ${ctx.isDashaSandhi ? "दशा-संधी वळण" : "स्थिर ताळमेळ"} तुमच्या ${n(arch.peakHouseNum)}व्या भावाचे (${arch.peakDomainLabel}) फळ जागवत आहे. ${mahaLine}.`,
        hi: `वर्तमान दशा चक्र: ${ctx.currentMahadasha} महादशा और ${ctx.currentBhuktiLord} भुक्ति का ${ctx.isDashaSandhi ? "संधि-मोड़" : "संतुलन"} आपके ${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) को सक्रिय कर रहा है। ${mahaLine}।`,
        te: `ప్రస్తుత దశా గణితం: ${ctx.currentMahadasha} మహర్దశ మరియు ${ctx.currentBhuktiLord} భుక్తి మధ్య ఉన్న ${ctx.isDashaSandhi ? "సంధి మలుపు" : "స్థిర సమన్వయం"} మీ ${n(arch.peakHouseNum)}వ స్థాన (${arch.peakDomainLabel}) శక్తిని మేల్కొల్పుతోంది. ${mahaLine}.`,
        ta: `நடப்பு தசா கணிதம்: ${ctx.currentMahadasha} மகாதசை மற்றும் ${ctx.currentBhuktiLord} புக்தி இடையிலான ${ctx.isDashaSandhi ? "சந்தித் திருப்பம்" : "சீரான இணைப்பு"} உங்கள் ${n(arch.peakHouseNum)}-ம் இடத்தை (${arch.peakDomainLabel}) தூண்டுகிறது. ${mahaLine}.`,
        en: `Mapping Mahadasha against Bhukti today: ${mahaLine}. Together with ${ctx.currentBhuktiLord} Bhukti focusing on ${bhuktiActionText} through ${ctx.bhuktiEndDate}, this ${ctx.isDashaSandhi ? "transition seam" : "steady cycle"} awakens House ${arch.peakHouseNum} (${arch.peakDomainLabel}).`
      }, lang)}`,
      3: `${pick6({
        kn: `ಮಹಾದಶೆ ಎಂದರೆ ಆಕಾಶದ ಋತು, ಭುಕ್ತಿ ಎಂದರೆ ಇಂದಿನ ಹವಾಮಾನ! ${mahaLine}; ಅದಕ್ಕೆ ಪೂರಕವಾಗಿ ${ctx.currentBhuktiLord} ಭುಕ್ತಿ (${n(ctx.bhuktiEndDate)}ರವರೆಗೆ) ನಿಮಗೆ ಪ್ರಾಯೋಗಿಕ ನಿರ್ಮಾಣದ ಅವಕಾಶವನ್ನು ತರುತ್ತಿದೆ.`,
        mr: `महादशा म्हणजे मुख्य ऋतू आणि भुक्ती म्हणजे आजचे हवामान! ${mahaLine}; यामध्ये ${ctx.currentBhuktiLord} भुक्ती (${n(ctx.bhuktiEndDate)} पर्यंत) प्रत्यक्ष कृतीची संधी आणते.`,
        hi: `महादशा यदि बड़ा मौसम है, तो भुक्ति आज की हवा का रुख! ${mahaLine}; इसके भीतर ${ctx.currentBhuktiLord} भुक्ति (${n(ctx.bhuktiEndDate)} तक) ठोस परिणाम देने आ रही है।`,
        te: `మహర్దశ అంటే పెద్ద ఋతువు అయితే భుక్తి అంటే ఈ రోజు వాతావరణం! ${mahaLine}; అందులో ${ctx.currentBhuktiLord} భుక్తి (${n(ctx.bhuktiEndDate)} వరకు) ఆచరణాత్మక ఫలితాలను ఇస్తోంది.`,
        ta: `மகாதசை என்பது பெரும் பருவம் என்றால், புக்தி என்பது இன்றைய வானிலை! ${mahaLine}; இதில் ${ctx.currentBhuktiLord} புக்தி (${n(ctx.bhuktiEndDate)} வரை) நேரடி செயல்பாட்டு வாய்ப்பைத் தருகிறது.`,
        en: `If Mahadasha is the climate of a decade, Bhukti is today's weather: ${mahaLine}, while ${ctx.currentBhuktiLord} Bhukti steers every practical decision until ${ctx.bhuktiEndDate}.`
      }, lang)}`
    };

    const sandhiNote = ctx.isDashaSandhi
      ? pick6({
          kn: `ಗಮನಿಸಿ: ಈಗ ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ದಶಾ ಸಂಧಿ (ತಿರುವಿನ ಅಂಚು, ${n(ctx.bhuktiEndDate)}) ಸನಿಹದಲ್ಲಿರುವುದರಿಂದ ಹಳೆಯ ಆಲೋಚನೆಗಳು ಕಳಚಿ ಹೊಸ ಆಸಕ್ತಿಗಳು ಹುಟ್ಟುತ್ತಿವೆ — ಈ ಗೊಂದಲ ತಾತ್ಕಾಲಿಕ.`,
          mr: `महत्त्वाचे: सध्या तुम्ही ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} दशा-संधीच्या (${n(ctx.bhuktiEndDate)}) कडेवर उभे असल्याने जुने विचार सुटून नवी आवड निर्माण होत आहे — ही अस्वस्थता तात्पुरती आहे.`,
          hi: `ध्यान दें: आप अभी ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} दशा-संधि (${n(ctx.bhuktiEndDate)}) के मोड़ पर हैं, जहां पुराने समीकरण बदलकर नई रुचि जन्म लेती है — यह हल्का बदलाव शुभ संकेत है।`,
          te: `గమనిక: ప్రస్తుతం ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} దశా సంధి (${n(ctx.bhuktiEndDate)}) నడుస్తున్నందున పాత పద్ధతులు మారి కొత్త ఆసక్తి కలుగుతోంది — ఈ గందరగోళం తాత్కాలికమే.`,
          ta: `கவனியுங்கள்: இப்போது ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} தசா சந்தி (${n(ctx.bhuktiEndDate)}) நிலை என்பதால் பழைய சிந்தனைகள் மாறி புதிய ஆர்வம் பிறக்கிறது — இது தற்காலிகமே.`,
          en: `Notice the ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} Dasha-Sandhi hinge (ending ${ctx.bhuktiEndDate}): outgrowing old motivation right now signals a healthy transition into fresh priorities rather than failure.`
        }, lang)
      : pick6({
          kn: `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ನಡುವೆ ಸ್ಥಿರ ಸಮನ್ವಯ ಇರುವುದರಿಂದ '${n(ctx.bhuktiEndDate)}'ವರೆಗೆ ಒಂದೇ ಲಯದಲ್ಲಿ ದೊಡ್ಡ ಕೆಲಸ ಕಟ್ಟಲು ಸುಲಭವಾಗುತ್ತದೆ.`,
          mr: `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} मध्ये उत्तम ताळमेळ असल्याने '${n(ctx.bhuktiEndDate)}' पर्यंत एका लयीत मोठे काम उभारणे सोपे जाईल.`,
          hi: `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} के बीच सहज तालमेल रहने से '${n(ctx.bhuktiEndDate)}' तक एक लय में स्थायी प्रगति संभव है।`,
          te: `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} మధ్య స్థిర సమన్వయం ఉండటంతో '${n(ctx.bhuktiEndDate)}' వరకు ఒకే వేగంతో విజయం సాధించవచ్చు.`,
          ta: `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} இடையே சீரான இணைப்பு உள்ளதால் '${n(ctx.bhuktiEndDate)}' வரை ஒரே வேகத்தில் சாதிக்கலாம்.`,
          en: `With steady harmony between ${ctx.currentMahadasha} and ${ctx.currentBhuktiLord}, uninterrupted focus through ${ctx.bhuktiEndDate} builds lasting momentum.`
        }, lang);

    const p2Map7: Record<0 | 1 | 2 | 3, string> = {
      0: sandhiNote,
      1: `${sandhiNote} ${pick6({
        kn: `ಈಗಿನ ಭುಕ್ತಿ ಆಡಳಿತದಲ್ಲಿ ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಮನೆಯ (${arch.peakDomainLabel}) ಪ್ರಯತ್ನಗಳಿಗೆ ನೇರ ಬೆಂಬಲ ಸಿಗುತ್ತದೆ.`,
        mr: `या भुक्ती काळात तुमच्या ${n(arch.peakHouseNum)}व्या भावातील (${arch.peakDomainLabel}) प्रयत्नांना थेट पाठबळ मिळते.`,
        hi: `इस भुक्ति अवधि में आपके ${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) के प्रयासों को सीधा सहारा मिलता है।`,
        te: `ఈ భుక్తి సమయంలో మీ ${n(arch.peakHouseNum)}వ స్థాన (${arch.peakDomainLabel}) ప్రయత్నాలకు తక్షణ మద్దతు లభిస్తుంది.`,
        ta: `இந்தப் புக்தி காலத்தில் உங்கள் ${n(arch.peakHouseNum)}-ம் இட (${arch.peakDomainLabel}) முயற்சிகளுக்கு நேரடி ஆதரவு கிடைக்கும்.`,
        en: `Inside this chapter, House ${arch.peakHouseNum} (${arch.peakDomainLabel}) responds far faster than sidelined pursuits.`
      }, lang)}`,
      2: pick6({
        kn: `${n(ctx.bhuktiEndDate)}ರ ಒಳಗೆ ಸಂಪೂರ್ಣವಾಗುವ ಈ ${ctx.currentBhuktiLord} ಅಧ್ಯಾಯವು '${ext.bhuktiNatureLabel}' ಗುಣಕ್ಕೆ ತಕ್ಕಂತೆ ನಿಮ್ಮ ದಿನಚರಿಯನ್ನು ರೂಪಿಸುತ್ತಿದೆ.`,
        mr: `${n(ctx.bhuktiEndDate)} पर्यंत चालणारा हा ${ctx.currentBhuktiLord} टप्पा '${ext.bhuktiNatureLabel}' स्वरूपात तुमचे दैनंदिन निर्णय घडवतो आहे.`,
        hi: `${n(ctx.bhuktiEndDate)} तक चलने वाला यह ${ctx.currentBhuktiLord} चरण '${ext.bhuktiNatureLabel}' प्रभाव से आपकी दिनचर्या को दिशा दे रहा है।`,
        te: `${n(ctx.bhuktiEndDate)} వరకు సాగే ఈ ${ctx.currentBhuktiLord} దశ '${ext.bhuktiNatureLabel}' స్వభావంతో మీ రోజువారీ అడుగులను నడిపిస్తోంది.`,
        ta: `${n(ctx.bhuktiEndDate)} வரை நடக்கும் இந்த ${ctx.currentBhuktiLord} புக்தி '${ext.bhuktiNatureLabel}' தன்மையுடன் உங்கள் அன்றாடத்தை இயக்குகிறது.`,
        en: `Running through ${ctx.bhuktiEndDate}, your ${ctx.currentBhuktiLord} sub-chapter channels '${ext.bhuktiNatureLabel}' energy into real routines.`
      }, lang),
      3: sandhiNote
    };

    const p3Map7: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಈ ದಶೆಯ ನಿಯಮಕ್ಕೆ ತಲೆಬಾಗಿ, ${n(ctx.bhuktiEndDate)}ರವರೆಗೆ ಹಳೆಯ ಪದ್ಧತಿಯನ್ನು ಬಿಟ್ಟು '${ext.bhuktiNatureLabel}' ಶೈಲಿಯ ಹೆಜ್ಜೆ ಇಡಿ.`,
        mr: `या दशेच्या लयीप्रमाणे ${n(ctx.bhuktiEndDate)} पर्यंत जुना हट्ट सोडून '${ext.bhuktiNatureLabel}' पद्धतीने पावले टाका.`,
        hi: `इस दशा के नियम का सम्मान करते हुए ${n(ctx.bhuktiEndDate)} तक पुराने ढर्रे के बजाय '${ext.bhuktiNatureLabel}' ढंग अपनाएं।`,
        te: `ఈ దశ స్వభావానికి అనుగుణంగా ${n(ctx.bhuktiEndDate)} వరకు పాత పట్టుదల వదిలి '${ext.bhuktiNatureLabel}' మార్గంలో నడవండి.`,
        ta: `இந்தத் தசையின் விதிக்கு ஏற்ப ${n(ctx.bhuktiEndDate)} வரை பழைய பிடிவாதத்தை விட்டு '${ext.bhuktiNatureLabel}' அணுகுமுறையைக் கையாளுங்கள்.`,
        en: `Honor the rulebook of this season through ${ctx.bhuktiEndDate}—lean into '${ext.bhuktiNatureLabel}' work rather than fighting yesterday's clock.`
      },
      1: {
        kn: `ಹಣಕಾಸು-ದಾಖಲೆ ನಿರ್ವಹಣೆಯನ್ನು '${ctx.currentBhuktiLord}' ದೃಷ್ಟಿಯಿಂದ ಶಿಸ್ತುಗೊಳಿಸಿದರೆ ಮುಂದಿನ ಭುಕ್ತಿಗೆ ಭದ್ರ ವೇದಿಕೆ ಸಿದ್ಧವಾಗುತ್ತದೆ.`,
        mr: `पैसे व कागदपत्रांची शिस्त '${ctx.currentBhuktiLord}' नुसार लावल्यास पुढील दशेसाठी मजबूत पाया तयार होईल.`,
        hi: `धन एवं आवश्यक दस्तावेज़ '${ctx.currentBhuktiLord}' की लय के अनुसार संवार लेने पर आगामी अंतर के लिए मजबूत आधार बनेगा।`,
        te: `ఆర్థిక మరియు పత్రాల క్రమశిక్షణను '${ctx.currentBhuktiLord}' ప్రకారం సరిచేస్తే రాబోయే దశకు బలమైన పునాది పడుతుంది.`,
        ta: `பண மற்றும் ஆவண ஒழுங்கை '${ctx.currentBhuktiLord}' தன்மைக்கு ஏற்பச் சீரமைத்தால் அடுத்த கட்டத்திற்கு உறுதியான அடித்தளம் அமையும்.`,
        en: `Organize accounts and core goals gently in ${ctx.currentBhuktiLord}'s style so the next Bhukti steps onto clean ground.`
      },
      2: {
        kn: `ನಿಮ್ಮ ಯೋಗಿ ${ctx.yogiPlanetName} ಹಾಗೂ ದಶಾನಾಥ ${ctx.currentMahadasha} ನಡುವೆ ಸಮತೋಲನ ತರಲು ${ctx.localizedYogiDay}ದ ಸಮಯ ಬಳಸಿ.`,
        mr: `तुमचा योगी ${ctx.yogiPlanetName} आणि दशानाथ ${ctx.currentMahadasha} यांत समतोल राखण्यासाठी ${ctx.localizedYogiDay} ची निवड करा.`,
        hi: `योगी ${ctx.yogiPlanetName} एवं दशानाथ ${ctx.currentMahadasha} में तालमेल बनाए रखने हेतु मुख्य कदम ${ctx.localizedYogiDay} को रखें।`,
        te: `మీ యోగి ${ctx.yogiPlanetName} మరియు దశానాథుడు ${ctx.currentMahadasha} మధ్య సమన్వయం కోసం ${ctx.localizedYogiDay} నాడు ప్రణాళిక వేయండి.`,
        ta: `உங்கள் யோகி ${ctx.yogiPlanetName} மற்றும் தசாநாதன் ${ctx.currentMahadasha} இணைப்பை வலுப்படுத்த ${ctx.localizedYogiDay} நாளைத் தேர்ந்தெடுங்கள்.`,
        en: `Bridge Yogi ${ctx.yogiPlanetName} with Mahadasha lord ${ctx.currentMahadasha} by launching key actions on ${ctx.localizedYogiDay}.`
      },
      3: {
        kn: `ಚಳಿಗಾಲದಲ್ಲಿ ಬಿಸಿಲಿನ ಬೀಜ ಬಿತ್ತದೆ, ವಸಂತ ಋತು ಕಾದ ರೈತನಂತೆ ಕಾಲಕ್ಕೆ ತಕ್ಕ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡುವುದೇ ದಶಾ ವಿಜ್ಞಾನವಾಗಿದೆ.`,
        mr: `हिवाळ्यात उन्हाळी पीक न घेता ऋतूनुसार योग्य पेरणी करणाऱ्या शेतकऱ्याप्रमाणे वेळेचे मर्म ओळखणे हेच दशाशास्त्र आहे.`,
        hi: `जैसे समझदार किसान मौसम के अनुरूप ही बीज बोता है, वैसे ही दशा-चक्र पहचानकर कार्य चुनना सच्ची बुद्धिमत्ता है।`,
        te: `బుద్ధిమంతుడైన రైతు ఋతువుకు తగ్గ పంట వేసినట్లు, కాలానికి తగిన పనిని ఎంచుకోవడమే దశా శాస్త్రం నేర్పే జ్ఞానం.`,
        ta: `அறிவுள்ள உழவர் பருவத்திற்கேற்ப விதைப்பது போல், தசா காலத்திற்கேற்ற செயல்களைத் தேர்ந்தெடுப்பதே மெய்யான தெளிவு.`,
        en: `Smart farmers plant winter wheat in winter, never fighting seasons—match your efforts to your active ${ctx.currentMahadasha} clock.`
      }
    };

    const reflMap7: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ತಪಾಸಣೆ: ${ctx.currentMahadasha} ಆರಂಭವಾದಾಗಿನಿಂದ ನಿಮ್ಮ ಆದ್ಯತೆಗಳು ಹಿಂದಿಗಿಂತ ಹೇಗೆ ಬದಲಾಗಿವೆ ಗಮನಿಸಿ.`,
        mr: `निरीक्षण: ${ctx.currentMahadasha} सुरू झाल्यापासून तुमच्या आवडीनिवडी पूर्वीपेक्षा कशा बदलल्या आहेत पहा.`,
        hi: `अवलोकन: ${ctx.currentMahadasha} आरंभ होने के बाद से आपकी प्राथमिकताएं पहले से कैसे बदली हैं, देखें।`,
        te: `పరిశీలన: ${ctx.currentMahadasha} మొదలైనప్పటి నుండి మీ ఆలోచనా విధానం ఎంతగా మారిందో గమనించండి.`,
        ta: `கண்காணிப்பு: ${ctx.currentMahadasha} தொடங்கியதிலிருந்து உங்கள் முன்னுரிமைகள் எவ்வாறு மாறியுள்ளன எனப் பாருங்கள்.`,
        en: `Clock Check: Trace how your goals quietly shifted soon after ${ctx.currentMahadasha} Dasha first opened.`
      },
      1: {
        kn: `ಗುರುತು: ${n(ctx.bhuktiEndDate)}ರವರೆಗಿನ ಸಮಯವನ್ನು ಹಳೆಯ ಚಿಂತೆಗಿಂತ '${ctx.currentBhuktiLord}' ಪಾಠ ಕಲಿಯಲು ಮೀಸಲಿಡಿ.`,
        mr: `निश्चय: ${n(ctx.bhuktiEndDate)} पर्यंतचा काळ जुन्या चिंतेऐवजी '${ctx.currentBhuktiLord}' च्या कौशल्यात वापरा.`,
        hi: `लक्ष्य: ${n(ctx.bhuktiEndDate)} तक का समय पुरानी उधेड़बुन छोड़कर '${ctx.currentBhuktiLord}' की क्षमता निखारने में लगाएं।`,
        te: `లక్ష్యం: ${n(ctx.bhuktiEndDate)} వరకు పాత చింతల కంటే '${ctx.currentBhuktiLord}' నేర్పే క్రమశిక్షణపై దృష్టి పెట్టండి.`,
        ta: `இலக்கு: ${n(ctx.bhuktiEndDate)} வரையிலான காலத்தைக் கடந்த கவலைகளை விட '${ctx.currentBhuktiLord}' திறனை வளர்க்கப் பயன்படுத்துங்கள்.`,
        en: `Window Focus: Use the runway before ${ctx.bhuktiEndDate} to finish the core lesson ${ctx.currentBhuktiLord} put on your desk.`
      },
      2: {
        kn: `ನಿಮ್ಮ ಜನ್ಮ ದಶಾ ಶೇಷ (${ctx.janmaDashaBalance}) ತಂದ ಪಯಣವನ್ನು ನೆನೆದು ಮುಂದಿನ ಹಂತವನ್ನು ಶಾಂತವಾಗಿ ಸ್ವಾಗತಿಸಿ.`,
        mr: `जन्म दशा शिल्लक (${ctx.janmaDashaBalance}) पासूनचा प्रवास आठवून पुढील टप्प्याचे शांतपणे स्वागत करा.`,
        hi: `जन्म दशा शेष (${ctx.janmaDashaBalance}) से चली अपनी यात्रा को समझकर आगामी चरण का शांत स्वागत करें।`,
        te: `జన్మ దశా శేషం (${ctx.janmaDashaBalance}) నుండి సాగిన మీ ప్రయాణాన్ని తలచుకుని తదుపరి దశను ఆహ్వానించండి.`,
        ta: `ஜனன தசா இருப்பு (${ctx.janmaDashaBalance}) முதல் நகர்ந்த பயணத்தை உணர்ந்து அடுத்த கட்டத்தை வரவேற்றுக் கொள்ளுங்கள்.`,
        en: `Perspective: Counting backward to birth balance (${ctx.janmaDashaBalance}) reminds you how cleanly every past chapter passed right on cue.`
      },
      3: {
        kn: `ಒಂದೇ ನಿಯಮ: ಹಡಗು ಸಮುದ್ರದ ಅಲೆಗೆ ತಕ್ಕಂತೆ ಹಾಯುತ್ತಿರುವಾಗ ಅದನ್ನು ದೂಷಿಸದೆ ದಿಕ್ಕನ್ನು ಆನಂದಿಸಿ.`,
        mr: `सोपा नियम: लाटांच्या गतीसोबत प्रवास सुरू असताना अकारण विरोध न करता योग्य वेगाचा आनंद घ्या.`,
        hi: `सच्चा सूत्र: जब समय की धारा स्वयं मार्ग प्रशस्त कर रही हो, तब अनावश्यक व्यग्रता त्यागकर सधे हुए कदम बढ़ाएं।`,
        te: `సరళ సూత్రం: కాలానికి అనుగుణంగా అడుగు వేస్తున్నప్పుడు భయాన్ని వీడి నిశ్చింతగా సాగండి.`,
        ta: `எளிய நெறி: காலத்தின் போக்கோடு இணைந்து செல்லும்போது அச்சமின்றி நிதானமாகப் பயணியுங்கள்.`,
        en: `Closing Cue: Never confuse slow planetary transitions for dead ends—this ${ctx.currentBhuktiLord} weather serves an exact design.`
      }
    };

    return {
      p1Focus: p1Variants[ed],
      p2Body: p2Map7[ed],
      p3Body: pick6(p3Map7[ed], lang),
      reflectionNote: pick6(reflMap7[ed], lang)
    };
  }

  if (chNum === 8) {
    // Saturn Transit Reality (driven by saturnBand + SAV + Vedha + Edition!)
    const satCondBase = pick6(
      arch.saturnBand === "sade_sati"
        ? {
            kn: `ಸಾಡೇಸಾತಿ ಚಕ್ರದಲ್ಲಿ (${ctx.shaniTransitRashi}, ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆ) ಶನಿ ನಿಮ್ಮ ಭಾವನಾತ್ಮಕ ಶಿಸ್ತು ಮತ್ತು ಅನಗತ್ಯ ಹೊರೆಗಳನ್ನು ಪರೀಕ್ಷಿಸುತ್ತಿದ್ದಾನೆ.`,
            mr: `साडेसाती टप्प्यात (${ctx.shaniTransitRashi}, चंद्रापासून ${n(ctx.shaniHouseFromMoon)}वे स्थान) शनी तुमच्या संयमाची आणि नको असलेल्या ओझ्यांची तपासणी करत आहे.`,
            hi: `साढ़ेसाती चरण में (${ctx.shaniTransitRashi}, चंद्र से ${n(ctx.shaniHouseFromMoon)}वां भाव) शनि देव आपकी भावनात्मक दृढ़ता और अतिरिक्त भार की परीक्षा ले रहे हैं।`,
            te: `ఏల్నాటి శని దశలో (${ctx.shaniTransitRashi}, చంద్రుని నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థానం) శని మీ సహనాన్ని, అనవసర భారాలను సరిచేస్తోంది.`,
            ta: `ஏழரைச் சனி கட்டத்தில் (${ctx.shaniTransitRashi}, ராசிக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இடம்) சனி உங்கள் மன உறுதியையும் பொறுப்புகளையும் சீரமைக்கிறது.`,
            en: `Moving across your Sade Sati arc (${ctx.shaniTransitRashi}, House ${ctx.shaniHouseFromMoon} from Moon), Saturn prunes draining expectations so self-reliance stands firm.`
          }
        : arch.saturnBand === "ashtama"
        ? {
            kn: `ಅಷ್ಟಮ ಶನಿ ಸ್ಥಿತಿಯಲ್ಲಿ (${ctx.shaniTransitRashi}) ಹಠಾತ್ ಬದಲಾವಣೆ, ರಹಸ್ಯ ವಿಷಯಗಳ ಬಯಲು ಹಾಗೂ ಆಂತರಿಕ ಶುದ್ಧೀಕರಣ ವೇಗವಾಗಿ ನಡೆಯುತ್ತವೆ.`,
            mr: `अष्टम शनी स्थितीत (${ctx.shaniTransitRashi}) अनपेक्षित बदल, लपलेली सत्ये समोर येणे व मानसिक बळकटपणा वेगाने घडतात.`,
            hi: `अष्टम शनि प्रभाव में (${ctx.shaniTransitRashi}) अचानक परिवर्तन, गुप्त वास्तविकता का प्रकट होना और आंतरिक शुद्धिकरण तीव्र होता है।`,
            te: `అష్టమ శని దశలో (${ctx.shaniTransitRashi}) అనూహ్య మార్పులు, దాచిన నిజాలు బయటపడటం మరియు లోతైన పరిణతి కలుగుతాయి.`,
            ta: `அஷ்டம சனி நிலையில் (${ctx.shaniTransitRashi}) எதிர்பாராத திருப்பங்கள், மறைந்த உண்மைகள் வெளிப்படுதல் மற்றும் மன வலிமை நிகழ்கின்றன.`,
            en: `During Ashtama Saturn (${ctx.shaniTransitRashi}, House 8 from Moon), concealed weak spots surface early so you rebuild strictly on verified facts.`
          }
        : arch.saturnBand === "kantaka"
        ? {
            kn: `ಕಂಟಕ ಶನಿ ಕೇಂದ್ರದಲ್ಲಿ (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆ) ಗೃಹ-ವಾಹನ ಹಾಗೂ ಪಾಲುದಾರಿಕೆಯ ನಿಯಮಗಳನ್ನು ಶಿಸ್ತಿಗೆ ತರಲಾಗುತ್ತಿದೆ.`,
            mr: `कंटक शनी केंद्रात (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}वे स्थान) घर, मालमत्ता व भागीदारीतील नियम अधिक स्पष्ट होत आहेत.`,
            hi: `कंटक शनि केंद्र में (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}वां भाव) गृह, संपत्ति एवं साझेदारी के नियम अनुशासित हो रहे हैं।`,
            te: `కంటక శని కేంద్రంలో (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}వ స్థానం) ఇల్లు, ఆస్తి మరియు భాగస్వామ్య నియమాలు స్థిరపడుతున్నాయి.`,
            ta: `கண்டக சனி கேந்திரத்தில் (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}-ம் இடம்) வீடு, சொத்து மற்றும் கூட்டு விதிகள் ஒழுங்குபடுத்தப்படுகின்றன.`,
            en: `From Kantaka Kendra (House ${ctx.shaniHouseFromMoon} from Moon in ${ctx.shaniTransitRashi}), Saturn tightens domestic and partnership agreements calmly.`
          }
        : arch.saturnBand === "upachaya"
        ? {
            kn: `ಶುಭ ಉಪಚಯ ಸ್ಥಾನದಲ್ಲಿ (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆ) ಶನಿ ನಿಂತಿರುವುದರಿಂದ ಶತ್ರು-ಸಾಲ ನಿಗ್ರಹ ಮತ್ತು ಸ್ಪರ್ಧಾತ್ಮಕ ವಿಜಯ ನಿಶ್ಚಿತವಾಗಿದೆ.`,
            mr: `शुभ उपचय स्थानी (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}वे स्थान) शनी असल्याने स्पर्धेत विजय आणि आर्थिक शिस्त पक्की होत आहे.`,
            hi: `शुभ उपचय भाव में (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}वां स्थान) शनि की स्थिति प्रतिस्पर्धा में विजय और कर्मिक विस्तार दे रही है।`,
            te: `శుభ ఉపచయ స్థానంలో (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}వ ఇల్లు) శని ఉన్నందున పోటీలలో విజయం మరియు క్రమమైన అభివృద్ధి సాధ్యమవుతుంది.`,
            ta: `சுப உபசய இடத்தில் (${ctx.shaniTransitRashi}, ${n(ctx.shaniHouseFromMoon)}-ம் இடம்) சனி நிற்பதால் போட்டிகளில் வெற்றியும் நிலையான உயர்வும் கிடைக்கும்.`,
            en: `Positioned favorably in Upachaya House ${ctx.shaniHouseFromMoon} (${ctx.shaniTransitRashi}), Saturn turns steady endurance into clear competitive mastery.`
          }
        : {
            kn: `ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಧರ್ಮ-ಬುದ್ಧಿ ಸ್ಥಾನದಲ್ಲಿ (${ctx.shaniTransitRashi}) ಶನಿ ನಿಧಾನಗತಿಯ ದೀರ್ಘಕಾಲಿಕ ಜ್ಞಾನ ಮತ್ತು ಸ್ಥಿರ ಪಾಲನೆಯನ್ನು ಕಲಿಸುತ್ತಿದ್ದಾನೆ.`,
            mr: `चंद्रापासून ${n(ctx.shaniHouseFromMoon)}व्या स्थानी (${ctx.shaniTransitRashi}) शनी दीर्घकालीन नियोजन व शांत विवेकाची ताकद देत आहे.`,
            hi: `चंद्र से ${n(ctx.shaniHouseFromMoon)}वें भाव में (${ctx.shaniTransitRashi}) शनि दीर्घकालिक योजना और परिपक्व विवेक का निर्माण कर रहे हैं।`,
            te: `చంద్రుని నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థానంలో (${ctx.shaniTransitRashi}) శని దీర్ఘకాలిక ఆలోచన మరియు స్థిరమైన జ్ఞానాన్ని అందిస్తోంది.`,
            ta: `ராசிக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இடத்தில் (${ctx.shaniTransitRashi}) சனி நீண்டகாலத் திட்டமிடலையும் தெளிவான அறிவையும் தருகிறது.`,
            en: `Crossing trinal House ${ctx.shaniHouseFromMoon} (${ctx.shaniTransitRashi}), Saturn slows impulsive chases so durable wisdom takes command.`
          },
      lang
    );

    const savTag = pick6({
      kn: `ಈ ಸಂಚಾರಕ್ಕೆ ${n(ctx.shaniTransitSav)} ಅಷ್ಟಕವರ್ಗ ಬಿಂದುಗಳ ಬೆಂಬಲವಿದ್ದು (${ctx.shaniVedhaObstructed ? "ಗೋಚಾರ ವೇಧೆ ಸಹಿತ" : "ವೇಧೆ ಮುಕ್ತ ಶುದ್ಧ ಗತಿ"}), ನಿಧಾನವಾದರೂ ಗಟ್ಟಿ ಫಲ ನೀಡುತ್ತದೆ.`,
      mr: `या गोचरात ${n(ctx.shaniTransitSav)} अष्टकवर्ग गुणांचे बळ असून (${ctx.shaniVedhaObstructed ? "गोचर वेधासह" : "वेधमुक्त शुद्ध गती"}), काम संथ पण ठोस राहते.`,
      hi: `इस भ्रमण को ${n(ctx.shaniTransitSav)} अष्टकवर्ग बिंदुओं का बल प्राप्त है (${ctx.shaniVedhaObstructed ? "आंशिक वेध सहित" : "वेध-मुक्त स्पष्ट गति"}), जो धीमी किंतु ठोस सिद्धि देता है।`,
      te: `ఈ సంచారానికి ${n(ctx.shaniTransitSav)} అష్టకవర్గ బిందువుల బలం ఉంది (${ctx.shaniVedhaObstructed ? "గోచార వేధతో" : "వేధ లేని శుద్ధ గతి"}) — ఫలితం స్థిరంగా నిలుస్తుంది.`,
      ta: `இந்தச் சஞ்சாரத்திற்கு ${n(ctx.shaniTransitSav)} அஷ்டகவர்க்க பரல்களின் பலம் உள்ளது (${ctx.shaniVedhaObstructed ? "கோசார வேதையுடன்" : "வேதையற்ற தெளிவு"}) — பலன் உறுதியாக நிலைக்கும்.`,
      en: `Backed by ${ctx.shaniTransitSav} Sarvashtakavarga bindus (${ctx.shaniVedhaObstructed ? "with Gochara Vedha patience" : "clear of Gochara Vedha friction"}), progress holds under weight.`
    }, lang);

    const p2Map8: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಲೋಕಭಯಕ್ಕೆ ವಿರುದ್ಧವಾಗಿ, ${ctx.moonRashiName} ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಸ್ಥಾನದ (${ctx.shaniTransitRashi}, ${n(ctx.shaniTransitSav)} ಬಿಂದು) ಶನಿ ಶ್ರಮ-ಸತ್ಯದ ಮಿತ್ರರೇ ಹೊರತು ಶತ್ರುವಲ್ಲ; ಕೇವಲ ತರಾತುರಿಯ ಮಾರ್ಗಗಳಿಗೆ ಮಾತ್ರ ತಡೆ ಹಾಕುತ್ತಾರೆ.`,
        mr: `लोकांच्या भीतीपेक्षा वेगळे वास्तव असे: ${ctx.moonRashiName} चंद्रापासून ${n(ctx.shaniHouseFromMoon)}व्या भावातील (${ctx.shaniTransitRashi}, ${n(ctx.shaniTransitSav)} गुण) शनी प्रामाणिक परिश्रमाचे मित्र आहेत, ते फक्त चुकीच्या घाईलाच लगाम घालतात.`,
        hi: `लोक-भय से परे वास्तविकता यह है: ${ctx.moonRashiName} चंद्र से ${n(ctx.shaniHouseFromMoon)}वें भाव (${ctx.shaniTransitRashi}, ${n(ctx.shaniTransitSav)} बिंदू) में शनि निष्ठावान परिश्रम के मित्र हैं; वे केवल अनुचित जल्दबाजी रोकते हैं।`,
        te: `భయపడాల్సిన పనిలేదు: ${ctx.moonRashiName} చంద్రుని నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థానంలో (${ctx.shaniTransitRashi}, ${n(ctx.shaniTransitSav)} బిందువులు) శని నిజాయితీ కష్టానికి మిత్రుడే గానీ శత్రువు కాదు — కేవలం అడ్డదారులను అడ్డుకుంటారు.`,
        ta: `பயப்படத் தேவையில்லை: ${ctx.moonRashiName} ராசிக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இடத்தில் (${ctx.shaniTransitRashi}, ${n(ctx.shaniTransitSav)} பரல்கள்) சனி நேர்மையான உழைப்பின் நண்பன் — குறுக்குவழிகளை மட்டுமே தடுப்பார்.`,
        en: `Contrary to superstition, Saturn transiting House ${ctx.shaniHouseFromMoon} from your ${ctx.moonRashiName} Moon (${ctx.shaniTransitRashi}, ${ctx.shaniTransitSav} bindus) never punishes honest craft—it blocks fragile shortcuts so built success lasts.`
      },
      1: {
        kn: `ನಿಮ್ಮ ಚಂದ್ರ ರಾಶಿ ${ctx.moonRashiName}ದಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆ ಪರೀಕ್ಷೆಯು ${ctx.currentMahadasha} ದಶೆಯೊಡನೆ ಸೇರಿ ವೃತ್ತಿ-ಕುಟುಂಬದ ಗಡಿಗಳನ್ನು ಸ್ಪಷ್ಟಪಡಿಸುತ್ತಿದೆ.`,
        mr: `तुमच्या ${ctx.moonRashiName} राशीपासून ${n(ctx.shaniHouseFromMoon)}व्या भावाची परीक्षा ${ctx.currentMahadasha} दशेशी जोडून कामाच्या मर्यादा स्पष्ट करत आहे.`,
        hi: `आपकी ${ctx.moonRashiName} राशि से ${n(ctx.shaniHouseFromMoon)}वें स्थान की यह परख ${ctx.currentMahadasha} दशा के साथ जुड़कर कार्य-सीमाएं स्पष्ट कर रही है।`,
        te: `మీ ${ctx.moonRashiName} రాశి నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థాన ఫలితం ${ctx.currentMahadasha} దశతో కలిసి స్పష్టమైన నియమాలను ఏర్పరుస్తోంది.`,
        ta: `உங்கள் ${ctx.moonRashiName} ராசியிலிருந்து ${n(ctx.shaniHouseFromMoon)}-ம் இட சனி ${ctx.currentMahadasha} தசையோடு இணைந்து எல்லைகளைத் தெளிவுபடுத்துகிறது.`,
        en: `Inside ${ctx.currentMahadasha} Dasha, House ${ctx.shaniHouseFromMoon} from ${ctx.moonRashiName} Moon teaches crisp daily discipline before heavy expansion.`
      },
      2: {
        kn: `ಒಮ್ಮೆ ಬರುವ ೩೦ ದಿನದ ಭ್ರಮೆಯ ಯಶಸ್ಸಿಗಿಂತ, ${ctx.shaniTransitRashi} ಶನಿ ಕಟ್ಟಿಕೊಡುವ ೧೦ ವರ್ಷದ ಅಚಲ ಭದ್ರತೆಗೆ ಮೌಲ್ಯ ಹೆಚ್ಚು ಎಂಬುದನ್ನು ಗಮನಿಸಿ.`,
        mr: `क्षणिक चमकदार यशापेक्षा ${ctx.shaniTransitRashi} चा शनी देत असलेली दहा वर्षांची स्थिर सुरक्षितता किती तरी मोठी आहे.`,
        hi: `अस्थायी चमक-दमक के बजाय ${ctx.shaniTransitRashi} स्थित शनि द्वारा रचा जा रहा १० वर्षों का स्थायी आधार कहीं अधिक मूल्यवान है।`,
        te: `క్షణిక విజయం కంటే ${ctx.shaniTransitRashi} శని నిర్మించే 10 ఏళ్ల కదిలించలేని భద్రత విలువ ఎన్నో రెట్లు ఎక్కువ.`,
        ta: `நொடி நேரப் புகழை விட ${ctx.shaniTransitRashi} சனி உருவாக்கும் பத்தாண்டு உறுதியான பாதுகாப்பு மிக உயர்ந்தது.`,
        en: `Weigh flashy thirty-day applause against decade-grade resilience forged through ${ctx.shaniTransitRashi} (${ctx.shaniTransitSav} bindus).`
      },
      3: {
        kn: `ಗಟ್ಟಿಯಾದ ಕಲ್ಲುಪಾಯವಿಲ್ಲದೆ ಬಹುಮಹಡಿ ಕಟ್ಟಡ ನಿಲ್ಲದಂತೆ, ${ctx.lagnaRashiName} ಲಗ್ನಕ್ಕೆ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯ ಈ ಶನಿ ಸಂಚಾರವು (${ctx.shaniTransitRashi}) ತಳಪಾಯವನ್ನು ಆಳವಾಗಿಸುತ್ತಿದೆ.`,
        mr: `मजबूत पायाशिवाय मोठी इमारत उभी राहू शकत नाही; ${ctx.lagnaRashiName} लग्नासाठी ${n(ctx.shaniHouseFromMoon)}व्या भावातील हा शनी प्रवास (${ctx.shaniTransitRashi}) प्रगतीचा पाया घट्ट करत आहे.`,
        hi: `सुदृढ़ नींव के बिना विशाल भवन नहीं टिकता; ${ctx.lagnaRashiName} लग्न हेतु ${n(ctx.shaniHouseFromMoon)}वें भाव का यह शनि गोचर (${ctx.shaniTransitRashi}) जड़ें गहरी कर रहा है।`,
        te: `బలమైన పునాది లేకుండా పెద్ద భవనం నిలబడనట్లు, ${ctx.lagnaRashiName} లగ్నానికి ${n(ctx.shaniHouseFromMoon)}వ స్థాన శని (${ctx.shaniTransitRashi}) భవిష్యత్ పునాదిని గట్టిపరుస్తోంది.`,
        ta: `ஆழமான அஸ்திவாரம் இன்றிப் பெரிய மாளிகை நிற்காது; ${ctx.lagnaRashiName} லக்னத்தின் ${n(ctx.shaniHouseFromMoon)}-ம் இடச் சனி (${ctx.shaniTransitRashi}) அடித்தளத்தை வலுவாக்குகிறது.`,
        en: `Skyscrapers never begin on sand—for ${ctx.lagnaRashiName} Lagna, deep pilings under Saturn in House ${ctx.shaniHouseFromMoon} (${ctx.shaniTransitRashi}) hold future growth steady.`
      }
    };

    const p3Map8: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಪ್ರತಿಜ್ಞೆ: ಪ್ರತಿದಿನ ನಿಗದಿತ ಸಮಯಕ್ಕೆ ಶುಚಿ-ಶಿಸ್ತಿನ ಕೆಲಸ, ಸುಳ್ಳಿಲ್ಲದ ವಾಗ್ದಾನ ಮತ್ತು ನಿಧಾನ ತಾಳ್ಮೆ — ಇದೇ ಶನಿ ಪ್ರಸಾದ.`,
        mr: `नियम: वेळेवर शिस्तबद्ध काम, दिलेला शब्द पाळणे आणि संयम — हीच शनीची खरी उपासना आहे.`,
        hi: `साधा नियम: समयबद्ध कार्य, सत्य वचन और शांत धैर्य — यही शनि देव की सर्वोत्तम साधना है।`,
        te: `నియమం: సమయపాలన, నిజాయితీగా మాట నిలబెట్టుకోవడం మరియు ఓపిక — ఇదే శని గ్రహ అనుగ్రహానికి మార్గం.`,
        ta: `நடைமுறை: நேரந்தவறாமை, சொன்ன சொல் காத்தல் மற்றும் பொறுமை — இவையே சனியின் முழு அருளைப் பெறும் வழி.`,
        en: `Saturn Protocol: Show up on time, honor quiet promises, and refuse rushed corners—pressure turns quickly into ally.`
      },
      1: {
        kn: `ಆತುರದ ಬಡ್ತಿ-ಬದಲಾವಣೆಗಿಂತ ಈ ಕಾಲದಲ್ಲಿ ಕೌಶಲ್ಯ, ಲೆಕ್ಕಪತ್ರ ಮತ್ತು ಕಾನೂನು-ದಾಖಲೆಗಳನ್ನು ೧೦೦% ಕ್ರಮಬದ್ಧಗೊಳಿಸಿ.`,
        mr: `उतावीळ बदलापेक्षा या काळात कौशल्य, हिशोब आणि सर्व कागदपत्रे अगदी अचूक व नीटनेटकी ठेवा.`,
        hi: `जल्दबाजी के बदलाव के बजाय इस अवधि में अपना कौशल, लेखा-जोखा और मुख्य कागज़ात पूरी तरह व्यवस्थित रखें।`,
        te: `తొందరపాటు మార్పుల కంటే ఈ సమయంలో మీ నైపుణ్యం, లెక్కలు మరియు పత్రాలను క్రమబద్ధం చేసుకోండి.`,
        ta: `அவசர மாற்றத்தை விட இக்காலத்தில் திறமை, கணக்குகள் மற்றும் ஆவணங்களைச் சீராக ஒழுங்குபடுத்துங்கள்.`,
        en: `Keep ledgers, skills, and paperwork spotless right now—every ounce of documented clarity multiplies downstream respect.`
      },
      2: {
        kn: `ನಿಮ್ಮ ${n(arch.weakestHouseNum)}ನೇ ಭಾವದ (${arch.weakestDomainLabel}) ಸಣ್ಣ ಲೋಪಗಳನ್ನು ಇಂದೇ ಸರಿಪಡಿಸಿದರೆ ಶನಿ ಪ್ರಭಾವ ಶುಭವಾಗುತ್ತದೆ.`,
        mr: `${n(arch.weakestHouseNum)}व्या भावातील (${arch.weakestDomainLabel}) छोट्या त्रुटी आजच सुधारल्यास शनी पूर्ण अनुकूल फळ देतो.`,
        hi: `${n(arch.weakestHouseNum)}वें भाव (${arch.weakestDomainLabel}) की छोटी कमियां अभी सुधार लेने पर शनि पूर्णतः शुभ परिणाम देते हैं।`,
        te: `${n(arch.weakestHouseNum)}వ స్థాన (${arch.weakestDomainLabel}) చిన్న లోపాలను ఇప్పుడే సరిదిద్దితే శని పూర్తి అనుకూలత ఇస్తుంది.`,
        ta: `${n(arch.weakestHouseNum)}-ம் இட (${arch.weakestDomainLabel}) சிறு குறைகளை இப்போதே சீரமைத்தால் சனி முழு நன்மை தருவார்.`,
        en: `Reinforce your softer House ${arch.weakestHouseNum} corner (${arch.weakestDomainLabel}) calmly today—Saturn rewards conscientious upkeep.`
      },
      3: {
        kn: `ಹಿರಿಯರ-ಶ್ರಮಿಕರ ಬಗ್ಗೆ ಗೌರವಯುತ ವರ್ತನೆ ಹಾಗೂ ದುರ್ಬಲರಿಗೆ ಸಹಾಯವು ${ctx.shaniTransitRashi} ಶನಿಯ ತೀವ್ರತೆಯನ್ನು ಹೂವಾಗಿಸುತ್ತದೆ.`,
        mr: `कष्टकरी आणि वडीलधाऱ्यांचा आदर तसेच गरजूंना प्रामाणिक मदत ${ctx.shaniTransitRashi} मधील शनीचा भार हलका करते.`,
        hi: `श्रमिकों एवं बुजुर्गों के प्रति सम्मान और निर्बल की निस्वार्थ सहायता ${ctx.shaniTransitRashi} के शनि की कठोरता को मधुर बनाती है।`,
        te: `శ్రమజీవులు మరియు పెద్దల పట్ల గౌరవం, అవసరమైన వారికి సహాయం ${ctx.shaniTransitRashi} శని ప్రభావాన్ని మృదువుగా మారుస్తాయి.`,
        ta: `உழைப்பாளிகள் மற்றும் பெரியோர்களிடம் மரியாதையும் ஏழைகளுக்கு உதவும் குணமும் ${ctx.shaniTransitRashi} சனியின் கடுமையைக் குறைக்கும்.`,
        en: `Respect toward elders and practical kindness toward working staff keep Saturn's gaze consistently gentle.`
      }
    };

    const reflMap8: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಸತ್ಯ ಪರೀಕ್ಷೆ: ಕಳೆದ ವರ್ಷಗಳಲ್ಲಿ ನೀವು ಕಷ್ಟಪಟ್ಟು ಕಲಿತ ಶಿಸ್ತು ಇಂದು ಯಾರೂ ಕಿತ್ತುಕೊಳ್ಳಲಾಗದ ಆಸ್ತಿಯಾಗಿದೆಯಲ್ಲವೇ?`,
        mr: `सत्य पारख: मागील काळात कष्टाने कमावलेली शिस्त आज कोणीही हिरावून घेऊ शकणार नाही अशी ताकद बनली आहे ना?`,
        hi: `सच्ची परख: कठिन समय में अर्जित आपका अनुशासन आज एक ऐसी पूंजी बन चुका है जिसे कोई छीन नहीं सकता।`,
        te: `నిజం గమనించండి: కష్టకాలంలో మీరు నేర్చుకున్న క్రమశిక్షణ నేడు ఎవరూ దోచుకోలేని ఆస్తిగా మారింది కదా?`,
        ta: `உண்மைப் பார்வை: கடின காலத்தில் நீங்கள் கற்ற ஒழுக்கம் இன்று யாராலும் பறிக்க முடியாத சொத்தாக மாறிவிட்டது அல்லவா?`,
        en: `Steel Test: Notice how habits forced on you slowly turned into competence nobody can ever take away.`
      },
      1: {
        kn: `ಗುರುತು: ವೇಗಕ್ಕಿಂತ ಗುಣಮಟ್ಟಕ್ಕೆ ಆದ್ಯತೆ ಕೊಟ್ಟ ಪ್ರತಿಯೊಂದು ಕೆಲಸದಲ್ಲೂ ಶನಿ ನಿಮಗೆ ದೀರ್ಘಕಾಲಿಕ ನೆಮ್ಮದಿ ತಂದಿದೆ.`,
        mr: `नोंद: घाईपेक्षा दर्जा जपलेल्या प्रत्येक कामात शनीने तुम्हाला चिरंतन समाधान दिले आहे.`,
        hi: `संकेत: जल्दबाजी की बजाय गुणवत्ता को चुने गए हर कार्य में शनि देव ने आपको स्थायी संतोष प्रदान किया है।`,
        te: `గుర్తు: వేగం కంటే నాణ్యతకు విలువ ఇచ్చిన ప్రతి పనిలో శని మీకు దీర్ఘకాలిక విజయాన్ని ఇచ్చింది.`,
        ta: `குறிப்பு: வேகத்தை விடத் தரத்திற்கு முக்கியத்துவம் கொடுத்த ஒவ்வொரு செயலிலும் சனி நிலையான நிறைவு தந்துள்ளது.`,
        en: `Track Record: Recall one craft decision where choosing patient quality outlasted flashy rivals effortlessly.`
      },
      2: {
        kn: `${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯ ಈ ಪಾಠವನ್ನು ಹಗುರಗೊಳಿಸಲು ಇಂದೇ ಒಂದು ಅಸ್ತವ್ಯಸ್ತ ಅಭ್ಯಾಸವನ್ನು ಶಾಂತವಾಗಿ ಕೈಬಿಡಿ.`,
        mr: `${n(ctx.shaniHouseFromMoon)}व्या भावाची वाटचाल सोपी करण्यासाठी आजच एक विस्कळीत सवय शांतपणे बदला.`,
        hi: `${n(ctx.shaniHouseFromMoon)}वें भाव की इस गति को सहज करने हेतु आज ही एक अनियमित आदत को व्यवस्थित करें।`,
        te: `${n(ctx.shaniHouseFromMoon)}వ స్థాన శని అనుకూలత కోసం నేడే ఒక క్రమరహిత అలవాటును వదిలేయండి.`,
        ta: `${n(ctx.shaniHouseFromMoon)}-ம் இட சனியைச் சீராக்க இன்றே ஒரு ஒழுங்கற்ற பழக்கத்தை அமைதியாக மாற்றுங்கள்.`,
        en: `Daily Upgrade: Retire one messy habit this week rather than carrying old clutter into strong years.`
      },
      3: {
        kn: `ಗಟ್ಟಿ ಮರ ಬೇಸಿಗೆಯ ಬಿಸಿಲಿಗೂ ಹೆದರುವುದಿಲ್ಲ — ನಿಮ್ಮೊಳಗಿನ ತಾಳ್ಮೆ ಈಗ ಅಷ್ಟೇ ದೃಢವಾಗಿದೆ.`,
        mr: `खोल मुळांचे झाड उन्हाळ्यातही सुकत नाही — तुमचा संयम आता तितकाच खंबीर झाला आहे.`,
        hi: `गहरी जड़ों वाला वृक्ष जैसे तपती धूप से नहीं डरता, आपका धैर्य अब उतना ही अटल हो चुका है।`,
        te: `లోతైన వేర్లున్న వృక్షం ఎండలకు వాడదు — మీలోని సహనం ఇప్పుడు అంతే గట్టిగా ఉంది.`,
        ta: `ஆழமான வேருள்ள மரம் வெயிலுக்கு அஞ்சாது — உங்கள் மனவுறுதியும் இப்போது அத்தனை உறுதியாகிவிட்டது.`,
        en: `Resilience Note: Deep roots fear neither dry seasons nor slow verdicts—trust the steady pace you earned.`
      }
    };

    return {
      p1Focus: ed === 0 ? satCondBase : `${satCondBase} ${savTag}`,
      p2Body: pick6(p2Map8[ed], lang),
      p3Body: pick6(p3Map8[ed], lang),
      reflectionNote: pick6(reflMap8[ed], lang)
    };
  }

  if (chNum === 9) {
    // Jupiter Transit Window (jupiterBand + Vedha + House 9/5 synergy)
    const jupCond = pick6(
      arch.jupiterBand === "benefic_trio"
        ? {
            kn: `ಚಂದ್ರನಿಂದ ಶುಭ ${n(ctx.guruHouseFromMoon)}ನೇ ಸ್ಥಾನದ ಗುರುವು (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} ಬಿಂದು) ನೇರವಾಗಿ ಧನ, ಮಿತ್ರ ಬೆಂಬಲ ಹಾಗೂ ಕುಟುಂಬದಲ್ಲಿ ಮಂಗಳಕರ ಸುದ್ದಿಯನ್ನು ತರುತ್ತಿದ್ದಾನೆ.`,
            mr: `चंद्रापासून शुभ ${n(ctx.guruHouseFromMoon)}व्या स्थानी असलेला गुरू (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} गुण) थेट लाभ, उत्तम सल्ला व कौटुंबिक मंगल प्रसंग आणत आहे.`,
            hi: `चंद्र से शुभ ${n(ctx.guruHouseFromMoon)}वें भाव का बृहस्पति (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} बिंदू) सीधे लाभ, उत्तम मार्गदर्शन और पारिवारिक शुभता ला रहा है।`,
            te: `చంద్రుని నుండి శుభ ${n(ctx.guruHouseFromMoon)}వ స్థానంలో ఉన్న గురువు (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} బిందువులు) నేరుగా ధనలాభం, సహకారం మరియు శుభవార్తలు తెస్తున్నాడు.`,
            ta: `ராசிக்குச் சுப ${n(ctx.guruHouseFromMoon)}-ம் இட குரு (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} பரல்கள்) நேரடி லாபம், நல்ல துணை மற்றும் குடும்ப மகிழ்ச்சியைத் தருகிறார்.`,
            en: `From auspicious House ${ctx.guruHouseFromMoon} (${ctx.guruTransitRashi}, ${ctx.guruTransitSav} bindus), Jupiter delivers tangible growth, supportive mentors, and fresh optimism.`
          }
        : arch.jupiterBand === "kendra_build"
        ? {
            kn: `ಚಂದ್ರನಿಂದ ${n(ctx.guruHouseFromMoon)}ನೇ ಕೇಂದ್ರ ಸ್ಥಾನದಲ್ಲಿರುವ ಗುರುವು (${ctx.guruTransitRashi}) ಜವಾಬ್ದಾರಿಯುತ ಸ್ಥಾನಮಾನ, ಮನೆ-ಕೆಲಸದ ಸುಧಾರಣೆ ಹಾಗೂ ನಮ್ರ ನಾಯಕತ್ವವನ್ನು ಬೆಳೆಸುತ್ತಿದೆ.`,
            mr: `चंद्रापासून ${n(ctx.guruHouseFromMoon)}व्या केंद्र स्थानी असलेला गुरू (${ctx.guruTransitRashi}) जबाबदारीचे नवे पद व घरातील सुसंवाद वाढवत आहे.`,
            hi: `चंद्र से ${n(ctx.guruHouseFromMoon)}वें केंद्र स्थान का गुरु (${ctx.guruTransitRashi}) कार्यभार के साथ प्रतिष्ठा एवं घर में संतुलित सुधार ला रहा है।`,
            te: `చంద్రుని నుండి ${n(ctx.guruHouseFromMoon)}వ కేంద్ర స్థానంలోని గురువు (${ctx.guruTransitRashi}) కొత్త బాధ్యతలతో పాటు గౌరవాన్ని, ఇంటి అభివృద్ధిని ఇస్తున్నాడు.`,
            ta: `ராசிக்கு ${n(ctx.guruHouseFromMoon)}-ம் கேந்திர குரு (${ctx.guruTransitRashi}) பொறுப்புகளுடன் கூடிய உயர்வையும் இல்லற மேம்பாட்டையும் வழங்குகிறார்.`,
            en: `Gliding through Kendra House ${ctx.guruHouseFromMoon} (${ctx.guruTransitRashi}), Jupiter upgrades responsibility and social reach when paired with humility.`
          }
        : {
            kn: `ಚಂದ್ರನಿಂದ ${n(ctx.guruHouseFromMoon)}ನೇ ಸ್ಥಾನದಲ್ಲಿರುವ ಗುರುವು (${ctx.guruTransitRashi}) ಬಾಹ್ಯ ಪ್ರದರ್ಶನಕ್ಕಿಂತ ಆಳವಾದ ಅಧ್ಯಯನ, ಸಾಲ ನಿವಾರಣೆ ಹಾಗೂ ಭವಿಷ್ಯದ ದೊಡ್ಡ ಜಿಗಿತಕ್ಕೆ ಶಕ್ತಿ ತುಂಬುತ್ತಿದೆ.`,
            mr: `चंद्रापासून ${n(ctx.guruHouseFromMoon)}व्या स्थानी असलेला गुरू (${ctx.guruTransitRashi}) सखोल अभ्यास, खर्चावर नियंत्रण व पुढच्या मोठ्या प्रगतीची तयारी घडवत आहे.`,
            hi: `चंद्र से ${n(ctx.guruHouseFromMoon)}वें भाव का गुरु (${ctx.guruTransitRashi}) गहन अध्ययन, व्यय-नियंत्रण और आगामी बड़ी छलांग की आंतरिक तैयारी करा रहा है।`,
            te: `చంద్రుని నుండి ${n(ctx.guruHouseFromMoon)}వ స్థానంలో ఉన్న గురువు (${ctx.guruTransitRashi}) లోతైన జ్ఞానార్జనకు, ఆర్థిక క్రమశిక్షణకు మరియు భవిష్యత్ ఉన్నతికి బాట వేస్తున్నాడు.`,
            ta: `ராசிக்கு ${n(ctx.guruHouseFromMoon)}-ம் இட குரு (${ctx.guruTransitRashi}) ஆழ்ந்த கற்றல், செலவுக் கட்டுப்பாடு மற்றும் அடுத்த கட்ட வளர்ச்சிக்குத் தயார்படுத்துகிறார்.`,
            en: `Moving quietly across House ${ctx.guruHouseFromMoon} (${ctx.guruTransitRashi}), Jupiter works behind scenes—clearing obligations, deepening study, and prepping your next climb.`
          },
      lang
    );

    const vedhaNote = ctx.guruVedhaObstructed
      ? pick6({
          kn: `ಸಣ್ಣ ಗೋಚಾರ ವೇಧೆಯಿರುವ ಕಾರಣ ಶುಭ ಫಲವು ನೇರವಾಗಿ ಬಾರದೆ ಒಂದು ಸುತ್ತಿನ ತಾಳ್ಮೆಯ ನಂತರ ಕೈಸೇರುತ್ತದೆ.`,
          mr: `थोडा गोचर वेध असल्याने शुभ फळ घाईने नाही, तर थोड्या प्रतीक्षेनंतर नक्की मिळेल.`,
          hi: `आंशिक गोचर वेध के कारण शुभ परिणाम थोड़ी प्रतीक्षा और धैर्य के बाद स्थिर रूप से प्राप्त होता है।`,
          te: `స్వల్ప గోచార వేధ ఉన్నందున శుభ ఫలితం కొంచెం ఓపిక తర్వాత స్థిరంగా దక్కుతుంది.`,
          ta: `சிறு கோசார வேதை உள்ளதால் நற்பலன் சற்று பொறுமைக்குப் பிறகே உறுதியாகக் கைசேரும்.`,
          en: `Because mild Gochara Vedha slows rush, expected relief arrives steadily once early impatience settles.`
        }, lang)
      : pick6({
          kn: `ಗುರುವಿಗೆ ಯಾವುದೇ ವೇಧಾ ಅಡಚಣೆಯಿಲ್ಲದ ಕಾರಣ ಉತ್ತಮ ಜನರ ಸಹವಾಸವು ವೇಗವಾಗಿ ದಾರಿ ತೋರಲಿದೆ.`,
          mr: `कोणताही गोचर वेध नसल्याने चांगल्या व्यक्तींची साथ वेगाने यश देईल.`,
          hi: `पूर्णतः वेध-मुक्त होने से श्रेष्ठ लोगों का सहयोग शीघ्र ही प्रगति का द्वार खोल देगा।`,
          te: `ఎలాంటి గోచార వేధ లేనందున మంచి వ్యక్తుల సహకారం వేగంగా ఫలితాన్నిస్తుంది.`,
          ta: `வேதைத் தடையற்ற சுத்த சஞ்சாரமாதலால் நல்லவர்களின் துணை விரைந்து வழி திறக்கும்.`,
          en: `Completely free of Gochara Vedha obstruction, wise mentorship converts into real relief without needless delay.`
        }, lang);

    const p2Map9: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `${ctx.moonRashiName} ಚಂದ್ರನಿಂದ ${n(ctx.guruHouseFromMoon)}ನೇ ಸ್ಥಾನದ ಗುರು (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} ಬಿಂದು) ದೃಷ್ಟಿ ಹಾಯಿಸಿದಾಗ ಮುಚ್ಚಿದ ಬಾಗಿಲುಗಳೂ ಹಿರಿಯರ-ಗುರುಗಳ ಶಿಫಾರಸಿನಿಂದ ತೆರೆಯುತ್ತವೆ.`,
        mr: `${ctx.moonRashiName} चंद्रापासून ${n(ctx.guruHouseFromMoon)}व्या स्थानी गुरू (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} गुण) शुभ दृष्टी टाकताच बंद दरवाजेही अनुभवी व्यक्तींच्या शब्दाने उघडतात.`,
        hi: `${ctx.moonRashiName} चंद्र से ${n(ctx.guruHouseFromMoon)}वें भाव में बृहस्पति (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} बिंदू) की शुभ दृष्टि पड़ते ही बंद द्वार भी मार्गदर्शक के सहयोग से खुल जाते हैं।`,
        te: `${ctx.moonRashiName} చంద్రుని నుండి ${n(ctx.guruHouseFromMoon)}వ స్థానంలో గురువు (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} బిందువులు) దృష్టి పడినప్పుడు మూసుకుపోయిన దారులు పెద్దల సూచనతో తెరుచుకుంటాయి.`,
        ta: `${ctx.moonRashiName} ராசிக்கு ${n(ctx.guruHouseFromMoon)}-ம் இட குரு (${ctx.guruTransitRashi} — ${n(ctx.guruTransitSav)} பரல்கள்) பார்வை படும்போது மூடிய கதவுகளும் அனுபவஸ்தர் வார்த்தையால் திறக்கும்.`,
        en: `Whenever Jupiter turns attentive across House ${ctx.guruHouseFromMoon} from your ${ctx.moonRashiName} Moon (${ctx.guruTransitRashi}, ${ctx.guruTransitSav} bindus), locked corridors open via one right mentor or timely introduction.`
      },
      1: {
        kn: `ನಿಮ್ಮ ಭಾಗ್ಯಾಧಿಪತಿ ${ext.house9Info.lordName} (${n(savByHouse[9])} ಬಿಂದು) ಹಾಗೂ ${n(savByHouse[5])} ಬಿಂದುಗಳ ೫ನೇ ಜ್ಞಾನ ಸ್ಥಾನಕ್ಕೆ ಗುರು ಸಂಚಾರ ಹೊಸ ಕಲಿಕೆಯ ಕಿರಣ ತರುತ್ತದೆ.`,
        mr: `भाग्येश ${ext.house9Info.lordName} (${n(savByHouse[9])} गुण) व पंचम ज्ञान भावातील ${n(savByHouse[5])} गुणांना गुरूची ही चाल नवी ऊर्जा देते.`,
        hi: `भाग्येश ${ext.house9Info.lordName} (${n(savByHouse[9])} बिंदू) तथा पंचम भाव के ${n(savByHouse[5])} बिंदुओं को गुरु का यह गोचर नई स्पष्टता देता है।`,
        te: `భాగ్యాధిపతి ${ext.house9Info.lordName} (${n(savByHouse[9])} బిందువులు) మరియు 5వ స్థాన ${n(savByHouse[5])} బిందువులకు ఈ గురు సంచారం కొత్త వెలుగునిస్తోంది.`,
        ta: `பாக்கியாதிபதி ${ext.house9Info.lordName} (${n(savByHouse[9])} பரல்கள்) மற்றும் 5-ம் இட ${n(savByHouse[5])} பரல்களுக்குக் குருவின் நகர்வு புதிய ஒளி தருகிறது.`,
        en: `Connecting ${ext.house9Info.lordName} (${savByHouse[9]} bindus) with House 5 wisdom (${savByHouse[5]} bindus) sparks timely learning and lucky timing.`
      },
      2: {
        kn: `ನಿಮ್ಮ ೧೦ನೇ ಕರ್ಮ ಶ್ರಮಕ್ಕೂ ${ctx.guruTransitRashi} ಗುರುವಿನ ೯ನೇ ಭಾಗ್ಯ ದೃಷ್ಟಿಗೂ ನೇರ ಸೇತುವೆ ನಿರ್ಮಾಣವಾಗುತ್ತಿರುವುದರಿಂದ 'ಹಿತೈಷಿ ಮಾರ್ಗದರ್ಶನ' ಕೈತಪ್ಪುವುದಿಲ್ಲ.`,
        mr: `तुमच्या कष्टाशी ${ctx.guruTransitRashi} गुरूची कृपादृष्टी जोडली जात असल्याने योग्य सल्ला व संधी नक्की मिळतात.`,
        hi: `आपके परिश्रम के साथ ${ctx.guruTransitRashi} गुरु का संयोग जुड़ने से अब सटीक परामर्श और अवसर स्वतः समीप आते हैं।`,
        te: `మీ శ్రమకు ${ctx.guruTransitRashi} గురుని అనుగ్రహం తోడవడంతో సరైన మార్గదర్శనం ఖచ్చితంగా అందుతుంది.`,
        ta: `உங்கள் உழைப்புடன் ${ctx.guruTransitRashi} குருவின் அருள் இணைவதால் சரியான வழிகாட்டுதலும் வாய்ப்பும் தேடி வரும்.`,
        en: `Linking sustained effort against Jupiter's ${ctx.guruTransitSav}-bindu benevolence creates clean serendipity—asking smart questions yields rapid answers.`
      },
      3: {
        kn: `ನದಿ ಒಣಗಿದಾಗಲೂ ಮಳೆಗಾಲದ ಮೊದಲ ಹನಿ ಭೂಮಿಯ ಆಳದ ಬೀಜಗಳನ್ನು ಎಚ್ಚರಿಸುವಂತೆ, ${ctx.nakshatraName} ಚಾರ್ಟಿಗೆ ${ctx.guruTransitRashi} ಗುರು ನಿರೀಕ್ಷಿಸದ ಕಡೆಯಿಂದಲೇ ಭರವಸೆ ತರುತ್ತದೆ.`,
        mr: `पावसाचा पहिला थेंब कोरड्या मातीतील बियांना जागवतो, तसा ${ctx.nakshatraName} कुंडलीसाठी ${ctx.guruTransitRashi} गुरू अनपेक्षित दिशेने नवीन उमेद जागवतो.`,
        hi: `वर्षा की पहली बूंद जैसे सूखी धरा के बीजों को जगाती है, ${ctx.nakshatraName} के लिए ${ctx.guruTransitRashi} बृहस्पति अनपेक्षित दिशा से आशा की किरण जगाते हैं।`,
        te: `తొలకరి జల్లు ఎండిన భూమిలోని విత్తనాన్ని మేల్కొల్పినట్లు, ${ctx.nakshatraName} జాతకానికి ${ctx.guruTransitRashi} గురువు ఊహించని వైపు నుండి ఆశను చిగురింపజేస్తారు.`,
        ta: `முதல் மழைத்துளி காய்ந்த நிலத்தின் விதையை எழுப்புவது போல், ${ctx.nakshatraName} ஜாதகத்திற்கு ${ctx.guruTransitRashi} குரு எதிர்பாராத திசையிலிருந்து நம்பிக்கை தருகிறார்.`,
        en: `First spring showers wake quiet seeds beneath dry soil—${ctx.guruTransitRashi} Jupiter restores unexpected warmth right across your ${ctx.nakshatraName} outlook.`
      }
    };

    const p3Map9: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಈ ಗುರು ಸಂಚಾರದ ಲಾಭ ಪಡೆಯಲು, ದುರಹಂಕಾರ ಬಿಟ್ಟು ಜ್ಞಾನಿಗಳ ಸಲಹೆ ಕೇಳಿ ಹಾಗೂ ನಿಮ್ಮ ವಿದ್ಯೆ-ಅನುಭವವನ್ನು ಇತರರಿಗೂ ಹಂಚಿರಿ.`,
        mr: `गुरूची कृपा वाढवण्यासाठी नम्रपणे जाणकारांचा सल्ला घ्या आणि स्वतःचे ज्ञान इतरांनाही सांगा.`,
        hi: `गुरु कृपा बढ़ाने हेतु विनम्र होकर अनुभवी जनों से सीखें तथा अपना ज्ञान दूसरों के साथ भी बांटें।`,
        te: `గురు కృప పొందడానికి అహంకారం వీడి పెద్దల సలహా తీసుకోండి మరియు మీ జ్ఞానాన్ని పదిమందికీ పంచండి.`,
        ta: `குரு அருளைப் பெறத் தயக்கமின்றி அறிஞர்களின் ஆலோசனை கேளுங்கள்; உங்கள் அறிவையும் பிறருக்குப் பகிருங்கள்.`,
        en: `Invite Jupiter's finest side immediately: ask one wiser elder for honest counsel and mentor someone junior this month.`
      },
      1: {
        kn: `ನಿಮ್ಮ ${ctx.localizedYogiDay} ಮತ್ತು ಯೋಗಿ ${ctx.yogiPlanetName} ಚಕ್ರದಲ್ಲಿ ಹೊಸ ಶಿಕ್ಷಣ, ಪತ್ರವ್ಯವಹಾರ ಅಥವಾ ಮಂಗಳ ಕಾರ್ಯದ ಚರ್ಚೆ ಆರಂಭಿಸಿ.`,
        mr: `तुमच्या ${ctx.localizedYogiDay} दिवशी व योगी ${ctx.yogiPlanetName} बलात नवीन अभ्यास, करार किंवा कौटुंबिक मंगल कार्याची सुरुवात करा.`,
        hi: `अपने ${ctx.localizedYogiDay} और योगी ${ctx.yogiPlanetName} की शुभता में नए अध्ययन, पत्राचार अथवा शुभ कार्य का आरंभ करें।`,
        te: `మీ ${ctx.localizedYogiDay} మరియు యోగి ${ctx.yogiPlanetName} బలంతో కొత్త చదువు, చర్చలు లేదా శుభకార్య ప్రయత్నాలు మొదలుపెట్టండి.`,
        ta: `உங்கள் ${ctx.localizedYogiDay} மற்றும் யோகி ${ctx.yogiPlanetName} பலத்தில் புதிய கல்வி, திட்டங்கள் அல்லது சுப பேச்சுகளைத் தொடங்குங்கள்.`,
        en: `Start pivotal discussions, courses, or auspicious household steps cleanly inside your ${ctx.localizedYogiDay} cadence.`
      },
      2: {
        kn: `ಹಣ-ಅಧಿಕಾರದ ಲೆಕ್ಕಕ್ಕಿಂತ ನೈತಿಕತೆ ಮತ್ತು ಸತ್ಯಮಾರ್ಗಕ್ಕೆ ಬದ್ಧರಾದರೆ ಗುರು ಗ್ರಹವು ಅಗತ್ಯ ಸಂಪನ್ಮೂಲಗಳನ್ನು ತಾನೇ ತರುತ್ತದೆ.`,
        mr: `नैतिकता व प्रामाणिकपणा जपल्यास गुरू आवश्यक साधने आणि मदत आपोआप जवळ आणतो.`,
        hi: `नैतिक स्पष्टता एवं सत्यनिष्ठा बनाए रखने पर बृहस्पति आवश्यक संसाधन स्वयं उपलब्ध कराते हैं।`,
        te: `నిజాయితీ మరియు ధర్మబద్ధమైన నడవడిక ఉంటే గురువు అవసరమైన సహాయాన్ని స్వయంగా చేరవేస్తారు.`,
        ta: `நேர்மையும் அறநெறியும் காத்தால் தேவையான உதவிகளைக் குரு பகவான் தானாகக் கொண்டு சேர்ப்பார்.`,
        en: `Stay relentlessly ethical around negotiations—clean conscience turns Jupiter's ${ctx.guruTransitSav} bindus into durable fortune.`
      },
      3: {
        kn: `ಕೇವಲ ಮನೆಯಲ್ಲೇ ಕೂತು ಕಾಯದೆ, ಉತ್ತಮ ಸಭೆ-ಸಮಾಲೋಚನೆ ಮತ್ತು ಪುಸ್ತಕ-ಜ್ಞಾನದ ಸಂಪರ್ಕ ಬೆಳೆಸಿದರೆ ಅದೃಷ್ಟ ವೇಗಗೊಳ್ಳುತ್ತದೆ.`,
        mr: `घरात बसून वाट पाहण्यापेक्षा चांगल्या चर्चा, ग्रंथ आणि सज्जन संगतीत राहिल्याने भाग्योदय लवकर होतो.`,
        hi: `चुपचाप प्रतीक्षा करने के बजाय सज्जन संगति, सार्थक संवाद और अध्ययन से जुड़ने पर भाग्य शीघ्र जागता है।`,
        te: `ఇంట్లోనే ఆలోచిస్తూ కూర్చోకుండా మంచి పరిచయాలు, జ్ఞాన చర్చలలో పాల్గొనడం వల్ల అదృష్టం వేగవంతమవుతుంది.`,
        ta: `தனிமையில் காத்திருப்பதை விட நல்ல உரையாடல்கள், நூல்கள் மற்றும் பெரியோர் தொடர்பில் இருப்பது அதிர்ஷ்டத்தை விரைவுபடுத்தும்.`,
        en: `Leave stale corners for lively rooms of learning and honorable company—wisdom finds feet moving forward.`
      }
    };

    const reflMap9: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಗುರುತು ಮಾಡಿ: ಯಾರೊಬ್ಬರ ಒಂದು ಚಿಕ್ಕ ಸಕಾರಾತ್ಮಕ ಮಾತು ಇತ್ತೀಚೆಗೆ ನಿಮ್ಮ ಮನಸ್ಸಿಗೆ ದೊಡ್ಡ ಧೈರ್ಯ ಕೊಟ್ಟಿತ್ತು ನೆನಪಿಸಿಕೊಳ್ಳಿ.`,
        mr: `आठवून पहा: अलीकडे कोणाच्या तरी एका शांत, आश्वासक वाक्याने तुमच्या मनाला मोठा धीर दिला होता ना?`,
        hi: `स्मरण करें: हाल ही में किस एक अनुभवी व्यक्ति के सकारात्मक शब्द ने आपके मन को नया साहस दिया था?`,
        te: `గుర్తుచేసుకోండి: ఇటీవల ఎవరో చెప్పిన ఒక ఆశాజనక మాట మీ మనసుకు ఎంతో ధైర్యాన్ని ఇచ్చింది కదా?`,
        ta: `நினைத்துப் பாருங்கள்: சமீபத்தில் ஒருவரின் நம்பிக்கையான ஒரு வார்த்தை உங்கள் மனதை எவ்வளவு லேசாக்கியது!`,
        en: `Grace Audit: Recall whose steady perspective lifted heaviness off a difficult week recently.`
      },
      1: {
        kn: `ಇಂದಿನ ಹೆಜ್ಜೆ: ಕಳೆದ ಕೆಲವು ವಾರಗಳಿಂದ ಸಲಹೆ ಕೇಳಲು ಹಿಂಜರಿಯುತ್ತಿದ್ದ ಆ ಹಿರಿಯರಿಗೆ ಅಥವಾ ಗುರುಗಳಿಗೆ ಒಮ್ಮೆ ಕರೆ ಮಾಡಿ ಮಾತನಾಡಿ.`,
        mr: `आजचे पाऊल: ज्या जाणकारांशी बोलण्याचे तुम्ही काही दिवसांपासून पुढे ढकलत आहात, त्यांच्याशी आजच संवाद साधा.`,
        hi: `आज का कदम: जिस वरिष्ठ अथवा गुरुजन से आप कुछ दिनों से परामर्श लेना टाल रहे हैं, उनसे आज ही संवाद करें।`,
        te: `నేటి అడుగు: కొన్ని వారాలుగా మీరు సంప్రదించాలనుకుంటున్న గురువు లేదా పెద్దలతో ఈరోజే మాట్లాడండి.`,
        ta: `இன்றைய படி: சில வாரங்களாக நீங்கள் ஆலோசிக்கத் தயங்கிய ஒரு அனுபவஸ்தரிடம் இன்றே மனம் திறந்து பேசுங்கள்.`,
        en: `Action Spark: Reach out today to the one knowledgeable voice whose feedback you hesitated to disturb.`
      },
      2: {
        kn: `ವೇಧೆಯ ಪರೀಕ್ಷೆ: ಕೇವಲ ತಾತ್ಕಾಲಿಕ ಅಡಚಣೆಗಳಿಗೆ ಕುಗ್ಗದೆ, ಗುರುವಿನ ದೀರ್ಘಕಾಲಿಕ ದೃಷ್ಟಿಕೋನವನ್ನು ನಂಬಿ ಮುಂದುವರಿಯಿರಿ.`,
        mr: `संयम चाचणी: किरकोळ अडचणींना घाबरू नका — गुरूची दीर्घकालीन कृपादृष्टी तुमच्या बाजूने उभी आहे.`,
        hi: `धैर्य बोध: तात्कालिक छोटे अवरोधों से विचलित न हों — बृहस्पति की दीर्घकालिक शुभता आपके साथ है।`,
        te: `ఓపిక పరీక్ష: చిన్న ఆటంకాలకు భయపడకండి — గురుని దీర్ఘకాలిక ఆశీర్వాదం మీ వెంటే ఉంది.`,
        ta: `பொறுமைச் சோதனை: சிறு தடைகளுக்குச் சோர்வடையாதீர்கள் — குருவின் நீண்டகால நற்பலன் உங்கள் பக்கமே.`,
        en: `Horizon Reminder: Treat brief delays as seasoning rather than denial—expansive favor stays intact.`
      },
      3: {
        kn: `ನೀವು ಜ್ಞಾನ ಮತ್ತು ದಯೆಯನ್ನು ಇನ್ನೊಬ್ಬರಿಗೆ ಹಂಚಿದ ಕ್ಷಣ, ನಿಮ್ಮ ಭಾಗ್ಯದ ಖಾತೆ ತಾನಾಗಿಯೇ ಭರ್ತಿಯಾಗುತ್ತದೆ.`,
        mr: `ज्या क्षणी तुम्ही ज्ञान आणि सौजन्य इतरांना देता, त्याच क्षणी तुमचे स्वतःचे भाग्य अधिक समृद्ध होते.`,
        hi: `जिस क्षण आप निस्वार्थ ज्ञान और सद्भाव बांटते हैं, उसी क्षण आपके भाग्य का भंडार स्वयं बढ़ने लगता है।`,
        te: `మీరు జ్ఞానాన్ని, మంచినీ ఇతరులకు పంచిన క్షణమే మీ అదృష్ట ఖాతా తనంతట తానుగా నిండుతుంది.`,
        ta: `அறிவையும் கருணையையும் பிறருக்குப் பகிர்ந்த நொடியில் உங்கள் பாக்கியக் கணக்கு தானாகப் பெருகும்.`,
        en: `Generosity Law: Sharing wisdom openly magnetizes unexpected generosity right back toward your household.`
      }
    };

    return {
      p1Focus: ed === 0 ? jupCond : `${jupCond} ${vedhaNote}`,
      p2Body: pick6(p2Map9[ed], lang),
      p3Body: pick6(p3Map9[ed], lang),
      reflectionNote: pick6(reflMap9[ed], lang)
    };
  }

  // Ch 10: Rahu-Ketu Shadow Axis & Dispositors
  const nodalCore = pick6({
    kn: `ಚಂದ್ರನಿಂದ ${n(ctx.rahuHouseFromMoon)}ನೇ ಮನೆಯಲ್ಲಿ ರಾಹು ಹಾಗೂ ರಾಶ್ಯಾಧಿಪತಿಗಳಾದ ${ext.rahuDispositorName} (${n(ext.rahuDispositorHouse)}ನೇ ಭಾವ) ಮತ್ತು ${ext.ketuDispositorName} ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿರುವುದರಿಂದ, ಕಾಲ್ಪನಿಕ ಆತುರ ಮತ್ತು ಶಾಂತ ವಿರಕ್ತಿಯ ನಡುವೆ ಮನಸ್ಸು ತೂಗುತ್ತದೆ.`,
    mr: `चंद्रापासून ${n(ctx.rahuHouseFromMoon)}व्या स्थानी राहु आणि त्यांचे स्वामी ${ext.rahuDispositorName} (${n(ext.rahuDispositorHouse)}वे स्थान) व ${ext.ketuDispositorName} कार्यरत असल्याने मन अती घाई व अचानक अलिप्तपणा यांत झुलते.`,
    hi: `चंद्र से ${n(ctx.rahuHouseFromMoon)}वें भाव में राहु तथा उनके स्वामी ${ext.rahuDispositorName} (${n(ext.rahuDispositorHouse)}वां स्थान) एवं ${ext.ketuDispositorName} सक्रिय होने से मन अति-उत्साह और अचानक विरक्ति के बीच झूलता है।`,
    te: `చంద్రుని నుండి ${n(ctx.rahuHouseFromMoon)}వ స్థానంలో రాహువు మరియు అధిపతులు ${ext.rahuDispositorName} (${n(ext.rahuDispositorHouse)}వ ఇల్లు), ${ext.ketuDispositorName} ఉండటం వల్ల తీవ్రమైన తొందరపాటు మరియు వైరాగ్యాల మధ్య ఆలోచన నడుస్తుంది.`,
    ta: `ராசிக்கு ${n(ctx.rahuHouseFromMoon)}-ம் இட ராகு மற்றும் அதிபதிகள் ${ext.rahuDispositorName} (${n(ext.rahuDispositorHouse)}-ம் வீடு), ${ext.ketuDispositorName} இயங்குவதால் மனதில் அதீத ஆசையும் திடீர் விலகலும் மாறி மாறி வரும்.`,
    en: `With Rahu anchored in House ${ctx.rahuHouseFromMoon} from Moon—steered by ${ext.rahuDispositorName} (House ${ext.rahuDispositorHouse}) and ${ext.ketuDispositorName}—mind swings sharply between restless ambition and sudden detachment.`
  }, lang);

  const p2Map10: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
    0: {
      kn: `${ctx.lagnaRashiName}–${ctx.moonRashiName} ಚಾರ್ಟಿನಲ್ಲಿ ಮಾಯಾ ರಾಹು (${ext.rahuDispositorName}) ಗೊಂದಲ ಸೃಷ್ಟಿಸಿ ಕೇತು ಅಂತರ ಹುಟ್ಟಿಸಿದರೂ, ನಿಮ್ಮ ${n(savByHouse[6])} ಬಿಂದುಗಳ ೬ನೇ ಶಿಸ್ತು ಸತ್ಯವನ್ನು ಉಳಿಸುತ್ತದೆ.`,
      mr: `${ctx.lagnaRashiName}–${ctx.moonRashiName} कुंडलीत राहु (${ext.rahuDispositorName}) घाई दाखवत असला व केतू दूर नेत असला तरी ६व्या भावातील ${n(savByHouse[6])} गुण वास्तव कायम ठेवतात.`,
      hi: `${ctx.lagnaRashiName}–${ctx.moonRashiName} पत्रिका में राहु (${ext.rahuDispositorName}) भ्रम बुनता है और केतु दूरी लाता है — पर षष्ठ भाव के ${n(savByHouse[6])} बिंदू यथार्थ संभालते हैं।`,
      te: `${ctx.lagnaRashiName}–${ctx.moonRashiName} జాతకంలో రాహువు (${ext.rahuDispositorName}) తొందరపెట్టినా, కేతువు అనాసక్తి చూపినా 6వ స్థాన ${n(savByHouse[6])} బిందువులు వాస్తవాన్ని కాపాడుతాయి.`,
      ta: `${ctx.lagnaRashiName}–${ctx.moonRashiName} ஜாதகத்தில் ராகு (${ext.rahuDispositorName}) தூண்டவும் கேது விலக்கவும் செய்தாலும் 6-ம் இடத்தின் ${n(savByHouse[6])} பரல்கள் உண்மையைக் காக்கின்றன.`,
      en: `Across your ${ctx.lagnaRashiName}–${ctx.moonRashiName} map, Rahu (steered by ${ext.rahuDispositorName}) whispers urgency while Ketu detaches—yet House 6 (${savByHouse[6]} bindus) reminds you that calm facts win.`
    },
    1: {
      kn: `ಈ ಕ್ಷಣದ ${ctx.currentBhuktiLord} ಭುಕ್ತಿ ಹಾಗೂ ${ext.rahuDispositorName} ನಡುವಿನ ಸಂಬಂಧವು ಗಾಳಿಸುದ್ದಿಗಿಂತ ಲಿಖಿತ ಅಂಕಿಅಂಶ ನಂಬುವವರಿಗೆ ಭಾರಿ ಲಾಭ ತರುತ್ತದೆ.`,
      mr: `सध्याची ${ctx.currentBhuktiLord} भुक्ती व ${ext.rahuDispositorName} यांचा संबंध अफवांऐवजी प्रत्यक्ष आकडेवारी पाहणाऱ्यांनाच मोठा फायदा देतो.`,
      hi: `सक्रिय ${ctx.currentBhuktiLord} भुक्ति और ${ext.rahuDispositorName} की स्थिति उन्हीं को लाभ देती है जो अटकलों के बजाय प्रमाण पर चलते हैं।`,
      te: `ప్రస్తుత ${ctx.currentBhuktiLord} భుక్తి మరియు ${ext.rahuDispositorName} స్థితి వల్ల పుకార్ల కంటే ఖచ్చితమైన లెక్కలను నమ్మేవారికే లాభం కలుగుతుంది.`,
      ta: `நடப்பு ${ctx.currentBhuktiLord} புக்தி மற்றும் ${ext.rahuDispositorName} இணைவு வதந்திகளை விட நேரடி ஆதாரங்களை நம்புவோருக்கே வெற்றி தரும்.`,
      en: `Pairing ${ctx.currentBhuktiLord} Bhukti with dispositor ${ext.rahuDispositorName} favors verifiable math over noisy whispers.`
    },
    2: {
      kn: `ಕೇವಲ ಪ್ರದರ್ಶನದ ಯೋಜನೆ (ರಾಹು-ಕೇತು ಭ್ರಮೆ) ಮತ್ತು ಬಲಿಷ್ಠ ${n(arch.peakHouseNum)}ನೇ ಮನೆಯ (${arch.peakDomainLabel}) ವಾಸ್ತವಿಕ ಹಾದಿ ನಡುವಿನ ಅಂತರ ಸ್ಪಷ್ಟವಾಗಿದೆ.`,
      mr: `फक्त देखाव्याची मोठी स्वप्ने वि. बलवान ${n(arch.peakHouseNum)}व्या भावातील (${arch.peakDomainLabel}) खरे काम यांतील फरक आता स्वच्छ दिसतो.`,
      hi: `केवल बाहरी चकाचौंध की योजनाओं बनाम आपके सबल ${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) की वास्तविक राह का अंतर स्पष्ट है।`,
      te: `కేవలం ఆర్భాటపు ఆలోచనలకు మరియు బలమైన ${n(arch.peakHouseNum)}వ స్థాన (${arch.peakDomainLabel}) వాస్తవ మార్గానికి మధ్య తేడా స్పష్టంగా కనిపిస్తోంది.`,
      ta: `வெளிப் பகட்டு ஆசைகளுக்கும் வலிமையான ${n(arch.peakHouseNum)}-ம் இட (${arch.peakDomainLabel}) உண்மைப் பாதைக்கும் உள்ள வேறுபாடு தெளிவாகிறது.`,
      en: `Contrast shiny distractions from shadow nodes against concrete traction inside House ${arch.peakHouseNum} (${arch.peakDomainLabel}).`
    },
    3: {
      kn: `ಕೋಣೆಯೊಳಗಿನ ಕತ್ತಲೆಯಲ್ಲಿ ಹಗ್ಗವೂ ಹಾವಿನಂತೆ ಭಯ ಹುಟ್ಟಿಸಿದರೂ, ${ext.rahuDispositorName} ನಿಯಂತ್ರಿಸುವ ${n(ctx.rahuHouseFromMoon)}ನೇ ಮನೆ ಮೇಲೆ ದೀಪ ಹಚ್ಚಿದ ಕ್ಷಣ ಭಯ ಮರೆಯಾಗುತ್ತದೆ.`,
      mr: `अंधारात दोरीचाही साप भासतो, पण ${ext.rahuDispositorName} नियंत्रित ${n(ctx.rahuHouseFromMoon)}व्या भावावर तथ्यांचा दिवा लावताच भीती क्षणात नाहीशी होते.`,
      hi: `अंधेरे में रस्सी भी सर्प जैसी भ्रांति जगाती है, किंतु ${ext.rahuDispositorName} नियंत्रित ${n(ctx.rahuHouseFromMoon)}वें भाव पर तथ्य का दीपक जलते ही भय मिट जाता है।`,
      te: `చీకట్లో తాడు కూడా పాములా భయపెట్టినా, ${ext.rahuDispositorName} నడిపే ${n(ctx.rahuHouseFromMoon)}వ స్థానంపై జ్ఞాన దీపం వెలిగించగానే భయం పోతుంది.`,
      ta: `இருட்டில் கயிறுகூடப் பாம்பாகத் தோன்றும், ஆனால் ${ext.rahuDispositorName} இயக்கும் ${n(ctx.rahuHouseFromMoon)}-ம் இடத்தில் விளக்கேற்றிய நொடியில் மாயம் மறையும்.`,
      en: `A coiled rope frightens an entire room until one candle turns on—guided by ${ext.rahuDispositorName}, inspect House ${ctx.rahuHouseFromMoon} numbers before fear decides.`
    }
  };

  const p3Map10: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
    0: {
      kn: `ದೊಡ್ಡ ಭರವಸೆ ಕೇಳಿದ ಕೂಡಲೇ '೨೪ ಗಂಟೆ ಪರಿಶೀಲಿಸಿ ಹೇಳುತ್ತೇನೆ' ಎಂಬ ನಿಯಮ ಇಟ್ಟುಕೊಂಡರೆ ರಾಹು-ಕೇತು ಭ್ರಮೆ ಹತ್ತಿರ ಬರುವುದಿಲ್ಲ.`,
      mr: `कोणीही मोठी ऑफर देताच '२४ तास तपासून सांगतो' हा नियम ठेवल्यास कोणतीही फसगत होणार नाही.`,
      hi: `कोई भी आकर्षक प्रस्ताव सामने आने पर '२४ घंटे परखकर उत्तर दूंगा' का नियम रखने से हर भ्रम दूर रहता है।`,
      te: `ఎవరైనా పెద్ద ఆఫర్ ఇస్తే '24 గంటలు పరిశీలించి చెబుతాను' అనే నియమం పాటిస్తే రాహు-కేతు భ్రమలు రావు.`,
      ta: `யாரேனும் பெரிய வாய்ப்பு சொன்னால் '24 மணி நேரம் யோசித்துச் சொல்கிறேன்' என்ற விதி மாயைகளைத் தடுக்கும்.`,
      en: `Apply a calm twenty-four-hour cooling rule before saying yes to urgent hype, hidden fees, or loud rumours.`
    },
    1: {
      kn: `${ext.rahuDispositorName} ನಿಯಂತ್ರಣದಲ್ಲಿರುವುದರಿಂದ ರಾತ್ರಿಯ ಗೊಂದಲಮಯ ಯೋಚನೆಗಳಿಗಿಂತ ಬೆಳಗಿನ ಶಾಂತ ಲೆಕ್ಕಾಚಾರದಲ್ಲಿಯೇ ಮುಖ್ಯ ನಿರ್ಧಾರ ಕೈಗೊಳ್ಳಿ.`,
      mr: `${ext.rahuDispositorName} मुळे रात्रीच्या विचारांपेक्षा सकाळच्या शांत डोक्यानेच महत्त्वाचे निर्णय घ्यावेत.`,
      hi: `${ext.rahuDispositorName} की स्थिति के कारण रात की उलझन के बजाय प्रातः के शांत मन से मुख्य निर्णय करें।`,
      te: `${ext.rahuDispositorName} ప్రభావం వల్ల రాత్రి ఆలోచనల కంటే ఉదయం ప్రశాంత మనసుతోనే కీలక నిర్ణయాలు తీసుకోండి.`,
      ta: `${ext.rahuDispositorName} ஆட்சி காரணமாக இரவுக் குழப்பங்களை விடக் காலை அமைதியான மனநிலையிலேயே முக்கிய முடிவு எடுங்கள்.`,
      en: `Guided by ${ext.rahuDispositorName}, reserve important strategy calls for calm mornings rather than late-night overthinking.`
    },
    2: {
      kn: `ಕೇತು ಕೊಡುವ ಅತೃಪ್ತಿಗೆ ಮಣಿದು ಪ್ರೀತಿಪಾತ್ರರಿಂದ ದೂರ ಸರಿಯದೆ, ಕನಿಷ್ಠ ೧೦ ನಿಮಿಷ ಶಾಂತವಾಗಿ ಕುಳಿತು ಮಾತನಾಡಿ.`,
      mr: `केतूमुळे येणाऱ्या अलिप्तपणामुळे प्रियजनांपासून अंतर न ठेवता रोज किमान १० मिनिटे शांत संवाद ठेवा.`,
      hi: `केतु द्वारा उत्पन्न अकारण दूरी में बहकर अपनों से अलग न हों — प्रतिदिन थोड़ा शांत संवाद अवश्य बनाए रखें।`,
      te: `కేతువు ఇచ్చే అనాసక్తితో ఆప్తులకు దూరం కాకుండా ప్రశాంతంగా మాట్లాడే అలవాటును కొనసాగించండి.`,
      ta: `கேது தரும் பற்றற்ற உணர்வால் அன்பானவர்களை விட்டு விலகாமல் அமைதியாக மனம் திறந்து பேசுங்கள்.`,
      en: `Never mistake Ketu emotional fatigue for lost affection—short honest check-ins dissolve needless distance immediately.`
    },
    3: {
      kn: `ತೀಕ್ಷ್ಣ ಮರೀಚಿಕೆಯ ಹಿಂದೆ ಓಡದೆ, ನಿಮ್ಮ ಕೈಯಲ್ಲಿರುವ ನಿಜವಾದ ನೀರಿನ ಬಿಂದಿಗೆ (ವಾಸ್ತವ ಸಂಪನ್ಮೂಲ) ರಕ್ಷಿಸಿಕೊಳ್ಳಿ.`,
      mr: `दूरच्या मृगजळामागे धावण्यापेक्षा हातातील प्रत्यक्ष साधनांचा शांतपणे सदुपयोग करा.`,
      hi: `दूर चमकती मृगतृष्णा के पीछे दौड़ने के बजाय अपने पास मौजूद वास्तविक शक्ति एवं समय का सटीक उपयोग करें।`,
      te: `ఎండమావుల వెంట పరుగులు పెట్టకుండా మీ చేతిలో ఉన్న నిజమైన వనరులను సద్వినియోగం చేసుకోండి.`,
      ta: `கானல்நீரைத் துரத்தாமல் உங்கள் கையில் இருக்கும் உண்மையான திறமையையும் வளங்களையும் சரியாகப் பயன்படுத்துங்கள்.`,
      en: `Invest energy in tangible proof on your own desk rather than chasing silver promises elsewhere.`
    }
  };

  const reflMap10: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
    0: {
      kn: `ವಿಮರ್ಶೆ: ಇತ್ತೀಚಿನ ಆತಂಕಗಳಲ್ಲಿ ಎಷ್ಟು ಭಾಗ ನೈಜ ಸತ್ಯ ಮತ್ತು ಎಷ್ಟು ಭಾಗ ಕೇವಲ ಊಹೆಯ ಭಯವಾಗಿದೆ ಪರೀಕ್ಷಿಸಿ.`,
      mr: `तपासणी: सध्याच्या काळजीपैकी किती भाग प्रत्यक्ष सत्य आहे आणि किती केवळ काल्पनिक भीती आहे?`,
      hi: `परीक्षण: आपकी वर्तमान चिंता का कितना अंश वास्तविक है और कितना केवल कल्पना से उपजा भय?`,
      te: `విశ్లేషణ: ప్రస్తుత భయాల్లో ఎంత శాతం నిజం, ఎంత శాతం ఊహాజనిత ఆందోళన అని సరిచూడండి.`,
      ta: `ஆய்வு: இன்றைய கவலைகளில் எவ்வளவு நிஜம், எவ்வளவு வெறும் கற்பனைப் பயம் எனப் பிரித்துப் பாருங்கள்.`,
      en: `Illusion Filter: Divide current worries cleanly into 'verified facts' versus 'unverified guesswork'.`
    },
    1: {
        kn: `ಗುರುತು: ವದಂತಿ ಮತ್ತು ಒತ್ತಡದ ನಡುವೆ ತಕ್ಷಣ ಪ್ರತಿಕ್ರಿಯಿಸದೆ ಕಾದ ಪ್ರತಿಯೊಂದು ಬಾರಿಯೂ ನಿಮ್ಮದೇ ಜಯವಾಗಿದೆ.`,
        mr: `नोंद: गडबडीत लगेच प्रतिक्रिया न देता शांत राहिल्यावर प्रत्येक वेळी तुमचाच विजय झाला आहे.`,
        hi: `प्रमाण: अटकलों एवं दबाव के बीच तुरंत प्रतिक्रिया न देकर शांत रहने से हर बार आपका ही लाभ हुआ है।`,
        te: `సత్యం: ఒత్తిడిలో వెంటనే స్పందించకుండా ఓపిక పట్టిన ప్రతిసారీ మీరే గెలిచారు.`,
        ta: `சான்று: வதந்திகளுக்கு உடனே எதிர்வினையாற்றாமல் அமைதி காத்த ஒவ்வொரு முறையும் நீங்களே வென்றீர்கள்.`,
        en: `Fact Ledger: Recall one rumor that collapsed on its own strictly because you refused to panic first.`
    },
    2: {
        kn: `ಯೋಗಿ ${ctx.yogiPlanetName} ದಿಕ್ಕಿನತ್ತ ಗಮನ ಹರಿಸಿದರೆ ರಾಹು ಗೊಂದಲ ತಾನಾಗಿಯೇ ದಾರಿ ಬಿಡುತ್ತದೆ.`,
        mr: `योगी ${ctx.yogiPlanetName} च्या दिशेवर लक्ष केंद्रित करताच राहुचा गोंधळ आपोआप शांत होतो.`,
        hi: `योगी ${ctx.yogiPlanetName} की सटीक दिशा पर ध्यान टिकाते ही राहु का भ्रम स्वतः छंट जाता है।`,
        te: `యోగి ${ctx.yogiPlanetName} దిశపై దృష్టి పెట్టిన వెంటనే రాహు గందరగోళం తొలగిపోతుంది.`,
        ta: `யோகி ${ctx.yogiPlanetName} திசையில் கவனம் குவித்தவுடன் ராகுவின் குழப்பம் தானாக விலகும்.`,
        en: `Compass Reset: Steering back toward Yogi ${ctx.yogiPlanetName} restores grounded vision instantly.`
    },
    3: {
        kn: `ನೈಜ ಸತ್ಯಕ್ಕೆ ಬಣ್ಣದ ಮಾತು ಬೇಕಾಗಿಲ್ಲ — ಕಾಗದದ ಮೇಲಿನ ಸ್ಪಷ್ಟ ಲೆಕ್ಕವೇ ಸಾಕು.`,
        mr: `खऱ्या सत्याला भव्य शब्दांची गरज नसते — कागदावरचा स्वच्छ हिशोब पुरेसा असतो.`,
        hi: `सच्चाई को चमकदार नारों की आवश्यकता नहीं होती — कागज़ पर लिखा स्पष्ट तथ्य ही पर्याप्त है।`,
        te: `నిజానికి రంగుల మాటలు అవసరం లేదు — కాగితంపై ఉన్న ఖచ్చితమైన లెక్క సరిపోతుంది.`,
        ta: `உண்மைக்கு அலங்கார வார்த்தைகள் தேவையில்லை — காகிதத்தில் உள்ள தெளிவான கணக்கு போதும்.`,
        en: `Grounding Line: Calm curiosity outperforms anxious imagination in every season of Rahu and Ketu.`
      }
  };

  return {
    p1Focus: nodalCore,
    p2Body: pick6(p2Map10[ed], lang),
    p3Body: pick6(p3Map10[ed], lang),
    reflectionNote: pick6(reflMap10[ed], lang)
  };
}


export function buildLifeDomainSupplement(
  chNum: number,
  arch: ChartArchetypeSnapshot,
  ctx: StoryEngineInput,
  savByHouse: Record<number, number>,
  isChildOrInfant: boolean,
  isMinor: boolean,
  isSenior: boolean
): ChapterSupplement {
  const lang = ctx.targetLang;
  const n = (v: number | string) => fmtDigits(v, lang);
  const ed = arch.edition;
  const ext = ctx.extendedPrecision;
  const isGenZ = !isChildOrInfant && !isMinor && !isSenior && ctx.ageCategory === "young_adult";

  if (chNum === 12) {
    // Ch 12: Study & Curiosity (Child/Minor) OR Stewardship & Leadership (Adult/Senior)
    const p1Variants: Record<0 | 1 | 2 | 3, string> = isChildOrInfant
      ? {
          0: "",
          1: pick6({
            kn: `ಮಗುವಿನ ೫ನೇ ಬುದ್ಧಿ ಭಾವದ ${n(savByHouse[5])} ಬಿಂದುಗಳು ಸಹಜ ಸೃಜನಶೀಲ ಕಲಿಕೆಗೆ ಪ್ರೋತ್ಸಾಹ ನೀಡುತ್ತವೆ.`,
            mr: `बाळाच्या पंचम भावातील ${n(savByHouse[5])} गुण सहज व आनंदी शिक्षणाचा मार्ग दाखवतात.`,
            hi: `बालक के पंचम भाव के ${n(savByHouse[5])} बिंदू सहज एवं आनंदपूर्ण सीखने को बढ़ावा देते हैं।`,
            te: `చిన్నారి 5వ స్థానంలోని ${n(savByHouse[5])} బిందువులు ఆసక్తికర విద్యాభివృద్ధికి బలాన్నిస్తాయి.`,
            ta: `குழந்தையின் 5-ம் இடத்து ${n(savByHouse[5])} பரல்கள் இயல்பான கல்வி வளர்ச்சிக்குத் துணை நிற்கின்றன.`,
            en: `With ${savByHouse[5]} bindus in House 5, joyful storytelling sparks faster mastery than pressure.`
          }, lang),
          2: pick6({
            kn: `ಬಾಲ್ಯದಲ್ಲೇ ಮಗುವಿನ ನೈಸರ್ಗಿಕ ಕುತೂಹಲವನ್ನು ತಾಳ್ಮೆಯಿಂದ ಪೋಷಿಸಿದರೆ ಉನ್ನತ ಆತ್ಮವಿಶ್ವಾಸ ಬೆಳೆಯುತ್ತದೆ.`,
            mr: `लहानपणीच मुलाचे कुतूहल शांतपणे जोपासल्यास उत्तम आत्मविश्वास घडतो.`,
            hi: `बचपन की स्वाभाविक जिज्ञासा को धैर्य से संवारने पर आत्मविश्वास मज़बूत होता है।`,
            te: `చిన్ననాటి సహజ ఆసక్తిని ఓపికగా ప్రోత్సహిస్తే మంచి ఆత్మవిశ్వాసం పెరుగుతుంది.`,
            ta: `சிறுவயது ஆர்வத்தைப் பொறுமையுடன் ஊக்கப்படுத்தினால் தன்னம்பிக்கை வலுப்பெறும்.`,
            en: `Patient encouragement around early questions shapes confident young minds.`
          }, lang),
          3: pick6({
            kn: `ಲಗ್ನಾಧಿಪತಿ ${ext.house1Info.lordName} ಮಗುವಿನ ಭಾವನಾತ್ಮಕ ಭದ್ರತೆಯನ್ನು ಕಾಯುತ್ತಿದೆ.`,
            mr: `लग्नेश ${ext.house1Info.lordName} बाळाच्या मनाला शांत सुरक्षितता देतो.`,
            hi: `लग्नेश ${ext.house1Info.lordName} बालक के आत्मबल की सुरक्षा कर रहे हैं।`,
            te: `లగ్నాధిపతి ${ext.house1Info.lordName} చిన్నారికి అచంచల రక్షణనిస్తోంది.`,
            ta: `லக்னாதிபதி ${ext.house1Info.lordName} குழந்தையின் மன உறுதியைப் பாதுகாக்கிறது.`,
            en: `Ascendant lord ${ext.house1Info.lordName} steadily shelters early emotional growth.`
          }, lang)
        }
      : isMinor
      ? {
          0: pick6({
            kn: `೫ನೇ ವಿದ್ಯಾ ಸ್ಥಾನಾಧಿಪತಿ ${ctx.house5Info.lordName} (${n(savByHouse[5])} ಬಿಂದು) ಹಾಗೂ ${ctx.lagnaRashiName} ಲಗ್ನದ ಏಕಾಗ್ರತೆಯು ಕಲಿಕೆಯನ್ನು ಆನಂದದಾಯಕವಾಗಿಸುತ್ತಿವೆ.`,
            mr: `पंचमेश ${ctx.house5Info.lordName} (${n(savByHouse[5])} गुण) व ${ctx.lagnaRashiName} लग्नाची एकाग्रता अभ्यास सोपा करत आहेत.`,
            hi: `पंचमेश ${ctx.house5Info.lordName} (${n(savByHouse[5])} बिंदू) और ${ctx.lagnaRashiName} लग्न की एकाग्रता अध्ययन को रोचक बना रही हैं।`,
            te: `5వ విద్యాధిపతి ${ctx.house5Info.lordName} (${n(savByHouse[5])} బిందువులు) మరియు ${ctx.lagnaRashiName} లగ్నం చదువుపై ఆసక్తిని పెంచుతున్నాయి.`,
            ta: `5-ம் கல்வி அதிபதி ${ctx.house5Info.lordName} (${n(savByHouse[5])} பரல்கள்) மற்றும் ${ctx.lagnaRashiName} லக்னம் கற்றலை எளிதாக்குகின்றன.`,
            en: `Led by 5th lord ${ctx.house5Info.lordName} (${savByHouse[5]} bindus), steady curiosity unlocks lasting academic confidence.`
          }, lang),
          1: "",
          2: "",
          3: ""
        }
      : isSenior
      ? {
          0: pick6({
            kn: `೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನಾಧಿಪತಿ ${ctx.house10Info.lordName} (${n(savByHouse[10])} ಬಿಂದು) ನಿವೃತ್ತಿಯ ನಂತರವೂ ನಿಮ್ಮ ಗೌರವಾನ್ವಿತ ಸಲಹೆ-ಮಾರ್ಗದರ್ಶಕ ಪಾತ್ರವನ್ನು ಜೀವಂತವಿಟ್ಟಿದೆ.`,
            mr: `दशमेश ${ctx.house10Info.lordName} (${n(savByHouse[10])} गुण) निवृत्तीनंतरही तुमची आदरणीय मार्गदर्शकाची भूमिका तेजस्वी ठेवत आहे.`,
            hi: `दशमेश ${ctx.house10Info.lordName} (${n(savByHouse[10])} बिंदू) आज भी आपकी सम्मानित परामर्श एवं मार्गदर्शन की भूमिका को जीवंत रखे हैं।`,
            te: `దశమాధిపతి ${ctx.house10Info.lordName} (${n(savByHouse[10])} బిందువులు) ఇప్పటికీ మీ గౌరవప్రదమైన మార్గదర్శక స్థానాన్ని నిలుపుతోంది.`,
            ta: `10-ம் அதிபதி ${ctx.house10Info.lordName} (${n(savByHouse[10])} பரல்கள்) இன்றும் உங்கள் மரியாதைக்குரிய ஆலோசகர் இடத்தைப் பேணுகிறது.`,
            en: `With ${savByHouse[10]} House 10 bindus guided by ${ctx.house10Info.lordName}, seasoned wisdom turns into respected mentorship.`
          }, lang),
          1: "",
          2: "",
          3: ""
        }
      : isGenZ
      ? {
          0: pick6({
            kn: `ನಿಮ್ಮ ${ctx.lagnaRashiName} ಲಗ್ನದ ೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[10])} ಬಿಂದುಗಳಿದ್ದು (${ctx.house10Info.lordName}) — ಇತರರ ವೇಗಕ್ಕೆ ಹೋಲಿಸದೆ ಸ್ವಂತ ಕೌಶಲ್ಯ ಪ್ರಕಟಿಸಿದ ಕ್ಷಣ ದೊಡ್ಡ ಹಾರಾಟ ಶುರುವಾಗುತ್ತದೆ.`,
            mr: `तुमच्या ${ctx.lagnaRashiName} लग्नाच्या दशम भावात ${n(savByHouse[10])} गुण आहेत (${ctx.house10Info.lordName}) — इतरांशी तुलना सोडून स्वतःचे मूळ कौशल्य समोर आणताच मोठी झेप मिळते.`,
            hi: `आपके ${ctx.lagnaRashiName} लग्न के दशम कर्म भाव में ${n(savByHouse[10])} बिंदू हैं (${ctx.house10Info.lordName}) — दूसरों से तुलना छोड़कर जब आप अपने मौलिक कौशल प्रस्तुत करते हैं, तभी असली प्रगति खुलती है।`,
            te: `మీ ${ctx.lagnaRashiName} లగ్నపు 10వ స్థానంలో ${n(savByHouse[10])} బిందువులు ఉన్నాయి (${ctx.house10Info.lordName}) — ఇతరులతో పోల్చుకోవడం ఆపి మీ అసలైన ప్రతిభను చూపినప్పుడే పెద్ద ఎత్తుకు ఎదగుతారు.`,
            ta: `உங்கள் ${ctx.lagnaRashiName} லக்னத்தின் 10-ம் இடத்தில் ${n(savByHouse[10])} பரல்கள் உள்ளன (${ctx.house10Info.lordName})—பிறர் வேகத்துடன் ஒப்பிடுவதை நிறுத்தி உங்கள் தனித்தன்மையை வெளிப்படுத்தும் நொடியில் உயர்வு தொடங்கும்.`,
            en: `Pairing deep skill depth around House ${ctx.house10Info.placedHouse} with House 11 gains (${savByHouse[11]} bindus) beats chasing noisy overnight trends.`
          }, lang),
          1: "",
          2: "",
          3: ""
        }
      : {
          0: pick6({
            kn: `ನಿಮ್ಮ ${ctx.lagnaRashiName} ಲಗ್ನಕ್ಕೆ ೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[10])} ಬಿಂದುಗಳಿದ್ದು, ದಶಮೇಶ ${ctx.house10Info.lordName} (${ctx.house10Info.placedRashi}, ${n(ctx.house10Info.placedHouse)}ನೇ ಭಾವ) ಸ್ವಂತ ನಾಯಕತ್ವದ ಮೂಲಕ ವೃತ್ತಿ ಗೌರವ ಹೆಚ್ಚಿಸುತ್ತಿದೆ.`,
            mr: `तुमच्या ${ctx.lagnaRashiName} लग्नासाठी दशम भावात ${n(savByHouse[10])} गुण असून कर्मेश ${ctx.house10Info.lordName} (${ctx.house10Info.placedRashi}, ${n(ctx.house10Info.placedHouse)}वे स्थान) स्वकर्तृत्वाने प्रतिष्ठा देत आहे.`,
            hi: `आपके ${ctx.lagnaRashiName} लग्न के दशम कर्म भाव में ${n(savByHouse[10])} बिंदू हैं और दशमेश ${ctx.house10Info.lordName} (${ctx.house10Info.placedRashi}, ${n(ctx.house10Info.placedHouse)}वां स्थान) स्वतंत्र नेतृत्व से प्रतिष्ठा बढ़ाते हैं।`,
            te: `మీ ${ctx.lagnaRashiName} లగ్నానికి 10వ కర్మ స్థానంలో ${n(savByHouse[10])} బిందువులు ఉండి, దశమాధిపతి ${ctx.house10Info.lordName} (${ctx.house10Info.placedRashi}, ${n(ctx.house10Info.placedHouse)}వ ఇల్లు) ఉన్నత గౌరవాన్ని అందిస్తోంది.`,
            ta: `உங்கள் ${ctx.lagnaRashiName} லக்னத்தின் 10-ம் இடத்தில் ${n(savByHouse[10])} பரல்கள் உள்ளன; கர்மாதிபதி ${ctx.house10Info.lordName} (${ctx.house10Info.placedRashi}, ${n(ctx.house10Info.placedHouse)}-ம் வீடு) சுய தலைமையால் உயர்வு தருகிறது.`,
            en: `With ${savByHouse[10]} bindus in House 10 for ${ctx.lagnaRashiName} Lagna, career lord ${ctx.house10Info.lordName} (${ctx.house10Info.placedRashi}, House ${ctx.house10Info.placedHouse}) rewards direct responsibility.`
          }, lang),
          1: pick6({
            kn: `ನಿಮ್ಮ ೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[10])} ಬಿಂದುಗಳಿದ್ದು, ದಶಮೇಶ ${ctx.house10Info.lordName} ${n(ctx.house10Info.placedHouse)}ನೇ ಭಾವದಿಂದ ದಾರಿ ತೋರುತ್ತಿದ್ದಾರೆ.`,
            mr: `दशम भावात ${n(savByHouse[10])} गुण असून कर्मेश ${ctx.house10Info.lordName} ${n(ctx.house10Info.placedHouse)}व्या स्थानातून प्रगती घडवत आहे.`,
            hi: `दशम कर्म भाव में ${n(savByHouse[10])} बिंदू हैं और दशमेश ${ctx.house10Info.lordName} ${n(ctx.house10Info.placedHouse)}वें स्थान से पदोन्नति का संकेत देते हैं।`,
            te: `10వ కర్మ స్థానంలో ${n(savByHouse[10])} బిందువులు ఉండి, దశమాధిపతి ${ctx.house10Info.lordName} ${n(ctx.house10Info.placedHouse)}వ స్థానం నుండి నడిపిస్తున్నారు.`,
            ta: `10-ம் தொழில் இடத்தில் ${n(savByHouse[10])} பரல்கள் உள்ளன; கர்மாதிபதி ${ctx.house10Info.lordName} ${n(ctx.house10Info.placedHouse)}-ம் வீட்டிலிருந்து இயக்குகிறார்.`,
            en: `With ${savByHouse[10]} bindus in House 10 and career lord ${ctx.house10Info.lordName} placed in House ${ctx.house10Info.placedHouse}, direct ownership unlocks authority.`
          }, lang),
          2: pick6({
            kn: `ವೃತ್ತಿ ಕ್ಷೇತ್ರದಲ್ಲಿ (${ctx.house10Info.placedRashi}) ಅನಗತ್ಯ ಮೌನ ಬಿಟ್ಟು ನಿಮ್ಮ ಕೊಡುಗೆಗೆ ಸ್ಪಷ್ಟ ಬೆಲೆ ಕೇಳುವುದು ಅವಶ್ಯಕ.`,
            mr: `कार्यक्षेत्रात (${ctx.house10Info.placedRashi}) संकोच सोडून आपल्या कामाचे योग्य मोल मांडणे गरजेचे आहे.`,
            hi: `कार्यक्षेत्र (${ctx.house10Info.placedRashi}) में अनावश्यक संकोच त्यागकर अपने योगदान का स्पष्ट मूल्य रखें।`,
            te: `వృత్తి రంగంలో (${ctx.house10Info.placedRashi}) మొహమాటం వదిలి మీ ప్రతిభకు తగిన గౌరవాన్ని అడగండి.`,
            ta: `தொழில் தளத்தில் (${ctx.house10Info.placedRashi}) தயக்கத்தை விட்டு உங்கள் உழைப்பின் மதிப்பை வெளிப்படுத்துங்கள்.`,
            en: `Inside House ${ctx.house10Info.placedHouse} (${ctx.house10Info.placedRashi}), trading quiet compliance for visible leadership lifts standing.`
          }, lang),
          3: pick6({
            kn: `೧೧ನೇ ಲಾಭ ಸ್ಥಾನದ ${n(savByHouse[11])} ಬಿಂದುಗಳು ನಿಮ್ಮ ವೃತ್ತಿ ಶ್ರಮಕ್ಕೆ ಸರಿಯಾದ ಪ್ರತಿಫಲವನ್ನು ತರುತ್ತವೆ.`,
            mr: `११व्या लाभ भावातील ${n(savByHouse[11])} गुण तुमच्या व्यावसायिक श्रमाचे योग्य फळ मिळवून देतात.`,
            hi: `एकादश लाभ भाव के ${n(savByHouse[11])} बिंदू आपकी मेहनत का समुचित प्रतिफल सुनिश्चित करते हैं।`,
            te: `11వ లాభ స్థానంలోని ${n(savByHouse[11])} బిందువులు మీ వృత్తి కష్టానికి తగిన ప్రతిఫలాన్నిస్తాయి.`,
            ta: `11-ம் லாப இடத்தின் ${n(savByHouse[11])} பரல்கள் உங்கள் தொழில் உழைப்புக்குரிய பலனைத் தருகின்றன.`,
            en: `House 11's ${savByHouse[11]} bindus ensure crisp expertise converts directly into steady rewards.`
          }, lang)
        };

    const minorP2 = pick6({
      kn: `${ctx.moonRashiName} ಚಂದ್ರ ಮತ್ತು ${ctx.nakshatraName} ತಾರೆಯ ಬಾಲ ಪ್ರತಿಭೆಗೆ ಕಥೆ, ಚಿತ್ರ ಹಾಗೂ ಪ್ರಯೋಗದ ಮೂಲಕ ಕಲಿಯುವ ವಾತಾವರಣ ಕಲ್ಪಿಸಿದರೆ ಆಸಕ್ತಿ ವೇಗವಾಗಿ ಅರಳುತ್ತದೆ.`,
      mr: `${ctx.moonRashiName} चंद्र व ${ctx.nakshatraName} नक्षत्राच्या या मुलासाठी गोष्टी, चित्रे व प्रयोगांतून शिकण्याची संधी दिल्यास बुद्धी झपाट्याने बहरते.`,
      hi: `${ctx.moonRashiName} चंद्र एवं ${ctx.nakshatraName} नक्षत्र के इस बालक को कथा और प्रयोगों से सिखाने पर प्रतिभा सहज निखरती है।`,
      te: `${ctx.moonRashiName} చంద్రుడు మరియు ${ctx.nakshatraName} నక్షత్రం కల ఈ చిన్నారికి కథలు, ప్రయోగాలతో నేర్పితే ప్రతిభ వేగంగా వికసిస్తుంది.`,
      ta: `${ctx.moonRashiName} சந்திரன் மற்றும் ${ctx.nakshatraName} நட்சத்திரக் குழந்தைக்குக் கதை மற்றும் செயல்முறை வழியே கற்க வைத்தால் திறமை விரைவில் மலரும்.`,
      en: `For this ${ctx.moonRashiName} Moon and ${ctx.nakshatraName} learner, hands-on curiosity replaces tense comparison with lasting confidence.`
    }, lang);

    const adultP2 = pick6(
      ed === 0
        ? {
            kn: `${ctx.lagnaRashiName}–${ctx.nakshatraName} ಚಾರ್ಟಿನ ದಶಮೇಶ ${ctx.house10Info.lordName} (${n(savByHouse[10])} ಬಿಂದು) ತೋರುವಂತೆ, ತೆರೆಯ ಹಿಂದೆ ದುಡಿಯುವುದಕ್ಕಿಂತ ಸ್ಪಷ್ಟ ಅಧಿಕಾರ-ಹೊಣೆ ವಹಿಸುವುದು ಪ್ರಗತಿ ತರುತ್ತದೆ.`,
            mr: `${ctx.lagnaRashiName}–${ctx.nakshatraName} पत्रिकेतील कर्मेश ${ctx.house10Info.lordName} (${n(savByHouse[10])} गुण) दर्शवतो की पडद्यामागे राबण्यापेक्षा थेट नेतृत्व स्वीकारणे प्रगती देते.`,
            hi: `${ctx.lagnaRashiName}–${ctx.nakshatraName} पत्रिका के दशमेश ${ctx.house10Info.lordName} (${n(savByHouse[10])} बिंदू) दर्शाते हैं कि परदे के पीछे श्रम से आगे बढ़कर नेतृत्व संभालना उन्नति लाता है।`,
            te: `${ctx.lagnaRashiName}–${ctx.nakshatraName} జాతకపు దశమాధిపతి ${ctx.house10Info.lordName} (${n(savByHouse[10])} బిందువులు) చూపినట్లు, వెనుక కష్టపడటం కంటే ప్రత్యక్ష నాయకత్వమే ఉన్నతినిస్తుంది.`,
            ta: `${ctx.lagnaRashiName}–${ctx.nakshatraName} ஜாதகத்தின் கர்மாதிபதி ${ctx.house10Info.lordName} (${n(savByHouse[10])} பரல்கள்) காட்டுவது போல், மறைந்த உழைப்பை விட நேரடித் தலைமை உயர்வு தரும்.`,
            en: `Across ${ctx.lagnaRashiName} and ${ctx.nakshatraName}, 10th lord ${ctx.house10Info.lordName} (${savByHouse[10]} bindus) favors claiming visible project ownership over quiet support roles.`
          }
        : ed === 1
        ? {
            kn: `ಮೌನವಾಗಿ ಬೇರೆಯವರ ಜವಾಬ್ದಾರಿ ಹೊರುವ ಬದಲು, ನಿಮ್ಮ '${ctx.house10Info.lordName}' ನಿರ್ಧಾರಕ ಸಾಮರ್ಥ್ಯವನ್ನು ಸ್ಪಷ್ಟ ಫಲಿತಾಂಶಗಳ ಮೂಲಕ ಮುಂದಿಡಿ.`,
            mr: `गप्प राहून अतिरिक्त भार उचलण्याऐवजी तुमच्या '${ctx.house10Info.lordName}' ची क्षमता मोजता येणाऱ्या यशामधून सिद्ध करा.`,
            hi: `मौन रहकर अतिरिक्त कार्य समेटने के बजाय अपने '${ctx.house10Info.lordName}' की क्षमता को स्पष्ट उपलब्धियों में दिखाएं।`,
            te: `మౌనంగా ఎక్కువ పని మోయడం కంటే మీ '${ctx.house10Info.lordName}' సామర్థ్యాన్ని స్పష్టమైన ఫలితాలతో చూపండి.`,
            ta: `மௌனமாகப் பிறர் பணியைச் சுமக்காமல் உங்கள் '${ctx.house10Info.lordName}' திறமையைத் தெளிவான முடிவுகளால் காட்டுங்கள்.`,
            en: `Visibility rule: replace invisible firefighting with two clear weekly outcomes tied to ${ctx.house10Info.lordName}.`
          }
        : ed === 2
        ? {
            kn: `ನಿಮ್ಮ ೧೦ನೇ ಸ್ಥಾನ (${n(savByHouse[10])} ಬಿಂದು) ಹಾಗೂ ೧೧ನೇ ಲಾಭ (${n(savByHouse[11])} ಬಿಂದು) ನಡುವಿನ ಸಮನ್ವಯವು ಕಡಿಮೆ ದಣಿವಿನಲ್ಲಿ ಹೆಚ್ಚು ಗೌರವ ಕೊಡುತ್ತದೆ.`,
            mr: `दशम (${n(savByHouse[10])} गुण) आणि लाभ (${n(savByHouse[11])} गुण) यांचा ताळमेळ कमी थकव्यात मोठे यश मिळवून देतो.`,
            hi: `दशम (${n(savByHouse[10])} बिंदू) तथा लाभ (${n(savByHouse[11])} बिंदू) का संतुलन कम थकान में अधिक सम्मान दिलाता है।`,
            te: `10వ స్థానం (${n(savByHouse[10])} బిందువులు) మరియు 11వ లాభం (${n(savByHouse[11])} బిందువులు) కలిస్తే తక్కువ శ్రమతో పెద్ద గౌరవం దక్కుతుంది.`,
            ta: `10-ம் இடம் (${n(savByHouse[10])} பரல்கள்) மற்றும் 11-ம் லாபம் (${n(savByHouse[11])} பரல்கள்) இணைவு குறைந்த களைப்பில் உயர்வு தரும்.`,
            en: `Linking House 10 effort (${savByHouse[10]}) straight toward House 11 yield (${savByHouse[11]}) stops undervalued busywork fast.`
          }
        : {
            kn: `ಹಡಗಿನ ನಾಯಕ ಎಂಜಿನ್ ಕೋಣೆಯಲ್ಲೇ ಉಳಿಯದೆ ${ctx.house10Info.lordName} ಚುಕ್ಕಾಣಿ ಹಿಡಿದಾಗಲೇ ಸರಿಯಾದ ಬಂದರು ಸಿಗುತ್ತದೆ.`,
            mr: `कप्तानाने फक्त इंजिन सांभाळत न बसता ${ctx.house10Info.lordName} सुकाणू हातात घेतल्यावरच जहाज योग्य बंदरावर पोहोचते.`,
            hi: `कप्तान जब केवल भार उठाने के बजाय ${ctx.house10Info.lordName} पतवार संभालता है, तभी यात्रा को सही दिशा मिलती है।`,
            te: `నాయకుడు పనుల్లో మునిగిపోకుండా ${ctx.house10Info.lordName} చుక్కాని పట్టినప్పుడే సరైన తీరం చేరతాడు.`,
            ta: `தலைவர் சாதாரணப் பணியில் மூழ்காமல் ${ctx.house10Info.lordName} சுக்கானைப் பிடிக்கும்போதே கப்பல் கரையை அடையும்.`,
            en: `Stepping out of engine maintenance to steer ${ctx.house10Info.lordName}'s helm converts quiet competence into real executive trust.`
          },
      lang
    );

    const refl12 = isChildOrInfant || isMinor
      ? pick6({
          kn: `ಇಂದಿನ ಪ್ರತಿಜ್ಞೆ: ಮಗುವಿನ ಪ್ರತಿ ಸಣ್ಣ ಕುತೂಹಲಕ್ಕೂ ತಾಳ್ಮೆಯಿಂದ ಉತ್ತರಿಸಿ ಕಲಿಕೆಯ ಪ್ರೀತಿ ಬೆಳೆಸಿ.`,
          mr: `पालकांची नोंद: मुलांच्या प्रत्येक छोट्या प्रश्नाला शांतपणे उत्तर देऊन शिकण्याची गोडी वाढवा.`,
          hi: `सच्चा संबल: बच्चे की हर छोटी जिज्ञासा को धैर्य से सुनकर सीखने के प्रति उत्साह जगाएं।`,
          te: `ఆచరణ: చిన్నారి అడిగే ప్రతి చిన్న ప్రశ్నకు ఓపికగా సమాధానం చెప్పి ఆసక్తి పెంచండి.`,
          ta: `பெற்றோர் குறிப்பு: குழந்தையின் ஒவ்வொரு சிறு கேள்விக்கும் பொறுமையுடன் பதில் சொல்லி ஆர்வத்தை வளர்க்கவும்.`,
          en: `Parent Anchor: Celebrate sincere curiosity enthusiastically—never score joyful exploration on speed alone.`
        }, lang)
      : pick6({
          kn: `ವೃತ್ತಿ ಗಮನ: ಈ ವಾರ ನಿಮ್ಮ ಶ್ರಮಕ್ಕೆ ತಕ್ಕ ಮನ್ನಣೆ ಕೇಳುವ ಒಂದು ಸ್ಪಷ್ಟ ಪ್ರಸ್ತಾಪವನ್ನು ಮಂಡಿಸಿ.`,
          mr: `व्यावसायिक नोंद: या आठवड्यात तुमच्या कामाच्या योग्य मूल्याची एक स्पष्ट मागणी आत्मविश्वासाने मांडा.`,
          hi: `कार्य चिंतन: इस सप्ताह अपने योगदान के अनुरूप एक स्पष्ट एवं सम्मानजनक प्रस्ताव आत्मविश्वास से रखें।`,
          te: `గమనిక: ఈ వారంలో మీ కష్టానికి తగిన గుర్తింపు అడిగే స్పష్టమైన అడుగు వేయండి.`,
          ta: `தொழில் குறிப்பு: இந்த வாரம் உங்கள் உழைப்பிற்குரிய அங்கீகாரத்தைத் தெளிவாக முன்வையுங்கள்.`,
          en: `Leverage Prompt: Name one thankless weekly chore you can streamline so true craft gets proper spotlight.`
        }, lang);

    return {
      p1Focus: p1Variants[ed] || p1Variants[0],
      p2Body: isMinor || isChildOrInfant ? minorP2 : adultP2,
      p3Body: "",
      reflectionNote: ed === 0 ? "" : refl12
    };
  }

  if (chNum === 13) {
    // Finance (Adult/Senior) OR Family Security & Habits (Child/Minor)
    if (isChildOrInfant || isMinor) {
      const p1Minor = pick6({
        kn: `${ctx.lagnaRashiName} ಕುಟುಂಬದ ೨ನೇ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[2])} ಬಿಂದುಗಳು ಇರುವುದರಿಂದ ಈ ಮಗುವಿನ ಬೆಳವಣಿಗೆಯ ಜೊತೆಗೇ ಮನೆಯ ಆರ್ಥಿಕ ನೆಮ್ಮದಿಯೂ ವೃದ್ಧಿಸುತ್ತದೆ.`,
        mr: `${ctx.lagnaRashiName} कुटुंबाच्या द्वितीय भावात ${n(savByHouse[2])} गुण असल्याने मुलाच्या वाढीसोबत घराचे सौख्यही वाढते.`,
        hi: `${ctx.lagnaRashiName} जन्म कुंडली के द्वितीय भाव में ${n(savByHouse[2])} बिंदू होने से इस बालक के साथ घर की सुख-समृद्धि बढ़ती है।`,
        te: `${ctx.lagnaRashiName} లగ్నపు 2వ స్థానంలో ${n(savByHouse[2])} బిందువులు ఉండటంతో చిన్నారి ఎదుగుదలతో పాటు ఇంటి శుభత్వం పెరుగుతుంది.`,
        ta: `${ctx.lagnaRashiName} ஜாதகத்தின் 2-ம் இடத்தில் ${n(savByHouse[2])} பரல்கள் உள்ளதால் குழந்தையின் வளர்ச்சியோடு குடும்ப வளமும் கூடுகிறது.`,
        en: `Anchoring ${savByHouse[2]} bindus in House 2 (${ctx.house2Info.lordName}), quiet family steadiness grows naturally alongside this young chart.`
      }, lang);

      const p2Minor = pick6({
        kn: `${ctx.moonRashiName} ಚಂದ್ರನ ಚಿಕ್ಕ ವಯಸ್ಸಿನಲ್ಲೇ ಹಂಚಿಕೊಳ್ಳುವಿಕೆ, ವಸ್ತುಗಳ ಜೋಡಣೆ ಹಾಗೂ ತೃಪ್ತಿ ಭಾವನೆ ಕಲಿಸಿದರೆ ಜೀವನಪೂರ್ತಿ ಶುಭ ಸಂಸ್ಕಾರ ನೆಲೆಗೊಳ್ಳುತ್ತದೆ.`,
        mr: `${ctx.moonRashiName} चंद्राच्या लहानपणापासूनच वाटून घेणे, वस्तू नीट ठेवणे हे संस्कार आयुष्यभर समृद्धी टिकवतात.`,
        hi: `${ctx.moonRashiName} चंद्र वाले बालक को बचपन से ही सहेजना और संतोष सिखाने पर जीवनभर स्थायी समृद्धि रहती है।`,
        te: `${ctx.moonRashiName} రాశి చిన్ననాటి నుంచే పంచుకోవడం, వస్తువులు సర్దడం నేర్పితే జీవితాంతం శుభ సంస్కారం నిలుస్తుంది.`,
        ta: `${ctx.moonRashiName} சந்திர குழந்தைக்குச் சிறுவயதிலிருந்தே பகிர்ந்தளித்தலை வளர்ப்பது வாழ்நாள் முழுவதும் நன்மை தரும்.`,
        en: `Playful habits around shared books and gratitude nurture natural household harmony for this ${ctx.moonRashiName} child.`
      }, lang);

      return {
        p1Focus: p1Minor,
        p2Body: p2Minor,
        p3Body: "",
        reflectionNote: ed === 0 ? "" : pick6({
          kn: `ಮನೆಯ ೧೧ನೇ ಭಾಗ್ಯ ಬಿಂದುಗಳು (${n(savByHouse[11])}) ಈ ಮಗುವಿನ ಹೆಸರಿನಲ್ಲಿ ಶಾಂತ ವಿದ್ಯಾಭಿವೃದ್ಧಿಯನ್ನು ಕಾಯುತ್ತಿವೆ.`,
          mr: `११व्या स्थानाचे ${n(savByHouse[11])} गुण या मुलाच्या नावाने शांत व सुरक्षित वाढ दर्शवतात.`,
          hi: `एकादश भाव के ${n(savByHouse[11])} बिंदू इस बालक के सुरक्षित भविष्य की पुष्टि करते हैं।`,
          te: `11వ స్థానంలోని ${n(savByHouse[11])} బిందువులు చిన్నారి శుభ భవిష్యత్తుకు అండగా నిలుస్తున్నాయి.`,
          ta: `11-ம் இடத்தின் ${n(savByHouse[11])} பரல்கள் இக்குழந்தையின் பாதுகாப்பான வளர்ச்சிக்குத் துணை நிற்கின்றன.`,
          en: `House 11's ${savByHouse[11]} bindus affirm steady educational provisioning across the household.`
        }, lang)
      };
    }

    const p1Fin = isGenZ
      ? pick6({
          kn: `ನಿಮ್ಮ ${ctx.lagnaRashiName} ಜಾತಕದ ೨ನೇ ಧನ (${n(savByHouse[2])} ಬಿಂದು, ${ctx.house2Info.lordName}) ಹಾಗೂ ೧೧ನೇ ಲಾಭ (${n(savByHouse[11])} ಬಿಂದು, ${ctx.house11Info.lordName}) ಪ್ರಕಾರ, ಸ್ನೇಹಿತರ ಒತ್ತಡ ಅಥವಾ ಆನ್ಲೈನ್ ಆತುರದ ಖರ್ಚು ತಡೆದು ಮೊದಲ ದಿನವೇ ಉಳಿತಾಯ ಬೇರ್ಪಡಿಸುವುದು ದೊಡ್ಡ ಬಲ ತರುತ್ತದೆ.`,
          mr: `तुमच्या ${ctx.lagnaRashiName} कुंडलीतील धन (${n(savByHouse[2])} गुण, ${ctx.house2Info.lordName}) व लाभ (${n(savByHouse[11])} गुण, ${ctx.house11Info.lordName}) नुसार, दिखाऊ खर्च आणि ऑनलाइन घाई टाळून पगाराच्या पहिल्याच दिवशी बचत वेगळी काढणे मोठी ताकद देते.`,
          hi: `आपकी ${ctx.lagnaRashiName} पत्रिका के द्वितीय धन (${n(savByHouse[2])} बिंदू, ${ctx.house2Info.lordName}) और लाभ (${n(savByHouse[11])} बिंदू, ${ctx.house11Info.lordName}) अनुसार, ऑनलाइन आवेश व दिखावे का व्यय रोककर प्रथम दिन ही बचत अलग रखना आर्थिक स्वतंत्रता दिलाता है।`,
          te: `మీ ${ctx.lagnaRashiName} కుండలిలోని 2వ ధన (${n(savByHouse[2])} బిందువులు, ${ctx.house2Info.lordName}) మరియు 11వ లాభం (${n(savByHouse[11])} బిందువులు, ${ctx.house11Info.lordName}) ప్రకారం, అనవసర ఆన్‌లైన్ ఖర్చులు తగ్గించి మొదటి రోజే పొదుపు తీసిపెట్టడం నిజమైన స్వేచ్ఛను ఇస్తుంది.`,
          ta: `உங்கள் ${ctx.lagnaRashiName} ஜாதகத்தின் 2-ம் தன (${n(savByHouse[2])} பரல்கள்) மற்றும் 11-ம் லாபம் (${n(savByHouse[11])} பரல்கள்) படி, நண்பர்கள் வற்புறுத்தல் அல்லது இணையச் செலவுகளைக் குறைத்து முதல் நாளே சேமிப்பைப் பிரிப்பதே சுதந்திரம் தரும்.`,
          en: `Pairing ${savByHouse[2]} House 2 bindus (${ctx.house2Info.lordName}) with ${savByHouse[11]} Gains bindus (${ctx.house11Info.lordName}) inside your ${ctx.lagnaRashiName} chart shows automating first-day savings beats keeping up with group weekend spending.`
        }, lang)
      : pick6({
      kn: `ನಿಮ್ಮ ${ctx.lagnaRashiName} ಲಗ್ನದ ೨ನೇ ಧನ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[2])} ಬಿಂದುಗಳು (${ctx.house2Info.lordName}) ಮತ್ತು ೧೧ನೇ ಲಾಭ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[11])} ಬಿಂದುಗಳು (${ctx.house11Info.lordName}) ಇರುವುದರಿಂದ ಉಳಿತಾಯದ ಕ್ರಮವೇ ನಿಮ್ಮ ನಿಜವಾದ ಶಕ್ತಿ.`,
      mr: `${ctx.lagnaRashiName} लग्नाच्या धन स्थानात ${n(savByHouse[2])} गुण (${ctx.house2Info.lordName}) व लाभ भावात ${n(savByHouse[11])} गुण (${ctx.house11Info.lordName}) असल्याने बचतीची शिस्त खरी ताकद ठरते.`,
      hi: `${ctx.lagnaRashiName} लग्न के धन भाव में ${n(savByHouse[2])} बिंदू (${ctx.house2Info.lordName}) और लाभ में ${n(savByHouse[11])} बिंदू (${ctx.house11Info.lordName}) होने से बचत-प्रणाली ही वास्तविक शक्ति बनती है।`,
      te: `${ctx.lagnaRashiName} లగ్నపు 2వ ధనంలో ${n(savByHouse[2])} బిందువులు (${ctx.house2Info.lordName}) మరియు 11వ లాభంలో ${n(savByHouse[11])} బిందువులు (${ctx.house11Info.lordName}) ఉండటంతో పొదుపే ప్రధాన బలం.`,
      ta: `${ctx.lagnaRashiName} லக்னத்தின் 2-ம் தன இடத்தில் ${n(savByHouse[2])} பரல்கள் (${ctx.house2Info.lordName}) மற்றும் 11-ம் லாபத்தில் ${n(savByHouse[11])} பரல்கள் (${ctx.house11Info.lordName}) சேமிப்பு ஒழுங்கைப் பலமாக்குகின்றன.`,
      en: `Pairing ${savByHouse[2]} bindus in House 2 (${ctx.house2Info.lordName}) with ${savByHouse[11]} Gains bindus (${ctx.house11Info.lordName}) inside ${ctx.lagnaRashiName} Lagna makes structured saving outperform flashy income.`
    }, lang);

    const p2Map13: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `${ctx.lagnaRashiName} ಲಗ್ನದ ೧೨ನೇ ವ್ಯಯಾಧಿಪತಿ ${ext.house12Info.lordName} (${n(ext.house12Info.placedHouse)}ನೇ ಭಾವ) ಎಚ್ಚರಿಸುವಂತೆ, ಭಾವನಾತ್ಮಕ ದಾಕ್ಷಿಣ್ಯಕ್ಕೆ ತಕ್ಷಣ ಹಣ ಕೊಡುವ ಅಭ್ಯಾಸಕ್ಕೆ ಮಿತಿ ಹಾಕಿ.`,
        mr: `${ctx.lagnaRashiName} लग्नाचा व्ययेश ${ext.house12Info.lordName} (${n(ext.house12Info.placedHouse)}वे स्थान) सावध करतो की संकोचापोटी पैसा देण्याची सवय आता थांबवावी.`,
        hi: `${ctx.lagnaRashiName} लग्न के द्वादशेश ${ext.house12Info.lordName} (${n(ext.house12Info.placedHouse)}वां स्थान) सतर्क करते हैं कि भावुकता में तत्काल धन देने की आदत रोकें।`,
        te: `${ctx.lagnaRashiName} లగ్నపు వ్యయాధిపతి ${ext.house12Info.lordName} (${n(ext.house12Info.placedHouse)}వ ఇల్లు) మొహమాటపు ఖర్చులను తక్షణమే ఆపమని సూచిస్తోంది.`,
        ta: `${ctx.lagnaRashiName} லக்ன விரயாதிபதி ${ext.house12Info.lordName} (${n(ext.house12Info.placedHouse)}-ம் வீடு) தயக்கத்தால் பணம் கொடுக்கும் பழக்கத்தை நிறுத்தச் சொல்கிறது.`,
        en: `For ${ctx.lagnaRashiName} Lagna, 12th lord ${ext.house12Info.lordName} (House ${ext.house12Info.placedHouse}) shows guilt-driven bailouts and impulse generosity drain faster than markets.`
      },
      1: {
        kn: `ತಿಂಗಳ ಮೊದಲ ದಿನವೇ ಆದಾಯದ ಭಾಗವನ್ನು ಪ್ರತ್ಯೇಕ ಸುರಕ್ಷಿತ ಖಾತೆಗೆ ವರ್ಗಾಯಿಸಿ, ಉಳಿದ ಮೊತ್ತದಲ್ಲಿ ಖರ್ಚು ಯೋಜಿಸಿದರೆ ${ctx.yogiPlanetName} ಬಲ ದ್ವಿಗುಣವಾಗುತ್ತದೆ.`,
        mr: `महिन्याच्या पहिल्याच दिवशी ठराविक रक्कम वेगळ्या सुरक्षित खात्यात वळवल्यास ${ctx.yogiPlanetName} ची अनुकूलता वेगाने वाढते.`,
        hi: `माह के प्रथम दिन ही निश्चित बचत अलग सुरक्षित खाते में रखने से ${ctx.yogiPlanetName} की समृद्धि तेज़ी से बढ़ती है।`,
        te: `నెల మొదటి రోజునే పొదుపు మొత్తాన్ని వేరు ఖాతాలో పెడితే ${ctx.yogiPlanetName} అనుగ్రహం రెట్టింపు అవుతుంది.`,
        ta: `மாதத்தின் முதல் நாளே சேமிப்பைத் தனிக் கணக்கில் மாற்றினால் ${ctx.yogiPlanetName} அருளால் வளம் பெருகும்.`,
        en: `Paying future reserves on day one aligns cash habits cleanly with Yogi ${ctx.yogiPlanetName} rather than sorting leftovers.`
      },
      2: {
        kn: `ಆತುರದ 'ತಕ್ಷಣ ದ್ವಿಗುಣ' ಆಸೆಗಿಂತ, ಭೂಮಿ-ಬಂಗಾರ-ಶಾಂತ ಬಡ್ಡಿಯಂತಹ ನಿಧಾನ ಹಾಗೂ ಸುರಕ್ಷಿತ ಹೂಡಿಕೆಗಳೇ ನಿಮ್ಮ ${ctx.lagnaRashiName} ಲಗ್ನಕ್ಕೆ ಒಗ್ಗುತ್ತವೆ.`,
        mr: `झटपट परताव्याच्या मोहापेक्षा जमीन, सोने किंवा शांत स्थिर गुंतवणूक तुमच्या ${ctx.lagnaRashiName} लग्नाला जास्त फलदायी ठरते.`,
        hi: `तेज़ी से दोगुना होने के प्रलोभन के बजाय भूमि, स्वर्ण और सुरक्षित दीर्घकालिक निवेश आपकी ${ctx.lagnaRashiName} पत्रिका को सूट करते हैं।`,
        te: `తొందరపాటు ఆశల కంటే స్థిరాస్తి, బంగారం మరియు సురక్షిత దీర్ఘకాలిక పొదుపు మీ ${ctx.lagnaRashiName} లగ్నానికి ఎంతో మేలు చేస్తాయి.`,
        ta: `விரைவு லாப ஆசையை விட நிலம், தங்கம் மற்றும் பாதுகாப்பான நீண்டகாலச் சேமிப்பே உங்கள் ${ctx.lagnaRashiName} லக்னத்திற்குச் சிறந்தது.`,
        en: `Compare high-noise speculative tips against steady tangible stores—your chart multiplies slow certainty dramatically.`
      },
      3: {
        kn: `ತುಂಬಿದ ಕೊಡದಲ್ಲಿ ಸಣ್ಣ ತೂತಿದ್ದರೆ ರಾತ್ರಿಯೊಳಗೆ ಅರ್ಧ ನೀರು ಖಾಲಿಯಾದಂತೆ, ಚಿಕ್ಕ ಪುನರಾವರ್ತಿತ ಖರ್ಚುಗಳನ್ನು ಮುಚ್ಚಿದರೇ ಸಂಪತ್ತು ನಿಲ್ಲುತ್ತದೆ.`,
        mr: `भरलेल्या माठात छोटे छिद्र असल्यास पाणी गळत राहते; तसेच छोटे अनावश्यक खर्च थांबवल्यासच खरी संपत्ती टिकते.`,
        hi: `घड़े में सूक्ष्म छिद्र रहने पर जैसे जल घटता रहता है, वैसे ही छोटे-छोटे अनावश्यक व्यय रोकने से धन सहज टिकने लगता है।`,
        te: `కుండకు చిన్న రంధ్రం ఉన్నా నీరు కారిపోయినట్లే, చిన్న చిన్న అనవసర ఖర్చులను అరికడితేనే సంపద నిలుస్తుంది.`,
        ta: `குடத்தில் சிறிய துளை இருந்தால் நீர் ஒழுகும்; சிறிய தேவையற்ற செலவுகளை அடைத்தாலே செல்வம் நிலைக்கும்.`,
        en: `Tiny pinholes empty large clay jars faster than one big crack—plugging recurring leaks keeps reserves surprisingly full.`
      }
    };

    return {
      p1Focus: p1Fin,
      p2Body: pick6(p2Map13[ed], lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `ಲೆಕ್ಕ ಪರೀಕ್ಷೆ: ಕಳೆದ ೩೦ ದಿನಗಳಲ್ಲಿ ಯಾರದ್ದೋ ಮನವೊಲಿಸಲು ಮಾಡಿದ ಒಂದು ಅನಗತ್ಯ ಖರ್ಚನ್ನು ಗುರುತು ಹಾಕಿ.`,
        mr: `हिशोब तपासा: मागील ३० दिवसांत केवळ कोणाचा मान राखण्यासाठी केलेला एक अनावश्यक खर्च ओळखा.`,
        hi: `आय-व्यय परख: पिछले ३० दिनों में केवल संकोचवश किए गए एक अनावश्यक खर्च को आज पहचानें।`,
        te: `ఆర్థిక గుర్తు: గత 30 రోజుల్లో మొహమాటంతో చేసిన ఒక అనవసర ఖర్చును గుర్తించండి.`,
        ta: `கணக்குப் பார்வை: கடந்த 30 நாட்களில் தயக்கத்தால் செய்த ஒரு தேவையற்ற செலவை அடையாளம் காணுங்கள்.`,
        en: `Wallet Check: Spot one quiet monthly drain kept purely out of habit rather than genuine value.`
      }, lang)
    };
  }

  if (chNum === 14) {
    // Relationships & Home Sanctuary (STRICT minor-safety + maritalContext-awareness!)
    if (isChildOrInfant || isMinor) {
      return {
        p1Focus: pick6({
          kn: `೪ನೇ ಗೃಹ ಸ್ಥಾನದ ${n(savByHouse[4])} ಬಿಂದುಗಳು ಹಾಗೂ ${ctx.moonRashiName} ಚಂದ್ರನ ಮೃದು ಮನಸ್ಸು ಮನೆಯೊಳಗಿನ ಪ್ರೀತಿ-ನಗುವಿನಿಂದಲೇ ಬಲಗೊಳ್ಳುತ್ತವೆ.`,
          mr: `चतुर्थ भावाचे ${n(savByHouse[4])} गुण व ${ctx.moonRashiName} चंद्राचे संवेदनशील मन घरातील प्रेमळ संवादातूनच बहरते.`,
          hi: `चतुर्थ भाव के ${n(savByHouse[4])} बिंदू और ${ctx.moonRashiName} चंद्र का कोमल मन घर के स्नेहपूर्ण संवाद से संबल पाता है।`,
          te: `4వ స్థానంలోని ${n(savByHouse[4])} బిందువులు మరియు ${ctx.moonRashiName} చంద్రుని సున్నిత మనసు ఇంట్లోని ప్రేమపూరిత మాటలతో బలపడతాయి.`,
          ta: `4-ம் இடத்தின் ${n(savByHouse[4])} பரல்களும் ${ctx.moonRashiName} சந்திர மனமும் வீட்டின் அன்பான உரையாடலால் வலுப்பெறுகின்றன.`,
          en: `Backed by ${savByHouse[4]} bindus in House 4, affectionate family warmth nurtures this sensitive ${ctx.moonRashiName} Moon safely.`
        }, lang),
        p2Body: pick6({
          kn: `${ctx.nakshatraName} ತಾರೆಯ ಪೋಷಕರು ತಾಳ್ಮೆಯಿಂದ ಮಗುವಿನ ಮಾತು ಕೇಳಿದಾಗ, ಹೊರಜಗತ್ತಿನ ಸ್ನೇಹದಲ್ಲಿಯೂ ನಂಬಿಕೆ ಮತ್ತು ಧೈರ್ಯ ಬೆಳೆಯುತ್ತದೆ.`,
          mr: `${ctx.nakshatraName} नक्षत्राच्या बाळाचे बोलणे शांतपणे ऐकून घेतल्यास बाहेरील मैत्रीतही आत्मविश्वास निर्माण होतो.`,
          hi: `${ctx.nakshatraName} नक्षत्र के बच्चे की बात धैर्य से सुनने पर मित्रता और विद्यालय में भी सहज आत्मविश्वास बढ़ता है।`,
          te: `${ctx.nakshatraName} నక్షత్ర చిన్నారి మాట ఓపికగా వినడం వల్ల స్నేహితులతోనూ నమ్మకం, ధైర్యం అలవడుతాయి.`,
          ta: `${ctx.nakshatraName} நட்சத்திரக் குழந்தையின் கருத்தைக் கேட்கும்போது நண்பர்களிடமும் இயல்பான நம்பிக்கை வளரும்.`,
          en: `When elders listen warmly around this ${ctx.nakshatraName} child, calm trust flows smoothly into school friendships.`
        }, lang),
        p3Body: "",
        reflectionNote: ed === 0 ? "" : pick6({
          kn: `ಮನೆಯ ೧೫ ನಿಮಿಷಗಳ ಒಟ್ಟಿಗೆ ಊಟ-ಮಾತುಕತೆ ಈ ಮಗುವಿನ ಭಾವನಾತ್ಮಕ ರಕ್ಷಾ ಕವಚವಾಗಿದೆ.`,
          mr: `घरातील एकत्र जेवण आणि १५ मिनिटांचा गप्पांचा वेळ या मुलाचे खरे भावनिक कवच आहे.`,
          hi: `परिवार के साथ मिलकर बिताए १५ मिनट के सहज संवाद इस बच्चे के मन का सबसे सुंदर कवच हैं।`,
          te: `కుటుంబంతో కలిసి సరదాగా గడిపే 15 నిమిషాలు ఈ చిన్నారి హృదయానికి అతిపెద్ద భరోసా.`,
          ta: `குடும்பத்துடன் சேர்ந்து சிரித்துப் பேசும் 15 நிமிடங்களே குழந்தையின் உள்ளத்திற்குப் பாதுகாப்பான கவசம்.`,
          en: `Screen-free shared table talk remains this child's strongest emotional anchor.`
        }, lang)
      };
    }

    // Adult relationship nuance respecting married vs unmarried vs unspecified (always keeps 'ಸಂಗಾತಿ' cleanly in Kannada!)
    const bondFocus = isGenZ && arch.maritalContext === "unmarried"
      ? pick6({
          kn: `ಸಪ್ತಮೇಶ ${ctx.house7Info.lordName} (${n(savByHouse[7])} ಬಿಂದು) ಹಾಗೂ ನಿಮ್ಮ ${ctx.moonRashiName} ಚಂದ್ರನ ಪ್ರಕಾರ, ತೋರಿಕೆಯ ಗೊಂದಲದ ಸಂಬಂಧಗಳಿಗಿಂತ ನೇರ ಮಾತು ಮತ್ತು ಪರಸ್ಪರ ಗೌರವವಿರುವ ಆತ್ಮೀಯ ಬಾಂಧವ್ಯವನ್ನು ಆಯ್ದುಕೊಳ್ಳುವ ಕಾಲವಿದು.`,
          mr: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} गुण) आणि ${ctx.moonRashiName} चंद्रानुसार, गोंधळात टाकणाऱ्या वरवरच्या संपर्कांपेक्षा स्पष्ट संवाद व परस्पर आदर देणारे नाते निवडणे सर्वात हिताचे आहे.`,
          hi: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} बिंदू) और ${ctx.moonRashiName} चंद्र के अनुसार, अधूरे संकेतों या दिखावे के बजाय स्पष्ट संवाद और परस्पर सम्मान वाले घनिष्ठ संबंधों को चुनने का यह श्रेष्ठ चरण है।`,
          te: `సప్తమాధిపతి ${ctx.house7Info.lordName} (${n(savByHouse[7])} బిందువులు) మరియు ${ctx.moonRashiName} చంద్రుని ప్రకారం, అస్పష్ట సంకేతాలను వదిలి స్పష్టమైన గౌరవం, నిజాయితీ ఉన్న ఆప్త బంధాలను ఎంచుకోవాల్సిన సమయం ఇది.`,
          ta: `சப்தமாதிபதி ${ctx.house7Info.lordName} (${n(savByHouse[7])} பரல்கள்) மற்றும் ${ctx.moonRashiName} சந்திரன்படி, குழப்பமான அரைகுறை சமிக்ஞைகளை விட்டுத் தெளிவான பேச்சும் மரியாதையும் தரும் உறவைத் தேர்ந்தெடுக்கும் கட்டம் இது.`,
          en: `Guided by 7th lord ${ctx.house7Info.lordName} (${savByHouse[7]} bindus) and your ${ctx.moonRashiName} Moon, stop over-decoding mixed signals or hot-cold texts—choose friendships and bonds rooted in calm honesty.`
        }, lang)
      : arch.maritalContext === "unmarried"
      ? pick6({
          kn: `೭ನೇ ಸಪ್ತಮ ಸ್ಥಾನಾಧಿಪತಿ ${ctx.house7Info.lordName} (${n(savByHouse[7])} ಬಿಂದು) ಹಾಗೂ ಚಂದ್ರ ರಾಶಿ ${ctx.moonRashiName} ಪ್ರಕಾರ, ಆತುರದ ಒಪ್ಪಂದಕ್ಕಿಂತ ಮನಃಶಾಂತಿ ಕೊಡುವ ಯೋಗ್ಯ ಜೀವನ ಸಂಗಾತಿಯ ಆಯ್ಕೆಗೆ ಕಾಲ ಈಗ ಹದವಾಗುತ್ತಿದೆ.`,
          mr: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} गुण) व ${ctx.moonRashiName} चंद्रानुसार, घाईपेक्षा मनःशांती व समजूतदारपणा देणारा योग्य जोडीदार निवडण्याची वेळ आता अनुकूल होत आहे.`,
          hi: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} बिंदू) तथा ${ctx.moonRashiName} चंद्र के अनुसार, जल्दबाजी के बजाय मन को शांत रखने वाले योग्य जीवनसाथी की चयन-दिशा अभी परिपक्व हो रही है।`,
          te: `సప్తమాధిపతి ${ctx.house7Info.lordName} (${n(savByHouse[7])} బిందువులు) మరియు ${ctx.moonRashiName} చంద్రుని ప్రకారం, తొందరపడకుండా మనశ్శాంతినిచ్చే సరైన జీవిత భాగస్వామిని ఎంచుకునే సమయం ఇది.`,
          ta: `சப்தமாதிபதி ${ctx.house7Info.lordName} (${n(savByHouse[7])} பரல்கள்) மற்றும் ${ctx.moonRashiName} சந்திரன்படி, அவசரமின்றி மன அமைதி தரும் வாழ்க்கைத் துணையைத் தேர்ந்தெடுக்கத் தக்க காலம் கனிகிறது.`,
          en: `Guided by 7th lord ${ctx.house7Info.lordName} (${savByHouse[7]} bindus) and ${ctx.moonRashiName} Moon, discernment matters more than rushing—seek steady character over surface sparkle.`
        }, lang)
      : arch.maritalContext === "married"
      ? pick6({
          kn: `೭ನೇ ಸಪ್ತಮ ಸ್ಥಾನಾಧಿಪತಿ ${ctx.house7Info.lordName} (${n(savByHouse[7])} ಬಿಂದು) ಹಾಗೂ ೪ನೇ ಗೃಹ ಸ್ಥಾನ (${n(savByHouse[4])} ಬಿಂದು) ತೋರುವಂತೆ, ದಾಂಪತ್ಯ ಜೀವನದಲ್ಲಿ ಸಂಗಾತಿಯೊಂದಿಗೆ ಭಾವನಾತ್ಮಕ ಮಾತು ಹೆಚ್ಚಿದಷ್ಟೂ ಹಳೆಯ ಒತ್ತಡ ಕರಗುತ್ತದೆ.`,
          mr: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} गुण) आणि चतुर्थ स्थान (${n(savByHouse[4])} गुण) दर्शवतात की वैवाहिक नात्यात जोडीदाराशी मोकळा संवाद वाढताच जुना ताण विरघळतो.`,
          hi: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} बिंदू) तथा चतुर्थ भाव (${n(savByHouse[4])} बिंदू) दर्शाते हैं कि दांपत्य जीवन में जीवनसाथी के साथ सहज संवाद बढ़ने से पुराना तनाव पिघलता है।`,
          te: `సప్తమాధిపతి ${ctx.house7Info.lordName} (${n(savByHouse[7])} బిందువులు) మరియు 4వ స్థానం (${n(savByHouse[4])} బిందువులు) చూపినట్లు, దాంపత్యంలో భాగస్వామితో ఆత్మీయ మాటలు పెరిగినకొద్దీ ఒత్తిడి తగ్గుతుంది.`,
          ta: `சப்தமாதிபதி ${ctx.house7Info.lordName} (${n(savByHouse[7])} பரல்கள்) மற்றும் 4-ம் இடம் (${n(savByHouse[4])} பரல்கள்) காட்டுவது போல், துணையுடன் மனம் திறந்த பேச்சு கூடும்போது பழைய மன அழுத்தம் கரையும்.`,
          en: `With 7th lord ${ctx.house7Info.lordName} (${savByHouse[7]} bindus) paired alongside House 4 (${savByHouse[4]} bindus), unhurried warmth with your spouse dissolves months of quiet tension.`
        }, lang)
      : pick6({
          kn: `೭ನೇ ಸಪ್ತಮ ಸ್ಥಾನಾಧಿಪತಿ ${ctx.house7Info.lordName} (${n(savByHouse[7])} ಬಿಂದು) ಹಾಗೂ ೪ನೇ ಗೃಹ ಸ್ಥಾನದ (${n(savByHouse[4])} ಬಿಂದು) ಪ್ರಕಾರ, ಜೀವನ ಸಂಗಾತಿ ಹಾಗೂ ಮನೆಯ ಅತ್ಯಂತ ಆಪ್ತರೊಂದಿಗೆ ಮೌನ ಗೋಡೆ ತೆಗೆದು ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿದ ಕ್ಷಣ ಸೌಹಾರ್ದತೆ ಮರಳುತ್ತದೆ.`,
          mr: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} गुण) आणि चतुर्थ भावाच्या (${n(savByHouse[4])} गुण) नियमानुसार, जीवनसाथी व घरच्या जिवलगांसोबतची मौन भिंत दूर करताच जिव्हाळा पुन्हा फुलतो.`,
          hi: `सप्तमेश ${ctx.house7Info.lordName} (${n(savByHouse[7])} बिंदू) एवं चतुर्थ भाव (${n(savByHouse[4])} बिंदू) के अनुसार, जीवनसाथी तथा घर के आत्मीयों के बीच मौन की दीवार हटते ही सहज स्नेह लौट आता है।`,
          te: `సప్తమాధిపతి ${ctx.house7Info.lordName} (${n(savByHouse[7])} బిందువులు) మరియు 4వ స్థానం (${n(savByHouse[4])} బిందువులు) ప్రకారం, జీవిత భాగస్వామి మరియు కుటుంబ ఆప్తులతో మౌనం వీడి మాట్లాడితే ఆనందం రెట్టింపవుతుంది.`,
          ta: `சப்தமாதிபதி ${ctx.house7Info.lordName} (${n(savByHouse[7])} பரல்கள்) மற்றும் 4-ம் இடம் (${n(savByHouse[4])} பரல்கள்) காட்டுவது போல், வாழ்க்கைத் துணை மற்றும் குடும்பத்தினருடன் மௌனம் கலைத்துப் பேசும்போது இனிமை திரும்பும்.`,
          en: `Anchoring 7th lord ${ctx.house7Info.lordName} (${savByHouse[7]} bindus) beside House 4 (${savByHouse[4]} bindus), dropping silent pride with your spouse or closest loved one melts lingering stiffness.`
        }, lang);

    return {
      p1Focus: bondFocus,
      p2Body: pick6({
        kn: `${ctx.moonRashiName} ಚಂದ್ರ ಮತ್ತು ಸಪ್ತಮೇಶ ${ctx.house7Info.lordName} ಪ್ರಕಾರ, ನೀವು ಜವಾಬ್ದಾರಿ ಹೊತ್ತು ಪ್ರೀತಿ ತೋರಿಸುತ್ತೀರಿ; ಆದರೆ ಆಪ್ತರು ಮೃದು ಮಾತನ್ನು ಬಯಸುತ್ತಾರೆ — ಈ ಚಿಕ್ಕ ಸೇತುವೆ ಕಟ್ಟಿದರೆ ಸಾಕು.`,
        mr: `${ctx.moonRashiName} चंद्र व सप्तमेश ${ctx.house7Info.lordName} नुसार तुम्ही कर्तव्यातून प्रेम दाखवता, तर समोरचा दोन गोड शब्द ऐकू इच्छितो — हा पूल जोडणे पुरेसे आहे.`,
        hi: `${ctx.moonRashiName} चंद्र एवं सप्तमेश ${ctx.house7Info.lordName} के अनुसार आप कर्तव्य निभाकर स्नेह जताते हैं, जबकि प्रियजन को कोमल शब्दों की प्रतीक्षा रहती है।`,
        te: `${ctx.moonRashiName} చంద్రుడు మరియు ${ctx.house7Info.lordName} ప్రకారం మీరు బాధ్యతలతో ప్రేమ చూపితే, ఆప్తులు ఆప్యాయపు మాటలు ఆశిస్తారు — ఈ చిన్న మార్పు చాలు.`,
        ta: `${ctx.moonRashiName} சந்திரன் மற்றும் ${ctx.house7Info.lordName} படி நீங்கள் கடமையால் அன்பைக் காட்டுகிறீர்கள்; அன்பானவர்கள் இனிய வார்த்தைகளை எதிர்பார்க்கிறார்கள்.`,
        en: `Inside your ${ctx.moonRashiName} Moon and ${ctx.house7Info.lordName} rhythm, you show devotion via duty while loved ones hunger for unhurried voiced presence.`
      }, lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `ಪ್ರೀತಿಯ ಹೆಜ್ಜೆ: ವಾದದ ಬದಲು 'ನಾನು ನಿನ್ನ ಮಾತನ್ನು ಪೂರ್ಣವಾಗಿ ಕೇಳುತ್ತಿದ್ದೇನೆ' ಎಂಬ ಒಂದು ವಾಕ್ಯ ಇಂದು ಹೃದಯಗಳನ್ನು ಹತ್ತಿರ ತರುತ್ತದೆ.`,
        mr: `जवळचे पाऊल: आज युक्तिवादापेक्षा 'मी तुझे शांतपणे ऐकून घेत आहे' हे एक वाक्य नात्यात गोडवा आणेल.`,
        hi: `स्नेह-सूत्र: आज तर्क के बजाय 'मैं तुम्हारी बात पूरे मन से सुन रहा हूं' — यह एक वाक्य दूरियां मिटा देगा।`,
        te: `ఆత్మీయ సూత్రం: వాదన కంటే 'నేను నీ మాట పూర్తిగా వింటున్నాను' అన్న ఒక్క మాట బంధాన్ని దగ్గర చేస్తుంది.`,
        ta: `அன்புப் படி: வாதிடுவதை விட 'நான் உங்கள் மனதைக் கேட்கிறேன்' என்ற ஒரு வார்த்தை உறவுகளை நெருக்கமாக்கும்.`,
        en: `Closeness Check: Try listening all the way through once tonight without jumping immediately into solutions.`
      }, lang)
    };
  }

  if (chNum === 15) {
    // 5th House: Creativity, Children & Legacy
    const p1H5 = isChildOrInfant || isMinor
      ? pick6({
          kn: `೫ನೇ ಬುದ್ಧಿ-ಪ್ರತಿಭಾ ಸ್ಥಾನದ ${n(savByHouse[5])} ಬಿಂದುಗಳು ಮತ್ತು ಅಧಿಪತಿ ${ctx.house5Info.lordName} ಈ ತರುಣ-ಬಾಲ ಜಾತಕದಲ್ಲಿ ಅಪಾರ ಕಲ್ಪನಾಶಕ್ತಿ ಹಾಗೂ ಕಲಿಕಾ ಚುರುಕುತನ ನೀಡಿವೆ.`,
          mr: `पंचम प्रतिभेचे ${n(savByHouse[5])} गुण व स्वामी ${ctx.house5Info.lordName} या वयात उत्तम कल्पनाशक्ती व शिकण्याची गती देतात.`,
          hi: `पंचम प्रतिभा भाव के ${n(savByHouse[5])} बिंदू और स्वामी ${ctx.house5Info.lordName} इस आयु में सहज कल्पनाशक्ति एवं सीखने की स्फूर्ति दे रहे हैं।`,
          te: `5వ ప్రతిభా స్థానంలోని ${n(savByHouse[5])} బిందువులు మరియు అధిపతి ${ctx.house5Info.lordName} ఈ వయసులో అద్భుత ఊహాశక్తిని ఇస్తున్నాయి.`,
          ta: `5-ம் அறிவு இடத்தின் ${n(savByHouse[5])} பரல்களும் அதிபதி ${ctx.house5Info.lordName}-ம் இந்த வயதில் சிறந்த கற்பனைத் திறனைத் தருகின்றன.`,
          en: `House 5 holds ${savByHouse[5]} bindus under ${ctx.house5Info.lordName}, fueling spontaneous imagination and bright early curiosity.`
        }, lang)
      : pick6({
          kn: `ನಿಮ್ಮ ೫ನೇ ಪೂರ್ವಪುಣ್ಯ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[5])} ಬಿಂದುಗಳಿದ್ದು ಅಧಿಪತಿ ${ctx.house5Info.lordName} (${n(ctx.house5Info.placedHouse)}ನೇ ಮನೆ, ${ctx.house5Info.placedRashi}) ಸೃಜನಶೀಲ ಜ್ಞಾನ, ಕೌಟುಂಬಿಕ ಸಂತೋಷ ಮತ್ತು ತಲೆಮಾರಿನ ಗೌರವವನ್ನು ಬೆಳಗುತ್ತಿದ್ದಾರೆ.`,
          mr: `पंचम पूर्वपुण्य भावात ${n(savByHouse[5])} गुण व स्वामी ${ctx.house5Info.lordName} (${n(ctx.house5Info.placedHouse)}वे स्थान, ${ctx.house5Info.placedRashi}) सृजनशील आनंद व कुलगौरव वाढवत आहेत.`,
          hi: `पंचम पूर्वपुण्य भाव में ${n(savByHouse[5])} बिंदू तथा स्वामी ${ctx.house5Info.lordName} (${n(ctx.house5Info.placedHouse)}वां स्थान, ${ctx.house5Info.placedRashi}) आपकी मेधा, आनंद और वंश-प्रतिष्ठा को संवार रहे हैं।`,
          te: `5వ పూర్వపుణ్య స్థానంలో ${n(savByHouse[5])} బిందువులు ఉండి అధిపతి ${ctx.house5Info.lordName} (${n(ctx.house5Info.placedHouse)}వ ఇల్లు, ${ctx.house5Info.placedRashi}) సృజనాత్మక ఉత్సాహాన్ని ఇస్తున్నారు.`,
          ta: `5-ம் பூர்வ புண்ணிய இடத்தில் ${n(savByHouse[5])} பரல்களுடன் அதிபதி ${ctx.house5Info.lordName} (${n(ctx.house5Info.placedHouse)}-ம் வீடு, ${ctx.house5Info.placedRashi}) படைப்பாற்றல் மற்றும் குடும்ப மகிழ்ச்சியைத் தருகிறார்.`,
          en: `Anchoring ${savByHouse[5]} bindus in House 5 (lord ${ctx.house5Info.lordName} in House ${ctx.house5Info.placedHouse}), deep creative intelligence awaits room beyond pure duty.`
        }, lang);

    return {
      p1Focus: p1H5,
      p2Body: pick6({
        kn: `ನಿಮ್ಮ ${ctx.nakshatraName} ಚೈತನ್ಯ ಹಾಗೂ ೫ನೇ ಅಧಿಪತಿ ${ctx.house5Info.lordName} ಬೆಳಗಲು, ವಾರಕ್ಕೊಮ್ಮೆಯಾದರೂ ಸಂಗೀತ, ಬರವಣಿಗೆ ಅಥವಾ ಹವ್ಯಾಸಕ್ಕೆ ಸಮಯ ಮೀಸಲಿಡಿ.`,
        mr: `तुमची ${ctx.nakshatraName} ऊर्जा व पंचमेश ${ctx.house5Info.lordName} बहरण्यासाठी आठवड्यातून एकदा संगीत, वाचन किंवा छंदासाठी वेळ द्या.`,
        hi: `आपकी ${ctx.nakshatraName} ऊर्जा एवं पंचमेश ${ctx.house5Info.lordName} को निखारने हेतु सप्ताह में थोड़ा समय रचनात्मक रुचि को अवश्य दें।`,
        te: `మీ ${ctx.nakshatraName} శక్తి మరియు 5వ అధిపతి ${ctx.house5Info.lordName} వెలగడానికి వారానికొకసారి కళలు లేదా సృజనాత్మక వ్యాపకాలకు సమయం కేటాయించండి.`,
        ta: `உங்கள் ${ctx.nakshatraName} ஆற்றலும் 5-ம் அதிபதி ${ctx.house5Info.lordName}-ம் மலர வாரம் ஒருமுறை கலை அல்லது படைப்பார்வத்திற்கு நேரம் ஒதுக்குங்கள்.`,
        en: `Give ${ctx.nakshatraName} curiosity and 5th lord ${ctx.house5Info.lordName} thirty unjudged weekly minutes—creation restores bright resilience.`
      }, lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `ಹೃದಯದ ಪ್ರಶ್ನೆ: ಯಾರ ಭಯವೂ ಇಲ್ಲದಿದ್ದರೆ ನೀವು ಯಾವ ಕಲೆ ಅಥವಾ ಹೊಸ ವಿದ್ಯೆಯನ್ನು ಸಂತೋಷದಿಂದ ಕಲಿಯಲು ಬಯಸುತ್ತೀರಿ?`,
        mr: `मनाला विचारा: कोणाचेही दडपण नसते तर तुम्हाला कोणती कला किंवा नवी विद्या आनंदाने शिकायची आहे?`,
        hi: `मन का प्रश्न: बिना किसी संकोच के आप कौन सी रचनात्मक विद्या आज आनंद से अपनाना चाहेंगे?`,
        te: `హృదయ ప్రశ్న: ఎలాంటి ఒత్తిడీ లేకుంటే మీరు ఆనందంగా నేర్చుకోవాలనుకునే కొత్త కళ ఏమిటి?`,
        ta: `உள்ளக் கேள்வி: எந்தத் தயக்கமும் இல்லாவிட்டால் நீங்கள் மகிழ்ச்சியுடன் கற்க விரும்பும் கலை அல்லது திறன் எது?`,
        en: `Joy Audit: What joyful creative skill did busy years leave parked quietly in the corner?`
      }, lang)
    };
  }

  // Ch 16: Health, Vitality & Nervous System Rhythm
  const healthLead = isSenior
    ? pick6({
        kn: `೬ನೇ ಆರೋಗ್ಯ ಭಾವ (${n(savByHouse[6])} ಬಿಂದು, ${ctx.house6Info.lordName}) ಮತ್ತು ಲಗ್ನ ಬಲ (${n(savByHouse[1])} ಬಿಂದು) ಹೇಳುವಂತೆ, ಕಠಿಣ ವ್ರತಕ್ಕಿಂತ ನಿಯಮಿತ ಮೃದು ನಡಿಗೆ, ಬಿಸಿ ನೀರು ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ನಿದ್ದೆ ದೀರ್ಘಾಯುಷ್ಯ ಕಾಯುತ್ತವೆ.`,
        mr: `षष्ठ आरोग्य भाव (${n(savByHouse[6])} गुण, ${ctx.house6Info.lordName}) व लग्न बळ (${n(savByHouse[1])} गुण) सांगतात की कठोर प्रयोगांपेक्षा नियमित चालणे, कोमट पाणी व वेळेवर झोप आरोग्य अबाधित ठेवते.`,
        hi: `षष्ठ स्वास्थ्य भाव (${n(savByHouse[6])} बिंदू, ${ctx.house6Info.lordName}) एवं लग्न बल (${n(savByHouse[1])} बिंदू) बताते हैं कि नियमित हल्की सैर, गुनगुना जल और समयबद्ध विश्राम ही सर्वोत्तम रक्षक हैं।`,
        te: `6వ ఆరోగ్య స్థానం (${n(savByHouse[6])} బిందువులు, ${ctx.house6Info.lordName}) మరియు లగ్న బలం (${n(savByHouse[1])} బిందువులు) ప్రకారం మితమైన నడక, సమయానికి భోజనం మరియు ప్రశాంత నిద్ర మిమ్మల్ని కాపాడుతాయి.`,
        ta: `6-ம் உடல்நல இடம் (${n(savByHouse[6])} பரல்கள், ${ctx.house6Info.lordName}) மற்றும் லக்ன பலம் (${n(savByHouse[1])} பரல்கள்) காட்டுவது போல் சீரான நடைப்பயிற்சியும் நேரத்தோடு உணவும் ஆயுளைக் காக்கும்.`,
        en: `With ${savByHouse[6]} House 6 bindus (${ctx.house6Info.lordName}) backing ${savByHouse[1]} Lagna bindus, gentle morning walks, warm digestion habits, and steady sleep outperform harsh routines.`
      }, lang)
    : pick6({
        kn: `ನಿಮ್ಮ '${ctx.dominantElement}' ದೇಹ ಪ್ರಕೃತಿ ಹಾಗೂ ೬ನೇ ಸ್ಥಾನಾಧಿಪತಿ ${ctx.house6Info.lordName} (${n(savByHouse[6])} ಬಿಂದು) ತೋರುವಂತೆ, ಒತ್ತಡ ಹೆಚ್ಚಾದಾಗ ಜೀರ್ಣಕ್ರಿಯೆ ಮತ್ತು ನಿದ್ದೆಯಲ್ಲಿ ಮೊದಲ ಸೂಚನೆ ಕಾಣಿಸುತ್ತದೆ.`,
        mr: `तुमची '${ctx.dominantElement}' प्रकृती आणि षष्ठेश ${ctx.house6Info.lordName} (${n(savByHouse[6])} गुण) दर्शवतात की ताण वाढताच सर्वप्रथम पचन व झोपेवर परिणाम होतो.`,
        hi: `आपकी '${ctx.dominantElement}' देह प्रकृति एवं षष्ठेश ${ctx.house6Info.lordName} (${n(savByHouse[6])} बिंदू) दिखाते हैं कि मानसिक दबाव बढ़ने पर सबसे पहले पाचन और नींद संकेत देते हैं।`,
        te: `మీ '${ctx.dominantElement}' ప్రకృతి మరియు 6వ అధిపతి ${ctx.house6Info.lordName} (${n(savByHouse[6])} బిందువులు) చూపినట్లు ఒత్తిడి పెరిగినప్పుడు ముందుగా జీర్ణశక్తి మరియు నిద్రపై ప్రభావం పడుతుంది.`,
        ta: `உங்கள் '${ctx.dominantElement}' உடல் இயல்பும் 6-ம் அதிபதி ${ctx.house6Info.lordName} (${n(savByHouse[6])} பரல்கள்) நிலையும் காட்டுவது போல் மன அழுத்தம் கூடும்போது செரிமானமும் தூக்கமும் முதலில் எச்சரிக்கும்.`,
        en: `Anchored in your ${ctx.dominantElement} constitution and 6th lord ${ctx.house6Info.lordName} (${savByHouse[6]} bindus), mental strain surfaces via digestion and sleep long before real illness.`
      }, lang);

  return {
    p1Focus: healthLead,
    p2Body: pick6({
      kn: `${ctx.lagnaRashiName} ಲಗ್ನದ ೮ನೇ ಭಾವಾಧಿಪತಿ ${ext.house8Info.lordName} ಪ್ರಕಾರ, ರಾತ್ರಿ ಮಲಗುವ ೪೫ ನಿಮಿಷ ಮುನ್ನವೇ ಪರದೆ ದೂರವಿಟ್ಟು ಶಾಂತ ಉಸಿರಾಟ ಮಾಡಿದರೆ ನರವ್ಯೂಹ ತಂಪಾಗುತ್ತದೆ.`,
      mr: `${ctx.lagnaRashiName} लग्नाचा अष्टमेश ${ext.house8Info.lordName} सांगतो की झोपण्यापूर्वी ४५ मिनिटे फोन बाजूला ठेवताच मज्जासंस्था लगेच शांत होते.`,
      hi: `${ctx.lagnaRashiName} लग्न के अष्टमेश ${ext.house8Info.lordName} के अनुसार सोने से ४५ मिनट पहले स्क्रीन बंद करने पर स्नायु-तंत्र तुरंत विश्राम पाता है।`,
      te: `${ctx.lagnaRashiName} లగ్నానికి అష్టమాధిపతి ${ext.house8Info.lordName} ప్రకారం నిద్రకు 45 నిమిషాల ముందే ఫోన్ పక్కన పెడితే నాడీ వ్యవస్థ స్థిరపడుతుంది.`,
      ta: `${ctx.lagnaRashiName} லக்ன 8-ம் அதிபதி ${ext.house8Info.lordName} படி தூங்கும் 45 நிமிடம் முன்பே கைபேசியை ஒதுக்கினால் நரம்பு மண்டலம் சீராகும்.`,
      en: `For ${ctx.lagnaRashiName} Lagna, forty-five screen-free wind-down minutes before bed settle 8th lord ${ext.house8Info.lordName}'s nervous load remarkably fast.`
    }, lang),
    p3Body: "",
    reflectionNote: ed === 0 ? "" : pick6({
      kn: `ದೇಹದ ಸಂದೇಶ: ಇತ್ತೀಚೆಗೆ ಆಯಾಸ ಕಾಣಿಸಿದಾಗ ನೀವು ವಿಶ್ರಾಂತಿ ಕೊಟ್ಟಿರಿ ಅಥವಾ ಮತ್ತಷ್ಟು ಕಾಫಿ-ಕೆಲಸದ ಒತ್ತಡ ಹೇರಿದಿರಿ?`,
      mr: `शरीराचा इशारा: थकवा जाणवल्यावर तुम्ही शरीराला खरा विसावा दिला की पुन्हा कामाचा ताण वाढवला?`,
      hi: `देह का संकेत: थकान उभरने पर आपने शरीर को सच्चा विश्राम दिया अथवा और अधिक कार्यभार थोप दिया?`,
      te: `శరీర సంకేతం: అలసట అనిపించినప్పుడు మీరు నిజమైన విశ్రాంతి ఇచ్చారా లేక పని ఒత్తిడిని పెంచారా?`,
      ta: `உடல் எச்சரிக்கை: சோர்வு தோன்றியபோது உடலுக்கு உண்மையான ஓய்வு தந்தீர்களா அல்லது மேலும் வேலைப் பளுவைக் கூட்டினீர்களா?`,
      en: `Body Check: Recall whether dull afternoon tension cleared once hydration and daylight walks stayed consistent.`
    }, lang)
  };
}


export function buildDestinyHorizonSupplement(
  chNum: number,
  arch: ChartArchetypeSnapshot,
  ctx: StoryEngineInput,
  savByHouse: Record<number, number>,
  isChildOrInfant: boolean,
  isMinor: boolean,
  isSenior: boolean
): ChapterSupplement {
  const lang = ctx.targetLang;
  const n = (v: number | string) => fmtDigits(v, lang);
  const ed = arch.edition;
  const ext = ctx.extendedPrecision;
  const isGenZ = !isChildOrInfant && !isMinor && !isSenior && ctx.ageCategory === "young_adult";

  if (chNum === 17) {
    // Next 90-Day Tarabala & Live Clock Window
    const taraTone = arch.taraEnergyTier === "high"
      ? pick6({
          kn: `ನಿಮ್ಮ ಪ್ರಸ್ತುತ '${ext.taraLabelLocalized}' ತಾರಾಬಲ (${n(ext.liveTarabala.score)}%) ಹಾಗೂ '${ctx.livePrashnaHora}' ಹೋರೆಯು ಮುಂದಿನ ೯೦ ದಿನಗಳಲ್ಲಿ ಸ್ಥಗಿತಗೊಂಡ ಪತ್ರವ್ಯವಹಾರಗಳಿಗೆ ಹಸಿರು ನಿಶಾನೆ ತೋರುತ್ತಿದೆ.`,
          mr: `तुमचे सध्याचे '${ext.taraLabelLocalized}' ताराबल (${n(ext.liveTarabala.score)}%) आणि '${ctx.livePrashnaHora}' होरा येत्या ९० दिवसांत थांबलेल्या कामांना हिरवा कंदील देत आहेत.`,
          hi: `आपका वर्तमान '${ext.taraLabelLocalized}' ताराबल (${n(ext.liveTarabala.score)}%) एवं '${ctx.livePrashnaHora}' होरा आगामी ९० दिनों में रुकी चर्चाओं को स्पष्ट हरी झंडी दे रहे हैं।`,
          te: `మీ ప్రస్తుత '${ext.taraLabelLocalized}' తారాబలం (${n(ext.liveTarabala.score)}%) మరియు '${ctx.livePrashnaHora}' హోర రాబోయే 90 రోజుల్లో ఆగిన పనులకు పచ్చజెండా ఊపుతున్నాయి.`,
          ta: `உங்கள் நடப்பு '${ext.taraLabelLocalized}' தாராபலம் (${n(ext.liveTarabala.score)}%) மற்றும் '${ctx.livePrashnaHora}' ஹோரை அடுத்த 90 நாட்களில் தேங்கிய பணிகளுக்குப் பச்சைக்கொடி காட்டுகின்றன.`,
          en: `Running high at ${ext.liveTarabala.score}% (${ext.taraLabelLocalized}) under live ${ctx.livePrashnaHora} Hora, the coming ninety-day window unlocks waiting responses fast.`
        }, lang)
      : pick6({
          kn: `ಮುಂಬರುವ ೯೦ ದಿನಗಳಲ್ಲಿ '${ext.taraLabelLocalized}' ತಾರಾಬಲ (${n(ext.liveTarabala.score)}%) ಹಂತಹಂತವಾಗಿ ಬಲಗೊಳ್ಳುತ್ತಿದ್ದು, ಮೊದಲ ತಿಂಗಳು ದಾಖಲೆ-ಸಿದ್ಧತೆಗೂ ೨–೩ನೇ ತಿಂಗಳು ಅಂತಿಮ ಫಲಕ್ಕೂ ಸೂಕ್ತವಾಗಿದೆ.`,
          mr: `येत्या ९० दिवसांत '${ext.taraLabelLocalized}' ताराबल (${n(ext.liveTarabala.score)}%) टप्प्याटप्प्याने वाढत असून पहिला महिना तयारीसाठी व पुढील दोन महिने सिद्धीसाठी उत्तम आहेत.`,
          hi: `आगामी ९० दिनों में '${ext.taraLabelLocalized}' ताराबल (${n(ext.liveTarabala.score)}%) क्रमशः पुष्ट हो रहा है — प्रथम माह तैयारी व अगले दो माह ठोस परिणाम हेतु उपयुक्त हैं।`,
          te: `రాబోయే 90 రోజుల్లో '${ext.taraLabelLocalized}' తారాబలం (${n(ext.liveTarabala.score)}%) క్రమంగా బలపడుతోంది — మొదటి నెల సిద్ధతకు, తర్వాత రెండు నెలలు ఫలితాలకు అనుకూలం.`,
          ta: `அடுத்த 90 நாட்களில் '${ext.taraLabelLocalized}' தாராபலம் (${n(ext.liveTarabala.score)}%) படிப்படியாக வலுப்பெறுகிறது — முதல் மாதம் திட்டமிடலுக்கும் அடுத்த இரு மாதங்கள் வெற்றிக்கும் உகந்தவை.`,
          en: `Opening cleanly at ${ext.liveTarabala.score}% (${ext.taraLabelLocalized}), this quarter splits clearly: tidy loose ends in Month 1 so Months 2–3 convert briskly.`
        }, lang);

    return {
      p1Focus: taraTone,
      p2Body: pick6({
        kn: `${ctx.lagnaRashiName}–${ctx.nakshatraName} ಚಾರ್ಟಿಗೆ ${ctx.guruTransitRashi} ಗುರುವಿನ ${n(ctx.guruHouseFromMoon)}ನೇ ಮನೆ ಪ್ರಭಾವವು ${n(ctx.bhuktiEndDate)}ರವರೆಗೆ ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಭಾವಕ್ಕೆ (${arch.peakDomainLabel}) ಬೆಂಬಲ ತರುತ್ತದೆ.`,
        mr: `${ctx.lagnaRashiName}–${ctx.nakshatraName} साठी ${ctx.guruTransitRashi} गुरूचे ${n(ctx.guruHouseFromMoon)}वे स्थान ${n(ctx.bhuktiEndDate)} पर्यंत ${n(arch.peakHouseNum)}व्या भावास (${arch.peakDomainLabel}) अनपेक्षित मदत आणते.`,
        hi: `${ctx.lagnaRashiName}–${ctx.nakshatraName} हेतु ${ctx.guruTransitRashi} गुरु का ${n(ctx.guruHouseFromMoon)}वां प्रभाव ${n(ctx.bhuktiEndDate)} तक आपके ${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) को सहारा देता है।`,
        te: `${ctx.lagnaRashiName}–${ctx.nakshatraName} జాతకానికి ${ctx.guruTransitRashi} గురుని ${n(ctx.guruHouseFromMoon)}వ స్థాన బలం ${n(ctx.bhuktiEndDate)} వరకు ${n(arch.peakHouseNum)}వ స్థానానికి (${arch.peakDomainLabel}) సహాయాన్ని తెస్తోంది.`,
        ta: `${ctx.lagnaRashiName}–${ctx.nakshatraName} ஜாதகத்திற்கு ${ctx.guruTransitRashi} குருவின் ${n(ctx.guruHouseFromMoon)}-ம் இட நிலை ${n(ctx.bhuktiEndDate)} வரை ${n(arch.peakHouseNum)}-ம் இடத்திற்கு (${arch.peakDomainLabel}) துணை தருகிறது.`,
        en: `For ${ctx.lagnaRashiName}–${ctx.nakshatraName}, Jupiter in House ${ctx.guruHouseFromMoon} (${ctx.guruTransitRashi}) before ${ctx.bhuktiEndDate} revives House ${arch.peakHouseNum} (${arch.peakDomainLabel}).`
      }, lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `೯೦ ದಿನಗಳ ಗುರಿ: '${ctx.localizedYogiDay}' ಬೆಳಗ್ಗೆ ಆ ನಿಂತಿರುವ ಒಂದೇ ಪ್ರಮುಖ ಫೋನ್ ಕರೆ ಅಥವಾ ಪತ್ರವನ್ನು ಕಳುಹಿಸಿರಿ.`,
        mr: `९० दिवसांचे ध्येय: '${ctx.localizedYogiDay}' सकाळी बराच काळ थांबलेला तो एक महत्त्वाचा संवाद पुन्हा सुरू करा.`,
        hi: `९०-दिवसीय लक्ष्य: '${ctx.localizedYogiDay}' की प्रातः किसी अटके महत्वपूर्ण संवाद को सहजता से पुनः प्रारंभ करें।`,
        te: `90 రోజుల లక్ష్యం: '${ctx.localizedYogiDay}' ఉదయం ఆగిపోయిన ఆ ఒక ముఖ్యమైన చర్చను మళ్ళీ మొదలుపెట్టండి.`,
        ta: `90 நாள் இலக்கு: '${ctx.localizedYogiDay}' காலை தேங்கியிருக்கும் அந்த ஒரு முக்கிய உரையாடலைப் புத்துயிர் ஊட்டுங்கள்.`,
        en: `Quarter Trigger: Re-open one single paused thread on ${ctx.localizedYogiDay} morning before clutter fills your week.`
      }, lang)
    };
  }

  if (chNum === 18) {
    // Bhrigu Bindu Destiny Midpoint
    const bbCore = pick6({
      kn: `ನಿಮ್ಮ ಜನ್ಮ ಚಂದ್ರ-ರಾಹು ಮಧ್ಯಬಿಂದುವಾದ ಬೃಗು ಬಿಂದು ${ctx.bhriguBinduRashiName} ರಾಶಿಯಲ್ಲಿ (ಚಂದ್ರನಿಂದ ${n(arch.bhriguHouseFromMoon)}ನೇ ಮನೆ) ಸ್ಥಿತವಾಗಿರುವುದರಿಂದ ವರ್ಷದ ಮಧ್ಯ ಭಾಗದಲ್ಲೇ ಹಳೆಯ ತಡೆ ಹಠಾತ್ ಸಡಿಲವಾಗುತ್ತದೆ.`,
      mr: `तुमचा जन्म चंद्र-राहु मध्यबिंदू — भृगु बिंदू ${ctx.bhriguBinduRashiName} राशीत (चंद्रापासून ${n(arch.bhriguHouseFromMoon)}वे स्थान) असून वर्षाच्या मध्यावर जुने अडथळे अनपेक्षितपणे सैल होतात.`,
      hi: `आपकी कुंडली में चंद्र-राहु का मध्यबिंदु — भृगु बिंदु ${ctx.bhriguBinduRashiName} (चंद्र से ${n(arch.bhriguHouseFromMoon)}वां भाव) में होने से मध्य वर्ष में पुराने अवरोध स्वतः खुलने लगते हैं।`,
      te: `మీ జన్మ చంద్ర-రాహు మధ్య బిందువైన భృగు బిందువు ${ctx.bhriguBinduRashiName} రాశిలో (చంద్రుని నుండి ${n(arch.bhriguHouseFromMoon)}వ స్థానం) ఉండటం వల్ల సంవత్సర మధ్య భాగంలో పాత అడ్డంకులు తొలగుతాయి.`,
      ta: `உங்கள் ஜாதகத்தின் சந்திர-ராகு மையப்புள்ளியான பிருகு பிந்து ${ctx.bhriguBinduRashiName} ராசியில் (ராசிக்கு ${n(arch.bhriguHouseFromMoon)}-ம் இடம்) அமைவதால் ஆண்டின் நடுப்பகுதியில் பழைய தடைகள் விலகும்.`,
      en: `Anchored inside ${ctx.bhriguBinduRashiName} (House ${arch.bhriguHouseFromMoon} from your Moon), your Bhrigu Bindu triggers decisive destiny breakthroughs across Months 4–6.`
    }, lang);
    return {
      p1Focus: bbCore,
      p2Body: pick6({
        kn: `${ctx.lagnaRashiName} ಲಗ್ನದ ೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನ (${n(savByHouse[10])} ಬಿಂದು) ಹಾಗೂ ೧೧ನೇ ಲಾಭ ಸ್ಥಾನ (${n(savByHouse[11])} ಬಿಂದು) ${ctx.bhriguBinduRashiName} ಬಿಂದುವಿನೊಡನೆ ಸೇರಿ ೪–೬ ತಿಂಗಳಲ್ಲಿ 'ಸರಿಯಾದ ಭೇಟಿ' ರೂಪಿಸುತ್ತವೆ.`,
        mr: `${ctx.lagnaRashiName} लग्नाचे दशम कर्म (${n(savByHouse[10])} गुण) आणि लाभ (${n(savByHouse[11])} गुण) ${ctx.bhriguBinduRashiName} बिंदूशी जोडल्याने ४–६ महिन्यांत योग्य व्यक्तींची भेट घडते.`,
        hi: `${ctx.lagnaRashiName} लग्न के दशम कर्म (${n(savByHouse[10])} बिंदू) और लाभ (${n(savByHouse[11])} बिंदू) ${ctx.bhriguBinduRashiName} भृगु बिंदु से जुड़कर ४–६ माह में सटीक सहयोग दिलाते हैं।`,
        te: `${ctx.lagnaRashiName} లగ్నపు 10వ కర్మ (${n(savByHouse[10])} బిందువులు) మరియు 11వ లాభం (${n(savByHouse[11])} బిందువులు) ${ctx.bhriguBinduRashiName} తో కలిసి 4–6 నెలల్లో అద్భుత అవకాశాలను తెస్తాయి.`,
        ta: `${ctx.lagnaRashiName} லக்ன 10-ம் தொழில் (${n(savByHouse[10])} பரல்கள்) மற்றும் 11-ம் லாபம் (${n(savByHouse[11])} பரல்கள்) ${ctx.bhriguBinduRashiName} உடன் இணைந்து 4–6 மாதங்களில் தக்க சந்திப்பைத் தருகின்றன.`,
        en: `Once transits ignite ${ctx.bhriguBinduRashiName} for ${ctx.lagnaRashiName} Lagna, House 10 (${savByHouse[10]}) and House 11 (${savByHouse[11]}) bindus turn chance encounters into turning points.`
      }, lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `ಧ್ಯಾನ ಬಿಂದುವಿನಂತೆ, ${ctx.bhriguBinduRashiName} ಬಿಂದುವಿನ ೪–೬ ತಿಂಗಳ ಅವಧಿಗೆ ನಿಮ್ಮ ದೊಡ್ಡ ಪ್ರಸ್ತಾಪಗಳನ್ನು ಇಂದೇ ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.`,
        mr: `${ctx.bhriguBinduRashiName} बिंदूच्या ४–६ महिन्यांच्या अनुकूल काळासाठी तुमची तयारी आजपासूनच नीटनेटकी ठेवा.`,
        hi: `${ctx.bhriguBinduRashiName} मध्यबिंदु के ४–६ माही अनुकूल अवसर हेतु अपनी मुख्य योजना अभी से सुव्यवस्थित रखें।`,
        te: `${ctx.bhriguBinduRashiName} భృగు బిందువు ఫలించే 4–6 నెలల కాలం కోసం మీ ప్రయత్నాలను ఇప్పుడే సిద్ధం చేసుకోండి.`,
        ta: `${ctx.bhriguBinduRashiName} பிருகு பிந்து செயல்படும் 4–6 மாதக் காலத்திற்காக உங்கள் திட்டங்களை இன்றே ஆயத்தமாக வையுங்கள்.`,
        en: `Midpoint Readiness: Prepare credentials early so Months 4–6 catch you ready rather than scrambling.`
      }, lang)
    };
  }

  if (chNum === 19 || chNum === 20 || chNum === 21 || chNum === 22) {
    // Completely chart-grounded per-year narratives across all 4 years (zero cross-chapter collisions!)
    // Ch 22 aligns strictly with Year 5 / nowYear + 4!
    const offset = chNum === 22 ? 4 : chNum - 19;
    const yr = ctx.nowYear + offset;
    const yrNext = yr + 1;
    const score = arch.yearScores[offset];
    const band = arch.yearScoreBands[offset];

    const scoreTone =
      band === "peak"
        ? pick6({
            kn: `${n(score)}% ಉತ್ತುಂಗ ಬಲದೊಂದಿಗೆ`,
            mr: `${n(score)}% सर्वोच्च वेग व यशासह`,
            hi: `${n(score)}% शिखर ऊर्जा के साथ`,
            te: `${n(score)}% అత్యున్నత బలంతో`,
            ta: `${n(score)}% உச்ச பலத்துடன்`,
            en: `surging at ${score}% chart alignment`
          }, lang)
        : band === "climb"
        ? pick6({
            kn: `${n(score)}% ಸ್ಥಿರ ಏರುಗತಿಯೊಂದಿಗೆ`,
            mr: `${n(score)}% संतुलित प्रगतीसह`,
            hi: `${n(score)}% सधे हुए उत्थान के साथ`,
            te: `${n(score)}% స్థిర ఎదుగుదలతో`,
            ta: `${n(score)}% சீரான வளர்ச்சியுடன்`,
            en: `climbing steadily at ${score}% strength`
          }, lang)
        : pick6({
            kn: `${n(score)}% ಶಿಸ್ತುಬದ್ಧ ಪುನರ್‌ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿ`,
            mr: `${n(score)}% नियोजन व पायाभरणीच्या टप्प्यात`,
            hi: `${n(score)}% अनुशासित आधार-निर्माण चरण में`,
            te: `${n(score)}% క్రమబద్ధ పునాది దశలో`,
            ta: `${n(score)}% ஒழுங்கான சீரமைப்பு நிலையில்`,
            en: `anchoring a ${score}% steady reset`
          }, lang);

    const y3ScoreLo = Math.min(arch.yearScores[2], arch.yearScores[3]);
    const y3ScoreHi = Math.max(arch.yearScores[2], arch.yearScores[3]);
    const ageDomainByCh: Record<number, string> = {
      19: isChildOrInfant
        ? pick6({
            kn: `ಮಗುವಿನ ಆರೋಗ್ಯ, ಮಾತು ಹಾಗೂ ಕಲಿಕೆಯ ಆಸಕ್ತಿ`,
            mr: `मुलाचे आरोग्य, वाचन व दैनंदिन सवयी`,
            hi: `बालक का स्वास्थ्य, संस्कार एवं सरल दिनचर्या`,
            te: `చిన్నారి ఆరోగ్యం, మాట మరియు ఆనందకర దినచర్య`,
            ta: `குழந்தையின் ஆரோக்கியம், பேச்சு மற்றும் அன்றாட ஒழுங்கு`,
            en: `healthy routine, gentle curiosity, and joyful rest`
          }, lang)
        : isMinor
        ? pick6({
            kn: `ದಿನಚರಿ ಶಿಸ್ತು ಹಾಗೂ ಮೂಲ ಅಧ್ಯಯನ ಬೇರುಗಳು`,
            mr: `अभ्यासाची शिस्त व मजबूत पायाभरणी`,
            hi: `अध्ययन अनुशासन एवं ठोस आधार-निर्माण`,
            te: `చదువులో ఏకాగ్రత మరియు స్థిరమైన పునాది`,
            ta: `கல்வி ஒழுங்கு மற்றும் உறுதியான அடித்தளம்`,
            en: `daily study rhythm and uncluttered foundations`
          }, lang)
        : isSenior
        ? pick6({
            kn: `ಆರೋಗ್ಯ ಕ್ರಮ, ಹಿತವಾದ ವಿಶ್ರಾಂತಿ ಹಾಗೂ ಲೆಕ್ಕದ ಸ್ಪಷ್ಟತೆ`,
            mr: `आरोग्य संभाळ व आर्थिक व्यवहारातील निवांतपणा`,
            hi: `स्वास्थ्य संतुलन एवं व्यवस्थित सुरक्षा`,
            te: `ఆరోగ్య నియమం మరియు కుటుంబ ప్రశాంతత`,
            ta: `ஆரோக்கிய ஒழுங்கு மற்றும் அமைதியான திட்டமிடல்`,
            en: `steady health rhythm and simplified priorities`
          }, lang)
        : isGenZ
        ? pick6({
            kn: `ದೈನಂದಿನ ಶಿಸ್ತು, ಕೌಶಲ್ಯ ತೀಕ್ಷ್ಣತೆ & ಅನಗತ್ಯ ಗೊಂದಲ ನಿವಾರಣೆ`,
            mr: `दैनिक शिस्त, कौशल्य वाढ व वेळेचा अचूक वापर`,
            hi: `दैनिक अनुशासन, कौशल निखार एवं अनावश्यक उलझन से मुक्ति`,
            te: `రోజువారీ క్రమశిక్షణ, నైపుణ్య మెరుగుదల & స్పష్టత`,
            ta: `தினசரி ஒழுங்கு, திறன் மேம்பாடு மற்றும் தேவையற்ற சுமை நீக்கம்`,
            en: `uncluttered focus, core skill sharpening, and calm weekly rhythm`
          }, lang)
        : arch.weakestDomainLabel,
      20: isChildOrInfant
        ? pick6({
            kn: `ಸಹಜ ಪ್ರತಿಭೆ, ಕುತೂಹಲ & ಆತ್ಮವಿಶ್ವಾಸ`,
            mr: `मुलाचे कलागुण व आत्मविश्वास वाढ`,
            hi: `बालक की नैसर्गिक प्रतिभा एवं आत्मविश्वास`,
            te: `చిన్నారి సృజనాత్మకత మరియు ఆత్మవిశ్వాసం`,
            ta: `குழந்தையின் தனித்திறன் மற்றும் தன்னம்பிக்கை`,
            en: `emerging talent and joyful confidence`
          }, lang)
        : isMinor
        ? pick6({
            kn: `ಸ್ಪರ್ಧಾತ್ಮಕ ಪ್ರತಿಭೆ, ಮಾರ್ಗದರ್ಶನ & ಮುನ್ನಡೆ`,
            mr: `कौशल्य प्रगती, मार्गदर्शन व नवे यश`,
            hi: `प्रतिभा निखार, श्रेष्ठ मार्गदर्शन एवं नई पहचान`,
            te: `నైపుణ్య ప్రదర్శన మరియు ఉన్నత గుర్తింపు`,
            ta: `தனித்திறன் வெளிப்பாடு மற்றும் புதிய அங்கீகாரம்`,
            en: `competitive confidence, mentorship, and standout skill growth`
          }, lang)
        : isSenior
        ? pick6({
            kn: `ಗೌರವ, ಅನುಭವ ಹಂಚಿಕೆ ಹಾಗೂ ಕುಟುಂಬ ಮಾರ್ಗದರ್ಶನ`,
            mr: `कौटुंबिक सन्मान व अनुभवातून मार्गदर्शन`,
            hi: `पारिवारिक सम्मान एवं अनुभव-आधारित नेतृत्व`,
            te: `కుటుంబ గౌరవం మరియు అనుభవ మార్గదర్శకత్వం`,
            ta: `குடும்பப் பெருமை மற்றும் அனுபவ வழிகாட்டல்`,
            en: `honored counsel, family harmony, and dignified reach`
          }, lang)
        : isGenZ
        ? pick6({
            kn: `ಸ್ವತಂತ್ರ ವೃತ್ತಿ ಗುರುತು & ಹೊಸ ವೇದಿಕೆ`,
            mr: `स्वतंत्र करिअर ओळख व नवे व्यासपीठ`,
            hi: `स्वतंत्र करियर पहचान एवं बड़ा मंच`,
            te: `స్వతంత్ర కెరీర్ గుర్తింపు & ఉన్నత వేదిక`,
            ta: `சுயதொழில் அடையாளம் மற்றும் பெரிய மேடை`,
            en: `independent career craft and visible breakthrough opportunities`
          }, lang)
        : arch.peakDomainLabel,
      21: isChildOrInfant
        ? pick6({
            kn: `ಕುಟುಂಬ ಸಂತೋಷ & ವಿದ್ಯಾ ಪ್ರಗತಿ`,
            mr: `कौटुंबिक आनंद व शैक्षणिक भरभराट`,
            hi: `पारिवारिक उल्लास एवं शिक्षा में उन्नति`,
            te: `కుటుంబ సంతోషం మరియు విద్యాభివృద్ధి`,
            ta: `குடும்ப மகிழ்ச்சி மற்றும் கல்வி வளர்ச்சி`,
            en: `household joy and joyful learning milestones`
          }, lang)
        : isMinor
        ? pick6({
            kn: `ಉತ್ತಮ ಸಾಧನೆ, ಪ್ರಶಸ್ತಿ & ಕುಟುಂಬ ಹೆಮ್ಮೆ`,
            mr: `मोठे शैक्षणिक-क्रीडा यश व कुटुंब गौरव`,
            hi: `प्रमुख उपलब्धि, सम्मान एवं परिवार का गौरव`,
            te: `విజయ శిఖరాలు మరియు కుటుంబ ఆనందం`,
            ta: `சிறந்த சாதனைகள் மற்றும் குடும்பப் பெருமை`,
            en: `milestone achievements and family celebration`
          }, lang)
        : isSenior
        ? pick6({
            kn: `ಕುಟುಂಬದ ಮಂಗಳ ಕಾರ್ಯಗಳು & ಆಸ್ತಿ ಭದ್ರತೆ`,
            mr: `कौटुंबिक सोहळे व स्थावर संपत्तीची सुरक्षितता`,
            hi: `पारिवारिक मांगलिक उत्सव एवं संपत्ति सुरक्षा`,
            te: `కుటుంబ వేడుకలు మరియు ఆస్తి స్థిరత్వం`,
            ta: `குடும்ப சுப நிகழ்வுகள் மற்றும் சொத்து உறுதி`,
            en: `family celebrations and protected household reserves`
          }, lang)
        : isGenZ
        ? pick6({
            kn: `ಆರ್ಥಿಕ ಸ್ವಾವಲಂಬನೆ & ಸ್ಥಿರ ಸಂಪತ್ತು ನಿರ್ಮಾಣ`,
            mr: `आर्थिक स्वावलंबन व भक्कम गुंतवणूक`,
            hi: `आर्थिक स्वावलंबन एवं स्थायी संचय निर्माण`,
            te: `ఆర్థిక స్వావలంబన & స్థిర సంపద నిర్మాణం`,
            ta: `பொருளாதார சுதந்திரம் மற்றும் நிலையான சேமிப்பு`,
            en: `compounding savings, milestone rewards, and shared pride`
          }, lang)
        : arch.peakDomainLabel,
      22: isChildOrInfant
        ? pick6({
            kn: `ದೀರ್ಘಕಾಲದ ಬುದ್ಧಿಬಲ & ಆರೋಗ್ಯ ತೇಜಸ್ಸು`,
            mr: `चिरस्थायी बुद्धिमत्ता व सुदृढ आरोग्य`,
            hi: `दीर्घकालीन बुद्धिबल एवं तेजस्वी स्वास्थ्य`,
            te: `దీర్ఘకాలిక బుద్ధిబలం & ఆరోగ్య తేజస్సు`,
            ta: `நீண்டகால அறிவாற்றல் & ஆரோக்கிய ஒளி`,
            en: `radiant vitality and steady curiosity for years ahead`
          }, lang)
        : isMinor
        ? pick6({
            kn: `ಸ್ವತಂತ್ರ ಗುರಿ, ಪಕ್ವತೆ & ಭವಿಷ್ಯದ ತೇಜಸ್ಸು`,
            mr: `स्वयंस्पष्ट दिशा, परिपक्वता व उज्ज्वल भविष्य`,
            hi: `परिपक्व आत्मविश्वास एवं उज्ज्वल भविष्य की नींव`,
            te: `పరిపక్వ ఆత్మవిశ్వాసం మరియు ఉజ్వల భవిష్యత్తు`,
            ta: `முதிர்ந்த தன்னம்பிக்கை & ஒளிமயமான எதிர்காலம்`,
            en: `quiet maturity and clear-eyed readiness for your next decade`
          }, lang)
        : isSenior
        ? pick6({
            kn: `ಮನಃಶಾಂತಿ, ಆಧ್ಯಾತ್ಮಿಕ ತೃಪ್ತಿ & ಮಾರ್ಗದರ್ಶಕ ಗೌರವ`,
            mr: `चिरस्थायी मनःशांती व पुढच्या पिढीसाठी दीपस्तंभ`,
            hi: `चिरस्थायी शांति, सम्मान एवं मार्गदर्शक प्रकाश`,
            te: `శాశ్వత మనశ్శాంతి మరియు గౌరవప్రద మార్గదర్శనం`,
            ta: `நிரந்தர மன அமைதி & வழிகாட்டும் பெருமை`,
            en: `serene independence, family honor, and guiding wisdom`
          }, lang)
        : isGenZ
        ? pick6({
            kn: `ಸ್ವತಂತ್ರ ನಿರ್ಧಾರ ಶಕ್ತಿ & ಸೃಜನಶೀಲ ನೆಮ್ಮದಿ`,
            mr: `स्वतंत्र जीवनशैली, आर्थिक निश्चिंतता व मनःशांती`,
            hi: `पूर्ण स्वायत्तता, आर्थिक निश्चिंतता एवं सृजनशील शांति`,
            te: `సమయ-ఆర్థిక స్వేచ్ఛ & ప్రశాంత ఆత్మవిశ్వాసం`,
            ta: `நேர-பொருளாதார சுதந்திரம் & படைப்பாற்றல் நிறைவு`,
            en: `self-directed freedom, clean reserves, and unshakeable creative peace`
          }, lang)
        : pick6({
            kn: `ಸಮಗ್ರ ಸ್ವಾತಂತ್ರ್ಯ & ಶಾಶ್ವತ ಕುಟುಂಬ ನೆಮ್ಮದಿ`,
            mr: `आर्थिक व मानसिक स्वातंत्र्य आणि चिरस्थायी शांतता`,
            hi: `आर्थिक-मानसिक स्वायत्तता एवं चिरस्थायी शांति`,
            te: `ఆర్థిక-మానసిక స్వేచ్ఛ & శాశ్వత ప్రశాంతత`,
            ta: `முழுமையான சுதந்திரம் & நிரந்தர குடும்ப அமைதி`,
            en: `lasting autonomy, protected health, and unhurried peace`
          }, lang),
    };
    const ageDomainPhrase = ageDomainByCh[chNum] || arch.peakDomainLabel;

    const p1FocusByCh: Record<number, Record<0 | 1 | 2 | 3, Record<SixLang, string>>> = {
      19: {
        0: {
          kn: `${n(yr)}ನೇ ವರ್ಷವು ${scoreTone} ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಮನೆಯ (${ageDomainPhrase}) ಹಳೆಯ ಗೊಂದಲವನ್ನು ತೆರವುಗೊಳಿಸುತ್ತದೆ.`,
          mr: `${n(yr)} हे वर्ष ${scoreTone} तुमच्या दैनंदिन आयुष्यातील (${ageDomainPhrase}) जुना गोंधळ दूर करते.`,
          hi: `वर्ष ${n(yr)} ${scoreTone} आपके जीवन में '${ageDomainPhrase}' से पुराने बिखराव को समेटता है।`,
          te: `${n(yr)}వ ఏడాది ${scoreTone} మీ దైనందిన జీవితంలో '${ageDomainPhrase}' పాత గందరగోళాన్ని తొలగిస్తుంది.`,
          ta: `${n(yr)}-ம் ஆண்டு ${scoreTone} உங்கள் வாழ்வில் '${ageDomainPhrase}' பழைய குழப்பத்தை நீக்குகிறது.`,
          en: `Moving through ${yr} (${scoreTone}), your chart channels ${ageDomainPhrase} directly toward calmer, cleaner structure.`
        },
        1: {
          kn: `${ctx.currentMahadasha} ದಶಾ ಹಾದಿಯಲ್ಲಿ ${n(yr)}ನೇ ವರ್ಷ (${n(score)}%) ನಿಮ್ಮ ${n(arch.weakestHouseNum)}ನೇ ಭಾವದ (${arch.weakestDomainLabel}) ಒತ್ತಡವನ್ನು ಶಿಸ್ತಿಗೆ ತರುತ್ತದೆ.`,
          mr: `${ctx.currentMahadasha} दशेमध्ये ${n(yr)} हे वर्ष (${n(score)}%) तुमच्या ${n(arch.weakestHouseNum)}व्या भावाचा (${arch.weakestDomainLabel}) ताण हलका करते.`,
          hi: `${ctx.currentMahadasha} दशा में वर्ष ${n(yr)} (${n(score)}%) आपके ${n(arch.weakestHouseNum)}वें भाव (${arch.weakestDomainLabel}) का दबाव संतुलित करता है।`,
          te: `${ctx.currentMahadasha} దశలో ${n(yr)}వ ఏడాది (${n(score)}%) మీ ${n(arch.weakestHouseNum)}వ స్థాన (${arch.weakestDomainLabel}) ఒత్తిడిని తగ్గిస్తుంది.`,
          ta: `${ctx.currentMahadasha} தசையில் ${n(yr)}-ம் ஆண்டு (${n(score)}%) உங்கள் ${n(arch.weakestHouseNum)}-ம் இட (${arch.weakestDomainLabel}) அழுத்தத்தைச் சீராக்குகிறது.`,
          en: `Under ${ctx.currentMahadasha} Dasha, ${yr} (${score}%) reinforces your softer ${arch.weakestDomainLabel} sector so basics hold.`
        },
        2: {
          kn: `ಯೋಗಿ ${ctx.yogiPlanetName} ಹಾಗೂ ${ctx.lagnaRashiName} ಲಗ್ನದ ${n(savByHouse[1])} ಬಿಂದುಗಳ ನೆರವಿನಿಂದ ${n(yr)}ರಲ್ಲಿ (${n(score)}%) ಪ್ರಮುಖ ವೇಳಾಪಟ್ಟಿ ನಿಚ್ಚಳವಾಗುತ್ತದೆ.`,
          mr: `योगी ${ctx.yogiPlanetName} आणि ${ctx.lagnaRashiName} लग्नाच्या ${n(savByHouse[1])} गुणांच्या मदतीने ${n(yr)} मध्ये (${n(score)}%) वेळापत्रक सुसूत्र होते.`,
          hi: `योगी ${ctx.yogiPlanetName} और ${ctx.lagnaRashiName} लग्न के ${n(savByHouse[1])} बिंदुओं के सहारे ${n(yr)} (${n(score)}%) आपकी दिनचर्या सधती है।`,
          te: `యోగి ${ctx.yogiPlanetName} మరియు ${ctx.lagnaRashiName} లగ్నంలోని ${n(savByHouse[1])} బిందువుల సహాయంతో ${n(yr)}లో (${n(score)}%) స్థిరత్వం ఏర్పడుతుంది.`,
          ta: `யோகி ${ctx.yogiPlanetName} மற்றும் ${ctx.lagnaRashiName} லக்னத்தின் ${n(savByHouse[1])} பரல்களால் ${n(yr)}-ல் (${n(score)}%) சீரான ஒழுங்கு உருவாகிறது.`,
          en: `Backed by ${savByHouse[1]} Lagna bindus and Yogi ${ctx.yogiPlanetName}, ${yr} turns scattered obligations into simple weekly control.`
        },
        3: {
          kn: `ಬೀಸುವ ಗಾಳಿಯಲ್ಲಿ ಚದುರಿದ ಎಲೆಗಳನ್ನು ಗುಡಿಸಿ ಅಂಗಳ ಸ್ವಚ್ಛಗೊಳಿಸುವಂತೆ, ${n(yr)} (${n(score)}%) ಅನಗತ್ಯ ಚಿಂತೆಗಳನ್ನು ದೂರ ಸರಿಸುತ್ತದೆ.`,
          mr: `अंगण स्वच्छ करावे, तसे ${n(yr)} हे वर्ष (${n(score)}%) आयुष्यातून नको असलेला गोंधळ बाजूला सारून शांतता आणते.`,
          hi: `आंगन बुहारने की भांति वर्ष ${n(yr)} (${n(score)}%) आपके समय से अनावश्यक उलझन हटाकर स्पष्टता लाता है।`,
          te: `వాకిలిని శుభ్రం చేసినట్లుగా ${n(yr)} (${n(score)}%) మీ జీవితంలోని అనవసర చిక్కులను తొలగిస్తుంది.`,
          ta: `முற்றத்தைச் சுத்தம் செய்வது போல் ${n(yr)} (${n(score)}%) தேவையற்ற மனச்சுமைகளை விலக்கித் தெளிவு தருகிறது.`,
          en: `Clearing a cluttered courtyard comes before planting—${yr} trims energy drains cleanly across ${ageDomainPhrase}.`
        }
      },
      20: {
        0: {
          kn: `${n(yr)}ರಲ್ಲಿ ನಿಮ್ಮ ಕುಂಡಲಿಯು ${scoreTone} '${ageDomainPhrase}' ಕ್ಷೇತ್ರವನ್ನು ದೊಡ್ಡ ವೇದಿಕೆ ಮತ್ತು ಹೊಸ ಪರಿಚಯಗಳಿಗೆ ತೆರೆಯುತ್ತದೆ.`,
          mr: `${n(yr)} मध्ये तुमची कुंडली ${scoreTone} '${ageDomainPhrase}' क्षेत्राला मोठ्या संधी व नव्या ओळखी मिळवून देते.`,
          hi: `${n(yr)} में आपकी कुंडली ${scoreTone} '${ageDomainPhrase}' को नए मंच और बड़े अवसरों से जोड़ती है।`,
          te: `${n(yr)}లో మీ జాతకం ${scoreTone} '${ageDomainPhrase}' విభాగాన్ని పెద్ద వేదికపైకి మరియు కొత్త అవకాశాల వైపు నడిపిస్తుంది.`,
          ta: `${n(yr)}-ல் உங்கள் ஜாதகம் ${scoreTone} '${ageDomainPhrase}' துறையைப் புதிய உயர்வுக்கும் பெரிய தொடர்புகளுக்கும் திறக்கிறது.`,
          en: `Entering ${yr} (${scoreTone}), momentum lifts ${ageDomainPhrase} into broader visibility and rewarding alliances.`
        },
        1: {
          kn: `${n(ctx.bhuktiEndDate)}ರ ಭುಕ್ತಿ ತಿರುವಿನ ಬಲವು ${n(yr)}ರಲ್ಲಿ (${n(score)}%) ನಿಂತಿದ್ದ ಮಾತುಕತೆಗಳಿಗೆ ದ್ವಿಗುಣ ವೇಗ ತಂದುಕೊಡುತ್ತದೆ.`,
          mr: `${n(ctx.bhuktiEndDate)} च्या बदलत्या दशेचा वेग ${n(yr)} मध्ये (${n(score)}%) प्रलंबित कामांना दुप्पट गती देतो.`,
          hi: `${n(ctx.bhuktiEndDate)} के दशा मोड़ से प्राप्त गति वर्ष ${n(yr)} (${n(score)}%) में लंबित योजनाओं को तेज़ करती है।`,
          te: `${n(ctx.bhuktiEndDate)} నాటి దశా మార్పు బలం ${n(yr)}లో (${n(score)}%) నిలిచిపోయిన పనులకు రెట్టింపు వేగాన్ని ఇస్తుంది.`,
          ta: `${n(ctx.bhuktiEndDate)} புக்தி மாற்றத்தின் பலம் ${n(yr)}-ல் (${n(score)}%) தேங்கியிருந்த முயற்சிகளுக்கு இரட்டிப்பு வேகம் தருகிறது.`,
          en: `Riding past the ${ctx.bhuktiEndDate} Bhukti shift, ${yr} (${score}%) accelerates conversations that previously crept slowly.`
        },
        2: {
          kn: `ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಸ್ಥಾನದ ಬಲ ಹಾಗೂ ಯೋಗಿ ${ctx.yogiPlanetName} ಒಟ್ಟಾಗಿ ${n(yr)}ರಲ್ಲಿ (${n(score)}%) ಗೌರವದ ಪಾತ್ರವನ್ನು ನೀಡುತ್ತವೆ.`,
          mr: `तुमच्या ${n(arch.peakHouseNum)}व्या भावाची ताकद व योगी ${ctx.yogiPlanetName} मिळून ${n(yr)} मध्ये (${n(score)}%) मानाचे स्थान देतात.`,
          hi: `आपके ${n(arch.peakHouseNum)}वें भाव की शक्ति और योगी ${ctx.yogiPlanetName} मिलकर ${n(yr)} (${n(score)}%) में सम्मानजनक भूमिका रचते हैं।`,
          te: `మీ ${n(arch.peakHouseNum)}వ స్థాన బలం మరియు యోగి ${ctx.yogiPlanetName} కలిసి ${n(yr)}లో (${n(score)}%) ఉన్నత గుర్తింపును ఇస్తాయి.`,
          ta: `உங்கள் ${n(arch.peakHouseNum)}-ம் இட பலமும் யோகி ${ctx.yogiPlanetName}-ம் இணைந்து ${n(yr)}-ல் (${n(score)}%) கௌரவமான பொறுப்பைத் தருகின்றன.`,
          en: `Fusing Yogi ${ctx.yogiPlanetName} with peak House ${arch.peakHouseNum} strength converts steady craft into visible authority across ${yr}.`
        },
        3: {
          kn: `ದೋಣಿಗೆ ಸರಿಯಾದ ಗಾಳಿ ಸಿಕ್ಕ ಕ್ಷಣ ತೀರ ಹತ್ತಿರವಾಗುವಂತೆ, ${n(yr)} (${n(score)}%) ನಿಮ್ಮ ಆಲೋಚನೆಗಿಂತ ದೊಡ್ಡ ವೇದಿಕೆ ತರುತ್ತದೆ.`,
          mr: `होडीला अनुकूल वारा मिळताच ती वेगाने पुढे जाते, तसे ${n(yr)} (${n(score)}%) तुमच्या कल्पनेपेक्षा मोठी संधी आणते.`,
          hi: `नाव को अनुकूल पवन मिलते ही जैसे किनारा निकट आ जाता है, वर्ष ${n(yr)} (${n(score)}%) आपकी उम्मीद से बड़ा अवसर लाता है।`,
          te: `పడవకు అనుకూల గాలి తగిలినట్లుగా, ${n(yr)} (${n(score)}%) మీ ఊహ కంటే పెద్ద అవకాశాన్ని అందిస్తుంది.`,
          ta: `படகிற்குச் சாதகக் காற்று கிடைப்பது போல், ${n(yr)} (${n(score)}%) உங்கள் எதிர்பார்ப்பை விடப் பெரிய வாய்ப்பைத் தருகிறது.`,
          en: `When harbor wind fills full sails, hesitation fades—${yr} (${score}%) invites you onto a larger stage you earned calmly.`
        }
      },
      21: {
        0: {
          kn: `${n(yr)}–${n(yrNext)}ರ ಅವಧಿಯಲ್ಲಿ (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) '${ageDomainPhrase}' ಕನಸುಗಳು ಕಲ್ಲು-ಮಣ್ಣಿನ ಸ್ಥಿರ ವಾಸ್ತವವಾಗುತ್ತವೆ.`,
          mr: `${n(yr)}–${n(yrNext)} या टप्प्यात (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) '${ageDomainPhrase}' चे संकल्प प्रत्यक्ष वास्तवात उतरतात.`,
          hi: `${n(yr)}–${n(yrNext)} के चरण में (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) '${ageDomainPhrase}' से जुड़े संकल्प ठोस आकार लेते हैं।`,
          te: `${n(yr)}–${n(yrNext)} మధ్యకాలంలో (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) '${ageDomainPhrase}' ఆశయాలు నిజమైన ఆస్తులుగా, వేడుకగా మారతాయి.`,
          ta: `${n(yr)}–${n(yrNext)} காலகட்டத்தில் (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) '${ageDomainPhrase}' இலக்குகள் நிலையான பலனாக மாறும்.`,
          en: `Peaking at ${y3ScoreLo}–${y3ScoreHi}% across ${yr}–${yrNext}, ${ageDomainPhrase} turns quiet patience into tangible household milestones.`
        },
        1: {
          kn: `೪ನೇ ಗೃಹಾಧಿಪತಿ ${ext.house4Info.lordName} (${ext.house4Info.placedRashi}) ಹಾಗೂ ೨ನೇ ಧನ ಬಲ (${n(savByHouse[2])}) ${n(yr)}–${n(yrNext)}ರಲ್ಲಿ ಕುಟುಂಬ ಶ್ರೇಯಸ್ಸನ್ನು ಕಟ್ಟುತ್ತವೆ.`,
          mr: `चतुर्थेश ${ext.house4Info.lordName} (${ext.house4Info.placedRashi}) आणि धन बल (${n(savByHouse[2])}) ${n(yr)}–${n(yrNext)} मध्ये कुटुंबाचे सौख्य वाढवतात.`,
          hi: `चतुर्थेश ${ext.house4Info.lordName} (${ext.house4Info.placedRashi}) एवं धन बल (${n(savByHouse[2])}) ${n(yr)}–${n(yrNext)} में पारिवारिक समृद्धि बढ़ाते हैं।`,
          te: `చతుర్థాధిపతి ${ext.house4Info.lordName} (${ext.house4Info.placedRashi}) మరియు ధన బలం (${n(savByHouse[2])}) ${n(yr)}–${n(yrNext)}లో కుటుంబ శ్రేయస్సును ఇస్తాయి.`,
          ta: `4-ம் அதிபதி ${ext.house4Info.lordName} (${ext.house4Info.placedRashi}) மற்றும் தன பலம் (${n(savByHouse[2])}) ${n(yr)}–${n(yrNext)}-ல் குடும்ப வளத்தைக் கூட்டும்.`,
          en: `Blending 4th lord ${ext.house4Info.lordName} (${ext.house4Info.placedRashi}) with ${savByHouse[2]} wealth bindus anchors durable assets across ${yr}–${yrNext}.`
        },
        2: {
          kn: `${n(savByHouse[10])} ಕರ್ಮ ಬಿಂದುಗಳು ಮತ್ತು ${n(savByHouse[7])} ಸೌಹಾರ್ದ ಬಿಂದುಗಳು ${n(yr)}–${n(yrNext)}ರಲ್ಲಿ (${n(score)}%) ವೃತ್ತಿ-ಗೃಹ ಸಮತೋಲನ ತರುತ್ತವೆ.`,
          mr: `${n(savByHouse[10])} कर्म व ${n(savByHouse[7])} सलोख्याचे गुण ${n(yr)}–${n(yrNext)} मध्ये (${n(score)}%) काम आणि घराचा सुंदर मेळ घालतात.`,
          hi: `${n(savByHouse[10])} कर्म बिंदू और ${n(savByHouse[7])} सामंजस्य बिंदू ${n(yr)}–${n(yrNext)} (${n(score)}%) में कार्य व परिवार का श्रेष्ठ संतुलन देते हैं।`,
          te: `${n(savByHouse[10])} కర్మ మరియు ${n(savByHouse[7])} సౌహార్ద బిందువులు ${n(yr)}–${n(yrNext)}లో (${n(score)}%) అద్భుత సమతుల్యతను తెస్తాయి.`,
          ta: `${n(savByHouse[10])} தொழில் மற்றும் ${n(savByHouse[7])} ஒற்றுமைப் பரல்கள் ${n(yr)}–${n(yrNext)}-ல் (${n(score)}%) இல்லறமும் தொழிலும் சிறக்க வைக்கின்றன.`,
          en: `Combining House 10 (${savByHouse[10]} bindus) and House 7 (${savByHouse[7]} bindus) makes ${yr}–${yrNext} a golden ridge of stability.`
        },
        3: {
          kn: `ದೀರ್ಘಕಾಲ ಬೆವರು ಸುರಿಸಿದ ತೋಟದಲ್ಲಿ ಫಲ ಕೊಯ್ಯುವ ಸುಗ್ಗಿಯಂತೆ ${n(yr)}–${n(yrNext)} (${n(score)}%) ಮನೆಮಂದಿಯ ಮುಖದಲ್ಲಿ ನಗು ಅರಳಿಸುತ್ತದೆ.`,
          mr: `अनेक महिने कष्ट घेतलेल्या शेतात पीक बहरावे, तसे ${n(yr)}–${n(yrNext)} (${n(score)}%) घरात आनंदाचा सुकाळ आणते.`,
          hi: `लंबे परिश्रम के बाद जैसे उपवन में फल लगते हैं, वैसे ही ${n(yr)}–${n(yrNext)} (${n(score)}%) पूरे परिवार में सुख-उत्सव लाता है।`,
          te: `ఎంతో కష్టపడి పెంచిన తోటలో పంట చేతికి వచ్చినట్లు, ${n(yr)}–${n(yrNext)} (${n(score)}%) కుటుంబంలో ఆనందాన్ని నింపుతుంది.`,
          ta: `நீண்ட உழைப்பிற்குப் பின் அறுவடை செழிப்பது போல், ${n(yr)}–${n(yrNext)} (${n(score)}%) குடும்பத்தில் மகிழ்ச்சி பூக்கச் செய்கிறது.`,
          en: `After steady seasons of watering roots underground, ${yr}–${yrNext} harvests shared celebrations and lasting relief.`
        }
      },
      22: {
        0: {
          kn: `ಐದನೇ ವರ್ಷದ ದಿಗಂತದಲ್ಲಿ (${n(yr)} — ${scoreTone}) '${ageDomainPhrase}' ನಿಮ್ಮ ಬದುಕಿಗೆ ಶಾಶ್ವತ ನೆಮ್ಮದಿಯ ನೆಲೆ ತಲುಪುತ್ತದೆ.`,
          mr: `पाचव्या वर्षाअखेरीस (${n(yr)} — ${scoreTone}) तुमच्या दैनंदिन आयुष्यातील (${ageDomainPhrase}) वाटचाल शांत प्रतिष्ठेपर्यंत पोहोचते.`,
          hi: `पांचवें वर्ष तक (${n(yr)} — ${scoreTone}) आपके जीवन में '${ageDomainPhrase}' की यात्रा स्थायी गरिमा एवं शांति प्राप्त करती है।`,
          te: `ఐదవ ఏడాది నాటికి (${n(yr)} — ${scoreTone}) మీ దైనందిన జీవితంలో '${ageDomainPhrase}' ప్రయాణం శాశ్వత గౌరవాన్ని చేరుకుంటుంది.`,
          ta: `ஐந்தாம் ஆண்டில் (${n(yr)} — ${scoreTone}) உங்கள் பயணம் '${ageDomainPhrase}' மூலம் நிரந்தர நிறைவை எட்டுகிறது.`,
          en: `Arriving at ${yr} (${scoreTone}), five years of steady growth anchor ${ageDomainPhrase} in quiet dignity.`
        },
        1: {
          kn: `ನಿಮ್ಮ ${ctx.lagnaRashiName}–${ctx.moonRashiName} ಹಾಗೂ ${ctx.nakshatraName} ಚೈತನ್ಯವು ${n(yr)}ರಲ್ಲಿ ಇತರರಿಗೂ ನೆರಳು ಕೊಡುವ ಎತ್ತರದಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ.`,
          mr: `तुमचे ${ctx.lagnaRashiName}–${ctx.moonRashiName} व ${ctx.nakshatraName} बळ ${n(yr)} मध्ये इतरांना आधार देणाऱ्या स्थानावर नेते.`,
          hi: `आपकी ${ctx.lagnaRashiName}–${ctx.moonRashiName} और ${ctx.nakshatraName} शक्ति वर्ष ${n(yr)} में आपको दूसरों के लिए संबल बनाती है।`,
          te: `మీ ${ctx.lagnaRashiName}–${ctx.moonRashiName} మరియు ${ctx.nakshatraName} బలం ${n(yr)}లో ఇతరులకు అండగా నిలిచే స్థానాన్ని ఇస్తాయి.`,
          ta: `உங்கள் ${ctx.lagnaRashiName}–${ctx.moonRashiName} மற்றும் ${ctx.nakshatraName} ஆற்றல் ${n(yr)}-ல் பிறருக்கு வழிகாட்டும் உயரத்தைத் தருகிறது.`,
          en: `By ${yr}, your ${ctx.lagnaRashiName}–${ctx.moonRashiName} balance stands firm enough to shelter younger lives around you.`
        },
        2: {
          kn: `${n(savByHouse[1])} ಲಗ್ನ ಬಲ ಮತ್ತು ${n(savByHouse[11])} ಲಾಭ ಬಲದ ಫಲವಾಗಿ ${n(yr)}ರಲ್ಲಿ ಸಮಯ ಹಾಗೂ ಹಣದ ಸ್ವಾತಂತ್ರ್ಯ ಕೈಗೂಡುತ್ತದೆ.`,
          mr: `${n(savByHouse[1])} लग्न बल व ${n(savByHouse[11])} लाभ बलामुळे ${n(yr)} मध्ये वेळ आणि पैशाचे खरे स्वातंत्र्य लाभते.`,
          hi: `${n(savByHouse[1])} लग्न बल एवं ${n(savByHouse[11])} लाभ बल के योग से वर्ष ${n(yr)} में समय और धन की स्वतंत्रता मिलती है।`,
          te: `${n(savByHouse[1])} లగ్న బలం మరియు ${n(savByHouse[11])} లాభ బలం వల్ల ${n(yr)}లో ఆర్థిక మరియు సమయ స్వేచ్ఛ లభిస్తాయి.`,
          ta: `${n(savByHouse[1])} லக்ன பலமும் ${n(savByHouse[11])} லாப பலமும் இணைந்து ${n(yr)}-ல் நேரச் சுதந்திரமும் மன அமைதியும் தருகின்றன.`,
          en: `Backed by ${savByHouse[1]} Lagna and ${savByHouse[11]} Gains bindus, ${yr} replaces chronic hurry with real autonomy.`
        },
        3: {
          kn: `ದೂರದ ಶಿಖರ ಏರಿ ನಿಂತಾಗ ಕಾಣುವ ಪ್ರಶಾಂತ ದೃಶ್ಯದಂತೆ, ${n(yr)} (${n(score)}%) ಹಿಂದಿನ ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೂ ನೆಮ್ಮದಿಯ ಉತ್ತರ ಕೊಡುತ್ತದೆ.`,
          mr: `शिखरावरून दिसणाऱ्या शांत दृश्यासारखे ${n(yr)} हे वर्ष (${n(score)}%) मागील सर्व प्रश्नांचे समाधान देणारे ठरते.`,
          hi: `ऊंचे पर्वत शिखर से दिखने वाले शांत दृश्य की भांति, वर्ष ${n(yr)} (${n(score)}%) हर बीते प्रश्न को संतोषजनक उत्तर देता है।`,
          te: `శిఖరం పైనుండి కనిపించే ప్రశాంత దృశ్యంలా, ${n(yr)} (${n(score)}%) గతంలోని అన్ని సందేహాలకు తృప్తికర సమాధానం ఇస్తుంది.`,
          ta: `மலை உச்சியிலிருந்து தெரியும் அமைதியான காட்சி போல், ${n(yr)} (${n(score)}%) கடந்த காலக் கேள்விகளுக்கு முழுமையான விடை தருகிறது.`,
          en: `At ${yr}'s ridge crest (${score}%), looking backward turns old confusion into quiet gratitude.`
        }
      }
    };

    const yearSpecificP2: Record<number, Record<0 | 1 | 2 | 3, Record<SixLang, string>>> = {
      19: {
        0: {
          kn: `${n(yr)}ರಲ್ಲಿ (${n(score)}%) ${ctx.lagnaRashiName} ಲಗ್ನ ಮತ್ತು ${ctx.currentMahadasha} ದಶೆಯಡಿ ಗಲಿಬಿಲಿ ಬೆಳವಣಿಗೆಗಿಂತ ಬೇಡದ ಹೊರೆ ಇಳಿಸಿ '${arch.weakestDomainLabel}' ಬಲಪಡಿಸುವುದೇ ದೊಡ್ಡ ಲಾಭ.`,
          mr: `${n(yr)} मध्ये (${n(score)}%) ${ctx.lagnaRashiName} लग्न व ${ctx.currentMahadasha} दशेत धावपळीपेक्षा अनावश्यक ओझे उतरवून '${arch.weakestDomainLabel}' भक्कम करणे हाच मोठा विजय ठरेल.`,
          hi: `${n(yr)} (${n(score)}%) में ${ctx.lagnaRashiName} लग्न एवं ${ctx.currentMahadasha} दशा के तहत व्यर्थ भार घटाकर '${arch.weakestDomainLabel}' सहेजना ही बड़ी उपलब्धि है।`,
          te: `${n(yr)}లో (${n(score)}%) ${ctx.lagnaRashiName} లగ్నం మరియు ${ctx.currentMahadasha} దశలో అనవసర భారాన్ని తగ్గించి '${arch.weakestDomainLabel}' స్థిరపరచడమే పెద్ద విజయం.`,
          ta: `${n(yr)}-ல் (${n(score)}%) ${ctx.lagnaRashiName} லக்னம் மற்றும் ${ctx.currentMahadasha} தசையில் தேவையற்ற சுமையைக் குறைத்து '${arch.weakestDomainLabel}' சீரமைப்பதே பெரிய வெற்றி.`,
          en: `Under ${ctx.currentMahadasha} for ${ctx.lagnaRashiName} Lagna, Year 1 (${yr}) prioritizes pruning over noisy hustle—fortifying ${arch.weakestDomainLabel} stops quiet leaks early.`
        },
        1: {
          kn: `ನಿಮ್ಮ ${ctx.shaniTransitRashi} ಶನಿ ಸಂಚಾರದ ${n(ctx.shaniTransitSav)} ಬಿಂದುಗಳು ${n(yr)}ರಲ್ಲಿ ತಾಳ್ಮೆಯ ಅಭ್ಯಾಸ ಹಾಗೂ ಕ್ರಮಬದ್ಧ ಲೆಕ್ಕಪತ್ರಕ್ಕೆ ಉತ್ತಮ ಪ್ರತಿಫಲ ನೀಡುತ್ತವೆ.`,
          mr: `${ctx.shaniTransitRashi} मधील शनीचे ${n(ctx.shaniTransitSav)} गुण ${n(yr)} मध्ये वेळेचे नियोजन आणि अचूक हिशोबाला थेट फळ देतात.`,
          hi: `${ctx.shaniTransitRashi} में शनि के ${n(ctx.shaniTransitSav)} बिंदू वर्ष ${n(yr)} में अनुशासित दिनचर्या और स्वच्छ लेखा-जोखा रखने पर लाभ देते हैं।`,
          te: `${ctx.shaniTransitRashi} లోని శని ${n(ctx.shaniTransitSav)} బిందువులు ${n(yr)}లో క్రమబద్ధమైన ప్రణాళికకు మంచి ఫలితాలిస్తాయి.`,
          ta: `${ctx.shaniTransitRashi} சனியின் ${n(ctx.shaniTransitSav)} பரல்கள் ${n(yr)}-ல் திட்டமிட்ட ஒழுங்கிற்கு உடனடிப் பலன் தருகின்றன.`,
          en: `Operating on Saturn's ${ctx.shaniTransitSav}-bindu steadiness inside ${ctx.shaniTransitRashi}, ${yr} turns crisp habits into peace.`
        },
        2: {
          kn: `${n(savByHouse[6])} ಆರೋಗ್ಯ-ಶಿಸ್ತು ಬಿಂದುಗಳು ಹಾಗೂ ${n(savByHouse[1])} ಲಗ್ನ ಬಿಂದುಗಳು ${n(yr)}ರಲ್ಲಿ ನಿಮ್ಮ ನಿಯಮಿತ ವೇಳಾಪಟ್ಟಿಯನ್ನು ರಕ್ಷಿಸುತ್ತವೆ.`,
          mr: `षष्ठ स्थानाचे ${n(savByHouse[6])} व लग्न स्थानाचे ${n(savByHouse[1])} गुण ${n(yr)} मध्ये तुमच्या रोजच्या वेळापत्रकाचे रक्षण करतात.`,
          hi: `षष्ठ भाव के ${n(savByHouse[6])} और लग्न के ${n(savByHouse[1])} बिंदू वर्ष ${n(yr)} में आपकी सुव्यवस्थित दिनचर्या की रक्षा करते हैं।`,
          te: `6వ స్థాన ${n(savByHouse[6])} బిందువులు మరియు లగ్న ${n(savByHouse[1])} బిందువులు ${n(yr)}లో మీ స్థిరత్వాన్ని కాపాడుతాయి.`,
          ta: `6-ம் இடத்தின் ${n(savByHouse[6])} பரல்களும் லக்னத்தின் ${n(savByHouse[1])} பரல்களும் ${n(yr)}-ல் உங்கள் ஒழுங்கைப் பாதுகாக்கின்றன.`,
          en: `Balancing House 6 discipline (${savByHouse[6]}) with House 1 steadiness (${savByHouse[1]}) turns ${yr} into clean recalibration.`
        },
        3: {
          kn: `ಬೀಜ ಬಿತ್ತುವ ಮುನ್ನ ಕಳೆ ತೆಗೆದ ರೈತನಂತೆಯೇ, ${n(yr)}ರ ಶಾಂತ ಶುದ್ಧೀಕರಣ ಮುಂದಿನ ನಾಲ್ಕು ವರ್ಷಗಳ ಫಸಲನ್ನು ಕಾಪಾಡುತ್ತದೆ.`,
          mr: `पेरणीपूर्वी तण काढणाऱ्या शेतकऱ्याप्रमाणे ${n(yr)} मधील शांत स्वच्छता पुढील चार वर्षांचे पीक सुरक्षित ठेवते.`,
          hi: `बुवाई से पहले खेत संवारने की तरह ${n(yr)} की शांत व्यवस्था आगामी चार वर्षों की उपज सुरक्षित करती है।`,
          te: `విత్తనం వేసే ముందు కలుపు తీసినట్లు, ${n(yr)}లో చేసే ప్రక్షాళన రాబోయే నాలుగేళ్ల పంటను కాపాడుతుంది.`,
          ta: `விதைப்பதற்கு முன் களை எடுப்பது போல் ${n(yr)}-ன் சீரமைப்பு அடுத்த நான்கு ஆண்டுகளின் அறுவடையைக் காக்கும்.`,
          en: `Weeding orchard rows first protects four harvests ahead—never resent how quiet ${yr}'s cleanup looks.`
        }
      },
      20: {
        0: {
          kn: `${n(yr)}ರಲ್ಲಿ (${n(score)}%) ನಿಮ್ಮ ${ctx.lagnaRashiName}–${ctx.nakshatraName} ಚಾರ್ಟ್ ಕಟ್ಟಿದ ಅಡಿಪಾಯವು ${ctx.guruTransitRashi} ಗುರು ಹಾಗೂ ಯೋಗಿ ${ctx.yogiPlanetName} ಬಲದಿಂದ ದೊಡ್ಡ ಅವಕಾಶ ತರುತ್ತದೆ.`,
          mr: `${n(yr)} मध्ये (${n(score)}%) तुमच्या ${ctx.lagnaRashiName}–${ctx.nakshatraName} पायाला ${ctx.guruTransitRashi} गुरू व योगी ${ctx.yogiPlanetName} कडून मोठ्या संधी मिळतात.`,
          hi: `${n(yr)} (${n(score)}%) में आपकी ${ctx.lagnaRashiName}–${ctx.nakshatraName} नींव को ${ctx.guruTransitRashi} बृहस्पति व योगी ${ctx.yogiPlanetName} से प्रत्यक्ष अवसर मिलते हैं।`,
          te: `${n(yr)}లో (${n(score)}%) మీ ${ctx.lagnaRashiName}–${ctx.nakshatraName} పునాదికి ${ctx.guruTransitRashi} గురువు మరియు యోగి ${ctx.yogiPlanetName} వల్ల కొత్త అవకాశాలు వస్తాయి.`,
          ta: `${n(yr)}-ல் (${n(score)}%) உங்கள் ${ctx.lagnaRashiName}–${ctx.nakshatraName} அடித்தளத்திற்கு ${ctx.guruTransitRashi} குருவும் யோகி ${ctx.yogiPlanetName}-ம் பெரிய வாய்ப்பு தருகின்றன.`,
          en: `Across ${yr} (${score}%), foundation inside your ${ctx.lagnaRashiName}–${ctx.nakshatraName} sky converts via ${ctx.guruTransitRashi} Jupiter and Yogi ${ctx.yogiPlanetName} into visible momentum.`
        },
        1: {
          kn: `${ctx.yogiPlanetName} ಹಾಗೂ ${n(savByHouse[11])} ಲಾಭ ಬಿಂದುಗಳು ಸೇರಿ ${n(yr)}ರಲ್ಲಿ ಹೊಸ ಮೈತ್ರಿ, ಪದೋನ್ನತಿ ಅಥವಾ ಕುಟುಂಬ ಬೆಳವಣಿಗೆಯನ್ನು ತರುತ್ತವೆ.`,
          mr: `योगी ${ctx.yogiPlanetName} व लाभ भावातील ${n(savByHouse[11])} गुण मिळून ${n(yr)} मध्ये नवीन भागीदारी आणि भरभराट आणतात.`,
          hi: `योगी ${ctx.yogiPlanetName} एवं लाभ भाव के ${n(savByHouse[11])} बिंदू मिलकर ${n(yr)} में श्रेष्ठ सहयोग और प्रगति लाते हैं।`,
          te: `యోగి ${ctx.yogiPlanetName} మరియు లాభ స్థాన ${n(savByHouse[11])} బిందువులు ${n(yr)}లో నూతన భాగస్వామ్యం, అభివృద్ధి తెస్తాయి.`,
          ta: `யோகி ${ctx.yogiPlanetName} மற்றும் 11-ம் இட ${n(savByHouse[11])} பரல்கள் இணைந்து ${n(yr)}-ல் புதிய கூட்டணியும் உயர்வும் தருகின்றன.`,
          en: `Yogi ${ctx.yogiPlanetName} meeting ${savByHouse[11]} House 11 bindus makes ${yr} ideal for stepping boldly into bigger rooms.`
        },
        2: {
          kn: `${n(ctx.nowYear)}ರ ಸಂಕೋಚ ಹಿಂದೆ ಸರಿದು ${n(yr)}ರಲ್ಲಿ (${n(score)}%) ನಿಮ್ಮ ಧ್ವನಿ ಹಾಗೂ ಕೌಶಲ್ಯಕ್ಕೆ ಸ್ಪಷ್ಟ ಬೆಲೆ ಸಿಗುತ್ತದೆ.`,
          mr: `मागील संकोच मागे पडून ${n(yr)} मध्ये (${n(score)}%) तुमच्या कौशल्याला व शब्दाला योग्य वजन प्राप्त होते.`,
          hi: `पिछली झिझक दूर होकर ${n(yr)} (${n(score)}%) में आपकी योग्यता और विचार को स्पष्ट प्रतिष्ठा प्राप्त होती है।`,
          te: `పాత మొహమాటం తొలగి ${n(yr)}లో (${n(score)}%) మీ ప్రతిభకు, మాటకు స్పష్టమైన గౌరవం లభిస్తుంది.`,
          ta: `முந்தைய தயக்கம் விலகி ${n(yr)}-ல் (${n(score)}%) உங்கள் திறமைக்கும் சொல்லுக்கும் மதிப்பு கூடும்.`,
          en: `Contrast last year's hesitation with ${yr}'s clearer wind—visibility now pays twice as cleanly.`
        },
        3: {
          kn: `ಸೂರ್ಯೋದಯದ ನಂತರ ಪಕ್ಷಿಗಳು ಗೂಡು ಬಿಟ್ಟು ಹಾರುವಂತೆ, ${n(yr)}ರ ವಾತಾವರಣವು ಹೊಸ ಪ್ರಯತ್ನಕ್ಕೆ ರೆಕ್ಕೆ ನೀಡುತ್ತದೆ.`,
          mr: `सूर्योदयानंतर आकाशात झेप घेणाऱ्या पक्ष्याप्रमाणे ${n(yr)} हे वर्ष नव्या प्रयत्नांना उंच पंख देते.`,
          hi: `प्रातःकालीन आकाश में उड़ान भरते विहग की भांति ${n(yr)} आपके प्रयासों को नई ऊंचाई एवं गति देता है।`,
          te: `సూర్యోదయంతో ఎగిరే పక్షిలాగా ${n(yr)} మీ కొత్త ప్రయత్నాలకు బలమైన రెక్కలు తొడుగుతుంది.`,
          ta: `விடியலில் வானில் பறக்கும் பறவை போல் ${n(yr)} உங்கள் முயற்சிகளுக்குப் புதிய உயரத்தைத் தருகிறது.`,
          en: `Sunrise opens calm sky—step outward across ${yr} while timing naturally multiplies reach.`
        }
      },
      21: {
        0: {
          kn: `${n(yr)}–${n(yrNext)}ರ ಈ ಎರಡು ವರ್ಷದ ಗರಿಷ್ಠ ವೇಗವು (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) ${ctx.lagnaRashiName}–${ext.house4Info.lordName} ಬಲದಿಂದ '${ageDomainPhrase}' ಗುರಿಗಳನ್ನು ಶಾಶ್ವತ ನೆಲೆಗೆ ತರುತ್ತದೆ.`,
          mr: `${n(yr)}–${n(yrNext)} मधील हा उच्च टप्पा (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) ${ctx.lagnaRashiName}–${ext.house4Info.lordName} च्या बळाने '${ageDomainPhrase}' ध्येय स्थिर करतो.`,
          hi: `${n(yr)}–${n(yrNext)} का यह प्रबल चरण (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) ${ctx.lagnaRashiName}–${ext.house4Info.lordName} के संबल से '${ageDomainPhrase}' को स्थायी रूप देता है।`,
          te: `${n(yr)}–${n(yrNext)} మధ్య ఉచ్ఛ దశ (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) ${ctx.lagnaRashiName}–${ext.house4Info.lordName} బలంతో '${ageDomainPhrase}' ఆశయాలను స్థిరపరుస్తుంది.`,
          ta: `${n(yr)}–${n(yrNext)} உச்ச கட்டம் (${n(y3ScoreLo)}%–${n(y3ScoreHi)}%) ${ctx.lagnaRashiName}–${ext.house4Info.lordName} பலத்தால் '${ageDomainPhrase}' இலக்குகளை நிலைநிறுத்தும்.`,
          en: `Carrying ${y3ScoreLo}–${y3ScoreHi}% strength across ${yr}–${yrNext} under ${ctx.lagnaRashiName} and ${ext.house4Info.lordName}, multi-year patience settles into lasting stability.`
        },
        1: {
          kn: `ಲಗ್ನಾಧಿಪತಿ ${ext.house1Info.lordName} ಹಾಗೂ ಭಾಗ್ಯಾಧಿಪತಿ ${ext.house9Info.lordName} ಮೈತ್ರಿಯಿಂದ ${n(yr)}–${n(yrNext)}ರಲ್ಲಿ ಪ್ರಮುಖ ಕನಸುಗಳು ಈಡೇರುತ್ತವೆ.`,
          mr: `लग्नेश ${ext.house1Info.lordName} व भाग्येश ${ext.house9Info.lordName} यांच्या संगतीतून ${n(yr)}–${n(yrNext)} मध्ये मोठे संकल्प पूर्ण होतात.`,
          hi: `लग्नेश ${ext.house1Info.lordName} तथा भाग्येश ${ext.house9Info.lordName} के तालमेल से ${n(yr)}–${n(yrNext)} में प्रमुख उद्देश्य सिद्ध होते हैं।`,
          te: `లగ్నాధిపతి ${ext.house1Info.lordName} మరియు భాగ్యాధిపతి ${ext.house9Info.lordName} సహకారంతో ${n(yr)}–${n(yrNext)}లో కోరికలు నెరవేరుతాయి.`,
          ta: `லக்னாதிபதி ${ext.house1Info.lordName} மற்றும் பாக்கியாதிபதி ${ext.house9Info.lordName} இணைந்து ${n(yr)}–${n(yrNext)}-ல் பெரிய கனவுகளை நிறைவேற்றுகின்றன.`,
          en: `Aligning ${ext.house1Info.lordName} with 9th fortune lord ${ext.house9Info.lordName} crowns steady integrity across ${yr}–${yrNext}.`
        },
        2: {
          kn: `೪ನೇ ಗೃಹ (${n(savByHouse[4])} ಬಿಂದು) ಹಾಗೂ ೫ನೇ ಜ್ಞಾನ-ಸಂತತಿ (${n(savByHouse[5])} ಬಿಂದು) ಎರಡೂ ${n(yr)}–${n(yrNext)}ರಲ್ಲಿ ಕುಟುಂಬ ಸಂಭ್ರಮ ಹೆಚ್ಚಿಸುತ್ತವೆ.`,
          mr: `चतुर्थ स्थान (${n(savByHouse[4])} गुण) आणि पंचम स्थान (${n(savByHouse[5])} गुण) मिळून ${n(yr)}–${n(yrNext)} मध्ये कौटुंबिक आनंद द्विगुणित करतात.`,
          hi: `चतुर्थ भाव (${n(savByHouse[4])} बिंदू) तथा पंचम भाव (${n(savByHouse[5])} बिंदू) दोनों ${n(yr)}–${n(yrNext)} में पारिवारिक प्रसन्नता बढ़ाते हैं।`,
          te: `4వ స్థానం (${n(savByHouse[4])} బిందువులు) మరియు 5వ స్థానం (${n(savByHouse[5])} బిందువులు) కలిసి ${n(yr)}–${n(yrNext)}లో కుటుంబ ఆనందాన్ని పెంచుతాయి.`,
          ta: `4-ம் இடம் (${n(savByHouse[4])} பரல்கள்) மற்றும் 5-ம் இடம் (${n(savByHouse[5])} பரல்கள்) இணைந்து ${n(yr)}–${n(yrNext)}-ல் குடும்ப மகிழ்ச்சியைக் கூட்டுகின்றன.`,
          en: `Dual strength in Houses 4 (${savByHouse[4]}) and 5 (${savByHouse[5]}) creates rare harmony across home and legacy during ${yr}–${yrNext}.`
        },
        3: {
          kn: `ನದಿ ಸಮುದ್ರ ಸೇರುವಾಗ ಪ್ರವಾಹ ಶಾಂತವಾಗಿ ವಿಶಾಲವಾಗುವಂತೆ, ${n(yr)}–${n(yrNext)}ರಲ್ಲಿ ನಿಮ್ಮ ಶ್ರಮವೆಲ್ಲಾ ನೆಮ್ಮದಿಯ ತೀರ ತಲುಪುತ್ತದೆ.`,
          mr: `नदी सागराला मिळताना विशाल व शांत होते, तसेच ${n(yr)}–${n(yrNext)} मध्ये तुमच्या कष्टाचे फळ शांत समाधानाने हाती येते.`,
          hi: `नदी जैसे सागर से मिलकर विशाल और शांत हो जाती है, वैसे ही ${n(yr)}–${n(yrNext)} में आपका परिश्रम पूर्ण संतोष में फलित होता है।`,
          te: `నది సముద్రాన్ని చేరే సమయంలో ప్రశాంతమైనట్లే, ${n(yr)}–${n(yrNext)}లో మీ కష్టానికి పూర్తి ఫలితం దక్కుతుంది.`,
          ta: `நதி கடலைச் சேரும்போது அமைதியும் பரப்பும் அடைவது போல், ${n(yr)}–${n(yrNext)}-ல் உங்கள் உழைப்பு முழுமையான நிறைவைத் தரும்.`,
          en: `Where river narrows meet wide ocean calm, ${yr}–${yrNext} rewards sustained integrity with spacious household joy.`
        }
      },
      22: {
        0: {
          kn: `${n(yr)}ರ (${n(score)}%) ಐದನೇ ವರ್ಷದ ಸುತ್ತಿನಲ್ಲಿ ${ctx.lagnaRashiName}–${ctx.nakshatraName} ಚೈತನ್ಯ ಹಾಗೂ '${ageDomainPhrase}' ಸ್ಥಿರಗೊಂಡು ನೀವು ಬೇರೆಯವರಿಗೂ ಭರವಸೆಯ ದೀಪವಾಗುತ್ತೀರಿ.`,
          mr: `${n(yr)} च्या (${n(score)}%) पाचव्या वर्षात ${ctx.lagnaRashiName}–${ctx.nakshatraName} बळ आणि '${ageDomainPhrase}' भक्कम होऊन तुम्ही इतरांसाठीही आधारस्तंभ बनता.`,
          hi: `वर्ष ${n(yr)} (${n(score)}%) के पांचवें पड़ाव में ${ctx.lagnaRashiName}–${ctx.nakshatraName} एवं '${ageDomainPhrase}' सुस्थिर होकर आपको प्रकाश-स्तंभ बनाते हैं।`,
          te: `${n(yr)}వ (${n(score)}%) ఐదవ ఏడాదికి ${ctx.lagnaRashiName}–${ctx.nakshatraName} మరియు '${ageDomainPhrase}' స్థిరపడి మీరు ఇతరులకు ఆదర్శంగా నిలుస్తారు.`,
          ta: `${n(yr)}-ம் (${n(score)}%) ஐந்தாம் ஆண்டில் ${ctx.lagnaRashiName}–${ctx.nakshatraName} மற்றும் '${ageDomainPhrase}' நிலைபெற்று நீங்கள் வழிகாட்டியாவீர்கள்.`,
          en: `By Year 5 (${yr}, ${score}%), uniting ${ctx.lagnaRashiName}–${ctx.nakshatraName} maturity around ${ageDomainPhrase} turns relief into quiet leadership.`
        },
        1: {
          kn: `ದಶಾನಾಥ ${ctx.currentMahadasha} ಹಾಗೂ ${ctx.lagnaRashiName}–${ctx.nakshatraName} ಚೈತನ್ಯವು ${n(yr)}ರಲ್ಲಿ ಆರ್ಥಿಕ-ಮಾನಸಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ಮುದ್ರೆ ಒತ್ತುತ್ತದೆ.`,
          mr: `दशानाथ ${ctx.currentMahadasha} व ${ctx.lagnaRashiName}–${ctx.nakshatraName} शक्ती ${n(yr)} मध्ये आर्थिक व मानसिक स्वातंत्र्याची मोहर उमटवतात.`,
          hi: `दशानाथ ${ctx.currentMahadasha} एवं ${ctx.lagnaRashiName}–${ctx.nakshatraName} बल वर्ष ${n(yr)} में आर्थिक व मानसिक स्वतंत्रता की मुहर लगाते हैं।`,
          te: `దశానాథుడు ${ctx.currentMahadasha} మరియు ${ctx.lagnaRashiName}–${ctx.nakshatraName} బలం ${n(yr)}లో ఆర్థిక, మానసిక స్వేచ్ఛను స్థిరపరుస్తాయి.`,
          ta: `தசாநாதன் ${ctx.currentMahadasha} மற்றும் ${ctx.lagnaRashiName}–${ctx.nakshatraName} பலம் ${n(yr)}-ல் பொருளாதார, மன சுதந்திரத்தை உறுதி செய்கின்றன.`,
          en: `Uniting ${ctx.currentMahadasha} timing with ${ctx.lagnaRashiName} resilience stamps ${yr} with authentic self-command.`
        },
        2: {
          kn: `ಕೇವಲ ತುರ್ತು ಪರಿಹಾರ ಹುಡುಕುವ ಬದಲು ${n(yr)}ರಲ್ಲಿ ದೀರ್ಘಕಾಲಿಕ ಪರಂಪರೆ ಮತ್ತು ಶಾಂತ ಆರೋಗ್ಯಕ್ಕೆ ಆದ್ಯತೆ ಸಿಗುತ್ತದೆ.`,
          mr: `तात्पुरत्या तडजोडीऐवजी ${n(yr)} मध्ये दीर्घकालीन परंपरा आणि निखळ स्वास्थ्य हेच मुख्य केंद्र राहते.`,
          hi: `अस्थायी समाधानों के स्थान पर वर्ष ${n(yr)} में स्थायी विरासत एवं संतुलित स्वास्थ्य प्राथमिकता बनते हैं।`,
          te: `తాత్కాలిక సర్దుబాట్ల కంటే ${n(yr)}లో దీర్ఘకాలిక సంపద, ప్రశాంత ఆరోగ్యంపై పూర్తి దృష్టి ఉంటుంది.`,
          ta: `தற்காலிகத் தீர்வுகளை விட ${n(yr)}-ல் நீண்டகால மரபும் அமைதியான ஆரோக்கியமும் முதன்மை பெறும்.`,
          en: `Shifting cleanly from firefighting into steady stewardship defines how peaceful ${yr} feels.`
        },
        3: {
          kn: `ಐದು ವಸಂತಗಳನ್ನು ದಾಟಿದ ನಂತರ ಕಾಣುವ ಈ ಪ್ರಶಾಂತ ದೃಶ್ಯವು 'ಎಲ್ಲಾ ವಿಳಂಬಕ್ಕೂ ಒಳ್ಳೆಯ ಕಾರಣವಿತ್ತು' ಎಂಬುದನ್ನು ಸಾಬೀತುಪಡಿಸುತ್ತದೆ.`,
          mr: `पाच टप्पे पार केल्यानंतर दिसणारे हे शांत चित्र 'प्रत्येक प्रतीक्षेमागे चांगले कारण होते' हे सिद्ध करते.`,
          hi: `पांच सोपान पार कर दिखने वाला यह उज्ज्वल क्षितिज सिद्ध करता है कि 'हर धैर्यपूर्ण प्रतीक्षा सार्थक थी'।`,
          te: `ఐదు వసంతాలు దాటిన తర్వాత కనిపించే ఈ ప్రశాంత దృశ్యం 'ప్రతి ఓపికకు తగిన ఫలితం ఉంది' అని నిరూపిస్తుంది.`,
          ta: `ஐந்து ஆண்டுப் பயணத்திற்குப் பிறகு காணும் இந்த அமைதி 'ஒவ்வொரு காத்திருப்பிற்கும் நல்ல காரணம் இருந்தது' என உணர்த்தும்.`,
          en: `Five steady rings around the tree prove why slowing down early allowed your tallest canopy to stand windproof in ${yr}.`
        }
      }
    };

    const yearRefl: Record<number, Record<0 | 1 | 2 | 3, Record<SixLang, string>>> = {
      19: {
        0: {
          kn: `${n(yr)}ರ ಸಾರ: ಕೇವಲ ೨ ಮುಖ್ಯ ಗುರಿಗಳನ್ನು ಉಳಿಸಿಕೊಂಡು ಉಳಿದ ಗೊಂದಲ ಕೈಬಿಡಿ.`,
          mr: `${n(yr)} चे सूत्र: केवळ २ मुख्य ध्येये ठेवून बाकी अनावश्यक पसारा बाजूला सारा.`,
          hi: `${n(yr)} का नियम: केवल २ मुख्य लक्ष्य रखकर अतिरिक्त भटकाव सहज छोड़ दें।`,
          te: `${n(yr)} సూత్రం: కేవలం 2 ముఖ్య లక్ష్యాలను ఎంచుకుని మిగిలిన గందరగోళాన్ని వదిలేయండి.`,
          ta: `${n(yr)} விதி: இரண்டு முக்கிய இலக்குகளை மட்டும் வைத்து மற்ற சுமைகளை விலக்குங்கள்.`,
          en: `Anchor ${yr}: Simplify ruthlessly down to two core priorities.`
        },
        1: {
          kn: `ಶಿಸ್ತಿನ ಹೆಜ್ಜೆ: ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ ನಿಮ್ಮ '${arch.weakestDomainLabel}' ಅಂಶಕ್ಕೆ ೧೫ ನಿಮಿಷ ಮೀಸಲಿಡಿ.`,
          mr: `शिस्तीचा सराव: रोज सकाळी '${arch.weakestDomainLabel}' मजबूत करण्यासाठी १५ मिनिटे द्या.`,
          hi: `दैनिक अभ्यास: प्रतिदिन '${arch.weakestDomainLabel}' सुदृढ़ करने हेतु १५ शांत मिनट दें।`,
          te: `క్రమశిక్షణ: ప్రతిరోజూ '${arch.weakestDomainLabel}' మెరుగుదలకు 15 నిమిషాలు కేటాయించండి.`,
          ta: `தினசரிப் படி: ஒவ்வொரு நாளும் '${arch.weakestDomainLabel}' வலுப்படுத்த 15 நிமிடம் ஒதுக்குங்கள்.`,
          en: `Foundation Habit: Spend fifteen steady minutes weekly fortifying ${arch.weakestDomainLabel}.`
        },
        2: {
          kn: `${n(yr)}ರಲ್ಲಿ ತೆಗೆದುಕೊಂಡ ಶಾಂತ ನಿರ್ಧಾರವೇ ೨೦೨೮ರ ಶಿಖರಕ್ಕೆ ಮೆಟ್ಟಿಲಾಗುತ್ತದೆ.`,
          mr: `${n(yr)} मधील शांत व विचारपूर्वक पावलेच पुढच्या यशाची पहिली पायरी आहेत.`,
          hi: `${n(yr)} में लिया गया शांत एवं सधा हुआ निर्णय ही आगामी शिखर की प्रथम सीढ़ी है।`,
          te: `${n(yr)}లో తీసుకునే ప్రశాంత నిర్ణయాలే భవిష్యత్ శిఖరానికి మెట్లు.`,
          ta: `${n(yr)}-ல் எடுக்கும் அமைதியான முடிவுகளே எதிர்கால உயர்வின் முதல் படி.`,
          en: `First Rung: Clean order now creates momentum nobody notices until next spring.`
        },
        3: {
          kn: `ಆತುರವಿಲ್ಲದ ತಯಾರಿ — ಇದೇ ${n(yr)}ರ ಬುದ್ಧಿವಂತಿಕೆಯಾಗಿದೆ.`,
          mr: `घाई न करता पक्की तयारी करणे — हीच ${n(yr)} ची खरी हुशारी आहे.`,
          hi: `बिना उतावलेपन की सटीक तैयारी — यही वर्ष ${n(yr)} की मुख्य बुद्धिमत्ता है।`,
          te: `తొందరలేని సన్నద్ధత — అదే ${n(yr)}లో మీరు చూపాల్సిన వివేకం.`,
          ta: `அவசரமற்ற ஆயத்தம் — இதுவே ${n(yr)}-ன் உண்மையான அறிவுடைமை.`,
          en: `Tone for ${yr}: Steady roots always outlast hurried fireworks.`
        }
      },
      20: {
        0: {
          kn: `${n(yr)}ರ ಸಲಹೆ: ಸರಿಯಾದ ವೇದಿಕೆ ಕರೆದಾಗ ಸಂಕೋಚ ಬಿಟ್ಟು ಮುಂದೆ ಬನ್ನಿ.`,
          mr: `${n(yr)} चा सल्ला: योग्य संधी समोर येताच संकोच सोडून पुढे पाऊल टाका.`,
          hi: `${n(yr)} का संकेत: जब उपयुक्त मंच बुलाए, तो संकोच छोड़कर आत्मविश्वास से आगे बढ़ें।`,
          te: `${n(yr)} సూచన: సరైన వేదిక పిలిచినప్పుడు మొహమాటం వీడి ముందుకు రండి.`,
          ta: `${n(yr)} அறிவுரை: தக்க மேடை அழைக்கும்போது தயக்கமின்றி முன்வாருங்கள்.`,
          en: `Opening Cue for ${yr}: Say yes to bigger invitations before perfection whispers wait.`
        },
        1: {
          kn: `${n(ctx.bhuktiEndDate)}ರ ನಂತರ ಹೊಸ ಸಂಪರ್ಕಗಳ ಪಟ್ಟಿಯನ್ನು ಪರಿಷ್ಕರಿಸಿ ಮುಂದಡಿ ಇಡಿ.`,
          mr: `${n(ctx.bhuktiEndDate)} नंतर नव्या संपर्कांची आणि संधींची यादी तपासून पावले उचला.`,
          hi: `${n(ctx.bhuktiEndDate)} के बाद नए संपर्कों और अवसरों को प्राथमिकता से आगे बढ़ाएं।`,
          te: `${n(ctx.bhuktiEndDate)} తర్వాత కొత్త పరిచయాలను, అవకాశాలను సమర్థంగా ఉపయోగించుకోండి.`,
          ta: `${n(ctx.bhuktiEndDate)}-க்குப் பிறகு புதிய தொடர்புகளையும் வாய்ப்புகளையும் நன்கு பயன்படுத்துங்கள்.`,
          en: `Network Watch: Follow up cleanly on warm introductions arriving after ${ctx.bhuktiEndDate}.`
        },
        2: {
          kn: `ಹಣ ಮತ್ತು ಸಮಯ ಎರಡನ್ನೂ '${ageDomainPhrase}' ದಿಕ್ಕಿಗೆ ತಿರುಗಿಸಿ.`,
          mr: `वेळ व कौशल्य या दोन्हींची गुंतवणूक '${ageDomainPhrase}' मध्ये करा.`,
          hi: `समय व ऊर्जा दोनों को '${ageDomainPhrase}' के विस्तार में लगाएं।`,
          te: `సమయం మరియు ప్రతిభను '${ageDomainPhrase}' వృద్ధి వైపు మళ్ళించండి.`,
          ta: `நேரத்தையும் திறமையையும் '${ageDomainPhrase}' வளர்ச்சியில் செலுத்துங்கள்.`,
          en: `Growth Rule: Direct fresh energy squarely into ${ageDomainPhrase}.`
        },
        3: {
          kn: `ತೆರೆದ ಆಕಾಶದಲ್ಲಿ ಭಯಕ್ಕಿಂತ ಭರವಸೆಯ ಹಾರಾಟ ಮುಖ್ಯ — ${n(yr)} ಅದಕ್ಕೆ ಸಾಕ್ಷಿ.`,
          mr: `मोकळ्या आकाशात भीतीपेक्षा विश्वासाने झेप घ्या — ${n(yr)} तुमची साथ देईल.`,
          hi: `खुले आकाश में भय के बजाय विश्वास से उड़ान भरें — ${n(yr)} पूर्ण सहयोग देगा।`,
          te: `విశాల ఆకాశంలో భయం కంటే ఆత్మవిశ్వాసంతో ఎగరండి — ${n(yr)} అందుకు తోడ్పడుతుంది.`,
          ta: `திறந்த வானில் அச்சமின்றி நம்பிக்கையுடன் உயருங்கள் — ${n(yr)} துணை நிற்கும்.`,
          en: `Stride Forward: ${yr} rewards calm courage steadily more than cautious silence.`
        }
      },
      21: {
        0: {
          kn: `${n(yr)}–${n(yrNext)}ರಲ್ಲಿ ದೊಡ್ಡ ಕೌಟುಂಬಿಕ ನಿರ್ಧಾರಗಳನ್ನು ಒಮ್ಮತದಿಂದ ಶುಭದಿನದಂದು ಪೂರ್ಣಗೊಳಿಸಿ.`,
          mr: `${n(yr)}–${n(yrNext)} मधील मोठे कौटुंबिक निर्णय सर्वांच्या संमतीने व शुभ दिवशी पूर्ण करा.`,
          hi: `${n(yr)}–${n(yrNext)} के बड़े पारिवारिक संकल्प सबकी सहमति एवं शुभ दिन में सिद्ध करें।`,
          te: `${n(yr)}–${n(yrNext)}లోని పెద్ద కుటుంబ నిర్ణయాలను అందరి ఆమోదంతో శుభదినాన పూర్తిచేయండి.`,
          ta: `${n(yr)}–${n(yrNext)} பெரிய குடும்ப முடிவுகளை ஒற்றுமையுடன் நல்ல நாளில் நிறைவேற்றுங்கள்.`,
          en: `Peak Phase Note: Lock long-term agreements calmly while both momentum and unity align.`
        },
        1: {
          kn: `೪ನೇ ಮನೆಯ ${ext.house4Info.lordName} ಬಲವನ್ನು ಗೌರವಿಸಿ ಮನೆಯ ಶಾಂತಿಯನ್ನು ಕಾಯ್ದುಕೊಳ್ಳಿ.`,
          mr: `चतुर्थेश ${ext.house4Info.lordName} च्या बळाचा आदर राखत घरातील सलोखा जपा.`,
          hi: `चतुर्थेश ${ext.house4Info.lordName} की शुभता का सम्मान करते हुए गृह-शांति बनाए रखें।`,
          te: `4వ అధిపతి ${ext.house4Info.lordName} బలాన్ని గౌరవిస్తూ ఇంట్లో ప్రశాంతతను కాపాడండి.`,
          ta: `4-ம் அதிபதி ${ext.house4Info.lordName} அருளைப் போற்றி இல்லற அமைதியைக் காத்திடுங்கள்.`,
          en: `Household Anchor: Honor ${ext.house4Info.lordName} strength by keeping home gratitude higher than stress.`
        },
        2: {
          kn: `ಸಂಪತ್ತು ಹೆಚ್ಚಾದಾಗ ವಿನಯ ಮತ್ತು ಕೃತಜ್ಞತೆಯೇ ಅದನ್ನು ಶಾಶ್ವತಗೊಳಿಸುತ್ತದೆ.`,
          mr: `समृद्धी वाढताच नम्रता आणि कृतज्ञता तिला चिरस्थायी बनवते.`,
          hi: `समृद्धि बढ़ने पर विनम्रता और कृतज्ञता ही उसे स्थायी बनाती है।`,
          te: `సంపద పెరిగినప్పుడు వినయం మరియు కృతజ్ఞత దాన్ని శాశ్వతం చేస్తాయి.`,
          ta: `வளம் கூடும்போது பணிவும் நன்றியுணர்வுமே அதை நிரந்தரமாக்கும்.`,
          en: `Prosperity Rule: Share quiet gratitude generously as milestones land across ${yr}–${yrNext}.`
        },
        3: {
          kn: `ಸುಗ್ಗಿಯ ಫಲವನ್ನು ಕುಟುಂಬದ ಎಲ್ಲರೊಂದಿಗೆ ಹಂಚಿ ಆನಂದಿಸಿ — ಇದೇ ನಿಜವಾದ ಐಶ್ವर्य.`,
          mr: `सुगीचे हे सुंदर फळ कुटुंबासोबत वाटून आनंद घ्या — हेच खरे वैभव आहे.`,
          hi: `परिश्रम के इस मधुर फल को पूरे परिवार संग मनाएं — यही सच्चा वैभव है।`,
          te: `శ్రమ ఫలాన్ని కుటుంబమంతా కలిసి పంచుకోండి — అదే నిజమైన ఐశ్వర్యం.`,
          ta: `உழைப்பின் இனிய பலனைக் குடும்பத்துடன் பகிர்ந்து மகிழுங்கள் — அதுவே உண்மையான செல்வம்.`,
          en: `Harvest Moment: Celebrate milestones simply with the faces who stood beside your climb.`
        }
      },
      22: {
        0: {
          kn: `${n(yr)}ರ ನಂತರ ನಿಮ್ಮ ಹೆಸರೇ ನಿಮ್ಮ ಸುತ್ತಲಿನವರಿಗೆ ಧೈರ್ಯ ಮತ್ತು ಮಾರ್ಗದರ್ಶನವಾಗುತ್ತದೆ.`,
          mr: `${n(yr)} नंतर तुमचे अनुभवच इतरांना धैर्य व योग्य दिशा देणारे ठरतील.`,
          hi: `${n(yr)} के पश्चात आपका जीवन-अनुभव अनेक लोगों को साहस और राह दिखाने वाला बनेगा।`,
          te: `${n(yr)} నాటికి మీ అనుభవమే చుట్టుపక్కల వారికి ధైర్యంగా, మార్గదర్శకంగా నిలుస్తుంది.`,
          ta: `${n(yr)}-க்குப் பிறகு உங்கள் அனுபவமே பலருக்கும் தைரியமும் வழிகாட்டலும் தரும்.`,
          en: `Fifth-Year Seal: Step calmly into mentoring others across ${yr} with hard-won grace.`
        },
        1: {
          kn: `ಹಿಂದಿನ ಕಷ್ಟದ ದಿನಗಳನ್ನು ನೆನೆದು ಕೃತಜ್ಞತೆಯಿಂದ ಮುನ್ನಡೆಯಿರಿ — ನಿಮ್ಮ ದಾರಿ ಬೆಳಗಿದೆ.`,
          mr: `मागील कठीण दिवसांची आठवण ठेवून कृतज्ञतेने पुढे चला — तुमची वाट उजळली आहे.`,
          hi: `कठिन सोपानों का स्मरण रख कृतज्ञता से आगे बढ़ें — आपका पथ आलोकित है।`,
          te: `గత అనుభవాలను గుర్తుంచుకుని కృతజ్ఞతతో నడవండి — మీ దారి ప్రకాశవంతంగా ఉంది.`,
          ta: `கடந்த பாடங்களை நன்றியுடன் நினைத்து முன்னேறுங்கள் — உங்கள் பாதை ஒளிமயமானது.`,
          en: `Horizon Gratitude: Compare where your feet stood five years back against this wider sky.`
        },
        2: {
          kn: `ಸಮಯ ಸ್ವಾತಂತ್ರ್ಯವನ್ನು ಶುದ್ಧ ಆನಂದ, ಕುಟುಂಬದ ನೆಮ್ಮದಿ ಮತ್ತು ಧರ್ಮಕಾರ್ಯಕ್ಕೆ ಮೀಸಲಿಡಿ.`,
          mr: `मिळालेल्या वेळेच्या स्वातंत्र्याचा उपयोग आरोग्य, परिवार व सत्कार्यासाठी करा.`,
          hi: `प्राप्त समय की स्वतंत्रता को उत्तम स्वास्थ्य, परिवार और सत्कर्म में समर्पित करें।`,
          te: `దొరికిన సమయ స్వేచ్ఛను ఆరోగ్యం, కుటుంబం మరియు సత్కార్యాలకు వినియోగించండి.`,
          ta: `கிடைத்த நேரச் சுதந்திரத்தை ஆரோக்கியம், குடும்பம் மற்றும் நற்செயல்களில் செலவிடுங்கள்.`,
          en: `Autonomy Choice: Invest your spacious margin in health, loved ones, and lasting purpose.`
        },
        3: {
          kn: `ಶಿಖರದ ಶಾಂತಿ — ಇದೇ ಐದು ವರ್ಷಗಳ ಪಯಣದ ಅತ್ಯುನ್ನತ ವರದಾನ.`,
          mr: `शिखरावरची शांतता — हेच या पाच वर्षांच्या प्रवासाचे सर्वश्रेष्ठ फळ आहे.`,
          hi: `शिखर की शांति — यही इस पांच-वर्षीय यात्रा का सर्वोत्तम प्रसाद है।`,
          te: `శిఖరంపై కలిగే ప్రశాంతత — ఇదే ఈ ఐదేళ్ల ప్రయాణపు అతిపెద్ద వరం.`,
          ta: `சிகரத்தின் அமைதி — இதுவே இந்த ஐந்தாண்டுப் பயணத்தின் மிக உயர்ந்த பரிசு.`,
          en: `Summit Quiet: When hurried noise settles forever behind you, true dignity begins.`
        }
      }
    };

    return {
      p1Focus: pick6(p1FocusByCh[chNum][ed], lang),
      p2Body: pick6(yearSpecificP2[chNum][ed], lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6(yearRefl[chNum][ed], lang)
    };
  }

  if (chNum === 23) {
    // Dosha Reality Check (No fear-mongering — isolate verified patterns: Badhaka + Maandi + Rahu)
    const p1Dosha = pick6({
      kn: `ನಿಮ್ಮ ${ctx.lagnaRashiName} ಲಗ್ನದ ${n(ext.badhakaHouse)}ನೇ ಬಾಧಕ ಸ್ಥಾನ (${ext.badhakaInfo.lordName}) ಮತ್ತು ${n(ctx.maandiHouse)}ನೇ ಮನೆಯ ಮಾಂದಿ (${ctx.maandiRashiName}) ಪರೀಕ್ಷೆಯೇ ನಿಮ್ಮ ಚಾರ್ಟಿನ ನೈಜ ಸೂಕ್ಷ್ಮ ಗಂಟುಗಳಾಗಿವೆ.`,
      mr: `तुमच्या ${ctx.lagnaRashiName} लग्नाचे ${n(ext.badhakaHouse)}वे बाधक स्थान (${ext.badhakaInfo.lordName}) व ${n(ctx.maandiHouse)}व्या भावातील मांदी (${ctx.maandiRashiName}) हीच पत्रिकेतील खरी तपासण्याची बिंदू आहेत.`,
      hi: `आपके ${ctx.lagnaRashiName} लग्न का ${n(ext.badhakaHouse)}वां बाधक भाव (${ext.badhakaInfo.lordName}) और ${n(ctx.maandiHouse)}वें भाव की मांदी (${ctx.maandiRashiName}) ही आपकी कुंडली के वास्तविक सूक्ष्म बिंदु हैं।`,
      te: `మీ ${ctx.lagnaRashiName} లగ్నానికి ${n(ext.badhakaHouse)}వ బాధక స్థానం (${ext.badhakaInfo.lordName}) మరియు ${n(ctx.maandiHouse)}వ స్థాన మాంది (${ctx.maandiRashiName}) మాత్రమే మీ జాతకంలోని అసలైన సున్నిత అంశాలు.`,
      ta: `உங்கள் ${ctx.lagnaRashiName} லக்னத்தின் ${n(ext.badhakaHouse)}-ம் பாதக இடம் (${ext.badhakaInfo.lordName}) மற்றும் ${n(ctx.maandiHouse)}-ம் இட மாந்தி (${ctx.maandiRashiName}) மட்டுமே உண்மையான நுட்பப் புள்ளிகள்.`,
      en: `Diagnostic scan clarifies real leverage instantly: Badhaka lord ${ext.badhakaInfo.lordName} (House ${ext.badhakaHouse}) and House ${ctx.maandiHouse} Maandi (${ctx.maandiRashiName}) replace vague superstition with clear facts.`
    }, lang);

    return {
      p1Focus: p1Dosha,
      p2Body: pick6({
        kn: `${ctx.lagnaRashiName} ಚಾರ್ಟಿನಲ್ಲಿ ಭಯ ಹುಟ್ಟಿಸುವ ಸಾರ್ವತ್ರಿಕ ವಿಧಿಗಳಿಗಿಂತ, ಯೋಗಿ ${ctx.yogiPlanetName} ಹಾಗೂ ಚಂದ್ರನಿಂದ ${n(ctx.rahuHouseFromMoon)}ನೇ ರಾಹು ಸ್ಥಾನದ ಸ್ವಭಾವಕ್ಕೆ ತಕ್ಕ ನಿಖರ ಕ್ರಮ ಸಾಕು.`,
        mr: `${ctx.lagnaRashiName} पत्रिकेत भीती घालणाऱ्या विधींपेक्षा योगी ${ctx.yogiPlanetName} आणि ${n(ctx.rahuHouseFromMoon)}व्या राहुच्या स्वभावास जुळणारे शांत उपाय पुरेसे आहेत.`,
        hi: `${ctx.lagnaRashiName} पत्रिका में भय पैदा करने वाले आडंबरों के बजाय योगी ${ctx.yogiPlanetName} व ${n(ctx.rahuHouseFromMoon)}वें राहु के अनुरूप सटीक उपाय ही पर्याप्त हैं।`,
        te: `${ctx.lagnaRashiName} జాతకంలో భయపెట్టే పూజల కంటే యోగి ${ctx.yogiPlanetName} మరియు ${n(ctx.rahuHouseFromMoon)}వ రాహు స్థితికి తగిన ఖచ్చితమైన పరిహారం సరిపోతుంది.`,
        ta: `${ctx.lagnaRashiName} ஜாதகத்தில் பயமுறுத்தும் சடங்குகளை விட யோகி ${ctx.yogiPlanetName} மற்றும் ${n(ctx.rahuHouseFromMoon)}-ம் ராகு நிலைக்கேற்ற துல்லிய தீர்வே போதுமானது.`,
        en: `Inside ${ctx.lagnaRashiName} Lagna, skip blanket fear ceremonies—pair Yogi ${ctx.yogiPlanetName} steadiness strictly with targeted steps tuned to House ${ctx.rahuHouseFromMoon}.`
      }, lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `ಸ್ಪಷ್ಟತೆ: ಜಾತಕ ದೋಷವು ಶಿಕ್ಷೆಯಲ್ಲ — ಅದು ಜೀವನ ಶೈಲಿ ಸರಿಪಡಿಸಿಕೊಳ್ಳುವ ಸೂಚನಾ ಫಲಕ ಮಾತ್ರ.`,
        mr: `निखळ जाणीव: कुंडलीतील दोष ही शिक्षा नसून जीवनशैली सुधारण्याची अचूक सूचना असते.`,
        hi: `सच्चा बोध: पत्रिका का कोई भी योग दंड नहीं, अपितु जीवनशैली संवारने का सूक्ष्म संकेत मात्र है।`,
        te: `నిజం తెలుసుకోండి: జాతక దోషం శిక్ష కాదు — అది జాగ్రత్తగా నడవమని చెప్పే దిక్సూచి మాత్రమే.`,
        ta: `தெளிவான பார்வை: ஜாதக தோஷம் தண்டனை அல்ல — வாழ்க்கை முறையைச் சீராக்க உதவும் வழிகாட்டி மட்டுமே.`,
        en: `Clarity First: Planetary friction points act like road signs calling for steady steering—never permanent curses.`
      }, lang)
    };
  }

  if (chNum === 24) {
    // Practical Daily Blueprint & Yogi Keys
    return {
      p1Focus: pick6({
        kn: `${ctx.lagnaRashiName} ನಿತ್ಯ ಶಕ್ತಿ ಸಮೀಕರಣ: ವಾರ '${ctx.localizedYogiDay}' • ದಿಕ್ಕು '${ctx.localizedYogiDirection}' • ಬಣ್ಣ '${ctx.localizedYogiColor}' — ಇವು ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಮನೆಯ (${arch.peakDomainLabel}) ಫಲಗಳನ್ನು ಪ್ರತಿದಿನ ಸಕ್ರಿಯಗೊಳಿಸುತ್ತವೆ.`,
        mr: `${ctx.lagnaRashiName} दैनंदिन ऊर्जा सूत्र: वार '${ctx.localizedYogiDay}' • दिशा '${ctx.localizedYogiDirection}' • रंग '${ctx.localizedYogiColor}' — हे घटक ${n(arch.peakHouseNum)}व्या भावाचे (${arch.peakDomainLabel}) फळ जागृत ठेवतात.`,
        hi: `${ctx.lagnaRashiName} दैनिक ऊर्जा-सूत्र: शुभ वार '${ctx.localizedYogiDay}' • दिशा '${ctx.localizedYogiDirection}' • रंग '${ctx.localizedYogiColor}' — ये ${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) को सक्रिय रखते हैं।`,
        te: `${ctx.lagnaRashiName} రోజువారీ శక్తి సూత్రం: రోజు '${ctx.localizedYogiDay}' • దిశ '${ctx.localizedYogiDirection}' • రంగు '${ctx.localizedYogiColor}' — ఇవి మీ ${n(arch.peakHouseNum)}వ స్థానం (${arch.peakDomainLabel}) శక్తిని మేల్కొల్పుతాయి.`,
        ta: `${ctx.lagnaRashiName} தினசரி ஆற்றல் சூத்திரம்: கிழமை '${ctx.localizedYogiDay}' • திசை '${ctx.localizedYogiDirection}' • நிறம் '${ctx.localizedYogiColor}' — இவை ${n(arch.peakHouseNum)}-ம் இடத்தை (${arch.peakDomainLabel}) தினமும் தூண்டும்.`,
        en: `Your ${ctx.lagnaRashiName} daily compass pairs ${ctx.localizedYogiDay}, ${ctx.localizedYogiDirection}, and ${ctx.localizedYogiColor} to wake peak House ${arch.peakHouseNum} (${arch.peakDomainLabel}) reliably.`
      }, lang),
      p2Body: pick6({
        kn: `${ctx.nakshatraName} ಚಾರ್ಟಿಗೆ ಕ್ಲಿಷ್ಟ ನಿಯಮಗಳಿಗಿಂತ ಬೆಳಗ್ಗೆ '${ctx.janmaHora}' ಲಯದಲ್ಲಿ ೫ ನಿಮಿಷದ ಕೃತಜ್ಞತೆ ಹಾಗೂ ವಾರದ ಮುಖ್ಯ ಕೆಲಸಗಳಿಗೆ '${ctx.localizedYogiDay}' ಆಯ್ಕೆ — ಈ ಎರಡೇ ಸಾಕು.`,
        mr: `${ctx.nakshatraName} कुंडलीसाठी अवघड नियमांपेक्षा '${ctx.janmaHora}' लयीत ५ मिनिटांची शांत कृतज्ञता आणि मुख्य कामांसाठी '${ctx.localizedYogiDay}' निवडणे पुरेसे आहे.`,
        hi: `${ctx.nakshatraName} पत्रिका के लिए जटिल विधियों के बजाय '${ctx.janmaHora}' लय में ५ मिनट की कृतज्ञता और मुख्य निर्णय हेतु '${ctx.localizedYogiDay}' चुनना पर्याप्त है।`,
        te: `${ctx.nakshatraName} జాతకానికి కష్టమైన నియమాల కంటే '${ctx.janmaHora}' లో 5 నిమిషాల ప్రశాంతత మరియు ముఖ్య పనులకు '${ctx.localizedYogiDay}' ఎంచుకోవడం సరిపోతుంది.`,
        ta: `${ctx.nakshatraName} ஜாதகத்திற்குக் கடின விதிகளை விட '${ctx.janmaHora}' வேளையில் 5 நிமிட நன்றியுணர்வும் முக்கிய முயற்சிகளுக்கு '${ctx.localizedYogiDay}' தேர்வும் போதும்.`,
        en: `Tailored for ${ctx.nakshatraName}, swap rigid schedules for five peaceful minutes anchored around ${ctx.janmaHora} Hora and ${ctx.localizedYogiDay}.`
      }, lang),
      p3Body: "",
      reflectionNote: ed === 0 ? "" : pick6({
        kn: `ನಾಳೆ ಬೆಳಗ್ಗೆ ಈ ೪ ಸೂತ್ರಗಳಲ್ಲಿ ಯಾವ ಒಂದನ್ನು ತಕ್ಷಣ ಜಾರಿಗೆ ತರುತ್ತೀರಿ ಎಂದು ಮನದಲ್ಲೇ ನಿಶ್ಚಯಿಸಿ.`,
        mr: `उद्या सकाळपासून या ४ सोप्या किल्ल्यांपैकी कोणती एक सवय लगेच सुरू करणार आहात ते ठरवा.`,
        hi: `कल प्रातः से इन ४ सरल सूत्रों में से किस एक को तुरंत अपनाएंगे, अभी तय करें।`,
        te: `రేపు ఉదయం నుండే ఈ 4 సులభ సూత్రాలలో దేనిని ముందుగా ఆచరణలో పెడతారో నిర్ణయించుకోండి.`,
        ta: `நாளை காலை முதலே இந்த 4 எளிய வழிகளில் எதை உடனே நடைமுறைப்படுத்துவீர்கள் என உறுதி எடுங்கள்.`,
        en: `Morning Pledge: Choose just one micro-habit from this page to test smoothly for the next seven mornings.`
      }, lang)
    };
  }

  // Ch 25: Sri Kshetra Gokarna Spiritual Culmination & Final Blessings
  return {
    p1Focus: pick6({
      kn: `${ctx.lagnaRashiName} ಲಗ್ನ, ${ctx.moonRashiName} ರಾಶಿ ಹಾಗೂ ${ctx.nakshatraName} ತಾರೆಯ ಸಮಗ್ರ ಆಶೀರ್ವಾದದೊಂದಿಗೆ '${ctx.localizedYogiDeity}' ಸ್ಮರಣೆಯು ನಿಮ್ಮ ೫ ವರ್ಷಗಳ ಪಯಣವನ್ನು (${n(arch.yearScores[4])}% ಶಿಖರ) ಶ್ರೀ ಗೋಕರ್ಣ ಕ್ಷೇತ್ರದಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ಮುನ್ನಡೆಸುತ್ತದೆ.`,
      mr: `${ctx.lagnaRashiName} लग्न, ${ctx.moonRashiName} चंद्र व ${ctx.nakshatraName} नक्षत्राच्या पूर्ण आशीर्वादासह '${ctx.localizedYogiDeity}' कृपा तुमच्या ५ वर्षांच्या प्रवासाला (${n(arch.yearScores[4])}% शिखर) गोकर्ण क्षेत्रातून अखंड बळ देते.`,
      hi: `${ctx.lagnaRashiName} लग्न, ${ctx.moonRashiName} चंद्र तथा ${ctx.nakshatraName} नक्षत्र के पावन समन्वय संग '${ctx.localizedYogiDeity}' की कृपा आपकी ५-वर्षीय यात्रा (${n(arch.yearScores[4])}% शिखर) को श्री गोकर्ण से सुरक्षित रखती है।`,
      te: `${ctx.lagnaRashiName} లగ్నం, ${ctx.moonRashiName} చంద్రుడు మరియు ${ctx.nakshatraName} నక్షత్ర ఆశీస్సులతో '${ctx.localizedYogiDeity}' అనుగ్రహం మీ 5 ఏళ్ల ప్రయాణాన్ని (${n(arch.yearScores[4])}% శిఖరం) శ్రీ గోకర్ణం నుండి కాపాడుతుంది.`,
      ta: `${ctx.lagnaRashiName} லக்னம், ${ctx.moonRashiName} சந்திரன் மற்றும் ${ctx.nakshatraName} ஆசியுடன் '${ctx.localizedYogiDeity}' அருள் உங்கள் 5 ஆண்டுப் பயணத்தை (${n(arch.yearScores[4])}% உச்சம்) ஸ்ரீ கோகர்ணத்திலிருந்து வழிநடத்துகிறது.`,
      en: `Uniting your ${ctx.lagnaRashiName} Ascendant, ${ctx.moonRashiName} Moon, and ${ctx.nakshatraName} star, Sri Kshetra Gokarna's blessing and ${ctx.localizedYogiDeity} guide your arc toward ${arch.yearScores[4]}% peace.`
    }, lang),
    p2Body: pick6({
      kn: `${ctx.lagnaRashiName}–${ctx.nakshatraName} ಜಾತಕದ ಈ ೨೫ ಅಧ್ಯಾಯಗಳ ಪುಸ್ತಕವು ನಿಮ್ಮ ದೈನಂದಿನ ಧೈರ್ಯ, ಸ್ಪಷ್ಟತೆ ಹಾಗೂ ಕುಟುಂಬದ ಒಗ್ಗಟ್ಟನ್ನು ಕಾಯುವ ನಂಬಿಗಸ್ತ ಸಂಗಾತಿಯಾಗಿದೆ.`,
      mr: `${ctx.lagnaRashiName}–${ctx.nakshatraName} कुंडलीचा हा २५ अध्यायांचा ग्रंथ तुमच्या रोजच्या धैर्याचा व कौटुंबिक सलोख्याचा विश्वासू सोबती राहील.`,
      hi: `${ctx.lagnaRashiName}–${ctx.nakshatraName} पत्रिका पर आधारित यह २५ अध्यायों की जीवन-पुस्तिका आपके दैनिक साहस और पारिवारिक सौहार्द की विश्वस्त साथी है।`,
      te: `${ctx.lagnaRashiName}–${ctx.nakshatraName} జాతకపు ఈ 25 అధ్యాయాల గ్రంథం మీ రోజువారీ ధైర్యానికి మరియు కుటుంబ ఐక్యతకు నమ్మకమైన తోడుగా నిలుస్తుంది.`,
      ta: `${ctx.lagnaRashiName}–${ctx.nakshatraName} ஜாதகத்தின் இந்த 25 அத்தியாய நூல் உங்கள் அன்றாடத் தைரியம் மற்றும் குடும்ப ஒற்றுமைக்குத் துணையாக நிலைக்கும்.`,
      en: `Crafted uniquely around ${ctx.lagnaRashiName} and ${ctx.nakshatraName}, keep these twenty-five chapters close as a trusted household compass.`
    }, lang),
    p3Body: "",
    reflectionNote: ed === 0 ? "" : pick6({
      kn: `ಶುಭಂ ಭೂಯಾತ್ — ಭಯವನ್ನು ಕಡಲಲ್ಲಿ ಬಿಟ್ಟು, ಭರವಸೆಯ ಬೆಳಕಿನೊಂದಿಗೆ ಇಂದಿನ ಶುಭಾರಂಭ ಮಾಡಿರಿ.`,
      mr: `शुभं भवतु — सर्व शंका बाजूला ठेवून आत्मविश्वास व शांततेने पुढील शुभ प्रवास सुरू करा.`,
      hi: `शुभं भूयात् — व्यर्थ भय को पीछे छोड़कर शांत विश्वास एवं आनंद के साथ आगे कदम बढ़ाएं।`,
      te: `శుభం భవతు — భయాలను విడిచిపెట్టి ప్రశాంతమైన ఆత్మవిశ్వాసంతో మీ శుభ ప్రయాణాన్ని కొనసాగించండి.`,
      ta: `நலம் பெருகட்டும் — தேவையற்ற அச்சத்தை விலக்கி அமைதியான நம்பிக்கையோடு உங்கள் நல்வழியில் செல்லுங்கள்.`,
      en: `Sacred Seal: Set lingering worry gently down beside Gokarna's quiet tide and walk forward in gratitude.`
    }, lang)
  };
}

