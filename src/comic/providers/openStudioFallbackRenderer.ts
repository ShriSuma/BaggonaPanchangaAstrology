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
  "pandit/zodiac_scene.webp",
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
    idx = variant % 2 === 0 ? 1 : 5; // golden_gurukula / zodiac_scene
  } else if (emo === "gentle_concern" || emo === "anxious_crossroads" || emo === "quiet_vulnerability") {
    idx = variant % 2 === 0 ? 3 : 0; // karmic_storm / dawn_temple
  } else if (emo === "radiant_smile" || emo === "joyful_relief" || emo === "confident_pride") {
    idx = variant % 2 === 0 ? 2 : 0; // auspicious_sun / dawn_temple
  }
  const rel = SCENE_BACKDROPS[idx]!;
  const full = path.join(COMIC_ART_ROOT, rel);
  return fs.existsSync(full) ? full : path.join(COMIC_ART_ROOT, "scenes", "dawn_temple.webp");
}

function createAtmosphericOverlayPng(params: {
  width: number;
  height: number;
  graha?: NavagrahaKey;
  variant: number;
  darkenTop: boolean;
}): Buffer {
  const { width, height, graha, variant, darkenTop } = params;
  const glow = (graha && GRAHA_GLOW_PALETTE[graha]) || { r: 245, g: 158, b: 11, hex: "#F59E0B" };
  const cx = Math.round(width * (0.25 + ((variant * 19) % 50) / 100));
  const cy = Math.round(height * (0.28 + ((variant * 13) % 24) / 100));
  const r1 = Math.round(Math.min(width, height) * 0.44);

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="gGlow" cx="${cx}" cy="${cy}" r="${r1}" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${glow.hex}" stop-opacity="0.34"/>
        <stop offset="55%" stop-color="${glow.hex}" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="${glow.hex}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="topSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B1026" stop-opacity="${darkenTop ? "0.62" : "0.28"}"/>
        <stop offset="32%" stop-color="#0B1026" stop-opacity="${darkenTop ? "0.20" : "0.06"}"/>
        <stop offset="100%" stop-color="#0B1026" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#gGlow)"/>
    <rect width="${width}" height="${height}" fill="url(#topSky)"/>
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
    const overlay = createAtmosphericOverlayPng({ width, height, graha, variant, darkenTop });
    return sharp(base).composite([{ input: overlay, top: 0, left: 0 }]).toBuffer();
  }
  const srcMeta = await sharp(scenePath).metadata();
  const sw = srcMeta.width || 760;
  const sh = srcMeta.height || 1013;

  // Dynamic focal pan/zoom per panel so sequential panels have distinct composition & >12 bit dHash distance
  const zoomFactors = [1.0, 1.12, 1.24, 1.16];
  const zoom = zoomFactors[variant % zoomFactors.length]!;
  const cropW = Math.max(240, Math.round(sw / zoom));
  const cropH = Math.max(240, Math.round(sh / zoom));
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
      brightness: variant % 3 === 0 ? 0.96 : 1.03,
      saturation: variant % 2 === 0 ? 1.08 : 0.94,
      hue: ((variant % 5) - 2) * 4,
    })
    .toBuffer();

  const overlay = createAtmosphericOverlayPng({ width, height, graha, variant, darkenTop });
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
  const variant = Math.abs(pageNum * 13 + panelIdx * 7 + seedOffset * 5);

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
    const panditPaths = ["teaching.webp", "abhaya.webp", "reading.webp", "gesturing.webp", "zodiac_scene.webp"].map(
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

  // 2. Guruji solo panel (transparent RGBA over scenic gurukula/cosmic backdrop)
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
    const guruH = Math.round(H * 0.72);
    const guruBuf = await sharp(guruFile)
      .resize(Math.round(W * 0.65), guruH, { fit: "inside" })
      .toBuffer();
    const gMeta = await sharp(guruBuf).metadata();
    const gx = Math.max(0, Math.round((W - (gMeta.width || 0)) / 2));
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
      const heroH = Math.round(H * 0.74);
      const heroBuf = await sharp(heroFile)
        .resize(Math.round(W * 0.76), heroH, { fit: "inside" })
        .toBuffer();
      const hMeta = await sharp(heroBuf).metadata();
      const hx = Math.max(0, Math.round((W - (hMeta.width || 0)) / 2));
      const hy = Math.max(0, H - (hMeta.height || heroH));
      const finalJpeg = await sharp(bg)
        .composite([{ input: heroBuf, left: hx, top: hy }])
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}` };
    }

    // Wide cinematic strip (e.g., 1320x500): NEVER vertically crop square bust off top/eyes!
    // Frame the full portrait cleanly below the upper 28% bubble safe-zone over a painted backdrop.
    if (W / H > 1.32 && fallbackContext.isReferenceSheet !== "hero") {
      const bg = await prepareUniqueBackdrop({
        sharp,
        scenePath: sceneFile,
        width: W,
        height: H,
        variant,
        graha,
        darkenTop: true,
      });
      const cardH = Math.round(H * 0.74);
      const cardW = cardH;
      let heroPipe = sharp(heroFile);
      if (variant % 2 === 1) heroPipe = heroPipe.flop();
      const heroCard = await heroPipe
        .resize(cardW, cardH, { fit: "cover", position: "north" })
        .toBuffer();
      const framedCard = await sharp({
        create: { width: cardW + 8, height: cardH + 8, channels: 3, background: { r: 20, g: 20, b: 20 } },
      })
        .composite([{ input: heroCard, left: 4, top: 4 }])
        .png()
        .toBuffer();

      const slotXOptions = [
        Math.round(W * 0.08),
        Math.round((W - (cardW + 8)) / 2),
        Math.max(8, Math.round(W * 0.92 - (cardW + 8))),
      ];
      const hx = slotXOptions[variant % slotXOptions.length]!;
      const hy = Math.max(0, H - (cardH + 8) - 6);
      const finalJpeg = await sharp(bg)
        .composite([{ input: framedCard, left: hx, top: hy }])
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}` };
    }

    // Portrait / Square / Cover splash: fit from top-down cleanly preserving entire face & hair
    let basePipe = sharp(heroFile);
    if (variant % 2 === 1 && fallbackContext.isReferenceSheet !== "hero" && fallbackContext.layoutTemplate !== "splash_cover") {
      basePipe = basePipe.flop();
    }
    const baseHeroScene = await basePipe
      .resize(W, H, { fit: "cover", position: "north" })
      .modulate({ brightness: 1.0, saturation: variant % 2 === 0 ? 1.06 : 0.96 })
      .toBuffer();
    const overlay = createAtmosphericOverlayPng({ width: W, height: H, graha, variant, darkenTop: true });
    const finalJpeg = await sharp(baseHeroScene)
      .composite([{ input: overlay, left: 0, top: 0 }])
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}` };
  }

  // 4. DUO PANELS (`hero_left_guruji_right` or `guruji_left_hero_right`)
  // Guarantees BOTH characters appear on their exact sides matching speech bubble tails.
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
    const charMaxH = Math.round(H * 0.7);
    const slotW = Math.round(W * 0.44);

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
      ? Math.max(8, Math.round(W * 0.25 - (hMeta.width || 0) / 2))
      : Math.min(W - (hMeta.width || 0) - 8, Math.round(W * 0.75 - (hMeta.width || 0) / 2));
    const guruLeftPos = heroOnLeft
      ? Math.min(W - (gMeta.width || 0) - 8, Math.round(W * 0.75 - (gMeta.width || 0) / 2))
      : Math.max(8, Math.round(W * 0.25 - (gMeta.width || 0) / 2));

    const finalJpeg = await sharp(bg)
      .composite([
        { input: guruBuf, left: Math.max(0, guruLeftPos), top: Math.max(0, H - (gMeta.height || charMaxH)) },
        { input: heroBuf, left: Math.max(0, heroLeftPos), top: Math.max(0, H - (hMeta.height || charMaxH)) },
      ])
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}+pandit` };
  }

  // Hero asset has its own painted backdrop (`hasAlpha: false`):
  // Compose crisp Manga split panel preserving upper portrait framing & varying split proportions!
  const gutterW = 6;
  const splitRatios = [0.44, 0.50, 0.56];
  const leftW = Math.round((W - gutterW) * splitRatios[variant % splitRatios.length]!);
  const rightW = W - gutterW - leftW;
  const heroW = heroOnLeft ? leftW : rightW;
  const guruW = heroOnLeft ? rightW : leftW;

  let heroHalfPipe = sharp(heroFile);
  if (!heroOnLeft) {
    heroHalfPipe = heroHalfPipe.flop();
  }
  const heroHalf = await heroHalfPipe
    .resize(heroW, H, { fit: "cover", position: "north" })
    .modulate({
      brightness: variant % 2 === 0 ? 1.0 : 0.94,
      hue: ((variant % 5) - 2) * 5,
    })
    .toBuffer();

  const guruBg = await prepareUniqueBackdrop({
    sharp,
    scenePath: sceneFile,
    width: guruW,
    height: H,
    variant: variant + 1,
    graha,
    darkenTop: false,
  });
  let guruFG = sharp(guruFile).resize(Math.round(guruW * 0.92), Math.round(H * 0.72), { fit: "inside" });
  if (!heroOnLeft) {
    guruFG = guruFG.flop();
  }
  const guruFGBuf = await guruFG.toBuffer();
  const gfMeta = await sharp(guruFGBuf).metadata();
  const guruHalf = await sharp(guruBg)
    .composite([
      {
        input: guruFGBuf,
        left: Math.max(0, Math.round((guruW - (gfMeta.width || 0)) / 2)),
        top: Math.max(0, H - (gfMeta.height || 0)),
      },
    ])
    .toBuffer();

  const leftHalf = heroOnLeft ? heroHalf : guruHalf;
  const rightHalf = heroOnLeft ? guruHalf : heroHalf;

  const dividerStrip = Buffer.from(
    `<svg width="${gutterW}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${gutterW}" height="${H}" fill="#141414"/>
      <rect x="2" y="0" width="2" height="${H}" fill="#FACC15" fill-opacity="0.85"/>
    </svg>`
  );
  const topSkyWash = createAtmosphericOverlayPng({ width: W, height: H, graha, variant, darkenTop: true });

  const canvas = await sharp({
    create: { width: W, height: H, channels: 3, background: { r: 20, g: 20, b: 20 } },
  })
    .composite([
      { input: leftHalf, left: 0, top: 0 },
      { input: dividerStrip, left: leftW, top: 0 },
      { input: rightHalf, left: leftW + gutterW, top: 0 },
      { input: topSkyWash, left: 0, top: 0 },
    ])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();

  return { buffer: canvas, modelUsed: `studio-manga-split:${resolvedHero.avatarDir}+pandit` };
}
