/**
 * Baggona Panchanga Director's Storyboard Creator.
 *
 * Orchestrates open-source story & screenplay engines from GitHub:
 *  - `inkjs` (inkle/ink, MIT): Compiles & executes branching narrative scripts
 *    parameterized by exact age bracket, gender, interactive life focus, and
 *    active planetary transits.
 *  - `tracery-grammar` (galaxykate/tracery, Apache-2.0/ISC): Generates seeded,
 *    non-repetitive dramatic scene hooks, transitions, and blessings.
 *  - Hierarchical 5-Act Storyboard (inspired by google-deepmind/dramatron):
 *      Act 1 (Cosmic Birth Sky) -> Act 2 (Current Dasha Director) ->
 *      Act 3 (Next 5 Years Adventure) -> Act 4 (Karmic Turning Point) ->
 *      Act 5 (Sacred Power Toolkit & Finale)
 *  - Optional `gemini-3.5-flash-lite` screenplay polish (`src/core/GeminiEngine.ts`).
 */

import { Compiler } from "inkjs/full";
import tracery from "tracery-grammar";
import { createComicWorkflowActor } from "./comicPipelineMachine";
import {
  getRecentPortraitExclusionsForProfile,
  recordChosenPortraitInLedger,
  runHeroPipelineMonitorAudit,
} from "./heroPipelineMonitor";
import { validateAndHealComicBookWithZod } from "./comicTruthValidator";
import type { AyanamsaModel, KundliInput, KundliOutput } from "../../core/AstroTypes";
import { ageDecimalYearsAt } from "../../core/birthTime";
import { computeKundliInsights } from "../../core/KundliInsightsEngine";
import { calculateKundli } from "../../core/KundliEngine";
import { calculateTraditionalBaggona } from "../../core/TraditionalBaggonaEngine";
import {
  findBhuktiAtAge,
  generateDashaTimeline,
  vimshottariBalanceAtBirth,
  vimshottariBalanceYmdPatrika,
} from "../../core/DashaBhuktiEngine";
import { compute5YearMasterPrediction } from "../fiveYearPrediction/fiveYearPredictionEngine";
import type { SixLang } from "../fiveYearPrediction/fiveYearLocale";
import {
  GRAHA_7L,
  NAKSHATRA_7L,
  RASHI_7L,
  WEEKDAY_7L,
  YOGA_LABELS_7L,
  YOGI_ATTRIBUTES_ML,
  DOSHA_NAMES_ML,
  resolveMlPanchangaTerms,
  resolveMrTithiName,
  normalizeSevenLang,
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../../services/sampoornaMaster25Locale7L";
import {
  getDashaHumanTheme7L,
  getDiagramExplainPack7L,
  getGocharaPlainMeaning7L,
  getHousePlainLabel7L,
  resolveLocalizedComicDevoteeName,
  type TransitStatusKey,
} from "./comicPlainLanguage7L";
import { normalizeComicGender, resolvePersonalizedAvatar } from "./avatarFactory";
import {
  getAvatara30ById,
  resolveChildAvataraFor,
  resolveSpouseAvataraFor,
} from "./avataraRoster30";
import { buildDeepDestinyChronicle } from "./deepChronicleEnricher";
import {
  applyProceduralSuperheroStoryboard,
  buildMathKundliDossier,
  synthesizeGeminiStoryboardAsync,
  type MathKundliDossier,
} from "./destinedStoryboardEngine";
import { buildOpenSourceStoryboardPlan } from "./openSourceStoryboardPlugin";
import { buildChapterRasaChoreography } from "./navarasaSceneDirector";

const BOOK_DOSSIER_CACHE = new WeakMap<ComicBookSpec, MathKundliDossier>();
import { buildDynamicPrologueAndAudit } from "./storyVarietyAndAccuracyEngine";
import { getComicLocale } from "./comicLocale7L";
import {
  formatStoryTemplate,
  getBrandPack7L,
  getHeroCoverPack7L,
  getLoaderPack7L,
  getPanchangaLabels7L,
  getStoryGrammar7L,
} from "./comicNarrativePacks7L";
import type {
  ComicAgeBracket,
  ComicBookSpec,
  ComicCharacterSlot,
  ComicFocusTheme,
  ComicGenerationProgress,
  ComicLanguage,
  ComicPageDiagramSpec,
  ComicPageSpec,
  ComicPanelSpec,
  ComicSceneMode,
  ComicVisualMood,
  GocharaTransitEntry,
  LifeMilestoneEntry,
  PanchangaAngaSummary,
} from "./types";

function boundComicSpeech(text: string | undefined, maxLen = 465): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastPunct = Math.max(
    slice.lastIndexOf("."),
    slice.lastIndexOf("।"),
    slice.lastIndexOf("!"),
    slice.lastIndexOf("?")
  );
  if (lastPunct > maxLen * 0.55) {
    return slice.slice(0, lastPunct + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim();
}

export interface BuildAstrologyComicInput {
  kundli: KundliOutput;
  input: KundliInput;
  language: ComicLanguage | string;
  focusTheme?: ComicFocusTheme;
  ayanamsaModel?: AyanamsaModel;
  referenceDate?: Date;
  /** Optional explicit entropy seed so every fresh download gets a distinct variation. */
  freshSeed?: number;
  /** When true, guarantees a new non-repeating story seed even for the same user. */
  randomizeFresh?: boolean;
}

let freshDownloadCounter = 0;
const lastVariationByProfile = new Map<string, number>();

function resolveNonRepeatingSeed(
  profileKey: string,
  baseSeed: number,
  randomizeFresh?: boolean,
  explicitSeed?: number
): { seed: number; variationStep: number } {
  if (typeof explicitSeed === "number" && Number.isFinite(explicitSeed)) {
    const step = Math.abs(explicitSeed >>> 0);
    lastVariationByProfile.set(profileKey, step);
    return { seed: step, variationStep: step };
  }
  if (randomizeFresh) {
    freshDownloadCounter += 1;
    let rand = 0;
    try {
      if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        globalThis.crypto.getRandomValues(arr);
        rand = arr[0] ?? 0;
      }
    } catch {
      rand = Math.floor(Math.random() * 0xffffffff);
    }
    const prev = lastVariationByProfile.get(profileKey);
    const step =
      typeof prev === "number"
        ? prev + 1
        : freshDownloadCounter + ((Math.floor(Date.now() / 131)) % 17);
    lastVariationByProfile.set(profileKey, step);
    const seed = ((baseSeed ^ Date.now() ^ rand ^ (step * 2654435761)) >>> 0) || step;
    return { seed, variationStep: step };
  }
  const prev = lastVariationByProfile.get(profileKey) ?? 0;
  return { seed: baseSeed, variationStep: prev };
}

const BENEFIC_GOCHARA_HOUSES: Record<string, number[]> = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
};

const CAUTION_GOCHARA_HOUSES: Record<string, number[]> = {
  Sun: [4, 8, 12],
  Mars: [1, 4, 7, 8, 12],
  Jupiter: [3, 6, 8, 12],
  Saturn: [1, 2, 4, 8, 12],
  Rahu: [1, 4, 8, 12],
  Ketu: [1, 4, 8, 12],
};

