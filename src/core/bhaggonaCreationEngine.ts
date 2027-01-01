/**
 * bhaggonaCreationEngine.ts
 *
 * Orchestrates complete annual Baggona Panchanga book generation matching `plavang final.pdf`
 * (US Letter Landscape 792×612 pt / 11×8.5 in) by combining:
 *   - Verbatim Gokarna archive in Cloud Firestore (`gokarna_*`, 1976–2201)
 *   - Existing astronomical & Vedic engines (`AstodayaGrahanaEngine`, `BaggonaVarshaBhavishyaEngine`,
 *     `BaggonaUniversalBookEngine`, `TraditionalBaggonaEngine`, `EphemerisEngine`, `DrikGanitaAyanamsa`)
 *
 * Produces:
 *   1. Structured `BhaggonaBookPayload` for live preview in the Super Admin tab
 *   2. Vector Print HTML (`@page { size: 11in 8.5in; margin: 0; }`) with SVG Graha Chakras
 *   3. CSV Data Pack (daily Panchanga + Graha + Lagna + Shraddha)
 *   4. Complete JSON + Metadata + Audit Pack
 */

import {
  computeFixedShraddhaTithi,
  decodeBrhKannada,
  excelSerialToIso,
  fetchGokarnaAuditFindings,
  fetchGokarnaDailyYear,
  fetchGokarnaEclipsesForYear,
  fetchGokarnaGrahaYear,
  fetchGokarnaRashiMana,
  fetchGokarnaSphutaYear,
  fetchGokarnaYearlyIndex,
  formatExcelHour,
  formatGhatiVighati,
  isoToExcelSerial,
  KARANA_SHORT_KN,
  NAKSHATRA_SHORT_KN,
  WEEKDAY_SHORT_KN,
  YOGA_SHORT_KN,
  type GokarnaColumnarYearDoc,
  type GokarnaEclipseRecord,
  type GokarnaSphutaYearDoc,
  type GokarnaYearlyIndexDoc,
} from "../services/gokarnaPanchangaDbService";
import {
  calculateAnnualAstroReport,
  type AstodayaPeriod,
  type GrahanaEvent,
  type MajorTransitEvent,
} from "./AstodayaGrahanaEngine";
import {
  BAGGONA_ASHOUCHA_RULES_KN,
  calculateGokarnaLagnaEndings,
  calculateNavanayakagalu,
  GOKARNA_RASHI_MANA_GHATI,
  getSamvatsaraMetadata,
  type NavanayakagaluResult,
  type SamvatsaraMetadata,
} from "./BaggonaUniversalBookEngine";
import {
  getBaggonaVarshaBhavishyaForYear,
  type BaggonaYearlyBhavishyaResult,
} from "./BaggonaVarshaBhavishyaEngine";
import { trueChitrapakshaAyanamsaDegrees } from "./DrikGanitaAyanamsa";
import { siderealLongitudes } from "./EphemerisEngine";
import { calculateTraditionalBaggona } from "./TraditionalBaggonaEngine";
import { EN_MASAS, KN_MASAS, KN_SAMVATSARAS } from "./VedicCalculations";

/* -------------------------------------------------------------------------- */
/* PUBLIC TYPES                                                               */
/* -------------------------------------------------------------------------- */

export type CreationSourceMode = "firestore_fixed" | "live_drik" | "firestore_raw";

export interface CreationSectionSelection {
  cover: boolean;
  tocAndRahuKaal: boolean;
  samvatsaraNavadhipati: boolean;
  ardraSankramanaAstodayaEclipses: boolean;
  hunnimeAmavasyeSankashti: boolean;
  varshaBhavishya: boolean;
  pakshaSpreads: boolean;
  gokarnaLagnaTable: boolean;
  staticReferences: boolean;
  muhurthaPlaceholder: boolean;
  adsTempleShrimukhaPlaceholders: boolean;
}

export const DEFAULT_SECTION_SELECTION: CreationSectionSelection = {
  cover: true,
  tocAndRahuKaal: true,
  samvatsaraNavadhipati: true,
  ardraSankramanaAstodayaEclipses: true,
  hunnimeAmavasyeSankashti: true,
  varshaBhavishya: true,
  pakshaSpreads: true,
  gokarnaLagnaTable: true,
  staticReferences: true,
  muhurthaPlaceholder: true,
  adsTempleShrimukhaPlaceholders: true,
};

export interface GrahaCellInfo {
  planetKn: string;
  nakshatraKn: string;
  pada: number;
  rashiKn: string;
  isRetro: boolean;
  entryTime: string;
  entryGhati: string;
}

export interface MoonPadaEntry {
  nakshatraShortKn: string;
  pada: number;
  rashiKn: string;
  navamshaKn: string;
  endTime: string;
}

export interface CreationDailyRow {
  isoDate: string;
  dayOfMonth: number;
  monthEn: string;
  solarMasaKn: string;
  solarDay: number;
  weekdayKn: string;
  weekdayShortKn: string;
  tithi30: number; // 1..30
  tithiDisplay: string; // 1..15 or 30
  paksha: "Shukla" | "Krishna";
  tithiGhati: string;
  tithiUpariGhati: string;
  tithiHour: string;
  tithiUpariHour: string;
  raviNakshatraKn: string;
  raviPada: number;
  chandraNakshatraKn: string;
  chandraNakshatraShortKn: string;
  chandraGhati: string;
  chandraUpariGhati: string;
  chandraHour: string;
  chandraUpariHour: string;
  yogaKn: string;
  yogaShortKn: string;
  yogaGhati: string;
  yogaUpariGhati: string;
  karanaKn: string;
  karanaShortKn: string;
  karanaGhati: string;
  vishaGhati: string;
  amritaGhati: string;
  divaGhati: string;
  sunrise: string;
  sunset: string;
  shraddha: string;
  shraddhaWasFixed: boolean;
  festivalNote: string;
  rawErrorNote?: string;
  grahas: {
    sun: GrahaCellInfo;
    mars: GrahaCellInfo;
    mercury: GrahaCellInfo;
    jupiter: GrahaCellInfo;
    venus: GrahaCellInfo;
    saturn: GrahaCellInfo;
    rahu: GrahaCellInfo;
  };
  lagnaEndings: { labelKn: string; time: string }[];
  moonPadas: MoonPadaEntry[];
  sunLonDeg: number;
}

export interface SphutaTableRow {
  planetKn: string;
  rashiKn: string;
  rashiIdx: number;
  deg: number;
  min: number;
  sec: number;
  nakshatraKn: string;
  pada: number;
  isRetro?: boolean;
}

export interface PakshaSpread {
  spreadNumber: number;
  masaIndex: number; // 0..11
  masaKn: string;
  masaEn: string;
  isAdhika: boolean;
  paksha: "Shukla" | "Krishna";
  pakshaKn: string;
  rituKn: string;
  ayanaKn: string;
  gregorianMonthSpanKn: string;
  startIso: string;
  endIso: string;
  rows: CreationDailyRow[];
  lastDayAyanamsaDms: string;
  lastDaySphuta: SphutaTableRow[];
  grahaChakraHouses: Record<number, string[]>; // 0=Mesha..11=Meena
}

export interface EventSummaryItem {
  isoDate: string;
  weekdayKn: string;
  masaKn: string;
  pakshaKn: string;
  tithiDisplay: string;
  titleKn: string;
  endTime?: string;
}

export interface CrossingMoment {
  labelKn: string;
  isoDate: string;
  timeIst: string;
  weekdayKn: string;
  tithiText: string;
  nakshatraText: string;
}

export interface BhaggonaBookPayload {
  yearKey: string;
  sourceMode: CreationSourceMode;
  meta: SamvatsaraMetadata;
  gregStartYear: number;
  gregEndYear: number;
  startIso: string;
  endIso: string;
  totalDays: number;
  isAdhikaDetected: boolean;
  adhikaMasaDetectedKn?: string;
  dataQualityNotes: string[];
  navanayakagalu: NavanayakagaluResult;
  ugadiWeekdayLordKn: string;
  ardraPravesha: CrossingMoment | null;
  meshaSankramana: CrossingMoment | null;
  astodayaGuru: AstodayaPeriod[];
  astodayaShukra: AstodayaPeriod[];
  eclipsesDrik: GrahanaEvent[];
  eclipsesArchive: GokarnaEclipseRecord[];
  majorTransits: MajorTransitEvent[];
  varshaBhavishya: BaggonaYearlyBhavishyaResult;
  hunnimeList: EventSummaryItem[];
  amavasyeList: EventSummaryItem[];
  sankashtiList: EventSummaryItem[];
  annualFestivals: EventSummaryItem[];
  pakshaSpreads: PakshaSpread[];
  gokarnaRashiMana: Array<{ rashiKn: string; ghati: number; vighati: number; totalMinutes: number }>;
  ashouchaRules: typeof BAGGONA_ASHOUCHA_RULES_KN;
  dbIndexDoc?: GokarnaYearlyIndexDoc;
  shraddhaFixesCount: number;
  rawErrorCellsCount: number;
  generatedAtIso: string;
  pagePlan: Array<{
    pageNo: number;
    kind: string;
    titleKn: string;
    subtitle?: string;
    spreadIndex?: number;
    side?: "left" | "right";
  }>;
}

/* -------------------------------------------------------------------------- */
/* CONSTANTS & HELPERS                                                        */
/* -------------------------------------------------------------------------- */

const GOKARNA_LAT = 14.5478;
const GOKARNA_LON = 74.3188;

const RASHIS_KN = ["ಮೇಷ", "ವೃಷಭ", "ಮಿಥುನ", "ಕರ್ಕಟಕ", "ಸಿಂಹ", "ಕನ್ಯಾ", "ತುಲಾ", "ವೃಶ್ಚಿಕ", "ಧನು", "ಮಕರ", "ಕುಂಭ", "ಮೀನ"];
const RASHIS_SHORT_KN = ["ಮೇ", "ವೃ", "ಮಿ", "ಕ", "ಸಿಂ", "ಕ", "ತು", "ವೃ", "ಧ", "ಮ", "ಕು", "ಮೀ"];
const NAKSHATRAS_KN = [
  "ಅಶ್ವಿನಿ", "ಭರಣಿ", "ಕೃತ್ತಿಕಾ", "ರೋಹಿಣಿ", "ಮೃಗಶಿರ", "ಆರ್ದ್ರಾ", "ಪುನರ್ವಸು", "ಪುಷ್ಯ", "ಆಶ್ಲೇಷಾ",
  "ಮಘಾ", "ಹುಬ್ಬಾ", "ಉತ್ತರಾ", "ಹಸ್ತ", "ಚಿತ್ರಾ", "ಸ್ವಾತೀ", "ವಿಶಾಖಾ", "ಅನುರಾಧಾ", "ಜ್ಯೇಷ್ಠಾ",
  "ಮೂಲಾ", "ಪೂರ್ವಾಷಾಢಾ", "ಉತ್ತರಾಷಾಢಾ", "ಶ್ರವಣ", "ಧನಿಷ್ಠಾ", "ಶತಭಿಷಾ", "ಪೂರ್ವಾಭಾದ್ರ", "ಉತ್ತರಾಭಾದ್ರ", "ರೇವತಿ",
];
const WEEKDAYS_KN = ["ರವಿ", "ಸೋಮ", "ಮಂಗಳ", "ಬುಧ", "ಗುರು", "ಶುಕ್ರ", "ಶನಿ"];
const MONTHS_KN = ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"];
const RITU_BY_MASA = ["ವಸಂತ", "ವಸಂತ", "ಗ್ರೀಷ್ಮ", "ಗ್ರೀಷ್ಮ", "ವರ್ಷ", "ವರ್ಷ", "ಶರತ್", "ಶರತ್", "ಹೇಮಂತ", "ಹೇಮಂತ", "ಶಿಶಿರ", "ಶಿಶಿರ"];
const TITHI_NAMES_KN = ["ಪ್ರತಿಪದ", "ದ್ವಿತೀಯಾ", "ತೃತೀಯಾ", "ಚತುರ್ಥಿ", "ಪಂಚಮಿ", "ಷಷ್ಠಿ", "ಸಪ್ತಮಿ", "ಅಷ್ಟಮಿ", "ನವಮಿ", "ದಶಮಿ", "ಏಕಾದಶಿ", "ದ್ವಾದಶಿ", "ತ್ರಯೋದಶಿ", "ಚತುರ್ದಶಿ", "ಹುಣ್ಣಿಮೆ"];

const norm360 = (d: number) => ((d % 360) + 360) % 360;

