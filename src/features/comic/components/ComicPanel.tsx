import React from "react";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import type {
  ComicCharacterSlot,
  ComicLanguage,
  ComicPanelSpec,
  ComicSceneTheme,
  ComicSpeechBubble,
} from "../types";
import { ComicCharacter } from "./ComicCharacter";
import { ComicMangaStage } from "./ComicMangaStage";

interface SceneVisualStyle {
  backdropGradient: string;
  celestialAccent: string;
  groundColor: string;
  starsOpacity: number;
  sunOrMoon: "sun" | "moon" | "storm";
}

/**
 * Refined Heritage Graphic-Novel paper palettes matching BaggonaMangaDestinyKNVidyashri.pdf
 * so obsidian ink typography and crisp gold-bordered panels pop with clarity.
 */
const SCENE_STYLES: Record<ComicSceneTheme, SceneVisualStyle> = {
  "dawn-temple": {
    backdropGradient: "linear-gradient(180deg, #FEF9C3 0%, #FFEDD5 60%, #FFFDF7 100%)",
    celestialAccent: "#D97706",
    groundColor: "#B45309",
    starsOpacity: 0.08,
    sunOrMoon: "sun",
  },
  "nakshatra-night": {
    backdropGradient: "linear-gradient(180deg, #E0E7FF 0%, #EEF2FF 55%, #F8FAFC 100%)",
    celestialAccent: "#4338CA",
    groundColor: "#312E81",
    starsOpacity: 0.45,
    sunOrMoon: "moon",
  },
  "golden-gurukula": {
    backdropGradient: "linear-gradient(180deg, #FEF3C7 0%, #FFFBEB 60%, #FFFDF7 100%)",
    celestialAccent: "#B45309",
    groundColor: "#92400E",
    starsOpacity: 0.05,
    sunOrMoon: "sun",
  },
  "karmic-storm": {
    backdropGradient: "linear-gradient(180deg, #E2E8F0 0%, #F1F5F9 60%, #F8FAFC 100%)",
    celestialAccent: "#475569",
    groundColor: "#1E293B",
    starsOpacity: 0.18,
    sunOrMoon: "storm",
  },
  "auspicious-sun": {
    backdropGradient: "linear-gradient(180deg, #FEF08A 0%, #FEF3C7 55%, #FFFDF7 100%)",
    celestialAccent: "#EA580C",
    groundColor: "#C2410C",
    starsOpacity: 0.06,
    sunOrMoon: "sun",
  },
};

