// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import React from "react";
import { render, cleanup } from "@testing-library/react";
import "../i18n";
import { calculateKundli } from "../core/KundliEngine";
import { calculateTraditionalBaggona } from "../core/TraditionalBaggonaEngine";
import { ageDecimalYearsAt } from "../core/birthTime";
import { findBhuktiAtAge, generateDashaTimeline } from "../core/DashaBhuktiEngine";
import type { KundliInput } from "../core/AstroTypes";
import type { KundliViewerSession } from "../stores/kundliViewerStore";
import { resolveDevoteeDisplayName } from "../utils/transliterator";
import {
  GRAHA_7L,
  NAKSHATRA_7L,
  RASHI_7L,
  toNativeDigits7L,
  normalizeSevenLang,
  type SevenLang
} from "../services/sampoornaMaster25Locale7L";
import { GokarnaKundaliTemplate } from "../components/template/GokarnaKundaliTemplate";
import { DashaPdfTemplate } from "../components/kundli/DashaPdfTemplate";
import { generateKundliRemedyReport } from "../features/remedies/kundliRemedyEngine";
import { KundliRemedyPdfTemplate } from "../components/kundli/KundliRemedyPdfTemplate";
import { prepareBhavishyaV1Data } from "../features/premiumPdf/bhavishyaV1Service";
import { PdfTemplate } from "../components/RamanBhavishya/PdfTemplate";
import { calculateComprehensiveDoshas } from "../core/ComprehensiveDoshaEngine";
import { KundliDoshaPdfTemplate } from "../components/kundli/KundliDoshaPdfTemplate";
import { Kundli30DayQrCard, type KundliQrProfile } from "../components/kundli/Kundli30DayQrCard";
import { generateQrPayloadByTarget, calculateDeterministicRhythmDay } from "../features/seva/icsCalendarGenerator";
import { decodeDevoteeToken } from "../utils/tokenCipher";
import { prepare5YearPredictionData } from "../features/fiveYearPrediction/fiveYearPredictionService";
import { FiveYearPredictionPdfTemplate } from "../components/fiveYearPrediction/FiveYearPredictionPdfTemplate";
import { prepareSampoornaMaster25Data } from "../services/sampoornaMaster25Service";
import { SampoornaMaster25PdfTemplate } from "../components/sampoornaMaster25/SampoornaMaster25PdfTemplate";
import { buildBalaBhavishyaPayload } from "../features/balaBhavishya/balaBhavishyaEngine";
import { BalaBhavishyaPdfTemplate } from "../components/balaBhavishya/BalaBhavishyaPdfTemplate";

afterEach(() => {
  cleanup();
});

const PROFILES: Array<{ label: string; input: KundliInput; place: string; pincode: string }> = [
  {
    label: "Adult Late-Night IST",
    input: {
      name: "Rama Sharma",
      gothra: "Kashyapa",
      birthDate: "1993-03-16",
      birthTime: "23:52",
      latitude: 14.5479,
      longitude: 74.3188,
      pincode: "581326",
      gender: "Male",
      maritalStatus: "married"
    },
    place: "Gokarna",
    pincode: "581326"
  },
  {
    label: "Child 2016",
    input: {
      name: "Ananya Kulkarni",
      gothra: "Bharadvaja",
      birthDate: "2016-08-22",
      birthTime: "06:15",
      latitude: 12.9716,
      longitude: 77.5946,
      pincode: "560001",
      gender: "Female",
      maritalStatus: "unmarried"
    },
    place: "Bengaluru",
    pincode: "560001"
  },
  {
    label: "International Profile Berlin",
    input: {
      name: "Karthik Rao",
      gothra: "Vasishtha",
      birthDate: "1989-11-09",
      birthTime: "18:45",
      latitude: 52.52,
      longitude: 13.405,
      pincode: "10115",
      gender: "Male",
      maritalStatus: "married"
    },
    place: "Berlin",
    pincode: "10115"
  }
];

function buildSession(input: KundliInput, place: string): { session: KundliViewerSession; kundli: ReturnType<typeof calculateKundli> } {
  const kundli = calculateKundli(input, { ayanamsaModel: "lahiri" });
  const dasha = generateDashaTimeline(kundli);
  const session: KundliViewerSession = {
    result: kundli,
    input,
    birthDateYmd: input.birthDate,
    birthTimeHm: input.birthTime,
    homePlaceName: place,
    placeLabel: place,
    dasha,
    dailyPrediction: "",
    includePriestCalendar: true
  };
  return { session, kundli };
}

