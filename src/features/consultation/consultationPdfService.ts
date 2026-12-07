/**
 * Baggona Panchanga - 20-Minute Consultation Session PDF Exporter
 *
 * Captures #consultation-session-pdf-container in the Premium PDF V1 / Sampoorna 25
 * Royal Ivory (#FFF7ED) + Double Antique Gold (#B45309) design system.
 *
 * Layout Guard Compliance (baggona-pdf-layout-guard):
 *  - Uses isolated fixed capture host at (left: 0px, top: 0px) width 900px (never negative offsets)
 *  - Forces .pdf-page and .pdf-section elements to display: block (zero horizontal row formation)
 *  - Enforces letterSpacing: "normal" for pure Indic ligatures across all 7 languages
 *  - Packs sections vertically onto A4-proportioned pages; gracefully handles tall Q&A blocks
 *    by slicing only at clean horizontal background gaps (zero text clipping or distortion)
 *  - Draws #FFF7ED ivory fill and double #B45309 gold borders LAST
 */

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { savePdfBlob } from "../../utils/pdfGenerator";

export type ConsultationPdfProgressCallback = (percent: number, stageLabel: string) => void;

interface CapturedSection {
  imgData: string;
  heightMm: number;
  name: string;
}

const PDF_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const BORDER_CLEARANCE_MM = 10;
const CONTENT_X_MM = 8;
const CONTENT_WIDTH_MM = 194;
const MAX_PAGE_CONTENT_MM = A4_HEIGHT_MM - BORDER_CLEARANCE_MM * 2; // 277mm

function sanitizeCloneTree(rootClone: HTMLElement): void {
  rootClone.style.display = "block";
  rootClone.style.width = "100%";
  rootClone.style.maxWidth = "900px";
  rootClone.style.boxSizing = "border-box";
  rootClone.style.margin = "0";
  rootClone.style.overflowX = "hidden";
  rootClone.style.letterSpacing = "normal";

  if (rootClone.classList.contains("pdf-page")) {
    rootClone.style.width = "900px";
    rootClone.style.pageBreakAfter = "auto";
  }

  rootClone.querySelectorAll("*").forEach((node) => {
    const htmlNode = node as HTMLElement;
    if (htmlNode.classList.contains("pdf-page")) {
      htmlNode.style.display = "block";
      htmlNode.style.width = "900px";
      htmlNode.style.pageBreakAfter = "auto";
    }
    if (htmlNode.classList.contains("pdf-section")) {
      htmlNode.style.display = "block";
      htmlNode.style.width = "100%";
    }
    if (htmlNode.style) {
      htmlNode.style.letterSpacing = "normal";
      htmlNode.style.boxSizing = "border-box";
      if (htmlNode.style.filter && htmlNode.style.filter.includes("drop-shadow")) {
        htmlNode.style.filter = "none";
      }
      if (
        htmlNode.tagName === "P" ||
        htmlNode.tagName === "DIV" ||
        htmlNode.tagName === "SPAN"
      ) {
        htmlNode.style.overflowWrap = "anywhere";
      }
    }
  });
}

function createIsolatedCaptureHost(): HTMLElement {
  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "0px";
  host.style.top = "0px";
  host.style.width = "900px";
  host.style.boxSizing = "border-box";
  host.style.overflowX = "hidden";
  host.style.overflowY = "visible";
  host.style.zIndex = "-1";
  host.style.backgroundColor = "#FFF7ED";
  host.style.pointerEvents = "none";
  host.style.opacity = "1";
  host.style.visibility = "visible";
  host.style.letterSpacing = "normal";
  return host;
}

function encodeCanvasImage(canvas: HTMLCanvasElement): string {
  try {
    return canvas.toDataURL("image/jpeg", 0.94);
  } catch {
    return canvas.toDataURL("image/png");
  }
}

/**
 * Checks whether a horizontal pixel row across the text gutter is uniform background
 * (#FFF7ED / #FFFDF9 / #FFFBEB / #FEF3C7 / white) so slicing there never cuts text glyphs.
 */
function isCleanHorizontalCutRow(
  data: Uint8ClampedArray,
  width: number,
  y: number
): boolean {
  const rowOffset = y * width * 4;
  // Inspect across the inner card gutter (10% to 90% width) ignoring outer margins/borders
  const xStart = Math.floor(width * 0.12);
  const xEnd = Math.floor(width * 0.88);
  const sampleStep = Math.max(2, Math.floor((xEnd - xStart) / 140));

  for (let x = xStart; x < xEnd; x += sampleStep) {
    const idx = rowOffset + x * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    if (a === 0) continue;
    // Any dark ink or deep gold accent border indicates text/rule; wait for bright parchment/ivory
    if (r < 228 || g < 215 || b < 190) {
      return false;
    }
  }
  return true;
}

