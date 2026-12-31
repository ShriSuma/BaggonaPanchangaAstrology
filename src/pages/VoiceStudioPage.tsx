/**
 * Baggona Panchanga — Priest Voice ID Studio (/voice-studio)
 *
 * ElevenLabs-inspired voice library & recording workbench for Priests:
 * - Record live microphone reference audio (with animated level meter) OR upload WAV/MP3/M4A
 * - Save custom Priest Voice IDs (reference clip + transcript + backend) to Firestore + Firebase Storage
 *   (with seamless localStorage fallback when offline/unconfigured)
 * - Test any Voice ID live across all 7 languages (kn, hi, te, ta, ml, mr, en)
 * - Set the Active Default Priest Voice ID or copy a ?voiceId=... link for end users
 * - Transparent engine guide: Studio Stream (active today) + Self-Hosted IndicF5 GPU (`services/indicf5-server/`)
 */

import React, { useEffect, useRef, useState } from "react";
import {
  DEFAULT_MASTER_CLOUD_VOICE,
  fetchVoiceSentenceAudio,
  generateVoiceSlugId,
  getActiveSelectedVoiceId,
  listCloudPriestVoices,
  removeCloudPriestVoice,
  sanitizeVoiceId,
  saveCloudPriestVoice,
  setActiveSelectedVoiceId,
  type CloudPriestVoiceProfile,
  type VoiceCloneBackend,
  type VoiceLangCode
} from "../features/audio/priestVoiceCloudService";
import { MASTER_DEFAULT_VOICE_ID } from "../features/audio/priestVoiceDatabase";

const LANG_OPTIONS: Array<{ code: VoiceLangCode; label: string; sample: string }> = [
  {
    code: "kn",
    label: "ಕನ್ನಡ (Kannada)",
    sample: "ನಮಸ್ಕಾರ, ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗದಿಂದ ನಿಮ್ಮ ಜಾತಕದ ಶುಭ ಸಂದೇಶವನ್ನು ಓದುತ್ತಿದ್ದೇನೆ."
  },
  {
    code: "hi",
    label: "हिन्दी (Hindi)",
    sample: "नमस्ते, श्री बग्गोण पंचांग से आपकी जन्मकुंडली का पावन संदेश प्रस्तुत है।"
  },
  {
    code: "te",
    label: "తెలుగు (Telugu)",
    sample: "నమస్కారం, శ్రీ బగ్గోణ పంచాంగం నుండి మీ జాతక శుభ సందేశాన్ని వినిపిస్తున్నాను."
  },
  {
    code: "ta",
    label: "தமிழ் (Tamil)",
    sample: "வணக்கம், ஸ்ரீ பக்கோண பஞ்சாங்கத்திலிருந்து உங்கள் ஜாதக நற்செய்தியை வழங்குகிறேன்."
  },
  {
    code: "ml",
    label: "മലയാളം (Malayalam)",
    sample: "നമസ്കാരം, ശ്രീ ബഗ്ഗോണ പഞ്ചാംഗത്തിൽ നിന്ന് നിങ്ങളുടെ ജാതക സന്ദേശം പങ്കുവെക്കുന്നു."
  },
  {
    code: "mr",
    label: "मराठी (Marathi)",
    sample: "नमस्कार, श्री बग्गोण पंचांगकडून तुमच्या जन्मकुंडलीचा शुभ संदेश सादर करत आहे."
  },
  {
    code: "en",
    label: "English",
    sample: "Namaste, welcome to your personalized Vedic destiny narration from Sri Kshetra Gokarna."
  }
];

function speakBrowserFallback(text: string, lang: VoiceLangCode, pitch: number, rate: number, onEnd: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd();
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = `${lang}-IN`;
  u.pitch = pitch;
  u.rate = rate;
  u.onend = onEnd;
  u.onerror = onEnd;
  window.speechSynthesis.speak(u);
}

