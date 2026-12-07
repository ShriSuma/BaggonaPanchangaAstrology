import { PlanetName, type KundliOutput } from "./AstroTypes";
import { normalizeDegree } from "./AstroMath";

const dashaOrder = [
  PlanetName.Ketu,
  PlanetName.Venus,
  PlanetName.Sun,
  PlanetName.Moon,
  PlanetName.Mars,
  PlanetName.Rahu,
  PlanetName.Jupiter,
  PlanetName.Saturn,
  PlanetName.Mercury
] as const;

export const dashaYears: Record<PlanetName, number> = {
  [PlanetName.Ketu]: 7,
  [PlanetName.Venus]: 20,
  [PlanetName.Sun]: 6,
  [PlanetName.Moon]: 10,
  [PlanetName.Mars]: 7,
  [PlanetName.Rahu]: 18,
  [PlanetName.Jupiter]: 16,
  [PlanetName.Saturn]: 19,
  [PlanetName.Mercury]: 17
};

const NAK_SPAN = 360 / 27;

/** Moon’s nakṣatra index (0–26) and progress within it, aligned with Vimśottari boundaries. */
const moonNakshatraSlice = (moonDegNorm: number): { nakIdx: number; degInNak: number } => {
  let nakIdx = Math.min(26, Math.floor(moonDegNorm / NAK_SPAN));
  const nakStart = nakIdx * NAK_SPAN;
  let degInNak = moonDegNorm - nakStart;
  if (degInNak < 0) degInNak += NAK_SPAN;
  if (degInNak >= NAK_SPAN - 1e-9) {
    nakIdx = (nakIdx + 1) % 27;
    degInNak = 0;
  }
  return { nakIdx, degInNak };
};

export type DashaEntry = {
  planet: PlanetName;
  startAge: number;
  endAge: number;
  durationYears: number;
};

export type BhuktiSpan = {
  maha: PlanetName;
  bhukti: PlanetName;
  startAge: number;
  endAge: number;
  durationYears: number;
};

/**
 * Remaining years in the birth nakṣatra’s starting mahādāśa (Vimśottari).
 * Uses the **full** mahādāśa years of the lord (e.g. Moon 10y) × (1 − progress through the
 * birth nakṣatra), matching Karnataka patrikā / Baggona sheets (not one-third per nakṣatra).
 */
export const vimshottariBalanceAtBirth = (kundli: KundliOutput): { lord: PlanetName; balanceYears: number } => {
  const moon = kundli.planets.find((p) => p.name === PlanetName.Moon);
  const moonDeg = normalizeDegree(moon?.degree ?? 0);
  const { nakIdx, degInNak } = moonNakshatraSlice(moonDeg);
  const fraction = Math.min(1, Math.max(0, degInNak / NAK_SPAN));
  const startLordIdx = nakIdx % dashaOrder.length;
  const lord = dashaOrder[startLordIdx]!;
  const totalYears = dashaYears[lord];
  const elapsedYears = fraction * totalYears;
  const balanceYears = Math.max(0, totalYears - elapsedYears);
  return { lord, balanceYears };
};

/**
 * Patrikā dasha balance Y/M/D — savana 360-day year (12×30), matches Karnataka sheets.
 * Whole years from integer part; remainder converted to savana days (not civil 365).
 */
export const vimshottariBalanceYmdPatrika = (balanceYears: number): { y: number; m: number; d: number } => {
  const B = Math.max(0, balanceYears);
  const y = Math.floor(B);
  const remYears = B - y;
  const totalRemDays = Math.floor(remYears * 360 + 1e-9);
  const m = Math.floor(totalRemDays / 30);
  const d = totalRemDays % 30;
  return { y, m, d };
};

/**
 * Savana 360-day y/m/d (12×30) — kept for tests / alternate display.
 */
export const vimshottariBalanceYmdSavana = (balanceYears: number): { y: number; m: number; d: number } => {
  const B = Math.max(0, balanceYears);
  const totalDays = Math.floor(B * 360 + 1e-9);
  const y = Math.floor(totalDays / 360);
  const r1 = totalDays % 360;
  const m = Math.floor(r1 / 30);
  const d = r1 % 30;
  return { y, m, d };
};

