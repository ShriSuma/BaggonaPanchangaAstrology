import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import QRCode from "qrcode";
import { loadOptionalSharp } from "./security/optionalSharp";

type Browser = import("playwright").Browser;
import {
  ComicBookRenderer,
  COMIC_PRINT_BASE_CSS,
  getComicFontStacks,
  WhatsAppShareCardView,
} from "./ComicBookRenderer";
import { buildEmbeddedFontCss } from "./fontLoader";
import { sanitizeScriptLocalization7L } from "./localizationGuard";
import type { AstrologyDataJSON, ComicBookScript, SupportedComicLanguage } from "./schemas";

export interface ImageLoadCheck {
  totalImages: number;
  brokenImages: number;
  loadedFonts: number;
}

export interface ComicLayoutGuardReport {
  totalPages: number;
  totalPanels: number;
  overflowFixesApplied: number;
  overlapFixesApplied: number;
  headerEllipsisTruncations: number;
  truncatedEllipsisCards: number;
  remainingOverlaps: number;
  remainingClippedElements: number;
  topClip: number;
  bottomClip: number;
  leftRightClip: number;
  diagnostics: string[];
}

export interface ComicPdfExportResult {
  pdfBuffer: Buffer;
  shareCardPngBuffer: Buffer;
  shareCardBase64: string;
  qrTargetUrl: string;
  qrDataUrl: string;
  pageCount: number;
  pdfSizeBytes: number;
  shareCardSizeBytes: number;
  generationMs: number;
  imageCheck: ImageLoadCheck;
  layoutGuard: ComicLayoutGuardReport;
  pageScreenshots?: Array<{ pageNumber: number; pngBuffer: Buffer }>;
}

/**
 * Generates a high-contrast local scannable QR code PNG DataURL with zero external tracking dependencies.
 */
export async function generateQrDataUrl(targetUrl: string): Promise<string> {
  const safeUrl = targetUrl.trim().slice(0, 580);
  return QRCode.toDataURL(safeUrl, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 340,
    color: {
      dark: "#141414",
      light: "#FFFFFF",
    },
  });
}

/**
 * Attaches a crisp local QR DataURL to Page 37 backCoverMetadata if present.
 */
export async function attachQrCodeToScript(script: ComicBookScript): Promise<{
  scriptWithQr: ComicBookScript;
  qrTargetUrl: string;
  qrDataUrl: string;
}> {
  const backPage = script.pages.find((p) => p.layoutTemplate === "back_cover_upsell") || script.pages[36];
  const qrTargetUrl =
    backPage?.backCoverMetadata?.qrTargetUrl ||
    `https://baggonapanchanga.com/?ref=${encodeURIComponent(script.scriptId)}&lang=${script.language}&offer=family-pack`;

  const qrDataUrl = await generateQrDataUrl(qrTargetUrl);

  const pages = script.pages.map((p) => {
    if (p.layoutTemplate !== "back_cover_upsell" || !p.backCoverMetadata) return p;
    return {
      ...p,
      backCoverMetadata: {
        ...p.backCoverMetadata,
        qrTargetUrl,
        qrDataUrl,
      },
    };
  });

  return {
    scriptWithQr: { ...script, pages },
    qrTargetUrl,
    qrDataUrl,
  };
}

const SAFE_RASTER_DATA_URI_RX = /^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

/**
 * Strips any non-base64 raster image URI (blocks external https:// SSRF, file://, javascript:, or SVG XSS).
 */
export function sanitizeDataImageUri(raw: string | undefined): string {
  const clean = String(raw || "").trim();
  return SAFE_RASTER_DATA_URI_RX.test(clean) ? clean : "";
}

function sanitizeScriptMediaForHtml(script: ComicBookScript): ComicBookScript {
  return {
    ...script,
    pages: script.pages.map((page) => ({
      ...page,
      panels: page.panels.map((panel) => ({
        ...panel,
        ...(panel.artImageDataUrl
          ? { artImageDataUrl: sanitizeDataImageUri(panel.artImageDataUrl) || undefined }
          : {}),
      })),
      ...(page.backCoverMetadata
        ? {
            backCoverMetadata: {
              ...page.backCoverMetadata,
              ...(page.backCoverMetadata.qrDataUrl
                ? { qrDataUrl: sanitizeDataImageUri(page.backCoverMetadata.qrDataUrl) || undefined }
                : {}),
            },
          }
        : {}),
    })),
  };
}

