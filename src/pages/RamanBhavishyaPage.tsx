import { useTranslation } from "react-i18next";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { useAppStore } from "../stores/appStore";
import RamanBhavishyaTab from "../components/RamanBhavishya/RamanBhavishyaTab";
import { APP_VERSION } from "../config/appVersion";

export default function RamanBhavishyaPage(): JSX.Element {
  const { t, i18n } = useTranslation();
  const session = useKundliViewerStore((state) => state.session);
  const isKn = Boolean(i18n.language?.startsWith("kn"));

  if (!session) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] border border-amber-300/60 bg-[#fffdf8] p-10 text-center shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)] space-y-4">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-950 to-indigo-950 text-2xl text-amber-300 shadow-lg">
          ✨
        </span>
        <p className="text-sm sm:text-base font-semibold text-indigo-950">
          {t("common.noKundliGenerated", "Please generate a Kundli first to view Divya Bhavishya.")}
        </p>
        <button
          type="button"
          onClick={() => useAppStore.getState().setPage("kundli")}
          className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/80 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 px-6 py-3 text-sm font-black text-amber-200 shadow-lg hover:-translate-y-0.5 transition cursor-pointer"
        >
          <span>◈</span>
          <span>{t("kundli.generateKundli", "ಜಾತಕ ರಚಿಸಿ / Generate Kundli")}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="jk-calm-panel animate-fade-in flex flex-col gap-5 pb-8">
      {/* Compact Luxury Obsidian-Gold Header */}
      <div className="relative overflow-hidden rounded-[2rem] border border-amber-300/45 bg-gradient-to-br from-[#0b0a1f] via-[#171338] to-[#261b48] px-6 py-6 sm:px-8 sm:py-7 text-amber-50 shadow-[0_20px_56px_-20px_rgba(15,23,42,0.5)]">
        <svg
          aria-hidden="true"
          viewBox="0 0 260 260"
          className="jk-astrolabe-drift pointer-events-none absolute -right-12 -top-16 h-60 w-60 opacity-20"
        >
          <circle cx="130" cy="130" r="115" fill="none" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 6" />
          <circle cx="130" cy="130" r="82" fill="none" stroke="#fcd34d" strokeWidth="1" />
        </svg>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
                ✦ {isKn ? "ಬಗ್ಗೋಣ ದಿವ್ಯ ಭವಿಷ್ಯ" : "Divya Bhavishya Hub"}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] text-amber-100/85">
                v{APP_VERSION}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-amber-50">
              {t("ramanbhavishya.title", "Baggona Bhavishya")}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/80 max-w-2xl">
              {session.input?.name ? `${session.input.name} • ` : ""}
              {isKn
                ? "ತಕ್ಷಣ ತೆರೆಯುವ ಆಯ್ಕೆಗಳು — ನೀವು ಬಟನ್ ಒತ್ತಿದಾಗ ಮಾತ್ರ ಗಣನೆ ಹಾಗೂ API ಕರೆ ನಡೆಯುತ್ತದೆ."
                : "Instant-load reports hub — calculations and AI calls only run when you tap an action."}
            </p>
          </div>
          <span className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-200">
            <span>⚡</span>
            <span>{isKn ? "ತಕ್ಷಣ ಸಿದ್ಧ" : "Instant Ready"}</span>
          </span>
        </div>
      </div>

      <RamanBhavishyaTab session={session} />
    </div>
  );
}
