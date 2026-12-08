/**
 * Chapter Hooks, Headers & Dynamic Questions (6 Languages) for Sampoorna Master 25.
 * Modularized (<300 KB) cleanly from sampoornaMaster25DynamicNarratives.ts.
 */
import { type SixLang, pick6 } from "../features/fiveYearPrediction/fiveYearLocale";
import type { NarrativeThemeKey } from "./sampoornaMaster25StoryEngine";
import {
  type StoryEngineInputSix as StoryEngineInput,
  type ChartArchetypeSnapshot,
  fmtDigits,
  getSaturnPast24MonthBranch,
  getYogiChannelStrategy,
  getMahadashaArchetypeLine,
} from "./sampoornaMaster25DynamicNarratives";

export function buildChapterUniqueHook(
  chNum: number,
  themeKey: NarrativeThemeKey,
  arch: ChartArchetypeSnapshot,
  ctx: StoryEngineInput,
  isChildOrInfant: boolean
): string {
  const lang = ctx.targetLang;
  const n = (v: number | string) => fmtDigits(v, lang);
  const ed = arch.edition;
  const {
    devoteeName,
    lagnaRashiName,
    moonRashiName,
    nakshatraName,
    weekdayName,
    yogaName,
    karanaName,
    janmaHora,
    livePrashnaHora,
    heroPlanetName,
    heroPlanetHouse,
    heroPlanetRashi,
    nearestColleagueName,
    nearestColleagueHouse,
    yogiPlanetName,
    avayogiPlanetName,
    maandiHouse,
    maandiRashiName,
    shaniTransitRashi,
    guruTransitRashi,
    bhriguBinduRashiName,
    currentMahadasha,
    currentBhuktiLord,
    bhuktiEndDate,
    dominantElement,
    house10Info,
    house2Info,
    house11Info,
    house7Info,
    house5Info,
    house6Info,
    nowYear,
    extendedPrecision
  } = ctx;
  const savByHouse = extendedPrecision.savByHouse;

  if (isChildOrInfant && chNum === 12) {
    const child12Hooks: Record<0 | 1 | 2 | 3, Record<SixLang, string>> = {
      0: {
        kn: `ಈ ಕಂದಮ್ಮನ ಕುಂಡಲಿಯ '${heroPlanetName}' (${n(heroPlanetHouse)}ನೇ ಮನೆ) ಹಾಗೂ '${yogaName}' ಯೋಗದ ಬೆಳಕು ಇಂದೇ ಸುಂದರ ಕಲಿಕೆಯ ಕಿಡಿ ಹೊತ್ತಿಸುತ್ತಿದೆ.`,
        mr: `या बाळाच्या पत्रिकेतील '${heroPlanetName}' (स्थान ${n(heroPlanetHouse)}) आणि '${yogaName}' योगाचा प्रकाश आजपासूनच सुंदर कुतूहल जागवत आहे.`,
        hi: `इस बालक की पत्रिका के '${heroPlanetName}' (भाव ${n(heroPlanetHouse)}) एवं '${yogaName}' योग का उजाला बचपन से ही सीखने की प्यारी चमक बिखेर रहा है।`,
        te: `ఈ చిన్నారి జాతకంలోని '${heroPlanetName}' (${n(heroPlanetHouse)}వ స్థానం) మరియు '${yogaName}' యోగ కాంతి ఇప్పుడే చురుకైన జిజ్ఞాసను వెలిగిస్తోంది.`,
        ta: `இந்தக் குழந்தையின் ஜாதகத்தில் '${heroPlanetName}' (${n(heroPlanetHouse)}-ம் வீடு) மற்றும் '${yogaName}' யோக ஒளி இயல்பான அறிவுத் தீப்பொறியை ஏற்றுகிறது.`,
        en: `Seated in House ${heroPlanetHouse}, ${heroPlanetName} blends with ${yogaName} Yoga to light an unmistakable spark of early curiosity around this child.`
      },
      1: {
        kn: `${nakshatraName} ನಕ್ಷತ್ರದ ಸ್ಪಂದನೆ ಹಾಗೂ ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನದ ${n(savByHouse[5])} ಅಷ್ಟಕವರ್ಗ ಬಿಂದುಗಳು ಈ ಪುಟ್ಟ ಮನಸ್ಸಿನ ಚುರುಕುತನವನ್ನು ತೋರುತ್ತಿವೆ.`,
        mr: `${nakshatraName} नक्षत्राचे स्पंदन व पंचम भावातील ${n(savByHouse[5])} अष्टकवर्ग बिंदू या चिमुकल्याच्या तल्लख आकलनशक्तीची साक्ष देतात.`,
        hi: `${nakshatraName} नक्षत्र की संवेदना और पंचम भाव के ${n(savByHouse[5])} अष्टकवर्ग बिंदू इस नन्हे मन की तीव्र ग्रहणशक्ति दर्शाते हैं।`,
        te: `${nakshatraName} నక్షత్ర స్పందన మరియు 5వ స్థానంలోని ${n(savByHouse[5])} బిందువులు ఈ చిన్నారి చురుకైన గ్రహణ శక్తిని చూపుతున్నాయి.`,
        ta: `${nakshatraName} நட்சத்திர அதிர்வும் 5-ம் இடத்தின் ${n(savByHouse[5])} பரல்களும் இந்தக் குழந்தையின் கூரிய அறிவுத்திறனைப் பறைசாற்றுகின்றன.`,
        en: `Inside ${nakshatraName}, ${savByHouse[5]} fifth-house bindus reveal a mind eager to absorb stories, patterns, and affectionate guidance.`
      },
      2: {
        kn: `ಕಂದನ '${janmaHora}' ಹೋರೆ ಮತ್ತು ${lagnaRashiName} ಲಗ್ನಾಧಿಪತಿ ${extendedPrecision.house1Info.lordName} ರಕ್ಷಾ ಕವಚವು ಬಾಲ್ಯದ ಆರೋಗ್ಯ ಹಾಗೂ ಕಲಿಕೆಗೆ ನೆಲೆ ಕಟ್ಟುತ್ತಿದೆ.`,
        mr: `बाळाचा '${janmaHora}' होरा आणि ${lagnaRashiName} लग्नेश ${extendedPrecision.house1Info.lordName} याचे संरक्षण बालपणातील शिक्षण व वाढीला भक्कम आधार देते.`,
        hi: `बालक की '${janmaHora}' होरा और ${lagnaRashiName} लग्नेश ${extendedPrecision.house1Info.lordName} का संबल प्रारंभिक सीख और सुरक्षा को पुष्ट करता है।`,
        te: `చిన్నారి '${janmaHora}' హోర మరియు ${lagnaRashiName} లగ్నాధిపతి ${extendedPrecision.house1Info.lordName} రక్షణ బాల్య వికాసానికి అండగా నిలుస్తున్నాయి.`,
        ta: `குழந்தையின் '${janmaHora}' ஹோரையும் ${lagnaRashiName} லக்னாதிபதி ${extendedPrecision.house1Info.lordName} காப்பும் ஆரம்பக் கற்றலை உறுதிப்படுத்துகின்றன.`,
        en: `Guided by ${janmaHora} Hora and ${lagnaRashiName} lord ${extendedPrecision.house1Info.lordName}, natural playfulness outperforms rigid comparison at this young stage.`
      },
      3: {
        kn: `ಹೂದೋಟದಲ್ಲಿ ಚಿಗುರಿದ ಎಳೆಯ ಮೊಗ್ಗಿನಂತೆ, ${moonRashiName} ಚಂದ್ರನ ಆತ್ಮೀಯ ಪ್ರೀತಿಯಲ್ಲಿ ಈ ಮಗುವಿನ ಪ್ರತಿಭೆ ತನ್ನದೇ ಲಯದಲ್ಲಿ ಅರಳುತ್ತಿದೆ.`,
        mr: `बागेत उमलणाऱ्या कोवळ्या कळीप्रमाणे, ${moonRashiName} चंद्राच्या प्रेमळ सावलीत या मुलाची उपजत कला स्वतःच्या लयीत बहरत आहे.`,
        hi: `उपवन में खिलती कोमल कली की भांति, ${moonRashiName} चंद्र के स्नेहिल आंचल में इस बालक की प्रतिभा अपनी सहज गति से खिल रही है।`,
        te: `తోటలో వికసిస్తున్న లేత మొగ్గలా, ${moonRashiName} చంద్రుని ప్రేమపూర్వక నీడలో ఈ చిన్నారి ప్రతిభ సహజంగా విచ్చుకుంటోంది.`,
        ta: `பூந்தோட்டத்தில் மலரும் இளம் மொட்டு போல, ${moonRashiName} சந்திரனின் அன்பில் இந்தக் குழந்தையின் தனித்திறன் இயல்பாக மலர்கிறது.`,
        en: `Like a tender bud opening at sunrise rather than on command, this ${moonRashiName} Moon child thrives when curiosity feels safe and joyful.`
      }
    };
    return pick6(child12Hooks[ed], lang);
  }

  // Dedicated 4-edition hooks for all 25 chapters — ZERO shared phrases across chapters OR editions!
  const hooksByChapter: Record<number, Record<0 | 1 | 2 | 3, Record<SixLang, string>>> = {
    1: {
      0: {
        kn: `ನಮಸ್ಕಾರ ${devoteeName} — ನಿಮ್ಮ ಕುಂಡಲಿಯ ${n(heroPlanetHouse)}ನೇ ಮನೆಯ (${heroPlanetRashi}) ಪ್ರಬಲ ನಾಯಕ '${heroPlanetName}' ಹಾಗೂ ಪಕ್ಕದ '${nearestColleagueName}' ಈ ಕ್ಷಣದ ತೆರೆ ಎಳೆಯುತ್ತಿದ್ದೇವೆ.`,
        mr: `नमस्कार ${devoteeName} — तुमच्या पत्रिकेतील ${n(heroPlanetHouse)}व्या भावाचा (${heroPlanetRashi}) मुख्य नायक '${heroPlanetName}' आणि शेजारील '${nearestColleagueName}' आज पहिल्या अंकाचा पडदा उघडत आहोत.`,
        hi: `नमस्ते ${devoteeName} — आपकी कुंडली के ${n(heroPlanetHouse)}वें भाव (${heroPlanetRashi}) के नायक '${heroPlanetName}' और समीप स्थित '${nearestColleagueName}' इस क्षण का परदा उठाते हैं।`,
        te: `నమస్కారం ${devoteeName} — మీ కుండలిలోని ${n(heroPlanetHouse)}వ స్థాన (${heroPlanetRashi}) ప్రధాన నాయకుడు '${heroPlanetName}' మరియు '${nearestColleagueName}' కలిసి తొలి పుటను ప్రారంభిస్తున్నాము.`,
        ta: `வணக்கம் ${devoteeName} — உங்கள் ஜாதகத்தின் ${n(heroPlanetHouse)}-ம் இட (${heroPlanetRashi}) நாயகன் '${heroPlanetName}' மற்றும் அருகிலுள்ள '${nearestColleagueName}' இணைந்து முதல் அத்தியாயத்தைத் திறக்கிறோம்.`,
        en: `Welcome inside, ${devoteeName}: speaking straight from House ${heroPlanetHouse} (${heroPlanetRashi}), I am ${heroPlanetName}, standing beside ${nearestColleagueName} in House ${nearestColleagueHouse} to read this exact hour.`
      },
      1: {
        kn: `${devoteeName}, ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ ${nakshatraName}, ಪ್ರಮುಖ '${heroPlanetName}' ಗ್ರಹ ಹಾಗೂ '${livePrashnaHora}' ಹೋರೆಯ ನೇರ ಸಂಗಮವೇ ಈಗ ಮನಸ್ಸಿನ ತಳಮಳವನ್ನು ಗುರುತಿಸುತ್ತಿದೆ (${extendedPrecision.taraLabelLocalized}).`,
        mr: `${devoteeName}, तुमचे ${nakshatraName} नक्षत्र, प्रमुख '${heroPlanetName}' ग्रह आणि आत्ताचा '${livePrashnaHora}' होरा यांचा थेट संगम तुमच्या मनातील नेमकी हालचाल पकडत आहे (${extendedPrecision.taraLabelLocalized}).`,
        hi: `${devoteeName}, आपके जन्म नक्षत्र ${nakshatraName}, प्रमुख ग्रह '${heroPlanetName}' और वर्तमान '${livePrashnaHora}' होरा का सटीक मिलन इस घड़ी आपके मन के प्रश्न को उजागर करता है (${extendedPrecision.taraLabelLocalized})।`,
        te: `${devoteeName}, మీ జన్మ నక్షత్రం ${nakshatraName}, ప్రధాన గ్రహం '${heroPlanetName}' మరియు ప్రస్తుత '${livePrashnaHora}' హోర కలయిక మీ మనసులోని భావాన్ని చూపుతోంది (${extendedPrecision.taraLabelLocalized}).`,
        ta: `${devoteeName}, உங்கள் ${nakshatraName} நட்சத்திரம், முக்கிய '${heroPlanetName}' கிரகம் மற்றும் '${livePrashnaHora}' ஹோரை இணைந்து உங்கள் மனக் கேள்வியை அச்சாகக் காட்டுகின்றன (${extendedPrecision.taraLabelLocalized}).`,
        en: `${devoteeName}, pairing natal ${nakshatraName} sensitivity and key planet ${heroPlanetName} with live ${livePrashnaHora} Hora highlights why one specific unresolved thread weighs heavier today (${extendedPrecision.taraLabelLocalized}).`
      },
      2: {
        kn: `${lagnaRashiName} ಲಗ್ನದ ${n(savByHouse[1])} ಬಿಂದುಗಳು, '${heroPlanetName}' ಪ್ರಭಾವ ಮತ್ತು '${extendedPrecision.taraLabelLocalized}' ತಾರಾಬಲದ ನಡುವೆ ನಡೆಯುತ್ತಿರುವ ಸೂಕ್ಷ್ಮ ಸಂವಾದವನ್ನು ಗಮನಿಸಿ, ${devoteeName}.`,
        mr: `${lagnaRashiName} लग्नाचे ${n(savByHouse[1])} बिंदू, '${heroPlanetName}' बळ आणि आत्ताची '${extendedPrecision.taraLabelLocalized}' ताराबल लय यांच्यातील संवादाकडे पहा, ${devoteeName}.`,
        hi: `${lagnaRashiName} लग्न के ${n(savByHouse[1])} बिंदुओं, '${heroPlanetName}' के बल और '${extendedPrecision.taraLabelLocalized}' ऊर्जा के बीच का सूक्ष्म संवाद देखिए, ${devoteeName}।`,
        te: `${lagnaRashiName} లగ్నంలోని ${n(savByHouse[1])} బిందువులు, '${heroPlanetName}' బలం మరియు ప్రస్తుత '${extendedPrecision.taraLabelLocalized}' తారాబలం మధ్య సంకేతాన్ని చూడండి, ${devoteeName}.`,
        ta: `${lagnaRashiName} லக்னத்தின் ${n(savByHouse[1])} பரல்கள், '${heroPlanetName}' பலம் மற்றும் '${extendedPrecision.taraLabelLocalized}' தாராபலத்திற்கும் இடையிலான உரையாடலைக் கவனியுங்கள், ${devoteeName}.`,
        en: `Compare what pulls close versus what fades today, ${devoteeName}: ${savByHouse[1]} Lagna bindus in ${lagnaRashiName} alongside ${heroPlanetName} meet '${extendedPrecision.taraLabelLocalized}' right at this doorway.`
      },
      3: {
        kn: `ಹೊರಗೆ ಎಲ್ಲವೂ ಸರಿಯಿದೆ ಎಂದು ತೋರಿಸಿದರೂ ಒಳಗೆ ಒಂದೇ ಬಾಕಿ ನಿರ್ಧಾರ ನಿದ್ದೆ ಕದಡುತ್ತಿದ್ದರೆ, ${devoteeName}, ನಿಮ್ಮ ${heroPlanetName} (${heroPlanetRashi}) ಪ್ರಭಾವವು ಈ ಗಂಟೆಯಲ್ಲಿ ನಿಖರ ಉತ್ತರ ನೀಡುತ್ತದೆ.`,
        mr: `बाहेरून सगळे सुरळीत वाटत असले तरी मनात एखादा अपूर्ण निर्णय घोळत असेल तर ${devoteeName}, तुमच्या ${heroPlanetName} (${heroPlanetRashi}) ची स्थिती आत्ता स्पष्ट उत्तर देत आहे.`,
        hi: `बाहर से सब सामान्य दिखने पर भी यदि कोई अनिर्णीत बात मन को उलझाए है, तो ${devoteeName}, आपकी कुंडली के ${heroPlanetName} (${heroPlanetRashi}) इस घड़ी स्पष्ट उत्तर दे रहे हैं।`,
        te: `బయటకు అంతా బాగానే ఉన్నట్లు కనిపించినా లోపల ఒక ముఖ్య నిర్ణయం గురించి ఆలోచిస్తుంటే, ${devoteeName}, మీ ${heroPlanetName} (${heroPlanetRashi}) ఈ సమయంలో స్పష్టమైన మార్గం చూపుతోంది.`,
        ta: `வெளியில் எல்லாம் சாதாரணமாகத் தெரிந்தாலும் மனதில் ஒரு முடிவு தாமதமாகிக் கொண்டிருந்தால், ${devoteeName}, உங்கள் ${heroPlanetName} (${heroPlanetRashi}) இப்போது தெளிவான பதிலைத் தருகிறது.`,
        en: `Whenever one pending work or family decision lingers silently despite a calm day, ${devoteeName}, ${heroPlanetName} inside ${heroPlanetRashi} gives a clear answer right now.`
      }
    },
    2: {
      0: {
        kn: `ನಿಮ್ಮ ಕುಂಡಲಿಯ ೮ನೇ ರಹಸ್ಯ ಭಾವಾಧಿಪತಿ ${extendedPrecision.house8Info.lordName} ಹಾಗೂ ೧೨ನೇ ವ್ಯಯಾಧಿಪತಿ ${extendedPrecision.house12Info.lordName} ನಿಮ್ಮ ಅಂತರಂಗದ ಮೌನ ತ್ಯಾಗವನ್ನು ದಾಖಲಿಸಿವೆ.`,
        mr: `तुमच्या कुंडलीतील अष्टमेश ${extendedPrecision.house8Info.lordName} आणि व्ययेश ${extendedPrecision.house12Info.lordName} यांनी तुमचा प्रत्येक न बोललेला त्याग नोंदवून ठेवला आहे.`,
        hi: `आपकी कुंडली के अष्टमेश ${extendedPrecision.house8Info.lordName} और द्वादशेश ${extendedPrecision.house12Info.lordName} आपके हर अनकहे समर्पण के साक्षी रहे हैं।`,
        te: `మీ జాతకంలోని అష్టమాధిపతి ${extendedPrecision.house8Info.lordName} మరియు వ్యయాధిపతి ${extendedPrecision.house12Info.lordName} మీరు చేసిన నిశ్శబ్ద త్యాగాలను గుర్తించాయి.`,
        ta: `உங்கள் ஜாதகத்தில் அஷ்டமாதிபதி ${extendedPrecision.house8Info.lordName} மற்றும் விரயாதிபதி ${extendedPrecision.house12Info.lordName} உங்கள் மௌனமான பொறுப்புகளைப் பதிவு செய்துள்ளன.`,
        en: `Behind closed doors, 8th lord ${extendedPrecision.house8Info.lordName} (House ${extendedPrecision.house8Info.placedHouse}) and 12th lord ${extendedPrecision.house12Info.lordName} record every burden you carried silently.`
      },
      1: {
        kn: `${ctx.pakshaName} ಪಕ್ಷದಲ್ಲಿ ಹುಟ್ಟಿದ ${nakshatraName} ನಕ್ಷತ್ರದ ಹೃದಯ ಗುಣವು ಬೇರೆಯವರ ಭಾರವನ್ನೂ ತಾನೇ ಹೊತ್ತುಕೊಳ್ಳುವ ಮೃದು ಸ್ವಭಾವವನ್ನು ಕಟ್ಟಿದೆ.`,
        mr: `${ctx.pakshaName} पक्षातील ${nakshatraName} नक्षत्राच्या स्वभावामुळे तुम्ही इतरांची जबाबदारी स्वतःच्या खांद्यावर घेण्यास कधीच मागेपुढे पाहत नाही.`,
        hi: `${ctx.pakshaName} पक्ष में जन्मे आपके ${nakshatraName} नक्षत्र ने दूसरों के कठिन कार्य स्वयं संभाल लेने का उदार स्वभाव गढ़ा है।`,
        te: `${ctx.pakshaName} పక్షంలో ${nakshatraName} నక్షత్రాన జన్మించిన మీ స్వభావం ఇతరుల కష్టాన్ని కూడా మీ భుజాలపై వేసుకునే మంచితనాన్ని ఇచ్చింది.`,
        ta: `${ctx.pakshaName} பக்ஷத்தில் பிறந்த உங்கள் ${nakshatraName} நட்சத்திரம் பிறர் சுமையையும் தாங்கி நிற்கும் பெருந்தன்மையைத் தந்துள்ளது.`,
        en: `Born during ${ctx.pakshaName} in ${nakshatraName}, you instinctively absorb friction meant for other people so peace holds around you.`
      },
      2: {
        kn: `${lagnaRashiName} ಲಗ್ನದ ನಿಷ್ಠೆ ಮತ್ತು ಭಾಗ್ಯಾಧಿಪತಿ ${extendedPrecision.house9Info.lordName} (${extendedPrecision.house9Info.placedRashi}) ಬಲದ ನಡುವೆ ಅಡಗಿರುವ ಆ ಗುಪ್ತ ಲೆಕ್ಕವನ್ನು ನೋಡಿ.`,
        mr: `${lagnaRashiName} लग्नाची निष्ठा आणि भाग्येश ${extendedPrecision.house9Info.lordName} (${extendedPrecision.house9Info.placedRashi}) यांतील गुप्त हिशोब येथे उलगडतो.`,
        hi: `${lagnaRashiName} लग्न की निष्ठा और भाग्येश ${extendedPrecision.house9Info.lordName} (${extendedPrecision.house9Info.placedRashi}) के बीच का गुप्त कर्म-लेख यहां खुलता है।`,
        te: `${lagnaRashiName} లగ్న నిబద్ధత మరియు భాగ్యాధిపతి ${extendedPrecision.house9Info.lordName} (${extendedPrecision.house9Info.placedRashi}) మధ్య ఉన్న ఆంతరంగిక లెక్కను చూడండి.`,
        ta: `${lagnaRashiName} லக்ன நேர்மைக்கும் பாக்கியாதிபதி ${extendedPrecision.house9Info.lordName} (${extendedPrecision.house9Info.placedRashi}) பலத்திற்கும் இடையிலான ரகசியக் கணக்கைப் பாருங்கள்.`,
        en: `Measuring your unseen deposits: 9th fortune lord ${extendedPrecision.house9Info.lordName} in ${extendedPrecision.house9Info.placedRashi} keeps strict account of every favor people forgot to repay.`
      },
      3: {
        kn: `ಮನೆಯ ಎಲ್ಲಾ ಜವಾಬ್ದಾರಿ, ಹಣಕಾಸಿನ ಒತ್ತಡ ಮತ್ತು ಬೇರೆಯವರ ಕೆಲಸಗಳನ್ನೂ ತಾವೇ ಹೊತ್ತುಕೊಂಡರೂ ಕೃತಜ್ಞತೆ ಸಿಗದಿರುವ ಆ ಸತ್ಯಕ್ಕೆ ${lagnaRashiName} ಲಗ್ನದ ನಿಷ್ಠೆಯೇ ಕಾರಣ.`,
        mr: `घराची सर्व जबाबदारी, खर्च आणि इतरांचे प्रश्नही स्वतः अंगावर घेऊन वर शांत राहण्याचा हा स्वभाव तुमच्या ${lagnaRashiName} लग्नाच्या निष्ठेतून येतो.`,
        hi: `परिवार की हर जिम्मेदारी, समय और दूसरों के काम भी चुपचाप संभाल लेने के बावजूद श्रेय न मिलने की असली वजह आपका ${lagnaRashiName} स्वभाव है।`,
        te: `ఇంట్లో ప్రతి బాధ్యతను, ఇతరుల పనులను సైతం మీరే మౌనంగా మోస్తున్నా తగిన గుర్తింపు దక్కకపోవడానికి మీ ${lagnaRashiName} నిబద్ధతే కారణం.`,
        ta: `குடும்பத்தின் எல்லாப் பொறுப்புகளையும் பிறர் வேலைகளையும் நீங்களே அமைதியாகச் சுமந்தாலும் பாராட்டு வராததற்கு உங்கள் ${lagnaRashiName} நேர்மையே காரணம்.`,
        en: `Always stepping in to settle family expenses, urgent favors, and awkward situations while expecting nothing back defines your ${lagnaRashiName} loyalty.`
      }
    },
    3: {
      0: {
        kn: `ಕಳೆದ ೨೪ ತಿಂಗಳ ಲೆಕ್ಕವನ್ನು ${moonRashiName} ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯಲ್ಲಿರುವ (${shaniTransitRashi}) ಶನಿಯ ಸ್ಥಾನದಿಂದ ನೇರವಾಗಿ ಪರೀಕ್ಷಿಸೋಣ.`,
        mr: `मागील २४ महिन्यांचा हिशोब तुमच्या ${moonRashiName} राशीपासून ${n(ctx.shaniHouseFromMoon)}व्या स्थानातील (${shaniTransitRashi}) शनीच्या गणितावरून थेट तपासूया.`,
        hi: `विगत २४ महीनों का सत्य आपकी ${moonRashiName} राशि से ${n(ctx.shaniHouseFromMoon)}वें भाव (${shaniTransitRashi}) में स्थित शनि के प्रत्यक्ष आधार पर परखते हैं।`,
        te: `గత 24 నెలల లెక్కలను మీ ${moonRashiName} రాశి నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థానంలో (${shaniTransitRashi}) ఉన్న శని గణితంతో సరిచూద్దాం.`,
        ta: `கடந்த 24 மாதக் கணக்கை உங்கள் ${moonRashiName} ராசிக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இடத்தில் (${shaniTransitRashi}) சஞ்சரிக்கும் சனியின் அடிப்படையில் சரிபார்ப்போம்.`,
        en: `Real astrology proves yesterday first: Saturn crossing House ${ctx.shaniHouseFromMoon} (${shaniTransitRashi}) from your ${moonRashiName} Moon audited your past 24 months.`
      },
      1: {
        kn: `${currentMahadasha}–${currentBhuktiLord} ದಶೆಯೊಳಗೆ ಕಳೆದ ಎರಡು ವರ್ಷಗಳ ${shaniTransitRashi} (${n(ctx.shaniTransitSav)} ಬಿಂದು) ಹಂತವು ನಿಮ್ಮ ತಾಳ್ಮೆಯನ್ನು ಹೇಗೆ ಕಟೆದಿದೆ ನೋಡಿ.`,
        mr: `चालू ${currentMahadasha}–${currentBhuktiLord} दशेत गेल्या दोन वर्षांतील ${shaniTransitRashi} (${n(ctx.shaniTransitSav)} गुण) टप्प्याने तुमची सहनशक्ती कशी तपासली ते पहा.`,
        hi: `सक्रिय ${currentMahadasha}–${currentBhuktiLord} दशा के भीतर बीते दो वर्षों में ${shaniTransitRashi} (${n(ctx.shaniTransitSav)} बिंदू) की कसौटी ने आपके धैर्य को किस तरह तराशा है, देखें।`,
        te: `ప్రస్తుత ${currentMahadasha}–${currentBhuktiLord} దశలో గత రెండేళ్ల ${shaniTransitRashi} (${n(ctx.shaniTransitSav)} బిందువులు) సంచారం మీ ఓర్పును ఎలా పరీక్షించిందో చూడండి.`,
        ta: `நடப்பு ${currentMahadasha}–${currentBhuktiLord} தசையில் கடந்த இரண்டு ஆண்டு ${shaniTransitRashi} (${n(ctx.shaniTransitSav)} பரல்கள்) சஞ்சாரம் உங்கள் பொறுமையை எப்படி அளந்தது எனப் பாருங்கள்.`,
        en: `Inside your ${currentMahadasha}–${currentBhuktiLord} arc, the ${ctx.shaniTransitSav}-bindu weight through ${shaniTransitRashi} (House ${ctx.shaniHouseFromMoon} from Moon) explains two sharp recent tests.`
      },
      2: {
        kn: `ಒಂದೆಡೆ ${n(maandiHouse)}ನೇ ಭಾವದ ಮಾಂದಿಯ ವಿಳಂಬ, ಮತ್ತೊಂದೆಡೆ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯ ಶನಿ ಪರೀಕ್ಷೆ — ಇವೆರಡೂ ಕಳೆದ ೨ ವರ್ಷಗಳಲ್ಲಿ ಕಲಿಸಿದ ಪಾಠವೇ ಬೇರೆ.`,
        mr: `एकीकडे ${n(maandiHouse)}व्या स्थानातील मांदीची परीक्षा आणि दुसरीकडे ${n(ctx.shaniHouseFromMoon)}व्या भावातील शनीचे वळण — या दोन्हींनी गेल्या २ वर्षांत मोठी स्पष्टता दिली.`,
        hi: `एक ओर ${n(maandiHouse)}वें भाव की मांदी और दूसरी ओर चंद्र से ${n(ctx.shaniHouseFromMoon)}वें स्थान का शनि — दोनों ने मिलकर पिछले २ वर्षों में गहरी परख दी।`,
        te: `ఒకవైపు ${n(maandiHouse)}వ స్థాన మాంది, మరోవైపు ${n(ctx.shaniHouseFromMoon)}వ స్థాన శని — ఇవి రెండూ గత రెండేళ్లలో మీకు భిన్నమైన జీవిత పాఠాలు నేర్పాయి.`,
        ta: `ஒரு பக்கம் ${n(maandiHouse)}-ம் இட மாந்தியும், மறுபக்கம் ராசிக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இட சனியும் கடந்த 2 ஆண்டுகளில் தனித்துவமான பாடங்களைக் கற்பித்தன.`,
        en: `Pairing ${ctx.shaniHouseFromMoon}th-from-Moon Saturn against House ${maandiHouse} Maandi separates temporary setbacks from the permanent clarity you now carry.`
      },
      3: {
        kn: `ನಂಬಿದ ಆಪ್ತರ ಮಾತು ತಪ್ಪಿದಾಗ ಅಥವಾ ಶ್ರಮಕ್ಕೆ ತಕ್ಕ ಬೆಲೆ ಸಿಗದಾಗ ಆದ ನೋವುಗಳೇ, ${moonRashiName} ರಾಶಿಯವರಿಗೆ ಕಳೆದ ೨೪ ತಿಂಗಳಲ್ಲಿ ಯಾರನ್ನು ನಂಬಬೇಕು ಎಂಬ ಖಚಿತ ಪಾಠ ಕಲಿಸಿವೆ.`,
        mr: `जवळच्यांनी दिलेला शब्द पाळला नाही किंवा कष्टाचे मोल झाले नाही, याच प्रसंगांनी ${moonRashiName} राशीला गेल्या २४ महिन्यांत नेमकी पारख शिकवली.`,
        hi: `जब करीबी लोगों ने वादा निभाने में देरी की या मेहनत का सही श्रेय नहीं मिला, उन्हीं अनुभवों ने ${moonRashiName} राशि को बीते २४ महीनों में स्पष्ट परख सिखाई।`,
        te: `నమ్మిన వారు మాట తప్పినా లేదా మీ శ్రమకు తగిన గుర్తింపు ఆలస్యమైనా, ${moonRashiName} రాశి వారికి గత 24 నెలల అనుభవాలే ఖచ్చితమైన నిర్ణయ శక్తిని ఇచ్చాయి.`,
        ta: `நம்பியவர்கள் சொல் தவறிய தருணங்களும் உழைப்புக்கு அங்கீகாரம் தாமதமான நிகழ்வுகளுமே ${moonRashiName} ராசிக்குக் கடந்த 24 மாதங்களில் தெளிவான பாடமாக அமைந்தன.`,
        en: `Broken promises, uncredited hard work, and silent budget stress over the past 24 months taught your ${moonRashiName} Moon exactly who can be trusted.`
      }
    },
    4: {
      0: {
        kn: `ಗಡಿಯಾರದ ಮುಳ್ಳು ೯೯ನೇ ಸೆಕೆಂಡಿಗೆ ನಿಂತಂತೆ, ನಿಮ್ಮ ${n(maandiHouse)}ನೇ ಭಾವದ (${maandiRashiName}) ಮಾಂದಿಯು ಕೊನೆಯ ಕೊಂಡಿಯ ಬಳಿ ಸೂಕ್ಷ್ಮ ತಪಾಸಣೆ ನಡೆಸುತ್ತದೆ.`,
        mr: `घड्याळाचा काटा ९९व्या क्षणावर थांबावा तशी तुमच्या ${n(maandiHouse)}व्या स्थानातील (${maandiRashiName}) मांदी शक्ती अगदी शेवटच्या पायरीवर तपासणी करते.`,
        hi: `जैसे घड़ी की सुई ९९वें पड़ाव पर आकर थमे, ठीक वैसे ही आपके ${n(maandiHouse)}वें भाव (${maandiRashiName}) की मांदी सफलता के अंतिम द्वार पर जांच करती है।`,
        te: `గడియారపు ముల్లు 99వ క్షణం దగ్గర ఆగినట్లుగా, మీ ${n(maandiHouse)}వ స్థానంలోని (${maandiRashiName}) మాంది చివరి క్షణం పరిశీలన పెడుతుంది.`,
        ta: `கடிகார முள் 99-வது விநாடியில் நிற்பது போல், உங்கள் ${n(maandiHouse)}-ம் இட (${maandiRashiName}) மாந்தி கடைசிப் படியில் சோதனை வைக்கிறது.`,
        en: `Like a vault dial pausing at ninety-nine percent turn, Maandi inside House ${maandiHouse} (${maandiRashiName}) inspects the final step before completion.`
      },
      1: {
        kn: `ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನದ ${n(extendedPrecision.badhakaHouse)}ನೇ ಬಾಧಕ ಸ್ಥಾನ (${extendedPrecision.badhakaInfo.lordName}) ಹಾಗೂ ${n(maandiHouse)}ನೇ ಮನೆಯ ಮಾಂದಿ ಸೇರಿ ೯೯% ಹಂತದ ಆ ತಡೆಯನ್ನು ಸೃಷ್ಟಿಸಿವೆ.`,
        mr: `तुमच्या ${lagnaRashiName} लग्नाचे ${n(extendedPrecision.badhakaHouse)}वे बाधक स्थान (${extendedPrecision.badhakaInfo.lordName}) व ${n(maandiHouse)}व्या भावातील मांदी यांनी ९९% टप्प्यावरील तो अडथळा निर्माण केला आहे.`,
        hi: `आपके ${lagnaRashiName} लग्न का ${n(extendedPrecision.badhakaHouse)}वां बाधक भाव (${extendedPrecision.badhakaInfo.lordName}) और ${n(maandiHouse)}वें स्थान की मांदी मिलकर ९९% पर रुकने वाला यह चक्र बनाते हैं।`,
        te: `మీ ${lagnaRashiName} లగ్నానికి ${n(extendedPrecision.badhakaHouse)}వ బాధక స్థానం (${extendedPrecision.badhakaInfo.lordName}) మరియు ${n(maandiHouse)}వ స్థాన మాంది కలిసి 99% వద్ద ఈ ఆటంకం కలిగిస్తున్నాయి.`,
        ta: `உங்கள் ${lagnaRashiName} லக்னத்தின் ${n(extendedPrecision.badhakaHouse)}-ம் பாதக ஸ்தானம் (${extendedPrecision.badhakaInfo.lordName}) மற்றும் ${n(maandiHouse)}-ம் இட மாந்தி இணைந்து 99% தடையை உருவாக்குகின்றன.`,
        en: `Combining Badhaka House ${extendedPrecision.badhakaHouse} (${extendedPrecision.badhakaInfo.lordName}) with House ${maandiHouse} Maandi explains why near-finished deals stall at ninety-nine percent.`
      },
      2: {
        kn: `${ctx.maandiDomainAffected} ಕ್ಷೇತ್ರದಲ್ಲಿ ಕೆಲಸ ೯೯% ಪೂರ್ಣಗೊಂಡರೂ ಕೊನೆಯ ೧% ಸಹಿ ಅಥವಾ ಅನುಮತಿ ತಡವಾಗುವ ಆ ವಿಚಿತ್ರ ಅನುಭವದ ಗಣಿತ ಇಲ್ಲಿದೆ.`,
        mr: `${ctx.maandiDomainAffected} क्षेत्रात ९९% काम पूर्ण होऊनही शेवटच्या १% टप्प्यावर स्वाक्षरी किंवा मंजुरी का अडकते, त्याचे गणित येथे आहे.`,
        hi: `${ctx.maandiDomainAffected} में ९९% तैयारी पूरी होने पर भी अंतिम १% पर कागज़ या सहमति क्यों अटक जाती है, उसका सटीक सूत्र यहां देखें।`,
        te: `${ctx.maandiDomainAffected} విషయాల్లో 99% పూర్తయినా చివరి 1% సంతకం లేదా అంగీకారం ఎందుకు ఆలస్యమవుతుందో ఈ లెక్క చెబుతుంది.`,
        ta: `${ctx.maandiDomainAffected} சார்ந்த செயல்கள் 99% முடிந்த பிறகும் கடைசி 1% ஒப்புதல் ஏன் தாமதமாகிறது என்பதை இந்தக் கணிதம் விளக்குகிறது.`,
        en: `Zooming straight into ${ctx.maandiDomainAffected}: why 99% effort lands fast yet the last 1% lock asks for extra verification.`
      },
      3: {
        kn: `ದಾಖಲೆ ಸಹಿ, ಉದ್ಯೋಗ ಅನುಮತಿ ಅಥವಾ ಮನೆ ಒಪ್ಪಂದದಲ್ಲಿ ಎಲ್ಲಾ ತಯಾರಿ ಮುಗಿದು ಕೊನೆಯ ೧% ಹಂತದಲ್ಲಿ ತಡೆ ಬರುವ ಆ ಪ್ಯಾಟರ್ನ್‌ಗೆ ${n(maandiHouse)}ನೇ ಭಾವದ ೯೯% ಮಾಂದಿ ಸ್ಥಿತಿಯೇ ಕಾರಣ.`,
        mr: `कागदपत्रांवर सही, नोकरीचा निर्णय किंवा घराचा करार पूर्ण होऊन शेवटच्या १% टप्प्यावर काम अडकण्यामागे तुमच्या ${n(maandiHouse)}व्या भावातील ९९% मांदी बिंदू कारणीभूत आहे.`,
        hi: `दस्तावेज़, नौकरी की स्वीकृति या संपत्ति के सौदे में सारी तैयारी के बाद अंतिम १% चरण में देरी आने के पीछे आपके ${n(maandiHouse)}वें भाव की ९९% मांदी स्थिति सक्रिय रहती है।`,
        te: `సంతకాలు, ఉద్యోగ అనుమతి లేదా ఇంటి వ్యవహారాల్లో అంతా సిద్ధమైనా చివరి 1% దగ్గర ఆలస్యమయ్యే ధోరణికి మీ ${n(maandiHouse)}వ స్థాన 99% మాంది బలమే కారణం.`,
        ta: `ஆவணக் கையொப்பம், வேலை ஒப்புதல் அல்லது சொத்துப் பேச்சுவார்த்தையில் எல்லாம் முடிந்தும் கடைசி 1% கட்டத்தில் தாமதம் வருவதற்கு ${n(maandiHouse)}-ம் இட 99% மாந்தியே காரணம்.`,
        en: `When approvals, signatures, or family plans stay nearly finished yet stall over one small missing check at ninety-nine percent, House ${maandiHouse} explains why.`
      }
    },
    5: {
      0: {
        kn: `ನಿಮ್ಮ ಹುಟ್ಟು ಕ್ಷಣದ '${yogaName}' ಯೋಗ, '${karanaName}' ಕರಣ ಹಾಗೂ '${dominantElement}' ಸಂಯೋಜನೆಯೊಳಗೆ ಇಣುಕಿದಾಗ ನಿಮ್ಮ ಆಂತರಿಕ ನಿಯಮಾವಳಿ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.`,
        mr: `तुमच्या जन्माच्या '${yogaName}' योग, '${karanaName}' करण आणि '${dominantElement}' तत्त्वात डोकावता तुमची खरी स्वभाववैशिष्ट्ये स्पष्ट दिसतात.`,
        hi: `आपके जन्म के '${yogaName}' योग, '${karanaName}' करण और '${dominantElement}' प्रकृति के भीतर झांकने पर आपके व्यक्तित्व के मूल सत्य उभरते हैं।`,
        te: `మీ జన్మ '${yogaName}' యోగం, '${karanaName}' కరణం మరియు '${dominantElement}' తత్వం లోతుల్లోకి చూస్తే మీ అసలైన స్వభావం తెలుస్తుంది.`,
        ta: `உங்கள் பிறப்பு '${yogaName}' யோகம், '${karanaName}' கரணம் மற்றும் '${dominantElement}' இயல்பை ஆராயும்போது உங்கள் ஆழ்ந்த குணங்கள் புலப்படுகின்றன.`,
        en: `Open the engine room of ${yogaName} Yoga, ${karanaName} Karana, and ${dominantElement}—here sit the unspoken principles guiding your mind.`
      },
      1: {
        kn: `${ctx.elemWeights.fire}/${ctx.elemWeights.earth}/${ctx.elemWeights.air}/${ctx.elemWeights.water} ಪಂಚಭೂತ ತೂಕದಲ್ಲಿ '${dominantElement}' ಪ್ರಾಬಲ್ಯ ಹೊಂದಿರುವ ನೀವು ಹೊರಜಗತ್ತಿಗೆ ತೋರಿಸದ ೩ ಸತ್ಯಗಳಿವು.`,
        mr: `पंचतत्त्वांच्या रचनात्मक मापनात '${dominantElement}' प्रबळ असल्याने लोकांना न दिसणारी तुमची ३ अंतर्गत सत्ये येथे आहेत.`,
        hi: `पंचभूत संरचना में '${dominantElement}' की प्रधानता होने के कारण आपके भीतर के वे ३ मौन सत्य यहां स्पष्ट होते हैं जिन्हें लोग कम समझते हैं।`,
        te: `పంచభూతాలలో '${dominantElement}' బలంగా ఉన్న మీలో బయటి వారికి కనిపించని 3 ముఖ్య లక్షణాలు ఇక్కడ స్పష్టమవుతున్నాయి.`,
        ta: `பஞ்சபூத அமைப்பில் '${dominantElement}' ஆதிக்கம் கொண்ட உங்களின் வெளி உலகம் அறியாத 3 உள்ளார்ந்த உண்மைகள் இவை.`,
        en: `Ranked across your birth sky's four elements, ${dominantElement} stands dominant—shaping three quiet rules you live by.`
      },
      2: {
        kn: `ಲಗ್ನ ಭಾವದ ${n(savByHouse[1])} ಬಿಂದುಗಳು ಮತ್ತು '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' ಬಲವು ನಿಮ್ಮ ನೇರ ನೋಟ ಹಾಗೂ ಸ್ವಾಭಿಮಾನವನ್ನು ರಕ್ಷಿಸುತ್ತಿವೆ.`,
        mr: `लग्न भावातील ${n(savByHouse[1])} बिंदू आणि '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' ही ग्रहताकद तुमच्या स्पष्टवक्तेपणाचे रक्षण करते.`,
        hi: `लग्न भाव के ${n(savByHouse[1])} बिंदू तथा '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' का ग्रह-बल आपकी स्वाभिमानी दृष्टि को सुरक्षित रखता है।`,
        te: `లగ్నంలోని ${n(savByHouse[1])} బిందువులు మరియు '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' బలం మీ ఆత్మాభిమానాన్ని కాపాడుతున్నాయి.`,
        ta: `லக்னத்தின் ${n(savByHouse[1])} பரல்களும் '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' கிரக பலமும் உங்கள் சுயமரியாதையைப் பாதுகாக்கின்றன.`,
        en: `Backed by ${savByHouse[1]} Lagna bindus and '${extendedPrecision.precisionProfileSummary.dignifiedSummary}', your radar reads motives far faster than you let on.`
      },
      3: {
        kn: `ಅಗ್ನಿ, ಭೂಮಿ, ವಾಯು, ಜಲ ಎಂಬ ನಾಲ್ಕು ತತ್ವಗಳ ತಕ್ಕಡಿಯಲ್ಲಿ ನಿಮ್ಮ ${lagnaRashiName}–${moonRashiName} ಸಂಯೋಜನೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ನೋಡಿ.`,
        mr: `अग्नि, पृथ्वी, वायू व जल या तराजूत तुमचे ${lagnaRashiName}–${moonRashiName} व्यक्तिमत्त्व कसे काम करते ते पहा.`,
        hi: `अग्नि, पृथ्वी, वायु और जल के संतुलन में आपका ${lagnaRashiName}–${moonRashiName} व्यक्तित्व किस तरह काम करता है, जानिए।`,
        te: `అగ్ని, భూమి, వాయు, జల తత్వాల త్రాసులో మీ ${lagnaRashiName}–${moonRashiName} వ్యక్తిత్వం ఎలా పనిచేస్తుందో గమనించండి.`,
        ta: `நெருப்பு, நிலம், காற்று, நீர் என்ற நான்கு தத்துவத் தராசில் உங்கள் ${lagnaRashiName}–${moonRashiName} ஆளுமை எவ்வாறு இயங்குகிறது எனப் பாருங்கள்.`,
        en: `Imagine a four-element scale balancing ${lagnaRashiName} drive with ${moonRashiName} feeling—watch which side tips first under pressure.`
      }
    },
    6: {
      0: {
        kn: `ಕೆಲವು ದಿನಗಳಲ್ಲಿ ಕಡಿಮೆ ಪ್ರಯತ್ನದಲ್ಲೇ ಮುಖ್ಯ ಕೆಲಸಗಳು ಸರಾಗವಾಗಿ ಕೈಗೂಡಿದರೆ, ಮತ್ತೆ ಕೆಲವು ದಿನ ಅನಗತ್ಯ ಅಡ್ಡಿ ಎದುರಾಗುವುದಕ್ಕೆ ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನದ ಯೋಗಿ '${yogiPlanetName}' ಪ್ರಭಾವವೇ ನೇರ ಕಾರಣ.`,
        mr: `काही दिवशी कमी श्रमात महत्त्वाची कामे सहज मार्गी लागतात तर काही दिवशी अडथळे येतात — यामागे तुमच्या ${lagnaRashiName} लग्नाचा योगी '${yogiPlanetName}' सक्रिय असतो.`,
        hi: `कुछ दिनों में कम प्रयास में ही प्रमुख कार्य सध जाते हैं जबकि अन्य दिनों में अनावश्यक देरी होती है — इसका कारण आपकी ${lagnaRashiName} कुंडली के योगी '${yogiPlanetName}' हैं।`,
        te: `కొన్ని రోజుల్లో తక్కువ శ్రమతోనే ముఖ్య పనులు సులభంగా పూర్తికావడానికి, మరికొన్ని రోజుల్లో ఆలస్యమవడానికి మీ ${lagnaRashiName} లగ్న యోగి '${yogiPlanetName}' బలమే కారణం.`,
        ta: `சில நாட்களில் குறைந்த முயற்சியில் பெரிய வேலைகள் எளிதாக முடிவதற்கும், சில நாட்களில் தடை ஏற்படுவதற்கும் உங்கள் ${lagnaRashiName} லக்ன யோகி '${yogiPlanetName}' நேரடிக் காரணமாகிறது.`,
        en: `Notices how important calls, savings decisions, and approvals move smoothly on specific days for your ${lagnaRashiName} Ascendant—Yogi ${yogiPlanetName} governs that timing directly.`
      },
      1: {
        kn: `ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ ${nakshatraName} ಹಾಗೂ ಧನ-ಲಾಭ ಸ್ಥಾನಗಳ (${n(savByHouse[2])}/${n(savByHouse[11])} ಬಿಂದು) ನೇರ ಮಿತ್ರನಾದ '${yogiPlanetName}' ದಿನವನ್ನು ಹೇಗೆ ಬಳಸಬೇಕು ತಿಳಿಯಿರಿ.`,
        mr: `तुमचे ${nakshatraName} नक्षत्र आणि धन-लाभ स्थानांचा (${n(savByHouse[2])}/${n(savByHouse[11])} गुण) खरा मित्र म्हणजे योगी '${yogiPlanetName}'.`,
        hi: `आपके ${nakshatraName} नक्षत्र और धन-लाभ भावों (${n(savByHouse[2])}/${n(savByHouse[11])} बिंदू) का सच्चा मित्र योगी '${yogiPlanetName}' है।`,
        te: `మీ ${nakshatraName} నక్షత్రానికి మరియు ధన-లాభ స్థానాలకు (${n(savByHouse[2])}/${n(savByHouse[11])} బిందువులు) నిజమైన మిత్రుడు యోగి '${yogiPlanetName}'.`,
        ta: `உங்கள் ${nakshatraName} நட்சத்திரத்திற்கும் தன-லாப இடங்களுக்கும் (${n(savByHouse[2])}/${n(savByHouse[11])} பரல்கள்) உண்மையான நண்பன் யோகி '${yogiPlanetName}'.`,
        en: `Linked straight to your ${nakshatraName} chart wealth houses (${savByHouse[2]} & ${savByHouse[11]} bindus), Yogi ${yogiPlanetName} vs Avayogi ${avayogiPlanetName} splits lucky days from costly noise.`
      },
      2: {
        kn: `${moonRashiName} ರಾಶಿಯವರಿಗೆ '${ctx.localizedYogiDay}' ಮತ್ತು '${ctx.localizedYogiDirection}' ದಿಕ್ಕು ಪರವಾಗಿ ಕೆಲಸ ಮಾಡಿದರೆ, '${avayogiPlanetName}' ತರಂಗದ ದಿನಗಳು ಆತುರಕ್ಕೆ ಎಚ್ಚರಿಕೆ ನೀಡುತ್ತವೆ.`,
        mr: `${moonRashiName} राशीसाठी '${ctx.localizedYogiDay}' व '${ctx.localizedYogiDirection}' दिशा वेग दुप्पट करतात, तर '${avayogiPlanetName}' च्या दिवशी घाई महागात पडते.`,
        hi: `${moonRashiName} राशि हेतु '${ctx.localizedYogiDay}' और '${ctx.localizedYogiDirection}' दिशा जहां संबल बढ़ाते हैं, वहीं '${avayogiPlanetName}' की घड़ी में जल्दबाजी से बचना आवश्यक होता है।`,
        te: `${moonRashiName} రాశికి '${ctx.localizedYogiDay}' మరియు '${ctx.localizedYogiDirection}' దిశ వేగాన్ని పెంచితే, '${avayogiPlanetName}' ప్రభావ సమయంలో తొందరపాటు పనికిరాదు.`,
        ta: `${moonRashiName} ராசிக்கு '${ctx.localizedYogiDay}' மற்றும் '${ctx.localizedYogiDirection}' திசை பலத்தைக் கூட்டும்போது, '${avayogiPlanetName}' நேரத்தில் அவசரம் தவிர்க்க வேண்டும்.`,
        en: `Inside your ${moonRashiName} horizon, ${ctx.localizedYogiDay} (${ctx.localizedYogiDirection}) opens clean shortcuts while ${avayogiPlanetName} energy punishes rushed promises.`
      },
      3: {
        kn: `ಹಣಕಾಸು, ಉದ್ಯೋಗ ಮಾತುಕತೆ ಅಥವಾ ದೊಡ್ಡ ನಿರ್ಧಾರಕ್ಕೆ ಸರಿಹೊಂದುವ ಸಮಯ ಯಾವುದೆಂದು ಕೇಳಿದರೆ, ${lagnaRashiName}–${moonRashiName} ಜಾತಕಕ್ಕೆ ಖಚಿತವಾಗಿ ಯೋಗಿ '${yogiPlanetName}' ದಿಕ್ಕೇ ವಿಜಯ ಕೊಡುತ್ತದೆ.`,
        mr: `नोकरीचा निर्णय, पैशाचा व्यवहार किंवा महत्त्वाची बैठक केव्हा घ्यावी याचे अचूक उत्तर तुमच्या ${lagnaRashiName}–${moonRashiName} पत्रिकेत योगी '${yogiPlanetName}' ठरवतो.`,
        hi: `निवेश, नौकरी संबंधी चर्चा या बड़ा पारिवारिक निर्णय कब लेना उचित है, इसका सटीक उत्तर आपकी ${lagnaRashiName}–${moonRashiName} कुंडली में योगी '${yogiPlanetName}' से मिलता है।`,
        te: `ఆర్థిక నిర్ణయాలు, ఉద్యోగ చర్చలు లేదా ముఖ్య పనులు ఎప్పుడు చేపట్టాలనే దానికి మీ ${lagnaRashiName}–${moonRashiName} జాతకంలో యోగి '${yogiPlanetName}' ఖచ్చితమైన మార్గం చూపుతోంది.`,
        ta: `பண முடிவுகள், வேலைப் பேச்சுவார்த்தைகள் மற்றும் முக்கிய சந்திப்புகளை எப்போது நடத்த வேண்டும் என்பதை உங்கள் ${lagnaRashiName}–${moonRashiName} ஜாதகத்தில் யோகி '${yogiPlanetName}' உறுதியாகத் தீர்மானிக்கிறது.`,
        en: `When deciding the right day for salary talks, school admissions, or property papers, your ${lagnaRashiName}–${moonRashiName} chart proves Yogi ${yogiPlanetName} is your clearest advantage.`
      }
    },
    7: {
      0: {
        kn: `ಈಗ ನಿಮ್ಮ ಜೀವನ ರಥದ ಸಾರಥ್ಯ ವಹಿಸಿರುವ '${currentMahadasha}' ಮಹಾದಶೆ ಹಾಗೂ '${currentBhuktiLord}' ಭುಕ್ತಿ (${n(bhuktiEndDate)}ರವರೆಗೆ) ಎಂತಹ ಅಧ್ಯಾಯ ಬರೆಯುತ್ತಿದೆ ನೋಡೋಣ.`,
        mr: `सध्या तुमच्या आयुष्याची सूत्रे सांभाळणारी '${currentMahadasha}' महादशा आणि '${currentBhuktiLord}' भुक्ती (${n(bhuktiEndDate)} पर्यंत) कोणता नवा अध्याय लिहित आहे ते पहा.`,
        hi: `वर्तमान में आपके जीवन की बागडोर संभाल रहे '${currentMahadasha}' महादशा स्वामी एवं '${currentBhuktiLord}' भुक्ति (${n(bhuktiEndDate)} तक) कैसा अध्याय रच रहे हैं, आइए देखें।`,
        te: `ప్రస్తుతం మీ జీవిత రథాన్ని నడిపిస్తున్న '${currentMahadasha}' మహర్దశ మరియు '${currentBhuktiLord}' భుక్తి (${n(bhuktiEndDate)} వరకు) రాస్తున్న కొత్త అధ్యాయాన్ని చూద్దాం.`,
        ta: `தற்போது உங்கள் வாழ்க்கைப் பயணத்தை இயக்கும் '${currentMahadasha}' மகாதசை மற்றும் '${currentBhuktiLord}' புக்தி (${n(bhuktiEndDate)} வரை) உருவாக்கும் அத்தியாயத்தைக் காண்போம்.`,
        en: `Inside your active timeline, ${currentMahadasha} Mahadasha and ${currentBhuktiLord} Bhukti (running to ${bhuktiEndDate}) now set the pace and theme of your days.`
      },
      1: {
        kn: `${lagnaRashiName} ಲಗ್ನದ ಪ್ರಮುಖ ${currentMahadasha} ದಶೆ ಮತ್ತು ${currentBhuktiLord} ಭುಕ್ತಿ (${n(bhuktiEndDate)}ರವರೆಗೆ) ಈಗ ಒಟ್ಟಾಗಿ ದಾರಿ ತೋರುತ್ತಿವೆ.`,
        mr: `${lagnaRashiName} लग्नासाठी ${currentMahadasha} मुख्य दशा व ${currentBhuktiLord} भुक्ती (${n(bhuktiEndDate)} पर्यंत) एकत्रितपणे वाट दाखवत आहेत.`,
        hi: `${lagnaRashiName} लग्न हेतु ${currentMahadasha} महादशा और ${currentBhuktiLord} भुक्ति (${n(bhuktiEndDate)} तक) मिलकर नई दिशा खोल रही हैं।`,
        te: `${lagnaRashiName} లగ్నానికి ${currentMahadasha} మహర్దశ మరియు ${currentBhuktiLord} భుక్తి (${n(bhuktiEndDate)} వరకు) కలిసి నడిపిస్తున్నాయి.`,
        ta: `${lagnaRashiName} லக்னத்திற்கு ${currentMahadasha} மகாதசையும் ${currentBhuktiLord} புக்தியும் (${n(bhuktiEndDate)} வரை) இணைந்து வழிநடத்துகின்றன.`,
        en: `Working hand in hand inside your ${lagnaRashiName} chart, ${currentMahadasha} Mahadasha and ${currentBhuktiLord} Bhukti set concrete pacing through ${bhuktiEndDate}.`
      },
      2: {
        kn: `ಹಳೆಯ ಕಾಲಘಟ್ಟದಿಂದ ಹೊಸ ಪರ್ವಕ್ಕೆ ಕಾಲಿಡುವಾಗ ${currentMahadasha}–${currentBhuktiLord} ಚಕ್ರವು ಯಾವುದನ್ನು ಹಿಂದೆ ಬಿಟ್ಟು ಯಾವುದನ್ನು ಮುಂದಕ್ಕೆ ತರುತ್ತಿದೆ ಗಮನಿಸಿ.`,
        mr: `जुन्या टप्प्यातून नव्या पर्वाकडे जाताना ${currentMahadasha}–${currentBhuktiLord} हे चक्र काय मागे सोडते आणि काय पुढे आणते ते पहा.`,
        hi: `एक अध्याय से दूसरे अध्याय में कदम रखते समय ${currentMahadasha}–${currentBhuktiLord} का यह चक्र किसे विदा कर रहा है और किसे निकट ला रहा है, देखिए।`,
        te: `పాత దశ నుండి కొత్త దశకు మారుతున్న వేళ ${currentMahadasha}–${currentBhuktiLord} చక్రం వేటిని వదిలేసి వేటిని దగ్గర చేస్తోందో చూడండి.`,
        ta: `பழைய கட்டத்திலிருந்து புதிய பருவத்திற்குள் நுழையும்போது ${currentMahadasha}–${currentBhuktiLord} சுழற்சி எதை விலக்கி எதை அருகில் கொண்டு வருகிறது எனப் பாருங்கள்.`,
        en: `Look at what ends versus what accelerates through ${bhuktiEndDate}: ${currentMahadasha} sets the broad horizon while ${currentBhuktiLord} delivers daily catalysts.`
      },
      3: {
        kn: `${n(bhuktiEndDate)}ರವರೆಗೆ ನಡೆಯುವ ${currentMahadasha}–${currentBhuktiLord} ಅವಧಿಯು ಹಳೆಯ ಅನಿಶ್ಚಿತತೆಯನ್ನು ಕೊನೆಗೊಳಿಸಿ, ಜವಾಬ್ದಾರಿ ಮತ್ತು ಆದಾಯದಲ್ಲಿ ಸ್ಪಷ್ಟ ತೀರ್ಮಾನ ನೀಡಲಿದೆ.`,
        mr: `${n(bhuktiEndDate)} पर्यंत चालणारी ही ${currentMahadasha}–${currentBhuktiLord} दशा जुनी अनिश्चितता संपवून काम आणि आर्थिक नियोजनात स्पष्ट दिशा देते.`,
        hi: `${n(bhuktiEndDate)} तक चलने वाली यह ${currentMahadasha}–${currentBhuktiLord} अवधि पुरानी दुविधा समाप्त कर कार्य एवं आर्थिक स्थिति में स्पष्ट निर्णय दिलाती है।`,
        te: `${n(bhuktiEndDate)} వరకు సాగే ఈ ${currentMahadasha}–${currentBhuktiLord} కాలం పాత అనిశ్చితిని తొలగించి, పని మరియు ఆర్థిక విషయాల్లో స్పష్టమైన ఫలితాన్ని ఇస్తుంది.`,
        ta: `${n(bhuktiEndDate)} வரை நீடிக்கும் ${currentMahadasha}–${currentBhuktiLord} காலம் பழைய குழப்பங்களை முடிவுக்குக் கொண்டுவந்து, பணி மற்றும் நிதியில் உறுதியான மாற்றத்தைத் தரும்.`,
        en: `Running precisely through ${bhuktiEndDate}, this ${currentMahadasha}–${currentBhuktiLord} phase closes indecisive waiting and locks in concrete routine stability.`
      }
    },
    8: {
      0: {
        kn: `${shaniTransitRashi} ರಾಶಿಯಲ್ಲಿ ಸಾಗುತ್ತಿರುವ ಶನಿಯು ನಿಮ್ಮ ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯಲ್ಲಿ ಕುಳಿತು ಕರ್ಮ-ಲಾಭಗಳನ್ನು (${n(savByHouse[10])}/${n(savByHouse[11])} ಬಿಂದು) ತೂಗುತ್ತಿದ್ದಾನೆ.`,
        mr: `${shaniTransitRashi} मधून जाणारा शनी तुमच्या चंद्रापासून ${n(ctx.shaniHouseFromMoon)}व्या स्थानी बसून कर्म-लाभाचे (${n(savByHouse[10])}/${n(savByHouse[11])} गुण) मोजमाप करत आहे.`,
        hi: `${shaniTransitRashi} से संचार करते हुए शनि आपके चंद्र से ${n(ctx.shaniHouseFromMoon)}वें स्थान पर स्थित होकर कर्म एवं लाभ (${n(savByHouse[10])}/${n(savByHouse[11])} बिंदू) की दृढ़ता तौल रहे हैं।`,
        te: `${shaniTransitRashi} లో సంచరిస్తున్న శని మీ చంద్రుని నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థానంలో ఉండి కర్మ-లాభ స్థానాలను (${n(savByHouse[10])}/${n(savByHouse[11])} బిందువులు) సరిచూస్తోంది.`,
        ta: `${shaniTransitRashi} வழியே செல்லும் சனி உங்கள் ராசிக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இடத்தில் அமர்ந்து தொழில்-லாப பலத்தை (${n(savByHouse[10])}/${n(savByHouse[11])} பரல்கள்) எடைபோடுகிறது.`,
        en: `Operating from House ${ctx.shaniHouseFromMoon} (${shaniTransitRashi}) relative to your ${moonRashiName} Moon, Saturn tests the real durability of your work and gains (${savByHouse[10]}/${savByHouse[11]} bindus).`
      },
      1: {
        kn: `ನಿಮ್ಮ ${moonRashiName} ರಾಶಿಯ ಮೇಲಿನ ${n(ctx.shaniTransitSav)} ಅಷ್ಟಕವರ್ಗ ಬಿಂದುಗಳ ಶನಿ ಪ್ರಭಾವವು ಮೇಲ್ನೋಟದ ಭಯಕ್ಕಿಂತ ಗಟ್ಟಿ ಶಿಸ್ತನ್ನು ಕಟ್ಟಿಕೊಡುತ್ತಿದೆ.`,
        mr: `तुमच्या ${moonRashiName} राशीसापेक्ष ${n(ctx.shaniTransitSav)} अष्टकवर्ग बिंदूंचा शनी प्रभाव भीतीऐवजी पक्की शिस्त उभारत आहे.`,
        hi: `आपकी ${moonRashiName} राशि के सापेक्ष ${n(ctx.shaniTransitSav)} अष्टकवर्ग बिंदुओं वाला शनि गोचर भय नहीं, अपितु अडिग अनुशासन निर्मित कर रहा है।`,
        te: `మీ ${moonRashiName} రాశికి ${n(ctx.shaniTransitSav)} బిందువుల బలంతో ఉన్న శని గోచారం భయం కంటే గట్టి క్రమశిక్షణను నిర్మిస్తోంది.`,
        ta: `உங்கள் ${moonRashiName} ராசிக்கு ${n(ctx.shaniTransitSav)} பரல்களுடன் நகரும் சனி அச்சத்தை விட உறுதியான ஒழுக்கத்தைக் கட்டி எழுப்புகிறது.`,
        en: `Carrying ${ctx.shaniTransitSav} Sarvashtakavarga bindus inside ${shaniTransitRashi}, Saturn removes shortcuts from House ${ctx.shaniHouseFromMoon} of your lunar sky.`
      },
      2: {
        kn: `${moonRashiName} ರಾಶಿಯ ಮೇಲಿನ ${shaniTransitRashi} ಶನಿ ಸಂಚಾರದಲ್ಲಿ (${n(ctx.shaniHouseFromMoon)}ನೇ ಸ್ಥಾನ) ತಾತ್ಕಾಲಿಕ ಮೆಚ್ಚುಗೆಗಳು ಹಿಂದೆ ಸರಿದು ಗಟ್ಟಿ ಅನುಭವ ಮಾತ್ರ ನಿಮ್ಮ ಸುತ್ತ ನಿಲ್ಲುತ್ತಿದೆ.`,
        mr: `${moonRashiName} राशीसापेक्ष ${shaniTransitRashi} शनी गोचरात (${n(ctx.shaniHouseFromMoon)}वे स्थान) तात्पुरते दाखवेकरी मागे हटून केवळ ठोस अनुभवच जवळ टिकतो.`,
        hi: `${moonRashiName} राशि के सापेक्ष ${shaniTransitRashi} के शनि गोचर (${n(ctx.shaniHouseFromMoon)}वां स्थान) में अस्थायी दिखावे पीछे हटकर केवल विश्वसनीय साथी ही टिकते हैं।`,
        te: `${moonRashiName} రాశికి ${shaniTransitRashi} శని సంచారంలో (${n(ctx.shaniHouseFromMoon)}వ స్థానం) తాత్కాలిక పొగడ్తలు తొలగి అసలైన నైపుణ్యం మాత్రమే నిలుస్తుంది.`,
        ta: `${moonRashiName} ராசிக்கு ${shaniTransitRashi} சனி பெயர்ச்சியில் (${n(ctx.shaniHouseFromMoon)}-ம் இடம்) தற்காலிகப் புகழ்ச்சிகள் விலகித் திடமான அனுபவமே நிலைக்கிறது.`,
        en: `Under Saturn moving across House ${ctx.shaniHouseFromMoon} (${shaniTransitRashi}) from your ${moonRashiName} Moon, fair-weather hype exits while 10-year credibility locks in.`
      },
      3: {
        kn: `ಅರೆಬರೆ ಕೆಲಸ ಅಥವಾ ಆತುರದ ಭರವಸೆಗಳನ್ನು ನಿಲ್ಲಿಸಿ ನಿಯಮಿತ ಸಮಯ ಪಾಲಿಸಿದರೆ, ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯ ಶನಿ ಖಚಿತವಾಗಿ ದೀರ್ಘಕಾಲದ ಭದ್ರತೆ ಮತ್ತು ಗೌರವ ಕೊಡುತ್ತದೆ.`,
        mr: `अर्धवट कामे आणि घाईचे निर्णय टाळून रोजची नियमित शिस्त पाळल्यास ${n(ctx.shaniHouseFromMoon)}व्या भावातील शनी निश्चितपणे दीर्घकालीन स्थैर्य व मान मिळवून देतो.`,
        hi: `अधूरे कार्य और जल्दबाजी के वादे छोड़कर नियमित अनुशासन अपनाने पर ${n(ctx.shaniHouseFromMoon)}वें स्थान का शनि निश्चित रूप से दीर्घकालिक सुरक्षा एवं प्रतिष्ठा दिलाता है।`,
        te: `అసంపూర్ణ పనులు, తొందరపాటు నిర్ణయాలు మాని క్రమశిక్షణ పాటిస్తే, ${n(ctx.shaniHouseFromMoon)}వ స్థాన శని ఖచ్చితంగా దీర్ఘకాలిక ఆర్థిక భద్రత మరియు గౌరవాన్ని ఇస్తుంది.`,
        ta: `அவசர முடிவுகளைத் தவிர்த்து அன்றாட ஒழுங்கைக் கடைப்பிடித்தால், ${n(ctx.shaniHouseFromMoon)}-ம் இட சனி உறுதியாக நீண்டகாலப் பாதுகாப்பையும் நன்மதிப்பையும் வழங்கும்.`,
        en: `Cut half-hearted promises and stick cleanly to written routines: Saturn in House ${ctx.shaniHouseFromMoon} guarantees steady long-term security and respect.`
      }
    },
    9: {
      0: {
        kn: `ಜ್ಞಾನಕಾರಕ ಗುರುವು ${guruTransitRashi} ರಾಶಿಯಿಂದ ನಿಮ್ಮ ಚಂದ್ರನಿಗೆ ${n(ctx.guruHouseFromMoon)}ನೇ ಸ್ಥಾನದಲ್ಲಿ (${n(ctx.guruTransitSav)} ಬಿಂದು) ಹರಿಯುತ್ತಾ ಭಾಗ್ಯಾಧಿಪತಿ ${extendedPrecision.house9Info.lordName} ಬಲವನ್ನು ಎಚ್ಚರಿಸುತ್ತಿದೆ.`,
        mr: `देवगुरु बृहस्पती ${guruTransitRashi} राशीतून चंद्राच्या ${n(ctx.guruHouseFromMoon)}व्या स्थानी (${n(ctx.guruTransitSav)} गुण) राहून भाग्येश ${extendedPrecision.house9Info.lordName} ची शक्ती जागवत आहेत.`,
        hi: `देवगुरु बृहस्पति ${guruTransitRashi} से चंद्र के ${n(ctx.guruHouseFromMoon)}वें भाव (${n(ctx.guruTransitSav)} बिंदू) में संचार करते हुए भाग्येश ${extendedPrecision.house9Info.lordName} की शुभता जागृत कर रहे हैं।`,
        te: `గురు గ్రహం ${guruTransitRashi} లో మీ చంద్రునికి ${n(ctx.guruHouseFromMoon)}వ స్థానం (${n(ctx.guruTransitSav)} బిందువులు) ద్వారా భాగ్యాధిపతి ${extendedPrecision.house9Info.lordName} శక్తిని మేల్కొల్పుతోంది.`,
        ta: `குரு பகவான் ${guruTransitRashi}-ல் உங்கள் ராசிக்கு ${n(ctx.guruHouseFromMoon)}-ம் இடத்தில் (${n(ctx.guruTransitSav)} பரல்கள்) இருந்து பாக்கியாதிபதி ${extendedPrecision.house9Info.lordName} அருளைத் தூண்டுகிறார்.`,
        en: `Moving across House ${ctx.guruHouseFromMoon} from your Moon inside ${guruTransitRashi} (${ctx.guruTransitSav} bindus), Jupiter rekindles 9th fortune lord ${extendedPrecision.house9Info.lordName}.`
      },
      1: {
        kn: `${nakshatraName}ದ ಒಳನೋಟಕ್ಕೆ ${guruTransitRashi} ಗುರುವಿನ ಶುದ್ಧ ಬೆಳಕು ಸೇರಿ, ಚಿಕ್ಕ ವೃತ್ತದಿಂದ ವಿಶಾಲ ಯೋಚನೆಯತ್ತ ಮನಸ್ಸನ್ನು ಎಳೆಯುತ್ತಿದೆ.`,
        mr: `${nakshatraName} नक्षत्राच्या अंतर्ज्ञानाला ${guruTransitRashi} मधील गुरूचा प्रकाश मिळून संकुचित विचारांपलीकडची नवी दिशा दिसू लागली आहे.`,
        hi: `आपके ${nakshatraName} नक्षत्र की संवेदना को ${guruTransitRashi} स्थित गुरु का प्रकाश मिलते ही सीमित सोच के पार नया आकाश खुलने लगा है।`,
        te: `మీ ${nakshatraName} అంతర్దృష్టికి ${guruTransitRashi} లోని గురు కాంతి తోడవడంతో చిన్న పరిమితుల నుండి విశాల దృక్పథం కలుగుతోంది.`,
        ta: `உங்கள் ${nakshatraName} உள்ளுணர்வுடன் ${guruTransitRashi} குருவின் ஒளி இணையும்போது குறுகிய எல்லைகளைத் தாண்டிப் பெரிய பார்வை பிறக்கிறது.`,
        en: `Illuminating your ${nakshatraName} curiosity from ${guruTransitRashi}, Jupiter brings wise mentors and spacious optimism back into focus.`
      },
      2: {
        kn: `ಗುರು ಸಂಚಾರದ ${n(ctx.guruTransitSav)} ಬಿಂದುಗಳು ಹಾಗೂ ೫ನೇ ಜ್ಞಾನ ಸ್ಥಾನದ ${n(savByHouse[5])} ಬಿಂದುಗಳು ಸೇರಿ ಒತ್ತಡದ ಕಿಟಕಿಗಳನ್ನು ತೆರೆಯುತ್ತಿವೆ.`,
        mr: `गुरू गोचराचे ${n(ctx.guruTransitSav)} बिंदू आणि पंचम भावाचे ${n(savByHouse[5])} बिंदू मिळून अडलेल्या संवादात मोकळी हवा आणत आहेत.`,
        hi: `गुरु गोचर के ${n(ctx.guruTransitSav)} बिंदू और पंचम भाव के ${n(savByHouse[5])} बिंदू मिलकर रुके हुए संवादों में नई आशा भर रहे हैं।`,
        te: `గురు గోచారంలోని ${n(ctx.guruTransitSav)} బిందువులు మరియు 5వ స్థాన ${n(savByHouse[5])} బిందువులు ఆగిపోయిన పనులలో కొత్త ఆశను నింపుతున్నాయి.`,
        ta: `குரு கோசாரத்தின் ${n(ctx.guruTransitSav)} பரல்களும் 5-ம் இடத்தின் ${n(savByHouse[5])} பரல்களும் இணைந்து புதிய வளர்ச்சி வாய்ப்பைத் திறக்கின்றன.`,
        en: `Balancing ${ctx.guruTransitSav} transit bindus against House 5's ${savByHouse[5]} bindus shows exactly where relief replaces quiet self-doubt.`
      },
      3: {
        kn: `ಎಷ್ಟೇ ಗೊಂದಲವಿದ್ದರೂ ${guruTransitRashi} ಗುರುವು (${n(ctx.guruHouseFromMoon)}ನೇ ಸ್ಥಾನ) ಭಾಗ್ಯಾಧಿಪತಿ ${extendedPrecision.house9Info.lordName} ಮೂಲಕ ಒಬ್ಬ ನಂಬಿಕಸ್ಥ ಹಿರಿಯರ ಸರಿಯಾದ ಮಾರ್ಗದರ್ಶನವನ್ನು ಖಚಿತವಾಗಿ ಒದಗಿಸುತ್ತದೆ.`,
        mr: `गोंधळाच्या प्रसंगीही ${guruTransitRashi} मधील गुरू (${n(ctx.guruHouseFromMoon)}वे स्थान) भाग्येश ${extendedPrecision.house9Info.lordName} द्वारे अनुभवी व्यक्तीच्या एका अचूक सल्ल्यातून मार्ग मोकळा करतात.`,
        hi: `अनिश्चितता के क्षणों में भी ${guruTransitRashi} स्थित गुरु (${n(ctx.guruHouseFromMoon)}वां स्थान) भाग्येश ${extendedPrecision.house9Info.lordName} के बल से किसी विश्वसनीय वरिष्ठ के सटीक परामर्श द्वारा स्पष्ट रास्ता दिलाते हैं।`,
        te: `ఎంత గందరగోళం ఉన్నా ${guruTransitRashi} లోని గురువు (${n(ctx.guruHouseFromMoon)}వ స్థానం) భాగ్యాధిపతి ${extendedPrecision.house9Info.lordName} తోడుతో అనుభవజ్ఞుడైన ఒక ఆప్తుని సలహా ద్వారా సరైన దారి చూపుతారు.`,
        ta: `எவ்வளவு குழப்பம் இருந்தாலும் ${guruTransitRashi} குரு (${n(ctx.guruHouseFromMoon)}-ம் இடம்) பாக்கியாதிபதி ${extendedPrecision.house9Info.lordName} அருளால் நம்பிக்கையான ஒரு பெரியவரின் ஆலோசனை மூலம் தெளிவான வழியைத் திறப்பார்.`,
        en: `Whenever decisions stall under stress, Jupiter in ${guruTransitRashi} (House ${ctx.guruHouseFromMoon}) connects 9th lord ${extendedPrecision.house9Info.lordName} with one trustworthy mentor's practical solution.`
      }
    },
    10: {
      0: {
        kn: `ನಿಮ್ಮ ${moonRashiName} ಚಂದ್ರನಿಂದ ${n(ctx.rahuHouseFromMoon)}ನೇ ಮನೆಯಲ್ಲಿ ರಾಹು ಹಾಗೂ ರಾಶ್ಯಾಧಿಪತಿಗಳಾದ ${extendedPrecision.rahuDispositorName}–${extendedPrecision.ketuDispositorName} ಮನಸ್ಸಿನ ಎರಡು ಎಳೆತಗಳನ್ನು ನಿಯಂತ್ರಿಸುತ್ತಿವೆ.`,
        mr: `तुमच्या ${moonRashiName} चंद्रापासून ${n(ctx.rahuHouseFromMoon)}व्या स्थानातील राहु आणि स्वामी ${extendedPrecision.rahuDispositorName}–${extendedPrecision.ketuDispositorName} मनाच्या दोन टोकांची ओढाताण दाखवतात.`,
        hi: `आपकी ${moonRashiName} राशि से ${n(ctx.rahuHouseFromMoon)}वें भाव का राहु तथा उसके स्वामी ${extendedPrecision.rahuDispositorName}–${extendedPrecision.ketuDispositorName} मन के भीतर की दो विपरीत धाराओं को चला रहे हैं।`,
        te: `మీ ${moonRashiName} రాశి నుండి ${n(ctx.rahuHouseFromMoon)}వ స్థానంలో ఉన్న రాహువు మరియు అధిపతులు ${extendedPrecision.rahuDispositorName}–${extendedPrecision.ketuDispositorName} మీలోని రెండు ఆలోచనలను నడిపిస్తున్నారు.`,
        ta: `உங்கள் ${moonRashiName} ராசியிலிருந்து ${n(ctx.rahuHouseFromMoon)}-ம் இட ராகு மற்றும் அதிபதிகள் ${extendedPrecision.rahuDispositorName}–${extendedPrecision.ketuDispositorName} மனதின் இரு இழுப்புகளை இயக்குகின்றன.`,
        en: `Rahu in House ${ctx.rahuHouseFromMoon} from your ${moonRashiName} Moon acts through dispositors ${extendedPrecision.rahuDispositorName} and ${extendedPrecision.ketuDispositorName}—explaining mixed signals.`
      },
      1: {
        kn: `${nakshatraName} ನಕ್ಷತ್ರದ ಸೂಕ್ಷ್ಮ ಮನಸ್ಸಿಗೆ ರಾಹು ವೇಗ ಕೊಟ್ಟಾಗ, ಕೇತುವು ಮೌನದ ಕಡೆಗೆ ಎಳೆಯುವ ಆ ಆಂತರಿಕ ತಾಕಲಾಟವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.`,
        mr: `${nakshatraName} नक्षत्राच्या संवेदनशील मनाला राहु वेगाने पुढे ढकलतो, तर केतू शांत अलिप्तपणाकडे ओढतो — हा समतोल कसा साधायचा ते पहा.`,
        hi: `आपके ${nakshatraName} नक्षत्र के संवेदनशील मन को जब राहु तीव्र गति देता है और केतु मौन की ओर खींचता है, तो इस द्वंद्व का रहस्य यहां समझें।`,
        te: `${nakshatraName} నక్షత్ర మనసుకు రాహువు వేగాన్ని ఇస్తుంటే, కేతువు ప్రశాంత వైరాగ్యాన్ని ఎందుకు ఇస్తోందో లోతుగా చూద్దాం.`,
        ta: `${nakshatraName} நட்சத்திர மனதை ராகு வேகமாகத் தூண்டவும், கேது அமைதியை நோக்கி இழுக்கவும் செய்யும் இந்த உள் போராட்டத்தை அறிவோம்.`,
        en: `Inside your ${nakshatraName} mind, Rahu craves giant leaps while Ketu abruptly tires of shallow applause—watch how to keep both grounded.`
      },
      2: {
        kn: `ಕಾಲ್ಪನಿಕ ಭಯ ಮತ್ತು ಕಾಗದದ ಮೇಲಿನ ನೈಜ ಸತ್ಯ — ಇವೆರಡರ ನಡುವಿನ ವ್ಯತ್ಯಾಸವನ್ನು ${extendedPrecision.rahuDispositorName} (${n(extendedPrecision.rahuDispositorHouse)}ನೇ ಮನೆ) ತೋರಿಸುತ್ತಿದೆ.`,
        mr: `काल्पनिक भीती आणि कागदावरील प्रत्यक्ष वास्तव यांतील फरक ${extendedPrecision.rahuDispositorName} (${n(extendedPrecision.rahuDispositorHouse)}वे स्थान) स्पष्ट करून दाखवतो.`,
        hi: `काल्पनिक भय और प्रत्यक्ष तथ्यों के बीच का भेद आपके चार्ट के ${extendedPrecision.rahuDispositorName} (${n(extendedPrecision.rahuDispositorHouse)}वां भाव) साफ़ दिखाते हैं।`,
        te: `ఊహాజనిత భయానికి మరియు నిజమైన వాస్తవానికి మధ్య తేడాను ${extendedPrecision.rahuDispositorName} (${n(extendedPrecision.rahuDispositorHouse)}వ స్థానం) స్పష్టం చేస్తోంది.`,
        ta: `கற்பனைப் பயத்திற்கும் நேரடி உண்மைக்கும் இடையிலான வேறுபாட்டை ${extendedPrecision.rahuDispositorName} (${n(extendedPrecision.rahuDispositorHouse)}-ம் வீடு) தெளிவுபடுத்துகிறது.`,
        en: `Comparing shadow rumor against concrete evidence via ${extendedPrecision.rahuDispositorName} (House ${extendedPrecision.rahuDispositorHouse}) turns nervous haste back into calm leverage.`
      },
      3: {
        kn: `ದಿಢೀರ್ ಲಾಭದ ಆಸೆ ಅಥವಾ ಊಹಾಪೋಹದ ಸಲಹೆಗೆ ತಲೆಬಾಗದೆ, ಕಾಗದದ ದಾಖಲೆಗಳನ್ನು ತಾವೇ ಪರಿಶೀಲಿಸಿದರೆ ರಾಹು ಅಧಿಪತಿ ${extendedPrecision.rahuDispositorName} (${n(ctx.rahuHouseFromMoon)}ನೇ ಸ್ಥಾನ) ನಿಚ್ಚಳ ಗೆಲುವು ತರುತ್ತದೆ.`,
        mr: `झटपट फायद्याची आमिषे किंवा ऐकीव सल्ल्यांवर विश्वास न ठेवता कागदपत्रे स्वतः तपासल्यास ${n(ctx.rahuHouseFromMoon)}व्या राहुचा स्वामी ${extendedPrecision.rahuDispositorName} तुम्हाला अचूक निर्णय देतो.`,
        hi: `शीघ्र लाभ के लालच या सुनी-सुनाई सलाह से बचकर वास्तविक कागज़ी जांच करने पर चंद्र से ${n(ctx.rahuHouseFromMoon)}वें राहु के स्वामी ${extendedPrecision.rahuDispositorName} आपका निर्णय पूरी तरह सुरक्षित रखते हैं।`,
        te: `అకస్మాత్తుగా పెద్ద లాభాలనే ఆశలకు, పుకార్లకు లోనవకుండా స్వయంగా వివరాలు తనిఖీ చేస్తే ${n(ctx.rahuHouseFromMoon)}వ రాహు అధిపతి ${extendedPrecision.rahuDispositorName} ఖచ్చితమైన విజయాన్ని ఇస్తారు.`,
        ta: `திடீர் இலாப ஆசைக்கோ ஊகங்களுக்கோ மயங்காமல் ஆவணங்களை நேரில் சரிபார்த்தால் ${n(ctx.rahuHouseFromMoon)}-ம் இட ராகு அதிபதி ${extendedPrecision.rahuDispositorName} உறுதியான வெற்றியைத் தருவார்.`,
        en: `Ignoring rushed promises and verifying written paperwork directly turns House ${ctx.rahuHouseFromMoon} Rahu dispositor ${extendedPrecision.rahuDispositorName} into steady, certain advantage.`
      }
    },
    11: {
      0: {
        kn: `ನಿಮ್ಮ ${lagnaRashiName} ಕುಂಡಲಿಯಲ್ಲಿ ಜಾಗೃತಗೊಂಡಿರುವ '${ctx.detectedYogasSummary}' ಹಾಗೂ ರಾಜಯೋಗ ಶಕ್ತಿಗಳು ನಿಮಗೆ ವಿಶೇಷ ವೇದಿಕೆ ಕಟ್ಟುತ್ತಿವೆ.`,
        mr: `तुमच्या ${lagnaRashiName} पत्रिकेत कार्यरत असलेले '${ctx.detectedYogasSummary}' आणि सुप्त राजयोग तुमच्यासाठी मानाचे व्यासपीठ उभारत आहेत.`,
        hi: `आपकी ${lagnaRashiName} कुंडली में विद्यमान '${ctx.detectedYogasSummary}' तथा राजयोग शक्तियां आपके लिए सम्मान का मजबूत मंच तैयार कर रही हैं।`,
        te: `మీ ${lagnaRashiName} జాతకంలో ఉన్న '${ctx.detectedYogasSummary}' మరియు రాజయోగ శక్తులు మీకు ఉన్నత గౌరవాన్ని అందిస్తున్నాయి.`,
        ta: `உங்கள் ${lagnaRashiName} ஜாதகத்தில் அமைந்த '${ctx.detectedYogasSummary}' மற்றும் ராஜயோக ஆற்றல்கள் உங்களுக்குப் பெருமைமிகு மேடையை அமைக்கின்றன.`,
        en: `Inside your ${lagnaRashiName} chart sit royal patterns—highlighted by ${ctx.detectedYogasSummary}—quietly building earned authority.`
      },
      1: {
        kn: `ಲಗ್ನಾಧಿಪತಿ ${ctx.lagnaLordName} ಮತ್ತು ಚಂದ್ರ ರಾಶಿ ${moonRashiName}ದ ಪ್ರಬುದ್ಧತೆ ಸೇರಿ ಸಾಮಾನ್ಯ ಪರೀಕ್ಷೆಗಳಿಗಿಂತ ಮೇಲೇಳುವ ಗುಪ್ತ ವರದಾನವನ್ನು ನೀಡಿವೆ.`,
        mr: `लग्नेश ${ctx.lagnaLordName} आणि ${moonRashiName} चंद्र राशीची प्रगल्भता मिळून संकटातून पुन्हा वर येण्याचे अद्भुत वरदान देतात.`,
        hi: `लग्नेश ${ctx.lagnaLordName} एवं ${moonRashiName} चंद्र की परिपक्वता मिलकर हर ठोकर के बाद फिर से शिखर पर पहुंचने का वरदान रचती है।`,
        te: `లగ్నాధిపతి ${ctx.lagnaLordName} మరియు ${moonRashiName} రాశి పరిణతి కలిసి ఎన్ని సవాళ్ళు వచ్చినా తిరిగి ఎదిగే వరాన్ని ఇచ్చాయి.`,
        ta: `லக்னாதிபதி ${ctx.lagnaLordName} மற்றும் ${moonRashiName} ராசியின் பக்குவம் இணைந்து எந்தத் தடையையும் தாண்டி உயரும் வரத்தைத் தந்துள்ளன.`,
        en: `Pairing ${ctx.lagnaLordName} with ${moonRashiName} composure ensures setbacks never keep you down—each rebound leaves you sharper.`
      },
      2: {
        kn: `'${extendedPrecision.precisionProfileSummary.dignifiedSummary}' ಬಲವು ಕಷ್ಟದಲ್ಲೂ ಕುಗ್ಗದೆ ಮತ್ತೆ ಮೇಲೇಳುವ ನಿಮ್ಮ ಸಾಮರ್ಥ್ಯವನ್ನು ಖಚಿತಪಡಿಸುತ್ತದೆ — ಆರಂಭದ ತಡೆಗಳು ಈಗ ಗಟ್ಟಿ ಗೌರವವಾಗಿ ಬದಲಾಗುತ್ತಿವೆ.`,
        mr: `'${extendedPrecision.precisionProfileSummary.dignifiedSummary}' ही ताकद सिद्ध करते की सुरुवातीच्या संघर्षानंतर आता तुमचा सन्मान व आत्मविश्वास निश्चितपणे उंचावत आहे.`,
        hi: `'${extendedPrecision.precisionProfileSummary.dignifiedSummary}' का यह प्रबल योग प्रमाणित करता है कि प्रारंभिक संघर्ष के बाद अब आपका सम्मान और प्रभाव स्पष्ट रूप से उभर रहा है।`,
        te: `'${extendedPrecision.precisionProfileSummary.dignifiedSummary}' యోగం ప్రారంభ కష్టాల తర్వాత మీ ప్రతిభకు మరియు గౌరవానికి తిరుగులేని స్థానాన్ని ఖాయం చేస్తోంది.`,
        ta: `'${extendedPrecision.precisionProfileSummary.dignifiedSummary}' என்ற கிரக பலம் ஆரம்ப சோதனைகளுக்குப் பிறகு இப்போது உங்கள் மதிப்பும் செல்வாக்கும் உயரும் என்பதை உறுதிப்படுத்துகிறது.`,
        en: `Highlighted by '${extendedPrecision.precisionProfileSummary.dignifiedSummary}', your early tests built real credibility that now converts clearly into recognition.`
      },
      3: {
        kn: `${lagnaRashiName} ಲಗ್ನದ '${heroPlanetName}' ಮತ್ತು ಜಾತಕದ ರಾಜಯೋಗಗಳು ಇತರರ ಶಿಫಾರಸಿಲ್ಲದೆ ನಿಮ್ಮ ಸ್ವಂತ ಸಾಮರ್ಥ್ಯದಿಂದಲೇ ಗೌರವಯುತ ಸ್ಥಾನ ತಂದುಕೊಡುತ್ತವೆ.`,
        mr: `${lagnaRashiName} लग्नातील '${heroPlanetName}' व राजयोग कोणाच्याही मेहेरबानीशिवाय तुमच्या स्वतःच्या कर्तृत्वाने मानाचे स्थान नक्की मिळवून देतात.`,
        hi: `${lagnaRashiName} लग्न के '${heroPlanetName}' और राजयोग बिना किसी की कृपा के आपके स्वयं के परिश्रम से स्थायी पद व प्रतिष्ठा सुनिश्चित करते हैं।`,
        te: `${lagnaRashiName} లగ్నంలోని '${heroPlanetName}' మరియు రాజయోగాలు ఇతరుల దయతో కాకుండా మీ స్వశక్తితోనే ఉన్నత స్థానాన్ని ఖచ్చితంగా తెచ్చిపెడతాయి.`,
        ta: `${lagnaRashiName} லக்னத்தின் '${heroPlanetName}' மற்றும் ராஜயோகங்கள் பிறர் தயவால் அல்ல, உங்கள் சுய உழைப்பால் உயர்ந்த நிலையை நிச்சயம் தரும்.`,
        en: `Guided cleanly by ${heroPlanetName} inside ${lagnaRashiName} Lagna, earned competence—never borrowed favors—delivers your durable rise.`
      }
    },
    12: {
      0: {
        kn: `ನಿಮ್ಮ ೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[10])} ಬಿಂದುಗಳಿದ್ದು, ದಶಮೇಶ ${house10Info.lordName} ${n(house10Info.placedHouse)}ನೇ ಮನೆಯಿಂದ (${house10Info.placedRashi}) ವೃತ್ತಿಯ ಚುಕ್ಕಾಣಿ ಹಿಡಿದಿದ್ದಾನೆ.`,
        mr: `तुमच्या १०व्या कर्म भावात ${n(savByHouse[10])} गुण असून कर्मेश ${house10Info.lordName} ${n(house10Info.placedHouse)}व्या स्थानातून (${house10Info.placedRashi}) करिअरची दिशा दाखवतो.`,
        hi: `आपके दशम कर्म भाव में ${n(savByHouse[10])} बिंदू हैं तथा दशमेश ${house10Info.lordName} ${n(house10Info.placedHouse)}वें स्थान (${house10Info.placedRashi}) से आजीविका की कमान संभाले हैं।`,
        te: `మీ 10వ కర్మ స్థానంలో ${n(savByHouse[10])} బిందువులు ఉండి, దశమాధిపతి ${house10Info.lordName} ${n(house10Info.placedHouse)}వ ఇంట (${house10Info.placedRashi}) వృత్తి దిశను నడిపిస్తున్నారు.`,
        ta: `உங்கள் 10-ம் தொழில் இடத்தில் ${n(savByHouse[10])} பரல்கள் உள்ளன; கர்மாதிபதி ${house10Info.lordName} ${n(house10Info.placedHouse)}-ம் வீட்டிலிருந்து (${house10Info.placedRashi}) வழிநடத்துகிறார்.`,
        en: `Directing your House 10 Karma (${savByHouse[10]} bindus), career lord ${house10Info.lordName} sits inside House ${house10Info.placedHouse} (${house10Info.placedRashi})—shaping how authority finds you.`
      },
      1: {
        kn: `ಬೇರೆಯವರ ನಕ್ಷೆ ಹಿಡಿದು ಓಡುವುದಕ್ಕಿಂತ ಸ್ವಂತ ಸಾಮರ್ಥ್ಯದ ಸಾರಥ್ಯ ವಹಿಸಿದಾಗಲೇ ${house10Info.lordName} ಹಾಗೂ ${currentMahadasha} ಬಲ ಪೂರ್ಣವಾಗಿ ಅರಳುತ್ತದೆ.`,
        mr: `दुसऱ्याच्या आदेशाप्रमाणे काम करण्यापेक्षा स्वतःच्या कौशल्याची धुरा हाती घेतल्यास ${house10Info.lordName} व ${currentMahadasha} चे बळ पूर्ण क्षमतेने फळते.`,
        hi: `केवल निर्देश मानने से आगे बढ़कर जब आप कार्य का स्वामित्व लेते हैं, तभी ${house10Info.lordName} और ${currentMahadasha} दशा का पूर्ण बल प्रकट होता है।`,
        te: `ఇతరుల దారిలో నడవడం కంటే స్వంత నైపుణ్యానికి నాయకత్వం వహించినప్పుడే ${house10Info.lordName} మరియు ${currentMahadasha} బలం పూర్తిగా వికసిస్తుంది.`,
        ta: `பிறர் திட்டங்களைச் செயல்படுத்துவதைத் தாண்டி நீங்களே பொறுப்பேற்கும்போதுதான் ${house10Info.lordName} மற்றும் ${currentMahadasha} பலம் முழுமையாக வெளிப்படும்.`,
        en: `Paired with your ${currentMahadasha} phase, ${house10Info.lordName} highlights one clear shift: stop carrying invisible errands and claim measurable ownership.`
      },
      2: {
        kn: `ಗುರುತು ಸಿಗದ ಹೆಚ್ಚುವರಿ ದುಡಿಮೆಯಿಂದ ಗೌರವಯುತ ಅಧಿಕಾರದತ್ತ (${n(savByHouse[10])}/${n(savByHouse[11])} ಬಿಂದು) ಚಲಿಸುವ ನಿರ್ಣಾಯಕ ಅಧ್ಯಾಯವಿದು.`,
        mr: `विनाश्रेय राबण्यापासून ते मानसन्मान व अधिकारापर्यंत (${n(savByHouse[10])}/${n(savByHouse[11])} गुण) झेप घेण्याचा हा महत्त्वाचा अध्याय आहे.`,
        hi: `बिना श्रेय के परिश्रम से निकलकर सम्मानजनक अधिकार (${n(savByHouse[10])}/${n(savByHouse[11])} बिंदू) की ओर बढ़ने का यह निर्णायक चरण है।`,
        te: `గుర్తింపు లేని శ్రమ నుండి గౌరవప్రదమైన ఉన్నత స్థానానికి (${n(savByHouse[10])}/${n(savByHouse[11])} బిందువులు) మారే కీలక అధ్యాయమిది.`,
        ta: `அங்கீகாரமற்ற உழைப்பிலிருந்து பெருமைமிகு தலைமைக்கு (${n(savByHouse[10])}/${n(savByHouse[11])} பரல்கள்) மாறும் முக்கிய அத்தியாயம் இது.`,
        en: `Weighing House 10 (${savByHouse[10]} bindus) alongside House 11 gains (${savByHouse[11]} bindus) shows where uncredited work converts into real leverage.`
      },
      3: {
        kn: `ಇತರರ ಕೆಲಸಗಳನ್ನೂ ಮೌನವಾಗಿ ಮಾಡಿ ದಣಿಯುವ ಬದಲು ಸ್ಪಷ್ಟ ಜವಾಬ್ದಾರಿ ಮತ್ತು ವೇತನ-ಗೌರವ ಕೇಳಿದರೆ, ${lagnaRashiName} ಕರ್ಮ ಅಧಿಪತಿ ${house10Info.lordName} (${n(house10Info.placedHouse)}ನೇ ಮನೆ) ಖಚಿತ ಬಡ್ತಿ ತರುತ್ತದೆ.`,
        mr: `दुसऱ्यांची कामे गप्प राहून करत बसण्यापेक्षा स्वतःच्या कामाचे स्पष्ट श्रेय आणि अधिकार मागितल्यास तुमच्या ${lagnaRashiName} कर्मेश ${house10Info.lordName} (${n(house10Info.placedHouse)}वे स्थान) निश्चित पदोन्नती देतो.`,
        hi: `दूसरों का अतिरिक्त बोझ चुपचाप उठाने के बजाय अपने काम का स्पष्ट श्रेय और ज़िम्मेदारी मांगने पर ${lagnaRashiName} दशमेश ${house10Info.lordName} (${n(house10Info.placedHouse)}वां भाव) निश्चित पदोन्नति दिलाते हैं।`,
        te: `ఇతరుల భారాన్ని కూడా మౌనంగా మోయడం ఆపి, మీ పనికి తగిన హోదాను అడిగినప్పుడే ${lagnaRashiName} దశమాధిపతి ${house10Info.lordName} (${n(house10Info.placedHouse)}వ స్థానం) ఖచ్చితమైన ఎదుగుదలను ఇస్తారు.`,
        ta: `பிறர் வேலைகளையும் அமைதியாகச் சுமப்பதை நிறுத்தி, உங்கள் உழைப்புக்கான அங்கீகாரத்தைக் கேட்கும்போது ${lagnaRashiName} கர்மாதிபதி ${house10Info.lordName} (${n(house10Info.placedHouse)}-ம் வீடு) உறுதியான உயர்வைத் தருவார்.`,
        en: `Instead of doing quiet extra chores for everyone, claim visible ownership of core outcomes—${lagnaRashiName}'s 10th lord ${house10Info.lordName} rewards direct responsibility.`
      }
    },
    13: {
      0: {
        kn: `೨ನೇ ಧನಾಧಿಪತಿ ${house2Info.lordName} (${n(savByHouse[2])} ಬಿಂದು) ಹಾಗೂ ೧೧ನೇ ಲಾಭಾಧಿಪತಿ ${house11Info.lordName} (${n(savByHouse[11])} ಬಿಂದು) ನಿಮ್ಮ ಹಣದ ಹರಿವಿನ ನಿಜವಾದ ಕಥೆ ಹೇಳುತ್ತಿವೆ.`,
        mr: `द्वितीयेश ${house2Info.lordName} (${n(savByHouse[2])} गुण) आणि लाभेश ${house11Info.lordName} (${n(savByHouse[11])} गुण) तुमच्या पैशाच्या प्रवाहाची खरी कथा सांगतात.`,
        hi: `द्वितीयेश ${house2Info.lordName} (${n(savByHouse[2])} बिंदू) और लाभेश ${house11Info.lordName} (${n(savByHouse[11])} बिंदू) आपके धन-प्रवाह की वास्तविक कहानी उजागर करते हैं।`,
        te: `ధనాధిపతి ${house2Info.lordName} (${n(savByHouse[2])} బిందువులు) మరియు లాభాధిపతి ${house11Info.lordName} (${n(savByHouse[11])} బిందువులు) మీ ఆదాయ రహస్యాన్ని చూపుతున్నాయి.`,
        ta: `தனாதிபதி ${house2Info.lordName} (${n(savByHouse[2])} பரல்கள்) மற்றும் லாபாதிபதி ${house11Info.lordName} (${n(savByHouse[11])} பரல்கள்) உங்கள் பண ஓட்டத்தின் உண்மையைக் காட்டுகின்றன.`,
        en: `Looking straight at House 2 (${house2Info.lordName}, ${savByHouse[2]} bindus) and House 11 (${house11Info.lordName}, ${savByHouse[11]} bindus) explains how cash enters versus slips.`
      },
      1: {
        kn: `ಸಂಬಳ ಬಂದ ದಿನವೇ ಹಣಕಾಸು ಉಳಿತಾಯ ತೆಗೆದಿಡದಿದ್ದರೆ ತಿಂಗಳ ಕೊನೆಯಲ್ಲಿ ಉಳಿಕೆ ಕಡಿಮೆಯಾಗುವ ಆ ಸಣ್ಣ ಸೋರಿಕೆಯನ್ನು ೧೨ನೇ ವ್ಯಯಾಧಿಪತಿ ${extendedPrecision.house12Info.lordName} (${n(extendedPrecision.house12Info.placedHouse)}ನೇ ಮನೆ) ತೋರುತ್ತಿದೆ.`,
        mr: `पगार येताच पहिल्या दिवशी बचत वेगळी न काढल्यामुळे महिन्याखेरीस रक्कम शिल्लक राहत नाही; व्ययेश ${extendedPrecision.house12Info.lordName} (${n(extendedPrecision.house12Info.placedHouse)}वे स्थान) नेमकी हीच गळती दाखवतो.`,
        hi: `वेतन या आय आते ही पहले दिन बचत अलग न रखने से माह के अंत में जो कमी महसूस होती है, द्वादशेश ${extendedPrecision.house12Info.lordName} (${n(extendedPrecision.house12Info.placedHouse)}वां भाव) वही खर्च-रिसाव दिखाते हैं।`,
        te: `ఆదాయం వచ్చిన రోజే పొదుపు పక్కన పెట్టకపోవడం వల్ల నెల చివర డబ్బు ఆగకపోవడానికి గల కారణాన్ని వ్యయాధిపతి ${extendedPrecision.house12Info.lordName} (${n(extendedPrecision.house12Info.placedHouse)}వ స్థానం) చూపుతోంది.`,
        ta: `வருமானம் வந்த முதல் நாளே சேமிப்பைப் பிரிக்காததால் மாதக் கடைசியில் ஏற்படும் பணக் கசிவை விரயாதிபதி ${extendedPrecision.house12Info.lordName} (${n(extendedPrecision.house12Info.placedHouse)}-ம் வீடு) சுட்டிக்காட்டுகிறார்.`,
        en: `Checking 12th expense lord ${extendedPrecision.house12Info.lordName} (House ${extendedPrecision.house12Info.placedHouse}) against your ${savByHouse[2]}-bindu treasury shows why payday bills drain savings before investing.`
      },
      2: {
        kn: `ಮೊಹಮಾಟದ ಖರ್ಚುಗಳನ್ನು ತಡೆದು '${yogiPlanetName}' ಯೋಗಿ ಬಲದ ಕಡೆಗೆ ಉಳಿತಾಯ ತಿರುಗಿಸುವುದೇ ನಿಮ್ಮ ಸಂಪತ್ತು ರಕ್ಷಣೆಯ ರಹಸ್ಯವಾಗಿದೆ.`,
        mr: `भावनेपोटी होणारा अनावश्यक खर्च थांबवून योगी '${yogiPlanetName}' च्या दिशेने बचत वळवणे हीच खरी संपत्तीची गुरुकिल्ली आहे.`,
        hi: `संकोच में होने वाले अनियोजित व्यय को रोककर योगी '${yogiPlanetName}' के अनुरूप ठोस बचत बनाना ही स्थायी समृद्धि का रहस्य है।`,
        te: `మొహమాటపు ఖర్చులను తగ్గించి, యోగి '${yogiPlanetName}' బలానికి అనుగుణంగా పొదుపు చేయడమే మీ ఐశ్వర్య రహస్యం.`,
        ta: `உணர்ச்சிவசப்பட்ட செலவுகளை நிறுத்தி, யோகி '${yogiPlanetName}' பலத்துடன் சேமிப்பை இணைப்பதே உங்கள் செல்வப் பாதுகாப்பின் ரகசியம்.`,
        en: `Compare unplanned generosity leaks against steady compounding aligned with Yogi ${yogiPlanetName}—your balance rises measurably inside two quarters.`
      },
      3: {
        kn: `ಬೇರೆಯವರ ತುರ್ತಿಗೆ ಹಣ ಕೊಟ್ಟು ಕೊರಗುವ ಬದಲು, ಸಂಬಳ-ಆದಾಯ ಬಂದ ಮೊದಲ ದಿನವೇ ${house2Info.lordName} ಹಾಗೂ ${house11Info.lordName} ಬಲದಂತೆ ನಿಶ್ಚಿತ ಉಳಿತಾಯ ಪ್ರತ್ಯೇಕಿಸಿ — ಆರ್ಥಿಕ ನೆಮ್ಮದಿ ಖಚಿತ.`,
        mr: `इतरांच्या मागणीनुसार पैसे देण्याआधी पगार आल्यावर पहिल्याच दिवशी द्वितीयेश ${house2Info.lordName} व लाभेश ${house11Info.lordName} च्या बळानुसार बचत वेगळी करा — आर्थिक स्थैर्य नक्की राहील.`,
        hi: `बिना सोचे दूसरों को धन देने या अनियोजित खर्च करने के बजाय, आय के पहले दिन ही द्वितीयेश ${house2Info.lordName} और लाभेश ${house11Info.lordName} के बल से बचत अलग करें — आर्थिक सुरक्षा निश्चित है।`,
        te: `మొహమాటంతో ఇతరులకు డబ్బు ఇవ్వడం లేదా అనవసర ఖర్చులు చేయడం ఆపి, ఆదాయం వచ్చిన మొదటి రోజే ${house2Info.lordName} మరియు ${house11Info.lordName} బలంతో పొదుపు తీస్తే ఆర్థిక స్థిరత్వం తథ్యం.`,
        ta: `மற்றவர்களுக்குத் தயங்கிப் பணம் கொடுப்பதற்கு முன்பு, வருமானத்தின் முதல் நாளே தனாதிபதி ${house2Info.lordName}–லாபாதிபதி ${house11Info.lordName} பலப்படி சேமிப்பைப் பிரித்தால் நிதி அமைதி உறுதி.`,
        en: `Before saying yes to casual loans or impulse household spending, move savings out on payday first—2nd lord ${house2Info.lordName} and 11th lord ${house11Info.lordName} guarantee rising net worth.`
      }
    },
    14: {
      0: {
        kn: `ನಿಮ್ಮ ೭ನೇ ಸಪ್ತಮ ಸ್ಥಾನಾಧಿಪತಿ ${house7Info.lordName} (${n(house7Info.placedHouse)}ನೇ ಭಾವ, ${n(savByHouse[7])} ಬಿಂದು) ಹಾಗೂ ೪ನೇ ಗೃಹ ಸ್ಥಾನಾಧಿಪತಿ ${extendedPrecision.house4Info.lordName} ಆಪ್ತ ಸಂಬಂಧಗಳ ನಾಡಿ ಹಿಡಿದಿವೆ.`,
        mr: `सप्तमेश ${house7Info.lordName} (${n(house7Info.placedHouse)}वे स्थान, ${n(savByHouse[7])} गुण) व चतुर्थेश ${extendedPrecision.house4Info.lordName} तुमच्या जिव्हाळ्याच्या नात्यांची गाठ उलगडतात.`,
        hi: `सप्तमेश ${house7Info.lordName} (${n(house7Info.placedHouse)}वां भाव, ${n(savByHouse[7])} बिंदू) तथा चतुर्थेश ${extendedPrecision.house4Info.lordName} आपके निकट संबंधों की अंतर्कथा खोलते हैं।`,
        te: `సప్తమాధిపతి ${house7Info.lordName} (${n(house7Info.placedHouse)}వ స్థానం, ${n(savByHouse[7])} బిందువులు) మరియు చతుర్థాధిపతి ${extendedPrecision.house4Info.lordName} మీ ఆత్మీయ బంధాలను వివరిస్తున్నారు.`,
        ta: `சப்தமாதிபதி ${house7Info.lordName} (${n(house7Info.placedHouse)}-ம் வீடு, ${n(savByHouse[7])} பரல்கள்) மற்றும் சுகாதிபதி ${extendedPrecision.house4Info.lordName} உங்கள் உறவுகளின் ஆழத்தைக் காட்டுகின்றன.`,
        en: `Through House 7 lord ${house7Info.lordName} (in House ${house7Info.placedHouse}, ${savByHouse[7]} bindus) paired with domestic lord ${extendedPrecision.house4Info.lordName}, we see how affection speaks in your home.`
      },
      1: {
        kn: `${moonRashiName} ಮನಸ್ಸು ಹಾಗೂ ${nakshatraName} ನಕ್ಷತ್ರದ ಸೂಕ್ಷ್ಮ ಹೃದಯವು ಪ್ರೀತಿಯನ್ನು ಮಾತಿಗಿಂತ ಜವಾಬ್ದಾರಿಯಲ್ಲಿ ತೋರಿಸುವ ಅಭ್ಯಾಸವನ್ನು ಬೆಳೆಸಿದೆ.`,
        mr: `${moonRashiName} चंद्र व ${nakshatraName} नक्षत्राच्या संवेदनशील मनामुळे तुम्ही प्रेम शब्दांतून नव्हे, तर कर्तव्य पार पाडून व्यक्त करता.`,
        hi: `आपकी ${moonRashiName} राशि और ${nakshatraName} नक्षत्र की संवेदना प्रेम को शब्दों से अधिक जिम्मेदारियां निभाकर जताने का स्वभाव रचती है।`,
        te: `${moonRashiName} రాశి మరియు ${nakshatraName} నక్షత్ర సున్నితత్వం ప్రేమను మాటల కంటే బాధ్యతలు మోయడంలో చూపించేలా చేశాయి.`,
        ta: `${moonRashiName} ராசி மற்றும் ${nakshatraName} நட்சத்திர இயல்பு அன்பை வார்த்தைகளால் சொல்லாமல் பொறுப்புகளைச் சுமந்து காட்ட வைக்கிறது.`,
        en: `Your ${moonRashiName} Moon in ${nakshatraName} loves fiercely through quiet reliability—yet loved ones sometimes hunger to hear it spoken.`
      },
      2: {
        kn: `ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನದ ೭ನೇ ಅಧಿಪತಿ ${house7Info.lordName} (${n(savByHouse[7])} ಬಿಂದು) ತೋರುವಂತೆ, ಮಾತನಾಡದ ಮೌನ ಗೋಡೆ ಮತ್ತು ೫ ನಿಮಿಷದ ಮುಕ್ತ ಆಲಿಸುವಿಕೆಯ ನಡುವೆ ಬಾಂಧವ್ಯದ ಸೌಹಾರ್ದ ನಿಂತಿದೆ.`,
        mr: `तुमच्या ${lagnaRashiName} लग्नाचा सप्तमेश ${house7Info.lordName} (${n(savByHouse[7])} गुण) दाखवतो की न बोलल्याची भिंत आणि ५ मिनिटांचा संवाद यांमध्ये नात्यांचा गोडवा आहे.`,
        hi: `आपके ${lagnaRashiName} लग्न के सप्तमेश ${house7Info.lordName} (${n(savByHouse[7])} बिंदू) के अनुसार अनकहे मौन की दीवार और ५ मिनट के खुले संवाद के बीच ही संबंधों का सुख टिका है।`,
        te: `మీ ${lagnaRashiName} లగ్న సప్తమాధిపతి ${house7Info.lordName} (${n(savByHouse[7])} బిందువులు) చూపుతున్నట్లు, మౌనపు గోడకు 5 నిమిషాల ఆత్మీయ మాటలకు మధ్యే బంధాల ఆనందం ఉంది.`,
        ta: `உங்கள் ${lagnaRashiName} லக்னத்தின் 7-ம் அதிபதி ${house7Info.lordName} (${n(savByHouse[7])} பரல்கள்) காட்டுவது போல், மௌனச் சுவருக்கும் 5 நிமிட உரையாடலுக்கும் நடுவே உறவு இனிமை உள்ளது.`,
        en: `Seen through ${lagnaRashiName}'s 7th lord ${house7Info.lordName} (${savByHouse[7]} bindus), five calm minutes of listening without fixing dissolve quiet distance.`
      },
      3: {
        kn: `ಪ್ರೀತಿ ಇದ್ದರೂ ಮನೆಯವರೊಂದಿಗೆ ಊಟದ ಸಮಯದಲ್ಲಿ ಮುಕ್ತವಾಗಿ ಮಾತನಾಡದ ಮೌನವೇ ಸಣ್ಣ ಮನಸ್ತಾಪ ಬೆಳೆಸುತ್ತದೆ — ${moonRashiName}–${nakshatraName} ಹೃದಯಕ್ಕೆ ೫ ನಿಮಿಷದ ಶಾಂತ ಸಂವಾದವೇ ಖಚಿತ ಪರಿಹಾರ.`,
        mr: `प्रेम असूनही घरातील संवाद कमी पडल्याने गैरसमज वाढतात — ${moonRashiName}–${nakshatraName} स्वभावासाठी ५ मिनिटांचे मोकळे बोलणे हाच खात्रीशीर उपाय आहे.`,
        hi: `मन में प्रेम होते हुए भी आपसी संवाद कम रहने से छोटी दूरी बढ़ जाती है — आपकी ${moonRashiName}–${nakshatraName} राशि के लिए ५ मिनट की शांत बातचीत पक्का समाधान है।`,
        te: `ప్రేమ ఉన్నా ఇంటిలో మనసు విప్పి మాట్లాడకపోవడమే చిన్న దూరాన్ని పెంచుతుంది — ${moonRashiName}–${nakshatraName} స్వభావానికి 5 నిమిషాల ఆత్మీయ మాట ఖచ్చితమైన పరిష్కారం.`,
        ta: `அன்பு இருந்தாலும் வீட்டில் மனம் விட்டுப் பேசாததே சிறு இடைவெளியை வளர்க்கிறது — ${moonRashiName}–${nakshatraName} இயல்புக்கு 5 நிமிட அமைதியான உரையாடலே உறுதியான தீர்வு.`,
        en: `Even loving households grow distant when both people stay quiet after a tiring day—one unhurried five-minute check-in immediately restores warmth in your ${moonRashiName}–${nakshatraName} home.`
      }
    },
    15: {
      0: {
        kn: `ನಿಮ್ಮ ೫ನೇ ಪೂರ್ವಪುಣ್ಯ ಸ್ಥಾನದಲ್ಲಿ ${n(savByHouse[5])} ಬಿಂದುಗಳು ಹಾಗೂ ಪಂಚಮೇಶ ${house5Info.lordName} (${n(house5Info.placedHouse)}ನೇ ಮನೆ) ಸೃಜನಶೀಲ ಚೈತನ್ಯವನ್ನು ಹೊತ್ತು ನಿಂತಿದೆ.`,
        mr: `पंचम भावात ${n(savByHouse[5])} गुण असून पंचमेश ${house5Info.lordName} (${n(house5Info.placedHouse)}वे स्थान) तुमच्या बुद्धी व संततीची नवी वाट दाखवतो.`,
        hi: `पंचम पूर्वपुण्य भाव में ${n(savByHouse[5])} बिंदू और पंचमेश ${house5Info.lordName} (${n(house5Info.placedHouse)}वां भाव) आपकी रचनात्मक मेधा एवं कुल-प्रतिष्ठा को संवारते हैं।`,
        te: `మీ 5వ పూర్వపుణ్య స్థానంలో ${n(savByHouse[5])} బిందువులు మరియు పంచమాధిపతి ${house5Info.lordName} (${n(house5Info.placedHouse)}వ స్థానం) మీ సృజనాత్మక శక్తిని నడిపిస్తున్నాయి.`,
        ta: `உங்கள் 5-ம் பூர்வ புண்ணிய இடத்தில் ${n(savByHouse[5])} பரல்களும், 5-ம் அதிபதி ${house5Info.lordName} (${n(house5Info.placedHouse)}-ம் வீடு) படைப்பாற்றல் ஒளியையும் தருகின்றனர்.`,
        en: `Anchoring your 5th House of creation and lineage (${savByHouse[5]} bindus), ${house5Info.lordName} in House ${house5Info.placedHouse} keeps original wisdom alive.`
      },
      1: {
        kn: `ಬರೀ ಕರ್ತವ್ಯಗಳ ಗಡಿಬಿಡಿಯಲ್ಲಿ ಮುಚ್ಚಿಹೋಗಿದ್ದ ನಿಮ್ಮ ${nakshatraName} ಪ್ರತಿಭೆ ಮತ್ತು ಹೃದಯದ ಸಂತೋಷಕ್ಕೆ ಮತ್ತೆ ಬಾಗಿಲು ತೆರೆಯುವ ಸಮಯವಿದು.`,
        mr: `केवळ जबाबदाऱ्यांच्या ओझ्याखाली दबलेली तुमची ${nakshatraName} कल्पकता आणि मनाचा आनंद पुन्हा फुलण्याची ही वेळ आहे.`,
        hi: `कर्तव्यों की भागदौड़ में दबी आपकी ${nakshatraName} रचनात्मकता और हार्दिक आनंद को फिर से जागृत करने का यह अध्याय है।`,
        te: `బాధ్యతల ఒత్తిడిలో మరుగున పడిన మీ ${nakshatraName} సృజనాత్మకతకు మరియు హృదయానందానికి మళ్ళీ రెక్కలు వచ్చే సమయమిది.`,
        ta: `கடமைகளின் அழுத்தத்தில் மறைந்திருந்த உங்கள் ${nakshatraName} படைப்பாற்றலுக்கும் மன மகிழ்ச்சிக்கும் மீண்டும் உயிர் கொடுக்கும் தருணம் இது.`,
        en: `Beneath busy schedules inside your ${nakshatraName} heart sits a playful creative instinct waiting for room to breathe again.`
      },
      2: {
        kn: `ಯಾಂತ್ರಿಕ ದಿನಚರಿಗಿಂತ ೫ನೇ ಪಂಚಮೇಶ ${house5Info.lordName} (${n(savByHouse[5])} ಬಿಂದು) ತೋರುವ ಸೃಷ್ಟಿಯ ಬೆಳಕು ಮತ್ತು ಆತ್ಮೀಯ ಸಂತೋಷ ನಿಮ್ಮ ಅದೃಷ್ಟವನ್ನು ಹೇಗೆ ಅರಳಿಸುತ್ತದೆ ನೋಡಿ.`,
        mr: `कोरड्या दिनचर्येपेक्षा पंचमेश ${house5Info.lordName} (${n(savByHouse[5])} गुण) दर्शवणारा सर्जनशील छंद व आनंदी संवाद तुमचे भाग्य कसे उजळतो ते पहा.`,
        hi: `नीरस दिनचर्या के बजाय पंचमेश ${house5Info.lordName} (${n(savByHouse[5])} बिंदू) की रचनात्मक अभिरुचि और सहज आनंद से आपके भाग्य में नई चमक लौटती है।`,
        te: `యాంత్రిక జీవనం కంటే పంచమాధిపతి ${house5Info.lordName} (${n(savByHouse[5])} బిందువులు) ఇచ్చే సృజనాత్మక ఆనందం మీ అదృష్టాన్ని ఎలా పెంచుతుందో చూడండి.`,
        ta: `இயந்திரத்தனமான வாழ்வை விட 5-ம் அதிபதி ${house5Info.lordName} (${n(savByHouse[5])} பரல்கள்) தரும் படைப்பு ஆர்வமும் மகிழ்ச்சியும் உங்கள் அதிர்ஷ்டத்தை மலரச் செய்கின்றன.`,
        en: `Trading joyless routines for genuine creativity under 5th lord ${house5Info.lordName} (${savByHouse[5]} bindus) unlocks fresh vitality.`
      },
      3: {
        kn: `ಕೆಲಸ ಮತ್ತು ಕುಟುಂಬದ ಜವಾಬ್ದಾರಿಗಳ ನಡುವೆಯೇ ಬತ್ತಿಹೋದ ಉತ್ಸಾಹವನ್ನು ಮರಳಿ ತರಲು, ${nakshatraName}–${lagnaRashiName} ಜಾತಕಕ್ಕೆ ವಾರದಲ್ಲಿ ಒಮ್ಮೆ ನಿಮಗಿಷ್ಟದ ಸೃಜನಾತ್ಮಕ ಅಭ್ಯಾಸವೇ ನೇರ ಮಾರ್ಗ.`,
        mr: `कामाच्या गडबडीत हरवलेला उत्साह परत मिळवण्यासाठी तुमच्या ${nakshatraName}–${lagnaRashiName} पत्रिकेला आवडता छंद किंवा नवीन शिक्षण पुन्हा सुरू करणे हाच अचूक मार्ग आहे.`,
        hi: `दैनिक भागदौड़ में दबी ऊर्जा को पुनः जगाने के लिए आपकी ${nakshatraName}–${lagnaRashiName} कुंडली में अपनी रुचि का कोई रचनात्मक कार्य शुरू करना ही पक्का मार्ग है।`,
        te: `బాధ్యతల మధ్య తగ్గిన ఉత్సాహాన్ని మళ్ళీ పొందడానికి మీ ${nakshatraName}–${lagnaRashiName} జాతకంలో మీకు నచ్చిన సృజనాత్మక వ్యాపకాన్ని తిరిగి చేపట్టడం ఖచ్చితమైన మార్గం.`,
        ta: `வேலைச் சுமைக்கிடையே குறைந்த உற்சாகத்தை மீண்டும் பெற, உங்கள் ${nakshatraName}–${lagnaRashiName} ஜாதகத்திற்குப் பிடித்த கலை அல்லது கற்றலைத் தொடங்குவதே உறுதியான வழி.`,
        en: `Reclaiming thirty guilt-free minutes each week for your favorite creative skill or family joy immediately recharges your ${lagnaRashiName}–${nakshatraName} spark.`
      }
    },
    16: {
      0: {
        kn: `ಲಗ್ನ ಬಲ (${n(savByHouse[1])} ಬಿಂದು), ೬ನೇ ರೋಗ ಸ್ಥಾನಾಧಿಪತಿ ${house6Info.lordName} (${n(house6Info.placedHouse)}ನೇ ಮನೆ) ಹಾಗೂ ೮ನೇ ಆಯುಷ್ಯ ಸ್ಥಾನಾಧಿಪತಿ ${extendedPrecision.house8Info.lordName} ನಿಮ್ಮ ದೇಹದ ಲಯವನ್ನು ಕಾಪಾಡುತ್ತಿವೆ.`,
        mr: `लग्न बळ (${n(savByHouse[1])} गुण), षष्ठेश ${house6Info.lordName} (${n(house6Info.placedHouse)}वे स्थान) व अष्टमेश ${extendedPrecision.house8Info.lordName} तुमच्या शरीरयंत्रणेचे रक्षण करतात.`,
        hi: `लग्न बल (${n(savByHouse[1])} बिंदू), षष्ठेश ${house6Info.lordName} (${n(house6Info.placedHouse)}वां भाव) और अष्टमेश ${extendedPrecision.house8Info.lordName} आपकी शारीरिक ऊर्जा का संचालन करते हैं।`,
        te: `లగ్న బలం (${n(savByHouse[1])} బిందువులు), షష్టాధిపతి ${house6Info.lordName} (${n(house6Info.placedHouse)}వ స్థానం) మరియు అష్టమాధిపతి ${extendedPrecision.house8Info.lordName} మీ ఆరోగ్య గమనాన్ని నిర్దేశిస్తున్నాయి.`,
        ta: `லக்ன பலம் (${n(savByHouse[1])} பரல்கள்), 6-ம் அதிபதி ${house6Info.lordName} (${n(house6Info.placedHouse)}-ம் வீடு) மற்றும் 8-ம் அதிபதி ${extendedPrecision.house8Info.lordName} உங்கள் உடல் ஆற்றலைக் காக்கின்றன.`,
        en: `Supported by ${savByHouse[1]} Lagna bindus alongside 6th lord ${house6Info.lordName} (House ${house6Info.placedHouse}) and 8th lord ${extendedPrecision.house8Info.lordName}, your constitution signals stress early.`
      },
      1: {
        kn: `ನಿಮ್ಮ '${dominantElement}' ಪ್ರಕೃತಿಗೆ ಒತ್ತಡ ತಾಕಿದಾಗಲೆಲ್ಲಾ ಮೊದಲು ಬದಲಾಗುವ ಜೀರ್ಣಕ್ರಿಯೆ, ಭುಜದ ಬಿಗಿ ಅಥವಾ ನಿದ್ದೆಯ ಸೂಚನೆಗಳನ್ನು ಗಮನಿಸಿ.`,
        mr: `तुमच्या '${dominantElement}' प्रकृतीवर ताण येताच पचन, खांदे-मान ताण किंवा झोपेची गुणवत्ता हे पहिले संकेत देतात.`,
        hi: `आपकी '${dominantElement}' प्रकृति पर दबाव पड़ते ही सबसे पहले पाचन, गर्दन-कंधों की जकड़न या नींद में हल्का बदलाव संकेत देता है।`,
        te: `మీ '${dominantElement}' ప్రకృతిపై ఒత్తిడి పడినప్పుడు ముందుగా జీర్ణక్రియ, భుజాల నొప్పి లేదా నిద్రలో కనిపించే సంకేతాలను గమనించండి.`,
        ta: `உங்கள் '${dominantElement}' இயல்பில் அழுத்தம் கூடும் போதெல்லாம் செரிமானம், தோள்பட்டை இறுக்கம் அல்லது தூக்க மாற்றம் முதலில் எச்சரிக்கை தரும்.`,
        en: `Because your chart leans ${dominantElement}, silent mental strain shows up in posture, digestion, or sleep cycles well before real illness.`
      },
      2: {
        kn: `${lagnaRashiName} ಲಗ್ನದ (${n(savByHouse[1])} ಬಿಂದು) ಪ್ರಾಣಶಕ್ತಿಗೆ ನಿಲ್ಲದ ಯೋಚನೆಗಳ ಬಿಸಿಗಿಂತ ಸಂಜೆಯ ವಿಶ್ರಾಂತಿ ಮತ್ತು ನಿಯಮಿತ ನೀರು-ನಡಿಗೆ ಹೇಗೆ ಬಲ ತರುತ್ತದೆ ನೋಡಿ.`,
        mr: `${lagnaRashiName} लग्नाच्या (${n(savByHouse[1])} गुण) प्राणशक्तीला सततच्या विचारांपेक्षा संध्याकाळचा शांत विसावा व पाणी-चालणे कसे बळ देते ते पहा.`,
        hi: `${lagnaRashiName} लग्न (${n(savByHouse[1])} बिंदू) की जीवन-ऊर्जा को लगातार विचारों की थकान के बजाय शांत संध्या-विश्राम और जल-भ्रमण से गति मिलती है।`,
        te: `${lagnaRashiName} లగ్న (${n(savByHouse[1])} బిందువులు) ఆరోగ్యానికి ఆగని ఆలోచనల కంటే సాయంత్రం ప్రశాంతత, సరిపడా నీరు మరియు నడక ఎంతో శక్తినిస్తాయి.`,
        ta: `${lagnaRashiName} லக்ன (${n(savByHouse[1])} பரல்கள்) ஆற்றலுக்கு நிற்காத சிந்தனைச் சோர்வை விட மாலை அமைதியும் சீரான தண்ணீர்-நடைப்பயிற்சியும் விரைந்து புத்துணர்வு தருகின்றன.`,
        en: `For ${lagnaRashiName} Ascendant (${savByHouse[1]} Lagna bindus), replacing late-night screen strain with thirty quiet wind-down minutes restores stamina inside a week.`
      },
      3: {
        kn: `ರಾತ್ರಿ ತಡವಾಗಿ ಮೊಬೈಲ್ ನೋಡುವುದು, ಅಜೀರ್ಣ ಅಥವಾ ಭುಜದ ನೋವು ಆರಂಭವಾದ ತಕ್ಷಣ ನಿದ್ದೆ ಮತ್ತು ಊಟದ ವೇಳೆ ಸರಿಪಡಿಸಿದರೆ, ೬ನೇ ಅಧಿಪತಿ ${house6Info.lordName} ಖಚಿತ ಆರೋಗ್ಯ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ.`,
        mr: `रात्री उशिरापर्यंत जागणे, अपचन किंवा मान-खांदे दुखणे सुरू होताच झोपेची व जेवणाची वेळ सांभाळल्यास षष्ठेश ${house6Info.lordName} निश्चित आरोग्यरक्षण देतो.`,
        hi: `देर रात तक जागना, पाचन की गड़बड़ी या कंधों के तनाव का संकेत मिलते ही नींद और भोजन नियमित करने पर षष्ठेश ${house6Info.lordName} निश्चित स्वास्थ्य रक्षा करते हैं।`,
        te: `రాత్రి ఆలస్యంగా నిద్రపోవడం, అజీర్ణం లేదా భుజాల నొప్పి మొదలవగానే నిద్ర-ఆహార సమయాలు సరిచేస్తే 6వ అధిపతి ${house6Info.lordName} ఖచ్చితమైన ఆరోగ్య రక్షణ ఇస్తారు.`,
        ta: `இரவு தாமதமாகத் தூங்குவது, செரிமானக் கோளாறு அல்லது தோள்வலி தொடங்கியவுடனே உறக்க நேரத்தைச் சீராக்கினால் 6-ம் அதிபதி ${house6Info.lordName} உறுதியான ஆரோக்கியம் தருவார்.`,
        en: `When late-night phone scrolling, skipped meals, or neck stiffness appear, fix sleep and dinner timing immediately—6th lord ${house6Info.lordName} restores health cleanly.`
      }
    },
    17: {
      0: {
        kn: `ಮುಂಬರುವ ೯೦ ದಿನಗಳಲ್ಲಿ ನಿಮ್ಮ '${currentMahadasha}–${currentBhuktiLord}' ದಶೆ (${n(bhuktiEndDate)}ರವರೆಗೆ) ಹಾಗೂ '${extendedPrecision.taraLabelLocalized}' ತಾರಾಬಲ ಮೊದಲ ಚಲನೆಯನ್ನು ನಿರ್ಧರಿಸುತ್ತಿವೆ.`,
        mr: `येत्या ९० दिवसांत तुमची '${currentMahadasha}–${currentBhuktiLord}' दशा (${n(bhuktiEndDate)} पर्यंत) आणि '${extendedPrecision.taraLabelLocalized}' ताराबल पहिली गती ठरवत आहेत.`,
        hi: `आने वाले ९० दिनों में आपकी '${currentMahadasha}–${currentBhuktiLord}' दशा (${n(bhuktiEndDate)} तक) तथा '${extendedPrecision.taraLabelLocalized}' ताराबल प्रारंभिक गति तय कर रहे हैं।`,
        te: `రాబోయే 90 రోజుల్లో మీ '${currentMahadasha}–${currentBhuktiLord}' దశ (${n(bhuktiEndDate)} వరకు) మరియు '${extendedPrecision.taraLabelLocalized}' తారాబలం తక్షణ వేగాన్ని ఇస్తున్నాయి.`,
        ta: `அடுத்த 90 நாட்களில் உங்கள் '${currentMahadasha}–${currentBhuktiLord}' தசை (${n(bhuktiEndDate)} வரை) மற்றும் '${extendedPrecision.taraLabelLocalized}' தாராபலம் ஆரம்ப நகர்வைத் தீர்மானிக்கின்றன.`,
        en: `Over the next 90 days, active ${currentMahadasha}–${currentBhuktiLord} (through ${bhuktiEndDate}) and ${lagnaRashiName} pacing unlock stalled discussions.`
      },
      1: {
        kn: `${guruTransitRashi} ಗುರುವಿನ ${n(ctx.guruHouseFromMoon)}ನೇ ಮನೆ ಪ್ರಭಾವ ಹಾಗೂ ${nakshatraName} ಚುರುಕುತನ ಸೇರಿ ಮುಂದಿನ ೩ ತಿಂಗಳ ತಿರುವು ಸಿದ್ಧಪಡಿಸುತ್ತಿವೆ.`,
        mr: `${guruTransitRashi} मधील गुरूचे ${n(ctx.guruHouseFromMoon)}वे स्थान आणि ${nakshatraName} ची सक्रियता मिळून पुढील ३ महिन्यांचे वळण घडवत आहेत.`,
        hi: `${guruTransitRashi} स्थित गुरु का चंद्र से ${n(ctx.guruHouseFromMoon)}वां प्रभाव और ${nakshatraName} की ऊर्जा मिलकर आगामी ३ महीनों की दिशा रच रहे हैं।`,
        te: `${guruTransitRashi} గురుని ${n(ctx.guruHouseFromMoon)}వ స్థాన బలం మరియు ${nakshatraName} చురుకుదనం కలిసి రాబోయే 3 నెలల మలుపును తెస్తున్నాయి.`,
        ta: `${guruTransitRashi} குருவின் ${n(ctx.guruHouseFromMoon)}-ம் இட நிலையும் ${nakshatraName} ஆற்றலும் இணைந்து அடுத்த 3 மாதத் திருப்பத்தை உருவாக்குகின்றன.`,
        en: `With Jupiter transiting House ${ctx.guruHouseFromMoon} (${guruTransitRashi}) relative to your ${nakshatraName} Moon, one delayed thread clears cleanly this quarter.`
      },
      2: {
        kn: `ನಿಮ್ಮ '${currentMahadasha}–${currentBhuktiLord}' ದಶೆಯಲ್ಲಿ ನಿಂತ ನೀರಿನಂತಿದ್ದ ವಿಳಂಬ ಹಿಂದೆ ಸರಿದು, ಮೊದಲ ೩೦–೯೦ ದಿನಗಳಲ್ಲಿ ಪ್ರತ್ಯಕ್ಷ ಪ್ರತಿಕ್ರಿಯೆ ಹತ್ತಿರ ಬರುತ್ತಿದೆ.`,
        mr: `तुमच्या '${currentMahadasha}–${currentBhuktiLord}' दशेत थांबलेला विलंब मागे सरून पुढील ३०–९० दिवसांत प्रत्यक्ष प्रतिसाद जवळ येत आहे.`,
        hi: `आपकी '${currentMahadasha}–${currentBhuktiLord}' दशा में अटके कार्यों की जड़ता पीछे छूटकर अगले ३०–९० दिनों में प्रत्यक्ष परिणाम निकट आ रहे हैं।`,
        te: `మీ '${currentMahadasha}–${currentBhuktiLord}' దశలో నిలిచిపోయిన పాత స్థితి తొలగి, రాబోయే 30–90 రోజుల్లో ప్రత్యక్ష కదలిక దగ్గరవుతోంది.`,
        ta: `உங்கள் '${currentMahadasha}–${currentBhuktiLord}' தசையில் தேங்கிய தாமதம் விலகி, அடுத்த 30–90 நாட்களில் நேரடி முன்னேற்றம் அருகில் வருகிறது.`,
        en: `Under ${currentMahadasha}–${currentBhuktiLord}, waiting loops recede while fresh responsiveness wakes up inside Month 1 and Month 2.`
      },
      3: {
        kn: `ಮುಂಬರುವ ೯೦ ದಿನಗಳಲ್ಲಿ ನಿಮ್ಮ ${lagnaRashiName}–${moonRashiName} ಜಾತಕಕ್ಕೆ ಬಾಕಿ ಇದ್ದ ಮುಖ್ಯ ಕರೆಗಳು, ಕಡತ ಅನುಮತಿಗಳು ಹಾಗೂ ಆರ್ಥಿಕ ನಿರ್ಧಾರಗಳು ಖಚಿತವಾಗಿ ಮುನ್ನಡೆಯಲಿವೆ.`,
        mr: `पुढील ९० दिवसांत तुमच्या ${lagnaRashiName}–${moonRashiName} कुंडलीसाठी प्रलंबित कामे, मंजुरी आणि महत्त्वाचे आर्थिक निर्णय निश्चितपणे पुढे सरकतील.`,
        hi: `आगामी ९० दिनों में आपकी ${lagnaRashiName}–${moonRashiName} कुंडली के अंतर्गत रुके हुए संवाद, स्वीकृतियां और वित्तीय निर्णय स्पष्ट रूप से आगे बढ़ेंगे।`,
        te: `రాబోయే 90 రోజుల్లో మీ ${lagnaRashiName}–${moonRashiName} జాతకంలో పెండింగ్‌లో ఉన్న ముఖ్య పనులు, అనుమతులు మరియు ఆర్థిక నిర్ణయాలు ఖచ్చితంగా ముందుకు సాగుతాయి.`,
        ta: `வரும் 90 நாட்களில் உங்கள் ${lagnaRashiName}–${moonRashiName} ஜாதகத்தில் நிலுவையில் இருந்த முக்கியப் பேச்சுவார்த்தைகள், ஒப்புதல்கள் மற்றும் பண முடிவுகள் உறுதியாக முன்னேறும்.`,
        en: `Across the next ninety days, pending approvals, delayed replies, and stalled work threads inside your ${lagnaRashiName}–${moonRashiName} chart move decisively forward.`
      }
    },
    18: {
      0: {
        kn: `${lagnaRashiName} ಲಗ್ನಕ್ಕೆ (${moonRashiName} ಚಂದ್ರನಿಂದ ${n(arch.bhriguHouseFromMoon)}ನೇ ಮನೆ) ಬೃಗು ಬಿಂದು ${bhriguBinduRashiName} ರಾಶಿಯಲ್ಲಿ ಸ್ಥಿತವಾಗಿ ೪–೬ ತಿಂಗಳ ಅದೃಷ್ಟ ತಿರುವು ತರುತ್ತಿದೆ.`,
        mr: `${lagnaRashiName} लग्नासाठी (${moonRashiName} चंद्रापासून ${n(arch.bhriguHouseFromMoon)}वे स्थान) भृगु बिंदू ${bhriguBinduRashiName} राशीत असून ४–६ महिन्यांत निर्णायक वळण आणत आहे.`,
        hi: `${lagnaRashiName} लग्न (${moonRashiName} चंद्र से ${n(arch.bhriguHouseFromMoon)}वां भाव) हेतु भृगु बिंदु ${bhriguBinduRashiName} में स्थित होकर ४–६ महीनों का निर्णायक मोड़ रच रहा है।`,
        te: `${lagnaRashiName} లగ్నానికి (${moonRashiName} చంద్రుని నుండి ${n(arch.bhriguHouseFromMoon)}వ స్థానం) భృగు బిందువు ${bhriguBinduRashiName} రాశిలో ఉండి 4–6 నెలల్లో అదృష్ట మలుపు తెస్తోంది.`,
        ta: `${lagnaRashiName} லக்னத்திற்கு (${moonRashiName} ராசியிலிருந்து ${n(arch.bhriguHouseFromMoon)}-ம் இடம்) பிருகு பிந்து ${bhriguBinduRashiName} ராசியில் அமர்ந்து 4–6 மாதங்களில் அதிர்ஷ்டத் திருப்பம் தருகிறது.`,
        en: `Aligned from House ${arch.bhriguHouseFromMoon} of your ${moonRashiName} Moon (${lagnaRashiName} Lagna), your ${bhriguBinduRashiName} Bhrigu Bindu activates across Months 4–6.`
      },
      1: {
        kn: `${moonRashiName} ಚಂದ್ರನಿಂದ ${n(arch.bhriguHouseFromMoon)}ನೇ ಸ್ಥಾನಕ್ಕೆ ಬೀಳುವ ಬೃಗು ಬಿಂದು (${bhriguBinduRashiName}) ನಿಮ್ಮ ${arch.peakDomainLabel} ಕ್ಷೇತ್ರವನ್ನು ಜಾಗೃತಗೊಳಿಸುತ್ತದೆ.`,
        mr: `${moonRashiName} चंद्रापासून ${n(arch.bhriguHouseFromMoon)}व्या स्थानी असलेला भृगु बिंदू (${bhriguBinduRashiName}) तुमचे ${arch.peakDomainLabel} क्षेत्र जागवतो.`,
        hi: `${moonRashiName} चंद्र से ${n(arch.bhriguHouseFromMoon)}वें भाव में स्थित भृगु बिंदु (${bhriguBinduRashiName}) आपके ${arch.peakDomainLabel} क्षेत्र को सक्रिय करता है।`,
        te: `${moonRashiName} చంద్రుని నుండి ${n(arch.bhriguHouseFromMoon)}వ స్థానంలో ఉన్న భృగు బిందువు (${bhriguBinduRashiName}) మీ ${arch.peakDomainLabel} విభాగాన్ని మేల్కొల్పుతోంది.`,
        ta: `${moonRashiName} ராசியிலிருந்து ${n(arch.bhriguHouseFromMoon)}-ம் இடத்தில் அமையும் பிருகு பிந்து (${bhriguBinduRashiName}) உங்கள் ${arch.peakDomainLabel} துறையைத் தூண்டுகிறது.`,
        en: `Landing in House ${arch.bhriguHouseFromMoon} from your Moon, Bhrigu Bindu in ${bhriguBinduRashiName} spotlights ${arch.peakDomainLabel} directly.`
      },
      2: {
        kn: `೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನದ ${n(savByHouse[10])} ಬಿಂದುಗಳು ಮತ್ತು ೧೧ನೇ ಲಾಭ ಸ್ಥಾನದ ${n(savByHouse[11])} ಬಿಂದುಗಳು ವರ್ಷದ ಮಧ್ಯಭಾಗದಲ್ಲಿ ಬೃಗು ಬಿಂದುವಿಗೆ ಶಕ್ತಿ ತುಂಬುತ್ತವೆ.`,
        mr: `दशम भावाचे ${n(savByHouse[10])} व लाभ भावाचे ${n(savByHouse[11])} गुण वर्षाच्या मध्यावर भृगु बिंदूला भक्कम पाठबळ देतात.`,
        hi: `दशम भाव के ${n(savByHouse[10])} और एकादश भाव के ${n(savByHouse[11])} बिंदू मध्यांतर में आपके भृगु बिंदु को ठोस परिणाम में बदलते हैं।`,
        te: `10వ స్థాన ${n(savByHouse[10])} బిందువులు మరియు 11వ స్థాన ${n(savByHouse[11])} బిందువులు 4–6 నెలల్లో భృగు బిందువుకు బలం ఇస్తాయి.`,
        ta: `10-ம் இடத்தின் ${n(savByHouse[10])} பரல்களும் 11-ம் இடத்தின் ${n(savByHouse[11])} பரல்களும் ஆண்டின் நடுப்பகுதியில் பிருகு பிந்துவுக்குப் பலம் சேர்க்கின்றன.`,
        en: `When Months 4–6 transits touch ${bhriguBinduRashiName}, your House 10 (${savByHouse[10]} SAV) and House 11 (${savByHouse[11]} SAV) engines lock into gear.`
      },
      3: {
        kn: `${lagnaRashiName} ಲಗ್ನಕ್ಕೆ ಇಷ್ಟು ದಿನ ಕಾಯ್ದಿದ್ದ ಪ್ರಮುಖ ಕೆಲಸ ಮತ್ತು ಕುಟುಂಬದ ಆಶಯಕ್ಕೆ ${bhriguBinduRashiName} ಬೃಗು ಬಿಂದು ಖಚಿತ ಸ್ಪಂದನೆ ಮತ್ತು ಸಕಾರಾತ್ಮಕ ತಿರುವು ನೀಡುತ್ತದೆ.`,
        mr: `${lagnaRashiName} लग्नासाठी इतके दिवस प्रलंबित राहिलेल्या कामांना आणि घरच्या इच्छेला ${bhriguBinduRashiName} मधील भृगु बिंदू निश्चितपणे सकारात्मक गती देतो.`,
        hi: `${lagnaRashiName} लग्न हेतु लंबे समय से प्रतीक्षित प्रमुख कार्य और पारिवारिक संकल्प को ${bhriguBinduRashiName} स्थित भृगु बिंदु निश्चित रूप से सकारात्मक गति प्रदान करता है।`,
        te: `${lagnaRashiName} లగ్నానికి ఇన్నాళ్లుగా ఎదురుచూస్తున్న ముఖ్య పని మరియు కుటుంబ ఆశయానికి ${bhriguBinduRashiName} భృగు బిందువు ఖచ్చితమైన అనుకూల ఫలితాన్ని ఇస్తోంది.`,
        ta: `${lagnaRashiName} லக்னத்திற்கு நீண்ட நாள் எதிர்பார்த்த முக்கியப் பணிக்கும் குடும்ப விருப்பத்திற்கும் ${bhriguBinduRashiName} பிருகு பிந்து உறுதியான நல்ல திருப்பத்தைத் தருகிறது.`,
        en: `For ${lagnaRashiName} Lagna (${moonRashiName} Moon), waiting breaks cleanly during Months 4–6 as ${bhriguBinduRashiName} turns stalled goals forward.`
      }
    },
    19: {
      0: {
        kn: `${n(nowYear)}ನೇ ವರ್ಷವು ನಿಮ್ಮ '${arch.peakDomainLabel}' (${n(arch.peakHouseNum)}ನೇ ಮನೆ) ಬಲವನ್ನು ಶಿಸ್ತಿಗೆ ತಂದು ಹಳೆಯ ಅಸ್ತವ್ಯಸ್ತತೆಯನ್ನು ತೆರವುಗೊಳಿಸುತ್ತದೆ.`,
        mr: `${n(nowYear)} हे वर्ष तुमच्या '${arch.peakDomainLabel}' (${n(arch.peakHouseNum)}वे स्थान) शक्तीला शिस्त लावून जुना गोंधळ संपवते.`,
        hi: `वर्ष ${n(nowYear)} आपकी '${arch.peakDomainLabel}' (${n(arch.peakHouseNum)}वां भाव) शक्ति को व्यवस्थित कर पुराने बिखराव को समाप्त करता है।`,
        te: `${n(nowYear)}వ సంవత్సరం మీ '${arch.peakDomainLabel}' (${n(arch.peakHouseNum)}వ స్థానం) బలాన్ని క్రమబద్ధం చేసి పాత గందరగోళాన్ని తొలగిస్తుంది.`,
        ta: `${n(nowYear)}-ம் ஆண்டு உங்கள் '${arch.peakDomainLabel}' (${n(arch.peakHouseNum)}-ம் வீடு) பலத்தைச் சீரமைத்துப் பழைய குழப்பங்களை நீக்குகிறது.`,
        en: `For your chart in ${nowYear} (${arch.yearScores[0]}% momentum), stabilizing ${arch.peakDomainLabel} clears old friction first.`
      },
      1: {
        kn: `${currentMahadasha}–${currentBhuktiLord} ಹಂತದ ${n(nowYear)}ರ ವಾರ್ಷಿಕ ಗತಿ (${n(arch.yearScores[0])}%) ನಿಮಗೆ ಆತುರಕ್ಕಿಂತ ಕ್ರಮಬದ್ಧ ಅಡಿಪಾಯ ಕಟ್ಟಲು ಸೂಚಿಸುತ್ತಿದೆ.`,
        mr: `${currentMahadasha}–${currentBhuktiLord} दशेतील ${n(nowYear)} चा वार्षिक वेग (${n(arch.yearScores[0])}%) घाईऐवजी भक्कम पाया रचण्यास सांगतो.`,
        hi: `${currentMahadasha}–${currentBhuktiLord} दशा के मध्य ${n(nowYear)} की वार्षिक गति (${n(arch.yearScores[0])}%) जल्दबाजी के बजाय मजबूत नींव रखने का संकेत देती है।`,
        te: `${currentMahadasha}–${currentBhuktiLord} దశలో ${n(nowYear)}వ ఏడాది వేగం (${n(arch.yearScores[0])}%) తొందరపాటు కంటే గట్టి పునాది వేయమని సూచిస్తోంది.`,
        ta: `${currentMahadasha}–${currentBhuktiLord} தசையில் ${n(nowYear)}-ன் வேகம் (${n(arch.yearScores[0])}%) அவசரத்தை விட உறுதியான அடித்தளம் அமைக்க வழிகாட்டுகிறது.`,
        en: `Under ${currentMahadasha}–${currentBhuktiLord}, Year 1 (${nowYear}) scores ${arch.yearScores[0]}%—rewarding subtraction and focus over noisy expansion.`
      },
      2: {
        kn: `ದುರ್ಬಲ ${n(arch.weakestHouseNum)}ನೇ ಮನೆಯ (${arch.weakestDomainLabel}) ಸೋರಿಕೆಯನ್ನು ನಿಲ್ಲಿಸಿ ${n(nowYear)}ರಲ್ಲಿ ನಿಚ್ಚಳ ನಿಯಂತ್ರಣ ಸಾಧಿಸುವ ವರ್ಷವಿದು.`,
        mr: `${n(arch.weakestHouseNum)}व्या भावातील (${arch.weakestDomainLabel}) थकवा थांबवून ${n(nowYear)} मध्ये पुन्हा वेळेचे नियंत्रण मिळवण्याचे हे वर्ष आहे.`,
        hi: `${n(arch.weakestHouseNum)}वें भाव (${arch.weakestDomainLabel}) के अनावश्यक दबाव को समेटकर ${n(nowYear)} में स्पष्ट नियंत्रण पाने का यह वर्ष है।`,
        te: `${n(arch.weakestHouseNum)}వ స్థాన (${arch.weakestDomainLabel}) ఒత్తిడిని తగ్గించుకుని ${n(nowYear)}లో స్పష్టమైన నియంత్రణ సాధించే సంవత్సరమిది.`,
        ta: `${n(arch.weakestHouseNum)}-ம் இட (${arch.weakestDomainLabel}) சோர்வைக் குறைத்து ${n(nowYear)}-ல் தெளிவான கட்டுப்பாட்டைப் பெறும் ஆண்டு இது.`,
        en: `Tightening loose ends around ${arch.weakestDomainLabel} (House ${arch.weakestHouseNum}) buys back critical calm across ${nowYear}.`
      },
      3: {
        kn: `ಹೊಸ ಜವಾಬ್ದಾರಿ ಒಪ್ಪುವ ಮೊದಲು ಹಳೆಯ ಸಾಲ, ಬಾಕಿ ಕಡತ ಹಾಗೂ ಸಮಯ ವ್ಯರ್ಥ ಮಾಡುವ ಕೆಲಸಗಳನ್ನು ತೆರವುಗೊಳಿಸಿದರೆ ${n(nowYear)} ನಿಮ್ಮ ${lagnaRashiName} ಜಾತಕಕ್ಕೆ ಸ್ಪಷ್ಟ ನಿಯಂತ್ರಣ ತರುತ್ತದೆ.`,
        mr: `नवी कामे अंगावर घेण्यापूर्वी जुनी प्रलंबित कामे, कर्ज व अनावश्यक व्यय आटोक्यात आणल्यास ${n(nowYear)} हे वर्ष तुमच्या ${lagnaRashiName} पत्रिकेला पक्के स्थैर्य देईल.`,
        hi: `नई जिम्मेदारियां बढ़ाने से पहले पुराने अधूरे काम, बकाया भुगतान और अनावश्यक बोझ समेट लेने से वर्ष ${n(nowYear)} आपकी ${lagnaRashiName} कुंडली में स्पष्ट नियंत्रण लाता है।`,
        te: `కొత్త బాధ్యతలు తీసుకునే ముందు పాత పెండింగ్ పనులు, బకాయిలు మరియు సమయం వృథా చేసే విషయాలను చక్కదిద్దితే ${n(nowYear)} మీ ${lagnaRashiName} జాతకానికి బలమైన నియంత్రణ ఇస్తుంది.`,
        ta: `புதிய பொறுப்புகளை ஏற்கும் முன் பழைய நிலுவைப் பணிகள், கடன் சுமை மற்றும் நேர விரயத்தைச் சீரமைத்தால் ${n(nowYear)} உங்கள் ${lagnaRashiName} ஜாதகத்திற்குத் தெளிவான கட்டுப்பாடு தரும்.`,
        en: `Before adding fresh commitments, clear pending tasks, messy bills, and draining obligations—${nowYear} gives your ${lagnaRashiName} schedule firm control.`
      }
    },
    20: {
      0: {
        kn: `${n(nowYear + 1)}ರಲ್ಲಿ ನಿಮ್ಮ ಕುಂಡಲಿಯ ${n(arch.yearScores[1])}% ವೇಗವು ಯೋಗಿ ${yogiPlanetName} ಹಾಗೂ ${arch.peakDomainLabel} ಕ್ಷೇತ್ರವನ್ನು ದೊಡ್ಡ ವೇದಿಕೆಗೆ ಕರೆದೊಯ್ಯುತ್ತದೆ.`,
        mr: `${n(nowYear + 1)} मध्ये ${n(arch.yearScores[1])}% वेगवान झेप घेत योगी ${yogiPlanetName} आणि ${arch.peakDomainLabel} क्षेत्र तुम्हाला मोठ्या मंचावर नेते.`,
        hi: `${n(nowYear + 1)} में ${n(arch.yearScores[1])}% की तेज़ गति के साथ योगी ${yogiPlanetName} और ${arch.peakDomainLabel} क्षेत्र आपको बड़े मंच पर ले जाते हैं।`,
        te: `${n(nowYear + 1)}లో ${n(arch.yearScores[1])}% వేగంతో యోగి ${yogiPlanetName} మరియు ${arch.peakDomainLabel} విభాగం మిమ్మల్ని పెద్ద వేదికపైకి తీసుకెళ్తాయి.`,
        ta: `${n(nowYear + 1)}-ல் ${n(arch.yearScores[1])}% வேகத்துடன் யோகி ${yogiPlanetName} மற்றும் ${arch.peakDomainLabel} துறை உங்களைப் பெரிய மேடைக்குக் கொண்டு செல்கின்றன.`,
        en: `Year 2 (${nowYear + 1}) surges to ${arch.yearScores[1]}% momentum—putting Yogi ${yogiPlanetName} and your ${arch.peakDomainLabel} strengths into visible spotlight.`
      },
      1: {
        kn: `${n(bhuktiEndDate)}ರ ಭುಕ್ತಿ ಪರಿವರ್ತನೆಯ ನಂತರ ${n(nowYear + 1)}ರಲ್ಲಿ ನಿಮ್ಮ ${nakshatraName} ಪ್ರತಿಭೆಗೆ ಹೊಸ ಕೀರ್ತಿ ಮತ್ತು ಸಂಪರ್ಕದ ಬಾಗಿಲು ತೆರೆಯುತ್ತದೆ.`,
        mr: `${n(bhuktiEndDate)} नंतरच्या बदलातून ${n(nowYear + 1)} मध्ये तुमच्या ${nakshatraName} प्रतिभेला नवी ओळख आणि मोठे संपर्क लाभतात.`,
        hi: `${n(bhuktiEndDate)} के दशा-परिवर्तन के बाद ${n(nowYear + 1)} में आपकी ${nakshatraName} प्रतिभा को नई पहचान और बड़े संपर्क प्राप्त होते हैं।`,
        te: `${n(bhuktiEndDate)} నాటి భుక్తి మార్పు తర్వాత ${n(nowYear + 1)}లో మీ ${nakshatraName} ప్రతిభకు కొత్త గుర్తింపు, పెద్ద పరిచయాలు లభిస్తాయి.`,
        ta: `${n(bhuktiEndDate)} புக்தி மாற்றத்திற்குப் பிறகு ${n(nowYear + 1)}-ல் உங்கள் ${nakshatraName} திறமைக்குப் புதிய அங்கீகாரமும் தொடர்புகளும் கிடைக்கும்.`,
        en: `Stepping past the ${bhuktiEndDate} shift into ${nowYear + 1} widens your ${nakshatraName} visibility well beyond routine circles.`
      },
      2: {
        kn: `ಚಿಕ್ಕ ಗುರಿಯ ಮಿತಿಯನ್ನು ಬಿಟ್ಟು ${n(nowYear + 1)}ರಲ್ಲಿ ${house10Info.lordName} ಮತ್ತು ${house11Info.lordName} ತರುವ ವಿಸ್ತಾರವನ್ನು ಸ್ವೀಕರಿಸಿ.`,
        mr: `लहान ध्येयांची मर्यादा सोडून ${n(nowYear + 1)} मध्ये ${house10Info.lordName} आणि ${house11Info.lordName} आणत असलेला विस्तार स्वीकारा.`,
        hi: `सीमित लक्ष्यों की झिझक छोड़कर ${n(nowYear + 1)} में ${house10Info.lordName} और ${house11Info.lordName} द्वारा लाए गए बड़े अवसर स्वीकार करें।`,
        te: `చిన్న లక్ష్యాల హద్దులను దాటి ${n(nowYear + 1)}లో ${house10Info.lordName} మరియు ${house11Info.lordName} తెచ్చే విస్తరణను అందుకోండి.`,
        ta: `சிறிய எல்லைகளைத் தாண்டி ${n(nowYear + 1)}-ல் ${house10Info.lordName} மற்றும் ${house11Info.lordName} கொண்டு வரும் வளர்ச்சியை ஏற்றுக்கொள்ளுங்கள்.`,
        en: `Leaving narrow safety zones behind, ${nowYear + 1} bridges ${house10Info.lordName} effort straight into ${house11Info.lordName} rewards.`
      },
      3: {
        kn: `ಸಂಶಯ ಬಿಟ್ಟು ಹೊಸ ಹುದ್ದೆ, ದೊಡ್ಡ ಗ್ರಾಹಕರು ಅಥವಾ ವ್ಯಾಪಾರ ವಿಸ್ತರಣೆಗೆ ಮುಂದಾದರೆ ${n(nowYear + 1)} ಖಚಿತವಾಗಿ ನಿಮ್ಮ ಕೌಶಲ್ಯಕ್ಕೆ ವಿಶಾಲ ವೇದಿಕೆ ತೆರೆಯುತ್ತದೆ.`,
        mr: `संकोच सोडून मोठी जबाबदारी, नवे संपर्क किंवा व्यवसाय विस्ताराकडे पाऊल टाकल्यास ${n(nowYear + 1)} मध्ये तुम्हाला निश्चितपणे मोठे व्यासपीठ मिळेल.`,
        hi: `हिचक छोड़कर नए संपर्क, बड़े अवसर और कार्य-विस्तार की ओर बढ़ने पर वर्ष ${n(nowYear + 1)} निश्चित रूप से आपकी योग्यता को बड़ा मंच देगा।`,
        te: `సంశయం వీడి కొత్త అవకాశాలు, పెద్ద బాధ్యతలు లేదా వ్యాపార విస్తరణ వైపు అడుగు వేస్తే ${n(nowYear + 1)} మీ ప్రతిభకు ఖచ్చితంగా ఉన్నత వేదిక ఇస్తుంది.`,
        ta: `தயக்கத்தை விட்டுப் புதிய வாய்ப்புகள், பெரிய பொறுப்புகள் மற்றும் தொழில் விரிவாக்கத்தில் இறங்கினால் ${n(nowYear + 1)} உங்கள் திறமைக்கு உயர்ந்த மேடையைத் தரும்.`,
        en: `Step out of familiar routines into higher-visibility responsibilities—${nowYear + 1} rewards bold, steady expansion in ${arch.peakDomainLabel}.`
      }
    },
    21: {
      0: {
        kn: `${n(nowYear + 2)}–${n(nowYear + 3)}ರ ಸುವರ್ಣ ಘಟ್ಟದಲ್ಲಿ (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) ನಿಮ್ಮ ${n(arch.peakHouseNum)}ನೇ ಭಾವದ (${arch.peakDomainLabel}) ಫಲಗಳು ಸ್ಥಿರ ಆಸ್ತಿ ಮತ್ತು ಕುಟುಂಬ ಸಂಭ್ರಮವಾಗುತ್ತವೆ.`,
        mr: `${n(nowYear + 2)}–${n(nowYear + 3)} च्या सुवर्ण टप्प्यात (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) तुमच्या ${n(arch.peakHouseNum)}व्या भावातील (${arch.peakDomainLabel}) स्वप्ने प्रत्यक्ष वास्तवात उतरतात.`,
        hi: `${n(nowYear + 2)}–${n(nowYear + 3)} के स्वर्णिम शिखर (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) में आपके ${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) के संकल्प ठोस उपलब्धि बनते हैं।`,
        te: `${n(nowYear + 2)}–${n(nowYear + 3)} సువర్ణ కాలంలో (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) మీ ${n(arch.peakHouseNum)}వ స్థాన (${arch.peakDomainLabel}) ఫలాలు స్థిర ఆస్తిగా, వేడుకగా మారతాయి.`,
        ta: `${n(nowYear + 2)}–${n(nowYear + 3)} பொற்கால உச்சத்தில் (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) உங்கள் ${n(arch.peakHouseNum)}-ம் இட (${arch.peakDomainLabel}) கனவுகள் நிலையான சொத்தாக மாறும்.`,
        en: `Years 3–4 (${nowYear + 2}–${nowYear + 3}) climb to ${Math.min(arch.yearScores[2], arch.yearScores[3])}–${Math.max(arch.yearScores[2], arch.yearScores[3])}% strength—converting ${arch.peakDomainLabel} into tangible assets and family joy.`
      },
      1: {
        kn: `${n(ctx.savTable[(ctx.lagnaRashiIdx + 3) % 12] ?? 28)} ಗೃಹ-ಭೂಮಿ ಬಿಂದುಗಳು ಮತ್ತು '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' ಬಲವು ${n(nowYear + 2)}–${n(nowYear + 3)}ರಲ್ಲಿ ಮನೆ-ವಾಹನ ಹಾಗೂ ಕುಟುಂಬ ಶ್ರೇಯಸ್ಸನ್ನು ಗಟ್ಟಿಗೊಳಿಸುತ್ತವೆ.`,
        mr: `गृह-मालमत्तेचे बळ आणि '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' योग मिळून ${n(nowYear + 2)}–${n(nowYear + 3)} मध्ये घर व कौटुंबिक आनंद साकार होतो.`,
        hi: `चतुर्थ भाव की स्थिरता एवं '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' के ग्रह-बल से ${n(nowYear + 2)}–${n(nowYear + 3)} में गृह-संपत्ति और उत्सव सिद्ध होते हैं।`,
        te: `గృహ బలం మరియు '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' యోగం కలిసి ${n(nowYear + 2)}–${n(nowYear + 3)}లో ఇల్లు, వాహన మరియు కుటుంబ సౌభాగ్యాన్ని ఇస్తాయి.`,
        ta: `இல்லற பலமும் '${extendedPrecision.precisionProfileSummary.dignifiedSummary}' கிரக நிலையும் சேர்ந்து ${n(nowYear + 2)}–${n(nowYear + 3)}-ல் வீடு, வாகனம் மற்றும் சுப நிகழ்வுகளைத் தருகின்றன.`,
        en: `Anchored by '${extendedPrecision.precisionProfileSummary.dignifiedSummary}', ${nowYear + 2}–${nowYear + 3} stabilizes household property, comfort, and proud celebrations.`
      },
      2: {
        kn: `ಆರ್ಥಿಕ ಹೊರೆಯ ಆತಂಕ ಹಿಂದೆ ಸರಿದು, ${n(nowYear + 2)}–${n(nowYear + 3)}ರಲ್ಲಿ ಧನ (${n(savByHouse[2])}) ಮತ್ತು ಸುಖ (${n(savByHouse[7])}) ಒಟ್ಟಾಗಿ ನಿಲ್ಲುತ್ತವೆ.`,
        mr: `मोठ्या खर्चाची काळजी मागे सरून ${n(nowYear + 2)}–${n(nowYear + 3)} मध्ये धन (${n(savByHouse[2])}) आणि सौख्य (${n(savByHouse[7])}) एकत्र नांदतात.`,
        hi: `आर्थिक तनाव पीछे छूटकर ${n(nowYear + 2)}–${n(nowYear + 3)} में संचय (${n(savByHouse[2])}) और गृह-सामंजस्य (${n(savByHouse[7])}) साथ खिलते हैं।`,
        te: `ఆర్థిక చింతలు తొలగి, ${n(nowYear + 2)}–${n(nowYear + 3)}లో ధనం (${n(savByHouse[2])}) మరియు బంధాల సౌఖ్యం (${n(savByHouse[7])}) ఒకేసారి బలపడతాయి.`,
        ta: `பொருளாதாரக் கவலை நீங்கி, ${n(nowYear + 2)}–${n(nowYear + 3)}-ல் தனம் (${n(savByHouse[2])}) மற்றும் குடும்ப மகிழ்ச்சி (${n(savByHouse[7])}) இணைந்து நிற்கும்.`,
        en: `Compare old funding worries against ${nowYear + 2}–${nowYear + 3}: reserves (H2: ${savByHouse[2]}) and harmony (H7: ${savByHouse[7]}) align smoothly.`
      },
      3: {
        kn: `ಇಷ್ಟು ವರ್ಷಗಳ ಯೋಜನೆಗಳು ಕಾಗದದ ಮೇಲೆಯೇ ಉಳಿಯದೆ ಮನೆ, ಆಸ್ತಿ ಹಾಗೂ ಕುಟುಂಬ ಸಂಭ್ರಮದ ರೂಪದಲ್ಲಿ ಪ್ರತ್ಯಕ್ಷ ಕೈಸೇರುವ ಘಳಿಗೆ ${n(nowYear + 2)}–${n(nowYear + 3)}ರಲ್ಲಿ ಖಚಿತವಾಗಿದೆ.`,
        mr: `वर्षानुवर्षांचे नियोजन आता प्रत्यक्ष घर, संपत्ती आणि कौटुंबिक आनंदाच्या स्वरूपात साकार होण्याचा हा ${n(nowYear + 2)}–${n(nowYear + 3)} चा पक्का सुवर्ण काळ आहे.`,
        hi: `वर्षों की योजनाएं अब कागज़ से निकलकर वास्तविक संपत्ति, सुख-सुविधा और पारिवारिक उत्सव में बदलने का यह ${n(nowYear + 2)}–${n(nowYear + 3)} का निश्चित स्वर्णिम चरण है।`,
        te: `ఇన్నాళ్ల ప్రణాళికలు కేవలం మాటల్లో కాకుండా ఇల్లు, ఆస్తి మరియు కుటుంబ వేడుకల రూపంలో నిజమయ్యే ఘట్టం ${n(nowYear + 2)}–${n(nowYear + 3)}లో ఖాయమైంది.`,
        ta: `பல ஆண்டுத் திட்டங்கள் இனி வீடு, சொத்து மற்றும் குடும்ப சுப நிகழ்வுகளாக நேரடி பலன் தரும் காலம் ${n(nowYear + 2)}–${n(nowYear + 3)}-ல் உறுதியாகியுள்ளது.`,
        en: `Years of careful planning convert directly into property, security, and shared family milestones across ${nowYear + 2}–${nowYear + 3}.`
      }
    },
    22: {
      0: {
        kn: `ಐದನೇ ವರ್ಷದ ದಿಗಂತ (${n(nowYear + 4)} — ${n(arch.yearScores[4])}%) ತಲುಪುವ ವೇಳೆಗೆ ನಿಮ್ಮ ${lagnaRashiName}–${moonRashiName} ಸಂಯೋಜನೆ ಶಾಶ್ವತ ಸ್ವಾತಂತ್ರ್ಯದ ನೆಲೆ ಕಾಣುತ್ತದೆ.`,
        mr: `पाचव्या वर्षाच्या क्षितिजावर (${n(nowYear + 4)} — ${n(arch.yearScores[4])}%) तुमचे ${lagnaRashiName}–${moonRashiName} व्यक्तिमत्त्व अढळ शांतता व प्रतिष्ठा प्राप्त करते.`,
        hi: `पांचवें वर्ष के क्षितिज (${n(nowYear + 4)} — ${n(arch.yearScores[4])}%) पर पहुंचते ही आपका ${lagnaRashiName}–${moonRashiName} व्यक्तित्व स्थायी स्वतंत्रता एवं सम्मान पाता है।`,
        te: `ఐదవ ఏడాది (${n(nowYear + 4)} — ${n(arch.yearScores[4])}%) నాటికి మీ ${lagnaRashiName}–${moonRashiName} ప్రయాణం శాశ్వత స్వేచ్ఛ, గౌరవాన్ని పొందుతుంది.`,
        ta: `ஐந்தாம் ஆண்டின் நிறைவில் (${n(nowYear + 4)} — ${n(arch.yearScores[4])}%) உங்கள் ${lagnaRashiName}–${moonRashiName} பயணம் நிரந்தர சுதந்திரத்தையும் பெருமையையும் எட்டுகிறது.`,
        en: `By Year 5 (${nowYear + 4}, cresting at ${arch.yearScores[4]}%), your ${lagnaRashiName}–${moonRashiName} arc reaches autonomous dignity and calm control.`
      },
      1: {
        kn: `${nakshatraName}ದ ಅಂತಃಪ್ರಜ್ಞೆ ಮತ್ತು ೫ ವರ್ಷಗಳ ಕಾಲಚಕ್ರದ ಪರಿಪಕ್ವತೆ ${n(nowYear + 4)}ರಲ್ಲಿ ನಿಮ್ಮನ್ನು ಮಾರ್ಗದರ್ಶಕ ಸ್ಥಾನಕ್ಕೆ ಏರಿಸುತ್ತದೆ.`,
        mr: `${nakshatraName} नक्षत्राचे अंतर्ज्ञान आणि पाच वर्षांची परिपक्वता ${n(nowYear + 4)} मध्ये तुम्हाला इतरांना आधार देणाऱ्या स्थानावर ठेवते.`,
        hi: `${nakshatraName} की अंतर्दृष्टि और पांच वर्षों की परिपक्वता वर्ष ${n(nowYear + 4)} में आपको दूसरों को राह दिखाने वाले सम्मानजनक स्थान पर रखती है।`,
        te: `${nakshatraName} అంతర్దృష్టి మరియు ఐదేళ్ల పరిణతి ${n(nowYear + 4)} నాటికి మిమ్మల్ని ఇతరులకు మార్గదర్శకుడిగా నిలుపుతాయి.`,
        ta: `${nakshatraName} உள்ளுணர்வும் ஐந்தாண்டுப் பக்குவமும் ${n(nowYear + 4)}-ல் உங்களைப் பிறருக்கு வழிகாட்டும் உயர்ந்த நிலையில் நிறுத்துகின்றன.`,
        en: `By ${nowYear + 4}, five years of steady execution lift your ${nakshatraName} intuition from surviving crises to mentoring others calmly.`
      },
      2: {
        kn: `ದೈನಂದಿನ ಹೋರಾಟದ ದಣಿವು ಹಿಂದೆ ಸರಿದು, ${n(nowYear + 4)}ರಲ್ಲಿ ಆರ್ಥಿಕ ನೆಮ್ಮದಿ ಮತ್ತು ಕುಟುಂಬ ಗೌರವ ಹತ್ತಿರ ನಿಲ್ಲುತ್ತವೆ.`,
        mr: `रोजची धावपळ आणि ताण मागे पडून ${n(nowYear + 4)} मध्ये आर्थिक निश्चिंतता व कौटुंबिक सन्मान हाताशी येतात.`,
        hi: `दैनिक संघर्ष की थकान दूर होकर वर्ष ${n(nowYear + 4)} में आर्थिक सुरक्षा और पारिवारिक गौरव निकट खड़े दिखाई देते हैं।`,
        te: `రోజువారీ పోరాటాల అలసట తొలగిపోయి, ${n(nowYear + 4)}లో ఆర్థిక భరోసా మరియు కుటుంబ గౌరవం స్థిరపడతాయి.`,
        ta: `தினசரிப் போராட்டச் சோர்வு விலகி, ${n(nowYear + 4)}-ல் பொருளாதார நிம்மதியும் குடும்பப் பெருமையும் நிலைபெறுகின்றன.`,
        en: `Compare crisis-scrambling behind you against Year 5 (${nowYear + 4}): clean time freedom, steady reserves, and peace.`
      },
      3: {
        kn: `ಹಿಂದಿನ ಎಲ್ಲಾ ಶ್ರಮ, ವಿಳಂಬ ಮತ್ತು ತಾಳ್ಮೆಗೆ ತಕ್ಕ ಆರ್ಥಿಕ ನೆಮ್ಮದಿ ಹಾಗೂ ಗೌರವ ಕೈಸೇರಿ ಸಂಪೂರ್ಣ ನಿಶ್ಚಿಂತತೆ ಮೂಡುವ ವರ್ಷವೇ ${n(nowYear + 4)}.`,
        mr: `मागील सर्व कष्ट, संयम आणि अनुभवाचे फळ आर्थिक निश्चिंतता व मानसन्मानाच्या रूपात हाती येण्याचा हा ${n(nowYear + 4)} चा निश्चित टप्पा आहे.`,
        hi: `पिछले वर्षों के परिश्रम और धैर्य का सार्थक परिणाम आर्थिक निश्चिंतता एवं पारिवारिक गौरव के रूप में वर्ष ${n(nowYear + 4)} में निश्चित प्राप्त होता है।`,
        te: `గతంలోని శ్రమకు, ఓర్పుకు తగిన ఆర్థిక భరోసా మరియు కుటుంబ గౌరవం చేతికంది పూర్తి నిశ్చింత కలిగే సంవత్సరమే ${n(nowYear + 4)}.`,
        ta: `கடந்த கால உழைப்பும் பொறுமையும் நிதி நிம்மதியாகவும் குடும்பப் பெருமையாகவும் கைகூடும் உறுதியான நிறைவு ஆண்டு ${n(nowYear + 4)}.`,
        en: `By ${nowYear + 4}, every hard-earned lesson turns into dependable income, lighter responsibilities, and clear peace of mind.`
      }
    },
    23: {
      0: {
        kn: `ಕತ್ತಲಲ್ಲಿ ಹತ್ತು ಕಲ್ಲು ಎಸೆಯುವ ಬದಲು ಒಂದೇ ನಿಖರ ದೀಪ ಹಚ್ಚಿದಂತೆ, ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನ–${moonRashiName} ಚಂದ್ರ ಹಾಗೂ ಯೋಗಿ '${yogiPlanetName}' ಪ್ರಭಾವದಡಿ ಸಕ್ರಿಯ ಅಂಶಗಳನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ತೋರಿಸಿದ್ದೇವೆ.`,
        mr: `अंधारात भटकण्यापेक्षा अचूक दिवा लावून तपासल्यासारखे, तुमच्या ${lagnaRashiName} लग्न–${moonRashiName} चंद्र व योगी '${yogiPlanetName}' संदर्भात केवळ सक्रिय दोष येथे स्पष्ट केले आहेत.`,
        hi: `अंधेरे में भटकने के बजाय एक सटीक दीपक जलाने की तरह, आपकी ${lagnaRashiName} लग्न–${moonRashiName} राशि और योगी '${yogiPlanetName}' के संदर्भ में सक्रिय बिंदु अलग दिखाए गए हैं।`,
        te: `చీకట్లో వంద అంచనాలు వేసే బదులు ఒక ఖచ్చితమైన దీపం వెలిగించినట్లు, మీ ${lagnaRashiName} లగ్న–${moonRashiName} రాశి మరియు యోగి '${yogiPlanetName}' ప్రకారం అసలైన అంశాలను విశ్లేషించాము.`,
        ta: `இருட்டில் தடுமாறாமல் துல்லிய விளக்கை ஏற்றுவது போல், உங்கள் ${lagnaRashiName} லக்ன–${moonRashiName} ராசி மற்றும் யோகி '${yogiPlanetName}' அடிப்படையில் உண்மையான தோஷங்களைப் பிரித்துக்காட்டுகிறோம்.`,
        en: `Switching on one sharp diagnostic beam ends vague worry: across your ${lagnaRashiName}–${moonRashiName} chart (${nakshatraName}, Yogi ${yogiPlanetName}), we isolate only verified patterns.`
      },
      1: {
        kn: `ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನದ ${n(extendedPrecision.badhakaHouse)}ನೇ ಬಾಧಕಾಧಿಪತಿ ${extendedPrecision.badhakaInfo.lordName} ಹಾಗೂ ${n(maandiHouse)}ನೇ ಭಾವದ ಮಾಂದಿ ಸ್ಥಿತಿಯನ್ನು ಒಂದೇ ಕಡೆ ಪರಿಶೀಲಿಸಲಾಗಿದೆ.`,
        mr: `तुमच्या ${lagnaRashiName} लग्नाचा ${n(extendedPrecision.badhakaHouse)}वा बाधकेश ${extendedPrecision.badhakaInfo.lordName} आणि ${n(maandiHouse)}व्या भावातील मांदी यांची एकत्रित तपासणी येथे आहे.`,
        hi: `आपके ${lagnaRashiName} लग्न के ${n(extendedPrecision.badhakaHouse)}वें बाधक स्वामी ${extendedPrecision.badhakaInfo.lordName} और ${n(maandiHouse)}वें भाव की मांदी का समग्र परीक्षण यहां प्रस्तुत है।`,
        te: `మీ ${lagnaRashiName} లగ్నానికి ${n(extendedPrecision.badhakaHouse)}వ బాధకాధిపతి ${extendedPrecision.badhakaInfo.lordName} మరియు ${n(maandiHouse)}వ స్థాన మాంది స్థితిని ఇక్కడ సమగ్రంగా పరిశీలించాము.`,
        ta: `உங்கள் ${lagnaRashiName} லக்னத்தின் ${n(extendedPrecision.badhakaHouse)}-ம் பாதகாதிபதி ${extendedPrecision.badhakaInfo.lordName} மற்றும் ${n(maandiHouse)}-ம் இட மாந்தியின் முழு ஆய்வு இங்கே உள்ளது.`,
        en: `Correlating Badhaka lord ${extendedPrecision.badhakaInfo.lordName} (House ${extendedPrecision.badhakaHouse}) with House ${maandiHouse} Maandi removes guesswork from remedial choices.`
      },
      2: {
        kn: `ನೂರು ಗೊಂದಲಮಯ ವಿಧಿಗಳನ್ನು ದೂರವಿಟ್ಟು, ಕೇವಲ ಯೋಗಿ ${yogiPlanetName} ಹಾಗೂ ಸಕ್ರಿಯ ಅಂಶಗಳಿಗೆ ಸರಿಹೊಂದುವ ನಿಖರ ಕ್ರಮಗಳನ್ನು ಇಲ್ಲಿ ಜೋಡಿಸಲಾಗಿದೆ.`,
        mr: `अनावश्यक शंभर कर्मकांड बाजूला ठेवून फक्त योगी ${yogiPlanetName} व सक्रिय मुद्द्यांसाठी नेमके उपाय येथे दिले आहेत.`,
        hi: `व्यर्थ के सौ कर्मकांडों के बजाय केवल योगी ${yogiPlanetName} और आपके सक्रिय बिंदुओं के अनुरूप सटीक उपाय यहां संकलित हैं।`,
        te: `అనవసరమైన వంద పూజలను పక్కన పెట్టి, యోగి ${yogiPlanetName} మరియు మీ అసలైన దోషాలకు సరిపోయే ఖచ్చితమైన మార్గాలను ఇక్కడ ఇచ్చాము.`,
        ta: `குழப்பமான நூறு சடங்குகளைத் தவிர்த்து, யோகி ${yogiPlanetName} மற்றும் உங்கள் உண்மையான தோஷங்களுக்குப் பொருந்தும் துல்லிய தீர்வுகள் இங்கே உள்ளன.`,
        en: `Trade blanket ritual confusion for targeted clarity—pairing Yogi ${yogiPlanetName} alignment with only the active items flagged below.`
      },
      3: {
        kn: `ವೈದ್ಯರು ನಿಖರ ನಾಡಿ ಪರೀಕ್ಷಿಸಿ ಚಿಕಿತ್ಸೆ ನೀಡುವಂತೆ, ${nakshatraName} ನಕ್ಷತ್ರ ಹಾಗೂ ಬಾಧಕಾಧಿಪತಿ ${extendedPrecision.badhakaInfo.lordName} ಸ್ಥಿತಿಯ ಸಕ್ರಿಯ ಅಡೆತಡೆಗೆ ಮಾತ್ರ ಪರಿಹಾರ ನೀಡಲಾಗಿದೆ.`,
        mr: `तज्ज्ञ वैद्य अचूक नाडी पाहून नेमके औषध देतो, तसेच ${nakshatraName} नक्षत्र व बाधकेश ${extendedPrecision.badhakaInfo.lordName} च्या प्रत्यक्ष अडथळ्यांवर अचूक उपाय दिला आहे.`,
        hi: `कुशल वैद्य सटीक नाड़ी परखकर केवल मूल कारण की औषधि देता है; उसी भांति ${nakshatraName} व बाधकेश ${extendedPrecision.badhakaInfo.lordName} के सक्रिय बिंदुओं का समाधान दिया गया है।`,
        te: `నిపుణుడైన వైద్యుడు నాడి పట్టి చూసి ఖచ్చితమైన మందు ఇచ్చినట్లుగా, ${nakshatraName} మరియు బాధకాధిపతి ${extendedPrecision.badhakaInfo.lordName} ప్రకారం అవసరమైన పరిహారాలనే సూచించాము.`,
        ta: `சிறந்த மருத்துவர் நாடி பார்த்துச் சரியான மருந்து கொடுப்பது போல், ${nakshatraName} மற்றும் பாதகாதிபதி ${extendedPrecision.badhakaInfo.lordName} அடிப்படையிலான தடைகளுக்கு மட்டுமே தீர்வு தரப்பட்டுள்ளது.`,
        en: `A skilled physician never prescribes random pills—grounding remedies in ${nakshatraName} and Badhaka lord ${extendedPrecision.badhakaInfo.lordName} keeps life calm and clear.`
      }
    },
    24: {
      0: {
        kn: `ಇಪ್ಪತ್ತಮೂರು ಅಧ್ಯಾಯಗಳ ಸಾಗರವನ್ನು ಅಂಗೈಯಲ್ಲಿ ಹಿಡಿಯುವ ಪುಟ್ಟ ದಿಕ್ಸೂಚಿಯಂತೆ, ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನ–${moonRashiName} ಚಂದ್ರ ಹಾಗೂ ಯೋಗಿ '${yogiPlanetName}' ಬಲಕ್ಕೆ ಬೇಕಾದ ೪ ನಿತ್ಯ ಕೀಲಿಕೈಗಳು ಇಲ್ಲಿವೆ.`,
        mr: `तेवीस अध्यायांचा सागर तळहातावर मावणाऱ्या होकायंत्रासारखा, तुमच्या ${lagnaRashiName} लग्न–${moonRashiName} चंद्र व योगी '${yogiPlanetName}' साठीच्या चार निश्चल किल्ल्या येथे आहेत.`,
        hi: `तेईस अध्यायों के सागर को हथेली में समाने वाले दिशायंत्र की भांति, आपकी ${lagnaRashiName} लग्न–${moonRashiName} राशि और योगी '${yogiPlanetName}' के चार दैनिक सूत्र यहां एकत्र हैं।`,
        te: `ఇరవై మూడు అధ్యాయాల సారాంశాన్ని అరచేతిలో అమరే దిక్సూచిలా మార్చి, మీ ${lagnaRashiName} లగ్న–${moonRashiName} రాశి మరియు యోగి '${yogiPlanetName}' కు 4 నిత్య కీలను ఇచ్చాము.`,
        ta: `இருபத்து மூன்று அத்தியாயங்களின் சாரத்தை உள்ளங்கையில் அடங்கும் திசைக்காட்டியாக மாற்றி, உங்கள் ${lagnaRashiName} லக்ன–${moonRashiName} ராசி மற்றும் யோகி '${yogiPlanetName}'-க்குரிய 4 சாவிகளைத் தொகுத்துள்ளோம்.`,
        en: `Distilling twenty-three chapters into one pocket compass tailored to your ${lagnaRashiName}–${moonRashiName} chart and Yogi ${yogiPlanetName} proves consistency beats complexity.`
      },
      1: {
        kn: `ನಿಮ್ಮ ಹುಟ್ಟು ವಾರ ${weekdayName}, ಜನ್ಮ ಹೋರೆ ${janmaHora} ಹಾಗೂ ${nakshatraName}ದ ಲಯವನ್ನು ನಿತ್ಯದ ೫ ನಿಮಿಷಗಳಲ್ಲಿ ಜೋಡಿಸುವ ಸೂತ್ರ ಇಲ್ಲಿದೆ.`,
        mr: `तुमचा जन्मवार ${weekdayName}, जन्म होरा ${janmaHora} आणि ${nakshatraName} नक्षत्राची लय रोजच्या ५ मिनिटांत कशी जोडायची ते पहा.`,
        hi: `आपके जन्मवार ${weekdayName}, जन्म होरा ${janmaHora} और ${nakshatraName} की लय को प्रतिदिन के ५ मिनट में संरेखित करने का सूत्र यहां है।`,
        te: `మీ జన్మ వారం ${weekdayName}, జన్మ హోర ${janmaHora} మరియు ${nakshatraName} శక్తిని రోజులో 5 నిమిషాల్లో ఎలా మేల్కొల్పాలో ఇక్కడ చూడండి.`,
        ta: `உங்கள் பிறந்த கிழமை ${weekdayName}, ஜென்ம ஹோரை ${janmaHora} மற்றும் ${nakshatraName} ஆற்றலை தினமும் 5 நிமிடங்களில் இணைக்கும் சூத்திரம் இது.`,
        en: `Linking your ${weekdayName} spark, ${janmaHora} Hora, and ${nakshatraName} sensitivity into five calm morning minutes anchors the day.`
      },
      2: {
        kn: `ನಿತ್ಯದ ಶಕ್ತಿ ಕೇಂದ್ರ (${ctx.localizedYogiDay} • ${ctx.localizedYogiDirection} • ${ctx.localizedYogiColor}) ಹಾಗೂ ಕ್ಲಿಷ್ಟ ನಿಯಮಗಳ ಬಿಡುಗಡೆ ಇಲ್ಲಿವೆ.`,
        mr: `दैनंदिन ऊर्जा केंद्र (${ctx.localizedYogiDay} • ${ctx.localizedYogiDirection} • ${ctx.localizedYogiColor}) आणि सोप्या सवयी येथे दिल्या आहेत.`,
        hi: `आपका दैनिक शक्ति केंद्र (${ctx.localizedYogiDay} • ${ctx.localizedYogiDirection} • ${ctx.localizedYogiColor}) एवं सरल सूत्र यहां प्रस्तुत हैं।`,
        te: `మీ నిత్య శక్తి కేంద్రం (${ctx.localizedYogiDay} • ${ctx.localizedYogiDirection} • ${ctx.localizedYogiColor}) మరియు సులభమైన అలవాట్లు ఇక్కడ ఉన్నాయి.`,
        ta: `உங்கள் தினசரி ஆற்றல் மையம் (${ctx.localizedYogiDay} • ${ctx.localizedYogiDirection} • ${ctx.localizedYogiColor}) மற்றும் எளிய வழிகள் இங்கே உள்ளன.`,
        en: `Aligning ${ctx.localizedYogiDay}, ${ctx.localizedYogiDirection}, and ${ctx.localizedYogiColor} turns scattered effort into quiet daily poise.`
      },
      3: {
        kn: `ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ ಕೇವಲ ೫ ನಿಮಿಷ ಶಾಂತವಾಗಿ ಕುಳಿತು ನಿಮ್ಮ ${nakshatraName} ಹಾಗೂ ${weekdayName} ಗುರಿಯಂತೆ ದಿನದ ಪ್ರಮುಖ ೨ ಕೆಲಸಗಳನ್ನು ಪಕ್ಕಾ ಮಾಡುವುದೇ ನಿಜವಾದ ವಿಜಯ ಸೂತ್ರ.`,
        mr: `दररोज सकाळी केवळ ५ मिनिटे शांत बसून तुमच्या ${nakshatraName} व ${weekdayName} लयीनुसार दिवसाची २ मुख्य कामे ठरवणे हाच प्रगतीचा खात्रीचा मार्ग आहे.`,
        hi: `प्रतिदिन प्रातः केवल ५ मिनट शांत बैठकर अपने ${nakshatraName} एवं ${weekdayName} स्वभाव के अनुसार दिन के २ प्रमुख कार्य तय करना निश्चित सफलता का सूत्र है।`,
        te: `ప్రతిరోజూ ఉదయం కేవలం 5 నిమిషాలు ప్రశాంతంగా కూర్చుని మీ ${nakshatraName} మరియు ${weekdayName} బలం ప్రకారం రోజువారీ 2 ముఖ్య పనులు నిర్ణయించుకోవడం ఖచ్చితమైన విజయ సూత్రం.`,
        ta: `தினமும் காலை 5 நிமிடங்கள் அமைதியாக அமர்ந்து உங்கள் ${nakshatraName} மற்றும் ${weekdayName} இயல்புக்கேற்ப அன்றைய 2 முக்கியப் பணிகளைத் திட்டமிடுவது உறுதியான வெற்றி வழியாகும்.`,
        en: `Five quiet morning minutes choosing two clear daily priorities locks your ${nakshatraName} focus and ${weekdayName} momentum cleanly into place.`
      }
    },
    25: {
      0: {
        kn: `ಗೋಕರ್ಣದ ಪವಿತ್ರ ಕಡಲತೀರದಲ್ಲಿ ಅಲೆಗಳು ಶಾಂತವಾಗಿ ತೀರ ಸೇರುವಂತೆ, ನಿಮ್ಮ ${lagnaRashiName}–${moonRashiName} ಜಾತಕದ (${currentMahadasha} ದಶೆ) ಮಹಾ ವೃತ್ತವು ಪೂರ್ಣ ಆಶೀರ್ವಾದದೊಂದಿಗೆ ನೆಲೆಗೊಳ್ಳುತ್ತಿದೆ.`,
        mr: `गोकर्णाच्या पवित्र किनारी लाटा शांतपणे विसावतात, तशी तुमच्या ${lagnaRashiName}–${moonRashiName} जीवनाची (${currentMahadasha} दशा) ही परिक्रमा महाबळेश्वराच्या आशीर्वादाने पूर्ण होत आहे.`,
        hi: `श्री गोकर्ण के पावन तट पर जैसे शांत लहरें विश्राम पाती हैं, वैसे ही आपकी ${lagnaRashiName}–${moonRashiName} (${currentMahadasha} दशा) जीवन-कथा दिव्य आशीर्वाद के साथ पूर्ण होती है।`,
        te: `గోకర్ణ పవిత్ర తీరంలో అలలు ప్రశాంతంగా చేరినట్లుగా, మీ ${lagnaRashiName}–${moonRashiName} జీవిత వలయం (${currentMahadasha} దశ) దివ్య ఆశీర్వాదంతో సంపూర్ణమవుతోంది.`,
        ta: `ஸ்ரீ கோகர்ண புனிதக் கடற்கரையில் அலைகள் அமைதியாகக் கரை சேர்வது போல், உங்கள் ${lagnaRashiName}–${moonRashiName} வாழ்க்கை வட்டம் (${currentMahadasha} தசை) தெய்வீக ஆசியோடு நிறைவடைகிறது.`,
        en: `Like gentle tides touching Gokarna's sacred shore at dusk, your ${lagnaRashiName}–${moonRashiName} circle under ${currentMahadasha} Mahadasha closes in calm grace.`
      },
      1: {
        kn: `ನಿಮ್ಮ ${lagnaRashiName} ಲಗ್ನ, ${moonRashiName} ಚಂದ್ರ ಮತ್ತು ${nakshatraName} ನಕ್ಷತ್ರಗಳ ಸಮಗ್ರ ಪಯಣಕ್ಕೆ ಈಗ ಶ್ರೀ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರನ ಮಹಾ ಮುದ್ರೆ ಬೀಳುತ್ತಿದೆ.`,
        mr: `तुमच्या ${lagnaRashiName} लग्न, ${moonRashiName} चंद्र व ${nakshatraName} नक्षत्राच्या संपूर्ण प्रवासावर आता श्री गोकर्ण महाबळेश्वराची मंगल मुद्रा उमटत आहे.`,
        hi: `आपके ${lagnaRashiName} लग्न, ${moonRashiName} चंद्र एवं ${nakshatraName} नक्षत्र की संपूर्ण यात्रा पर अब श्री गोकर्ण महाबलेश्वर का पावन आशीर्वाद अंकित होता है।`,
        te: `మీ ${lagnaRashiName} లగ్నం, ${moonRashiName} చంద్రుడు మరియు ${nakshatraName} నక్షత్ర ప్రయాణంపై ఇప్పుడు శ్రీ గోకర్ణ మహాబలేశ్వరుని దివ్య ముద్ర పడుతోంది.`,
        ta: `உங்கள் ${lagnaRashiName} லக்னம், ${moonRashiName} சந்திரன் மற்றும் ${nakshatraName} பயணத்தின் மீது இப்போது ஸ்ரீ கோகர்ண மகாபலேஸ்வரரின் அருள் முத்திரை பதிக்கப்படுகிறது.`,
        en: `Bringing together your ${lagnaRashiName} ascendant, ${moonRashiName} Moon, and ${nakshatraName} star, this closing seal anchors the whole journey.`
      },
      2: {
        kn: `${n(arch.peakHouseNum)}ನೇ ಮನೆಯ (${arch.peakDomainLabel}) ಪರಮ ಬಲ ಮತ್ತು ಯೋಗಿ '${yogiPlanetName}' ಕರುಣೆ ನಿಮ್ಮ ಭವಿಷ್ಯದ ದಾರಿಯನ್ನು ಬೆಳಗುತ್ತಿವೆ.`,
        mr: `${n(arch.peakHouseNum)}व्या भावाचे (${arch.peakDomainLabel}) सर्वोच्च बळ व योगी '${yogiPlanetName}' ची कृपा तुमच्या पुढील प्रवासाला तेज देत आहेत.`,
        hi: `${n(arch.peakHouseNum)}वें भाव (${arch.peakDomainLabel}) का सर्वोच्च बल और योगी '${yogiPlanetName}' की कृपा आपके भविष्य के पथ को आलोकित कर रहे हैं।`,
        te: `${n(arch.peakHouseNum)}వ స్థాన (${arch.peakDomainLabel}) బలం మరియు యోగి '${yogiPlanetName}' అనుగ్రహం మీ రాబోయే కాలాన్ని ప్రకాశింపజేస్తున్నాయి.`,
        ta: `${n(arch.peakHouseNum)}-ம் இடத்தின் (${arch.peakDomainLabel}) உச்ச பலமும் யோகி '${yogiPlanetName}' அருளும் உங்கள் எதிர்காலப் பாதையை ஒளிரச் செய்கின்றன.`,
        en: `Your strongest sector (House ${arch.peakHouseNum}: ${arch.peakDomainLabel}) and Yogi ${yogiPlanetName} crown this closing verdict from Gokarna.`
      },
      3: {
        kn: `೨೫ ಮೆಟ್ಟಿಲುಗಳನ್ನು ಏರಿ ಬಂದ ನಂತರ ತಲೆಯ ಮೇಲಿನ ಆಕಾಶ ವಿಶಾಲವಾಗಿ ಕಾಣುವಂತೆ, ನಿಮ್ಮ ${nakshatraName} ಮತ್ತು ${heroPlanetName} ಬಲದ ಅಂತಿಮ ಚಿತ್ರಣ ಈಗ ಪೂರ್ಣ ಸ್ಪಷ್ಟವಾಗಿದೆ.`,
        mr: `पंचवीस पायऱ्या चढून आल्यानंतर वरचे मोकळे आकाश दिसावे, तसे तुमच्या ${nakshatraName} व ${heroPlanetName} बळाचे अंतिम चित्र आता पूर्ण स्पष्ट झाले आहे.`,
        hi: `पच्चीस सीढ़ियां चढ़कर शिखर से देखने पर जैसे सारा परिदृश्य साफ़ दिखता है, वैसे ही आपके ${nakshatraName} व ${heroPlanetName} जीवन-पथ की पूरी तस्वीर अब उज्ज्वल है।`,
        te: `ఇరవై ఐదు మెట్లు ఎక్కిన తర్వాత విశాల ఆకాశం కనిపించినట్లుగా, మీ ${nakshatraName} మరియు ${heroPlanetName} జీవన గమ్యం ఇప్పుడు పూర్తి స్పష్టంగా కనిపిస్తోంది.`,
        ta: `இருபத்தைந்து படிகள் ஏறிய பிறகு பரந்த வானம் தெரிவது போல், உங்கள் ${nakshatraName} மற்றும் ${heroPlanetName} வாழ்வின் முழுச் சித்திரம் இப்போது தெளிவாகிவிட்டது.`,
        en: `Climbing twenty-five steps opens the entire coastal horizon—anchored by ${nakshatraName} and ${heroPlanetName}, carry quiet trust forward.`
      }
    }
  };

  const chHooks = hooksByChapter[chNum] || hooksByChapter[1];
  // Rotate subtly by themeKey index as well when edition is 0 so two people don't share Ch hooks
  const themeSalt = themeKey === "cinema" ? 0 : themeKey === "nakshatra" ? 1 : themeKey === "yoga_karana" ? 2 : themeKey === "near_far" ? 3 : 1;
  const pickIdx = (chNum === 1 ? ed : ((ed + (chNum > 2 ? 0 : 0)) % 4)) as 0 | 1 | 2 | 3;
  // Keep edition deterministic-yet-shifted cleanly by edition!
  void themeSalt;
  return pick6(chHooks[pickIdx], lang);
}

