import React from "react";
import {
  ELEMENT_NAMES_7L,
  PLANET_SHORT_7L,
  RASHI_7L,
  getIndicFontFamily7L,
  normalizeSevenLang,
  toNativeDigits7L,
} from "../../../services/sampoornaMaster25Locale7L";
import { getComicLocale } from "../comicLocale7L";
import { getBrandPack7L, getPanchangaLabels7L } from "../comicNarrativePacks7L";
import { getDiagramExplainPack7L } from "../comicPlainLanguage7L";
import type { ComicLanguage, ComicPageDiagramSpec } from "../types";

/**
 * Slices Indic Unicode strings strictly at grapheme-cluster boundaries so Kannada/Devanagari
 * ottaksharas and dependent vowel signs are never severed mid-ligature.
 */
function sliceIndicGraphemes(text: string, maxClusters: number): string {
  const clean = String(text || "").split("(")[0]!.trim();
  if (!clean) return "";
  try {
    const Seg = (
      Intl as unknown as {
        Segmenter?: new (
          l: string,
          o: { granularity: string }
        ) => { segment: (s: string) => Iterable<{ segment: string }> };
      }
    ).Segmenter;
    if (Seg) {
      const segs = Array.from(
        new Seg("und", { granularity: "grapheme" }).segment(clean),
        (s) => s.segment
      );
      return segs.slice(0, maxClusters).join("");
    }
  } catch {
    // Fallback below
  }
  return Array.from(clean).slice(0, maxClusters).join("");
}

/**
 * South Indian Rashi grid coordinates (4x4 outer ring, center 2x2 open).
 * Rashi indices: 0=Aries..11=Pisces mapped cleanly to traditional South Indian boxes.
 */
const SOUTH_INDIAN_CELLS: Array<{ rashiIdx: number; col: number; row: number }> = [
  { rashiIdx: 11, col: 0, row: 0 }, // Meena
  { rashiIdx: 0, col: 1, row: 0 },  // Mesha
  { rashiIdx: 1, col: 2, row: 0 },  // Vrishabha
  { rashiIdx: 2, col: 3, row: 0 },  // Mithuna
  { rashiIdx: 3, col: 3, row: 1 },  // Karkataka
  { rashiIdx: 4, col: 3, row: 2 },  // Simha
  { rashiIdx: 5, col: 3, row: 3 },  // Kanya
  { rashiIdx: 6, col: 2, row: 3 },  // Tula
  { rashiIdx: 7, col: 1, row: 3 },  // Vrishchika
  { rashiIdx: 8, col: 0, row: 3 },  // Dhanu
  { rashiIdx: 9, col: 0, row: 2 },  // Makara
  { rashiIdx: 10, col: 0, row: 1 }, // Kumbha
];

export interface ComicPageDiagramProps {
  diagram: ComicPageDiagramSpec;
  language: ComicLanguage;
  className?: string;
}

/**
 * Visually Stunning Collector-Studio Astrological Infographics paired directly
 * with each Manga chapter spread. Uses crisp inline vector art + solid CSS cards
 * (safe for both interactive viewing AND high-DPI PDF export).
 */
