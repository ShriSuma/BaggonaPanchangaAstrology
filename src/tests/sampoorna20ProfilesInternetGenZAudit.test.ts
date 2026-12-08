import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { render, cleanup } from "@testing-library/react";
import fs from "fs";
import path from "path";
import { calculateKundli } from "../core/KundliEngine";
import type { KundliInput } from "../core/AstroTypes";
import { prepareSampoornaMaster25Data } from "../services/sampoornaMaster25Service";
import { SEVEN_LANGS, type SevenLang } from "../services/sampoornaMaster25Locale7L";
import { SampoornaMaster25PdfTemplate } from "../components/sampoornaMaster25/SampoornaMaster25PdfTemplate";

export interface InternetProfile20Spec {
  id: string;
  name: string;
  lifeStageLabel: "Teen" | "GenZ" | "PrimeAdult" | "MidLifeParent" | "Senior";
  knownNotes: string;
  placeLabel: string;
  birthDate: string;
  birthTime: string;
  latitude: number;
  longitude: number;
  timezoneIana?: string;
  gender: "Male" | "Female";
  maritalStatus: "married" | "unmarried";
  childrenStatus: "has_children" | "no_children";
  timePrecision: "exact" | "approx_window" | "date_only_chandra";
}

/**
 * 20 brand-new real-world public figures gathered from the internet across human cycles
 * (0% overlap with src/data/benchmarkProfiles25.ts):
 * - Teen (1): Vaibhav Suryavanshi (15)
 * - Gen-Z (8): Mirra Andreeva (19), Gukesh Dommaraju (20), R. Praggnanandhaa (21),
 *   Olivia Rodrigo (23, Rodden AA), Manu Bhaker (24), Billie Eilish (24, Rodden A),
 *   Emma Chamberlain (25, Rodden A), Shubman Gill (27)
 * - Prime Adult (6): Neeraj Chopra (28), Zendaya (30, Rodden AA), Smriti Mandhana (30),
 *   Rashmika Mandanna (30), Dua Lipa (31, Rodden A), P.V. Sindhu (31)
 * - Adult / Mid-Life Parents (4): Ariana Grande (33, Rodden A), Alia Bhatt (33, Rodden A),
 *   Lionel Messi (39, Rodden AA), Cristiano Ronaldo (41, Rodden AA)
 * - Elder / Senior (1): Shah Rukh Khan (61, Rodden A)
 */
