import { LOCKED_MASTER_ART_STYLE_PROMPT } from "./characterDna";
import {
  generateImageWithFailover,
  type ImageProviderId,
} from "./providers/imageRouter";
import type { CharacterDNA } from "./schemas";
import type { UserPiiProfile } from "./security/piiScrubber";

export interface GeneratedReferenceSheet {
  role: "hero" | "guruji";
  buffer: Buffer;
  mimeType: "image/jpeg";
  dataUrl: string;
  source: ImageProviderId | "gemini-image" | "huggingface-flux";
}

export interface MasterReferenceBundle {
  heroRef: GeneratedReferenceSheet;
  guruRef: GeneratedReferenceSheet;
  imageModelUsed: string;
  providerUsed: ImageProviderId;
}

/**
 * Generates unified comic artwork through the Multi-Provider Failover Image Router
 * (Local -> Cloudflare FLUX/SDXL -> Optional Gemini Image -> HF Router -> AI Horde).
 * Strictly zero sprite-paste cutouts, zero SVG fallbacks, zero PII leakage.
 */
export async function callGeminiImageWithRetry(params: {
  prompt: string;
  referenceImages?: Array<{ buffer: Buffer; mimeType: string }>;
  aspectRatio?: "1:1" | "3:4" | "4:3" | "16:9" | "9:16";
  characterDna?: CharacterDNA;
  userPiiProfile?: UserPiiProfile;
  seedOffset?: number;
  targetWidth?: number;
  targetHeight?: number;
  apiKey?: string;
  hfToken?: string;
}): Promise<{ buffer: Buffer; modelUsed: string; source: ImageProviderId }> {
  const gen = await generateImageWithFailover({
    prompt: params.prompt,
    aspectRatio: params.aspectRatio || "1:1",
    targetWidth: params.targetWidth || 768,
    targetHeight: params.targetHeight || 768,
    characterDna: params.characterDna,
    userPiiProfile: params.userPiiProfile,
    seedOffset: params.seedOffset,
    referenceImages: params.referenceImages,
    apiKey: params.apiKey,
    hfToken: params.hfToken,
  });

  return {
    buffer: gen.buffer,
    modelUsed: gen.modelUsed,
    source: gen.providerId,
  };
}

/**
 * Generates Hero Master Reference Sheet and Guruji Master Reference Sheet
 * via Multi-Provider Failover AI generation before interior comic pages are rendered.
 */
export async function generateMasterReferenceSheets(params: {
  dna: CharacterDNA;
  userPiiProfile?: UserPiiProfile;
  apiKey?: string;
  hfToken?: string;
}): Promise<MasterReferenceBundle> {
  const heroSheetPrompt = [
    LOCKED_MASTER_ART_STYLE_PROMPT,
    `Create a clean Character Reference Sheet (front 3/4 portrait + waist-up hero stance + close-up expression) of ONE protagonist:`,
    params.dna.heroVisualDescription,
    `Warm golden-hour Indian heritage backdrop. Keep face, exact age (${Math.round(params.dna.ageYears)} years old), gender (${params.dna.gender}), hair, and attire crystal-clear and consistent for downstream comic panels.`,
  ].join(" ");

  const guruSheetPrompt = [
    LOCKED_MASTER_ART_STYLE_PROMPT,
    `Create a clean Character Reference Sheet (warm serene 3/4 portrait + teaching gesture with palm-leaf manuscript) of ONE mentor sage:`,
    params.dna.gurujiVisualDescription,
    `Set inside a peaceful sunlit wooden Vedic gurukula study. Keep face, silver beard, tilak, rudraksha mala, and cream-and-gold angavastram crisp and unmistakable.`,
  ].join(" ");

  const [heroGen, guruGen] = await Promise.all([
    generateImageWithFailover({
      prompt: heroSheetPrompt,
      aspectRatio: "1:1",
      targetWidth: 768,
      targetHeight: 768,
      characterDna: params.dna,
      userPiiProfile: params.userPiiProfile,
      seedOffset: 0,
      apiKey: params.apiKey,
      hfToken: params.hfToken,
      fallbackContext: {
        isReferenceSheet: "hero",
        subjectLayout: "hero_center",
        heroEmotion: "confident_pride",
        pageNumber: 0,
        panelIndex: 0,
      },
    }),
    generateImageWithFailover({
      prompt: guruSheetPrompt,
      aspectRatio: "1:1",
      targetWidth: 768,
      targetHeight: 768,
      characterDna: params.dna,
      userPiiProfile: params.userPiiProfile,
      seedOffset: 1,
      apiKey: params.apiKey,
      hfToken: params.hfToken,
      fallbackContext: {
        isReferenceSheet: "guruji",
        subjectLayout: "guruji_center",
        gurujiEmotion: "warm_compassion",
        pageNumber: 0,
        panelIndex: 1,
      },
    }),
  ]);

  return {
    heroRef: {
      role: "hero",
      buffer: heroGen.buffer,
      mimeType: "image/jpeg",
      dataUrl: `data:image/jpeg;base64,${heroGen.buffer.toString("base64")}`,
      source: heroGen.providerId,
    },
    guruRef: {
      role: "guruji",
      buffer: guruGen.buffer,
      mimeType: "image/jpeg",
      dataUrl: `data:image/jpeg;base64,${guruGen.buffer.toString("base64")}`,
      source: guruGen.providerId,
    },
    imageModelUsed: heroGen.modelUsed,
    providerUsed: heroGen.providerId,
  };
}
