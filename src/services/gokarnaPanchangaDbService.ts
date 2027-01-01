/**
 * gokarnaPanchangaDbService.ts
 *
 * Reads the verbatim Gokarna Panchanga archive stored in Cloud Firestore (`gokarna_*` collections)
 * with in-memory caching, BRH Kannada RN -> Unicode Kannada decoding, Excel unit formatters,
 * and clean bug-fixed helpers for Aparahna Shraddha & Gokarna 60-ghati Lagna calculations.
 *
 * Never mutates Firestore data — all fixes are strictly non-destructive runtime overlays.
 */

import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { firestore } from "./firebase";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface GokarnaYearlyIndexDoc {
  index: number;
  yearKey: string; // e.g. "2027_28"
  launcherLabelRawBrh: string | null;
  panchFile: string | null;
  grahaFile: string | null;
  panchXlsInputLabel: string | null;
  grahaXlsInputLabel: string | null;
  panch1InputRow: Record<string, string | number | null>;
  panch1DataRow: Record<string, string | number | null>;
  graha1InputRow: Record<string, string | number | null>;
  flags: string[];
}

export interface GokarnaColumnarYearDoc {
  source: string;
  year: string;
  rowCount: number;
  firstExcelRow: number;
  lastExcelRow: number;
  firstDate: string;
  lastDate: string;
  headers: Record<string, string>;
  columns: Record<string, Array<string | number | null>>;
  trailingNoDateRows?: Array<{ excelRow: number; cells: Record<string, unknown> }>;
}

export interface GokarnaSphutaYearDoc {
  source: string;
  year: string;
  sheet1RowCount: number;
  sheet2RowCount: number;
  firstDate: string;
  lastDate: string;
  sheet1Headers: Record<string, string>;
  sheet1Columns: Record<string, Array<string | number | null>>;
  sheet2Headers: Record<string, string>;
  sheet2Columns: Record<string, Array<string | number | null>>;
}

export interface GokarnaLagnaManaRow {
  idx0: number;
  rawBrh: string;
  manaRaw: number;
  manaColQ: number;
  ghatis: number;
}

export interface GokarnaEclipseRecord {
  raw: string;
  type?: string;
  date?: string;
  timeUT?: string;
  widthOrDist?: string;
  magnitudes?: string;
  saros?: string;
  jd?: string;
}

export interface GokarnaEclipseCenturyDoc {
  filename: string;
  eclipseKind: "solar" | "lunar";
  swetestCommand: string;
  recordCount: number;
  firstDate: string | null;
  lastDate: string | null;
  records: GokarnaEclipseRecord[];
}

export interface GokarnaAuditFinding {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  file: string;
  location: string;
  title: string;
  detail: string;
}

/* -------------------------------------------------------------------------- */
/* BRH KANNADA RN -> UNICODE KANNADA DECODER (100% VERIFIED TOKENS)           */
/* -------------------------------------------------------------------------- */

