import { describe, it, expect, vi } from "vitest";
import {
  computeDevoteeKundli,
  computeAstrologicalRecommendations,
  detectRelevantQuestionDosha,
  validateChartGroundingFacts,
  generateConsultationAnswer
} from "../features/consultation/consultationAIEngine";
import {
  senseAndCategorizeQuestion,
  presentConsultationReply,
  generateSpecializedFallbackReply
} from "../features/consultation/consultationPresenterEngine";
import type { ConsultationLanguage, ConsultationSession } from "../features/consultation/consultationTypes";
import type { ComprehensiveDoshaReport } from "../core/ComprehensiveDoshaEngine";
import { PlanetName } from "../core/AstroTypes";
import * as GeminiEngine from "../core/GeminiEngine";

function makeSession(overrides: Partial<ConsultationSession> = {}): ConsultationSession {
  return {
    id: `stage-b-test-${Math.random().toString(36).slice(2, 8)}`,
    name: "Aarav Sharma",
    dob: "1994-06-15",
    tob: "08:30",
    place: "Bengaluru, India",
    lat: 12.9716,
    lng: 77.5946,
    timezone: 5.5,
    language: "en",
    gender: "male",
    createdAt: new Date().toISOString(),
    status: "active",
    expiresAt: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
    messages: [],
    ...overrides
  };
}

function recentInfantDob(monthsAgo = 8): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  return d.toISOString().slice(0, 10);
}

function teenDob(yearsAgo = 15): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - yearsAgo);
  return d.toISOString().slice(0, 10);
}

