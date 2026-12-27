import { pick7, type SevenLang } from "../services/sampoornaMaster25Locale7L";
import { recordComicBookGenerationCompleted } from "../features/ai/comicQuotaService";
import { renderComicBookPdfInBrowser } from "./clientComicPdfRenderer";
import type { AstrologyDataJSON, CharacterDNA, ComicBookScript, SupportedComicLanguage } from "./schemas";

export interface ComicAstrologyStreamEvent {
  stage: "astrology";
  lagna: string;
  rashi: string;
  nakshatra: string;
  activeDasha: string;
  peakYearScore: string;
  message: string;
}

export interface ComicAvatarStreamEvent {
  stage: "avatar";
  heroAvatarDataUrl: string;
  gurujiAvatarDataUrl: string;
  characterDNA: CharacterDNA;
  heroTitle: string;
  message: string;
}

export interface ComicStoryboardStreamEvent {
  stage: "storyboard";
  completedChapters: number;
  totalChapters: number;
  batchNumber: number;
  totalBatches: number;
  heroQuestions: string[];
  cliffhangers: string[];
  chapterTitles: string[];
  message: string;
}

export interface ComicStoryBibleStreamEvent {
  stage: "story_bible";
  logline: string;
  centralDramaticQuestion: string;
  motifSymbolName: string;
  heroAlias: string;
  providerId?: string;
  message: string;
}

export interface ComicScreenplayStreamEvent {
  stage: "screenplay";
  actNumber: 1 | 2 | 3;
  actTitle: string;
  scenesWritten: number;
  totalScenes: number;
  sceneTitles: string[];
  heroOpeningLines: string[];
  cliffhangers: string[];
  message: string;
}

export interface ComicBindingStreamEvent {
  stage: "binding";
  message: string;
}

export interface ComicInkingStreamEvent {
  stage: "inking";
  completedPanels: number;
  totalPanels: number;
  currentPageNumber: number;
  panelId: string;
  previewDataUrl: string;
  activeGraha?: string | null;
  storyBeat?: string;
  message: string;
}

export interface ComicPackagingStreamEvent {
  stage: "packaging";
  message: string;
}

export interface ComicCompleteEvent {
  stage: "complete";
  renderMode?: "server_playwright" | "client_dom_pdf";
  pdfBase64: string;
  pdfSizeBytes: number;
  shareCardBase64: string;
  shareCardSizeBytes: number;
  qrTargetUrl: string;
  qrDataUrl: string;
  artifactId?: string;
  downloadToken?: string;
  pageCount: number;
  generationMs: number;
  imageModelUsed: string;
  clientRenderScript?: ComicBookScript;
  clientRenderAstrology?: AstrologyDataJSON;
  uniquenessAudit?: {
    totalPanelsChecked: number;
    uniqueSha256Count: number;
    duplicateImageCount: number;
    perceptualNearCloneCollisions: number;
    minHammingDistance: number;
  };
  scriptMetadata: {
    scriptId: string;
    seriesTitle: string;
    heroTitle: string;
    heroName: string;
    language: SupportedComicLanguage;
    coverAvatarDataUrl: string;
    gurujiAvatarDataUrl?: string;
    page1CoverDataUrl: string;
    page2PreviewDataUrl: string;
    page2TeaserLines: string[];
  };
}

export type ComicStreamEvent =
  | ComicAstrologyStreamEvent
  | ComicStoryBibleStreamEvent
  | ComicScreenplayStreamEvent
  | ComicAvatarStreamEvent
  | ComicStoryboardStreamEvent
  | ComicInkingStreamEvent
  | ComicBindingStreamEvent
  | ComicPackagingStreamEvent
  | ComicCompleteEvent;

export interface ComicCoverPreviewResult {
  astrology: AstrologyDataJSON;
  heroAvatarDataUrl: string;
  gurujiAvatarDataUrl: string;
  characterDNA: CharacterDNA;
  heroTitle: string;
  seriesTitle: string;
  page1CoverDataUrl: string;
  page2PreviewDataUrl: string;
  page2TeaserLines: string[];
  qrTargetUrl: string;
}

export type FamilyRelationPreset = "spouse" | "child" | "parent";

