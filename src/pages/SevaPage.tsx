import { useEffect, useMemo, useState } from "react";
import Card from "../components/ui/Card";
import PrasadaKit from "../components/seva/PrasadaKit";
import RoyalBookletTab from "../components/seva/RoyalBookletTab";
import PriestQrGeneratorTab from "../components/seva/PriestQrGeneratorTab";
import SevaCalendar from "../components/seva/SevaCalendar";
import SevaCalendarSyncModal from "../components/seva/SevaCalendarSyncModal";
import SevaDayDetail from "../components/seva/SevaDayDetail";
import SevaRecommendations from "../components/seva/SevaRecommendations";
import { T, pick } from "../features/seva/sevaLocale";
import {
  formatLongDate,
  nakshatraName,
  rashiName,
  todayYmd
} from "../features/seva/sevaPresentation";
import { useSevaData } from "../features/seva/useSevaData";
import { useAppStore } from "../stores/appStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";

type SevaTab = "seva" | "calendar" | "prasada" | "royal" | "priestQr";

const IdentityChip = ({ label, value }: { label: string; value: string }): JSX.Element => (
  <div className="rounded-lg border border-amber-300/60 bg-white/70 px-3 py-1.5">
    <div className="text-[9px] font-bold uppercase tracking-widest text-amber-700/70">{label}</div>
    <div className="text-sm font-semibold text-amber-950">{value}</div>
  </div>
);