export default function VoiceStudioPage(): JSX.Element {
  const [profiles, setProfiles] = useState<CloudPriestVoiceProfile[]>([DEFAULT_MASTER_CLOUD_VOICE]);
  const [activeVoiceId, setActiveVoiceId] = useState<string>(getActiveSelectedVoiceId());
  const [loadingList, setLoadingList] = useState<boolean>(true);

  // Recorder & Form State
  const [name, setName] = useState<string>("");
  const [title, setTitle] = useState<string>("Chief Priest & Vedic Astrologer");
  const [customVoiceId, setCustomVoiceId] = useState<string>("");
  const [refLang, setRefLang] = useState<VoiceLangCode>("kn");
  const [refTranscript, setRefTranscript] = useState<string>("");
  const [cloneBackend, setCloneBackend] = useState<VoiceCloneBackend>("indicf5_selfhosted");
  const [pitch, setPitch] = useState<number>(0.78);
  const [rate, setRate] = useState<number>(0.9);
  const [setDefaultOnSave, setSetDefaultOnSave] = useState<boolean>(true);

  // Audio Capture State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafLevelRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Save / Preview Status State
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "err" | "info"; text: string } | null>(null);
  const [testLang, setTestLang] = useState<VoiceLangCode>("kn");
  const [testingVoiceId, setTestingVoiceId] = useState<string | null>(null);
  const testAudioRef = useRef<HTMLAudioElement | null>(null);

  const refresh = async () => {
    setLoadingList(true);
    try {
      const list = await listCloudPriestVoices();
      setProfiles(list);
      setActiveVoiceId(getActiveSelectedVoiceId());
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void refresh();
    return () => {
      cleanupRecorderResources();
      if (testAudioRef.current) {
        testAudioRef.current.pause();
        testAudioRef.current = null;
      }
      if (recordedPreviewUrl) {
        URL.revokeObjectURL(recordedPreviewUrl);
      }
    };
  }, []);

  const cleanupRecorderResources = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafLevelRef.current !== null) {
      window.cancelAnimationFrame(rafLevelRef.current);
      rafLevelRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const startRecording = async () => {
    setStatusMsg(null);
    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatusMsg({
        kind: "err",
        text: "Microphone recording is unavailable in this browser. Please upload a .wav or .mp3 clip instead."
      });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Live volume meter
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) sum += data[i]!;
          setMicLevel(Math.min(100, Math.round((sum / data.length / 110) * 100)));
          rafLevelRef.current = window.requestAnimationFrame(tick);
        };
        tick();
      }

      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
        cleanupRecorderResources();
      };
      mr.start();
      setRecordSeconds(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      cleanupRecorderResources();
      setStatusMsg({
        kind: "err",
        text: `Microphone access failed: ${err instanceof Error ? err.message : String(err)}`
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRecordedBlob(file);
    setRecordedPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setStatusMsg({ kind: "info", text: `Loaded reference audio: ${file.name} (${Math.round(file.size / 1024)} KB)` });
  };

  const handleSaveVoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setStatusMsg({ kind: "err", text: "Please enter a Priest name before saving." });
      return;
    }
    if (cloneBackend === "indicf5_selfhosted" && !recordedBlob) {
      setStatusMsg({
        kind: "err",
        text: "Record or upload a 5–15 second reference clip to create an IndicF5 zero-shot Voice ID."
      });
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      const targetId = sanitizeVoiceId(customVoiceId) || generateVoiceSlugId(name);
      const saved = await saveCloudPriestVoice({
        voiceId: targetId,
        name: name.trim(),
        title: title.trim() || "Vedic Priest",
        referenceLanguage: refLang,
        referenceTranscript: refTranscript.trim(),
        audioBlob: recordedBlob || undefined,
        referenceDurationSec: recordSeconds || undefined,
        cloneBackend,
        pitch,
        rate,
        setAsDefault: setDefaultOnSave
      });
      await refresh();
      setStatusMsg({
        kind: "ok",
        text:
          saved.storageMode === "cloud"
            ? `Saved Voice ID "${saved.voiceId}" to Cloud (Firestore)! Any link with ?voiceId=${saved.voiceId} will use this profile.`
            : `Saved Voice ID "${saved.voiceId}" locally (cloud sync unavailable right now).`
      });
      setName("");
      setCustomVoiceId("");
      setRefTranscript("");
    } catch (err) {
      setStatusMsg({
        kind: "err",
        text: `Could not save Voice ID: ${err instanceof Error ? err.message : String(err)}`
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSelectActive = (voiceId: string) => {
    setActiveSelectedVoiceId(voiceId);
    setActiveVoiceId(voiceId);
    setStatusMsg({ kind: "ok", text: `Active narration Priest Voice ID set to "${voiceId}".` });
  };

  const handleCopyVoiceLink = async (voiceId: string) => {
    const shareUrl = `${window.location.origin}/?voiceId=${encodeURIComponent(voiceId)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatusMsg({ kind: "ok", text: `Copied link with Voice ID: ${shareUrl}` });
    } catch {
      setStatusMsg({ kind: "info", text: shareUrl });
    }
  };

  const handleTestVoice = async (profile: CloudPriestVoiceProfile) => {
    if (testAudioRef.current) {
      testAudioRef.current.pause();
      testAudioRef.current = null;
    }
    const sample = LANG_OPTIONS.find((l) => l.code === testLang)?.sample || LANG_OPTIONS[0]!.sample;
    setTestingVoiceId(profile.voiceId);
    setStatusMsg(null);
    try {
      const result = await fetchVoiceSentenceAudio(sample, testLang, profile);
      const audio = new Audio(result.objectUrl);
      testAudioRef.current = audio;
      audio.playbackRate = profile.rate || 0.9;
      audio.onended = () => setTestingVoiceId(null);
      audio.onerror = () => setTestingVoiceId(null);
      await audio.play();
      setStatusMsg({
        kind: "ok",
        text: `Playing "${profile.voiceId}" via ${result.backendUsed}${result.cacheHit ? " (0ms IndexedDB Cache Hit)" : ""}.`
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatusMsg({
        kind: "info",
        text: `Remote voice engine returned (${msg}). Previewing with device speech fallback.`
      });
      speakBrowserFallback(sample, testLang, profile.pitch || 0.8, profile.rate || 0.9, () => {
        setTestingVoiceId(null);
      });
    }
  };

  const handleDelete = async (voiceId: string) => {
    await removeCloudPriestVoice(voiceId);
    await refresh();
    setStatusMsg({ kind: "info", text: `Deleted custom Voice ID "${voiceId}".` });
  };

  const autoPreviewId = sanitizeVoiceId(customVoiceId) || (name.trim() ? generateVoiceSlugId(name, "xxxxx") : "voice_priest_xxxxx");

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#231A0E] font-sanctuary-body">
      {/* Top Temple Sanctuary Header */}
      <header className="sticky top-0 z-20 border-b border-sanctuary-outline-variant bg-[#FAF6EE]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-sanctuary-display text-lg sm:text-xl font-bold text-sanctuary-primary">
              🎙️ Baggona Priest Voice ID Studio
            </p>
            <p className="text-xs text-sanctuary-ink-muted">
              Record priest reference voices, generate Voice IDs, and assign them to Audio-Story narrations across all 7 languages.
            </p>
          </div>
          <a
            href="/"
            className="rounded-full border border-sanctuary-outline-variant bg-white hover:bg-sanctuary-gold-soft px-3.5 py-1.5 text-xs font-semibold text-sanctuary-ink transition"
          >
            ← Back to App
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Honest Infrastructure Architecture Banner */}
        <div className="rounded-2xl border border-amber-300/80 bg-[#FFF8E6] px-4 py-3.5 text-xs sm:text-sm text-[#4A3505] leading-relaxed space-y-1">
          <p className="font-bold text-[#735C00]">⚡ How Fast Multilingual Voice Cloning Works (Important Architecture Note)</p>
          <p>
            Open-source ElevenLabs-grade cloning models (<strong>ai4bharat/IndicF5</strong>, MIT License — native{" "}
            <strong>Kannada, Hindi, Telugu, Tamil, Malayalam, Marathi &amp; English</strong>) require a{" "}
            <strong>CUDA GPU</strong> (they cannot run inside Vercel serverless or a user&apos;s phone browser). Every generated sentence is cached locally in{" "}
            <strong>IndexedDB (0–5ms instant replay)</strong>. Today you can use your active{" "}
            <strong>Studio Stream API</strong> immediately, and deploy the included ready-to-run{" "}
            <code className="bg-amber-100 px-1 rounded">services/indicf5-server/</code> container on RunPod/Modal/HF GPU whenever you want 100% self-hosted cloning.
          </p>
        </div>

        {statusMsg && (
          <div
            role="status"
            data-testid="voice-studio-status"
            className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium ${
              statusMsg.kind === "ok"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : statusMsg.kind === "err"
                  ? "border-red-300 bg-red-50 text-red-900"
                  : "border-amber-300 bg-amber-50 text-amber-900"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Record & Create New Priest Voice ID */}
          <section className="lg:col-span-6 rounded-3xl border border-sanctuary-outline-variant bg-white p-5 sm:p-6 shadow-sanctuary-card space-y-4">
            <h2 className="font-sanctuary-display text-lg font-bold text-sanctuary-ink">
              1. Record &amp; Create Priest Voice ID
            </h2>

            <form onSubmit={handleSaveVoice} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-sanctuary-ink mb-1">
                  Priest / Narrator Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Pandit Shreeram Gokarna"
                  data-testid="voice-name-input"
                  className="w-full rounded-xl border border-sanctuary-outline-variant bg-[#FFFDF8] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sanctuary-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-sanctuary-ink mb-1">
                    Custom Voice ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={customVoiceId}
                    onChange={(e) => setCustomVoiceId(e.target.value)}
                    placeholder={autoPreviewId}
                    className="w-full rounded-xl border border-sanctuary-outline-variant bg-[#FFFDF8] px-3 py-2 text-xs font-sanctuary-mono focus:outline-none focus:ring-2 focus:ring-sanctuary-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sanctuary-ink mb-1">
                    Title / Sanctum
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-sanctuary-outline-variant bg-[#FFFDF8] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sanctuary-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-sanctuary-ink mb-1">
                    Reference Clip Language
                  </label>
                  <select
                    value={refLang}
                    onChange={(e) => setRefLang(e.target.value as VoiceLangCode)}
                    className="w-full rounded-xl border border-sanctuary-outline-variant bg-[#FFFDF8] px-3 py-2 text-xs"
                  >
                    {LANG_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sanctuary-ink mb-1">
                    Cloning Engine Backend
                  </label>
                  <select
                    value={cloneBackend}
                    onChange={(e) => setCloneBackend(e.target.value as VoiceCloneBackend)}
                    className="w-full rounded-xl border border-sanctuary-outline-variant bg-[#FFFDF8] px-3 py-2 text-xs"
                  >
                    <option value="indicf5_selfhosted">IndicF5 Self-Hosted GPU (Zero-Shot)</option>
                    <option value="studio_stream">Studio Stream API (Active Today)</option>
                    <option value="browser_dsp">Device Speech Fallback</option>
                  </select>
                </div>
              </div>

              {/* Microphone Recorder + File Upload */}
              <div className="rounded-2xl border border-dashed border-sanctuary-gold bg-[#FFFBF0] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#735C00]">
                    Reference Voice Sample (5–15 seconds, quiet room)
                  </span>
                  {isRecording && (
                    <span className="text-xs font-mono font-bold text-red-600 animate-pulse">
                      ● REC 0:{String(recordSeconds).padStart(2, "0")}
                    </span>
                  )}
                </div>

                {/* Animated Mic Meter */}
                <div className="h-2.5 w-full rounded-full bg-amber-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-red-500 transition-all duration-75"
                    style={{ width: `${isRecording ? Math.max(8, micLevel) : recordedBlob ? 100 : 0}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="rounded-xl bg-[#8E1B1B] hover:bg-[#751515] text-white text-xs font-semibold px-4 py-2 transition cursor-pointer"
                    >
                      🎙️ Record Live Voice
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 transition cursor-pointer"
                    >
                      ⏹ Stop Recording
                    </button>
                  )}

                  <label className="rounded-xl border border-sanctuary-outline-variant bg-white hover:bg-amber-50 text-xs font-semibold px-3.5 py-2 cursor-pointer transition">
                    📁 Upload Audio (.wav / .mp3)
                    <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>

                {recordedPreviewUrl && (
                  <audio controls src={recordedPreviewUrl} className="w-full h-9 mt-1" />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-sanctuary-ink mb-1">
                  Exact Spoken Transcript of the Sample (Needed for IndicF5 Zero-Shot Accuracy)
                </label>
                <textarea
                  rows={2}
                  value={refTranscript}
                  onChange={(e) => setRefTranscript(e.target.value)}
                  placeholder={LANG_OPTIONS.find((l) => l.code === refLang)?.sample}
                  className="w-full rounded-xl border border-sanctuary-outline-variant bg-[#FFFDF8] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sanctuary-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-sanctuary-ink-muted">Pitch ({pitch.toFixed(2)})</span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.2}
                    step={0.02}
                    value={pitch}
                    onChange={(e) => setPitch(Number(e.target.value))}
                    className="w-full accent-amber-700"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-sanctuary-ink-muted">Tempo ({rate.toFixed(2)}x)</span>
                  <input
                    type="range"
                    min={0.75}
                    max={1.25}
                    step={0.05}
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full accent-amber-700"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-sanctuary-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={setDefaultOnSave}
                  onChange={(e) => setSetDefaultOnSave(e.target.checked)}
                  className="accent-amber-700"
                />
                Set immediately as Active Default Priest Voice ID for narrations
              </label>

              <button
                type="submit"
                disabled={saving}
                data-testid="save-voice-id-btn"
                className="w-full min-h-[46px] rounded-xl bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white font-bold text-sm px-5 py-2.5 shadow-sanctuary-sm transition cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving Voice ID to Cloud..." : "✨ Save Voice ID & Sync"}
              </button>
            </form>
          </section>

          {/* Right: Saved Priest Voice ID Library */}
          <section className="lg:col-span-6 rounded-3xl border border-sanctuary-outline-variant bg-white p-5 sm:p-6 shadow-sanctuary-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-sanctuary-display text-lg font-bold text-sanctuary-ink">
                2. Saved Priest Voice Library ({profiles.length})
              </h2>
              <select
                value={testLang}
                onChange={(e) => setTestLang(e.target.value as VoiceLangCode)}
                aria-label="Preview Language"
                className="rounded-lg border border-sanctuary-outline-variant bg-[#FFFDF8] px-2.5 py-1 text-xs font-medium"
              >
                {LANG_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    Test: {l.code.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {loadingList ? (
              <p className="text-xs text-sanctuary-ink-muted py-6 text-center">Loading synced priest voices…</p>
            ) : (
              <div className="space-y-3">
                {profiles.map((prof) => {
                  const isActive = prof.voiceId === activeVoiceId;
                  const isTesting = testingVoiceId === prof.voiceId;
                  return (
                    <article
                      key={prof.voiceId}
                      data-testid={`voice-card-${prof.voiceId}`}
                      className={`rounded-2xl border p-4 space-y-2.5 transition ${
                        isActive
                          ? "border-sanctuary-gold bg-[#FFF9E8] shadow-sm"
                          : "border-sanctuary-outline-variant bg-[#FFFDF9]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-sm font-bold text-sanctuary-ink">{prof.name}</h3>
                            {isActive && (
                              <span className="rounded-full bg-amber-700 text-white px-2 py-0.5 text-[10px] font-bold">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-sanctuary-ink-muted">{prof.title}</p>
                          <p className="font-sanctuary-mono text-[11px] text-[#735C00] mt-0.5">
                            ID: {prof.voiceId}
                          </p>
                        </div>
                        <span className="rounded-full border border-sanctuary-outline-variant bg-white px-2 py-0.5 text-[10px] font-semibold text-sanctuary-ink-muted">
                          {prof.storageMode === "cloud" ? "☁ Cloud" : "💾 Local"} •{" "}
                          {prof.cloneBackend === "indicf5_selfhosted"
                            ? "IndicF5"
                            : prof.cloneBackend === "studio_stream"
                              ? "Studio API"
                              : "DSP"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleTestVoice(prof)}
                          className="rounded-lg border border-sanctuary-outline-variant bg-white hover:bg-amber-50 px-3 py-1.5 text-xs font-semibold text-sanctuary-ink cursor-pointer"
                        >
                          {isTesting ? "🔊 Playing..." : `▶ Test (${testLang.toUpperCase()})`}
                        </button>
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => handleSelectActive(prof.voiceId)}
                            className="rounded-lg bg-sanctuary-primary hover:bg-sanctuary-primary-hover text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Use for Narration
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyVoiceLink(prof.voiceId)}
                          className="rounded-lg border border-sanctuary-outline-variant bg-white hover:bg-amber-50 px-3 py-1.5 text-xs font-semibold text-sanctuary-ink cursor-pointer"
                        >
                          📋 Copy Link
                        </button>
                        {prof.voiceId !== MASTER_DEFAULT_VOICE_ID && (
                          <button
                            type="button"
                            onClick={() => handleDelete(prof.voiceId)}
                            className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-700 cursor-pointer ml-auto"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