function computeLiveGochara(
  natalKundli: KundliOutput,
  now: Date,
  latitude: number,
  longitude: number,
  ayanamsaModel: AyanamsaModel,
  lang: SevenLang
): GocharaTransitEntry[] {
  try {
    const ymd = now.toISOString().slice(0, 10);
    const hm = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}`;
    const transitKundli = calculateKundli(
      {
        name: "Gochara",
        birthDate: ymd,
        birthTime: hm,
        latitude,
        longitude,
      },
      { ayanamsaModel }
    );
    const explainPack = getDiagramExplainPack7L(lang);
    const moonRashi = ((natalKundli.moonSign.index % 12) + 12) % 12;
    const keyPlanets = ["Jupiter", "Saturn", "Rahu", "Ketu", "Sun", "Mars"];
    const entries: GocharaTransitEntry[] = [];
    for (const pName of keyPlanets) {
      const pPos = transitKundli.planets.find((p) => String(p.name) === pName);
      if (!pPos) continue;
      const tIdx = ((pPos.rashi.index % 12) + 12) % 12;
      const houseFromMoon = ((tIdx - moonRashi + 12) % 12) + 1;
      const isFav = BENEFIC_GOCHARA_HOUSES[pName]?.includes(houseFromMoon);
      const isCaut = CAUTION_GOCHARA_HOUSES[pName]?.includes(houseFromMoon);
      const status: TransitStatusKey = isFav ? "favorable" : isCaut ? "caution" : "neutral";
      const signName = RASHI_7L[tIdx]?.[lang] || pPos.rashi.english;
      entries.push({
        planet: GRAHA_7L[pName]?.[lang] || pName,
        rashiLabel: getHousePlainLabel7L(houseFromMoon, lang, signName),
        houseFromMoon,
        status,
        statusLabel: explainPack.statusBadges[status],
        plainMeaning: getGocharaPlainMeaning7L(pName, status, lang),
      });
    }
    return entries;
  } catch {
    return [];
  }
}

function buildPanchangaSummary(
  birthDate: string,
  birthTime: string,
  latitude: number,
  longitude: number,
  ayanamsaModel: AyanamsaModel,
  pincode: string | undefined,
  kundli: KundliOutput,
  lang: SevenLang
): PanchangaAngaSummary {
  const moonPos = kundli.planets.find((p) => p.name === "Moon");
  const nakIdx = moonPos?.nakshatra.index ?? 0;
  const nakLabel = NAKSHATRA_7L[nakIdx]?.[lang] || moonPos?.nakshatra.english || "";
  const bal = vimshottariBalanceAtBirth(kundli);
  const ymdBal = vimshottariBalanceYmdPatrika(bal.balanceYears);
  const balLordLabel = GRAHA_7L[String(bal.lord)]?.[lang] || String(bal.lord);
  const birthDashaBalance = `${balLordLabel} (${toNativeDigits7L(ymdBal.y, lang)}y ${toNativeDigits7L(ymdBal.m, lang)}m)`;

  try {
    const trad = calculateTraditionalBaggona(
      birthDate,
      birthTime,
      latitude,
      longitude,
      ayanamsaModel,
      pincode || ""
    );
    const vara = WEEKDAY_7L[trad.weekdayIndex]?.[lang] || trad.weekday5L?.[lang] || trad.weekdayKn || trad.weekday;
    let tithi = trad.tithi5L?.[lang] || trad.tithiKn || trad.tithi;
    let yoga = trad.yoga5L?.[lang] || trad.yoga5L?.hi || trad.yogaKn || trad.yoga;
    let karana = trad.karana5L?.[lang] || trad.karana5L?.hi || trad.karanaKn || trad.karana;
    let hora = trad.hora5L?.[lang] || trad.hora5L?.hi || trad.horaKn || trad.hora || "";

    if (lang === "ml") {
      const ml = resolveMlPanchangaTerms(trad);
      tithi = `${ml.pakshaMl} ${ml.tithiMl}`;
      yoga = ml.yogaMl;
      karana = ml.karanaMl;
      if (trad.horaLord) {
        hora = GRAHA_7L[trad.horaLord]?.ml || hora;
      }
    } else if (lang === "mr") {
      tithi = resolveMrTithiName(trad);
      if (trad.horaLord) {
        hora = GRAHA_7L[trad.horaLord]?.mr || hora;
      }
    }

    const balUnit =
      lang === "kn"
        ? `${toNativeDigits7L(ymdBal.y, lang)} ವ ${toNativeDigits7L(ymdBal.m, lang)} ತಿ`
        : lang === "hi" || lang === "mr"
          ? `${toNativeDigits7L(ymdBal.y, lang)} व ${toNativeDigits7L(ymdBal.m, lang)} मा`
          : lang === "te"
            ? `${toNativeDigits7L(ymdBal.y, lang)} సం ${toNativeDigits7L(ymdBal.m, lang)} నె`
            : lang === "ta"
              ? `${toNativeDigits7L(ymdBal.y, lang)} ஆ ${toNativeDigits7L(ymdBal.m, lang)} மா`
              : lang === "ml"
                ? `${toNativeDigits7L(ymdBal.y, lang)} വ ${toNativeDigits7L(ymdBal.m, lang)} മാ`
                : `${ymdBal.y}y ${ymdBal.m}m`;

    return {
      tithi: String(tithi || "").trim(),
      vara: String(vara || "").trim(),
      nakshatra: nakLabel,
      yoga: String(yoga || "").trim(),
      karana: String(karana || "").trim(),
      samvatsara:
        lang === "ml" || lang === "mr"
          ? trad.samvatsara5L?.hi || trad.samvatsara
          : trad.samvatsara5L?.[lang] || trad.samvatsaraKn || trad.samvatsara,
      hora: hora ? String(hora).trim() : undefined,
      birthDashaBalance: `${balLordLabel} (${balUnit})`,
    };
  } catch {
    return {
      tithi: "-",
      vara: "-",
      nakshatra: nakLabel,
      yoga: "-",
      karana: "-",
      birthDashaBalance,
    };
  }
}

function buildLifeMilestonesFromDasha(
  kundli: KundliOutput,
  ageYears: number,
  lang: SevenLang,
  pLabels: ReturnType<typeof getPanchangaLabels7L>
): LifeMilestoneEntry[] {
  const explainPack = getDiagramExplainPack7L(lang);
  const timeline = generateDashaTimeline(kundli, Math.max(12, Math.ceil(ageYears) + 8));
  const lived = timeline.filter((d) => d.startAge <= ageYears + 0.5 && d.endAge > 0.01);
  const selected = lived.slice(-4);
  if (selected.length === 0 && timeline[0]) {
    selected.push(timeline[0]);
  }
  return selected.map((d) => {
    const startRounded = Math.max(0, Math.floor(d.startAge));
    const endRounded = Math.min(Math.round(ageYears), Math.ceil(d.endAge));
    const isCurrent = ageYears >= d.startAge && ageYears <= d.endAge;
    const planetKey = String(d.planet);
    const lordLabel = GRAHA_7L[planetKey]?.[lang] || planetKey;
    return {
      eraTitle: isCurrent
        ? explainPack.activeNowTag
        : startRounded === 0
          ? pLabels.birthLabel
          : explainPack.pastPhaseTag,
      ageRange: `${toNativeDigits7L(startRounded, lang)}–${toNativeDigits7L(Math.max(startRounded, endRounded), lang)}`,
      dashaLord: lordLabel,
      theme: isCurrent ? `${lordLabel} (${pLabels.todayLabel})` : lordLabel,
      humanMeaning: getDashaHumanTheme7L(planetKey, isCurrent, lang),
      isCurrent,
    };
  });
}

const ELEMENT_BY_RASHI: Record<number, "fire" | "earth" | "air" | "water"> = {
  0: "fire", 4: "fire", 8: "fire",
  1: "earth", 5: "earth", 9: "earth",
  2: "air", 6: "air", 10: "air",
  3: "water", 7: "water", 11: "water",
};

const YOGI_HEX_MAP: Record<string, string> = {
  Sun: "#ea580c",
  Moon: "#f1f5f9",
  Mars: "#dc2626",
  Mercury: "#16a34a",
  Jupiter: "#eab308",
  Venus: "#fef3c7",
  Saturn: "#1e3a8a",
  Rahu: "#64748b",
  Ketu: "#b45309",
};

function splitmix32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x9e3779b9) | 0;
    let t = Math.imul(s ^ (s >>> 16), 0x21f0aaad);
    t = t ^ (t >>> 15);
    t = Math.imul(t, 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}

function seedFromProfile(name: string, birthDate: string, birthTime: string): number {
  const raw = `${name}|${birthDate}|${birthTime}`;
  let h = 1779033703;
  for (let i = 0; i < raw.length; i++) {
    h = Math.imul(h ^ raw.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function computeElementPercentages(kundli: KundliOutput): {
  fire: number;
  earth: number;
  air: number;
  water: number;
} {
  const counts = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of kundli.planets) {
    const elem = ELEMENT_BY_RASHI[((p.rashi.index % 12) + 12) % 12] ?? "fire";
    counts[elem] += 1;
  }
  const lagnaElem = ELEMENT_BY_RASHI[((kundli.lagnaRashi.index % 12) + 12) % 12] ?? "fire";
  counts[lagnaElem] += 1;
  const total = Math.max(1, counts.fire + counts.earth + counts.air + counts.water);
  return {
    fire: Math.round((counts.fire / total) * 100),
    earth: Math.round((counts.earth / total) * 100),
    air: Math.round((counts.air / total) * 100),
    water: Math.round((counts.water / total) * 100),
  };
}

interface InkBeatOutputs {
  introTone: string;
  ageDirective: string;
  focusLine: string;
  cautionBeat: string;
}

/**
 * Compile and run an `inkjs` interactive story script parameterized by the
 * devotee's exact age bracket, gender, planetary transits, and chosen focus.
 */
function runInkStoryDirector(params: {
  ageYears: number;
  isFemale: boolean;
  focus: ComicFocusTheme;
  hasGuruBala: boolean;
  isSadeSati: boolean;
  lang: SevenLang;
  loc: ReturnType<typeof getComicLocale>;
  ageStageTitle: string;
  ageGoal: string;
  careerNote: string;
  familyNote: string;
  spiritualNote: string;
}): InkBeatOutputs {
  const inkSource = `
VAR age = ${Math.round(params.ageYears)}
VAR isFemale = ${params.isFemale ? "true" : "false"}
VAR focus = "${params.focus}"
VAR guruBala = ${params.hasGuruBala ? "true" : "false"}
VAR sadeSati = ${params.isSadeSati ? "true" : "false"}

-> intro_beat

=== intro_beat ===
{age < 13:
  INTRO: ${sanitizeInkText(params.ageStageTitle)} — ${sanitizeInkText(params.ageGoal)}.
- else:
  {age < 25:
    INTRO: ${sanitizeInkText(params.ageStageTitle)} — ${sanitizeInkText(params.ageGoal)}.
  - else:
    {age < 55:
      INTRO: ${sanitizeInkText(params.ageStageTitle)} — ${sanitizeInkText(params.ageGoal)}.
    - else:
      INTRO: ${sanitizeInkText(params.ageStageTitle)} — ${sanitizeInkText(params.ageGoal)}.
    }
  }
}
-> age_directive

=== age_directive ===
{isFemale:
  AGE: ${sanitizeInkText(params.ageGoal)}
- else:
  AGE: ${sanitizeInkText(params.ageGoal)}
}
-> focus_branch

=== focus_branch ===
{focus == "family":
  FOCUS: ${sanitizeInkText(params.familyNote)}
- else:
  {focus == "spiritual":
    FOCUS: ${sanitizeInkText(params.spiritualNote)}
  - else:
    FOCUS: ${sanitizeInkText(params.careerNote)}
  }
}
-> caution_beat

=== caution_beat ===
{sadeSati:
  CAUTION: SADE_SATI
- else:
  {guruBala:
    CAUTION: GURU_SHIELD
  - else:
    CAUTION: BALANCED
  }
}
-> END
`;

  try {
    const story = new Compiler(inkSource).Compile();
    const lines = story
      .ContinueMaximally()
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const findPrefixed = (prefix: string, fallback: string) => {
      const hit = lines.find((l) => l.startsWith(prefix));
      return hit ? hit.slice(prefix.length).trim() : fallback;
    };

    return {
      introTone: findPrefixed("INTRO:", `${params.ageStageTitle} — ${params.ageGoal}`),
      ageDirective: findPrefixed("AGE:", params.ageGoal),
      focusLine: findPrefixed("FOCUS:", params.careerNote),
      cautionBeat: findPrefixed("CAUTION:", "BALANCED"),
    };
  } catch {
    return {
      introTone: `${params.ageStageTitle} — ${params.ageGoal}`,
      ageDirective: params.ageGoal,
      focusLine:
        params.focus === "family"
          ? params.familyNote
          : params.focus === "spiritual"
            ? params.spiritualNote
            : params.careerNote,
      cautionBeat: params.isSadeSati ? "SADE_SATI" : params.hasGuruBala ? "GURU_SHIELD" : "BALANCED",
    };
  }
}

const ML_PLANET_MANTRA: Record<string, string> = {
  Sun: "ഓം ഘൃണി സൂര്യായ നമഃ",
  Moon: "ഓം സോം സോമായ നമഃ",
  Mars: "ഓം അം അംഗാരകായ നമഃ",
  Mercury: "ഓം ബും ബുധായ നമഃ",
  Jupiter: "ഓം ബൃഹസ്പതയേ നമഃ",
  Venus: "ഓം ശും ശുക്രായ നമഃ",
  Saturn: "ഓം ശം ശനൈശ്ചരായ നമഃ",
  Rahu: "ഓം രാം രാഹവേ നമഃ",
  Ketu: "ഓം കേം കേതവേ നമഃ",
};

function sanitizeInkText(text: string): string {
  return String(text || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[{}|]/g, " ")
    .replace(/->|<-/g, " ")
    .trim();
}

function buildDynamicStorylines(params: {
  seed: number;
  variationStep: number;
  lang: SevenLang;
  name: string;
  heroTitle: string;
  lagna: string;
  moon: string;
  nakshatra: string;
  panchanga: PanchangaAngaSummary;
  ageYears: number;
  eraChain: string;
  gochara: GocharaTransitEntry[];
  maha: string;
  bhukti: string;
  pratyantara: string;
  until: string;
  peakYear: string;
  peakScore: string;
  yogiPlanet: string;
  mantra: string;
}) {
  const grammarPack = getStoryGrammar7L(params.lang);
  const pLabels = getPanchangaLabels7L(params.lang);
  const guruEntry = params.gochara.find((_, idx) => idx === 0);
  const shaniEntry = params.gochara.find((_, idx) => idx === 1);

  const vars: Record<string, string | number> = {
    name: params.name,
    heroTitle: params.heroTitle,
    lagna: params.lagna,
    moon: params.moon,
    nakshatra: params.nakshatra,
    tithi: params.panchanga.tithi,
    vara: params.panchanga.vara,
    yoga: params.panchanga.yoga,
    karana: params.panchanga.karana,
    birthBalance: params.panchanga.birthDashaBalance || params.maha,
    age: toNativeDigits7L(Math.round(params.ageYears), params.lang),
    eraChain: params.eraChain,
    guruHouse: toNativeDigits7L(guruEntry?.houseFromMoon ?? 5, params.lang),
    shaniHouse: toNativeDigits7L(shaniEntry?.houseFromMoon ?? 11, params.lang),
    maha: params.maha,
    bhukti: params.bhukti,
    pratyantara: params.pratyantara,
    until: params.until,
    peakYear: params.peakYear,
    peakScore: params.peakScore,
    yogiPlanet: params.yogiPlanet,
    mantra: params.mantra,
  };

  tracery.setRng(splitmix32(params.seed));
  const g = tracery.createGrammar({
    lens: grammarPack.lenses,
    birth: grammarPack.birthOpeners,
    bridge: grammarPack.childhoodBridges,
    gochara: grammarPack.gocharaFrames,
    dasha: grammarPack.dashaFrames,
    future: grammarPack.futureArcs,
    caution: grammarPack.cautionWisdoms,
    blessing: grammarPack.finaleBlessings,
  });

  // Advance deterministically by variationStep so consecutive runs always shift phrasing
  for (let i = 0; i < (params.variationStep % 5); i++) {
    g.flatten("#lens#");
  }

  const pickByIdx = (arr: string[], offset: number) =>
    arr[(params.seed + params.variationStep + offset) % arr.length] ?? arr[0] ?? "";

  const editionBadge = `${params.heroTitle} • #${toNativeDigits7L(Math.max(1, (params.variationStep % 999) || 1), params.lang)}`;

  const birthOpener = formatStoryTemplate(g.flatten("#birth#"), vars);
  const childhoodBridge = formatStoryTemplate(g.flatten("#bridge#"), vars);
  const gocharaSummary = formatStoryTemplate(g.flatten("#gochara#"), vars);
  const dashaSummary = formatStoryTemplate(g.flatten("#dasha#"), vars);
  const futureSummary = formatStoryTemplate(g.flatten("#future#"), vars);
  const cautionSummary = formatStoryTemplate(g.flatten("#caution#"), vars);
  const finaleBlessing = formatStoryTemplate(g.flatten("#blessing#"), vars);

  const liveTransitLine = params.gochara
    .slice(0, 3)
    .map((tr) => `${tr.planet} (${tr.rashiLabel})`)
    .join(" • ");

  return {
    editionBadge,
    birthOpener,
    childhoodBridge,
    gocharaSummary,
    dashaSummary,
    futureSummary,
    cautionSummary,
    finaleBlessing,
    liveTransitLine,
  };
}

function buildTraceryHooks(seed: number, loc: ReturnType<typeof getComicLocale>) {
  tracery.setRng(splitmix32(seed));
  const grammar = tracery.createGrammar({
    opener: loc.traceryHooks.openers,
    transition: loc.traceryHooks.transitions,
    climax: loc.traceryHooks.climaxes,
    blessing: loc.traceryHooks.blessings,
  });
  return {
    opener: grammar.flatten("#opener#"),
    transition: grammar.flatten("#transition#"),
    climax: grammar.flatten("#climax#"),
    blessing: grammar.flatten("#blessing#"),
  };
}

