/**
 * @vitest-environment jsdom
 */
import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { createHash } from "crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import {
  JanmaverseSeedSchema,
  countUnsafeJourneyTerms,
  enforceSafeJourneyCopy,
  sanitizePlainText,
  extractJourneyTokenFromUrl,
  type JanmaverseSeed
} from "../features/janmaverse/janmaverseSecurity";
import { buildJanmaverseData } from "../features/janmaverse/janmaverseEngine";
import { JANMAVERSE_UI } from "../features/janmaverse/janmaverseLocale";
import { JanmaverseExperience } from "../features/janmaverse/JanmaverseExperience";

const ALL_LANGS = ["kn", "hi", "te", "ta", "ml", "mr", "en"] as const;

const VINAYAK_SEED: JanmaverseSeed = {
  name: "Vinayak",
  dob: "1991-09-16",
  timeHm: "08:55",
  timePrecision: "exact",
  gender: "M",
  lang: "en",
  lat: 14.5479,
  lng: 74.3188,
  place: "Gokarna",
  tier: "single",
  paid: false,
  upliftingOnly: true
};

describe("Janmaverse Security, JWE Encryption & Validation", () => {
  it("validates valid seeds and rejects malformed inputs via Zod", () => {
    expect(JanmaverseSeedSchema.safeParse(VINAYAK_SEED).success).toBe(true);
    expect(
      JanmaverseSeedSchema.safeParse({ ...VINAYAK_SEED, dob: "16/09/1991" }).success
    ).toBe(false);
    expect(
      JanmaverseSeedSchema.safeParse({ ...VINAYAK_SEED, lat: 120 }).success
    ).toBe(false);
    expect(
      JanmaverseSeedSchema.safeParse({ ...VINAYAK_SEED, lang: "fr" }).success
    ).toBe(false);
  });

  it("strips XSS script/HTML payloads cleanly with DOMPurify", () => {
    const clean = sanitizePlainText('<script>alert("xss")</script><img src=x onerror=alert(1)>Vinayak');
    expect(clean).toBe("Vinayak");
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
  });

  it("blocks parent-death, abandonment, and fear-mongering phrases", () => {
    expect(countUnsafeJourneyTerms("Your mother will die soon")).toBeGreaterThan(0);
    expect(countUnsafeJourneyTerms("ಬಂಧನ ಭೀತಿ ಮತ್ತು ಮರಣ ಯೋಗ")).toBeGreaterThan(0);
    expect(
      enforceSafeJourneyCopy("imprisonment fear curse", "Calm resilience guides your steps.")
    ).toBe("Calm resilience guides your steps.");
  });

  it("performs true AES-256-GCM JWE encrypt/decrypt round-trip and rejects tampered tokens", async () => {
    const secret = "test-janmaverse-jwe-secret-key-2026-minimum-chars";
    const key = new Uint8Array(createHash("sha256").update(secret).digest());

    const token = await new EncryptJWT({ seed: VINAYAK_SEED })
      .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
      .setIssuedAt()
      .setIssuer("baggona-janmaverse")
      .setAudience("janmaverse-public")
      .setExpirationTime("30d")
      .encrypt(key);

    expect(token.split(".").length).toBe(5); // Compact JWE format

    const { payload } = await jwtDecrypt(token, key, {
      issuer: "baggona-janmaverse",
      audience: "janmaverse-public"
    });
    expect((payload.seed as JanmaverseSeed).name).toBe("Vinayak");
    expect((payload.seed as JanmaverseSeed).dob).toBe("1991-09-16");

    // Tampered token MUST fail decryption
    const parts = token.split(".");
    const badToken = `${parts[0]}.${parts[1]}.${parts[2]}.${parts[3]!.slice(0, -2)}AA.${parts[4]}`;
    await expect(
      jwtDecrypt(badToken, key, { issuer: "baggona-janmaverse", audience: "janmaverse-public" })
    ).rejects.toThrow();
  });

  it("extracts tokens from /j/:token path or query parameters", () => {
    expect(
      extractJourneyTokenFromUrl({
        pathname: "/j/eyJhbGciOiJkaXIifQ.abc.def.ghi.jkl",
        search: "",
        hash: ""
      })
    ).toBe("eyJhbGciOiJkaXIifQ.abc.def.ghi.jkl");
    expect(
      extractJourneyTokenFromUrl({
        pathname: "/janmaverse",
        search: "?jt=dev_1234567890",
        hash: ""
      })
    ).toBe("dev_1234567890");
  });
});

