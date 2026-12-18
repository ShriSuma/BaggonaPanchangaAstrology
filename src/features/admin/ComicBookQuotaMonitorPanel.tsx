import React, { useEffect, useMemo, useState } from "react";
import {
  computeComicDailyCapacitySummary,
  fetchComicServerQuotaStatus,
  getComicQuotaResetCountdown,
  subscribeTodayComicQuota,
  updateDailyComicBookLimit,
  type ComicEditionSize,
  type DailyComicQuotaDoc,
  type ModelCompleteBookQuotaRow,
  type ServerComicQuotaStatus,
} from "../ai/comicQuotaService";

export interface ComicBookQuotaMonitorPanelProps {
  geminiCallsToday?: number;
  geminiDailyLimit?: number;
}

const ModelBookRowCard: React.FC<{ row: ModelCompleteBookQuotaRow }> = ({ row }) => {
  const isUnlimited = row.dailyCompleteBooksCap === null;
  const capText = isUnlimited ? "∞ Unlimited" : `${row.dailyCompleteBooksCap} Books / day`;
  const leftText =
    row.remainingCompleteBooksToday === null
      ? "∞ Books Left"
      : `${row.remainingCompleteBooksToday} Complete ${row.remainingCompleteBooksToday === 1 ? "Book" : "Books"} Left`;

  const statusBadge = !row.configured
    ? { bg: "bg-slate-800 text-slate-400 border-slate-700", text: "Key Not Set" }
    : row.circuitOpen
      ? { bg: "bg-red-950/80 text-red-300 border-red-500/60", text: `Cooldown (${row.circuitRemainingMinutes}m)` }
      : row.sharesPoolWith
        ? { bg: "bg-amber-950/60 text-amber-300 border-amber-500/50", text: "Backup (Shared Pool)" }
        : row.remainingCompleteBooksToday === 0
          ? { bg: "bg-red-950/60 text-red-300 border-red-500/50", text: "Daily Books Used" }
          : { bg: "bg-emerald-950/70 text-emerald-300 border-emerald-500/50", text: "Active & Ready" };

  const pctLeft =
    row.dailyCompleteBooksCap === null || row.dailyCompleteBooksCap === 0
      ? row.configured
        ? 100
        : 0
      : Math.max(
          0,
          Math.min(100, Math.round(((row.remainingCompleteBooksToday || 0) / row.dailyCompleteBooksCap) * 100))
        );

  return (
    <div className="rounded-xl bg-slate-900/75 border border-indigo-800/70 p-3 flex flex-col justify-between gap-2 hover:border-amber-400/50 transition-all">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-indigo-950 text-amber-300 border border-amber-400/30">
              {row.roleLabel}
            </span>
            <span className="text-xs font-black text-white truncate">{row.displayName}</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">{row.modelId}</div>
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${statusBadge.bg}`}>
          {statusBadge.text}
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 pt-1 border-t border-slate-800/80">
        <div>
          <div className="text-[10px] text-slate-400 uppercase font-bold">Complete Books Remaining</div>
          <div
            className={`text-base font-black font-mono ${
              !row.configured
                ? "text-slate-500"
                : row.remainingCompleteBooksToday === 0
                  ? "text-red-400"
                  : isUnlimited
                    ? "text-emerald-300"
                    : "text-amber-300"
            }`}
          >
            {leftText}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-400 font-bold">
            Used: <span className="text-white font-mono">{row.usedCompleteBooksToday}</span> Books
          </div>
          <div className="text-[10px] text-indigo-300 font-mono font-bold">Max: {capText}</div>
        </div>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isUnlimited
              ? "bg-gradient-to-r from-emerald-500 to-teal-300"
              : pctLeft <= 20
                ? "bg-red-500"
                : pctLeft <= 50
                  ? "bg-amber-400"
                  : "bg-emerald-400"
          }`}
          style={{ width: `${row.configured ? (isUnlimited ? 100 : pctLeft) : 0}%` }}
        />
      </div>

      <div className="text-[10px] text-slate-400 leading-tight">{row.quotaBasisNote}</div>
    </div>
  );
};

