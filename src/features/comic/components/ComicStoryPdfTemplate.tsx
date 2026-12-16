import React from "react";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import { resolveDevoteeDisplayName } from "../../../utils/transliterator";
import { COMIC_LAYOUTS } from "../comicLayouts";
import { getComicLocale } from "../comicLocale7L";
import { getBrandPack7L, getHeroCoverPack7L, getPanchangaLabels7L } from "../comicNarrativePacks7L";
import type { ComicBookSpec, ComicCharacterSlot } from "../types";
import { ComicMangaStage } from "./ComicMangaStage";
import { ComicPageDiagram } from "./ComicPageDiagram";
import { ComicPanel } from "./ComicPanel";

export interface ComicStoryPdfTemplateProps {
  id: string;
  book: ComicBookSpec;
}

/**
 * Heritage Graphic-Novel A4 `.pdf-page` Print Template (`900px` wide stacked sheets).
 * Engineered for crystal-clear Kannada & Indic legibility via `modern-screenshot`:
 * - High-contrast ivory plaques on royal indigo-gold cover
 * - Spacious 2-column A4 panels (zero cramped narrow splits or text clipping)
 * - Strictly complies with `baggona-pdf-layout-guard`
 */
export const ComicStoryPdfTemplate: React.FC<ComicStoryPdfTemplateProps> = ({ id, book }) => {
  const fontFamily = getIndicFontFamily7L(book.language);
  const loc = getComicLocale(book.language);
  const brandPack = getBrandPack7L(book.language);
  const heroPack = getHeroCoverPack7L(book.language);
  const pLabels = getPanchangaLabels7L(book.language);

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
              avatara30Id: book.avatarProfile.avatara30Id,
              avatara120Id: book.avatarProfile.avatara120Id,
              portraitDir: book.avatarProfile.portraitDir,
              hasPrebakedBackdropOverride: book.avatarProfile.hasPrebakedBackdropOverride,
              variantIdx: book.avatarProfile.variantIdx ?? 0,
              capeColor: book.avatarProfile.capeColor ?? "#991B1B",
              emblemSymbol: book.avatarProfile.emblemSymbol ?? "sun",
              animated: false,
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
          capeColor: "#991B1B",
          emblemSymbol: "lotus",
          animated: false,
        },
      };

  const displaySeekerName = book.seekerName
    ? resolveDevoteeDisplayName(book.seekerName, book.language)
    : "";
  const heroBannerText = [displaySeekerName, book.heroTitle].filter(Boolean).join(" — ");

  let runningPanelNum = 1;

  return (
    <div
      id={id}
      style={{
        width: "900px",
        backgroundColor: "#FFFDF7",
        fontFamily,
        letterSpacing: "normal",
      }}
    >
      {/* Cover A4 Sheet — Collector's Hardcover Graphic-Novel Frontispiece */}
      <div
        className="pdf-page"
        style={{
          position: "relative",
          display: "block",
          width: "900px",
          minHeight: "1240px",
          padding: "36px",
          background: "linear-gradient(165deg, #0F172A 0%, #1E1B4B 52%, #450A0A 100%)",
          border: "8px solid #D97706",
          boxSizing: "border-box",
          fontFamily,
          letterSpacing: "normal",
        }}
      >
        {/* Subtle Sacred Mandala Rays Behind Portrait */}
        <svg
          width="900"
          height="1240"
          viewBox="0 0 900 1240"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "900px",
            height: "1240px",
            opacity: 0.16,
            pointerEvents: "none",
          }}
        >
          <circle cx="450" cy="560" r="280" fill="none" stroke="#FBBF24" strokeWidth="2" strokeDasharray="10 8" />
          <circle cx="450" cy="560" r="220" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
          <g transform="translate(450,560)">
            {Array.from({ length: 16 }).map((_, i) => {
              const a1 = ((i * 22.5) * Math.PI) / 180;
              const a2 = (((i * 22.5 + 8)) * Math.PI) / 180;
              const r = 740;
              return (
                <polygon
                  key={i}
                  points={`0,0 ${(Math.cos(a1) * r).toFixed(1)},${(Math.sin(a1) * r).toFixed(1)} ${(Math.cos(a2) * r).toFixed(1)},${(Math.sin(a2) * r).toFixed(1)}`}
                  fill="#FDE68A"
                />
              );
            })}
          </g>
        </svg>

        <div style={{ position: "relative", zIndex: 2 }}>
          {/* Top Ivory Masthead Header Plaque */}
          <div className="flex items-stretch justify-between gap-4">
            <div
              className="rounded-lg border-2 border-amber-500 px-4 py-2.5 text-center shadow-sm"
              style={{ backgroundColor: "#FFFDF7" }}
            >
              <div className="text-base font-black leading-snug text-rose-900">
                {book.comicIssueNumber || "#001"}
              </div>
              {book.avatarProfile?.personaLabel && (
                <div className="mt-1 border-t border-amber-300 pt-1 text-xs font-bold text-slate-900">
                  {book.avatarProfile.personaLabel}
                </div>
              )}
            </div>

            <div
              className="flex-1 rounded-xl border-2 border-amber-500 px-6 py-3 text-center shadow-md"
              style={{ backgroundColor: "#FFFBEB" }}
            >
              <div className="text-3xl font-black tracking-normal text-slate-950">
                {book.brandName || brandPack.brandName}
              </div>
              <div className="mt-1 text-sm font-extrabold text-amber-900">
                ✦ {book.ownershipTitle || brandPack.exclusiveTitle} ✦
              </div>
            </div>
          </div>

          {/* Collector Seal Badge */}
          <div className="mt-5 flex justify-end">
            <span
              className="rounded-full border-2 border-amber-400 px-4 py-1 text-xs font-black text-amber-950 shadow"
              style={{ backgroundColor: "#FFFBEB" }}
            >
              ✦ {heroPack.collectorStamp}
            </span>
          </div>

          {/* Full-Bleed Circular Studio-Manga Hero Medallion (matches BaggonaMangaDestinyKNVidyashri.pdf) */}
          <div className="my-6 flex items-center justify-center">
            <div
              className="flex h-[450px] w-[450px] items-center justify-center overflow-hidden rounded-full border-[4px] border-amber-400 shadow-[0_0_32px_rgba(251,191,36,0.38)]"
              style={{ backgroundColor: "#0F172A" }}
            >
              <ComicMangaStage
                mode="cover"
                lead={seekerHeroSlot}
                scene="auspicious-sun"
                avatara30Id={book.avatarProfile?.avatara30Id}
                animated={false}
                className="h-full w-full"
              />
            </div>
          </div>

          {/* High-Contrast Solid Ivory Title & Ownership Dedication Plaque */}
          <div
            className="rounded-2xl border-2 border-amber-500 px-7 py-6 text-center shadow-lg"
            style={{ backgroundColor: "#FFFDF7" }}
          >
            {book.coverCatchphrase && (
              <div className="text-xs font-black tracking-normal text-amber-800">
                ★ {book.coverCatchphrase} ★
              </div>
            )}
            {heroBannerText && (
              <div
                className="mt-2 inline-block rounded-lg border border-amber-700 px-5 py-1.5 text-base font-black text-slate-950"
                style={{ backgroundColor: "#FEF3C7" }}
              >
                {heroBannerText}
              </div>
            )}
            <h1 className="mt-3 text-2xl font-black leading-[1.45] text-slate-950">
              {book.title}
            </h1>
            {book.ownershipMessage && (
              <p className="mt-2 text-sm font-semibold leading-[1.65] text-slate-800">
                {book.ownershipMessage}
              </p>
            )}
            {book.subtitle && (
              <p className="mt-1.5 text-xs font-extrabold text-amber-900">{book.subtitle}</p>
            )}
            <div
              className="mt-4 inline-flex flex-wrap justify-center gap-3 rounded-xl border border-amber-500 px-5 py-2 text-sm font-bold text-slate-950"
              style={{ backgroundColor: "#FFFBEB" }}
            >
              {displaySeekerName && <span>{displaySeekerName}</span>}
              {typeof book.ageYears === "number" && (
                <span>• {toNativeDigits7L(book.ageYears, book.language)}</span>
              )}
              {book.rashiLabel && <span>• {book.rashiLabel}</span>}
              {book.nakshatraLabel && <span>• {book.nakshatraLabel}</span>}
            </div>
          </div>

          {/* Slim Cover Footer Seal */}
          <div
            className="mt-5 rounded-full border border-amber-400 px-5 py-2 text-center text-xs font-extrabold"
            style={{ backgroundColor: "#0F172A", color: "#FDE68A" }}
          >
            {heroPack.turnPageCta} • {loc.finaleNote}
          </div>
        </div>
      </div>

      {/* 6 Illustrated Chronological Story Chapter Pages */}
      {book.pages.map((page) => {
        const startNum = runningPanelNum;
        runningPanelNum += page.panels.length;
        const layout = COMIC_LAYOUTS[page.layout] ?? COMIC_LAYOUTS["grid-2x2"];

        return (
          <div
            key={page.id}
            className="pdf-page"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "900px",
              minHeight: "1240px",
              padding: "20px 24px",
              backgroundColor: "#FAF6EE",
              border: "6px solid #1E293B",
              boxSizing: "border-box",
              fontFamily,
              letterSpacing: "normal",
            }}
          >
            <div>
              {/* First Story Page Header Banner: Whole Life Journey + 6-Anga Panchanga */}
              {page.pageNumber === 1 && book.headerBannerTitle && (
                <div
                  className="mb-2.5 rounded-xl border-2 border-amber-700 px-4 py-2 text-center"
                  style={{ backgroundColor: "#FEF3C7" }}
                >
                  <div className="text-sm font-black leading-relaxed text-slate-950">
                    {book.headerBannerTitle}
                  </div>
                  {book.panchangaAngas && (
                    <div className="mt-0.5 text-xs font-bold leading-relaxed text-amber-950">
                      {pLabels.tithi}: {book.panchangaAngas.tithi} • {pLabels.vara}:{" "}
                      {book.panchangaAngas.vara} • {pLabels.nakshatra}:{" "}
                      {book.panchangaAngas.nakshatra} • {pLabels.yoga}: {book.panchangaAngas.yoga}
                    </div>
                  )}
                </div>
              )}

              <div className="mb-2 flex items-center justify-between gap-2 border-b-2 border-slate-900 pb-1.5">
                <span className="text-base font-black text-slate-950" style={{ letterSpacing: "normal" }}>
                  {page.chapterTitle}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  {page.actBadge && (
                    <span className="rounded border border-amber-700/60 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                      {page.actBadge}
                    </span>
                  )}
                  <span className="rounded border border-slate-900 bg-amber-200 px-3 py-0.5 text-xs font-black text-slate-950">
                    {toNativeDigits7L(page.pageNumber + 1, book.language)} • {toNativeDigits7L(book.pages.length + 1, book.language)}
                  </span>
                </div>
              </div>

              {page.astroFacts && page.astroFacts.length > 0 && (
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {page.astroFacts.map((fact, fIdx) => (
                    <div
                      key={fIdx}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-amber-500 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-900"
                      style={{ fontFamily, letterSpacing: "normal" }}
                    >
                      <span className="text-amber-900">{fact.label}:</span>{" "}
                      <span className="font-black text-slate-950">{fact.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {page.diagram && (
                <div className="mb-2.5">
                  <ComicPageDiagram diagram={page.diagram} language={book.language} />
                </div>
              )}
            </div>

            <div className={layout.pdfGridClassName} style={{ overflow: "visible" }}>
              {page.panels.map((panel, idx) => (
                <ComicPanel
                  key={panel.id}
                  panel={panel}
                  language={book.language}
                  panelNumber={startNum + idx}
                  chapterNumber={page.chronicleChapterNumber}
                  avatara30Id={book.avatarProfile?.avatara30Id}
                  animated={false}
                  className={layout.pdfSlotClasses[idx] ?? "flex-1 min-h-[260px]"}
                />
              ))}
            </div>

            {page.practicalTakeaway && (
              <div
                className="mt-2.5 flex items-center justify-between gap-3 rounded-lg border-2 border-amber-700/70 px-3.5 py-2 text-[11.5px] font-extrabold leading-[1.45] text-slate-950"
                style={{ backgroundColor: "#FEF3C7", fontFamily, letterSpacing: "normal" }}
              >
                <span>✦ {page.practicalTakeaway}</span>
                <span className="shrink-0 text-[10.5px] font-black text-amber-950">
                  {book.brandName || brandPack.brandName}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
