import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Compiler } from "inkjs/full";
import tracery from "tracery-grammar";
import * as GeminiEngine from "../core/GeminiEngine";
import { calculateKundli } from "../core/KundliEngine";
import type { KundliInput } from "../core/AstroTypes";
import { resolveDevoteeDisplayName } from "../utils/transliterator";
import {
  AVATARA_ROSTER_30,
  AVATARA_ROSTER_120,
  COMIC_LAYOUTS,
  ComicBookViewer,
  ComicCosmicLoader,
  ComicMangaStage,
  ComicNarrationPrologue,
  ComicPageDiagram,
  ComicPanel,
  ComicStoryModal,
  ComicStoryPdfTemplate,
  auditExternalInputCompleteness,
  buildAstrologyComicBook,
  convertStoryNarrationToComic,
  generateFreshStoryComicAsync,
  getAuthorPoolForAgeGender,
  getAvatara120PoolForProfile,
  normalizeComicGender,
  resetHeroMonitorLedger,
  resolvePersonalizedAvatar,
  resolveSuperheroArchetype,
  selectComicLayout,
  validateAndHealComicBookWithZod,
} from "../features/comic";
import { AstrologyDataJSONSchema, ComicBookScriptSchema } from "../comic/schemas";
import { buildAstrologyDataJSON } from "../comic/astrologyEngineWrapper";
import { buildCharacterDNA, LOCKED_MASTER_ART_STYLE_PROMPT } from "../comic/characterDna";
import {
  buildLocalizedInkingProgressMessage,
  getAllowedActiveGrahasForChart,
  NAVAGRAHA_VISUAL_BLUEPRINTS,
  resolveChapterRealGrahas,
} from "../comic/cosmicAstroVisualsEngine";
import { ComicEmotionSchema, EMOTION_ACTING_REGISTRY, formatEmotionActingForPrompt } from "../comic/emotionActingEngine";
import { deriveKundaliHeroIdentity } from "../comic/heroIdentityService";
import { ComicBookRenderer, WhatsAppShareCardView } from "../comic/ComicBookRenderer";
import { FamilyBundleUpsellModal } from "../comic/FamilyBundleUpsellModal";
import { ComicPreviewFlipCard } from "../comic/ComicPreviewFlipCard";
import { buildFamilyReferralUrl } from "../comic/comicStreamClient";
import { enforceBookChoreographyDiversity } from "../comic/storyboardService";
import { verifyAndAutoHealBookUniqueness } from "../comic/uniquenessGuard";
import { auditScriptPurity7L, sanitizeScriptLocalization7L, UI_LABELS_7L } from "../comic/localizationGuard";
import { applyPanelChoreographerAcrossBook, auditChoreographerCompliance } from "../comic/panelChoreographer";
import { classifyProviderFailure, isProviderCircuitOpen, resetAllCircuitBreakers, tripProviderCircuit } from "../comic/providers/circuitBreaker";
import { scrubPIIForImagePrompt, detectRemainingPii, redactSecrets } from "../comic/security/piiScrubber";
import { validateSafeProviderUrl } from "../comic/security/safeFetch";
import { escapeHtml, sanitizeDataImageUri } from "../comic/pdfExportService";
import { readVerifiedSignedArtifact, saveSignedArtifact } from "../comic/security/artifactCache";
import * as optionalSharpMod from "../comic/security/optionalSharp";
import { renderOpenStudioComicPanel } from "../comic/providers/openStudioFallbackRenderer";
import { RASHI_7L as MASTER_RASHI_7L, GRAHA_7L as MASTER_GRAHA_7L, NAKSHATRA_7L as MASTER_NAKSHATRA_7L } from "../services/sampoornaMaster25Locale7L";
import { RASHI_7L as ANTARANGA_RASHI_7L, GRAHA_7L as ANTARANGA_GRAHA_7L, NAKSHATRA_7L as ANTARANGA_NAKSHATRA_7L } from "../features/hotelSecret/antarangaLocaleMaps";
import sharp from "sharp";

