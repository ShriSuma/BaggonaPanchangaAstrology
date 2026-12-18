import { PlanetName, type AyanamsaModel, type KundliOutput } from "../core/AstroTypes";
import { calculateKundli } from "../core/KundliEngine";
import { getTransitsForDate } from "../core/BaggonaPredictionEngine";
import { findPratyantardashaAtAge } from "../core/DashaBhuktiEngine";
import { getSamvatsaraMetadata } from "../core/BaggonaUniversalBookEngine";
import { ageDecimalYearsAt } from "../core/birthTime";
import type { AstrologyDataJSON } from "../comic/schemas";
import {
  GRAHA_7L,
  NAKSHATRA_7L,
  RASHI_7L,
  normalizeSevenLang,
  pick7,
  type SevenLang,
} from "../services/sampoornaMaster25Locale7L";
export {
  NAKSHATRA_SACRED_TREES_27_7L,
  NAVAGRAHA_BEEJA_MANTRAS_7L,
  BANNED_FEAR_TERMS_RX,
  countFearMongeringTerms,
  sanitizeFearMongeringText,
  getVerifiedNakshatraTree,
} from "./sacredTables7L";
import { NAVAGRAHA_BEEJA_MANTRAS_7L, sanitizeFearMongeringText } from "./sacredTables7L";

export function getVerifiedBeejaMantra(planetKey: string, lang: SevenLang): string {
  const canonical = normalizeCanonicalPlanetKey(planetKey) || "Jupiter";
  const row = NAVAGRAHA_BEEJA_MANTRAS_7L[canonical] || NAVAGRAHA_BEEJA_MANTRAS_7L.Jupiter!;
  return row[lang] || row.en;
}

export interface NatalHousePlacementLock {
  planetKey: PlanetName;
  localizedPlanet: string;
  rashiIndex: number;
  localizedRashi: string;
  natalHouseFromLagna: number;
  isRetrograde: boolean;
  lockStringEn: string;
  lockStringNative: string;
}

export interface TransitHousePlacementLock {
  planetKey: PlanetName;
  localizedPlanet: string;
  transitRashiIndex: number;
  localizedRashi: string;
  transitHouseFromMoon: number;
  status: "favorable" | "neutral" | "caution";
  lockStringEn: string;
  lockStringNative: string;
}

export interface StrictHouseAndRetrogradeTables {
  lagnaRashiIndex: number;
  moonRashiIndex: number;
  natalHouseByPlanet: Record<PlanetName, NatalHousePlacementLock>;
  transitHouseByPlanet: Record<string, TransitHousePlacementLock>;
  retrogradePlanets: PlanetName[];
  nonRetrogradePlanets: PlanetName[];
  natalPlacementsLockStrings: string[];
  transitPlacementsLockStrings: string[];
}

export const ALL_NINE_PLANETS: PlanetName[] = [
  PlanetName.Sun,
  PlanetName.Moon,
  PlanetName.Mars,
  PlanetName.Mercury,
  PlanetName.Jupiter,
  PlanetName.Venus,
  PlanetName.Saturn,
  PlanetName.Rahu,
  PlanetName.Ketu,
];

export function normalizeCanonicalPlanetKey(raw: string): PlanetName | null {
  const s = String(raw || "").trim().toLowerCase();
  if (/sun|surya|ಸೂರ್ಯ|सूर्य|சூரிய|సూర్య|സൂര്യ/.test(s)) return PlanetName.Sun;
  if (/moon|chandra|ಚಂದ್ರ|चंद|चन्द्र|சந்திர|చంద్ర|ചന്ദ്ര/.test(s)) return PlanetName.Moon;
  if (/mars|mangal|kuja|bhauma|ಮಂಗಳ|ಕುಜ|मंगल|सेव्वाय|செவ்வாய்|కుజ|అంగారక|ചൊവ്വ|കുജ/.test(s)) return PlanetName.Mars;
  if (/mercury|budha|ಬುಧ|बुध|புதன்|బుధ|ബുധ/.test(s)) return PlanetName.Mercury;
  if (/jupiter|guru|brihaspati|ಗುರು|ಬೃಹಸ್ಪತಿ|गुरु|बृहस्पति|குரு|வியாழன்|గురు|బృహస్పతి|വ്യാഴം|ഗുരു/.test(s)) return PlanetName.Jupiter;
  if (/venus|shukra|ಶುಕ್ರ|शुक्र|சுக்ர|வெள்ளி|శుక్ర|ശുക്ര/.test(s)) return PlanetName.Venus;
  if (/saturn|shani|ಶನಿ|शनि|சனி|శని|ശനി/.test(s)) return PlanetName.Saturn;
  if (/rahu|ರಾಹು|राहु|ராகு|రాహు|രാഹു/.test(s)) return PlanetName.Rahu;
  if (/ketu|ಕೇತು|केतु|கேது|கேது|కేతు|കേതു/.test(s)) return PlanetName.Ketu;
  return null;
}

const HOUSE_NATIVE_FMT_7L: Record<SevenLang, (h: number, r: string, p: string, isTransit: boolean) => string> = {
  kn: (h, r, p, tr) => (tr ? `ಚಂದ್ರನಿಂದ ${h}ನೇ ಮನೆಯಲ್ಲಿ ಗೋಚಾರ ${p} (${r})` : `ಜನ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಲಗ್ನದಿಂದ ${h}ನೇ ಮನೆಯಲ್ಲಿ ${p} (${r})`),
  hi: (h, r, p, tr) => (tr ? `चंद्र से ${h}वें भाव में गोचर ${p} (${r})` : `जन्म कुंडली में लग्न से ${h}वें भाव में ${p} (${r})`),
  mr: (h, r, p, tr) => (tr ? `चंद्रापासून ${h}व्या भावात गोचर ${p} (${r})` : `जन्म कुंडलीत लग्नापासून ${h}व्या भावात ${p} (${r})`),
  ta: (h, r, p, tr) => (tr ? `சந்திரனிலிருந்து ${h}ம் வீட்டில் கோசார ${p} (${r})` : `ஜாதகத்தில் லக்னத்திலிருந்து ${h}ம் வீட்டில் ${p} (${r})`),
  te: (h, r, p, tr) => (tr ? `చంద్రుని నుండి ${h}వ ఇంట్లో గోచార ${p} (${r})` : `జన్మ కుండలిలో లగ్నం నుండి ${h}వ ఇంట్లో ${p} (${r})`),
  ml: (h, r, p, tr) => (tr ? `ചന്ദ്രനിൽ നിന്ന് ${h}-ആം ഭാവത്തിൽ ഗോചര ${p} (${r})` : `ജാതകത്തിൽ ലഗ്നത്തിൽ നിന്ന് ${h}-ആം ഭാവത്തിൽ ${p} (${r})`),
  en: (h, r, p, tr) => (tr ? `Transiting ${p} in house ${h} from Moon (${r})` : `Natal ${p} in house ${h} from Lagna (${r})`),
};

/**
 * Rule 1: Strict Mathematical Natal-House vs. Moon-Transit Table + Retrograde Lock.
 */
export function buildStrictHouseAndRetrogradeTables(params: {
  astrology: AstrologyDataJSON;
  kundli?: KundliOutput;
}): StrictHouseAndRetrogradeTables {
  const { astrology, kundli } = params;
  const lang = normalizeSevenLang(astrology.user.language);
  const lagnaIdx = kundli?.lagnaRashi?.index ?? astrology.kundali.lagnaIndex;
  const moonPos = kundli?.planets?.find((p) => p.name === PlanetName.Moon);
  const moonIdx = moonPos?.rashi?.index ?? astrology.kundali.chandraRashiIndex;
  const lagnaEn = RASHI_7L[lagnaIdx]?.en || `Rashi ${lagnaIdx}`;

  const natalHouseByPlanet = {} as Record<PlanetName, NatalHousePlacementLock>;
  const retrogradePlanets: PlanetName[] = [];
  const nonRetrogradePlanets: PlanetName[] = [];

  for (const pName of ALL_NINE_PLANETS) {
    const kPlanet = kundli?.planets?.find((p) => p.name === pName);
    const aPlanet = astrology.kundali.planets.find(
      (p) => normalizeCanonicalPlanetKey(p.name) === pName
    );
    const rashiIndex = kPlanet?.rashi?.index ?? aPlanet?.rashiIndex ?? 0;
    const natalHouseFromLagna = ((rashiIndex - lagnaIdx + 12) % 12) + 1;
    const isRetrograde = kPlanet ? kPlanet.isRetrograde === true : Boolean(aPlanet?.isRetrograde);
    const localizedPlanet = GRAHA_7L[pName]?.[lang] || pName;
    const localizedRashi = RASHI_7L[rashiIndex]?.[lang] || RASHI_7L[rashiIndex]?.en || "";
    const rashiEn = RASHI_7L[rashiIndex]?.en || "";

    if (isRetrograde) retrogradePlanets.push(pName);
    else nonRetrogradePlanets.push(pName);

    natalHouseByPlanet[pName] = {
      planetKey: pName,
      localizedPlanet,
      rashiIndex,
      localizedRashi,
      natalHouseFromLagna,
      isRetrograde,
      lockStringEn: `Natal ${pName} in house ${natalHouseFromLagna} (${rashiEn} from ${lagnaEn} Lagna)${isRetrograde ? " [RETROGRADE/VAKRI]" : " [DIRECT]"}`,
      lockStringNative: HOUSE_NATIVE_FMT_7L[lang](natalHouseFromLagna, localizedRashi, localizedPlanet, false),
    };
  }

  const transitHouseByPlanet: Record<string, TransitHousePlacementLock> = {};
  for (const g of astrology.timing.gochara) {
    const pName = normalizeCanonicalPlanetKey(g.planet);
    if (!pName) continue;
    const transitHouseFromMoon = ((g.currentRashiIndex - moonIdx + 12) % 12) + 1;
    const localizedPlanet = GRAHA_7L[pName]?.[lang] || g.localizedPlanet || pName;
    const localizedRashi = RASHI_7L[g.currentRashiIndex]?.[lang] || g.currentRashiName;
    const rashiEn = RASHI_7L[g.currentRashiIndex]?.en || g.currentRashiName;
    transitHouseByPlanet[pName] = {
      planetKey: pName,
      localizedPlanet,
      transitRashiIndex: g.currentRashiIndex,
      localizedRashi,
      transitHouseFromMoon,
      status: g.status,
      lockStringEn: `Transiting ${pName} in house ${transitHouseFromMoon} from Moon (${rashiEn})`,
      lockStringNative: HOUSE_NATIVE_FMT_7L[lang](transitHouseFromMoon, localizedRashi, localizedPlanet, true),
    };
  }

  return {
    lagnaRashiIndex: lagnaIdx,
    moonRashiIndex: moonIdx,
    natalHouseByPlanet,
    transitHouseByPlanet,
    retrogradePlanets,
    nonRetrogradePlanets,
    natalPlacementsLockStrings: ALL_NINE_PLANETS.map((p) => natalHouseByPlanet[p].lockStringEn),
    transitPlacementsLockStrings: Object.values(transitHouseByPlanet).map((t) => t.lockStringEn),
  };
}

