import React from "react";
import {
  AVATARA_ROSTER_30,
  type Avatara30Entry,
  comicArtUrl,
  getAvatara30ById,
  mapEmotionPoseToHeroPoseFile,
  mapPanditPoseFile,
  resolveBackdropUrlForScene,
} from "../avataraRoster30";
import type { ComicCharacterSlot, ComicSceneTheme } from "../types";

export interface ComicMangaStageProps {
  mode: "cover" | "panel" | "prologue";
  lead: ComicCharacterSlot;
  companion?: ComicCharacterSlot;
  scene: ComicSceneTheme;
  avatara30Id?: string;
  chapterNumber?: number;
  animated?: boolean;
  isSpotlighted?: boolean;
  className?: string;
  /** Render hidden/eager decode hint for PDF screenshot engines */
  eagerDecode?: boolean;
}

function isMentorSlot(slot?: ComicCharacterSlot): boolean {
  if (!slot) return false;
  return Boolean(slot.superhero?.isMentor || slot.cast === "pandit");
}

function resolveHeroEntryFromSlot(
  slot: ComicCharacterSlot,
  explicitAvataraId?: string
): Avatara30Entry {
  if (explicitAvataraId) return getAvatara30ById(explicitAvataraId);
  if (slot.superhero?.avatara30Id) return getAvatara30ById(slot.superhero.avatara30Id);

  const arch = slot.superhero?.archetype;
  if (arch) {
    const found = AVATARA_ROSTER_30.find((a) => a.archetype === arch);
    if (found) return found;
  }
  const byCast = AVATARA_ROSTER_30.find((a) => a.cast === slot.cast);
  if (byCast) return byCast;
  return AVATARA_ROSTER_30[18]!;
}

/**
 * Animated SVG Motion-Comic VFX Overlay (Golden Lightning, Zodiac Mandala Wheel,
 * Solar Chest Core Flare, Temple Embers, Action Speedlines).
 * Automatically omitted when `animated={false}` for crisp static A4 PDF rendering.
 */
const MangaMotionVfxOverlay: React.FC<{
  kind: "lightning" | "zodiac" | "solar" | "storm" | "temple";
  auraColor: string;
}> = ({ kind, auraColor }) => {
  return (
    <svg
      viewBox="0 0 240 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
    >
      {/* Rising Sacred Embers / Star Bokeh */}
      <g className="comic-embers-drift">
        <circle cx="28" cy="270" r="2.2" fill="#FEF08A" opacity="0.85" />
        <circle cx="66" cy="240" r="1.7" fill="#FDE047" opacity="0.72" />
        <circle cx="195" cy="260" r="2.5" fill="#FBBF24" opacity="0.85" />
        <circle cx="164" cy="215" r="1.6" fill="#FFFFFF" opacity="0.78" />
        <circle cx="42" cy="175" r="1.9" fill={auraColor} opacity="0.75" />
        <circle cx="212" cy="142" r="2.0" fill="#FEF08A" opacity="0.82" />
      </g>

      {/* Crackling Golden Action Lightning Arcs */}
      {(kind === "lightning" || kind === "solar") && (
        <g className="comic-lightning-flicker" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 16 118 L 38 96 L 29 88 L 54 62"
            stroke="#FDE047"
            strokeWidth="2.4"
            className="comic-lightning-flow"
          />
          <path
            d="M 224 102 L 198 84 L 208 75 L 182 48"
            stroke="#FEF08A"
            strokeWidth="2.2"
            className="comic-lightning-flow"
          />
          <path
            d="M 24 235 L 44 218 L 36 208 L 58 190"
            stroke={auraColor}
            strokeWidth="1.9"
            className="comic-lightning-flow"
          />
          <path
            d="M 218 228 L 196 208 L 206 198 L 186 176"
            stroke="#FBBF24"
            strokeWidth="1.9"
            className="comic-lightning-flow"
          />
        </g>
      )}

      {/* Rotating Celestial Constellation Halo (Pandit / Nakshatra) */}
      {kind === "zodiac" && (
        <g transform="translate(120, 128)" opacity="0.48">
          <g className="comic-zodiac-rotate">
            <circle cx="0" cy="0" r="88" fill="none" stroke="#FBBF24" strokeWidth="1.3" strokeDasharray="5 7" />
            <circle cx="0" cy="0" r="68" fill="none" stroke="#FDE68A" strokeWidth="1" strokeDasharray="2 6" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              return (
                <circle
                  key={i}
                  cx={(Math.cos(a) * 88).toFixed(1)}
                  cy={(Math.sin(a) * 88).toFixed(1)}
                  r="2.4"
                  fill="#FEF08A"
                />
              );
            })}
          </g>
        </g>
      )}

      {/* Dramatic Anime Focus Speedlines (Action / Storm Tension) */}
      {(kind === "lightning" || kind === "storm") && (
        <g
          opacity={kind === "storm" ? "0.26" : "0.19"}
          stroke={kind === "storm" ? "#93C5FD" : "#FDE68A"}
          strokeWidth="1.3"
          className="comic-speedlines-pulse"
        >
          <line x1="120" y1="150" x2="4" y2="8" />
          <line x1="120" y1="150" x2="236" y2="8" />
          <line x1="120" y1="150" x2="2" y2="120" />
          <line x1="120" y1="150" x2="238" y2="120" />
          <line x1="120" y1="150" x2="6" y2="310" />
          <line x1="120" y1="150" x2="234" y2="310" />
        </g>
      )}

      {/* Subtle Chest Energy Core Pulse */}
      {(kind === "solar" || kind === "temple") && (
        <circle
          cx="120"
          cy="176"
          r="22"
          fill="none"
          stroke={auraColor}
          strokeWidth="1.8"
          strokeDasharray="4 5"
          opacity="0.55"
          className="comic-aura-pulse"
        />
      )}
    </svg>
  );
};

