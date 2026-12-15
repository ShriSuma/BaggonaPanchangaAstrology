/**
 * Browser-native `comicgen` SVG compositor.
 *
 * Composes `comicgen` (MIT) head, expression, and pose SVG layers into a single
 * self-contained `<svg viewBox="0 0 500 600">` markup string without Node-only
 * `fs`, `path`, `cheerio`, or `sharp` dependencies.
 *
 * Supports 50+ age/gender-specific avatars via dynamic `headStyle` + `attireStyle`
 * combinations, scopes `<defs>` IDs per instance to avoid multi-panel collisions,
 * and applies traditional Indian/modern wardrobe palettes cleanly.
 */

import { COMICGEN_ASSETS } from "./comicgenAssets";
import type {
  ComicAttireStyle,
  ComicCastId,
  ComicCharacterSlot,
  ComicEmotion,
  ComicHeadStyle,
  ComicPose,
} from "./types";

const CAST_DEFAULTS: Record<
  ComicCastId,
  {
    shirtColor: string;
    accentColor: string;
    skinColor: string;
    defaultHead?: ComicHeadStyle;
    defaultAttire?: ComicAttireStyle;
  }
> = {
  pandit: {
    shirtColor: "#f59e0b",
    accentColor: "#78350f",
    skinColor: "#e8be9e",
    defaultHead: "oldmanwithglasses",
    defaultAttire: "formal",
  },
  devi: {
    shirtColor: "#b91c1c",
    accentColor: "#f59e0b",
    skinColor: "#e6b89c",
    defaultHead: "bindi",
    defaultAttire: "saree",
  },
  priya: {
    shirtColor: "#0f766e",
    accentColor: "#f59e0b",
    skinColor: "#e6b89c",
  },
  aryan: {
    shirtColor: "#d97706",
    accentColor: "#334155",
    skinColor: "#e2b291",
  },
  ava: {
    shirtColor: "#6366f1",
    accentColor: "#1e293b",
    skinColor: "#eeddc5",
  },
  yuva: {
    shirtColor: "#0284c7",
    accentColor: "#1e293b",
    skinColor: "#e6b89c",
    defaultHead: "mediumhair",
    defaultAttire: "fullsleeveshirt",
  },
  boy: {
    shirtColor: "#0284c7",
    accentColor: "#1e293b",
    skinColor: "#e6b89c",
    defaultHead: "spikes",
    defaultAttire: "casualtee",
  },
  girl: {
    shirtColor: "#db2777",
    accentColor: "#1e293b",
    skinColor: "#e6b89c",
    defaultHead: "hairband",
    defaultAttire: "casualtee",
  },
  teenBoy: {
    shirtColor: "#0f766e",
    accentColor: "#1e293b",
    skinColor: "#e2b291",
    defaultHead: "mediumhair",
    defaultAttire: "fullsleeveshirt",
  },
  teenGirl: {
    shirtColor: "#7c3aed",
    accentColor: "#f59e0b",
    skinColor: "#e6b89c",
    defaultHead: "wavy",
    defaultAttire: "fullsleeveshirt",
  },
  adultMan: {
    shirtColor: "#d97706",
    accentColor: "#1e293b",
    skinColor: "#e2b291",
    defaultHead: "smallgoatee",
    defaultAttire: "formal",
  },
  adultWoman: {
    shirtColor: "#b91c1c",
    accentColor: "#f59e0b",
    skinColor: "#e6b89c",
    defaultHead: "highbun",
    defaultAttire: "saree",
  },
  elderMan: {
    shirtColor: "#b45309",
    accentColor: "#451a03",
    skinColor: "#e8be9e",
    defaultHead: "oldman",
    defaultAttire: "formal",
  },
  elderWoman: {
    shirtColor: "#991b1b",
    accentColor: "#fbbf24",
    skinColor: "#e8be9e",
    defaultHead: "oldladywithglasses",
    defaultAttire: "saree",
  },
};

