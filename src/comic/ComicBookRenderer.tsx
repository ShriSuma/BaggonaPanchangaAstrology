import React from "react";
import {
  ELEMENT_NAMES_7L,
  PLANET_SHORT_7L,
  RASHI_7L,
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../services/sampoornaMaster25Locale7L";
import { deriveKundaliHeroIdentity } from "./heroIdentityService";
import { UI_LABELS_7L } from "./localizationGuard";
import type {
  AstrologyDataJSON,
  ComicBookPage,
  ComicBookScript,
  ComicDialogueBubble,
  ComicPanel,
  LoreVisual,
  SupportedComicLanguage,
} from "./schemas";

export function getComicFontStacks(lang: SupportedComicLanguage): {
  bodyFont: string;
  displayFont: string;
} {
  switch (lang) {
    case "kn":
      return {
        bodyFont: "'Noto Sans Kannada', 'Noto Serif Kannada', sans-serif",
        displayFont: "'Noto Serif Kannada', 'Noto Sans Kannada', serif",
      };
    case "hi":
    case "mr":
      return {
        bodyFont: "'Noto Sans Devanagari', sans-serif",
        displayFont: "'Noto Sans Devanagari', sans-serif",
      };
    case "ta":
      return {
        bodyFont: "'Noto Sans Tamil', sans-serif",
        displayFont: "'Noto Sans Tamil', sans-serif",
      };
    case "te":
      return {
        bodyFont: "'Noto Sans Telugu', sans-serif",
        displayFont: "'Noto Sans Telugu', sans-serif",
      };
    case "ml":
      return {
        bodyFont: "'Noto Sans Malayalam', sans-serif",
        displayFont: "'Noto Sans Malayalam', sans-serif",
      };
    case "en":
    default:
      return {
        bodyFont: "'Comic Neue', 'Helvetica Neue', sans-serif",
        displayFont: "'Bangers', 'Comic Neue', Impact, sans-serif",
      };
  }
}

export const COMIC_PRINT_BASE_CSS = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #FAF4E6;
  }
  html[data-lang="kn"], html[data-lang="te"], html[data-lang="ml"],
  .comic-page[data-lang="kn"], .comic-page[data-lang="te"], .comic-page[data-lang="ml"] {
    --comic-lh: 1.52;
    --bubble-fs: 9.8pt;
    --narration-fs: 9.3pt;
    --bubble-pad: 6px 10px;
    --narration-pad: 5px 9px;
    word-break: keep-all;
    overflow-wrap: break-word;
  }
  html[data-lang="ta"],
  .comic-page[data-lang="ta"] {
    --comic-lh: 1.50;
    --bubble-fs: 9.5pt;
    --narration-fs: 9.1pt;
    --bubble-pad: 6px 10px;
    --narration-pad: 5px 9px;
    overflow-wrap: break-word;
  }
  html[data-lang="hi"], html[data-lang="mr"],
  .comic-page[data-lang="hi"], .comic-page[data-lang="mr"] {
    --comic-lh: 1.48;
    --bubble-fs: 9.8pt;
    --narration-fs: 9.3pt;
    --bubble-pad: 7px 10px 6px 10px;
    --narration-pad: 6px 9px 5px 9px;
  }
  html[data-lang="en"],
  .comic-page[data-lang="en"] {
    --comic-lh: 1.35;
    --bubble-fs: 9.8pt;
    --narration-fs: 9.2pt;
    --bubble-pad: 6px 10px;
    --narration-pad: 5px 9px;
  }
  .comic-a4-page, .comic-page {
    width: 210mm;
    height: 297mm;
    position: relative;
    overflow: hidden;
    box-sizing: border-box;
    background: #FAF4E6;
    background-image: radial-gradient(rgba(120, 53, 15, 0.05) 1px, transparent 1px);
    background-size: 9px 9px;
    padding: 8mm;
    color: #141414;
    letter-spacing: normal !important;
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 2.4mm;
    page-break-after: always;
    break-after: page;
  }
  .chapter-header {
    min-height: 9mm;
    overflow: visible;
    padding-top: 1px;
  }
  .comic-page.comic-flashback {
    background-color: #F3E6CA;
    box-shadow: inset 0 0 0 3px #92400E;
  }
  .comic-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .indic-safe {
    letter-spacing: normal !important;
    word-spacing: normal;
    line-height: var(--comic-lh, 1.48);
  }
  .comic-panel {
    position: relative;
    border: 3px solid #141414;
    background: #0F172A;
    overflow: hidden;
    box-sizing: border-box;
    padding: 8px 8px 6px 8px;
    box-shadow: 2.5px 2.5px 0 #141414;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    min-height: 0;
  }
  .comic-panel-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 45%;
    display: block;
    z-index: 1;
  }
  .panel-top-dock {
    position: relative;
    z-index: 12;
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 2px 2px 0 2px;
    min-width: 0;
    box-sizing: border-box;
  }
  .panel-bottom-dock {
    position: relative;
    z-index: 12;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 6px;
    padding: 2px 2px 2px 2px;
    min-width: 0;
    box-sizing: border-box;
  }
  .speech-bubble {
    position: relative;
    border: 2.2px solid #141414;
    padding: var(--bubble-pad, 6px 10px);
    box-shadow: 2px 2px 0 #141414;
    font-size: var(--bubble-fs, 9.6pt);
    line-height: var(--comic-lh, 1.42);
    color: #141414;
    min-width: 0;
    margin-left: 6px;
    margin-right: 6px;
    max-width: calc(100% - 12px);
    box-sizing: border-box;
    word-wrap: break-word;
  }
  .narration-box {
    background: #FFF4CC;
    border: 2px solid #141414;
    padding: var(--narration-pad, 5px 9px);
    font-size: var(--narration-fs, 9pt);
    line-height: var(--comic-lh, 1.4);
    font-weight: 700;
    color: #141414;
    box-shadow: 2px 2px 0 #141414;
    min-width: 0;
    margin-left: 4px;
    margin-right: 4px;
    max-width: calc(100% - 8px);
    box-sizing: border-box;
    overflow: visible;
    word-wrap: break-word;
  }
  .sfx-burst {
    background: #FACC15;
    border: 2px solid #141414;
    padding: 2px 8px;
    font-weight: 900;
    font-size: 8.5pt;
    color: #141414;
    box-shadow: 2px 2px 0 #141414;
    transform: rotate(-1.5deg);
    flex-shrink: 0;
    white-space: nowrap;
  }
