import React, { useEffect, useMemo, useState } from "react";
import type { AyanamsaModel, KundliInput, KundliOutput } from "../core/AstroTypes";
import { buildAstrologyDataJSON } from "./astrologyEngineWrapper";
import { buildCharacterDNA, resolvePaintedAvatarAssetDir } from "./characterDna";
import { deriveKundaliHeroIdentity } from "./heroIdentityService";
import { fetchComicPreviewCover, type ComicCoverPreviewResult } from "./comicStreamClient";
import { DEFAULT_COMIC_EDITION_PAGES, type AstrologyDataJSON, type ComicEditionPages, type SupportedComicLanguage } from "./schemas";
import { pick7, toNativeDigits7L, type SevenLang } from "../services/sampoornaMaster25Locale7L";

const PREVIEW_COPY_7L: Record<
  SevenLang,
  {
    badge: string;
    page1Tab: string;
    page2Tab: string;
    lockedTitle: string;
    lockedCta: string;
    teaseSubtitle: string;
    masthead: string;
  }
> = {
  kn: {
    badge: "೩೭-ಪುಟಗಳ ಗ್ರಾಫಿಕ್ ಕಾದಂಬರಿ ಮುನ್ನೋಟ",
    page1Tab: "ಪುಟ ೧: ಹೀರೋ ಕವರ್",
    page2Tab: "ಪುಟ ೨: ಅಧ್ಯಾಯ ೧ 🔒",
    lockedTitle: "ಸಂಪೂರ್ಣ ೩೭-ಪುಟಗಳ ಕಾಮಿಕ್ PDF ಅನ್‌ಲಾಕ್ ಮಾಡಿ",
    lockedCta: "ಪೂರ್ತಿ ಕಾಮಿಕ್ ಪಡೆಯಿರಿ",
    teaseSubtitle: "ನಿಮ್ಮ ಲಗ್ನ ಮತ್ತು ದಶಾ ರಹಸ್ಯದ ಮೊದಲ ಅಧ್ಯಾಯ...",
    masthead: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
  },
  hi: {
    badge: "३७-पृष्ठ ग्राफ़िक कथा झलक",
    page1Tab: "पृष्ठ १: हीरो कवर",
    page2Tab: "पृष्ठ २: अध्याय १ 🔒",
    lockedTitle: "पूरा ३७-पृष्ठ कलेक्टर कॉमिक अनलॉक करें",
    lockedCta: "कॉमिक अनलॉक करें",
    teaseSubtitle: "आपके लग्न व वर्तमान महादशा का प्रथम रहस्य...",
    masthead: "बग्गोण पंचांग",
  },
  mr: {
    badge: "३७ पानांची चित्रकथा झलक",
    page1Tab: "पान १: हीरो कव्हर",
    page2Tab: "पान २: अध्याय १ 🔒",
    lockedTitle: "संपूर्ण ३७ पानांची कॉमिक PDF अनलॉक करा",
    lockedCta: "कॉमिक अनलॉक करा",
    teaseSubtitle: "तुमच्या लग्न आणि दशेचा पहिला अध्याय...",
    masthead: "बग्गोण पंचांग",
  },
  ta: {
    badge: "37-பக்க கிராபிக் கதை முன்னோட்டம்",
    page1Tab: "பக்கம் 1: ஹீரோ அட்டை",
    page2Tab: "பக்கம் 2: அத்தியாயம் 1 🔒",
    lockedTitle: "முழு 37-பக்க காமிக் PDF-ஐ திறக்கவும்",
    lockedCta: "காமிக் திறக்கவும்",
    teaseSubtitle: "உங்கள் லக்னம் மற்றும் தசா ரகசியத்தின் முதல் அத்தியாயம்...",
    masthead: "பக்கோண பஞ்சாங்கம்",
  },
  te: {
    badge: "37-పేజీల గ్రాఫిక్ కథ ప్రివ్యూ",
    page1Tab: "పేజీ 1: హీరో కవర్",
    page2Tab: "పేజీ 2: అధ్యాయం 1 🔒",
    lockedTitle: "పూర్తి 37-పేజీల కామిక్ PDF అన్‌లాక్ చేయండి",
    lockedCta: "కామిక్ అన్‌లాక్ చేయండి",
    teaseSubtitle: "మీ లగ్నం మరియు మహాదశ మొదటి అధ్యాయ రహస్యం...",
    masthead: "బగ్గోణ పంచాంగం",
  },
  ml: {
    badge: "37-പേജ് ഗ്രാഫിക് നോവൽ പ്രിവ്യൂ",
    page1Tab: "പേജ് 1: ഹീറോ കവർ",
    page2Tab: "പേജ് 2: അധ്യായം 1 🔒",
    lockedTitle: "പൂർണ്ണ 37-പേജ് കോമിക് PDF അൺലോക്ക് ചെയ്യൂ",
    lockedCta: "കോമിക് തുറക്കൂ",
    teaseSubtitle: "നിങ്ങളുടെ ലഗ്നവും ദശാ രഹസ്യവും...",
    masthead: "ബഗ്ഗോണ പഞ്ചാംഗം",
  },
  en: {
    badge: "37-PAGE GRAPHIC NOVEL PREVIEW",
    page1Tab: "Page 1: Hero Cover",
    page2Tab: "Page 2: Chapter 1 Teaser",
    lockedTitle: "Unlock All 37 Collector's Pages + Family Gift QR",
    lockedCta: "Unlock Full Comic PDF",
    teaseSubtitle: "Chapter 1 opens inside your active planetary sky...",
    masthead: "BAGGONA PANCHANGA",
  },
};

