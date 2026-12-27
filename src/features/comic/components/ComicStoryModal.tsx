import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AyanamsaModel, KundliInput, KundliOutput } from "../../../core/AstroTypes";
import { getIndicFontFamily7L, normalizeSevenLang } from "../../../services/sampoornaMaster25Locale7L";
import { resolveLocalizedComicDevoteeName } from "../comicPlainLanguage7L";
import { normalizeComicGender } from "../avatarFactory";
import { ComicPreviewFlipCard } from "../../../comic/ComicPreviewFlipCard";
import { FamilyBundleUpsellModal } from "../../../comic/FamilyBundleUpsellModal";
import { buildAstrologyDataJSON } from "../../../comic/astrologyEngineWrapper";
import {
  shareCoverOnWhatsApp,
  streamComicPdfGeneration,
  triggerBase64Download,
  type ComicCompleteEvent,
  type FamilyRelationPreset,
} from "../../../comic/comicStreamClient";
import type { SupportedComicLanguage } from "../../../comic/schemas";
import { getComicLocale } from "../comicLocale7L";
import { getBrandPack7L, getLoaderPack7L } from "../comicNarrativePacks7L";
import {
  buildAstrologyComicBook,
  enhanceStoryboardWithGemini,
  generateFreshStoryComicAsync,
} from "../storyboardCreator";
import type { ComicBookSpec, ComicFocusTheme, ComicGenerationProgress } from "../types";
import { ComicBookViewer } from "./ComicBookViewer";
import { ComicCosmicLoader, type ComicLiveLoaderTelemetry } from "./ComicCosmicLoader";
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
  isPaywallLocked?: boolean;
  onUnlockPaywall?: () => void;
  onSelectFamilyPreset?: (params: {
    relation: FamilyRelationPreset;
    referralUrl: string;
    language: SupportedComicLanguage;
  }) => void;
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

