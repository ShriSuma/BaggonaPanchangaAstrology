/**
 * Baggona Panchanga — Janmaverse 3D Cosmic Universe (`Three.js` + `GSAP`)
 *
 * Smoothly zooms the camera between cosmic depth layers as the user progresses across Acts 1–6:
 * - Intro: Distant warp galaxy zooming in toward the player's aura core
 * - Act 1 (Spawn): Bright personal star ring + glowing planetary orbs
 * - Act 2 (Roots): Warm amber/rose twilight aura for Father & Mother Doors
 * - Act 3 (Plot Twist): Electric indigo nebula with faster orbital energy
 * - Act 4 (Boss Level): Dramatic deep crimson-gold Saturn ring horizon
 * - Act 5 (Time-Scrub): Sweeping panoramic orbit driven by selected year index
 * - Act 6 (Aura Card): Golden collector spotlight
 *
 * Safely degrades to an animated CSS cosmic backdrop when WebGL is unavailable (headless/jsdom)
 * or when `prefers-reduced-motion` is enabled.
 */

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";

export type JanmaverseStage =
  | "intro"
  | "act1_free"
  | "paywall"
  | "act2_roots"
  | "act3_quiz"
  | "act4_boss"
  | "act5_scrub"
  | "act6_card";

interface Props {
  stage: JanmaverseStage;
  primaryColor: string;
  secondaryColor: string;
  yearOffset?: number;
}

const STAGE_CAMERA: Record<
  JanmaverseStage,
  { z: number; y: number; x: number; rotSpeed: number; tint: string }
> = {
  intro: { z: 18, y: 1.5, x: 0, rotSpeed: 0.0045, tint: "#F59E0B" },
  act1_free: { z: 9.2, y: 0.5, x: 0, rotSpeed: 0.0022, tint: "#FBBF24" },
  paywall: { z: 11.5, y: 1.2, x: 0.8, rotSpeed: 0.0018, tint: "#A855F7" },
  act2_roots: { z: 8.4, y: -0.2, x: -0.6, rotSpeed: 0.0016, tint: "#FB7185" },
  act3_quiz: { z: 7.4, y: 0.8, x: 0.5, rotSpeed: 0.0038, tint: "#38BDF8" },
  act4_boss: { z: 6.2, y: 1.1, x: 0, rotSpeed: 0.0042, tint: "#F97316" },
  act5_scrub: { z: 10.6, y: 2.1, x: 0.4, rotSpeed: 0.0026, tint: "#34D399" },
  act6_card: { z: 8.8, y: 0.2, x: 0, rotSpeed: 0.0019, tint: "#FDE047" }
};

