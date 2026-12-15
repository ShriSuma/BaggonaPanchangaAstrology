/**
 * Story Narration -> Comic Book Converter Adapter.
 *
 * Converts astrological narratives (future predictions, life chapters, transit
 * stories) into structured multi-page `ComicBookSpec` objects ready for
 * `ComicBookViewer`.
 *
 * Supports:
 *  1. 100% offline deterministic segmentation (zero API quota usage)
 *  2. Optional Gemini enhancement strictly using `gemini-3.5-flash-lite`
 *     via `src/core/GeminiEngine.ts` per `baggona-astrology-master` rules.
 */

import { askGemini } from "../../core/GeminiEngine";
import { selectComicLayout } from "./comicLayouts";
import type {
  ComicBookSpec,
  ComicCastId,
  ComicEmotion,
  ComicLanguage,
  ComicPageSpec,
  ComicPanelSpec,
  ComicPose,
  ComicSceneTheme,
} from "./types";

export interface StoryToComicInput {
  title: string;
  subtitle?: string;
  narration: string | string[];
  language: ComicLanguage;
  seekerName?: string;
  seekerGender?: "M" | "F";
  rashiLabel?: string;
  nakshatraLabel?: string;
  panelsPerPage?: 3 | 4 | 6;
}

const POSITIVE_KEYWORDS = [
  "auspicious", "success", "bless", "fortune", "growth", "jupiter", "guru",
  "wealth", "harmony", "victory", "shine", "yoga", "raja", "good",
  "ಶುಭ", "ಯಶಸ್ಸು", "ಲಾಭ", "ಗುರು", "ಅನುಕೂಲ", "ಶ್ರೇಯಸ್ಸು", "ಸಂತೋಷ",
  "शुभ", "सफलता", "लाभ", "गुरु", "వృద్ధి", "శుభ", "வெற்றி", "ശുഭം",
];

const CAUTION_KEYWORDS = [
  "caution", "careful", "saturn", "shani", "rahu", "ketu", "obstacle",
  "delay", "challenge", "remedy", "patience", "stress", "dosha", "alert",
  "ಜಾಗರೂಕ", "ಶನಿ", "ರಾಹು", "ಕೇತು", "ದೋಷ", "ತಡೆ", "ಸವಾಲು", "ಪರಿಹಾರ",
  "सावधान", "शनि", "दोष", "జాగ్రత్త", "கவனம்", "ജാഗ്രത",
];

function inferBeatMood(text: string): {
  emotion: ComicEmotion;
  pose: ComicPose;
  scene: ComicSceneTheme;
  sfxBadge?: string;
} {
  const lower = text.toLowerCase();
  const hasCaution = CAUTION_KEYWORDS.some((kw) => lower.includes(kw));
  const hasPositive = POSITIVE_KEYWORDS.some((kw) => lower.includes(kw));

  if (hasCaution && !hasPositive) {
    return {
      emotion: "worried",
      pose: "thinking",
      scene: "karmic-storm",
      sfxBadge: "⚡ Karma Alert",
    };
  }
  if (hasPositive) {
    return {
      emotion: "happy",
      pose: "thumbsup",
      scene: "auspicious-sun",
      sfxBadge: "✨ Shubha Yoga",
    };
  }
  return {
    emotion: "smile",
    pose: "explaining",
    scene: "dawn-temple",
  };
}

function splitNarrationIntoBeats(narration: string | string[]): string[] {
  const rawChunks = Array.isArray(narration)
    ? narration
    : narration
        .split(/\n{2,}/)
        .flatMap((para) => {
          const trimmed = para.trim();
          if (trimmed.length <= 210) return [trimmed];
          return trimmed
            .split(/(?<=[.!?।])\s+/)
            .reduce<string[]>((acc, sentence) => {
              const last = acc[acc.length - 1];
              if (!last || (last + " " + sentence).length > 190) {
                acc.push(sentence.trim());
              } else {
                acc[acc.length - 1] = `${last} ${sentence.trim()}`;
              }
              return acc;
            }, []);
        });

  return rawChunks.map((s) => s.trim()).filter(Boolean);
}

function defaultSeekerCast(gender?: "M" | "F"): ComicCastId {
  return gender === "F" ? "devi" : "aryan";
}

/**
 * Deterministically convert an astrology narration into a multi-page comic book
 * with alternating Pandit guidance, seeker reactions, cosmic scenery, and Indic-safe speech bubbles.
 */