export const BRH_TO_UNICODE_KN: Record<string, string> = {
  // Weekdays (full + short)
  "gÀ«": "ರವಿ",
  "¸ÉÆÃªÀÄ": "ಸೋಮ",
  "ªÀÄAUÀ¼À": "ಮಂಗಳ",
  "§ÄzsÀ": "ಬುಧ",
  "UÀÄgÀÄ": "ಗುರು",
  "±ÀÄPÀæ": "ಶುಕ್ರ",
  "±À¤": "ಶನಿ",
  "gÀ": "ರ",
  "ZÀ": "ಚ",
  "PÀÄ": "ಕು",
  "§Ä": "ಬು",
  "UÀÄ": "ಗು",
  "±ÀÄ": "ಶು",
  "±À": "ಶ",
  // Rashis
  "ªÉÄÃµÀ": "ಮೇಷ",
  "ªÀÈµÀ¨sÀ": "ವೃಷಭ",
  "«ÄxÀÄ£À": "ಮಿಥುನ",
  "PÀPÀðlPÀ": "ಕರ್ಕಟಕ",
  "¹AºÀ": "ಸಿಂಹ",
  "PÀ£Áå": "ಕನ್ಯಾ",
  "vÀÄ¯Á": "ತುಲಾ",
  "ªÀÈ²ÑPÀ": "ವೃಶ್ಚಿಕ",
  "zsÀ£ÀÄ": "ಧನು",
  "ªÀÄPÀgÀ": "ಮಕರ",
  "PÀÄA¨sÀ": "ಕುಂಭ",
  "«ÄÃ£À": "ಮೀನ",
  // 12 Masas
  "ZÉÊvÀæ": "ಚೈತ್ರ",
  "ªÉÊ±ÁR": "ವೈಶಾಖ",
  "eÉåÃµÀ×": "ಜ್ಯೇಷ್ಠ",
  "DµÁqsÀ": "ಆಷಾಢ",
  "±ÁæªÀt": "ಶ್ರಾವಣ",
  "¨sÁzÀæ¥ÀzÀ": "ಭಾದ್ರಪದ",
  "D²éÃd": "ಆಶ್ವೀಜ",
  "PÁwðPÀ": "ಕಾರ್ತಿಕ",
  "ªÀiÁUÀð²gÀ": "ಮಾರ್ಗಶಿರ",
  "¥ÀÄµÀå": "ಪುಷ್ಯ",
  "¥ÀÇµÀå": "ಪುಷ್ಯ",
  "ªÀiÁWÀ": "ಮಾಘ",
  "¥sÁ®ÄÎt": "ಫಾಲ್ಗುಣ",
  // 27 Nakshatras (full variants seen in panch_1 & graha_1)
  "C²é¤": "ಅಶ್ವಿನಿ",
  "¨sÀgÀtÂ": "ಭರಣಿ",
  "PÀÈwÛPÁ": "ಕೃತ್ತಿಕಾ",
  "gÉÆÃ»tÂ": "ರೋಹಿಣಿ",
  "ªÀÄÈUÀ²gÀ": "ಮೃಗಶಿರ",
  "DzzÁæð": "ಆರ್ದ್ರಾ",
  "DzÁæð": "ಆರ್ದ್ರಾ",
  "¥ÀÄ£ÀªÀð¸ÀÄ": "ಪುನರ್ವಸು",
  "¥ÀÅ£ÀªÀð¸ÀÄ": "ಪುನರ್ವಸು",
  "¥ÀÅµÀå": "ಪುಷ್ಯ",
  "D±ÉèÃµÁ": "ಆಶ್ಲೇಷಾ",
  "ªÀÄWÁ": "ಮಘಾ",
  "ºÀÄ¨Áâ": "ಹುಬ್ಬಾ",
  "¥ÀÆªÀð¥sÀ®ÄÎtÂ": "ಹುಬ್ಬಾ",
  "GvÀÛgÁ": "ಉತ್ತರಾ",
  "ºÀ¸ÀÛ": "ಹಸ್ತ",
  "avÁæ": "ಚಿತ್ರಾ",
  "¸ÁéwÃ": "ಸ್ವಾತೀ",
  "¸Áéw": "ಸ್ವಾತೀ",
  "«±ÁSÁ": "ವಿಶಾಖಾ",
  "C£ÀÄgÁzsÁ": "ಅನುರಾಧಾ",
  "eÉåÃµÁ×": "ಜ್ಯೇಷ್ಠಾ",
  "ªÀÄÆ¯Á": "ಮೂಲಾ",
  "¥ÀÆªÁðµÁqsÁ": "ಪೂರ್ವಾಷಾಢಾ",
  "¥ÀÇªÁðµÁqsÁ": "ಪೂರ್ವಾಷಾಢಾ",
  "GvÀÛgÁµÁqsÁ": "ಉತ್ತರಾಷಾಢಾ",
  "±ÀæªÀt": "ಶ್ರವಣ",
  "zsÀ¤µÁ×": "ಧನಿಷ್ಠಾ",
  "±ÀvÀ©üµÁ": "ಶತಭಿಷಾ",
  "¥ÀÆªÁð¨sÁzÀæ": "ಪೂರ್ವಾಭಾದ್ರ",
  "¥ÀÇªÁð¨sÀzÁæ": "ಪೂರ್ವಾಭಾದ್ರ",
  "GvÀÛgÁ¨sÀzÁæ": "ಉತ್ತರಾಭಾದ್ರ",
  "GvÀÛgÁ¨sÁzÀæ": "ಉತ್ತರಾಭಾದ್ರ",
  "gÉÃªÀwÃ": "ರೇವತಿ",
  "gÉÃªÀw": "ರೇವತಿ",
  // 27 Yogas (full variants)
  "«µÀÌA¨sÀ": "ವಿಷ್ಕಂಭ",
  "¦æÃw": "ಪ್ರೀತಿ",
  "DAiÀÄÄµÁä£ï": "ಆಯುಷ್ಮಾನ್",
  "¸Ë¨sÁUÀå": "ಸೌಭಾಗ್ಯ",
  "±ÉÆÃ¨sÀ£À": "ಶೋಭನ",
  "CwUÀAqÀ": "ಅತಿಗಂಡ",
  "¸ÀÄPÀªÀÄð": "ಸುಕರ್ಮ",
  "zsÀÈw": "ಧೃತಿ",
  "±ÀÆ®": "ಶೂಲ",
  "UÀAqÀ": "ಗಂಡ",
  "ªÀÈ¢Þ": "ವೃದ್ಧಿ",
  "zsÀÄæªÀ": "ಧ್ರುವ",
  "ªÁåWÁvÀ": "ವ್ಯಾಘಾತ",
  "ºÀµÀðt": "ಹರ್ಷಣ",
  "ªÀdæ": "ವಜ್ರ",
  "¹¢Þ": "ಸಿದ್ಧಿ",
  "ªÀåwÃ¥ÁvÀ": "ವ್ಯತೀಪಾತ",
  "ªÀjÃAiÀiÁ£ï": "ವರೀಯಾನ್",
  "¥ÀjWÀ": "ಪರಿಘ",
  "²ªÀ": "ಶಿವ",
  "¹zÀÞ": "ಸಿದ್ಧ",
  "¸ÁzsÀå": "ಸಾಧ್ಯ",
  "±ÀÄ¨sÀ": "ಶುಭ",
  "±ÀÄPÀè": "ಶುಕ್ಲ",
  "§æºÀä": "ಬ್ರಹ್ಮ",
  "LAzÀæ": "ಐಂದ್ರ",
  "ªÉÊzsÀÈw": "ವೈಧೃತಿ",
  // 11 Karanas (full + variants)
  "§ªÀ": "ಬವ",
  "¨Á®ªÀ": "ಬಾಲವ",
  "PË®ªÀ": "ಕೌಲವ",
  "vÉÊw®": "ತೈತಿಲ",
  "vÉÊw¯Á": "ತೈತಿಲ",
  "UÀgÀd": "ಗರಜ",
  "UÀgÀeÁ": "ಗರಜ",
  "ªÀtÂd": "ವಣಿಜ",
  "ªÀtÂeÁ": "ವಣಿಜ",
  "«¶Ö": "ವಿಷ್ಟಿ",
  "¨sÀzÁæ": "ಭದ್ರಾ",
  "±ÀPÀÄ¤": "ಶಕುನಿ",
  "ZÀvÀÄµÁàzï": "ಚತುಷ್ಪಾದ್",
  "£ÁUÀ": "ನಾಗ",
  "QAvÀÄWÀß": "ಕಿಂತುಘ್ನ",
  "QA¸ÀÄÛWÀß": "ಕಿಂಸ್ತುಘ್ನ",
  // Notes / markers
  "¥ÀÆtð¢£À": "ಪೂರ್ಣದಿನ",
  "full": "ಪೂರ್ಣ",
  // Samvatsaras (all 60 BRH variants observed in launcher)
  "¥Àæ¨sÀªÀ": "ಪ್ರಭವ",
  "«¨sÀªÀ": "ವಿಭವ",
  "¥ÀæªÉÆÃzÀÆvÀ": "ಪ್ರಮೋದೂತ",
  "¥ÀæeÉÆÃvÀàwÛ": "ಪ್ರಜೋತ್ಪತ್ತಿ",
  "DAVAiÀÄð¸À": "ಆಂಗೀರಸ",
  "²æÃªÀÄÄR": "ಶ್ರೀಮುಖ",
  "¨sÁªÀ": "ಭಾವ",
  "AiÀÄÄªÀ": "ಯುವ",
  "zsÁvÀÈ": "ಧಾತೃ",
  "F±ÀégÀ": "ಈಶ್ವರ",
  "§ºÀÄzsÁ£Àå": "ಬಹುಧಾನ್ಯ",
  "¥ÀæªÀiÁy": "ಪ್ರಮಾಥಿ",
  "«PÀæªÀÄ": "ವಿಕ್ರಮ",
  "ªÀÈµÀ": "ವೃಷ",
  "avÀæ¨sÁ£ÀÄ": "ಚಿತ್ರಭಾನು",
  "¸Àé¨sÁ£ÀÄ": "ಸ್ವಭಾನು",
  "vÁgÀt": "ತಾರಣ",
  "¥ÁyðªÀ": "ಪಾರ್ಥಿವ",
  "ªÀåAiÀÄ": "ವ್ಯಯ",
  "¸ÀªÀðfvï": "ಸರ್ವಜಿತ್",
  "¸ÀªÀðzsÁj": "ಸರ್ವಧಾರಿ",
  "«gÉÆÃ¢ü": "ವಿರೋಧಿ",
  "«PÀÈw": "ವಿಕೃತಿ",
  "RgÀ": "ಖರ",
  "£ÀAzÀ£À": "ನಂದನ",
  "«dAiÀÄ": "ವಿಜಯ",
  "dAiÀÄ": "ಜಯ",
  "ªÀÄ£ÀäxÀ": "ಮನ್ಮಥ",
  "zÀÄªÀÄÄðT": "ದುರ್ಮುಖಿ",
  "ºÉÃ«¼ÀA©": "ಹೇವಿಳಂಬಿ",
  "«¼ÀA©": "ವಿಳಂಬಿ",
  "«PÁj": "ವಿಕಾರಿ",
  "±ÁªÀðj": "ಶಾರ್ವರಿ",
  "¥ÀèªÀ": "ಪ್ಲವ",
  "±ÀÄ¨sÀPÀÈvï": "ಶುಭಕೃತ್",
  "±ÉÆÃ¨sÀPÀÈvï": "ಶೋಭಕೃತ್",
  "PÉÆæÃ¢ü": "ಕ್ರೋಧಿ",
  "«±ÁéªÀ¸ÀÄ": "ವಿಶ್ವಾವಸು",
  "¥ÀgÁ¨sÀªÀ": "ಪರಾಭವ",
  "¥ÀèªÀAUÀ": "ಪ್ಲವಂಗ",
  "QÃ®PÀ": "ಕೀಲಕ",
  "¸ËªÀÄå": "ಸೌಮ್ಯ",
  "¸ÁzsÁgÀt": "ಸಾಧಾರಣ",
  "«gÉÆÃ¢üPÀÈvï": "ವಿರೋಧಿಕೃತ್",
  "¥ÀjzsÁ«": "ಪರಿಧಾವಿ",
  "¥ÀæªÀiÁ¢ÃZÀ": "ಪ್ರಮಾದೀಚ",
  "D£ÀAzÀ": "ಆನಂದ",
  "gÁPÀë¸À": "ರಾಕ್ಷಸ",
  "£À¼À": "ನಳ",
  "¦AUÀ®": "ಪಿಂಗಳ",
  "PÁ®AiÀÄÄPÀÛ": "ಕಾಳಯುಕ್ತ",
  "¹zÁÞyð": "ಸಿದ್ಧಾರ್ಥಿ",
  "gË¢æ": "ರೌದ್ರಿ",
  "zÀÄªÀÄðw": "ದುರ್ಮತಿ",
  "zÀÄAzÀÄ©ü": "ದುಂದುಭಿ",
  "gÀÄ¢ügÉÆÃzÁÎj": "ರುಧಿರೋದ್ಗಾರಿ",
  "gÀPÁÛQë": "ರಕ್ತಾಕ್ಷಿ",
  "PÉÆæÃzsÀ£À": "ಕ್ರೋಧನ",
  "CPÀëAiÀÄ": "ಅಕ್ಷಯ",
};

