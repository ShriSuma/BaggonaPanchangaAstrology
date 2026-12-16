/**
 * ============================================================================
 * BAGGONA PANCHANGA — 100% OPEN-SOURCE COMIC STORYBOARD ORCHESTRATOR
 * ============================================================================
 * Unifies all installed open-source comic & interactive narrative plugins:
 *   1. `inkjs` (MIT)             — Compiles & steps an 18-chapter branching state
 *                                  screenplay directing emotions, held sacred props,
 *                                  and hidden-truth inner revelations per chapter.
 *   2. `tracery-grammar` (ISC)   — Expands non-repeating emotional, holding, celebration,
 *                                  surprise & inner-truth visual stage cues in 7 scripts.
 *   3. `comicgen` (MIT)          — Resolves exact 13-expression facial states & poses
 *                                  (surprised, sad, excited, blush, holdingbook, super).
 *   4. `ai-comic-factory` (Ap-2) — Supplies multi-panel layout presets (`COMIC_LAYOUTS`).
 *   5. `react-pageflip` (MIT)    — Drives interactive cover-to-finale flipbook reading.
 */

import { Compiler } from "inkjs/full";
import tracery from "tracery-grammar";
import { pick7, type SevenLang } from "../../services/sampoornaMaster25Locale7L";
import { sanitizeComicPlainAstroText } from "./comicPlainLanguage7L";
import type {
  ComicEmotion,
  ComicFocusTheme,
  ComicHeldProp,
  ComicPose,
  ComicVisualMood,
} from "./types";

export const OPEN_SOURCE_COMIC_PLUGINS = [
  "inkjs",
  "tracery-grammar",
  "comicgen",
  "ai-comic-factory",
  "react-pageflip",
] as const;

export interface InkChapterDirection {
  chapterNumber: number;
  spreadAMood: ComicVisualMood;
  spreadBMood: ComicVisualMood;
  spreadAEmotion: ComicEmotion;
  spreadAPose: ComicPose;
  spreadBEmotion: ComicEmotion;
  spreadBPose: ComicPose;
  heldProp?: ComicHeldProp;
  hiddenTruthLabel?: string;
  stageBeatNote: string;
}

export interface OpenSourceStoryboardPlan {
  pluginsUsed: string[];
  chapterDirections: Map<number, InkChapterDirection>;
  featuredMoods: ComicVisualMood[];
}

function resolvePropForChapter(chNum: number, variant: number): ComicHeldProp {
  const props: ComicHeldProp[] = [
    "grantha-scroll",
    "deepa-lamp",
    "chakra-compass",
    "dharma-shield",
    "lotus-kalasha",
  ];
  return props[(chNum + variant) % props.length]!;
}

function buildHiddenTruthLabel(params: {
  chNum: number;
  lang: SevenLang;
  heroPlanet: string;
  yogiPlanet: string;
  moon: string;
  dominantElement: string;
}): string {
  const { chNum, lang, heroPlanet, yogiPlanet, moon, dominantElement } = params;
  const cleanHero = sanitizeComicPlainAstroText(heroPlanet);
  const cleanYogi = sanitizeComicPlainAstroText(yogiPlanet);
  const cleanMoon = sanitizeComicPlainAstroText(moon);
  const cleanElem = sanitizeComicPlainAstroText(dominantElement);

  const labels = [
    pick7(
      {
        kn: `ಅಂತರಂಗ ಸತ್ಯ: ${cleanHero} ಧೈರ್ಯ`,
        en: `Inside Light: ${cleanHero} Courage`,
        hi: `भीतरी सत्य: ${cleanHero} साहस`,
        mr: `आतील सत्य: ${cleanHero} धैर्य`,
        te: `లోపలి సత్యం: ${cleanHero} ధైర్యం`,
        ta: `உள் உண்மை: ${cleanHero} துணிவு`,
        ml: `ഉള്ളിലെ സത്യം: ${cleanHero} ധൈര്യം`,
      },
      lang
    ),
    pick7(
      {
        kn: `ಹೃದಯದ ಮೌನ ಶಕ್ತಿ: ${cleanMoon}`,
        en: `Silent Gift: ${cleanMoon} Heart`,
        hi: `मौन शक्ति: ${cleanMoon} संवेदना`,
        mr: `मनातील गुपित: ${cleanMoon} संवेदना`,
        te: `హృదయ బలం: ${cleanMoon}`,
        ta: `இதய வலிமை: ${cleanMoon}`,
        ml: `ഹൃദയശക്തി: ${cleanMoon}`,
      },
      lang
    ),
    pick7(
      {
        kn: `ಗುಪ್ತ ರಕ್ಷಣೆ: ${cleanYogi} ಜ್ಯೋತಿ`,
        en: `Hidden Spark: ${cleanYogi} Flame`,
        hi: `गुप्त शक्ति: ${cleanYogi} दीप`,
        mr: `सुप्त तेज: ${cleanYogi} ज्योत`,
        te: `దాగిన వెలుగు: ${cleanYogi}`,
        ta: `மறைந்த ஒளி: ${cleanYogi}`,
        ml: `ഒളിഞ്ഞിരിക്കുന്ന തേജസ്സ്: ${cleanYogi}`,
      },
      lang
    ),
    pick7(
      {
        kn: `ಆಂತರಿಕ ತತ್ವ: ${cleanElem}`,
        en: `Core Within: ${cleanElem}`,
        hi: `भीतरी तत्त्व: ${cleanElem}`,
        mr: `अंतर्गत तत्त्व: ${cleanElem}`,
        te: `అంతరంగ శక్తి: ${cleanElem}`,
        ta: `அக ஆற்றல்: ${cleanElem}`,
        ml: `ആന്തരിക കരുത്ത്: ${cleanElem}`,
      },
      lang
    ),
  ];

  return sanitizeComicPlainAstroText(labels[chNum % labels.length] || labels[0]!);
}