const DIGIT_MAP_FROM_NATIVE: Record<string, string> = {
  "೦": "0", "೧": "1", "೨": "2", "೩": "3", "೪": "4", "೫": "5", "೬": "6", "೭": "7", "೮": "8", "೯": "9",
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  "௦": "0", "௧": "1", "௨": "2", "௩": "3", "௪": "4", "௫": "5", "௬": "6", "௭": "7", "௮": "8", "௯": "9",
  "౦": "0", "౧": "1", "౨": "2", "౩": "3", "౪": "4", "౫": "5", "౬": "6", "౭": "7", "౮": "8", "౯": "9",
  "൦": "0", "൧": "1", "൨": "2", "൩": "3", "൪": "4", "൫": "5", "൬": "6", "൭": "7", "൮": "8", "൯": "9",
};

function toAsciiDigits(text: string): string {
  return text.replace(/[೦-೯०-९௦-௯౦-౯൦-൯]/g, (ch) => DIGIT_MAP_FROM_NATIVE[ch] ?? ch);
}

const PLANET_DETECT_PATTERNS: Array<{ planet: PlanetName; rx: RegExp }> = [
  { planet: PlanetName.Sun, rx: /(?:^|[^a-z])(?:sun|surya)(?:[^a-z]|$)|ಸೂರ್ಯ|सूर्य|சூரிய|సూర్య|സൂര്യ/i },
  { planet: PlanetName.Moon, rx: /(?:^|[^a-z])(?:moon|chandra)(?:[^a-z]|$)|ಚಂದ್ರ|चंद|चन्द्र|சந்திர|చంద్ర|ചന്ദ്ര/i },
  { planet: PlanetName.Mars, rx: /(?:^|[^a-z])(?:mars|mangal|kuja)(?:[^a-z]|$)|ಮಂಗಳ|ಕುಜ|मंगल|செவ்வாய்|కుజ|అంగారక|ചൊവ്വ/i },
  { planet: PlanetName.Mercury, rx: /(?:^|[^a-z])(?:mercury|budha)(?:[^a-z]|$)|ಬುಧ|बुध|புதன்|బుధ|ബുധ/i },
  { planet: PlanetName.Jupiter, rx: /(?:^|[^a-z])(?:jupiter|guru|brihaspati)(?:[^a-z]|$)|ಗುರು|ಬೃಹಸ್ಪತಿ|गुरु|बृहस्पति|குரு|வியாழன்|గురు|బృహస్పతి|വ്യാഴം/i },
  { planet: PlanetName.Venus, rx: /(?:^|[^a-z])(?:venus|shukra)(?:[^a-z]|$)|ಶುಕ್ರ|शुक्र|சுக்ர|శుక్ర|ശുക്ര/i },
  { planet: PlanetName.Saturn, rx: /(?:^|[^a-z])(?:saturn|shani)(?:[^a-z]|$)|ಶನಿ|शनि|சனி|శని|ശനി/i },
  { planet: PlanetName.Rahu, rx: /(?:^|[^a-z])(?:rahu)(?:[^a-z]|$)|ರಾಹು|राहु|ராகு|రాహు|രാഹു/i },
  { planet: PlanetName.Ketu, rx: /(?:^|[^a-z])(?:ketu)(?:[^a-z]|$)|ಕೇತು|केतु|கேது|కేతు|കേതു/i },
];

const TRANSIT_MARKERS_RX = /(?:transit|transiting|gochara|from\s+moon|kantaka|sade\s*sati|ashtama\s*shani|ಗೋಚಾರ|ಸಂಚಾರ|ಚಂದ್ರನಿಂದ|ಚಂದ್ರ\s*ರಾಶಿಯಿಂದ|ಕಂಟಕ\s*ಶನಿ|ಸಾಡೇಸಾತಿ|गोचर|चंद्र\s*से|चन्द्र\s*से|कंटक\s*शनि|साढ़ेसाती|चंद्रापासून|गोचार|கோசார|சந்திரனில்|గోచార|చంద్రుని\s*నుండి|ഗോചര|ചന്ദ്രനിൽ)/i;
const RETROGRADE_WORD_RX = /\b(?:retrograde|vakri)\b|ವಕ್ರ|ಹಿಮ್ಮುಖ|वक्री|வக்ர|వక్ర|വക്ര/i;

/**
 * Regex/clause auditor checking BOTH natal house placement contradictions
 * (e.g. claiming Rahu is in 9th house when natal Rahu is 3rd) and unverified retrograde mentions.
 */
export function auditSentenceAstrologyAccuracy(
  text: string,
  tables: StrictHouseAndRetrogradeTables
): { houseViolations: string[]; retrogradeViolations: string[] } {
  const asciiText = toAsciiDigits(String(text || ""));
  const clauses = asciiText.split(/[.\n!?;|।]+/).map((s) => s.trim()).filter(Boolean);
  const houseViolations: string[] = [];
  const retrogradeViolations: string[] = [];

  for (const clause of clauses) {
    const isTransitClause = TRANSIT_MARKERS_RX.test(clause);

    // Explicitly check Planet + House binding patterns within the same short clause:
    // Case A: "<Planet> (is|sits|placed)? in <H>th house / <H>ನೇ ಮನೆ / <H>वें भाव"
    // Case B: "<H>th house <Planet> / <H>ನೇ ಮನೆಯಲ್ಲಿ <Planet>"
    const houseMatches = [
      ...Array.from(
        clause.matchAll(/\b([1-9]|1[0-2])\s*(?:st|nd|rd|th|ನೇ|ನೇಯ|ನೆಯ|ವೇ|वें|व्या|ம்|వ|-ಆം)?\s*(?:house|ಭಾವ|ಮನೆ|ಸ್ಥಾನ|भाव|घर|स्थान|வீடு|இடம்|ఇల్లు|స్థానం|ഭാവം|വീട്)\b/gi)
      ),
      ...Array.from(
        clause.matchAll(/\b(?:house|ಭಾವ|ಮನೆ|ಸ್ಥಾನ|भाव)\s*([1-9]|1[0-2])\b/gi)
      ),
    ];
    const planetsMentioned = PLANET_DETECT_PATTERNS.filter((p) => p.rx.test(clause)).map((p) => p.planet);

    if (houseMatches.length > 0 && planetsMentioned.length === 1) {
      const targetPlanet = planetsMentioned[0]!;
      const expectedNatal = tables.natalHouseByPlanet[targetPlanet]?.natalHouseFromLagna;
      const expectedTransit = tables.transitHouseByPlanet[targetPlanet]?.transitHouseFromMoon;

      for (const hm of houseMatches) {
        const mentionedHouse = Number.parseInt(hm[1] || "0", 10);
        if (mentionedHouse < 1 || mentionedHouse > 12) continue;

        // Avoid flagging phrases about the Lagna house/theme itself ("10ನೇ ಮನೆಯ ಕರ್ಮದ ಅಧಿಪತಿ" or "aspecting 10th") when NOT locating the planet inside that house
        const localWinStart = Math.max(0, (hm.index ?? 0) - 28);
        const localWinEnd = Math.min(clause.length, (hm.index ?? 0) + hm[0].length + 28);
        const localWin = clause.slice(localWinStart, localWinEnd);
        const isLocatingPlanet =
          /(?:in\s+(?:the\s+)?(?:house\s+)?(?:[1-9]|1[0-2])|house\s+(?:[1-9]|1[0-2])|ಮನೆಯಲ್ಲಿ|ಭಾವದಲ್ಲಿ|ಸ್ಥಾನದಲ್ಲಿ|भाव\s*में|भावात|வீட்டில்|இடத்தில்|ఇంట్లో|స్థానంలో|ഭാവത്തിൽ)/i.test(localWin) ||
          /^[A-Za-z\u0C80-\u0CFF\u0900-\u097F]+\s+(?:[1-9]|1[0-2])/i.test(localWin);

        if (!isLocatingPlanet) continue;

        if (isTransitClause && expectedTransit !== undefined) {
          if (mentionedHouse !== expectedTransit && mentionedHouse !== expectedNatal) {
            houseViolations.push(
              `Transit mismatch: "${clause}" cites house ${mentionedHouse} for ${targetPlanet} (expected transit=${expectedTransit} or natal=${expectedNatal})`
            );
          }
        } else if (!isTransitClause && expectedNatal !== undefined) {
          if (mentionedHouse !== expectedNatal) {
            houseViolations.push(
              `Natal mismatch: "${clause}" places ${targetPlanet} in house ${mentionedHouse} (actual natal=${expectedNatal})`
            );
          }
        }
      }
    }

    if (RETROGRADE_WORD_RX.test(clause) && planetsMentioned.length > 0) {
      const anyActuallyRetro = planetsMentioned.some((p) => tables.retrogradePlanets.includes(p));
      if (!anyActuallyRetro) {
        retrogradeViolations.push(
          `Retrograde mismatch: "${clause}" claims retrograde for [${planetsMentioned.join(", ")}] when only [${tables.retrogradePlanets.join(", ") || "NONE"}] are retrograde`
        );
      }
    }
  }

  return { houseViolations, retrogradeViolations };
}

export interface TopFourChartDrivers {
  lagnaLord: {
    planet: PlanetName;
    house: number;
    rashi: string;
    summaryEn: string;
    summaryNative: string;
  };
  yogakaraka: {
    planet: PlanetName;
    house: number;
    rashi: string;
    isPanchamahapurusha: boolean;
    yogaTitle: string;
    mentorFramingEn: string;
    mentorFramingNative: string;
  };
  stelliums: Array<{
    house: number;
    rashiIndex: number;
    rashiName: string;
    planets: PlanetName[];
    summaryEn: string;
    summaryNative: string;
  }>;
  moonRahuPsychology: {
    nakshatra: string;
    isMoonRahuPaired: boolean;
    moonHouse: number;
    rahuHouse: number;
    summaryEn: string;
    summaryNative: string;
  };
}

const SIGN_LORD_BY_RASHI: PlanetName[] = [
  PlanetName.Mars,     // 0 Mesha
  PlanetName.Venus,    // 1 Vrishabha
  PlanetName.Mercury,  // 2 Mithuna
  PlanetName.Moon,     // 3 Karkataka
  PlanetName.Sun,      // 4 Simha
  PlanetName.Mercury,  // 5 Kanya
  PlanetName.Venus,    // 6 Tula
  PlanetName.Mars,     // 7 Vrischika
  PlanetName.Jupiter,  // 8 Dhanussu
  PlanetName.Saturn,   // 9 Makara
  PlanetName.Saturn,   // 10 Kumbha
  PlanetName.Jupiter,  // 11 Meena
];