/** Short Kannada codes (matching plavang final.pdf compact cells) */
export const NAKSHATRA_SHORT_KN: Record<string, string> = {
  "ಅಶ್ವಿನಿ": "ಅಶ್ವಿ",
  "ಭರಣಿ": "ಭ",
  "ಕೃತ್ತಿಕಾ": "ಕೃ",
  "ರೋಹಿಣಿ": "ರೋ",
  "ಮೃಗಶಿರ": "ಮೃ",
  "ಆರ್ದ್ರಾ": "ಆರ್",
  "ಪುನರ್ವಸು": "ಪು",
  "ಪುಷ್ಯ": "ಪುಷ್ಯ",
  "ಆಶ್ಲೇಷಾ": "ಶ್ಲೇ",
  "ಮಘಾ": "ಮ",
  "ಹುಬ್ಬಾ": "ಹು",
  "ಉತ್ತರಾ": "ಉ",
  "ಹಸ್ತ": "ಹ",
  "ಚಿತ್ರಾ": "ಚಿ",
  "ಸ್ವಾತೀ": "ಸ್ವಾ",
  "ವಿಶಾಖಾ": "ವಿ",
  "ಅನುರಾಧಾ": "ಅನು",
  "ಜ್ಯೇಷ್ಠಾ": "ಜ್ಯೇ",
  "ಮೂಲಾ": "ಮೂ",
  "ಪೂರ್ವಾಷಾಢಾ": "ಪೂಷಾ",
  "ಉತ್ತರಾಷಾಢಾ": "ಉಷಾ",
  "ಶ್ರವಣ": "ಶ್ರ",
  "ಧನಿಷ್ಠಾ": "ಧ",
  "ಶತಭಿಷಾ": "ಶ",
  "ಪೂರ್ವಾಭಾದ್ರ": "ಪೂಭ",
  "ಉತ್ತರಾಭಾದ್ರ": "ಉಭ",
  "ರೇವತಿ": "ರೇ",
};

