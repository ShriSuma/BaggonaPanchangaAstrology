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
import { getAvatara120ById } from "../avataraRoster120";
import type {
  ComicActionScene,
  ComicCharacterSlot,
  ComicDivineCompanion,
  ComicHeldProp,
  ComicLanguage,
  ComicNavarasa,
  ComicPanelSpec,
  ComicSceneMode,
  ComicSceneTheme,
  ComicVisualMood,
  ComicVisualRenderMode,
} from "../types";
import { ComicCharacter } from "./ComicCharacter";
import { ComicRasaActionStage } from "./ComicRasaActionStage";

export interface ComicMangaStageProps {
  mode: "cover" | "panel" | "prologue";
  lead: ComicCharacterSlot;
  companion?: ComicCharacterSlot;
  scene: ComicSceneTheme;
  language?: ComicLanguage;
  avatara30Id?: string;
  chapterNumber?: number;
  visualMood?: ComicVisualMood;
  heldProp?: ComicHeldProp;
  hiddenTruthLabel?: string;
  artEngineMode?: "hybrid" | "comicgen";
  sceneMode?: ComicSceneMode;
  partnerAvataraId?: string;
  childAvataraId?: string;
  shotVariant?: ComicPanelSpec["shotVariant"];
  motionVariant?: ComicPanelSpec["motionVariant"];
  navarasa?: ComicNavarasa;
  navarasaLabel?: string;
  actionPose?: ComicActionScene;
  divineCompanion?: ComicDivineCompanion;
  visualRenderMode?: ComicVisualRenderMode;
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
  const base: Avatara30Entry = (() => {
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
  })();

  const entry120 = slot.superhero?.avatara120Id
    ? getAvatara120ById(slot.superhero.avatara120Id)
    : undefined;
  const customDir =
    explicitAvataraId && explicitAvataraId !== slot.superhero?.avatara30Id
      ? undefined
      : slot.superhero?.portraitDir || entry120?.portraitDir;
  if (customDir && customDir !== base.id) {
    return {
      ...base,
      id: customDir,
      hasPrebakedBackdrop:
        slot.superhero?.hasPrebakedBackdropOverride ??
        entry120?.hasPrebakedBackdropOverride ??
        base.hasPrebakedBackdrop,
      useSplitDualFrame: true,
    };
  }
  return base;
}

function resolveShotFrameClass(shotVariant?: ComicPanelSpec["shotVariant"]): string {
  switch (shotVariant) {
    case "closeup":
      return "scale-[1.24] object-[50%_6%] origin-top";
    case "pan-left":
      return "scale-[1.12] object-[28%_10%] origin-left";
    case "pan-right":
      return "scale-[1.12] object-[72%_10%] origin-right";
    case "hero-low":
      return "scale-[1.18] object-[50%_18%] origin-bottom";
    case "flip":
      return "-scale-x-100 scale-y-[1.06] object-[50%_12%]";
    case "wide":
    default:
      return "object-[50%_12%]";
  }
}

function resolveDynamicMotionClass(
  motionVariant: ComicPanelSpec["motionVariant"] | undefined,
  fallbackMotionClass: string,
  animated: boolean
): string {
  if (!animated) return "";
  switch (motionVariant) {
    case "slide-left":
      return "comic-move-glide-left";
    case "slide-right":
      return "comic-move-glide-right";
    case "hero-dash":
      return "comic-move-dash";
    case "zoom-in":
      return "comic-face-focus";
    case "shake":
      return "comic-bad-shake";
    case "pop":
      return "comic-surprise-pop";
    case "float":
      return "comic-hero-float";
    default:
      return fallbackMotionClass;
  }
}

type OverlayKind =
  | "lightning"
  | "zodiac"
  | "solar"
  | "storm"
  | "temple"
  | "surprise"
  | "emotional"
  | "celebrating"
  | "holding"
  | "hidden-truth"
  | "married"
  | "child"
  | "good";

