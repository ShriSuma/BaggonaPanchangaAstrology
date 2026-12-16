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
import type {
  ComicCharacterSlot,
  ComicSceneMode,
  ComicSceneTheme,
  ComicVisualMood,
} from "../types";

export interface ComicMangaStageProps {
  mode: "cover" | "panel" | "prologue";
  lead: ComicCharacterSlot;
  companion?: ComicCharacterSlot;
  scene: ComicSceneTheme;
  avatara30Id?: string;
  chapterNumber?: number;
  visualMood?: ComicVisualMood;
  sceneMode?: ComicSceneMode;
  partnerAvataraId?: string;
  childAvataraId?: string;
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

type OverlayKind =
  | "lightning"
  | "zodiac"
  | "solar"
  | "storm"
  | "temple"
  | "surprise"
  | "married"
  | "child"
  | "good";

/**
 * Animated SVG Motion-Comic VFX Overlay matched strictly to chapter mood & scenario:
 * - "surprise": starburst flash & comic exclamation epiphany spark `!`
 * - "storm" (bad): dark clouds, blue sweat-drop & electric warning bolt
 * - "married": golden marigold floral arch, glowing twin lotus hearts & rising petals
 * - "child": festive hanging diyas & celebratory sparkles
 * - "good": warm golden rays & floating temple petals
 * - "lightning" / "zodiac" / "solar" / "temple": classic heroic VFX
 */
const MangaMotionVfxOverlay: React.FC<{
  kind: OverlayKind;
  auraColor: string;
  animated?: boolean;
}> = ({ kind, auraColor, animated = true }) => {
  return (
    <svg
      viewBox="0 0 240 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden"
    >
      {/* Rising Sacred Embers / Star Bokeh (animated modes) */}
      {animated && (
        <g className="comic-embers-drift">
          <circle cx="28" cy="270" r="2.2" fill="#FEF08A" opacity="0.85" />
          <circle cx="66" cy="240" r="1.7" fill="#FDE047" opacity="0.72" />
          <circle cx="195" cy="260" r="2.5" fill="#FBBF24" opacity="0.85" />
          <circle cx="164" cy="215" r="1.6" fill="#FFFFFF" opacity="0.78" />
          <circle cx="42" cy="175" r="1.9" fill={auraColor} opacity="0.75" />
          <circle cx="212" cy="142" r="2.0" fill="#FEF08A" opacity="0.82" />
        </g>
      )}

      {/* Golden Lightning Arcs */}
      {(kind === "lightning" || kind === "solar") && animated && (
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
        </g>
      )}

      {/* Surprise Epiphany Starburst & `!` Bubble */}
      {kind === "surprise" && (
        <g>
          <g
            opacity={animated ? "0.42" : "0.26"}
            stroke="#FDE047"
            strokeWidth="1.8"
            className={animated ? "comic-speedlines-pulse" : ""}
          >
            <line x1="120" y1="115" x2="10" y2="10" />
            <line x1="120" y1="115" x2="230" y2="10" />
            <line x1="120" y1="115" x2="4" y2="95" />
            <line x1="120" y1="115" x2="236" y2="95" />
            <line x1="120" y1="115" x2="18" y2="235" />
            <line x1="120" y1="115" x2="222" y2="235" />
          </g>
          <g transform="translate(198, 34)" className={animated ? "comic-badge-pop" : ""}>
            <polygon
              points="0,-20 6,-7 20,-10 11,1 20,12 6,10 0,22 -6,10 -20,12 -11,1 -20,-10 -6,-7"
              fill="#FACC15"
              stroke="#7C2D12"
              strokeWidth="2"
            />
            <rect x="-2.2" y="-10" width="4.4" height="11" rx="2" fill="#7C2D12" />
            <circle cx="0" cy="6.5" r="2.6" fill="#7C2D12" />
          </g>
        </g>
      )}

      {/* Bad / Tension Storm Overlay: Thunderclouds + Warning Bolt */}
      {kind === "storm" && (
        <g>
          <g opacity="0.72" fill="#1E293B" className={animated ? "comic-storm-drift" : ""}>
            <ellipse cx="48" cy="22" rx="44" ry="16" />
            <ellipse cx="115" cy="18" rx="52" ry="18" />
            <ellipse cx="188" cy="24" rx="46" ry="16" />
          </g>
          <path
            d="M 192 24 L 180 48 L 191 48 L 176 74"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animated ? "comic-lightning-flow" : ""}
          />
          <path
            d="M 30 34 C 24 44, 24 52, 30 56 C 36 52, 36 44, 30 34 Z"
            fill="#60A5FA"
            stroke="#1E3A8A"
            strokeWidth="1.4"
          />
        </g>
      )}

      {/* Married / Partnership Golden Floral Garland & Twin Lotus Glow */}
      {kind === "married" && (
        <g>
          <path
            d="M 6 12 Q 62 42 120 18 Q 178 42 234 12"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {[24, 52, 84, 156, 188, 216].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i % 2 === 0 ? 22 : 27}
              r="4.5"
              fill={i % 2 === 0 ? "#F97316" : "#FACC15"}
              stroke="#7C2D12"
              strokeWidth="1"
            />
          ))}
          <g transform="translate(120, 26)" className={animated ? "comic-badge-pop" : ""}>
            <circle cx="0" cy="0" r="14" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
            <path
              d="M 0 7 C -9 1 -10 -7 -4 -7 C -1 -7 0 -4 0 -4 C 0 -4 1 -7 4 -7 C 10 -7 9 1 0 7 Z"
              fill="#E11D48"
            />
          </g>
          {animated && (
            <g className="comic-petal-drift" fill="#FB923C" opacity="0.85">
              <ellipse cx="42" cy="74" rx="4" ry="2.2" />
              <ellipse cx="198" cy="86" rx="4.2" ry="2.2" />
              <ellipse cx="78" cy="130" rx="3.5" ry="2" />
              <ellipse cx="172" cy="145" rx="3.8" ry="2" />
            </g>
          )}
        </g>
      )}

      {/* Parent + Child Happy Festive Diyas & Confetti Starlight */}
      {kind === "child" && (
        <g>
          {[32, 208].map((x) => (
            <g key={x} transform={`translate(${x}, 28)`} className={animated ? "comic-badge-pop" : ""}>
              <line x1="0" y1="-28" x2="0" y2="0" stroke="#F59E0B" strokeWidth="1.6" />
              <path d="M -9 0 Q 0 11 9 0 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
              <path d="M 0 -10 Q 4 -3 0 0 Q -4 -3 0 -10 Z" fill="#FEF08A" />
            </g>
          ))}
          {animated && (
            <g className="comic-petal-drift" fill="#FDE047" opacity="0.9">
              <polygon points="75,55 78,61 84,62 79,66 80,72 75,69 70,72 71,66 66,62 72,61" />
              <polygon points="165,48 168,54 174,55 169,59 170,65 165,62 160,65 161,59 156,55 162,54" />
            </g>
          )}
        </g>
      )}

      {/* Good Expression Floating Golden Petals */}
      {kind === "good" && animated && (
        <g className="comic-petal-drift" fill="#FDE047" opacity="0.82">
          <ellipse cx="36" cy="56" rx="4.2" ry="2.2" />
          <ellipse cx="204" cy="70" rx="4.2" ry="2.2" />
          <circle cx="190" cy="40" r="3" fill="#FFFBEB" />
          <circle cx="48" cy="108" r="2.4" fill="#FBBF24" />
        </g>
      )}

      {/* Rotating Celestial Constellation Halo */}
      {kind === "zodiac" && (
        <g transform="translate(120, 128)" opacity="0.46">
          <g className={animated ? "comic-zodiac-rotate" : ""}>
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
    </svg>
  );
};

