/**
 * High-Resolution Page-by-Page Comic Book A4 PDF Capturer.
 *
 * Uses open-source `modern-screenshot` (`qq15725/modern-screenshot`, MIT) as primary
 * capture engine so Chrome/Safari native HarfBuzz shaping renders Kannada/Devanagari/
 * Telugu/Tamil/Malayalam ligatures and inline vector SVGs cleanly without broken glyphs,
 * with automatic `html2canvas` fallback only for non-browser test environments.
 */

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { domToJpeg } from "modern-screenshot";
import { toNativeDigits7L } from "../../services/sampoornaMaster25Locale7L";
import { savePdfBlob, type PdfDownloadNotificationMeta } from "../../utils/pdfGenerator";
import { getLoaderPack7L } from "./comicNarrativePacks7L";
import type { ComicGenerationProgress } from "./types";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

export async function captureComicBookPdfWithProgress(
  elementId: string,
  fileName: string,
  autoSave: boolean = true,
  language: string = "kn",
  onProgress?: (info: ComicGenerationProgress) => void,
  notificationMeta?: PdfDownloadNotificationMeta
): Promise<jsPDF> {
  const container = document.getElementById(elementId);
  if (!container) {
    throw new Error(`Comic PDF container #${elementId} not found`);
  }

  const loaderPack = getLoaderPack7L(language);
  const pageDivs = Array.from(container.querySelectorAll(".pdf-page")) as HTMLElement[];
  if (pageDivs.length === 0) {
    throw new Error("No .pdf-page sheets found inside comic PDF container");
  }

  onProgress?.({
    progress: 73,
    phase: "pdf",
    stage: `${loaderPack.pdfStagePrefix} (${toNativeDigits7L(1, language)} • ${toNativeDigits7L(pageDivs.length, language)})...`,
    detail: `${toNativeDigits7L(1, language)} • ${toNativeDigits7L(pageDivs.length, language)}`,
  });

  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness timeout
    }
  }
  await new Promise((r) => setTimeout(r, 250));

  let pdf: jsPDF | null = null;
  const totalPages = pageDivs.length;
  const captureScale = totalPages > 15 ? 1.75 : 2;
  const captureQuality = totalPages > 15 ? 0.88 : 0.94;
  const settleDelayMs = totalPages > 15 ? 15 : 40;

  for (let i = 0; i < totalPages; i++) {
    const pageEl = pageDivs[i]!;
    const pagePct = Math.min(97, 74 + Math.round(((i + 0.5) / totalPages) * 23));
    onProgress?.({
      progress: pagePct,
      phase: "pdf",
      stage: `${loaderPack.pdfStagePrefix} (${toNativeDigits7L(i + 1, language)} • ${toNativeDigits7L(totalPages, language)})...`,
      detail: `${toNativeDigits7L(i + 1, language)} • ${toNativeDigits7L(totalPages, language)}`,
    });

    const pageBox = document.createElement("div");
    pageBox.style.position = "fixed";
    pageBox.style.left = "0px";
    pageBox.style.top = "0px";
    pageBox.style.width = "900px";
    pageBox.style.zIndex = "999999";
    pageBox.style.backgroundColor = "#FFFDF7";
    pageBox.style.pointerEvents = "none";
    pageBox.style.opacity = "1";

    const clone = pageEl.cloneNode(true) as HTMLElement;
    clone.style.margin = "0";
    clone.style.position = "static";
    clone.style.width = "900px";
    clone.style.height = "auto";
    clone.style.overflow = "visible";
    clone.style.display = "block";
    clone.querySelectorAll("*").forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style) {
        htmlEl.style.letterSpacing = "normal";
        if (htmlEl.style.filter && htmlEl.style.filter.includes("drop-shadow")) {
          htmlEl.style.filter = "none";
        }
      }
    });

    pageBox.appendChild(clone);
    document.body.appendChild(pageBox);

    try {
      // Ensure every Studio Manga sprite/scene <img> finishes loading & decoding before snapshot
      const imgEls = Array.from(clone.querySelectorAll("img")) as HTMLImageElement[];
      if (imgEls.length > 0) {
        await Promise.race([
          Promise.all(
            imgEls.map((img) => {
              if (img.complete && img.naturalWidth > 0) {
                return typeof img.decode === "function"
                  ? img.decode().catch(() => undefined)
                  : Promise.resolve();
              }
              return new Promise<void>((res) => {
                img.onload = () => res();
                img.onerror = () => res();
              });
            })
          ),
          new Promise<void>((res) => setTimeout(res, 2200)),
        ]);
      }

      await new Promise((r) => setTimeout(r, settleDelayMs));
      const measuredHeight = Math.max(
        1220,
        pageBox.scrollHeight || 0,
        clone.scrollHeight || 0,
        pageBox.offsetHeight || 0
      );

      let imgData = "";
      let heightMm = (measuredHeight / 900) * A4_WIDTH_MM;

      // Primary: modern-screenshot uses SVG <foreignObject> so HarfBuzz shapes Kannada/Indic perfectly
      try {
        const msUrl = await domToJpeg(pageBox, {
          scale: captureScale,
          width: 900,
          height: measuredHeight,
          backgroundColor: "#FFFDF7",
          quality: captureQuality,
          fetch: {
            requestInit: { mode: "cors" },
          },
        });
        if (msUrl && msUrl.startsWith("data:image/") && msUrl.length > 4000) {
          imgData = msUrl;
        }
      } catch {
        // Safe fallback below if running in JSDOM or restricted SVG foreignObject context
      }

      if (!imgData) {
        const canvas = await html2canvas(pageBox, {
          scale: captureScale,
          useCORS: true,
          logging: false,
          backgroundColor: "#FFFDF7",
          allowTaint: true,
          imageTimeout: 10000,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 900,
          width: 900,
          height: measuredHeight,
        });

        try {
          imgData = canvas.toDataURL("image/jpeg", captureQuality);
        } catch {
          imgData = canvas.toDataURL("image/png");
        }
        heightMm =
          canvas.width > 0 && !Number.isNaN(canvas.height / canvas.width)
            ? (canvas.height / canvas.width) * A4_WIDTH_MM
            : A4_HEIGHT_MM;
      }

      if (!pdf) {
        pdf = new jsPDF({
          orientation: "p",
          unit: "mm",
          format: [A4_WIDTH_MM, heightMm],
          compress: true,
        });
      } else {
        pdf.addPage([A4_WIDTH_MM, heightMm], "p");
      }
      pdf.addImage(imgData, "JPEG", 0, 0, A4_WIDTH_MM, heightMm);
    } finally {
      if (document.body.contains(pageBox)) {
        document.body.removeChild(pageBox);
      }
    }
  }

  if (!pdf) {
    throw new Error("Comic PDF capture returned empty document");
  }

  if (autoSave) {
    savePdfBlob(pdf, fileName);
    if (!notificationMeta?.skipAutoNotify) {
      try {
        const { notifyPremiumPdfDownloaded } = await import(
          "../../features/notifications/notificationService"
        );
        void notifyPremiumPdfDownloaded({
          clientName: notificationMeta?.clientName || fileName,
          pdfType: notificationMeta?.pdfType || "Baggona Personalized Comic Story Book",
          language: notificationMeta?.language || language,
          pageCount: pdf.getNumberOfPages(),
          priestName: notificationMeta?.priestName || "Shreeram Pandit",
        });
      } catch {
        // Non-blocking notification
      }
    }
  }

  onProgress?.({
    progress: 100,
    phase: "done",
    stage: loaderPack.completeStage,
    detail: `${totalPages}/${totalPages}`,
  });

  return pdf;
}
