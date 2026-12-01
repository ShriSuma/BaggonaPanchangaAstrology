/**
 * Baggona Child & Youth Future PDF Service
 * - Prepares mathematical & psychological Child/Youth payload (1m–20y)
 * - Generates scannable Portal QR & Google Calendar QR PNGs obeying baggona-qr-code-guard
 * - Captures high-resolution continuous royal parchment PDF from 900px DOM template
 */

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { KundliInput, KundliOutput } from "../../core/AstroTypes";
import type { KundliViewerSession } from "../../stores/kundliViewerStore";
import {
  buildBalaBhavishyaPayload,
  type BalaBhavishyaPayload
} from "./balaBhavishyaEngine";

export interface PreparedBalaPdfBundle {
  payload: BalaBhavishyaPayload;
  portalQrDataUrl: string;
  calendarQrDataUrl: string;
}

async function generateSafeQrDataUrl(text: string, darkColor: string): Promise<string> {
  const safeAscii = String(text || "").replace(/[^\x20-\x7E]/g, "").slice(0, 595);
  try {
    return await QRCode.toDataURL(safeAscii, {
      errorCorrectionLevel: "L",
      margin: 2,
      width: 280,
      color: { dark: darkColor, light: "#FFFFFF" }
    });
  } catch {
    try {
      return await QRCode.toDataURL("https://baggonapanchanga.com/bala-quest", {
        errorCorrectionLevel: "L",
        margin: 2,
        width: 280,
        color: { dark: darkColor, light: "#FFFFFF" }
      });
    } catch {
      return "";
    }
  }
}

export async function prepareBalaBhavishyaData(options: {
  session?: KundliViewerSession | null;
  kundli?: KundliOutput;
  input?: KundliInput;
  lang?: string;
  placeLabel?: string;
  panditName?: string;
  panditPhone?: string;
  baseUrl?: string;
}): Promise<PreparedBalaPdfBundle> {
  const inputToUse: KundliInput = options.input || options.session?.input || {
    name: "Child",
    birthDate: options.session?.birthDateYmd || "2018-05-14",
    birthTime: options.session?.birthTimeHm || "08:30",
    latitude: 14.5479,
    longitude: 74.3188,
    gender: "Male"
  };

  const payload = buildBalaBhavishyaPayload({
    kundli: options.kundli || options.session?.result,
    input: inputToUse,
    lang: options.lang || "kn",
    placeLabel: options.placeLabel || options.session?.placeLabel || options.session?.homePlaceName || "Gokarna",
    panditName: options.panditName || "Shreeram Pandit",
    panditPhone: options.panditPhone || "9972339362",
    baseUrl: options.baseUrl
  });

  const [portalQrDataUrl, calendarQrDataUrl] = await Promise.all([
    generateSafeQrDataUrl(payload.portalUrl, "#78350F"),
    generateSafeQrDataUrl(payload.googleCalQrUrl, "#065F46")
  ]);

  return {
    payload,
    portalQrDataUrl,
    calendarQrDataUrl
  };
}

/**
 * Captures the 900px Child Future PDF from DOM obeying baggona-pdf-layout-guard.
 */
