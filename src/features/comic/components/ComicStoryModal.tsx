import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AyanamsaModel, KundliInput, KundliOutput } from "../../../core/AstroTypes";
import { getIndicFontFamily7L, normalizeSevenLang } from "../../../services/sampoornaMaster25Locale7L";
import { resolveLocalizedComicDevoteeName } from "../comicPlainLanguage7L";
import { normalizeComicGender } from "../avatarFactory";
import { captureComicBookPdfWithProgress } from "../comicPdfCapture";
import { getComicLocale } from "../comicLocale7L";
import { getBrandPack7L, getLoaderPack7L } from "../comicNarrativePacks7L";
import {
  buildAstrologyComicBook,
  enhanceStoryboardWithGemini,
  generateFreshStoryComicAsync,
} from "../storyboardCreator";
import type { ComicBookSpec, ComicFocusTheme, ComicGenerationProgress } from "../types";
import { ComicBookViewer } from "./ComicBookViewer";
import { ComicCosmicLoader } from "./ComicCosmicLoader";
import { ComicNarrationPrologue } from "./ComicNarrationPrologue";
import { ComicStoryPdfTemplate } from "./ComicStoryPdfTemplate";

export interface ComicStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  kundli: KundliOutput;
  input: KundliInput;
  language: string;
  geminiApiKey?: string;
  ayanamsaModel?: AyanamsaModel;
  pdfContainerId?: string;
  initialBook?: ComicBookSpec | null;
  /** Incrementing nonce forces a fresh non-repeating storytelling edition + opens Pre-Comic Narration first. */
  readerSessionNonce?: number;
}

/**
 * Interactive Modal hosting the Personalized Age- & Gender-Adaptive Comic Book,
 * interactive `inkjs` focus branching, Fresh Story non-repeating re-generation,
 * optional `gemini-3.5-flash-lite` polish, and 1%–100% SVG Loader A4 PDF download.
 */
const PROLOGUE_TOGGLE_7L = {
  kn: "📜 ಕಥಾ ನಿರೂಪಣೆ ನೋಡಿ",
  en: "📜 Story Narration",
  hi: "📜 कथा प्रस्तावना",
  mr: "📜 कथा निवेदन",
  te: "📜 కథా పరిచయం",
  ta: "📜 கதை முன்னுரை",
  ml: "📜 കഥാ ആമുഖം",
} as const;

