/**
 * Baggona Panchanga — Reels Bonus 2-Question Modal + Priest-Examining-Kundali Loader
 *
 * Experience:
 *  - Authoritative Firestore check on open (consistent across devices & refreshes).
 *  - Strictly 2 questions per link (`questionsAsked < 2` enforced via DB + transaction).
 *  - Beautiful animated loader: glowing brass diya + rotating golden Janma Kundali diamond chart
 *    + orbiting Navagraha dots + 4 cycling contemplation mantras naming the localized Priest Name.
 *  - Displays rich 2-paragraph (6–7 lines each) answer + verified chart basis pills + Listen button.
 *  - Once 2/2 questions are completed: strictly disables input & submit, shows warm completion
 *    banner with auto-close countdown redirecting cleanly back to Reels (plus manual close/pause).
 */

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  fetchInbuiltIndicTtsAudio,
  fetchVoiceSentenceAudio,
  type CloudPriestVoiceProfile
} from "../audio/priestVoiceCloudService";
import type { BhavishyaReelsSeed, ReelsLang } from "./bhavishyaReelsToken";
import {
  MAX_REELS_BONUS_QUESTIONS,
  checkCanAskReelsBonusQuestion,
  commitReelsBonusAnswer,
  type ReelsBonusQuestionEntry,
  type ReelsBonusRecord
} from "./reelsBonusDbService";
import { generateReelsBonusAnswer } from "./reelsBonusEngine";
import {
  REELS_EXTRA_I18N,
  localizeProperNameForReels
} from "./reelsLocalization";

const AUTO_CLOSE_SECONDS = 18;

export interface ReelsBonusModalProps {
  isOpen: boolean;
  reelId: string;
  seed: BhavishyaReelsSeed;
  language: ReelsLang;
  priestName: string;
  voiceProfile: CloudPriestVoiceProfile;
  geminiApiKey?: string;
  initialBonusState: ReelsBonusRecord | null;
  onBonusStateChange: (next: ReelsBonusRecord) => void;
  onCloseToReels: () => void;
}

/**
 * Atmospheric Priest-Examining-Janma-Kundali Loader
 * Golden diamond Kundali chart slowly rotating + orbiting Navagrahas + sacred diya flame.
 */