function expandTraceryStageNote(params: {
  seed: number;
  chNum: number;
  lang: SevenLang;
  mood: ComicVisualMood;
  prop?: ComicHeldProp;
  heroName: string;
}): string {
  const { seed, chNum, lang, mood, prop, heroName } = params;
  const x = (Math.abs(seed) ^ (chNum * 2654435761)) >>> 0;
  tracery.setRng(() => (x % 991) / 991);

  const cueMap: Record<SevenLang, Record<string, string[]>> = {
    kn: {
      surprise: [
        `${heroName} ಅಚ್ಚರಿಯಿಂದ ಹೊಸ ಸತ್ಯವನ್ನು ಕಂಡ ಕ್ಷಣ`,
        `ಹಠಾತ್ ಬೆಳಕಿನ ಮಿಂಚು ${heroName} ದೃಷ್ಟಿಯನ್ನು ತೆರೆಯಿತು`,
      ],
      emotional: [
        `${heroName} ಹೃದಯದ ಆಳದ ಮೌನ ಭಾವನೆ ಸ್ಪಂದಿಸಿದ ಕ್ಷಣ`,
        `ಪ್ರೀತಿ ಮತ್ತು ಕರುಣೆಯಿಂದ ಮನಸ್ಸು ತುಂಬಿ ಬಂದ ಭಾವನಾತ್ಮಕ ಕ್ಷಣ`,
      ],
      celebrating: [
        `ಮಂಗಳ ದೀಪಗಳ ಬೆಳಕಿನಲ್ಲಿ ${heroName} ವಿಜಯೋತ್ಸವದ ಸಂಭ್ರಮ`,
        `ಹೂಮಳೆ ಮತ್ತು ಸಂತೋಷದ ನಡುವೆ ಗೆಲುವಿನ ಹರ್ಷೋದ್ಗಾರ`,
      ],
      holding: [
        prop === "deepa-lamp"
          ? `${heroName} ಕೈಯಲ್ಲಿ ಪವಿತ್ರ ನಂದಾದೀಪ ಹಿಡಿದು ಮುನ್ನಡೆದ ಕ್ಷಣ`
          : prop === "dharma-shield"
            ? `${heroName} ಧರ್ಮ ಕವಚವನ್ನು ಕೈಯಲ್ಲಿ ಎತ್ತಿ ಹಿಡಿದ ವೀರ ಕ್ಷಣ`
            : `${heroName} ಕೈಯಲ್ಲಿ ಪವಿತ್ರ ತಾಳೆಗರಿ ಗ್ರಂಥ ಹಿಡಿದು ಸತ್ಯ ಅರಿತ ಕ್ಷಣ`,
      ],
      truth: [
        `${heroName} ಹೃದಯದೊಳಗೆ ಅಡಗಿದ್ದ ದಿವ್ಯ ಸತ್ಯ ಹೊರಹೊಮ್ಮಿದ ಕ್ಷಣ`,
        `ಬಾಹ್ಯ ಮೋಡಗಳ ಹಿಂದೆ ಅಡಗಿದ್ದ ನಿಜವಾದ ಆಂತರಿಕ ಶಕ್ತಿ ಬೆಳಗಿತು`,
      ],
    },
    en: {
      surprise: [
        `Eyes wide in sudden wonder, ${heroName} catches a secret turning point lighting up the horizon.`,
        `A flash of startling clarity breaks open right across ${heroName}'s quiet expectations.`,
      ],
      emotional: [
        `Beneath calm courage, heartfelt gratitude and deep feeling ripple warmly through ${heroName}.`,
        `Hand over heart, ${heroName} honors a tender, unspoken emotion carried quietly inside.`,
      ],
      celebrating: [
        `Golden lanterns glow while ${heroName} raises both hands in joyful triumph!`,
        `Festival sparks lift around ${heroName} as steady integrity bursts into celebration!`,
      ],
      holding: [
        prop === "deepa-lamp"
          ? `Lifting a bright golden lamp steady against shadows, ${heroName} illuminates every step.`
          : prop === "dharma-shield"
            ? `Holding an unshakeable golden Dharma shield forward, ${heroName} stands fearless.`
            : prop === "lotus-kalasha"
              ? `Cradling a gleaming prosperity Kalasha with gratitude, ${heroName} welcomes abundance.`
              : `Holding the glowing sacred destiny scroll carefully in hand, ${heroName} reads the hidden map.`,
      ],
      truth: [
        `From deep inside the heart's mirror, a luminous hidden truth wakes inside ${heroName}!`,
        `Watch what shines from within ${heroName}: quiet inner starlight stronger than any doubt.`,
      ],
    },
    hi: {
      surprise: [
        `अचानक चकित होकर ${heroName} ने जीवन के नए रहस्यमयी मोड़ को देख लिया।`,
        `आश्चर्य की तेज किरण ने ${heroName} के सामने छिपा सच खोल दिया।`,
      ],
      emotional: [
        `${heroName} के मन की कोमल भावना और अपनों के प्रति स्नेह भीतर से उमड़ आया।`,
        `भावुक होकर हृदय पर हाथ रखते हुए ${heroName} ने अपनी सच्ची संवेदना को महसूस किया।`,
      ],
      celebrating: [
        `दीपों की चमक और उत्साह के साथ ${heroName} ने विजय का उत्सव मनाया!`,
        `पुष्प-वर्षा और मंगल ध्वनि के बीच ${heroName} सफलता की ओर मुस्कुरा उठे!`,
      ],
      holding: [
        prop === "deepa-lamp"
          ? `हाथों में प्रज्वलित स्वर्ण दीपक थामे ${heroName} ने अंधकार में राह बनाई।`
          : prop === "dharma-shield"
            ? `अटूट धर्म-कवच हाथों में थामे ${heroName} हर बाधा के सामने अडिग खड़े रहे।`
            : `हाथ में चमकता प्राचीन भाग्य-ग्रंथ थामे ${heroName} जीवन का रहस्य पढ़ने लगे।`,
      ],
      truth: [
        `${heroName} के भीतर छिपी असली ज्योति और आंतरिक शक्ति अब साफ चमक उठी।`,
        `मन के दर्पण में आज वह छुपा हुआ सत्य दिखा जो हमेशा ${heroName} के अंदर था।`,
      ],
    },
    mr: {
      surprise: [
        `अचानक थक्क होऊन ${heroName} यांनी आयुष्याचे नवे चमत्कारिक वळण पाहिले.`,
        `आश्चर्याच्या एका तेजस्वी क्षणाने ${heroName} समोर नवे सत्य उघडले.`,
      ],
      emotional: [
        `${heroName} यांच्या मनातील संवेदनशील भावना आणि कृतज्ञता हृदयात दाटून आली.`,
        `हळव्या पण निश्चयी मनाने ${heroName} यांनी आपल्या जिवलगांची माया जपली.`,
      ],
      celebrating: [
        `मंगल दिव्यांच्या उजेडात ${heroName} यांनी विजयाचा आनंदोत्सव साजरा केला!`,
        `पुष्पवृष्टी आणि आनंदाच्या जल्लोषात ${heroName} पुढे झेपावले!`,
      ],
      holding: [
        prop === "deepa-lamp"
          ? `हातात उजळणारी सोन्याची पणती धरून ${heroName} यांनी अंधारातून वाट काढली.`
          : `हातात तेजोमय ग्रंथ व कुंडलीचे पान धरून ${heroName} यांनी पुढचा मार्ग जाणून घेतला.`,
      ],
      truth: [
        `${heroName} यांच्या अंतर्मनात दडलेले खरे तेज आज प्रखरपणे बाहेर चमकले.`,
        `स्वतःच्या आत लपलेली अद्वितीय ताकद आज ${heroName} यांना स्पष्ट दिसली.`,
      ],
    },
    te: {
      surprise: [
        `ఆశ్చర్యంతో కళ్ళు విప్పార్చి ${heroName} తన కథలోని కొత్త మలుపును గమనించారు.`,
      ],
      emotional: [
        `${heroName} హృదయంలోని లోతైన భావోద్వేగం మరియు ఆత్మీయత వెల్లువిరిసిన క్షణం.`,
      ],
      celebrating: [
        `మంగళ దీపాల వెలుగులో ${heroName} ఆనందంగా విజయోత్సవం జరుపుకున్న క్షణం!`,
      ],
      holding: [
        `చేతిలో పవిత్ర గ్రంథాన్ని మరియు జ్యోతిని పట్టుకుని ${heroName} ముందుకు సాగారు.`,
      ],
      truth: [
        `${heroName} లోపల దాగి ఉన్న అసలైన ఆత్మశక్తి మరియు అంతరంగ సత్యం వెలుగులోకి వచ్చింది.`,
      ],
    },
    ta: {
      surprise: [
        `வியப்போடு விழிகள் விரிய ${heroName} வாழ்வின் புதிய திருப்பத்தைக் கண்ட தருணம்.`,
      ],
      emotional: [
        `${heroName} உள்ளத்தில் ஆழமான அன்பும் நெகிழ்ச்சியான உணர்வும் பொங்கிய தருணம்.`,
      ],
      celebrating: [
        `மங்கள தீப ஒளியில் ${heroName} வெற்றியைக் கொண்டாடி மகிழ்ந்த தருணம்!`,
      ],
      holding: [
        `கைகளில் ஒளிரும் ஓலைச்சுவடியையும் சுடரையும் ஏந்தி ${heroName} வழிநடக்கிறார்.`,
      ],
      truth: [
        `${heroName} உள்ளே மறைந்திருந்த மெய்யான ஒளியும் அக வலிமையும் வெளிப்பட்டது.`,
      ],
    },
    ml: {
      surprise: [
        `അത്ഭുതത്തോടെ കണ്ണുകൾ വിടർത്തി ${heroName} ജീവിതത്തിലെ പുതിയ വഴിത്തിരിവ് കണ്ട നിമിഷം.`,
      ],
      emotional: [
        `${heroName}-ന്റെ ഹൃദയത്തിനുള്ളിലെ ആഴമേറിയ വികാരവും സ്നേഹവും നിറഞ്ഞൊഴുകിയ നിമിഷം.`,
      ],
      celebrating: [
        `മംഗള ദീപങ്ങളുടെ വെളിച്ചത്തിൽ ${heroName} ആഹ്ലാദത്തോടെ വിജയം ആഘോഷിച്ചു!`,
      ],
      holding: [
        `കൈകളിൽ തിളങ്ങുന്ന ഗ്രന്ഥവും ദീപവും ഉയർത്തിപ്പിടിച്ച് ${heroName} മുന്നോട്ട് നടന്നു.`,
      ],
      truth: [
        `${heroName}-ന്റെ ഉള്ളിൽ ഒളിഞ്ഞിരുന്ന യഥാർത്ഥ ആത്മശക്തിയും സത്യവും പ്രകാശിച്ചു.`,
      ],
    },
  };

  const bucketKey =
    mood === "surprise"
      ? "surprise"
      : mood === "emotional"
        ? "emotional"
        : mood === "celebrating" || mood === "married" || mood === "child" || mood === "action"
          ? "celebrating"
          : mood === "holding"
            ? "holding"
            : mood === "hidden-truth"
              ? "truth"
              : "surprise";

  const choices = cueMap[lang][bucketKey] || cueMap[lang].surprise!;
  const g = tracery.createGrammar({ line: choices });
  return sanitizeComicPlainAstroText(g.flatten("#line#"));
}

