import React from "react";
import ReactDOM from "react-dom/client";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { domToJpeg, domToPng } from "modern-screenshot";
import {
  ComicBookRenderer,
  COMIC_PRINT_BASE_CSS,
  WhatsAppShareCardView,
  getComicFontStacks,
} from "./ComicBookRenderer";
import type { AstrologyDataJSON, ComicBookScript, SupportedComicLanguage } from "./schemas";

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

async function loadComicFontsForLanguage(lang: SupportedComicLanguage): Promise<void> {
  try {
    await Promise.allSettled([
      import("@fontsource/bangers/400.css"),
      import("@fontsource/comic-neue/400.css"),
      import("@fontsource/comic-neue/700.css"),
      ...(lang === "kn"
        ? [
            import("@fontsource/noto-sans-kannada/400.css"),
            import("@fontsource/noto-sans-kannada/700.css"),
            import("@fontsource/noto-sans-kannada/800.css"),
            import("@fontsource/noto-sans-kannada/900.css"),
            import("@fontsource/noto-serif-kannada/400.css"),
            import("@fontsource/noto-serif-kannada/700.css"),
          ]
        : lang === "hi" || lang === "mr"
          ? [
              import("@fontsource/noto-sans-devanagari/400.css"),
              import("@fontsource/noto-sans-devanagari/700.css"),
            ]
          : lang === "ta"
            ? [
                import("@fontsource/noto-sans-tamil/400.css"),
                import("@fontsource/noto-sans-tamil/700.css"),
              ]
            : lang === "te"
              ? [
                  import("@fontsource/noto-sans-telugu/400.css"),
                  import("@fontsource/noto-sans-telugu/700.css"),
                ]
              : lang === "ml"
                ? [
                    import("@fontsource/noto-sans-malayalam/400.css"),
                    import("@fontsource/noto-sans-malayalam/700.css"),
                  ]
                : []),
    ]);
  } catch {
    // Non-blocking: index.html Noto fonts remain active
  }
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 2500)),
      ]);
    } catch {
      // Proceed cleanly
    }
  }
}

async function waitForImagesInContainer(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll("img"));
  if (imgs.length === 0) return;
  await Promise.race([
    Promise.all(
      imgs.map(async (img) => {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          });
        }
        if (typeof img.decode === "function") {
          try {
            await img.decode();
          } catch {
            // Non-fatal
          }
        }
      })
    ),
    new Promise<void>((resolve) => setTimeout(resolve, 2500)),
  ]);
}

function fitPageTextBeforeCapture(pageEl: HTMLElement, _lang: SupportedComicLanguage): void {
  const minFontPx = 12.26; // 9.2pt strict floor
  const stepPx = 0.533;
  const headerTexts = Array.from(
    pageEl.querySelectorAll<HTMLElement>(".chapter-title-text, .act-label-badge")
  );
  for (const hEl of headerTexts) {
    hEl.style.textOverflow = "clip";
    let steps = 0;
    while (hEl.scrollWidth > hEl.clientWidth + 2 && steps < 6) {
      const fs = Number.parseFloat(getComputedStyle(hEl).fontSize || "13");
      if (fs - stepPx < 10.5) break;
      hEl.style.fontSize = `${(fs - stepPx).toFixed(2)}px`;
      steps += 1;
    }
  }

  const textTargets = Array.from(
    pageEl.querySelectorAll<HTMLElement>(".speech-bubble, .narration-box, .sfx-burst")
  );
  for (const el of textTargets) {
    el.style.overflowWrap = "anywhere";
    const target = el.querySelector<HTMLElement>(".speech-text") || el;
    let steps = 0;
    while (
      (target.scrollHeight > target.clientHeight + 1 || target.scrollWidth > target.clientWidth + 1) &&
      steps < 8
    ) {
      const fs = Number.parseFloat(getComputedStyle(el).fontSize || "13");
      if (fs - stepPx < minFontPx) break;
      el.style.fontSize = `${(fs - stepPx).toFixed(2)}px`;
      el.style.padding = "3px 7px";
      steps += 1;
    }
  }

  const panels = Array.from(pageEl.querySelectorAll<HTMLElement>(".comic-panel"));
  for (const panel of panels) {
    for (let healStep = 0; healStep < 8; healStep += 1) {
      const panelRect = panel.getBoundingClientRect();
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(".speaker-badge, .speech-bubble, .narration-box, .sfx-burst")
      );
      const boxes = Array.from(
        panel.querySelectorAll<HTMLElement>(".speech-bubble, .narration-box, .sfx-burst")
      );
      const needsHeal = items.some((item) => {
        const r = item.getBoundingClientRect();
        return r.top < panelRect.top + 2 || r.bottom > panelRect.bottom - 2 || r.left < panelRect.left + 2 || r.right > panelRect.right - 2;
      });
      if (!needsHeal) break;
      for (const box of boxes) {
        const fs = Number.parseFloat(getComputedStyle(box).fontSize || "13");
        if (fs - stepPx >= minFontPx) {
          box.style.fontSize = `${(fs - stepPx).toFixed(2)}px`;
        }
        box.style.padding = "3px 6px";
        box.style.marginBottom = "3px";
      }
      const topDock = panel.querySelector<HTMLElement>(".panel-top-dock");
      const bottomDock = panel.querySelector<HTMLElement>(".panel-bottom-dock");
      if (topDock) {
        topDock.style.padding = "2px 2px 0 2px";
        topDock.style.gap = "3px";
      }
      if (bottomDock) {
        bottomDock.style.padding = "2px 2px 2px 2px";
        bottomDock.style.gap = "4px";
      }
    }
  }
}