/**
 * Compiles the full standalone HTML document with inlined @font-face rules
 * for Playwright HarfBuzz PDF rendering (XSS-escaped & untrusted image URLs stripped).
 */
export function renderComicHtmlDocument(params: {
  script: ComicBookScript;
  astrology: AstrologyDataJSON;
  pageFilter?: number[];
  embedAllFonts?: boolean;
}): string {
  const safeScript = sanitizeScriptMediaForHtml(params.script);
  const fontCss = buildEmbeddedFontCss(params.embedAllFonts ? "all" : safeScript.language);
  const { bodyFont } = getComicFontStacks(safeScript.language);
  const bodyMarkup = renderToStaticMarkup(
    React.createElement(ComicBookRenderer, {
      script: safeScript,
      astrology: params.astrology,
      pageFilter: params.pageFilter,
    })
  );

  return `<!DOCTYPE html>
<html lang="${escapeHtml(safeScript.language)}" data-lang="${escapeHtml(safeScript.language)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(safeScript.heroName)} - ${escapeHtml(safeScript.seriesTitle)}</title>
  <style>
    ${fontCss}
    ${COMIC_PRINT_BASE_CSS}
    body {
      font-family: ${bodyFont};
    }
  </style>
</head>
<body>
  ${bodyMarkup}
</body>
</html>`;
}

/**
 * Compiles standalone 1080x1920 WhatsApp Status Share Card HTML.
 */
export function renderWhatsAppShareCardHtml(params: {
  script: ComicBookScript;
  qrDataUrl: string;
}): string {
  const safeScript = sanitizeScriptMediaForHtml(params.script);
  const safeQr = sanitizeDataImageUri(params.qrDataUrl);
  const fontCss = buildEmbeddedFontCss(safeScript.language);
  const { bodyFont } = getComicFontStacks(safeScript.language);
  const markup = renderToStaticMarkup(
    React.createElement(WhatsAppShareCardView, {
      script: safeScript,
      qrDataUrl: safeQr,
    })
  );

  return `<!DOCTYPE html>
<html lang="${escapeHtml(safeScript.language)}" data-lang="${escapeHtml(safeScript.language)}">
<head>
  <meta charset="UTF-8" />
  <style>
    ${fontCss}
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { margin: 0; padding: 0; width: 1080px; height: 1920px; overflow: hidden; font-family: ${bodyFont}; }
    .indic-safe { letter-spacing: normal !important; font-feature-settings: "kern" 1, "liga" 1, "clig" 1; line-height: 1.44; }
  </style>
</head>
<body>
  ${markup}
</body>
</html>`;
}

export function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Intercepts all Chromium requests and strictly blocks external HTTP/HTTPS/file/WS traffic
 * during PDF generation (allowing ONLY `data:` URIs and `about:`).
 */
export async function lockPlaywrightPageNetwork(
  page: import("playwright").Page,
  onBlockedUrl?: (blockedUrl: string) => void
): Promise<void> {
  await page.route("**/*", (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.startsWith("data:") || reqUrl.startsWith("about:")) {
      return route.continue();
    }
    onBlockedUrl?.(reqUrl);
    return route.abort("blockedbyclient");
  });
}

type PlaywrightModule = typeof import("playwright");

async function loadPlaywright(): Promise<PlaywrightModule> {
  const pkgName = "playwright";
  return (await import(/* @vite-ignore */ pkgName)) as PlaywrightModule;
}

export async function isPlaywrightBrowserAvailable(): Promise<boolean> {
  const customExe =
    process.env.CHROMIUM_EXECUTABLE_PATH?.trim() ||
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?.trim();
  if (customExe) {
    return fs.existsSync(customExe);
  }
  // Standard Vercel / AWS Lambda containers do not ship Playwright's Chromium binary
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return false;
  }
  try {
    const { chromium } = await loadPlaywright();
    const exePath = chromium.executablePath();
    return Boolean(exePath && fs.existsSync(exePath));
  } catch {
    return false;
  }
}

