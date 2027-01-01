import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAppStore, type AppPage } from "../../stores/appStore";
import { getNavLabel } from "../../i18n/navigationLocale";

export interface QuickJumpItem {
  page: AppPage;
  icon: string;
  labelKey: string;
  group: "core" | "charts" | "seva" | "mystic" | "system";
  keywords: string[];
  badge?: string;
}

const RECENT_STORAGE_KEY = "jk-recent-pages";

export function recordRecentPage(page: AppPage): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    const list: AppPage[] = raw ? (JSON.parse(raw) as AppPage[]) : [];
    const next = [page, ...list.filter((p) => p !== page)].slice(0, 5);
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage errors */
  }
}

export function getRecentPages(): AppPage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AppPage[]) : [];
  } catch {
    return [];
  }
}

const ALL_QUICK_JUMP_ITEMS: QuickJumpItem[] = [
  // Core
  { page: "home", icon: "⌂", labelKey: "home", group: "core", keywords: ["home", "panchang", "today", "mukha"] },
  { page: "kundli", icon: "◈", labelKey: "kundli", group: "core", keywords: ["kundli", "janana", "birth", "chart", "horoscope", "jataka"] },
  { page: "calendar", icon: "📅", labelKey: "calendar", group: "core", badge: "90 Days", keywords: ["calendar", "darshana", "tithi", "nakshatra", "daily"] },
  { page: "aiaastrologer", icon: "🔮", labelKey: "aiaastrologer", group: "core", badge: "Q&A", keywords: ["ask", "qa", "consultation", "question", "prashne", "ai"] },
  { page: "muhurtha", icon: "🔔", labelKey: "muhurtha", group: "core", keywords: ["muhurtha", "auspicious", "vivaha", "gruha", "vahana"] },

  // Charts & Deep Readings
  { page: "public_kundli", icon: "🌟", labelKey: "public_kundli", group: "charts", badge: "Free", keywords: ["public", "instant", "darshana", "kundli"] },
  { page: "ramanbhavishya", icon: "📖", labelKey: "ramanbhavishya", group: "charts", badge: "10 Ch", keywords: ["bhavishya", "raman", "pdf", "life", "predictions"] },
  { page: "bhagyodaya", icon: "✨", labelKey: "bhagyodaya", group: "charts", badge: "VIP", keywords: ["bhagyodaya", "dossier", "wealth", "career", "10 year"] },
  { page: "instant_reading", icon: "⚡", labelKey: "instant_reading", group: "charts", badge: "AI", keywords: ["instant", "reading", "live", "gemstone"] },
  { page: "doshas", icon: "🛡️", labelKey: "doshas", group: "charts", keywords: ["dosha", "pitru", "kuja", "sarpa", "shanti"] },
  { page: "melapak", icon: "💞", labelKey: "melapak", group: "charts", keywords: ["match", "marriage", "guna", "melapak", "compatibility"] },
  { page: "predictions", icon: "✦", labelKey: "predictions", group: "charts", keywords: ["predictions", "dasha", "bhukti", "graha"] },
  { page: "insights", icon: "☍", labelKey: "insights", group: "charts", keywords: ["insights", "yogas", "deep"] },
  { page: "varshabavishya", icon: "🗓️", labelKey: "varshabavishya", group: "charts", keywords: ["varsha", "yearly", "annual", "bhavishya"] },
  { page: "baggona", icon: "📜", labelKey: "baggona", group: "charts", keywords: ["baggona", "predictions", "annual"] },
  { page: "quick_calendar", icon: "📆", labelKey: "quick_calendar", group: "charts", keywords: ["quick", "calendar", "patra"] },
  { page: "astodaya_grahana", icon: "☀️", labelKey: "astodaya_grahana", group: "charts", keywords: ["eclipse", "grahana", "astodaya", "guru", "shukra"] },
  { page: "gurukula", icon: "🏛️", labelKey: "gurukula", group: "charts", keywords: ["learn", "academy", "gurukula", "class"] },

  // Remedies, Seva & Packages
  { page: "package_download", icon: "📦", labelKey: "package_download", group: "seva", badge: "ZIP", keywords: ["package", "zip", "download", "bundle", "pdf"] },
  { page: "karma_mandala", icon: "🔱", labelKey: "karma_mandala", group: "seva", keywords: ["karma", "mandala", "remedy", "parihara", "gokarna"] },
  { page: "guided_pooja", icon: "🪔", labelKey: "guided_pooja", group: "seva", keywords: ["pooja", "guided", "mantra", "homa", "vidhi"] },
  { page: "pooja_estimate", icon: "🧾", labelKey: "pooja_estimate", group: "seva", keywords: ["estimate", "cost", "samagri", "pooja"] },
  { page: "seva", icon: "🙏", labelKey: "seva", group: "seva", keywords: ["seva", "prasada", "temple", "archana"] },
  { page: "sandhyavandana", icon: "🕉️", labelKey: "sandhyavandana", group: "seva", keywords: ["sandhyavandana", "gayatri", "trikaala", "mantra"] },
  { page: "varamahalakshmi", icon: "🌸", labelKey: "varamahalakshmi", group: "seva", keywords: ["vratha", "lakshmi", "varamahalakshmi"] },

  // Studios & Mystic Shastras
  { page: "bhavishya_reels_studio", icon: "🎬", labelKey: "bhavishya_reels_studio", group: "mystic", badge: "3D Reels", keywords: ["reels", "shorts", "video", "audio", "3d"] },
  { page: "janmaverse_studio", icon: "🌌", labelKey: "janmaverse_studio", group: "mystic", badge: "3D Game", keywords: ["janmaverse", "game", "3d", "gen z"] },
  { page: "sankhyashastra", icon: "🔢", labelKey: "sankhyashastra", group: "mystic", keywords: ["numerology", "sankhya", "numbers"] },
  { page: "palmreading", icon: "✋", labelKey: "palmreading", group: "mystic", keywords: ["palm", "hasta", "samudrika"] },
  { page: "facereading", icon: "👤", labelKey: "facereading", group: "mystic", keywords: ["face", "mukha", "samudrika"] },
  { page: "hindinajanma", icon: "🌀", labelKey: "hindinajanma", group: "mystic", keywords: ["past life", "purva janma", "karma"] },
  { page: "maranottara", icon: "🕯️", labelKey: "maranottara", group: "mystic", keywords: ["shradh", "pitru", "tarpana", "maranottara"] },
  { page: "kaaladiksuchi", icon: "🧭", labelKey: "kaaladiksuchi", group: "mystic", keywords: ["diksuchi", "direction", "kaala"] },
  { page: "ayursanjeevini", icon: "🌿", labelKey: "ayursanjeevini", group: "mystic", keywords: ["ayur", "health", "sanjeevini"] },
  { page: "lifeguidance", icon: "🧭", labelKey: "lifeguidance", group: "mystic", keywords: ["life", "guidance", "solutions"] },
  { page: "astrogames", icon: "🎮", labelKey: "astrogames", group: "mystic", keywords: ["games", "arena", "khela"] },

  // System & Admin
  { page: "superadmindashboard", icon: "🛡️", labelKey: "superadmindashboard", group: "system", badge: "ADMIN", keywords: ["admin", "superadmin", "control"] },
  { page: "consultation_generator", icon: "🔗", labelKey: "consultation_generator", group: "system", badge: "20-MIN", keywords: ["link", "consultation", "token", "chat"] },
  { page: "poster", icon: "🖼️", labelKey: "poster_item", group: "system", badge: "8K", keywords: ["poster", "print", "standee", "a4"] },
  { page: "hotel_qr", icon: "🍽️", labelKey: "hotel_qr", group: "system", keywords: ["hotel", "qr", "table", "antaranga"] },
  { page: "omkar_desk", icon: "🛎️", labelKey: "omkar_desk", group: "system", keywords: ["desk", "omkar", "counter"] },
  { page: "priestdashboard", icon: "🪙", labelKey: "priestdashboard", group: "system", keywords: ["wallet", "coins", "priest"] },
  { page: "settings", icon: "⚙️", labelKey: "settings", group: "system", keywords: ["settings", "language", "location", "theme"] }
];