function dataUrlToByteLength(dataUrl: string): number {
  const b64 = dataUrl.includes(",") ? dataUrl.split(",")[1] || "" : dataUrl;
  return Math.floor((b64.length * 3) / 4);
}

function buildScopedComicPrintCss(bodyFont: string): string {
  const scopedBase = COMIC_PRINT_BASE_CSS.replace(
    /html,\s*body\s*\{[^}]*\}/,
    `.baggona-comic-client-root { margin: 0; padding: 0; background: #FAF4E6; font-family: ${bodyFont}; }`
  );
  return `${scopedBase}
  .baggona-comic-client-root, .baggona-comic-client-root * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .baggona-comic-client-root .comic-a4-page {
    width: ${A4_WIDTH_PX}px !important;
    height: ${A4_HEIGHT_PX}px !important;
    min-height: ${A4_HEIGHT_PX}px !important;
    max-height: ${A4_HEIGHT_PX}px !important;
  }`;
}

async function renderNodeToRoot(element: React.ReactElement, container: HTMLElement): Promise<() => void> {
  const root = ReactDOM.createRoot(container);
  root.render(element);
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  return () => {
    try {
      root.unmount();
    } catch {
      // Ignore unmount errors
    }
  };
}

export async function renderComicBookPdfInBrowser(params: {
  script: ComicBookScript;
  astrology: AstrologyDataJSON;
  qrDataUrl: string;
  onPageProgress?: (rendered: number, total: number) => void;
}): Promise<{
  pdfBase64: string;
  pdfSizeBytes: number;
  shareCardBase64: string;
  shareCardSizeBytes: number;
  page1CoverDataUrl: string;
  page2PreviewDataUrl: string;
}> {
  if (typeof document === "undefined") {
    throw new Error("Browser DOM is required to render the client comic PDF.");
  }

  const { script, astrology, qrDataUrl, onPageProgress } = params;
  await loadComicFontsForLanguage(script.language);
  const { bodyFont } = getComicFontStacks(script.language);
  const scopedCss = buildScopedComicPrintCss(bodyFont);

  // Off-screen host positioned at (0,0) per baggona-pdf-layout-guard (never negative left offsets)
  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "0px";
  host.style.top = "0px";
  host.style.width = `${A4_WIDTH_PX}px`;
  host.style.height = "0px";
  host.style.overflow = "hidden";
  host.style.opacity = "0";
  host.style.pointerEvents = "none";
  host.style.zIndex = "-1";
  document.body.appendChild(host);

  let cleanupMain: (() => void) | null = null;
  let pdf: jsPDF | null = null;
  let page1CoverDataUrl = "";
  let page2PreviewDataUrl = "";
  let shareCardBase64 = "";

  try {
    const mountDiv = document.createElement("div");
    host.appendChild(mountDiv);

    cleanupMain = await renderNodeToRoot(
      React.createElement(
        "div",
        { className: "baggona-comic-client-root", "data-lang": script.language },
        React.createElement("style", null, scopedCss),
        React.createElement(ComicBookRenderer, { script, astrology })
      ),
      mountDiv
    );

    await waitForImagesInContainer(mountDiv);
    const pages = Array.from(mountDiv.querySelectorAll<HTMLElement>("section.comic-a4-page"));
    if (pages.length === 0) {
      throw new Error("Comic renderer produced 0 pages in browser.");
    }

    for (let i = 0; i < pages.length; i += 1) {
      const pageEl = pages[i]!;
      onPageProgress?.(i + 1, pages.length);

      const pageBox = document.createElement("div");
      pageBox.className = "baggona-comic-client-root";
      pageBox.setAttribute("data-lang", script.language);
      pageBox.style.position = "fixed";
      pageBox.style.left = "0px";
      pageBox.style.top = "0px";
      pageBox.style.width = `${A4_WIDTH_PX}px`;
      pageBox.style.height = `${A4_HEIGHT_PX}px`;
      pageBox.style.zIndex = "999999";
      pageBox.style.backgroundColor = "#FAF4E6";
      pageBox.style.pointerEvents = "none";
      pageBox.style.overflow = "hidden";

      const styleClone = document.createElement("style");
      styleClone.textContent = scopedCss;
      const clonedPage = pageEl.cloneNode(true) as HTMLElement;
      pageBox.appendChild(styleClone);
      pageBox.appendChild(clonedPage);
      document.body.appendChild(pageBox);

      try {
        await waitForImagesInContainer(pageBox);
        fitPageTextBeforeCapture(clonedPage, script.language);
        await new Promise((r) => setTimeout(r, 15));

        let imgData = "";
        try {
          const msUrl = await domToJpeg(pageBox, {
            scale: 1.75,
            width: A4_WIDTH_PX,
            height: A4_HEIGHT_PX,
            backgroundColor: "#FAF4E6",
            quality: 0.9,
          });
          if (msUrl && msUrl.startsWith("data:image/") && msUrl.length > 3000) {
            imgData = msUrl;
          }
        } catch {
          // Fallback below
        }

        if (!imgData) {
          const canvas = await html2canvas(pageBox, {
            scale: 1.75,
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: "#FAF4E6",
            width: A4_WIDTH_PX,
            height: A4_HEIGHT_PX,
            windowWidth: A4_WIDTH_PX,
          });
          imgData = canvas.toDataURL("image/jpeg", 0.9);
        }

        if (i === 0) page1CoverDataUrl = imgData;
        if (i === 1) page2PreviewDataUrl = imgData;

        if (!pdf) {
          pdf = new jsPDF({
            orientation: "p",
            unit: "mm",
            format: "a4",
            compress: true,
          });
        } else {
          pdf.addPage("a4", "p");
        }
        pdf.addImage(imgData, "JPEG", 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM);
      } finally {
        if (document.body.contains(pageBox)) {
          document.body.removeChild(pageBox);
        }
      }
    }

    // Render 1080x1920 WhatsApp Status Share Card
    const shareHost = document.createElement("div");
    shareHost.style.position = "fixed";
    shareHost.style.left = "0px";
    shareHost.style.top = "0px";
    shareHost.style.width = "1080px";
    shareHost.style.height = "1920px";
    shareHost.style.zIndex = "999999";
    shareHost.style.pointerEvents = "none";
    shareHost.style.overflow = "hidden";
    document.body.appendChild(shareHost);

    let cleanupShare: (() => void) | null = null;
    try {
      cleanupShare = await renderNodeToRoot(
        React.createElement(
          "div",
          { style: { width: "1080px", height: "1920px", fontFamily: bodyFont } },
          React.createElement(WhatsAppShareCardView, { script, qrDataUrl })
        ),
        shareHost
      );
      await waitForImagesInContainer(shareHost);
      try {
        shareCardBase64 = await domToPng(shareHost, {
          scale: 1,
          width: 1080,
          height: 1920,
          backgroundColor: "#0B1026",
        });
      } catch {
        const canvas = await html2canvas(shareHost, {
          scale: 1,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: "#0B1026",
          width: 1080,
          height: 1920,
        });
        shareCardBase64 = canvas.toDataURL("image/png");
      }
    } finally {
      cleanupShare?.();
      if (document.body.contains(shareHost)) {
        document.body.removeChild(shareHost);
      }
    }

    if (!pdf) {
      throw new Error("Comic PDF renderer produced an empty PDF.");
    }

    const pdfDataUri = pdf.output("datauristring");
    const pdfBase64 = pdfDataUri.includes(",") ? pdfDataUri.split(",")[1] || "" : pdfDataUri;
    const resolvedShare = shareCardBase64 || page1CoverDataUrl;

    return {
      pdfBase64,
      pdfSizeBytes: dataUrlToByteLength(pdfBase64),
      shareCardBase64: resolvedShare,
      shareCardSizeBytes: dataUrlToByteLength(resolvedShare),
      page1CoverDataUrl: page1CoverDataUrl || resolvedShare,
      page2PreviewDataUrl,
    };
  } finally {
    cleanupMain?.();
    if (document.body.contains(host)) {
      document.body.removeChild(host);
    }
  }
}