describe("Janmaverse 7-Language Engine & Data Integrity", () => {
  it("computes real chart-backed Acts 1–6 across all 7 languages with zero unsafe terms", () => {
    for (const lang of ALL_LANGS) {
      expect(JANMAVERSE_UI[lang].actLabels.length).toBe(6);
      const data = buildJanmaverseData({ ...VINAYAK_SEED, lang });

      // Real chart data exists & rich mobile paragraphs (NOT thin 1-line teasers!)
      expect(data.act1.triad.length).toBe(3);
      expect(data.archetypeHook.length).toBeGreaterThanOrEqual(190);
      expect(data.act1.elementDeepInsight.length).toBeGreaterThanOrEqual(80);
      for (const m of data.act1.triad) {
        expect(m.badge.length).toBeGreaterThan(2);
        expect(m.note.length).toBeGreaterThanOrEqual(70);
      }
      expect(data.act2.father.warmLine.length).toBeGreaterThanOrEqual(120);
      expect(data.act2.mother.warmLine.length).toBeGreaterThanOrEqual(120);
      expect(data.act4.bossSummary.length).toBeGreaterThanOrEqual(140);
      expect(data.act3.buffs.length).toBeGreaterThanOrEqual(1);
      expect(data.act3.glitches.length).toBeGreaterThanOrEqual(1);
      expect(data.act3.quiz.length).toBe(2);

      // Zero unsafe terms in parent doors, boss summary, or 5-year cards
      const combined = [
        data.archetypeHook,
        data.act2.father.warmLine,
        data.act2.father.growthLine,
        data.act2.mother.warmLine,
        data.act2.mother.growthLine,
        data.act4.bossSummary,
        data.act4.sideQuest,
        ...data.act5.years.flatMap((y) => [y.headline, y.opportunity, y.watchOut, y.rule])
      ].join(" ");
      expect(countUnsafeJourneyTerms(combined)).toBe(0);

      // 5 distinct years with strict score ↔ tier alignment & zero self-transitions
      expect(data.act5.years.length).toBe(5);
      const uniqueHeadlines = new Set(data.act5.years.map((y) => y.headline));
      expect(uniqueHeadlines.size).toBe(5);
      for (const y of data.act5.years) {
        if (y.score < 60) expect(y.tier).toBe("consolidation");
        else if (y.score < 80) expect(y.tier).toBe("steady");
        else expect(y.tier).toBe("peak");

        const shiftWord = JANMAVERSE_UI[lang].shiftLabel;
        if (y.bhuktiLabel.includes(shiftWord)) {
          const [a, b] = y.bhuktiLabel.split(shiftWord).map((s) => s.trim());
          expect(a).not.toBe(b);
        }
      }
    }
  });

  it("gives 4 different guests at one table 4 unique openings and ZERO repeated phrases inside Double-Sign charts", () => {
    const tableGuests: JanmaverseSeed[] = [
      // Double Tula + Sun & Venus shared house test case (Gurucharana-style!)
      { ...VINAYAK_SEED, name: "ಗುರುಚರಣ", dob: "1991-02-20", timeHm: "21:30", lang: "kn" },
      { ...VINAYAK_SEED, name: "ವಿನಾಯಕ್", dob: "1991-09-16", timeHm: "08:55", lang: "kn" },
      { ...VINAYAK_SEED, name: "ಅನನ್ಯ", dob: "1998-05-12", timeHm: "06:15", gender: "F", lang: "kn" },
      { ...VINAYAK_SEED, name: "ರೋಹನ್", dob: "2001-11-04", timeHm: "14:40", lang: "kn" }
    ];

    const openings = new Set<string>();
    const mirrors = new Set<string>();
    for (const g of tableGuests) {
      const d = buildJanmaverseData(g);
      const firstSentence = d.archetypeHook.split(/[.!।]/)[0]?.trim() || d.archetypeHook;
      // Strip person's name before comparing so structural opening uniqueness is actually proven!
      const normalizedOpening = firstSentence.replaceAll(g.name, "{{NAME}}");
      openings.add(normalizedOpening);
      mirrors.add(d.archetypeHook);

      // Verify NO long phrase (28+ chars) repeats verbatim inside the SAME Soul Mirror paragraph
      const text = d.archetypeHook;
      let duplicateHit = "";
      for (let i = 0; i <= text.length - 30; i += 4) {
        const slice = text.slice(i, i + 28).trim();
        if (slice.length < 24) continue;
        const firstIdx = text.indexOf(slice);
        const secondIdx = text.indexOf(slice, firstIdx + 1);
        if (secondIdx !== -1) {
          duplicateHit = slice;
          break;
        }
      }
      expect(duplicateHit, `Repeated phrase found for ${g.name}: "${duplicateHit}"`).toBe("");

      // Verify Triad notes NEVER copy the Soul Mirror verbatim
      for (const t of d.act1.triad) {
        expect(d.archetypeHook.includes(t.note)).toBe(false);
      }
    }

    expect(openings.size).toBe(4);
    expect(mirrors.size).toBe(4);
  });
});

