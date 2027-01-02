/**
 * Baggona Panchanga — Lightning-Fast 3D Panchanga Warp Intro ("Airtel-Ad Speed Space Entry")
 *
 * Experience Flow (~2.7 seconds high-energy launch -> locks onto personal Janma Patrika):
 *   1. Hyper-speed golden star-streak tunnel + 6 counter-rotating 3D Kala Chakra rings rushing past
 *      the camera with exponential warp deceleration ("entering your Panchanga space!").
 *   2. Crisp warm solar dawn flash settles smoothly onto the devotee's gleaming Janma Patrika card
 *      (Name, DOB, Exact/Approximate Time, Place, Lagna / Rashi / Nakshatra / Dasha).
 *   3. Bold "▶ Start Reels" button unlocks mobile WebAudio cleanly and launches their Instagram
 *      Reels / YouTube Shorts Bhavishya Audio-Story immediately!
 */

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import type { ReelsLang } from "./bhavishyaReelsToken";
import { toIndicDigits } from "../../utils/transliterator";
import {
  localizeDobDisplay,
  localizeNakshatraLabel,
  localizePlanetLabel,
  localizeProperNameForReels,
  localizeRashiLabel
} from "./reelsLocalization";

export interface ReelsWarpIntro3DProps {
  devoteeName: string;
  priestName?: string;
  dobFormatted: string;
  timeLabel: string;
  isApproximateTime?: boolean;
  place: string;
  lagna?: string;
  moonRashi?: string;
  nakshatra?: string;
  pada?: number;
  runningDasha?: string;
  language: ReelsLang;
  isPayloadReady: boolean;
  onStartReels: () => void;
}

const INTRO_I18N: Record<
  ReelsLang,
  {
    brand: string;
    warping: string;
    readyEyebrow: string;
    startBtn: string;
    preparingBtn: string;
    approxTag: string;
    skip: string;
    lagna: string;
    rashi: string;
    nak: string;
    dasha: string;
  }
