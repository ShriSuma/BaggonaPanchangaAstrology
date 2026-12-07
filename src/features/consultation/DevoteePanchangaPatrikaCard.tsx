/**
 * Baggona Panchanga - Sacred Devotee Birth Chart & Panchanga Patrika Card
 *
 * Displays the Sacred Limbs of Panchanga + Janma Kundli Coordinates:
 * - Name, DOB, TOB, Birth Place, Optional Gender Selector
 * - 1-Step Inline Mobile Validation (#patrika-phone-input)
 * - 4-Pada 20-Min Session Preview + 6-Hour PDF Retention Reassurance
 * - Sample Chart Greeting Audio Hook with explicit loading -> playing state
 * - Vaara, Janma Hora, Tithi, Nakshatra & Pada, Rashi, Lagna, Nitya Yoga, Karana, Dasha
 *
 * 100% Strictly localized in the devotee's chosen consultation language.
 * Luxury temple gold & cream aesthetic matching Sri Kshetra Gokarna traditions.
 */

import React, { useState } from "react";
import type { DevoteePanchangaProfile } from "./consultationPanchangaService";
import {
  CONSULTATION_CHAT_UI_I18N,
  resolveAgePsychologyProfile,
  type ConsultationGender,
  type ConsultationLanguage
} from "./consultationTypes";

interface PatrikaExtraLocale {
  synthesizingVoice: string;
  fourPadaPreviewTitle: string;
  fourPadas: [string, string, string, string];
  retentionBadge: string;
}

const PATRIKA_EXTRA_I18N: Record<ConsultationLanguage, PatrikaExtraLocale> = {
  kn: {
    synthesizingVoice: "ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    fourPadaPreviewTitle: "೨೦ ನಿಮಿಷಗಳ ೪-ಪಾದ ಸಮಾಲೋಚನೆ ಹಂತಗಳು",
    fourPadas: [
      "೦–೫ ನಿ · ಕುಂಡಲಿ ಪರಿಚಯ",
      "೫–೧೦ ನಿ · ಪ್ರಶ್ನಾವಳಿ",
      "೧೦–೧೫ ನಿ · ದಶಾ-ಗೋಚಾರ",
      "೧೫–೨೦ ನಿ · ಪರಿಹಾರ & PDF"
    ],
    retentionBadge: "೨೦ ನಿಮಿಷ ನೇರ ಪ್ರಶ್ನೋತ್ತರ • ೬ ಗಂಟೆಗಳ ಕಾಲ ಉತ್ತರ ಮತ್ತು PDF ಡೌನ್‌ಲೋಡ್"
  },
  en: {
    synthesizingVoice: "Synthesizing voice...",
    fourPadaPreviewTitle: "4-Pada 20-Min Session Blueprint",
    fourPadas: [
      "0–5m · Chart Hook",
      "5–10m · Core Q&A",
      "10–15m · Dasha & Transits",
      "15–20m · Remedies & PDF"
    ],
    retentionBadge: "20-Min Live Q&A • 6-Hour Read & PDF Download Retention"
  },
  hi: {
    synthesizingVoice: "आवाज़ तैयार हो रही है...",
    fourPadaPreviewTitle: "२० मिनट के ४-पाद परामर्श चरण",
    fourPadas: [
      "०–५ मि · कुंडली परिचय",
      "५–१० मि · मुख्य प्रश्न",
      "१०–१५ मि · दशा-गोचर",
      "१५–२० मि · उपाय व PDF"
    ],
    retentionBadge: "२० मिनट लाइव संवाद • ६ घंटे तक उत्तर व PDF डाउनलोड उपलब्ध"
  },
  te: {
    synthesizingVoice: "ధ్వని సిద్ధమవుతోంది...",
    fourPadaPreviewTitle: "20 నిమిషాల 4-పాద సంప్రదింపు దశలు",
    fourPadas: [
      "0–5ని · కుండలి పరిచయం",
      "5–10ని · ప్రశ్నోత్తరాలు",
      "10–15ని · దశా-గోచారం",
      "15–20ని · పరిహారం & PDF"
    ],
    retentionBadge: "20 నిమిషాల ప్రత్యక్ష సంభాషణ • 6 గంటల పాటు PDF డౌన్‌లోడ్ సౌకర్యం"
  },
  ta: {
    synthesizingVoice: "குரல் தயாராகிறது...",
    fourPadaPreviewTitle: "20 நிமிட 4-பாத ஆலோசனை நிலைகள்",
    fourPadas: [
      "0–5நி · ஜாதக அறிமுகம்",
      "5–10நி · முக்கிய கேள்விகள்",
      "10–15நி · தசா-கோச்சாரம்",
      "15–20நி · பரிகாரம் & PDF"
    ],
    retentionBadge: "20 நிமிட நேரடி உரையாடல் • 6 மணி நேரம் PDF பதிவிறக்க வசதி"
  },
  ml: {
    synthesizingVoice: "ശബ്ദം തയ്യാറാകുന്നു...",
    fourPadaPreviewTitle: "20 മിനിറ്റ് 4-പാദ കൺസൾട്ടേഷൻ ഘട്ടങ്ങൾ",
    fourPadas: [
      "0–5മി · ജാതക പ്രാരംഭം",
      "5–10മി · ചോദ്യോത്തരം",
      "10–15മി · ദശാ-ഗോചാരം",
      "15–20മി · പരിഹാരവും PDF-ഉം"
    ],
    retentionBadge: "20 മിനിറ്റ് ലൈവ് സംഭാഷണം • 6 മണിക്കൂർ PDF ഡൗൺലോഡ് സൗകര്യം"
  },
  mr: {
    synthesizingVoice: "आवाज तयार होत आहे...",
    fourPadaPreviewTitle: "२० मिनिटांचे ४-पाद सल्लामसलत टप्पे",
    fourPadas: [
      "०–५ मि · पत्रिका ओळख",
      "५–१० मि · मुख्य प्रश्न",
      "१०–१५ मि · दशा-गोचर",
      "१५–२० मि · उपाय व PDF"
    ],
    retentionBadge: "२० मिनिटे थेट संवाद • ६ तास उत्तरे व PDF डाउनलोड उपलब्ध"
  }
};