export default function SevaPage(): JSX.Element {
  const lang = useAppStore((s) => s.language);
  const setPage = useAppStore((s) => s.setPage);
  const session = useKundliViewerStore((s) => s.session);
  const { data, loading } = useSevaData();

  const [tab, setTab] = useState<SevaTab>("seva");
  const [selectedYmd, setSelectedYmd] = useState("");
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // Land on today once the six months are ready.
  useEffect(() => {
    if (!data) return;
    const today = todayYmd();
    const exists = data.rhythm.days.some((d) => d.ymd === today);
    setSelectedYmd(exists ? today : data.rhythm.days[0]!.ymd);
  }, [data]);

  const selectedDay = useMemo(
    () => data?.rhythm.days.find((d) => d.ymd === selectedYmd) ?? data?.rhythm.days[0],
    [data, selectedYmd]
  );

  /* ---------- No chart yet ---------- */
  if (!session) {
    return (
      <Card className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl text-amber-700">
          ❖
        </div>
        <h2 className="mt-4 font-serif text-xl font-semibold text-amber-950">
          {pick(T.pageTitle!, lang)}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-amber-900/75">
          {pick(T.needChart!, lang)}
        </p>
        <button
          type="button"
          onClick={() => setPage("kundli")}
          className="mt-5 rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-amber-50 shadow-sm transition hover:bg-amber-800"
        >
          {pick(T.goToChart!, lang)}
        </button>
      </Card>
    );
  }

  /* ---------- Computing ---------- */
  if (loading || !data || !selectedDay) {
    return (
      <Card className="py-14 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-amber-200 border-t-amber-700" />
        <p className="mt-4 text-sm text-amber-900/75">{pick(T.calculating!, lang)}</p>
      </Card>
    );
  }

  const { rhythm, recommendations } = data;

  const identity = {
    personName: data.personName,
    gotra: data.gotra,
    rashiIndex: rhythm.janmaRashiIndex,
    nakshatraIndex: rhythm.janmaNakshatraIndex,
    placeLabel: data.placeLabel,
    dob: session?.birthDateYmd,
    tob: session?.birthTimeHm
  };

  const tabs: { id: SevaTab; label: string }[] = [
    { id: "seva", label: pick(T.tabSeva!, lang) },
    { id: "calendar", label: pick(T.tabCalendar!, lang) },
    {
      id: "priestQr",
      label: pick({
        kn: "📲 QR ಕೋಡ್ & ಸಿಂಕ್ (1M/3M/6M/1Y)",
        hi: "📲 QR कोड & सिंक (1M/3M/6M/1Y)",
        te: "📲 QR కోడ్ & సింక్ (1M/3M/6M/1Y)",
        ta: "📲 QR குறியீடு & சிங் (1M/3M/6M/1Y)",
        en: "📲 QR Code & Sync (1M/3M/6M/1Y)"
      }, lang)
    },
    { id: "prasada", label: pick(T.tabPrasada!, lang) },
    {
      id: "royal",
      label: pick({
        kn: "👑 ೮ ಪುಟಗಳ ರಾಯಲ್ ಗ್ರಂಥ (₹1,200)",
        hi: "👑 8-पृष्ठ रॉयल ग्रंथ (₹1,200)",
        te: "👑 8-పేజీల రాయల్ గ్రంథం (₹1,200)",
        ta: "👑 8-பக்க ராயல் நூல் (₹1,200)",
        en: "👑 8-Page Royal Booklet (₹1,200)"
      }, lang)
    }
  ];

  const monthOfSelected = rhythm.months.find(
    (m) => m.monthIndex === selectedDay.monthIndex && m.year === selectedDay.year
  );

  return (
    <div className="space-y-4">
      {/* Hero */}
      <Card className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #B45309 0%, transparent 70%)" }}
          aria-hidden
        />
        <div className="relative">
          <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-700/80">
            {pick(T.preparedBy!, lang)}
          </div>
          <h1 className="mt-1.5 font-serif text-2xl font-bold text-amber-950 sm:text-3xl">
            {pick(T.pageTitle!, lang)}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-amber-900/70">
            {pick(T.pageSubtitle!, lang)}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <IdentityChip label={pick(T.labelName!, lang)} value={identity.personName} />
              <IdentityChip
                label={pick(T.labelRashi!, lang)}
                value={rashiName(identity.rashiIndex, lang)}
              />
              <IdentityChip
                label={pick(T.labelNakshatra!, lang)}
                value={nakshatraName(identity.nakshatraIndex, lang)}
              />
              {identity.gotra && (
                <IdentityChip label={pick(T.labelGotra!, lang)} value={identity.gotra} />
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsSyncModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-700 to-amber-800 px-4 py-2 text-xs font-bold text-amber-50 shadow-md transition hover:from-amber-800 hover:to-amber-900"
            >
              <span>📲</span> {pick(T.syncCalendarTitle!, lang)}
            </button>
          </div>
        </div>
      </Card>

      {/* Sub-tabs */}
      <div className="flex gap-1.5 rounded-xl border border-amber-200 bg-white/60 p-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg px-2 py-2 text-[12px] font-semibold leading-tight transition sm:text-sm ${
              tab === t.id
                ? "bg-amber-700 text-amber-50 shadow-sm"
                : "text-amber-900 hover:bg-amber-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "seva" && (
        <Card>
          <SevaRecommendations recommendations={recommendations} lang={lang} />
        </Card>
      )}

      {tab === "calendar" && (
        <>
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-xl font-semibold text-amber-950">
                  {pick(T.tabCalendar!, lang)}
                </h3>
                <p className="mt-1 text-xs text-amber-900/60">{pick(T.tapDay!, lang)}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsSyncModalOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 shadow-sm transition hover:bg-amber-100"
              >
                <span>📲</span> {pick(T.syncCalendarTitle!, lang)}
              </button>
            </div>
            <SevaCalendar
              rhythm={rhythm}
              lang={lang}
              selectedYmd={selectedYmd}
              onSelect={setSelectedYmd}
            />
          </Card>

          <SevaDayDetail day={selectedDay} lang={lang} />

          {monthOfSelected && (
            <Card>
              <h3 className="mb-3 font-serif text-lg font-semibold text-amber-950">
                {pick(T.monthSummary!, lang)}
              </h3>

              <div className="space-y-4">
                <div>
                  <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800/80">
                    {pick(T.bestDays!, lang)}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {monthOfSelected.bestDays.map((d) => (
                      <button
                        key={d.ymd}
                        type="button"
                        onClick={() => setSelectedYmd(d.ymd)}
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900 transition hover:bg-emerald-100"
                      >
                        {formatLongDate(d, lang)}
                      </button>
                    ))}
                  </div>
                </div>

                {monthOfSelected.moneyDays.length > 0 && (
                  <div>
                    <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-800/80">
                      {pick(T.moneyDays!, lang)}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {monthOfSelected.moneyDays.slice(0, 8).map((d) => (
                        <button
                          key={d.ymd}
                          type="button"
                          onClick={() => setSelectedYmd(d.ymd)}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
                        >
                          {formatLongDate(d, lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                    {pick(T.carefulDays!, lang)}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {monthOfSelected.carefulDays.map((d) => (
                      <button
                        key={d.ymd}
                        type="button"
                        onClick={() => setSelectedYmd(d.ymd)}
                        className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        {formatLongDate(d, lang)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </>
      )}

      {tab === "prasada" && (
        <Card>
          <PrasadaKit
            rhythm={rhythm}
            recommendations={recommendations}
            identity={identity}
            lang={lang}
          />
        </Card>
      )}

      {tab === "royal" && (
        <Card>
          <RoyalBookletTab
            rhythm={rhythm}
            identity={identity}
            lang={lang}
          />
        </Card>
      )}

      {tab === "priestQr" && (
        <Card>
          <PriestQrGeneratorTab identity={identity} lang={lang} />
        </Card>
      )}

      {/* High-Trust 20-Min Live Consultation & Direct Priest Conversion Card */}
      <Card>
        {(() => {
          const consultQs = new URLSearchParams({
            mode: "consult",
            name: identity.personName || "Devotee",
            dob: identity.dob || "",
            tob: identity.tob || "",
            place: identity.placeLabel || "Gokarna",
            lat: String(session?.input?.latitude ?? 14.5385),
            lng: String(session?.input?.longitude ?? 74.3188),
            gender: session?.input?.gender || "Male",
            lang: String(lang || "kn")
          }).toString();
          const bookQs = new URLSearchParams({
            book: "1",
            name: identity.personName || "Devotee",
            dob: identity.dob || "",
            tob: identity.tob || "",
            place: identity.placeLabel || "Gokarna",
            lat: String(session?.input?.latitude ?? 14.5385),
            lng: String(session?.input?.longitude ?? 74.3188),
            gender: session?.input?.gender || "Male",
            lang: String(lang || "kn")
          }).toString();
          return (
            <div className="rounded-2xl bg-gradient-to-br from-amber-950 via-slate-900 to-amber-950 p-4 sm:p-5 text-amber-50 border border-amber-400/70 shadow-lg space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-amber-500/20 border border-amber-400/50 px-2.5 py-0.5 text-[10px] font-black text-amber-300">
                    {pick(
                      {
                        kn: "೨೦-ನಿಮಿಷ ನೇರ ಸಮಾಲೋಚನೆ · ೬ ಗಂಟೆ ವರದಿ",
                        en: "20-MIN LIVE CONSULTATION · VOICE Q&A + 6 HR PDF",
                        hi: "२०-मिनट सीधा परामर्श · ६ घंटे रिपोर्ट",
                        te: "20-నిమిషాల ప్రత్యక్ష సంప్రదింపు · 6 గంటల నివేదిక",
                        ta: "20-நிமிட நேரடி ஆலோசனை · 6 மணி நேர அறிக்கை"
                      },
                      lang
                    )}
                  </span>
                  <h3 className="mt-1.5 text-sm sm:text-base font-black text-amber-100">
                    {pick(
                      {
                        kn: "ಸೇವಾ ಸಂಕಲ್ಪದ ಜೊತೆಗೆ ೨೦-ನಿಮಿಷ ನೇರ ಜ್ಯೋತಿಷ್ಯ ಸಮಾಲೋಚನೆ ಪಡೆಯಿರಿ (₹೨೫೦ / ₹೪೯೯)",
                        en: "Add a 20-Min Live AI Consultation with Your Seva Sankalpa (₹250 · VIP ₹499)",
                        hi: "सेवा संकल्प के साथ २०-मिनट सीधा ज्योतिष परामर्श प्राप्त करें (₹२५० / ₹४९९)",
                        te: "సేవా సంకల్పంతో పాటు 20-నిమిషాల ప్రత్యక్ష జ్యೋతిష్య సంప్రదింపు పొందండి (₹250 / ₹499)",
                        ta: "சேவா சங்கல்பத்துடன் 20-நிமிட நேரடி ஜோதிட ஆலோசனை பெறுங்கள் (₹250 / ₹499)"
                      },
                      lang
                    )}
                  </h3>
                  <p className="mt-1 text-xs text-amber-100/80">
                    {pick(
                      {
                        kn: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ ಮಾರ್ಗದರ್ಶನ (9972339362) · ನಿಮ್ಮ ಜನ್ಮ ವಿವರಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿಯಾಗುತ್ತವೆ.",
                        en: "Guided by Shreeram Pandit (9972339362) · Birth chart & Gokarna Seva context pre-filled.",
                        hi: "श्रीराम पंडित मार्गदर्शन (9972339362) · जन्म विवरण स्वतः भरे रहेंगे।",
                        te: "శ్రీరామ్ పండిట్ మార్గదర్శనం (9972339362) · మీ జన్మ వివరాలు స్వయంచాలకంగా చేర్చబడతాయి.",
                        ta: "ஸ்ரீராம் பண்டிட் வழிகாட்டுதல் (9972339362) · பிறப்பு விவரங்கள் தானாக நிரப்பப்படும்."
                      },
                      lang
                    )}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <a
                    href={`/antaranga?${consultQs}`}
                    className="rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-4 py-2.5 text-center text-xs font-black text-slate-950 shadow hover:from-amber-400 hover:to-yellow-300"
                  >
                    {pick(
                      {
                        kn: "🎙️ ೨೦-ನಿಮಿಷ ಸಮಾಲೋಚನೆ (₹೨೫೦) ➔",
                        en: "🎙️ Book 20-Min Live (₹250) ➔",
                        hi: "🎙️ २०-मिनट परामर्श (₹२५०) ➔",
                        te: "🎙️ 20-నిమిషాల సంప్రదింపు (₹250) ➔",
                        ta: "🎙️ 20-நிமிட ஆலோசனை (₹250) ➔"
                      },
                      lang
                    )}
                  </a>
                  <a
                    href={`/consultation?${bookQs}`}
                    className="rounded-xl border border-amber-400/50 bg-slate-900 px-3.5 py-2.5 text-center text-xs font-bold text-amber-200 hover:bg-slate-800"
                  >
                    {pick(
                      {
                        kn: "⚡ ನೇರ ಬುಕಿಂಗ್",
                        en: "⚡ Direct Booking",
                        hi: "⚡ त्वरित बुकिंग",
                        te: "⚡ తక్షణ బుకింగ్",
                        ta: "⚡ உடனடி முன்பதிவு"
                      },
                      lang
                    )}
                  </a>
                  <a
                    href="tel:+919972339362"
                    className="rounded-xl border border-emerald-400/50 bg-emerald-950/70 px-3.5 py-2.5 text-center text-xs font-bold text-emerald-200 hover:bg-emerald-900"
                  >
                    {pick(
                      {
                        kn: "📞 ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362)",
                        en: "📞 Shreeram Pandit (9972339362)",
                        hi: "📞 श्रीराम पंडित (9972339362)",
                        te: "📞 శ్రీరామ్ పండిట్ (9972339362)",
                        ta: "📞 ஸ்ரீராம் பண்டிட் (9972339362)"
                      },
                      lang
                    )}
                  </a>
                </div>
              </div>
            </div>
          );
        })()}
      </Card>

      {/* 6-Month Calendar & QR Code Sync Modal */}
      <SevaCalendarSyncModal
        days={rhythm.days}
        personName={identity.personName}
        dob={identity.dob}
        tob={identity.tob}
        nakshatraIndex={identity.nakshatraIndex}
        rashiIndex={identity.rashiIndex}
        lang={lang}
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
      />
    </div>
  );
}
