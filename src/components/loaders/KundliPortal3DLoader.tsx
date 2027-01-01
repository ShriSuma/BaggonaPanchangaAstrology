import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import * as THREE from "three";

export type KundliPortal3DLoaderProps = {
  isOpen: boolean;
  isClosing?: boolean;
  devoteeName?: string;
  lang?: string;
};

type LoaderPhase = "dive_in" | "gather" | "emerge_out";

const PHASE_COPY: Record<
  LoaderPhase,
  Record<"kn" | "en" | "hi" | "te" | "ta", { badge: string; title: string; detail: string }>
> = {
  dive_in: {
    kn: {
      badge: "ಹಂತ ೧ • ಒಳ ಪ್ರವೇಶ",
      title: "ನಕ್ಷತ್ರ ಮಂಡಲದ ಒಳಗೆ ಪ್ರವೇಶ...",
      detail: "ನಿಮ್ಮ ಜನ್ಮ ಕ್ಷಣದ ಆಕಾಶ ನಕ್ಷೆ ಹಾಗೂ ಲಗ್ನ ಕೇಂದ್ರವನ್ನು ಅನ್ವೇಷಿಸಲಾಗುತ್ತಿದೆ"
    },
    en: {
      badge: "Phase 1 • Diving In",
      title: "Entering the Celestial Sphere...",
      detail: "Aligning your exact birth moment, horizon & Lagna coordinates"
    },
    hi: {
      badge: "चरण 1 • भीतर प्रवेश",
      title: "नक्षत्र मंडल में प्रवेश...",
      detail: "आपके जन्म क्षण के आकाश मानचित्र व लग्न केंद्र को संरेखित किया जा रहा है"
    },
    te: {
      badge: "దశ 1 • లోపలికి ప్రవేశం",
      title: "నక్షత్ర మండలంలోకి ప్రవేశం...",
      detail: "మీ జన్మ క్షణపు ఆకాశ చిత్రం మరియు లగ్న కేంద్రాన్ని లెక్కిస్తున్నాము"
    },
    ta: {
      badge: "நிலை 1 • உள்நுழைவு",
      title: "நட்சத்திர மண்டலத்திற்குள் நுழைதல்...",
      detail: "உங்கள் பிறப்பு நேர வான அமைப்பு மற்றும் லக்னத்தைக் கணிக்கிறோம்"
    }
  },
  gather: {
    kn: {
      badge: "ಹಂತ ೨ • ವಿವರ ಸಂಗ್ರಹ",
      title: "ಗ್ರಹ ಸ್ಪಷ್ಟ & ದಶಾ ಸಂಗ್ರಹ...",
      detail: "ನವಗ್ರಹಗಳು, ನವಾಂಶ, ಭಾವ ಸಂಧಿ & ೧೨೦ ವರ್ಷಗಳ ವಿಂಶೋತ್ತರಿ ದಶಾ-ಭುಕ್ತಿ"
    },
    en: {
      badge: "Phase 2 • Gathering Details",
      title: "Collecting Planetary Blueprint...",
      detail: "Gathering Navagrahas, Navamsha, Bhava sandhis & 120-year Vimshottari Dasha"
    },
    hi: {
      badge: "चरण 2 • विवरण संग्रह",
      title: "ग्रह स्पष्ट व दशा संग्रह...",
      detail: "नवग्रह, नवांश, भाव संधि व १२०-वर्षीय विंशोत्तरी दशा-भुक्ति"
    },
    te: {
      badge: "దశ 2 • వివరాల సేకరణ",
      title: "గ్రహ స్పష్టం & దశా సేకరణ...",
      detail: "నవగ్రహాలు, నవాంశ, భావ సంధి & 120 సంవత్సరాల వింశోత్తరి దశ"
    },
    ta: {
      badge: "நிலை 2 • விவர சேகரிப்பு",
      title: "கிரக நிலை & தசா சேகரிப்பு...",
      detail: "நவக்கிரகங்கள், நவாம்சம், பாவ சந்தி & 120-ஆண்டு தசா புத்தி"
    }
  },
  emerge_out: {
    kn: {
      badge: "ಹಂತ ೩ • ಹೊರಬರುತ್ತಿದೆ",
      title: "ಪವಿತ್ರ ಜನ್ಮ ಕುಂಡಲಿ ಸಿದ್ಧ...",
      detail: "ಎಲ್ಲಾ ಗಣನೆಗಳನ್ನು ಒಗ್ಗೂಡಿಸಿ ನಿಮ್ಮ ದಿವ್ಯ ಪತ್ರಿಕೆಯನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ"
    },
    en: {
      badge: "Phase 3 • Emerging Out",
      title: "Surfacing Your Sacred Kundali...",
      detail: "Weaving every celestial calculation into your refined birth chart"
    },
    hi: {
      badge: "चरण 3 • बाहर आगमन",
      title: "पवित्र जन्म कुंडली तैयार...",
      detail: "सभी खगोलीय गणनाओं को आपकी दिव्य पत्रिका में सजाया जा रहा है"
    },
    te: {
      badge: "దశ 3 • బయటకు వస్తోంది",
      title: "పవిత్ర జన్మ కుండలి సిద్ధం...",
      detail: "అన్ని గణనలను కలిపి మీ దివ్య జాతక పత్రికను తెరుస్తున్నాము"
    },
    ta: {
      badge: "நிலை 3 • வெளிவருதல்",
      title: "புனித ஜாதகம் தயாராகிறது...",
      detail: "அனைத்து கணிப்புகளையும் ஒருங்கிணைத்து உங்கள் ஜாதகத்தைத் திறக்கிறோம்"
    }
  }
};

