import React, { useEffect, useState } from "react";
import type { AyanamsaModel, KundliInput, KundliOutput } from "../../../core/AstroTypes";
import { FamilyBundleUpsellModal } from "../../../comic/FamilyBundleUpsellModal";
import { buildAstrologyDataJSON } from "../../../comic/astrologyEngineWrapper";
import {
  streamComicPdfGeneration,
  triggerBase64Download,
  type ComicCompleteEvent,
  type FamilyRelationPreset,
} from "../../../comic/comicStreamClient";
import type { SupportedComicLanguage } from "../../../comic/schemas";
import { useAppStore } from "../../../stores/appStore";
import { useKundliViewerStore } from "../../../stores/kundliViewerStore";
import { normalizeSevenLang } from "../../../services/sampoornaMaster25Locale7L";
import { normalizeComicGender } from "../avatarFactory";
import { getLoaderPack7L } from "../comicNarrativePacks7L";
import { resolveLocalizedComicDevoteeName } from "../comicPlainLanguage7L";
import type { ComicBookSpec, ComicGenerationProgress } from "../types";
import { ComicCosmicLoader, type ComicLiveLoaderTelemetry } from "./ComicCosmicLoader";
import { ComicStoryModal } from "./ComicStoryModal";
import { ComicStoryPdfTemplate } from "./ComicStoryPdfTemplate";

export interface ComicStudioTriggerActions {
  startCreateAndDownload: () => Promise<void>;
  openInteractiveReader: () => void;
  isGenerating: boolean;
  progress: number;
  lastCompletedBundle: ComicCompleteEvent | null;
}

export interface ComicStudioExperienceProps {
  kundli: KundliOutput;
  input: KundliInput;
  language: string;
  geminiApiKey?: string;
  ayanamsaModel?: AyanamsaModel;
  pdfContainerId: string;
  priestName?: string;
  birthPlace?: string;
  onSelectFamilyPreset?: (params: {
    relation: FamilyRelationPreset;
    referralUrl: string;
    language: SupportedComicLanguage;
  }) => void;
  children: (actions: ComicStudioTriggerActions) => React.ReactNode;
}

/**
 * Shared Live 37-Page Collector's Comic Studio Orchestrator.
 * Streams real SSE stages (`astrology`, `avatar`, `storyboard`, `inking`, `packaging`, `complete`)
 * from `/api/generate-comic-pdf` rendered natively via Playwright HarfBuzz across all 7 languages,
 * and opens the Family Bundle Upsell + WhatsApp Share Modal right after PDF download.
 */
