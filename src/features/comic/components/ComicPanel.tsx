import React from "react";
import { getIndicFontFamily7L, toNativeDigits7L } from "../../../services/sampoornaMaster25Locale7L";
import type {
  ComicLanguage,
  ComicPanelSpec,
  ComicSpeechBubble,
} from "../types";
import { ComicMangaStage } from "./ComicMangaStage";

const SpeechBalloon: React.FC<{
  bubble: ComicSpeechBubble;
  fontFamily: string;
  compact?: boolean;
  align?: "left" | "right";
  animClass?: string;
}> = ({ bubble, fontFamily, compact = false, align = "left", animClass = "" }) => {
  const isThought = bubble.type === "thought";
  const isShout = bubble.type === "shout";
  const isPandit = Boolean(
    bubble.speaker &&
      /(ಪಂಡಿತ್|पंडित|పండిట్|பண்டிட்|പണ്ഡിറ്റ്|Pandit|ಗುರೂಜಿ|गुरुजी|గురూజీ|குருஜி|ഗുരുജി|Guruji)/i.test(bubble.speaker)
  );
  const tailSide = bubble.tailSide ?? (align === "right" ? "right" : "left");

  const tailAlignClass =
    tailSide === "right"
      ? "right-5"
      : tailSide === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-5";

  const cardBg = isThought
    ? "bg-sky-50/95 border-dashed border-[#141414] rounded-2xl"
    : isShout
      ? "bg-[#FFF7CC]/95 border-[#141414] rounded-xl"
      : isPandit
        ? "bg-[#FFFDF7]/95 border-[#141414] rounded-2xl"
        : "bg-white/95 border-[#141414] rounded-2xl";

  const speakerBadgeClass = isPandit
    ? "bg-amber-200 text-stone-950 border border-stone-900"
    : "bg-stone-900 text-amber-100 border border-stone-900";

  return (
    <div
      className={`relative border-2 px-3 py-2 text-stone-950 shadow-[2px_2px_0px_0px_#141414] ${cardBg} ${
        compact ? "max-w-[78%] text-[11px] leading-[1.52]" : "max-w-[82%] text-[11.5px] sm:text-xs leading-[1.58]"
      } ${align === "right" ? "ml-auto" : "mr-auto"} ${animClass}`}
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {bubble.speaker && (
        <div className="mb-1 flex items-center gap-1">
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-black tracking-normal ${speakerBadgeClass}`}
          >
            <span>{isPandit ? "✦ " : ""}{bubble.speaker}</span>
          </span>
        </div>
      )}
      <p
        className="whitespace-pre-line break-words font-bold text-stone-900"
        style={{ letterSpacing: "normal" }}
      >
        {bubble.text}
      </p>

      {isThought ? (
        <div className={`absolute -bottom-2.5 flex gap-1 ${tailAlignClass}`} aria-hidden="true">
          <span className="h-2 w-2 rounded-full border border-[#141414] bg-sky-50" />
          <span className="mt-1 h-1.5 w-1.5 rounded-full border border-[#141414] bg-sky-50" />
        </div>
      ) : (
        <svg
          width="14"
          height="10"
          viewBox="0 0 14 10"
          aria-hidden="true"
          className={`absolute -bottom-[9px] ${tailAlignClass}`}
        >
          <polygon
            points="1,0 13,0 6,9"
            fill={isShout ? "#FFF7CC" : isPandit ? "#FFFDF7" : "#FFFFFF"}
          />
          <polyline
            points="1,0 6,9 13,0"
            fill="none"
            stroke="#141414"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};

export interface ComicPanelProps {
  panel: ComicPanelSpec;
  language: ComicLanguage;
  className?: string;
  panelNumber?: number;
  chapterNumber?: number;
  avatara30Id?: string;
  staggerIdx?: number;
  isSpotlighted?: boolean;
  animated?: boolean;
}

/**
 * Full-bleed Marvel / Manga / Graphic-Novel Comic Panel:
 *  - Razor-sharp 3px obsidian border (#141414)
 *  - Full-bleed Studio Graphic Novel illustration across 100% of panel canvas
 *  - Overlaid vector speech bubbles & warm golden-parchment narration caption (#FFF3CD)
 *    anchored strictly in top/bottom safe zones so character eyes/faces stay unobstructed
 *  - Zero legacy two-column report layout & zero flat-vector SVG character fallbacks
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
}) => {
  const fontFamily = getIndicFontFamily7L(language);
  const captionPos = panel.captionPosition ?? "top";
  const staggerClass = animated
    ? staggerIdx % 3 === 1
      ? "comic-panel-stagger-1"
      : staggerIdx % 3 === 2
        ? "comic-panel-stagger-2"
        : "comic-panel-stagger-0"
    : "";

  return (
    <article
      className={`relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[2px] border-[3px] border-[#141414] bg-slate-950 shadow-[3px_3px_0px_0px_#141414] ${staggerClass} ${
        animated ? "transition-transform duration-300 hover:-translate-y-0.5" : ""
      } ${isSpotlighted ? "z-20 ring-4 ring-amber-400 scale-[1.01]" : ""} ${className}`}
      style={{ fontFamily, letterSpacing: "normal" }}
    >
      {/* Full-Bleed Painted Artwork Canvas */}
      <div
        className="absolute inset-0 z-0 h-full w-full"
        data-navarasa={panel.navarasa || ""}
        data-action={panel.actionPose || ""}
        data-companion={panel.divineCompanion || "none"}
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
        {/* Subtle top & bottom scrims keeping lettering legible while leaving character faces unobstructed */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[24%]"
          style={{
            background: "linear-gradient(180deg, rgba(15,23,42,0.48) 0%, rgba(15,23,42,0.12) 70%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
          style={{
            background: "linear-gradient(0deg, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.16) 70%, transparent 100%)",
          }}
        />
      </div>

      {/* Top Safe Zone: Slim Corner Panel Number + SFX + Optional Top Caption */}
      <div className="relative z-20 flex flex-col gap-1.5 p-2.5 pb-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {typeof panelNumber === "number" && (
              <span className="inline-flex h-5 min-w-[24px] items-center justify-center rounded-[2px] border-2 border-[#141414] bg-[#FFF3CD] px-1.5 text-[10.5px] font-black text-stone-950 shadow-[1px_1px_0_#141414]">
                {toNativeDigits7L(panelNumber, language)}
              </span>
            )}
            {panel.domainTag && (
              <span className="rounded-[2px] border border-[#141414] bg-[#FDF8EE]/95 px-2 py-0.5 text-[9.5px] font-extrabold text-stone-900">
                {panel.domainTag}
              </span>
            )}
          </div>
          {panel.sfxBadge && (
            <span
              className={`ml-auto inline-block -rotate-1 rounded-[2px] border-2 border-[#141414] bg-amber-300 px-2 py-0.5 text-[10px] font-black text-stone-950 shadow-[2px_2px_0_#141414] ${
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
            className="max-w-[92%] border-2 border-[#141414] bg-[#FFF3CD]/95 px-2.5 py-1.5 text-[11px] font-bold leading-[1.48] text-stone-950 shadow-[2px_2px_0_#141414]"
            style={{ fontFamily, letterSpacing: "normal" }}
          >
            {panel.caption}
          </div>
        )}
      </div>

      {/* Bottom Safe Zone: Speech Bubbles & Optional Bottom Caption (keeps upper-center faces clear) */}
      {(panel.bubble || panel.secondaryBubble || (panel.caption && captionPos === "bottom")) && (
        <div className="relative z-20 mt-auto flex flex-col gap-2 p-2.5 pt-8">
          {(panel.bubble || panel.secondaryBubble) && (
            <div className="flex flex-col gap-2">
              {panel.bubble && (
                <SpeechBalloon
                  bubble={panel.bubble}
                  fontFamily={fontFamily}
                  compact={Boolean(panel.secondaryBubble)}
                  align="left"
                  animClass={animated ? "comic-bubble-pop-1" : ""}
                />
              )}
              {panel.secondaryBubble && (
                <SpeechBalloon
                  bubble={panel.secondaryBubble}
                  fontFamily={fontFamily}
                  compact
                  align="right"
                  animClass={animated ? "comic-bubble-pop-2" : ""}
                />
              )}
            </div>
          )}

          {panel.caption && captionPos === "bottom" && (
            <div
              className="max-w-[92%] border-2 border-[#141414] bg-[#FFF3CD]/95 px-2.5 py-1.5 text-[11px] font-bold leading-[1.48] text-stone-950 shadow-[2px_2px_0_#141414]"
              style={{ fontFamily, letterSpacing: "normal" }}
            >
              {panel.caption}
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default ComicPanel;