/**
 * Mahadasha timeline from birth with correct first-period balance.
 * Continues until cumulative age reaches `maxAgeYears` (default 120).
 */
export const generateDashaTimeline = (kundli: KundliOutput, maxAgeYears = 120): DashaEntry[] => {
  const moon = kundli.planets.find((p) => p.name === PlanetName.Moon);
  const moonDeg = normalizeDegree(moon?.degree ?? 0);
  const { nakIdx: moonNakIdx } = moonNakshatraSlice(moonDeg);
  const startIdx = moonNakIdx % dashaOrder.length;
  const { balanceYears, lord: firstLord } = vimshottariBalanceAtBirth(kundli);

  const timeline: DashaEntry[] = [];
  let age = 0;

  const push = (planet: PlanetName, duration: number) => {
    const d = Number(duration.toFixed(6));
    if (d <= 0) return;
    const start = Number(age.toFixed(6));
    age += d;
    const end = Number(age.toFixed(6));
    timeline.push({ planet, startAge: start, endAge: end, durationYears: d });
  };

  push(firstLord, balanceYears);
  let idx = (startIdx + 1) % dashaOrder.length;

  let guard = 0;
  while (age < maxAgeYears - 1e-6 && guard < 80) {
    const planet = dashaOrder[idx]!;
    push(planet, dashaYears[planet]);
    idx = (idx + 1) % dashaOrder.length;
    guard += 1;
  }

  return timeline;
};

const MS_PER_TROPICAL_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

const ageYearsToIsoString = (birthUtc: Date | undefined, ageYears: number): string | undefined => {
  if (!birthUtc || !Number.isFinite(birthUtc.getTime())) return undefined;
  return new Date(birthUtc.getTime() + ageYears * MS_PER_TROPICAL_YEAR).toISOString();
};

export type PratyantardashaResult = {
  maha: DashaEntry;
  bhukti: PlanetName;
  bhuktiStartAge: number;
  bhuktiEndAge: number;
  pratyantardasha: PlanetName;
  pratyantardashaStartAge: number;
  pratyantardashaEndAge: number;
  mahadashaStartDate?: string;
  mahadashaEndDate?: string;
  bhuktiStartDate?: string;
  bhuktiEndDate?: string;
  pratyantardashaStartDate?: string;
  pratyantardashaEndDate?: string;
};

/**
 * Classical Vimshottari trailing Bhukti slice for a birth-balance Mahadasha.
 * When `balanceYears < fullMahaYears`, skips the already-elapsed `fullMahaYears - balanceYears`
 * portion at the beginning of the Mahadasha and yields only the remaining active Bhuktis.
 */
export const generateTrailingBhuktisInMahadasha = (
  mahaPlanet: PlanetName,
  balanceYears: number
): Array<{ planet: PlanetName; years: number }> => {
  const fullMahaYears = dashaYears[mahaPlanet];
  const clampedBalance = Math.max(0, Math.min(fullMahaYears, balanceYears));
  if (clampedBalance <= 1e-12) return [];
  const elapsed = fullMahaYears - clampedBalance;
  const startIdx = dashaOrder.indexOf(mahaPlanet);
  const out: Array<{ planet: PlanetName; years: number }> = [];
  let cursor = 0;
  for (let k = 0; k < 9; k += 1) {
    const b = dashaOrder[(startIdx + k) % dashaOrder.length]!;
    const fullBhuktiYears = (fullMahaYears * dashaYears[b]) / 120;
    const next = cursor + fullBhuktiYears;
    if (next > elapsed + 1e-10) {
      const activeStart = Math.max(cursor, elapsed);
      const activeYears = next - activeStart;
      if (activeYears > 1e-10) {
        out.push({ planet: b, years: activeYears });
      }
    }
    cursor = next;
  }
  return out;
};

