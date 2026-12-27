import React, { useMemo } from "react";
import { createPortal } from "react-dom";
import { getIndicFontFamily7L, normalizeSevenLang, type SevenLang } from "../../../services/sampoornaMaster25Locale7L";
import { getLoaderPack7L } from "../comicNarrativePacks7L";
import type { ComicGenerationProgress } from "../types";

export interface ComicLiveLoaderTelemetry {
  stage: "astrology" | "story_bible" | "screenplay" | "avatar" | "storyboard" | "inking" | "binding" | "packaging" | "complete";
  astrologyBadges?: {
    lagna: string;
    rashi: string;
    nakshatra: string;
    activeDasha: string;
    peakYearScore: string;
  };
  storyBibleLogline?: string;
  motifSymbolName?: string;
  heroAvatarDataUrl?: string;
  gurujiAvatarDataUrl?: string;
  heroTitle?: string;
  streamingQuestions?: string[];
  streamingCliffhangers?: string[];
  panelThumbnails?: Array<{ pageNumber: number; panelId: string; previewDataUrl: string }>;
  completedChapters?: number;
  totalChapters?: number;
  completedPanels?: number;
  totalPanels?: number;
  currentPageNumber?: number;
  inkingMessage?: string;
  errorMessage?: string;
}

export interface ComicCosmicLoaderProps {
  isOpen: boolean;
  seekerName: string;
  language?: SevenLang | string;
  state: ComicGenerationProgress;
  editionBadge?: string;
  liveTelemetry?: ComicLiveLoaderTelemetry | null;
  onOpenReader?: () => void;
  onCreateFresh?: () => void;
  onClose?: () => void;
}

const STUDIO_HEADERS_7L: Record<
  SevenLang,
  {
    badge: string;
    forging: string;
    liveFeed: string;
    lagna: string;
    nakshatra: string;
    activeDasha: string;
    peakYear: string;
    chapters: string;
    pageLabel: string;
  }
> = {
  kn: {
    badge: "ಲೈವ್ ಕಾಮಿಕ್ ಸ್ಟುಡಿಯೋ",
    forging: "ಹೀರೋ ಅವತಾರ ಸಿದ್ಧವಾಗಿದೆ!",
    liveFeed: "ಲೈವ್ ಪಠ್ಯ ಮತ್ತು ಚಿತ್ರಣ",
    lagna: "ಲಗ್ನ",
    nakshatra: "ನಕ್ಷತ್ರ",
    activeDasha: "ಪ್ರಸ್ತುತ ದಶೆ",
    peakYear: "೫-ವರ್ಷದ ಶಿಖರ",
    chapters: "ಅಧ್ಯಾಯಗಳು",
    pageLabel: "ಪುಟ",
  },
  hi: {
    badge: "लाइव कॉमिक स्टूडियो",
    forging: "हीरो अवतार तैयार!",
    liveFeed: "लाइव स्क्रिप्ट और इंक प्रोग्रेस",
    lagna: "लग्न",
    nakshatra: "नक्षत्र",
    activeDasha: "वर्तमान दशा",
    peakYear: "5-वर्ष शिखर",
    chapters: "अध्याय",
    pageLabel: "पृष्ठ",
  },
  mr: {
    badge: "लाइव्ह कॉमिक स्टुडिओ",
    forging: "हीरो अवतार तयार!",
    liveFeed: "लाइव्ह कथानक आणि इंक",
    lagna: "लग्न",
    nakshatra: "नक्षत्र",
    activeDasha: "चालू दशा",
    peakYear: "५-वर्ष शिखर",
    chapters: "अध्याय",
    pageLabel: "पृष्ठ",
  },
  ta: {
    badge: "நேரலை காமிக் ஸ்டுடியோ",
    forging: "ஹீரோ அவதாரம் தயார்!",
    liveFeed: "நேரலை கதை மற்றும் ஓவியம்",
    lagna: "லக்னம்",
    nakshatra: "நட்சத்திரம்",
    activeDasha: "நடப்பு தசை",
    peakYear: "5-ஆண்டு உச்சம்",
    chapters: "அத்தியாயங்கள்",
    pageLabel: "பக்கம்",
  },
  te: {
    badge: "లైవ్ కామిక్ స్టూడియో",
    forging: "హీరో అవతార్ సిద్ధమైంది!",
    liveFeed: "లైవ్ స్టోరీ మరియు ఇంక్",
    lagna: "లగ్నం",
    nakshatra: "నక్షత్రం",
    activeDasha: "ప్రస్తుత దశ",
    peakYear: "5-సంవత్సర శిఖరం",
    chapters: "అధ్యాయాలు",
    pageLabel: "పేజీ",
  },
  ml: {
    badge: "ലൈവ് കോമിക് സ്റ്റുഡിയോ",
    forging: "ഹീറോ അവതാർ തയ്യാർ!",
    liveFeed: "ലൈവ് സ്ക്രിപ്റ്റും ചിത്രീകരണവും",
    lagna: "ലഗ്നം",
    nakshatra: "നക്ഷത്രം",
    activeDasha: "നിലവിലെ ദശ",
    peakYear: "5-വർഷ ഉന്നതി",
    chapters: "അധ്യായങ്ങൾ",
    pageLabel: "പേജ്",
  },
  en: {
    badge: "LIVE COMIC STUDIO",
    forging: "HERO AVATAR FORGED!",
    liveFeed: "LIVE STORYBOARD & INKING",
    lagna: "Lagna",
    nakshatra: "Nakshatra",
    activeDasha: "Active Dasha",
    peakYear: "5-Yr Peak",
    chapters: "Chapters",
    pageLabel: "Page",
  },
};