function degToDms(degInSign: number): { deg: number; min: number; sec: number } {
  const d = Math.floor(degInSign);
  const mFloat = (degInSign - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  if (s === 60) return { deg: d, min: m + 1, sec: 0 };
  return { deg: d, min: m, sec: s };
}

function formatAyanamsaDms(deg: number): string {
  const d = Math.floor(deg);
  const mf = (deg - d) * 60;
  const m = Math.floor(mf);
  const s = Math.round((mf - m) * 60);
  return `${d}/${String(m).padStart(2, "0")}/${String(s === 60 ? 0 : s).padStart(2, "0")}`;
}

function formatIstHhMm(date: Date): string {
  const ist = new Date(date.getTime() + 5.5 * 3600000);
  return `${ist.getUTCHours()}:${String(ist.getUTCMinutes()).padStart(2, "0")}`;
}

function hhMmToMinutes(hhmm: string): number {
  const m = hhmm.match(/(\d+):(\d+)/);
  if (!m) return 390;
  return Number(m[1]) * 60 + Number(m[2]);
}

function tithi30ToDisplay(t: number): string {
  if (t === 15) return "15";
  if (t === 30) return "30";
  return String(t > 15 ? t - 15 : t);
}

/** Find UTC timestamp when Sun sidereal longitude crosses targetDeg around startDate */
function findSunSiderealCrossing(targetDeg: number, approxDateUtc: Date): Date {
  let lo = approxDateUtc.getTime() - 4 * 86400000;
  let hi = approxDateUtc.getTime() + 4 * 86400000;
  const diff = (ms: number) => {
    const lon = siderealLongitudes(new Date(ms), "lahiri").sun;
    let d = lon - targetDeg;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  };
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (diff(mid) < 0) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

/** Build a crossing descriptor (Mesha Sankramana / Ardra Pravesha) */
function describeCrossing(labelKn: string, utc: Date): CrossingMoment {
  const istMs = utc.getTime() + 5.5 * 3600000;
  const istDate = new Date(istMs);
  const isoDate = istDate.toISOString().slice(0, 10);
  const pos = siderealLongitudes(utc, "lahiri");
  const tIdx = Math.floor(norm360(pos.moon - pos.sun) / 12) + 1;
  const nIdx = Math.floor(pos.moon / (360 / 27));
  const wd = WEEKDAYS_KN[istDate.getUTCDay()];
  const pakshaKn = tIdx <= 15 ? "ಶುಕ್ಲ" : "ಕೃಷ್ಣ";
  return {
    labelKn,
    isoDate,
    timeIst: `${String(istDate.getUTCHours()).padStart(2, "0")}:${String(istDate.getUTCMinutes()).padStart(2, "0")} IST`,
    weekdayKn: wd,
    tithiText: `${pakshaKn} ${tithi30ToDisplay(tIdx)}`,
    nakshatraText: NAKSHATRAS_KN[nIdx] || "",
  };
}

/** Find sunrise Chaitra Shukla Pratipada ISO date for a given Gregorian start year */
function findUgadiIso(gregYear: number): string {
  // Scan March 10 .. April 25 for first sunrise where Sun is in Meena or early Mesha and Lunar elongation crossed 0°
  let prevDiff = 360;
  for (let d = 1; d <= 52; d++) {
    const dt = new Date(Date.UTC(gregYear, 2, d, 1, 0, 0)); // ~06:30 IST
    const pos = siderealLongitudes(dt, "lahiri");
    const sunInMeenaOrMeshaStart = pos.sun >= 325 || pos.sun < 15;
    const elong = norm360(pos.moon - pos.sun);
    if (sunInMeenaOrMeshaStart && elong < 35 && prevDiff > 300) {
      return dt.toISOString().slice(0, 10);
    }
    prevDiff = elong;
  }
  return `${gregYear}-03-25`;
}

/** Build classical major annual festivals matched against this year's actual Lunar Masa/Paksha/Tithi rows */
const FESTIVAL_RULES: Array<{
  masaIdx: number;
  paksha: "Shukla" | "Krishna";
  tithiDisplay: string;
  titleKn: string;
}> = [
  { masaIdx: 0, paksha: "Shukla", tithiDisplay: "1", titleKn: "ಯುಗಾದಿ (ಚಂದ್ರಮಾನ ವರ್ಷಾರಂಭ)" },
  { masaIdx: 0, paksha: "Shukla", tithiDisplay: "9", titleKn: "ಶ್ರೀ ರಾಮನವಮಿ" },
  { masaIdx: 0, paksha: "Shukla", tithiDisplay: "15", titleKn: "ಹನುಮಾನ್ ಜಯಂತಿ" },
  { masaIdx: 1, paksha: "Shukla", tithiDisplay: "3", titleKn: "ಅಕ್ಷಯ ತೃತೀಯಾ" },
  { masaIdx: 1, paksha: "Shukla", tithiDisplay: "14", titleKn: "ನೃಸಿಂಹ ಜಯಂತಿ" },
  { masaIdx: 2, paksha: "Shukla", tithiDisplay: "15", titleKn: "ವಟಪೂರ್ಣಿಮಾ" },
  { masaIdx: 3, paksha: "Shukla", tithiDisplay: "11", titleKn: "ಪ್ರಥಮ ಏಕಾದಶಿ (ಶಯನೀ)" },
  { masaIdx: 3, paksha: "Shukla", tithiDisplay: "15", titleKn: "ಗುರು ಪೂರ್ಣಿಮಾ (ವ್ಯಾಸ ಪೂಜಾ)" },
  { masaIdx: 3, paksha: "Krishna", tithiDisplay: "30", titleKn: "ಭೀಮನ ಅಮಾವಾಸ್ಯೆ" },
  { masaIdx: 4, paksha: "Shukla", tithiDisplay: "5", titleKn: "ನಾಗಪಂಚಮಿ" },
  { masaIdx: 4, paksha: "Shukla", tithiDisplay: "15", titleKn: "ರಕ್ಷಾಬಂಧನ / ಶ್ರಾವಣ ಹುಣ್ಣಿಮೆ" },
  { masaIdx: 4, paksha: "Krishna", tithiDisplay: "8", titleKn: "ಶ್ರೀ ಕೃಷ್ಣಾಷ್ಟಮಿ" },
  { masaIdx: 5, paksha: "Shukla", tithiDisplay: "3", titleKn: "ಗೌರಿ ತದಿಗೆ / ಸ್ವರ್ಣಗೌರಿ" },
  { masaIdx: 5, paksha: "Shukla", tithiDisplay: "4", titleKn: "ಶ್ರೀ ಗಣೇಶ ಚತುರ್ಥಿ" },
  { masaIdx: 5, paksha: "Shukla", tithiDisplay: "14", titleKn: "ಅನಂತ ಚತುರ್ದಶಿ" },
  { masaIdx: 5, paksha: "Krishna", tithiDisplay: "30", titleKn: "ಮಹಾಲಯ ಅಮಾವಾಸ್ಯೆ" },
  { masaIdx: 6, paksha: "Shukla", tithiDisplay: "1", titleKn: "ನವರಾತ್ರಿ ಪ್ರಾರಂಭ (ಘಟಸ್ಥಾಪನೆ)" },
  { masaIdx: 6, paksha: "Shukla", tithiDisplay: "8", titleKn: "ದುರ್ಗಾಷ್ಟಮಿ" },
  { masaIdx: 6, paksha: "Shukla", tithiDisplay: "9", titleKn: "ಮಹಾನವಮಿ" },
  { masaIdx: 6, paksha: "Shukla", tithiDisplay: "10", titleKn: "ವಿಜಯದಶಮಿ" },
  { masaIdx: 6, paksha: "Krishna", tithiDisplay: "14", titleKn: "ನರಕ ಚತುರ್ದಶಿ" },
  { masaIdx: 6, paksha: "Krishna", tithiDisplay: "30", titleKn: "ಲಕ್ಷ್ಮೀ ಪೂಜಾ (ದೀಪಾವಳಿ)" },
  { masaIdx: 7, paksha: "Shukla", tithiDisplay: "1", titleKn: "ಬಲಿಪಾಡ್ಯಮಿ / ಗೋಕ್ರೀಡಾ" },
  { masaIdx: 7, paksha: "Shukla", tithiDisplay: "12", titleKn: "ತುಳಸೀ ವಿವಾಹ / ಉತ್ಥಾನ ದ್ವಾದಶಿ" },
  { masaIdx: 7, paksha: "Shukla", tithiDisplay: "15", titleKn: "ಕಾರ್ತಿಕ ಹುಣ್ಣಿಮೆ / ದೀಪೋತ್ಸವ" },
  { masaIdx: 8, paksha: "Shukla", tithiDisplay: "6", titleKn: "ಚಂಪಾಷಷ್ಠಿ" },
  { masaIdx: 8, paksha: "Shukla", tithiDisplay: "11", titleKn: "ಗೀತಾ ಜಯಂತಿ / ವೈಕುಂಠ ಏಕಾದಶಿ" },
  { masaIdx: 10, paksha: "Shukla", tithiDisplay: "5", titleKn: "ವಸಂತ ಪಂಚಮಿ" },
  { masaIdx: 10, paksha: "Shukla", tithiDisplay: "7", titleKn: "ರಥಸಪ್ತಮಿ" },
  { masaIdx: 10, paksha: "Krishna", tithiDisplay: "14", titleKn: "ಮಹಾಶಿವರಾತ್ರಿ" },
  { masaIdx: 11, paksha: "Shukla", tithiDisplay: "15", titleKn: "ಹೋಲಿಕಾ ಹುಣ್ಣಿಮೆ / ಕಾಮದಹನ" },
];

/** Helper to read one day row from columnar Firestore doc by Excel serial */
function makeSerialLookup(docData: GokarnaColumnarYearDoc | null): Map<number, Record<string, string | number | null>> {
  const map = new Map<number, Record<string, string | number | null>>();
  if (!docData) return map;
  const colA = docData.columns.A || [];
  const colKeys = Object.keys(docData.columns);
  for (let i = 0; i < colA.length; i++) {
    const ser = Number(colA[i]);
    if (!Number.isFinite(ser)) continue;
    const row: Record<string, string | number | null> = {};
    for (const k of colKeys) {
      row[k] = docData.columns[k]?.[i] ?? null;
    }
    map.set(Math.round(ser), row);
  }
  return map;
}

function makeSphutaLookup(docData: GokarnaSphutaYearDoc | null): Map<number, Record<string, string | number | null>> {
  const map = new Map<number, Record<string, string | number | null>>();
  if (!docData) return map;
  const colA = docData.sheet1Columns.A || [];
  const keys = Object.keys(docData.sheet1Columns);
  for (let i = 0; i < colA.length; i++) {
    const ser = Number(colA[i]);
    if (!Number.isFinite(ser)) continue;
    const row: Record<string, string | number | null> = {};
    for (const k of keys) row[k] = docData.sheet1Columns[k]?.[i] ?? null;
    map.set(Math.round(ser), row);
  }
  return map;
}

function lonToGrahaCell(planetKn: string, lon: number, prevLon?: number): GrahaCellInfo {
  const norm = norm360(lon);
  const rashiIdx = Math.floor(norm / 30);
  const naxSpan = 360 / 27;
  const naxIdx = Math.floor(norm / naxSpan);
  const pada = Math.floor((norm % naxSpan) / (naxSpan / 4)) + 1;
  let isRetro = false;
  if (prevLon !== undefined) {
    let delta = norm - norm360(prevLon);
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    isRetro = delta < -0.0001;
  }
  return {
    planetKn,
    nakshatraKn: NAKSHATRA_SHORT_KN[NAKSHATRAS_KN[naxIdx]] || NAKSHATRAS_KN[naxIdx],
    pada,
    rashiKn: RASHIS_SHORT_KN[rashiIdx],
    isRetro,
    entryTime: "—",
    entryGhati: "",
  };
}

function decodeGrahaFromDb(
  planetKn: string,
  naxRaw: string | number | null,
  padaRaw: string | number | null,
  dirRaw: string | number | null,
  ghatiRaw: string | number | null,
  hrRaw: string | number | null,
  lonDeg: number,
  applyFix: boolean
): GrahaCellInfo {
  const naxFull = decodeBrhKannada(naxRaw);
  const rashiIdx = Math.floor(norm360(lonDeg) / 30);
  const isRetro = String(dirRaw || "").toUpperCase() === "R";
  const hrStr = formatExcelHour(hrRaw, { applyBugFixes: applyFix, blankZero: true });
  const ghStr = formatGhatiVighati(ghatiRaw, { applyBugFixes: applyFix, blankZero: true });
  return {
    planetKn,
    nakshatraKn: NAKSHATRA_SHORT_KN[naxFull] || naxFull || "—",
    pada: Number(padaRaw) || 0,
    rashiKn: RASHIS_SHORT_KN[rashiIdx],
    isRetro,
    entryTime: hrStr || "—",
    entryGhati: ghStr,
  };
}

/** Build ordered 12 Lagna endings starting from Sun's rising sign (matches plavang final.pdf right page) */
function computeOrderedLagnaEndings(sunriseMin: number, sunLonDeg: number): { labelKn: string; time: string }[] {
  const raw = calculateGokarnaLagnaEndings(sunriseMin, norm360(sunLonDeg));
  const keys: Array<{ key: keyof typeof raw; kn: string }> = [
    { key: "mesha", kn: "ಮೇ" },
    { key: "vrishabha", kn: "ವೃ" },
    { key: "mithuna", kn: "ಮಿ" },
    { key: "karkataka", kn: "ಕ" },
    { key: "simha", kn: "ಸಿಂ" },
    { key: "kanya", kn: "ಕ" },
    { key: "tula", kn: "ತು" },
    { key: "vrischika", kn: "ವೃ" },
    { key: "dhanu", kn: "ಧ" },
    { key: "makara", kn: "ಮ" },
    { key: "kumbha", kn: "ಕು" },
    { key: "meena", kn: "ಮೀ" },
  ];
  const startIdx = Math.floor(norm360(sunLonDeg) / 30);
  const out: { labelKn: string; time: string }[] = [];
  for (let i = 0; i < 12; i++) {
    const item = keys[(startIdx + i) % 12];
    out.push({ labelKn: item.kn, time: raw[item.key] });
  }
  return out;
}

/** Approximate Moon's up-to-4 pada ending times across the sunrise-to-sunrise day using 2-point interpolation */
function computeMoonPadaEndings(sunriseUtc: Date): MoonPadaEntry[] {
  const PADA_SPAN = 360 / 108; // 3°20'
  const out: MoonPadaEntry[] = [];
  const m0 = siderealLongitudes(sunriseUtc, "lahiri").moon;
  const m1 = siderealLongitudes(new Date(sunriseUtc.getTime() + 86400000), "lahiri").moon;
  let speed = m1 - m0;
  if (speed < -180) speed += 360;
  if (speed <= 0) speed = 13.176;

  let curLon = m0;
  let curHoursFromSunrise = 0;
  const srMinutes = (sunriseUtc.getUTCHours() * 60 + sunriseUtc.getUTCMinutes() + 330) % 1440;

  for (let k = 0; k < 4; k++) {
    const padaIdxGlobal = Math.floor(norm360(curLon) / PADA_SPAN);
    const nextBoundary = (padaIdxGlobal + 1) * PADA_SPAN;
    let deltaDeg = nextBoundary - norm360(curLon);
    if (deltaDeg <= 0.001) deltaDeg += PADA_SPAN;
    const hrs = (deltaDeg / speed) * 24;
    curHoursFromSunrise += hrs;
    if (curHoursFromSunrise > 29.5) break;

    const endTotalMin = Math.round(srMinutes + curHoursFromSunrise * 60);
    const h = Math.floor(endTotalMin / 60);
    const mm = endTotalMin % 60;
    const naxIdx = Math.floor(padaIdxGlobal / 4) % 27;
    const pada = (padaIdxGlobal % 4) + 1;
    const rashiIdx = Math.floor(norm360(curLon) / 30);
    const navamshaIdx = padaIdxGlobal % 12;
    out.push({
      nakshatraShortKn: NAKSHATRA_SHORT_KN[NAKSHATRAS_KN[naxIdx]] || NAKSHATRAS_KN[naxIdx],
      pada,
      rashiKn: RASHIS_SHORT_KN[rashiIdx],
      navamshaKn: RASHIS_SHORT_KN[navamshaIdx],
      endTime: `${h}:${String(mm).padStart(2, "0")}`,
    });
    curLon = nextBoundary + 0.001;
  }
  return out;
}

/** Build last-day Sphuta table + South-Indian 12-house Graha Chakra */
function buildSphutaAndChakra(dateUtc: Date): {
  ayanamsaDms: string;
  sphutaRows: SphutaTableRow[];
  houses: Record<number, string[]>;
} {
  const pos = siderealLongitudes(dateUtc, "lahiri");
  const prevPos = siderealLongitudes(new Date(dateUtc.getTime() - 86400000), "lahiri");
  const ayan = trueChitrapakshaAyanamsaDegrees(dateUtc);
  const defs: Array<{ key: keyof typeof pos; kn: string; short: string }> = [
    { key: "sun", kn: "ರವಿ", short: "ರ" },
    { key: "moon", kn: "ಚಂದ್ರ", short: "ಚ" },
    { key: "mars", kn: "ಕುಜ", short: "ಕು" },
    { key: "mercury", kn: "ಬುಧ", short: "ಬು" },
    { key: "jupiter", kn: "ಗುರು", short: "ಗು" },
    { key: "venus", kn: "ಶುಕ್ರ", short: "ಶು" },
    { key: "saturn", kn: "ಶನಿ", short: "ಶ" },
    { key: "rahu", kn: "ರಾಹು", short: "ರಾ" },
    { key: "ketu", kn: "ಕೇತು", short: "ಕೇ" },
  ];
  const houses: Record<number, string[]> = {};
  for (let i = 0; i < 12; i++) houses[i] = [];

  const sphutaRows: SphutaTableRow[] = defs.map((d) => {
    const lon = Number(pos[d.key] || 0);
    const prevLon = Number(prevPos[d.key] || 0);
    const rIdx = Math.floor(norm360(lon) / 30);
    const dms = degToDms(norm360(lon) % 30);
    const naxSpan = 360 / 27;
    const nIdx = Math.floor(norm360(lon) / naxSpan);
    const pada = Math.floor((norm360(lon) % naxSpan) / (naxSpan / 4)) + 1;
    let delta = norm360(lon) - norm360(prevLon);
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const isRetro = d.key !== "sun" && d.key !== "moon" && d.key !== "rahu" && d.key !== "ketu" && delta < -0.0001;
    houses[rIdx].push(isRetro ? `${d.short}*` : d.short);
    return {
      planetKn: d.kn,
      rashiKn: RASHIS_KN[rIdx],
      rashiIdx: rIdx,
      deg: dms.deg,
      min: dms.min,
      sec: dms.sec,
      nakshatraKn: NAKSHATRA_SHORT_KN[NAKSHATRAS_KN[nIdx]] || NAKSHATRAS_KN[nIdx],
      pada,
      isRetro,
    };
  });

  return {
    ayanamsaDms: formatAyanamsaDms(ayan),
    sphutaRows,
    houses,
  };
}

/* -------------------------------------------------------------------------- */
/* MAIN BUILDER                                                               */
/* -------------------------------------------------------------------------- */

export async function buildBhaggonaPanchangaBook(params: {
  yearKey: string; // e.g. "2027_28"
  sourceMode: CreationSourceMode;
  sections: CreationSectionSelection;
  onProgress?: (msg: string, pct: number) => void;
}): Promise<BhaggonaBookPayload> {
  const { yearKey, sourceMode, sections, onProgress } = params;
  const gregStartYear = Number(yearKey.split("_")[0]);
  const gregEndYear = gregStartYear + 1;
  const shakaYear = gregStartYear - 78;
  const applyFix = sourceMode !== "firestore_raw";

  onProgress?.(`Loading Samvatsara metadata (${yearKey})...`, 5);
  const meta = getSamvatsaraMetadata(shakaYear);
  const dataQualityNotes: string[] = [];

  let dbIndexDoc: GokarnaYearlyIndexDoc | undefined;
  let panchMap = new Map<number, Record<string, string | number | null>>();
  let grahaMap = new Map<number, Record<string, string | number | null>>();
  let sphutaMap = new Map<number, Record<string, string | number | null>>();
  let eclipsesArchive: GokarnaEclipseRecord[] = [];
  let rashiManaRows = GOKARNA_RASHI_MANA_GHATI.map((r) => ({
    rashiKn: r.rashiKn,
    ghati: r.ghati,
    vighati: r.vighati,
    totalMinutes: Number((r.ghati * 24 + (r.vighati * 24) / 60).toFixed(2)),
  }));

  if (sourceMode !== "live_drik") {
    onProgress?.(`Fetching Gokarna Firestore archive (${gregStartYear}–${gregEndYear})...`, 18);
    try {
      const [idxList, p1, p2, g1, g2, s1, s2, manaDb, eclDb] = await Promise.all([
        fetchGokarnaYearlyIndex(),
        fetchGokarnaDailyYear(gregStartYear),
        fetchGokarnaDailyYear(gregEndYear),
        fetchGokarnaGrahaYear(gregStartYear),
        fetchGokarnaGrahaYear(gregEndYear),
        fetchGokarnaSphutaYear(gregStartYear),
        fetchGokarnaSphutaYear(gregEndYear),
        fetchGokarnaRashiMana(),
        fetchGokarnaEclipsesForYear(gregStartYear),
      ]);
      dbIndexDoc = idxList.find((x) => x.yearKey === yearKey);
      panchMap = new Map([...makeSerialLookup(p1), ...makeSerialLookup(p2)]);
      grahaMap = new Map([...makeSerialLookup(g1), ...makeSerialLookup(g2)]);
      sphutaMap = new Map([...makeSphutaLookup(s1), ...makeSphutaLookup(s2)]);
      eclipsesArchive = eclDb;
      if (manaDb.length === 12) {
        rashiManaRows = manaDb.map((r, i) => ({
          rashiKn: RASHIS_KN[i],
          ghati: Math.floor(r.ghatis),
          vighati: Math.round((r.ghatis - Math.floor(r.ghatis)) * 60),
          totalMinutes: Number((r.ghatis * 24).toFixed(2)),
        }));
      }
      if (!p1) {
        dataQualityNotes.push(`Firestore panch_1 data unavailable for ${gregStartYear}; fell back to live Drik-Math.`);
      }
      if (!g1 && gregStartYear < 2016) {
        dataQualityNotes.push(`graha_1.xlsm starts at 2016-01-01; daily Graha columns for ${gregStartYear}–${gregEndYear} are computed live via Drik ephemeris.`);
      }
      if (gregStartYear >= 2130) {
        dataQualityNotes.push(`Legacy graha.xls Rahu epoch table ends at 2130 CE; Rahu longitudes are computed live via Meeus/astronomy-engine.`);
      }
      if (yearKey === "2053_54" || yearKey === "2054_55") {
        dataQualityNotes.push(`Detected known panch_1.xlsm Adhika Masa row-shift quirk (BUG-02); Samvatsara span and Adhika Masa are recomputed astronomically.`);
      }
      if (yearKey === "2201_02") {
        dataQualityNotes.push(`Archive ends at 2201-12-31 (271 days); remaining days through March 2202 use live Drik-Math if live mode is chosen.`);
      }
      void fetchGokarnaAuditFindings;
    } catch (err) {
      console.warn("Firestore fetch failed, falling back to live Drik:", err);
      dataQualityNotes.push("Could not reach Firestore; generated using pure offline Drik-Math engine.");
    }
  } else {
    dataQualityNotes.push("Generated in Pure Live Drik-Math mode (astronomy-engine + Lahiri Ayanamsa, unlimited year range).");
  }

  // Exact Ugadi -> Day before next Ugadi
  onProgress?.("Determining Samvatsara Ugadi boundaries & solar months...", 32);
  const startIso = findUgadiIso(gregStartYear);
  const nextUgadiIso = findUgadiIso(gregStartYear + 1);
  const endDateObj = new Date(Date.parse(nextUgadiIso + "T00:00:00Z") - 86400000);
  let endIso = endDateObj.toISOString().slice(0, 10);
  if (sourceMode !== "live_drik" && yearKey === "2201_02") {
    endIso = "2201-12-31";
  }

  // Build daily rows
  onProgress?.("Computing daily Panchanga, Shraddha, Graha & Lagna rows...", 48);
  const allRows: CreationDailyRow[] = [];
  let cursorMs = Date.parse(startIso + "T00:00:00Z");
  const endMs = Date.parse(endIso + "T00:00:00Z");
  let shraddhaFixesCount = 0;
  let rawErrorCellsCount = 0;
  let prevSunSign = -1;
  let solarDayCounter = 1;

  // First pass: collect raw dates & sunrise/tithi/end-ghati for Shraddha neighbor lookback
  const rawSeries: Array<{
    iso: string;
    serial: number;
    tithi30: number;
    endGhatiNum: number;
    upariGhatiNum: number;
    srFrac: number;
    ssFrac: number;
    sunriseMin: number;
    sunriseUtc: Date;
    sunLon: number;
    dbRow?: Record<string, string | number | null>;
  }> = [];

  while (cursorMs <= endMs) {
    const dt = new Date(cursorMs);
    const iso = dt.toISOString().slice(0, 10);
    const serial = isoToExcelSerial(iso);
    const dbRow = sourceMode !== "live_drik" ? panchMap.get(serial) : undefined;
    const approxSrUtc = new Date(cursorMs + 1 * 3600000); // ~06:30 IST
    const pos = siderealLongitudes(approxSrUtc, "lahiri");

    let srFrac = 6.45 / 24;
    let ssFrac = 18.65 / 24;
    if (dbRow && typeof dbRow.AA === "number") srFrac = dbRow.AA;
    if (dbRow && typeof dbRow.AB === "number") ssFrac = dbRow.AB;

    const srMin = Math.round(srFrac * 1440);
    const exactSrUtc = new Date(cursorMs + (srMin - 330) * 60000);
    const exactPos = siderealLongitudes(exactSrUtc, "lahiri");

    const tithi30 =
      dbRow && typeof dbRow.C === "number" && dbRow.C >= 1 && dbRow.C <= 30
        ? Math.round(dbRow.C)
        : Math.floor(norm360(exactPos.moon - exactPos.sun) / 12) + 1;

    const parseG = (v: unknown): number => {
      if (v === "full") return 2.5;
      if (typeof v === "number" && Number.isFinite(v)) return v;
      return 0;
    };

    rawSeries.push({
      iso,
      serial,
      tithi30,
      endGhatiNum: dbRow ? parseG(dbRow.D) : 1.25,
      upariGhatiNum: dbRow ? parseG(dbRow.E) : 0,
      srFrac,
      ssFrac,
      sunriseMin: srMin,
      sunriseUtc: exactSrUtc,
      sunLon: exactPos.sun,
      dbRow,
    });
    cursorMs += 86400000;
  }

  for (let i = 0; i < rawSeries.length; i++) {
    const s = rawSeries[i];
    const [y, m, d] = s.iso.split("-").map(Number);
    const sunSign = Math.floor(norm360(s.sunLon) / 30);
    if (prevSunSign !== -1 && sunSign !== prevSunSign) {
      solarDayCounter = 1;
    } else if (prevSunSign === -1) {
      solarDayCounter = Math.floor(norm360(s.sunLon) % 30) + 1;
    } else {
      solarDayCounter++;
    }
    prevSunSign = sunSign;

    const dbRow = s.dbRow;
    const grRow = sourceMode !== "live_drik" ? grahaMap.get(s.serial) : undefined;
    const spRow = sourceMode !== "live_drik" ? sphutaMap.get(s.serial) : undefined;
    void spRow;

    let weekdayKn = "";
    let tithiGhati = "";
    let tithiUpariGhati = "";
    let tithiHour = "";
    let tithiUpariHour = "";
    let chandraNakshatraKn = "";
    let chandraGhati = "";
    let chandraUpariGhati = "";
    let chandraHour = "";
    let chandraUpariHour = "";
    let yogaKn = "";
    let yogaGhati = "";
    let yogaUpariGhati = "";
    let karanaKn = "";
    let karanaGhati = "";
    let vishaGhati = "";
    let amritaGhati = "";
    let divaGhati = "";
    let sunrise = "";
    let sunset = "";
    let rawErrorNote: string | undefined;

    if (dbRow) {
      weekdayKn = decodeBrhKannada(dbRow.B);
      tithiGhati = formatGhatiVighati(dbRow.D, { applyBugFixes: applyFix });
      tithiUpariGhati = formatGhatiVighati(dbRow.E, { applyBugFixes: applyFix, blankZero: true });
      tithiHour = formatExcelHour(dbRow.F, { applyBugFixes: applyFix });
      tithiUpariHour = formatExcelHour(dbRow.G, { applyBugFixes: applyFix, blankZero: true });
      chandraNakshatraKn = decodeBrhKannada(dbRow.H);
      chandraGhati = formatGhatiVighati(dbRow.I, { applyBugFixes: applyFix });
      chandraUpariGhati = formatGhatiVighati(dbRow.J, { applyBugFixes: applyFix, blankZero: true });
      chandraHour = formatExcelHour(dbRow.K, { applyBugFixes: applyFix });
      chandraUpariHour = formatExcelHour(dbRow.L, { applyBugFixes: applyFix, blankZero: true });
      yogaKn = decodeBrhKannada(dbRow.M);
      yogaGhati = formatGhatiVighati(dbRow.N, { applyBugFixes: applyFix });
      yogaUpariGhati = formatGhatiVighati(dbRow.O, { applyBugFixes: applyFix, blankZero: true });
      karanaKn = decodeBrhKannada(dbRow.R);
      karanaGhati = formatGhatiVighati(dbRow.S, { applyBugFixes: applyFix });
      vishaGhati = formatGhatiVighati(dbRow.U, { applyBugFixes: applyFix, blankZero: true });
      amritaGhati = formatGhatiVighati(dbRow.X, { applyBugFixes: applyFix, blankZero: true });
      divaGhati = formatGhatiVighati(dbRow.AC, { applyBugFixes: applyFix });
      sunrise = formatExcelHour(dbRow.AA, { applyBugFixes: applyFix });
      sunset = formatExcelHour(dbRow.AB, { applyBugFixes: applyFix, twelveHourPm: true });

      const errHit = Object.values(dbRow).some(
        (v) => typeof v === "string" && (v.startsWith("#") || v === "-00:00")
      );
      if (errHit) {
        rawErrorCellsCount++;
        rawErrorNote = applyFix
          ? "Original Excel '-00:00/#VALUE!' cell sanitized cleanly."
          : "Raw Excel error preserved.";
      }
    } else {
      // Live Drik-Math fallback via calculateTraditionalBaggona
      const trad = calculateTraditionalBaggona(
        s.iso,
        "06:30",
        GOKARNA_LAT,
        GOKARNA_LON,
        "lahiri",
        "581326"
      );
      weekdayKn = trad.weekdayKn.replace("ವಾರ", "").trim();
      tithiGhati = `${trad.tithiGhati}:${String(trad.tithiVighati).padStart(2, "0")}`;
      tithiHour = trad.tithiEndTime || "—";
      chandraNakshatraKn = trad.moonNakshatraKn;
      chandraGhati = `${trad.moonNakshatraGhati}:${String(trad.moonNakshatraVighati).padStart(2, "0")}`;
      chandraHour = "—";
      yogaKn = trad.yogaKn;
      yogaGhati = `${trad.yogaGhati}:${String(trad.yogaVighati).padStart(2, "0")}`;
      karanaKn = trad.karanaKn;
      karanaGhati = `${trad.karanaGhati}:${String(trad.karanaVighati).padStart(2, "0")}`;
      vishaGhati = `${trad.vishaGhati.ghati}:${String(trad.vishaGhati.vighati).padStart(2, "0")}`;
      amritaGhati = `${trad.amrithaGhati.ghati}:${String(trad.amrithaGhati.vighati).padStart(2, "0")}`;
      divaGhati = `${trad.divaGhati.ghati}:${String(trad.divaGhati.vighati).padStart(2, "0")}`;
      sunrise = trad.sunrise.slice(0, 5);
      sunset = trad.sunset.slice(0, 5);
    }

    // Bug-fixed Aparahna Shraddha Tithi
    const prevS = i > 0 ? rawSeries[i - 1] : s;
    const nextS = i + 1 < rawSeries.length ? rawSeries[i + 1] : s;
    const shraddhaRes = computeFixedShraddhaTithi({
      tithiNum: s.tithi30,
      tithiEndGhatiRaw: s.endGhatiNum,
      upariEndGhatiRaw: s.upariGhatiNum,
      sunriseFrac: s.srFrac,
      sunsetFrac: s.ssFrac,
      prevEndGhatiRaw: prevS.endGhatiNum,
      nextTithiNum: nextS.tithi30,
      nextEndGhatiRaw: nextS.endGhatiNum,
    });
    if (shraddhaRes.wasFallbackFixed) shraddhaFixesCount++;

    // Exact Graha positions (use graha_1 for Sun/Mars/Mercury/Jupiter/Venus when available; always fill Saturn & Rahu from ephemeris)
    const curPos = siderealLongitudes(s.sunriseUtc, "lahiri");
    const prevPos = siderealLongitudes(new Date(s.sunriseUtc.getTime() - 86400000), "lahiri");
    const raviNaxIdx = Math.floor(norm360(curPos.sun) / (360 / 27));
    const raviPada = Math.floor((norm360(curPos.sun) % (360 / 27)) / (360 / 108)) + 1;

    const grahas = {
      sun: grRow
        ? decodeGrahaFromDb("ರವಿ", grRow.B, grRow.C, grRow.D, grRow.F, grRow.E, curPos.sun, applyFix)
        : lonToGrahaCell("ರವಿ", curPos.sun),
      mars: grRow
        ? decodeGrahaFromDb("ಕುಜ", grRow.G, grRow.H, grRow.I, grRow.K, grRow.J, curPos.mars, applyFix)
        : lonToGrahaCell("ಕುಜ", curPos.mars, prevPos.mars),
      mercury: grRow
        ? decodeGrahaFromDb("ಬುಧ", grRow.L, grRow.M, grRow.N, grRow.P, grRow.O, curPos.mercury, applyFix)
        : lonToGrahaCell("ಬುಧ", curPos.mercury, prevPos.mercury),
      jupiter: grRow
        ? decodeGrahaFromDb("ಗುರು", grRow.Q, grRow.R, grRow.S, grRow.U, grRow.T, curPos.jupiter, applyFix)
        : lonToGrahaCell("ಗುರು", curPos.jupiter, prevPos.jupiter),
      venus: grRow
        ? decodeGrahaFromDb("ಶುಕ್ರ", grRow.V, grRow.W, grRow.X, grRow.Z, grRow.Y, curPos.venus, applyFix)
        : lonToGrahaCell("ಶುಕ್ರ", curPos.venus, prevPos.venus),
      saturn: lonToGrahaCell("ಶನಿ", curPos.saturn, prevPos.saturn),
      rahu: lonToGrahaCell("ರಾಹು", curPos.rahu, prevPos.rahu),
    };

    const lagnaEndings = computeOrderedLagnaEndings(s.sunriseMin, curPos.sun);
    const moonPadas = computeMoonPadaEndings(s.sunriseUtc);

    allRows.push({
      isoDate: s.iso,
      dayOfMonth: d,
      monthEn: `${MONTHS_KN[m - 1]}-${y}`,
      solarMasaKn: RASHIS_KN[sunSign],
      solarDay: solarDayCounter,
      weekdayKn: weekdayKn || WEEKDAYS_KN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()],
      weekdayShortKn: WEEKDAY_SHORT_KN[weekdayKn] || weekdayKn.slice(0, 2),
      tithi30: s.tithi30,
      tithiDisplay: tithi30ToDisplay(s.tithi30),
      paksha: s.tithi30 <= 15 ? "Shukla" : "Krishna",
      tithiGhati,
      tithiUpariGhati,
      tithiHour,
      tithiUpariHour,
      raviNakshatraKn: NAKSHATRA_SHORT_KN[NAKSHATRAS_KN[raviNaxIdx]] || NAKSHATRAS_KN[raviNaxIdx],
      raviPada,
      chandraNakshatraKn,
      chandraNakshatraShortKn: NAKSHATRA_SHORT_KN[chandraNakshatraKn] || chandraNakshatraKn,
      chandraGhati,
      chandraUpariGhati,
      chandraHour,
      chandraUpariHour,
      yogaKn,
      yogaShortKn: YOGA_SHORT_KN[yogaKn] || yogaKn,
      yogaGhati,
      yogaUpariGhati,
      karanaKn,
      karanaShortKn: KARANA_SHORT_KN[karanaKn] || karanaKn,
      karanaGhati,
      vishaGhati,
      amritaGhati,
      divaGhati,
      sunrise,
      sunset,
      shraddha: shraddhaRes.value,
      shraddhaWasFixed: shraddhaRes.wasFallbackFixed,
      festivalNote: "",
      rawErrorNote,
      grahas,
      lagnaEndings,
      moonPadas,
      sunLonDeg: curPos.sun,
    });
  }

  // Group into exact Paksha spreads (Shukla 1..15, Krishna 16..30) and detect Adhika Masa
  onProgress?.("Grouping 24/26 Paksha dual-page spreads & Graha Chakras...", 64);
  const rawPakshas: Array<{ paksha: "Shukla" | "Krishna"; rows: CreationDailyRow[] }> = [];
  for (const row of allRows) {
    const last = rawPakshas[rawPakshas.length - 1];
    if (!last || last.paksha !== row.paksha) {
      rawPakshas.push({ paksha: row.paksha, rows: [row] });
    } else {
      last.rows.push(row);
    }
  }

  // Pair Shukla+Krishna into lunar months, detect any lunar month with zero solar ingress (Adhika Masa!)
  let masaCounter = 0;
  let isAdhikaDetected = false;
  let adhikaMasaDetectedKn: string | undefined;
  const pakshaSpreads: PakshaSpread[] = [];
  const monthPairs: Array<Array<{ paksha: "Shukla" | "Krishna"; rows: CreationDailyRow[] }>> = [];
  for (let i = 0; i < rawPakshas.length; i += 2) {
    monthPairs.push(rawPakshas.slice(i, i + 2));
  }

  for (let mi = 0; mi < monthPairs.length; mi++) {
    const pair = monthPairs[mi];
    const allMonthRows = pair.flatMap((p) => p.rows);
    const firstSign = Math.floor(norm360(allMonthRows[0].sunLonDeg) / 30);
    const lastSign = Math.floor(norm360(allMonthRows[allMonthRows.length - 1].sunLonDeg) / 30);
    const isFullMonth = pair.length === 2 && allMonthRows.length >= 25;
    const isAdhika = isFullMonth && firstSign === lastSign && !isAdhikaDetected && monthPairs.length > 12;

    let masaIdx = masaCounter % 12;
    if (isAdhika) {
      isAdhikaDetected = true;
      adhikaMasaDetectedKn = `ಅಧಿಕ ${KN_MASAS[masaIdx]}`;
    } else {
      masaCounter++;
    }

    for (const p of pair) {
      const lastRow = p.rows[p.rows.length - 1];
      const [ly, lm, ld] = lastRow.isoDate.split("-").map(Number);
      const srMin = hhMmToMinutes(lastRow.sunrise);
      const lastUtc = new Date(Date.UTC(ly, lm - 1, ld, 0, 0, 0) + (srMin - 330) * 60000);
      const sc = buildSphutaAndChakra(lastUtc);

      const firstM = p.rows[0].monthEn;
      const lastM = lastRow.monthEn;
      const gregSpan = firstM === lastM ? firstM : `${firstM} / ${lastM}`;

      pakshaSpreads.push({
        spreadNumber: pakshaSpreads.length + 1,
        masaIndex: masaIdx,
        masaKn: isAdhika ? `ಅಧಿಕ ${KN_MASAS[masaIdx]}` : KN_MASAS[masaIdx],
        masaEn: isAdhika ? `Adhika ${EN_MASAS[masaIdx]}` : EN_MASAS[masaIdx],
        isAdhika,
        paksha: p.paksha,
        pakshaKn: p.paksha === "Shukla" ? "ಶುಕ್ಲಪಕ್ಷ" : "ಕೃಷ್ಣಪಕ್ಷ",
        rituKn: RITU_BY_MASA[masaIdx] || "ವಸಂತ",
        ayanaKn: [10, 11, 0, 1, 2, 3].includes(masaIdx) ? "ಉತ್ತರಾಯಣ" : "ದಕ್ಷಿಣಾಯನ",
        gregorianMonthSpanKn: gregSpan,
        startIso: p.rows[0].isoDate,
        endIso: lastRow.isoDate,
        rows: p.rows,
        lastDayAyanamsaDms: sc.ayanamsaDms,
        lastDaySphuta: sc.sphutaRows,
        grahaChakraHouses: sc.houses,
      });
    }
  }

  // Extract Hunnime, Amavasye, Sankashti & major annual festivals from pakshaSpreads
  const hunnimeList: EventSummaryItem[] = [];
  const amavasyeList: EventSummaryItem[] = [];
  const sankashtiList: EventSummaryItem[] = [];
  const annualFestivals: EventSummaryItem[] = [];
  const usedFestivalKeys = new Set<string>();

  for (const sp of pakshaSpreads) {
    for (const r of sp.rows) {
      if (r.paksha === "Shukla" && r.tithiDisplay === "15") {
        hunnimeList.push({
          isoDate: r.isoDate,
          weekdayKn: r.weekdayKn,
          masaKn: sp.masaKn,
          pakshaKn: sp.pakshaKn,
          tithiDisplay: "15",
          titleKn: `${sp.masaKn} ಹುಣ್ಣಿಮೆ`,
          endTime: r.tithiHour,
        });
        r.festivalNote = r.festivalNote ? `${r.festivalNote}, ಹುಣ್ಣಿಮೆ` : "ಹುಣ್ಣಿಮೆ";
      }
      if (r.paksha === "Krishna" && r.tithiDisplay === "30") {
        amavasyeList.push({
          isoDate: r.isoDate,
          weekdayKn: r.weekdayKn,
          masaKn: sp.masaKn,
          pakshaKn: sp.pakshaKn,
          tithiDisplay: "30",
          titleKn: `${sp.masaKn} ಅಮಾವಾಸ್ಯೆ`,
          endTime: r.tithiHour,
        });
        r.festivalNote = r.festivalNote ? `${r.festivalNote}, ಅಮಾವಾಸ್ಯೆ` : "ಅಮಾವಾಸ್ಯೆ";
      }
      if (r.paksha === "Krishna" && r.tithiDisplay === "4") {
        sankashtiList.push({
          isoDate: r.isoDate,
          weekdayKn: r.weekdayKn,
          masaKn: sp.masaKn,
          pakshaKn: sp.pakshaKn,
          tithiDisplay: "4",
          titleKn: `${sp.masaKn} ಸಂಕಷ್ಟಹರ ಚತುರ್ಥಿ`,
          endTime: r.tithiHour,
        });
        r.festivalNote = r.festivalNote ? `${r.festivalNote}, ಸಂಕಷ್ಟಿ` : "ಸಂಕಷ್ಟಿ";
      }
      if (!sp.isAdhika) {
        for (const f of FESTIVAL_RULES) {
          const fk = `${f.masaIdx}|${f.paksha}|${f.tithiDisplay}|${f.titleKn}`;
          if (!usedFestivalKeys.has(fk) && sp.masaIndex === f.masaIdx && r.paksha === f.paksha && r.tithiDisplay === f.tithiDisplay) {
            usedFestivalKeys.add(fk);
            annualFestivals.push({
              isoDate: r.isoDate,
              weekdayKn: r.weekdayKn,
              masaKn: sp.masaKn,
              pakshaKn: sp.pakshaKn,
              tithiDisplay: f.tithiDisplay,
              titleKn: f.titleKn,
              endTime: r.tithiHour,
            });
            r.festivalNote = r.festivalNote ? `${r.festivalNote}, ${f.titleKn}` : f.titleKn;
          }
        }
      }
    }
  }

  // Annual astronomy from existing AstodayaGrahanaEngine (Gokarna/Karnataka observers!)
  // Combine gregStartYear + gregEndYear and filter strictly to [startIso, endIso] for exact Samvatsara coverage
  onProgress?.("Running Astodaya, Grahana, Sankramana & Varsha Bhavishya engines...", 80);
  const annualAstroStart = calculateAnnualAstroReport(gregStartYear, "karnataka");
  const annualAstroEnd = calculateAnnualAstroReport(gregEndYear, "karnataka");
  const inRange = (iso: string) => iso >= startIso && iso <= endIso;
  const dedupePeriods = (arr: AstodayaPeriod[]) => {
    const seen = new Set<string>();
    return arr.filter((p) => {
      const k = `${p.planet}|${p.astaDateStr}|${p.udayaDateStr}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return inRange(p.astaDateStr) || inRange(p.udayaDateStr);
    });
  };
  const allPeriods = dedupePeriods([...annualAstroStart.astodayaPeriods, ...annualAstroEnd.astodayaPeriods]);
  const dedupeEcl = (arr: GrahanaEvent[]) => {
    const seen = new Set<string>();
    return arr.filter((e) => {
      const k = `${e.type}|${e.peakDateStr}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return inRange(e.peakDateStr);
    });
  };
  const samvatsaraEclipses = dedupeEcl([...annualAstroStart.eclipses, ...annualAstroEnd.eclipses]);
  const samvatsaraTransits = [...annualAstroStart.majorTransits, ...annualAstroEnd.majorTransits].filter((t) => inRange(t.dateStr));
  const meshaCrossing = describeCrossing("ಮೇಷ ಸಂಕ್ರಮಣ", findSunSiderealCrossing(0, new Date(Date.UTC(gregStartYear, 3, 14, 0, 0, 0))));
  const ardraCrossing = describeCrossing("ಆರ್ದ್ರಾ ಪ್ರವೇಶ", findSunSiderealCrossing(360 * (5 / 27), new Date(Date.UTC(gregStartYear, 5, 22, 0, 0, 0))));

  const varshaBhavishya = getBaggonaVarshaBhavishyaForYear(shakaYear, true);
  const navanayakagalu = calculateNavanayakagalu(shakaYear);
  const ugadiDayObj = new Date(Date.parse(startIso + "T00:00:00Z"));
  const ugadiWeekdayLordKn = WEEKDAYS_KN[ugadiDayObj.getUTCDay()];

  // Override Raja with exact classical Ugadi weekday lord when using fallback years
  if (navanayakagalu.raja && ![1946, 1947, 1948].includes(shakaYear)) {
    navanayakagalu.raja = {
      ...navanayakagalu.raja,
      lordKn: ugadiWeekdayLordKn,
      phalaKn: `ಚೈತ್ರ ಶುಕ್ಲ ಪ್ರತಿಪದ ${ugadiWeekdayLordKn}ವಾರವಾದ್ದರಿಂದ ಈ ಸಂವತ್ಸರಕ್ಕೆ ${ugadiWeekdayLordKn} ಗ್ರಹವೇ ರಾಜಾಧಿಪತಿ.`,
    };
  }

  // Build exact dynamic page plan
  const pagePlan: BhaggonaBookPayload["pagePlan"] = [];
  const pushPage = (kind: string, titleKn: string, subtitle?: string, spreadIndex?: number, side?: "left" | "right") => {
    pagePlan.push({ pageNo: pagePlan.length + 1, kind, titleKn, subtitle, spreadIndex, side });
  };
  if (sections.cover) pushPage("cover", `ಬಗ್ಗೋಣ ಪಂಚಾಂಗಂ — ಶ್ರೀ ${meta.samvatsaraKn} ಸಂವತ್ಸರ`, `${gregStartYear}–${gregEndYear} · ಶಕ ${shakaYear}`);
  if (sections.tocAndRahuKaal) pushPage("toc", "ಅವತರಣಿಕೆ (ಪರಿವಿಡಿ) ಮತ್ತು ರಾಹು/ಗುಳಿಕ/ಯಮಗಂಡ ಕಾಲ");
  if (sections.adsTempleShrimukhaPlaceholders) pushPage("placeholders", "ಶ್ರೀಮುಖ, ಪ್ರಸ್ತಾವನೆ, ದೇವಸ್ಥಾನ ಉತ್ಸವ & ಜಾಹೀರಾತು ಸ್ಲಾಟ್‌ಗಳು");
  if (sections.samvatsaraNavadhipati) pushPage("navadhipati", "ಯುಗ-ಶಕ-ಅಹರ್ಗಣ & ರಾಜಾದಿ ನವಾಧಿಪತಿಗಳು");
  if (sections.ardraSankramanaAstodayaEclipses) {
    pushPage("astro", "ಮೇಷ ಸಂಕ್ರಮಣ, ಆರ್ದ್ರಾ ಪ್ರವೇಶ & ಗುರು-ಶುಕ್ರ ಅಸ್ತೋದಯ");
    pushPage("eclipses", "ಸೂರ್ಯ-ಚಂದ್ರ ಗ್ರಹಣಗಳು (ಗೋಕರ್ಣ ದೃಶ್ಯ & Archive)");
  }
  if (sections.hunnimeAmavasyeSankashti) pushPage("festivals", "ವಾರ್ಷಿಕ ಹಬ್ಬಗಳು, ಹುಣ್ಣಿಮೆ, ಅಮಾವಾಸ್ಯೆ & ಸಂಕಷ್ಟಿ ಕೋಷ್ಟಕ");
  if (sections.varshaBhavishya) {
    pushPage("varsha_1", "ದ್ವಾದಶ ರಾಶಿ ವರ್ಷಭವಿಷ್ಯ (ಮೇಷ – ಕನ್ಯಾ)");
    pushPage("varsha_2", "ದ್ವಾದಶ ರಾಶಿ ವರ್ಷಭವಿಷ್ಯ (ತುಲಾ – ಮೀನ)");
  }
  if (sections.muhurthaPlaceholder) pushPage("muhurtha_placeholder", "ಮುಹೂರ್ತ ವಿಭಾಗ (ಪ್ರತ್ಯೇಕ ಇನ್‌ಪುಟ್ ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ)");
  if (sections.pakshaSpreads) {
    pakshaSpreads.forEach((sp, idx) => {
      pushPage("paksha_left", `${sp.masaKn} ${sp.pakshaKn} (ಪಂಚಾಂಗ)`, sp.gregorianMonthSpanKn, idx, "left");
      pushPage("paksha_right", `${sp.masaKn} ${sp.pakshaKn} (ಗ್ರಹ-ಲಗ್ನ)`, sp.gregorianMonthSpanKn, idx, "right");
    });
  }
  if (sections.gokarnaLagnaTable) pushPage("lagna_table", "ಗೋಕರ್ಣ ೧೪°೩೨′ ಲಗ್ನಸ್ಪುಟ ಸಾರಣಿ (೦°–೨೯°)");
  if (sections.staticReferences) {
    pushPage("static_kuta", "ಜಾತಕ ಕೂಟ ಸಾರಾವಳಿ & ಅಶೌಚ ನಿರ್ಣಯ");
    pushPage("static_ashoucha", "ಆಶೌಚ ನಿರ್ಣಯ & ವಿಂಶೋತ್ತರೀ ದಶಾ ಸಾರಾಂಶ");
  }

  onProgress?.("Ready!", 100);
  void KN_SAMVATSARAS;
  void TITHI_NAMES_KN;

  return {
    yearKey,
    sourceMode,
    meta,
    gregStartYear,
    gregEndYear,
    startIso,
    endIso,
    totalDays: allRows.length,
    isAdhikaDetected,
    adhikaMasaDetectedKn,
    dataQualityNotes,
    navanayakagalu,
    ugadiWeekdayLordKn,
    ardraPravesha: ardraCrossing,
    meshaSankramana: meshaCrossing,
    astodayaGuru: allPeriods.filter((x) => x.planet === "Jupiter"),
    astodayaShukra: allPeriods.filter((x) => x.planet === "Venus"),
    eclipsesDrik: samvatsaraEclipses,
    eclipsesArchive,
    majorTransits: samvatsaraTransits,
    varshaBhavishya,
    hunnimeList,
    amavasyeList,
    sankashtiList,
    annualFestivals,
    pakshaSpreads,
    gokarnaRashiMana: rashiManaRows,
    ashouchaRules: BAGGONA_ASHOUCHA_RULES_KN,
    dbIndexDoc,
    shraddhaFixesCount,
    rawErrorCellsCount,
    generatedAtIso: new Date().toISOString(),
    pagePlan,
  };
}

/* -------------------------------------------------------------------------- */
/* SVG SOUTH-INDIAN GRAHA CHAKRA (EXACT TRADITIONAL PRESS LAYOUT)             */
/* -------------------------------------------------------------------------- */

export function buildSouthIndianChakraSvg(houses: Record<number, string[]>, centerLines: string[]): string {
  // Grid cell positions [col, row] for 0=Mesha..11=Meena in South Indian chart
  const coords: Record<number, [number, number]> = {
    11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0],
    10: [0, 1],                      3: [3, 1],
    9:  [0, 2],                      4: [3, 2],
    8:  [0, 3], 7: [1, 3], 6: [2, 3], 5: [3, 3],
  };
  const cw = 48;
  const ch = 36;
  const W = cw * 4;
  const H = ch * 4;
  let cells = "";
  for (let r = 0; r < 12; r++) {
    const [cx, cy] = coords[r];
    const items = (houses[r] || []).join(" ");
    cells += `<rect x="${cx * cw}" y="${cy * ch}" width="${cw}" height="${ch}" fill="#fff" stroke="#000" stroke-width="1"/>`;
    cells += `<text x="${cx * cw + 3}" y="${cy * ch + 9}" font-size="6.5" fill="#555">${escapeHtml(RASHIS_SHORT_KN[r])}</text>`;
    cells += `<text x="${cx * cw + cw / 2}" y="${cy * ch + 23}" font-size="9" font-weight="700" text-anchor="middle" fill="#000">${escapeHtml(items)}</text>`;
  }
  const midText = centerLines
    .map((ln, idx) => `<text x="${W / 2}" y="${ch + 20 + idx * 14}" font-size="8.5" font-weight="700" text-anchor="middle" fill="#000">${escapeHtml(ln)}</text>`)
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;border:1.5px solid #000;background:#fff;font-family:'Noto Sans Kannada',sans-serif;">${cells}${midText}</svg>`;
}