function buildSeekerQuestionText(lang: SevenLang, ageBracket: ComicAgeBracket, name: string): string {
  if (ageBracket === "infant" || ageBracket === "early_child" || ageBracket === "tween") {
    const map: Record<SevenLang, string> = {
      kn: `ಗುರೂಜಿ, ${name} ಅವರ ವಿದ್ಯಾಭ್ಯಾಸ, ಪ್ರತಿಭೆ ಮತ್ತು ಮುಂದಿನ ವರ್ಷಗಳು ಹೇಗಿರಲಿವೆ?`,
      en: `Guruji, what bright gifts and growth await ${name} in the coming years?`,
      hi: `गुरुजी, ${name} की पढ़ाई, प्रतिभा और आने वाले वर्ष कैसे रहेंगे?`,
      mr: `गुरुजी, ${name} चे शिक्षण, गुण आणि पुढील वर्षे कशी असतील?`,
      te: `గురూజీ, ${name} చదువు, ప్రతిభ మరియు రాబోయే సంవత్సరాలు ఎలా ఉంటాయి?`,
      ta: `குருஜி, ${name} கல்வி, திறமை மற்றும் வரும் ஆண்டுகள் எப்படி இருக்கும்?`,
      ml: `ഗുരുജി, ${name} വിദ്യാഭ്യാസവും കഴിവും വരുന്ന വർഷങ്ങളും എങ്ങനെയായിരിക്കും?`,
    };
    return map[lang];
  }
  const map: Record<SevenLang, string> = {
    kn: `ಗುರೂಜಿ, ನನ್ನ (${name}) ಪ್ರಸ್ತುತ ಸಮಯ ಮತ್ತು ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಕಥೆ ಏನು ಹೇಳುತ್ತದೆ?`,
    en: `Guruji, what does my (${name}) birth sky reveal for right now and my Next 5 Years?`,
    hi: `गुरुजी, मेरी (${name}) कुंडली वर्तमान समय और अगले ५ वर्षों के बारे में क्या कहती है?`,
    mr: `गुरुजी, माझी (${name}) कुंडली आत्ताचा काळ आणि पुढील ५ वर्षांबद्दल काय सांगते?`,
    te: `గురూజీ, నా (${name}) జాతకం ప్రస్తుత సమయం మరియు రాబోయే 5 ఏళ్ల గురించి ఏమి చెబుతోంది?`,
    ta: `குருஜி, என் (${name}) ஜாதகம் தற்போதைய நிலை மற்றும் அடுத்த 5 ஆண்டுகளைப் பற்றி என்ன சொல்கிறது?`,
    ml: `ഗുരുജി, എന്റെ (${name}) ജാതകം ഇപ്പോഴത്തെ സമയവും അടുത്ത 5 വർഷവും എങ്ങനെ കാണിക്കുന്നു?`,
  };
  return map[lang];
}

function buildFiveYearReaction(lang: SevenLang, peakYear: string, peakScore: number): string {
  const scoreTxt = toNativeDigits7L(peakScore, lang);
  const map: Record<SevenLang, string> = {
    kn: `${peakYear} (${scoreTxt}%) ವರ್ಷವು ಬಹಳ ಆಶಾದಾಯಕವಾಗಿದೆ! ನನ್ನ ಮುಂದಿನ ಹೆಜ್ಜೆ ಏನು?`,
    en: `${peakYear} (${scoreTxt}%) looks shining! What should I focus on most?`,
    hi: `${peakYear} (${scoreTxt}%) अत्यंत शुभ दिख रहा है! मुझे किस पर ध्यान देना चाहिए?`,
    mr: `${peakYear} (${scoreTxt}%) खूप शुभ दिसत आहे! मी कशावर लक्ष केंद्रित करू?`,
    te: `${peakYear} (${scoreTxt}%) చాలా శుభంగా కనిపిస్తోంది! నేను దేనిపై దృష్టి పెట్టాలి?`,
    ta: `${peakYear} (${scoreTxt}%) மிகச் சிறப்பாகத் தெரிகிறது! நான் எதில் கவனம் செலுத்த வேண்டும்?`,
    ml: `${peakYear} (${scoreTxt}%) വളരെ ശുഭമായി കാണുന്നു! ഞാൻ എന്തിലാണ് ശ്രദ്ധിക്കേണ്ടത്?`,
  };
  return map[lang];
}

function buildGreetingOpener(
  lang: SevenLang,
  name: string,
  lagnaName: string,
  moonName: string,
  nakshatraName: string
): string {
  const map: Record<SevenLang, string> = {
    kn: `ನಮಸ್ಕಾರ ${name}! ನಿಮ್ಮದು ${lagnaName} ಲಗ್ನ, ${moonName} ರಾಶಿ ಮತ್ತು ${nakshatraName} ನಕ್ಷತ್ರ.`,
    en: `Namaskara ${name}! Your chart opens with ${lagnaName} Lagna, ${moonName} Moon, and ${nakshatraName} Nakshatra.`,
    hi: `नमस्कार ${name}! आपकी कुंडली ${lagnaName} लग्न, ${moonName} राशि और ${nakshatraName} नक्षत्र से खुलती है।`,
    mr: `नमस्कार ${name}! तुमची पत्रिका ${lagnaName} लग्न, ${moonName} रास आणि ${nakshatraName} नक्षत्रातून उलगडते.`,
    te: `నమస్కారం ${name}! మీ జాతకం ${lagnaName} లగ్నం, ${moonName} రాశి మరియు ${nakshatraName} నక్షత్రంతో ప్రారంభమవుతుంది.`,
    ta: `நமஸ்காரம் ${name}! உங்கள் ஜாதகம் ${lagnaName} லக்னம், ${moonName} ராசி மற்றும் ${nakshatraName} நட்சத்திரத்துடன் தொடங்குகிறது.`,
    ml: `നമസ്കാരം ${name}! നിങ്ങളുടെ ജാതകം ${lagnaName} ലഗ്നം, ${moonName} രാശി, ${nakshatraName} നക്ഷത്രം എന്നിവയോടെ തുറക്കുന്നു.`,
  };
  return map[lang];
}

function buildDashaNarration(
  lang: SevenLang,
  maha: string,
  bhukti: string,
  untilDate: string
): string {
  const map: Record<SevenLang, string> = {
    kn: `ಈಗ ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ ${maha} ಮಹಾದಶೆ ಹಾಗೂ ${bhukti} ಭುಕ್ತಿ (${untilDate} ರವರೆಗೆ) ಪ್ರಮುಖ ಪಾತ್ರ ವಹಿಸುತ್ತಿವೆ.`,
    en: `Right now, ${maha} Mahadasha and ${bhukti} Bhukti (active until ${untilDate}) are directing your daily scenes.`,
    hi: `इस समय आपके जीवन में ${maha} महादशा और ${bhukti} भुक्ति (${untilDate} तक) मुख्य सूत्रधार हैं।`,
    mr: `सध्या तुमच्या आयुष्यात ${maha} महादशा आणि ${bhukti} भुक्ती (${untilDate} पर्यंत) मुख्य भूमिका बजावत आहेत.`,
    te: `ప్రస్తుతం మీ జీవితంలో ${maha} మహాదశ మరియు ${bhukti} భుక్తి (${untilDate} వరకు) ప్రధాన పాత్ర పోషిస్తున్నాయి.`,
    ta: `தற்போது உங்கள் வாழ்வில் ${maha} மகாதசை மற்றும் ${bhukti} புக்தி (${untilDate} வரை) முக்கியப் பங்கு வகிக்கின்றன.`,
    ml: `ഇപ്പോൾ നിങ്ങളുടെ ജീവിതത്തിൽ ${maha} മഹാദശയും ${bhukti} ഭുക്തിയും (${untilDate} വരെ) പ്രധാന പങ്ക് വഹിക്കുന്നു.`,
  };
  return map[lang];
}

function buildFinaleBlessingLine(lang: SevenLang, name: string, mantra: string, blessing: string): string {
  const map: Record<SevenLang, string> = {
    kn: `ಗುರೂಜಿ, "${mantra}" ಸ್ಮರಣೆ ಹಾಗೂ ನಿಮ್ಮ ಮಾರ್ಗದರ್ಶನದೊಂದಿಗೆ ನಾನು (${name}) ಧೈರ್ಯ ಮತ್ತು ಶ್ರದ್ಧೆಯಿಂದ ಮುಂದುವರಿಯುತ್ತೇನೆ. ಧನ್ಯವಾದಗಳು!`,
    en: `Guruji, I (${name}) will carry "${mantra}" with gratitude and step forward calmly. ${blessing}`,
    hi: `गुरुजी, मैं (${name}) प्रतिदिन "${mantra}" के स्मरण और आपके मार्गदर्शन से आगे बढ़ूँगा। धन्यवाद!`,
    mr: `गुरुजी, मी (${name}) दररोज "${mantra}" चे स्मरण करून शांतपणे पुढे वाटचाल करेन. धन्यवाद!`,
    te: `గురూజీ, నేను (${name}) ప్రతిరోజూ "${mantra}" స్మరణతో మరియు మీ సూచనలతో ధైర్యంగా ముందుకు సాగుతాను. ధన్యవాదాలు!`,
    ta: `குருஜி, நான் (${name}) தினமும் "${mantra}" மந்திரத்தையும் உங்கள் அறிவுரையையும் மனதில் கொண்டு முன்னேறுவேன். நன்றி!`,
    ml: `ഗുരുജി, ഞാൻ (${name}) നിത്യവും "${mantra}" സ്മരണയോടെ ശാന്തമായി മുന്നോട്ട് പോകും. നന്ദി!`,
  };
  return map[lang];
}

function buildDevoteeBirthReflection(
  lang: SevenLang,
  ageBracket: ComicAgeBracket,
  lagnaName: string,
  moonName: string
): string {
  if (ageBracket === "infant" || ageBracket === "early_child" || ageBracket === "tween") {
    const map: Record<SevenLang, string> = {
      kn: `ಮಗುವಿನ ${lagnaName} ಲಗ್ನ ಮತ್ತು ${moonName} ರಾಶಿಯ ವಿಶೇಷ ಗುಣಗಳನ್ನು ತಿಳಿದು ನಮಗೆ ಬಹಳ ಸಂತೋಷವಾಯಿತು.`,
      en: `Knowing this ${lagnaName} Lagna and ${moonName} Moon nature brings great clarity for nurturing our child.`,
      hi: `बच्चे की ${lagnaName} लग्न और ${moonName} राशि के गुण जानकर मन को बड़ा संतोष मिला।`,
      mr: `मुलाच्या ${lagnaName} लग्न व ${moonName} राशीचे गुण जाणून खूप आनंद वाटला.`,
      te: `పిల్లల ${lagnaName} లగ్నం మరియు ${moonName} రాశి విశేషాలు తెలిసి చాలా ఆనందంగా ఉంది.`,
      ta: `குழந்தையின் ${lagnaName} லக்னம் மற்றும் ${moonName} ராசி இயல்புகளை அறிந்து மனம் மகிழ்கிறது.`,
      ml: `കുട്ടിയുടെ ${lagnaName} ലഗ്നവും ${moonName} രാശിയും മനസ്സിലാക്കിയതിൽ വളരെ സന്തോഷം.`,
    };
    return map[lang];
  }
  const map: Record<SevenLang, string> = {
    kn: `ನನ್ನ ಜನ್ಮ ಲಗ್ನ (${lagnaName}) ಮತ್ತು ${moonName} ರಾಶಿಯ ಮೂಲ ಸ್ವಭಾವವನ್ನು ಅರಿತಾಗ ನನ್ನ ಶಕ್ತಿಗಳ ಬಗ್ಗೆ ಹೊಸ ಸ್ಪಷ್ಟತೆ ಸಿಕ್ಕಿತು.`,
    en: `Understanding my ${lagnaName} Lagna and ${moonName} Moon roots gives me real clarity about my natural strengths.`,
    hi: `अपनी ${lagnaName} लग्न और ${moonName} राशि की मूल प्रकृति जानकर मुझे अपनी क्षमताओं की स्पष्ट पहचान मिली है।`,
    mr: `माझ्या ${lagnaName} लग्न व ${moonName} राशीचा स्वभाव समजल्याने मला स्वतःची नवी ओळख मिळाली आहे.`,
    te: `నా జన్మ లగ్నం (${lagnaName}) మరియు ${moonName} రాశి లక్షణాలు తెలుసుకోవడం నాలో కొత్త స్పష్టతను నింపింది.`,
    ta: `என் ${lagnaName} லக்னம் மற்றும் ${moonName} ராசியின் இயல்பை அறிந்தது எனக்குள் புதிய தெளிவைத் தந்துள்ளது.`,
    ml: `എന്റെ ${lagnaName} ലഗ്നവും ${moonName} രാശിയും മനസ്സിലാക്കിയത് പുതിയ ആത്മവിശ്വാസം നൽകുന്നു.`,
  };
  return map[lang];
}

function buildDevoteeTransitThought(lang: SevenLang, mahaLabel: string): string {
  const map: Record<SevenLang, string> = {
    kn: `ಇಂದಿನ ಗ್ರಹ ಸಂಚಾರ ಮತ್ತು ${mahaLabel} ದಶೆಗೆ ತಕ್ಕಂತೆ ನನ್ನ ದಿನಚರಿ ಹಾಗೂ ನಿರ್ಧಾರಗಳನ್ನು ಶಿಸ್ತಿನಿಂದ ರೂಪಿಸಿಕೊಳ್ಳುತ್ತೇನೆ.`,
    en: `Aligning my daily discipline with today's Gochara transits and this ${mahaLabel} phase feels grounded and reassuring.`,
    hi: `आज के गोचर और ${mahaLabel} दशा के अनुरूप अपनी दिनचर्या व निर्णयों को संतुलित रखना ही श्रेष्ठ मार्ग है।`,
    mr: `आजचे गोचर आणि ${mahaLabel} दशा लक्षात घेऊन माझे दैनंदिन नियोजन अधिक शिस्तबद्ध ठेवणे योग्य ठरेल.`,
    te: `నేటి గ్రహ గోచారం మరియు ${mahaLabel} దశకు తగినట్లుగా నా ప్రణాళికలను క్రమశిక్షణతో ముందుకు తీసుకెళ్తాను.`,
    ta: `இன்றைய கோச்சாரத்திற்கும் ${mahaLabel} தசைக்கும் ஏற்ப என் அன்றாடத் திட்டங்களை அமைத்துக் கொள்வேன்.`,
    ml: `ഇന്നത്തെ ഗോചരത്തിനും ${mahaLabel} ദശയ്ക്കും അനുസരിച്ച് എന്റെ തീരുമാനങ്ങൾ ചിട്ടപ്പെടുത്താം.`,
  };
  return map[lang];
}