export function convertStoryNarrationToComic(input: StoryToComicInput): ComicBookSpec {
  const beats = splitNarrationIntoBeats(input.narration);
  const safeBeats = beats.length > 0 ? beats : [input.title];
  const panelsPerPage = input.panelsPerPage ?? (safeBeats.length >= 6 ? 4 : 3);
  const seekerCast = defaultSeekerCast(input.seekerGender);

  const panels: ComicPanelSpec[] = safeBeats.map((beat, idx) => {
    const mood = inferBeatMood(beat);
    const isPanditLead = idx % 2 === 0;
    const isTwoShot = idx === 0 || idx === safeBeats.length - 1;

    // Keep caption concise and dialogue direct so panels feel lively and readable
    const sentences = beat.split(/(?<=[.!?।])\s+/).filter(Boolean);
    const caption = sentences.length > 1 ? sentences[0] : undefined;
    const dialogue = sentences.length > 1 ? sentences.slice(1).join(" ") : beat;

    const leadCharacter = isPanditLead
      ? {
          cast: "pandit" as const,
          emotion: mood.emotion,
          pose: mood.pose === "thumbsup" ? ("pointingup" as const) : mood.pose,
        }
      : {
          cast: seekerCast,
          emotion: mood.emotion === "happy" ? ("excited" as const) : ("curious" as const),
          pose: mood.pose === "explaining" ? ("handsfolded" as const) : mood.pose,
        };

    const companionCharacter = isTwoShot
      ? isPanditLead
        ? {
            cast: seekerCast,
            emotion: idx === safeBeats.length - 1 ? ("happy" as const) : ("curious" as const),
            pose: "handsfolded" as const,
            mirror: true,
          }
        : {
            cast: "pandit" as const,
            emotion: "smile" as const,
            pose: "explaining" as const,
            mirror: true,
          }
      : undefined;

    const resolvedScene: ComicSceneTheme =
      mood.scene === "karmic-storm" || mood.scene === "auspicious-sun"
        ? mood.scene
        : idx === 0
          ? "golden-gurukula"
          : idx % 3 === 1
            ? "nakshatra-night"
            : "dawn-temple";

    return {
      id: `comic-panel-${idx + 1}`,
      caption,
      captionPosition: "top",
      scene: resolvedScene,
      sfxBadge: mood.sfxBadge,
      leadCharacter,
      companionCharacter,
      bubble: {
        speaker: isPanditLead ? "Shreeram Pandit" : input.seekerName || "Seeker",
        text: dialogue,
        type: mood.scene === "karmic-storm" ? "thought" : "speech",
        tailSide: isTwoShot ? "left" : "center",
      },
      secondaryBubble: isTwoShot
        ? {
            speaker: isPanditLead ? input.seekerName || "Seeker" : "Shreeram Pandit",
            text:
              idx === 0
                ? "🙏 Tell me what the stars reveal!"
                : "✨ Blessings & clarity ahead!",
            type: "speech",
            tailSide: "right",
          }
        : undefined,
    };
  });

  const pages: ComicPageSpec[] = [];
  for (let i = 0; i < panels.length; i += panelsPerPage) {
    const slice = panels.slice(i, i + panelsPerPage);
    const pageIndex = pages.length;
    pages.push({
      id: `comic-page-${pageIndex + 1}`,
      pageNumber: pageIndex + 1,
      chapterTitle: `${input.title} — Part ${pageIndex + 1}`,
      layout: selectComicLayout(slice.length, pageIndex),
      panels: slice,
    });
  }

  return {
    id: `comic-${Date.now()}`,
    title: input.title,
    subtitle: input.subtitle,
    seekerName: input.seekerName,
    rashiLabel: input.rashiLabel,
    nakshatraLabel: input.nakshatraLabel,
    language: input.language,
    pages,
  };
}

/**
 * Optional AI Comic Script Enhancer using `gemini-3.5-flash-lite` (strictly
 * enforcing `baggona-astrology-master` rules). Falls back safely to deterministic
 * conversion if offline or if no Gemini key is configured.
 */
export async function convertStoryToComicWithGemini(
  input: StoryToComicInput,
  apiKey: string
): Promise<ComicBookSpec> {
  const baseline = convertStoryNarrationToComic(input);
  const activeKey = (apiKey || import.meta.env?.VITE_GEMINI_API_KEY || "").trim();
  if (!activeKey) {
    return baseline;
  }

  const rawText = Array.isArray(input.narration)
    ? input.narration.join("\n\n")
    : input.narration;

  const prompt = `Convert the following Vedic astrology prediction narration into engaging 4-panel comic book dialogue in pure ${input.language} script (zero English leakage if regional language).
Return ONLY valid JSON: {"panels":[{"caption":"short scene narrator line","dialogue":"short spoken line by Pandit or Seeker","emotion":"happy|curious|worried|excited|smile","scene":"dawn-temple|nakshatra-night|golden-gurukula|karmic-storm|auspicious-sun"}]}.

Title: ${input.title}
Narration:
${rawText.slice(0, 3500)}`;

  try {
    const response = await askGemini("comic-script", prompt, activeKey, input.language, {
      raw: true,
      temperature: 0.65,
    });
    const match = response.match(/\{[\s\S]*\}/);
    if (!match) return baseline;
    const parsed = JSON.parse(match[0]) as {
      panels?: Array<{
        caption?: string;
        dialogue?: string;
        emotion?: ComicEmotion;
        scene?: ComicSceneTheme;
      }>;
    };
    if (!Array.isArray(parsed.panels) || parsed.panels.length === 0) {
      return baseline;
    }

    const seekerCast = defaultSeekerCast(input.seekerGender);
    const aiPanels: ComicPanelSpec[] = parsed.panels.map((p, idx) => {
      const isPandit = idx % 2 === 0;
      return {
        id: `ai-comic-panel-${idx + 1}`,
        caption: p.caption,
        captionPosition: "top",
        scene: p.scene ?? "dawn-temple",
        leadCharacter: {
          cast: isPandit ? "pandit" : seekerCast,
          emotion: p.emotion ?? "smile",
          pose: isPandit ? "explaining" : "handsfolded",
        },
        bubble: {
          speaker: isPandit ? "Shreeram Pandit" : input.seekerName || "Seeker",
          text: p.dialogue || p.caption || input.title,
          type: "speech",
          tailSide: "center",
        },
      };
    });

    const perPage = input.panelsPerPage ?? 4;
    const pages: ComicPageSpec[] = [];
    for (let i = 0; i < aiPanels.length; i += perPage) {
      const slice = aiPanels.slice(i, i + perPage);
      const pageIndex = pages.length;
      pages.push({
        id: `ai-comic-page-${pageIndex + 1}`,
        pageNumber: pageIndex + 1,
        chapterTitle: `${input.title} — Part ${pageIndex + 1}`,
        layout: selectComicLayout(slice.length, pageIndex),
        panels: slice,
      });
    }

    return {
      ...baseline,
      pages,
    };
  } catch {
    return baseline;
  }
}