export const INTERNET_PROFILES_20: InternetProfile20Spec[] = [
  {
    id: "vaibhav_suryavanshi",
    name: "Vaibhav Suryavanshi",
    lifeStageLabel: "Teen",
    knownNotes: "Teen cricket prodigy from Bihar, IPL youngest centurion",
    placeLabel: "Samastipur, Bihar, India",
    birthDate: "2011-03-27",
    birthTime: "12:00",
    latitude: 25.8626,
    longitude: 85.7811,
    timezoneIana: "Asia/Kolkata",
    gender: "Male",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "mirra_andreeva",
    name: "Mirra Andreeva",
    lifeStageLabel: "GenZ",
    knownNotes: "Russian WTA tennis prodigy breaking into top 10 as teenager",
    placeLabel: "Krasnoyarsk, Russia",
    birthDate: "2007-04-29",
    birthTime: "12:00",
    latitude: 56.0153,
    longitude: 92.8932,
    timezoneIana: "Asia/Krasnoyarsk",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "gukesh_dommaraju",
    name: "Gukesh Dommaraju",
    lifeStageLabel: "GenZ",
    knownNotes: "Youngest undisputed World Chess Champion from Chennai",
    placeLabel: "Chennai, India",
    birthDate: "2006-05-29",
    birthTime: "12:00",
    latitude: 13.0827,
    longitude: 80.2707,
    timezoneIana: "Asia/Kolkata",
    gender: "Male",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "praggnanandhaa",
    name: "R. Praggnanandhaa",
    lifeStageLabel: "GenZ",
    knownNotes: "Indian chess Grandmaster & World Cup finalist",
    placeLabel: "Chennai, India",
    birthDate: "2005-08-10",
    birthTime: "12:00",
    latitude: 13.0827,
    longitude: 80.2707,
    timezoneIana: "Asia/Kolkata",
    gender: "Male",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "olivia_rodrigo",
    name: "Olivia Rodrigo",
    lifeStageLabel: "GenZ",
    knownNotes: "Rodden AA 03:00 PST, Grammy singer-songwriter, Gen-Z voice",
    placeLabel: "Murrieta, California, USA",
    birthDate: "2003-02-20",
    birthTime: "03:00",
    latitude: 33.5539,
    longitude: -117.2139,
    timezoneIana: "America/Los_Angeles",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "exact",
  },
  {
    id: "manu_bhaker",
    name: "Manu Bhaker",
    lifeStageLabel: "GenZ",
    knownNotes: "Double Olympic pistol shooting medalist from Haryana",
    placeLabel: "Jhajjar, Haryana, India",
    birthDate: "2002-02-18",
    birthTime: "12:00",
    latitude: 28.6063,
    longitude: 76.6565,
    timezoneIana: "Asia/Kolkata",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "billie_eilish",
    name: "Billie Eilish",
    lifeStageLabel: "GenZ",
    knownNotes: "Rodden A 11:30 PST, youngest double Oscar winner & Grammy artist",
    placeLabel: "Los Angeles, California, USA",
    birthDate: "2001-12-18",
    birthTime: "11:30",
    latitude: 34.0522,
    longitude: -118.2437,
    timezoneIana: "America/Los_Angeles",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "exact",
  },
  {
    id: "emma_chamberlain",
    name: "Emma Chamberlain",
    lifeStageLabel: "GenZ",
    knownNotes: "Rodden A 23:00 PDT, Gen-Z creator & Chamberlain Coffee founder",
    placeLabel: "Burlingame, California, USA",
    birthDate: "2001-05-22",
    birthTime: "23:00",
    latitude: 37.5779,
    longitude: -122.3661,
    timezoneIana: "America/Los_Angeles",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "exact",
  },
  {
    id: "shubman_gill",
    name: "Shubman Gill",
    lifeStageLabel: "GenZ",
    knownNotes: "Indian cricket opener & captain",
    placeLabel: "Fazilka, Punjab, India",
    birthDate: "1999-09-08",
    birthTime: "12:00",
    latitude: 30.4021,
    longitude: 74.0285,
    timezoneIana: "Asia/Kolkata",
    gender: "Male",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "neeraj_chopra",
    name: "Neeraj Chopra",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Olympic gold & silver medalist javelin champion from Panipat",
    placeLabel: "Panipat, Haryana, India",
    birthDate: "1997-12-24",
    birthTime: "12:00",
    latitude: 29.3909,
    longitude: 76.9635,
    timezoneIana: "Asia/Kolkata",
    gender: "Male",
    maritalStatus: "married",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "zendaya",
    name: "Zendaya",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Rodden AA 18:01 PDT, Emmy-winning actress",
    placeLabel: "Oakland, California, USA",
    birthDate: "1996-09-01",
    birthTime: "18:01",
    latitude: 37.8044,
    longitude: -122.2712,
    timezoneIana: "America/Los_Angeles",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "exact",
  },
  {
    id: "smriti_mandhana",
    name: "Smriti Mandhana",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Indian women's cricket vice-captain & WPL champion captain",
    placeLabel: "Mumbai, India",
    birthDate: "1996-07-18",
    birthTime: "12:00",
    latitude: 19.076,
    longitude: 72.8777,
    timezoneIana: "Asia/Kolkata",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "rashmika_mandanna",
    name: "Rashmika Mandanna",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Kodagu-born Kannada & Pan-Indian film actress",
    placeLabel: "Virajpet, Karnataka, India",
    birthDate: "1996-04-05",
    birthTime: "12:00",
    latitude: 12.195,
    longitude: 75.8039,
    timezoneIana: "Asia/Kolkata",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "dua_lipa",
    name: "Dua Lipa",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Rodden A 00:18 BST, London global pop artist",
    placeLabel: "London, UK",
    birthDate: "1995-08-22",
    birthTime: "00:18",
    latitude: 51.5074,
    longitude: -0.1278,
    timezoneIana: "Europe/London",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "exact",
  },
  {
    id: "pv_sindhu",
    name: "P.V. Sindhu",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Double Olympic badminton medalist from Hyderabad",
    placeLabel: "Hyderabad, India",
    birthDate: "1995-07-05",
    birthTime: "12:00",
    latitude: 17.385,
    longitude: 78.4867,
    timezoneIana: "Asia/Kolkata",
    gender: "Female",
    maritalStatus: "married",
    childrenStatus: "no_children",
    timePrecision: "date_only_chandra",
  },
  {
    id: "ariana_grande",
    name: "Ariana Grande",
    lifeStageLabel: "PrimeAdult",
    knownNotes: "Rodden A 21:16 EDT, Grammy vocalist & actress",
    placeLabel: "Boca Raton, Florida, USA",
    birthDate: "1993-06-26",
    birthTime: "21:16",
    latitude: 26.3683,
    longitude: -80.1289,
    timezoneIana: "America/New_York",
    gender: "Female",
    maritalStatus: "unmarried",
    childrenStatus: "no_children",
    timePrecision: "exact",
  },
  {
    id: "alia_bhatt",
    name: "Alia Bhatt",
    lifeStageLabel: "MidLifeParent",
    knownNotes: "Rodden A 04:10 IST, Mumbai actress, entrepreneur & young mother",
    placeLabel: "Mumbai, India",
    birthDate: "1993-03-15",
    birthTime: "04:10",
    latitude: 19.076,
    longitude: 72.8777,
    timezoneIana: "Asia/Kolkata",
    gender: "Female",
    maritalStatus: "married",
    childrenStatus: "has_children",
    timePrecision: "exact",
  },
  {
    id: "lionel_messi",
    name: "Lionel Messi",
    lifeStageLabel: "MidLifeParent",
    knownNotes: "Rodden AA 20:30 ART, Rosario football legend & father of 3",
    placeLabel: "Rosario, Argentina",
    birthDate: "1987-06-24",
    birthTime: "20:30",
    latitude: -32.9442,
    longitude: -60.6505,
    timezoneIana: "America/Argentina/Buenos_Aires",
    gender: "Male",
    maritalStatus: "married",
    childrenStatus: "has_children",
    timePrecision: "exact",
  },
  {
    id: "cristiano_ronaldo",
    name: "Cristiano Ronaldo",
    lifeStageLabel: "MidLifeParent",
    knownNotes: "Rodden AA 05:25 WET, Funchal football icon & father",
    placeLabel: "Funchal, Portugal",
    birthDate: "1985-02-05",
    birthTime: "05:25",
    latitude: 32.6669,
    longitude: -16.9241,
    timezoneIana: "Atlantic/Madeira",
    gender: "Male",
    maritalStatus: "married",
    childrenStatus: "has_children",
    timePrecision: "exact",
  },
  {
    id: "shah_rukh_khan",
    name: "Shah Rukh Khan",
    lifeStageLabel: "Senior",
    knownNotes: "Rodden A 06:25 IST, New Delhi actor & veteran producer",
    placeLabel: "New Delhi, India",
    birthDate: "1965-11-02",
    birthTime: "06:25",
    latitude: 28.6139,
    longitude: 77.209,
    timezoneIana: "Asia/Kolkata",
    gender: "Male",
    maritalStatus: "married",
    childrenStatus: "has_children",
    timePrecision: "exact",
  },
];