export async function captureBalaBhavishyaPdf(
  containerEl: HTMLElement,
  fileName: string = "Baggona_Child_Future_100Day_Quest.pdf",
  autoSave: boolean = true,
  onProgress?: (progress: number, stageText: string) => void
): Promise<jsPDF> {
  onProgress?.(92, "ಬಾಲ ಭವಿಷ್ಯ ಮತ್ತು ೧೦೦ ದಿನಗಳ ಕ್ವೆಸ್ಟ್ ಗ್ರಂಥ ಮುದ್ರಣ ಸಿದ್ಧತೆ...");

  const pdfWidthMm = 210;
  const contentXMm = 7.5;
  const contentWidthMm = pdfWidthMm - contentXMm * 2; // 195mm inside double gold border
  const borderClearanceMm = 8.5;

  const parentEl = containerEl.parentElement;
  const originalParentStyle = parentEl?.getAttribute("style") || "";
  const originalContainerStyle = containerEl.getAttribute("style") || "";

  try {
    if (parentEl && parentEl !== document.body && parentEl.id !== "root") {
      parentEl.setAttribute(
        "style",
        "position: fixed; left: 0px; top: 0px; z-index: -9999; pointer-events: none; opacity: 1; visibility: visible; width: 900px; height: auto; overflow: visible; background-color: #FFF7ED;"
      );
    }
    containerEl.style.width = "900px";
    containerEl.style.opacity = "1";
    containerEl.style.visibility = "visible";
    containerEl.style.height = "auto";
    containerEl.style.overflow = "visible";
    containerEl.style.boxSizing = "border-box";

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {}
    }
    await new Promise((r) => setTimeout(r, 350));

    const sections = Array.from(containerEl.querySelectorAll(".pdf-section")) as HTMLElement[];
    if (!sections.length) {
      throw new Error("No .pdf-section elements found inside Child Future container.");
    }

    interface MeasuredLink {
      relXMm: number;
      relYMm: number;
      wMm: number;
      hMm: number;
      url: string;
    }
    const renderedSections: { imgData: string; heightMm: number; name: string; links: MeasuredLink[] }[] = [];

    for (let i = 0; i < sections.length; i++) {
      const sectionEl = sections[i]!;
      const sectionName = sectionEl.getAttribute("data-section") || `section-${i}`;
      onProgress?.(93 + Math.floor((i / sections.length) * 5), `Printing ${sectionName} (${i + 1}/${sections.length})...`);

      const tempBox = document.createElement("div");
      tempBox.style.position = "fixed";
      tempBox.style.left = "0px";
      tempBox.style.top = "0px";
      tempBox.style.width = "900px";
      tempBox.style.boxSizing = "border-box";
      tempBox.style.overflowX = "hidden";
      tempBox.style.overflowY = "visible";
      tempBox.style.zIndex = "-9999";
      tempBox.style.backgroundColor = "#FFF7ED";
      tempBox.style.pointerEvents = "none";
      tempBox.style.opacity = "1";
      tempBox.style.fontFamily = "'Noto Serif Kannada', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Noto Sans Telugu', 'Noto Sans Tamil', 'Noto Sans Malayalam', Georgia, serif";
      tempBox.style.letterSpacing = "normal";
      tempBox.style.textIndent = "0px";
      tempBox.className = "bg-orange-50 text-amber-950 font-serif";

      const sectionClone = sectionEl.cloneNode(true) as HTMLElement;
      sectionClone.style.display = "block";
      sectionClone.style.width = "100%";
      sectionClone.style.maxWidth = "900px";
      sectionClone.style.boxSizing = "border-box";
      sectionClone.style.margin = "0";
      sectionClone.style.overflowX = "hidden";
      sectionClone.style.letterSpacing = "normal";
      sectionClone.style.textIndent = "0px";
      sectionClone.querySelectorAll("*").forEach((el) => {
        const htmlEl = el as HTMLElement;
        if (htmlEl.style) {
          htmlEl.style.letterSpacing = "normal";
          htmlEl.style.textIndent = "0px";
          htmlEl.style.boxSizing = "border-box";
          if (htmlEl.style.filter && htmlEl.style.filter.includes("drop-shadow")) {
            htmlEl.style.filter = "none";
          }
          if (htmlEl.tagName === "P" || htmlEl.tagName === "DIV" || htmlEl.tagName === "SPAN") {
            htmlEl.style.overflowWrap = "anywhere";
          }
        }
      });

      tempBox.appendChild(sectionClone);
      document.body.appendChild(tempBox);

      const trueHeight = Math.max(
        tempBox.scrollHeight,
        tempBox.offsetHeight,
        sectionClone.scrollHeight,
        sectionClone.offsetHeight,
        200
      );
      tempBox.style.height = `${trueHeight}px`;

      const boxRect = tempBox.getBoundingClientRect();
      const rawAnchors = Array.from(sectionClone.querySelectorAll("a[href]")) as HTMLAnchorElement[];
      const measuredLinkRects = rawAnchors
        .map((anchor) => {
          const href = anchor.getAttribute("href") || "";
          const r = anchor.getBoundingClientRect();
          if (!href || r.width <= 0 || r.height <= 0 || boxRect.width <= 0 || boxRect.height <= 0) return null;
          return {
            relXRatio: (r.left - boxRect.left) / boxRect.width,
            relYRatio: (r.top - boxRect.top) / boxRect.height,
            wRatio: r.width / boxRect.width,
            hRatio: r.height / boxRect.height,
            url: href
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const sectionScale = trueHeight * 2 > 15000 ? Math.max(1, Math.floor(15000 / trueHeight)) : 2;
      let canvas: HTMLCanvasElement | null = null;
      try {
        canvas = await html2canvas(tempBox, {
          scale: sectionScale,
          useCORS: true,
          logging: false,
          backgroundColor: "#FFF7ED",
          allowTaint: true,
          scrollX: 0,
          scrollY: 0,
          width: 900,
          height: trueHeight,
          windowWidth: 900,
          windowHeight: trueHeight + 500
        });
      } finally {
        if (tempBox.parentElement) document.body.removeChild(tempBox);
      }

      if (!canvas || canvas.width === 0 || canvas.height === 0) continue;

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const heightMm = (canvas.height * contentWidthMm) / canvas.width;
      const links: MeasuredLink[] = measuredLinkRects.map((m) => ({
        relXMm: m.relXRatio * contentWidthMm,
        relYMm: m.relYRatio * heightMm,
        wMm: m.wRatio * contentWidthMm,
        hMm: m.hRatio * heightMm,
        url: m.url
      }));
      renderedSections.push({ imgData, heightMm, name: sectionName, links });
    }

    const totalPdfHeightMm = renderedSections.reduce((sum, s) => sum + s.heightMm, 0);
    if (totalPdfHeightMm <= 0) {
      throw new Error("Child Future PDF captured height is zero.");
    }

    const MAX_SAFE_PAGE_CONTENT_MM = 5000 - borderClearanceMm * 2;
    const pages: { sections: typeof renderedSections; contentHeightMm: number }[] = [];
    if (totalPdfHeightMm <= MAX_SAFE_PAGE_CONTENT_MM) {
      pages.push({ sections: renderedSections, contentHeightMm: totalPdfHeightMm });
    } else {
      const targetHalf = Math.ceil(totalPdfHeightMm / 2);
      let acc: typeof renderedSections = [];
      let accH = 0;
      for (let i = 0; i < renderedSections.length; i++) {
        const sec = renderedSections[i]!;
        if (acc.length >= 2 && accH >= targetHalf && renderedSections.length - i >= 1) {
          pages.push({ sections: acc, contentHeightMm: accH });
          acc = [sec];
          accH = sec.heightMm;
        } else {
          acc.push(sec);
          accH += sec.heightMm;
        }
      }
      if (acc.length > 0) pages.push({ sections: acc, contentHeightMm: accH });
    }

    const firstTotalMm = pages[0]!.contentHeightMm + borderClearanceMm * 2;
    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: [pdfWidthMm, firstTotalMm],
      compress: true
    });

    for (let pIdx = 0; pIdx < pages.length; pIdx++) {
      const page = pages[pIdx]!;
      const pageTotalMm = page.contentHeightMm + borderClearanceMm * 2;
      if (pIdx > 0) {
        pdf.addPage([pdfWidthMm, pageTotalMm], "p");
      }

      // Royal parchment background
      pdf.setFillColor(255, 247, 237); // #FFF7ED
      pdf.rect(0, 0, pdfWidthMm, pageTotalMm, "F");

      // Double luxury gold borders
      pdf.setDrawColor(180, 120, 20);
      pdf.setLineWidth(0.7);
      pdf.rect(4, 4, pdfWidthMm - 8, pageTotalMm - 8);
      pdf.setLineWidth(0.35);
      pdf.rect(6, 6, pdfWidthMm - 12, pageTotalMm - 12);

      let cursorY = borderClearanceMm;
      for (const sec of page.sections) {
        pdf.addImage(sec.imgData, "JPEG", contentXMm, cursorY, contentWidthMm, sec.heightMm, undefined, "FAST");
        for (const link of sec.links) {
          if (typeof (pdf as any).link === "function") {
            (pdf as any).link(
              contentXMm + link.relXMm,
              cursorY + link.relYMm,
              link.wMm,
              link.hMm,
              { url: link.url }
            );
          }
        }
        cursorY += sec.heightMm;
      }
    }

    onProgress?.(100, "ಬಾಲ ಭವಿಷ್ಯ PDF ಸಿದ್ಧವಾಗಿದೆ!");
    if (autoSave) {
      pdf.save(fileName);
    }
    return pdf;
  } finally {
    if (parentEl && parentEl !== document.body && parentEl.id !== "root") {
      if (originalParentStyle) {
        parentEl.setAttribute("style", originalParentStyle);
      } else {
        parentEl.removeAttribute("style");
      }
    }
    if (originalContainerStyle) {
      containerEl.setAttribute("style", originalContainerStyle);
    } else {
      containerEl.removeAttribute("style");
    }
  }
}