export const ComicCosmicLoader: React.FC<ComicCosmicLoaderProps> = ({
  isOpen,
  seekerName,
  language = "kn",
  state,
  editionBadge,
  liveTelemetry,
  onOpenReader,
  onCreateFresh,
  onClose,
}) => {
  const safeLang = normalizeSevenLang(language);
  const loaderPack = getLoaderPack7L(safeLang);
  const studioCopy = STUDIO_HEADERS_7L[safeLang] || STUDIO_HEADERS_7L.en;
  const fontFamily = getIndicFontFamily7L(safeLang);

  const clamped = Math.max(0, Math.min(100, Math.round(state.progress)));
  const isError = Boolean(liveTelemetry?.errorMessage);
  const isDone = (clamped >= 100 || liveTelemetry?.stage === "complete") && !isError;

  const phaseSteps: Array<{ key: ComicGenerationProgress["phase"]; label: string }> = [
    { key: "astro", label: loaderPack.stepAstro },
    { key: "storyboard", label: loaderPack.stepStory },
    { key: "comic", label: loaderPack.stepComic },
    { key: "pdf", label: loaderPack.stepPdf },
    { key: "done", label: loaderPack.stepDone },
  ];

  const activeIdx = Math.max(
    0,
    phaseSteps.findIndex((p) => p.key === state.phase)
  );

  const cosmicStars = useMemo(
    () => [
      { top: "12%", left: "10%", size: 5, delay: "0s" },
      { top: "24%", left: "86%", size: 6, delay: "0.4s" },
      { top: "68%", left: "14%", size: 4, delay: "0.8s" },
      { top: "76%", left: "88%", size: 5, delay: "1.1s" },
      { top: "18%", left: "50%", size: 4, delay: "0.3s" },
    ],
    []
  );

  if (!isOpen || typeof document === "undefined") return null;

  const latestQuestions = (liveTelemetry?.streamingQuestions || []).slice(-2);
  const latestHooks = (liveTelemetry?.streamingCliffhangers || []).slice(-2);
  const recentThumbs = (liveTelemetry?.panelThumbnails || []).slice(-3);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={loaderPack.modalTitle}
      style={{ fontFamily }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/92 backdrop-blur-xl p-3 sm:p-5 overflow-y-auto"
    >
      <style>{`
        @keyframes spinMandala { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes starTwinkle { 0%, 100% { opacity: 0.35; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.25); } }
        @keyframes avatarReveal { 0% { transform: scale(0.86) rotate(-2deg); opacity: 0; } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
        .comic-mandala-spin { animation: spinMandala 22s linear infinite; }
        .comic-star-pulse { animation: starTwinkle 2.4s ease-in-out infinite; }
        .hero-forge-pop { animation: avatarReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>

      {cosmicStars.map((st, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="comic-star-pulse pointer-events-none fixed rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
          style={{ top: st.top, left: st.left, width: `${st.size}px`, height: `${st.size}px`, animationDelay: st.delay }}
        />
      ))}

      <div className="relative w-full max-w-2xl rounded-2xl border-2 border-amber-400/50 bg-gradient-to-b from-[#170e2e] via-[#100a24] to-[#080514] text-amber-50 shadow-[0_0_70px_rgba(245,158,11,0.28)] overflow-hidden my-auto">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 z-20 px-2.5 py-1 rounded-full bg-slate-900/75 hover:bg-slate-800 text-amber-200 border border-amber-400/35 text-xs font-bold"
          >
            ✕
          </button>
        )}

        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-300 to-rose-500" />

        <div className="p-5 sm:p-7 space-y-5">
          {/* Header with Avatar Forge OR Sacred Chakra */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative shrink-0 w-24 h-24 rounded-2xl flex items-center justify-center border-2 border-amber-400/60 bg-slate-900/80 overflow-hidden shadow-[0_0_24px_rgba(250,204,21,0.35)]">
              {liveTelemetry?.heroAvatarDataUrl ? (
                <img
                  src={liveTelemetry.heroAvatarDataUrl}
                  alt={seekerName}
                  className="hero-forge-pop w-full h-full object-cover object-top"
                />
              ) : (
                <>
                  <svg
                    viewBox="0 0 120 120"
                    className="comic-mandala-spin w-20 h-20 text-amber-300/90"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="1.8" strokeDasharray="5 4" />
                    <circle cx="60" cy="60" r="39" stroke="#F59E0B" strokeWidth="2.2" />
                    <polygon points="60,12 102,84 18,84" stroke="#FDE68A" strokeWidth="1.5" />
                    <polygon points="60,108 102,36 18,36" stroke="#F97316" strokeWidth="1.5" />
                  </svg>
                  <span className="text-base text-amber-200 absolute" aria-hidden="true">✦</span>
                </>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[11px] font-black tracking-wide">
                  <span aria-hidden="true">✨</span>
                  <span>{studioCopy.badge}</span>
                </span>
                {(liveTelemetry?.heroTitle || editionBadge) && (
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/25 border border-purple-300/35 text-purple-100 text-[11px] font-bold">
                    {liveTelemetry?.heroTitle || editionBadge}
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-black text-amber-200 leading-snug">
                {liveTelemetry?.heroAvatarDataUrl ? studioCopy.forging : loaderPack.modalTitle}
              </h2>
              <p className="text-xs sm:text-sm text-amber-100/80 font-medium">
                {seekerName}
                {state.stage ? ` — ${state.stage}` : ""}
              </p>
            </div>

            <div className="shrink-0 text-center">
              <span className="text-2xl sm:text-3xl font-black tabular-nums bg-gradient-to-r from-amber-300 to-yellow-200 bg-clip-text text-transparent">
                {clamped}%
              </span>
            </div>
          </div>

          {/* Live Calculated Vedic Badges from Stage 1 */}
          {liveTelemetry?.astrologyBadges && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: studioCopy.lagna, val: liveTelemetry.astrologyBadges.lagna },
                { label: studioCopy.nakshatra, val: liveTelemetry.astrologyBadges.nakshatra },
                { label: studioCopy.activeDasha, val: liveTelemetry.astrologyBadges.activeDasha },
                { label: studioCopy.peakYear, val: liveTelemetry.astrologyBadges.peakYearScore },
              ].map((b) => (
                <div
                  key={b.label}
                  className="rounded-xl border border-amber-400/30 bg-amber-950/35 px-2.5 py-1.5 text-center"
                >
                  <div className="text-[10px] uppercase tracking-wider text-amber-300/75 font-bold">{b.label}</div>
                  <div className="text-xs font-extrabold text-amber-100 truncate mt-0.5">{b.val}</div>
                </div>
              ))}
            </div>
          )}

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="h-3 w-full rounded-full bg-slate-900 border border-amber-400/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 transition-all duration-300 ease-out shadow-[0_0_16px_rgba(251,191,36,0.75)]"
                style={{ width: `${Math.max(4, clamped)}%` }}
              />
            </div>

            <div className="grid grid-cols-5 gap-1.5 text-[10px]">
              {phaseSteps.map((step, i) => {
                const done = i < activeIdx || isDone;
                const active = i === activeIdx && !isDone;
                return (
                  <div
                    key={step.key}
                    className={`rounded-lg px-1.5 py-1.5 text-center font-bold border ${
                      active
                        ? "border-amber-300 bg-amber-400/20 text-amber-100"
                        : done
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                          : "border-slate-700/60 bg-slate-900/50 text-slate-400"
                    }`}
                  >
                    {done ? "✓ " : active ? "★ " : ""}
                    {step.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Streamed Hero Questions, Cliffhangers & Panel Thumbnails */}
          {(liveTelemetry?.storyBibleLogline || latestQuestions.length > 0 || latestHooks.length > 0 || recentThumbs.length > 0) && (
            <div className="rounded-xl border border-amber-400/30 bg-slate-900/75 p-3.5 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-black text-amber-300 tracking-wide">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true">🧭</span>
                  <span>{studioCopy.liveFeed}</span>
                </span>
                {liveTelemetry?.completedChapters !== undefined && (
                  <span className="text-amber-200/80">
                    {liveTelemetry.completedChapters}/{liveTelemetry.totalChapters || 11} {studioCopy.chapters}
                  </span>
                )}
              </div>

              {liveTelemetry?.storyBibleLogline && (
                <div className="rounded-lg bg-amber-400/10 border border-amber-300/35 px-3 py-2 text-xs text-amber-100 font-bold leading-relaxed">
                  🎬 {liveTelemetry.storyBibleLogline}
                  {liveTelemetry.motifSymbolName && (
                    <span className="ml-2 text-amber-300/90">• {liveTelemetry.motifSymbolName}</span>
                  )}
                </div>
              )}

              {latestQuestions.map((q, i) => (
                <div
                  key={`q-${i}`}
                  className="rounded-lg bg-amber-50/10 border border-amber-300/25 px-3 py-2 text-xs text-amber-100 font-semibold leading-relaxed"
                >
                  💬 “{q}”
                </div>
              ))}

              {latestHooks[0] && (
                <div className="text-[11px] text-amber-300/90 font-bold">
                  ⚡ {latestHooks[latestHooks.length - 1]}
                </div>
              )}

              {recentThumbs.length > 0 && (
                <div className="flex items-center gap-2 pt-1">
                  {recentThumbs.map((th) => (
                    <div
                      key={th.panelId}
                      className="relative w-20 h-14 rounded-lg border-2 border-amber-400/60 overflow-hidden bg-slate-950"
                    >
                      <img src={th.previewDataUrl} alt={`${studioCopy.pageLabel} ${th.pageNumber}`} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 right-0 bg-slate-950/90 text-amber-200 text-[9px] font-black px-1">
                        P.{th.pageNumber}
                      </span>
                    </div>
                  ))}
                  {liveTelemetry?.currentPageNumber && (
                    <div className="text-xs font-extrabold text-amber-200 ml-1">
                      {liveTelemetry.inkingMessage || `${studioCopy.pageLabel} ${liveTelemetry.currentPageNumber}`}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {isError && liveTelemetry?.errorMessage && (
            <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 px-4 py-3 text-xs sm:text-sm text-rose-100 font-semibold">
              {liveTelemetry.errorMessage}
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {onOpenReader && (
              <button
                type="button"
                onClick={onOpenReader}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 text-xs font-bold border border-amber-300/35"
              >
                <span aria-hidden="true">📖</span>
                <span>{loaderPack.openReaderBtn}</span>
              </button>
            )}
            {onCreateFresh && (isDone || isError) && (
              <button
                type="button"
                onClick={onCreateFresh}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black"
              >
                <span aria-hidden="true">✨</span>
                <span>{loaderPack.freshRegenBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ComicCosmicLoader;
