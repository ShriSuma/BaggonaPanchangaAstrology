import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import type { KundliViewerSession } from "../../stores/kundliViewerStore";
import { useAppStore } from "../../stores/appStore";
import BhavishyaView from "./BhavishyaView";
import AskAstrologer from "./AskAstrologer";

type Props = {
  session: KundliViewerSession;
};

export default function RamanBhavishyaTab({ session }: Props): JSX.Element {
  const { t } = useTranslation();
  const pageParams = useAppStore((state) => state.pageParams);
  const [activeTab, setActiveTab] = useState<"lifestage" | "ask">(() => {
    if (pageParams?.tab === "ask" || pageParams?.tab === "lifestage") {
      return pageParams.tab;
    }
    return "lifestage";
  });

  useEffect(() => {
    if (pageParams?.tab === "ask" || pageParams?.tab === "lifestage") {
      setActiveTab(pageParams.tab);
    }
  }, [pageParams]);

  return (
    <div className="flex flex-col gap-6">
      {/* Sub-Navigation */}
      <div className="flex w-full rounded-2xl border border-amber-200/80 bg-[#fffdf8] p-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab("lifestage")}
          className={`flex-1 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === "lifestage"
              ? "bg-gradient-to-r from-slate-950 to-indigo-950 text-amber-200 shadow-md"
              : "text-slate-600 hover:bg-amber-50 hover:text-indigo-950"
          }`}
        >
          {t("ramanbhavishya.lifeStageTab", "Life Stage Predictions")}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("ask")}
          className={`flex-1 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === "ask"
              ? "bg-gradient-to-r from-slate-950 to-indigo-950 text-amber-200 shadow-md"
              : "text-slate-600 hover:bg-amber-50 hover:text-indigo-950"
          }`}
        >
          {t("ramanbhavishya.askTab", "Ask the Astrologer")}
        </button>
      </div>

      {/* Content Area */}
      <div className="min-h-[400px]">
        {activeTab === "lifestage" && <BhavishyaView />}
        {activeTab === "ask" && <AskAstrologer session={session} />}
      </div>
    </div>
  );
}