function buildQrProfileForLang(
  kundli: ReturnType<typeof calculateKundli>,
  input: KundliInput,
  lang: SevenLang
): KundliQrProfile {
  const moon = kundli.planets.find((p) => p.name === "Moon");
  const ageNow = ageDecimalYearsAt(input.birthDate, input.birthTime, input.latitude, input.longitude, new Date());
  const bhuktiInfo = findBhuktiAtAge(kundli, ageNow);
  const mahaKey = String(bhuktiInfo?.maha?.planet || "Moon");
  const bhuktiKey = String(bhuktiInfo?.bhukti || mahaKey);
  const padaWordMap: Record<SevenLang, string> = {
    kn: "ಪಾದ",
    hi: "पाद",
    mr: "चरण",
    te: "పాదం",
    ta: "பாதம்",
    ml: "പാദം",
    en: "Pada"
  };

  return {
    name: resolveDevoteeDisplayName(input.name, lang),
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    lagnaSign: RASHI_7L[kundli.lagnaRashi.index]?.[lang] || kundli.lagnaRashi.english,
    lagnaSanskrit: lang === "en" ? kundli.lagnaRashi.sanskrit : "",
    moonSign: RASHI_7L[kundli.moonSign.index]?.[lang] || kundli.moonSign.english,
    moonSanskrit: lang === "en" ? kundli.moonSign.sanskrit : "",
    moonNakshatra: moon?.nakshatra ? (NAKSHATRA_7L[moon.nakshatra.index]?.[lang] || moon.nakshatra.english) : "",
    moonPada: `${padaWordMap[lang]} ${toNativeDigits7L(kundli.moonPada || 1, lang)}`,
    currentMahadasha: GRAHA_7L[mahaKey]?.[lang] || mahaKey,
    currentBhukti: GRAHA_7L[bhuktiKey]?.[lang] || bhuktiKey,
    moonNakshatraIndex: moon?.nakshatra?.index ?? 0,
    moonRashiIndex: kundli.moonSign.index
  };
}