/**
 * Splits a tall captured section canvas into A4-safe vertical slices ONLY along clean
 * blank horizontal gaps. Falls back to keeping the indivisible slice unclipped if no
 * pixel buffer or clean gap exists (e.g. jsdom mocked canvases or dense single cards).
 */
function sliceCanvasSafelyForA4(
  canvas: HTMLCanvasElement,
  sectionName: string
): CapturedSection[] {
  const totalHeightMm = (canvas.height * CONTENT_WIDTH_MM) / canvas.width;
  if (totalHeightMm <= MAX_PAGE_CONTENT_MM) {
    return [
      {
        imgData: encodeCanvasImage(canvas),
        heightMm: totalHeightMm,
        name: sectionName
      }
    ];
  }

  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext("2d");
  } catch {
    ctx = null;
  }

  if (!ctx || canvas.width <= 0 || canvas.height <= 0) {
    return [
      {
        imgData: encodeCanvasImage(canvas),
        heightMm: totalHeightMm,
        name: sectionName
      }
    ];
  }

  let imgPixels: ImageData;
  try {
    imgPixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch {
    return [
      {
        imgData: encodeCanvasImage(canvas),
        heightMm: totalHeightMm,
        name: sectionName
      }
    ];
  }

  const maxSlicePx = Math.floor((MAX_PAGE_CONTENT_MM * canvas.width) / CONTENT_WIDTH_MM);
  const minSlicePx = Math.floor(maxSlicePx * 0.35);
  if (maxSlicePx <= 20) {
    return [
      {
        imgData: encodeCanvasImage(canvas),
        heightMm: totalHeightMm,
        name: sectionName
      }
    ];
  }

  const slices: CapturedSection[] = [];
  let cursorY = 0;
  let partIdx = 1;

  while (cursorY < canvas.height) {
    const remainingPx = canvas.height - cursorY;
    if (remainingPx <= maxSlicePx) {
      const subCanvas = document.createElement("canvas");
      subCanvas.width = canvas.width;
      subCanvas.height = remainingPx;
      const subCtx = subCanvas.getContext("2d");
      if (!subCtx) {
        return [
          {
            imgData: encodeCanvasImage(canvas),
            heightMm: totalHeightMm,
            name: sectionName
          }
        ];
      }
      subCtx.drawImage(
        canvas,
        0,
        cursorY,
        canvas.width,
        remainingPx,
        0,
        0,
        canvas.width,
        remainingPx
      );
      slices.push({
        imgData: encodeCanvasImage(subCanvas),
        heightMm: (remainingPx * CONTENT_WIDTH_MM) / canvas.width,
        name: `${sectionName}_part${partIdx}`
      });
      subCanvas.width = 0;
      subCanvas.height = 0;
      break;
    }

    // Search upward from maxSlicePx down to minSlicePx for at least 4 consecutive clean rows
    let cutY = -1;
    const upperBound = cursorY + maxSlicePx;
    const lowerBound = cursorY + minSlicePx;
    let consecutiveClean = 0;

    for (let y = upperBound; y >= lowerBound; y--) {
      if (isCleanHorizontalCutRow(imgPixels.data, canvas.width, y)) {
        consecutiveClean += 1;
        if (consecutiveClean >= 4) {
          cutY = y + 2; // Slice cleanly in the middle of the blank band
          break;
        }
      } else {
        consecutiveClean = 0;
      }
    }

    // If no safe blank band exists, abort slicing and preserve the whole section intact (never clip text!)
    if (cutY <= cursorY + 20) {
      return [
        {
          imgData: encodeCanvasImage(canvas),
          heightMm: totalHeightMm,
          name: sectionName
        }
      ];
    }

    const sliceH = cutY - cursorY;
    const subCanvas = document.createElement("canvas");
    subCanvas.width = canvas.width;
    subCanvas.height = sliceH;
    const subCtx = subCanvas.getContext("2d");
    if (!subCtx) {
      return [
        {
          imgData: encodeCanvasImage(canvas),
          heightMm: totalHeightMm,
          name: sectionName
        }
      ];
    }
    subCtx.drawImage(
      canvas,
      0,
      cursorY,
      canvas.width,
      sliceH,
      0,
      0,
      canvas.width,
      sliceH
    );
    slices.push({
      imgData: encodeCanvasImage(subCanvas),
      heightMm: (sliceH * CONTENT_WIDTH_MM) / canvas.width,
      name: `${sectionName}_part${partIdx}`
    });
    subCanvas.width = 0;
    subCanvas.height = 0;
    cursorY = cutY;
    partIdx += 1;
  }

  return slices.length > 0
    ? slices
    : [
        {
          imgData: encodeCanvasImage(canvas),
          heightMm: totalHeightMm,
          name: sectionName
        }
      ];
}

