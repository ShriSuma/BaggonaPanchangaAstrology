import React, { useId, useMemo } from "react";
import { renderComicCharacterLayers } from "../comicgenRenderer";
import { renderMentorGuruSvg, renderSuperheroSvgMarkup } from "../superheroArtwork";
import type { ComicCharacterSlot } from "../types";

export interface ComicCharacterProps {
  slot: ComicCharacterSlot;
  className?: string;
  label?: string;
  animated?: boolean;
}

/**
 * Renders either:
 *  - Handcrafted Bold-Ink Comic Superhero SVG (when `slot.superhero` or mentor cast is set), OR
 *  - Scoped `comicgen` SVG layers (`renderComicCharacterLayers`) for legacy fallback.
 *
 * Ensures multi-panel `<defs>` isolation and crisp `0 0 500 600` comic framing.
 */
export const ComicCharacter: React.FC<ComicCharacterProps> = ({
  slot,
  className = "",
  label,
  animated = false,
}) => {
  const reactId = useId();
  const safeUid = useMemo(() => reactId.replace(/[^a-zA-Z0-9_-]/g, ""), [reactId]);

  const rendered = useMemo(() => {
    const isAnim = Boolean(slot.superhero?.animated ?? animated);
    if (slot.superhero?.isMentor || slot.cast === "pandit") {
      return renderMentorGuruSvg({
        emotion: slot.emotion,
        pose: slot.pose,
        mirror: slot.mirror,
        animated: isAnim,
        instanceId: `guru_${safeUid}`,
      });
    }
    if (slot.superhero) {
      return renderSuperheroSvgMarkup({
        archetype: slot.superhero.archetype,
        variantIdx: slot.superhero.variantIdx,
        shirtColor: slot.shirtColor ?? "#1d4ed8",
        accentColor: slot.accentColor ?? "#facc15",
        capeColor: slot.superhero.capeColor ?? "#dc2626",
        skinColor: slot.skinColor ?? "#e6b89c",
        emblemSymbol: slot.superhero.emblemSymbol ?? "star",
        emotion: slot.emotion,
        pose: slot.pose,
        mirror: slot.mirror,
        animated: isAnim,
        instanceId: `hero_${safeUid}`,
      });
    }
    return renderComicCharacterLayers(slot, `cg_${safeUid}`);
  }, [slot, safeUid, animated]);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      viewBox={rendered.viewBox}
      role="img"
      aria-label={label ?? `${slot.superhero?.archetype ?? slot.cast} (${slot.emotion}, ${slot.pose})`}
      className={className}
      preserveAspectRatio="xMidYMax meet"
      dangerouslySetInnerHTML={{ __html: rendered.innerMarkup }}
    />
  );
};

export default ComicCharacter;
