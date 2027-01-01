import { useEffect, useState, type ReactNode } from "react";
import SunCalc from "suncalc";
import { useTranslation } from "react-i18next";
import { calculatePanchang } from "../core/PanchangEngine";
import { calculateRahuKaal } from "../core/RahuKaalEngine";
import { calendarYmdForPanchangPin, panchangClockTimeZone, panchangSolarAnchorDate } from "../core/placeTime";
import { applySunTimesToPanchang, fetchSunriseSunsetUtc } from "../core/sunriseSunsetApi";
import { resolvePanchangCoords } from "../core/resolvePanchangCoords";
import { getPermissionStatus } from "../core/NotificationManager";
import { scheduleDailyPanchang, scheduleRahuKaal } from "../core/NotificationScheduler";
import { useAppStore, type AppPage } from "../stores/appStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { useAuthStore } from "../features/auth/authStore";
import { useWalletStore } from "../features/wallet/walletStore";
import { PriestWalletModal } from "../features/wallet/PriestWalletModal";
import { AdminCoinApprovalModal } from "../features/wallet/AdminCoinApprovalModal";
import { FloatingCoinDeductionBadge } from "./wallet/FloatingCoinDeductionBadge";
import { getNavLabel } from "../i18n/navigationLocale";
import InstallPrompt from "./InstallPrompt";
import { SuperAdminAiPet } from "./pet/SuperAdminAiPet";
import CategorizedNavDrawer from "./navigation/CategorizedNavDrawer";
import { QuickJumpPalette, recordRecentPage } from "./navigation/QuickJumpPalette";
import { APP_VERSION } from "../config/appVersion";

type Props = {
  children: ReactNode;
};