/* -------------------------------------------------------------------------- */
/* CSV & JSON EXPORTERS                                                       */
/* -------------------------------------------------------------------------- */

function escapeCsv(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildBookCsv(book: BhaggonaBookPayload): string {
  const hdr = [
    "Date", "Masa", "Paksha", "SolarMasa", "SolarDay", "Weekday",
    "Tithi", "Tithi_GhVi", "Tithi_Upari_GhVi", "Tithi_Hr", "Tithi_Upari_Hr",
    "Ravi_Nax", "Ravi_Pada", "Chandra_Nax", "Chandra_GhVi", "Chandra_Hr",
    "Yoga", "Yoga_GhVi", "Karana", "Karana_GhVi",
    "Visha_GhVi", "Amrita_GhVi", "Diva_GhVi", "Sunrise", "Sunset",
    "Shraddha", "Shraddha_Fixed", "Festival",
    "Sun_NaxPada", "Mars_NaxPada", "Merc_NaxPada", "Jup_NaxPada", "Ven_NaxPada", "Sat_NaxPada", "Rahu_NaxPada",
    "Lagna_1", "Lagna_2", "Lagna_3", "Lagna_4", "Lagna_5", "Lagna_6",
    "Lagna_7", "Lagna_8", "Lagna_9", "Lagna_10", "Lagna_11", "Lagna_12",
  ];
  const lines = [hdr.join(",")];
  for (const sp of book.pakshaSpreads) {
    for (const r of sp.rows) {
      const fmtG = (g: GrahaCellInfo) => `${g.nakshatraKn}-${g.pada}${g.isRetro ? "*" : ""} (${g.rashiKn}) ${g.entryTime}`;
      lines.push([
        r.isoDate, sp.masaKn, sp.pakshaKn, r.solarMasaKn, r.solarDay, r.weekdayKn,
        r.tithiDisplay, r.tithiGhati, r.tithiUpariGhati, r.tithiHour, r.tithiUpariHour,
        r.raviNakshatraKn, r.raviPada, r.chandraNakshatraKn, r.chandraGhati, r.chandraHour,
        r.yogaKn, r.yogaGhati, r.karanaKn, r.karanaGhati,
        r.vishaGhati, r.amritaGhati, r.divaGhati, r.sunrise, r.sunset,
        r.shraddha, r.shraddhaWasFixed ? "YES" : "NO", r.festivalNote,
        fmtG(r.grahas.sun), fmtG(r.grahas.mars), fmtG(r.grahas.mercury),
        fmtG(r.grahas.jupiter), fmtG(r.grahas.venus), fmtG(r.grahas.saturn), fmtG(r.grahas.rahu),
        ...r.lagnaEndings.map((l) => `${l.labelKn} ${l.time}`),
      ].map(escapeCsv).join(","));
    }
  }
  return "\uFEFF" + lines.join("\n"); // UTF-8 BOM for clean Excel Kannada rendering
}

/* -------------------------------------------------------------------------- */
/* VECTOR PRINT HTML GENERATOR (11in × 8.5in US LETTER LANDSCAPE)             */
/* -------------------------------------------------------------------------- */

function escapeHtml(s: string | number | null | undefined): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildPrintableBookHtml(book: BhaggonaBookPayload): string {
  const pagesHtml: string[] = [];

  const wrapPage = (pageNo: number, inner: string, headerRight = "") => `
    <section class="bp-page">
      <div class="bp-frame">
        <div class="bp-pgno">
          <span>${pageNo}</span>
          ${headerRight ? `<span class="bp-hdr-right">${escapeHtml(headerRight)}</span>` : ""}
        </div>
        ${inner}
      </div>
    </section>`;

  for (const p of book.pagePlan) {
    if (p.kind === "cover") {
      pagesHtml.push(wrapPage(p.pageNo, `
        <div class="cover-box">
          <div class="cover-top">॥ ಶ್ರೀ ಕುಲದೇವತಾ ಪ್ರಸನ್ನ ॥</div>
          <div class="cover-sub">ಶ್ರೀ ಶಾಲಿವಾಹನ ಗತಶಕ ${book.meta.shakaYear} · ${book.gregStartYear}–${book.gregEndYear}</div>
          <h1 class="cover-title">ಶ್ರೀ ${escapeHtml(book.meta.samvatsaraKn)} ಸಂವತ್ಸರಸ್ಯ<br/>ಬಗ್ಗೋಣ ಪಂಚಾಂಗಂ</h1>
          <div class="cover-meta">
            <span>ಆವೃತ್ತಿ: ${book.meta.editionNumber}ನೇ ವರ್ಷ</span>
            <span>·</span>
            <span>${book.isAdhikaDetected ? `ಅಧಿಕ ಮಾಸ ಸಹಿತ (${escapeHtml(book.adhikaMasaDetectedKn || "")})` : "೧೨ ಮಾಸಗಳ ಸಾಮಾನ್ಯ ವರ್ಷ"}</span>
            <span>·</span>
            <span>ಗೋಕರ್ಣ (14°32′N, 74°19′E)</span>
          </div>
          <div class="cover-note">
            ಸಂಪಾದನೆ ಮೂಲ: ಗಣಪತಿ ಶಿವರಾಮ ಭಟ್ ಹಿರೇ ಫಾರ್ಮುಲಾ + Baggona Drik Engine (${escapeHtml(book.sourceMode)})<br/>
            ಅವಧಿ: ${book.startIso} ರಿಂದ ${book.endIso} (${book.totalDays} ದಿನಗಳು · ${book.pakshaSpreads.length} ಪಕ್ಷಗಳು)
          </div>
        </div>
      `));
    } else if (p.kind === "toc") {
      const tocRows = book.pagePlan
        .filter((x) => x.kind !== "paksha_right")
        .map((x, idx) => `<tr><td>${idx + 1}</td><td>${escapeHtml(x.titleKn)}</td><td class="num">${x.pageNo}</td></tr>`)
        .join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಅವತರಣಿಕೆ (ಪರಿವಿಡಿ) — ${escapeHtml(book.meta.samvatsaraKn)} ${book.gregStartYear}–${book.gregEndYear}</h2>
        <div class="two-col">
          <table class="tbl"><thead><tr><th>#</th><th>ವಿಷಯ</th><th>ಪುಟ</th></tr></thead><tbody>${tocRows}</tbody></table>
          <div>
            <h3 class="sub-h">ನಿತ್ಯ ರಾಹುಕಾಲ · ಗುಳಿಕಕಾಲ · ಯಮಗಂಡಕಾಲ</h3>
            <table class="tbl">
              <thead><tr><th>ವಾರ</th><th>ರಾಹುಕಾಲ</th><th>ಗುಳಿಕಕಾಲ</th><th>ಯಮಗಂಡ</th></tr></thead>
              <tbody>
                <tr><td>ಭಾನುವಾರ</td><td>4:30–6:00</td><td>3:00–4:30</td><td>12:00–1:30</td></tr>
                <tr><td>ಸೋಮವಾರ</td><td>7:30–9:00</td><td>1:30–3:00</td><td>10:30–12:00</td></tr>
                <tr><td>ಮಂಗಳವಾರ</td><td>3:00–4:30</td><td>12:00–1:30</td><td>9:00–10:30</td></tr>
                <tr><td>ಬುಧವಾರ</td><td>12:00–1:30</td><td>10:30–12:00</td><td>7:30–9:00</td></tr>
                <tr><td>ಗುರುವಾರ</td><td>1:30–3:00</td><td>9:00–10:30</td><td>6:00–7:30</td></tr>
                <tr><td>ಶುಕ್ರವಾರ</td><td>10:30–12:00</td><td>7:30–9:00</td><td>3:00–4:30</td></tr>
                <tr><td>ಶನಿವಾರ</td><td>9:00–10:30</td><td>6:00–7:30</td><td>1:30–3:00</td></tr>
              </tbody>
            </table>
            <div class="note-box">
              <strong>ದತ್ತಾಂಶ ಗುಣಮಟ್ಟದ ಟಿಪ್ಪಣಿ:</strong><br/>
              ${book.dataQualityNotes.map((n) => `• ${escapeHtml(n)}`).join("<br/>")}
            </div>
          </div>
        </div>
      `));
    } else if (p.kind === "placeholders") {
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಪ್ರತ್ಯೇಕ ಇನ್‌ಪುಟ್ ನಿರೀಕ್ಷೆಯಲ್ಲಿರುವ ವಿಭಾಗಗಳು (Ads / Shrimukha / Temple Lists)</h2>
        <div class="two-col">
          <div class="placeholder-box"><h3>ಶ್ರೀಮುಖ (ಕಂಚಿ & ಸ್ವರ್ಣವಲ್ಲೀ)</h3><p>ಪ್ರಸಕ್ತ ಸಂವತ್ಸರದ ಆಶೀರ್ವಾದ ಪತ್ರ / ಸ್ಕ್ಯಾನ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.</p></div>
          <div class="placeholder-box"><h3>ಪ್ರಸ್ತಾವನೆ (ಪುಟ ೯)</h3><p>ಪುರೋಹಿತರ ಪ್ರಸಕ್ತ ವರ್ಷದ ಸಂಪಾದಕೀಯ ಟಿಪ್ಪಣಿ.</p></div>
          <div class="placeholder-box"><h3>ದೇವಸ್ಥಾನ ಉತ್ಸವ ಪಟ್ಟಿಗಳು</h3><p>ಬಂಗಾರಮಕ್ಕಿ, ಸ್ವರ್ಣವಲ್ಲೀ, ಇಡಗುಂಜಿ, ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ, ಚಿತ್ರಾಪುರ ಮಠ, ಮಲೆಮಾವಿನ ಮಠ.</p></div>
          <div class="placeholder-box"><h3>ಜಾಹೀರಾತುಗಳು</h3><p>ಪ್ರಾಯೋಜಕರ ಚಿತ್ರ / ವಿಳಾಸ ವಿವರಗಳು (ಮುದ್ರಣ ಆವೃತ್ತಿಗೆ).</p></div>
        </div>
      `));
    } else if (p.kind === "navadhipati") {
      const nvRows = Object.values(book.navanayakagalu)
        .map((n) => `<tr><td><strong>${escapeHtml(n.titleKn)}</strong></td><td>${escapeHtml(n.lordKn)}</td><td>${escapeHtml(n.phalaKn)}</td></tr>`)
        .join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">॥ ಶ್ರೀ ${escapeHtml(book.meta.samvatsaraKn)} ಸಂವತ್ಸರ ಫಲಂ & ನವಾಧಿಪತಿಗಳು ॥</h2>
        <div class="note-box" style="margin-bottom:8px;">
          ಗತಶಕಾಬ್ದಾ: <strong>${book.meta.shakaYear}</strong> · ಸದ್ಯಶಕಾಬ್ದಾ: <strong>${book.meta.eshyaShakabda}</strong> ·
          ಗತಕಲ್ಯಬ್ದಾ: <strong>${book.meta.gataKalyabda}</strong> · ಸದ್ಯಕಲ್ಯಬ್ದಾ: <strong>${book.meta.eshyaKalyabda}</strong> ·
          ಕಲ್ಪಾದ್ಯಹರ್ಗಣಃ: <strong>${book.meta.kalyadyahargana}</strong> · ಯುಗಾದಿ ವಾರ (ರಾಜ): <strong>${escapeHtml(book.ugadiWeekdayLordKn)}</strong>
        </div>
        <table class="tbl"><thead><tr><th>ಅಧಿಪತಿ</th><th>ಗ್ರಹ</th><th>ಫಲ / ವಿವರಣೆ</th></tr></thead><tbody>${nvRows}</tbody></table>
      `));
    } else if (p.kind === "astro") {
      const fmtAst = (arr: AstodayaPeriod[]) =>
        arr.length === 0
          ? "<tr><td colspan='4'>ಈ ವರ್ಷ ಯಾವುದೇ ಮೌಢ್ಯ ಅವಧಿ ಇಲ್ಲ.</td></tr>"
          : arr.map((a) => `<tr><td>${escapeHtml(a.planet === "Jupiter" ? "ಗುರು" : "ಶುಕ್ರ")}</td><td>${escapeHtml(a.direction.kn || a.direction.en || "")}</td><td>${escapeHtml(a.astaDateStr)}</td><td>${escapeHtml(a.udayaDateStr)}</td></tr>`).join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಮೇಷ ಸಂಕ್ರಮಣ, ಆರ್ದ್ರಾ ಪ್ರವೇಶ & ಗುರು-ಶುಕ್ರ ಅಸ್ತೋದಯ (${book.gregStartYear}–${book.gregEndYear})</h2>
        <div class="two-col">
          <div class="note-box">
            <h3 class="sub-h">ಮೇಷ ಸಂಕ್ರಮಣ</h3>
            ${book.meshaSankramana ? `ದಿನಾಂಕ: <strong>${book.meshaSankramana.isoDate}</strong> (${escapeHtml(book.meshaSankramana.weekdayKn)}ವಾರ)<br/>ಸಮಯ: <strong>${escapeHtml(book.meshaSankramana.timeIst)}</strong><br/>ತಿಥಿ: ${escapeHtml(book.meshaSankramana.tithiText)} · ನಕ್ಷತ್ರ: ${escapeHtml(book.meshaSankramana.nakshatraText)}` : "—"}
          </div>
          <div class="note-box">
            <h3 class="sub-h">ಆರ್ದ್ರಾ ಪ್ರವೇಶ</h3>
            ${book.ardraPravesha ? `ದಿನಾಂಕ: <strong>${book.ardraPravesha.isoDate}</strong> (${escapeHtml(book.ardraPravesha.weekdayKn)}ವಾರ)<br/>ಸಮಯ: <strong>${escapeHtml(book.ardraPravesha.timeIst)}</strong><br/>ತಿಥಿ: ${escapeHtml(book.ardraPravesha.tithiText)} · ನಕ್ಷತ್ರ: ${escapeHtml(book.ardraPravesha.nakshatraText)}` : "—"}
          </div>
        </div>
        <h3 class="sub-h" style="margin-top:8px;">ಗುರು-ಶುಕ್ರ ಮೌಢ್ಯ (ಅಸ್ತೋದಯಕಾಲ — Drik Engine)</h3>
        <table class="tbl"><thead><tr><th>ಗ್ರಹ</th><th>ದಿಕ್ಕು</th><th>ಅಸ್ತ ದಿನಾಂಕ</th><th>ಉದಯ ದಿನಾಂಕ</th></tr></thead><tbody>${fmtAst([...book.astodayaGuru, ...book.astodayaShukra])}</tbody></table>
      `));
    } else if (p.kind === "eclipses") {
      const eclDrikRows = book.eclipsesDrik
        .map((e) => `<tr><td>${e.type === "surya" ? "ಸೂರ್ಯ" : "ಚಂದ್ರ"} (${escapeHtml(e.subTypeLabel.kn || e.subType)})</td><td>${escapeHtml(e.peakDateStr)}</td><td>${escapeHtml(e.peakTimeIst || "—")}</td><td>${escapeHtml(e.visibility.statusBadge.kn || e.visibility.visibilityState)}</td><td>${escapeHtml(e.rashi.kn || "")} / ${escapeHtml(e.nakshatra.kn || "")}</td></tr>`)
        .join("");
      const eclArchRows = book.eclipsesArchive.slice(0, 12)
        .map((r) => `<tr><td>${escapeHtml(r.type || "")}</td><td>${escapeHtml(r.date || "")}</td><td>${escapeHtml(r.timeUT || "")} UT</td><td>${escapeHtml(r.saros || "")}</td></tr>`)
        .join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಸೂರ್ಯ & ಚಂದ್ರ ಗ್ರಹಣಗಳು (${book.gregStartYear}–${book.gregEndYear})</h2>
        <h3 class="sub-h">ಗೋಕರ್ಣ / ಕರ್ನಾಟಕ ದೃಶ್ಯ & ರಾಶಿ-ನಕ್ಷತ್ರ (AstodayaGrahanaEngine)</h3>
        <table class="tbl"><thead><tr><th>ವಿಧ</th><th>ದಿನಾಂಕ</th><th>ಮಧ್ಯ (IST)</th><th>ಗೋಚರತೆ</th><th>ರಾಶಿ / ನಕ್ಷತ್ರ</th></tr></thead><tbody>${eclDrikRows || "<tr><td colspan='5'>ಯಾವುದೇ ಗ್ರಹಣ ಇಲ್ಲ</td></tr>"}</tbody></table>
        <h3 class="sub-h" style="margin-top:10px;">Swiss Ephemeris Archive (gokarna_eclipses)</h3>
        <table class="tbl"><thead><tr><th>ವಿಧ</th><th>ದಿನಾಂಕ</th><th>ಗರಿಷ್ಠ (UT)</th><th>Saros</th></tr></thead><tbody>${eclArchRows || "<tr><td colspan='4'>—</td></tr>"}</tbody></table>
      `));
    } else if (p.kind === "festivals") {
      const fRows = book.annualFestivals
        .map((f) => `<tr><td>${f.isoDate}</td><td>${escapeHtml(f.titleKn)}</td><td>${escapeHtml(f.masaKn)}</td><td>${escapeHtml(f.pakshaKn)}</td><td>${escapeHtml(f.tithiDisplay)}</td><td>${escapeHtml(f.weekdayKn)}</td></tr>`)
        .join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ವಾರ್ಷಿಕ ಹಬ್ಬ-ಹರಿದಿನಗಳು (${book.gregStartYear}–${book.gregEndYear})</h2>
        <table class="tbl compact"><thead><tr><th>ದಿನಾಂಕ</th><th>ಹಬ್ಬ / ವ್ರತ</th><th>ಮಾಸ</th><th>ಪಕ್ಷ</th><th>ತಿಥಿ</th><th>ವಾರ</th></tr></thead><tbody>${fRows}</tbody></table>
      `));
    } else if (p.kind === "varsha_1" || p.kind === "varsha_2") {
      const slice = p.kind === "varsha_1" ? book.varshaBhavishya.rashis.slice(0, 6) : book.varshaBhavishya.rashis.slice(6, 12);
      const cards = slice.map((r) => `
        <div class="rashi-card">
          <div class="rashi-hdr"><strong>${escapeHtml(r.rashiKn)} (${escapeHtml(r.rashiEn)})</strong> · ಆದಾಯ: ${r.aaya} | ವ್ಯಯ: ${r.vyaya} | ರಾಜಪೂಜ್ಯ: ${r.rajapujya} | ಅವಮಾನ: ${r.avamana}</div>
          <p>${escapeHtml(r.bookParagraph1Kn)} ${escapeHtml(r.bookParagraph2Kn)}</p>
        </div>
      `).join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ದ್ವಾದಶ ರಾಶಿ ವರ್ಷಭವಿಷ್ಯ (${p.kind === "varsha_1" ? "ಮೇಷ – ಕನ್ಯಾ" : "ತುಲಾ – ಮೀನ"})</h2>
        <div class="two-col">${cards}</div>
      `));
    } else if (p.kind === "muhurtha_placeholder") {
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಮುಹೂರ್ತ ವಿಭಾಗ (ಚೌಲ, ಅಕ್ಷರಾರಂಭ, ಉಪನಯನ, ವಿವಾಹ, ದೇವ ಪ್ರತಿಷ್ಠಾ)</h2>
        <div class="placeholder-box" style="margin-top:40px;padding:30px;">
          <h3>ಪ್ರತ್ಯೇಕ ಇನ್‌ಪುಟ್ ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ</h3>
          <p>ಬೋಧಾಯನ / ಋಗ್ವೇದಿ / ಯಜುರ್ವೇದಿ ಉಪನಯನ, ವಿವಾಹ, ಚೌಲ, ಅಕ್ಷರಾರಂಭ, ನವಗಾರ ಹಾಗೂ ದೇವ ಪ್ರತಿಷ್ಠಾ ಮುಹೂರ್ತ ನಿಯಮಗಳು ಅಥವಾ ದಿನಾಂಕಗಳನ್ನು ನೀಡಿದ ತಕ್ಷಣ ಈ ಪುಟಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ತುಂಬಲ್ಪಡುತ್ತವೆ.</p>
        </div>
      `));
    } else if (p.kind === "paksha_left" && p.spreadIndex !== undefined) {
      const sp = book.pakshaSpreads[p.spreadIndex];
      const rowsHtml = sp.rows.map((r) => `
        <tr>
          <td>${r.solarDay}</td>
          <td>${escapeHtml(r.weekdayShortKn)}</td>
          <td class="b">${escapeHtml(r.tithiDisplay)}</td>
          <td>${escapeHtml(r.tithiGhati)}</td>
          <td>${escapeHtml(r.tithiHour)}</td>
          <td>${escapeHtml(r.raviNakshatraKn)}-${r.raviPada}</td>
          <td>${escapeHtml(r.chandraNakshatraShortKn)}</td>
          <td>${escapeHtml(r.chandraGhati)}</td>
          <td>${escapeHtml(r.chandraHour)}</td>
          <td>${escapeHtml(r.yogaShortKn)} ${escapeHtml(r.yogaGhati)}</td>
          <td>${escapeHtml(r.karanaShortKn)} ${escapeHtml(r.karanaGhati)}</td>
          <td>${escapeHtml(r.vishaGhati)}</td>
          <td>${escapeHtml(r.amritaGhati)}</td>
          <td>${escapeHtml(r.divaGhati)}</td>
          <td>${escapeHtml(r.sunrise)}</td>
          <td>${escapeHtml(r.sunset)}</td>
          <td class="b">${r.dayOfMonth}</td>
          <td class="left">${escapeHtml(r.shraddha)}${r.festivalNote ? ` · ${escapeHtml(r.festivalNote)}` : ""}</td>
        </tr>`).join("");
      const sphHtml = sp.lastDaySphuta.map((s) => `<tr><td>${escapeHtml(s.planetKn)}</td><td>${escapeHtml(s.rashiKn)}</td><td>${s.deg}°${String(s.min).padStart(2, "0")}′</td><td>${escapeHtml(s.nakshatraKn)}-${s.pada}</td></tr>`).join("");
      const chakraSvg = buildSouthIndianChakraSvg(sp.grahaChakraHouses, [`${sp.masaKn}`, `${sp.pakshaKn}`, `ಅಯನಾಂಶ`, sp.lastDayAyanamsaDms]);
      pagesHtml.push(wrapPage(p.pageNo, `
        <div class="paksha-banner">ಶ್ರೀ ಶಾ ಗತಶಕ ${book.meta.shakaYear} ${escapeHtml(book.meta.samvatsaraKn)} ಸಂವತ್ಸರಸ್ಯ ${escapeHtml(sp.masaKn)} ${escapeHtml(sp.pakshaKn)} (${escapeHtml(sp.rituKn)} ಋತು · ${escapeHtml(sp.gregorianMonthSpanKn)} · ${escapeHtml(sp.ayanaKn)})</div>
        <table class="tbl panch">
          <thead><tr>
            <th>ದಿನ</th><th>ವಾ</th><th>ತಿ</th><th>ಘಂ.ವಿ</th><th>ಗಂ.ನಿ</th><th>ರ.ನ</th>
            <th>ಚ.ನ</th><th>ಘಂ.ವಿ</th><th>ಗಂ.ನಿ</th><th>ಯೋಗ</th><th>ಕರಣ</th>
            <th>ವಿಷ</th><th>ಅಮೃತ</th><th>ದಿ.ಪ್ರ</th><th>ಸೂ.ಉ</th><th>ಸೂ.ಅ</th><th>ತಾ</th><th>ಶ್ರಾದ್ಧ / ವಿಶೇಷ</th>
          </tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="paksha-bottom">
          <div>
            <div class="mini-h">ಕೊನೆಯ ದಿನದ ಸೂರ್ಯೋದಯ ಸ್ಪುಟಗ್ರಹಾಃ (${sp.endIso})</div>
            <table class="tbl micro"><thead><tr><th>ಗ್ರಹ</th><th>ರಾಶಿ</th><th>ಅಂಶ</th><th>ನಕ್ಷತ್ರ</th></tr></thead><tbody>${sphHtml}</tbody></table>
          </div>
          <div>${chakraSvg}</div>
        </div>
      `, sp.masaKn));
    } else if (p.kind === "paksha_right" && p.spreadIndex !== undefined) {
      const sp = book.pakshaSpreads[p.spreadIndex];
      const grRows = sp.rows.map((r) => {
        const c = (g: GrahaCellInfo) => `${escapeHtml(g.nakshatraKn)}-${g.pada}${g.isRetro ? "*" : ""} ${escapeHtml(g.rashiKn)} <span class="dim">${escapeHtml(g.entryTime)}</span>`;
        return `<tr><td class="b">${r.dayOfMonth}</td><td>${c(r.grahas.sun)}</td><td>${c(r.grahas.mars)}</td><td>${c(r.grahas.mercury)}</td><td>${c(r.grahas.jupiter)}</td><td>${c(r.grahas.venus)}</td><td>${c(r.grahas.saturn)}</td><td>${c(r.grahas.rahu)}</td></tr>`;
      }).join("");
      const lagnaRows = sp.rows.map((r) => `<tr><td class="b">${r.dayOfMonth}</td>${r.lagnaEndings.map((l) => `<td>${escapeHtml(l.labelKn)} ${escapeHtml(l.time)}</td>`).join("")}</tr>`).join("");
      const mpRows = sp.rows.slice(0, 16).map((r) => `<tr><td class="b">${r.dayOfMonth}</td>${[0, 1, 2, 3].map((k) => { const m = r.moonPadas[k]; return `<td>${m ? `${escapeHtml(m.nakshatraShortKn)}-${m.pada} (${escapeHtml(m.endTime)})` : ""}</td>`; }).join("")}</tr>`).join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <div class="paksha-banner">${escapeHtml(sp.masaKn)} ${escapeHtml(sp.pakshaKn)} — ನಿತ್ಯ ಗ್ರಹಸ್ಪಷ್ಟ, ದ್ವಾದಶ ಲಗ್ನ ಸಮಾಪ್ತಿ & ಚಂದ್ರ ಚರಣ</div>
        <table class="tbl panch">
          <thead><tr><th>ತಾ</th><th>ರವಿ</th><th>ಕುಜ</th><th>ಬುಧ</th><th>ಗುರು</th><th>ಶುಕ್ರ</th><th>ಶನಿ</th><th>ರಾಹು</th></tr></thead>
          <tbody>${grRows}</tbody>
        </table>
        <div class="mini-h" style="margin-top:6px;">ದಿವಾ & ರಾತ್ರಿ ಲಗ್ನಗಳ ಸಮಾಪ್ತಿ ಕಾಲ (ಗೋಕರ್ಣ ೧೪°೩೨′)</div>
        <table class="tbl micro"><tbody>${lagnaRows}</tbody></table>
        <div class="mini-h" style="margin-top:6px;">ಚಂದ್ರ ನಕ್ಷತ್ರ ಚರಣ ಸಮಾಪ್ತಿ (ಗಂಟೆ:ನಿಮಿಷ)</div>
        <table class="tbl micro"><tbody>${mpRows}</tbody></table>
      `, `${sp.masaKn} ಗ್ರಹ-ಲಗ್ನ`));
    } else if (p.kind === "lagna_table") {
      const lRows = book.gokarnaRashiMana
        .map((r, i) => `<tr><td>${i + 1}</td><td><strong>${escapeHtml(r.rashiKn)}</strong></td><td>${r.ghati}</td><td>${r.vighati}</td><td>${r.totalMinutes} min</td></tr>`)
        .join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಗೋಕರ್ಣ ಅಕ್ಷಾಂಶ ೧೪°೩೨′ ಲಗ್ನಸ್ಪುಟ ರಾಶಿಮಾನ ಸಾರಣಿ (60 Ghatis)</h2>
        <table class="tbl"><thead><tr><th>#</th><th>ರಾಶಿ</th><th>ಘಟಿ</th><th>ವಿಘಟಿ</th><th>ನಿಮಿಷಗಳು</th></tr></thead><tbody>${lRows}</tbody></table>
      `));
    } else if (p.kind === "static_kuta") {
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಜಾತಕ ಕೂಟ ಸಾರಾವಳಿ & ವಿಂಶೋತ್ತರೀ ದಶಾ (120 ವರ್ಷ)</h2>
        <table class="tbl">
          <thead><tr><th>ಗ್ರಹ</th><th>ಕೇತು</th><th>ಶುಕ್ರ</th><th>ರವಿ</th><th>ಚಂದ್ರ</th><th>ಕುಜ</th><th>ರಾಹು</th><th>ಗುರು</th><th>ಶನಿ</th><th>ಬುಧ</th></tr></thead>
          <tbody><tr><td><strong>ವರ್ಷ</strong></td><td>7</td><td>20</td><td>6</td><td>10</td><td>7</td><td>18</td><td>16</td><td>19</td><td>17</td></tr></tbody>
        </table>
        <div class="note-box" style="margin-top:10px;">ದಶಾಕೂಟ / ಅಷ್ಟಕೂಟ (36 ಗುಣ): ವರ್ಣ (1), ವಶ್ಯ (2), ತಾರಾ (3), ಯೋನಿ (4), ಗ್ರಹಮೈತ್ರಿ (5), ಗಣ (6), ಭಕೂಟ (7), ನಾಡಿ (8).</div>
      `));
    } else if (p.kind === "static_ashoucha") {
      const aRows = book.ashouchaRules.slice(0, 12).map((a) => `<tr><td>${a.ruleNumber}</td><td><strong>${escapeHtml(a.categoryKn)}</strong></td><td class="left">${escapeHtml(a.textKn)}</td></tr>`).join("");
      pagesHtml.push(wrapPage(p.pageNo, `
        <h2 class="sec-h">ಆಶೌಚ ನಿರ್ಣಯ (ಜನನ-ಮರಣ ಸೂತಕ ನಿಯಮಗಳು)</h2>
        <table class="tbl compact"><thead><tr><th>#</th><th>ವರ್ಗ</th><th>ನಿಯಮ</th></tr></thead><tbody>${aRows}</tbody></table>
      `));
    }
  }

  return `<!doctype html>
<html lang="kn">
<head>
<meta charset="utf-8"/>
<title>Baggona Panchanga - ${escapeHtml(book.meta.samvatsaraEn)} ${book.gregStartYear}-${book.gregEndYear}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Kannada:wght@400;600;700;800&display=swap" rel="stylesheet"/>
<style>
  @page { size: 11in 8.5in; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #eee; font-family: 'Noto Sans Kannada', sans-serif; color: #000; }
  .bp-page { width: 11in; height: 8.5in; padding: 0.22in; background: #fff; page-break-after: always; break-after: page; overflow: hidden; display: block; }
  .bp-frame { width: 100%; height: 100%; border: 2px solid #000; padding: 10px 12px; position: relative; }
  .bp-pgno { display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 2px; margin-bottom: 6px; }
  .sec-h { font-size: 14px; font-weight: 800; text-align: center; margin: 4px 0 8px; border-bottom: 1.5px solid #000; padding-bottom: 3px; }
  .sub-h { font-size: 11px; font-weight: 700; margin: 6px 0 3px; }
  .mini-h { font-size: 8.5px; font-weight: 700; margin: 3px 0 2px; }
  .paksha-banner { font-size: 10.5px; font-weight: 800; text-align: center; background: #000; color: #fff; padding: 3px 6px; margin-bottom: 4px; }
  table.tbl { width: 100%; border-collapse: collapse; font-size: 8.5px; }
  table.tbl th, table.tbl td { border: 1px solid #333; padding: 2px 3px; text-align: center; vertical-align: middle; }
  table.tbl th { background: #f2f2f2; font-weight: 700; }
  table.tbl td.left { text-align: left; }
  table.tbl td.num { text-align: right; font-weight: 700; }
  table.tbl td.b { font-weight: 700; }
  table.panch { font-size: 7.4px; }
  table.panch th, table.panch td { padding: 2.2px 2px; }
  table.micro { font-size: 6.4px; }
  table.micro th, table.micro td { padding: 1.3px 2px; }
  .dim { color: #444; font-size: 6.5px; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .paksha-bottom { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-top: 8px; }
  .paksha-bottom > div:first-child { flex: 1; }
  .note-box { border: 1px solid #000; padding: 6px 8px; font-size: 8.5px; line-height: 1.45; background: #fafafa; }
  .placeholder-box { border: 1.5px dashed #555; padding: 14px; text-align: center; font-size: 9px; background: #fcfcfc; }
  .rashi-card { border: 1px solid #000; padding: 6px 8px; font-size: 8px; line-height: 1.4; }
  .rashi-hdr { font-weight: 700; border-bottom: 1px solid #bbb; margin-bottom: 3px; padding-bottom: 2px; }
  .cover-box { height: 92%; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; border: 3px double #000; padding: 24px; }
  .cover-top { font-size: 14px; font-weight: 700; margin-bottom: 10px; }
  .cover-sub { font-size: 13px; margin-bottom: 16px; }
  .cover-title { font-size: 32px; font-weight: 800; line-height: 1.35; margin: 10px 0 18px; }
  .cover-meta { font-size: 12px; font-weight: 700; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-bottom: 18px; }
  .cover-note { font-size: 10px; color: #333; line-height: 1.6; }
  @media print { body { background: #fff; } .bp-page { margin: 0; } }
</style>
</head>
<body>
${pagesHtml.join("\n")}
</body>
</html>`;
}
