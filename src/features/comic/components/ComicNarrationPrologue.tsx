import React, { useEffect, useState } from "react";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import { getComicLocale } from "../comicLocale7L";
import { resolveLocalizedComicDevoteeName } from "../comicPlainLanguage7L";
import { getBrandPack7L } from "../comicNarrativePacks7L";
import type { ComicBookSpec, ComicCharacterSlot, ComicFocusTheme } from "../types";
import { ComicMangaStage } from "./ComicMangaStage";

export interface ComicNarrationPrologueProps {
  book: ComicBookSpec;
  onEnterComic: () => void;
  onRollFreshStory: () => void;
  onSelectCategory?: (focus: ComicFocusTheme) => void;
}

const PROLOGUE_UI_LABELS = {
  authorTag: {
    kn: "ಗುರೂಜಿ ಸಂವಾದ",
    en: "Direct Dialogue",
    hi: "गुरुजी संवाद",
    mr: "गुरुजी संवाद",
    te: "గురూజీ సంభాషణ",
    ta: "குருஜி உரையாடல்",
    ml: "ഗുരുജി സംഭാഷണം",
  },
  heroReasonTitle: {
    kn: "ನಿಮಗೆ ಈ ಸೂಪರ್‌ಹೀರೋ ಹೆಸರು ಏಕೆ ನೀಡಲಾಗಿದೆ?",
    en: "Why Your Chart Earned This Superhero Name",
    hi: "आपको यह सुपरहीरो नाम क्यों दिया गया?",
    mr: "तुम्हाला हे सुपरहिरो नाव का दिले?",
    te: "మీకు ఈ సూపర్‌హీరో పేరు ఎందుకు ఇచ్చాము?",
    ta: "உங்களுக்கு இந்த சூப்பர்ஹீரோ பெயர் ஏன் சூட்டப்பட்டது?",
    ml: "നിങ്ങൾക്ക് ഈ സൂപ്പർഹീറോ പേര് എന്തുകൊണ്ട് ലഭിച്ചു?",
  },
  listenBtn: {
    kn: "🔊 ಕಥಾ ನಿರೂಪಣೆ ಕೇಳಿ",
    en: "🔊 Listen to Narration",
    hi: "🔊 कथा वाचन सुनें",
    mr: "🔊 कथा निवेदन ऐका",
    te: "🔊 కథా వివరణ వినండి",
    ta: "🔊 கதை உரையைக் கேளுங்கள்",
    ml: "🔊 കഥാ വിവരണം കേൾക്കുക",
  },
  stopListenBtn: {
    kn: "⏹ ನಿಲ್ಲಿಸಿ",
    en: "⏹ Stop Audio",
    hi: "⏹ रोकें",
    mr: "⏹ थांबवा",
    te: "⏹ ఆపండి",
    ta: "⏹ நிறுத்து",
    ml: "⏹ നിർത്തുക",
  },
  freshBtn: {
    kn: "🔄 ಹೊಸ ಉದಾಹರಣೆ & ಬೇರೆ ಜೀವನ ದೃಷ್ಟಿ",
    en: "🔄 Explore Another Perspective",
    hi: "🔄 नए उदाहरण से फिर समझें",
    mr: "🔄 नव्या उदाहरणासह पहा",
    te: "🔄 కొత్త ఉదాహరణతో చూడండి",
    ta: "🔄 புதிய உதாரணத்துடன் காண்க",
    ml: "🔄 പുതിയ ഉദാഹരണത്തോടെ കാണൂ",
  },
  editionWord: {
    kn: "ಸಂಚಿಕೆ",
    en: "Edition",
    hi: "अंक",
    mr: "आवृत्ती",
    te: "సంచిక",
    ta: "பதிப்பு",
    ml: "പതിപ്പ്",
  },
  journeyHeading: {
    kn: "ನಿಮ್ಮ ಜೀವನದ ನಿಖರ ಜ್ಯೋತಿಷ್ಯ ಅಧ್ಯಯನದ ೩ ಹಂತಗಳು",
    en: "3-Step Journey: Study Your Real Astrological Life",
    hi: "आपके वास्तविक ज्योतिषीय जीवन का 3-चरणीय अध्ययन",
    mr: "तुमच्या खऱ्या ज्योतिषीय जीवनाचा ३-टप्प्यांचा अभ्यास",
    te: "మీ నిజమైన జ్యోతిష్య జీవిత అధ్యయన 3 దశలు",
    ta: "உங்கள் உண்மையான ஜோதிட வாழ்க்கை ஆய்வின் 3 படிகள்",
    ml: "നിങ്ങളുടെ യഥാർത്ഥ ജ്യോതിഷ ജീവിത പഠനത്തിന്റെ 3 ഘട്ടങ്ങൾ",
  },
  journeyStep1: {
    kn: "೧. ನಿಖರ ಕುಂಡಲಿ ಅಧ್ಯಯನ",
    en: "1. Verified Chart Study",
    hi: "1. सटीक कुंडली अध्ययन",
    mr: "१. अचूक कुंडली अभ्यास",
    te: "1. ఖచ్చితమైన కుండలి అధ్యయనం",
    ta: "1. துல்லிய ஜாதக ஆய்வு",
    ml: "1. കൃത്യമായ ജാതക പഠനം",
  },
  journeyStep2: {
    kn: "೨. ಆನಿಮೇಟೆಡ್ ಜೀವನ ಕಾಮಿಕ್",
    en: "2. Animated Life Comic",
    hi: "2. एनीमेटेड जीवन कॉमिक",
    mr: "२. अ‍ॅनिमेटेड जीवन कॉमिक",
    te: "2. యానిమేటెడ్ జీవిత కామిక్",
    ta: "2. அனிமேட்டட் வாழ்க்கை காமிக்",
    ml: "2. ആനിമേറ്റഡ് ജീവിത കോമിക്",
  },
  journeyStep3: {
    kn: "೩. ೨೪-ಪುಟಗಳ PDF ಪುಸ್ತಕ",
    en: "3. 24-Page Collector PDF",
    hi: "3. 24-पृष्ठ कलेक्टर PDF",
    mr: "३. २४-पानी कलेक्टर PDF",
    te: "3. 24-పేజీల కలెక్టర్ PDF",
    ta: "3. 24-பக்க சேகரிப்பாளர் PDF",
    ml: "3. 24-പേജ് കളക്ടർ PDF",
  },
} as const;