export async function launchPlaywrightBrowser(): Promise<Browser> {
  const executablePath =
    process.env.CHROMIUM_EXECUTABLE_PATH?.trim() ||
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?.trim() ||
    undefined;

  const { chromium } = await loadPlaywright();
  return chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--font-render-hinting=none",
    ],
  });
}

async function ensureBrowserEvalCompat(page: import("playwright").Page): Promise<void> {
  await page.addInitScript("window.__name = window.__name || function(t) { return t; };");
  await page.evaluate("window.__name = window.__name || function(t) { return t; };");
}

async function verifyFontsAndImages(page: import("playwright").Page): Promise<ImageLoadCheck> {
  await ensureBrowserEvalCompat(page);
  return page.evaluate(async () => {
    await document.fonts.ready;
    const loadedFonts = Array.from(document.fonts).filter((f) => f.status === "loaded").length;
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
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
            // Checked via naturalWidth below
          }
        }
      })
    );
    const brokenImages = imgs.filter((img) => !img.complete || img.naturalWidth <= 0).length;
    return {
      totalImages: imgs.length,
      brokenImages,
      loadedFonts,
    };
  });
}

/**
 * Runs an automated DOM overflow, collision, and boundary-clipping auto-heal pass
 * across every `.comic-page`, `.comic-panel`, `.speech-bubble`, `.narration-box`,
 * `.sfx-burst`, and `.lore-graphic` before Playwright exports the PDF.
 */
