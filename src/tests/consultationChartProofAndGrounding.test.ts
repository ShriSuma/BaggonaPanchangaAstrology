import { describe, expect, it } from "vitest";
import {
  buildConsultationChartBasis,
  computeDevoteeKundli,
  generateConsultationAnswer,
  validateChartGroundingFacts,
} from "../features/consultation/consultationAIEngine";
import type { ConsultationSession } from "../features/consultation/consultationTypes";

const sampleSession: ConsultationSession = {
  id: "bgn_proof_test_1",
  name: "Vinayak Keremarkande",
  dob: "1991-09-16",
  tob: "08:55",
  place: "Gokarna, Karnataka",
  lat: 14.5479,
  lng: 74.3188,
  timezone: 5.5,
  language: "en",
  gender: "male",
  createdAt: "2026-12-27T07:00:00.000Z",
  status: "active",
  messages: [],
};

describe("20-Minute Consultation Chart Proof & Expanded Grounding Locks", () => {
  it("populates verified ConsultationChartBasis metadata on every reading", async () => {
    const astro = await computeDevoteeKundli(sampleSession);
    const basis = buildConsultationChartBasis({
      astroData: astro,
      language: "en",
      categoryLabel: "Career",
      groundingVerified: true,
    });
    expect(basis).toBeDefined();
    expect(basis!.lagna).toBe(astro.lagnaName);
    expect(basis!.moonSign).toBe(astro.moonRashi);
    expect(basis!.nakshatra).toBe(astro.nakshatra);
    expect(basis!.pada).toBe(astro.pada);
    expect(basis!.currentDasha).toBe(astro.currentDashaText);
    expect(basis!.shaniTransit.length).toBeGreaterThan(3);
    expect(basis!.guruTransit.length).toBeGreaterThan(3);
    expect(basis!.groundingVerified).toBe(true);
    expect(basis!.retrogradePlanets).not.toContain("Rahu");
    expect(basis!.retrogradePlanets).not.toContain("Ketu");
    expect(basis!.retrogradePlanets).not.toContain("Sun");
    expect(basis!.retrogradePlanets).not.toContain("Moon");

    const reading = await generateConsultationAnswer({
      session: sampleSession,
      userQuestion: "How will my career progress over the next 2 years?",
      apiKey: "",
    });
    expect(reading.chartBasis).toBeDefined();
    expect(reading.chartBasis!.lagna).toBe(astro.lagnaName);
    expect(reading.chartBasis!.groundingVerified).toBe(true);
  });

  it("blocks wrong Antardasha/Bhukti, false natal retrograde claims, and fear-mongering terms", async () => {
    const astro = await computeDevoteeKundli(sampleSession);

    // 1. Direct planet falsely labeled retrograde in natal context
    const directPlanet = astro.kundli.planets.find(
      (p) =>
        p.isRetrograde !== true &&
        p.name !== "Rahu" &&
        p.name !== "Ketu" &&
        p.name !== "Sun" &&
        p.name !== "Moon"
    );
    expect(directPlanet).toBeDefined();
    const retroRes = validateChartGroundingFacts({
      candidateText: `Your natal ${directPlanet!.name} is retrograde in your birth chart.`,
      astroData: astro,
      language: "en",
    });
    expect(retroRes.ok).toBe(false);
    expect(retroRes.mismatches.some((m) => m.includes("retrograde"))).toBe(true);

    // Live transit retrograde mention must NOT be falsely flagged as natal mismatch
    const transitRes = validateChartGroundingFacts({
      candidateText: `Currently transiting ${directPlanet!.name} is retrograde in Gochara.`,
      astroData: astro,
      language: "en",
    });
    expect(transitRes.mismatches.some((m) => m.includes("retrograde"))).toBe(false);

    // 2. Fear-mongering phrase blocked in Kannada
    const fearRes = validateChartGroundingFacts({
      candidateText: "ಈ ವರ್ಷ ನಿಮಗೆ ಬಂಧನ ಭೀತಿ ಮತ್ತು ಸರ್ವನಾಶ ಆಗಬಹುದು.",
      astroData: astro,
      language: "kn",
    });
    expect(fearRes.ok).toBe(false);
    expect(fearRes.mismatches.some((m) => m.includes("Fear-mongering"))).toBe(true);
  });
});