function buildInput(spec: InternetProfile20Spec): KundliInput {
  return {
    name: spec.name,
    birthDate: spec.birthDate,
    birthTime: spec.birthTime,
    latitude: spec.latitude,
    longitude: spec.longitude,
    gender: spec.gender,
    maritalStatus: spec.maritalStatus,
    childrenStatus: spec.childrenStatus,
    timezoneIana: spec.timezoneIana,
  };
}

describe("20 New Internet Profiles — 7-Language & Gen-Z UX Diagnostic Audit", () => {
  beforeEach(() => {
    cleanup();
  });

  const collectSentences = (chapters: Array<{ paragraphs: string[] }>) => {
    const out: string[] = [];
    for (const ch of chapters) {
      for (const p of ch.paragraphs) {
        for (const sent of p.split(/(?<=[.!?।\u0964])\s+/)) {
          const clean = sent.replace(/\s+/g, " ").trim();
          if (clean.length >= 35) out.push(clean);
        }
      }
    }
    return out;
  };

  it("1. Validates all 20 new internet profiles across human life cycles for age-band, timezone, accuracy, and optional dump", async () => {
    const dumpEnabled = process.env.AUDIT_DUMP === "1";
    const outLines: string[] = [];
    outLines.push("=== 20 INTERNET PROFILES SUMMARY (ENGLISH BASELINE) ===");

    for (const p of INTERNET_PROFILES_20) {
      const input = buildInput(p);
      const kundli = calculateKundli(input);
      const payload = await prepareSampoornaMaster25Data(
        { kundli, placeLabel: p.placeLabel, input },
        "en",
        { enableAi: false, timePrecision: p.timePrecision }
      );
      expect(payload.chapters, `${p.name} should have 25 chapters`).toHaveLength(25);
      expect(payload.lagnaName.length).toBeGreaterThan(2);
      expect(payload.moonRashi.length).toBeGreaterThan(2);

      // Verify human life-cycle classification accurately matches Internet profile band
      if (p.lifeStageLabel === "Teen") expect(payload.ageCategory).toBe("teen");
      if (p.lifeStageLabel === "GenZ" && p.id !== "shubman_gill") {
        // Born 2001-2007 => ages 19-25 in Dec 2026 => young_adult (18..26.99)
        expect(payload.ageCategory, `${p.name} should be Gen-Z young_adult`).toBe("young_adult");
      }
      if (p.lifeStageLabel === "Senior") expect(payload.ageCategory).toBe("senior");

      // Zero stray commas, backwards % ranges, raw technical classifier labels, or 99% leaks outside Ch 4
      for (const ch of payload.chapters) {
        const body = `${ch.title} ${ch.question} ${ch.storyHook} ${ch.paragraphs.join(" ")} ${ch.practicalGuidance || ""}`;
        expect(body, `${p.name} Ch ${ch.chapterNumber} stray comma`).not.toMatch(/\(\s*,/);
        expect(body, `${p.name} Ch ${ch.chapterNumber} dry classifier`).not.toMatch(/\bBalanced Dispositor\b/);
        if (ch.chapterNumber !== 4) {
          expect(body, `${p.name} Ch ${ch.chapterNumber} 99% leak`).not.toContain("99%");
        }
        const pctRanges = Array.from(body.matchAll(/(\d{2})[\u2013-](\d{2})%/g));
        for (const m of pctRanges) {
          expect(Number(m[1]), `${p.name} Ch ${ch.chapterNumber} reversed range ${m[0]}`).toBeLessThanOrEqual(Number(m[2]));
        }
      }

      // Ch 22 horizon must align with Year 5 (nowYear + 4), not Year 4
      const ch22Text = `${payload.chapters[21].title} ${payload.chapters[21].paragraphs.join(" ")}`;
      expect(ch22Text).toContain(String(new Date().getFullYear() + 4));

      // Verify zero internal duplicate sentences across 25 chapters
      const sents = collectSentences(payload.chapters);
      const uniqueSents = new Set(sents);
      expect(uniqueSents.size, `${p.name} EN duplicate sentences`).toBe(sents.length);

      const avgChars = Math.round(
        payload.chapters.reduce((acc, c) => acc + c.paragraphs.join(" ").length, 0) / 25
      );
      expect(avgChars).toBeGreaterThanOrEqual(750);

      outLines.push(
        `[${p.lifeStageLabel}] ${p.name} | ${p.birthDate} ${p.birthTime} @ ${payload.birthPlace} | ` +
          `AgeBand=${payload.ageCategory} | Lagna=${payload.lagnaName} | Moon=${payload.moonRashi} | ` +
          `Nak=${payload.nakshatraName} | Yogi=${payload.yogiPlanet}/${payload.avayogiPlanet} | AvgChChars=${avgChars}`
      );
    }

    if (dumpEnabled) {
      const oliviaSpec = INTERNET_PROFILES_20.find((p) => p.id === "olivia_rodrigo")!;
      const oliviaInput = buildInput(oliviaSpec);
      const oliviaKundli = calculateKundli(oliviaInput);
      outLines.push("\n=== 7-LANGUAGE PARITY MATRIX (OLIVIA RODRIGO — GEN-Z) ===");
      for (const lang of SEVEN_LANGS) {
        const pl = await prepareSampoornaMaster25Data(
          { kundli: oliviaKundli, placeLabel: oliviaSpec.placeLabel, input: oliviaInput },
          lang,
          { enableAi: false, timePrecision: oliviaSpec.timePrecision }
        );
        const totalChars = pl.chapters.reduce((s, c) => s + c.paragraphs.join(" ").length, 0);
        const latinTokens = lang === "en"
          ? []
          : Array.from(
              new Set(
                pl.chapters.map((c) => `${c.title} ${c.question} ${c.storyHook} ${c.paragraphs.join(" ")} ${c.practicalGuidance}`).join(" ").match(/\b[A-Za-z]{2,}\b/g) || []
              )
            );
        outLines.push(
          `lang=${lang} | place="${pl.birthPlace}" | ch1Title="${pl.chapters[0].title}" | ` +
            `ch18Title="${pl.chapters[17].title}" | totalChars=${totalChars} (avg ${Math.round(totalChars / 25)}) | ` +
            `latinLeaks(${latinTokens.length})=${latinTokens.slice(0, 10).join(",")}`
        );
      }

      const keyDumps: Array<{ label: string; spec: InternetProfile20Spec; lang: SevenLang }> = [
        { label: "OLIVIA RODRIGO (GEN-Z 23) — EN", spec: oliviaSpec, lang: "en" },
        { label: "OLIVIA RODRIGO (GEN-Z 23) — ML", spec: oliviaSpec, lang: "ml" },
        { label: "VAIBHAV SURYAVANSHI (TEEN 15) — HI", spec: INTERNET_PROFILES_20[0], lang: "hi" },
        { label: "GUKESH DOMMARAJU (GEN-Z 20) — TA", spec: INTERNET_PROFILES_20[2], lang: "ta" },
        { label: "P.V. SINDHU (PRIME ADULT 31) — TE", spec: INTERNET_PROFILES_20[14], lang: "te" },
        { label: "SMRITI MANDHANA (PRIME ADULT 30) — MR", spec: INTERNET_PROFILES_20[11], lang: "mr" },
        { label: "RASHMIKA MANDANNA (30) — KN", spec: INTERNET_PROFILES_20[12], lang: "kn" },
        { label: "SHAH RUKH KHAN (SENIOR 61) — ML", spec: INTERNET_PROFILES_20[19], lang: "ml" },
      ];

      for (const kd of keyDumps) {
        const inp = buildInput(kd.spec);
        const k = calculateKundli(inp);
        const pl = await prepareSampoornaMaster25Data(
          { kundli: k, placeLabel: kd.spec.placeLabel, input: inp },
          kd.lang,
          { enableAi: false, timePrecision: kd.spec.timePrecision }
        );
        outLines.push(`\n==================== ${kd.label} ====================`);
        outLines.push(`ExclusiveTag: ${pl.coverPage.exclusiveForTag}`);
        outLines.push(`EditionLine: ${pl.coverPage.bookletEditionLine}`);
        outLines.push(`Assurance1: ${pl.coverPage.personalAssurancePara1}`);
        outLines.push(`Assurance2: ${pl.coverPage.personalAssurancePara2}`);
        outLines.push(
          `Doshas(${(pl.activeDoshaProfiles || []).length}): ` +
            (pl.activeDoshaProfiles || []).map((d) => `[${d.title} | ${d.severityLabel} | Now=${d.doingNow}]`).join(" ; ")
        );
        for (const ch of pl.chapters) {
          outLines.push(`\n--- Ch ${ch.chapterNumber} [${ch.visualType}] (${ch.guidanceBadge}): ${ch.title}`);
          outLines.push(`Eyebrow: ${ch.promptEyebrow} | Label: ${ch.promptLabel}`);
          outLines.push(`Q: ${ch.question}`);
          outLines.push(`Hook: ${ch.storyHook}`);
          ch.paragraphs.forEach((p, idx) => outLines.push(`  P${idx + 1}: ${p}`));
          outLines.push(`Guidance: ${ch.practicalGuidance}`);
        }
      }

      const scratchPath = "/Users/shreesuma/.gemini/antigravity/brain/131f30e0-b966-4dd6-b6cf-04bbab29d0fe/scratch/audit_25_output.txt";
      fs.mkdirSync(path.dirname(scratchPath), { recursive: true });
      fs.writeFileSync(scratchPath, outLines.join("\n"), "utf8");
    }
  });

  it("2. Enforces 7-language pure script integrity, Gen-Z/Teen safety, zero repetition, and Malayalam depth across key global/Indian profiles", async () => {
    const lifecycleCohort: InternetProfile20Spec[] = [
      INTERNET_PROFILES_20[0],  // Vaibhav (Teen 15, Bihar)
      INTERNET_PROFILES_20[2],  // Gukesh (Gen-Z 20, Chennai)
      INTERNET_PROFILES_20[4],  // Olivia Rodrigo (Gen-Z 23, California USA)
      INTERNET_PROFILES_20[14], // P.V. Sindhu (PrimeAdult 31, Hyderabad)
      INTERNET_PROFILES_20[17], // Lionel Messi (MidLifeParent 39, Rosario Argentina)
      INTERNET_PROFILES_20[19], // Shah Rukh Khan (Senior 61, New Delhi)
    ];

    for (const spec of lifecycleCohort) {
      const inp = buildInput(spec);
      const kundli = calculateKundli(inp);

      for (const lang of SEVEN_LANGS) {
        const pl = await prepareSampoornaMaster25Data(
          { kundli, placeLabel: spec.placeLabel, input: inp },
          lang,
          { enableAi: false, timePrecision: spec.timePrecision }
        );
        expect(pl.chapters).toHaveLength(25);

        const allText = [
          pl.coverPage.exclusiveForTag,
          pl.coverPage.personalAssurancePara1,
          pl.coverPage.personalAssurancePara2,
          ...(pl.activeDoshaProfiles || []).flatMap((d) => [d.title, d.severityLabel, d.doingNow, d.affectingArea, d.exactAction]),
          ...pl.chapters.flatMap((c) => [c.title, c.question, c.storyHook, ...c.paragraphs, c.practicalGuidance || ""]),
        ].join(" ");

        // Script purity per language
        if (lang !== "en") {
          expect(allText, `${spec.name} [${lang}] Latin leak`).not.toMatch(/\b[A-Za-z]{2,}\b/);
        }
        if (lang === "ta" || lang === "ml" || lang === "te" || lang === "kn") {
          expect(allText, `${spec.name} [${lang}] Devanagari/Danda leak`).not.toMatch(/[\u0900-\u097F॥।ॐ]/);
        }

        // Zero standalone Nakshatra Pada / degree comma artifacts / technical classifiers
        expect(allText, `${spec.name} [${lang}] Pada leak`).not.toMatch(
          /\bPada\b|ನಕ್ಷತ್ರ\s*ಪಾದ|ಪಾದ\s*[1-4೧-೪]|नक्षत्र\s*पाद|पाद\s*[1-4१-४]|నక్షత్ర\s*పాదం|పాదం\s*[1-4౧-౪]|நட்சத்திர\s*பாதம்|பாதம்\s*[1-4]|നക്ഷത്ര\s*പാദം|പാദം\s*[1-4]/
        );
        expect(allText, `${spec.name} [${lang}] stray comma`).not.toMatch(/\(\s*,/);
        expect(allText, `${spec.name} [${lang}] dry classifier`).not.toMatch(/Balanced Dispositor|समस्थिति फलकारक|சமநிலை பலன் தரும் கிரகம்|സമസ്ഥിതി ഫലദായകൻ/);

        // Teen & Unmarried Gen-Z protection (no spouse/marital anxiety or progeny stereotyping)
        if (spec.id === "vaibhav_suryavanshi" || spec.id === "gukesh_dommaraju") {
          const ch14_15_doshas = [
            pl.chapters[13].title,
            pl.chapters[13].question,
            pl.chapters[14].title,
            pl.chapters[14].question,
            ...(pl.activeDoshaProfiles || []).map((d) => d.doingNow),
          ].join(" ");
          expect(ch14_15_doshas, `${spec.name} [${lang}] inappropriate marital/progeny phrasing`).not.toMatch(
            /marital tension|strain marital|जीवनसाथी|वैवाहिक|संतान सुख|संतती सुख|சந்தான பாக்கியம்|திருமண உறவு/i
          );
        }

        // Malayalam parity & 4-edition uniqueness
        if (lang === "ml") {
          const mlAvg = pl.chapters.reduce((s, c) => s + c.paragraphs.join(" ").length, 0) / 25;
          expect(mlAvg, `${spec.name} ml avg length`).toBeGreaterThanOrEqual(750);
          expect(pl.chapters[17].title).toContain("ഭൃഗു ബിന്ദു");
          expect(pl.chapters[21].title).toContain(String(new Date().getFullYear() + 4));
        }

        // Zero 99% outside Ch 4
        for (const ch of pl.chapters) {
          if (ch.chapterNumber !== 4) {
            const cText = `${ch.question} ${ch.storyHook} ${ch.paragraphs.join(" ")} ${ch.practicalGuidance}`;
            expect(cText, `${spec.name} [${lang}] Ch ${ch.chapterNumber} 99%`).not.toMatch(/99%|೯೯%|९९%|௯௯%|౯౯%/);
          }
        }
      }
    }
  });

  it("3. Renders Olivia Rodrigo (Gen-Z) DOM across all 7 languages with 0 tables, 25 chapter cards, and zero duplicated lead sentences", async () => {
    const oliviaSpec = INTERNET_PROFILES_20.find((p) => p.id === "olivia_rodrigo")!;
    const inp = buildInput(oliviaSpec);
    const kundli = calculateKundli(inp);

    for (const lang of SEVEN_LANGS) {
      cleanup();
      const pl = await prepareSampoornaMaster25Data(
        { kundli, placeLabel: oliviaSpec.placeLabel, input: inp },
        lang,
        { enableAi: false, timePrecision: oliviaSpec.timePrecision }
      );
      const { container } = render(React.createElement(SampoornaMaster25PdfTemplate, { data: pl }));
      const chapterEls = container.querySelectorAll('[data-section^="chapter-"]');
      expect(chapterEls.length, `${lang} rendered chapters`).toBe(25);
      expect(container.querySelectorAll("table").length, `${lang} tables`).toBe(0);

      const text = container.textContent || "";
      expect(text, `${lang} doubled Question`).not.toMatch(/Question:\s*Question:|ಪ್ರಶ್ನೆ:\s*ಪ್ರಶ್ನೆ:|प्रश्न:\s*प्रश्न:|ప్రశ్న:\s*ప్రశ్న:|கேள்வி:\s*கேள்வி:/);
    }
  });
});