export const ComicStudioExperience: React.FC<ComicStudioExperienceProps> = ({
  kundli,
  input,
  language,
  geminiApiKey = "",
  ayanamsaModel = "lahiri",
  pdfContainerId,
  birthPlace,
  onSelectFamilyPreset,
  children,
}) => {
  const safeLang = normalizeSevenLang(language);
  const loaderPack = getLoaderPack7L(safeLang);
  const profileSignature = `${(input.name || "").trim()}|${input.birthDate || ""}|${input.birthTime || ""}|${normalizeComicGender(input.gender)}|${safeLang}`;

  const [isGenerating, setIsGenerating] = useState(false);
  const [loaderOpen, setLoaderOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [upsellOpen, setUpsellOpen] = useState(false);
  const [readerSessionNonce, setReaderSessionNonce] = useState(0);
  const [latestBook] = useState<ComicBookSpec | null>(null);
  const [completedBundle, setCompletedBundle] = useState<ComicCompleteEvent | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<ComicLiveLoaderTelemetry | null>(null);

  useEffect(() => {
    setCompletedBundle(null);
    setLiveTelemetry(null);
  }, [profileSignature]);

  const [loaderState, setLoaderState] = useState<ComicGenerationProgress>({
    progress: 2,
    phase: "astro",
    stage: loaderPack.astroStage,
  });

  const handleDefaultFamilyPreset = (params: {
    relation: FamilyRelationPreset;
    referralUrl: string;
    language: SupportedComicLanguage;
  }) => {
    if (onSelectFamilyPreset) {
      onSelectFamilyPreset(params);
      return;
    }
    try {
      localStorage.setItem(
        "baggona_family_referral",
        JSON.stringify({ ...params, capturedAt: Date.now() })
      );
      useKundliViewerStore.getState().resetResult();
      void useAppStore.getState().setLanguage(params.language as any);
      useAppStore.getState().setPage("kundli", false, {
        offer: "family-pack",
        lang: params.language,
        relation: params.relation,
      });
    } catch {
      // Non-blocking fallback inside isolated tests
    }
  };

  const startCreateAndDownload = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setLoaderOpen(true);
    setLoaderState({
      progress: 4,
      phase: "astro",
      stage: loaderPack.astroStage,
    });
    setLiveTelemetry({
      stage: "astrology",
      streamingQuestions: [],
      streamingCliffhangers: [],
      panelThumbnails: [],
    });

    try {
      const astrology = buildAstrologyDataJSON({
        input,
        kundli,
        language: safeLang,
        birthPlace:
          birthPlace ||
          (input as { place?: string; birthPlace?: string }).place ||
          (input as { birthPlace?: string }).birthPlace,
        ayanamsaModel,
      });

      const finalResult = await streamComicPdfGeneration({
        astrology,
        onEvent: (evt) => {
          if (evt.stage === "astrology") {
            setLoaderState({
              progress: 12,
              phase: "astro",
              stage: `${evt.lagna} • ${evt.nakshatra}`,
            });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "astrology" }),
              stage: "astrology",
              astrologyBadges: {
                lagna: evt.lagna,
                rashi: evt.rashi,
                nakshatra: evt.nakshatra,
                activeDasha: evt.activeDasha,
                peakYearScore: evt.peakYearScore,
              },
            }));
          } else if (evt.stage === "avatar") {
            setLoaderState({
              progress: 26,
              phase: "comic",
              stage: evt.message,
            });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "avatar" }),
              stage: "avatar",
              heroAvatarDataUrl: evt.heroAvatarDataUrl,
              gurujiAvatarDataUrl: evt.gurujiAvatarDataUrl,
              heroTitle: evt.heroTitle,
            }));
          } else if (evt.stage === "story_bible") {
            setLoaderState({ progress: 30, phase: "storyboard", stage: evt.message });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "story_bible" }),
              stage: "story_bible",
              storyBibleLogline: evt.logline,
              motifSymbolName: evt.motifSymbolName,
              heroTitle: evt.heroAlias || prev?.heroTitle,
            }));
          } else if (evt.stage === "screenplay") {
            const pct = 32 + Math.round((evt.scenesWritten / Math.max(1, evt.totalScenes)) * 22);
            setLoaderState({ progress: pct, phase: "storyboard", stage: evt.message });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "screenplay" }),
              stage: "screenplay",
              completedChapters: evt.scenesWritten,
              totalChapters: evt.totalScenes,
              streamingQuestions: [...(prev?.streamingQuestions || []), ...evt.heroOpeningLines].slice(-6),
              streamingCliffhangers: [...(prev?.streamingCliffhangers || []), ...evt.cliffhangers].slice(-6),
            }));
          } else if (evt.stage === "storyboard") {
            const pct = 28 + Math.round((evt.completedChapters / Math.max(1, evt.totalChapters)) * 28);
            setLoaderState({
              progress: pct,
              phase: "storyboard",
              stage: evt.message,
            });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "storyboard" }),
              stage: "storyboard",
              completedChapters: evt.completedChapters,
              totalChapters: evt.totalChapters,
              streamingQuestions: [
                ...(prev?.streamingQuestions || []),
                ...evt.heroQuestions,
              ].slice(-6),
              streamingCliffhangers: [
                ...(prev?.streamingCliffhangers || []),
                ...evt.cliffhangers,
              ].slice(-6),
            }));
          } else if (evt.stage === "inking") {
            const pct = 58 + Math.round((evt.completedPanels / Math.max(1, evt.totalPanels)) * 32);
            setLoaderState({
              progress: pct,
              phase: "comic",
              stage: evt.message,
            });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "inking" }),
              stage: "inking",
              completedPanels: evt.completedPanels,
              totalPanels: evt.totalPanels,
              currentPageNumber: evt.currentPageNumber,
              inkingMessage: evt.message,
              panelThumbnails: [
                ...(prev?.panelThumbnails || []),
                {
                  pageNumber: evt.currentPageNumber,
                  panelId: evt.panelId,
                  previewDataUrl: evt.previewDataUrl,
                },
              ].slice(-3),
            }));
          } else if (evt.stage === "binding" || evt.stage === "packaging") {
            setLoaderState({
              progress: 94,
              phase: "pdf",
              stage: evt.message,
            });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: evt.stage }),
              stage: evt.stage,
            }));
          }
        },
      });

      setCompletedBundle(finalResult);
      setLoaderState({
        progress: 100,
        phase: "done",
        stage: loaderPack.completeStage,
      });

      const safeSlug =
        astrology.user.name.replace(/[^a-zA-Z0-9\u0900-\u0D7F]+/g, "_").replace(/^_|_$/g, "") || "Hero";
      const resolvedPages = finalResult.pageCount || finalResult.clientRenderScript?.pages?.length || 24;
      triggerBase64Download(
        finalResult.pdfBase64,
        "application/pdf",
        `${safeSlug}_${resolvedPages}Page_Vedic_Comic_${safeLang.toUpperCase()}.pdf`
      );

      setLoaderOpen(false);
      setUpsellOpen(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[ComicStudioExperience] Generation/PDF failed:", err);
      setLiveTelemetry((prev) => ({
        ...(prev || { stage: "packaging" }),
        stage: "packaging",
        errorMessage: msg,
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const openInteractiveReader = () => {
    setReaderSessionNonce((n) => n + 1);
    setModalOpen(true);
  };

  return (
    <>
      {children({
        startCreateAndDownload,
        openInteractiveReader,
        isGenerating,
        progress: loaderState.progress,
        lastCompletedBundle: completedBundle,
      })}

      {latestBook && (
        <div
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: "900px",
            height: 0,
            overflow: "hidden",
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
          }}
          aria-hidden="true"
        >
          <ComicStoryPdfTemplate id={pdfContainerId} book={latestBook} />
        </div>
      )}

      <ComicCosmicLoader
        isOpen={loaderOpen}
        seekerName={resolveLocalizedComicDevoteeName(input.name, safeLang)}
        language={safeLang}
        state={loaderState}
        editionBadge={liveTelemetry?.heroTitle || latestBook?.heroTitle}
        liveTelemetry={liveTelemetry}
        onOpenReader={() => {
          setLoaderOpen(false);
          setModalOpen(true);
        }}
        onCreateFresh={startCreateAndDownload}
        onClose={() => {
          setLoaderOpen(false);
        }}
      />

      <ComicStoryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        kundli={kundli}
        input={input}
        language={safeLang}
        geminiApiKey={geminiApiKey}
        ayanamsaModel={ayanamsaModel}
        pdfContainerId={`${pdfContainerId}-modal`}
        initialBook={latestBook}
        readerSessionNonce={readerSessionNonce}
        onSelectFamilyPreset={handleDefaultFamilyPreset}
      />

      <FamilyBundleUpsellModal
        open={upsellOpen}
        onClose={() => setUpsellOpen(false)}
        result={completedBundle}
        language={safeLang}
        onSelectFamilyPreset={handleDefaultFamilyPreset}
      />
    </>
  );
};

export default ComicStudioExperience;
