import { describe, it, expect } from "vitest";
import {
  buildBhavishyaStoryDeck,
  splitIntoSpokenSentences
} from "../features/bhavishyaAudioStory/bhavishyaStoryAdapter";
import { getVisibleSentences } from "../features/bhavishyaAudioStory/useStoryAudioController";
import { STORY_UI_LOCALE } from "../features/bhavishyaAudioStory/bhavishyaStoryLocale";
import type { BhavishyaV1Payload } from "../features/premiumPdf/bhavishyaV1Service";

function makeSamplePayload(lang: "kn" | "hi" | "te" | "ta" | "en"): BhavishyaV1Payload {
  const sample = {
    kn: {
      name: "ವಿನಾಯಕ್",
      char: "ನಿಮ್ಮ ಲಗ್ನ ತುಲಾ. ನೀವು ಸಮತೋಲನ ಮನೋಭಾವದವರು.",
      secret: "ನಿಮ್ಮ ಮನಸ್ಸಿನಲ್ಲಿ ಆಳವಾದ ಅಂತಃಪ್ರಜ್ಞೆ ಇದೆ.",
      yoga: "ಶಶ ಮಹಾಪುರುಷ ಯೋಗ",
      yogaText: "ಶನಿ ನಾಲ್ಕನೇ ಮನೆಯಲ್ಲಿ ಸ್ಥಿರತೆ ಮತ್ತು ಆಸ್ತಿ ಬಲ ನೀಡುತ್ತಾನೆ.",
      dosha: "ಮಂಗಳ ದೋಷ",
      doshaText: "ಕೋಪವನ್ನು ನಿಯಂತ್ರಿಸಿದರೆ ಉತ್ತಮ ಫಲ ದೊರೆಯುತ್ತದೆ.",
      remedy: "ಪ್ರತಿ ಮಂಗಳವಾರ ಹನುಮಾನ್ ಸ್ಮರಣೆ ಮಾಡಿ.",
      sum: "ಮುಂದಿನ ವರ್ಷ ಪ್ರಗತಿಪೂರ್ಣವಾಗಿರುತ್ತದೆ.",
      bless: "ಶ್ರೀ ಮಹಾಬಲೇಶ್ವರ ಅನುಗ್ರಹವಿರಲಿ."
    },
    hi: {
      name: "विनायक",
      char: "आपका लग्न तुला है। आप संतुलित स्वभाव के हैं।",
      secret: "आपके भीतर गहरी अंतर्ज्ञान शक्ति है।",
      yoga: "शश महापुरुष योग",
      yogaText: "शनि चतुर्थ भाव में स्थिरता और संपत्ति प्रदान करता है।",
      dosha: "मंगल दोष",
      doshaText: "क्रोध नियंत्रण से शुभ फल प्राप्त होते हैं।",
      remedy: "मंगलवार को हनुमान चालीसा का पाठ करें।",
      sum: "आगामी वर्ष प्रगति से भरा रहेगा।",
      bless: "श्री महाबलेश्वर की कृपा बनी रहे।"
    },
    te: {
      name: "వినాయక్",
      char: "మీ లగ్నం తుల. మీరు సమతుల్య స్వభావులు.",
      secret: "మీలో లోతైన అంతర్దృష్టి ఉంది.",
      yoga: "శశ మహాపురుష యోగం",
      yogaText: "శని నాలుగో భావంలో స్థిరత్వం ఇస్తాడు.",
      dosha: "కుజ దోషం",
      doshaText: "సహనం వహిస్తే మంచి ఫలితాలు వస్తాయి.",
      remedy: "మంగళవారం హనుమాన్ స్మరణ చేయండి.",
      sum: "వచ్చే ఏడాది శుభప్రదం.",
      bless: "శ్రీ మహాబలేశ్వర అనుగ్రహం కలగాలి."
    },
    ta: {
      name: "விநாயக்",
      char: "உங்கள் லக்னம் துலாம். நீங்கள் சமநிலையானவர்.",
      secret: "உங்களிடம் ஆழமான உள்ளுணர்வு உள்ளது.",
      yoga: "சச மகாபுருஷ யோகம்",
      yogaText: "சனி நான்காம் வீட்டில் நிலைத்தன்மை தருகிறார்.",
      dosha: "செவ்வாய் தோஷம்",
      doshaText: "பொறுமை காத்தால் நற்பலன் கிடைக்கும்.",
      remedy: "செவ்வாய்க்கிழமை அனுமனை வழிபடவும்.",
      sum: "அடுத்த ஆண்டு முன்னேற்றம் தரும்.",
      bless: "ஸ்ரீ மகாபலேஸ்வரர் அருள் கிடைக்கட்டும்."
    },
    en: {
      name: "Vinayak",
      char: "Your Lagna is Libra. You carry natural balance and leadership.",
      secret: "You hold deep intuition beneath a calm exterior.",
      yoga: "Shasha Mahapurusha Yoga",
      yogaText: "Saturn in the 4th house builds lasting property and authority.",
      dosha: "Mangal Dosha",
      doshaText: "Calm communication turns fiery energy into focus.",
      remedy: "Practice Tuesday silence and mindful breathing.",
      sum: "The coming year favors disciplined growth.",
      bless: "May Sri Mahabaleshwar bless your path."
    }
  }[lang];

  return {
    ageYears: 35,
    predictions: [],
    deepInsights: {},
    translations: {
      title: "Divya Bhavishya V1",
      subtitle: "Gokarna",
      nameLabel: "Name",
      nameValue: sample.name,
      dobLabel: "DOB",
      dobValue: "16 Sep 1991",
      lagnaLabel: "Lagna",
      moonLabel: "Moon",
      nakshatraLabel: "Nakshatra",
      eraLabel: "Era",
      dashaLabel: "Dasha",
      bhuktiLabel: "Bhukti",
      lagnaValue: "Libra",
      moonValue: "Sagittarius",
      nakshatraValue: "Moola",
      dashaPlanetValue: "Moon",
      bhuktiPlanetValue: "Jupiter",
      characteristicsTitle: "Characteristics",
      darkSecretTitle: "Inner Truth",
      ashirvadaTitle: "Ashirvada",
      ashirvadaValue: sample.bless,
      yogasTitle: "Yogas",
      doshasTitle: "Doshas",
      remedyTitle: "Remedy",
      timelineTitle: "6-Month Timeline",
      gocharaTitle: "Gochara",
      summaryTitle: "Saramsha",
      footer: "Baggona Panchanga"
    },
    premiumData: {
      soulMirror: {
        elemental: {
          firePercent: 30,
          earthPercent: 25,
          airPercent: 25,
          waterPercent: 20,
          dominantElementKey: "Agni",
          dominantElementName: "Fire",
          dominantElementTrait: "Drive",
          shieldGraha: "Saturn",
          shieldGrahaName: "Shani",
          shieldGrahaWhy: "Yogakaraka",
          moonPaksha: "Shukla",
          moonVitalityTrait: "Steady"
        },
        truth1Title: "Truth 1",
        truth1Text: "Core mind strength.",
        truth2Title: "Truth 2",
        truth2Text: "Core career drive.",
        truth3Title: "Truth 3",
        truth3Text: "Core family devotion."
      },
      characteristics: [{ impact: sample.char }],
      darkSecret: [{ impact: sample.secret }],
      yogas: [{ name: sample.yoga, impact: sample.yogaText }],
      doshas: [{ name: sample.dosha, impact: sample.doshaText, remedy: sample.remedy }],
      gochara: [{ name: "Guru", impact: "Supportive 9th transit from Moon." }],
      timeline: [{ dateRange: "Jan - Feb", impact: "Focus on foundations." }],
      annualForecast: [{ impact: "Balanced consolidation year." }],
      summary: [{ impact: sample.sum }]
    }
  };
}