function inferPatrikaLang(profile: DevoteePanchangaProfile): ConsultationLanguage {
  const sample = `${profile.labels?.cardTitle || ""} ${profile.vaara || ""}`;
  if (/[\u0C80-\u0CFF]/.test(sample)) return "kn";
  if (/[\u0C00-\u0C7F]/.test(sample)) return "te";
  if (/[\u0B80-\u0BFF]/.test(sample)) return "ta";
  if (/[\u0D00-\u0D7F]/.test(sample)) return "ml";
  if (/[\u0900-\u097F]/.test(sample)) {
    if (sample.includes("जन्मपत्रिके") || sample.includes("सल्लामसलत")) return "mr";
    return "hi";
  }
  return "en";
}

interface DevoteePanchangaPatrikaCardProps {
  profile: DevoteePanchangaProfile;
  variant?: "landing" | "banner";
  language?: ConsultationLanguage;
  onStartConsultation?: () => void;
  phoneInput?: string;
  onPhoneInputChange?: (val: string) => void;
  phoneError?: string | null;
  genderInput?: ConsultationGender;
  onGenderChange?: (gender: ConsultationGender) => void;
  ageYears?: number;
  onPlayWelcomeSample?: () => void;
  welcomeSampleState?: "idle" | "loading" | "playing" | "paused";
  isStarting?: boolean;
}

