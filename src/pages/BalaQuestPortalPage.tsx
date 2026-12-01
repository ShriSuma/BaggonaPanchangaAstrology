import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  buildBalaBhavishyaPayload,
  decodeBalaQuestToken,
  generateBalaQuest100DayIcs,
  type BalaBhavishyaPayload,
  type BalaLang,
  type BalaQuestSeed
} from "../features/balaBhavishya/balaBhavishyaEngine";
import { normalizeBalaLang } from "../features/balaBhavishya/balaBhavishyaLocale";
import { downloadIcsFile } from "../features/seva/icsCalendarGenerator";
import { synthesizeAndPlayClonedVoice, stopClonedAudio } from "../features/audio/aiVoiceCloneEngine";
import { GRAHA_7L, getIndicFontFamily7L, normalizeSevenLang, toNativeDigits7L } from "../services/sampoornaMaster25Locale7L";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { useAuthStore } from "../features/auth/authStore";

interface QuestProgressState {
  completedMissions: Record<string, boolean>; // key: `${dayNumber}:${missionId}`
  xpBonus: number;
  chantsCompleted: number;
  rewindsCompleted?: number;
}

const LANG_OPTIONS: Array<{ code: BalaLang; label: string }> = [
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
  { code: "te", label: "తెలుగు" },
  { code: "ta", label: "தமிழ்" },
  { code: "ml", label: "മലയാളം" },
  { code: "en", label: "English" }
];

function resolveLevelFromXp(xp: number, lang: BalaLang): { level: number; title: string; nextXp: number; prevXp: number } {
  const tiers = [
    { min: 0, max: 250, kn: "ಅಂಕುರ ಸಾಧಕ", hi: "अंकुर साधक", mr: "अंकुर साधक", te: "అంకుర సాధకుడు", ta: "அங்குர சாதகர்", ml: "അങ്കുര സാധകൻ", en: "Seedling Explorer" },
    { min: 250, max: 700, kn: "ಜಿಜ್ಞಾಸು ವೀರ", hi: "जिज्ञासु वीर", mr: "जिज्ञासू वीर", te: "జిజ్ఞాసు వీరుడు", ta: "ஆர்வ வீரர்", ml: "ജിജ്ഞാസു വീരൻ", en: "Curious Spark" },
    { min: 700, max: 1400, kn: "ಬಾಲ ಕವಿ", hi: "बाल कवि", mr: "बाल कवी", te: "బాల కవి", ta: "பால கவி", ml: "ബാല കവി", en: "Focus Guardian" },
    { min: 1400, max: 2500, kn: "ತಪಸ್ವಿ ರತ್ನ", hi: "तपस्वी रत्न", mr: "तपस्वी रत्न", te: "తపస్వి రత్న", ta: "தபஸ்வி ரத்னா", ml: "തപസ്വി രത്ന", en: "Mindfulness Master" },
    { min: 2500, max: 4200, kn: "ವಿದ್ಯಾ ಸಾಮ್ರಾಟ್", hi: "विद्या सम्राट", mr: "विद्या सम्राट", te: "విద్యా సామ్రాట్", ta: "வித்யா சாம்ராட்", ml: "വിദ്യാ സാമ്രാട്ട്", en: "Vidya Champion" },
    { min: 4200, max: 9000, kn: "ಬಗ್ಗೋಣ ಮಹರ್ಷಿ", hi: "बग्गोण महर्षि", mr: "बग्गोण महर्षी", te: "బగ్గోణ మహర్షి", ta: "பக்கோண மகரிஷி", ml: "ബഗ്ഗോണ മഹർഷി", en: "Baggona Young Sage" }
  ];
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i]!;
    if (xp < t.max || i === tiers.length - 1) {
      return {
        level: i + 1,
        title: t[lang],
        prevXp: t.min,
        nextXp: t.max
      };
    }
  }
  return { level: 1, title: tiers[0]![lang], prevXp: 0, nextXp: 250 };
}

function getStorageKey(seed: BalaQuestSeed): string {
  const safeN = (seed.n || "child").toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 20);
  return `baggona_bala_quest_v1_${seed.d}_${seed.t.replace(/[^0-9]/g, "")}_${safeN}`;
}

