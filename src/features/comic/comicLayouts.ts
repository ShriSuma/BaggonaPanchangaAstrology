/**
 * Multi-panel comic grid layouts adapted from `jbilcke-hf/ai-comic-factory`
 * (https://github.com/jbilcke-hf/ai-comic-factory — Apache License 2.0).
 *
 * Each preset defines CSS grid classes and per-panel span rules so story
 * beats automatically flow into dynamic comic-book spreads.
 */

import type { ComicLayoutId } from "./types";

export interface ComicLayoutDefinition {
  id: ComicLayoutId;
  label: string;
  panelCount: number;
  /** Tailwind grid wrapper class for the interactive responsive container. */
  gridClassName: string;
  /** Tailwind col/row span classes indexed by panel slot (interactive). */
  slotClasses: string[];
  /** Fixed multi-column grid wrapper class for 900px A4 PDF sheets (independent of viewport width). */
  pdfGridClassName: string;
  /** Fixed col/row span classes for 900px A4 PDF sheets. */
  pdfSlotClasses: string[];
}

export const COMIC_LAYOUTS: Record<ComicLayoutId, ComicLayoutDefinition> = {
  "spread-2": {
    id: "spread-2",
    label: "Wide 2-Panel Graphic Novel Spread",
    panelCount: 2,
    gridClassName: "grid grid-cols-1 gap-4",
    slotClasses: ["min-h-[300px]", "min-h-[300px]"],
    pdfGridClassName: "flex-1 flex flex-col justify-between gap-3.5",
    pdfSlotClasses: ["flex-1 min-h-[365px]", "flex-1 min-h-[365px]"],
  },
  "spread-3": {
    id: "spread-3",
    label: "Full-Sheet 3-Panel Graphic Novel Spread",
    panelCount: 3,
    gridClassName: "grid grid-cols-1 gap-3.5",
    slotClasses: ["min-h-[260px]", "min-h-[260px]", "min-h-[260px]"],
    pdfGridClassName: "flex-1 flex flex-col justify-between gap-3",
    pdfSlotClasses: ["flex-1 min-h-[290px]", "flex-1 min-h-[290px]", "flex-1 min-h-[290px]"],
  },
  "grid-2x2": {
    id: "grid-2x2",
    label: "Classic 4-Panel Grid",
    panelCount: 4,
    gridClassName: "grid grid-cols-1 sm:grid-cols-2 gap-3",
    slotClasses: ["min-h-[210px]", "min-h-[210px]", "min-h-[210px]", "min-h-[210px]"],
    pdfGridClassName: "grid grid-cols-2 gap-3",
    pdfSlotClasses: ["min-h-[235px]", "min-h-[235px]", "min-h-[235px]", "min-h-[235px]"],
  },
  "hero-top-3": {
    id: "hero-top-3",
    label: "Hero Banner + 2 Panels",
    panelCount: 3,
    gridClassName: "grid grid-cols-1 sm:grid-cols-2 gap-3",
    slotClasses: ["sm:col-span-2 min-h-[225px]", "min-h-[205px]", "min-h-[205px]"],
    pdfGridClassName: "grid grid-cols-2 gap-3",
    pdfSlotClasses: ["col-span-2 min-h-[245px]", "min-h-[220px]", "min-h-[220px]"],
  },
  "wide-finale-3": {
    id: "wide-finale-3",
    label: "2 Top Panels + Wide Finale",
    panelCount: 3,
    gridClassName: "grid grid-cols-1 sm:grid-cols-2 gap-3",
    slotClasses: ["min-h-[205px]", "min-h-[205px]", "sm:col-span-2 min-h-[225px]"],
    pdfGridClassName: "grid grid-cols-2 gap-3",
    pdfSlotClasses: ["min-h-[220px]", "min-h-[220px]", "col-span-2 min-h-[245px]"],
  },
  "asymmetric-4": {
    id: "asymmetric-4",
    label: "Dynamic Asymmetric 4-Panel",
    panelCount: 4,
    gridClassName: "grid grid-cols-1 sm:grid-cols-3 gap-3",
    slotClasses: [
      "sm:col-span-2 min-h-[210px]",
      "sm:col-span-1 min-h-[210px]",
      "sm:col-span-1 min-h-[210px]",
      "sm:col-span-2 min-h-[210px]",
    ],
    pdfGridClassName: "grid grid-cols-2 gap-3.5",
    pdfSlotClasses: [
      "col-span-1 min-h-[275px]",
      "col-span-1 min-h-[275px]",
      "col-span-1 min-h-[275px]",
      "col-span-1 min-h-[275px]",
    ],
  },
  "story-6": {
    id: "story-6",
    label: "Full 6-Panel Story Spread",
    panelCount: 6,
    gridClassName: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5",
    slotClasses: [
      "min-h-[185px]",
      "min-h-[185px]",
      "min-h-[185px]",
      "min-h-[185px]",
      "min-h-[185px]",
      "min-h-[185px]",
    ],
    pdfGridClassName: "grid grid-cols-3 gap-2.5",
    pdfSlotClasses: [
      "min-h-[210px]",
      "min-h-[210px]",
      "min-h-[210px]",
      "min-h-[210px]",
      "min-h-[210px]",
      "min-h-[210px]",
    ],
  },
};

/** Select an appropriate AI Comic Factory grid preset based on panel count & page index. */
export function selectComicLayout(panelCount: number, pageIndex = 0): ComicLayoutId {
  if (panelCount <= 2) {
    return "spread-2";
  }
  if (panelCount === 3) {
    return pageIndex % 2 === 0 ? "hero-top-3" : "wide-finale-3";
  }
  if (panelCount === 4) {
    return pageIndex % 2 === 0 ? "asymmetric-4" : "grid-2x2";
  }
  return "story-6";
}