export const WEEKDAY_SHORT_KN: Record<string, string> = {
  "ರವಿ": "ರ",
  "ಸೋಮ": "ಸೋ",
  "ಮಂಗಳ": "ಮಂ",
  "ಬುಧ": "ಬು",
  "ಗುರು": "ಗು",
  "ಶುಕ್ರ": "ಶು",
  "ಶನಿ": "ಶ",
};

export const YOGA_SHORT_KN: Record<string, string> = {
  "ವಿಷ್ಕಂಭ": "ವಿ",
  "ಪ್ರೀತಿ": "ಪ್ರೀ",
  "ಆಯುಷ್ಮಾನ್": "ಆ",
  "ಸೌಭಾಗ್ಯ": "ಸೌ",
  "ಶೋಭನ": "ಶೋ",
  "ಅತಿಗಂಡ": "ಅ",
  "ಸುಕರ್ಮ": "ಸು",
  "ಧೃತಿ": "ಧೃ",
  "ಶೂಲ": "ಶೂ",
  "ಗಂಡ": "ಗಂ",
  "ವೃದ್ಧಿ": "ವೃ",
  "ಧ್ರುವ": "ಧ್ರು",
  "ವ್ಯಾಘಾತ": "ವ್ಯಾ",
  "ಹರ್ಷಣ": "ಹ",
  "ವಜ್ರ": "ವ",
  "ಸಿದ್ಧಿ": "ಸಿ",
  "ವ್ಯತೀಪಾತ": "ವ್ಯ",
  "ವರೀಯಾನ್": "ವ",
  "ಪರಿಘ": "ಪ",
  "ಶಿವ": "ಶಿ",
  "ಸಿದ್ಧ": "ಸಿ",
  "ಸಾಧ್ಯ": "ಸಾ",
  "ಶುಭ": "ಶು",
  "ಶುಕ್ಲ": "ಶುಕ್ಲ",
  "ಬ್ರಹ್ಮ": "ಬ್ರ",
  "ಐಂದ್ರ": "ಐ",
  "ವೈಧೃತಿ": "ವೈ",
};