const PriestThinkingKundaliLoader: React.FC<{
  priestName: string;
  language: ReelsLang;
}> = ({ priestName, language }) => {
  const ui = REELS_EXTRA_I18N[language] || REELS_EXTRA_I18N.en;
  const mantras = ui.loaderMantras(priestName);
  const [stageIdx, setStageIdx] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % mantras.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [mantras.length]);

  return (
    <div
      data-testid="bonus-priest-loader"
      className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-b from-[#231807] via-[#171220] to-[#0D0B14] px-5 py-8 text-center space-y-5 shadow-inner"
    >
      {/* Ambient Golden Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(244,206,99,0.28) 0%, transparent 60%)"
        }}
      />

      {/* Rotating Vedic Janma Kundali Diamond Chart + Sacred Center Diya */}
      <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
        {/* Outer Orbiting Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border border-dashed border-[#D4AF37]/45"
        >
          {[0, 90, 180, 270].map((deg) => (
            <span
              key={deg}
              className="absolute h-2.5 w-2.5 rounded-full bg-[#FFE28A] shadow-[0_0_10px_#F4CE63]"
              style={{
                top: "50%",
                left: "50%",
                transform: `rotate(${deg}deg) translate(68px) translate(-50%, -50%)`
              }}
            />
          ))}
        </motion.div>

        {/* Sacred Counter-Rotating Kundali Square Chart SVG */}
        <motion.svg
          viewBox="0 0 120 120"
          className="relative z-10 h-24 w-24 text-[#F4CE63]"
          animate={{ rotate: -360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        >
          <rect
            x="10"
            y="10"
            width="100"
            height="100"
            rx="6"
            fill="rgba(212,175,55,0.08)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <polygon
            points="60,10 110,60 60,110 10,60"
            fill="rgba(212,175,55,0.07)"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <line x1="10" y1="10" x2="110" y2="110" stroke="currentColor" strokeWidth="1" opacity="0.65" />
          <line x1="110" y1="10" x2="10" y2="110" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        </motion.svg>

        {/* Glowing Center Diya Flame / Om Sanctum */}
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute z-20 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#FFE69A] via-[#D4AF37] to-[#8E1B1B] border border-[#FFF5D2] text-xl shadow-[0_0_26px_rgba(244,206,99,0.75)]"
        >
          🪔
        </motion.div>
      </div>

      {/* Animated Palm-Leaf Contemplation Text */}
      <div className="relative z-10 min-h-[54px] flex flex-col items-center justify-center space-y-2">
        <AnimatePresence mode="wait">
          <motion.p
            key={stageIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
            className="text-sm sm:text-[15px] font-bold text-[#FFF2C9] leading-snug px-2"
          >
            {mantras[stageIdx]}
          </motion.p>
        </AnimatePresence>
        <p className="text-[11px] text-amber-200/75 leading-relaxed">{ui.loaderSubtitle}</p>
      </div>

      {/* Shimmering Progress Track */}
      <div className="relative z-10 mx-auto h-1 w-48 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#FFE28A] to-transparent"
        />
      </div>
    </div>
  );
};

export const ReelsBonusModal: React.FC<ReelsBonusModalProps> = ({
  isOpen,
  reelId,
  seed,
  language,
  priestName,
  voiceProfile,
  geminiApiKey,
  initialBonusState,
  onBonusStateChange,
  onCloseToReels
}) => {
  const ui = REELS_EXTRA_I18N[language] || REELS_EXTRA_I18N.en;
  const localizedPriest = localizeProperNameForReels(priestName, language, "priest");
  const localizedDevotee = localizeProperNameForReels(seed.name, language, "devotee");

  const [bonusState, setBonusState] = useState<ReelsBonusRecord | null>(initialBonusState);
  const [checkingDb, setCheckingDb] = useState<boolean>(false);
  const [questionText, setQuestionText] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [autoCloseLeft, setAutoCloseLeft] = useState<number | null>(null);
  const [timerPaused, setTimerPaused] = useState<boolean>(false);

  const submittingRef = useRef<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = "";
      } catch {
        // Ignore
      }
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setSpeakingIdx(null);
  };

  // Authoritative DB check every time the Bonus modal opens
  useEffect(() => {
    if (!isOpen) {
      stopAudio();
      setAutoCloseLeft(null);
      setTimerPaused(false);
      return;
    }
    let cancelled = false;
    setCheckingDb(true);
    setErrorMsg(null);
    void checkCanAskReelsBonusQuestion(reelId)
      .then((res) => {
        if (cancelled) return;
        setBonusState(res.state);
        onBonusStateChange(res.state);
      })
      .finally(() => {
        if (!cancelled) setCheckingDb(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, reelId]);

  // Auto-close countdown redirecting smoothly back to Reels once 2nd question finishes!
  useEffect(() => {
    if (!isOpen || autoCloseLeft === null || timerPaused) return;
    if (autoCloseLeft <= 0) {
      stopAudio();
      onCloseToReels();
      return;
    }
    const id = window.setTimeout(() => {
      setAutoCloseLeft((prev) => (prev === null ? null : prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [isOpen, autoCloseLeft, timerPaused, onCloseToReels]);

  useEffect(() => {
    if (!isOpen) return;
    scrollEndRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [isOpen, bonusState?.entries.length, isGenerating]);

  const askedCount = bonusState?.questionsAsked ?? 0;
  const remaining = Math.max(0, MAX_REELS_BONUS_QUESTIONS - askedCount);
  const isLimitReached = askedCount >= MAX_REELS_BONUS_QUESTIONS;
  const isInputDisabled = isLimitReached || checkingDb || isGenerating;

  const handleSubmit = async (forcedQuestion?: string) => {
    const q = (forcedQuestion ?? questionText).trim();
    if (!q || submittingRef.current || isInputDisabled) return;

    submittingRef.current = true;
    setErrorMsg(null);

    try {
      // 1. Authoritative DB pre-check before computing answer
      const gate = await checkCanAskReelsBonusQuestion(reelId);
      setBonusState(gate.state);
      onBonusStateChange(gate.state);
      if (!gate.allowed) {
        setErrorMsg(ui.bonusLimitError);
        return;
      }

      setIsGenerating(true);
      setQuestionText("");

      // 2. Run multi-engine accurate Vedic narration (2 rich paragraphs × 6–7 lines)
      const generated = await generateReelsBonusAnswer({
        seed: {
          ...seed,
          name: localizedDevotee,
          priestName: localizedPriest,
          lang: language
        },
        question: q,
        apiKey: geminiApiKey,
        priorEntries: gate.state.entries
      });

      // 3. Atomic DB transaction enforcing STRICT <= 2 cap
      const commit = await commitReelsBonusAnswer(
        {
          reelId,
          devoteeName: localizedDevotee,
          dob: seed.dob,
          timeHm: seed.timeHm,
          place: seed.place,
          lang: language,
          priestName: localizedPriest
        },
        {
          question: q,
          answer: generated.answer,
          paragraphs: generated.paragraphs,
          chartBasis: generated.chartBasis
        }
      );

      setBonusState(commit.state);
      onBonusStateChange(commit.state);

      if (!commit.ok && commit.reason === "limit_reached") {
        setErrorMsg(ui.bonusLimitError);
        return;
      }

      // 4. As soon as Q2 completes, start gentle auto-close redirect back to Reels!
      if (commit.state.questionsAsked >= MAX_REELS_BONUS_QUESTIONS) {
        setTimerPaused(false);
        setAutoCloseLeft(AUTO_CLOSE_SECONDS);
      }
    } catch {
      setErrorMsg(ui.bonusGenericError);
    } finally {
      setIsGenerating(false);
      submittingRef.current = false;
    }
  };

  const handleListenAnswer = async (entry: ReelsBonusQuestionEntry) => {
    if (speakingIdx === entry.index) {
      stopAudio();
      return;
    }
    stopAudio();
    setSpeakingIdx(entry.index);
    const fullText = entry.paragraphs.join(" ");

    try {
      const preferInbuilt =
        voiceProfile.cloneBackend === "indic_parler" ||
        (language === "mr" && voiceProfile.referenceLanguage !== "mr");
      let url: string | null = null;
      if (preferInbuilt) {
        try {
          url = (await fetchInbuiltIndicTtsAudio(fullText, language)).objectUrl;
        } catch {
          url = (await fetchVoiceSentenceAudio(fullText, language, voiceProfile)).objectUrl;
        }
      } else {
        try {
          url = (await fetchVoiceSentenceAudio(fullText, language, voiceProfile)).objectUrl;
        } catch {
          url = (await fetchInbuiltIndicTtsAudio(fullText, language)).objectUrl;
        }
      }
      if (!url) throw new Error("no_audio");
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setSpeakingIdx(null);
      audio.onerror = () => setSpeakingIdx(null);
      await audio.play();
    } catch {
      // Browser speech synthesis fallback (mr -> mr-IN / hi-IN Devanagari, never en-IN!)
      if (typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
        const voices = window.speechSynthesis.getVoices?.() || [];
        const matched =
          voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
          (language === "mr" ? voices.find((v) => v.lang.toLowerCase().startsWith("hi")) : undefined);
        const u = new SpeechSynthesisUtterance(fullText);
        u.lang = matched?.lang || (language === "mr" ? "hi-IN" : `${language}-IN`);
        if (matched) u.voice = matched;
        u.onend = () => setSpeakingIdx(null);
        u.onerror = () => setSpeakingIdx(null);
        window.speechSynthesis.speak(u);
      } else {
        setSpeakingIdx(null);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ y: "100%", opacity: 0.92 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: "100%", opacity: 0.92 }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
      data-testid="reels-bonus-modal"
      className="absolute inset-0 z-50 flex flex-col h-full w-full bg-[#110E17] text-white"
    >
      {/* Top Header with DB Quota Counter */}
      <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-5 pb-3.5 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#241807] via-[#1B1324] to-[#241807]">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 px-2.5 py-0.5 text-[10px] font-bold text-[#FFE59A]">
              🎁 {isLimitReached ? ui.bonusCompletedBadge : ui.bonusRemainingBadge(remaining)}
            </span>
          </div>
          <h3 className="font-sanctuary-display text-lg font-bold text-[#FFF5D2] leading-tight truncate">
            {ui.bonusModalTitle}
          </h3>
          <p className="text-[11px] text-amber-100/75 truncate">
            {localizedDevotee} • {localizedPriest}
          </p>
        </div>
        <button
          type="button"
          data-testid="close-bonus-modal-btn"
          onClick={() => {
            stopAudio();
            onCloseToReels();
          }}
          className="shrink-0 h-9 w-9 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-sm text-white flex items-center justify-center cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Scrollable Body: DB Loading / Saved Answers / Priest Loader / Empty Suggestions */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 [scrollbar-width:thin]">
        {checkingDb && (
          <div className="rounded-2xl border border-amber-300/30 bg-white/5 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full border-2 border-amber-300/40 border-t-amber-200 animate-spin" />
            <span>{ui.bonusCheckingDb}</span>
          </div>
        )}

        {/* Saved Q&A History (always persisted & loaded from DB!) */}
        {bonusState &&
          bonusState.entries.map((entry) => (
            <div
              key={entry.index}
              data-testid={`bonus-answer-card-${entry.index}`}
              className="rounded-2xl border border-[#D4AF37]/35 bg-white/[0.04] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="inline-block rounded-full bg-[#D4AF37]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#FFE59A]">
                    {ui.bonusQuestionLabel(entry.index)}
                  </span>
                  <p className="text-sm font-bold text-[#FFF7DD] leading-snug">{entry.question}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { void handleListenAnswer(entry); }}
                  className="shrink-0 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 px-3 py-1 text-[11px] font-bold text-[#FFE59A] cursor-pointer"
                >
                  {speakingIdx === entry.index ? ui.bonusStopBtn : ui.bonusListenBtn}
                </button>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  🪔 {ui.bonusAnswerLabel}
                </p>
                {entry.paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-[14.5px] leading-[1.82] text-amber-50/95 whitespace-pre-line"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {entry.chartBasis && entry.chartBasis.lagna && (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/10">
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 text-[10px] text-emerald-200">
                    ✓ {ui.bonusVerifiedLabel}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-amber-100/90">
                    {entry.chartBasis.lagna}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-amber-100/90">
                    {entry.chartBasis.moonSign}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-amber-100/90">
                    {entry.chartBasis.nakshatra}
                  </span>
                </div>
              )}
            </div>
          ))}

        {/* Priest Examining Janma Kundali Loader */}
        {isGenerating && (
          <PriestThinkingKundaliLoader priestName={localizedPriest} language={language} />
        )}

        {/* Quick Vedic Suggestions when < 2 questions asked and not generating */}
        {!isLimitReached && !isGenerating && (bonusState?.entries.length || 0) === 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs text-amber-200/80 font-medium">{ui.bonusEmptyHint}</p>
            <div className="grid grid-cols-1 gap-2">
              {ui.bonusSuggestions.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={isInputDisabled}
                  onClick={() => { void handleSubmit(sug); }}
                  className="text-left rounded-xl border border-amber-300/30 bg-white/[0.04] hover:bg-amber-500/15 disabled:opacity-50 px-3.5 py-2.5 text-xs text-amber-50 leading-relaxed transition cursor-pointer"
                >
                  ✦ {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Auto-Close Redirect Banner when 2nd Question Completed */}
        {isLimitReached && (
          <div
            data-testid="bonus-completed-banner"
            className="rounded-2xl border border-emerald-400/45 bg-emerald-950/60 p-4 space-y-2 text-xs text-emerald-100"
          >
            <p className="font-bold">✓ {ui.bonusDisabledNotice}</p>
            {autoCloseLeft !== null && (
              <div className="space-y-2 pt-1">
                <p className="text-emerald-200 font-semibold">
                  {timerPaused ? ui.bonusCompletedBadge : ui.bonusAutoCloseMsg(autoCloseLeft)}
                </p>
                {!timerPaused && (
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-1000"
                      style={{
                        width: `${Math.max(0, (autoCloseLeft / AUTO_CLOSE_SECONDS) * 100)}%`
                      }}
                    />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerPaused((p) => !p)}
                    className="rounded-full border border-emerald-300/40 bg-white/10 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                  >
                    {ui.bonusPauseTimerBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      onCloseToReels();
                    }}
                    className="rounded-full bg-[#D4AF37] text-[#1A1102] px-3.5 py-1 text-[11px] font-extrabold cursor-pointer"
                  >
                    {ui.bonusBackToReelsBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-red-400/50 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-100 font-medium">
            ⚠️ {errorMsg}
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Bottom Question Composer (Strictly DISABLED once 2/2 reached in DB!) */}
      <div className="shrink-0 px-4 py-3 border-t border-[#D4AF37]/30 bg-[#181421] space-y-2">
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            disabled={isInputDisabled}
            data-testid="bonus-question-input"
            placeholder={isLimitReached ? ui.bonusDisabledPlaceholder : ui.bonusInputPlaceholder}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSubmit();
              }
            }}
            className="flex-1 resize-none rounded-xl border border-amber-300/35 bg-white/10 disabled:bg-white/5 disabled:text-white/45 px-3 py-2 text-xs sm:text-sm text-white placeholder:text-amber-100/50 focus:outline-none focus:border-[#D4AF37]"
          />
          <button
            type="button"
            disabled={isInputDisabled || !questionText.trim()}
            data-testid="bonus-submit-btn"
            onClick={() => { void handleSubmit(); }}
            className="shrink-0 min-h-[48px] rounded-xl bg-gradient-to-r from-[#8E6508] via-[#D4AF37] to-[#8E6508] disabled:opacity-40 disabled:grayscale text-[#1A1102] font-extrabold text-xs px-4 py-2.5 shadow-md cursor-pointer active:scale-95 transition"
          >
            {isLimitReached ? "2/2" : "▶"}
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 text-[10px] text-amber-200/75">
          <span>
            {isLimitReached ? ui.bonusCompletedBadge : ui.bonusRemainingBadge(remaining)}
          </span>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onCloseToReels();
            }}
            className="font-bold text-[#FFE59A] hover:underline cursor-pointer"
          >
            {ui.bonusBackToReelsBtn}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ReelsBonusModal;