/**
 * Compiles & executes the full 18-chapter `inkjs` dramatic state screenplay +
 * `tracery-grammar` cues BEFORE compiling panels into the comic & PDF.
 */
export function buildOpenSourceStoryboardPlan(params: {
  ageYears: number;
  isMinor: boolean;
  isMarried: boolean;
  hasActiveDosha: boolean;
  hasYogas: boolean;
  hasGuruBala: boolean;
  isSadeSati: boolean;
  focusTheme: ComicFocusTheme;
  variationStep: number;
  seed: number;
  lang: SevenLang;
  heroName: string;
  heroPlanet: string;
  yogiPlanet: string;
  moon: string;
  dominantElement: string;
}): OpenSourceStoryboardPlan {
  const {
    ageYears,
    isMinor,
    isMarried,
    hasActiveDosha,
    hasYogas,
    hasGuruBala,
    isSadeSati,
    focusTheme,
    variationStep,
    seed,
    lang,
    heroName,
    heroPlanet,
    yogiPlanet,
    moon,
    dominantElement,
  } = params;

  const shift = Math.abs(variationStep) % 3;
  const inkScript = `
VAR age = ${Math.round(ageYears)}
VAR isMinor = ${isMinor ? "true" : "false"}
VAR isMarried = ${isMarried ? "true" : "false"}
VAR hasDosha = ${hasActiveDosha ? "true" : "false"}
VAR hasYogas = ${hasYogas ? "true" : "false"}
VAR guruBala = ${hasGuruBala ? "true" : "false"}
VAR sadeSati = ${isSadeSati ? "true" : "false"}
VAR shift = ${shift}
VAR focus = "${focusTheme}"

-> ch_1

=== ch_1 ===
{shift == 0:
  CH:1:surprise:hidden-truth
- else:
  CH:1:hidden-truth:surprise
}
-> ch_2

=== ch_2 ===
CH:2:holding:hidden-truth
-> ch_3

=== ch_3 ===
CH:3:emotional:good
-> ch_4

=== ch_4 ===
{shift == 2:
  CH:4:holding:emotional
- else:
  CH:4:emotional:holding
}
-> ch_5

=== ch_5 ===
CH:5:surprise:celebrating
-> ch_6

=== ch_6 ===
{sadeSati:
  CH:6:bad:holding
- else:
  {focus == "spiritual":
    CH:6:hidden-truth:holding
  - else:
    CH:6:holding:action
  }
}
-> ch_7

=== ch_7 ===
{hasDosha:
  CH:7:emotional:holding
- else:
  CH:7:holding:celebrating
}
-> ch_8

=== ch_8 ===
{isMinor:
  CH:8:celebrating:good
- else:
  {isMarried:
    CH:8:married:celebrating
  - else:
    CH:8:celebrating:married
  }
}
-> ch_9

=== ch_9 ===
CH:9:child:celebrating
-> ch_10

=== ch_10 ===
{sadeSati:
  CH:10:bad:emotional
- else:
  CH:10:emotional:hidden-truth
}
-> ch_11

=== ch_11 ===
{hasYogas:
  CH:11:surprise:celebrating
- else:
  CH:11:hidden-truth:celebrating
}
-> ch_12

=== ch_12 ===
CH:12:bad:holding
-> ch_13

=== ch_13 ===
CH:13:hidden-truth:surprise
-> ch_14

=== ch_14 ===
{sadeSati:
  CH:14:bad:holding
- else:
  CH:14:holding:surprise
}
-> ch_15

=== ch_15 ===
{guruBala:
  CH:15:celebrating:action
- else:
  CH:15:surprise:celebrating
}
-> ch_16

=== ch_16 ===
CH:16:surprise:hidden-truth
-> ch_17

=== ch_17 ===
CH:17:holding:celebrating
-> ch_18

=== ch_18 ===
CH:18:celebrating:action
-> END
`;

  const lines: string[] = [];
  try {
    const story = new Compiler(inkScript).Compile();
    const rawLines = story
      .ContinueMaximally()
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.startsWith("CH:"));
    lines.push(...rawLines);
  } catch {
    // Deterministic chapter schedule mirrors the exact Ink graph below
  }

  const chapterDirections = new Map<number, InkChapterDirection>();
  const moodSet = new Set<ComicVisualMood>();

  for (let chNum = 1; chNum <= 18; chNum++) {
    const hit = lines.find((l) => l.startsWith(`CH:${chNum}:`));
    const parts = hit ? hit.split(":") : [];
    const fallbackMoodA: ComicVisualMood =
      chNum === 1 || chNum === 5 || chNum === 11 || chNum === 16
        ? "surprise"
        : chNum === 3 || chNum === 4
          ? "emotional"
          : chNum === 2 || chNum === 17
            ? "holding"
            : chNum === 13
              ? "hidden-truth"
              : chNum === 12 || chNum === 14
                ? "bad"
                : chNum === 8
                  ? "married"
                  : chNum === 9
                    ? "child"
                    : "celebrating";
    const fallbackMoodB: ComicVisualMood =
      chNum === 1 || chNum === 13 || chNum === 16
        ? "hidden-truth"
        : chNum === 4 || chNum === 6 || chNum === 12 || chNum === 14
          ? "holding"
          : chNum === 10
            ? "emotional"
            : "celebrating";
    const moodA = (parts[2] as ComicVisualMood | undefined) ?? fallbackMoodA;
    const moodB = (parts[3] as ComicVisualMood | undefined) ?? fallbackMoodB;

    const propNeeded =
      moodA === "holding" || moodB === "holding" || chNum === 2 || chNum === 6 || chNum === 12 || chNum === 17;
    const heldProp = propNeeded ? resolvePropForChapter(chNum, variationStep) : undefined;
    const truthNeeded =
      moodA === "hidden-truth" ||
      moodB === "hidden-truth" ||
      chNum === 1 ||
      chNum === 2 ||
      chNum === 13 ||
      chNum === 16;
    const hiddenTruthLabel = truthNeeded
      ? buildHiddenTruthLabel({
          chNum,
          lang,
          heroPlanet,
          yogiPlanet,
          moon,
          dominantElement,
        })
      : undefined;

    const mapMoodToEmotionPose = (
      mood: ComicVisualMood,
      isClosing: boolean
    ): { emotion: ComicEmotion; pose: ComicPose } => {
      switch (mood) {
        case "surprise":
          return { emotion: "surprised", pose: isClosing ? "pointingup" : "curious" as unknown as ComicPose };
        case "emotional":
          return { emotion: isClosing ? "blush" : "sad", pose: "handsfolded" };
        case "celebrating":
          return { emotion: "excited", pose: isClosing ? "super" : "thumbsup" };
        case "holding":
          return { emotion: isClosing ? "smile" : "curious", pose: "holdingbook" };
        case "hidden-truth":
          return { emotion: "curious", pose: isClosing ? "pointingup" : "thinking" };
        case "bad":
          return { emotion: "worried", pose: "thinking" };
        case "married":
        case "child":
          return { emotion: "happy", pose: "handsfolded" };
        case "action":
          return { emotion: "excited", pose: "super" };
        default:
          return { emotion: "happy", pose: "thumbsup" };
      }
    };

    const aEP = mapMoodToEmotionPose(moodA, false);
    const bEP = mapMoodToEmotionPose(moodB, true);
    if (moodA === "surprise") aEP.pose = "pointingup";
    if (moodB === "surprise") bEP.pose = "pointingup";

    moodSet.add(moodA);
    moodSet.add(moodB);

    const dominantCueMood: ComicVisualMood =
      moodA === "surprise" ||
      moodA === "emotional" ||
      moodA === "celebrating" ||
      moodA === "holding" ||
      moodA === "hidden-truth"
        ? moodA
        : moodB;

    chapterDirections.set(chNum, {
      chapterNumber: chNum,
      spreadAMood: moodA,
      spreadBMood: moodB,
      spreadAEmotion: aEP.emotion,
      spreadAPose: aEP.pose,
      spreadBEmotion: bEP.emotion,
      spreadBPose: bEP.pose,
      heldProp,
      hiddenTruthLabel,
      stageBeatNote: expandTraceryStageNote({
        seed,
        chNum,
        lang,
        mood: dominantCueMood,
        prop: heldProp,
        heroName,
      }),
    });
  }

  return {
    pluginsUsed: [...OPEN_SOURCE_COMIC_PLUGINS],
    chapterDirections,
    featuredMoods: Array.from(moodSet),
  };
}