async function captureSectionToCanvas(sectionEl: HTMLElement): Promise<HTMLCanvasElement> {
  const tempBox = createIsolatedCaptureHost();
  const sectionClone = sectionEl.cloneNode(true) as HTMLElement;
  sanitizeCloneTree(sectionClone);
  tempBox.appendChild(sectionClone);
  document.body.appendChild(tempBox);

  const trueHeight = Math.max(
    tempBox.scrollHeight,
    tempBox.offsetHeight,
    sectionClone.scrollHeight,
    sectionClone.offsetHeight,
    120
  );
  tempBox.style.height = `${trueHeight}px`;

  // Defensive scale clamping to stay safely under browser HTML5 canvas limits (16,384px)
  const sectionScale =
    trueHeight * 2 > 15000 ? Math.max(1, Math.floor(15000 / trueHeight)) : 2;

  try {
    return await html2canvas(tempBox, {
      scale: sectionScale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#FFF7ED",
      logging: false,
      width: 900,
      height: trueHeight,
      windowWidth: 900,
      windowHeight: trueHeight + 600,
      scrollX: 0,
      scrollY: 0,
      imageTimeout: 10000
    });
  } finally {
    if (tempBox.parentElement) {
      document.body.removeChild(tempBox);
    }
  }
}

export async function captureConsultationSessionPdf(
  containerEl: HTMLElement,
  fileName: string = "Baggona_Panchanga_Consultation.pdf",
  autoSave: boolean = true,
  onProgress?: ConsultationPdfProgressCallback
): Promise<jsPDF> {
  const parentEl = containerEl.parentElement;
  const isProtectedParent =
    !parentEl || parentEl === document.body || parentEl.id === "root";
  const originalParentStyle = !isProtectedParent ? parentEl.getAttribute("style") || "" : "";
  const originalContainerStyle = containerEl.getAttribute("style") || "";

  try {
    onProgress?.(5, "Preparing consultation patrika & typography...");

    if (!isProtectedParent && parentEl) {
      parentEl.setAttribute(
        "style",
        "position: fixed; left: 0px; top: 0px; z-index: -1; pointer-events: none; opacity: 1; visibility: visible; width: 900px; height: auto; overflow: visible; box-sizing: border-box; background-color: #FFF7ED;"
      );
    }
    containerEl.setAttribute(
      "style",
      `${originalContainerStyle ? originalContainerStyle + ";" : ""} display: block; width: 900px; height: auto; opacity: 1; visibility: visible; box-sizing: border-box; overflow-x: hidden; background-color: #FFF7ED;`
    );

    // Enforce baggona-pdf-layout-guard vertical block rules on source tree before cloning
    containerEl.querySelectorAll(".pdf-page, .pdf-section").forEach((node) => {
      const el = node as HTMLElement;
      el.style.display = "block";
      if (el.classList.contains("pdf-page")) {
        el.style.width = "900px";
        el.style.pageBreakAfter = "auto";
      } else {
        el.style.width = "100%";
      }
    });

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font readiness rejection in restricted environments
      }
    }

    const pendingImages = Array.from(containerEl.querySelectorAll("img"))
      .filter((img) => !img.complete)
      .map(
        (img) =>
          new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 2000);
            img.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true });
            img.addEventListener("error", () => { clearTimeout(timer); resolve(); }, { once: true });
          })
      );
    if (pendingImages.length > 0) {
      await Promise.all(pendingImages);
    }
    await new Promise((resolve) => setTimeout(resolve, 180));

    onProgress?.(15, "Scanning consultation chapters & Q&A sections...");

    const rawSections = Array.from(containerEl.querySelectorAll(".pdf-section")) as HTMLElement[];
    const sections = rawSections.filter((el) => {
      if (el.style.display === "none" || el.style.visibility === "hidden") return false;
      const rect = el.getBoundingClientRect();
      if (rect.height > 0 || el.offsetHeight > 0 || el.scrollHeight > 0) return true;
      return Boolean(el.textContent && el.textContent.trim().length > 0);
    });

    if (sections.length === 0) {
      throw new Error("No visible .pdf-section elements found inside consultation PDF container.");
    }

    const renderedSections: CapturedSection[] = [];
    for (let i = 0; i < sections.length; i++) {
      const sectionEl = sections[i];
      const sectionName =
        sectionEl.getAttribute("data-section") || sectionEl.id || `section_${i + 1}`;
      const pct = 20 + Math.round(((i + 1) / sections.length) * 65);
      onProgress?.(pct, `Capturing consultation section ${i + 1} of ${sections.length}...`);

      const canvas = await captureSectionToCanvas(sectionEl);
      if (!canvas || canvas.width === 0 || canvas.height === 0) continue;

      const slices = sliceCanvasSafelyForA4(canvas, sectionName);
      renderedSections.push(...slices);

      canvas.width = 0;
      canvas.height = 0;
    }

    if (renderedSections.length === 0) {
      throw new Error("Consultation PDF section capture yielded zero valid frames.");
    }

    onProgress?.(90, "Paginating A4 sheets & adding royal gold borders...");

    // Pack sections vertically onto A4-proportioned pages (expanding only if an indivisible block > A4)
    const pages: Array<{ sections: CapturedSection[]; contentHeightMm: number }> = [];
    let currentSections: CapturedSection[] = [];
    let currentHeightMm = 0;

    for (const sec of renderedSections) {
      if (currentSections.length > 0 && currentHeightMm + sec.heightMm > MAX_PAGE_CONTENT_MM) {
        pages.push({ sections: currentSections, contentHeightMm: currentHeightMm });
        currentSections = [sec];
        currentHeightMm = sec.heightMm;
      } else {
        currentSections.push(sec);
        currentHeightMm += sec.heightMm;
      }
    }
    if (currentSections.length > 0) {
      pages.push({ sections: currentSections, contentHeightMm: currentHeightMm });
    }

    const firstPageH = Math.max(A4_HEIGHT_MM, pages[0].contentHeightMm + BORDER_CLEARANCE_MM * 2);
    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: [PDF_WIDTH_MM, firstPageH],
      compress: true
    });

    for (let pIdx = 0; pIdx < pages.length; pIdx++) {
      const page = pages[pIdx];
      const pageHeightMm = Math.max(A4_HEIGHT_MM, page.contentHeightMm + BORDER_CLEARANCE_MM * 2);
      if (pIdx > 0) {
        pdf.addPage([PDF_WIDTH_MM, pageHeightMm], "p");
      }

      // 1. Royal Ivory Background (#FFF7ED) matching Premium PDF V1 / Sampoorna 25
      pdf.setFillColor(255, 247, 237);
      pdf.rect(0, 0, PDF_WIDTH_MM, pageHeightMm, "F");

      // 2. Stack captured sections vertically top-to-bottom cleanly
      let yMm = BORDER_CLEARANCE_MM;
      for (const sec of page.sections) {
        const imgFormat = sec.imgData.startsWith("data:image/png") ? "PNG" : "JPEG";
        pdf.addImage(sec.imgData, imgFormat, CONTENT_X_MM, yMm, CONTENT_WIDTH_MM, sec.heightMm, undefined, "FAST");
        yMm += sec.heightMm;
      }

      // 3. Draw Outer & Inner Antique Gold Double Borders LAST (Sampoorna 25 Standard)
      pdf.setDrawColor(180, 83, 9);
      pdf.setLineWidth(0.75);
      pdf.rect(4, 4, PDF_WIDTH_MM - 8, pageHeightMm - 8, "S");

      pdf.setDrawColor(180, 83, 9);
      pdf.setLineWidth(0.25);
      pdf.rect(6, 6, PDF_WIDTH_MM - 12, pageHeightMm - 12, "S");
    }

    onProgress?.(100, "Baggona Panchanga PDF ready!");

    if (autoSave) {
      savePdfBlob(pdf, fileName);
    }

    return pdf;
  } finally {
    if (originalContainerStyle) {
      containerEl.setAttribute("style", originalContainerStyle);
    } else {
      containerEl.removeAttribute("style");
    }
    if (!isProtectedParent && parentEl) {
      if (originalParentStyle) {
        parentEl.setAttribute("style", originalParentStyle);
      } else {
        parentEl.removeAttribute("style");
      }
    }
  }
}