const YOGAKARAKA_BY_LAGNA: Record<number, { planet: PlanetName; note: string }> = {
  0: { planet: PlanetName.Sun, note: "5th lord Sun (Kona) & 9th lord Jupiter power Dhana-Dharma elevation" },
  1: { planet: PlanetName.Saturn, note: "9th & 10th lord Saturn (Dharma-Karmadhipati Yogakaraka)" },
  2: { planet: PlanetName.Venus, note: "5th lord Venus & Lagna lord Mercury build creative intellectual authority" },
  3: { planet: PlanetName.Mars, note: "5th & 10th lord Mars (Yogakaraka for Karkataka Lagna)" },
  4: { planet: PlanetName.Mars, note: "4th & 9th lord Mars (Yogakaraka for Simha Lagna)" },
  5: { planet: PlanetName.Venus, note: "2nd & 9th lord Venus brings prosperity and eloquence" },
  6: { planet: PlanetName.Saturn, note: "4th & 5th lord Saturn (Parashari Yogakaraka for Tula Lagna)" },
  7: { planet: PlanetName.Jupiter, note: "2nd & 5th lord Jupiter + 9th/10th Moon-Sun Dharma-Karma synergy" },
  8: { planet: PlanetName.Sun, note: "9th lord Sun & 5th lord Mars ignite auspicious leadership" },
  9: { planet: PlanetName.Venus, note: "5th & 10th lord Venus (Yogakaraka for Makara Lagna)" },
  10: { planet: PlanetName.Venus, note: "4th & 9th lord Venus (Yogakaraka for Kumbha Lagna)" },
  11: { planet: PlanetName.Moon, note: "5th lord Moon & 9th lord Mars empower wisdom and intuitive grace" },
};

function detectPanchamahapurushaName(planet: PlanetName, house: number, rashiIndex: number): string | null {
  if (![1, 4, 7, 10].includes(house)) return null;
  if (planet === PlanetName.Saturn && [9, 10, 6].includes(rashiIndex)) return "Shasha Yoga";
  if (planet === PlanetName.Venus && [1, 6, 11].includes(rashiIndex)) return "Malavya Yoga";
  if (planet === PlanetName.Mars && [0, 7, 9].includes(rashiIndex)) return "Ruchaka Yoga";
  if (planet === PlanetName.Mercury && [2, 5].includes(rashiIndex)) return "Bhadra Yoga";
  if (planet === PlanetName.Jupiter && [8, 11, 3].includes(rashiIndex)) return "Hamsa Yoga";
  return null;
}

/**
 * Rule 2: Identifies Lagna Lord, Yogakaraka (e.g. Shasha Yoga Saturn), House Stelliums (>=2 planets),
 * and Moon/Rahu Nakshatra psychology with calm constructive framing.
 */
export function analyzeTopFourChartDrivers(
  astrology: AstrologyDataJSON,
  tables: StrictHouseAndRetrogradeTables
): TopFourChartDrivers {
  const lang = normalizeSevenLang(astrology.user.language);
  const lagnaIdx = tables.lagnaRashiIndex;
  const lagnaLordPlanet = SIGN_LORD_BY_RASHI[lagnaIdx] || PlanetName.Sun;
  const llLock = tables.natalHouseByPlanet[lagnaLordPlanet];
  const llHouse = llLock.natalHouseFromLagna;

  const lagnaLordNative = pick7(
    {
      kn: `ಲಗ್ನಾಧಿಪತಿ ${llLock.localizedPlanet} ${llHouse}ನೇ ಮನೆ (${llLock.localizedRashi}) ಸ್ಥಿತನಾಗಿರುವುದು ಸಾರ್ವಜನಿಕ ಗೌರವ, ನಾಯಕತ್ವದ ತೇಜಸ್ಸು ಹಾಗೂ ವೃತ್ತಿಪರ ಬೆಳವಣಿಗೆಯನ್ನು ನೀಡುತ್ತದೆ.`,
      hi: `लग्नेश ${llLock.localizedPlanet} ${llHouse}वें भाव (${llLock.localizedRashi}) में स्थित होकर प्रभावशाली नेतृत्व और सामाजिक प्रतिष्ठा प्रदान करता है।`,
      mr: `लग्नेश ${llLock.localizedPlanet} ${llHouse}व्या भावात (${llLock.localizedRashi}) असल्याने उत्तम नेतृत्वगुण आणि व्यावसायिक प्रगती मिळते.`,
      ta: `லக்னாதிபதி ${llLock.localizedPlanet} ${llHouse}ம் வீட்டில் (${llLock.localizedRashi}) அமைந்து பொது வாழ்வில் மரியாதையும் தலைமையையும் தருகிறார்.`,
      te: `లగ్నాధిపతి ${llLock.localizedPlanet} ${llHouse}వ ఇంట్లో (${llLock.localizedRashi}) ఉండటం వల్ల నాయకత్వ గౌరవం మరియు వృత్తి ఎదుగుదల కలుగుతాయి.`,
      ml: `ലഗ്നാധിപൻ ${llLock.localizedPlanet} ${llHouse}-ആം ഭാവത്തിൽ (${llLock.localizedRashi}) നിൽക്കുന്നത് നേതൃത്വഗുണവും പ്രശസ്തിയും നൽകുന്നു.`,
      en: `Lagna Lord ${lagnaLordPlanet} in natal house ${llHouse} (${RASHI_7L[llLock.rashiIndex]?.en}) fuels public presence, leadership grace, and creative/career flair.`,
    },
    lang
  );

  const ykMeta = YOGAKARAKA_BY_LAGNA[lagnaIdx] || YOGAKARAKA_BY_LAGNA[0]!;
  const ykLock = tables.natalHouseByPlanet[ykMeta.planet];
  const pmpYoga = detectPanchamahapurushaName(ykMeta.planet, ykLock.natalHouseFromLagna, ykLock.rashiIndex);
  const mentorFramingNative = pick7(
    {
      kn: `ನಿಮ್ಮ ಲಗ್ನದ ಯೋಗಕಾರಕ ${ykLock.localizedPlanet} ${ykLock.natalHouseFromLagna}ನೇ ಮನೆಯಲ್ಲಿ (${ykLock.localizedRashi}) ಸ್ಥಿತನಾಗಿದ್ದಾನೆ. ಗೋಚಾರದ ಪರೀಕ್ಷಾ ಸಮಯದಲ್ಲೂ ಈ ಗ್ರಹ ಶತ್ರುವಲ್ಲ—ಸ್ಥಿರ ಆಸ್ತಿ, ಅಧಿಕಾರ ಹಾಗೂ ದೀರ್ಘಕಾಲೀನ ಭದ್ರತೆಗಾಗಿ ನಿಮ್ಮ ಬುನಾದಿಯನ್ನು ಪಳಗಿಸುವ ಪ್ರಬಲ ಗುರು.`,
      hi: `आपके लग्न के योगकारक ${ykLock.localizedPlanet} जन्म से ${ykLock.natalHouseFromLagna}वें भाव (${ykLock.localizedRashi}) में स्थित हैं। गोचर की कसौटी में भी यह शत्रु नहीं—बल्कि संपत्ति, अधिकार और दीर्घकालिक स्थिरता गढ़ने वाले आपके सबसे सशक्त मार्गदर्शक हैं।`,
      mr: `तुमच्या लग्नाचे योगकारक ${ykLock.localizedPlanet} ${ykLock.natalHouseFromLagna}व्या भावात (${ykLock.localizedRashi}) आहेत. गोचरातील दबावातही हा ग्रह शत्रू नसून मालमत्ता, अधिकार व स्थैर्य घडवणारा तुमचा सर्वोत्तम गुरु आहे.`,
      ta: `உங்கள் லக்னத்தின் யோககாரகர் ${ykLock.localizedPlanet} ${ykLock.natalHouseFromLagna}ம் வீட்டில் (${ykLock.localizedRashi}) உள்ளார். கோசார சோதனையிலும் இவர் பகைவர் அல்ல—சொத்து, பதவி மற்றும் நிலையான அடித்தளத்தைச் செதுக்கும் உங்கள் வலுவான ஆசான்.`,
      te: `మీ లగ్న యోగకారకుడు ${ykLock.localizedPlanet} ${ykLock.natalHouseFromLagna}వ ఇంట్లో (${ykLock.localizedRashi}) ఉన్నాడు. గోచార ఒత్తిడిలోనూ ఈ గ్రహం శత్రువు కాదు—ఆస్తి, అధికారం మరియు స్థిరత్వం కోసం మిమ్మల్ని తీర్చిదిద్దే బలమైన మార్గదర్శకుడు.`,
      ml: `നിങ്ങളുടെ ലഗ്ന യോഗകാരകൻ ${ykLock.localizedPlanet} ${ykLock.natalHouseFromLagna}-ആം ഭാവത്തിൽ (${ykLock.localizedRashi}) നിൽക്കുന്നു. ഗോചര വെല്ലുവിളികളിലും ഈ ഗ്രഹം ശത്രുവല്ല—സ്വത്തും അധികാരവും സ്ഥിരതയും പണിയുന്ന ഏറ്റവും ശക്തനായ വഴികാട്ടിയാണ്.`,
      en: `Your chart's Yogakaraka ${ykMeta.planet} sits in natal house ${ykLock.natalHouseFromLagna} (${RASHI_7L[ykLock.rashiIndex]?.en}${pmpYoga ? `, forming ${pmpYoga}` : ""})—never an enemy or curse, always your strongest mentor polishing foundations for property, authority, and stability.`,
    },
    lang
  );

  // Stellium detection: 2+ planets in one sign
  const bySign = new Map<number, PlanetName[]>();
  for (const pName of ALL_NINE_PLANETS) {
    const rIdx = tables.natalHouseByPlanet[pName].rashiIndex;
    const arr = bySign.get(rIdx) || [];
    arr.push(pName);
    bySign.set(rIdx, arr);
  }
  const stelliums = Array.from(bySign.entries())
    .filter(([, planets]) => planets.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([rIdx, planets]) => {
      const h = ((rIdx - lagnaIdx + 12) % 12) + 1;
      const rNative = RASHI_7L[rIdx]?.[lang] || RASHI_7L[rIdx]?.en || "";
      const pNamesNative = planets.map((p) => GRAHA_7L[p]?.[lang] || p).join(" + ");
      return {
        house: h,
        rashiIndex: rIdx,
        rashiName: rNative,
        planets,
        summaryEn: `${h}th-house (${RASHI_7L[rIdx]?.en}) stellium of ${planets.join(" + ")} creates powerhouse synergy around house-${h} themes (${h === 11 ? "income, influential network, fulfillment of ambitions" : h === 3 ? "courage, sharp mind, communication" : "focused life momentum"}).`,
        summaryNative: pick7(
          {
            kn: `${h}ನೇ ಮನೆ (${rNative})ನಲ್ಲಿ ${pNamesNative} ಗ್ರಹಗಳ ಸಂಯೋಗವು ${h === 11 ? "ಬಹುಮುಖ ಆದಾಯ, ಪ್ರಭಾವಿ ಸ್ನೇಹಬಲ ಮತ್ತು ಗುರಿ ಸಿದ್ಧಿಯನ್ನು" : "ಅಪಾರ ಕ್ರಿಯಾಶೀಲ ಶಕ್ತಿಯನ್ನು"} ನಿರ್ಮಿಸುತ್ತದೆ.`,
            hi: `${h}वें भाव (${rNative}) में ${pNamesNative} की युति ${h === 11 ? "प्रबल आय, प्रभावशाली नेटवर्क और महत्वाकांक्षा सिद्धि" : "विशेष सामर्थ्य"} प्रदान करती है।`,
            mr: `${h}व्या भावात (${rNative}) ${pNamesNative} यांचा संयोग ${h === 11 ? "मजबूत आर्थिक लाभ, प्रभावी संपर्क आणि ध्येयपूर्ती" : "प्रभावी कर्तृत्व"} देतो.`,
            ta: `${h}ம் வீட்டில் (${rNative}) ${pNamesNative} சேர்க்கை ${h === 11 ? "பொருளாதார வளர்ச்சி மற்றும் செல்வாக்குமிக்க நட்பை" : "வலுவான ஆற்றலை"} உருவாக்குகிறது.`,
            te: `${h}వ ఇంట్లో (${rNative}) ${pNamesNative} కలయిక ${h === 11 ? "బలమైన ఆదాయం మరియు ప్రభావవంతమైన నెట్‌వర్క్‌ను" : "గొప్ప శక్తిని"} ఇస్తుంది.`,
            ml: `${h}-ആം ഭാവത്തിൽ (${rNative}) ${pNamesNative} യോഗം ${h === 11 ? "ശക്തമായ വരുമാനവും ലക്ഷ്യപൂർത്തീകരണവും" : "പ്രത്യേക കരുത്തും"} നൽകുന്നു.`,
            en: `${h}th house (${RASHI_7L[rIdx]?.en}) cluster of ${planets.join(" + ")} drives extraordinary gains and focus.`,
          },
          lang
        ),
      };
    });

  const moonLock = tables.natalHouseByPlanet[PlanetName.Moon];
  const rahuLock = tables.natalHouseByPlanet[PlanetName.Rahu];
  const isMoonRahuPaired = moonLock.rashiIndex === rahuLock.rashiIndex;
  const nakName = astrology.kundali.nakshatra;
  const moonRahuNative = pick7(
    {
      kn: `${nakName} ನಕ್ಷತ್ರ ಹಾಗೂ ${moonLock.natalHouseFromLagna}ನೇ ಮನೆಯಲ್ಲಿರುವ ಚಂದ್ರ-${isMoonRahuPaired ? "ರಾಹು ಸಂಯೋಗವು " : "ಸ್ಥಿತಿಯು "}ತೀಕ್ಷ್ಣ ಅಂತಃಪ್ರಜ್ಞೆ, ಆಳವಾದ ಮೂಲವನ್ನು ಹುಡುಕುವ ಬುದ್ಧಿ ಮತ್ತು ನಿರ್ಭೀತ ಮುನ್ನುಗ್ಗುವಿಕೆಯನ್ನು ನೀಡುತ್ತದೆ; ಇದರ ಏಕೈಕ ಸವಾಲು ಅತಿಯಾದ ಆಲೋಚನೆ ಹಾಗೂ ಅವಸರ ಮಾತ್ರ—ಶಾಪವಲ್ಲ.`,
      hi: `${nakName} नक्षत्र एवं ${moonLock.natalHouseFromLagna}वें भाव में चंद्र${isMoonRahuPaired ? "-राहु युति" : " स्थिति"} तीव्र अंतर्ज्ञान, जड़ तक जाने वाली समझ व निडर पहल देती है; इसकी एकमात्र चुनौती केवल अति-चिंतन और अधीरता है, कोई दोष-शाप नहीं।`,
      mr: `${nakName} नक्षत्र व ${moonLock.natalHouseFromLagna}व्या भावातील चंद्र${isMoonRahuPaired ? "-राहू संयोग" : ""} प्रखर अंतर्ज्ञान व निर्भय पुढाकार देतो; याचे एकमेव आव्हान म्हणजे अतिविचार आणि घाई—कोणताही शाप नाही.`,
      ta: `${nakName} நட்சத்திரமும் ${moonLock.natalHouseFromLagna}ம் வீட்டு சந்திர${isMoonRahuPaired ? "-ராகு சேர்க்கையும்" : " நிலையும்"} கூர்மையான உள்ளுணர்வையும் அஞ்சாத முயற்சியையும் தருகிறது; அதிக சிந்தனை மற்றும் அவசரத்தைத் தவிர்ப்பதே இதன் ஒரே சவால்.`,
      te: `${nakName} నక్షత్రం మరియు ${moonLock.natalHouseFromLagna}వ ఇంట్లో చంద్ర${isMoonRahuPaired ? "-రాహు కలయిక" : ""} లోతైన అంతర్దృష్టి మరియు ధైర్యాన్ని ఇస్తుంది; దీని ఏకైక సవాలు అతిగా ఆలోచించడం మరియు తొందరపాటు మాత్రమే.`,
      ml: `${nakName} നക്ഷത്രവും ${moonLock.natalHouseFromLagna}-ആം ഭാവത്തിലെ ചന്ദ്ര${isMoonRahuPaired ? "-രാഹു യോഗവും" : ""} തീവ്രമായ ഉൾക്കാഴ്ചയും നിർഭയമായ മുൻകൈയും നൽകുന്നു; അമിത ചിന്തയും അക്ഷമയും നിയന്ത്രിക്കുകയാണ് ഏക ശ്രദ്ധ.`,
      en: `${NAKSHATRA_7L[astrology.kundali.nakshatraIndex]?.en || nakName} Nakshatra with Moon${isMoonRahuPaired ? " + Rahu" : ""} in house ${moonLock.natalHouseFromLagna} grants fierce intuition, deep root-seeking clarity, and fearless initiative—its only challenge is mental overthinking and impatience, never a curse.`,
    },
    lang
  );

  return {
    lagnaLord: {
      planet: lagnaLordPlanet,
      house: llHouse,
      rashi: llLock.localizedRashi,
      summaryEn: `Lagna Lord ${lagnaLordPlanet} in natal house ${llHouse} (${RASHI_7L[llLock.rashiIndex]?.en}) fuels leadership presence and career polish.`,
      summaryNative: lagnaLordNative,
    },
    yogakaraka: {
      planet: ykMeta.planet,
      house: ykLock.natalHouseFromLagna,
      rashi: ykLock.localizedRashi,
      isPanchamahapurusha: Boolean(pmpYoga),
      yogaTitle: pmpYoga || "Yogakaraka",
      mentorFramingEn: `${ykMeta.planet} (${ykMeta.note}) in house ${ykLock.natalHouseFromLagna} acts as your constructive mentor shaping property, authority, and stability.`,
      mentorFramingNative,
    },
    stelliums,
    moonRahuPsychology: {
      nakshatra: nakName,
      isMoonRahuPaired,
      moonHouse: moonLock.natalHouseFromLagna,
      rahuHouse: rahuLock.natalHouseFromLagna,
      summaryEn: `Fierce intuition and fearless initiative with ${isMoonRahuPaired ? "Moon-Rahu in house " + moonLock.natalHouseFromLagna : "Moon in house " + moonLock.natalHouseFromLagna}; guard only against overthinking and impatience.`,
      summaryNative: moonRahuNative,
    },
  };
}

