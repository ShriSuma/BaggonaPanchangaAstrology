import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import SunCalc from "suncalc";

export type SkyPreviewMode = "live" | "sunrise" | "noon" | "sunset" | "night";

export type SunMoonCelestial3DProps = {
  sunrise: Date | null;
  sunset: Date | null;
  timezone: string;
  now?: Date;
  isKn?: boolean;
};

function formatClock(d: Date | null, tz: string, fallback: string): string {
  if (!d) return fallback;
  try {
    return d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: tz
    });
  } catch {
    return fallback;
  }
}

export const SunMoonCelestial3D: React.FC<SunMoonCelestial3DProps> = ({
  sunrise,
  sunset,
  timezone,
  now: nowProp,
  isKn = false
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<SkyPreviewMode>("live");
  const [fallbackMode, setFallbackMode] = useState(false);
  const [dragTilt, setDragTilt] = useState({ rotY: 0, rotX: 0.22 });
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    rotY: 0,
    rotX: 0.22,
    targetRotY: 0,
    targetRotX: 0.22
  });

  // Live minute tick for real-time Sun & Moon tracking
  const [tickNow, setTickNow] = useState<Date>(() => nowProp ?? new Date());
  useEffect(() => {
    if (nowProp) {
      setTickNow(nowProp);
      return;
    }
    const id = window.setInterval(() => setTickNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, [nowProp]);

  const moonIllum = useMemo(() => {
    try {
      return SunCalc.getMoonIllumination(tickNow);
    } catch {
      return { fraction: 0.5, phase: 0.25, angle: 0 };
    }
  }, [tickNow]);

  // Compute real solar progress (0 = sunrise, 0.5 = solar noon, 1 = sunset) and lunar progress
  const celestialState = useMemo(() => {
    const startMs = sunrise?.getTime() ?? new Date(tickNow).setHours(6, 0, 0, 0);
    const endMs = sunset?.getTime() ?? new Date(tickNow).setHours(18, 15, 0, 0);
    const daySpan = Math.max(endMs - startMs, 3600_000);
    const curMs = tickNow.getTime();

    if (mode === "sunrise") return { isDay: true, sunFrac: 0.04, moonFrac: 0.96, label: isKn ? "ಸೂರ್ಯೋದಯ" : "Sunrise" };
    if (mode === "noon") return { isDay: true, sunFrac: 0.5, moonFrac: 0.5, label: isKn ? "ಮಧ್ಯಾಹ್ನ (ಅಭಿಜಿತ್)" : "Solar Noon" };
    if (mode === "sunset") return { isDay: true, sunFrac: 0.96, moonFrac: 0.04, label: isKn ? "ಸೂರ್ಯಾಸ್ತ" : "Sunset" };
    if (mode === "night") return { isDay: false, sunFrac: 0.5, moonFrac: 0.48, label: isKn ? "ರಾತ್ರಿ ಚಂದ್ರಪಥ" : "Night Transit" };

    if (curMs >= startMs && curMs <= endMs) {
      const f = Math.min(1, Math.max(0, (curMs - startMs) / daySpan));
      return { isDay: true, sunFrac: f, moonFrac: 1 - f, label: isKn ? "ನೇರ ಸೂರ್ಯಪಥ" : "Live Suryapatha" };
    }
    // Nighttime transit
    const nightSpan = Math.max(24 * 3600_000 - daySpan, 3600_000);
    const elapsedNight =
      curMs > endMs ? curMs - endMs : curMs + 24 * 3600_000 - endMs;
    const nf = Math.min(1, Math.max(0, elapsedNight / nightSpan));
    return { isDay: false, sunFrac: 1 - nf, moonFrac: nf, label: isKn ? "ನೇರ ಚಂದ್ರಪಥ" : "Live Chandrapatha" };
  }, [mode, sunrise, sunset, tickNow, isKn]);

  // Ref for animated Three.js loop to read latest solar/lunar state without recreating WebGL context
  const stateRef = useRef(celestialState);
  stateRef.current = celestialState;
  const moonFracPhaseRef = useRef(moonIllum.fraction);
  moonFracPhaseRef.current = moonIllum.fraction;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const isJsdomOrReduced =
      typeof window === "undefined" ||
      (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (isJsdomOrReduced) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    setFallbackMode(false);
    const width = Math.max(300, container.clientWidth || 720);
    const height = Math.max(260, container.clientHeight || 360);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 2.9, 11.4);
    camera.lookAt(0, 0.65, 0);

    const disposables: Array<{ dispose: () => void }> = [];

    // Lights
    const ambient = new THREE.AmbientLight(0xc7d2fe, 0.55);
    scene.add(ambient);

    const sunLight = new THREE.PointLight(0xfde68a, 3.8, 35);
    scene.add(sunLight);

    const moonLight = new THREE.PointLight(0xcbd5e1, 1.8, 25);
    scene.add(moonLight);

    const world = new THREE.Group();
    world.position.y = -0.35;
    scene.add(world);

    // 1. Starfield Backdrop
    const starCount = 460;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 12 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.085,
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const stars = new THREE.Points(starGeo, starMat);
    world.add(stars);
    disposables.push(starGeo, starMat);

    // 2. Stylized 3D Horizon Disc (Earth Altar) + Wireframe Celestial Dome
    const discGeo = new THREE.CylinderGeometry(4.6, 4.9, 0.14, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x0f122e,
      metalness: 0.55,
      roughness: 0.45,
      transparent: true,
      opacity: 0.92
    });
    const horizonDisc = new THREE.Mesh(discGeo, discMat);
    horizonDisc.position.y = -0.07;
    world.add(horizonDisc);
    disposables.push(discGeo, discMat);

    // Golden compass rings on horizon
    [1.8, 3.2, 4.6].forEach((radius, idx) => {
      const rGeo = new THREE.TorusGeometry(radius, idx === 2 ? 0.038 : 0.018, 10, 96);
      const rMat = new THREE.MeshBasicMaterial({
        color: idx === 2 ? 0xfbbf24 : 0x818cf8,
        transparent: true,
        opacity: idx === 2 ? 0.85 : 0.35
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.01;
      world.add(ring);
      disposables.push(rGeo, rMat);
    });

    // Subtle 3D Earth Globe emerging at center
    const earthGeo = new THREE.SphereGeometry(0.95, 32, 32);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x0f172a,
      emissiveIntensity: 0.45,
      metalness: 0.3,
      roughness: 0.55
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    earth.position.y = 0.1;
    world.add(earth);
    disposables.push(earthGeo, earthMat);

    const earthWireGeo = new THREE.SphereGeometry(0.98, 16, 12);
    const earthWireMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      wireframe: true,
      transparent: true,
      opacity: 0.25
    });
    const earthWire = new THREE.Mesh(earthWireGeo, earthWireMat);
    earth.add(earthWire);
    disposables.push(earthWireGeo, earthWireMat);

    // 3. Tilted Golden Ecliptic Orbit Ring (Sun Path + Moon Path)
    const eclipticGroup = new THREE.Group();
    eclipticGroup.rotation.x = 0.18;
    world.add(eclipticGroup);

    const orbitRadius = 4.25;
    const eclipticGeo = new THREE.TorusGeometry(orbitRadius, 0.025, 12, 128);
    const eclipticMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.55
    });
    const eclipticRing = new THREE.Mesh(eclipticGeo, eclipticMat);
    eclipticGroup.add(eclipticRing);
    disposables.push(eclipticGeo, eclipticMat);

    // 12 Rashi golden nodes around the ecliptic
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI * 2) / 12;
      const nGeo = new THREE.SphereGeometry(0.065, 12, 12);
      const nMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 });
      const node = new THREE.Mesh(nGeo, nMat);
      node.position.set(Math.cos(a) * orbitRadius, Math.sin(a) * orbitRadius, 0);
      eclipticGroup.add(node);
      disposables.push(nGeo, nMat);
    }

    // 4. Radiant 3D Sun Assembly (core + dual rotating corona halos)
    const sunGroup = new THREE.Group();
    const sunCoreGeo = new THREE.SphereGeometry(0.5, 32, 32);
    const sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    sunGroup.add(new THREE.Mesh(sunCoreGeo, sunCoreMat));
    disposables.push(sunCoreGeo, sunCoreMat);

    const sunHaloGeo = new THREE.SphereGeometry(0.72, 24, 24);
    const sunHaloMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sunHalo = new THREE.Mesh(sunHaloGeo, sunHaloMat);
    sunGroup.add(sunHalo);
    disposables.push(sunHaloGeo, sunHaloMat);

    const sunRingGeo = new THREE.TorusGeometry(0.84, 0.022, 8, 48);
    const sunRingMat = new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.78 });
    const sunRing = new THREE.Mesh(sunRingGeo, sunRingMat);
    sunGroup.add(sunRing);
    disposables.push(sunRingGeo, sunRingMat);

    eclipticGroup.add(sunGroup);

    // 5. Realistic 3D Moon Assembly (cratered pearl sphere + silver aura + orbital ring)
    const moonGroup = new THREE.Group();
    const moonGeo = new THREE.SphereGeometry(0.36, 32, 32);
    const moonMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      emissive: 0x64748b,
      emissiveIntensity: 0.48,
      metalness: 0.12,
      roughness: 0.85
    });
    moonGroup.add(new THREE.Mesh(moonGeo, moonMat));
    disposables.push(moonGeo, moonMat);

    const moonHaloGeo = new THREE.SphereGeometry(0.5, 24, 24);
    const moonHaloMat = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const moonHalo = new THREE.Mesh(moonHaloGeo, moonHaloMat);
    moonGroup.add(moonHalo);
    disposables.push(moonHaloGeo, moonHaloMat);

    const moonRingGeo = new THREE.TorusGeometry(0.58, 0.014, 8, 48);
    const moonRingMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 });
    const moonRing = new THREE.Mesh(moonRingGeo, moonRingMat);
    moonRing.rotation.x = Math.PI / 2.6;
    moonGroup.add(moonRing);
    disposables.push(moonRingGeo, moonRingMat);

    eclipticGroup.add(moonGroup);

    // Subtle secondary inner lunar orbit track
    const lunarTrackGeo = new THREE.TorusGeometry(orbitRadius * 0.99, 0.012, 8, 96);
    const lunarTrackMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.28 });
    const lunarTrack = new THREE.Mesh(lunarTrackGeo, lunarTrackMat);
    lunarTrack.rotation.y = 0.08;
    eclipticGroup.add(lunarTrack);
    disposables.push(lunarTrackGeo, lunarTrackMat);

    const onResize = () => {
      if (!renderer || !container) return;
      const w = Math.max(300, container.clientWidth || 720);
      const h = Math.max(260, container.clientHeight || 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const startedAt = performance.now();
    let rafId = 0;

    // Smooth interpolated solar & lunar angle refs
    let curSunAngle = Math.PI * 0.5;
    let curMoonAngle = -Math.PI * 0.5;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (performance.now() - startedAt) / 1000;
      const st = stateRef.current;
      const drag = dragRef.current;

      // Target angles along full ecliptic (upper semicircle = above horizon)
      const targetSunAngle = st.isDay
        ? Math.PI - st.sunFrac * Math.PI
        : -st.sunFrac * Math.PI;
      const targetMoonAngle = st.isDay
        ? -st.moonFrac * Math.PI
        : Math.PI - st.moonFrac * Math.PI;

      curSunAngle += (targetSunAngle - curSunAngle) * 0.06;
      curMoonAngle += (targetMoonAngle - curMoonAngle) * 0.06;

      // Place Sun & Moon on 3D ecliptic ring
      sunGroup.position.set(
        Math.cos(curSunAngle) * orbitRadius,
        Math.sin(curSunAngle) * orbitRadius,
        0
      );
      moonGroup.position.set(
        Math.cos(curMoonAngle) * orbitRadius,
        Math.sin(curMoonAngle) * orbitRadius,
        0.15
      );

      sunLight.position.copy(sunGroup.position);
      moonLight.position.copy(moonGroup.position);

      // Gentle alive animations
      const sunPulse = 1 + Math.sin(elapsed * 2.6) * 0.07;
      sunHalo.scale.setScalar(sunPulse);
      sunRing.rotation.z = elapsed * 0.7;
      sunRing.rotation.x = Math.sin(elapsed * 0.5) * 0.5 + 0.5;

      moonHalo.scale.setScalar(0.95 + Math.sin(elapsed * 1.9) * 0.05 + moonFracPhaseRef.current * 0.12);
      moonRing.rotation.z = -elapsed * 0.45;
      earth.rotation.y = elapsed * 0.18;
      stars.rotation.y = elapsed * 0.018;

      // Interactive drag camera damping
      drag.rotY += (drag.targetRotY - drag.rotY) * 0.08;
      drag.rotX += (drag.targetRotX - drag.rotX) * 0.08;
      world.rotation.y = drag.rotY + Math.sin(elapsed * 0.25) * 0.08;
      world.rotation.x = drag.rotX - 0.12;

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.targetRotY += dx * 0.008;
    dragRef.current.targetRotX = Math.max(
      -0.35,
      Math.min(0.65, dragRef.current.targetRotX + dy * 0.005)
    );
    if (fallbackMode) {
      setDragTilt({ rotY: dragRef.current.targetRotY * 26, rotX: dragRef.current.targetRotX * 26 });
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const sunPct = celestialState.isDay ? Math.round(celestialState.sunFrac * 100) : 0;
  const moonPct = Math.round(moonIllum.fraction * 100);

  // CSS fallback orbital coordinates
  const sunAngleCss = celestialState.isDay
    ? Math.PI - celestialState.sunFrac * Math.PI
    : Math.PI * 0.15;
  const moonAngleCss = celestialState.isDay
    ? Math.PI * 1.15
    : Math.PI - celestialState.moonFrac * Math.PI;

  const skyGradient = celestialState.isDay
    ? mode === "sunrise" || (celestialState.sunFrac < 0.18 && mode === "live")
      ? "radial-gradient(circle at 18% 72%, rgba(251,146,60,0.42), rgba(24,18,62,0.92) 55%, #070514 100%)"
      : mode === "sunset" || (celestialState.sunFrac > 0.82 && mode === "live")
      ? "radial-gradient(circle at 82% 72%, rgba(244,114,182,0.34), rgba(26,16,58,0.92) 55%, #070514 100%)"
      : "radial-gradient(circle at 50% 18%, rgba(251,191,36,0.28), rgba(15,23,66,0.94) 55%, #070514 100%)"
    : "radial-gradient(circle at 50% 25%, rgba(129,140,248,0.26), rgba(11,10,33,0.96) 55%, #04030c 100%)";

  return (
    <div
      data-testid="sun-moon-3d-stage"
      className="relative overflow-hidden rounded-[2rem] border border-amber-400/40 shadow-[0_24px_70px_-18px_rgba(0,0,0,0.65)] select-none"
      style={{ background: skyGradient }}
    >
      {/* Top Status Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200">
            {celestialState.label}
          </span>
        </div>

        {/* Interactive Sky Mode Scrubber */}
        <div className="flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-slate-950/60 p-1 backdrop-blur-md">
          {(
            [
              { id: "live", label: isKn ? "ನೇರ" : "Live" },
              { id: "sunrise", label: isKn ? "ಉದಯ" : "Rise" },
              { id: "noon", label: isKn ? "ಮಧ್ಯಾಹ್ನ" : "Noon" },
              { id: "sunset", label: isKn ? "ಅಸ್ತ" : "Set" },
              { id: "night", label: isKn ? "ರಾತ್ರಿ" : "Night" }
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setMode(btn.id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                mode === btn.id
                  ? "bg-amber-400 text-slate-950 shadow"
                  : "text-amber-100/80 hover:bg-white/10"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[260px] sm:h-[340px] w-full cursor-grab active:cursor-grabbing"
      >
        <div
          ref={hostRef}
          className={`absolute inset-0 h-full w-full ${fallbackMode ? "hidden" : "block"}`}
          aria-hidden="true"
        />

        {/* Graceful 3D CSS Perspective Fallback */}
        {fallbackMode && (
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ perspective: "900px" }}
            aria-hidden="true"
          >
            <div
              className="relative w-64 h-48 sm:w-80 sm:h-56 transition-transform duration-150"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${dragTilt.rotX}deg) rotateY(${dragTilt.rotY}deg)`
              }}
            >
              {/* Ecliptic Horizon Arc */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 200">
                <line x1="20" y1="158" x2="300" y2="158" stroke="rgba(251,191,36,0.4)" strokeWidth="1.5" strokeDasharray="4 4" />
                <path d="M 40 158 A 120 120 0 0 1 280 158" fill="none" stroke="rgba(251,191,36,0.6)" strokeWidth="2" strokeDasharray="5 5" />
                <circle cx="160" cy="158" r="24" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.2" opacity="0.85" />
                {/* 3D Sun */}
                {celestialState.isDay && (
                  <g transform={`translate(${160 + Math.cos(sunAngleCss) * 120}, ${158 - Math.sin(sunAngleCss) * 120})`}>
                    <circle r="22" fill="rgba(251,191,36,0.28)" />
                    <circle r="13" fill="#fde047" stroke="#f59e0b" strokeWidth="2" />
                  </g>
                )}
                {/* 3D Moon */}
                {!celestialState.isDay && (
                  <g transform={`translate(${160 + Math.cos(moonAngleCss) * 120}, ${158 - Math.sin(moonAngleCss) * 120})`}>
                    <circle r="18" fill="rgba(203,213,225,0.26)" />
                    <circle r="11" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
                    <circle cx="4" cy="-3" r="9" fill="#0d0b26" />
                  </g>
                )}
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Telemetry Chips */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="rounded-2xl border border-amber-300/25 bg-slate-950/55 px-3 py-2 backdrop-blur-md">
          <p className="text-[9px] font-bold uppercase tracking-wider text-amber-300/75">
            ☀️ {isKn ? "ಸೂರ್ಯೋದಯ" : "Sunrise"}
          </p>
          <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-amber-50">
            {formatClock(sunrise, timezone, "06:00 AM")}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-300/25 bg-slate-950/55 px-3 py-2 backdrop-blur-md">
          <p className="text-[9px] font-bold uppercase tracking-wider text-amber-300/75">
            ✨ {isKn ? "ದಿನ ಪ್ರಗತಿ" : "Day Progress"}
          </p>
          <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-amber-200">
            {celestialState.isDay ? `${sunPct}%` : isKn ? "ರಾತ್ರಿ" : "Night"}
          </p>
        </div>
        <div className="rounded-2xl border border-indigo-300/25 bg-slate-950/55 px-3 py-2 backdrop-blur-md">
          <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-200/75">
            🌙 {isKn ? "ಚಂದ್ರ ಪ್ರಕಾಶ" : "Moon Light"}
          </p>
          <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-indigo-100">
            {moonPct}%
          </p>
        </div>
        <div className="rounded-2xl border border-amber-300/25 bg-slate-950/55 px-3 py-2 backdrop-blur-md">
          <p className="text-[9px] font-bold uppercase tracking-wider text-amber-300/75">
            🌇 {isKn ? "ಸೂರ್ಯಾಸ್ತ" : "Sunset"}
          </p>
          <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-amber-50">
            {formatClock(sunset, timezone, "06:15 PM")}
          </p>
        </div>
      </div>

      <p className="relative z-10 pb-3 text-center text-[10px] text-amber-100/55 tracking-wide">
        {isKn
          ? "3D ಆಕಾಶವನ್ನು ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ • ಸೂರ್ಯ & ಚಂದ್ರ ಪಥ ವೀಕ್ಷಣೆಗೆ ಮೇಲಿನ ಬಟನ್ ಒತ್ತಿರಿ"
          : "Drag to orbit 3D sky • Tap Rise / Noon / Set / Night to animate Sun & Moon"}
      </p>
    </div>
  );
};

export default SunMoonCelestial3D;
