import React, { useEffect } from "react";
import { createPortal } from "react-dom";

export type KundliActiveView = "jataka" | "dasha" | "remedy" | "lifeguidance" | "balavidya";

export type KundliActionItem = {
  id: string;
  group: "views" | "insights" | "downloads" | "manage";
  icon: string;
  title: string;
  subtitle?: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  tone?: "default" | "gold" | "indigo" | "crimson" | "emerald" | "rose";
  closeOnClick?: boolean;
  adminOnly?: boolean;
};

export type KundliActionsDrawerProps = {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  isKn: boolean;
  devoteeName?: string;
  subtitle?: string;
  activeView: KundliActiveView;
  items: KundliActionItem[];
  pdfLanguage: string;
  onChangePdfLanguage: (code: string) => void;
  pdfLanguages: Array<{ code: string; label: string }>;
  /** Rendered inside the Reports & Downloads section (ComicStudioExperience render prop). */
  comicSlot?: React.ReactNode;
  /** Companion share URL actions shown under Downloads when generated. */
  balaShareSlot?: React.ReactNode;
};

const TONE_CLASSES: Record<NonNullable<KundliActionItem["tone"]>, string> = {
  default:
    "bg-white/95 hover:bg-amber-50/90 border-slate-200/90 hover:border-amber-300 text-slate-900",
  gold:
    "bg-gradient-to-r from-amber-500/15 via-yellow-400/10 to-amber-500/15 hover:from-amber-500/25 hover:to-yellow-400/20 border-amber-400/60 text-amber-950",
  indigo:
    "bg-gradient-to-r from-indigo-500/12 to-purple-500/10 hover:from-indigo-500/20 hover:to-purple-500/15 border-indigo-300/70 text-indigo-950",
  crimson:
    "bg-gradient-to-r from-red-500/10 to-amber-500/10 hover:from-red-500/18 hover:to-amber-500/16 border-red-300/70 text-red-950",
  emerald:
    "bg-gradient-to-r from-emerald-500/12 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/16 border-emerald-300/70 text-emerald-950",
  rose:
    "bg-rose-50/90 hover:bg-rose-100 border-rose-200 text-rose-900"
};

const ICON_BG_CLASSES: Record<NonNullable<KundliActionItem["tone"]>, string> = {
  default: "bg-slate-100 text-slate-700",
  gold: "bg-amber-500/20 text-amber-800 border border-amber-400/40",
  indigo: "bg-indigo-500/15 text-indigo-800 border border-indigo-300/50",
  crimson: "bg-red-500/15 text-red-800 border border-red-300/50",
  emerald: "bg-emerald-500/15 text-emerald-800 border border-emerald-300/50",
  rose: "bg-rose-500/15 text-rose-700 border border-rose-300/50"
};