const DETAIL_CHIPS: Record<"kn" | "en" | "hi" | "te" | "ta", string[]> = {
  kn: ["ಲಗ್ನ", "ನವಗ್ರಹ", "ನಕ್ಷತ್ರ", "ನವಾಂಶ", "ಭಾವ", "ದಶಾ-ಭುಕ್ತಿ"],
  en: ["Lagna", "Navagrahas", "Nakshatra", "Navamsha", "Bhavas", "Dasha-Bhukti"],
  hi: ["लग्न", "नवग्रह", "नक्षत्र", "नवांश", "भाव", "दशा-भुक्ति"],
  te: ["లగ్నం", "నవగ్రహాలు", "నక్షత్రం", "నవాంశ", "భావాలు", "దశ-భుక్తి"],
  ta: ["லக்னம்", "நவக்கிரகம்", "நட்சத்திரம்", "நவாம்சம்", "பாவம்", "தசா-புத்தி"]
};

const NAVAGRAHA_SPEC = [
  { color: 0xfbbf24, radius: 1.9, speed: 1.35, tilt: 0.25, size: 0.14, phase: 0 },
  { color: 0xe2e8f0, radius: 2.35, speed: -1.1, tilt: -0.32, size: 0.11, phase: 0.8 },
  { color: 0xf87171, radius: 2.75, speed: 1.0, tilt: 0.48, size: 0.1, phase: 1.6 },
  { color: 0x34d399, radius: 3.15, speed: -1.45, tilt: -0.18, size: 0.095, phase: 2.4 },
  { color: 0xfde047, radius: 3.6, speed: 0.78, tilt: 0.35, size: 0.15, phase: 3.1 },
  { color: 0xfda4af, radius: 4.0, speed: -0.95, tilt: -0.42, size: 0.115, phase: 3.9 },
  { color: 0x60a5fa, radius: 4.45, speed: 0.65, tilt: 0.52, size: 0.135, phase: 4.6, ringed: true },
  { color: 0x818cf8, radius: 4.85, speed: -0.58, tilt: -0.6, size: 0.105, phase: 5.3 },
  { color: 0xf59e0b, radius: 5.2, speed: 0.72, tilt: 0.65, size: 0.095, phase: 5.95 }
];

function resolveShortLang(lang?: string): "kn" | "en" | "hi" | "te" | "ta" {
  const code = (lang || "en").slice(0, 2).toLowerCase();
  if (code === "kn" || code === "hi" || code === "te" || code === "ta") return code;
  return "en";
}