function extractInnerSvg(rawSvg: string): { viewBox: string; inner: string } {
  const vbMatch = rawSvg.match(/viewBox="([^"]+)"/i);
  const viewBox = vbMatch?.[1] ?? "0 0 500 600";
  const inner = rawSvg
    .replace(/^[\s\S]*?<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "");
  return { viewBox, inner };
}

function scopeSvgIds(svgContent: string, scopePrefix: string): string {
  const ids = new Set<string>();
  svgContent.replace(/\bid="([^"]+)"/g, (_m, id: string) => {
    ids.add(id);
    return "";
  });
  if (ids.size === 0) return svgContent;

  let out = svgContent;
  ids.forEach((id) => {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const scoped = `${scopePrefix}_${id}`;
    out = out
      .replace(new RegExp(`\\bid="${escaped}"`, "g"), `id="${scoped}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, "g"), `url(#${scoped})`)
      .replace(new RegExp(`(xlink:)?href="#${escaped}"`, "g"), `$1href="#${scoped}"`);
  });
  return out;
}

function replaceHexFill(svgContent: string, sourceHexes: string[], targetHex: string): string {
  let out = svgContent;
  for (const hex of sourceHexes) {
    const escaped = hex.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`fill="${escaped}"`, "gi"), `fill="${targetHex}"`);
  }
  return out;
}

function applyCharacterColors(
  svgContent: string,
  cast: ComicCastId,
  attireStyle: ComicAttireStyle | undefined,
  shirtColor: string,
  accentColor: string,
  skinColor: string
): string {
  let out = svgContent;
  if (cast === "aryan") {
    out = replaceHexFill(out, ["#EA9A00"], shirtColor);
    out = replaceHexFill(out, ["#40627c"], accentColor);
    out = replaceHexFill(out, ["#f3d4ca"], skinColor);
  } else if (cast === "ava") {
    out = replaceHexFill(out, ["#FC6", "#FFCC66"], shirtColor);
    out = replaceHexFill(out, ["#eeddc5"], skinColor);
  } else if (cast === "priya") {
    out = replaceHexFill(out, ["#79bd8f", "#e39279", "#ea9a00"], shirtColor);
    out = replaceHexFill(out, ["#3e606f"], accentColor);
    out = replaceHexFill(out, ["#eeddc5"], skinColor);
  } else if (attireStyle === "saree" || cast === "devi") {
    out = replaceHexFill(out, ["#3e606f"], shirtColor);
    out = replaceHexFill(out, ["#e39279", "#79bd8f"], accentColor);
    out = replaceHexFill(out, ["#eeddc5"], skinColor);
  } else {
    out = replaceHexFill(
      out,
      ["#b1dbf2", "#bcd1ec", "#8b9fdc", "#ea9a00", "#fc6", "#bdc59a", "#f796b3", "#e39279", "#79bd8f"],
      shirtColor
    );
    out = replaceHexFill(
      out,
      ["#1a1a1a", "#3a4e5c", "#3e606f", "#40627c", "#282828", "#003156", "#1e1e1e"],
      accentColor
    );
    out = replaceHexFill(out, ["#eeddc5"], skinColor);
  }
  return out;
}

function resolveAavatarPoseLayer(
  attireStyle: ComicAttireStyle,
  emotion: ComicEmotion,
  pose: ComicPose
): string {
  if (attireStyle === "saree") {
    if (emotion === "angry" && pose === "normal") {
      return COMICGEN_ASSETS.aavatar.sareePoses.angry;
    }
    return (
      COMICGEN_ASSETS.aavatar.sareePoses[pose] ??
      COMICGEN_ASSETS.aavatar.sareePoses.explaining
    );
  }
  if (attireStyle === "formal") {
    return (
      COMICGEN_ASSETS.aavatar.formalPoses[pose] ??
      COMICGEN_ASSETS.aavatar.formalPoses.explaining
    );
  }
  if (attireStyle === "casualtee") {
    return (
      COMICGEN_ASSETS.aavatar.casualteePoses[pose] ??
      COMICGEN_ASSETS.aavatar.casualteePoses.thumbsup
    );
  }
  return (
    COMICGEN_ASSETS.aavatar.shirtPoses[pose] ??
    COMICGEN_ASSETS.aavatar.shirtPoses.holdingbook
  );
}