export const ComicStoryModal: React.FC<ComicStoryModalProps> = ({
  isOpen,
  onClose,
  kundli,
  input,
  language,
  geminiApiKey = "",
  ayanamsaModel = "lahiri",
  pdfContainerId = "baggona-comic-story-pdf-container",
  initialBook = null,
  readerSessionNonce = 0,
}) => {
  const safeLang = normalizeSevenLang(language);
  const loc = getComicLocale(safeLang);
  const brandPack = getBrandPack7L(safeLang);
  const loaderPack = getLoaderPack7L(safeLang);
  const fontFamily = getIndicFontFamily7L(safeLang);

  const [focusTheme, setFocusTheme] = useState<ComicFocusTheme>("career");
  const [showPrologueFirst, setShowPrologueFirst] = useState(true);
  const [book, setBook] = useState<ComicBookSpec>(() =>
    initialBook ??
    buildAstrologyComicBook({
      kundli,
      input,
      language: safeLang,
      focusTheme: "career",
      ayanamsaModel,
      randomizeFresh: true,
    })
  );
  const [isAiPolishing, setIsAiPolishing] = useState(false);
  const [isAiPolished, setIsAiPolished] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [loaderOpen, setLoaderOpen] = useState(false);
  const [loaderState, setLoaderState] = useState<ComicGenerationProgress>({
    progress: 1,
    phase: "astro",
    stage: loaderPack.astroStage,
  });

  useEffect(() => {
    if (!isOpen) return;
    setIsAiPolished(false);
    setShowPrologueFirst(true);
    const localizedName = resolveLocalizedComicDevoteeName(input.name, safeLang);
    const expectedGender = normalizeComicGender(input.gender);
    const initialMatchesProfile =
      readerSessionNonce === 0 &&
      initialBook &&
      initialBook.language === safeLang &&
      initialBook.activeFocus === focusTheme &&
      resolveLocalizedComicDevoteeName(initialBook.seekerName, safeLang) === localizedName &&
      initialBook.avatarProfile?.gender === expectedGender;

    const baseBook = initialMatchesProfile
      ? initialBook
      : buildAstrologyComicBook({
          kundli,
          input,
          language: safeLang,
          focusTheme,
          ayanamsaModel,
          randomizeFresh: true,
        });
    setBook(baseBook);

    const activeKey = (geminiApiKey || "").trim();
    if (
      activeKey.length > 10 &&
      baseBook.storyboardMeta?.source !== "gemini-3.5-flash-lite"
    ) {
      let cancelled = false;
      setIsAiPolishing(true);
      enhanceStoryboardWithGemini(baseBook, activeKey)
        .then((aiBook) => {
          if (!cancelled) {
            setBook(aiBook);
            if (aiBook.storyboardMeta?.source === "gemini-3.5-flash-lite") {
              setIsAiPolished(true);
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) {
            setIsAiPolishing(false);
          }
        });
      return () => {
        cancelled = true;
      };
    }
  }, [isOpen, initialBook, kundli, input, safeLang, focusTheme, ayanamsaModel, readerSessionNonce, geminiApiKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleAiPolish = async () => {
    if (isAiPolishing) return;
    setIsAiPolishing(true);
    try {
      const enhanced = await enhanceStoryboardWithGemini(book, geminiApiKey);
      setBook(enhanced);
      setIsAiPolished(true);
    } finally {
      setIsAiPolishing(false);
    }
  };

  const handleFreshStory = async () => {
    if (isDownloadingPdf || isAiPolishing) return;
    setIsAiPolishing(true);
    try {
      const fresh = await generateFreshStoryComicAsync(
        {
          kundli,
          input,
          language: safeLang,
          focusTheme,
          ayanamsaModel,
          geminiApiKey,
          randomizeFresh: true,
        },
        (info) => setLoaderState(info)
      );
      setBook(fresh);
      setIsAiPolished(fresh.storyboardMeta?.source === "gemini-3.5-flash-lite");
      setShowPrologueFirst(true);
    } finally {
      setIsAiPolishing(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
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
          focusTheme,
          ayanamsaModel,
          geminiApiKey,
          randomizeFresh: true,
        },
        (prog) => setLoaderState(prog)
      );
      setBook(freshBook);
      await new Promise((r) => setTimeout(r, 350));
      const localizedName = resolveLocalizedComicDevoteeName(input.name, safeLang);
      const cleanName = localizedName.replace(/[^a-zA-Z0-9_\u0900-\u0D7F]/g, "_") || "Devotee";
      const fileName = `Baggona_Comic_Destiny_${safeLang.toUpperCase()}_${cleanName}_${freshBook.narrativeSeed || Date.now()}.pdf`;
      await captureComicBookPdfWithProgress(
        pdfContainerId,
        fileName,
        true,
        safeLang,
        (prog) => setLoaderState(prog),
        {
          clientName: localizedName,
          pdfType: "Baggona Comic Story Book",
          language: safeLang,
        }
      );
    } catch (err) {
      console.error("[ComicStoryModal] PDF download error:", err);
      setLoaderOpen(false);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/85 p-2 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-amber-400 bg-amber-50 shadow-2xl"
        style={{ fontFamily }}
      >
        {/* Pinned Modal Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-amber-300 bg-gradient-to-r from-amber-900 via-orange-900 to-amber-950 px-4 py-3 text-white sm:px-6">
          <div className="min-w-0">
            <h2 className="truncate text-base font-black text-amber-200 sm:text-lg">
              📖 {book.title}
            </h2>
            <p className="truncate text-xs text-amber-100/90">
              {book.brandName || brandPack.brandName} • {book.subtitle ?? loc.modalHeaderSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!showPrologueFirst && book.narrationPrologue && (
              <button
                type="button"
                onClick={() => setShowPrologueFirst(true)}
                className="rounded-xl border border-amber-300 bg-slate-900/90 px-3 py-2 text-xs font-extrabold text-amber-200 shadow-sm transition hover:bg-slate-800"
              >
                {PROLOGUE_TOGGLE_7L[safeLang]}
              </button>
            )}
            <button
              type="button"
              disabled={isAiPolishing || isDownloadingPdf}
              onClick={handleFreshStory}
              className="rounded-xl border border-orange-300 bg-orange-200 px-3 py-2 text-xs font-black text-stone-950 shadow-sm transition hover:bg-orange-100 disabled:opacity-60"
            >
              {brandPack.freshStoryBtn}
            </button>
            <button
              type="button"
              disabled={isDownloadingPdf}
              onClick={handleDownloadPdf}
              className="rounded-xl border border-amber-300 bg-amber-400 px-3.5 py-2 text-xs font-black text-stone-950 shadow-md transition hover:bg-amber-300 disabled:opacity-60"
            >
              {isDownloadingPdf ? `${loaderState.progress}%` : loc.downloadComicPdfBtn}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={loc.closeBtn}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/50 bg-slate-900 text-sm font-bold text-amber-100 hover:bg-rose-600 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Pre-Comic Narration Stage OR Interactive Comic Reader */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {showPrologueFirst && book.narrationPrologue ? (
            <ComicNarrationPrologue
              book={book}
              onEnterComic={() => setShowPrologueFirst(false)}
              onRollFreshStory={handleFreshStory}
              onSelectCategory={(nextFocus) => setFocusTheme(nextFocus)}
            />
          ) : (
            <ComicBookViewer
              book={book}
              defaultMode="flipbook"
              onSelectFocus={(nextFocus) => setFocusTheme(nextFocus)}
              onFreshStory={handleFreshStory}
              onAiPolish={geminiApiKey?.trim() ? handleAiPolish : undefined}
              isAiPolishing={isAiPolishing}
              isAiPolished={isAiPolished}
            />
          )}
        </div>

        {/* Hidden A4 PDF Container compliant with baggona-pdf-layout-guard */}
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
          <ComicStoryPdfTemplate id={pdfContainerId} book={book} />
        </div>

        <ComicCosmicLoader
          isOpen={loaderOpen}
          seekerName={resolveLocalizedComicDevoteeName(input.name, safeLang)}
          language={safeLang}
          state={loaderState}
          editionBadge={book.narrativeLensLabel}
          onOpenReader={() => setLoaderOpen(false)}
          onCreateFresh={handleDownloadPdf}
          onClose={() => setLoaderOpen(false)}
        />
      </div>
    </div>,
    document.body
  );
};

export default ComicStoryModal;
