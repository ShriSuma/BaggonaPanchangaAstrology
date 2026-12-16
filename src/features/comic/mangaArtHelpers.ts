/**
 * High-Detail Anime / Manga Illustration Primitives (`viewBox="0 0 500 600"`).
 *
 * Replaces flat vector geometry with authentic studio Manga craftsmanship:
 *  - Luminous multi-tone gradient anime eyes with winged lashes & dual catchlights
 *  - Sleek V-tapered jawlines, subtle cel-shaded neck shadow, minimalist Manga nose
 *  - Feathered, layered anime hair locks with glossy crown highlight ribbon
 *  - Articulated multi-finger hand gestures (Anjali, Pointing-Up, Thumbs-Up, Blessing)
 */

import type {
  ComicEmotion,
  ComicPose,
  ComicSuperheroArchetype,
} from "./types";

export const MANGA_INK = "#111827";

export function shadeHex(hex: string | undefined, factor = 0.72): string {
  if (!hex || typeof hex !== "string") return "#1e293b";
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "#1e293b";
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function tintHex(hex: string | undefined, lift = 0.28): string {
  if (!hex || typeof hex !== "string") return "#fde68a";
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "#fde68a";
  const r = Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) + (255 - parseInt(clean.slice(0, 2), 16)) * lift));
  const g = Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) + (255 - parseInt(clean.slice(2, 4), 16)) * lift));
  const b = Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) + (255 - parseInt(clean.slice(4, 6), 16)) * lift));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/**
 * Generates shared `<defs>` gradients for luminous Manga eyes & skin cel-shading.
 */
export function renderMangaFaceDefs(uid: string, skinColor: string, irisAccent?: string): string {
  const irisTop = irisAccent || "#1e1b4b";
  const irisMid = "#3b82f6";
  const irisBottom = "#fef08a";
  const skinShadow = shadeHex(skinColor, 0.84);

  return `
    <linearGradient id="${uid}_iris" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${irisTop}" />
      <stop offset="52%" stop-color="${irisMid}" />
      <stop offset="100%" stop-color="${irisBottom}" />
    </linearGradient>
    <linearGradient id="${uid}_skin" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${skinColor}" />
      <stop offset="86%" stop-color="${skinColor}" />
      <stop offset="100%" stop-color="${skinShadow}" />
    </linearGradient>
  `;
}

/**
 * Authentic studio Anime / Manga facial anatomy:
 * luminous tall eyes with winged lash strokes, dual catchlights, delicate nose & emotional mouths.
 */