export const ComicPageDiagram: React.FC<ComicPageDiagramProps> = ({
  diagram,
  language,
  className = "",
}) => {
  const safeLang = normalizeSevenLang(language);
  const fontFamily = getIndicFontFamily7L(safeLang);
  const loc = getComicLocale(safeLang);
  const brandPack = getBrandPack7L(safeLang);
  const explainPack = getDiagramExplainPack7L(safeLang);

  return (
    <div
      className={`overflow-hidden rounded-2xl border-[2.5px] border-slate-900 bg-[#FFFDF9] shadow-[4px_4px_0_#0f172a] ${className}`}
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {/* Royal Obsidian & Gold Studio Infographic Header */}
      <div
        className="flex items-center justify-between gap-2 border-b-2 border-amber-500 px-3.5 py-2 text-white"
        style={{
          background: "linear-gradient(95deg, #0F172A 0%, #1E1B4B 58%, #451A03 100%)",
        }}
      >
        <div className="min-w-0">
          <h4 className="truncate text-xs font-black tracking-normal text-amber-300 sm:text-sm">
            ✦ {diagram.title}
          </h4>
          <p className="truncate text-[10px] font-semibold text-amber-100/90">
            {diagram.subtitle}
          </p>
        </div>
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-amber-400 bg-amber-500/20 text-xs font-black text-amber-300">
          ☸
        </span>
      </div>

      <div className="p-3">
        {/* 1. LUXURY MANDALA SOUTH INDIAN KUNDALI GRID */}
        {diagram.kind === "rashi-chart" && (
          <div className="space-y-2.5">
            <svg
              viewBox="0 0 340 248"
              width="100%"
              className="mx-auto w-full max-w-[360px]"
              style={{ fontFamily }}
            >
              {/* Outer Antique Temple Double Frame */}
              <rect x="2" y="2" width="336" height="244" rx="8" fill="#1E293B" />
              <rect x="6" y="6" width="328" height="236" rx="6" fill="#FFFDF7" stroke="#D97706" strokeWidth="2" />

              {/* Center Sanctuary Sacred Geometry Plaque */}
              <rect x="88" y="65" width="164" height="118" rx="4" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.8" />
              <circle cx="170" cy="124" r="46" fill="none" stroke="#F59E0B" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.55" />
              <circle cx="170" cy="124" r="32" fill="none" stroke="#FDE68A" strokeWidth="0.7" opacity="0.4" />
              <text x="170" y="102" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FDE047">
                ★ {loc.diagramLabels.lagna}: {RASHI_7L[diagram.lagnaRashiIndex]?.[safeLang]}
              </text>
              <text x="170" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E0E7FF">
                🌙 {loc.diagramLabels.moon}: {RASHI_7L[diagram.moonRashiIndex]?.[safeLang]}
              </text>
              <text x="170" y="146" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#FBBF24">
                {brandPack.brandName}
              </text>
              <text x="170" y="164" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#94A3B8">
                {sliceIndicGraphemes(loc.diagramTitles.rashiChart, 22)}
              </text>

              {SOUTH_INDIAN_CELLS.map((cell) => {
                const x = 6 + cell.col * 82;
                const y = 6 + cell.row * 59;
                const isLagna = cell.rashiIdx === diagram.lagnaRashiIndex;
                const isMoon = cell.rashiIdx === diagram.moonRashiIndex;
                const cellPlanets = diagram.planets.filter((p) => p.rashiIndex === cell.rashiIdx);
                const rashiShort = sliceIndicGraphemes(RASHI_7L[cell.rashiIdx]?.[safeLang] || "", 6);

                return (
                  <g key={cell.rashiIdx}>
                    <rect
                      x={x}
                      y={y}
                      width="82"
                      height="59"
                      fill={isLagna ? "#FEF3C7" : isMoon ? "#EEF2FF" : "#FFFFFF"}
                      stroke={isLagna ? "#B45309" : isMoon ? "#4338CA" : "#CBD5E1"}
                      strokeWidth={isLagna || isMoon ? "1.8" : "1"}
                    />
                    {isLagna && (
                      <path
                        d={`M ${x} ${y + 15} L ${x + 15} ${y} L ${x + 21} ${y} L ${x} ${y + 21} Z`}
                        fill="#B91C1C"
                      />
                    )}
                    <text
                      x={x + 5}
                      y={y + 12}
                      fontSize="7.8"
                      fontWeight="800"
                      fill={isLagna ? "#92400E" : isMoon ? "#3730A3" : "#78350F"}
                    >
                      {rashiShort}
                    </text>
                    {isLagna && (
                      <text x={x + 78} y={y + 12} textAnchor="end" fontSize="7" fontWeight="900" fill="#B91C1C">
                        ★
                      </text>
                    )}
                    {isMoon && !isLagna && (
                      <text x={x + 78} y={y + 12} textAnchor="end" fontSize="7" fontWeight="900" fill="#4338CA">
                        🌙
                      </text>
                    )}
                    {cellPlanets.slice(0, 3).map((p, idx) => (
                      <text
                        key={`${p.shortLabel}-${idx}`}
                        x={x + 41}
                        y={y + 27 + idx * 12}
                        textAnchor="middle"
                        fontSize="8.8"
                        fontWeight="900"
                        fill="#0F172A"
                      >
                        {PLANET_SHORT_7L[p.shortLabel]?.[safeLang] || p.shortLabel}
                        {p.isRetrograde ? ` (${loc.diagramLabels.retrogradeTag})` : ""}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>
            {diagram.plainGuide && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-[10px] font-bold leading-snug text-stone-900">
                💡 {diagram.plainGuide}
              </div>
            )}
          </div>
        )}

        {/* 2. CHRONOLOGICAL MILESTONE ROADMAP + RADAR TRANSIT CARDS */}
        {diagram.kind === "life-timeline" && (
          <div className="space-y-2.5">
            {diagram.timelineGuide && (
              <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-3 py-1.5 text-[10px] font-bold leading-snug text-stone-900">
                {diagram.timelineGuide}
              </div>
            )}

            <div className="relative rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-amber-50/40 to-white px-2.5 py-3 shadow-inner">
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "30px",
                  right: "30px",
                  top: "25px",
                  height: "5px",
                  borderRadius: "9999px",
                  background: "linear-gradient(90deg, #F59E0B 0%, #10B981 68%, #4F46E5 100%)",
                }}
              />

              <div className="relative z-10 flex items-stretch justify-between gap-1.5">
                {/* Birth Start Card */}
                <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl border border-amber-300 bg-white/95 px-1.5 py-2 text-center shadow-sm">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-stone-900 bg-amber-400 text-[10px] font-black text-stone-950">
                    ☀
                  </span>
                  <span className="mt-1 text-[10px] font-black leading-tight text-amber-900">
                    {diagram.birthAgeLabel}
                  </span>
                  <span className="mt-0.5 text-[8.5px] font-semibold leading-tight text-stone-700">
                    {explainPack.birthMeaning}
                  </span>
                </div>

                {/* Lived & Current Life Chapter Cards */}
                {diagram.milestones.map((m, idx) => (
                  <div
                    key={`${m.dashaLord}-${idx}`}
                    className={`flex min-w-0 flex-1 flex-col items-center rounded-xl border px-1.5 py-2 text-center shadow-sm ${
                      m.isCurrent
                        ? "border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-300"
                        : "border-amber-200 bg-white/95"
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-stone-900 text-[10px] font-black ${
                        m.isCurrent
                          ? "bg-emerald-600 text-white"
                          : "bg-amber-100 text-stone-900"
                      }`}
                    >
                      {m.isCurrent ? "★" : toNativeDigits7L(idx + 1, safeLang)}
                    </span>
                    <span
                      className={`mt-1 text-[9.5px] font-black leading-tight ${
                        m.isCurrent ? "text-emerald-950" : "text-stone-900"
                      }`}
                    >
                      {m.eraTitle}
                    </span>
                    <span className="mt-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[8.5px] font-extrabold text-amber-950">
                      {m.dashaLord} ({m.ageRange})
                    </span>
                    {m.humanMeaning && (
                      <span className="mt-0.5 text-[8.5px] font-semibold leading-snug text-stone-700">
                        {m.humanMeaning}
                      </span>
                    )}
                  </div>
                ))}

                {/* +5 Year Horizon Card */}
                <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl border border-indigo-400 bg-indigo-50/90 px-1.5 py-2 text-center shadow-sm">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-stone-900 bg-indigo-600 text-[10px] font-black text-white">
                    ➜
                  </span>
                  <span className="mt-1 text-[10px] font-black leading-tight text-indigo-950">
                    {diagram.horizonLabel}
                  </span>
                  <span className="mt-0.5 text-[8.5px] font-semibold leading-snug text-indigo-900">
                    {diagram.horizonMeaning || explainPack.horizonMeaning}
                  </span>
                </div>
              </div>
            </div>

            {/* Today's Live Gochara Planet Radar Grid */}
            {diagram.gochara.length > 0 && (
              <div className="rounded-xl border border-slate-300 bg-slate-50/60 p-2.5">
                <div className="mb-0.5 text-[10.5px] font-black text-slate-950">
                  🪐 {explainPack.gocharaPlainTitle}
                </div>
                {diagram.transitHeaderNote && (
                  <div className="mb-2 text-[9.5px] font-semibold text-stone-600">
                    {diagram.transitHeaderNote}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  {diagram.gochara.slice(0, 6).map((tr, idx) => {
                    const statusTone =
                      tr.status === "favorable"
                        ? "border-emerald-300 border-l-4 border-l-emerald-600 bg-white text-emerald-950"
                        : tr.status === "caution"
                          ? "border-rose-300 border-l-4 border-l-rose-600 bg-white text-rose-950"
                          : "border-amber-300 border-l-4 border-l-amber-500 bg-white text-stone-900";
                    const badgeTone =
                      tr.status === "favorable"
                        ? "bg-emerald-600 text-white"
                        : tr.status === "caution"
                          ? "bg-rose-600 text-white"
                          : "bg-amber-600 text-white";
                    return (
                      <div
                        key={`${tr.planet}-${idx}`}
                        className={`flex flex-col justify-between rounded-lg border px-2.5 py-1.5 shadow-sm ${statusTone}`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-black text-slate-950">{tr.planet}</span>
                          <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold ${badgeTone}`}>
                            {tr.statusLabel || explainPack.statusBadges[tr.status]}
                          </span>
                        </div>
                        {tr.plainMeaning && (
                          <p className="mt-1 text-[9.5px] font-bold leading-snug text-stone-800">
                            {tr.plainMeaning}
                          </p>
                        )}
                        <div className="mt-1 text-[8.5px] font-semibold text-stone-500">
                          {tr.rashiLabel}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. DUAL COSMIC DIAL DASHA-BHUKTI & ELEMENT MASTERY */}
        {diagram.kind === "dasha-compass" && (
          <div className="space-y-2.5">
            {diagram.seasonAnalogyNote && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-[10px] font-bold leading-snug text-amber-950">
                💡 {diagram.seasonAnalogyNote}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5 text-left">
              <div
                className="rounded-xl border-2 border-amber-500 p-2.5 shadow-sm"
                style={{ background: "linear-gradient(145deg, #FFFBEB 0%, #FEF3C7 100%)" }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9.5px] font-extrabold text-amber-900">
                    {explainPack.mahaTag}
                  </span>
                  <span className="text-xs">☀</span>
                </div>
                <div className="mt-0.5 text-sm font-black text-stone-950">{diagram.mahadashaLabel}</div>
                {diagram.mahaMeaning && (
                  <p className="mt-1 text-[9.5px] font-bold leading-snug text-stone-800">
                    {diagram.mahaMeaning}
                  </p>
                )}
              </div>

              <div
                className="rounded-xl border-2 border-indigo-500 p-2.5 shadow-sm"
                style={{ background: "linear-gradient(145deg, #EEF2FF 0%, #E0E7FF 100%)" }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9.5px] font-extrabold text-indigo-900">
                    {explainPack.bhuktiTag}
                  </span>
                  <span className="text-xs">🧭</span>
                </div>
                <div className="mt-0.5 text-sm font-black text-indigo-950">{diagram.bhuktiLabel}</div>
                {diagram.bhuktiMeaning && (
                  <p className="mt-1 text-[9.5px] font-bold leading-snug text-indigo-950">
                    {diagram.bhuktiMeaning}
                  </p>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[9px] font-bold text-indigo-800">
                  {diagram.pratyantardashaLabel && (
                    <span className="rounded border border-indigo-300 bg-white px-1.5 py-0.5">
                      {explainPack.pratyantaraTag}: {diagram.pratyantardashaLabel}
                    </span>
                  )}
                  <span className="rounded bg-indigo-900 px-1.5 py-0.5 text-[8.5px] text-white">
                    {explainPack.untilPrefix}: {diagram.untilDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Upgraded Elemental Balance Meters */}
            <div className="space-y-1.5 rounded-xl border border-slate-300 bg-slate-50/70 p-2.5">
              {(
                [
                  {
                    key: "fire",
                    icon: "🔥",
                    label: ELEMENT_NAMES_7L.fire[safeLang],
                    meaning: diagram.elementMeanings?.fire || explainPack.elementMeanings.fire,
                    val: diagram.elements.fire,
                    gradient: "linear-gradient(90deg, #F97316 0%, #DC2626 100%)",
                  },
                  {
                    key: "earth",
                    icon: "🌿",
                    label: ELEMENT_NAMES_7L.earth[safeLang],
                    meaning: diagram.elementMeanings?.earth || explainPack.elementMeanings.earth,
                    val: diagram.elements.earth,
                    gradient: "linear-gradient(90deg, #22C55E 0%, #15803D 100%)",
                  },
                  {
                    key: "air",
                    icon: "🌬️",
                    label: ELEMENT_NAMES_7L.air[safeLang],
                    meaning: diagram.elementMeanings?.air || explainPack.elementMeanings.air,
                    val: diagram.elements.air,
                    gradient: "linear-gradient(90deg, #38BDF8 0%, #0284C7 100%)",
                  },
                  {
                    key: "water",
                    icon: "🌊",
                    label: ELEMENT_NAMES_7L.water[safeLang],
                    meaning: diagram.elementMeanings?.water || explainPack.elementMeanings.water,
                    val: diagram.elements.water,
                    gradient: "linear-gradient(90deg, #818CF8 0%, #4338CA 100%)",
                  },
                ] as const
              ).map((row) => (
                <div key={row.key} className="space-y-0.5 rounded-lg bg-white px-2.5 py-1.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 text-[9.5px]">
                    <span className="font-black text-stone-900">
                      {row.icon} {row.label} — <span className="font-semibold text-stone-700">{row.meaning}</span>
                    </span>
                    <span className="shrink-0 rounded bg-slate-900 px-1.5 py-0.5 font-black text-amber-300">
                      {toNativeDigits7L(row.val, safeLang)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-stone-300 bg-stone-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(10, Math.min(100, row.val))}%`,
                        background: row.gradient,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. CROWNED 5-YEAR MOMENTUM WAVE & TRENDLINE CHART */}
        {diagram.kind === "five-year-wave" && (
          <div className="space-y-2">
            {(() => {
              const pts = diagram.points;
              const peakIdx = pts.reduce(
                (best, cur, idx, arr) => (cur.score > (arr[best]?.score ?? -1) ? idx : best),
                0
              );
              const barCenters = pts.map((pt, idx) => {
                const clamped = Math.max(20, Math.min(100, pt.score));
                const barH = Math.round((clamped / 100) * 74);
                const xCenter = 48 + idx * 58;
                const barY = 104 - barH;
                return { xCenter, barY, clamped, barH, year: pt.year, isPeak: idx === peakIdx };
              });
              const polyPoints = barCenters.map((b) => `${b.xCenter},${b.barY}`).join(" ");

              return (
                <svg viewBox="0 0 340 132" className="w-full rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/70 to-white">
                  {/* Reference horizontal threshold lines (50% & 75%) */}
                  <line x1="22" y1="67" x2="320" y2="67" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="22" y1="48" x2="320" y2="48" stroke="#A7F3D0" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="22" y1="104" x2="320" y2="104" stroke="#475569" strokeWidth="1.8" />

                  {barCenters.map((b, idx) => {
                    const barX = b.xCenter - 17;
                    const fill =
                      b.clamped >= 75 ? "#16A34A" : b.clamped >= 55 ? "#D97706" : "#DC2626";
                    const topShine =
                      b.clamped >= 75 ? "#86EFAC" : b.clamped >= 55 ? "#FDE047" : "#FCA5A5";
                    return (
                      <g key={`${b.year}-${idx}`}>
                        <rect
                          x={barX}
                          y={b.barY}
                          width="34"
                          height={b.barH}
                          rx="5"
                          fill={fill}
                          stroke="#0F172A"
                          strokeWidth="1.6"
                        />
                        <rect x={barX + 3} y={b.barY + 3} width="28" height="4" rx="2" fill={topShine} opacity="0.7" />
                        {b.isPeak && (
                          <text x={b.xCenter} y={Math.max(11, b.barY - 14)} textAnchor="middle" fontSize="11">
                            👑
                          </text>
                        )}
                        <text x={b.xCenter} y={b.barY - 4} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0F172A">
                          {toNativeDigits7L(b.clamped, safeLang)}%
                        </text>
                        <text x={b.xCenter} y="120" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#78350F">
                          {toNativeDigits7L(b.year, safeLang)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Connecting Horizon Trendline */}
                  {barCenters.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polyPoints}
                      opacity="0.65"
                    />
                  )}
                </svg>
              );
            })()}
            {diagram.legendNote && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-[9.5px] font-bold text-stone-900">
                📊 {diagram.legendNote}
              </div>
            )}
            <div className="grid grid-cols-1 gap-1 text-[10px]">
              {diagram.points.slice(0, 5).map((pt) => (
                <div
                  key={pt.year}
                  className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1 font-bold text-stone-900"
                >
                  <span className="shrink-0 font-black text-amber-950">
                    {toNativeDigits7L(pt.year, safeLang)} ({toNativeDigits7L(pt.score, safeLang)}%)
                  </span>
                  <span className="truncate pl-2 text-stone-800">{pt.headline}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. ROYAL DOSHA SHIELD & REMEDY CARD MATRIX */}
        {diagram.kind === "dosha-shield" && (
          <div className="space-y-2">
            <div
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-amber-500 px-3 py-2 text-center text-xs font-black text-amber-200 shadow-sm"
              style={{ background: "linear-gradient(90deg, #0F172A 0%, #312E81 100%)" }}
            >
              <span>🛡️</span>
              <span>{diagram.strengthLabel}</span>
            </div>
            {diagram.reassuranceNote && (
              <div className="rounded-xl border border-emerald-400 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-950">
                💚 {diagram.reassuranceNote}
              </div>
            )}
            {diagram.activeDoshas.length === 0 ? (
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-3 text-center text-xs font-black text-emerald-950">
                ✅ {loc.diagramLabels.cleanShield}
              </div>
            ) : (
              <div className="space-y-1.5">
                {diagram.activeDoshas.slice(0, 4).map((d, idx) => (
                  <div
                    key={`${d.label}-${idx}`}
                    className="rounded-xl border border-rose-300 border-l-4 border-l-rose-600 bg-white px-3 py-2 text-[11px] shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2 font-black text-slate-950">
                      <span>{d.label}</span>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[9px] font-extrabold text-rose-900">
                        {d.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] font-semibold text-stone-700">{d.action}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. LUXURY GOLDEN POWER SEAL & YOGI COMPASS */}
        {diagram.kind === "power-seal" && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-amber-400 bg-gradient-to-br from-amber-50 to-white p-2.5 shadow-sm">
                <div className="text-[10px] font-bold text-amber-900">🪐 {loc.diagramLabels.yogiPlanet}</div>
                <div className="mt-0.5 font-black text-slate-950">{diagram.yogiPlanet}</div>
              </div>
              <div className="rounded-xl border border-amber-400 bg-gradient-to-br from-amber-50 to-white p-2.5 shadow-sm">
                <div className="text-[10px] font-bold text-amber-900">📅 {loc.diagramLabels.powerDay}</div>
                <div className="mt-0.5 font-black text-slate-950">{diagram.auspiciousDay}</div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-amber-400 bg-gradient-to-br from-amber-50 to-white p-2.5 shadow-sm">
                <span
                  className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-900 shadow-inner"
                  style={{ backgroundColor: diagram.powerColorHex }}
                />
                <div>
                  <div className="text-[10px] font-bold text-amber-900">{loc.diagramLabels.powerColor}</div>
                  <div className="font-black text-slate-950">{diagram.powerColor}</div>
                </div>
              </div>
              <div className="rounded-xl border border-amber-400 bg-gradient-to-br from-amber-50 to-white p-2.5 shadow-sm">
                <div className="text-[10px] font-bold text-amber-900">🧭 {loc.diagramLabels.direction}</div>
                <div className="mt-0.5 font-black text-slate-950">{diagram.direction}</div>
              </div>
            </div>
            <div
              className="rounded-xl border-2 border-amber-500 px-3 py-2.5 text-center shadow-sm"
              style={{ background: "linear-gradient(90deg, #0F172A 0%, #312E81 100%)" }}
            >
              <div className="text-[10px] font-bold text-amber-300">✦ {loc.diagramLabels.mantra} ✦</div>
              <div className="mt-0.5 text-xs font-black text-white">{diagram.mantraLine}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComicPageDiagram;