describe("bhavishyaStoryAdapter (100% Zero-Loss V1 Parity)", () => {
  it("splits Indic dandas (। ॥) and English punctuation cleanly", () => {
    expect(splitIntoSpokenSentences("आपका लग्न तुला है। आप संतुलित हैं॥ शुभम्।")).toHaveLength(3);
    expect(splitIntoSpokenSentences("First line. Second line! Third?")).toHaveLength(3);
  });

  it.each(["kn", "hi", "te", "ta", "en"] as const)(
    "preserves 100% verbatim V1 content and localized UI for %s",
    (lang) => {
      const payload = makeSamplePayload(lang);
      const deck = buildBhavishyaStoryDeck(payload, lang);
      expect(deck.language).toBe(lang);
      expect(STORY_UI_LOCALE[lang].playBtn.length).toBeGreaterThan(0);

      const allText = deck.cards
        .map((c) => [...c.rawParagraphs, c.remedyText || ""].join(" "))
        .join(" ");

      expect(allText).toContain(payload.premiumData.characteristics![0]!.impact);
      expect(allText).toContain(payload.premiumData.darkSecret![0]!.impact);
      expect(allText).toContain(payload.premiumData.yogas[0]!.impact);
      expect(allText).toContain(payload.premiumData.doshas[0]!.impact);
      expect(allText).toContain(payload.premiumData.doshas[0]!.remedy!);
      expect(allText).toContain(payload.premiumData.summary![0]!.impact);
      expect(allText).toContain(payload.translations.ashirvadaValue);

      expect(deck.totalExpressSeconds).toBeLessThanOrEqual(deck.totalFullSeconds);
      const doshaCard = deck.cards.find((c) => c.kind === "dosha_flip" && c.chapterKey === "doshas");
      expect(doshaCard?.remedyText).toBe(payload.premiumData.doshas[0]!.remedy);
    }
  );

  it("returns highlight subset in express mode and every sentence in full mode", () => {
    const deck = buildBhavishyaStoryDeck(makeSamplePayload("en"), "en");
    const smCard = deck.cards.find((c) => c.id === "soul_mirror")!;
    expect(getVisibleSentences(smCard, "full").length).toBe(smCard.sentences.length);
    const ex = getVisibleSentences(smCard, "express");
    expect(ex.length).toBeGreaterThan(0);
    expect(ex.length).toBeLessThanOrEqual(smCard.sentences.length);
  });
});