const SHARE_WA_BTN_7L = {
  kn: "WhatsApp ನಲ್ಲಿ ಕವರ್ ಹಂಚಿ",
  en: "Share Cover on WhatsApp",
  hi: "WhatsApp पर कवर शेयर करें",
  mr: "WhatsApp वर कव्हर शेअर करा",
  te: "WhatsApp లో కవర్ షేర్",
  ta: "WhatsApp-இல் பகிரவும்",
  ml: "WhatsApp-ൽ പങ്കിടുക",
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
  isPaywallLocked = false,
  onUnlockPaywall,
  onSelectFamilyPreset,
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
  const [upsellOpen, setUpsellOpen] = useState(false);
  const [completedBundle, setCompletedBundle] = useState<ComicCompleteEvent | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<ComicLiveLoaderTelemetry | null>(null);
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

  const handleDownloadPdf = async (shareAfterComplete = false) => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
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
        birthPlace: (input as { place?: string; birthPlace?: string }).place || (input as { birthPlace?: string }).birthPlace,
        ayanamsaModel,
      });

      const finalResult = await streamComicPdfGeneration({
        astrology,
        apiKey: geminiApiKey,
        onEvent: (evt) => {
          if (evt.stage === "astrology") {
            setLoaderState({ progress: 12, phase: "astro", stage: `${evt.lagna} • ${evt.nakshatra}` });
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
            setLoaderState({ progress: 26, phase: "comic", stage: evt.message });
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
            setLoaderState({ progress: pct, phase: "storyboard", stage: evt.message });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "storyboard" }),
              stage: "storyboard",
              completedChapters: evt.completedChapters,
              totalChapters: evt.totalChapters,
              streamingQuestions: [...(prev?.streamingQuestions || []), ...evt.heroQuestions].slice(-6),
              streamingCliffhangers: [...(prev?.streamingCliffhangers || []), ...evt.cliffhangers].slice(-6),
            }));
          } else if (evt.stage === "inking") {
            const pct = 58 + Math.round((evt.completedPanels / Math.max(1, evt.totalPanels)) * 32);
            setLoaderState({ progress: pct, phase: "comic", stage: evt.message });
            setLiveTelemetry((prev) => ({
              ...(prev || { stage: "inking" }),
              stage: "inking",
              completedPanels: evt.completedPanels,
              totalPanels: evt.totalPanels,
              currentPageNumber: evt.currentPageNumber,
              panelThumbnails: [
                ...(prev?.panelThumbnails || []),
                { pageNumber: evt.currentPageNumber, panelId: evt.panelId, previewDataUrl: evt.previewDataUrl },
              ].slice(-3),
            }));
          } else if (evt.stage === "binding" || evt.stage === "packaging") {
            setLoaderState({ progress: 94, phase: "pdf", stage: evt.message });
            setLiveTelemetry((prev) => ({ ...(prev || { stage: evt.stage }), stage: evt.stage }));
          }
        },
      });

      setCompletedBundle(finalResult);
      setLoaderState({ progress: 100, phase: "done", stage: loaderPack.completeStage });
      const localizedName = resolveLocalizedComicDevoteeName(input.name, safeLang);
      const cleanName = localizedName.replace(/[^a-zA-Z0-9_\u0900-\u0D7F]/g, "_") || "Hero";
      const resolvedPages = finalResult.pageCount || finalResult.clientRenderScript?.pages?.length || 24;
      triggerBase64Download(
        finalResult.pdfBase64,
        "application/pdf",
        `Baggona_${resolvedPages}Page_Comic_${safeLang.toUpperCase()}_${cleanName}.pdf`
      );
      setLoaderOpen(false);
      if (shareAfterComplete) {
        await shareCoverOnWhatsApp({
          shareCardBase64: finalResult.shareCardBase64,
          heroName: finalResult.scriptMetadata.heroName,
          heroTitle: finalResult.scriptMetadata.heroTitle,
          qrTargetUrl: finalResult.qrTargetUrl,
          language: safeLang,
          pageCount: resolvedPages,
        });
      }
      setUpsellOpen(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[ComicStoryModal] PDF download error:", err);
      setLiveTelemetry((prev) => ({
        ...(prev || { stage: "packaging" }),
        stage: "packaging",
        errorMessage: msg,
      }));
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleWhatsAppShareClick = async () => {
    if (completedBundle) {
      await shareCoverOnWhatsApp({
        shareCardBase64: completedBundle.shareCardBase64,
        heroName: completedBundle.scriptMetadata.heroName,
        heroTitle: completedBundle.scriptMetadata.heroTitle,
        qrTargetUrl: completedBundle.qrTargetUrl,
        language: safeLang,
      });
      return;
    }
    await handleDownloadPdf(true);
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
              onClick={() => void handleWhatsAppShareClick()}
              className="rounded-xl border border-emerald-300 bg-emerald-600 px-3 py-2 text-xs font-black text-white shadow-md transition hover:bg-emerald-500 disabled:opacity-60"
            >
              {SHARE_WA_BTN_7L[safeLang]}
            </button>
            <button
              type="button"
              disabled={isDownloadingPdf}
              onClick={() => void handleDownloadPdf(false)}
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
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4">
          <ComicPreviewFlipCard
            kundliInput={input}
            kundliOutput={kundli}
            ayanamsaModel={ayanamsaModel}
            language={safeLang}
            apiKey={geminiApiKey}
            isPaywallLocked={isPaywallLocked}
            onUnlockClick={onUnlockPaywall}
            compact
            editionPages={24}
          />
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
          editionBadge={liveTelemetry?.heroTitle || book.heroTitle}
          liveTelemetry={liveTelemetry}
          onOpenReader={() => setLoaderOpen(false)}
          onCreateFresh={() => void handleDownloadPdf(false)}
          onClose={() => setLoaderOpen(false)}
        />
        <FamilyBundleUpsellModal
          open={upsellOpen}
          onClose={() => setUpsellOpen(false)}
          result={completedBundle}
          language={safeLang as SupportedComicLanguage}
          onSelectFamilyPreset={(params) => {
            if (onSelectFamilyPreset) {
              onSelectFamilyPreset(params);
            }
          }}
        />
      </div>
    </div>,
    document.body
  );
};

export default ComicStoryModal;