/**
 * Full-Bleed Studio-Manga Artwork & Motion-Comic Stage.
 * Renders:
 *  - Authentic painted scenic backdrops + transparent Studio-Manga 30-Avatara & Pandit sprites
 *  - Pre-baked Dharma Titan reference artwork for matching Shonen archetypes
 *  - Layered cinema-grade motion-comic animations when `animated={true}`
 */
export const ComicMangaStage: React.FC<ComicMangaStageProps> = ({
  mode,
  lead,
  companion,
  scene,
  avatara30Id,
  chapterNumber = 1,
  animated = true,
  isSpotlighted = false,
  className = "",
}) => {
  const leadIsMentor = isMentorSlot(lead);
  const compIsMentor = isMentorSlot(companion);
  const hasCompanion = Boolean(companion);

  // Pick the hero slot when either lead or companion represents the devotee
  const heroSlot =
    leadIsMentor && companion && !compIsMentor ? companion : !leadIsMentor ? lead : companion || lead;
  const heroEntry = resolveHeroEntryFromSlot(heroSlot, avatara30Id);

  const vfxKind: "lightning" | "zodiac" | "solar" | "storm" | "temple" =
    heroSlot.emotion === "worried" || heroSlot.emotion === "shocked" || scene === "karmic-storm"
      ? "storm"
      : mode === "cover" || heroSlot.pose === "super" || heroSlot.emotion === "excited"
        ? "lightning"
        : leadIsMentor && !hasCompanion
          ? "zodiac"
          : scene === "dawn-temple" || scene === "golden-gurukula"
            ? "temple"
            : "solar";

  const motionClass = !animated
    ? ""
    : mode === "cover" || heroSlot.pose === "super" || heroSlot.emotion === "excited"
      ? "comic-hero-action"
      : heroSlot.emotion === "worried" || heroSlot.emotion === "shocked"
        ? "comic-hero-worried"
        : leadIsMentor && !hasCompanion
          ? "comic-guru-breathe"
          : "comic-hero-float";

  const imgProps = {
    loading: "eager" as const,
    decoding: "sync" as const,
    draggable: false,
  };

  // ============================================================================
  // 1. COVER / PROLOGUE CENTERPIECE MEDALLION
  // ============================================================================
  if (mode === "cover") {
    if (heroEntry.hasPrebakedBackdrop) {
      return (
        <div
          className={`relative h-full w-full overflow-hidden rounded-full ${
            isSpotlighted ? "ring-4 ring-amber-300" : ""
          } ${className}`}
        >
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/cover.webp`)}
            alt={heroEntry.personaLabel}
            className={`h-full w-full object-cover object-center ${
              animated ? "comic-stage-kenburns" : ""
            }`}
            {...imgProps}
          />
          {animated && (
            <>
              <div className="comic-shimmer-sweep pointer-events-none absolute inset-0 z-10" />
              <MangaMotionVfxOverlay kind="lightning" auraColor={heroEntry.auraColor} />
            </>
          )}
        </div>
      );
    }

    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-slate-950 ${className}`}
      >
        <img
          src={comicArtUrl("scenes/cover_action.webp")}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${
            animated ? "comic-bg-spin-pulse" : ""
          }`}
          {...imgProps}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${heroEntry.auraColor}44 0%, transparent 64%)`,
          }}
        />
        <img
          src={comicArtUrl(`avatars/${heroEntry.id}/super.webp`)}
          alt={heroEntry.personaLabel}
          className={`relative z-10 h-[89%] w-[89%] object-contain object-center drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)] ${
            animated ? "comic-hero-action" : ""
          }`}
          {...imgProps}
        />
        {animated && (
          <>
            <div className="comic-shimmer-sweep pointer-events-none absolute inset-0 z-20" />
            <MangaMotionVfxOverlay kind="lightning" auraColor={heroEntry.auraColor} />
          </>
        )}
      </div>
    );
  }

  // ============================================================================
  // 2. DUAL CHARACTER SCENE (HERO + ACHARYA SHREERAM PANDIT)
  // ============================================================================
  if (hasCompanion) {
    const isVictoryBeat =
      heroSlot.pose === "super" || heroSlot.pose === "thumbsup" || heroSlot.emotion === "excited";
    const isGratitudeBeat =
      heroSlot.pose === "handsfolded" || heroSlot.emotion === "happy" || chapterNumber === 18;

    if (heroEntry.hasPrebakedBackdrop) {
      const dualFile = isVictoryBeat
        ? "dual_victory.webp"
        : isGratitudeBeat
          ? "dual_bow.webp"
          : "dual_table.webp";
      return (
        <div className={`relative h-full w-full overflow-hidden bg-amber-950 ${className}`}>
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/${dualFile}`)}
            alt={`${heroEntry.personaLabel} & Shreeram Pandit`}
            className={`h-full w-full object-cover object-top ${
              animated ? "comic-stage-kenburns" : ""
            }`}
            {...imgProps}
          />
          {animated && (
            <MangaMotionVfxOverlay
              kind={isVictoryBeat ? "lightning" : "temple"}
              auraColor={heroEntry.auraColor}
            />
          )}
        </div>
      );
    }

    const dualSceneUrl = isVictoryBeat
      ? comicArtUrl("scenes/auspicious_sun.webp")
      : isGratitudeBeat
        ? comicArtUrl("scenes/dawn_temple.webp")
        : scene === "karmic-storm"
          ? comicArtUrl("scenes/karmic_storm.webp")
          : comicArtUrl("scenes/golden_gurukula.webp");

    const heroPoseFile = mapEmotionPoseToHeroPoseFile(heroSlot.emotion, heroSlot.pose, false);
    const panditPoseFile = isVictoryBeat ? "teaching" : isGratitudeBeat ? "abhaya" : "gesturing";

    return (
      <div className={`relative flex h-full w-full items-end justify-center overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={dualSceneUrl}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${
            animated ? "comic-bg-drift" : ""
          }`}
          {...imgProps}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.04) 65%, rgba(15,23,42,0.38) 100%)",
          }}
        />
        <div className="relative z-10 flex h-[88%] w-full items-end justify-between px-1 pb-0.5">
          <img
            src={comicArtUrl(`pandit/${panditPoseFile}.webp`)}
            alt="Shreeram Pandit"
            className={`h-[90%] w-[52%] object-contain object-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
              animated ? "comic-guru-breathe" : ""
            }`}
            {...imgProps}
          />
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/${heroPoseFile}.webp`)}
            alt={heroEntry.personaLabel}
            className={`h-[88%] w-[52%] -ml-3 object-contain object-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)] ${motionClass}`}
            {...imgProps}
          />
        </div>
        {animated && (
          <MangaMotionVfxOverlay
            kind={isVictoryBeat ? "lightning" : "temple"}
            auraColor={heroEntry.auraColor}
          />
        )}
      </div>
    );
  }

  // ============================================================================
  // 3. SOLO MENTOR SHREERAM PANDIT PANEL
  // ============================================================================
  if (leadIsMentor) {
    const useCosmicZodiacScene =
      scene === "nakshatra-night" || (lead.pose === "explaining" && chapterNumber % 2 === 1);

    if (useCosmicZodiacScene) {
      return (
        <div className={`relative h-full w-full overflow-hidden bg-[#0F172A] ${className}`}>
          <img
            src={comicArtUrl("pandit/zodiac_scene.webp")}
            alt="Acharya Shreeram Pandit"
            className={`h-full w-full object-cover object-top ${
              animated ? "comic-stage-kenburns" : ""
            }`}
            {...imgProps}
          />
          {animated && <MangaMotionVfxOverlay kind="zodiac" auraColor="#fbbf24" />}
        </div>
      );
    }

    const panditPose = mapPanditPoseFile(lead.emotion, lead.pose, false);
    const panditBg = resolveBackdropUrlForScene(
      scene === "karmic-storm" ? "dawn-temple" : scene,
      false
    );

    return (
      <div className={`relative flex h-full w-full items-end justify-center overflow-hidden bg-amber-950 ${className}`}>
        <img
          src={panditBg}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${
            animated ? "comic-bg-drift" : ""
          }`}
          {...imgProps}
        />
        <img
          src={comicArtUrl(`pandit/${panditPose}.webp`)}
          alt="Acharya Shreeram Pandit"
          className={`relative z-10 h-[92%] w-[94%] object-contain object-bottom drop-shadow-[0_5px_12px_rgba(0,0,0,0.48)] ${
            animated ? "comic-guru-breathe" : ""
          }`}
          {...imgProps}
        />
        {animated && <MangaMotionVfxOverlay kind="zodiac" auraColor="#f59e0b" />}
      </div>
    );
  }

  // ============================================================================
  // 4. SOLO HERO AVATARA PANEL
  // ============================================================================
  const poseFile = mapEmotionPoseToHeroPoseFile(
    heroSlot.emotion,
    heroSlot.pose,
    heroEntry.hasPrebakedBackdrop
  );

  if (heroEntry.hasPrebakedBackdrop) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={comicArtUrl(`avatars/${heroEntry.id}/${poseFile}.webp`)}
          alt={heroEntry.personaLabel}
          className={`h-full w-full object-cover object-top ${
            animated ? "comic-stage-kenburns" : ""
          }`}
          {...imgProps}
        />
        {animated && (
          <MangaMotionVfxOverlay kind={vfxKind} auraColor={heroEntry.auraColor} />
        )}
      </div>
    );
  }

  const soloBgUrl = resolveBackdropUrlForScene(
    heroSlot.emotion === "worried" || heroSlot.emotion === "shocked" ? "karmic-storm" : scene,
    false
  );

  return (
    <div className={`relative flex h-full w-full items-end justify-center overflow-hidden bg-slate-900 ${className}`}>
      <img
        src={soloBgUrl}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover ${
          animated ? "comic-bg-drift" : ""
        }`}
        {...imgProps}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${heroEntry.auraColor}30 0%, rgba(15,23,42,0.28) 100%)`,
        }}
      />
      <img
        src={comicArtUrl(`avatars/${heroEntry.id}/${poseFile}.webp`)}
        alt={heroEntry.personaLabel}
        className={`relative z-10 h-[92%] w-[94%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.52)] ${motionClass}`}
        {...imgProps}
      />
      {animated && (
        <MangaMotionVfxOverlay kind={vfxKind} auraColor={heroEntry.auraColor} />
      )}
    </div>
  );
};

export default ComicMangaStage;