const HeldPropStageLayer: React.FC<{
  prop: ComicHeldProp;
  animated?: boolean;
}> = ({ prop, animated = true }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute right-2 bottom-2 z-20 flex h-[62px] w-[72px] items-center justify-center rounded-xl border border-amber-300/80 bg-slate-950/65 p-1 shadow-[0_4px_14px_rgba(0,0,0,0.55)] backdrop-blur-[1px] ${
        animated ? "comic-prop-float" : ""
      }`}
    >
      <svg viewBox="0 0 80 70" className="h-full w-full">
        {prop === "grantha-scroll" && (
          <g>
            <rect x="14" y="16" width="52" height="36" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
            <rect x="8" y="13" width="9" height="42" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
            <rect x="63" y="13" width="9" height="42" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
            <line x1="22" y1="26" x2="58" y2="26" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="22" y1="34" x2="54" y2="34" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="22" y1="42" x2="46" y2="42" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="53" cy="42" r="4" fill="#F59E0B" />
          </g>
        )}
        {prop === "deepa-lamp" && (
          <g>
            <ellipse cx="40" cy="30" rx="14" ry="18" fill="#FEF08A" opacity="0.4" />
            <path d="M 40 12 Q 48 24 40 33 Q 32 24 40 12 Z" fill="#FDE047" stroke="#F97316" strokeWidth="1.6" />
            <path d="M 20 38 Q 40 50 60 38 L 54 49 Q 40 56 26 49 Z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <rect x="35" y="49" width="10" height="8" rx="1.5" fill="#B45309" />
            <ellipse cx="40" cy="59" rx="16" ry="3.5" fill="#92400E" />
          </g>
        )}
        {prop === "chakra-compass" && (
          <g transform="translate(40,35)">
            <circle cx="0" cy="0" r="24" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="2.8" />
            <circle cx="0" cy="0" r="14" fill="none" stroke="#FDE047" strokeWidth="1.6" strokeDasharray="3 3" />
            <polygon points="0,-22 5,-5 22,0 5,5 0,22 -5,5 -22,0 -5,-5" fill="#FBBF24" />
            <circle cx="0" cy="0" r="4.5" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
          </g>
        )}
        {prop === "dharma-shield" && (
          <g>
            <path d="M 40 8 L 64 18 L 60 44 Q 52 58 40 64 Q 28 58 20 44 L 16 18 Z" fill="#B45309" stroke="#FDE047" strokeWidth="2.5" />
            <path d="M 40 15 L 57 22 L 54 41 Q 47 52 40 57 Q 33 52 26 41 L 23 22 Z" fill="#1E1B4B" />
            <circle cx="40" cy="34" r="9" fill="#FBBF24" />
            <polygon points="40,22 43,31 52,34 43,37 40,46 37,37 28,34 37,31" fill="#FEF08A" />
          </g>
        )}
        {prop === "lotus-kalasha" && (
          <g>
            <path d="M 28 32 Q 18 46 28 58 L 52 58 Q 62 46 52 32 Z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <ellipse cx="40" cy="31" rx="14" ry="4" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
            <circle cx="40" cy="21" r="8" fill="#FDE047" stroke="#B45309" strokeWidth="1.6" />
            <path d="M 26 27 Q 18 18 26 15 Q 32 20 34 28 Z" fill="#10B981" />
            <path d="M 54 27 Q 62 18 54 15 Q 48 20 46 28 Z" fill="#10B981" />
          </g>
        )}
      </svg>
    </div>
  );
};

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

      {/* Emotional Scene: Warm Heart Aura + Shimmering Empathy Pearls */}
      {kind === "emotional" && (
        <g>
          <radialGradient id="comicEmotionalGlow" cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#818CF8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.32" />
          </radialGradient>
          <rect x="0" y="0" width="240" height="320" fill="url(#comicEmotionalGlow)" />
          <g transform="translate(120, 152)" className={animated ? "comic-emotional-pulse" : ""}>
            <circle cx="0" cy="0" r="24" fill="#FB7185" opacity="0.24" />
            <path
              d="M 0 11 C -15 1 -16 -12 -6 -12 C -2 -12 0 -7 0 -7 C 0 -7 2 -12 6 -12 C 16 -12 15 1 0 11 Z"
              fill="#FB7185"
              fillOpacity="0.72"
              stroke="#FFF1F2"
              strokeWidth="1.4"
            />
          </g>
          {animated && (
            <g className="comic-petal-drift" fill="#BAE6FD" opacity="0.82">
              <path d="M 38 68 C 34 76 34 82 38 86 C 42 82 42 76 38 68 Z" />
              <path d="M 204 82 C 200 90 200 96 204 100 C 208 96 208 90 204 82 Z" />
              <circle cx="54" cy="138" r="2.2" fill="#FDA4AF" />
              <circle cx="190" cy="148" r="2.2" fill="#FDA4AF" />
            </g>
          )}
        </g>
      )}

      {/* Celebrating Scene: Festival Torana + Golden Sparkles & Joy Fireworks */}
      {kind === "celebrating" && (
        <g>
          <path d="M 4 14 Q 60 36 120 14 Q 180 36 236 14" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          {[22, 56, 90, 150, 184, 218].map((cx, i) => (
            <circle key={cx} cx={cx} cy={i % 2 === 0 ? 22 : 26} r="4.2" fill={i % 2 === 0 ? "#FACC15" : "#FB923C"} stroke="#7C2D12" strokeWidth="1" />
          ))}
          <g className={animated ? "comic-badge-pop" : ""} fill="#FDE047">
            <polygon points="36,54 39,62 47,63 41,68 43,76 36,71 29,76 31,68 25,63 33,62" />
            <polygon points="204,50 207,58 215,59 209,64 211,72 204,67 197,72 199,64 193,59 201,58" />
          </g>
          {animated && (
            <g className="comic-petal-drift" fill="#FB923C" opacity="0.88">
              <rect x="64" y="42" width="5" height="9" rx="1.5" transform="rotate(20 66 46)" fill="#38BDF8" />
              <rect x="172" y="38" width="5" height="9" rx="1.5" transform="rotate(-18 174 42)" fill="#F43F5E" />
              <circle cx="96" cy="70" r="3.2" fill="#FEF08A" />
              <circle cx="144" cy="64" r="3" fill="#4ADE80" />
            </g>
          )}
        </g>
      )}

      {/* Holding Prop Aura: Guiding Mandala Spotlight */}
      {kind === "holding" && (
        <g>
          <circle
            cx="198"
            cy="265"
            r="38"
            fill="none"
            stroke="#FDE047"
            strokeWidth="2"
            strokeDasharray="5 5"
            opacity="0.72"
            className={animated ? "comic-zodiac-rotate" : ""}
          />
          <circle cx="120" cy="40" r="24" fill="#FDE047" opacity="0.16" />
        </g>
      )}

      {/* Hidden Truth Reveal: Luminous Chest Chakra & Inner Spirit Prism */}
      {kind === "hidden-truth" && (
        <g>
          <radialGradient id="comicInnerTruthBeam" cx="50%" cy="54%" r="52%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.48" />
            <stop offset="42%" stopColor="#38BDF8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
          <rect x="0" y="0" width="240" height="320" fill="url(#comicInnerTruthBeam)" />
          <g transform="translate(120, 174)" className={animated ? "comic-inner-truth-reveal" : ""}>
            <circle cx="0" cy="0" r="36" fill="none" stroke="#FEF08A" strokeWidth="2.2" strokeDasharray="4 4" />
            <circle cx="0" cy="0" r="22" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
            <polygon points="0,-28 7,-7 28,0 7,7 0,28 -7,7 -28,0 -7,-7" fill="#FEF08A" fillOpacity="0.58" />
            <circle cx="0" cy="0" r="7" fill="#FFFFFF" opacity="0.88" />
          </g>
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
  language = "en",
  avatara30Id,
  chapterNumber = 1,
  visualMood,
  heldProp,
  hiddenTruthLabel,
  artEngineMode = "hybrid",
  sceneMode,
  partnerAvataraId,
  childAvataraId,
  shotVariant,
  motionVariant,
  navarasa,
  navarasaLabel,
  actionPose,
  divineCompanion,
  visualRenderMode,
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
          : inferredMood === "hidden-truth"
            ? "hidden-truth"
            : inferredMood === "celebrating"
              ? "celebrating"
              : inferredMood === "emotional"
                ? "emotional"
                : inferredMood === "holding"
                  ? "holding"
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

  const baseMotionClass = !animated
    ? ""
    : mode === "cover" || inferredMood === "action"
      ? "comic-hero-action"
      : inferredMood === "bad"
        ? "comic-bad-shake"
        : inferredMood === "surprise"
          ? "comic-surprise-pop"
          : inferredMood === "emotional"
            ? "comic-emotional-pulse"
            : inferredMood === "celebrating"
              ? "comic-celebrate-jump"
              : inferredMood === "holding"
                ? "comic-hero-float"
                : inferredMood === "hidden-truth"
                  ? "comic-good-glow"
                  : inferredMood === "child"
                    ? "comic-good-glow"
                    : inferredMood === "good" || inferredMood === "married"
                      ? "comic-good-glow"
                      : leadIsMentor && !hasCompanion
                        ? "comic-guru-talk-bob"
                        : "comic-hero-float";

  const auraTint = lead.superhero?.capeColor || heroEntry.auraColor;

  const motionClass = resolveDynamicMotionClass(motionVariant, baseMotionClass, animated);
  const shotFrameClass = resolveShotFrameClass(shotVariant);
  const stageEntranceClass = animated ? "comic-slide-in-stage" : "";

  if (
    mode === "panel" &&
    sceneMode !== "married-couple" &&
    sceneMode !== "parent-child" &&
    (visualRenderMode === "rasa-action" || visualRenderMode === "divine-guardian") &&
    navarasa &&
    actionPose
  ) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-950 ${stageEntranceClass} ${className}`}>
        <ComicRasaActionStage
          uid={`rasa_${chapterNumber}_${heroEntry.id}_${actionPose}`}
          language={language}
          slot={heroSlot}
          scene={scene}
          navarasa={navarasa}
          navarasaLabel={navarasaLabel}
          actionPose={actionPose}
          divineCompanion={divineCompanion}
          visualRenderMode={visualRenderMode}
          animated={animated}
          className="h-full w-full"
        />
        {hiddenTruthLabel && (
          <div className="pointer-events-none absolute inset-x-1.5 bottom-7 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
            {hiddenTruthLabel}
          </div>
        )}
      </div>
    );
  }

  if (artEngineMode === "comicgen" && mode === "panel") {
    const bgUrl = resolveBackdropUrlForScene(
      inferredMood === "bad" ? "karmic-storm" : scene,
      false
    );
    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${animated ? "comic-bg-drift" : ""}`}
          loading="eager"
          decoding="sync"
          draggable={false}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${auraTint}36 0%, rgba(15,23,42,0.42) 100%)`,
          }}
        />
        <div className={`relative z-10 flex h-full w-full items-end justify-center px-1 pt-1 ${motionClass}`}>
          {companion ? (
            <div className="flex h-full w-full items-end justify-center gap-0">
              <div className="h-[95%] w-[56%] -mr-3">
                <ComicCharacter slot={lead} animated={animated} />
              </div>
              <div className="h-[92%] w-[56%] -ml-3">
                <ComicCharacter slot={companion} animated={animated} />
              </div>
            </div>
          ) : (
            <div className="h-[96%] w-[90%]">
              <ComicCharacter slot={lead} animated={animated} />
            </div>
          )}
        </div>
        {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
        <MangaMotionVfxOverlay kind={vfxKind} auraColor={auraTint} animated={animated} />
        {hiddenTruthLabel && (
          <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
            {hiddenTruthLabel}
          </div>
        )}
      </div>
    );
  }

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
            className={`h-full w-full object-cover object-[50%_14%] ${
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

      // Newly sliced 2x2 expression-sheet avatars use crisp live Split-Frame dual staging
      // (Guruji over temple scene on left, age-authentic Hero expression on right)
      // rather than legacy prebaked teenage dual_*.webp images.
      if (heroEntry.useSplitDualFrame) {
        const splitSceneUrl = isVictoryBeat
          ? comicArtUrl("scenes/auspicious_sun.webp")
          : isGratitudeBeat
            ? comicArtUrl("scenes/dawn_temple.webp")
            : comicArtUrl("scenes/golden_gurukula.webp");
        const panditPoseSplit = isVictoryBeat || isSurpriseBeat
          ? "teaching"
          : isGratitudeBeat
            ? "abhaya"
            : "gesturing";
        const heroPoseSplit = mapEmotionPoseToHeroPoseFile(
          isSurpriseBeat
            ? "surprised"
            : isVictoryBeat
              ? "excited"
              : inferredMood === "good" || isGratitudeBeat
                ? "happy"
                : heroSlot.emotion,
          heroSlot.pose,
          true
        );

        return (
          <div className={`relative flex h-full w-full overflow-hidden bg-amber-950 ${className}`}>
            {/* Left Split Frame: Guruji Teaching/Blessing against Vedic Sanctuary */}
            <div className="relative h-full w-[45%] overflow-hidden bg-slate-900">
              <img
                src={splitSceneUrl}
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
                    "linear-gradient(180deg, rgba(15,23,42,0.12) 0%, transparent 60%, rgba(15,23,42,0.4) 100%)",
                }}
              />
              <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center">
                <img
                  src={comicArtUrl(`pandit/${panditPoseSplit}.webp`)}
                  alt="Guruji"
                  className={`h-[94%] w-full object-contain object-bottom scale-[1.06] origin-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    animated ? "comic-guru-breathe" : ""
                  }`}
                  {...imgProps}
                />
              </div>
            </div>

            {/* Right Split Frame: Age-Authentic Hero Expression Portrait */}
            <div className="relative h-full w-[55%] overflow-hidden border-l-[2px] border-amber-300/85">
              <div className={`h-full w-full ${animated ? motionClass || "comic-stage-kenburns" : ""}`}>
                <img
                  src={comicArtUrl(`avatars/${heroEntry.id}/${heroPoseSplit}.webp`)}
                  alt={`${heroEntry.personaLabel} & Guruji`}
                  className={`h-full w-full object-cover ${shotFrameClass} ${
                    isSurpriseBeat && animated ? "scale-[1.06]" : ""
                  }`}
                  {...imgProps}
                />
              </div>
            </div>

            {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
            <MangaMotionVfxOverlay
              kind={
                isSurpriseBeat
                  ? "surprise"
                  : isVictoryBeat && inferredMood !== "celebrating"
                    ? "lightning"
                    : vfxKind
              }
              auraColor={auraTint}
              animated={animated}
            />
            {hiddenTruthLabel && (
              <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
                {hiddenTruthLabel}
              </div>
            )}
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
            alt={`${heroEntry.personaLabel} & Guruji`}
            className={`h-full w-full object-cover object-top ${
              isSurpriseBeat
                ? animated
                  ? "comic-surprise-pop scale-[1.06]"
                  : "scale-[1.06]"
                : inferredMood === "emotional" && animated
                  ? "comic-emotional-pulse"
                  : inferredMood === "celebrating" && animated
                    ? "comic-celebrate-jump"
                    : animated
                      ? "comic-stage-kenburns"
                      : ""
            }`}
            {...imgProps}
          />
          {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
          <MangaMotionVfxOverlay
            kind={
              isSurpriseBeat
                ? "surprise"
                : isVictoryBeat && inferredMood !== "celebrating"
                  ? "lightning"
                  : vfxKind
            }
            auraColor={auraTint}
            animated={animated}
          />
          {hiddenTruthLabel && (
            <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
              {hiddenTruthLabel}
            </div>
          )}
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
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center px-0.5">
          <div className="flex h-full w-[58%] items-end justify-center">
            <img
              src={comicArtUrl(`pandit/${panditPoseFile}.webp`)}
              alt="Guruji"
              className={`h-[92%] w-full object-contain object-bottom scale-[1.06] origin-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                animated ? "comic-guru-breathe" : ""
              }`}
              {...imgProps}
            />
          </div>
          <div className={`flex h-full w-[58%] -ml-[16%] items-end justify-center ${motionClass}`}>
            <img
              src={comicArtUrl(`avatars/${heroEntry.id}/${heroPoseFile}.webp`)}
              alt={heroEntry.personaLabel}
              className={`h-[92%] w-full object-contain object-bottom scale-[1.08] origin-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)] ${shotFrameClass}`}
              {...imgProps}
            />
          </div>
        </div>
        {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
        <MangaMotionVfxOverlay
          kind={isBadBeat ? "storm" : isSurpriseBeat ? "surprise" : isVictoryBeat ? "lightning" : vfxKind}
          auraColor={auraTint}
          animated={animated}
        />
        {hiddenTruthLabel && (
          <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
            {hiddenTruthLabel}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // 5. SOLO MENTOR GURUJI PANEL
  // ============================================================================
  if (leadIsMentor) {
    const isBadPandit = inferredMood === "bad" || scene === "karmic-storm";
    const isSurprisePandit = inferredMood === "surprise";
    const hasSpecialMoodOverlay =
      vfxKind === "hidden-truth" ||
      vfxKind === "celebrating" ||
      vfxKind === "emotional" ||
      vfxKind === "holding";
    const useCosmicZodiacScene =
      !isBadPandit &&
      !isSurprisePandit &&
      !hasSpecialMoodOverlay &&
      !heldProp &&
      chapterNumber === 1;

    if (useCosmicZodiacScene) {
      return (
        <div className={`relative h-full w-full overflow-hidden bg-[#0F172A] ${stageEntranceClass} ${className}`}>
          <div className={`h-full w-full ${animated ? motionClass || "comic-stage-kenburns" : ""}`}>
            <img
              src={comicArtUrl("pandit/zodiac_scene.webp")}
              alt="Guruji"
              className={`h-full w-full object-cover object-top ${shotFrameClass}`}
              {...imgProps}
            />
          </div>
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
        <div className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-1 ${motionClass}`}>
          <img
            src={comicArtUrl(`pandit/${panditPose}.webp`)}
            alt="Guruji"
            className={`h-[94%] w-[94%] object-contain object-bottom scale-[1.06] origin-bottom drop-shadow-[0_5px_12px_rgba(0,0,0,0.52)] ${shotFrameClass} ${
              isSurprisePandit && animated
                ? "comic-surprise-pop"
                : hasSpecialMoodOverlay
                  ? ""
                  : animated
                    ? "comic-guru-talk-bob"
                    : ""
            }`}
            {...imgProps}
          />
        </div>
        {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
        <MangaMotionVfxOverlay
          kind={
            isBadPandit
              ? "storm"
              : isSurprisePandit
                ? "surprise"
                : hasSpecialMoodOverlay
                  ? vfxKind
                  : "zodiac"
          }
          auraColor={auraTint}
          animated={animated}
        />
        {hiddenTruthLabel && (
          <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
            {hiddenTruthLabel}
          </div>
        )}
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
        : inferredMood === "celebrating"
          ? "excited"
          : inferredMood === "emotional"
            ? "blush"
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
      <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${stageEntranceClass} ${className}`}>
        <div className={`h-full w-full ${motionClass || (animated ? "comic-stage-kenburns" : "")}`}>
          <img
            src={comicArtUrl(`avatars/${heroEntry.id}/${poseFile}.webp`)}
            alt={heroEntry.personaLabel}
            className={`h-full w-full object-cover ${shotFrameClass} ${
              inferredMood === "surprise" && animated ? "scale-[1.07]" : ""
            }`}
            {...imgProps}
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              inferredMood === "bad" || scene === "karmic-storm"
                ? "linear-gradient(180deg, rgba(15,23,42,0.44) 0%, rgba(15,23,42,0.08) 50%, rgba(15,23,42,0.42) 100%)"
                : scene === "nakshatra-night"
                  ? "radial-gradient(circle at 50% 35%, rgba(99,102,241,0.16) 0%, rgba(15,23,42,0.34) 100%)"
                  : `radial-gradient(circle at 50% 40%, ${auraTint}20 0%, rgba(120,53,15,0.14) 100%)`,
          }}
        />
        {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
        <MangaMotionVfxOverlay kind={vfxKind} auraColor={auraTint} animated={animated} />
        {hiddenTruthLabel && (
          <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
            {hiddenTruthLabel}
          </div>
        )}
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
      <div className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-1 ${motionClass}`}>
        <img
          src={comicArtUrl(`avatars/${heroEntry.id}/${poseFile}.webp`)}
          alt={heroEntry.personaLabel}
          className={`h-[94%] w-[94%] object-contain object-bottom scale-[1.06] origin-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.52)] ${shotFrameClass} ${
            inferredMood === "surprise" ? "scale-[1.1] origin-center" : ""
          }`}
          {...imgProps}
        />
      </div>
      {heldProp && <HeldPropStageLayer prop={heldProp} animated={animated} />}
      <MangaMotionVfxOverlay kind={vfxKind} auraColor={auraTint} animated={animated} />
      {hiddenTruthLabel && (
        <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-30 rounded border border-amber-300/80 bg-indigo-950/90 px-2 py-0.5 text-center text-[9.5px] font-black text-amber-200 shadow">
          {hiddenTruthLabel}
        </div>
      )}
    </div>
  );
};

export default ComicMangaStage;