describe("Premium Bundle All 8 PDFs & QR Codes — Dasha-Bhukti Math & Localization Audit", () => {
  it("computes 100% identical running Mahadasha & Bhukti across ALL 8 PDFs across multiple profiles", async () => {
    for (const prof of PROFILES) {
      const { session, kundli } = buildSession(prof.input, prof.place);
      const now = new Date();
      const canonicalAge = ageDecimalYearsAt(
        prof.input.birthDate,
        prof.input.birthTime,
        prof.input.latitude,
        prof.input.longitude,
        now
      );
      const canonicalBhukti = findBhuktiAtAge(kundli, canonicalAge);
      expect(canonicalBhukti).toBeTruthy();

      const expectedMaha = canonicalBhukti!.maha.planet;
      const expectedBhukti = canonicalBhukti!.bhukti;
      const expectedMahaKn = GRAHA_7L[expectedMaha].kn;
      const expectedBhuktiKn = GRAHA_7L[expectedBhukti].kn;
      const expectedMahaEn = GRAHA_7L[expectedMaha].en;
      const expectedBhuktiEn = GRAHA_7L[expectedBhukti].en;

      // PDF 1 (DashaPdfTemplate)
      const dashaRenderKn = render(<DashaPdfTemplate session={session} maxAge={120} pdfLanguage="kn" />);
      const dashaTextKn = dashaRenderKn.container.textContent || "";
      expect(dashaTextKn).toContain(expectedMahaKn);
      expect(dashaTextKn).toContain(expectedBhuktiKn);

      // PDF 2 (Remedy Engine & Template)
      const remedyReport = generateKundliRemedyReport(kundli, prof.input);
      expect(remedyReport.dashaBhuktiAnalysis.currentMahaDasha).toBe(expectedMaha);
      expect(remedyReport.dashaBhuktiAnalysis.currentBhukti).toBe(expectedBhukti);

      // PDF 3 (Bhavishya V1 Engine) + Birth Dasha Balance Lord check!
      const bhavishyaKn = await prepareBhavishyaV1Data(session, "kn", "");
      expect(bhavishyaKn.translations.dashaPlanetValue).toBe(expectedMahaKn);
      expect(bhavishyaKn.translations.bhuktiPlanetValue).toBe(expectedBhuktiKn);
      const traditionalPanchanga = calculateTraditionalBaggona(
        prof.input.birthDate,
        prof.input.birthTime,
        prof.input.latitude,
        prof.input.longitude,
        "lahiri",
        prof.pincode
      );
      const janmaLordKey = String(traditionalPanchanga.dashaLord || "");
      if (janmaLordKey && GRAHA_7L[janmaLordKey]) {
        // Must contain true Birth Dasha Balance Lord, NEVER mistakenly overwritten with running Mahadasha Lord
        expect(bhavishyaKn.translations.dashaBalanceValue).toContain(GRAHA_7L[janmaLordKey].kn);
      }

      // PDF 4 (Comprehensive Dosha Engine)
      const doshaReport = calculateComprehensiveDoshas(kundli, prof.input, now);
      expect(doshaReport.devoteeInfo.runningMahaPlanet).toBe(expectedMaha);
      expect(doshaReport.devoteeInfo.runningBhuktiPlanet).toBe(expectedBhukti);
      expect(doshaReport.devoteeInfo.currentDashaRecord.en).toBe(`${expectedMahaEn} / ${expectedBhuktiEn}`);
      expect(doshaReport.devoteeInfo.currentDashaRecord.mr).toBe(`${GRAHA_7L[expectedMaha].mr} / ${GRAHA_7L[expectedBhukti].mr}`);

      // PDF 5 (30-Day QR Card & Token Payload)
      const qrProfEn = buildQrProfileForLang(kundli, prof.input, "en");
      expect(qrProfEn.currentMahadasha).toBe(expectedMahaEn);
      expect(qrProfEn.currentBhukti).toBe(expectedBhuktiEn);
      const qrView = render(
        <Kundli30DayQrCard
          profile={qrProfEn}
          lang="en"
          qrDataUrl="data:image/png;base64,iVBORw0KGgo="
          placeLabel={prof.place}
          pincode={prof.pincode}
          lat={prof.input.latitude}
          lng={prof.input.longitude}
        />
      );
      expect(qrView.container.textContent).toContain(`${expectedMahaEn} - ${expectedBhuktiEn}`);

      const moon = kundli.planets.find((p) => p.name === "Moon");
      const rhythmDays = [calculateDeterministicRhythmDay("2026-11-30", moon?.nakshatra.index ?? 0, kundli.moonSign.index)];
      const qrUrl = generateQrPayloadByTarget("google", {
        days: rhythmDays,
        lang: "en",
        panditName: "Shreeram Pandit",
        priestPhone: "9972339362",
        overrideCalendarPhone: true,
        notificationTime: "07:00",
        personName: qrProfEn.name,
        pincode: prof.pincode,
        lat: prof.input.latitude,
        lng: prof.input.longitude,
        locationName: prof.place,
        dob: prof.input.birthDate,
        tob: prof.input.birthTime,
        birthNakshatraIndex: moon?.nakshatra.index ?? 0,
        birthRashiIndex: kundli.moonSign.index
      });
      expect(qrUrl.length).toBeLessThan(652);
      // ASCII only for QR Code scannability guard
      expect(/^[\x20-\x7E]+$/.test(qrUrl)).toBe(true);
      const urlObj = new URL(qrUrl);
      const decoded = decodeDevoteeToken(urlObj.searchParams.get("token") || "");
      expect(decoded?.dob).toBe(prof.input.birthDate);
      expect(decoded?.tob).toBe(prof.input.birthTime);
      expect(decoded?.nk).toBe(moon?.nakshatra.index ?? 0);
      expect(decoded?.r).toBe(kundli.moonSign.index);

      // PDF 6 (Five Year Prediction)
      const fiveYearKn = await prepare5YearPredictionData(session, "kn");
      expect(fiveYearKn.currentLifeStatus?.activeMahadasha).toContain(expectedMahaKn);
      expect(fiveYearKn.currentLifeStatus?.activeBhukti).toContain(expectedBhuktiKn);

      // PDF 7 (Sampoorna Master 25)
      const master25En = await prepareSampoornaMaster25Data(session, "en", { enableAi: false });
      expect(master25En.currentMahadasha).toContain(expectedMahaEn);
      expect(master25En.currentBhukti).toContain(expectedBhuktiEn);

      // PDF 8 (Bala Bhavishya Child/Youth Future)
      const balaMl = buildBalaBhavishyaPayload({
        kundli,
        input: prof.input,
        lang: "ml",
        placeLabel: prof.place
      });
      expect(balaMl.astroProfile.currentMahadasha).toBe(GRAHA_7L[expectedMaha].ml);
      expect(balaMl.astroProfile.currentBhukti).toBe(GRAHA_7L[expectedBhukti].ml);
    }
  }, 30000);

  it("preserves matching-script Devotee Name verbatim and converts mismatched scripts cleanly across all 8 PDFs", async () => {
    const baseInput: KundliInput = {
      name: "ರಾಮ ಶರ್ಮ", // Kannada script input!
      gothra: "Kashyapa",
      birthDate: "1995-07-18",
      birthTime: "10:15",
      latitude: 14.5479,
      longitude: 74.3188,
      pincode: "581326",
      gender: "Male",
      maritalStatus: "married"
    };
    const { session, kundli } = buildSession(baseInput, "Gokarna");
    const panchanga = calculateTraditionalBaggona(
      baseInput.birthDate,
      baseInput.birthTime,
      baseInput.latitude,
      baseInput.longitude,
      "lahiri",
      "581326"
    );
    const doshaReport = calculateComprehensiveDoshas(kundli, baseInput, new Date());
    const remedyReport = generateKundliRemedyReport(kundli, baseInput);

    // 1. When target PDF language is KN -> input Kannada name MUST remain untouched ("ರಾಮ ಶರ್ಮ")!
    const [by, bm, bd] = baseInput.birthDate.split("-").map(Number);
    const gokarnaKn = render(
      <GokarnaKundaliTemplate
        kundli={kundli}
        personName={baseInput.name}
        parentsName=""
        birthDateObj={new Date(by, bm - 1, bd)}
        birthTimeStr={baseInput.birthTime}
        isDayBirth={true}
        panchanga={panchanga}
        gothra={baseInput.gothra}
        pdfLanguage="kn"
      />
    );
    expect(gokarnaKn.container.textContent).toContain("ರಾಮ ಶರ್ಮ");

    const dashaKn = render(<DashaPdfTemplate session={session} maxAge={120} pdfLanguage="kn" />);
    expect(dashaKn.container.textContent).toContain("ರಾಮ ಶರ್ಮ");

    const remedyKn = render(<KundliRemedyPdfTemplate diagnosis={remedyReport} lang="kn" />);
    expect(remedyKn.container.textContent).toContain("ರಾಮ ಶರ್ಮ");

    const doshaKn = render(<KundliDoshaPdfTemplate report={doshaReport} lang="kn" />);
    expect(doshaKn.container.textContent).toContain("ರಾಮ ಶರ್ಮ");

    const qrKn = render(
      <Kundli30DayQrCard profile={buildQrProfileForLang(kundli, baseInput, "kn")} lang="kn" qrDataUrl="data:image/png;base64,A" />
    );
    expect(qrKn.container.textContent).toContain("ರಾಮ ಶರ್ಮ");

    // 2. When target PDF language is EN or HI -> Kannada input "ರಾಮ ಶರ್ಮ" MUST be transliterated (ZERO raw Kannada block \u0C80-\u0CFF left in name!)
    const bhavishyaEn = await prepareBhavishyaV1Data(session, "en", "");
    const bhavishyaEnView = render(
      <PdfTemplate
        session={session}
        predictions={bhavishyaEn.predictions}
        translations={bhavishyaEn.translations}
        deepInsights={bhavishyaEn.deepInsights}
        premiumData={bhavishyaEn.premiumData}
        theme="sunrise"
        ageYears={bhavishyaEn.ageYears}
        lang="en"
      />
    );
    expect(/[\u0C80-\u0CFF]/.test(bhavishyaEn.translations.nameValue)).toBe(false);
    expect(bhavishyaEn.translations.nameValue.toLowerCase()).toMatch(/ra+ma/);
    expect(/[\u0C80-\u0CFF]/.test(bhavishyaEnView.container.textContent || "")).toBe(false);

    const doshaEn = render(<KundliDoshaPdfTemplate report={doshaReport} lang="en" />);
    expect(doshaEn.container.textContent || "").not.toMatch(/[\u0C80-\u0CFF]/);

    const gokarnaHi = render(
      <GokarnaKundaliTemplate
        kundli={kundli}
        personName={baseInput.name}
        parentsName=""
        birthDateObj={new Date(by, bm - 1, bd)}
        birthTimeStr={baseInput.birthTime}
        isDayBirth={true}
        panchanga={panchanga}
        gothra={baseInput.gothra}
        pdfLanguage="hi"
      />
    );
    const expectedHindiName = resolveDevoteeDisplayName(baseInput.name, "hi");
    expect(/[\u0900-\u097F]/.test(expectedHindiName)).toBe(true);
    expect(gokarnaHi.container.textContent).toContain(expectedHindiName);
    expect(gokarnaHi.container.textContent || "").not.toContain("ರಾಮ ಶರ್ಮ");

    const dashaHi = render(<DashaPdfTemplate session={session} maxAge={120} pdfLanguage="hi" />);
    expect(dashaHi.container.textContent).toContain(expectedHindiName);
    expect(dashaHi.container.textContent || "").not.toContain("ರಾಮ ಶರ್ಮ");

    const master25Hi = await prepareSampoornaMaster25Data(session, "hi", { enableAi: false });
    expect(master25Hi.devoteeName).toBe(expectedHindiName);
    const m25View = render(<SampoornaMaster25PdfTemplate data={master25Hi} />);
    expect(m25View.container.textContent).toContain(expectedHindiName);

    const fiveYrHi = await prepare5YearPredictionData(session, "hi");
    expect(fiveYrHi.devoteeName).toBe(expectedHindiName);
    const fyView = render(<FiveYearPredictionPdfTemplate data={fiveYrHi} />);
    expect(fyView.container.textContent).toContain(expectedHindiName);

    const balaHi = buildBalaBhavishyaPayload({ kundli, input: baseInput, lang: "hi", placeLabel: "Gokarna" });
    expect(balaHi.childName).toBe(expectedHindiName);
    expect(balaHi.placeLabel).toContain("गोकर्ण");
    const balaView = render(<BalaBhavishyaPdfTemplate data={balaHi} />);
    expect(balaView.container.textContent).toContain(expectedHindiName);
    expect(balaView.container.textContent).toContain("गोकर्ण");
  }, 30000);

  it("prevents English/Kannada parameter leaks in Marathi, Hindi, Telugu, Tamil, Malayalam & English PDFs", async () => {
    const input = PROFILES[0].input;
    const { session, kundli } = buildSession(input, "Gokarna");
    const doshaReport = calculateComprehensiveDoshas(kundli, input, new Date());

    // Marathi PDFs (Dosha, Dasha, QR Card) should NEVER fall back to Kannada!
    const mrQrProfile = buildQrProfileForLang(kundli, input, "mr");
    expect(mrQrProfile.moonPada).not.toContain("ಪಾದ");
    expect(mrQrProfile.moonPada).toContain("चरण");

    const mrQrView = render(
      <Kundli30DayQrCard
        profile={mrQrProfile}
        lang="mr"
        panditName="Shreeram Pandit"
        qrDataUrl="data:image/png;base64,A"
        placeLabel="Gokarna"
        pincode="581326"
      />
    );
    const mrQrText = mrQrView.container.textContent || "";
    expect(mrQrText).not.toContain("ಪಾದ");
    expect(mrQrText).not.toContain("Printed & Blessed on");
    expect(mrQrText).toContain("श्रीराम पंडित");
    expect(mrQrText).toContain("गोकर्ण");

    const mrDoshaView = render(<KundliDoshaPdfTemplate report={doshaReport} lang="mr" />);
    const mrDoshaText = mrDoshaView.container.textContent || "";
    expect(mrDoshaText).not.toMatch(/[\u0C80-\u0CFF]/);
    expect(mrDoshaText).toContain(RASHI_7L[kundli.lagnaRashi.index].mr);

    const mrDashaView = render(<DashaPdfTemplate session={session} maxAge={120} pdfLanguage="mr" />);
    const mrDashaText = mrDashaView.container.textContent || "";
    expect(mrDashaText).not.toMatch(/[\u0C80-\u0CFF]/);
    expect(mrDashaText).toContain(resolveDevoteeDisplayName(input.name, "mr"));

    // English QR Card must NEVER contain hardcoded Kannada "ಪಾದ"!
    const enQrProfile = buildQrProfileForLang(kundli, input, "en");
    expect(enQrProfile.moonPada).toMatch(/^Pada \d+$/);
    const enQrView = render(
      <Kundli30DayQrCard
        profile={enQrProfile}
        lang="en"
        panditName="Shreeram Pandit"
        qrDataUrl="data:image/png;base64,A"
        placeLabel="Gokarna"
      />
    );
    expect(enQrView.container.textContent || "").not.toMatch(/[\u0C80-\u0CFF]/);

    // Malayalam QR & Dasha must render Malayalam instead of Kannada fallback
    const mlDashaView = render(<DashaPdfTemplate session={session} maxAge={120} pdfLanguage="ml" />);
    const mlDashaText = mlDashaView.container.textContent || "";
    expect(mlDashaText).not.toMatch(/[\u0C80-\u0CFF]/);
    expect(mlDashaText).toContain(RASHI_7L[kundli.lagnaRashi.index].ml);
    expect(mlDashaText).toContain(resolveDevoteeDisplayName(input.name, "ml"));

    // Verify normalizeSevenLang handles BCP-47 region tags like "hi-IN"
    expect(normalizeSevenLang("hi-IN")).toBe("hi");
  }, 30000);
});
