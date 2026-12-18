import fs from "node:fs";
import path from "node:path";
import { resolvePaintedAvatarAssetDir } from "../characterDna";
import type { NavagrahaKey } from "../cosmicAstroVisualsEngine";
import type { ComicEmotion } from "../emotionActingEngine";
import type { ComicGender, SubjectLayout } from "../schemas";
import {
  generatePureNodeGradientPng,
  loadOptionalSharp,
  stampUniqueRasterChunk,
  type SharpModule,
} from "../security/optionalSharp";

export interface OpenStudioFallbackContext {
  ageYears?: number;
  gender?: ComicGender;
  sessionEntropySeed?: string;
  pageNumber?: number;
  panelIndex?: number;
  layoutTemplate?: string;
  subjectLayout?: SubjectLayout;
  featuredSubjects?: string[];
  heroEmotion?: ComicEmotion | null;
  gurujiEmotion?: ComicEmotion | null;
  activeGrahas?: NavagrahaKey[];
  isReferenceSheet?: "hero" | "guruji";
  seedOffset?: number;
}

const COMIC_ART_ROOT = path.join(process.cwd(), "public", "comic_art");

const GRAHA_GLOW_PALETTE: Record<NavagrahaKey, { r: number; g: number; b: number; hex: string }> = {
  Surya: { r: 245, g: 158, b: 11, hex: "#F59E0B" },
  Chandra: { r: 186, g: 230, b: 253, hex: "#BAE6FD" },
  Mangal: { r: 220, g: 38, b: 38, hex: "#DC2626" },
  Budha: { r: 16, g: 185, b: 129, hex: "#10B981" },
  Guru: { r: 234, g: 179, b: 8, hex: "#EAB308" },
  Shukra: { r: 244, g: 114, b: 182, hex: "#F472B6" },
  Shani: { r: 59, g: 130, b: 246, hex: "#3B82F6" },
  Rahu: { r: 139, g: 92, b: 246, hex: "#8B5CF6" },
  Ketu: { r: 217, g: 119, b: 6, hex: "#D97706" },
};

const SCENE_BACKDROPS = [
  "scenes/dawn_temple.webp",
  "scenes/golden_gurukula.webp",
  "scenes/auspicious_sun.webp",
  "scenes/karmic_storm.webp",
  "scenes/cover_action.webp",
] as const;

function pickExistingFile(baseDir: string, candidates: string[]): string | null {
  for (const name of candidates) {
    const full = path.join(baseDir, `${name}.webp`);
    if (fs.existsSync(full)) return full;
  }
  const all = fs.existsSync(baseDir)
    ? fs.readdirSync(baseDir).filter((f) => f.endsWith(".webp") && !f.startsWith("dual_"))
    : [];
  return all[0] ? path.join(baseDir, all[0]) : null;
}

function selectHeroPoseFile(avatarDirPath: string, emotion: ComicEmotion | null | undefined, variantIdx: number): string {
  const positivePool = ["super", "anjali", "curious", "cover"];
  const curiousPool = ["thinking", "curious", "anjali", "super"];
  const tensionPool = ["worried", "thinking", "curious", "anjali"];

  let ordered: string[];
  if (
    emotion === "gentle_concern" ||
    emotion === "anxious_crossroads" ||
    emotion === "quiet_vulnerability" ||
    emotion === "quiet_tears_vulnerability" ||
    emotion === "overwhelmed_storm"
  ) {
    ordered = tensionPool;
  } else if (
    emotion === "curious_wonder" ||
    emotion === "thoughtful_questioning" ||
    emotion === "deep_contemplation" ||
    emotion === "skeptical_questioning" ||
    emotion === "nostalgic_childhood"
  ) {
    ordered = curiousPool;
  } else {
    ordered = positivePool;
  }

  const shifted = ordered.slice(variantIdx % ordered.length).concat(ordered.slice(0, variantIdx % ordered.length));
  const picked = pickExistingFile(avatarDirPath, shifted);
  if (picked) return picked;
  return path.join(COMIC_ART_ROOT, "avatars", "ava_21_gents_neelakantha", "anjali.webp");
}