export default function BalaQuestPortalPage(): JSX.Element {
  const activeSession = useKundliViewerStore((s) => s.session);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Parse URL params / token cleanly
  const initialSeedData = useMemo((): { seed: BalaQuestSeed; initialDay: number; hasValidToken: boolean } => {
    const fallbackStart = new Date().toISOString().slice(0, 10);
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        const cqToken = params.get("cq") || params.get("token") || "";
        const dayParam = parseInt(params.get("day") || "1", 10);
        const initialDay = Number.isFinite(dayParam) ? Math.min(100, Math.max(1, dayParam)) : 1;

        if (cqToken) {
          const decoded = decodeBalaQuestToken(cqToken);
          if (decoded) {
            return { seed: decoded, initialDay, hasValidToken: true };
          }
        }
        const dobParam = params.get("dob");
        if (dobParam) {
          return {
            seed: {
              n: params.get("name") || "Young Explorer",
              d: dobParam,
              t: params.get("tob") || "08:00",
              g: params.get("gender") === "F" ? "F" : "M",
              l: normalizeBalaLang(params.get("lang") || "kn"),
              lt: parseFloat(params.get("lat") || "14.5479") || 14.5479,
              lg: parseFloat(params.get("lng") || "74.3188") || 74.3188,
              p: params.get("place") || "Gokarna",
              pr: "Shreeram Pandit",
              pp: "9972339362",
              sd: params.get("sd") || fallbackStart
            },
            initialDay,
            hasValidToken: false
          };
        }
      } catch {
        // Ignore query parse edge cases
      }
    }

    if (activeSession) {
      return {
        seed: {
          n: activeSession.input.name || "Child",
          d: activeSession.birthDateYmd || activeSession.input.birthDate || "2018-05-14",
          t: activeSession.birthTimeHm || activeSession.input.birthTime || "08:30",
          g: activeSession.input.gender === "Female" ? "F" : "M",
          l: "kn",
          lt: activeSession.input.latitude ?? 14.5479,
          lg: activeSession.input.longitude ?? 74.3188,
          p: activeSession.placeLabel || "Gokarna",
          pr: "Shreeram Pandit",
          pp: "9972339362",
          sd: fallbackStart
        },
        initialDay: 1,
        hasValidToken: false
      };
    }

    return {
      seed: {
        n: "Aarav",
        d: "2016-06-15",
        t: "08:30",
        g: "M",
        l: "kn",
        lt: 14.5479,
        lg: 74.3188,
        p: "Gokarna",
        pr: "Shreeram Pandit",
        pp: "9972339362",
        sd: fallbackStart
      },
      initialDay: 1,
      hasValidToken: false
    };
  }, [activeSession]);

  const isTokenLockedGuest = !isAuthenticated && initialSeedData.hasValidToken;

  const [seed, setSeed] = useState<BalaQuestSeed>(initialSeedData.seed);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(initialSeedData.initialDay);
  const [selectedArcIdx, setSelectedArcIdx] = useState<number>(Math.floor((initialSeedData.initialDay - 1) / 10));
  const [showCustomForm, setShowCustomForm] = useState<boolean>(false);
  const [editName, setEditName] = useState<string>(initialSeedData.seed.n);
  const [editDob, setEditDob] = useState<string>(initialSeedData.seed.d);
  const [editTob, setEditTob] = useState<string>(initialSeedData.seed.t);

  const payload: BalaBhavishyaPayload = useMemo(() => {
    return buildBalaBhavishyaPayload({
      input: {
        name: seed.n,
        birthDate: seed.d,
        birthTime: seed.t,
        latitude: seed.lt,
        longitude: seed.lg,
        gender: seed.g === "F" ? "Female" : "Male"
      },
      lang: seed.l,
      placeLabel: seed.p,
      panditName: seed.pr,
      panditPhone: seed.pp,
      questStartYmd: seed.sd
    });
  }, [seed]);

  const storageKey = useMemo(() => getStorageKey(seed), [seed]);
  const [progress, setProgress] = useState<QuestProgressState>(() => {
    if (typeof window === "undefined") {
      return { completedMissions: {}, xpBonus: 0, chantsCompleted: 0 };
    }
    try {
      const saved = window.localStorage.getItem(getStorageKey(initialSeedData.seed));
      if (saved) return JSON.parse(saved) as QuestProgressState;
    } catch {}
    return { completedMissions: {}, xpBonus: 0, chantsCompleted: 0 };
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        setProgress(JSON.parse(saved) as QuestProgressState);
      } else {
        setProgress({ completedMissions: {}, xpBonus: 0, chantsCompleted: 0 });
      }
    } catch {}
  }, [storageKey]);

  const saveProgress = (next: QuestProgressState) => {
    setProgress(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
    }
  };

  // Current selected Quest Day
  const currentDay = payload.questDays[Math.min(99, Math.max(0, selectedDayNum - 1))]!;
  const ui = payload.ui;
  const charUi = payload.charUi;
  const langFont = getIndicFontFamily7L(payload.lang);
  const sevenLang = normalizeSevenLang(payload.lang);
  const rulerPlanetName = GRAHA_7L[currentDay.rulerPlanetKey]?.[sevenLang] || currentDay.rulerPlanetKey;

  // 5-Sec Smooth Speech Rewind interaction
  const [rewindSeconds, setRewindSeconds] = useState<number>(0);
  const [rewindJustDone, setRewindJustDone] = useState<boolean>(false);

  useEffect(() => {
    if (rewindSeconds <= 0) return;
    const t = window.setTimeout(() => {
      if (rewindSeconds === 1) {
        setRewindSeconds(0);
        setRewindJustDone(true);
        saveProgress({
          ...progress,
          xpBonus: (progress.xpBonus || 0) + 15,
          rewindsCompleted: (progress.rewindsCompleted || 0) + 1
        });
      } else {
        setRewindSeconds(rewindSeconds - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [rewindSeconds]);

  // XP, Completed Days & Streak Stats
  const stats = useMemo(() => {
    let xp = progress.xpBonus || 0;
    let completedDayCount = 0;
    let currentStreak = 0;
    let choiceCount = 0;
    let focusCount = 0;
    let mantraCount = 0;
    const dayCompletedFlags: boolean[] = [];

    for (const d of payload.questDays) {
      let dayDoneCount = 0;
      for (const m of d.missions) {
        if (progress.completedMissions[`${d.dayNumber}:${m.id}`]) {
          xp += m.xp;
          dayDoneCount += 1;
          if (m.id === "m1") mantraCount += 1;
          if (m.id === "m2") focusCount += 1;
        }
      }
      for (const cq of d.choiceQuests) {
        if (progress.completedMissions[`${d.dayNumber}:${cq.id}`]) {
          xp += cq.xp;
          choiceCount += 1;
        }
      }
      if (progress.completedMissions[`${d.dayNumber}:coop`]) {
        xp += 20;
        choiceCount += 1;
      }
      const isDayComplete = dayDoneCount === d.missions.length;
      dayCompletedFlags.push(isDayComplete);
      if (isDayComplete) completedDayCount += 1;
    }

    // Active consecutive streak ending at latest completed day
    let running = 0;
    let bestStreak = 0;
    for (const flag of dayCompletedFlags) {
      if (flag) {
        running += 1;
        bestStreak = Math.max(bestStreak, running);
      } else {
        running = 0;
      }
    }
    currentStreak = bestStreak;

    const unlockedBadges = payload.questDays
      .filter((d) => d.badgeReward && dayCompletedFlags[d.dayNumber - 1])
      .map((d) => ({ dayNumber: d.dayNumber, label: d.badgeReward! }));

    const baseCalm = payload.astroProfile.pillarScores.emotionalCalm;
    const baseFocus = payload.astroProfile.pillarScores.focusMemory;
    const baseWisdom = payload.astroProfile.pillarScores.wisdomValues;
    const baseAction = payload.astroProfile.pillarScores.vitalityAction;
    const rewinds = progress.rewindsCompleted || 0;

    return {
      xp,
      completedDayCount,
      currentStreak,
      dayCompletedFlags,
      unlockedBadges,
      virtueMeters: {
        smoothSpeech: Math.min(100, Math.round(baseFocus * 0.72 + mantraCount * 2 + rewinds * 5)),
        helpingNature: Math.min(100, Math.round(baseAction * 0.72 + choiceCount * 3)),
        empathy: Math.min(100, Math.round(baseCalm * 0.72 + choiceCount * 3 + rewinds * 3)),
        calmFocus: Math.min(100, Math.round(baseWisdom * 0.72 + focusCount * 3))
      },
      levelInfo: resolveLevelFromXp(xp, payload.lang)
    };
  }, [progress, payload]);

  const toggleMission = (dayNumber: number, missionId: string) => {
    const key = `${dayNumber}:${missionId}`;
    const next = {
      ...progress,
      completedMissions: {
        ...progress.completedMissions,
        [key]: !progress.completedMissions[key]
      }
    };
    saveProgress(next);
  };

  // Focus Quest Countdown Timer
  const defaultSeconds = currentDay.focusDurationMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState<number>(defaultSeconds);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(currentDay.focusDurationMinutes * 60);
  }, [selectedDayNum, currentDay.focusDurationMinutes]);

  useEffect(() => {
    if (!timerRunning) return;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          // Automatically mark Focus Quest mission (m2) complete when timer finishes!
          const key = `${currentDay.dayNumber}:m2`;
          setProgress((p) => {
            const updated: QuestProgressState = {
              ...p,
              completedMissions: { ...p.completedMissions, [key]: true },
              xpBonus: (p.xpBonus || 0) + 10
            };
            try {
              window.localStorage.setItem(storageKey, JSON.stringify(updated));
            } catch {}
            return updated;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning, currentDay.dayNumber, storageKey]);

  const formatTimer = (secs: number): string => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Dynamic TTS Audio State (Loading Spinner + Active Waveforms, Zero static audio)
  const [audioStatus, setAudioStatus] = useState<"idle" | "loading" | "playing">("idle");
  const cancelAudioRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (cancelAudioRef.current) cancelAudioRef.current();
      stopClonedAudio();
    };
  }, []);

  const handleToggleMantraAudio = async () => {
    if (audioStatus === "playing" || audioStatus === "loading") {
      if (cancelAudioRef.current) cancelAudioRef.current();
      cancelAudioRef.current = null;
      stopClonedAudio();
      setAudioStatus("idle");
      return;
    }

    setAudioStatus("loading");
    try {
      const cancelFn = await synthesizeAndPlayClonedVoice(
        currentDay.ttsSpeakText,
        payload.lang,
        undefined,
        () => {
          setAudioStatus("idle");
          saveProgress({
            ...progress,
            xpBonus: (progress.xpBonus || 0) + 5,
            chantsCompleted: (progress.chantsCompleted || 0) + 1
          });
        },
        () => {
          setAudioStatus("playing");
        },
        currentDay.mantraPhonetic
      );
      cancelAudioRef.current = cancelFn;
    } catch {
      setAudioStatus("idle");
    }
  };

  const handleDownloadIcs = () => {
    const icsContent = generateBalaQuest100DayIcs(payload);
    const safeName = (payload.childName || "Child").replace(/[^a-zA-Z0-9_\u0C80-\u0CFF]/g, "_");
    downloadIcsFile(`Baggona_100Day_Child_Quest_${safeName}.ics`, icsContent);
  };

  const handleApplyChildUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setSeed((prev) => ({
      ...prev,
      n: editName.trim() || prev.n,
      d: editDob || prev.d,
      t: editTob || prev.t
    }));
    setShowCustomForm(false);
  };

  const levelPct = Math.min(
    100,
    Math.max(
      6,
      Math.round(
        ((stats.xp - stats.levelInfo.prevXp) /
          Math.max(1, stats.levelInfo.nextXp - stats.levelInfo.prevXp)) *
          100
      )
    )
  );

  const dayArcStart = selectedArcIdx * 10 + 1;
  const visibleArcDays = payload.questDays.slice(dayArcStart - 1, dayArcStart + 9);
  const currentDayMissionsDone = currentDay.missions.filter(
    (m) => progress.completedMissions[`${currentDay.dayNumber}:${m.id}`]
  ).length;
  const isCurrentDayFullyDone = currentDayMissionsDone === 3;

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 text-amber-950 pb-14"
      style={{ fontFamily: langFont }}
    >
      {/* Top Royal Banner */}
      <header className="bg-gradient-to-r from-amber-950 via-red-950 to-amber-950 text-amber-50 border-b-4 border-amber-400 shadow-xl">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-500 text-amber-950 flex items-center justify-center text-2xl shadow-lg border-2 border-amber-200">
                🪔
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  ॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥
                </p>
                <h1 className="text-lg sm:text-xl font-black text-white leading-tight">
                  {ui.portalBannerTitle}
                </h1>
                <p className="text-xs text-amber-200/90">
                  {ui.portalSubtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1 bg-black/30 p-1 rounded-xl border border-amber-400/30">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setSeed((prev) => ({ ...prev, l: opt.code }))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      payload.lang === opt.code
                        ? "bg-amber-400 text-amber-950 shadow-sm"
                        : "text-amber-200 hover:bg-white/10"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {isTokenLockedGuest ? (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
                  {charUi.lockedPortalBadge}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCustomForm((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold transition-all"
                >
                  ✏️ DOB
                </button>
              )}
            </div>
          </div>

          {/* Optional Edit DOB Drawer (Admin/Astrologer Preview Only — Locked Out on External Links) */}
          {!isTokenLockedGuest && showCustomForm && (
            <form
              onSubmit={handleApplyChildUpdate}
              className="mt-3 p-3 rounded-2xl bg-black/30 border border-amber-400/40 flex flex-wrap items-end gap-3"
            >
              <div>
                <label className="block text-[10px] text-amber-200 mb-1">Child Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-amber-950/90 border border-amber-500/50 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200 mb-1">Birth Date</label>
                <input
                  type="date"
                  value={editDob}
                  onChange={(e) => setEditDob(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-amber-950/90 border border-amber-500/50 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200 mb-1">Birth Time</label>
                <input
                  type="time"
                  value={editTob}
                  onChange={(e) => setEditTob(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-amber-950/90 border border-amber-500/50 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-400 text-amber-950 text-xs font-black"
              >
                Update Chart
              </button>
            </form>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-5 space-y-5">
        {/* Player HUD: Name, Age Stage, Astrology Chips + XP / Streak Game Bar */}
        <section className="rounded-3xl bg-white border-2 border-amber-300 shadow-lg p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-400 text-amber-900 text-xs font-extrabold">
                  {payload.ageSpec.ageRangeLabel[payload.lang]}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-900 text-xs font-bold">
                  {payload.ageMetrics.displayLabel}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-amber-950">
                {payload.childName}
              </h2>
              <p className="text-xs text-amber-800 mt-0.5">
                {ui.lagnaLabel}: <strong>{payload.astroProfile.lagnaName}</strong> ·{" "}
                {ui.moonSignLabel}: <strong>{payload.astroProfile.moonSignName}</strong> ·{" "}
                {ui.nakshatraLabel}: <strong>{payload.astroProfile.moonNakshatraName}</strong> ·{" "}
                {ui.yogiLabel}: <strong>{payload.astroProfile.yogiPlanet}</strong>
              </p>
            </div>

            {/* Game Scoreboard Tiles */}
            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              <div className="rounded-2xl bg-gradient-to-b from-amber-50 to-amber-100 border border-amber-300 px-3 py-2 text-center">
                <p className="text-[10px] font-bold text-amber-800">{ui.xpLabel}</p>
                <p className="text-lg sm:text-xl font-black text-amber-950">
                  ⭐ {toNativeDigits7L(stats.xp, payload.lang)}
                </p>
              </div>
              <div className="rounded-2xl bg-gradient-to-b from-orange-50 to-orange-100 border border-orange-300 px-3 py-2 text-center">
                <p className="text-[10px] font-bold text-orange-800">{ui.streakLabel}</p>
                <p className="text-lg sm:text-xl font-black text-orange-950">
                  🔥 {toNativeDigits7L(stats.currentStreak, payload.lang)}
                </p>
              </div>
              <div className="rounded-2xl bg-gradient-to-b from-indigo-50 to-indigo-100 border border-indigo-300 px-3 py-2 text-center">
                <p className="text-[10px] font-bold text-indigo-800">{ui.levelLabel} {toNativeDigits7L(stats.levelInfo.level, payload.lang)}</p>
                <p className="text-xs sm:text-sm font-black text-indigo-950 leading-tight mt-0.5">
                  {stats.levelInfo.title}
                </p>
              </div>
            </div>
          </div>

          {/* Level XP Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-900 mb-1">
              <span>{payload.ageSpec.gameMechanicTitle[payload.lang]}</span>
              <span>
                {toNativeDigits7L(stats.completedDayCount, payload.lang)} / {toNativeDigits7L(100, payload.lang)} {ui.dayLabel}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-amber-100 border border-amber-300 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-all duration-300"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>

          {/* Earned Badges Bar */}
          {stats.unlockedBadges.length > 0 && (
            <div className="mt-3 pt-3 border-t border-amber-200 flex flex-wrap gap-2">
              {stats.unlockedBadges.map((b) => (
                <span
                  key={b.dayNumber}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-yellow-200 to-amber-300 border border-amber-500 text-amber-950 text-xs font-black shadow-xs"
                >
                  🏆 {ui.dayLabel} {toNativeDigits7L(b.dayNumber, payload.lang)}: {b.label}
                </span>
              ))}
            </div>
          )}

          {/* Planetary Character Virtues Live Growth Meters */}
          <div className="mt-4 pt-3 border-t border-amber-200">
            <p className="text-xs font-black text-amber-950 mb-2">
              🌟 {charUi.characterGuildTitle}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
              {[
                { label: charUi.smoothSpeechLabel, val: stats.virtueMeters.smoothSpeech, bar: "bg-sky-500" },
                { label: charUi.helpingNatureLabel, val: stats.virtueMeters.helpingNature, bar: "bg-emerald-500" },
                { label: charUi.empathyLabel, val: stats.virtueMeters.empathy, bar: "bg-rose-500" },
                { label: charUi.calmFocusLabel, val: stats.virtueMeters.calmFocus, bar: "bg-amber-500" }
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-amber-50/80 border border-amber-200 p-2">
                  <div className="flex items-center justify-between font-bold text-amber-950 mb-1">
                    <span className="truncate">{item.label}</span>
                    <span>{toNativeDigits7L(item.val, payload.lang)}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-amber-200/70 overflow-hidden">
                    <div className={`h-full rounded-full ${item.bar} transition-all duration-300`} style={{ width: `${item.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Google Calendar + .ics 100-Day Reminder Sync */}
          <div className="mt-4 pt-3 border-t border-amber-200 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-2">
              <a
                href={payload.googleCalRichUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white text-xs font-extrabold shadow-md transition-all"
              >
                <span>📅</span>
                <span>{ui.addGoogleCalBtn}</span>
              </a>
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 text-xs font-extrabold transition-all"
              >
                <span>📲</span>
                <span>{ui.downloadIcsBtn}</span>
              </button>
            </div>
            <a
              href={`tel:${payload.panditPhone || "9972339362"}`}
              className="text-xs font-bold text-amber-800 hover:text-amber-950 underline"
            >
              📞 Shreeram Pandit ({payload.panditPhone || "9972339362"})
            </a>
          </div>
        </section>

        {/* 100-Day Interactive Map Explorer (10 Arcs x 10 Days) */}
        <section className="rounded-3xl bg-white border-2 border-amber-300 shadow-md p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm sm:text-base font-black text-amber-950">
              🗺️ {ui.quest100Title}
            </h3>
            <span className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
              {currentDay.arcTitle}
            </span>
          </div>

          {/* 10-Day Arc Selector Tabs */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {Array.from({ length: 10 }, (_, idx) => {
              const startD = idx * 10 + 1;
              const endD = (idx + 1) * 10;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedArcIdx(idx);
                    if (selectedDayNum < startD || selectedDayNum > endD) {
                      setSelectedDayNum(startD);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition-all ${
                    selectedArcIdx === idx
                      ? "bg-amber-800 text-amber-50 border-amber-900 shadow-xs"
                      : "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100"
                  }`}
                >
                  {toNativeDigits7L(startD, payload.lang)}–{toNativeDigits7L(endD, payload.lang)}
                </button>
              );
            })}
          </div>

          {/* 10 Day Tiles */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {visibleArcDays.map((d) => {
              const isSelected = d.dayNumber === selectedDayNum;
              const isDone = stats.dayCompletedFlags[d.dayNumber - 1];
              const isMilestone = Boolean(d.badgeReward);
              return (
                <button
                  key={d.dayNumber}
                  type="button"
                  onClick={() => setSelectedDayNum(d.dayNumber)}
                  className={`relative rounded-2xl p-2 text-center border-2 transition-all ${
                    isSelected
                      ? "bg-gradient-to-b from-amber-500 to-orange-600 text-white border-amber-900 shadow-md scale-[1.03]"
                      : isDone
                      ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                      : "bg-amber-50/70 border-amber-200 text-amber-950 hover:border-amber-400"
                  }`}
                >
                  <p className="text-[10px] font-bold opacity-80">{ui.dayLabel}</p>
                  <p className="text-base font-black leading-tight">
                    {toNativeDigits7L(d.dayNumber, payload.lang)}
                  </p>
                  <span className="text-xs block mt-0.5">
                    {isDone ? "✅" : isMilestone ? "🏆" : d.vibeBand === "high" ? "🟢" : d.vibeBand === "caution" ? "🟡" : "🟠"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Day Game & Audio Arena */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 7 Cols: Voice Mantra Player + 3 Interactive Missions */}
          <div className="lg:col-span-7 space-y-5">
            {/* Voice Mantra Player Card */}
            <div className="rounded-3xl bg-gradient-to-br from-amber-950 via-red-950 to-amber-900 text-amber-50 border-2 border-amber-400 shadow-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-black">
                  {ui.dayLabel} {toNativeDigits7L(currentDay.dayNumber, payload.lang)} / {toNativeDigits7L(100, payload.lang)} · {currentDay.ymd} ({currentDay.weekdayLabel})
                </span>
                <span className="text-xs font-bold text-amber-200">
                  {currentDay.vibeLabel}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-black text-amber-300">
                🕉️ {currentDay.mantraTitle}
              </h3>

              <div className="mt-3 p-4 rounded-2xl bg-black/35 border border-amber-400/40">
                <p className="text-base sm:text-lg font-extrabold text-white leading-relaxed">
                  {currentDay.mantraScript}
                </p>
                <p className="text-xs text-amber-200/90 mt-2 italic">
                  {currentDay.mantraPhonetic}
                </p>
                <p className="text-xs sm:text-sm text-amber-100 mt-2.5 leading-relaxed border-t border-amber-400/20 pt-2">
                  {currentDay.mantraMeaning}
                </p>
              </div>

              {/* TTS Button + Chant Counter */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleMantraAudio}
                  className="flex-1 min-w-[220px] py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-300 hover:to-yellow-200 text-amber-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                >
                  {audioStatus === "loading" ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-amber-950 border-t-transparent animate-spin" />
                      <span>{ui.loadingAudioLabel}</span>
                    </>
                  ) : audioStatus === "playing" ? (
                    <>
                      <span className="animate-pulse">🔊</span>
                      <span>{ui.playingAudioLabel} ({ui.stopAudioBtn})</span>
                    </>
                  ) : (
                    <>
                      <span>▶️</span>
                      <span>{ui.playMantraBtn}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    saveProgress({
                      ...progress,
                      xpBonus: (progress.xpBonus || 0) + 5,
                      chantsCompleted: (progress.chantsCompleted || 0) + 1
                    })
                  }
                  className="px-4 py-3 rounded-2xl bg-amber-800/80 hover:bg-amber-700 border border-amber-400/50 text-amber-100 text-xs font-extrabold transition-all"
                >
                  🙏 +5 XP ({toNativeDigits7L(progress.chantsCompleted || 0, payload.lang)}x)
                </button>
              </div>
            </div>

            {/* 3 Interactive Daily Missions */}
            <div className="rounded-3xl bg-white border-2 border-amber-300 shadow-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-black text-amber-950">
                  🎮 {ui.missionLabel}
                </h4>
                <span className="text-xs font-extrabold text-amber-800">
                  {toNativeDigits7L(currentDayMissionsDone, payload.lang)} / {toNativeDigits7L(3, payload.lang)}
                </span>
              </div>

              <div className="space-y-3">
                {currentDay.missions.map((m) => {
                  const checked = Boolean(progress.completedMissions[`${currentDay.dayNumber}:${m.id}`]);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMission(currentDay.dayNumber, m.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                        checked
                          ? "bg-emerald-50 border-emerald-500 shadow-xs"
                          : "bg-amber-50/50 border-amber-200 hover:border-amber-400"
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center text-sm font-black shrink-0 border ${
                          checked
                            ? "bg-emerald-500 text-white border-emerald-600"
                            : "bg-white text-amber-900 border-amber-300"
                        }`}
                      >
                        {checked ? "✓" : m.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm font-extrabold ${checked ? "line-through text-emerald-900" : "text-amber-950"}`}>
                            {m.title}
                          </p>
                          <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[11px] font-black shrink-0">
                            +{toNativeDigits7L(m.xp, payload.lang)} XP
                          </span>
                        </div>
                        <p className="text-xs text-amber-900/90 mt-1 leading-relaxed">
                          {m.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {isCurrentDayFullyDone && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-center font-black text-sm shadow-md">
                  🎉 {ui.completeDayToast}!
                  {currentDay.badgeReward ? ` · 🏆 ${currentDay.badgeReward}` : ""}
                </div>
              )}
            </div>

            {/* SDT Autonomy Choice Side-Quests + Family Co-Op Pact */}
            <div className="rounded-3xl bg-white border-2 border-emerald-300 shadow-lg p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-black text-emerald-950">
                  🤝 {charUi.chooseQuestTitle}
                </h4>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[11px] font-bold">
                  🪐 {charUi.planetPowerLabel}: {rulerPlanetName} (H{toNativeDigits7L(currentDay.rulerNatalHouse, payload.lang)})
                </span>
              </div>
              <p className="text-xs font-bold text-amber-900">
                {currentDay.planetVirtueTag}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentDay.choiceQuests.map((cq) => {
                  const checked = Boolean(progress.completedMissions[`${currentDay.dayNumber}:${cq.id}`]);
                  return (
                    <button
                      key={cq.id}
                      type="button"
                      onClick={() => toggleMission(currentDay.dayNumber, cq.id)}
                      className={`text-left p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                        checked
                          ? "bg-emerald-50 border-emerald-500 shadow-xs"
                          : "bg-orange-50/50 border-amber-200 hover:border-emerald-400"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-black text-amber-950">
                            {checked ? "✅" : cq.icon} {cq.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-950 text-[10px] font-black shrink-0">
                            +{toNativeDigits7L(cq.xp, payload.lang)} XP
                          </span>
                        </div>
                        <p className="text-xs text-amber-900/90 leading-relaxed">{cq.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Cooperative Family Pact */}
              <button
                type="button"
                onClick={() => toggleMission(currentDay.dayNumber, "coop")}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                  progress.completedMissions[`${currentDay.dayNumber}:coop`]
                    ? "bg-teal-50 border-teal-500"
                    : "bg-amber-50/70 border-amber-300 hover:border-teal-400"
                }`}
              >
                <span className="text-xl shrink-0">
                  {progress.completedMissions[`${currentDay.dayNumber}:coop`] ? "✅" : "👨‍👩‍👧"}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-black text-teal-950">{charUi.coopPactTitle}</p>
                    <span className="px-2 py-0.5 rounded-full bg-teal-200 text-teal-950 text-[10px] font-black">
                      +{toNativeDigits7L(20, payload.lang)} XP
                    </span>
                  </div>
                  <p className="text-xs text-amber-950 mt-1">{currentDay.coopFamilyMove}</p>
                </div>
              </button>
            </div>
          </div>

          {/* Right 5 Cols: Focus Boss Timer + Smooth Speech Rewind + Parent Read-Aloud */}
          <div className="lg:col-span-5 space-y-5">
            {/* Interactive 5-Sec Smooth Speech Rewind Card */}
            <div className="rounded-3xl bg-gradient-to-br from-rose-50 via-white to-emerald-50 border-2 border-amber-400 shadow-lg p-5 space-y-3">
              <h4 className="text-base font-black text-amber-950">
                💬 {charUi.rewindTitle}
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed">
                {charUi.rewindSub}
              </p>

              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-rose-100/70 border border-rose-300 p-2.5">
                  <p className="text-[10px] font-black text-rose-800">{charUi.roughSpeechTag}</p>
                  <p className="text-rose-950 font-semibold mt-0.5">{currentDay.roughSpeechExample}</p>
                </div>
                <div className="rounded-xl bg-emerald-100/70 border border-emerald-400 p-2.5">
                  <p className="text-[10px] font-black text-emerald-800">{charUi.smoothSpeechTag}</p>
                  <p className="text-emerald-950 font-bold mt-0.5">{currentDay.smoothSpeechExample}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={rewindSeconds > 0}
                onClick={() => {
                  setRewindJustDone(false);
                  setRewindSeconds(5);
                }}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-black text-xs shadow-md transition-all disabled:opacity-80"
              >
                {rewindSeconds > 0
                  ? `🌬️ ${toNativeDigits7L(rewindSeconds, payload.lang)}s...`
                  : charUi.rewindBtn}
              </button>
              {rewindJustDone && (
                <p className="text-xs font-extrabold text-emerald-700 text-center">
                  ✨ {charUi.rewindDoneText}
                </p>
              )}
            </div>
            {/* Interactive Focus Quest Timer */}
            <div className="rounded-3xl bg-white border-2 border-indigo-300 shadow-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-base font-black text-indigo-950">
                  ⏱️ {ui.focusTimerLabel}
                </h4>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">
                  {toNativeDigits7L(currentDay.focusDurationMinutes, payload.lang)} min
                </span>
              </div>
              <p className="text-xs text-indigo-800 mb-4 leading-relaxed">
                {payload.ageSpec.screenAntidote[payload.lang]}
              </p>

              <div className="rounded-2xl bg-gradient-to-br from-indigo-950 to-slate-900 text-white p-5 text-center border-2 border-indigo-400">
                <p className="text-4xl font-black tracking-wider text-amber-300">
                  {formatTimer(secondsLeft)}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-all"
                  >
                    {timerRunning ? ui.pauseTimerBtn : ui.startTimerBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(defaultSeconds);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition-all"
                  >
                    {ui.resetTimerBtn}
                  </button>
                </div>
              </div>
            </div>

            {/* Parent / Coach Read-Aloud Co-Play Card */}
            <div className="rounded-3xl bg-gradient-to-br from-orange-50 to-amber-100 border-2 border-amber-400 shadow-md p-5 space-y-3">
              <h4 className="text-sm sm:text-base font-black text-amber-950">
                👪 {ui.parentCoPlayLabel}
              </h4>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed bg-white/80 p-3.5 rounded-2xl border border-amber-300">
                {currentDay.parentTip}
              </p>

              <div className="pt-2 border-t border-amber-300">
                <p className="text-xs font-black text-amber-950 mb-1">
                  💎 {ui.storyUnlockLabel}
                </p>
                <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                  {currentDay.storyOrWisdom}
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="text-center text-xs font-bold text-amber-800 pt-2">
          {ui.blessingFooter}
        </footer>
      </main>
    </div>
  );
}