export const KundliPortal3DLoader: React.FC<KundliPortal3DLoaderProps> = ({
  isOpen,
  isClosing = false,
  devoteeName,
  lang = "en"
}) => {
  const shortLang = resolveShortLang(lang);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    rotY: 0,
    rotX: 0.18,
    targetRotY: 0,
    targetRotX: 0.18,
    pointerParallaxX: 0,
    pointerParallaxY: 0,
    pulseBoost: 0
  });
  const [phase, setPhase] = useState<LoaderPhase>("dive_in");
  const [activeChipIdx, setActiveChipIdx] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [fallbackTilt, setFallbackTilt] = useState({ x: 0, y: 0 });
  const [fallbackRipples, setFallbackRipples] = useState<number[]>([]);

  // Cycle phase copy cleanly even in fallback / reduced-motion mode
  useEffect(() => {
    if (!isOpen) return;
    let frame = 0;
    const interval = window.setInterval(() => {
      frame += 1;
      const cycle = (frame % 18) / 18;
      if (cycle < 0.36) {
        setPhase("dive_in");
      } else if (cycle < 0.66) {
        setPhase("gather");
      } else {
        setPhase("emerge_out");
      }
      setActiveChipIdx(frame % 6);
    }, 260);
    return () => window.clearInterval(interval);
  }, [isOpen]);

  // Interactive Three.js Celestial Dive-In / Gather / Come-Out Engine
  useEffect(() => {
    if (!isOpen) return;
    const container = canvasHostRef.current;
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
    const width = Math.max(320, container.clientWidth || window.innerWidth);
    const height = Math.max(320, container.clientHeight || window.innerHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070514, 0.042);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 100);
    camera.position.set(0, 0, 12.8);

    // Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.55);
    scene.add(ambient);
    const coreLight = new THREE.PointLight(0xfbbf24, 3.6, 30);
    coreLight.position.set(0, 0, -1.6);
    scene.add(coreLight);
    const rimA = new THREE.PointLight(0x818cf8, 2.2, 32);
    rimA.position.set(7, 5, 6);
    scene.add(rimA);
    const rimB = new THREE.PointLight(0xf59e0b, 1.8, 28);
    rimB.position.set(-7, -5, 4);
    scene.add(rimB);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Sacred Golden Lagna Core (icosahedron wireframe + inner glowing sphere)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0, -1.8);
    worldGroup.add(coreGroup);

    const innerSphereGeo = new THREE.SphereGeometry(0.68, 32, 32);
    const innerSphereMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xd97706,
      emissiveIntensity: 1.5,
      metalness: 0.7,
      roughness: 0.18
    });
    const innerSphere = new THREE.Mesh(innerSphereGeo, innerSphereMat);
    coreGroup.add(innerSphere);
    disposables.push(innerSphereGeo, innerSphereMat);

    const yantraWireGeo = new THREE.IcosahedronGeometry(1.12, 0);
    const yantraWireMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      wireframe: true,
      transparent: true,
      opacity: 0.78
    });
    const yantraWire = new THREE.Mesh(yantraWireGeo, yantraWireMat);
    coreGroup.add(yantraWire);
    disposables.push(yantraWireGeo, yantraWireMat);

    const outerOctGeo = new THREE.OctahedronGeometry(1.48, 0);
    const outerOctMat = new THREE.MeshBasicMaterial({
      color: 0xa5b4fc,
      wireframe: true,
      transparent: true,
      opacity: 0.42
    });
    const outerOct = new THREE.Mesh(outerOctGeo, outerOctMat);
    coreGroup.add(outerOct);
    disposables.push(outerOctGeo, outerOctMat);

    // 2. Deep Celestial Astrolabe Tunnel Rings (creates the dive-in & emerge-out portal depth)
    const tunnelRings: THREE.Mesh[] = [];
    const ringCount = 8;
    for (let i = 0; i < ringCount; i += 1) {
      const ringRadius = 1.65 + i * 0.58;
      const ringGeo = new THREE.TorusGeometry(ringRadius, i % 2 === 0 ? 0.028 : 0.016, 12, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xfbbf24 : i % 3 === 1 ? 0x6366f1 : 0xfde68a,
        transparent: true,
        opacity: Math.max(0.24, 0.78 - i * 0.065)
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.z = -5.5 + i * 1.45;
      ring.rotation.x = i % 2 === 0 ? 0.14 : -0.14;
      worldGroup.add(ring);
      tunnelRings.push(ring);
      disposables.push(ringGeo, ringMat);
    }

    // 3. 12 Zodiac Spoke Ticks around the portal mouth
    const zodiacGroup = new THREE.Group();
    zodiacGroup.position.z = 0.6;
    worldGroup.add(zodiacGroup);
    for (let s = 0; s < 12; s += 1) {
      const angle = (s * Math.PI * 2) / 12;
      const spokeGeo = new THREE.BoxGeometry(0.035, 0.55, 0.035);
      const spokeMat = new THREE.MeshBasicMaterial({
        color: 0xfcd34d,
        transparent: true,
        opacity: 0.75
      });
      const spoke = new THREE.Mesh(spokeGeo, spokeMat);
      const r = 3.25;
      spoke.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      spoke.rotation.z = angle + Math.PI / 2;
      zodiacGroup.add(spoke);
      disposables.push(spokeGeo, spokeMat);
    }

    // 4. Orbiting Navagraha Planets with Saturn ring & subtle halos
    const grahaMeshes: Array<{ mesh: THREE.Object3D; spec: (typeof NAVAGRAHA_SPEC)[number] }> = [];
    for (const spec of NAVAGRAHA_SPEC) {
      const holder = new THREE.Group();
      const orbGeo = new THREE.SphereGeometry(spec.size, 20, 20);
      const orbMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.9,
        metalness: 0.35,
        roughness: 0.25
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      holder.add(orb);
      disposables.push(orbGeo, orbMat);

      if (spec.ringed) {
        const satRingGeo = new THREE.TorusGeometry(spec.size * 1.9, 0.018, 8, 32);
        const satRingMat = new THREE.MeshBasicMaterial({
          color: 0x93c5fd,
          transparent: true,
          opacity: 0.8
        });
        const satRing = new THREE.Mesh(satRingGeo, satRingMat);
        satRing.rotation.x = Math.PI / 2.3;
        holder.add(satRing);
        disposables.push(satRingGeo, satRingMat);
      }

      worldGroup.add(holder);
      grahaMeshes.push({ mesh: holder, spec });
    }

    // 5. Radial Starlight Data Tunnel Particles (streaming past during dive-in & emerge-out)
    const particleCount = 680;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const goldColor = new THREE.Color(0xfbbf24);
    const indigoColor = new THREE.Color(0x818cf8);
    const pearlColor = new THREE.Color(0xfef9c3);

    for (let i = 0; i < particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 1.1 + Math.random() * 9.5;
      pPositions[i * 3] = Math.cos(angle) * dist;
      pPositions[i * 3 + 1] = Math.sin(angle) * dist;
      pPositions[i * 3 + 2] = -14 + Math.random() * 30;

      const pick = i % 3 === 0 ? goldColor : i % 3 === 1 ? indigoColor : pearlColor;
      pColors[i * 3] = pick.r;
      pColors[i * 3 + 1] = pick.g;
      pColors[i * 3 + 2] = pick.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const starField = new THREE.Points(starGeo, starMat);
    worldGroup.add(starField);
    disposables.push(starGeo, starMat);

    // 6. Interactive Shockwave Pulse Ring on click/tap
    const pulseGeo = new THREE.TorusGeometry(0.9, 0.032, 10, 64);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0
    });
    const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
    pulseRing.position.z = -1.2;
    worldGroup.add(pulseRing);
    disposables.push(pulseGeo, pulseMat);

    const handleResize = () => {
      if (!renderer || !container) return;
      const w = Math.max(320, container.clientWidth || window.innerWidth);
      const h = Math.max(320, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const startMs = performance.now();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (performance.now() - startMs) / 1000;
      const drag = dragStateRef.current;

      // Smooth dive-in / gather / emerge-out sinusoidal camera cycle (~4.6s period)
      const cyclePos = (elapsed % 4.6) / 4.6;
      const depthWave = (1 - Math.cos(cyclePos * Math.PI * 2)) / 2; // 0 (out) -> 1 (deep in) -> 0 (out)
      const easedDepth = depthWave * depthWave * (3 - 2 * depthWave);

      const pulseDecay = Math.max(0, drag.pulseBoost - 0.025);
      drag.pulseBoost = pulseDecay;

      // Camera dives inside the tunnel and pulls back out seamlessly
      const targetZ = 12.6 - easedDepth * 9.3 - pulseDecay * 0.9;
      camera.position.z += (targetZ - camera.position.z) * 0.08;
      camera.position.x = Math.sin(elapsed * 0.55) * 0.55 + drag.pointerParallaxX * 0.9;
      camera.position.y = Math.cos(elapsed * 0.42) * 0.35 + drag.pointerParallaxY * 0.65;
      camera.lookAt(0, 0, -1.6);

      // Smooth interactive drag rotation
      drag.rotY += (drag.targetRotY - drag.rotY) * 0.09;
      drag.rotX += (drag.targetRotX - drag.rotX) * 0.09;
      worldGroup.rotation.y = drag.rotY + Math.sin(elapsed * 0.35) * 0.14;
      worldGroup.rotation.x = drag.rotX + Math.cos(elapsed * 0.28) * 0.08;

      // Core breathing & rotation
      const coreScale = 0.96 + easedDepth * 0.28 + Math.sin(elapsed * 4.5) * 0.05 + pulseDecay * 0.22;
      coreGroup.scale.setScalar(coreScale);
      yantraWire.rotation.y = elapsed * 0.95;
      yantraWire.rotation.x = elapsed * 0.55;
      outerOct.rotation.y = -elapsed * 0.65;
      outerOct.rotation.z = elapsed * 0.42;
      coreLight.intensity = 3.2 + easedDepth * 2.4 + pulseDecay * 3.0;

      // Astrolabe tunnel rings counter-rotate and gently expand when gathering details
      tunnelRings.forEach((ring, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        ring.rotation.z = elapsed * (0.18 + idx * 0.03) * dir;
        const breathe = 1 + Math.sin(elapsed * 1.8 - idx * 0.55) * 0.045 + easedDepth * 0.06;
        ring.scale.setScalar(breathe);
      });
      zodiacGroup.rotation.z = -elapsed * 0.22;

      // Navagraha planetary orbits pull inward slightly during "gather" phase, expand emerging out
      const orbitSpread = 1.08 - easedDepth * 0.26;
      for (const { mesh, spec } of grahaMeshes) {
        const t = elapsed * spec.speed + spec.phase;
        const rx = spec.radius * orbitSpread;
        mesh.position.set(
          Math.cos(t) * rx,
          Math.sin(t * 0.92) * rx * Math.sin(spec.tilt + 0.55),
          -1.6 + Math.sin(t) * rx * 0.62
        );
      }

      // Starfield gently rushes past depending on dive-in vs emerge-out direction
      const direction = cyclePos < 0.5 ? 1 : -1;
      const posAttr = starGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i += 1) {
        let z = posAttr.getZ(i) + direction * (0.08 + easedDepth * 0.1 + pulseDecay * 0.14);
        if (z > 16) z = -14;
        if (z < -14) z = 16;
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;
      starField.rotation.z = elapsed * 0.06;

      // Interactive shockwave ring animation
      if (pulseDecay > 0.01) {
        const s = 1 + (1 - pulseDecay) * 4.8;
        pulseRing.scale.setScalar(s);
        pulseMat.opacity = pulseDecay * 0.85;
      } else {
        pulseMat.opacity = 0;
      }

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      disposables.forEach((item) => item.dispose());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  const copy = PHASE_COPY[phase][shortLang];
  const chips = DETAIL_CHIPS[shortLang];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current.active = true;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.startY = e.clientY;
    dragStateRef.current.pulseBoost = 1;
    setPulseCount((c) => c + 1);

    if (fallbackMode) {
      const id = Date.now() + Math.random();
      setFallbackRipples((prev) => [...prev.slice(-2), id]);
      window.setTimeout(() => {
        setFallbackRipples((prev) => prev.filter((item) => item !== id));
      }, 900);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    dragStateRef.current.pointerParallaxX = nx;
    dragStateRef.current.pointerParallaxY = -ny;

    if (dragStateRef.current.active) {
      const dx = e.clientX - dragStateRef.current.startX;
      const dy = e.clientY - dragStateRef.current.startY;
      dragStateRef.current.startX = e.clientX;
      dragStateRef.current.startY = e.clientY;
      dragStateRef.current.targetRotY += dx * 0.008;
      dragStateRef.current.targetRotX = Math.max(
        -0.95,
        Math.min(0.95, dragStateRef.current.targetRotX + dy * 0.006)
      );
      if (fallbackMode) {
        setFallbackTilt({
          x: Math.max(-24, Math.min(24, dragStateRef.current.targetRotX * 42)),
          y: dragStateRef.current.targetRotY * 42
        });
      }
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  return ReactDOM.createPortal(
    <div
      data-testid="kundli-3d-loader"
      role="dialog"
      aria-modal="true"
      aria-label="Generating Janana Kundali"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`fixed inset-0 z-[999999] flex flex-col items-center justify-between overflow-hidden select-none cursor-grab active:cursor-grabbing ${
        isClosing ? "jk-loader-exit" : "jk-loader-enter"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 44%, #241952 0%, #0d0a26 48%, #04030c 100%)"
      }}
    >
      {/* Interactive Three.js 3D Canvas Layer */}
      <div
        ref={canvasHostRef}
        className={`absolute inset-0 w-full h-full ${fallbackMode ? "hidden" : "block"}`}
        aria-hidden="true"
      />

      {/* Graceful 3D CSS Perspective Fallback (headless/reduced-motion/no-WebGL) */}
      {fallbackMode && (
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
          style={{ perspective: "900px" }}
          aria-hidden="true"
        >
          <div
            className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center transition-transform duration-150"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${fallbackTilt.x}deg) rotateY(${fallbackTilt.y}deg)`
            }}
          >
            {[0, 1, 2, 3, 4].map((ring) => (
              <div
                key={ring}
                className="jk-tunnel-ring-3d absolute rounded-full border border-amber-400/50"
                style={{
                  width: `${110 + ring * 54}px`,
                  height: `${110 + ring * 54}px`,
                  animationDelay: `${ring * -0.85}s`,
                  boxShadow:
                    ring % 2 === 0
                      ? "0 0 28px rgba(251, 191, 36, 0.25), inset 0 0 18px rgba(251, 191, 36, 0.14)"
                      : "0 0 22px rgba(129, 140, 248, 0.28)"
                }}
              />
            ))}
            <div className="jk-core-orb-3d relative w-20 h-20 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-100 flex flex-col items-center justify-center text-slate-950 shadow-[0_0_60px_rgba(251,191,36,0.75)] border-2 border-amber-100">
              <span className="text-2xl font-serif font-bold">ॐ</span>
              <span className="text-[9px] font-black tracking-widest uppercase">
                {shortLang === "kn" ? "ಲಗ್ನ" : "LAGNA"}
              </span>
            </div>
            {fallbackRipples.map((rid) => (
              <div key={rid} className="jk-pulse-ripple absolute w-24 h-24 rounded-full border-2 border-amber-300/80" />
            ))}
          </div>
        </div>
      )}

      {/* Subtle top sacred header */}
      <div className="relative z-10 pt-8 sm:pt-10 px-4 text-center pointer-events-none">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-slate-950/55 px-4 py-1.5 backdrop-blur-md shadow-lg">
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-amber-200/95">
            {shortLang === "kn" ? "॥ ಬಗ್ಗೋಣ ಜ್ಯೋತಿಷ್ಯ ಪೀಠ ॥" : "॥ Baggona Celestial Engine ॥"}
          </span>
        </div>
        {devoteeName?.trim() && (
          <p className="mt-2.5 text-sm sm:text-base font-bold text-amber-100/95 drop-shadow">
            {devoteeName.trim()}
          </p>
        )}
      </div>

      {/* Center spacer so user sees & interacts with the 3D tunnel unimpeded */}
      <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none">
        <div className="w-24 h-24 rounded-full bg-amber-400/5 blur-2xl" />
      </div>

      {/* Bottom glass HUD with live dive-in / gather / emerge-out status */}
      <div className="relative z-10 w-full max-w-md px-4 pb-8 sm:pb-10 pointer-events-none">
        <div className="rounded-3xl border border-amber-300/30 bg-slate-950/65 backdrop-blur-xl px-5 py-4 sm:px-6 sm:py-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-300/30 px-3 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-amber-300">
            {copy.badge}
          </span>

          <h3 className="mt-2 text-base sm:text-lg font-extrabold text-amber-100 tracking-wide">
            {copy.title}
          </h3>
          <p className="mt-1 text-xs sm:text-[13px] text-slate-300/95 leading-relaxed">
            {copy.detail}
          </p>

          {/* Gathering Blueprint Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
            {chips.map((label, idx) => {
              const active = idx === activeChipIdx;
              const gathered = idx < activeChipIdx || phase === "emerge_out";
              return (
                <span
                  key={label}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-all duration-300 border ${
                    active
                      ? "bg-amber-400 text-slate-950 border-amber-200 scale-105 shadow-[0_0_16px_rgba(251,191,36,0.6)]"
                      : gathered
                      ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
                      : "bg-slate-900/70 text-slate-400 border-slate-700/70"
                  }`}
                >
                  {gathered && !active ? "✓ " : ""}
                  {label}
                </span>
              );
            })}
          </div>

          {/* Luminous Shimmer Bar */}
          <div className="mt-4 h-1 w-full rounded-full bg-slate-800/90 overflow-hidden">
            <div className="h-full w-full jk-shimmer-bar" />
          </div>

          {/* Interactive Hint */}
          <p className="mt-2.5 text-[10px] sm:text-[11px] text-amber-200/70 tracking-wide">
            {shortLang === "kn"
              ? "3D ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ • ತರಂಗಕ್ಕಾಗಿ ಒತ್ತಿರಿ"
              : "Drag to rotate 3D cosmos • Tap anywhere to pulse"}
            {pulseCount > 0 ? ` · ✦ ${pulseCount}` : ""}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default KundliPortal3DLoader;
