/**
 * Studio Anime / Manga Graphic-Novel Illustration Engine (`viewBox="0 0 500 600"`).
 *
 * Crafted after modern Shonen / Heritage Collector Manga:
 *  - Luminous multi-tone gradient anime eyes, winged lash strokes & dual catchlights
 *  - Razor-clean Manga V-jawlines, cel-shaded neck shadow, feathered layered hair locks
 *  - Articulated multi-finger hand gestures (Anjali, Pointing-Up, Thumbs-Up, Blessing)
 *  - Two-tone cel-shaded saree zari pallus, sovereign bandhgala cloaks & flowing capes
 *  - Strictly Age x Gender authentic across all 12 tiers + Vedic Acharya Shreeram Pandit
 */

import type {
  ComicEmblemSymbol,
  ComicEmotion,
  ComicPose,
  ComicSuperheroArchetype,
} from "./types";
import {
  MANGA_INK,
  getHeroArmsForPose,
  renderMangaArmAndHand,
  renderMangaFace,
  renderMangaFaceDefs,
  renderMangaHair,
  shadeHex,
  tintHex,
} from "./mangaArtHelpers";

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
        <polygon points="${cx},${cy - 14} ${cx + 4},${cy - 4} ${cx + 14},${cy - 4} ${cx + 6},${cy + 2} ${cx + 9},${cy + 12} ${cx},${cy + 6} ${cx - 9},${cy + 12} ${cx - 6},${cy + 2} ${cx - 14},${cy - 4} ${cx - 4},${cy - 4}" fill="#fef08a" stroke="${MANGA_INK}" stroke-width="1.6" />
        <circle cx="${cx}" cy="${cy + 1}" r="4.5" fill="${color}" stroke="${MANGA_INK}" stroke-width="1.4" />
      `;
    case "lightning":
      return `
        <path d="M ${cx + 4} ${cy - 13} L ${cx - 7} ${cy + 2} L ${cx} ${cy + 2} L ${cx - 4} ${cy + 14} L ${cx + 8} ${cy - 1} L ${cx + 1} ${cy - 1} Z" fill="#fef08a" stroke="${MANGA_INK}" stroke-width="1.6" stroke-linejoin="round" />
      `;
    case "lotus":
      return `
        <path d="M ${cx} ${cy - 13} Q ${cx + 8} ${cy - 3} ${cx + 3} ${cy + 9} L ${cx - 3} ${cy + 9} Q ${cx - 8} ${cy - 3} ${cx} ${cy - 13} Z" fill="#fef9c3" stroke="${MANGA_INK}" stroke-width="1.5" />
        <path d="M ${cx - 3} ${cy + 8} Q ${cx - 14} ${cy + 2} ${cx - 11} ${cy - 7} Q ${cx - 4} ${cy - 1} ${cx - 1} ${cy + 8} Z" fill="#fde047" stroke="${MANGA_INK}" stroke-width="1.4" />
        <path d="M ${cx + 3} ${cy + 8} Q ${cx + 14} ${cy + 2} ${cx + 11} ${cy - 7} Q ${cx + 4} ${cy - 1} ${cx + 1} ${cy + 8} Z" fill="#fde047" stroke="${MANGA_INK}" stroke-width="1.4" />
      `;
    case "crown":
      return `
        <path d="M ${cx - 10} ${cy + 7} L ${cx - 12} ${cy - 7} L ${cx - 4} ${cy} L ${cx} ${cy - 11} L ${cx + 4} ${cy} L ${cx + 12} ${cy - 7} L ${cx + 10} ${cy + 7} Z" fill="#fef08a" stroke="${MANGA_INK}" stroke-width="1.6" stroke-linejoin="round" />
      `;
    case "chakra":
      return `
        <circle cx="${cx}" cy="${cy}" r="10.5" fill="#fef08a" stroke="${MANGA_INK}" stroke-width="1.6" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="${color}" stroke="${MANGA_INK}" stroke-width="1.3" />
        <line x1="${cx}" y1="${cy - 10}" x2="${cx}" y2="${cy + 10}" stroke="${MANGA_INK}" stroke-width="1.2" />
        <line x1="${cx - 10}" y1="${cy}" x2="${cx + 10}" y2="${cy}" stroke="${MANGA_INK}" stroke-width="1.2" />
      `;
    default:
      return `
        <polygon points="${cx},${cy - 13} ${cx + 3.5},${cy - 4} ${cx + 13},${cy - 4} ${cx + 5.5},${cy + 2} ${cx + 8.5},${cy + 11} ${cx},${cy + 5.5} ${cx - 8.5},${cy + 11} ${cx - 5.5},${cy + 2} ${cx - 13},${cy - 4} ${cx - 3.5},${cy - 4}" fill="#fef08a" stroke="${MANGA_INK}" stroke-width="1.6" stroke-linejoin="round" />
      `;
  }
}

function renderMangaTorso(
  archetype: ComicSuperheroArchetype,
  pose: ComicPose,
  shirtColor: string,
  accentColor: string,
  skinColor: string,
  emblemSymbol: ComicEmblemSymbol,
  animated?: boolean
): string {
  const isFemale = isFemaleArchetype(archetype);
  const tier = isChildTier(archetype);
  const shadeShirt = shadeHex(shirtColor, 0.72);
  const tintShirt = tintHex(shirtColor, 0.22);
  const emblemGlowClass = animated ? ' class="comic-emblem-glow"' : "";
  const arms = getHeroArmsForPose(pose, shirtColor, skinColor, isFemale);

  if (isFemale) {
    const isSareeWearer = archetype === "lady_hero" || archetype === "senior_woman_hero";
    const sareePallu = isSareeWearer
      ? `
        <path d="M 180 220 C 228 282 268 322 296 346 L 288 376 C 248 340 206 294 176 248 Z" fill="${accentColor}" stroke="${MANGA_INK}" stroke-width="2.2" />
        <path d="M 180 220 C 228 282 268 322 296 346" stroke="#fef08a" stroke-width="3.2" fill="none" />
      `
      : "";
    return `
      ${arms}
      <!-- Cel-Shaded Saree / Heroine Pavada Drape -->
      <path d="M 176 218 L 324 218 C 314 274 288 300 282 326 C 296 400 302 475 300 545 L 200 545 C 198 475 204 400 218 326 C 212 300 186 274 176 218 Z" fill="${shirtColor}" stroke="${MANGA_INK}" stroke-width="2.8" stroke-linejoin="round" />
      <!-- Anime Cel-Shading Folds -->
      <path d="M 278 224 C 272 276 268 308 264 328 L 282 326 C 288 300 314 274 324 218 Z" fill="${shadeShirt}" opacity="0.45" />
      <path d="M 218 334 L 210 540 L 222 540 Z" fill="${tintShirt}" opacity="0.55" />
      <path d="M 234 334 L 224 540 M 250 334 L 250 540 M 266 334 L 278 540" stroke="${shadeShirt}" stroke-width="1.9" opacity="0.7" />
      <path d="M 200 532 L 300 532" stroke="#facc15" stroke-width="5.5" />
      ${sareePallu}
      <!-- Golden Necklace & Waist Belt -->
      <path d="M 224 220 Q 250 244 276 220" stroke="#facc15" stroke-width="3.6" fill="none" />
      <rect x="214" y="317" width="72" height="13" rx="5" fill="#facc15" stroke="${MANGA_INK}" stroke-width="2" />
      <g${emblemGlowClass}>
        <circle cx="250" cy="264" r="19" fill="${accentColor}" stroke="${MANGA_INK}" stroke-width="2.4" />
        ${renderEmblem(emblemSymbol, 250, 264, shirtColor)}
      </g>
    `;
  }

  const waistW = tier === "baby" || tier === "toddler" ? 36 : 42;
  const shoulderW = tier === "baby" || tier === "toddler" ? 56 : tier === "kid" ? 64 : 78;
  const leftS = 250 - shoulderW;
  const rightS = 250 + shoulderW;
  return `
    ${arms}
    <!-- Manga Tunic Bottom / Silk Dhoti -->
    <path d="M ${250 - waistW} 336 L ${250 + waistW} 336 L 298 542 L 254 542 L 250 420 L 246 542 L 202 542 Z" fill="${accentColor}" stroke="${MANGA_INK}" stroke-width="2.8" stroke-linejoin="round" />
    <path d="M 204 532 L 246 532 M 254 532 L 296 532" stroke="#facc15" stroke-width="4.5" />
    <!-- Sculpted Sovereign Shonen Jacket / Bandhgala -->
    <path d="M ${leftS} 218 L ${rightS} 218 L ${250 + waistW + 4} 342 L ${250 - waistW - 4} 342 Z" fill="${shirtColor}" stroke="${MANGA_INK}" stroke-width="2.8" stroke-linejoin="round" />
    <!-- Two-Tone Anime Cel Shadow Right Rib -->
    <path d="M ${rightS - 18} 220 L ${rightS} 218 L ${250 + waistW + 4} 342 L ${250 + waistW - 14} 342 Z" fill="${shadeShirt}" opacity="0.48" />
    <path d="M 224 218 L 250 238 L 276 218" stroke="#facc15" stroke-width="3.8" fill="none" />
    <rect x="${250 - waistW - 2}" y="328" width="${(waistW + 2) * 2}" height="14" rx="5" fill="#facc15" stroke="${MANGA_INK}" stroke-width="2" />
    <g${emblemGlowClass}>
      <polygon points="250,238 273,253 266,281 250,290 234,281 227,253" fill="${accentColor}" stroke="${MANGA_INK}" stroke-width="2.4" />
      ${renderEmblem(emblemSymbol, 250, 265, shirtColor)}
    </g>
  `;
}

/**
 * Generates studio-grade Anime / Manga character portrait & figure SVG.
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

  const capeShade = shadeHex(params.capeColor, 0.66);
  const { backHair, frontHair, faceDecor } = renderMangaHair(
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

  // Classic crisp Anime V-tapered jawlines (round cute cheeks for babies/toddlers, sleek anime chin for teens/adults)
  const jawCurve =
    tier === "baby" || tier === "toddler"
      ? "M 201 128 Q 202 184 228 198 L 250 205 L 272 198 Q 298 184 299 128 Q 296 72 250 72 Q 204 72 201 128 Z"
      : isFemale
        ? "M 201 126 Q 203 176 226 196 L 250 207 L 274 196 Q 297 176 299 126 Q 296 70 250 70 Q 204 70 201 126 Z"
        : "M 199 124 Q 202 174 225 196 L 250 208 L 275 196 Q 298 174 301 124 Q 297 70 250 70 Q 203 70 199 124 Z";

  const mangaSpeedLines =
    params.pose === "super" || params.pose === "pointingup" || params.pose === "thumbsup"
      ? `
      <g opacity="0.18" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round">
        <line x1="250" y1="260" x2="40" y2="60" />
        <line x1="250" y1="260" x2="460" y2="60" />
        <line x1="250" y1="260" x2="25" y2="210" />
        <line x1="250" y1="260" x2="475" y2="210" />
        <line x1="250" y1="260" x2="60" y2="450" />
        <line x1="250" y1="260" x2="440" y2="450" />
      </g>
    `
      : "";

  const irisAccent =
    params.capeColor === "#dc2626" || params.capeColor === "#e11d48"
      ? "#4338ca"
      : params.capeColor;

  const innerMarkup = `
    <defs>
      ${renderMangaFaceDefs(uid, params.skinColor, irisAccent)}
      <radialGradient id="${uid}_aura" cx="50%" cy="46%" r="48%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.52" />
        <stop offset="65%" stop-color="${params.capeColor}" stop-opacity="0.16" />
        <stop offset="100%" stop-color="${params.capeColor}" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="${uid}_cape" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${params.capeColor}" />
        <stop offset="100%" stop-color="${capeShade}" />
      </linearGradient>
    </defs>

    ${mangaSpeedLines}

    <g${auraClass}>
      <circle cx="250" cy="275" r="204" fill="url(#${uid}_aura)" />
    </g>
    ${
      params.animated
        ? `
      <g class="comic-star-twinkle">
        <polygon points="88,118 93,130 105,134 93,138 88,150 83,138 71,134 83,130" fill="#fde047" opacity="0.92" />
        <polygon points="414,132 418,142 428,146 418,150 414,160 410,150 400,146 410,142" fill="#fde047" opacity="0.88" />
        <circle cx="110" cy="402" r="5" fill="#fef08a" opacity="0.82" />
        <circle cx="394" cy="388" r="4.5" fill="#fef08a" opacity="0.82" />
      </g>
      <circle cx="250" cy="264" r="27" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="6 4" class="comic-emblem-glow" opacity="0.72" />
    `
        : ""
    }

    <!-- Ground Contact Shadow -->
    <ellipse cx="250" cy="548" rx="92" ry="12" fill="#0f172a" opacity="0.16" />

    <g${params.animated ? ' class="comic-hero-float"' : ""}>
    <g transform="${mirrorTransform}${scaleTransform}">
      <!-- Flowing Cel-Shaded Anime Cape -->
      <g${capeClass}>
        <path
          d="M 184 220 C 128 308 106 428 98 495 Q 178 474 250 495 Q 322 474 402 495 C 394 428 372 308 316 220 Z"
          fill="url(#${uid}_cape)"
          stroke="${MANGA_INK}"
          stroke-width="2.8"
          stroke-linejoin="round"
        />
        <path d="M 152 320 Q 138 400 128 470" stroke="${capeShade}" stroke-width="2.8" fill="none" />
        <path d="M 348 320 Q 362 400 372 470" stroke="${capeShade}" stroke-width="2.8" fill="none" />
      </g>

      ${backHair}

      <!-- Neck + Crisp Chin Cel-Shadow -->
      <rect x="236" y="190" width="28" height="34" rx="10" fill="${params.skinColor}" stroke="${MANGA_INK}" stroke-width="2.4" />
      <path d="M 236 202 L 250 216 L 264 202 Z" fill="${shadeHex(params.skinColor, 0.72)}" opacity="0.75" />

      ${renderMangaTorso(
        params.archetype,
        params.pose,
        params.shirtColor,
        params.accentColor,
        params.skinColor,
        params.emblemSymbol ?? "star",
        params.animated
      )}

      <!-- Sculpted Ears -->
      <ellipse cx="199" cy="145" rx="7.5" ry="12.5" fill="${params.skinColor}" stroke="${MANGA_INK}" stroke-width="2.2" />
      <ellipse cx="301" cy="145" rx="7.5" ry="12.5" fill="${params.skinColor}" stroke="${MANGA_INK}" stroke-width="2.2" />

      <!-- Anime Sculpted Head with Gradient Depth -->
      <path d="${jawCurve}" fill="url(#${uid}_skin)" stroke="${MANGA_INK}" stroke-width="2.6" stroke-linejoin="round" />

      ${renderMangaFace({
        uid,
        emotion: params.emotion,
        isFemale,
        isElder,
        tier,
        skinColor: params.skinColor,
      })}
      ${frontHair}
      ${faceDecor}
    </g>
    </g>
  `;

  return { viewBox: "0 0 500 600", innerMarkup };
}

/**
 * Renders wise Manga Acharya Shreeram Pandit with soulful anime eyes,
 * Mysore Zari Peta turban, cel-shaded saffron silk Uttariya & Palm-leaf scroll.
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

  const scrollProp =
    params.pose === "holdingbook" || params.pose === "explaining"
      ? `
        <rect x="136" y="306" width="68" height="46" rx="5" fill="#fef3c7" stroke="${MANGA_INK}" stroke-width="2.2" />
        <line x1="146" y1="320" x2="194" y2="320" stroke="#92400e" stroke-width="2.1" />
        <line x1="146" y1="332" x2="188" y2="332" stroke="#b45309" stroke-width="1.9" />
        <circle cx="170" cy="342" r="4.2" fill="#d97706" />
      `
      : "";

  const leftArm = renderMangaArmAndHand({
    sx: 188,
    sy: 228,
    ex: 162,
    ey: 272,
    wx: 174,
    wy: 306,
    sleeveColor: "#fffbeb",
    skinColor: skin,
    isFemale: false,
    gesture: "relaxed",
    side: "left",
  });
  const rightArm = renderMangaArmAndHand({
    sx: 312,
    sy: 228,
    ex: 356,
    ey: 248,
    wx: 362,
    wy: 198,
    sleeveColor: "#fffbeb",
    skinColor: skin,
    isFemale: false,
    gesture: params.pose === "pointingup" ? "point" : "open",
    side: "right",
  });

  const innerMarkup = `
    <defs>
      ${renderMangaFaceDefs(uid, skin, "#92400e")}
      <radialGradient id="${uid}_guruAura" cx="50%" cy="42%" r="45%">
        <stop offset="0%" stop-color="#fde68a" stop-opacity="0.52" />
        <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g${guruAuraClass}>
      <circle cx="250" cy="240" r="188" fill="url(#${uid}_guruAura)" />
    </g>
    ${
      params.animated
        ? `
      <g class="comic-star-twinkle">
        <circle cx="96" cy="140" r="4.2" fill="#fbbf24" opacity="0.88" />
        <circle cx="404" cy="155" r="4.6" fill="#fde047" opacity="0.88" />
      </g>
    `
        : ""
    }
    <ellipse cx="250" cy="544" rx="88" ry="11" fill="#0f172a" opacity="0.16" />
    <g${guruBodyClass}>
    <g transform="${mirrorTransform}">
      <!-- Saffron Silk Uttariya Drape with Cel Shadow -->
      <path d="M 180 222 C 148 310 156 440 166 530 L 334 530 C 344 440 352 310 320 222 Z" fill="#ea580c" stroke="${MANGA_INK}" stroke-width="2.8" />
      <path d="M 304 226 C 322 310 322 440 314 530 L 334 530 C 344 440 352 310 320 222 Z" fill="#c2410c" opacity="0.55" />
      <!-- Ivory Silk Angavastram & Dhoti -->
      <path d="M 192 220 L 308 220 L 298 538 L 202 538 Z" fill="#fffbeb" stroke="${MANGA_INK}" stroke-width="2.8" />
      <path d="M 278 222 L 308 220 L 298 538 L 274 538 Z" fill="#fde68a" opacity="0.35" />
      <!-- Diagonal Golden-Bordered Shawl Sash -->
      <path d="M 188 220 Q 250 308 312 220 L 302 258 Q 250 342 198 258 Z" fill="#f97316" stroke="${MANGA_INK}" stroke-width="2.4" />
      <!-- Rudraksha Mala -->
      <path d="M 224 224 Q 250 272 276 224" fill="none" stroke="#78350f" stroke-width="5" stroke-dasharray="4 3" />

      ${leftArm}
      ${rightArm}
      ${scrollProp}

      <!-- Neck, Chin Shadow, Face & Graceful Silver Hair Locks -->
      <rect x="236" y="190" width="28" height="34" rx="10" fill="${skin}" stroke="${MANGA_INK}" stroke-width="2.4" />
      <path d="M 236 202 L 250 216 L 264 202 Z" fill="${shadeHex(skin, 0.72)}" opacity="0.7" />
      <ellipse cx="200" cy="145" rx="7.5" ry="12" fill="${skin}" stroke="${MANGA_INK}" stroke-width="2.2" />
      <ellipse cx="300" cy="145" rx="7.5" ry="12" fill="${skin}" stroke="${MANGA_INK}" stroke-width="2.2" />
      <path d="M 200 126 Q 202 180 226 197 L 250 207 L 274 197 Q 298 180 300 126 Q 296 72 250 72 Q 204 72 200 126 Z" fill="url(#${uid}_skin)" stroke="${MANGA_INK}" stroke-width="2.6" />

      <!-- Ceremonial Mysore Zari Peta Turban with Crest Jewel -->
      <path d="M 190 118 Q 192 58 250 54 Q 308 58 310 118 Q 278 96 250 100 Q 222 96 190 118 Z" fill="#d97706" stroke="${MANGA_INK}" stroke-width="2.6" />
      <path d="M 202 86 Q 250 71 298 86" stroke="#fef08a" stroke-width="3" fill="none" />
      <circle cx="250" cy="79" r="5" fill="#be123c" stroke="#fef08a" stroke-width="1.4" />
      <path d="M 246 105 L 254 105 L 250 119 Z" fill="#be123c" stroke="#fef08a" stroke-width="0.9" />

      ${renderMangaFace({
        uid,
        emotion: params.emotion,
        isFemale: false,
        isElder: true,
        tier: "senior",
        skinColor: skin,
        glasses: true,
      })}

      <!-- Dignified Manga Silver Mustache -->
      <path d="M 225 166 Q 250 158 275 166 Q 264 173 250 169 Q 236 173 225 166 Z" fill="#e2e8f0" stroke="${MANGA_INK}" stroke-width="1.5" />
    </g>
    </g>
  `;

  return { viewBox: "0 0 500 600", innerMarkup };
}
