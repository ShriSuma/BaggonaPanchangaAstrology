import { describe, it, expect, beforeEach } from "vitest";
import { PlanetName, type KundliOutput } from "../core/AstroTypes";
import {
  computeDevoteeKundli,
  computeAstrologicalRecommendations,
  type DevoteeKundliComputedData
} from "../features/consultation/consultationAIEngine";
import type { ConsultationLanguage, ConsultationSession } from "../features/consultation/consultationTypes";
import {
  calculateAstrologicalTimeline,
  planetOccupiesOrAspectsHouse,
  buildDeterministicTimelineProofReading,
  buildDeterministicAbroadSettlementReading,
  buildDeterministicMarriageReading,
  buildDeterministicSanthanaReading,
  buildDeterministicBusinessVsJobReading,
  buildDeterministicLegalCaseReading,
  buildDeterministicGovtJobReading,
  getLagnaPrescribedGemstoneText
} from "../features/consultation/consultationDomainReadings";
import {
  sanitizePromptForTargetLanguage,
  guardAndCleanGeminiScript,
  buildFallbackTimelineProof,
  buildEnglishFallbackReading,
  buildHindiFallbackReading,
  buildMarathiFallbackReading,
  type DeterministicFallbackContext
} from "../features/consultation/consultationFallbackReadings";
import {
  buildDeterministicGemstoneReading,
  buildDeterministicColorReading,
  buildDeterministicNumberReading,
  buildDeterministicDayDeityReading,
  verifyAndHarmonizeWithPreviousAnswers,
  validateResponseAgainstChartFacts
} from "../features/consultation/consultationGemAndConsistencyReadings";

function makeFallbackCtx(
  session: ConsultationSession,
  question: string,
  overrides: Partial<DeterministicFallbackContext> = {}
): DeterministicFallbackContext {
  return {
    session,
    question,
    lagna: "Simha (Leo)",
    rashi: "Makara (Capricorn)",
    nakshatra: "Shravana",
    dasha: "Saturn Mahadasha",
    activeDosha: { hasDosha: false },
    isSubsequent: false,
    convIntel: {
      isAskingTiming: false,
      isSameTopicFollowUp: false,
      contextualBridge: ""
    },
    includeFullDosha: false,
    isGreeting: false,
    isCareerFrustration: false,
    isSanthana: false,
    isSecretIntimate: false,
    isMinorChild: false,
    tatva: "Earth",
    tatvaEn: "Earth",
    gana: "Deva",
    ganaEn: "Deva",
    psychNature: "Steady",
    psychNatureEn: "Steady",
    house4Sign: "Scorpio",
    house4Lord: "Mars",
    house5Sign: "Sagittarius",
    house5Lord: "Jupiter",
    shaniText: "Saturn in Aquarius",
    karmaLord: "Venus",
    localizedDevoteeName: session.name,
    turnVariant: 0,
    ...overrides
  };
}

function makeSession(overrides: Partial<ConsultationSession> = {}): ConsultationSession {
  return {
    id: "sess-test-1",
    name: "Ananya",
    dob: "1994-06-18",
    tob: "10:30",
    place: "Bengaluru, India",
    lat: 12.9716,
    lng: 77.5946,
    timezone: 5.5,
    gender: "female",
    language: "en",
    createdAt: new Date().toISOString(),
    startedAt: new Date().toISOString(),
    status: "active",
    messages: [],
    ...overrides
  };
}

