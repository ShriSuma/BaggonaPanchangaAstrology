/**
 * Studio Graphic-Novel Illustration Engine (`viewBox="0 0 500 600"`).
 *
 * Crafted after dignified Indian Heritage Graphic Novels (Amar Chitra Katha Masterwork
 * meets Deluxe Collector Editions) — zero childish noodle-arm cartoons:
 *  - Natural 1:6 anatomical head-to-shoulder proportions & sculpted jawlines
 *  - Expressive almond graphic-novel eyes (upper lid arch, iris, pupil, highlight)
 *  - Anatomically tapered sleeves, wrists & posed palm/finger silhouettes
 *  - Traditional Indian silk saree drape (zari pallu + shoulder cape), sovereign bandhgala cloak,
 *    Dhoti/Angavastram & Vedic Acharya Panchanga scroll
 *  - 12 STRICT Age x Gender archetypes (zero female/male or child/adult mismatch)
 */

import type {
  ComicEmblemSymbol,
  ComicEmotion,
  ComicPose,
  ComicSuperheroArchetype,
} from "./types";

export interface RenderSuperheroParams {
  archetype: ComicSuperheroArchetype;
  variantIdx?: number;
  shirtColor: string;
  accentColor: string;
  capeColor: string;
  skinColor: string;
  emblemSymbol?: ComicEmblemSymbol;
  emotion: ComicEmotion;
  pose: ComicPose;
  mirror?: boolean;
  animated?: boolean;
  instanceId: string;
}

const INK = "#1e293b";