> = {
  kn: {
    brand: "॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥",
    warping: "ನಿಮ್ಮ ಜನ್ಮ ಪಂಚಾಂಗ ಲೋಕಕ್ಕೆ ಪ್ರವೇಶಿಸುತ್ತಿದ್ದೇವೆ…",
    readyEyebrow: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಜನ್ಮ ಪತ್ರಿಕೆ ಸಿದ್ಧ",
    startBtn: "▶ ರೀಲ್ಸ್ ಪ್ರಾರಂಭಿಸಿ (Start Reels)",
    preparingBtn: "✨ ಪತ್ರಿಕೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…",
    approxTag: "ಅಂದಾಜು / ಚಂದ್ರ ಕುಂಡಲಿ",
    skip: "ಮುಂದಕ್ಕೆ",
    lagna: "ಲಗ್ನ",
    rashi: "ರಾಶಿ",
    nak: "ನಕ್ಷತ್ರ",
    dasha: "ದಶಾ"
  },
  hi: {
    brand: "॥ बग्गोण पंचांग ॥",
    warping: "आपके जन्म पंचांग लोक में तीव्र प्रवेश…",
    readyEyebrow: "आपकी व्यक्तिगत जन्म पत्रिका तैयार",
    startBtn: "▶ रील्स शुरू करें (Start Reels)",
    preparingBtn: "✨ पत्रिका तैयार हो रही है…",
    approxTag: "अनुमानित / चंद्र कुंडली",
    skip: "आगे बढ़ें",
    lagna: "लग्न",
    rashi: "राशि",
    nak: "नक्षत्र",
    dasha: "दशा"
  },
  te: {
    brand: "॥ బగ్గోణ పంచాంగం ॥",
    warping: "మీ జన్మ పంచాంగ లోకంలోకి వేగంగా ప్రవేశం…",
    readyEyebrow: "మీ వ్యక్తిగత జన్మ పత్రిక సిద్ధం",
    startBtn: "▶ రీల్స్ ప్రారంభించండి",
    preparingBtn: "✨ పత్రిక సిద్ధమవుతోంది…",
    approxTag: "సుమారు / చంద్ర కుండలి",
    skip: "దాటవేయి",
    lagna: "లగ్నం",
    rashi: "రాశి",
    nak: "నక్షత్రం",
    dasha: "దశ"
  },
  ta: {
    brand: "॥ பக்கோண பஞ்சாங்கம் ॥",
    warping: "உங்கள் பஞ்சாங்க உலகிற்குள் விரைந்து நுழைகிறோம்…",
    readyEyebrow: "உங்கள் ஜென்ம பத்திரிகை தயார்",
    startBtn: "▶ ரீல்ஸ் தொடங்குக",
    preparingBtn: "✨ பத்திரிகை தயாராகிறது…",
    approxTag: "தோராய / சந்திர ஜாதகம்",
    skip: "தவிர்க்க",
    lagna: "லக்னம்",
    rashi: "ராசி",
    nak: "நட்சத்திரம்",
    dasha: "தசை"
  },
  ml: {
    brand: "॥ ബഗ്ഗോണ പഞ്ചാംഗം ॥",
    warping: "നിങ്ങളുടെ ജന്മ പഞ്ചാംഗ ലോകത്തിലേക്ക് അതിവേഗ പ്രവേശനം…",
    readyEyebrow: "നിങ്ങളുടെ വ്യക്തിഗത ജന്മപത്രിക തയ്യാർ",
    startBtn: "▶ റീൽസ് തുടങ്ങുക",
    preparingBtn: "✨ പത്രിക തയ്യാറാകുന്നു…",
    approxTag: "ഏകദേശ / ചന്ദ്ര ജാതകം",
    skip: "ഒഴിവാക്കുക",
    lagna: "ലഗ്നം",
    rashi: "രാശി",
    nak: "നക്ഷത്രം",
    dasha: "ദശ"
  },
  mr: {
    brand: "॥ बग्गोण पंचांग ॥",
    warping: "तुमच्या जन्म पंचांग लोकात झटपट प्रवेश…",
    readyEyebrow: "तुमची वैयक्तिक जन्मपत्रिका तयार",
    startBtn: "▶ रील्स सुरू करा",
    preparingBtn: "✨ पत्रिका तयार होत आहे…",
    approxTag: "अंदाजे / चंद्र कुंडली",
    skip: "वगळा",
    lagna: "लग्न",
    rashi: "रास",
    nak: "नक्षत्र",
    dasha: "दशा"
  },
  en: {
    brand: "॥ Baggona Panchanga ॥",
    warping: "Entering your cosmic Panchanga space…",
    readyEyebrow: "Your Personal Janma Patrika",
    startBtn: "▶ Start Reels",
    preparingBtn: "✨ Preparing Your Patrika…",
    approxTag: "Approx / Chandra Chart",
    skip: "Skip",
    lagna: "Lagna",
    rashi: "Rashi",
    nak: "Nakshatra",
    dasha: "Dasha"
  }
};