/**
 * Rule 3: Calibrate yearly caution score so supportive Dasha/Guru Bala + Kantaka Shani
 * reflects nuanced 55-68% Foundation & Smart Caution rather than alarmist 30% panic.
 */
export function calibrateCautionScore(params: {
  rawScore: number;
  shaniHouseFromMoon: number;
  guruHouseFromMoon: number;
  mahaLord: PlanetName;
  bhuktiLord: PlanetName;
  yogakarakaPlanet: PlanetName;
}): number {
  const { rawScore, shaniHouseFromMoon, guruHouseFromMoon, mahaLord, bhuktiLord, yogakarakaPlanet } = params;
  const hasGuruBala = [2, 5, 7, 9, 11].includes(guruHouseFromMoon);
  const supportiveDasha =
    [PlanetName.Moon, PlanetName.Jupiter, PlanetName.Venus, PlanetName.Mercury, yogakarakaPlanet].includes(mahaLord) ||
    [PlanetName.Jupiter, PlanetName.Venus, PlanetName.Mercury, yogakarakaPlanet].includes(bhuktiLord);
  const isKantaka = shaniHouseFromMoon === 4;

  if (supportiveDasha && (hasGuruBala || isKantaka)) {
    // Never panic-score at 30%; reflect nuanced Foundation & Smart Caution (55..68+)
    return Math.max(58, Math.min(95, rawScore < 55 ? 58 + (rawScore % 8) : rawScore));
  }
  return Math.max(52, Math.min(96, rawScore));
}

export interface UniqueYearRoadmapItem {
  year: number;
  yearLabel: string;
  samvatsara: string;
  score: number;
  activeDashaWindowEn: string;
  activeDashaWindowNative: string;
  theme: string;
  keyOpportunity: string;
  caution: string;
  oneLineActionRule: string;
}

const TRANSIT_TONE_7L: Record<
  SevenLang,
  {
    kantakaHeading: string;
    consolidationHeading: string;
    shiftHeading: string;
    steadyHeading: string;
    yogakarakaPeakHeading: string;
    labhaHeading: string;
    expansionHeading: string;
    shiftArrow: string;
    fullYearLabel: string;
    yogakarakaTag: string;
  }
