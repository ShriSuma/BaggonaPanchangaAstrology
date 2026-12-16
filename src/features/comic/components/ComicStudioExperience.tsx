import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import type { AyanamsaModel, KundliInput, KundliOutput } from "../../../core/AstroTypes";
import { normalizeSevenLang } from "../../../services/sampoornaMaster25Locale7L";
import { resolveLocalizedComicDevoteeName } from "../comicPlainLanguage7L";
import { normalizeComicGender } from "../avatarFactory";
import { captureComicBookPdfWithProgress } from "../comicPdfCapture";
import { getLoaderPack7L } from "../comicNarrativePacks7L";
import { generateFreshStoryComicAsync } from "../storyboardCreator";
import type { ComicBookSpec, ComicGenerationProgress } from "../types";
import { ComicCosmicLoader } from "./ComicCosmicLoader";
import { ComicStoryModal } from "./ComicStoryModal";
import { ComicStoryPdfTemplate } from "./ComicStoryPdfTemplate";

export interface ComicStudioTriggerActions {
  startCreateAndDownload: () => void;
  openInteractiveReader: () => void;
  isGenerating: boolean;
  progress: number;
}

export interface ComicStudioExperienceProps {
  kundli: KundliOutput;
  input: KundliInput;
  language: string;
  geminiApiKey?: string;
  ayanamsaModel?: AyanamsaModel;
  pdfContainerId: string;
  priestName?: string;
  children: (actions: ComicStudioTriggerActions) => React.ReactNode;
}

/**
 * Shared Cosmic Comic Book Launcher & 1%–100% Pipeline Orchestrator.
 *
 * Keeps both KundliPage & DevoteePackageDownloadPage DRY:
 *  - Every download click runs a fresh non-repeating pipeline:
 *      Astro/Panchanga/Gochara -> Storyboard -> Avatar/Diagrams -> Page-by-Page A4 PDF
 *  - Renders the 1%–100% animated SVG Mandala + Progress Ring Loader throughout
 *  - Triggers instant PDF file download at 100% + lets user open the Flip Book reader
 */
export const ComicStudioExperience: React.FC<ComicStudioExperienceProps> = ({
  kundli,
  input,
  language,
  geminiApiKey = "",
  ayanamsaModel = "lahiri",
  pdfContainerId,
  priestName = "Guruji",
  children,
}) => {
  const safeLang = normalizeSevenLang(language);
  const loaderPack = getLoaderPack7L(safeLang);
  const profileSignature = `${(input.name || "").trim()}|${input.birthDate || ""}|${input.birthTime || ""}|${normalizeComicGender(input.gender)}|${safeLang}`;

  const [isGenerating, setIsGenerating] = useState(false);
  const [loaderOpen, setLoaderOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [readerSessionNonce, setReaderSessionNonce] = useState(0);
  const [latestBook, setLatestBook] = useState<ComicBookSpec | null>(null);

  useEffect(() => {
    setLatestBook(null);
  }, [profileSignature]);
  const [loaderState, setLoaderState] = useState<ComicGenerationProgress>({
    progress: 1,
    phase: "astro",
    stage: loaderPack.astroStage,
  });

  const startCreateAndDownload = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setLoaderOpen(true);
    setLoaderState({
      progress: 1,
      phase: "astro",
      stage: loaderPack.astroStage,
    });

    try {
      const freshBook = await generateFreshStoryComicAsync(
        {
          kundli,
          input,
          language: safeLang,
          ayanamsaModel,
          geminiApiKey,
          randomizeFresh: true,
        },
        (prog) => setLoaderState(prog)
      );

      setLatestBook(freshBook);
      await new Promise((r) => setTimeout(r, 380));

      const localizedName = resolveLocalizedComicDevoteeName(input.name, safeLang);
      const cleanName =
        localizedName.replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") ||
        "Devotee";
      const fileName = `Baggona_Comic_Destiny_${safeLang.toUpperCase()}_${cleanName}_${freshBook.narrativeSeed || Date.now()}.pdf`;

      await captureComicBookPdfWithProgress(
        pdfContainerId,
        fileName,
        true,
        safeLang,
        (prog) => setLoaderState(prog),
        {
          clientName: localizedName,
          pdfType: "Baggona Personalized Comic Story Book",
          language: safeLang,
          priestName,
        }
      );

      // Celebratory gold/saffron burst on 100%-validated download completion (guarded for headless tests)
      try {
        if (typeof window !== "undefined" && typeof confetti === "function") {
          confetti({
            particleCount: 68,
            spread: 66,
            origin: { y: 0.62 },
            colors: ["#f59e0b", "#fbbf24", "#dc2626", "#10b981", "#fde047"],
          });
        }
      } catch {
        // Ignore in headless environments without full canvas 2d context
      }
    } catch (err) {
      console.error("[ComicStudioExperience] Generation/PDF failed:", err);
      setLoaderOpen(false);
      alert("Unable to complete Comic PDF download. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {children({
        startCreateAndDownload,
        openInteractiveReader: () => {
          setReaderSessionNonce((prev) => prev + 1);
          setModalOpen(true);
        },
        isGenerating,
        progress: loaderState.progress,
      })}

      {/* Hidden A4 PDF Print Host (baggona-pdf-layout-guard: width 900, left 0, top 0) */}
      {latestBook && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0,
          }}
        >
          <ComicStoryPdfTemplate id={pdfContainerId} book={latestBook} />
        </div>
      )}

      <ComicCosmicLoader
        isOpen={loaderOpen}
        seekerName={resolveLocalizedComicDevoteeName(input.name, safeLang)}
        language={safeLang}
        state={loaderState}
        editionBadge={latestBook?.narrativeLensLabel}
        onOpenReader={() => {
          setLoaderOpen(false);
          setModalOpen(true);
        }}
        onCreateFresh={startCreateAndDownload}
        onClose={() => {
          if (!isGenerating) setLoaderOpen(false);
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
      />
    </>
  );
};

export default ComicStudioExperience;
