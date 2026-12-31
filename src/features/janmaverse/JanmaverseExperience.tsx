/**
 * Baggona Panchanga — Janmaverse Interactive Gen Z Game Experience
 *
 * Tech Stack (all verified open-source packages):
 * - `xstate` v5 state machine (`intro → act1_free → paywall → act2_roots → act3_quiz → act4_boss → act5_scrub → act6_card`)
 * - `inkjs` interactive branching story graph for Act 2 Father & Mother Doors
 * - `Three.js` + `GSAP` smooth cosmic zoom universe (`JanmaverseUniverse3D`)
 * - `motion/react` snappy transitions (`AnimatePresence` + `animate`, zero `whileInView` dependency)
 * - `canvas-confetti` XP micro-celebrations
 * - `html2canvas` downloadable privacy-safe 9:16 IG Story Aura Card PNG
 *
 * Portaled directly to `document.body` (`fixed inset-0 h-[100dvh] w-screen z-[99999]`) so ZERO
 * header navigation or background gap can ever peek through on locked public links!
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { createActor, createMachine } from "xstate";
import { Story } from "inkjs";
import confetti from "canvas-confetti";
import html2canvas from "html2canvas";
import type { JanmaverseData } from "./janmaverseEngine";
import { JANMAVERSE_UI } from "./janmaverseLocale";
import { JanmaverseUniverse3D, type JanmaverseStage } from "./JanmaverseUniverse3D";

// Pre-compiled Ink v21 branching narrative graph for Act 2 Origin Doors
const PARENT_DOORS_INK_JSON = {
  inkVersion: 21,
  root: [
    [{ "->": "start" }, ["done", { "#n": "g-0" }], null],
    "done",
    {
      start: [
        [
          "#", "^door_choice", "/#",
          "ev", "str", "^warm", "/str", "/ev", { "*": ".^.c-0", flg: 20 },
          "ev", "str", "^growth", "/str", "/ev", { "*": ".^.c-1", flg: 20 },
          {
            "c-0": ["^ ", { "->": "warm" }, "\n", { "#f": 5 }],
            "c-1": ["^ ", { "->": "growth" }, "\n", { "#f": 5 }]
          }
        ],
        null
      ],
      warm: ["#", "^branch_warm", "/#", "end", null],
      growth: ["#", "^branch_growth", "/#", "end", null]
    }
  ],
  listDefs: {}
};

function createJanmaverseMachine(initialPaid: boolean) {
  return createMachine({
    id: "janmaverse",
    initial: "intro",
    states: {
      intro: { on: { ENTER: "act1_free" } },
      act1_free: {
        on: {
          NEXT: initialPaid ? "act2_roots" : "paywall",
          OPEN_PAYWALL: "paywall",
          UNLOCKED_NEXT: "act2_roots"
        }
      },
      paywall: {
        on: {
          UNLOCK: "act2_roots",
          BACK: "act1_free"
        }
      },
      act2_roots: { on: { NEXT: "act3_quiz", BACK: "act1_free" } },
      act3_quiz: { on: { NEXT: "act4_boss", BACK: "act2_roots" } },
      act4_boss: { on: { NEXT: "act5_scrub", BACK: "act3_quiz" } },
      act5_scrub: { on: { NEXT: "act6_card", BACK: "act4_boss" } },
      act6_card: { on: { REPLAY: "act1_free", BACK: "act5_scrub" } }
    }
  });
}

function fireConfettiSafe() {
  if (typeof window === "undefined") return;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;
  try {
    confetti({ particleCount: 48, spread: 64, origin: { y: 0.72 } });
  } catch {
    // Non-browser test environments safely skip canvas confetti
  }
}

export interface JanmaverseExperienceProps {
  data: JanmaverseData;
  isPublicLocked?: boolean;
  onClose?: () => void;
  onRequestCheckout?: (tier: "single" | "duo") => void;
}

const ORDERED_ACTS: JanmaverseStage[] = [
  "act1_free",
  "act2_roots",
  "act3_quiz",
  "act4_boss",
  "act5_scrub",
  "act6_card"
];

export const JanmaverseExperience: React.FC<JanmaverseExperienceProps> = ({
  data,
  isPublicLocked = false,
  onClose,
  onRequestCheckout
}) => {
  const ui = JANMAVERSE_UI[data.seed.lang] || JANMAVERSE_UI.en;

  const machine = useMemo(() => createJanmaverseMachine(Boolean(data.seed.paid)), [data.seed.paid]);
  const actorRef = useRef<ReturnType<typeof createActor<typeof machine>> | null>(null);

  const [stage, setStage] = useState<JanmaverseStage>("intro");
  const [unlocked, setUnlocked] = useState<boolean>(Boolean(data.seed.paid));
  const [xp, setXp] = useState<number>(20);
  const [upliftingOnly, setUpliftingOnly] = useState<boolean>(Boolean(data.seed.upliftingOnly));
  const [selectedTier, setSelectedTier] = useState<"single" | "duo">(data.seed.tier || "single");

  // Act 2 — InkJS interactive door state
  const [activeDoor, setActiveDoor] = useState<"father" | "mother" | null>(null);
  const [doorBranch, setDoorBranch] = useState<"warm" | "growth" | null>(null);
  const [visitedDoors, setVisitedDoors] = useState<{ father: boolean; mother: boolean }>({
    father: false,
    mother: false
  });
  const [inkChoices, setInkChoices] = useState<Array<{ index: number; text: string }>>([]);
  const inkStoryRef = useRef<Story | null>(null);

  // Act 3 — Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  // Act 5 — Time Scrub year index (0..4)
  const [yearIdx, setYearIdx] = useState<number>(0);

  // Act 6 — Export & Share state
  const auraCardRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  // Lock body scrolling cleanly while fullscreen Janmaverse is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Boot XState v5 actor
  useEffect(() => {
    const actor = createActor(machine);
    actorRef.current = actor;
    const sub = actor.subscribe((snapshot) => {
      setStage(snapshot.value as JanmaverseStage);
    });
    actor.start();
    return () => {
      sub.unsubscribe();
      actor.stop();
      actorRef.current = null;
    };
  }, [machine]);

  const sendEvent = (type: "ENTER" | "NEXT" | "BACK" | "UNLOCK" | "UNLOCKED_NEXT" | "OPEN_PAYWALL" | "REPLAY") => {
    actorRef.current?.send({ type });
  };

  const openInkDoor = (role: "father" | "mother") => {
    setActiveDoor(role);
    setDoorBranch(null);
    const story = new Story(JSON.stringify(PARENT_DOORS_INK_JSON));
    inkStoryRef.current = story;
    try {
      while (story.canContinue) story.Continue();
      setInkChoices(
        story.currentChoices.map((c) => ({ index: c.index, text: c.text }))
      );
    } catch {
      setInkChoices([
        { index: 0, text: "warm" },
        { index: 1, text: "growth" }
      ]);
    }
    if (!visitedDoors[role]) {
      setVisitedDoors((prev) => {
        const next = { ...prev, [role]: true };
        if (next.father && next.mother) fireConfettiSafe();
        return next;
      });
      setXp((prev) => prev + 30);
    }
  };

  const pickInkChoice = (choiceIdx: number) => {
    const story = inkStoryRef.current;
    if (!story) {
      setDoorBranch(choiceIdx === 0 ? "warm" : "growth");
      return;
    }
    try {
      story.ChooseChoiceIndex(choiceIdx);
      while (story.canContinue) story.Continue();
      const tags = story.currentTags || [];
      setDoorBranch(tags.includes("branch_growth") ? "growth" : "warm");
    } catch {
      setDoorBranch(choiceIdx === 0 ? "warm" : "growth");
    }
  };

  const handleQuizAnswer = (qId: string, optionId: string, correctId: string, rewardXp: number) => {
    if (quizAnswers[qId]) return;
    setQuizAnswers((prev) => ({ ...prev, [qId]: optionId }));
    if (optionId === correctId) {
      setXp((prev) => prev + rewardXp);
      fireConfettiSafe();
    } else {
      setXp((prev) => prev + 10);
    }
  };

  const handleUnlock = () => {
    if (onRequestCheckout && !data.seed.paid && isPublicLocked) {
      onRequestCheckout(selectedTier);
      return;
    }
    setUnlocked(true);
    setXp((prev) => prev + 50);
    fireConfettiSafe();
    sendEvent("UNLOCK");
  };

  const handleDownloadAuraCard = async () => {
    if (!auraCardRef.current || downloading) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(auraCardRef.current, {
        scale: 2,
        backgroundColor: "#090616",
        useCORS: true
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `Baggona_Janmaverse_AuraCard_${data.safeName.replace(/\s+/g, "_")}.png`;
      a.click();
      fireConfettiSafe();
    } catch {
      // ignore export errors in headless environments
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(data.act6.shareCaption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // noop
    }
  };

  const activeActIdx = ORDERED_ACTS.indexOf(stage);
  const currentYearCard = data.act5.years[yearIdx] || data.act5.years[0]!;
  const currentDoorData = activeDoor === "father" ? data.act2.father : data.act2.mother;

  const content = (
    <div
      data-testid="janmaverse-root"
      className="fixed inset-0 m-0 h-[100dvh] w-screen z-[99999] overflow-hidden bg-[#060411] text-[#FFFDF5] select-none"
    >
      {/* 3D Animated Cosmic Backdrop */}
      <JanmaverseUniverse3D
        stage={stage}
        primaryColor={data.palette.primary}
        secondaryColor={data.palette.secondary}
        yearOffset={yearIdx}
      />

      {/* Top Glass HUD */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-3 pb-2 max-w-lg mx-auto w-full">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10px] font-bold tracking-wider text-amber-200 truncate">
            {ui.brandTag}
          </span>
          <span
            data-testid="janmaverse-xp"
            className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-200"
          >
            {xp} {ui.xpLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="janmaverse-tone-toggle"
            onClick={() => setUpliftingOnly((v) => !v)}
            className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/10 border border-white/20 hover:bg-white/20 transition"
          >
            {upliftingOnly ? `✨ ${ui.modeUplifting}` : `🌌 ${ui.modeDeep}`}
          </button>

          {!isPublicLocked && onClose && (
            <button
              type="button"
              data-testid="janmaverse-close-btn"
              onClick={onClose}
              aria-label="Close Janmaverse"
              className="w-8 h-8 rounded-full bg-white/10 border border-white/25 text-white flex items-center justify-center hover:bg-white/20 transition text-sm font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Act Progress Pills */}
      {stage !== "intro" && stage !== "paywall" && (
        <div className="relative z-20 flex items-center justify-center gap-1.5 px-4 pb-2 max-w-lg mx-auto">
          {ORDERED_ACTS.map((act, idx) => {
            const active = idx === activeActIdx;
            const done = idx < activeActIdx;
            return (
              <div
                key={act}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active ? "w-9 bg-amber-300" : done ? "w-5 bg-emerald-400/80" : "w-4 bg-white/20"
                }`}
                title={ui.actLabels[idx]}
              />
            );
          })}
        </div>
      )}

      {/* Main Scrollable Stage Viewport */}
      <div className="relative z-10 h-[calc(100dvh-76px)] overflow-y-auto px-4 pb-8 pt-2 max-w-lg mx-auto w-full flex flex-col">
        <AnimatePresence mode="wait">
          {/* INTRO PORTAL */}
          {stage === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.45 }}
              className="flex-1 flex flex-col items-center justify-center text-center gap-5 py-8"
            >
              <div
                className="px-3.5 py-1 rounded-full text-[11px] font-bold tracking-widest border"
                style={{
                  borderColor: `${data.palette.secondary}88`,
                  backgroundColor: `${data.palette.primary}25`,
                  color: data.palette.secondary
                }}
              >
                {data.isApproximateTime ? ui.approxTimeBadge : ui.exactTimeBadge}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {data.safeName}
              </h1>
              <p className="text-lg font-bold text-amber-200">{data.heroAlias}</p>
              <p className="text-sm text-white/80 max-w-xs leading-relaxed">
                {ui.portalSubtitle}
              </p>

              <button
                type="button"
                data-testid="janmaverse-enter-btn"
                onClick={() => {
                  fireConfettiSafe();
                  sendEvent("ENTER");
                }}
                className="mt-2 px-8 py-4 rounded-2xl text-sm font-extrabold tracking-wide text-[#0A0614] shadow-2xl transition transform active:scale-95"
                style={{
                  background: `linear-gradient(135deg, ${data.palette.secondary}, ${data.palette.primary})`
                }}
              >
                🚀 {ui.enterCta}
              </button>
            </motion.div>
          )}

          {/* ACT 1 — FREE SPAWN */}
          {stage === "act1_free" && (
            <motion.div
              key="act1_free"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col gap-4 py-2"
            >
              <div className="rounded-3xl bg-[#100A24]/85 border border-white/15 backdrop-blur-md p-5 space-y-3.5 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-widest text-amber-300">
                    {ui.act1Tag}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold text-amber-100">
                    {data.lagnaName} · {data.moonName} · {data.nakshatraName} ({data.pada})
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold">{data.heroAlias}</h2>
                <p
                  data-testid="janmaverse-soul-mirror"
                  className="text-[13.5px] sm:text-sm text-white/95 leading-[1.78] tracking-[0.01em]"
                >
                  {data.archetypeHook}
                </p>
                <div className="rounded-2xl bg-white/5 border border-amber-300/25 p-3.5 space-y-1.5">
                  <div className="text-[11px] font-bold text-amber-200">
                    {data.act1.elementMixLine}
                  </div>
                  <p className="text-[12.5px] text-white/85 leading-[1.7]">
                    {data.act1.elementDeepInsight}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {data.act1.triad.map((m) => (
                  <div
                    key={m.key}
                    className="rounded-2xl bg-[#120D28]/85 border border-white/15 p-4 space-y-2.5 shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="text-sm font-extrabold">{m.label}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-amber-200">
                          {m.badge}
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-amber-300 shrink-0">
                        {m.score}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${m.score}%` }}
                        transition={{ duration: 0.7 }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${data.palette.primary}, ${data.palette.secondary})`
                        }}
                      />
                    </div>
                    <p className="text-[12.5px] sm:text-[13px] text-white/90 leading-[1.72]">
                      {m.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-3 pb-4 space-y-2.5">
                {!unlocked && (
                  <p className="text-[12.5px] leading-[1.65] text-center text-amber-100/95 bg-amber-400/10 border border-amber-300/25 rounded-2xl px-3.5 py-2.5">
                    {data.act1.teaserLine}
                  </p>
                )}
                <button
                  type="button"
                  data-testid="janmaverse-act1-next"
                  onClick={() => sendEvent(unlocked ? "UNLOCKED_NEXT" : "NEXT")}
                  className="w-full py-3.5 rounded-2xl font-extrabold text-sm text-[#090616] shadow-xl active:scale-95 transition"
                  style={{
                    background: `linear-gradient(135deg, ${data.palette.secondary}, ${data.palette.primary})`
                  }}
                >
                  {unlocked ? `${ui.continueBtn} →` : `🔓 ${ui.unlockCta}`}
                </button>
              </div>
            </motion.div>
          )}

          {/* PAYWALL (₹199 Single / ₹299 Duo) */}
          {stage === "paywall" && (
            <motion.div
              key="paywall"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              data-testid="janmaverse-paywall"
              className="flex-1 flex flex-col justify-center gap-4 py-3"
            >
              <div className="rounded-3xl bg-[#140B29]/90 border border-amber-300/40 backdrop-blur-lg p-6 space-y-4 shadow-2xl">
                <div className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10px] font-bold tracking-widest text-amber-200">
                  {ui.paywallBadge}
                </div>
                <h2 className="text-2xl font-extrabold leading-snug">{ui.paywallTitle}</h2>
                <p className="text-xs text-white/80 leading-relaxed">{ui.paywallSubtitle}</p>

                <ul className="space-y-2 text-xs text-white/90">
                  {ui.paywallBullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-300 font-bold">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTier("single")}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition ${
                      selectedTier === "single"
                        ? "border-amber-300 bg-amber-400/20 text-amber-100"
                        : "border-white/15 bg-white/5 text-white/70"
                    }`}
                  >
                    {ui.singleLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTier("duo")}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition ${
                      selectedTier === "duo"
                        ? "border-pink-300 bg-pink-500/20 text-pink-100"
                        : "border-white/15 bg-white/5 text-white/70"
                    }`}
                  >
                    {ui.duoLabel}
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="janmaverse-unlock-btn"
                  onClick={handleUnlock}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400 text-[#0B0718] font-extrabold text-sm shadow-xl active:scale-95 transition"
                >
                  ✨ {ui.paywallAction} ({selectedTier === "duo" ? "₹299" : "₹199"})
                </button>

                <p className="text-[10px] text-center text-white/60">{ui.paywallDemoNote}</p>

                <button
                  type="button"
                  onClick={() => sendEvent("BACK")}
                  className="w-full py-2 text-xs text-white/65 hover:text-white transition"
                >
                  ← {ui.backBtn}
                </button>
              </div>
            </motion.div>
          )}

          {/* ACT 2 — ORIGIN DOORS (Father & Mother via InkJS branching!) */}
          {stage === "act2_roots" && (
            <motion.div
              key="act2_roots"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col gap-4 py-2"
            >
              <div className="space-y-1 text-center">
                <div className="text-[10px] font-bold tracking-widest text-rose-300">
                  {ui.act2Tag}
                </div>
                <h2 className="text-xl font-extrabold">{ui.act2Title}</h2>
                <p className="text-xs text-white/75">{ui.act2Subtitle}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(["father", "mother"] as const).map((role) => {
                  const door = data.act2[role];
                  const isOpen = activeDoor === role;
                  const seen = visitedDoors[role];
                  return (
                    <button
                      key={role}
                      type="button"
                      data-testid={`janmaverse-door-${role}`}
                      onClick={() => openInkDoor(role)}
                      className={`rounded-3xl p-4 text-left border transition-all backdrop-blur-md ${
                        isOpen
                          ? "bg-amber-400/20 border-amber-300 shadow-lg scale-[1.02]"
                          : "bg-[#130C28]/80 border-white/15 hover:border-amber-300/60"
                      }`}
                    >
                      <div className="text-2xl mb-1.5">{role === "father" ? "☀️" : "🌙"}</div>
                      <div className="text-sm font-extrabold">{door.title}</div>
                      <div className="text-[10px] text-amber-200/80 mt-0.5">{door.toneTag}</div>
                      {seen && (
                        <div className="mt-2 text-[10px] text-emerald-300 font-bold">
                          ✓ {ui.doorUnlocked}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {activeDoor && (
                <div
                  data-testid="janmaverse-door-story"
                  className="rounded-3xl bg-[#140D2A]/90 border border-white/15 p-5 space-y-3 shadow-2xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-200">
                      {currentDoorData.title} · {currentDoorData.strengthTitle}
                    </span>
                    <span className="text-[10px] text-white/60">{currentDoorData.planetName}</span>
                  </div>

                  <p className="text-xs text-white/75">{ui.doorPrompt}</p>
                  <div className="flex flex-col gap-2">
                    {inkChoices.map((c) => {
                      const label =
                        activeDoor === "father"
                          ? c.index === 0
                            ? ui.choiceFatherWarm
                            : ui.choiceFatherGrowth
                          : c.index === 0
                          ? ui.choiceMotherWarm
                          : ui.choiceMotherGrowth;
                      return (
                        <button
                          key={c.index}
                          type="button"
                          onClick={() => pickInkChoice(c.index)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-amber-400/25 border border-white/15 text-xs font-semibold transition"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  {doorBranch && (
                    <div className="pt-3 space-y-3 border-t border-white/10">
                      <p className="text-[13px] sm:text-[13.5px] leading-[1.78] text-white/95">
                        {doorBranch === "growth"
                          ? currentDoorData.growthLine
                          : upliftingOnly
                          ? currentDoorData.warmLine
                          : currentDoorData.deepReflectionLine}
                      </p>
                      <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-3.5 text-[12px] leading-[1.65] text-emerald-100">
                        <strong>{ui.ritualLabel}:</strong> {currentDoorData.tinyRitual}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {visitedDoors.father && visitedDoors.mother && (
                <div className="text-center text-xs font-bold text-emerald-300">
                  🎉 {ui.bothDoorsDone}
                </div>
              )}

              <div className="mt-auto pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => sendEvent("BACK")}
                  className="px-4 py-3 rounded-2xl bg-white/10 text-xs font-bold"
                >
                  ← {ui.backBtn}
                </button>
                <button
                  type="button"
                  data-testid="janmaverse-act2-next"
                  onClick={() => sendEvent("NEXT")}
                  className="flex-1 py-3 rounded-2xl font-extrabold text-sm text-[#090616] bg-gradient-to-r from-amber-300 to-orange-400"
                >
                  {ui.continueBtn} →
                </button>
              </div>
            </motion.div>
          )}

          {/* ACT 3 — PLOT TWIST QUIZ + BUFFS / GLITCHES */}
          {stage === "act3_quiz" && (
            <motion.div
              key="act3_quiz"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col gap-3.5 py-2"
            >
              <div className="space-y-1 text-center">
                <div className="text-[10px] font-bold tracking-widest text-sky-300">
                  {ui.act3Tag}
                </div>
                <h2 className="text-xl font-extrabold">{ui.act3Title}</h2>
                <p className="text-[11px] text-amber-200">{ui.quizBonus}</p>
              </div>

              {data.act3.quiz.map((q) => {
                const chosen = quizAnswers[q.id];
                const isRight = chosen === q.correctOptionId;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#100D2B]/85 border border-white/15 p-4 space-y-2.5"
                  >
                    <p className="text-xs font-bold">{q.prompt}</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {q.options.map((opt) => {
                        const selected = chosen === opt.id;
                        const correct = chosen && opt.id === q.correctOptionId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              handleQuizAnswer(q.id, opt.id, q.correctOptionId, q.xp)
                            }
                            className={`px-2 py-2 rounded-xl text-[11px] font-bold border transition ${
                              correct
                                ? "bg-emerald-500/30 border-emerald-300 text-emerald-100"
                                : selected
                                ? "bg-rose-500/25 border-rose-300 text-rose-100"
                                : "bg-white/10 border-white/15 hover:bg-white/20"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && (
                      <p className="text-[11px] text-amber-200">
                        {isRight ? ui.correctLabel : ui.revealedLabel} → <strong>{q.revealText}</strong>
                      </p>
                    )}
                  </div>
                );
              })}

              <div className="space-y-2">
                <div className="text-xs font-extrabold text-emerald-300">⚡ {ui.buffsTitle}</div>
                {data.act3.buffs.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-emerald-950/50 border border-emerald-400/30 p-3.5"
                  >
                    <div className="text-xs font-extrabold text-emerald-200">{b.title}</div>
                    <p className="text-[11px] text-white/80 mt-0.5">{b.summary}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-extrabold text-amber-300">🛠️ {ui.glitchesTitle}</div>
                {data.act3.glitches.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-amber-950/40 border border-amber-400/30 p-3.5 space-y-1"
                  >
                    <div className="text-xs font-extrabold text-amber-200">{g.title}</div>
                    <p className="text-[11px] text-white/80">{g.summary}</p>
                    <div className="text-[11px] text-emerald-200 pt-1">
                      <strong>{ui.patchLabel}:</strong> {g.patch}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => sendEvent("BACK")}
                  className="px-4 py-3 rounded-2xl bg-white/10 text-xs font-bold"
                >
                  ← {ui.backBtn}
                </button>
                <button
                  type="button"
                  data-testid="janmaverse-act3-next"
                  onClick={() => sendEvent("NEXT")}
                  className="flex-1 py-3 rounded-2xl font-extrabold text-sm text-[#090616] bg-gradient-to-r from-sky-300 to-indigo-300"
                >
                  {ui.continueBtn} →
                </button>
              </div>
            </motion.div>
          )}

          {/* ACT 4 — 2026 BOSS LEVEL */}
          {stage === "act4_boss" && (
            <motion.div
              key="act4_boss"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col gap-4 py-2"
            >
              <div className="rounded-3xl bg-[#160B24]/90 border border-orange-300/40 p-5 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-widest text-orange-300">
                    {ui.act4Tag}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-400/20 text-orange-200 text-[11px] font-extrabold">
                    {data.act4.bossScore}%
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold">{data.act4.bossTitle}</h2>
                <p className="text-[13px] sm:text-[13.5px] text-white/95 leading-[1.78]">{data.act4.bossSummary}</p>

                <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-bold">
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                    {ui.transitLabel}: Shani {data.act4.shaniTransitHouse}H · Guru {data.act4.guruTransitHouse}H
                  </span>
                  {data.act4.yogakarakaName && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200">
                      ★ {data.act4.yogakarakaName}
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-950/55 border border-emerald-400/35 p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-emerald-300">
                  🎯 {ui.sideQuestTitle}
                </div>
                <p className="text-xs text-white/90 leading-relaxed">{data.act4.sideQuest}</p>
              </div>

              <div className="rounded-2xl bg-indigo-950/55 border border-indigo-400/35 p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-indigo-200">
                  🪔 {ui.anchorTitle}
                </div>
                <p className="text-xs text-white/90 leading-relaxed">{data.act4.spiritualAnchor}</p>
              </div>

              <div className="mt-auto pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => sendEvent("BACK")}
                  className="px-4 py-3 rounded-2xl bg-white/10 text-xs font-bold"
                >
                  ← {ui.backBtn}
                </button>
                <button
                  type="button"
                  data-testid="janmaverse-act4-next"
                  onClick={() => sendEvent("NEXT")}
                  className="flex-1 py-3 rounded-2xl font-extrabold text-sm text-[#090616] bg-gradient-to-r from-orange-300 to-amber-300"
                >
                  {ui.continueBtn} →
                </button>
              </div>
            </motion.div>
          )}

          {/* ACT 5 — 5-YEAR TIME SCRUB */}
          {stage === "act5_scrub" && (
            <motion.div
              key="act5_scrub"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col gap-4 py-2"
            >
              <div className="space-y-1 text-center">
                <div className="text-[10px] font-bold tracking-widest text-emerald-300">
                  {ui.act5Tag}
                </div>
                <h2 className="text-xl font-extrabold">{ui.act5Title}</h2>
                <p className="text-xs text-white/70">{ui.act5Hint}</p>
              </div>

              <div className="rounded-2xl bg-[#10142A]/85 border border-white/15 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  {data.act5.years.map((y, idx) => (
                    <button
                      key={y.year}
                      type="button"
                      onClick={() => setYearIdx(idx)}
                      className={`px-2 py-1 rounded-lg transition ${
                        idx === yearIdx
                          ? "bg-emerald-400 text-[#07101A]"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {y.year}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  aria-label="5-Year Timeline Slider"
                  data-testid="janmaverse-year-slider"
                  min={0}
                  max={4}
                  step={1}
                  value={yearIdx}
                  onChange={(e) => setYearIdx(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div className="rounded-3xl bg-[#110D28]/90 border border-emerald-300/35 p-5 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold text-emerald-300">
                      {currentYearCard.spanLabel} · {currentYearCard.tierLabel}
                    </div>
                    <h3 className="text-xl font-extrabold">{currentYearCard.headline}</h3>
                  </div>
                  <div className="text-2xl font-black text-amber-300">
                    {currentYearCard.score}%
                  </div>
                </div>

                <div className="text-[11px] font-semibold text-white/75">
                  {currentYearCard.bhuktiLabel} · {currentYearCard.transitTag}
                </div>

                <div className="space-y-2 text-xs pt-1">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/25 p-3">
                    <strong>{ui.opportunityLabel}:</strong> {currentYearCard.opportunity}
                  </div>
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/25 p-3">
                    <strong>{ui.watchoutLabel}:</strong> {currentYearCard.watchOut}
                  </div>
                  <div className="rounded-xl bg-indigo-500/15 border border-indigo-400/25 p-3">
                    <strong>{ui.ruleLabel}:</strong> {currentYearCard.rule}
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => sendEvent("BACK")}
                  className="px-4 py-3 rounded-2xl bg-white/10 text-xs font-bold"
                >
                  ← {ui.backBtn}
                </button>
                <button
                  type="button"
                  data-testid="janmaverse-act5-next"
                  onClick={() => {
                    fireConfettiSafe();
                    sendEvent("NEXT");
                  }}
                  className="flex-1 py-3 rounded-2xl font-extrabold text-sm text-[#090616] bg-gradient-to-r from-emerald-300 to-yellow-300"
                >
                  {ui.continueBtn} →
                </button>
              </div>
            </motion.div>
          )}

          {/* ACT 6 — 9:16 IG STORY AURA CARD + GIFT / DUO UPSELL */}
          {stage === "act6_card" && (
            <motion.div
              key="act6_card"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col gap-4 py-2 items-center"
            >
              <div className="text-center space-y-1">
                <div className="text-[10px] font-bold tracking-widest text-yellow-300">
                  {ui.act6Tag}
                </div>
                <h2 className="text-xl font-extrabold">{ui.act6Title}</h2>
              </div>

              {/* Privacy-Safe Shareable Card (NO DOB, NO Birth Time, NO Coordinates!) */}
              <div
                ref={auraCardRef}
                data-testid="janmaverse-aura-card"
                className="w-full max-w-[290px] aspect-[9/14] rounded-3xl p-5 flex flex-col justify-between border border-amber-300/60 shadow-2xl relative overflow-hidden"
                style={{
                  background: `linear-gradient(155deg, #110A29 0%, ${data.palette.primary}38 55%, #070411 100%)`
                }}
              >
                <div className="space-y-1">
                  <div className="text-[10px] font-bold tracking-[0.22em] text-amber-200/90">
                    {ui.brandTag}
                  </div>
                  <div className="text-2xl font-black leading-tight">{data.safeName}</div>
                  <div className="text-sm font-bold" style={{ color: data.palette.secondary }}>
                    {data.act6.auraCardAlias}
                  </div>
                </div>

                <div className="my-2 text-center space-y-2">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-2 border-amber-300/60 bg-black/30 text-3xl font-black text-amber-200 shadow-inner">
                    {data.act6.vibeScore2026}%
                  </div>
                  <div className="text-xs font-semibold text-white/85">
                    {data.act6.privacySafeSubtitle}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {data.act6.topBuffBadges.map((b) => (
                      <span
                        key={b}
                        className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold"
                      >
                        ★ {b}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-center text-amber-100/90 italic pt-1">
                    “{data.act6.mantraMotto}”
                  </p>
                </div>
              </div>

              <p className="text-[10px] text-center text-white/60 max-w-xs">{ui.privacyNote}</p>

              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadAuraCard}
                  disabled={downloading}
                  className="py-3 rounded-2xl bg-amber-300 text-[#090616] font-extrabold text-xs"
                >
                  {downloading ? ui.downloadingCard : `⬇️ ${ui.downloadCard}`}
                </button>
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="py-3 rounded-2xl bg-white/10 border border-white/20 font-bold text-xs"
                >
                  {copiedCaption ? `✓ ${ui.copied}` : `📋 ${ui.copyShareText}`}
                </button>
              </div>

              {/* Gift / Duo Upsell */}
              <div className="w-full rounded-2xl bg-[#160D2D]/85 border border-pink-400/35 p-4 text-center space-y-2">
                <div className="text-sm font-extrabold text-pink-200">🎁 {ui.giftTitle}</div>
                <p className="text-[11px] text-white/75">{ui.giftSubtitle}</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onRequestCheckout?.("single")}
                    className="py-2 rounded-xl bg-white/10 border border-white/20 text-[11px] font-bold"
                  >
                    {ui.giftSingleCta}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestCheckout?.("duo")}
                    className="py-2 rounded-xl bg-pink-500/25 border border-pink-300/50 text-[11px] font-bold text-pink-100"
                  >
                    {ui.giftDuoCta}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => sendEvent("REPLAY")}
                className="text-xs text-white/70 hover:text-white underline underline-offset-4 pb-2"
              >
                ↻ {ui.replayBtn}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  if (typeof document === "undefined") return content;
  return createPortal(content, document.body);
};