const GROUP_LABELS: Record<QuickJumpItem["group"], { en: string; kn: string }> = {
  core: { en: "Essential Daily", kn: "ಪ್ರಮುಖ ಪುಟಗಳು" },
  charts: { en: "Charts & Deep Readings", kn: "ಕುಂಡಲಿ & ಭವಿಷ್ಯ" },
  seva: { en: "Remedies, Pooja & Downloads", kn: "ಪರಿಹಾರ, ಪೂಜೆ & ಡೌನ್‌ಲೋಡ್" },
  mystic: { en: "Studios & Mystic Shastras", kn: "ಸ್ಟುಡಿಯೋ & ಶಾಸ್ತ್ರಗಳು" },
  system: { en: "System & Admin", kn: "ವ್ಯವಸ್ಥೆ & ಅಡ್ಮಿನ್" }
};

export interface QuickJumpPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  isMasterOrSuperAdmin: boolean;
  hasPanchanga: boolean;
  hasSankhya: boolean;
  hasDiksuchi: boolean;
  hasPurvaJanma: boolean;
  hasPublicKundli: boolean;
}

export const QuickJumpPalette: React.FC<QuickJumpPaletteProps> = ({
  isOpen,
  onClose,
  language,
  isMasterOrSuperAdmin,
  hasPanchanga,
  hasSankhya,
  hasDiksuchi,
  hasPurvaJanma,
  hasPublicKundli
}) => {
  const isKn = language.startsWith("kn");
  const currentPage = useAppStore((s) => s.currentPage);
  const setPage = useAppStore((s) => s.setPage);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const permittedItems = useMemo(() => {
    const canView = (item: QuickJumpItem): boolean => {
      if (isMasterOrSuperAdmin) return true;
      if (
        item.page === "superadmindashboard" ||
        item.page === "consultation_generator" ||
        item.page === "poster"
      ) {
        return false;
      }
      switch (item.page) {
        case "public_kundli":
          return hasPublicKundli;
        case "sankhyashastra":
          return hasSankhya;
        case "kaaladiksuchi":
          return hasDiksuchi;
        case "hindinajanma":
          return hasPurvaJanma;
        case "home":
        case "calendar":
        case "aiaastrologer":
        case "sandhyavandana":
        case "settings":
        case "priestdashboard":
        case "bhavishya_reels_studio":
        case "janmaverse_studio":
          return true;
        default:
          return hasPanchanga;
      }
    };
    return ALL_QUICK_JUMP_ITEMS.filter(canView);
  }, [
    isMasterOrSuperAdmin,
    hasPanchanga,
    hasSankhya,
    hasDiksuchi,
    hasPurvaJanma,
    hasPublicKundli
  ]);

  const recentItems = useMemo(() => {
    if (!isOpen) return [];
    const recents = getRecentPages();
    return recents
      .filter((p) => p !== currentPage)
      .map((p) => permittedItems.find((item) => item.page === p))
      .filter((item): item is QuickJumpItem => Boolean(item))
      .slice(0, 4);
  }, [isOpen, currentPage, permittedItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return permittedItems;
    return permittedItems.filter((item) => {
      const label = getNavLabel(item.labelKey, language).toLowerCase();
      return (
        label.includes(q) ||
        item.page.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [permittedItems, query, language]);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setActiveIdx(0);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const navigateTo = (page: AppPage) => {
    recordRecentPage(page);
    setPage(page);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (filteredItems.length ? (i + 1) % filteredItems.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) =>
          filteredItems.length ? (i - 1 + filteredItems.length) % filteredItems.length : 0
        );
      } else if (e.key === "Enter") {
        const chosen = filteredItems[activeIdx];
        if (chosen) {
          e.preventDefault();
          navigateTo(chosen.page);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, filteredItems, activeIdx, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const grouped: Array<{ group: QuickJumpItem["group"]; items: QuickJumpItem[] }> = [
    "core",
    "charts",
    "seva",
    "mystic",
    "system"
  ]
    .map((g) => ({
      group: g as QuickJumpItem["group"],
      items: filteredItems.filter((item) => item.group === g)
    }))
    .filter((entry) => entry.items.length > 0);

  let flatCursor = -1;

  return createPortal(
    <div
      data-testid="quick-jump-palette"
      role="dialog"
      aria-modal="true"
      aria-label={isKn ? "ತ್ವರಿತ ಪುಟ ಹುಡುಕಾಟ" : "Quick Jump Navigation"}
      className="fixed inset-0 z-[99980] flex items-start justify-center px-3 pt-14 sm:pt-20 pb-6"
    >
      <div
        className="jk-scrim-fade fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl max-h-[78vh] flex flex-col overflow-hidden rounded-3xl border border-amber-300/60 bg-gradient-to-b from-[#0e0c24] via-[#13112d] to-[#0b0a1d] text-amber-50 shadow-[0_30px_90px_rgba(0,0,0,0.65)] animate-fadeIn">
        {/* Search Bar */}
        <div className="shrink-0 flex items-center gap-3 border-b border-amber-400/25 px-4 py-3.5 sm:px-5">
          <span className="text-base text-amber-300" aria-hidden="true">
            🔎
          </span>
          <input
            ref={inputRef}
            type="text"
            data-testid="quick-jump-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isKn
                ? "ಯಾವ ಪುಟಕ್ಕೆ ಹೋಗಬೇಕು? (ಉದಾ: ಕುಂಡಲಿ, ದೋಷ, ಕ್ಯಾಲೆಂಡರ್, PDF)..."
                : "Jump to any page... (e.g. kundli, dosha, calendar, match, pdf)"
            }
            className="flex-1 bg-transparent text-sm sm:text-base font-medium text-amber-50 placeholder-indigo-200/50 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-lg px-2 py-1 text-xs font-bold text-indigo-200/70 hover:text-amber-200 cursor-pointer"
            >
              {isKn ? "ಅಳಿಸಿ" : "Clear"}
            </button>
          )}
          <kbd className="hidden sm:inline-block rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200/80">
            ESC
          </kbd>
        </div>

        {/* Scrollable Destinations */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {/* Recent Pages */}
          {!query && recentItems.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300/70">
                {isKn ? "ಇತ್ತೀಚೆಗೆ ತೆರೆದ ಪುಟಗಳು" : "Recently Visited"}
              </p>
              <div className="flex flex-wrap gap-1.5 px-1">
                {recentItems.map((item) => (
                  <button
                    key={`recent-${item.page}`}
                    type="button"
                    onClick={() => navigateTo(item.page)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-400/25 transition cursor-pointer"
                  >
                    <span>{item.icon}</span>
                    <span>{getNavLabel(item.labelKey, language)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-sm text-indigo-200/65">
              {isKn ? `"${query}" ಗೆ ಯಾವುದೇ ಪುಟ ಸಿಗಲಿಲ್ಲ` : `No pages match "${query}"`}
            </div>
          ) : (
            grouped.map(({ group, items }) => (
              <div key={group} className="space-y-1">
                <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-200/60">
                  {isKn ? GROUP_LABELS[group].kn : GROUP_LABELS[group].en}
                </p>
                {items.map((item) => {
                  flatCursor += 1;
                  const idx = flatCursor;
                  const isHighlighted = idx === activeIdx;
                  const isCurrent = currentPage === item.page;
                  return (
                    <button
                      key={item.page}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => navigateTo(item.page)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                        isHighlighted
                          ? "bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/50"
                          : "text-slate-200 hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm">
                          {item.icon}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold truncate">
                          {getNavLabel(item.labelKey, language)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.badge && (
                          <span className="rounded-md border border-amber-300/40 bg-amber-400/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                            {item.badge}
                          </span>
                        )}
                        {isCurrent && (
                          <span className="rounded-md bg-emerald-500/25 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                            {isKn ? "ಪ್ರಸ್ತುತ" : "Open"}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer Hints */}
        <div className="shrink-0 flex items-center justify-between border-t border-white/10 bg-slate-950/60 px-4 py-2 text-[10px] text-indigo-200/65">
          <span>{isKn ? "↑↓ ಆಯ್ಕೆ • Enter ತೆರೆಯಿರಿ • Esc ಮುಚ್ಚಿ" : "↑↓ Navigate • Enter Open • Esc Close"}</span>
          <span>{filteredItems.length} {isKn ? "ಪುಟಗಳು" : "pages"}</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default QuickJumpPalette;
