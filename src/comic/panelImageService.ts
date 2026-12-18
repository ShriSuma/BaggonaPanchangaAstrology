import crypto from "node:crypto";
import type { MasterReferenceBundle } from "./characterSheetService";
import { formatCosmicVfxForPrompt, type NavagrahaKey } from "./cosmicAstroVisualsEngine";
import { formatEmotionActingForPrompt } from "./emotionActingEngine";
import {
  generateImageWithFailover,
  getImageProviderStartupDiagnostics,
} from "./providers/imageRouter";
import type { ComicBookScript, ComicLayoutTemplate, ComicPanel, SubjectLayout } from "./schemas";
import type { UserPiiProfile } from "./security/piiScrubber";
import { type UniquenessAuditReport, verifyAndAutoHealBookUniqueness } from "./uniquenessGuard";

export interface PanelArtProgress {
  completedPanels: number;
  totalPanels: number;
  currentPageNumber: number;
  panelId: string;
  previewDataUrl: string;
  activeGraha?: NavagrahaKey | null;
  storyBeat?: string;
}

export interface PanelImageGenerationSummary {
  generationRunId: string;
  totalGeneratedUnique: number;
  totalPanelsRendered: number;
  aiImageCount: number;
  imageModelUsed: string;
  uniquenessAudit: UniquenessAuditReport;
}

interface TargetDimensions {
  width: number;
  height: number;
  aspectRatio: "1:1" | "3:4" | "4:3" | "16:9" | "9:16";
}

function getDimensionsForSlot(
  layoutTemplate: ComicLayoutTemplate,
  panelIndex: number
): TargetDimensions {
  if (layoutTemplate === "splash_cover") {
    return { width: 1240, height: 1754, aspectRatio: "3:4" };
  }
  if (layoutTemplate === "full_splash_panel") {
    return { width: 1120, height: 1520, aspectRatio: "3:4" };
  }
  if (layoutTemplate === "two_panel_duet") {
    return { width: 1280, height: 740, aspectRatio: "16:9" };
  }
  if (layoutTemplate === "three_panel_cinematic") {
    return { width: 1280, height: 540, aspectRatio: "16:9" };
  }
  if (layoutTemplate === "dramatic_reveal_splash") {
    return panelIndex === 0
      ? { width: 1320, height: 920, aspectRatio: "4:3" }
      : { width: 650, height: 540, aspectRatio: "4:3" };
  }
  if (layoutTemplate === "kundali_lore_page") {
    return { width: 1280, height: 720, aspectRatio: "16:9" };
  }
  if (layoutTemplate === "five_panel_action") {
    if (panelIndex === 0) return { width: 1320, height: 480, aspectRatio: "16:9" };
    return { width: 650, height: 470, aspectRatio: "4:3" };
  }
  if (layoutTemplate === "four_panel_grid") {
    const wide = panelIndex === 0 || panelIndex === 3;
    return wide ? { width: 760, height: 640, aspectRatio: "4:3" } : { width: 550, height: 640, aspectRatio: "3:4" };
  }
  return { width: 880, height: 660, aspectRatio: "4:3" };
}

function describeSubjectPlacement(layout: SubjectLayout): string {
  switch (layout) {
    case "hero_left_guruji_right":
      return "SPATIAL COMPOSITION LOCK: Place the HERO cleanly in the LEFT third facing/gesturing toward the right. Place GURUJI cleanly in the RIGHT third facing/speaking toward the left. Leave luminous environmental/cosmic air between them.";
    case "guruji_left_hero_right":
      return "SPATIAL COMPOSITION LOCK: Place GURUJI cleanly in the LEFT third speaking/gesturing toward the right. Place the HERO cleanly in the RIGHT third listening/responding toward the left.";
    case "hero_center":
      return "SPATIAL COMPOSITION LOCK: Place ONLY the HERO dynamically near the center-lower frame in natural action; DO NOT draw Guruji in this frame.";
    case "guruji_center":
      return "SPATIAL COMPOSITION LOCK: Place ONLY GURUJI dynamically near the center-lower frame speaking/teaching; DO NOT draw the Hero in this frame.";
    case "symbolic_no_character":
    default:
      return "PURE SYMBOLIC / COSMIC SCENE: Depict ONLY nature, parable symbolism, architecture, and living volumetric cosmic/planetary light; DO NOT draw Hero or Guruji faces in this panel.";
  }
}

/**
 * Builds one cohesive, natively lit AI graphic novel scene prompt enforcing:
 * - Facial/attire identity ONLY from Reference Sheets (zero pose cloning or cutout sprites)
 * - Exact left/right spatial placement matching speech-bubble pointer tails
 * - Emotion micro-expressions aligned with dialogue sentiment (no sweatdrops on positive beats)
 * - Volumetric Navagraha celestial illumination painted naturally inside the scene
 */