function buildDevoteeDashaQuestion(lang: SevenLang, mahaLabel: string, bhuktiLabel: string): string {
  const map: Record<SevenLang, string> = {
    kn: `ಗುರೂಜಿ, ಈ ${mahaLabel} ಮಹಾದಶೆ ಹಾಗೂ ${bhuktiLabel} ಭುಕ್ತಿಯಲ್ಲಿ ನಾನು ಯಾವ ವಿಚಾರಕ್ಕೆ ಹೆಚ್ಚು ಆದ್ಯತೆ ನೀಡಬೇಕು?`,
    en: `Guruji, during this ${mahaLabel} Mahadasha and ${bhuktiLabel} Bhukti, where should I invest my primary focus?`,
    hi: `गुरुजी, इस ${mahaLabel} महादशा और ${bhuktiLabel} भुक्ति में मुझे किस कार्य पर सर्वाधिक ध्यान देना चाहिए?`,
    mr: `गुरुजी, या ${mahaLabel} महादशा आणि ${bhuktiLabel} भुक्तीमध्ये मी कशावर विशेष लक्ष केंद्रित करावे?`,
    te: `గురూజీ, ఈ ${mahaLabel} మహాదశ మరియు ${bhuktiLabel} భుక్తి కాలంలో నేను దేనికి ప్రాధాన్యత ఇవ్వాలి?`,
    ta: `குருஜி, இந்த ${mahaLabel} மகாதசை மற்றும் ${bhuktiLabel} புக்தியில் நான் எதில் அதிக கவனம் செலுத்த வேண்டும்?`,
    ml: `ഗുരുജി, ഈ ${mahaLabel} മഹാദശയിലും ${bhuktiLabel} ഭുക്തിയിലും ഞാൻ എന്തിലാണ് കൂടുതൽ ശ്രദ്ധിക്കേണ്ടത്?`,
  };
  return map[lang];
}

function buildDevoteeDoshaInquiry(lang: SevenLang, doshaLabel?: string): string {
  if (doshaLabel) {
    const map: Record<SevenLang, string> = {
      kn: `ಗುರೂಜಿ, ನನ್ನ ಜಾತಕದಲ್ಲಿ ಕಂಡುಬರುವ "${doshaLabel}" ಕುರಿತು ನಾನು ಎಚ್ಚರ ವಹಿಸಬೇಕಾದ ಅಂಶಗಳು ಮತ್ತು ಪರಿಹಾರವೇನು?`,
      en: `Guruji, regarding "${doshaLabel}" seen in my chart, what practical precautions and remedies should I follow?`,
      hi: `गुरुजी, मेरी कुंडली में दिख रहे "${doshaLabel}" के विषय में मुझे क्या सावधानी और उपाय करने चाहिए?`,
      mr: `गुरुजी, माझ्या पत्रिकेतील "${doshaLabel}" बद्दल मी कोणती काळजी व उपाय पाळावेत?`,
      te: `గురూజీ, నా జాతకంలో కనిపిస్తున్న "${doshaLabel}" గురించి నేను తీసుకోవాల్సిన జాగ్రత్తలు మరియు పరిహారం ఏమిటి?`,
      ta: `குருஜி, என் ஜாதகத்தில் உள்ள "${doshaLabel}" குறித்து நான் கடைப்பிடிக்க வேண்டிய எளிய பரிகாரங்கள் யாவை?`,
      ml: `ഗുരുജി, എന്റെ ജാതകത്തിലെ "${doshaLabel}" സംബന്ധിച്ച് ഞാൻ ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങളും പരിഹാരവും എന്തെല്ലാമാണ്?`,
    };
    return map[lang];
  }
  const map: Record<SevenLang, string> = {
    kn: `ಮುಂದಿನ ವರ್ಷಗಳಲ್ಲಿ ಗ್ರಹಗಳಿಂದ ಯಾವುದಾದರೂ ಸವಾಲು ಅಥವಾ ಪರೀಕ್ಷೆ ಎದುರಾಗಬಹುದೇ ಗುರೂಜಿ?`,
    en: `Are there any challenging transits or subtle cautions I should prepare for over the coming years, Guruji?`,
    hi: `क्या आने वाले वर्षों में किसी ग्रह गोचर को लेकर मुझे विशेष सतर्कता रखनी चाहिए, गुरुजी?`,
    mr: `पुढील काही वर्षांत कोणत्या ग्रहांच्या स्थितीबद्दल मला विशेष दक्षता घ्यावी लागेल का, गुरुजी?`,
    te: `రాబోయే సంవత్సరాలలో ఏవైనా కఠిన గ్రహ స్థితుల గురించి నేను జాగ్రత్తగా ఉండాలా గురూజీ?`,
    ta: `வரும் ஆண்டுகளில் ஏதேனும் கிரக சவால்களுக்கு நான் கவனமாக இருக்க வேண்டுமா, குருஜி?`,
    ml: `വരുന്ന വർഷങ്ങളിൽ ഏതെങ്കിലും ഗ്രഹനിലകളിൽ ഞാൻ പ്രത്യേകം ജാഗ്രത പാലിക്കേണ്ടതുണ്ടോ ഗുരുജി?`,
  };
  return map[lang];
}

function buildDevoteeCalmResolve(lang: SevenLang): string {
  const map: Record<SevenLang, string> = {
    kn: `ನಿಜ ಗುರೂಜಿ! ಆತುರಪಡದೆ ತಾಳ್ಮೆ ಮತ್ತು ಸದಾಚಾರದಿಂದ ನಡೆದರೆ ಯಾವುದೇ ಅಡೆತಡೆಯನ್ನೂ ದಾಟಬಹುದು ಎಂಬ ಧೈರ್ಯ ಬಂದಿದೆ.`,
    en: `That brings deep peace of mind, Guruji. With patience and steady timing, I am ready for every turn ahead.`,
    hi: `आपकी बात से बड़ा संबल मिला, गुरुजी। संयम और सही समय की समझ से मैं हर परिस्थिति को संभाल लूँगा।`,
    mr: `तुमच्या मार्गदर्शनाने मन शांत झाले, गुरुजी. संयम आणि योग्य विचाराने मी प्रत्येक टप्पा पार करेन.`,
    te: `మీ మాటలతో ఎంతో ధైర్యం వచ్చింది గురూజీ! సహనం మరియు స్పష్టతతో ముందుకు సాగుతాను.`,
    ta: `உங்கள் வழிகாட்டுதல் மிகுந்த மன உறுதியைத் தருகிறது, குருஜி! பொறுமையுடன் செயல்படுவேன்.`,
    ml: `അങ്ങയുടെ ഉപദേശം വലിയ ആത്മവിശ്വാസം നൽകുന്നു ഗുരുജി! ക്ഷമയോടും ശ്രദ്ധയോടും ഞാൻ മുന്നേറും.`,
  };
  return map[lang];
}

function normalizeIsoBirthDate(raw?: string): string {
  const trimmed = String(raw || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed);
  if (dmy) {
    return `${dmy[3]}-${dmy[2]!.padStart(2, "0")}-${dmy[1]!.padStart(2, "0")}`;
  }
  const ymd = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(trimmed);
  if (ymd) {
    return `${ymd[1]}-${ymd[2]!.padStart(2, "0")}-${ymd[3]!.padStart(2, "0")}`;
  }
  return trimmed || "1993-03-16";
}

/**
 * Generates a complete, deeply personal 6-Act (6 Story Pages + Dedicated Superhero Cover = 7 PDF Sheets, 24 Panels)
 * Comic Book Storyboard from live Janma Kundali, 6-Anga Panchanga, Life-Cycle Dasha History,
 * Live Gochara Transits, and 5-Year Destiny calculations.
 */