// ============================================================================
// DISTINCT CHAPTER EYEBROWS, PROMPT LABELS & EDITION-VARIED QUESTIONS
// ============================================================================

export function buildChapterHeaderMeta(
  chNum: number,
  themeKey: NarrativeThemeKey,
  lang: SixLang,
  edition: 0 | 1 | 2 | 3
): { promptEyebrow: string; promptLabel: string } {
  const eyebrowByTheme: Record<NarrativeThemeKey, Record<SixLang, string>> = {
    cinema: {
      kn: "ಜೀವಂತ ದೃಶ್ಯ & ಗ್ರಹ ನಾಯಕ ದೃಷ್ಟಿ",
      mr: "सजीव प्रसंग व ग्रह नायक दृष्टी",
      hi: "सजीव दृश्य एवं ग्रह नायक दृष्टि",
      te: "జీవన దృశ్యం & గ్రహ నాయక దృష్టి",
      ta: "நேரடி காட்சி & கிரக நாயக பார்வை",
      en: "Living Scene & Planetary Spotlight"
    },
    nakshatra: {
      kn: "ಜನ್ಮ ನಕ್ಷತ್ರ ನಾಡಿ & ಆಂತರಿಕ ವಿಚಾರ",
      mr: "जन्म नक्षत्र स्पंदन व आंतरिक विचार",
      hi: "जन्म नक्षत्र स्पंदन एवं अंतर्विचार",
      te: "జన్మ నక్షత్ర స్పందన & అంతర్గత పరిశీలన",
      ta: "ஜென்ம நட்சத்திர நாடி & உள் சிந்தனை",
      en: "Nakshatra Pulse & Inner Pattern"
    },
    yoga_karana: {
      kn: "ಯೋಗ–ಕರಣ ಸಂಕೇತ & ಕಾರ್ಯ ಸೂತ್ರ",
      mr: "योग–करण संकेत व व्यवहार सूत्र",
      hi: "योग–करण संकेत एवं व्यवहार सूत्र",
      te: "యోగ–కరణ సంకేతం & ఆచరణ సూత్రం",
      ta: "யோக–கரண சமிக்ஞை & செயல் நெறி",
      en: "Yoga–Karana Signal & Practical Pivot"
    },
    near_far: {
      kn: "ಹತ್ತಿರದ ಅವಕಾಶ v/s ದೂರ ಸರಿಯುವ ತಡೆ",
      mr: "जवळची संधी वि. मागे सरणारा अडथळा",
      hi: "निकट अवसर बनाम घटता अवरोध",
      te: "దగ్గరయ్యే అవకాశం & తొలగే అడ్డంకి",
      ta: "அருகிலுள்ள வாய்ப்பு & விலகும் தடை",
      en: "Near Horizon vs Fading Friction"
    },
    parable: {
      kn: "ಲೋಕದೃಷ್ಟಾಂತ & ಜೀವನ ವಿವೇಕ",
      mr: "जीवन दृष्टांत व व्यावहारिक विवेक",
      hi: "जीवन दृष्टांत एवं व्यावहारिक विवेक",
      te: "జీవన దృష్టాంతం & అనుభవ వివేకం",
      ta: "வாழ்வியல் உவமை & நடைமுறை ஞானம்",
      en: "Everyday Parable & Applied Wisdom"
    }
  };

  // Preserve "ಪ್ರಶ್ನೆ:" / "Question:" on Ch 1 and Ch 3 (tested explicitly in Test 15),
  // and vary labels cleanly across the rest so all 25 chapters don't start with "Question:"!
  const labelPool: Array<Record<SixLang, string>> = [
    { kn: "ಪ್ರಶ್ನೆ:", mr: "प्रश्न:", hi: "प्रश्न:", te: "ప్రశ్న:", ta: "கேள்வி:", en: "Question:" },
    { kn: "ಮೂಲ ವಿಚಾರ:", mr: "मुख्य गाभा:", hi: "मुख्य विचार:", te: "ప్రధానాంశం:", ta: "மையக் கரு:", en: "Core Focus:" },
    { kn: "ಜಾತಕ ಸುಳಿವು:", mr: "कुंडली संकेत:", hi: "कुंडली संकेत:", te: "కుండలి సంకేతం:", ta: "ஜாதக குறிப்பு:", en: "Chart Clue:" },
    { kn: "ಜೀವನ ಕನ್ನಡಿ:", mr: "जीवन आरसा:", hi: "जीवन दर्पण:", te: "జీవన అద్దం:", ta: "வாழ்வியல் பார்வை:", en: "Life Lens:" },
    { kn: "ತಿರುವಿನ ಕೇಂದ್ರ:", mr: "वळणाचा केंद्रबिंदू:", hi: "निर्णायक बिंदु:", te: "మలుపు కేంద్రం:", ta: "திருப்புமுனை:", en: "Turning Point:" }
  ];

  const labelIdx = chNum === 1 || chNum === 3 ? 0 : (chNum + edition) % labelPool.length;

  return {
    promptEyebrow: pick6(eyebrowByTheme[themeKey], lang),
    promptLabel: pick6(labelPool[labelIdx], lang)
  };
}