/** Nine pratyantardashas inside one full Bhukti (D_P = D_B * Y_P / 120, summing to D_B). */
export const generatePratyantarsInBhukti = (
  mahaPlanet: PlanetName,
  bhuktiPlanet: PlanetName
): Array<{ planet: PlanetName; years: number }> => {
  const fullBhuktiYears = (dashaYears[mahaPlanet] * dashaYears[bhuktiPlanet]) / 120;
  const startIdx = dashaOrder.indexOf(bhuktiPlanet);
  const out: Array<{ planet: PlanetName; years: number }> = [];
  for (let k = 0; k < 9; k += 1) {
    const p = dashaOrder[(startIdx + k) % dashaOrder.length]!;
    const y = (fullBhuktiYears * dashaYears[p]) / 120;
    out.push({ planet: p, years: y });
  }
  return out;
};

/**
 * Nine antardashas inside one mahadasha (durations sum to `mahaActualYears`).
 * Default mode preserves 9-part proportional partitioning (`"scaled"`); pass `"trailing"`
 * to extract classical birth-balance remaining bhuktis (`elapsed = D - B`).
 */
export const generateBhuktisInMahadasha = (
  mahaPlanet: PlanetName,
  mahaActualYears?: number,
  sliceMode: "scaled" | "trailing" = "scaled"
): Array<{ planet: PlanetName; years: number }> => {
  if (sliceMode === "trailing" && mahaActualYears !== undefined) {
    return generateTrailingBhuktisInMahadasha(mahaPlanet, mahaActualYears);
  }
  const fullMahaYears = dashaYears[mahaPlanet];
  const duration = mahaActualYears ?? fullMahaYears;
  const scale = duration / fullMahaYears;
  const startIdx = dashaOrder.indexOf(mahaPlanet);
  const out: Array<{ planet: PlanetName; years: number }> = [];
  for (let k = 0; k < 9; k += 1) {
    const b = dashaOrder[(startIdx + k) % dashaOrder.length]!;
    const y = ((fullMahaYears * dashaYears[b]) / 120) * scale;
    out.push({ planet: b, years: y });
  }
  return out;
};

export const findMahadashaAtAge = (kundli: KundliOutput, ageYears: number): DashaEntry | undefined => {
  const timeline = generateDashaTimeline(kundli);
  return timeline.find((e) => ageYears + 1e-6 >= e.startAge && ageYears < e.endAge - 1e-6);
};

/**
 * Classical Vimshottari Mahadasha + Antardasha + Pratyantardasha at `ageYears`.
 * For birth-balance Mahadashas (`startAge === 0` and `balance < fullDashaYears`),
 * counts from the true pre-birth elapsed Mahadasha position so neither Bhukti nor PD is compressed.
 */