function darkenHex(hex?: string, factor = 0.72): string {
  if (!hex || typeof hex !== "string") return "#1e293b";
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "#1e293b";
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function isFemaleArchetype(arch: ComicSuperheroArchetype): boolean {
  return (
    arch === "baby_girl" ||
    arch === "toddler_girl" ||
    arch === "kid_girl" ||
    arch === "teen_girl" ||
    arch === "lady_hero" ||
    arch === "senior_woman_hero"
  );
}

function isChildTier(
  arch: ComicSuperheroArchetype
): "baby" | "toddler" | "kid" | "teen" | "adult" | "senior" {
  if (arch === "baby_boy" || arch === "baby_girl") return "baby";
  if (arch === "toddler_boy" || arch === "toddler_girl") return "toddler";
  if (arch === "kid_boy" || arch === "kid_girl") return "kid";
  if (arch === "teen_boy" || arch === "teen_girl") return "teen";
  if (arch === "senior_man_hero" || arch === "senior_woman_hero") return "senior";
  return "adult";
}

function renderEmblem(symbol: ComicEmblemSymbol, cx: number, cy: number, color: string): string {
  switch (symbol) {
    case "sun":
      return `
        <polygon points="${cx},${cy - 14} ${cx + 4},${cy - 4} ${cx + 14},${cy - 4} ${cx + 6},${cy + 2} ${cx + 9},${cy + 12} ${cx},${cy + 6} ${cx - 9},${cy + 12} ${cx - 6},${cy + 2} ${cx - 14},${cy - 4} ${cx - 4},${cy - 4}" fill="#fef08a" stroke="${INK}" stroke-width="1.6" />
        <circle cx="${cx}" cy="${cy + 1}" r="4.5" fill="${color}" stroke="${INK}" stroke-width="1.4" />
      `;
    case "lightning":
      return `
        <path d="M ${cx + 4} ${cy - 13} L ${cx - 7} ${cy + 2} L ${cx} ${cy + 2} L ${cx - 4} ${cy + 14} L ${cx + 8} ${cy - 1} L ${cx + 1} ${cy - 1} Z" fill="#fef08a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
      `;
    case "lotus":
      return `
        <path d="M ${cx} ${cy - 13} Q ${cx + 8} ${cy - 3} ${cx + 3} ${cy + 9} L ${cx - 3} ${cy + 9} Q ${cx - 8} ${cy - 3} ${cx} ${cy - 13} Z" fill="#fef9c3" stroke="${INK}" stroke-width="1.5" />
        <path d="M ${cx - 3} ${cy + 8} Q ${cx - 14} ${cy + 2} ${cx - 11} ${cy - 7} Q ${cx - 4} ${cy - 1} ${cx - 1} ${cy + 8} Z" fill="#fde047" stroke="${INK}" stroke-width="1.4" />
        <path d="M ${cx + 3} ${cy + 8} Q ${cx + 14} ${cy + 2} ${cx + 11} ${cy - 7} Q ${cx + 4} ${cy - 1} ${cx + 1} ${cy + 8} Z" fill="#fde047" stroke="${INK}" stroke-width="1.4" />
      `;
    case "crown":
      return `
        <path d="M ${cx - 10} ${cy + 7} L ${cx - 12} ${cy - 7} L ${cx - 4} ${cy} L ${cx} ${cy - 11} L ${cx + 4} ${cy} L ${cx + 12} ${cy - 7} L ${cx + 10} ${cy + 7} Z" fill="#fef08a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
      `;
    case "chakra":
      return `
        <circle cx="${cx}" cy="${cy}" r="10.5" fill="#fef08a" stroke="${INK}" stroke-width="1.6" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="${color}" stroke="${INK}" stroke-width="1.3" />
        <line x1="${cx}" y1="${cy - 10}" x2="${cx}" y2="${cy + 10}" stroke="${INK}" stroke-width="1.2" />
        <line x1="${cx - 10}" y1="${cy}" x2="${cx + 10}" y2="${cy}" stroke="${INK}" stroke-width="1.2" />
      `;
    default:
      return `
        <polygon points="${cx},${cy - 13} ${cx + 3.5},${cy - 4} ${cx + 13},${cy - 4} ${cx + 5.5},${cy + 2} ${cx + 8.5},${cy + 11} ${cx},${cy + 5.5} ${cx - 8.5},${cy + 11} ${cx - 5.5},${cy + 2} ${cx - 13},${cy - 4} ${cx - 3.5},${cy - 4}" fill="#fef08a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
      `;
  }
}

function renderPortraitFaceDetails(
  emotion: ComicEmotion,
  isFemale: boolean,
  isElder: boolean,
  tier: "baby" | "toddler" | "kid" | "teen" | "adult" | "senior",
  skinColor: string
): string {
  const eyeY = tier === "baby" ? 136 : 138;
  const eyeRx = tier === "baby" || tier === "toddler" ? 9.5 : 8.5;
  const eyeRy = tier === "baby" || tier === "toddler" ? 6.2 : 4.8;
  const browY = eyeY - 12;
  const mouthY = tier === "baby" ? 167 : 168;
  const skinShade = darkenHex(skinColor, 0.8);

  // Subtle cheekbone blush / contour
  const contour = isFemale || tier === "baby" || tier === "toddler"
    ? `
      <ellipse cx="215" cy="${eyeY + 14}" rx="8" ry="3.5" fill="#f43f5e" opacity="0.2" />
      <ellipse cx="285" cy="${eyeY + 14}" rx="8" ry="3.5" fill="#f43f5e" opacity="0.2" />
    `
    : `<path d="M 212 162 Q 216 172 224 176 M 288 162 Q 284 172 276 176" stroke="${skinShade}" stroke-width="1.4" fill="none" opacity="0.45" />`;

  // Sculpted expressive brows
  let brows = `
    <path d="M 214 ${browY} Q 227 ${browY - 5} 240 ${browY - 1}" stroke="${INK}" stroke-width="${isFemale ? 2.1 : 2.8}" fill="none" stroke-linecap="round" />
    <path d="M 260 ${browY - 1} Q 273 ${browY - 5} 286 ${browY}" stroke="${INK}" stroke-width="${isFemale ? 2.1 : 2.8}" fill="none" stroke-linecap="round" />
  `;
  if (emotion === "worried" || emotion === "sad") {
    brows = `
      <path d="M 214 ${browY + 2} Q 227 ${browY - 1} 239 ${browY - 4}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round" />
      <path d="M 261 ${browY - 4} Q 273 ${browY - 1} 286 ${browY + 2}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round" />
    `;
  } else if (emotion === "angry") {
    brows = `
      <path d="M 214 ${browY - 4} L 240 ${browY + 2}" stroke="${INK}" stroke-width="2.9" fill="none" stroke-linecap="round" />
      <path d="M 286 ${browY - 4} L 260 ${browY + 2}" stroke="${INK}" stroke-width="2.9" fill="none" stroke-linecap="round" />
    `;
  }

  // Natural almond graphic-novel eyes (NOT round dots!)
  const renderAlmondEye = (cx: number) => `
    <path d="M ${cx - eyeRx} ${eyeY} Q ${cx} ${eyeY - eyeRy * 1.45} ${cx + eyeRx} ${eyeY} Q ${cx} ${eyeY + eyeRy * 1.2} ${cx - eyeRx} ${eyeY} Z" fill="#ffffff" stroke="${INK}" stroke-width="1.8" />
    <circle cx="${cx}" cy="${eyeY}" r="${eyeRy * 0.85}" fill="#334155" />
    <circle cx="${cx}" cy="${eyeY}" r="${eyeRy * 0.5}" fill="#0f172a" />
    <circle cx="${cx + 1.8}" cy="${eyeY - 1.5}" r="1.5" fill="#ffffff" />
    <path d="M ${cx - eyeRx - 1} ${eyeY - 1} Q ${cx} ${eyeY - eyeRy * 1.65} ${cx + eyeRx + 1} ${eyeY - 1}" stroke="${INK}" stroke-width="${isFemale ? 2.4 : 2.1}" fill="none" stroke-linecap="round" />
  `;

  const eyeMarkup =
    emotion === "wink"
      ? `${renderAlmondEye(227)}<path d="M 264 ${eyeY} Q 273 ${eyeY - 5} 282 ${eyeY}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round" />`
      : `${renderAlmondEye(227)}${renderAlmondEye(273)}`;

  // Refined nose bridge + subtle nostril contour
  const nose = `
    <path d="M 250 ${eyeY + 2} L 247 ${eyeY + 14} Q 250 ${eyeY + 17} 254 ${eyeY + 15}" stroke="${skinShade}" stroke-width="2" fill="none" stroke-linecap="round" />
  `;

  // Dignified lips / smile
  let mouth = `<path d="M 237 ${mouthY} Q 250 ${mouthY + 8} 263 ${mouthY}" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" />`;
  if (emotion === "excited" || emotion === "happy") {
    mouth = `
      <path d="M 236 ${mouthY - 1} Q 250 ${mouthY + 11} 264 ${mouthY - 1} Q 250 ${mouthY + 3} 236 ${mouthY - 1} Z" fill="#ffffff" stroke="${INK}" stroke-width="1.8" />
      <path d="M 240 ${mouthY + 4} Q 250 ${mouthY + 9} 260 ${mouthY + 4}" stroke="#be123c" stroke-width="1.6" fill="none" stroke-linecap="round" />
    `;
  } else if (emotion === "worried" || emotion === "sad") {
    mouth = `<path d="M 239 ${mouthY + 5} Q 250 ${mouthY - 1} 261 ${mouthY + 5}" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" />`;
  } else if (emotion === "surprised" || emotion === "shocked") {
    mouth = `<ellipse cx="250" cy="${mouthY + 2}" rx="6" ry="5" fill="#881337" stroke="${INK}" stroke-width="1.8" />`;
  } else if (isFemale) {
    mouth = `
      <path d="M 237 ${mouthY} Q 250 ${mouthY + 9} 263 ${mouthY}" stroke="#9f1239" stroke-width="2.4" fill="none" stroke-linecap="round" />
      <path d="M 242 ${mouthY + 4} Q 250 ${mouthY + 8} 258 ${mouthY + 4}" stroke="#be123c" stroke-width="1.4" fill="none" />
    `;
  }

  const elderGlasses =
    isElder && emotion !== "shocked"
      ? `
        <rect x="215" y="${eyeY - 8}" width="24" height="16" rx="5" fill="none" stroke="#b45309" stroke-width="1.8" />
        <rect x="261" y="${eyeY - 8}" width="24" height="16" rx="5" fill="none" stroke="#b45309" stroke-width="1.8" />
        <line x1="239" y1="${eyeY}" x2="261" y2="${eyeY}" stroke="#b45309" stroke-width="1.8" />
      `
      : "";

  return `${brows}${eyeMarkup}${contour}${nose}${mouth}${elderGlasses}`;
}

function renderHeroHairAndAccessories(
  archetype: ComicSuperheroArchetype,
  variantIdx: number,
  accentColor: string
): { backHair: string; frontHair: string; faceDecor: string } {
  const hairMain =
    archetype === "senior_man_hero" || archetype === "senior_woman_hero"
      ? "#cbd5e1"
      : variantIdx % 3 === 1
        ? "#1c1917"
        : "#0f172a";
  const hairHighlight =
    archetype === "senior_man_hero" || archetype === "senior_woman_hero" ? "#f1f5f9" : "#334155";

  switch (archetype) {
    case "baby_girl":
      return {
        backHair: `
          <circle cx="204" cy="96" r="15" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <circle cx="296" cy="96" r="15" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <circle cx="204" cy="96" r="6" fill="${accentColor}" />
          <circle cx="296" cy="96" r="6" fill="${accentColor}" />
        `,
        frontHair: `
          <path d="M 206 124 Q 210 74 250 72 Q 290 74 294 124 Q 274 96 250 102 Q 226 96 206 124 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
        `,
        faceDecor: `<circle cx="250" cy="116" r="3.2" fill="#dc2626" />`,
      };

    case "baby_boy":
      return {
        backHair: `<circle cx="258" cy="64" r="6" fill="#facc15" stroke="${INK}" stroke-width="1.8" />`,
        frontHair: `
          <path d="M 208 122 Q 212 76 250 74 Q 288 76 292 122 Q 274 96 250 98 Q 226 96 208 122 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
        `,
        faceDecor: `<path d="M 248 112 L 252 112 L 250 120 Z" fill="#ea580c" />`,
      };

    case "toddler_girl":
      return {
        backHair: `
          <path d="M 202 114 Q 182 148 190 194 Q 204 188 208 148 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 298 114 Q 318 148 310 194 Q 296 188 292 148 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
        `,
        frontHair: `
          <path d="M 204 126 Q 208 72 250 70 Q 292 72 296 126 Q 272 95 250 102 Q 228 95 204 126 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
        `,
        faceDecor: `<circle cx="250" cy="116" r="3.2" fill="#dc2626" />`,
      };

    case "toddler_boy":
      return {
        backHair: "",
        frontHair: `
          <path d="M 206 122 Q 208 74 250 70 Q 292 74 294 122 Q 272 94 250 98 Q 228 94 206 122 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 232 84 Q 250 76 268 84" stroke="${hairHighlight}" stroke-width="2" fill="none" />
        `,
        faceDecor: `<path d="M 248 113 L 252 113 L 250 120 Z" fill="#d97706" />`,
      };

    case "kid_girl":
      return {
        backHair: `
          <path d="M 272 86 Q 320 106 312 192 Q 292 178 290 128 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 202 126 Q 196 178 208 196 L 214 168 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.2" />
        `,
        frontHair: `
          <path d="M 202 128 Q 206 72 250 70 Q 294 72 298 128 Q 274 96 250 102 Q 226 96 202 128 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 218 88 Q 250 78 282 88" stroke="#facc15" stroke-width="3" fill="none" stroke-linecap="round" />
        `,
        faceDecor: `
          <circle cx="250" cy="116" r="3.5" fill="#dc2626" />
          <circle cx="204" cy="152" r="3.8" fill="#facc15" stroke="${INK}" stroke-width="1.2" />
          <circle cx="296" cy="152" r="3.8" fill="#facc15" stroke="${INK}" stroke-width="1.2" />
        `,
      };

    case "kid_boy":
      return {
        backHair: "",
        frontHair: `
          <path d="M 204 122 Q 206 72 250 68 Q 294 72 296 122 Q 272 95 250 99 Q 228 95 204 122 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 212 92 Q 250 82 288 92" stroke="${accentColor}" stroke-width="4" fill="none" stroke-linecap="round" />
        `,
        faceDecor: `<path d="M 248 113 L 252 113 L 250 120 Z" fill="#ea580c" />`,
      };

    case "teen_girl":
      return {
        backHair: `
          <path d="M 200 108 Q 180 175 186 248 Q 204 252 214 212 L 214 138 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 300 108 Q 320 175 314 248 Q 296 252 286 212 L 286 138 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
        `,
        frontHair: `
          <path d="M 200 130 Q 204 70 250 68 Q 296 70 300 130 Q 276 94 250 102 Q 224 94 200 130 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 222 86 L 238 92 L 250 78 L 262 92 L 278 86" stroke="#facc15" stroke-width="2.4" fill="none" stroke-linejoin="round" />
        `,
        faceDecor: `
          <circle cx="250" cy="116" r="3.6" fill="#dc2626" />
          <circle cx="203" cy="153" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.3" />
          <circle cx="297" cy="153" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.3" />
        `,
      };

    case "teen_boy":
      return {
        backHair: "",
        frontHair: `
          <path d="M 202 126 Q 202 72 250 66 Q 298 72 298 126 Q 274 92 250 97 Q 226 92 202 126 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
          <path d="M 224 80 Q 250 70 278 80" stroke="${hairHighlight}" stroke-width="2" fill="none" />
        `,
        faceDecor: `<path d="M 248 113 L 252 113 L 250 120 Z" fill="#d97706" />`,
      };

    case "lady_hero": {
      const style = variantIdx % 4;
      const backByStyle =
        style === 1
          ? `
            <circle cx="250" cy="68" r="20" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
            <path d="M 230 72 Q 250 86 270 72" stroke="#fef08a" stroke-width="4" fill="none" stroke-linecap="round" />
            <path d="M 200 122 Q 190 176 196 226 L 210 185 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.2" />
            <path d="M 300 122 Q 310 176 304 226 L 290 185 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.2" />
          `
          : style === 2
            ? `
              <path d="M 200 122 Q 192 178 198 228 L 210 178 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.2" />
              <path d="M 300 118 Q 318 180 308 260 Q 296 268 290 245 Q 302 190 290 145 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
            `
            : `
              <path d="M 200 112 Q 178 180 184 264 Q 204 270 214 232 L 212 138 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
              <path d="M 300 112 Q 322 180 316 264 Q 296 270 286 232 L 288 138 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.4" />
            `;
      return {
        backHair: backByStyle,
        frontHair: `
          <path d="M 200 132 Q 204 68 250 66 Q 296 68 300 132 Q 276 92 250 100 Q 224 92 200 132 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.5" />
          <path d="M 222 88 L 236 92 L 250 74 L 264 92 L 278 88 L 272 99 L 228 99 Z" fill="#facc15" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
          <circle cx="250" cy="87" r="3" fill="#be123c" />
        `,
        faceDecor: `
          <circle cx="250" cy="116" r="4" fill="#be123c" stroke="#fef08a" stroke-width="1" />
          <circle cx="201" cy="153" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.4" />
          <path d="M 197 158 L 205 158 L 201 169 Z" fill="#f59e0b" stroke="${INK}" stroke-width="1.2" />
          <circle cx="299" cy="153" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.4" />
          <path d="M 295 158 L 303 158 L 299 169 Z" fill="#f59e0b" stroke="${INK}" stroke-width="1.2" />
        `,
      };
    }

    case "senior_woman_hero":
      return {
        backHair: `
          <circle cx="250" cy="68" r="20" fill="#cbd5e1" stroke="${INK}" stroke-width="2.4" />
          <path d="M 230 72 Q 250 86 270 72" stroke="#fef9c3" stroke-width="4" fill="none" stroke-linecap="round" />
        `,
        frontHair: `
          <path d="M 200 132 Q 204 68 250 66 Q 296 68 300 132 Q 276 94 250 102 Q 224 94 200 132 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="2.5" />
        `,
        faceDecor: `
          <circle cx="250" cy="116" r="4.2" fill="#be123c" stroke="#fef08a" stroke-width="1" />
          <circle cx="201" cy="153" r="4.2" fill="#facc15" stroke="${INK}" stroke-width="1.3" />
          <circle cx="299" cy="153" r="4.2" fill="#facc15" stroke="${INK}" stroke-width="1.3" />
        `,
      };

    case "senior_man_hero":
      return {
        backHair: "",
        frontHair: `
          <path d="M 202 126 Q 206 70 250 68 Q 294 70 298 126 Q 274 94 250 98 Q 226 94 202 126 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="2.5" />
        `,
        faceDecor: `
          <path d="M 218 166 Q 250 158 282 166 Q 274 176 250 174 Q 226 176 218 166 Z" fill="#e2e8f0" stroke="${INK}" stroke-width="1.5" />
          <path d="M 247 109 L 253 109 L 250 121 Z" fill="#ea580c" />
        `,
      };

    default: {
      // Dignified Adult Sovereign Hero (gents_hero)
      const style = variantIdx % 4;
      const mustache =
        style % 2 === 1
          ? `<path d="M 228 163 Q 250 158 272 163 Q 262 167 250 165 Q 238 167 228 163 Z" fill="${hairMain}" />`
          : "";
      return {
        backHair: "",
        frontHair: `
          <path d="M 202 126 Q 204 68 250 66 Q 296 68 298 126 Q 274 92 250 97 Q 226 92 202 126 Z" fill="${hairMain}" stroke="${INK}" stroke-width="2.5" />
          <path d="M 224 78 Q 252 68 278 80" stroke="${hairHighlight}" stroke-width="2" fill="none" />
        `,
        faceDecor: `
          <path d="M 247 109 L 253 109 L 250 120 Z" fill="#ea580c" />
          ${mustache}
        `,
      };
    }
  }
}

function renderTaperedArmWithHand(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  wx: number,
  wy: number,
  sleeveColor: string,
  skinColor: string,
  isFemale: boolean
): string {
  const cuff = isFemale ? "#facc15" : darkenHex(sleeveColor, 0.72);
  return `
    <path d="M ${sx} ${sy} Q ${ex} ${ey} ${wx} ${wy}" stroke="${INK}" stroke-width="24" stroke-linecap="round" fill="none" />
    <path d="M ${sx} ${sy} Q ${ex} ${ey} ${wx} ${wy}" stroke="${sleeveColor}" stroke-width="19" stroke-linecap="round" fill="none" />
    <circle cx="${wx}" cy="${wy}" r="9.5" fill="none" stroke="${cuff}" stroke-width="3.2" />
    <path d="M ${wx - 7} ${wy - 4} Q ${wx} ${wy - 13} ${wx + 8} ${wy - 4} Q ${wx + 10} ${wy + 6} ${wx} ${wy + 9} Q ${wx - 9} ${wy + 6} ${wx - 7} ${wy - 4} Z" fill="${skinColor}" stroke="${INK}" stroke-width="2" />
  `;
}

function renderGraphicNovelTorso(
  archetype: ComicSuperheroArchetype,
  pose: ComicPose,
  shirtColor: string,
  accentColor: string,
  skinColor: string,
  emblemSymbol: ComicEmblemSymbol
): string {
  const isFemale = isFemaleArchetype(archetype);
  const tier = isChildTier(archetype);
  const shadeShirt = darkenHex(shirtColor, 0.75);

  let arms = "";
  if (pose === "super" || pose === "thumbsup") {
    arms =
      renderTaperedArmWithHand(178, 232, 148, 286, 188, 326, shirtColor, skinColor, isFemale) +
      renderTaperedArmWithHand(322, 232, 362, 200, 352, 152, shirtColor, skinColor, isFemale);
  } else if (pose === "pointingup" || pose === "explaining" || pose === "pointingright") {
    arms =
      renderTaperedArmWithHand(178, 232, 152, 286, 192, 326, shirtColor, skinColor, isFemale) +
      renderTaperedArmWithHand(322, 232, 364, 248, 376, 198, shirtColor, skinColor, isFemale);
  } else {
    // Graceful Anjali / Composed Stance
    arms =
      renderTaperedArmWithHand(178, 232, 158, 284, 236, 286, shirtColor, skinColor, isFemale) +
      renderTaperedArmWithHand(322, 232, 342, 284, 264, 286, shirtColor, skinColor, isFemale);
  }

  if (isFemale) {
    const isSareeWearer = archetype === "lady_hero" || archetype === "senior_woman_hero";
    const sareePallu = isSareeWearer
      ? `
        <path d="M 180 220 C 228 282 268 322 296 346 L 288 374 C 248 340 206 294 176 248 Z" fill="${accentColor}" stroke="${INK}" stroke-width="2.2" />
        <path d="M 180 220 C 228 282 268 322 296 346" stroke="#fde047" stroke-width="3" fill="none" />
      `
      : "";
    return `
      ${arms}
      <!-- Sculpted Saree / Pavada Silhouette -->
      <path d="M 176 218 L 324 218 C 314 274 288 300 282 326 C 296 400 302 475 300 545 L 200 545 C 198 475 204 400 218 326 C 212 300 186 274 176 218 Z" fill="${shirtColor}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" />
      <path d="M 234 334 L 222 540 M 250 334 L 250 540 M 266 334 L 278 540" stroke="${shadeShirt}" stroke-width="1.8" opacity="0.65" />
      <path d="M 200 532 L 300 532" stroke="#facc15" stroke-width="5" />
      ${sareePallu}
      <!-- Golden Necklace & Waist Kamarbandh -->
      <path d="M 226 220 Q 250 242 274 220" stroke="#facc15" stroke-width="3.5" fill="none" />
      <rect x="216" y="318" width="68" height="12" rx="4" fill="#facc15" stroke="${INK}" stroke-width="2" />
      <circle cx="250" cy="264" r="18" fill="${accentColor}" stroke="${INK}" stroke-width="2.4" />
      ${renderEmblem(emblemSymbol, 250, 264, shirtColor)}
    `;
  }

  // Dignified Male Sovereign Bandhgala / Royal Tunic + Silk Dhoti / Trousers
  const waistW = tier === "baby" || tier === "toddler" ? 36 : 42;
  const shoulderW = tier === "baby" || tier === "toddler" ? 56 : tier === "kid" ? 62 : 76;
  const leftS = 250 - shoulderW;
  const rightS = 250 + shoulderW;
  return `
    ${arms}
    <!-- Tailored Trousers / Gold-Bordered Silk Dhoti -->
    <path d="M ${250 - waistW} 336 L ${250 + waistW} 336 L 298 542 L 254 542 L 250 420 L 246 542 L 202 542 Z" fill="${accentColor}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" />
    <path d="M 204 532 L 246 532 M 254 532 L 296 532" stroke="#facc15" stroke-width="4" />
    <!-- Sculpted Royal Bandhgala / Sovereign Tunic -->
    <path d="M ${leftS} 218 L ${rightS} 218 L ${250 + waistW + 4} 342 L ${250 - waistW - 4} 342 Z" fill="${shirtColor}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" />
    <!-- Collar & Gold Sash Trim -->
    <path d="M 224 218 L 250 236 L 276 218" stroke="#facc15" stroke-width="3.5" fill="none" />
    <rect x="${250 - waistW - 2}" y="328" width="${(waistW + 2) * 2}" height="14" rx="4" fill="#facc15" stroke="${INK}" stroke-width="2" />
    <polygon points="250,240 272,254 265,280 250,289 235,280 228,254" fill="${accentColor}" stroke="${INK}" stroke-width="2.4" />
    ${renderEmblem(emblemSymbol, 250, 265, shirtColor)}
  `;
}

/**
 * Generates mature, dignified, strictly age- & gender-authentic Graphic Novel portrait & figure SVG.
 */
export function renderSuperheroSvgMarkup(params: RenderSuperheroParams): {
  viewBox: string;
  innerMarkup: string;
} {
  const uid = params.instanceId.replace(/[^a-zA-Z0-9_-]/g, "");
  const isFemale = isFemaleArchetype(params.archetype);
  const tier = isChildTier(params.archetype);
  const isElder = tier === "senior";
  const capeClass = params.animated ? ' class="comic-cape-wave"' : "";
  const auraClass = params.animated ? ' class="comic-aura-pulse"' : "";

  const capeShade = darkenHex(params.capeColor, 0.7);
  const { backHair, frontHair, faceDecor } = renderHeroHairAndAccessories(
    params.archetype,
    params.variantIdx ?? 0,
    params.accentColor
  );

  const charScale =
    tier === "baby" ? 0.8 : tier === "toddler" ? 0.86 : tier === "kid" ? 0.92 : 1;
  const scaleTransform =
    charScale < 1
      ? `translate(250, ${545 - Math.round((1 - charScale) * 20)}) scale(${charScale}) translate(-250, -545)`
      : "";
  const mirrorTransform = params.mirror ? "translate(500, 0) scale(-1, 1) " : "";

  // Proportioned graphic-novel jawlines (slimmer oval for refined facial beauty, strong jaw for adult men)
  const jawCurve =
    isFemale || tier === "baby" || tier === "toddler"
      ? "M 203 130 Q 204 192 250 202 Q 296 192 297 130 Q 295 74 250 74 Q 205 74 203 130 Z"
      : "M 202 128 Q 204 182 228 198 L 250 204 L 272 198 Q 296 182 298 128 Q 296 72 250 72 Q 204 72 202 128 Z";

  const innerMarkup = `
    <defs>
      <radialGradient id="${uid}_aura" cx="50%" cy="46%" r="48%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.48" />
        <stop offset="65%" stop-color="${params.capeColor}" stop-opacity="0.14" />
        <stop offset="100%" stop-color="${params.capeColor}" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="${uid}_cape" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${params.capeColor}" />
        <stop offset="100%" stop-color="${capeShade}" />
      </linearGradient>
    </defs>

    <g${auraClass}>
      <circle cx="250" cy="275" r="200" fill="url(#${uid}_aura)" />
    </g>
    ${
      params.animated
        ? `
      <g class="comic-star-twinkle">
        <polygon points="88,118 93,130 105,134 93,138 88,150 83,138 71,134 83,130" fill="#fde047" opacity="0.9" />
        <polygon points="414,132 418,142 428,146 418,150 414,160 410,150 400,146 410,142" fill="#fde047" opacity="0.85" />
        <circle cx="110" cy="402" r="5" fill="#fef08a" opacity="0.8" />
        <circle cx="394" cy="388" r="4.5" fill="#fef08a" opacity="0.8" />
      </g>
      <circle cx="250" cy="264" r="26" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="6 4" class="comic-emblem-glow" opacity="0.7" />
    `
        : ""
    }

    <g${params.animated ? ' class="comic-hero-float"' : ""}>
    <g transform="${mirrorTransform}${scaleTransform}">
      <!-- Flowing Ceremonial Royal Mantle / Hero Cape -->
      <g${capeClass}>
        <path
          d="M 186 220 C 132 308 112 428 106 492 Q 178 474 250 492 Q 322 474 394 492 C 388 428 368 308 314 220 Z"
          fill="url(#${uid}_cape)"
          stroke="${INK}"
          stroke-width="2.8"
          stroke-linejoin="round"
        />
        <path d="M 152 320 Q 140 400 132 468" stroke="${capeShade}" stroke-width="2.4" fill="none" />
        <path d="M 348 320 Q 360 400 368 468" stroke="${capeShade}" stroke-width="2.4" fill="none" />
      </g>

      ${backHair}

      <!-- Neck with gentle chin shadow -->
      <rect x="235" y="190" width="30" height="34" rx="10" fill="${params.skinColor}" stroke="${INK}" stroke-width="2.4" />
      <path d="M 235 204 Q 250 212 265 204" stroke="${darkenHex(params.skinColor, 0.78)}" stroke-width="3" fill="none" />

      ${renderGraphicNovelTorso(
        params.archetype,
        params.pose,
        params.shirtColor,
        params.accentColor,
        params.skinColor,
        params.emblemSymbol ?? "star"
      )}

      <!-- Ears -->
      <ellipse cx="202" cy="145" rx="7.5" ry="12" fill="${params.skinColor}" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="298" cy="145" rx="7.5" ry="12" fill="${params.skinColor}" stroke="${INK}" stroke-width="2.2" />

      <!-- Sculpted Head -->
      <path d="${jawCurve}" fill="${params.skinColor}" stroke="${INK}" stroke-width="2.6" />

      ${renderPortraitFaceDetails(params.emotion, isFemale, isElder, tier, params.skinColor)}
      ${frontHair}
      ${faceDecor}
    </g>
    </g>
  `;

  return { viewBox: "0 0 500 600", innerMarkup };
}

/**
 * Renders dignified Vedic Acharya Shreeram Pandit in classic Heritage Graphic Novel style.
 */
export function renderMentorGuruSvg(params: {
  emotion: ComicEmotion;
  pose: ComicPose;
  mirror?: boolean;
  animated?: boolean;
  instanceId: string;
}): { viewBox: string; innerMarkup: string } {
  const uid = params.instanceId.replace(/[^a-zA-Z0-9_-]/g, "");
  const mirrorTransform = params.mirror ? "translate(500, 0) scale(-1, 1)" : "";
  const skin = "#e5b899";
  const guruAuraClass = params.animated ? ' class="comic-aura-pulse"' : "";
  const guruBodyClass = params.animated ? ' class="comic-guru-breathe"' : "";

  // Palm-leaf Panchanga scroll held cleanly near waist (no overlapping with arm/face)
  const scrollProp =
    params.pose === "holdingbook" || params.pose === "explaining"
      ? `
        <rect x="138" y="308" width="66" height="44" rx="5" fill="#fef3c7" stroke="${INK}" stroke-width="2.2" />
        <line x1="148" y1="322" x2="194" y2="322" stroke="#92400e" stroke-width="2" />
        <line x1="148" y1="334" x2="188" y2="334" stroke="#b45309" stroke-width="1.8" />
        <circle cx="171" cy="342" r="4" fill="#d97706" />
      `
      : "";

  const innerMarkup = `
    <defs>
      <radialGradient id="${uid}_guruAura" cx="50%" cy="42%" r="45%">
        <stop offset="0%" stop-color="#fde68a" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g${guruAuraClass}>
      <circle cx="250" cy="240" r="185" fill="url(#${uid}_guruAura)" />
    </g>
    ${
      params.animated
        ? `
      <g class="comic-star-twinkle">
        <circle cx="96" cy="140" r="4" fill="#fbbf24" opacity="0.85" />
        <circle cx="404" cy="155" r="4.5" fill="#fde047" opacity="0.85" />
      </g>
    `
        : ""
    }
    <g${guruBodyClass}>
    <g transform="${mirrorTransform}">
      <!-- Flowing Saffron Silk Uttariya Drape -->
      <path d="M 180 222 C 148 310 156 440 166 530 L 334 530 C 344 440 352 310 320 222 Z" fill="#ea580c" stroke="${INK}" stroke-width="2.8" />
      <!-- Ivory Silk Angavastram & Dhoti -->
      <path d="M 192 220 L 308 220 L 298 538 L 202 538 Z" fill="#fffbeb" stroke="${INK}" stroke-width="2.8" />
      <!-- Diagonal Golden-Bordered Shawl Sash -->
      <path d="M 188 220 Q 250 308 312 220 L 302 258 Q 250 342 198 258 Z" fill="#f97316" stroke="${INK}" stroke-width="2.4" />
      <!-- Rudraksha Mala -->
      <path d="M 224 224 Q 250 272 276 224" fill="none" stroke="#78350f" stroke-width="5" stroke-dasharray="4 3" />

      <!-- Tapered Sleeves & Ashirvada Blessing Hand -->
      ${renderTaperedArmWithHand(188, 228, 162, 272, 174, 306, "#fffbeb", skin, false)}
      ${renderTaperedArmWithHand(312, 228, 356, 248, 362, 198, "#fffbeb", skin, false)}

      ${scrollProp}

      <!-- Neck, Face & Graceful Mysore Silk Peta / Silver Hair -->
      <rect x="235" y="190" width="30" height="34" rx="10" fill="${skin}" stroke="${INK}" stroke-width="2.4" />
      <ellipse cx="202" cy="145" rx="7.5" ry="12" fill="${skin}" stroke="${INK}" stroke-width="2.2" />
      <ellipse cx="298" cy="145" rx="7.5" ry="12" fill="${skin}" stroke="${INK}" stroke-width="2.2" />
      <path d="M 203 128 Q 204 190 250 202 Q 296 190 297 128 Q 295 74 250 74 Q 205 74 203 128 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" />

      <!-- Ceremonial Mysore Zari Peta Turban -->
      <path d="M 192 118 Q 194 62 250 58 Q 306 62 308 118 Q 278 96 250 100 Q 222 96 192 118 Z" fill="#d97706" stroke="${INK}" stroke-width="2.6" />
      <path d="M 204 88 Q 250 74 296 88" stroke="#fef08a" stroke-width="2.8" fill="none" />
      <path d="M 246 106 L 254 106 L 250 120 Z" fill="#be123c" stroke="#fef08a" stroke-width="0.9" />

      ${renderPortraitFaceDetails(params.emotion, false, true, "senior", skin)}

      <!-- Dignified Trimmed Silver Mustache -->
      <path d="M 226 164 Q 250 157 274 164 Q 264 170 250 167 Q 236 170 226 164 Z" fill="#e2e8f0" stroke="${INK}" stroke-width="1.5" />
    </g>
    </g>
  `;

  return { viewBox: "0 0 500 600", innerMarkup };
}