export const ComicBookQuotaMonitorPanel: React.FC<ComicBookQuotaMonitorPanelProps> = ({
  geminiCallsToday = 0,
  geminiDailyLimit = 1500,
}) => {
  const [editionPages, setEditionPages] = useState<ComicEditionSize>(24);
  const [quotaUsage, setQuotaUsage] = useState<DailyComicQuotaDoc | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerComicQuotaStatus | null>(null);
  const [isRefreshingServer, setIsRefreshingServer] = useState(false);
  const [countdown, setCountdown] = useState(() => getComicQuotaResetCountdown());
  const [showCustomCapEditor, setShowCustomCapEditor] = useState(false);
  const [customCapInput, setCustomCapInput] = useState<string>("");
  const [isSavingCap, setIsSavingCap] = useState(false);

  useEffect(() => {
    const unsub = subscribeTodayComicQuota((docData) => {
      setQuotaUsage(docData);
      if (docData.customDailyBookLimit) {
        setCustomCapInput(String(docData.customDailyBookLimit));
      }
    });
    return () => unsub();
  }, []);

  const refreshServerStatus = async () => {
    setIsRefreshingServer(true);
    try {
      const status = await fetchComicServerQuotaStatus();
      if (status) setServerStatus(status);
    } finally {
      setIsRefreshingServer(false);
    }
  };

  useEffect(() => {
    void refreshServerStatus();
  }, []);

  // Live 1-second countdown clock to next daily reset (00:00 UTC / 05:30 AM IST)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getComicQuotaResetCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const summary = useMemo(
    () =>
      computeComicDailyCapacitySummary({
        editionPages,
        serverStatus,
        quotaUsage,
        geminiCallsToday,
        geminiDailyLimit,
      }),
    [editionPages, serverStatus, quotaUsage, geminiCallsToday, geminiDailyLimit]
  );

  const handleSaveCustomBookLimit = async (clearCustom = false) => {
    setIsSavingCap(true);
    try {
      const parsed = clearCustom ? null : Number.parseInt(customCapInput, 10);
      await updateDailyComicBookLimit(clearCustom || Number.isNaN(parsed) ? null : parsed);
      setShowCustomCapEditor(false);
    } finally {
      setIsSavingCap(false);
    }
  };

  return (
    <div
      data-testid="super-admin-comic-quota-panel"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#3B1806] border-2 border-amber-400/75 p-4 sm:p-6 text-white shadow-2xl space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-amber-500/30 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center text-2xl font-black shadow-lg shrink-0">
            📚
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-amber-200 tracking-tight">
                ಬಗ್ಗೋಣ ಚಿತ್ರಕಥಾ ದೈನಂದಿನ ಪುಸ್ತಕ ಮಿತಿ • Complete Comic Book Daily Capacity
              </h3>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 uppercase">
                {editionPages}-Page Full Book Units
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium">
              Counted strictly in <strong className="text-amber-300">Complete Comic Books</strong> (Story + All {editionPages === 24 ? "64" : "110"} Artwork Panels), including Primary & every Backup model.
            </p>
          </div>
        </div>

        {/* Edition Switcher + Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-900/90 border border-indigo-700 p-0.5">
            <button
              type="button"
              onClick={() => setEditionPages(24)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                editionPages === 24 ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              24-Page Edition (Default)
            </button>
            <button
              type="button"
              onClick={() => setEditionPages(37)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                editionPages === 37 ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              37-Page Deluxe
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowCustomCapEditor((prev) => !prev)}
            className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold rounded-xl transition-all"
          >
            ⚙️ {summary.customDailyBookLimit !== null ? `Admin Cap: ${summary.customDailyBookLimit} Books` : "Set Daily Book Limit"}
          </button>

          <button
            type="button"
            onClick={() => void refreshServerStatus()}
            disabled={isRefreshingServer}
            className="px-3 py-1.5 bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-indigo-200 text-xs font-bold rounded-xl transition-all disabled:opacity-50"
          >
            {isRefreshingServer ? "⏳ ಪರಿಶೀಲನೆ..." : "🔄 Live Model Check"}
          </button>
        </div>
      </div>

      {/* Inline Custom Daily Comic Book Cap Editor */}
      {showCustomCapEditor && (
        <div className="bg-slate-950/80 border border-amber-400/60 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-100">
            <strong>Custom Daily Complete Book Limit:</strong> Override daily target complete comic books (e.g. after upgrading Cloudflare Paid or HuggingFace Pro).
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={1000}
              value={customCapInput}
              onChange={(e) => setCustomCapInput(e.target.value)}
              placeholder={String(summary.withBackupsCompleteBooksCap)}
              className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-amber-400/50 text-white font-mono text-xs"
            />
            <button
              type="button"
              disabled={isSavingCap}
              onClick={() => void handleSaveCustomBookLimit(false)}
              className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-lg"
            >
              Save Cap
            </button>
            {summary.customDailyBookLimit !== null && (
              <button
                type="button"
                disabled={isSavingCap}
                onClick={() => void handleSaveCustomBookLimit(true)}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg"
              >
                Auto Free-Tier
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top 4 Complete Comic Book Hero Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-amber-400/40 rounded-2xl p-3.5">
          <div className="text-[10px] uppercase font-black tracking-wider text-slate-400">
            Primary Cloud-AI Limit (Complete Books)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-amber-300 mt-1">
            {summary.primaryCompleteBooksRemaining}{" "}
            <span className="text-xs font-bold text-slate-300">
              / {summary.primaryCompleteBooksCap} Books Left
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5">
            Cloudflare FLUX + Gemini 3.5 Flash-Lite • Bottleneck: {summary.bottleneckStage.toUpperCase()}
          </div>
        </div>

        <div className="bg-slate-900/80 border border-emerald-400/40 rounded-2xl p-3.5">
          <div className="text-[10px] uppercase font-black tracking-wider text-slate-400">
            Combined Total With Cloud Backups
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-300 mt-1">
            {summary.effectiveRemainingBooksToday}{" "}
            <span className="text-xs font-bold text-slate-300">
              / {summary.effectiveAllowedBooksToday} Complete Books
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5">
            Primary + HF + Gemini Image + AI Horde combined today
          </div>
        </div>

        <div className="bg-slate-900/80 border border-indigo-400/40 rounded-2xl p-3.5">
          <div className="text-[10px] uppercase font-black tracking-wider text-slate-400">
            Complete Comic Books Generated Today
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-sky-300 mt-1">
            {summary.totalGeneratedToday}{" "}
            <span className="text-xs font-bold text-slate-300">Books Created</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5">
            24p Edition: <strong className="text-white">{quotaUsage?.books24PageToday || 0}</strong> • 37p Deluxe:{" "}
            <strong className="text-white">{quotaUsage?.books37PageToday || 0}</strong>
          </div>
        </div>

        <div className="bg-emerald-950/55 border border-emerald-400/60 rounded-2xl p-3.5 flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase font-black tracking-wider text-emerald-300">
              Built-in Illustrated Failsafe
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-200 mt-1">
              ∞ Unlimited
            </div>
          </div>
          <div className="text-[11px] text-emerald-200/85 mt-1.5">
            Even if every free AI quota hits 0, devotees still get complete books cleanly!
          </div>
        </div>
      </div>

      {/* Model-by-Model Complete Comic Book Matrix */}
      <div className="space-y-3">
        <div>
          <div className="text-xs font-black text-amber-200 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <span>🎨</span>
            <span>Artwork Generation Models ({editionPages}-Page Complete Book Limits — Primary & Backups)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {summary.artworkModels.map((row) => (
              <ModelBookRowCard key={row.providerId} row={row} />
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-black text-indigo-200 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <span>✍️</span>
            <span>Screenplay & Story LLM Models ({editionPages}-Page Complete Book Limits — Primary & Backups)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {summary.storyModels.map((row) => (
              <ModelBookRowCard key={row.providerId} row={row} />
            ))}
          </div>
        </div>
      </div>

      {/* DOWNSIDE LIVE RESET COUNTDOWN CLOCK */}
      <div
        data-testid="comic-quota-reset-clock"
        className="rounded-2xl bg-slate-950/90 border-2 border-amber-400/60 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-xl shrink-0">
            ⏰
          </div>
          <div>
            <div className="text-xs font-black text-amber-300 uppercase tracking-wide">
              ದೈನಂದಿನ ಕೋಟಾ ರೀಸೆಟ್ ಸಮಯ ಗಡಿಯಾರ • Daily Quota Reset Clock
            </div>
            <div className="text-[11px] text-slate-300">
              All free-tier provider limits (Cloudflare, Gemini, Groq, OpenRouter) reset daily at{" "}
              <strong className="text-white">{countdown.istResetLabel}</strong> ({countdown.utcResetLabel})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 bg-indigo-950/80 border border-amber-400/50 rounded-xl px-4 py-2">
          <span className="text-[10px] font-bold uppercase text-amber-200">Resets In</span>
          <span
            data-testid="comic-reset-countdown-timer"
            className="text-xl sm:text-2xl font-black font-mono text-amber-300 tracking-widest tabular-nums"
          >
            {countdown.formatted}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ComicBookQuotaMonitorPanel;