export const KundliActionsDrawer: React.FC<KundliActionsDrawerProps> = ({
  isOpen,
  onOpen,
  onClose,
  isKn,
  devoteeName,
  subtitle,
  items,
  pdfLanguage,
  onChangePdfLanguage,
  pdfLanguages,
  comicSlot,
  balaShareSlot
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const viewItems = items.filter((i) => i.group === "views");
  const insightItems = items.filter((i) => i.group === "insights");
  const downloadItems = items.filter((i) => i.group === "downloads");
  const manageItems = items.filter((i) => i.group === "manage");

  let staggerIndex = 0;
  const nextDelayMs = () => {
    const delay = 45 + Math.min(staggerIndex, 16) * 38;
    staggerIndex += 1;
    return `${delay}ms`;
  };

  const renderActionButton = (item: KundliActionItem) => {
    const tone = item.tone ?? "default";
    const delay = nextDelayMs();
    return (
      <button
        key={item.id}
        type="button"
        disabled={item.disabled}
        onClick={() => {
          item.onClick();
          if (item.closeOnClick !== false) onClose();
        }}
        style={{ animationDelay: delay }}
        className={`jk-pop-item group w-full flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 shadow-xs active:scale-[0.98] ${
          item.active
            ? "bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border-amber-400/80 text-amber-100 shadow-md ring-1 ring-amber-400/40"
            : TONE_CLASSES[tone]
        } ${item.disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:shadow-md hover:-translate-x-0.5"}`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg transition-transform duration-200 group-hover:scale-105 ${
            item.active ? "bg-amber-400/20 border border-amber-300/40 text-amber-200" : ICON_BG_CLASSES[tone]
          }`}
        >
          {item.loading ? (
            <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
          ) : (
            item.icon
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[13px] font-bold leading-snug truncate ${
                item.active ? "text-amber-100" : ""
              }`}
            >
              {item.title}
            </span>
            {item.active && (
              <span className="shrink-0 rounded-full bg-amber-400/25 border border-amber-300/50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-200">
                {isKn ? "ಪ್ರಸ್ತುತ" : "Active"}
              </span>
            )}
          </div>
          {item.subtitle && (
            <p
              className={`mt-0.5 text-[11px] leading-snug line-clamp-2 ${
                item.active ? "text-slate-300" : "text-slate-500"
              }`}
            >
              {item.subtitle}
            </p>
          )}
        </div>

        <span
          className={`shrink-0 text-sm transition-transform duration-200 group-hover:translate-x-0.5 ${
            item.active ? "text-amber-300" : "text-slate-400 group-hover:text-amber-600"
          }`}
          aria-hidden="true"
        >
          ›
        </span>
      </button>
    );
  };

  const totalActions = items.length + (comicSlot ? 1 : 0);

  const portalContent =
    typeof document !== "undefined"
      ? createPortal(
          <>
            {/* Floating Chat-Box Style Action Launcher (Bottom-Right) */}
            {!isOpen && (
              <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[9990] flex items-center gap-2">
                <button
                  type="button"
                  data-testid="kundli-actions-launcher"
                  onClick={onOpen}
                  aria-label={isKn ? "ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು ತೆರೆಯಿರಿ" : "Show all Kundali actions"}
                  className="jk-fab-halo group flex items-center gap-2.5 rounded-full border border-amber-300/80 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 px-4 py-3 sm:px-5 sm:py-3.5 text-amber-100 shadow-[0_14px_40px_rgba(15,23,42,0.45),0_0_24px_rgba(245,158,11,0.28)] hover:scale-105 hover:border-amber-200 active:scale-95 transition-all duration-200"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 shadow-inner">
                    <svg className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
                    </svg>
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[9px] font-black text-white shadow">
                      {totalActions}
                    </span>
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold tracking-wide text-amber-100">
                    {isKn ? "ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು" : "Show All Actions"}
                  </span>
                </button>
              </div>
            )}

            {/* Right-Hand Slide-Over Popup Panel (Chat-Box Style) */}
            {isOpen && (
              <div
                className="fixed inset-0 z-[99950] flex justify-end"
                role="dialog"
                aria-modal="true"
                aria-label={isKn ? "ಜನನ ಕುಂಡಲಿ ಆಯ್ಕೆಗಳು" : "Kundali Actions Menu"}
                data-testid="kundli-actions-drawer"
              >
                {/* Frosted Backdrop */}
                <div
                  className="jk-scrim-fade fixed inset-0 bg-slate-950/50 backdrop-blur-[3px]"
                  onClick={onClose}
                  aria-hidden="true"
                />

                {/* Slide-In Right Panel */}
                <aside className="jk-drawer-slide-in relative z-10 flex h-full w-full max-w-[400px] sm:max-w-[430px] flex-col border-l border-amber-300/45 bg-gradient-to-b from-[#fffdf8] via-[#fcf7eb] to-[#f4efe4] shadow-[-20px_0_60px_rgba(15,23,42,0.35)]">
                  {/* Obsidian-Gold Concierge Header */}
                  <div className="shrink-0 relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-[#1e163d] px-5 py-4 text-amber-50 border-b border-amber-400/35">
                    <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-amber-400/15 blur-2xl" />
                    <div className="relative flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-300/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                          <span>✦</span>
                          <span>{isKn ? "ಕುಂಡಲಿ ನಿಯಂತ್ರಣ" : "Kundali Hub"}</span>
                        </div>
                        <h3 className="mt-1.5 text-base font-black text-amber-100 truncate">
                          {devoteeName || (isKn ? "ಜನನ ಕುಂಡಲಿ ಆಯ್ಕೆಗಳು" : "All Chart Actions")}
                        </h3>
                        {subtitle && (
                          <p className="text-[11px] text-amber-200/75 truncate mt-0.5">{subtitle}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        aria-label={isKn ? "ಮುಚ್ಚಿ" : "Close actions menu"}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-300/30 bg-white/10 text-amber-100 hover:bg-amber-400 hover:text-slate-950 transition-colors cursor-pointer"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Staggered Scrollable Body */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                    {/* Group 1: Chart Views */}
                    {viewItems.length > 0 && (
                      <section className="space-y-2 hover:transform-none hover:shadow-none" style={{ transform: "none", backdropFilter: "none" }}>
                        <p className="px-1 text-[10px] font-black uppercase tracking-[0.16em] text-amber-900/65">
                          {isKn ? "ಚಾರ್ಟ್ ಹಾಗೂ ವಿಭಾಗಗಳು" : "Explore Your Chart"}
                        </p>
                        <div className="space-y-2">{viewItems.map(renderActionButton)}</div>
                      </section>
                    )}

                    {/* Group 2: Deep Readings & Consultations */}
                    {insightItems.length > 0 && (
                      <section className="space-y-2 hover:transform-none hover:shadow-none" style={{ transform: "none", backdropFilter: "none" }}>
                        <p className="px-1 text-[10px] font-black uppercase tracking-[0.16em] text-indigo-900/65">
                          {isKn ? "ಆಳವಾದ ವಿಶ್ಲೇಷಣೆ & ದೋಷಗಳು" : "Deep Readings & Insights"}
                        </p>
                        <div className="space-y-2">{insightItems.map(renderActionButton)}</div>
                      </section>
                    )}

                    {/* Group 3: Reports & PDF Downloads + Compact Language Switcher */}
                    {(downloadItems.length > 0 || comicSlot) && (
                      <section className="space-y-2.5 hover:transform-none hover:shadow-none" style={{ transform: "none", backdropFilter: "none" }}>
                        <div className="flex items-center justify-between px-1">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-900/65">
                            {isKn ? "ವರದಿಗಳು & ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್" : "Reports & Downloads"}
                          </p>
                          <span className="text-[10px] font-semibold text-slate-500">
                            {pdfLanguage.toUpperCase()}
                          </span>
                        </div>

                        {/* Compact 7-Language Selector */}
                        <div
                          style={{ animationDelay: nextDelayMs() }}
                          className="jk-pop-item flex flex-wrap items-center gap-1.5 rounded-2xl border border-amber-300/50 bg-white/90 p-2.5 shadow-xs"
                        >
                          <span className="w-full text-[10px] font-bold uppercase tracking-wider text-amber-900/70 px-0.5 mb-0.5">
                            {isKn ? "ಪಿಡಿಎಫ್ ಭಾಷೆ" : "Report Language"}
                          </span>
                          {pdfLanguages.map((langOpt) => (
                            <button
                              key={langOpt.code}
                              type="button"
                              onClick={() => onChangePdfLanguage(langOpt.code)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                                pdfLanguage === langOpt.code
                                  ? "bg-slate-950 text-amber-300 shadow-sm ring-1 ring-amber-400"
                                  : "bg-amber-50/70 text-slate-700 hover:bg-amber-100 border border-amber-200/70"
                              }`}
                            >
                              {langOpt.label}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-2">{downloadItems.map(renderActionButton)}</div>

                        {balaShareSlot && (
                          <div style={{ animationDelay: nextDelayMs() }} className="jk-pop-item">
                            {balaShareSlot}
                          </div>
                        )}

                        {comicSlot && (
                          <div style={{ animationDelay: nextDelayMs() }} className="jk-pop-item">
                            {comicSlot}
                          </div>
                        )}
                      </section>
                    )}

                    {/* Group 4: Manage Chart */}
                    {manageItems.length > 0 && (
                      <section className="space-y-2 pt-2 border-t border-amber-200/70 hover:transform-none hover:shadow-none" style={{ transform: "none", backdropFilter: "none" }}>
                        <p className="px-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
                          {isKn ? "ಜಾತಕ ನಿರ್ವಹಣೆ" : "Manage Chart"}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {manageItems.map((item) => {
                            const delay = nextDelayMs();
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  item.onClick();
                                  if (item.closeOnClick !== false) onClose();
                                }}
                                style={{ animationDelay: delay }}
                                className={`jk-pop-item flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                                  item.tone === "rose"
                                    ? "bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-800"
                                    : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950"
                                }`}
                              >
                                <span>{item.icon}</span>
                                <span className="truncate">{item.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Subtle Footer */}
                  <div className="shrink-0 border-t border-amber-200/60 bg-white/80 px-5 py-2.5 text-center">
                    <p className="text-[10px] font-medium text-slate-500">
                      {isKn
                        ? "ಮುಚ್ಚಲು Esc ಒತ್ತಿರಿ ಅಥವಾ ಹೊರಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ"
                        : "Press Esc or tap outside to return to chart"}
                    </p>
                  </div>
                </aside>
              </div>
            )}
          </>,
          document.body
        )
      : null;

  return portalContent;
};

export default KundliActionsDrawer;
