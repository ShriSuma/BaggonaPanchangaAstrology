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

  // Banner variant (active/expired chat top summary card — Stitch Temple Sanctuary style)
  if (variant === "banner") {
    return (
      <div className="w-full bg-sanctuary-surface-low border border-sanctuary-outline-variant text-sanctuary-ink transition-all rounded-xl shadow-sanctuary-sm overflow-hidden">
        <div className="max-w-2xl mx-auto px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 overflow-hidden min-w-0">
            <span className="text-sanctuary-primary font-bold text-sm shrink-0" aria-hidden="true">📜</span>
            <span className="font-semibold text-sanctuary-ink truncate font-sanctuary-body text-xs sm:text-[13px]">
              {profile.name} • {profile.rashi} • {profile.nakshatra}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-xs font-semibold text-sanctuary-primary hover:text-sanctuary-ink bg-white hover:bg-sanctuary-surface-mid border border-sanctuary-outline-variant px-2.5 py-1 rounded-full transition-colors duration-150 shrink-0 min-h-[30px] cursor-pointer"
          >
            {isCollapsed ? labels.toggleViewShow : labels.toggleViewHide}
          </button>
        </div>

        {!isCollapsed && (
          <div className="max-w-2xl mx-auto p-3 pt-2 border-t border-sanctuary-outline-variant animate-fadeIn space-y-2">
            {onGenderChange && (
              <div className="bg-white border border-sanctuary-outline-variant rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-sanctuary-ink-muted">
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
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors duration-150 cursor-pointer ${
                          active
                            ? "bg-sanctuary-gold-soft text-sanctuary-gold-ink border-sanctuary-primary"
                            : "bg-sanctuary-surface-low text-sanctuary-ink border-sanctuary-outline-variant hover:bg-sanctuary-surface-mid"
                        }`}
                      >
                        {opt.icon} {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white border border-sanctuary-outline-variant rounded-xl p-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.vaaraLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.vaara}</div>
                  {profile.vaaraLord && (
                    <div className="text-[11px] text-sanctuary-ink-muted mt-0.5">
                      {labels.vaaraLordLabel}: {profile.vaaraLord}
                    </div>
                  )}
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.horaLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.janmaHora}</div>
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.tithiLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.tithi}</div>
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.nakshatraLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.nakshatra}</div>
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.rashiLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.rashi}</div>
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.lagnaLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.lagna}</div>
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.yogaLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.yoga}</div>
                </div>
                <div className="bg-sanctuary-surface-low p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-ink-muted font-medium">{labels.karanaLabel}</div>
                  <div className="font-semibold text-sanctuary-ink mt-0.5">{profile.karana}</div>
                </div>
                <div className="col-span-2 sm:col-span-3 md:col-span-4 bg-sanctuary-gold-soft/75 p-2.5 rounded-lg border border-sanctuary-outline-variant">
                  <div className="text-xs text-sanctuary-gold-ink font-medium">{labels.dashaLabel}</div>
                  <div className="font-semibold text-sanctuary-gold-ink mt-0.5">{profile.runningDasha}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Majestic Landing Variant — Stitch Temple Sanctuary Heirloom Folio
  return (
    <div className="w-full max-w-xl mx-auto my-2 animate-fadeIn font-sanctuary-body">
      {/* Luxury Parchment Card Outer Container */}
      <div className="bg-white border border-sanctuary-outline-variant rounded-2xl p-4 sm:p-6 shadow-sanctuary-card relative overflow-hidden">
        {/* Delicate Antique Gold Top Accent Line */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-sanctuary-primary via-sanctuary-gold to-sanctuary-primary" />

        {/* Sacred Header */}
        <div className="text-center space-y-1.5 mb-5 pt-1">
          <div className="mx-auto w-11 h-11 rounded-full bg-sanctuary-gold-soft border border-sanctuary-outline-variant flex items-center justify-center mb-1.5" aria-hidden="true">
            <span className="text-xl">🕉️</span>
          </div>
          <h2 className="font-sanctuary-display font-semibold text-xl sm:text-2xl text-sanctuary-ink tracking-tight leading-snug">
            {labels.cardTitle}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-sanctuary-ink-muted">
            {labels.cardSubtitle}
          </p>
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-sanctuary-surface-low border border-sanctuary-outline-variant text-sanctuary-primary text-xs font-medium px-3 py-1 rounded-full mt-1">
            <span>{labels.sanctumTitle}</span>
            {ageBadge && (
              <span className="bg-white border border-sanctuary-outline-variant px-2 py-0.5 rounded-full text-xs text-sanctuary-ink">
                {ageBadge}
              </span>
            )}
          </div>
        </div>

        {/* Devotee Personal Bio Bar */}
        <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-xl p-3.5 sm:p-4 mb-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-sanctuary-outline-variant pb-2.5">
            <div className="min-w-0">
              <span className="text-xs text-sanctuary-primary font-medium block uppercase tracking-wide">{labels.devoteeNameLabel}</span>
              <span className="font-sanctuary-display font-semibold text-lg sm:text-xl text-sanctuary-ink">{profile.name}</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-sanctuary-ink-muted font-medium block">{labels.placeLabel}</span>
              <span className="font-semibold text-sm text-sanctuary-ink">{profile.place}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 text-xs font-sanctuary-mono tabular-nums">
            <div>
              <span className="font-sanctuary-body text-sanctuary-ink-muted">{labels.dobLabel}: </span>
              <strong className="text-sanctuary-ink font-medium">{profile.dobFormatted}</strong>
            </div>
            <div>
              <span className="font-sanctuary-body text-sanctuary-ink-muted">{labels.tobLabel}: </span>
              <strong className="text-sanctuary-ink font-medium">{profile.tobFormatted}</strong>
            </div>
          </div>
        </div>

        {/* Upfront Hero Action Card: 1-Step Phone + Optional Gender + Audio Hook + Start */}
        {onStartConsultation && (
          <div className="mb-5 p-4 bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-2xl space-y-3.5">
            {onPhoneInputChange && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="patrika-phone-input"
                    className="text-xs font-semibold text-sanctuary-ink"
                  >
                    📱 {labels.phonePromptLabel}
                  </label>
                  {isPhoneReady && labels.validPhoneBadge && (
                    <span className="text-xs font-medium text-sanctuary-success-ink bg-sanctuary-success-bg border border-sanctuary-success/30 px-2.5 py-0.5 rounded-full shrink-0">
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
                  className={`w-full bg-white rounded-xl px-3.5 py-2.5 text-sm text-sanctuary-ink placeholder:text-sanctuary-ink-muted/70 focus:outline-hidden focus:ring-2 font-sanctuary-mono tabular-nums transition border ${
                    phoneError && !isPhoneReady
                      ? "border-red-500 focus:ring-red-400 bg-red-50/40"
                      : isPhoneReady
                        ? "border-sanctuary-success focus:ring-sanctuary-success/40"
                        : isPartialPhone
                          ? "border-sanctuary-gold focus:ring-sanctuary-gold/40"
                          : "border-sanctuary-outline-variant focus:border-sanctuary-primary focus:ring-sanctuary-gold/40"
                  }`}
                />
                {phoneError && !isPhoneReady && (
                  <p
                    id="patrika-phone-error"
                    role="alert"
                    className="text-xs text-red-700 font-semibold mt-1 flex items-center gap-1"
                  >
                    <span>⚠️</span>
                    <span>{phoneError}</span>
                  </p>
                )}
                {isPartialPhone && labels.enter10DigitsHint && (
                  <p className="text-xs text-sanctuary-primary font-medium mt-1">
                    {labels.enter10DigitsHint}
                  </p>
                )}
              </div>
            )}

            {/* Optional 1-Tap Gender Selector (For both new & legacy links) */}
            {onGenderChange && (
              <div className="space-y-1.5" data-testid="patrika-gender-selector">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-sanctuary-ink">
                    {chatUi.genderLabel || "Gender"}
                  </span>
                  {chatUi.genderOptionalHint && (
                    <span className="text-xs text-sanctuary-ink-muted">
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
                        className={`px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors duration-150 flex items-center justify-center gap-1 cursor-pointer min-h-[36px] ${
                          isSelected
                            ? "bg-sanctuary-gold-soft text-sanctuary-gold-ink border-sanctuary-primary font-semibold"
                            : "bg-white text-sanctuary-ink border-sanctuary-outline-variant hover:bg-sanctuary-surface-mid"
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
                className={`w-full py-2.5 px-3.5 rounded-full border text-xs font-semibold flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer min-h-[42px] ${
                  welcomeSampleState === "playing"
                    ? "bg-red-50 border-red-400 text-red-900"
                    : welcomeSampleState === "loading"
                      ? "bg-sanctuary-gold-soft/70 border-sanctuary-primary text-sanctuary-gold-ink"
                      : "bg-sanctuary-gold-soft hover:bg-sanctuary-surface-high border-sanctuary-outline-variant text-sanctuary-gold-ink"
                }`}
              >
                {welcomeSampleState === "loading" ? (
                  <>
                    <span
                      className="w-3.5 h-3.5 rounded-full border-2 border-sanctuary-primary border-t-transparent animate-spin shrink-0"
                      aria-hidden="true"
                    />
                    <span>⏳ {extraUi.synthesizingVoice}</span>
                  </>
                ) : welcomeSampleState === "playing" ? (
                  <>
                    <span>🔊</span>
                    <span>{chatUi.welcomeVoicePlaying || chatUi.audioPriestPlaying}</span>
                    <span className="ml-1 px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px]">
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
              className="w-full min-h-[48px] bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-sanctuary-body font-semibold text-sm sm:text-base py-3 px-5 rounded-xl shadow-sanctuary-sm border border-sanctuary-primary transition-all duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>🪔</span>
              <span>{isStarting ? labels.startingBtn : labels.startConsultationBtn}</span>
              <span>➔</span>
            </button>

            <div className="space-y-1 text-center">
              <p className="text-xs font-medium text-sanctuary-ink flex items-center justify-center gap-1.5">
                <span>⏳</span>
                <span>{labels.privateDialogueNote || labels.sacredNotice || labels.priestLocationPhone}</span>
              </p>
              {labels.includedHighlightsNote && (
                <p className="text-xs text-sanctuary-ink-muted">
                  {labels.includedHighlightsNote}
                </p>
              )}
            </div>

            {/* Compact 4-Pada Session Preview Strip + 6h PDF Retention Reassurance */}
            <div
              className="bg-white border border-sanctuary-outline-variant rounded-xl p-3 space-y-2"
              data-testid="patrika-4pada-preview"
            >
              <div className="text-xs font-semibold text-sanctuary-primary text-center">
                {extraUi.fourPadaPreviewTitle}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
                {extraUi.fourPadas.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg px-2 py-1.5 text-xs font-medium text-sanctuary-ink leading-snug"
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="text-xs font-medium text-sanctuary-success-ink bg-sanctuary-success-bg border border-sanctuary-success/25 rounded-lg py-1.5 px-2.5 text-center">
                📄 {extraUi.retentionBadge}
              </div>
            </div>
          </div>
        )}

        {/* The Sacred Limbs of Panchanga & Kundli Grid (Heirloom Tonal Cells) */}
        <div className="space-y-2.5 mb-5">
          <div className="text-sm font-sanctuary-display font-semibold text-sanctuary-ink flex items-center gap-1.5 px-0.5">
            <span>✨</span>
            <span>{labels.limbsTitle}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {/* 1. Vaara */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>☀️</span>
                <span>{labels.vaaraLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.vaara}
              </div>
              {profile.vaaraLord && (
                <div className="text-xs text-sanctuary-ink-muted mt-0.5">
                  {labels.vaaraLordLabel}: <strong className="font-semibold text-sanctuary-ink">{profile.vaaraLord}</strong>
                </div>
              )}
            </div>

            {/* 2. Janma Hora */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>🪐</span>
                <span>{labels.horaLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.janmaHora}
              </div>
              {profile.horaLord && (
                <div className="text-xs text-sanctuary-ink-muted mt-0.5">
                  {labels.vaaraLordLabel}: <strong className="font-semibold text-sanctuary-ink">{profile.horaLord}</strong>
                </div>
              )}
            </div>

            {/* 3. Tithi */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>🌔</span>
                <span>{labels.tithiLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.tithi}
              </div>
            </div>

            {/* 4. Nakshatra & Pada */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>⭐</span>
                <span>{labels.nakshatraLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.nakshatra}
              </div>
            </div>

            {/* 5. Janma Rashi */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>🌙</span>
                <span>{labels.rashiLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.rashi}
              </div>
            </div>

            {/* 6. Janma Lagna */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>♈</span>
                <span>{labels.lagnaLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.lagna}
              </div>
            </div>

            {/* 7. Nitya Yoga */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>🧘</span>
                <span>{labels.yogaLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.yoga}
              </div>
            </div>

            {/* 8. Karana */}
            <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-xs text-sanctuary-ink-muted font-medium">
                <span>🦁</span>
                <span>{labels.karanaLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-ink mt-1">
                {profile.karana}
              </div>
            </div>

            {/* 9. Running Dasha */}
            <div className="bg-sanctuary-gold-soft/80 border border-sanctuary-outline-variant rounded-lg p-3 flex flex-col justify-between col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1 text-xs text-sanctuary-gold-ink font-medium">
                <span>⏳</span>
                <span>{labels.dashaLabel}</span>
              </div>
              <div className="font-semibold text-sm text-sanctuary-gold-ink mt-1">
                {profile.runningDasha}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Confirmation Start CTA */}
        <div className="bg-sanctuary-surface-low border border-sanctuary-outline-variant rounded-2xl p-4 space-y-2.5">
          {isPhoneReady && labels.validPhoneBadge && (
            <div className="flex items-center justify-center">
              <span className="text-xs font-medium text-sanctuary-success-ink bg-sanctuary-success-bg border border-sanctuary-success/30 px-3 py-0.5 rounded-full">
                {labels.validPhoneBadge}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onStartConsultation}
            disabled={isStarting}
            className="w-full min-h-[48px] bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-semibold text-sm sm:text-base py-3.5 px-6 rounded-xl shadow-sanctuary-sm border border-sanctuary-primary transition-all duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>🪔</span>
            <span>{isStarting ? labels.startingBtn : labels.startConsultationBtn}</span>
            <span>➔</span>
          </button>

          <p className="text-xs text-sanctuary-ink-muted text-center font-medium leading-relaxed">
            {labels.sacredNotice}
          </p>
        </div>

        {/* Priest & Sansthana Footer Note */}
        <div className="mt-4 pt-3 border-t border-sanctuary-outline-variant flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-sanctuary-ink-muted">
          <span className="font-medium">{labels.priestTitle}</span>
          <span className="font-semibold text-sanctuary-ink font-sanctuary-mono tabular-nums">{labels.priestLocationPhone}</span>
        </div>
      </div>
    </div>
  );
};
