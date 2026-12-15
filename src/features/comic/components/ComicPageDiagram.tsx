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
    const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
    if (Seg) {
      const segs = Array.from(new Seg("und", { granularity: "grapheme" }).segment(clean), (s) => s.segment);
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
 * Renders the page-matched astronomical / predictive SVG diagram directly alongside
 * its comic panels so every narration act visually matches the chart facts.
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
  const pLabels = getPanchangaLabels7L(safeLang);
  const explainPack = getDiagramExplainPack7L(safeLang);

  return (
    <div
      className={`rounded-xl border-2 border-stone-900 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-3 shadow-[3px_3px_0_#1c1917] ${className}`}
      style={{ fontFamily }}
    >
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-amber-300 pb-1.5">
        <div>
          <h4 className="text-xs font-black text-stone-900 sm:text-sm">{diagram.title}</h4>
          <p className="text-[10px] font-semibold text-amber-800">{diagram.subtitle}</p>
        </div>
        <span className="rounded border border-stone-900 bg-amber-300 px-1.5 py-0.5 text-[10px] font-black text-stone-900">
          ✦
        </span>
      </div>

      {diagram.kind === "rashi-chart" && (
        <div className="space-y-2">
          <svg viewBox="0 0 320 240" width="100%" className="mx-auto w-full max-w-[340px]" style={{ fontFamily }}>
            <rect x="4" y="4" width="312" height="232" rx="6" fill="#fffbeb" stroke="#1c1917" strokeWidth="2.5" />
            {/* Center box */}
            <rect x="82" y="62" width="156" height="116" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
            <text x="160" y="106" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
              {loc.diagramLabels.lagna}: {RASHI_7L[diagram.lagnaRashiIndex]?.[safeLang]}
            </text>
            <text x="160" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#78350f">
              {loc.diagramLabels.moon}: {RASHI_7L[diagram.moonRashiIndex]?.[safeLang]}
            </text>
            <text x="160" y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400e">
              {brandPack.brandName}
            </text>

            {SOUTH_INDIAN_CELLS.map((cell) => {
              const x = 4 + cell.col * 78;
              const y = 4 + cell.row * 58;
              const isLagna = cell.rashiIdx === diagram.lagnaRashiIndex;
              const isMoon = cell.rashiIdx === diagram.moonRashiIndex;
              const cellPlanets = diagram.planets.filter((p) => p.rashiIndex === cell.rashiIdx);
              const rashiShort = sliceIndicGraphemes(RASHI_7L[cell.rashiIdx]?.[safeLang] || "", 5);

              return (
                <g key={cell.rashiIdx}>
                  <rect
                    x={x}
                    y={y}
                    width="78"
                    height="58"
                    fill={isLagna ? "#fde68a" : isMoon ? "#e0e7ff" : "#ffffff"}
                    stroke="#78350f"
                    strokeWidth="1.2"
                  />
                  {isLagna && (
                    <line x1={x} y1={y + 14} x2={x + 14} y2={y} stroke="#b91c1c" strokeWidth="2" />
                  )}
                  <text x={x + 4} y={y + 12} fontSize="7.5" fontWeight="700" fill="#92400e">
                    {rashiShort}
                  </text>
                  {cellPlanets.slice(0, 3).map((p, idx) => (
                    <text
                      key={`${p.shortLabel}-${idx}`}
                      x={x + 39}
                      y={y + 26 + idx * 12}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#1c1917"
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
            <div className="rounded-lg border border-amber-300 bg-amber-50/90 px-2.5 py-1.5 text-[10px] font-bold leading-snug text-stone-800">
              💡 {diagram.plainGuide}
            </div>
          )}
        </div>
      )}

      {diagram.kind === "life-timeline" && (
        <div className="space-y-2.5">
          {diagram.timelineGuide && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1.5 text-[10px] font-bold leading-snug text-stone-800">
              {diagram.timelineGuide}
            </div>
          )}

          {/* Connected Pure-CSS Milestone Track (Zero Disconnected SVG Gradient Lines or Unlabelled Circles) */}
          <div className="relative rounded-xl border border-amber-300 bg-white px-2.5 py-3">
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "28px",
                right: "28px",
                top: "23px",
                height: "4px",
                borderRadius: "9999px",
                background: "linear-gradient(90deg, #F59E0B 0%, #10B981 68%, #4F46E5 100%)",
              }}
            />

            <div className="relative z-10 flex items-start justify-between gap-1.5">
              {/* Birth Start Node */}
              <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-stone-900 bg-amber-400 text-[10px] font-black text-stone-950 shadow-sm">
                  ☀
                </span>
                <span className="mt-1 text-[10px] font-black leading-tight text-amber-900">
                  {diagram.birthAgeLabel}
                </span>
                <span className="mt-0.5 text-[9px] font-semibold leading-tight text-stone-600">
                  {explainPack.birthMeaning}
                </span>
              </div>

              {/* Lived & Current Life Chapter Nodes */}
              {diagram.milestones.map((m, idx) => (
                <div
                  key={`${m.dashaLord}-${idx}`}
                  className="flex min-w-0 flex-1 flex-col items-center text-center"
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-stone-900 text-[10px] font-black shadow-sm ${
                      m.isCurrent
                        ? "bg-emerald-500 text-white ring-2 ring-emerald-200"
                        : "bg-amber-100 text-stone-900"
                    }`}
                  >
                    {m.isCurrent ? "★" : toNativeDigits7L(idx + 1, safeLang)}
                  </span>
                  <span
                    className={`mt-1 text-[9.5px] font-black leading-tight ${
                      m.isCurrent ? "text-emerald-900" : "text-stone-900"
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

              {/* +5 Year Horizon Node (Explicitly Labelled Rightmost Node!) */}
              <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-stone-900 bg-indigo-600 text-[10px] font-black text-white shadow-sm">
                  ➜
                </span>
                <span className="mt-1 text-[10px] font-black leading-tight text-indigo-950">
                  {diagram.horizonLabel}
                </span>
                <span className="mt-0.5 text-[8.5px] font-semibold leading-snug text-indigo-800">
                  {diagram.horizonMeaning || explainPack.horizonMeaning}
                </span>
              </div>
            </div>
          </div>

          {/* Today's Live Gochara Strip — Layperson-Friendly Meaning Cards */}
          {diagram.gochara.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-white p-2.5">
              <div className="mb-0.5 text-[10.5px] font-black text-amber-950">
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
                      ? "border-emerald-400 bg-emerald-50/90 text-emerald-950"
                      : tr.status === "caution"
                        ? "border-rose-300 bg-rose-50/90 text-rose-950"
                        : "border-amber-300 bg-amber-50/90 text-stone-900";
                  const badgeTone =
                    tr.status === "favorable"
                      ? "bg-emerald-600 text-white"
                      : tr.status === "caution"
                        ? "bg-rose-600 text-white"
                        : "bg-amber-600 text-white";
                  return (
                    <div
                      key={`${tr.planet}-${idx}`}
                      className={`flex flex-col justify-between rounded-lg border px-2 py-1.5 ${statusTone}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-black text-stone-950">{tr.planet}</span>
                        <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold ${badgeTone}`}>
                          {tr.statusLabel || explainPack.statusBadges[tr.status]}
                        </span>
                      </div>
                      {tr.plainMeaning && (
                        <p className="mt-1 text-[9.5px] font-bold leading-snug text-stone-900">
                          {tr.plainMeaning}
                        </p>
                      )}
                      <div className="mt-1 text-[8.5px] font-semibold text-stone-700 opacity-90">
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

      {diagram.kind === "dasha-compass" && (
        <div className="space-y-2.5">
          {diagram.seasonAnalogyNote && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[10px] font-bold leading-snug text-amber-950">
              💡 {diagram.seasonAnalogyNote}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 text-left">
            <div className="rounded-lg border-2 border-amber-400 bg-amber-50 p-2.5">
              <div className="text-[9.5px] font-extrabold text-amber-900">
                {explainPack.mahaTag}
              </div>
              <div className="mt-0.5 text-sm font-black text-stone-950">{diagram.mahadashaLabel}</div>
              {diagram.mahaMeaning && (
                <p className="mt-1 text-[9.5px] font-bold leading-snug text-stone-800">
                  {diagram.mahaMeaning}
                </p>
              )}
            </div>
            <div className="rounded-lg border-2 border-indigo-400 bg-indigo-50 p-2.5">
              <div className="text-[9.5px] font-extrabold text-indigo-900">
                {explainPack.bhuktiTag}
              </div>
              <div className="mt-0.5 text-sm font-black text-indigo-950">{diagram.bhuktiLabel}</div>
              {diagram.bhuktiMeaning && (
                <p className="mt-1 text-[9.5px] font-bold leading-snug text-indigo-950">
                  {diagram.bhuktiMeaning}
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[9px] font-bold text-indigo-800">
                {diagram.pratyantardashaLabel && (
                  <span className="rounded bg-white/90 px-1.5 py-0.5">
                    {explainPack.pratyantaraTag}: {diagram.pratyantardashaLabel}
                  </span>
                )}
                <span>
                  {explainPack.untilPrefix}: {diagram.untilDate}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 rounded-lg border border-amber-300 bg-white p-2.5">
            {(
              [
                {
                  key: "fire",
                  label: ELEMENT_NAMES_7L.fire[safeLang],
                  meaning: diagram.elementMeanings?.fire || explainPack.elementMeanings.fire,
                  val: diagram.elements.fire,
                  color: "#ea580c",
                },
                {
                  key: "earth",
                  label: ELEMENT_NAMES_7L.earth[safeLang],
                  meaning: diagram.elementMeanings?.earth || explainPack.elementMeanings.earth,
                  val: diagram.elements.earth,
                  color: "#15803d",
                },
                {
                  key: "air",
                  label: ELEMENT_NAMES_7L.air[safeLang],
                  meaning: diagram.elementMeanings?.air || explainPack.elementMeanings.air,
                  val: diagram.elements.air,
                  color: "#0284c7",
                },
                {
                  key: "water",
                  label: ELEMENT_NAMES_7L.water[safeLang],
                  meaning: diagram.elementMeanings?.water || explainPack.elementMeanings.water,
                  val: diagram.elements.water,
                  color: "#4338ca",
                },
              ] as const
            ).map((row) => (
              <div key={row.key} className="space-y-0.5">
                <div className="flex items-center justify-between gap-2 text-[9.5px]">
                  <span className="font-black text-stone-900">
                    {row.label} — <span className="font-semibold text-stone-700">{row.meaning}</span>
                  </span>
                  <span className="shrink-0 font-black text-stone-900">
                    {toNativeDigits7L(row.val, safeLang)}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-stone-300 bg-stone-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(8, Math.min(100, row.val))}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {diagram.kind === "five-year-wave" && (
        <div className="space-y-2">
          <svg viewBox="0 0 320 128" className="w-full">
            <line x1="24" y1="98" x2="306" y2="98" stroke="#78350f" strokeWidth="1.5" />
            {diagram.points.map((pt, idx) => {
              const barX = 32 + idx * 55;
              const clamped = Math.max(20, Math.min(100, pt.score));
              const barH = Math.round((clamped / 100) * 68);
              const barY = 96 - barH;
              const fill = clamped >= 75 ? "#16a34a" : clamped >= 55 ? "#d97706" : "#dc2626";
              return (
                <g key={pt.year}>
                  <rect x={barX} y={barY} width="32" height={barH} rx="4" fill={fill} stroke="#1c1917" strokeWidth="1.5" />
                  <text x={barX + 16} y={barY - 5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1c1917">
                    {toNativeDigits7L(clamped, safeLang)}%
                  </text>
                  <text x={barX + 16} y="114" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#78350f">
                    {toNativeDigits7L(pt.year, safeLang)}
                  </text>
                </g>
              );
            })}
          </svg>
          {diagram.legendNote && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[9.5px] font-bold text-stone-800">
              📊 {diagram.legendNote}
            </div>
          )}
          <div className="grid grid-cols-1 gap-1 text-[10px]">
            {diagram.points.slice(0, 3).map((pt) => (
              <div key={pt.year} className="flex items-center justify-between rounded bg-amber-100/70 px-2 py-0.5 font-semibold text-stone-800">
                <span>{toNativeDigits7L(pt.year, safeLang)}</span>
                <span className="truncate pl-2">{pt.headline}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {diagram.kind === "dosha-shield" && (
        <div className="space-y-2">
          <div className="rounded-lg border border-stone-900 bg-slate-900 px-3 py-2 text-center text-xs font-extrabold text-amber-300">
            🛡️ {diagram.strengthLabel}
          </div>
          {diagram.reassuranceNote && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50/80 px-2.5 py-1.5 text-[10px] font-bold text-emerald-950">
              💚 {diagram.reassuranceNote}
            </div>
          )}
          {diagram.activeDoshas.length === 0 ? (
            <div className="rounded-lg border border-emerald-400 bg-emerald-50 p-2.5 text-center text-xs font-bold text-emerald-900">
              ✅ {loc.diagramLabels.cleanShield}
            </div>
          ) : (
            <div className="space-y-1.5">
              {diagram.activeDoshas.slice(0, 3).map((d, idx) => (
                <div
                  key={`${d.label}-${idx}`}
                  className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2 font-extrabold text-stone-900">
                    <span>{d.label}</span>
                    <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[9px] text-amber-950">
                      {d.severity}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] font-medium text-stone-700">{d.action}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {diagram.kind === "power-seal" && (
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-amber-300 bg-white p-2">
            <div className="text-[10px] font-bold text-amber-800">{loc.diagramLabels.yogiPlanet}</div>
            <div className="font-black text-stone-900">{diagram.yogiPlanet}</div>
          </div>
          <div className="rounded-lg border border-amber-300 bg-white p-2">
            <div className="text-[10px] font-bold text-amber-800">{loc.diagramLabels.powerDay}</div>
            <div className="font-black text-stone-900">{diagram.auspiciousDay}</div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-white p-2">
            <span
              className="h-4 w-4 shrink-0 rounded-full border border-stone-900"
              style={{ backgroundColor: diagram.powerColorHex }}
            />
            <div>
              <div className="text-[10px] font-bold text-amber-800">{loc.diagramLabels.powerColor}</div>
              <div className="font-black text-stone-900">{diagram.powerColor}</div>
            </div>
          </div>
          <div className="rounded-lg border border-amber-300 bg-white p-2">
            <div className="text-[10px] font-bold text-amber-800">{loc.diagramLabels.direction}</div>
            <div className="font-black text-stone-900">{diagram.direction}</div>
          </div>
          <div className="col-span-2 rounded-lg border-2 border-stone-900 bg-amber-100 p-2 text-center">
            <div className="text-[10px] font-bold text-amber-900">{loc.diagramLabels.mantra}</div>
            <div className="mt-0.5 text-xs font-black text-stone-950">{diagram.mantraLine}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComicPageDiagram;