export async function runComicLayoutGuard(
  page: import("playwright").Page,
  lang: SupportedComicLanguage
): Promise<ComicLayoutGuardReport> {
  await ensureBrowserEvalCompat(page);
  return page.evaluate((langCode) => {
    const _isIndic = langCode !== "en";
    const minFontPx = 12.26; // 9.2pt strict print readability floor
    const stepPx = 0.533; // 0.4pt step shrink
    let overflowFixesApplied = 0;
    let overlapFixesApplied = 0;

    const rectsOverlap = (a: DOMRect, b: DOMRect, tol = 0.5): boolean => {
      const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      return xOverlap > tol && yOverlap > tol;
    };

    const panelEdgeClips = (child: DOMRect, panelRect: DOMRect, inset = 2) => ({
      top: child.top < panelRect.top + inset,
      bottom: child.bottom > panelRect.bottom - inset,
      leftRight: child.left < panelRect.left + inset || child.right > panelRect.right - inset,
    });

    const isOuterClipped = (child: DOMRect, parent: DOMRect, tol = 1.5): boolean =>
      child.left < parent.left - tol ||
      child.right > parent.right + tol ||
      child.top < parent.top - tol ||
      child.bottom > parent.bottom + tol;

    const hasTextOverflow = (el: HTMLElement): boolean => {
      const target = el.querySelector<HTMLElement>(".speech-text") || el;
      return target.scrollHeight > target.clientHeight + 1 || target.scrollWidth > target.clientWidth + 1;
    };

    // Pass 0: Guarantee zero header top-edge clipping or ellipsis (...) truncation
    const headerTexts = Array.from(
      document.querySelectorAll<HTMLElement>(".chapter-title-text, .act-label-badge")
    );
    for (const hEl of headerTexts) {
      hEl.style.textOverflow = "clip";
      let hSteps = 0;
      while (hEl.scrollWidth > hEl.clientWidth + 2 && hSteps < 6) {
        const fs = Number.parseFloat(getComputedStyle(hEl).fontSize || "13");
        if (fs - stepPx < 10.5) break;
        hEl.style.fontSize = `${(fs - stepPx).toFixed(2)}px`;
        overflowFixesApplied += 1;
        hSteps += 1;
      }
    }

    // Pass 1: Heal text scroll overflow inside lettering containers & badges
    const textTargets = Array.from(
      document.querySelectorAll<HTMLElement>(".speech-bubble, .narration-box, .sfx-burst")
    );
    for (const el of textTargets) {
      el.style.overflowWrap = "anywhere";
      let steps = 0;
      while (hasTextOverflow(el) && steps < 8) {
        const fs = Number.parseFloat(getComputedStyle(el).fontSize || "13");
        if (fs - stepPx < minFontPx) break;
        el.style.fontSize = `${(fs - stepPx).toFixed(2)}px`;
        el.style.padding = "3px 7px";
        overflowFixesApplied += 1;
        steps += 1;
      }
    }

    // Pass 2: Heal panel top-dock / bottom-dock / badge / bubble / caption edge inset (>= 2px inside panel) and overlap
    const panels = Array.from(document.querySelectorAll<HTMLElement>(".comic-panel"));
    for (const panel of panels) {
      let healStep = 0;
      while (healStep < 8) {
        const items = Array.from(
          panel.querySelectorAll<HTMLElement>(".speaker-badge, .speech-bubble, .narration-box, .sfx-burst")
        );
        const siblingBoxes = Array.from(
          panel.querySelectorAll<HTMLElement>(".speech-bubble, .narration-box, .sfx-burst")
        );
        const panelRect = panel.getBoundingClientRect();
        const topDock = panel.querySelector<HTMLElement>(".panel-top-dock");
        const bottomDock = panel.querySelector<HTMLElement>(".panel-bottom-dock");
        let hasIssue = Boolean(
          topDock &&
            bottomDock &&
            rectsOverlap(topDock.getBoundingClientRect(), bottomDock.getBoundingClientRect(), 0.5)
        );

        if (!hasIssue) {
          for (const item of items) {
            const rA = item.getBoundingClientRect();
            const c = panelEdgeClips(rA, panelRect, 2);
            if (c.top || c.bottom || c.leftRight || hasTextOverflow(item)) {
              hasIssue = true;
              break;
            }
          }
        }
        if (!hasIssue) {
          for (let i = 0; i < siblingBoxes.length; i += 1) {
            const rA = siblingBoxes[i]!.getBoundingClientRect();
            for (let j = i + 1; j < siblingBoxes.length; j += 1) {
              const rB = siblingBoxes[j]!.getBoundingClientRect();
              if (rectsOverlap(rA, rB, 0.5)) {
                hasIssue = true;
                break;
              }
            }
            if (hasIssue) break;
          }
        }

        if (!hasIssue) break;
        for (const box of siblingBoxes) {
          const fs = Number.parseFloat(getComputedStyle(box).fontSize || "13");
          if (fs - stepPx >= minFontPx) {
            box.style.fontSize = `${(fs - stepPx).toFixed(2)}px`;
          }
          box.style.padding = "3px 6px";
          box.style.marginBottom = "3px";
        }
        if (topDock) {
          topDock.style.padding = "2px 2px 0 2px";
          topDock.style.gap = "3px";
        }
        if (bottomDock) {
          bottomDock.style.padding = "2px 2px 2px 2px";
          bottomDock.style.gap = "4px";
        }
        overlapFixesApplied += 1;
        healStep += 1;
      }
    }

    // Pass 3: Strict final verification across all pages & panels
    const pages = Array.from(document.querySelectorAll<HTMLElement>(".comic-page"));
    let headerEllipsisTruncations = 0;
    let truncatedEllipsisCards = 0;
    let remainingOverlaps = 0;
    let remainingClippedElements = 0;
    let topClip = 0;
    let bottomClip = 0;
    let leftRightClip = 0;
    const diagnostics: string[] = [];

    const cards = Array.from(document.querySelectorAll<HTMLElement>(".five-year-card"));
    for (const c of cards) {
      const txt = c.textContent || "";
      if (txt.includes("…") || txt.trim().endsWith("...") || c.scrollHeight > c.clientHeight + 2) {
        truncatedEllipsisCards += 1;
        diagnostics.push(`5-year forecast card truncated or overflowed: "${txt.slice(0, 48)}"`);
      }
    }

    for (let pIdx = 0; pIdx < pages.length; pIdx += 1) {
      const pageEl = pages[pIdx]!;
      const pageRect = pageEl.getBoundingClientRect();

      const header = pageEl.querySelector<HTMLElement>(".chapter-header");
      if (header) {
        const hRect = header.getBoundingClientRect();
        if (isOuterClipped(hRect, pageRect, 1.5)) {
          remainingClippedElements += 1;
          diagnostics.push(`Page ${pIdx + 1}: chapter-header clipped`);
        }
        const hItems = Array.from(
          header.querySelectorAll<HTMLElement>(".chapter-title-text, .act-label-badge")
        );
        for (const hItem of hItems) {
          const style = getComputedStyle(hItem);
          const clippedWidth = hItem.scrollWidth > hItem.clientWidth + 2;
          if (clippedWidth || style.textOverflow === "ellipsis") {
            headerEllipsisTruncations += 1;
            diagnostics.push(`Page ${pIdx + 1}: header badge/title ellipsis or horizontal truncation`);
          }
        }
      }

      const lore = pageEl.querySelector<HTMLElement>(".lore-graphic");
      if (lore) {
        const lRect = lore.getBoundingClientRect();
        if (isOuterClipped(lRect, pageRect, 1.5)) {
          remainingClippedElements += 1;
          diagnostics.push(`Page ${pIdx + 1}: lore-graphic clipped outside page`);
        }
      }

      const pagePanels = Array.from(pageEl.querySelectorAll<HTMLElement>(".comic-panel"));
      for (let k = 0; k < pagePanels.length; k += 1) {
        const panel = pagePanels[k]!;
        const panelRect = panel.getBoundingClientRect();
        if (isOuterClipped(panelRect, pageRect, 2.0)) {
          remainingClippedElements += 1;
          diagnostics.push(`Page ${pIdx + 1} panel ${k + 1}: panel clipped outside A4 page`);
        }

        const clipTargets = Array.from(
          panel.querySelectorAll<HTMLElement>(".speaker-badge, .speech-bubble, .narration-box, .sfx-burst")
        );
        for (const targetEl of clipTargets) {
          const rA = targetEl.getBoundingClientRect();
          const c = panelEdgeClips(rA, panelRect, 2);
          if (c.top) topClip += 1;
          if (c.bottom) bottomClip += 1;
          if (c.leftRight) leftRightClip += 1;
          if (c.top || c.bottom || c.leftRight) {
            remainingClippedElements += 1;
            diagnostics.push(
              `Page ${pIdx + 1} panel ${k + 1}: ${targetEl.className} edge clip (top=${c.top}, bottom=${c.bottom}, lr=${c.leftRight})`
            );
          }
          if (!targetEl.classList.contains("speaker-badge") && hasTextOverflow(targetEl)) {
            remainingClippedElements += 1;
            diagnostics.push(`Page ${pIdx + 1} panel ${k + 1}: ${targetEl.className} text overflow`);
          }
        }

        const items = Array.from(
          panel.querySelectorAll<HTMLElement>(".speech-bubble, .narration-box, .sfx-burst")
        );
        for (let i = 0; i < items.length; i += 1) {
          const rA = items[i]!.getBoundingClientRect();
          for (let j = i + 1; j < items.length; j += 1) {
            const rB = items[j]!.getBoundingClientRect();
            if (rectsOverlap(rA, rB, 0.5)) {
              remainingOverlaps += 1;
              diagnostics.push(
                `Page ${pIdx + 1} panel ${k + 1}: sibling lettering overlap (${items[i]!.className} vs ${items[j]!.className})`
              );
            }
          }
        }
      }
    }

    return {
      totalPages: pages.length,
      totalPanels: panels.length,
      overflowFixesApplied,
      overlapFixesApplied,
      headerEllipsisTruncations,
      truncatedEllipsisCards,
      remainingOverlaps,
      remainingClippedElements,
      topClip,
      bottomClip,
      leftRightClip,
      diagnostics,
    };
  }, lang);
}