const SpeechBalloon: React.FC<{
  bubble: ComicSpeechBubble;
  fontFamily: string;
  compact?: boolean;
  wide?: boolean;
  animClass?: string;
  speakerSlot?: ComicCharacterSlot;
}> = ({ bubble, fontFamily, compact = false, wide = false, animClass = "", speakerSlot }) => {
  const isThought = bubble.type === "thought";
  const isShout = bubble.type === "shout";
  const isPandit = Boolean(
    bubble.speaker &&
      /(ಪಂಡಿತ್|पंडित|పండిట్|பண்டிட்|പണ്ഡിറ്റ്|Pandit|ಗುರೂಜಿ|गुरुजी|గురూజీ|குருஜி|ഗുരുജി|Guruji)/i.test(bubble.speaker)
  );
  const tailSide = bubble.tailSide ?? "left";

  const tailAlignClass =
    tailSide === "right"
      ? "right-6"
      : tailSide === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-6";

  const cardBg = isThought
    ? "bg-sky-50 border-dashed border-slate-700 rounded-2xl"
    : isShout
      ? "bg-[#FFFBEB] border-[#92400E] rounded-xl"
      : isPandit
        ? "bg-[#FFFDF7] border-[#B45309] rounded-xl"
        : "bg-white border-slate-800 rounded-xl";

  const speakerBadgeClass = isPandit
    ? "bg-amber-100 text-[#78350F] border border-amber-400"
    : "bg-slate-100 text-[#0F172A] border border-slate-300";

  return (
    <div
      className={`relative border-2 px-3.5 py-2.5 text-slate-950 shadow-[2px_2px_0px_0px_#0f172a] ${cardBg} ${
        compact
          ? "text-xs leading-[1.6]"
          : wide
            ? "text-[12.5px] sm:text-[13.2px] leading-[1.72]"
            : "text-xs sm:text-[13px] leading-[1.65]"
      } ${animClass}`}
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {bubble.speaker && (
        <div className="mb-1 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10.5px] font-black tracking-normal ${speakerBadgeClass}`}
          >
            {speakerSlot && (
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-6 shrink-0 items-end justify-center overflow-hidden rounded-full border border-amber-500/70 bg-amber-50 shadow-inner"
              >
                <ComicCharacter slot={speakerSlot} animated={false} className="h-full w-full" />
              </span>
            )}
            <span>
              {isPandit ? "✦ " : ""}
              {bubble.speaker}
            </span>
          </span>
        </div>
      )}
      <p
        className="whitespace-pre-line break-words font-semibold text-slate-900"
        style={{ letterSpacing: "normal" }}
      >
        {bubble.text}
      </p>

      {isThought ? (
        <div className={`absolute -bottom-2.5 flex gap-1 ${tailAlignClass}`} aria-hidden="true">
          <span className="h-2 w-2 rounded-full border border-slate-700 bg-sky-50" />
          <span className="mt-1 h-1.5 w-1.5 rounded-full border border-slate-700 bg-sky-50" />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={`absolute -bottom-2 h-3 w-3 rotate-45 border-b-2 border-r-2 ${
            isPandit ? "border-[#B45309]" : "border-slate-800"
          } ${isShout ? "bg-[#FFFBEB]" : isPandit ? "bg-[#FFFDF7]" : "bg-white"} ${tailAlignClass}`}
        />
      )}
    </div>
  );
};

const MiniMandalaSealSvg: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <circle cx="12" cy="12" r="9" fill="none" stroke="#B45309" strokeWidth="1.8" />
    <polygon points="12,4 14.4,9.6 20,12 14.4,14.4 12,20 9.6,14.4 4,12 9.6,9.6" fill="#D97706" />
  </svg>
);

export interface ComicPanelProps {
  panel: ComicPanelSpec;
  language: ComicLanguage;
  className?: string;
  panelNumber?: number;
  chapterNumber?: number;
  avatara30Id?: string;
  staggerIdx?: number;
  /** Highlight this panel during interactive Director Story Spotlight playback. */
  isSpotlighted?: boolean;
  /** Enable interactive comic hover, VFX & motion-comic animations (disable inside static PDF capture). */
  animated?: boolean;
  /** Render engine mode: "hybrid" (Studio Manga + ComicGen reactions) or "comicgen" (Full ComicGen SVG Cast). */
  artEngineMode?: "hybrid" | "comicgen";
}

function resolveSpeakerSlotForBubble(
  bubble: ComicSpeechBubble,
  lead: ComicCharacterSlot,
  companion?: ComicCharacterSlot
): ComicCharacterSlot {
  const isPandit = Boolean(
    bubble.speaker &&
      /(ಪಂಡಿತ್|पंडित|పండిట్|பண்டிட்|പണ്ഡിറ്റ്|Pandit|ಗುರೂಜಿ|गुरुजी|గురూజీ|குருஜி|ഗുരുജി|Guruji)/i.test(bubble.speaker)
  );
  const leadIsMentor = Boolean(lead.superhero?.isMentor || lead.cast === "pandit");
  if (isPandit) {
    if (leadIsMentor) return lead;
    if (companion && (companion.superhero?.isMentor || companion.cast === "pandit")) return companion;
    return { cast: "pandit", emotion: "smile", pose: "explaining" };
  }
  if (!leadIsMentor) return lead;
  if (companion && !(companion.superhero?.isMentor || companion.cast === "pandit")) return companion;
  return lead;
}

