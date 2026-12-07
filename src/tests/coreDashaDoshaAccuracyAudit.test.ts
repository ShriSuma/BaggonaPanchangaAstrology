import { describe, expect, it } from "vitest";
import { degreeToNakshatra, degreeToRashi, normalizeDegree } from "../core/AstroMath";
import { PlanetName, type KundliInput, type KundliOutput, type PlanetPosition } from "../core/AstroTypes";
import { ageDecimalYearsAt } from "../core/birthTime";
import { calculateComprehensiveDoshas } from "../core/ComprehensiveDoshaEngine";
import {
  findBhuktiAtAge,
  findPratyantardashaAtAge,
  generateBhuktisInMahadasha,
  generateBhuktiTimeline,
  generatePratyantarsInBhukti,
  generateTrailingBhuktisInMahadasha
} from "../core/DashaBhuktiEngine";
import { siderealLongitudes } from "../core/EphemerisEngine";
import { resolveSunTimesForJyotish } from "../core/hinduSunTimes";
import { calculateKundliWithPlaceSun } from "../core/KundliEngine";
import {
  getLocalizedMasa,
  getLocalizedSamvatsara,
  getLunarMonthAndYear
} from "../core/VedicCalculations";
import { computeDevoteePanchangaProfile } from "../features/consultation/consultationPanchangaService";
import type { ConsultationLanguage, ConsultationSession } from "../features/consultation/consultationTypes";
import SunCalc from "suncalc";

const NAK = 360 / 27;

const makePlanet = (name: PlanetName, degree: number, lagnaRashiIndex = 0): PlanetPosition => {
  const deg = normalizeDegree(degree);
  const rashi = degreeToRashi(deg);
  return {
    name,
    degree: deg,
    rashi,
    nakshatra: degreeToNakshatra(deg),
    house: ((rashi.index - lagnaRashiIndex + 12) % 12) + 1
  };
};

const buildSyntheticKundli = (
  planetDegrees: Partial<Record<PlanetName, number>>,
  lagnaDegree = 0
): KundliOutput => {
  const asc = normalizeDegree(lagnaDegree);
  const lagnaRashi = degreeToRashi(asc);
  const defaults: Record<PlanetName, number> = {
    [PlanetName.Sun]: 15,
    [PlanetName.Moon]: 45,
    [PlanetName.Mars]: 75,
    [PlanetName.Mercury]: 25,
    [PlanetName.Jupiter]: 105,
    [PlanetName.Venus]: 135,
    [PlanetName.Saturn]: 165,
    [PlanetName.Rahu]: 200,
    [PlanetName.Ketu]: 20,
    ...planetDegrees
  };
  const planets = (Object.keys(defaults) as PlanetName[]).map((p) =>
    makePlanet(p, defaults[p]!, lagnaRashi.index)
  );
  const moon = planets.find((p) => p.name === PlanetName.Moon)!;
  const sun = planets.find((p) => p.name === PlanetName.Sun)!;
  return {
    ascendant: asc,
    planets,
    houses: Array.from({ length: 12 }, (_, i) => normalizeDegree(lagnaRashi.index * 30 + i * 30)),
    moonSign: moon.rashi,
    sunSign: sun.rashi,
    lagnaRashi,
    moonPada: 1
  };
};

const baseAdultInput: KundliInput = {
  name: "Audit Native",
  birthDate: "1992-06-15",
  birthTime: "10:00",
  latitude: 14.5479,
  longitude: 74.3188,
  gender: "Male"
};