export interface ComicPreviewFlipCardProps {
  astrology?: AstrologyDataJSON;
  kundliInput?: KundliInput;
  kundliOutput?: KundliOutput;
  ayanamsaModel?: AyanamsaModel;
  birthPlace?: string;
  language: SupportedComicLanguage | string;
  apiKey?: string;
  isPaywallLocked?: boolean;
  onUnlockClick?: () => void;
  compact?: boolean;
  editionPages?: ComicEditionPages;
}

export const ComicPreviewFlipCard: React.FC<ComicPreviewFlipCardProps> = ({
  astrology: passedAstrology,
  kundliInput,
  kundliOutput,
  ayanamsaModel = "lahiri",
  birthPlace,
  language,
  apiKey = "",
  isPaywallLocked = true,
  onUnlockClick,
  compact = false,
  editionPages = DEFAULT_COMIC_EDITION_PAGES,
}) => {
  const safeLang = (["kn", "hi", "en", "ta", "te", "ml", "mr"].includes(language) ? language : "en") as SupportedComicLanguage;
  const copyRaw = pick7(PREVIEW_COPY_7L, safeLang);
  const nativePages = toNativeDigits7L(editionPages, safeLang);
  const copy = {
    ...copyRaw,
    badge: copyRaw.badge.replace(/37|೩೭|३७/g, nativePages),
    lockedTitle: copyRaw.lockedTitle.replace(/37|೩೭|३७/g, nativePages),
  };
  const [activeSide, setActiveSide] = useState<"cover" | "page2">("cover");
  const [livePreview, setLivePreview] = useState<ComicCoverPreviewResult | null>(null);

  const astrology = useMemo(() => {
    if (passedAstrology) return passedAstrology;
    if (!kundliInput) return null;
    try {
      return buildAstrologyDataJSON({
        input: kundliInput,
        kundli: kundliOutput,
        language: safeLang,
        birthPlace,
        ayanamsaModel,
      });
    } catch {
      return null;
    }
  }, [passedAstrology, kundliInput, kundliOutput, safeLang, birthPlace, ayanamsaModel]);

  const fallbackDna = useMemo(() => {
    if (!astrology) return null;
    const identity = deriveKundaliHeroIdentity(astrology);
    return buildCharacterDNA({
      astrology,
      heroTitle: identity.heroAlias,
      sessionEntropySeed: "preview",
    });
  }, [astrology]);

  const fallbackCoverSrc = useMemo(() => {
    if (!astrology) return "";
    const resolved = resolvePaintedAvatarAssetDir(
      astrology.user.age,
      astrology.user.gender,
      `${astrology.user.rawName}|${astrology.user.birthDate}`
    );
    // `anjali.webp` exists across ALL 36 avatar folders (unlike `cover.webp` which 404s on 17/36 folders)
    return `/comic_art/avatars/${resolved.avatarDir}/anjali.webp`;
  }, [astrology]);

  const fallbackPage2Src = useMemo(() => {
    if (!astrology) return "";
    const resolved = resolvePaintedAvatarAssetDir(
      astrology.user.age,
      astrology.user.gender,
      `${astrology.user.rawName}|${astrology.user.birthDate}`
    );
    return `/comic_art/avatars/${resolved.avatarDir}/thinking.webp`;
  }, [astrology]);

  useEffect(() => {
    if (!astrology || typeof window === "undefined" || typeof fetch !== "function") return;
    let cancelled = false;
    fetchComicPreviewCover({ astrology })
      .then((res) => {
        if (!cancelled) setLivePreview(res);
      })
      .catch(() => {
        // Non-blocking: graceful fallback preview card renders immediately from AstrologyDataJSON
      });
    return () => {
      cancelled = true;
    };
  }, [astrology]);

  if (!astrology || !fallbackDna) return null;

  const coverSrc = livePreview?.page1CoverDataUrl || fallbackCoverSrc;
  const page2Src = livePreview?.page2PreviewDataUrl || fallbackPage2Src;
  const heroTitle = livePreview?.heroTitle || fallbackDna.heroTitle;

  return (
    <div className="rounded-2xl border-2 border-slate-900 bg-[#FDF8EE] text-slate-900 shadow-[5px_5px_0_#0f172a] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-amber-300 border-b-2 border-slate-900">
        <div className="flex items-center gap-1.5 text-xs font-black text-slate-950">
          <span aria-hidden="true">✨</span>
          <span>{copy.badge}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveSide("cover")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black border-2 border-slate-900 transition-colors ${
              activeSide === "cover" ? "bg-slate-900 text-amber-300" : "bg-white text-slate-900 hover:bg-amber-50"
            }`}
          >
            <span aria-hidden="true">👁</span>
            <span>{copy.page1Tab}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSide("page2")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black border-2 border-slate-900 transition-colors ${
              activeSide === "page2" ? "bg-slate-900 text-amber-300" : "bg-white text-slate-900 hover:bg-amber-50"
            }`}
          >
            <span aria-hidden="true">📖</span>
            <span>{copy.page2Tab}</span>
          </button>
        </div>
      </div>

      <div className={`p-3.5 ${compact ? "grid grid-cols-1 sm:grid-cols-[155px_1fr]" : "grid grid-cols-1 sm:grid-cols-[200px_1fr]"} gap-4 items-center`}>
        {/* Interactive Comic Page 1 / Blurred Page 2 Frame */}
        <div className="relative mx-auto sm:mx-0 w-full max-w-[190px] aspect-[3/4] rounded-xl border-3 border-slate-900 overflow-hidden bg-slate-900 shadow-[4px_4px_0_#0f172a]">
          {activeSide === "cover" ? (
            <>
              <img
                src={coverSrc}
                alt={heroTitle}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (fallbackCoverSrc && img.src !== fallbackCoverSrc && !img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = "1";
                    img.src = fallbackCoverSrc;
                  }
                }}
                className="w-full h-full object-cover object-top"
              />
              {!livePreview?.page1CoverDataUrl && (
                <>
                  <div className="absolute inset-x-0 top-0 p-2 bg-gradient-to-b from-slate-950/90 to-transparent text-center">
                    <div className="inline-block bg-amber-400 border border-slate-900 px-2 py-0.5 text-[9px] font-black text-slate-950">
                      {copy.masthead}
                    </div>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent text-center">
                    <div className="text-xs font-black text-amber-300 truncate">{astrology.user.name}</div>
                    <div className="text-[10px] font-bold text-white truncate">{heroTitle}</div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="relative w-full h-full bg-[#FDF8EE]">
              <img
                src={page2Src}
                alt="Page 2 Teaser"
                className={`w-full h-full object-cover object-top transition-all ${
                  isPaywallLocked ? "blur-[5px] scale-105 brightness-75" : ""
                }`}
              />
              {isPaywallLocked && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-slate-950/55 backdrop-blur-[2px]">
                  <div className="w-10 h-10 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center mb-2 shadow-lg text-base">
                    🔒
                  </div>
                  <p className="text-[11px] font-black text-white leading-snug mb-2">
                    {copy.lockedTitle}
                  </p>
                  {onUnlockClick && (
                    <button
                      type="button"
                      onClick={onUnlockClick}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black border-2 border-slate-900"
                    >
                      {copy.lockedCta}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Verified Chart Snapshot & Chapter 1 Teaser */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-slate-900 text-[11px] font-extrabold">
              {astrology.kundali.lagna}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-slate-900 text-[11px] font-extrabold">
              {astrology.kundali.chandraRashi}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-slate-900 text-[11px] font-extrabold">
              {astrology.kundali.nakshatra}
            </span>
          </div>

          <div className="rounded-xl border-2 border-slate-900 bg-[#FFF3CD] p-3 text-xs font-bold text-slate-900 leading-relaxed">
            {livePreview?.page2TeaserLines?.[0] || copy.teaseSubtitle}
          </div>

          <div className="text-[11px] text-slate-700 font-semibold leading-snug">
            {astrology.timing.dashaTimeline.currentMahadasha.localizedPlanet} • {astrology.timing.dashaTimeline.currentBhukti.localizedPlanet} —{" "}
            {astrology.analysis.yogiPlanet}
          </div>
        </div>
      </div>
    </div>
  );
};