/**
 * Heritage Graphic-Novel Comic Panel matching `BaggonaMangaDestinyKNVidyashri.pdf`:
 * - Full-bleed framed Studio Manga Artwork stage on the left (`ComicMangaStage`)
 * - Crisp top Numeral + SFX strip & bottom Domain plaque (zero overlap/clipping on faces)
 * - Unclipped breathable dialogue column & staggered motion-comic choreography when animated
 */
export const ComicPanel: React.FC<ComicPanelProps> = ({
  panel,
  language,
  className = "",
  panelNumber,
  chapterNumber,
  avatara30Id,
  staggerIdx = 0,
  isSpotlighted = false,
  animated = true,
  artEngineMode = "hybrid",
}) => {
  const scene = SCENE_STYLES[panel.scene] ?? SCENE_STYLES["dawn-temple"];
  const fontFamily = getIndicFontFamily7L(language);
  const captionPos = panel.captionPosition ?? "top";
  const isWide = panel.layoutVariant === "wide";
  const staggerClass = animated
    ? staggerIdx % 3 === 1
      ? "comic-panel-stagger-1"
      : staggerIdx % 3 === 2
        ? "comic-panel-stagger-2"
        : "comic-panel-stagger-0"
    : "";

  if (isWide) {
    return (
      <article
        className={`relative flex ${
          animated ? "flex-col sm:flex-row" : "flex-row"
        } items-stretch justify-between overflow-hidden rounded-md border-[2.5px] border-slate-900 bg-[#FFFDF7] shadow-[3px_3px_0px_0px_#0f172a] ${staggerClass} ${
          animated
            ? "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#92400e]"
            : ""
        } ${
          isSpotlighted
            ? "ring-4 ring-amber-400 scale-[1.012] z-20 comic-spotlight-glow shadow-[0_0_32px_rgba(251,191,36,0.45)]"
            : ""
        } ${className}`}
        style={{ background: scene.backdropGradient, fontFamily, letterSpacing: "normal" }}
      >
        {/* Background Celestial Horizon + Manga Halftone Screentone & Focus Speedlines */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px]" aria-hidden="true">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 800 320"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <g fill={scene.celestialAccent} opacity={scene.starsOpacity} className={animated ? "comic-star-twinkle" : ""}>
              <circle cx="52" cy="40" r="2.2" />
              <circle cx="140" cy="30" r="1.8" />
              <circle cx="290" cy="48" r="2.4" />
              <circle cx="560" cy="34" r="2" />
              <circle cx="690" cy="46" r="2.2" />
            </g>
            <g opacity="0.11" stroke={scene.celestialAccent} strokeWidth="1.2">
              <line x1="95" y1="175" x2="8" y2="30" />
              <line x1="95" y1="175" x2="10" y2="115" />
              <line x1="95" y1="175" x2="12" y2="255" />
              <line x1="95" y1="175" x2="185" y2="16" />
              <line x1="95" y1="175" x2="188" y2="306" />
            </g>
            <g fill={scene.groundColor} opacity="0.14">
              <circle cx="766" cy="284" r="2.2" />
              <circle cx="778" cy="284" r="2.2" />
              <circle cx="790" cy="284" r="2.2" />
              <circle cx="772" cy="296" r="2.6" />
              <circle cx="784" cy="296" r="2.6" />
              <circle cx="778" cy="308" r="3" />
            </g>
            {scene.sunOrMoon === "sun" && (
              <g opacity="0.32" className={animated ? "comic-sun-spin" : ""}>
                <circle cx="724" cy="52" r="28" fill="#F59E0B" />
                <circle cx="724" cy="52" r="38" fill="none" stroke={scene.celestialAccent} strokeWidth="1.6" strokeDasharray="4 4" />
              </g>
            )}
            {scene.sunOrMoon === "moon" && (
              <g opacity="0.42" className={animated ? "comic-aura-pulse" : ""}>
                <circle cx="724" cy="52" r="22" fill="#818CF8" />
                <circle cx="733" cy="47" r="17" fill="#EEF2FF" />
              </g>
            )}
            {scene.sunOrMoon === "storm" && (
              <g opacity="0.34" fill="#94A3B8" className={animated ? "comic-storm-drift" : ""}>
                <ellipse cx="695" cy="52" rx="34" ry="14" />
                <ellipse cx="732" cy="56" rx="26" ry="12" />
              </g>
            )}
            <path
              d="M0 282 Q240 264 520 280 T800 274 L800 320 L0 320 Z"
              fill={scene.groundColor}
              opacity="0.12"
            />
          </svg>
        </div>

        {/* Left Zone: Full-Bleed Studio Manga Artwork Frame with Clean Header & Footer Plaques */}
        <div
          className={`relative z-10 flex shrink-0 flex-col justify-between gap-1.5 border-slate-900 bg-[#FFF9EB] p-2 ${
            animated
              ? "w-full border-b-2 sm:w-[222px] sm:border-b-0 sm:border-r-[3px]"
              : "w-[216px] border-r-[3px]"
          }`}
        >
          <div className="flex w-full shrink-0 items-center justify-between gap-1.5">
            {typeof panelNumber === "number" && (
              <span className="inline-flex h-5 min-w-[24px] items-center justify-center rounded border border-slate-900 bg-amber-200 px-1.5 text-[11px] font-black text-slate-950">
                {toNativeDigits7L(panelNumber, language)}
              </span>
            )}
            {panel.sfxBadge && (
              <span
                className={`ml-auto truncate rounded border border-amber-700 bg-amber-100 px-1.5 py-0.5 text-[10px] font-black text-amber-950 ${
                  animated ? "comic-badge-pop" : ""
                }`}
                style={{ fontFamily, letterSpacing: "normal" }}
              >
                {panel.sfxBadge}
              </span>
            )}
          </div>

          <div
            className={`relative my-auto w-full shrink-0 overflow-hidden rounded-[4px] border-[1.8px] border-slate-900 bg-slate-950 shadow-inner ${
              animated ? "h-[236px] sm:h-[250px]" : "h-[246px]"
            }`}
          >
            <ComicMangaStage
              mode="panel"
              language={language}
              lead={panel.leadCharacter}
              companion={panel.companionCharacter}
              scene={panel.scene}
              avatara30Id={avatara30Id}
              chapterNumber={chapterNumber}
              visualMood={panel.visualMood}
              heldProp={panel.heldProp}
              hiddenTruthLabel={panel.hiddenTruthLabel}
              artEngineMode={artEngineMode}
              sceneMode={panel.sceneMode}
              partnerAvataraId={panel.partnerAvataraId}
              childAvataraId={panel.childAvataraId}
              shotVariant={panel.shotVariant}
              motionVariant={panel.motionVariant}
              navarasa={panel.navarasa}
              navarasaLabel={panel.navarasaLabel}
              actionPose={panel.actionPose}
              divineCompanion={panel.divineCompanion}
              visualRenderMode={panel.visualRenderMode}
              animated={animated}
              isSpotlighted={isSpotlighted}
              className="h-full w-full"
            />
          </div>

          {panel.domainTag && (
            <div
              className="flex w-full shrink-0 items-center justify-center gap-1 rounded border border-amber-700/60 bg-amber-100/90 px-2 py-0.5 text-center text-[10px] font-extrabold text-amber-950"
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              <MiniMandalaSealSvg />
              <span className="truncate">{panel.domainTag}</span>
            </div>
          )}
        </div>

        {/* Right Zone: Breathable Full-Width Multi-Paragraph Narration & Speech */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center gap-2 px-3.5 py-3">
          {panel.caption && captionPos === "top" && (
            <div
              className={`rounded border border-amber-700/70 border-l-4 border-l-amber-800 bg-[#FEF3C7] px-3 py-1.5 text-[11.5px] sm:text-[12px] font-bold leading-[1.6] text-slate-950 ${
                animated ? "comic-bubble-pop-1" : ""
              }`}
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              {panel.caption}
            </div>
          )}

          {(panel.bubble || panel.secondaryBubble) && (
            <div className="flex flex-col gap-3 pb-3">
              {panel.bubble && (
                <SpeechBalloon
                  bubble={panel.bubble}
                  fontFamily={fontFamily}
                  wide={true}
                  animClass={animated ? "comic-bubble-pop-1" : ""}
                  speakerSlot={resolveSpeakerSlotForBubble(
                    panel.bubble,
                    panel.leadCharacter,
                    panel.companionCharacter
                  )}
                />
              )}
              {panel.secondaryBubble && (
                <SpeechBalloon
                  bubble={panel.secondaryBubble}
                  fontFamily={fontFamily}
                  compact={panel.secondaryBubble.text.length < 180}
                  wide={true}
                  animClass={animated ? "comic-bubble-pop-2" : ""}
                  speakerSlot={resolveSpeakerSlotForBubble(
                    panel.secondaryBubble,
                    panel.leadCharacter,
                    panel.companionCharacter
                  )}
                />
              )}
            </div>
          )}

          {panel.caption && captionPos === "bottom" && (
            <div
              className="mt-auto rounded border border-amber-700/70 border-l-4 border-l-amber-800 bg-[#FEF3C7] px-3 py-1.5 text-[11.5px] font-bold leading-[1.6] text-slate-950"
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              {panel.caption}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className={`relative flex flex-col justify-between rounded-md border-[2.5px] border-slate-900 bg-[#FFFDF7] shadow-[3px_3px_0px_0px_#0f172a] ${staggerClass} ${
        animated ? "transition-all duration-300 hover:-translate-y-0.5" : ""
      } ${
        isSpotlighted ? "ring-4 ring-amber-400 scale-[1.01] z-20 comic-spotlight-glow" : ""
      } ${className}`}
      style={{ background: scene.backdropGradient, fontFamily, letterSpacing: "normal" }}
    >
      {/* Background Celestial Horizon Scenery */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px]" aria-hidden="true">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <g fill={scene.celestialAccent} opacity={scene.starsOpacity} className={animated ? "comic-star-twinkle" : ""}>
            <circle cx="42" cy="36" r="1.8" />
            <circle cx="110" cy="28" r="1.5" />
            <circle cx="176" cy="48" r="2" />
            <circle cx="248" cy="32" r="1.6" />
            <circle cx="318" cy="44" r="2.1" />
            <circle cx="364" cy="26" r="1.5" />
          </g>
          <g opacity="0.1" stroke={scene.celestialAccent} strokeWidth="1.1">
            <line x1="200" y1="196" x2="18" y2="24" />
            <line x1="200" y1="196" x2="12" y2="120" />
            <line x1="200" y1="196" x2="382" y2="24" />
            <line x1="200" y1="196" x2="388" y2="120" />
          </g>
          <g fill={scene.groundColor} opacity="0.13">
            <circle cx="364" cy="226" r="2" />
            <circle cx="376" cy="226" r="2" />
            <circle cx="388" cy="226" r="2" />
            <circle cx="370" cy="238" r="2.4" />
            <circle cx="382" cy="238" r="2.4" />
            <circle cx="376" cy="250" r="2.8" />
          </g>
          {scene.sunOrMoon === "sun" && (
            <g opacity="0.32" className={animated ? "comic-sun-spin" : ""}>
              <circle cx="332" cy="48" r="24" fill="#F59E0B" />
              <circle cx="332" cy="48" r="34" fill="none" stroke={scene.celestialAccent} strokeWidth="1.4" strokeDasharray="4 4" />
            </g>
          )}
          {scene.sunOrMoon === "moon" && (
            <g opacity="0.45" className={animated ? "comic-aura-pulse" : ""}>
              <circle cx="332" cy="48" r="20" fill="#818CF8" />
              <circle cx="340" cy="43" r="16" fill="#EEF2FF" />
            </g>
          )}
          {scene.sunOrMoon === "storm" && (
            <g opacity="0.35" fill="#94A3B8" className={animated ? "comic-storm-drift" : ""}>
              <ellipse cx="310" cy="48" rx="30" ry="13" />
              <ellipse cx="338" cy="52" rx="24" ry="11" />
            </g>
          )}
          <path
            d="M0 228 Q120 212 240 226 T400 220 L400 260 L0 260 Z"
            fill={scene.groundColor}
            opacity="0.14"
          />
        </svg>
      </div>

      {/* Top Zone */}
      <div className="relative z-10 flex flex-col gap-2 p-2.5 sm:p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {typeof panelNumber === "number" && (
              <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded border border-slate-900 bg-amber-200 px-1.5 text-[11px] font-black text-slate-950">
                {toNativeDigits7L(panelNumber, language)}
              </span>
            )}
            <MiniMandalaSealSvg />
          </div>
          {panel.sfxBadge && (
            <span
              className={`ml-auto inline-block rounded border border-amber-700 bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-950 ${
                animated ? "comic-badge-pop" : ""
              }`}
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              {panel.sfxBadge}
            </span>
          )}
        </div>

        {panel.caption && captionPos === "top" && (
          <div
            className="rounded border border-amber-700/70 border-l-4 border-l-amber-800 bg-[#FEF3C7] px-2.5 py-1.5 text-[11px] font-bold leading-[1.55] text-slate-950"
            style={{ fontFamily, letterSpacing: "normal" }}
          >
            {panel.caption}
          </div>
        )}

        {(panel.bubble || panel.secondaryBubble) && (
          <div className="mt-0.5 flex flex-col gap-2.5 pb-2.5">
            {panel.bubble && (
              <SpeechBalloon
                bubble={panel.bubble}
                fontFamily={fontFamily}
                compact={Boolean(panel.secondaryBubble)}
                animClass={animated ? "comic-bubble-pop-1" : ""}
                speakerSlot={resolveSpeakerSlotForBubble(
                  panel.bubble,
                  panel.leadCharacter,
                  panel.companionCharacter
                )}
              />
            )}
            {panel.secondaryBubble && (
              <SpeechBalloon
                bubble={panel.secondaryBubble}
                fontFamily={fontFamily}
                compact
                animClass={animated ? "comic-bubble-pop-2" : ""}
                speakerSlot={resolveSpeakerSlotForBubble(
                  panel.secondaryBubble,
                  panel.leadCharacter,
                  panel.companionCharacter
                )}
              />
            )}
          </div>
        )}
      </div>

      {/* Bottom Dedicated Studio Manga Stage */}
      <div className="relative z-10 mt-auto mx-2 mb-2 h-44 overflow-hidden rounded-lg border-[1.8px] border-slate-900 bg-slate-950 shadow-inner">
        <ComicMangaStage
          mode="panel"
          language={language}
          lead={panel.leadCharacter}
          companion={panel.companionCharacter}
          scene={panel.scene}
          avatara30Id={avatara30Id}
          chapterNumber={chapterNumber}
          visualMood={panel.visualMood}
          heldProp={panel.heldProp}
          hiddenTruthLabel={panel.hiddenTruthLabel}
          artEngineMode={artEngineMode}
          sceneMode={panel.sceneMode}
          partnerAvataraId={panel.partnerAvataraId}
          childAvataraId={panel.childAvataraId}
          shotVariant={panel.shotVariant}
          motionVariant={panel.motionVariant}
          navarasa={panel.navarasa}
          navarasaLabel={panel.navarasaLabel}
          actionPose={panel.actionPose}
          divineCompanion={panel.divineCompanion}
          visualRenderMode={panel.visualRenderMode}
          animated={animated}
          isSpotlighted={isSpotlighted}
          className="h-full w-full"
        />
      </div>

      {panel.caption && captionPos === "bottom" && (
        <div
          className="relative z-20 mx-2.5 mb-2.5 rounded border border-amber-700/70 border-l-4 border-l-amber-800 bg-[#FEF3C7] px-2.5 py-1.5 text-[11px] font-bold leading-[1.55] text-slate-950"
          style={{ fontFamily, letterSpacing: "normal" }}
        >
          {panel.caption}
        </div>
      )}
    </article>
  );
};

export default ComicPanel;