export function renderMangaFace(params: {
  uid: string;
  emotion: ComicEmotion;
  isFemale: boolean;
  isElder: boolean;
  tier: "baby" | "toddler" | "kid" | "teen" | "adult" | "senior";
  skinColor: string;
  glasses?: boolean;
  isCrying?: boolean;
  isLaughing?: boolean;
}): string {
  const { uid, emotion, isFemale, isElder, tier, skinColor, glasses, isCrying, isLaughing } = params;
  const eyeY = tier === "baby" ? 136 : 138;
  const isWideShock = emotion === "surprised" || emotion === "shocked";
  const eyeHalfW = tier === "baby" || tier === "toddler" ? 13 : isFemale ? 12.2 : 11.5;
  const baseEyeTall = tier === "baby" || tier === "toddler" ? 11.2 : isFemale ? 10.5 : 8.8;
  const eyeTall = isWideShock ? baseEyeTall * 1.24 : baseEyeTall;
  const browY = eyeY - eyeTall - (isWideShock ? 10 : 7);
  const mouthY = tier === "baby" ? 172 : 173;
  const skinShadow = shadeHex(skinColor, 0.78);

  // Expressive anime cheek flush / highlight
  const cheeks =
    isFemale ||
    tier === "baby" ||
    tier === "toddler" ||
    emotion === "blush" ||
    emotion === "excited" ||
    isLaughing
      ? `
        <ellipse cx="212" cy="${eyeY + 17}" rx="10.5" ry="4.6" fill="#fb7185" opacity="0.32" />
        <ellipse cx="288" cy="${eyeY + 17}" rx="10.5" ry="4.6" fill="#fb7185" opacity="0.32" />
        <path d="M 207 ${eyeY + 18} L 210 ${eyeY + 14} M 214 ${eyeY + 18} L 217 ${eyeY + 14}" stroke="#f43f5e" stroke-width="1.2" opacity="0.45" stroke-linecap="round" />
        <path d="M 284 ${eyeY + 18} L 287 ${eyeY + 14} M 291 ${eyeY + 18} L 294 ${eyeY + 14}" stroke="#f43f5e" stroke-width="1.2" opacity="0.45" stroke-linecap="round" />
      `
      : `<path d="M 211 163 Q 216 173 224 178 M 289 163 Q 284 173 276 178" stroke="${skinShadow}" stroke-width="1.3" fill="none" opacity="0.42" />`;

  // Manga eyebrows matched strictly to emotion & Navarasa expression
  let brows = `
    <path d="M 213 ${browY} Q 226 ${browY - 5.5} 239 ${browY - 1.5}" stroke="${MANGA_INK}" stroke-width="${isFemale ? 2 : 2.8}" fill="none" stroke-linecap="round" />
    <path d="M 261 ${browY - 1.5} Q 274 ${browY - 5.5} 287 ${browY}" stroke="${MANGA_INK}" stroke-width="${isFemale ? 2 : 2.8}" fill="none" stroke-linecap="round" />
  `;
  if (isWideShock) {
    brows = `
      <path d="M 211 ${browY - 2} Q 225 ${browY - 10} 239 ${browY - 4}" stroke="${MANGA_INK}" stroke-width="2.4" fill="none" stroke-linecap="round" />
      <path d="M 261 ${browY - 4} Q 275 ${browY - 10} 289 ${browY - 2}" stroke="${MANGA_INK}" stroke-width="2.4" fill="none" stroke-linecap="round" />
    `;
  } else if (emotion === "thinking" || emotion === "curious") {
    brows = `
      <path d="M 213 ${browY + 1} Q 226 ${browY - 3} 239 ${browY - 1}" stroke="${MANGA_INK}" stroke-width="${isFemale ? 2 : 2.6}" fill="none" stroke-linecap="round" />
      <path d="M 261 ${browY - 4} Q 274 ${browY - 8} 287 ${browY - 3}" stroke="${MANGA_INK}" stroke-width="${isFemale ? 2 : 2.6}" fill="none" stroke-linecap="round" />
    `;
  } else if (emotion === "worried" || emotion === "sad" || isCrying) {
    brows = `
      <path d="M 213 ${browY + 4} Q 226 ${browY} 239 ${browY - 6}" stroke="${MANGA_INK}" stroke-width="2.3" fill="none" stroke-linecap="round" />
      <path d="M 261 ${browY - 6} Q 274 ${browY} 287 ${browY + 4}" stroke="${MANGA_INK}" stroke-width="2.3" fill="none" stroke-linecap="round" />
    `;
  } else if (emotion === "angry") {
    brows = `
      <path d="M 213 ${browY - 6} L 241 ${browY + 4}" stroke="${MANGA_INK}" stroke-width="3.2" fill="none" stroke-linecap="round" />
      <path d="M 287 ${browY - 6} L 259 ${browY + 4}" stroke="${MANGA_INK}" stroke-width="3.2" fill="none" stroke-linecap="round" />
      <path d="M 246 ${browY + 1} L 246 ${browY + 6} M 254 ${browY + 1} L 254 ${browY + 6}" stroke="${skinShadow}" stroke-width="1.3" stroke-linecap="round" />
    `;
  }

  const renderAnimeEye = (cx: number, isLeft: boolean) => {
    const rx = eyeHalfW;
    const ry = eyeTall;
    const wingDx = isLeft ? -4.5 : 4.5;
    const starSpark =
      emotion === "excited" || isWideShock
        ? `<polygon points="${cx - 1.5},${eyeY - 1} ${cx + 0.5},${eyeY - 1} ${cx + 1.5},${eyeY - 3.5} ${cx + 2.5},${eyeY - 1} ${cx + 4.8},${eyeY} ${cx + 2.5},${eyeY + 1} ${cx + 1.5},${eyeY + 3.5} ${cx + 0.5},${eyeY + 1}" fill="#fef08a" />`
        : "";
    return `
      <!-- Soft upper eyelid crease fold -->
      <path d="M ${cx - rx + 2} ${eyeY - ry - 2.5} Q ${cx} ${eyeY - ry - 5.5} ${cx + rx - 2} ${eyeY - ry - 2.5}" stroke="${skinShadow}" stroke-width="1.2" fill="none" opacity="0.7" />
      <!-- Sclera (white eye backdrop with clean anime shape) -->
      <path d="M ${cx - rx} ${eyeY + 1} Q ${cx} ${eyeY - ry * 1.15} ${cx + rx} ${eyeY + 1} Q ${cx} ${eyeY + ry * 0.95} ${cx - rx} ${eyeY + 1} Z" fill="#ffffff" />
      <!-- Gradient Manga Iris -->
      <ellipse cx="${cx}" cy="${eyeY + 0.5}" rx="${rx * 0.58}" ry="${ry * 0.78}" fill="url(#${uid}_iris)" stroke="#0f172a" stroke-width="1.1" />
      <!-- Crisp Deep Pupil -->
      <ellipse cx="${cx}" cy="${eyeY + 1}" rx="${rx * 0.28}" ry="${ry * 0.4}" fill="#090d16" />
      <!-- Dual White Anime Catchlights (gives iconic sparkling life!) -->
      <circle cx="${cx - rx * 0.25}" cy="${eyeY - ry * 0.34}" r="${Math.max(2.1, rx * 0.21)}" fill="#ffffff" />
      <circle cx="${cx + rx * 0.24}" cy="${eyeY + ry * 0.32}" r="${Math.max(1.1, rx * 0.11)}" fill="#ffffff" opacity="0.92" />
      ${starSpark}
      <!-- Bold Sweeping Upper Manga Eyelash + Outer Wing -->
      <path d="M ${cx - rx - 1.5} ${eyeY + 1} Q ${cx} ${eyeY - ry * 1.25} ${cx + rx + 1.5} ${eyeY + 1}" stroke="${MANGA_INK}" stroke-width="${isFemale ? 3.5 : 3.1}" fill="none" stroke-linecap="round" />
      <path d="M ${cx + (isLeft ? -rx : rx)} ${eyeY} L ${cx + (isLeft ? -rx : rx) + wingDx} ${eyeY - 3.5}" stroke="${MANGA_INK}" stroke-width="${isFemale ? 2.4 : 1.7}" stroke-linecap="round" />
      <!-- Subtle lower lash tick -->
      <path d="M ${cx - rx * 0.48} ${eyeY + ry * 0.76} Q ${cx} ${eyeY + ry * 0.96} ${cx + rx * 0.48} ${eyeY + ry * 0.76}" stroke="${MANGA_INK}" stroke-width="1.25" fill="none" opacity="0.7" stroke-linecap="round" />
    `;
  };

  let eyeMarkup: string;
  if (isLaughing && !isCrying) {
    eyeMarkup = `
      <path d="M 214 ${eyeY + 2} Q 226 ${eyeY - 10} 238 ${eyeY + 2}" stroke="${MANGA_INK}" stroke-width="3.2" fill="none" stroke-linecap="round" />
      <path d="M 262 ${eyeY + 2} Q 274 ${eyeY - 10} 286 ${eyeY + 2}" stroke="${MANGA_INK}" stroke-width="3.2" fill="none" stroke-linecap="round" />
      <circle cx="215" cy="${eyeY + 5}" r="1.8" fill="#fbbf24" />
      <circle cx="285" cy="${eyeY + 5}" r="1.8" fill="#fbbf24" />
    `;
  } else if (emotion === "happy" && isElder) {
    eyeMarkup = `${renderAnimeEye(226, true)}${renderAnimeEye(274, false)}`;
  } else if (emotion === "wink") {
    eyeMarkup = `${renderAnimeEye(226, true)}<path d="M 262 ${eyeY + 2} Q 274 ${eyeY - 8} 286 ${eyeY + 2}" stroke="${MANGA_INK}" stroke-width="3" fill="none" stroke-linecap="round" />`;
  } else {
    eyeMarkup = `${renderAnimeEye(226, true)}${renderAnimeEye(274, false)}`;
  }

  const tearDrops = isCrying
    ? `
      <g class="comic-teardrop-fall">
        <ellipse cx="222" cy="${eyeY + 10}" rx="4.2" ry="2.2" fill="#bae6fd" stroke="#0284c7" stroke-width="0.9" opacity="0.9" />
        <ellipse cx="278" cy="${eyeY + 10}" rx="4.2" ry="2.2" fill="#bae6fd" stroke="#0284c7" stroke-width="0.9" opacity="0.9" />
        <path d="M 218 ${eyeY + 12} Q 214 ${eyeY + 26} 218 ${eyeY + 34} Q 224 ${eyeY + 26} 218 ${eyeY + 12} Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.1" />
        <path d="M 282 ${eyeY + 12} Q 276 ${eyeY + 26} 282 ${eyeY + 34} Q 288 ${eyeY + 26} 282 ${eyeY + 12} Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.1" />
        <circle cx="216" cy="${eyeY + 41}" r="2.8" fill="#bae6fd" stroke="#0284c7" stroke-width="0.9" />
        <circle cx="284" cy="${eyeY + 41}" r="2.8" fill="#bae6fd" stroke="#0284c7" stroke-width="0.9" />
      </g>
    `
    : "";

  // Minimalist crisp Manga nose (bridge tick + tiny nostril shadow)
  const nose = `
    <path d="M 249.5 ${eyeY + 8} L 247.5 ${eyeY + 18.5} L 252 ${eyeY + 20}" stroke="${skinShadow}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="249.5" cy="${eyeY + 16.5}" r="1.2" fill="#ffffff" opacity="0.55" />
  `;

  // Clean anime mouth expressions
  let mouth = `<path d="M 239 ${mouthY} Q 250 ${mouthY + 7.5} 261 ${mouthY}" stroke="${MANGA_INK}" stroke-width="2.1" fill="none" stroke-linecap="round" />`;
  if (isCrying) {
    mouth = `
      <path d="M 238 ${mouthY + 7} Q 244 ${mouthY + 1} 250 ${mouthY + 4} Q 256 ${mouthY + 1} 262 ${mouthY + 7}" stroke="${MANGA_INK}" stroke-width="2.2" fill="#9f1239" stroke-linecap="round" />
    `;
  } else if (emotion === "angry") {
    mouth = `
      <path d="M 237 ${mouthY + 4} L 245 ${mouthY} L 255 ${mouthY} L 263 ${mouthY + 4} Z" fill="#ffffff" stroke="${MANGA_INK}" stroke-width="2" stroke-linejoin="round" />
    `;
  } else if (emotion === "excited" || emotion === "happy" || isLaughing) {
    mouth = `
      <path d="M 236 ${mouthY - 1} Q 250 ${mouthY + 15} 264 ${mouthY - 1} Q 250 ${mouthY + 1.5} 236 ${mouthY - 1} Z" fill="#ffffff" stroke="${MANGA_INK}" stroke-width="1.9" stroke-linejoin="round" />
      <path d="M 241 ${mouthY + 6.5} Q 250 ${mouthY + 11.5} 259 ${mouthY + 6.5}" fill="#fb7185" stroke="none" />
    `;
  } else if (emotion === "worried" || emotion === "sad") {
    mouth = `<path d="M 240 ${mouthY + 5} Q 250 ${mouthY - 1.5} 260 ${mouthY + 5}" stroke="${MANGA_INK}" stroke-width="2.1" fill="none" stroke-linecap="round" />`;
  } else if (emotion === "surprised" || emotion === "shocked") {
    mouth = `<ellipse cx="250" cy="${mouthY + 2}" rx="6.6" ry="6.2" fill="#9f1239" stroke="${MANGA_INK}" stroke-width="1.8" />`;
  } else if (emotion === "thinking" || emotion === "curious") {
    mouth = `<path d="M 241 ${mouthY + 2} Q 251 ${mouthY + 4.5} 259 ${mouthY - 0.5}" stroke="${MANGA_INK}" stroke-width="2.1" fill="none" stroke-linecap="round" />`;
  } else if (isFemale) {
    mouth = `
      <path d="M 239 ${mouthY} Q 250 ${mouthY + 8} 261 ${mouthY}" stroke="#be123c" stroke-width="2.3" fill="none" stroke-linecap="round" />
      <path d="M 245 ${mouthY + 5.2} Q 250 ${mouthY + 7.2} 255 ${mouthY + 5.2}" stroke="${skinShadow}" stroke-width="1.1" fill="none" opacity="0.65" />
    `;
  }

  const elderGlasses =
    glasses || (isElder && emotion !== "shocked")
      ? `
        <rect x="211" y="${eyeY - 11}" width="30" height="21" rx="6" fill="none" stroke="#b45309" stroke-width="2" />
        <rect x="259" y="${eyeY - 11}" width="30" height="21" rx="6" fill="none" stroke="#b45309" stroke-width="2" />
        <line x1="241" y1="${eyeY - 1}" x2="259" y2="${eyeY - 1}" stroke="#b45309" stroke-width="2" />
      `
      : "";

  return `${brows}${eyeMarkup}${cheeks}${tearDrops}${nose}${mouth}${elderGlasses}`;
}