export function buildUnifiedScenePrompt(params: {
  panel: ComicPanel;
  pageNumber: number;
  script: ComicBookScript;
  extraOverride?: string;
}): string {
  const { panel, pageNumber, extraOverride } = params;
  const heroBp = formatEmotionActingForPrompt("Hero", panel.heroEmotion);
  const guruBp = panel.gurujiEmotion ? formatEmotionActingForPrompt("Guruji", panel.gurujiEmotion) : "";
    const cosmicVfx = formatCosmicVfxForPrompt({
      hasCosmicManifestation: panel.astroVisuals.hasCosmicManifestation,
      activeGrahas: panel.astroVisuals.activeGrahas,
      interactionMode: panel.astroVisuals.interactionMode,
      lifeImpactVisual: panel.astroVisuals.lifeImpactVisual,
    });
    const livingGrahaNote =
      panel.astroVisuals.hasCosmicManifestation && panel.astroVisuals.activeGrahas.length > 0
        ? `Natively paint living volumetric celestial ${panel.astroVisuals.activeGrahas.join(" & ")} light in the sky illuminating faces and architecture (never flat pasted circles or stickers).`
        : "";

    return [
      `Scene P${pageNumber}-${panel.panelIndex + 1} (${panel.cameraShot}): ${panel.visualPrompt}`,
      describeSubjectPlacement(panel.subjectLayout),
      `Action: ${panel.physicalAction}. Setting: ${panel.settingEnvironment}. Lighting: ${panel.lightingMood}.`,
      `Hero expression: ${heroBp}${guruBp ? ` Guruji expression: ${guruBp}` : ""}`,
      cosmicVfx ? `Cosmic integration: ${cosmicVfx}` : "",
      livingGrahaNote,
      `Distinct framing & environment variation index #${pageNumber}-${panel.panelIndex + 1}.`,
      extraOverride ? `Composition shift: ${extraOverride}.` : "",
      "One unified cohesive illustration (zero sticker cutouts, zero split panels unless framing requires). Reserve top 32% clean open sky for lettering. NO embedded text or watermarks.",
    ]
      .filter(Boolean)
      .join(" ");
}

/**
 * Generates 100% unique unified AI artwork for every panel across target pages
 * keyed strictly by `${generationRunId}_p${pageNumber}_panel${panelIndex}`, followed by
 * automated SHA-256 deduplication and 64-bit sharp dHash near-clone verification (`hamming > 12`).
 * Permanently free of cutout sprite pasting and flat SVG circle planet overlays.
 */
