import React, { useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import { resolveDevoteeDisplayName } from "../../../utils/transliterator";
import { COMIC_LAYOUTS } from "../comicLayouts";
import { getComicLocale } from "../comicLocale7L";
import { getBrandPack7L, getHeroCoverPack7L, getPanchangaLabels7L } from "../comicNarrativePacks7L";
import type {
  ComicBookSpec,
  ComicCharacterSlot,
  ComicFocusTheme,
  ComicLanguage,
  ComicPageSpec,
} from "../types";
import { ComicCharacter } from "./ComicCharacter";
import { ComicPageDiagram } from "./ComicPageDiagram";
import { ComicPanel } from "./ComicPanel";

interface FlipBookController {
  pageFlip?: () => {
    flip?: (page: number) => void;
    flipNext?: () => void;
    flipPrev?: () => void;
    getCurrentPageIndex?: () => number;
  };
}

const FlipSheet = React.forwardRef<
  HTMLDivElement,
  { children: React.ReactNode; className?: string }
>(({ children, className = "" }, ref) => (
  <div
    ref={ref}
    className={`h-full w-full overflow-y-auto bg-amber-50 p-3 sm:p-4 ${className}`}
  >
    {children}
  </div>
));
FlipSheet.displayName = "FlipSheet";

const ComicCoverSheet: React.FC<{ book: ComicBookSpec }> = ({ book }) => {
  const fontFamily = getIndicFontFamily7L(book.language);
  const loc = getComicLocale(book.language);
  const brandPack = getBrandPack7L(book.language);
  const heroPack = getHeroCoverPack7L(book.language);
  const seekerHeroSlot: ComicCharacterSlot = book.avatarProfile
    ? {
        cast: book.avatarProfile.cast,
        headStyle: book.avatarProfile.headStyle,
        attireStyle: book.avatarProfile.attireStyle,
        shirtColor: book.avatarProfile.shirtColor,
        accentColor: book.avatarProfile.accentColor,
        skinColor: book.avatarProfile.skinColor,
        emotion: "excited",
        pose: "super",
        superhero: book.avatarProfile.archetype
          ? {
              archetype: book.avatarProfile.archetype,
              variantIdx: book.avatarProfile.variantIdx ?? 0,
              capeColor: book.avatarProfile.capeColor ?? "#dc2626",
              emblemSymbol: book.avatarProfile.emblemSymbol ?? "sun",
              animated: true,
            }
          : undefined,
      }
    : {
        cast: "devi",
        emotion: "excited",
        pose: "super",
        superhero: {
          archetype: "lady_hero",
          variantIdx: 0,
          capeColor: "#dc2626",
          emblemSymbol: "lotus",
          animated: true,
        },
      };

  const displaySeekerName = book.seekerName
    ? resolveDevoteeDisplayName(book.seekerName, book.language)
    : "";
  const heroBannerText = [displaySeekerName, book.heroTitle].filter(Boolean).join(" — ");

  return (
    <div
      className="relative flex h-full min-h-[540px] flex-col justify-between overflow-hidden rounded-md border-[4px] border-amber-500 bg-gradient-to-b from-slate-950 via-[#1E1B4B] to-[#3B0A14] p-3.5 text-slate-950 shadow-[6px_6px_0px_0px_#0f172a] sm:p-5"
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {/* Subtle Sacred Mandala Rays Behind Hero Portrait */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
      >
        <circle cx="200" cy="210" r="140" fill="none" stroke="#FBBF24" strokeWidth="1.4" strokeDasharray="6 6" className="comic-aura-pulse" />
        <circle cx="200" cy="210" r="110" fill="none" stroke="#FDE68A" strokeWidth="1.2" />
        <g transform="translate(200,210)">
          <g className="comic-sun-spin">
            {Array.from({ length: 16 }).map((_, i) => {
              const a1 = ((i * 22.5) * Math.PI) / 180;
              const a2 = (((i * 22.5 + 8)) * Math.PI) / 180;
              const r = 320;
              return (
                <polygon
                  key={i}
                  points={`0,0 ${(Math.cos(a1) * r).toFixed(1)},${(Math.sin(a1) * r).toFixed(1)} ${(Math.cos(a2) * r).toFixed(1)},${(Math.sin(a2) * r).toFixed(1)}`}
                  fill="#FDE68A"
                  opacity="0.35"
                />
              );
            })}
          </g>
        </g>
      </svg>

      {/* Top Editorial Ivory Masthead Plaque + Issue Corner Plaque */}
      <div className="relative z-10 flex items-stretch justify-between gap-2.5">
        <div className="shrink-0 rounded-md border-2 border-amber-500 bg-[#FFFDF7] px-2.5 py-1.5 text-center shadow-sm">
          <div className="text-[11px] font-black leading-snug text-rose-900">
            {book.comicIssueNumber || "#001"}
          </div>
          {book.avatarProfile?.personaLabel && (
            <div className="mt-1 max-w-[100px] truncate border-t border-amber-300 pt-0.5 text-[9.5px] font-bold text-slate-900">
              {book.avatarProfile.personaLabel}
            </div>
          )}
        </div>

        <div className="flex-1 rounded-md border-2 border-amber-500 bg-[#FFFBEB] px-3 py-2 text-center shadow-sm">
          <div className="text-base font-black tracking-normal text-slate-950 sm:text-xl">
            {book.brandName || brandPack.brandName}
          </div>
          <div className="mt-0.5 text-[10px] font-extrabold text-amber-900">
            ✦ {book.ownershipTitle || brandPack.exclusiveTitle} ✦
          </div>
        </div>
      </div>

      {/* Single Centerpiece Illustrated Protagonist Inside Golden Temple Aureole */}
      <div className="relative z-10 my-2 flex flex-1 flex-col items-center justify-center">
        <div className="self-end rounded-full border border-amber-400 bg-[#FFFBEB] px-3 py-0.5 text-[10px] font-black text-amber-950 shadow">
          ✦ {heroPack.collectorStamp}
        </div>

        <div className="relative flex items-center justify-center">
          <div className="comic-aura-pulse absolute h-48 w-48 rounded-full border-2 border-amber-400/70 bg-amber-300/15 sm:h-56 sm:w-56" />
          <ComicCharacter
            slot={seekerHeroSlot}
            animated={true}
            className="comic-hero-float relative z-10 h-56 w-48 sm:h-64 sm:w-56"
          />
        </div>
      </div>

      {/* High-Contrast Solid Ivory Collector's Nameplate & Ownership Card */}
      <div className="relative z-10 space-y-2">
        <div className="rounded-lg border-2 border-amber-500 bg-[#FFFDF7] px-3.5 py-2.5 text-center shadow-md">
          {book.coverCatchphrase && (
            <div className="text-[10px] font-black tracking-normal text-amber-800">
              ★ {book.coverCatchphrase} ★
            </div>
          )}
          {heroBannerText && (
            <div className="mt-1 inline-block rounded border border-amber-700 bg-amber-100 px-3 py-0.5 text-xs font-black text-slate-950">
              {heroBannerText}
            </div>
          )}
          <h2 className="mt-1.5 text-base font-black leading-snug text-slate-950 sm:text-lg">
            {book.title}
          </h2>
          {book.ownershipMessage && (
            <p className="mt-1 text-[11px] font-semibold leading-relaxed text-slate-800">
              {book.ownershipMessage}
            </p>
          )}
          {book.authorProfile && (
            <div className="mt-1 text-[10px] font-extrabold text-amber-900">
              ✍️ {book.authorProfile.name} • {book.authorProfile.styleLabel}
            </div>
          )}
          {(displaySeekerName || book.rashiLabel || book.nakshatraLabel) && (
            <div className="mt-2 inline-flex flex-wrap justify-center gap-1.5 rounded border border-amber-400 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-900">
              {displaySeekerName && <span>{displaySeekerName}</span>}
              {typeof book.ageYears === "number" && (
                <span>• {toNativeDigits7L(book.ageYears, book.language)}</span>
              )}
              {book.rashiLabel && <span>• {book.rashiLabel}</span>}
              {book.nakshatraLabel && <span>• {book.nakshatraLabel}</span>}
            </div>
          )}
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-amber-400 px-3 py-1 text-[10px] font-black"
          style={{ backgroundColor: "#0F172A", color: "#FDE68A" }}
        >
          <span>{heroPack.turnPageCta}</span>
          <span>
            {toNativeDigits7L(book.pages.length, book.language)} • {book.narrativeLensLabel || loc.modalHeaderSub}
          </span>
        </div>
      </div>
    </div>
  );
};

const ComicStorySheet: React.FC<{
  page: ComicPageSpec;
  book?: ComicBookSpec;
  language: ComicLanguage;
  startPanelNumber: number;
  spotlightPanelId?: string | null;
}> = ({ page, book, language, startPanelNumber, spotlightPanelId }) => {
  const fontFamily = getIndicFontFamily7L(language);
  const pLabels = getPanchangaLabels7L(language);
  const layout = COMIC_LAYOUTS[page.layout] ?? COMIC_LAYOUTS["grid-2x2"];

  return (
    <div
      id={`comic-sheet-${page.id}`}
      className="flex h-full min-h-[480px] flex-col justify-between gap-2.5 rounded-md border-4 border-stone-900 bg-white p-3 sm:p-4"
      style={{ fontFamily }}
    >
      {/* Dedicated Cosmic Header + 6-Anga Panchanga Bar on Story Page 1 */}
      {page.pageNumber === 1 && book?.headerBannerTitle && (
        <div className="rounded-xl border-2 border-stone-900 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 px-3 py-2 text-center shadow-[2px_2px_0_#1c1917]">
          <div className="text-xs font-black text-stone-950">{book.headerBannerTitle}</div>
          {book.panchangaAngas && (
            <div className="mt-1 flex flex-wrap justify-center gap-x-2.5 gap-y-0.5 text-[10px] font-bold text-amber-900">
              <span>{pLabels.tithi}: {book.panchangaAngas.tithi}</span>
              <span>• {pLabels.vara}: {book.panchangaAngas.vara}</span>
              <span>• {pLabels.nakshatra}: {book.panchangaAngas.nakshatra}</span>
              <span>• {pLabels.yoga}: {book.panchangaAngas.yoga}</span>
              <span>• {pLabels.karana}: {book.panchangaAngas.karana}</span>
              {book.panchangaAngas.birthDashaBalance && (
                <span>• {pLabels.balance}: {book.panchangaAngas.birthDashaBalance}</span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b-2 border-stone-900 pb-1.5">
        <span className="text-xs font-black tracking-normal text-amber-900 sm:text-sm">
          {page.chapterTitle ?? `${page.pageNumber}`}
        </span>
        <div className="flex items-center gap-1.5">
          {page.actBadge && (
            <span className="rounded border border-amber-600/50 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900">
              {page.actBadge}
            </span>
          )}
          <span className="rounded border border-stone-900 bg-amber-200 px-2 py-0.5 text-[11px] font-extrabold text-stone-900">
            {toNativeDigits7L(page.pageNumber, language)}
          </span>
        </div>
      </div>

      {page.astroFacts && page.astroFacts.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {page.astroFacts.map((fact, idx) => (
            <div
              key={idx}
              className="rounded border border-amber-400 bg-amber-50/90 px-2 py-0.5 text-[10.5px] font-bold text-stone-900"
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              <span className="text-amber-900">{fact.label}:</span>{" "}
              <span className="font-black text-stone-950">{fact.value}</span>
            </div>
          ))}
        </div>
      )}

      {page.diagram && (
        <ComicPageDiagram diagram={page.diagram} language={language} />
      )}

      <div className={`flex-1 ${layout.gridClassName}`}>
        {page.panels.map((panel, idx) => (
          <ComicPanel
            key={panel.id}
            panel={panel}
            language={language}
            panelNumber={startPanelNumber + idx}
            animated={true}
            isSpotlighted={spotlightPanelId === panel.id}
            className={layout.slotClasses[idx] ?? "min-h-[200px]"}
          />
        ))}
      </div>

      {page.practicalTakeaway && (
        <div
          className="rounded-lg border-2 border-amber-600/60 bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold text-amber-950"
          style={{ fontFamily, letterSpacing: "normal" }}
        >
          ✦ {page.practicalTakeaway}
        </div>
      )}
    </div>
  );
};

export interface ComicBookViewerProps {
  book: ComicBookSpec;
  defaultMode?: "flipbook" | "strip";
  className?: string;
  onSelectFocus?: (focus: ComicFocusTheme) => void;
  onAiPolish?: () => void;
  onFreshStory?: () => void;
  isAiPolishing?: boolean;
  isAiPolished?: boolean;
}

/**
 * Interactive comic book reader powered by `react-pageflip` (MIT) with:
 * - Page-matched astronomical SVG diagrams per chapter
 * - Interactive `inkjs` life-focus branch buttons
 * - Play/Pause Director Spotlight panel animation
 * - Printable/scrollable Comic Pages mode
 */
export const ComicBookViewer: React.FC<ComicBookViewerProps> = ({
  book,
  defaultMode = "strip",
  className = "",
  onSelectFocus,
  onAiPolish,
  onFreshStory,
  isAiPolishing = false,
  isAiPolished = false,
}) => {
  const [viewMode, setViewMode] = useState<"flipbook" | "strip">(defaultMode);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPlayingSpotlight, setIsPlayingSpotlight] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const flipBookRef = useRef<FlipBookController | null>(null);
  const fontFamily = getIndicFontFamily7L(book.language);
  const loc = getComicLocale(book.language);
  const brandPack = getBrandPack7L(book.language);

  const allPanelIds = useMemo(
    () => book.pages.flatMap((page) => page.panels.map((p) => p.id)),
    [book.pages]
  );

  useEffect(() => {
    setCurrentPage(0);
  }, [book.seekerName, book.avatarProfile?.avatarId, book.language, book.narrativeSeed]);

  useEffect(() => {
    if (!isPlayingSpotlight || allPanelIds.length === 0) return;
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % allPanelIds.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isPlayingSpotlight, allPanelIds.length]);

  const activeSpotlightId = isPlayingSpotlight ? allPanelIds[spotlightIndex] ?? null : null;

  const panelStartNumbers = useMemo(() => {
    const starts: number[] = [];
    let running = 1;
    for (const page of book.pages) {
      starts.push(running);
      running += page.panels.length;
    }
    return starts;
  }, [book.pages]);

  const totalFlipSheets = 1 + book.pages.length;

  const chapterNavEntries = useMemo(() => {
    const seen = new Set<number>();
    const list: Array<{ chapterNumber: number; label: string; pageId: string; flipIndex: number }> = [];
    book.pages.forEach((p, idx) => {
      if (typeof p.chronicleChapterNumber === "number" && !seen.has(p.chronicleChapterNumber)) {
        seen.add(p.chronicleChapterNumber);
        list.push({
          chapterNumber: p.chronicleChapterNumber,
          label: p.panels[0]?.domainTag || `${p.chronicleChapterNumber}`,
          pageId: p.id,
          flipIndex: idx + 1,
        });
      }
    });
    return list;
  }, [book.pages]);

  return (
    <section
      aria-label={book.title}
      className={`rounded-xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/90 to-orange-50/80 p-3 sm:p-5 ${className}`}
      style={{ fontFamily }}
    >
      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-black text-stone-900 sm:text-lg">{book.title}</h3>
            {isAiPolished && (
              <span className="rounded-full border border-emerald-500 bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900">
                {loc.aiPolishedBadge}
              </span>
            )}
          </div>
          {book.subtitle && (
            <p className="text-xs font-medium text-amber-900">{book.subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === "strip" && allPanelIds.length > 0 && (
            <button
              type="button"
              onClick={() => setIsPlayingSpotlight((v) => !v)}
              className={`rounded-lg border-2 border-stone-900 px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#1c1917] transition ${
                isPlayingSpotlight
                  ? "bg-rose-200 text-rose-950"
                  : "bg-emerald-200 text-emerald-950 hover:bg-emerald-300"
              }`}
            >
              {isPlayingSpotlight ? loc.pauseDirectorBtn : loc.playDirectorBtn}
            </button>
          )}

          {onFreshStory && (
            <button
              type="button"
              onClick={onFreshStory}
              className="rounded-lg border-2 border-stone-900 bg-orange-200 px-2.5 py-1 text-xs font-extrabold text-stone-950 shadow-[2px_2px_0_#1c1917] transition hover:bg-orange-300"
            >
              {brandPack.freshStoryBtn}
            </button>
          )}

          {onAiPolish && (
            <button
              type="button"
              disabled={isAiPolishing}
              onClick={onAiPolish}
              className="rounded-lg border-2 border-stone-900 bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-950 shadow-[2px_2px_0_#1c1917] transition hover:bg-indigo-200 disabled:opacity-60"
            >
              {isAiPolishing ? loc.aiPolishingText : loc.aiPolishBtn}
            </button>
          )}

          <div className="inline-flex rounded-lg border-2 border-stone-900 bg-white p-0.5 shadow-[2px_2px_0_#1c1917]">
            <button
              type="button"
              onClick={() => setViewMode("strip")}
              className={`rounded px-2.5 py-1 text-xs font-bold transition ${
                viewMode === "strip"
                  ? "bg-amber-400 text-stone-950"
                  : "text-stone-700 hover:bg-amber-100"
              }`}
            >
              {loc.comicPagesTab}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("flipbook")}
              className={`rounded px-2.5 py-1 text-xs font-bold transition ${
                viewMode === "flipbook"
                  ? "bg-amber-400 text-stone-950"
                  : "text-stone-700 hover:bg-amber-100"
              }`}
            >
              {loc.flipBookTab}
            </button>
          </div>
        </div>
      </div>

      {/* Chapter Quick-Jump Navigator for multi-chapter 36-page graphic novel */}
      {chapterNavEntries.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5 rounded-lg border border-amber-300 bg-white/85 p-2 shadow-sm">
          {chapterNavEntries.map((entry) => (
            <button
              key={entry.chapterNumber}
              type="button"
              onClick={() => {
                if (viewMode === "flipbook") {
                  flipBookRef.current?.pageFlip?.()?.flip?.(entry.flipIndex);
                } else if (typeof document !== "undefined") {
                  document
                    .getElementById(`comic-sheet-${entry.pageId}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className="rounded border border-amber-500/70 bg-amber-50 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-950 transition hover:bg-amber-200"
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              {toNativeDigits7L(entry.chapterNumber, book.language)}. {entry.label}
            </button>
          ))}
        </div>
      )}

      {/* Interactive InkJS Branching Choices Bar */}
      {book.focusChoices && book.focusChoices.length > 0 && onSelectFocus && (
        <div className="mb-4 rounded-xl border-2 border-amber-300 bg-white/90 p-2.5 shadow-sm">
          <div className="mb-1.5 text-[11px] font-extrabold text-amber-950">
            {loc.focusPrompt}
          </div>
          <div className="flex flex-wrap gap-2">
            {book.focusChoices.map((choice) => {
              const active = book.activeFocus === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onSelectFocus(choice.id)}
                  className={`flex items-center gap-1.5 rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? "border-stone-900 bg-amber-400 text-stone-950 shadow-[2px_2px_0_#1c1917]"
                      : "border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400"
                  }`}
                >
                  <span>{choice.icon}</span>
                  <span>{choice.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === "flipbook" ? (
        <div className="flex flex-col items-center gap-3">
          <div className="flex w-full justify-center overflow-hidden">
            <HTMLFlipBook
              key={`${book.avatarProfile?.avatarId ?? "hero"}-${book.language}-${book.narrativeSeed ?? "seed"}`}
              ref={flipBookRef}
              width={480}
              height={680}
              size="stretch"
              minWidth={280}
              maxWidth={680}
              minHeight={420}
              maxHeight={880}
              startPage={0}
              drawShadow={true}
              flippingTime={650}
              usePortrait={true}
              startZIndex={0}
              autoSize={true}
              maxShadowOpacity={0.35}
              showCover={true}
              mobileScrollSupport={true}
              clickEventForward={true}
              useMouseEvents={true}
              swipeDistance={30}
              showPageCorners={true}
              disableFlipByClick={false}
              className="mx-auto shadow-xl"
              style={{}}
              onFlip={(e: { data?: number }) => {
                if (typeof e?.data === "number") {
                  setCurrentPage(e.data);
                }
              }}
            >
              <FlipSheet>
                <ComicCoverSheet book={book} />
              </FlipSheet>
              {book.pages.map((page, idx) => (
                <FlipSheet key={page.id}>
                  <ComicStorySheet
                    page={page}
                    book={book}
                    language={book.language}
                    startPanelNumber={panelStartNumbers[idx] ?? 1}
                    spotlightPanelId={activeSpotlightId}
                  />
                </FlipSheet>
              ))}
            </HTMLFlipBook>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip?.()?.flipPrev?.()}
              className="rounded-lg border-2 border-stone-900 bg-white px-3 py-1 text-xs font-extrabold text-stone-900 shadow-[2px_2px_0_#1c1917] hover:bg-amber-100"
            >
              {loc.prevBtn}
            </button>
            <span className="text-xs font-bold text-stone-700">
              {toNativeDigits7L(currentPage + 1, book.language)} /{" "}
              {toNativeDigits7L(totalFlipSheets, book.language)}
            </span>
            <button
              type="button"
              onClick={() => flipBookRef.current?.pageFlip?.()?.flipNext?.()}
              className="rounded-lg border-2 border-stone-900 bg-amber-300 px-3 py-1 text-xs font-extrabold text-stone-900 shadow-[2px_2px_0_#1c1917] hover:bg-amber-400"
            >
              {loc.nextBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <ComicCoverSheet book={book} />
          {book.pages.map((page, idx) => (
            <ComicStorySheet
              key={page.id}
              page={page}
              book={book}
              language={book.language}
              startPanelNumber={panelStartNumbers[idx] ?? 1}
              spotlightPanelId={activeSpotlightId}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default ComicBookViewer;
