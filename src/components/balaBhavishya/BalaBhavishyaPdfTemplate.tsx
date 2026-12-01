import React, { forwardRef } from "react";
import type { BalaBhavishyaPayload } from "../../features/balaBhavishya/balaBhavishyaEngine";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../services/sampoornaMaster25Locale7L";

export interface BalaBhavishyaPdfTemplateProps {
  data: BalaBhavishyaPayload;
  portalQrDataUrl?: string;
  calendarQrDataUrl?: string;
  id?: string;
}

export const BalaBhavishyaPdfTemplate = forwardRef<HTMLDivElement, BalaBhavishyaPdfTemplateProps>(
  ({ data, portalQrDataUrl, calendarQrDataUrl, id = "bala-bhavishya-pdf-container" }, ref) => {
    const {
      childName,
      birthDate,
      birthTime,
      placeLabel,
      lang,
      panditName,
      panditPhone,
      ageMetrics,
      ageSpec,
      ui,
      charUi,
      astroProfile,
      chapters,
      fiveYearMilestones,
      featuredMantras,
      questDays,
      portalUrl,
      googleCalRichUrl
    } = data;

    const sampleDayZero = questDays[0];

    const fontFam = getIndicFontFamily7L(lang);
    const pillarRows = [
      { label: ui.emotionalCalmLabel, score: astroProfile.pillarScores.emotionalCalm, color: "#0284C7" },
      { label: ui.focusMemoryLabel, score: astroProfile.pillarScores.focusMemory, color: "#D97706" },
      { label: ui.wisdomValuesLabel, score: astroProfile.pillarScores.wisdomValues, color: "#7C3AED" },
      { label: ui.vitalityActionLabel, score: astroProfile.pillarScores.vitalityAction, color: "#059669" }
    ];

    const sampleMilestones = [
      questDays[0],
      questDays[6],
      questDays[20],
      questDays[49],
      questDays[99]
    ].filter(Boolean);

    return (
      <div
        ref={ref}
        id={id}
        data-child={childName}
        data-dob={birthDate}
        data-lang={lang}
        style={{
          width: "900px",
          backgroundColor: "#FFF7ED",
          color: "#451A03",
          fontFamily: fontFam,
          letterSpacing: "normal",
          boxSizing: "border-box"
        }}
        className="bg-orange-50 text-amber-950 font-serif p-6"
      >
        {/* SECTION 1: Royal Header + Birth Summary + 4-Pillar Mind Chart */}
        <div
          className="pdf-section mb-6"
          data-section="bala-cover-summary"
          style={{ letterSpacing: "normal" }}
        >
          <div className="rounded-3xl bg-gradient-to-r from-amber-950 via-red-950 to-amber-950 text-amber-50 p-6 border-2 border-amber-400">
            <div className="flex items-center justify-between gap-4 border-b border-amber-400/40 pb-4">
              <div>
                <p className="text-xs font-bold text-amber-300" style={{ letterSpacing: "normal" }}>
                  ॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥
                </p>
                <h1 className="text-2xl font-black text-white mt-1 leading-snug" style={{ letterSpacing: "normal" }}>
                  {ui.reportTitle}
                </h1>
                <p className="text-xs text-amber-200 mt-1 leading-relaxed" style={{ letterSpacing: "normal" }}>
                  {ui.reportSubtitle}
                </p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-amber-400 text-amber-950 text-center shrink-0 border-2 border-amber-200">
                <p className="text-xs font-bold">{ui.ageStageBadge}</p>
                <p className="text-base font-black leading-tight">{ageMetrics.displayLabel}</p>
              </div>
            </div>

            {/* Child Identity Bar (Strict Flex/Grid, Zero Table) */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-black/30 p-3 border border-amber-400/30">
                <p className="text-amber-300 font-bold">{childName}</p>
                <p className="text-amber-100 mt-0.5">{ageSpec.ageRangeLabel[lang]}</p>
              </div>
              <div className="rounded-xl bg-black/30 p-3 border border-amber-400/30">
                <p className="text-amber-300 font-bold">
                  {birthDate} · {birthTime}
                </p>
                <p className="text-amber-100 mt-0.5">{placeLabel}</p>
              </div>
              <div className="rounded-xl bg-black/30 p-3 border border-amber-400/30">
                <p className="text-amber-300 font-bold">
                  {ui.yogiLabel}: {astroProfile.yogiPlanet}
                </p>
                <p className="text-amber-100 mt-0.5">
                  {ui.avayogiLabel}: {astroProfile.avayogiPlanet}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Astrological Metrics Grid + SVG Brain Profile Chart */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border-2 border-amber-300 p-4 space-y-2.5">
              <h2 className="text-sm font-black text-amber-950 border-b border-amber-200 pb-2">
                {ui.birthSummaryTitle}
              </h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-200">
                  <p className="text-amber-700 font-bold">{ui.lagnaLabel}</p>
                  <p className="font-black text-amber-950 mt-0.5">{astroProfile.lagnaName}</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-200">
                  <p className="text-amber-700 font-bold">{ui.moonSignLabel}</p>
                  <p className="font-black text-amber-950 mt-0.5">{astroProfile.moonSignName}</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-200">
                  <p className="text-amber-700 font-bold">{ui.nakshatraLabel}</p>
                  <p className="font-black text-amber-950 mt-0.5">
                    {astroProfile.moonNakshatraName} ({toNativeDigits7L(astroProfile.moonPada, lang)})
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-200">
                  <p className="text-amber-700 font-bold">{ui.dashaLabel}</p>
                  <p className="font-black text-amber-950 mt-0.5">
                    {astroProfile.currentMahadasha} – {astroProfile.currentBhukti}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-orange-50 border border-orange-300 p-2.5 text-xs font-bold text-orange-950">
                ✨ {astroProfile.dominantElementLabel}
              </div>
            </div>

            {/* Vector SVG Temperament Meter */}
            <div className="rounded-2xl bg-white border-2 border-amber-300 p-4">
              <h2 className="text-sm font-black text-amber-950 border-b border-amber-200 pb-2 mb-3">
                {ui.brainProfileTitle}
              </h2>
              <div className="space-y-3">
                {pillarRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-950">
                      <span>{row.label}</span>
                      <span>{toNativeDigits7L(row.score, lang)}%</span>
                    </div>
                    <svg width="100%" height="12" viewBox="0 0 380 12" preserveAspectRatio="none">
                      <rect x="0" y="0" width="380" height="12" rx="6" fill="#FEF3C7" />
                      <rect x="0" y="0" width={Math.max(24, Math.round((row.score / 100) * 380))} height="12" rx="6" fill={row.color} />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Chapters 1, 2, 3 (Psychology, Parenting & Screen Antidote) */}
        <div
          className="pdf-section mb-6 space-y-4"
          data-section="bala-chapters-1-to-3"
          style={{ letterSpacing: "normal" }}
        >
          {chapters.slice(0, 3).map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl bg-white border-2 border-amber-300 p-5"
            >
              <div className="flex items-center justify-between gap-3 border-b border-amber-200 pb-2.5 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-amber-900 text-amber-100 text-xs font-black">
                    {ch.numberLabel}
                  </span>
                  <h3 className="text-base font-black text-amber-950" style={{ letterSpacing: "normal" }}>
                    {ch.title}
                  </h3>
                </div>
                <span className="text-xs font-bold text-amber-700">{ch.subtitle}</span>
              </div>

              <div className="rounded-xl bg-amber-50 border-l-4 border-amber-600 p-3 text-xs font-bold text-amber-950 mb-3 leading-relaxed">
                {ch.summaryHighlight}
              </div>

              <div className="space-y-2 text-xs text-amber-950 leading-relaxed">
                {ch.paragraphs.map((p, idx) => (
                  <p key={idx} style={{ letterSpacing: "normal" }}>
                    • {p}
                  </p>
                ))}
              </div>

              {ch.actionPoints.length > 0 && (
                <div className="mt-3 pt-3 border-t border-amber-200 grid grid-cols-2 gap-2">
                  {ch.actionPoints.map((pt, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-orange-50 border border-orange-200 p-2.5 text-xs font-semibold text-amber-900"
                    >
                      ✓ {pt}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* SECTION 3: Chapters 4, 5, 6 (Vidya Formula, Balarishta Shield + Mantras, 5-Year Horizon) */}
        <div
          className="pdf-section mb-6 space-y-4"
          data-section="bala-chapters-4-to-6"
          style={{ letterSpacing: "normal" }}
        >
          {/* Ch 4 & Ch 5 Side-by-Side or Stacked */}
          {chapters.slice(3, 5).map((ch) => (
            <div key={ch.id} className="rounded-2xl bg-white border-2 border-amber-300 p-5">
              <div className="flex items-center justify-between gap-3 border-b border-amber-200 pb-2.5 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-red-900 text-amber-100 text-xs font-black">
                    {ch.numberLabel}
                  </span>
                  <h3 className="text-base font-black text-amber-950" style={{ letterSpacing: "normal" }}>
                    {ch.title}
                  </h3>
                </div>
                <span className="text-xs font-bold text-amber-700">{ch.subtitle}</span>
              </div>

              <div className="space-y-2 text-xs text-amber-950 leading-relaxed">
                {ch.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-3 pt-3 border-t border-amber-200 grid grid-cols-2 gap-2">
                {ch.actionPoints.map((pt, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs font-bold text-amber-950"
                  >
                    🪔 {pt}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Age-Tuned Sanskrit Shlokas & Meaning Showcase */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-900 to-red-950 text-amber-50 p-5 border-2 border-amber-400">
            <h3 className="text-base font-black text-amber-300 mb-3" style={{ letterSpacing: "normal" }}>
              🕉️ {ui.samskaraLabel}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {featuredMantras.slice(0, 4).map((m) => (
                <div key={m.id} className="rounded-xl bg-black/30 border border-amber-400/40 p-3 text-xs">
                  <p className="font-black text-amber-300">{m.title[lang]}</p>
                  <p className="font-bold text-white mt-1 leading-relaxed">{m.script[lang]}</p>
                  <p className="text-amber-200/90 mt-1 text-[11px] leading-snug">{m.meaning[lang]}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Year Child Growth Horizon Grid (Zero Table) */}
          <div className="rounded-2xl bg-white border-2 border-amber-300 p-5">
            <h3 className="text-base font-black text-amber-950 mb-3" style={{ letterSpacing: "normal" }}>
              🌟 {ui.dashaRoadmapTitle}
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              {fiveYearMilestones.map((yr) => (
                <div
                  key={yr.yearNumber}
                  className="rounded-xl bg-orange-50/70 border border-amber-300 p-3 flex items-start justify-between gap-4 text-xs"
                >
                  <div className="w-40 shrink-0">
                    <p className="font-black text-amber-950 text-sm">
                      {toNativeDigits7L(yr.calendarYear, lang)} · {yr.ageLabel}
                    </p>
                    <p className="text-amber-700 font-bold mt-0.5">{yr.activeDashaLabel}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-red-900">{yr.focusTheme}</p>
                    <p className="text-amber-900 mt-1 leading-relaxed">{yr.parentAction}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 4: Chapter 7 — 100-Day Gamified Quest + Dual QR Codes + Direct Clickable External Link */}
        <div
          className="pdf-section mb-2 space-y-4"
          data-section="bala-100day-qr-portal"
          style={{ letterSpacing: "normal" }}
        >
          <div className="rounded-2xl bg-white border-2 border-amber-400 p-5">
            <div className="border-b border-amber-200 pb-3 mb-3">
              <h3 className="text-lg font-black text-amber-950" style={{ letterSpacing: "normal" }}>
                🎮 {ui.quest100Title}
              </h3>
              <p className="text-xs text-amber-800 mt-1">{ui.quest100Sub}</p>
            </div>

            {/* Smooth Speech & Helping Nature Preview Card inside PDF */}
            {sampleDayZero && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 mb-4 text-xs space-y-2">
                <p className="font-black text-amber-950">
                  🪐 {charUi.rewindTitle} · {sampleDayZero.planetVirtueTag}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5">
                    <p className="text-[10px] font-black text-rose-800">{charUi.roughSpeechTag}</p>
                    <p className="text-rose-950 font-semibold mt-0.5">{sampleDayZero.roughSpeechExample}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                    <p className="text-[10px] font-black text-emerald-800">{charUi.smoothSpeechTag}</p>
                    <p className="text-emerald-950 font-bold mt-0.5">{sampleDayZero.smoothSpeechExample}</p>
                  </div>
                </div>
                <p className="text-amber-900 font-bold">
                  🤝 {charUi.coopPactTitle}: {sampleDayZero.coopFamilyMove}
                </p>
              </div>
            )}

            {/* Key Milestone Progression Pills */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              {sampleMilestones.map((ms) => (
                <div
                  key={ms.dayNumber}
                  className="rounded-xl bg-amber-50 border border-amber-300 p-2.5 text-center text-xs"
                >
                  <p className="font-black text-red-900">
                    {ui.dayLabel} {toNativeDigits7L(ms.dayNumber, lang)}
                  </p>
                  <p className="text-[11px] font-bold text-amber-950 mt-1 leading-snug">
                    {ms.badgeReward || ms.mantraTitle}
                  </p>
                </div>
              ))}
            </div>

            {/* 2 Scannable QR Cards Side-by-Side (Strict Grid, Zero Table) */}
            <div className="grid grid-cols-2 gap-4">
              {/* QR 1: Direct Interactive 100-Day TTS & Game Portal */}
              <div className="rounded-2xl bg-gradient-to-b from-amber-50 to-orange-100 border-2 border-amber-500 p-4 flex flex-col items-center text-center">
                <p className="text-sm font-black text-amber-950">📱 {ui.qrPortalTitle}</p>
                <p className="text-xs text-amber-800 mt-1 mb-3 leading-snug">{ui.qrPortalDesc}</p>
                {portalQrDataUrl ? (
                  <img
                    src={portalQrDataUrl}
                    alt="100-Day Interactive Portal QR"
                    width={170}
                    height={170}
                    className="rounded-xl border-2 border-amber-700 bg-white p-1.5"
                  />
                ) : null}
                <a
                  href={portalUrl}
                  className="mt-3 px-3 py-1.5 rounded-xl bg-amber-900 text-amber-50 text-[11px] font-black break-all"
                >
                  {ui.openPortalBtn}
                </a>
                <a
                  href={portalUrl}
                  className="text-[9px] text-amber-900/90 mt-1.5 break-all underline"
                >
                  {portalUrl}
                </a>
                <p className="text-[9px] font-bold text-amber-800 mt-1">
                  {charUi.lockedPortalBadge}
                </p>
              </div>

              {/* QR 2: Google Calendar 100-Day Daily Sync */}
              <div className="rounded-2xl bg-gradient-to-b from-emerald-50 to-teal-50 border-2 border-emerald-500 p-4 flex flex-col items-center text-center">
                <p className="text-sm font-black text-emerald-950">📅 {ui.qrCalendarTitle}</p>
                <p className="text-xs text-emerald-800 mt-1 mb-3 leading-snug">{ui.qrCalendarDesc}</p>
                {calendarQrDataUrl ? (
                  <img
                    src={calendarQrDataUrl}
                    alt="Google Calendar 100-Day Reminder QR"
                    width={170}
                    height={170}
                    className="rounded-xl border-2 border-emerald-700 bg-white p-1.5"
                  />
                ) : null}
                <a
                  href={googleCalRichUrl}
                  className="mt-3 px-3 py-1.5 rounded-xl bg-emerald-800 text-white text-[11px] font-black"
                >
                  {ui.addGoogleCalBtn}
                </a>
                <p className="text-[10px] text-emerald-900 mt-1.5 font-bold">
                  07:30 AM · Daily × 100 Days
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-amber-200 flex items-center justify-between text-xs font-bold text-amber-900">
              <span>🙏 {ui.blessingFooter}</span>
              <span>
                {panditName || "Shreeram Pandit"} · +91 {panditPhone || "9972339362"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

BalaBhavishyaPdfTemplate.displayName = "BalaBhavishyaPdfTemplate";