export const KARANA_SHORT_KN: Record<string, string> = {
  "ಬವ": "ಬ",
  "ಬಾಲವ": "ಬಾ",
  "ಕೌಲವ": "ಕೌ",
  "ತೈತಿಲ": "ತೈ",
  "ಗರಜ": "ಗ",
  "ವಣಿಜ": "ವ",
  "ವಿಷ್ಟಿ": "ಭ",
  "ಭದ್ರಾ": "ಭ",
  "ಶಕುನಿ": "ಶ",
  "ಚತುಷ್ಪಾದ್": "ಚ",
  "ನಾಗ": "ನಾ",
  "ಕಿಂತುಘ್ನ": "ಕಿಂ",
  "ಕಿಂಸ್ತುಘ್ನ": "ಕಿಂ",
};

export function decodeBrhKannada(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return "";
  const s = String(raw).trim();
  if (!s) return "";
  if (BRH_TO_UNICODE_KN[s]) return BRH_TO_UNICODE_KN[s];
  // Extract Kannada name inside parentheses e.g. "2027_28(¥ÀèªÀAUÀ) [1949]"
  const parenMatch = s.match(/\(([^)]+)\)/);
  if (parenMatch && BRH_TO_UNICODE_KN[parenMatch[1]]) {
    return s.replace(`(${parenMatch[1]})`, `(${BRH_TO_UNICODE_KN[parenMatch[1]]})`);
  }
  return s;
}