/**
 * Exports print-ready A4 Graphic Novel PDF and 1080x1920 WhatsApp Share Card PNG
 * using headless Playwright Chromium + HarfBuzz shaping.
 */
export async function exportComicBookPdfAndShareCard(params: {
  script: ComicBookScript;
  astrology: AstrologyDataJSON;
  pageFilter?: number[];
  capturePageScreenshots?: number[];
  strictLayoutGuard?: boolean;
}): Promise<ComicPdfExportResult> {
  const startedAt = Date.now();
  sanitizeScriptLocalization7L(params.script, params.astrology);
  const { scriptWithQr, qrTargetUrl, qrDataUrl } = await attachQrCodeToScript(params.script);

  const html = renderComicHtmlDocument({
    script: scriptWithQr,
    astrology: params.astrology,
    pageFilter: params.pageFilter,
  });

  const shareHtml = renderWhatsAppShareCardHtml({
    script: scriptWithQr,
    qrDataUrl,
  });

  const browser = await launchPlaywrightBrowser();
  try {
    // 1. Export A4 Comic Book PDF
    const pdfContext = await browser.newContext({
      viewport: { width: 794, height: 1123 },
      deviceScaleFactor: 2,
    });
    const pdfPage = await pdfContext.newPage();
    await lockPlaywrightPageNetwork(pdfPage);
    await ensureBrowserEvalCompat(pdfPage);
    await pdfPage.setContent(html, { waitUntil: "domcontentloaded", timeout: 60_000 });
    const imageCheck = await verifyFontsAndImages(pdfPage);
    if (imageCheck.brokenImages > 0) {
      throw new Error(`Comic PDF blocked: ${imageCheck.brokenImages} of ${imageCheck.totalImages} images failed to decode.`);
    }

    const layoutGuard = await runComicLayoutGuard(pdfPage, scriptWithQr.language);
    if (
      params.strictLayoutGuard !== false &&
      (layoutGuard.remainingOverlaps > 0 ||
        layoutGuard.remainingClippedElements > 0 ||
        layoutGuard.headerEllipsisTruncations > 0 ||
        layoutGuard.truncatedEllipsisCards > 0)
    ) {
      throw new Error(
        `Comic Layout Guard failed (${layoutGuard.remainingOverlaps} overlaps, ${layoutGuard.remainingClippedElements} clipped): ${layoutGuard.diagnostics.join(" | ")}`
      );
    }

    const pageScreenshots: Array<{ pageNumber: number; pngBuffer: Buffer }> = [];
    if (params.capturePageScreenshots && params.capturePageScreenshots.length > 0) {
      const renderedSections = await pdfPage.locator("section.comic-a4-page").all();
      const targetPageList =
        params.pageFilter && params.pageFilter.length > 0
          ? scriptWithQr.pages.filter((p) => params.pageFilter!.includes(p.pageNumber)).map((p) => p.pageNumber)
          : scriptWithQr.pages.map((p) => p.pageNumber);

      for (let i = 0; i < renderedSections.length; i += 1) {
        const pageNum = targetPageList[i];
        if (pageNum && params.capturePageScreenshots.includes(pageNum)) {
          const shot = await renderedSections[i]!.screenshot({ type: "png" });
          pageScreenshots.push({ pageNumber: pageNum, pngBuffer: shot });
        }
      }
    }

    const rawPdf = await pdfPage.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
    const pdfBuffer = Buffer.from(rawPdf);
    await pdfContext.close();

    // 2. Export 1080x1920 WhatsApp Status Share Card PNG
    const shareContext = await browser.newContext({
      viewport: { width: 1080, height: 1920 },
      deviceScaleFactor: 1,
    });
    const sharePage = await shareContext.newPage();
    await lockPlaywrightPageNetwork(sharePage);
    await ensureBrowserEvalCompat(sharePage);
    await sharePage.setContent(shareHtml, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await verifyFontsAndImages(sharePage);
    const rawSharePng = await sharePage.screenshot({ type: "png", fullPage: false });
    await shareContext.close();

    const sharp = await loadOptionalSharp();
    const shareCardPngBuffer = sharp
      ? await sharp(rawSharePng)
          .png({ compressionLevel: 9, palette: true, quality: 92 })
          .toBuffer()
      : Buffer.from(rawSharePng);

    const renderedPageCount =
      params.pageFilter && params.pageFilter.length > 0
        ? scriptWithQr.pages.filter((p) => params.pageFilter!.includes(p.pageNumber)).length
        : scriptWithQr.pages.length;

    return {
      pdfBuffer,
      shareCardPngBuffer,
      shareCardBase64: `data:image/png;base64,${shareCardPngBuffer.toString("base64")}`,
      qrTargetUrl,
      qrDataUrl,
      pageCount: renderedPageCount,
      pdfSizeBytes: pdfBuffer.length,
      shareCardSizeBytes: shareCardPngBuffer.length,
      generationMs: Date.now() - startedAt,
      imageCheck,
      layoutGuard,
      ...(pageScreenshots.length > 0 ? { pageScreenshots } : {}),
    };
  } finally {
    await browser.close();
  }
}

interface FontSpecimen {
  lang: SupportedComicLanguage;
  nativeName: string;
  headline: string;
  dialogue: string;
  astrologySample: string;
}

const SEVEN_LANGUAGE_SPECIMENS: FontSpecimen[] = [
  {
    lang: "kn",
    nativeName: "ಕನ್ನಡ (Kannada)",
    headline: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ — ಶ್ರೀ ವಿಜಯ ಮಹಾದಶಾ ಗಾಥೆ",
    dialogue: "ಗುರುಗಳೇ, ಶನಿ ಗೋಚಾರ ಮತ್ತು ಪುಷ್ಯ ನಕ್ಷತ್ರದ ಶಕ್ತಿಯನ್ನು ನಾನು ಹೇಗೆ ಸದುಪಯೋಗಪಡಿಸಿಕೊಳ್ಳಲಿ?",
    astrologySample: "ಲಗ್ನ: ಸಿಂಹ • ಚಂದ್ರ ರಾಶಿ: ಕರ್ಕಾಟಕ • ಶುಭ ದಿನ: ಗುರುವಾರ • ಮಂತ್ರ: ಓಂ ಗುರವೇ ನಮಃ",
  },
  {
    lang: "hi",
    nativeName: "हिन्दी (Hindi)",
    headline: "बग्गोण पंचांग — दिव्य महादशा ग्राफिक कथा",
    dialogue: "गुरुजी, कर्म क्षेत्र में बृहस्पति की दृष्टि से नया अवसर कब और कैसे प्रकट होगा?",
    astrologySample: "लग्न: सिंह • चंद्र राशि: कर्क • नक्षत्र: पुष्य (पाद २) • शुभ रंग: केसरिया स्वर्ण",
  },
  {
    lang: "mr",
    nativeName: "मराठी (Marathi)",
    headline: "बग्गोण पंचांग — जीवन प्रवास चित्रकथा",
    dialogue: "गुरुवर्य, या दशाकाळात कुटुंब आणि कार्यक्षेत्राचा समतोल कसा सांभाळावा?",
    astrologySample: "लग्न: सिंह • चंद्र राशी: कर्क • नक्षत्र: पुष्य • शुभ दिशा: ईशान्य",
  },
  {
    lang: "ta",
    nativeName: "தமிழ் (Tamil)",
    headline: "பக்கோண பஞ்சாங்கம் — காலச்சக்கர சித்திரக் கதை",
    dialogue: "குருவே, பூச நட்சத்திரமும் குரு தசையும் என் வாழ்வில் எவ்வாறு வழி காட்டும்?",
    astrologySample: "லக்னம்: சிம்மம் • சந்திர ராசி: கடகம் • நட்சத்திரம்: பூசம் • நல்ல நாள்: வியாழன்",
  },
  {
    lang: "te",
    nativeName: "తెలుగు (Telugu)",
    headline: "బగ్గోణ పంచాంగం — మహాదశ చిత్రకథ",
    dialogue: "గురువుగారు, ఈ గోచార మార్పును ధైర్యంతో శుభ అవకాశంగా ఎలా మార్చుకోవాలి?",
    astrologySample: "లగ్నం: సింహం • చంద్ర రాశి: కర్కాటకం • నక్షత్రం: పుష్యమి • శుభ దిశ: ఈశాన్యం",
  },
  {
    lang: "ml",
    nativeName: "മലയാളം (Malayalam)",
    headline: "ബഗ്ഗോണ പഞ്ചാംഗം — ജീവചരിത്ര ചിത്രകഥ",
    dialogue: "ഗുരോ, ഈ വ്യാഴദശയിൽ ധർമ്മവും കർമ്മവും ഒത്തുചേരുന്ന ശുഭമുഹൂർത്തം ഏതാണ്?",
    astrologySample: "ലഗ്നം: ചിങ്ങം • രാശി: കർക്കടകം • നക്ഷത്രം: പൂയം • ശുഭദിനം: വ്യാഴാഴ്ച",
  },
  {
    lang: "en",
    nativeName: "English",
    headline: "BAGGONA PANCHANGA — COLLECTOR'S GRAPHIC NOVEL EDITION",
    dialogue: "Guruji, how does my Pushya Nakshatra chart turn this planetary transit into clarity and momentum?",
    astrologySample: "Lagna: Leo • Moon: Cancer • Yogi Planet: Jupiter • Lucky Color: Saffron Gold",
  },
];

/**
 * Generates a compact A4 HarfBuzz verification PDF proving crisp zero-tofu shaping across all 7 languages.
 */
export async function exportSevenLanguageFontAuditPdf(): Promise<{
  pdfBuffer: Buffer;
  screenshotPngBuffer: Buffer;
  loadedFonts: number;
}> {
  const fontCss = buildEmbeddedFontCss("all");
  const cards = SEVEN_LANGUAGE_SPECIMENS.map((s) => {
    const { bodyFont, displayFont } = getComicFontStacks(s.lang);
    return `
      <div style="border: 2.5px solid #141414; background: #FFFFFF; padding: 9px 12px; box-shadow: 3px 3px 0 #141414; font-family: ${bodyFont}; letter-spacing: normal;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <span style="font-size: 9pt; font-weight: 900; background: #FACC15; border: 1.5px solid #141414; padding: 1px 8px;">${escapeHtml(s.nativeName)}</span>
          <span style="font-size: 8pt; font-weight: 800; color: #475569;">LANG=${s.lang.toUpperCase()}</span>
        </div>
        <div style="font-family: ${displayFont}; font-size: 13pt; font-weight: 900; color: #141414; line-height: 1.4;">${escapeHtml(s.headline)}</div>
        <div style="margin-top: 4px; background: #FFFBEB; border: 1.5px solid #141414; border-radius: 10px; padding: 5px 10px; font-size: 10pt; font-weight: 700; line-height: 1.45;">"${escapeHtml(s.dialogue)}"</div>
        <div style="margin-top: 4px; background: #FFF3CD; border: 1.5px solid #141414; padding: 3px 8px; font-size: 8.8pt; font-weight: 700; line-height: 1.4;">${escapeHtml(s.astrologySample)}</div>
      </div>
    `;
  }).join("\n");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    ${fontCss}
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { margin: 0; padding: 0; background: #FDF8EE; }
    .audit-page {
      width: 210mm;
      height: 297mm;
      padding: 10mm;
      background: #FDF8EE;
      display: flex;
      flex-direction: column;
      gap: 8px;
      letter-spacing: normal !important;
    }
  </style>
</head>
<body>
  <section class="audit-page">
    <div style="background:#141414; color:#FACC15; padding:8px 14px; font-family:'Bangers', sans-serif; font-size:16pt; text-align:center;">
      7-LANGUAGE HARFBUZZ LIGATURE & COMIC SHAPER AUDIT
    </div>
    ${cards}
  </section>
</body>
</html>`;

  const browser = await launchPlaywrightBrowser();
  try {
    const context = await browser.newContext({
      viewport: { width: 794, height: 1123 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await lockPlaywrightPageNetwork(page);
    await ensureBrowserEvalCompat(page);
    await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 30_000 });
    const check = await verifyFontsAndImages(page);
    const pdfBuffer = Buffer.from(
      await page.pdf({
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
      })
    );
    const screenshotPngBuffer = await page.screenshot({ type: "png", fullPage: false });
    await context.close();
    return {
      pdfBuffer,
      screenshotPngBuffer,
      loadedFonts: check.loadedFonts,
    };
  } finally {
    await browser.close();
  }
}
