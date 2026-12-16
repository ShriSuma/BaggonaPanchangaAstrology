import React from "react";
import { createPortal } from "react-dom";
import { getIndicFontFamily7L, normalizeSevenLang, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import { resolveDevoteeDisplayName } from "../../../utils/transliterator";
import { getBrandPack7L, getLoaderPack7L } from "../comicNarrativePacks7L";
import type { ComicGenerationProgress } from "../types";

export interface ComicCosmicLoaderProps {
  isOpen: boolean;
  seekerName: string;
  language: string;
  state: ComicGenerationProgress;
  editionBadge?: string;
  onOpenReader?: () => void;
  onCreateFresh?: () => void;
  onClose?: () => void;
}

const CIRCLE_RADIUS = 72;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

/**
 * Interactive 1%–100% Animated SVG Cosmic Comic Studio Loader.
 *
 * Displays a bespoke rotating Nakshatra Mandala & Comic Scroll SVG with a live
 * calibrated progress ring driven by actual calculation -> storyboard ->
 * avatar/comic -> per-page PDF rendering progress.
 */
export const ComicCosmicLoader: React.FC<ComicCosmicLoaderProps> = ({
  isOpen,
  seekerName,
  language,
  state,
  editionBadge,
  onOpenReader,
  onCreateFresh,
  onClose,
}) => {
  if (!isOpen || typeof document === "undefined") return null;

  const safeLang = normalizeSevenLang(language);
  const fontFamily = getIndicFontFamily7L(safeLang);
  const loaderPack = getLoaderPack7L(safeLang);
  const brandPack = getBrandPack7L(safeLang);
  const displaySeekerName = seekerName
    ? resolveDevoteeDisplayName(seekerName, safeLang)
    : "";

  const clampedPct = Math.max(1, Math.min(100, Math.round(state.progress || 1)));
  const strokeOffset = CIRCLE_CIRCUMFERENCE * (1 - clampedPct / 100);
  const isDone = state.phase === "done" || clampedPct >= 100;

  const steps: Array<{
    key: ComicGenerationProgress["phase"];
    label: string;
    minPct: number;
    icon: string;
  }> = [
    { key: "astro", label: loaderPack.stepAstro, minPct: 1, icon: "🪐" },
    { key: "storyboard", label: loaderPack.stepStory, minPct: 23, icon: "📜" },
    { key: "comic", label: loaderPack.stepComic, minPct: 49, icon: "🎨" },
    { key: "pdf", label: loaderPack.stepPdf, minPct: 73, icon: "📕" },
    { key: "done", label: loaderPack.stepDone, minPct: 100, icon: "✅" },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={loaderPack.modalTitle}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-400/70 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 p-6 text-center text-white shadow-2xl"
        style={{ fontFamily }}
      >
        {/* Top Brand Pill */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-500/15 px-3.5 py-1 text-[11px] font-black tracking-normal text-amber-300">
          <span>✦</span>
          <span>{brandPack.brandName}</span>
          <span>✦</span>
        </div>

        <h3 className="text-lg font-black text-amber-200 sm:text-xl">
          {loaderPack.modalTitle}
        </h3>
        <p className="mt-1 text-xs font-medium text-slate-300">
          {displaySeekerName ? `${displaySeekerName} • ` : ""}
          {editionBadge || loaderPack.modalSubtitle}
        </p>

        {/* Animated SVG Cosmic Mandala + Live 1%-100% Progress Ring */}
        <div className="relative mx-auto my-5 flex h-48 w-48 items-center justify-center">
          <svg
            viewBox="0 0 180 180"
            className="h-full w-full overflow-visible"
            aria-label={`${clampedPct}%`}
          >
            <defs>
              <linearGradient id="cosmicRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="50%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#fde047" />
              </linearGradient>
              <radialGradient id="cosmicGlowGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient Halo */}
            <circle cx="90" cy="90" r="82" fill="url(#cosmicGlowGrad)" />

            {/* Slow Rotating 12-Spoke Nakshatra Mandala */}
            <g className={isDone ? "" : "origin-center animate-[spin_18s_linear_infinite]"}>
              <circle
                cx="90"
                cy="90"
                r="84"
                fill="none"
                stroke="#f59e0b"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
              {Array.from({ length: 12 }, (_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const x = 90 + Math.cos(angle) * 84;
                const y = 90 + Math.sin(angle) * 84;
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r={idx % 3 === 0 ? 3 : 1.8}
                    fill="#fde047"
                  />
                );
              })}
            </g>

            {/* Background Track */}
            <circle
              cx="90"
              cy="90"
              r={CIRCLE_RADIUS}
              fill="#0f172a"
              fillOpacity="0.7"
              stroke="#334155"
              strokeWidth="9"
            />

            {/* Accurate Live 1%–100% Progress Arc */}
            <circle
              cx="90"
              cy="90"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="url(#cosmicRingGrad)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 90 90)"
              style={{ transition: "stroke-dashoffset 220ms ease-out" }}
            />

            {/* Inner Comic Scroll / Book Illustration */}
            {!isDone ? (
              <g className="animate-pulse">
                {/* Comic Book Spread Icon */}
                <path
                  d="M66 56 L90 61 L114 56 L114 96 L90 101 L66 96 Z"
                  fill="#fffbeb"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <line x1="90" y1="61" x2="90" y2="101" stroke="#b45309" strokeWidth="1.8" />
                <line x1="72" y1="68" x2="85" y2="70" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
                <line x1="72" y1="76" x2="85" y2="78" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="95" y1="70" x2="108" y2="68" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
                <line x1="95" y1="78" x2="108" y2="76" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <circle cx="90" cy="76" r="21" fill="#10b981" stroke="#a7f3d0" strokeWidth="2" />
                <path
                  d="M80 76 L87 83 L101 69"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* Percentage Readout inside Ring */}
            <text
              x="90"
              y="128"
              textAnchor="middle"
              fontSize="22"
              fontWeight="900"
              fill={isDone ? "#6ee7b7" : "#fde047"}
            >
              {toNativeDigits7L(clampedPct, safeLang)}%
            </text>
          </svg>
        </div>

        {/* Linear Progress Bar + Stage Caption */}
        <div className="mb-3 space-y-2">
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-amber-500/40 bg-slate-800 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                isDone
                  ? "bg-gradient-to-r from-emerald-400 to-teal-300"
                  : "bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300"
              }`}
              style={{ width: `${clampedPct}%` }}
            />
          </div>
          <p className="min-h-[2.4rem] text-xs font-bold leading-relaxed text-amber-100">
            {isDone ? loaderPack.completeSub : state.stage}
          </p>
          {state.detail && state.detail !== state.stage && (
            <p className="truncate text-[10.5px] font-semibold text-amber-300/90">
              {state.detail}
            </p>
          )}
        </div>

        {/* 5 Real Pipeline Milestone Pills */}
        <div className="grid grid-cols-5 gap-1.5 text-[10px]">
          {steps.map((s, idx) => {
            const nextThreshold = steps[idx + 1]?.minPct ?? 101;
            const completed = isDone || clampedPct >= nextThreshold;
            const active = !isDone && clampedPct >= s.minPct && clampedPct < nextThreshold;
            return (
              <div
                key={s.key}
                className={`rounded-lg border px-1 py-1.5 font-bold transition ${
                  completed
                    ? "border-emerald-400/60 bg-emerald-950/60 text-emerald-200"
                    : active
                      ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-sm"
                      : "border-slate-700 bg-slate-900/60 text-slate-400"
                }`}
              >
                <div className="text-xs">{completed ? "✅" : s.icon}</div>
                <div className="mt-0.5 truncate">{s.label}</div>
              </div>
            );
          })}
        </div>

        {/* Completion Actions */}
        {isDone && (
          <div className="mt-5 flex flex-col gap-2">
            {onOpenReader && (
              <button
                type="button"
                onClick={onOpenReader}
                className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg transition hover:from-amber-300 hover:to-orange-400"
              >
                {loaderPack.openReaderBtn}
              </button>
            )}
            <div className="flex gap-2">
              {onCreateFresh && (
                <button
                  type="button"
                  onClick={onCreateFresh}
                  className="flex-1 rounded-xl border border-amber-400/50 bg-slate-800 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-slate-700"
                >
                  {loaderPack.freshRegenBtn}
                </button>
              )}
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 transition hover:bg-slate-800"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ComicCosmicLoader;