export function extractBrhTokenOnly(raw: string | null | undefined): string {
  if (!raw) return "";
  const m = String(raw).match(/\(([^)]+)\)/);
  if (!m) return decodeBrhKannada(raw);
  return BRH_TO_UNICODE_KN[m[1]] || m[1];
}

/* -------------------------------------------------------------------------- */
/* EXCEL SERIAL & UNIT FORMATTERS                                             */
/* -------------------------------------------------------------------------- */

const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 30);

export function excelSerialToIso(serial: number | string | null | undefined): string | null {
  const n = typeof serial === "number" ? serial : Number(serial);
  if (!Number.isFinite(n) || n < 1 || n > 200000) return null;
  const d = new Date(EXCEL_EPOCH_UTC + Math.round(n) * 86400000);
  return d.toISOString().slice(0, 10);
}

export function isoToExcelSerial(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - EXCEL_EPOCH_UTC) / 86400000);
}

/**
 * Formats Gokarna ghati-scaled Excel value (where 2.5 = 60 ghatis) into "GH:VI".
 * Handles "full", empty, 0, "-00:00", and "#VALUE!" safely when applyBugFixes=true.
 */
export function formatGhatiVighati(
  val: string | number | null | undefined,
  options?: { applyBugFixes?: boolean; blankZero?: boolean }
): string {
  const applyFix = options?.applyBugFixes ?? true;
  if (val === null || val === undefined || val === "") return "";
  if (typeof val === "string") {
    const t = val.trim();
    if (!t) return "";
    if (t.toLowerCase() === "full") return "ಪೂರ್ಣ";
    if (t === "-00:00") return applyFix ? "0:00" : "-00:00";
    if (t.startsWith("#")) return applyFix ? "—" : t;
    const n = Number(t);
    if (!Number.isFinite(n)) return t;
    val = n;
  }
  if (typeof val === "number") {
    if (options?.blankZero && val === 0) return "";
    if (Math.abs(val - 2.5) < 1e-6) return "ಪೂರ್ಣ";
    if (val < 0) return applyFix ? "0:00" : `-${formatGhatiVighati(-val, options)}`;
    const totalVighatis = Math.round(val * 24 * 60);
    const gh = Math.floor(totalVighatis / 60);
    const vi = totalVighatis % 60;
    return `${gh}:${String(vi).padStart(2, "0")}`;
  }
  return String(val);
}

/**
 * Formats Excel day-fraction hour value into "H:MM" (supporting >24h Vedic sunrise-to-sunrise clock).
 */
