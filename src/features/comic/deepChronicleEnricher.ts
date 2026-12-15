/**
 * ============================================================================
 * BAGGONA PANCHANGA — DEEP 18-CHAPTER DESTINY CHRONICLE ENRICHER (36 STORY PAGES)
 * ============================================================================
 * Stage 1 of the Graphic Novel Pipeline:
 *   Synthesizes an authentic, full-life chronicle (Birth -> Today -> Next 5 Years)
 *   covering all major life pillars requested by the devotee:
 *     01. Birth Sky, 6-Anga Panchanga & Core Superpower
 *     02. Birth-to-Today Vimshottari Life Timeline & Past Chapters
 *     03. Father (Pitru), Dharma & Paternal Strength (9th House & Surya)
 *     04. Mother (Matru), Emotional Roots & Home Bliss (4th House & Chandra)
 *     05. Education, Memory & Analytical Wisdom (Vidya, Budha & Guru)
 *     06. Career, Ambition & Karma Path (10th House & Shani)
 *     07. Wealth, Real Estate, Land & Assets / Asthi (2nd, 11th, 4th & Kuja)
 *     08. Marriage, Partnership & Harmonious Bonds (7th House & Shukra — Age-Aware)
 *     09. Children, Family Interlocking & Domestic Functions / Celebrations (5th & Muhurta)
 *     10. Health, Vitality & Preventive Shield / Aarogya (1st, 6th, 8th Houses)
 *     11. Benefic Yogas & How They Manifest in Everyday Life (With Examples)
 *     12. Doshas, Maandi Knot & Fear-Free Truth (With Relatable Example & Shield)
 *     13. Happening Right Now — Mahadasha, Bhukti, Tarabala & Bhrigu Bindu
 *     14. Live Cosmic Weather — Shani, Guru & Rahu/Ketu Gochara
 *     15. Near Horizon (Years 1–2): Golden Windows & Turning Seasons
 *     16. Harvest Horizon (Years 3–5): Long-Term Momentum & Growth Wave
 *     17. Auspicious Ceremonies, Temple Pilgrimage & Practical Remedies
 *     18. Personal Yogi Compass, Nakshatra Vriksha & Grand Ashirvada
 *
 * Every chapter produces TWO rich 6+ line editorial/mentor paragraphs (chart analysis
 * + relatable everyday life example), authentic devotee questions & realizations,
 * narrator transitions, astrological anchor chips, and optional milestone diagrams.
 */

import type { AyanamsaModel, KundliInput, KundliOutput, PlanetName } from "../../core/AstroTypes";
import { ageDecimalYearsAt } from "../../core/birthTime";
import { generateDashaTimeline } from "../../core/DashaBhuktiEngine";
import { computeKundliInsights, rashiIndexInHouse, signLord, type YogaId } from "../../core/KundliInsightsEngine";
import { compute5YearMasterPrediction, type FiveYearPredictionPayload } from "../fiveYearPrediction/fiveYearPredictionEngine";
import type { SixLang } from "../fiveYearPrediction/fiveYearLocale";
import { prepareSampoornaMaster25CoreSync } from "../../services/sampoornaMaster25Service";
import {
  GRAHA_7L,
  RASHI_7L,
  YOGA_LABELS_7L,
  normalizeSevenLang,
  pick7,
  toNativeDigits7L,
  type SevenLang,
} from "../../services/sampoornaMaster25Locale7L";
import { buildChapterFullSheetExtension, stripExampleMetaPrefix } from "./deepChronicleExtensions";
import type { ComicAgeBracket, ComicFocusTheme, ComicLanguage, ComicSceneTheme, LifeMilestoneEntry } from "./types";

export interface DeepChronicleAstroFact {
  label: string;
  value: string;
}

export interface DeepChronicleChapter {
  chapterNumber: number;
  domainTag: string;
  title: string;
  actBadge: string;
  scene: ComicSceneTheme;
  narratorIntro: string;
  devoteeQuestion: string;
  narratorChartLead: string;
  panditParagraph1: string;
  narratorExampleLead: string;
  panditParagraph2Example: string;
  followUpSceneLead?: string;
  followUpQuestion?: string;
  actionSignalLead?: string;
  panditParagraph3Guidance?: string;
  practicalTakeaway?: string;
  narratorReflectionLead: string;
  devoteeReflection: string;
  panditBlessing: string;
  sfxBadgeSpreadA: string;
  sfxBadgeSpreadB: string;
  astroFacts: DeepChronicleAstroFact[];
  diagramKind?: "rashi-chart" | "life-timeline" | "dasha-compass" | "five-year-wave" | "dosha-shield" | "power-seal";
}

export interface DeepDestinyChronicle {
  targetLang: SevenLang;
  devoteeName: string;
  heroTitle: string;
  gender: "Male" | "Female";
  ageYears: number;
  ageBracket: ComicAgeBracket;
  isMinor: boolean;
  isMarried: boolean;
  focusTheme: ComicFocusTheme;
  m25Core: ReturnType<typeof prepareSampoornaMaster25CoreSync>;
  fiveYear: FiveYearPredictionPayload;
  insights: ReturnType<typeof computeKundliInsights>;
  milestones: LifeMilestoneEntry[];
  chapters: DeepChronicleChapter[];
}

function getHousePlacementSummary(
  kundli: KundliOutput,
  lagnaRashiIdx: number,
  house: number,
  lang: SevenLang
): {
  rashiName: string;
  lordName: string;
  lordHouse: number;
  lordRashi: string;
  occupantsText: string;
} {
  const houseRashiIdx = rashiIndexInHouse(lagnaRashiIdx, house);
  const lordGraha = signLord(houseRashiIdx);
  const lordPlanet = kundli.planets.find((p) => p.name === lordGraha);
  const lordRashiIdx = lordPlanet ? lordPlanet.rashi.index : houseRashiIdx;
  const lordHouse = lordPlanet ? (((lordRashiIdx - lagnaRashiIdx + 12) % 12) + 1) : house;
  const occupants = kundli.planets.filter((p) => p.rashi.index === houseRashiIdx);

  const emptyOccupantText = pick7(
    {
      kn: "ಗ್ರಹ ರಹಿತ (ಅಧಿಪತಿ ನಿಯಂತ್ರಿತ)",
      mr: "रिक्त भाव (स्वामी नियंत्रित)",
      hi: "रिक्त भाव (स्वामी नियंत्रित)",
      te: "గ్రహరహిత స్థానం (అధిపతి బలం)",
      ta: "கிரகமற்ற வீடு (அதிபதி பலம்)",
      ml: "ഗ്രഹരഹിതം (അധിപതി നിയന്ത്രിതം)",
      en: "Empty sign (steered by its lord)",
    },
    lang
  );

  const occupantsText =
    occupants.length > 0
      ? occupants.map((p) => GRAHA_7L[p.name]?.[lang] || p.name).join(", ")
      : emptyOccupantText;

  return {
    rashiName: RASHI_7L[houseRashiIdx]?.[lang] || "",
    lordName: GRAHA_7L[lordGraha]?.[lang] || String(lordGraha),
    lordHouse,
    lordRashi: RASHI_7L[lordRashiIdx]?.[lang] || "",
    occupantsText,
  };
}

function getPlanetPlacementSummary(
  kundli: KundliOutput,
  lagnaRashiIdx: number,
  planetName: PlanetName,
  lang: SevenLang
): { house: number; rashi: string; planetLabel: string } {
  const p = kundli.planets.find((pl) => pl.name === planetName);
  const rashiIdx = p ? p.rashi.index : lagnaRashiIdx;
  const house = p ? (((rashiIdx - lagnaRashiIdx + 12) % 12) + 1) : 1;
  return {
    house,
    rashi: RASHI_7L[rashiIdx]?.[lang] || "",
    planetLabel: GRAHA_7L[planetName]?.[lang] || String(planetName),
  };
}

function resolveAgeBracket(ageYears: number): ComicAgeBracket {
  if (ageYears < 2) return "infant";
  if (ageYears < 6) return "early_child";
  if (ageYears < 13) return "tween";
  if (ageYears < 18) return "adolescent";
  if (ageYears < 25) return "young_adult";
  if (ageYears < 31) return "late_20s";
  if (ageYears < 37) return "early_30s";
  if (ageYears < 46) return "late_30s";
  if (ageYears < 60) return "midlife";
  return "senior";
}

function joinCleanParas(first: string, second?: string, third?: string): string {
  return [first, second, third]
    .map((s) => (s || "").trim())
    .filter((s) => s.length > 0)
    .join(" ");
}

function clipCleanSentence(text: string | undefined, maxLen = 460): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastPunct = Math.max(slice.lastIndexOf("."), slice.lastIndexOf("।"), slice.lastIndexOf("!"));
  if (lastPunct > maxLen * 0.55) {
    return slice.slice(0, lastPunct + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim();
}

export function buildDeepDestinyChronicle(params: {
  kundli: KundliOutput;
  input: KundliInput;
  language: ComicLanguage | string;
  focusTheme?: ComicFocusTheme;
  ayanamsaModel?: AyanamsaModel;
  referenceDate?: Date;
  variationStep?: number;
}): DeepDestinyChronicle {
  const lang = normalizeSevenLang(params.language);
  const now = params.referenceDate || new Date();
  const birthDate = params.input.birthDate || "1990-01-01";
  const birthTime = params.input.birthTime || "12:00";
  const lat = params.input.latitude ?? 14.5479;
  const lng = params.input.longitude ?? 74.3188;
  const ageYears = Math.max(0.2, ageDecimalYearsAt(birthDate, birthTime, lat, lng, now));
  const ageBracket = resolveAgeBracket(ageYears);
  const gender: "Male" | "Female" =
    String(params.input.gender || "Male").toLowerCase().startsWith("f") ? "Female" : "Male";
  const isMinor = ageYears < 18;
  const maritalStr = String(params.input.maritalStatus || "").toLowerCase();
  const isMarried =
    !isMinor &&
    (maritalStr.includes("married") && !maritalStr.includes("unmarried")) ||
    Boolean((params.input as any)?.hasChildren);
  const focusTheme: ComicFocusTheme = params.focusTheme || (isMinor ? "spiritual" : "career");

  // 1. Run Sampoorna25 Core Engine synchronously across all 7 scripts (with native ml)
  const m25Core = prepareSampoornaMaster25CoreSync(
    {
      result: params.kundli,
      input: {
        ...params.input,
        birthDate,
        birthTime,
        gender,
        latitude: lat,
        longitude: lng,
      },
    },
    lang,
    { narrativeVariant: params.variationStep ?? 0 }
  );

  // 2. Run 5-Year Prediction Engine (use 'en' fallback only for internal numeric structure when lang==='ml')
  const fiveYearLang: SixLang = lang === "ml" ? "en" : lang;
  const fiveYear = compute5YearMasterPrediction(
    params.kundli,
    birthDate,
    birthTime,
    fiveYearLang,
    m25Core.localizedDevoteeName,
    now.getFullYear(),
    {
      gender,
      maritalStatus: params.input.maritalStatus,
      latitude: lat,
      longitude: lng,
      pincode: params.input.pincode,
      ayanamsa: params.ayanamsaModel,
    }
  );

  // 3. Chart Insights & Past-to-Today Dasha Timeline
  const insights = computeKundliInsights(params.kundli);
  const timeline = generateDashaTimeline(params.kundli, Math.max(30, Math.ceil(ageYears) + 12));
  const ageInt = Math.max(1, Math.floor(ageYears));
  const milestones: LifeMilestoneEntry[] = timeline
    .filter((seg) => seg.startAge <= ageYears + 6 && seg.endAge >= 0)
    .slice(0, 6)
    .map((seg) => {
      const startInt = Math.max(0, Math.round(seg.startAge));
      const endInt = Math.max(startInt + 1, Math.round(seg.endAge));
      const isCurrent = ageYears >= seg.startAge && ageYears < seg.endAge;
      return {
        eraTitle:
          startInt === 0
            ? pick7({ kn: "ಬಾಲ್ಯ", mr: "बालपण", hi: "बाल्यावस्था", te: "బాల్యం", ta: "குழந்தைப் பருவம்", ml: "ബാല്യം", en: "Early Childhood" }, lang)
            : startInt < 22
            ? pick7({ kn: "ಶಿಕ್ಷಣ/ಯೌವನ", mr: "शिक्षण/तारुण्य", hi: "विद्या/युवावस्था", te: "విద్య/యవ్వనం", ta: "கல்வி/இளமை", ml: "വിദ്യ/യൗവനം", en: "Growth & Learning" }, lang)
            : pick7({ kn: "ಪ್ರಬುದ್ಧ ಘಟ್ಟ", mr: "प्रगतीचा टप्पा", hi: "कर्म एवं निर्माण", te: "కర్మ & నిర్మాణం", ta: "செயல் & வளர்ச்சி", ml: "കർമ്മ-വളർച്ച ഘട്ടം", en: "Action & Building" }, lang),
        ageRange: `${toNativeDigits7L(startInt, lang)}–${toNativeDigits7L(endInt, lang)}`,
        dashaLord: GRAHA_7L[seg.planet]?.[lang] || String(seg.planet),
        theme: isCurrent
          ? pick7({ kn: "ಪ್ರಸ್ತುತ ಸಕ್ರಿಯ", mr: "सध्या सुरू", hi: "वर्तमान सक्रिय", te: "ప్రస్తుత దశ", ta: "தற்போதைய தசை", ml: "നിലവിലെ ദശ", en: "Active Now" }, lang)
          : pick7({ kn: "ಪೂರ್ಣಗೊಂಡ ಪಾಠ", mr: "पूर्ण टप्पा", hi: "बीता अनुभव", te: "గడిచిన పాఠం", ta: "கடந்த பாடம்", ml: "കഴിഞ്ഞ ഘട്ടം", en: "Completed Chapter" }, lang),
        isCurrent,
      };
    });

  // Convenience shorthands
  const n = (v: number | string) => toNativeDigits7L(v, lang);
  const name = m25Core.localizedDevoteeName;
  const chByNum = new Map(m25Core.chapters.map((c) => [c.chapterNumber, c]));
  const chapText = (num: number, maxLen = 430): string => {
    const ch = chByNum.get(num);
    if (!ch) return "";
    return clipCleanSentence(ch.paragraphs.slice(0, 2).join(" "), maxLen);
  };

  // Exact houses & planets for Dad, Mom, Education, Career, Asthi/Wealth, Marriage, Children, Health
  const lagnaIdx = m25Core.lagnaRashiIdx;
  const h9 = getHousePlacementSummary(params.kundli, lagnaIdx, 9, lang);
  const h4 = getHousePlacementSummary(params.kundli, lagnaIdx, 4, lang);
  const h5 = getHousePlacementSummary(params.kundli, lagnaIdx, 5, lang);
  const h6 = getHousePlacementSummary(params.kundli, lagnaIdx, 6, lang);
  const h7 = getHousePlacementSummary(params.kundli, lagnaIdx, 7, lang);
  const h8 = getHousePlacementSummary(params.kundli, lagnaIdx, 8, lang);
  const h10 = getHousePlacementSummary(params.kundli, lagnaIdx, 10, lang);
  const h2 = getHousePlacementSummary(params.kundli, lagnaIdx, 2, lang);
  const h11 = getHousePlacementSummary(params.kundli, lagnaIdx, 11, lang);

  const sunPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Sun" as PlanetName, lang);
  const moonPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Moon" as PlanetName, lang);
  const marsPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Mars" as PlanetName, lang);
  const mercPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Mercury" as PlanetName, lang);
  const jupPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Jupiter" as PlanetName, lang);
  const venPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Venus" as PlanetName, lang);
  const satPl = getPlanetPlacementSummary(params.kundli, lagnaIdx, "Saturn" as PlanetName, lang);

  // Detected Benefic Yogas vs Mild Caution Yogas
  const beneficYogas: YogaId[] = insights.yogas.filter((y) => y !== "kemadruma");
  const yogaNamesList =
    beneficYogas.length > 0
      ? beneficYogas.map((y) => YOGA_LABELS_7L[y]?.[lang] || y).join(", ")
      : m25Core.detectedYogasSummary;

  const doshaSummaryList =
    m25Core.activeDoshaProfiles.length > 0
      ? m25Core.activeDoshaProfiles.map((d) => `${d.title} (${d.severityLabel})`).join(" • ")
      : pick7(
          {
            kn: "ಗಂಭೀರ ಮಹಾ ದೋಷವಿಲ್ಲ — ಸಮತೋಲಿತ ಜಾತಕ",
            mr: "कोणताही मोठा दोष नाही — संतुलित पत्रिका",
            hi: "कोई गंभीर दोष नहीं — संतुलित कुंडली",
            te: "తీవ్ర దోషాలు లేవు — సమతుల్య జాతకం",
            ta: "தீவிர தோஷமில்லை — சமநிலையான ஜாதகம்",
            ml: "കടുത്ത ദോഷങ്ങളില്ല — സന്തുലിത ജാതകം",
            en: "No Heavy Critical Dosha — Clean Karmic Canvas",
          },
          lang
        );

  const primaryDosha = m25Core.activeDoshaProfiles[0];
  const heroTitle = pick7(
    {
      kn: gender === "Female" ? `${name} — ದಿವ್ಯ ನಕ್ಷತ್ರ ನಾಯಕಿ` : `${name} — ಸೂರ್ಯತೇಜಸ್ವಿ ನಾಯಕ`,
      mr: gender === "Female" ? `${name} — नक्षत्र तेजस्विनी` : `${name} — कर्मवीर नायक`,
      hi: gender === "Female" ? `${name} — नक्षत्र तेजस्विनी` : `${name} — दिव्य कर्म नायक`,
      te: gender === "Female" ? `${name} — నక్షత్ర తేజస్విని` : `${name} — దివ్య కర్మ నాయకుడు`,
      ta: gender === "Female" ? `${name} — நட்சத்திர நாயகி` : `${name} — தர்ம வீர நாயகன்`,
      ml: gender === "Female" ? `${name} — നക്ഷത്ര നായിക` : `${name} — കർമ്മ നായകൻ`,
      en: gender === "Female" ? `${name} — Champion of Stars` : `${name} — Hero of Destiny`,
    },
    lang
  );

  // Localized age-stage & act labels
  const actLabel = (num: number): string =>
    pick7(
      {
        kn: `ಅಧ್ಯಾಯ ${n(num)} / ${n(18)}`,
        mr: `अध्याय ${n(num)} / ${n(18)}`,
        hi: `अध्याय ${n(num)} / ${n(18)}`,
        te: `అధ్యాయం ${n(num)} / ${n(18)}`,
        ta: `அத்தியாயம் ${n(num)} / ${n(18)}`,
        ml: `അധ്യായം ${n(num)} / ${n(18)}`,
        en: `Chapter ${n(num)} of ${n(18)}`,
      },
      lang
    );

  const pastMilestonesLine = milestones
    .slice(0, 4)
    .map((m) => `${m.dashaLord} (${m.ageRange})`)
    .join(" → ");

  const y1 = fiveYear.years[0];
  const y2 = fiveYear.years[1];
  const y3 = fiveYear.years[2];
  const y4 = fiveYear.years[3];
  const y5 = fiveYear.years[4];

  const vScoreStr = (idx: number) => n(fiveYear.years[idx]?.vitalityScore ?? 74);
  const yearRangeStr = (idx: number) => n(fiveYear.years[idx]?.gregorianRange ?? `${now.getFullYear() + idx}`);

  // Muhurta window names safely summarized
  const muhurtaLead =
    lang === "ml"
      ? pick7({
          kn: "",
          en: "",
          hi: "",
          mr: "",
          te: "",
          ta: "",
          ml: `${m25Core.localizedYogiDay} ദിവസങ്ങളിൽ ശുഭകാര്യങ്ങൾ, വിദ്യാഭ്യാസ-ഭവന സങ്കല്പങ്ങൾ ആരംഭിക്കുന്നത് ഉയർന്ന വിജയസാധ്യത നൽകുന്നു.`,
        }, lang)
      : (fiveYear.muhurtaWindows || [])
          .slice(0, 2)
          .map((m) => `${m.category}: ${m.timingWindow}`)
          .join(" • ") || yearRangeStr(1);

  const pilgrimageSummary =
    lang === "ml"
      ? `ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വര ക്ഷേത്രം, ${m25Core.localizedYogiDeity} സന്നിധി എന്നിവ ${m25Core.nakshatraName} നക്ഷത്രക്കാർക്ക് ശാന്തി നൽകുന്നു.`
      : (fiveYear.punyakshetraYatra || [])
          .slice(0, 2)
          .map((p) => `${p.recommendedKshetra} (${p.idealSeason})`)
          .join(" • ");

  const treeInfo = fiveYear.nakshatraVriksha;
  const vrikshaSummary =
    lang === "ml"
      ? `${m25Core.nakshatraName} നക്ഷത്ര വൃക്ഷ ആരാധനയും ഓം നമഃ ശിവായ ജപവും ദീർഘായുസ്സ് നൽകും.`
      : `${treeInfo?.vrikshaName || m25Core.nakshatraName} (${treeInfo?.bijaMantra || ""})`;

  const savCareer = n(m25Core.savTable[9] ?? 28);
  const savWealth2 = n(m25Core.savTable[1] ?? 27);
  const savGains11 = n(m25Core.savTable[10] ?? 29);
  const savHome4 = n(m25Core.savTable[3] ?? 28);
  const savPartner7 = n(m25Core.savTable[6] ?? 27);
  const savHealth1 = n(m25Core.savTable[0] ?? 28);

  // Build all 18 deep chapters using explicit, script-pure 7-language templates + live astronomical facts!
  const chapters: DeepChronicleChapter[] = [
    // =========================================================================
    // CHAPTER 1 — BIRTH SKY, 6-ANGA PANCHANGA & PERSONALITY CORE
    // =========================================================================
    {
      chapterNumber: 1,
      domainTag: pick7({ kn: "ಜನ್ಮ ಪಂಚಾಂಗ & ವ್ಯಕ್ತಿತ್ವ", mr: "जन्म पंचांग व व्यक्तिमत्त्व", hi: "जन्म पंचांग व व्यक्तित्व", te: "జన్మ పంచాంగం & వ్యక్తిత్వం", ta: "பிறப்பு பஞ்சாங்கம் & குணம்", ml: "ജന്മപഞ്ചാംഗവും വ്യക്തിത്വവും", en: "Birth Sky & Personality" }, lang),
      title: pick7({
        kn: `೧. ಜನ್ಮ ಆಕಾಶದ ಮುದ್ರೆ — ${name}ರವರ ಪಂಚಾಂಗ & ಮೂಲ ಶಕ್ತಿ`,
        mr: `१. जन्म नभाची मुद्रा — ${name} यांचे पंचांग व मूळ शक्ती`,
        hi: `१. जन्म आकाश की मुहर — ${name} का पंचांग व मूल शक्ति`,
        te: `1. జన్మ ఆకాశ ముద్ర — ${name} పంచాంగం & మూలశక్తి`,
        ta: `1. பிறப்பு வான முத்திரை — ${name} பஞ்சாங்கமும் மூல பலமும்`,
        ml: `1. ജന്മ ആകാശ മുദ്ര — ${name}-ന്റെ പഞ്ചാംഗവും മൂലശക്തിയും`,
        en: `1. The Sacred Birth Sky — ${name}'s 6-Anga Panchanga & Core Strength`,
      }, lang),
      actBadge: actLabel(1),
      scene: "dawn-temple",
      diagramKind: "rashi-chart",
      sfxBadgeSpreadA: "✨ ೧. ಜನ್ಮ ಲಗ್ನ" .replace("೧. ಜನ್ಮ ಲಗ್ನ", pick7({ kn: "✨ ಜನ್ಮ ನಕ್ಷತ್ರ", mr: "✨ जन्म नक्षत्र", hi: "✨ जन्म नक्षत्र", te: "✨ జన్మ నక్షత్రం", ta: "✨ ஜென்ம நட்சத்திரம்", ml: "✨ ജന്മനക്ഷത്രം", en: "✨ Birth Star" }, lang)),
      sfxBadgeSpreadB: pick7({ kn: "🕉️ ಪಂಚಾಂಗ ಮುದ್ರೆ", mr: "🕉️ पंचांग मुद्रा", hi: "🕉️ पंचांग मुहर", te: "🕉️ పంచాంగ ముద్ర", ta: "🕉️ பஞ்சாங்க முத்திரை", ml: "🕉️ പഞ്ചാംഗ മുദ്ര", en: "🕉️ Cosmic Seal" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಲಗ್ನ", mr: "लग्न", hi: "लग्न", te: "లగ్నం", ta: "லக்னம்", ml: "ലഗ്നം", en: "Lagna" }, lang), value: `${m25Core.lagnaNameLocalized} (${m25Core.lagnaLord})` },
        { label: pick7({ kn: "ಚಂದ್ರ ರಾಶಿ", mr: "चंद्र रास", hi: "चन्द्र राशि", te: "చంద్ర రాశి", ta: "சந்திர ராசி", ml: "ചന്ദ്രരാശി", en: "Moon Sign" }, lang), value: `${m25Core.moonRashiLocalized} • ${m25Core.nakshatraName}` },
        { label: pick7({ kn: "ಜನ್ಮ ತಿಥಿ/ವಾರ", mr: "जन्म तिथी/वार", hi: "जन्म तिथि/वार", te: "తిథి/వారం", ta: "திதி/கிழமை", ml: "തിഥി/ദിവസം", en: "Tithi & Day" }, lang), value: `${m25Core.tithiName} • ${m25Core.weekdayName}` },
      ],
      narratorIntro: pick7({
        kn: `${m25Core.birthPlace} ಪ್ರದೇಶದ ಮೇಲೆ ${n(m25Core.birthDate)} ರಂದು ${m25Core.weekdayName} ${m25Core.pakshaName} ${m25Core.tithiName} ತಿಥಿಯಂದು ಆಕಾಶದ ಗ್ರಹಗಳು ವಿಶಿಷ್ಟ ಕ್ರಮದಲ್ಲಿ ನಿಂತಿದ್ದವು. ಬಗ್ಗೋಣ ಪಂಚಾಂಗದ ಸಭಾಮಂಟಪದಲ್ಲಿ ನಾಯಕ ${name} ತಮ್ಮ ಜೀವನ ಗ್ರಂಥದ ಮೊದಲ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದಾರೆ.`,
        mr: `${m25Core.birthPlace} नगरीवर ${n(m25Core.birthDate)} रोजी ${m25Core.weekdayName}, ${m25Core.pakshaName} ${m25Core.tithiName} तिथीला आकाशात एक अद्वितीय ग्रहयोग जुळून आला होता. बग्गोणा पंचांग सभागृहात ${name} आपल्या जीवन कथेचे पहिले पान उघडत आहेत.`,
        hi: `${m25Core.birthPlace} के आकाश में ${n(m25Core.birthDate)} को ${m25Core.weekdayName}, ${m25Core.pakshaName} ${m25Core.tithiName} के शुभ संयोग पर नक्षत्रों ने एक विशेष रचना की थी। बग्गोणा पंचांग कथा-मंच पर ${name} अपने जीवन-ग्रंथ का प्रथम अध्याय खोल रहे हैं।`,
        te: `${m25Core.birthPlace} గగనతలంలో ${n(m25Core.birthDate)} తేదీ ${m25Core.weekdayName}, ${m25Core.pakshaName} ${m25Core.tithiName} నాడు గ్రహాలు ఒక అద్భుత వలయాన్ని నిర్మించాయి. బగ్గోణ పంచాంగ సభలో ${name} తన జీవన కథ మొదటి పుటను తెరుస్తున్నారు.`,
        ta: `${m25Core.birthPlace} வானில் ${n(m25Core.birthDate)} அன்று ${m25Core.weekdayName}, ${m25Core.pakshaName} ${m25Core.tithiName} கூடிய புனித வேளையில் கோள்கள் அரிய வடிவம் கொண்டன. பக்கோண பஞ்சாங்க சபையில் ${name} தம் வாழ்க்கைக் காவியத்தின் முதல் ஏட்டைத் திறக்கிறார்.`,
        ml: `${m25Core.birthPlace} ആകാശത്ത് ${n(m25Core.birthDate)} ${m25Core.weekdayName} ${m25Core.pakshaName} ${m25Core.tithiName} ദിനത്തിൽ ഗ്രഹങ്ങൾ അപൂർവ്വമായ ഒരു വിന്യാസം തീർത്തു. ബഗ്ഗോണ പഞ്ചാംഗ വേദിയിൽ ${name} തന്റെ ജീവിതകഥയുടെ ഒന്നാം അധ്യായം തുറക്കുന്നു.`,
        en: `Over ${m25Core.birthPlace} on ${m25Core.birthDate} (${m25Core.weekdayName}, ${m25Core.pakshaName} ${m25Core.tithiName}), the planets locked into a once-in-a-lifetime pattern. Here in the Baggona Panchanga sanctuary, our protagonist ${name} opens the very first page of their personal destiny chronicle.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ ಶ್ರೀರಾಮ್ ಪಂಡಿತರೇ, ನನ್ನ ಜನ್ಮ ಸಮಯದ ${m25Core.lagnaNameLocalized} ಲಗ್ನ, ${m25Core.moonRashiLocalized} ರಾಶಿ ಹಾಗೂ ${m25Core.nakshatraName} ನಕ್ಷತ್ರಗಳು ನನ್ನ ನಿಜವಾದ ಸ್ವಭಾವ, ಧೈರ್ಯ ಮತ್ತು ದೈನಂದಿನ ಆಲೋಚನಾ ಶೈಲಿಯ ಬಗ್ಗೆ ಏನು ಹೇಳುತ್ತವೆ? ನನ್ನಲ್ಲಿರುವ ಸುಪ್ತ ಶಕ್ತಿ ಯಾವುದು?`,
        mr: `श्रीराम पंडितजी, माझ्या जन्माचे ${m25Core.lagnaNameLocalized} लग्न, ${m25Core.moonRashiLocalized} रास आणि ${m25Core.nakshatraName} नक्षत्र माझ्या मूळ स्वभावाबद्दल, विचारशैलीबद्दल व सुप्त सामर्थ्याबद्दल काय सांगतात? ते मला सोप्या उदाहरणांसह समजावून सांगा.`,
        hi: `श्रीराम पंडितजी, मेरी जन्मकुंडली का ${m25Core.lagnaNameLocalized} लग्न, ${m25Core.moonRashiLocalized} चन्द्र राशि और ${m25Core.nakshatraName} नक्षत्र मेरे असली स्वभाव, निर्णय लेने की शैली और भीतरी शक्ति के बारे में क्या संकेत देते हैं? कृपया विस्तार से बताइए।`,
        te: `శ్రీరామ్ పండిట్ గారూ, నా జన్మ లగ్నమైన ${m25Core.lagnaNameLocalized}, ${m25Core.moonRashiLocalized} రాశి మరియు ${m25Core.nakshatraName} నక్షత్రం నా నిజమైన స్వభావం, ఆలోచనా శక్తి మరియు అంతర్గత ప్రతిభ గురించి ఏమి చెబుతున్నాయి? వివరంగా తెలియజేయండి.`,
        ta: `ஸ்ரீராம் பண்டிதர் அவர்களே, எனது ${m25Core.lagnaNameLocalized} லக்னம், ${m25Core.moonRashiLocalized} ராசி மற்றும் ${m25Core.nakshatraName} நட்சத்திரம் என் உண்மையான குணம், மன வலிமை மற்றும் உள்ளார்ந்த திறமை குறித்து என்ன கூறுகின்றன?`,
        ml: `ശ്രീറാം പണ്ഡിറ്റ് അവറുകളേ, എന്റെ ${m25Core.lagnaNameLocalized} ലഗ്നവും ${m25Core.moonRashiLocalized} രാശിയും ${m25Core.nakshatraName} നക്ഷത്രവും എന്റെ യഥാർത്ഥ സ്വഭാവത്തെക്കുറിച്ചും ഉള്ളിലെ ശക്തിയെക്കുറിച്ചും എന്താണ് പറയുന്നത്?`,
        en: `Shreeram Pandit, what do my exact ${m25Core.lagnaNameLocalized} Lagna, ${m25Core.moonRashiLocalized} Moon Sign, and ${m25Core.nakshatraName} Nakshatra truly reveal about my hidden strengths, core temperament, and the way I naturally respond to life's challenges?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಪಂಡಿತರು ಜನ್ಮ ಕುಂಡಲಿಯ ೬-ಅಂಗ ಪಂಚಾಂಗ — ತಿಥಿ (${m25Core.tithiName}), ನಕ್ಷತ್ರ (${m25Core.nakshatraName}, ಪಾದ ${n(m25Core.nakshatraPada)}), ಯೋಗ (${m25Core.yogaName}), ಕರಣ (${m25Core.karanaName}) ಮತ್ತು ಜನ್ಮ ಹೋರಾ (${m25Core.janmaHora})ಗಳನ್ನು ಪರಿಶೀಲಿಸಿದರು.`,
        mr: `पंडितांनी कुंडलीतील ६-अंग पंचांग — तिथी, नक्षत्र, योग (${m25Core.yogaName}), करण (${m25Core.karanaName}) आणि जन्म होरा (${m25Core.janmaHora}) बारकाईने तपासले.`,
        hi: `पंडितजी ने कुंडली के ६-अंग पंचांग — तिथि, नक्षत्र (${m25Core.nakshatraName}, चरण ${n(m25Core.nakshatraPada)}), योग (${m25Core.yogaName}), करण एवं जन्म होरा (${m25Core.janmaHora}) का सूक्ष्म विश्लेषण किया।`,
        te: `పండితులు జన్మ కుండలిలోని పంచాంగ అంశాలు, నక్షత్ర పాదం (${n(m25Core.nakshatraPada)}), యోగం (${m25Core.yogaName}) మరియు జన్మ హోర (${m25Core.janmaHora})లను పరిశీలించారు.`,
        ta: `பண்டிதர் ஜாதகத்தின் திதி, நட்சத்திரம் (${m25Core.nakshatraName}, பாதம் ${n(m25Core.nakshatraPada)}), யோகம் (${m25Core.yogaName}), கரணம் மற்றும் ஜென்ம ஹோரை (${m25Core.janmaHora}) ஆகியவற்றை ஆய்வு செய்தார்.`,
        ml: `പണ്ഡിറ്റ് ജാതകത്തിലെ തിഥി, നക്ഷത്രം (${m25Core.nakshatraName}, പാദം ${n(m25Core.nakshatraPada)}), യോഗം (${m25Core.yogaName}), കരണം, ജന്മഹോര (${m25Core.janmaHora}) എന്നിവ പരിശോധിച്ചു.`,
        en: `Pandit examines the exact 6-Anga foundation: ${m25Core.tithiName}, ${m25Core.nakshatraName} (Pada ${n(m25Core.nakshatraPada)}), ${m25Core.yogaName} Yoga, ${m25Core.karanaName} Karana, and ${m25Core.janmaHora} Janma Hora.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ಜನ್ಮ ಚಕ್ರದ ಬಾಗಿಲನ್ನು ತೆರೆಯುವ ಕೀಲಿಕೈ ${m25Core.lagnaNameLocalized} ಲಗ್ನದ ಅಧಿಪತಿ ${m25Core.lagnaLord} ಹಾಗೂ ಮನಸ್ಸಿನ ಅಧಿಪತಿ ${m25Core.moonLord}. ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ '${m25Core.heroPlanetName}' ಗ್ರಹವು ${n(m25Core.heroPlanetHouse)}ನೇ ಮನೆಯಲ್ಲಿ (${m25Core.heroPlanetRashi}) ಬಲವಾಗಿ ನೆಲೆಸಿ, ನಿಮಗೆ '${m25Core.dominantElement}' ಸ್ವಭಾವದ ವಿಶಿಷ್ಟ ನಾಯಕತ್ವ ನೀಡಿದೆ.`,
          mr: `${name}, तुमच्या कुंडलीची मूळ चावी ${m25Core.lagnaNameLocalized} लग्नाचे स्वामी ${m25Core.lagnaLord} आणि चंद्र स्वामी ${m25Core.moonLord} यांच्याकडे आहे. तुमच्या चार्टमध्ये '${m25Core.heroPlanetName}' हा ग्रह ${n(m25Core.heroPlanetHouse)}व्या भावात (${m25Core.heroPlanetRashi}) स्थित राहून तुमच्या व्यक्तिमत्त्वाला '${m25Core.dominantElement}' तत्त्वाची स्पष्ट ओळख देतो.`,
          hi: `${name}, आपकी जीवन-कथा की मुख्य कुंजी ${m25Core.lagnaNameLocalized} लग्न के स्वामी ${m25Core.lagnaLord} तथा चन्द्र स्वामी ${m25Core.moonLord} के पास है। आपके जन्मांग में '${m25Core.heroPlanetName}' ${n(m25Core.heroPlanetHouse)}वें भाव (${m25Core.heroPlanetRashi}) में प्रमुख शक्ति बनकर '${m25Core.dominantElement}' तत्त्व के साथ आपका चरित्र गढ़ रहे हैं।`,
          te: `${name}, మీ జాతక ప్రధాన తాళంచెవి ${m25Core.lagnaNameLocalized} లగ్నాధిపతి ${m25Core.lagnaLord} మరియు చంద్రాధిపతి ${m25Core.moonLord} చేతిలో ఉంది. '${m25Core.heroPlanetName}' ${n(m25Core.heroPlanetHouse)}వ స్థానంలో (${m25Core.heroPlanetRashi}) ఉండి మీకు '${m25Core.dominantElement}' ప్రధాన శక్తిని ఇస్తోంది.`,
          ta: `${name}, உங்கள் ஜாதகத்தின் திறவுகோல் ${m25Core.lagnaNameLocalized} லக்னாதிபதி ${m25Core.lagnaLord} மற்றும் ராசி அதிபதி ${m25Core.moonLord} ஆகியோரிடம் உள்ளது. உங்கள் கட்டத்தில் '${m25Core.heroPlanetName}' ${n(m25Core.heroPlanetHouse)}-ம் வீட்டில் (${m25Core.heroPlanetRashi}) அமர்ந்து '${m25Core.dominantElement}' தன்மையுடன் உங்கள் ஆளுமையை வழிநடத்துகிறது.`,
          ml: `${name}, നിങ്ങളുടെ ജാതകത്തിന്റെ ആണിക്കല്ല് ${m25Core.lagnaNameLocalized} ലഗ്നാധിപനായ ${m25Core.lagnaLord}-ഉം ചന്ദ്രാധിപനായ ${m25Core.moonLord}-ഉം ആണ്. ജാതകത്തിൽ '${m25Core.heroPlanetName}' ${n(m25Core.heroPlanetHouse)}-ാം ഭാവത്തിൽ (${m25Core.heroPlanetRashi}) ഉറച്ചുനിന്ന് '${m25Core.dominantElement}' പ്രഭാവത്തോടെ നിങ്ങളുടെ വ്യക്തിത്വം നയിക്കുന്നു.`,
          en: `${name}, the master key to your entire chart rests with your ${m25Core.lagnaNameLocalized} Lagna lord ${m25Core.lagnaLord} and your Moon lord ${m25Core.moonLord}. Inside your natal mandala, ${m25Core.heroPlanetName} anchors House ${n(m25Core.heroPlanetHouse)} (${m25Core.heroPlanetRashi}) alongside your ${m25Core.dominantElement} temperament.`,
        }, lang),
        chapText(1, 310)
      ),
      narratorExampleLead: pick7({
        kn: `ಪ್ರತಿದಿನದ ಬದುಕಿನಲ್ಲಿ ಈ ಜನ್ಮ ಪಂಚಾಂಗ ಹೇಗೆ ಕಾಣಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ಪಂಡಿತರು ಒಂದು ಜೀವಂತ ಉದಾಹರಣೆಯೊಂದಿಗೆ ವಿವರಿಸುತ್ತಾರೆ.`,
        mr: `रोजच्या आयुष्यात हे जन्म पंचांग कसे कार्य करते, हे पंडित एका सहज उदाहरणातून उलगडून दाखवतात.`,
        hi: `दैनिक जीवन में यह जन्म पंचांग किस तरह काम करता है, इसे पंडितजी एक सजीव उदाहरण द्वारा समझाते हैं।`,
        te: `రోజువారీ జీవితంలో ఈ జన్మ పంచాంగం ఎలా పనిచేస్తుందో పండితులు ఒక చక్కని ఉదాహరణతో వివరిస్తున్నారు.`,
        ta: `அன்றாட வாழ்க்கையில் இந்த ஜாதக அமைப்பு எப்படி செயல்படுகிறது என்பதை பண்டிதர் ஒரு நடைமுறை உதாரணத்துடன் விளக்குகிறார்.`,
        ml: `നിത്യജീവിതത്തിൽ ഈ ജന്മപഞ്ചാംഗം എങ്ങനെ പ്രവർത്തിക്കുന്നുവെന്ന് പണ്ഡിറ്റ് ഒരു ഉദാഹരണത്തിലൂടെ വ്യക്തമാക്കുന്നു.`,
        en: `Pandit translates this celestial blueprint into a living everyday scene so you can immediately recognize yourself.`,
      }, lang),
      panditParagraph2Example: joinCleanParas(
        pick7({
          kn: `ಒಂದು ಸರಳ ಉದಾಹರಣೆ ನೋಡಿ: ಒಂದೇ ಕುಟುಂಬದಲ್ಲಿ ಒಬ್ಬರು ತಕ್ಷಣ ಭಾವನೆಯಿಂದ ಪ್ರತಿಕ್ರಿಯಿಸಿದರೆ, ಇನ್ನೊಬ್ಬರು ಮೌನವಾಗಿ ಪರಿಸ್ಥಿತಿ ಗಮನಿಸಿ ನಂತರ ದೃಢ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುತ್ತಾರೆ. ನಿಮ್ಮ ${m25Core.nakshatraName} ನಕ್ಷತ್ರ ಮತ್ತು ${m25Core.janmaHora} ಜನ್ಮ ಹೋರಾ ನಿಮಗೆ ಹೊರಗೆ ಶಾಂತವಾಗಿ ಕಂಡರೂ ಒಳಗೆ ಚುರುಕಾದ ಲೆಕ್ಕಾಚಾರದ ಬುದ್ಧಿ ನೀಡಿವೆ — ಜೀವನದಲ್ಲಿ ಗದ್ದಲದ ನಡುವೆಯೂ ನೀವು ಸರಿಯಾದ ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ಹೆಜ್ಜೆ ಇಡುವ ಗುಣ ಹೊಂದಿದ್ದೀರಿ.`,
          mr: `एक साधे उदाहरण पहा: एखाद्या कठीण प्रसंगी काही लोक लगेच गोंधळून जातात, तर काही शांतपणे संपूर्ण चित्र पाहून मग ठोस पाऊल उचलतात. तुमचे ${m25Core.nakshatraName} नक्षत्र व ${m25Core.janmaHora} होरा तुम्हाला बाहेरून संयम आणि आतून अचूक परिस्थिती पारखण्याची दृष्टी देतात — योग्य वेळेची वाट पाहून अचूक काम साधणे ही तुमची खरी नैसर्गिक ताकद आहे.`,
          hi: `एक व्यावहारिक उदाहरण लें: किसी भीड़ भरे निर्णय के समय कुछ लोग तुरंत हड़बड़ा जाते हैं, जबकि कुछ चुपचाप पूरा माहौल पढ़कर सटीक कदम उठाते हैं। आपका ${m25Core.nakshatraName} नक्षत्र और ${m25Core.janmaHora} जन्म होरा आपको बाहर से शांत पर भीतर से गहरी सूझबूझ देते हैं — बिना शोर किए सही क्षण पर काम सिद्ध करना ही आपकी सबसे बड़ी जन्मजात शक्ति है।`,
          te: `ఒక చిన్న ఉదాహరణ చూడండి: ఏదైనా కొత్త సమస్య వచ్చినప్పుడు కొందరు వెంటనే ఆవేశపడతారు, మరికొందరు ప్రశాంతంగా పరిస్థితిని గమనించి సరైన అడుగు వేస్తారు. మీ ${m25Core.nakshatraName} నక్షత్రం మరియు ${m25Core.janmaHora} హోర మీకు బయటకు సౌమ్యతను, లోపల పదునైన విచక్షణను ఇచ్చాయి — సరైన సమయాన్ని పసిగట్టి విజయం సాధించడమే మీ అసలైన శక్తి.`,
          ta: `ஒரு நடைமுறை உதாரணம் பாருங்கள்: ஒரு சிக்கலான சூழலில் சிலர் உடனே பதற்றமடைவார்கள்; சிலர் அமைதியாக அனைத்தையும் கவனித்து சரியான நேரத்தில் உறுதியான முடிவெடுப்பார்கள். உங்கள் ${m25Core.nakshatraName} நட்சத்திரமும் ${m25Core.janmaHora} ஜென்ம ஹோரையும் உங்களுக்கு வெளி அமைதியையும் உள்ளார்ந்த கூர்மதியையும் தந்துள்ளன — அதுவே உங்கள் பிறவிப் பலம்.`,
          ml: `ഒരു ലളിതമായ ഉദാഹരണം നോക്കൂ: തിരക്കേറിയ ഒരു തീരുമാനവേളയിൽ ചിലർ ഉടൻ പരിഭ്രമിക്കുമ്പോൾ, മറ്റുചിലർ നിശ്ശബ്ദമായി സാഹചര്യം വിലയിരുത്തി കൃത്യസമയത്ത് ശരിയായ ചുവട് വെക്കും. നിങ്ങളുടെ ${m25Core.nakshatraName} നക്ഷത്രവും ${m25Core.janmaHora} ഹോരയും പുറമേ ശാന്തതയും ഉള്ളിൽ കൃത്യമായ ദീർഘവീക്ഷണവും നൽകിയിരിക്കുന്നു.`,
          en: `Consider an everyday example: when unexpected pressure hits a household or team, some people react blindly while others quietly scan every detail before making the decisive move. With ${m25Core.nakshatraName} shaping your mind and ${m25Core.janmaHora} governing your birth hour, your quiet intuition spots patterns others miss — never doubt that calm inner compass.`,
        }, lang),
        chapText(5, 220)
      ),
      narratorReflectionLead: pick7({
        kn: `${name} ತಮ್ಮದೇ ಸ್ವಭಾವದ ರಹಸ್ಯವನ್ನು ಕನ್ನಡಿಯಂತೆ ಕಂಡುಕೊಂಡರು.`,
        mr: `${name} यांना आपल्या स्वभावाचे खरे प्रतिबिंब स्पष्ट दिसले.`,
        hi: `${name} को अपने ही स्वभाव और शक्ति का स्पष्ट दर्पण दिखाई दिया।`,
        te: `${name} తన నిజమైన వ్యక్తిత్వాన్ని అద్దంలో చూసినట్లుగా గ్రహించారు.`,
        ta: `${name} தமது இயல்பான வலிமையை தெளிவாக உணர்ந்து கொண்டார்.`,
        ml: `${name} തന്റെ ഉള്ളിലെ യഥാർത്ഥ ശക്തിയെ വ്യക്തമായി തിരിച്ചറിഞ്ഞു.`,
        en: `${name} sees their own temperament reflected with unmistakable clarity.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಗುರುಗಳೇ, ನಿಜವಾಗಿಯೂ ನಾನು ಗದ್ದಲಕ್ಕಿಂತ ಆಳವಾಗಿ ಯೋಚಿಸಿ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುವುದನ್ನೇ ನನ್ನ ಜೀವನದಲ್ಲಿ ಅನುಭವಿಸಿದ್ದೇನೆ. ನನ್ನ ಮೂಲ ಶಕ್ತಿಯನ್ನು ಹೀಗೆ ಸ್ಪಷ್ಟಪಡಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು.`,
        mr: `खरेच गुरुजी, मी नेहमी घाई करण्यापेक्षा शांतपणे विचार करूनच निर्णय घेत आलो आहे; तुम्ही आज माझी खरी ओळख स्पष्ट शब्दांत मांडली.`,
        hi: `बिल्कुल सही पंडितजी! मैंने हमेशा महसूस किया है कि मैं शोर से दूर रहकर मन में पूरी बात तौलता हूँ — आज पहली बार इसका कारण समझ आया।`,
        te: `నిజమే గురువుగారూ, నేను ఎప్పుడూ తొందరపడకుండా లోతుగా ఆలోచించే స్వభావమే నా బలమని ఈ రోజు పూర్తిగా అర్థమైంది.`,
        ta: `உண்மைதான் குருவே! நான் எப்போதும் அவசரப்படாமல் அமைதியாக ஆய்ந்து முடிவெடுப்பதை இன்று என் ஜாதகத்தில் நேரடியாகப் பார்க்கிறேன்.`,
        ml: `സത്യമാണ് ഗുരുവേ, തിരക്കുപിടിക്കാതെ ആഴത്തിൽ ആലോചിച്ചു തീരുമാനമെടുക്കുന്ന എന്റെ സ്വഭാവത്തിന്റെ ഉറവിടം ഇന്ന് വ്യക്തമായി.`,
        en: `That resonates deeply, Pandit — even under noisy pressure I have always felt that quiet inner observer guiding me before I act.`,
      }, lang),
      panditBlessing: pick7({
        kn: `${m25Core.lagnaNameLocalized} ಲಗ್ನದ ದೀಪವು ನಿಮ್ಮೊಳಗೆ ಸದಾ ಬೆಳಗುತ್ತಿರಲಿ; ಈಗ ನಿಮ್ಮ ಬಾಲ್ಯದಿಂದ ಇಂದಿನವರೆಗಿನ ಕಾಲಚಕ್ರವನ್ನು ತೆರೆಯೋಣ.`,
        mr: `${m25Core.lagnaNameLocalized} लग्नाचा हा तेजस्वी दीप सदैव उजळत राहो; आता तुमच्या जन्मापासून आजवरचा प्रवास पाहूया.`,
        hi: `आपके भीतर ${m25Core.lagnaNameLocalized} लग्न का यह प्रकाश सदा अडिग रहे; अब आइए जन्म से आज तक की जीवन-यात्रा देखें।`,
        te: `మీ ${m25Core.lagnaNameLocalized} లగ్న జ్యోతి ఎల్లప్పుడూ ప్రకాశించాలని ఆశీర్వదిస్తున్నాను; ఇప్పుడు జన్మ నుండి నేటి వరకు ప్రయాణం చూద్దాం.`,
        ta: `உங்கள் ${m25Core.lagnaNameLocalized} லக்ன ஒளி என்றும் சுடர்விடட்டும்; இப்போது பிறப்பு முதல் இன்று வரையிலான பயணத்தைக் காண்போம்.`,
        ml: `നിങ്ങളുടെ ${m25Core.lagnaNameLocalized} ലഗ്ന ദീപം എന്നും ജ്വലിക്കട്ടെ; ഇനി ജനനം മുതൽ ഇന്നുവരെയുള്ള യാത്ര കാണാം.`,
        en: `Carry that quiet lamp proudly — now let us trace every milestone from your cradle to this exact day.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 2 — BIRTH-TO-TODAY LIFE TIMELINE (DASHAS & PAST MILESTONES)
    // =========================================================================
    {
      chapterNumber: 2,
      domainTag: pick7({ kn: "ಜನ್ಮದಿಂದ ಇಂದಿನವರೆಗೆ ಪಯಣ", mr: "जन्मापासून आजपर्यंत प्रवास", hi: "जन्म से आज तक की यात्रा", te: "జన్మ నుండి నేటి వరకు ప్రయాణం", ta: "பிறப்பு முதல் இன்று வரை", ml: "ജനനം മുതൽ ഇന്നുവരെ", en: "Birth-to-Today Timeline" }, lang),
      title: pick7({
        kn: `೨. ಬಾಲ್ಯದಿಂದ ಇಂದಿನವರೆಗೆ — ಕಾಲಚಕ್ರದ ದಶಾ ಹೆಜ್ಜೆಗಳು`,
        mr: `२. बालपणापासून आजपर्यंत — दशा काळाची वळणे`,
        hi: `२. जन्म से आज तक — दशा-चक्र की जीवन-गाथा`,
        te: `2. బాల్యం నుండి నేటి వరకు — వింశోత్తరి కాలయాత్ర`,
        ta: `2. பிறப்பு முதல் இன்று வரை — தசாப்தப் பயணச் சுவடுகள்`,
        ml: `2. ജനനം മുതൽ ഇന്നുവരെ — കാലചക്രത്തിലെ നാഴികക്കല്ലുകൾ`,
        en: `2. Birth to Today — How Your Dasha Epochs Shaped Every Milestone`,
      }, lang),
      actBadge: actLabel(2),
      scene: "golden-gurukula",
      diagramKind: "life-timeline",
      sfxBadgeSpreadA: pick7({ kn: "⏳ ಕಾಲಚಕ್ರ", mr: "⏳ काळचक्र", hi: "⏳ कालचक्र", te: "⏳ కాలచక్రం", ta: "⏳ காலச்சக்கரம்", ml: "⏳ കാലചക്രം", en: "⏳ Time Wheel" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "📜 ಜೀವನ ಕಥನ", mr: "📜 जीवनगाथा", hi: "📜 जीवन पथ", te: "📜 జీవన పథం", ta: "📜 வாழ்க்கை பாதை", ml: "📜 ജീവിതരേഖ", en: "📜 Past-to-Present" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಬದುಕಿನ ಮೊದಲ ಹಂತ", mr: "जन्माचा पहिला टप्पा", hi: "जन्म का पहला चरण", te: "మొదటి జీవిత దశ", ta: "தொடக்கப் பருவம்", ml: "ആദ്യകാല ഘട്ടം", en: "Starting Phase" }, lang), value: m25Core.janmaDashaBalance },
        { label: pick7({ kn: "ಪ್ರಸ್ತುತ ವಯಸ್ಸು", mr: "सध्याचे वय", hi: "वर्तमान आयु", te: "ప్రస్తుత వయస్సు", ta: "தற்போதைய வயது", ml: "ഇപ്പോഴത്തെ പ്രായം", en: "Current Age" }, lang), value: `${n(ageInt)}` },
        { label: pick7({ kn: "ಕಳೆದ ಜೀವನ ಹಂತಗಳು", mr: "पूर्ण झालेले टप्पे", hi: "बीते जीवन चरण", te: "గడిచిన దశలు", ta: "கடந்த பருவங்கள்", ml: "കഴിഞ്ഞ ഘട്ടങ്ങൾ", en: "Life Phases" }, lang), value: pastMilestonesLine || m25Core.currentMahadasha },
      ],
      narratorIntro: pick7({
        kn: `ಮನುಷ್ಯನ ಬದುಕು ಕೇವಲ ಆಕಸ್ಮಿಕವಲ್ಲ; ಪ್ರತಿಯೊಂದು ವಯಸ್ಸಿನಲ್ಲೂ ಒಬ್ಬೊಬ್ಬ ಗ್ರಹಾಧಿಪತಿ ನಮಗೆ ಹೊಸ ಪಾಠ, ಪರೀಕ್ಷೆ ಮತ್ತು ಬಹುಮಾನಗಳನ್ನು ತರುತ್ತಾನೆ. ಹುಟ್ಟಿದ ದಿನದ ಮೊದಲ ಹಂತದಿಂದ ಇಂದಿನ ${n(ageInt)} ವರ್ಷದವರೆಗಿನ ನಿಜವಾದ ಜೀವನ ಪಯಣ ಇಲ್ಲಿದೆ.`,
        mr: `मानवी आयुष्य केवळ योगायोग नसते; प्रत्येक टप्प्यावर वेगवेगळे ग्रह आपल्याला नवीन धडे, संधी व अनुभव देतात. तुमच्या जन्माच्या पहिल्या टप्प्यापासून आजच्या ${n(ageInt)} व्या वर्षापर्यंतचा हा अचूक इतिहास आहे.`,
        hi: `मनुष्य का जीवन संयोग मात्र नहीं है; हर उम्र में बदलता जीवन-अध्याय हमारे लिए नए अनुभव, सीख और उपलब्धियाँ लेकर आता है। जन्म के शुरुआती चरण से आज आपकी ${n(ageInt)} वर्ष की आयु तक की यह प्रामाणिक जीवन-रेखा है।`,
        te: `మనిషి జీవితం యాదృచ్ఛికం కాదు; ప్రతి వయస్సులోనూ మారుతున్న కాలం మనకు కొత్త పాఠాలను, విజయాలను అందిస్తుంది. పుట్టినప్పటి మొదటి దశ నుండి నేటి ${n(ageInt)} ఏళ్ల వయస్సు వరకు సాగిన ప్రయాణమిది.`,
        ta: `மனித வாழ்க்கை தற்செயலானது அல்ல; ஒவ்வொரு பருவத்திலும் இயற்கை நமக்குப் புதிய அனுபவங்களையும் பாடங்களையும் கொண்டு வருகிறது. பிறப்பிலிருந்து இன்றைய ${n(ageInt)} வயது வரையிலான உங்கள் உண்மைப் பயணம் இதுவே.`,
        ml: `മനുഷ്യജീവിതം യാദൃച്ഛികമല്ല; ഓരോ പ്രായത്തിലും ഓരോ ജീവിതഘട്ടം നമുക്ക് പുതിയ പാഠങ്ങളും വളർച്ചയും സമ്മാനിക്കുന്നു. ജനനത്തിലെ ആദ്യ ഘട്ടം മുതൽ ഇന്നത്തെ ${n(ageInt)} വയസ്സുവരെയുള്ള യാത്ര തുറക്കുകയാണ്.`,
        en: `No chapter of life unfolds by accident: from your starting childhood period (${m25Core.janmaDashaBalance}) right through age ${ageInt}, each life phase quietly trained you for the next.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ಬಾಲ್ಯದಿಂದ ಇಂದಿನವರೆಗೆ ನನ್ನ ಬದುಕಿನಲ್ಲಿ ಕೆಲವು ವರ್ಷಗಳು ಹಠಾತ್ ವೇಗವಾಗಿಯೂ, ಕೆಲವು ಘಟ್ಟಗಳು ತಾಳ್ಮೆಯ ಪರೀಕ್ಷೆಯಾಗಿಯೂ ಏಕೆ ಅನಿಸಿದವು? ಇದರ ಹಿಂದಿನ ಗ್ರಹ ರಹಸ್ಯವೇನು?`,
        mr: `पंडितजी, बालपणापासून आजपर्यंत काही वर्षे अतिशय वेगाने यशाची ठरली तर काही वर्षांत मला अधिक संयम आणि परिश्रम का करावे लागले? यामागचे दशा चक्र काय होते?`,
        hi: `पंडितजी, जन्म से आज तक के सफर में कुछ साल बड़े सहज और तेज़ निकले, तो कुछ पड़ावों पर मुझे रुककर धैर्य क्यों सीखना पड़ा? पिछली दशाओं ने मुझे कैसे गढ़ा?`,
        te: `గురువుగారూ, నా బాల్యం నుండి ఈ రోజు వరకు కొన్ని సంవత్సరాలు చాలా వేగంగా అభివృద్ధినిస్తే, మరికొన్ని సమయాల్లో ఓపికతో ఎందుకు ఎదురుచూడాల్సి వచ్చింది?`,
        ta: `குருவே, பிறப்பு முதல் இன்று வரை சில காலகட்டங்கள் மிக விரைவான ஏற்றமாகவும், சில ஆண்டுகள் பொறுமையைச் சோதிக்கும் படியாகவும் ஏன் அமைந்தன?`,
        ml: `പണ്ഡിറ്റ് അവറുകളേ, ജനനം മുതൽ ഇന്നുവരെയുള്ള എന്റെ യാത്രയിൽ ചില കാലഘട്ടങ്ങൾ അതിവേഗം ഉയർച്ച തന്നതും മറ്റുചിലപ്പോൾ ക്ഷമ പഠിപ്പിച്ചതും എന്തുകൊണ്ടാണ്?`,
        en: `Pandit, looking back from childhood to today, why did certain seasons open doors effortlessly while others asked me to slow down and rebuild from scratch?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ವಿಂಶೋತ್ತರಿ ಪಟ್ಟಿಯಂತೆ ನಡೆದ ದಶಾ ಸರಣಿ: ${pastMilestonesLine}. ಭೃಗು ಬಿಂದು (${m25Core.bhriguBinduRashiName}) ಮತ್ತು ಈಗಿನ ${m25Core.currentMahadasha} ದಶೆಯು ಈ ಪಯಣವನ್ನು ಒಂದಕ್ಕೊಂದು ಬೆಸೆಯುತ್ತವೆ.`,
        mr: `विंशोत्तरी क्रमाने पार पडलेले टप्पे: ${pastMilestonesLine}. भृगु बिंदू (${m25Core.bhriguBinduRashiName}) आणि चालू ${m25Core.currentMahadasha} महादशा या सर्वांना एका धाग्यात गुंफतात.`,
        hi: `विंशोत्तरी दशा-क्रम: ${pastMilestonesLine}। भृगु बिंदु (${m25Core.bhriguBinduRashiName}) तथा वर्तमान ${m25Core.currentMahadasha} महादशा आपके अतीत और वर्तमान को एक सूत्र में पिरोते हैं।`,
        te: `మీరు దాటిన దశా క్రమం: ${pastMilestonesLine}. భృగు బిందువు (${m25Core.bhriguBinduRashiName}) మరియు ప్రస్తుత ${m25Core.currentMahadasha} దశ గత-వర్తమానాలను కలుపుతాయి.`,
        ta: `விம்சோத்தரி தசா வரிசை: ${pastMilestonesLine}. பிருகு பிந்து (${m25Core.bhriguBinduRashiName}) மற்றும் நடப்பு ${m25Core.currentMahadasha} தசை பழைய-புதிய அனுபவங்களை இணைக்கின்றன.`,
        ml: `കടന്നുവന്ന ദശാക്രമം: ${pastMilestonesLine}. ഭൃഗു ബിന്ദുവും (${m25Core.bhriguBinduRashiName}) ഇപ്പോഴത്തെ ${m25Core.currentMahadasha} ദശയും പഴയകാലത്തെ ഇന്നലെയുമായി ബന്ധിപ്പിക്കുന്നു.`,
        en: `Timeline arc logged across life epochs: ${pastMilestonesLine}, linking your ${m25Core.bhriguBinduRashiName} Bhrigu Bindu directly into active ${m25Core.currentMahadasha} Mahadasha.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `ನೀವು ಹುಟ್ಟಿದ ಕ್ಷಣವೇ ${m25Core.janmaDashaBalance} ದಶಾ ಶೇಷದೊಂದಿಗೆ ನಿಮ್ಮ ಮೊದಲ ಬಾಗಿಲು ತೆರೆಯಿತು. ಬಾಲ್ಯದಿಂದ ಇಂದಿನವರೆಗೆ ನೀವು ${pastMilestonesLine} ಎಂಬ ಮಹಾ ಹಂತಗಳನ್ನು ದಾಟಿ ಬಂದಿದ್ದೀರಿ. ಪ್ರತಿಯೊಂದು ದಶೆ ಬದಲಾದಾಗಲೂ ನಿಮ್ಮ ಆಸಕ್ತಿ, ಸ್ನೇಹವಲಯ ಹಾಗೂ ಜವಾಬ್ದಾರಿಗಳು ತಾನಾಗಿಯೇ ಬದಲಾಗುತ್ತಾ ಇಂದಿನ ${m25Core.currentMahadasha} ಮಹಾದಶೆಯ ತನಕ ತಂದು ನಿಲ್ಲಿಸಿವೆ.`,
          mr: `तुमच्या जन्माच्या वेळीच ${m25Core.janmaDashaBalance} या प्रारंभिक दशा शिल्लकसोबत तुमच्या प्रवासाची दिशा ठरली होती. त्यानंतर तुम्ही ${pastMilestonesLine} या मुख्य कालखंडांतून मार्गक्रमण केले आहे. प्रत्येक दशा बदलताना तुमच्या सभोवतालच्या जबाबदाऱ्या व प्राधान्यक्रम आपोआप बदलत आजच्या ${m25Core.currentMahadasha} महादशेपर्यंत पोहोचले आहेत.`,
          hi: `आपके जन्म के क्षण ही ${m25Core.janmaDashaBalance} के दशा-शेष के साथ जीवन की प्रथम लय तय हो गई थी। तब से आज तक आपने ${pastMilestonesLine} के महत्त्वपूर्ण चरण पार किए हैं। जैसे ही एक महादशा बदलकर दूसरी आती है, आपकी रुचियाँ, लक्ष्य और जिम्मेदारियाँ स्वतः ही नया आकार लेती रही हैं।`,
          te: `మీరు జన్మించిన క్షణమే ${m25Core.janmaDashaBalance} దశా శేషంతో మీ తొలి అడుగు పడింది. అప్పటి నుండి నేటి వరకు మీరు ${pastMilestonesLine} వంటి కీలక దశలను దాటి వచ్చారు. ప్రతి దశ మారినప్పుడల్లా మీ ఆలోచనలు, లక్ష్యాలు మరియు బాధ్యతలు సహజంగానే కొత్త రూపాన్ని సంతరించుకున్నాయి.`,
          ta: `நீங்கள் பிறந்த நொடியிலேயே ${m25Core.janmaDashaBalance} என்ற தசா இருப்போடு உங்கள் வாழ்க்கைப் பயணம் தொடங்கியது. அதன் பிறகு ${pastMilestonesLine} என்ற பெரும் காலக்கட்டங்களைத் தாண்டி வந்திருக்கிறீர்கள். ஒவ்வொரு தசை மாறும்போதும் உங்கள் சிந்தனையும் பொறுப்புகளும் இயல்பாகவே அடுத்த தளத்திற்கு உயர்ந்துள்ளன.`,
          ml: `നിങ്ങൾ ജനിച്ച നിമിഷം തന്നെ ${m25Core.janmaDashaBalance} ദശാശിഷ്ടത്തോടെ ജീവിതത്തിന്റെ ഒന്നാം ഘട്ടം കുറിക്കപ്പെട്ടു. അതിനുശേഷം ${pastMilestonesLine} എന്നീ പ്രധാന കാലഘട്ടങ്ങളിലൂടെ നിങ്ങൾ കടന്നുവന്നു. ഓരോ ദശ മാറുമ്പോഴും നിങ്ങളുടെ ചിന്തകളും ചുറ്റുപാടുകളും ലക്ഷ്യങ്ങളും സ്വാഭാവികമായി പുതുക്കപ്പെട്ടിട്ടുണ്ട്.`,
          en: `From the very hour of your birth with ${m25Core.janmaDashaBalance} remaining on your starting clock, you progressed faithfully across ${pastMilestonesLine}. Whenever one Dasha yielded to the next, your inner priorities, circle, and responsibilities naturally rotated like gears inside a precision timepiece.`,
        }, lang),
        chapText(3, 250)
      ),
      narratorExampleLead: pick7({
        kn: `ಹಳೆಯ ಕಷ್ಟಗಳು ವ್ಯರ್ಥವಾಗಲಿಲ್ಲ ಎಂಬುದನ್ನು ಪಂಡಿತರು ರೈಲು ಪ್ರಯಾಣದ ಉದಾಹರಣೆಯಿಂದ ತೋರಿಸುತ್ತಾರೆ.`,
        mr: `मागील अनुभव वाया गेले नाहीत, हे पंडित रेल्वे प्रवासाच्या उदाहरणावरून स्पष्ट करतात.`,
        hi: `बीते हुए वर्ष व्यर्थ नहीं गए — इसे पंडितजी जीवन-रेलगाड़ी के उदाहरण से समझाते हैं।`,
        te: `గతంలోని అనుభవాలు వృథా కాలేదని పండితులు ఒక రైలు ప్రయాణం ఉదాహరణతో వివరిస్తున్నారు.`,
        ta: `கடந்த காலப் பாடங்கள் வீணாகவில்லை என்பதை பண்டிதர் ஒரு ரயில் பயண உதாரணத்தால் விளக்குகிறார்.`,
        ml: `കഴിഞ്ഞുപോയ കാലത്തെ പ്രയത്നങ്ങൾ ഒന്നും പാഴായിട്ടില്ലെന്ന് പണ്ഡിറ്റ് ഒരു ട്രെയിൻ യാത്രയുടെ ഉദാഹരണത്തിലൂടെ പറയുന്നു.`,
        en: `Pandit shows why zero past struggle was wasted, comparing your Dasha history to shifting scenic tracks on a mountain railway.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ದೀರ್ಘ ರೈಲು ಪ್ರಯಾಣದಂತೆ ಊಹಿಸಿಕೊಳ್ಳಿ: ಮೊದಲ ೨ ಗಂಟೆ ಕಡಿದಾದ ಬೆಟ್ಟವನ್ನು ಏರುವಾಗ ರೈಲು ನಿಧಾನವಾಗಿ ಚಲಿಸುತ್ತದೆ, ಅದೇ ಸಮಯದಲ್ಲಿ ತಳಹದಿ ಗಟ್ಟಿಯಾಗುತ್ತದೆ; ಅನಂತರ ಸಮತಟ್ಟಾದ ಮೈದಾನ ಬಂದಾಗ ಅದೇ ರೈಲು ವೇಗ ಪಡೆಯುತ್ತದೆ! ನಿಮ್ಮ ಹಿಂದಿನ ದಶೆಗಳು ನಿಮ್ಮ ತಾಳ್ಮೆ ಮತ್ತು ಕೌಶಲ್ಯದ ಅಡಿಪಾಯ ಕಟ್ಟಿವೆ; ಆ ಹಳೆಯ ಅನುಭವಗಳೇ ಇಂದಿನ ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} ಕಾಲದಲ್ಲಿ ನಿಮಗೆ ನಿಜವಾದ ವಿವೇಕ ಮತ್ತು ಸ್ಥಿರತೆ ತರುತ್ತಿವೆ.`,
        mr: `एका लांब पल्ल्याच्या रेल्वे प्रवासाची कल्पना करा: सुरुवातीला चढणावर गाडी सावकाश चालते कारण तिथेच खरी शक्ती आणि संतुलन जपावे लागते; पुढे पठार आल्यावर तीच गाडी दुप्पट वेगाने धावते! तुमच्या आधीच्या दशांनी तुमच्यामध्ये संयम, कौशल्य व अनुभवाचा मजबूत पाया रचला आहे आणि आताची ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} दशा त्या कष्टांचे फळ देण्यास सज्ज आहे.`,
        hi: `एक लंबी रेल यात्रा की कल्पना कीजिए: शुरुआती पहाड़ी चढ़ाई पर इंजन धीमी गति से चलता है क्योंकि वहीं असली पकड़ और संतुलन बनता है; फिर समतल मैदान आते ही वही गाड़ी हवा से बातें करने लगती है! आपकी पिछली दशाओं ने आपके भीतर धैर्य और कौशल की मजबूत नींव रखी है, जिसका प्रतिफल अब ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} दौर में मिलने वाला है।`,
        te: `ఒక దూరపు రైలు ప్రయాణాన్ని ఊహించుకోండి: కొండ ఎక్కేటప్పుడు రైలు నెమ్మదిగా వెళ్తున్నట్లు అనిపిస్తుంది, కానీ ఆ ప్రయాణమే అసలైన పట్టును ఇస్తుంది; మైదానం రాగానే అదే రైలు వేగాన్ని అందుకుంటుంది! మీ గత దశలు మీలో ఓర్పు మరియు అనుభవం అనే బలమైన పునాదిని వేశాయి — ఇప్పుడు ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} కాలంలో ఆ పునాదే మిమ్మల్ని నడిపిస్తుంది.`,
        ta: `ஒரு மலைப்பாதை ரயில் பயணத்தை நினைத்துப் பாருங்கள்: ஏற்றத்தில் ரயில் மெதுவாகச் செல்லும்போது தான் அதன் உண்மையான பலம் பரிசோதிக்கப்படுகிறது; சமதளத்தை அடைந்தவுடன் அதே ரயில் மின்னல் வேகத்தில் பாயும்! உங்கள் கடந்த தசைகள் பொறுமை என்ற உறுதியான அஸ்திவாரத்தைப் போட்டுள்ளன — இப்போது ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} காலத்தில் அதன் பலனை அறுவடை செய்யப் போகிறீர்கள்.`,
        ml: `ഒരു ദീർഘദൂര ട്രെയിൻ യാത്ര ഓർത്തുനോക്കൂ: കയറ്റത്തിൽ ട്രെയിൻ പതുക്കെയാണ് നീങ്ങുന്നത്, കാരണം അവിടെയാണ് ഏറ്റവും ഉറപ്പ് വേണ്ടത്; പിന്നീട് സമതലത്തിലെത്തുമ്പോൾ അതേ ട്രെയിൻ വേഗത ആർജ്ജിക്കും! നിങ്ങളുടെ കഴിഞ്ഞ ദശകൾ ക്ഷമയുടെയും അറിവിന്റെയും ശക്തമായ അടിത്തറ പാകിയിട്ടുണ്ട്; ഇപ്പോൾ ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} കാലം അതിന് ഫലം തരുന്നു.`,
        en: `Think of a cross-country train ascending a mountain pass: for hours the engine pulls slowly up steep curves so it never derails, and once it clears the ridge the speed multiplies effortlessly. Your earlier Dashas built that quiet resilience; nothing you endured back then went unrecorded — every lesson directly arms you for active ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಗತಕಾಲದ ಪ್ರತಿಯೊಂದು ಹೆಜ್ಜೆಯ ಅರ್ಥವೂ ಈಗ ${name}ರವರ ಮನಸ್ಸಿನಲ್ಲಿ ಬೆಳಕಾಯಿತು.`,
        mr: `भूतकाळातील प्रत्येक अनुभवाचा अर्थ आता ${name} यांना उमगला.`,
        hi: `अतीत के हर उतार-चढ़ाव का अर्थ अब ${name} के सामने स्पष्ट हो चुका है।`,
        te: `గతంలోని ప్రతి అనుభవం వెనుక ఉన్న అర్థం ${name}కు స్పష్టమైంది.`,
        ta: `கடந்த கால நிகழ்வுகளின் அர்த்தம் இப்போது ${name} மனதில் தெளிவானது.`,
        ml: `ഭൂതകാലത്തിലെ ഓരോ പരീക്ഷണത്തിന്റെയും അർത്ഥം ${name} തിരിച്ചറിയുന്നു.`,
        en: `Every past detour suddenly locks into focus for ${name}.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಹೌದು ಪಂಡಿತರೇ, ನಾನು ಹಿಂದೆ ಕಷ್ಟಪಟ್ಟು ಕಲಿತ ತಾಳ್ಮೆಯೇ ಇಂದು ನನಗೆ ದೊಡ್ಡ ಶಕ್ತಿಯಾಗಿದೆ. ಇನ್ನು ಮುಂದೆ ನನ್ನ ಹೆತ್ತವರ ಆಶೀರ್ವಾದ ಮತ್ತು ಜೀವನದ ಪ್ರತಿಯೊಂದು ಸ್ತಂಭವನ್ನು ತಿಳಿಯಲು ಉತ್ಸುಕನಾಗಿದ್ದೇನೆ.`,
        mr: `अगदी बरोबर पंडितजी, मागील आव्हानांमधूनच माझी खरी तयारी झाली आहे. आता माझ्या आई-वडिलांविषयी आणि जीवनाच्या सर्व पैलूंविषयी सविस्तर जाणून घ्यायचे आहे.`,
        hi: `सच कहा पंडितजी, पुरानी चुनौतियों ने ही मुझे आज इतना मजबूत बनाया है। अब कृपया मेरे माता-पिता, शिक्षा, संपत्ति और परिवार के बारे में गहराई से बताइए।`,
        te: `నిజమే గురువుగారూ, నా గతం నన్ను ఎంతగానో సిద్ధం చేసింది. ఇప్పుడు నా తల్లిదండ్రులు, విద్య, ఆస్తి మరియు కుటుంబ విషయాల గురించి తెలుసుకోవాలని ఉంది.`,
        ta: `ஆமாம் குருவே, என் பழைய சவால்களே இன்றைய வலிமையைக் கொடுத்துள்ளன. அடுத்து என் பெற்றோர், கல்வி மற்றும் குடும்பப் பலன்களை அறிய ஆவலாக உள்ளேன்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, മുൻകാല അനുഭവങ്ങളാണ് എന്നെ ഇത്രയും ശക്തനാക്കിയത്. ഇനി മാതാപിതാക്കൾ, വിദ്യാഭ്യാസം, സമ്പത്ത് എന്നിവയെക്കുറിച്ച് അറിയാൻ ആഗ്രഹിക്കുന്നു.`,
        en: `That explains so much! Every slow season back then was training me for today. Now let's look closely at my parents, roots, and core pillars of life.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಅತ್ಯುತ್ತಮ ಪ್ರಶ್ನೆ — ಈಗ ಮೊದಲು ನಿಮ್ಮ ಪಿತೃಸ್ಥಾನ ಮತ್ತು ತಂದೆಯವರ ಆಶೀರ್ವಾದದ ರಹಸ್ಯವನ್ನು ತೆರೆಯೋಣ.`,
        mr: `उत्तम विचार! आता सर्वप्रथम तुमच्या पितृस्थानाचे — वडिलांचे व पूर्वजांच्या आशीर्वादाचे पान पाहूया.`,
        hi: `बहुत सुंदर जिज्ञासा! आइए अब सबसे पहले आपके पिता (पितृ-भाव) और उनके आशीर्वाद का अध्याय खोलते हैं।`,
        te: `చాలా మంచి ప్రశ్న! ముందుగా మీ తండ్రిగారి స్థానం మరియు పితృ ఆశీస్సుల గురించి చూద్దాం.`,
        ta: `நல்ல கேள்வி! முதலில் உங்கள் தந்தை மற்றும் பித்ரு ஸ்தானத்தின் அருளைப் பார்ப்போம்.`,
        ml: `നല്ല ചോദ്യം! ആദ്യം നമുക്ക് പിതൃസ്ഥാനത്തെക്കുറിച്ചും അച്ഛന്റെ അനുഗ്രഹത്തെക്കുറിച്ചും കാണാം.`,
        en: `A worthy question — let us turn first to the 9th House of your Father and ancestral dharma.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 3 — FATHER (PITRU), 9TH HOUSE & SURYA
    // =========================================================================
    {
      chapterNumber: 3,
      domainTag: pick7({ kn: "ತಂದೆ (ಪಿತೃ) & ಧರ್ಮ", mr: "वडील (पितृस्थान)", hi: "पिता (पितृ-भाव)", te: "తండ్రి (పితృ స్థానం)", ta: "தந்தை (பித்ரு ஸ்தானம்)", ml: "പിതാവ് (പിതൃഭാവം)", en: "Father & Pitru Dharma" }, lang),
      title: pick7({
        kn: `೩. ತಂದೆಯವರ ಆಶೀರ್ವಾದ — ನವಮ ಭಾವ ಮತ್ತು ಸೂರ್ಯನ ಬೆಳಕು`,
        mr: `३. वडिलांचे छत्र व आशीर्वाद — नवम भाव व सूर्यबल`,
        hi: `३. पिता का संबल व आशीर्वाद — नवम भाव एवं सूर्य बल`,
        te: `3. తండ్రి ఆశీర్వాదం — నవమ స్థానం & సూర్య బలం`,
        ta: `3. தந்தையின் அருள் — 9-ம் பாவமும் சூரிய பலமும்`,
        ml: `3. പിതാവിന്റെ അനുഗ്രഹം — ഒൻപതാം ഭാവവും സൂര്യബലവും`,
        en: `3. Father, Values & Ancestral Shield — The 9th House & Surya`,
      }, lang),
      actBadge: actLabel(3),
      scene: "auspicious-sun",
      sfxBadgeSpreadA: pick7({ kn: "☀️ ಪಿತೃ ತೇಜಸ್ಸು", mr: "☀️ पितृ तेज", hi: "☀️ पितृ तेज", te: "☀️ పితృ తేజం", ta: "☀️ பித்ரு ஒளி", ml: "☀️ പിതൃ തേജസ്സ്", en: "☀️ Solar Lineage" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🪔 ವಂಶ ಆಶೀರ್ವಾದ", mr: "🪔 वंश आशीर्वाद", hi: "🪔 कुल आशीर्वाद", te: "🪔 పితృ దీవెన", ta: "🪔 தந்தை ஆசி", ml: "🪔 പിതൃ അനുഗ്രഹം", en: "🪔 9th House Grace" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ತಂದೆ & ಅದೃಷ್ಟ ಮನೆ", mr: "वडील व नशीब स्थान", hi: "पिता व भाग्य क्षेत्र", te: "తండ్రి & అదృష్ట స్థానం", ta: "தந்தை & பாக்கிய வீடு", ml: "പിതൃ-ഭാഗ്യ മേഖല", en: "Father & Luck Area" }, lang), value: `${h9.rashiName} (${h9.lordName} → ${n(h9.lordHouse)})` },
        { label: pick7({ kn: "ಪಿತೃ ಪ್ರಭಾವ (ಸೂರ್ಯ)", mr: "सूर्य प्रभाव", hi: "सूर्य स्थिति", te: "సూర్య స్థితి", ta: "சூரியன் நிலை", ml: "സൂര്യൻ", en: "Confidence (Sun)" }, lang), value: `${n(sunPl.house)} • ${sunPl.rashi}` },
        { label: pick7({ kn: "ಇಲ್ಲಿರುವ ಗ್ರಹ", mr: "येथील ग्रह", hi: "यहाँ स्थित ग्रह", te: "ఇక్కడ ఉన్న గ్రహం", ta: "இங்குள்ள கிரகம்", ml: "ഇവിടുത്തെ ഗ്രഹം", en: "Guiding Presence" }, lang), value: h9.occupantsText },
      ],
      narratorIntro: pick7({
        kn: `ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯದಲ್ಲಿ ತಂದೆಯವರನ್ನು 'ಸೂರ್ಯ' ಮತ್ತು ೯ನೇ ಭಾವವಾದ ಭಾಗ್ಯ-ಧರ್ಮ ಸ್ಥಾನದಿಂದ ನೋಡಲಾಗುತ್ತದೆ. ಜನ್ಮ ಕುಂಡಲಿಯ ಉತ್ತುಂಗ ಭಾಗದಲ್ಲಿ ${name}ರವರ ತಂದೆಯವರ ಪ್ರೀತಿ, ಶಿಸ್ತು ಮತ್ತು ಪಿತೃ ಸಂಬಂಧದ ರೇಖೆ ಹೊಳೆಯುತ್ತಿದೆ.`,
        mr: `वैदिक ज्योतिषात वडिलांचे स्थान सूर्य आणि ९ व्या भाग्य-धर्म भावावरून पाहिले जाते. ${name} यांच्या कुंडलीत वडिलांचे संस्कार, शिस्त आणि कष्टाचा वारसा स्पष्ट उमटलेला दिसतो.`,
        hi: `वैदिक ज्योतिष में पिता का विचार सूर्य और नवम (भाग्य-धर्म) भाव से किया जाता है। यहाँ ${name} के पिताजी का स्नेह, उनके जीवन-मूल्य और पैतृक आशीर्वाद की सजीव तस्वीर उभरती है।`,
        te: `జ్యోతిష్య శాస్త్రంలో తండ్రి స్థానాన్ని సూర్యుడు మరియు 9వ (భాగ్య-ధర్మ) స్థానం ద్వారా చూస్తారు. ${name} జాతకంలో తండ్రిగారి క్రమశిక్షణ మరియు పితృ ఆశీర్వాదం స్పష్టంగా కనిపిస్తున్నాయి.`,
        ta: `வேத ஜோதிடத்தில் தந்தையை சூரியன் மற்றும் 9-ம் பாக்கிய ஸ்தானம் மூலம் அறியலாம். ${name} ஜாதகத்தில் தந்தையின் அன்பு, நெறிமுறை மற்றும் முன்னோர் ஆசி பிரகாசிக்கிறது.`,
        ml: `ജ്യോതിഷത്തിൽ പിതാവിനെ സൂര്യനും ഒൻപതാം ഭാവവുമാണ് പ്രതിനിധീകരിക്കുന്നത്. ${name}-ന്റെ ജാതകത്തിൽ പിതാവിന്റെ സ്നേഹവും മൂല്യബോധവും പൈതൃക അനുഗ്രഹവും തെളിഞ്ഞുകാണുന്നു.`,
        en: `In Vedic Jyotisha, your father and your dharma anchor together in Surya (the Sun) and the 9th House of Fortune. A golden lantern lights up the paternal scroll inside ${name}'s chart.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಪಂಡಿತರೇ, ನನ್ನ ತಂದೆಯವರ ಆರೋಗ್ಯ, ಅವರೊಂದಿಗೆ ನನ್ನ ಬಾಂಧವ್ಯ ಹಾಗೂ ತಂದೆಯಿಂದ ನನಗೆ ಬಂದಿರುವ ಶಕ್ತಿ ಅಥವಾ ಜವಾಬ್ದಾರಿಗಳ ಬಗ್ಗೆ ನನ್ನ ಜಾತಕ ಏನು ಹೇಳುತ್ತದೆ?`,
        mr: `पंडितजी, माझे वडील, त्यांचे आरोग्य, आमच्यातील नातेसंबंध आणि त्यांच्याकडून मला मिळालेला आधार व जबाबदाऱ्या याबद्दल माझी कुंडली काय दर्शवते?`,
        hi: `पंडितजी, मेरे पिताजी, उनका स्वास्थ्य, उनके साथ मेरा संबंध और उनके अनुभवों से मिलने वाले सहयोग के विषय में मेरी कुंडली क्या कहती है?`,
        te: `పండిట్ గారూ, నా తండ్రిగారి ఆరోగ్యం, మా మధ్య అనుబంధం మరియు ఆయన ద్వారా నాకు లభించే అదృష్టం, బాధ్యతల గురించి నా జాతకం ఏం చెబుతోంది?`,
        ta: `பண்டிதரே, என் தந்தையின் நலம், அவருடனான என் உறவு மற்றும் அவரிடமிருந்து எனக்குக் கிடைக்கும் வழிகாட்டல் பற்றி என் ஜாதகம் என்ன சொல்கிறது?`,
        ml: `പണ്ഡിറ്റ്, എന്റെ പിതാവിന്റെ ആരോഗ്യം, ഞങ്ങൾ തമ്മിലുള്ള ബന്ധം, അദ്ദേഹത്തിന്റെ അനുഗ്രഹം എന്നിവയെക്കുറിച്ച് എന്റെ ജാതകം എന്താണ് സൂചിപ്പിക്കുന്നത്?`,
        en: `Pandit, what does my natal chart show about my father's health, our bond with each other, and the wisdom or responsibilities handed down through him?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `೯ನೇ ಮನೆ ${h9.rashiName}; ಅದರ ಅಧಿಪತಿ ${h9.lordName} ${n(h9.lordHouse)}ನೇ ಮನೆಯಲ್ಲಿ (${h9.lordRashi}) ಇದ್ದು, ಪಿತೃಕಾರಕ ಸೂರ್ಯನು ${n(sunPl.house)}ನೇ ಮನೆಯಲ್ಲಿ ನೆಲೆಸಿದ್ದಾನೆ.`,
        mr: `९ वे स्थान ${h9.rashiName} असून स्वामी ${h9.lordName} ${n(h9.lordHouse)}व्या भावात (${h9.lordRashi}) आहे, आणि पितृकारक सूर्य ${n(sunPl.house)}व्या भावात (${sunPl.rashi}) विराजमान आहे.`,
        hi: `९वाँ भाव ${h9.rashiName} है; इसके स्वामी ${h9.lordName} ${n(h9.lordHouse)}वें भाव (${h9.lordRashi}) में स्थित हैं, और पितृकारक सूर्य ${n(sunPl.house)}वें भाव (${sunPl.rashi}) में विराजमान हैं।`,
        te: `9వ స్థానం ${h9.rashiName}; ఆ స్థానాధిపతి ${h9.lordName} ${n(h9.lordHouse)}వ స్థానంలో (${h9.lordRashi}) ఉండగా, పితృకారక సూర్యుడు ${n(sunPl.house)}వ ఇంట్లో ఉన్నాడు.`,
        ta: `9-ம் வீடு ${h9.rashiName}; அதன் அதிபதி ${h9.lordName} ${n(h9.lordHouse)}-ம் வீட்டில் (${h9.lordRashi}) அமர, பித்ரு காரகன் சூரியன் ${n(sunPl.house)}-ம் வீட்டில் நிற்கிறார்.`,
        ml: `9-ാം ഭാവം ${h9.rashiName}; ഭാവാധിപൻ ${h9.lordName} ${n(h9.lordHouse)}-ാം ഭാവത്തിൽ (${h9.lordRashi}) നിൽക്കുമ്പോൾ പിതൃകാരകനായ സൂര്യൻ ${n(sunPl.house)}-ാം ഭാവത്തിലാണ്.`,
        en: `Ninth House sits in ${h9.rashiName}, led by ${h9.lordName} in House ${n(h9.lordHouse)} (${h9.lordRashi}), while Surya anchors House ${n(sunPl.house)} (${sunPl.rashi}).`,
      }, lang),
      panditParagraph1: pick7({
        kn: `${name}, ನಿಮ್ಮ ೯ನೇ ಮನೆಯ (${h9.rashiName}) ಅಧಿಪತಿ ${h9.lordName} ${n(h9.lordHouse)}ನೇ ಭಾವಕ್ಕೆ ಸಾಗಿರುವುದು ಮತ್ತು ಸೂರ್ಯನು ${n(sunPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${sunPl.rashi}) ಇರುವುದು ನಿಮ್ಮ ತಂದೆಯವರು ಸ್ವತಃ ಕಷ್ಟಪಟ್ಟು ಗೌರವ ಗಳಿಸುವ ಸ್ವಾಭಿಮಾನಿ ವ್ಯಕ್ತಿತ್ವದವರು ಎಂಬುದನ್ನು ಸೂಚಿಸುತ್ತದೆ. ತಂದೆಯವರು ಮಾತು ಕಡಿಮೆ ಆಡಿದರೂ ನಿಮ್ಮ ಭವಿಷ್ಯದ ಬಗ್ಗೆ ಆಳವಾದ ಕಾಳಜಿ ಮತ್ತು ಶಿಸ್ತು ಹೊಂದಿರುತ್ತಾರೆ. ೯ನೇ ಭಾವ ಮತ್ತು ಸೂರ್ಯನ ಬಲದಿಂದ ನಿಮಗೆ ತಂದೆಯ ಆಶೀರ್ವಾದ, ಕುಟುಂಬದ ಗೌರವ ಹಾಗೂ ಧರ್ಮದ ಹಾದಿಯಲ್ಲಿ ನಡೆಯುವ ಮೌಲ್ಯಗಳು ನೇರವಾಗಿ ಪ್ರಾಪ್ತವಾಗುತ್ತವೆ.`,
        mr: `${name}, तुमच्या ९ व्या भाग्यस्थानाचे (${h9.rashiName}) स्वामी ${h9.lordName} ${n(h9.lordHouse)} व्या भावात आणि पिता कारक सूर्य ${n(sunPl.house)} व्या भावात (${sunPl.rashi}) असल्यामुळे तुमच्या वडिलांचे व्यक्तिमत्त्व स्वाभिमानी, कर्तव्यनिष्ठ व प्रामाणिक कष्टांवर विश्वास ठेवणारे दिसते. कदाचित ते वरकरणी शिस्तप्रिय किंवा कमी बोलणारे भासतील, पण तुमच्या सुरक्षित भविष्यासाठी त्यांची तळमळ अफाट आहे. त्यांचा आशीर्वाद व मान-सन्मान तुमचा भाग्योदय मजबूत करतो.`,
        hi: `${name}, आपके नवम भाव (${h9.rashiName}) के स्वामी ${h9.lordName} का ${n(h9.lordHouse)}वें भाव में जाना और सूर्य का ${n(sunPl.house)}वें भाव (${sunPl.rashi}) में बैठना दर्शाता है कि आपके पिताजी स्वाभिमानी, परिश्रमी और सिद्धांतों पर चलने वाले व्यक्ति रहे हैं। बाहर से वे गंभीर या अनुशासनप्रिय दिख सकते हैं, परंतु भीतर आपके भविष्य के लिए उनकी चिंता और त्याग बहुत गहरा है। पिता की सलाह और पैतृक सद्भाव आपका सौभाग्य जगाता है।`,
        te: `${name}, మీ 9వ స్థానమైన ${h9.rashiName} అధిపతి ${h9.lordName} ${n(h9.lordHouse)}వ ఇంట్లో ఉండటం, సూర్యుడు ${n(sunPl.house)}వ స్థానంలో (${sunPl.rashi}) ఉండటం వల్ల మీ తండ్రిగారు స్వయంకృషితో ఎదిగిన ఆత్మాభిమాని అని తెలుస్తోంది. ఆయన బయటకు కఠినంగా లేదా మౌనంగా కనిపించినా, మీ ఎదుగుదల పట్ల లోతైన బాధ్యత కలిగి ఉంటారు. తండ్రి ఆశీర్వాదం మీ అదృష్టాన్ని ఎల్లప్పుడూ రక్షిస్తుంది.`,
        ta: `${name}, உங்கள் 9-ம் பாவமான ${h9.rashiName} அதிபதி ${h9.lordName} ${n(h9.lordHouse)}-ம் வீட்டில் நின்றதும், சூரியன் ${n(sunPl.house)}-ம் இடத்தில் (${sunPl.rashi}) அமர்ந்ததும் உங்கள் தந்தையார் சுயஉழைப்பாலும் நேர்மையாலும் உயர்ந்தவர் என்பதைக் காட்டுகிறது. வெளியே கண்டிப்பாகத் தோன்றினாலும், உள்ளே உங்கள் முன்னேற்றத்திற்காக உழைக்கும் அவரது அருள் உங்களுக்கு பெரிய பலம்.`,
        ml: `${name}, നിങ്ങളുടെ 9-ാം ഭാവാധിപൻ ${h9.lordName} ${n(h9.lordHouse)}-ാം ഭാവത്തിലും സൂര്യൻ ${n(sunPl.house)}-ാം ഭാവത്തിലും (${sunPl.rashi}) നിൽക്കുന്നത്, സ്വന്തം അധ്വാനത്തിലൂടെയും സത്യസന്ധതയിലൂടെയും മുന്നേറിയ വ്യക്തിത്വമാണ് നിങ്ങളുടെ അച്ഛന്റേതെന്ന് കാണിക്കുന്നു. പുറമെ ഗൗരവക്കാരനായാലും നിങ്ങളുടെ ഭാവിയെക്കുറിച്ച് ആഴത്തിൽ കരുതലുള്ള അദ്ദേഹത്തിന്റെ അനുഗ്രഹം വലിയ കവചമാണ്.`,
        en: `${name}, with your 9th House lord ${h9.lordName} placed in House ${n(h9.lordHouse)} (${h9.lordRashi}) and Pitru-karaka Sun anchoring House ${n(sunPl.house)} (${sunPl.rashi}), your father appears as a principled, self-made pillar of duty. Even when he speaks fewer emotional words or maintains high discipline, his silent sacrifices and steady integrity fortify your own fortune, credibility, and name.`,
      }, lang),
      narratorExampleLead: pick7({
        kn: `ತಂದೆಯವರ ಸಲಹೆಗೂ ನಮ್ಮ ನಿರ್ಧಾರಕ್ಕೂ ನಡುವಿನ ಸೇತುವೆಯನ್ನು ಪಂಡಿತರು ಆಲದ ಮರದ ಉದಾಹರಣೆಯಿಂದ ವಿವರಿಸುತ್ತಾರೆ.`,
        mr: `वडिलांची शिस्त आणि आपले स्वप्न यांचा मेळ पंडित एका सुंदर उदाहरणाने समजावतात.`,
        hi: `पिता के अनुभव और नई पीढ़ी की सोच के संतुलन को पंडितजी एक सुंदर उदाहरण से समझाते हैं।`,
        te: `తండ్రి అనుభవానికి, మన ఆలోచనలకు మధ్య ఉన్న సంబంధాన్ని పండితులు ఉదాహరణతో వివరిస్తారు.`,
        ta: `தந்தையின் அனுபவத்திற்கும் உங்கள் எண்ணத்திற்கும் இடையிலான பாலத்தை பண்டிதர் உதாரணத்தால் காட்டுகிறார்.`,
        ml: `അച്ഛന്റെ അനുഭവജ്ഞാനവും നമ്മുടെ തീരുമാനങ്ങളും തമ്മിലുള്ള ബന്ധം പണ്ഡിറ്റ് വ്യക്തമാക്കുന്നു.`,
        en: `Pandit offers a warm real-life example showing how paternal discipline and your own individuality harmonize.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಜೀವಂತ ಉದಾಹರಣೆ ನೋಡಿ: ಬಿರುಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡ ಆಲದ ಮರವು ನೆರಳು ನೀಡುವಾಗ ಅದು ಸ್ವಲ್ಪ ಕಠಿಣವಾಗಿ ಕಂಡರೂ ಅದರ ಬೇರುಗಳೇ ಸಸಿಗಳನ್ನು ಕಾಪಾಡುತ್ತವೆ. ಮನೆಯಲ್ಲಿ ನೀವು ಹೊಸ ಹೆಜ್ಜೆ ಇಡುವಾಗ ತಂದೆಯವರೊಂದಿಗೆ ಭಿನ್ನಾಭಿಪ್ರಾಯ ಬರುವಂತೆ ಅನಿಸಿದರೆ, ತಕ್ಷಣ ವಾದಿಸುವ ಬದಲು ಅವರ ಅನುಭವದ ದೃಷ್ಟಿಯನ್ನು ಕೇಳಿಸಿಕೊಳ್ಳಿ; ಪ್ರತಿ ಭಾನುವಾರ ಸೂರ್ಯೋದಯಕ್ಕೆ ತಂದೆಯವರಿಗೆ ಗೌರವ ನಮಸ್ಕಾರ ಮತ್ತು ಸೂರ್ಯನಿಗೆ ಜಲಾರ್ಪಣೆ ಮಾಡುವುದು ಪಿತೃ ಆಶೀರ್ವಾದವನ್ನು ದ್ವಿಗುಣಗೊಳಿಸುತ್ತದೆ.`,
        mr: `एक छोटे उदाहरण पहा: ऊन-पावसातून वाट काढताना मोठ्या वृक्षाची फांदी जशी कठीण वाटली तरी सावली देते, तसेच वडिलांचे प्रत्येक वाक्य आपल्या हिताचेच असते. घरगुती किंवा आर्थिक निर्णयात मतभेद जाणवले तरी शांतपणे त्यांचे अनुभव ऐकून घ्या आणि रविवारी सूर्योदयावेळी वडिलांचा आशीर्वाद घेऊन सूर्याला अर्घ्य द्या — यामुळे भाग्याचे दरवाजे पटकन उघडतात.`,
        hi: `एक सजीव उदाहरण समझिए: तपती धूप में बरगद की छाल भले सख्त दिखे, पर उसकी छाया ही पथिक की सबसे बड़ी रक्षा होती है। जब कभी किसी बड़े निर्णय पर पिताजी सावधान करें, तो बहस करने के बजाय उनके अनुभव की बात ध्यान से सुनें — साथ ही रविवार को सूर्य देव को अर्घ्य देना और पिताजी का आशीर्वाद लेना आपके नवम भाव की शक्ति को दोगुना करता है।`,
        te: `ఒక ఉదాహరణ చూడండి: మర్రిచెట్టు కొమ్మలు బయటకు గట్టిగా కనిపించినా, ఎండలో మనకు చల్లని నీడనిచ్చేది అదే చెట్టు. ముఖ్యమైన నిర్ణయాల సమయంలో నాన్నగారితో చిన్న అభిప్రాయ భేదం వస్తే వెంటనే వాదించకుండా ఆయన అనుభవాన్ని వినండి; ఆదివారం సూర్య నమస్కారం మరియు తండ్రిగారి ఆశీర్వాదం మీ అదృష్టాన్ని రెట్టింపు చేస్తాయి.`,
        ta: `ஒரு எளிய உதாரணம் பாருங்கள்: வெயிலில் ஆலமரத்தின் பட்டை கடினமாகத் தோன்றினாலும், அதன் நிழலே நம்மைக் காக்கும் கவசம். வீட்டில் பெரிய முடிவுகள் எடுக்கும்போது தந்தையோடு கருத்து வேறுபாடு வந்தால், உடனே வாதிடாமல் அவரது அனுபவத்தைக் கேளுங்கள்; ஞாயிறு காலை சூரிய வழிபாடும் தந்தையின் ஆசியும் உங்கள் பாக்கியத்தை இரட்டிப்பாக்கும்.`,
        ml: `ഒരു ലളിത ഉദാഹരണം കാണൂ: ഒരു ആൽമരത്തിന്റെ തടി പരുക്കനായി തോന്നിയാലും, കൊടുംവെയിലിൽ തണൽ നൽകുന്നത് അതിന്റെ ശിഖരങ്ങളാണ്. ജീവിതത്തിലെ വലിയ തീരുമാനങ്ങളിൽ അച്ഛനുമായി അഭിപ്രായവ്യത്യാസം വന്നാലും തർക്കിക്കാതെ അദ്ദേഹത്തിന്റെ അനുഭവം കേൾക്കുക; ഞായറാഴ്ച സൂര്യപ്രാർത്ഥനയും പിതാവിന്റെ അനുഗ്രഹവും ഭാഗ്യം വർദ്ധിപ്പിക്കും.`,
        en: `Think of an ancient banyan tree: its bark may look weathered and firm, yet its wide canopy shields you from every storm. Whenever a big career, property, or study decision triggers a different viewpoint from your father, listen to his practical instinct before rushing — honoring him and offering morning gratitude to Surya on Sundays keeps the 9th House blessing wide open.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ತಂದೆಯವರ ಮೌನದ ಹಿಂದಿನ ಪ್ರೀತಿಯನ್ನು ${name} ಹೃದಯದಿಂದ ಅರಿತರು.`,
        mr: `वडिलांच्या प्रत्येक शब्दामागची तळमळ ${name} यांनी मनापासून ओळखली.`,
        hi: `पिता के मौन स्नेह की गहराई को ${name} ने हृदय से अनुभव किया।`,
        te: `తండ్రిగారి మౌనం వెనుక ఉన్న ప్రేమను ${name} మనసారా గ్రహించారు.`,
        ta: `தந்தையின் மௌன அன்பின் ஆழத்தை ${name} மனதார உணர்ந்தார்.`,
        ml: `അച്ഛന്റെ കരുതലിന്റെ ആഴം ${name} ഹൃദയത്തിൽ ഏറ്റുവാങ്ങി.`,
        en: `${name} feels a deeper gratitude for the quiet paternal anchor behind their journey.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ನಿಜ ಪಂಡಿತರೇ, ತಂದೆಯವರ ಶಿಸ್ತು ನನ್ನನ್ನು ಬೆಳೆಸಿದ ಕವಚವೇ ಆಗಿದೆ. ಈಗ ನನ್ನ ತಾಯಿ, ಮನೆ ಮತ್ತು ಮನಸ್ಸಿನ ನೆಲೆಯಾದ ೪ನೇ ಭಾವದ ಬಗ್ಗೆ ತಿಳಿಸಿ.`,
        mr: `अगदी खरे आहे गुरुजी, वडिलांची शिस्त हीच माझी ढाल आहे. आता कृपया माझी आई आणि घराच्या सुखाबद्दल (४ थे स्थान) सांगा.`,
        hi: `बिल्कुल सच है गुरुजी, पिताजी का अनुशासन ही मेरा सबसे बड़ा कवच है। अब कृपया मेरी माताजी और घर के सुख (चौथे भाव) के विषय में बताइए।`,
        te: `నిజమే గురువుగారూ, నాన్నగారి క్రమశిక్షణే నాకు రక్షణ కవచం. ఇప్పుడు నా అమ్మగారు మరియు ఇంటి ప్రశాంతత (4వ స్థానం) గురించి చెప్పండి.`,
        ta: `உண்மைதான் குருவே, தந்தையின் ஒழுக்கமே என் கவசம். அடுத்து என் தாய் மற்றும் வீட்டு அமைதி (4-ம் இடம்) குறித்து சொல்லுங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, അച്ഛന്റെ കരുതലാണ് എന്റെ കവചം. ഇനി അമ്മയെക്കുറിച്ചും ഗൃഹസമാധാനത്തെക്കുറിച്ചും (4-ാം ഭാവം) പറഞ്ഞുതരൂ.`,
        en: `That brings so much warmth, Pandit. His discipline really was my shield. Now please share what my 4th House and Moon say about my Mother and home roots!`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಪಿತೃದೇವೋ ಭವ ಎಂಬ ಆಶೀರ್ವಾದ ನಿಮ್ಮ ಮೇಲಿರಲಿ — ಈಗ ಮಾತೃಸ್ಥಾನ ಮತ್ತು ತಾಯಿಯ ಮಮತೆಯ ಕಡೆಗೆ ಸಾಗೋಣ.`,
        mr: `पितृ आशीर्वाद सदैव सोबत असू द्या — आता मातृस्थानी असलेला चंद्र व आईची माया पाहूया.`,
        hi: `पिता का आशीष सदा आपका पथ आलोकित करे — अब आइए माता और सुख-भाव (चतुर्थ) में प्रवेश करें।`,
        te: `తండ్రి దీవెనలు ఎల్లప్పుడూ తోడుండాలి — ఇప్పుడు అమ్మగారి స్థానమైన చతుర్థ భావాన్ని చూద్దాం.`,
        ta: `தந்தையின் அருள் எப்போதும் காக்கட்டும் — இப்போது தாய் மற்றும் இல்லற அமைதியான 4-ம் வீட்டைப் பார்ப்போம்.`,
        ml: `പിതാവിന്റെ അനുഗ്രഹം എന്നും തുണയാകട്ടെ — ഇനി മാതൃഭാവമായ നാലാം ഭാവത്തിലേക്ക് കടക്കാം.`,
        en: `With paternal dharma honored, let us step into the serene 4th House of your Mother, Chandra, and inner peace.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 4 — MOTHER (MATRU), 4TH HOUSE & CHANDRA
    // =========================================================================
    {
      chapterNumber: 4,
      domainTag: pick7({ kn: "ತಾಯಿ (ಮಾತೃ) & ಮನೆಯ ನೆಮ್ಮದಿ", mr: "आई (मातृस्थान)", hi: "माता (मातृ-भाव)", te: "తల్లి (మాతృ స్థానం)", ta: "தாய் (மாத்ரு ஸ்தானம்)", ml: "മാതാവ് (മാതൃഭാവം)", en: "Mother & Inner Sanctuary" }, lang),
      title: pick7({
        kn: `೪. ತಾಯಿಯ ಮಮತೆ & ಮನಃಶಾಂತಿ — ಚತುರ್ಥ ಭಾವ ಮತ್ತು ಚಂದ್ರ ಬಲ`,
        mr: `४. आईची माया व घरचे सुख — चतुर्थ भाव व चंद्रबल`,
        hi: `४. माता की ममता व मन की शांति — चतुर्थ भाव एवं चन्द्र बल`,
        te: `4. అమ్మ ప్రేమ & ఇంటి ప్రశాంతత — చతుర్థ స్థానం & చంద్ర బలం`,
        ta: `4. தாயின் அன்பும் மன அமைதியும் — 4-ம் பாவமும் சந்திர பலமும்`,
        ml: `4. അമ്മയുടെ സ്നേഹവും മനഃശാന്തിയും — നാലാം ഭാവവും ചന്ദ്രബലവും`,
        en: `4. Mother's Grace & Emotional Roots — The 4th House & Chandra`,
      }, lang),
      actBadge: actLabel(4),
      scene: "dawn-temple",
      sfxBadgeSpreadA: pick7({ kn: "🌙 ಮಾತೃ ವಾತ್ಸಲ್ಯ", mr: "🌙 मातृ वात्सल्य", hi: "🌙 मातृ वात्सल्य", te: "🌙 మాతృ వాత్సల్యం", ta: "🌙 தாய்ப் பாசம்", ml: "🌙 മാതൃവാത്സല്യം", en: "🌙 Lunar Warmth" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🏡 ಗೃಹ ಶಾಂತಿ", mr: "🏡 गृह शांती", hi: "🏡 गृह शांति", te: "🏡 గృహ శాంతి", ta: "🏡 இல்ல அமைதி", ml: "🏡 ഗൃഹശാന്തി", en: "🏡 Home Peace" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಮನೆ & ತಾಯಿ ಕ್ಷೇತ್ರ", mr: "घर व आईचे स्थान", hi: "घर व माता क्षेत्र", te: "ఇల్లు & తల్లి స్థానం", ta: "வீடு & தாய் பகுதி", ml: "വീടും അമ്മയും", en: "Home & Mother Area" }, lang), value: `${h4.rashiName} (${h4.lordName} → ${n(h4.lordHouse)})` },
        { label: pick7({ kn: "ಮನಸ್ಸಿನ ಬಲ (ಚಂದ್ರ)", mr: "मनोबल (चंद्र)", hi: "मनोबल (चन्द्र)", te: "మనోబలం (చంద్రుడు)", ta: "மன வலிமை (சந்திரன்)", ml: "മനോബലം (ചന്ദ്രൻ)", en: "Mind & Peace (Moon)" }, lang), value: `${n(moonPl.house)} • ${moonPl.rashi}` },
        { label: pick7({ kn: "ಮನೆ-ಶಾಂತಿ ಶಕ್ತಿ", mr: "गृह-सौख्य बळ", hi: "गृह-शांति बल", te: "గృహ శాంతి బలం", ta: "இல்ல அமைதி பலம்", ml: "ഗൃഹശാന്തി ബലം", en: "Home Harmony Score" }, lang), value: `${savHome4} / ${n(40)}` },
      ],
      narratorIntro: pick7({
        kn: `ನಾಲ್ಕನೇ ಮನೆ 'ಸುಖ ಸ್ಥಾನ' — ಇದು ಕೇವಲ ಇಟ್ಟಿಗೆ-ಸಿಮೆಂಟಿನ ಮನೆಯಲ್ಲ, ತಾಯಿಯ ಮಡಿಲು, ಮನಸ್ಸಿನ ನೆಮ್ಮದಿ ಮತ್ತು ಹೃದಯದ ಸುರಕ್ಷತೆಯ ಕೇಂದ್ರ. ${name}ರವರ ಚಂದ್ರ ಮತ್ತು ೪ನೇ ಭಾವದ ಮೇಲೆ ಬೆಳದಿಂಗಳ ಕಿರಣಗಳು ಬೀಳುತ್ತಿವೆ.`,
        mr: `चौथे स्थान म्हणजे 'सुख स्थान' — ही केवळ चार भिंतींची वास्तू नसून आईची माया, मनाची शांती व भावनिक आधाराचे केंद्र आहे. ${name} यांच्या कुंडलीतील चंद्र आणि चतुर्थ भाव येथे उलगडत आहेत.`,
        hi: `चौथा भाव केवल ईंट-पत्थर का मकान नहीं, बल्कि माता की ममता, हृदय की शांति और मानसिक सुरक्षा का पवित्र केंद्र है। ${name} के चतुर्थ भाव और चन्द्रमा पर आज विशेष चंद्र-ज्योत्सना चमक रही है।`,
        te: `నాలుగో స్థానం 'మాతృ-సుఖ స్థానం' — ఇది కేవలం ఇల్లు మాత్రమే కాదు, అమ్మ ప్రేమ, మనశ్శాంతి మరియు కుటుంబ భద్రతకు కేంద్రం. ${name} జాతకంలోని చంద్ర బలం ఇక్కడ ఆవిష్కృతమవుతోంది.`,
        ta: `நான்காம் வீடு 'மாத்ரு-சுக ஸ்தானம்' — இது வெறும் கட்டிடம் மட்டுமல்ல, தாயின் அன்பு, மன நிம்மதி மற்றும் பாதுகாப்பின் ஊற்று. ${name} ஜாதகத்தின் சந்திர ஒளி இங்கே பிரகாசிக்கிறது.`,
        ml: `നാലാം ഭാവം 'മാതൃ-സുഖസ്ഥാനം' ആണ് — അത് വെറും വീടല്ല, അമ്മയുടെ സ്നേഹത്തിന്റെയും മനഃസമാധാനത്തിന്റെയും കേന്ദ്രമാണ്. ${name}-ന്റെ ചന്ദ്രബലം ഇവിടെ തെളിയുന്നു.`,
        en: `The 4th House is Sukha Sthana — not merely walls of brick, but your Mother's nurture, emotional security, and the quiet harbor inside your chest. Soft moonlight settles across this chapter.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ನನ್ನ ತಾಯಿಯವರ ಪ್ರೀತಿ-ಆರೋಗ್ಯ, ಮನೆಯಲ್ಲಿ ನನಗೆ ಸಿಗುವ ಮನಃಶಾಂತಿ ಮತ್ತು ನನ್ನ ಭಾವನಾತ್ಮಕ ಸ್ವಭಾವದ ಬಗ್ಗೆ ೪ನೇ ಮನೆ ಹಾಗೂ ಚಂದ್ರ ಏನು ಸೂಚಿಸುತ್ತಾರೆ?`,
        mr: `पंडितजी, माझी आई, तिचे आरोग्य, घरगुती वातावरणातील शांती आणि माझ्या मनःस्थितीबद्दल माझा चंद्र व चौथे स्थान काय सांगतात?`,
        hi: `पंडितजी, मेरी माताजी का स्नेह व स्वास्थ्य, घर के माहौल की शांति तथा मेरे मन की संवेदनशीलता के बारे में चतुर्थ भाव और चन्द्रमा क्या बताते हैं?`,
        te: `పండిట్ గారూ, నా అమ్మగారి ఆరోగ్యం, ఇంట్లో నాకు లభించే ప్రశాంతత మరియు నా మానసిక బలం గురించి 4వ స్థానం, చంద్రుడు ఏమి చెబుతున్నారు?`,
        ta: `குருவே, என் தாயின் நலம், குடும்பச் சூழலின் நிம்மதி மற்றும் என் மன அமைதி பற்றி 4-ம் இடமும் சந்திரனும் என்ன சொல்கின்றன?`,
        ml: `ഗുരുവേ, എന്റെ അമ്മയുടെ ആരോഗ്യം, വീട്ടിലെ സമാധാനം, എന്റെ മാനസികാവസ്ഥ എന്നിവയെക്കുറിച്ച് നാലാം ഭാവവും ചന്ദ്രനും എന്താണ് പറയുന്നത്?`,
        en: `Pandit, what do my Moon and 4th House tell me about my mother's care and wellbeing, the warmth of my home atmosphere, and how I safeguard my own emotional peace?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಮನೆ-ಶಾಂತಿ ಕ್ಷೇತ್ರ ${h4.rashiName} (ನಾಯಕ ${h4.lordName} ${n(h4.lordHouse)}ರಲ್ಲಿ); ಚಂದ್ರ ${n(moonPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${m25Core.pakshaName}) ಇದ್ದು ೪೦ರಲ್ಲಿ ${savHome4} ಶಾಂತಿ ಬಲ ಹೊಂದಿದೆ.`,
        mr: `गृह स्थान ${h4.rashiName} (स्वामी ${h4.lordName} ${n(h4.lordHouse)} व्या भावात); चंद्र ${n(moonPl.house)} व्या भावात असून ४० पैकी ${savHome4} घर-सौख्य बळ आहे.`,
        hi: `गृह क्षेत्र ${h4.rashiName} (स्वामी ${h4.lordName} ${n(h4.lordHouse)}वें भाव में); चन्द्र ${n(moonPl.house)}वें भाव में तथा घर-शांति का बल ४० में से ${savHome4} है।`,
        te: `గృహ స్థానం ${h4.rashiName} (అధిపతి ${h4.lordName} ${n(h4.lordHouse)}లో); చంద్రుడు ${n(moonPl.house)}వ స్థానంలో ఉంటూ 40లో ${savHome4} శాంతి బలాన్ని ఇస్తున్నాడు.`,
        ta: `இல்லப் பகுதி ${h4.rashiName} (அதிபதி ${h4.lordName} ${n(h4.lordHouse)}-ல்); சந்திரன் ${n(moonPl.house)}-ம் வீட்டில் நின்று 40-ல் ${savHome4} இல்ல அமைதி பலம் தருகிறது.`,
        ml: `ഗൃഹഭാവം ${h4.rashiName} (അധിപൻ ${h4.lordName} ${n(h4.lordHouse)}-ൽ); ചന്ദ്രൻ ${n(moonPl.house)}-ാം ഭാവത്തിൽ നിന്ന് 40-ൽ ${savHome4} സമാധാന ബലം നൽകുന്നു.`,
        en: `Your Home & Nurture zone sits in ${h4.rashiName}, guided by ${h4.lordName}, with Moon (${m25Core.pakshaName}) shining cleanly and a Home Harmony score of ${savHome4} out of ${n(40)}.`,
      }, lang),
      panditParagraph1: pick7({
        kn: `${name}, ನಿಮ್ಮ ೪ನೇ ಮನೆಯ ಅಧಿಪತಿ ${h4.lordName} ${n(h4.lordHouse)}ನೇ ಭಾವದಲ್ಲಿ (${h4.lordRashi}) ನೆಲೆಸಿದ್ದು, ಸುಖಸ್ಥಾನದ ಬಲ ೪೦ರಲ್ಲಿ ${savHome4} ಇರುವುದು ನಿಮ್ಮ ತಾಯಿಯವರ ಪ್ರಾರ್ಥನೆ ಮತ್ತು ಹೃದಯದ ಮಮತೆಯೇ ನಿಮ್ಮ ಜೀವನದ ಅದೃಶ್ಯ ರಕ್ಷಾ ಕವಚ ಎಂದು ತೋರಿಸುತ್ತದೆ. ನಿಮ್ಮ ತಾಯಿಯವರು ಕುಟುಂಬದ ಒಗ್ಗಟ್ಟಿಗಾಗಿ ಅನೇಕ ಸಣ್ಣ-ಪುಟ್ಟ ತ್ಯಾಗಗಳನ್ನು ಮಾಡಿದ್ದಾರೆ. ಚಂದ್ರ ${n(moonPl.house)}ನೇ ಮನೆಯಲ್ಲಿರುವುದರಿಂದ ನೀವು ತಾಯಿಯ ಭಾವನೆಗಳನ್ನು ಬೇಗ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತೀರಿ — ಮನಸ್ಸು ಅಶಾಂತವಾದಾಗಲೆಲ್ಲಾ ತಾಯಿಯೊಂದಿಗಿನ ಒಂದೆರಡು ಪ್ರೀತಿಯ ಮಾತುಗಳು ಅಥವಾ ಮನೆಯ ಪೂಜಾ ದೀಪ ನಿಮಗೆ ತಕ್ಷಣ ಸಮಾಧಾನ ತರುತ್ತವೆ.`,
        mr: `${name}, तुमच्या चतुर्थ भावाचे स्वामी ${h4.lordName} ${n(h4.lordHouse)} व्या भावात (${h4.lordRashi}) असून सुखस्थानाचे ४० पैकी ${savHome4} गुण स्पष्ट सांगतात की आईची प्रार्थना व तिचे निःस्वार्थ प्रेम हीच तुमची सर्वात मोठी ढाल आहे. कुटुंब एकसंध ठेवण्यासाठी तुमच्या आईने नेहमीच कळत-नकळत खूप मोठा त्याग केला आहे. चंद्र ${n(moonPl.house)} व्या भावात असल्याने तुम्हाला घरातल्या भावना लगेच जाणवतात; तणाव आल्यास आईशी प्रेमाने संवाद साधणे तुमच्या मनाला त्वरित स्थैर्य देते.`,
        hi: `${name}, आपके चतुर्थ भाव के स्वामी ${h4.lordName} का ${n(h4.lordHouse)}वें भाव (${h4.lordRashi}) में स्थित होना और घर-सुख में ४० में से ${savHome4} अंक यह सिद्ध करते हैं कि माताजी का आशीर्वाद और प्रार्थनाएँ आपका सबसे बड़ा अदृश्य रक्षा-कवच हैं। परिवार की मर्यादा और स्नेह संजोने में उन्होंने सदैव समर्पण किया है। चन्द्रमा के ${n(moonPl.house)}वें भाव में होने से आप घर की भावनाओं से गहराई से जुड़े रहते हैं — मन व्याकुल होने पर माँ का सानिध्य तुरंत शांति देता है।`,
        te: `${name}, మీ 4వ స్థానాధిపతి ${h4.lordName} ${n(h4.lordHouse)}వ ఇంట్లో (${h4.lordRashi}) ఉండటం మరియు 40లో ${savHome4} గృహ బలం ఉండటం వల్ల మీ అమ్మగారి ప్రేమ, ఆమె చేసే ప్రార్థనలే మీకు అదృశ్య రక్షణ కవచమని తెలుస్తోంది. కుటుంబాన్ని నిలబెట్టడంలో ఆమె సహనం, త్యాగం ఎనలేనివి. చంద్రుడు ${n(moonPl.house)}వ ఇంట్లో ఉండటం వలన మనస్సు కలత చెందిన ప్రతిసారీ అమ్మతో మాట్లాడటం మీకు వెంటనే బలాన్ని ఇస్తుంది.`,
        ta: `${name}, உங்கள் 4-ம் இடத்து அதிபதி ${h4.lordName} ${n(h4.lordHouse)}-ம் வீட்டில் (${h4.lordRashi}) இருப்பதும் 40-ல் ${savHome4} பலம் பெற்றிருப்பதும் உங்கள் தாயாரின் அன்பும் பிரார்த்தனையுமே உங்கள் வாழ்க்கையின் கவசம் என்பதைக் காட்டுகிறது. குடும்ப ஒற்றுமைக்காக அவர் அமைதியாக பல தியாகங்களைச் செய்திருக்கிறார். மன அழுத்தம் ஏற்படும் போதெல்லாம் தாயாரோடு பேசுவது உங்களுக்கு உடனடி நிம்மதியைத் தரும்.`,
        ml: `${name}, നിങ്ങളുടെ നാലാം ഭാവാധിപൻ ${h4.lordName} ${n(h4.lordHouse)}-ാം ഭാവത്തിലും (${h4.lordRashi}) സുഖസ്ഥാനത്ത് 40-ൽ ${savHome4} ബലവും ഉള്ളതിനാൽ അമ്മയുടെ പ്രാർത്ഥനയും വാത്സല്യവുമാണ് നിങ്ങളുടെ അദൃശ്യ കവചം. കുടുംബത്തെ ചേർത്തുപിടിക്കാൻ അമ്മ പല ത്യാഗങ്ങളും സഹിച്ചിട്ടുണ്ട്. മനസ്സ് അസ്വസ്ഥമാകുമ്പോൾ അമ്മയോടുള്ള സ്നേഹസംഭാഷണം ഉടൻ സമാധാനം നൽകും.`,
        en: `${name}, the planet governing your Home & Mother area (${h4.lordName}, anchored in Area ${n(h4.lordHouse)} / ${h4.lordRashi}) together with a ${savHome4}/40 Home Harmony score shows that your mother's prayers and quiet care act as a silent guardian shield around your life. She has buffered many family storms quietly. With your Moon reflecting deep sensitivity, even ten calm minutes with her or peaceful mornings at home recharge your spirit faster than anything else.`,
      }, lang),
      narratorExampleLead: pick7({
        kn: `ಮನಸ್ಸು ಮತ್ತು ತಾಯಿಯ ಮಮತೆಯ ಪಾತ್ರವನ್ನು ಪಂಡಿತರು ಸಮುದ್ರ ಮತ್ತು ಬಂದರಿನ ಉದಾಹರಣೆಯಿಂದ ವಿವರಿಸುತ್ತಾರೆ.`,
        mr: `मनाच्या शांतीचे महत्त्व पंडित सुरक्षित बंदराच्या उदाहरणावरून समजावून सांगतात.`,
        hi: `मानसिक शांति और घर की भूमिका को पंडितजी शांत बंदरगाह के उदाहरण से दर्शाते हैं।`,
        te: `మనశ్శాంతి మరియు అమ్మ ఆదరణ విలువను పండితులు ఓడరేవు ఉదాహరణతో వివరిస్తున్నారు.`,
        ta: `மன அமைதி மற்றும் தாயின் அரவணைப்பை பண்டிதர் பாதுகாப்பான துறைமுக உதாரணத்தால் விளக்குகிறார்.`,
        ml: `മനഃശാന്തിയുടെയും വീടിന്റെയും പ്രാധാന്യം പണ്ഡിറ്റ് ഒരു തുറമുഖത്തിന്റെ ഉദാഹരണത്തിലൂടെ വിവരിക്കുന്നു.`,
        en: `Pandit illustrates emotional restoration through the everyday example of a ship returning to calm harbor.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ಆಳ ಸಮುದ್ರದಲ್ಲಿ ಎಷ್ಟೇ ದೊಡ್ಡ ಹಡಗು ಪ್ರಯಾಣ ಮಾಡಿದರೂ ಸಂಜೆ ಶಾಂತ ಬಂದರಿಗೆ ಬಂದು ನಿಂತಾಗ ಮಾತ್ರ ಅದಕ್ಕೆ ಮರುಶಕ್ತಿ ಸಿಗುತ್ತದೆ. ಅಂತೆಯೇ ನೀವು ಕೆಲಸ ಅಥವಾ ವಿದ್ಯಾಭ್ಯಾಸದಲ್ಲಿ ಎಷ್ಟೇ ಒತ್ತಡ ಎದುರಿಸಿದರೂ ಮನೆಯಲ್ಲಿ ತಾಯಿಯ ಆಶೀರ್ವಾದ, ತಂಪಾದ ಆಹಾರ ಹಾಗೂ ಪ್ರೀತಿಯ ಸಂಭಾಷಣೆ ನಿಮಗೆ ಮರುಶಕ್ತಿ ತುಂಬುತ್ತದೆ. ಪ್ರತಿ ಸೋಮವಾರ ತಾಯಿಯವರ ಆರೋಗ್ಯ ಮತ್ತು ಮನಸ್ಸಿಗೆ ಸಂತೋಷವಾಗುವ ಸಣ್ಣ ಕಾಳಜಿ ವಹಿಸುವುದು ನಿಮ್ಮ ಚಂದ್ರ ಬಲವನ್ನು ಅತ್ಯುನ್ನತ ಮಟ್ಟದಲ್ಲಿರಿಸುತ್ತದೆ.`,
        mr: `एक उदाहरण पहा: खोल समुद्रात लाटांशी झुंजणारे मोठे जहाज जेव्हा शांत बंदरात विसावते, तेव्हाच त्याची पुढच्या प्रवासाची ताकद वाढते. तसेच तुमच्या दैनंदिन धावपळीत कितीही ताण आला तरी घरातील आईचे स्नेहपूर्ण बोल आणि प्रेमळ जेवण तुमचा सर्व थकवा दूर करते. दर सोमवारी आईच्या तब्येतीची आणि आनंदाची आवर्जून चौकशी केल्याने तुमचे चंद्रबल व मनःशांती उत्तम राहते.`,
        hi: `एक सुंदर उदाहरण देखें: गहरे समुद्र में बड़े से बड़ा जहाज भी जब शांत बंदरगाह पर लौटकर लंगर डालता है, तभी उसे नई यात्रा की ऊर्जा मिलती है। वैसे ही बाहर की दुनिया के सारे दबाव के बाद, माँ का स्नेहभरा स्पर्श, उनकी सेहत की देखभाल और घर का सरल वातावरण आपके मन की सारी थकान हर लेता है। हर सोमवार माँ का आशीर्वाद लेना आपके चतुर्थ भाव को हमेशा बलवान रखेगा।`,
        te: `ఒక ఉదాహరణ చూడండి: నడిసముద్రంలో అలలతో పోరాడే పెద్ద ఓడ కూడా ప్రశాంతమైన రేవుకు చేరినప్పుడే మళ్ళీ ప్రయాణానికి సిద్ధమవుతుంది. అలాగే బయటి ప్రపంచంలో ఎంత ఒత్తిడి ఉన్నా, ఇంటికి వచ్చి అమ్మ ప్రేమతో మాట్లాడటం, ఆమె ఆరోగ్యాన్ని పట్టించుకోవడం మీకు మళ్ళీ ఉత్సాహాన్ని ఇస్తుంది. ప్రతి సోమవారం అమ్మ ఆశీస్సులతో రోజును ప్రారంభించడం చంద్ర బలాన్ని పెంచుతుంది.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: நடுக்கடலில் அலைகளோடு மோதும் கப்பல் கூட அமைதியான துறைமுகத்திற்குத் திரும்பிய பிறகே அடுத்த பயணத்திற்குப் புத்துணர்ச்சி பெறுகிறது. அதுபோல வெளியில் எத்தனை அழுத்தம் இருந்தாலும், தாயின் அன்பும் இல்லத்தின் அமைதியுமே உங்கள் மனச் சோர்வை நீக்கும் அருமருந்து. திங்கட்கிழமை தோறும் தாயாரின் நலத்தில் அக்கறை காட்டுவது சந்திர பலத்தை உயர்த்தும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: നടുക്കടലിൽ തിരമാലകളോട് പോരാടുന്ന കപ്പലിനും ശാന്തമായ തുറമുഖത്തെത്തുമ്പോഴാണ് പുതുശക്തി ലഭിക്കുന്നത്. അതുപോലെ പുറംലോകത്തെ തിരക്കുകൾക്കു ശേഷം വീട്ടിലെത്തുമ്പോൾ അമ്മയുടെ സ്നേഹവാക്കുകളും കരുതലും നിങ്ങൾക്ക് പുതുജീവൻ നൽകും. തിങ്കളാഴ്ചകളിൽ അമ്മയുടെ ആരോഗ്യത്തിനും സന്തോഷത്തിനും സമയം നൽകുന്നത് ചന്ദ്രബലം കൂട്ടും.`,
        en: `Imagine a cargo ship crossing open ocean: no vessel stays at sea forever — it refuels only when moored inside a calm harbor. No matter how demanding school, career, or responsibilities get, tending to your mother's comfort, listening calmly to her stories, and protecting a peaceful corner at home every Monday recharges your Moon like sunlight on clear water.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಮನೆಯ ಪ್ರಶಾಂತತೆ ಮತ್ತು ತಾಯಿಯ ಮೌಲ್ಯ ${name}ರವರ ಮನದಲ್ಲಿ ಆಳವಾಗಿ ನೆಲೆಯೂರಿತು.`,
        mr: `घरची शांती व आईची किंमत ${name} यांच्या मनात पक्की रुजली.`,
        hi: `माँ के स्नेह और घर की शांत ऊर्जा का महत्त्व ${name} ने गहराई से समझा।`,
        te: `అమ్మ ప్రేమ మరియు ఇంటి వాతావరణం విలువను ${name} గాఢంగా గుర్తించారు.`,
        ta: `தாயின் அன்பும் இல்ல அமைதியின் மதிப்பும் ${name} மனதில் ஆழமாகப் பதிந்தன.`,
        ml: `അമ്മയുടെ സ്നേഹത്തിന്റെയും വീട്ടിലെ ശാന്തിയുടെയും വില ${name} ആഴത്തിൽ അറിഞ്ഞു.`,
        en: `${name} honors the quiet sanctuary of home and maternal grace.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಹೌದು ಗುರುಗಳೇ, ಹೊರಗಿನ ಒತ್ತಡ ಎಷ್ಟೇ ಇದ್ದರೂ ತಾಯಿಯ ಮಾತುಗಳು ಮನಸ್ಸಿಗೆ ತಂಪು ನೀಡುತ್ತವೆ. ಇನ್ನು ಮುಂದೆ ನನ್ನ ವಿದ್ಯೆ, ಬುದ್ಧಿ ಮತ್ತು ಕಲಿಕೆಯ ದಾರಿಯನ್ನು ತೋರಿಸಿ.`,
        mr: `खरेच गुरुजी, आईशी बोलल्यावर मनाचे सारे ओझे हलके होते. आता माझ्या शिक्षण, बुद्धी आणि करिअरच्या वाटचालीबद्दल सांगा.`,
        hi: `सही कहा पंडितजी, माँ के पास बैठकर सारी थकान मिट जाती है। अब कृपया मेरी विद्या, बुद्धि और सीखने की क्षमता का अध्याय दिखाइए।`,
        te: `అవును గురువుగారూ, అమ్మతో మాట్లాడితే మనసు తేలికపడుతుంది. ఇప్పుడు నా విద్య, బుద్ధి బలం గురించి చెప్పండి.`,
        ta: `உண்மைதான் குருவே, தாயின் வார்த்தைகள் எப்போதும் மனதை ஆற்றுகின்றன. அடுத்து என் கல்வி மற்றும் அறிவு வளர்ச்சியைப் பற்றிக் கூறுங்கள்.`,
        ml: `ശരിയാണ് ഗുരുവേ, അമ്മയുടെ സാമീപ്യം മനസ്സിന് വലിയ ആശ്വാസമാണ്. ഇനി എന്റെ വിദ്യാഭ്യാസത്തെയും ബുദ്ധിശക്തിയെയും കുറിച്ച് പറഞ്ഞുതരൂ.`,
        en: `So true — Mom's calm warmth really is my harbor. Now let us turn to my Education, Intelligence, and how my mind absorbs mastery!`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಮಾತೃ ಆಶೀರ್ವಾದ ನಿಮ್ಮ ಹೃದಯದಲ್ಲಿ ಶಾಂತಿ ತರಲಿ — ಈಗ ಬುಧ-ಗುರು ಅನುಗ್ರಹದ ವಿದ್ಯಾಭ್ಯಾಸ ಮತ್ತು ಬುದ್ಧಿವಂತಿಕೆಯ ಪುಟ ತೆರೆಯೋಣ.`,
        mr: `मातृकृपा सदैव पाठीशी असू द्या — आता विद्या, बुद्धी व ज्ञानग्रहणाचा ५ वा अध्याय पाहूया.`,
        hi: `मातृ-कृपा आपका मन सदा शांत रखे — आइए अब विद्या, बुद्धि और गुरु-बुध की शक्ति देखें।`,
        te: `అమ్మ దీవెనలు మీ మనస్సును ప్రశాంతంగా ఉంచాలి — ఇప్పుడు విద్య మరియు జ్ఞానం గురించి తెలుసుకుందాం.`,
        ta: `தாயின் ஆசி எப்போதும் துணை நிற்கட்டும் — இப்போது கல்வி மற்றும் அறிவுத்திறன் குறித்துப் பார்ப்போம்.`,
        ml: `മാതൃഅനുഗ്രഹം നിങ്ങളുടെ മനസ്സിനെ കാക്കട്ടെ — ഇനി വിദ്യാഭ്യാസത്തിന്റെയും ബുദ്ധിശക്തിയുടെയും അധ്യായത്തിലേക്ക്.`,
        en: `May maternal grace guard your heart — next we unlock the twin pillars of Vidya & Buddhi in Chapter 5.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 5 — EDUCATION, MEMORY & HIGHER WISDOM (BUDHA & GURU)
    // =========================================================================
    {
      chapterNumber: 5,
      domainTag: pick7({ kn: "ವಿದ್ಯಾಭ್ಯಾಸ & ಬುದ್ಧಿ ಶಕ್ತಿ", mr: "शिक्षण व बुद्धिमत्ता", hi: "विद्या, शिक्षा व बुद्धि", te: "విద్య & బుద్ధి బలం", ta: "கல்வி & அறிவாற்றல்", ml: "വിദ്യാഭ്യാസവും ബുദ്ധിശക്തിയും", en: "Education & Buddhi" }, lang),
      title: pick7({
        kn: `೫. ವಿದ್ಯಾ-ಬುದ್ಧಿ ವಿಕಾಸ — ಬುಧ, ಗುರು ಹಾಗೂ ೪-೫ನೇ ಭಾವಗಳ ಜ್ಞಾನ ಶಕ್ತಿ`,
        mr: `५. शिक्षण व स्मरणशक्ती — बुध, गुरू आणि ४-५ व्या भावांचे ज्ञानबल`,
        hi: `५. शिक्षा, एकाग्रता व उच्च ज्ञान — बुध, गुरु और ४-५वें भाव का प्रकाश`,
        te: `5. విద్యా వికాసం & జ్ఞానం — బుధ, గురు మరియు 4-5 స్థానాల శక్తి`,
        ta: `5. கல்வி, நினைவாற்றல் & ஞானம் — புதன், குரு அருள்`,
        ml: `5. വിദ്യാഭ്യാസവും ജ്ഞാനവികാസവും — ബുധനും വ്യാഴവും`,
        en: `5. Education, Sharp Intellect & Learning Style — Mercury, Jupiter & 5th House`,
      }, lang),
      actBadge: actLabel(5),
      scene: "golden-gurukula",
      sfxBadgeSpreadA: pick7({ kn: "📚 ವಿದ್ಯಾ ಲಾಭ", mr: "📚 विद्या योग", hi: "📚 विद्या योग", te: "📚 విద్యా యోగం", ta: "📚 கல்வி யோகம்", ml: "📚 വിദ്യായോഗം", en: "📚 Wisdom Spark" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "💡 ತೀಕ್ಷ್ಣ ಬುದ್ಧಿ", mr: "💡 कुशाग्र बुद्धी", hi: "💡 कुशाग्र बुद्धि", te: "💡 కుశాగ్ర బుద్ధి", ta: "💡 கூர்மை மதி", ml: "💡 ബുദ്ധിവികാസം", en: "💡 Sharp Focus" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಬುಧ (ಬುದ್ಧಿ)", mr: "बुध (बुद्धी)", hi: "बुध (बुद्धि)", te: "బుధుడు", ta: "புதன் (அறிவு)", ml: "ബുധൻ", en: "Mercury" }, lang), value: `${n(mercPl.house)} • ${mercPl.rashi}` },
        { label: pick7({ kn: "ಗುರು (ಜ್ಞಾನ)", mr: "गुरू (ज्ञान)", hi: "गुरु (ज्ञान)", te: "గురుడు", ta: "குரு (ஞானம்)", ml: "വ്യാഴം", en: "Jupiter" }, lang), value: `${n(jupPl.house)} • ${jupPl.rashi}` },
        { label: pick7({ kn: "೫ನೇ ಅಧಿಪತಿ", mr: "५ वे स्थान", hi: "५वाँ भाव", te: "5వ స్థానం", ta: "5-ம் இடம்", ml: "5-ാം ഭാവം", en: "5th Intelligence" }, lang), value: `${h5.lordName} → ${n(h5.lordHouse)}` },
      ],
      narratorIntro: pick7({
        kn: `ಕಲಿಕೆ ಕೇವಲ ಶಾಲೆ-ಕಾಲೇಜಿನ ಅಂಕಗಳಿಗೆ ಸೀಮಿತವಲ್ಲ; ಅದು ಜೀವನಪರ್ಯಂತ ಹೊಸ ಕೌಶಲ್ಯ ಗ್ರಹಿಸುವ ದೀಪ. ${name}ರವರ ಕುಂಡಲಿಯಲ್ಲಿ ಜ್ಞಾನಕಾರಕ ಗುರು ಮತ್ತು ಬುದ್ಧಿಕಾರಕ ಬುಧ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತಿವೆ ನೋಡೋಣ.`,
        mr: `शिक्षण हे केवळ परीक्षेपुरते नसून आयुष्यभर नवे कौशल्य आत्मसात करण्याची कला आहे. ${name} यांच्या कुंडलीत बुध व गुरू कसे कार्य करतात ते पाहूया.`,
        hi: `विद्या केवल डिग्रियों तक सीमित नहीं, बल्कि जीवन भर नए कौशल सीखने और सही निर्णय लेने की शक्ति है। आइए देखें ${name} की कुंडली में बुध और गुरु ज्ञान का दीप कैसे जलाते हैं।`,
        te: `విద్య అంటే కేవలం మార్కులు కాదు, జీవితాంతం కొత్త నైపుణ్యాలను నేర్చుకునే శక్తి. ${name} జాతకంలో బుధ, గురు గ్రహాలు జ్ఞానాన్ని ఎలా అందిస్తున్నాయో చూద్దాం.`,
        ta: `கல்வி என்பது மதிப்பெண்களோடு முடிவதில்லை; வாழ்நாள் முழுவதும் கற்கும் திறனே உண்மை அறிவு. ${name} ஜாதகத்தில் புதனும் குருவும் எப்படி இயங்குகிறார்கள் என்று பார்ப்போம்.`,
        ml: `വിദ്യാഭ്യാസം പരീക്ഷകളിൽ ഒതുങ്ങുന്നതല്ല; ജീവിതകാലം മുഴുവൻ പുതിയ കാര്യങ്ങൾ പഠിക്കാനുള്ള കഴിവാണത്. ബുധനും വ്യാഴവും എങ്ങനെ പ്രവർത്തിക്കുന്നുവെന്ന് നോക്കാം.`,
        en: `True Vidya is far larger than exam grades: it is how quickly you grasp new skills, spot patterns, and translate knowledge into lifelong wisdom through Mercury (Budha) and Jupiter (Guru).`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಪಂಡಿತರೇ, ನನ್ನ ಓದು, ಹೊಸ ವಿಷಯಗಳನ್ನು ಕಲಿಯುವ ವೇಗ, ಸ್ಮರಣಶಕ್ತಿ ಮತ್ತು ಯಾವ ಕ್ಷೇತ್ರದ ಕಲಿಕೆ ಅಥವಾ ತರಬೇತಿ ನನಗೆ ಬೇಗ ಒಲಿಯುತ್ತದೆ ಎಂಬುದನ್ನು ತಿಳಿಸಿ.`,
        mr: `पंडितजी, माझे शिक्षण, नवीन विषय समजून घेण्याचा वेग, एकाग्रता आणि कोणत्या विषयांमध्ये किंवा कौशल्यांमध्ये माझी प्रगती झपाट्याने होऊ शकते?`,
        hi: `पंडितजी, मेरी शिक्षा, एकाग्रता, याददाश्त और किन विषयों या व्यावहारिक कौशलों में मुझे स्वाभाविक रूप से तेज सफलता मिल सकती है?`,
        te: `గురువుగారూ, నా చదువు, జ్ఞాపకశక్తి, ఏకాగ్రత మరియు ఏ రంగంలోని విద్య లేదా నైపుణ్యం నాకు త్వరగా పట్టుబడుతుందో తెలియజేయండి.`,
        ta: `பண்டிதரே, எனது கல்வி, நினைவாற்றல், கற்கும் வேகம் மற்றும் எந்தத் துறைப் பயிற்சி எனக்கு எளிதில் கைகூடும் என்பதை விளக்குங்கள்.`,
        ml: `പണ്ഡിറ്റ്, എന്റെ പഠനരീതി, ഓർമ്മശക്തി, ഏത് വിഷയങ്ങളിലും കഴിവുകളിലുമാണ് എനിക്ക് വേഗത്തിൽ മികവ് തെളിയിക്കാൻ കഴിയുകയെന്ന് പറയാമോ?`,
        en: `Pandit, what does my chart reveal about my memory, concentration style, higher learning path, and which subjects or practical crafts come most naturally to me?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಬುದ್ಧಿ ಗ್ರಹ ಬುಧ ${n(mercPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${mercPl.rashi}), ಗುರು ${n(jupPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${jupPl.rashi}), ಮತ್ತು ೫ನೇ ಅಧಿಪತಿ ${h5.lordName} ${n(h5.lordHouse)}ರಲ್ಲಿ ನೆಲೆಸಿವೆ.`,
        mr: `बुध ग्रह ${n(mercPl.house)} व्या भावात (${mercPl.rashi}), गुरू ${n(jupPl.house)} व्या भावात (${jupPl.rashi}) व पंचमेश ${h5.lordName} ${n(h5.lordHouse)} व्या भावात आहेत.`,
        hi: `बुध ग्रह ${n(mercPl.house)}वें भाव (${mercPl.rashi}), गुरु ${n(jupPl.house)}वें भाव (${jupPl.rashi}) तथा पंचमेश ${h5.lordName} ${n(h5.lordHouse)}वें भाव में स्थित हैं।`,
        te: `బుధుడు ${n(mercPl.house)}వ స్థానంలో (${mercPl.rashi}), గురుడు ${n(jupPl.house)}వ ఇంట్లో (${jupPl.rashi}), మరియు పంచమాధిపతి ${h5.lordName} ${n(h5.lordHouse)}లో ఉన్నారు.`,
        ta: `புதன் ${n(mercPl.house)}-ம் வீட்டிலும் (${mercPl.rashi}), குரு ${n(jupPl.house)}-ம் வீட்டிலும் (${jupPl.rashi}), 5-ம் அதிபதி ${h5.lordName} ${n(h5.lordHouse)}-ம் இடத்திலும் உள்ளன.`,
        ml: `ബുധൻ ${n(mercPl.house)}-ാം ഭാവത്തിലും (${mercPl.rashi}), വ്യാഴം ${n(jupPl.house)}-ാം ഭാവത്തിലും (${jupPl.rashi}), അഞ്ചാം അധിപൻ ${h5.lordName} ${n(h5.lordHouse)}-ാം ഭാവത്തിലുമാണ്.`,
        en: `Mercury occupies House ${n(mercPl.house)} (${mercPl.rashi}), Jupiter guides House ${n(jupPl.house)} (${jupPl.rashi}), and 5th lord ${h5.lordName} anchors House ${n(h5.lordHouse)}.`,
      }, lang),
      panditParagraph1: pick7({
        kn: `${name}, ನಿಮ್ಮ ಬುಧನು ${n(mercPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${mercPl.rashi}) ಮತ್ತು ಗುರುವು ${n(jupPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${jupPl.rashi}) ಕುಳಿತಿರುವುದರಿಂದ ನಿಮ್ಮಲ್ಲಿ ಕಂಠಪಾಠಕ್ಕಿಂತ 'ಏಕೆ ಮತ್ತು ಹೇಗೆ' ಎಂಬುದನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ಕಲಿಯುವ ವೈಜ್ಞಾನಿಕ ಬುದ್ಧಿ ಇದೆ. ೪ನೇ ಮನೆ ಮೂಲ ಶಿಕ್ಷಣವನ್ನೂ, ೫ನೇ ಅಧಿಪತಿ ${h5.lordName} ವಿಶ್ಲೇಷಣಾ ಶಕ್ತಿಯನ್ನೂ ಸೂಚಿಸುತ್ತದೆ — ನಿಮಗೆ ಸ್ಪಷ್ಟ ಉದಾಹರಣೆ ಸಿಕ್ಕರೆ ಜಟಿಲ ವಿಷಯಗಳೂ ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ಮನಸ್ಸಿನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ${m25Core.dominantElement} ತತ್ವದ ಜೊತೆಗೆ ಬುಧ-ಗುರು ಸಂಯೋಜನೆ ಸಂವಹನ, ಲೆಕ್ಕಾಚಾರ, ತಂತ್ರಜ್ಞಾನ ಅಥವಾ ಮಾರ್ಗದರ್ಶನ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ಉತ್ತಮ ಪಾಂಡಿತ್ಯ ನೀಡುತ್ತದೆ.`,
        mr: `${name}, बुध ${n(mercPl.house)} व्या भावात (${mercPl.rashi}) व गुरू ${n(jupPl.house)} व्या भावात (${jupPl.rashi}) असल्यामुळे तुमची बुद्धी केवळ घोकंपट्टी करणारी नसून विषयाच्या मुळापर्यंत जाणारी आहे. चतुर्थ व पंचमेश ${h5.lordName} तुमच्यामध्ये तर्कशक्ती, संवादकौशल्य आणि सृजनशील विचार निर्माण करतात. एकदा संकल्पना स्पष्ट झाली की कठीण विषयही तुम्ही अत्यंत सहजपणे इतरांना समजावून सांगू शकता — शिक्षण, व्यवस्थापन किंवा तांत्रिक कौशल्यांत तुमची पकड उत्तम राहील.`,
        hi: `${name}, बुध के ${n(mercPl.house)}वें भाव (${mercPl.rashi}) और गुरु के ${n(jupPl.house)}वें भाव (${jupPl.rashi}) में होने से आपकी बुद्धि रटने वाली नहीं, बल्कि 'क्यों और कैसे' की गहराई समझने वाली है। चतुर्थ और पंचमेश ${h5.lordName} आपको तर्कशक्ति, अच्छी स्मरणशक्ति और व्यावहारिक सूझ देते हैं। यदि विषय को जीवन से जोड़कर समझें तो कठिन से कठिन ज्ञान भी आपको शीघ्र सिद्ध हो जाता है और आप दूसरों का मार्गदर्शन भी कर सकते हैं।`,
        te: `${name}, బుధుడు ${n(mercPl.house)}వ స్థానంలో (${mercPl.rashi}) మరియు గురుడు ${n(jupPl.house)}వ ఇంట్లో (${jupPl.rashi}) ఉండటం వలన మీది బట్టీ పట్టే తత్వం కాదు — ప్రతి విషయాన్ని లోతుగా అర్థం చేసుకుని నేర్చుకునే మేధస్సు. 4వ, 5వ స్థానాల బలం వల్ల మీకు తర్కం, కమ్యూనికేషన్, సాంకేతిక లేదా బోధనా రంగాల్లో సహజమైన ప్రతిభ ఉంటుంది. ఒక్కసారి మూల సూత్రం అర్థమైతే ఎంత కష్టమైన విషయాన్నైనా సులభంగా సాధిస్తారు.`,
        ta: `${name}, புதன் ${n(mercPl.house)}-ம் வீட்டிலும் (${mercPl.rashi}), குரு ${n(jupPl.house)}-ம் வீட்டிலும் (${jupPl.rashi}) இருப்பதால் நீங்கள் மனப்பாடம் செய்வதை விடக் காரணத்தை ஆராய்ந்து கற்கும் நுண்ணறிவு கொண்டவர். 4 மற்றும் 5-ம் அதிபதி ${h5.lordName} உங்களுக்கு தர்க்க அறிவு, தெளிவான பேச்சு மற்றும் விரைவாகக் கிரகிக்கும் திறனைத் தருகிறார். கருத்து தெளிவானால் கடினமான பாடமும் உங்களுக்கு எளிதாகும்.`,
        ml: `${name}, ബുധൻ ${n(mercPl.house)}-ാം ഭാവത്തിലും (${mercPl.rashi}) വ്യാഴം ${n(jupPl.house)}-ാം ഭാവത്തിലും (${jupPl.rashi}) നിൽക്കുന്നതിനാൽ കാര്യങ്ങൾ കാണാതെ പഠിക്കുന്നതിനേക്കാൾ 'എന്തുകൊണ്ട്, എങ്ങനെ' എന്ന് മനസ്സിലാക്കി പഠിക്കാനാണ് നിങ്ങൾക്ക് താല്പര്യം. നാലും അഞ്ചും ഭാവങ്ങളുടെ ബലം നിങ്ങൾക്ക് നല്ല വിശകലനശേഷിയും ആശയവിനിമയ മികവും നൽകുന്നു.`,
        en: `${name}, with Mercury in House ${n(mercPl.house)} (${mercPl.rashi}), Jupiter in House ${n(jupPl.house)} (${jupPl.rashi}), and 5th lord ${h5.lordName} energizing House ${n(h5.lordHouse)}, your mind refuses rote memorization — you master any subject the instant you understand *why* it works. Blending curiosity with structured reasoning equips you especially well for analytical craft, teaching, communication, commerce, or practical problem-solving.`,
      }, lang),
      narratorExampleLead: pick7({
        kn: `ಈ ಬುದ್ಧಿ ಶಕ್ತಿಗೆ ಚಾಲನೆ ನೀಡುವ ದೈನಂದಿನ ಅಭ್ಯಾಸವನ್ನು ಪಂಡಿತರು ದೀಪ ಮತ್ತು ಟಿಪ್ಪಣಿಯ ಉದಾಹರಣೆಯಿಂದ ಹೇಳುತ್ತಾರೆ.`,
        mr: `ही एकाग्रता अधिक तीक्ष्ण कशी करायची, याचे सोपे उदाहरण पंडित देतात.`,
        hi: `एकाग्रता और स्मरणशक्ति को निखारने का सरल तरीका पंडितजी एक उदाहरण से बताते हैं।`,
        te: `ఈ జ్ఞానాన్ని మరింత పదును పెట్టే పద్ధతిని పండితులు ఒక చక్కని ఉదాహరణతో చెబుతున్నారు.`,
        ta: `இந்தக் கற்றல் திறனை மேம்படுத்தும் முறையை பண்டிதர் ஒரு நடைமுறை உதாரணத்துடன் விளக்குகிறார்.`,
        ml: `ഈ പഠനശേഷി കൂടുതൽ തിളക്കമുള്ളതാക്കുന്ന രീതി പണ്ഡിറ്റ് ഉദാഹരണസഹിതം വിശദീകരിക്കുന്നു.`,
        en: `Pandit illustrates how to turn scattered thoughts into razor-sharp focus with a practical study & craft example.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ಕತ್ತಲ ಕೋಣೆಯಲ್ಲಿ ಸಣ್ಣ ಟಾರ್ಚ್ ಬೆಳಕನ್ನು ಎಲ್ಲ ಕಡೆ ತಿರುಗಿಸಿದರೆ ಯಾವ ವಸ್ತುವೂ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುವುದಿಲ್ಲ; ಅದೇ ಬೆಳಕನ್ನು ಒಂದೇ ಪುಸ್ತಕದ ಮೇಲೆ ಹಿಡಿದರೆ ಪ್ರತಿ ಅಕ್ಷರವೂ ಹೊಳೆಯುತ್ತದೆ! ನಿಮ್ಮ ಬುದ್ಧಿಯೂ ಹಾಗೆಯೇ — ಒಮ್ಮೆಗೇ ಹತ್ತು ವಿಷಯ ಹಿಡಿಯುವ ಬದಲು ಮುಂಜಾನೆಯ ೨೫ ನಿಮಿಷ ಕೇವಲ ಒಂದು ಗುರಿ ಅಥವಾ ಪುಸ್ತಕಕ್ಕೆ ಕೊಟ್ಟು ನೋಡಿ; ಬುಧವಾರದಂದು ಹಸಿರು ಹಣ್ಣು ದಾನ ಅಥವಾ ಸಣ್ಣ ಟಿಪ್ಪಣಿ ಬರೆಯುವ ಅಭ್ಯಾಸ ನಿಮ್ಮ ಜ್ಞಾನವನ್ನು ಚಿನ್ನದಂತೆ ಹೊಳೆಯಿಸುತ್ತದೆ.`,
        mr: `एक उदाहरण पहा: एका वेळी दहा ठिकाणी टॉर्च फिरवला तर अंधारात काहीच नीट दिसत नाही; पण तोच प्रकाश एकाच मुद्द्यावर केंद्रित केला तर सर्व स्पष्ट होते! तुमची बुद्धी अत्यंत कुशाग्र आहे — फक्त एका वेळी एकच कौशल्य किंवा पुस्तक हातात घ्या, सकाळी शांतपणे २५ मिनिटे मनन करा आणि बुधवारी लहान मुलांना किंवा गरजूंना अभ्यासाचे साहित्य किंवा हिरवे फळ द्या; यश निश्चित आहे.`,
        hi: `एक व्यावहारिक उदाहरण देखें: अंधेरे कमरे में टॉर्च को चारों ओर घुमाने से कुछ साफ नहीं दिखता, लेकिन रोशनी को एक ही पन्ने पर टिका दें तो हर शब्द चमक उठता है! आपकी बुद्धि तीव्र है — बस एक साथ दस काम शुरू करने के बजाय सुबह के २५ मिनट किसी एक लक्ष्य या पुस्तक को समर्पित करें; बुधवार को छोटे नोट्स लिखने और विद्यार्थियों की सहायता करने से बुध-गुरु बल कई गुना बढ़ता है।`,
        te: `ఒక ఉదాహరణ చూడండి: చీకటి గదిలో టార్చ్ లైట్‌ను అటూ ఇటూ తిప్పితే ఏమీ స్పష్టంగా కనిపించదు; అదే వెలుగును ఒక్క పుస్తకంపై నిలకడగా ఉంచితే ప్రతి అక్షరం మెరుస్తుంది! మీది పదునైన మేధస్సు కాబట్టి ఒకేసారి అనేక పనులు కాకుండా ఉదయం కనీసం 25 నిమిషాలు ఒక్క అంశంపై దృష్టి పెట్టండి — బుధవారం ఆకుపచ్చ పండ్లు దానం లేదా రచన మీ బుద్ధి బలాన్ని పెంచుతుంది.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: இருட்டறையில் டார்ச் விளக்கை நான்கு பக்கமும் திருப்பினால் எதுவும் தெளிவாகத் தெரியாது; ஆனால் ஒரே பக்கத்தில் குவித்தால் ஒவ்வொரு எழுத்தும் துல்லியமாகத் தெரியும்! உங்கள் புத்தி கூர்மையானது — ஒரே நேரத்தில் பல விஷயங்களைத் தொடங்காமல் காலை 25 நிமிடம் ஒரே இலக்கில் கவனம் செலுத்துங்கள்; புதன்கிழமை மாணவர்களுக்கு உதவுவதும் குறிப்பெடுப்பதும் வெற்றி தரும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: ഇരുട്ടുമുറിയിൽ ടോർച്ച് നാലുപാടും ചലിപ്പിച്ചാൽ ഒന്നും വ്യക്തമാകില്ല; എന്നാൽ ഒരൊറ്റ പുസ്തകത്തിലേക്ക് വെളിച്ചം കേന്ദ്രീകരിച്ചാൽ എല്ലാ അക്ഷരങ്ങളും തെളിയും! ഒരേസമയം പല കാര്യങ്ങളിൽ ശ്രദ്ധ ചിതറാതെ രാവിലെ 25 മിനിറ്റ് ഒരു വിഷയത്തിൽ ശ്രദ്ധിക്കുന്നത് ബുധ-വ്യാഴ ബലം വർദ്ധിപ്പിക്കും.`,
        en: `Imagine shining a bright flashlight around a dark room: wave it everywhere and nothing reads clearly; hold it steady on one page and every word gleams. Because Mercury and Jupiter feed you rapid ideas, jumping across ten topics at once can scatter energy — dedicate one distraction-free 25-minute morning block daily and review key lessons on Wednesdays to lock in mastery.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಕಲಿಯುವ ವಿಧಾನದಲ್ಲಿರುವ ಸಣ್ಣ ತಿದ್ದುಪಡಿಯನ್ನು ${name} ಉತ್ಸಾಹದಿಂದ ಸ್ವೀಕರಿಸಿದರು.`,
        mr: `अभ्यासाची व काम करण्याची अचूक पद्धत ${name} यांना कळून चुकली.`,
        hi: `सीखने और एकाग्र होने की यह स्पष्ट कला ${name} को तुरंत भा गई।`,
        te: `తన ఏకాగ్రతను ఎలా పెంచుకోవాలో ${name}కు పూర్తిగా అర్థమైంది.`,
        ta: `கற்றலில் கவனத்தைக் குவிக்கும் சூட்சுமத்தை ${name} உற்சாகத்துடன் ஏற்றார்.`,
        ml: `ഏകാഗ്രതയുടെ തന്ത്രം ${name} സന്തോഷത്തോടെ ഉൾക്കൊണ്ടു.`,
        en: `${name} locks in that single-beam focus insight.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಅದ್ಭುತ ಗುರುಗಳೇ! ಒಮ್ಮೆಗೇ ಅನೇಕ ಕೆಲಸಗಳನ್ನು ಯೋಚಿಸುವ ಬದಲು ಒಂದೊಂದಾಗಿ ಮುಗಿಸುವುದರಿಂದ ನನ್ನ ಬುದ್ಧಿ ನಿಜವಾಗಿಯೂ ಚುರುಕಾಗುತ್ತದೆ. ಈಗ ನನ್ನ ವೃತ್ತಿ ಮತ್ತು ಕರ್ಮದ ಹಾದಿಯನ್ನು ವಿವರಿಸಿ.`,
        mr: `अगदी अचूक पंडितजी! एका वेळी एका गोष्टीवर लक्ष केंद्रित करण्याचा मार्ग खूपच उपयुक्त आहे. आता माझ्या करिअर व कर्मस्थानाबद्दल सांगा.`,
        hi: `अद्भुत मार्गदर्शन गुरुजी! एक समय में एक ही लक्ष्य पर ध्यान टिकाने की बात सीधे दिल को लगी। अब कृपया मेरे कर्म-क्षेत्र और करियर (१०वें भाव) का मार्ग दिखाएँ।`,
        te: `అద్భుతం గురువుగారూ! ఒకేసారి ఒక్క లక్ష్యంపై దృష్టి పెట్టే పద్ధతి చాలా బాగుంది. ఇప్పుడు నా వృత్తి, ఉద్యోగం మరియు కర్మ స్థానం (10వ ఇల్లు) గురించి చెప్పండి.`,
        ta: `அருமை குருவே! ஒரு நேரத்தில் ஒரு இலக்கில் கவனம் குவிப்பதே என் பலம் என்று புரிந்தது. இப்போது என் தொழில் மற்றும் கர்ம ஸ்தானம் (10-ம் வீடு) பற்றிக் கூறுங்கள்.`,
        ml: `ഗംഭീരം പണ്ഡിറ്റ്! ഒരേസമയം പലതും ചിന്തിക്കാതെ ഒന്നിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കാം. ഇനി എന്റെ തൊഴിലിനെയും കർമ്മമേഖലയെയും (10-ാം ഭാവം) കുറിച്ച് പറയാമോ?`,
        en: `What a crisp insight — holding the beam steady on one priority changes everything! Now let's see where my Career and 10th House Karma lead.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಸರಸ್ವತಿ ಕಟಾಕ್ಷ ನಿಮ್ಮ ಬುದ್ಧಿಯಲ್ಲಿ ನಿತ್ಯ ನೆಲೆಸಿರಲಿ — ಈಗ ೧೦ನೇ ಭಾವವಾದ ಕರ್ಮ ಮತ್ತು ವೃತ್ತಿಯ ಮಹಾದ್ವಾರಕ್ಕೆ ನಡೆಯೋಣ.`,
        mr: `सरस्वतीची कृपा तुमच्या बुद्धीत सदैव वास करो — आता कर्म व करिअरच्या १० व्या अध्यायाकडे वळूया.`,
        hi: `माँ सरस्वती की कृपा आपकी बुद्धि में सदा रहे — आइए अब कर्म और आजीविका (१०वें भाव) का अध्याय खोलें।`,
        te: `సరస్వతీ దేవి అనుగ్రహం ఎల్లప్పుడూ తోడుండాలి — ఇప్పుడు కర్మ మరియు ఉద్యోగ స్థానమైన 10వ ఇంటిని పరిశీలిద్దాం.`,
        ta: `கலைமகள் அருள் உங்கள் அறிவில் நிலைக்கட்டும் — இப்போது தொழில் மற்றும் கர்ம ஸ்தானமான 10-ம் வீட்டைப் பார்ப்போம்.`,
        ml: `സരസ്വതി കടാക്ഷം എന്നും ഉണ്ടാകട്ടെ — ഇനി തൊഴിലിന്റെയും കർമ്മത്തിന്റെയും പത്താം ഭാവത്തിലേക്ക് കടക്കാം.`,
        en: `With wisdom awakened, let us walk into the 10th House Hall of Karma, Craft, and Career.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 6 — CAREER, PROFESSION & DHARMA (10TH HOUSE & SHANI)
    // =========================================================================
    {
      chapterNumber: 6,
      domainTag: isMinor
        ? pick7({ kn: "ಭವಿಷ್ಯದ ವೃತ್ತಿ ದಿಕ್ಕು", mr: "भावी करिअर दिशा", hi: "भावी करियर दिशा", te: "భవిష్యత్ కెరీర్", ta: "எதிர்காலத் தொழில்", ml: "ഭാവി കർമ്മമേഖല", en: "Future Calling" }, lang)
        : pick7({ kn: "ವೃತ್ತಿ & ಕರ್ಮ ಸ್ಥಾನ", mr: "करिअर व कर्मस्थान", hi: "करियर व कर्म-भाव", te: "ఉద్యోగం & కర్మ", ta: "தொழில் & கர்மம்", ml: "തൊഴിലും കർമ്മവും", en: "Career & 10th Karma" }, lang),
      title: pick7({
        kn: isMinor
          ? `೬. ಭವಿಷ್ಯದ ವೃತ್ತಿ ರಹಸ್ಯ — ೧೦ನೇ ಭಾವ ಮತ್ತು ಶನಿಯ ಕರ್ಮ ಮುದ್ರೆ`
          : `೬. ವೃತ್ತಿ, ಗೌರವ ಮತ್ತು ಕರ್ಮ ಹಾದಿ — ದಶಮ ಭಾವ ಹಾಗೂ ಶನಿಯ ನಿಯಮ`,
        mr: isMinor ? `६. भावी करिअर दिशा — १० वे कर्मस्थान` : `६. करिअर, प्रतिष्ठा व कार्यक्षेत्र — १० वे कर्मस्थान व शनी`,
        hi: isMinor ? `६. भावी करियर व प्रतिभा — १०वाँ कर्म भाव` : `६. आजीविका, पद-प्रतिष्ठा व कर्मपथ — १०वाँ भाव एवं शनि`,
        te: isMinor ? `6. భవిష్యత్ కెరీర్ దిశ — 10వ కర్మ స్థానం` : `6. వృత్తి, గౌరవం & కర్మపథం — 10వ ఇల్లు మరియు శని`,
        ta: isMinor ? `6. எதிர்காலத் தொழில் பாதை — 10-ம் பாவம்` : `6. தொழில், பதவி மற்றும் கர்மப் பாதை — 10-ம் வீடு & சனி`,
        ml: isMinor ? `6. ഭാവി കർമ്മപാത — പത്താം ഭാവം` : `6. തൊഴിൽ, അംഗീകാരം & കർമ്മപഥം — പത്താം ഭാവവും ശനിയും`,
        en: isMinor
          ? `6. Future Calling & Work Talents — The 10th House & Saturn's Blueprint`
          : `6. Career, Ambition & Legacy — The 10th House & Saturn's Discipline`,
      }, lang),
      actBadge: actLabel(6),
      scene: "golden-gurukula",
      sfxBadgeSpreadA: pick7({ kn: "🏛️ ಕರ್ಮ ಶಿಖರ", mr: "🏛️ कर्म शिखर", hi: "🏛️ कर्म शिखर", te: "🏛️ కర్మ శిఖరం", ta: "🏛️ கர்ம சிகரம்", ml: "🏛️ കർമ്മശിഖരം", en: "🏛️ Karma Peak" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "⚖️ ಶನಿ ಶಿಸ್ತು", mr: "⚖️ शनी शिस्त", hi: "⚖️ शनि अनुशासन", te: "⚖️ శని క్రమశిక్షణ", ta: "⚖️ சனி ஒழுங்கு", ml: "⚖️ ശനി അച്ചടക്കം", en: "⚖️ Craft Mastery" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ವೃತ್ತಿ & ಗೌರವ ಕ್ಷೇತ್ರ", mr: "करिअर व सन्मान स्थान", hi: "करियर व सम्मान क्षेत्र", te: "వృత్తి & గౌరవ స్థానం", ta: "தொழில் & மதிப்பு பகுதி", ml: "തൊഴിൽ-ബഹുമാന മേഖല", en: "Career & Respect Area" }, lang), value: `${h10.rashiName} (${h10.lordName} → ${n(h10.lordHouse)})` },
        { label: pick7({ kn: "ಶ್ರಮ & ಶಿಸ್ತು (ಶನಿ)", mr: "शिस्त व मेहनत (शनी)", hi: "अनुशासन व कर्म (शनि)", te: "క్రమశిక్షణ (శని)", ta: "ஒழுங்கு (சனி)", ml: "അച്ചടക്കം (ശനി)", en: "Work Ethic (Saturn)" }, lang), value: `${n(satPl.house)} • ${satPl.rashi}` },
        { label: pick7({ kn: "ವೃತ್ತಿ ಬೆಂಬಲ ಶಕ್ತಿ", mr: "करिअर पाठबळ बळ", hi: "करियर सहयोग बल", te: "వృత్తి మద్దతు బలం", ta: "தொழில் துணை பலம்", ml: "തൊഴിൽ പിന്തുണ", en: "Career Support Score" }, lang), value: `${savCareer} / ${n(40)}` },
      ],
      narratorIntro: pick7({
        kn: `೧೦ನೇ ಮನೆ ಆಕಾಶದ ಮಧ್ಯಾಹ್ನದ ಸೂರ್ಯನಂತೆ ಜಗತ್ತಿನಲ್ಲಿ ನಮ್ಮ ಹೆಸರು, ಗೌರವ ಮತ್ತು ಕರ್ಮವನ್ನು ಪ್ರತಿನಿಧಿಸುತ್ತದೆ. ${name}ರವರ ೧೦ನೇ ಮನೆಯ ಅಧಿಪತಿ ಮತ್ತು ಕರ್ಮಫಲದಾತ ಶನಿ ಯಾವ ದಿಕ್ಕಿಗೆ ಬೆರಳು ತೋರಿಸುತ್ತಿದ್ದಾರೆ ನೋಡೋಣ.`,
        mr: `कुंडलीतील १० वे स्थान म्हणजे भर दुपारच्या सूर्याप्रमाणे जगात तुमची ओळख, मान-सन्मान व कार्यकर्तृत्व घडवणारे स्थान. ${name} यांच्या कर्मस्थानाचे हे रहस्य पाहा.`,
        hi: `१०वाँ भाव दोपहर के सूर्य के समान संसार में आपके कर्म, पहचान और सम्मान को दर्शाता है। आइए देखें ${name} के १०वें भाव के स्वामी और कर्मफलदाता शनिदेव क्या मार्ग दिखा रहे हैं।`,
        te: `10వ స్థానం మిట్టమధ్యాహ్నం సూర్యుడిలా సమాజంలో మన పేరు, గౌరవం మరియు వృత్తిని సూచిస్తుంది. ${name} కర్మ స్థానం ఏ దిశను చూపుతోందో పరిశీలిద్దాం.`,
        ta: `10-ம் வீடு உச்சி வெயில் போல உலகில் உங்கள் பெயர், புகழ் மற்றும் தொழிலைக் காட்டும் சிகரம். ${name} கர்ம ஸ்தானம் சுட்டும் பாதையைப் பார்ப்போம்.`,
        ml: `പത്താം ഭാവം ഉച്ചസൂര്യനെപ്പോലെ സമൂഹത്തിൽ നമ്മുടെ പേരും പ്രശസ്തിയും തൊഴിലും നിർണ്ണയിക്കുന്നതാണ്. ${name}-ന്റെ കർമ്മഭാവം എന്താണ് കാട്ടുന്നതെന്ന് നോക്കാം.`,
        en: `Like the noon sky at zenith, the 10th House governs reputation, mastery, and public contribution. Here Saturn (Shani) and the 10th lord reveal how ${name} builds lasting stature.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: isMinor
          ? `ಗುರುಗಳೇ, ದೊಡ್ಡವನಾದ/ದೊಡ್ಡವಳಾದ ಮೇಲೆ ನನಗೆ ಯಾವ ರೀತಿಯ ಕೆಲಸ-ವೃತ್ತಿಯಲ್ಲಿ ಹೆಚ್ಚು ಯಶಸ್ಸು ಸಿಗುತ್ತದೆ? ನನ್ನ ೧೦ನೇ ಮನೆ ಏನು ಸೂಚಿಸುತ್ತದೆ?`
          : `ಪಂಡಿತರೇ, ನನ್ನ ಕೆಲಸ/ವ್ಯವಹಾರದಲ್ಲಿ ಸ್ಥಿರತೆ, ಬಡ್ತಿ, ನಾಯಕತ್ವ ಅಥವಾ ಸ್ವಂತ ಕೌಶಲ್ಯದ ಬೆಳವಣಿಗೆ ಹೇಗಿದೆ? ನನ್ನ ಕರ್ಮ ಹಾದಿಯಲ್ಲಿ ಏನು ಗಮನಿಸಬೇಕು?`,
        mr: isMinor
          ? `पंडितजी, भविष्यात मला कोणत्या क्षेत्रात करिअर करणे अधिक यशस्वी ठरेल आणि माझे १० वे कर्मस्थान कोणती प्रतिभा दर्शवते?`
          : `पंडितजी, माझ्या नोकरी किंवा व्यवसायात प्रगती, पदोन्नती आणि दीर्घकालीन स्थैर्य कसे मिळेल? कर्मस्थानाचा संदेश काय आहे?`,
        hi: isMinor
          ? `पंडितजी, बड़े होने पर मेरे लिए किस तरह का करियर या कार्यक्षेत्र सर्वोत्तम रहेगा? मेरा १०वाँ भाव क्या संकेत देता है?`
          : `पंडितजी, मेरे कार्यक्षेत्र या व्यापार में पदोन्नति, स्थिरता और सम्मान कैसे बढ़ेगा? १०वें भाव और शनि की स्थिति क्या कहती है?`,
        te: isMinor
          ? `గురువుగారూ, భవిష్యత్తులో నాకు ఏ వృత్తి లేదా రంగంలో ఎక్కువ విజయం వస్తుంది? నా 10వ ఇల్లు ఏం చెబుతోంది?`
          : `గురువుగారూ, నా ఉద్యోగం లేదా వ్యాపారంలో స్థిరత్వం, పదోన్నతి మరియు గౌరవం ఎలా పెరుగుతాయి? కర్మ స్థానం ఏం సూచిస్తోంది?`,
        ta: isMinor
          ? `பண்டிதரே, எதிர்காலத்தில் எனக்கு எந்தத் தொழில் அல்லது பணித்துறையில் சிறந்த வெற்றி கிடைக்கும்?`
          : `பண்டிதரே, என் தொழில் அல்லது பணியில் பதவி உயர்வு, நிலைத்தன்மை மற்றும் மரியாதை எப்போது கூடும்?`,
        ml: isMinor
          ? `പണ്ഡിറ്റ്, ഭാവിയിൽ ഏത് തൊഴിൽ മേഖലയാണ് എനിക്ക് കൂടുതൽ അനുയോജ്യം? പത്താം ഭാവം എന്താണ് പറയുന്നത്?`
          : `പണ്ഡിറ്റ്, എന്റെ ജോലിയിലും ബിസിനസ്സിലും വളർച്ചയും സ്ഥാനക്കയറ്റവും ഉറപ്പും എങ്ങനെ ലഭിക്കും? പത്താം ഭാവത്തിന്റെ സൂചന എന്താണ്?`,
        en: isMinor
          ? `Pandit, what kind of future profession or creative calling suits my talents best according to my 10th House?`
          : `Pandit, what does my 10th House and Saturn placement reveal about career growth, promotion vs independent craft, and overcoming workplace friction?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ವೃತ್ತಿ ಕ್ಷೇತ್ರ ${h10.rashiName}; ನಾಯಕ ${h10.lordName} ${n(h10.lordHouse)}ನೇ ಭಾವದಲ್ಲಿದ್ದು ೪೦ರಲ್ಲಿ ${savCareer} ಬೆಂಬಲ ಅಂಕ ಹಾಗೂ ಶನಿ ${n(satPl.house)}ರಲ್ಲಿ ಇದ್ದಾರೆ.`,
        mr: `करिअर क्षेत्र ${h10.rashiName}; स्वामी ${h10.lordName} ${n(h10.lordHouse)} व्या भावात असून ४० पैकी ${savCareer} बळ आणि शनी ${n(satPl.house)} व्या भावात आहे.`,
        hi: `करियर क्षेत्र ${h10.rashiName}; इसके स्वामी ${h10.lordName} ${n(h10.lordHouse)}वें भाव में हैं तथा शनि ${n(satPl.house)}वें भाव (${satPl.rashi}) में और सहयोग बल ४० में ${savCareer} है।`,
        te: `వృత్తి స్థానం ${h10.rashiName}; అధిపతి ${h10.lordName} ${n(h10.lordHouse)}వ ఇంట్లో ఉండగా, శని ${n(satPl.house)}వ స్థానంలో మరియు 40లో ${savCareer} మద్దతు బలం ఉన్నాయి.`,
        ta: `தொழில் பகுதி ${h10.rashiName}; அதிபதி ${h10.lordName} ${n(h10.lordHouse)}-ம் இடத்திலும், சனி ${n(satPl.house)}-ம் வீட்டிலும் (40-ல் ${savCareer} பலம்) உள்ளன.`,
        ml: `തൊഴിൽ മേഖല ${h10.rashiName}; അധിപൻ ${h10.lordName} ${n(h10.lordHouse)}-ാം ഭാവത്തിലും ശനി ${n(satPl.house)}-ാം ഭാവത്തിലും (40-ൽ ${savCareer} ബലം) നിൽക്കുന്നു.`,
        en: `Your Career & Recognition sector lies in ${h10.rashiName}, led by ${h10.lordName}, carrying a solid ${savCareer}/${n(40)} Career Support Score alongside Saturn.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ೧೦ನೇ ಭಾವದ ಅಧಿಪತಿ ${h10.lordName} ${n(h10.lordHouse)}ನೇ ಮನೆಯಲ್ಲಿ (${h10.lordRashi}) ಇರುವುದು ಮತ್ತು ಕರ್ಮಕಾರಕ ಶನಿ ${n(satPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${satPl.rashi}) ನೆಲೆಸಿರುವುದು ನೀವು ಸುಲಭ ದಾರಿ ಹುಡುಕುವವರಲ್ಲ, ಬದಲಾಗಿ ಶಾಶ್ವತ ಗುಣಮಟ್ಟ ಕಟ್ಟುವ 'ಕರ್ಮಶಿಲ್ಪಿ' ಎಂಬುದನ್ನು ಸಾರುತ್ತದೆ. ನಿಮ್ಮ ವೃತ್ತಿ ಕ್ಷೇತ್ರದಲ್ಲಿ ೪೦ರಲ್ಲಿ ${savCareer} ಬಿಂದುಗಳ ಬಲ ಇರುವುದರಿಂದ ನೀವು ಒಮ್ಮೆ ಜವಾಬ್ದಾರಿ ಹೊತ್ತರೆ ಜನರು ನಿಮ್ಮ ನಂಬಿಕಸ್ಥತೆಯನ್ನು ಗೌರವಿಸುತ್ತಾರೆ.`,
          mr: `${name}, तुमच्या दशमेशाचे (${h10.lordName}) ${n(h10.lordHouse)} व्या भावातील स्थान आणि शनीची ${n(satPl.house)} व्या भावातील दृष्टी हे दाखवते की तुम्ही शॉर्टकटच्या मागे न धावता टिकाऊ कर्तृत्व घडवणारे आहात. ४० पैकी ${savCareer} गुणांच्या बळावर तुम्ही ज्या क्षेत्रात निष्ठेने उतराल, तिथे लोक तुमच्या शब्दावर आणि कामाच्या गुणवत्तेवर विश्वास ठेवतील.`,
          hi: `${name}, आपके दशमेश ${h10.lordName} का ${n(h10.lordHouse)}वें भाव में स्थित होना और शनिदेव का ${n(satPl.house)}वें भाव (${satPl.rashi}) में रहना बताता है कि आप सस्ते शॉर्टकट के बजाय टिकाऊ प्रतिष्ठा गढ़ने वाले 'कर्मशिल्पी' हैं। करियर क्षेत्र के ${savCareer} सहयोग अंक प्रमाणित करते हैं कि जहां आप जिम्मेदारी संभालते हैं, वहां लोग आपकी ईमानदारी और गुणवत्ता पर पूरा भरोसा करते हैं।`,
          te: `${name}, మీ దశమాధిపతి ${h10.lordName} ${n(h10.lordHouse)}వ ఇంట్లో ఉండటం, శనిదేవుడు ${n(satPl.house)}వ స్థానంలో (${satPl.rashi}) ఉండటం వల్ల మీరు తాత్కాలిక విజయాల కంటే శాశ్వత గౌరవాన్ని నిర్మించే కర్మశిల్పి. 40లో ${savCareer} మద్దతు బలం వల్ల మీరు ఏ బాధ్యత చేపట్టినా ఇతరులు మీ విశ్వసనీయతను గౌరవిస్తారు.`,
          ta: `${name}, உங்கள் 10-ம் அதிபதி ${h10.lordName} ${n(h10.lordHouse)}-ம் வீட்டில் நின்றதும், சனி ${n(satPl.house)}-ம் வீட்டில் (${satPl.rashi}) அமர்ந்ததும் நீங்கள் குறுக்குவழியை விட நிரந்தரத் தகுதியை உருவாக்கும் கர்மவீரர் என்பதைக் காட்டுகிறது. ${savCareer}/40 பலத்துடன் நீங்கள் பொறுப்பேற்கும் இடத்தில் உங்கள் நம்பகத்தன்மை உயர்ந்து நிற்கும்.`,
          ml: `${name}, പത്താം അധിപൻ ${h10.lordName} ${n(h10.lordHouse)}-ാം ഭാവത്തിലും ശനി ${n(satPl.house)}-ാം ഭാവത്തിലും (${satPl.rashi}) നിൽക്കുന്നത്, എളുപ്പവഴികളേക്കാൾ ഉറപ്പുള്ള നേട്ടങ്ങൾ പടുത്തുയർത്തുന്ന വ്യക്തിത്വമാണ് നിങ്ങളുടേതെന്ന് തെളിയിക്കുന്നു. ${savCareer}/40 ബലം നിങ്ങളുടെ വിശ്വാസ്യതയ്ക്ക് സമൂഹത്തിൽ വലിയ വില നൽകും.`,
          en: `${name}, with your Career planet ${h10.lordName} strongly rooted in ${h10.lordRashi}, patient Saturn supporting steady discipline, and ${savCareer}/${n(40)} support points backing your public reputation, you were never meant for hollow shortcuts — you build enduring trust and craftsmanship. People rely on your word once you commit.`,
        }, lang),
        chapText(12, 240)
      ),
      narratorExampleLead: pick7({
        kn: `ವೃತ್ತಿಯ ತಾಳ್ಮೆ ಮತ್ತು ನಿಜವಾದ ಯಶಸ್ಸಿನ ರಹಸ್ಯವನ್ನು ಪಂಡಿತರು ಶಿಲ್ಪಿಯ ಉದಾಹರಣೆಯಿಂದ ವಿವರಿಸುತ್ತಾರೆ.`,
        mr: `करिअरमधील सातत्याचे महत्त्व पंडित एका मूर्तिकाराच्या उदाहरणावरून दाखवतात.`,
        hi: `कार्यक्षेत्र में धैर्य और पहचान कैसे बनती है, इसे पंडितजी शिल्पकार के उदाहरण से समझाते हैं।`,
        te: `వృత్తిలో ఓర్పు మరియు గుర్తింపు ఎలా వస్తాయో పండితులు ఒక శిల్పి ఉదాహరణతో చెబుతున్నారు.`,
        ta: `தொழிலில் நிலைத்தன்மையும் புகழும் எப்படி வரும் என்பதை பண்டிதர் சிற்பி உதாரணத்தால் விளக்குகிறார்.`,
        ml: `തൊഴിലിലെ സ്ഥിരതയും വളർച്ചയും എങ്ങനെ കൈവരാമെന്ന് പണ്ഡിറ്റ് ഒരു ശില്പിയുടെ ഉദാഹരണത്തിലൂടെ കാണിക്കുന്നു.`,
        en: `Pandit shares a vivid master-sculptor example showing how quiet reliability outlasts noisy competition.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಉದಾಹರಣೆ ಗಮನಿಸಿ: ಕಲ್ಲನ್ನು ಕೆತ್ತುವ ಶಿಲ್ಪಿಯು ಮೊದಲ ೯೯ ಉಳಿ ಏಟುಗಳಲ್ಲಿ ಕಲ್ಲು ಬಿರುಕು ಬಿಡದೇ ಇದ್ದರೂ ೧೦೦ನೇ ಏಟಿಗೆ ಮೂರ್ತಿಯ ಆಕಾರ ಹೊರಬರುತ್ತದೆ — ಆ ಕೊನೆಯ ಏಟಿಗಿಂತ ಮುಂಚಿನ ೯೯ ಏಟುಗಳೇ ನಿಜವಾದ ಶಕ್ತಿ! ನಿಮ್ಮ ಕೆಲಸದಲ್ಲೂ ತಕ್ಷಣ ಪ್ರಚಾರ ಸಿಗದಿದ್ದರೂ ದಾಖಲೆ, ಸಮಯಪಾಲನೆ ಮತ್ತು ಪ್ರಾಮಾಣಿಕ ಗುಣಮಟ್ಟವನ್ನು ಕಾಪಾಡಿ; ನಿಮ್ಮ ಪ್ರಸ್ತುತ ${m25Core.currentMahadasha} ದಶೆಯಲ್ಲಿ ಮೇಲಧಿಕಾರಿಗಳು ಅಥವಾ ಗ್ರಾಹಕರು ಖುದ್ದಾಗಿ ನಿಮ್ಮನ್ನು ಗುರುತಿಸುವ ಕ್ಷಣ ಖಂಡಿತ ಬರುತ್ತದೆ.`,
        mr: `एक जिवंत उदाहरण घ्या: मूर्तिकार दगडावर ९९ वेळा छिन्नी चालवतो तेव्हा काहीच घडत नसल्यासारखे वाटते, पण १०० व्या घावात अद्भुत मूर्ती साकार होते — त्यामागे आधीच्या ९९ घावांचे सातत्य असते! तुमच्या कामातही तात्काळ प्रसिद्धीची घाई करू नका; चोख नियोजन व प्रामाणिकपणा जपल्यास वरिष्ठ आणि समाज आपोआप तुमचे नेतृत्व मान्य करतील.`,
        hi: `एक सटीक उदाहरण समझिए: पत्थर पर छेनी चलाते शिल्पकार को ९९ प्रहारों तक कोई आकृति दिखती नहीं, पर १००वें प्रहार पर अद्भुत मूर्ति प्रकट हो जाती है — असली श्रेय उन पहले के ९९ धीरज भरे प्रयासों का होता है! अपने कार्य में भी तुरंत प्रशंसा की जल्दी न करें; स्पष्ट दस्तावेज, समयनिष्ठा और गुणवत्ता बनाए रखें, सही अवसर स्वयं चलकर आपके द्वार आएगा।`,
        te: `ఒక ఉదాహరణ చూడండి: శిల్పి రాయిని చెక్కేటప్పుడు మొదటి 99 దెబ్బలకు రూపం కనిపించదు, కానీ 100వ దెబ్బకు అద్భుత విగ్రహం ఆవిష్కృతమవుతుంది — ఆ 99 దెబ్బల నిలకడలోనే అసలు విజయం ఉంది! మీ పనిలో కూడా వెంటనే గుర్తింపు రాలేదని ఆగకండి; నిజాయితీ, సమయపాలన పాటించండి — మీ ${m25Core.currentMahadasha} దశలో సరైన గౌరవం తప్పక లభిస్తుంది.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: சிற்பி 99 முறை உளியால் செதுக்கும்போது உருவம் தெரியாவிட்டாலும், 100-வது தட்டில் சிலை வெளிப்படுகிறது — முந்தைய 99 முயற்சிகளின் பொறுமையே அதன் வெற்றி! உங்கள் வேலையிலும் உடனடிப் பாராட்டுக்கு அவசரப்படாமல் ஒழுங்கும் நேர்மையும் காத்தால், உயரதிகாரிகளும் வாடிக்கையாளர்களும் தானாகத் தேடி வருவார்கள்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: ശില്പി 99 തവണ ഉളി കൊത്തുമ്പോഴും രൂപം തെളിയണമെന്നില്ല, പക്ഷേ 100-ാമത്തെ കൊത്തിൽ മനോഹര ശില്പം വിരിയുന്നു — മുൻപത്തെ 99 ശ്രമങ്ങളുടെ സ്ഥിരതയാണ് ആ വിജയം! തൊഴിലിലും കൃത്യനിഷ്ഠയും ഗുണനിലവാരവും കാത്തുസൂക്ഷിച്ചാൽ ഉയർച്ച താനേ തേടിയെത്തും.`,
        en: `Imagine a stone sculptor striking chisel against marble: for ninety-nine careful strikes nothing dramatic shows, yet on the hundredth strike the statue emerges whole — every earlier blow carried the magic. In study or career alike, prioritize spotless preparation, clear records, and quiet reliability over noisy office spotlight; your turning recognition moment locks in naturally.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ತನ್ನ ಕರ್ಮ ಹಾದಿಯ ತೂಕ ಮತ್ತು ಗಾಂಭೀರ್ಯವನ್ನು ${name} ಮನದಟ್ಟು ಮಾಡಿಕೊಂಡರು.`,
        mr: `स्वतःच्या कामाचे सामर्थ्य व सातत्याची किंमत ${name} यांना जाणवली.`,
        hi: `अपने कर्म-पथ के धैर्य और गौरव को ${name} ने भली-भांति समझ लिया।`,
        te: `తన కర్మపథం యొక్క బలాన్ని మరియు ఓర్పు విలువను ${name} గ్రహించారు.`,
        ta: `தமது கர்மப் பாதையின் உறுதியையும் பெருமையையும் ${name} உணர்ந்து கொண்டார்.`,
        ml: `തന്റെ കർമ്മപാതയിലെ സ്ഥിരതയുടെ വില ${name} തിരിച്ചറിഞ്ഞു.`,
        en: `${name} absorbs the dignity of steady, enduring craftsmanship.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಹೌದು ಪಂಡಿತರೇ, ತಕ್ಷಣದ ಫಲಕ್ಕಿಂತ ಗಟ್ಟಿಯಾದ ಹೆಸರು ಕಟ್ಟುವುದೇ ನನ್ನ ಸ್ವಭಾವ. ಈಗ ಸಂಪತ್ತು, ಭೂಮಿ-ಮನೆ (ಆಸ್ತಿ) ಹಾಗೂ ಉಳಿತಾಯದ ಬಗ್ಗೆ ತಿಳಿಯುವ ಕುತೂಹಲವಿದೆ.`,
        mr: `बरोबर गुरुजी, टिकाऊ नाव कमावणे हेच माझे ध्येय आहे. आता कृपया माझी आर्थिक स्थिती, बचत आणि जमीन-जुमला (आस्ती) याबद्दल मार्गदर्शन करा.`,
        hi: `सही कहा गुरुजी, स्थायी प्रतिष्ठा बनाना ही मेरा लक्ष्य है। अब कृपया मेरे धन, बचत और जमीन-मकान-संपत्ति (आस्ति) के योग समझाइए।`,
        te: `నిజమే గురువుగారూ, శాశ్వతమైన పేరు సంపాదించడమే నా లక్ష్యం. ఇప్పుడు నా సంపద, పొదుపు మరియు ఆస్తి, భూమి యోగాల గురించి చెప్పండి.`,
        ta: `உண்மைதான் குருவே, நிரந்தரப் பெயர் எடுப்பதே என் குறிக்கோள். இப்போது என் செல்வம், சேமிப்பு மற்றும் சொத்து (ஆஸ்தி) பலன்களைச் சொல்லுங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, ഉറപ്പുള്ള കർമ്മനേട്ടമാണ് ലക്ഷ്യം. ഇനി എന്റെ ധനസ്ഥിതിയും ഭൂമി-ഭവന യോഗങ്ങളും (ആസ്തി) പറഞ്ഞുതരൂ.`,
        en: `That steady sculptor truth hits home, Pandit. Now what does my chart say about Wealth, Savings, and Real Estate / Land Assets (Asthi)?`,
      }, lang),
      panditBlessing: pick7({
        kn: `ನಿಮ್ಮ ಕಠಿಣ ಶ್ರಮಕ್ಕೆ ಸಕಾಲದಲ್ಲಿ ಕೀರ್ತಿ ಸಿಗಲಿ — ಈಗ ಧನ ಮತ್ತು ಆಸ್ತಿ-ಭೂಮಿಯ ೭ನೇ ಅಧ್ಯಾಯವನ್ನು ನೋಡೋಣ.`,
        mr: `तुमच्या कष्टांचे सार्थक होवो — आता संपत्ती, बचत आणि स्थावर मालमत्तेचा (आस्ती) ७ वा अध्याय पाहूया.`,
        hi: `आपका परिश्रम यशस्वी हो — आइए अब धन, बचत और भूमि-संपत्ति (आस्ति) के ७वें अध्याय में चलें।`,
        te: `మీ శ్రమకు తగిన గౌరవం దక్కాలి — ఇప్పుడు ధనం మరియు ఆస్తి (భూమి/ఇల్లు) గురించి 7వ అధ్యాయంలో చూద్దాం.`,
        ta: `உங்கள் உழைப்புக்கு உயர்வு கிடைக்கட்டும் — இப்போது செல்வம் மற்றும் சொத்து (ஆஸ்தி) பற்றிக் காண்போம்.`,
        ml: `നിങ്ങളുടെ പ്രയത്നങ്ങൾക്ക് അർഹമായ ഉയർച്ചയുണ്ടാകട്ടെ — ഇനി ധനത്തിന്റെയും ആസ്തിയുടെയും ഏഴാം അധ്യായത്തിലേക്ക്.`,
        en: `May steady craft earn enduring honor — now let us explore Wealth, Land, and Assets (Asthi) in Chapter 7.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 7 — WEALTH, SAVINGS, LAND & ASSETS (ASTHI: 2, 11, 4 & MARS)
    // =========================================================================
    {
      chapterNumber: 7,
      domainTag: pick7({ kn: "ಧನ & ಆಸ್ತಿ-ಭೂಮಿ (Asthi)", mr: "संपत्ती व स्थावर मालमत्ता", hi: "धन, बचत व भूमि-संपत्ति", te: "ధనం & ఆస్తి (భూమి/ఇల్లు)", ta: "செல்வம் & சொத்து (ஆஸ்தி)", ml: "ധനവും ഭൂമി-ഭവന ആസ്തിയും", en: "Wealth & Property (Asthi)" }, lang),
      title: pick7({
        kn: `೭. ಧನ ಪ್ರವಾಹ & ಆಸ್ತಿ-ಭೂಮಿ ಯೋಗ — ೨, ೧೧, ೪ನೇ ಭಾವ ಹಾಗೂ ಕುಜ`,
        mr: `७. धनसंचय व जमीन-घर योग — २, ११, ४ थे स्थान व मंगळ`,
        hi: `७. धन-संचय, लाभ व भूमि-भवन (आस्ति) — २, ११, ४थे भाव एवं मंगल`,
        te: `7. ధన ప్రవాహం & ఆస్తి యోగాలు — 2, 11, 4 స్థానాల మరియు కుజ బలం`,
        ta: `7. செல்வ வளம் & நிலம்-வீடு (ஆஸ்தி) — 2, 11, 4-ம் வீடுகள் & செவ்வாய்`,
        ml: `7. ധനവരവും ഭൂമി-ഭവന യോഗവും (ആസ്തി) — 2, 11, 4 ഭാവങ്ങളും ചൊവ്വയും`,
        en: `7. Wealth Reserves, Land & Real Estate (Asthi) — Houses 2, 11, 4 & Mars`,
      }, lang),
      actBadge: actLabel(7),
      scene: "auspicious-sun",
      sfxBadgeSpreadA: pick7({ kn: "🏡 ಭೂಮಿ/ಆಸ್ತಿ", mr: "🏡 मालमत्ता/भूमी", hi: "🏡 भूमि/संपत्ति", te: "🏡 భూమి/ఆస్తి", ta: "🏡 சொத்து/நிலம்", ml: "🏡 ആസ്തി/ഭൂമി", en: "🏡 Asset Vault" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🪙 ಲಾಭ ಸ್ಥಾನ", mr: "🪙 लाभ स्थान", hi: "🪙 लाभ-संचय", te: "🪙 ధన వృద్ధి", ta: "🪙 தன லாபம்", ml: "🪙 ധനലാഭം", en: "🪙 Golden Reserve" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಉಳಿತಾಯ ಶಕ್ತಿ", mr: "बचत व निधी बळ", hi: "बचत व संचय बल", te: "పొదుపు బలం", ta: "சேமிப்பு பலம்", ml: "സമ്പാദ്യ ബലം", en: "Savings Strength" }, lang), value: `${h2.lordName} → ${n(h2.lordHouse)} (${savWealth2}/${n(40)})` },
        { label: pick7({ kn: "ಆದಾಯ & ಲಾಭ ಶಕ್ತಿ", mr: "उत्पन्न व लाभ बळ", hi: "आय व लाभ बल", te: "ఆదాయం & లాభ బలం", ta: "வருமான பலம்", ml: "വരുമാന ബലം", en: "Income & Gains" }, lang), value: `${h11.lordName} → ${n(h11.lordHouse)} (${savGains11}/${n(40)})` },
        { label: pick7({ kn: "ಭೂಮಿ & ಮನೆ ಕಾರಕ (ಕುಜ)", mr: "भूमी व घर कारक (मंगळ)", hi: "भूमि व घर कारक (मंगल)", te: "భూమి కారకుడు (కుజుడు)", ta: "நில-வீடு காரகன் (செவ்வாய்)", ml: "ഭൂമികാരകൻ (ചൊവ്വ)", en: "Property Sign (Mars)" }, lang), value: `${n(marsPl.house)} • ${marsPl.rashi}` },
      ],
      narratorIntro: pick7({
        kn: `೨ನೇ ಮನೆ ಕುಟುಂಬದ ಕೂಡಿಟ್ಟ ಹಣ, ೧೧ನೇ ಮನೆ ನಿರಂತರ ಆದಾಯ-ಲಾಭ ಹಾಗೂ ೪ನೇ ಮನೆ-ಕುಜ ಗ್ರಹಗಳು ಭೂಮಿ, ಮನೆ ಮತ್ತು ಸ್ಥಿರಾಸ್ತಿ ('ಆಸ್ತಿ') ನಿರ್ಮಾಣವನ್ನು ನಿರ್ಧರಿಸುತ್ತವೆ. ${name}ರವರ ಸಂಪತ್ತು ಮತ್ತು ಆಸ್ತಿ ಬುಟ್ಟಿಯ ರಹಸ್ಯ ಇಲ್ಲಿದೆ.`,
        mr: `२ रे स्थान साठवलेला निधी, ११ वे स्थान उत्पन्नाचा ओघ तर ४ थे स्थान आणि मंगळ हे जमीन, घर व स्थावर मालमत्ता ('आस्ती') ठरवतात. ${name} यांच्या लक्ष्मी कोषाचा हा नकाशा पाहा.`,
        hi: `द्वितीय भाव संचित धन, एकादश भाव नियमित लाभ तथा चतुर्थ भाव और मंगल (भूमिकारक) मिलकर जमीन, मकान और अचल संपत्ति ('आस्ति') का निर्माण करते हैं। आइए ${name} का समृद्धि नक्शा देखें।`,
        te: `2వ స్థానం నిల్వ ఉన్న సంపదను, 11వ స్థానం ఆదాయ వనరులను, 4వ స్థానం మరియు కుజుడు భూమి, ఇల్లు, స్థిరాస్తి ('ఆస్తి')ని నిర్ణయిస్తాయి. ${name} ఆర్థిక యోగం ఇక్కడ తెలుస్తుంది.`,
        ta: `2-ம் வீடு சேமிப்பையும், 11-ம் வீடு வருமானத்தையும், 4-ம் வீடும் செவ்வாயும் (பூமிகாரகன்) நிலம், வீடு, அசையாச் சொத்தையும் ('ஆஸ்தி') தீர்மானிக்கின்றன.`,
        ml: `രണ്ടാം ഭാവം സമ്പാദ്യവും, പതിനൊന്നാം ഭാവം വരുമാനവും, നാലാം ഭാവവും ചൊവ്വയും ചേർന്ന് ഭൂമി, വീട്, സ്ഥിരനിക്ഷേപം ('ആസ്തി') എന്നിവയും നിർണ്ണയിക്കുന്നു.`,
        en: `House 2 stores family reserves, House 11 governs incoming gains, and House 4 plus Mars (Bhumi-karaka) shape land, home, and immovable assets (Asthi). Here opens ${name}'s prosperity ledger.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ನನ್ನ ಕೈಯಲ್ಲಿ ಹಣ ಉಳಿಯುವ ಬಗೆ, ನನ್ನ ಹೆಸರಿನಲ್ಲಿ ಮನೆ-ಜಮೀನು ಅಥವಾ ಸ್ಥಿರ ಆಸ್ತಿ (Asthi) ಕೂಡುವ ಯೋಗ ಹಾಗೂ ಹಣಕಾಸಿನಲ್ಲಿ ನಾನು ಯಾವ ಎಚ್ಚರಿಕೆ ತೆಗೆದುಕೊಳ್ಳಬೇಕು?`,
        mr: `पंडितजी, माझ्या हातात पैसा टिकेल का? माझ्या नावावर घर, जमीन किंवा स्थावर आस्ती जमवण्याचे योग कसे आहेत आणि आर्थिक निर्णयांत कोणती काळजी घ्यावी?`,
        hi: `पंडितजी, मेरे पास धन बचत कैसी रहेगी? क्या मेरे योग में जमीन, मकान या स्थायी संपत्ति (आस्ति) के प्रबल संयोग हैं, और धन के मामले में क्या सावधानी रखूँ?`,
        te: `పండిట్ గారూ, నా వద్ద ధనం ఎలా నిలుస్తుంది? సొంత ఇల్లు, భూమి లేదా స్థిరాస్తి ('ఆస్తి') సంపాదించే యోగం ఉందా? డబ్బు విషయంలో ఎలాంటి జాగ్రత్త తీసుకోవాలి?`,
        ta: `குருவே, என்னிடம் பணம் எவ்வாறு நிலைக்கும்? நிலம், வீடு போன்ற அசையாச் சொத்து ('ஆஸ்தி') சேரும் யோகம் உள்ளதா? நிதியில் என்ன கவனம் தேவை?`,
        ml: `പണ്ഡിറ്റ്, എന്റെ കൈയിൽ പണം എങ്ങനെ നിലനിൽക്കും? സ്വന്തം വീട്, ഭൂമി, ആസ്തി എന്നിവ നേടാനുള്ള യോഗം എങ്ങനെയാണ്? സാമ്പത്തിക കാര്യങ്ങളിൽ എന്താണ് ശ്രദ്ധിക്കേണ്ടത്?`,
        en: `Pandit, how easily does money stay saved in my chart, what do the stars say about owning land, home, or real estate assets (Asthi), and where should I protect against leaks?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಉಳಿತಾಯ ನಾಯಕ ${h2.lordName}, ಆದಾಯ ನಾಯಕ ${h11.lordName}, ಹಾಗೂ ಭೂಮಿ-ಆಸ್ತಿ ಗ್ರಹ ಕುಜ ${n(marsPl.house)}ರಲ್ಲಿ (${marsPl.rashi}) ಇದ್ದು ಉಳಿತಾಯ/ಆದಾಯ ಬಲ ${savWealth2}/${n(40)} ಮತ್ತು ${savGains11}/${n(40)} ಆಗಿವೆ.`,
        mr: `बचत स्वामी ${h2.lordName}, उत्पन्न स्वामी ${h11.lordName} आणि भूमी कारक मंगळ ${n(marsPl.house)} व्या भावात असून बचत-लाभ बळ ४० पैकी ${savWealth2}/${savGains11} आहे.`,
        hi: `बचत स्वामी ${h2.lordName}, लाभ स्वामी ${h11.lordName} और भूमिकारक मंगल ${n(marsPl.house)}वें भाव (${marsPl.rashi}) में हैं; बचत/आय का बल ४० में ${savWealth2} व ${savGains11} है।`,
        te: `పొదుపు అధిపతి ${h2.lordName}, ఆదాయ అధిపతి ${h11.lordName} మరియు భూమికారకుడు కుజుడు ${n(marsPl.house)}వ ఇంట్లో (${marsPl.rashi}) ఉన్నారు (బలం ${savWealth2}/${savGains11}).`,
        ta: `சேமிப்பு அதிபதி ${h2.lordName}, வருமான அதிபதி ${h11.lordName}, செவ்வாய் ${n(marsPl.house)}-ல் (${marsPl.rashi}) உள்ளனர்; பலம் ${savWealth2}/${savGains11}.`,
        ml: `സമ്പാദ്യ അധിപൻ ${h2.lordName}, വരുമാന അധിപൻ ${h11.lordName}, ചൊവ്വ ${n(marsPl.house)}-ൽ (${marsPl.rashi}) നിൽക്കുന്നു (ബലം ${savWealth2}/${savGains11}).`,
        en: `Your Savings ruler (${h2.lordName}), Income ruler (${h11.lordName}), and Property planet Mars (${marsPl.rashi}) align with strong scores (${savWealth2}/${n(40)} & ${savGains11}/${n(40)}).`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ಧನಸ್ಥಾನದ ಅಧಿಪತಿ ${h2.lordName} ಮತ್ತು ಲಾಭಾಧಿಪತಿ ${h11.lordName} ಕ್ರಮವಾಗಿ ${n(h2.lordHouse)} ಮತ್ತು ${n(h11.lordHouse)}ನೇ ಭಾವಗಳಲ್ಲಿದ್ದು, ಭೂಮಿ-ಆಸ್ತಿ ಕಾರಕ ಕುಜನು ${n(marsPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${marsPl.rashi}) ಇರುವುದರಿಂದ ನಿಮಗೆ ಬರೀ ಕೈಯಲ್ಲಿ ನಗದು ಇರುವುದಕ್ಕಿಂತ 'ಸ್ಥಿರ ಆಸ್ತಿ — ಭೂಮಿ, ಬಂಗಾರ, ಮನೆ ಅಥವಾ ದೀರ್ಘಕಾಲೀನ ನಿಧಿ' ರೂಪದಲ್ಲಿ ಸಂಪತ್ತು ಹೆಚ್ಚು ಸುರಕ್ಷಿತವಾಗಿ ಬೆಳೆಯುತ್ತದೆ. ೧೧ನೇ ಮನೆಯ ${savGains11} ಬಲವು ಹಣ ಬರುವ ದಾರಿಯನ್ನು ತೆರೆದಿಟ್ಟರೂ, ೪ನೇ ಮನೆ ಮತ್ತು ಕುಜನ ಬಲವು ದಾಖಲೆಗಳನ್ನು ಸರಿಯಾಗಿ ಪರಿಶೀಲಿಸಿ ಹೂಡಿಕೆ ಮಾಡಿದಾಗ ಅದ್ಭುತ ಆಸ್ತಿ ಯೋಗ ನೀಡುತ್ತದೆ.`,
          mr: `${name}, तुमचे धनेश ${h2.lordName} (${n(h2.lordHouse)} मध्ये) आणि लाभेश ${h11.lordName} (${n(h11.lordHouse)} मध्ये) असून भूमिकारक मंगळ ${n(marsPl.house)} व्या भावात (${marsPl.rashi}) आहे. याचा स्पष्ट अर्थ असा की रोकड रकमेपेक्षा जमीन, घर, सोने किंवा दीर्घकालीन बचत ('आस्ती') स्वरूपात तुमची संपत्ती जास्त सुरक्षित राहते आणि वाढते. ११ व्या भावाचे ${savGains11} बिंदू उत्पन्नाचा स्रोत जिवंत ठेवतात; कागदपत्रांची पूर्ण खात्री करून केलेली मालमत्ता गुंतवणूक खूप लाभदायी ठरेल.`,
          hi: `${name}, आपके धनेश ${h2.lordName} (${n(h2.lordHouse)} में), लाभेश ${h11.lordName} (${n(h11.lordHouse)} में) और भूमिकारक मंगल का ${n(marsPl.house)}वें भाव (${marsPl.rashi}) में होना यह दर्शाता है कि आपकी समृद्धि खुले नकद से अधिक जमीन, मकान, स्वर्ण या दीर्घकालिक संपत्ति ('आस्ति') में सुरक्षित बढ़ती है। एकादश भाव के ${savGains11} बिंदु आय के साधन बनाए रखते हैं — बिना जल्दबाजी, पूर्ण कागजी जांच के बाद संपत्ति खरीदना अत्यंत शुभ फल देगा।`,
          te: `${name}, మీ ధనాధిపతి ${h2.lordName} (${n(h2.lordHouse)}లో), లాభాధిపతి ${h11.lordName} (${n(h11.lordHouse)}లో) మరియు భూమికారకుడు కుజుడు ${n(marsPl.house)}వ ఇంట్లో (${marsPl.rashi}) ఉండటం వల్ల నగదు రూపంలో కంటే భూమి, గృహం లేదా దీర్ఘకాలిక స్థిరాస్తి ('ఆస్తి') రూపంలో మీ సంపద రెట్టింపు అవుతుంది. ${savGains11} అష్టకవర్గ బలం వల్ల ఆదాయ మార్గాలు బాగుంటాయి; పత్రాలు సరిగ్గా పరిశీలించి ఆస్తిలో పెట్టుబడి పెడితే అద్భుత లాభం వస్తుంది.`,
          ta: `${name}, உங்கள் தனாதிபதி ${h2.lordName} (${n(h2.lordHouse)}), லாபாதிபதி ${h11.lordName} (${n(h11.lordHouse)}), மற்றும் பூமிகாரகன் செவ்வாய் ${n(marsPl.house)}-ம் வீட்டில் (${marsPl.rashi}) இருப்பதால் பணமாக கையில் வைத்திருப்பதை விட நிலம், வீடு, தங்கம் போன்ற அசையாச் சொத்தாக ('ஆஸ்தி') மாற்றும்போது உங்கள் செல்வம் பல்கிப் பெருகும். ஆவணங்களை முழுமையாகச் சரிபார்த்து எடுக்கும் சொத்து முடிவுகள் பெரும் வளம் தரும்.`,
          ml: `${name}, ധനാധിപൻ ${h2.lordName} (${n(h2.lordHouse)}-ൽ), ലാഭാധിപൻ ${h11.lordName} (${n(h11.lordHouse)}-ൽ), ഭൂമികാരകൻ ചൊവ്വ ${n(marsPl.house)}-ാം ഭാവത്തിൽ (${marsPl.rashi}) നിൽക്കുന്നതിനാൽ കൈയിൽ പണമായി സൂക്ഷിക്കുന്നതിനേക്കാൾ ഭൂമി, ഭവനം, സ്വർണ്ണം എന്നീ സ്ഥിര 'ആസ്തി'കളിലാണ് നിങ്ങളുടെ സമ്പത്ത് വളരുക. രേഖകൾ വ്യക്തമായി പരിശോധിച്ച ശേഷം നടത്തുന്ന നിക്ഷേപങ്ങൾ വലിയ നേട്ടമാകും.`,
          en: `${name}, with 2nd lord ${h2.lordName} in House ${n(h2.lordHouse)}, 11th lord ${h11.lordName} in House ${n(h11.lordHouse)}, and Bhumi-karaka Mars placed in House ${n(marsPl.house)} (${marsPl.rashi}), your chart grows wealth best not as idle cash that slips out to sudden favors, but anchored in tangible assets — land, home equity, gold reserves, and disciplined compounding.`,
        }, lang),
        chapText(13, 210)
      ),
      narratorExampleLead: pick7({
        kn: `ಹಣ ಉಳಿತಾಯ ಮತ್ತು ಆಸ್ತಿ ಕಟ್ಟುವ ಕಲೆಯನ್ನು ಪಂಡಿತರು ಕೆರೆ ಮತ್ತು ಕಾಲುವೆಯ ಉದಾಹರಣೆಯಿಂದ ಹೇಳುತ್ತಾರೆ.`,
        mr: `पैसा व मालमत्ता टिकवण्याचे तंत्र पंडित एका सुंदर उदाहरणाने समजावतात.`,
        hi: `धन रोकने और संपत्ति बनाने का व्यावहारिक नियम पंडितजी एक सजीव उदाहरण से समझाते हैं।`,
        te: `సంపద నిలబెట్టి ఆస్తి పెంచుకునే రహస్యాన్ని పండితులు ఉదాహరణతో చెబుతున్నారు.`,
        ta: `பணத்தைச் சேமித்துச் சொத்து சேர்க்கும் விதத்தை பண்டிதர் ஒரு நடைமுறை உதாரணத்தால் விளக்குகிறார்.`,
        ml: `പണം സൂക്ഷിക്കാനും ആസ്തി വളർത്താനുമുള്ള വഴി പണ്ഡിറ്റ് ഉദാഹരണത്തിലൂടെ കാണിക്കുന്നു.`,
        en: `Pandit demonstrates the secret of lasting Asthi using the example of an irrigation canal versus a stone reservoir.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ಕಾಲುವೆಯಲ್ಲಿ ಎಷ್ಟು ನೀರು ಹರಿದರೂ ದಡ ಗಟ್ಟಿ ಇಲ್ಲದಿದ್ದರೆ ನೀರು ಪೋಲಾಗುತ್ತದೆ; ಆದರೆ ಸಣ್ಣ ಕಲ್ಲು ಕಟ್ಟೆ ಕಟ್ಟಿದರೆ ಪ್ರತಿ ಮಳೆ ಹನಿಯೂ ದೊಡ್ಡ ಕೆರೆಯಾಗಿ ಬದಲಾಗುತ್ತದೆ! ಆವೇಗದಿಂದ ಸ್ನೇಹಿತರಿಗೆ ಜಾಮೀನು ಹಾಕುವುದು ಅಥವಾ ಸಾಲ ಕೊಡುವುದನ್ನು ನಿಲ್ಲಿಸಿ — ಆದಾಯ ಬಂದ ದಿನವೇ ಕನಿಷ್ಠ ಶೇ. ೨೦ ರಷ್ಟನ್ನು ಪ್ರತ್ಯೇಕ ಉಳಿತಾಯ ಅಥವಾ ಆಸ್ತಿ ನಿಧಿಗೆ ತೆಗೆದಿಟ್ಟರೆ, ಮುಂಬರುವ ${yearRangeStr(1)}–${yearRangeStr(3)} ರಲ್ಲಿ ಮನೆ/ಭೂಮಿ ಅಥವಾ ದೊಡ್ಡ ಹಣಕಾಸಿನ ಗುರಿ ಸುಲಭವಾಗಿ ಸಾಕಾರಗೊಳ್ಳುತ್ತದೆ.`,
        mr: `एक सोपे उदाहरण पहा: कालव्यातून कितीही पाणी वाहिले तरी बांध पक्का नसेल तर ते टिकत नाही; पण मजबूत तलाव बांधला तर प्रत्येक थेंब उपयुक्त ठरतो! भावनिक होऊन इतरांना जामीन राहणे किंवा अनियोजित खर्च करणे टाळा; उत्पन्न हाती येताच किमान २०% रक्कम वेगळ्या बचतीत किंवा स्थावर गुंतवणुकीसाठी ठेवली, तर ${yearRangeStr(1)}–${yearRangeStr(3)} मध्ये मोठी मालमत्ता व स्थैर्य लाभेल.`,
        hi: `एक सटीक उदाहरण देखें: नहर में पानी कितना भी बहे, पर यदि पक्की मेड़ न हो तो जल बह जाता है; वहीं पक्का तालाब बना लें तो हर बूंद समृद्धि बनती है! बिना सोचे किसी की जमानत देने या जल्दबाजी में उधार देने से बचें — आय आते ही पहले २०% अलग सुरक्षित या भूमि-संपत्ति लक्ष्य में रखते चलें; आगामी ${yearRangeStr(1)}–${yearRangeStr(3)} में बड़ा आस्ति लाभ योग बन रहा है।`,
        te: `ఒక ఉదాహరణ చూడండి: కాలువలో ఎంత నీరు ప్రవహించినా గట్టు బలంగా లేకపోతే నీరు నిలవదు; కానీ పక్కా చెరువు కడితే ప్రతి చుక్క సంపదగా మారుతుంది! ఆవేశంతో ఎవరికీ అప్పులు ఇవ్వడం లేదా హామీ సంతకాలు పెట్టడం మానండి — ఆదాయం వచ్చిన వెంటనే కనీసం 20% వేరే పొదుపు లేదా ఆస్తి కోసం పక్కన పెడితే ${yearRangeStr(1)}–${yearRangeStr(3)}లో భూమి/గృహ లాభం సులభంగా సిద్ధిస్తుంది.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: வாய்க்காலில் எவ்வளவு தண்ணீர் ஓடினாலும் கரை உறுதியாக இல்லாவிட்டால் வீணாகும்; ஆனால் குளம் வெட்டினால் ஒவ்வொரு துளியும் செல்வமாகும்! உணர்ச்சிவசப்பட்டு கடன் கொடுப்பதோ ஜாமீன் கையெழுத்திடுவதோ வேண்டாம்; வருமானம் வந்தவுடன் 20% தனியாகச் சேமித்தால் ${yearRangeStr(1)}–${yearRangeStr(3)}-ல் நிச்சயம் நல்ல சொத்து சேரும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: കനാലിൽ എത്ര വെള്ളം ഒഴുകിയാലും ചിറ കെട്ടിയില്ലെങ്കിൽ അത് ഒഴുകിപ്പോകും; എന്നാൽ ഉറപ്പുള്ള കുളം നിർമ്മിച്ചാൽ ഓരോ തുള്ളിയും സമ്പത്താകും! വരുമാനത്തിൽ നിന്ന് ചുരുങ്ങിയത് 20% ആദ്യം തന്നെ ഭൂമി-സമ്പാദ്യ ലക്ഷ്യങ്ങൾക്കായി മാറ്റിവെക്കുക; ${yearRangeStr(1)}–${yearRangeStr(3)} വർഷങ്ങളിൽ വലിയ ആസ്തി നേട്ടം ഉണ്ടാകും.`,
        en: `Think of mountain rainwater: rushing down an open ditch disappears fast, yet captured behind a simple stone reservoir wall it irrigates an entire estate. Avoid emotional lending, cosigning loans, or impulse upgrades; ring-fence the first 20% of income or gifts on arrival — especially between ${yearRangeStr(1)} and ${yearRangeStr(3)}, real estate, home improvements, or asset consolidation align strongly.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಹಣ ಉಳಿಸುವ ಮತ್ತು ಆಸ್ತಿ ಬೆಳೆಸುವ ಸರಳ ಸೂತ್ರ ${name}ರವರ ಮನಸ್ಸಿಗೆ ಹಿಡಿಸಿತು.`,
        mr: `संपत्ती सुरक्षित ठेवण्याचे व्यावहारिक सूत्र ${name} यांना पटले.`,
        hi: `धन को स्थायी आस्ति में बदलने का नियम ${name} ने अच्छी तरह समझ लिया।`,
        te: `సంపదను ఆస్తిగా మార్చే సరళ సూత్రం ${name}కు బాగా నచ్చింది.`,
        ta: `செல்வத்தைச் சொத்தாக மாற்றும் எளிய சூத்திரம் ${name} மனதில் பதிந்தது.`,
        ml: `പണം ഉറപ്പുള്ള ആസ്തിയാക്കി മാറ്റുന്ന രീതി ${name} നന്നായി ഗ്രഹിച്ചു.`,
        en: `${name} sees the exact wealth-to-Asthi discipline needed.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ನಿಜ ಪಂಡಿತರೇ, ಕೈಯಲ್ಲಿ ಇಟ್ಟ ಹಣಕ್ಕಿಂತ ಆಸ್ತಿ ಹಾಗೂ ನಿಶ್ಚಿತ ಉಳಿತಾಯದಲ್ಲೇ ಬೆಳವಣಿಗೆ ಇದೆ ಎಂಬುದು ನನಗೆ ಅರ್ಥವಾಯಿತು. ಈಗ ನನ್ನ ಸಂಬಂಧಗಳು ಹಾಗೂ ದಾಂಪತ್ಯ ಜೀವನದ ಬಗ್ಗೆ ತಿಳಿಸಿ.`,
        mr: `बरोबर गुरुजी, आता खर्चाचे गळतीचे मार्ग बंद करून आस्ती वाढवण्यावर लक्ष देईन. आता कृपया माझे नातेसंबंध आणि वैवाहिक/सहकारी जीवनाबद्दल सांगा.`,
        hi: `बिल्कुल सही गुरुजी, अब बचत और स्थायी आस्ति पर पूरा ध्यान रखूँगा। अब कृपया मेरे संबंध, मित्रता एवं विवाह/साझेदारी (७वें भाव) के विषय में बताइए।`,
        te: `నిజమే గురువుగారూ, ఆదాయం వచ్చినప్పుడే ఆస్తి వైపు దృష్టి పెడతాను. ఇప్పుడు నా వివాహం లేదా జీవిత భాగస్వామ్యం, స్నేహాల గురించి చెప్పండి.`,
        ta: `உண்மைதான் குருவே, முதலில் சேமித்துப் பின் செலவு செய்யும் பழக்கத்தைக் கடைப்பிடிப்பேன். இப்போது என் திருமணம், துணை மற்றும் உறவுகள் (7-ம் இடம்) பற்றிக் கூறுங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, ഇനി മുതൽ സമ്പാദ്യത്തിനും ആസ്തിക്കും മുൻഗണന നൽകാം. ഇനി എന്റെ ബന്ധങ്ങളെയും പങ്കാളിത്തത്തെയും (7-ാം ഭാവം) കുറിച്ച് പറഞ്ഞുതരൂ.`,
        en: `That reservoir analogy clicks instantly! Now let's open the 7th House chapter on Partnership, Harmony, and Relationship timing.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಲಕ್ಷ್ಮಿ ಮತ್ತು ಭೂದೇವಿ ಅನುಗ್ರಹ ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ನೆಲೆಸಲಿ — ಈಗ ೭ನೇ ಭಾವದ ಸೌಹಾರ್ದ ಬಂಧಗಳ ಕಡೆಗೆ ಸಾಗೋಣ.`,
        mr: `लक्ष्मी कृपा सदैव राहो — आता ७ व्या भावातील स्नेहसंबंध व सहजीवनाचा प्रवास पाहूया.`,
        hi: `माँ लक्ष्मी की कृपा सदा बनी रहे — अब सप्तम भाव के सौहार्द और जीवन-साझेदारी को समझें।`,
        te: `లక్ష్మీ కటాక్షం ఎల్లప్పుడూ కలగాలి — ఇప్పుడు 7వ స్థానం మరియు సంబంధాల గురించి తెలుసుకుందాం.`,
        ta: `திருமகள் அருள் எப்போதும் நிலைக்கட்டும் — இப்போது 7-ம் இடமான உறவு மற்றும் இணக்கத்தைப் பார்ப்போம்.`,
        ml: `ലക്ഷ്മീദേവിയുടെ അനുഗ്രഹം എന്നും ഉണ്ടാകട്ടെ — ഇനി ഏഴാം ഭാവത്തിലെ ബന്ധങ്ങളുടെ അധ്യായത്തിലേക്ക്.`,
        en: `May abundance stay rooted — now we turn to the 7th House of Harmony & Partnership.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 8 — MARRIAGE / PARTNERSHIP / TRUST (7TH HOUSE & VENUS — AGE-SAFE)
    // =========================================================================
    {
      chapterNumber: 8,
      domainTag: isMinor
        ? pick7({ kn: "ಸ್ನೇಹ & ಸಾಮಾಜಿಕ ಬಾಂಧವ್ಯ", mr: "मैत्री व सहकार्य", hi: "मित्रता व सद्भाव", te: "స్నేహం & బంధాలు", ta: "நட்பு & சமூக உறவு", ml: "സൗഹൃദവും സഹകരണവും", en: "Friendship & Trust" }, lang)
        : pick7({ kn: "ವಿವಾಹ & ದಾಂಪತ್ಯ", mr: "विवाह व सहजीवन", hi: "विवाह व जीवनसाथी", te: "వివాహం & దాంపత్యం", ta: "திருமணம் & இல்லறம்", ml: "വിവാഹവും ദാമ്പത്യവും", en: "Marriage & Partnership" }, lang),
      title: isMinor
        ? pick7({
            kn: `೮. ಒಳ್ಳೆಯ ಸ್ನೇಹ, ಸಹಕಾರ & ವಿಶ್ವಾಸ — ೭ನೇ ಭಾವ ಮತ್ತು ಶುಕ್ರ ಬಲ`,
            mr: `८. चांगले मित्र, सहकार्य व विश्वास — ७ वे स्थान व शुक्रबल`,
            hi: `८. सच्ची मित्रता, टीमवर्क व सद्भाव — सप्तम भाव एवं शुक्र बल`,
            te: `8. మంచి స్నేహం, సహకారం & నమ్మకం — 7వ స్థానం & శుక్ర బలం`,
            ta: `8. நல்ல நட்பு, ஒத்துழைப்பு & பண்பு — 7-ம் வீடு & சுக்கிரன்`,
            ml: `8. നല്ല സൗഹൃദവും സഹകരണവും വിശ്വാസവും — 7-ാം ഭാവം`,
            en: `8. True Friendships, Teamwork & Social Trust — The 7th House & Venus`,
          }, lang)
        : pick7({
            kn: `೮. ವಿವಾಹ, ಸಂಗಾತಿ ಸಾಮರಸ್ಯ & ಪಾಲುದಾರಿಕೆ — ಸಪ್ತಮ ಭಾವ ಮತ್ತು ಶುಕ್ರ`,
            mr: `८. विवाह, जोडीदार सुसंवाद व भागीदारी — सप्तम भाव व शुक्र`,
            hi: `८. विवाह, जीवनसाथी सामंजस्य व साझेदारी — सप्तम भाव एवं शुक्र`,
            te: `8. వివాహం, భాగస్వామి సామరస్యం & అనుబంధం — సప్తమ స్థానం & శుక్రుడు`,
            ta: `8. திருமணம், வாழ்க்கைத் துணை ஒற்றுமை — 7-ம் வீடு & சுக்கிரன்`,
            ml: `8. വിവാഹം, ജീവിതപങ്കാളി പൊരുത്തം — ഏഴാം ഭാവവും ശുക്രനും`,
            en: `8. Marriage, Partner Compatibility & Harmony — 7th House & Venus`,
          }, lang),
      actBadge: actLabel(8),
      scene: "golden-gurukula",
      sfxBadgeSpreadA: isMinor
        ? pick7({ kn: "🤝 ಉತ್ತಮ ಸ್ನೇಹ", mr: "🤝 सुदृढ मैत्री", hi: "🤝 सच्ची मित्रता", te: "🤝 మంచి స్నేహం", ta: "🤝 நல்ல நட்பு", ml: "🤝 നല്ല സൗഹൃദം", en: "🤝 True Friends" }, lang)
        : pick7({ kn: "💞 ದಾಂಪತ್ಯ ಸೌಹಾರ್ದ", mr: "💞 सहजीवन सुसंवाद", hi: "💞 जीवनसाथी सौहार्द", te: "💞 దాంపత్య సౌహార్దం", ta: "💞 இல்லற இணக்கம்", ml: "💞 ദാമ്പത്യ ഐക്യം", en: "💞 7th Bond" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🌸 ಶುಕ್ರ ಶಾಂತಿ", mr: "🌸 शुक्र सौख्य", hi: "🌸 शुक्र सौम्यता", te: "🌸 శుక్ర సౌఖ్యం", ta: "🌸 சுக்கிர சுகம்", ml: "🌸 ശുക്ര സൗഖ്യം", en: "🌸 Grace & Balance" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಸಂಗಾತಿ & ಸ್ನೇಹ ಕ್ಷೇತ್ರ", mr: "जोडीदार व मैत्री स्थान", hi: "साझेदारी व मित्र क्षेत्र", te: "భాగస్వామ్య స్థానం", ta: "துணை & நட்பு பகுதி", ml: "പങ്കാളിത്ത മേഖല", en: "Partnerships Area" }, lang), value: `${h7.rashiName} (${h7.lordName} → ${n(h7.lordHouse)})` },
        { label: pick7({ kn: "ಪ್ರೀತಿ & ಸೌಹಾರ್ದ (ಶುಕ್ರ)", mr: "सौहार्द (शुक्र)", hi: "स्नेह व सौहार्द (शुक्र)", te: "అనురాగం (శుక్రుడు)", ta: "அன்பு (சுக்கிரன்)", ml: "സ്നേഹം (ശുക്രൻ)", en: "Warmth (Venus)" }, lang), value: `${n(venPl.house)} • ${venPl.rashi}` },
        { label: pick7({ kn: "ಬಾಂಧವ್ಯ ಸಾಮರಸ್ಯ ಶಕ್ತಿ", mr: "सहकार्य व नाते बळ", hi: "संबंध व सामंजस्य बल", te: "బంధ అనుబంధ బలం", ta: "உறவு இணக்க பலம்", ml: "ബന്ധങ്ങളുടെ ബലം", en: "Harmony Strength" }, lang), value: `${savPartner7} / ${n(40)}` },
      ],
      narratorIntro: pick7({
        kn: isMinor
          ? `೭ನೇ ಮನೆ ಮತ್ತು ಶುಕ್ರ ಗ್ರಹವು ನಮ್ಮ ಜೀವನಕ್ಕೆ ಬರುವ ಸ್ನೇಹಿತರು, ಗುಂಪಿನ ಕೆಲಸ ಮತ್ತು ಸಮಾಜದ ಗೌರವವನ್ನು ತೋರಿಸುತ್ತವೆ. ${name}ರವರ ಸುತ್ತ ಯಾರು ನಿಜವಾದ ಹಿತೈಷಿಗಳು ಎಂಬುದನ್ನು ಈ ಅಧ್ಯಾಯ ತೋರಿಸುತ್ತದೆ.`
          : `೭ನೇ ಮನೆ ಕೇವಲ ಮದುವೆಯ ಪತ್ರವಲ್ಲ; ಅದು ನಮ್ಮ ಬದುಕಿನಲ್ಲಿ ಜೊತೆಗಾರರಾಗಿ ನಿಲ್ಲುವ ಜೀವನಸಂಗಾತಿ, ಪರಸ್ಪರ ಗೌರವ ಮತ್ತು ತಾಳ್ಮೆಯ ಕನ್ನಡಿ.`,
        mr: isMinor
          ? `७ वे स्थान व शुक्र तुमच्या आयुष्यात येणारे चांगले मित्र, सांघिक सहकार्य आणि सामाजिक विश्वास दर्शवतात.`
          : `सप्तम भाव म्हणजे जीवनसाथी, सहजीवनातील समजूतदारपणा आणि दोन मनांमधील सुंदर संवादाचे प्रतीक.`,
        hi: isMinor
          ? `सप्तम भाव और शुक्र देव आपके मित्र-मंडल, सहपाठियों के सहयोग और मधुर व्यवहार की कुंजी हैं।`
          : `सप्तम भाव जीवनसाथी, दांपत्य तालमेल, साझेदारी और आपसी सम्मान का पवित्र दर्पण है।`,
        te: isMinor
          ? `7వ స్థానం మరియు శుక్రుడు మీ జీవితంలో ఉండే మంచి స్నేహితులు, సహకారం మరియు సమాజంలో మీ గౌరవాన్ని సూచిస్తారు.`
          : `7వ స్థానం జీవిత భాగస్వామి, దాంపత్యంలోని పరస్పర గౌరవం మరియు సహకారానికి ప్రతీక.`,
        ta: isMinor
          ? `7-ம் இடமும் சுக்கிரனும் உங்கள் நல்ல நண்பர்கள், குழு ஒத்துழைப்பு மற்றும் பண்பான உறவுகளைக் காட்டுகின்றன.`
          : `7-ம் வீடு என்பது வாழ்க்கைத் துணை, இல்லற ஒற்றுமை மற்றும் இரு மனங்களுக்கிடையேயான அன்பின் கண்ணாடி.`,
        ml: isMinor
          ? `7-ാം ഭാവവും ശുക്രനും നിങ്ങളുടെ ജീവിതത്തിലെ നല്ല സുഹൃത്തുക്കളെയും കൂട്ടായ പ്രവർത്തനങ്ങളെയും പ്രതിനിധീകരിക്കുന്നു.`
          : `ഏഴാം ഭാവം ജീവിതപങ്കാളിയെയും ദാമ്പത്യ ഐക്യത്തെയും പരസ്പര ബഹുമാനത്തെയും കാട്ടുന്ന കണ്ണാടിയാണ്.`,
        en: isMinor
          ? `House 7 and Venus shape the friends you attract, teamwork in school and activities, and how warmly people trust you.`
          : `The 7th House and Venus mirror life partnership — how two very different temperaments learn to respect, calm, and uplift each other.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: isMinor
          ? `ಗುರುಗಳೇ, ಶಾಲೆ-ಕಾಲೇಜು ಮತ್ತು ಸುತ್ತಮುತ್ತ ನನಗೆ ಎಂತಹ ಸ್ನೇಹಿತರು ಸಿಗುತ್ತಾರೆ? ನಾನು ಜನರೊಂದಿಗೆ ಬೆರೆಯುವಾಗ ಯಾವ ಗುಣ ಬೆಳೆಸಿಕೊಳ್ಳಬೇಕು?`
          : isMarried
          ? `ಪಂಡಿತರೇ, ನನ್ನ ದಾಂಪತ್ಯ ಜೀವನ, ಸಂಗಾತಿಯೊಂದಿಗೆ ಭಾವನಾತ್ಮಕ ಹೊಂದಾಣಿಕೆ ಮತ್ತು ಸಣ್ಣ ವಾದ-ವಿವಾದಗಳನ್ನು ತಪ್ಪಿಸಿ ಪ್ರೀತಿ ಹೆಚ್ಚಿಸಿಕೊಳ್ಳುವ ಬಗೆ ಹೇಗಿದೆ?`
          : `ಗುರುಗಳೇ, ನನ್ನ ವಿವಾಹ ಯೋಗ, ಸಂಗಾತಿಯ ಸ್ವಭಾವ ಮತ್ತು ಶುಭ ಸಮಯ ಯಾವಾಗ ಅನುಕೂಲಕರವಾಗಿದೆ ಎಂಬುದನ್ನು ನನ್ನ ಕುಂಡಲಿಯಂತೆ ವಿವರಿಸಿ.`,
        mr: isMinor
          ? `पंडितजी, मला कसे मित्र मिळतील आणि इतरांशी वागताना कोणती समजूतदारपणा ठेवावी?`
          : isMarried
          ? `पंडितजी, माझे वैवाहिक जीवन, जोडीदारासोबतचा संवाद आणि नात्यात अधिक गोडवा आणण्यासाठी कोणती दक्षता घ्यावी?`
          : `पंडितजी, माझ्या विवाहाचा शुभ काळ, भावी जोडीदाराचा स्वभाव आणि सुसंगतीबद्दल कुंडली काय सांगते?`,
        hi: isMinor
          ? `पंडितजी, मेरे मित्र कैसे होंगे और पढ़ाई-खेल के साथियों में सही मित्र चुनने के लिए क्या ध्यान रखूँ?`
          : isMarried
          ? `पंडितजी, मेरे दांपत्य जीवन, जीवनसाथी के साथ तालमेल और छोटे मतभेदों को प्यार में बदलने का उपाय मेरी कुंडली के अनुसार बताइए।`
          : `पंडितजी, मेरे विवाह का शुभ समय, जीवनसाथी का स्वभाव और साझेदारी की सफलता के बारे में कुंडली क्या दर्शाती है?`,
        te: isMinor
          ? `గురువుగారూ, నాకు ఎలాంటి స్నేహితులు వస్తారు మరియు వారితో ఎలా మెలగాలో చెప్పండి.`
          : isMarried
          ? `గురువుగారూ, నా దాంపత్య జీవితం, భాగస్వామితో అనుబంధం మరియు చిన్న అభిప్రాయ భేదాలను ఎలా సామరస్యంగా మార్చుకోవాలో చెప్పండి.`
          : `గురువుగారూ, నా వివాహ యోగం, కాబోయే భాగస్వామి స్వభావం మరియు శుభ సమయం ఎప్పుడు అనుకూలంగా ఉందో వివరించండి.`,
        ta: isMinor
          ? `குருவே, என் நண்பர்கள் எப்படிப்பட்டவர்கள் மற்றும் அவர்களோடு பழகும்போது நான் கவனிக்க வேண்டியது என்ன?`
          : isMarried
          ? `குருவே, என் இல்லற வாழ்க்கை, வாழ்க்கைத் துணையுடனான புரிதல் மற்றும் அன்பை வளர்க்கும் வழி பற்றிச் சொல்லுங்கள்.`
          : `குருவே, என் திருமண யோகம், துணைவரின் குணம் மற்றும் சுப நேரம் எப்போது கைகூடும் என்பதை விளக்குங்கள்.`,
        ml: isMinor
          ? `പണ്ഡിറ്റ്, എനിക്ക് എങ്ങനെയുള്ള സുഹൃത്തുക്കളെ ലഭിക്കും? സൗഹൃദങ്ങളിൽ എന്താണ് ശ്രദ്ധിക്കേണ്ടത്?`
          : isMarried
          ? `പണ്ഡിറ്റ്, എന്റെ ദാമ്പത്യ ജീവിതവും പങ്കാളിയുമായുള്ള പൊരുത്തവും ഐക്യവും എങ്ങനെ കൂടുതൽ ശക്തമാക്കാം?`
          : `പണ്ഡിറ്റ്, എന്റെ വിവാഹ യോഗം, പങ്കാളിയുടെ സ്വഭാവം, ശുഭസമയം എന്നിവയെക്കുറിച്ച് ജാതകം എന്താണ് പറയുന്നത്?`,
        en: isMinor
          ? `Pandit, what kind of friends will stand by me as I grow up, and what social strength should I nurture?`
          : isMarried
          ? `Pandit, how do my 7th House and Venus reflect compatibility with my spouse, and how can we keep harmony glowing?`
          : `Pandit, what do my 7th House and Venus indicate about marriage timing, partner qualities, and lasting harmony?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಸಂಗಾತಿ-ಸ್ನೇಹ ಕ್ಷೇತ್ರ ${h7.rashiName}; ನಾಯಕ ${h7.lordName} ${n(h7.lordHouse)}ರಲ್ಲಿ ಹಾಗೂ ಶುಕ್ರ ${n(venPl.house)}ರಲ್ಲಿ (${venPl.rashi}) ಇದ್ದು ೪೦ರಲ್ಲಿ ${savPartner7} ಸಾಮರಸ್ಯ ಬಲ ಹೊಂದಿದ್ದಾರೆ.`,
        mr: `सहजीवन स्थान ${h7.rashiName}; स्वामी ${h7.lordName} ${n(h7.lordHouse)} व्या भावात व शुक्र ${n(venPl.house)} व्या भावात (${venPl.rashi}) असून ४० पैकी ${savPartner7} सुसंवाद बळ आहे.`,
        hi: `साझेदारी क्षेत्र ${h7.rashiName}; इसके स्वामी ${h7.lordName} ${n(h7.lordHouse)}वें भाव में तथा शुक्र ${n(venPl.house)}वें भाव (${venPl.rashi}) में हैं; सामंजस्य बल ४० में ${savPartner7} है।`,
        te: `బంధ స్థానం ${h7.rashiName}; అధిపతి ${h7.lordName} ${n(h7.lordHouse)}వ ఇంట్లో, శుక్రుడు ${n(venPl.house)}వ స్థానంలో (${venPl.rashi}) ఉన్నారు (సహకార బలం ${savPartner7}/${n(40)}).`,
        ta: `உறவுப் பகுதி ${h7.rashiName}; அதிபதி ${h7.lordName} ${n(h7.lordHouse)}-ல், சுக்கிரன் ${n(venPl.house)}-ல் (${venPl.rashi}) அமர்ந்துள்ளனர் (இணக்க பலம் ${savPartner7}/${n(40)}).`,
        ml: `പങ്കാളിത്ത മേഖല ${h7.rashiName}; അധിപൻ ${h7.lordName} ${n(h7.lordHouse)}-ൽ, ശുക്രൻ ${n(venPl.house)}-ൽ (${venPl.rashi}) നിൽക്കുന്നു (ഐക്യബലം ${savPartner7}/${n(40)}).`,
        en: `Your Partnership sign is ${h7.rashiName} (led by ${h7.lordName}), paired with Venus in ${venPl.rashi} and a ${savPartner7}/${n(40)} Harmony Strength score.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: isMinor
            ? `${name}, ನಿಮ್ಮ ೭ನೇ ಭಾವದ ಅಧಿಪತಿ ${h7.lordName} ${n(h7.lordHouse)}ನೇ ಭಾವದಲ್ಲಿ ಮತ್ತು ಶುಕ್ರ ${n(venPl.house)}ನೇ ಭಾವದಲ್ಲಿರುವುದರಿಂದ ನೀವು ಹೆಚ್ಚು ಸ್ನೇಹಿತರ ಗುಂಪಿನ ಬದಲು ನಂಬಿಕಸ್ತ, ಬುದ್ಧಿವಂತ ಒಂದೆರಡು ಸ್ನೇಹಿತರನ್ನು ಆರಿಸಿಕೊಳ್ಳುತ್ತೀರಿ. ಸೌಜನ್ಯ ಮತ್ತು ಇತರರ ಮಾತನ್ನು ಗೌರವದಿಂದ ಕೇಳುವ ಗುಣ ನಿಮ್ಮನ್ನು ತರಗತಿ ಮತ್ತು ಸ್ನೇಹವಲಯದಲ್ಲಿ ಎಲ್ಲರಿಗೂ ಪ್ರಿಯರನ್ನಾಗಿ ಮಾಡುತ್ತದೆ.`
            : `${name}, ನಿಮ್ಮ ೭ನೇ ಭಾವದ ಅಧಿಪತಿ ${h7.lordName} ${n(h7.lordHouse)}ನೇ ಮನೆಯಲ್ಲಿ (${h7.lordRashi}) ಮತ್ತು ಶುಕ್ರ ${n(venPl.house)}ನೇ ಮನೆಯಲ್ಲಿ (${venPl.rashi}) ಕುಳಿತಿರುವುದರಿಂದ ನಿಮ್ಮ ದಾಂಪತ್ಯ ಅಥವಾ ಸಂಗಾತಿ ಬಂಧವು ಗೌರವ, ಪ್ರಾಯೋಗಿಕ ಜವಾಬ್ದಾರಿ ಮತ್ತು ಬುದ್ಧಿವಂತಿಕೆಯ ಆಧಾರದ ಮೇಲೆ ನಿಲ್ಲುತ್ತದೆ. ${isMarried ? "ಸಂಗಾತಿಯು ನಿಮ್ಮ ವೃತ್ತಿ-ಕುಟುಂಬ ಎರಡಕ್ಕೂ ಸಮತೋಲನದ ಶಕ್ತಿಯಾಗಿರುತ್ತಾರೆ" : "ಮುಂದೆ ಬರುವ ಸಂಗಾತಿಯು ಸ್ವತಂತ್ರ ಆಲೋಚನೆಯ, ಜವಾಬ್ದಾರಿಯುತ ವ್ಯಕ್ತಿತ್ವದವರಾಗಿರುತ್ತಾರೆ"}. ವಿನಯದ ಸಂವಾದದಿಂದ ೭ನೇ ಮನೆ ದೀರ್ಘಕಾಲ ಸುಖ ನೀಡುತ್ತದೆ.`,
          mr: isMinor
            ? `${name}, सप्तमेश ${h7.lordName} ${n(h7.lordHouse)} व्या भावात व शुक्र ${n(venPl.house)} मध्ये असल्याने तुमच्याकडे मोठ्या गर्दीपेक्षा प्रामाणिक व निवडक मित्रांचे वर्तुळ राहते.`
            : `${name}, सप्तमेश ${h7.lordName} ${n(h7.lordHouse)} व्या भावात (${h7.lordRashi}) आणि शुक्र ${n(venPl.house)} व्या भावात (${venPl.rashi}) असल्यामुळे तुमचा सहजीवनाचा पाया समजूतदारपणा आणि परस्पर सन्मानावर उभा आहे. तुमच्यापेक्षा शांत किंवा थोड्या वेगळ्या दृष्टिकोनाचा जोडीदार तुमच्या जीवनात अद्भुत समतोल आणतो; अहंकारापेक्षा संवाद जपल्यास नाते खूपच घट्ट होते.`,
          hi: isMinor
            ? `${name}, सप्तमेश ${h7.lordName} और शुक्र (${n(venPl.house)} भाव) आपको भीड़ के बजाय सच्चे, गुणी और विश्वसनीय मित्र चुनने की समझ देते हैं।`
            : `${name}, आपके सप्तमेश ${h7.lordName} का ${n(h7.lordHouse)}वें भाव (${h7.lordRashi}) में और शुक्र का ${n(venPl.house)}वें भाव (${venPl.rashi}) में होना बताता है कि आपका वैवाहिक व साझेदारी जीवन आपसी सम्मान और व्यावहारिक समझ पर टिका है। जोड़ीदार आपके ही स्वभाव की नकल नहीं बल्कि आपकी कमी पूरी करने वाले पूरक होते हैं — धैर्य और मधुर संवाद से घर स्वर्ग जैसा खिलता है।`,
          te: isMinor
            ? `${name}, 7వ అధిపతి ${h7.lordName} మరియు శుక్రుడు మీకు గుంపుల కంటే నమ్మకమైన, బుద్ధిమంతులైన మంచి స్నేహితులను ఇస్తారు.`
            : `${name}, మీ 7వ స్థానాధిపతి ${h7.lordName} ${n(h7.lordHouse)}వ ఇంట్లో (${h7.lordRashi}) మరియు శుక్రుడు ${n(venPl.house)}వ స్థానంలో (${venPl.rashi}) ఉండటం వల్ల మీ భాగస్వామ్య బంధం పరస్పర గౌరవం, అవగాహనపై నిలుస్తుంది. ఇద్దరి ఆలోచనల్లో భిన్నత్వం ఉన్నా ఒకరికొకరు తోడుగా నిలుస్తారు; స్పష్టమైన సంభాషణ బంధాన్ని మరింత మధురంగా మారుస్తుంది.`,
          ta: isMinor
            ? `${name}, 7-ம் அதிபதி ${h7.lordName} மற்றும் சுக்கிரன் உங்களுக்கு கூட்டத்தை விட உண்மையான, நல்லொழுக்கமுள்ள நண்பர்களைத் தருகிறார்கள்.`
            : `${name}, உங்கள் 7-ம் அதிபதி ${h7.lordName} ${n(h7.lordHouse)}-ம் இடத்திலும் (${h7.lordRashi}), சுக்கிரன் ${n(venPl.house)}-ம் வீட்டிலும் (${venPl.rashi}) இருப்பதால் உங்கள் இல்லறம் மரியாதை மற்றும் புரிதலை அடிப்படையாகக் கொண்டது. இருவரின் குணமும் ஒருவரையொருவர் நிறைவு செய்யும் விதத்தில் அமையும்; அன்பான உரையாடல் எப்போதும் பிணைப்பை வலுப்படுத்தும்.`,
          ml: isMinor
            ? `${name}, 7-ാം അധിപൻ ${h7.lordName}-ഉം ശുക്രനും നിങ്ങൾക്ക് ആൾക്കൂട്ടത്തേക്കാൾ വിശ്വസ്തരായ നല്ല സുഹൃത്തുക്കളെ സമ്മാനിക്കുന്നു.`
            : `${name}, ഏഴാം അധിപൻ ${h7.lordName} ${n(h7.lordHouse)}-ാം ഭാവത്തിലും (${h7.lordRashi}) ശുക്രൻ ${n(venPl.house)}-ാം ഭാവത്തിലും (${venPl.rashi}) നിൽക്കുന്നതിനാൽ പരസ്പര ബഹുമാനവും ഉത്തരവാദിത്തവുമാണ് നിങ്ങളുടെ ദാമ്പത്യത്തിന്റെ അടിത്തറ. രണ്ടു വ്യത്യസ്ത സ്വഭാവങ്ങൾ പരസ്പരം പൂരകമായി മാറുന്നു.`,
          en: isMinor
            ? `${name}, 7th lord ${h7.lordName} (House ${n(h7.lordHouse)}) and Venus in House ${n(venPl.house)} mean you value two loyal, genuine friends over a noisy crowd — kindness and fair play win deep trust.`
            : `${name}, with 7th lord ${h7.lordName} in House ${n(h7.lordHouse)} (${h7.lordRashi}) and Venus in House ${n(venPl.house)} (${venPl.rashi}), lasting partnership thrives on mutual respect and complementary strengths rather than identical habits. ${isMarried ? "Shared practical goals strengthen affection." : "Favor character maturity and calm alignment when evaluating future match windows."}`,
        }, lang),
        isMinor ? "" : chapText(14, 210)
      ),
      narratorExampleLead: pick7({
        kn: `ಎರಡು ಬೇರೆ ಬೇರೆ ಸ್ವಭಾವಗಳು ಹೇಗೆ ಒಂದೇ ಸುಂದರ ಸಂಗೀತ ರಚಿಸುತ್ತವೆ ಎಂಬುದನ್ನು ಪಂಡಿತರು ವೀಣೆ ಮತ್ತು ತಬಲದ ಉದಾಹರಣೆಯಿಂದ ತೋರಿಸುತ್ತಾರೆ.`,
        mr: `दोन भिन्न स्वभावांमधून गोड सुसंवाद कसा फुलतो, हे पंडित तबला व सतार या उदाहरणाने दाखवतात.`,
        hi: `दो अलग स्वभाव कैसे सुंदर तालमेल रचते हैं, इसे पंडितजी सितार और तबले के उदाहरण से समझाते हैं।`,
        te: `రెండు భిన్న స్వభావాలు ఎలా ఒకటవుతాయో పండితులు వీణ మరియు మృదంగం ఉదాహరణతో చెబుతున్నారు.`,
        ta: `இரு வேறு குணங்கள் எப்படி இணைந்து இசையாகும் என்பதை பண்டிதர் வீணையும் மிருதங்கமும் கொண்டு விளக்குகிறார்.`,
        ml: `രണ്ടു വ്യത്യസ്ത സ്വഭാവങ്ങൾ എങ്ങനെ ഒന്നാകുന്നുവെന്ന് പണ്ഡിറ്റ് വീണയുടെയും തബലയുടെയും ഉദാഹരണത്തിലൂടെ കാണിക്കുന്നു.`,
        en: `Pandit paints the 7th House lesson using a classical duet of veena and tabla.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: isMinor
          ? `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ಕ್ರೀಡಾಂಗಣದಲ್ಲಿ ಎಲ್ಲರೂ ಕೇವಲ ತಾವೇ ಗೋಲು ಹೊಡೆಯಲು ಓಡಿದರೆ ತಂಡ ಸೋಲುತ್ತದೆ; ಪಾಸ್ ಕೊಟ್ಟು ಜೊತೆಯಾಗಿ ಆಡಿದರೆ ಇಡೀ ತಂಡ ಗೆಲ್ಲುತ್ತದೆ! ಸ್ನೇಹಿತರ ನಡುವೆಯೂ ಸಣ್ಣ ಮನಸ್ತಾಪ ಬಂದಾಗ ಮೌನವಾಗಿ ಕೋಪಿಸಿಕೊಳ್ಳದೆ ಪ್ರೀತಿಯಿಂದ ಮಾತನಾಡುವ ಅಭ್ಯಾಸ ನಿಮ್ಮ ೭ನೇ ಭಾವವನ್ನು ಶಕ್ತಿಶಾಲಿಯಾಗಿಸುತ್ತದೆ.`
          : `ಒಂದು ಸುಂದರ ಉದಾಹರಣೆ ನೋಡಿ: ವೀಣೆ ಮತ್ತು ತಬಲ ಎರಡೂ ಒಂದೇ ಧ್ವನಿ ಮಾಡುವುದಿಲ್ಲ; ವೀಣೆ ಮಧುರ ರಾಗ ನುಡಿಸಿದರೆ ತಬಲ ಅದಕ್ಕೆ ತಕ್ಕ ತಾಳ ಹಿಡಿಯುತ್ತದೆ — ಆ ಭಿನ್ನತೆಯೇ ಸಂಗೀತವಾಗುತ್ತದೆ! ಮನೆಯಲ್ಲಿ ಒಬ್ಬರು ಆತುರಪಟ್ಟಾಗ ಇನ್ನೊಬ್ಬರು ಶಾಂತವಾಗಿ ೧೦ ನಿಮಿಷ ಕೇಳಿಸಿಕೊಂಡರೆ ಶೇ. ೯೦ ರಷ್ಟು ಭಿನ್ನಾಭಿಪ್ರಾಯಗಳು ತಾನಾಗಿಯೇ ಕರಗುತ್ತವೆ; ಶುಕ್ರವಾರದಂದು ಮನೆಯಲ್ಲಿ ಶುದ್ಧ ದೀಪ ಮತ್ತು ವಿನಯದ ಮಾತು ೭ನೇ ಭಾವದ ಸಂತೋಷ ಹೆಚ್ಚಿಸುತ್ತದೆ.`,
        mr: isMinor
          ? `एक उदाहरण घ्या: संघात प्रत्येक खेळाडूने एकट्याने खेळायचे ठरवले तर विजय कठीण होतो; पण योग्य पास देऊन खेळल्यास अख्खा संघ जिंकतो! मित्रांसोबतही मनातले स्पष्ट व गोड बोलण्याची सवय ठेवा.`
          : `एक सुंदर उदाहरण पहा: सतार व तबला एकच नाद काढत नाहीत; एक सूर देते आणि दुसरा अचूक ताल धरतो — तेव्हाच सुंदर संगीत तयार होते! जोडीदाराच्या वेगापेक्षा शांत संवादाला प्राधान्य दिले आणि शुक्रवारी नात्यात एक आभार मानण्याची सवय ठेवली, तर लहान गैरसमज कधीच मोठे होत नाहीत.`,
        hi: isMinor
          ? `एक उदाहरण देखें: खेल के मैदान में यदि सब केवल अकेले गोल करने भागें तो टीम हारती है, पर सही पास देकर साथ खेलें तो जीत पक्की होती है! मित्रों से स्पष्ट और मीठा व्यवहार रखें।`
          : `एक सुंदर उदाहरण देखें: सितार और तबला एक जैसी आवाज नहीं निकालते; सितार मधुर धुन छेड़ता है तो तबला उसे सधा हुआ ताल देता है — इसी पूरकता से दिव्य संगीत बनता है! जीवन में भी जब एक पक्ष चिंतित हो तो दूसरा धैर्य से सुने; शुक्रवार को परस्पर सम्मान व सौम्य वाणी दांपत्य को अखंड मधुर बनाती है।`,
          te: isMinor
          ? `ఒక ఉదాహరణ చూడండి: ఆటలో అందరూ నేనే గెలవాలని కాకుండా ఒకరికొకరు పాస్ ఇస్తూ ఆడితేనే జట్టు గెలుస్తుంది! స్నేహితులతో ఎప్పుడూ నిజాయితీగా ఉండండి.`
          : `ఒక ఉదాహరణ చూడండి: వీణ తీయని రాగం పలికిస్తే మృదంగం దానికి లయను అందిస్తుంది — ఆ రెండింటి కలయికే కచేరీకి అందం! భాగస్వాముల మధ్య చిన్న మాట వచ్చినా వెంటనే స్పందించకుండా పది నిమిషాలు ప్రశాంతంగా వింటే 90 శాతం సమస్యలు ఆవిరవుతాయి; శుక్రవారం సాయంత్రం దీపారాధన, ప్రేమపూర్వక సంభాషణ బంధాన్ని బలపరుస్తాయి.`,
        ta: isMinor
          ? `ஒரு உதாரணம் பாருங்கள்: விளையாட்டில் எல்லோரும் தானே கோல் போட நினைக்காமல் பகிர்ந்து விளையாடினால் தான் அணி வெல்லும்! நண்பர்களிடம் அன்பும் நேர்மையும் காட்டுங்கள்.`
          : `ஒரு உதாரணம் பாருங்கள்: வீணையும் மிருதங்கமும் ஒரே ஓசை எழுப்புவதில்லை; வீணை ராகம் பாட, மிருதங்கம் தாளம் போடும் — அந்த இணைப்பே கச்சேரியின் அழகு! துணையுடன் சிறு கருத்து வேறுபாடு வந்தாலும் கோபத்தைத் தவிர்த்து அன்போடு உரையாடினால், வெள்ளிக்கிழமை சுக்கிர அருள் இல்லறத்தை இனிமையாக்கும்.`,
        ml: isMinor
          ? `ഒരു ഉദാഹരണം കാണൂ: കളിക്കളത്തിൽ എല്ലാവരും സഹകരിച്ചു കളിച്ചാലേ ടീം ജയിക്കുകയുള്ളൂ! സുഹൃത്തുക്കളോടുള്ള ആത്മാർത്ഥതയും സത്യസന്ധതയുമാണ് നിങ്ങളുടെ യഥാർത്ഥ ശക്തി.`
          : `ഒരു മനോഹരമായ ഉദാഹരണം കാണൂ: വീണയും തബലയും ഒരേ ശബ്ദമല്ല ഉണ്ടാക്കുന്നത്; വീണ രാഗവും തബല താളവും ചേരുമ്പോഴാണ് മധുരസംഗീതം പിറക്കുന്നത്! പങ്കാളികൾ വ്യത്യസ്തമായി ചിന്തിക്കുമ്പോഴും പരസ്പരം ക്ഷമയോടെ കേൾക്കാൻ തയ്യാറായാൽ ദാമ്പത്യത്തിൽ എന്നും സന്തോഷം നിറയും.`,
        en: isMinor
          ? `Picture a cricket or football team: when everyone passes cleanly instead of hogging the ball, the whole squad wins! Choosing honest, encouraging friends and resolving small misunderstandings openly builds a strong 7th House.`
          : `Picture a classical duet: the veena plays melody while the tabla holds rhythm — neither copies the other, yet together they create magic! In relationships, when one person reacts fast, pausing ten minutes to listen with kindness dissolves almost every clash. Friday warmth and mutual gratitude unlock 7th-House harmony.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಪರಸ್ಪರ ಪೂರಕತೆಯ ಸತ್ಯವು ${name}ರವರ ಹೃದಯವನ್ನು ಸ್ಪರ್ಶಿಸಿತು.`,
        mr: `पूरक सहजीवनाचे हे गमक ${name} यांना मनापासून भावले.`,
        hi: `एक-दूसरे के पूरक बनने का यह सुंदर संदेश ${name} के मन को छू गया।`,
        te: `ఒకరికొకరు తోడుగా నిలిచే ఈ అందమైన తత్వం ${name} మనసును తాకింది.`,
        ta: `ஒருவரையொருவர் நிறைவு செய்யும் உண்மை ${name} மனதைத் தொட்டது.`,
        ml: `പരസ്പരം പൂരകമാകുന്ന ബന്ധത്തിന്റെ ഭംഗി ${name} ഹൃദയത്തിൽ സ്വീകരിച്ചു.`,
        en: `The veena-and-tabla lesson touches ${name} deeply.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ನಿಜವಾಗಿಯೂ ಒಬ್ಬರಿಗೊಬ್ಬರು ಪೂರಕವಾಗಿರುವುದೇ ನಿಜವಾದ ಬಾಂಧವ್ಯ. ಈಗ ಮಕ್ಕಳು, ಇಡೀ ಕುಟುಂಬ ಮತ್ತು ಮನೆಯಲ್ಲಿ ನಡೆಯುವ ಶುಭ ಸಮಾರಂಭಗಳ (Functions) ಬಗ್ಗೆ ತಿಳಿಯೋಣ.`,
        mr: `खरेच एकमेकांना समजून घेणे हाच सुखाचा मंत्र आहे. आता मुले, संपूर्ण कुटुंब आणि घरच्या शुभ कार्यांबद्दल (Functions) सांगा.`,
        hi: `बिल्कुल सच है — एक-दूसरे को पूरा करना ही सच्चा साथ है। अब कृपया संतान, पूरे परिवार और घर के मांगलिक उत्सवों (Functions) के बारे में बताइए।`,
        te: `నిజమే గురువుగారూ, ఒకరిని ఒకరు అర్థం చేసుకోవడమే అసలైన బలం. ఇప్పుడు పిల్లలు, కుటుంబ ఐక్యత మరియు ఇంట్లో జరిగే శుభకార్యాల గురించి చెప్పండి.`,
        ta: `மிகச் சரி குருவே, புரிதலும் விட்டுக்கொடுத்தலுமே உறவின் பலம். இப்போது குழந்தைகள், குடும்ப ஒற்றுமை மற்றும் வீட்டு சுப நிகழ்ச்சிகள் பற்றிக் கூறுங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, പരസ്പര ബഹുമാനമാണ് എല്ലാ ബന്ധങ്ങളുടെയും അടിസ്ഥാനം. ഇനി കുട്ടികൾ, കുടുംബം, ശുഭകാര്യങ്ങൾ എന്നിവയെക്കുറിച്ച് പറഞ്ഞുതരൂ.`,
        en: `Complementary balance makes everything clearer. Now what does the chart say about Children, Whole Family Harmony, and Family Celebrations / Functions?`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಸೌಹಾರ್ದ ಬಾಂಧವ್ಯ ನಿಮ್ಮ ಬಾಳಿನಲ್ಲಿ ಹೂವರಳಿಸಲಿ — ಈಗ ೫ನೇ ಭಾವದ ಸಂತಾನ, ಕುಟುಂಬ ಹಾಗೂ ಮಂಗಳ ಕಾರ್ಯಗಳ ಪುಟಕ್ಕೆ ಬರೋಣ.`,
        mr: `स्नेहसंबंध सदा बहरलेले राहोत — आता संतान, कुटुंब आणि शुभ समारंभांचा ९ वा अध्याय पाहूया.`,
        hi: `सौहार्द सदा महकता रहे — आइए अब संतान, संपूर्ण परिवार एवं शुभ समारोहों का ९वाँ अध्याय देखें।`,
        te: `మంచి అనుబంధాలు ఎల్లప్పుడూ వర్ధిల్లాలి — ఇప్పుడు సంతానం, కుటుంబం మరియు శుభకార్యాల 9వ అధ్యాయం చూద్దాం.`,
        ta: `நல்லுறவுகள் என்றும் மலரட்டும் — இப்போது குழந்தைகள், குடும்ப ஒற்றுமை மற்றும் சுப நிகழ்ச்சிகளைப் பார்ப்போம்.`,
        ml: `നല്ല ബന്ധങ്ങൾ എന്നും പൂത്തുലയട്ടെ — ഇനി മക്കൾ, കുടുംബം, മംഗളകർമ്മങ്ങൾ എന്നിവയുടെ ഒൻപതാം അധ്യായത്തിലേക്ക്.`,
        en: `May harmony flourish — now we enter Chapter 9: Children, Extended Family & Joyful Ceremonies.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 9 — CHILDREN, FAMILY INTERLOCKING & FUNCTIONS/CEREMONIES
    // =========================================================================
    {
      chapterNumber: 9,
      domainTag: pick7({ kn: "ಮಕ್ಕಳು, ಕುಟುಂಬ & ಶುಭ ಸಮಾರಂಭ", mr: "मुले, कुटुंब व शुभ कार्ये", hi: "संतान, परिवार व मांगलिक उत्सव", te: "పిల్లలు, కుటుంబం & శుభకార్యాలు", ta: "குழந்தைகள், குடும்பம் & சுப நிகழ்வு", ml: "മക്കൾ, കുടുംബം & മംഗളകർമ്മങ്ങൾ", en: "Children, Family & Functions" }, lang),
      title: isMinor
        ? pick7({
            kn: `೯. ಕುಟುಂಬ ಬಾಂಧವ್ಯ, ಪ್ರತಿಭೆ & ಮನೆಯ ಸಂಭ್ರಮಗಳು (Functions)`,
            mr: `९. कुटुंब स्नेह, कलागुण व घरातील शुभ सोहळे`,
            hi: `९. परिवार का स्नेह, सृजनशीलता व घर के मांगलिक उत्सव`,
            te: `9. కుటుంబ అనుబంధం, ప్రతిభ & ఇంటి శుభకార్యాలు`,
            ta: `9. குடும்ப அன்பு, தனித்திறன் & இல்ல சுப விழாக்கள்`,
            ml: `9. കുടുംബ സ്നേഹം, സർഗ്ഗാത്മകത & വീട്ടിലെ വിശേഷങ്ങൾ`,
            en: `9. Family Bonds, Creative Gifts & Household Celebrations`,
          }, lang)
        : pick7({
            kn: `೯. ಸಂತಾನ ಸೌಭಾಗ್ಯ, ಕುಟುಂಬ ಒಗ್ಗಟ್ಟು & ಮಂಗಳ ಸಮಾರಂಭಗಳು (Functions)`,
            mr: `९. संतती सौख्य, संपूर्ण कुटुंब व मंगल समारंभ (Functions)`,
            hi: `९. संतान सुख, संपूर्ण परिवार एवं मांगलिक उत्सव (Functions)`,
            te: `9. సంతాన సౌభాగ్యం, కుటుంబ ఐక్యత & మంగళ వేడుకలు`,
            ta: `9. பிள்ளைகள் நலம், குடும்ப ஒற்றுமை & சுப விழாக்கள்`,
            ml: `9. സന്താന സൗഭാഗ്യം, കുടുംബൈക്യം & ശുഭകർമ്മങ്ങൾ`,
            en: `9. Children, Extended Family Interlocking & Joyful Functions`,
          }, lang),
      actBadge: actLabel(9),
      scene: "auspicious-sun",
      sfxBadgeSpreadA: pick7({ kn: "👨‍👩‍👧‍👦 ಕುಟುಂಬ ಜ್ಯೋತಿ", mr: "👨‍👩‍👧‍👦 कुटुंब ऐक्य", hi: "👨‍👩‍👧‍👦 परिवार सूत्र", te: "👨‍👩‍👧‍👦 కుటుంబ జ్యోతి", ta: "👨‍👩‍👧‍👦 குடும்ப ஒளி", ml: "👨‍👩‍👧‍👦 കുടുംബൈക്യം", en: "👨‍👩‍👧‍👦 Family Bond" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🎊 ಶುಭ ಸಮಾರಂಭ", mr: "🎊 मंगल सोहळे", hi: "🎊 मांगलिक उत्सव", te: "🎊 శుభ వేడుకలు", ta: "🎊 சுப விழாக்கள்", ml: "🎊 ശുഭവിശേഷങ്ങൾ", en: "🎊 Sacred Functions" }, lang),
      astroFacts: [
        { label: pick7({ kn: "೫ನೇ (ಸಂತಾನ/ಪ್ರತಿಭೆ)", mr: "५ वे (संतती/कला)", hi: "५वाँ (संतान/सृजन)", te: "5వ (సంతానం)", ta: "5-ம் இடம்", ml: "5-ാം ഭാവം", en: "5th House" }, lang), value: `${h5.rashiName} (${h5.lordName} → ${n(h5.lordHouse)})` },
        { label: pick7({ kn: "ಕುಟುಂಬ (೨ನೇ)", mr: "कुटुंब (२)", hi: "कुटुंब (२)", te: "కుటుంబ (2)", ta: "குடும்பம் (2)", ml: "കുടുംബം (2)", en: "2nd Family" }, lang), value: `${h2.rashiName} • ${h2.occupantsText}` },
        { label: pick7({ kn: "ಶುಭ ಕಾರ್ಯ ಕಾಲ", mr: "शुभ कार्य काळ", hi: "मांगलिक समय", te: "శుభకార్య సమయం", ta: "சுப நிகழ்வு", ml: "ശുഭസമയം", en: "Ceremony Window" }, lang), value: muhurtaLead.slice(0, 42) },
      ],
      narratorIntro: pick7({
        kn: `ಭಾರತೀಯ ಕುಟುಂಬದಲ್ಲಿ ಒಬ್ಬರ ಗ್ರಹಸ್ಥಿತಿ ಕೇವಲ ಅವರಿಗೆ ಮಾತ್ರವಲ್ಲ — ತಂದೆ-ತಾಯಿ, ಸಂಗಾತಿ, ಮಕ್ಕಳು ಮತ್ತು ಬಂಧುಗಳ ಸಂತೋಷಕ್ಕೂ ಹಸಿರು ತೋರಣ ಕಟ್ಟುತ್ತದೆ. ಮನೆಯ ಶುಭ ಸಮಾರಂಭಗಳು (Functions) ಮತ್ತು ವಂಶಾಭಿವೃದ್ಧಿ ಇಲ್ಲಿ ತೆರೆದುಕೊಳ್ಳುತ್ತದೆ.`,
        mr: `भारतीय कुटुंबात एका व्यक्तीचे शुभ ग्रह अख्ख्या परिवारासाठी मंगल तोरण बांधतात — आई-वडील, जोडीदार, मुले आणि घरातील आनंदी समारंभांची ही गोष्ट आहे.`,
        hi: `हमारी संस्कृति में एक सदस्य का भाग्य पूरे परिवार — माता-पिता, जीवनसाथी और संतान — के सुख से जुड़ा होता है। घर में बजने वाली मांगलिक शहनाइयों और उत्सवों का यह पावन अध्याय है।`,
        te: `మన కుటుంబ వ్యవస్థలో ఒకరి గ్రహబలం తల్లిదండ్రులు, జీవిత భాగస్వామి, పిల్లలు మరియు ఇంటి శుభకార్యాల ఆనందంతో పెనవేసుకుని ఉంటుంది.`,
        ta: `நம் குடும்ப மரபில் ஒருவரின் சுப பலன் பெற்றோர், துணை, குழந்தைகள் மற்றும் இல்லத்து சுப விழாக்களோடு இணைந்துள்ளது.`,
        ml: `നമ്മുടെ കുടുംബബന്ധങ്ങളിൽ ഒരാളുടെ ഗ്രഹനില മാതാപിതാക്കൾ, പങ്കാളി, മക്കൾ, വീട്ടിലെ മംഗളകർമ്മങ്ങൾ എന്നിവയെല്ലാം ഒന്നിപ്പിക്കുന്നു.`,
        en: `Inside a Hindu household, one person's planets resonate with parents, spouse, children, and joyful family gatherings. Here opens the chronicle of progeny, creative legacy, and upcoming domestic celebrations.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: isMinor
          ? `ಗುರುಗಳೇ, ಮನೆಯಲ್ಲಿ ನಮ್ಮ ಕುಟುಂಬದ ಒಗ್ಗಟ್ಟು, ನನ್ನ ಸೃಜನಶೀಲ ಪ್ರತಿಭೆ ಹಾಗೂ ಮುಂದೆ ಮನೆಯಲ್ಲಿ ಯಾವ ರೀತಿಯ ಶುಭ ಸಮಾರಂಭಗಳು ನಡೆಯಲಿವೆ?`
          : `ಪಂಡಿತರೇ, ನನ್ನ ಮಕ್ಕಳ (ಅಥವಾ ಸಂತಾನ) ಭವಿಷ್ಯ, ಇಡೀ ಕುಟುಂಬದ ಒಗ್ಗಟ್ಟು ಹಾಗೂ ನಮ್ಮ ಮನೆಯಲ್ಲಿ ಶುಭ ಸಮಾರಂಭಗಳು (ಮದುವೆ, ಗೃಹಪ್ರವೇಶ, ಪೂಜೆ, ಹುಟ್ಟುಹಬ್ಬ) ಯಾವಾಗ ಕೂಡಿಬರುತ್ತವೆ?`,
        mr: isMinor
          ? `पंडितजी, आमच्या घरातील ऐक्य, माझे छंद आणि घरात होणारे मंगल कार्यक्रम कसे असतील?`
          : `पंडितजी, माझी मुले (संतती), संपूर्ण परिवाराची एकजूट आणि घरात पूजा, गृहप्रवेश किंवा मंगल समारंभ (Functions) घडण्याचे उत्तम योग कधी आहेत?`,
        hi: isMinor
          ? `पंडितजी, परिवार में आपसी प्रेम, मेरी रचनात्मक कला और घर के मंगल उत्सवों के बारे में क्या संकेत हैं?`
          : `पंडितजी, मेरी संतान की प्रगति, माता-पिता व पूरे परिवार के बीच तालमेल और घर में होने वाले मांगलिक समारोहों (गृहप्रवेश, पूजा, उत्सव) का योग कैसा है?`,
        te: isMinor
          ? `గురువుగారూ, మా కుటుంబ ఐక్యత, నా సృజనాత్మక ప్రతిభ మరియు ఇంట్లో జరిగే వేడుకల గురించి చెప్పండి.`
          : `గురువుగారూ, నా పిల్లల భవిష్యత్తు, తల్లిదండ్రులు-కుటుంబ సభ్యుల మధ్య ఐక్యత మరియు ఇంట్లో జరిగే శుభకార్యాల (ఫంక్షన్లు, వ్రతాలు, గృహప్రవేశం) యోగం ఎలా ఉంది?`,
        ta: isMinor
          ? `குருவே, எங்கள் குடும்ப ஒற்றுமை, என் தனிப்பட்ட திறமைகள் மற்றும் வீட்டு விழாக்கள் பற்றிக் கூறுங்கள்.`
          : `குருவே, என் குழந்தைகளின் வளர்ச்சி, பெற்றோர்-குடும்ப ஒற்றுமை மற்றும் வீட்டில் சுப நிகழ்ச்சிகள் (கிரகப்பிரவேசம், பூஜை, விழாக்கள்) எப்போது நடைபெறும்?`,
        ml: isMinor
          ? `പണ്ഡിറ്റ്, ഞങ്ങളുടെ കുടുംബ ഐക്യം, എന്റെ സർഗ്ഗാത്മക കഴിവുകൾ, വീട്ടിലെ ആഘോഷങ്ങൾ എന്നിവയെക്കുറിച്ച് പറയാമോ?`
          : `പണ്ഡിറ്റ്, മക്കളുടെ പുരോഗതി, മാതാപിതാക്കളും കുടുംബവുമായുള്ള ഐക്യം, വീട്ടിലെ മംഗളകർമ്മങ്ങൾ (ഫംഗ്ഷനുകൾ, പൂജകൾ, ഗൃഹപ്രവേശം) എന്നിവയുടെ യോഗം എങ്ങനെയാണ്?`,
        en: isMinor
          ? `Pandit, what does my chart say about harmony across our whole household, my creative talents, and joyful celebrations at home?`
          : `Pandit, what do the stars reveal for children & progeny, interlocking harmony across parents and family members, and joyful household functions or ceremonies?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `೫ನೇ ಮನೆ ${h5.rashiName} (ಅಧಿಪತಿ ${h5.lordName} ${n(h5.lordHouse)}ರಲ್ಲಿ), ೨ನೇ ಕುಟುಂಬ ಭಾವ ${h2.rashiName} ಮತ್ತು ಗುರುವಿನ ದೃಷ್ಟಿ ಕುಟುಂಬ ಸಮಾರಂಭಗಳಿಗೆ ಹಸಿರು ನಿಶಾನೆ ತೋರುತ್ತಿವೆ.`,
        mr: `५ वे स्थान ${h5.rashiName} (स्वामी ${h5.lordName} ${n(h5.lordHouse)} मध्ये) आणि २ रे कुटुंब स्थान घरातील शुभ कार्यांना व एकजुटीला बळ देत आहेत.`,
        hi: `पंचम भाव ${h5.rashiName} (स्वामी ${h5.lordName} ${n(h5.lordHouse)} में) और द्वितीय कुटुंब भाव परिवार में शुभ उत्सवों की नींव रखते हैं।`,
        te: `5వ స్థానం ${h5.rashiName} (అధిపతి ${h5.lordName} ${n(h5.lordHouse)}లో) మరియు 2వ కుటుంబ స్థానం ఇంటి వేడుకలకు శుభసూచన ఇస్తున్నాయి.`,
        ta: `5-ம் வீடு ${h5.rashiName} (அதிபதி ${h5.lordName} ${n(h5.lordHouse)}-ல்) மற்றும் 2-ம் குடும்ப ஸ்தானம் சுப விழாக்களுக்கு அருள் செய்கின்றன.`,
        ml: `5-ാം ഭാവം ${h5.rashiName} (അധിപൻ ${h5.lordName} ${n(h5.lordHouse)}-ൽ) കുടുംബ ഐക്യത്തിനും ശുഭകർമ്മങ്ങൾക്കും അനുകൂലമാണ്.`,
        en: `5th House (${h5.rashiName}, lord ${h5.lordName} in House ${n(h5.lordHouse)}) interlocks with House 2 to bless family milestones and upcoming celebrations.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: isMinor
            ? `${name}, ನಿಮ್ಮ ೫ನೇ ಮನೆ ${h5.rashiName} ಮತ್ತು ೨ನೇ ಕುಟುಂಬ ಭಾವ ನಿಮ್ಮನ್ನು ಇಡೀ ಕುಟುಂಬದ ಆನಂದದ ಕೇಂದ್ರವನ್ನಾಗಿ ಮಾಡಿದೆ. ನಿಮ್ಮ ಜಾತಕದ ಶುಭ ಕಂಪನದಿಂದ ತಂದೆ-ತಾಯಿ, ಸಹೋದರ-ಸಹೋದರಿಯರ ನಡುವೆ ಹಬ್ಬ-ಹರಿದಿನ, ಪುಣ್ಯಪೂಜೆ ಹಾಗೂ ಮನಸ್ಸಿಗೆ ಮುದ ನೀಡುವ ಕುಟುಂಬ ಸಮಾರಂಭಗಳು ಮೇಲಿಂದ ಮೇಲೆ ಜರುಗುತ್ತವೆ.`
            : `${name}, ನಿಮ್ಮ ಸಂತಾನ ಮತ್ತು ಪೂರ್ವಪುಣ್ಯ ಸ್ಥಾನವಾದ ೫ನೇ ಮನೆಯ ಅಧಿಪತಿ ${h5.lordName} ${n(h5.lordHouse)}ನೇ ಭಾವದಲ್ಲಿರುವುದು ಹಾಗೂ ಜ್ಞಾನಕಾರಕ ಗುರು ${n(jupPl.house)}ನೇ ಮನೆಯಲ್ಲಿರುವುದು ನಿಮಗೆ ಮಕ್ಕಳಲ್ಲಿ ಬುದ್ಧಿವಂತಿಕೆ, ಸಂಸ್ಕಾರ ಮತ್ತು ಕುಟುಂಬದ ಗೌರವ ಬೆಳೆಯುತ್ತದೆ ಎಂದು ತೋರಿಸುತ್ತದೆ. ಕುಟುಂಬದ ಹಿರಿಯರು, ಮಕ್ಕಳು ಮತ್ತು ಬಂಧುಗಳ ನಡುವಿನ ಬಾಂಧವ್ಯವು ಬರುವ ಗುರು ಗೋಚಾರದ ಜೊತೆಗೂಡಿ ಮನೆಯಲ್ಲಿ ಹಬ್ಬ-ಹರಿದಿನ, ನಾಮಕರಣ, ಉಪನಯನ, ಗೃಹಪ್ರವೇಶ ಅಥವಾ ವಾರ್ಷಿಕ ಪೂಜೆಯಂತಹ ಮಂಗಳ ಸಮಾರಂಭಗಳನ್ನು ತರುತ್ತಿದೆ.`,
          mr: isMinor
            ? `${name}, तुमचे ५ वे स्थान (${h5.rashiName}) तुम्हाला घरातील आनंदाचे केंद्र बनवते; कुटुंबात सण-समारंभ व सांस्कृतिक कार्यक्रमांचा उत्साह राहील.`
            : `${name}, पंचमेश ${h5.lordName} ${n(h5.lordHouse)} व्या भावात व गुरू ${n(jupPl.house)} व्या भावात असल्यामुळे तुमच्या मुलांमध्ये (संतती) संस्कार, चातुर्य व प्रगतीची चमक दिसेल. आई-वडील, जोडीदार व संपूर्ण परिवाराच्या कुंडलीतील परस्पर संरक्षणामुळे घरात सण-समारंभ, पूजा, वास्तू किंवा शुभ कार्याचे मंगल वातावरण नक्कीच जुळून येईल.`,
          hi: isMinor
            ? `${name}, आपका पंचम भाव (${h5.rashiName}) परिवार में खुशी और आपकी रचनात्मक प्रतिभा को निखारता है; घर में मांगलिक उत्सव बनते रहेंगे।`
            : `${name}, पंचमेश ${h5.lordName} के ${n(h5.lordHouse)}वें भाव में होने और गुरु के ${n(jupPl.house)}वें भाव में बैठने से आपकी संतान में विवेक, अच्छे संस्कार और स्वावलंबन विकसित होते हैं। माता-पिता से लेकर बच्चों तक पूरे परिवार की कुंडलियाँ एक-दूसरे का कवच बनती हैं — घर में पूजा, हवन, गृहप्रवेश या हर्षोल्लास के पारिवारिक समारोहों (Functions) के सुंदर योग बन रहे हैं।`,
          te: isMinor
            ? `${name}, మీ 5వ స్థానం (${h5.rashiName}) మిమ్మల్ని కుటుంబ సంతోషానికి కేంద్రంగా ఉంచుతుంది; ఇంట్లో శుభ వేడుకలు కలుగుతాయి.`
            : `${name}, పంచమాధిపతి ${h5.lordName} ${n(h5.lordHouse)}వ ఇంట్లో ఉండటం, గురుడు ${n(jupPl.house)}వ స్థానంలో ఉండటం వలన మీ పిల్లలలో చురుకుదనం, మంచి సంస్కారం మరియు చదువులో ప్రతిభ ఉంటాయి. తల్లిదండ్రులు, భాగస్వామి, పిల్లల మధ్య పరస్పర శుభదృష్టి వల్ల ఇంట్లో శుభకార్యాలు, వ్రతాలు, గృహప్రవేశం లేదా ఆత్మీయుల వేడుకలు ఆనందంగా జరుగుతాయి.`,
          ta: isMinor
            ? `${name}, உங்கள் 5-ம் இடம் (${h5.rashiName}) உங்களை குடும்ப மகிழ்ச்சியின் மையமாக ஆக்குகிறது; இல்லத்தில் விழாக்கள் சிறப்பாக நடக்கும்.`
            : `${name}, 5-ம் அதிபதி ${h5.lordName} ${n(h5.lordHouse)}-ம் வீட்டிலும் குரு ${n(jupPl.house)}-ம் வீட்டிலும் இருப்பதால் உங்கள் பிள்ளைகளிடம் நல்ல அறிவாற்றலும் பண்பும் வளரும். பெற்றோர், துணை, குழந்தைகள் என முழு குடும்பத்திற்கும் இடையே உள்ள சுப இணைப்பு வீட்டில் சுப விழாக்கள், பூஜைகள் மற்றும் மங்கள நிகழ்வுகளைக் கொண்டு வரும்.`,
          ml: isMinor
            ? `${name}, നിങ്ങളുടെ അഞ്ചാം ഭാവം (${h5.rashiName}) വീട്ടിൽ സന്തോഷവും ആഘോഷങ്ങളും കൊണ്ടുവരുന്നു.`
            : `${name}, അഞ്ചാം അധിപൻ ${h5.lordName} ${n(h5.lordHouse)}-ാം ഭാവത്തിലും വ്യാഴം ${n(jupPl.house)}-ാം ഭാവത്തിലും നിൽക്കുന്നതിനാൽ മക്കളിൽ നല്ല ബുദ്ധിയും സംസ്കാരവും വളരും. മാതാപിതാക്കളും പങ്കാളിയും മക്കളും ഉൾപ്പെടുന്ന കുടുംബത്തിൽ ഗൃഹപ്രവേശം, പൂജകൾ, ശുഭകാര്യങ്ങൾ എന്നിവയ്ക്ക് ശുഭയോഗം തെളിയുന്നു.`,
          en: isMinor
            ? `${name}, your 5th House (${h5.rashiName}) makes you the creative spark of your home, drawing family festivals, talent milestones, and warm gatherings.`
            : `${name}, with 5th lord ${h5.lordName} placed in House ${n(h5.lordHouse)} and Jupiter in House ${n(jupPl.house)}, children and creative legacy flourish with integrity and smart intuition. Across your entire family unit — parents, spouse, and younger generation — supportive planetary interlocking opens auspicious windows for domestic functions, pujas, milestone ceremonies, and shared joyous gatherings.`,
        }, lang),
        chapText(15, 200)
      ),
      narratorExampleLead: pick7({
        kn: `ಕುಟುಂಬದ ಸಂತೋಷ ಮತ್ತು ಸಮಾರಂಭಗಳ ಒಗ್ಗಟ್ಟನ್ನು ಪಂಡಿತರು ಆಲದ ಬೇರು ಮತ್ತು ದೀಪಗಳ ತೋರಣದ ಉದಾಹರಣೆಯಿಂದ ಹೇಳುತ್ತಾರೆ.`,
        mr: `परिवारातील ऐक्य व मंगल उत्सवांची ताकद पंडित एका सुंदर उदाहरणाने दाखवतात.`,
        hi: `परिवार की एकजुटता और उत्सवों की ऊर्जा को पंडितजी दीपों की लड़ी के उदाहरण से समझाते हैं।`,
        te: `కుటుంబ ఐక్యత మరియు శుభకార్యాల ప్రాముఖ్యతను పండితులు ఉదాహరణతో వివరిస్తున్నారు.`,
        ta: `குடும்ப ஒற்றுமை மற்றும் சுப விழாக்களின் பலனை பண்டிதர் விளக்கு வரிசையின் உதாரணத்தால் கூறுகிறார்.`,
        ml: `കുടുംബൈക്യത്തിന്റെയും മംഗളകർമ്മങ്ങളുടെയും പ്രാധാന്യം പണ്ഡിറ്റ് ദീപാലങ്കാരത്തിന്റെ ഉദാഹരണത്തിലൂടെ പറയുന്നു.`,
        en: `Pandit describes family interlocking using the example of brass lamps sharing one flame before a festival.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಸುಂದರ ಉದಾಹರಣೆ ನೋಡಿ: ಒಂದೇ ದೀಪದಿಂದ ಹತ್ತು ಹಣತೆಗಳನ್ನು ಹಚ್ಚಿದಾಗ ಮೊದಲ ದೀಪದ ಬೆಳಕು ಕಡಿಮೆಯಾಗುವುದಿಲ್ಲ — ಇಡೀ ಮನೆಯೇ ಬೆಳಕಿನಿಂದ ತುಂಬುತ್ತದೆ! ಮಕ್ಕಳ ವಿದ್ಯಾಭ್ಯಾಸ ಅಥವಾ ಹಿರಿಯರ ಚಿಕ್ಕ ವಿಚಾರಗಳಲ್ಲಿ ಕೇವಲ ತಪ್ಪು ಹುಡುಕುವ ಬದಲು ತಿಂಗಳಿಗೊಮ್ಮೆ ಎಲ್ಲರೂ ಕುಳಿತು ಭೋಜನ, ಪ್ರಾರ್ಥನೆ ಹಾಗೂ ಸಣ್ಣ ಸಂಭ್ರಮ ಆಚರಿಸುವುದರಿಂದ ಕುಟುಂಬದ ಗ್ರಹ ದೋಷಗಳೂ ತಾನಾಗಿಯೇ ಶಾಂತವಾಗುತ್ತವೆ.`,
        mr: `एक उदाहरण घ्या: एकाच पणतीतून घरातील दहा पणत्या उजळल्या तर प्रकाश कमी होत नाही, उलट संपूर्ण अंगण उजळून निघते! घरातील प्रत्येकाची प्रगती साजरी करा — महिन्यातून एकदा संपूर्ण कुटुंबाने एकत्र जेवण, लहान पूजा किंवा प्रवासाचा आनंद घेतल्यास अनेक लहान ग्रह-ताण आपोआप विरून जातात आणि शुभ कार्ये सुलभपणे पार पडतात.`,
        hi: `एक सजीव उदाहरण देखें: एक दीपक से दस दीपक जलाने पर पहले दीपक का प्रकाश घटता नहीं, बल्कि पूरा घर जगमगा उठता है! परिवार में बच्चों या बड़ों की छोटी कमियां गिनने के बजाय महीने में एक दिन सबको एकत्र कर मिल-जुलकर प्रसाद, भोजन और उत्सव मनाने से पूरे परिवार की सकारात्मक ऊर्जा कई गुना बढ़ जाती है।`,
        te: `ఒక ఉదాహరణ చూడండి: ఒక దీపంతో పది దీపాలు వెలిగించినప్పుడు మొదటి దీపం వెలుగు తగ్గదు — ఇల్లంతా కాంతివంతమవుతుంది! ఇంట్లో పిల్లలు మరియు పెద్దలతో కలిసి నెలకు ఒకసారైనా అందరూ ఒకే చోట భోజనం, దైవ ప్రార్థన మరియు చిన్న ఆనందాలు పంచుకుంటే కుటుంబంలోని అపార్థాలు తొలగి శుభకార్యాలు నిర్విఘ్నంగా జరుగుతాయి.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: ஒரு விளக்கிலிருந்து பத்து விளக்குகளை ஏற்றும்போது ஒளி குறைவதில்லை — இல்லம் முழுவதும் பிரகாசமாகும்! வீட்டில் பெரியவர்கள் முதல் குழந்தைகள் வரை மாதத்திற்கு ஒருமுறையாவது ஒன்றாக அமர்ந்து உணவருந்தி, பிரார்த்தனை செய்து மகிழ்ந்தால் சுப காரியத் தடைகள் அனைத்தும் நீங்கும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: ഒരു വിളക്കിൽ നിന്ന് പത്ത് വിളക്കുകൾ കൊളുത്തുമ്പോൾ വെളിച്ചം കുറയില്ല — വീടാകെ പ്രകാശപൂരിതമാകും! മാസത്തിലൊരിക്കലെങ്കിലും കുടുംബാംഗങ്ങൾ ഒരുമിച്ചിരുന്ന് പ്രാർത്ഥിക്കുകയും സന്തോഷം പങ്കുവെക്കുകയും ചെയ്യുന്നത് വീടിന്റെ ഐശ്വര്യം വർദ്ധിപ്പിക്കും.`,
        en: `Think of lighting a row of festival oil lamps from a single wick: the first flame never dims — instead the whole courtyard glows! Rather than letting busy schedules isolate parents, spouse, and children, scheduling one shared family dinner, puja, or milestone celebration each month naturally harmonizes interlocking family charts.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಮನೆಯ ಎಲ್ಲ ಸದಸ್ಯರ ನಡುವಿನ ಪ್ರೀತಿಯ ಸರಪಳಿ ಎಷ್ಟು ಪವಿತ್ರ ಎಂಬುದು ${name}ರವರ ಕಣ್ಣುಗಳಲ್ಲಿ ಹೊಳೆಯಿತು.`,
        mr: `संपूर्ण कुटुंबाचे हे संरक्षक कवच पाहून ${name} आनंदी झाले.`,
        hi: `परिवार के स्नेह और उत्सवों की शक्ति देखकर ${name} का मन प्रफुल्लित हो गया।`,
        te: `కుటుంబ సభ్యుల మధ్య ఉన్న ఆత్మీయ బంధం విలువను ${name} ఎంతో ఆనందించారు.`,
        ta: `குடும்ப உறவுகளின் ஒற்றுமைப் பலத்தை அறிந்து ${name} மகிழ்ந்தார்.`,
        ml: `കുടുംബാംഗങ്ങൾ തമ്മിലുള്ള ഐക്യത്തിന്റെ ശക്തി ${name} സന്തോഷത്തോടെ മനസ്സിലാക്കി.`,
        en: `${name} feels the collective strength uniting their family circle.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಹೌದು ಪಂಡಿತರೇ, ಮನೆಯವರ ಒಗ್ಗಟ್ಟೇ ದೊಡ್ಡ ಹಬ್ಬ. ಇವೆಲ್ಲವನ್ನೂ ಅನುಭವಿಸಲು ದೇಹ-ಮನಸ್ಸಿನ ಆರೋಗ್ಯ ('ಆರೋಗ್ಯ') ಚೆನ್ನಾಗಿರಬೇಕಲ್ಲವೇ — ಈಗ ಆರೋಗ್ಯ ಭಾವವನ್ನು ನೋಡೋಣ.`,
        mr: `बरोबर गुरुजी, एकत्र येण्याचा आनंद मोठा असतो. आता या साऱ्याचा आनंद घेण्यासाठी आवश्यक असलेल्या 'आरोग्य' स्थानाबद्दल सांगा.`,
        hi: `सही कहा पंडितजी, परिवार का साथ ही सबसे बड़ा उत्सव है। अब कृपया मेरे स्वास्थ्य, ऊर्जा और आरोग्य (छठे व आठवें भाव) के विषय में बताइए।`,
        te: `నిజమే గురువుగారూ, కుటుంబంతో కలిసి ఉండటమే పెద్ద పండుగ. ఇప్పుడు నా ఆరోగ్యం మరియు రోగ నిరోధక శక్తి (ఆరోగ్య స్థానం) గురించి చెప్పండి.`,
        ta: `உண்மைதான் குருவே, குடும்ப ஒற்றுமையே பெரிய செல்வம். இப்போது என் உடல் நலம் மற்றும் ஆரோக்கியம் (6, 8-ம் வீடுகள்) பற்றிக் கூறுங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, കുടുംബൈക്യമാണ് ഏറ്റവും വലിയ ഉത്സവം. ഇനി എന്റെ ആരോഗ്യത്തെക്കുറിച്ചും (6, 8 ഭാവങ്ങൾ) ഊർജ്ജത്തെക്കുറിച്ചും പറഞ്ഞുതരൂ.`,
        en: `Shared warmth makes every celebration richer. To enjoy all of this well, let's examine my Health Shield & Vitality (Aarogya) next!`,
      }, lang),
      panditBlessing: pick7({
        kn: `ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಸದಾ ಶುಭ ಕಾರ್ಯಗಳ ಮಂಗಳ ನಾದ ಕೇಳುತ್ತಿರಲಿ — ಈಗ ದೇಹಬಲ ಮತ್ತು ಆರೋಗ್ಯದ ೧೦ನೇ ಅಧ್ಯಾಯವನ್ನು ತೆರೆಯೋಣ.`,
        mr: `घरात सदैव मंगल कार्ये घडत राहोत — आता आरोग्य व प्राणशक्तीचा १० वा अध्याय पाहूया.`,
        hi: `आपके घर में सदा मंगल उत्सव होते रहें — आइए अब स्वास्थ्य और दीर्घायु (आरोग्य) का १०वाँ अध्याय खोलें।`,
        te: `మీ ఇంట్లో ఎల్లప్పుడూ శుభకార్యాలు వర్ధిల్లాలి — ఇప్పుడు ఆరోగ్యం మరియు ప్రాణశక్తి గురించి 10వ అధ్యాయంలో చూద్దాం.`,
        ta: `உங்கள் இல்லத்தில் சுப நிகழ்வுகள் தொடரட்டும் — இப்போது ஆரோக்கியம் மற்றும் தேக பலம் பற்றிய 10-ம் அத்தியாயத்தைப் பார்ப்போம்.`,
        ml: `നിങ്ങളുടെ വീട്ടിൽ എന്നും മംഗളകർമ്മങ്ങൾ നിറയട്ടെ — ഇനി ആരോഗ്യത്തിന്റെയും ജീവശക്തിയുടെയും പത്താം അധ്യായത്തിലേക്ക്.`,
        en: `May joyous celebrations fill your home — now let us inspect your Aarogya Health Shield in Chapter 10.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 10 — HEALTH, VITALITY & PREVENTIVE SHIELD (AAROGYA: 1, 6, 8)
    // =========================================================================
    {
      chapterNumber: 10,
      domainTag: pick7({ kn: "ಆರೋಗ್ಯ & ದೇಹ ಬಲ (Aarogya)", mr: "आरोग्य व प्राणशक्ती", hi: "स्वास्थ्य व आरोग्य कवच", te: "ఆరోగ్యం & ప్రాణశక్తి", ta: "ஆரோக்கியம் & தேக பலம்", ml: "ആരോഗ്യവും ജീവശക്തിയും", en: "Health & Aarogya" }, lang),
      title: pick7({
        kn: `೧೦. ಆರೋಗ್ಯ ರಕ್ಷಣಾ ಕವಚ — ಲಗ್ನ, ೬-೮ನೇ ಭಾವ ಹಾಗೂ ಪಂಚಭೂತ ಸಮತೋಲನ`,
        mr: `१०. आरोग्य संरक्षण कवच — लग्न, ६-८ वे स्थान व पंचतत्त्व संतुलन`,
        hi: `१०. आरोग्य व जीवन-ऊर्जा कवच — लग्न, ६-८वाँ भाव एवं तत्त्व संतुलन`,
        te: `10. ఆరోగ్య రక్షణ కవచం — లగ్నం, 6-8 స్థానాలు & పంచభూత సమతుల్యత`,
        ta: `10. ஆரோக்கிய பாதுகாப்புக் கவசம் — லக்னம், 6-8 வீடுகள் & பஞ்சபூத சமநிலை`,
        ml: `10. ആരോഗ്യ സംരക്ഷണ കവചം — ലഗ്നം, 6-8 ഭാവങ്ങൾ & പഞ്ചഭൂത സന്തുലിതാവസ്ഥ`,
        en: `10. Health, Longevity & Preventive Aarogya Shield — Houses 1, 6 & 8`,
      }, lang),
      actBadge: actLabel(10),
      scene: "dawn-temple",
      sfxBadgeSpreadA: pick7({ kn: "🛡️ ಆರೋಗ್ಯ ಕವಚ", mr: "🛡️ आरोग्य कवच", hi: "🛡️ आरोग्य कवच", te: "🛡️ ఆరోగ్య కవచం", ta: "🛡️ ஆரோக்கிய கவசம்", ml: "🛡️ ആരോഗ്യ കവചം", en: "🛡️ Health Shield" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🌿 ಪ್ರಾಣಶಕ್ತಿ", mr: "🌿 प्राणशक्ती", hi: "🌿 प्राण-ऊर्जा", te: "🌿 ప్రాణశక్తి", ta: "🌿 உயிர் சக்தி", ml: "🌿 പ്രാണശക്തി", en: "🌿 Vital Rhythm" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ದೇಹದ ಪ್ರಾಣಶಕ್ತಿ", mr: "शारीरिक प्रतिकारशक्ती", hi: "प्राण-शक्ति व स्फूर्ति", te: "శరీర ప్రాణశక్తి", ta: "உடல் உயிர் சக்தி", ml: "ശരീര പ്രതിരോധശക്തി", en: "Vitality Strength" }, lang), value: `${m25Core.lagnaNameLocalized} (${savHealth1}/${n(40)})` },
        { label: pick7({ kn: "ಆರೋಗ್ಯ & ದೈನಂದಿನ ಶಿಸ್ತು", mr: "आरोग्य व दैनंदिन शिस्त", hi: "नित्यचर्या व स्वास्थ्य", te: "ఆరోగ్య క్రమశిక్షణ", ta: "நலன் & தினசரி ஒழுங்கு", ml: "ആരോഗ്യവും ദിനചര്യയും", en: "Routine & Recovery" }, lang), value: `${h6.rashiName} (${h6.lordName} → ${n(h6.lordHouse)})` },
        { label: pick7({ kn: "ದೀರ್ಘಾಯುಷ್ಯ ಬಲ", mr: "दीर्घायुष्य बळ", hi: "दीर्घायु व संतुलन", te: "దీర్ఘాయుష్య బలం", ta: "ஆயுள் பலம்", ml: "ദീർഘായുസ്സ് ബലം", en: "Resilience Reserve" }, lang), value: `${h8.lordName} → ${n(h8.lordHouse)}` },
      ],
      narratorIntro: pick7({
        kn: `ಧರ್ಮ-ಅರ್ಥ-ಕಾಮ-ಮೋಕ್ಷಗಳಿಗೆ ಮೊದಲ ಸಾಧನವೇ ಆರೋಗ್ಯಪೂರ್ಣ ದೇಹ ('ಶರೀರಮಾದ್ಯಂ ಖಲು ಧರ್ಮಸಾಧನಮ್'). ${name}ರವರ ಕುಂಡಲಿಯಲ್ಲಿ ಪ್ರಾಣಶಕ್ತಿ ಹೇಗಿದೆ ಮತ್ತು ದೇಹವು ನಮಗೆ ಯಾವ ಮುನ್ನೆಚ್ಚರಿಕೆ ನೀಡುತ್ತದೆ ನೋಡೋಣ.`,
        mr: `सर्व सुखांचा खरा पाया उत्तम आरोग्य हाच असतो. ${name} यांच्या कुंडलीतील १, ६ आणि ८ वे स्थान व पंचतत्त्व संतुलन काय सांगतात ते पाहूया.`,
        hi: `सभी सुखों और उपलब्धियों की पहली शर्त स्वस्थ शरीर ('शरीरमाद्यं खलु धर्मसाधनम्') है। आइए देखें ${name} के लग्न, षष्ठ-अष्टम भाव और तत्त्व-संतुलन आरोग्य का क्या संदेश देते हैं।`,
        te: `అన్ని సుఖాలకు మూలం ఆరోగ్యమే ('శరీరమాద్యం ఖలు ధర్మసాధనమ్'). ${name} జాతకంలో లగ్నం, 6, 8 స్థానాలు మరియు పంచభూత బలం ఏం చెబుతున్నాయో చూద్దాం.`,
        ta: `அனைத்து நலன்களுக்கும் அடிப்படை ஆரோக்கியமான உடல். ${name} ஜாதகத்தின் லக்னம், 6 மற்றும் 8-ம் வீடுகள் வழங்கும் ஆரோக்கியக் கவசத்தைப் பார்ப்போம்.`,
        ml: `എല്ലാ നേട്ടങ്ങൾക്കും അടിസ്ഥാനം ആരോഗ്യമാണ്. ${name}-ന്റെ ജാതകത്തിലെ ലഗ്നം, 6, 8 ഭാവങ്ങൾ നൽകുന്ന ആരോഗ്യ സൂചനകൾ പരിശോധിക്കാം.`,
        en: `Sound health is the foundation of every dream. Across House 1 (vitality), House 6 (recovery), and House 8 (resilience), ${name}'s body-clock reveals its natural strengths and caution zones.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಪಂಡಿತರೇ, ನನ್ನ ಶಾರೀರಿಕ ಶಕ್ತಿ, ಜೀರ್ಣ-ನಿದ್ರೆ-ಒತ್ತಡದ ಸೂಕ್ಷ್ಮತೆಗಳು ಹಾಗೂ ದೀರ್ಘಕಾಲ ಆರೋಗ್ಯವಾಗಿರಲು ನಾನು ಅನುಸರಿಸಬೇಕಾದ ದೈನಂದಿನ ನಿಯಮಗಳೇನು?`,
        mr: `पंडितजी, माझी शारीरिक ताकद, झोप, पचन आणि ताणतणावाचा शरीरावर होणारा परिणाम लक्षात घेता कोणती नियमित काळजी घ्यायला हवी?`,
        hi: `पंडितजी, मेरी शारीरिक रोग-प्रतिरोधक क्षमता, नींद, पाचन और तनाव का ध्यान रखते हुए दीर्घायु व स्वस्थ रहने के लिए मुझे क्या दिनचर्या अपनानी चाहिए?`,
        te: `గురువుగారూ, నా శారీరక బలం, రోగనిరోధక శక్తి, నిద్ర-ఒత్తిడికి సంబంధించిన జాగ్రత్తలు మరియు ఆరోగ్య రక్షణకు నేను పాటించాల్సిన దినచర్య ఏమిటి?`,
        ta: `பண்டிதரே, என் உடல் வலிமை, நோய் எதிர்ப்பு சக்தி, தூக்கம்-மன அழுத்தத்தில் கவனிக்க வேண்டியவை மற்றும் ஆரோக்கிய தினசரிப் பழக்கம் என்ன?`,
        ml: `പണ്ഡിറ്റ്, എന്റെ ശാരീരിക ശക്തി, പ്രതിരോധശേഷി, ഉറക്കം-സമ്മർദ്ദം എന്നിവയിൽ ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങളും ദിനചര്യയും എന്തെല്ലാമാണ്?`,
        en: `Pandit, what does my chart show about physical stamina, stress sensitivity, digestion or sleep balance, and the daily habits that keep my vitality strong?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಲಗ್ನ ${m25Core.lagnaNameLocalized} (೪೦ರಲ್ಲಿ ${savHealth1} ಬಲ), ಆರೋಗ್ಯ ಪಾಲಕ ${h6.lordName}, ದೀರ್ಘಾಯುಷ್ಯ ನಾಯಕ ${h8.lordName} ಹಾಗೂ ಪ್ರಧಾನ '${m25Core.dominantElement}' ತತ್ವ ಇಲ್ಲಿ ಸಕ್ರಿಯವಾಗಿವೆ.`,
        mr: `लग्न ${m25Core.lagnaNameLocalized} (४० पैकी ${savHealth1} बळ), ६ वे स्वामी ${h6.lordName}, ८ वे स्वामी ${h8.lordName} आणि '${m25Core.dominantElement}' तत्त्व सक्रिय आहे.`,
        hi: `लग्न ${m25Core.lagnaNameLocalized} (४० में से ${savHealth1} बल), स्वास्थ्य स्वामी ${h6.lordName}, आयुष्य स्वामी ${h8.lordName} एवं '${m25Core.dominantElement}' तत्त्व प्रमुख हैं।`,
        te: `లగ్నం ${m25Core.lagnaNameLocalized} (40లో ${savHealth1} బలం), ఆరోగ్య అధిపతి ${h6.lordName}, ఆయుష్షు అధిపతి ${h8.lordName} మరియు '${m25Core.dominantElement}' తత్వం పనిచేస్తున్నాయి.`,
        ta: `லக்னம் ${m25Core.lagnaNameLocalized} (40-ல் ${savHealth1} பலம்), 6-ம் அதிபதி ${h6.lordName}, 8-ம் அதிபதி ${h8.lordName} செயல்படுகின்றன.`,
        ml: `ലഗ്നം ${m25Core.lagnaNameLocalized} (40-ൽ ${savHealth1} ബലം), 6-ാം അധിപൻ ${h6.lordName}, 8-ാം അധിപൻ ${h8.lordName} പ്രവർത്തിക്കുന്നു.`,
        en: `Your natural physical constitution (${m25Core.lagnaNameLocalized}, ${savHealth1}/${n(40)} stamina score) combines ${h6.lordName} recovery rhythm and ${m25Core.dominantElement} energy balance.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ದೇಹ ಪ್ರಕೃತಿಯು ಮುಖ್ಯವಾಗಿ '${m25Core.dominantElement}' ತತ್ವದ ಮೇಲೆ ನಿಂತಿದ್ದು, ಲಗ್ನದ ೪೦ರಲ್ಲಿ ${savHealth1} ಬಿಂದುಗಳು ನಿಮ್ಮಲ್ಲಿ ಸಹಜ ರೋಗನಿರೋಧಕ ಶಕ್ತಿ (Recovery Power) ಇದೆ ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತವೆ. ಆದರೆ ೬ನೇ ಅಧಿಪತಿ ${h6.lordName} ${n(h6.lordHouse)}ರಲ್ಲಿ ಇರುವುದರಿಂದ ನಿಮಗೆ ಬರುವ ಸಣ್ಣ ಆರೋಗ್ಯ ತೊಂದರೆಗಳು ಹೆಚ್ಚಾಗಿ ಆಹಾರ-ನಿದ್ರೆಯ ಸಮಯ ತಪ್ಪಿದಾಗ ಅಥವಾ ಒಳಗೆ ಮಾನಸಿಕ ಒತ್ತಡವನ್ನು ಮುಚ್ಚಿಟ್ಟಾಗ ಮಾತ್ರ ಕಾಣಿಸುತ್ತವೆ — ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಊಟ, ನೀರು ಮತ್ತು ವಿಶ್ರಾಂತಿ ನೀಡಿದರೆ ನಿಮ್ಮ ದೇಹ ಬೇಗ ಚೇತರಿಸಿಕೊಳ್ಳುತ್ತದೆ.`,
          mr: `${name}, तुमची प्रकृती प्रामुख्याने '${m25Core.dominantElement}' तत्त्वाची असून लग्नाचे ${savHealth1} बिंदू नैसर्गिक प्रतिकारशक्ती चांगली असल्याचे दर्शवतात. मात्र ६ वे स्वामी ${h6.lordName} ${n(h6.lordHouse)} व्या भावात असल्याने अनियमित जेवण, अपुरी झोप किंवा मनावर घेतलेला अनावश्यक ताण यामुळे पचन वा थकवा जाणवू शकतो. वेळेचे बंधन पाळताच शरीर झपाट्याने सावरते.`,
          hi: `${name}, आपकी देह-प्रकृति मुख्यतः '${m25Core.dominantElement}' तत्त्व पर आधारित है और लग्न के ${savHealth1} बिंदु आपकी प्राकृतिक रोग-प्रतिरोधक शक्ति को मजबूत दर्शाते हैं। षष्ठेश ${h6.lordName} के ${n(h6.lordHouse)}वें भाव में होने से शरीर तब ही संकेत देता है जब भोजन-नींद की लय बिगड़े या आप चिंता को भीतर दबाए रखें — नियमित दिनचर्या आते ही शरीर शीघ्र संभल जाता है।`,
          te: `${name}, మీ శరీర తత్వం '${m25Core.dominantElement}' ఆధారితంగా ఉండి లగ్నంలో ${savHealth1} అష్టకవర్గ బలం ఉండటం వల్ల సహజమైన కోలుకునే శక్తి బాగుంది. 6వ అధిపతి ${h6.lordName} ${n(h6.lordHouse)}వ ఇంట్లో ఉండటం వల్ల సమయానికి భోజనం చేయకపోయినా, నిద్ర తగ్గినా లేదా మానసిక ఒత్తిడి పెరిగినా చిన్న అలసట కనిపిస్తుంది — నియమబద్ధమైన జీవనశైలి మిమ్మల్ని కాపాడుతుంది.`,
          ta: `${name}, உங்கள் உடல் இயல்பு '${m25Core.dominantElement}' தத்துவத்தைச் சார்ந்து லக்னத்தில் ${savHealth1} பலம் கொண்டுள்ளதால் இயற்கையான குணமாகும் சக்தி நன்றாக உள்ளது. 6-ம் அதிபதி ${h6.lordName} ${n(h6.lordHouse)}-ம் இடத்தில் இருப்பதால் நேரந்தவறிய உணவு, தூக்கமின்மை அல்லது மன அழுத்தம் தவிர்த்தால் உடல் வலிமை எப்போதும் காக்கப்படும்.`,
          ml: `${name}, നിങ്ങളുടെ ശരീരപ്രകൃതി '${m25Core.dominantElement}' തത്വത്തിൽ അധിഷ്ഠിതമാണ്; ലഗ്നത്തിലെ ${savHealth1} ബലം നല്ല പ്രതിരോധശേഷി നൽകുന്നു. എന്നാൽ ആറാം അധിപൻ ${h6.lordName} ${n(h6.lordHouse)}-ൽ നിൽക്കുന്നതിനാൽ സമയനിഷ്ഠയില്ലാത്ത ഭക്ഷണവും ഉറക്കക്കുറവും മാനസിക സമ്മർദ്ദവും ഒഴിവാക്കേണ്ടത് പ്രധാനമാണ്.`,
          en: `${name}, anchored by ${m25Core.dominantElement} energy and a ${savHealth1}/${n(40)} baseline stamina score, your body carries solid natural recovery power. Minor sluggishness or tension shows up mostly when meal times drift, sleep gets cut short, or worry goes unspoken — restore simple daily rhythm and your stamina bounces straight back.`,
        }, lang),
        chapText(16, 200)
      ),
      narratorExampleLead: pick7({
        kn: `ಆರೋಗ್ಯದ ಮುನ್ನೆಚ್ಚರಿಕೆ ಹೇಗಿರಬೇಕು ಎಂಬುದನ್ನು ಪಂಡಿತರು ವಾಹನದ ಸರ್ವೀಸ್ ಉದಾಹರಣೆಯಿಂದ ವಿವರಿಸುತ್ತಾರೆ.`,
        mr: `आजार येण्यापूर्वीच काळजी कशी घ्यावी, हे पंडित वाहनाच्या देखभालीच्या उदाहरणावरून सांगतात.`,
        hi: `बीमारी आने से पहले ही शरीर की रक्षा कैसे करें, इसे पंडितजी गाड़ी की नियमित सर्विस के उदाहरण से बताते हैं।`,
        te: `ఆరోగ్యాన్ని ముందుగానే ఎలా కాపాడుకోవాలో పండితులు వాహన సర్వీసింగ్ ఉదాహరణతో చెబుతున్నారు.`,
        ta: `நோய் வரும் முன் உடலை எவ்வாறு காப்பது என்பதை பண்டிதர் வாகனப் பராமரிப்பு உதாரணத்தால் விளக்குகிறார்.`,
        ml: `രോഗം വരുന്നതിന് മുൻപ് തന്നെ ആരോഗ്യം എങ്ങനെ കാക്കണമെന്ന് പണ്ഡിറ്റ് ഉദാഹരണത്തിലൂടെ വിവരിക്കുന്നു.`,
        en: `Pandit compares preventive Aarogya to scheduled servicing before an engine light ever blinks.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಸರಳ ಉದಾಹರಣೆ ನೋಡಿ: ಹೊಸ ಕಾರಿನ ಟೈರ್ ಗಾಳಿ ಮತ್ತು ಎಂಜಿನ್ ಎಣ್ಣೆಯನ್ನು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಪರೀಕ್ಷಿಸಿದರೆ ಸಾವಿರಾರು ಕಿಲೋಮೀಟರ್ ಯಾವುದೇ ತೊಂದರೆ ಇಲ್ಲದೆ ಓಡುತ್ತದೆ; ಅದೇ ನಿರ್ಲಕ್ಷ್ಯ ಮಾಡಿದರೆ ನಡು ದಾರಿಯಲ್ಲಿ ಕೈಕೊಡುತ್ತದೆ. ದಿನಕ್ಕೆ ಕನಿಷ್ಠ ೨೦ ನಿಮಿಷ ಬೆಳಗಿನ ಬಿಸಿಲು-ನಡಿಗೆ, ರಾತ್ರಿ ೧೦:೩೦ರೊಳಗೆ ಮೊಬೈಲ್ ದೂರವಿಟ್ಟು ನಿದ್ರೆ ಹಾಗೂ ತಾಮ್ರದ ಪಾತ್ರೆಯ ನೀರು ನಿಮ್ಮ ಆರೋಗ್ಯ ರಥವನ್ನು ದಶಕಗಳ ಕಾಲ ಸುರಕ್ಷಿತವಾಗಿ ಓಡಿಸುತ್ತದೆ.`,
        mr: `एक छोटे उदाहरण पहा: वाहनाचे तेल व चाकातील हवा वेळेवर तपासली, तर प्रवास सुरळीत होतो; पण दुर्लक्ष केल्यास गाडी मध्येच थांबते. तसेच रोज सकाळी किमान २० मिनिटे मोकळ्या हवेत चालणे, रात्री झोपण्यापूर्वी मोबाईल बाजूला ठेवणे आणि वेळेवर कोमट पाणी घेणे — हा साधा नियम तुमची प्रकृती दीर्घकाळ ताजी व निरोगी ठेवेल.`,
        hi: `एक व्यावहारिक उदाहरण समझिए: गाड़ी की समय पर सर्विस और इंजन ऑयल जांचने से हजारों मील की यात्रा बिना रुकावट पूरी होती है। ठीक इसी तरह सुबह २० मिनट धूप व टहलना, रात में समय से हल्का भोजन और नींद से पहले फोन दूर रखना आपकी जीवनी-शक्ति ('आरोग्य') को कई वर्षों तक अजेय रखेगा।`,
        te: `ఒక ఉదాహరణ చూడండి: కారుకు సమయానికి సర్వీసింగ్ చేయిస్తే వేల కిలోమీటర్లు ఎటువంటి ఆటంకం లేకుండా ప్రయాణిస్తుంది; అశ్రద్ధ చేస్తే మధ్యలో ఆగిపోతుంది. అలాగే రోజూ ఉదయం 20 నిమిషాల నడక, సాయంత్రం త్వరగా తేలికపాటి భోజనం మరియు కంటి నిండా నిద్ర మీ ఆరోగ్య రథాన్ని ఎప్పుడూ బలంగా నడిపిస్తాయి.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: வாகனத்திற்கு சரியான நேரத்தில் எண்ணெய் மற்றும் பராமரிப்பு செய்தால் நெடுந்தூரம் பழுதின்றி ஓடும்! அதுபோல தினமும் காலை 20 நிமிட நடைப்பயிற்சி, இரவு நேரத்தோடு லேசான உணவு மற்றும் 7 மணி நேர ஆழ்ந்த தூக்கம் உங்கள் ஆரோக்கியத்தைக் காக்கும் கவசமாகும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: ഒരു വാഹനത്തിന് കൃത്യസമയത്ത് സർവ്വീസ് ചെയ്താൽ എത്ര ദൂരവും തടസ്സമില്ലാതെ ഓടും! അതുപോലെ ദിവസവും രാവിലെ 20 മിനിറ്റ് നടത്തം, നേരത്തെയുള്ള അത്താഴം, മതിയായ ഉറക്കം എന്നിവ നിങ്ങളുടെ ജീവശക്തിയെ എന്നും പുതുമയോടെ കാക്കും.`,
        en: `Think of a family car on a highway trip: check tire pressure and oil before setting off and it glides thousands of kilometers smoothly; wait until smoke rises and repairs cost triple. Give your body 20 minutes of morning sunlight/walking, steady hydration, and screen-free sleep before 10:30 PM — your Lagna stamina rewards you generously.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಆರೋಗ್ಯ ಎಂದರೆ ಕೇವಲ ಔಷಧಿಯಲ್ಲ, ಜೀವನದ ಲಯ ಎಂಬ ಸತ್ಯ ${name}ರವರಲ್ಲಿ ನೆಲೆಸಿತು.`,
        mr: `आरोग्य म्हणजेच शिस्तबद्ध दिनचर्या हे सत्य ${name} यांना जाणवले.`,
        hi: `स्वस्थ जीवन की असली कुंजी नियमित दिनचर्या में ही है — यह बात ${name} समझ गए।`,
        te: `ఆరోగ్య రహస్యం మందుల్లో కాదు, నియమబద్ధమైన దినచర్యలోనే ఉందని ${name} తెలుసుకున్నారు.`,
        ta: `ஆரோக்கியம் என்பது ஒழுங்கான வாழ்வியலில்தான் உள்ளது என்பதை ${name} உணர்ந்தார்.`,
        ml: `ആരോഗ്യത്തിന്റെ താക്കോൽ ചിട്ടയായ ദിനചര്യയിലാണെന്ന് ${name} മനസ്സിലാക്കി.`,
        en: `${name} sees how effortless daily rhythm guards lifelong Aarogya.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ನಿಜ ಗುರುಗಳೇ, ಬೆಳಗಿನ ನಡಿಗೆ ಮತ್ತು ಸರಿಯಾದ ನಿದ್ರೆಯನ್ನು ಇಂದಿನಿಂದಲೇ ಪಾಲಿಸುತ್ತೇನೆ. ಈಗ ನನ್ನ ಕುಂಡಲಿಯಲ್ಲಿರುವ ಶ್ರೇಷ್ಠ 'ಯೋಗಗಳು' (Yogas) ನನಗೆ ಯಾವ ಶಕ್ತಿ ಕೊಡುತ್ತವೆ ಹೇಳಿ.`,
        mr: `अगदी बरोबर पंडितजी, आजपासूनच वेळेवर झोप व व्यायाम पाळेन. आता माझ्या कुंडलीतील खास शुभ 'योग' मला काय देतात ते जाणून घ्यायचे आहे.`,
        hi: `बिल्कुल सही पंडितजी, आज से ही सुबह की सैर और समय पर नींद शुरू करूँगा। अब कृपया मेरी कुंडली के प्रमुख 'योग' और उनके लाभ विस्तार से बताइए।`,
        te: `అవును గురువుగారూ, ఈ రోజు నుండే మంచి దినచర్య పాటిస్తాను. ఇప్పుడు నా జాతకంలో ఉన్న శుభ 'యోగాలు' ఏమిటో ఉదాహరణలతో చెప్పండి.`,
        ta: `உண்மைதான் குருவே, இன்றிலிருந்தே இந்த ஒழுங்கைப் பின்பற்றுவேன். இப்போது என் ஜாதகத்தில் உள்ள சிறப்பான 'யோகங்கள்' என்ன பலன் தரும் என்பதைக் கூறுங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, ഇന്നുമുതൽ ഈ ദിനചര്യ പിന്തുടരാം. ഇനി എന്റെ ജാതകത്തിലെ ശുഭ 'യോഗങ്ങൾ' എന്തൊക്കെ നേട്ടങ്ങളാണ് നൽകുന്നതെന്ന് പറഞ്ഞുതരൂ.`,
        en: `That routine starts tonight, Pandit! Now please reveal the special Yogas active in my chart and how they show up in real life.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಆರೋಗ್ಯ ಭಾಗ್ಯ ಸದಾ ನಿಮ್ಮೊಂದಿಗಿರಲಿ — ಈಗ ಕುಂಡಲಿಯ ರತ್ನಗಳಾದ ಮಹಾ ಯೋಗಗಳನ್ನು ಅನ್ವೇಷಿಸೋಣ.`,
        mr: `उत्तम आरोग्य लाभो — आता तुमच्या कुंडलीतील सोन्यासारख्या शुभ 'योगांचे' पान उघडूया.`,
        hi: `आप सदा स्वस्थ व ऊर्जावान रहें — अब आइए आपकी कुंडली के चमकते 'योगों' का ११वाँ अध्याय देखते हैं।`,
        te: `ఆయురారోగ్యాలు సదా కలగాలి — ఇప్పుడు మీ జాతకంలోని శుభ 'యోగాల' గురించి 11వ అధ్యాయంలో చూద్దాం.`,
        ta: `நீண்ட ஆயுளும் ஆரோக்கியமும் பெருகட்டும் — இப்போது உங்கள் ஜாதகத்தின் சிறப்பான 'யோகங்களை' பார்ப்போம்.`,
        ml: `ആയുരാരോഗ്യസൗഖ്യം ഉണ്ടാകട്ടെ — ഇനി ജാതകത്തിലെ ശ്രേഷ്ഠ 'യോഗങ്ങളുടെ' പതിനൊന്നാം അധ്യായത്തിലേക്ക്.`,
        en: `May vitality stand tall — now let us uncover the golden Yogas shining inside your mandala.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 11 — DETECTED BENEFIC YOGAS & REAL-LIFE EXAMPLES
    // =========================================================================
    {
      chapterNumber: 11,
      domainTag: pick7({ kn: "ಜಾತಕ ಯೋಗಗಳು (Yogas)", mr: "शुभ योग व राजयोग", hi: "शुभ योग व राजयोग", te: "శుభ యోగాలు (Yogas)", ta: "சுப யோகங்கள் (Yogas)", ml: "ശുഭ യോഗങ്ങൾ (Yogas)", en: "Benefic Yogas" }, lang),
      title: pick7({
        kn: `೧೧. ಕುಂಡಲಿಯ ರತ್ನ ಯೋಗಗಳು — ನಿಮ್ಮೊಳಗಿನ ವಿಶೇಷ ವರದಾನ ಮತ್ತು ಉದಾಹರಣೆ`,
        mr: `११. कुंडलीतील शुभ योग — तुमच्यातील खास देणगी व जिवंत उदाहरण`,
        hi: `११. जन्मकुंडली के शुभ योग — आपकी विशेष शक्तियाँ एवं उदाहरण`,
        te: `11. జాతకంలోని శుభ యోగాలు — మీ ప్రత్యేక వరం & నిజజీవిత ఉదాహరణ`,
        ta: `11. ஜாதகத்தின் சுப யோகங்கள் — உங்கள் தனித்துவ பலமும் உதாரணமும்`,
        ml: `11. ജാതകത്തിലെ ശുഭയോഗങ്ങൾ — നിങ്ങളിലെ അപൂർവ്വ വരദാനവും ഉദാഹരണവും`,
        en: `11. Sacred Yogas Awakened in Your Chart — Real Gifts & Examples`,
      }, lang),
      actBadge: actLabel(11),
      scene: "nakshatra-night",
      sfxBadgeSpreadA: pick7({ kn: "👑 ಯೋಗ ಬಲ", mr: "👑 राजयोग बल", hi: "👑 योग शक्ति", te: "👑 యోగ బలం", ta: "👑 யோக பலம்", ml: "👑 യോഗ ബലം", en: "👑 Yoga Power" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🌟 ವಿಶೇಷ ವರ", mr: "🌟 विशेष वरदान", hi: "🌟 विशेष वरदान", te: "🌟 విశేష వరం", ta: "🌟 அரிய வரம்", ml: "🌟 അപൂർവ്വ വരം", en: "🌟 Hidden Gift" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ವಿಶೇಷ ವರದಾನ (ಯೋಗ)", mr: "प्रमुख शुभ योग", hi: "प्रमुख शुभ योग", te: "ప్రధాన శుభ యోగాలు", ta: "முக்கிய நல்யோகம்", ml: "പ്രധാന ശുഭയോഗം", en: "Natural Gifts (Yogas)" }, lang), value: yogaNamesList.slice(0, 46) },
        { label: pick7({ kn: "ನಿಮ್ಮ ಮುಖ್ಯ ಶಕ್ತಿ ಗ್ರಹ", mr: "प्रमुख शक्ती ग्रह", hi: "मुख्य शक्ति ग्रह", te: "ప్రధాన బల గ్రహం", ta: "முதன்மை வலிமை கிரகம்", ml: "പ്രധാന ശക്തി ഗ്രഹം", en: "Key Strength Planet" }, lang), value: `${m25Core.heroPlanetName} (${pick7({ kn: "ಮನೆ", mr: "भाव", hi: "भाव", te: "స్థానం", ta: "வீடு", ml: "ഭാവം", en: "Area" }, lang)} ${n(m25Core.heroPlanetHouse)})` },
        { label: pick7({ kn: "ಸಹಾಯಕ ಮಿತ್ರ ಗ್ರಹ", mr: "सहकारी मित्र ग्रह", hi: "सहायक मित्र ग्रह", te: "సహాయ మిత్ర గ్రహం", ta: "நட்பு துணை கிரகம்", ml: "സഹായ മിത്ര ഗ്രഹം", en: "Supportive Ally" }, lang), value: `${m25Core.nearestColleagueName} (${pick7({ kn: "ಮನೆ", mr: "भाव", hi: "भाव", te: "స్థానం", ta: "வீடு", ml: "ഭാവം", en: "Area" }, lang)} ${n(m25Core.nearestColleagueHouse)})` },
      ],
      narratorIntro: pick7({
        kn: `ಜ್ಯೋತಿಷ್ಯದಲ್ಲಿ 'ಯೋಗ' ಎಂದರೆ ಎರಡು ಅಥವಾ ಹೆಚ್ಚು ಗ್ರಹಗಳು ಪರಸ್ಪರ ಕೈಜೋಡಿಸಿ ನಮಗೆ ವಿಶೇಷ ಪ್ರತಿಭೆ ಅಥವಾ ಸಂಕಟದಲ್ಲಿ ನೆರವು ನೀಡುವುದು. ${name}ರವರ ಕುಂಡಲಿಯಲ್ಲಿ ಯಾವ ಶುಭ ಯೋಗಗಳು ಜಾಗೃತವಾಗಿವೆ ನೋಡೋಣ.`,
        mr: `ज्योतिषात 'योग' म्हणजे दोन किंवा अधिक ग्रह एकत्र येऊन जीवनात एक अद्भुत शक्ती किंवा संरक्षणाचा सेतू निर्माण करतात. ${name} यांच्या कुंडलीत कोणते योग जागृत आहेत ते पाहूया.`,
        hi: `ज्योतिष में 'योग' का अर्थ है जब दो या अधिक ग्रह आपस में जुड़कर जीवन में कोई अद्भुत सामर्थ्य, विवेक या सुरक्षा-सेतु गढ़ देते हैं। आइए देखें ${name} के जन्म-चक्र में कौन-से शुभ योग जग रहे हैं।`,
        te: `జ్యోతిష్యంలో 'యోగం' అంటే రెండు లేదా అంతకంటే ఎక్కువ గ్రహాలు చేతులు కలిపి మనకు ప్రత్యేక ప్రతిభను, రక్షణను ఇవ్వడం. ${name} జాతకంలో ఏ యోగాలు ఉన్నాయో ఇప్పుడు చూద్దాం.`,
        ta: `ஜோதிடத்தில் 'யோகம்' என்பது இரண்டு அல்லது அதற்கு மேற்பட்ட கிரகங்கள் இணைந்து உங்களுக்குத் தனித்திறமையையும் பாதுகாப்பையும் தருவதாகும். ${name} கட்டத்தில் எந்த யோகங்கள் உள்ளன என்று பார்ப்போம்.`,
        ml: `ജ്യോതിഷത്തിൽ 'യോഗം' എന്നാൽ രണ്ടോ അതിലധികമോ ഗ്രഹങ്ങൾ ചേർന്ന് നമുക്ക് പ്രത്യേക കഴിവും സംരക്ഷണവും നൽകുന്നതാണ്. ${name}-ന്റെ ജാതകത്തിലെ ശുഭയോഗങ്ങൾ കാണാം.`,
        en: `In Jyotisha, a Yoga arises when planets join hands across signs to unlock a signature gift, magnetic credibility, or sudden protection when needed most. Let us examine the live Yogas inside ${name}'s sky.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ನನ್ನ ಕುಂಡಲಿಯಲ್ಲಿ ನಿಜವಾಗಿ ಯಾವ ಯೋಗಗಳು ಇವೆ? ಆ ಯೋಗಗಳ ಹೆಸರು ಮತ್ತು ಅವು ನನ್ನ ದೈನಂದಿನ ಬದುಕಿನಲ್ಲಿ ಯಾವ ರೀತಿ ಸಹಾಯ ಮಾಡುತ್ತವೆ ಎಂಬುದನ್ನು ಉದಾಹರಣೆ ಸಹಿತ ಹೇಳಿ.`,
        mr: `पंडितजी, माझ्या कुंडलीत नेमके कोणते शुभ योग तयार झाले आहेत? त्यांची नावे काय आणि ते प्रत्यक्षात मला कोणत्या प्रसंगात मदत करतात हे उदाहरणासह सांगा.`,
        hi: `पंडितजी, मेरी कुंडली में वास्तव में कौन-कौन से शुभ योग बने हुए हैं? वे योग मुझे आम जिंदगी में क्या लाभ देते हैं — कृपया उदाहरण देकर समझाइए।`,
        te: `పండిట్ గారూ, నా జాతకంలో నిజంగా ఉన్న శుభ యోగాలు ఏమిటి? అవి నా రోజువారీ జీవితంలో నాకు ఎలా ఉపయోగపడతాయో ఒక ఉదాహరణతో చెప్పండి.`,
        ta: `குருவே, என் ஜாதகத்தில் உண்மையிலேயே என்னென்ன சுப யோகங்கள் உள்ளன? அவை என் அன்றாட வாழ்க்கையில் எப்படி உதவுகின்றன என்பதை உதாரணத்துடன் சொல்லுங்கள்.`,
        ml: `പണ്ഡിറ്റ്, എന്റെ ജാതകത്തിൽ ഏതൊക്കെ ശുഭയോഗങ്ങളാണ് ഉള്ളത്? അവ സാധാരണ ജീവിതത്തിൽ എങ്ങനെയാണ് സഹായിക്കുന്നതെന്ന് ഉദാഹരണസഹിതം പറയാമോ?`,
        en: `Pandit, which Yogas are genuinely present in my natal chart right now, and how do those cosmic partnerships show up in everyday situations?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಜನ್ಮ ಕುಂಡಲಿಯ ಶೇ. ೧೦೦ ಗಣಿತದಲ್ಲಿ ಕಂಡುಬಂದ ಪ್ರಮುಖ ಶಕ್ತಿಗಳು: ${yogaNamesList}. ನಾಯಕ ಗ್ರಹ ${m25Core.heroPlanetName} (${n(m25Core.heroPlanetHouse)}) ಇದಕ್ಕೆ ನೇತೃತ್ವ ನೀಡಿದೆ.`,
        mr: `अचूक गणितानुसार कुंडलीतील ठळक वैशिष्ट्ये: ${yogaNamesList}. नायक ग्रह ${m25Core.heroPlanetName} (${n(m25Core.heroPlanetHouse)} भाव) याला दिशा देत आहे.`,
        hi: `सटीक खगोलीय गणना में प्रकट प्रमुख बल: ${yogaNamesList}। मुख्य ग्रह ${m25Core.heroPlanetName} (${n(m25Core.heroPlanetHouse)}वाँ भाव) इन योगों को शक्ति दे रहे हैं।`,
        te: `ఖచ్చితమైన గణితంలో కనిపించిన ప్రధాన యోగాలు: ${yogaNamesList}. నాయక గ్రహం ${m25Core.heroPlanetName} (${n(m25Core.heroPlanetHouse)}వ ఇల్లు) వీటిని నడిపిస్తోంది.`,
        ta: `துல்லிய கணிதத்தில் கண்டறியப்பட்ட பலங்கள்: ${yogaNamesList}. நாயக கிரகம் ${m25Core.heroPlanetName} (${n(m25Core.heroPlanetHouse)}-ம் வீடு) வழிநடத்துகிறது.`,
        ml: `കൃത്യമായ ഗണിതത്തിൽ തെളിഞ്ഞ പ്രധാന യോഗങ്ങൾ: ${yogaNamesList}. നായക ഗ്രഹം ${m25Core.heroPlanetName} (${n(m25Core.heroPlanetHouse)}) ഇതിന് കരുത്തേകുന്നു.`,
        en: `Computed natal Yoga signature: ${yogaNamesList}, energized by chart leader ${m25Core.heroPlanetName} (House ${n(m25Core.heroPlanetHouse)}) and ally ${m25Core.nearestColleagueName}.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ '${yogaNamesList}' ಪ್ರಭಾವ ಹಾಗೂ '${m25Core.heroPlanetName}' (ಮನೆ ${n(m25Core.heroPlanetHouse)}) ಮತ್ತು '${m25Core.nearestColleagueName}' (ಮನೆ ${n(m25Core.nearestColleagueHouse)}) ಗ್ರಹಗಳ ಸ್ನೇಹ ಬಲ ಜೀವಂತವಾಗಿದೆ. ಇದರ ಅರ್ಥ ನೀವು ಸಭೆಯಲ್ಲಿ ಕೇವಲ ಒಬ್ಬರಾಗಿ ನಿಲ್ಲುವವರಲ್ಲ — ವಿಷಯ ಗಂಭೀರವಾದಾಗ ಜನರು ಸ್ವಯಂಪ್ರೇರಿತವಾಗಿ ನಿಮ್ಮ ಮಾತಿಗೆ ಬೆಲೆ ಕೊಡುತ್ತಾರೆ. ಗ್ರಹ ಯೋಗಗಳು ನಿಮಗೆ ಕಷ್ಟದ ಸಮಯದಲ್ಲೂ ಸರಿಯಾದ ಮಾರ್ಗದರ್ಶಕರು, ಆತ್ಮಗೌರವ ಹಾಗೂ ಸಮಯೋಚಿತ ಉಪಾಯಗಳನ್ನು ತರುತ್ತವೆ.`,
          mr: `${name}, तुमच्या कुंडलीत '${yogaNamesList}' चा प्रभाव तसेच '${m25Core.heroPlanetName}' (${n(m25Core.heroPlanetHouse)} भाव) व '${m25Core.nearestColleagueName}' (${n(m25Core.nearestColleagueHouse)} भाव) यांचे मैत्रीपूर्ण सहकार्य दिसते. याचा अर्थ संकटाच्या प्रसंगीही तुम्हाला कुठून तरी अचूक मार्ग आणि सन्मानाची जागा आपोआप प्राप्त होते. ही योगशक्ती तुम्हाला गर्दीतून वेगळे आणि विश्वासार्ह बनवते.`,
          hi: `${name}, आपकी कुंडली में '${yogaNamesList}' का शुभ स्पंदन तथा '${m25Core.heroPlanetName}' (${n(m25Core.heroPlanetHouse)}वाँ भाव) और '${m25Core.nearestColleagueName}' (${n(m25Core.nearestColleagueHouse)}वाँ भाव) का मित्रवत सहयोग सक्रिय है। इसका अर्थ है कि कठिन परिस्थिति में भी आप अपनी सूझ और विनम्रता से रास्ता निकाल लेते हैं — लोग आपकी सलाह और चरित्र का दिल से आदर करते हैं।`,
          te: `${name}, మీ జాతకంలో '${yogaNamesList}' ప్రభావం మరియు '${m25Core.heroPlanetName}' (${n(m25Core.heroPlanetHouse)}వ ఇల్లు), '${m25Core.nearestColleagueName}' (${n(m25Core.nearestColleagueHouse)}వ ఇల్లు) గ్రహాల సహకారం బలంగా ఉంది. దీనివల్ల సమస్యాత్మక పరిస్థితుల్లో కూడా మీకు సరైన మార్గం, గౌరవం మరియు సమయస్ఫూర్తి లభిస్తాయి. కష్ట సమయంలోనూ మీ ప్రతిభ మిమ్మల్ని ప్రత్యేకంగా నిలబెడుతుంది.`,
          ta: `${name}, உங்கள் ஜாதகத்தில் '${yogaNamesList}' தாக்கமும் '${m25Core.heroPlanetName}' (${n(m25Core.heroPlanetHouse)}-ம் இடம்) மற்றும் '${m25Core.nearestColleagueName}' (${n(m25Core.nearestColleagueHouse)}-ம் இடம்) இணைப்பும் செயல்படுகின்றன. இதனால் நெருக்கடியான நேரத்திலும் சரியான தீர்வும் மற்றவர்களின் மரியாதையும் உங்களைத் தேடி வரும்.`,
          ml: `${name}, നിങ്ങളുടെ ജാതകത്തിൽ '${yogaNamesList}' എന്നീ ശുഭപ്രഭാവങ്ങളും '${m25Core.heroPlanetName}', '${m25Core.nearestColleagueName}' എന്നീ ഗ്രഹങ്ങളുടെ സൗഹൃദവും സജീവമാണ്. ഇത് പ്രതിസന്ധി ഘട്ടങ്ങളിലും ശരിയായ വഴി കണ്ടെത്താനും സമൂഹത്തിൽ ആദരവ് നേടാനും നിങ്ങളെ സഹായിക്കുന്നു.`,
          en: `${name}, your chart weaves ${yogaNamesList} together with chart hero ${m25Core.heroPlanetName} (House ${n(m25Core.heroPlanetHouse)}) and close ally ${m25Core.nearestColleagueName} (House ${n(m25Core.nearestColleagueHouse)}). Rather than empty drama, these Yogas give you quiet crisis-authority: people instinctively trust your steadiness, integrity, and clarity when tough choices arise.`,
        }, lang),
        chapText(6, 220)
      ),
      narratorExampleLead: pick7({
        kn: `ಒಂದು ಶುಭ ಯೋಗವು ನಿಜ ಜೀವನದಲ್ಲಿ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂಬುದನ್ನು ಪಂಡಿತರು ಪ್ರಾಯೋಗಿಕ ಉದಾಹರಣೆಯಿಂದ ತೋರಿಸುತ್ತಾರೆ.`,
        mr: `हे शुभ योग रोजच्या प्रसंगांत कसे जाणवतात, याचे थेट उदाहरण पंडित देतात.`,
        hi: `ये शुभ योग असल जीवन में कैसे काम करते हैं, पंडितजी एक जीवंत प्रसंग से दिखाते हैं।`,
        te: `ఈ శుభ యోగం నిజజీవితంలో ఎలా ఫలిస్తుందో పండితులు ఒక సంఘటన ద్వారా వివరిస్తున్నారు.`,
        ta: `இந்த சுப யோகம் அன்றாட வாழ்வில் எவ்வாறு வெளிப்படும் என்பதை பண்டிதர் உதாரணத்தால் கூறுகிறார்.`,
        ml: `ഈ ശുഭയോഗം നിത്യജീവിതത്തിൽ എങ്ങനെ പ്രവർത്തിക്കുന്നുവെന്ന് പണ്ഡിറ്റ് ഉദാഹരണസഹിതം കാണിക്കുന്നു.`,
        en: `Pandit shares an everyday real-world example of how your Yoga profile works silently behind the scenes.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಜೀವಂತ ಉದಾಹರಣೆ ನೋಡಿ: ಕಚೇರಿಯಲ್ಲಿ ಅಥವಾ ಕುಟುಂಬದಲ್ಲಿ ಏನಾದರೂ ಗೊಂದಲ ಉಂಟಾದಾಗ ಎಲ್ಲರೂ ಮಾತನಾಡುತ್ತಾ ಕೂಗುತ್ತಿರುತ್ತಾರೆ; ಆಗ ನೀವು ಹೇಳುವ ಎರಡೇ ಶಾಂತ ಮಾತುಗಳಿಗೆ ಇಡೀ ಕೋಣೆ ತಲೆದೂಗಿ ಒಪ್ಪುತ್ತದೆ! ಅಲ್ಲದೆ ಬೇಕಾದ ಸಮಯದಲ್ಲಿ ಅನಿರೀಕ್ಷಿತವಾಗಿ ಒಬ್ಬ ಒಳ್ಳೆಯ ಗುರು, ಹಿರಿಯರು ಅಥವಾ ಸಹಾಯಕರ ಫೋನ್ ಕರೆ ಬರುತ್ತದೆ — ಇದೇ ನಿಮ್ಮ ಕುಂಡಲಿಯ ಶುಭ ಯೋಗಗಳು ಕಷ್ಟದ ಬೀಗ ತೆರೆಯುವ ಅದ್ಭುತ ರೀತಿ!`,
        mr: `एक खरे उदाहरण पहा: कुटुंबात किंवा ऑफिसमध्ये गोंधळ सुरू असताना चार जण वेगवेगळी मते मांडत असतात, पण तुम्ही शांतपणे सांगितलेले दोन सुज्ञ शब्द सगळ्यांना पटतात आणि मार्ग निघतो! तसेच ऐन अडचणीत कुणातरी जाणकाराचा अनपेक्षित आधार मिळणे हा तुमच्यातील शुभ योगाचाच चमत्कार आहे.`,
        hi: `एक वास्तविक उदाहरण देखें: जब कभी कार्यस्थल या घर में उलझन के बीच सब घबरा रहे होते हैं, तब आपके द्वारा शांति से कहे गए केवल दो सटीक वाक्य पूरी स्थिति को संभाल लेते हैं! ठीक जरूरत के वक्त किसी अनुभवी मित्र या गुरु का मदद के लिए हाथ बढ़ा देना ही आपके शुभ योगों के सक्रिय होने का प्रत्यक्ष प्रमाण है।`,
        te: `ఒక ఉదాహరణ చూడండి: కుటుంబంలో లేదా ఆఫీసులో ఏదైనా గందరగోళం ఏర్పడినప్పుడు అందరూ కంగారుపడుతుంటే, మీరు ప్రశాంతంగా చెప్పే రెండు మాటలు సమస్యను పరిష్కరిస్తాయి! అత్యవసర సమయంలో ఎవరో ఒక మంచి వ్యక్తి అకస్మాత్తుగా సహాయానికి రావడం మీ జాతకంలోని శుభ యోగాల ప్రభావమే.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: குடும்பத்திலோ பணியிடத்திலோ குழப்பம் வரும்போது பலர் பதறினாலும், நீங்கள் அமைதியாகச் சொல்லும் இரண்டு வார்த்தைகள் மொத்தச் சூழலையும் சமாளித்துவிடும்! சரியான நேரத்தில் எதிர்பாராமல் ஒரு நல்லவரின் உதவி கைகொடுப்பதே உங்கள் சுப யோகத்தின் வெளிப்பாடு.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: കുടുംബത്തിലോ ജോലിസ്ഥലത്തോ എന്തെങ്കിലും ആശയക്കുഴപ്പം ഉണ്ടാകുമ്പോൾ നിങ്ങൾ ശാന്തമായി പറയുന്ന രണ്ടു വാക്കുകൾ പ്രശ്നം പരിഹരിക്കും! അത്യാവശ്യ ഘട്ടത്തിൽ അപ്രതീക്ഷിതമായി ഒരു ഗുരുവിന്റെയോ സുഹൃത്തിന്റെയോ സഹായം എത്തുന്നത് നിങ്ങളുടെ ശുഭയോഗത്തിന്റെ ഫലമാണ്.`,
        en: `Here is how this plays out in real life: imagine a tense meeting or family disagreement where everyone talks in circles, yet two calm, logical sentences from you instantly settle the room. Or right when a deadline or doubt corners you, an unexpected mentor or timely clue appears — that silent timing rescue IS your active Yoga in motion!`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ತಮ್ಮ ಜೀವನದಲ್ಲಿ ಅನಿರೀಕ್ಷಿತವಾಗಿ ಬಂದ ಹಲವು ನೆರವುಗಳ ಹಿಂದೆ ಇದೇ ಯೋಗವಿತ್ತು ಎಂದು ${name} ನೆನಪಿಸಿಕೊಂಡರು.`,
        mr: `संकटसमयी मिळालेल्या योग्य मदतीमागचे रहस्य ${name} यांना कळले.`,
        hi: `अतीत में कठिन समय पर मिली आकस्मिक मदद के पीछे का रहस्य ${name} समझ गए।`,
        te: `గతంలో సమయానికి అందిన అనూహ్య సహాయాల వెనుక ఉన్నది ఈ యోగమేనని ${name} గుర్తించారు.`,
        ta: `நெருக்கடிகளில் சரியான நேரத்தில் கிடைத்த உதவிகளின் பின்னணி ${name}-க்குப் புரிந்தது.`,
        ml: `പ്രതിസന്ധികളിൽ തക്കസമയത്ത് ലഭിച്ച സഹായങ്ങളുടെ രഹസ്യം ${name} തിരിച്ചറിഞ്ഞു.`,
        en: `${name} recalls real moments when help arrived right on cue.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ನಿಜ ಗುರುಗಳೇ, ಎಷ್ಟೋ ಬಾರಿ ಕೊನೆಯ ಕ್ಷಣದಲ್ಲಿ ನನಗೆ ದಾರಿ ಕಾಣಿಸಿದ್ದನ್ನು ಈಗ ನೆನೆಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ! ಹಾಗಾದರೆ ನನ್ನ ಕುಂಡಲಿಯಲ್ಲಿರುವ 'ದೋಷಗಳು' ಮತ್ತು ಮಾಂದಿ ಗಂಟಿನ ನಿಜ ಸತ್ಯವೇನು? ದಯವಿಟ್ಟು ಭಯವಿಲ್ಲದೆ ವಿವರಿಸಿ.`,
        mr: `खरेच गुरुजी, ऐन वेळी मला नेहमीच योग्य मार्ग सापडला आहे! आता माझ्या कुंडलीत कोणते 'दोष' किंवा मांदी गाठ आहे, आणि त्यामागील खरे सत्य काय ते न घाबरवता स्पष्ट सांगा.`,
        hi: `बिल्कुल सच कहा पंडितजी, कई बार अंतिम क्षण पर मुझे अचानक रास्ता मिला है! अब कृपया मेरी कुंडली के 'दोष' और मांदी की गांठ के विषय में बिना डराए सच्चाई समझाइए।`,
        te: `నిజమే గురువుగారూ, చాలాసార్లు ఆఖరి నిమిషంలో నాకు సహాయం అందింది! ఇప్పుడు నా జాతకంలో ఏమైనా 'దోషాలు' లేదా మాంది ప్రభావం ఉందా? భయం లేకుండా అసలు నిజం చెప్పండి.`,
        ta: `உண்மைதான் குருவே, பலமுறை கடைசி நேரத்தில் வழி பிறந்துள்ளது! இப்போது என் ஜாதகத்தில் உள்ள 'தோஷங்கள்' மற்றும் மாந்தி முடிச்சு பற்றிய உண்மையைப் பயமின்றி விளக்குங்கள்.`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്, അവസാന നിമിഷം പലപ്പോഴും എനിക്ക് വഴി തെളിഞ്ഞിട്ടുണ്ട്! ഇനി എന്റെ ജാതകത്തിലെ 'ദോഷങ്ങളെക്കുറിച്ചും' മാന്ദിയെക്കുറിച്ചും ഭയമില്ലാതെ സത്യം പറഞ്ഞുതരൂ.`,
        en: `Yes — looking back, help truly arrived at exact turning moments! Now please tell me honestly, without fear, what active Doshas or Maandi knots exist in my chart and what they really mean.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಯೋಗ ಬಲದ ಮೇಲೆ ಸದಾ ನಂಬಿಕೆ ಇರಲಿ — ಈಗ ದೋಷಗಳು ಎಂದರೆ ಶಿಕ್ಷೆಯಲ್ಲ, ಎಚ್ಚರಿಕೆಯ ದೀಪ ಮಾತ್ರ ಎಂಬುದನ್ನು ೧೨ನೇ ಅಧ್ಯಾಯದಲ್ಲಿ ನೋಡೋಣ.`,
        mr: `शुभ योगांवर विश्वास ठेवा — आता 'दोष' म्हणजे शिक्षा नसून फक्त सावधगिरीचा दिवा आहे, हे १२ व्या अध्यायात पाहूया.`,
        hi: `आपके शुभ योग सदैव बलवान रहें — आइए १२वें अध्याय में जानें कि 'दोष' कोई सजा नहीं, बल्कि केवल सावधानी का संकेत हैं।`,
        te: `మీ శుభ యోగాలు మరింత బలపడాలి — ఇప్పుడు 'దోషాలు' అంటే భయం కాదు, కేవలం అప్రమత్తత మాత్రమే అని 12వ అధ్యాయంలో చూద్దాం.`,
        ta: `உங்கள் சுப யோகங்கள் என்றும் காக்கட்டும் — இப்போது 'தோஷம்' என்பது தண்டனையல்ல, கவனத்திற்கான வழிகாட்டி என்பதை 12-ம் அத்தியாயத்தில் காண்போம்.`,
        ml: `നിങ്ങളുടെ ശുഭയോഗങ്ങൾ എന്നും ബലപ്പെടട്ടെ — ഇനി 'ദോഷങ്ങൾ' ഭയപ്പെടാനുള്ളതല്ല, കരുതലെടുക്കാനുള്ളതാണെന്ന് 12-ാം അധ്യായത്തിൽ കാണാം.`,
        en: `Trust your strengths — now let us step fearlessly into Chapter 12 to demystify Doshas & Maandi.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 12 — DOSHAS, MAANDI KNOT & FEAR-FREE SHIELD (WITH EXAMPLE)
    // =========================================================================
    {
      chapterNumber: 12,
      domainTag: pick7({ kn: "ದೋಷ & ಮಾಂದಿ ಸತ್ಯ ದರ್ಶನ", mr: "दोष व मांदी गाठ सत्य", hi: "दोष व मांदी का सत्य", te: "దోషాలు & మాంది రహస్యం", ta: "தோஷம் & மாந்தி உண்மை", ml: "ദോഷങ്ങളും മാന്ദിയും", en: "Dosha & Maandi Truth" }, lang),
      title: pick7({
        kn: `೧೨. ದೋಷಗಳು ಮತ್ತು ಮಾಂದಿ ಗಂಟು — ಭಯವಿಲ್ಲದ ಸತ್ಯ ಮತ್ತು ಪರಿಹಾರ ಕವಚ`,
        mr: `१२. दोष व मांदी गाठ — भीतीविरहित सत्य आणि अचूक उपाय`,
        hi: `१२. दोष और मांदी की गांठ — भयमुक्त सत्य व सटीक सुरक्षा कवच`,
        te: `12. దోషాలు & మాంది ప్రభావం — భయం లేని నిజం మరియు పరిహార కవచం`,
        ta: `12. தோஷங்கள் & மாந்தி முடிச்சு — பயமற்ற உண்மையும் பாதுகாப்புக் கவசமும்`,
        ml: `12. ദോഷങ്ങളും മാന്ദി കെട്ടും — ഭയരഹിത സത്യവും പ്രതിവിധിയും`,
        en: `12. Doshas & Maandi Knot — Truth Without Fear, Example & Shield`,
      }, lang),
      actBadge: actLabel(12),
      scene: "karmic-storm",
      diagramKind: "dosha-shield",
      sfxBadgeSpreadA: pick7({ kn: "⚡ ದೋಷ ಪರಿಶೀಲನೆ", mr: "⚡ दोष तपासणी", hi: "⚡ दोष विश्लेषण", te: "⚡ దోష పరిశీలన", ta: "⚡ தோஷ ஆய்வு", ml: "⚡ ദോഷപരിശോധന", en: "⚡ Dosha Audit" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🛡️ ಶಾಂತಿ ಕವಚ", mr: "🛡️ शांती कवच", hi: "🛡️ शांति कवच", te: "🛡️ శాంతి కవచం", ta: "🛡️ சாந்தி கவசம்", ml: "🛡️ ശാന്തി കവചം", en: "🛡️ Calm Shield" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಜಾಗರೂಕತಾ ತಪಾಸಣೆ", mr: "सावधानता तपासणी", hi: "सावधानी जांच", te: "జాగ్రత్త పరిశీలన", ta: "கவனப் பரிசோதனை", ml: "ജാഗ്രതാ പരിശോധന", en: "Caution Check" }, lang), value: doshaSummaryList.slice(0, 44) },
        { label: pick7({ kn: "ಸಣ್ಣ ತಡೆಯ ಬಿಂದು (ಮಾಂದಿ)", mr: "लहान अडथळा बिंदू (मांदी)", hi: "हल्का विलंब बिंदु (मांदी)", te: "చిన్న జాగ్రత్త స్థానం (మాంది)", ta: "சிறு கவன புள்ளி (மாந்தி)", ml: "ചെറിയ കരുതൽ സ്ഥാനം", en: "Patience Spot (Maandi)" }, lang), value: `${n(m25Core.maandiHouse)} • ${m25Core.maandiRashiName}` },
        { label: pick7({ kn: "ತಾಳ್ಮೆ ಬೇಕಾದ ಕ್ಷೇತ್ರ", mr: "संयम ठेवण्याचे क्षेत्र", hi: "धैर्य रखने का क्षेत्र", te: "ఓర్పు అవసరమైన స్థానం", ta: "பொறுமை தேவைப்படும் பகுதி", ml: "ക്ഷമ വേണ്ട മേഖല", en: "Extra Patience Area" }, lang), value: `${pick7({ kn: "ಕ್ಷೇತ್ರ", mr: "स्थान", hi: "क्षेत्र", te: "స్థానం", ta: "பகுதி", ml: "മേഖല", en: "Area" }, lang)} ${n(m25Core.extendedPrecision.badhakaHouse)} (${m25Core.extendedPrecision.badhakaInfo.lordName})` },
      ],
      narratorIntro: pick7({
        kn: `ಅನೇಕರು 'ದೋಷ' ಎಂಬ ಪದ ಕೇಳಿದ ತಕ್ಷಣ ಭಯಪಡುತ್ತಾರೆ; ಆದರೆ ಶುದ್ಧ ಪರಾಶರ ಜ್ಯೋತಿಷ್ಯದಲ್ಲಿ ದೋಷ ಎಂದರೆ ಜೀವನದ ಯಾವ ಭಾಗದಲ್ಲಿ ನಾವು ಎಚ್ಚರಿಕೆಯಿಂದ ನಡೆಯಬೇಕು ಎಂದು ತೋರಿಸುವ 'ರಸ್ತೆಯ ಹಂಪ್ ಬೋರ್ಡ್' ಅಷ್ಟೇ! ${name}ರವರ ನಿಜವಾದ ದೋಷ ಮತ್ತು ಮಾಂದಿ ಸ್ಥಿತಿ ಇಲ್ಲಿದೆ.`,
        mr: `अनेकजण 'दोष' शब्द ऐकताच घाबरतात; पण खऱ्या ज्योतिषशास्त्रात दोष म्हणजे शिक्षा नसून, रस्त्यावरच्या वळणावर सावध करणारा 'वेग नियंत्रक' असतो! ${name} यांच्या पत्रिकेतील मांदी आणि दोषांचे वास्तव येथे पाहूया.`,
        hi: `अक्सर लोग 'दोष' शब्द सुनते ही घबरा जाते हैं; लेकिन सच्चे वैदिक ज्योतिष में दोष कोई शाप नहीं, बल्कि सड़क के मोड़ पर धीमा होने की चेतावनी देने वाला 'स्पीड-ब्रेकर बोर्ड' मात्र है! आइए ${name} के दोष व मांदी की असलियत जानें।`,
        te: `చాలామంది 'దోషం' అనే మాట వినగానే భయపడతారు; కానీ అసలైన జ్యోతిష్యంలో దోషం అంటే శిక్ష కాదు, ప్రయాణంలో ఎక్కడ జాగ్రత్తగా వెళ్ళాలో చూపే 'హెచ్చరిక బోర్డు' మాత్రమే! ${name} జాతకంలోని నిజానిజాలు చూద్దాం.`,
        ta: `பலர் 'தோஷம்' என்ற சொல்லுக்கே பயப்படுகிறார்கள்; ஆனால் உண்மையான ஜோதிடத்தில் தோஷம் என்பது தண்டனையல்ல — சாலையின் திருப்பத்தில் வேகத்தைக் குறைக்கச் சொல்லும் 'எச்சரிக்கைப் பலகை' மட்டுமே!`,
        ml: `'ദോഷം' എന്ന വാക്ക് കേൾക്കുമ്പോൾ പലരും ഭയപ്പെടാറുണ്ട്; എന്നാൽ യഥാർത്ഥ ജ്യോതിഷത്തിൽ ദോഷം ഒരു ശിക്ഷയല്ല — ജീവിതയാത്രയിൽ എവിടെയാണ് ശ്രദ്ധ വേണ്ടതെന്ന് കാണിക്കുന്ന ഒരു 'സൂചനാ ബോർഡ്' മാത്രമാണ്!`,
        en: `Too many people hear the word "Dosha" and freeze in fear — yet in authentic Jyotisha, a Dosha is never a curse; it is simply a highway sign ahead of a sharp turn telling you to slow down and steer wisely!`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಪಂಡಿತರೇ, ನನ್ನ ಕುಂಡಲಿಯಲ್ಲಿರುವ '${primaryDosha ? primaryDosha.title : "ದೋಷ ಸ್ಥಿತಿ"}' ಮತ್ತು ${n(m25Core.maandiHouse)}ನೇ ಮನೆಯ 'ಮಾಂದಿ' ಗಂಟು ನಿಜವಾಗಿಯೂ ನನ್ನ ಜೀವನದಲ್ಲಿ ಏನು ಮಾಡುತ್ತಿದೆ? ಒಂದು ಉದಾಹರಣೆಯೊಂದಿಗೆ ಅದರ ಪ್ರಭಾವ ಮತ್ತು ಸುಲಭ ಪರಿಹಾರ ತಿಳಿಸಿ.`,
        mr: `पंडितजी, माझ्या कुंडलीतील '${primaryDosha ? primaryDosha.title : "दोष स्थिती"}' आणि ${n(m25Core.maandiHouse)} व्या भावातील 'मांदी' गाठ प्रत्यक्षात माझ्या कामावर किंवा स्वभावावर काय परिणाम करते? उदाहरणासह उपाय सांगा.`,
        hi: `पंडितजी, मेरी कुंडली में '${primaryDosha ? primaryDosha.title : "दोष स्थिति"}' और ${n(m25Core.maandiHouse)}वें भाव की 'मांदी' वास्तव में जीवन के किस हिस्से को प्रभावित करती है? उदाहरण और सरल समाधान बताइए।`,
        te: `గురువుగారూ, నా జాతకంలోని '${primaryDosha ? primaryDosha.title : "దోష స్థితి"}' మరియు ${n(m25Core.maandiHouse)}వ ఇంటి 'మాంది' నా జీవితంపై నిజంగా ఎలాంటి ప్రభావం చూపుతున్నాయి? ఉదాహరణతో సరైన పరిహారం చెప్పండి.`,
        ta: `குருவே, என் ஜாதகத்தில் '${primaryDosha ? primaryDosha.title : "தோஷ நிலை"}' மற்றும் ${n(m25Core.maandiHouse)}-ம் வீட்டு 'மாந்தி' முடிச்சு என் வாழ்வில் என்ன செய்கின்றன? உதாரணத்துடன் எளிய பரிகாரம் கூறுங்கள்.`,
        ml: `പണ്ഡിറ്റ്, എന്റെ ജാതകത്തിലെ '${primaryDosha ? primaryDosha.title : "ദോഷനില"}' എന്നതും ${n(m25Core.maandiHouse)}-ാം ഭാവത്തിലെ 'മാന്ദി'യും ജീവിതത്തിൽ എന്താണ് ചെയ്യുന്നത്? ഉദാഹരണവും ശരിയായ പ്രതിവിധിയും പറഞ്ഞുതരൂ.`,
        en: `Pandit, what is '${primaryDosha ? primaryDosha.title : "my chart Dosha balance"}' and Maandi in House ${n(m25Core.maandiHouse)} actually doing in my life right now, and how do I handle them calmly with real-world remedies?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ತಪಾಸಣೆ: ${doshaSummaryList}. ${n(m25Core.maandiHouse)}ನೇ ಕ್ಷೇತ್ರದಲ್ಲಿ (${m25Core.storyCtx.maandiDomainAffected}) ಹಾಗೂ ತಾಳ್ಮೆ ಪರೀಕ್ಷಾ ಕ್ಷೇತ್ರದಲ್ಲಿ ${m25Core.extendedPrecision.badhakaInfo.lordName} ಮಾರ್ಗದರ್ಶನವಿದೆ.`,
        mr: `तपासणी: ${doshaSummaryList}. ${n(m25Core.maandiHouse)} व्या भावात (${m25Core.storyCtx.maandiDomainAffected}) व संयम क्षेत्रात ${m25Core.extendedPrecision.badhakaInfo.lordName} यांची स्थिती आहे.`,
        hi: `जांच परिणाम: ${doshaSummaryList}। ${n(m25Core.maandiHouse)}वें क्षेत्र (${m25Core.storyCtx.maandiDomainAffected}) तथा धैर्य-परीक्षा क्षेत्र के स्वामी ${m25Core.extendedPrecision.badhakaInfo.lordName} का विवरण यहाँ है।`,
        te: `పరిశీలన: ${doshaSummaryList}. ${n(m25Core.maandiHouse)}వ స్థానంలో (${m25Core.storyCtx.maandiDomainAffected}) మరియు ఓర్పు అవసరమైన ప్రాంతంలో ${m25Core.extendedPrecision.badhakaInfo.lordName} ఉన్నారు.`,
        ta: `ஆய்வு: ${doshaSummaryList}. ${n(m25Core.maandiHouse)}-ம் பகுதியில் (${m25Core.storyCtx.maandiDomainAffected}) மற்றும் பொறுமைப் பகுதியில் ${m25Core.extendedPrecision.badhakaInfo.lordName} உள்ளன.`,
        ml: `പരിശോധന: ${doshaSummaryList}. ${n(m25Core.maandiHouse)}-ാം മേഖലയിലും (${m25Core.storyCtx.maandiDomainAffected}) കരുതൽ മേഖലയിലും ${m25Core.extendedPrecision.badhakaInfo.lordName} സ്ഥിതി ചെയ്യുന്നു.`,
        en: `Checkup summary: ${doshaSummaryList}. A small patience checkpoint (${m25Core.storyCtx.maandiDomainAffected}) simply invites calm planning with guide planet ${m25Core.extendedPrecision.badhakaInfo.lordName}.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        primaryDosha
          ? pick7({
              kn: `${name}, ಮೊದಲು ನಿರಾಳರಾಗಿ — ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ '${primaryDosha.title}' (${primaryDosha.severityLabel}) ಕಂಡುಬಂದಿದ್ದರೂ, ಇದು ನಿಮ್ಮನ್ನು ತಡೆಯುವ ಶಾಪವಲ್ಲ. ನಿಜವಾಗಿ ಇದು ಮಾಡುತ್ತಿರುವುದೇನೆಂದರೆ: ${primaryDosha.doingNow}. ಜೊತೆಗೆ ${n(m25Core.maandiHouse)}ನೇ ಮನೆಯ (${m25Core.maandiRashiName}) ಮಾಂದಿಯು '${m25Core.storyCtx.maandiDomainAffected}' ವಿಚಾರದಲ್ಲಿ ಕೆಲವೊಮ್ಮೆ ಸಣ್ಣ ವಿಳಂಬ ಅಥವಾ ಅನಗತ್ಯ ಸಂದೇಹ ತರುತ್ತದೆ — ಕಾರಣ ಮತ್ತು ಪರಿಣಾಮ ಗೊತ್ತಾದರೆ ಈ ಎರಡೂ ಪೂರ್ಣ ನಿಯಂತ್ರಣಕ್ಕೆ ಬರುತ್ತವೆ.`,
              mr: `${name}, आधी निर्धास्त व्हा — तुमच्या कुंडलीत '${primaryDosha.title}' (${primaryDosha.severityLabel}) असला तरी तो कोणतीही अडचण नसून फक्त एक सावधानता आहे: ${primaryDosha.doingNow}. तसेच ${n(m25Core.maandiHouse)} व्या भावातील मांदी '${m25Core.storyCtx.maandiDomainAffected}' बाबतीत कधीतरी लहान विलंब किंवा मनात शंका निर्माण करते; कारण समजल्यावर त्यावर पूर्ण ताबा मिळवता येतो.`,
              hi: `${name}, सबसे पहले निश्चिंत हो जाएँ — आपकी कुंडली में '${primaryDosha.title}' (${primaryDosha.severityLabel}) दिख रहा है, पर यह कोई अभिशाप नहीं बल्कि एक कर्म-चेतावनी है: ${primaryDosha.doingNow}। साथ ही ${n(m25Core.maandiHouse)}वें भाव की मांदी '${m25Core.storyCtx.maandiDomainAffected}' से जुड़े निर्णयों में कभी-कभी हल्का विलंब या उलझन लाती है — जागरूक होते ही इसका असर घट जाता है।`,
              te: `${name}, ముందుగా నిశ్చింతగా ఉండండి — మీ జాతకంలో '${primaryDosha.title}' (${primaryDosha.severityLabel}) ఉన్నా అది శాపం కాదు: ${primaryDosha.doingNow}. అలాగే ${n(m25Core.maandiHouse)}వ ఇంటి మాంది '${m25Core.storyCtx.maandiDomainAffected}' విషయంలో అప్పుడప్పుడు చిన్న ఆలస్యం లేదా సందేహం కలిగిస్తుంది — విషయం అర్థమైతే భయం ఉండదు.`,
              ta: `${name}, முதலில் பயத்தை விடுங்கள் — உங்கள் ஜாதகத்தில் '${primaryDosha.title}' (${primaryDosha.severityLabel}) இருந்தாலும் இது தடையல்ல: ${primaryDosha.doingNow}. மேலும் ${n(m25Core.maandiHouse)}-ம் வீட்டு மாந்தி '${m25Core.storyCtx.maandiDomainAffected}' பகுதியில் சில சமயம் சிறு தாமதத்தைத் தரலாம் — காரணம் தெரிந்தால் எளிதில் வெல்லலாம்.`,
              ml: `${name}, ആദ്യം പേടി മാറ്റൂ — ജാതകത്തിൽ '${primaryDosha.title}' (${primaryDosha.severityLabel}) ഉണ്ടെങ്കിലും അത് ശാപമല്ല: ${primaryDosha.doingNow}. കൂടാതെ ${n(m25Core.maandiHouse)}-ാം ഭാവത്തിലെ മാന്ദി '${m25Core.storyCtx.maandiDomainAffected}' കാര്യങ്ങളിൽ ഇടയ്ക്ക് ചെറിയ കാലതാമസം ഉണ്ടാക്കാം — അറിഞ്ഞാൽ എളുപ്പം മറികടക്കാം.`,
              en: `${name}, first take a deep breath: while '${primaryDosha.title}' (${primaryDosha.severityLabel}) appears in your calculation, it is NOT a curse blocking destiny — practically, here is what it causes: ${primaryDosha.doingNow}. Meanwhile, Maandi in House ${n(m25Core.maandiHouse)} (${m25Core.maandiRashiName}) asks for extra patience around '${m25Core.storyCtx.maandiDomainAffected}' so minor delays never rattle you.`,
            }, lang)
          : pick7({
              kn: `${name}, ನಿಮ್ಮ ಕುಂಡಲಿಯಲ್ಲಿ ಯಾವುದೇ ಭೀಕರ ಮಹಾ ದೋಷವಿಲ್ಲ ಎಂಬುದೇ ದೊಡ್ಡ ಆಶೀರ್ವಾದ! ಕೇವಲ ${n(m25Core.maandiHouse)}ನೇ ಮನೆಯ ಮಾಂದಿ (${m25Core.storyCtx.maandiDomainAffected}) ಹಾಗೂ ${n(m25Core.extendedPrecision.badhakaHouse)}ನೇ ಬಾಧಕ ಸ್ಥಾನದ ಸೂಕ್ಷ್ಮ ತಿರುವುಗಳ ಬಗ್ಗೆ ಎಚ್ಚರವಿದ್ದರೆ ಸಾಕು — ಸರಳ ಶಿಸ್ತಿನಿಂದ ಪ್ರತಿಯೊಂದು ಅಡ್ಡಿಯೂ ಮಂಜಿನಂತೆ ಕರಗಿಹೋಗುತ್ತದೆ.`,
              mr: `${name}, तुमच्या कुंडलीत कोणताही गंभीर महादोष नाही ही खूप आनंदाची गोष्ट आहे! फक्त ${n(m25Core.maandiHouse)} व्या भावातील मांदी (${m25Core.storyCtx.maandiDomainAffected}) आणि ${n(m25Core.extendedPrecision.badhakaHouse)} वे बाधक स्थान यांकडे साधी दक्षता ठेवल्यास सर्व कामे सुरळीत पार पडतील.`,
              hi: `${name}, आपकी कुंडली में कोई भारी या डरावना महादोष नहीं है — यह बहुत बड़ा सौभाग्य है! केवल ${n(m25Core.maandiHouse)}वें भाव की मांदी (${m25Core.storyCtx.maandiDomainAffected}) और ${n(m25Core.extendedPrecision.badhakaHouse)}वें बाधक स्थान पर हल्की सावधानी रखने से हर काम सहज बनता है।`,
              te: `${name}, మీ జాతకంలో పెద్ద భయానక దోషాలు లేకపోవడం మీ అదృష్టం! కేవలం ${n(m25Core.maandiHouse)}వ ఇంటి మాంది (${m25Core.storyCtx.maandiDomainAffected}) మరియు ${n(m25Core.extendedPrecision.badhakaHouse)}వ బాధక స్థానం పట్ల చిన్న జాగ్రత్త పాటిస్తే అన్నీ శుభంగా సాగుతాయి.`,
              ta: `${name}, உங்கள் ஜாதகத்தில் பெரிய அச்சமூட்டும் தோஷம் எதுவும் இல்லை என்பது பெரிய வரம்! ${n(m25Core.maandiHouse)}-ம் வீட்டு மாந்தி (${m25Core.storyCtx.maandiDomainAffected}) மற்றும் ${n(m25Core.extendedPrecision.badhakaHouse)}-ம் பாதக இடத்தில் சிறு கவனம் வைத்தாலே போதும்.`,
              ml: `${name}, നിങ്ങളുടെ ജാതകത്തിൽ കടുത്ത ദോഷങ്ങൾ ഒന്നുമില്ലെന്നത് വലിയ അനുഗ്രഹമാണ്! ${n(m25Core.maandiHouse)}-ാം ഭാവത്തിലെ മാന്ദി (${m25Core.storyCtx.maandiDomainAffected}) സൂചിപ്പിക്കുന്ന കാര്യങ്ങളിൽ ചെറിയ കരുതൽ മതി.`,
              en: `${name}, rejoice first: your birth chart carries NO terrifying heavy natal curse! You only carry ordinary life checkpoints — gentle patience around '${m25Core.storyCtx.maandiDomainAffected}' and steady pacing in Area ${n(m25Core.extendedPrecision.badhakaHouse)} — both easily mastered with awareness and timing.`,
            }, lang),
        chapText(23, 210)
      ),
      narratorExampleLead: pick7({
        kn: `ದೋಷ ಮತ್ತು ಮಾಂದಿಯನ್ನು ಹೇಗೆ ಗೆಲ್ಲಬೇಕು ಎಂಬುದನ್ನು ಪಂಡಿತರು ಕಣ್ಣು-ಕನ್ನಡಕ ಮತ್ತು ಮಳೆ-ಕೊಡೆಯ ಉದಾಹರಣೆಯಿಂದ ಹೇಳುತ್ತಾರೆ.`,
        mr: `दोषांवर मात कशी करायची हे पंडित छत्री आणि पावसाच्या सोप्या उदाहरणावरून सांगतात.`,
        hi: `दोषों के असर को शून्य कैसे करें, इसे पंडितजी बारिश और छतरी के उदाहरण से स्पष्ट करते हैं।`,
        te: `దోషాల ప్రభావాన్ని ఎలా తగ్గించుకోవాలో పండితులు గొడుగు ఉదాహరణతో వివరిస్తున్నారు.`,
        ta: `தோஷத்தை எப்படி வெல்வது என்பதை பண்டிதர் மழையும் குடையும் உதாரணத்தால் கூறுகிறார்.`,
        ml: `ദോഷങ്ങളെ എങ്ങനെ ലളിതമായി മറികടക്കാമെന്ന് പണ്ഡിറ്റ് കുടയുടെ ഉദാഹരണത്തിലൂടെ കാണിക്കുന്നു.`,
        en: `Pandit shows how simple awareness neutralizes any Dosha using the umbrella-in-rain example.`,
      }, lang),
      panditParagraph2Example: joinCleanParas(
        pick7({
          kn: `ಒಂದು ಜೀವಂತ ಉದಾಹರಣೆ ನೋಡಿ: ಹೊರಗೆ ಮಳೆ ಬರುವಾಗ ಯಾರೂ ಮಳೆಯನ್ನು ಶಪಿಸುತ್ತಾ ಕುಳಿತುಕೊಳ್ಳುವುದಿಲ್ಲ — ಕೇವಲ ಒಂದು ಗಟ್ಟಿಯಾದ 'ಕೊಡೆ' ಹಿಡಿದು ತಮ್ಮ ಕೆಲಸಕ್ಕೆ ಹೋಗುತ್ತಾರೆ! ಅಂತೆಯೇ '${m25Core.storyCtx.maandiDomainAffected}' ವಿಚಾರದಲ್ಲಿ ಕೆಲಸ ಸ್ವಲ್ಪ ನಿಧಾನವಾದಂತೆ ಕಂಡರೆ ಕೋಪಗೊಳ್ಳದೆ ಮತ್ತೊಮ್ಮೆ ತಪಾಸಣೆ ಮಾಡಿ; ${primaryDosha ? primaryDosha.exactAction : `${m25Core.localizedYogiDay} ದೇವಾಲಯ ದರ್ಶನ ಮತ್ತು ಸಣ್ಣ ಅನ್ನದಾನ`} — ಇದೇ ನಿಮ್ಮ ಪಕ್ಕಾ ಕೊಡೆ!`,
          mr: `एक छोटे उदाहरण पहा: बाहेर पाऊस पडत असेल तर आपण पावसाला दोष देत बसत नाही, तर फक्त हातात छत्री घेऊन बाहेर पडतो! तसेच '${m25Core.storyCtx.maandiDomainAffected}' मध्ये काम थोडे लांबले तरी चिडचिड न करता धीराने तपासा आणि ${primaryDosha ? primaryDosha.exactAction : `${m25Core.localizedYogiDay} प्रार्थना व दान`} करा — हीच तुमची अचूक छत्री आहे!`,
          hi: `एक सटीक उदाहरण देखें: बाहर तेज बारिश होने पर कोई बादलों को कोसता नहीं, बस एक मजबूत 'छाता' लेकर अपना काम पूरा कर लेता है! ठीक वैसे ही '${m25Core.storyCtx.maandiDomainAffected}' से जुड़े काम में हल्की देरी दिखे तो घबराने के बजाय शांत रहकर पुनर्जाँच करें और ${primaryDosha ? primaryDosha.exactAction : `${m25Core.localizedYogiDay} सरल प्रार्थना-दान`} अपनाएँ — यही आपका पक्का छाता है।`,
          te: `ఒక ఉదాహరణ చూడండి: బయట వర్షం పడుతుంటే ఎవరూ వానను తిడుతూ కూర్చోరు — ఒక మంచి 'గొడుగు' పట్టుకుని పని మీద వెళ్తారు! అలాగే '${m25Core.storyCtx.maandiDomainAffected}' విషయంలో పని కొంచెం ఆలస్యమైతే ఆవేశపడకుండా ఓపికతో సరిచూడండి; ${primaryDosha ? primaryDosha.exactAction : `${m25Core.localizedYogiDay} దైవ ప్రార్థన మరియు అన్నదానం`} మీకు బలమైన గొడుగు లాంటిది.`,
          ta: `ஒரு உதாரணம் பாருங்கள்: வெளியே மழை பெய்யும்போது யாரும் வானத்தைத் திட்டிக்கொண்டிருப்பதில்லை — கையில் ஒரு 'குடை' பிடித்துக் கொண்டு தங்கள் வேலையைத் தொடர்வார்கள்! அதேபோல் '${m25Core.storyCtx.maandiDomainAffected}' பகுதியில் சிறு தாமதம் வந்தாலும் பதறாமல் நிதானமாகச் செயல்பட்டு ${primaryDosha ? primaryDosha.exactAction : `${m25Core.localizedYogiDay} வழிபாடு மற்றும் அன்னதானம்`} செய்தால் அதுவே உங்கள் பாதுகாப்புக் குடை!`,
          ml: `ഒരു ഉദാഹരണം കാണൂ: പുറത്തു മഴ പെയ്യുമ്പോൾ ആരും മഴയെ പഴിച്ചിരിക്കാറില്ല — ഒരു 'കുട' ചൂടി സ്വന്തം ജോലിക്കു പോകുന്നു! '${m25Core.storyCtx.maandiDomainAffected}' കാര്യങ്ങളിൽ ചെറിയ താമസം തോന്നിയാൽ പരിഭ്രമിക്കാതെ കൃത്യമായി പരിശോധിച്ച് ${primaryDosha ? primaryDosha.exactAction : `${m25Core.localizedYogiDay} പ്രാർത്ഥനയും ദാനവും`} ചെയ്യുന്നത് നിങ്ങളുടെ സുരക്ഷാ കവചമാണ്.`,
          en: `Consider a downpour outside: nobody screams at rainclouds — you simply open a sturdy umbrella and walk to your destination unharmed! Whenever '${m25Core.storyCtx.maandiDomainAffected}' moves slowly, do not panic or force a rushed fix; double-check details calmly and apply your exact shield: ${primaryDosha ? primaryDosha.exactAction : `dedicated ${m25Core.localizedYogiDay} prayer and selfless charity`}.`,
        }, lang)
      ),
      narratorReflectionLead: pick7({
        kn: `ದೋಷಗಳ ಬಗ್ಗೆ ಇದ್ದ ಎಲ್ಲ ಅನಗತ್ಯ ಭಯ ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ಕರಗಿಹೋಯಿತು.`,
        mr: `दोषांविषयी असलेली सर्व अनाठायी भीती ${name} यांच्या मनातून दूर झाली.`,
        hi: `दोषों को लेकर मन में छिपा सारा भय ${name} के भीतर से गायब हो गया।`,
        te: `దోషాల గురించి ఉన్న భయమంతా ${name} మనస్సు నుండి తొలగిపోయింది.`,
        ta: `தோஷம் பற்றிய தேவையற்ற அச்சம் அனைத்தும் ${name} மனதிலிருந்து நீங்கியது.`,
        ml: `ദോഷങ്ങളെക്കുറിച്ചുള്ള അനാവശ്യ ഭയം ${name}-ന്റെ മനസ്സിൽ നിന്ന് പൂർണ്ണമായി മാറി.`,
        en: `Every trace of fear around Doshas dissolves for ${name}.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಧನ್ಯವಾದಗಳು ಗುರುಗಳೇ! 'ದೋಷ ಎಂದರೆ ಶಿಕ್ಷೆಯಲ್ಲ, ಎಚ್ಚರಿಕೆಯ ಕೊಡೆ' ಎಂಬ ಮಾತು ನನಗೆ ದೊಡ್ಡ ಧೈರ್ಯ ಕೊಟ್ಟಿತು. ಈಗ ಸರಿಯಾಗಿ 'ಈ ಕ್ಷಣ' ನನ್ನ ಜೀವನದಲ್ಲಿ ನಡೆಯುತ್ತಿರುವ ದಶೆ-ತಾರಾಬಲ ಏನು ಎಂದು ತಿಳಿಸಿ.`,
        mr: `खूप धन्यवाद पंडितजी! 'दोष म्हणजे शिक्षा नसून फक्त छत्री आहे' या विचाराने खूप धीर दिला. आता सध्या 'आत्ता या क्षणी' कोणती महादशा, भुक्ती व ताराबल सुरू आहे ते सांगा.`,
        hi: `हृदय से आभार गुरुजी! 'दोष अभिशाप नहीं बल्कि बारिश में छाता हैं' — यह जानकर मन हल्का हो गया। अब कृपया 'इस समय' मेरे जीवन में क्या चल रहा है (महादशा-भुक्ति और ताराबल), वह बताइए।`,
        te: `ధన్యవాదాలు గురువుగారూ! దోషం అంటే భయం కాదు, గొడుగు లాంటి జాగ్రత్త అని చాలా బాగా చెప్పారు. ఇప్పుడు 'ప్రస్తుతం' నా జీవితంలో ఏమి జరుగుతోంది (దశ-భుక్తి-తారాబలం)?`,
        ta: `மிக்க நன்றி குருவே! தோஷம் என்பது தண்டனையல்ல, மழையில் குடை என்ற விளக்கம் பெரும் தைரியத்தைத் தந்தது. இப்போது 'நடப்பு காலத்தில்' (தசை-புக்தி-தாராபலம்) என்ன நடக்கிறது என்பதைக் கூறுங்கள்.`,
        ml: `നന്ദി പണ്ഡിറ്റ്! ദോഷം ശിക്ഷയല്ല, ഒരു കുട പോലെ കരുതലാണെന്ന അറിവ് വലിയ ആത്മവിശ്വാസം തന്നു. ഇനി 'ഇപ്പോൾ' എന്റെ ജീവിതത്തിൽ നടക്കുന്ന ദശാ-ഭുക്തി ഫലങ്ങൾ പറഞ്ഞുതരൂ.`,
        en: `What a relief — seeing Dosha as an umbrella instead of a curse removes all fear! Now zoom straight into what is happening RIGHT NOW in my Mahadasha, Bhukti, and Tarabala.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ನಿರ್ಭಯ ಧೈರ್ಯ ನಿಮ್ಮದಾಗಲಿ — ಈಗ ಸರಿಯಾಗಿ 'ಈ ಕ್ಷಣದ' ಕಾಲಯಂತ್ರವನ್ನು ೧೩ನೇ ಅಧ್ಯಾಯದಲ್ಲಿ ತಿರುಗಿಸೋಣ.`,
        mr: `निर्भय आत्मविश्वास सदा सोबत राहो — आता थेट 'सध्याच्या घडीला' काय सुरू आहे ते १३ व्या अध्यायात पाहूया.`,
        hi: `आप सदा निर्भय रहें — आइए अब १३वें अध्याय में 'वर्तमान क्षण' के महादशा-चक्र और ताराबल को देखते हैं।`,
        te: `మీలో నిర్భయమైన ధైర్యం వెలగాలి — ఇప్పుడు సరిగ్గా 'ఈ సమయంలో' జరుగుతున్న దశ-భుక్తిని 13వ అధ్యాయంలో చూద్దాం.`,
        ta: `பயமற்ற துணிவு உங்களிடம் நிலைக்கட்டும் — இப்போது 'நடப்பு காலம்' பற்றிய 13-ம் அத்தியாயத்தைப் பார்ப்போம்.`,
        ml: `നിർഭയമായ ആത്മവിശ്വാസം എന്നും ഉണ്ടാകട്ടെ — ഇനി 'ഈ നിമിഷത്തിലെ' ദശാ-ഭുക്തി ഫലങ്ങളുടെ 13-ാം അധ്യായത്തിലേക്ക്.`,
        en: `Walk fearlessly — now we turn to Chapter 13 to spotlight what is actively unfolding RIGHT NOW.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 13 — HAPPENING RIGHT NOW: DASHA, BHUKTI, TARABALA & BHRIGU BINDU
    // =========================================================================
    {
      chapterNumber: 13,
      domainTag: pick7({ kn: "ಈ ಕ್ಷಣದ ದಶೆ-ಭುಕ್ತಿ & ತಾರಾಬಲ", mr: "सध्याची दशा, भुक्ती व ताराबल", hi: "वर्तमान दशा-भुक्ति व ताराबल", te: "ప్రస్తుత దశ-భుక్తి & తారాబలం", ta: "நடப்பு தசை-புக்தி & தாராபலம்", ml: "നിലവിലെ ദശ-ഭുക്തി & താരാബലം", en: "Right Now (Dasha & Tarabala)" }, lang),
      title: pick7({
        kn: `೧೩. ಈಗಿನ ಕ್ಷಣದ ಮಹಾರಹಸ್ಯ — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} & ತಾರಾಬಲ`,
        mr: `१३. आत्ता या घडीचे वास्तव — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} व ताराबल`,
        hi: `१३. इस समय क्या घटित हो रहा है — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} एवं ताराबल`,
        te: `13. ప్రస్తుతం జరుగుతున్నది ఇదే — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} & తారాబలం`,
        ta: `13. இப்போது நடப்பது என்ன? — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} & தாராபலம்`,
        ml: `13. ഇപ്പോൾ ജീവിതത്തിൽ നടക്കുന്നത് — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} & താരാബലം`,
        en: `13. Happening Right Now — ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}, Tarabala & Bhrigu Bindu`,
      }, lang),
      actBadge: actLabel(13),
      scene: "nakshatra-night",
      diagramKind: "dasha-compass",
      sfxBadgeSpreadA: pick7({ kn: "⏱️ ಪ್ರಸ್ತುತ ಕಾಲ", mr: "⏱️ वर्तमान काळ", hi: "⏱️ वर्तमान समय", te: "⏱️ ప్రస్తుత సమయం", ta: "⏱️ நடப்பு காலம்", ml: "⏱️ ഇപ്പോഴത്തെ സമയം", en: "⏱️ Live Dasha" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🌟 ತಾರಾಬಲ ದಿಕ್ಸೂಚಿ", mr: "🌟 ताराबल दिशा", hi: "🌟 ताराबल दिशा", te: "🌟 తారాబలం", ta: "🌟 தாராபலம்", ml: "🌟 താരാബലം", en: "🌟 Cosmic Compass" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಮುಖ್ಯ ಕಾಲ / ಈಗಿನ ನಾಯಕ", mr: "मुख्य काळ / सद्य चालक", hi: "मुख्य समय / अभी संचालक", te: "ప్రధాన దశ / నేటి నాయకుడు", ta: "பெரும் காலம் / இன்றைய துணை", ml: "പ്രധാന കാലം / ഇന്നത്തെ നായകൻ", en: "Main Season / Co-Pilot" }, lang), value: `${m25Core.currentMahadasha} – ${m25Core.currentBhuktiLord}` },
        { label: pick7({ kn: "ಈ ಹಂತ ಮುಗಿಯುವ ದಿನಾಂಕ", mr: "सध्याचा टप्पा समाप्ती", hi: "वर्तमान चरण समाप्ति", te: "ఈ దశ ముగింపు", ta: "இந்தப் பருவம் முடியும் தேதி", ml: "ഈ ഘട്ടം തീരുന്ന തീയതി", en: "Phase Ends Around" }, lang), value: n(m25Core.bhuktiEndDate) },
        { label: pick7({ kn: "ವಿಶೇಷ ಭಾಗ್ಯ ಬಿಂದು", mr: "विशेष भाग्य बिंदू", hi: "विशेष सौभाग्य बिंदु", te: "విశేష అదృష్ట బిందువు", ta: "சிறப்பு அதிர்ஷ்ட புள்ளி", ml: "വിശേഷ ഭാഗ്യ ബിന്ദു", en: "Destiny Turning Sign" }, lang), value: `${m25Core.bhriguBinduRashiName} (${n(m25Core.bhriguDeg)}°)` },
      ],
      narratorIntro: pick7({
        kn: `ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ: ಜಾತಕದಲ್ಲಿ ಒಂಬತ್ತು ಗ್ರಹಗಳಿದ್ದರೂ, ಈ ತಿಂಗಳು ಮತ್ತು ಇಂದು ನಮ್ಮ ಬದುಕನ್ನು ಮುನ್ನಡೆಸುವವರು ಕೇವಲ ಇಬ್ಬರೇ — 'ಮಹಾದಶೆ' (ಹಲವು ವರ್ಷಗಳ ದೊಡ್ಡ ಋತು) ಮತ್ತು 'ಭುಕ್ತಿ' (ಈ ಕ್ಷಣದ ದೈನಂದಿನ ನಿರ್ದೇಶಕ)! ಜೊತೆಗೆ ಇಂದಿನ ತಾರಾಬಲವೂ ${name}ರವರ ಮನಃಸ್ಥಿತಿಯನ್ನು ಸ್ಪಷ್ಟಪಡಿಸುತ್ತಿದೆ.`,
        mr: `सोप्या भाषेत समजून घ्या: महादशा म्हणजे अनेक वर्षांचा मुख्य काळ आणि भुक्ती म्हणजे आजचे दैनंदिन निर्णय चालवणारा सह-दिग्दर्शक! आजचे ताराबल ${name} यांच्या सद्य परिस्थितीचा अचूक आरसा दाखवते.`,
        hi: `सरल भाषा में समझें: महादशा जीवन के कई वर्षों का मुख्य मौसम है, जबकि भुक्ति आज इसी महीने आपकी दिनचर्या चलाने वाला संचालक! आज का ताराबल ${name} के वर्तमान समय का सटीक दृश्य खोलता है।`,
        te: `సులభంగా అర్థం చేసుకోండి: మహాదశ అంటే కొన్ని ఏళ్ల పాటు ఉండే ప్రధాన కాలం, భుక్తి అంటే ఈ రోజు మన పనులను నడిపించే ఉప-నాయకుడు! నేటి తారాబలం ప్రస్తుత స్థితిని స్పష్టంగా చూపుతోంది.`,
        ta: `எளிமையாகப் புரிந்துகொள்ளுங்கள்: மகாதசை என்பது பல ஆண்டுப் பருவம், புக்தி என்பது இன்றைய அன்றாடச் செயல்களை இயக்கும் துணை இயக்குநர்! இன்றைய தாராபலம் நிகழ்காலத்தைத் தெளிவாகக் காட்டுகிறது.`,
        ml: `ലളിതമായി മനസ്സിലാക്കാം: മഹാദശ എന്നാൽ വർഷങ്ങൾ നീളുന്ന പ്രധാന കാലാവസ്ഥ, ഭുക്തി എന്നാൽ ഇന്ന് ജീവിതരംഗം നയിക്കുന്ന സഹ-സംവിധായകൻ! ഇന്നത്തെ താരാബലം ഇപ്പോഴത്തെ അവസ്ഥ വ്യക്തമാക്കുന്നു.`,
        en: `Think of it simply: "Main Season" (Mahadasha) sets the multi-year climate of your life, while "Active Co-Pilot" (Bhukti) directs what is actually unfolding TODAY! Together they put a bright spotlight on right now.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ಸರಿಯಾಗಿ ಈ ತಿಂಗಳು ಮತ್ತು ${n(m25Core.bhuktiEndDate)} ರವರೆಗೆ ನಡೆಯುತ್ತಿರುವ '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' ದಶೆಯಲ್ಲಿ ನನ್ನ ಮನಸ್ಸಿನಲ್ಲಿರುವ ತುಡಿತವೇನು? ಈಗ ನಾನು ಆತುರಪಡಬೇಕೇ ಅಥವಾ ಕಾಯಬೇಕೇ?`,
        mr: `पंडितजी, आत्ता सुरू असलेल्या '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' (${n(m25Core.bhuktiEndDate)} पर्यंत) काळात नेमके काय घडत आहे? सध्या मी कोणता निर्णय घ्यावा आणि कशापासून थांबावे?`,
        hi: `पंडितजी, अभी ${n(m25Core.bhuktiEndDate)} तक चल रही '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' दशा मेरे भीतर किस बदलाव को जन्म दे रही है? अभी मुझे तेजी दिखानी चाहिए या ठहरना चाहिए?`,
        te: `గురువుగారూ, ప్రస్తుతం ${n(m25Core.bhuktiEndDate)} వరకు నడుస్తున్న '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' కాలంలో నా జీవితంలో ఏమి జరుగుతోంది? ఇప్పుడు తొందరపడాలా లేక ఓపిక పట్టాలా?`,
        ta: `குருவே, இப்போது ${n(m25Core.bhuktiEndDate)} வரை நடக்கும் '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' காலம் என் வாழ்வில் என்ன மாற்றத்தை ஏற்படுத்துகிறது? இப்போது விரைந்து செயல்படலாமா?`,
        ml: `പണ്ഡിറ്റ്, ഇപ്പോൾ ${n(m25Core.bhuktiEndDate)} വരെ നടക്കുന്ന '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' കാലഘട്ടം എന്റെ ജീവിതത്തിൽ എന്താണ് ഒരുക്കുന്നത്? ഇപ്പോൾ വേഗത്തിൽ നീങ്ങണോ അതോ ക്ഷമയോടെ കാക്കണോ?`,
        en: `Pandit, what is this active '${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord}' period (running until ${m25Core.bhuktiEndDate}) quietly reshaping in my life right now, and should I push fast or pace carefully?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಸಕ್ರಿಯ ಚಕ್ರ: ${m25Core.currentMahadasha} (${m25Core.extendedPrecision.mahaNatureLabel}) → ${m25Core.currentBhuktiLord} (${n(m25Core.bhuktiEndDate)}), ಇಂದಿನ ತಾರಾಬಲ: ${m25Core.extendedPrecision.taraLabelLocalized}.`,
        mr: `सक्रिय काल: ${m25Core.currentMahadasha} → ${m25Core.currentBhuktiLord} (${n(m25Core.bhuktiEndDate)}), आजचे ताराबल: ${m25Core.extendedPrecision.taraLabelLocalized}.`,
        hi: `सक्रिय चक्र: ${m25Core.currentMahadasha} → ${m25Core.currentBhuktiLord} (${n(m25Core.bhuktiEndDate)}), आज का ताराबल: ${m25Core.extendedPrecision.taraLabelLocalized}।`,
        te: `ప్రస్తుత చక్రం: ${m25Core.currentMahadasha} → ${m25Core.currentBhuktiLord} (${n(m25Core.bhuktiEndDate)}), నేటి తారాబలం: ${m25Core.extendedPrecision.taraLabelLocalized}.`,
        ta: `நடப்பு சுழற்சி: ${m25Core.currentMahadasha} → ${m25Core.currentBhuktiLord} (${n(m25Core.bhuktiEndDate)}), இன்றைய தாராபலம்: ${m25Core.extendedPrecision.taraLabelLocalized}.`,
        ml: `നടപ്പ് ദശ: ${m25Core.currentMahadasha} → ${m25Core.currentBhuktiLord} (${n(m25Core.bhuktiEndDate)}), ഇന്നത്തെ താരാബലം: ${m25Core.extendedPrecision.taraLabelLocalized}.`,
        en: `Active Wheel: ${m25Core.currentMahadasha} Mahadasha / ${m25Core.currentBhuktiLord} Bhukti until ${m25Core.bhuktiEndDate} • Today's Tarabala: ${m25Core.extendedPrecision.taraLabelLocalized}.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        chapText(7, 460),
        pick7({
          kn: ` ಇಂದಿನ ತಾರಾಬಲ '${m25Core.extendedPrecision.taraLabelLocalized}' ಹಾಗೂ ನಿಮ್ಮ ${m25Core.bhriguBinduRashiName} ಭೃಗು ಬಿಂದುವಿನ ಜಾಗೃತಿಯು ಹಳೆಯ ಗೊಂದಲಗಳಿಂದ ಹೊರಬಂದು ಸ್ಪಷ್ಟ ದಿಕ್ಕು ಆರಿಸುವಂತೆ ಕರೆಯುತ್ತಿದೆ.`,
          mr: ` आजचे ताराबल '${m25Core.extendedPrecision.taraLabelLocalized}' आणि ${m25Core.bhriguBinduRashiName} भृगु बिंदू जुन्या संभ्रमातून बाहेर पडून स्पष्ट दिशा निवडण्यास मदत करत आहेत.`,
          hi: ` आज का ताराबल '${m25Core.extendedPrecision.taraLabelLocalized}' और ${m25Core.bhriguBinduRashiName} भृगु बिंदु आपको पुरानी दुविधा से निकालकर स्पष्ट राह दे रहे हैं।`,
          te: ` ఈ రోజు తారాబలం '${m25Core.extendedPrecision.taraLabelLocalized}' మరియు ${m25Core.bhriguBinduRashiName} భృగు బిందువు పాత సందేహాలను వీడి స్పష్టమైన దారిని చూపుతున్నాయి.`,
          ta: ` இன்றைய தாராபலம் '${m25Core.extendedPrecision.taraLabelLocalized}' மற்றும் ${m25Core.bhriguBinduRashiName} பிருகு பிந்து பழைய குழப்பத்திலிருந்து தெளிவான பாதையைத் திறக்கின்றன.`,
          ml: ` ഇന്നത്തെ താരാബലം '${m25Core.extendedPrecision.taraLabelLocalized}' എന്നതും ${m25Core.bhriguBinduRashiName} ഭൃഗു ബിന്ദുവും പഴയ ആശയക്കുഴപ്പങ്ങളിൽ നിന്ന് പുതിയ വ്യക്തത നൽകുന്നു.`,
          en: ` Paired with today's live Tarabala (${m25Core.extendedPrecision.taraLabelLocalized}) and your Bhrigu Bindu destiny knot in ${m25Core.bhriguBinduRashiName}, you are actively clearing outworn routines to focus on what endures.`,
        }, lang)
      ),
      narratorExampleLead: pick7({
        kn: `ಈ ಕ್ಷಣದ ದಶಾ ಸಂಧಿ ಮತ್ತು ವೇಗವನ್ನು ಪಂಡಿತರು ಸಿನಿಮಾ ದೃಶ್ಯ ಬದಲಾವಣೆಯ ಉದಾಹರಣೆಯಿಂದ ತೋರಿಸುತ್ತಾರೆ.`,
        mr: `दशा-भुक्तीचा सध्याचा वेग पंडित नाटकाच्या पुढच्या अंकाच्या उदाहरणाने समजावतात.`,
        hi: `वर्तमान दशा की इस गति को पंडितजी फिल्म के सीन बदलने के सटीक उदाहरण से समझाते हैं।`,
        te: `ప్రస్తుత దశ-భుక్తి ఎలా పనిచేస్తుందో పండితులు సినిమా సన్నివేశం ఉదాహరణతో చెబుతున్నారు.`,
        ta: `நடப்பு தசை-புக்தி மாற்றத்தை பண்டிதர் திரைப்படக் காட்சி மாற்ற உதாரணத்தால் விளக்குகிறார்.`,
        ml: `ഇപ്പോഴത്തെ ദശാമാറ്റത്തെ പണ്ഡിറ്റ് ഒരു ചലച്ചിത്ര രംഗമാറ്റത്തിന്റെ ഉദാഹരണത്തിലൂടെ കാണിക്കുന്നു.`,
        en: `Pandit explains this active period with a vivid cinema-scene transition example.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಜೀವಂತ ಉದಾಹರಣೆ ನೋಡಿ: ನಾಟಕ ಅಥವಾ ಸಿನಿಮಾದಲ್ಲಿ ಒಂದು ದೃಶ್ಯ ಮುಗಿದು ಮುಂದಿನ ದೊಡ್ಡ ದೃಶ್ಯಕ್ಕೆ ಪರದೆ ಬದಲಾಗುವಾಗ ಕೆಲವು ಸೆಕೆಂಡ್ ದೀಪ ಮಂದವಾಗುತ್ತದೆ — ಆ ಕ್ಷಣ ಕಥೆ ನಿಂತಿದೆ ಎಂದಲ್ಲ, ವೇದಿಕೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ ಎಂದರ್ಥ! ಈಗ ${n(m25Core.bhuktiEndDate)}ರವರೆಗೆ ದೊಡ್ಡ ಒಪ್ಪಂದ ಅಥವಾ ಹಠಾತ್ ಬದಲಾವಣೆಗಿಂತ ದಾಖಲೆ ಸಿದ್ಧತೆ, ಸಂಬಂಧ ಗಟ್ಟಿಗೊಳಿಸುವುದು ಮತ್ತು ಕೌಶಲ್ಯ ತಯಾರಿ ಮಾಡಿಕೊಳ್ಳಿ — ಮುಂದಿನ ದೃಶ್ಯದಲ್ಲಿ ವೇದಿಕೆ ನಿಮಗಾಗಿ ಬೆಳಗುತ್ತದೆ.`,
        mr: `एक उदाहरण पहा: नाटकात एक अंक संपून पुढच्या भव्य प्रवेशाची तयारी सुरू असताना मंचावरील दिवे थोडा वेळ मंद होतात — तेव्हा कथा थांबलेली नसते, तर मोठ्या प्रवेशाची तयारी सुरू असते! ${n(m25Core.bhuktiEndDate)} पर्यंत घाईघाईत मोठी जोखीम घेण्याऐवजी तुमची तयारी, कागदपत्रे आणि कौशल्य पक्के करून ठेवा; पुढचा प्रवेश अतिशय प्रभावी असेल.`,
        hi: `एक सजीव उदाहरण देखें: नाटक या फिल्म में जब एक अध्याय पूरा होकर अगला बड़ा सीन सजता है, तब मंच की रोशनी कुछ पल धीमी होती है — इसका अर्थ कहानी रुकना नहीं, बल्कि भव्य तैयारी है! अभी ${n(m25Core.bhuktiEndDate)} तक जल्दबाजी में बड़ा जुआ खेलने के बजाय अपनी योजना, दस्तावेज और कौशल पक्का कीजिए — अगले दृश्य में पूरा मंच आपका होगा।`,
        te: `ఒక ఉదాహరణ చూడండి: నాటకంలో ఒక అంకం ముగిసి తదుపరి అద్భుత దృశ్యానికి రంగస్థలం మారేటప్పుడు లైట్లు కాసేపు మందగిస్తాయి — అక్కడ కథ ఆగిపోలేదు, కొత్త సన్నివేశం సిద్ధమవుతోంది! కాబట్టి ${n(m25Core.bhuktiEndDate)} వరకు తొందరపాటు నిర్ణయాల కంటే మీ పత్రాలు, ప్రణాళిక మరియు నైపుణ్యాలను సిద్ధం చేసుకోండి.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: நாடகத்தில் ஒரு காட்சி முடிந்து அடுத்த பிரம்மாண்ட காட்சிக்கு மேடை மாறும்போது சில விநாடிகள் விளக்கு மங்கும் — அப்போது கதை நிற்கவில்லை, மேடை தயாராகிறது! அதுபோல ${n(m25Core.bhuktiEndDate)} வரை அவசர முடிவுகளைத் தவிர்த்து ஆவணங்களையும் திறமைகளையும் தயார் செய்யுங்கள்; அடுத்த காட்சி உங்கள் வெற்றிக்கானதே.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: നാടകത്തിൽ ഒരു രംഗം കഴിഞ്ഞ് അടുത്ത വലിയ രംഗം ഒരുങ്ങുമ്പോൾ അല്പസമയം വെളിച്ചം കുറയും — അപ്പോൾ കഥ നിലയ്ക്കുകയല്ല, പുതിയ അരങ്ങ് ഒരുങ്ങുകയാണ്! ${n(m25Core.bhuktiEndDate)} വരെ തിരക്കിട്ട തീരുമാനങ്ങൾ ഒഴിവാക്കി തയ്യാറെടുപ്പുകൾ ശക്തമാക്കുക.`,
        en: `Think of a theater stage between Act One and Act Two: house lights dim briefly while crew roll grand new scenery into place — the play never stopped, the spotlight is simply resetting! Through ${m25Core.bhuktiEndDate}, resist impulsive leaps and instead organize paperwork, refine your craft, and anchor daily calm so you step onto the next illuminated stage ready.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಈ ಕ್ಷಣದ ಮೌನ ತಯಾರಿಯ ಬೆಲೆಯನ್ನು ${name} ಸ್ಪಷ್ಟವಾಗಿ ಅರಿತರು.`,
        mr: `सध्याच्या तयारीच्या टप्प्याचे महत्त्व ${name} यांच्या लक्षात आले.`,
        hi: `वर्तमान तैयारी-काल का सही मर्म ${name} को पूरी तरह समझ आ गया।`,
        te: `ప్రస్తుత సిద్ధతా సమయం యొక్క విలువను ${name} చక్కగా అర్థం చేసుకున్నారు.`,
        ta: `நிகழ்காலத் தயாரிப்புக் கட்டத்தின் மதிப்பை ${name} உணர்ந்து கொண்டார்.`,
        ml: `ഇപ്പോഴത്തെ തയ്യാറെടുപ്പിന്റെ പ്രാധാന്യം ${name} നന്നായി തിരിച്ചറിഞ്ഞു.`,
        en: `${name} recognizes the exact rhythm of right now.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಅಬ್ಬಾ, ನನ್ನ ಮನಸ್ಸಿನಲ್ಲಿ ಇದ್ದ ಅದೇ ಪ್ರಶ್ನೆಗೆ ನಿಖರ ಉತ್ತರ ಸಿಕ್ಕಿತು — ಇದು ಕಾಯುವ ಸಮಯವಲ್ಲ, ತಯಾರಿ ಮಾಡಿಕೊಳ್ಳುವ ಸಮಯ! ಈಗ ಆಕಾಶದಲ್ಲಿ ಈಗ ಸಂಚರಿಸುತ್ತಿರುವ ಶನಿ-ಗುರು-ರಾಹು ಗೋಚಾರ ಏನು ಹೇಳುತ್ತಿವೆ ನೋಡೋಣ.`,
        mr: `अप्रतिम! ही तर भव्य प्रवेशाची तयारी सुरू आहे — हे ऐकून खूप समाधान वाटले. आता आकाशात सध्या सुरू असलेले शनी, गुरू आणि राहू-केतू गोचर काय परिणाम देतात ते सांगा.`,
        hi: `वाह! यह जानकर मन शांत हुआ कि अभी का ठहराव अगले बड़े दृश्य की तैयारी है। अब कृपया वर्तमान आकाश में चल रहे शनि, गुरु और राहु-केतु गोचर का प्रभाव बताइए।`,
        te: `అద్భుతం గురువుగారూ! ఇది వెనుకడుగు కాదు, కొత్త దృశ్యం కోసం సిద్ధమయ్యే సమయమని తెలిసి ధైర్యం వచ్చింది. ఇప్పుడు శని, గురు, రాహు గోచార స్థితిని చెప్పండి.`,
        ta: `அருமை குருவே! இது தடையல்ல, அடுத்த காட்சிக்கான தயாரிப்பு நேரம் என்பது தெளிவானது. இப்போது சனி, குரு, ராகு-கேது கோசார பலன்களைக் கூறுங்கள்.`,
        ml: `ഗംഭീരം പണ്ഡിറ്റ്! ഇത് തളർച്ചയല്ല, അടുത്ത ഘട്ടത്തിനുള്ള ഒരുക്കമാണെന്ന് മനസ്സിലായി. ഇനി ഇപ്പോഴത്തെ ശനി, വ്യാഴം, രാഹു-കേതു ഗോചരഫലങ്ങൾ പറഞ്ഞുതരൂ.`,
        en: `That stage-shift metaphor explains everything I've been feeling lately! Now let's check the live sky weather: Saturn, Jupiter, and Rahu–Ketu Gochara.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ತಾರಾಬಲ ಸದಾ ಶುಭ ತಾರೆಗಳ ಕಡೆಗೆ ಸಾಗಲಿ — ಈಗ ೧೪ನೇ ಅಧ್ಯಾಯದಲ್ಲಿ ಆಕಾಶದ ಶನಿ-ಗುರು ಗೋಚಾರವನ್ನು ಓದೋಣ.`,
        mr: `आजची तयारी उद्याच्या यशाची नांदी ठरो — आता १४ व्या अध्यायात शनी, गुरू व राहूचे गोचर पाहूया.`,
        hi: `वर्तमान दशा आपकी शक्ति सँवारे — आइए १४वें अध्याय में आकाश केlive ग्रह-गोचर (शनि, गुरु, राहु) देखते हैं।`,
        te: `ప్రస్తుత సమయం మీకు శుభ ఫలితాలను ఇవ్వాలి — ఇప్పుడు 14వ అధ్యాయంలో లైవ్ గోచార స్థితిని చూద్దాం.`,
        ta: `நடப்பு தசை உங்கள் திறனைப் பெருக்கட்டும் — இப்போது 14-ம் அத்தியாயத்தில் சனி, குரு கோசாரத்தைப் பார்ப்போம்.`,
        ml: `നിലവിലെ ദശ നിങ്ങളെ കൂടുതൽ കരുത്തരാക്കട്ടെ — ഇനി 14-ാം അധ്യായത്തിലെ ഗോചരഫലത്തിലേക്ക്.`,
        en: `Preparation crowns action — let us read today's moving sky weather in Chapter 14.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 14 — LIVE PLANETARY WEATHER (SHANI, GURU, RAHU/KETU GOCHARA & SAV)
    // =========================================================================
    {
      chapterNumber: 14,
      domainTag: pick7({ kn: "ಶನಿ-ಗುರು-ರಾಹು ಗೋಚಾರ", mr: "शनी, गुरू व राहू गोचर", hi: "शनि, गुरु व राहु गोचर", te: "శని, గురు, రాహు గోచారం", ta: "சனி, குரு, ராகு கோசாரம்", ml: "ശനി-വ്യാഴം-രാഹു ഗോചരം", en: "Live Sky Gochara" }, lang),
      title: pick7({
        kn: `೧೪. ಇಂದಿನ ಆಕಾಶದ ಹವಾಮಾನ — ಶನಿ, ಗುರು & ರಾಹು ಪ್ರಭಾವ`,
        mr: `१४. सध्याचे आकाश हवामान — शनी, गुरू व राहू प्रभाव`,
        hi: `१४. आकाश का वर्तमान मौसम — शनि, गुरु व राहु प्रभाव`,
        te: `14. నేటి గ్రహ వాతావరణం — శని, గురు & రాహు ప్రభావం`,
        ta: `14. இன்றைய வான் நிலை — சனி, குரு & ராகு பலன்`,
        ml: `14. ഇപ്പോഴത്തെ ഗ്രഹചലനം — ശനി, വ്യാഴം & രാഹു സ്വാധീനം`,
        en: `14. Today's Sky Weather — Saturn, Jupiter & Rahu Transits`,
      }, lang),
      actBadge: actLabel(14),
      scene: "karmic-storm",
      sfxBadgeSpreadA: pick7({ kn: "🪐 ಶನಿ ಗೋಚಾರ", mr: "🪐 शनी गोचर", hi: "🪐 शनि गोचर", te: "🪐 శని గోచారం", ta: "🪐 சனி கோசாரம்", ml: "🪐 ശനി ഗോചരം", en: "🪐 Transit Sky" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🌕 ಗುರು ದೃಷ್ಟಿ", mr: "🌕 गुरू दृष्टी", hi: "🌕 गुरु दृष्टि", te: "🌕 గురు బలం", ta: "🌕 குரு பார்வை", ml: "🌕 വ്യാഴാനുഗ്രഹം", en: "🌕 Guru Grace" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಶನಿ ಈಗ ಇರುವ ಕ್ಷೇತ್ರ", mr: "शनी सध्याचे स्थान", hi: "शनि का वर्तमान क्षेत्र", te: "శని ప్రస్తుత స్థానం", ta: "சனியின் தற்போதைய பகுதி", ml: "ശനി ഇപ്പോൾ നിൽക്കുന്ന മേഖല", en: "Saturn Today" }, lang), value: `${m25Core.shaniTransitRashi} • ${n(m25Core.shaniHouseFromMoon)}${pick7({ kn: "ನೇ ಕ್ಷೇತ್ರ", mr: "वे स्थान", hi: "वां क्षेत्र", te: "వ స్థానం", ta: "-ம் பகுதி", ml: "-ാം മേഖല", en: "th Area" }, lang)}` },
        { label: pick7({ kn: "ಗುರು ಈಗ ಇರುವ ಕ್ಷೇತ್ರ", mr: "गुरू सध्याचे स्थान", hi: "गुरु का वर्तमान क्षेत्र", te: "గురుడి ప్రస్తుత స్థానం", ta: "குருவின் தற்போதைய பகுதி", ml: "വ്യാഴം ഇപ്പോൾ നിൽക്കുന്ന മേഖല", en: "Jupiter Today" }, lang), value: `${m25Core.guruTransitRashi} • ${n(m25Core.guruHouseFromMoon)}${pick7({ kn: "ನೇ ಕ್ಷೇತ್ರ", mr: "वे स्थान", hi: "वां क्षेत्र", te: "వ స్థానం", ta: "-ம் பகுதி", ml: "-ാം മേഖല", en: "th Area" }, lang)}` },
        { label: pick7({ kn: "ರಾಹು ಇರುವ ಕ್ಷೇತ್ರ", mr: "राहू स्थान", hi: "राहु क्षेत्र", te: "రాహు స్థానం", ta: "ராகு பகுதி", ml: "രാഹു മേഖല", en: "Rahu Area" }, lang), value: `${n(m25Core.storyCtx.rahuHouseFromMoon)}${pick7({ kn: "ನೇ ಕ್ಷೇತ್ರ", mr: "वे स्थान", hi: "वां क्षेत्र", te: "వ స్థానం", ta: "-ம் பகுதி", ml: "-ാം മേഖല", en: "th Area" }, lang)}` },
      ],
      narratorIntro: pick7({
        kn: `ನಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿ ಕಾರಿನ ಎಂಜಿನ್ ಆಗಿದ್ದರೆ, ಪ್ರತಿದಿನ ಆಕಾಶದಲ್ಲಿ ತಿರುಗುತ್ತಿರುವ 'ಗೋಚಾರ ಗ್ರಹಗಳು' ಆ ರಸ್ತೆಯ ಹವಾಮಾನ! ಈಗ ${m25Core.shaniTransitRashi}ಯಲ್ಲಿ ಶನಿ, ${m25Core.guruTransitRashi}ಯಲ್ಲಿ ಗುರು ಹಾಗೂ ರಾಹು-ಕೇತುಗಳು ${name}ರವರ ಚಂದ್ರ ರಾಶಿಯ ಮೇಲೆ ಹೇಗೆ ಬೆಳಕು ಚೆಲ್ಲುತ್ತಿವೆ ನೋಡೋಣ.`,
        mr: `जन्मकुंडली हे आपल्या गाडीचे इंजिन असेल, तर आकाशातील गोचर ग्रह हे आजच्या रस्त्याचे हवामान आहे! सध्या ${m25Core.shaniTransitRashi} मधील शनी आणि ${m25Core.guruTransitRashi} मधील गुरू ${name} यांच्या चंद्र राशीवर कसा प्रभाव टाकत आहेत ते पाहूया.`,
        hi: `यदि जन्मकुंडली हमारी गाड़ी का इंजन है, तो आकाश में घूमते 'गोचर ग्रह' आज के रास्ते का मौसम हैं! आइए देखें ${m25Core.shaniTransitRashi} में शनि और ${m25Core.guruTransitRashi} में गुरु ${name} की चन्द्र राशि पर कैसा मौसम बना रहे हैं।`,
        te: `జన్మ కుండలి మన కారు ఇంజిన్ అయితే, ఆకాశంలో తిరిగే 'గోచార గ్రహాలు' ఆ రహదారి వాతావరణం! ప్రస్తుతం ${m25Core.shaniTransitRashi}లో శని, ${m25Core.guruTransitRashi}లో గురుడు ${name} రాశిపై ఎలాంటి ప్రభావం చూపుతున్నారో చూద్దాం.`,
        ta: `பிறப்பு ஜாதகம் உங்கள் வாகனத்தின் இயந்திரம் என்றால், வானில் சுற்றும் 'கோசார கிரகங்கள்' அன்றைய வானிலை! இப்போது ${m25Core.shaniTransitRashi} சனியும் ${m25Core.guruTransitRashi} குருவும் ${name} ராசிக்கு எப்படி உதவுகிறார்கள் என்று பார்ப்போம்.`,
        ml: `ജന്മജാതകം നമ്മുടെ വാഹനത്തിന്റെ എൻജിൻ ആണെങ്കിൽ, ആകാശത്ത് ചലിക്കുന്ന 'ഗോചരഗ്രഹങ്ങൾ' ആ പാതയിലെ കാലാവസ്ഥയാണ്! ${m25Core.shaniTransitRashi}-ലെ ശനിയും ${m25Core.guruTransitRashi}-ലെ വ്യാഴവും എങ്ങനെയുണ്ടെന്ന് നോക്കാം.`,
        en: `If your natal chart is the vehicle's engine, live Gochara transits are the weather outside the windshield! Saturn in ${m25Core.shaniTransitRashi} and Jupiter in ${m25Core.guruTransitRashi} paint today's exact cosmic weather over ${name}'s Moon.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ಚಂದ್ರ ರಾಶಿಯಿಂದ ${n(m25Core.shaniHouseFromMoon)}ನೇ ಮನೆಯಲ್ಲಿ ಶನಿ ಮತ್ತು ${n(m25Core.guruHouseFromMoon)}ನೇ ಮನೆಯಲ್ಲಿ ಗುರು ಸಂಚರಿಸುತ್ತಿರುವುದು ನನ್ನ ಕೆಲಸ, ಮನಸ್ಸು ಮತ್ತು ಆರ್ಥಿಕ ವೇಗಕ್ಕೆ ಪೂರಕವಾಗಿದೆಯೇ ಅಥವಾ ಎಚ್ಚರಿಕೆ ಕೇಳುತ್ತಿದೆಯೇ?`,
        mr: `पंडितजी, चंद्र राशीपासून ${n(m25Core.shaniHouseFromMoon)} व्या भावात शनी आणि ${n(m25Core.guruHouseFromMoon)} व्या भावात गुरू यांचे भ्रमण माझ्या नोकरी, मनःशांती व आर्थिक गतीसाठी कसे फळ देत आहे?`,
        hi: `पंडितजी, मेरी चन्द्र राशि से ${n(m25Core.shaniHouseFromMoon)}वें भाव में शनि और ${n(m25Core.guruHouseFromMoon)}वें भाव में गुरु का गोचर मेरे कामकाज, मन और धन की गति को कैसे प्रभावित कर रहा है?`,
        te: `గురువుగారూ, నా చంద్ర రాశి నుండి ${n(m25Core.shaniHouseFromMoon)}వ ఇంట్లో శని మరియు ${n(m25Core.guruHouseFromMoon)}వ ఇంట్లో గురుడి సంచారం నా ఉద్యోగం, ఆదాయం మరియు మనస్సుపై ఎలాంటి ఫలితాలు ఇస్తోంది?`,
        ta: `குருவே, என் ராசிக்கு ${n(m25Core.shaniHouseFromMoon)}-ல் சனி மற்றும் ${n(m25Core.guruHouseFromMoon)}-ல் குரு சஞ்சரிப்பது என் வேலை, மன அமைதி மற்றும் பண வரவுக்குச் சாதகமா அல்லது எச்சரிக்கையா?`,
        ml: `പണ്ഡിറ്റ്, എന്റെ ചന്ദ്രരാശിയിൽ നിന്ന് ${n(m25Core.shaniHouseFromMoon)}-ൽ ശനിയും ${n(m25Core.guruHouseFromMoon)}-ൽ വ്യാഴവും സഞ്ചരിക്കുന്നത് എന്റെ ജോലിയെയും മനസ്സിനെയും ധനത്തെയും എങ്ങനെ സ്വാധീനിക്കുന്നു?`,
        en: `Pandit, with Saturn transiting House ${n(m25Core.shaniHouseFromMoon)} and Jupiter in House ${n(m25Core.guruHouseFromMoon)} from my Moon, is this sky giving a green light, yellow caution, or mixed test?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಶನಿ ಗೋಚಾರ: ${m25Core.shaniTransitRashi} (${n(m25Core.shaniHouseFromMoon)}ನೇ ಕ್ಷೇತ್ರ, ಬಲ ${n(m25Core.chartVisualMetrics.shaniTransitSav)}/೪೦) • ಗುರು: ${m25Core.guruTransitRashi} (${n(m25Core.guruHouseFromMoon)}ನೇ ಕ್ಷೇತ್ರ, ಬಲ ${n(m25Core.chartVisualMetrics.guruTransitSav)}/೪೦).`,
        mr: `शनी: ${m25Core.shaniTransitRashi} (${n(m25Core.shaniHouseFromMoon)}वे क्षेत्र, बळ ${n(m25Core.chartVisualMetrics.shaniTransitSav)}/४०) • गुरू: ${m25Core.guruTransitRashi} (${n(m25Core.guruHouseFromMoon)}वे क्षेत्र, बळ ${n(m25Core.chartVisualMetrics.guruTransitSav)}/४०).`,
        hi: `शनि: ${m25Core.shaniTransitRashi} (${n(m25Core.shaniHouseFromMoon)}वां क्षेत्र, बल ${n(m25Core.chartVisualMetrics.shaniTransitSav)}/४०) • गुरु: ${m25Core.guruTransitRashi} (${n(m25Core.guruHouseFromMoon)}वां क्षेत्र, बल ${n(m25Core.chartVisualMetrics.guruTransitSav)}/४०)।`,
        te: `శని: ${m25Core.shaniTransitRashi} (${n(m25Core.shaniHouseFromMoon)}వ స్థానం) • గురు: ${m25Core.guruTransitRashi} (${n(m25Core.guruHouseFromMoon)}వ స్థానం, బలం ${n(m25Core.chartVisualMetrics.guruTransitSav)}/40).`,
        ta: `சனி: ${m25Core.shaniTransitRashi} (${n(m25Core.shaniHouseFromMoon)}-ம் பகுதி) • குரு: ${m25Core.guruTransitRashi} (${n(m25Core.guruHouseFromMoon)}-ம் பகுதி, பலம் ${n(m25Core.chartVisualMetrics.guruTransitSav)}/40).`,
        ml: `ശനി: ${m25Core.shaniTransitRashi} (${n(m25Core.shaniHouseFromMoon)}-ാം മേഖല) • വ്യാഴം: ${m25Core.guruTransitRashi} (${n(m25Core.guruHouseFromMoon)}-ാം മേഖല, ബലം ${n(m25Core.chartVisualMetrics.guruTransitSav)}/40).`,
        en: `Today's Sky Weather — Saturn in ${m25Core.shaniTransitRashi} (Support ${n(m25Core.chartVisualMetrics.shaniTransitSav)}/${n(40)}) & Jupiter in ${m25Core.guruTransitRashi} (Support ${n(m25Core.chartVisualMetrics.guruTransitSav)}/${n(40)}).`,
      }, lang),
      panditParagraph1: joinCleanParas(chapText(8, 250), chapText(9, 250)),
      narratorExampleLead: pick7({
        kn: `ಗೋಚಾರದಲ್ಲಿ ಶನಿ ಮತ್ತು ಗುರುವಿನ ಜೋಡಿ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂಬುದನ್ನು ಪಂಡಿತರು ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್ ಉದಾಹರಣೆಯಿಂದ ಹೇಳುತ್ತಾರೆ.`,
        mr: `शनी-गुरूच्या एकत्रित प्रभावाचे गणित पंडित ट्रॅफिक सिग्नलच्या उदाहरणावरून समजावतात.`,
        hi: `शनि और गुरु के गोचर का संतुलन पंडितजी ट्रैफिक सिग्नल के सजीव उदाहरण से दिखाते हैं।`,
        te: `శని మరియు గురుడి గోచార సమన్వయాన్ని పండితులు ట్రాఫిక్ సిగ్నల్ ఉదాహరణతో వివరిస్తున్నారు.`,
        ta: `சனி-குரு இணைந்த பலனை பண்டிதர் போக்குவரத்து சிக்னல் உதாரணத்தால் விளக்குகிறார்.`,
        ml: `ശനി-വ്യാഴം ഗോചരഫലത്തെ പണ്ഡിറ്റ് ട്രാഫിക് സിഗ്നലിന്റെ ഉദാഹരണത്തിലൂടെ വിവരിക്കുന്നു.`,
        en: `Pandit shows how Saturn + Jupiter transits interact using an unmistakable highway traffic example.`,
      }, lang),
      panditParagraph2Example: joinCleanParas(
        pick7({
          kn: `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ರಸ್ತೆಯಲ್ಲಿ ಒಂದು ಕಡೆ ಹಳದಿ ಎಚ್ಚರಿಕೆ ಬೋರ್ಡ್ ('ನಿಧಾನವಾಗಿ ಚಲಿಸಿ — ತಿರುವು ಇದೆ') ಇದ್ದರೆ, ಅದೇ ಸಮಯದಲ್ಲಿ ಪಕ್ಕದ ದಾರಿಯಲ್ಲಿ ಹಸಿರು ದೀಪ ದಾರಿ ತೋರಿಸುತ್ತಿರುತ್ತದೆ! ನಿಮ್ಮ ಜಾತಕದಲ್ಲೂ ಶನಿಯು ${m25Core.shaniTransitRashi}ಯಲ್ಲಿ ತಾಳ್ಮೆ-ದಾಖಲೆ ಶಿಸ್ತು ಕೇಳಿದರೆ, ಗುರು ${m25Core.guruTransitRashi}ಯಿಂದ ಸರಿಯಾದ ಸಲಹೆಗಾರರು ಮತ್ತು ನೈತಿಕ ರಕ್ಷಣೆ ನೀಡುತ್ತಿದ್ದಾರೆ. ಆದ್ದರಿಂದ ಭಯಪಡದೆ ಶಿಸ್ತಿನಿಂದ ಹೆಜ್ಜೆ ಇಡಿ — ಅಷ್ಟಕವರ್ಗ ಬಲ ನಿಮ್ಮ ಕಡೆಗೆ ನಿಂತಿದೆ.`,
          mr: `एक उदाहरण पहा: महामार्गावर एखाद्या वळणावर पिवळा सावधानतेचा बोर्ड ('गाडी सावकाश चालवा') असतो, पण त्याच वेळी हिरवा सिग्नल प्रवासाचा मार्ग मोकळा ठेवतो! ${m25Core.shaniTransitRashi} मधील शनी तुमच्याकडून वेळेची शिस्त व कागदपत्रांची अचूकता मागतो आहे, तर ${m25Core.guruTransitRashi} मधील गुरू योग्य मार्गदर्शन व रक्षण देत आहेत — या दोन्हींचा समतोल साधून शांतपणे पुढे जा.`,
          hi: `एक सजीव उदाहरण देखें: राजमार्ग पर जब सामने पीला संकेत बोर्ड ('मोड़ पर धीमे चलें') दिखे और साथ ही सही लेन पर हरी बत्ती जल रही हो, तो समझदार चालक बिना रुके सुरक्षित निकल जाता है! ठीक यही काम ${m25Core.shaniTransitRashi} के शनि और ${m25Core.guruTransitRashi} के गुरु कर रहे हैं — शनि आपसे नियम व दस्तावेज-शुद्धि चाहते हैं, और गुरु सही सलाहकारों से रास्ता खोलते हैं।`,
          te: `ఒక ఉదాహరణ చూడండి: రహదారి మలుపు వద్ద పసుపు రంగు హెచ్చరిక బోర్డు ('నెమ్మదిగా వెళ్ళండి') ఉండి, మరోవైపు గ్రీన్ సిగ్నల్ దారి చూపిస్తుంటే మనం ఆగిపోము — జాగ్రత్తగా ముందుకు సాగుతాము! ${m25Core.shaniTransitRashi}లోని శని క్రమశిక్షణను కోరుతుంటే, ${m25Core.guruTransitRashi}లోని గురుడు మీకు మార్గదర్శకుల సహాయాన్ని అందిస్తున్నారు.`,
          ta: `ஒரு உதாரணம் பாருங்கள்: நெடுஞ்சாலையில் 'திருப்பம் — மெதுவாகச் செல்லுங்கள்' என்ற மஞ்சள் பலகை இருந்தாலும், சரியான தடத்தில் பச்சை விளக்கு எரிந்தால் வாகனம் பாதுகாப்பாகச் செல்லும்! ${m25Core.shaniTransitRashi} சனி ஒழுங்கையும் கவனத்தையும் கேட்க, ${m25Core.guruTransitRashi} குரு நல்ல வழிகாட்டலைத் தருகிறார்.`,
          ml: `ഒരു ഉദാഹരണം കാണൂ: ഹൈവേയിൽ 'വളവാണ്, ശ്രദ്ധിക്കുക' എന്ന മഞ്ഞ ബോർഡ് ഉണ്ടാകുമ്പോഴും ശരിയായ പാതയിൽ പച്ച സിഗ്നൽ വഴി തെളിക്കും! ശനി കൃത്യനിഷ്ഠയും ക്ഷമയും ആവശ്യപ്പെടുമ്പോൾ വ്യാഴം ശരിയായ ഉപദേശകരിലൂടെ വഴി തുറന്നുതരുന്നു.`,
          en: `Picture a smart driver approaching a mountain bend: an amber sign says "steady speed ahead" while the right lane shows a clear green light! Saturn in ${m25Core.shaniTransitRashi} asks you for discipline and patience, never panic; meanwhile Jupiter in ${m25Core.guruTransitRashi} sends wise counsel and timely protection so you keep moving safely.`,
        }, lang),
        chapText(10, 170)
      ),
      narratorReflectionLead: pick7({
        kn: `ಆಕಾಶದ ಗ್ರಹಗಳ ಗೋಚಾರವನ್ನು ಭಯವಿಲ್ಲದೆ ಓದುವ ದೃಷ್ಟಿ ${name}ರವರಲ್ಲಿ ಮೂಡಿತು.`,
        mr: `गोचर ग्रहांचा योग्य समतोल ${name} यांना पूर्णपणे समजला.`,
        hi: `गोचर की वास्तविक गति को ${name} ने बिना किसी डर के समझ लिया।`,
        te: `గోచార గ్రహాల సమతుల్యతను ${name} ఎంతో స్పష్టంగా అర్థం చేసుకున్నారు.`,
        ta: `கோசார கிரகங்களின் சமநிலையை ${name} தெளிவாகப் புரிந்து கொண்டார்.`,
        ml: `ഗോചരഗ്രഹങ്ങളുടെ സന്തുലിതാവസ്ഥ ${name} നന്നായി മനസ്സിലാക്കി.`,
        en: `${name} sees today's transit signals without any superstition.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ನಿಜ ಪಂಡಿತರೇ, ಹಸಿರು ದಾರಿ ಮತ್ತು ಎಚ್ಚರಿಕೆ ಫಲಕ ಎರಡನ್ನೂ ಗಮನಿಸುತ್ತಾ ಸಾಗಿದರೆ ಯಾವುದೇ ಅಪಾಯವಿಲ್ಲ. ಈಗ ಬರುವ ಮುಂದಿನ ೫ ವರ್ಷಗಳು — ವರ್ಷದಿಂದ ವರ್ಷಕ್ಕೆ ನನ್ನ ಬದುಕು ಹೇಗೆ ತೆರೆದುಕೊಳ್ಳುತ್ತದೆ ಹೇಳಿ!`,
        mr: `खरेच गुरुजी, या गोचराचे संकेत समजल्यावर खूप आत्मविश्वास आला! आता येणारी पुढची ५ वर्षे — टप्प्याटप्प्याने माझे जीवन कसे घडणार आहे ते सांगा.`,
        hi: `बिल्कुल ठीक गुरुजी, अब गोचर का पूरा गणित समझ आ गया! अब सबसे महत्त्वपूर्ण प्रश्न — आने वाले अगले ५ वर्ष (पहला-दूसरा वर्ष और फिर ३ से ५वाँ वर्ष) मेरे जीवन में क्या मोड़ लेकर आएँगे?`,
        te: `నిజమే గురువుగారూ, ఇప్పుడు గోచారం చూసి భయపడాల్సిన అవసరం లేదని తెలిసింది. ఇక రాబోయే 5 సంవత్సరాలు — నా భవిష్యత్తు ఎలా ఉండబోతోందో చెప్పండి!`,
        ta: `மிகச் சரி குருவே! இனி கோசாரம் கண்டு அஞ்சாமல் திட்டமிட்டுச் செயல்படுவேன். இப்போது அடுத்து வரும் 5 ஆண்டுகள் என் வாழ்வில் எவ்வாறு அமையும் என்பதைச் சொல்லுங்கள்!`,
        ml: `ശരിയാണ് പണ്ഡിറ്റ്! ഇനി ഗോചരഫലങ്ങളെ പേടിക്കാതെ മുന്നേറാം. ഇനി വരുന്ന അഞ്ച് വർഷങ്ങൾ എന്റെ ജീവിതത്തിൽ എന്തൊക്കെ മാറ്റങ്ങളാണ് കൊണ്ടുവരിക എന്ന് പറഞ്ഞുതരൂ!`,
        en: `Seeing transits as road signs instead of doom gives total clarity! Now take me step by step into the NEXT 5 YEARS ahead!`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಶನಿ-ಗುರುವಿನ ಕರುಣೆ ನಿಮಗೆ ದಾರಿ ದೀಪವಾಗಲಿ — ಈಗ ಭವಿಷ್ಯದ ೫ ವರ್ಷಗಳ ಮೊದಲ ಭಾಗ (ವರ್ಷ ೧–೨) ಆರಂಭಿಸೋಣ!`,
        mr: `ग्रहांचे रक्षण सदैव असो — आता आगामी ५ वर्षांतील पहिली दोन महत्त्वाची वर्षे (वर्ष १–२) पाहूया.`,
        hi: `शनि-गुरु की कृपा पथ दिखाए — आइए अब अगले ५ वर्षों के प्रथम चरण (वर्ष १ व २) में प्रवेश करें।`,
        te: `శని-గురు అనుగ్రహం మార్గదర్శి కావాలి — ఇప్పుడు రాబోయే 5 సంవత్సరాల్లోని మొదటి రెండు సంవత్సరాల (1–2) ఫలితాలు చూద్దాం.`,
        ta: `சனி-குரு அருள் வழிநடத்தட்டும் — இப்போது அடுத்த 5 ஆண்டுகளில் முதல் 2 ஆண்டுகளைப் (ஆண்டு 1–2) பார்ப்போம்.`,
        ml: `ശനി-വ്യാഴം കൃപ വഴികാട്ടിയാകട്ടെ — ഇനി അടുത്ത 5 വർഷങ്ങളിലെ ആദ്യ രണ്ടു വർഷങ്ങളിലേക്ക് (വർഷം 1–2).`,
        en: `May cosmic timing light your road — next opens Horizon Years 1–2 in Chapter 15!`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 15 — NEAR HORIZON (YEARS 1–2): BREAKTHROUGH & CAUTION WINDOWS
    // =========================================================================
    {
      chapterNumber: 15,
      domainTag: pick7({ kn: "ಮುಂದಿನ ವರ್ಷಗಳು (೧–೨)", mr: "आगामी वर्षे (१–२)", hi: "आगामी १–२ वर्ष", te: "వచ్చే 1–2 సంవత్సరాలు", ta: "அடுத்த 1–2 ஆண்டுகள்", ml: "അടുത്ത 1–2 വർഷങ്ങൾ", en: "Next 5 Years: Pt 1 (Yr 1–2)" }, lang),
      title: pick7({
        kn: `೧೫. ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭಾಗ-೧ (${yearRangeStr(0)} & ${yearRangeStr(1)}) — ತಿರುವು ಮತ್ತು ಸುವರ್ಣ ಸಮಯ`,
        mr: `१५. आगामी ५ वर्षांचा पहिला टप्पा (${yearRangeStr(0)} व ${yearRangeStr(1)}) — महत्त्वाचे वळण`,
        hi: `१५. अगले ५ वर्षों का प्रथम चरण (${yearRangeStr(0)} एवं ${yearRangeStr(1)}) — मोड़ व स्वर्णिम अवसर`,
        te: `15. రాబోయే 5 ఏళ్లలో మొదటి 2 సంవత్సరాలు (${yearRangeStr(0)} & ${yearRangeStr(1)})`,
        ta: `15. அடுத்த 5 ஆண்டுகள் பகுதி-1 (${yearRangeStr(0)} & ${yearRangeStr(1)}) — திருப்புமுனை`,
        ml: `15. അടുത്ത 5 വർഷം — ഘട്ടം 1 (${yearRangeStr(0)} & ${yearRangeStr(1)})`,
        en: `15. Next 5 Years Part 1 (${yearRangeStr(0)} & ${yearRangeStr(1)}) — Turning Seasons`,
      }, lang),
      actBadge: actLabel(15),
      scene: "golden-gurukula",
      sfxBadgeSpreadA: pick7({ kn: `🌱 ${yearRangeStr(0)}–${yearRangeStr(1)}`, mr: `🌱 ${yearRangeStr(0)}–${yearRangeStr(1)}`, hi: `🌱 ${yearRangeStr(0)}–${yearRangeStr(1)}`, te: `🌱 ${yearRangeStr(0)}–${yearRangeStr(1)}`, ta: `🌱 ${yearRangeStr(0)}–${yearRangeStr(1)}`, ml: `🌱 ${yearRangeStr(0)}–${yearRangeStr(1)}`, en: "🌱 Years 1–2" }, lang),
      sfxBadgeSpreadB: pick7({ kn: `📈 ಶಕ್ತಿ: ${vScoreStr(0)}% → ${vScoreStr(1)}%`, mr: `📈 बल: ${vScoreStr(0)}% → ${vScoreStr(1)}%`, hi: `📈 शक्ति: ${vScoreStr(0)}% → ${vScoreStr(1)}%`, te: `📈 శక్తి: ${vScoreStr(0)}% → ${vScoreStr(1)}%`, ta: `📈 பலம்: ${vScoreStr(0)}% → ${vScoreStr(1)}%`, ml: `📈 ബലം: ${vScoreStr(0)}% → ${vScoreStr(1)}%`, en: `📈 Score: ${vScoreStr(0)}% → ${vScoreStr(1)}%` }, lang),
      astroFacts: [
        { label: yearRangeStr(0), value: `${vScoreStr(0)}% • ${lang === "ml" ? m25Core.currentMahadasha : (y1?.activeDashaPeriodText || m25Core.currentMahadasha)}` },
        { label: yearRangeStr(1), value: `${vScoreStr(1)}% • ${lang === "ml" ? m25Core.currentBhuktiLord : (y2?.activeDashaPeriodText || m25Core.currentBhuktiLord)}` },
        { label: pick7({ kn: "ಮಹಾ ತಿರುವು", mr: "महत्त्वाचे वळण", hi: "मुख्य मोड़", te: "కీలక మలుపు", ta: "திருப்புமுனை", ml: "വഴിത്തിരിവ്", en: "Pivot Season" }, lang), value: lang === "ml" ? yearRangeStr(1) : (y1?.turningPointSeason || yearRangeStr(1)) },
      ],
      narratorIntro: pick7({
        kn: `ಈಗ ಭವಿಷ್ಯದ ೫-ವರ್ಷಗಳ ನಕ್ಷೆಯ ಮೊದಲ ಎರಡು ವರ್ಷಗಳನ್ನು (${yearRangeStr(0)} ಮತ್ತು ${yearRangeStr(1)}) ಅತ್ಯಂತ ಹತ್ತಿರದಿಂದ ನೋಡೋಣ. ಪ್ರತಿಯೊಂದು ವರ್ಷವೂ ತನ್ನದೇ ಆದ ಬಿತ್ತನೆ ಕಾಲ ಮತ್ತು ಸುಗ್ಗಿ ಕಾಲವನ್ನು ತರುತ್ತದೆ.`,
        mr: `आता पुढील ५ वर्षांच्या नकाशातील पहिली दोन वर्षे (${yearRangeStr(0)} व ${yearRangeStr(1)}) जवळून पाहूया — प्रत्येक वर्ष स्वतःची वेगळी संधी व जबाबदारी घेऊन येत आहे.`,
        hi: `अब आपके आगामी ५-वर्षीय भविष्य के पहले दो वर्षों (${yearRangeStr(0)} और ${yearRangeStr(1)}) का स्पष्ट खाका सामने खुलता है — हर वर्ष अपने भीतर अलग अवसर और सावधानी संजोए हुए है।`,
        te: `ఇప్పుడు రాబోయే 5 సంవత్సరాల ప్రణాళికలోని మొదటి రెండేళ్లను (${yearRangeStr(0)} మరియు ${yearRangeStr(1)}) నిశితంగా చూద్దాం — ప్రతి సంవత్సరం కొత్త అవకాశాలను తీసుకువస్తోంది.`,
        ta: `இப்போது அடுத்த 5 ஆண்டுகளின் முதல் இரண்டு ஆண்டுகளை (${yearRangeStr(0)} & ${yearRangeStr(1)}) நெருக்கமாகப் பார்ப்போம் — ஒவ்வொரு ஆண்டும் தனிப்பட்ட வளர்ச்சிப் படிகளைக் கொண்டு வருகிறது.`,
        ml: `ഇനി വരുന്ന 5 വർഷങ്ങളിലെ ആദ്യ രണ്ടു വർഷങ്ങൾ (${yearRangeStr(0)}, ${yearRangeStr(1)}) സൂക്ഷ്മമായി നോക്കാം — ഓരോ വർഷവും കൃത്യമായ അവസരങ്ങളും കരുതലുകളും നൽകുന്നു.`,
        en: `Now our telescope zooms into the opening two chapters of your Next 5 Years (${yearRangeStr(0)} and ${yearRangeStr(1)}), showing exact scores, turning months, and golden windows.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ಬರುವ ${yearRangeStr(0)} ಮತ್ತು ${yearRangeStr(1)} ವರ್ಷಗಳಲ್ಲಿ ನನ್ನ ವಿದ್ಯಾಭ್ಯಾಸ/ಕೆಲಸ, ಹಣಕಾಸು, ಕುಟುಂಬ ಮತ್ತು ಆರೋಗ್ಯದ ವೇಗ ಹೇಗಿರಲಿದೆ? ಯಾವ ತಿಂಗಳಲ್ಲಿ ಮುನ್ನಡೆಯಬೇಕು ಮತ್ತು ಯಾವಾಗ ಎಚ್ಚರ ವಹಿಸಬೇಕು?`,
        mr: `पंडितजी, ${yearRangeStr(0)} आणि ${yearRangeStr(1)} या वर्षांमध्ये माझे करिअर/शिक्षण, पैसा, कुटुंब आणि आरोग्य कसे राहील? कोणत्या महिन्यांत प्रगतीची संधी आहे आणि केव्हा सावध राहावे?`,
        hi: `पंडितजी, आने वाले ${yearRangeStr(0)} और ${yearRangeStr(1)} में मेरी शिक्षा/करियर, धन, परिवार और स्वास्थ्य की दशा कैसी रहेगी? कब बड़ा कदम उठाऊँ और कब सावधान रहूँ?`,
        te: `పండిట్ గారూ, రాబోయే ${yearRangeStr(0)} మరియు ${yearRangeStr(1)} సంవత్సరాల్లో నా వృత్తి/చదువు, ధనం, కుటుంబం మరియు ఆరోగ్యం ఎలా ఉంటాయి? ఏ కాలంలో ముందడుగు వేయాలి?`,
        ta: `குருவே, வரும் ${yearRangeStr(0)} மற்றும் ${yearRangeStr(1)} ஆண்டுகளில் என் தொழில்/கல்வி, நிதி, குடும்பம் மற்றும் நலம் எவ்வாறு இருக்கும்? எப்போது முன்னேறுவது சிறந்தது?`,
        ml: `പണ്ഡിറ്റ്, ${yearRangeStr(0)}, ${yearRangeStr(1)} വർഷങ്ങളിൽ എന്റെ തൊഴിൽ/പഠനം, ധനം, കുടുംബം, ആരോഗ്യം എന്നിവ എങ്ങനെയായിരിക്കും? എപ്പോൾ ശ്രദ്ധിക്കണം?`,
        en: `Pandit, what exactly can I expect in ${yearRangeStr(0)} and ${yearRangeStr(1)} across work, finances, family, and health — and which seasons favor bold steps vs patience?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `${yearRangeStr(0)}ರ ಶಕ್ತಿ ಸೂಚ್ಯಂಕ ${vScoreStr(0)}% ಹಾಗೂ ${yearRangeStr(1)}ರ ಶಕ್ತಿ ಸೂಚ್ಯಂಕ ${vScoreStr(1)}% ಆಗಿದ್ದು, ದ್ವಿತೀಯ ವರ್ಷದಲ್ಲಿ ಪ್ರಗತಿ ವೇಗಗೊಳ್ಳುತ್ತಿದೆ.`,
        mr: `${yearRangeStr(0)} मधील ऊर्जा ${vScoreStr(0)}% असून ${yearRangeStr(1)} मध्ये ती ${vScoreStr(1)}% पर्यंत वाढताना दिसते.`,
        hi: `${yearRangeStr(0)} का ऊर्जा-सूचकांक ${vScoreStr(0)}% और ${yearRangeStr(1)} का ${vScoreStr(1)}% है, जो उत्तरोत्तर मजबूती दिखाता है।`,
        te: `${yearRangeStr(0)} బలం ${vScoreStr(0)}% కాగా, ${yearRangeStr(1)} లో ${vScoreStr(1)}% గా కొనసాగుతోంది.`,
        ta: `${yearRangeStr(0)} பலம் ${vScoreStr(0)}% மற்றும் ${yearRangeStr(1)} பலம் ${vScoreStr(1)}% ஆக வளர்ச்சி காட்டுகிறது.`,
        ml: `${yearRangeStr(0)}-ലെ ഊർജ്ജം ${vScoreStr(0)}%-ഉം ${yearRangeStr(1)}-ലെ ഊർജ്ജം ${vScoreStr(1)}%-ഉം ആണ്.`,
        en: `Vitality index reads ${vScoreStr(0)}% in ${yearRangeStr(0)} and ${vScoreStr(1)}% in ${yearRangeStr(1)}, anchored by live Muhurta and Dasha shifts.`,
      }, lang),
      panditParagraph1: lang === "ml"
        ? `${name}, ${yearRangeStr(0)} (${vScoreStr(0)}% ബലം) നിങ്ങളുടെ ജീവിതത്തിൽ അടിത്തറ ഉറപ്പിക്കുന്നതും പഴയ തടസ്സങ്ങൾ നീക്കുന്നതുമായ വർഷമാണ്. ഇപ്പോൾ നടക്കുന്ന ${m25Core.currentMahadasha}–${m25Core.currentBhuktiLord} ദശാക്രമവും ${m25Core.guruTransitRashi} വ്യാഴഗോചരവും പുതിയ പദ്ധതികളുടെ പ്രാരംഭ രേഖകൾ ശരിയാക്കാൻ സഹായിക്കുന്നു. ${yearRangeStr(1)}-ലേക്ക് (${vScoreStr(1)}% ബലം) കടക്കുമ്പോൾ തൊഴിലിലും വിദ്യാഭ്യാസത്തിലും കുടുംബത്തിലും വ്യക്തമായ വഴിത്തിരിവും അംഗീകാരവും പ്രതീക്ഷിക്കാം.`
        : joinCleanParas(
            clipCleanSentence(y1?.headline ? `${yearRangeStr(0)} (${vScoreStr(0)}%): ${y1.headline}. ${(y1.paragraphs || []).slice(0, 1).join(" ")}` : chapText(17, 250), 280),
            clipCleanSentence(y2?.headline ? `${yearRangeStr(1)} (${vScoreStr(1)}%): ${y2.headline}. ${y2.goldenOpportunityWindow || ""}` : chapText(18, 250), 260)
          ),
      narratorExampleLead: pick7({
        kn: `ಮೊದಲ ಎರಡು ವರ್ಷಗಳನ್ನು ಹೇಗೆ ಬಳಸಿಕೊಳ್ಳಬೇಕು ಎಂಬುದನ್ನು ಪಂಡಿತರು ರೈತನ ಬಿತ್ತನೆ ಉದಾಹರಣೆಯಿಂದ ವಿವರಿಸುತ್ತಾರೆ.`,
        mr: `पहिल्या दोन वर्षांचा उत्तम वापर कसा करावा, हे पंडित शेतकऱ्याच्या उदाहरणावरून सांगतात.`,
        hi: `प्रथम दो वर्षों का सर्वश्रेष्ठ उपयोग कैसे हो, इसे पंडितजी किसान की बुवाई के उदाहरण से समझाते हैं।`,
        te: `ఈ మొదటి రెండేళ్లను ఎలా సద్వినియోగం చేసుకోవాలో పండితులు రైతు ఉదాహరణతో చెబుతున్నారు.`,
        ta: `முதல் இரண்டு ஆண்டுகளை எப்படிப் பயன்படுத்துவது என்பதை பண்டிதர் விவசாயி உதாரணத்தால் கூறுகிறார்.`,
        ml: `ആദ്യ രണ്ടു വർഷങ്ങൾ എങ്ങനെ പ്രയോജനപ്പെടുത്തണമെന്ന് പണ്ഡിറ്റ് കൃഷിയുടെ ഉദാഹരണത്തിലൂടെ വിവരിക്കുന്നു.`,
        en: `Pandit turns Years 1–2 into an unforgettable planting-and-irrigation story.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ಬುದ್ಧಿವಂತ ರೈತನು ಮೊದಲ ಮಳೆ ಬಿದ್ದ ದಿನವೇ ಫಸಲು ಕೇಳುವುದಿಲ್ಲ — ಮೊದಲ ವರ್ಷದಲ್ಲೇ ನೆಲ ಉತ್ತು, ಕಳೆ ಕಿತ್ತು ಒಳ್ಳೆಯ ಬೀಜ ಬಿತ್ತುತ್ತಾನೆ; ಆಗ ಎರಡನೇ ವರ್ಷದಲ್ಲೇ ಗಿಡ ಬಲವಾಗಿ ಬೆಳೆದು ಸಮೃದ್ಧ ಬೆಳೆ ಕೊಡುತ್ತದೆ! ${yearRangeStr(0)}ರಲ್ಲಿ ಕೌಶಲ್ಯ, ಉಳಿತಾಯ ಮತ್ತು ಆರೋಗ್ಯದ ಬೀಜ ಬಿತ್ತಿ; ಅಲ್ಪ ಎಚ್ಚರಿಕೆ ಅವಧಿಗಳಲ್ಲಿ ವಿವಾದಗಳಿಂದ ದೂರವಿರಿ — ${yearRangeStr(1)}ರ ಶುಭ ಸಮಯದಲ್ಲಿ ಅದರ ಫಲ ನಿಶ್ಚಿತವಾಗಿ ನಿಮ್ಮ ಕೈಸೇರುತ್ತದೆ.`,
        mr: `एक उदाहरण पहा: हुशार शेतकरी पहिल्याच पावसात पीक मागत नाही — तो पहिल्या टप्प्यात जमीन मशागत करून उत्तम बियाणे पेरतो, ज्याचे गोड फळ पुढच्याच टप्प्यात हाती येते! ${yearRangeStr(0)} मध्ये नियोजन, कौशल्यवृद्धी आणि बचतीवर लक्ष केंद्रित करा; ${yearRangeStr(1)} मध्ये प्रगतीचे मोठे दरवाजे नक्की उघडतील.`,
        hi: `एक सटीक उदाहरण देखें: समझदार किसान पहली बारिश होते ही फसल काटने की जिद नहीं करता — वह पहले वर्ष खेत तैयार कर उत्तम बीज बोता है, जिससे दूसरे वर्ष से मजबूत फसल खड़ी हो जाती है! ${yearRangeStr(0)} में आप कौशल, स्वास्थ्य और बचत का बीज बोएँ तथा अनावश्यक वाद-विवाद से दूर रहें — ${yearRangeStr(1)} में सुनहरे अवसर स्वयं पल्लवित होंगे।`,
        te: `ఒక ఉదాహరణ చూడండి: తెలివైన రైతు తొలి వర్షం పడిన రోజే పంట కోయాలని చూడడు — ముందుగా నేల దున్ని మంచి విత్తనాలు నాటుతాడు; రెండో ఏట బలమైన పంట చేతికి వస్తుంది! ${yearRangeStr(0)}లో మీ నైపుణ్యం, ఆరోగ్యం మరియు పొదుపును సిద్ధం చేసుకుంటే ${yearRangeStr(1)}లో మంచి ఫలితాలు తప్పక వస్తాయి.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: புத்திசாலி விவசாயி முதல் மழை பெய்த உடனே அறுவடை கேட்பதில்லை — முதலில் நிலத்தைச் செப்பனிட்டு நல்ல விதை விதைப்பார்; இரண்டாம் ஆண்டில் செழிப்பான பலன் கிடைக்கும்! ${yearRangeStr(0)}-ல் திட்டமிடல், சேமிப்பு மற்றும் திறன் வளர்ப்பில் கவனம் செலுத்தினால் ${yearRangeStr(1)}-ல் சுப வாய்ப்புகள் தேடி வரும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: ബുദ്ധിമാനായ കർഷകൻ ആദ്യമഴയ്ക്ക് തന്നെ വിളവെടുക്കാൻ നോക്കില്ല — ആദ്യം മണ്ണൊരുക്കി നല്ല വിത്ത് വിതയ്ക്കും; അടുത്ത വർഷം സമൃദ്ധമായ ഫലം കൊയ്യും! ${yearRangeStr(0)}-ൽ പദ്ധതികളും സമ്പാദ്യവും ഒരുക്കിവെച്ചാൽ ${yearRangeStr(1)}-ൽ വലിയ മുന്നേറ്റം ഉണ്ടാകും.`,
        en: `Think of a wise farmer preparing soil with the first rain: nobody expects harvest on day one — clearing weeds and sowing rich seed in ${yearRangeStr(0)} makes growth surge cleanly into ${yearRangeStr(1)}! Stay disciplined during brief caution months and step firmly when golden windows arrive.`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಮುಂದಿನ ೨೪ ತಿಂಗಳ ಸ್ಪಷ್ಟ ನೀಲನಕ್ಷೆಯನ್ನು ${name} ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಬರೆದುಕೊಂಡರು.`,
        mr: `पुढील २४ महिन्यांचा स्पष्ट कृती आराखडा ${name} यांच्या मनात तयार झाला.`,
        hi: `आने वाले २४ महीनों की स्पष्ट रूपरेखा ${name} ने आत्मविश्वास के साथ समझ ली।`,
        te: `రాబోయే 24 నెలల స్పష్టమైన ప్రణాళిక ${name}కు ఎంతో నమ్మకాన్ని ఇచ్చింది.`,
        ta: `அடுத்த 24 மாதங்களுக்கான தெளிவான திட்டத்தை ${name} மனதில் குறித்துக் கொண்டார்.`,
        ml: `അടുത്ത 24 മാസങ്ങളിലെ വ്യക്തമായ പദ്ധതി ${name} ആത്മവിശ്വാസത്തോടെ ഏറ്റെടുത്തു.`,
        en: `${name} maps out the next 24 months with steady confidence.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಅತ್ಯದ್ಭುತ! ${yearRangeStr(0)}–${yearRangeStr(1)}ರಲ್ಲಿ ಏನು ಬಿತ್ತಬೇಕು ಎಂಬುದು ಈಗ ನನಗೆ ಗೊತ್ತಾಯಿತು. ಹಾಗಾದರೆ ೩ರಿಂದ ೫ನೇ ವರ್ಷದ (${yearRangeStr(2)}–${yearRangeStr(4)}) ದೊಡ್ಡ ಬೆಳೆ ಹೇಗಿರಲಿದೆ?`,
        mr: `खूपच छान! ${yearRangeStr(0)}–${yearRangeStr(1)} मधील पेरणी मला कळली. आता पुढच्या ३ ते ५ व्या वर्षांतील (${yearRangeStr(2)}–${yearRangeStr(4)}) मोठे फळ कसे असेल ते सांगा!`,
        hi: `बहुत सुंदर! ${yearRangeStr(0)}–${yearRangeStr(1)} में क्या नींव रखनी है, यह साफ हो गया। अब वर्ष ३ से ५ (${yearRangeStr(2)}–${yearRangeStr(4)}) का शिखर और फल क्या होगा?`,
        te: `చాలా బాగుంది! ${yearRangeStr(0)}–${yearRangeStr(1)}లో ఏం సిద్ధం చేయాలో తెలిసింది. ఇక 3 నుండి 5వ సంవత్సరాల (${yearRangeStr(2)}–${yearRangeStr(4)}) గొప్ప విజయాలు ఎలా ఉంటాయో చెప్పండి!`,
        ta: `அருமை! ${yearRangeStr(0)}–${yearRangeStr(1)}-ல் என்ன விதைக்க வேண்டும் என்பது புரிந்தது. இனி 3 முதல் 5-ம் ஆண்டுகளில் (${yearRangeStr(2)}–${yearRangeStr(4)}) என்ன அறுவடை காத்திருக்கிறது?`,
        ml: `ഗംഭീരം! ${yearRangeStr(0)}–${yearRangeStr(1)} വർഷങ്ങളിലെ തയ്യാറെടുപ്പ് വ്യക്തമായി. ഇനി 3 മുതൽ 5 വരെയുള്ള വർഷങ്ങളിലെ (${yearRangeStr(2)}–${yearRangeStr(4)}) വലിയ വളർച്ച എങ്ങനെയായിരിക്കും?`,
        en: `Knowing what to sow across ${yearRangeStr(0)}–${yearRangeStr(1)} removes half the guesswork! Now show me Years 3 to 5 (${yearRangeStr(2)}–${yearRangeStr(4)})!`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಒಳ್ಳೆಯ ಬೀಜಕ್ಕೆ ಉತ್ತಮ ಮಳೆ ಸಿಗಲಿ — ಈಗ ೫-ವರ್ಷಗಳ ಸುವರ್ಣ ಶಿಖರವನ್ನು (ವರ್ಷ ೩–೫) ೧೬ನೇ ಅಧ್ಯಾಯದಲ್ಲಿ ನೋಡೋಣ!`,
        mr: `उत्तम पेरणीला सुवर्ण फळ येवो — आता वर्ष ३ ते ५ चा सुवर्ण कळस १६ व्या अध्यायात पाहूया!`,
        hi: `आपका परिश्रम सार्थक हो — आइए १६वें अध्याय में वर्ष ३ से ५ का विशाल उत्कर्ष-चक्र देखते हैं!`,
        te: `మంచి విత్తనానికి సకాలంలో వర్షం పడాలి — ఇప్పుడు 16వ అధ్యాయంలో 3–5 సంవత్సరాల శిఖర ఫలితాలను చూద్దాం!`,
        ta: `நல்ல விதைக்குச் செழிப்பான மழை கிடைக்கட்டும் — இப்போது 16-ம் அத்தியாயத்தில் 3–5 ஆண்டுகளின் வளர்ச்சியைப் பார்ப்போம்!`,
        ml: `നല്ല വിത്തുകൾക്ക് നൂറുമേനി വിളവ് ലഭിക്കട്ടെ — ഇനി 3 മുതൽ 5 വരെയുള്ള വർഷങ്ങളുടെ 16-ാം അധ്യായത്തിലേക്ക്!`,
        en: `Now watch those well-tended seeds burst into harvest in Chapter 16: Years 3 to 5!`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 16 — HARVEST HORIZON: YEARS 3–5 & 5-YEAR WAVE DIAGRAM
    // =========================================================================
    {
      chapterNumber: 16,
      domainTag: pick7({ kn: "ಮುಂದಿನ ೩–೫ ವರ್ಷಗಳ ಸುವರ್ಣ ಘಟ್ಟ", mr: "पुढील ३–५ वर्षांचा सुवर्ण काळ", hi: "३–५वें वर्ष का स्वर्णिम शिखर", te: "3–5 సంవత్సరాల స్వర్ణయుగం", ta: "3–5 ஆண்டுகள் பொற்காலம்", ml: "3–5 വർഷങ്ങളിലെ സുവർണ്ണ ഘട്ടം", en: "Next 5 Years: Pt 2 (Yr 3–5)" }, lang),
      title: pick7({
        kn: `೧೬. ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭಾಗ-೨ (${yearRangeStr(2)}–${yearRangeStr(4)}) — ಸುಗ್ಗಿ, ಸ್ಥಿರತೆ ಮತ್ತು ಉನ್ನತಿ`,
        mr: `१६. आगामी ५ वर्षांचा दुसरा टप्पा (${yearRangeStr(2)}–${yearRangeStr(4)}) — उत्कर्ष व स्थैर्य`,
        hi: `१६. अगले ५ वर्षों का शिखर (${yearRangeStr(2)}–${yearRangeStr(4)}) — उपलब्धि एवं विस्तार`,
        te: `16. రాబోయే 5 ఏళ్లలో 3–5 సంవత్సరాలు (${yearRangeStr(2)}–${yearRangeStr(4)}) — స్వర్ణ ఫలితం`,
        ta: `16. அடுத்த 5 ஆண்டுகள் பகுதி-2 (${yearRangeStr(2)}–${yearRangeStr(4)}) — உச்ச வளர்ச்சி`,
        ml: `16. അടുത്ത 5 വർഷം — ഘട്ടം 2 (${yearRangeStr(2)}–${yearRangeStr(4)}) — ഉയർച്ചയുടെ കാലം`,
        en: `16. Next 5 Years Part 2 (${yearRangeStr(2)}–${yearRangeStr(4)}) — Peak Harvest Wave`,
      }, lang),
      actBadge: actLabel(16),
      scene: "auspicious-sun",
      diagramKind: "five-year-wave",
      sfxBadgeSpreadA: pick7({ kn: `🚀 ${yearRangeStr(2)}–${yearRangeStr(4)}`, mr: `🚀 ${yearRangeStr(2)}–${yearRangeStr(4)}`, hi: `🚀 ${yearRangeStr(2)}–${yearRangeStr(4)}`, te: `🚀 ${yearRangeStr(2)}–${yearRangeStr(4)}`, ta: `🚀 ${yearRangeStr(2)}–${yearRangeStr(4)}`, ml: `🚀 ${yearRangeStr(2)}–${yearRangeStr(4)}`, en: "🚀 Peak Wave" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🏆 ೫-ವರ್ಷದ ಗುರಿ", mr: "🏆 ५-वर्षीय शिखर", hi: "🏆 ५-वर्षीय लक्ष्य", te: "🏆 5 ఏళ్ల విజయం", ta: "🏆 5-ஆண்டு சிகரம்", ml: "🏆 5-വർഷ നേട്ടം", en: "🏆 5-Year Horizon" }, lang),
      astroFacts: [
        { label: yearRangeStr(2), value: `${vScoreStr(2)}% • ${m25Core.bhriguBinduRashiName}` },
        { label: yearRangeStr(3), value: `${vScoreStr(3)}% • ${pick7({ kn: "ಆದಾಯ ಶಕ್ತಿ", mr: "लाभ बळ", hi: "लाभ बल", te: "లాభ బలం", ta: "லாப பலம்", ml: "ലാഭബലം", en: "Gains Strength" }, lang)} ${savGains11}/${n(40)}` },
        { label: yearRangeStr(4), value: `${vScoreStr(4)}% • ${lang === "ml" ? m25Core.yogiPlanetName : (fiveYear.macroSummary.peakGoldenYear || yearRangeStr(4))}` },
      ],
      narratorIntro: pick7({
        kn: `೨೦೨೬ರಿಂದ ಮುಂದಿನ ಐದು ವರ್ಷಗಳ ದೀರ್ಘ ಅಲೆ (${yearRangeStr(2)}, ${yearRangeStr(3)}, ${yearRangeStr(4)}) ಒಂದೇ ಚಿತ್ರದಲ್ಲಿ ಇಲ್ಲಿ ಮೂಡುತ್ತಿದೆ. ಮೊದಲ ಎರಡು ವರ್ಷಗಳಲ್ಲಿ ಕಟ್ಟಿದ ತಳಹದಿ ಇಲ್ಲಿ ಫಲ ನೀಡುವ ಸಮಯ ಬರುತ್ತದೆ.`,
        mr: `पुढील ३ ते ५ वर्षांतील (${yearRangeStr(2)}, ${yearRangeStr(3)}, ${yearRangeStr(4)}) मुख्य लाट एकाच आलेखात येथे समोर येत आहे; आधीच्या प्रयत्नांचे फळ मिळण्याचा हा सुवर्ण काळ आहे.`,
        hi: `आगामी तीसरे से पाँचवें वर्ष (${yearRangeStr(2)}, ${yearRangeStr(3)}, ${yearRangeStr(4)}) का पूरा महा-आलेख अब सामने है — पहले बोए गए परिश्रम के बीज अब विशाल वृक्ष बनकर फल देने लगते हैं।`,
        te: `వచ్చే 3 నుండి 5 సంవత్సరాల (${yearRangeStr(2)}, ${yearRangeStr(3)}, ${yearRangeStr(4)}) పూర్తి భవిష్యత్ తరంగం ఇక్కడ కనిపిస్తోంది — మొదటి రెండేళ్ల శ్రమ ఇక్కడ అద్భుత ఫలితాలను ఇస్తుంది.`,
        ta: `அடுத்த 3 முதல் 5 ஆண்டுகளின் (${yearRangeStr(2)}, ${yearRangeStr(3)}, ${yearRangeStr(4)}) முழு வளர்ச்சி அலை இங்கே தெரிகிறது — முதலில் போட்ட விதைகள் இப்போது பலன் தரும் பொற்காலம்.`,
        ml: `അടുത്ത 3 മുതൽ 5 വരെയുള്ള വർഷങ്ങളുടെ (${yearRangeStr(2)}, ${yearRangeStr(3)}, ${yearRangeStr(4)}) സമ്പൂർണ്ണ വളർച്ചാരേഖ ഇവിടെ തെളിയുന്നു — മുൻവർഷങ്ങളിലെ അധ്വാനം ഇവിടെ ഫലപ്രാപ്തിയിലെത്തുന്നു.`,
        en: `Zooming out across Years 3 to 5 (${yearRangeStr(2)}, ${yearRangeStr(3)}, and ${yearRangeStr(4)}), your full Five-Year Wave chart reveals where momentum crests, where assets consolidate, and where long efforts bear fruit.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಪಂಡಿತರೇ, ${yearRangeStr(2)}ರಿಂದ ${yearRangeStr(4)}ರ ನಡುವಿನ ವರ್ಷಗಳಲ್ಲಿ ನನ್ನ ಜೀವನದ ಅತ್ಯಂತ ಶುಭ ವರ್ಷ ಯಾವುದು? ಈ ೫ ವರ್ಷಗಳಲ್ಲಿ ನಾನು ಯಾವ ದೊಡ್ಡ ಸಾಧನೆ ನಿರೀಕ್ಷಿಸಬಹುದು?`,
        mr: `पंडितजी, ${yearRangeStr(2)} ते ${yearRangeStr(4)} दरम्यान माझे सर्वात सुवर्ण वर्ष कोणते असेल आणि या पाच वर्षांत मी कोणते मोठे ध्येय पूर्ण करू शकतो?`,
        hi: `पंडितजी, ${yearRangeStr(2)} से ${yearRangeStr(4)} के बीच मेरे लिए सबसे स्वर्णिम वर्ष कौन-सा रहेगा और इन ५ वर्षों की सबसे बड़ी उपलब्धि क्या हो सकती है?`,
        te: `గురువుగారూ, ${yearRangeStr(2)} నుండి ${yearRangeStr(4)} మధ్యలో నాకు అత్యంత అద్భుతమైన సంవత్సరం ఏది? ఈ ఐదేళ్లలో నేను సాధించగల పెద్ద విజయం ఏమిటి?`,
        ta: `பண்டிதரே, ${yearRangeStr(2)} முதல் ${yearRangeStr(4)} வரையிலான ஆண்டுகளில் எனக்கு மிகச் சிறந்த பொற்காலம் எது? இந்த 5 ஆண்டுகளில் எந்தப் பெரிய இலக்கை அடையலாம்?`,
        ml: `പണ്ഡിറ്റ്, ${yearRangeStr(2)} മുതൽ ${yearRangeStr(4)} വരെയുള്ള കാലയളവിൽ ഏറ്റവും മികച്ച വർഷം ഏതാണ്? ഈ അഞ്ച് വർഷങ്ങളിൽ എന്ത് വലിയ നേട്ടം പ്രതീക്ഷിക്കാം?`,
        en: `Pandit, between ${yearRangeStr(2)} and ${yearRangeStr(4)}, which season is my peak golden year, and what major milestone is realistically ripe to achieve?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `೫-ವರ್ಷದ ಶಕ್ತಿ ರೇಖೆ: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%, ಗರಿಷ್ಠ ವರ್ಷ: ${lang === "ml" ? yearRangeStr(3) : fiveYear.macroSummary.peakGoldenYear}.`,
        mr: `५-वर्षीय आलेख: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%, सुवर्ण वर्ष: ${lang === "ml" ? yearRangeStr(3) : fiveYear.macroSummary.peakGoldenYear}.`,
        hi: `५-वर्षीय तरंग: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%, स्वर्णिम शिखर: ${lang === "ml" ? yearRangeStr(3) : fiveYear.macroSummary.peakGoldenYear}।`,
        te: `5-సంవత్సరాల శక్తి: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%, స్వర్ణ సంవత్సరం: ${lang === "ml" ? yearRangeStr(3) : fiveYear.macroSummary.peakGoldenYear}.`,
        ta: `5-ஆண்டு அலை: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%, பொற்காலம்: ${lang === "ml" ? yearRangeStr(3) : fiveYear.macroSummary.peakGoldenYear}.`,
        ml: `5-വർഷ തരംഗം: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%.`,
        en: `5-Year Wave Metrics: ${vScoreStr(0)}% → ${vScoreStr(1)}% → ${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}% • Peak Golden Stretch: ${fiveYear.macroSummary.peakGoldenYear}.`,
      }, lang),
      panditParagraph1: lang === "ml"
        ? `${name}, ${yearRangeStr(2)} മുതൽ ${yearRangeStr(4)} വരെയുള്ള വർഷങ്ങൾ നിങ്ങളുടെ കരിയറിലും ധനത്തിലും കുടുംബ സന്തോഷത്തിലും വലിയ സ്ഥിരത കൊണ്ടുവരുന്ന ഘട്ടമാണ് (${vScoreStr(2)}% → ${vScoreStr(3)}% → ${vScoreStr(4)}%). മുൻവർഷങ്ങളിൽ നിങ്ങൾ വികസിപ്പിച്ച കഴിവുകളും സമ്പാദ്യശീലവും ഈ കാലത്ത് വലിയ അംഗീകാരമായി മാറും. ഗുരു-ശനി സഞ്ചാരം നിങ്ങളുടെ 11-ാം ലാഭഭാവത്തെയും കർമ്മഭാവത്തെയും പിന്തുണയ്ക്കുന്നതിനാൽ പുതിയ വീട്, പഠനനേട്ടം, അല്ലെങ്കിൽ കുടുംബത്തിലെ വലിയ മംഗളകർമ്മങ്ങൾ യാഥാർത്ഥ്യമാകും.`
        : joinCleanParas(
            clipCleanSentence(y3?.headline ? `${yearRangeStr(2)} (${vScoreStr(2)}%): ${y3.headline}. ${y3.turningPointSeason || ""}` : chapText(20, 180), 195),
            clipCleanSentence(y4?.headline ? `${yearRangeStr(3)} (${vScoreStr(3)}%): ${y4.headline}. ${y4.goldenOpportunityWindow || ""}` : chapText(21, 180), 195),
            clipCleanSentence(y5?.headline ? `${yearRangeStr(4)} (${vScoreStr(4)}%): ${y5.headline}.` : chapText(22, 160), 150)
          ),
      narratorExampleLead: pick7({
        kn: `ಐದು ವರ್ಷದ ಏರಿಳಿತವನ್ನು ಪಂಡಿತರು ಸಮುದ್ರದ ಅಲೆ ಮತ್ತು ದೋಣಿಯ ಉದಾಹರಣೆಯಿಂದ ಸುಂದರವಾಗಿ ಕಟ್ಟಿಕೊಡುತ್ತಾರೆ.`,
        mr: `पाच वर्षांतील चढ-उतारांचा लाभ कसा घ्यावा, हे पंडित लाटांवरच्या होडीच्या उदाहरणाने सांगतात.`,
        hi: `पाँच वर्षों की इस लहर में आगे कैसे बढ़ें, इसे पंडितजी नाव और लहरों के उदाहरण से समझाते हैं।`,
        te: `ఈ ఐదేళ్ల అలలను ఎలా సద్వినియోగం చేసుకోవాలో పండితులు నావికుడి ఉదాహరణతో చెబుతున్నారు.`,
        ta: `ஐந்தாண்டு வளர்ச்சி அலையை எப்படிப் பயன்படுத்துவது என்பதை பண்டிதர் படகு உதாரணத்தால் கூறுகிறார்.`,
        ml: `ഈ അഞ്ചുവർഷത്തെ ഉയർച്ചാതാഴ്ചകളെ എങ്ങനെ ജയിക്കാമെന്ന് പണ്ഡിറ്റ് തോണിയുടെ ഉദാഹരണത്തിലൂടെ പറയുന്നു.`,
        en: `Pandit shows how to ride your 5-Year Wave cleanly using the skilled sailor example.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಜೀವಂತ ಉದಾಹರಣೆ ನೋಡಿ: ಚತುರ ನಾವಿಕನು ಸಣ್ಣ ಅಲೆ ಬಂದಾಗ ಹುಟ್ಟು ಹಾಕಿ ದಿಕ್ಕು ಸರಿಪಡಿಸಿಕೊಳ್ಳುತ್ತಾನೆ, ಮತ್ತೆ ದೊಡ್ಡ ಅನುಕೂಲ ಅಲೆ ಬಂದ ತಕ್ಷಣ ಹಾಯಿ ಬಿಚ್ಚಿ ಮೈಲುಗಟ್ಟಲೆ ದೂರ ಸಾಗುತ್ತಾನೆ! ${yearRangeStr(2)}ರಿಂದ ${yearRangeStr(4)}ರವರೆಗಿನ ನಿಮ್ಮ ಶುಭ ತಿರುವುಗಳಲ್ಲಿ ಅದೇ ರೀತಿ ನಿಮ್ಮ ಕುಟುಂಬ ಆಸ್ತಿ, ವಿದ್ಯಾ-ವೃತ್ತಿ ಪ್ರಗತಿ ಹಾಗೂ ಮನೆಯ ಶುಭ ಸಮಾರಂಭಗಳಿಗೆ ನಾವಿಕನಂತೆ ಹಾಯಿ ಬಿಚ್ಚಿ ಮುನ್ನಡೆಯಿರಿ — ಸಂಪೂರ್ಣ ಐದು ವರ್ಷಗಳೂ ನಿಮ್ಮ ಕೈಯಲ್ಲಿವೆ.`,
        mr: `एक उदाहरण पहा: हुशार नावाडी लहान लाटेवर वल्हवून दिशा अचूक ठेवतो आणि मोठी अनुकूल लाट येताच शीड उभारून झपाट्याने पुढे जातो! ${yearRangeStr(2)} ते ${yearRangeStr(4)} दरम्यान येणाऱ्या सुवर्ण लाटेवर तुमच्या प्रगतीचे शीड उंच ठेवा — आस्ती, करिअर व कुटुंबाची मोठी स्वप्ने या काळात पूर्ण होताना दिसतील.`,
        hi: `एक सजीव उदाहरण देखें: अनुभवी नाविक छोटी लहर आने पर पतवार संभालकर सही दिशा तय करता है, और जैसे ही बड़ी अनुकूल लहर उठती है, वह पाल खोलकर मीलों आगे निकल जाता है! ${yearRangeStr(2)} से ${yearRangeStr(4)} की स्वर्णिम लहर में आपके विद्या, करियर, आस्ति और पारिवारिक उत्सवों की बड़ी छलांग पूरी तरह संभव है।`,
        te: `ఒక ఉదాహరణ చూడండి: నైపుణ్యం గల నావికుడు చిన్న అల వచ్చినప్పుడు దిశను సరిచేసుకుని, పెద్ద అనుకూల అల రాగానే తెరచాప ఎత్తి వేగంగా తీరాన్ని చేరతాడు! ${yearRangeStr(2)} నుండి ${yearRangeStr(4)} మధ్యలో వచ్చే శుభ తరంగాలలో మీ ఆస్తి, వృత్తి మరియు కుటుంబ వేడుకల లక్ష్యాలు తప్పకుండా నెరవేరతాయి.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: திறமையான மாலுமி சிறிய அலையில் திசையைச் சரிசெய்து, பெரிய சாதகமான அலை வரும்போது பாய்விரித்து வெகுதூரம் முன்னேறுவார்! ${yearRangeStr(2)} முதல் ${yearRangeStr(4)} வரையிலான பொன்னான அலையில் உங்கள் கல்வி, தொழில், சொத்து மற்றும் குடும்ப சுப விழாக்கள் சிறப்பாக நிறைவேறும்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: വിദഗ്ദ്ധനായ നാവികൻ ചെറിയ തിരമാലകളിൽ ദിശ ഉറപ്പിക്കുകയും അനുകൂല കാറ്റ് വീശുമ്പോൾ പായ് വിരിച്ച് മുന്നേറുകയും ചെയ്യുന്നു! ${yearRangeStr(2)} മുതൽ ${yearRangeStr(4)} വരെയുള്ള സുവർണ്ണ ഘട്ടത്തിൽ പഠനം, ജോലി, ആസ്തി, കുടുംബവിശേഷങ്ങൾ എന്നിവയിൽ വലിയ വിജയം കൈവരും.`,
        en: `A skilled sailor trims sails during mild swells and opens full canvas the moment a strong tailwind lifts the sea. Watching ${yearRangeStr(2)} through ${yearRangeStr(4)} on your wave chart shows exact years to tighten expenses vs accelerate major property, career, study, or family milestones — your whole five-year voyage rests clearly in your hands!`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಮುಂದಿನ ಐದು ವರ್ಷಗಳ ಸಂಪೂರ್ಣ ದಿಗಂತ ಕಣ್ಣಮುಂದೆ ಮೂಡಿದ್ದರಿಂದ ${name}ರಲ್ಲಿ ಭರವಸೆಯ ಕಿಡಿ ಹೊತ್ತಿತು.`,
        mr: `पुढील पाच वर्षांचे सुस्पष्ट चित्र पाहून ${name} यांच्यात नवा उत्साह संचारला.`,
        hi: `अगले पाँच वर्षों का स्पष्ट उजाला देखकर ${name} का हृदय आशा और आत्मविश्वास से भर उठा।`,
        te: `రాబోయే ఐదేళ్ల స్పష్టమైన దృశ్యాన్ని చూసి ${name}లో అపారమైన నమ్మకం కలిగింది.`,
        ta: `அடுத்த 5 ஆண்டுகளின் ஒளிமயமான பாதையைக் கண்டு ${name} பெரும் நம்பிக்கை கொண்டார்.`,
        ml: `വരുന്ന അഞ്ചുവർഷത്തെ വ്യക്തമായ ചിത്രം കണ്ട് ${name}-ന് വലിയ ആത്മവിശ്വാസം ലഭിച്ചു.`,
        en: `Seeing the entire 5-year horizon lights deep resolve in ${name}.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ವಾಹ್ ಗುರುಗಳೇ! ೫ ವರ್ಷಗಳ ಪ್ರತಿಯೊಂದು ತಿರುವೂ ಈಗ ಕನ್ನಡಿಯಂತಿದೆ. ಹಾಗಾದರೆ ಮನೆಯಲ್ಲಿ ಶುಭ ಸಮಾರಂಭ (Muhurta), ತೀರ್ಥಯಾತ್ರೆ ಹಾಗೂ ದೈವಿಕ ಪೂಜೆಗಳನ್ನು ಯಾವಾಗ ಮಾಡುವುದು ಶ್ರೇಷ್ಠ?`,
        mr: `अप्रतिम गुरुजी! आता पाच वर्षांची संपूर्ण दिशा स्पष्ट झाली. या काळात घरात शुभ कार्ये (मुहूर्त), तीर्थयात्रा आणि देवदर्शन कधी व कसे करावे ते सांगा.`,
        hi: `अद्भुत गुरुजी! अब अगले ५ वर्षों का पूरा रास्ता आईने की तरह साफ है। अब कृपया बताइए कि शुभ कार्यों (मुहूर्त), तीर्थयात्रा और सरल उपायों का सही समय कब है?`,
        te: `అద్భుతం గురువుగారూ! ఐదేళ్ల ప్రయాణం అద్దంలా కనిపించింది. ఇక శుభకార్యాల ముహూర్తాలు, పుణ్యక్షేత్ర యాత్ర మరియు దైవ సేవల గురించి చెప్పండి.`,
        ta: `பிரமாதம் குருவே! 5 ஆண்டுப் பாதை கண்ணாடி போல் தெளிவானது. இப்போது சுப முகூர்த்தங்கள், புண்ணிய தல யாத்திரை மற்றும் எளிய வழிபாடுகள் பற்றிக் கூறுங்கள்.`,
        ml: `ഗംഭീരം പണ്ഡിറ്റ്! അഞ്ചുവർഷത്തെ യാത്ര വ്യക്തമായി. ഇനി ശുഭമുഹൂർത്തങ്ങൾ, തീർത്ഥയാത്ര, ലളിതമായ ഉപാസന എന്നിവയെക്കുറിച്ച് പറഞ്ഞുതരൂ.`,
        en: `Seeing the full five-year wave side by side brings total peace! Now tell me about auspicious Muhurta functions, sacred pilgrimages, and practical daily remedies.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಪ್ರತಿ ವರ್ಷವೂ ನಿಮ್ಮ ಶ್ರಮಕ್ಕೆ ದುಪ್ಪಟ್ಟು ಫಲ ಸಿಗಲಿ — ಈಗ ಶುಭ ಮುಹೂರ್ತಗಳು ಮತ್ತು ಪುಣ್ಯಕ್ಷೇತ್ರ ಯಾತ್ರೆಯ ೧೭ನೇ ಅಧ್ಯಾಯಕ್ಕೆ ನಡೆಯೋಣ.`,
        mr: `पाचही वर्षे समृद्ध जावोत — आता शुभ मुहूर्त, तीर्थक्षेत्र यात्रा आणि उपायांचा १७ वा अध्याय पाहूया.`,
        hi: `आपके पाँचों वर्ष मंगलमय हों — आइए १७वें अध्याय में शुभ मुहूर्त, पुण्यक्षेत्र यात्रा और व्यावहारिक उपाय देखें।`,
        te: `ఈ ఐదేళ్లూ మీకు విజయాన్ని ఇవ్వాలి — ఇప్పుడు 17వ అధ్యాయంలో ముహూర్తాలు, పుణ్యక్షేత్ర యాత్రలు చూద్దాం.`,
        ta: `இந்த 5 ஆண்டுகளும் வளம் சேர்க்கட்டும் — இப்போது 17-ம் அத்தியாயத்தில் சுப முகூர்த்தம் மற்றும் தல யாத்திரையைப் பார்ப்போம்.`,
        ml: `അഞ്ചു വർഷങ്ങളും ഐശ്വര്യപൂർണ്ണമാകട്ടെ — ഇനി ശുഭമുഹൂർത്തങ്ങളുടെയും തീർത്ഥയാത്രയുടെയും 17-ാം അധ്യായത്തിലേക്ക്.`,
        en: `May every horizon flourish — now Chapter 17 opens sacred Muhurtas, Pilgrimage & Remedies.`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 17 — AUSPICIOUS FUNCTIONS (MUHURTAS), PILGRIMAGE & REMEDIES
    // =========================================================================
    {
      chapterNumber: 17,
      domainTag: pick7({ kn: "ಶುಭ ಮುಹೂರ್ತ, ಯಾತ್ರೆ & ಪರಿಹಾರ", mr: "मुहूर्त, तीर्थयात्रा व उपाय", hi: "शुभ मुहूर्त, तीर्थयात्रा व उपाय", te: "శుభ ముహూర్తం, యాత్ర & సేవ", ta: "சுப முகூர்த்தம், யாத்திரை & பரிகாரம்", ml: "മുഹൂർത്തം, തീർത്ഥയാത്ര & സേവ", en: "Muhurtas, Pilgrimage & Seva" }, lang),
      title: pick7({
        kn: `೧೭. ಶುಭ ಕಾರ್ಯ ಮುಹೂರ್ತ, ಪುಣ್ಯಕ್ಷೇತ್ರ ಯಾತ್ರೆ ಮತ್ತು ಸರಳ ದೈವ ಸೇವೆ`,
        mr: `१७. मंगल कार्य मुहूर्त, तीर्थक्षेत्र यात्रा आणि सोपे दैवी उपाय`,
        hi: `१७. शुभ कार्य मुहूर्त, पुण्यक्षेत्र यात्रा एवं सरल व्यावहारिक उपाय`,
        te: `17. శుభకార్య ముహూర్తాలు, పుణ్యక్షేత్ర యాత్ర మరియు సులభ సేవ`,
        ta: `17. சுப முகூர்த்தம், புண்ணிய யாத்திரை மற்றும் எளிய பரிகாரங்கள்`,
        ml: `17. ശുഭമുഹൂർത്തങ്ങൾ, പുണ്യക്ഷേത്ര യാത്ര & ലളിതമായ പരിഹാരങ്ങൾ`,
        en: `17. Auspicious Ceremonies, Sacred Pilgrimage & Practical Remedies`,
      }, lang),
      actBadge: actLabel(17),
      scene: "dawn-temple",
      sfxBadgeSpreadA: pick7({ kn: "🛕 ಪುಣ್ಯ ಯಾತ್ರೆ", mr: "🛕 तीर्थ दर्शन", hi: "🛕 तीर्थ यात्रा", te: "🛕 పుణ్యక్షేత్రం", ta: "🛕 தல யாத்திரை", ml: "🛕 തീർത്ഥയാത്ര", en: "🛕 Sacred Journey" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🪔 ಸರಳ ಸೇವೆ", mr: "🪔 मंगल सेवा", hi: "🪔 सरल सेवा", te: "🪔 శుభ సేవ", ta: "🪔 சுப சேவை", ml: "🪔 ശുഭസേവ", en: "🪔 Living Seva" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಶುಭ ಮುಹೂರ್ತ", mr: "शुभ मुहूर्त", hi: "शुभ मुहूर्त", te: "శుభ ముహూర్తం", ta: "சுப முகூர்த்தம்", ml: "ശുഭസമയം", en: "Functions Window" }, lang), value: muhurtaLead.slice(0, 44) },
        { label: pick7({ kn: "ಪುಣ್ಯ ಕ್ಷೇತ್ರ", mr: "तीर्थक्षेत्र", hi: "पुण्यक्षेत्र", te: "పుణ్యక్షేత్రం", ta: "புண்ணிய தலம்", ml: "പുണ്യക്ഷേത്രം", en: "Pilgrimage" }, lang), value: pilgrimageSummary.slice(0, 44) },
        { label: pick7({ kn: "ಯೋಗಿ ವಾರ", mr: "योगी वार", hi: "योगी वार", te: "యోగి వారం", ta: "யோகி கிழமை", ml: "യോഗി ദിനം", en: "Power Day" }, lang), value: m25Core.localizedYogiDay },
      ],
      narratorIntro: pick7({
        kn: `ಸರಿಯಾದ ಕೆಲಸವನ್ನು ಸರಿಯಾದ 'ಮುಹೂರ್ತ'ದಲ್ಲಿ ಮಾಡಿದರೆ ಅಲ್ಪ ಶ್ರಮದಲ್ಲೇ ದೊಡ್ಡ ಸಿದ್ಧಿ ಸಿಗುತ್ತದೆ ಎಂಬುದು ಬಗ್ಗೋಣ ಪಂಚಾಂಗದ ಸಾರ. ಮನೆಯ ಶುಭ ಸಮಾರಂಭಗಳು, ದೇವಸ್ಥಾನ ದರ್ಶನ ಮತ್ತು ಜನಸೇವೆಯ ಮಾರ್ಗ ಇಲ್ಲಿದೆ.`,
        mr: `योग्य काम अचूक 'मुहूर्तावर' केल्यास अर्ध्या श्रमात दुप्पट यश मिळते, हेच पंचांगाचे मर्म आहे. घरातील शुभ समारंभ, तीर्थदर्शन आणि सहज सेवेचा मार्ग येथे पाहा.`,
        hi: `सही कार्य को सही 'मुहूर्त' में करने से आधे प्रयास में दोगुनी सिद्धि मिलती है — यही पंचांग विज्ञान का सार है। आइए आपके शुभ समारोह, तीर्थयात्रा और सरल उपाय देखें।`,
        te: `సరైన పనిని సరైన 'ముహూర్తం'లో ప్రారంభిస్తే తక్కువ శ్రమతోనే ఘనవిజయం దక్కుతుంది. శుభకార్యాలు, పుణ్యక్షేత్ర దర్శనం మరియు ఆచరణీయ సేవల వివరాలు ఇవిగో.`,
        ta: `சரியான செயலைத் தகுந்த 'முகூர்த்தத்தில்' தொடங்கினால் குறைந்த முயற்சியில் நிறைந்த வெற்றி கிடைக்கும். உங்கள் சுப நிகழ்வுகள், தல யாத்திரை மற்றும் எளிய சேவைகள் இங்கே.`,
        ml: `ശരിയായ പ്രവൃത്തി ശുഭമുഹൂർത്തത്തിൽ ആരംഭിച്ചാൽ പകുതി പ്രയത്നത്തിൽ ഇരട്ടി വിജയം നേടാമെന്നതാണ് പഞ്ചാംഗശാസ്ത്രം. ശുഭകർമ്മങ്ങൾ, തീർത്ഥയാത്ര, സേവനങ്ങൾ എന്നിവ കാണാം.`,
        en: `Doing the right deed during its matching Muhurta doubles the fruit of half the effort. Here open ${name}'s personalized windows for household ceremonies, sacred pilgrimage, and heartfelt Seva.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ, ಕುಟುಂಬದ ಮಂಗಳ ಕಾರ್ಯಗಳು (Functions), ಆಸ್ತಿ ನೋಂದಣಿ ಅಥವಾ ಹೊಸ ಆರಂಭಗಳಿಗೆ ಯಾವ ಸಮಯ ಉತ್ತಮವಾಗಿದೆ? ಹಾಗೆಯೇ ಯಾವ ದೇವಾಲಯ ದರ್ಶನ ಮತ್ತು ಸೇವೆಯಿಂದ ನನಗೆ ಗರಿಷ್ಠ ಆಶೀರ್ವಾದ ಸಿಗುತ್ತದೆ?`,
        mr: `पंडितजी, घरात शुभ समारंभ, वास्तू/खरेदी किंवा नवे काम सुरू करण्यासाठी सर्वोत्तम काळ कोणता? आणि कोणत्या देवतेची उपासना व तीर्थदर्शन फलदायी ठरेल?`,
        hi: `पंडितजी, परिवार के मांगलिक उत्सव, नए कार्य या संपत्ति की शुरुआत के लिए शुभ मुहूर्त कब हैं? साथ ही किस पुण्यक्षेत्र की यात्रा व सेवा मेरे लिए सर्वाधिक कल्याणकारी है?`,
        te: `గురువుగారూ, ఇంట్లో శుభకార్యాలు, కొత్త పనులు లేదా ఆస్తి కొనుగోలుకు ఏ సమయాలు అనుకూలం? అలాగే ఏ పుణ్యక్షేత్ర దర్శనం మరియు సేవలు నాకు శుభప్రదం?`,
        ta: `குருவே, இல்லத்தில் சுப நிகழ்ச்சிகள், புது முயற்சிகள் அல்லது சொத்துப் பதிவுக்கு எப்போது சுபம்? எந்தத் தல தரிசனமும் சேவையும் எனக்கு நலம் தரும்?`,
        ml: `പണ്ഡിറ്റ്, വീട്ടിലെ മംഗളകർമ്മങ്ങൾ, പുതിയ സംരംഭങ്ങൾ, വസ്തു സംബന്ധമായ കാര്യങ്ങൾ എന്നിവയ്ക്ക് അനുയോജ്യമായ സമയമേത്? ഏതു ക്ഷേത്രദർശനവും സേവയുമാണ് ഏറ്റവും ഗുണകരം?`,
        en: `Pandit, which months best suit our family's functions, property/study milestones, sacred pilgrimage (Punyakshetra Yatra), and simple non-expensive Seva?`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಶುಭ ಕಾರ್ಯ ಸೂಚಿ: ${muhurtaLead} • ಯಾತ್ರಾ ಸನ್ನಿಧಿ: ${pilgrimageSummary} • ಯೋಗಿ ದೇವತೆ: ${m25Core.localizedYogiDeity}.`,
        mr: `मुहूर्त संधी: ${muhurtaLead} • तीर्थयात्रा: ${pilgrimageSummary} • आराध्य दैवत: ${m25Core.localizedYogiDeity}.`,
        hi: `मुहूर्त अवसर: ${muhurtaLead} • तीर्थयात्रा: ${pilgrimageSummary} • इष्ट-योगी देव: ${m25Core.localizedYogiDeity}।`,
        te: `ముహూర్త సమయం: ${muhurtaLead} • తీర్థయాత్ర: ${pilgrimageSummary} • యోగి దైవం: ${m25Core.localizedYogiDeity}.`,
        ta: `சுப முகூர்த்தம்: ${muhurtaLead} • தல யாத்திரை: ${pilgrimageSummary} • யோகி தெய்வம்: ${m25Core.localizedYogiDeity}.`,
        ml: `ശുഭമുഹൂർത്തം: ${muhurtaLead} • തീർത്ഥാടനം: ${pilgrimageSummary} • ഉപാസനാമൂർത്തി: ${m25Core.localizedYogiDeity}.`,
        en: `Muhurta Guide: ${muhurtaLead} • Pilgrimage: ${pilgrimageSummary} • Presiding Yogi Deity: ${m25Core.localizedYogiDeity}.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ${m25Core.nakshatraName} ನಕ್ಷತ್ರ ಮತ್ತು ${m25Core.yogiPlanetName} ಯೋಗಿ ಗ್ರಹದ ಪ್ರಕಾರ, ಕುಟುಂಬದ ದೊಡ್ಡ ಸಮಾರಂಭಗಳು, ಭೂಮಿ-ಮನೆ ಕರಾರುಗಳು ಅಥವಾ ಹೊಸ ಶಿಕ್ಷಣ-ವೃತ್ತಿ ಹೆಜ್ಜೆಗಳನ್ನು '${muhurtaLead}' ಅವಧಿಗಳಲ್ಲಿ ಹಾಗೂ ನಿಮ್ಮ ಶುಭ ದಿನವಾದ ${m25Core.localizedYogiDay} ಇಡುವುದು ಅತ್ಯಂತ ಮಂಗಳಕರವಾಗಿದೆ. ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಸನ್ನಿಧಿ ಹಾಗೂ '${m25Core.localizedYogiDeity}' ಆರಾಧನೆಯೊಂದಿಗೆ '${pilgrimageSummary}' ಯಾತ್ರೆಯು ನಿಮ್ಮ ಕುಟುಂಬದ ಅನೇಕ ತಡೆಗಳನ್ನು ನಿವಾರಿಸುತ್ತದೆ.`,
          mr: `${name}, तुमच्या ${m25Core.nakshatraName} नक्षत्र व ${m25Core.yogiPlanetName} योगी ग्रहानुसार, घरातले मंगल सोहळे, मालमत्ता नोंदणी किंवा मोठे शुभ संकल्प '${muhurtaLead}' काळात आणि तुमचा शुभ वार '${m25Core.localizedYogiDay}' पाहून करणे अत्यंत लाभदायी ठरेल. श्री क्षेत्र गोकर्ण व '${m25Core.localizedYogiDeity}' दर्शन तसेच '${pilgrimageSummary}' यात्रा कुटुंबावर अखंड कृपाछत्र धरते.`,
          hi: `${name}, आपके ${m25Core.nakshatraName} नक्षत्र और ${m25Core.yogiPlanetName} योगी ग्रह के अनुसार घर के मांगलिक उत्सव (Functions), शिक्षा-व्यापार की नई शुरुआत या संपत्ति के कार्य '${muhurtaLead}' के बीच और आपके शुभ दिन '${m25Core.localizedYogiDay}' को प्रारंभ करना अति फलदायी है। '${pilgrimageSummary}' और '${m25Core.localizedYogiDeity}' की आराधना परिवार में स्थायी सुख-शांति भरती है।`,
          te: `${name}, మీ ${m25Core.nakshatraName} నక్షత్రం మరియు ${m25Core.yogiPlanetName} యోగి గ్రహం ప్రకారం కుటుంబ శుభకార్యాలు, కొత్త ఉద్యోగ-వ్యాపార ఆరంభాలు '${muhurtaLead}' సమయంలో మరియు మీ శుభ వారమైన '${m25Core.localizedYogiDay}' నాడు చేయడం శ్రేష్ఠం. '${pilgrimageSummary}' దర్శనం మరియు '${m25Core.localizedYogiDeity}' ఆరాధన కుటుంబ రక్షణకు అద్భుతమైన కవచం.`,
          ta: `${name}, உங்கள் ${m25Core.nakshatraName} நட்சத்திரம் மற்றும் ${m25Core.yogiPlanetName} யோகி கிரகப்படி, குடும்ப சுப விழாக்கள், சொத்துப் பதிவு அல்லது புதிய முயற்சிகளை '${muhurtaLead}' காலகட்டத்திலும் உங்கள் சுப நாளான '${m25Core.localizedYogiDay}' அன்றும் தொடங்குவது சிறந்த பலன் தரும். '${pilgrimageSummary}' மற்றும் '${m25Core.localizedYogiDeity}' வழிபாடு குடும்பத் தடைகளை அகற்றும்.`,
          ml: `${name}, നിങ്ങളുടെ ${m25Core.nakshatraName} നക്ഷത്രവും ${m25Core.yogiPlanetName} യോഗി ഗ്രഹവും അനുസരിച്ച്, വീട്ടിലെ മംഗളകർമ്മങ്ങൾ, പുതിയ തുടക്കങ്ങൾ എന്നിവ നിങ്ങളുടെ ശുഭദിനമായ '${m25Core.localizedYogiDay}'-ലും അനുകൂല മാസങ്ങളിലും ആരംഭിക്കുന്നത് ഉത്തമമാണ്. '${pilgrimageSummary}' തീർത്ഥാടനവും '${m25Core.localizedYogiDeity}' പ്രാർത്ഥനയും കുടുംബത്തിൽ ഐശ്വര്യം നിറയ്ക്കും.`,
          en: `${name}, aligned to ${m25Core.nakshatraName} and your Yogi Planet ${m25Core.yogiPlanetName}, timing household functions, property signings, or major fresh launches during ${muhurtaLead} on your favorable ${m25Core.localizedYogiDay} multiplies smooth outcomes. Sacred visits like ${pilgrimageSummary} combined with devotion to ${m25Core.localizedYogiDeity} dissolve hidden friction.`,
        }, lang),
        lang === "ml" ? "" : clipCleanSentence(fiveYear.prescribedStotra?.stotraName ? `${fiveYear.prescribedStotra.stotraName}` : "", 120)
      ),
      narratorExampleLead: pick7({
        kn: `ನಿಜವಾದ ಪರಿಹಾರವೆಂದರೆ ದುಬಾರಿ ಆಡಂಬರವಲ್ಲ — ಪ್ರೀತಿಯ ಸೇವೆ ಎಂಬುದನ್ನು ಪಂಡಿತರು ಭೂಮಿಗೆ ನೀರು ಹಾಕುವ ಉದಾಹರಣೆಯಿಂದ ಹೇಳುತ್ತಾರೆ.`,
        mr: `खरा उपाय महागड्या विधीत नसून निस्वार्थ सेवेत व श्रद्धेत असतो, हे पंडित एका सुंदर उदाहरणाने सांगतात.`,
        hi: `सच्चा उपाय महँगे आडंबर में नहीं, बल्कि सरल श्रद्धा और सेवा में है — इसे पंडितजी एक सजीव उदाहरण से बताते हैं।`,
        te: `అసలైన పరిహారం ఖరీదైన ఆర్భాటంలో కాదు, ప్రేమపూర్వక సేవలో ఉందని పండితులు ఉదాహరణతో చెబుతున్నారు.`,
        ta: `உண்மையான பரிகாரம் ஆடம்பரச் செலவில் இல்லை, அன்பான சேவையில் உள்ளது என்பதை பண்டிதர் உதாரணத்தால் கூறுகிறார்.`,
        ml: `യഥാർത്ഥ പരിഹാരം ചെലവേറിയ ചടങ്ങുകളിലല്ല, ആത്മാർത്ഥമായ സേവനത്തിലാണെന്ന് പണ്ഡിറ്റ് വ്യക്തമാക്കുന്നു.`,
        en: `Pandit shows why sincere devotion & charity always outperform expensive rituals.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಉದಾಹರಣೆ ನೋಡಿ: ಒಣಗುತ್ತಿರುವ ಮರದ ಕೊಂಬೆಗಳಿಗೆ ಬಣ್ಣ ಹಚ್ಚಿದರೆ ಹೂವು ಬಿಡುವುದಿಲ್ಲ — ಅದರ ಬುಡಕ್ಕೆ ಪ್ರತಿದಿನ ಒಂದೇ ಚೊಂಬು ಶುದ್ಧ ನೀರು ಹಾಕಿದರೆ ಸಾಕು, ಇಡೀ ಮರ ಚಿಗುರೊಡೆಯುತ್ತದೆ! ದುಬಾರಿ ತಂತ್ರಗಳ ಹಿಂದೆ ಓಡಬೇಡಿ; ನಿಮ್ಮ ಶುಭ ದಿನವಾದ ${m25Core.localizedYogiDay} ರಂದು ಗೋವು, ಪಕ್ಷಿ ಅಥವಾ ಹಸಿದವರಿಗೆ ಸಣ್ಣ ಅನ್ನ-ಪ್ರಸಾದ ಹಂಚಿ, ದಿನಕ್ಕೆ ಐದೇ ನಿಮಿಷ ${m25Core.localizedYogiDeity} ಸ್ಮರಣೆ ಮಾಡಿ — ಅದೇ ನಿಮ್ಮ ಪಂಚಾಂಗದ ಸಾರ.`,
        mr: `एक छोटे उदाहरण पहा: सुकलेल्या झाडाच्या पानांना रंग लावून कधीच फळे येत नाहीत; फक्त त्याच्या मुळाशी रोज एक तांब्या शुद्ध पाणी घातले की संपूर्ण झाड बहरते! महागड्या कर्मकांडांच्या मागे धावू नका — दर ${m25Core.localizedYogiDay} रोजी पक्षी, गाई किंवा गरजूंना थोडे अन्नदान करा आणि शांतपणे ५ मिनिटे ${m25Core.localizedYogiDeity} यांचे स्मरण करा; हीच खरी सेवा फळते.`,
        hi: `एक जीवंत उदाहरण समझिए: मुरझाए वृक्ष के पत्तों को बाहर से हरे रंग में रंगने से फल नहीं उगते — बस रोज उसकी जड़ में एक लोटा स्वच्छ जल डाल दें, पूरा वृक्ष खिल उठता है! खर्चीले दिखावों से दूर रहकर अपने शुभ दिन '${m25Core.localizedYogiDay}' को गाय, पक्षी या किसी जरूरतमंद को थोड़ा अन्न-फल दान करें और ५ मिनट ${m25Core.localizedYogiDeity} का ध्यान करें।`,
        te: `ఒక ఉదాహరణ చూడండి: వాడిపోతున్న చెట్టు కొమ్మలకు రంగులు వేస్తే పువ్వులు పూయవు — కానీ రోజూ దాని వేర్లకు ఒక్క చెంబు స్వచ్ఛమైన నీరు పోస్తే చెట్టంతా చిగురిస్తుంది! ఖరీదైన హడావుడి కంటే మీ శుభ దినమైన ${m25Core.localizedYogiDay} నాడు ఆకలితో ఉన్నవారికి లేదా పక్షులకు ఆహారం పెట్టి, 5 నిమిషాలు ${m25Core.localizedYogiDeity}ని స్మరించడమే అసలైన సేవ.`,
        ta: `ஒரு உதாரணம் பாருங்கள்: வாடும் மரத்தின் இலைகளுக்கு வண்ணம் பூசினால் பூக்கள் பூக்காது — தினமும் அதன் வேருக்கு ஒரு செம்பு நல்ல தண்ணீர் ஊற்றினாலே மரம் துளிர்க்கும்! ஆடம்பரச் செலவுகளை விட உங்கள் சுப நாளான ${m25Core.localizedYogiDay} அன்று ஏழைகள், பறவைகள் அல்லது பசுவுக்கு உணவளித்து, 5 நிமிடம் ${m25Core.localizedYogiDeity}யை நினைப்பதே சிறந்த பரிகாரம்.`,
        ml: `ഒരു ഉദാഹരണം കാണൂ: വാടിയ മരത്തിന്റെ ഇലകൾക്ക് നിറം കൊടുത്താൽ അത് തളിർക്കില്ല — വേരിൽ അല്പം ശുദ്ധജലം ഒഴിച്ചാൽ മതി, മരം മുഴുവൻ പൂക്കും! വലിയ ചെലവുകൾക്കല്ല, നിങ്ങളുടെ ശുഭദിനമായ ${m25Core.localizedYogiDay}-ൽ പക്ഷികൾക്കോ ആവശ്യക്കാർക്കോ അന്നദാനം നടത്തി 5 മിനിറ്റ് ${m25Core.localizedYogiDeity}-യെ പ്രാർത്ഥിക്കുന്നതിലാണ് യഥാർത്ഥ ഫലം.`,
        en: `Picture a thirsty fruit tree in summer: painting dry leaves green will never yield fruit, whereas pouring one humble pitcher of clean water at its roots makes every branch blossom! Skip pricey superstitions — on your power day ${m25Core.localizedYogiDay}, feed a bird, cow, or hungry neighbor and sit five quiet minutes remembering ${m25Core.localizedYogiDeity}. That simple water reaches every root!`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ಸರಳ ಭಕ್ತಿ ಮತ್ತು ಮಾನವೀಯ ಸೇವೆಯೇ ನಿಜವಾದ ಪರಿಹಾರ ಎಂಬುದು ${name}ರವರ ಮನವನ್ನು ಗೆದ್ದಿತು.`,
        mr: `साधी सेवा व श्रद्धा हीच खरी ताकद आहे, हे ${name} यांना पूर्ण पटले.`,
        hi: `सरल सेवा और सच्ची श्रद्धा का यह संदेश ${name} के हृदय में उतर गया।`,
        te: `నిస్వార్థ సేవ మరియు భక్తే అసలైన పరిహారమని ${name} ఆనందంగా గ్రహించారు.`,
        ta: `எளிய சேவையும் தூய பக்தியுமே சிறந்த வழி என்பதை ${name} உணர்ந்தார்.`,
        ml: `ലാളിത്യമുള്ള ഭക്തിയും കാരുണ്യവുമാണ് യഥാർത്ഥ പരിഹാരമെന്ന് ${name} മനസ്സിലാക്കി.`,
        en: `${name} embraces heartfelt Seva over costly fear-based rituals.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಎಷ್ಟು ಶುದ್ಧವಾದ ಮಾತು ಗುರುಗಳೇ! ಮರದ ಬುಡಕ್ಕೆ ನೀರು ಹಾಕುವಂತೆಯೇ ಸರಳ ಸೇವೆಯನ್ನು ಪಾಲಿಸುತ್ತೇನೆ. ಈಗ ನನ್ನ ವೈಯಕ್ತಿಕ ಯೋಗಿ ಶಕ್ತಿ ಕವಚ ಮತ್ತು ಅಂತಿಮ ಆಶೀರ್ವಾದದ ಕೊನೆಯ ಅಧ್ಯಾಯವನ್ನು ನೀಡಿ.`,
        mr: `किती सुंदर व सात्विक विचार आहे गुरुजी! मी हा साधा मार्ग नक्की आचरेन. आता कृपया माझे वैयक्तिक योगी संरक्षण कवच व अंतिम आशीर्वादाचा १८ वा अध्याय द्या.`,
        hi: `कितना पावन व सरल ज्ञान दिया आपने गुरुजी! जड़ में जल देने जैसी यही सात्विक सेवा अपनाऊँगा। अब कृपया मेरा व्यक्तिगत योगी कवच, नक्षत्र वृक्ष और अंतिम आशीर्वाद प्रदान करें।`,
        te: `ఎంత అద్భుతమైన మాట చెప్పారు గురువుగారూ! వేర్లకు నీరు పోసే ఆ సరళమైన సేవను తప్పక పాటిస్తాను. ఇప్పుడు నా యోగి కవచం మరియు దివ్య ఆశీర్వాదం ఇవ్వండి.`,
        ta: `எவ்வளவு தூய்மையான அறிவுரை குருவே! அந்த எளிய சேவையைத் தொடர்ந்து செய்வேன். இப்போது என் யோகி கவசம், நட்சத்திர விருட்சம் மற்றும் இறுதி ஆசீர்வாதத்தைத் தாருங்கள்.`,
        ml: `എത്ര മനോഹരമായ ഉപദേശം ഗുരുവേ! ഈ ലളിതമായ സേവ ഞാൻ എന്നും തുടരും. ഇനി എന്റെ യോഗി കവചവും നക്ഷത്രവൃക്ഷവും അന്തിമ ആശീർവ്വാദവും നൽകൂ.`,
        en: `Pure roots-over-paint wisdom, Pandit! Now crown this chronicle with my Personal Yogi Power Seal, Nakshatra Tree & Grand Closing Ashirvada.`,
      }, lang),
      panditBlessing: pick7({
        kn: `ನಿಮ್ಮ ಪ್ರತಿಯೊಂದು ಪುಣ್ಯ ಕಾರ್ಯವೂ ಸಿದ್ಧಿಸಲಿ — ಈಗ ಬಗ್ಗೋಣ ಪಂಚಾಂಗದ ಪರಮ ಆಶೀರ್ವಾದ ಮುದ್ರೆಯ ೧೮ನೇ ಅಧ್ಯಾಯವನ್ನು ತೆರೆಯೋಣ!`,
        mr: `तुमचे प्रत्येक संकल्प पूर्ण होवोत — आता बग्गोणा पंचांगाचा दिव्य आशीर्वाद देणारा १८ वा अध्याय पाहूया!`,
        hi: `आपके हर पुण्य संकल्प की सिद्धि हो — आइए अब १८वें अंतिम अध्याय में दिव्य आशीर्वाद व योगी कवच धारण करें!`,
        te: `మీ ప్రతి సత్సంకల్పం నెరవేరాలి — ఇప్పుడు బగ్గోణ పంచాంగ తుది ఆశీర్వాదమైన 18వ అధ్యాయాన్ని అందుకుందాం!`,
        ta: `உங்கள் நல்முயற்சிகள் அனைத்தும் வெல்லட்டும் — இப்போது 18-ம் நிறைவு அத்தியாயத்தில் யோகி கவசமும் ஆசியும் பெறுவோம்!`,
        ml: `നിങ്ങളുടെ എല്ലാ നല്ല സങ്കല്പങ്ങളും സഫലമാകട്ടെ — ഇനി പൂർണ്ണ ആശീർവ്വാദത്തിന്റെ 18-ാം അധ്യായത്തിലേക്ക്!`,
        en: `May every sacred step flourish — open the Grand Finale in Chapter 18!`,
      }, lang),
    },

    // =========================================================================
    // CHAPTER 18 — PERSONAL YOGI SHIELD, NAKSHATRA VRIKSHA & GRAND ASHIRVADA
    // =========================================================================
    {
      chapterNumber: 18,
      domainTag: pick7({ kn: "ಯೋಗಿ ಕವಚ & ಮಹಾ ಆಶೀರ್ವಾದ", mr: "योगी कवच व अंतिम आशीर्वाद", hi: "योगी कवच व महा आशीर्वाद", te: "యోగి కవచం & మహా ఆశీర్వాదం", ta: "யோகி கவசம் & ஆசீர்வாதம்", ml: "യോഗി കവചം & മഹാ ആശിസ്സ്", en: "Power Seal & Ashirvada" }, lang),
      title: pick7({
        kn: `೧೮. ವೈಯಕ್ತಿಕ ಯೋಗಿ ರಕ್ಷಾ ಕವಚ, ನಕ್ಷತ್ರ ವೃಕ್ಷ ಹಾಗೂ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಮಹಾ ಆಶೀರ್ವಾದ`,
        mr: `१८. वैयक्तिक योगी संरक्षण कवच, नक्षत्र वृक्ष आणि बग्गोणा पंचांग महा आशीर्वाद`,
        hi: `१८. व्यक्तिगत योगी रक्षा कवच, नक्षत्र वृक्ष एवं बग्गोणा पंचांग महा आशीर्वाद`,
        te: `18. వ్యక్తిగత యోగి రక్షా కవచం, నక్షత్ర వృక్షం & బగ్గోణ పంచాంగ ఆశీర్వాదం`,
        ta: `18. தனிப்பட்ட யோகி பாதுகாப்புக் கவசம், நட்சத்திர விருட்சம் & மகா ஆசீர்வாதம்`,
        ml: `18. വ്യക്തിഗത യോഗി കവചം, നക്ഷത്രവൃക്ഷം & ബഗ്ഗോണ പഞ്ചാംഗ മഹാ ആശീർവ്വാദം`,
        en: `18. Personal Yogi Shield, Nakshatra Tree & Baggona Grand Ashirvada`,
      }, lang),
      actBadge: actLabel(18),
      scene: "auspicious-sun",
      diagramKind: "power-seal",
      sfxBadgeSpreadA: pick7({ kn: "🛡️ ಯೋಗಿ ಮುದ್ರೆ", mr: "🛡️ योगी मुद्रा", hi: "🛡️ योगी कवच", te: "🛡️ యోగి ముద్ర", ta: "🛡️ யோகி முத்திரை", ml: "🛡️ യോഗി മുദ്ര", en: "🛡️ Yogi Seal" }, lang),
      sfxBadgeSpreadB: pick7({ kn: "🔱 ಪರಮ ಆಶೀರ್ವಾದ", mr: "🔱 महा आशीर्वाद", hi: "🔱 परम आशीर्वाद", te: "🔱 దివ్య ఆశీర్వాదం", ta: "🔱 அருள் ஆசி", ml: "🔱 മഹാ ആശിസ്സ്", en: "🔱 Final Ashirvada" }, lang),
      astroFacts: [
        { label: pick7({ kn: "ಯೋಗಿ ಗ್ರಹ", mr: "योगी ग्रह", hi: "योगी ग्रह", te: "యోగి గ్రహం", ta: "யோகி கிரகம்", ml: "യോഗി ഗ്രഹം", en: "Yogi Graha" }, lang), value: `${m25Core.yogiPlanetName} (${m25Core.localizedYogiColor})` },
        { label: pick7({ kn: "ಶುಭ ದಿಕ್ಕು/ದಿನ", mr: "दिशा / वार", hi: "दिशा / वार", te: "దిక్కు / వారం", ta: "திசை / நாள்", ml: "ദിക്ക് / ദിനം", en: "Direction / Day" }, lang), value: `${m25Core.localizedYogiDirection} • ${m25Core.localizedYogiDay}` },
        { label: pick7({ kn: "ನಕ್ಷತ್ರ ವೃಕ್ಷ", mr: "नक्षत्र वृक्ष", hi: "नक्षत्र वृक्ष", te: "నక్షత్ర వృక్షం", ta: "நட்சத்திர மரம்", ml: "നക്ഷത്രവൃക്ഷം", en: "Star Tree" }, lang), value: vrikshaSummary.slice(0, 42) },
      ],
      narratorIntro: pick7({
        kn: `ಮೂವತ್ತಾರು ಚಿತ್ರಪಟಗಳ ಮಹಾ ಕಥನ ತನ್ನ ಭವ್ಯ ಶಿಖರವನ್ನು ತಲುಪಿದೆ. ${name} ತಮ್ಮ ಸ್ವಂತ ಯೋಗಿ ಕವಚ, ಬಣ್ಣ, ದಿಕ್ಕು, ನಕ್ಷತ್ರ ವೃಕ್ಷ ಮತ್ತು ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣದ ಶಾಶ್ವತ ಆಶೀರ್ವಾದದೊಂದಿಗೆ ಹೊಸ ಅಧ್ಯಾಯಕ್ಕೆ ಕಾಲಿಡುತ್ತಿದ್ದಾರೆ.`,
        mr: `बत्तीस-सदतीस पानांची ही दिव्य जीवनकथा आता आपल्या गौरवशाली शिखरावर पोहोचली आहे. ${name} स्वतःच्या योगी कवच, शुभ दिशा व श्री क्षेत्र गोकर्णाच्या आशीर्वादाने नवे पर्व सुरू करत आहेत.`,
        hi: `संपूर्ण जीवन-चित्रकथा अपने भव्य व प्रकाशमय शिखर पर पहुँच चुकी है। ${name} अपने व्यक्तिगत योगी कवच, शुभ रंग, दिशा, नक्षत्र वृक्ष और श्री गोकर्ण धाम के दिव्य आशीर्वाद के साथ जीवन के नए स्वर्णिम चरण में कदम रख रहे हैं।`,
        te: `ఈ మహా జీవన చిత్రకథ తన దివ్య శిఖరానికి చేరుకుంది. ${name} తన యోగి కవచం, శుభ దిక్కు, నక్షత్ర వృక్షం మరియు శ్రీ క్షేత్ర గోకర్ణ ఆశీస్సులతో నూతన విజయ పథంలో అడుగుపెడుతున్నారు.`,
        ta: `உங்கள் முழு வாழ்க்கைக் காவியமும் தனது ஒளிமயமான சிகரத்தை எட்டியுள்ளது. ${name} தமது யோகி கவசம், சுப திசை, நட்சத்திர விருட்சம் மற்றும் ஸ்ரீ கோகர்ண அருளோடு புதிய பொற்காலத்தில் அடியெடுத்து வைக்கிறார்.`,
        ml: `ജീവിതകഥയുടെ മഹത്തായ ശിഖരത്തിൽ എത്തിയിരിക്കുന്നു. ${name} തന്റെ യോഗി കവചം, ശുഭദിക്ക്, നക്ഷത്രവൃക്ഷം, ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വര അനുഗ്രഹം എന്നിവയോടെ പുതിയ ജൈത്രയാത്ര തുടങ്ങുന്നു.`,
        en: `Now this 36-page Illustrated Life Chronicle reaches its radiant summit: holding their personal Yogi Seal, directional compass, sacred Nakshatra Tree, and Gokarna sanctuary blessing, ${name} steps forward as the awakened hero of their story.`,
      }, lang),
      devoteeQuestion: pick7({
        kn: `ಗುರುಗಳೇ ಶ್ರೀರಾಮ್ ಪಂಡಿತರೇ, ನನ್ನ ಜೀವನದುದ್ದಕ್ಕೂ ಜೊತೆಯಾಗಿ ಉಳಿಯುವ ನನ್ನ ವಿಶೇಷ ಬಣ್ಣ, ದಿಕ್ಕು, ರತ್ನ, ನಕ್ಷತ್ರ ವೃಕ್ಷ ಮತ್ತು ಇಡೀ ಕುಟುಂಬದ ರಕ್ಷಣೆಗಾಗಿ ಒಂದು ಅಂತಿಮ ಮಹಾ ಮಂತ್ರವನ್ನು ಅನುಗ್ರಹಿಸಿ!`,
        mr: `श्रीराम पंडितजी, आयुष्यभर सोबत राहील असा माझा शुभ रंग, दिशा, रत्न, नक्षत्र वृक्ष आणि संपूर्ण कुटुंबाच्या रक्षणासाठी तुमचा अंतिम दिव्य आशीर्वाद मला द्या!`,
        hi: `श्रीराम पंडितजी, मेरे पूरे जीवन में साथ रहने वाला मेरा विशेष शुभ रंग, दिशा, रत्न, नक्षत्र वृक्ष और परिवार की रक्षा हेतु आपका अंतिम महा-आशीर्वाद प्रदान करें!`,
        te: `శ్రీరామ్ పండిట్ గారూ, జీవితాంతం తోడుండే నా శుభ వర్ణం, దిక్కు, నక్షత్ర వృక్షం మరియు మా కుటుంబ క్షేమం కోసం మీ తుది దివ్య ఆశీర్వాదాన్ని ప్రసాదించండి!`,
        ta: `ஸ்ரீராம் பண்டிதர் அவர்களே, வாழ்நாள் முழுவதும் துணை நிற்கும் என் சுப நிறம், திசை, நட்சத்திர விருட்சம் மற்றும் எங்கள் குடும்ப நலனுக்கான இறுதி ஆசியைத் தந்தருளுங்கள்!`,
        ml: `ശ്രീറാം പണ്ഡിറ്റ് അവറുകളേ, ജീവിതകാലം മുഴുവൻ കൂടെയുണ്ടാകേണ്ട എന്റെ ശുഭനിറം, ദിക്ക്, നക്ഷത്രവൃക്ഷം, കുടുംബരക്ഷ എന്നിവയ്ക്കായുള്ള അന്തിമ ആശീർവ്വാദം നൽകിയാലും!`,
        en: `Shreeram Pandit, please seal this destiny book with my lifelong Yogi Planet attributes — power color, compass direction, sacred Nakshatra Tree — and a grand closing Ashirvada for me and my family!`,
      }, lang),
      narratorChartLead: pick7({
        kn: `ಯೋಗಿ ಕವಚ: ${m25Core.yogiPlanetName} • ಬಣ್ಣ: ${m25Core.localizedYogiColor} • ದಿಕ್ಕು: ${m25Core.localizedYogiDirection} • ದೇವತೆ: ${m25Core.localizedYogiDeity}.`,
        mr: `योगी कवच: ${m25Core.yogiPlanetName} • रंग: ${m25Core.localizedYogiColor} • दिशा: ${m25Core.localizedYogiDirection} • दैवत: ${m25Core.localizedYogiDeity}.`,
        hi: `योगी कवच: ${m25Core.yogiPlanetName} • रंग: ${m25Core.localizedYogiColor} • दिशा: ${m25Core.localizedYogiDirection} • देव: ${m25Core.localizedYogiDeity}।`,
        te: `యోగి కవచం: ${m25Core.yogiPlanetName} • రంగు: ${m25Core.localizedYogiColor} • దిక్కు: ${m25Core.localizedYogiDirection} • దైవం: ${m25Core.localizedYogiDeity}.`,
        ta: `யோகி கவசம்: ${m25Core.yogiPlanetName} • நிறம்: ${m25Core.localizedYogiColor} • திசை: ${m25Core.localizedYogiDirection} • தெய்வம்: ${m25Core.localizedYogiDeity}.`,
        ml: `യോഗി കവചം: ${m25Core.yogiPlanetName} • നിറം: ${m25Core.localizedYogiColor} • ദിക്ക്: ${m25Core.localizedYogiDirection} • മൂർത്തി: ${m25Core.localizedYogiDeity}.`,
        en: `Yogi Power Seal: ${m25Core.yogiPlanetName} • Color: ${m25Core.localizedYogiColor} • Direction: ${m25Core.localizedYogiDirection} • Deity: ${m25Core.localizedYogiDeity}.`,
      }, lang),
      panditParagraph1: joinCleanParas(
        pick7({
          kn: `${name}, ನಿಮ್ಮ ಜನ್ಮ ಚಕ್ರದ ಅತ್ಯಂತ ಶುಭ ಮಿತ್ರ '${m25Core.yogiPlanetName}' ನಿಮ್ಮ ಆತ್ಮದ ನೈಸರ್ಗಿಕ ಬಲವಾಗಿದೆ. ಜೀವನದ ಮಹತ್ವದ ಸಭೆಗಳು, ಪರೀಕ್ಷೆಗಳು, ಸಂದರ್ಶನಗಳು ಅಥವಾ ಶುಭ ಸಮಾರಂಭಗಳಲ್ಲಿ '${m25Core.localizedYogiColor}' ಬಣ್ಣವನ್ನು ಧರಿಸುವುದು, '${m25Core.localizedYogiDirection}' ದಿಕ್ಕಿಗೆ ಮುಖ ಮಾಡಿ ಪ್ರಾರ್ಥಿಸುವುದು ಮತ್ತು ನಿಮ್ಮ ನಕ್ಷತ್ರ ವೃಕ್ಷವಾದ '${vrikshaSummary}' ಅನ್ನು ಗೌರವಿಸುವುದು ಮನಸ್ಸಿಗೆ ತಕ್ಷಣ ಅಚಲ ಸ್ಥೈರ್ಯ ನೀಡುತ್ತದೆ.`,
          mr: `${name}, तुमच्या कुंडलीतील परम मित्र '${m25Core.yogiPlanetName}' हा तुमचा जन्मजात शुभ रक्षक आहे. महत्त्वाच्या मुलाखती, परीक्षा, करार किंवा मंगल कार्यांमध्ये '${m25Core.localizedYogiColor}' रंग परिधान करणे, '${m25Core.localizedYogiDirection}' दिशेकडे तोंड करून संकल्प करणे आणि तुमचा नक्षत्र वृक्ष '${vrikshaSummary}' जपणे तुमच्या यशाला दुप्पट वेग देते.`,
          hi: `${name}, आपकी कुंडली के परम मित्र '${m25Core.yogiPlanetName}' आपके आजीवन शुभ रक्षक हैं। परीक्षा, साक्षात्कार, बड़े सौदे या पारिवारिक उत्सवों में '${m25Core.localizedYogiColor}' रंग अपनाना, '${m25Core.localizedYogiDirection}' दिशा में मुख करके शुभ संकल्प लेना तथा आपके नक्षत्र वृक्ष '${vrikshaSummary}' का आदर करना आपके भाग्य-चक्र को अडिग बल देता है।`,
          te: `${name}, మీ జాతకంలో పరమ శుభ మిత్రుడైన '${m25Core.yogiPlanetName}' మీ జీవితాంతం తోడుండే రక్షా శక్తి. ముఖ్యమైన పరీక్షలు, ఇంటర్వ్యూలు లేదా శుభకార్యాలలో '${m25Core.localizedYogiColor}' రంగు వస్త్రాలు ధరించడం, '${m25Core.localizedYogiDirection}' దిక్కుకు తిరిగి ప్రార్థించడం మరియు నక్షత్ర వృక్షమైన '${vrikshaSummary}' పట్ల గౌరవం చూపడం మీకు విజయాన్ని చేకూరుస్తాయి.`,
          ta: `${name}, உங்கள் ஜாதகத்தின் உற்ற நண்பரான '${m25Core.yogiPlanetName}' உங்கள் வாழ்நாள் கவசம். முக்கிய தேர்வுகள், நேர்முகத் தேர்வுகள் மற்றும் சுப விழாக்களில் '${m25Core.localizedYogiColor}' நிறத்தை அணிவதும், '${m25Core.localizedYogiDirection}' திசை நோக்கிப் பிரார்த்திப்பதும், நட்சத்திர விருட்சமான '${vrikshaSummary}' போற்றுவதும் பெரும் வெற்றி தரும்.`,
          ml: `${name}, നിങ്ങളുടെ ജാതകത്തിലെ പരമശുഭനായ '${m25Core.yogiPlanetName}' നിങ്ങളുടെ ആജീവനാന്ത രക്ഷകനാണ്. പ്രധാന അവസരങ്ങളിലും ശുഭകർമ്മങ്ങളിലും '${m25Core.localizedYogiColor}' നിറം തിരഞ്ഞെടുക്കുന്നതും, '${m25Core.localizedYogiDirection}' ദിക്കിലേക്ക് തിരിഞ്ഞ് പ്രാർത്ഥിക്കുന്നതും, '${vrikshaSummary}' നക്ഷത്രവൃക്ഷത്തെ ആദരിക്കുന്നതും നിങ്ങൾക്ക് വലിയ വിജയം നൽകും.`,
          en: `${name}, your born Yogi ally ${m25Core.yogiPlanetName} stands forever on your side. Wearing or carrying ${m25Core.localizedYogiColor} at decisive milestones, facing ${m25Core.localizedYogiDirection} during morning gratitude, and honoring your star tree (${vrikshaSummary}) keep your mind sharp and your path naturally protected.`,
        }, lang),
        chapText(25, 220)
      ),
      narratorExampleLead: pick7({
        kn: `ಈ ಸಂಪೂರ್ಣ ಕಥನದ ಸಾರವನ್ನು ಪಂಡಿತರು ದೀಪಸ್ತಂಭದ (Lighthouse) ಉದಾಹರಣೆಯಿಂದ ಹೃದಯದಲ್ಲಿ ಕೆತ್ತುತ್ತಾರೆ.`,
        mr: `संपूर्ण जीवन-ग्रंथाचा सार पंडित दीपस्तंभाच्या (Lighthouse) उदाहरणावरून हृदयात ठसवतात.`,
        hi: `संपूर्ण जीवन-कथा का अमर संदेश पंडितजी प्रकाश-स्तंभ (Lighthouse) के उदाहरण से हृदय में अंकित करते हैं।`,
        te: `ఈ జీవన కథా సారాన్ని పండితులు దీపస్తంభం (Lighthouse) ఉదాహరణతో హృదయానికి హత్తుకునేలా చెబుతున్నారు.`,
        ta: `இந்தக் காவியத்தின் சாரத்தை பண்டிதர் கலங்கரை விளக்க (Lighthouse) உதாரணத்தால் மனதில் பதிக்கிறார்.`,
        ml: `ഈ സമ്പൂർണ്ണ ജീവിതകഥയുടെ സാരം പണ്ഡിറ്റ് ഒരു വിളക്കുമാടത്തിന്റെ (Lighthouse) ഉദാഹരണത്തിലൂടെ നൽകുന്നു.`,
        en: `Pandit seals the final chapter with the eternal image of a coastal Lighthouse.`,
      }, lang),
      panditParagraph2Example: pick7({
        kn: `ಒಂದು ಅಂತಿಮ ಉದಾಹರಣೆ ನೋಡಿ: ಕತ್ತಲ ಸಮುದ್ರದ ತೀರದಲ್ಲಿರುವ ದೀಪಸ್ತಂಭವು ಅಲೆಗಳನ್ನು ನಿಲ್ಲಿಸಲು ಹೋಗುವುದಿಲ್ಲ — ಅದು ತಾನೇ ಬೆಳಗುತ್ತಾ ಪ್ರತಿ ಹಡಗನ್ನೂ ಸುರಕ್ಷಿತವಾಗಿ ದಡ ಸೇರಿಸುತ್ತದೆ! ${name}, ನಿಮ್ಮ ಬದುಕಿನಲ್ಲಿ ತಂದೆ-ತಾಯಿ, ವಿದ್ಯೆ, ವೃತ್ತಿ, ಆಸ್ತಿ, ಕುಟುಂಬ ಹಾಗೂ ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಪ್ರತಿಯೊಂದು ಅಧ್ಯಾಯದಲ್ಲೂ ನೀವೇ ಆ ಅಚಲ ದೀಪಸ್ತಂಭವಾಗಿರಿ. ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಹಾಗೂ ${m25Core.localizedYogiDeity} ಅನುಗ್ರಹ ಸದಾ ನಿಮ್ಮ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದ ಮೇಲಿರಲಿ!`,
        mr: `एक अंतिम उदाहरण पहा: समुद्रकिनाऱ्यावरील दीपस्तंभ लाटांशी भांडत नाही — तो स्वतः शांतपणे तेवत राहतो आणि वादळातून प्रत्येक जहाजाला सुरक्षित किनारा दाखवतो! ${name}, तुम्ही तुमच्या कुटुंबाचा, कर्माचा आणि पुढील ५ वर्षांच्या स्वप्नांचा असाच अढळ दीपस्तंभ आहात. श्री क्षेत्र गोकर्ण महाबळेश्वर आणि ${m25Core.localizedYogiDeity} यांची कृपा तुमच्यावर सदैव असो!`,
        hi: `एक अंतिम अमर उदाहरण सुनिए: समुद्र तट पर खड़ा प्रकाश-स्तंभ (Lighthouse) कभी उठती लहरों से लड़ता नहीं — वह बस अडिग होकर रोशनी बिखेरता है और हर नाव को सुरक्षित किनारे ले आता है! ${name}, आप अपने माता-पिता, परिवार, कर्म, आस्ति और आने वाले ५ वर्षों की यात्रा के वही अडिग प्रकाश-स्तंभ हैं। श्री गोकर्ण महाबलेश्वर व ${m25Core.localizedYogiDeity} का परम आशीर्वाद सदैव आपके साथ रहे!`,
        te: `ఒక చివరి ఉదాహరణ వినండి: సముద్ర తీరంలోని దీపస్తంభం (Lighthouse) అలలతో పోరాడదు — అది నిశ్చలంగా వెలుగుతూ తుఫానులోనూ ప్రతి నావను సురక్షితంగా ఒడ్డుకు చేర్చుతుంది! ${name}, మీ తల్లిదండ్రులు, కుటుంబం, విద్య, ఆస్తి మరియు రాబోయే ఐదేళ్ల ప్రయాణంలో మీరు అలాంటి అచలమైన దీపస్తంభంగా వెలగాలి. శ్రీ గోకర్ణ మహాబలేశ్వర మరియు ${m25Core.localizedYogiDeity} అనుగ్రహం ఎల్లప్పుడూ మిమ్మల్ని కాపాడుతుంది!`,
        ta: `ஒரு இறுதி உதாரணம் பாருங்கள்: கடற்கரையில் நிற்கும் கலங்கரை விளக்கம் அலைகளோடு சண்டையிடுவதில்லை — அது அசையாமல் ஒளி வீசிப் புயலிலும் கப்பல்களைக் கரை சேர்க்கிறது! ${name}, உங்கள் குடும்பம், தொழில், சொத்து மற்றும் அடுத்த 5 ஆண்டுகளுக்கும் நீங்களே அந்த ஒளிவிளக்கு! ஸ்ரீ கோகர்ண மகாபலேஸ்வரர் மற்றும் ${m25Core.localizedYogiDeity} திருவருள் என்றும் காக்கட்டும்!`,
        ml: `ഒരു അവസാന ഉദാഹരണം കേൾക്കൂ: കടൽത്തീരത്തെ വിളക്കുമാടം (Lighthouse) തിരമാലകളോട് യുദ്ധം ചെയ്യാറില്ല — അത് ഉറച്ചുനിന്ന് പ്രകാശം പരത്തി ഓരോ കപ്പലിനെയും സുരക്ഷിതമായി കരയിലെത്തിക്കുന്നു! ${name}, മാതാപിതാക്കൾക്കും കുടുംബത്തിനും വരുന്ന 5 വർഷങ്ങൾക്കും നിങ്ങൾ ആ വിളക്കുമാടമാണ്. ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വരന്റെയും ${m25Core.localizedYogiDeity}-യുടെയും കൃപ എന്നും കൂടെയുണ്ടാകട്ടെ!`,
        en: `Remember one timeless closing image: a coastal lighthouse never fights waves — it simply stands steady, shines brightly, and guides every vessel safely home. ${name}, across your parents' legacy, knowledge, work, assets, family joy, and the whole Next 5 Years ahead, YOU are that unshakeable lighthouse. May Sri Kshetra Gokarna Mahabaleshwara and ${m25Core.localizedYogiDeity} shower enduring grace upon your journey!`,
      }, lang),
      narratorReflectionLead: pick7({
        kn: `ನಾಯಕ ${name} ಆತ್ಮವಿಶ್ವಾಸ, ಕೃತಜ್ಞತೆ ಮತ್ತು ಸ್ಪಷ್ಟ ದೃಷ್ಟಿಯೊಂದಿಗೆ ತಮ್ಮ ಜೀವನ ಗ್ರಂಥವನ್ನು ಮುಚ್ಚಿ ಭವಿಷ್ಯಕ್ಕೆ ಸಜ್ಜಾದರು.`,
        mr: `नायक ${name} आत्मविश्वास, कृतज्ञता व स्पष्ट दृष्टीसह जीवनग्रंथाचे हे सुवर्ण पान मनात साठवून पुढच्या प्रवासाला निघाले.`,
        hi: `नायक ${name} असीम आत्मविश्वास, कृतज्ञता और उज्ज्वल दृष्टि के साथ अपने जीवन-ग्रंथ के नए स्वर्णिम अध्याय की ओर अग्रसर हुए।`,
        te: `నాయకుడు ${name} అపారమైన ఆత్మవిశ్వాసం మరియు కృతజ్ఞతతో తన జీవన పథంలో విజయం వైపు అడుగు వేశారు.`,
        ta: `நாயகன் ${name} முழு தன்னம்பிக்கையுடனும் நன்றியுணர்வுடனும் தம் வாழ்வின் புதிய பொற்காலத்தில் அடியெடுத்து வைத்தார்.`,
        ml: `${name} പൂർണ്ണ ആത്മവിശ്വാസത്തോടും കൃതജ്ഞതയോടും കൂടി തന്റെ ജീവിതയാത്രയുടെ പുതിയ അധ്യായത്തിലേക്ക് ചുവടുവെച്ചു.`,
        en: `With gratitude and clarity burning bright, ${name} closes this Chronicle ready to author an extraordinary next five years.`,
      }, lang),
      devoteeReflection: pick7({
        kn: `ಹೃದಯಪೂರ್ವಕ ಧನ್ಯವಾದಗಳು ಗುರುಗಳೇ ಶ್ರೀರಾಮ್ ಪಂಡಿತರೇ! ನನ್ನ ಹುಟ್ಟಿನಿಂದ ಮುಂದಿನ ಐದು ವರ್ಷಗಳವರೆಗಿನ ಪ್ರತಿಯೊಂದು ಅಧ್ಯಾಯವೂ ಈಗ ನನ್ನದೇ ಕಥೆಯಂತೆ ಸ್ಪಷ್ಟವಾಗಿದೆ — ಇನ್ನು ಧೈರ್ಯ ಮತ್ತು ಶ್ರದ್ಧೆಯಿಂದ ಮುನ್ನಡೆಯುತ್ತೇನೆ!`,
        mr: `मनःपूर्वक धन्यवाद श्रीराम पंडितजी! जन्मापासून पुढील पाच वर्षांपर्यंतची माझी संपूर्ण कथा आता स्पष्ट आणि प्रेरणादायी झाली आहे — आता पूर्ण निष्ठेने पुढे जाईन!`,
        hi: `कोटि-कोटि आभार श्रीराम पंडितजी! जन्म से लेकर अगले पाँच वर्षों तक जीवन का हर अध्याय अब मेरी अपनी सजीव कथा की तरह स्पष्ट हो चुका है — अब मैं पूर्ण विश्वास व धैर्य से आगे बढूँगा!`,
        te: `హృదయపూర్వక ధన్యవాదాలు శ్రీరామ్ పండిట్ గారూ! నా జననం నుండి రాబోయే ఐదేళ్ల వరకు ప్రతి అధ్యాయం ఇప్పుడు నా కళ్ళముందే నిలిచింది — పూర్తి విశ్వాసంతో ముందుకు సాగుతాను!`,
        ta: `மனமார்ந்த நன்றி ஸ்ரீராம் பண்டிதர் அவர்களே! பிறப்பு முதல் அடுத்த 5 ஆண்டுகள் வரையிலான என் வாழ்க்கைக் கதை இப்போது ஒளிமயமாகத் தெரிகிறது — துணிவோடு முன்னேறுவேன்!`,
        ml: `ഹൃദയം നിറഞ്ഞ നന്ദി ശ്രീറാം പണ്ഡിറ്റ്! ജനനം മുതൽ വരുന്ന അഞ്ച് വർഷം വരെയുള്ള എന്റെ ജീവിതകഥ ഇപ്പോൾ പൂർണ്ണ വ്യക്തതയോടെ തെളിഞ്ഞിരിക്കുന്നു — ആത്മവിശ്വാസത്തോടെ മുന്നേറും!`,
        en: `Heartfelt gratitude, Shreeram Pandit! Every chapter from my birth sky right through the Next 5 Years feels unmistakably written for my life — I step forward fearless and inspired!`,
      }, lang),
      panditBlessing: pick7({
        kn: `ಶುಭಂ ಭವತು! ಬಗ್ಗೋಣ ಪಂಚಾಂಗದ ೧೮ ಅಧ್ಯಾಯಗಳ ಈ ದಿವ್ಯ ಕಥಾ ಗ್ರಂಥವು ನಿಮಗೂ ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೂ ನಿತ್ಯ ಮಂಗಳ ತರಲಿ!`,
        mr: `शुभं भवतु! बग्गोणा पंचांगाची ही १८ अध्यायांची जीवनगाथा तुम्हाला व तुमच्या परिवाराला अखंड सुख-समृद्धी देवो!`,
        hi: `शुभं भवतु! बग्गोणा पंचांग का यह १८ अध्यायीय सचित्र जीवन-ग्रंथ आपको और आपके पूरे परिवार को अखंड सौभाग्य प्रदान करे!`,
        te: `శుభం భవతు! బగ్గోణ పంచాంగ 18 అధ్యాయాల ఈ చిత్రకథ మీకు మరియు మీ కుటుంబానికి నిత్య శ్రేయస్సును కలిగించుగాక!`,
        ta: `சுபம் பவது! பக்கோண பஞ்சாங்கத்தின் இந்த 18 அத்தியாய வாழ்க்கைக் காவியம் உங்களுக்கும் குடும்பத்திற்கும் என்றும் நலம் சேர்க்கட்டும்!`,
        ml: `ശുഭം ഭവതു! ബഗ്ഗോണ പഞ്ചാംഗത്തിന്റെ ഈ 18 അധ്യായ ചിത്രകഥ നിങ്ങൾക്കും കുടുംബത്തിനും എന്നും മംഗളം നൽകട്ടെ!`,
        en: `Shubham Bhavatu! May this 18-Chapter Baggona Panchanga Graphic Chronicle guide you and your family into radiant abundance!`,
      }, lang),
    },
  ];

  const enrichedChapters: DeepChronicleChapter[] = chapters.map((ch) => {
    const ext = buildChapterFullSheetExtension({
      chapterNumber: ch.chapterNumber,
      lang,
      devoteeName: name,
      isMinor,
      isMarried,
      lagnaName: m25Core.lagnaNameLocalized,
      moonName: m25Core.moonRashiLocalized,
      nakshatraName: m25Core.nakshatraName,
      dominantElement: m25Core.dominantElement,
      yogiPlanet: m25Core.yogiPlanetName,
      yogiDay: m25Core.localizedYogiDay,
      yogiColor: m25Core.localizedYogiColor,
      yogiDirection: m25Core.localizedYogiDirection,
      mahadasha: m25Core.currentMahadasha,
      bhukti: m25Core.currentBhuktiLord,
      bhuktiEndDate: m25Core.bhuktiEndDate,
      maandiHouse: m25Core.maandiHouse,
      shaniRashi: m25Core.shaniTransitRashi,
      guruRashi: m25Core.guruTransitRashi,
      yearRange0: yearRangeStr(0),
      yearRange2: yearRangeStr(2),
      peakGoldenYear: lang === "ml" ? yearRangeStr(3) : fiveYear.macroSummary.peakGoldenYear,
      hasDosha: m25Core.activeDoshaProfiles.length > 0,
      primaryDoshaTitle: primaryDosha?.title || doshaSummaryList,
      yogaNames: yogaNamesList,
    });

    return {
      ...ch,
      narratorChartLead: ext.directChartLead || ch.narratorChartLead,
      narratorExampleLead: ext.directExampleLead,
      panditParagraph2Example: stripExampleMetaPrefix(ch.panditParagraph2Example),
      followUpSceneLead: ext.followUpSceneLead,
      followUpQuestion: ext.followUpQuestion,
      actionSignalLead: ext.actionSignalLead,
      panditParagraph3Guidance: ext.panditParagraph3Guidance,
      practicalTakeaway: ext.practicalTakeaway,
      astroFacts: ch.astroFacts.length < 4 ? [...ch.astroFacts, ext.extraAstroFact] : ch.astroFacts,
    };
  });

  return {
    targetLang: lang,
    devoteeName: name,
    heroTitle,
    gender,
    ageYears,
    ageBracket,
    isMinor,
    isMarried,
    focusTheme,
    m25Core,
    fiveYear,
    insights,
    milestones,
    chapters: enrichedChapters,
  };
}