/**
 * Dynamic, wind-swept layered Anime/Manga Hair + Sacred Tilak/Bindi/Jewelry per Age x Gender Tier.
 */
export function renderMangaHair(
  archetype: ComicSuperheroArchetype,
  variantIdx: number,
  accentColor: string
): { backHair: string; frontHair: string; faceDecor: string } {
  const isElder = archetype === "senior_man_hero" || archetype === "senior_woman_hero";
  const hairMain = isElder
    ? "#cbd5e1"
    : variantIdx % 3 === 1
      ? "#1e1b4b"
      : variantIdx % 3 === 2
        ? "#292524"
        : "#0f172a";
  const hairHighlight = isElder ? "#f8fafc" : tintHex(hairMain, 0.34);

  const haloSheen = `
    <path d="M 218 82 Q 250 72 282 82 Q 266 88 250 85 Q 234 88 218 82 Z" fill="${hairHighlight}" opacity="0.55" />
  `;

  switch (archetype) {
    case "baby_girl":
      return {
        backHair: `
          <path d="M 202 88 Q 178 96 184 120 Q 198 118 206 104 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.2" />
          <path d="M 298 88 Q 322 96 316 120 Q 302 118 294 104 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.2" />
          <circle cx="199" cy="96" r="6.5" fill="${accentColor}" stroke="${MANGA_INK}" stroke-width="1.4" />
          <circle cx="301" cy="96" r="6.5" fill="${accentColor}" stroke="${MANGA_INK}" stroke-width="1.4" />
        `,
        frontHair: `
          <path d="M 199 124 Q 204 68 250 66 Q 296 68 301 124 L 285 104 L 274 114 L 260 98 L 248 114 L 234 98 L 220 112 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `<circle cx="250" cy="112" r="3.4" fill="#e11d48" stroke="#fef08a" stroke-width="0.8" />`,
      };

    case "baby_boy":
      return {
        backHair: `<circle cx="252" cy="60" r="8" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.8" />`,
        frontHair: `
          <path d="M 201 122 Q 206 70 250 67 Q 294 70 299 122 L 284 103 L 270 112 L 254 96 L 240 111 L 226 98 L 213 111 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `<path d="M 248 109 L 252 109 L 250 118 Z" fill="#f59e0b" />`,
      };

    case "toddler_girl":
      return {
        backHair: `
          <path d="M 198 108 Q 168 152 178 206 Q 196 198 206 146 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" />
          <path d="M 302 108 Q 332 152 322 206 Q 304 198 294 146 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" />
          <circle cx="195" cy="112" r="6" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.3" />
          <circle cx="305" cy="112" r="6" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.3" />
        `,
        frontHair: `
          <path d="M 198 128 Q 202 66 250 64 Q 298 66 302 128 L 286 104 L 270 115 L 252 96 L 236 114 L 218 102 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `<circle cx="250" cy="113" r="3.5" fill="#e11d48" />`,
      };

    case "toddler_boy":
      return {
        backHair: `<path d="M 240 65 L 252 50 L 260 66 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2" />`,
        frontHair: `
          <path d="M 200 124 Q 204 68 250 64 Q 296 68 300 124 L 282 99 L 268 112 L 250 93 L 234 111 L 218 99 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `<path d="M 248 110 L 252 110 L 250 118 Z" fill="#ea580c" />`,
      };

    case "kid_girl":
      return {
        backHair: `
          <path d="M 278 82 Q 332 108 320 206 Q 298 192 292 126 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
          <path d="M 196 122 Q 186 184 202 208 L 212 162 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.2" />
        `,
        frontHair: `
          <path d="M 198 130 Q 202 66 250 64 Q 298 66 302 130 Q 284 108 268 116 L 252 94 L 234 116 Q 216 108 198 130 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M 215 84 Q 250 74 285 84" stroke="#facc15" stroke-width="3.6" fill="none" stroke-linecap="round" />
          ${haloSheen}
        `,
        faceDecor: `
          <circle cx="250" cy="113" r="3.6" fill="#be123c" />
          <circle cx="198" cy="153" r="4" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.2" />
          <circle cx="302" cy="153" r="4" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.2" />
        `,
      };

    case "kid_boy":
      return {
        backHair: `
          <path d="M 206 76 L 194 58 L 222 68 M 294 76 L 308 58 L 280 68" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.2" stroke-linejoin="round" />
        `,
        frontHair: `
          <path d="M 198 124 Q 202 66 250 62 Q 298 66 302 124 L 286 98 L 270 114 L 252 90 L 236 112 L 218 96 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M 209 89 Q 250 79 291 89" stroke="${accentColor}" stroke-width="4.2" fill="none" stroke-linecap="round" />
          ${haloSheen}
        `,
        faceDecor: `<path d="M 248 110 L 252 110 L 250 118 Z" fill="#ea580c" />`,
      };

    case "teen_girl":
      return {
        backHair: `
          <path d="M 196 106 Q 170 184 178 262 Q 198 266 212 218 L 212 134 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
          <path d="M 304 106 Q 330 184 322 262 Q 302 266 288 218 L 288 134 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
        `,
        frontHair: `
          <path d="M 196 134 Q 200 66 250 62 Q 300 66 304 134 Q 286 108 270 118 L 252 92 L 232 118 Q 214 108 196 134 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 222 84 L 238 90 L 250 72 L 262 90 L 278 84 L 270 96 L 230 96 Z" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.5" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `
          <circle cx="250" cy="113" r="3.8" fill="#be123c" />
          <circle cx="198" cy="153" r="4.2" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.3" />
          <circle cx="302" cy="153" r="4.2" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.3" />
        `,
      };

    case "teen_boy":
      return {
        backHair: `
          <path d="M 196 96 L 178 72 L 212 72 M 304 96 L 322 72 L 288 72 M 235 66 L 250 48 L 265 66" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.2" stroke-linejoin="round" />
        `,
        frontHair: `
          <path d="M 196 128 Q 200 64 250 60 Q 300 64 304 128 L 288 100 L 272 118 L 254 90 L 234 117 L 216 98 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.5" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `<path d="M 248 110 L 252 110 L 250 119 Z" fill="#d97706" />`,
      };

    case "lady_hero": {
      const style = variantIdx % 4;
      const backByStyle =
        style === 1
          ? `
            <circle cx="250" cy="64" r="22" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
            <path d="M 228 69 Q 250 84 272 69" stroke="#fef08a" stroke-width="4.5" fill="none" stroke-linecap="round" />
            <path d="M 196 118 Q 182 184 190 238 L 208 188 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" />
            <path d="M 304 118 Q 318 184 310 238 L 292 188 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" />
          `
          : style === 2
            ? `
              <path d="M 196 118 Q 184 186 194 236 L 209 180 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.3" />
              <path d="M 302 112 Q 332 186 314 274 Q 298 278 290 248 Q 304 190 290 140 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
            `
            : `
              <path d="M 194 110 Q 168 188 176 276 Q 198 280 210 236 L 210 138 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
              <path d="M 306 110 Q 332 188 324 276 Q 302 280 290 236 L 290 138 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.4" />
            `;
      return {
        backHair: backByStyle,
        frontHair: `
          <path d="M 195 134 Q 199 64 250 60 Q 301 64 305 134 Q 288 106 272 118 L 250 92 L 228 118 Q 212 106 195 134 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 220 84 L 236 90 L 250 69 L 264 90 L 280 84 L 272 97 L 228 97 Z" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.6" stroke-linejoin="round" />
          <circle cx="250" cy="84" r="3.4" fill="#be123c" />
          ${haloSheen}
        `,
        faceDecor: `
          <circle cx="250" cy="113" r="4.2" fill="#be123c" stroke="#fef08a" stroke-width="1.1" />
          <circle cx="197" cy="153" r="4.8" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.4" />
          <path d="M 192 158 L 202 158 L 197 171 Z" fill="#f59e0b" stroke="${MANGA_INK}" stroke-width="1.2" />
          <circle cx="303" cy="153" r="4.8" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.4" />
          <path d="M 298 158 L 308 158 L 303 171 Z" fill="#f59e0b" stroke="${MANGA_INK}" stroke-width="1.2" />
        `,
      };
    }

    case "senior_woman_hero":
      return {
        backHair: `
          <circle cx="250" cy="64" r="22" fill="#cbd5e1" stroke="${MANGA_INK}" stroke-width="2.4" />
          <path d="M 228 69 Q 250 84 272 69" stroke="#fef9c3" stroke-width="4.2" fill="none" stroke-linecap="round" />
          <path d="M 198 122 Q 190 176 196 218 L 209 175 Z" fill="#cbd5e1" stroke="${MANGA_INK}" stroke-width="2.2" />
          <path d="M 302 122 Q 310 176 304 218 L 291 175 Z" fill="#cbd5e1" stroke="${MANGA_INK}" stroke-width="2.2" />
        `,
        frontHair: `
          <path d="M 196 132 Q 200 66 250 62 Q 300 66 304 132 Q 276 96 250 104 Q 224 96 196 132 Z" fill="#cbd5e1" stroke="${MANGA_INK}" stroke-width="2.5" />
          ${haloSheen}
        `,
        faceDecor: `
          <circle cx="250" cy="113" r="4.3" fill="#be123c" stroke="#fef08a" stroke-width="1" />
          <circle cx="197" cy="153" r="4.3" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.3" />
          <circle cx="303" cy="153" r="4.3" fill="#facc15" stroke="${MANGA_INK}" stroke-width="1.3" />
        `,
      };

    case "senior_man_hero":
      return {
        backHair: `<path d="M 196 112 L 184 96 L 204 86 M 304 112 L 316 96 L 296 86" fill="#cbd5e1" stroke="${MANGA_INK}" stroke-width="2.2" />`,
        frontHair: `
          <path d="M 198 126 Q 202 68 250 64 Q 298 68 302 126 L 284 100 L 266 110 L 250 93 L 234 110 L 216 100 Z" fill="#cbd5e1" stroke="${MANGA_INK}" stroke-width="2.5" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `
          <path d="M 218 167 Q 250 158 282 167 Q 274 177 250 175 Q 226 177 218 167 Z" fill="#e2e8f0" stroke="${MANGA_INK}" stroke-width="1.5" />
          <path d="M 247 107 L 253 107 L 250 119 Z" fill="#ea580c" />
        `,
      };

    default: {
      // Shonen / Seinen Heroic Crown Swept Locks (gents_hero)
      const style = variantIdx % 4;
      const mustache =
        style % 2 === 1
          ? `<path d="M 228 165 Q 250 159 272 165 Q 262 169 250 167 Q 238 169 228 165 Z" fill="${hairMain}" />`
          : "";
      return {
        backHair: `
          <path d="M 196 102 L 178 78 L 210 74 M 304 102 L 322 78 L 290 74 M 234 66 L 250 48 L 266 66" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.2" stroke-linejoin="round" />
        `,
        frontHair: `
          <path d="M 197 128 Q 200 64 250 60 Q 300 64 303 128 L 286 98 L 269 116 L 251 89 L 232 115 L 215 97 Z" fill="${hairMain}" stroke="${MANGA_INK}" stroke-width="2.5" stroke-linejoin="round" />
          ${haloSheen}
        `,
        faceDecor: `
          <path d="M 247 107 L 253 107 L 250 119 Z" fill="#ea580c" />
          ${mustache}
        `,
      };
    }
  }
}

/**
 * Renders tapered cel-shaded sleeves paired with articulated multi-finger Anime/Manga hands
 * (Pointing-Up, Thumbs-Up, Anjali Prayer, Open Explaining Palm).
 */
export function renderMangaArmAndHand(params: {
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  wx: number;
  wy: number;
  sleeveColor: string;
  skinColor: string;
  isFemale: boolean;
  gesture: "point" | "thumbsup" | "anjali" | "open" | "relaxed";
  side: "left" | "right";
}): string {
  const { sx, sy, ex, ey, wx, wy, sleeveColor, skinColor, isFemale, gesture, side } = params;
  const cuff = isFemale ? "#facc15" : shadeHex(sleeveColor, 0.68);
  const sleeveShade = shadeHex(sleeveColor, 0.78);
  const handDir = side === "right" ? 1 : -1;

  let handSvg = "";
  if (gesture === "point") {
    // Crisp pointing-up index finger + curled fist fingers
    handSvg = `
      <rect x="${wx - 4}" y="${wy - 22}" width="6.5" height="20" rx="3" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="1.9" />
      <path d="M ${wx - 8} ${wy - 4} Q ${wx} ${wy - 10} ${wx + 10} ${wy - 3} Q ${wx + 11} ${wy + 8} ${wx} ${wy + 10} Q ${wx - 9} ${wy + 8} ${wx - 8} ${wy - 4} Z" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="2" />
      <line x1="${wx + 2}" y1="${wy - 2}" x2="${wx + 2}" y2="${wy + 6}" stroke="${MANGA_INK}" stroke-width="1.3" />
      <line x1="${wx + 6}" y1="${wy - 1}" x2="${wx + 6}" y2="${wy + 6}" stroke="${MANGA_INK}" stroke-width="1.3" />
    `;
  } else if (gesture === "thumbsup") {
    handSvg = `
      <path d="M ${wx - 2} ${wy - 6} L ${wx - 3} ${wy - 20} Q ${wx + 1} ${wy - 23} ${wx + 4} ${wy - 18} L ${wx + 4} ${wy - 6} Z" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="1.9" />
      <rect x="${wx - 8}" y="${wy - 5}" width="17" height="15" rx="5" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="2" />
      <line x1="${wx - 4}" y1="${wy + 1}" x2="${wx + 6}" y2="${wy + 1}" stroke="${MANGA_INK}" stroke-width="1.3" />
      <line x1="${wx - 4}" y1="${wy + 5}" x2="${wx + 6}" y2="${wy + 5}" stroke="${MANGA_INK}" stroke-width="1.3" />
    `;
  } else if (gesture === "open") {
    handSvg = `
      <path d="M ${wx - 7} ${wy} L ${wx - 10} ${wy - 14} L ${wx - 5} ${wy - 14} L ${wx - 3} ${wy - 4} L ${wx - 1} ${wy - 18} L ${wx + 4} ${wy - 18} L ${wx + 4} ${wy - 4} L ${wx + 8} ${wy - 15} L ${wx + 12} ${wy - 13} L ${wx + 8} ${wy + 7} Q ${wx} ${wy + 12} ${wx - 8} ${wy + 7} Z" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="1.9" stroke-linejoin="round" />
    `;
  } else if (gesture === "anjali") {
    handSvg = `
      <path d="M ${wx} ${wy - 16} Q ${wx + 6 * handDir} ${wy - 6} ${wx + 4 * handDir} ${wy + 8} L ${wx - 4 * handDir} ${wy + 8} Q ${wx - 6 * handDir} ${wy - 4} ${wx} ${wy - 16} Z" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="1.9" stroke-linejoin="round" />
    `;
  } else {
    handSvg = `
      <path d="M ${wx - 6} ${wy - 3} Q ${wx} ${wy - 8} ${wx + 7} ${wy - 3} Q ${wx + 8} ${wy + 8} ${wx} ${wy + 10} Q ${wx - 8} ${wy + 8} ${wx - 6} ${wy - 3} Z" fill="${skinColor}" stroke="${MANGA_INK}" stroke-width="1.9" />
      <line x1="${wx - 1}" y1="${wy + 1}" x2="${wx - 1}" y2="${wy + 8}" stroke="${MANGA_INK}" stroke-width="1.2" />
      <line x1="${wx + 3}" y1="${wy + 1}" x2="${wx + 3}" y2="${wy + 8}" stroke="${MANGA_INK}" stroke-width="1.2" />
    `;
  }

  return `
    <path d="M ${sx} ${sy} Q ${ex} ${ey} ${wx} ${wy}" stroke="${MANGA_INK}" stroke-width="23" stroke-linecap="round" fill="none" />
    <path d="M ${sx} ${sy} Q ${ex} ${ey} ${wx} ${wy}" stroke="${sleeveColor}" stroke-width="18" stroke-linecap="round" fill="none" />
    <path d="M ${sx + 2 * handDir} ${sy + 3} Q ${ex + 2 * handDir} ${ey + 3} ${wx} ${wy}" stroke="${sleeveShade}" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65" />
    <circle cx="${wx}" cy="${wy}" r="9.2" fill="none" stroke="${cuff}" stroke-width="3.2" />
    ${handSvg}
  `;
}

export function getHeroArmsForPose(
  pose: ComicPose,
  shirtColor: string,
  skinColor: string,
  isFemale: boolean
): string {
  if (pose === "super" || pose === "thumbsup") {
    return (
      renderMangaArmAndHand({ sx: 178, sy: 232, ex: 148, ey: 286, wx: 186, wy: 325, sleeveColor: shirtColor, skinColor, isFemale, gesture: "relaxed", side: "left" }) +
      renderMangaArmAndHand({ sx: 322, sy: 232, ex: 362, ey: 202, wx: 354, wy: 156, sleeveColor: shirtColor, skinColor, isFemale, gesture: "thumbsup", side: "right" })
    );
  }
  if (pose === "pointingup" || pose === "explaining" || pose === "pointingright") {
    return (
      renderMangaArmAndHand({ sx: 178, sy: 232, ex: 152, ey: 286, wx: 192, wy: 326, sleeveColor: shirtColor, skinColor, isFemale, gesture: "relaxed", side: "left" }) +
      renderMangaArmAndHand({ sx: 322, sy: 232, ex: 364, ey: 248, wx: 374, wy: 198, sleeveColor: shirtColor, skinColor, isFemale, gesture: pose === "pointingup" ? "point" : "open", side: "right" })
    );
  }
  return (
    renderMangaArmAndHand({ sx: 178, sy: 232, ex: 158, ey: 284, wx: 244, wy: 286, sleeveColor: shirtColor, skinColor, isFemale, gesture: "anjali", side: "left" }) +
    renderMangaArmAndHand({ sx: 322, sy: 232, ex: 342, ey: 284, wx: 256, wy: 286, sleeveColor: shirtColor, skinColor, isFemale, gesture: "anjali", side: "right" })
  );
}
