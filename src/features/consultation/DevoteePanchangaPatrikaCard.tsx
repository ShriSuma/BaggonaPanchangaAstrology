/**
 * Baggona Panchanga - Sacred Devotee Birth Chart & Panchanga Patrika Card
 *
 * Displays the Sacred Limbs of Panchanga + Janma Kundli Coordinates:
 * - Name, DOB, TOB, Birth Place
 * - Vaara (Vedic Weekday at Sunrise), Janma Hora, Tithi, Nakshatra & Pada,
 *   Rashi, Lagna, Nitya Yoga, Karana, Running Vimshottari Dasha-Bhukti
 *
 * 100% Strictly localized in the devotee's chosen consultation language.
 * Luxury temple gold & cream aesthetic matching Sri Kshetra Gokarna traditions.
 */

import React, { useState } from "react";
import type { DevoteePanchangaProfile } from "./consultationPanchangaService";

interface DevoteePanchangaPatrikaCardProps {
  profile: DevoteePanchangaProfile;
  variant?: "landing" | "banner";
  onStartConsultation?: () => void;
  phoneInput?: string;
  onPhoneInputChange?: (val: string) => void;
  isStarting?: boolean;
}

export const DevoteePanchangaPatrikaCard: React.FC<DevoteePanchangaPatrikaCardProps> = ({
  profile,
  variant = "landing",
  onStartConsultation,
  phoneInput = "",
  onPhoneInputChange,
  isStarting = false
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(variant === "banner");
  const { labels } = profile;

  const digitsCount = (phoneInput || "").replace(/\D/g, "").length;
  const isPhoneReady = digitsCount >= 10;
  const isPartialPhone = digitsCount > 0 && digitsCount < 10;

  // Banner variant (active/expired chat top summary card)
  if (variant === "banner") {
    return (
      <div className="w-full bg-[#FAF6EE] border-b-2 border-amber-300 shadow-xs text-stone-900 transition-all rounded-b-xl">
        <div className="max-w-2xl mx-auto px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="text-amber-700 font-bold font-serif text-sm shrink-0">📜</span>
            <span className="font-bold text-amber-950 truncate font-serif text-xs sm:text-sm">
              {profile.name} • {profile.rashi} • {profile.nakshatra}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-200/70 hover:bg-amber-200 border border-amber-300 px-2.5 py-1 rounded-lg transition shrink-0 min-h-[32px] cursor-pointer"
          >
            {isCollapsed ? labels.toggleViewShow : labels.toggleViewHide}
          </button>
        </div>

        {!isCollapsed && (
          <div className="max-w-2xl mx-auto p-3 pt-1.5 border-t border-amber-200/80 animate-fadeIn">
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-inner">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.vaaraLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.vaara}</div>
                  {profile.vaaraLord && (
                    <div className="text-[11px] text-amber-800/90 mt-0.5">
                      {labels.vaaraLordLabel}: {profile.vaaraLord}
                    </div>
                  )}
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.horaLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.janmaHora}</div>
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.tithiLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.tithi}</div>
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.nakshatraLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.nakshatra}</div>
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.rashiLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.rashi}</div>
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.lagnaLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.lagna}</div>
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.yogaLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.yoga}</div>
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.karanaLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.karana}</div>
                </div>
                <div className="col-span-2 sm:col-span-3 md:col-span-4 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold">{labels.dashaLabel}</div>
                  <div className="font-bold text-amber-950 mt-0.5 text-xs sm:text-sm">{profile.runningDasha}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Majestic Landing Variant
  return (
    <div className="w-full max-w-xl mx-auto my-2 animate-fadeIn">
      {/* Luxury Gold Card Outer Container */}
      <div className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#FFF8E7] border-2 border-amber-400 rounded-3xl p-4 sm:p-7 shadow-2xl relative overflow-hidden">
        {/* Decorative Top Gold Edge Strip */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-700" />

        {/* Sacred Header */}
        <div className="text-center space-y-1.5 mb-5 pt-1">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl">🕉️</span>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-amber-950 tracking-tight">
              {labels.cardTitle}
            </h2>
            <span className="text-2xl">🕉️</span>
          </div>
          <p className="text-xs sm:text-sm font-serif font-bold text-amber-800">
            {labels.cardSubtitle}
          </p>
          <div className="inline-block bg-amber-100/90 border border-amber-300 text-amber-900 text-xs font-bold px-3.5 py-1 rounded-full mt-1">
            {labels.sanctumTitle}
          </div>
        </div>

        {/* Devotee Personal Bio Bar */}
        <div className="bg-white/95 border border-amber-300 rounded-2xl p-3.5 sm:p-4 shadow-2xs mb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 pb-2.5">
            <div>
              <span className="text-xs text-amber-800 font-bold block">{labels.devoteeNameLabel}</span>
              <span className="font-serif font-black text-lg text-amber-950">{profile.name}</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-amber-800 font-bold block">{labels.placeLabel}</span>
              <span className="font-bold text-sm text-stone-800">{profile.place}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 text-xs sm:text-sm">
            <div>
              <span className="text-stone-600">{labels.dobLabel}: </span>
              <strong className="text-amber-950">{profile.dobFormatted}</strong>
            </div>
            <div>
              <span className="text-stone-600">{labels.tobLabel}: </span>
              <strong className="text-amber-950">{profile.tobFormatted}</strong>
            </div>
          </div>
        </div>

        {/* Upfront Hero Action Card: Immediate 1-Step Phone Confirm + Start Without Hunting */}
        {onStartConsultation && (
          <div className="mb-5 p-4 bg-gradient-to-br from-amber-100/80 via-amber-50 to-orange-50/70 border-2 border-amber-400 rounded-2xl shadow-md space-y-3">
            {onPhoneInputChange && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="patrika-phone-input"
                    className="text-xs font-bold text-amber-950"
                  >
                    📱 {labels.phonePromptLabel}
                  </label>
                  {isPhoneReady && labels.validPhoneBadge && (
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full shrink-0">
                      {labels.validPhoneBadge}
                    </span>
                  )}
                </div>
                <input
                  id="patrika-phone-input"
                  type="tel"
                  inputMode="tel"
                  value={phoneInput}
                  onChange={(e) => onPhoneInputChange(e.target.value)}
                  placeholder={labels.phonePlaceholder}
                  className={`w-full bg-white rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-hidden focus:ring-2 font-sans transition border-2 ${
                    isPhoneReady
                      ? "border-emerald-400 focus:ring-emerald-400"
                      : isPartialPhone
                        ? "border-amber-500 focus:ring-amber-500"
                        : "border-amber-300 focus:ring-amber-500"
                  }`}
                />
                {isPartialPhone && labels.enter10DigitsHint && (
                  <p className="text-xs text-amber-900 font-medium mt-1">
                    {labels.enter10DigitsHint}
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onStartConsultation}
              disabled={isStarting}
              className="w-full min-h-[48px] bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white font-serif font-black text-sm sm:text-base py-3 px-5 rounded-xl shadow-lg border border-amber-300 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>🪔</span>
              <span>{isStarting ? labels.startingBtn : labels.startConsultationBtn}</span>
              <span>➔</span>
            </button>

            <div className="space-y-1 text-center">
              <p className="text-xs font-bold text-amber-950 flex items-center justify-center gap-1.5">
                <span>⏳</span>
                <span>{labels.privateDialogueNote || labels.sacredNotice || labels.priestLocationPhone}</span>
              </p>
              {labels.includedHighlightsNote && (
                <p className="text-xs text-amber-800 font-medium">
                  {labels.includedHighlightsNote}
                </p>
              )}
            </div>
          </div>
        )}

        {/* The Sacred Limbs of Panchanga & Kundli Grid (Senior-legible text sizes) */}
        <div className="space-y-2.5 mb-5">
          <div className="text-xs sm:text-sm font-serif font-bold text-amber-950 flex items-center gap-1.5 px-1">
            <span>✨</span>
            <span>{labels.limbsTitle}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {/* 1. Vaara */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>☀️</span>
                <span>{labels.vaaraLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.vaara}
              </div>
              {profile.vaaraLord && (
                <div className="text-[11px] sm:text-xs text-amber-800 font-medium mt-0.5">
                  {labels.vaaraLordLabel}: <strong className="font-bold text-amber-950">{profile.vaaraLord}</strong>
                </div>
              )}
            </div>

            {/* 2. Janma Hora */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>🪐</span>
                <span>{labels.horaLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.janmaHora}
              </div>
              {profile.horaLord && (
                <div className="text-[11px] sm:text-xs text-amber-800 font-medium mt-0.5">
                  {labels.vaaraLordLabel}: <strong className="font-bold text-amber-950">{profile.horaLord}</strong>
                </div>
              )}
            </div>

            {/* 3. Tithi */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>🌔</span>
                <span>{labels.tithiLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.tithi}
              </div>
            </div>

            {/* 4. Nakshatra & Pada */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>⭐</span>
                <span>{labels.nakshatraLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.nakshatra}
              </div>
            </div>

            {/* 5. Janma Rashi */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>🌙</span>
                <span>{labels.rashiLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.rashi}
              </div>
            </div>

            {/* 6. Janma Lagna */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>♈</span>
                <span>{labels.lagnaLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.lagna}
              </div>
            </div>

            {/* 7. Nitya Yoga */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>🧘</span>
                <span>{labels.yogaLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.yoga}
              </div>
            </div>

            {/* 8. Karana */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>🦁</span>
                <span>{labels.karanaLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.karana}
              </div>
            </div>

            {/* 9. Running Dasha */}
            <div className="bg-white/95 border border-amber-300/80 rounded-2xl p-3 shadow-2xs flex flex-col justify-between col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1 text-xs text-amber-800 font-bold">
                <span>⏳</span>
                <span>{labels.dashaLabel}</span>
              </div>
              <div className="font-serif font-black text-sm sm:text-base text-amber-950 mt-1">
                {profile.runningDasha}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Confirmation Start CTA (Preserves immediate action after inspecting full chart) */}
        <div className="bg-gradient-to-r from-amber-100/70 via-amber-50 to-amber-100/70 border border-amber-300 rounded-2xl p-4 space-y-2.5">
          {isPhoneReady && labels.validPhoneBadge && (
            <div className="flex items-center justify-center">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-3 py-0.5 rounded-full">
                {labels.validPhoneBadge}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onStartConsultation}
            disabled={isStarting}
            className="w-full min-h-[48px] bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white font-serif font-black text-sm sm:text-base py-3.5 px-6 rounded-2xl shadow-lg border border-amber-400 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>🪔</span>
            <span>{isStarting ? labels.startingBtn : labels.startConsultationBtn}</span>
            <span>➔</span>
          </button>

          <p className="text-xs text-amber-900/90 text-center font-medium leading-relaxed">
            {labels.sacredNotice}
          </p>
        </div>

        {/* Priest & Sansthana Footer Note */}
        <div className="mt-4 pt-3 border-t border-amber-200/90 flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-amber-900/90 font-serif">
          <span>{labels.priestTitle}</span>
          <span className="font-bold">{labels.priestLocationPhone}</span>
        </div>
      </div>
    </div>
  );
};