/**
 * Full-Bleed Studio-Manga Artwork & Motion-Comic Stage.
 * Renders distinct chapter expressions (Good, Bad, Surprise, Married Couple, Parent + Child)
 * with proportionally locked waist-up portrait framing so zero faces ever clip or shrink.
 */
export const ComicMangaStage: React.FC<ComicMangaStageProps> = ({
  mode,
  lead,
  companion,
  scene,
  avatara30Id,
  chapterNumber = 1,
  visualMood,
  sceneMode,
  partnerAvataraId,
  childAvataraId,
  animated = true,
  isSpotlighted = false,
  className = "",
}) => {
  const leadIsMentor = isMentorSlot(lead);
  const compIsMentor = isMentorSlot(companion);
  const hasCompanion = Boolean(companion);

  const heroSlot =
    leadIsMentor && companion && !compIsMentor ? companion : !leadIsMentor ? lead : companion || lead;
  const heroEntry = resolveHeroEntryFromSlot(heroSlot, avatara30Id);

  const inferredMood: ComicVisualMood =
    visualMood ??
    (heroSlot.emotion === "worried" || heroSlot.emotion === "shocked" || heroSlot.emotion === "angry"
      ? "bad"
      : heroSlot.emotion === "surprised"
        ? "surprise"
        : heroSlot.pose === "super" || heroSlot.emotion === "excited"
          ? "action"
          : heroSlot.emotion === "happy"
            ? "good"
            : "wisdom");

  const vfxKind: OverlayKind =
    sceneMode === "married-couple" || inferredMood === "married"
      ? "married"
      : sceneMode === "parent-child" || inferredMood === "child"
        ? "child"
        : inferredMood === "bad" || scene === "karmic-storm"
          ? "storm"
          : inferredMood === "surprise"
            ? "surprise"
            : mode === "cover" || inferredMood === "action"
              ? "lightning"
              : inferredMood === "good"
                ? "good"
                : leadIsMentor && !hasCompanion
                  ? "zodiac"
                  : scene === "dawn-temple" || scene === "golden-gurukula"
                    ? "temple"
                    : "solar";

  const motionClass = !animated
    ? ""
    : mode === "cover" || inferredMood === "action"
      ? "comic-hero-action"
      : inferredMood === "bad"
        ? "comic-bad-shake"
        : inferredMood === "surprise"
          ? "comic-surprise-pop"
          : inferredMood === "child"
            ? "comic-good-glow"
            : inferredMood === "good" || inferredMood === "married"
              ? "comic-good-glow"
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
              <MangaMotionVfxOverlay kind="lightning" auraColor={heroEntry.auraColor} animated={animated} />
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
          className={`relative z-10 max-h-[89%] max-w-[89%] h-auto w-auto object-contain object-center drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)] ${
            animated ? "comic-hero-action" : ""
          }`}
          {...imgProps}
        />
        {animated && (
          <>
            <div className="comic-shimmer-sweep pointer-events-none absolute inset-0 z-20" />
            <MangaMotionVfxOverlay kind="lightning" auraColor={heroEntry.auraColor} animated={animated} />
          </>
        )}
      </div>
    );
  }

  // ============================================================================
  // 2. CHAPTER 8 MARRIED / COUPLE SCENE (WHEN MARRIED WITH THE PERSON)
  // ============================================================================
  if (sceneMode === "married-couple" && partnerAvataraId) {
    const partnerEntry = getAvatara30ById(partnerAvataraId);
    const coupleSceneBg = comicArtUrl("scenes/auspicious_sun.webp");

    return (
      <div className={`relative flex h-full w-full overflow-hidden bg-amber-950 ${className}`}>
        {/* Left Partner Frame: Protagonist Smiling Happily */}
        <div className="relative h-full w-1/2 overflow-hidden border-r-[2px] border-amber-300/80">
          {!heroEntry.hasPrebakedBackdrop && (
            <img
              src={coupleSceneBg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
              {...imgProps}
            />
          )}
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/anjali.webp`)}
            alt={heroEntry.personaLabel}
            className={`relative z-10 h-full w-full object-cover object-top ${
              animated ? "comic-good-glow" : ""
            }`}
            {...imgProps}
          />
        </div>

        {/* Right Partner Frame: Spouse Smiling Happily */}
        <div className="relative h-full w-1/2 overflow-hidden">
          {!partnerEntry.hasPrebakedBackdrop && (
            <img
              src={coupleSceneBg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
              {...imgProps}
            />
          )}
          <img
            src={comicArtUrl(`avatars/${partnerEntry.id}/anjali.webp`)}
            alt={partnerEntry.personaLabel}
            className={`relative z-10 h-full w-full object-cover object-top ${
              animated ? "comic-good-glow" : ""
            }`}
            {...imgProps}
          />
        </div>

        <MangaMotionVfxOverlay kind="married" auraColor={heroEntry.auraColor} animated={animated} />
      </div>
    );
  }

  // ============================================================================
  // 3. CHAPTER 9 PARENT WITH CHILD SCENE (HAPPY EXPRESSION WITH THEIR CHILD)
  // ============================================================================
  if (sceneMode === "parent-child" && childAvataraId) {
    const childEntry = getAvatara30ById(childAvataraId);
    const familyBgUrl = comicArtUrl("scenes/golden_gurukula.webp");
    const childPoseFile = childEntry.index % 2 === 1 ? "anjali" : "super";

    return (
      <div className={`relative h-full w-full overflow-hidden bg-amber-950 ${className}`}>
        <img
          src={familyBgUrl}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${
            animated ? "comic-bg-drift" : ""
          }`}
          {...imgProps}
        />

        {/* Parent Happy Portrait (Left/Center Warm Sunlight Frame) */}
        {heroEntry.hasPrebakedBackdrop ? (
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/anjali.webp`)}
            alt={heroEntry.personaLabel}
            className={`relative z-10 h-full w-full object-cover object-[36%_10%] ${
              animated ? "comic-good-glow" : ""
            }`}
            {...imgProps}
          />
        ) : (
          <div className="pointer-events-none absolute inset-y-0 left-0 top-2 w-[66%] z-10 flex items-end justify-center">
            <img
              src={comicArtUrl(`avatars/${heroEntry.id}/anjali.webp`)}
              alt={heroEntry.personaLabel}
              className={`max-h-[95%] max-w-full h-auto w-auto object-contain object-bottom drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] ${
                animated ? "comic-good-glow" : ""
              }`}
              {...imgProps}
            />
          </div>
        )}

        {/* Happy Laughing Child Cutout in Foreground Right */}
        <div className="pointer-events-none absolute right-0.5 bottom-0 z-10 flex h-[64%] w-[54%] items-end justify-end">
          <img
            src={comicArtUrl(`avatars/${childEntry.id}/${childPoseFile}.webp`)}
            alt={childEntry.personaLabel}
            className={`max-h-full max-w-full h-auto w-auto object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] ${
              animated ? "comic-child-bounce" : ""
            }`}
            {...imgProps}
          />
        </div>

        <MangaMotionVfxOverlay kind="child" auraColor={heroEntry.auraColor} animated={animated} />
      </div>
    );
  }

  // ============================================================================
  // 4. DUAL CHARACTER SCENE (HERO + ACHARYA SHREERAM PANDIT)
  // ============================================================================
  if (hasCompanion) {
    const isVictoryBeat =
      inferredMood === "action" || heroSlot.pose === "super" || heroSlot.pose === "thumbsup";
    const isGratitudeBeat =
      heroSlot.pose === "handsfolded" || inferredMood === "good" || chapterNumber === 18;
    const isBadBeat = inferredMood === "bad" || scene === "karmic-storm";
    const isSurpriseBeat = inferredMood === "surprise";

    // When mood is explicitly BAD (Dosha / Caution / Saturn Storm), always show Hero's Worried/Shocked face!
    if (heroEntry.hasPrebakedBackdrop) {
      if (isBadBeat) {
        return (
          <div className={`relative flex h-full w-full overflow-hidden bg-slate-950 ${className}`}>
            <img
              src={comicArtUrl(`avatars/${heroEntry.id}/worried.webp`)}
              alt={`${heroEntry.personaLabel} Concerned`}
              className={`h-full w-full object-cover object-[50%_12%] ${
                animated ? "comic-bad-shake" : ""
              }`}
              {...imgProps}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(15,23,42,0.42) 0%, transparent 55%, rgba(15,23,42,0.5) 100%)",
              }}
            />
            <MangaMotionVfxOverlay kind="storm" auraColor="#f87171" animated={animated} />
          </div>
        );
      }

      const dualFile = isVictoryBeat
        ? "dual_victory.webp"
        : isGratitudeBeat && !isSurpriseBeat
          ? "dual_bow.webp"
          : "dual_table.webp";

      return (
        <div className={`relative h-full w-full overflow-hidden bg-amber-950 ${className}`}>
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/${dualFile}`)}
            alt={`${heroEntry.personaLabel} & Shreeram Pandit`}
            className={`h-full w-full object-cover object-top ${
              isSurpriseBeat
                ? animated
                  ? "comic-surprise-pop scale-[1.06]"
                  : "scale-[1.06]"
                : animated
                  ? "comic-stage-kenburns"
                  : ""
            }`}
            {...imgProps}
          />
          <MangaMotionVfxOverlay
            kind={isSurpriseBeat ? "surprise" : isVictoryBeat ? "lightning" : vfxKind}
            auraColor={heroEntry.auraColor}
            animated={animated}
          />
        </div>
      );
    }

    const dualSceneUrl = isBadBeat
      ? comicArtUrl("scenes/karmic_storm.webp")
      : isVictoryBeat
        ? comicArtUrl("scenes/auspicious_sun.webp")
        : isGratitudeBeat
          ? comicArtUrl("scenes/dawn_temple.webp")
          : comicArtUrl("scenes/golden_gurukula.webp");

    const heroPoseFile = mapEmotionPoseToHeroPoseFile(
      isBadBeat ? "worried" : isSurpriseBeat ? "surprised" : heroSlot.emotion,
      heroSlot.pose,
      false
    );
    const panditPoseFile = isBadBeat
      ? "reading"
      : isVictoryBeat || isSurpriseBeat
        ? "teaching"
        : isGratitudeBeat
          ? "abhaya"
          : "gesturing";

    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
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
            background: isBadBeat
              ? "linear-gradient(180deg, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0.12) 60%, rgba(15,23,42,0.5) 100%)"
              : "linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.04) 65%, rgba(15,23,42,0.38) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-2 bottom-0 z-10 flex items-end justify-between px-1">
          <div className="flex h-full w-[51%] items-end justify-center">
            <img
              src={comicArtUrl(`pandit/${panditPoseFile}.webp`)}
              alt="Shreeram Pandit"
              className={`max-h-[96%] max-w-full h-auto w-auto object-contain object-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                animated ? "comic-guru-breathe" : ""
              }`}
              {...imgProps}
            />
          </div>
          <div className="flex h-full w-[51%] -ml-2 items-end justify-center">
            <img
              src={comicArtUrl(`avatars/${heroEntry.id}/${heroPoseFile}.webp`)}
              alt={heroEntry.personaLabel}
              className={`max-h-[94%] max-w-full h-auto w-auto object-contain object-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)] ${motionClass}`}
              {...imgProps}
            />
          </div>
        </div>
        <MangaMotionVfxOverlay
          kind={isBadBeat ? "storm" : isSurpriseBeat ? "surprise" : isVictoryBeat ? "lightning" : vfxKind}
          auraColor={heroEntry.auraColor}
          animated={animated}
        />
      </div>
    );
  }

  // ============================================================================
  // 5. SOLO MENTOR SHREERAM PANDIT PANEL
  // ============================================================================
  if (leadIsMentor) {
    const isBadPandit = inferredMood === "bad" || scene === "karmic-storm";
    const isSurprisePandit = inferredMood === "surprise";
    const useCosmicZodiacScene =
      !isBadPandit &&
      !isSurprisePandit &&
      (scene === "nakshatra-night" || (lead.pose === "explaining" && chapterNumber % 2 === 1));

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
          <MangaMotionVfxOverlay kind="zodiac" auraColor="#fbbf24" animated={animated} />
        </div>
      );
    }

    const panditPose = mapPanditPoseFile(lead.emotion, lead.pose, false);
    const panditBg = resolveBackdropUrlForScene(
      isBadPandit ? "karmic-storm" : scene,
      false
    );

    return (
      <div className={`relative h-full w-full overflow-hidden bg-amber-950 ${className}`}>
        <img
          src={panditBg}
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
            background: isBadPandit
              ? "linear-gradient(180deg, rgba(15,23,42,0.52) 0%, rgba(15,23,42,0.18) 55%, rgba(15,23,42,0.45) 100%)"
              : "linear-gradient(180deg, rgba(120,53,15,0.08) 0%, transparent 65%, rgba(120,53,15,0.28) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-1.5 bottom-0 z-10 flex items-end justify-center px-1">
          <img
            src={comicArtUrl(`pandit/${panditPose}.webp`)}
            alt="Acharya Shreeram Pandit"
            className={`max-h-[96%] max-w-[96%] h-auto w-auto object-contain object-bottom drop-shadow-[0_5px_12px_rgba(0,0,0,0.52)] ${
              isSurprisePandit && animated
                ? "comic-surprise-pop"
                : isBadPandit && animated
                  ? "comic-guru-breathe"
                  : animated
                    ? "comic-guru-breathe"
                    : ""
            }`}
            {...imgProps}
          />
        </div>
        <MangaMotionVfxOverlay
          kind={isBadPandit ? "storm" : isSurprisePandit ? "surprise" : "zodiac"}
          auraColor="#f59e0b"
          animated={animated}
        />
      </div>
    );
  }

  // ============================================================================
  // 6. SOLO HERO AVATARA PANEL (DISTINCT MOOD EXPRESSIONS: GOOD / BAD / SURPRISE)
  // ============================================================================
  const effectiveEmotion =
    inferredMood === "bad"
      ? "worried"
      : inferredMood === "surprise"
        ? "surprised"
        : inferredMood === "good"
          ? "happy"
          : heroSlot.emotion;

  const poseFile = mapEmotionPoseToHeroPoseFile(
    effectiveEmotion,
    heroSlot.pose,
    heroEntry.hasPrebakedBackdrop
  );

  if (heroEntry.hasPrebakedBackdrop) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={comicArtUrl(`avatars/${heroEntry.id}/${poseFile}.webp`)}
          alt={heroEntry.personaLabel}
          className={`h-full w-full object-cover object-[50%_10%] ${
            inferredMood === "surprise"
              ? animated
                ? "comic-surprise-pop scale-[1.07]"
                : "scale-[1.07]"
              : motionClass || (animated ? "comic-stage-kenburns" : "")
          }`}
          {...imgProps}
        />
        <MangaMotionVfxOverlay kind={vfxKind} auraColor={heroEntry.auraColor} animated={animated} />
      </div>
    );
  }

  const soloBgUrl = resolveBackdropUrlForScene(
    inferredMood === "bad" ? "karmic-storm" : scene,
    false
  );

  return (
    <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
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
          background:
            inferredMood === "bad"
              ? "linear-gradient(180deg, rgba(15,23,42,0.5) 0%, rgba(15,23,42,0.18) 60%, rgba(15,23,42,0.48) 100%)"
              : `radial-gradient(circle at 50% 42%, ${heroEntry.auraColor}30 0%, rgba(15,23,42,0.28) 100%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-1.5 bottom-0 z-10 flex items-end justify-center px-1">
        <img
          src={comicArtUrl(`avatars/${heroEntry.id}/${poseFile}.webp`)}
          alt={heroEntry.personaLabel}
          className={`max-h-[96%] max-w-[96%] h-auto w-auto object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.52)] ${
            inferredMood === "surprise" ? "scale-[1.06] origin-top " : ""
          }${motionClass}`}
          {...imgProps}
        />
      </div>
      <MangaMotionVfxOverlay kind={vfxKind} auraColor={heroEntry.auraColor} animated={animated} />
    </div>
  );
};

export default ComicMangaStage;