`;

const SOUTH_INDIAN_CELLS: Array<{ rashiIdx: number; col: number; row: number }> = [
  { rashiIdx: 11, col: 0, row: 0 },
  { rashiIdx: 0, col: 1, row: 0 },
  { rashiIdx: 1, col: 2, row: 0 },
  { rashiIdx: 2, col: 3, row: 0 },
  { rashiIdx: 3, col: 3, row: 1 },
  { rashiIdx: 4, col: 3, row: 2 },
  { rashiIdx: 5, col: 3, row: 3 },
  { rashiIdx: 6, col: 2, row: 3 },
  { rashiIdx: 7, col: 1, row: 3 },
  { rashiIdx: 8, col: 0, row: 3 },
  { rashiIdx: 9, col: 0, row: 2 },
  { rashiIdx: 10, col: 0, row: 1 },
];

const VectorSpeechBubble: React.FC<{
  bubble: ComicDialogueBubble;
  bodyFont: string;
}> = ({ bubble, bodyFont }) => {
  const isThought = bubble.bubbleType === "thought" && Boolean(bubble.isInternalThought);
  const isShout = bubble.bubbleType === "shout";
  const isGuruji = bubble.speakerRole === "guruji";

  const bg = isThought
    ? "#F0F9FF"
    : isShout
      ? "#FEF08A"
      : isGuruji
        ? "#FFFBEB"
        : "#FFFFFF";

  const tailLeft =
    bubble.tailDirection === "down-right"
      ? "calc(100% - 26px)"
      : bubble.tailDirection === "down-center"
        ? "calc(50% - 7px)"
        : "16px";

  return (
    <div
      className="speech-bubble indic-safe"
      data-speaker-role={bubble.speakerRole}
      data-bubble-pos={bubble.position}
      data-tail-dir={bubble.tailDirection}
      style={{
        background: bg,
        borderStyle: isThought ? "dashed" : "solid",
        borderRadius: isShout ? "7px" : "13px",
        fontFamily: bodyFont,
        marginBottom: "8px",
      }}
    >
      <div
        className="speaker-badge indic-safe"
        style={{
          display: "inline-block",
          background: isGuruji ? "#FDE68A" : "#141414",
          color: isGuruji ? "#141414" : "#FFF8EE",
          border: "1px solid #141414",
          borderRadius: "4px",
          padding: "1px 6px",
          fontSize: "7.5pt",
          fontWeight: 800,
          marginBottom: "2px",
        }}
      >
        {isGuruji ? "✦ " : ""}
        {bubble.speaker}
      </div>
      <div className="speech-text indic-safe" style={{ fontWeight: 700 }}>
        {bubble.text}
      </div>

      {isThought ? (
        <div style={{ position: "absolute", bottom: "-10px", left: tailLeft, display: "flex", gap: "3px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: bg, border: "1.5px solid #141414" }} />
          <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: bg, border: "1.5px solid #141414", marginTop: "3px" }} />
        </div>
      ) : (
        <svg
          width="13"
          height="9"
          viewBox="0 0 14 10"
          style={{ position: "absolute", bottom: "-8px", left: tailLeft, display: "block" }}
        >
          <polygon points="1,0 13,0 6,9" fill={bg} />
          <polyline points="1,0 6,9 13,0" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

/**
 * Mathematically Non-Overlapping Docked Safe-Zone Comic Panel.
 * Top Safe-Zone Dock + Bottom Safe-Zone Dock sit inside Flexbox columns over
 * the full-bleed background illustration so siblings NEVER overlap or clip faces.
 */
const PanchabhutaIcon: React.FC<{ el: "fire" | "earth" | "air" | "water"; color: string }> = ({ el, color }) => {
  if (el === "fire") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" aria-label="fire" style={{ flexShrink: 0 }}>
        <path d="M12 2C9.5 6 7 8.5 7 13a5 5 0 0 0 10 0c0-3-1.5-5.5-3-7 0 2-1.2 3-2 3 0-2 .8-4.2 0-7z" fill={color} stroke="#FFFBEB" strokeWidth="1.2" />
      </svg>
    );
  }
  if (el === "earth") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" aria-label="earth" style={{ flexShrink: 0 }}>
        <polygon points="3,19 10,6 15,14 18,10 22,19" fill={color} stroke="#FFFBEB" strokeWidth="1.2" />
      </svg>
    );
  }
  if (el === "air") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" aria-label="air" style={{ flexShrink: 0 }}>
        <path d="M3 9h12a3 3 0 1 0-3-3M3 14h15a2.5 2.5 0 1 1-2.5 2.5M4 18h8" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" aria-label="water" style={{ flexShrink: 0 }}>
      <path d="M12 3C9 8 6 11.5 6 15a6 6 0 0 0 12 0c0-3.5-3-7-6-12z" fill={color} stroke="#FFFBEB" strokeWidth="1.2" />
    </svg>
  );
};

const ComicPanelFrame: React.FC<{
  panel: ComicPanel;
  lang: SupportedComicLanguage;
  bodyFont: string;
  displayFont: string;
  compactPanel?: boolean;
  style?: React.CSSProperties;
}> = ({ panel, lang, bodyFont, displayFont, compactPanel = false, style }) => {
  const showTopNarration = Boolean(panel.narrationBox && panel.narrationBox.position === "top");
  const showBottomNarration = Boolean(panel.narrationBox && panel.narrationBox.position === "bottom");

  // Hard Speaker-Bubble Ownership Lock (Phase 2 Rule 2):
  // NEVER assign dialogues blindly by array index. Lock speaker side & tail direction
  // strictly to `panel.subjectLayout` so Hero & Guruji tails ALWAYS point to their own dock.
  const layout = panel.subjectLayout || "hero_left_guruji_right";
  const isDuoDock = layout === "hero_left_guruji_right" || layout === "guruji_left_hero_right";

  const alignedBubbles = panel.dialogues.slice(0, 3).map((b) => {
    if (layout === "guruji_left_hero_right") {
      return b.speakerRole === "guruji"
        ? { ...b, position: "top-left" as const, tailDirection: "down-left" as const }
        : { ...b, position: "top-right" as const, tailDirection: "down-right" as const };
    }
    if (layout === "hero_left_guruji_right") {
      return b.speakerRole === "hero"
        ? { ...b, position: "top-left" as const, tailDirection: "down-left" as const }
        : { ...b, position: "top-right" as const, tailDirection: "down-right" as const };
    }
    return { ...b, position: "top-center" as const, tailDirection: "down-center" as const };
  });

  const topBubbles = [...alignedBubbles].sort((a, b) => {
    const rank = (pos: ComicDialogueBubble["position"]) =>
      pos.endsWith("left") ? 0 : pos.endsWith("center") ? 1 : 2;
    return rank(a.position) - rank(b.position);
  });

  const bubbleCols = isDuoDock
    ? "minmax(0, 1fr) minmax(0, 1fr)"
    : topBubbles.length >= 2
      ? `repeat(${Math.min(topBubbles.length, 3)}, minmax(0, 1fr))`
      : "minmax(0, 0.85fr)";
  const singleJustify = isDuoDock
    ? "stretch"
    : topBubbles.length === 1
      ? topBubbles[0]!.position.endsWith("right")
        ? "end"
        : topBubbles[0]!.position.endsWith("center")
          ? "center"
          : "start"
      : "stretch";

  return (
    <div
      className="comic-panel-frame comic-panel"
      data-subject-layout={panel.subjectLayout || "hero_left_guruji_right"}
      style={style}
    >
      {panel.artImageDataUrl && (
        <img
          src={panel.artImageDataUrl}
          alt={panel.panelId}
          className="comic-panel-img"
        />
      )}

      {/* Shallow atmospheric header & footer scrim bands so comic bubbles remain legible WITHOUT darkening character faces */}
      <div
        style={{
          position: "absolute",
          inset: "0 0 auto 0",
          height: "24%",
          background: "linear-gradient(180deg, rgba(11,16,38,0.44) 0%, rgba(11,16,38,0.12) 68%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 4,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "auto 0 0 0",
          height: "18%",
          background: "linear-gradient(0deg, rgba(11,16,38,0.36) 0%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 4,
        }}
      />

      {/* TOP SAFE-ZONE DOCK (Strictly non-overlapping Grid & Flex) */}
      <div className="panel-top-dock">
        {showTopNarration && panel.narrationBox && (
          <div
            className="narration-box indic-safe"
            style={{
              fontFamily: bodyFont,
              alignSelf: "flex-start",
              maxWidth: "96%",
              ...(compactPanel ? { fontSize: "9.2pt" } : {}),
            }}
          >
            {panel.narrationBox.text}
          </div>
        )}

        {topBubbles.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: bubbleCols,
              gap: "6px",
              alignItems: "start",
              justifyContent: singleJustify,
              width: "100%",
            }}
          >
            {topBubbles.map((bubble, idx) => (
              <div
                key={idx}
                style={{
                  gridColumn: isDuoDock
                    ? bubble.position === "top-right"
                      ? 2
                      : 1
                    : undefined,
                  minWidth: 0,
                }}
              >
                <VectorSpeechBubble bubble={bubble} bodyFont={bodyFont} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BOTTOM SAFE-ZONE DOCK (Panel # + Bottom Caption + Comic SFX) */}
      <div className="panel-bottom-dock">
        <div
          style={{
            background: "#FAF4E6",
            border: "1.8px solid #141414",
            padding: "1px 6px",
            fontFamily: bodyFont,
            fontSize: "7.5pt",
            fontWeight: 900,
            flexShrink: 0,
            boxShadow: "1.5px 1.5px 0 #141414",
          }}
        >
          {toNativeDigits7L(panel.panelIndex + 1, lang)}
        </div>

        {showBottomNarration && panel.narrationBox && (
          <div
            className="narration-box indic-safe"
            style={{
              fontFamily: bodyFont,
              flex: 1,
              maxWidth: panel.sfxText ? "76%" : "92%",
              ...(compactPanel ? { fontSize: "9.2pt" } : {}),
            }}
          >
            {panel.narrationBox.text}
          </div>
        )}

        {panel.sfxText && (
          <div className="sfx-burst indic-safe" style={{ fontFamily: displayFont }}>
            {panel.sfxText}
          </div>
        )}
      </div>
    </div>
  );
};

function trimAtWordBoundary(raw: string, maxChars: number): string {
  const clean = String(raw || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxChars * 0.5)) {
    return `${sliced.slice(0, lastSpace).replace(/[.,;:!?-]+$/, "")}…`;
  }
  return `${sliced}…`;
}

/**
 * 100% Pure Comic Book Lore Spreads (ZERO white report tables or corporate slides).
 */
const SacredLoreScroll: React.FC<{
  lore: LoreVisual;
  astrology: AstrologyDataJSON;
  bodyFont: string;
  displayFont: string;
}> = ({ lore, astrology, bodyFont, displayFont }) => {
  const lang = astrology.user.language as SevenLang;
  const peakYear = [...astrology.analysis.fiveYearForecast].sort((a, b) => b.score - a.score)[0];
  const cautionYear = [...astrology.analysis.fiveYearForecast].sort((a, b) => a.score - b.score)[0];

  return (
    <div
      className="lore-graphic"
      style={{
        border: "3px solid #141414",
        background: "linear-gradient(155deg, #0B1026 0%, #1E1B4B 58%, #3B1806 100%)",
        boxShadow: "3px 3px 0 #141414",
        padding: "10px 12px",
        display: "grid",
        gridTemplateRows: "auto 1fr auto",
        gap: "8px",
        fontFamily: bodyFont,
        color: "#FFFBEB",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
      }}
    >
      {/* Lore Ribbon Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "2px solid rgba(250,204,21,0.55)",
          paddingBottom: "5px",
          gap: "8px",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div className="indic-safe" style={{ fontFamily: displayFont, fontWeight: 900, fontSize: "12pt", color: "#FACC15" }}>
            ✦ {lore.title}
          </div>
          <div className="indic-safe" style={{ fontSize: "8.6pt", fontWeight: 700, color: "#E2E8F0" }}>
            {lore.subtitle}
          </div>
        </div>
        <span
          className="indic-safe"
          style={{
            background: "#FACC15",
            color: "#141414",
            border: "2px solid #141414",
            padding: "2px 8px",
            fontSize: "7.8pt",
            fontWeight: 900,
            flexShrink: 0,
            boxShadow: "2px 2px 0 #141414",
          }}
        >
            {UI_LABELS_7L[lang].cosmicLoreBadge}
        </span>
      </div>

      {/* 1. CELESTIAL MANDALA JANMA KUNDALI (Cosmic Illustrated Panel) */}
      {lore.kind === "rashi_kundali" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "10px", alignItems: "center", minHeight: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", minHeight: 0 }}>
            <svg viewBox="0 0 360 250" width="100%" height="100%" style={{ maxHeight: "100%", fontFamily: bodyFont }}>
              <defs>
                <linearGradient id="kundaliAuraRect" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.35" />
                </linearGradient>
              </defs>
              <rect x="3" y="3" width="354" height="244" rx="8" fill="url(#kundaliAuraRect)" stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="1.5" />
              <rect x="3" y="3" width="354" height="244" rx="8" fill="#1E1B4B" stroke="#FACC15" strokeWidth="2.5" />
              <rect x="92" y="64" width="176" height="122" fill="#090D1F" stroke="#F59E0B" strokeWidth="2" />
              <text x="180" y="102" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#FDE047">
                {astrology.kundali.lagna}
              </text>
              <text x="180" y="126" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E0E7FF">
                {astrology.kundali.chandraRashi}
              </text>
              <text x="180" y="148" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FBBF24">
                {astrology.kundali.nakshatra}
              </text>
              {SOUTH_INDIAN_CELLS.map((cell) => {
                const x = 5 + cell.col * 87.5;
                const y = 5 + cell.row * 60;
                const isLagna = cell.rashiIdx === astrology.kundali.lagnaIndex;
                const isMoon = cell.rashiIdx === astrology.kundali.chandraRashiIndex;
                const cellPlanets = astrology.kundali.planets.filter((p) => p.rashiIndex === cell.rashiIdx);
                return (
                  <g key={cell.rashiIdx}>
                    <rect
                      x={x}
                      y={y}
                      width="87.5"
                      height="60"
                      fill={isLagna ? "#78350F" : isMoon ? "#312E81" : "#111827"}
                      stroke={isLagna || isMoon ? "#FACC15" : "#64748B"}
                      strokeWidth={isLagna || isMoon ? "2" : "1"}
                    />
                    <text x={x + 5} y={y + 13} fontSize="7.4" fontWeight="800" fill="#FDE68A">
                      {RASHI_7L[cell.rashiIdx]?.[lang] || ""}
                    </text>
                    {cellPlanets.map((p, i) => {
                      const rowStep = cellPlanets.length > 3 ? 9 : 11;
                      const fs = cellPlanets.length > 3 ? "7.4" : "8.4";
                      return (
                        <text key={p.name} x={x + 44} y={y + 25 + i * rowStep} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#FFFFFF">
                          {PLANET_SHORT_7L[p.name]?.[lang] || p.localizedName}
                        </text>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Illustrated Comic Callouts Explaining Lagna, Moon & Panchanga */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: 0 }}>
            {[
              { label: astrology.kundali.lagna, sub: `${astrology.panchanga.tithi} • ${astrology.panchanga.vara}`, bg: "#FFF4CC" },
              { label: astrology.kundali.chandraRashi, sub: `${astrology.kundali.nakshatra} (${toNativeDigits7L(astrology.kundali.pada, lang)})`, bg: "#E0F2FE" },
              { label: astrology.panchanga.birthDashaBalance, sub: astrology.panchanga.samvatsara, bg: "#FEF3C7" },
            ].map((callout, idx) => (
              <div
                key={idx}
                className="narration-box indic-safe"
                style={{ background: callout.bg, color: "#141414", fontFamily: bodyFont }}
              >
                <div style={{ fontWeight: 900, fontSize: "9.5pt" }}>✦ {callout.label}</div>
                <div style={{ fontWeight: 700, fontSize: "8.2pt", color: "#334155", marginTop: "2px" }}>
                  {callout.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. CINEMATIC TIME-PORTAL STRIP (Not a white-card table) */}
      {lore.kind === "dasha_timeline" && (
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: "10px", position: "relative", minHeight: 0 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: "8px",
              alignItems: "stretch",
            }}
          >
            {[
              ...(astrology.timing.dashaTimeline.past.slice(-2).map((d, i) => ({
                tag: pick7({ kn: `ಭೂತ ${i + 1}`, hi: `अतीत ${i + 1}`, mr: `भूत ${i + 1}`, ta: `கடந்த ${i + 1}`, te: `గతం ${i + 1}`, ml: `ഭൂതം ${i + 1}`, en: `PAST ERA ${i + 1}` }, lang),
                title: d.localizedPlanet,
                years: `${toNativeDigits7L(d.startDate, lang)}–${toNativeDigits7L(d.endDate, lang)}`,
                active: false,
              }))),
              {
                tag: pick7({ kn: "★ ಈಗ ನಡೆಯುತ್ತಿದೆ", hi: "★ अभी सक्रिय", mr: "★ आता सुरू", ta: "★ நிகழ்காலம்", te: "★ ప్రస్తుతం", ml: "★ ഇപ്പോൾ സജീവം", en: "★ ACTIVE NOW" }, lang),
                title: astrology.timing.dashaTimeline.currentMahadasha.localizedPlanet,
                years: `${toNativeDigits7L(astrology.timing.dashaTimeline.currentMahadasha.startDate, lang)}–${toNativeDigits7L(astrology.timing.dashaTimeline.currentMahadasha.endDate, lang)}`,
                active: true,
              },
              {
                tag: pick7({ kn: "⚡ ಭುಕ್ತಿ & ಅಂತರ", hi: "⚡ भुक्ति पोर्टल", mr: "⚡ भुक्ती पोर्टल", ta: "⚡ புக்தி", te: "⚡ భుక్తి", ml: "⚡ ഭുക്തി", en: "⚡ BHUKTI GATE" }, lang),
                title: `${astrology.timing.dashaTimeline.currentBhukti.localizedPlanet}`,
                years: `${toNativeDigits7L(astrology.timing.dashaTimeline.currentBhukti.startDate, lang)}–${toNativeDigits7L(astrology.timing.dashaTimeline.currentBhukti.endDate, lang)}`,
                active: false,
              },
            ]
              .slice(0, 4)
              .map((portal, idx) => (
                <div
                  key={idx}
                  style={{
                    border: portal.active ? "3px solid #FACC15" : "2px solid #94A3B8",
                    background: portal.active
                      ? "linear-gradient(160deg, #92400E 0%, #78350F 100%)"
                      : "rgba(15, 23, 42, 0.85)",
                    padding: "8px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "6px",
                    boxShadow: portal.active ? "0 0 16px rgba(250,204,21,0.45)" : "2px 2px 0 #000",
                    minWidth: 0,
                  }}
                >
                  <span
                    className="indic-safe"
                    style={{
                      background: portal.active ? "#FACC15" : "#334155",
                      color: portal.active ? "#141414" : "#F8FAFC",
                      padding: "2px 5px",
                      fontSize: "7.2pt",
                      fontWeight: 900,
                      textAlign: "center",
                    }}
                  >
                    {portal.tag}
                  </span>
                  <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "12pt", fontWeight: 900, color: "#FEF08A", textAlign: "center" }}>
                    {portal.title}
                  </div>
                  <div className="indic-safe" style={{ fontSize: "7.8pt", fontWeight: 700, color: "#E2E8F0", textAlign: "center" }}>
                    {portal.years}
                  </div>
                </div>
              ))}
          </div>

          <div
            className="narration-box indic-safe"
            style={{ background: "#FFF4CC", color: "#141414", textAlign: "center" }}
          >
            {astrology.timing.gochara.slice(0, 3).map((g) => `${g.localizedPlanet} (${g.currentRashiName}) — ${g.statusLabel}`).join("  •  ")}
          </div>
        </div>
      )}

      {/* 3. HERO'S ARMOR & VEDIC RUNES SHIELD (Zero plain white boxes) */}
      {lore.kind === "dosha_shield" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", alignContent: "center", minHeight: 0 }}>
          {(astrology.analysis.doshas.length > 0
            ? astrology.analysis.doshas.slice(0, 4)
            : [
                {
                  id: "clear",
                  name: pick7({ kn: "ಅಭಯ ಗ್ರಹ ಕವಚ", hi: "अभय ग्रह कवच", mr: "अभय ग्रह कवच", te: "అభయ గ్రహ కవచం", ta: "அபய கிரக கவசம்", ml: "അഭയ ഗ്രഹ കവചം", en: "Harmonic Aegis Shield" }, lang),
                  severityLabel: pick7({ kn: "ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ", hi: "संतुलित", mr: "संतुलित", te: "సురక్షితం", ta: "சமநிலை", ml: "ശാന്തം", en: "BALANCED" }, lang),
                  fearFreeMeaning: astrology.analysis.muhurtha.guidance,
                  practicalRemedy: astrology.analysis.dailyMantra,
                },
              ]
          ).map((d) => (
            <div
              key={d.id}
              style={{
                border: "2.5px solid #FACC15",
                background: "linear-gradient(145deg, #1E293B 0%, #0F172A 100%)",
                padding: "8px 10px",
                display: "flex",
                gap: "8px",
                alignItems: "flex-start",
                boxShadow: "2px 2px 0 #000",
                minWidth: 0,
              }}
            >
              <svg width="26" height="30" viewBox="0 0 28 32" style={{ flexShrink: 0, marginTop: "2px" }}>
                <path d="M14 2 L25 6 V15 C25 22 19 28 14 30 C9 28 3 22 3 15 V6 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
                <path d="M14 7 L19 13 L14 23 L9 13 Z" fill="#0F172A" />
              </svg>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "5px", alignItems: "center" }}>
                  <span className="indic-safe" style={{ fontSize: "8.8pt", fontWeight: 900, color: "#FDE047" }}>{d.name}</span>
                  <span className="indic-safe" style={{ background: "#FACC15", color: "#141414", padding: "1px 5px", fontSize: "7pt", fontWeight: 900, flexShrink: 0 }}>
                    {d.severityLabel}
                  </span>
                </div>
                <div className="indic-safe" style={{ fontSize: "7.8pt", fontWeight: 600, color: "#E2E8F0", marginTop: "3px" }}>
                  {trimAtWordBoundary(toNativeDigits7L(d.practicalRemedy, lang), 92)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. ILLUSTRATED PEAKS OF DESTINY — 5-YEAR COMIC HORIZON WITH YEAR-BY-YEAR INSIGHT CARDS */}
      {lore.kind === "five_year_forecast" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "6px",
            height: "100%",
            minHeight: 0,
            paddingTop: "2px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              gap: "8px",
              alignItems: "stretch",
              flex: 1,
              minHeight: "118px",
              padding: "8px 8px 0",
              borderBottom: "3px solid #FACC15",
              background: "linear-gradient(180deg, rgba(15,23,42,0.22) 0%, rgba(217,119,6,0.28) 100%)",
            }}
          >
            {astrology.analysis.fiveYearForecast.map((yr) => {
              const isPeak = peakYear && yr.year === peakYear.year;
              const isCaution = cautionYear && yr.year === cautionYear.year && !isPeak;
              const pillarPct = Math.max(26, Math.min(94, Math.round(yr.score)));
              return (
                <div key={yr.year} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: "4px", height: "100%", minHeight: 0 }}>
                  <div
                    className="indic-safe"
                    style={{
                      background: isPeak ? "#FACC15" : isCaution ? "#FDBA74" : "#E0F2FE",
                      color: "#141414",
                      border: "1.5px solid #141414",
                      padding: "2px 6px",
                      fontSize: "7.8pt",
                      fontWeight: 900,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {isPeak ? "👑 " : isCaution ? "🛡 " : ""}
                    {toNativeDigits7L(yr.score, lang)}%
                  </div>
                  <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", minHeight: 0 }}>
                    <div
                      style={{
                        width: "80%",
                        height: `${pillarPct}%`,
                        background: isPeak
                          ? "linear-gradient(180deg, #FDE047 0%, #D97706 100%)"
                          : yr.score >= 72
                            ? "linear-gradient(180deg, #34D399 0%, #059669 100%)"
                            : "linear-gradient(180deg, #60A5FA 0%, #2563EB 100%)",
                        border: "2px solid #141414",
                        borderBottom: "none",
                        clipPath: "polygon(50% 0%, 100% 16%, 100% 100%, 0% 100%, 0% 16%)",
                        boxShadow: isPeak ? "0 0 14px rgba(250,204,21,0.65)" : "none",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px", textAlign: "center", flexShrink: 0 }}>
            {astrology.analysis.fiveYearForecast.map((yr) => {
              const isPeak = Boolean(peakYear && yr.year === peakYear.year && yr.score >= 70);
              const isCaution = !isPeak && (yr.score < 60 || Boolean(cautionYear && yr.year === cautionYear.year));
              const tagLabel = isPeak
                ? UI_LABELS_7L[lang].yearPeakTag
                : isCaution
                  ? UI_LABELS_7L[lang].yearCautionTag
                  : UI_LABELS_7L[lang].yearSteadyTag;
              const cleanTheme = toNativeDigits7L(yr.theme, lang).replace(/\[[^\]]+\]/g, "").trim();
              const tipText = ((isCaution ? yr.caution : yr.keyOpportunity) || cleanTheme).replace(/\[[^\]]+\]/g, "").trim();
              return (
                <div
                  key={yr.year}
                  className="five-year-card"
                  style={{
                    border: `1.5px solid ${isPeak ? "#FACC15" : isCaution ? "#FDBA74" : "#64748B"}`,
                    background: "rgba(15,23,42,0.88)",
                    padding: "4px 5px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                    minWidth: 0,
                  }}
                >
                  <div className="indic-safe" style={{ fontSize: "7.8pt", fontWeight: 900, color: "#FEF08A" }}>
                    {toNativeDigits7L(yr.yearLabel || yr.year, lang)}
                  </div>
                  <div
                    className="indic-safe"
                    style={{
                      background: isPeak ? "#FACC15" : isCaution ? "#FDBA74" : "#38BDF8",
                      color: "#141414",
                      fontSize: "6.4pt",
                      fontWeight: 900,
                      padding: "1px 3px",
                    }}
                  >
                    {tagLabel} • {toNativeDigits7L(yr.score, lang)}%
                  </div>
                  <div className="indic-safe" style={{ fontSize: "6.6pt", fontWeight: 700, color: "#FFFBEB", lineHeight: 1.22, overflowWrap: "anywhere" }}>
                    {cleanTheme}
                  </div>
                  <div className="indic-safe" style={{ fontSize: "6.2pt", fontWeight: 600, color: "#CBD5E1", lineHeight: 1.2, overflowWrap: "anywhere" }}>
                    {toNativeDigits7L(tipText, lang)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. FOUR COSMIC ELEMENTS CHAKRA */}
      {lore.kind === "element_panchanga" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", alignContent: "center", minHeight: 0 }}>
          {(["fire", "earth", "air", "water"] as const).map((el) => {
            const accent = el === "fire" ? "#FB923C" : el === "earth" ? "#FBBF24" : el === "air" ? "#38BDF8" : "#818CF8";
            return (
              <div key={el} style={{ border: "2px solid #FACC15", background: "rgba(15,23,42,0.85)", padding: "8px 10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 900, fontSize: "8.8pt", color: "#FFFBEB", gap: "4px" }}>
                  <span className="indic-safe" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <PanchabhutaIcon el={el} color={accent} />
                    <span>{ELEMENT_NAMES_7L[el][lang]}</span>
                  </span>
                  <span style={{ color: accent }}>{toNativeDigits7L(astrology.panchanga.elementBalance[el], lang)}%</span>
                </div>
                <div style={{ height: "10px", border: "1.5px solid #141414", background: "#1E293B", marginTop: "5px" }}>
                  <div style={{ width: `${astrology.panchanga.elementBalance[el]}%`, height: "100%", background: accent }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {lore.footnote && (
        <div
          className="indic-safe"
          style={{
            borderTop: "1.5px dashed rgba(250,204,21,0.5)",
            paddingTop: "4px",
            fontSize: "8pt",
            fontWeight: 700,
            color: "#FDE68A",
          }}
        >
          ✦ {lore.footnote}
        </div>
      )}
    </div>
  );
};

const PageHeaderStrip: React.FC<{
  page: ComicBookPage;
  lang: SupportedComicLanguage;
  bodyFont: string;
  displayFont: string;
  totalPages: number;
}> = ({ page, lang, bodyFont, displayFont, totalPages }) => (
  <div
    className="chapter-header"
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: "3px solid #141414",
      paddingBottom: "4px",
      gap: "8px",
      minWidth: 0,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "7px", minWidth: 0, flex: 1 }}>
      {page.chapterNumber && (
        <span
          className="indic-safe"
          style={{
            background: "#141414",
            color: "#FACC15",
            padding: "2px 8px",
            fontFamily: displayFont,
            fontWeight: 900,
            fontSize: "9pt",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {toNativeDigits7L(page.chapterNumber, lang)}
        </span>
      )}
      {page.isFlashback && (
        <span
          className="indic-safe"
          style={{
            background: "#92400E",
            color: "#FEF3C7",
            border: "1.5px solid #141414",
            padding: "1px 6px",
            fontFamily: bodyFont,
            fontSize: "7.5pt",
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          {UI_LABELS_7L[lang].flashbackBadge}
        </span>
      )}
      <span
        className="indic-safe chapter-title-text"
        style={{
          fontFamily: displayFont,
          fontWeight: 900,
          fontSize: "10.2pt",
          color: "#141414",
          overflow: "visible",
          whiteSpace: "normal",
          lineHeight: 1.25,
        }}
      >
        {page.chapterTitle || ""}
      </span>
    </div>

    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
      {page.actLabel && (
        <span
          className="indic-safe act-label-badge"
          style={{
            background: "#FFF4CC",
            border: "1.5px solid #141414",
            padding: "2px 7px",
            fontFamily: bodyFont,
            fontSize: "7.2pt",
            fontWeight: 800,
            overflow: "visible",
            whiteSpace: "nowrap",
          }}
        >
          {page.actLabel}
        </span>
      )}
      <span
        className="indic-safe"
        style={{
          background: "#FACC15",
          border: "2px solid #141414",
          padding: "2px 8px",
          fontFamily: bodyFont,
          fontSize: "8.2pt",
          fontWeight: 900,
          lineHeight: 1.35,
          display: "inline-block",
        }}
      >
        {toNativeDigits7L(page.pageNumber, lang)} / {toNativeDigits7L(totalPages, lang)}
      </span>
    </div>
  </div>
);

const PageFooterStrip: React.FC<{
  page: ComicBookPage;
  seriesTitle: string;
  bodyFont: string;
  lang: SupportedComicLanguage;
}> = ({ page, seriesTitle, bodyFont, lang }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "3px",
      minWidth: 0,
    }}
  >
    {page.familyTeaserRibbon && (
      <div
        className="indic-safe"
        style={{
          background: "#FEF3C7",
          border: "2px solid #B45309",
          padding: "3px 8px",
          fontFamily: bodyFont,
          fontSize: "8pt",
          fontWeight: 800,
          color: "#78350F",
          textAlign: "center",
        }}
      >
        {page.familyTeaserRibbon}
      </div>
    )}
    <div
      className="comic-footer-strip"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: bodyFont,
        fontSize: "7.4pt",
        fontWeight: 700,
        color: "#475569",
        gap: "8px",
      }}
    >
      <span className="indic-safe" style={{ flexShrink: 0 }}>✦ {seriesTitle}</span>
      {page.chapterNumber && (
        <span className="indic-safe" style={{ fontWeight: 800, color: "#64748B", flexShrink: 0 }}>
          {UI_LABELS_7L[lang].chapterPrefix} {toNativeDigits7L(page.chapterNumber, lang)}
        </span>
      )}
    </div>
  </div>
);

export const ComicBookRenderer: React.FC<{
  script: ComicBookScript;
  astrology: AstrologyDataJSON;
  pageFilter?: number[];
}> = ({ script, astrology, pageFilter }) => {
  const { bodyFont, displayFont } = getComicFontStacks(script.language);
  const heroIdentity = deriveKundaliHeroIdentity(astrology);
  const pagesToRender =
    pageFilter && pageFilter.length > 0
      ? script.pages.filter((p) => pageFilter.includes(p.pageNumber))
      : script.pages;

  return (
    <div style={{ fontFamily: bodyFont, background: "#FAF4E6" }}>
      {pagesToRender.map((page) => {
        // PAGE 1 — Full-Bleed Collector's Edition Poster Cover (Avatar + 1-of-1 Exclusivity + Kundali Hero Name)
        if (page.layoutTemplate === "splash_cover" && page.coverMetadata) {
          const coverPanel = page.panels[0];
          const meta = page.coverMetadata;
          const exclusivity = meta.exclusivityRibbon || heroIdentity.exclusivityRibbon;
          const heroAlias = meta.heroAlias || script.heroAlias || meta.heroTitle || heroIdentity.heroAlias;

          return (
            <section
              key={page.pageNumber}
              data-lang={script.language}
              className="comic-a4-page comic-page"
              style={{
                padding: "0",
                background: "#0B1026",
                border: "8px solid #141414",
                gridTemplateRows: "1fr",
              }}
            >
              {coverPanel?.artImageDataUrl && (
                <img
                  src={coverPanel.artImageDataUrl}
                  alt={heroAlias}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "50% 24%",
                    zIndex: 1,
                  }}
                />
              )}

              <div
                style={{
                  position: "absolute",
                  inset: "0 0 auto 0",
                  height: "19%",
                  background: "linear-gradient(180deg, rgba(11,16,38,0.92) 0%, rgba(11,16,38,0.42) 68%, transparent 100%)",
                  zIndex: 4,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: "auto 0 0 0",
                  height: "28%",
                  background: "linear-gradient(0deg, rgba(11,16,38,0.94) 0%, rgba(11,16,38,0.55) 62%, transparent 100%)",
                  zIndex: 4,
                }}
              />

              <div
                style={{
                  position: "relative",
                  zIndex: 10,
                  height: "100%",
                  padding: "10mm 10mm 11mm",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                {/* Top Zone: Masthead + 1-of-1 Exclusivity Ribbon */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                    <div
                      style={{
                        background: "#FFFBEB",
                        border: "3px solid #141414",
                        padding: "5px 11px",
                        boxShadow: "3px 3px 0 #141414",
                      }}
                    >
                      <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "12pt", fontWeight: 900, color: "#991B1B" }}>
                        {/^#[\d೦-೯०-९௦-௯౦-౯൦-൯]{2,}$/.test(meta.issueTag || "")
                          ? meta.issueTag
                          : `#${toNativeDigits7L(108, script.language)}`}
                      </div>
                      <div className="indic-safe" style={{ fontSize: "7.8pt", fontWeight: 800 }}>
                        {meta.languageLabel}
                      </div>
                    </div>

                    <div
                      style={{
                        flex: 1,
                        background: "#FACC15",
                        border: "3px solid #141414",
                        padding: "7px 14px",
                        textAlign: "center",
                        boxShadow: "4px 4px 0 #141414",
                      }}
                    >
                      <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "18pt", fontWeight: 900, color: "#141414" }}>
                        {meta.masthead}
                      </div>
                    </div>

                    <div
                      className="indic-safe"
                      style={{
                        background: "linear-gradient(135deg, #FDE047, #D97706)",
                        border: "3px solid #141414",
                        borderRadius: "999px",
                        padding: "5px 11px",
                        fontSize: "7.8pt",
                        fontWeight: 900,
                        boxShadow: "2px 2px 0 #141414",
                      }}
                    >
                      ★ {meta.collectorSeal}
                    </div>
                  </div>

                  {/* 1-of-1 Personalized Collector Ribbon */}
                  <div
                    className="narration-box indic-safe"
                    style={{
                      alignSelf: "center",
                      background: "#991B1B",
                      color: "#FEF08A",
                      border: "2.5px solid #141414",
                      padding: "4px 14px",
                      fontSize: "8.8pt",
                      fontWeight: 900,
                      textAlign: "center",
                      boxShadow: "3px 3px 0 #141414",
                    }}
                  >
                    {exclusivity}
                  </div>
                </div>

                {/* Bottom Plaque: Real Name + Dignified 2-Word Kundali Hero Alias */}
                <div
                  style={{
                    background: "#FAF4E6",
                    border: "3.5px solid #141414",
                    padding: "13px 16px",
                    textAlign: "center",
                    boxShadow: "5px 5px 0 #141414",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
                    <span
                      className="indic-safe"
                      style={{
                        fontFamily: displayFont,
                        fontSize: "23pt",
                        fontWeight: 900,
                        color: "#141414",
                      }}
                    >
                      {meta.heroName}
                    </span>
                    <span
                      className="indic-safe"
                      style={{
                        background: "#FACC15",
                        border: "2.5px solid #141414",
                        padding: "4px 13px",
                        fontFamily: displayFont,
                        fontSize: "14pt",
                        fontWeight: 900,
                        color: "#141414",
                        boxShadow: "2.5px 2.5px 0 #141414",
                      }}
                    >
                      ★ {heroAlias} ★
                    </span>
                  </div>
                  <div
                    className="indic-safe"
                    style={{
                      marginTop: "6px",
                      fontSize: "9.8pt",
                      fontWeight: 700,
                      color: "#334155",
                    }}
                  >
                    {script.subtitle}
                  </div>
                  <div
                    style={{
                      marginTop: "8px",
                      display: "flex",
                      justifyContent: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    {[meta.lagnaBadge, meta.rashiBadge, meta.nakshatraBadge].map((badge, i) => (
                      <span
                        key={i}
                        className="indic-safe"
                        style={{
                          background: "#FFFFFF",
                          border: "2px solid #141414",
                          padding: "3px 10px",
                          fontSize: "8.8pt",
                          fontWeight: 800,
                        }}
                      >
                        ✦ {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        }

        // PAGE 37 — Collector's Back Cover: Pocket Yogi Shield + Viral Family Revenue Engine QR
        if (page.layoutTemplate === "back_cover_upsell" && page.backCoverMetadata) {
          const bc = page.backCoverMetadata;
          return (
            <section
              key={page.pageNumber}
              data-lang={script.language}
              className="comic-a4-page comic-page"
            >
              <PageHeaderStrip
                page={{
                  ...page,
                  chapterTitle: bc.yogiShieldTitle,
                  actLabel: `${script.heroName} • ${script.heroAlias || heroIdentity.heroAlias}`,
                }}
                lang={script.language}
                bodyFont={bodyFont}
                displayFont={displayFont}
                totalPages={script.pages.length}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateRows: "1.05fr 0.95fr",
                  gap: "10px",
                  minHeight: 0,
                  height: "100%",
                }}
              >
                {/* TOP HALF — Pocket Yogi Shield Stat Card */}
                <div
                  style={{
                    border: "3.5px solid #141414",
                    background: "linear-gradient(155deg, #0F172A 0%, #1E1B4B 65%, #451A03 100%)",
                    padding: "14px",
                    color: "#FFFBEB",
                    boxShadow: "4px 4px 0 #141414",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 0,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #F59E0B", paddingBottom: "7px" }}>
                    <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "14pt", fontWeight: 900, color: "#FDE047" }}>
                      ✦ {bc.yogiShieldTitle}
                    </div>
                    <span className="indic-safe" style={{ background: "#FACC15", color: "#141414", padding: "2px 9px", fontWeight: 900, fontSize: "8.5pt", border: "1.5px solid #141414" }}>
                      {script.heroName} • {script.heroAlias || heroIdentity.heroAlias}
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", margin: "6px 0" }}>
                    {[
                      {
                        k: pick7({ kn: "★ ಯೋಗಿ ಗ್ರಹ", hi: "★ योगी ग्रह", mr: "★ योगी ग्रह", ta: "★ யோகி கிரகம்", te: "★ యోగి గ్రహం", ml: "★ യോഗി ഗ്രഹം", en: "★ Yogi Planet" }, script.language),
                        v: bc.yogiPlanet,
                      },
                      {
                        k: pick7({ kn: "◆ ಶುಭ ಬಣ್ಣ", hi: "◆ शुभ रंग", mr: "◆ शुभ रंग", ta: "◆ அதிர்ஷ்ட நிறம்", te: "◆ శుభ రంగు", ml: "◆ ശുഭ നിറം", en: "◆ Lucky Color" }, script.language),
                        v: bc.luckyColor,
                        swatch: bc.luckyColorHex,
                      },
                      {
                        k: pick7({ kn: "❖ ಶುಭ ದಿಕ್ಕು", hi: "❖ शुभ दिशा", mr: "❖ शुभ दिशा", ta: "❖ அதிர்ஷ்ட திசை", te: "❖ శుభ దిశ", ml: "❖ ശുഭ ദിശ", en: "❖ Lucky Direction" }, script.language),
                        v: bc.luckyDirection,
                      },
                      {
                        k: pick7({ kn: "☀ ಶುಭ ದಿನ", hi: "☀ शुभ दिन", mr: "☀ शुभ वार", ta: "☀ அதிர்ஷ்ட நாள்", te: "☀ శుభ దినం", ml: "☀ ശുഭ ദിനം", en: "☀ Lucky Day" }, script.language),
                        v: bc.luckyDay,
                      },
                      {
                        k: pick7({ kn: "❦ ನಕ್ಷತ್ರ ವೃಕ್ಷ", hi: "❦ नक्षत्र वृक्ष", mr: "❦ नक्षत्र वृक्ष", ta: "❦ நட்சத்திர மரம்", te: "❦ నక్షత్ర వృక్షం", ml: "❦ നക്ഷത്ര വൃക്ഷം", en: "❦ Nakshatra Tree" }, script.language),
                        v: bc.nakshatraTree,
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          border: "1.5px solid rgba(251,191,36,0.6)",
                          padding: "7px 9px",
                        }}
                      >
                        <div className="indic-safe" style={{ fontSize: "7.8pt", fontWeight: 700, color: "#FDE68A" }}>{item.k}</div>
                        <div className="indic-safe" style={{ fontSize: "9.8pt", fontWeight: 800, color: "#FFFFFF", display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
                          {item.swatch && (
                            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: item.swatch, border: "1.5px solid #FFF" }} />
                          )}
                          <span>{item.v}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    className="narration-box indic-safe"
                    style={{
                      background: "#FFF4CC",
                      border: "2px solid #141414",
                      padding: "8px 11px",
                      color: "#141414",
                    }}
                  >
                    <div className="indic-safe" style={{ fontSize: "8pt", fontWeight: 800, color: "#92400E" }}>
                      {pick7({
                        kn: "🕉 ದೈನಂದಿನ ೨-ನಿಮಿಷ ಸಂಕಲ್ಪ ಮಂತ್ರ",
                        hi: "🕉 दैनिक २-मिनट संकल्प मंत्र",
                        mr: "🕉 दैनंदिन २-मिनिटे संकल्प मंत्र",
                        ta: "🕉 தினசரி 2-நிமிட சங்கல்ப மந்திரம்",
                        te: "🕉 దైనందిన 2-నిమిషాల సంకల్ప మంత్రం",
                        ml: "🕉 ദിനസരി 2-മിനിറ്റ് സങ്കല്പ മന്ത്രം",
                        en: "🕉 Daily 2-Minute Sankalpa Mantra",
                      }, script.language)}
                    </div>
                    <div className="indic-safe" data-testid="back-cover-daily-mantra" style={{ fontSize: "10.5pt", fontWeight: 700, marginTop: "2px" }}>
                      {bc.dailyMantra}
                    </div>
                  </div>
                </div>

                {/* BOTTOM HALF — High-Converting Gift This Comic to Your Family QR Upsell */}
                <div
                  style={{
                    border: "3.5px solid #141414",
                    background: "#FFFBEB",
                    padding: "14px",
                    boxShadow: "4px 4px 0 #141414",
                    display: "grid",
                    gridTemplateColumns: "1.35fr 0.65fr",
                    gap: "14px",
                    alignItems: "center",
                    minHeight: 0,
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div
                      className="indic-safe"
                      style={{
                        display: "inline-block",
                        alignSelf: "flex-start",
                        background: "#DC2626",
                        color: "#FFFFFF",
                        border: "2px solid #141414",
                        padding: "3px 10px",
                        fontSize: "8.2pt",
                        fontWeight: 900,
                      }}
                    >
                      {UI_LABELS_7L[script.language].familyCollectorBadge}
                    </div>
                    <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "14.5pt", fontWeight: 900, color: "#141414" }}>
                      {bc.familyUpsellHeadline}
                    </div>
                    <div className="indic-safe" style={{ fontSize: "9.5pt", fontWeight: 700, color: "#1E293B" }}>
                      {bc.familyUpsellBody}
                    </div>
                    <div
                      className="indic-safe"
                      style={{
                        background: "#FACC15",
                        border: "2px solid #141414",
                        padding: "7px 10px",
                        fontSize: "8.8pt",
                        fontWeight: 900,
                        boxShadow: "2px 2px 0 #141414",
                      }}
                    >
                      {bc.familyBundleOffer}
                    </div>
                  </div>

                  <div
                    style={{
                      border: "3px solid #141414",
                      background: "#FFFFFF",
                      padding: "10px",
                      textAlign: "center",
                      boxShadow: "3px 3px 0 #141414",
                    }}
                  >
                    {bc.qrDataUrl && (
                      <img
                        src={bc.qrDataUrl}
                        alt="Family Comic QR"
                        style={{ width: "160px", height: "160px", margin: "0 auto", display: "block" }}
                      />
                    )}
                    <div className="indic-safe" style={{ marginTop: "6px", fontSize: "7.8pt", fontWeight: 900, color: "#141414" }}>
                      {UI_LABELS_7L[script.language].scanToCreateForFamily}
                    </div>
                  </div>
                </div>
              </div>

              <PageFooterStrip page={page} seriesTitle={script.seriesTitle} bodyFont={bodyFont} lang={script.language} />
            </section>
          );
        }

        // PAGES 2..36 — Full-A4 Pure Graphic Novel Rotating Panel Layouts
        return (
          <section
            key={page.pageNumber}
            data-lang={script.language}
            className={`comic-a4-page comic-page${page.isFlashback ? " comic-flashback" : ""}`}
          >
            <PageHeaderStrip page={page} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} totalPages={script.pages.length} />

            {/* 0a. full_splash_panel (High-impact full A4 comic illustration splash) */}
            {page.layoutTemplate === "full_splash_panel" && (
              <div style={{ height: "100%", display: "grid", gridTemplateRows: "1fr", gap: "8px", minHeight: 0 }}>
                {page.panels[0] && (
                  <ComicPanelFrame panel={page.panels[0]} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} />
                )}
              </div>
            )}

            {/* 0b. two_panel_duet (2 bold widescreen panels stacked cleanly) */}
            {page.layoutTemplate === "two_panel_duet" && (
              <div style={{ height: "100%", display: "grid", gridTemplateRows: "1fr 1fr", gap: "8px", minHeight: 0 }}>
                {page.panels.slice(0, 2).map((panel) => (
                  <ComicPanelFrame key={panel.panelId} panel={panel} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} />
                ))}
              </div>
            )}

            {/* 1. three_panel_cinematic */}
            {page.layoutTemplate === "three_panel_cinematic" && (
              <div style={{ height: "100%", display: "grid", gridTemplateRows: "1fr 1fr 1fr", gap: "8px", minHeight: 0 }}>
                {page.panels.slice(0, 3).map((panel) => (
                  <ComicPanelFrame key={panel.panelId} panel={panel} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} />
                ))}
              </div>
            )}

            {/* 2. four_panel_grid (asymmetric 56/44 top, 44/56 bottom) */}
            {page.layoutTemplate === "four_panel_grid" && (
              <div style={{ height: "100%", display: "grid", gridTemplateRows: "1fr 1fr", gap: "8px", minHeight: 0 }}>
                <div style={{ display: "grid", gridTemplateColumns: "56fr 44fr", gap: "8px", minHeight: 0 }}>
                  {page.panels.slice(0, 2).map((panel) => (
                    <ComicPanelFrame key={panel.panelId} panel={panel} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} compactPanel />
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "44fr 56fr", gap: "8px", minHeight: 0 }}>
                  {page.panels.slice(2, 4).map((panel) => (
                    <ComicPanelFrame key={panel.panelId} panel={panel} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} compactPanel />
                  ))}
                </div>
              </div>
            )}

            {/* 3. five_panel_action */}
            {page.layoutTemplate === "five_panel_action" && (
              <div style={{ height: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1.08fr 1fr 0.94fr", gap: "8px", minHeight: 0 }}>
                {page.panels[0] && (
                  <ComicPanelFrame
                    panel={page.panels[0]}
                    lang={script.language}
                    bodyFont={bodyFont}
                    displayFont={displayFont}
                    style={{ gridColumn: "1 / -1" }}
                  />
                )}
                {page.panels.slice(1, 5).map((panel) => (
                  <ComicPanelFrame key={panel.panelId} panel={panel} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} compactPanel />
                ))}
              </div>
            )}

            {/* 4. kundali_lore_page (Pure Cosmic Lore Graphic + Illustrated Top Panel filling 100% A4 height) */}
            {page.layoutTemplate === "kundali_lore_page" && (
              <div style={{ height: "100%", display: "grid", gridTemplateRows: "0.86fr 1.14fr", gap: "8px", minHeight: 0 }}>
                {page.panels[0] && (
                  <ComicPanelFrame
                    panel={page.panels[0]}
                    lang={script.language}
                    bodyFont={bodyFont}
                    displayFont={displayFont}
                  />
                )}
                {page.loreVisual && (
                  <SacredLoreScroll
                    lore={page.loreVisual}
                    astrology={astrology}
                    bodyFont={bodyFont}
                    displayFont={displayFont}
                  />
                )}
              </div>
            )}

            {/* 5. dramatic_reveal_splash */}
            {page.layoutTemplate === "dramatic_reveal_splash" && (
              <div style={{ height: "100%", display: "grid", gridTemplateRows: "1.55fr 1fr", gap: "8px", minHeight: 0 }}>
                {page.panels[0] && (
                  <ComicPanelFrame panel={page.panels[0]} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} />
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", minHeight: 0 }}>
                  {page.panels.slice(1, 3).map((panel) => (
                    <ComicPanelFrame key={panel.panelId} panel={panel} lang={script.language} bodyFont={bodyFont} displayFont={displayFont} compactPanel />
                  ))}
                </div>
              </div>
            )}

            <PageFooterStrip page={page} seriesTitle={script.seriesTitle} bodyFont={bodyFont} lang={script.language} />
          </section>
        );
      })}
    </div>
  );
};