export function buildAstrologyComicBook(params: BuildAstrologyComicInput): ComicBookSpec {
  const safeLang = normalizeSevenLang(params.language);
  const loc = getComicLocale(safeLang);
  const brandPack = getBrandPack7L(safeLang);
  const heroPack = getHeroCoverPack7L(safeLang);
  const pLabels = getPanchangaLabels7L(safeLang);
  const focus: ComicFocusTheme = params.focusTheme ?? "career";
  const now = params.referenceDate ?? new Date();
  const birthDate = normalizeIsoBirthDate(params.input.birthDate || "1993-03-16");
  const birthTime = params.input.birthTime || "06:00";
  const lat = params.input.latitude ?? 14.5479;
  const lng = params.input.longitude ?? 74.3188;
  const ayanamsaModel: AyanamsaModel = params.ayanamsaModel ?? "lahiri";
  const rawDevoteeName = (params.input.name || "").trim();
  const seedIdentityName = rawDevoteeName || "Devotee";
  const devoteeName = resolveLocalizedComicDevoteeName(rawDevoteeName, safeLang);
  const explainPack = getDiagramExplainPack7L(safeLang);

  const ageYears = ageDecimalYearsAt(birthDate, birthTime, lat, lng, now);
  const profileKey = `${seedIdentityName.toLowerCase()}|${birthDate}|${birthTime}|${safeLang}`;
  const baseSeed = seedFromProfile(`${seedIdentityName}|${focus}`, birthDate, birthTime);
  const { seed, variationStep } = resolveNonRepeatingSeed(
    profileKey,
    baseSeed,
    params.randomizeFresh,
    params.freshSeed
  );

  // Malayalam falls back to English only for raw FiveYearPredictionEngine computation,
  // while EVERY comic label/diagram/narration is emitted in pure Malayalam via 7L maps.
  const engineSixLang: SixLang = (safeLang === "ml" ? "en" : safeLang) as SixLang;

  const fiveYear = compute5YearMasterPrediction(
    params.kundli,
    birthDate,
    birthTime,
    engineSixLang,
    devoteeName,
    now.getFullYear(),
    {
      gender: params.input.gender,
      maritalStatus: params.input.maritalStatus,
      childrenStatus: params.input.childrenStatus,
      latitude: params.input.latitude,
      longitude: params.input.longitude,
      pincode: params.input.pincode,
      ayanamsa: params.ayanamsaModel ?? "lahiri",
    }
  );

  const insights = computeKundliInsights(params.kundli);
  const bhuktiInfo = findBhuktiAtAge(params.kundli, ageYears);
  const normGender = normalizeComicGender(params.input.gender);
  const excludePortraitDirs = getRecentPortraitExclusionsForProfile(ageYears, normGender);
  const avatarProfile = resolvePersonalizedAvatar({
    name: seedIdentityName,
    birthDate,
    birthTime,
    ageYears,
    gender: params.input.gender,
    rashiIndex: params.kundli.moonSign.index,
    nakshatraIndex: params.kundli.moonSign.index * 2 + (params.kundli.moonPada ?? 1),
    excludePortraitDirs,
    variationSeed: params.randomizeFresh || typeof params.freshSeed === "number" ? seed : undefined,
    randomize: Boolean(params.randomizeFresh),
  });
  recordChosenPortraitInLedger({
    seekerKey: `${seedIdentityName.toLowerCase()}|${birthDate}|${normGender}`,
    ageYears,
    gender: avatarProfile.gender,
    portraitDir: avatarProfile.portraitDir || avatarProfile.avatara30Id || "ava_19_gents_surya",
    avatara120Id: avatarProfile.avatara120Id,
  });

  const isFemale = avatarProfile.gender === "Female";
  const stageTitle = loc.ageStageTitles[avatarProfile.ageBracket];
  const ageGoal = isFemale
    ? loc.ageFocusGoals[avatarProfile.ageBracket].female
    : loc.ageFocusGoals[avatarProfile.ageBracket].male;

  const lagnaName = RASHI_7L[params.kundli.lagnaRashi.index]?.[safeLang] || params.kundli.lagnaRashi.english;
  const moonName = RASHI_7L[params.kundli.moonSign.index]?.[safeLang] || params.kundli.moonSign.english;
  const moonPos = params.kundli.planets.find((p) => p.name === "Moon");
  const nakIdx = moonPos?.nakshatra.index ?? 0;
  const nakshatraName = NAKSHATRA_7L[nakIdx]?.[safeLang] || moonPos?.nakshatra.english || "";

  const mahaKey = String(bhuktiInfo?.maha?.planet || "Jupiter");
  const bhuktiKey = String(bhuktiInfo?.bhukti || "Saturn");
  const pratyantaraKey = String(bhuktiInfo?.pratyantardasha || bhuktiKey);
  const mahaLabel = GRAHA_7L[mahaKey]?.[safeLang] || mahaKey;
  const bhuktiLabel = GRAHA_7L[bhuktiKey]?.[safeLang] || bhuktiKey;
  const pratyantaraLabel = GRAHA_7L[pratyantaraKey]?.[safeLang] || pratyantaraKey;

  const panchangaAngas = buildPanchangaSummary(
    birthDate,
    birthTime,
    lat,
    lng,
    ayanamsaModel,
    params.input.pincode,
    params.kundli,
    safeLang
  );
  const milestones = buildLifeMilestonesFromDasha(params.kundli, ageYears, safeLang, pLabels);
  const liveGochara = computeLiveGochara(params.kundli, now, lat, lng, ayanamsaModel, safeLang);
  const eraChain = milestones
    .map((m) => `${m.dashaLord} (${m.ageRange})`)
    .join(" • ");

  const currentYearNum = now.getFullYear();
  const bhuktiEndYr = bhuktiInfo
    ? Math.round(currentYearNum + Math.max(0, bhuktiInfo.bhuktiEndAge - ageYears))
    : currentYearNum + 1;
  const untilDateText = toNativeDigits7L(bhuktiEndYr, safeLang);

  const topYoga = insights.yogas[0];
  const topYogaLabel = topYoga ? YOGA_LABELS_7L[topYoga]?.[safeLang] : "";

  const yogiPlanetKey = String(fiveYear.secretAccuracyProfile?.yogiPlanet || "Jupiter");
  const yogiPlanetLabel = GRAHA_7L[yogiPlanetKey]?.[safeLang] || yogiPlanetKey;
  const mlYogi = safeLang === "ml" ? YOGI_ATTRIBUTES_ML[yogiPlanetKey] : undefined;

  const careerFocus =
    safeLang === "ml"
      ? ageGoal
      : fiveYear.currentLifeStatus?.careerImmediateFocus || ageGoal;
  const familyFocus =
    safeLang === "ml"
      ? ageGoal
      : fiveYear.currentLifeStatus?.familyImmediateFocus || ageGoal;
  const spiritualFocus =
    safeLang === "ml"
      ? mlYogi?.deity || "ഗോകർണ്ണ മഹാബലേശ്വര പ്രാർത്ഥന"
      : fiveYear.currentLifeStatus?.prescribedSevaText || fiveYear.remedies.ishtaDevata;

  const inkBeats = runInkStoryDirector({
    ageYears,
    isFemale,
    focus,
    hasGuruBala: Boolean(fiveYear.currentLifeStatus?.hasGuruBala),
    isSadeSati: Boolean(fiveYear.currentLifeStatus?.isSadeSati),
    lang: safeLang,
    loc,
    ageStageTitle: stageTitle,
    ageGoal,
    careerNote: careerFocus,
    familyNote: familyFocus,
    spiritualNote: spiritualFocus,
  });

  const hooks = buildTraceryHooks(seed, loc);

  const seekerSlotBase: Omit<ComicCharacterSlot, "emotion" | "pose"> = {
    cast: avatarProfile.cast,
    superhero: {
      archetype: avatarProfile.archetype,
      avatara30Id: avatarProfile.avatara30Id,
      avatara120Id: avatarProfile.avatara120Id,
      portraitDir: avatarProfile.portraitDir,
      hasPrebakedBackdropOverride: avatarProfile.hasPrebakedBackdropOverride,
      visualHueDeg: avatarProfile.visualHueDeg,
      variantIdx: avatarProfile.variantIdx,
      capeColor: avatarProfile.capeColor,
      emblemSymbol: avatarProfile.emblemSymbol,
    },
    headStyle: avatarProfile.headStyle,
    attireStyle: avatarProfile.attireStyle,
    shirtColor: avatarProfile.shirtColor,
    accentColor: avatarProfile.accentColor,
    skinColor: avatarProfile.skinColor,
  };

  const panditSlot = (
    emotion: ComicCharacterSlot["emotion"],
    pose: ComicCharacterSlot["pose"],
    mirror = false
  ): ComicCharacterSlot => ({
    cast: "pandit",
    superhero: {
      archetype: "senior_man_hero",
      isMentor: true,
    },
    emotion,
    pose,
    mirror,
  });

  const seekerSlot = (
    emotion: ComicCharacterSlot["emotion"],
    pose: ComicCharacterSlot["pose"],
    mirror = false
  ): ComicCharacterSlot => ({
    ...seekerSlotBase,
    emotion,
    pose,
    mirror,
  });

  const years = fiveYear.years.slice(0, 5);
  const peakYearObj = years.reduce(
    (best, cur) => (cur.vitalityScore > best.vitalityScore ? cur : best),
    years[0]!
  );
  const peakYearDisplay = toNativeDigits7L(
    peakYearObj?.gregorianRange?.split("-")[0]?.trim() || String(currentYearNum + 1),
    safeLang
  );

  const activeDoshas = (fiveYear.doshaAnalysis?.detectedDoshas ?? []).filter((d) => d.isDetected);
  const mantraLine =
    safeLang === "ml"
      ? ML_PLANET_MANTRA[yogiPlanetKey] || "ഓം നമഃ ശിവായ"
      : fiveYear.currentLifeStatus?.dailyMantraText ||
        fiveYear.prescribedStotra?.stotraName ||
        "Om Namah Shivaya";

  const luckyColorDisplay =
    safeLang === "ml"
      ? mlYogi?.color || "സ്വർണ്ണനിറം / മഞ്ഞ"
      : fiveYear.remedies.luckyColors;
  const luckyDirDisplay =
    safeLang === "ml"
      ? mlYogi?.direction || "വടക്കുകിഴക്ക് (ഈശാന്യം)"
      : fiveYear.remedies.luckyDirections;
  const luckyDayDisplay =
    safeLang === "ml"
      ? mlYogi?.wealthDay || yogiPlanetLabel
      : fiveYear.prescribedStotra?.bestTimeOfDay || yogiPlanetLabel;
  const ishtaDisplay =
    safeLang === "ml"
      ? mlYogi?.deity || "ശ്രീ മഹാബലേശ്വരൻ"
      : fiveYear.remedies.ishtaDevata || yogiPlanetLabel;

  const localizedActiveDoshas = activeDoshas.map((d) => ({
    label: safeLang === "ml" ? DOSHA_NAMES_ML[d.id] || d.name : d.name,
    severity: safeLang === "ml" ? (d.severity === "high" || d.severity === "critical" ? "പ്രധാനം" : "മിതമായത്") : d.severityBadge,
    action: safeLang === "ml" ? (mlYogi?.deity ? `${mlYogi.deity} പ്രാർത്ഥന` : "ഗോകർണ്ണ ശാന്തി") : d.pariharaGokarna,
  }));

  // --- Diagrams matching each of the 6 pages ---
  const diagram1: ComicPageDiagramSpec = {
    kind: "rashi-chart",
    title: loc.diagramTitles.rashiChart,
    subtitle: `${lagnaName} • ${moonName} • ${nakshatraName}`,
    lagnaRashiIndex: params.kundli.lagnaRashi.index,
    moonRashiIndex: params.kundli.moonSign.index,
    planets: params.kundli.planets.map((p) => ({
      shortLabel: String(p.name),
      rashiIndex: p.rashi.index,
      isRetrograde: p.isRetrograde,
    })),
    plainGuide: explainPack.rashiGuide,
  };

  const diagram2LifeTimeline: ComicPageDiagramSpec = {
    kind: "life-timeline",
    title: pLabels.lifeDiagramTitle,
    subtitle: pLabels.lifeDiagramSub,
    birthAgeLabel: `${pLabels.birthLabel} (${toNativeDigits7L(0, safeLang)})`,
    todayAgeLabel: `${pLabels.todayLabel} (${toNativeDigits7L(Math.round(ageYears), safeLang)})`,
    horizonLabel: `${pLabels.horizonLabel} (${toNativeDigits7L(fiveYear.endYear, safeLang)})`,
    horizonMeaning: explainPack.horizonMeaning,
    timelineGuide: explainPack.timelineGuide,
    transitHeaderNote: explainPack.transitHeaderNote,
    milestones,
    gochara: liveGochara,
  };

  const diagram3Dasha: ComicPageDiagramSpec = {
    kind: "dasha-compass",
    title: loc.diagramTitles.dashaCompass,
    subtitle: `${stageTitle} (${toNativeDigits7L(Math.round(ageYears), safeLang)})`,
    seasonAnalogyNote: explainPack.seasonAnalogyNote,
    mahadashaLabel: mahaLabel,
    mahaMeaning: getDashaHumanTheme7L(mahaKey, true, safeLang),
    bhuktiLabel: bhuktiLabel,
    bhuktiMeaning: getDashaHumanTheme7L(bhuktiKey, true, safeLang),
    pratyantardashaLabel: pratyantaraLabel,
    pratyantaraMeaning: getDashaHumanTheme7L(pratyantaraKey, true, safeLang),
    untilDate: untilDateText,
    elements: computeElementPercentages(params.kundli),
    elementMeanings: explainPack.elementMeanings,
  };

  const diagram4FiveYear: ComicPageDiagramSpec = {
    kind: "five-year-wave",
    title: loc.diagramTitles.fiveYearWave,
    subtitle: `${toNativeDigits7L(fiveYear.startYear, safeLang)} – ${toNativeDigits7L(fiveYear.endYear, safeLang)}`,
    legendNote: explainPack.waveLegend,
    points: years.map((yr, i) => ({
      year: fiveYear.startYear + i,
      score: yr.vitalityScore,
      headline: safeLang === "ml" ? `${mahaLabel} - ${bhuktiLabel}` : yr.headline,
    })),
  };

  const diagram5Dosha: ComicPageDiagramSpec = {
    kind: "dosha-shield",
    title: loc.diagramTitles.doshaShield,
    subtitle: inkBeats.cautionBeat === "SADE_SATI" ? GRAHA_7L.Saturn[safeLang] : GRAHA_7L.Jupiter[safeLang],
    reassuranceNote: explainPack.doshaReassurance,
    strengthLabel:
      localizedActiveDoshas.length === 0
        ? loc.diagramLabels.cleanShield
        : `${toNativeDigits7L(localizedActiveDoshas.length, safeLang)} • ${stageTitle}`,
    activeDoshas: localizedActiveDoshas,
  };

  const diagram6PowerSeal: ComicPageDiagramSpec = {
    kind: "power-seal",
    title: loc.diagramTitles.powerSeal,
    subtitle: ishtaDisplay,
    yogiPlanet: yogiPlanetLabel,
    powerColor: luckyColorDisplay,
    powerColorHex: YOGI_HEX_MAP[yogiPlanetKey] ?? "#f59e0b",
    direction: luckyDirDisplay,
    auspiciousDay: luckyDayDisplay,
    mantraLine,
  };

  // --- Stage 1: Synthesize 18-Chapter In-Depth Life Chronicle ---
  const chronicle = buildDeepDestinyChronicle({
    kundli: params.kundli,
    input: {
      ...params.input,
      name: devoteeName,
      birthDate,
      birthTime,
    },
    language: safeLang,
    focusTheme: focus,
    ayanamsaModel,
    referenceDate: now,
    variationStep,
  });

  // --- Stage 1.5: Pre-Comic Storytelling Prologue (Rotating Author, Superhero Name + Origin, Positive-First/Negative-Second, Exact Yogas & Doshas) ---
  const prologue = buildDynamicPrologueAndAudit({
    kundli: params.kundli,
    m25Core: chronicle.m25Core,
    fiveYear: chronicle.fiveYear,
    gochara: liveGochara,
    lang: safeLang,
    devoteeName,
    gender: avatarProfile.gender,
    archetype: avatarProfile.archetype,
    ageYears,
    focusTheme: focus,
    variationStep,
    seed,
    lagnaName,
    moonName,
    nakshatraName,
    yogiPlanetLabel,
  });

  const heroTitle = prologue.superheroName;

  // Stage 1 -> Stage 2: Extract 100% Math Dossier & build Procedural Superhero Storyboard
  const mathDossier = buildMathKundliDossier({
    chronicle,
    gochara: liveGochara,
    panchangaAngas,
  });
  const proceduralStoryboard = applyProceduralSuperheroStoryboard({
    chronicle,
    dossier: mathDossier,
    lang: safeLang,
    seed,
    variationStep,
    randomizeFresh: Boolean(params.randomizeFresh),
    heroTitle,
  });
  chronicle.chapters = proceduralStoryboard.chapters;

  // Stage 2B: Run 100% Open-Source Storyboard Plugin (inkjs 18-ch state machine + tracery + comicgen emotions/props)
  const openSourcePlan = buildOpenSourceStoryboardPlan({
    ageYears,
    isMinor: chronicle.isMinor,
    isMarried: chronicle.isMarried,
    hasActiveDosha: chronicle.m25Core.activeDoshaProfiles.length > 0,
    hasYogas: chronicle.m25Core.detectedYogasSummary.length > 0,
    hasGuruBala: Boolean(fiveYear.currentLifeStatus?.hasGuruBala),
    isSadeSati: Boolean(fiveYear.currentLifeStatus?.isSadeSati),
    focusTheme: focus,
    variationStep,
    seed,
    lang: safeLang,
    heroName: devoteeName,
    heroPlanet: mathDossier.heroPlanet,
    yogiPlanet: mathDossier.yogiPlanet,
    moon: mathDossier.moon,
    dominantElement: mathDossier.dominantElement,
  });

  const dynLines = buildDynamicStorylines({
    seed,
    variationStep,
    lang: safeLang,
    name: devoteeName,
    heroTitle,
    lagna: lagnaName,
    moon: moonName,
    nakshatra: nakshatraName,
    panchanga: panchangaAngas,
    ageYears,
    eraChain: eraChain || mahaLabel,
    gochara: liveGochara,
    maha: mahaLabel,
    bhukti: bhuktiLabel,
    pratyantara: pratyantaraLabel,
    until: untilDateText,
    peakYear: peakYearDisplay,
    peakScore: toNativeDigits7L(peakYearObj?.vitalityScore ?? 82, safeLang),
    yogiPlanet: yogiPlanetLabel,
    mantra: mantraLine,
  });

  const diagramByKind: Record<
    "rashi-chart" | "life-timeline" | "dasha-compass" | "five-year-wave" | "dosha-shield" | "power-seal",
    ComicPageDiagramSpec
  > = {
    "rashi-chart": diagram1,
    "life-timeline": diagram2LifeTimeline,
    "dasha-compass": diagram3Dasha,
    "five-year-wave": diagram4FiveYear,
    "dosha-shield": diagram5Dosha,
    "power-seal": diagram6PowerSeal,
  };

  const partALabel = pick7(
    {
      kn: "ಭಾಗ ಅ — ಕುಂಡಲಿ ಮತ್ತು ಪ್ರಶ್ನೆ",
      mr: "भाग अ — कुंडली विश्लेषण",
      hi: "भाग अ — कुंडली विश्लेषण",
      te: "భాగం అ — జాతక విశ్లేషణ",
      ta: "பகுதி அ — ஜாதக ஆய்வு",
      ml: "ഭാഗം എ — ജാതക വിശകലനം",
      en: "Part A — Chart & Inquiry",
    },
    safeLang
  );
  const partBLabel = pick7(
    {
      kn: "ಭಾಗ ಬ — ಜೀವಂತ ಉದಾಹರಣೆ & ಮಾರ್ಗದರ್ಶನ",
      mr: "भाग ब — उदाहरण व मार्गदर्शन",
      hi: "भाग ब — उदाहरण व दिशा",
      te: "భాగం ఆ — ఉదాహరణ & మార్గదర్శనం",
      ta: "பகுதி ஆ — உதாரணம் & வழிகாட்டல்",
      ml: "ഭാഗം ബി — ഉദാഹരണവും നിർദ്ദേശവും",
      en: "Part B — Real Example & Guidance",
    },
    safeLang
  );

  const shubhamBadgeMap: Record<SevenLang, string> = {
    kn: "✦ ಶುಭಂ",
    en: "✦ Shubham",
    hi: "✦ शुभम्",
    mr: "✦ शुभम्",
    te: "✦ శుభం",
    ta: "✦ சுபம்",
    ml: "✦ ശുഭം",
  };

  // --- Stage 2: Compile every Chapter into 2 Facing Full-Sheet Graphic Novel Pages (36 Story Pages + Cover = 37 PDF Sheets, 102 Panels) ---
  const altEmotion = variationStep % 2 === 1;
  const heroAvataraEntry = getAvatara30ById(avatarProfile.avatara30Id);
  const spouseAvatara = resolveSpouseAvataraFor(heroAvataraEntry, variationStep);
  const childAvatara = resolveChildAvataraFor(heroAvataraEntry, variationStep);
  const isMinorHero = chronicle.isMinor;
  const explicitMarital = String(params.input.maritalStatus || "").toLowerCase();
  const isUnmarriedExplicit =
    explicitMarital.includes("unmarried") ||
    explicitMarital.includes("single") ||
    explicitMarital.includes("bachelor") ||
    explicitMarital.includes("spinster");
  const isMarriedChapter8 =
    !isMinorHero && !isUnmarriedExplicit && (chronicle.isMarried || chronicle.ageYears >= 26);

  const pages: ComicPageSpec[] = [];
  let runningPageNum = 1;

  for (const ch of chronicle.chapters) {
    const spreadAPageNum = runningPageNum++;
    const spreadBPageNum = runningPageNum++;
    const chNum = ch.chapterNumber;
    const origChNum = ch.originalChapterNumber ?? ch.chapterNumber;
    const isLastChapter = chNum === chronicle.chapters.length;
    const inkDir = openSourcePlan.chapterDirections.get(origChNum);

    // Distinct emotional choreography per chapter backed by inkjs + comicgen state machine
    const isStormCh = origChNum === 10 || origChNum === 12 || origChNum === 14 || ch.scene === "karmic-storm";
    const isCautionCh = (!isMinorHero && (origChNum === 6 || origChNum === 7)) || isStormCh;
    const isSurpriseCh =
      origChNum === 1 ||
      origChNum === 5 ||
      origChNum === 11 ||
      origChNum === 13 ||
      origChNum === 16 ||
      inkDir?.spreadAMood === "surprise";
    const isMarriedScene = origChNum === 8 && isMarriedChapter8;
    const isChildFamilyScene =
      origChNum === 9 && !isMinorHero && (chronicle.isMarried || chronicle.ageYears >= 26);

    const rasaDir = buildChapterRasaChoreography({
      seedKey: `${seed}:${devoteeName}`,
      chapterNumber: chNum,
      originalChapterNumber: origChNum,
      totalChapters: chronicle.chapters.length,
      language: safeLang,
      heroPlanetHint: mathDossier.heroPlanet,
      chapterTopicHint: ch.title,
      isMinor: isMinorHero,
      isCaution: isCautionCh,
      isSurprise: isSurpriseCh,
      isLastChapter,
      variationStep,
    });

    const leadEmotion: ComicCharacterSlot["emotion"] = isStormCh
      ? origChNum === 12
        ? "shocked"
        : "worried"
      : inkDir?.spreadAEmotion
        ? inkDir.spreadAEmotion
        : isSurpriseCh
          ? "surprised"
          : isCautionCh
            ? "worried"
            : origChNum === 3 || origChNum === 4 || origChNum === 8 || origChNum === 9 || origChNum === 17 || origChNum === 18 || isLastChapter
              ? "happy"
              : altEmotion
                ? "curious"
                : "thinking";

    const p1Mood: ComicVisualMood = isCautionCh
      ? "bad"
      : isSurpriseCh
        ? "surprise"
        : isMarriedScene
          ? "married"
          : isChildFamilyScene
            ? "child"
            : inkDir?.spreadAMood ?? (origChNum === 2 ? "wisdom" : "good");

    const p2Mood: ComicVisualMood = isStormCh
      ? "bad"
      : isSurpriseCh
        ? "surprise"
        : inkDir?.heldProp && (origChNum === 2 || origChNum === 6 || origChNum === 14 || origChNum === 17)
          ? "holding"
          : origChNum === 2 || origChNum === 5 || origChNum === 6
            ? "wisdom"
            : "good";

    const p3Mood: ComicVisualMood = isMarriedScene
      ? "married"
      : isChildFamilyScene
        ? "child"
        : isCautionCh
          ? "bad"
          : inkDir?.spreadBMood === "hidden-truth" ||
              inkDir?.spreadBMood === "emotional" ||
              inkDir?.spreadBMood === "holding"
            ? inkDir.spreadBMood
            : isSurpriseCh || origChNum === 7
              ? "surprise"
              : "good";

    const p3SceneMode: ComicSceneMode = isMarriedScene
      ? "married-couple"
      : isChildFamilyScene
        ? "parent-child"
        : "dual-pandit";

    const p4Mood: ComicVisualMood = isMarriedScene
      ? "married"
      : isChildFamilyScene
        ? "child"
        : isStormCh || origChNum === 6
          ? "bad"
          : inkDir?.spreadBMood ?? (isSurpriseCh ? "surprise" : "wisdom");

    const p4SceneMode: ComicSceneMode = isMarriedScene
      ? "married-couple"
      : isChildFamilyScene
        ? "parent-child"
        : "dual-pandit";

    const chapterDiagram = ch.diagramKind ? diagramByKind[ch.diagramKind] : undefined;

    const introCaption =
      chNum === 1 || origChNum === 13 || (variationStep > 0 && chNum % 3 === variationStep % 3)
        ? ch.narratorIntro
        : ch.narratorIntro;

    const focusAppendix =
      origChNum === 6 && inkBeats.focusLine
        ? ` ${inkBeats.focusLine}`
        : "";

    // Strictly keep every chapter inside its own topic (zero cross-chapter Prologue/Dosha dump into Ch 1!)
    // Also preserve `focusAppendix` (selected life focus) even within compact 360-char dialogue bounds.
    let p1BodyText = focusAppendix
      ? boundComicSpeech(`${boundComicSpeech(ch.panditParagraph1, 310)} ${focusAppendix.trim()}`, 455)
      : boundComicSpeech(ch.panditParagraph1, 445);
    if (origChNum === 11) {
      const compactYogasText =
        prologue.specificYogas.length > 0
          ? prologue.specificYogas
              .slice(0, 2)
              .map((y) => `${y.name}`)
              .join(" • ")
          : prologue.noMajorYogaFallbackNote || "";
      p1BodyText = boundComicSpeech(`${compactYogasText ? `${compactYogasText}: ` : ""}${ch.panditParagraph1}`, 445);
    } else if (origChNum === 12) {
      const compactDoshasText =
        prologue.specificDoshas.length > 0
          ? prologue.specificDoshas
              .slice(0, 1)
              .map((d) => `${d.name} (${d.practicalRemedy})`)
              .join(" • ")
          : prologue.clearedDoshasSummary;
      p1BodyText = boundComicSpeech(`${ch.panditParagraph1} ${compactDoshasText}.`, 445);
    }

    const finaleBadge = isLastChapter ? shubhamBadgeMap[safeLang] : ch.sfxBadgeSpreadB;
    const finaleReactionCaption = isLastChapter
      ? `${ch.narratorReflectionLead} — ${hooks.blessing}`
      : ch.narratorReflectionLead;

    const leadOpeningPose: ComicCharacterSlot["pose"] =
      p1Mood === "good"
        ? isLastChapter
          ? "super"
          : "handsfolded"
        : p1Mood === "surprise"
          ? "pointingup"
          : variationStep % 2 === 1
            ? "thinking"
            : "handsfolded";

    const panditChartEmotion: ComicCharacterSlot["emotion"] = isStormCh
      ? "thinking"
      : isSurpriseCh
        ? "excited"
        : chNum % 2 === 0
          ? "smile"
          : "happy";
    const panditChartPose: ComicCharacterSlot["pose"] = isSurpriseCh
      ? "pointingup"
      : chNum % 2 === 0
        ? "explaining"
        : "holdingbook";

    const shotBank: Array<NonNullable<ComicPanelSpec["shotVariant"]>> = [
      "pan-left",
      "closeup",
      "pan-right",
      "hero-low",
      "wide",
      "flip",
    ];
    const motionBank: Array<NonNullable<ComicPanelSpec["motionVariant"]>> = [
      "slide-left",
      "zoom-in",
      "hero-dash",
      "pop",
      "float",
      "slide-right",
    ];
    const shotAt = (slotIdx: number) =>
      shotBank[(chNum * 2 + slotIdx + variationStep) % shotBank.length]!;
    const motionAt = (slotIdx: number) =>
      motionBank[(chNum + slotIdx + variationStep) % motionBank.length]!;

    // Spread A (3 Wide Full-Height Panels): Opening Question -> Deep Chart Breakdown -> Chapter Scene/Example
    const spreadAPanels: ComicPanelSpec[] = [
      {
        id: `ch${chNum}-p1`,
        layoutVariant: "wide",
        domainTag: ch.domainTag,
        sfxBadge: ch.sfxBadgeSpreadA,
        caption: introCaption,
        scene: ch.scene,
        visualMood: p1Mood,
        heldProp: p1Mood === "holding" ? inkDir?.heldProp : undefined,
        hiddenTruthLabel: p1Mood === "hidden-truth" ? inkDir?.hiddenTruthLabel : undefined,
        sceneMode: "solo-hero",
        shotVariant: shotAt(0),
        motionVariant: motionAt(0),
        navarasa: rasaDir.slots[0].navarasa,
        navarasaLabel: rasaDir.slots[0].navarasaLabel,
        actionPose: rasaDir.slots[0].actionPose,
        divineCompanion: rasaDir.slots[0].divineCompanion,
        visualRenderMode: rasaDir.slots[0].visualRenderMode,
        leadCharacter: seekerSlot(leadEmotion, inkDir?.spreadAPose ?? leadOpeningPose),
        bubble: {
          speaker: devoteeName,
          text: boundComicSpeech(ch.devoteeQuestion, 320),
          type: "speech",
          tailSide: "left",
        },
      },
      {
        id: `ch${chNum}-p2`,
        layoutVariant: "wide",
        domainTag: ch.domainTag,
        caption: ch.narratorChartLead,
        scene: ch.scene,
        visualMood: p2Mood,
        heldProp: p2Mood === "holding" ? inkDir?.heldProp : undefined,
        sceneMode: "solo-pandit",
        shotVariant: shotAt(1),
        motionVariant: motionAt(1),
        navarasa: rasaDir.slots[1].navarasa,
        navarasaLabel: rasaDir.slots[1].navarasaLabel,
        actionPose: rasaDir.slots[1].actionPose,
        divineCompanion: rasaDir.slots[1].divineCompanion,
        visualRenderMode: rasaDir.slots[1].visualRenderMode,
        leadCharacter: panditSlot(panditChartEmotion, panditChartPose),
        bubble: {
          speaker: loc.panditSpeaker,
          text: p1BodyText,
          type: "speech",
          tailSide: "left",
        },
      },
      {
        id: `ch${chNum}-p3`,
        layoutVariant: "wide",
        domainTag: ch.domainTag,
        sfxBadge: ch.sfxBadgeSpreadB,
        caption:
          isMarriedScene || isChildFamilyScene || (chNum + variationStep) % 2 === 0
            ? ch.narratorExampleLead
            : rasaDir.slots[2].actionSparkCaption,
        scene: isMarriedScene || isChildFamilyScene ? "auspicious-sun" : ch.scene,
        visualMood: p3Mood,
        heldProp: p3Mood === "holding" ? inkDir?.heldProp : undefined,
        hiddenTruthLabel: p3Mood === "hidden-truth" ? inkDir?.hiddenTruthLabel : undefined,
        sceneMode: p3SceneMode,
        shotVariant: shotAt(2),
        motionVariant: motionAt(2),
        navarasa: rasaDir.slots[2].navarasa,
        navarasaLabel: rasaDir.slots[2].navarasaLabel,
        actionPose: rasaDir.slots[2].actionPose,
        divineCompanion: rasaDir.slots[2].divineCompanion,
        visualRenderMode:
          isMarriedScene || isChildFamilyScene ? "portrait" : rasaDir.slots[2].visualRenderMode,
        partnerAvataraId: isMarriedScene ? spouseAvatara.id : undefined,
        childAvataraId: isChildFamilyScene ? childAvatara.id : undefined,
        leadCharacter:
          isMarriedScene || isChildFamilyScene
            ? seekerSlot("happy", "handsfolded")
            : panditSlot(isCautionCh ? "thinking" : isSurpriseCh ? "excited" : "smile", "pointingright"),
        companionCharacter:
          isMarriedScene || isChildFamilyScene
            ? undefined
            : seekerSlot(
                isCautionCh ? "worried" : isSurpriseCh ? "surprised" : "curious",
                isCautionCh ? "thinking" : "handsfolded",
                true
              ),
        bubble: {
          speaker: loc.panditSpeaker,
          text: boundComicSpeech(ch.panditParagraph2Example, 445),
          type: "speech",
          tailSide: "left",
        },
      },
    ];

    // Spread B: Diagram pages use 2 Tall Panels + Diagram; Non-diagram pages use 3 Panels!
    const spreadBFollowPose: ComicCharacterSlot["pose"] =
      p4Mood === "married" || p4Mood === "child"
        ? "handsfolded"
        : variationStep % 2 === 1
          ? "handsfolded"
          : "pointingup";
    const p4LeadEmotion: ComicCharacterSlot["emotion"] =
      p4Mood === "married" || p4Mood === "child"
        ? "happy"
        : p4Mood === "bad"
          ? "worried"
          : p4Mood === "surprise"
            ? "surprised"
            : chNum % 2 === 0
              ? "curious"
              : "thinking";

    const finaleMood: ComicVisualMood =
      isMarriedScene
        ? "married"
        : isChildFamilyScene
          ? "child"
          : origChNum === 5 || origChNum === 11 || origChNum === 15 || origChNum === 17 || isLastChapter
            ? "celebrating"
            : origChNum === 16
              ? "action"
              : inkDir?.spreadBMood ?? "good";
    const finaleEmotion: ComicCharacterSlot["emotion"] =
      isLastChapter || origChNum === 11 || origChNum === 15 || origChNum === 16 || origChNum === 17
        ? "excited"
        : inkDir?.spreadBEmotion ?? "happy";
    const finalePose: ComicCharacterSlot["pose"] =
      isLastChapter || origChNum === 11 || origChNum === 16
        ? "super"
        : isMarriedScene || isChildFamilyScene
          ? "handsfolded"
          : inkDir?.heldProp
            ? "holdingbook"
            : variationStep % 2 === 1
              ? "thumbsup"
              : "handsfolded";

    const spreadBPanels: ComicPanelSpec[] = chapterDiagram
      ? [
          {
            id: `ch${chNum}-p4`,
            layoutVariant: "wide",
            domainTag: ch.domainTag,
            sfxBadge: finaleBadge,
            caption: inkDir?.stageBeatNote || ch.followUpSceneLead || ch.actionSignalLead,
            scene: isMarriedScene || isChildFamilyScene ? "golden-gurukula" : ch.scene,
            visualMood: p4Mood,
            heldProp: inkDir?.heldProp,
            hiddenTruthLabel: inkDir?.hiddenTruthLabel,
            sceneMode: p4SceneMode,
            shotVariant: shotAt(3),
            motionVariant: motionAt(3),
            navarasa: rasaDir.slots[3].navarasa,
            navarasaLabel: rasaDir.slots[3].navarasaLabel,
            actionPose: rasaDir.slots[3].actionPose,
            divineCompanion: rasaDir.slots[3].divineCompanion,
            visualRenderMode:
              isMarriedScene || isChildFamilyScene ? "portrait" : rasaDir.slots[3].visualRenderMode,
            partnerAvataraId: isMarriedScene ? spouseAvatara.id : undefined,
            childAvataraId: isChildFamilyScene ? childAvatara.id : undefined,
            leadCharacter: seekerSlot(p4LeadEmotion, spreadBFollowPose),
            companionCharacter:
              isMarriedScene || isChildFamilyScene
                ? undefined
                : panditSlot(p4Mood === "bad" ? "thinking" : "smile", "explaining", true),
            bubble: {
              speaker: devoteeName,
              text: boundComicSpeech(ch.followUpQuestion || ch.devoteeQuestion, 290),
              type: "speech",
              tailSide: "left",
            },
            secondaryBubble: {
              speaker: loc.panditSpeaker,
              text: boundComicSpeech(ch.panditParagraph3Guidance || ch.panditParagraph2Example, 445),
              type: "speech",
              tailSide: "right",
            },
          },
          {
            id: `ch${chNum}-p5`,
            layoutVariant: "wide",
            domainTag: ch.domainTag,
            sfxBadge: isLastChapter ? shubhamBadgeMap[safeLang] : undefined,
            caption: finaleReactionCaption,
            scene: ch.scene === "karmic-storm" ? "dawn-temple" : ch.scene,
            visualMood: finaleMood,
            heldProp: finaleMood === "holding" ? inkDir?.heldProp : undefined,
            hiddenTruthLabel: finaleMood === "hidden-truth" ? inkDir?.hiddenTruthLabel : undefined,
            sceneMode: isMarriedScene
              ? "married-couple"
              : isChildFamilyScene
                ? "parent-child"
                : "dual-pandit",
            shotVariant: shotAt(4),
            motionVariant: motionAt(4),
            navarasa: rasaDir.slots[5].navarasa,
            navarasaLabel: rasaDir.slots[5].navarasaLabel,
            actionPose: rasaDir.slots[5].actionPose,
            divineCompanion: rasaDir.slots[5].divineCompanion,
            visualRenderMode:
              isMarriedScene || isChildFamilyScene ? "portrait" : rasaDir.slots[5].visualRenderMode,
            partnerAvataraId: isMarriedScene ? spouseAvatara.id : undefined,
            childAvataraId: isChildFamilyScene ? childAvatara.id : undefined,
            leadCharacter: seekerSlot(finaleEmotion, finalePose),
            companionCharacter:
              isMarriedScene || isChildFamilyScene
                ? undefined
                : panditSlot("happy", "handsfolded", true),
            bubble: {
              speaker: devoteeName,
              text: boundComicSpeech(
                (chNum + variationStep) % 2 === 1 ? rasaDir.freshReactionLine : ch.devoteeReflection,
                280
              ),
              type: "speech",
              tailSide: "left",
            },
            secondaryBubble: {
              speaker: loc.panditSpeaker,
              text: boundComicSpeech(ch.panditBlessing, 290),
              type: "shout",
              tailSide: "right",
            },
          },
        ]
      : [
          {
            id: `ch${chNum}-p4`,
            layoutVariant: "wide",
            domainTag: ch.domainTag,
            sfxBadge: finaleBadge,
            caption: inkDir?.stageBeatNote || ch.followUpSceneLead,
            scene: isMarriedScene || isChildFamilyScene ? "golden-gurukula" : ch.scene,
            visualMood: p4Mood,
            heldProp: inkDir?.heldProp,
            hiddenTruthLabel: inkDir?.hiddenTruthLabel,
            sceneMode: isMarriedScene
              ? "married-couple"
              : isChildFamilyScene
                ? "parent-child"
                : "solo-hero",
            shotVariant: shotAt(3),
            motionVariant: motionAt(3),
            navarasa: rasaDir.slots[3].navarasa,
            navarasaLabel: rasaDir.slots[3].navarasaLabel,
            actionPose: rasaDir.slots[3].actionPose,
            divineCompanion: rasaDir.slots[3].divineCompanion,
            visualRenderMode:
              isMarriedScene || isChildFamilyScene ? "portrait" : rasaDir.slots[3].visualRenderMode,
            partnerAvataraId: isMarriedScene ? spouseAvatara.id : undefined,
            childAvataraId: isChildFamilyScene ? childAvatara.id : undefined,
            leadCharacter: seekerSlot(p4LeadEmotion, spreadBFollowPose),
            bubble: {
              speaker: devoteeName,
              text: boundComicSpeech(ch.followUpQuestion || ch.devoteeQuestion, 310),
              type: "speech",
              tailSide: "left",
            },
          },
          {
            id: `ch${chNum}-p5`,
            layoutVariant: "wide",
            domainTag: ch.domainTag,
            caption:
              (chNum + variationStep) % 2 === 1
                ? rasaDir.slots[4].actionSparkCaption
                : ch.actionSignalLead,
            scene: ch.scene,
            visualMood: isCautionCh ? "bad" : isSurpriseCh ? "surprise" : "wisdom",
            sceneMode: "dual-pandit",
            shotVariant: shotAt(4),
            motionVariant: motionAt(4),
            navarasa: rasaDir.slots[4].navarasa,
            navarasaLabel: rasaDir.slots[4].navarasaLabel,
            actionPose: rasaDir.slots[4].actionPose,
            divineCompanion: rasaDir.slots[4].divineCompanion,
            visualRenderMode: rasaDir.slots[4].visualRenderMode,
            leadCharacter: panditSlot(isCautionCh ? "thinking" : "smile", isCautionCh ? "holdingbook" : "explaining"),
            companionCharacter: seekerSlot(
              isCautionCh ? "worried" : isSurpriseCh ? "surprised" : "happy",
              "handsfolded",
              true
            ),
            bubble: {
              speaker: loc.panditSpeaker,
              text: boundComicSpeech(ch.panditParagraph3Guidance || ch.panditParagraph2Example, 445),
              type: "speech",
              tailSide: "left",
            },
          },
          {
            id: `ch${chNum}-p6`,
            layoutVariant: "wide",
            domainTag: ch.domainTag,
            sfxBadge: isLastChapter ? shubhamBadgeMap[safeLang] : undefined,
            caption: finaleReactionCaption,
            scene: ch.scene === "karmic-storm" ? "dawn-temple" : ch.scene,
            visualMood: finaleMood,
            heldProp: finaleMood === "holding" ? inkDir?.heldProp : undefined,
            hiddenTruthLabel: finaleMood === "hidden-truth" ? inkDir?.hiddenTruthLabel : undefined,
            sceneMode: isMarriedScene
              ? "married-couple"
              : isChildFamilyScene
                ? "parent-child"
                : "dual-pandit",
            shotVariant: shotAt(5),
            motionVariant: motionAt(5),
            navarasa: rasaDir.slots[5].navarasa,
            navarasaLabel: rasaDir.slots[5].navarasaLabel,
            actionPose: rasaDir.slots[5].actionPose,
            divineCompanion: rasaDir.slots[5].divineCompanion,
            visualRenderMode:
              isMarriedScene || isChildFamilyScene ? "portrait" : rasaDir.slots[5].visualRenderMode,
            partnerAvataraId: isMarriedScene ? spouseAvatara.id : undefined,
            childAvataraId: isChildFamilyScene ? childAvatara.id : undefined,
            leadCharacter: seekerSlot(finaleEmotion, finalePose),
            companionCharacter:
              isMarriedScene || isChildFamilyScene
                ? undefined
                : panditSlot("happy", "handsfolded", true),
            bubble: {
              speaker: devoteeName,
              text: boundComicSpeech(
                (chNum + variationStep) % 2 === 1 ? rasaDir.freshReactionLine : ch.devoteeReflection,
                280
              ),
              type: "speech",
              tailSide: "left",
            },
            secondaryBubble: {
              speaker: loc.panditSpeaker,
              text: boundComicSpeech(ch.panditBlessing, 290),
              type: "shout",
              tailSide: "right",
            },
          },
        ];

    const spreadBTitleSuffix =
      ch.followUpSceneLead && ch.followUpSceneLead.trim().length > 0
        ? ch.followUpSceneLead.trim()
        : partBLabel;

    pages.push({
      id: `story-page-${spreadAPageNum}`,
      pageNumber: spreadAPageNum,
      chapterTitle: ch.title,
      actBadge: `${ch.actBadge} • ${partALabel}`,
      chronicleChapterNumber: chNum,
      totalChapters: chronicle.chapters.length,
      layout: "spread-3",
      astroFacts: ch.astroFacts,
      practicalTakeaway: ch.practicalTakeaway,
      panels: spreadAPanels,
    });

    pages.push({
      id: `story-page-${spreadBPageNum}`,
      pageNumber: spreadBPageNum,
      chapterTitle: `${ch.title} — ${spreadBTitleSuffix}`,
      actBadge: `${ch.actBadge} • ${partBLabel}`,
      chronicleChapterNumber: chNum,
      totalChapters: chronicle.chapters.length,
      layout: chapterDiagram ? "spread-2" : "spread-3",
      astroFacts: ch.astroFacts,
      practicalTakeaway: ch.practicalTakeaway,
      panels: spreadBPanels,
      diagram: chapterDiagram,
    });
  }

  const ownershipMessage = formatStoryTemplate(brandPack.exclusiveMessageTemplate, {
    name: devoteeName,
    heroTitle,
  });

  const keptChaptersCount = chronicle.chapters.length;
  const skippedChaptersCount = Math.max(0, 18 - keptChaptersCount);

  const builtBook: ComicBookSpec = {
    id: `comic-destiny-${avatarProfile.avatarId}-${seed}`,
    title: `${devoteeName} — ${heroTitle}`,
    subtitle: stageTitle,
    brandName: brandPack.brandName,
    heroTitle,
    heroOriginReason: prologue.superheroOriginReason,
    authorProfile: prologue.author,
    narrationPrologue: prologue,
    coverCatchphrase: heroPack.starringLabel,
    comicIssueNumber: `${heroPack.issueTag} (#${toNativeDigits7L(prologue.editionNumber, safeLang)})`,
    ownershipTitle: brandPack.exclusiveTitle,
    ownershipMessage,
    headerBannerTitle: brandPack.headerJourneyBanner,
    narrativeLensLabel: dynLines.editionBadge,
    narrativeSeed: seed,
    seekerName: devoteeName,
    ageYears: Math.round(ageYears),
    ageBracket: avatarProfile.ageBracket,
    gender: avatarProfile.gender,
    rashiLabel: moonName,
    nakshatraLabel: nakshatraName,
    lagnaLabel: lagnaName,
    panchangaAngas,
    avatarProfile,
    activeFocus: focus,
    focusChoices: [
      { id: "career", ...loc.focusChoices.career },
      { id: "family", ...loc.focusChoices.family },
      { id: "spiritual", ...loc.focusChoices.spiritual },
    ],
    language: safeLang,
    storyboardMeta: {
      mathEngineCount: mathDossier.mathEngineCount,
      source: "procedural-storyboard",
      heroArcMotto: proceduralStoryboard.heroArcMotto,
      obstacleCount: proceduralStoryboard.obstacleCount,
      victoryYear: mathDossier.peakYear,
      openSourcePlugins: Array.from(
        new Set([...openSourcePlan.pluginsUsed, "fastest-levenshtein", "seedrandom", "xstate", "zod", "roughjs"])
      ),
      authorPoolSize: 12,
      avatarPoolSize: 10,
      keptChaptersCount,
      skippedChaptersCount,
    },
    pages,
  };
  const initialValidation = validateAndHealComicBookWithZod(builtBook, mathDossier);
  if (builtBook.storyboardMeta) {
    builtBook.storyboardMeta.validationReport = {
      passed: initialValidation.passed,
      totalChecks: initialValidation.totalChecks,
      repairedCount: initialValidation.repairedCount,
      issues: initialValidation.issues,
      badgeLabel: initialValidation.badgeLabel,
    };
    builtBook.storyboardMeta.monitorReport = runHeroPipelineMonitorAudit({
      book: builtBook,
      input: params.input,
      ageYears,
      lang: safeLang,
      keptChaptersCount,
      skippedChaptersCount,
    });
  }
  BOOK_DOSSIER_CACHE.set(builtBook, mathDossier);
  return builtBook;
}