export function buildFamilyReferralUrl(params: {
  baseUrl?: string;
  heroId: string;
  lang: SupportedComicLanguage;
  relation?: FamilyRelationPreset;
}): string {
  const base = (
    params.baseUrl ||
    (typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "https://baggonapanchanga.com/")
  ).replace(/#.*$/, "");
  const url = new URL(base);
  url.searchParams.set("ref", params.heroId);
  url.searchParams.set("lang", params.lang);
  url.searchParams.set("offer", "family-pack");
  if (params.relation) {
    url.searchParams.set("relation", params.relation);
  }
  return url.toString();
}

export function base64ToBlob(base64OrDataUrl: string, defaultMimeType: string): Blob {
  const parts = base64OrDataUrl.includes(",") ? base64OrDataUrl.split(",") : [null, base64OrDataUrl];
  const header = parts[0];
  const rawB64 = parts[1] || "";
  const mimeMatch = header?.match(/^data:([^;]+);base64$/);
  const mimeType = mimeMatch?.[1] || defaultMimeType;
  const binStr = atob(rawB64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i += 1) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export function triggerBase64Download(base64OrDataUrl: string, mimeType: string, filename: string): void {
  const blob = base64ToBlob(base64OrDataUrl, mimeType);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const WHATSAPP_SHARE_TEXT_7L: Record<SevenLang, (heroTitle: string, url: string, pages?: number) => string> = {
  kn: (title, url, pages = 24) => `✨ ನನ್ನ ${pages}-ಪುಟಗಳ ವೇದ ಜ್ಯೋತಿಷ್ಯ ಗ್ರಾಫಿಕ್ ಕಾದಂಬರಿ "${title}" ಸಿದ್ಧವಾಗಿದೆ! ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೂ ನಿರ್ಮಿಸಿ: ${url}`,
  hi: (title, url, pages = 24) => `✨ मेरी ${pages}-पृष्ठ की वैदिक ज्योतिष ग्राफ़िक कथा "${title}" तैयार है! अपने परिवार के लिए बनाएं: ${url}`,
  mr: (title, url, pages = 24) => `✨ माझी ${pages} पानांची वैदिक ज्योतिष चित्रकथा "${title}" तयार आहे! तुमच्या कुटुंबासाठी बनवा: ${url}`,
  ta: (title, url, pages = 24) => `✨ என் ${pages}-பக்க வேத ஜோதிட சித்திரக் கதை "${title}" தயார்! உங்கள் குடும்பத்திற்கும் உருவாக்கவும்: ${url}`,
  te: (title, url, pages = 24) => `✨ నా ${pages}-పేజీల వేద జ్యోతిష్య చిత్రకథ "${title}" సిద్ధమైంది! మీ కుటుంబం కోసం పొందండి: ${url}`,
  ml: (title, url, pages = 24) => `✨ എന്റെ ${pages}-പേജ് വേദ ജ്യോതിഷ ചിത്രകഥ "${title}" തയ്യാർ! കുടുംബത്തിനായി നിർമ്മിക്കൂ: ${url}`,
  en: (title, url, pages = 24) => `✨ My ${pages}-Page Vedic Astrology Collector's Comic "${title}" is ready! Unlock your family's Hero Comic: ${url}`,
};

export async function shareCoverOnWhatsApp(params: {
  shareCardBase64: string;
  heroName: string;
  heroTitle: string;
  qrTargetUrl: string;
  language: SupportedComicLanguage;
  pageCount?: number;
}): Promise<"native_shared" | "whatsapp_fallback"> {
  const safeSlug = params.heroName.replace(/[^a-zA-Z0-9\u0900-\u0D7F]+/g, "_").replace(/^_|_$/g, "") || "Hero";
  const filename = `${safeSlug}_Destiny_Comic_Cover.png`;
  const shareText = pick7(WHATSAPP_SHARE_TEXT_7L, params.language)(
    params.heroTitle,
    params.qrTargetUrl,
    params.pageCount || 24
  );

  const blob = base64ToBlob(params.shareCardBase64, "image/png");
  const file = typeof File !== "undefined" ? new File([blob], filename, { type: "image/png" }) : null;

  if (
    file &&
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] }) &&
    typeof navigator.share === "function"
  ) {
    try {
      await navigator.share({
        title: params.heroTitle,
        text: shareText,
        files: [file],
      });
      return "native_shared";
    } catch {
      // User dismissed or unsupported file share; fall through cleanly to PNG download + wa.me
    }
  }

  triggerBase64Download(params.shareCardBase64, "image/png", filename);
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
  return "whatsapp_fallback";
}

export async function fetchComicPreviewCover(params: {
  astrology: AstrologyDataJSON;
  apiKey?: string;
  appBaseUrl?: string;
}): Promise<ComicCoverPreviewResult> {
  const res = await fetch("/api/generate-comic-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "preview_cover",
      astrology: params.astrology,
      appBaseUrl:
        params.appBaseUrl ||
        (typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : undefined),
    }),
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    throw new Error((errPayload as { error?: string }).error || `Preview HTTP ${res.status}`);
  }
  return (await res.json()) as ComicCoverPreviewResult;
}

export async function fetchCachedComicPdf(params: {
  artifactId: string;
  downloadToken: string;
}): Promise<ComicCompleteEvent> {
  const res = await fetch("/api/generate-comic-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      action: "download_cached",
      artifactId: params.artifactId,
      downloadToken: params.downloadToken,
    }),
  });
  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    throw new Error((errPayload as { error?: string }).error || `Cached download failed (${res.status})`);
  }
  return (await res.json()) as ComicCompleteEvent;
}