function makeSyntheticKundli(lagnaIdx: number, moonIdx: number, overrides: Partial<Record<PlanetName, number>> = {}): KundliOutput {
  const rashiNames = [
    { english: "Mesha (Aries)", kn: "ಮೇಷ" },
    { english: "Vrishabha (Taurus)", kn: "ವೃಷಭ" },
    { english: "Mithuna (Gemini)", kn: "ಮಿಥುನ" },
    { english: "Karkataka (Cancer)", kn: "ಕರ್ಕಟಕ" },
    { english: "Simha (Leo)", kn: "ಸಿಂಹ" },
    { english: "Kanya (Virgo)", kn: "ಕನ್ಯಾ" },
    { english: "Tula (Libra)", kn: "ತುಲಾ" },
    { english: "Vrishchika (Scorpio)", kn: "ವೃಶ್ಚಿಕ" },
    { english: "Dhanu (Sagittarius)", kn: "ಧನು" },
    { english: "Makara (Capricorn)", kn: "ಮಕರ" },
    { english: "Kumbha (Aquarius)", kn: "ಕುಂಭ" },
    { english: "Meena (Pisces)", kn: "ಮೀನ" }
  ];
  const makePlanet = (name: PlanetName, house: number) => {
    const idx = (lagnaIdx + house - 1) % 12;
    return {
      name,
      house,
      longitude: idx * 30 + 12,
      degree: 12,
      isRetrograde: false,
      rashi: { index: idx, name: rashiNames[idx].kn, english: rashiNames[idx].english }
    };
  };
  const moonHouse = ((moonIdx - lagnaIdx + 12) % 12) + 1;
  return {
    ascendant: lagnaIdx * 30 + 15,
    lagnaRashi: {
      index: lagnaIdx,
      name: rashiNames[lagnaIdx].kn,
      english: rashiNames[lagnaIdx].english
    },
    moonSign: {
      index: moonIdx,
      name: rashiNames[moonIdx].kn,
      english: rashiNames[moonIdx].english
    },
    moonNakshatra: { index: 3, name: "Rohini", pada: 2 },
    moonPada: 2,
    planets: [
      makePlanet(PlanetName.Sun, overrides[PlanetName.Sun] ?? 10),
      makePlanet(PlanetName.Moon, moonHouse),
      makePlanet(PlanetName.Mars, overrides[PlanetName.Mars] ?? 4),
      makePlanet(PlanetName.Mercury, overrides[PlanetName.Mercury] ?? 11),
      makePlanet(PlanetName.Jupiter, overrides[PlanetName.Jupiter] ?? 5),
      makePlanet(PlanetName.Venus, overrides[PlanetName.Venus] ?? 7),
      makePlanet(PlanetName.Saturn, overrides[PlanetName.Saturn] ?? 10),
      makePlanet(PlanetName.Rahu, overrides[PlanetName.Rahu] ?? 3),
      makePlanet(PlanetName.Ketu, overrides[PlanetName.Ketu] ?? 9)
    ]
  } as unknown as KundliOutput;
}