describe("Core Dasha, Dosha, Timezone & Panchanga Accuracy Audit", () => {
  it("slices classical trailing Bhuktis for partial birth-balance Mahadashas", () => {
    // Moon near end of Ashwini => Ketu Mahadasha balance = 1.25y (5.75y elapsed before birth)
    // In full Ketu 7y Maha: Ke-Ke..Ke-Ju sum to 4.90y; Ke-Sa runs 4.90..6.0083333y; Ke-Me runs 6.0083333..7.00y
    const remainingFraction = 1.25 / 7;
    const moonDeg = (1 - remainingFraction) * NAK;
    const kundli = buildSyntheticKundli({ [PlanetName.Moon]: moonDeg });

    const trailing = generateTrailingBhuktisInMahadasha(PlanetName.Ketu, 1.25);
    expect(trailing.length).toBe(2);
    expect(trailing[0]!.planet).toBe(PlanetName.Saturn);
    expect(trailing[0]!.years).toBeCloseTo(6.0083333333 - 5.75, 5);
    expect(trailing[1]!.planet).toBe(PlanetName.Mercury);
    expect(trailing[1]!.years).toBeCloseTo(7 - 6.0083333333, 5);
    expect(trailing.reduce((s, x) => s + x.years, 0)).toBeCloseTo(1.25, 6);

    // Explicit "trailing" mode matches, while default preserves backward-compatible proportional scaling
    expect(generateBhuktisInMahadasha(PlanetName.Ketu, 1.25, "trailing")).toEqual(trailing);
    expect(generateBhuktisInMahadasha(PlanetName.Ketu, 1.25)[0]!.planet).toBe(PlanetName.Ketu);

    // Timeline and point lookup must follow classical trailing slice
    const timeline = generateBhuktiTimeline(kundli, 40);
    expect(timeline[0]!.maha).toBe(PlanetName.Ketu);
    expect(timeline[0]!.bhukti).toBe(PlanetName.Saturn);
    expect(timeline[0]!.startAge).toBeCloseTo(0, 6);
    expect(timeline[0]!.endAge).toBeCloseTo(0.2583333333, 4);
    expect(timeline[1]!.maha).toBe(PlanetName.Ketu);
    expect(timeline[1]!.bhukti).toBe(PlanetName.Mercury);
    expect(timeline[1]!.endAge).toBeCloseTo(1.25, 4);
    expect(timeline[2]!.maha).toBe(PlanetName.Venus);
    expect(timeline[2]!.bhukti).toBe(PlanetName.Venus);
    expect(timeline[2]!.durationYears).toBeCloseTo((20 * 20) / 120, 4);

    const birthPeriod = findBhuktiAtAge(kundli, 0.05);
    expect(birthPeriod?.maha.planet).toBe(PlanetName.Ketu);
    expect(birthPeriod?.bhukti).toBe(PlanetName.Saturn);
  });

  it("computes uncompressed Pratyantardasha and nested ISO date windows", () => {
    const kundli = buildSyntheticKundli({ [PlanetName.Moon]: (1 - 1.25 / 7) * NAK });
    const pdList = generatePratyantarsInBhukti(PlanetName.Venus, PlanetName.Sun);
    expect(pdList).toHaveLength(9);
    expect(pdList[0]!.planet).toBe(PlanetName.Sun);
    expect(pdList.reduce((acc, p) => acc + p.years, 0)).toBeCloseTo((20 * 6) / 120, 8);

    const birthUtc = new Date("1995-01-01T00:00:00.000Z");
    const period = findPratyantardashaAtAge(kundli, 0.1, birthUtc);
    expect(period).toBeDefined();
    expect(period!.maha.planet).toBe(PlanetName.Ketu);
    expect(period!.bhukti).toBe(PlanetName.Saturn);
    // At age 0.1 (posInFullMaha = 5.85 => 5.85 - 4.90 = 0.95y inside full 1.108333y Ketu-Saturn Bhukti),
    // cumulative PD through Mars = 0.7943y and through Rahu = 0.9606y, so age 0.1 is Rahu PD (followed by Jupiter at age 0.15)!
    expect(period!.pratyantardasha).toBe(PlanetName.Rahu);
    const laterPeriod = findPratyantardashaAtAge(kundli, 0.15, birthUtc);
    expect(laterPeriod!.pratyantardasha).toBe(PlanetName.Jupiter);
    expect(period!.pratyantardashaStartAge).toBeLessThanOrEqual(0.1);
    expect(period!.pratyantardashaEndAge).toBeGreaterThanOrEqual(0.1);
    expect(period!.pratyantardashaStartAge).toBeGreaterThanOrEqual(period!.bhuktiStartAge);
    expect(period!.pratyantardashaEndAge).toBeLessThanOrEqual(period!.bhuktiEndAge);
    expect(period!.mahadashaStartDate).toBe("1995-01-01T00:00:00.000Z");
    expect(Date.parse(period!.bhuktiStartDate!)).toBeLessThanOrEqual(Date.parse(period!.pratyantardashaStartDate!));
    expect(Date.parse(period!.pratyantardashaEndDate!)).toBeLessThanOrEqual(Date.parse(period!.bhuktiEndDate!));
    expect(Date.parse(period!.bhuktiEndDate!)).toBeLessThanOrEqual(Date.parse(period!.mahadashaEndDate!));
  });

  it("evaluates directed Jupiter aspects [1, 5, 7, 9] cleanly for Pitru mitigation and Kuja Bhanga", () => {
    const evalDate = new Date("2025-06-15T06:00:00Z");
    // Pitru triggered: Sun & Rahu in 9th (rashi 8 => Sagittarius from Aries Lagna 0).
    // Test Jupiter in 1st (9th aspect -> mitigated), 9th (conjunct 1 -> mitigated),
    // 3rd (7th aspect -> mitigated), and 4th (6th away -> NOT mitigated).
    const basePitru = {
      [PlanetName.Sun]: 250, // house 9
      [PlanetName.Rahu]: 255, // house 9
      [PlanetName.Ketu]: 75, // house 3
      [PlanetName.Moon]: 100,
      [PlanetName.Mars]: 70, // house 3 (clean of Kuja from Lagna/Moon/Venus)
      [PlanetName.Mercury]: 10,
      [PlanetName.Venus]: 160,
      [PlanetName.Saturn]: 310
    };

    for (const jupDeg of [5, 245, 65]) {
      // Houses 1, 9, 3 => 9th aspect, 1st conjunction, 7th aspect onto house 9
      const k = buildSyntheticKundli({ ...basePitru, [PlanetName.Jupiter]: jupDeg }, 0);
      const report = calculateComprehensiveDoshas(k, baseAdultInput, evalDate);
      const pitru = report.doshas.find((d) => d.id === "pitru_dosha");
      expect(pitru?.isDetected).toBe(true);
      expect(pitru?.technicalDetail.hasBhangaOrMitigation).toBe(true);
    }

    const kUnmitigated = buildSyntheticKundli({ ...basePitru, [PlanetName.Jupiter]: 95 }, 0); // House 4 => 6th from 4th
    const pitruUnmitigated = calculateComprehensiveDoshas(kUnmitigated, baseAdultInput, evalDate).doshas.find(
      (d) => d.id === "pitru_dosha"
    );
    expect(pitruUnmitigated?.isDetected).toBe(true);
    expect(pitruUnmitigated?.technicalDetail.hasBhangaOrMitigation).toBe(false);

    // Single-factor Pitru (Sun+Rahu in 1st house, Aries Lagna): cancelled by directed Jupiter 9th aspect from 5th house!
    const singlePitru = {
      ...basePitru,
      [PlanetName.Sun]: 10, // house 1
      [PlanetName.Rahu]: 15, // house 1 (1 Pitru trigger)
      [PlanetName.Ketu]: 195 // house 7
    };
    const singleMitigated = calculateComprehensiveDoshas(
      buildSyntheticKundli({ ...singlePitru, [PlanetName.Jupiter]: 130 }, 0), // 5th house -> 9th aspect on 1st
      baseAdultInput,
      evalDate
    ).doshas.find((d) => d.id === "pitru_dosha");
    expect(singleMitigated?.isDetected).toBe(false);
    expect(singleMitigated?.technicalDetail.hasBhangaOrMitigation).toBe(true);

    const singleUnmitigated = calculateComprehensiveDoshas(
      buildSyntheticKundli({ ...singlePitru, [PlanetName.Jupiter]: 95 }, 0), // 4th house -> no aspect on 1st
      baseAdultInput,
      evalDate
    ).doshas.find((d) => d.id === "pitru_dosha");
    expect(singleUnmitigated?.isDetected).toBe(true);
    expect(singleUnmitigated?.technicalDetail.hasBhangaOrMitigation).toBe(false);

    // Kuja Bhanga: Mars in 2nd (Taurus, 40 deg), Jupiter in 10th (Capricorn, 280 deg) => 5th aspect across wrap-around!
    const kKujaMit = buildSyntheticKundli(
      {
        [PlanetName.Mars]: 40, // house 2
        [PlanetName.Jupiter]: 280 // house 10 -> 5th house is house 2!
      },
      0
    );
    const kujaMit = calculateComprehensiveDoshas(kKujaMit, baseAdultInput, evalDate).doshas.find(
      (d) => d.id === "kuja_dosha"
    );
    expect(kujaMit?.isDetected).toBe(true);
    expect(kujaMit?.technicalDetail.hasBhangaOrMitigation).toBe(true);

    // Kuja Bhanga via Jupiter conjunction (Mars 7th, Jupiter 7th => distance 1)
    const kKujaConj = buildSyntheticKundli(
      {
        [PlanetName.Mars]: 190, // house 7
        [PlanetName.Jupiter]: 195 // house 7
      },
      0
    );
    const kujaConj = calculateComprehensiveDoshas(kKujaConj, baseAdultInput, evalDate).doshas.find(
      (d) => d.id === "kuja_dosha"
    );
    expect(kujaConj?.isDetected).toBe(true);
    expect(kujaConj?.technicalDetail.hasBhangaOrMitigation).toBe(true);
  });

  it("distinguishes Kala Amrita Yoga (Rahu->Ketu) from active Kala Sarpa Dosha (Ketu->Rahu)", () => {
    const evalDate = new Date("2025-06-15T06:00:00Z");
    const rahuDeg = 100; // Cancer
    const ketuDeg = 280; // Capricorn

    // Planets in 100..280 (moving away from Rahu toward Ketu) => Kala Amrita Yoga
    const amritaKundli = buildSyntheticKundli({
      [PlanetName.Rahu]: rahuDeg,
      [PlanetName.Ketu]: ketuDeg,
      [PlanetName.Sun]: 120,
      [PlanetName.Moon]: 140,
      [PlanetName.Mars]: 160,
      [PlanetName.Mercury]: 180,
      [PlanetName.Jupiter]: 200,
      [PlanetName.Venus]: 220,
      [PlanetName.Saturn]: 240
    });
    const amrita = calculateComprehensiveDoshas(amritaKundli, baseAdultInput, evalDate).doshas.find(
      (d) => d.id === "kala_sarpa"
    );
    expect(amrita?.isDetected).toBe(true);
    expect(amrita?.severity).toBe("moderate");
    expect(amrita?.statusBadge.en).toBe("KALA AMRITA YOGA");
    expect(amrita?.technicalDetail.hasBhangaOrMitigation).toBe(true);

    // Planets in 280..100 across 0 (moving from Ketu toward Rahu's mouth) => Active Kala Sarpa Dosha
    const sarpaKundli = buildSyntheticKundli({
      [PlanetName.Rahu]: rahuDeg,
      [PlanetName.Ketu]: ketuDeg,
      [PlanetName.Sun]: 300,
      [PlanetName.Moon]: 320,
      [PlanetName.Mars]: 340,
      [PlanetName.Mercury]: 10,
      [PlanetName.Jupiter]: 30,
      [PlanetName.Venus]: 50,
      [PlanetName.Saturn]: 80
    });
    const sarpa = calculateComprehensiveDoshas(sarpaKundli, baseAdultInput, evalDate).doshas.find(
      (d) => d.id === "kala_sarpa"
    );
    expect(sarpa?.isDetected).toBe(true);
    expect(sarpa?.severity).toBe("critical");
    expect(sarpa?.statusBadge.en).toContain("ACTIVE");
    expect(sarpa?.technicalDetail.hasBhangaOrMitigation).toBe(false);
  });

  it("evaluates Tri-Lagna Kuja Dosha (Lagna, Moon, Venus) and 4th/10th Kantaka Shani", () => {
    // Mars in house 3 from Aries Lagna (Gemini, 70 deg) => clean from Lagna,
    // Moon in Sagittarius (250 deg) => Mars is 7th from Moon!
    // Venus in Pisces (340 deg) => Mars is 4th from Venus!
    const evalDate = new Date("2024-06-15T06:00:00Z"); // Saturn transits Aquarius (rashi 10)
    const saturnSign = Math.floor(siderealLongitudes(evalDate, "lahiri", "true").saturn / 30);
    expect(saturnSign).toBe(10); // Aquarius

    const kujaMoonVenusKundli = buildSyntheticKundli(
      {
        [PlanetName.Mars]: 70, // House 3 from Aries Lagna (non-Manglik from Lagna)
        [PlanetName.Moon]: 250, // Sagittarius => Mars is 7th from Moon; Saturn (10) is 11th from Moon (clean)
        [PlanetName.Venus]: 340 // Pisces => Mars is 4th from Venus
      },
      0
    );
    const kujaRes = calculateComprehensiveDoshas(kujaMoonVenusKundli, baseAdultInput, evalDate).doshas.find(
      (d) => d.id === "kuja_dosha"
    );
    expect(kujaRes?.isDetected).toBe(true);
    expect(kujaRes?.technicalWhy.en).toContain("Moon");
    expect(kujaRes?.technicalWhy.en).toContain("Venus");
    expect(kujaRes?.technicalWhy.en).not.toContain("from Lagna");

    // Kantaka Shani: live Saturn in Aquarius (rashi 10) => 4th from Scorpio Moon (7) and 10th from Taurus Moon (1)
    for (const moonDeg of [220, 40]) {
      const k = buildSyntheticKundli({ [PlanetName.Moon]: moonDeg, [PlanetName.Mars]: 70 }, 0);
      const gochara = calculateComprehensiveDoshas(k, baseAdultInput, evalDate).doshas.find(
        (d) => d.id === "gochara_shani"
      );
      expect(gochara?.isDetected).toBe(true);
      expect(gochara?.severity).toBe("moderate");
      expect(gochara?.statusBadge.en).toBe("ACTIVE KANTAKA SHANI");
    }
  });

  it("handles non-IST timezoneOffsetMinutes in ageDecimalYearsAt and calculateKundliWithPlaceSun", async () => {
    const birthDate = "2000-01-01";
    const birthTime = "00:00";
    // At 2020-01-01T05:00:00Z:
    // - For EST (-300 min), local 00:00 WAS 05:00Z, so exact elapsed = 20 Gregorian years.
    // - For JST (+540 min), local 00:00 WAS previous day 15:00Z, so elapsed is 14h MORE!
    const targetUtc = new Date("2020-01-01T05:00:00.000Z");
    const ageEst = ageDecimalYearsAt(birthDate, birthTime, 40.7128, -74.006, targetUtc, -300);
    const ageJst = ageDecimalYearsAt(birthDate, birthTime, 40.7128, -74.006, targetUtc, 540);
    const expectedHoursDiff = 14;
    const expectedYearsDiff = expectedHoursDiff / (365.2425 * 24);
    expect(ageJst - ageEst).toBeCloseTo(expectedYearsDiff, 6);

    const kMinus5 = await calculateKundliWithPlaceSun({
      name: "TZ Test",
      birthDate: "1995-05-10",
      birthTime: "06:00",
      latitude: 12.9716,
      longitude: 77.5946,
      timezoneOffsetMinutes: -300
    });
    const kPlus55 = await calculateKundliWithPlaceSun({
      name: "TZ Test",
      birthDate: "1995-05-10",
      birthTime: "06:00",
      latitude: 12.9716,
      longitude: 77.5946,
      timezoneOffsetMinutes: 330
    });
    // 11h offset moves sidereal Ascendant significantly
    expect(Math.abs(kMinus5.ascendant - kPlus55.ascendant)).toBeGreaterThan(100);
  });

  it("supports all 7 languages for Samvatsara/Masa and fixes UTC/Amanta New Year rollover", () => {
    const langs: ConsultationLanguage[] = ["kn", "en", "hi", "te", "ta", "ml", "mr"];
    for (const lang of langs) {
      const sam = getLocalizedSamvatsara(lang, 39); // Parabhava
      const masa = getLocalizedMasa(lang, 0, true); // Adhika Chaitra
      expect(sam).toBeTruthy();
      expect(masa).toBeTruthy();
      if (lang !== "en") {
        expect(sam).not.toBe("Parabhava");
        expect(masa).not.toContain("Adhika");
        expect(masa).not.toContain("Chaitra");
      }
    }

    // 2026-01-15: Pausha (before Ugadi 2026-03-19) => Shaka 1947, Vishvavasu (38)
    const jan2026 = getLunarMonthAndYear(new Date("2026-01-15T12:00:00Z"), "lahiri");
    expect(jan2026.shakaYear).toBe(1947);
    expect(jan2026.samvatsaraIndex).toBe(38);

    // 2026-03-10: Phalguna (before Ugadi 2026-03-19) => Shaka 1947, Vishvavasu (38)
    const marPreUgadi = getLunarMonthAndYear(new Date("2026-03-10T12:00:00Z"), "lahiri");
    expect(marPreUgadi.shakaYear).toBe(1947);
    expect(marPreUgadi.samvatsaraIndex).toBe(38);

    // 2026-03-22: Chaitra Shukla (after Ugadi) => Shaka 1948, Parabhava (39)
    const marPostUgadi = getLunarMonthAndYear(new Date("2026-03-22T12:00:00Z"), "lahiri");
    expect(marPostUgadi.monthIndex).toBe(0);
    expect(marPostUgadi.shakaYear).toBe(1948);
    expect(marPostUgadi.samvatsaraIndex).toBe(39);

    // 2026-04-06: Chaitra Krishna (STILL inside new year after Ugadi!) => Shaka 1948, Parabhava (39)
    const aprChaitraKrishna = getLunarMonthAndYear(new Date("2026-04-06T12:00:00Z"), "lahiri");
    expect(aprChaitraKrishna.monthIndex).toBe(0);
    expect(aprChaitraKrishna.shakaYear).toBe(1948);
    expect(aprChaitraKrishna.samvatsaraIndex).toBe(39);
  });

  it("populates samvatsara, masa, shakaYear, gender, and Jyotish sunrise Vaara in consultationPanchangaService", async () => {
    // 1994-06-15 at Kumta (14.4285, 74.4189): pick time strictly between astronomical sunrise and Jyotish sunrise
    const civilNoonUtc = new Date(Date.UTC(1994, 5, 15, 6, 30, 0));
    const rawSun = SunCalc.getTimes(civilNoonUtc, 14.4285, 74.4189);
    const jyotishSun = resolveSunTimesForJyotish(
      { sunrise: rawSun.sunrise, sunset: rawSun.sunset },
      14.4285,
      74.4189
    );
    expect(jyotishSun.sunrise.getTime()).toBeGreaterThan(rawSun.sunrise.getTime() + 60_000);

    const midUtc = new Date(Math.floor((rawSun.sunrise.getTime() + jyotishSun.sunrise.getTime()) / 2));
    const istMinutes = (midUtc.getUTCHours() * 60 + midUtc.getUTCMinutes() + 330) % 1440;
    const hh = String(Math.floor(istMinutes / 60)).padStart(2, "0");
    const mm = String(istMinutes % 60).padStart(2, "0");

    const session: ConsultationSession & { gender?: string } = {
      id: "audit-panchanga-1",
      name: "Meera Nair",
      dob: "1994-06-15",
      tob: `${hh}:${mm}`,
      place: "Kumta, Karnataka",
      lat: 14.4285,
      lng: 74.4189,
      timezone: 5.5,
      language: "ml",
      createdAt: "2025-01-01T00:00:00.000Z",
      durationMinutes: 20,
      userPhone: "9972339362",
      status: "pending",
      hasProvidedContact: false,
      bonusMinuteClaimed: false,
      messages: [],
      priestName: "Shreeram Pandit",
      priestPhone: "9972339362",
      gender: "female"
    };

    const profile = await computeDevoteePanchangaProfile(session);
    // Between astronomical and Jyotish sunrise => belongs to previous Vedic day (Tuesday, not Wednesday)
    expect(profile.vaaraRaw).toBe("Tuesday");
    expect(profile.shakaYear).toBe(1916);
    expect(profile.samvatsara).toBe(getLocalizedSamvatsara("ml", (1994 - 1987 + 60) % 60));
    expect(profile.masa).toBeTruthy();
    expect(profile.masa).not.toMatch(/[A-Za-z]/);
    expect(profile.samvatsara).not.toMatch(/[A-Za-z]/);
    expect(profile.gender).toBe("female");

    const sessionNoGender: ConsultationSession = { ...session, language: "mr" };
    delete (sessionNoGender as { gender?: string }).gender;
    const mrProfile = await computeDevoteePanchangaProfile(sessionNoGender);
    expect(mrProfile.gender).toBe("unspecified");
    expect(mrProfile.samvatsara).toBe(getLocalizedSamvatsara("mr", (1994 - 1987 + 60) % 60));
    expect(mrProfile.samvatsara).not.toMatch(/[A-Za-z]/);
  });
});
