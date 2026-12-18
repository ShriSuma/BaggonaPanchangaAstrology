import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { calculateKundli } from "../core/KundliEngine";
import { PlanetName, type KundliInput } from "../core/AstroTypes";
import { buildAstrologyDataJSON } from "../comic/astrologyEngineWrapper";
import {
  analyzeTopFourChartDrivers,
  auditSentenceAstrologyAccuracy,
  buildStrictHouseAndRetrogradeTables,
  buildUniqueFiveYearRoadmap,
  countFearMongeringTerms,
  getVerifiedNakshatraTree,
  measurePairwiseSimilarity,
  NAVAGRAHA_BEEJA_MANTRAS_7L,
} from "../astrology/predictionRules";
import {
  compute5YearMasterPrediction,
  getNakshatraVriksha,
} from "../features/fiveYearPrediction/fiveYearPredictionEngine";
import { resolveComicEditionPages } from "../comic/schemas";
import { generateAuditedCinemaScreenplayPackage } from "../comic/storyboardService";
import {
  HERO_LECTURING_GURUJI_RX,
  auditAndPolishFeatureScreenplay,
} from "../comic/screenplay/screenplayAuditor";
import { auditChoreographerCompliance } from "../comic/panelChoreographer";
import { auditScriptPurity7L } from "../comic/localizationGuard";
import { resolvePaintedAvatarAssetDir } from "../comic/characterDna";
import { generateAllComicPanelImages } from "../comic/panelImageService";
import type { MasterReferenceBundle } from "../comic/characterSheetService";
import {
  exportComicBookPdfAndShareCard,
  isPlaywrightBrowserAvailable,
  renderComicHtmlDocument,
} from "../comic/pdfExportService";

const VINAYAK_INPUT: KundliInput = {
  name: "Vinayak Keremarkande",
  birthDate: "1991-09-16",
  birthTime: "08:55",
  latitude: 14.5479,
  longitude: 74.3188,
  gender: "Male",
  maritalStatus: "Married",
};

const BANNED_NAME_LEAK_RX = /\b(arun|ravi|ramesh|suresh)\b|ಅರುಣ್|अरुन|अरुण/i;

async function makeOfflineTestRefs(): Promise<MasterReferenceBundle> {
  const mkRef = async (role: "hero" | "guruji", r: number, g: number, b: number) => {
    const buffer = await sharp({
      create: {
        width: 256,
        height: 256,
        channels: 3,
        background: { r, g, b },
      },
    })
      .jpeg({ quality: 82 })
      .toBuffer();
    return {
      role,
      buffer,
      mimeType: "image/jpeg" as const,
      dataUrl: `data:image/jpeg;base64,${buffer.toString("base64")}`,
      source: "internal:open-studio" as const,
    };
  };

  return {
    heroRef: await mkRef("hero", 40, 62, 110),
    guruRef: await mkRef("guruji", 145, 92, 34),
    imageModelUsed: "open-studio-fallback-deterministic",
    providerUsed: "internal:open-studio",
  };
}

