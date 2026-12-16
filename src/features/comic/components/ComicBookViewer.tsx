import React, { useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import rough from "roughjs";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import { resolveDevoteeDisplayName } from "../../../utils/transliterator";
import {
  AVATARA_ROSTER_30,
  comicArtUrl,
  getAvatara30ById,
} from "../avataraRoster30";
import { getAvatara120PoolForProfile, getLocalizedAvatara120Title } from "../avataraRoster120";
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
import { ComicMangaStage } from "./ComicMangaStage";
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

const SPEECH_LANG_MAP: Record<ComicLanguage, string> = {
  kn: "kn-IN",
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  te: "te-IN",
  ta: "ta-IN",
  ml: "ml-IN",
};

const VIEWER_MOTION_LABELS = {
  motionOn: {
    kn: "✨ ಆನಿಮೇಷನ್: ON",
    en: "✨ Motion FX: ON",
    hi: "✨ एनीमेशन: ON",
    mr: "✨ अ‍ॅनिमेशन: ON",
    te: "✨ యానిమేషన్: ON",
    ta: "✨ அனிமேஷன்: ON",
    ml: "✨ ആനിമേഷൻ: ON",
  },
  motionOff: {
    kn: "⏸ ಆನಿಮೇಷನ್: OFF",
    en: "⏸ Motion FX: OFF",
    hi: "⏸ एनीमेशन: OFF",
    mr: "⏸ अ‍ॅनिमेशन: OFF",
    te: "⏸ యానిమేషన్: OFF",
    ta: "⏸ அனிமேஷன்: OFF",
    ml: "⏸ ആനിമേഷൻ: OFF",
  },
  voiceOn: {
    kn: "🔊 ಧ್ವನಿ ನಿರೂಪಣೆ",
    en: "🔊 Voice Read",
    hi: "🔊 आवाज़ कथा",
    mr: "🔊 आवाज कथन",
    te: "🔊 వాయిస్ కథ",
    ta: "🔊 குரல் கதை",
    ml: "🔊 ശബ്ദ കഥ",
  },
  avataraBtn: {
    kn: "🎭 ೩೦ ಅವತಾರ • ೧೨೦ ವೀರರು",
    en: "🎭 30 Avatara • 120 Heroes",
    hi: "🎭 30 अवतार • 120 रूप",
    mr: "🎭 ३० अवतार • १२० रूपे",
    te: "🎭 30 అవతారాలు • 120 రూపాలు",
    ta: "🎭 30 அவதாரம் • 120 வடிவங்கள்",
    ml: "🎭 30 അവതാരം • 120 രൂപങ്ങൾ",
  },
  artHybrid: {
    kn: "🎨 ಮಂಗಾ + ಕಾಮಿಕ್‌ಜೆನ್",
    en: "🎨 Manga + ComicGen",
    hi: "🎨 मंगा + कॉमिकजेन",
    mr: "🎨 मंगा + कॉमिकजेन",
    te: "🎨 మాంగా + కామిక్‌జెన్",
    ta: "🎨 மங்கா + காமிக்ஜென்",
    ml: "🎨 മാംഗ + കോമിക്‌ജെൻ",
  },
  artComicgen: {
    kn: "🎭 ಕಾಮಿಕ್‌ಜೆನ್ ಭಾವನೆ",
    en: "🎭 ComicGen Expressions",
    hi: "🎭 कॉमिकजेन भाव",
    mr: "🎭 कॉमिकजेन भाव",
    te: "🎭 కామిక్‌జెన్ భావాలు",
    ta: "🎭 காமிக்ஜென் பாவனை",
    ml: "🎭 കോമിക്‌ജെൻ ഭാവം",
  },
} as const;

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

const ComicCoverSheet: React.FC<{
  book: ComicBookSpec;
  avatara30Id?: string;
  animated?: boolean;
}> = ({ book, avatara30Id, animated = true }) => {
  const fontFamily = getIndicFontFamily7L(book.language);
  const loc = getComicLocale(book.language);
  const brandPack = getBrandPack7L(book.language);
  const heroPack = getHeroCoverPack7L(book.language);
  const activeEntry = getAvatara30ById(avatara30Id || book.avatarProfile?.avatara30Id);

  const seekerHeroSlot: ComicCharacterSlot = book.avatarProfile
    ? {
        cast: activeEntry.cast || book.avatarProfile.cast,
        headStyle: book.avatarProfile.headStyle,
        attireStyle: book.avatarProfile.attireStyle,
        shirtColor: activeEntry.shirtColor,
        accentColor: activeEntry.accentColor,
        skinColor: book.avatarProfile.skinColor,
        emotion: "excited",
        pose: "super",
        superhero: {
          archetype: activeEntry.archetype,
          avatara30Id: activeEntry.id,
          avatara120Id:
            activeEntry.id === book.avatarProfile.avatara30Id
              ? book.avatarProfile.avatara120Id
              : undefined,
          portraitDir:
            activeEntry.id === book.avatarProfile.avatara30Id
              ? book.avatarProfile.portraitDir
              : undefined,
          hasPrebakedBackdropOverride:
            activeEntry.id === book.avatarProfile.avatara30Id
              ? book.avatarProfile.hasPrebakedBackdropOverride
              : undefined,
          variantIdx: book.avatarProfile.variantIdx ?? 0,
          capeColor: activeEntry.capeColor,
          emblemSymbol: activeEntry.emblemSymbol,
          animated,
        },
      }
    : {
        cast: activeEntry.cast,
        emotion: "excited",
        pose: "super",
        superhero: {
          archetype: activeEntry.archetype,
          avatara30Id: activeEntry.id,
          variantIdx: 0,
          capeColor: activeEntry.capeColor,
          emblemSymbol: activeEntry.emblemSymbol,
          animated,
        },
      };

  const displaySeekerName = book.seekerName
    ? resolveDevoteeDisplayName(book.seekerName, book.language)
    : "";
  const localizedPersona =
    (!avatara30Id || avatara30Id === book.avatarProfile?.avatara30Id) && book.heroTitle
      ? book.heroTitle
      : activeEntry.titles7L[book.language] || book.heroTitle || "";
  const heroBannerText = [displaySeekerName, book.heroTitle].filter(Boolean).join(" — ");

  // Hand-drawn comic sketchy seal outline generated via `roughjs` (MIT)
  const roughCoverRings = useMemo(() => {
    try {
      const gen = (rough as unknown as { generator: () => any }).generator();
      const outer = gen.toPaths(
        gen.circle(140, 140, 260, { roughness: 1.7, bowing: 2.2, strokeWidth: 2.4, stroke: "#FBBF24" })
      );
      const inner = gen.toPaths(
        gen.circle(140, 140, 240, { roughness: 1.2, bowing: 1.5, strokeWidth: 1.4, stroke: "#FDE68A" })
      );
      return [...outer, ...inner] as Array<{ d: string; stroke?: string; strokeWidth?: number }>;
    } catch {
      return [];
    }
  }, []);

  return (
    <div
      className="relative flex h-full min-h-[540px] flex-col justify-between overflow-hidden rounded-md border-[4px] border-amber-500 bg-gradient-to-b from-slate-950 via-[#1E1B4B] to-[#3B0A14] p-3.5 text-slate-950 shadow-[6px_6px_0px_0px_#0f172a] sm:p-5"
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {/* Rotating Mandala Rays Behind Cover Medallion */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-22"
      >
        <circle
          cx="200"
          cy="210"
          r="146"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="1.6"
          strokeDasharray="6 6"
          className={animated ? "comic-aura-pulse" : ""}
        />
        <circle cx="200" cy="210" r="118" fill="none" stroke="#FDE68A" strokeWidth="1.2" />
        <g transform="translate(200,210)">
          <g className={animated ? "comic-sun-spin" : ""}>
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
          <div className="mt-1 max-w-[118px] truncate border-t border-amber-300 pt-0.5 text-[9.5px] font-bold text-slate-900">
            {activeEntry.code} • {localizedPersona}
          </div>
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

      {/* Full-Bleed Circular Studio-Manga Protagonist Medallion */}
      <div className="relative z-10 my-2.5 flex flex-1 flex-col items-center justify-center gap-2">
        <div className="self-end rounded-full border border-amber-400 bg-[#FFFBEB] px-3 py-0.5 text-[10px] font-black text-amber-950 shadow">
          ✦ {heroPack.collectorStamp}
        </div>

        <div className="relative flex items-center justify-center">
          <div
            className={`absolute h-56 w-56 rounded-full border-2 border-amber-400/75 bg-amber-400/15 sm:h-64 sm:w-64 ${
              animated ? "comic-aura-pulse" : ""
            }`}
          />
          {roughCoverRings.length > 0 && (
            <svg
              viewBox="0 0 280 280"
              aria-hidden="true"
              className={`pointer-events-none absolute h-60 w-60 sm:h-72 sm:w-72 ${
                animated ? "comic-sun-spin" : ""
              }`}
              style={{ animationDuration: "28s", opacity: 0.72 }}
            >
              {roughCoverRings.map((p, idx) => (
                <path
                  key={idx}
                  d={p.d}
                  fill="none"
                  stroke={p.stroke || "#FBBF24"}
                  strokeWidth={p.strokeWidth || 2}
                />
              ))}
            </svg>
          )}
          <div className="relative z-10 h-52 w-52 overflow-hidden rounded-full border-[4px] border-amber-400 bg-slate-950 shadow-[0_0_38px_rgba(251,191,36,0.45)] sm:h-60 sm:w-60">
            <ComicMangaStage
              mode="cover"
              lead={seekerHeroSlot}
              scene="auspicious-sun"
              avatara30Id={activeEntry.id}
              animated={animated}
              className="h-full w-full"
            />
          </div>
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
          {book.storyboardMeta?.validationReport?.badgeLabel && (
            <div className="mt-1.5 inline-block rounded-full border border-emerald-600/60 bg-emerald-50 px-2.5 py-0.5 text-[9.5px] font-black text-emerald-900">
              {book.storyboardMeta.validationReport.badgeLabel}
            </div>
          )}
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-amber-400 px-3 py-1 text-[10px] font-black"
          style={{ backgroundColor: "#0F172A", color: "#FDE68A" }}
        >
          <span>{heroPack.turnPageCta}</span>
          <span>
            {toNativeDigits7L(book.pages.length, book.language)} • {loc.modalHeaderSub}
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
  avatara30Id?: string;
  animated?: boolean;
  pageAnimationKey?: number;
  artEngineMode?: "hybrid" | "comicgen";
}> = ({
  page,
  book,
  language,
  startPanelNumber,
  spotlightPanelId,
  avatara30Id,
  animated = true,
  pageAnimationKey = 0,
  artEngineMode = "hybrid",
}) => {
  const fontFamily = getIndicFontFamily7L(language);
  const pLabels = getPanchangaLabels7L(language);
  const layout = COMIC_LAYOUTS[page.layout] ?? COMIC_LAYOUTS["grid-2x2"];

  return (
    <div
      id={`comic-sheet-${page.id}`}
      className="flex min-h-full flex-col justify-between gap-2.5 rounded-md border-4 border-stone-900 bg-white p-3 sm:p-4"
      style={{ fontFamily }}
    >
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
              className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-amber-400 bg-amber-50/90 px-2 py-0.5 text-[10.5px] font-bold text-stone-900"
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

      <div className={layout.gridClassName}>
        {page.panels.map((panel, idx) => (
          <ComicPanel
            key={`${panel.id}-${pageAnimationKey}`}
            panel={panel}
            language={language}
            panelNumber={startPanelNumber + idx}
            chapterNumber={page.chronicleChapterNumber}
            avatara30Id={avatara30Id}
            staggerIdx={idx}
            animated={animated}
            artEngineMode={artEngineMode}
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
 * Interactive Studio-Manga Motion-Comic Reader:
 * - Full-bleed Studio Manga artwork & 30 Age x Gender Avatara Showcase
 * - Cinema-grade Motion FX (lightning, zodiac orbit, temple embers, staggered reveals)
 * - Auto-Play Director Cinema Mode with automatic page flips & optional voice narration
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
  const [motionFxEnabled, setMotionFxEnabled] = useState(true);
  const [voiceSyncEnabled, setVoiceSyncEnabled] = useState(false);
  const [artEngineMode, setArtEngineMode] = useState<"hybrid" | "comicgen">("hybrid");
  const [showAvataraDrawer, setShowAvataraDrawer] = useState(false);
  const [selectedAvataraId, setSelectedAvataraId] = useState<string | undefined>(
    book.avatarProfile?.avatara30Id
  );

  const flipBookRef = useRef<FlipBookController | null>(null);
  const fontFamily = getIndicFontFamily7L(book.language);
  const loc = getComicLocale(book.language);
  const brandPack = getBrandPack7L(book.language);

  const activeAvataraId = selectedAvataraId || book.avatarProfile?.avatara30Id;
  const activeAvataraEntry = getAvatara30ById(activeAvataraId);
  const ageGenderPool120 = useMemo(
    () => getAvatara120PoolForProfile(book.ageYears ?? 28, book.gender ?? "Male"),
    [book.ageYears, book.gender]
  );

  const flatPanels = useMemo(() => {
    const list: Array<{ panelId: string; flipIndex: number; pageId: string; speakText: string }> = [];
    book.pages.forEach((page, pIdx) => {
      page.panels.forEach((p) => {
        const speakText = [
          p.caption || "",
          p.bubble?.speaker ? `${p.bubble.speaker}: ${p.bubble.text}` : p.bubble?.text || "",
          p.secondaryBubble?.text || "",
        ]
          .filter(Boolean)
          .join(". ");
        list.push({
          panelId: p.id,
          flipIndex: pIdx + 1,
          pageId: page.id,
          speakText,
        });
      });
    });
    return list;
  }, [book.pages]);

  useEffect(() => {
    setCurrentPage(0);
    setSelectedAvataraId(book.avatarProfile?.avatara30Id);
  }, [book.seekerName, book.avatarProfile?.avatarId, book.avatarProfile?.avatara30Id, book.language, book.narrativeSeed]);

  // Director Cinema Auto-Play loop (works seamlessly in BOTH FlipBook & Strip views!)
  useEffect(() => {
    if (!isPlayingSpotlight || flatPanels.length === 0) return;
    const stepMs = voiceSyncEnabled ? 5200 : 2800;
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % flatPanels.length);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlayingSpotlight, flatPanels.length, voiceSyncEnabled]);

  // Sync FlipBook page turn / Strip scroll + optional Voice read-aloud when spotlight advances
  useEffect(() => {
    if (!isPlayingSpotlight || flatPanels.length === 0) return;
    const target = flatPanels[spotlightIndex];
    if (!target) return;

    if (viewMode === "flipbook") {
      try {
        const curIdx = flipBookRef.current?.pageFlip?.()?.getCurrentPageIndex?.();
        if (typeof curIdx !== "number" || curIdx !== target.flipIndex) {
          flipBookRef.current?.pageFlip?.()?.flip?.(target.flipIndex);
        }
      } catch {
        // Ignore FlipBook not yet mounted
      }
    }

    if (voiceSyncEnabled && typeof window !== "undefined" && "speechSynthesis" in window && target.speakText) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(target.speakText.slice(0, 320));
        utter.lang = SPEECH_LANG_MAP[book.language] || "en-IN";
        utter.rate = 0.98;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech fallback errors
      }
    }
  }, [isPlayingSpotlight, spotlightIndex, flatPanels, viewMode, voiceSyncEnabled, book.language]);

  useEffect(() => {
    if (!isPlayingSpotlight && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }, [isPlayingSpotlight]);

  const activeSpotlightId = isPlayingSpotlight ? flatPanels[spotlightIndex]?.panelId ?? null : null;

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
            <span className="rounded-full border border-amber-500 bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-950">
              {activeAvataraEntry.code} • {activeAvataraEntry.personaLabel}
            </span>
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

        <div className="flex flex-wrap items-center gap-1.5">
          {flatPanels.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!isPlayingSpotlight && currentPage === 0) {
                  setSpotlightIndex(0);
                }
                setIsPlayingSpotlight((v) => !v);
              }}
              className={`rounded-lg border-2 border-stone-900 px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#1c1917] transition ${
                isPlayingSpotlight
                  ? "bg-rose-200 text-rose-950"
                  : "bg-emerald-200 text-emerald-950 hover:bg-emerald-300"
              }`}
            >
              {isPlayingSpotlight ? loc.pauseDirectorBtn : loc.playDirectorBtn}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMotionFxEnabled((v) => !v)}
            className={`rounded-lg border-2 border-stone-900 px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#1c1917] transition ${
              motionFxEnabled
                ? "bg-amber-200 text-stone-950 hover:bg-amber-300"
                : "bg-slate-200 text-slate-800 hover:bg-slate-300"
            }`}
          >
            {motionFxEnabled
              ? VIEWER_MOTION_LABELS.motionOn[book.language]
              : VIEWER_MOTION_LABELS.motionOff[book.language]}
          </button>

          <button
            type="button"
            onClick={() => setVoiceSyncEnabled((v) => !v)}
            className={`rounded-lg border-2 border-stone-900 px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#1c1917] transition ${
              voiceSyncEnabled
                ? "bg-sky-200 text-sky-950"
                : "bg-white text-slate-800 hover:bg-sky-50"
            }`}
          >
            {VIEWER_MOTION_LABELS.voiceOn[book.language]}
          </button>

          <button
            type="button"
            onClick={() => setArtEngineMode((m) => (m === "hybrid" ? "comicgen" : "hybrid"))}
            className={`rounded-lg border-2 border-stone-900 px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#1c1917] transition ${
              artEngineMode === "comicgen"
                ? "bg-violet-200 text-violet-950"
                : "bg-white text-slate-800 hover:bg-violet-50"
            }`}
          >
            {artEngineMode === "comicgen"
              ? VIEWER_MOTION_LABELS.artComicgen[book.language]
              : VIEWER_MOTION_LABELS.artHybrid[book.language]}
          </button>

          <button
            type="button"
            onClick={() => setShowAvataraDrawer((v) => !v)}
            className={`rounded-lg border-2 border-stone-900 px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#1c1917] transition ${
              showAvataraDrawer
                ? "bg-purple-200 text-purple-950"
                : "bg-white text-stone-900 hover:bg-purple-50"
            }`}
          >
            {VIEWER_MOTION_LABELS.avataraBtn[book.language]}
          </button>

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

      {/* Collapsible 10-Per-Bucket + 30 Studio-Manga Avatara Age x Gender Switcher */}
      {showAvataraDrawer && (
        <div className="mb-3 rounded-xl border-2 border-purple-400/70 bg-slate-950/95 p-3 text-white shadow-lg">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-amber-300">
              ✦ {ageGenderPool120.length} Hero Variants for {activeAvataraEntry.ageGroup} {activeAvataraEntry.gender} • 30 Studio-Manga Avatara + ComicGen DNA
            </span>
            <span className="text-[10px] font-bold text-slate-300">
              {activeAvataraEntry.code} {activeAvataraEntry.personaLabel} ({activeAvataraEntry.gender} • {activeAvataraEntry.ageGroup})
            </span>
          </div>
          <div className="mb-2.5 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {ageGenderPool120.map((h120) => {
              const title = getLocalizedAvatara120Title(h120, book.language);
              return (
                <button
                  key={h120.id}
                  type="button"
                  onClick={() => setSelectedAvataraId(h120.baseAvatara30Id)}
                  title={`${h120.globalCode} ${title}`}
                  className="flex flex-col items-center rounded-lg border border-amber-500/40 bg-slate-900/90 p-1 transition hover:border-amber-300"
                >
                  <img
                    src={comicArtUrl(`avatars/${h120.baseAvatara30Id}/anjali.webp`)}
                    alt={title}
                    className="h-9 w-9 rounded-full border object-cover object-top"
                    style={{ borderColor: h120.auraColor }}
                  />
                  <span className="mt-0.5 w-full truncate text-center text-[8.5px] font-bold text-amber-200">
                    {h120.globalCode}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="grid max-h-44 grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10">
            {AVATARA_ROSTER_30.map((ava) => {
              const isSelected = ava.id === activeAvataraEntry.id;
              return (
                <button
                  key={ava.id}
                  type="button"
                  onClick={() => setSelectedAvataraId(ava.id)}
                  title={`${ava.code} ${ava.personaLabel} (${ava.gender}, ${ava.ageGroup})`}
                  className={`flex flex-col items-center rounded-lg border p-1 transition ${
                    isSelected
                      ? "border-amber-400 bg-amber-500/25 ring-2 ring-amber-300"
                      : "border-slate-700 bg-slate-900 hover:border-amber-500/60"
                  }`}
                >
                  <img
                    src={comicArtUrl(`avatars/${ava.id}/anjali.webp`)}
                    alt={ava.personaLabel}
                    className="h-10 w-10 rounded object-cover object-top"
                  />
                  <span className="mt-0.5 w-full truncate text-center text-[9px] font-bold text-amber-100">
                    {ava.code} {ava.gender === "Female" ? "♀" : "♂"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Chapter Quick-Jump Navigator */}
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
              key={`${activeAvataraId ?? "hero"}-${book.language}-${book.narrativeSeed ?? "seed"}`}
              ref={flipBookRef}
              width={540}
              height={760}
              size="stretch"
              minWidth={300}
              maxWidth={760}
              minHeight={480}
              maxHeight={960}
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
                <ComicCoverSheet
                  book={book}
                  avatara30Id={activeAvataraId}
                  animated={motionFxEnabled}
                />
              </FlipSheet>
              {book.pages.map((page, idx) => (
                <FlipSheet key={page.id}>
                  <ComicStorySheet
                    page={page}
                    book={book}
                    language={book.language}
                    startPanelNumber={panelStartNumbers[idx] ?? 1}
                    spotlightPanelId={activeSpotlightId}
                    avatara30Id={activeAvataraId}
                    animated={motionFxEnabled}
                    artEngineMode={artEngineMode}
                    pageAnimationKey={currentPage === idx + 1 ? currentPage : 0}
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
              {toNativeDigits7L(currentPage + 1, book.language)} •{" "}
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
          <ComicCoverSheet
            book={book}
            avatara30Id={activeAvataraId}
            animated={motionFxEnabled}
          />
          {book.pages.map((page, idx) => (
            <ComicStorySheet
              key={page.id}
              page={page}
              book={book}
              language={book.language}
              startPanelNumber={panelStartNumbers[idx] ?? 1}
              spotlightPanelId={activeSpotlightId}
              avatara30Id={activeAvataraId}
              animated={motionFxEnabled}
              artEngineMode={artEngineMode}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default ComicBookViewer;