const SPEECH_LOCALE_TAG: Record<ComicBookSpec["language"], string> = {
  kn: "kn-IN",
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  te: "te-IN",
  ta: "ta-IN",
  ml: "ml-IN",
};

/**
 * Interactive Animated Pre-Comic Story Narration Stage.
 * Presented BEFORE entering the Graphic Novel pages whenever storytelling is triggered:
 *  - Rotating Author Persona & Voice
 *  - Strictly Age/Gender-matched Superhero Name + Astronomical Origin ("Why this name")
 *  - Positive Things First -> Honest Negative Cautions Second
 *  - 100% Chart-Verified Specific Yogas & Specific Doshas
 *  - Animated Hero + Guru SVGs & optional Web Speech narration
 */
export const ComicNarrationPrologue: React.FC<ComicNarrationPrologueProps> = ({
  book,
  onEnterComic,
  onRollFreshStory,
  onSelectCategory,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const lang = book.language;
  const fontFamily = getIndicFontFamily7L(lang);
  const loc = getComicLocale(lang);
  const brandPack = getBrandPack7L(lang);
  const prologue = book.narrationPrologue;
  const displaySeekerName = resolveLocalizedComicDevoteeName(book.seekerName, lang);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore environments without speech cancel support
        }
      }
    };
  }, [book.id]);

  if (!prologue) return null;

  const heroSlot: ComicCharacterSlot = book.avatarProfile
    ? {
        cast: book.avatarProfile.cast,
        headStyle: book.avatarProfile.headStyle,
        attireStyle: book.avatarProfile.attireStyle,
        shirtColor: book.avatarProfile.shirtColor,
        accentColor: book.avatarProfile.accentColor,
        skinColor: book.avatarProfile.skinColor,
        emotion: "excited",
        pose: "super",
        superhero: {
          archetype: book.avatarProfile.archetype,
          avatara30Id: book.avatarProfile.avatara30Id,
          avatara120Id: book.avatarProfile.avatara120Id,
          portraitDir: book.avatarProfile.portraitDir,
          hasPrebakedBackdropOverride: book.avatarProfile.hasPrebakedBackdropOverride,
          variantIdx: book.avatarProfile.variantIdx ?? 0,
          capeColor: book.avatarProfile.capeColor ?? "#dc2626",
          emblemSymbol: book.avatarProfile.emblemSymbol ?? "star",
          animated: true,
        },
      }
    : {
        cast: "aryan",
        emotion: "excited",
        pose: "super",
        superhero: {
          archetype: "gents_hero",
          animated: true,
        },
      };

  const guruSlot: ComicCharacterSlot = {
    cast: "pandit",
    emotion: "smile",
    pose: "explaining",
    mirror: true,
    superhero: {
      archetype: "senior_man_hero",
      isMentor: true,
      animated: true,
    },
  };

  const handleToggleSpeech = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      window.speechSynthesis.cancel();
      const script = [
        prologue.prologueGreeting,
        prologue.superheroOriginReason,
        prologue.positiveLeadHeading,
        ...prologue.positivePoints,
        prologue.negativeLeadHeading,
        ...prologue.negativePoints,
        prologue.specificYogas.map((y) => `${y.name}. ${y.lifeMeaning}`).join(". "),
        prologue.specificDoshas.map((d) => `${d.name}. ${d.lifeImpact}`).join(". "),
      ]
        .filter(Boolean)
        .join(" ");

      const utter = new SpeechSynthesisUtterance(script);
      utter.lang = SPEECH_LOCALE_TAG[lang] || "en-IN";
      utter.rate = 0.96;
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeaking(false);
    }
  };

  return (
    <section
      aria-label={prologue.superheroName}
      className="comic-prologue-enter space-y-4 rounded-2xl border-2 border-amber-500 bg-gradient-to-b from-slate-950 via-[#1E1B4B] to-[#3B0A14] p-4 text-white shadow-2xl sm:p-6"
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {/* Top Header: Guruji & Seeker Direct Conversation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/30 pb-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-amber-500/15 px-3 py-0.5 text-[11px] font-extrabold text-amber-200">
            <span>✦ {brandPack.brandName}</span>
            <span>•</span>
            <span>{loc.panditSpeaker} &amp; {displaySeekerName}</span>
          </div>
          <div className="text-xs font-bold text-amber-100">
            <span className="text-amber-300">{PROLOGUE_UI_LABELS.authorTag[lang]}: </span>
            <span className="font-black text-white">{prologue.superheroName}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSpeech}
            className="rounded-xl border border-amber-400/70 bg-slate-900/90 px-3 py-1.5 text-xs font-extrabold text-amber-200 transition hover:bg-amber-500/20"
          >
            {isSpeaking ? PROLOGUE_UI_LABELS.stopListenBtn[lang] : PROLOGUE_UI_LABELS.listenBtn[lang]}
          </button>
          <button
            type="button"
            onClick={onRollFreshStory}
            className="rounded-xl border border-amber-300 bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 shadow transition hover:bg-amber-300"
          >
            {PROLOGUE_UI_LABELS.freshBtn[lang]}
          </button>
        </div>
      </div>

      {/* Clear 3-Step Life-Study Journey Strip */}
      <div className="rounded-xl border border-amber-400/45 bg-slate-900/75 px-3.5 py-2.5">
        <div className="mb-1.5 text-[11px] font-black text-amber-300">
          🧭 {PROLOGUE_UI_LABELS.journeyHeading[lang]}
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 text-[11px] font-extrabold">
          <div className="rounded-lg border border-amber-300 bg-amber-400/20 px-2.5 py-1.5 text-amber-100">
            ★ {PROLOGUE_UI_LABELS.journeyStep1[lang]}
          </div>
          <div className="rounded-lg border border-indigo-400/45 bg-indigo-950/60 px-2.5 py-1.5 text-indigo-100">
            → {PROLOGUE_UI_LABELS.journeyStep2[lang]}
          </div>
          <div className="rounded-lg border border-emerald-400/45 bg-emerald-950/55 px-2.5 py-1.5 text-emerald-100">
            ↓ {PROLOGUE_UI_LABELS.journeyStep3[lang]}
          </div>
        </div>
      </div>

      {/* Category / Focus Selector Pills */}
      {book.focusChoices && book.focusChoices.length > 0 && onSelectCategory && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/30 bg-slate-900/65 px-3 py-2">
          <span className="text-[11px] font-extrabold text-amber-200">{loc.focusPrompt}</span>
          <div className="flex flex-wrap gap-1.5">
            {book.focusChoices.map((ch) => {
              const active = book.activeFocus === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectCategory(ch.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                    active
                      ? "border-amber-300 bg-amber-400 text-slate-950 shadow"
                      : "border-slate-700 bg-slate-800 text-amber-100 hover:border-amber-400"
                  }`}
                >
                  {ch.icon} {ch.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Animated Center Stage: Studio-Manga Hero Medallion + Origin Reason + Guru Zodiac */}
      <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border-2 border-amber-400/70 bg-gradient-to-br from-slate-900/90 via-indigo-950/90 to-rose-950/85 p-4 lg:grid-cols-12">
        <div className="relative flex items-center justify-center gap-3 lg:col-span-5">
          <div className="comic-aura-pulse absolute h-48 w-48 rounded-full border-2 border-amber-400/60 bg-amber-300/15" />
          <div className="relative z-10 flex items-center justify-center gap-3">
            <div className="h-44 w-44 overflow-hidden rounded-full border-[3px] border-amber-400 bg-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.45)] sm:h-48 sm:w-48">
              <ComicMangaStage
                mode="cover"
                lead={heroSlot}
                scene="auspicious-sun"
                avatara30Id={book.avatarProfile?.avatara30Id}
                animated={true}
                className="h-full w-full"
              />
            </div>
            <div className="h-44 w-28 overflow-hidden rounded-xl border-2 border-amber-400/80 bg-slate-950 shadow-xl sm:h-48 sm:w-32">
              <ComicMangaStage
                mode="panel"
                lead={guruSlot}
                scene="nakshatra-night"
                animated={true}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2.5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-amber-300 bg-amber-400 px-3 py-0.5 text-xs font-black text-slate-950">
              ★ {displaySeekerName} — {prologue.superheroName} ★
            </span>
            <span className="rounded-full border border-indigo-400/60 bg-indigo-950 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200">
              {prologue.categoryLabel}
            </span>
          </div>

          <p className="text-xs font-bold leading-relaxed text-amber-100 sm:text-sm">
            {prologue.prologueGreeting}
          </p>

          <div className="rounded-xl border border-amber-400/50 bg-[#FFFDF7] p-3 text-slate-950 shadow-md">
            <div className="text-[11px] font-black text-amber-900">
              ✨ {PROLOGUE_UI_LABELS.heroReasonTitle[lang]}
            </div>
            <p className="mt-1 text-xs font-bold leading-relaxed text-slate-900 sm:text-[13px]">
              {prologue.superheroOriginReason}
            </p>
          </div>

          {book.storyboardMeta?.monitorReport && (
            <div className="rounded-xl border border-emerald-400/55 bg-emerald-950/55 px-3 py-2 text-[11px] text-emerald-100">
              <div className="font-black text-emerald-300">
                {book.storyboardMeta.monitorReport.summaryHeadline}
              </div>
              {book.storyboardMeta.monitorReport.externalParamsMissing.length > 0 && (
                <div className="mt-0.5 text-[10.5px] font-semibold text-amber-200/95">
                  💡 {book.storyboardMeta.monitorReport.externalParamsMissing.join(" • ")}
                </div>
              )}
            </div>
          )}

          <p className="text-[11.5px] font-semibold leading-relaxed text-slate-200">
            {prologue.storyThemeOverview}
          </p>
        </div>
      </div>

      {/* Positive First -> Honest Negative Challenges Second */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 1. POSITIVE HIGHLIGHTS FIRST */}
        <div className="rounded-xl border-2 border-emerald-400/70 bg-emerald-950/60 p-3.5 shadow">
          <h4 className="text-xs font-black text-emerald-300 sm:text-sm">
            ✅ {prologue.positiveLeadHeading}
          </h4>
          <ul className="mt-2 space-y-2">
            {prologue.positivePoints.map((pt, idx) => (
              <li
                key={`pos-${idx}`}
                className="rounded-lg border border-emerald-500/40 bg-white/95 px-3 py-2 text-xs font-bold leading-relaxed text-emerald-950"
              >
                ✦ {pt}
              </li>
            ))}
          </ul>
        </div>

        {/* 2. HONEST NEGATIVE / CHALLENGE AREAS SECOND */}
        <div className="rounded-xl border-2 border-rose-400/70 bg-rose-950/60 p-3.5 shadow">
          <h4 className="text-xs font-black text-rose-200 sm:text-sm">
            ⚠ {prologue.negativeLeadHeading}
          </h4>
          <ul className="mt-2 space-y-2">
            {prologue.negativePoints.map((pt, idx) => (
              <li
                key={`neg-${idx}`}
                className="rounded-lg border border-rose-400/40 bg-white/95 px-3 py-2 text-xs font-bold leading-relaxed text-rose-950"
              >
                • {pt}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 100% Chart-Verified Specific Yogas & Specific Doshas Panel */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* SPECIFIC YOGAS */}
        <div className="rounded-xl border-2 border-amber-400/60 bg-[#FFFDF7] p-3.5 text-slate-950">
          <h4 className="text-xs font-black text-amber-900 sm:text-sm">
            {prologue.specificYogasHeading}
          </h4>
          {prologue.specificYogas.length > 0 ? (
            <div className="mt-2 space-y-2">
              {prologue.specificYogas.map((y) => (
                <div
                  key={y.id}
                  className="rounded-lg border border-amber-300 bg-amber-50/90 px-3 py-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-black text-stone-950">
                    <span>{y.name}</span>
                    <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                      {y.planetsSummary}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold leading-snug text-stone-800">
                    {y.lifeMeaning}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs font-semibold leading-relaxed text-stone-800">
              {prologue.noMajorYogaFallbackNote}
            </p>
          )}
        </div>

        {/* SPECIFIC DOSHAS */}
        <div className="rounded-xl border-2 border-amber-400/60 bg-[#FFFDF7] p-3.5 text-slate-950">
          <h4 className="text-xs font-black text-rose-900 sm:text-sm">
            {prologue.specificDoshasHeading}
          </h4>
          {prologue.specificDoshas.length > 0 ? (
            <div className="mt-2 space-y-2">
              {prologue.specificDoshas.map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg border border-rose-300 bg-rose-50/80 px-3 py-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-black text-rose-950">
                    <span>{d.name}</span>
                    <span className="rounded bg-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-950">
                      {d.severityLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10.5px] font-bold text-rose-900">{d.technicalReason}</p>
                  <p className="mt-0.5 text-[11px] font-semibold leading-snug text-stone-800">
                    {d.lifeImpact}
                  </p>
                  <div className="mt-1 rounded bg-white/90 px-2 py-1 text-[10.5px] font-bold text-emerald-900">
                    🛡️ {d.practicalRemedy}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          <div className="mt-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-950">
            {prologue.clearedDoshasSummary}
          </div>
        </div>
      </div>

      {/* Prominent Enter Animated Comic CTA */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => {
            if (isSpeaking && typeof window !== "undefined" && "speechSynthesis" in window) {
              try {
                window.speechSynthesis.cancel();
              } catch {
                // Ignore
              }
              setIsSpeaking(false);
            }
            onEnterComic();
          }}
          className="w-full rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 px-6 py-3.5 text-sm font-black text-slate-950 shadow-[0_6px_24px_rgba(251,191,36,0.45)] transition hover:scale-[1.01] hover:brightness-105 sm:w-auto sm:text-base"
        >
          {prologue.enterComicCta}
        </button>
      </div>
    </section>
  );
};

export default ComicNarrationPrologue;