export const WhatsAppShareCardView: React.FC<{
  script: ComicBookScript;
  qrDataUrl: string;
}> = ({ script, qrDataUrl }) => {
  const { bodyFont, displayFont } = getComicFontStacks(script.language);
  const coverPage = script.pages[0];
  const meta = coverPage?.coverMetadata;
  const coverImg = coverPage?.panels[0]?.artImageDataUrl;
  const heroAlias = meta?.heroAlias || script.heroAlias || script.heroTitle;

  return (
    <div
      style={{
        width: "1080px",
        height: "1920px",
        position: "relative",
        overflow: "hidden",
        background: "#0B1026",
        border: "16px solid #141414",
        fontFamily: bodyFont,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "44px",
      }}
    >
      {coverImg && (
        <img
          src={coverImg}
          alt={heroAlias}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 20%",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(11,16,38,0.88) 0%, transparent 18%, transparent 62%, rgba(11,16,38,0.94) 100%)",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 10,
          background: "#FACC15",
          border: "6px solid #141414",
          padding: "22px 28px",
          textAlign: "center",
          boxShadow: "10px 10px 0 #141414",
        }}
      >
        <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "40px", fontWeight: 900, color: "#141414" }}>
          {script.seriesTitle}
        </div>
        {meta?.exclusivityRibbon && (
          <div className="indic-safe" style={{ fontSize: "21px", fontWeight: 900, color: "#991B1B", marginTop: "6px" }}>
            {meta.exclusivityRibbon}
          </div>
        )}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 10,
          background: "#FAF4E6",
          border: "6px solid #141414",
          padding: "28px",
          boxShadow: "12px 12px 0 #141414",
          display: "grid",
          gridTemplateColumns: "1fr 240px",
          gap: "24px",
          alignItems: "center",
        }}
      >
        <div>
          <div className="indic-safe" style={{ fontFamily: displayFont, fontSize: "52px", fontWeight: 900, color: "#141414" }}>
            {script.heroName}
          </div>
          <div
            className="indic-safe"
            style={{
              display: "inline-block",
              background: "#FACC15",
              border: "3px solid #141414",
              padding: "6px 18px",
              fontSize: "28px",
              fontWeight: 900,
              marginTop: "8px",
            }}
          >
            ★ {heroAlias} ★
          </div>
          {meta && (
            <div className="indic-safe" style={{ marginTop: "14px", fontSize: "22px", fontWeight: 800, color: "#334155" }}>
              {meta.lagnaBadge} • {meta.rashiBadge} • {meta.nakshatraBadge}
            </div>
          )}
        </div>
        <div style={{ background: "#FFFFFF", border: "4px solid #141414", padding: "12px", textAlign: "center" }}>
          <img src={qrDataUrl} alt="QR" style={{ width: "210px", height: "210px", display: "block", margin: "0 auto" }} />
          <div className="indic-safe" style={{ marginTop: "6px", fontSize: "14px", fontWeight: 900 }}>
            {UI_LABELS_7L[script.language].scanForYours}
          </div>
        </div>
      </div>
    </div>
  );
};