const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 25));

/**
 * Full Staged Async Generator Pipeline (`1%` -> `72%` pre-PDF):
 * Orchestrated via XState v5 (`createComicWorkflowActor`) and verified via
 * Zod Zero-Hallucination Validator (`validateAndHealComicBookWithZod`).
 */
export async function generateFreshStoryComicAsync(
  params: BuildAstrologyComicInput & { geminiApiKey?: string; enableAi?: boolean },
  onProgress?: (info: ComicGenerationProgress) => void
): Promise<ComicBookSpec> {
  const safeLang = normalizeSevenLang(params.language);
  const loaderPack = getLoaderPack7L(safeLang);
  const moonName = RASHI_7L[params.kundli.moonSign.index]?.[safeLang] || params.kundli.moonSign.english;
  const moonPos = params.kundli.planets.find((p) => p.name === "Moon");
  const nakIdx = moonPos?.nakshatra.index ?? 0;
  const nakshatraName = NAKSHATRA_7L[nakIdx]?.[safeLang] || moonPos?.nakshatra.english || "";

  const actor = createComicWorkflowActor(onProgress);
  actor.send({
    type: "START",
    stage: loaderPack.astroStage,
    detail: loaderPack.astroStage,
  });
  await nextFrame();

  actor.send({
    type: "MATH_READY",
    progress: 16,
    stage: loaderPack.astroStage,
    detail: `${moonName} • ${nakshatraName}`,
  });
  await nextFrame();

  actor.send({
    type: "CURATING_CHAPTERS",
    progress: 26,
    stage: loaderPack.storyboardStage,
    detail: loaderPack.storyboardStage,
  });
  await nextFrame();

  let book = buildAstrologyComicBook({
    ...params,
    randomizeFresh: params.randomizeFresh ?? true,
  });

  actor.send({
    type: "STORY_SYNTHESIS",
    progress: 38,
    stage: loaderPack.storyboardStage,
    detail: `${book.seekerName ?? ""} • ${book.heroTitle ?? ""}`,
  });

  const activeKey =
    params.enableAi === false
      ? ""
      : (params.geminiApiKey || import.meta.env?.VITE_GEMINI_API_KEY || "").trim();
  const dossier = BOOK_DOSSIER_CACHE.get(book) || buildFallbackDossierFromBook(book);
  if (activeKey.length > 10) {
    try {
      const synthesized = await Promise.race([
        synthesizeGeminiStoryboardAsync({
          book,
          dossier,
          apiKey: activeKey,
          variationToken: book.narrativeSeed ?? Date.now(),
          authorVoice: book.authorProfile
            ? `${book.authorProfile.name} (${book.authorProfile.styleLabel})`
            : undefined,
          onProgress: (pct, detail) => {
            actor.send({
              type: "STORY_SYNTHESIS",
              progress: Math.min(54, Math.max(39, Math.round(38 + (pct / 100) * 16))),
              stage: loaderPack.storyboardStage,
              detail,
            });
          },
        }),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 45000)),
      ]);
      if (synthesized && book.storyboardMeta) {
        book.storyboardMeta.source = "gemini-3.5-flash-lite";
      }
    } catch {
      // Procedural Superhero Storyboard already populated with full 7L accuracy
    }
  }

  // Final Zero-Hallucination Zod Audit Gate + Hero Pipeline Monitor Gate before rendering & PDF export
  const finalValidation = validateAndHealComicBookWithZod(book, dossier);
  if (book.storyboardMeta) {
    book.storyboardMeta.validationReport = {
      passed: finalValidation.passed,
      totalChecks: finalValidation.totalChecks,
      repairedCount: finalValidation.repairedCount,
      issues: finalValidation.issues,
      badgeLabel: finalValidation.badgeLabel,
    };
    const keptCount = Math.ceil(book.pages.length / 2);
    book.storyboardMeta.monitorReport = runHeroPipelineMonitorAudit({
      book,
      input: params.input,
      ageYears: dossier.ageYears,
      lang: safeLang,
      keptChaptersCount: keptCount,
      skippedChaptersCount: Math.max(0, 18 - keptCount),
    });
  }

  actor.send({
    type: "VALIDATE_TRUTH",
    book,
    validation: finalValidation,
  });
  await nextFrame();

  actor.stop();
  return book;
}