export async function generateAllComicPanelImages(params: {
  script: ComicBookScript;
  refs: MasterReferenceBundle;
  userPiiProfile?: UserPiiProfile;
  apiKey?: string;
  hfToken?: string;
  pageFilter?: number[];
  maxHordeWaitMs?: number;
  deadlineAtMs?: number;
  onPanelComplete?: (progress: PanelArtProgress) => void;
}): Promise<PanelImageGenerationSummary> {
  const { script, refs, pageFilter, onPanelComplete } = params;
  const piiProfile: UserPiiProfile = params.userPiiProfile || {
    name: script.heroName,
    rawName: script.heroName,
  };
  const generationRunId = `${script.scriptId}-${crypto.randomBytes(3).toString("hex")}`;

  const targetPages =
    pageFilter && pageFilter.length > 0
      ? script.pages.filter((p) => pageFilter.includes(p.pageNumber))
      : script.pages;

  const jobs: Array<{ pageNumber: number; layoutTemplate: ComicLayoutTemplate; panel: ComicPanel }> = [];
  for (const page of targetPages) {
    for (const panel of page.panels) {
      jobs.push({ pageNumber: page.pageNumber, layoutTemplate: page.layoutTemplate, panel });
    }
  }

  const runBufferMap = new Map<string, Buffer>();
  const totalPanels = jobs.length;
  let completedPanels = 0;
  let aiImageCount = 0;
  let imageModelUsed = refs.imageModelUsed;

  const createLimiter = (concurrency: number) => {
    let active = 0;
    const queue: Array<() => void> = [];
    const next = () => {
      if (active >= concurrency || queue.length === 0) return;
      active += 1;
      const run = queue.shift()!;
      run();
    };
    return <T>(fn: () => Promise<T>): Promise<T> =>
      new Promise<T>((resolve, reject) => {
        queue.push(() => {
          Promise.resolve()
            .then(fn)
            .then(resolve, reject)
            .finally(() => {
              active -= 1;
              next();
            });
        });
        next();
      });
  };
  const limit = createLimiter(10);
  const providerDiag = getImageProviderStartupDiagnostics();
  if (providerDiag.warningMessage && process.env.NODE_ENV !== "test" && !process.env.VITEST) {
    console.warn(providerDiag.warningMessage);
  }

  const generateUnifiedPanelBuffer = async (args: {
    pageNumber: number;
    layoutTemplate: ComicLayoutTemplate;
    panel: ComicPanel;
    extraOverride?: string;
    seedBump?: number;
  }): Promise<Buffer> => {
    const { pageNumber, layoutTemplate, panel, extraOverride, seedBump = 0 } = args;
    const dims = getDimensionsForSlot(layoutTemplate, panel.panelIndex);
    const prompt = buildUnifiedScenePrompt({
      panel,
      pageNumber,
      script,
      extraOverride,
    });

    const isSymbolic = panel.subjectLayout === "symbolic_no_character";
    const needsHeroRef =
      !isSymbolic &&
      (panel.featuredSubjects.includes("hero") ||
        panel.featuredSubjects.includes("hero_childhood") ||
        panel.featuredSubjects.includes("hero_youth") ||
        panel.subjectLayout === "hero_center" ||
        panel.subjectLayout === "hero_left_guruji_right" ||
        panel.subjectLayout === "guruji_left_hero_right");
    const needsGuruRef =
      !isSymbolic &&
      (panel.featuredSubjects.includes("guruji") ||
        panel.subjectLayout === "guruji_center" ||
        panel.subjectLayout === "hero_left_guruji_right" ||
        panel.subjectLayout === "guruji_left_hero_right");

    const refImgs: Array<{ buffer: Buffer; mimeType: string }> = [];
    if (needsHeroRef) refImgs.push({ buffer: refs.heroRef.buffer, mimeType: refs.heroRef.mimeType });
    if (needsGuruRef) refImgs.push({ buffer: refs.guruRef.buffer, mimeType: refs.guruRef.mimeType });

    const skipExternal = Boolean(params.deadlineAtMs && Date.now() >= params.deadlineAtMs);
    const gen = await generateImageWithFailover({
      prompt,
      targetWidth: dims.width,
      targetHeight: dims.height,
      aspectRatio: dims.aspectRatio,
      seedOffset: pageNumber * 17 + panel.panelIndex + seedBump * 101,
      characterDna: script.characterDNA,
      userPiiProfile: piiProfile,
      referenceImages: refImgs,
      apiKey: params.apiKey,
      hfToken: params.hfToken,
      maxHordeWaitMs: params.maxHordeWaitMs,
      deadlineAtMs: params.deadlineAtMs,
      skipExternalProviders: skipExternal,
      fallbackContext: {
        pageNumber,
        panelIndex: panel.panelIndex,
        layoutTemplate,
        subjectLayout: panel.subjectLayout,
        featuredSubjects: panel.featuredSubjects,
        heroEmotion: panel.heroEmotion,
        gurujiEmotion: panel.gurujiEmotion,
        activeGrahas: panel.astroVisuals.activeGrahas,
      },
    });
    imageModelUsed = `${gen.providerId}/${gen.modelUsed}`;
    aiImageCount += 1;

    return gen.buffer;
  };

  await Promise.all(
    jobs.map((job) =>
      limit(async () => {
        const panelKey = `${generationRunId}_p${job.pageNumber}_panel${job.panel.panelIndex}`;
        const optimized = await generateUnifiedPanelBuffer({
          pageNumber: job.pageNumber,
          layoutTemplate: job.layoutTemplate,
          panel: job.panel,
        });

        runBufferMap.set(panelKey, optimized);
        const dataUrl = `data:image/jpeg;base64,${optimized.toString("base64")}`;
        job.panel.artImageDataUrl = dataUrl;

        completedPanels += 1;
        onPanelComplete?.({
          completedPanels,
          totalPanels,
          currentPageNumber: job.pageNumber,
          panelId: job.panel.panelId,
          previewDataUrl: dataUrl,
          activeGraha: job.panel.astroVisuals.activeGrahas[0] || null,
          storyBeat: job.panel.storyBeat,
        });
      })
    )
  );

  const pageByNum = new Map<number, ComicLayoutTemplate>(
    targetPages.map((p) => [p.pageNumber, p.layoutTemplate])
  );

  const uniquenessAudit = await verifyAndAutoHealBookUniqueness({
    generationRunId,
    script,
    bufferMap: runBufferMap,
    pageFilter,
    maxRetries: 4,
    maxHammingThreshold: 12,
    regeneratePanel: async ({ pageNumber, panel, retryIndex, cameraShotOverride, compositionDirective }) => {
      panel.cameraShot = cameraShotOverride;
      const healedBuf = await generateUnifiedPanelBuffer({
        pageNumber,
        layoutTemplate: pageByNum.get(pageNumber) || "three_panel_cinematic",
        panel,
        extraOverride: compositionDirective,
        seedBump: retryIndex + 1,
      });
      onPanelComplete?.({
        completedPanels: totalPanels,
        totalPanels,
        currentPageNumber: pageNumber,
        panelId: panel.panelId,
        previewDataUrl: `data:image/jpeg;base64,${healedBuf.toString("base64")}`,
        activeGraha: panel.astroVisuals.activeGrahas[0] || null,
        storyBeat: panel.storyBeat,
      });
      return healedBuf;
    },
  });

  return {
    generationRunId,
    totalGeneratedUnique: uniquenessAudit.uniqueSha256Count,
    totalPanelsRendered: jobs.length,
    aiImageCount,
    imageModelUsed,
    uniquenessAudit,
  };
}