describe("Baggona Collector Graphic Novel & Hybrid Comic Suite", () => {

  it("selects ai-comic-factory layouts cleanly based on panel counts", () => {
    expect(selectComicLayout(3, 0)).toBe("hero-top-3");
    expect(selectComicLayout(3, 1)).toBe("wide-finale-3");
    expect(selectComicLayout(4, 0)).toBe("asymmetric-4");
    expect(selectComicLayout(4, 1)).toBe("grid-2x2");
    expect(selectComicLayout(6, 0)).toBe("story-6");
    expect(COMIC_LAYOUTS["asymmetric-4"].slotClasses).toHaveLength(4);
  });

  it("converts English and Kannada astrology narration into multi-panel comic books", () => {
    const knBook = convertStoryNarrationToComic({
      title: "ಮುಂದಿನ ೫ ವರ್ಷದ ಭವಿಷ್ಯ ಕಥೆ",
      subtitle: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ವಿಶೇಷ",
      seekerName: "ಪ್ರಮೋದ್",
      seekerGender: "M",
      rashiLabel: "ವೃಷಭ ರಾಶಿ",
      nakshatraLabel: "ರೋಹಿಣಿ",
      language: "kn",
      narration: [
        "ಗುರು ಗ್ರಹದ ಅನುಕೂಲದಿಂದ ಈ ವರ್ಷ ವೃತ್ತಿ ಮತ್ತು ಧನಲಾಭದಲ್ಲಿ ಶುಭ ಯೋಗವಿದೆ. ಹೊಸ ಯೋಜನೆಗಳಿಗೆ ಉತ್ತಮ ಕಾಲ.",
        "ಶನಿ ಗೋಚರದ ಕಾರಣದಿಂದ ಕೆಲವು ಕೆಲಸಗಳಲ್ಲಿ ನಿಧಾನ ಮತ್ತು ಜಾಗರೂಕತೆ ಅಗತ್ಯ. ತಾಳ್ಮೆಯಿಂದ ಮುಂದುವರಿಯಿರಿ.",
        "ಶುಭ ದಿನಗಳಲ್ಲಿ ದೀಪಾರಾಧನೆ ಮತ್ತು ಗುರು ಸ್ಮರಣೆಯಿಂದ ಯಶಸ್ಸು ಖಚಿತ.",
      ],
    });

    expect(knBook.pages.length).toBe(1);
    expect(knBook.pages[0]!.panels).toHaveLength(3);
    expect(knBook.pages[0]!.panels[0]!.sfxBadge).toContain("Shubha Yoga");
    expect(knBook.pages[0]!.panels[1]!.scene).toBe("karmic-storm");
    expect(knBook.pages[0]!.panels[0]!.bubble?.text).toContain("ಹೊಸ ಯೋಜನೆಗಳಿಗೆ");
  });

  it("renders ComicPanel and ComicBookViewer with Indic speech bubbles and mode toggle", () => {
    const book = convertStoryNarrationToComic({
      title: "Future Astrology Story",
      seekerName: "Ananya",
      seekerGender: "F",
      language: "en",
      narration: [
        "Jupiter enters an auspicious house bringing success and growth.",
        "Saturn asks for patience and careful planning before major steps.",
        "By year end, harmony and fortune shine across family life.",
      ],
    });

    render(<ComicBookViewer book={book} defaultMode="strip" />);

    expect(screen.getAllByText("Future Astrology Story").length).toBeGreaterThan(0);
    expect(screen.getByText(/Jupiter enters an auspicious house/i)).toBeTruthy();

    // Switch to interactive Flip Book mode powered by react-pageflip
    const flipButton = screen.getByRole("button", { name: /Flip Book/i });
    fireEvent.click(flipButton);
    expect(screen.getByRole("button", { name: /Next →/i })).toBeTruthy();
  });

  it("renders standalone ComicPanel with thought bubble and companion character", () => {
    const { container } = render(
      <ComicPanel
        language="kn"
        panelNumber={1}
        panel={{
          id: "p1",
          caption: "ನಕ್ಷತ್ರ ದರ್ಶನ",
          scene: "nakshatra-night",
          sfxBadge: "✨ ಗುರು ಬಲ!",
          leadCharacter: { cast: "pandit", emotion: "smile", pose: "pointingup" },
          companionCharacter: { cast: "devi", emotion: "curious", pose: "handsfolded" },
          bubble: {
            speaker: "ಗುರೂಜಿ",
            text: "ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಶುಭ ಯೋಗವಿದೆ.",
            type: "thought",
          },
        }}
      />
    );

    expect(container.querySelectorAll("img").length).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll("svg").length).toBeLessThanOrEqual(2);
    expect(screen.getByText("ನಿಮ್ಮ ಜಾತಕದಲ್ಲಿ ಶುಭ ಯೋಗವಿದೆ.")).toBeTruthy();
    expect(screen.getByText("✨ ಗುರು ಬಲ!")).toBeTruthy();
  });

  it("compiles and runs age/gender branching scripts with inkjs and deterministic tracery-grammar", () => {
    const story = new Compiler(
      'VAR age = 10\nVAR gender = "Female"\n{age < 13: Young Star | Wise Seeker} ({gender}) begins the journey.\n-> END'
    ).Compile();
    const output = story.ContinueMaximally().trim();
    expect(output).toBe("Young Star (Female) begins the journey.");

    tracery.setRng(() => 0);
    const grammar = tracery.createGrammar({
      origin: ["#hook# #seeker# steps under the Nakshatra sky!"],
      hook: ["Look closely!"],
      seeker: ["Ananya"],
    });
    grammar.addModifiers(tracery.baseEngModifiers);
    expect(grammar.flatten("#origin#")).toBe("Look closely! Ananya steps under the Nakshatra sky!");
  });

  it("assigns age- and gender-authentic avatars with distinct IDs across 10+ different people", () => {
    const profiles = [
      { name: "Aarav", birthDate: "2020-04-10", birthTime: "07:15", ageYears: 6, gender: "Male", rashiIndex: 0, nakshatraIndex: 1 },
      { name: "Diya", birthDate: "2018-09-22", birthTime: "10:05", ageYears: 8, gender: "Female", rashiIndex: 3, nakshatraIndex: 7 },
      { name: "Rohan", birthDate: "2009-01-19", birthTime: "16:30", ageYears: 17, gender: "Male", rashiIndex: 5, nakshatraIndex: 12 },
      { name: "Meera", birthDate: "2005-11-04", birthTime: "05:45", ageYears: 21, gender: "Female", rashiIndex: 7, nakshatraIndex: 16 },
      { name: "Manoj", birthDate: "1993-03-16", birthTime: "01:40", ageYears: 33, gender: "Male", rashiIndex: 8, nakshatraIndex: 19 },
      { name: "Kavya", birthDate: "1994-08-12", birthTime: "14:20", ageYears: 32, gender: "Female", rashiIndex: 6, nakshatraIndex: 14 },
      { name: "Vikram", birthDate: "1986-06-28", birthTime: "11:10", ageYears: 40, gender: "Male", rashiIndex: 10, nakshatraIndex: 23 },
      { name: "Shreesuma", birthDate: "1991-02-05", birthTime: "09:05", ageYears: 35, gender: "Female", rashiIndex: 1, nakshatraIndex: 3 },
      { name: "Narayana", birthDate: "1958-05-18", birthTime: "06:30", ageYears: 68, gender: "Male", rashiIndex: 2, nakshatraIndex: 4 },
      { name: "Lakshmi", birthDate: "1961-12-09", birthTime: "18:50", ageYears: 65, gender: "Female", rashiIndex: 11, nakshatraIndex: 26 },
    ];

    const resolved = profiles.map((p) => resolvePersonalizedAvatar(p));
    const uniqueIds = new Set(resolved.map((r) => r.avatarId));
    expect(uniqueIds.size).toBe(10);

    // Child casts never receive adult beards or senior hair
    expect(resolved[0]!.cast).toBe("boy");
    expect(resolved[1]!.cast).toBe("girl");
    expect(["teenBoy"]).toContain(resolved[2]!.cast);
    expect(["teenGirl", "ava", "priya"]).toContain(resolved[3]!.cast);
    expect(["adultMan", "aryan"]).toContain(resolved[4]!.cast);
    expect(["adultWoman", "devi", "priya"]).toContain(resolved[5]!.cast);
    expect(resolved[8]!.cast).toBe("elderMan");
    expect(resolved[9]!.cast).toBe("elderWoman");
  });

  it("builds a complete 6-act whole-life comic book with page-matched diagrams, Gochara, and Panchanga across all 7 languages", () => {
    const sampleInput: KundliInput = {
      name: "Manoj",
      birthDate: "1993-03-16",
      birthTime: "01:40",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
      maritalStatus: "married",
      childrenStatus: "has_children",
    };
    const kundli = calculateKundli(sampleInput, { ayanamsaModel: "lahiri" });
    const languages = ["kn", "en", "hi", "mr", "te", "ta", "ml"] as const;
    const expectedDiagramKinds = [
      "rashi-chart",
      "life-timeline",
      "dosha-shield",
      "dasha-compass",
      "five-year-wave",
      "power-seal",
    ];

    for (const lang of languages) {
      const book = buildAstrologyComicBook({
        kundli,
        input: sampleInput,
        language: lang,
        focusTheme: "career",
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      });

      expect(book.language).toBe(lang);
      expect(book.brandName).toBeTruthy();
      expect(book.ownershipMessage).toContain(resolveDevoteeDisplayName("Manoj", lang));
      expect(book.headerBannerTitle).toBeTruthy();
      expect(book.panchangaAngas?.tithi).toBeTruthy();
      expect(book.panchangaAngas?.vara).toBeTruthy();
      expect(book.panchangaAngas?.yoga).toBeTruthy();
      expect(book.panchangaAngas?.karana).toBeTruthy();
      expect(book.pages).toHaveLength(36);
      expect(book.pages.flatMap((p) => p.panels)).toHaveLength(102);
      expect(book.pages.map((p) => p.diagram?.kind).filter(Boolean)).toEqual(expectedDiagramKinds);
      expect(book.avatarProfile?.gender).toBe("Male");

      const lifeDiag = book.pages[3]!.diagram;
      expect(lifeDiag?.kind).toBe("life-timeline");
      if (lifeDiag?.kind === "life-timeline") {
        expect(lifeDiag.milestones.length).toBeGreaterThanOrEqual(1);
        expect(lifeDiag.milestones[0]!.humanMeaning).toBeTruthy();
        expect(lifeDiag.horizonMeaning).toBeTruthy();
        expect(lifeDiag.timelineGuide).toBeTruthy();
        expect(lifeDiag.gochara.length).toBeGreaterThanOrEqual(4);
        expect(lifeDiag.gochara[0]!.plainMeaning).toBeTruthy();
        expect(lifeDiag.gochara[0]!.statusLabel).toBeTruthy();
      }

      const dashaDiag = book.pages[25]!.diagram;
      expect(dashaDiag?.kind).toBe("dasha-compass");
      if (dashaDiag?.kind === "dasha-compass") {
        expect(dashaDiag.seasonAnalogyNote).toBeTruthy();
        expect(dashaDiag.mahaMeaning).toBeTruthy();
        expect(dashaDiag.bhuktiMeaning).toBeTruthy();
        expect(dashaDiag.elementMeanings?.fire).toBeTruthy();
      }

      if (lang === "ml") {
        const powerSeal = book.pages[35]!.diagram;
        expect(powerSeal?.kind).toBe("power-seal");
        if (powerSeal?.kind === "power-seal") {
          expect(powerSeal.mantraLine).toContain("ഓം");
          expect(powerSeal.mantraLine).not.toContain("Om Namah Shivaya");
        }
      }
    }

    // Focus branching changes narrative beats cleanly in Chapter 6 (page index 10, panel 1)
    const careerBook = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "en",
      focusTheme: "career",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    const spiritualBook = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "en",
      focusTheme: "spiritual",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(spiritualBook.activeFocus).toBe("spiritual");
    expect(spiritualBook.pages[10]!.panels[1]!.bubble?.text).not.toBe(
      careerBook.pages[10]!.panels[1]!.bubble?.text
    );

    // Every single one of the 18 Chapters fills Spread A (3 panels) + Spread B cleanly with direct examples (>= 260 chars each) & zero meta-headers
    for (let chIdx = 0; chIdx < 18; chIdx++) {
      const spreadA = careerBook.pages[chIdx * 2]!;
      const spreadB = careerBook.pages[chIdx * 2 + 1]!;
      expect(spreadA.panels).toHaveLength(3);
      expect(spreadA.practicalTakeaway).toBeTruthy();
      expect(spreadB.practicalTakeaway).toBeTruthy();
      expect(spreadA.astroFacts?.length).toBe(4);

      const p1MathText = spreadA.panels[1]!.bubble?.text || "";
      const p2ExampleText = spreadA.panels[2]!.bubble?.text || "";
      const p3StrategyText = spreadB.diagram
        ? spreadB.panels[0]!.secondaryBubble?.text || ""
        : spreadB.panels[1]!.bubble?.text || "";

      expect(p1MathText.length).toBeGreaterThanOrEqual(260);
      expect(p2ExampleText.length).toBeGreaterThanOrEqual(260);
      expect(p3StrategyText.length).toBeGreaterThanOrEqual(260);

      for (const pn of [...spreadA.panels, ...spreadB.panels]) {
        expect(pn.caption || "").not.toMatch(/Pandit (?:illustrates|examines|shares|shows|turns|will tell)/i);
      }
      expect(p2ExampleText).not.toMatch(/^Consider an everyday example:/i);
    }

    // All requested life aspects appear cleanly across the English 36-page graphic novel
    const fullEnglishText = careerBook.pages
      .map((p) => `${p.chapterTitle} ${p.panels.map((pn) => `${pn.caption} ${pn.bubble?.text}`).join(" ")}`)
      .join(" ");
    for (const pillarRegex of [
      /Father/i,
      /Mother/i,
      /Education/i,
      /Career/i,
      /Real Estate|Asthi/i,
      /Marriage/i,
      /Children/i,
      /Functions/i,
      /Health|Aarogya/i,
      /Yogas/i,
      /Doshas|Maandi/i,
      /Happening Right Now/i,
      /Gochara/i,
      /Next 5 Years/i,
      /Muhurta|Ceremonies/i,
      /Yogi Shield/i,
    ]) {
      expect(pillarRegex.test(fullEnglishText)).toBe(true);
    }
  });

  it("generates non-repeating fresh stories on repeated runs for the same user and streams 1%-100% loader states", async () => {
    const sampleInput: KundliInput = {
      name: "Manoj",
      birthDate: "1993-03-16",
      birthTime: "01:40",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
    };
    const kundli = calculateKundli(sampleInput, { ayanamsaModel: "lahiri" });

    const run1 = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "en",
      randomizeFresh: true,
    });
    const run2 = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "en",
      randomizeFresh: true,
    });

    expect(run1.narrativeSeed).not.toBe(run2.narrativeSeed);
    expect(run1.narrativeLensLabel).not.toBe(run2.narrativeLensLabel);
    expect(run1.authorProfile?.name).toBeTruthy();
    expect(run2.authorProfile?.name).toBeTruthy();
    expect(run1.authorProfile?.name).not.toBe(run2.authorProfile?.name);
    expect(run1.heroTitle).not.toBe(run2.heroTitle);
    expect(run1.heroOriginReason).toBeTruthy();
    expect(run2.heroOriginReason).toBeTruthy();
    expect(run1.narrationPrologue?.positivePoints.length).toBeGreaterThanOrEqual(2);
    expect(run1.narrationPrologue?.negativePoints.length).toBeGreaterThanOrEqual(1);
    expect(run1.narrationPrologue?.clearedDoshasSummary).toBeTruthy();
    expect(run1.panchangaAngas?.tithi).toBe(run2.panchangaAngas?.tithi);

    const familyBook = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "en",
      focusTheme: "family",
      randomizeFresh: true,
    });
    expect(familyBook.heroTitle).not.toBe(run2.heroTitle);
    expect(familyBook.narrationPrologue?.categoryLabel).not.toBe(
      run2.narrationPrologue?.categoryLabel
    );

    const progressEvents: number[] = [];
    const asyncBook = await generateFreshStoryComicAsync(
      {
        kundli,
        input: sampleInput,
        language: "en",
        randomizeFresh: true,
        enableAi: false,
      },
      (evt) => progressEvents.push(evt.progress)
    );
    expect(asyncBook.pages).toHaveLength(36);
    expect(progressEvents.length).toBeGreaterThanOrEqual(4);
    expect(progressEvents[progressEvents.length - 1]).toBe(70);

    const { unmount: unmountLoader } = render(
      <ComicCosmicLoader
        isOpen={true}
        seekerName="Manoj"
        language="en"
        state={{
          progress: 62,
          phase: "comic",
          stage: "Rendering age/gender avatar...",
        }}
        editionBadge={asyncBook.narrativeLensLabel}
      />
    );
    expect(screen.getByText("62%")).toBeTruthy();
    expect(screen.getByText(/Rendering age\/gender avatar/i)).toBeTruthy();
    unmountLoader();
  });

  it("renders ComicStoryPdfTemplate with 7 stacked .pdf-page sheets and interactive ComicStoryModal", () => {
    const sampleInput: KundliInput = {
      name: "Ananya",
      birthDate: "2018-05-14",
      birthTime: "08:30",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Female",
    };
    const kundli = calculateKundli(sampleInput, { ayanamsaModel: "lahiri" });
    const book = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "kn",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });

    const { container: pdfDom } = render(
      <ComicStoryPdfTemplate id="test-comic-pdf-sheet" book={book} />
    );
    const pdfPages = pdfDom.querySelectorAll(".pdf-page");
    // 8yo child selectively receives 13 age-relevant child chapters (26 story pages + 1 cover = 27 PDF sheets)
    expect(pdfPages.length).toBe(27);
    expect(pdfPages.length).toBeGreaterThanOrEqual(24);
    expect(pdfPages.length).toBeLessThanOrEqual(50);

    // Minor age safety: 8-year-old Ananya never receives adult marriage matchmaking copy
    const minorCh8En = buildAstrologyComicBook({
      kundli,
      input: sampleInput,
      language: "en",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    }).pages
      .slice(14, 16)
      .map((p) => `${p.chapterTitle} ${p.panels.map((pn) => `${pn.caption} ${pn.bubble?.text}`).join(" ")}`)
      .join(" ");
    expect(minorCh8En).toMatch(/Friendships/i);
    expect(minorCh8En).not.toMatch(/wedding|spouse/i);

    let closed = false;
    render(
      <ComicStoryModal
        isOpen={true}
        onClose={() => {
          closed = true;
        }}
        kundli={kundli}
        input={sampleInput}
        language="en"
        pdfContainerId="test-modal-comic-pdf"
      />
    );

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getAllByText(/BAGGONA PANCHANGA/i).length).toBeGreaterThan(0);
    const spiritualChoiceBtn = screen.getByRole("button", { name: /Peace & Remedies/i });
    fireEvent.click(spiritualChoiceBtn);
    expect(screen.getAllByText(/Power Seal/i).length).toBeGreaterThan(0);

    const closeBtn = screen.getByRole("button", { name: /Close/i });
    fireEvent.click(closeBtn);
    expect(closed).toBe(true);
  });

  it("enforces strict age & gender superhero archetypes (no lady-to-boy mismatch) and opens Modal on animated Cover Splash", () => {
    // Multilingual & varied gender strings resolve accurately
    expect(normalizeComicGender("Female")).toBe("Female");
    expect(normalizeComicGender("Lady")).toBe("Female");
    expect(normalizeComicGender("Woman")).toBe("Female");
    expect(normalizeComicGender("ಮಹಿಳೆ")).toBe("Female");
    expect(normalizeComicGender("महिला")).toBe("Female");
    expect(normalizeComicGender("Male")).toBe("Male");

    // 12 strict brackets: baby -> toddler (Chintu) -> kid (Bheem/Vira) -> teen -> adult (Shaktimaan/Maha Shakti) -> senior
    expect(resolveSuperheroArchetype(1.5, "Male")).toBe("baby_boy");
    expect(resolveSuperheroArchetype(1.5, "Female")).toBe("baby_girl");
    expect(resolveSuperheroArchetype(4, "Male")).toBe("toddler_boy");
    expect(resolveSuperheroArchetype(4, "Female")).toBe("toddler_girl");
    expect(resolveSuperheroArchetype(9, "Male")).toBe("kid_boy");
    expect(resolveSuperheroArchetype(9, "Female")).toBe("kid_girl");
    expect(resolveSuperheroArchetype(16, "Male")).toBe("teen_boy");
    expect(resolveSuperheroArchetype(16, "Female")).toBe("teen_girl");
    expect(resolveSuperheroArchetype(32, "Male")).toBe("gents_hero");
    expect(resolveSuperheroArchetype(32, "Female")).toBe("lady_hero");
    expect(resolveSuperheroArchetype(68, "Male")).toBe("senior_man_hero");
    expect(resolveSuperheroArchetype(68, "Female")).toBe("senior_woman_hero");

    const femaleProfile = resolvePersonalizedAvatar({
      name: "Suma",
      birthDate: "1994-07-12",
      birthTime: "09:15",
      ageYears: 32,
      gender: "Lady",
      rashiIndex: 3,
      nakshatraIndex: 7,
    });
    const maleProfile = resolvePersonalizedAvatar({
      name: "Arjun",
      birthDate: "1994-07-12",
      birthTime: "09:15",
      ageYears: 32,
      gender: "Male",
      rashiIndex: 3,
      nakshatraIndex: 7,
    });
    expect(femaleProfile.gender).toBe("Female");
    expect(femaleProfile.archetype).toBe("lady_hero");
    expect(maleProfile.gender).toBe("Male");
    expect(maleProfile.archetype).toBe("gents_hero");

    // Modal defaults to Flip Book cover-first mode and invalidates stale Male initialBook when input switches to Female
    const maleInput: KundliInput = {
      name: "Arjun",
      birthDate: "1994-07-12",
      birthTime: "09:15",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
    };
    const femaleInput: KundliInput = {
      name: "Suma",
      birthDate: "1994-07-12",
      birthTime: "09:15",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Female",
    };
    const femaleKundli = calculateKundli(femaleInput, { ayanamsaModel: "lahiri" });
    const staleMaleBook = buildAstrologyComicBook({
      kundli: calculateKundli(maleInput, { ayanamsaModel: "lahiri" }),
      input: maleInput,
      language: "kn",
    });

    const expectedKnArjun = resolveDevoteeDisplayName("Arjun", "kn");
    const expectedKnSuma = resolveDevoteeDisplayName("Suma", "kn");
    expect(staleMaleBook.heroTitle).toBeTruthy();
    expect(staleMaleBook.coverCatchphrase).toBeTruthy();
    expect(staleMaleBook.ownershipMessage).toContain(expectedKnArjun);
    expect(staleMaleBook.comicIssueNumber).toBeTruthy();

    // Clean previous portals before mounting Kannada modal
    cleanup();
    render(
      <ComicStoryModal
        isOpen={true}
        onClose={() => {}}
        kundli={femaleKundli}
        input={femaleInput}
        language="kn"
        initialBook={staleMaleBook}
        pdfContainerId="test-modal-female-override"
      />
    );

    // Must regenerate for localized Suma (Female, ಸುಮಾ) and open FIRST on the Pre-Comic Story Narration Stage
    expect(screen.getAllByText(new RegExp(expectedKnSuma)).length).toBeGreaterThan(0);
    expect(screen.queryByText(new RegExp(expectedKnArjun))).toBeNull();
    expect(screen.queryByText(/Suma/)).toBeNull();
    expect(screen.queryByText(/Arjun/)).toBeNull();

    const enterComicBtn = screen.getByRole("button", {
      name: /ಈಗ ಅನಿಮೇಟೆಡ್ ಕಾಮಿಕ್ ಪುಸ್ತಕಕ್ಕೆ ಪ್ರವೇಶಿಸಿ →/i,
    });
    expect(enterComicBtn).toBeTruthy();

    // Enter Comic Book from Pre-Comic Narration Prologue -> FlipBook Cover Splash with Next button
    fireEvent.click(enterComicBtn);
    expect(screen.getAllByRole("button", { name: /ಮುಂದಿನದು →/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/★/).length).toBeGreaterThan(0);
    // Pure Kannada flip-book button must not leak English "(Flip Book)"
    expect(screen.queryByRole("button", { name: /Flip Book/i })).toBeNull();

    // Verify clear Narrator / Guruji / Devotee role separation + localized devotee name in Kannada panels
    const knFemaleBook = buildAstrologyComicBook({
      kundli: femaleKundli,
      input: femaleInput,
      language: "kn",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(knFemaleBook.seekerName).toBe(expectedKnSuma);
    expect(knFemaleBook.ownershipMessage).toContain(expectedKnSuma);
    const allKnPanels = knFemaleBook.pages.flatMap((p) => p.panels);
    const devoteeBubbles = allKnPanels
      .map((p) => p.bubble)
      .filter((b) => b && b.speaker === expectedKnSuma);
    const panditBubbles = allKnPanels
      .map((p) => p.bubble)
      .filter((b) => b && b.speaker === "ಗುರೂಜಿ");

    expect(devoteeBubbles.length).toBeGreaterThanOrEqual(18);
    expect(panditBubbles.length).toBeGreaterThanOrEqual(36);
    for (const db of devoteeBubbles) {
      expect(db!.text.trim()).not.toBe("🙏");
      expect(db!.text).not.toContain("Suma ಅವರೇ");
      expect(db!.text).not.toContain(`${expectedKnSuma} ಅವರೇ`);
    }
    const secondaryBubbles = allKnPanels.map((p) => p.secondaryBubble).filter(Boolean);
    expect(secondaryBubbles.length).toBe(24);
    for (const sb of secondaryBubbles) {
      expect(sb!.speaker).toBe("ಗುರೂಜಿ");
      expect(sb!.text.trim().length).toBeGreaterThanOrEqual(30);
    }

    // Verify all 6 redesigned studio infographic diagrams render cleanly in Kannada with varied Manga emotions
    const diagramPages = knFemaleBook.pages.filter((p) => Boolean(p.diagram));
    expect(diagramPages.length).toBe(6);
    const emotionsPresent = new Set(allKnPanels.map((p) => p.leadCharacter.emotion));
    expect(emotionsPresent.size).toBeGreaterThanOrEqual(4);
    for (const dp of diagramPages) {
      const { container, unmount } = render(
        <ComicPageDiagram diagram={dp.diagram!} language="kn" />
      );
      expect(container.textContent).toContain(dp.diagram!.title);
      expect(container.textContent).not.toContain("VEDIC JYOTISHA MANDALA");
      unmount();
    }
  });

  it("rotates random Age x Gender Avatara across fresh triggers without repeats while enforcing strict bracket boundaries", () => {
    const profiles: Array<{
      name: string;
      birthDate: string;
      gender: "Male" | "Female";
      expectedAgeGroup: "kid" | "adult" | "senior";
    }> = [
      { name: "Kavya Hero", birthDate: "1994-06-12", gender: "Female", expectedAgeGroup: "adult" },
      { name: "Rohan Hero", birthDate: "1992-05-10", gender: "Male", expectedAgeGroup: "adult" },
      { name: "Aarav Junior", birthDate: "2016-05-10", gender: "Male", expectedAgeGroup: "kid" },
      { name: "Lakshmi Amma", birthDate: "1958-04-20", gender: "Female", expectedAgeGroup: "senior" },
    ];

    for (const prof of profiles) {
      const input: KundliInput = {
        name: prof.name,
        birthDate: prof.birthDate,
        birthTime: "08:30",
        latitude: 12.9716,
        longitude: 77.5946,
        gender: prof.gender,
      };
      const kundli = calculateKundli(input, { ayanamsaModel: "lahiri" });
      const matchingPool = AVATARA_ROSTER_30.filter(
        (a) => a.gender === prof.gender && a.ageGroup === prof.expectedAgeGroup
      );
      expect(matchingPool.length).toBeGreaterThanOrEqual(2);

      const pickedIds = new Set<string>();
      for (let runIdx = 0; runIdx < 3; runIdx++) {
        const book = buildAstrologyComicBook({
          kundli,
          input,
          language: "en",
          randomizeFresh: true,
          referenceDate: new Date("2026-06-15T10:00:00Z"),
        });
        const chosenId = book.avatarProfile?.avatara30Id;
        expect(chosenId).toBeTruthy();
        const entry = AVATARA_ROSTER_30.find((a) => a.id === chosenId);
        expect(entry).toBeDefined();
        expect(entry!.gender).toBe(prof.gender);
        expect(entry!.ageGroup).toBe(prof.expectedAgeGroup);
        pickedIds.add(chosenId!);
      }
      expect(pickedIds.size).toBeGreaterThanOrEqual(2);
    }
  });

  it("feeds 100% live math into non-repeating Superhero Storyboards with varied parables, Next-5-Years victory motto, and pure Kannada output", async () => {
    const heroInput: KundliInput = {
      name: "Pranav Kumar",
      birthDate: "1993-08-14",
      birthTime: "07:15",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
    };
    const kundli = calculateKundli(heroInput, { ayanamsaModel: "lahiri" });

    const runA = buildAstrologyComicBook({
      kundli,
      input: heroInput,
      language: "en",
      randomizeFresh: true,
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    const runB = await generateFreshStoryComicAsync({
      kundli,
      input: heroInput,
      language: "en",
      enableAi: false,
      randomizeFresh: true,
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });

    expect(runA.pages).toHaveLength(36);
    expect(runB.pages).toHaveLength(36);
    expect(runA.storyboardMeta?.mathEngineCount).toBe(6);
    expect(runA.storyboardMeta?.source).toBe("procedural-storyboard");
    expect(runA.storyboardMeta?.heroArcMotto.length).toBeGreaterThanOrEqual(30);
    expect(runA.storyboardMeta?.victoryYear.length).toBeGreaterThan(0);
    expect(runA.storyboardMeta?.obstacleCount).toBeGreaterThanOrEqual(4);
    expect(runB.storyboardMeta?.mathEngineCount).toBe(6);

    // Ensure parables and cliffhanger endings vary across fresh triggers, not just labels
    let changedParableCount = 0;
    for (let i = 0; i < 18; i++) {
      const pA = runA.pages[i * 2]?.panels[2]?.bubble?.text || "";
      const pB = runB.pages[i * 2]?.panels[2]?.bubble?.text || "";
      if (pA && pB && pA !== pB) {
        changedParableCount += 1;
      }
    }
    expect(changedParableCount).toBeGreaterThanOrEqual(6);

    const knBook = await generateFreshStoryComicAsync({
      kundli,
      input: heroInput,
      language: "kn",
      enableAi: false,
      randomizeFresh: true,
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(knBook.pages).toHaveLength(36);
    expect(knBook.storyboardMeta?.heroArcMotto).not.toMatch(/[A-Za-z]{2,}/);
    const knText = knBook.pages
      .flatMap((p) => [
        p.practicalTakeaway || "",
        ...p.panels.flatMap((pn) => [
          pn.caption || "",
          pn.bubble?.text || "",
          pn.secondaryBubble?.text || "",
        ]),
      ])
      .join(" ");
    expect(knText).not.toMatch(/\/40|\/೪೦|°|\(\)/);
    expect(knText).not.toMatch(/[A-Za-z]{2,}/);
  });

  it("provides 30 balanced Age x Gender Studio-Manga Avatara with real WebP assets on disk and cinema motion-comic VFX", () => {
    expect(AVATARA_ROSTER_30).toHaveLength(30);
    const males = AVATARA_ROSTER_30.filter((a) => a.gender === "Male");
    const females = AVATARA_ROSTER_30.filter((a) => a.gender === "Female");
    expect(males).toHaveLength(15);
    expect(females).toHaveLength(15);

    const ageGroups = new Set(AVATARA_ROSTER_30.map((a) => a.ageGroup));
    expect(Array.from(ageGroups).sort()).toEqual([
      "adult",
      "infant",
      "kid",
      "senior",
      "teen",
      "toddler",
    ]);

    const comicArtRoot = path.resolve(process.cwd(), "public/comic_art");
    for (const sceneFile of [
      "dawn_temple.webp",
      "golden_gurukula.webp",
      "karmic_storm.webp",
      "auspicious_sun.webp",
      "cover_action.webp",
    ]) {
      expect(fs.existsSync(path.join(comicArtRoot, "scenes", sceneFile))).toBe(true);
    }
    for (const panditFile of [
      "abhaya.webp",
      "teaching.webp",
      "gesturing.webp",
      "reading.webp",
      "zodiac_scene.webp",
    ]) {
      expect(fs.existsSync(path.join(comicArtRoot, "pandit", panditFile))).toBe(true);
    }
    for (const av of AVATARA_ROSTER_30) {
      for (const poseFile of ["super.webp", "anjali.webp", "thinking.webp", "worried.webp"]) {
        expect(fs.existsSync(path.join(comicArtRoot, "avatars", av.id, poseFile))).toBe(true);
      }
    }

    // Female & Male adult / child resolution routes strictly to matching Avatara30 IDs
    const female29 = resolvePersonalizedAvatar({
      name: "K N Vidyashri",
      birthDate: "1997-04-14",
      birthTime: "08:30",
      ageYears: 29,
      gender: "Female",
      rashiIndex: 3,
      nakshatraIndex: 8,
    });
    const male29 = resolvePersonalizedAvatar({
      name: "Karthik",
      birthDate: "1997-04-14",
      birthTime: "08:30",
      ageYears: 29,
      gender: "Male",
      rashiIndex: 3,
      nakshatraIndex: 8,
    });
    expect(female29.avatara30Id).toBeTruthy();
    expect(female29.avatara30Id).toMatch(/lady_/);
    expect(male29.avatara30Id).toMatch(/gents_/);

    // Motion-comic VFX & animations render only when animated={true}
    const { container: animContainer } = render(
      <ComicMangaStage
        mode="cover"
        lead={{
          cast: "devi",
          emotion: "excited",
          pose: "super",
          superhero: {
            archetype: "lady_hero",
            avatara30Id: female29.avatara30Id,
          },
        }}
        scene="auspicious-sun"
        avatara30Id={female29.avatara30Id}
        animated={true}
      />
    );
    expect(animContainer.querySelector(".comic-lightning-flow")).toBeTruthy();
    expect(animContainer.querySelector(".comic-hero-action")).toBeTruthy();

    const { container: staticContainer } = render(
      <ComicMangaStage
        mode="cover"
        lead={{
          cast: "devi",
          emotion: "excited",
          pose: "super",
          superhero: {
            archetype: "lady_hero",
            avatara30Id: female29.avatara30Id,
          },
        }}
        scene="auspicious-sun"
        avatara30Id={female29.avatara30Id}
        animated={false}
      />
    );
    expect(staticContainer.querySelector(".comic-lightning-flow")).toBeNull();
    expect(staticContainer.querySelector(".comic-hero-action")).toBeNull();

    // Interactive ComicBookViewer exposes Motion FX toggle + 30 Avatara Switcher
    const vidyaBook = buildAstrologyComicBook({
      kundli: calculateKundli(
        {
          name: "Vidyashri",
          birthDate: "1997-04-14",
          birthTime: "08:30",
          latitude: 14.5479,
          longitude: 74.3188,
          gender: "Female",
        },
        { ayanamsaModel: "lahiri" }
      ),
      input: {
        name: "Vidyashri",
        birthDate: "1997-04-14",
        birthTime: "08:30",
        latitude: 14.5479,
        longitude: 74.3188,
        gender: "Female",
      },
      language: "en",
    });
    render(<ComicBookViewer book={vidyaBook} defaultMode="flipbook" />);
    expect(screen.getByRole("button", { name: /Motion FX: ON/i })).toBeTruthy();
    const avataraBtn = screen.getByRole("button", { name: /30 Avatara/i });
    fireEvent.click(avataraBtn);
    expect(screen.getByText(/30 Studio Graphic-Novel Avatara/i)).toBeTruthy();
  });

  it("prevents Page 1 text overflow/duplication and renders distinct Good, Bad, Surprise, Married, and Parent-Child scenes", () => {
    const adultMaleInput: KundliInput = {
      name: "Karthik",
      birthDate: "1996-05-14",
      birthTime: "08:30",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
      maritalStatus: "Married",
    };
    const maleKundli = calculateKundli(adultMaleInput, { ayanamsaModel: "lahiri" });
    const maleBook = buildAstrologyComicBook({
      kundli: maleKundli,
      input: adultMaleInput,
      language: "kn",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });

    // Zero duplicate page chapter headings across all 36 story pages
    const pageChapterTitles = maleBook.pages.map((p) => p.chapterTitle);
    expect(new Set(pageChapterTitles).size).toBe(36);

    // Every single bubble stays bounded so Page 1 (ch1-p2) never overflows across Panel 3
    for (const page of maleBook.pages) {
      for (const panel of page.panels) {
        if (panel.bubble) {
          expect(panel.bubble.text.length).toBeLessThanOrEqual(500);
        }
        if (panel.secondaryBubble) {
          expect(panel.secondaryBubble.text.length).toBeLessThanOrEqual(500);
        }
      }
    }

    // Chapter 1 Panel 2 stays dedicated to Birth Sky / Lagna & does not dump Dosha list
    const ch1Panel2Text = maleBook.pages[0]!.panels[1]!.bubble?.text || "";
    expect(ch1Panel2Text).not.toContain("ಸಕ್ರಿಯ ದೋಷ ಎಚ್ಚರಿಕೆ");

    // All requested distinct moods & special compositions appear across chapters
    const allPanels = maleBook.pages.flatMap((p) => p.panels);
    const visualMoods = new Set(allPanels.map((p) => p.visualMood).filter(Boolean));
    expect(visualMoods.has("good")).toBe(true);
    expect(visualMoods.has("bad")).toBe(true);
    expect(visualMoods.has("surprise")).toBe(true);
    expect(visualMoods.has("married")).toBe(true);
    expect(visualMoods.has("child")).toBe(true);

    // Adult Chapter 8 includes married-couple scene; Chapter 9 includes parent-child scene
    const ch8Panels = maleBook.pages.slice(14, 16).flatMap((p) => p.panels);
    const marriedPanel = ch8Panels.find((p) => p.sceneMode === "married-couple");
    expect(marriedPanel?.partnerAvataraId).toBeTruthy();

    const ch9Panels = maleBook.pages.slice(16, 18).flatMap((p) => p.panels);
    const childPanel = ch9Panels.find((p) => p.sceneMode === "parent-child");
    expect(childPanel?.childAvataraId).toBeTruthy();

    // ComicPanel uses overflow-hidden to guarantee zero inter-panel text collision
    cleanup();
    const { container: panelDom } = render(
      <ComicPanel
        panel={maleBook.pages[0]!.panels[1]!}
        language="kn"
        panelNumber={2}
        animated={true}
      />
    );
    const articleEl = panelDom.querySelector("article");
    expect(articleEl?.className).toContain("overflow-hidden");
    expect(articleEl?.className).not.toContain("overflow-visible");

    // Animated stage expressions apply dedicated surprise, bad, married, and child classes
    const { container: surpriseDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={maleBook.pages[0]!.panels[0]!.leadCharacter}
        scene="dawn-temple"
        avatara30Id="ava_19_gents_surya"
        visualMood="surprise"
        animated={true}
      />
    );
    expect(surpriseDom.querySelector(".comic-surprise-pop")).toBeTruthy();

    const badPanel = allPanels.find((p) => p.visualMood === "bad" && p.companionCharacter);
    expect(badPanel).toBeTruthy();
    const { container: badDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={badPanel!.leadCharacter}
        companion={badPanel!.companionCharacter}
        scene="karmic-storm"
        avatara30Id="ava_19_gents_surya"
        visualMood="bad"
        animated={true}
      />
    );
    expect(badDom.querySelector(".comic-bad-shake")).toBeTruthy();

    const { container: coupleDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={marriedPanel!.leadCharacter}
        scene="auspicious-sun"
        avatara30Id="ava_19_gents_surya"
        visualMood="married"
        sceneMode="married-couple"
        partnerAvataraId={marriedPanel!.partnerAvataraId}
        animated={true}
      />
    );
    expect(coupleDom.querySelectorAll("img").length).toBeGreaterThanOrEqual(2);

    const { container: childDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={childPanel!.leadCharacter}
        scene="golden-gurukula"
        avatara30Id="ava_19_gents_surya"
        visualMood="child"
        sceneMode="parent-child"
        childAvataraId={childPanel!.childAvataraId}
        animated={true}
      />
    );
    expect(childDom.querySelector(".comic-child-bounce")).toBeTruthy();
  });

  it("keeps all 36 comic pages plain-language, emotional, and free of slashes, degrees, house numbers, or jargon", () => {
    const baseInput: KundliInput = {
      name: "Pramod",
      gender: "Male",
      birthDate: "1992-05-14",
      birthTime: "08:30",
      latitude: 12.9716,
      longitude: 77.5946,
      maritalStatus: "Married",
    };
    const kundli = calculateKundli(baseInput, { ayanamsaModel: "lahiri" });

    for (const lang of ["en", "kn"] as const) {
      const book = buildAstrologyComicBook({
        input: baseInput,
        kundli,
        language: lang,
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      });

      expect(book.pages).toHaveLength(36);

      const uiTexts: string[] = [
        ...(book.narrationPrologue?.positivePoints ?? []),
        ...(book.narrationPrologue?.negativePoints ?? []),
        book.narrationPrologue?.storyThemeOverview ?? "",
        book.narrationPrologue?.superheroOriginReason ?? "",
      ];

      for (const page of book.pages) {
        if (page.chapterTitle) uiTexts.push(page.chapterTitle);
        if (page.practicalTakeaway) uiTexts.push(page.practicalTakeaway);
        for (const fact of page.astroFacts ?? []) {
          uiTexts.push(fact.label, fact.value);
        }
        for (const pn of page.panels) {
          if (pn.caption) uiTexts.push(pn.caption);
          if (pn.bubble?.text) uiTexts.push(pn.bubble.text);
          if (pn.secondaryBubble?.text) uiTexts.push(pn.secondaryBubble.text);
        }
      }

      const combined = uiTexts.join("\n");
      expect(combined).not.toMatch(/\/40|\/೪೦|\/४०/);
      expect(combined).not.toMatch(/\b\d{1,2}\s*\/\s*\d{1,2}\b/);
      expect(combined).not.toContain("°");
      expect(combined).not.toContain("()");
      expect(combined).not.toContain("12th Jupiter");
      expect(combined).not.toMatch(/\b(?:SAV|Badhaka|Bhrigu Bindu|Latitude|Longitude|House\s+\d+|Area\s+\d+)\b/i);
      expect(combined).not.toMatch(/\b\d+(?:st|nd|rd|th)[- ]House\b/i);
      if (lang === "kn") {
        expect(combined).not.toMatch(/[A-Za-z]{2,}/);
      }
    }
  });

  it("provides at least 10 Authors and 10 Hero Characters per AgeGroup x Gender across languages and rotates randomly", () => {
    expect(AVATARA_ROSTER_120).toHaveLength(120);
    const sampleAges = [1, 4, 9, 16, 29, 64];
    for (const age of sampleAges) {
      for (const gender of ["Male", "Female"] as const) {
        const heroes = getAvatara120PoolForProfile(age, gender);
        expect(heroes.length).toBeGreaterThanOrEqual(10);
        expect(heroes.every((h) => h.gender === gender)).toBe(true);
        for (const h of heroes) {
          expect(h.titles7L.kn).not.toMatch(/[A-Za-z]{2,}/);
        }

        for (const lang of ["en", "kn", "hi", "mr", "te", "ta", "ml"] as const) {
          const authors = getAuthorPoolForAgeGender(lang, age, gender);
          expect(authors.length).toBeGreaterThanOrEqual(10);
          if (lang === "kn") {
            for (const au of authors) {
              expect(`${au.name} ${au.title} ${au.styleLabel}`).not.toMatch(/[A-Za-z]{2,}/);
            }
          }
        }
      }
    }

    const input: KundliInput = {
      name: "Vidyashri",
      gender: "Female",
      birthDate: "1996-09-12",
      birthTime: "10:15",
      latitude: 12.9716,
      longitude: 77.5946,
    };
    const kundli = calculateKundli(input, { ayanamsaModel: "lahiri" });
    const heroIds = new Set<string>();
    const authorIds = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const b = buildAstrologyComicBook({
        kundli,
        input,
        language: "en",
        randomizeFresh: true,
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      });
      if (b.avatarProfile?.avatara120Id) heroIds.add(b.avatarProfile.avatara120Id);
      if (b.authorProfile?.id) authorIds.add(b.authorProfile.id);
    }
    expect(heroIds.size).toBeGreaterThanOrEqual(2);
    expect(authorIds.size).toBeGreaterThanOrEqual(2);
  });

  it("utilizes 100% open-source plugins (inkjs, tracery-grammar, comicgen, ai-comic-factory, react-pageflip) to animate surprise, emotional, celebrating, held props, and hidden truths", () => {
    const adultInput: KundliInput = {
      name: "Meghna",
      gender: "Female",
      birthDate: "1993-04-18",
      birthTime: "06:40",
      latitude: 12.9716,
      longitude: 77.5946,
      maritalStatus: "Married",
    };
    const kundli = calculateKundli(adultInput, { ayanamsaModel: "lahiri" });
    const book = buildAstrologyComicBook({
      kundli,
      input: adultInput,
      language: "en",
      randomizeFresh: true,
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });

    expect(book.storyboardMeta?.openSourcePlugins).toEqual(
      expect.arrayContaining(["inkjs", "tracery-grammar", "ai-comic-factory", "react-pageflip"])
    );
    expect(book.storyboardMeta?.authorPoolSize).toBeGreaterThanOrEqual(10);
    expect(book.storyboardMeta?.avatarPoolSize).toBeGreaterThanOrEqual(10);

    const panels = book.pages.flatMap((p) => p.panels);
    const moods = new Set(panels.map((p) => p.visualMood).filter(Boolean));
    expect(moods.has("surprise")).toBe(true);
    expect(moods.has("emotional")).toBe(true);
    expect(moods.has("celebrating")).toBe(true);
    expect(moods.has("holding")).toBe(true);
    expect(moods.has("hidden-truth")).toBe(true);
    expect(moods.has("good")).toBe(true);
    expect(moods.has("bad")).toBe(true);
    expect(moods.has("married")).toBe(true);
    expect(moods.has("child")).toBe(true);

    const propPanel = panels.find((p) => Boolean(p.heldProp));
    const truthPanel = panels.find((p) => p.visualMood === "hidden-truth" && Boolean(p.hiddenTruthLabel));
    expect(propPanel).toBeDefined();
    expect(truthPanel).toBeDefined();

    cleanup();
    const { container: emDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={book.pages[4]!.panels[0]!.leadCharacter}
        scene="dawn-temple"
        visualMood="emotional"
        animated={true}
      />
    );
    expect(emDom.querySelector(".comic-emotional-pulse")).toBeTruthy();

    const { container: celDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={book.pages[28]!.panels[0]!.leadCharacter}
        scene="auspicious-sun"
        visualMood="celebrating"
        animated={true}
      />
    );
    expect(celDom.querySelector(".comic-celebrate-jump")).toBeTruthy();

    const { container: propDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={propPanel!.leadCharacter}
        scene="golden-gurukula"
        visualMood="holding"
        heldProp="grantha-scroll"
        animated={true}
      />
    );
    expect(propDom.querySelector(".comic-prop-float")).toBeTruthy();

    const { container: truthDom } = render(
      <ComicMangaStage
        mode="panel"
        lead={truthPanel!.leadCharacter}
        scene="nakshatra-night"
        visualMood="hidden-truth"
        hiddenTruthLabel={truthPanel!.hiddenTruthLabel}
        animated={true}
      />
    );
    expect(truthDom.querySelector(".comic-inner-truth-reveal")).toBeTruthy();
    expect(truthDom.textContent).toContain(truthPanel!.hiddenTruthLabel!);

    const { container: panelDom } = render(
      <ComicPanel panel={book.pages[0]!.panels[0]!} language="en" panelNumber={1} animated={true} />
    );
    expect(panelDom.querySelector("img")).toBeTruthy();
  });

  it("enforces Guruji mentor branding, age-authentic midlife avatars (~40yo != teen/20yo), non-repeating multi-user stories, and dynamic non-empty Gemini prompts", async () => {
    // 1. Midlife 42yo Male & Female strictly map to mature midlife portraits (never young/teen clones)
    for (let r = 0; r < 5; r++) {
      const m42 = resolvePersonalizedAvatar({
        name: `Ramesh Rao ${r}`,
        birthDate: "1984-05-12",
        birthTime: "07:45",
        ageYears: 42,
        gender: "Male",
        rashiIndex: r % 12,
        nakshatraIndex: (r * 3) % 27,
        randomize: true,
        variationSeed: 100 + r,
      });
      expect(["ava_21_gents_neelakantha", "ava_22_gents_vrishabha"]).toContain(m42.avatara30Id);

      const f42 = resolvePersonalizedAvatar({
        name: `Sandhya Kamath ${r}`,
        birthDate: "1984-05-12",
        birthTime: "07:45",
        ageYears: 42,
        gender: "Female",
        rashiIndex: r % 12,
        nakshatraIndex: (r * 3) % 27,
        randomize: true,
        variationSeed: 200 + r,
      });
      expect(["ava_25_lady_gayatri", "ava_26_lady_kaali"]).toContain(f42.avatara30Id);
    }

    // Young adult 26yo resolves to young_adult anchors; Senior 68yo resolves strictly to senior anchors
    const m26 = resolvePersonalizedAvatar({
      name: "Karthik Youth",
      birthDate: "2000-02-10",
      birthTime: "08:00",
      ageYears: 26,
      gender: "Male",
      randomize: true,
    });
    expect(["ava_19_gents_surya", "ava_20_gents_agni"]).toContain(m26.avatara30Id);

    const s68 = resolvePersonalizedAvatar({
      name: "Vaman Rao",
      birthDate: "1958-01-20",
      birthTime: "06:15",
      ageYears: 68,
      gender: "Male",
      randomize: true,
    });
    expect(["ava_27_senior_man_bhishma", "ava_28_senior_man_vasishta"]).toContain(s68.avatara30Id);

    // 2. 4 distinct 40yo users receive unique hero titles, unique stories, Guruji mentor & age-matched spouse
    const people = [
      { name: "Aravind Bhat", dob: "1985-03-10", time: "06:30" },
      { name: "Santosh Kulkarni", dob: "1984-07-22", time: "11:15" },
      { name: "Prakash Hegde", dob: "1986-01-05", time: "17:45" },
      { name: "Deepak Shenoy", dob: "1983-11-18", time: "21:20" },
    ];
    const heroTitles = new Set<string>();
    const ch2Examples = new Set<string>();
    const mottos = new Set<string>();

    for (const p of people) {
      const inp: KundliInput = {
        name: p.name,
        gender: "Male",
        birthDate: p.dob,
        birthTime: p.time,
        latitude: 14.5479,
        longitude: 74.3188,
        maritalStatus: "Married",
      };
      const kundli = calculateKundli(inp, { ayanamsaModel: "lahiri" });
      const book = buildAstrologyComicBook({
        kundli,
        input: inp,
        language: "en",
        randomizeFresh: true,
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      });

      expect(["ava_21_gents_neelakantha", "ava_22_gents_vrishabha"]).toContain(
        book.avatarProfile?.avatara30Id
      );
      if (book.heroTitle) heroTitles.add(book.heroTitle);
      if (book.storyboardMeta?.heroArcMotto) mottos.add(book.storyboardMeta.heroArcMotto);
      const ch2Ex = book.pages[2]?.panels[2]?.bubble?.text || "";
      if (ch2Ex) ch2Examples.add(ch2Ex);

      // Verify Guruji speaker branding (zero Shreeram Pandit in comic)
      const allBubbles = book.pages.flatMap((pg) =>
        pg.panels.flatMap((pn) => [pn.bubble, pn.secondaryBubble].filter(Boolean))
      );
      const mentorSpeakers = allBubbles.filter((b) => b!.speaker === "Guruji");
      expect(mentorSpeakers.length).toBeGreaterThanOrEqual(36);
      expect(allBubbles.some((b) => /Shreeram Pandit/i.test(b?.speaker || ""))).toBe(false);

      // Married 41-43yo hero gets a midlife female spouse avatar (ava_25/ava_26), never 20yo cutout
      const ch8Married = book.pages
        .slice(14, 16)
        .flatMap((pg) => pg.panels)
        .find((pn) => pn.sceneMode === "married-couple");
      expect(["ava_25_lady_gayatri", "ava_26_lady_kaali"]).toContain(ch8Married?.partnerAvataraId);
    }

    expect(heroTitles.size).toBe(4);
    expect(ch2Examples.size).toBeGreaterThanOrEqual(3);
    expect(mottos.size).toBeGreaterThanOrEqual(3);

    // 3. Verify synthesizeGeminiStoryboardAsync passes NON-EMPTY dynamic meta-prompts to askGemini(contextData)
    const receivedPrompts: string[] = [];
    const spy = vi.spyOn(GeminiEngine, "askGemini").mockImplementation(async (_q, contextData) => {
      receivedPrompts.push(contextData);
      return JSON.stringify({
        heroArcMotto: "Dynamic AI superhero triumph across the Next 5 Years",
        chapters: [],
      });
    });

    try {
      const inpAI: KundliInput = {
        name: "Vikramaditya Rao",
        gender: "Male",
        birthDate: "1985-08-14",
        birthTime: "09:10",
        latitude: 12.9716,
        longitude: 77.5946,
        maritalStatus: "Married",
      };
      const kundliAI = calculateKundli(inpAI, { ayanamsaModel: "lahiri" });
      await generateFreshStoryComicAsync({
        kundli: kundliAI,
        input: inpAI,
        language: "en",
        enableAi: true,
        geminiApiKey: "AIzaFakeTestKey1234567890",
        randomizeFresh: true,
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      });

      expect(receivedPrompts.length).toBe(3);
      for (const promptStr of receivedPrompts) {
        expect(promptStr.trim().length).toBeGreaterThan(250);
        expect(promptStr).toContain("AGE LENS");
        expect(promptStr).toContain("ANTI-REPETITION DIRECTIVE");
        expect(promptStr).toContain("Guruji");
      }
      // Every batch dynamically changes Metaphor World / Narrative Act Focus (never static hardcoded prompt)
      expect(new Set(receivedPrompts).size).toBe(3);
    } finally {
      spy.mockRestore();
    }
  });

  it("curates strictly age- & gender-authentic life chapters (children get activity, concentration, father/mother, brother/sister, festivals) and validates zero hallucination via Zod + XState", async () => {
    // 1. 10yo Child Boy: Ch 5 Concentration, Ch 6 Activity, Ch 7 Siblings, Ch 8 Friendships, Ch 9 Festivals (ZERO adult marriage/children/real estate!)
    const boyInput: KundliInput = {
      name: "Aarav Shetty",
      gender: "Male",
      birthDate: "2016-05-10",
      birthTime: "07:20",
      latitude: 12.9716,
      longitude: 77.5946,
    };
    const boyKundli = calculateKundli(boyInput, { ayanamsaModel: "lahiri" });
    const progressEvents: Array<{ progress: number; stage: string; phase: string }> = [];

    const boyBookEn = await generateFreshStoryComicAsync(
      {
        kundli: boyKundli,
        input: boyInput,
        language: "en",
        enableAi: false,
        randomizeFresh: true,
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      },
      (p) => progressEvents.push({ progress: p.progress, stage: p.stage, phase: p.phase })
    );

    expect(progressEvents.length).toBeGreaterThanOrEqual(4);
    expect(boyBookEn.storyboardMeta?.openSourcePlugins).toEqual(
      expect.arrayContaining(["xstate", "zod", "roughjs", "inkjs", "tracery-grammar"])
    );
    expect(boyBookEn.storyboardMeta?.validationReport?.issues).toEqual([]);
    expect(boyBookEn.storyboardMeta?.validationReport?.passed).toBe(true);

    // Verify exact minor chapter curation topics
    const ch5Title = boyBookEn.pages[8]!.chapterTitle || "";
    const ch6Title = boyBookEn.pages[10]!.chapterTitle || "";
    const ch7Pages = boyBookEn.pages.slice(12, 14);
    const ch7Combined = ch7Pages.map((p) => `${p.chapterTitle} ${p.panels.map((pn) => `${pn.bubble?.text} ${pn.caption}`).join(" ")}`).join(" ");
    const ch9Panels = boyBookEn.pages.slice(16, 18).flatMap((p) => p.panels);

    expect(ch5Title).toMatch(/Concentration/i);
    expect(ch6Title).toMatch(/Activity/i);
    expect(ch7Combined).toMatch(/Brothers|Sisters|Sibling/i);
    expect(ch7Combined).not.toMatch(/cosigning|token cash|real estate/i);
    // Child book never depicts the child as a parent or married spouse!
    const allBoyPanels = boyBookEn.pages.flatMap((p) => p.panels);
    expect(allBoyPanels.some((pn) => pn.sceneMode === "married-couple" || pn.sceneMode === "parent-child")).toBe(false);
    expect(ch9Panels[0]).toBeDefined();

    // Verify pure Kannada child book passes zero-Latin-leak & sibling/concentration curation
    const boyBookKn = buildAstrologyComicBook({
      kundli: boyKundli,
      input: boyInput,
      language: "kn",
      randomizeFresh: true,
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(boyBookKn.storyboardMeta?.validationReport?.passed).toBe(true);
    expect(boyBookKn.pages[8]!.chapterTitle).toContain("ಏಕಾಗ್ರತೆ");
    expect(boyBookKn.pages[12]!.chapterTitle).toContain("ಅಣ್ಣ-ತಮ್ಮ");

    // 2. 68yo Senior Man receives Elder Wisdom + Grandchildren/Lineage chapters + Senior avatar
    const seniorInput: KundliInput = {
      name: "Narayana Acharya",
      gender: "Male",
      birthDate: "1958-04-12",
      birthTime: "06:15",
      latitude: 14.5479,
      longitude: 74.3188,
      maritalStatus: "Married",
    };
    const seniorKundli = calculateKundli(seniorInput, { ayanamsaModel: "lahiri" });
    const seniorBook = buildAstrologyComicBook({
      kundli: seniorKundli,
      input: seniorInput,
      language: "en",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(seniorBook.storyboardMeta?.validationReport?.passed).toBe(true);
    expect(seniorBook.pages[8]!.chapterTitle).toMatch(/Mentoring|Wisdom/i);
    expect(seniorBook.avatarProfile?.avatara30Id).toMatch(/senior_man/);

    // 3. Zod Truth Validator detects math drift & heals overlong bubbles / leaked labels
    const tampered = structuredClone(boyBookEn);
    tampered.rashiLabel = "MismatchedSignHallucination";
    tampered.pages[0]!.panels[0]!.bubble!.text = "Safe question with House 9 and 40/40 and 12°";
    const report = validateAndHealComicBookWithZod(tampered, {
      mathEngineCount: 6,
      devoteeName: "Aarav Shetty",
      heroTitle: tampered.heroTitle || "Hero",
      lang: "en",
      ageYears: 10,
      gender: "Male",
      isMinor: true,
      isMarried: false,
      lagna: tampered.lagnaLabel || "",
      moon: boyBookEn.rashiLabel || "",
      nakshatra: boyBookEn.nakshatraLabel || "",
      dominantElement: "Fire",
      heroPlanet: "Sun",
      yogiPlanet: "Jupiter",
      yogiDay: "Thursday",
      yogiColor: "Yellow",
      yogiDirection: "East",
      yogiDeity: "Dakshinamurthy",
      maha: "Sun",
      bhukti: "Moon",
      bhuktiEndDate: "2027-01-01",
      shaniRashi: "Pisces",
      guruRashi: "Gemini",
      year0: "2026",
      peakYear: "2028",
      cautionYear: "2027",
      destinyTheme: "Growth",
      pivotalTurningPoint: "2028",
      yogasSummary: "Gajakesari",
      doshaSummary: "None",
      primaryDoshaTitle: "None",
      maandiDomain: "Taurus",
      panchangaHeadline: "Tithi",
      gocharaHeadline: "Guru",
      next5YearsDigest: "2026-2031",
      promptDigest: "Math",
    });
    expect(report.repairedCount).toBeGreaterThanOrEqual(1);
    expect(report.passed).toBe(false);
    expect(report.issues.some((iss) => /Moon Rashi drift/i.test(iss))).toBe(true);
  });

  it("enforces age/gender selective chapter skipping, 0 narration-style metadata leaks, distinct midlife portraits, shot variety, and cross-user HeroPipelineMonitor anti-repetition", () => {
    resetHeroMonitorLedger();

    // A. Verify Age x Marital selective chapter filtering (13 child, 15 teen, 17 single 22yo, 15 senior, 18 married adult)
    const kidInput: KundliInput = {
      name: "Diya Nair",
      birthDate: "2017-08-10",
      birthTime: "07:45",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Female",
    };
    const kidBook = buildAstrologyComicBook({
      kundli: calculateKundli(kidInput, { ayanamsaModel: "lahiri" }),
      input: kidInput,
      language: "en",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(kidBook.pages).toHaveLength(26);
    expect(kidBook.storyboardMeta?.keptChaptersCount).toBe(13);
    expect(kidBook.storyboardMeta?.skippedChaptersCount).toBe(5);
    expect(kidBook.storyboardMeta?.validationReport?.issues).toEqual([]);
    expect(kidBook.storyboardMeta?.monitorReport?.crossPanelDuplicates).toBe(0);
    expect(kidBook.storyboardMeta?.monitorReport?.passed).toBe(true);
    expect(kidBook.storyboardMeta?.monitorReport?.crossPanelDuplicates).toBe(0);
    expect(kidBook.storyboardMeta?.monitorReport?.enginePlugins).toEqual(
      expect.arrayContaining(["fastest-levenshtein", "seedrandom", "zod", "xstate"])
    );

    const singleYoungInput: KundliInput = {
      name: "Karthik Hegde",
      birthDate: "2003-04-22",
      birthTime: "10:15",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
      maritalStatus: "Single",
    };
    const singleBook = buildAstrologyComicBook({
      kundli: calculateKundli(singleYoungInput, { ayanamsaModel: "lahiri" }),
      input: singleYoungInput,
      language: "en",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(singleBook.pages).toHaveLength(34);
    expect(singleBook.storyboardMeta?.skippedChaptersCount).toBe(1);

    const elderInput: KundliInput = {
      name: "Subbarao Kulkarni",
      birthDate: "1957-03-11",
      birthTime: "06:10",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
      maritalStatus: "Married",
    };
    const elderBook = buildAstrologyComicBook({
      kundli: calculateKundli(elderInput, { ayanamsaModel: "lahiri" }),
      input: elderInput,
      language: "en",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    expect(elderBook.pages).toHaveLength(30);
    expect(elderBook.storyboardMeta?.skippedChaptersCount).toBe(3);

    // B. Zero narration style metadata rendered inside ComicBookViewer or ComicNarrationPrologue
    const { container: viewerDom } = render(
      <ComicBookViewer book={kidBook} defaultMode="flipbook" />
    );
    const viewerText = viewerDom.textContent || "";
    expect(viewerText).not.toMatch(/Edition Author|Mythic Hero Narrative|Sage Vyasa Chronicle|Collector Issue #/i);

    const { container: prologueDom } = render(
      <ComicNarrationPrologue
        book={kidBook}
        onEnterComic={() => {}}
        onRollFreshStory={() => {}}
      />
    );
    const prologueText = prologueDom.textContent || "";
    expect(prologueText).not.toMatch(/Edition Author & Voice|Trigger Fresh Author|Sage Vyasa|Mythic Hero Narrative/i);
    expect(prologueText).toContain("Hero Monitor");

    // C. Consecutive 4 midlife ~44yo male seekers receive 4 distinct visual portraitDirs AND 0 repeated Ch1 parables
    resetHeroMonitorLedger();
    const fourMidlifeMen: KundliInput[] = [
      { name: "Ravi Shastri", birthDate: "1982-05-12", birthTime: "06:40", latitude: 14.5479, longitude: 74.3188, gender: "Male", maritalStatus: "Married" },
      { name: "Mahesh Kamat", birthDate: "1983-09-19", birthTime: "11:25", latitude: 14.5479, longitude: 74.3188, gender: "Male", maritalStatus: "Married" },
      { name: "Girish Shetty", birthDate: "1981-02-28", birthTime: "15:10", latitude: 14.5479, longitude: 74.3188, gender: "Male", maritalStatus: "Married" },
      { name: "Harish Prabhu", birthDate: "1984-11-03", birthTime: "08:50", latitude: 14.5479, longitude: 74.3188, gender: "Male", maritalStatus: "Married" },
    ];
    const pickedPortraits = new Set<string>();
    const ch1Examples = new Set<string>();
    for (const person of fourMidlifeMen) {
      const k = calculateKundli(person, { ayanamsaModel: "lahiri" });
      const b = buildAstrologyComicBook({
        kundli: k,
        input: person,
        language: "en",
        randomizeFresh: true,
        referenceDate: new Date("2026-06-15T10:00:00Z"),
      });
      pickedPortraits.add(b.avatarProfile?.portraitDir || b.avatarProfile?.avatara30Id || "");
      const ex = b.pages[0]?.panels[2]?.bubble?.text || "";
      ch1Examples.add(ex);
      expect(b.storyboardMeta?.monitorReport?.crossPanelDuplicates).toBe(0);
      expect(b.storyboardMeta?.monitorReport?.crossUserOverlapCount).toBe(0);
    }
    expect(pickedPortraits.size).toBeGreaterThanOrEqual(3);
    expect(ch1Examples.size).toBe(4);

    // D. External parameter completeness detects missing birth time / marital status cleanly
    const sparseAudit = auditExternalInputCompleteness({
      input: { name: "Test", birthDate: "1986-05-10", birthTime: "00:00", latitude: 0, longitude: 0, gender: "Male" },
      ageYears: 40,
      lang: "en",
    });
    expect(sparseAudit.missingParams.length).toBeGreaterThanOrEqual(2);
    expect(sparseAudit.accuracyPct).toBeLessThan(100);

    // E. Panel shotVariant & motionVariant diversity: adjacent panels never reuse same shot+pose+mood
    const allKidPanels = kidBook.pages.flatMap((p) => p.panels);
    const shotVariants = new Set(allKidPanels.map((p) => p.shotVariant).filter(Boolean));
    const motionVariants = new Set(allKidPanels.map((p) => p.motionVariant).filter(Boolean));
    expect(shotVariants.size).toBeGreaterThanOrEqual(4);
    expect(motionVariants.size).toBeGreaterThanOrEqual(4);

    // F. Navarasa Coverage (All 9 Rasas), Real Physical Action Choreography, Simple God Hero Names & Pure Kannada Check
    const adultInputKn: KundliInput = {
      name: "Vidyashri KN",
      birthDate: "1994-06-14",
      birthTime: "09:30",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Female",
      maritalStatus: "Married",
    };
    const adultBookKn = buildAstrologyComicBook({
      kundli: calculateKundli(adultInputKn, { ayanamsaModel: "lahiri" }),
      input: adultInputKn,
      language: "kn",
      referenceDate: new Date("2026-06-15T10:00:00Z"),
    });
    const adultPanels = adultBookKn.pages.flatMap((p) => p.panels);

    // 1) All 9 Navarasas appear cleanly across the book
    const coveredRasas = new Set(adultPanels.map((p) => p.navarasa).filter(Boolean));
    expect(coveredRasas.size).toBe(9);

    // 2) Core distinct physical actions appear across panels (surprised, crying, running, eating, fighting, laughing)
    const coveredActions = new Set(adultPanels.map((p) => p.actionPose).filter(Boolean));
    expect(coveredActions.has("surprised")).toBe(true);
    expect(coveredActions.has("crying")).toBe(true);
    expect(coveredActions.has("running")).toBe(true);
    expect(coveredActions.has("eating")).toBe(true);

    // 3) Simple short god-inspired hero titles (1-2 words, zero long 5-word compound strings)
    expect((adultBookKn.heroTitle || "").trim().split(/\s+/).length).toBeLessThanOrEqual(2);
    expect((elderBook.heroTitle || "").trim().split(/\s+/).length).toBeLessThanOrEqual(2);

    // 4) Visual anti-repetition: P1..P6 within a chapter never put two identical rasa-action + actionPose side by side
    for (const p of adultBookKn.pages) {
      for (let i = 1; i < p.panels.length; i++) {
        const prev = p.panels[i - 1]!;
        const curr = p.panels[i]!;
        const sameActionAndMode =
          prev.visualRenderMode === curr.visualRenderMode &&
          prev.actionPose === curr.actionPose &&
          prev.sceneMode === curr.sceneMode;
        expect(sameActionAndMode).toBe(false);
      }
    }

    // 5) Render full adult Kannada book DOM & verify teardrop / feast / god companion elements AND zero English leakage
    const { container: knDom } = render(
      <ComicBookViewer book={adultBookKn} defaultMode="strip" />
    );
    expect(knDom.querySelector('[data-action="crying"]')).not.toBeNull();
    expect(knDom.querySelector('[data-action="eating"]')).not.toBeNull();
    expect(knDom.querySelector('[data-action="running"]')).not.toBeNull();
    expect(knDom.querySelector('[data-companion]:not([data-companion="none"])')).not.toBeNull();
    const knPanelLabels = adultPanels
      .map((p) => p.navarasaLabel || "")
      .join(" ");
    expect(knPanelLabels).not.toMatch(/[A-Za-z]{2,}/);
  });

  it("wraps untouched math engine into AstrologyDataJSON across all 7 languages and builds age/gender CharacterDNA", () => {
    const languages = ["kn", "hi", "en", "ta", "te", "ml", "mr"] as const;
    const baseInput: KundliInput = {
      name: "Raghav",
      birthDate: "1986-08-19",
      birthTime: "07:15",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Male",
    };
    const rawKundli = calculateKundli(baseInput, { ayanamsaModel: "lahiri" });

    for (const lang of languages) {
      const wrapped = AstrologyDataJSONSchema.parse(
        buildAstrologyDataJSON({
          input: baseInput,
          kundli: rawKundli,
          language: lang,
          birthPlace: "Gokarna",
        })
      );
      expect(wrapped.user.language).toBe(lang);
      expect(wrapped.kundali.houses).toHaveLength(12);
      expect(wrapped.kundali.planets.length).toBeGreaterThanOrEqual(9);
      expect(wrapped.analysis.fiveYearForecast).toHaveLength(5);
      expect(wrapped.analysis.dailyMantra).toBeTruthy();
      expect(wrapped.analysis.yogiPlanet).toBeTruthy();

      const dna = buildCharacterDNA({
        astrology: wrapped,
        heroTitle: "Surya Guardian",
        sessionEntropySeed: `seed-${lang}`,
      });
      expect(dna.ageBracket).toBe("adult");
      expect(dna.gender).toBe("male");
      expect(dna.heroVisualDescription).toMatch(/salt-and-pepper|40-year-old|39-year-old/i);
      expect(dna.lockedMasterStylePrompt).toBe(LOCKED_MASTER_ART_STYLE_PROMPT);

      const heroIdentity = deriveKundaliHeroIdentity(wrapped);
      expect(heroIdentity.heroAlias.trim().split(/\s+/)).toHaveLength(2);
      expect(heroIdentity.exclusivityRibbon.toLowerCase()).toContain(wrapped.user.name.toLowerCase());
      if (lang !== "en") {
        expect(heroIdentity.heroAlias).not.toMatch(/[A-Za-z]/);
      }
    }
  });

  it("renders A4 Graphic Novel layouts, WhatsApp Share Card, Preview Flip lock, and Family Bundle Upsell presets", () => {
    const sampleInput: KundliInput = {
      name: "Meera",
      birthDate: "1994-11-04",
      birthTime: "06:25",
      latitude: 12.9716,
      longitude: 77.5946,
      gender: "Female",
    };
    const kundli = calculateKundli(sampleInput, { ayanamsaModel: "lahiri" });
    const astrology = buildAstrologyDataJSON({
      input: sampleInput,
      kundli,
      language: "kn",
      birthPlace: "Bengaluru",
    });
    const heroIdentity = deriveKundaliHeroIdentity(astrology);
    const dna = buildCharacterDNA({
      astrology,
      heroTitle: heroIdentity.heroAlias,
      sessionEntropySeed: "render-test-01",
    });

    const pages = Array.from({ length: 37 }, (_, i) => {
      const num = i + 1;
      if (num === 1) {
        return {
          pageNumber: 1,
          layoutTemplate: "splash_cover" as const,
          panels: [
            {
              panelId: "p1-cover",
              panelIndex: 0,
              cameraAngle: "dramatic-low-angle" as const,
              visualPrompt: "Heroic 32yo Indian woman portrait at sunrise temple veranda, 30% top clean negative space.",
              artImageDataUrl: "data:image/png;base64,iVBORw0KGgo=",
              dialogues: [],
            },
          ],
          coverMetadata: {
            masthead: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
            issueTag: "#01",
            collectorSeal: "ಸಂಗ್ರಹ ಆವೃತ್ತಿ",
            heroName: astrology.user.name,
            heroAlias: heroIdentity.heroAlias,
            exclusivityRibbon: heroIdentity.exclusivityRibbon,
            heroTitle: heroIdentity.heroAlias,
            lagnaBadge: astrology.kundali.lagna,
            rashiBadge: astrology.kundali.chandraRashi,
            nakshatraBadge: astrology.kundali.nakshatra,
            languageLabel: "ಕನ್ನಡ",
          },
        };
      }
      if (num === 37) {
        return {
          pageNumber: 37,
          layoutTemplate: "back_cover_upsell" as const,
          panels: [],
          backCoverMetadata: {
            yogiShieldTitle: "ಯೋಗಿ ರಕ್ಷಾ ಕವಚ",
            yogiPlanet: astrology.analysis.yogiPlanet,
            luckyColor: astrology.analysis.luckyColor,
            luckyColorHex: astrology.analysis.luckyColorHex,
            luckyDirection: astrology.analysis.luckyDirection,
            luckyDay: astrology.analysis.luckyDay,
            nakshatraTree: astrology.analysis.nakshatraTree,
            dailyMantra: astrology.analysis.dailyMantra,
            familyUpsellHeadline: "ಕುಟುಂಬದವರಿಗೂ ಕಾಮಿಕ್ ಉಡುಗೊರೆ",
            familyUpsellBody: "ನಿಮ್ಮ ಜೀವನಸಂಗಾತಿ ಮತ್ತು ಮಕ್ಕಳಿಗಾಗಿ ೩೭-ಪುಟಗಳ ಕಾಮಿಕ್ ಪಡೆಯಿರಿ.",
            familyBundleOffer: "FAMILY PACK 20% OFF",
            qrTargetUrl: "https://baggonapanchanga.com/?ref=hero-meera&lang=kn&offer=family-pack",
            qrDataUrl: "data:image/png;base64,iVBORw0KGgo=",
          },
        };
      }
      const layouts = [
        "three_panel_cinematic",
        "four_panel_grid",
        "five_panel_action",
        "kundali_lore_page",
        "dramatic_reveal_splash",
      ] as const;
      const tmpl = layouts[(num - 2) % layouts.length]!;
      return {
        pageNumber: num,
        chapterNumber: Math.min(18, Math.ceil((num - 1) / 2)),
        chapterTitle: `ಅಧ್ಯಾಯ ${num}`,
        actLabel: "ಪರ್ವ",
        layoutTemplate: tmpl,
        panels: [
          {
            panelId: `p${num}-0`,
            panelIndex: 0,
            cameraAngle: "wide-establishing" as const,
            visualPrompt: "Hero and Guruji discussing sacred Vedic chart under warm golden sunlight with clean top space.",
            narrationBox: {
              text: "ಶುಭ ಲಗ್ನದಲ್ಲಿ ನಿಮ್ಮ ಕಥೆ ಆರಂಭ.",
              position: "top" as const,
            },
            artImageDataUrl: "data:image/png;base64,iVBORw0KGgo=",
            dialogues: [
              {
                speaker: astrology.user.name,
                speakerRole: "hero" as const,
                text: "ಗುರುಗಳೇ, ಮುಂದಿನ ದಾರಿ ಹೇಗಿದೆ?",
                bubbleType: "speech" as const,
                position: "top-left" as const,
                tailDirection: "down-left" as const,
              },
            ],
          },
        ],
        ...(tmpl === "kundali_lore_page"
          ? {
              loreVisual: {
                kind: "rashi_kundali" as const,
                title: "ಜನ್ಮ ಕುಂಡಲಿ",
                subtitle: astrology.kundali.lagna,
                highlights: [astrology.kundali.chandraRashi],
              },
            }
          : {}),
      };
    });

    const script = ComicBookScriptSchema.parse({
      scriptId: "hero-meera-test",
      sessionEntropySeed: "seed-123",
      language: "kn",
      issueNumber: "#01",
      seriesTitle: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
      subtitle: astrology.kundali.lagna,
      collectorBadge: "ಸಂಗ್ರಹ",
      heroName: astrology.user.name,
      heroAlias: heroIdentity.heroAlias,
      heroTitle: heroIdentity.combinedDisplay,
      characterDNA: dna,
      pages,
    });

    const { container: rendererDom } = render(
      <ComicBookRenderer script={script} astrology={astrology} pageFilter={[1, 2, 5, 37]} />
    );
    expect(rendererDom.querySelectorAll(".comic-page")).toHaveLength(4);
    expect(rendererDom.querySelectorAll(".panel-top-dock").length).toBeGreaterThan(0);
    expect(rendererDom.querySelectorAll(".panel-bottom-dock").length).toBeGreaterThan(0);
    expect(rendererDom.querySelectorAll(".lore-graphic").length).toBeGreaterThan(0);
    expect(rendererDom.textContent).toContain(heroIdentity.heroAlias);
    expect(rendererDom.textContent).toContain(heroIdentity.exclusivityRibbon);
    expect(rendererDom.textContent).toContain(UI_LABELS_7L.kn.scanToCreateForFamily);

    const { container: shareDom } = render(
      <WhatsAppShareCardView script={script} qrDataUrl="data:image/png;base64,iVBORw0KGgo=" />
    );
    expect(shareDom.textContent).toContain(UI_LABELS_7L.kn.scanForYours);

    let selectedPresetUrl = "";
    render(
      <FamilyBundleUpsellModal
        open={true}
        onClose={() => {}}
        language="kn"
        result={{
          stage: "complete",
          pdfBase64: "JVBERi0=",
          pdfSizeBytes: 1024,
          shareCardBase64: "data:image/png;base64,iVBORw0KGgo=",
          shareCardSizeBytes: 512,
          qrTargetUrl: buildFamilyReferralUrl({ heroId: "hero-meera-test", lang: "kn" }),
          qrDataUrl: "data:image/png;base64,iVBORw0KGgo=",
          pageCount: 37,
          generationMs: 1000,
          imageModelUsed: "studio-compositor",
          scriptMetadata: {
            scriptId: "hero-meera-test",
            seriesTitle: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
            heroTitle: "ಚಂದ್ರ ನಾಯಕಿ",
            heroName: astrology.user.name,
            language: "kn",
            coverAvatarDataUrl: "data:image/png;base64,iVBORw0KGgo=",
            page1CoverDataUrl: "data:image/png;base64,iVBORw0KGgo=",
            page2PreviewDataUrl: "",
            page2TeaserLines: [],
          },
        }}
        onSelectFamilyPreset={({ referralUrl }) => {
          selectedPresetUrl = referralUrl;
        }}
      />
    );
    const spouseBtn = screen.getByText(/ಜೀವನಸಂಗಾತಿಗಾಗಿ ರಚಿಸಿ/i);
    fireEvent.click(spouseBtn);
    expect(selectedPresetUrl).toContain("ref=hero-meera-test");
    expect(selectedPresetUrl).toContain("lang=kn");
    expect(selectedPresetUrl).toContain("offer=family-pack");
    expect(selectedPresetUrl).toContain("relation=spouse");

    cleanup();
    const { container: previewDom } = render(
      <ComicPreviewFlipCard astrology={astrology} language="en" isPaywallLocked={true} />
    );
    fireEvent.click(screen.getByRole("button", { name: /Page 2: Chapter 1 Teaser/i }));
    expect(previewDom.textContent).toContain("Unlock All 24 Collector's Pages");

    const { container: deluxePreviewDom } = render(
      <ComicPreviewFlipCard astrology={astrology} language="en" isPaywallLocked={true} editionPages={37} />
    );
    const teaserBtns = screen.getAllByRole("button", { name: /Page 2: Chapter 1 Teaser/i });
    fireEvent.click(teaserBtns[teaserBtns.length - 1]!);
    expect(deluxePreviewDom.textContent).toContain("Unlock All 37 Collector's Pages");
  });

  it("enforces 25 dignified emotions, 9 chart-accurate Navagraha visuals, choreography diversity, and dHash uniqueness auto-heal", async () => {
    expect(ComicEmotionSchema.options).toHaveLength(25);
    for (const emo of ComicEmotionSchema.options) {
      expect(EMOTION_ACTING_REGISTRY[emo].facialMicroExpression.length).toBeGreaterThan(10);
      expect(formatEmotionActingForPrompt("Hero", emo)).toContain(emo);
    }

    expect(Object.keys(NAVAGRAHA_VISUAL_BLUEPRINTS)).toHaveLength(9);

    const sampleInput: KundliInput = {
      name: "Ananya",
      birthDate: "1994-06-15",
      birthTime: "08:30",
      latitude: 12.9716,
      longitude: 77.5946,
      gender: "Female",
    };
    const kundli = calculateKundli(sampleInput, { ayanamsaModel: "lahiri" });
    const astrology = buildAstrologyDataJSON({ input: sampleInput, kundli, language: "kn", birthPlace: "Bengaluru" });
    const allowedGrahas = getAllowedActiveGrahasForChart(astrology);
    expect(allowedGrahas.length).toBeGreaterThanOrEqual(7);

    const ch1Grahas = resolveChapterRealGrahas(1, astrology);
    for (const g of ch1Grahas) {
      expect(allowedGrahas).toContain(g);
    }
    expect(
      buildLocalizedInkingProgressMessage({ lang: "kn", pageNumber: 3, totalPages: 37, activeGraha: ch1Grahas[0], storyBeat: "twist" })
    ).toContain("ಪುಟ 3/37");

    const identity = deriveKundaliHeroIdentity(astrology);
    const dna = buildCharacterDNA({ astrology, heroTitle: identity.heroAlias, sessionEntropySeed: "choreo-test-1" });

    // Intentionally construct monotonous consecutive cameraShot + repeated heroEmotion + invalid cosmic planet
    const testPages = [
      {
        pageNumber: 1,
        layoutTemplate: "splash_cover" as const,
        panels: [
          {
            panelId: "p1-cover",
            panelIndex: 0,
            cameraAngle: "dramatic-low-angle" as const,
            cameraShot: "dramatic_low_angle" as const,
            storyBeat: "hook" as const,
            featuredSubjects: ["hero" as const, "living_graha" as const],
            heroEmotion: "fierce_determination" as const,
            gurujiEmotion: null,
            astroVisuals: { hasCosmicManifestation: true, activeGrahas: [ch1Grahas[0]!], interactionMode: "nakshatra_constellation_projection" as const, lifeImpactVisual: "Cover constellation" },
            settingEnvironment: "Cover Arch",
            physicalAction: "Heroic stance",
            lightingMood: "Golden",
            visualPrompt: "Heroic poster cover with clean top space. NO TEXT IN IMAGE.",
            dialogues: [],
          },
        ],
      },
      {
        pageNumber: 2,
        chapterNumber: 1,
        layoutTemplate: "three_panel_cinematic" as const,
        panels: [0, 1, 2].map((idx) => ({
          panelId: `p2-c1-${idx}`,
          panelIndex: idx,
          cameraAngle: "medium-two-shot" as const,
          cameraShot: "medium_dialogue" as const,
          storyBeat: "hook" as const,
          featuredSubjects: ["hero" as const, "guruji" as const],
          heroEmotion: "anxious_crossroads" as const,
          gurujiEmotion: "warm_compassion" as const,
          astroVisuals: { hasCosmicManifestation: false, activeGrahas: [], interactionMode: null, lifeImpactVisual: null },
          settingEnvironment: "Repeated Room",
          physicalAction: "Talking urgently",
          lightingMood: "Twilight",
          visualPrompt: "Scene panel in twilight room with clean top space. NO TEXT IN IMAGE.",
          dialogues: [],
        })),
      },
    ];

    enforceBookChoreographyDiversity(testPages as any, astrology);

    const interiorPanels = testPages[1]!.panels;
    expect(new Set(interiorPanels.map((p) => p.cameraShot)).size).toBe(3);
    expect(interiorPanels[0]!.heroEmotion).not.toBe(interiorPanels[1]!.heroEmotion);
    expect(interiorPanels[1]!.heroEmotion).not.toBe(interiorPanels[2]!.heroEmotion);
    expect(interiorPanels.filter((p) => p.astroVisuals.hasCosmicManifestation).length).toBeGreaterThanOrEqual(2);

    // Perceptual dHash Auto-Heal test: feed identical buffers for panels 1 & 2, verify auto-regeneration resolves to 0 duplicates & 0 collisions
    const makeDistinctStripeBuf = async (stripeVariant: number) =>
      sharp({
        create: { width: 320, height: 180, channels: 3, background: { r: 20 + stripeVariant * 30, g: 30, b: 80 } },
      })
        .composite([
          {
            input: Buffer.from(
              `<svg width="320" height="180" xmlns="http://www.w3.org/2000/svg">
                <circle cx="${40 + stripeVariant * 65}" cy="${35 + (stripeVariant % 3) * 40}" r="36" fill="#FACC15"/>
                <rect x="${stripeVariant % 2 === 0 ? 180 : 10}" y="15" width="90" height="145" fill="#F97316"/>
              </svg>`
            ),
            top: 0,
            left: 0,
          },
        ])
        .jpeg()
        .toBuffer();

    const buf0 = await makeDistinctStripeBuf(0);
    const clonedBuf = Buffer.from(buf0); // exact clone!
    const buf2 = await makeDistinctStripeBuf(2);
    const buf3 = await makeDistinctStripeBuf(3);

    const scriptStub = {
      scriptId: "test-uniq",
      sessionEntropySeed: "seed-u",
      language: "en",
      issueNumber: "#1",
      seriesTitle: "Baggona",
      subtitle: "Sub",
      collectorBadge: "Collector",
      heroName: "Ananya",
      heroTitle: "Hero",
      characterDNA: dna,
      pages: [
        testPages[0],
        testPages[1],
        ...Array.from({ length: 35 }, (_, k) => ({
          pageNumber: k + 3,
          layoutTemplate: k + 3 === 37 ? ("back_cover_upsell" as const) : ("three_panel_cinematic" as const),
          panels: [],
        })),
      ],
    } as any;

    const runId = "run-uniq-check";
    const bufferMap = new Map<string, Buffer>([
      [`${runId}_p1_panel0`, buf0],
      [`${runId}_p2_panel0`, clonedBuf],
      [`${runId}_p2_panel1`, buf2],
      [`${runId}_p2_panel2`, buf3],
    ]);

    const auditReport = await verifyAndAutoHealBookUniqueness({
      generationRunId: runId,
      script: scriptStub,
      bufferMap,
      pageFilter: [1, 2],
      maxRetries: 2,
      regeneratePanel: async ({ retryIndex }) => makeDistinctStripeBuf(4 + retryIndex),
    });

    expect(auditReport.duplicateImageCount).toBe(0);
    expect(auditReport.regenerationsPerformed).toBeGreaterThanOrEqual(1);
    expect(auditReport.perceptualNearCloneCollisions).toBe(0);
    expect(auditReport.minHammingDistance).toBeGreaterThan(12);
  });

  it("enforces South Indian house parity, speaker-bubble alignment, emotion polarity sync, and 7L script purity", () => {
    // 1. South Indian Whole-Sign house parity check
    const childInput: KundliInput = {
      name: "Sanchita",
      birthDate: "2020-02-14",
      birthTime: "11:20",
      latitude: 14.5479,
      longitude: 74.3188,
      gender: "Female",
    };
    const childKundli = calculateKundli(childInput, { ayanamsaModel: "lahiri" });
    const astroKn = buildAstrologyDataJSON({
      input: childInput,
      kundli: childKundli,
      language: "kn",
      birthPlace: "Sirsi",
    });

    for (const p of astroKn.kundali.planets) {
      const expectedHouse = ((p.rashiIndex - astroKn.kundali.lagnaIndex + 12) % 12) + 1;
      expect(p.house).toBe(expectedHouse);
      const box = astroKn.kundali.houses.find((h) => h.houseNumber === p.house);
      expect(box?.rashiIndex).toBe(p.rashiIndex);
    }

    // 2. Choreographer sync check (missing Guruji, inverted tail, panic face on positive speech, thought bubble cap)
    const messyPages = [
      {
        pageNumber: 2,
        chapterNumber: 1,
        chapterTitle: "ಪ್ರಸ್ತುತ ದಶಾ ಪ್ರಭಾವ",
        layoutTemplate: "three_panel_cinematic" as const,
        panels: [0, 1, 2, 3, 4].map((idx) => ({
          panelId: `p2-fix-${idx}`,
          panelIndex: idx,
          storyBeat: "twist" as const,
          subjectLayout: "symbolic_no_character" as const,
          featuredSubjects: ["symbolic_parable" as const],
          heroEmotion: "overwhelmed_storm" as const,
          gurujiEmotion: null,
          astroVisuals: { hasCosmicManifestation: true, activeGrahas: ["guru" as const], interactionMode: "blessing_empowerment" as const, lifeImpactVisual: "Aura" },
          cameraShot: "medium_dialogue" as const,
          cameraAngle: "medium-two-shot" as const,
          settingEnvironment: "Temple courtyard",
          physicalAction: "Talking",
          lightingMood: "Gold",
          visualPrompt: "Scene. NO TEXT IN IMAGE.",
          dialogues: [
            {
              speaker: "ಗುರೂಜಿ",
              speakerRole: "guruji" as const,
              text: "ಈಗ ನನಗೆ ಸಂಪೂರ್ಣ ಧೈರ್ಯ ಮತ್ತು ಸಂತೋಷ ಸಿಕ್ಕಿದೆ!",
              bubbleType: "thought" as const,
              position: "top-left" as const,
              tailDirection: "down-left" as const,
            },
            {
              speaker: "Sanchita",
              speakerRole: "hero" as const,
              text: "ನನಗೆ ಚಿತ್ರ ಬಿಡಿಸುವುದು ತುಂಬಾ ಇಷ್ಟ ಮತ್ತು ಸಂತೋಷ!",
              bubbleType: "thought" as const,
              isInternalThought: idx < 4,
              position: "top-left" as const,
              tailDirection: "down-left" as const,
            },
          ],
        })),
      },
    ];
    // Overwrite subjectLayout to force choreographer restoration of speakers & alignment
    messyPages[0]!.panels.forEach((p, idx) => {
      (p as any).subjectLayout = idx % 2 === 0 ? "hero_left_guruji_right" : "guruji_left_hero_right";
      (p as any).featuredSubjects = ["hero"]; // intentionally drop guruji!
    });

    applyPanelChoreographerAcrossBook(messyPages as any);
    const choreoAudit = auditChoreographerCompliance(messyPages as any);
    expect(choreoAudit.speakerMissingFromPanelCount).toBe(0);
    expect(choreoAudit.bubbleTailWrongSideCount).toBe(0);
    expect(choreoAudit.positiveDialogueWithPanicFaceCount).toBe(0);
    expect(choreoAudit.thoughtBubbleCount).toBeLessThanOrEqual(3);

    // 3. 7-Language script purity guard: strip raw English parentheticals & foreign glyphs across a 37-page script
    const fillerPages = Array.from({ length: 37 }, (_, i) => {
      const pNum = i + 1;
      if (pNum === 1) {
        return {
          pageNumber: 1,
          layoutTemplate: "splash_cover" as const,
          panels: [
            {
              panelId: "p1-purity-cover",
              panelIndex: 0,
              subjectLayout: "hero_center" as const,
              featuredSubjects: ["hero" as const],
              heroEmotion: "confident_pride" as const,
              gurujiEmotion: null,
              cameraAngle: "dramatic-low-angle" as const,
              visualPrompt: "Hero standing proudly in temple courtyard overlooking sunrise. NO TEXT IN IMAGE.",
              dialogues: [],
            },
          ],
        };
      }
      if (pNum === 2) {
        return {
          pageNumber: 2,
          chapterNumber: 1,
          chapterTitle: "ಬಾಲಾರಿಷ್ಟ ರಕ್ಷಣೆ (Balarishta Dosha)",
          actLabel: "ಪರ್ವ ೧ • ವರ್ತಮಾನ",
          layoutTemplate: "three_panel_cinematic" as const,
          pageTurnHook: "UNIQUE_CLIFFHANGER_NOT_IN_FOOTER",
          panels: [
            {
              panelId: "p2-clean-0",
              panelIndex: 0,
              subjectLayout: "hero_left_guruji_right" as const,
              featuredSubjects: ["hero" as const, "guruji" as const],
              heroEmotion: "radiant_smile" as const,
              gurujiEmotion: "warm_compassion" as const,
              cameraAngle: "medium-two-shot" as const,
              visualPrompt: "Hero and Guruji conversing peacefully in sunlit coastal pavilion. NO TEXT IN IMAGE.",
              narrationBox: { text: "ನೇರಳೆ ಮರ (Jamun Tree) ಹಾಗೂ ಶನಿ ಶಾಂತಿ", position: "top" as const },
              dialogues: [
                {
                  speaker: "ಗುರೂಜಿ",
                  speakerRole: "guruji" as const,
                  text: "విజయల ಮೈಯಾ D ಆಟಗಳು ಶುಭ ಫಲ",
                  bubbleType: "speech" as const,
                  position: "top-right" as const,
                  tailDirection: "down-right" as const,
                },
              ],
            },
          ],
        };
      }
      if (pNum === 5) {
        return {
          pageNumber: 5,
          chapterNumber: 2,
          chapterTitle: "ಗೋಚಾರ ಫಲ",
          actLabel: "ಪರ್ವ ೧ • ಕಾಲಚಕ್ರ",
          layoutTemplate: "kundali_lore_page" as const,
          loreVisual: { kind: "dasha_timeline" as const, title: "ದಶಾ ಕಾಲಚಕ್ರ", subtitle: "ಗುರು-ಶನಿ", highlights: [] },
          panels: [],
        };
      }
      if (pNum === 7) {
        return {
          pageNumber: 7,
          chapterNumber: 3,
          chapterTitle: "ಜನ್ಮ ಕುಂಡಲಿ",
          actLabel: "ಪರ್ವ ೨ • ಜನ್ಮ",
          layoutTemplate: "kundali_lore_page" as const,
          loreVisual: { kind: "rashi_kundali" as const, title: "ಜನ್ಮ ಕುಂಡಲಿ", subtitle: astroKn.kundali.lagna, highlights: [] },
          panels: [],
        };
      }
      if (pNum === 29) {
        return {
          pageNumber: 29,
          chapterNumber: 14,
          chapterTitle: "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭಾಗ್ಯೋದಯ",
          actLabel: "ಪರ್ವ ೪ • ಉದಯ",
          layoutTemplate: "kundali_lore_page" as const,
          loreVisual: { kind: "five_year_forecast" as const, title: "೫ ವರ್ಷ ಗ್ರಾಫ್", subtitle: "೨೦೨೬-೨೦೩೦", highlights: [] },
          panels: [],
        };
      }
      if (pNum === 37) {
        return {
          pageNumber: 37,
          layoutTemplate: "back_cover_upsell" as const,
          panels: [],
          backCoverMetadata: {
            yogiShieldTitle: "ಯೋಗಿ ರಕ್ಷಾ ಕವಚ",
            yogiPlanet: astroKn.analysis.yogiPlanet,
            luckyColor: astroKn.analysis.luckyColor,
            luckyColorHex: astroKn.analysis.luckyColorHex,
            luckyDirection: astroKn.analysis.luckyDirection,
            luckyDay: astroKn.analysis.luckyDay,
            nakshatraTree: astroKn.analysis.nakshatraTree,
            dailyMantra: astroKn.analysis.dailyMantra,
            familyUpsellHeadline: "ಕುಟುಂಬದವರಿಗೂ ಉಡುಗೊರೆ",
            familyUpsellBody: "ಕುಟುಂಬದವರಿಗಾಗಿ ೩೭ ಪುಟಗಳ ಕಾಮಿಕ್ ಪಡೆಯಿರಿ.",
            familyBundleOffer: "ಕುಟುಂಬ ಪ್ಯಾಕ್ ಕೊಡುಗೆ",
            qrTargetUrl: "https://baggonapanchanga.com/?ref=sanchita&lang=kn&offer=family-pack",
          },
        };
      }
      return {
        pageNumber: pNum,
        chapterNumber: Math.min(18, Math.ceil((pNum - 1) / 2)),
        chapterTitle: `ಅಧ್ಯಾಯ ${pNum}`,
        actLabel: "ಪರ್ವ ೨",
        layoutTemplate: "three_panel_cinematic" as const,
        panels: [],
      };
    });

    const pollutedScript = ComicBookScriptSchema.parse({
      scriptId: "purity-test",
      sessionEntropySeed: "seed-purity-1",
      language: "kn",
      issueNumber: "#೧",
      seriesTitle: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
      subtitle: "ವೃಷಭ",
      collectorBadge: "ಸಂಗ್ರಹ",
      heroName: "ಸಂಚಿತಾ",
      heroAlias: "ಧ್ರುವ ತಾರೆ",
      heroTitle: "ಧ್ರುವ ತಾರೆ",
      characterDNA: buildCharacterDNA({ astrology: astroKn, heroTitle: "ಧ್ರುವ ತಾರೆ", sessionEntropySeed: "seed-purity-1" }),
      pages: fillerPages,
    });

    sanitizeScriptLocalization7L(pollutedScript, astroKn);
    const purityReport = auditScriptPurity7L(pollutedScript);
    expect(purityReport.foreignScriptLeakCount).toBe(0);
    expect(purityReport.unlocalizedEnglishLeakCount).toBe(0);
    const p2 = pollutedScript.pages.find((p) => p.pageNumber === 2)!;
    expect(p2.chapterTitle).not.toContain("Balarishta Dosha");
    expect(p2.panels[0]!.narrationBox?.text).not.toContain("Jamun Tree");

    // 4. Verify footer omits duplicate cliffhanger, Gochara is localized, and 5-year cards render
    const { container: loreCheckDom } = render(
      <ComicBookRenderer script={pollutedScript} astrology={astroKn} pageFilter={[2, 5, 7, 29, 37]} />
    );
    const footerText = Array.from(loreCheckDom.querySelectorAll(".comic-footer-strip"))
      .map((el) => el.textContent || "")
      .join(" ");
    expect(footerText).not.toContain("UNIQUE_CLIFFHANGER_NOT_IN_FOOTER");
    expect(loreCheckDom.textContent).not.toContain("Saturn: caution");
    expect(loreCheckDom.textContent).toContain(UI_LABELS_7L.kn.yearPeakTag);
    expect(loreCheckDom.textContent).toContain(UI_LABELS_7L.kn.scanToCreateForFamily);
    cleanup();
  });

  it("enforces circuit-breaker 21h limit:0 lockouts, PII scrubbing, SSRF blocking, XSS escaping, and signed artifact caching", async () => {
    resetAllCircuitBreakers();
    const cls = classifyProviderFailure(429, "QuotaFailure limit: 0 RESOURCE_EXHAUSTED");
    expect(cls.classification).toBe("limit_zero_21h");
    expect(cls.minimumLockMs).toBeGreaterThanOrEqual(21 * 60 * 60 * 1000);

    tripProviderCircuit({
      providerId: "gemini:image",
      durationMs: cls.tripDurationMs,
      minimumLockMs: cls.minimumLockMs,
      autoResetDailyUtc: true,
      reason: "limit: 0",
    });
    expect(isProviderCircuitOpen("gemini:image")).toBe(true);

    const scrubbed = scrubPIIForImagePrompt(
      "Meera Sharma email meera@example.com phone +91-9876543210 born 1994-06-15 in Bengaluru",
      { name: "Meera Sharma", birthDate: "1994-06-15", birthPlace: "Bengaluru", phone: "+91-9876543210", email: "meera@example.com" }
    );
    expect(detectRemainingPii(scrubbed, { name: "Meera Sharma", birthDate: "1994-06-15", birthPlace: "Bengaluru" })).toHaveLength(0);
    expect(redactSecrets("AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234")).not.toContain("AIza");

    await expect(validateSafeProviderUrl("http://169.254.169.254/latest/meta-data/")).rejects.toThrow(/SSRF/i);
    await expect(validateSafeProviderUrl("https://evil.attacker.example/steal")).rejects.toThrow(/SSRF/i);
    await expect(validateSafeProviderUrl("https://api.cloudflare.com/client/v4/accounts/acc/ai/run/x")).resolves.toBeTruthy();

    expect(escapeHtml(`<script>alert('1')</script>"&`)).not.toContain("<script>");
    expect(sanitizeDataImageUri("https://evil.example.com/a.png")).toBe("");
    expect(sanitizeDataImageUri("data:image/jpeg;base64,/9j/4AAQ")).toBe("data:image/jpeg;base64,/9j/4AAQ");

    const granted = saveSignedArtifact({
      stage: "complete",
      pdfBase64: "JVBERi0=",
      pdfSizeBytes: 5,
      shareCardBase64: "data:image/png;base64,iVBORw0KGgo=",
      shareCardSizeBytes: 12,
      qrTargetUrl: "https://baggonapanchanga.com/?ref=test",
      qrDataUrl: "data:image/png;base64,iVBORw0KGgo=",
      pageCount: 37,
      generationMs: 500,
      imageModelUsed: "cloudflare:flux-1-schnell",
      scriptMetadata: {},
    });
    expect(readVerifiedSignedArtifact(granted.artifactId, granted.downloadToken)?.pageCount).toBe(37);
    expect(readVerifiedSignedArtifact(granted.artifactId, "forged.token")).toBeNull();
  });

  it("handles Vercel serverless mode cleanly (isPlaywrightBrowserAvailable=false -> client_dom_pdf hydration)", async () => {
    const prevVercel = process.env.VERCEL;
    const savedEnv: Record<string, string | undefined> = {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      VITE_GEMINI_API_KEY: process.env.VITE_GEMINI_API_KEY,
      GROQ_API_KEY: process.env.GROQ_API_KEY,
      OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
      CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
      CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
      HF_TOKEN: process.env.HF_TOKEN,
      VITE_HF_API_KEY: process.env.VITE_HF_API_KEY,
    };
    process.env.VERCEL = "1";
    for (const k of Object.keys(savedEnv)) delete process.env[k];
    try {
      const { isPlaywrightBrowserAvailable } = await import("../comic/pdfExportService");
      expect(await isPlaywrightBrowserAvailable()).toBe(false);

      // Trip AI Horde circuit breaker so offline test doesn't wait on network DNS
      tripProviderCircuit({
        providerId: "aihorde:community",
        durationMs: 60_000,
        reason: "offline unit test",
      });

      const { handleGenerateComicPdfRequest } = await import("../comic/comicPipelineServer");
      const { EventEmitter } = await import("node:events");
      const req = new EventEmitter() as any;
      req.method = "POST";
      req.headers = {
        "content-type": "application/json",
        accept: "text/event-stream",
        origin: "https://baggonapanchanga.com",
        "x-forwarded-for": "127.0.0.1",
      };
      req.body = {
        action: "generate_pdf",
        stream: true,
        fastSmokeMode: true,
        pageFilter: [1, 2, 3, 37],
        input: {
          name: "Ananya",
          birthDate: "1996-04-12",
          birthTime: "09:15",
          latitude: 12.9716,
          longitude: 77.5946,
          gender: "Female",
        },
        language: "kn",
      };
      let completeEvent: any = null;
      const streamedImgs = new Map<string, string>();
      const res: any = {
        statusCode: 200,
        headers: {},
        setHeader(k: string, v: string) {
          this.headers[k] = v;
        },
        write(chunk: Buffer | string) {
          const text = chunk.toString();
          for (const frame of text.split("\n\n")) {
            const dataLine = frame
              .split("\n")
              .find((l) => l.startsWith("data:"))
              ?.slice(5)
              .trim();
            if (!dataLine) continue;
            const parsed = JSON.parse(dataLine);
            if (parsed.stage === "inking" && parsed.panelId && parsed.previewDataUrl) {
              streamedImgs.set(parsed.panelId, parsed.previewDataUrl);
            } else if (parsed.stage === "complete") {
              completeEvent = parsed;
            }
          }
        },
        end() {},
      };
      await handleGenerateComicPdfRequest(req, res);
      expect(res.statusCode).toBe(200);
      expect(completeEvent?.renderMode).toBe("client_dom_pdf");
      expect(completeEvent?.clientRenderScript?.pages?.length).toBe(37);
      expect(completeEvent?.qrDataUrl).toMatch(/^data:image\/png;base64,/);
      expect(streamedImgs.size).toBeGreaterThan(0);
    } finally {
      resetAllCircuitBreakers();
      for (const [k, v] of Object.entries(savedEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
    }
  }, 30_000);

  it("ensures pure-Node no-sharp open-studio fallback emits unique valid images and preserves extracted 7L locale maps", async () => {
    const spy = vi.spyOn(optionalSharpMod, "loadOptionalSharp").mockResolvedValue(null);
    try {
      const hashes = new Set<string>();
      const sampleContexts = [
        { pageNumber: 1, panelIndex: 0, subjectLayout: "hero_center" as const },
        { pageNumber: 2, panelIndex: 0, subjectLayout: "hero_left_guruji_right" as const },
        { pageNumber: 2, panelIndex: 1, subjectLayout: "guruji_center" as const },
        { pageNumber: 3, panelIndex: 0, subjectLayout: "symbolic_no_character" as const },
        { pageNumber: 4, panelIndex: 0, subjectLayout: "hero_center" as const },
        { pageNumber: 4, panelIndex: 1, subjectLayout: "hero_left_guruji_right" as const },
        { pageNumber: 5, panelIndex: 0, subjectLayout: "guruji_center" as const },
        { pageNumber: 6, panelIndex: 0, subjectLayout: "symbolic_no_character" as const },
      ];
      for (let i = 0; i < sampleContexts.length; i += 1) {
        const res = await renderOpenStudioComicPanel({
          targetWidth: 640,
          targetHeight: 480,
          fallbackContext: {
            ageYears: 31,
            gender: "male",
            sessionEntropySeed: "no-sharp-unit-test",
            ...sampleContexts[i],
          },
          seedOffset: i % 3,
        });
        expect(res.buffer.length).toBeGreaterThan(256);
        const parsed = optionalSharpMod.detectRasterFormatAndDimensions(res.buffer);
        expect(parsed?.width).toBeGreaterThan(0);
        expect(parsed?.height).toBeGreaterThan(0);
        const meta = await sharp(res.buffer).metadata();
        expect(meta.width).toBeGreaterThan(0);
        hashes.add(crypto.createHash("sha256").update(res.buffer).digest("hex"));
      }
      expect(hashes.size).toBe(sampleContexts.length);

      const png = optionalSharpMod.generatePureNodeGradientPng({
        width: 128,
        height: 128,
        topRgb: [15, 23, 42],
        bottomRgb: [69, 26, 3],
        accentRgb: [245, 158, 11],
        seed: 5,
      });
      const stampedA = optionalSharpMod.stampUniqueRasterChunk(png, "png-unique-a");
      const stampedB = optionalSharpMod.stampUniqueRasterChunk(png, "png-unique-b");
      expect(crypto.createHash("sha256").update(stampedA).digest("hex")).not.toBe(
        crypto.createHash("sha256").update(stampedB).digest("hex")
      );
      expect((await sharp(stampedA).metadata()).format).toBe("png");
    } finally {
      spy.mockRestore();
    }

    // Verify 7L locale extraction from antarangaService preserves complete maps without pulling firebase/indexedDb
    const langs = ["kn", "en", "hi", "ta", "te", "ml", "mr"] as const;
    const grahas = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"] as const;
    for (const lang of langs) {
      for (let i = 0; i < 12; i += 1) {
        expect(MASTER_RASHI_7L[i]?.[lang]?.length).toBeGreaterThan(0);
        expect(ANTARANGA_RASHI_7L[i]?.[lang]?.length).toBeGreaterThan(0);
      }
      for (let i = 0; i < 27; i += 1) {
        expect(MASTER_NAKSHATRA_7L[i]?.[lang]?.length).toBeGreaterThan(0);
        expect(ANTARANGA_NAKSHATRA_7L[i]?.[lang]?.length).toBeGreaterThan(0);
      }
      for (const g of grahas) {
        expect(MASTER_GRAHA_7L[g]?.[lang]?.length).toBeGreaterThan(0);
        expect(ANTARANGA_GRAHA_7L[g]?.[lang]?.length).toBeGreaterThan(0);
      }
    }
  });
});