export const JanmaverseUniverse3D: React.FC<Props> = ({
  stage,
  primaryColor,
  secondaryColor,
  yearOffset = 0
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const orbRef = useRef<THREE.Mesh | null>(null);
  const speedRef = useRef<number>(0.0022);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      ((typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) ||
        (typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches));

    if (prefersReduced) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = Math.max(320, container.clientWidth || window.innerWidth);
    const height = Math.max(320, container.clientHeight || window.innerHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 18);
    cameraRef.current = camera;

    // Ambient + directional glow lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const keyLight = new THREE.PointLight(new THREE.Color(primaryColor), 2.4, 40);
    keyLight.position.set(6, 5, 8);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(new THREE.Color(secondaryColor), 1.9, 40);
    rimLight.position.set(-7, -4, 6);
    scene.add(rimLight);

    // Starfield particles
    const starCount = 720;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfff8dc,
      size: 0.11,
      transparent: true,
      opacity: 0.85
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Core glowing aura orb
    const orbGeo = new THREE.SphereGeometry(1.15, 28, 28);
    const orbMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(primaryColor),
      emissive: new THREE.Color(secondaryColor),
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.35
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    scene.add(orb);
    orbRef.current = orb;

    // Saturn-style tilted cosmic ring
    const ringGeo = new THREE.TorusGeometry(2.65, 0.055, 16, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(secondaryColor),
      transparent: true,
      opacity: 0.72
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    scene.add(ring);
    ringRef.current = ring;

    // Outer subtle zodiac orbit ring
    const outerGeo = new THREE.TorusGeometry(4.4, 0.02, 12, 108);
    const outerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(primaryColor),
      transparent: true,
      opacity: 0.35
    });
    const outerRing = new THREE.Mesh(outerGeo, outerMat);
    outerRing.rotation.x = Math.PI / 2.9;
    outerRing.rotation.y = 0.28;
    scene.add(outerRing);

    // 7 orbiting miniature Navagraha orbs
    const orbitGroup = new THREE.Group();
    const orbitGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const orbitColors = [0xf59e0b, 0xe2e8f0, 0xf87171, 0x34d399, 0xfbbf24, 0xf9a8d4, 0x60a5fa];
    const orbitMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i += 1) {
      const m = new THREE.Mesh(
        orbitGeo,
        new THREE.MeshBasicMaterial({ color: orbitColors[i % orbitColors.length] })
      );
      const ang = (i / 7) * Math.PI * 2;
      const rad = 2.65 + (i % 2) * 1.45;
      m.position.set(Math.cos(ang) * rad, Math.sin(ang * 2) * 0.45, Math.sin(ang) * rad);
      orbitGroup.add(m);
      orbitMeshes.push(m);
    }
    scene.add(orbitGroup);

    const onResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(320, container.clientWidth || window.innerWidth);
      const h = Math.max(320, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const spd = speedRef.current;
      stars.rotation.y += spd * 0.35;
      stars.rotation.x += spd * 0.08;
      ring.rotation.z += spd * 1.25;
      outerRing.rotation.z -= spd * 0.7;
      orb.rotation.y += spd * 1.1;
      orbitGroup.rotation.y += spd * 1.5;
      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(ring.rotation);
      starGeo.dispose();
      starMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      outerGeo.dispose();
      outerMat.dispose();
      orbitGeo.dispose();
      orbitMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      renderer?.dispose();
      cameraRef.current = null;
      ringRef.current = null;
      orbRef.current = null;
    };
  }, [primaryColor, secondaryColor]);

  // Smooth GSAP camera zoom-in / zoom-out choreography on every stage/year change
  useEffect(() => {
    const target = STAGE_CAMERA[stage] || STAGE_CAMERA.act1_free;
    speedRef.current = target.rotSpeed;

    const cam = cameraRef.current;
    if (cam) {
      const yearShiftX = stage === "act5_scrub" ? (yearOffset - 2) * 0.65 : 0;
      const yearShiftZ = stage === "act5_scrub" ? -yearOffset * 0.35 : 0;
      gsap.to(cam.position, {
        x: target.x + yearShiftX,
        y: target.y,
        z: target.z + yearShiftZ,
        duration: 1.05,
        ease: "power3.out"
      });
    }
    if (ringRef.current) {
      gsap.to(ringRef.current.rotation, {
        x: stage === "act4_boss" ? Math.PI / 2.1 : Math.PI / 2.45 + yearOffset * 0.08,
        duration: 0.9,
        ease: "power2.out"
      });
    }
    if (orbRef.current) {
      const mat = orbRef.current.material as THREE.MeshStandardMaterial;
      if (mat?.emissive) {
        mat.emissive.set(target.tint);
      }
    }
  }, [stage, yearOffset]);

  const stageTint = STAGE_CAMERA[stage]?.tint || primaryColor;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${stageTint}28 0%, #090616 55%, #04030A 100%)`
      }}
    >
      {!fallbackMode ? (
        <div ref={mountRef} className="w-full h-full opacity-90" />
      ) : (
        <div className="w-full h-full relative">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,248,220,0.85) 1px, transparent 1px), radial-gradient(rgba(167,139,250,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px, 84px 84px",
              backgroundPosition: "0 0, 24px 24px"
            }}
          />
          <div
            className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl opacity-45"
            style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
          />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#05030C]/90 via-transparent to-[#05030C]/65" />
    </div>
  );
};