export default function Layout({ children }: Props): JSX.Element {
  const { t } = useTranslation();
  const notifications = useAppStore((s) => s.notifications);
  const defaultLat = useAppStore((s) => s.defaultLat);
  const defaultLng = useAppStore((s) => s.defaultLng);
  const pincode = useAppStore((s) => s.pincode);
  const placeLabel = useAppStore((s) => s.placeLabel);
  const ayanamsaModel = useAppStore((s) => s.ayanamsaModel);
  const language = useAppStore((s) => s.language);
  const currentPage = useAppStore((s) => s.currentPage);
  const setPage = useAppStore((s) => s.setPage);
  const [online, setOnline] = useState(navigator.onLine);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);

  const session = useKundliViewerStore((s) => s.session);

  // Record visited pages for Quick-Jump Recents
  useEffect(() => {
    recordRecentPage(currentPage);
  }, [currentPage]);

  // Global Ctrl+K / Cmd+K Quick-Jump Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsQuickJumpOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    const run = async () => {
      if (getPermissionStatus() !== "granted") return;
      if (!notifications.dailyPanchang && !notifications.rahuKaal) return;
      const now = new Date();
      const { lat, lng } = await resolvePanchangCoords(defaultLat, defaultLng, pincode, placeLabel);
      const anchor = panchangSolarAnchorDate(now, lat, lng, pincode);
      const ymd = calendarYmdForPanchangPin(now, lat, lng, pincode);
      let panchang = calculatePanchang(anchor, lat, lng, {
        locale: "en-IN",
        pincode,
        ayanamsaModel
      });
      const apiTimes = await fetchSunriseSunsetUtc(lat, lng, ymd);
      const scTimes = SunCalc.getTimes(anchor, lat, lng);
      const times = apiTimes ?? { sunrise: scTimes.sunrise, sunset: scTimes.sunset };
      panchang = applySunTimesToPanchang(panchang, times, "en-IN", lat, lng, pincode);
      const rahu = calculateRahuKaal(now, times.sunrise, times.sunset, {
        locale: "en-IN",
        clockTimeZone: panchangClockTimeZone(lat, lng, pincode)
      });
      if (notifications.dailyPanchang) await scheduleDailyPanchang(panchang);
      if (notifications.rahuKaal) await scheduleRahuKaal(rahu);
    };
    void run();
  }, [notifications.dailyPanchang, notifications.rahuKaal, defaultLat, defaultLng, pincode, placeLabel, ayanamsaModel]);

  const wallet = useWalletStore((s) => s.wallet);
  const openRechargeModal = useWalletStore((s) => s.openRechargeModal);
  const openAdminApprovalModal = useWalletStore((s) => s.openAdminApprovalModal);
  const pendingAdminTransactions = useWalletStore((s) => s.pendingAdminTransactions);
  const currentUser = useAuthStore((s) => s.currentUser);
  const role = useAuthStore((s) => s.role);

  // MANDATORY SECURITY RULE:
  // ONLY Super Admin and Baggona Master Profile ever get Burger Control & full access!
  const isMasterOrSuperAdmin =
    role === "superadmin" ||
    currentUser?.toLowerCase() === "baggona" ||
    currentUser?.toLowerCase() === "shrisuma" ||
    currentUser === "$hriSuma" ||
    currentUser?.toLowerCase() === "superadmin";

  const coinBalance = wallet?.coinBalance ?? 0;
  const isLowCoins = !isMasterOrSuperAdmin && coinBalance < 100;

  // Module access permissions
  const allowedModules: string[] = isMasterOrSuperAdmin
    ? ["public_kundli", "panchanga", "sankhyashastra", "diksuchi", "purva_janma", "vahana_muhurtha"]
    : (wallet?.allowedModules && wallet.allowedModules.length > 0)
    ? wallet.allowedModules
    : ["public_kundli"];

  const hasPanchanga = isMasterOrSuperAdmin || allowedModules.includes("panchanga");
  const hasSankhya = isMasterOrSuperAdmin || allowedModules.includes("sankhyashastra");
  const hasDiksuchi = isMasterOrSuperAdmin || allowedModules.includes("diksuchi");
  const hasPurvaJanma = isMasterOrSuperAdmin || allowedModules.includes("purva_janma");
  const hasPublicKundli = isMasterOrSuperAdmin || allowedModules.includes("public_kundli");

  return (
    <div className="min-h-screen text-[color:var(--jk-card-fg)] overflow-x-hidden relative">
      {!online && (
        <div
          className="border-b border-amber-200/80 bg-amber-50 px-4 py-2 text-center text-sm text-amber-950"
          role="status"
        >
          {t("layout.offlineMode")}
        </div>
      )}
      
      {/* Spacious, zero-overlap header across mobile & desktop */}
      <header className="sticky top-0 z-40 border-b border-amber-400/20 bg-slate-950/95 backdrop-blur-md px-3 sm:px-5 py-2.5 shadow-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          {/* BURGER CONTROL: Strictly only for Super Admin and Baggona Master Profile */}
          {isMasterOrSuperAdmin ? (
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-2 text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 rounded-xl transition-all focus:outline-none shrink-0 flex items-center gap-1.5 cursor-pointer"
              aria-label="Open Menu"
              title="ಮೆನು ತೆರೆಯಿರಿ / Open Master Menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              <span className="text-[11px] hidden sm:inline font-bold text-amber-200">Menu</span>
            </button>
          ) : (
            <div className="flex items-center py-1 shrink-0">
              <span className="text-xl select-none" aria-hidden>🪔</span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <span className="text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-amber-300 block leading-tight truncate">
              {t("app.title")}
            </span>
            <div className="mt-0.5 flex items-center gap-1.5 min-w-0">
              <p className="text-[10px] sm:text-[11px] text-amber-100/70 truncate">
                {currentUser && !isMasterOrSuperAdmin
                  ? `🙏 ${wallet?.priestName || currentUser}`
                  : isMasterOrSuperAdmin
                  ? "👑 Super Admin Suite"
                  : t("app.subtitle")}
              </p>
              <span
                data-testid="app-version-badge"
                title={`Deployment Version v${APP_VERSION}`}
                className="shrink-0 rounded-full border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-amber-200/95 leading-none"
              >
                v{APP_VERSION}
              </span>
            </div>
          </div>
        </div>

        {/* Clean, clutter-free right controls (secondary pages live inside Menu & Jump ⌘K) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            data-testid="header-quick-jump-btn"
            onClick={() => setIsQuickJumpOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-400/40 text-amber-200 text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
            title={language.startsWith("kn") ? "ತ್ವರಿತ ಪುಟ ಹುಡುಕಾಟ (⌘K / Ctrl+K)" : "Jump to any page (⌘K / Ctrl+K)"}
            aria-label={language.startsWith("kn") ? "ತ್ವರಿತ ಪುಟ ಹುಡುಕಾಟ" : "Quick jump to any page"}
          >
            <span>🔎</span>
            <span className="hidden sm:inline">{language.startsWith("kn") ? "ಪುಟ ಹುಡುಕಿ" : "Jump"}</span>
            <kbd className="hidden lg:inline rounded bg-slate-900/70 px-1 py-0.5 font-mono text-[9px] text-amber-300/80 border border-amber-400/30">
              ⌘K
            </kbd>
          </button>

          {/* Super Admin Master Control Center */}
          {isMasterOrSuperAdmin && (
            <button
              onClick={() => setPage("superadmindashboard")}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 hover:from-amber-400 hover:to-yellow-300 text-xs font-black transition-all shadow-md shrink-0 active:scale-95 cursor-pointer"
              title="Super Admin Master Control Center"
            >
              <span className="text-sm">🛡️</span>
              <span className="hidden sm:inline text-xs font-black">Admin</span>
            </button>
          )}

          {/* Admin Approval Button (if pending or admin) */}
          {(pendingAdminTransactions.length > 0 || role === "admin") && !isMasterOrSuperAdmin && (
            <button
              onClick={openAdminApprovalModal}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 text-xs font-semibold transition-all shadow-sm shrink-0 cursor-pointer"
              title="Admin Coin Approval Desk"
            >
              <span>🛡️</span>
              <span className="hidden md:inline">Admin</span>
              {pendingAdminTransactions.length > 0 && (
                <span className="bg-emerald-400 text-slate-950 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold animate-pulse">
                  {pendingAdminTransactions.length}
                </span>
              )}
            </button>
          )}

          {/* Priest Coin Wallet Pill with Floating Deduction Animation & Red Low/Zero Balance Alert */}
          <div className="relative inline-flex items-center shrink-0">
            <FloatingCoinDeductionBadge />
            <button
              onClick={isMasterOrSuperAdmin ? () => setPage("superadmindashboard") : openRechargeModal}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl transition-all text-xs font-semibold shadow-xs shrink-0 cursor-pointer ${
                isLowCoins
                  ? "bg-red-950/90 border-2 border-red-500 text-red-200 hover:bg-red-900 shadow-red-900/40 animate-pulse ring-2 ring-red-500/40"
                  : isMasterOrSuperAdmin
                  ? "bg-amber-500/15 border border-amber-400/60 text-amber-200 hover:bg-amber-500/25"
                  : "bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 hover:border-amber-400"
              }`}
              title={
                isLowCoins
                  ? "⚠️ ನಾಣ್ಯಗಳ ಕೊರತೆ! Click to refill coins"
                  : isMasterOrSuperAdmin
                  ? "👑 ಸೂಪರ್ ಅಡ್ಮಿನ್ • ಅನಿಯಮಿತ ಮುಕ್ತ ಪ್ರವೇಶ (Super Admin Unlimited Access)"
                  : "Priest Coin Wallet • Click to recharge"
              }
            >
              <span className="text-xs sm:text-sm">{isLowCoins ? "⚠️" : isMasterOrSuperAdmin ? "👑" : "🪙"}</span>
              <span className={`font-mono font-bold text-[11px] sm:text-xs ${isLowCoins ? "text-red-200" : "text-amber-200"}`}>
                {isMasterOrSuperAdmin ? "ಮುಕ್ತ" : coinBalance.toLocaleString()} {isLowCoins ? "🪙" : ""}
              </span>
              <span className={`hidden md:inline text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase ${
                isLowCoins
                  ? "bg-gradient-to-r from-red-600 to-rose-600 text-white animate-bounce"
                  : isMasterOrSuperAdmin
                  ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-white"
                  : "bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950"
              }`}>
                {isLowCoins ? "+ ರೀಫಿಲ್" : isMasterOrSuperAdmin ? "UNLIMITED" : "+ Recharge"}
              </span>
            </button>
          </div>

          {/* Reset / Edit Kundali button if a kundali exists */}
          {session && (
            <button
              onClick={() => {
                useKundliViewerStore.getState().clearSession();
                useAppStore.getState().setPage("kundli");
              }}
              className="flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl shadow-sm hover:bg-rose-100 transition-colors shrink-0 cursor-pointer"
              title="Reset / Edit current Kundali"
            >
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="hidden md:inline">{t("app.reset", "Reset")}</span>
            </button>
          )}
          {/* Direct Sign Out Button for restricted priest profiles without drawer */}
          {!isMasterOrSuperAdmin && (
            <button
              type="button"
              onClick={() => {
                useAuthStore.getState().logout();
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-rose-300 bg-rose-950/80 border border-rose-500/40 rounded-xl hover:bg-rose-900 transition-colors shadow-sm shrink-0 cursor-pointer"
              title="Sign Out"
            >
              <span>🚪</span>
              <span className="hidden sm:inline">ನಿರ್ಗಮನ</span>
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 pt-4 pb-24 md:pb-12">
        {currentPage !== "home" && (
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPage("home")}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-white/85 px-3 py-1 text-[11px] font-bold text-indigo-950 shadow-2xs hover:bg-amber-50 transition cursor-pointer"
            >
              <span>←</span>
              <span>{language.startsWith("kn") ? "ಮುಖಪುಟ" : "Home"}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsQuickJumpOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/75 px-3 py-1 text-[11px] font-semibold text-slate-600 hover:border-amber-300 hover:text-indigo-950 transition cursor-pointer"
            >
              <span>🔎</span>
              <span>{language.startsWith("kn") ? "ಬೇರೆ ಪುಟಕ್ಕೆ ಹೋಗಿ" : "Switch page"}</span>
            </button>
          </div>
        )}
        <InstallPrompt />
        {children}
      </div>

      {/* Effortless Mobile Bottom Quick-Dock */}
      <nav
        aria-label={language.startsWith("kn") ? "ತ್ವರಿತ ನ್ಯಾವಿಗೇಶನ್" : "Quick Navigation"}
        className="md:hidden fixed bottom-0 inset-x-0 z-[9980] border-t border-amber-400/30 bg-slate-950/95 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-[0_-8px_24px_rgba(15,23,42,0.3)]"
      >
        {[
          { page: "home" as AppPage, icon: "⌂", label: language.startsWith("kn") ? "ಮುಖ" : "Home", show: true },
          { page: "kundli" as AppPage, icon: "◈", label: language.startsWith("kn") ? "ಕುಂಡಲಿ" : "Kundli", show: hasPanchanga },
          { page: "calendar" as AppPage, icon: "📅", label: language.startsWith("kn") ? "ಕ್ಯಾಲೆಂಡರ್" : "Calendar", show: true },
          { page: "aiaastrologer" as AppPage, icon: "🔮", label: language.startsWith("kn") ? "ಪ್ರಶ್ನೆ" : "Q&A", show: true }
        ]
          .filter((item) => item.show)
          .map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => setPage(item.page)}
                className={`flex flex-col items-center justify-center rounded-xl px-3 py-1 text-[10px] font-bold transition ${
                  active ? "text-amber-300 bg-amber-500/15" : "text-slate-300 hover:text-amber-200"
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                <span className="mt-0.5">{item.label}</span>
              </button>
            );
          })}
        <button
          type="button"
          onClick={() => setIsQuickJumpOpen(true)}
          className="flex flex-col items-center justify-center rounded-xl px-3 py-1 text-[10px] font-bold text-amber-200 bg-amber-500/15 border border-amber-400/35"
        >
          <span className="text-base leading-none">🔎</span>
          <span className="mt-0.5">{language.startsWith("kn") ? "ಎಲ್ಲಾ" : "Go"}</span>
        </button>
      </nav>

      {/* Global Quick-Jump Spotlight Palette (⌘K / Ctrl+K) */}
      <QuickJumpPalette
        isOpen={isQuickJumpOpen}
        onClose={() => setIsQuickJumpOpen(false)}
        language={language}
        isMasterOrSuperAdmin={isMasterOrSuperAdmin}
        hasPanchanga={hasPanchanga}
        hasSankhya={hasSankhya}
        hasDiksuchi={hasDiksuchi}
        hasPurvaJanma={hasPurvaJanma}
        hasPublicKundli={hasPublicKundli}
      />

      {/* Wallet & Admin Modals */}
      <PriestWalletModal />
      <AdminCoinApprovalModal />

      {/* Super Admin AI Assistant Pet (Kamadhenu) - Accessible strictly to Super Admin */}
      {isMasterOrSuperAdmin && <SuperAdminAiPet />}

      {/* Smart, Categorized Navigation Drawer with Headings, Subtopics & Search */}
      {isMasterOrSuperAdmin && (
        <CategorizedNavDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          role={role}
          isMasterOrSuperAdmin={isMasterOrSuperAdmin}
          language={language}
          currentUser={currentUser}
          priestName={wallet?.priestName}
          hasPanchanga={hasPanchanga}
          hasSankhya={hasSankhya}
          hasDiksuchi={hasDiksuchi}
          hasPurvaJanma={hasPurvaJanma}
          hasPublicKundli={hasPublicKundli}
          session={session}
        />
      )}
    </div>
  );
}