describe("Phase 5 Master Upgrade Pre-PDF QA Gate (Vinayak KN + EN)", () => {
  const kundli = calculateKundli(VINAYAK_INPUT, { ayanamsaModel: "lahiri" });
  const astrologyKn = buildAstrologyDataJSON({
    input: VINAYAK_INPUT,
    kundli,
    language: "kn",
    birthPlace: "Gokarna, Karnataka",
  });
  const astrologyEn = buildAstrologyDataJSON({
    input: VINAYAK_INPUT,
    kundli,
    language: "en",
    birthPlace: "Gokarna, Karnataka",
  });

  it("1. Prediction Rule Engine: enforces exact natal houses, Yogakaraka Shasha Yoga, 5 unique years, and zero fear-mongering", () => {
    const tables = buildStrictHouseAndRetrogradeTables({
      astrology: astrologyKn,
      kundli,
    });

    // Vinayak: Tula Lagna (6), Moon/Rahu in Dhanussu (3rd house), Saturn in Makara (4th house, Retrograde),
    // Venus in Karkataka (10th house), Sun/Mercury/Jupiter in Simha (11th house), Mars in Kanya (12th house).
    expect(tables.lagnaRashiIndex).toBe(6);
    expect(tables.natalHouseByPlanet[PlanetName.Rahu].natalHouseFromLagna).toBe(3);
    expect(tables.natalHouseByPlanet[PlanetName.Moon].natalHouseFromLagna).toBe(3);
    expect(tables.natalHouseByPlanet[PlanetName.Saturn].natalHouseFromLagna).toBe(4);
    expect(tables.natalHouseByPlanet[PlanetName.Saturn].isRetrograde).toBe(true);
    expect(tables.natalHouseByPlanet[PlanetName.Venus].natalHouseFromLagna).toBe(10);
    expect(tables.natalHouseByPlanet[PlanetName.Sun].natalHouseFromLagna).toBe(11);
    expect(tables.natalHouseByPlanet[PlanetName.Mercury].natalHouseFromLagna).toBe(11);
    expect(tables.natalHouseByPlanet[PlanetName.Jupiter].natalHouseFromLagna).toBe(11);
    expect(tables.natalHouseByPlanet[PlanetName.Mars].natalHouseFromLagna).toBe(12);

    // Yogakaraka + Stellium + Moon-Rahu Psychology synthesis
    const drivers = analyzeTopFourChartDrivers(astrologyKn, tables);
    expect(drivers.lagnaLord.planet).toBe(PlanetName.Venus);
    expect(drivers.lagnaLord.house).toBe(10);
    expect(drivers.yogakaraka.planet).toBe(PlanetName.Saturn);
    expect(drivers.yogakaraka.house).toBe(4);
    expect(drivers.yogakaraka.isPanchamahapurusha).toBe(true);
    expect(drivers.stelliums.some((s) => s.house === 11 && s.planets.length >= 3)).toBe(true);

    // Retrograde lock rejects claiming Sun/Venus are retrograde; accepts Saturn
    const retroFalseAudit = auditSentenceAstrologyAccuracy(
      "Retrograde Venus causes delays in house 10.",
      tables
    );
    expect(retroFalseAudit.retrogradeViolations.length).toBeGreaterThan(0);

    const wrongHouseAudit = auditSentenceAstrologyAccuracy(
      "Rahu is placed in house 2 causing disturbance.",
      tables
    );
    expect(wrongHouseAudit.houseViolations.length).toBeGreaterThan(0);

    // Sacred Nakshatra Tree (Moola = index 18 -> Raala / Dhupada Mara, NEVER Atti)
    const moolaVriksha = getNakshatraVriksha(18, "kn");
    const moolaVerifiedKn = getVerifiedNakshatraTree(18, "kn");
    expect(moolaVriksha.vrikshaName).toContain("ಧೂಪದ ಮರ");
    expect(moolaVriksha.vrikshaName).not.toContain("ಅತ್ತಿ");
    expect(moolaVerifiedKn).toContain("ಧೂಪದ ಮರ");
    expect(astrologyKn.analysis.nakshatraTree).toContain("ಧೂಪದ ಮರ");
    expect(astrologyKn.analysis.nakshatraTree).not.toContain("ಅತ್ತಿ");

    // Beeja Mantra syllable completeness check (Ketu in Kannada has full "ಓಂ ಸ್ರಾಂ ಸ್ರೀಂ ಸ್ರೌಂ ಸಃ ಕೇತವೇ ನಮಃ")
    expect(NAVAGRAHA_BEEJA_MANTRAS_7L.Ketu.kn).toBe("ಓಂ ಸ್ರಾಂ ಸ್ರೀಂ ಸ್ರೌಂ ಸಃ ಕೇತವೇ ನಮಃ");
    for (const graha of Object.keys(NAVAGRAHA_BEEJA_MANTRAS_7L)) {
      expect(NAVAGRAHA_BEEJA_MANTRAS_7L[graha]!.kn.length).toBeGreaterThan(8);
      expect(NAVAGRAHA_BEEJA_MANTRAS_7L[graha]!.en.length).toBeGreaterThan(8);
    }

    // 5-Year Prediction Engine: zero Bandhana / fear-mongering on Vinayak + unique descriptions + calibrated score
    const fiveYearReport = compute5YearMasterPrediction(
      kundli,
      VINAYAK_INPUT.birthDate,
      VINAYAK_INPUT.birthTime,
      "kn",
      VINAYAK_INPUT.name,
      2026
    );
    expect(fiveYearReport.years.length).toBe(5);
    let fearCountEngine = 0;
    for (const yr of fiveYearReport.years) {
      expect(yr.isBandhanaRisk).not.toBe(true);
      const yrBlob = [
        yr.headline,
        yr.shaniGocharaText,
        yr.guruGocharaText,
        yr.turningPointSeason,
        yr.goldenOpportunityWindow,
        yr.cautionAndGuidance,
        ...yr.whatToExpect,
      ].join(" ");
      fearCountEngine += countFearMongeringTerms(yrBlob).length;
    }
    expect(fearCountEngine).toBe(0);
    // Caution year 2026-2027 calibrated (55..75 range, NEVER 30%)
    expect(fiveYearReport.years[0]!.vitalityScore).toBeGreaterThanOrEqual(55);

    // Pairwise uniqueness across 5 comic roadmap years (< 0.40 similarity)
    const roadmapKn = buildUniqueFiveYearRoadmap({
      astrology: astrologyKn,
      kundli,
      baseYear: 2026,
    });
    expect(roadmapKn.length).toBe(5);
    for (let i = 0; i < roadmapKn.length; i += 1) {
      for (let j = i + 1; j < roadmapKn.length; j += 1) {
        const sim = measurePairwiseSimilarity(
          `${roadmapKn[i]!.theme} ${roadmapKn[i]!.keyOpportunity} ${roadmapKn[i]!.caution} ${roadmapKn[i]!.oneLineActionRule}`,
          `${roadmapKn[j]!.theme} ${roadmapKn[j]!.keyOpportunity} ${roadmapKn[j]!.caution} ${roadmapKn[j]!.oneLineActionRule}`
        );
        expect(sim).toBeLessThan(0.4);
      }
    }
  });

  it("2. Default Edition is 24 pages, Deluxe 37 supported, age-35 Hero DNA & zero double-Guruji asset leak", () => {
    expect(resolveComicEditionPages()).toBe(24);
    expect(resolveComicEditionPages(37)).toBe(37);
    expect(resolveComicEditionPages(undefined, [1, 2, 37])).toBe(37);

    // Age 35 male avatar must map to vibrant mid-30s pool (no grey-haired older bracket)
    const age35Pool = resolvePaintedAvatarAssetDir(35, "male", "vinayak_seed");
    expect(["ava_19_gents_surya", "ava_20_gents_agni", "ava_ya_m3"]).toContain(age35Pool.avatarDir);

    // Zero zodiac_scene.webp double-Guruji backdrop in openStudioFallbackRenderer.ts
    const rendererSource = fs.readFileSync(
      path.join(process.cwd(), "src/comic/providers/openStudioFallbackRenderer.ts"),
      "utf8"
    );
    expect(rendererSource).not.toContain('"scenes/zodiac_scene.webp"');
    expect(rendererSource).not.toContain('"pandit/zodiac_scene.webp"');
  });

  it("3. Generates Vinayak KN (24p & 37p) and EN (24p) with ZERO QA violations & renders real 24-page Proof PDF via Playwright", async () => {
    const pkg24Kn = await generateAuditedCinemaScreenplayPackage({
      astrology: astrologyKn,
      allowLlmSceneRepair: false,
      editionPages: 24,
    });
    const pkg37Kn = await generateAuditedCinemaScreenplayPackage({
      astrology: astrologyKn,
      allowLlmSceneRepair: false,
      editionPages: 37,
    });
    const pkg24En = await generateAuditedCinemaScreenplayPackage({
      astrology: astrologyEn,
      allowLlmSceneRepair: false,
      editionPages: 24,
    });

    expect(pkg24Kn.script.pages.length).toBe(24);
    expect(pkg37Kn.script.pages.length).toBe(37);
    expect(pkg24En.script.pages.length).toBe(24);

    // Verify independent screenplay auditor passes cleanly on KN & EN
    for (const [label, pkg, ast] of [
      ["24p-KN", pkg24Kn, astrologyKn],
      ["37p-KN", pkg37Kn, astrologyKn],
      ["24p-EN", pkg24En, astrologyEn],
    ] as const) {
      const reAudit = await auditAndPolishFeatureScreenplay({
        astrology: ast,
        ledger: pkg.ledger,
        bible: pkg.bible,
        screenplay: pkg.screenplay,
        heroFirstName: pkg.script.heroName,
        sessionEntropySeed: pkg.script.characterDNA.sessionEntropySeed,
        allowLlmSceneRepair: false,
      });

      expect(reAudit.report.wrongHouseReferenceCount, `${label} wrongHouseReferenceCount`).toBe(0);
      expect(reAudit.report.retrogradeMismatchCount, `${label} retrogradeMismatchCount`).toBe(0);
      expect(reAudit.report.fearMongeringTermCount, `${label} fearMongeringTermCount`).toBe(0);
      expect(reAudit.report.wrongHeroNameLeakCount, `${label} wrongHeroNameLeakCount`).toBe(0);
      expect(reAudit.report.speakerRoleDirectionViolations, `${label} speakerRoleDirectionViolations`).toBe(0);
      expect(reAudit.report.narrationCopiedIntoDialogueCount, `${label} narrationCopiedIntoDialogueCount`).toBe(0);
      expect(reAudit.report.brokenIndicFragmentCount, `${label} brokenIndicFragmentCount`).toBe(0);

      // Choreographer compliance
      const choreo = auditChoreographerCompliance(pkg.script.pages);
      expect(choreo.speakerMissingFromPanelCount, `${label} speakerMissing`).toBe(0);
      expect(choreo.bubbleTailWrongSideCount, `${label} bubbleTailWrongSide`).toBe(0);
      expect(choreo.violations, `${label} choreographer violations`).toEqual([]);

      // Localization & broken Indic integrity guard
      const purity = auditScriptPurity7L(pkg.script);
      expect(purity.bannedPlaceholderNameCount, `${label} placeholder leaks`).toBe(0);
      expect(purity.fearMongeringTermCount, `${label} fear terms`).toBe(0);
      expect(purity.brokenIndicFragmentCount, `${label} broken Indic`).toBe(0);
      expect(purity.foreignScriptLeakCount, `${label} foreign script`).toBe(0);

      // Blank cover Issue # check (must include at least 3 digits, NEVER bare "#")
      expect(pkg.script.issueNumber, `${label} issueNumber`).toMatch(/^#[\d೦-೯०-९௦-௯౦-౯൦-൯]{3,}$/);

      // Interior 50/50 split / single-splash limit <= 1 & living Navagraha panels >= 8
      const interiorSingleSplashPages = pkg.script.pages.filter(
        (p) =>
          p.pageNumber > 1 &&
          p.pageNumber < pkg.script.pages.length &&
          p.layoutTemplate === "full_splash_panel"
      ).length;
      expect(interiorSingleSplashPages, `${label} interior single splash`).toBeLessThanOrEqual(1);

      let livingNavagrahaPanels = 0;
      let heroLecturingGurujiCount = 0;
      let bannedLeakCount = 0;
      let fearCountScript = 0;

      for (const page of pkg.script.pages) {
        for (const panel of page.panels) {
          if (panel.astroVisuals.hasCosmicManifestation && panel.astroVisuals.activeGrahas.length > 0) {
            livingNavagrahaPanels += 1;
          }
          if (panel.narrationBox?.text) {
            if (BANNED_NAME_LEAK_RX.test(panel.narrationBox.text)) bannedLeakCount += 1;
            fearCountScript += countFearMongeringTerms(panel.narrationBox.text).length;
          }
          for (const b of panel.dialogues) {
            if (BANNED_NAME_LEAK_RX.test(b.text) || BANNED_NAME_LEAK_RX.test(b.speaker)) {
              bannedLeakCount += 1;
            }
            fearCountScript += countFearMongeringTerms(b.text).length;
            if (b.speakerRole === "hero" && HERO_LECTURING_GURUJI_RX.test(b.text)) {
              heroLecturingGurujiCount += 1;
            }
          }
        }
      }

      expect(livingNavagrahaPanels, `${label} living Navagraha panels`).toBeGreaterThanOrEqual(8);
      expect(heroLecturingGurujiCount, `${label} Hero lecturing Guruji`).toBe(0);
      expect(bannedLeakCount, `${label} wrong name leak`).toBe(0);
      expect(fearCountScript, `${label} fear terms in script`).toBe(0);
    }

    // Generate all 24 pages of panel images (offline deterministic mode for test speed + SHA-256 + sharp dHash checks)
    const refs = await makeOfflineTestRefs();
    const imgSummary = await generateAllComicPanelImages({
      script: pkg24Kn.script,
      refs,
      deadlineAtMs: Date.now() - 1000,
    });
    expect(imgSummary.uniquenessAudit.duplicateImageCount).toBe(0);
    expect(imgSummary.uniquenessAudit.perceptualNearCloneCollisions).toBe(0);
    expect(imgSummary.uniquenessAudit.uniqueSha256Count).toBe(imgSummary.totalPanelsRendered);

    // HTML DOM check: Speaker dock binding, Panchabhuta icons, unclipped 5-year cards
    const html24 = renderComicHtmlDocument({ script: pkg24Kn.script, astrology: astrologyKn });
    expect(html24).toContain('aria-label="fire"');
    expect(html24).toContain('aria-label="earth"');
    expect(html24).toContain('aria-label="air"');
    expect(html24).toContain('aria-label="water"');
    expect(html24).toContain("five-year-card");
    // Ensure speech bubbles never drop speaker-role or bubble-pos metadata in rendered HTML
    expect(html24).toContain("data-speaker-role=");
    expect(html24).toContain("data-bubble-pos=");

    // Run real Playwright PDF Export + DOM Layout Guard & save Proof PDF if Playwright is available
    const pwAvailable = await isPlaywrightBrowserAvailable();
    expect(pwAvailable).toBe(true);
    const pdfRes = await exportComicBookPdfAndShareCard({
      script: pkg24Kn.script,
      astrology: astrologyKn,
      strictLayoutGuard: true,
    });

    expect(pdfRes.pageCount).toBe(24);
    expect(pdfRes.layoutGuard.remainingOverlaps).toBe(0);
    expect(pdfRes.layoutGuard.remainingClippedElements).toBe(0);
    expect(pdfRes.layoutGuard.truncatedEllipsisCards).toBe(0);
    expect(pdfRes.layoutGuard.headerEllipsisTruncations).toBe(0);
    expect(pdfRes.pdfBuffer.subarray(0, 5).toString("utf8")).toBe("%PDF-");

    const proofDir = "/tmp/baggona_qa";
    fs.mkdirSync(proofDir, { recursive: true });
    const proofPdfPath = path.join(proofDir, "Vinayak_Keremarkande_24Page_Proof_KN.pdf");
    fs.writeFileSync(proofPdfPath, pdfRes.pdfBuffer);
    expect(fs.statSync(proofPdfPath).size).toBeGreaterThan(50_000);
  }, 60_000);
});
