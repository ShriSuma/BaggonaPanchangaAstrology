/**
 * Baggona Panchanga — Audio-Story Playback Controller Hook
 * - Sentence-by-sentence playback with live karaoke index sync
 * - Supports `fullChapter` playback override so tapping Listen or sentence #4 inside the
 *   Read Full Chapter sheet NEVER skips off the card even when Reels mode is "express"
 * - Adds 5.5s fetch timeout, browser voice matching, and stops silent `onerror` loops
 * - Exposes explicit `audioStatus` & `audioNotice` for transparent live playback feedback
 * - Lookahead prefetches Sentence N+1 into IndexedDB for gapless transitions
 * - Graceful Web Speech DSP fallback if remote voice server is offline
 * - Subtle optional Tanpura drone (Web Audio API oscillator, zero external MP3)
 * - Media Session API lock-screen controls (Play/Pause/Prev/Next)
 * - Remembers progress in localStorage for zero-friction resume
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_MASTER_CLOUD_VOICE,
  fetchInbuiltIndicTtsAudio,
  fetchVoiceSentenceAudio,
  type CloudPriestVoiceProfile,
  type VoiceLangCode
} from "../audio/priestVoiceCloudService";
import type { StoryCard, StoryMode } from "./bhavishyaStoryTypes";
import { REELS_EXTRA_I18N } from "./reelsLocalization";

const RESUME_PREFIX = "bgn_audio_story_resume_v1_";
const TTS_FETCH_TIMEOUT_MS = 10000;
const INBUILT_TTS_TIMEOUT_MS = 28000;

export type AudioPlaybackStatus = "idle" | "loading" | "playing" | "fallback" | "error";

export interface ResumeState {
  cardIndex: number;
  sentenceIndex: number;
  mode: StoryMode;
}

export function getSavedStoryResume(devoteeKey: string): ResumeState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${RESUME_PREFIX}${devoteeKey}`);
    if (!raw) return null;
    const p = JSON.parse(raw) as ResumeState;
    if (typeof p.cardIndex === "number" && typeof p.sentenceIndex === "number") {
      return p;
    }
  } catch {
    // Ignore
  }
  return null;
}

function saveStoryResume(devoteeKey: string, state: ResumeState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${RESUME_PREFIX}${devoteeKey}`, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function getVisibleSentences(card: StoryCard, mode: StoryMode, forceFull = false) {
  if (forceFull || mode !== "express") {
    return card.sentences;
  }
  const highlights = card.sentences.filter((s) => s.isExpressHighlight);
  return highlights.length > 0 ? highlights : card.sentences.slice(0, 1);
}

function pickBestSpeechVoice(lang: VoiceLangCode): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  try {
    const voices = window.speechSynthesis.getVoices?.() || [];
    if (voices.length === 0) return null;
    const prefix = lang.toLowerCase();
    const exact =
      voices.find((v) => v.lang.toLowerCase() === `${prefix}-in`) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (exact) return exact;
    // For Marathi (Devanagari), prefer Hindi (Devanagari) voice over English en-IN!
    if (prefix === "mr") {
      return (
        voices.find((v) => v.lang.toLowerCase() === "hi-in") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
        null
      );
    }
    if (prefix === "en") {
      return (
        voices.find((v) => v.lang.toLowerCase() === "en-in") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
        null
      );
    }
    return null;
  } catch {
    return null;
  }
}

function buildAudioNotice(kind: "blocked" | "unavailable" | "fallback", lang: VoiceLangCode): string {
  const map: Record<"blocked" | "unavailable" | "fallback", Record<VoiceLangCode, string>> = {
    fallback: {
      kn: "ಸಾಧನದ ಧ್ವನಿಯಲ್ಲಿ ಪ್ಲೇ ಆಗುತ್ತಿದೆ (Cloud TTS ಆಫ್‌ಲೈನ್)",
      hi: "डिवाइस वॉइस में चल रहा है (Cloud TTS ऑफ़लाइन)",
      te: "డివైస్ వాయిస్‌లో ప్లే అవుతోంది (Cloud TTS ఆఫ్‌లైన్)",
      ta: "சாதனக் குரலில் இயங்குகிறது (Cloud TTS ஆஃப்லைன்)",
      ml: "ഉപകരണ ശബ്ദത്തിൽ പ്ലേ ചെയ്യുന്നു (Cloud TTS ഓഫ്‌ലൈൻ)",
      mr: "डिव्हाइस व्हॉइसमध्ये सुरू आहे (Cloud TTS ऑफलाइन)",
      en: "Playing via device voice (Cloud voice unavailable)"
    },
    blocked: {
      kn: "ಬ್ರೌಸರ್ ಆಡಿಯೋ ತಡೆದಿದೆ — ಮತ್ತೊಮ್ಮೆ 'ಆಲಿಸಿ' ಒತ್ತಿರಿ.",
      hi: "ब्राउज़र ने ऑडियो रोका — कृपया फिर 'सुनें' दबाएँ।",
      te: "బ్రౌజర్ ఆడియోను ఆపింది — మళ్ళీ 'వినండి' నొక్కండి.",
      ta: "உலாவி ஒலியைத் தடுத்தது — மீண்டும் 'கேட்கவும்' அழுத்தவும்.",
      ml: "ബ്രൗസർ ഓഡിയോ തടഞ്ഞു — വീണ്ടും 'കേൾക്കുക' അമർത്തൂ.",
      mr: "ब्राउझरने ऑडिओ थांबवला — पुन्हा 'ऐका' दाबा.",
      en: "Browser blocked autoplay — tap Listen again to start audio."
    },
    unavailable: {
      kn: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. Chrome ಅಥವಾ ಮೊಬೈಲ್‌ನಲ್ಲಿ ಪ್ರಯತ್ನಿಸಿ.",
      hi: "इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। कृपया Chrome/मोबाइल आज़माएँ।",
      te: "ఈ బ్రౌజర్‌లో వాయిస్ అందుబాటులో లేదు. Chrome/మొబైల్‌లో ప్రయత్నించండి.",
      ta: "இந்த உலாவியில் குரல் கிடைக்கவில்லை. Chrome/மொபைலில் முயற்சிக்கவும்.",
      ml: "ഈ ബ്രൗസറിൽ ശബ്ദം ലഭ്യമല്ല. Chrome/മൊബൈലിൽ ശ്രമിക്കൂ.",
      mr: "या ब्राउझरमध्ये आवाज उपलब्ध नाही. कृपया Chrome/मोबाइल वापरा.",
      en: "Audio voice is unavailable in this browser. Try Chrome or mobile."
    }
  };
  return map[kind][lang] || map[kind].en;
}

interface UseStoryAudioOptions {
  cards: StoryCard[];
  language: VoiceLangCode;
  voiceProfile: CloudPriestVoiceProfile;
  mode: StoryMode;
  devoteeKey: string;
  onCardAdvance?: (nextCardIndex: number) => void;
}

export interface PlayOptions {
  fullChapter?: boolean;
}

export function useStoryAudioController({
  cards,
  language,
  voiceProfile,
  mode,
  devoteeKey,
  onCardAdvance
}: UseStoryAudioOptions) {
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [sentenceIndex, setSentenceIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [audioStatus, setAudioStatus] = useState<AudioPlaybackStatus>("idle");
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [lastCacheHit, setLastCacheHit] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.0);
  const [ambientOn, setAmbientOn] = useState<boolean>(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const consecutiveErrorsRef = useRef<number>(0);
  const forceFullRef = useRef<boolean>(false);
  const ambientCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const onCardAdvanceRef = useRef(onCardAdvance);
  onCardAdvanceRef.current = onCardAdvance;

  const stopCurrentSound = useCallback(() => {
    playTokenRef.current += 1;
    if (timeoutRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.src = "";
      } catch {
        // Ignore
      }
      audioElRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setIsLoadingAudio(false);
  }, []);

  const stopAmbientDrone = useCallback(() => {
    if (ambientCtxRef.current) {
      void ambientCtxRef.current.close().catch(() => {});
      ambientCtxRef.current = null;
      ambientGainRef.current = null;
    }
  }, []);

  const toggleAmbient = useCallback(() => {
    setAmbientOn((prev) => {
      const next = !prev;
      if (next) {
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (!AudioCtx) return false;
          const ctx = new AudioCtx();
          const gain = ctx.createGain();
          gain.gain.value = 0.032; // Gentle soft temple hum
          gain.connect(ctx.destination);
          // Warm Sa-Pa Tanpura harmonic drones (130.81Hz C3 + 196.00Hz G3)
          for (const freq of [130.81, 196.0]) {
            const osc = ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.value = freq;
            osc.connect(gain);
            osc.start();
          }
          ambientCtxRef.current = ctx;
          ambientGainRef.current = gain;
        } catch {
          return false;
        }
      } else {
        stopAmbientDrone();
      }
      return next;
    });
  }, [stopAmbientDrone]);

  const speakSentenceAt = useCallback(
    async (cIdx: number, sIdx: number, forceFull = forceFullRef.current) => {
      const card = cards[cIdx];
      if (!card) {
        setIsPlaying(false);
        setAudioStatus("idle");
        return;
      }
      const list = getVisibleSentences(card, mode, forceFull);
      if (sIdx >= list.length) {
        // Advance to next card smoothly!
        if (cIdx + 1 < cards.length) {
          setCardIndex(cIdx + 1);
          setSentenceIndex(0);
          onCardAdvanceRef.current?.(cIdx + 1);
          void speakSentenceAt(cIdx + 1, 0, forceFull);
        } else {
          setIsPlaying(false);
          setAudioStatus("idle");
        }
        return;
      }

      stopCurrentSound();
      forceFullRef.current = forceFull;
      const myToken = playTokenRef.current;
      const sentence = list[sIdx]!;
      setCardIndex(cIdx);
      setSentenceIndex(sIdx);
      setAudioStatus("loading");
      saveStoryResume(devoteeKey, { cardIndex: cIdx, sentenceIndex: sIdx, mode });

      // Speculative lookahead prefetch for next sentence (0ms gapless transition!)
      const nextSentence = list[sIdx + 1];
      if (nextSentence && voiceProfile.cloneBackend !== "browser_dsp") {
        const useInbuiltPrefetch =
          voiceProfile.cloneBackend === "indic_parler" ||
          (language === "mr" &&
            voiceProfile.cloneBackend === "studio_stream" &&
            (voiceProfile.voiceId === DEFAULT_MASTER_CLOUD_VOICE.voiceId ||
              voiceProfile.referenceLanguage !== "mr"));
        if (useInbuiltPrefetch) {
          void fetchInbuiltIndicTtsAudio(nextSentence.text, language).catch(() => {});
        } else {
          void fetchVoiceSentenceAudio(nextSentence.text, language, voiceProfile).catch(() => {});
        }
      }

      // Update lock-screen Media Session metadata when supported
      if (
        typeof navigator !== "undefined" &&
        "mediaSession" in navigator &&
        typeof MediaMetadata !== "undefined"
      ) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: card.heading,
            artist: voiceProfile.name,
            album: "Baggona Divya Bhavishya"
          });
        } catch {
          // Ignore unsupported environments
        }
      }

      setIsLoadingAudio(true);
      const preferInbuiltFirst =
        voiceProfile.cloneBackend === "indic_parler" ||
        (language === "mr" &&
          voiceProfile.cloneBackend === "studio_stream" &&
          (voiceProfile.voiceId === DEFAULT_MASTER_CLOUD_VOICE.voiceId ||
            voiceProfile.referenceLanguage !== "mr"));

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      abortRef.current = controller;
      if (controller && typeof window !== "undefined") {
        timeoutRef.current = window.setTimeout(
          () => {
            controller.abort();
          },
          preferInbuiltFirst ? INBUILT_TTS_TIMEOUT_MS : TTS_FETCH_TIMEOUT_MS
        );
      }

      const onAdvance = () => {
        if (playTokenRef.current !== myToken) return;
        consecutiveErrorsRef.current = 0;
        void speakSentenceAt(cIdx, sIdx + 1, forceFull);
      };

      const speakViaWebSpeechFallback = () => {
        if (
          typeof window === "undefined" ||
          !("speechSynthesis" in window) ||
          typeof SpeechSynthesisUtterance === "undefined"
        ) {
          setIsPlaying(false);
          setAudioStatus("error");
          setAudioNotice(buildAudioNotice("unavailable", language));
          return;
        }
        try {
          const u = new SpeechSynthesisUtterance(sentence.text);
          u.lang = `${language}-IN`;
          const matchedVoice = pickBestSpeechVoice(language);
          if (matchedVoice) {
            u.voice = matchedVoice;
            u.lang = matchedVoice.lang;
          } else if (language === "mr") {
            u.lang = "hi-IN"; // Devanagari phonetic fallback
          }
          u.pitch = voiceProfile.pitch || 0.85;
          u.rate = (voiceProfile.rate || 0.92) * speed;
          u.onstart = () => {
            if (playTokenRef.current !== myToken) return;
            consecutiveErrorsRef.current = 0;
            setAudioStatus("fallback");
            setAudioNotice(buildAudioNotice("fallback", language));
          };
          u.onend = onAdvance;
          u.onerror = () => {
            if (playTokenRef.current !== myToken) return;
            consecutiveErrorsRef.current += 1;
            if (consecutiveErrorsRef.current >= 2) {
              setIsPlaying(false);
              setAudioStatus("error");
              setAudioNotice(buildAudioNotice("unavailable", language));
            } else {
              setAudioStatus("error");
              setAudioNotice(buildAudioNotice("blocked", language));
              setIsPlaying(false);
            }
          };
          setAudioStatus("fallback");
          setAudioNotice(buildAudioNotice("fallback", language));
          window.speechSynthesis.speak(u);
        } catch {
          setIsPlaying(false);
          setAudioStatus("error");
          setAudioNotice(buildAudioNotice("unavailable", language));
        }
      };

      const playAudioResult = async (res: {
        objectUrl: string;
        cacheHit: boolean;
        backendUsed: string;
      }) => {
        setLastCacheHit(res.cacheHit);
        setIsLoadingAudio(false);

        const audio = new Audio(res.objectUrl);
        audio.preload = "auto";
        audioElRef.current = audio;
        audio.playbackRate = (voiceProfile.rate || 0.95) * speed;
        audio.onplaying = () => {
          if (playTokenRef.current !== myToken) return;
          consecutiveErrorsRef.current = 0;
          setAudioStatus("playing");
          setAudioNotice(
            res.backendUsed === "indic_parler" && voiceProfile.cloneBackend !== "indic_parler"
              ? REELS_EXTRA_I18N[language].inbuiltVoiceNotice
              : null
          );
        };
        audio.onended = onAdvance;
        audio.onerror = () => {
          if (playTokenRef.current !== myToken) return;
          speakViaWebSpeechFallback();
        };
        await audio.play();
      };

      try {
        if (voiceProfile.cloneBackend === "browser_dsp") {
          throw new Error("use_browser_dsp");
        }

        // 1. Primary attempt (prefers inbuilt Indic-Parler Marathi voice when selected voice is Kannada-only!)
        let res;
        if (preferInbuiltFirst) {
          try {
            res = await fetchInbuiltIndicTtsAudio(sentence.text, language, controller?.signal);
          } catch (inbuiltErr) {
            if (playTokenRef.current !== myToken) return;
            // Secondary: try selected cloud voice only if it isn't explicitly indic_parler
            if (voiceProfile.cloneBackend !== "indic_parler") {
              res = await fetchVoiceSentenceAudio(sentence.text, language, voiceProfile);
            } else {
              throw inbuiltErr;
            }
          }
        } else {
          try {
            res = await fetchVoiceSentenceAudio(
              sentence.text,
              language,
              voiceProfile,
              controller?.signal
            );
          } catch (cloudErr) {
            if (playTokenRef.current !== myToken) return;
            // Automatic fallback to inbuilt AI4Bharat Indic-Parler voice before browser SpeechSynthesis!
            const inbuiltCtrl = typeof AbortController !== "undefined" ? new AbortController() : null;
            const inbuiltTimer =
              inbuiltCtrl && typeof window !== "undefined"
                ? window.setTimeout(() => inbuiltCtrl.abort(), INBUILT_TTS_TIMEOUT_MS)
                : null;
            try {
              res = await fetchInbuiltIndicTtsAudio(sentence.text, language, inbuiltCtrl?.signal);
              if (inbuiltTimer !== null && typeof window !== "undefined") window.clearTimeout(inbuiltTimer);
            } catch {
              if (inbuiltTimer !== null && typeof window !== "undefined") window.clearTimeout(inbuiltTimer);
              throw cloudErr;
            }
          }
        }

        if (timeoutRef.current !== null && typeof window !== "undefined") {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        if (playTokenRef.current !== myToken) return;

        await playAudioResult(res);
      } catch (err) {
        if (timeoutRef.current !== null && typeof window !== "undefined") {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        if (playTokenRef.current !== myToken) return;
        setLastCacheHit(false);
        setIsLoadingAudio(false);

        const errName = err instanceof Error ? err.name : "";
        if (errName === "NotAllowedError") {
          setIsPlaying(false);
          setAudioStatus("error");
          setAudioNotice(buildAudioNotice("blocked", language));
          return;
        }
        speakViaWebSpeechFallback();
      }
    },
    [cards, mode, devoteeKey, language, voiceProfile, speed, stopCurrentSound]
  );

  const play = useCallback(
    (overrideCardIdx?: number, overrideSentenceIdx?: number, options?: PlayOptions) => {
      const c = overrideCardIdx ?? cardIndex;
      const s = overrideSentenceIdx ?? sentenceIndex;
      const useFull = Boolean(options?.fullChapter);
      forceFullRef.current = useFull;
      consecutiveErrorsRef.current = 0;
      setAudioNotice(null);
      setIsPlaying(true);
      void speakSentenceAt(c, s, useFull);
    },
    [cardIndex, sentenceIndex, speakSentenceAt]
  );

  const pause = useCallback(() => {
    setIsPlaying(false);
    setAudioStatus("idle");
    stopCurrentSound();
  }, [stopCurrentSound]);

  const jumpToCard = useCallback(
    (idx: number, autoResume = isPlaying) => {
      const clamped = Math.max(0, Math.min(cards.length - 1, idx));
      setCardIndex(clamped);
      setSentenceIndex(0);
      if (autoResume) {
        void speakSentenceAt(clamped, 0, forceFullRef.current);
      } else {
        setAudioStatus("idle");
        stopCurrentSound();
      }
    },
    [cards.length, isPlaying, speakSentenceAt, stopCurrentSound]
  );

  const clearAudioNotice = useCallback(() => setAudioNotice(null), []);

  // Sync playback rate live if user changes speed while audio is playing
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.playbackRate = (voiceProfile.rate || 0.95) * speed;
    }
  }, [speed, voiceProfile.rate]);

  // Register lock-screen Media Session action handlers
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler("play", () => play());
      navigator.mediaSession.setActionHandler("pause", () => pause());
      navigator.mediaSession.setActionHandler("previoustrack", () => jumpToCard(cardIndex - 1));
      navigator.mediaSession.setActionHandler("nexttrack", () => jumpToCard(cardIndex + 1));
    } catch {
      // Ignore unsupported handlers
    }
  }, [play, pause, jumpToCard, cardIndex]);

  useEffect(() => {
    return () => {
      stopCurrentSound();
      stopAmbientDrone();
    };
  }, [stopCurrentSound, stopAmbientDrone]);

  return {
    cardIndex,
    sentenceIndex,
    isPlaying,
    isLoadingAudio,
    audioStatus,
    audioNotice,
    clearAudioNotice,
    lastCacheHit,
    speed,
    setSpeed,
    ambientOn,
    toggleAmbient,
    play,
    pause,
    jumpToCard,
    setCardIndex,
    setSentenceIndex
  };
}