describe("JanmaverseExperience XState + InkJS Interactive Flow", () => {
  it("progresses Intro → Act 1 → Paywall → Act 2 Ink Doors → Quiz → Boss → Time Scrub → Privacy-Safe Aura Card", async () => {
    const data = buildJanmaverseData(VINAYAK_SEED);
    render(<JanmaverseExperience data={data} isPublicLocked={true} />);

    // Public locked mode MUST hide the close button
    expect(screen.queryByTestId("janmaverse-close-btn")).toBeNull();

    // Intro → Act 1
    fireEvent.click(screen.getByTestId("janmaverse-enter-btn"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-act1-next")).toBeTruthy();
    });

    // Unpaid Act 1 → Paywall
    fireEvent.click(screen.getByTestId("janmaverse-act1-next"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-paywall")).toBeTruthy();
    });

    // Unlock → Act 2 Origin Doors
    fireEvent.click(screen.getByTestId("janmaverse-unlock-btn"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-door-father")).toBeTruthy();
    });

    // Open Father Door & pick Ink choice
    fireEvent.click(screen.getByTestId("janmaverse-door-father"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-door-story")).toBeTruthy();
    });
    fireEvent.click(screen.getByText(JANMAVERSE_UI.en.choiceFatherWarm));
    expect(screen.getByText(new RegExp(JANMAVERSE_UI.en.ritualLabel))).toBeTruthy();

    // Advance through Acts 3, 4, 5 → Act 6 Aura Card
    fireEvent.click(screen.getByTestId("janmaverse-act2-next"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-act3-next")).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId("janmaverse-act3-next"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-act4-next")).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId("janmaverse-act4-next"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-year-slider")).toBeTruthy();
    });
    fireEvent.change(screen.getByTestId("janmaverse-year-slider"), { target: { value: "3" } });

    fireEvent.click(screen.getByTestId("janmaverse-act5-next"));
    await waitFor(() => {
      expect(screen.getByTestId("janmaverse-aura-card")).toBeTruthy();
    });

    // Privacy lock check: DOB and exact birth time MUST NOT be rendered on shareable card
    const cardText = screen.getByTestId("janmaverse-aura-card").textContent || "";
    expect(cardText).not.toContain("1991-09-16");
    expect(cardText).not.toContain("08:55");
  });
});