export async function streamComicPdfGeneration(params: {
  astrology: AstrologyDataJSON;
  apiKey?: string;
  appBaseUrl?: string;
  referralHeroId?: string;
  editionPages?: 24 | 37;
  onEvent: (event: ComicStreamEvent) => void;
  signal?: AbortSignal;
}): Promise<ComicCompleteEvent> {
  const res = await fetch("/api/generate-comic-pdf", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    signal: params.signal,
    body: JSON.stringify({
      action: "generate_pdf",
      stream: true,
      astrology: params.astrology,
      editionPages: params.editionPages,
      appBaseUrl:
        params.appBaseUrl ||
        (typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : undefined),
      referralHeroId: params.referralHeroId,
    }),
  });

  if (!res.ok || !res.body) {
    const errPayload = await res.json().catch(() => ({}));
    throw new Error((errPayload as { error?: string }).error || `Comic PDF stream failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let completedResult: ComicCompleteEvent | null = null;
  let capturedStoryProviderId = "gemini:free-text";
  const streamedPanelImages = new Map<string, string>();

  const processFrame = (frameText: string) => {
    const lines = frameText.split(/\r?\n/);
    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    const rawJson = dataLines.join("\n");
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;

    if (eventName === "error" || parsed.stage === "error") {
      throw new Error(String(parsed.error || "Comic PDF generation error"));
    }

    const typedEvent = parsed as unknown as ComicStreamEvent;
    if (typedEvent.stage === "story_bible" && typedEvent.providerId) {
      capturedStoryProviderId = typedEvent.providerId;
    }
    if (typedEvent.stage === "inking" && typedEvent.panelId && typedEvent.previewDataUrl) {
      streamedPanelImages.set(typedEvent.panelId, typedEvent.previewDataUrl);
    }
    if (typedEvent.stage === "complete") {
      completedResult = typedEvent;
      return;
    }
    params.onEvent(typedEvent);
  };

  while (true) {
    const { done, value } = await reader.read();
    if (value) {
      buffer += decoder.decode(value, { stream: !done });
    }
    let sepIdx = buffer.indexOf("\n\n");
    while (sepIdx !== -1) {
      const frame = buffer.slice(0, sepIdx).trim();
      buffer = buffer.slice(sepIdx + 2);
      if (frame) processFrame(frame);
      sepIdx = buffer.indexOf("\n\n");
    }
    if (done) break;
  }

  if (buffer.trim()) {
    processFrame(buffer.trim());
  }

  if (!completedResult) {
    throw new Error("Comic PDF stream ended before emitting a completed PDF bundle.");
  }

  const finalBundle: ComicCompleteEvent = completedResult;

  if (
    finalBundle.renderMode === "client_dom_pdf" &&
    !finalBundle.pdfBase64 &&
    finalBundle.clientRenderScript &&
    finalBundle.clientRenderAstrology
  ) {
    const hydratedScript: ComicBookScript = {
      ...finalBundle.clientRenderScript,
      pages: finalBundle.clientRenderScript.pages.map((page) => ({
        ...page,
        panels: page.panels.map((panel) => {
          const streamed = streamedPanelImages.get(panel.panelId);
          const fallbackPortrait =
            panel.subjectLayout === "guruji_center"
              ? finalBundle.scriptMetadata.gurujiAvatarDataUrl || finalBundle.scriptMetadata.page2PreviewDataUrl
              : panel.subjectLayout === "symbolic_no_character"
                ? finalBundle.scriptMetadata.page2PreviewDataUrl || finalBundle.scriptMetadata.coverAvatarDataUrl
                : finalBundle.scriptMetadata.coverAvatarDataUrl || finalBundle.scriptMetadata.page1CoverDataUrl;
          return {
            ...panel,
            artImageDataUrl:
              panel.artImageDataUrl || streamed || fallbackPortrait || undefined,
          };
        }),
      })),
    };

    const rendered = await renderComicBookPdfInBrowser({
      script: hydratedScript,
      astrology: finalBundle.clientRenderAstrology,
      qrDataUrl: finalBundle.qrDataUrl,
      onPageProgress: (cur, total) => {
        params.onEvent({
          stage: "packaging",
          message: `Binding A4 Collector's PDF (${cur}/${total})...`,
        });
      },
    });

    finalBundle.pdfBase64 = rendered.pdfBase64;
    finalBundle.pdfSizeBytes = rendered.pdfSizeBytes;
    finalBundle.shareCardBase64 = rendered.shareCardBase64;
    finalBundle.shareCardSizeBytes = rendered.shareCardSizeBytes;
    finalBundle.scriptMetadata = {
      ...finalBundle.scriptMetadata,
      page1CoverDataUrl: rendered.page1CoverDataUrl || finalBundle.scriptMetadata.page1CoverDataUrl,
      page2PreviewDataUrl: rendered.page2PreviewDataUrl || finalBundle.scriptMetadata.page2PreviewDataUrl,
    };
  }

  void recordComicBookGenerationCompleted({
    editionPages: finalBundle.pageCount || params.editionPages || 24,
    imageModelUsed: finalBundle.imageModelUsed,
    storyProviderUsed: capturedStoryProviderId,
  });

  params.onEvent(finalBundle);
  return finalBundle;
}