export const findPratyantardashaAtAge = (
  kundli: KundliOutput,
  ageYears: number,
  birthUtc?: Date
): PratyantardashaResult | undefined => {
  const maha = findMahadashaAtAge(kundli, ageYears);
  if (!maha) return undefined;

  const fullMahaYears = dashaYears[maha.planet];
  const isBirthBalanceMaha = maha.startAge < 1e-9 && maha.durationYears < fullMahaYears - 1e-9;
  const elapsedBeforeBirth = isBirthBalanceMaha ? fullMahaYears - maha.durationYears : 0;
  const posInFullMaha = Math.max(0, elapsedBeforeBirth + (ageYears - maha.startAge));

  const fullBhuktis = generateBhuktisInMahadasha(maha.planet);
  let bCursor = 0;
  let activeBhukti = fullBhuktis[fullBhuktis.length - 1]!;
  let activeBhuktiFullStart = Math.max(0, fullMahaYears - activeBhukti.years);
  let activeBhuktiFullEnd = fullMahaYears;

  for (const s of fullBhuktis) {
    const next = bCursor + s.years;
    if (posInFullMaha < next - 1e-9) {
      activeBhukti = s;
      activeBhuktiFullStart = bCursor;
      activeBhuktiFullEnd = next;
      break;
    }
    bCursor = next;
  }

  const posInFullBhukti = Math.max(0, posInFullMaha - activeBhuktiFullStart);
  const fullPds = generatePratyantarsInBhukti(maha.planet, activeBhukti.planet);
  let pCursor = 0;
  let activePd = fullPds[fullPds.length - 1]!;
  let activePdFullStart = Math.max(0, activeBhukti.years - activePd.years);
  let activePdFullEnd = activeBhukti.years;

  for (const pd of fullPds) {
    const next = pCursor + pd.years;
    if (posInFullBhukti < next - 1e-9) {
      activePd = pd;
      activePdFullStart = pCursor;
      activePdFullEnd = next;
      break;
    }
    pCursor = next;
  }

  const bhuktiStartAge = Math.max(maha.startAge, maha.startAge + activeBhuktiFullStart - elapsedBeforeBirth);
  const bhuktiEndAge = Math.min(maha.endAge, maha.startAge + activeBhuktiFullEnd - elapsedBeforeBirth);
  const pratyantardashaStartAge = Math.max(
    bhuktiStartAge,
    maha.startAge + activeBhuktiFullStart + activePdFullStart - elapsedBeforeBirth
  );
  const pratyantardashaEndAge = Math.min(
    bhuktiEndAge,
    maha.startAge + activeBhuktiFullStart + activePdFullEnd - elapsedBeforeBirth
  );

  return {
    maha,
    bhukti: activeBhukti.planet,
    bhuktiStartAge,
    bhuktiEndAge,
    pratyantardasha: activePd.planet,
    pratyantardashaStartAge,
    pratyantardashaEndAge,
    mahadashaStartDate: ageYearsToIsoString(birthUtc, maha.startAge),
    mahadashaEndDate: ageYearsToIsoString(birthUtc, maha.endAge),
    bhuktiStartDate: ageYearsToIsoString(birthUtc, bhuktiStartAge),
    bhuktiEndDate: ageYearsToIsoString(birthUtc, bhuktiEndAge),
    pratyantardashaStartDate: ageYearsToIsoString(birthUtc, pratyantardashaStartAge),
    pratyantardashaEndDate: ageYearsToIsoString(birthUtc, pratyantardashaEndAge)
  };
};

export const findBhuktiAtAge = (
  kundli: KundliOutput,
  ageYears: number,
  birthUtc?: Date
): PratyantardashaResult | undefined => findPratyantardashaAtAge(kundli, ageYears, birthUtc);

/** Flatten first `maxYears` of life into bhukti-level spans using classical birth-balance trailing slicing. */
export const generateBhuktiTimeline = (kundli: KundliOutput, maxYears = 100): BhuktiSpan[] => {
  const mahas = generateDashaTimeline(kundli, maxYears);
  const flat: BhuktiSpan[] = [];
  for (const m of mahas) {
    const fullMahaYears = dashaYears[m.planet];
    const isBirthBalanceMaha = m.startAge < 1e-9 && m.durationYears < fullMahaYears - 1e-9;
    const subs = isBirthBalanceMaha
      ? generateTrailingBhuktisInMahadasha(m.planet, m.durationYears)
      : generateBhuktisInMahadasha(m.planet);
    let cursor = m.startAge;
    for (const s of subs) {
      const end = Math.min(m.endAge, cursor + s.years);
      if (end > cursor + 1e-9) {
        flat.push({
          maha: m.planet,
          bhukti: s.planet,
          startAge: cursor,
          endAge: end,
          durationYears: end - cursor
        });
      }
      cursor += s.years;
      if (cursor >= m.endAge - 1e-9) break;
    }
  }
  return flat.filter((b) => b.startAge < maxYears);
};

/**
 * Evaluates whether a planet's period is generally favorable, unfavorable, or neutral.
 * Based primarily on the planet's house placement in the Kundli.
 */
export const evaluatePlanetQuality = (planet: PlanetName, kundli: KundliOutput): "good" | "bad" | "neutral" => {
  const p = kundli.planets.find(x => x.name === planet);
  if (!p) return "neutral";
  
  const goodHouses = [1, 4, 5, 7, 9, 10, 11]; // Kendra, Trikona, Labha
  const badHouses = [6, 8, 12]; // Dusthana
  
  if (goodHouses.includes(p.house)) return "good";
  if (badHouses.includes(p.house)) return "bad"; // "ugly"
  return "neutral";
};