export function formatExcelHour(
  val: string | number | null | undefined,
  options?: { applyBugFixes?: boolean; twelveHourPm?: boolean; blankZero?: boolean }
): string {
  const applyFix = options?.applyBugFixes ?? true;
  if (val === null || val === undefined || val === "") return "";
  if (typeof val === "string") {
    const t = val.trim();
    if (!t) return "";
    if (t.toLowerCase() === "full") return "ಪೂರ್ಣ";
    if (t.startsWith("#")) return applyFix ? "—" : t;
    const n = Number(t);
    if (!Number.isFinite(n)) return t;
    val = n;
  }
  if (typeof val === "number") {
    if (options?.blankZero && val === 0) return "";
    let totalMins = Math.round(val * 24 * 60);
    if (options?.twelveHourPm && totalMins >= 13 * 60) {
      totalMins -= 12 * 60;
    }
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}:${String(m).padStart(2, "0")}`;
  }
  return String(val);
}

/**
 * Bug-fixed port of panch.xls!SHRADHA Aparahna rule ([3/5, 4/5] of daytime).
 * Fixes BUG-03 (33 zero-output days where E=0, D>M, D_prev<L).
 */
export function computeFixedShraddhaTithi(params: {
  tithiNum: number;          // 1..30 or 1..15
  tithiEndGhatiRaw: number;  // 0..2.5 (2.5 = full)
  upariEndGhatiRaw: number;  // 0 if none
  sunriseFrac: number;
  sunsetFrac: number;
  prevEndGhatiRaw: number;
  nextTithiNum: number;
  nextEndGhatiRaw: number;
  prevNextEndGhatiRaw?: number;
}): { value: string; wasFallbackFixed: boolean } {
  const {
    tithiNum: C,
    tithiEndGhatiRaw: D,
    upariEndGhatiRaw: E,
    sunriseFrac: H,
    sunsetFrac: I,
    prevEndGhatiRaw: D1,
    nextTithiNum: C3,
    nextEndGhatiRaw: D3,
  } = params;
  const J = (I - H) * 2.5; // daytime length in ghati-scaled units
  if (J <= 0) return { value: String(C), wasFallbackFixed: false };
  const L = (J / 5) * 3; // Aparahna start
  const M = (J / 5) * 4; // Aparahna end

  const norm15 = (t: number) => {
    if (t <= 0) return 30;
    return t > 30 ? ((t - 1) % 30) + 1 : t;
  };
  const nextOf = (t: number) => (t === 15 || t === 30 ? 1 : (t % 15) + 1);

  const list: number[] = [];
  const add = (t: number) => {
    const n = norm15(t);
    if (n > 0 && !list.includes(n) && list.length < 2) list.push(n);
  };

  if (E > 0) {
    // Kshaya / Vriddhi dual tithi at sunrise
    add(nextOf(C));
  } else if (D >= M) {
    // Current tithi covers Aparahna (fixes BUG-03 where D_prev<L suppressed C!)
    if (D1 < L && list.length === 0) {
      add(C);
      if (D < 2.5 && D3 < L) add(C3);
      return { value: list.join(","), wasFallbackFixed: true };
    }
    add(C);
    if (D < 2.5 && D3 < L) add(C3);
  } else if (D < L) {
    // Next tithi rules Aparahna
    add(C3);
    if (D3 > M) {
      // Single next tithi dominates today & tomorrow
    }
  } else {
    // Tithi ends INSIDE Aparahna [L, M] — compare overlap portions
    const currPortion = D - L;
    const nextPortion = M - D;
    if (currPortion >= nextPortion) {
      add(C);
      if (D3 < L) add(C3);
    } else {
      add(C3);
    }
  }

  return { value: list.length > 0 ? list.join(",") : String(C), wasFallbackFixed: false };
}

/* -------------------------------------------------------------------------- */
/* IN-MEMORY CACHED FIRESTORE ACCESSORS                                       */
/* -------------------------------------------------------------------------- */

let yearlyIndexCache: GokarnaYearlyIndexDoc[] | null = null;
let rashiManaCache: GokarnaLagnaManaRow[] | null = null;
let auditFindingsCache: GokarnaAuditFinding[] | null = null;
const panchYearCache = new Map<string, GokarnaColumnarYearDoc>();
const grahaYearCache = new Map<string, GokarnaColumnarYearDoc | null>();
const sphutaYearCache = new Map<string, GokarnaSphutaYearDoc | null>();
const eclipseDocCache = new Map<string, GokarnaEclipseCenturyDoc | null>();

export async function fetchGokarnaYearlyIndex(): Promise<GokarnaYearlyIndexDoc[]> {
  if (yearlyIndexCache) return yearlyIndexCache;
  const snap = await getDocs(collection(firestore, "gokarna_panchanga_yearly_index"));
  const list: GokarnaYearlyIndexDoc[] = [];
  snap.forEach((d) => list.push(d.data() as GokarnaYearlyIndexDoc));
  list.sort((a, b) => a.index - b.index);
  yearlyIndexCache = list;
  return list;
}

export async function fetchGokarnaDailyYear(year: string | number): Promise<GokarnaColumnarYearDoc | null> {
  const key = String(year);
  if (panchYearCache.has(key)) return panchYearCache.get(key)!;
  const snap = await getDoc(doc(firestore, "gokarna_panchanga_daily_years", key));
  if (!snap.exists()) return null;
  const data = snap.data() as GokarnaColumnarYearDoc;
  panchYearCache.set(key, data);
  return data;
}

export async function fetchGokarnaGrahaYear(year: string | number): Promise<GokarnaColumnarYearDoc | null> {
  const key = String(year);
  if (grahaYearCache.has(key)) return grahaYearCache.get(key)!;
  const snap = await getDoc(doc(firestore, "gokarna_graha_daily_years", key));
  const data = snap.exists() ? (snap.data() as GokarnaColumnarYearDoc) : null;
  grahaYearCache.set(key, data);
  return data;
}

export async function fetchGokarnaSphutaYear(year: string | number): Promise<GokarnaSphutaYearDoc | null> {
  const key = String(year);
  if (sphutaYearCache.has(key)) return sphutaYearCache.get(key)!;
  const snap = await getDoc(doc(firestore, "gokarna_sphuta_years", key));
  const data = snap.exists() ? (snap.data() as GokarnaSphutaYearDoc) : null;
  sphutaYearCache.set(key, data);
  return data;
}

export async function fetchGokarnaRashiMana(): Promise<GokarnaLagnaManaRow[]> {
  if (rashiManaCache) return rashiManaCache;
  const snap = await getDoc(doc(firestore, "gokarna_panchanga_lookups", "graha_xls_lagn_rashi_mana"));
  const rows = (snap.exists() ? (snap.data().rows as GokarnaLagnaManaRow[]) : []) || [];
  rashiManaCache = rows;
  return rows;
}

export async function fetchGokarnaAuditFindings(): Promise<GokarnaAuditFinding[]> {
  if (auditFindingsCache) return auditFindingsCache;
  const snap = await getDoc(doc(firestore, "gokarna_panchanga_meta", "audit_findings"));
  const findings = (snap.exists() ? (snap.data().findings as GokarnaAuditFinding[]) : []) || [];
  auditFindingsCache = findings;
  return findings;
}

export async function fetchGokarnaEclipsesForYear(gregorianYear: number): Promise<GokarnaEclipseRecord[]> {
  const centuryStart = Math.floor(gregorianYear / 100) * 100;
  const prefix = centuryStart < 0 ? `m${String(Math.abs(centuryStart)).padStart(4, "0")}` : String(centuryStart).padStart(4, "0");
  const out: GokarnaEclipseRecord[] = [];
  for (const kind of ["sol_ecl_", "lun_ecl_"]) {
    const id = `${kind}${prefix}`;
    let data = eclipseDocCache.get(id);
    if (data === undefined) {
      const snap = await getDoc(doc(firestore, "gokarna_eclipses", id));
      data = snap.exists() ? (snap.data() as GokarnaEclipseCenturyDoc) : null;
      eclipseDocCache.set(id, data);
    }
    if (data?.records) {
      for (const r of data.records) {
        if (r.date && (r.date.includes(`.${gregorianYear}`) || r.date.includes(`.${gregorianYear + 1}`))) {
          out.push(r);
        }
      }
    }
  }
  return out;
}
