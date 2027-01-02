/**
 * Baggona Panchanga — Ultra-Clean YouTube Shorts / Instagram Reels Bhavishya Viewer
 *
 * Design Principles (Zero Clutter, 60fps Native Scrolling):
 * - Native CSS `snap-y snap-mandatory` scrolling: scroll/swipe UP → next chapter, DOWN → previous!
 * - Rule of 3 per reel slide: subtle chapter label + editorial serif heading + ONE glowing focal
 *   spoken line (Spotify Lyrics / YouTube Shorts style).
 * - Full 100% verbatim chapter text & extra controls (Express/Full, Speed, Tanpura, Voice ID) live
 *   inside sleek slide-up sheets so the reel canvas stays serene, spacious, and clutter-free!
 * - Supports all 7 languages (`kn`, `hi`, `te`, `ta`, `ml`, `mr`, `en`) — translates `ml`/`mr`
 *   losslessly from exact Premium PDF V1 output via `localizeStoryDeckIfNeeded`.
 * - Strict `isPublicStandalone` lock hides Voice Studio, Voice switcher, PDF download, and Close.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import type { BhavishyaV1Payload } from "../premiumPdf/bhavishyaV1Service";
import {
  DEFAULT_MASTER_CLOUD_VOICE,
  getActiveSelectedVoiceId,
  getCloudVoiceById,
  listCloudPriestVoices,
  setActiveSelectedVoiceId,
  type CloudPriestVoiceProfile
} from "../audio/priestVoiceCloudService";
import {
  buildBhavishyaStoryDeck,
  localizeStoryDeckIfNeeded
} from "./bhavishyaStoryAdapter";
import { STORY_UI_LOCALE, normalizeStoryLang } from "./bhavishyaStoryLocale";
import type { StoryCard, StoryCardKind, StoryDeck, StoryMode } from "./bhavishyaStoryTypes";
import {
  getVisibleSentences,
  useStoryAudioController
} from "./useStoryAudioController";
import {
  ReelsDynamic3DBackdrop,
  resolveReelBackdropTheme,
  type ReelsThemePreset
} from "./ReelsDynamic3DBackdrop";
import {
  deriveStableReelId,
  type BhavishyaReelsSeed
} from "./bhavishyaReelsToken";
import {
  MAX_REELS_BONUS_QUESTIONS,
  getReelsBonusState,
  type ReelsBonusRecord
} from "./reelsBonusDbService";
import { ReelsBonusModal } from "./ReelsBonusModal";
import {
  REELS_EXTRA_I18N,
  localizeProperNameForReels
} from "./reelsLocalization";

export interface BhavishyaAudioStoryPlayerProps {
  isOpen: boolean;
  payload: BhavishyaV1Payload | null;
  language: string;
  gender?: string;
  ageYears?: number;
  initialVoiceId?: string;
  reelId?: string;
  priestName?: string;
  seed?: BhavishyaReelsSeed;
  geminiApiKey?: string;
  isPublicStandalone?: boolean;
  isApproximateTime?: boolean;
  autoPlayOnOpen?: boolean;
  onReplayIntro?: () => void;
  onClose: () => void;
  onDownloadPdf?: () => void;
}

const SPEED_STEPS = [0.85, 1.0, 1.25, 1.5];

const SLIDE_GRADIENTS: Record<StoryCardKind, string> = {
  intro: "from-[#281A06] via-[#17120A] to-[#0A0908]",
  soul_mirror: "from-[#1A1C3B] via-[#121329] to-[#080914]",
  narrative: "from-[#2A1D0D] via-[#19130D] to-[#0B0908]",
  secret_reveal: "from-[#30101D] via-[#1B0A12] to-[#0A0508]",
  yoga: "from-[#332205] via-[#1F1606] to-[#0B0804]",
  dosha_flip: "from-[#0E2922] via-[#0B1C18] to-[#060E0C]",
  gochara: "from-[#0F2138] via-[#0B1524] to-[#060A12]",
  timeline_month: "from-[#2B1B09] via-[#191108] to-[#0B0805]",
  compass: "from-[#162236] via-[#0E1624] to-[#060A12]",
  prescriptions: "from-[#2E1F07] via-[#1C1406] to-[#0B0803]",
  ashirvada: "from-[#3B1010] via-[#210909] to-[#0D0404]"
};

export const BhavishyaAudioStoryPlayer: React.FC<BhavishyaAudioStoryPlayerProps> = ({
  isOpen,
  payload,
  language,
  gender,
  ageYears,
  initialVoiceId,
  reelId,
  priestName,
  seed,
  geminiApiKey,
  isPublicStandalone = false,
  isApproximateTime = false,
  autoPlayOnOpen = false,
  onReplayIntro,
  onClose,
  onDownloadPdf
}) => {
  const storyLang = normalizeStoryLang(language);
  const ui = STORY_UI_LOCALE[storyLang] || STORY_UI_LOCALE.en;
  const extraUi = REELS_EXTRA_I18N[storyLang] || REELS_EXTRA_I18N.en;
  const localizedPriestName = useMemo(
    () => localizeProperNameForReels(priestName || seed?.priestName, storyLang, "priest"),
    [priestName, seed?.priestName, storyLang]
  );

  const [mode, setMode] = useState<StoryMode>("full");
  const [themePreset, setThemePreset] = useState<ReelsThemePreset>("auto");
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const effectiveAge = ageYears ?? payload?.ageYears ?? 30;
  const [voices, setVoices] = useState<CloudPriestVoiceProfile[]>([DEFAULT_MASTER_CLOUD_VOICE]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(
    initialVoiceId || getActiveSelectedVoiceId()
  );
  const [localizedDeck, setLocalizedDeck] = useState<StoryDeck | null>(null);
  const [translating, setTranslating] = useState<boolean>(false);
  const [flippedCardIds, setFlippedCardIds] = useState<Record<string, boolean>>({});
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [activeSheet, setActiveSheet] = useState<"none" | "read_full" | "options" | "bonus">("none");
  const [hasScrolledOnce, setHasScrolledOnce] = useState<boolean>(false);

  // Bonus 2-Question DB-backed state
  const [bonusState, setBonusState] = useState<ReelsBonusRecord | null>(null);
  const [showBonusPrompt, setShowBonusPrompt] = useState<boolean>(false);
  const bonusPromptShownRef = useRef<boolean>(false);

  const effectiveReelId = useMemo(() => {
    if (reelId && reelId.trim()) return reelId.trim();
    if (seed) return deriveStableReelId(seed);
    return deriveStableReelId({
      name: payload?.translations.nameValue || "devotee",
      dob: payload?.translations.dobValue || "1990-01-01",
      timeHm: "09:00",
      place: "Gokarna",
      lat: 14.55,
      lng: 74.32,
      lang: storyLang
    });
  }, [reelId, seed, payload?.translations.nameValue, payload?.translations.dobValue, storyLang]);

  const effectiveBonusSeed: BhavishyaReelsSeed = useMemo(() => {
    if (seed) {
      return {
        ...seed,
        reelId: effectiveReelId,
        lang: storyLang,
        priestName: localizedPriestName
      };
    }
    return {
      reelId: effectiveReelId,
      name: payload?.translations.nameValue || "Devotee",
      priestName: localizedPriestName,
      dob: "1991-09-16",
      timeHm: "09:00",
      timePrecision: isApproximateTime ? "morning" : "exact",
      gender: String(gender || "").toLowerCase().startsWith("f") ? "F" : "M",
      lang: storyLang,
      lat: 14.5479,
      lng: 74.3188,
      place: "Gokarna",
      voiceId: selectedVoiceId
    };
  }, [seed, effectiveReelId, storyLang, localizedPriestName, payload?.translations.nameValue, isApproximateTime, gender, selectedVoiceId]);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLElement | null>>([]);
  const sheetSentenceRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const autoPlayedRef = useRef<boolean>(false);
  const programScrollRef = useRef<boolean>(false);
  const cardIndexRef = useRef<number>(0);

  const baseDeck = useMemo(() => {
    if (!payload) return null;
    return buildBhavishyaStoryDeck(payload, storyLang, localizedPriestName);
  }, [payload, storyLang, localizedPriestName]);

  // Translate cleanly for Malayalam (ml) / Marathi (mr) while keeping V1 files untouched
  // Do NOT flash untranslated English baseDeck while Marathi/Malayalam translation is running!
  useEffect(() => {
    if (!baseDeck) {
      setLocalizedDeck(null);
      return;
    }
    if (storyLang !== "ml" && storyLang !== "mr") {
      setLocalizedDeck(baseDeck);
      setTranslating(false);
      return;
    }
    let cancelled = false;
    const abortCtrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    setTranslating(true);

    // Hard UI safety watchdog (30s max): matches 28s translation deadline so rich Marathi details complete!
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        abortCtrl?.abort();
        setTranslating(false);
      }
    }, 30000);

    void localizeStoryDeckIfNeeded(baseDeck, storyLang, undefined, {
      priestName: localizedPriestName,
      lagna: payload?.translations.lagnaValue,
      moonRashi: payload?.translations.moonValue,
      nakshatra: payload?.translations.nakshatraValue,
      dasha: payload?.translations.dashaPlanetValue,
      bhukti: payload?.translations.bhuktiPlanetValue,
      geminiApiKey,
      signal: abortCtrl?.signal
    })
      .then((res) => {
        if (!cancelled) setLocalizedDeck(res);
      })
      .catch(() => {
        if (!cancelled) setLocalizedDeck(baseDeck);
      })
      .finally(() => {
        window.clearTimeout(safetyTimer);
        if (!cancelled) setTranslating(false);
      });
    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      abortCtrl?.abort();
    };
  }, [baseDeck, storyLang, localizedPriestName, payload?.translations.lagnaValue, payload?.translations.moonValue, payload?.translations.nakshatraValue, payload?.translations.dashaPlanetValue, payload?.translations.bhuktiPlanetValue, geminiApiKey]);

  // Authoritative Firestore check for bonus 2-question count when Reels player opens
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void getReelsBonusState(effectiveReelId).then((rec) => {
      if (!cancelled) setBonusState(rec);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, effectiveReelId]);

  const deck = storyLang === "ml" || storyLang === "mr" ? localizedDeck : localizedDeck || baseDeck;
  const cards = deck?.cards || [];

  const devoteeKey = useMemo(() => {
    const nm = deck?.devoteeName || "devotee";
    return `${nm.toLowerCase().replace(/\s+/g, "_")}_${storyLang}`;
  }, [deck?.devoteeName, storyLang]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void listCloudPriestVoices().then((list) => {
      if (!active) return;
      setVoices(list);
      const targetId = initialVoiceId || getActiveSelectedVoiceId();
      if (targetId) setSelectedVoiceId(targetId);
    });
    return () => {
      active = false;
    };
  }, [isOpen, initialVoiceId]);

  const activeProfile = useMemo(
    () => getCloudVoiceById(selectedVoiceId, voices),
    [selectedVoiceId, voices]
  );

  const scrollToSlide = (idx: number, smooth = true) => {
    const target = slideRefs.current[idx];
    if (!target || typeof target.scrollIntoView !== "function") return;
    programScrollRef.current = true;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    window.setTimeout(() => {
      programScrollRef.current = false;
    }, 450);
  };

  const controller = useStoryAudioController({
    cards,
    language: storyLang,
    voiceProfile: activeProfile,
    mode,
    devoteeKey,
    onCardAdvance: (nextIdx) => {
      scrollToSlide(nextIdx, true);
    }
  });

  // Auto-start playback right when entering from 3D Warp Intro ("Start Reels")
  useEffect(() => {
    if (isOpen && autoPlayOnOpen && cards.length > 0 && !autoPlayedRef.current) {
      autoPlayedRef.current = true;
      controller.play(0, 0);
    }
    if (!isOpen) {
      autoPlayedRef.current = false;
      controller.pause();
    }
  }, [isOpen, autoPlayOnOpen, cards.length]);

  // Smooth YouTube Shorts IntersectionObserver snap-sync
  cardIndexRef.current = controller.cardIndex;
  useEffect(() => {
    if (!isOpen || !feedRef.current || typeof IntersectionObserver === "undefined") return;
    const root = feedRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            const idx = Number((entry.target as HTMLElement).dataset.slideIdx);
            if (!Number.isNaN(idx) && idx !== cardIndexRef.current) {
              if (idx > 0) setHasScrolledOnce(true);
              if (!programScrollRef.current) {
                controller.jumpToCard(idx);
              }
            }
          }
        }
      },
      { root, threshold: [0.65] }
    );
    slideRefs.current.forEach((el) => {
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [isOpen, cards.length]);

  // Keyboard YouTube Shorts navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (activeSheet !== "none") {
        if (e.key === "Escape") setActiveSheet("none");
        return;
      }
      if (e.key === "Escape" && !isPublicStandalone) {
        controller.pause();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = Math.min(cards.length - 1, controller.cardIndex + 1);
        setHasScrolledOnce(true);
        scrollToSlide(next, true);
        controller.jumpToCard(next);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = Math.max(0, controller.cardIndex - 1);
        scrollToSlide(prev, true);
        controller.jumpToCard(prev);
      } else if (e.key === " ") {
        e.preventDefault();
        if (controller.isPlaying) controller.pause();
        else controller.play();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, activeSheet, isPublicStandalone, cards.length, controller.cardIndex, controller.isPlaying]);

  // Lock background page scroll while full-screen Reels overlay is open (called before early return!)
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  // Auto-scroll active sentence smoothly inside the open Read Full Chapter sheet
  useEffect(() => {
    if (activeSheet !== "read_full") return;
    const el = sheetSentenceRefs.current[controller.sentenceIndex];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeSheet, controller.sentenceIndex]);

  // Pop out the Bonus 2-Question invitation once after reaching slide 2 (or final slide) while < 2 used
  const bonusRemaining = Math.max(0, MAX_REELS_BONUS_QUESTIONS - (bonusState?.questionsAsked ?? 0));
  useEffect(() => {
    if (!isOpen || activeSheet !== "none" || bonusPromptShownRef.current) return;
    if (!bonusState || bonusState.questionsAsked >= MAX_REELS_BONUS_QUESTIONS) return;
    const triggerSlide = Math.min(2, Math.max(0, cards.length - 1));
    if (cards.length > 0 && controller.cardIndex >= triggerSlide) {
      bonusPromptShownRef.current = true;
      setShowBonusPrompt(true);
    }
  }, [isOpen, activeSheet, bonusState, controller.cardIndex, cards.length]);

  // Show pure localized preparing screen for mr/ml while initial batch translation completes (zero English flash!)
  if (isOpen && payload && (storyLang === "ml" || storyLang === "mr") && !localizedDeck) {
    const waitNode = (
      <div
        role="dialog"
        aria-modal="true"
        data-testid="bhavishya-audio-story-translating"
        className="fixed inset-0 m-0 h-[100dvh] w-screen z-[99999] flex flex-col items-center justify-center bg-[#090B15] text-[#FFF3C4] px-6 text-center font-sanctuary-body space-y-4"
      >
        <div className="h-12 w-12 rounded-full border-4 border-[#D4AF37]/30 border-t-[#FFE28A] animate-spin" />
        <p className="font-sanctuary-display text-lg font-bold">{extraUi.preparingFullLang}</p>
        <p className="text-xs text-amber-200/75">🙏 {localizedPriestName}</p>
      </div>
    );
    return typeof document !== "undefined" && document.body
      ? createPortal(waitNode, document.body)
      : waitNode;
  }

  if (!isOpen || !payload || !deck || cards.length === 0) return null;

  const currentCard = cards[controller.cardIndex] || cards[0]!;
  const progressPct = ((controller.cardIndex + 1) / Math.max(1, cards.length)) * 100;

  const handleShareCard = (card: StoryCard) => {
    const snippet = [
      `॥ Baggona Panchanga — ${deck.devoteeName} ॥`,
      `${card.icon} ${card.heading}`,
      card.sentences.slice(0, 2).map((s) => s.text).join(" "),
      card.remedyText ? `✨ ${card.remedyText.slice(0, 180)}` : "",
      "https://baggonapanchanga.com"
    ]
      .filter(Boolean)
      .join("\n\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(snippet)}`, "_blank", "noopener,noreferrer");
  };

  const handleVoiceChange = (nextId: string) => {
    setSelectedVoiceId(nextId);
    setActiveSelectedVoiceId(nextId);
    if (controller.isPlaying) controller.pause();
  };

  const cycleSpeed = () => {
    const idx = SPEED_STEPS.indexOf(controller.speed);
    controller.setSpeed(SPEED_STEPS[(idx + 1) % SPEED_STEPS.length]!);
  };

  const playerNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.modalTitle}
      data-testid="bhavishya-audio-story-player"
      className="fixed inset-0 m-0 h-[100dvh] w-screen z-[99999] flex items-center justify-center bg-[#06070D] font-sanctuary-body overflow-hidden"
    >
      {/* Subtle Ambient Aura Behind Desktop 9:16 Column */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute inset-0 opacity-35"
        style={{
          background:
            "radial-gradient(circle at 25% 30%, #4E340B 0%, transparent 45%), radial-gradient(circle at 75% 70%, #1C2747 0%, transparent 45%)"
        }}
      />

      {/* Full-Height Edge-to-Edge 9:16 Reels Viewport (Zero Top/Bottom Gap!) */}
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x: -ny * 5.2, y: nx * 5.8 });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative h-full w-full sm:w-[440px] sm:max-w-full sm:border-x sm:border-white/10 sm:shadow-[0_0_90px_rgba(0,0,0,0.9)] overflow-hidden bg-[#0A0908] text-white"
      >
        {/* Hairline 2px Continuous Top Progress Line */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 z-30 h-[3px] bg-white/15">
          <div
            className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFF0B5] to-[#D4AF37] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Minimal Whisper-Quiet Top Bar */}
        <div className="pointer-events-none absolute top-3 left-4 right-4 z-30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F4CE63] shrink-0" />
            <span className="text-xs font-semibold tracking-wide text-white/90 truncate drop-shadow">
              {deck.devoteeName}
            </span>
            {isApproximateTime && (
              <span className="rounded-full bg-black/40 border border-amber-300/35 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200 shrink-0">
                ~
              </span>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <span className="rounded-full bg-black/35 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono text-white/85">
              {controller.cardIndex + 1}/{cards.length}
            </span>
            {onReplayIntro && (
              <button
                type="button"
                onClick={() => {
                  controller.pause();
                  onReplayIntro();
                }}
                aria-label={extraUi.replayIntroAria}
                className="h-7 w-7 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md text-xs text-amber-200 flex items-center justify-center cursor-pointer"
              >
                ↻
              </button>
            )}
            {!isPublicStandalone && (
              <button
                type="button"
                onClick={() => {
                  controller.pause();
                  onClose();
                }}
                data-testid="close-audio-story-btn"
                aria-label={ui.closeLabel}
                className="h-7 w-7 rounded-full bg-black/40 hover:bg-white/20 backdrop-blur-md text-xs text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Translating Subtle Pill (only during ml/mr translation) */}
        {translating && (
          <div className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 z-30 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[10px] font-semibold text-amber-200">
            ✦ {ui.translatingLabel}
          </div>
        )}

        {/* Native Smooth Scroll-Snap Vertical Reels Feed */}
        <div
          ref={feedRef}
          data-testid="reels-scroll-feed"
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card, cIdx) => {
            const visibleSentences = getVisibleSentences(card, mode);
            const isActiveCard = cIdx === controller.cardIndex;
            const activeSIdx = isActiveCard
              ? Math.min(controller.sentenceIndex, Math.max(0, visibleSentences.length - 1))
              : 0;
            const prevLine = activeSIdx > 0 ? visibleSentences[activeSIdx - 1]?.text : undefined;
            const currentLine = visibleSentences[activeSIdx]?.text || "";
            const nextLine =
              activeSIdx + 1 < visibleSentences.length
                ? visibleSentences[activeSIdx + 1]?.text
                : undefined;

            const isFlipped = Boolean(flippedCardIds[card.id]);
            const isSecretLocked =
              card.kind === "secret_reveal" && !revealedCardIds[card.id];
            const grad = SLIDE_GRADIENTS[card.kind] || SLIDE_GRADIENTS.narrative;
            const backdropTheme = resolveReelBackdropTheme({
              kind: card.kind,
              gender,
              ageYears: effectiveAge,
              preset: themePreset,
              slideIndex: cIdx
            });

            return (
              <section
                key={card.id}
                ref={(el) => {
                  slideRefs.current[cIdx] = el;
                }}
                data-slide-idx={cIdx}
                className={`relative h-full w-full shrink-0 snap-start snap-always bg-gradient-to-b ${grad} flex flex-col items-start justify-center px-6 pr-20 pt-20 pb-24 overflow-hidden`}
              >
                {/* Interactive Bespoke 3D CGI Backdrop (Gender × Age × Category + Parallax Tilt) */}
                <ReelsDynamic3DBackdrop
                  theme={backdropTheme}
                  tiltX={tilt.x}
                  tiltY={tilt.y}
                  isActive={isActiveCard}
                />

                <div className="relative z-10 w-full space-y-6">
                  {/* Quiet Eyebrow + Punchy Single-Line Personalized Hook Headline */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F4CE63]/90 flex items-center gap-1.5">
                      <span>{card.icon}</span>
                      <span className="truncate">{card.chapterTitle}</span>
                    </p>
                    <h2
                      data-testid="reel-hook-headline"
                      className="font-sanctuary-display text-[23px] sm:text-[26px] font-bold text-[#FFF9E8] leading-[1.28] tracking-tight"
                    >
                      {card.heading}
                    </h2>
                  </div>

                  {/* Clean Hairline Panchabhuta Bars (Soul Mirror only — pure localized script!) */}
                  {card.metricBars && card.metricBars.length > 0 && (
                    <div className="grid grid-cols-2 gap-x-5 gap-y-3 pt-1">
                      {card.metricBars.map((bar) => (
                        <div key={bar.label} className="space-y-1">
                          <div className="flex justify-between text-xs text-white/85 font-semibold">
                            <span>{bar.label}</span>
                            <span className="font-mono text-[#FFE59A]">{bar.percent}%</span>
                          </div>
                          <div className="h-[3px] rounded-full bg-white/15 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.max(5, Math.min(100, bar.percent))}%` }}
                              transition={{ duration: 0.7, ease: "easeOut" }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: bar.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Minimal Verified Chart Proof Chips (Intro, Soul Mirror, Dark Secret — max 3!) */}
                  {(card.kind === "intro" || card.kind === "soul_mirror" || card.kind === "secret_reveal") &&
                    card.badges &&
                    card.badges.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {card.badges.slice(0, 3).map((b, i) => (
                        <span
                          key={`${b.label}_${i}`}
                          className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-amber-100/90"
                        >
                          {b.value}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Focal Spotlight Area: Secret Curtain OR Remedy OR Spotify-Style Karaoke Line */}
                  {isSecretLocked ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedCardIds((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] hover:bg-[#E5C454] text-[#1A1102] font-bold text-sm px-6 py-3 shadow-lg cursor-pointer transition active:scale-95"
                    >
                      🔓 {ui.revealSecret}
                    </button>
                  ) : isFlipped && card.remedyText ? (
                    <div className="space-y-2 border-l-2 border-emerald-400 pl-4">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                        {ui.remedyHeading}
                      </p>
                      <p className="text-[16px] leading-[1.65] text-emerald-50 line-clamp-6">
                        {card.remedyText}
                      </p>
                    </div>
                  ) : (
                    <div
                      onClick={() => {
                        if (controller.isPlaying) controller.pause();
                        else controller.play(cIdx, activeSIdx);
                      }}
                      className="space-y-3 cursor-pointer"
                    >
                      {prevLine && (
                        <p className="text-sm text-white/30 line-clamp-1 leading-relaxed">
                          {prevLine}
                        </p>
                      )}
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={`${card.id}_${activeSIdx}`}
                          initial={{ opacity: 0.4, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0.3, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="text-[18px] sm:text-[19px] font-medium leading-[1.65] text-[#FFFDF5]"
                        >
                          {currentLine}
                        </motion.p>
                      </AnimatePresence>
                      {nextLine && (
                        <p className="text-sm text-white/30 line-clamp-1 leading-relaxed">
                          {nextLine}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Popping-In / Popping-Out Highlighted Read Full Chapter CTA + Clear Localized Hint */}
                  {!isSecretLocked && (
                    <div className="space-y-2 pt-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {card.rawParagraphs.length > 0 && (
                          <motion.button
                            type="button"
                            data-testid="read-full-chapter-cta"
                            onClick={() => setActiveSheet("read_full")}
                            animate={{
                              scale: [1, 1.07, 1],
                              boxShadow: [
                                "0 0 0 0 rgba(212, 175, 55, 0.35)",
                                "0 0 22px 4px rgba(212, 175, 55, 0.65)",
                                "0 0 0 0 rgba(212, 175, 55, 0.35)"
                              ]
                            }}
                            transition={{
                              duration: 1.9,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                            className="rounded-full border border-[#FFE082] bg-gradient-to-r from-[#8E6508] via-[#D4AF37] to-[#8E6508] px-4 py-2 text-xs font-extrabold text-[#1A1102] cursor-pointer active:scale-95"
                          >
                            {ui.readFullCard}
                          </motion.button>
                        )}
                        {card.remedyText && (
                          <button
                            type="button"
                            onClick={() =>
                              setFlippedCardIds((prev) => ({
                                ...prev,
                                [card.id]: !prev[card.id]
                              }))
                            }
                            className="rounded-full border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 px-3.5 py-2 text-xs font-semibold text-emerald-200 cursor-pointer transition"
                          >
                            {isFlipped ? ui.flipToImpact : ui.flipToRemedy}
                          </button>
                        )}
                      </div>
                      {card.rawParagraphs.length > 0 && (
                        <p className="text-[11px] font-medium text-[#FFE59A]/90 flex items-center gap-1">
                          <span aria-hidden="true">👆</span>
                          <span>{ui.readMoreHint}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Clean 4-Button Right Rail (YouTube Shorts Ergonomics + Glowing Bonus Gift!) */}
        <div className="absolute right-3.5 bottom-20 z-30 flex flex-col items-center gap-3.5">
          <button
            type="button"
            data-testid="reels-bonus-open-btn"
            onClick={() => {
              controller.pause();
              setShowBonusPrompt(false);
              setActiveSheet("bonus");
            }}
            aria-label={extraUi.bonusModalTitle}
            className="flex flex-col items-center gap-0.5 cursor-pointer group"
          >
            <span
              className={`h-11 w-11 rounded-full flex items-center justify-center text-lg shadow-lg border transition active:scale-95 ${
                bonusRemaining > 0
                  ? "bg-gradient-to-br from-[#8E1B1B] to-[#C87D0A] border-[#FFE59A] animate-pulse"
                  : "bg-white/10 border-white/25 opacity-80"
              }`}
            >
              🎁
            </span>
            <span className="rounded-full bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-[#FFE59A] whitespace-nowrap">
              {extraUi.bonusRailLabel(bonusRemaining)}
            </span>
          </button>

          <button
            type="button"
            data-testid="story-play-pause-btn"
            onClick={() => {
              if (controller.isPlaying) controller.pause();
              else controller.play();
            }}
            aria-label={controller.isPlaying ? ui.pauseBtn : ui.playBtn}
            className="h-12 w-12 rounded-full bg-[#D4AF37] hover:bg-[#E7C658] text-[#1A1102] flex items-center justify-center text-base font-black shadow-[0_0_26px_rgba(212,175,55,0.5)] active:scale-95 transition cursor-pointer"
          >
            {controller.isLoadingAudio ? "…" : controller.isPlaying ? "❚❚" : "▶"}
          </button>

          <button
            type="button"
            onClick={() => handleShareCard(currentCard)}
            aria-label={ui.shareWhatsApp}
            className="h-10 w-10 rounded-full bg-white/10 hover:bg-emerald-600/70 backdrop-blur-md flex items-center justify-center text-base cursor-pointer transition"
          >
            📲
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet("options")}
            data-testid="reels-options-btn"
            aria-label={ui.optionsLabel}
            className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-lg font-bold text-white cursor-pointer transition"
          >
            ⋮
          </button>
        </div>

        {/* Main-Reel Transparent Audio Notice (shown only when fallback/blocked/error) */}
        {activeSheet === "none" && controller.audioNotice && (
          <div
            data-testid="reels-main-audio-notice"
            className="absolute bottom-14 left-4 right-20 z-30 flex items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-black/80 backdrop-blur-md px-3 py-1.5 text-[11px] text-amber-100 shadow-lg"
          >
            <span className="truncate">
              {controller.audioStatus === "fallback" ? "🔊 " : "⚠️ "}
              {controller.audioNotice}
            </span>
            <button
              type="button"
              onClick={controller.clearAudioNotice}
              className="text-amber-200 hover:text-white font-bold px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Quiet Single-Line Bottom Strip */}
        <footer className="pointer-events-none absolute bottom-5 left-5 right-20 z-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex items-end gap-[2px] h-3 shrink-0">
              {[0.5, 1, 0.7].map((h, i) => (
                <span
                  key={i}
                  className={`w-[2px] rounded-full bg-[#F4CE63] ${
                    controller.isPlaying ? "animate-pulse" : "opacity-50"
                  }`}
                  style={{ height: `${h * 12}px` }}
                />
              ))}
            </span>
            <span className="text-[11px] font-medium text-white/75 truncate">
              {deck.priestName || localizedPriestName}
            </span>
          </div>
        </footer>

        {/* Subtle First-Slide Swipe Hint (disappears as soon as they scroll!) */}
        {!hasScrolledOnce && controller.cardIndex === 0 && cards.length > 1 && (
          <div className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 z-20 text-[10px] font-semibold tracking-wider uppercase text-amber-200/70 animate-bounce">
            ↑ {ui.swipeHint}
          </div>
        )}

        {/* Full-Height Slide-Up View: 100% Verbatim Chapter Text (Zero Blank Top Space!) */}
        <AnimatePresence>
          {activeSheet === "read_full" && (
            <motion.div
              initial={{ y: "100%", opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0.9 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              data-testid="read-full-chapter-sheet"
              className="absolute inset-0 z-40 flex flex-col h-full w-full bg-[#131119] text-white"
            >
              {/* Sticky Full-Top Header (Starts at top=0 — zero wasted 25% blank space!) */}
              <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-5 pb-3.5 border-b border-[#D4AF37]/30 bg-[#181520]">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#F4CE63] truncate">
                    {currentCard.icon} {currentCard.chapterTitle}
                  </p>
                  <h3 className="font-sanctuary-display text-xl font-bold text-[#FFF9E8] leading-snug">
                    {currentCard.heading}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSheet("none")}
                  data-testid="close-read-full-sheet-btn"
                  aria-label={ui.closeLabel}
                  className="shrink-0 h-9 w-9 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-sm text-white flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Complete Chapter Text Filling Remaining Height */}
              <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3 [scrollbar-width:thin]">
                {controller.audioNotice && (
                  <div
                    data-testid="reels-audio-notice"
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-amber-950/60 px-3.5 py-2 text-xs text-amber-100"
                  >
                    <span>
                      {controller.audioStatus === "fallback" ? "🔊 " : "⚠️ "}
                      {controller.audioNotice}
                    </span>
                    <button
                      type="button"
                      onClick={controller.clearAudioNotice}
                      className="text-amber-200/80 hover:text-white font-bold px-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Flowing Paragraph Prose (ZERO numbered cards — tap any sentence to listen!) */}
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-4 text-[15px] sm:text-[15.5px] leading-[1.85] text-white/90">
                  {currentCard.sentences.map((s, idx) => (
                    <button
                      key={s.id}
                      ref={(el) => {
                        sheetSentenceRefs.current[idx] = el;
                      }}
                      type="button"
                      data-testid={`sheet-sentence-${idx}`}
                      onClick={() => {
                        // KEEP the full-chapter popup OPEN while playing this exact sentence!
                        controller.play(controller.cardIndex, idx, { fullChapter: true });
                      }}
                      className={`inline text-left rounded-md px-0.5 py-0.5 cursor-pointer transition ${
                        idx === controller.sentenceIndex
                          ? "bg-[#D4AF37]/25 text-[#FFF4D2] font-semibold"
                          : "hover:bg-white/10 text-white/90"
                      }`}
                    >
                      {idx === controller.sentenceIndex && controller.isPlaying && (
                        <span className="mr-1 inline-block text-xs text-[#F4CE63] animate-pulse">
                          🔊
                        </span>
                      )}
                      {s.text}{" "}
                    </button>
                  ))}
                </div>
                {currentCard.remedyText && (
                  <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/55 p-4 text-[15px] text-emerald-100 leading-[1.7]">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300 mb-1.5">
                      {ui.remedyHeading}
                    </p>
                    {currentCard.remedyText}
                  </div>
                )}
              </div>

              {/* ALWAYS-VISIBLE Sticky Bottom Close & Listen/Pause Dock (Stays Open During Playback!) */}
              <div className="shrink-0 flex items-center gap-2.5 px-4 py-3 border-t border-[#D4AF37]/30 bg-[#181520]/95 backdrop-blur-md">
                <button
                  type="button"
                  data-testid="sheet-listen-toggle-btn"
                  onClick={() => {
                    if (controller.isPlaying) {
                      controller.pause();
                    } else {
                      controller.play(
                        controller.cardIndex,
                        controller.sentenceIndex < currentCard.sentences.length
                          ? controller.sentenceIndex
                          : 0,
                        { fullChapter: true }
                      );
                    }
                  }}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-xs font-extrabold cursor-pointer transition flex items-center gap-1.5 ${
                    controller.isPlaying
                      ? "border-emerald-300/60 bg-emerald-500/25 text-emerald-100"
                      : "border-amber-300/55 bg-amber-500/20 hover:bg-amber-500/30 text-[#FFE59A]"
                  }`}
                >
                  <span>
                    {controller.isLoadingAudio
                      ? "…"
                      : controller.isPlaying
                      ? ui.pauseBtn
                      : ui.playBtn}
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="sticky-bottom-close-read-full-btn"
                  onClick={() => setActiveSheet("none")}
                  className="flex-1 min-h-[46px] rounded-xl bg-gradient-to-r from-[#8E6508] via-[#D4AF37] to-[#8E6508] hover:brightness-110 text-[#1A1102] font-extrabold text-sm px-4 py-3 shadow-lg cursor-pointer transition active:scale-[0.98]"
                >
                  {ui.backToReelsBtn}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slide-Up Sheet 2: Clean Options Drawer (Speed, Mode, Tanpura, Voice ID in internal mode) */}
        <AnimatePresence>
          {activeSheet === "options" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSheet("none")}
              className="absolute inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-end"
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-t-[2rem] border-t border-[#D4AF37]/40 bg-[#14131B] p-6 space-y-4 text-sm"
              >
                <div className="mx-auto h-1 w-10 rounded-full bg-white/25" />

                <div className="flex items-center justify-between">
                  <span className="text-white/80 font-medium">{ui.modeLabel}</span>
                  <div className="inline-flex rounded-full bg-white/10 p-0.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setMode("express")}
                      className={`px-3 py-1 rounded-full cursor-pointer ${
                        mode === "express" ? "bg-[#D4AF37] text-[#1A1102]" : "text-white/75"
                      }`}
                    >
                      {ui.expressMode}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("full")}
                      className={`px-3 py-1 rounded-full cursor-pointer ${
                        mode === "full" ? "bg-[#D4AF37] text-[#1A1102]" : "text-white/75"
                      }`}
                    >
                      {ui.fullMode}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-white/80 font-medium">{ui.speedLabel}</span>
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    className="rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-mono font-bold text-[#FFE59A] cursor-pointer"
                  >
                    {controller.speed}x
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-white/80 font-medium">🪕 {ui.ambientOff}</span>
                  <button
                    type="button"
                    onClick={controller.toggleAmbient}
                    className={`rounded-full px-4 py-1 text-xs font-bold cursor-pointer ${
                      controller.ambientOn
                        ? "bg-[#D4AF37] text-[#1A1102]"
                        : "bg-white/10 text-white/80"
                    }`}
                  >
                    {controller.ambientOn ? ui.ambientOn : ui.ambientOff}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/80 font-medium">✨ {extraUi.themeLabel}</span>
                  <div className="inline-flex rounded-full bg-white/10 p-0.5 text-[11px] font-bold">
                    {([
                      ["auto", extraUi.themeAuto],
                      ["royal_sanctum", extraUi.themeTemple],
                      ["celestial_cosmos", extraUi.themeCosmos]
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        data-testid={`reels-theme-${key}`}
                        onClick={() => setThemePreset(key)}
                        className={`px-2.5 py-1 rounded-full cursor-pointer transition ${
                          themePreset === key ? "bg-[#D4AF37] text-[#1A1102]" : "text-white/75"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {!isPublicStandalone && (
                  <>
                    <div className="space-y-1.5 border-t border-white/10 pt-3">
                      <label className="text-xs text-white/65 font-semibold">{ui.voiceLabel}</label>
                      <select
                        value={selectedVoiceId}
                        onChange={(e) => handleVoiceChange(e.target.value)}
                        data-testid="story-voice-select"
                        className="w-full rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-xs text-white"
                      >
                        {voices.map((v) => (
                          <option key={v.voiceId} value={v.voiceId} className="text-slate-900">
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href="/voice-studio"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center rounded-xl border border-amber-300/40 bg-amber-500/15 px-3 py-2 text-xs font-bold text-[#FFE59A]"
                      >
                        🎙️ {ui.manageVoices}
                      </a>
                      {onDownloadPdf && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSheet("none");
                            onDownloadPdf();
                          }}
                          className="flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          {ui.downloadPdf}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Pop-out Bonus 2-Question Invitation Card */}
        <AnimatePresence>
          {showBonusPrompt && activeSheet === "none" && bonusRemaining > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              data-testid="reels-bonus-popout"
              className="absolute bottom-20 left-3.5 right-3.5 z-40 rounded-3xl border-2 border-[#D4AF37] bg-gradient-to-br from-[#2B1B06]/95 via-[#1C1226]/95 to-[#120D1A]/95 backdrop-blur-xl p-4 shadow-[0_18px_50px_rgba(0,0,0,0.8)] space-y-2.5 text-white"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-block rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 px-2.5 py-0.5 text-[10px] font-bold text-[#FFE59A]">
                  {extraUi.bonusPopupBadge}
                </span>
                <button
                  type="button"
                  onClick={() => setShowBonusPrompt(false)}
                  className="text-xs text-white/70 hover:text-white px-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="font-sanctuary-display text-base font-bold text-[#FFF5D2] leading-snug">
                {extraUi.bonusPopupTitle}
              </p>
              <p className="text-[11.5px] text-amber-100/85 leading-relaxed">
                {extraUi.bonusPopupSubtitle}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  data-testid="reels-bonus-popout-yes"
                  onClick={() => {
                    controller.pause();
                    setShowBonusPrompt(false);
                    setActiveSheet("bonus");
                  }}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#8E6508] via-[#D4AF37] to-[#8E6508] text-[#1A1102] font-extrabold text-xs px-3 py-2.5 shadow-md cursor-pointer active:scale-95"
                >
                  {extraUi.bonusPopupYes}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBonusPrompt(false)}
                  className="rounded-xl border border-white/20 bg-white/10 text-xs font-semibold text-white/85 px-3 py-2.5 cursor-pointer"
                >
                  {extraUi.bonusPopupLater}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slide-Up Sheet 3: DB-Backed Strictly 2-Question Bonus Sanctum */}
        <AnimatePresence>
          {activeSheet === "bonus" && (
            <ReelsBonusModal
              isOpen
              reelId={effectiveReelId}
              seed={effectiveBonusSeed}
              language={storyLang}
              priestName={localizedPriestName}
              voiceProfile={activeProfile}
              geminiApiKey={geminiApiKey}
              initialBonusState={bonusState}
              onBonusStateChange={(next) => setBonusState(next)}
              onCloseToReels={() => setActiveSheet("none")}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(playerNode, document.body);
  }
  return playerNode;
};

export default BhavishyaAudioStoryPlayer;