describe("Stage B: 100% Mathematical Grounding & 10-Bracket Age × Gender Psychology", () => {
  it("computes full Stage B Kundli Fact Anchor fields (9 Grahas 0-30°/D9/Maandi, MD/AD/PD + next 3 Bhuktis, live Gochara Moon+Lagna, upcoming Jupiter/Saturn/Rahu)", async () => {
    const session = makeSession({ gender: "female", timezone: 5.5, language: "en" });
    const astro = await computeDevoteeKundli(session);

    expect(astro.house3).toBeTruthy();
    expect(astro.house7MarriageLordHouse).toBeGreaterThanOrEqual(1);
    expect(astro.house7MarriageLordHouse).toBeLessThanOrEqual(12);
    expect(astro.house8StressLordHouse).toBeGreaterThanOrEqual(1);
    expect(astro.house8StressLordHouse).toBeLessThanOrEqual(12);
    expect(astro.all12HouseLords).toBeDefined();
    expect(Object.keys(astro.all12HouseLords || {})).toHaveLength(12);
    expect(astro.maandiSign).toBeTruthy();
    expect(astro.maandiHouse).toBeGreaterThanOrEqual(1);
    expect(astro.maandiHouse).toBeLessThanOrEqual(12);
    expect(astro.preciseAgeDecimal).toBeGreaterThan(25);
    expect(astro.effectiveGender).toBe("female");
    expect(astro.agePsychProfile?.bracketId).toBe("early_30s_30_34");

    // All 9 Grahas + Maandi + D9 Navamsa + Pada
    expect(astro.planetDetailsSummary).toContain("Sun:");
    expect(astro.planetDetailsSummary).toContain("Moon:");
    expect(astro.planetDetailsSummary).toContain("Saturn:");
    expect(astro.planetDetailsSummary).toContain("Maandi:");
    expect(astro.planetDetailsSummary).toContain("Pada");
    expect(astro.planetDetailsSummary).toContain("D9 Navamsa:");

    // Exact MD/AD/PD + Next 3 Bhuktis
    expect(astro.dashaTimelineSummary).toContain("Active Mahadasha:");
    expect(astro.dashaTimelineSummary).toContain("Active Antardasha (Bhukti):");
    expect(astro.dashaTimelineSummary).toContain("Active Pratyantardasha:");
    expect(astro.dashaTimelineSummary).toContain("Next 3 Upcoming Bhuktis:");

    // Live Gochara relative to both Moon & Lagna + dynamic upcoming transitions
    expect(astro.liveGocharaSummary).toContain("Moon H");
    expect(astro.liveGocharaSummary).toContain("Lagna H");
    expect(astro.liveGocharaSummary).not.toContain("Saturn in Aquarius/Pisces");
    expect(astro.upcomingTransitsSummary).toBeTruthy();
  });

  it("localizes characterProfile (Tatva, Gana, PsychologicalNature) cleanly across all 7 languages with zero English leakage in Indic modes", async () => {
    const langs: ConsultationLanguage[] = ["kn", "hi", "te", "ta", "ml", "mr", "en"];
    for (const lang of langs) {
      const astro = await computeDevoteeKundli(makeSession({ language: lang }));
      expect(astro.characterProfile.tatva.length).toBeGreaterThan(1);
      expect(astro.characterProfile.gana.length).toBeGreaterThan(1);
      expect(astro.characterProfile.psychologicalNature.length).toBeGreaterThan(5);
      if (lang !== "en") {
        expect(astro.characterProfile.tatva).not.toMatch(/[A-Za-z]{2,}/);
        expect(astro.characterProfile.gana).not.toMatch(/[A-Za-z]{2,}/);
        expect(astro.characterProfile.psychologicalNature).not.toMatch(/[A-Za-z]{2,}/);
      }
    }
  });

  it("validates chart grounding facts post-generation and catches Lagna, Moon Sign, Mahadasha, hype, and infant contradictions", async () => {
    const astro = await computeDevoteeKundli(makeSession({ language: "en" }));
    const wrongLagna = astro.lagnaIdx === 0 ? "Vrishabha" : "Mesha";
    const wrongMoon = astro.rashiIdx === 0 ? "Vrishabha" : "Mesha";
    const actualMd = astro.currentDashaTextEn.split(/\s+/)[0] as PlanetName;
    const wrongMd = actualMd === PlanetName.Saturn ? "Jupiter" : "Saturn";

    // Valid output passes even when mentioning transits or Navamsa Lagna
    const okRes = validateChartGroundingFacts({
      candidateText: `With ${astro.lagnaName} Lagna and ${astro.moonRashi} Moon sign during your current ${actualMd} Mahadasha, Saturn transiting Pisces and Navamsa Lagna Virgo encourage patience.`,
      astroData: astro,
      language: "en"
    });
    expect(okRes.ok).toBe(true);

    // Wrong Janma Lagna flagged
    const badLagna = validateChartGroundingFacts({
      candidateText: `Because you are ${wrongLagna} Lagna, your 10th house is strong.`,
      astroData: astro,
      language: "en"
    });
    expect(badLagna.ok).toBe(false);
    expect(badLagna.mismatches.some((m) => m.includes("Lagna mismatch"))).toBe(true);

    // Wrong Moon Rashi flagged
    const badMoon = validateChartGroundingFacts({
      candidateText: `Your Moon Sign is ${wrongMoon} and brings good focus.`,
      astroData: astro,
      language: "en"
    });
    expect(badMoon.ok).toBe(false);
    expect(badMoon.mismatches.some((m) => m.includes("Moon Rashi mismatch"))).toBe(true);

    // Wrong running Mahadasha flagged
    const badMd = validateChartGroundingFacts({
      candidateText: `Currently running ${wrongMd} Mahadasha brings career shifts.`,
      astroData: astro,
      language: "en"
    });
    expect(badMd.ok).toBe(false);
    expect(badMd.mismatches.some((m) => m.includes("Mahadasha mismatch"))).toBe(true);

    // Infant exam hallucination flagged
    const badInfant = validateChartGroundingFacts({
      candidateText: "Focus on academic exams for your 12-year-old child.",
      astroData: astro,
      language: "en",
      ageYears: 1
    });
    expect(badInfant.ok).toBe(false);
  });

  it("honors Parashari Yogakaraka, dusthana (6/8/12) exclusion, combustion, debilitation, and Vajra-Hawala mutual exclusion in computeAstrologicalRecommendations", async () => {
    const baseAstro = await computeDevoteeKundli(makeSession({ language: "en" }));

    // 1. Cancer Lagna with Moon in 8th House (dusthana) -> shifts to Yogakaraka Mars (Red Coral), excludes Diamond
    const cancerMoonIn8th = {
      ...baseAstro,
      lagnaIdx: 3,
      kundli: {
        ...baseAstro.kundli,
        lagnaRashi: { ...baseAstro.kundli.lagnaRashi, index: 3 },
        planets: baseAstro.kundli.planets.map((p) => {
          if (p.name === PlanetName.Moon) return { ...p, house: 8 };
          if (p.name === PlanetName.Mars) return { ...p, house: 10, rashi: { ...p.rashi, index: 0 }, degree: 10 };
          return p;
        })
      }
    };
    const recCancerAfflicted = computeAstrologicalRecommendations(cancerMoonIn8th, "en");
    expect(recCancerAfflicted.gemstonePlanet).toBe("Mars");
    expect(recCancerAfflicted.isCoralMatched).toBe(true);
    expect(recCancerAfflicted.gemstoneIncompatibilities.en).toContain("Diamond");

    // 2. Capricorn Lagna with Saturn debilitated in Aries (index 0) -> shifts to Yogakaraka Venus (Diamond), strictly never Coral
    const capricornSaturnDeb = {
      ...baseAstro,
      lagnaIdx: 9,
      kundli: {
        ...baseAstro.kundli,
        lagnaRashi: { ...baseAstro.kundli.lagnaRashi, index: 9 },
        planets: baseAstro.kundli.planets.map((p) => {
          if (p.name === PlanetName.Saturn) return { ...p, house: 4, rashi: { ...p.rashi, index: 0 }, degree: 15 };
          if (p.name === PlanetName.Venus) return { ...p, house: 5, rashi: { ...p.rashi, index: 1 }, degree: 45 };
          if (p.name === PlanetName.Sun) return { ...p, house: 11, degree: 225 };
          return p;
        })
      }
    };
    const recCap = computeAstrologicalRecommendations(capricornSaturnDeb, "en");
    expect(recCap.gemstonePlanet).toBe("Venus");
    expect(recCap.isCoralMatched).toBe(false);
    expect(recCap.gemstoneIncompatibilities.en).toContain("Red Coral");

    // 3. Taurus Lagna with Venus combust -> shifts to Yogakaraka Saturn (Blue Sapphire)
    const taurusVenusCombust = {
      ...baseAstro,
      lagnaIdx: 1,
      kundli: {
        ...baseAstro.kundli,
        lagnaRashi: { ...baseAstro.kundli.lagnaRashi, index: 1 },
        planets: baseAstro.kundli.planets.map((p) => {
          if (p.name === PlanetName.Sun) return { ...p, house: 1, rashi: { ...p.rashi, index: 1 }, degree: 40 };
          if (p.name === PlanetName.Venus) return { ...p, house: 1, rashi: { ...p.rashi, index: 1 }, degree: 41 };
          if (p.name === PlanetName.Saturn) return { ...p, house: 9, rashi: { ...p.rashi, index: 9 }, degree: 280 };
          return p;
        })
      }
    };
    const recTau = computeAstrologicalRecommendations(taurusVenusCombust, "en");
    expect(recTau.gemstonePlanet).toBe("Saturn");
    expect(recTau.isCoralMatched).toBe(false);
  });

  it("never fabricates santhana_dosha_gokarna when ComprehensiveDoshaEngine detects no doshas", () => {
    const emptyReport: ComprehensiveDoshaReport = {
      doshas: [],
      overallSeverity: "none",
      summary: {
        totalEvaluated: 0,
        totalActive: 0,
        criticalCount: 0,
        highCount: 0,
        moderateCount: 0,
        mildCount: 0,
        karmicIndexScore: 0
      },
      topPriorities: []
    } as unknown as ComprehensiveDoshaReport;

    const progenyRes = detectRelevantQuestionDosha(emptyReport, "When will we be blessed with a child?", "en");
    expect(progenyRes.hasDosha).toBe(false);
    expect(progenyRes.doshaId).toBeUndefined();

    const minorStudyRes = detectRelevantQuestionDosha(emptyReport, "My child is nervous about math school exams", "en", undefined, 10);
    expect(minorStudyRes.hasDosha).toBe(false);
  });

  it("adapts 10-bracket Age × Gender psychology for infants (<2), direct teens (13-17), and adult genders with zero Turn 2+ verbatim echoing", async () => {
    // 1. Infant (<2 years) -> sensed accurately and presenter fallback omits school/exams completely
    const infantSession = makeSession({ dob: recentInfantDob(8), gender: "female", language: "en" });
    const sensedInfant = senseAndCategorizeQuestion("How is my baby's health and sleep?", infantSession);
    expect(sensedInfant.ageBracket).toBe("infant_0_1");
    expect(sensedInfant.speakerMode).toBe("parent_proxy");
    expect(sensedInfant.ageYears).toBeLessThan(2);

    const infantAstro = await computeDevoteeKundli(infantSession);
    const infantPresenterFallback = generateSpecializedFallbackReply({
      session: infantSession,
      userQuestion: "How is my baby's health and sleep?",
      sensed: sensedInfant,
      lagnaName: infantAstro.lagnaName,
      moonRashi: infantAstro.moonRashi,
      nakshatra: infantAstro.nakshatra,
      currentDashaText: infantAstro.currentDashaText,
      astroData: infantAstro
    });
    expect(infantPresenterFallback.toLowerCase()).not.toMatch(/exam|school|homework|academic|12-year-old/);

    // 2. Teen speaking directly (15yo) -> teen_direct, speaks directly to teen without "Dear Parents"
    const teenSession = makeSession({ dob: teenDob(15), gender: "female", language: "en" });
    const teenQ = "I am stressed about my board exams, how can I focus better?";
    const sensedTeen = senseAndCategorizeQuestion(teenQ, teenSession);
    expect(sensedTeen.category).toBe("CHILD_PARENT_INQUIRY");
    expect(sensedTeen.ageBracket).toBe("adolescent_13_17");
    expect(sensedTeen.speakerMode).toBe("teen_direct");

    const teenAstro = await computeDevoteeKundli(teenSession);
    const teenFallback = generateSpecializedFallbackReply({
      session: teenSession,
      userQuestion: teenQ,
      sensed: sensedTeen,
      lagnaName: teenAstro.lagnaName,
      moonRashi: teenAstro.moonRashi,
      nakshatra: teenAstro.nakshatra,
      currentDashaText: teenAstro.currentDashaText,
      astroData: teenAstro
    });
    expect(teenFallback).not.toContain("Dear Parents");

    // 3. Female celebrity fantasy & secret intimate purity in Kannada & Hindi
    const femaleCelebrityKn = await presentConsultationReply({
      session: makeSession({ name: "ಅನನ್ಯಾ", gender: "female", language: "kn" }),
      userQuestion: "Can I marry a famous cinema celebrity actor?",
      apiKey: ""
    });
    expect(femaleCelebrityKn.fullText).not.toContain("ಸದ್ಗುಣ ಸಂಪನ್ನೆಯಾದ");
    expect(femaleCelebrityKn.fullText).not.toMatch(/[A-Za-z]{2,}/);

    const secretHindi = await presentConsultationReply({
      session: makeSession({ gender: "female", language: "hi" }),
      userQuestion: "मैंने पहले सेक्स वर्क किया है, क्या मेरा सम्मानजनक विवाह हो सकता है?",
      apiKey: ""
    });
    expect(secretHindi.fullText).not.toContain("१००% प्रामाणिक");
    expect(secretHindi.fullText).not.toMatch(/[A-Za-z]{2,}/);

    // 4. Turn 2+ zero verbatim question quoting across presenter & AI engine
    const turn2Question = "Will my workplace frustration settle down next quarter?";
    const turn2Presenter = await presentConsultationReply({
      session: makeSession({ language: "en" }),
      userQuestion: turn2Question,
      isSubsequentQuestion: true,
      questionIndex: 1,
      conversationHistory: [
        { role: "user", sender: "user", text: "What about my career overall?" },
        { role: "assistant", sender: "assistant", text: "Your 10th house is active." }
      ],
      apiKey: ""
    });
    expect(turn2Presenter.fullText).not.toContain(`"${turn2Question}"`);

    const turn2AI = await generateConsultationAnswer({
      session: makeSession({ language: "kn" }),
      userQuestion: "ನನ್ನ ವೃತ್ತಿ ಜೀವನದಲ್ಲಿ ಮುಂದಿನ ತಿಂಗಳು ಬದಲಾವಣೆ ಆಗುತ್ತದೆಯೇ?",
      isSubsequentQuestion: true,
      questionIndex: 1,
      conversationHistory: [
        { role: "user", sender: "user", text: "ನನ್ನ ಕೆಲಸದ ಬಗ್ಗೆ ತಿಳಿಸಿ" },
        { role: "assistant", sender: "assistant", text: "ನಿಮ್ಮ ಕರ್ಮಸ್ಥಾನ ಬಲಿಷ್ಠವಾಗಿದೆ." }
      ],
      apiKey: ""
    });
    expect(turn2AI.fullText).not.toContain('"ನನ್ನ ವೃತ್ತಿ ಜೀವನದಲ್ಲಿ ಮುಂದಿನ ತಿಂಗಳು ಬದಲಾವಣೆ ಆಗುತ್ತದೆಯೇ?"');
    expect(turn2AI.fullText).not.toContain("98%");
    expect(turn2AI.fullText).not.toContain("100% Confident");
  });

  it("injects full Mathematical Fact Anchor into prompts and auto-recovers via fallback when Gemini contradicts chart Lagna", async () => {
    const infantSession = makeSession({ dob: recentInfantDob(6), gender: "female", language: "en" });
    const astro = await computeDevoteeKundli(infantSession);
    const wrongLagna = astro.lagnaIdx === 0 ? "Vrishabha" : "Mesha";

    let capturedPrompt = "";
    const spy = vi.spyOn(GeminiEngine, "askGemini").mockImplementation(async (_q, systemPrompt) => {
      capturedPrompt = systemPrompt || "";
      // Deliberately return a contradicting Lagna hallucination to trigger validateChartGroundingFacts recovery
      return `Because your Janma Lagna is ${wrongLagna} Lagna, your chart shows strong academic exam pressure ahead.`;
    });

    try {
      const res = await generateConsultationAnswer({
        session: infantSession,
        userQuestion: "How is my baby sleeping?",
        apiKey: "mock-test-key"
      });
      // Prompt contains full Mathematical Fact Anchor, 10-bracket infant guidance, and zero legacy junk
      expect(capturedPrompt).toContain("MATHEMATICAL KUNDLI FACT ANCHOR");
      expect(capturedPrompt).toContain("ZERO-HALLUCINATION CONTRACT");
      expect(capturedPrompt).toContain("infant_0_1");
      expect(capturedPrompt).not.toContain("12-year-old");
      expect(capturedPrompt).not.toContain("85% to 90%");
      expect(capturedPrompt).not.toContain("98%");
      expect(capturedPrompt).not.toContain("Aquarius/Pisces");

      // Post-generation validator rejected the wrong-Lagna Gemini output and recovered cleanly
      expect(res.fullText).not.toContain(`Janma Lagna is ${wrongLagna} Lagna`);
    } finally {
      spy.mockRestore();
    }
  });
});
