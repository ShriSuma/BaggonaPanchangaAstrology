import { describe, expect, it } from "vitest";
import { buildAstrologyDataJSON } from "../comic/astrologyEngineWrapper";
import { auditAndPolishFeatureScreenplay } from "../comic/screenplay/screenplayAuditor";
import {
  convertFeatureScreenplayToStoryboardBatch,
  generateThreeActFeatureScreenplay,
} from "../comic/screenplay/screenplayWriter";
import {
  buildAstrologyFactLedger,
  generateCinemaStoryBible,
  resolveCinemaDirectingTone,
} from "../comic/screenplay/storyBibleEngine";

describe("Cinema-Grade Screenplay & Film-Director Engine", () => {
  it("calibrates cinema genre & tone across Child, Youth, Adult, and Elder brackets", () => {
    expect(resolveCinemaDirectingTone(8, "female").id).toBe("child_wonder_adventure");
    expect(resolveCinemaDirectingTone(19, "male").id).toBe("youth_coming_of_age");
    expect(resolveCinemaDirectingTone(38, "male").id).toBe("adult_cinema_drama");
    expect(resolveCinemaDirectingTone(67, "female").id).toBe("elder_legacy_epic");
  });

  it("produces 100% fact-covered, zero-duplicate, motif-linked 3-Act screenplay for Child Kannada & Adult English profiles", async () => {
    const childAstro = buildAstrologyDataJSON({
      input: {
        name: "Sanchiti Gowda",
        birthDate: "2019-06-14",
        birthTime: "07:45",
        latitude: 12.9716,
        longitude: 77.5946,
        gender: "Female",
      },
      language: "kn",
      birthPlace: "Bengaluru",
    });

    const adultAstro = buildAstrologyDataJSON({
      input: {
        name: "Manoj Kulkarni",
        birthDate: "1989-02-18",
        birthTime: "06:20",
        latitude: 12.2958,
        longitude: 76.6394,
        gender: "Male",
      },
      language: "en",
      birthPlace: "Mysuru",
    });

    for (const [astrology, rawName] of [
      [childAstro, "Sanchiti Gowda"],
      [adultAstro, "Manoj Kulkarni"],
    ] as const) {
      const ledger = buildAstrologyFactLedger(astrology);
      expect(ledger.identity.heroToken).toBe("{{HERO_NAME}}");
      expect(ledger.facts.length).toBeGreaterThanOrEqual(10);

      const outboundPrompts: string[] = [];
      const bibleRes = await generateCinemaStoryBible({
        astrology,
        ledger,
        heroFirstName: astrology.user.name.split(/\s+/)[0] || "Hero",
        userPiiProfile: {
          name: astrology.user.name,
          rawName,
          birthDate: astrology.user.birthDate,
          birthTime: astrology.user.birthTime,
          birthPlace: astrology.user.birthPlace,
          phone: "+91 9845098450",
          email: "private@example.com",
        },
        sessionEntropySeed: "test-seed-cinema",
        geminiClientOverride: null,
        onOutboundAnonymized: ({ systemPrompt, userPrompt }) => {
          outboundPrompts.push(`${systemPrompt}\n${userPrompt}`);
        },
      });

      const screenplay = await generateThreeActFeatureScreenplay({
        astrology,
        ledger,
        bible: bibleRes.bible,
        heroFirstName: astrology.user.name.split(/\s+/)[0] || "Hero",
        sessionEntropySeed: "test-seed-cinema",
        geminiClientOverride: null,
      });
      expect(screenplay.scenes).toHaveLength(18);

      const audited = await auditAndPolishFeatureScreenplay({
        screenplay,
        astrology,
        ledger,
        bible: bibleRes.bible,
        heroFirstName: astrology.user.name.split(/\s+/)[0] || "Hero",
        sessionEntropySeed: "test-seed-cinema",
        allowLlmSceneRepair: false,
      });

      expect(audited.report.factCoveragePercent).toBe(100);
      expect(audited.report.missingFacts).toBe(0);
      expect(audited.report.contradictions).toBe(0);
      expect(audited.report.pageABDuplicateDialogueCount).toBe(0);
      expect(audited.report.formulaicQAOpeningsDetected).toBe(0);
      expect(audited.report.cliffhangerMismatchCount).toBe(0);
      expect(audited.report.motifProgressionVerified).toBe(true);
      expect(audited.report.foreignScriptLeaks).toBe(0);
      expect(audited.report.unlocalizedEnglishLeaks).toBe(0);
      expect(audited.report.passed).toBe(true);

      const converted = convertFeatureScreenplayToStoryboardBatch(audited.screenplay, bibleRes.bible);
      expect(converted.chapters).toHaveLength(18);

      for (const promptText of outboundPrompts) {
        expect(promptText).not.toContain("+91 9845098450");
        expect(promptText).not.toContain("private@example.com");
      }
    }
  }, 30_000);
});