> = {
  kn: {
    kantakaHeading: "ಕಂಟಕ ಶನಿ ಶಿಸ್ತು ಹಾಗೂ ಭದ್ರ ಬುನಾದಿ",
    consolidationHeading: "ಸಂಯಮ, ದಾಖಲೆ ಪರಿಶೀಲನೆ ಹಾಗೂ ಭದ್ರ ಬುನಾದಿ",
    shiftHeading: "ದಶಾ ಸಂಧಿ ಹಾಗೂ ಹೊಸ ಅವಕಾಶಗಳ ದಿಕ್ಸೂಚಿ",
    steadyHeading: "ಸ್ಥಿರ ಪ್ರಗತಿ ಹಾಗೂ ಭವಿಷ್ಯದ ಬುನಾದಿ",
    yogakarakaPeakHeading: "ಯೋಗಕಾರಕ ಶನಿ ಸುವರ್ಣ ಶಿಖರ ಹಾಗೂ ಸ್ಥಿರಾಸ್ತಿ",
    labhaHeading: "೧೧ನೇ ಲಾಭ ಸ್ಥಾನದ ಬುಧ-ಸೂರ್ಯ ಆದಾಯ ವಿಸ್ತರಣೆ",
    expansionHeading: "ಗುರುಬಲ ಹಾಗೂ ಕುಟುಂಬ-ವೃತ್ತಿ ಸುವರ್ಣ ಸಮತೋಲನ",
    shiftArrow: "→ ಭುಕ್ತಿ ಪರಿವರ್ತನೆ:",
    fullYearLabel: "ಪೂರ್ಣ ವರ್ಷ ಸ್ಥಿರ ಗತಿ",
    yogakarakaTag: "ಯೋಗಕಾರಕ ಬಲ",
  },
  hi: {
    kantakaHeading: "कंटक शनि अनुशासन एवं सुदृढ़ नींव",
    consolidationHeading: "संयम, दस्तावेज़ जांच एवं सुदृढ़ नींव",
    shiftHeading: "दशा-संधि एवं नवीन अवसरों की दिशा",
    steadyHeading: "निरंतर प्रगति एवं स्थायी निर्माण",
    yogakarakaPeakHeading: "योगकारक स्वर्ण शिखर एवं भूमि-भवन लाभ",
    labhaHeading: "लाभ-भाव व बुद्धिमत्ता से आय विस्तार",
    expansionHeading: "गुरुबल एवं करियर-परिवार स्वर्ण संतुलन",
    shiftArrow: "→ भुक्ति परिवर्तन:",
    fullYearLabel: "पूर्ण वर्ष निरंतर बल",
    yogakarakaTag: "योगकारक बल",
  },
  mr: {
    kantakaHeading: "कंटक शनी शिस्त व मजबूत पायाभरणी",
    consolidationHeading: "संयम, दक्षता व मजबूत पायाभरणी",
    shiftHeading: "दशा परिवर्तन व नव्या संधींची दिशा",
    steadyHeading: "सातत्यपूर्ण प्रगती व स्थिर उभारणी",
    yogakarakaPeakHeading: "योगकारक सुवर्ण शिखर व स्थिर मालमत्ता",
    labhaHeading: "लाभ स्थानातील बुद्धी व उत्पन्न विस्तार",
    expansionHeading: "गुरुबळ व करिअर-कुटुंब सुवर्ण समतोल",
    shiftArrow: "→ भुक्ती बदल:",
    fullYearLabel: "पूर्ण वर्ष स्थिर गती",
    yogakarakaTag: "योगकारक बळ",
  },
  ta: {
    kantakaHeading: "கண்டக சனி ஒழுங்கு மற்றும் உறுதியான அடித்தளம்",
    consolidationHeading: "கவனமான திட்டமிடல் மற்றும் உறுதியான அடித்தளம்",
    shiftHeading: "புக்தி மாற்றம் மற்றும் புதிய வாய்ப்புகளின் திறப்பு",
    steadyHeading: "நிலையான வளர்ச்சி மற்றும் பொறுப்பு உயர்வு",
    yogakarakaPeakHeading: "யோககாரக பொற்கால உச்சம் மற்றும் சொத்து",
    labhaHeading: "லாப ஸ்தான வளர்ச்சி மற்றும் வருமான பெருக்கம்",
    expansionHeading: "குரு பலம் மற்றும் குடும்ப-தொழில் சமநிலை",
    shiftArrow: "→ புக்தி மாற்றம்:",
    fullYearLabel: "முழு ஆண்டு நிலையான வேகம்",
    yogakarakaTag: "யோககாரக பலம்",
  },
  te: {
    kantakaHeading: "కంటక శని క్రమశిక్షణ మరియు బలమైన పునాది",
    consolidationHeading: "క్రమశిక్షణ మరియు బలమైన పునాది సంవత్సరం",
    shiftHeading: "భుక్తి మార్పు మరియు కొత్త అవకాశాల బాట",
    steadyHeading: "స్థిరమైన పురోగతి మరియు ప్రణాళికా బలం",
    yogakarakaPeakHeading: "యోగకారక స్వర్ణ శిఖరం మరియు ఆస్తి",
    labhaHeading: "లాభ స్థాన ఆదాయ విస్తరణ మరియు నెట్‌వర్క్",
    expansionHeading: "గురుబలం మరియు కుటుంబ-వృత్తి సమతౌల్యం",
    shiftArrow: "→ భుక్తి మార్పు:",
    fullYearLabel: "పూర్తి సంవత్సరం స్థిర గమనం",
    yogakarakaTag: "యోగకారక బలం",
  },
  ml: {
    kantakaHeading: "കണ്ടക ശനി അച്ചടക്കവും ശക്തമായ അടിത്തറയും",
    consolidationHeading: "കരുതലും ഉറച്ച അടിത്തറയും ഉള്ള വർഷം",
    shiftHeading: "ഭുക്തി മാറ്റവും പുതിയ അവസരങ്ങളുടെ തുടക്കവും",
    steadyHeading: "സ്ഥിരമായ വളർച്ചയും ഉത്തരവാദിത്ത നേട്ടവും",
    yogakarakaPeakHeading: "യോഗകാരക സുവർണ്ണ ഉന്നതിയും വസ്തു ലാഭവും",
    labhaHeading: "ലാഭ സ്ഥാന വരുമാന വളർച്ചയും കരിയർ നേട്ടവും",
    expansionHeading: "ഗുരുബലവും കുടുംബ-തൊഴിൽ സമത്വവും",
    shiftArrow: "→ ഭുക്തി മാറ്റം:",
    fullYearLabel: "പൂർണ്ണ വർഷ സ്ഥിര വേഗം",
    yogakarakaTag: "യോഗകാരക ബലം",
  },
  en: {
    kantakaHeading: "Kantaka Shani Discipline & Smart Foundation",
    consolidationHeading: "Consolidation & Disciplined Caution Year",
    shiftHeading: "Bhukti Shift & Strategic Realignment",
    steadyHeading: "Steady Growth & Structural Momentum",
    yogakarakaPeakHeading: "Yogakaraka Breakthrough Peak & Property Gains",
    labhaHeading: "11th-House Gains & Network Multiplication",
    expansionHeading: "Guru Bala Harvest & Family-Career Harmony",
    shiftArrow: "→ shifts to",
    fullYearLabel: "Full-Year Steady Momentum",
    yogakarakaTag: "Yogakaraka Strength",
  },
};

const ACTION_RULES_BY_INDEX_7L: ReadonlyArray<Record<SevenLang, string>> = [
  {
    kn: "ಲಿಖಿತ ದಾಖಲೆ ಇಲ್ಲದೆ ಯಾವುದೇ ಆರ್ಥಿಕ ಖಾತ್ರಿ ನೀಡಬೇಡಿ; ವಾರದ ೩ ಆದ್ಯತೆ ಪಟ್ಟಿ ಇಡಿ.",
    hi: "बिना लिखित जांच किसी गारंटी पर हस्ताक्षर न करें; साप्ताहिक 3-लक्ष्य सूची बनाएं।",
    mr: "लेखी पडताळणीशिवाय आर्थिक हमी देऊ नका; साप्ताहिक ३ प्राधान्य यादी ठेवा.",
    ta: "எழுத்துப்பூர்வ சரிபார்ப்பு இன்றி உத்தரவாதம் தராதீர்கள்; வாராந்திர 3-இலக்கு பட்டியல் பின்பற்றுங்கள்.",
    te: "రాతపూర్వక ఆధారాలు లేకుండా ఆర్థిక హామీలు ఇవ్వకండి; వారానికి 3 ప్రధాన పనుల జాబితా పాటించండి.",
    ml: "രേഖാമൂലം പരിശോധിക്കാതെ സാമ്പത്തിക ഉറപ്പുകൾ നൽകരുത്; ആഴ്ചയിൽ 3 പ്രധാന ലക്ഷ്യങ്ങൾ എഴുതുക.",
    en: "Sign zero verbal guarantees; run a written 3-priority weekly review and sunset calm walk.",
  },
  {
    kn: "ದಶಾ ಸಂಧಿ ಕಾಲದಲ್ಲಿ ಹಳೆಯ ಬಾಕಿ ಇತ್ಯರ್ಥಗೊಳಿಸಿ ಹೊಸ ಹೂಡಿಕೆಗೆ ದಾಖಲೆ ಸಿದ್ಧಪಡಿಸಿ.",
    hi: "दशा परिवर्तन में पुराने बकाए समेटें और नए निवेश के कागज़ात व्यवस्थित करें।",
    mr: "दशा बदलाच्या काळात जुनी येणी-देणी पूर्ण करून नव्या गुंतवणुकीची कागदपत्रे तयार करा.",
    ta: "புக்தி மாற்றத்தில் பழைய கணக்குகளை முடித்து, புதிய முதலீட்டு ஆவணங்களைத் தயார் செய்யுங்கள்.",
    te: "భుక్తి మారే కాలంలో పాత బాకీలు చక్కదిద్ది, కొత్త పెట్టుబడి పత్రాలను సిద్ధం చేసుకోండి.",
    ml: "ഭുക്തി മാറ്റ കാലയളവിൽ പഴയ ഇടപാടുകൾ തീർത്ത് പുതിയ നിക്ഷേപ രേഖകൾ ഒരുക്കുക.",
    en: "Audit pending receivables during Bhukti shift and pre-qualify property/career paperwork.",
  },
  {
    kn: "ಯೋಗಕಾರಕ ಬಲದಲ್ಲಿ ಭೂಮಿ-ಮನೆ ಅಥವಾ ನಾಯಕತ್ವದ ದೊಡ್ಡ ಹೆಜ್ಜೆಯನ್ನು ದೃಢವಾಗಿ ಇಡಿ.",
    hi: "योगकारक बल में गृह-संपत्ति या उच्च नेतृत्व का निर्णायक कदम आत्मविश्वास से बढ़ाएं।",
    mr: "योगकारक बळात घर, जमीन किंवा मोठ्या नेतृत्वाचे पाऊल ठामपणे उचला.",
    ta: "யோககாரக பலத்தில் சொத்து வாங்குதல் அல்லது தலைமைப் பொறுப்பை உறுதியாக ஏற்றுக்கொள்ளுங்கள்.",
    te: "యోగకారక బలంలో ఇల్లు, స్థలం లేదా పెద్ద నాయకత్వ బాధ్యతను ధైర్యంగా చేపట్టండి.",
    ml: "യോഗകാരക ബലത്തിൽ വീട്, ഭൂമി അല്ലെങ്കിൽ വലിയ നേതൃസ്ഥാനം ആത്മവിശ്വാസത്തോടെ ഏറ്റെടുക്കുക.",
    en: "Execute high-conviction property upgrades, structural agreements, or senior leadership roles.",
  },
  {
    kn: "೧೧ನೇ ಮನೆ-ಬುಧ ಬಲದಲ್ಲಿ ವೃತ್ತಿಪರ ನೆಟ್‌ವರ್ಕ್ ವಿಸ್ತರಿಸಿ, ಬುದ್ಧಿವಂತಿಕೆಯ ಆದಾಯ ಹೆಚ್ಚಿಸಿ.",
    hi: "लाभ-बुध बल में विश्वसनीय साझेदारी व व्यावसायिक नेटवर्क से आय के नए द्वार खोलें।",
    mr: "लाभ-बुध योगात विश्वासू व्यावसायिक नेटवर्क वाढवून नवीन उत्पन्न स्रोत सुरू करा.",
    ta: "லாப-புதன் பலத்தில் நம்பகமான தொழில் நட்பு மூலம் புதிய வருமான வழிகளைத் திறவுங்கள்.",
    te: "లాభ-బుధ బలంతో విశ్వసనీయ నెట్‌వర్క్ పెంచి కొత్త ఆదాయ మార్గాలను ప్రారంభించండి.",
    ml: "ലാഭ-ബുധ ബലത്തിൽ വിശ്വസ്ത നെറ്റ്‌വർക്കിലൂടെ പുതിയ വരുമാന മാർഗങ്ങൾ തുറക്കുക.",
    en: "Leverage influential mentors and analytical proposals to lock recurring 11th-house revenue streams.",
  },
  {
    kn: "ಸಂಪಾದಿಸಿದ ಸ್ಥಿರತೆಯನ್ನು ಕುಟುಂಬ ಶಾಂತಿ, ಆರೋಗ್ಯ ಮತ್ತು ದೀರ್ಘಕಾಲೀನ ಉಳಿತಾಯಕ್ಕೆ ಸಮರ್ಪಿಸಿ.",
    hi: "अर्जित सफलता को परिवार, स्वास्थ्य अनुशासन और दीर्घकालीन संपत्ति-सुरक्षा में स्थिर करें।",
    mr: "मिळालेल्या प्रगतीला कौटुंबिक शांतता, आरोग्य व दीर्घकालीन बचतीत स्थिर करा.",
    ta: "பெற்ற வெற்றியை குடும்ப ஒற்றுமை, உடல்நலம் மற்றும் நீண்டகால சேமிப்பில் நிலைப்படுத்துங்கள்.",
    te: "సాధించిన ప్రగతిని కుటుంబ శాంతి, ఆరోగ్యం మరియు దీర్ఘకాలిక పొదుపులో స్థిరపరచండి.",
    ml: "നേടിയ വിജയം കുടുംബ സമാധാനത്തിനും ആരോഗ്യത്തിനും ദീർഘകാല സമ്പാദ്യത്തിനുമായി വിനിയോഗിക്കുക.",
    en: "Consolidate 5-year gains into family wealth reserves, restful sleep, and purposeful mentoring.",
  },
];