function buildFallbackDossierFromBook(book: ComicBookSpec): MathKundliDossier {
  const safeLang = normalizeSevenLang(book.language);
  const ageYears = book.ageYears ?? 28;
  const seekerName = book.seekerName || "";
  const gender: "Male" | "Female" = book.gender || "Male";
  const lagna = book.lagnaLabel || "";
  const moon = book.rashiLabel || "";
  const nakshatra = book.nakshatraLabel || "";
  const pa = book.panchangaAngas;
  const rawYogas = book.narrationPrologue?.specificYogas;
  const yogasSummary = Array.isArray(rawYogas)
    ? rawYogas.map((y) => y.name).join(", ")
    : rawYogas || "";
  const rawDoshas = book.narrationPrologue?.specificDoshas;
  const doshaSummary = Array.isArray(rawDoshas)
    ? rawDoshas.map((d) => d.name).join(", ")
    : rawDoshas || "";

  const chapterSeeds = book.pages
    .filter((_, i) => i % 2 === 0)
    .slice(0, 6)
    .map((p) => `${p.chapterTitle}: ${(p.panels[1]?.bubble?.text || "").slice(0, 90)}`)
    .join(" | ");
  const promptDigest = [
    `Hero: ${seekerName} (${book.heroTitle || book.title})`,
    `Age: ${ageYears} (${book.ageBracket || "young_adult"}), Gender: ${gender}, Minor: ${ageYears < 18}`,
    `Birth Sky: Lagna ${lagna}, Moon ${moon}, Nakshatra ${nakshatra}`,
    pa ? `Panchanga: ${pa.vara}, ${pa.tithi}, ${pa.yoga}, ${pa.karana}` : "",
    `Next 5 Years Peak: ${book.storyboardMeta?.victoryYear || ""}`,
    chapterSeeds ? `Math Anchors: ${chapterSeeds}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    mathEngineCount: book.storyboardMeta?.mathEngineCount ?? 6,
    devoteeName: seekerName,
    heroTitle: book.heroTitle || book.title,
    lang: safeLang,
    ageYears,
    gender,
    isMinor: ageYears < 18,
    isMarried: ageYears >= 24 && book.activeFocus === "family",
    lagna,
    moon,
    nakshatra,
    dominantElement: "",
    heroPlanet: "",
    yogiPlanet: "",
    yogiDay: "",
    yogiColor: "",
    yogiDirection: "",
    yogiDeity: "",
    maha: "",
    bhukti: "",
    bhuktiEndDate: "",
    shaniRashi: "",
    guruRashi: "",
    year0: "",
    peakYear: book.storyboardMeta?.victoryYear || "",
    cautionYear: "",
    destinyTheme: "",
    pivotalTurningPoint: "",
    yogasSummary,
    doshaSummary,
    primaryDoshaTitle: "",
    maandiDomain: "",
    panchangaHeadline: pa ? `${pa.vara} • ${pa.tithi} • ${pa.yoga} • ${pa.karana}` : "",
    gocharaHeadline: "",
    next5YearsDigest: "",
    promptDigest,
  };
}

/**
 * Full AI Screenplay Storyboard Synthesis strictly using `gemini-3.5-flash-lite`
 * (`src/core/GeminiEngine.ts`). Rewrites all 18 chapters freshly from the 100%
 * mathematical Janma Kundali dossier into an emotional, suspenseful superhero comic
 * culminating in Next-5-Years victory.
 */
export async function enhanceStoryboardWithGemini(
  book: ComicBookSpec,
  apiKey: string
): Promise<ComicBookSpec> {
  const activeKey = (apiKey || import.meta.env?.VITE_GEMINI_API_KEY || "").trim();
  if (activeKey.length <= 10) return book;

  const clonedBook: ComicBookSpec = {
    ...book,
    storyboardMeta: book.storyboardMeta ? { ...book.storyboardMeta } : undefined,
    pages: book.pages.map((p) => ({
      ...p,
      panels: p.panels.map((panel) => ({
        ...panel,
        bubble: panel.bubble ? { ...panel.bubble } : undefined,
        secondaryBubble: panel.secondaryBubble ? { ...panel.secondaryBubble } : undefined,
      })),
    })),
  };
  const dossier = BOOK_DOSSIER_CACHE.get(book) || buildFallbackDossierFromBook(clonedBook);
  try {
    const ok = await synthesizeGeminiStoryboardAsync({
      book: clonedBook,
      dossier,
      apiKey: activeKey,
      variationToken: (book.narrativeSeed ?? Date.now()) + Math.floor(Math.random() * 997),
    });
    if (ok) {
      BOOK_DOSSIER_CACHE.set(clonedBook, dossier);
    }
    return clonedBook;
  } catch {
    return book;
  }
}