function resolveLayers(slot: ComicCharacterSlot): {
  layers: string[];
  attireStyle?: ComicAttireStyle;
} {
  const { cast, emotion, pose } = slot;

  if (cast === "priya") {
    const exp =
      COMICGEN_ASSETS.priya.expressions[emotion] ?? COMICGEN_ASSETS.priya.expressions.smile;
    const body =
      COMICGEN_ASSETS.priya.poses[pose] ?? COMICGEN_ASSETS.priya.poses.handsfolded;
    return { layers: [exp, body] };
  }
  if (cast === "aryan") {
    const exp =
      COMICGEN_ASSETS.aryan.expressions[emotion] ?? COMICGEN_ASSETS.aryan.expressions.smile;
    const body =
      COMICGEN_ASSETS.aryan.poses[pose] ?? COMICGEN_ASSETS.aryan.poses.handsfolded;
    return { layers: [exp, body] };
  }
  if (cast === "ava") {
    const exp =
      COMICGEN_ASSETS.ava.expressions[emotion] ?? COMICGEN_ASSETS.ava.expressions.smile;
    const body =
      COMICGEN_ASSETS.ava.poses[pose] ?? COMICGEN_ASSETS.ava.poses.handsfolded;
    return { layers: [exp, body] };
  }

  const defaults = CAST_DEFAULTS[cast];
  const headKey = slot.headStyle ?? defaults.defaultHead ?? "mediumhair";
  const attireStyle = slot.attireStyle ?? defaults.defaultAttire ?? "fullsleeveshirt";

  const head =
    COMICGEN_ASSETS.aavatar.heads[headKey] ?? COMICGEN_ASSETS.aavatar.heads.mediumhair;
  const exp =
    COMICGEN_ASSETS.aavatar.expressions[emotion] ?? COMICGEN_ASSETS.aavatar.expressions.smile;
  const body = resolveAavatarPoseLayer(attireStyle, emotion, pose);

  return { layers: [head, exp, body], attireStyle };
}

export interface RenderedComicCharacterSvg {
  viewBox: string;
  innerMarkup: string;
}

/**
 * Render a `comicgen` character configuration into scoped inline SVG markup
 * ready for `<svg viewBox={viewBox} dangerouslySetInnerHTML={{ __html: innerMarkup }} />`.
 */
export function renderComicCharacterLayers(
  slot: ComicCharacterSlot,
  instanceId: string
): RenderedComicCharacterSvg {
  const defaults = CAST_DEFAULTS[slot.cast];
  const shirtColor = slot.shirtColor ?? defaults.shirtColor;
  const accentColor = slot.accentColor ?? defaults.accentColor;
  const skinColor = slot.skinColor ?? defaults.skinColor;

  const { layers, attireStyle } = resolveLayers(slot);
  const renderedLayers = layers.map((raw, idx) => {
    const { viewBox, inner } = extractInnerSvg(raw);
    const colored = applyCharacterColors(
      inner,
      slot.cast,
      attireStyle,
      shirtColor,
      accentColor,
      skinColor
    );
    const scoped = scopeSvgIds(colored, `${instanceId}_L${idx}`);
    return `<svg viewBox="${viewBox}" width="500" height="600" style="overflow:visible">${scoped}</svg>`;
  });

  // Slightly scale down child avatars (`boy`, `girl`) so they appear naturally youthful beside Pandit
  const ageScale =
    slot.scale ?? (slot.cast === "boy" || slot.cast === "girl" ? 0.9 : 1);
  const yOffset = ageScale < 1 ? Math.round((1 - ageScale) * 280) : 0;
  const mirrorTransform = slot.mirror ? "translate(500, 0) scale(-1, 1) " : "";
  const scaleTransform =
    ageScale !== 1
      ? `translate(250, ${300 + yOffset}) scale(${ageScale}) translate(-250, -300)`
      : "";

  const innerMarkup = `<g transform="${mirrorTransform}${scaleTransform}">${renderedLayers.join("")}</g>`;
  return {
    viewBox: "0 0 500 600",
    innerMarkup,
  };
}