export const DevoteePanchangaPatrikaCard: React.FC<DevoteePanchangaPatrikaCardProps> = ({
  profile,
  variant = "landing",
  language,
  onStartConsultation,
  phoneInput = "",
  onPhoneInputChange,
  phoneError = null,
  genderInput = "unspecified",
  onGenderChange,
  ageYears,
  onPlayWelcomeSample,
  welcomeSampleState = "idle",
  isStarting = false
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(variant === "banner");
  const { labels } = profile;
  const resolvedLang: ConsultationLanguage = language || inferPatrikaLang(profile);
  const chatUi = CONSULTATION_CHAT_UI_I18N[resolvedLang] || CONSULTATION_CHAT_UI_I18N.kn;
  const extraUi = PATRIKA_EXTRA_I18N[resolvedLang] || PATRIKA_EXTRA_I18N.kn;

  const effectiveGender: ConsultationGender =
    genderInput && genderInput !== "unspecified"
      ? genderInput
      : profile.gender || "unspecified";

  const digitsCount = (phoneInput || "").replace(/\D/g, "").length;
  const isPhoneReady = digitsCount >= 10;
  const isPartialPhone = digitsCount > 0 && digitsCount < 10;

  const ageBadge =
    typeof ageYears === "number" && Number.isFinite(ageYears)
      ? ageYears < 18
        ? resolveAgePsychologyProfile(ageYears, effectiveGender).localizedBadgeLabel[resolvedLang]
        : `${ageYears} ${chatUi.yearsAgeBadge}`
      : null;

  const genderOptions: Array<{ value: ConsultationGender; label: string; icon: string }> = [
    { value: "male", label: chatUi.genderMale || "Male", icon: "👨" },
    { value: "female", label: chatUi.genderFemale || "Female", icon: "👩" },
    { value: "other", label: chatUi.genderOther || "Other", icon: "✨" },
    { value: "unspecified", label: chatUi.genderUnspecified || "Skip", icon: "•" }
  ];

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
          <div className="max-w-2xl mx-auto p-3 pt-1.5 border-t border-amber-200/80 animate-fadeIn space-y-2">
            {onGenderChange && (
              <div className="bg-amber-50/90 border border-amber-300 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-amber-950">
                  {chatUi.genderLabel || "Gender"}:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {genderOptions.map((opt) => {
                    const active = effectiveGender === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onGenderChange(opt.value)}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                          active
                            ? "bg-amber-700 text-white border-amber-800 shadow-2xs"
                            : "bg-white text-amber-900 border-amber-300 hover:bg-amber-100"
                        }`}
                      >
                        {opt.icon} {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-amber-100/90 border border-amber-300 text-amber-900 text-xs font-bold px-3.5 py-1 rounded-full mt-1">
            <span>{labels.sanctumTitle}</span>
            {ageBadge && (
              <span className="bg-white/90 border border-amber-300 px-2 py-0.5 rounded-full text-[11px] text-amber-950">
                {ageBadge}
              </span>
            )}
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

        {/* Upfront Hero Action Card: 1-Step Phone + Optional Gender + Audio Hook + Start */}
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
                  aria-invalid={Boolean(phoneError && !isPhoneReady)}
                  aria-describedby={phoneError && !isPhoneReady ? "patrika-phone-error" : undefined}
                  value={phoneInput}
                  onChange={(e) => onPhoneInputChange(e.target.value)}
                  placeholder={labels.phonePlaceholder}
                  className={`w-full bg-white rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-hidden focus:ring-2 font-sans transition border-2 ${
                    phoneError && !isPhoneReady
                      ? "border-red-500 focus:ring-red-500 bg-red-50/40"
                      : isPhoneReady
                        ? "border-emerald-400 focus:ring-emerald-400"
                        : isPartialPhone
                          ? "border-amber-500 focus:ring-amber-500"
                          : "border-amber-300 focus:ring-amber-500"
                  }`}
                />
                {phoneError && !isPhoneReady && (
                  <p
                    id="patrika-phone-error"
                    role="alert"
                    className="text-xs text-red-700 font-bold mt-1 flex items-center gap-1"
                  >
                    <span>⚠️</span>
                    <span>{phoneError}</span>
                  </p>
                )}
                {isPartialPhone && labels.enter10DigitsHint && (
                  <p className="text-xs text-amber-900 font-medium mt-1">
                    {labels.enter10DigitsHint}
                  </p>
                )}
              </div>
            )}

            {/* Optional 1-Tap Gender Selector (For both new & legacy links) */}
            {onGenderChange && (
              <div className="space-y-1.5" data-testid="patrika-gender-selector">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-bold text-amber-950">
                    {chatUi.genderLabel || "Gender"}
                  </span>
                  {chatUi.genderOptionalHint && (
                    <span className="text-[11px] text-amber-800/90">
                      {chatUi.genderOptionalHint}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {genderOptions.map((opt) => {
                    const isSelected = effectiveGender === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onGenderChange(opt.value)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1 cursor-pointer min-h-[34px] ${
                          isSelected
                            ? "bg-amber-800 text-white border-amber-900 shadow-xs"
                            : "bg-white/90 text-amber-950 border-amber-300 hover:bg-amber-100"
                        }`}
                      >
                        <span>{opt.icon}</span>
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Hear Pandit Shreeram's Chart Greeting Sample Audio Hook */}
            {onPlayWelcomeSample && (
              <button
                type="button"
                onClick={onPlayWelcomeSample}
                data-testid="patrika-sample-audio-btn"
                className={`w-full py-2.5 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer min-h-[40px] ${
                  welcomeSampleState === "playing"
                    ? "bg-red-50 border-red-400 text-red-900"
                    : welcomeSampleState === "loading"
                      ? "bg-amber-100 border-amber-400 text-amber-950"
                      : "bg-white hover:bg-amber-50 border-amber-400 text-amber-950 shadow-2xs"
                }`}
              >
                {welcomeSampleState === "loading" ? (
                  <>
                    <span
                      className="w-3.5 h-3.5 rounded-full border-2 border-amber-700 border-t-transparent animate-spin shrink-0"
                      aria-hidden="true"
                    />
                    <span>⏳ {extraUi.synthesizingVoice}</span>
                  </>
                ) : welcomeSampleState === "playing" ? (
                  <>
                    <span className="animate-pulse">🔊</span>
                    <span>{chatUi.welcomeVoicePlaying || chatUi.audioPriestPlaying}</span>
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px]">
                      {chatUi.stopAudio}
                    </span>
                  </>
                ) : (
                  <span>{chatUi.hearWelcomeVoice || "🔊 Hear Pandit Shreeram's Chart Greeting"}</span>
                )}
              </button>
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

            {/* Compact 4-Pada Session Preview Strip + 6h PDF Retention Reassurance */}
            <div
              className="bg-white/85 border border-amber-300/80 rounded-xl p-2.5 space-y-1.5"
              data-testid="patrika-4pada-preview"
            >
              <div className="text-[11px] font-bold text-amber-900 text-center">
                {extraUi.fourPadaPreviewTitle}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
                {extraUi.fourPadas.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-amber-50/90 border border-amber-200 rounded-lg px-2 py-1 text-[10px] font-bold text-amber-950"
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="text-[11px] font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg py-1 px-2 text-center">
                📄 {extraUi.retentionBadge}
              </div>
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
