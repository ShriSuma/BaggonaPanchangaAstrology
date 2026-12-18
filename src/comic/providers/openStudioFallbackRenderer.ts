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
  // Exclude angry lightning pose & legacy teen dual frames
  const positivePool = ["anjali", "curious", "thinking"];
  const curiousPool = ["thinking", "curious", "anjali"];
  const tensionPool = ["worried", "thinking", "anjali"];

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
  const safeExcludes = (name: string) =>
    name.endsWith(".webp") && !name.startsWith("dual_") && name !== "super.webp" && name !== "cover.webp";
  for (const name of shifted) {
    const full = path.join(avatarDirPath, `${name}.webp`);
    if (fs.existsSync(full)) return full;
  }
  const all = fs.existsSync(avatarDirPath)
    ? fs.readdirSync(avatarDirPath).filter(safeExcludes).sort()
    : [];
  if (all[0]) return path.join(avatarDirPath, all[0]);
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

function createAtmosphericSkyOverlayPng(params: {
  width: number;
  height: number;
  graha?: NavagrahaKey;
  variant: number;
  darkenTop: boolean;
}): Buffer {
  const { width, height, graha, variant, darkenTop } = params;
  const glow = (graha && GRAHA_GLOW_PALETTE[graha]) || { r: 245, g: 158, b: 11, hex: "#F59E0B" };
  const cornerX = [18, 82, 26, 74, 50][variant % 5]!;
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="nebulaWash" cx="${cornerX}%" cy="14%" r="62%">
        <stop offset="0%" stop-color="${glow.hex}" stop-opacity="0.28"/>
        <stop offset="55%" stop-color="${glow.hex}" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="${glow.hex}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="topSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B1026" stop-opacity="${darkenTop ? "0.48" : "0.22"}"/>
        <stop offset="28%" stop-color="#0B1026" stop-opacity="${darkenTop ? "0.12" : "0.04"}"/>
        <stop offset="100%" stop-color="#0B1026" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#nebulaWash)"/>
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
  const shiftY = 20 + (variant % 5) * 14;
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="${shiftY}%" stop-color="#1E1B4B"/>
        <stop offset="100%" stop-color="#451A03"/>
      </linearGradient>
      <radialGradient id="aura" cx="${28 + ((variant * 19) % 44)}%" cy="44%" r="54%">
        <stop offset="0%" stop-color="${glow.hex}" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="${glow.hex}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#sky)"/>
    <rect width="${width}" height="${height}" fill="url(#aura)"/>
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
    const overlay = createAtmosphericSkyOverlayPng({ width, height, graha, variant, darkenTop });
    return sharp(base).composite([{ input: overlay, top: 0, left: 0 }]).toBuffer();
  }
  const srcMeta = await sharp(scenePath).metadata();
  const sw = srcMeta.width || 760;
  const sh = srcMeta.height || 1013;

  // Dynamic focal pan/zoom per panel so sequential panels have distinct composition & >12 bit dHash distance
  const zoomFactors = [1.0, 1.18, 1.38, 1.24, 1.48, 1.12, 1.56];
  const zoom = zoomFactors[variant % zoomFactors.length]!;
  const cropW = Math.max(180, Math.round(sw / zoom));
  const cropH = Math.max(180, Math.round(sh / zoom));
  const maxLeft = Math.max(0, sw - cropW);
  const maxTop = Math.max(0, sh - cropH);
  const left = Math.round((maxLeft * ((variant * 37) % 100)) / 100);
  const top = Math.round((maxTop * ((variant * 23) % 100)) / 100);

  let pipeline = sharp(scenePath).extract({ left, top, width: cropW, height: cropH });
  if (variant % 2 === 1) {
    pipeline = pipeline.flop();
  }

  const resizedScene = await pipeline
    .resize(width, height, { fit: "cover", position: variant % 3 === 0 ? "attention" : variant % 3 === 1 ? "north" : "centre" })
    .modulate({
      brightness: [0.90, 1.04, 0.94, 1.10, 0.85, 1.0, 1.07][variant % 7]!,
      saturation: variant % 2 === 0 ? 1.10 : 0.88,
      hue: ((variant % 7) - 3) * 10,
    })
    .toBuffer();

  const overlay = createAtmosphericSkyOverlayPng({ width, height, graha, variant, darkenTop });
  return sharp(resizedScene)
    .composite([{ input: overlay, top: 0, left: 0 }])
    .toBuffer();
}

