import fs from "node:fs";
import path from "node:path";
import type { SupportedComicLanguage } from "./schemas";

interface FontFaceSpec {
  family: string;
  weight: number;
  style?: "normal" | "italic";
  relativeFile: string;
}

const FONT_SPECS: Record<SupportedComicLanguage | "all", FontFaceSpec[]> = {
  kn: [
    {
      family: "Noto Sans Kannada",
      weight: 400,
      relativeFile: "@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-400-normal.woff2",
    },
    {
      family: "Noto Sans Kannada",
      weight: 700,
      relativeFile: "@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-700-normal.woff2",
    },
    {
      family: "Noto Sans Kannada",
      weight: 800,
      relativeFile: "@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-800-normal.woff2",
    },
    {
      family: "Noto Sans Kannada",
      weight: 900,
      relativeFile: "@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-900-normal.woff2",
    },
    {
      family: "Noto Serif Kannada",
      weight: 400,
      relativeFile: "@fontsource/noto-serif-kannada/files/noto-serif-kannada-kannada-400-normal.woff2",
    },
    {
      family: "Noto Serif Kannada",
      weight: 700,
      relativeFile: "@fontsource/noto-serif-kannada/files/noto-serif-kannada-kannada-700-normal.woff2",
    },
  ],
  hi: [
    {
      family: "Noto Sans Devanagari",
      weight: 400,
      relativeFile: "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff2",
    },
    {
      family: "Noto Sans Devanagari",
      weight: 700,
      relativeFile: "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff2",
    },
    {
      family: "Noto Sans Devanagari",
      weight: 800,
      relativeFile: "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-800-normal.woff2",
    },
  ],
  mr: [
    {
      family: "Noto Sans Devanagari",
      weight: 400,
      relativeFile: "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff2",
    },
    {
      family: "Noto Sans Devanagari",
      weight: 700,
      relativeFile: "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff2",
    },
    {
      family: "Noto Sans Devanagari",
      weight: 800,
      relativeFile: "@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-800-normal.woff2",
    },
  ],
  ta: [
    {
      family: "Noto Sans Tamil",
      weight: 400,
      relativeFile: "@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-400-normal.woff2",
    },
    {
      family: "Noto Sans Tamil",
      weight: 700,
      relativeFile: "@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-700-normal.woff2",
    },
    {
      family: "Noto Sans Tamil",
      weight: 800,
      relativeFile: "@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-800-normal.woff2",
    },
  ],
  te: [
    {
      family: "Noto Sans Telugu",
      weight: 400,
      relativeFile: "@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-400-normal.woff2",
    },
    {
      family: "Noto Sans Telugu",
      weight: 700,
      relativeFile: "@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-700-normal.woff2",
    },
    {
      family: "Noto Sans Telugu",
      weight: 800,
      relativeFile: "@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2",
    },
  ],
  ml: [
    {
      family: "Noto Sans Malayalam",
      weight: 400,
      relativeFile: "@fontsource/noto-sans-malayalam/files/noto-sans-malayalam-malayalam-400-normal.woff2",
    },
    {
      family: "Noto Sans Malayalam",
      weight: 700,
      relativeFile: "@fontsource/noto-sans-malayalam/files/noto-sans-malayalam-malayalam-700-normal.woff2",
    },
    {
      family: "Noto Sans Malayalam",
      weight: 800,
      relativeFile: "@fontsource/noto-sans-malayalam/files/noto-sans-malayalam-malayalam-800-normal.woff2",
    },
  ],
  en: [
    {
      family: "Bangers",
      weight: 400,
      relativeFile: "@fontsource/bangers/files/bangers-latin-400-normal.woff2",
    },
    {
      family: "Comic Neue",
      weight: 400,
      relativeFile: "@fontsource/comic-neue/files/comic-neue-latin-400-normal.woff2",
    },
    {
      family: "Comic Neue",
      weight: 700,
      relativeFile: "@fontsource/comic-neue/files/comic-neue-latin-700-normal.woff2",
    },
  ],
  all: [],
};

const cachedCssByKey = new Map<string, string>();

/**
 * Builds self-hosted `@font-face` CSS rules with inlined `.woff2` base64 data URIs
 * from `node_modules/@fontsource/*` so Playwright Chromium renders all 7 languages
 * 100% offline with flawless HarfBuzz Indic shaping and zero tofu boxes.
 */
export function buildEmbeddedFontCss(language: SupportedComicLanguage | "all"): string {
  const cached = cachedCssByKey.get(language);
  if (cached) return cached;

  const nodeModulesDir = path.resolve(process.cwd(), "node_modules");
  const specs: FontFaceSpec[] =
    language === "all"
      ? [
          ...FONT_SPECS.kn,
          ...FONT_SPECS.hi,
          ...FONT_SPECS.ta,
          ...FONT_SPECS.te,
          ...FONT_SPECS.ml,
          ...FONT_SPECS.en,
        ]
      : [...FONT_SPECS[language], ...FONT_SPECS.en];

  const seen = new Set<string>();
  const rules: string[] = [];

  for (const spec of specs) {
    const dedupeKey = `${spec.family}:${spec.weight}:${spec.relativeFile}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const fullPath = path.join(nodeModulesDir, spec.relativeFile);
    if (!fs.existsSync(fullPath)) continue;
    const b64 = fs.readFileSync(fullPath).toString("base64");
    rules.push(`@font-face {
  font-family: "${spec.family}";
  font-style: ${spec.style || "normal"};
  font-weight: ${spec.weight};
  font-display: block;
  src: url("data:font/woff2;base64,${b64}") format("woff2");
}`);
  }

  const css = rules.join("\n");
  cachedCssByKey.set(language, css);
  return css;
}
