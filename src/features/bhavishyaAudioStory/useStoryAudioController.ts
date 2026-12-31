/**
 * Baggona Panchanga — Audio-Story Playback Controller Hook
 * - Sentence-by-sentence playback with live karaoke index sync
 * - Uses the exact chosen Cloud Priest Voice ID (`voiceId`)
 * - Lookahead prefetches Sentence N+1 into IndexedDB for gapless transitions
 * - Graceful Web Speech DSP fallback if remote voice server is offline
 * - Subtle optional Tanpura drone (Web Audio API oscillator, zero external MP3)
 * - Media Session API lock-screen controls (Play/Pause/Prev/Next)
 * - Remembers progress in localStorage for zero-friction resume
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchVoiceSentenceAudio,
  type CloudPriestVoiceProfile,
  type VoiceLangCode
} from "../audio/priestVoiceCloudService";
import type { StoryCard, StoryMode } from "./bhavishyaStoryTypes";

const RESUME_PREFIX = "bgn_audio_story_resume_v1_";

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

export function getVisibleSentences(card: StoryCard, mode: StoryMode) {
  if (mode === "express") {
    const highlights = card.sentences.filter((s) => s.isExpressHighlight);
    return highlights.length > 0 ? highlights : card.sentences.slice(0, 1);
  }
  return card.sentences;
}

interface UseStoryAudioOptions {
  cards: StoryCard[];
  language: VoiceLangCode;
  voiceProfile: CloudPriestVoiceProfile;
  mode: StoryMode;
  devoteeKey: string;
  onCardAdvance?: (nextCardIndex: number) => void;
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
  const [lastCacheHit, setLastCacheHit] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.0);
  const [ambientOn, setAmbientOn] = useState<boolean>(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);
  const ambientCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const onCardAdvanceRef = useRef(onCardAdvance);
  onCardAdvanceRef.current = onCardAdvance;

  const stopCurrentSound = useCallback(() => {
    playTokenRef.current += 1;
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
    async (cIdx: number, sIdx: number) => {
      const card = cards[cIdx];
      if (!card) {
        setIsPlaying(false);
        return;
      }
      const list = getVisibleSentences(card, mode);
      if (sIdx >= list.length) {
        // Advance to next card smoothly!
        if (cIdx + 1 < cards.length) {
          setCardIndex(cIdx + 1);
          setSentenceIndex(0);
          onCardAdvanceRef.current?.(cIdx + 1);
          void speakSentenceAt(cIdx + 1, 0);
        } else {
          setIsPlaying(false);
        }
        return;
      }

      stopCurrentSound();
      const myToken = playTokenRef.current;
      const sentence = list[sIdx]!;
      setCardIndex(cIdx);
      setSentenceIndex(sIdx);
      saveStoryResume(devoteeKey, { cardIndex: cIdx, sentenceIndex: sIdx, mode });

      // Speculative lookahead prefetch for next sentence (0ms gapless transition!)
      const nextSentence = list[sIdx + 1];
      if (nextSentence && voiceProfile.cloneBackend !== "browser_dsp") {
        void fetchVoiceSentenceAudio(nextSentence.text, language, voiceProfile).catch(() => {});
      }

      // Update lock-screen Media Session metadata when supported
      if (typeof navigator !== "undefined" && "mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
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
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      abortRef.current = controller;

      const onAdvance = () => {
        if (playTokenRef.current !== myToken) return;
        void speakSentenceAt(cIdx, sIdx + 1);
      };

      try {
        if (voiceProfile.cloneBackend === "browser_dsp") {
          throw new Error("use_browser_dsp");
        }
        const res = await fetchVoiceSentenceAudio(
          sentence.text,
          language,
          voiceProfile,
          controller?.signal
        );
        if (playTokenRef.current !== myToken) return;

        setLastCacheHit(res.cacheHit);
        setIsLoadingAudio(false);

        const audio = new Audio(res.objectUrl);
        audioElRef.current = audio;
        audio.playbackRate = (voiceProfile.rate || 0.95) * speed;
        audio.onended = onAdvance;
        audio.onerror = onAdvance;
        await audio.play();
      } catch {
        if (playTokenRef.current !== myToken) return;
        setLastCacheHit(false);
        setIsLoadingAudio(false);

        // Guaranteed zero-dead-air fallback via Web Speech API
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          const u = new SpeechSynthesisUtterance(sentence.text);
          u.lang = `${language}-IN`;
          u.pitch = voiceProfile.pitch || 0.8;
          u.rate = (voiceProfile.rate || 0.92) * speed;
          u.onend = onAdvance;
          u.onerror = onAdvance;
          window.speechSynthesis.speak(u);
        } else {
          setIsPlaying(false);
        }
      }
    },
    [cards, mode, devoteeKey, language, voiceProfile, speed, stopCurrentSound]
  );

  const play = useCallback(
    (overrideCardIdx?: number, overrideSentenceIdx?: number) => {
      const c = overrideCardIdx ?? cardIndex;
      const s = overrideSentenceIdx ?? sentenceIndex;
      setIsPlaying(true);
      void speakSentenceAt(c, s);
    },
    [cardIndex, sentenceIndex, speakSentenceAt]
  );

  const pause = useCallback(() => {
    setIsPlaying(false);
    stopCurrentSound();
  }, [stopCurrentSound]);

  const jumpToCard = useCallback(
    (idx: number, autoResume = isPlaying) => {
      const clamped = Math.max(0, Math.min(cards.length - 1, idx));
      setCardIndex(clamped);
      setSentenceIndex(0);
      if (autoResume) {
        void speakSentenceAt(clamped, 0);
      } else {
        stopCurrentSound();
      }
    },
    [cards.length, isPlaying, speakSentenceAt, stopCurrentSound]
  );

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