function tokenizeWords(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2)
  );
}

export function measurePairwiseSimilarity(a: string, b: string): number {
  const sa = tokenizeWords(a);
  const sb = tokenizeWords(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter += 1;
  return inter / (sa.size + sb.size - inter);
}

/**
 * Rule 4: Generates 5 genuinely unique year-by-year forecast entries grounded in exact Dasha/Bhukti transitions,
 * Gochara transits from Moon, Yogakaraka awareness, and pairwise uniqueness (< 40% word similarity).
 */
export function buildUniqueFiveYearRoadmap(params: {
  astrology: AstrologyDataJSON;
  kundli?: KundliOutput;
  baseYear?: number;
  ayanamsaModel?: AyanamsaModel;
}): UniqueYearRoadmapItem[] {
  const { astrology, kundli, ayanamsaModel = "lahiri" } = params;
  const lang = normalizeSevenLang(astrology.user.language);
  const baseYear = params.baseYear ?? new Date().getFullYear();
  const tables = buildStrictHouseAndRetrogradeTables({ astrology, kundli });
  const drivers = analyzeTopFourChartDrivers(astrology, tables);
  const tCopy = TRANSIT_TONE_7L[lang];

  const resolvedKundli =
    kundli ||
    calculateKundli(
      {
        name: astrology.user.name,
        birthDate: astrology.user.birthDate,
        birthTime: astrology.user.birthTime,
        latitude: 14.5479,
        longitude: 74.3188,
        gender: astrology.user.gender === "female" ? "Female" : astrology.user.gender === "other" ? "Other" : "Male",
      },
      { ayanamsaModel }
    );

  const moonIdx = tables.moonRashiIndex;
  const rows: UniqueYearRoadmapItem[] = [];

  for (let i = 0; i < 5; i += 1) {
    const startY = baseYear + i;
    const endY = startY + 1;
    const yearLabel = `${startY}-${endY}`;
    const startDate = new Date(Date.UTC(startY, 0, 15));
    const endDate = new Date(Date.UTC(endY, 0, 15));
    const midDate = new Date(Date.UTC(startY, 8, 15));

    const birthAgeStart = Math.max(0.1, ageDecimalYearsAt(astrology.user.birthDate, astrology.user.birthTime, 14.5479, 74.3188, startDate));
    const birthAgeEnd = Math.max(0.2, ageDecimalYearsAt(astrology.user.birthDate, astrology.user.birthTime, 14.5479, 74.3188, endDate));
    const birthAgeMid = Math.max(0.15, ageDecimalYearsAt(astrology.user.birthDate, astrology.user.birthTime, 14.5479, 74.3188, midDate));

    const dStart = findPratyantardashaAtAge(resolvedKundli, birthAgeStart);
    const dEnd = findPratyantardashaAtAge(resolvedKundli, birthAgeEnd);
    const dMid = findPratyantardashaAtAge(resolvedKundli, birthAgeMid);

    const mahaLord = dMid?.maha.planet || PlanetName.Moon;
    const bhuktiStart = dStart?.bhukti || dMid?.bhukti || PlanetName.Jupiter;
    const bhuktiEnd = dEnd?.bhukti || bhuktiStart;
    const hasShift = bhuktiStart !== bhuktiEnd;

    const mahaLoc = GRAHA_7L[mahaLord]?.[lang] || mahaLord;
    const bStartLoc = GRAHA_7L[bhuktiStart]?.[lang] || bhuktiStart;
    const bEndLoc = GRAHA_7L[bhuktiEnd]?.[lang] || bhuktiEnd;

    const transits = getTransitsForDate(moonIdx, midDate, ayanamsaModel);
    const shaniHouse = transits[PlanetName.Saturn]?.house ?? 4;
    const guruHouse = transits[PlanetName.Jupiter]?.house ?? 9;
    const rahuHouse = transits[PlanetName.Rahu]?.house ?? 2;
    const shaniRashiIdx = (moonIdx + shaniHouse - 1) % 12;
    const guruRashiIdx = (moonIdx + guruHouse - 1) % 12;
    const shaniRashiNative = RASHI_7L[shaniRashiIdx]?.[lang] || "";
    const guruRashiNative = RASHI_7L[guruRashiIdx]?.[lang] || "";

    const isYogakarakaPhase =
      bhuktiStart === drivers.yogakaraka.planet ||
      bhuktiEnd === drivers.yogakaraka.planet ||
      shaniHouse === 11 ||
      shaniHouse === 3;
    const isKantaka = shaniHouse === 4;

    const rawBaseScore =
      astrology.analysis.fiveYearForecast[i]?.score ??
      (isYogakarakaPhase ? 82 : [2, 5, 7, 9, 11].includes(guruHouse) ? 74 : 64);

    const score = calibrateCautionScore({
      rawScore: rawBaseScore,
      shaniHouseFromMoon: shaniHouse,
      guruHouseFromMoon: guruHouse,
      mahaLord,
      bhuktiLord: bhuktiStart,
      yogakarakaPlanet: drivers.yogakaraka.planet,
    });

    const samvatsaraMeta = getSamvatsaraMetadata(startY - 78);
    const samvatsara =
      astrology.analysis.fiveYearForecast[i]?.samvatsara ||
      (lang === "en" ? samvatsaraMeta.samvatsaraEn : samvatsaraMeta.samvatsaraKn);

    const isPeakTier = score >= 80;
    const isCautionTier = score < 60;

    const activeDashaWindowEn = hasShift
      ? `${yearLabel}: ${mahaLord}–${bhuktiStart} ${tCopy.shiftArrow} ${bhuktiEnd}`
      : `${yearLabel}: ${mahaLord}–${bhuktiStart} • ${tCopy.fullYearLabel}`;

    const activeDashaWindowNative = hasShift
      ? `${yearLabel}: ${mahaLoc}–${bStartLoc} ${tCopy.shiftArrow} ${bEndLoc}`
      : `${yearLabel}: ${mahaLoc}–${bStartLoc} • ${tCopy.fullYearLabel}`;

    const angleTag = isCautionTier
      ? isKantaka
        ? tCopy.kantakaHeading
        : tCopy.consolidationHeading
      : hasShift && i === 1
        ? tCopy.shiftHeading
        : isPeakTier && isYogakarakaPhase
          ? tCopy.yogakarakaPeakHeading
          : i === 3 || bhuktiStart === PlanetName.Mercury || bhuktiEnd === PlanetName.Mercury
            ? tCopy.labhaHeading
            : score >= 80
              ? tCopy.expansionHeading
              : tCopy.steadyHeading;

    const theme = `${activeDashaWindowNative} • ${angleTag}`;

    const oppByYear: Record<number, Record<SevenLang, string>> = {
      0: {
        kn: `${guruRashiNative} ಗೋಚಾರ ಗುರು (${guruHouse}ನೇ ಮನೆ) ಹಾಗೂ ${mahaLoc}-${bStartLoc} ದಶೆಯಿಂದ ವೃತ್ತಿಪರ ಕೌಶಲ್ಯ, ಮನೆ-ಬುನಾದಿ ಮತ್ತು ವಿವೇಕಯುತ ಯೋಜನೆಗೆ ಸ್ಪಷ್ಟ ಬೆಂಬಲ.`,
        hi: `${guruRashiNative} गोचर गुरु (${guruHouse}वां भाव) और ${mahaLoc}-${bStartLoc} दशा से कार्य-कौशल व सुदृढ़ आधार निर्माण।`,
        mr: `${guruRashiNative} गोचर गुरू (${guruHouse}वे स्थान) आणि ${mahaLoc}-${bStartLoc} दशेतून करिअर कौशल्य व मजबूत पाया उभारणी.`,
        ta: `${guruRashiNative} குரு (${guruHouse}ம் இடம்) மற்றும் ${mahaLoc}-${bStartLoc} தசையால் தொழில் திறனும் அடித்தளமும் வலுவாகும்.`,
        te: `${guruRashiNative} గురు (${guruHouse}వ ఇల్లు) మరియు ${mahaLoc}-${bStartLoc} దశతో వృత్తి నైపుణ్యం, స్థిర పునాది బలపడతాయి.`,
        ml: `${guruRashiNative} വ്യാഴം (${guruHouse}-ആം ഭാവം) നൽകുന്ന കരിയർ വളർച്ചയും ഉറച്ച അടിത്തറയും.`,
        en: `${RASHI_7L[guruRashiIdx]?.en} Guru (${guruHouse}th from Moon) in ${mahaLord}–${bhuktiStart} sharpens long-term foundation and work quality.`,
      },
      1: hasShift
        ? {
            kn: `${bStartLoc}ದಿಂದ ${bEndLoc} ಭುಕ್ತಿಗೆ ಪರಿವರ್ತನೆ: ಸ್ಥಗಿತಗೊಂಡ ಕೆಲಸಗಳಿಗೆ ವೇಗ, ಹೊಸ ಹುದ್ದೆ ಮಾತುಕತೆ ಹಾಗೂ ಸಾಲ/ದಾಖಲೆ ಶುದ್ಧೀಕರಣ.`,
            hi: `${bStartLoc} से ${bEndLoc} भुक्ति संधि में रुके कार्यों को गति, नई जिम्मेदारी के संकेत और आर्थिक व्यवस्था में सुधार।`,
            mr: `${bStartLoc} मधून ${bEndLoc} भुक्तीत प्रवेश: रखडलेल्या कामांना गती, नव्या जबाबदारीची चर्चा व कागदपत्रांची पूर्णता.`,
            ta: `${bStartLoc}லிருந்து ${bEndLoc} புக்தி மாற்றத்தில் தேங்கிய பணிகள் வேகமெடுத்து புதிய பொறுப்புகள் தேடி வரும்.`,
            te: `${bStartLoc} నుండి ${bEndLoc} భుక్తి మలుపులో ఆగిపోయిన పనులకు వేగం మరియు కొత్త అవకాశాల సూచనలు.`,
            ml: `${bStartLoc} ഭുക്തിയിൽ നിന്ന് ${bEndLoc} ഭുക്തിയിലേക്കുള്ള മാറ്റം മുടങ്ങിയ കാര്യങ്ങൾക്ക് വേഗത നൽകും.`,
            en: `From ${bhuktiStart} to ${bhuktiEnd} Bhukti shift unblocks stalled agreements and opens fresh career lanes.`,
          }
        : {
            kn: `ಪೂರ್ಣ ವರ್ಷ ${bStartLoc} ಭುಕ್ತಿ ವೇಗ: ನಿರಂತರ ಪರಿಶ್ರಮದಿಂದ ಸ್ಥಗಿತಗೊಂಡ ಯೋಜನೆಗಳಿಗೆ ಚಾಲನೆ, ಹಣಕಾಸು ಶಿಸ್ತು ಹಾಗೂ ಸ್ಥಿರ ವೃತ್ತಿ ಮುನ್ನಡೆ.`,
            hi: `पूर्ण वर्ष ${bStartLoc} भुक्ति का निरंतर संवेग: अटके कार्यों को गति, सुव्यवस्थित बजट और करियर में सधी हुई प्रगति।`,
            mr: `संपूर्ण वर्ष ${bStartLoc} भुक्तीचा स्थिर वेग: रखडलेल्या कामांना गती, आर्थिक नियोजन व करिअरमध्ये भक्कम प्रगती.`,
            ta: `முழு ஆண்டு ${bStartLoc} புக்தி வேகம்: தேங்கிய பணிகள் சீராகி நிலையான தொழில் முன்னேற்றம் தரும்.`,
            te: `పూర్తి సంవత్సరం ${bStartLoc} భుక్తి గమనం: ఆగిన పనులు ముందుకు సాగి స్థిరమైన వృత్తి పురోగతి కలుగుతుంది.`,
            ml: `പൂർണ്ണ വർഷ ${bStartLoc} ഭുക്തി പ്രവാഹം: മുടങ്ങിയ പദ്ധതികൾക്ക് തുടർച്ചയും കരിയർ പുരോഗതിയും നൽകും.`,
            en: `Full-Year ${bhuktiStart} Bhukti Momentum: steady acceleration clears backlog and strengthens career positioning.`,
          },
      2: isCautionTier
        ? {
            kn: `${bStartLoc} ಭುಕ್ತಿಯು ನಿಮ್ಮ ೪ನೇ ಮನೆಯ ಯೋಗಕಾರಕ ಆಸ್ತಿ-ಸ್ಥಿರತೆ ಯೋಜನೆಗಳನ್ನು ತೆರೆಯುತ್ತದೆ; ಆದರೆ ${shaniRashiNative} ಸಂಚಾರದಲ್ಲಿ ಅತಿಯಾದ ಸಾಲ-ಹೂಡಿಕೆ ತಪ್ಪಿಸಿ ಹಂತ-ಹಂತವಾಗಿ ನಿರ್ಮಿಸಿ.`,
            hi: `${bStartLoc} भुक्ति आपके भूमि-भवन व स्थिरता की नींव सक्रिय करती है, परंतु गोचर संयम के बीच बिना अधिक ऋण लिए सधे कदमों से आगे बढ़ें।`,
            mr: `${bStartLoc} भुक्ती मालमत्ता व पायाभरणीच्या योजनांना चालना देते; गोचर दक्षतेत मोठे कर्ज टाळून टप्प्याटप्प्याने प्रगती साधा.`,
            ta: `${bStartLoc} புக்தி வீடு-சொத்து அடித்தளத்தைத் திறக்கும்; ஆனால் கோசார எச்சரிக்கையால் அதிகக் கடன் தவிர்த்து நிதானமாகச் செயல்படுங்கள்.`,
            te: `${bStartLoc} భుక్తి గృహ-స్థిరాస్తి ప్రణాళికలను కదిలిస్తుంది; గోచార జాగ్రత్త మధ్య అతి రుణాలు లేకుండా క్రమంగా నిర్మించండి.`,
            ml: `${bStartLoc} ഭുക്തി വസ്തു-ഭവനം അടിത്തറയ്ക്ക് തുടക്കമിടും; എങ്കിലും ഗോചര കരുതലിൽ അധിക ബാധ്യതകളില്ലാതെ പടിപടിയായി മുന്നേറുക.`,
            en: `${bhuktiStart} Bhukti activates Yogakaraka property & foundation plans, while cautious transit calls for disciplined pacing without over-leveraging.`,
          }
        : isPeakTier
          ? {
              kn: `ಯೋಗಕಾರಕ ${drivers.yogakaraka.planet === PlanetName.Saturn ? "ಶನಿ" : bStartLoc} ಬಲದೊಂದಿಗೆ ${shaniRashiNative} ಶನಿ-${bStartLoc} ಫಲ: ಭೂಮಿ-ಗೃಹ ಖರೀದಿ, ಉನ್ನತ ಅಧಿಕಾರ ಹಾಗೂ ಪ್ರತಿಷ್ಠೆಯ ಸುವರ್ಣ ಶಿಖರ.`,
              hi: `योगकारक ${bStartLoc} चरण में भूमि-भवन योग, वरिष्ठ नेतृत्व एवं दीर्घकालीन प्रतिष्ठा का स्वर्ण शिखर।`,
              mr: `योगकारक ${bStartLoc} काळात जमीन-घर खरेदी, उच्च नेतृत्व व दीर्घकालीन प्रतिष्ठेचे सुवर्ण शिखर.`,
              ta: `யோககாரக ${bStartLoc} பலத்தில் சொத்து சேர்க்கை, பதவி உயர்வு மற்றும் சமூக மதிப்பு உச்சம் பெறும்.`,
              te: `యోగకారక ${bStartLoc} బలంలో స్థిరాస్తి కొనుగోలు, ఉన్నత అధికారం మరియు గౌరవ స్వర్ణ శిఖరం.`,
              ml: `യോഗകാരക ${bStartLoc} കാലഘട്ടത്തിൽ വീട്, വസ്തു നേട്ടവും ഉന്നത നേതൃപദവിയും.`,
              en: `Yogakaraka breakthrough unlocks real-estate closing, authoritative promotion, and public acclaim.`,
            }
          : {
              kn: `ಯೋಗಕಾರಕ ${drivers.yogakaraka.planet === PlanetName.Saturn ? "ಶನಿ" : bStartLoc} ಬೆಂಬಲದೊಂದಿಗೆ ಸ್ಥಿರಾಸ್ತಿ ಯೋಜನೆ, ಜವಾಬ್ದಾರಿ ಹೆಚ್ಚಳ ಹಾಗೂ ಹಂತ-ಹಂತದ ವೃತ್ತಿ ಪ್ರಗತಿ.`,
              hi: `${bStartLoc} चरण में संपत्ति योजना, जिम्मेदारियों में वृद्धि और संतुलित व्यावसायिक प्रगति।`,
              mr: `${bStartLoc} टप्प्यात मालमत्ता नियोजन, जबाबदारीत वाढ आणि स्थिर व्यावसायिक प्रगती.`,
              ta: `${bStartLoc} காலத்தில் சொத்து திட்டமிடல், பொறுப்பு உயர்வு மற்றும் நிலையான வளர்ச்சி கிட்டும்.`,
              te: `${bStartLoc} దశలో ఆస్తి ప్రణాళిక, బాధ్యతల పెరుగుదల మరియు నిలకడైన వృత్తి అభివృద్ధి.`,
              ml: `${bStartLoc} ഘട്ടത്തിൽ വസ്തു ആസൂത്രണം, ഉത്തരവാദിത്ത വർദ്ധനവ്, സ്ഥിര പുരോഗതി.`,
              en: `${bhuktiStart} phase supports structured property planning, growing authority, and steady career rise.`,
            },
      3: {
        kn: `೧೧ನೇ ಮನೆಯ ${bEndLoc} ಮತ್ತು ${guruHouse}ನೇ ಗೋಚಾರ ಗುರುವಿನ ಅನುಗ್ರಹದಿಂದ ಆದಾಯ ಮೂಲಗಳ ಗುಣಾತ್ಮಕ ವೃದ್ಧಿ ಹಾಗೂ ಪ್ರಭಾವಿ ಮಿತ್ರರ ಸಹಕಾರ.`,
        hi: `एकादश-लाभ एवं ${bEndLoc} के संयोग से नए आय स्रोत, व्यापारिक साझेदारी व प्रतिष्ठित मित्रों का सहयोग।`,
        mr: `लाभेश ${bEndLoc} व गोचर गुरूच्या कृपेने उत्पन्नाचे नवे स्रोत व प्रभावी मित्रांचे मोलाचे सहकार्य.`,
        ta: `லாப ஸ்தான ${bEndLoc} பலத்தால் புதிய வருமான வழிகள் மற்றும் செல்வாக்குமிக்க நட்பு வலுப்பெறும்.`,
        te: `లాభ స్థాన ${bEndLoc} అనుగ్రహంతో కొత్త ఆదాయ మార్గాలు మరియు ప్రభావవంతమైన మిత్రుల సహకారం.`,
        ml: `ലാഭ ഭാവത്തിലെ ${bEndLoc} ബലത്താൽ പുതിയ വരുമാന മാർഗങ്ങളും മികച്ച സൗഹൃദ സഹായവും.`,
        en: `Labha Bhukti & network synergy multiplies cashflow, scalable client wins, and strategic alliances.`,
      },
      4: {
        kn: `೫ ವರ್ಷದ ಸಾಧನೆಯ ಸಾರ್ವಭೌಮ ಫಲ: ${mahaLoc}-${bEndLoc} ಅವಧಿಯಲ್ಲಿ ಕುಟುಂಬ ಸಂಭ್ರಮ, ಹೂಡಿಕೆ ಲಾಭ ಹಾಗೂ ಮನಃಶಾಂತಿಯ ಸ್ಥಿರತೆ.`,
        hi: `${mahaLoc}-${bEndLoc} चरण में पंचवर्षीय परिश्रम का पूर्ण फल, पारिवारिक उत्सव और स्थायी आर्थिक शांति।`,
        mr: `${mahaLoc}-${bEndLoc} काळात पाच वर्षांच्या मेहनतीचे सुवर्ण फळ, कौटुंबिक आनंद व आर्थिक स्थैर्य.`,
        ta: `${mahaLoc}-${bEndLoc} காலத்தில் 5 ஆண்டு உழைப்பின் முழு பலனும் குடும்ப சுபநிகழ்வுகளும் மன அமைதியும் கிட்டும்.`,
        te: `${mahaLoc}-${bEndLoc} దశలో ఐదేళ్ల శ్రమకు సంపూర్ణ ఫలం, కుటుంబ వేడుకలు మరియు ఆర్థిక ప్రశాంతత.`,
        ml: `${mahaLoc}-${bEndLoc} കാലത്ത് അഞ്ചുവർഷത്തെ അധ്വാനത്തിന്റെ പൂർണ്ണ ഫലവും കുടുംബ ഐക്യവും.`,
        en: `${mahaLord}–${bhuktiEnd} delivers long-horizon harvest, family milestones, and serene financial equilibrium.`,
      },
    };

    const cautionByYear: Record<number, Record<SevenLang, string>> = {
      0: {
        kn: `${shaniRashiNative} ಕಂಟಕ ಶನಿ (${shaniHouse}ನೇ ಮನೆ) ಕಾರಣ ಕೆಲಸದ ಒತ್ತಡ ಮತ್ತು ಮೌಖಿಕ ಖಾತ್ರಿ ಬೇಡ; ಶುಕ್ರವಾರ/ಸೋಮವಾರ ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ.`,
        hi: `कंटक शनि (${shaniHouse}वां भाव) में काम का दबाव रहेगा; मौखिक वित्तीय गारंटी से बचें व नींद नियमित रखें।`,
        mr: `कंटक शनी (${shaniHouse}वे स्थान) मुळे कामाचा ताण वाढेल; तोंडी आर्थिक हमी टाळा व कागदपत्रे तपासा.`,
        ta: `கண்டக சனி (${shaniHouse}ம் இடம்) காலத்தில் பணிச்சுமை அதிகம்; எழுத்துப்பூர்வ ஆவணமின்றி ஒப்பந்தம் வேண்டாம்.`,
        te: `కంటక శని (${shaniHouse}వ ఇల్లు) వల్ల పని ఒత్తిడి ఉంటుంది; మౌఖిక ఆర్థిక హామీలు ఇవ్వకండి.`,
        ml: `കണ്ടക ശനി (${shaniHouse}-ആം ഭാവം) ആയതിനാൽ ജോലിഭാരം ശ്രദ്ധിക്കുക; വാക്കാലുള്ള സാമ്പത്തിക ഉറപ്പുകൾ ഒഴിവാക്കുക.`,
        en: `During Kantaka Shani (${shaniHouse}th from Moon), guard against overwork and skip verbal financial guarantees.`,
      },
      1: {
        kn: `ಭುಕ್ತಿ ಬದಲಾವಣೆಯ ಮಧ್ಯೆ ಅವಸರದ ಉದ್ಯೋಗ ಬದಲಾವಣೆ ಅಥವಾ ರಾಹು (${rahuHouse}ನೇ ಮನೆ) ಅತಿ ಆಲೋಚನೆ ಬೇಡ; ತಾಳ್ಮೆಯ ಸಂವಹನ ಇರಲಿ.`,
        hi: `दशा-संधि में जल्दबाजी से नौकरी या बड़ा निवेश न बदलें; राहु के प्रभाव में शांत संवाद रखें।`,
        mr: `दशा बदलात घाईने नोकरी बदल किंवा मोठा धोका पत्करू नका; संवादात शांतता राखा.`,
        ta: `புக்தி மாற்றத்தில் அவசரமாக வேலை மாறாதீர்கள்; ராகுவின் சிந்தனை வேகத்தை அமைதிப்படுத்துங்கள்.`,
        te: `భుక్తి మారే సమయంలో తొందరపడి ఉద్యోగం మారకండి; అతి ఆలోచనలకు దూరంగా ఉండండి.`,
        ml: `ഭുക്തി മാറ്റത്തിനിടെ തിരക്കിട്ട് തൊഴിൽ മാറ്റരുത്; അമിത ചിന്ത നിയന്ത്രിക്കുക.`,
        en: `Avoid abrupt job jumps mid-transition; stabilize Moon-Rahu impatience before finalizing deals.`,
      },
      2: {
        kn: `ಆಸ್ತಿ/ಅಧಿಕಾರದ ವೇಗದಲ್ಲಿ ಕುಟುಂಬ ಸಮಯವನ್ನು ನಿರ್ಲಕ್ಷಿಸಬೇಡಿ; ಶನಿವಾರದ ವಿಶ್ರಾಂತಿ ಮತ್ತು ಬೆನ್ನು/ಸಂಧಿ ಆರೋಗ್ಯ ರಕ್ಷಿಸಿ.`,
        hi: `बड़ी सफलता व प्रॉपर्टी कार्यों के बीच परिवार को समय दें; अधिक भागदौड़ से थकान न आने दें।`,
        mr: `मोठ्या यशाच्या व प्रॉपर्टी कामांच्या गडबडीत कुटुंबाला वेळ द्या; थकवा टाळा.`,
        ta: `பெரிய வெற்றிகளின் போது குடும்ப நேரத்தைத் தவறவிடாதீர்கள்; உடல் ஓய்வில் கவனம் தேவை.`,
        te: `ఆస్తి మరియు పదవి వేగంలో కుటుంబ సమయాన్ని నిర్లక్ష్యం చేయకండి; తగిన విశ్రాంతి తీసుకోండి.`,
        ml: `വലിയ നേട്ടങ്ങൾക്കിടയിൽ കുടുംബ സമയം നഷ്ടപ്പെടുത്തരുത്; മതിയായ വിശ്രമം ഉറപ്പാക്കുക.`,
        en: `Do not let rapid ambition crowd out family evenings or physical recovery rest.`,
      },
      3: {
        kn: `ಆದಾಯ ಹೆಚ್ಚಿದಂತೆ ಅನಗತ್ಯ ವೈಭೋಗ ಅಥವಾ ಪರಿಚಿತರಿಗೆ ಅಪರಿಮಿತ ಸಾಲ ನೀಡುವುದನ್ನು ತಡೆಯಿರಿ; ತೆರಿಗೆ/ಬಜೆಟ್ ಪಾರದರ್ಶಕವಾಗಿಡಿ.`,
        hi: `आय बढ़ने पर अनावश्यक दिखावे या बिना सोचे उधार देने से बचें; बचत का नियम निभाएं।`,
        mr: `उत्पन्न वाढल्यावर अनावश्यक खर्च किंवा विनाचौकशी उसने पैसे देणे टाळा; बचत ठेवा.`,
        ta: `வருமானம் கூடும்போது தேவையற்ற ஆடம்பர செலவையும் கடன் கொடுப்பதையும் கட்டுப்படுத்துங்கள்.`,
        te: `ఆదాయం పెరిగినప్పుడు అనవసర ఖర్చులు మరియు అప్పులు ఇవ్వడం నియంత్రించండి.`,
        ml: `വരുമാനം കൂടുമ്പോൾ അനാവശ്യ ചെലവുകളും കടം നൽകലും ഒഴിവാക്കുക.`,
        en: `Keep lifestyle inflation and impulsive lending out while scaling new revenue sources.`,
      },
      4: {
        kn: `ದಶಾಂತರ್ದಶೆ ಸಮತೋಲನದಲ್ಲಿ ಜಡತ್ವ ಬರದಂತೆ ನೋಡಿಕೊಳ್ಳಿ; ಹೊಸ ಪೀಳಿಗೆಗೆ ಮಾರ್ಗದರ್ಶನ ಹಾಗೂ ನಿಯಮಿತ ಧ್ಯಾನ ಮುಂದುವರಿಸಿ.`,
        hi: `स्थिरता के वर्ष में आलस्य से बचें; स्वास्थ्य जांच और नियमित ध्यान-योग जारी रखें।`,
        mr: `स्थैर्याच्या वर्षात आळस टाळा; नियमित आरोग्य तपासणी व ध्यान सुरू ठेवा.`,
        ta: `நிறைவான ஆண்டில் சோம்பலைத் தவிர்த்து, தியானத்தையும் உடல் பயிற்சியையும் தொடருங்கள்.`,
        te: `స్థిరత్వం ఉన్న సంవత్సరంలో బద్ధకం వద్దు; ఆరోగ్యం మరియు ధ్యానం కొనసాగించండి.`,
        ml: `സ്ഥിരതയുള്ള ഈ വർഷത്തിൽ അലസത ഒഴിവാക്കി ധ്യാനവും ആരോഗ്യവും തുടരുക.`,
        en: `Guard against complacency after wins; sustain preventive health checks and mentor family.`,
      },
    };

    const actionRule = pick7(ACTION_RULES_BY_INDEX_7L[i]!, lang);

    rows.push({
      year: startY,
      yearLabel,
      samvatsara,
      score,
      activeDashaWindowEn,
      activeDashaWindowNative,
      theme: sanitizeFearMongeringText(theme, lang),
      keyOpportunity: sanitizeFearMongeringText(pick7(oppByYear[i]!, lang), lang),
      caution: sanitizeFearMongeringText(pick7(cautionByYear[i]!, lang), lang),
      oneLineActionRule: actionRule,
    });
  }

  return rows;
}

/** Rule 5: Age-35 Adult Five Essential Life Domains for Story Bible / Screenplay / Audit. */
export function buildAgeCalibratedLifeDomainsGuide(age: number): string[] {
  if (age >= 22 && age <= 58) {
    return [
      "1. Career/Business Pressure & Growth Strategy (Lagna Lord + 10th house + active Dasha/Bhukti execution)",
      "2. Money, Savings & Real-Estate / Property Timing (Yogakaraka / 4th-11th house Stellium timing)",
      "3. Marriage, Partner Harmony & Family Peace (7th/2nd house & daily emotional communication)",
      "4. Mental Peace (Moon-Rahu Overthinking Reset) & Sleep/Health Balance (12th house energy spend / rest)",
      "5. Next 5-Year Strategic Roadmap (2026–2031 unique year-by-year Dasha + Gochara sequence)",
    ];
  }
  if (age < 22) {
    return [
      "1. Study Focus, Curiosity & Skill Foundations",
      "2. Creative Talent & Peer/Family Support",
      "3. Emotional Calm & Screen/Sleep Discipline",
      "4. Healthy Habits & Mentorship",
      "5. 5-Year Academic & Future Path Roadmap",
    ];
  }
  return [
    "1. Peaceful Legacy & Advisory Wisdom",
    "2. Joint Mobility, Heart & Restful Vitality",
    "3. Family Harmony & Blessings for Next Generation",
    "4. Devotional Calm & Mindful Detachment",
    "5. 5-Year Sacred Pilgrimage & Well-Being Roadmap",
  ];
}