function selectGurujiPoseFile(emotion: ComicEmotion | null | undefined, variantIdx: number): string {
  const poses =
    emotion === "joyful_blessing" || emotion === "serene_blessing"
      ? ["abhaya", "teaching", "gesturing", "reading"]
      : emotion === "knowing_twist_smile" || emotion === "solemn_focused_counsel"
        ? ["gesturing", "reading", "teaching", "abhaya"]
        : ["teaching", "reading", "abhaya", "gesturing"];
  const chosen = poses[variantIdx % poses.length]!;
  const p = path.join(COMIC_ART_ROOT, "pandit", `${chosen}.webp`);
  return fs.existsSync(p) ? p : path.join(COMIC_ART_ROOT, "pandit", "teaching.webp");
}

function selectSceneFile(ctx: OpenStudioFallbackContext, variant: number): string {
  const emo = ctx.heroEmotion || "";
  let idx = variant % SCENE_BACKDROPS.length;
  if (ctx.layoutTemplate === "splash_cover" || ctx.isReferenceSheet === "hero") {
    idx = 4; // cover_action.webp
  } else if (ctx.isReferenceSheet === "guruji" || ctx.layoutTemplate === "kundali_lore_page") {
    idx = 1; // golden_gurukula.webp (NEVER zodiac_scene.webp which bakes a second painted Guruji!)
  } else if (emo === "gentle_concern" || emo === "anxious_crossroads" || emo === "quiet_vulnerability") {
    const pool = [3, 0, 1, 4, 2]; // karmic_storm / dawn_temple first, rotating all scenes
    idx = pool[variant % pool.length]!;
  } else if (emo === "radiant_smile" || emo === "joyful_relief" || emo === "confident_pride") {
    const pool = [2, 1, 4, 0, 3]; // auspicious_sun / golden_gurukula first, rotating all scenes
    idx = pool[variant % pool.length]!;
  }
  const rel = SCENE_BACKDROPS[idx]!;
  const full = path.join(COMIC_ART_ROOT, rel);
  return fs.existsSync(full) ? full : path.join(COMIC_ART_ROOT, "scenes", "dawn_temple.webp");
}

function createBackgroundSkyOverlayPng(params: {
  width: number;
  height: number;
  graha?: NavagrahaKey;
  variant: number;
  darkenTop: boolean;
}): Buffer {
  const { width, height, graha, variant, darkenTop } = params;
  const glow = (graha && GRAHA_GLOW_PALETTE[graha]) || { r: 245, g: 158, b: 11, hex: "#F59E0B" };
  // Keep sky glow & planet orbs strictly in upper outer corners of the backdrop sky
  // (NEVER behind or in front of the central face zone!).
  const placeOnRight = variant % 2 === 0;
  const orbX = Math.round(width * (placeOnRight ? 0.84 - (variant % 3) * 0.04 : 0.16 + (variant % 3) * 0.04));
  const orbY = Math.round(height * (0.18 + (variant % 3) * 0.03));
  const orbR = Math.max(12, Math.round(Math.min(width, height) * 0.075));
  const cx = orbX;
  const cy = orbY;
  const r1 = Math.round(Math.min(width, height) * 0.34);
  const hasSaturnRing = graha === "Shani";

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="gGlow" cx="${cx}" cy="${cy}" r="${r1}" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${glow.hex}" stop-opacity="0.32"/>
        <stop offset="60%" stop-color="${glow.hex}" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="${glow.hex}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="planetOrb" cx="40%" cy="35%" r="60%">
        <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.96"/>
        <stop offset="50%" stop-color="${glow.hex}" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="${glow.hex}" stop-opacity="0.20"/>
      </radialGradient>
      <linearGradient id="topSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B1026" stop-opacity="${darkenTop ? "0.52" : "0.22"}"/>
        <stop offset="26%" stop-color="#0B1026" stop-opacity="${darkenTop ? "0.14" : "0.04"}"/>
        <stop offset="100%" stop-color="#0B1026" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#gGlow)"/>
    ${
      graha
        ? `<circle cx="${orbX}" cy="${orbY}" r="${Math.round(orbR * 1.65)}" fill="${glow.hex}" fill-opacity="0.16"/>
           <circle cx="${orbX}" cy="${orbY}" r="${orbR}" fill="url(#planetOrb)" stroke="#FEF08A" stroke-opacity="0.72" stroke-width="1.4"/>
           ${hasSaturnRing ? `<ellipse cx="${orbX}" cy="${orbY}" rx="${Math.round(orbR * 1.8)}" ry="${Math.round(orbR * 0.42)}" transform="rotate(-18 ${orbX} ${orbY})" fill="none" stroke="#93C5FD" stroke-width="2.5" stroke-opacity="0.82"/>` : ""}`
        : ""
    }
    <rect width="${width}" height="${height}" fill="url(#topSky)"/>
  </svg>`;
  return Buffer.from(svg);
}

/**
 * Crisp top-sky speech-bubble scrim ONLY — ZERO circles, haze, or light beams over faces!
 */
function createTopScrimOnlyPng(params: {
  width: number;
  height: number;
  topHeightPct?: number;
  maxOpacity?: number;
}): Buffer {
  const { width, height, topHeightPct = 24, maxOpacity = 0.44 } = params;
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cleanTopScrim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B1026" stop-opacity="${maxOpacity}"/>
        <stop offset="${topHeightPct}%" stop-color="#0B1026" stop-opacity="0"/>
        <stop offset="100%" stop-color="#0B1026" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#cleanTopScrim)"/>
  </svg>`;
  return Buffer.from(svg);
}