describe("Stage B: Genuine Astronomical Timelines, Domain Readings, Fallbacks & Fact Guard", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  describe("1. Genuine Astonomical Aspect Math & Dynamic Timeline Calculation", () => {
    it("computes classical Parashari special Drishti accurately per planet", () => {
      // Mars in House 1 -> 1, 4, 7, 8
      expect(planetOccupiesOrAspectsHouse(PlanetName.Mars, 1, 4)).toBe(true);
      expect(planetOccupiesOrAspectsHouse(PlanetName.Mars, 1, 8)).toBe(true);
      expect(planetOccupiesOrAspectsHouse(PlanetName.Mars, 1, 5)).toBe(false);
      // Jupiter in House 1 -> 1, 5, 7, 9
      expect(planetOccupiesOrAspectsHouse(PlanetName.Jupiter, 1, 5)).toBe(true);
      expect(planetOccupiesOrAspectsHouse(PlanetName.Jupiter, 1, 9)).toBe(true);
      expect(planetOccupiesOrAspectsHouse(PlanetName.Jupiter, 1, 10)).toBe(false);
      // Saturn in House 1 -> 1, 3, 7, 10
      expect(planetOccupiesOrAspectsHouse(PlanetName.Saturn, 1, 3)).toBe(true);
      expect(planetOccupiesOrAspectsHouse(PlanetName.Saturn, 1, 10)).toBe(true);
      expect(planetOccupiesOrAspectsHouse(PlanetName.Saturn, 1, 5)).toBe(false);
    });

    it("produces chart-dependent timelines without hardcoded 98% or fixed clamps", async () => {
      const sA = makeSession({ dob: "1994-06-18", tob: "10:30", language: "en" });
      const sB = makeSession({ dob: "1991-02-04", tob: "04:15", language: "en" });
      const aA = await computeDevoteeKundli(sA);
      const aB = await computeDevoteeKundli(sB);

      const tMarA = calculateAstrologicalTimeline(aA.kundli, aA.ageYears, "MARRIAGE", "en");
      const tCarA = calculateAstrologicalTimeline(aA.kundli, aA.ageYears, "CAREER", "en");
      const tMarB = calculateAstrologicalTimeline(aB.kundli, aB.ageYears, "MARRIAGE", "en");

      for (const t of [tMarA, tCarA, tMarB]) {
        expect(t.probableAccuracyPercent).not.toBe(98);
        expect(t.probableAccuracyPercent).toBeGreaterThanOrEqual(64);
        expect(t.probableAccuracyPercent).toBeLessThanOrEqual(91);
        expect(t.maxMonths).toBeGreaterThan(t.minMonths);
        expect(t.bhavaNumber).toBeGreaterThanOrEqual(1);
        expect(t.guruHouseFromLagna).toBeGreaterThanOrEqual(1);
        expect(t.shaniHouseFromLagna).toBeGreaterThanOrEqual(1);
        expect(t.astrologicalRationale).not.toMatch(/98%|100% Confident/);
      }

      // Different domains/charts compute distinct coordinates and do not all collapse identically
      expect(tMarA.bhavaNumber).toBe(7);
      expect(tCarA.bhavaNumber).toBe(10);
      expect(`${tMarA.bhavaLordName}-${tMarA.bhavaLordPlacedHouse}`).not.toBe(
        `${tCarA.bhavaLordName}-${tCarA.bhavaLordPlacedHouse}-${tMarB.bhavaLordName}`
      );
    });

    it("builds zero-Latin, non-98% Indic timeline proofs across all 6 Indic languages", async () => {
      const indicLangs: ConsultationLanguage[] = ["kn", "hi", "te", "ta", "ml", "mr"];
      for (const lang of indicLangs) {
        const s = makeSession({ language: lang, name: "ಕಿರಣ್" });
        const astro = await computeDevoteeKundli(s);
        const tl = calculateAstrologicalTimeline(astro.kundli, astro.ageYears, "MARRIAGE", lang);

        const proof1 = buildDeterministicTimelineProofReading({
          session: s,
          question: "Why 2027?",
          topic: "MARRIAGE",
          timeline: tl,
          claimedYear: "2027"
        });
        const proof2 = buildFallbackTimelineProof(
          lang,
          makeFallbackCtx(s, "Why 2027?", {
            lagna: astro.lagnaName,
            rashi: astro.moonRashi,
            dasha: astro.currentDashaText,
            timeline: {
              ...tl,
              guruHouseFromLagna: tl.guruHouseFromLagna,
              shaniHouseFromLagna: tl.shaniHouseFromLagna
            },
            convIntel: {
              isAskingTiming: false,
              isSameTopicFollowUp: false,
              contextualBridge: "",
              isAskingProof: true,
              previousClaimedYear: "2027"
            }
          })
        );

        expect(proof1).toContain("2027");
        expect(proof1).not.toMatch(/[a-zA-Z]/);
        expect(proof1).not.toMatch(/[*#]|98%|೯೮%|९८%/);
        expect(proof2).not.toMatch(/[a-zA-Z]/);
        expect(proof2).not.toMatch(/[*#]|98%|೯೮%|९८%/);
      }
    });
  });

  describe("2. Chart-Wired Domain Builders, Gender Karakas & Age Guards", () => {
    it("respects Chara 4th vs Sthira 4th in Abroad settlement & strips ॥ banner on subsequent turns", async () => {
      // Aries Lagna (0) -> 4th is Cancer (3 = Chara). Put 9th lord Jupiter in 12th, 12th lord Jupiter in 12th -> strong abroad
      const charaAstro = await computeDevoteeKundli(makeSession({ language: "en" }));
      charaAstro.lagnaIdx = 0;
      charaAstro.lagnaName = "Mesha (Aries)";
      charaAstro.kundli = makeSyntheticKundli(0, 3, { [PlanetName.Jupiter]: 12 });

      const abroadFavorable = buildDeterministicAbroadSettlementReading(
        makeSession({ language: "en" }),
        "Can I settle permanently abroad in Canada?",
        charaAstro,
        [],
        false
      );
      expect(abroadFavorable).toMatch(/supports overseas|long-term residence abroad/i);
      expect(abroadFavorable).toContain("Shri Sacchidananda Ganeshaya Namaha");

      const abroadFollowup = buildDeterministicAbroadSettlementReading(
        makeSession({ language: "en" }),
        "What about Germany?",
        charaAstro,
        [],
        true
      );
      expect(abroadFollowup).not.toContain("Shri Sacchidananda Ganeshaya Namaha");

      // Simha Lagna (4) -> 4th is Scorpio (7 = Sthira) -> favors Swadesha
      const sthiraAstro = await computeDevoteeKundli(makeSession({ language: "en" }));
      sthiraAstro.lagnaIdx = 4;
      sthiraAstro.lagnaName = "Simha (Leo)";
      sthiraAstro.kundli = makeSyntheticKundli(4, 1);

      const abroadSwadesha = buildDeterministicAbroadSettlementReading(
        makeSession({ language: "en" }),
        "Can I settle permanently abroad?",
        sthiraAstro,
        [],
        false
      );
      expect(abroadSwadesha).toMatch(/Swadesha/i);
    });

    it("uses Jupiter (Bhartrukaraka) for female and Venus (Kalatrakaraka) for male in Marriage without hype or minor marriage promises", async () => {
      const fSess = makeSession({ gender: "female", language: "en", dob: "1996-03-15" });
      const mSess = makeSession({ gender: "male", language: "en", dob: "1996-03-15" });
      const minorSess = makeSession({ gender: "female", language: "kn", dob: "2011-05-10" });

      const fAstro = await computeDevoteeKundli(fSess);
      const mAstro = await computeDevoteeKundli(mSess);
      const minorAstro = await computeDevoteeKundli(minorSess);
      minorAstro.ageYears = 15;

      const fReading = buildDeterministicMarriageReading(fSess, "When will I get married?", fAstro);
      const mReading = buildDeterministicMarriageReading(mSess, "When will I get married?", mAstro);
      const minorReading = buildDeterministicMarriageReading(minorSess, "ನನ್ನ ಮದುವೆ ಯಾವಾಗ?", minorAstro);

      expect(fReading).toMatch(/Bhartrukaraka.*Jupiter|8th house/i);
      expect(mReading).toMatch(/Kalatrakaraka.*Venus/i);
      expect(fReading).not.toMatch(/85% to 90%|98%|100% Confident|20 to 180 days/);
      expect(mReading).not.toMatch(/85% to 90%|98%|100% Confident|20 to 180 days/);

      // Malayalam has zero slash pairs
      const mlReading = buildDeterministicMarriageReading(
        makeSession({ language: "ml", gender: "female" }),
        "വിവാഹം എപ്പോൾ?",
        fAstro
      );
      expect(mlReading).not.toContain("അവിവാഹിതനായി/അവിവാഹിതയായി");
      expect(mlReading).toContain("അവിവാഹിതയായി");

      // Minor safeguard
      expect(minorReading).toContain("೨೧");
      expect(minorReading).not.toMatch(/[a-zA-Z]/);
    });

    it("fixes Tamil male pregnancy bug in Santhana and wife-only assumption in BusinessVsJob", async () => {
      const maleTaSess = makeSession({ language: "ta", gender: "male", name: "கார்த்திக்" });
      const astro = await computeDevoteeKundli(maleTaSess);
      const santhanaTa = buildDeterministicSanthanaReading(maleTaSess, "குழந்தை பாக்கியம் எப்போது?", astro);
      expect(santhanaTa).not.toContain("கர்ப்பவதியாகி");
      expect(santhanaTa).toContain("தந்தையாகி");

      const bizTa = buildDeterministicBusinessVsJobReading(maleTaSess, "தொழிலா வேலையா?", astro);
      expect(bizTa).not.toContain("மனைவியின்");
      expect(bizTa).toContain("வாழ்க்கைத் துணை");
    });

    it("cites actual 6th lord house in LegalCase instead of falsely assuming Upachaya", async () => {
      const s = makeSession({ language: "en" });
      const astro = await computeDevoteeKundli(s);
      // Aries Lagna (0) -> 6th house Virgo ruled by Mercury; force Mercury into House 4 (Kendra, NOT Upachaya)
      astro.lagnaIdx = 0;
      astro.kundli = makeSyntheticKundli(0, 0, { [PlanetName.Mercury]: 4 });

      const legalText = buildDeterministicLegalCaseReading(s, "Will we win this court case?", astro);
      expect(legalText).toContain("House 4");
      expect(legalText).not.toContain("Upachaya");
    });

    it("detects GovtJob planetary alignments cleanly", async () => {
      const s = makeSession({ language: "en" });
      const astro = await computeDevoteeKundli(s);
      const govtText = buildDeterministicGovtJobReading(s, "Government job or private?", astro);
      expect(govtText).toContain("10th House");
    });
  });

  describe("3. Unified Parashari Gemstone Rules & Tula Isolation", () => {
    it("matches Parashari Lagna gemstones across all 12 Lagnas and avoids Diamond+Coral pairing", () => {
      const expectedChecks: Array<[number, RegExp, RegExp?]> = [
        [0, /Red Coral/i, /Diamond/i],
        [1, /Diamond.*Blue Sapphire/i, /Red Coral/i],
        [2, /Emerald/i, /Red Coral/i],
        [3, /Pearl.*Red Coral|Red Coral.*Pearl/i, /Diamond/i],
        [4, /Ruby.*Red Coral|Red Coral.*Ruby/i, /Diamond/i],
        [5, /Emerald/i, /Red Coral/i],
        [6, /Diamond.*Blue Sapphire/i, /Red Coral/i],
        [7, /Red Coral/i, /Diamond/i],
        [8, /Yellow Sapphire/i, /Diamond/i],
        [9, /Blue Sapphire.*Diamond/i, /Red Coral/i],
        [10, /Blue Sapphire.*Diamond/i, /Red Coral/i],
        [11, /Yellow Sapphire/i, /Diamond/i]
      ];
      for (const [lagnaIdx, mustMatch, mustNotMatch] of expectedChecks) {
        const fakeAstro = {
          lagnaIdx,
          kundli: makeSyntheticKundli(lagnaIdx, 0, { [PlanetName.Mars]: 4 })
        } as unknown as DevoteeKundliComputedData;
        const txt = getLagnaPrescribedGemstoneText(fakeAstro, "en");
        expect(txt).toMatch(mustMatch);
        if (mustNotMatch) expect(txt).not.toMatch(mustNotMatch);
      }
      // Undefined Lagna never prescribes Diamond blindly
      expect(getLagnaPrescribedGemstoneText(undefined, "en")).not.toMatch(/Diamond/i);
    });

    it("does NOT trigger Tula Pushparaga prohibition from session.place or moonRashi for Sagittarius Lagna", async () => {
      const sagSess = makeSession({
        language: "en",
        place: "Tula Nagar, Libra Road",
        dob: "1990-01-15",
        tob: "05:30"
      });
      const astro = await computeDevoteeKundli(sagSess);
      astro.lagnaIdx = 8; // Dhanu / Sagittarius Lagna (Yellow Sapphire is Lagna Lord!)
      astro.lagnaName = "Dhanu (Sagittarius)";
      astro.moonRashi = "Tula (Libra)"; // Moon in Libra must NOT trigger Libra Lagna Pushparaga ban!
      const rec = computeAstrologicalRecommendations(astro);

      const res = buildDeterministicGemstoneReading(
        sagSess,
        "Can I wear Yellow Sapphire (Pushparaga)?",
        astro,
        rec,
        false
      );
      expect(res).not.toContain("Pushparaga for Tula Prohibited");
      expect(res).toMatch(/Yellow Sapphire|Pushparaga/i);
    });

    it("strips ** markdown from Color/Number/DayDeity and removes ghee-lamp padding", async () => {
      const s = makeSession({ language: "kn" });
      const astro = await computeDevoteeKundli(s);
      const rec = computeAstrologicalRecommendations(astro);

      const col = buildDeterministicColorReading(s, "Lucky colors?", astro, rec, false);
      const num = buildDeterministicNumberReading(s, "Lucky number?", astro, rec, false);
      const day = buildDeterministicDayDeityReading(s, "Deity?", astro, rec, false);
      expect(col).not.toContain("**");
      expect(num).not.toContain("**");
      expect(day).not.toContain("**");

      const shortCheck = verifyAndHarmonizeWithPreviousAnswers({
        session: s,
        userQuestion: "ಧನ್ಯವಾದಗಳು",
        candidateAnswer: "ಶುಭವಾಗಲಿ, ಮುಂದುವರಿಯಿರಿ."
      });
      expect(shortCheck.harmonizedText).not.toContain("ತುಪ್ಪದ ದೀಪ");
    });
  });

  describe("4. 7-Language Fallbacks, Grammatical Gender, Closing Variety & Script Guards", () => {
    it("applies Hindi & Marathi grammatical gender accurately and rotates non-remedy closings across 5 variants", async () => {
      const hiFemale = makeSession({ language: "hi", gender: "female", name: "अनन्या", dob: "1996-02-10" });
      const mrFemale = makeSession({ language: "mr", gender: "female", name: "अनन्या", dob: "1996-02-10" });
      const hiNeutral = makeSession({ language: "hi", gender: "unspecified", name: "अनन्या", dob: "1996-02-10" });

      const hiAstro = await computeDevoteeKundli(hiFemale);
      const mrAstro = await computeDevoteeKundli(mrFemale);

      const resHiF = buildHindiFallbackReading(
        makeFallbackCtx(hiFemale, "मेरा करियर कैसा रहेगा?", {
          lagna: hiAstro.lagnaName,
          rashi: hiAstro.moonRashi,
          nakshatra: hiAstro.nakshatra,
          dasha: hiAstro.currentDashaText,
          tatva: "अग्नि",
          gana: "देव",
          turnVariant: 0
        })
      );
      const resMrF = buildMarathiFallbackReading(
        makeFallbackCtx(mrFemale, "माझ्या करिअरबद्दल सांगा", {
          lagna: mrAstro.lagnaName,
          rashi: mrAstro.moonRashi,
          nakshatra: mrAstro.nakshatra,
          dasha: mrAstro.currentDashaText,
          tatva: "अग्नि",
          gana: "देव",
          turnVariant: 0
        })
      );
      const resHiN = buildHindiFallbackReading(
        makeFallbackCtx(hiNeutral, "नौकरी में पदोन्नति कब होगी?", {
          lagna: hiAstro.lagnaName,
          rashi: hiAstro.moonRashi,
          nakshatra: hiAstro.nakshatra,
          dasha: hiAstro.currentDashaText,
          tatva: "अग्नि",
          gana: "देव",
          turnVariant: 0
        })
      );

      expect(resHiF).toContain("जन्मी हैं");
      expect(resHiF).not.toContain("जन्मे हैं");
      expect(resMrF).toContain("जन्मल्या आहात");
      expect(resMrF).not.toContain("जन्मला आहात");
      expect(resHiN).toContain("आपकी कुंडली");
      expect(resHiN).not.toContain("जन्मे हैं");

      // Unsolicited ghee lamp + Gokarna footer is absent across turn variants when remedyRequested is false
      for (let v = 0; v < 5; v++) {
        const out = buildEnglishFallbackReading(
          makeFallbackCtx(makeSession({ language: "en", gender: "male" }), "How is next year for my business?", {
            lagna: "Mesha (Aries)",
            rashi: "Vrishabha (Taurus)",
            nakshatra: "Rohini",
            dasha: "Jupiter Mahadasha",
            turnVariant: v,
            remedyRequested: false
          })
        );
        expect(out).not.toMatch(/cow-ghee lamp|Gokarna Mahabaleshwara/i);
      }

      // 5 distinct closings produce 5 distinct outputs
      const outputs = [0, 1, 2, 3, 4].map((v) =>
        buildEnglishFallbackReading(
          makeFallbackCtx(makeSession({ language: "en" }), "Tell me about my finances", {
            turnVariant: v
          })
        )
      );
      expect(new Set(outputs).size).toBe(5);
    });

    it("sanitizes prompt cleanly without broken empty quotes and catches mid-sentence vocatives & English leakage", () => {
      const sanitized = sanitizePromptForTargetLanguage(
        'Say "ಧನ್ಯವಾದಗಳು" gently (ಕನ್ನಡದಲ್ಲಿ - greet politely) without lecturing.',
        "en"
      );
      expect(sanitized).not.toContain('""');
      expect(sanitized).toContain("greet politely");
      expect(sanitized).not.toMatch(/[\u0C80-\u0CFF]/);

      // Strips mid-sentence child vocative while preserving 3rd-person infant health phrase
      const cleaned = guardAndCleanGeminiScript(
        "ನಿಮ್ಮ ಮಗುವಿನ ಆರೋಗ್ಯ ಉತ್ತಮವಾಗಿದೆ. ಚಿಂತಿಸಬೇಡಿ ಮಗುವೇ, ಮುಂದಿನ ತಿಂಗಳು ಶುಭವಿದೆ.",
        "kn"
      );
      expect(cleaned.sanitized).toContain("ಮಗುವಿನ ಆರೋಗ್ಯ");
      expect(cleaned.sanitized).not.toContain("ಮಗುವೇ");

      // Detects heavy English prose leakage in Kannada mode
      const leaked = guardAndCleanGeminiScript(
        "ನಿಮ್ಮ ಜಾತಕ ಚೆನ್ನಾಗಿದೆ. However according to cosmic planetary vibration your upcoming marriage transition period shows steady fortune.",
        "kn"
      );
      expect(leaked.ok).toBe(false);
    });
  });

  describe("5. Chart Fact Guard Validator (`validateResponseAgainstChartFacts`)", () => {
    it("catches wrong Lagna, prohibited gemstones, dual Diamond+Coral, minor marriage forecasts, and child vocatives", async () => {
      const s = makeSession({ language: "en", gender: "female", dob: "2011-05-10" });
      const astro = await computeDevoteeKundli(s);
      astro.lagnaIdx = 6; // Tula
      astro.lagnaName = "Tula (Libra)";
      astro.ageYears = 15;

      const check = validateResponseAgainstChartFacts({
        responseText:
          "Dear child, for **your Mesha Lagna**, wear Yellow Sapphire and Diamond and Red Coral together. Your marriage will definitely happen within 6 months.",
        session: s,
        astroData: astro
      });

      expect(check.ok).toBe(false);
      expect(check.mismatches).toContain("markdown_artifacts_present");
      expect(check.mismatches).toContain("child_vocative_leak");
      expect(check.mismatches).toContain("wrong_lagna_claimed:0");
      expect(check.mismatches).toContain("prohibited_gemstone_recommended:yellow_sapphire");
      expect(check.mismatches).toContain("prohibited_gemstone_recommended:red_coral");
      expect(check.mismatches).toContain("dual_diamond_red_coral_prohibited");
      expect(check.mismatches).toContain("minor_marriage_forecast");
      expect(check.cleanedText).not.toContain("Dear child");
      expect(check.cleanedText).not.toContain("**");
    });
  });
});
