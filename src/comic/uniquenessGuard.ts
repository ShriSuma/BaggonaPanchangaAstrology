import crypto from "node:crypto";
import type { CameraShot, ComicBookScript, ComicPanel } from "./schemas";
import { loadOptionalSharp } from "./security/optionalSharp";

export interface PanelBufferEntry {
  panelKey: string;
  pageNumber: number;
  panel: ComicPanel;
  buffer: Buffer;
  sha256: string;
  dHash64: bigint;
}

export interface UniquenessAuditReport {
  generationRunId: string;
  totalPanelsChecked: number;
  uniqueSha256Count: number;
  duplicateImageCount: number;
  initialCollisions: number;
  regenerationsPerformed: number;
  perceptualNearCloneCollisions: number;
  minHammingDistance: number;
  coverVsInteriorMinDistance: number;
  collisionDetails: string[];
}

export function computePanelSha256(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

/**
 * Computes a fast 64-bit difference hash (9x8 grayscale dHash) via Sharp
 * for perceptual near-clone detection across all panels in the book.
 */
export async function computePanelDHash64(buf: Buffer): Promise<bigint> {
  const sharp = await loadOptionalSharp();
  if (!sharp) {
    // Pure-Node fallback perceptual byte-gradient hash when sharp is unavailable on Lambda
    const body = buf.length > 64 ? buf.subarray(32) : buf;
    const step = Math.max(1, Math.floor(body.length / 72));
    let hash = 0n;
    for (let i = 0; i < 64; i += 1) {
      const a = body[(i * step) % body.length] ?? 0;
      const b = body[((i + 1) * step) % body.length] ?? 0;
      if (a > b) hash |= 1n << BigInt(i);
    }
    return hash;
  }

  const { data } = await sharp(buf)
    .grayscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let hash = 0n;
  let bit = 0n;
  for (let y = 0; y < 8; y += 1) {
    const rowOffset = y * 9;
    for (let x = 0; x < 8; x += 1) {
      const left = data[rowOffset + x] ?? 0;
      const right = data[rowOffset + x + 1] ?? 0;
      if (left > right) {
        hash |= 1n << bit;
      }
      bit += 1n;
    }
  }
  return hash;
}

export function hammingDistance64(a: bigint, b: bigint): number {
  let diff = a ^ b;
  let dist = 0;
  while (diff > 0n) {
    diff &= diff - 1n;
    dist += 1;
  }
  return dist;
}

const OVERRIDE_CAMERA_CYCLE: CameraShot[] = [
  "birds_eye_cosmic",
  "dramatic_low_angle",
  "over_the_shoulder",
  "split_screen_duality",
  "extreme_closeup_eyes",
  "wide_establishing",
];

function chooseContrastingCameraShot(current: CameraShot, retryIdx: number): CameraShot {
  const start = OVERRIDE_CAMERA_CYCLE.indexOf(current);
  const idx = ((start === -1 ? 0 : start) + retryIdx + 1) % OVERRIDE_CAMERA_CYCLE.length;
  return OVERRIDE_CAMERA_CYCLE[idx]!;
}

/**
 * Inspects every generated panel in `bufferMap`, detects BOTH exact SHA-256 duplicates
 * and perceptual dHash near-clones (`hammingDistance <= maxHammingThreshold`), and
 * automatically triggers panel regeneration with a forced Camera & Composition Override.
 */
export async function verifyAndAutoHealBookUniqueness(params: {
  generationRunId: string;
  script: ComicBookScript;
  bufferMap: Map<string, Buffer>;
  pageFilter?: number[];
  maxRetries?: number;
  maxHammingThreshold?: number;
  regeneratePanel: (args: {
    pageNumber: number;
    panel: ComicPanel;
    retryIndex: number;
    cameraShotOverride: CameraShot;
    compositionDirective: string;
  }) => Promise<Buffer>;
}): Promise<UniquenessAuditReport> {
  const {
    generationRunId,
    script,
    bufferMap,
    pageFilter,
    maxRetries = 2,
    maxHammingThreshold = 12,
    regeneratePanel,
  } = params;

  const targetPages =
    pageFilter && pageFilter.length > 0
      ? script.pages.filter((p) => pageFilter.includes(p.pageNumber))
      : script.pages;

  const orderedEntries: PanelBufferEntry[] = [];
  for (const page of targetPages) {
    for (const panel of page.panels) {
      const panelKey = `${generationRunId}_p${page.pageNumber}_panel${panel.panelIndex}`;
      const buf = bufferMap.get(panelKey);
      if (!buf || buf.length === 0) {
        throw new Error(`Missing isolated panel buffer for ${panelKey}`);
      }
      orderedEntries.push({
        panelKey,
        pageNumber: page.pageNumber,
        panel,
        buffer: buf,
        sha256: computePanelSha256(buf),
        dHash64: await computePanelDHash64(buf),
      });
    }
  }

  const measureCollisions = () => {
    const shaSeen = new Map<string, PanelBufferEntry>();
    let duplicateCount = 0;
    let minDist = 64;
    let coverMinDist = 64;
    const nearCloneTargets = new Map<number, string>(); // index in orderedEntries -> reason

    for (let i = 0; i < orderedEntries.length; i += 1) {
      const entryA = orderedEntries[i]!;
      const prevExact = shaSeen.get(entryA.sha256);
      if (prevExact) {
        duplicateCount += 1;
        nearCloneTargets.set(
          i,
          `Exact SHA-256 duplicate of Page ${prevExact.pageNumber} panel ${prevExact.panel.panelId}`
        );
      } else {
        shaSeen.set(entryA.sha256, entryA);
      }

      for (let j = i + 1; j < orderedEntries.length; j += 1) {
        const entryB = orderedEntries[j]!;
        const dist = hammingDistance64(entryA.dHash64, entryB.dHash64);
        if (dist < minDist) minDist = dist;
        if (entryA.pageNumber === 1 && entryB.pageNumber > 1 && dist < coverMinDist) {
          coverMinDist = dist;
        }
        if (dist <= maxHammingThreshold && !nearCloneTargets.has(j)) {
          nearCloneTargets.set(
            j,
            `Near-clone dHash Hamming=${dist} against Page ${entryA.pageNumber} (${entryA.panel.panelId})`
          );
        }
      }
    }

    return {
      duplicateCount,
      minDist: orderedEntries.length > 1 ? minDist : 64,
      coverMinDist: orderedEntries.some((e) => e.pageNumber === 1) && orderedEntries.length > 1 ? coverMinDist : 64,
      nearCloneTargets,
    };
  };

  let baseline = measureCollisions();
  const initialCollisions = baseline.nearCloneTargets.size;
  let regenerationsPerformed = 0;

  for (let retry = 1; retry <= maxRetries && baseline.nearCloneTargets.size > 0; retry += 1) {
    for (const [idx, reason] of Array.from(baseline.nearCloneTargets.entries())) {
      const target = orderedEntries[idx]!;
      const overrideShot = chooseContrastingCameraShot(target.panel.cameraShot, retry + idx);
      const compositionDirective =
        `COMPLETELY DIFFERENT composition, pose, camera framing (${overrideShot}), horizontal orientation, and cosmic lighting mood from all previous shots. Collision avoided: ${reason}`;

      target.panel.cameraShot = overrideShot;
      const newBuf = await regeneratePanel({
        pageNumber: target.pageNumber,
        panel: target.panel,
        retryIndex: retry,
        cameraShotOverride: overrideShot,
        compositionDirective,
      });

      target.buffer = newBuf;
      target.sha256 = computePanelSha256(newBuf);
      target.dHash64 = await computePanelDHash64(newBuf);
      bufferMap.set(target.panelKey, newBuf);
      target.panel.artImageDataUrl = `data:image/jpeg;base64,${newBuf.toString("base64")}`;
      regenerationsPerformed += 1;
    }

    baseline = measureCollisions();
  }

  const finalCheck = measureCollisions();
  const collisionDetails = Array.from(finalCheck.nearCloneTargets.entries()).map(
    ([idx, reason]) => `${orderedEntries[idx]!.panelKey}: ${reason}`
  );

  if (finalCheck.duplicateCount > 0) {
    throw new Error(
      `Zero-duplicate contract violated: ${finalCheck.duplicateCount} exact duplicate buffer(s): ${collisionDetails.join("; ")}`
    );
  }

  return {
    generationRunId,
    totalPanelsChecked: orderedEntries.length,
    uniqueSha256Count: new Set(orderedEntries.map((e) => e.sha256)).size,
    duplicateImageCount: finalCheck.duplicateCount,
    initialCollisions,
    regenerationsPerformed,
    perceptualNearCloneCollisions: finalCheck.nearCloneTargets.size,
    minHammingDistance: finalCheck.minDist,
    coverVsInteriorMinDistance: finalCheck.coverMinDist,
    collisionDetails,
  };
}