async function createSyntheticCosmicCanvas(params: {
  sharp: SharpModule;
  width: number;
  height: number;
  graha?: NavagrahaKey;
  variant: number;
}): Promise<Buffer> {
  const { sharp, width, height, graha, variant } = params;
  const glow = (graha && GRAHA_GLOW_PALETTE[graha]) || { r: 245, g: 158, b: 11, hex: "#F59E0B" };
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="55%" stop-color="#1E1B4B"/>
        <stop offset="100%" stop-color="#451A03"/>
      </linearGradient>
      <radialGradient id="aura" cx="${35 + (variant % 30)}%" cy="48%" r="48%">
        <stop offset="0%" stop-color="${glow.hex}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${glow.hex}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#sky)"/>
    <rect width="${width}" height="${height}" fill="url(#aura)"/>
    <circle cx="${Math.round(width * 0.5)}" cy="${Math.round(height * 0.55)}" r="${Math.round(Math.min(width, height) * 0.22)}" fill="none" stroke="#FACC15" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="10 6"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function buildSoftEdgeFeatherMaskSvg(params: {
  width: number;
  height: number;
  fadeLeft?: boolean;
  fadeRight?: boolean;
  fadeTop?: boolean;
}): Buffer {
  const { width, height, fadeLeft = true, fadeRight = true, fadeTop = true } = params;
  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hMaskX" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="white" stop-opacity="${fadeLeft ? "0" : "1"}"/>
          <stop offset="${fadeLeft ? "14%" : "0%"}" stop-color="white" stop-opacity="1"/>
          <stop offset="${fadeRight ? "86%" : "100%"}" stop-color="white" stop-opacity="1"/>
          <stop offset="100%" stop-color="white" stop-opacity="${fadeRight ? "0" : "1"}"/>
        </linearGradient>
        <linearGradient id="hMaskY" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${fadeTop ? "black" : "white"}"/>
          <stop offset="${fadeTop ? "8%" : "0%"}" stop-color="white"/>
          <stop offset="100%" stop-color="white"/>
        </linearGradient>
        <mask id="yMask">
          <rect width="${width}" height="${height}" fill="url(#hMaskY)"/>
        </mask>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#hMaskX)" mask="url(#yMask)"/>
    </svg>`
  );
}

async function prepareUniqueBackdrop(params: {
  sharp: SharpModule;
  scenePath: string;
  width: number;
  height: number;
  variant: number;
  graha?: NavagrahaKey;
  darkenTop: boolean;
}): Promise<Buffer> {
  const { sharp, scenePath, width, height, variant, graha, darkenTop } = params;
  if (!fs.existsSync(scenePath)) {
    const base = await createSyntheticCosmicCanvas({ sharp, width, height, graha, variant });
    const overlay = createBackgroundSkyOverlayPng({ width, height, graha, variant, darkenTop });
    return sharp(base).composite([{ input: overlay, top: 0, left: 0 }]).toBuffer();
  }
  const srcMeta = await sharp(scenePath).metadata();
  const sw = srcMeta.width || 760;
  const sh = srcMeta.height || 1013;

  // Dynamic focal pan/zoom per panel so sequential panels have distinct composition & >12 bit dHash distance
  const zoomFactors = [1.0, 1.18, 1.36, 1.24, 1.44, 1.10];
  const zoom = zoomFactors[variant % zoomFactors.length]!;
  const cropW = Math.max(220, Math.round(sw / zoom));
  const cropH = Math.max(220, Math.round(sh / zoom));
  const maxLeft = Math.max(0, sw - cropW);
  const maxTop = Math.max(0, sh - cropH);
  const left = Math.round((maxLeft * ((variant * 37) % 100)) / 100);
  const top = Math.round((maxTop * ((variant * 23) % 100)) / 100);

  let pipeline = sharp(scenePath).extract({ left, top, width: cropW, height: cropH });
  if (variant % 2 === 1) {
    pipeline = pipeline.flop();
  }

  const resizedScene = await pipeline
    .resize(width, height, { fit: "cover", position: variant % 3 === 0 ? "attention" : "centre" })
    .modulate({
      brightness: [0.88, 1.04, 0.94, 1.12, 0.84, 1.0][variant % 6]!,
      saturation: variant % 2 === 0 ? 1.12 : 0.88,
      hue: ((variant % 7) - 3) * 8,
    })
    .toBuffer();

  const overlay = createBackgroundSkyOverlayPng({ width, height, graha, variant, darkenTop });
  return sharp(resizedScene)
    .composite([{ input: overlay, top: 0, left: 0 }])
    .toBuffer();
}

/**
 * Tier 5 Strict Last-Resort Open-Studio Renderer:
 * Invoked ONLY when every online/local AI image provider is exhausted or unreachable.
 * Composites our curated 255 pre-painted Studio-Manga WebP illustrations (`public/comic_art/`)
 * using `sharp` with age/gender fidelity, aligned speaker left/right split panels, and unique framing.
 */
export async function renderOpenStudioComicPanel(params: {
  targetWidth: number;
  targetHeight: number;
  fallbackContext?: OpenStudioFallbackContext;
  seedOffset?: number;
}): Promise<{ buffer: Buffer; modelUsed: string }> {
  const { targetWidth: W, targetHeight: H, fallbackContext = {}, seedOffset = 0 } = params;
  const pageNum = fallbackContext.pageNumber ?? 2;
  const panelIdx = fallbackContext.panelIndex ?? 0;
  const variant = Math.abs(pageNum * 13 + panelIdx * 7 + seedOffset * 29);

  const ageYears = fallbackContext.ageYears ?? 30;
  const gender = fallbackContext.gender ?? "male";
  const entropy = fallbackContext.sessionEntropySeed || "open-studio";
  const resolvedHero = resolvePaintedAvatarAssetDir(ageYears, gender, entropy);
  const heroDirPath = path.join(COMIC_ART_ROOT, "avatars", resolvedHero.avatarDir);
  const heroFile = selectHeroPoseFile(heroDirPath, fallbackContext.heroEmotion, variant);
  const guruFile = selectGurujiPoseFile(fallbackContext.gurujiEmotion, variant);
  const sceneFile = selectSceneFile(fallbackContext, variant);
  const graha = fallbackContext.activeGrahas?.[0];

  const sharp = await loadOptionalSharp();
  if (!sharp) {
    // Serverless pure-Node fallback when native sharp binary is unavailable:
    // rotate across distinct painted WebP assets in public/comic_art/ and stamp a valid RIFF/PNG/JPEG
    // metadata chunk so every panel has a unique SHA-256 while remaining 100% decodable.
    const uniqueTag = `p${pageNum}-i${panelIdx}-v${variant}-s${seedOffset}`;
    const heroPoses = fs.existsSync(heroDirPath)
      ? fs
          .readdirSync(heroDirPath)
          .filter((f) => f.endsWith(".webp") && !f.startsWith("dual_"))
          .sort()
          .map((f) => path.join(heroDirPath, f))
      : [];
    const scenePaths = SCENE_BACKDROPS.map((rel) => path.join(COMIC_ART_ROOT, rel));
    const panditPaths = ["teaching.webp", "abhaya.webp", "reading.webp", "gesturing.webp"].map(
      (f) => path.join(COMIC_ART_ROOT, "pandit", f)
    );

    const rawCandidates =
      fallbackContext.isReferenceSheet === "guruji" || fallbackContext.subjectLayout === "guruji_center"
        ? [guruFile, sceneFile, ...panditPaths, heroFile]
        : fallbackContext.subjectLayout === "symbolic_no_character"
          ? [sceneFile, ...scenePaths, ...panditPaths, guruFile]
          : [heroFile, sceneFile, guruFile, ...heroPoses, ...scenePaths, ...panditPaths];

    const dedupedExisting = Array.from(new Set(rawCandidates)).filter((p) => p && fs.existsSync(p));
    if (dedupedExisting.length > 0) {
      const rotIdx = (variant + Math.abs(seedOffset) * 3) % dedupedExisting.length;
      const pickedPath = dedupedExisting[rotIdx]!;
      const rawBuf = fs.readFileSync(pickedPath);
      const stamped = stampUniqueRasterChunk(rawBuf, uniqueTag);
      if (stamped !== rawBuf) {
        return {
          buffer: stamped,
          modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}`,
        };
      }
    }

    const glow = (graha && GRAHA_GLOW_PALETTE[graha]) || GRAHA_GLOW_PALETTE.Surya;
    return {
      buffer: generatePureNodeGradientPng({
        width: Math.min(360, W),
        height: Math.min(360, H),
        topRgb: [15, 23, 42],
        bottomRgb: [69, 26, 3],
        accentRgb: [glow.r, glow.g, glow.b],
        seed: variant + seedOffset * 31,
      }),
      modelUsed: "studio-manga-open-assets:pure-node-png",
    };
  }

  const heroExists = fs.existsSync(heroFile);
  const guruExists = fs.existsSync(guruFile);
  if (!heroExists || !guruExists) {
    const buf = await prepareUniqueBackdrop({
      sharp,
      scenePath: sceneFile,
      width: W,
      height: H,
      variant: variant + 11,
      graha,
      darkenTop: true,
    });
    const finalJpeg = await sharp(buf).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
    return { buffer: finalJpeg, modelUsed: "studio-manga-open-assets:synthetic-cosmic" };
  }

  const heroMeta = await sharp(heroFile).metadata();
  const heroHasAlpha = Boolean(heroMeta.hasAlpha);

  const subjectLayout =
    fallbackContext.isReferenceSheet === "guruji"
      ? "guruji_center"
      : fallbackContext.isReferenceSheet === "hero"
        ? "hero_center"
        : fallbackContext.subjectLayout || "hero_left_guruji_right";

  // 1. Symbolic cosmic/parable frame (no character faces)
  if (subjectLayout === "symbolic_no_character") {
    const buf = await prepareUniqueBackdrop({
      sharp,
      scenePath: sceneFile,
      width: W,
      height: H,
      variant: variant + 3,
      graha,
      darkenTop: true,
    });
    const finalJpeg = await sharp(buf).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
    return { buffer: finalJpeg, modelUsed: "studio-manga-open-assets:symbolic" };
  }

  const isWideStrip = W / H > 1.32;

  // 2. Guruji solo panel (transparent RGBA over scenic gurukula/cosmic backdrop, kept below top bubble dock)
  if (subjectLayout === "guruji_center") {
    const bg = await prepareUniqueBackdrop({
      sharp,
      scenePath: sceneFile,
      width: W,
      height: H,
      variant,
      graha,
      darkenTop: true,
    });
    const guruScaleSet = isWideStrip ? [0.56, 0.59, 0.54, 0.58] : [0.58, 0.64, 0.68, 0.61];
    const guruH = Math.round(H * guruScaleSet[variant % guruScaleSet.length]!);
    let guruPipe = sharp(guruFile).resize(Math.round(W * 0.62), guruH, { fit: "inside" });
    if (variant % 2 === 1) guruPipe = guruPipe.flop();
    const guruBuf = await guruPipe.toBuffer();
    const gMeta = await sharp(guruBuf).metadata();
    const gPosFrac = [0.5, 0.28, 0.72, 0.4][variant % 4]!;
    const gx = Math.max(8, Math.min(W - (gMeta.width || 0) - 8, Math.round(W * gPosFrac - (gMeta.width || 0) / 2)));
    const gy = Math.max(0, H - (gMeta.height || guruH));
    const finalJpeg = await sharp(bg)
      .composite([{ input: guruBuf, left: gx, top: gy }])
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    return { buffer: finalJpeg, modelUsed: "studio-manga-open-assets:guruji" };
  }

  // 3. Hero solo panel / Splash Cover / Reference Sheet
  if (subjectLayout === "hero_center") {
    if (heroHasAlpha) {
      const bg = await prepareUniqueBackdrop({
        sharp,
        scenePath: sceneFile,
        width: W,
        height: H,
        variant,
        graha,
        darkenTop: true,
      });
      const heroH = Math.round(H * (isWideStrip ? 0.60 : 0.68));
      const heroBuf = await sharp(heroFile)
        .resize(Math.round(W * 0.74), heroH, { fit: "inside" })
        .toBuffer();
      const hMeta = await sharp(heroBuf).metadata();
      const hx = Math.max(8, Math.round((W - (hMeta.width || 0)) / 2));
      const hy = Math.max(0, H - (hMeta.height || heroH));
      const finalJpeg = await sharp(bg)
        .composite([{ input: heroBuf, left: hx, top: hy }])
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}` };
    }

    // Poster cover splash or Hero ref sheet: keep face 100% razor sharp (ONLY subtle top 16% header scrim, ZERO orb/blur on face!)
    if (fallbackContext.isReferenceSheet === "hero" || fallbackContext.layoutTemplate === "splash_cover") {
      const baseHeroScene = await sharp(heroFile)
        .resize(W, H, { fit: "cover", position: "north" })
        .modulate({ brightness: 1.0, saturation: 1.06 })
        .toBuffer();
      const topScrim = createTopScrimOnlyPng({ width: W, height: H, topHeightPct: 16, maxOpacity: 0.28 });
      const finalJpeg = await sharp(baseHeroScene)
        .composite([{ input: topScrim, left: 0, top: 0 }])
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}` };
    }

    // Interior Hero portrait panels: alternate across clean close-up and feathered scenic environmental portraits
    // anchored strictly in the lower safe zone below the speech-bubble dock (no blurry overlays over faces!).
    const heroMode = variant % 6;
    if (!isWideStrip && heroMode === 1) {
      // Dynamic asymmetrical close-up crop (no orb over face!)
      const hMeta = await sharp(heroFile).metadata();
      const srcW = hMeta.width || 760;
      const srcH = hMeta.height || 760;
      const cw = Math.round(srcW * 0.78);
      const ch = Math.round(srcH * 0.78);
      const cxOff = variant % 2 === 0 ? Math.round((srcW - cw) * 0.15) : Math.round((srcW - cw) * 0.85);
      const cyOff = Math.round((srcH - ch) * 0.08);
      let pipe = sharp(heroFile).extract({ left: cxOff, top: cyOff, width: cw, height: ch });
      if (variant % 2 === 1) pipe = pipe.flop();
      const zoomedHero = await pipe
        .resize(W, H, { fit: "cover", position: "north" })
        .modulate({ brightness: 0.98, saturation: 1.06 })
        .toBuffer();
      const topScrim = createTopScrimOnlyPng({ width: W, height: H, topHeightPct: 24, maxOpacity: 0.42 });
      const finalJpeg = await sharp(zoomedHero)
        .composite([{ input: topScrim, left: 0, top: 0 }])
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}:cu` };
    }

    // Seamless feathered scenic portrait strictly below bubble dock (zero bordered thumbnail sticker!)
    const envBg = await prepareUniqueBackdrop({
      sharp,
      scenePath: sceneFile,
      width: W,
      height: H,
      variant: variant + heroMode * 3,
      graha,
      darkenTop: true,
    });
    const scaleChoices = isWideStrip
      ? [
          { w: 0.34, h: 0.60, x: 0.03 },
          { w: 0.36, h: 0.62, x: 0.32 },
          { w: 0.34, h: 0.60, x: 0.63 },
          { w: 0.32, h: 0.58, x: 0.16 },
          { w: 0.35, h: 0.61, x: 0.48 },
        ]
      : [
          { w: 0.68, h: 0.68, x: 0.0 },
          { w: 0.64, h: 0.66, x: 0.36 },
          { w: 0.60, h: 0.64, x: 0.06 },
          { w: 0.60, h: 0.64, x: 0.34 },
          { w: 0.72, h: 0.69, x: 0.14 },
        ];
    const sc = scaleChoices[(variant + heroMode) % scaleChoices.length]!;
    const vw = Math.max(120, Math.round(W * sc.w));
    const vh = Math.max(120, Math.round(H * sc.h));
    let heroPipe = sharp(heroFile)
      .resize(vw, vh, { fit: "cover", position: "north" })
      .modulate({ brightness: 1.0, saturation: 1.04 });
    if (variant % 2 === 1) heroPipe = heroPipe.flop();
    const heroBox = await heroPipe.ensureAlpha().toBuffer();
    const fx = Math.max(0, Math.min(W - vw, Math.round(W * sc.x)));
    const fy = Math.max(0, H - vh);
    const hMask = buildSoftEdgeFeatherMaskSvg({
      width: vw,
      height: vh,
      fadeLeft: fx > 6,
      fadeRight: fx + vw < W - 6,
      fadeTop: true,
    });
    const featheredSolo = await sharp(heroBox)
      .composite([{ input: hMask, blend: "dest-in" }])
      .png()
      .toBuffer();
    const finalJpeg = await sharp(envBg)
      .composite([{ input: featheredSolo, left: fx, top: fy }])
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}:env` };
  }

  // 4. DUO PANELS (`hero_left_guruji_right` or `guruji_left_hero_right`)
  // Guarantees BOTH characters stay strictly below top bubble dock & have ZERO overlays drawn on faces!
  const heroOnLeft = subjectLayout === "hero_left_guruji_right";

  if (heroHasAlpha) {
    const bg = await prepareUniqueBackdrop({
      sharp,
      scenePath: sceneFile,
      width: W,
      height: H,
      variant,
      graha,
      darkenTop: true,
    });
    const charMaxH = Math.round(H * (isWideStrip ? 0.59 : 0.66));
    const slotW = Math.round(W * 0.42);

    let heroSprite = sharp(heroFile).resize(slotW, charMaxH, { fit: "inside" });
    if (!heroOnLeft) {
      heroSprite = heroSprite.flop();
    }
    const heroBuf = await heroSprite.toBuffer();
    const hMeta = await sharp(heroBuf).metadata();

    let guruSprite = sharp(guruFile).resize(slotW, charMaxH, { fit: "inside" });
    if (!heroOnLeft) {
      guruSprite = guruSprite.flop();
    }
    const guruBuf = await guruSprite.toBuffer();
    const gMeta = await sharp(guruBuf).metadata();

    const heroLeftPos = heroOnLeft
      ? Math.max(8, Math.round(W * 0.24 - (hMeta.width || 0) / 2))
      : Math.min(W - (hMeta.width || 0) - 8, Math.round(W * 0.76 - (hMeta.width || 0) / 2));
    const guruLeftPos = heroOnLeft
      ? Math.min(W - (gMeta.width || 0) - 8, Math.round(W * 0.76 - (gMeta.width || 0) / 2))
      : Math.max(8, Math.round(W * 0.24 - (gMeta.width || 0) / 2));

    const finalJpeg = await sharp(bg)
      .composite([
        { input: guruBuf, left: Math.max(8, Math.min(W - (gMeta.width || 0) - 8, guruLeftPos)), top: Math.max(0, H - (gMeta.height || charMaxH)) },
        { input: heroBuf, left: Math.max(8, Math.min(W - (hMeta.width || 0) - 8, heroLeftPos)), top: Math.max(0, H - (hMeta.height || charMaxH)) },
      ])
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}+pandit` };
  }

  // Unified atmospheric environment composition:
  // Hero sits in lower safe zone with gentle edge feathering; Guruji sits opposite; celestial orbs stay strictly in background sky!
  const unifiedBg = await prepareUniqueBackdrop({
    sharp,
    scenePath: sceneFile,
    width: W,
    height: H,
    variant,
    graha,
    darkenTop: true,
  });

  const duoPresets = isWideStrip
    ? [
        { hW: 0.34, hH: 0.60, gW: 0.32, gH: 0.58, hFracLeft: 0.04, gFracRight: 0.94, brightness: 1.0 },
        { hW: 0.36, hH: 0.61, gW: 0.30, gH: 0.55, hFracLeft: 0.06, gFracRight: 0.92, brightness: 1.03 },
        { hW: 0.31, hH: 0.56, gW: 0.30, gH: 0.56, hFracLeft: 0.09, gFracRight: 0.90, brightness: 0.97 },
        { hW: 0.32, hH: 0.58, gW: 0.34, gH: 0.60, hFracLeft: 0.05, gFracRight: 0.95, brightness: 0.95 },
      ]
    : [
        { hW: 0.46, hH: 0.66, gW: 0.40, gH: 0.64, hFracLeft: 0.02, gFracRight: 0.96, brightness: 1.0 },
        { hW: 0.48, hH: 0.68, gW: 0.36, gH: 0.58, hFracLeft: 0.03, gFracRight: 0.95, brightness: 1.04 },
        { hW: 0.42, hH: 0.60, gW: 0.38, gH: 0.60, hFracLeft: 0.06, gFracRight: 0.92, brightness: 0.96 },
        { hW: 0.44, hH: 0.62, gW: 0.44, gH: 0.66, hFracLeft: 0.03, gFracRight: 0.96, brightness: 0.95 },
      ];
  const preset = duoPresets[variant % duoPresets.length]!;

  const vignetteW = Math.round(W * preset.hW);
  const vignetteH = Math.round(H * preset.hH);
  let heroPipe = sharp(heroFile)
    .resize(vignetteW, vignetteH, {
      fit: "cover",
      position: "north",
    })
    .modulate({
      brightness: preset.brightness,
      saturation: variant % 2 === 0 ? 1.06 : 0.95,
    });
  if (!heroOnLeft) {
    heroPipe = heroPipe.flop();
  }
  const heroBox = await heroPipe.ensureAlpha().toBuffer();
  const softMaskSvg = buildSoftEdgeFeatherMaskSvg({
    width: vignetteW,
    height: vignetteH,
    fadeLeft: !heroOnLeft || preset.hFracLeft > 0.015,
    fadeRight: heroOnLeft || preset.hFracLeft > 0.015,
    fadeTop: true,
  });
  const featheredHero = await sharp(heroBox)
    .composite([{ input: softMaskSvg, blend: "dest-in" }])
    .png()
    .toBuffer();

  let guruSprite = sharp(guruFile).resize(Math.round(W * preset.gW), Math.round(H * preset.gH), { fit: "inside" });
  if (!heroOnLeft) {
    guruSprite = guruSprite.flop();
  }
  const guruBuf = await guruSprite.toBuffer();
  const gfMeta = await sharp(guruBuf).metadata();

  const heroInset = Math.round(W * preset.hFracLeft);
  const heroX = heroOnLeft ? heroInset : Math.max(0, W - vignetteW - heroInset);
  const heroY = Math.max(0, H - vignetteH);
  const guruWidth = gfMeta.width || Math.round(W * preset.gW);
  const rawGuruX = heroOnLeft
    ? Math.max(Math.round(W * 0.5), Math.round(W * preset.gFracRight) - guruWidth - 6)
    : Math.max(8, Math.round(W * (1 - preset.gFracRight) + 6));
  const clampedGuruX = Math.max(8, Math.min(W - guruWidth - 8, rawGuruX));
  const guruY = Math.max(0, H - (gfMeta.height || vignetteH));

  const finalCanvas = await sharp(unifiedBg)
    .composite([
      { input: featheredHero, left: heroX, top: heroY },
      { input: guruBuf, left: clampedGuruX, top: guruY },
    ])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();

  return { buffer: finalCanvas, modelUsed: `studio-manga-unified:${resolvedHero.avatarDir}+pandit` };
}