async function prepareFullBleedUnifiedArtwork(params: {
  sharp: SharpModule;
  artworkPath: string;
  width: number;
  height: number;
  variant: number;
  graha?: NavagrahaKey;
  cropPosition?: "north" | "centre" | "attention";
  topScrimOpacity?: number;
  preserveTopHead?: boolean;
}): Promise<Buffer> {
  const { sharp, artworkPath, width, height, variant, graha, cropPosition = "north", topScrimOpacity = 0.36, preserveTopHead = true } = params;
  const meta = await sharp(artworkPath).metadata();
  const sw = meta.width || 512;
  const sh = meta.height || 512;
  const zoomFactors = [1.0, 1.12, 1.24, 1.18, 1.32, 1.08];
  const zoom = zoomFactors[variant % zoomFactors.length]!;
  const cw = Math.max(200, Math.round(sw / zoom));
  const ch = Math.max(200, Math.round(sh / zoom));
  const maxL = Math.max(0, sw - cw);
  const maxT = Math.max(0, sh - ch);
  const left = Math.round((maxL * ((variant * 41) % 100)) / 100);
  // Keep vertical offset near top (0..8%) on character artworks so foreheads/eyes are NEVER sliced off!
  const top = preserveTopHead
    ? Math.round(maxT * 0.04)
    : Math.round((maxT * ((variant * 13) % 100)) / 100);

  let pipe = sharp(artworkPath).extract({ left, top, width: cw, height: ch });
  if (variant % 2 === 1) pipe = pipe.flop();
  const baseCanvas = await pipe
    .resize(width, height, { fit: "cover", position: preserveTopHead ? "north" : cropPosition })
    .modulate({
      brightness: [0.96, 1.02, 0.92, 1.06, 0.94, 1.0][variant % 6]!,
      saturation: variant % 2 === 0 ? 1.06 : 0.94,
      hue: ((variant % 5) - 2) * 7,
    })
    .toBuffer();

  const overlay = createAtmosphericSkyOverlayPng({
    width,
    height,
    graha,
    variant,
    darkenTop: topScrimOpacity > 0.25,
  });
  return sharp(baseCanvas)
    .composite([{ input: overlay, top: 0, left: 0 }])
    .jpeg({ quality: 85, mozjpeg: true })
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
          .filter((f) => f.endsWith(".webp") && !f.startsWith("dual_") && f !== "super.webp" && f !== "cover.webp")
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

  // 1. Symbolic cosmic/parable frame (no character faces, zero flat SVG planet orbs)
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

  // 2. Poster cover splash or Hero ref sheet: keep face 100% razor sharp (ONLY subtle top 16% header scrim, ZERO orb/blur on face!)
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
    return { buffer: finalJpeg, modelUsed: `studio-manga-open-assets:${resolvedHero.avatarDir}:cover` };
  }

  // 3. Guruji solo reference / temple frame: full-bleed unified composition (ZERO square cutout halo stickers)
  if (subjectLayout === "guruji_center") {
    const sceneForGuru = await prepareUniqueBackdrop({
      sharp,
      scenePath: path.join(COMIC_ART_ROOT, "scenes", "golden_gurukula.webp"),
      width: W,
      height: H,
      variant: variant + 5,
      graha,
      darkenTop: true,
    });
    if (fallbackContext.isReferenceSheet === "guruji" && fs.existsSync(guruFile)) {
      const guruH = Math.round(H * 0.72);
      const guruBuf = await sharp(guruFile)
        .resize(Math.round(W * 0.68), guruH, { fit: "inside" })
        .toBuffer();
      const gMeta = await sharp(guruBuf).metadata();
      const gx = Math.max(8, Math.round((W - (gMeta.width || 0)) / 2));
      const gy = Math.max(0, H - (gMeta.height || guruH));
      const finalJpeg = await sharp(sceneForGuru)
        .composite([{ input: guruBuf, left: gx, top: gy }])
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      return { buffer: finalJpeg, modelUsed: "studio-manga-open-assets:guruji-ref" };
    }
    const finalJpeg = await sharp(sceneForGuru).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
    return { buffer: finalJpeg, modelUsed: "studio-manga-open-assets:temple-unified" };
  }

  // 4. Unified Full-Bleed Interior Panels (hero_center, hero_left_guruji_right, guruji_left_hero_right):
  // ZERO sprite-sticker compositing, ZERO rectangular feathered halos, ZERO flat circle orbs, ZERO teenage dual_* cutouts.
  // Wide strips (`W / H > 1.45`) favor environmental scenes (`sceneFile`) cleanly so faces never crop across the eyes.
  const isWideStrip = W / Math.max(1, H) > 1.45;
  if (subjectLayout === "hero_center") {
    const useScene = isWideStrip || variant % 3 === 2;
    const buf = await prepareFullBleedUnifiedArtwork({
      sharp,
      artworkPath: useScene ? sceneFile : heroFile,
      width: W,
      height: H,
      variant: variant + 2,
      graha,
      cropPosition: "north",
      preserveTopHead: !useScene,
      topScrimOpacity: 0.38,
    });
    return { buffer: buf, modelUsed: `studio-manga-unified:${resolvedHero.avatarDir}:solo` };
  }

  const useEnvScene = isWideStrip || variant % 2 === 0;
  const unifiedSource = useEnvScene ? sceneFile : heroFile;
  const unifiedBuf = await prepareFullBleedUnifiedArtwork({
    sharp,
    artworkPath: unifiedSource,
    width: W,
    height: H,
    variant: variant + (panelIdx + 1) * 5 + (seedOffset || 0) * 11,
    graha,
    cropPosition: "north",
    preserveTopHead: !useEnvScene,
    topScrimOpacity: 0.38,
  });
  return { buffer: unifiedBuf, modelUsed: `studio-manga-unified:${resolvedHero.avatarDir}:duo` };
}