export function buildDynamicChapterQuestion(
  chNum: number,
  ctx: StoryEngineInput,
  arch: ChartArchetypeSnapshot,
  fallbackQuestion: string
): string {
  const lang = ctx.targetLang;
  const n = (v: number | string) => fmtDigits(v, lang);
  const ed = arch.edition;
  const name = ctx.devoteeName;
  const {
    nowYear,
    yogiPlanetName,
    extendedPrecision,
    house10Info,
    house11Info,
    bhuktiEndDate,
    currentMahadasha,
    currentBhuktiLord
  } = ctx;
  const savByHouse = extendedPrecision.savByHouse;

  // On Edition 0, allow specific age/chart tuned base questions, while on Editions 1..3
  // shift opening structure & highlight distinct chart variables (keeping Test 15's "ಪ್ರಶ್ನೆ:" on Ch 1 & Ch 3!).
  if (ed === 0 && ![3, 8, 9, 10, 19, 20, 21, 22].includes(chNum)) {
    return fallbackQuestion;
  }

  // Infant/child guard on Ch 12 & Ch 14 (Test 3 expects "ಶಿಶು" in Ch 12 and "ಪೋಷಕರ" in Ch 14)
  if ((ctx.ageCategory === "infant" || ctx.ageCategory === "early_child" || ctx.ageCategory === "child") && (chNum === 12 || chNum === 14)) {
    return fallbackQuestion;
  }

  const customMap: Partial<Record<number, Record<0 | 1 | 2 | 3, Record<SixLang, string>>>> = {
    1: {
      0: {
        kn: `ಪ್ರಶ್ನೆ: ${name}, ನೀವು ಹೊರಗೆ ನಗುತ್ತಿದ್ದರೂ ಒಳಗೆ ಕುದಿಯುತ್ತಿರುವ ಆ ಒಂದು ಗುಪ್ತ ಪ್ರಶ್ನೆ ಯಾವುದು?`,
        mr: `प्रश्न: ${name}, बाहेरून शांत राहूनही मनाच्या कोपऱ्यात अस्वस्थ करणारी कोणती गोष्ट आहे?`,
        hi: `प्रश्न: ${name}, बाहर से सहज दिखने के बाद भी भीतर मन में कौन सा अनकहा प्रश्न घूम रहा है?`,
        te: `ప్రశ్న: ${name}, బయటకు ప్రశాంతంగా కనిపిస్తున్నా లోపల మిమ్మల్ని ఆలోచింపజేస్తున్న ఆ విషయం ఏమిటి?`,
        ta: `கேள்வி: ${name}, வெளியே சிரித்தாலும் உள்ளுக்குள் ஓடிக்கொண்டிருக்கும் அந்த ரகசியக் கேள்வி என்ன?`,
        en: `Question: ${name}, what is the real tension running quietly behind your calm face today?`
      },
      1: {
        kn: `ಪ್ರಶ್ನೆ: ${ctx.nakshatraName} ನಕ್ಷತ್ರದಲ್ಲಿ ಹುಟ್ಟಿದ ${name}, ಈಗ '${ctx.livePrashnaHora}' ಹೋರೆಯ ಈ ಕ್ಷಣದಲ್ಲಿ ನಿಮ್ಮ ಮನಸ್ಸನ್ನು ಎಳೆಯುತ್ತಿರುವ ಮುಖ್ಯ ಸಂಗತಿ ಏನು?`,
        mr: `प्रश्न: ${ctx.nakshatraName} नक्षत्रातील ${name}, '${ctx.livePrashnaHora}' होऱ्याच्या या क्षणी तुमच्या मनात कोणता महत्त्वाचा विचार सुरू आहे?`,
        hi: `प्रश्न: ${ctx.nakshatraName} नक्षत्र के ${name}, इस '${ctx.livePrashnaHora}' होरा के क्षण में आपके चित्त को सबसे अधिक क्या खींच रहा है?`,
        te: `ప్రశ్న: ${ctx.nakshatraName} నక్షత్రానికి చెందిన ${name}, '${ctx.livePrashnaHora}' హోరలో ఇప్పుడు మీ మనసులో మెదులుతున్న ముఖ్య అంశం ఏది?`,
        ta: `கேள்வி: ${ctx.nakshatraName} நட்சத்திர ${name}, '${ctx.livePrashnaHora}' ஹோரையில் இப்போது உங்கள் கவனத்தை ஈர்க்கும் முக்கிய விஷயம் எது?`,
        en: `Question: Born in ${ctx.nakshatraName}, ${name}, why did one unresolved thread surface right under ${ctx.livePrashnaHora} Hora?`
      },
      2: {
        kn: `ಪ್ರಶ್ನೆ: ${ctx.lagnaRashiName} ಲಗ್ನದ ${name}, ಕಳೆದ ಕೆಲವು ದಿನಗಳಿಂದ ಮನಸ್ಸಿನ ಒಂದು ಮೂಲೆಯಲ್ಲಿ ನಿಂತಿರುವ ಆ ನಿರ್ಧಾರಕ್ಕೆ ದಾರಿ ಎಲ್ಲಿದೆ?`,
        mr: `प्रश्न: ${ctx.lagnaRashiName} लग्नाचे ${name}, गेल्या काही दिवसांपासून मनात रेंगाळलेल्या त्या निर्णयाचा खरा मार्ग कोणता?`,
        hi: `प्रश्न: ${ctx.lagnaRashiName} लग्न के ${name}, पिछले कुछ दिनों से मन में अटके उस निर्णय का वास्तविक उत्तर क्या है?`,
        te: `ప్రశ్న: ${ctx.lagnaRashiName} లగ్నానికి చెందిన ${name}, కొన్ని రోజులుగా మనసులో నిలిచిన ఆ నిర్ణయానికి స్పష్టమైన దారి ఏది?`,
        ta: `கேள்வி: ${ctx.lagnaRashiName} லக்னத்தைச் சேர்ந்த ${name}, சில நாட்களாக மனதில் நிற்கும் அந்த முடிவுக்குச் சரியான வழி எது?`,
        en: `Question: Looking through your ${ctx.lagnaRashiName} chart, ${name}, what clears the quiet bottleneck hovering over this week?`
      },
      3: {
        kn: `ಪ್ರಶ್ನೆ: ${name} ರವರ ${ctx.heroPlanetName} (${ctx.heroPlanetRashi}) ಪ್ರಭಾವವು ಇಂದಿನ ಗೊಂದಲದ ಹಿಂದೆ ಯಾವ ಶುಭ ಬದಲಾವಣೆಯನ್ನು ಸೂಚಿಸುತ್ತಿದೆ?`,
        mr: `प्रश्न: ${name} यांच्या कुंडलीतील ${ctx.heroPlanetName} (${ctx.heroPlanetRashi}) आजच्या गोंधळामागे कोणता शुभ बदल दाखवत आहे?`,
        hi: `प्रश्न: ${name} की पत्रिका के ${ctx.heroPlanetName} (${ctx.heroPlanetRashi}) आज की उलझन के भीतर कौन सा शुभ संकेत छिपाए हैं?`,
        te: `ప్రశ్న: ${name} జాతకంలోని ${ctx.heroPlanetName} (${ctx.heroPlanetRashi}) నేటి ఆలోచన వెనుక ఏ శుభ మార్పును సూచిస్తోంది?`,
        ta: `கேள்வி: ${name} ஜாதகத்தின் ${ctx.heroPlanetName} (${ctx.heroPlanetRashi}) இன்றைய குழப்பத்திற்குப் பின்னால் எந்த நல்ல மாற்றத்தைக் காட்டுகிறது?`,
        en: `Question: What quiet redirection is ${ctx.heroPlanetName} in ${ctx.heroPlanetRashi} signaling for you today, ${name}?`
      }
    },
    3: {
      0: {
        kn: `ಪ್ರಶ್ನೆ: ${name}, ${ctx.moonRashiName} ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಮನೆಯ ಪರೀಕ್ಷೆಯಾಗಿ ಕಳೆದ ೨೪ ತಿಂಗಳಲ್ಲಿ ನಿಮ್ಮ ತಾಳ್ಮೆಯನ್ನು ಅಳೆದ ಆ ಎರಡು ಘಟನೆಗಳು ಯಾವುವು?`,
        mr: `प्रश्न: ${name}, ${ctx.moonRashiName} राशीपासून ${n(ctx.shaniHouseFromMoon)}व्या स्थानाचा परिणाम म्हणून गेल्या २४ महिन्यांत कोणत्या दोन प्रसंगांनी तुमचा संयम तपासला?`,
        hi: `प्रश्न: ${name}, ${ctx.moonRashiName} राशि से ${n(ctx.shaniHouseFromMoon)}वें भाव के प्रभाव में बीते २४ महीनों में वे कौन से दो मोड़ थे जिन्होंने आपके धैर्य को तौला?`,
        te: `ప్రశ్న: ${name}, ${ctx.moonRashiName} నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థాన ఫలితంగా గత 24 నెలల్లో మీ సహనాన్ని పరీక్షించిన ఆ రెండు సంఘటనలు ఏవి?`,
        ta: `கேள்வி: ${name}, ${ctx.moonRashiName} ராசியிலிருந்து ${n(ctx.shaniHouseFromMoon)}-ம் இட சோதனையாகக் கடந்த 24 மாதங்களில் உங்கள் பொறுமையை அளந்த இரு நிகழ்வுகள் எவை?`,
        en: `Question: Across Saturn's passage in House ${ctx.shaniHouseFromMoon} from your ${ctx.moonRashiName} Moon, ${name}, which two tests over 24 months proved your mettle?`
      },
      1: {
        kn: `ಪ್ರಶ್ನೆ: ಕಳೆದ ಎರಡು ವರ್ಷಗಳಲ್ಲಿ ${ctx.currentMahadasha} ದಶೆಯೊಳಗೆ ${name} ಯಾರನ್ನು ನಂಬಿ ಕಲಿತ ಪಾಠವು ಈಗ ರಕ್ಷಾ ಕವಚವಾಗಿ ಮಾರ್ಪಟ್ಟಿದೆ?`,
        mr: `प्रश्न: गेल्या दोन वर्षांत ${ctx.currentMahadasha} दशेत ${name} यांनी अनुभवातून शिकलेला कोणता मोठा धडा आता तुमचे कवच बनला आहे?`,
        hi: `प्रश्न: पिछले दो वर्षों की ${ctx.currentMahadasha} दशा में ${name} ने भरोसे और धैर्य का कौन सा कठिन पाठ अब अपने सुरक्षा कवच में बदला है?`,
        te: `ప్రశ్న: గత రెండేళ్ల ${ctx.currentMahadasha} దశలో ${name} నేర్చుకున్న ఏ ముఖ్య పాఠం ఇప్పుడు రక్షణ కవచంగా మారింది?`,
        ta: `கேள்வி: கடந்த இரண்டு ஆண்டு ${ctx.currentMahadasha} தசையில் ${name} கற்றுக்கொண்ட எந்த அனுபவம் இப்போது பாதுகாப்புக் கவசமாக மாறியுள்ளது?`,
        en: `Question: Looking at the last two years under ${ctx.currentMahadasha}, ${name}, how did hard lessons turn into sharp judgement?`
      },
      2: {
        kn: `ಪ್ರಶ್ನೆ: ${ctx.shaniTransitRashi} (${n(ctx.shaniTransitSav)} ಬಿಂದು) ಸಾಗಿದ ಕಳೆದ ೨೪ ತಿಂಗಳ ಒತ್ತಡವು ${name} ಜೀವನದಿಂದ ಯಾವ ತಪ್ಪು ಭಾರವನ್ನು ಹೊರದೂಡಿತು?`,
        mr: `प्रश्न: ${ctx.shaniTransitRashi} (${n(ctx.shaniTransitSav)} गुण) मधील मागील २४ महिन्यांच्या प्रवासाने ${name} यांच्या आयुष्यातून कोणते नको असलेले ओझे दूर केले?`,
        hi: `प्रश्न: ${ctx.shaniTransitRashi} (${n(ctx.shaniTransitSav)} बिंदू) के बीते २४ महीनों ने ${name} के जीवन से कौन सा अनावश्यक बोझ हटाया?`,
        te: `ప్రశ్న: ${ctx.shaniTransitRashi} (${n(ctx.shaniTransitSav)} బిందువులు) సంచారం గత 24 నెలల్లో ${name} జీవితం నుండి ఏ అనవసర భారాన్ని తొలగించింది?`,
        ta: `கேள்வி: ${ctx.shaniTransitRashi} (${n(ctx.shaniTransitSav)} பரல்கள்) கடந்த 24 மாதங்களில் ${name} வாழ்விலிருந்து எந்தத் தேவையற்ற சுமையை அகற்றியது?`,
        en: `Question: With ${ctx.shaniTransitSav} bindus in ${ctx.shaniTransitRashi}, what false pressure did the last 24 months clear out for you, ${name}?`
      },
      3: {
        kn: `ಪ್ರಶ್ನೆ: ${name}, ಕಳೆದ ೨ ವರ್ಷಗಳಲ್ಲಿ 'ಹೀಗೇಕೆ ತಡವಾಯಿತು?' ಎಂದು ಅನಿಸಿದ ಘಟನೆಯೇ ಇಂದು ನಿಮ್ಮನ್ನು ದೊಡ್ಡ ನಷ್ಟದಿಂದ ಹೇಗೆ ಕಾಪಾಡಿತು?`,
        mr: `प्रश्न: ${name}, गेल्या २ वर्षांत 'हे काम का लांबले?' असे वाटलेला कोणता प्रसंग आज तुमचे मोठे नुकसान वाचवणारा ठरला?`,
        hi: `प्रश्न: ${name}, पिछले २ वर्षों में जिस देरी पर मन दुखी हुआ था, उसी ने आज आपको किस बड़े नुकसान से बचाया?`,
        te: `ప్రశ్న: ${name}, గత రెండేళ్ళలో ఆలస్యమైందని బాధపడ్డ ఏ విషయం ఈ రోజు మిమ్మల్ని పెద్ద నష్టం నుండి కాపాడింది?`,
        ta: `கேள்வி: ${name}, கடந்த 2 ஆண்டுகளில் 'ஏன் தாமதமானது?' என வருந்திய நிகழ்வு இன்று உங்களைப் பெரிய இழப்பிலிருந்து எப்படிக் காத்தது?`,
        en: `Question: How did the steepest delay of your past 24 months protect you from a far larger mistake, ${name}?`
      }
    },
    8: {
      0: {
        kn: `ಚಂದ್ರನಿಂದ ${n(ctx.shaniHouseFromMoon)}ನೇ ಸ್ಥಾನದಲ್ಲಿರುವ ${ctx.shaniTransitRashi} ಶನಿಯು ${name} ರವರ ಬದುಕಿನಲ್ಲಿ ಯಾವ ಗಟ್ಟಿ ಕಟ್ಟಡವನ್ನು ಕಟ್ಟುತ್ತಿದೆ?`,
        mr: `चंद्रापासून ${n(ctx.shaniHouseFromMoon)}व्या भावातील ${ctx.shaniTransitRashi} शनी ${name} यांच्या आयुष्यात कोणती पक्की पायाभरणी करत आहे?`,
        hi: `चंद्र से ${n(ctx.shaniHouseFromMoon)}वें स्थान का ${ctx.shaniTransitRashi} शनि ${name} के जीवन में कौन सी अटल नींव तैयार कर रहा है?`,
        te: `చంద్రుని నుండి ${n(ctx.shaniHouseFromMoon)}వ స్థానంలో ఉన్న ${ctx.shaniTransitRashi} శని ${name} జీవితంలో ఎలాంటి గట్టి పునాది వేస్తోంది?`,
        ta: `சந்திரனுக்கு ${n(ctx.shaniHouseFromMoon)}-ம் இடத்தில் உள்ள ${ctx.shaniTransitRashi} சனி ${name} வாழ்வில் எந்த உறுதியான அடித்தளத்தைக் கட்டுகிறது?`,
        en: `With Saturn in House ${ctx.shaniHouseFromMoon} (${ctx.shaniTransitRashi}) from Moon, what unshakeable bedrock is forming for ${name}?`
      },
      1: {
        kn: `${n(ctx.shaniTransitSav)} ಅಷ್ಟಕವರ್ಗ ಬಿಂದುಗಳ ಶನಿ ಸಂಚಾರವು ${name} ರವರ ಕರ್ಮ (೧೦ನೇ ಮನೆ) ಹಾಗೂ ಲಾಭ (೧೧ನೇ ಮನೆ) ಸ್ಥಾನಗಳಿಂದ ಏನನ್ನು ಶುದ್ಧೀಕರಿಸುತ್ತಿದೆ?`,
        mr: `${n(ctx.shaniTransitSav)} बिंदूंचा शनी प्रवास ${name} यांच्या कर्म व लाभ स्थानांमधून कोणता कच्चेपणा दूर करत आहे?`,
        hi: `${n(ctx.shaniTransitSav)} बिंदुओं का शनि संचरण ${name} के कर्म एवं लाभ भावों से किस अस्थायी निर्भरता को हटा रहा है?`,
        te: `${n(ctx.shaniTransitSav)} బిందువుల శని సంచారం ${name} కర్మ, లాభ స్థానాల నుండి వేటిని శుభ్రం చేస్తోంది?`,
        ta: `${n(ctx.shaniTransitSav)} பரல்களுடன் சனி நகர்வு ${name} தொழில் மற்றும் லாப இடங்களில் எதை வலுப்படுத்துகிறது?`,
        en: `Scoring ${ctx.shaniTransitSav} bindus in ${ctx.shaniTransitRashi}, how is Saturn strengthening ${name}'s work and income foundations?`
      },
      2: {
        kn: `${ctx.moonRashiName} ರಾಶಿಯವರಿಗೆ ಈ ಶನಿ ಪರ್ವವು ಯಾವ ಅಸ್ಥಿರ ಅಭ್ಯಾಸವನ್ನು ದೂರ ಸರಿಸಿ ೧೦ ವರ್ಷಗಳ ಸ್ಥಿರತೆ ನೀಡುತ್ತಿದೆ?`,
        mr: `${ctx.moonRashiName} राशीसाठी हा शनी टप्पा कोणत्या अस्थिर सवयी दूर करून १० वर्षांचे स्थैर्य देत आहे?`,
        hi: `${ctx.moonRashiName} राशि के लिए यह शनि चरण किन अस्थिर आदतों को हटाकर १० वर्षों का स्थायित्व दे रहा है?`,
        te: `${ctx.moonRashiName} రాశికి ఈ శని దశ ఏ అస్థిర అలవాట్లను తొలగించి 10 ఏళ్ల స్థిరత్వాన్ని ఇస్తోంది?`,
        ta: `${ctx.moonRashiName} ராசிக்கு இந்தச் சனி காலம் எந்த நிலையற்ற பழக்கங்களை நீக்கி 10 ஆண்டு உறுதி தருகிறது?`,
        en: `What flimsy shortcut is ending inside ${ctx.moonRashiName} Moon's House ${ctx.shaniHouseFromMoon} cycle so decade-long trust takes root?`
      },
      3: {
        kn: `ನಿಧಾನವಾದರೂ ಶಾಶ್ವತ ಫಲ ಕೊಡುವ ಶನಿಯ ನಿಯಮವು ${name} ಕೈಯಲ್ಲಿ ಯಾವ ದೀರ್ಘಕಾಲಿಕ ಯಶಸ್ಸನ್ನು ಕಟ್ಟುತ್ತಿದೆ?`,
        mr: `हळू पण चिरकाळ टिकणारे फळ देणारा शनी ${name} यांच्या हातून कोणते दीर्घकालीन यश घडवत आहे?`,
        hi: `धीमी किंतु स्थायी सिद्धि देने वाला शनि ग्रह ${name} के हाथों कौन सा चिरस्थायी निर्माण करा रहा है?`,
        te: `నెమ్మదిగా అయినా శాశ్వత ఫలితాన్నిచ్చే శని ${name} జీవితంలో ఎలాంటి గట్టి విజయాన్ని నిర్మిస్తోంది?`,
        ta: `மெதுவாக இருந்தாலும் நிரந்தர பலன் தரும் சனி ${name} கரங்களால் எந்த நிலையான வெற்றியை உருவாக்குகிறது?`,
        en: `Why does slow discipline right now build a fortress for ${name} that hurried shortcuts could never sustain?`
      }
    },
    9: {
      0: {
        kn: `${ctx.guruTransitRashi} ಗುರುವು ಚಂದ್ರನಿಂದ ${n(ctx.guruHouseFromMoon)}ನೇ ಸ್ಥಾನದಲ್ಲಿ (${n(ctx.guruTransitSav)} ಬಿಂದು) ಹರಿಯುತ್ತಾ ${name} ಬದುಕಿನ ಯಾವ ಬಾಗಿಲನ್ನು ತೆರೆಯುತ್ತಿದೆ?`,
        mr: `${ctx.guruTransitRashi} मधील गुरू चंद्रापासून ${n(ctx.guruHouseFromMoon)}व्या स्थानी (${n(ctx.guruTransitSav)} गुण) राहून ${name} यांचे कोणते सुवर्ण दार उघडत आहे?`,
        hi: `${ctx.guruTransitRashi} के गुरु चंद्र से ${n(ctx.guruHouseFromMoon)}वें भाव (${n(ctx.guruTransitSav)} बिंदू) से ${name} के जीवन का कौन सा द्वार खोल रहे हैं?`,
        te: `${ctx.guruTransitRashi} గురువు చంద్రుని నుండి ${n(ctx.guruHouseFromMoon)}వ స్థానంలో (${n(ctx.guruTransitSav)} బిందువులు) ఉండి ${name} కోసం ఏ శుభ ద్వారాన్ని తెరుస్తున్నారు?`,
        ta: `${ctx.guruTransitRashi} குரு ராசிக்கு ${n(ctx.guruHouseFromMoon)}-ம் இடத்தில் (${n(ctx.guruTransitSav)} பரல்கள்) இருந்து ${name} வாழ்வின் எந்தக் கதவைத் திறக்கிறார்?`,
        en: `Transiting House ${ctx.guruHouseFromMoon} (${ctx.guruTransitRashi}, ${ctx.guruTransitSav} bindus) from Moon, where is Jupiter opening relief for ${name}?`
      },
      1: {
        kn: `ಭಾಗ್ಯಾಧಿಪತಿ ${ctx.extendedPrecision.house9Info.lordName} ಹಾಗೂ ${ctx.guruTransitRashi} ಗುರುವಿನ ಮೈತ್ರಿಯು ${name} ರವರ ಯಾವ ಆಶಯಕ್ಕೆ ಬೆಳಕು ತರುತ್ತಿದೆ?`,
        mr: `भाग्येश ${ctx.extendedPrecision.house9Info.lordName} व ${ctx.guruTransitRashi} गुरूची साथ ${name} यांच्या कोणत्या आकांक्षेला बळ देत आहे?`,
        hi: `भाग्येश ${ctx.extendedPrecision.house9Info.lordName} एवं ${ctx.guruTransitRashi} गुरु का संयोग ${name} के किस संकल्प को प्रकाश दे रहा है?`,
        te: `భాగ్యాధిపతి ${ctx.extendedPrecision.house9Info.lordName} మరియు ${ctx.guruTransitRashi} గురుని సహకారం ${name} ఏ ఆశయానికి బలాన్నిస్తోంది?`,
        ta: `பாக்கியாதிபதி ${ctx.extendedPrecision.house9Info.lordName} மற்றும் ${ctx.guruTransitRashi} குருவின் இணைவு ${name} எந்த எண்ணத்திற்கு ஒளி தருகிறது?`,
        en: `How does Jupiter in ${ctx.guruTransitRashi} amplify 9th fortune lord ${ctx.extendedPrecision.house9Info.lordName} for ${name}?`
      },
      2: {
        kn: `${n(savByHouse[5])} ಬಿಂದುಗಳ ೫ನೇ ಬುದ್ಧಿ ಸ್ಥಾನಕ್ಕೆ ಗುರುವಿನ ಆಶೀರ್ವಾದ ಸೇರಿದಾಗ ಯಾವ ಹೊಸ ಕಲಿಕೆ ಅಥವಾ ಮಾರ್ಗದರ್ಶನ ಸಿಗುತ್ತದೆ?`,
        mr: `${n(savByHouse[5])} गुणांच्या पंचम भावाला गुरूची साथ मिळाल्यावर कोणते नवे ज्ञान व मार्गदर्शन लाभते?`,
        hi: `${n(savByHouse[5])} बिंदुओं वाले पंचम भाव को गुरु की दृष्टि मिलने से कौन सा नया ज्ञान और सहयोग प्राप्त होता है?`,
        te: `${n(savByHouse[5])} బిందువుల 5వ స్థానానికి గురు కృప తోడైతే ఎలాంటి కొత్త జ్ఞానం, సహాయం అందుతాయి?`,
        ta: `${n(savByHouse[5])} பரல்கள் கொண்ட 5-ம் இடத்திற்கு குரு அருள் சேரும்போது எந்தப் புதிய வழிகாட்டல் கிடைக்கும்?`,
        en: `Connecting Jupiter's ${ctx.guruTransitSav}-bindu orbit with House 5 (${savByHouse[5]} bindus), what unexpected mentor enters?`
      },
      3: {
        kn: `ಶನಿ ಕಟ್ಟಿದ ಗೋಡೆಯ ನಡುವೆ ${name} ಮನಸ್ಸಿಗೆ ತಾಜಾ ಗಾಳಿ ಹಾಗೂ ಆಶಾವಾದವನ್ನು ಗುರು ಹೇಗೆ ತರುತ್ತಿದೆ?`,
        mr: `शनीने लावलेल्या शिस्तीमध्ये ${name} यांच्या आयुष्यात गुरू ताजी आशा आणि मोकळीक कशी आणत आहे?`,
        hi: `शनि के अनुशासन के बीच बृहस्पति ${name} के लिए नई आशा और सही लोगों का संयोग कैसे बना रहे हैं?`,
        te: `శని క్రమశిక్షణ మధ్యలో గురువు ${name} జీవితంలోకి కొత్త ఆశను, సరైన వ్యక్తులను ఎలా తీసుకువస్తున్నాడు?`,
        ta: `சனியின் ஒழுங்குக்கு நடுவே குரு பகவான் ${name} வாழ்வில் புதிய நம்பிக்கையையும் நல்ல துணையையும் எவ்வாறு தருகிறார்?`,
        en: `Where Saturn asks for endurance, how does Jupiter inside ${ctx.guruTransitRashi} bring fresh air and trusted allies to ${name}?`
      }
    },
    19: {
      0: {
        kn: `${n(nowYear)}ನೇ ವರ್ಷದಲ್ಲಿ (${n(arch.yearScores[0])}%) ${name} ರವರ '${arch.peakDomainLabel}' ಬಲವನ್ನು ಸರಿಪಡಿಸುವ ಅಡಿಪಾಯದ ಹೆಜ್ಜೆ ಯಾವುದು?`,
        mr: `${n(nowYear)} या वर्षात (${n(arch.yearScores[0])}%) ${name} यांच्या '${arch.peakDomainLabel}' ताकदीला भक्कम आकार देणारी पहिली पायरी कोणती?`,
        hi: `वर्ष ${n(nowYear)} (${n(arch.yearScores[0])}%) में ${name} की '${arch.peakDomainLabel}' शक्ति को सुदृढ़ करने वाला पहला कदम क्या है?`,
        te: `${n(nowYear)}వ సంవత్సరంలో (${n(arch.yearScores[0])}%) ${name} యొక్క '${arch.peakDomainLabel}' బలాన్ని పెంచే మొదటి అడుగు ఏది?`,
        ta: `${n(nowYear)}-ம் ஆண்டில் (${n(arch.yearScores[0])}%) ${name} அவர்களின் '${arch.peakDomainLabel}' பலத்தை உறுதிப்படுத்தும் முதல் படி எது?`,
        en: `Starting ${nowYear} at ${arch.yearScores[0]}% strength, what steady anchor sets up ${name}'s ${arch.peakDomainLabel}?`
      },
      1: {
        kn: `ಪ್ರಸ್ತುತ ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ಹಂತದಲ್ಲಿ ${n(nowYear)}ರ ಪ್ರಥಮಾರ್ಧವು ${name} ದಿನಚರಿಯ ಯಾವ ಹೊರೆಯನ್ನು ಇಳಿಸುತ್ತದೆ?`,
        mr: `सध्याच्या ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} दशेत ${n(nowYear)} हे वर्ष ${name} यांच्या दिनचर्येतील कोणते ओझे उतरवते?`,
        hi: `वर्तमान ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} दशा में ${n(nowYear)} का वर्ष ${name} की दिनचर्या से कौन सा भार कम करता है?`,
        te: `ప్రస్తుత ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} దశలో ${n(nowYear)}వ ఏడాది ${name} రోజువారీ జీవితంలోని ఏ భారాన్ని తగ్గిస్తుంది?`,
        ta: `நடப்பு ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} தசையில் ${n(nowYear)}-ம் ஆண்டு ${name} அன்றாடச் சுமைகளில் எதைக் குறைக்கிறது?`,
        en: `As ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} carries into ${nowYear}, which draining loop ends first for ${name}?`
      },
      2: {
        kn: `${n(arch.weakestHouseNum)}ನೇ ಭಾವದ (${arch.weakestDomainLabel}) ಮೇಲಿನ ಒತ್ತಡವನ್ನು ತಗ್ಗಿಸಿ ${n(nowYear)}ರಲ್ಲಿ ನಿಶ್ಚಿಂತತೆ ಪಡೆಯುವುದು ಹೇಗೆ?`,
        mr: `${n(arch.weakestHouseNum)}व्या स्थानाचा (${arch.weakestDomainLabel}) ताण कमी करून ${n(nowYear)} मध्ये स्थैर्य कसे मिळवायचे?`,
        hi: `${n(arch.weakestHouseNum)}वें भाव (${arch.weakestDomainLabel}) का दबाव घटाकर ${n(nowYear)} में स्पष्ट नियंत्रण कैसे पाएं?`,
        te: `${n(arch.weakestHouseNum)}వ స్థాన (${arch.weakestDomainLabel}) ఒత్తిడిని తగ్గించి ${n(nowYear)}లో స్థిరత్వాన్ని ఎలా సాధించాలి?`,
        ta: `${n(arch.weakestHouseNum)}-ம் இட (${arch.weakestDomainLabel}) அழுத்தத்தைக் குறைத்து ${n(nowYear)}-ல் உறுதியை எவ்வாறு பெறுவது?`,
        en: `Protecting ${arch.weakestDomainLabel} (House ${arch.weakestHouseNum}) turns ${nowYear} into a calm foundation year—how?`
      },
      3: {
        kn: `${n(nowYear)}ರಲ್ಲಿ ಎಷ್ಟು ಹೊಸ ಕೆಲಸ ಸೇರಿಸಬೇಕು ಎನ್ನುವುದಕ್ಕಿಂತ, ಯಾವ ಹಳೆಯ ಅಭ್ಯಾಸವನ್ನು ಕೈಬಿಟ್ಟರೆ ${name} ಗೆ ಶಾಂತಿ ಸಿಗುತ್ತದೆ?`,
        mr: `${n(nowYear)} मध्ये किती नवी कामे घ्यायची यापेक्षा कोणती जुनी कटकट सोडल्यास ${name} यांना शांतता मिळेल?`,
        hi: `${n(nowYear)} में नया जोड़ने से अधिक किन पुराने बोझों को उतारने से ${name} को वास्तविक शांति मिलेगी?`,
        te: `${n(nowYear)}లో ఎంత కొత్తగా మొదలుపెట్టాలనే దానికంటే ఏ పాత చిక్కులను వదిలితే ${name} కి ప్రశాంతత వస్తుంది?`,
        ta: `${n(nowYear)}-ல் புதிதாகச் சேர்ப்பதை விட எந்தப் பழைய சுமைகளை விலக்கினால் ${name} மன அமைதி பெறுவார்?`,
        en: `Why does ${nowYear} reward dropping wrong obligations before taking on fresh noise for ${name}?`
      }
    },
    20: {
      0: {
        kn: `${n(nowYear + 1)}ರಲ್ಲಿ (${n(arch.yearScores[1])}%) ${name} ರವರ '${arch.peakDomainLabel}' ಮತ್ತು ಯೋಗಿ ${yogiPlanetName} ಬಲವು ಯಾವ ದೊಡ್ಡ ವೇದಿಕೆಯನ್ನು ತೆರೆಯುತ್ತದೆ?`,
        mr: `${n(nowYear + 1)} मध्ये (${n(arch.yearScores[1])}%) ${name} यांची '${arch.peakDomainLabel}' ताकद व योगी ${yogiPlanetName} कोणते मोठे व्यासपीठ उघडतात?`,
        hi: `वर्ष ${n(nowYear + 1)} (${n(arch.yearScores[1])}%) में ${name} की '${arch.peakDomainLabel}' शक्ति व योगी ${yogiPlanetName} कौन सा बड़ा मंच खोलते हैं?`,
        te: `${n(nowYear + 1)}లో (${n(arch.yearScores[1])}%) ${name} యొక్క '${arch.peakDomainLabel}' బలం మరియు యోగి ${yogiPlanetName} ఏ ఉన్నత వేదికను ఇస్తున్నాయి?`,
        ta: `${n(nowYear + 1)}-ல் (${n(arch.yearScores[1])}%) ${name} அவர்களின் '${arch.peakDomainLabel}' பலமும் யோகி ${yogiPlanetName}-ம் எந்தப் பெரிய மேடையைத் திறக்கின்றன?`,
        en: `Surging to ${arch.yearScores[1]}% in ${nowYear + 1}, where do Yogi ${yogiPlanetName} and ${arch.peakDomainLabel} elevate ${name}?`
      },
      1: {
        kn: `${n(ctx.bhuktiEndDate)}ರ ನಂತರದ ಹೊಸ ಭುಕ್ತಿ ತಿರುವಿನಲ್ಲಿ ${name} ಪ್ರತಿಭೆಯು ${n(nowYear + 1)}ರಲ್ಲಿ ಹೇಗೆ ವಿಸ್ತರಿಸುತ್ತದೆ?`,
        mr: `${n(ctx.bhuktiEndDate)} नंतरच्या नव्या टप्प्यात ${name} यांचे कौशल्य ${n(nowYear + 1)} मध्ये कसे झेप घेणार आहे?`,
        hi: `${n(ctx.bhuktiEndDate)} के बाद आने वाले नए चरण में ${name} की योग्यता ${n(nowYear + 1)} में किस प्रकार विस्तार पाती है?`,
        te: `${n(ctx.bhuktiEndDate)} తర్వాత మారే దశలో ${name} ప్రతిభ ${n(nowYear + 1)}లో ఎలా వేగంగా విస్తరిస్తుంది?`,
        ta: `${n(ctx.bhuktiEndDate)}-க்குப் பிந்தைய மாற்றத்தில் ${name} திறமை ${n(nowYear + 1)}-ல் எவ்வாறு விரிவடைகிறது?`,
        en: `Following the ${ctx.bhuktiEndDate} transition, how does ${name}'s quiet track record multiply across ${nowYear + 1}?`
      },
      2: {
        kn: `೧೦ನೇ ಕರ್ಮ ಸ್ಥಾನ (${n(savByHouse[10])}) ಮತ್ತು ೧೧ನೇ ಲಾಭ ಸ್ಥಾನಗಳು (${n(savByHouse[11])}) ${n(nowYear + 1)}ರಲ್ಲಿ ಹೇಗೆ ವೇಗ ವರ್ಧಿಸುತ್ತವೆ?`,
        mr: `दशम (${n(savByHouse[10])}) व लाभ (${n(savByHouse[11])}) स्थाने ${n(nowYear + 1)} मध्ये वेगवान यश कसे खेचून आणतात?`,
        hi: `दशम (${n(savByHouse[10])}) और लाभ (${n(savByHouse[11])}) भाव वर्ष ${n(nowYear + 1)} में किस तरह तीव्र उछाल लाते हैं?`,
        te: `10వ కర్మ (${n(savByHouse[10])}) మరియు 11వ లాభ (${n(savByHouse[11])}) స్థానాలు ${n(nowYear + 1)}లో ఎలా వేగవంతమైన విజయాన్ని ఇస్తాయి?`,
        ta: `10-ம் தொழில் (${n(savByHouse[10])}) மற்றும் 11-ம் லாப (${n(savByHouse[11])}) இடங்கள் ${n(nowYear + 1)}-ல் எவ்வாறு வேகத்தைக் கூட்டுகின்றன?`,
        en: `Linking House 10 (${savByHouse[10]} SAV) with House 11 (${savByHouse[11]} SAV), what breakthrough lands in ${nowYear + 1}?`
      },
      3: {
        kn: `${ctx.lagnaRashiName} ಲಗ್ನದ ${name} ಸಣ್ಣ ಪರಿಧಿಯನ್ನು ದಾಟಿ ${n(nowYear + 1)}ರಲ್ಲಿ ಹೊಸ ಮೈತ್ರಿಗಳತ್ತ ಹೇಗೆ ಸಾಗುತ್ತಾರೆ?`,
        mr: `${ctx.lagnaRashiName} लग्नाचे ${name} लहान मर्यादा ओलांडून ${n(nowYear + 1)} मध्ये नव्या सहकार्याकडे कसे झेपावतात?`,
        hi: `${ctx.lagnaRashiName} लग्न के ${name} सीमित दायरे से निकलकर ${n(nowYear + 1)} में बड़े सहयोगियों से कैसे जुड़ते हैं?`,
        te: `${ctx.lagnaRashiName} లగ్నానికి చెందిన ${name} పాత హద్దులను దాటి ${n(nowYear + 1)}లో కొత్త అవకాశాలను ఎలా అందుకుంటారు?`,
        ta: `${ctx.lagnaRashiName} லக்ன ${name} சிறிய வட்டத்தைத் தாண்டி ${n(nowYear + 1)}-ல் பெரிய கூட்டணிகளை எவ்வாறு உருவாக்குவார்?`,
        en: `What invitation arriving from outside ${name}'s usual circle defines ${nowYear + 1}?`
      }
    },
    21: {
      0: {
        kn: `${n(nowYear + 2)}–${n(nowYear + 3)}ರ ಸುವರ್ಣ ಶಿಖರದಲ್ಲಿ (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) ${name} ಕುಟುಂಬದ ಆಸ್ತಿ ಮತ್ತು ಮಂಗಳ ಕಾರ್ಯಗಳು ಹೇಗೆ ಕೈಗೂಡುತ್ತವೆ?`,
        mr: `${n(nowYear + 2)}–${n(nowYear + 3)} च्या सुवर्ण काळात (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) ${name} यांच्या घर व मालमत्तेची स्वप्ने कशी साकार होतात?`,
        hi: `${n(nowYear + 2)}–${n(nowYear + 3)} के स्वर्णिम शिखर (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) पर ${name} की संपत्ति एवं पारिवारिक उत्सव कैसे सिद्ध होते हैं?`,
        te: `${n(nowYear + 2)}–${n(nowYear + 3)} సువర్ణ దశలో (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) ${name} ఇంటి ఆస్తి, శుభకార్యాలు ఎలా ఫలిస్తాయి?`,
        ta: `${n(nowYear + 2)}–${n(nowYear + 3)} பொற்காலத்தில் (${n(Math.min(arch.yearScores[2], arch.yearScores[3]))}–${n(Math.max(arch.yearScores[2], arch.yearScores[3]))}%) ${name} இல்லச் சொத்தும் சுப நிகழ்வுகளும் எவ்வாறு நிறைவேறும்?`,
        en: `Reaching ${Math.min(arch.yearScores[2], arch.yearScores[3])}–${Math.max(arch.yearScores[2], arch.yearScores[3])}% in ${nowYear + 2}–${nowYear + 3}, how do ${name}'s property and family plans turn tangible?`
      },
      1: {
        kn: `೪ನೇ ಗೃಹ ಸ್ಥಾನದ ${extendedPrecision.house4Info.lordName} ಹಾಗೂ ${n(arch.peakHouseNum)}ನೇ ಮನೆಯು ${n(nowYear + 2)}–${n(nowYear + 3)}ರಲ್ಲಿ ಯಾವ ಶಾಶ್ವತ ನೆಮ್ಮದಿ ಕಟ್ಟುತ್ತವೆ?`,
        mr: `चतुर्थेश ${extendedPrecision.house4Info.lordName} आणि ${n(arch.peakHouseNum)}वे स्थान ${n(nowYear + 2)}–${n(nowYear + 3)} मध्ये कोणती अचल समृद्धी देतात?`,
        hi: `चतुर्थेश ${extendedPrecision.house4Info.lordName} एवं ${n(arch.peakHouseNum)}वां भाव ${n(nowYear + 2)}–${n(nowYear + 3)} में कौन सा स्थायी वैभव रचते हैं?`,
        te: `చతుర్థాధిపతి ${extendedPrecision.house4Info.lordName} మరియు ${n(arch.peakHouseNum)}వ స్థానం ${n(nowYear + 2)}–${n(nowYear + 3)}లో ఎలాంటి శాశ్వత సుఖాన్ని ఇస్తాయి?`,
        ta: `4-ம் அதிபதி ${extendedPrecision.house4Info.lordName} மற்றும் ${n(arch.peakHouseNum)}-ம் வீடு ${n(nowYear + 2)}–${n(nowYear + 3)}-ல் எந்த நிலையான வளத்தைக் கட்டும்?`,
        en: `Harmonizing 4th lord ${extendedPrecision.house4Info.lordName} with House ${arch.peakHouseNum}, what milestone anchors ${nowYear + 2}–${nowYear + 3}?`
      },
      2: {
        kn: `${n(savByHouse[2])} ಧನ ಬಿಂದುಗಳು ಮತ್ತು ಕುಟುಂಬದ ಒಗ್ಗಟ್ಟು ಸೇರಿ ${n(nowYear + 2)}–${n(nowYear + 3)}ರ ಜವಾಬ್ದಾರಿಗಳನ್ನು ಹೇಗೆ ಹಗುರಗೊಳಿಸುತ್ತವೆ?`,
        mr: `${n(savByHouse[2])} धन गुण आणि घरच्यांची साथ मिळून ${n(nowYear + 2)}–${n(nowYear + 3)} मधील मोठ्या जबाबदाऱ्या कशा सोप्या होतात?`,
        hi: `${n(savByHouse[2])} धन बिंदुओं और पारिवारिक एकता से ${n(nowYear + 2)}–${n(nowYear + 3)} के बड़े दायित्व कैसे सहज पूर्ण होते हैं?`,
        te: `${n(savByHouse[2])} ధన బిందువులు మరియు కుటుంబ ఐక్యత ${n(nowYear + 2)}–${n(nowYear + 3)} నాటి బాధ్యతలను ఎలా సులభం చేస్తాయి?`,
        ta: `${n(savByHouse[2])} தன பரல்களும் குடும்ப ஒற்றுமையும் இணைந்து ${n(nowYear + 2)}–${n(nowYear + 3)}-ன் பொறுப்புகளை எவ்வாறு எளிதாக்குகின்றன?`,
        en: `How does ${savByHouse[2]}-bindu financial stability solve previously stressful obligations across ${nowYear + 2}–${nowYear + 3}?`
      },
      3: {
        kn: `ಹಿಂದೆ ಕನಸಿನಲ್ಲಷ್ಟೇ ಇದ್ದ ಸ್ಥಿರ ಭದ್ರತೆಯು ${n(nowYear + 2)}–${n(nowYear + 3)}ರಲ್ಲಿ ${name} ಕಣ್ಣ ಮುಂದೆ ಹೇಗೆ ರೂಪುಗೊಳ್ಳಲಿದೆ?`,
        mr: `पूर्वी केवळ स्वप्न वाटणारी सुरक्षितता ${n(nowYear + 2)}–${n(nowYear + 3)} मध्ये ${name} यांच्या डोळ्यांसमोर कशी साकार होते?`,
        hi: `जो सुख पहले केवल कल्पना में था, वह ${n(nowYear + 2)}–${n(nowYear + 3)} में ${name} के समक्ष ठोस आकार कैसे लेता है?`,
        te: `ఒకప్పుడు కలగా అనిపించిన స్థిరత్వం ${n(nowYear + 2)}–${n(nowYear + 3)}లో ${name} కళ్ళముందు ఎలా నిలుస్తుంది?`,
        ta: `முன்பு கனவாக இருந்த பாதுகாப்பு ${n(nowYear + 2)}–${n(nowYear + 3)}-ல் ${name} கண்முன்னே எவ்வாறு வடிவம் பெறும்?`,
        en: `What turns quiet persistence into keys, stability, and shared celebration for ${name} during ${nowYear + 2}–${nowYear + 3}?`
      }
    },
    22: {
      0: {
        kn: `${n(nowYear + 4)}ರ ಐದನೇ ವರ್ಷದ ಅಂತ್ಯಕ್ಕೆ (${n(arch.yearScores[4])}%) ${name} ಬದುಕು ಯಾವ ಶಾಶ್ವತ ಸ್ವಾತಂತ್ರ್ಯದಲ್ಲಿ ನೆಲೆಗೊಳ್ಳಲಿದೆ?`,
        mr: `${n(nowYear + 4)} च्या पाचव्या वर्षाअखेरीस (${n(arch.yearScores[4])}%) ${name} यांचे आयुष्य कोणत्या शांत स्वातंत्र्यात स्थिरावेल?`,
        hi: `${n(nowYear + 4)} के पांचवें वर्ष के अंत तक (${n(arch.yearScores[4])}%) ${name} का जीवन किस स्थायी स्वतंत्रता एवं गौरव में प्रतिष्ठित होगा?`,
        te: `${n(nowYear + 4)} ఐదవ ఏడాది ముగిసేసరికి (${n(arch.yearScores[4])}%) ${name} జీవితం ఏ శాశ్వత స్వేచ్ఛలో నిలబడుతుంది?`,
        ta: `${n(nowYear + 4)} ஐந்தாம் ஆண்டின் நிறைவில் (${n(arch.yearScores[4])}%) ${name} வாழ்வு எந்த நிலையான சுதந்திரத்தில் நிலைபெறும்?`,
        en: `Cresting at ${arch.yearScores[4]}% by ${nowYear + 4}, what lasting autonomy crowns ${name}'s five-year arc?`
      },
      1: {
        kn: `ನಿಮ್ಮ ${ctx.nakshatraName} ಹಾಗೂ ${ctx.lagnaRashiName} ಪಯಣವು ${n(nowYear + 4)}ರಲ್ಲಿ ಇತರರಿಗೆ ದಾರಿ ತೋರುವ ಎತ್ತರವನ್ನು ಹೇಗೆ ತಲುಪುತ್ತದೆ?`,
        mr: `तुमचा ${ctx.nakshatraName} व ${ctx.lagnaRashiName} प्रवास ${n(nowYear + 4)} मध्ये इतरांना मार्गदर्शन करण्याच्या उंचीवर कसा पोहोचतो?`,
        hi: `आपकी ${ctx.nakshatraName} एवं ${ctx.lagnaRashiName} यात्रा वर्ष ${n(nowYear + 4)} में दूसरों के लिए प्रेरणा बनने के शिखर तक कैसे पहुंचती है?`,
        te: `మీ ${ctx.nakshatraName} మరియు ${ctx.lagnaRashiName} ప్రయాణం ${n(nowYear + 4)}లో ఇతరులకు ఆదర్శంగా నిలిచే స్థితికి ఎలా చేరుతుంది?`,
        ta: `உங்கள் ${ctx.nakshatraName} மற்றும் ${ctx.lagnaRashiName} பயணம் ${n(nowYear + 4)}-ல் பிறருக்கு வழிகாட்டும் உயரத்தை எவ்வாறு அடையும்?`,
        en: `How does five years of disciplined growth lift ${name}'s ${ctx.lagnaRashiName} path from crisis management to steady legacy?`
      },
      2: {
        kn: `ಹಣದ ಆತಂಕ ಹಿಂದೆ ಸರಿದು ಸಮಯದ ಸ್ವಾತಂತ್ರ್ಯ ಕೈಸೇರುವ ${n(nowYear + 4)}ರ ದಿಗಂತದಲ್ಲಿ ಯಾವ ಮೌಲ್ಯ ನಿಮ್ಮನ್ನು ಕಾಯುತ್ತದೆ?`,
        mr: `आर्थिक चिंता मागे पडून वेळेचे स्वातंत्र्य मिळणाऱ्या ${n(nowYear + 4)} च्या टप्प्यावर कोणती मूल्ये तुमची साथ देतील?`,
        hi: `आर्थिक उद्वेग घटकर समय की स्वतंत्रता देने वाले वर्ष ${n(nowYear + 4)} में कौन से जीवन-मूल्य आपकी रक्षा करते हैं?`,
        te: `ఆర్థిక ఆందోళన తగ్గి సమయ స్వేచ్ఛ దొరికే ${n(nowYear + 4)}లో ఏ విలువలు మిమ్మల్ని అగ్రస్థానంలో నిలుపుతాయి?`,
        ta: `பணக் கவலை குறைந்து நேரச் சுதந்திரம் கிடைக்கும் ${n(nowYear + 4)}-ல் எந்த நற்பண்புகள் உங்களைக் காக்கும்?`,
        en: `As daily pressure eases toward ${nowYear + 4}, which non-negotiables protect ${name}'s quiet independence?`
      },
      3: {
        kn: `ಐದು ವರ್ಷಗಳ ನಂತರ ${n(nowYear + 4)}ರಿಂದ ಹಿಂತಿರುಗಿ ನೋಡಿದಾಗ, 'ಪ್ರತಿಯೊಂದು ತಿರುವಿಗೂ ಅರ್ಥವಿತ್ತು!' ಎಂದು ಏಕೆ ಅನಿಸಲಿದೆ?`,
        mr: `पाच वर्षांनंतर ${n(nowYear + 4)} मधून मागे वळून पाहताना 'प्रत्येक वळणाला अर्थ होता!' असे का वाटेल?`,
        hi: `पांच वर्ष बाद ${n(nowYear + 4)} से पीछे मुड़कर देखने पर यह क्यों लगेगा कि 'हर कठिन मोड़ का गहरा अर्थ था'?`,
        te: `ఐదేళ్ల తర్వాత ${n(nowYear + 4)} నుండి వెనక్కి చూసుకున్నప్పుడు 'ప్రతి మలుపుకూ ఒక అర్థం ఉండింది!' అని ఎందుకు అనిపిస్తుంది?`,
        ta: `ஐந்து ஆண்டுகளுக்குப் பிறகு ${n(nowYear + 4)}-லிருந்து திரும்பிப் பார்க்கும்போது 'ஒவ்வொரு திருப்பத்திற்கும் அர்த்தம் இருந்தது!' என ஏன் தோன்றும்?`,
        en: `Standing in ${nowYear + 4} looking backward, why will today's toughest detours suddenly feel deeply purposeful?`
      }
    }
  };

  const mapForCh = customMap[chNum];
  if (mapForCh) {
    return pick6(mapForCh[ed], lang);
  }

  // For remaining chapters on Editions 1..3, gently vary the opening lead without colon duplication
  const cleanedBody = fallbackQuestion
    .replace(/^(ಪ್ರಶ್ನೆ|प्रश्न|ప్రశ్న|கேள்வி|ചോദ്യം|Question)\s*:\s*/i, "")
    .trim();
  const softLowerLead = (s: string) =>
    /^(What|Why|How|When|Where|Which|Who|Is|Are|Do|Does|Did|Will|Can|Could|Has|Have|Should|Moving|Standing|Looking|Walking|Between|Before|Inside|Compare|Notice|For|With|From|Turning|Which)\b/.test(s)
      ? `${s.charAt(0).toLowerCase()}${s.slice(1)}`
      : s;
  const enBody = softLowerLead(cleanedBody);

  if (ed === 1) {
    return pick6({
      kn: `${ctx.nakshatraName} ದೃಷ್ಟಿಯಲ್ಲಿ, ${cleanedBody}`,
      mr: `${ctx.nakshatraName} दृष्टिकोनातून, ${cleanedBody}`,
      hi: `${ctx.nakshatraName} नक्षत्र के अनुसार, ${cleanedBody}`,
      te: `${ctx.nakshatraName} కోణంలో, ${cleanedBody}`,
      ta: `${ctx.nakshatraName} பார்வையில், ${cleanedBody}`,
      en: `Through ${ctx.nakshatraName}’s lens, ${enBody}`
    }, lang);
  }
  if (ed === 2) {
    return pick6({
      kn: `${ctx.lagnaRashiName} ಲಗ್ನ ಗಣಿತದ ಪ್ರಕಾರ, ${cleanedBody}`,
      mr: `${ctx.lagnaRashiName} लग्न गणितानुसार, ${cleanedBody}`,
      hi: `${ctx.lagnaRashiName} लग्न गणना से, ${cleanedBody}`,
      te: `${ctx.lagnaRashiName} లగ్న గణితంలో, ${cleanedBody}`,
      ta: `${ctx.lagnaRashiName} லக்னக் கணிதப்படி, ${cleanedBody}`,
      en: `Inside ${ctx.lagnaRashiName} timing, ${enBody}`
    }, lang);
  }
  return pick6({
    kn: `ನಿತ್ಯ ಜೀವನದ ಸೂತ್ರದಂತೆ, ${cleanedBody}`,
    mr: `दैनिक जीवनाच्या सूत्रानुसार, ${cleanedBody}`,
    hi: `व्यावहारिक जीवन-दृष्टि से, ${cleanedBody}`,
    te: `జీవన సూత్రం ప్రకారం, ${cleanedBody}`,
    ta: `வாழ்வியல் நோக்கில், ${cleanedBody}`,
    en: `At its practical core, ${enBody}`
  }, lang);
}

// ============================================================================
// CHART-GROUNDED, EDITION-VARIED CHAPTER INSIGHT LAYERS (CHAPTERS 1..25)
// ============================================================================

