import { describe, expect, it } from "vitest";
import {
  computeFixedShraddhaTithi,
  decodeBrhKannada,
  extractBrhTokenOnly,
  formatExcelHour,
  formatGhatiVighati,
} from "../services/gokarnaPanchangaDbService";
import {
  buildBhaggonaPanchangaBook,
  buildBookCsv,
  buildPrintableBookHtml,
  buildSouthIndianChakraSvg,
  DEFAULT_SECTION_SELECTION,
} from "../core/bhaggonaCreationEngine";

describe("gokarnaPanchangaDbService helpers", () => {
  it("decodes BRH Kannada RN tokens and launcher labels cleanly", () => {
    expect(decodeBrhKannada("gÀ«")).toBe("ರವಿ");
    expect(decodeBrhKannada("¥ÀèªÀAUÀ")).toBe("ಪ್ಲವಂಗ");
    expect(extractBrhTokenOnly("2027_28(¥ÀèªÀAUÀ) [1949]")).toBe("ಪ್ಲವಂಗ");
    expect(decodeBrhKannada("full")).toBe("ಪೂರ್ಣ");
  });

  it("formats ghati-vighati and hour values with raw vs bug-fixed modes", () => {
    expect(formatGhatiVighati(2.5)).toBe("ಪೂರ್ಣ");
    expect(formatGhatiVighati("full")).toBe("ಪೂರ್ಣ");
    expect(formatGhatiVighati(1.25)).toBe("30:00");
    expect(formatGhatiVighati("-00:00", { applyBugFixes: true })).toBe("0:00");
    expect(formatGhatiVighati("-00:00", { applyBugFixes: false })).toBe("-00:00");
    expect(formatGhatiVighati("#VALUE!", { applyBugFixes: true })).toBe("—");
    expect(formatGhatiVighati("#VALUE!", { applyBugFixes: false })).toBe("#VALUE!");
    expect(formatExcelHour(6.433333 / 24)).toBe("6:26");
    expect(formatExcelHour(18.733333 / 24, { twelveHourPm: true })).toBe("6:44");
  });

  it("resolves BUG-03 Aparahna zero-output Shraddha edge cases", () => {
    const res = computeFixedShraddhaTithi({
      tithiNum: 12,
      tithiEndGhatiRaw: 1.5, // D > M (1.28 * 4/5 = 1.024)
      upariEndGhatiRaw: 0,   // E = 0
      sunriseFrac: 6.45 / 24,
      sunsetFrac: 18.75 / 24,
      prevEndGhatiRaw: 0.4,  // D_prev < L (0.768) -> old formula returned 0
      nextTithiNum: 13,
      nextEndGhatiRaw: 1.6,
    });
    expect(res.value).toBe("12");
    expect(res.wasFallbackFixed).toBe(true);
  });
});

describe("bhaggonaCreationEngine live_drik smoke test", () => {
  it("builds Plavanga 2027-28 book with Paksha spreads, vector HTML, CSV, and escaped SVG", async () => {
    const book = await buildBhaggonaPanchangaBook({
      yearKey: "2027_28",
      sourceMode: "live_drik",
      sections: DEFAULT_SECTION_SELECTION,
    });

    expect(book.meta.samvatsaraEn).toBe("Plavanga");
    expect(book.gregStartYear).toBe(2027);
    expect(book.gregEndYear).toBe(2028);
    expect(book.totalDays).toBeGreaterThanOrEqual(353);
    expect(book.totalDays).toBeLessThanOrEqual(356);
    expect(book.pakshaSpreads.length).toBeGreaterThanOrEqual(24);
    expect(book.pakshaSpreads[0].rows.length).toBeGreaterThanOrEqual(13);
    expect(book.pagePlan.length).toBeGreaterThanOrEqual(55);

    const html = buildPrintableBookHtml(book);
    expect(html).toContain("size: 11in 8.5in");
    expect(html).toContain("ಪ್ಲವಂಗ");
    expect(html).toContain("<svg");

    const csv = buildBookCsv(book);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.split("\n").length).toBe(book.totalDays + 1);

    const svg = buildSouthIndianChakraSvg({ 0: ["<ರವಿ>"], 1: ["ಚ"] }, ["ಪ್ಲವಂಗ & 2027"]);
    expect(svg).toContain("&lt;ರವಿ&gt;");
    expect(svg).toContain("ಪ್ಲವಂಗ &amp; 2027");
  }, 30000);
});