function canRunFastWebGL(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return false;
    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    if (/jsdom/i.test(ua)) return false;
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export const ReelsWarpIntro3D: React.FC<ReelsWarpIntro3DProps> = ({
  devoteeName,
  priestName,
  dobFormatted,
  timeLabel,
  isApproximateTime = false,
  place,
  lagna,
  moonRashi,
  nakshatra,
  pada,
  runningDasha,
  language,
  isPayloadReady,
  onStartReels
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const [showPatrika, setShowPatrika] = useState<boolean>(false);
  const [webglActive, setWebglActive] = useState<boolean>(false);

  const ui = INTRO_I18N[language] || INTRO_I18N.en;
  const displayDevotee = localizeProperNameForReels(devoteeName, language, "devotee");
  const displayPriest = priestName ? localizeProperNameForReels(priestName, language, "priest") : "";
  const displayPlace = localizeProperNameForReels(place, language, "place");
  const displayDob = localizeDobDisplay(dobFormatted, language);
  const displayTime = language === "en" ? timeLabel : toIndicDigits(timeLabel, language);
  const displayLagna = localizeRashiLabel(lagna, language);
  const displayMoon = localizeRashiLabel(moonRashi, language);
  const displayNak = localizeNakshatraLabel(nakshatra, language);
  const displayPada = pada ? (language === "en" ? String(pada) : toIndicDigits(pada, language)) : "";
  const displayDasha = localizePlanetLabel(runningDasha, language);

  useEffect(() => {
    // Safety timer guarantees Patrika always locks in cleanly within 2.5s even on slow mobile GPUs
    const revealTimer = window.setTimeout(() => setShowPatrika(true), canRunFastWebGL() ? 2250 : 120);

    if (!canRunFastWebGL() || !hostRef.current) {
      return () => window.clearTimeout(revealTimer);
    }

    let cancelled = false;
    let rafId = 0;
    const cleanups: Array<() => void> = [];

    const mountWarp = async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !hostRef.current) return;

        const host = hostRef.current;
        const w = Math.max(host.clientWidth, window.innerWidth, 320);
        const h = Math.max(host.clientHeight, window.innerHeight, 320);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0b0f1f, 0.014);

        const camera = new THREE.PerspectiveCamera(68, w / h, 0.1, 240);
        camera.position.set(0, 0, 12);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.setClearColor(0x000000, 0);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const geos: Array<{ dispose: () => void }> = [];
        const mats: Array<{ dispose: () => void }> = [];

        // 340 Hyper-Speed Airtel-style Golden Lightning Star Streaks
        const streakCount = 340;
        const streakPositions = new Float32Array(streakCount * 6);
        const streakSpeeds = new Float32Array(streakCount);
        const streakColors = new Float32Array(streakCount * 6);
        const cGold = new THREE.Color(0xffd76a);
        const cWhite = new THREE.Color(0xfffdf2);
        const cCyan = new THREE.Color(0x9be2ff);

        for (let i = 0; i < streakCount; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 1.6 + Math.random() * 14.5;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const z = 12 - Math.random() * 150;
          const len = 3.2 + Math.random() * 6.5;

          const base = i * 6;
          streakPositions[base] = x;
          streakPositions[base + 1] = y;
          streakPositions[base + 2] = z;
          streakPositions[base + 3] = x;
          streakPositions[base + 4] = y;
          streakPositions[base + 5] = z - len;

          streakSpeeds[i] = 1.15 + Math.random() * 1.65;
          const col = i % 5 === 0 ? cCyan : i % 2 === 0 ? cGold : cWhite;
          streakColors[base] = col.r;
          streakColors[base + 1] = col.g;
          streakColors[base + 2] = col.b;
          streakColors[base + 3] = col.r * 0.25;
          streakColors[base + 4] = col.g * 0.25;
          streakColors[base + 5] = col.b * 0.25;
        }

        const streakGeo = new THREE.BufferGeometry();
        streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPositions, 3));
        streakGeo.setAttribute("color", new THREE.BufferAttribute(streakColors, 3));
        geos.push(streakGeo);
        const streakMat = new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending
        });
        mats.push(streakMat);
        const streaks = new THREE.LineSegments(streakGeo, streakMat);
        scene.add(streaks);

        // 6 Giant Counter-Rotating Antique-Gold Kala Chakra Vortex Rings
        const rings: Array<{ mesh: InstanceType<typeof THREE.Mesh>; rotDir: number }> = [];
        for (let i = 0; i < 6; i += 1) {
          const rGeo = new THREE.TorusGeometry(3.2 + (i % 3) * 0.95, 0.065, 16, 80);
          const rMat = new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xf5c84c : 0xffebb0,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending
          });
          geos.push(rGeo);
          mats.push(rMat);
          const mesh = new THREE.Mesh(rGeo, rMat);
          mesh.position.z = -18 * i - 6;
          scene.add(mesh);
          rings.push({ mesh, rotDir: i % 2 === 0 ? 1 : -1 });
        }

        // Expanding Golden Solar Portal Core
        const coreGeo = new THREE.SphereGeometry(2.1, 32, 24);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0xffe48f,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending
        });
        geos.push(coreGeo);
        mats.push(coreMat);
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.z = -112;
        scene.add(core);

        const onResize = () => {
          if (!hostRef.current) return;
          const nw = Math.max(hostRef.current.clientWidth, window.innerWidth, 320);
          const nh = Math.max(hostRef.current.clientHeight, window.innerHeight, 320);
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener("resize", onResize);

        const startedAt = performance.now();
        setWebglActive(true);

        const animate = (now: number) => {
          if (cancelled) return;
          const elapsed = (now - startedAt) / 1000;
          // Fast Airtel-ad burst from 0..2.25s, then smooth calm ambient drift behind Patrika
          const warpFactor = elapsed < 2.25 ? Math.max(0.25, 1.85 - elapsed * 0.6) : 0.14;

          // Subtle exhilarating FOV punch during hyper-jump
          const targetFov = elapsed < 1.8 ? 82 - (elapsed / 1.8) * 18 : 54;
          camera.fov += (targetFov - camera.fov) * 0.12;
          camera.updateProjectionMatrix();

          const posAttr = streakGeo.getAttribute("position") as {
            array: Float32Array;
            needsUpdate: boolean;
          };
          for (let i = 0; i < streakCount; i += 1) {
            const base = i * 6;
            const dz = streakSpeeds[i]! * warpFactor * 1.9;
            posAttr.array[base + 2] += dz;
            posAttr.array[base + 5] += dz;
            if (posAttr.array[base + 2]! > 18) {
              const resetZ = -130 - Math.random() * 25;
              const len = 3.2 + Math.random() * 6.5;
              posAttr.array[base + 2] = resetZ;
              posAttr.array[base + 5] = resetZ - len;
            }
          }
          posAttr.needsUpdate = true;

          rings.forEach((r) => {
            r.mesh.position.z += 0.92 * warpFactor;
            r.mesh.rotation.z += 0.024 * r.rotDir * (elapsed < 2.25 ? 1.5 : 0.35);
            if (r.mesh.position.z > 16) {
              r.mesh.position.z = -92;
            }
          });

          core.scale.setScalar(elapsed < 2.25 ? 1 + elapsed * 0.65 : 2.1 + Math.sin(elapsed) * 0.08);
          core.position.z = elapsed < 2.25 ? -112 + elapsed * 36 : -32;

          // Brief crisp golden flash right at arrival lock (~2.05s - 2.45s)
          if (flashRef.current) {
            const fOp =
              elapsed >= 2.0 && elapsed <= 2.55
                ? Math.sin(((elapsed - 2.0) / 0.55) * Math.PI) * 0.72
                : 0;
            flashRef.current.style.opacity = fOp.toFixed(2);
          }

          renderer.render(scene, camera);
          rafId = window.requestAnimationFrame(animate);
        };
        rafId = window.requestAnimationFrame(animate);

        cleanups.push(
          () => window.cancelAnimationFrame(rafId),
          () => window.removeEventListener("resize", onResize),
          () => {
            geos.forEach((g) => g.dispose());
            mats.forEach((m) => m.dispose());
            renderer.dispose();
            if (renderer.domElement.parentElement === host) {
              host.removeChild(renderer.domElement);
            }
          }
        );
      } catch {
        if (!cancelled) setShowPatrika(true);
      }
    };

    void mountWarp();

    return () => {
      cancelled = true;
      window.clearTimeout(revealTimer);
      cleanups.forEach((fn) => {
        try {
          fn();
        } catch {
          // Ignore teardown errors
        }
      });
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const introNode = (
    <div
      data-testid="reels-warp-intro"
      className="fixed inset-0 m-0 h-[100dvh] w-screen z-[99999] flex flex-col items-center justify-center overflow-hidden font-sanctuary-body"
      style={{
        background:
          "radial-gradient(circle at 50% 45%, #2B1F09 0%, #12172B 48%, #070A16 100%)"
      }}
    >
      {/* 3D Warp-Speed Tunnel Canvas */}
      <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Crisp Golden Arrival Flash */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ background: "radial-gradient(circle, #FFF5CC 0%, #D4AF37 55%, transparent 100%)" }}
      />

      {/* Top Skip Pill during hyper-warp */}
      {!showPatrika && (
        <button
          type="button"
          onClick={() => setShowPatrika(true)}
          className="absolute top-4 right-4 z-20 rounded-full border border-amber-300/60 bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-amber-200 cursor-pointer"
        >
          {ui.skip} ▸
        </button>
      )}

      {/* Phase 1: Lightning Warp Label */}
      {!showPatrika && (
        <div className="relative z-10 text-center px-6 space-y-2">
          <p className="font-sanctuary-display text-lg sm:text-2xl font-bold text-[#FFE28A] tracking-wider drop-shadow-lg">
            {ui.brand}
          </p>
          <p className="text-xs sm:text-sm font-medium text-amber-100/90 animate-pulse">
            {ui.warping}
          </p>
          {!webglActive && (
            <div className="mx-auto mt-3 h-10 w-10 rounded-full border-4 border-amber-400/30 border-t-amber-300 animate-spin" />
          )}
        </div>
      )}

      {/* Phase 2: Sleek Locked-On Janma Patrika Card + Start Reels Button */}
      <AnimatePresence>
        {showPatrika && (
          <motion.div
            initial={{ opacity: 0, scale: 0.78, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            data-testid="reels-patrika-card"
            className="relative z-20 w-[90%] max-w-[390px] rounded-[2rem] border-2 border-[#D4AF37] bg-gradient-to-b from-[#FFFDF7] via-[#FAF0D4] to-[#F2E0B0] p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.65)] space-y-4 text-[#231A0E]"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#8E1B1B] border-2 border-[#D4AF37] text-xl text-[#FFF4D2] shadow-md">
              ॐ
            </div>

            <div className="space-y-1">
              <p className="font-sanctuary-display text-base font-bold text-[#735C00]">{ui.brand}</p>
              <span className="inline-block rounded-full border border-[#D4AF37]/70 bg-white/80 px-3 py-0.5 text-[11px] font-bold text-[#6E4F00]">
                ✦ {ui.readyEyebrow}
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="font-sanctuary-display text-2xl sm:text-3xl font-extrabold leading-tight text-[#1E1404]">
                {displayDevotee}
              </h1>
              <p className="font-sanctuary-mono text-xs text-[#5A441F]">
                {[displayDob, displayTime, displayPlace].filter(Boolean).join(" • ")}
              </p>
              {displayPriest && (
                <p className="text-[11px] font-semibold text-[#7A5610]">
                  🙏 {displayPriest}
                </p>
              )}
              {isApproximateTime && (
                <span className="inline-block rounded-full bg-amber-200/85 border border-amber-500/60 px-2.5 py-0.5 text-[10px] font-bold text-amber-950">
                  ⓘ {ui.approxTag}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-left text-xs">
              {displayLagna && (
                <div className="rounded-xl border border-[#D4AF37]/50 bg-white/85 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[#8B6508]">
                    {ui.lagna}{isApproximateTime ? " (~)" : ""}
                  </p>
                  <p className="font-bold text-[#231A0E] truncate">{displayLagna}</p>
                </div>
              )}
              {displayMoon && (
                <div className="rounded-xl border border-[#D4AF37]/50 bg-white/85 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[#8B6508]">{ui.rashi}</p>
                  <p className="font-bold text-[#231A0E] truncate">{displayMoon}</p>
                </div>
              )}
              {displayNak && (
                <div className="rounded-xl border border-[#D4AF37]/50 bg-white/85 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[#8B6508]">{ui.nak}</p>
                  <p className="font-bold text-[#231A0E] truncate">
                    {displayNak}{displayPada ? ` (${displayPada})` : ""}
                  </p>
                </div>
              )}
              {displayDasha && (
                <div className="rounded-xl border border-[#D4AF37]/50 bg-white/85 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[#8B6508]">{ui.dasha}</p>
                  <p className="font-bold text-[#231A0E] truncate">{displayDasha}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!isPayloadReady}
              onClick={onStartReels}
              data-testid="start-bhavishya-reels-btn"
              className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#8E1B1B] via-[#B42818] to-[#8E1B1B] hover:brightness-110 disabled:opacity-70 text-[#FFF4D2] font-extrabold text-sm sm:text-base px-6 py-3 shadow-xl border border-[#D4AF37] transition active:scale-[0.98] cursor-pointer"
            >
              {isPayloadReady ? ui.startBtn : ui.preparingBtn}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(introNode, document.body);
  }
  return introNode;
};

export default ReelsWarpIntro3D;
